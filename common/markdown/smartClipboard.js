import { defaultUrlTransform } from 'react-markdown';
import { copyToClipboard } from '../utils/copyToClipboard';
import { parseMarkdownImageTitle } from './imageSizing';

// Copiado y pegado inteligente de Markdown con imágenes (Async Clipboard API).
// Construye un ClipboardItem multi-formato (`text/plain` + `text/html` + `image/png`)
// con degradación segura a solo texto cuando las imágenes fallan por CORS, ausencia
// o falta de soporte del navegador.

const CODE_SPAN_PATTERN = /(```[\s\S]*?```|`[^`\n]*`)/g;
const MARKDOWN_IMAGE_PATTERN = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g;
const HTML_IMG_TAG_PATTERN = /<img\b([^>]*?)\/?>/gi;
const IMAGE_TOKEN_PATTERN = /\[imagen:([a-zA-Z0-9_-]+)\]/g;

const DATA_IMAGE_PATTERN = /^data:image\/(png|jpe?g|gif|webp|avif|bmp|x-icon|ico);base64,[a-z0-9+/=\s]+$/i;
const SAFE_RELATIVE_PATTERN = /^(\.{1,2}\/|\/(?!\/))[^\s"'<>]+$/;
const SAFE_HTTP_LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i;
const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
const DEFAULT_FETCH_TIMEOUT_MS = 4500;

function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeClipboardImageUrl(src) {
  if (typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed || /[\s"'<>]/.test(trimmed)) return '';
  if (DATA_IMAGE_PATTERN.test(trimmed)) return trimmed;
  if (SAFE_RELATIVE_PATTERN.test(trimmed)) return trimmed;
  if (SAFE_HTTP_LOCALHOST.test(trimmed)) return trimmed;
  if (/^https:\/\//i.test(trimmed)) {
    return defaultUrlTransform(trimmed);
  }
  return '';
}

export function isLocalImageReference(src) {
  if (typeof src !== 'string') return false;
  const trimmed = src.trim();
  return SAFE_RELATIVE_PATTERN.test(trimmed) || /^\[imagen:[a-zA-Z0-9_-]+\]$/.test(trimmed);
}

function getMapEntry(imagesMap, key) {
  if (!imagesMap || !key) return undefined;
  if (imagesMap instanceof Map) return imagesMap.get(key);
  if (typeof imagesMap === 'object') return imagesMap[key];
  return undefined;
}

function extractHtmlAttribute(attrs, name) {
  const regex = new RegExp(`\\b${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`, 'i');
  const match = attrs.match(regex);
  return match ? (match[1] ?? match[2] ?? match[3] ?? '') : '';
}

/**
 * CA01: Detecta todas las imágenes referenciadas en un bloque Markdown:
 * - sintaxis estándar `![alt](url)` y `![alt](url "title")`
 * - etiquetas HTML `<img src="..." alt="...">`
 * - tokens internos `[imagen:id]` (resueltos con `imagesMap` si se entrega)
 * Ignora bloques y spans de código para no tocar ejemplos literales.
 */
export function extractMarkdownImages(markdown, imagesMap) {
  if (typeof markdown !== 'string' || !markdown) return [];

  const results = [];
  const segments = markdown.split(CODE_SPAN_PATTERN);

  segments.forEach((segment, segIdx) => {
    if (segIdx % 2 === 1) return; // bloque o inline code

    let match;

    MARKDOWN_IMAGE_PATTERN.lastIndex = 0;
    while ((match = MARKDOWN_IMAGE_PATTERN.exec(segment)) !== null) {
      const [raw, alt, rawSrc, title] = match;
      const mapped = getMapEntry(imagesMap, rawSrc);
      const resolvedSrc = typeof mapped === 'string' ? mapped : rawSrc;
      const safeSrc = sanitizeClipboardImageUrl(resolvedSrc);
      if (!safeSrc && !(mapped instanceof Blob)) continue;
      const { width } = parseMarkdownImageTitle(title);
      results.push({
        kind: 'markdown',
        raw,
        alt: alt || '',
        src: rawSrc,
        resolvedSrc: safeSrc || rawSrc,
        width,
      });
    }

    HTML_IMG_TAG_PATTERN.lastIndex = 0;
    while ((match = HTML_IMG_TAG_PATTERN.exec(segment)) !== null) {
      const [raw, attrs] = match;
      const rawSrc = extractHtmlAttribute(attrs, 'src');
      const alt = extractHtmlAttribute(attrs, 'alt');
      if (!rawSrc) continue;
      const mapped = getMapEntry(imagesMap, rawSrc);
      const resolvedSrc = typeof mapped === 'string' ? mapped : rawSrc;
      const safeSrc = sanitizeClipboardImageUrl(resolvedSrc);
      if (!safeSrc && !(mapped instanceof Blob)) continue;
      results.push({
        kind: 'html',
        raw,
        alt: alt || '',
        src: rawSrc,
        resolvedSrc: safeSrc || rawSrc,
        width: null,
      });
    }

    IMAGE_TOKEN_PATTERN.lastIndex = 0;
    while ((match = IMAGE_TOKEN_PATTERN.exec(segment)) !== null) {
      const [raw, id] = match;
      const mapped = getMapEntry(imagesMap, id) ?? getMapEntry(imagesMap, raw);
      if (!mapped) continue;
      const resolvedSrc = typeof mapped === 'string' ? sanitizeClipboardImageUrl(mapped) : raw;
      if (!resolvedSrc && !(mapped instanceof Blob)) continue;
      results.push({
        kind: 'token',
        raw,
        tokenId: id,
        alt: '',
        src: raw,
        resolvedSrc,
        width: null,
      });
    }
  });

  return results;
}

export function dataUrlToBlob(dataUrl) {
  if (typeof dataUrl !== 'string' || !DATA_IMAGE_PATTERN.test(dataUrl.trim())) return null;
  try {
    const [header, base64] = dataUrl.trim().split(',');
    const mimeMatch = header.match(/^data:([^;]+);base64$/i);
    if (!mimeMatch || !base64) return null;
    const mime = mimeMatch[1].toLowerCase();
    const binary = atob(base64.replace(/\s+/g, ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    if (bytes.byteLength > MAX_IMAGE_BYTES) return null;
    return new Blob([bytes], { type: mime });
  } catch {
    return null;
  }
}

export function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    if (!(blob instanceof Blob) || typeof FileReader === 'undefined') {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(blob);
  });
}

/**
 * CA05: Convierte un Blob de imagen a `image/png` (único formato binario con soporte
 * universal en `ClipboardItem` entre Chrome, Edge, Firefox y Safari).
 */
export async function ensurePngBlob(blob) {
  if (!(blob instanceof Blob) || !blob.type.startsWith('image/')) return null;
  if (blob.type === 'image/png') return blob;
  if (typeof document === 'undefined' || typeof URL === 'undefined') return null;

  const objectUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = objectUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    if (!canvas.width || !canvas.height) return null;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0);

    return await new Promise((resolve) => {
      canvas.toBlob((png) => resolve(png || null), 'image/png');
    });
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/**
 * CA04: Resuelve una referencia de imagen a `Blob` con degradación silenciosa ante CORS,
 * archivos faltantes o timeouts. Nunca envía credenciales a orígenes externos.
 */
export async function resolveImageBlob(
  imageRef,
  { imagesMap, resolveImageBlob: customResolver, timeoutMs = DEFAULT_FETCH_TIMEOUT_MS } = {}
) {
  const src = typeof imageRef === 'string' ? imageRef : imageRef?.resolvedSrc || imageRef?.src;
  const rawKey = typeof imageRef === 'object' ? imageRef?.src : imageRef;
  const tokenKey = typeof imageRef === 'object' ? imageRef?.tokenId : null;

  try {
    if (typeof customResolver === 'function') {
      const custom = await customResolver(rawKey || src, imageRef);
      if (custom instanceof Blob && custom.type.startsWith('image/') && custom.size <= MAX_IMAGE_BYTES) {
        return custom;
      }
      if (typeof custom === 'string' && DATA_IMAGE_PATTERN.test(custom.trim())) {
        return dataUrlToBlob(custom);
      }
    }

    const mapped =
      getMapEntry(imagesMap, tokenKey) ??
      getMapEntry(imagesMap, rawKey) ??
      getMapEntry(imagesMap, src);

    if (mapped instanceof Blob && mapped.type.startsWith('image/') && mapped.size <= MAX_IMAGE_BYTES) {
      return mapped;
    }
    if (typeof mapped === 'string' && DATA_IMAGE_PATTERN.test(mapped.trim())) {
      return dataUrlToBlob(mapped);
    }

    if (typeof src === 'string' && DATA_IMAGE_PATTERN.test(src.trim())) {
      return dataUrlToBlob(src);
    }

    const safeSrc = sanitizeClipboardImageUrl(typeof mapped === 'string' ? mapped : src);
    if (!safeSrc || typeof fetch !== 'function') return null;

    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

    try {
      const response = await fetch(safeSrc, {
        mode: 'cors',
        credentials: 'omit',
        signal: controller?.signal,
      });
      if (!response.ok) return null;
      const blob = await response.blob();
      if (!blob.type.startsWith('image/') || blob.size === 0 || blob.size > MAX_IMAGE_BYTES) {
        return null;
      }
      return blob;
    } finally {
      if (timer) clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

function formatInlineHtml(line, resolvedDataUrls) {
  let escaped = escapeHtml(line);

  // Imágenes Markdown ![alt](url "title") -> <img> seguro
  escaped = escaped.replace(
    /!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g,
    (_, alt, rawSrc, title) => {
      const inlined = resolvedDataUrls?.get(rawSrc);
      const safeSrc = inlined || sanitizeClipboardImageUrl(rawSrc);
      if (!safeSrc) return alt;
      const { width } = parseMarkdownImageTitle(title || '');
      const widthAttr = width ? ` width="${width}" style="max-width:100%;height:auto;"` : ' style="max-width:100%;height:auto;"';
      return `<img src="${escapeHtml(safeSrc)}" alt="${alt}"${widthAttr} />`;
    }
  );

  // Enlaces [texto](url) -> <a> seguro
  escaped = escaped.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, rawHref) => {
    const safeHref = defaultUrlTransform(rawHref);
    if (!safeHref) return label;
    return `<a href="${escapeHtml(safeHref)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  // Formato inline básico
  escaped = escaped
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>');

  return escaped;
}

/**
 * Construye una representación `text/html` escapada y segura del Markdown para aplicaciones
 * de destino que priorizan rich text (Google Docs, Notion, correo, Slack), incrustando las
 * imágenes resueltas cuando están disponibles.
 */
export function buildSafeRichHtmlFromMarkdown(markdown, { resolvedDataUrls } = {}) {
  if (typeof markdown !== 'string' || !markdown) return '';

  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const htmlParts = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (/^```/.test(line.trim())) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      htmlParts.push(`<pre><code>${escapeHtml(codeLines.join('\n'))}</code></pre>`);
      continue;
    }

    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      htmlParts.push(`<h${level}>${formatInlineHtml(headingMatch[2], resolvedDataUrls)}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(`<li>${formatInlineHtml(lines[i].replace(/^\s*[-*]\s+/, ''), resolvedDataUrls)}</li>`);
        i += 1;
      }
      htmlParts.push(`<ul>${items.join('')}</ul>`);
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(`<li>${formatInlineHtml(lines[i].replace(/^\s*\d+\.\s+/, ''), resolvedDataUrls)}</li>`);
        i += 1;
      }
      htmlParts.push(`<ol>${items.join('')}</ol>`);
      continue;
    }

    if (line.trim() === '') {
      i += 1;
      continue;
    }

    htmlParts.push(`<p>${formatInlineHtml(line, resolvedDataUrls)}</p>`);
    i += 1;
  }

  return htmlParts.join('\n');
}

function expandMarkdownTokensForClipboard(markdown, imagesMap) {
  if (!imagesMap || !markdown.includes('[imagen:')) return markdown;
  return markdown
    .split(CODE_SPAN_PATTERN)
    .map((segment, idx) => {
      if (idx % 2 === 1) return segment;
      return segment.replace(IMAGE_TOKEN_PATTERN, (match, id) => {
        const entry = getMapEntry(imagesMap, id);
        if (typeof entry === 'string') {
          const safe = sanitizeClipboardImageUrl(entry);
          if (safe) return `![](${safe})`;
        }
        return match;
      });
    })
    .join('');
}

/**
 * CU01 + CA02 + CA04 + CA05: Copia Markdown con soporte inteligente de imágenes en el portapapeles.
 * Escribe simultáneamente `text/plain` (Markdown), `text/html` (enriquecido y seguro) e `image/png`
 * (primer binario disponible) mediante `navigator.clipboard.write([new ClipboardItem(...)])`,
 * con fallback silencioso a texto si las imágenes fallan o el entorno no soporta ClipboardItem.
 */
export async function copyMarkdownSmart(
  markdown,
  {
    images,
    resolveImageBlob: customResolver,
    includeHtml = true,
    includeImageBinary = true,
    timeoutMs = DEFAULT_FETCH_TIMEOUT_MS,
  } = {}
) {
  const sourceText = String(markdown ?? '');
  if (!sourceText) {
    return { ok: false, mode: 'failed', copiedImages: 0, skippedImages: 0 };
  }

  const expandedMarkdown = expandMarkdownTokensForClipboard(sourceText, images);
  const detectedImages = extractMarkdownImages(sourceText, images);

  const canUseClipboardItem =
    typeof navigator !== 'undefined' &&
    typeof navigator.clipboard?.write === 'function' &&
    typeof ClipboardItem !== 'undefined';

  // Sin imágenes o sin ClipboardItem multi-formato -> copiado de texto estándar.
  if (!canUseClipboardItem || (detectedImages.length === 0 && !includeHtml)) {
    const ok = await copyToClipboard(expandedMarkdown);
    return {
      ok,
      mode: ok ? 'plain' : 'failed',
      copiedImages: 0,
      skippedImages: detectedImages.length,
    };
  }

  let primaryPngBlob = null;
  let copiedImages = 0;
  let skippedImages = 0;
  const resolvedDataUrls = new Map();

  if (detectedImages.length > 0 && (includeImageBinary || includeHtml)) {
    const resolved = await Promise.all(
      detectedImages.map(async (imgRef) => {
        const blob = await resolveImageBlob(imgRef, {
          imagesMap: images,
          resolveImageBlob: customResolver,
          timeoutMs,
        });
        return { imgRef, blob };
      })
    );

    for (const { imgRef, blob } of resolved) {
      if (!blob) {
        skippedImages += 1;
        continue;
      }
      copiedImages += 1;
      if (includeImageBinary && !primaryPngBlob) {
        primaryPngBlob = await ensurePngBlob(blob);
      }
      if (includeHtml) {
        const dataUrl = await blobToDataUrl(blob);
        if (dataUrl) {
          resolvedDataUrls.set(imgRef.src, dataUrl);
          if (imgRef.resolvedSrc) resolvedDataUrls.set(imgRef.resolvedSrc, dataUrl);
        }
      }
    }
  }

  const buildPayload = (withBinary) => {
    const payload = {
      'text/plain': new Blob([expandedMarkdown], { type: 'text/plain' }),
    };
    if (includeHtml) {
      const html = buildSafeRichHtmlFromMarkdown(expandedMarkdown, { resolvedDataUrls });
      if (html) {
        payload['text/html'] = new Blob([html], { type: 'text/html' });
      }
    }
    if (withBinary && primaryPngBlob) {
      payload['image/png'] = primaryPngBlob;
    }
    return payload;
  };

  // Intento 1: multi-formato completo (Markdown + HTML + PNG binario).
  if (primaryPngBlob) {
    try {
      await navigator.clipboard.write([new ClipboardItem(buildPayload(true))]);
      return {
        ok: true,
        mode: 'rich-with-image',
        copiedImages,
        skippedImages,
      };
    } catch {
      // Algunos navegadores/contextos rechazan combinar image/png con text/plain; degradar a HTML+texto.
    }
  }

  // Intento 2: Markdown + HTML enriquecido (con imágenes embebidas si se resolvieron).
  if (includeHtml) {
    try {
      await navigator.clipboard.write([new ClipboardItem(buildPayload(false))]);
      return {
        ok: true,
        mode: 'rich-html',
        copiedImages,
        skippedImages,
      };
    } catch {
      // Degradar a texto plano.
    }
  }

  // Intento 3: respaldo universal solo texto Markdown (CA04).
  const ok = await copyToClipboard(expandedMarkdown);
  return {
    ok,
    mode: ok ? 'plain' : 'failed',
    copiedImages: 0,
    skippedImages: detectedImages.length,
  };
}

/**
 * CU02 + CA03: Procesa un evento `paste` híbrido (texto Markdown + archivos binarios de imagen).
 * Si el Markdown pegado contiene rutas locales (`./...`, `../...`, `[imagen:id]`) y el portapapeles
 * trae archivos de imagen, procesa los binarios (vía `onUploadImage` o base64 local) y reescribe
 * los enlaces para evitar rutas rotas.
 */
export async function resolveSmartClipboardPaste(
  clipboardData,
  { onUploadImage } = {}
) {
  if (!clipboardData) return { markdown: '', files: [], handled: false };

  const plainText = clipboardData.getData?.('text/plain') || '';
  const files = Array.from(clipboardData.files || []).filter((f) =>
    f?.type?.startsWith('image/')
  );

  if (!plainText && files.length === 0) {
    return { markdown: '', files: [], handled: false };
  }

  // Caso solo imágenes binarias sin texto Markdown: delegar al flujo normal de pegado de imagen.
  if (!plainText && files.length > 0) {
    return { markdown: '', files, handled: false };
  }

  const detected = extractMarkdownImages(plainText);
  const localRefs = detected.filter((img) => isLocalImageReference(img.src));

  // Caso texto Markdown + binarios de imagen (portapapeles híbrido generado por CU01).
  if (files.length > 0) {
    const resolvedUrls = await Promise.all(
      files.map(async (file) => {
        if (typeof onUploadImage === 'function') {
          try {
            const uploaded = await onUploadImage(file);
            const safeUploaded = sanitizeClipboardImageUrl(uploaded);
            if (safeUploaded) return safeUploaded;
          } catch {
            // Fallback a data URL local si falla la subida.
          }
        }
        return blobToDataUrl(file);
      })
    );

    const validUrls = resolvedUrls.filter(Boolean);
    let updatedMarkdown = plainText;

    // Reemplaza referencias locales rotas con las URLs/data-URLs resueltas de los binarios.
    let usedIdx = 0;
    for (const ref of localRefs) {
      if (usedIdx >= validUrls.length) break;
      const replacementUrl = validUrls[usedIdx];
      usedIdx += 1;
      if (ref.kind === 'markdown') {
        const widthSuffix = ref.width ? ` "w=${ref.width}"` : '';
        updatedMarkdown = updatedMarkdown.replace(ref.raw, `![${ref.alt}](${replacementUrl}${widthSuffix})`);
      } else {
        updatedMarkdown = updatedMarkdown.replace(ref.raw, `![${ref.alt}](${replacementUrl})`);
      }
    }

    // Si el texto pegado no referenciaba ninguna imagen pero venía acompañado de binario(s),
    // adjunta las imágenes al final del bloque pegado.
    if (detected.length === 0 && usedIdx < validUrls.length) {
      const appended = validUrls
        .slice(usedIdx)
        .map((url) => `![](${url})`)
        .join('\n');
      updatedMarkdown = `${updatedMarkdown}\n\n${appended}`;
    }

    return {
      markdown: updatedMarkdown,
      files,
      handled: true,
      hasImages: detected.length > 0 || validUrls.length > 0,
    };
  }

  // Caso solo texto Markdown que ya contiene imágenes válidas (`https://` o `data:image/*`).
  // Si el consumidor provee `onUploadImage` y el texto trae imágenes embebidas `data:image/*`,
  // las sube y reemplaza por sus URLs finales para evitar base64 extenso en el editor.
  if (typeof onUploadImage === 'function' && detected.length > 0) {
    let updatedMarkdown = plainText;
    for (const ref of detected) {
      if (!DATA_IMAGE_PATTERN.test(ref.resolvedSrc || '')) continue;
      const blob = dataUrlToBlob(ref.resolvedSrc);
      if (!blob) continue;
      try {
        const uploaded = await onUploadImage(blob);
        const safeUploaded = sanitizeClipboardImageUrl(uploaded);
        if (safeUploaded) {
          if (ref.kind === 'markdown') {
            const widthSuffix = ref.width ? ` "w=${ref.width}"` : '';
            updatedMarkdown = updatedMarkdown.replace(ref.raw, `![${ref.alt}](${safeUploaded}${widthSuffix})`);
          } else {
            updatedMarkdown = updatedMarkdown.replace(ref.raw, `![${ref.alt}](${safeUploaded})`);
          }
        }
      } catch {
        // Fallback silencioso: conserva el data URL original.
      }
    }
    return {
      markdown: updatedMarkdown,
      files: [],
      handled: true,
      hasImages: true,
    };
  }

  return {
    markdown: plainText,
    files: [],
    handled: detected.length > 0,
    hasImages: detected.length > 0,
  };
}
