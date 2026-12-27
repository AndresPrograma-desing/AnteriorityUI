import { defaultUrlTransform } from 'react-markdown';
import { ICON_TAG_SOURCE, buildIconTag } from '../utils/markdownTags';
import {
  DEFAULT_MARKDOWN_IMAGE_WIDTH,
  DEFAULT_MARKDOWN_TOOL_LABELS,
} from './constants';
import {
  clampImageWidth,
  parseMarkdownImageTitle,
  serializeMarkdownImage,
} from './imageSizing';

// Utilidades puras y seguras de conversión Markdown <-> DOM para el modo visual de ChatComposer.
// Construye nodos DOM con createElement/createTextNode (sin innerHTML) para impedir inyección XSS
// y evitar re-renders completos de React mientras el usuario escribe.

export const ZWSP = '\u200B';

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:(?!\d)/i;
const SAFE_RELATIVE_URL = /^(\/(?!\/)|\.{1,2}\/|#)/;
const DATA_IMAGE_PATTERN = /^data:image\/(png|jpe?g|gif|webp|avif|bmp|x-icon|ico);base64,[a-z0-9+/=]+$/i;
const SAFE_COLOR_PATTERN = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\))$/i;

const COLOR_TAG_START = /^\{color:([^}]+)\}([\s\S]+?)\{\/color\}/;
const COPY_TAG_START = /^\{copy\}([\s\S]+?)\{\/copy\}/;
const ICON_TAG_START = new RegExp(`^${ICON_TAG_SOURCE}`);
const IMAGE_MD_START = /^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/;
const LINK_MD_START = /^\[([^\]]+)\]\(([^)\s]+)\)/;

export function sanitizeUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed || /\s/.test(trimmed) || trimmed.startsWith('//')) return '';
  if (SAFE_RELATIVE_URL.test(trimmed)) return trimmed;
  const withScheme = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
  return defaultUrlTransform(withScheme);
}

export function sanitizeImageUrl(url) {
  const trimmed = String(url ?? '').trim();
  if (!trimmed || /\s/.test(trimmed) || trimmed.startsWith('//')) return '';
  if (DATA_IMAGE_PATTERN.test(trimmed)) return trimmed;
  if (SAFE_RELATIVE_URL.test(trimmed)) return trimmed;
  return sanitizeUrl(trimmed);
}

/**
 * Detecta si un texto pegado contiene sintaxis Markdown (tablas GFM, encabezados,
 * listas, citas, bloques de código, enlaces, imágenes, énfasis o etiquetas `{color}`/`{copy}`/`{icon}`)
 * o múltiples líneas que deban convertirse en bloques DOM en el editor visual.
 */
export function containsMarkdownSyntax(text) {
  if (typeof text !== 'string' || !text) return false;
  if (text.includes('\n')) return true;
  return (
    /^\s*(?:#{1,3}\s+|[-*]\s+|\d+\.\s+|>\s?|```)/.test(text) ||
    /\*\*[^*\n]+\*\*|~~[^~\n]+~~|`[^`\n]+`|!\[[^\]]*\]\([^)\s]+|\[[^\]]+\]\([^)\s]+|\{color:[^}]+\}|\{copy\}|\{icon:/.test(
      text
    )
  );
}

export function sanitizeColor(color) {
  const trimmed = String(color ?? '').trim();
  return SAFE_COLOR_PATTERN.test(trimmed) ? trimmed : '';
}

function appendInlineNodes(parent, text, doc, createIconNode, imageOptions) {
  let i = 0;

  const findClosing = (marker, from) => {
    const idx = text.indexOf(marker, from);
    return idx > from ? idx : -1;
  };

  while (i < text.length) {
    const ch = text[i];

    if (ch === '\\' && i + 1 < text.length) {
      parent.appendChild(doc.createTextNode(text[i + 1]));
      i += 2;
      continue;
    }

    if (ch === '`') {
      const end = findClosing('`', i + 1);
      if (end !== -1) {
        const code = doc.createElement('code');
        code.textContent = text.slice(i + 1, end);
        parent.appendChild(code);
        i = end + 1;
        continue;
      }
    }

    if (ch === '{') {
      const rest = text.slice(i);
      const colorMatch = rest.match(COLOR_TAG_START);
      if (colorMatch) {
        const safeColor = sanitizeColor(colorMatch[1]);
        if (safeColor) {
          const span = doc.createElement('span');
          span.dataset.mdColor = safeColor;
          span.style.color = safeColor;
          appendInlineNodes(span, colorMatch[2], doc, createIconNode, imageOptions);
          parent.appendChild(span);
          i += colorMatch[0].length;
          continue;
        }
      }

      const copyMatch = rest.match(COPY_TAG_START);
      if (copyMatch) {
        const span = doc.createElement('span');
        span.dataset.mdCopy = 'true';
        appendInlineNodes(span, copyMatch[1], doc, createIconNode, imageOptions);
        parent.appendChild(span);
        i += copyMatch[0].length;
        continue;
      }

      if (createIconNode) {
        const iconMatch = rest.match(ICON_TAG_START);
        if (iconMatch) {
          const iconEl = createIconNode(doc, iconMatch[1], iconMatch[2]);
          if (iconEl) {
            parent.appendChild(iconEl);
            i += iconMatch[0].length;
            continue;
          }
        }
      }
    }

    if (ch === '!') {
      const imgMatch = text.slice(i).match(IMAGE_MD_START);
      if (imgMatch) {
        const safeSrc = sanitizeImageUrl(imgMatch[2]);
        if (safeSrc) {
          const { width } = parseMarkdownImageTitle(imgMatch[3]);
          const wrap = createImageNode(doc, safeSrc, imgMatch[1], {
            ...imageOptions,
            width,
          });
          parent.appendChild(wrap);
          i += imgMatch[0].length;
          continue;
        }
      }
    }

    if (ch === '[') {
      const linkMatch = text.slice(i).match(LINK_MD_START);
      if (linkMatch) {
        const safeHref = sanitizeUrl(linkMatch[2]);
        if (safeHref) {
          const a = doc.createElement('a');
          a.href = safeHref;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          appendInlineNodes(a, linkMatch[1], doc, createIconNode, imageOptions);
          parent.appendChild(a);
          i += linkMatch[0].length;
          continue;
        }
      }
    }

    const pairs = [
      ['**', 'strong'],
      ['~~', 's'],
      ['*', 'em'],
      ['_', 'em'],
    ];
    const matchedPair = pairs.find(([marker]) => text.startsWith(marker, i));
    if (matchedPair) {
      const [marker, tag] = matchedPair;
      const end = findClosing(marker, i + marker.length);
      if (end !== -1) {
        const el = doc.createElement(tag);
        appendInlineNodes(el, text.slice(i + marker.length, end), doc, createIconNode, imageOptions);
        parent.appendChild(el);
        i = end + marker.length;
        continue;
      }
    }

    // Acumula texto plano hasta el siguiente delimitador para reducir cantidad de nodos de texto.
    let next = i + 1;
    while (next < text.length && !'\\`{![]*_~'.includes(text[next])) {
      next += 1;
    }
    parent.appendChild(doc.createTextNode(text.slice(i, next)));
    i = next;
  }
}

export function createImageNode(doc, src, alt = '', options = {}) {
  const {
    width = null,
    defaultWidth = DEFAULT_MARKDOWN_IMAGE_WIDTH,
    resizable = true,
    removable = true,
    resizeTitle = DEFAULT_MARKDOWN_TOOL_LABELS.resizeImageTooltip,
    removeTitle = DEFAULT_MARKDOWN_TOOL_LABELS.removeImageTooltip,
  } = options;

  const customWidth = clampImageWidth(width);
  const resolvedWidth = customWidth ?? clampImageWidth(defaultWidth);

  const wrap = doc.createElement('span');
  wrap.dataset.mdImage = 'true';
  wrap.dataset.mdImageSrc = src;
  wrap.dataset.mdImageAlt = alt;
  if (customWidth) wrap.dataset.mdImageWidth = String(customWidth);
  wrap.contentEditable = 'false';

  const img = doc.createElement('img');
  img.src = src;
  img.alt = alt;
  img.loading = 'lazy';
  img.draggable = false;
  if (resolvedWidth) {
    img.style.width = `${resolvedWidth}px`;
  }
  wrap.appendChild(img);

  if (removable) {
    const removeBtn = doc.createElement('button');
    removeBtn.type = 'button';
    removeBtn.dataset.mdImageRemove = 'true';
    removeBtn.dataset.tooltip = removeTitle;
    removeBtn.setAttribute('aria-label', removeTitle);
    wrap.appendChild(removeBtn);
  }

  if (resizable) {
    const handle = doc.createElement('span');
    handle.dataset.mdImageHandle = 'true';
    handle.dataset.tooltip = resizeTitle;
    handle.setAttribute('aria-label', resizeTitle);
    wrap.appendChild(handle);

    const badge = doc.createElement('span');
    badge.dataset.mdImageSize = 'true';
    badge.setAttribute('aria-hidden', 'true');
    wrap.appendChild(badge);
  }

  return wrap;
}

function isTableSeparatorLine(line) {
  const trimmed = line.trim();
  if (!trimmed.includes('|') || !trimmed.includes('-')) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((cell) => /^:?-{1,}:?$/.test(cell.trim()));
}

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|') && !trimmed.endsWith('\\|')) trimmed = trimmed.slice(0, -1);

  const cells = [];
  let current = '';
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === '\\' && trimmed[i + 1] === '|') {
      current += '|';
      i += 1;
    } else if (trimmed[i] === '|') {
      cells.push(current.trim());
      current = '';
    } else {
      current += trimmed[i];
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Convierte un string Markdown en un DocumentFragment listo para insertar en el editor
 * `contentEditable`, sin utilizar `innerHTML`.
 */
export function buildFragmentFromMarkdown(markdown, doc, createIconNode, imageOptions) {
  const fragment = doc.createDocumentFragment();
  if (!markdown) return fragment;

  const lines = String(markdown).replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Bloque de código fenced ```
    if (/^```/.test(line.trim())) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const pre = doc.createElement('pre');
      const code = doc.createElement('code');
      code.textContent = codeLines.join('\n') || '\n';
      pre.appendChild(code);
      fragment.appendChild(pre);
      continue;
    }

    // Tabla GFM (cabecera + separador --- + filas)
    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparatorLine(lines[i + 1])
    ) {
      const headers = splitTableRow(line);
      i += 2;
      const bodyRows = [];
      while (i < lines.length && lines[i].includes('|') && lines[i].trim() !== '') {
        bodyRows.push(splitTableRow(lines[i]));
        i += 1;
      }

      const table = doc.createElement('table');
      const thead = doc.createElement('thead');
      const headTr = doc.createElement('tr');
      headers.forEach((cellText) => {
        const th = doc.createElement('th');
        if (cellText) appendInlineNodes(th, cellText, doc, createIconNode, imageOptions);
        else th.appendChild(doc.createElement('br'));
        headTr.appendChild(th);
      });
      thead.appendChild(headTr);
      table.appendChild(thead);

      const tbody = doc.createElement('tbody');
      const rowsToRender = bodyRows.length > 0 ? bodyRows : [headers.map(() => '')];
      rowsToRender.forEach((cells) => {
        const tr = doc.createElement('tr');
        for (let c = 0; c < headers.length; c += 1) {
          const td = doc.createElement('td');
          const cellText = cells[c] ?? '';
          if (cellText) appendInlineNodes(td, cellText, doc, createIconNode, imageOptions);
          else td.appendChild(doc.createElement('br'));
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      fragment.appendChild(table);
      continue;
    }

    // Encabezados #, ##, ###
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const h = doc.createElement(`h${level}`);
      if (headingMatch[2]) appendInlineNodes(h, headingMatch[2], doc, createIconNode, imageOptions);
      else h.appendChild(doc.createElement('br'));
      fragment.appendChild(h);
      i += 1;
      continue;
    }

    // Cita >
    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ''));
        i += 1;
      }
      const bq = doc.createElement('blockquote');
      quoteLines.forEach((qLine, qIdx) => {
        if (qIdx > 0) bq.appendChild(doc.createElement('br'));
        appendInlineNodes(bq, qLine, doc, createIconNode, imageOptions);
      });
      fragment.appendChild(bq);
      continue;
    }

    // Lista con viñetas (- o *)
    if (/^\s*[-*]\s+/.test(line)) {
      const ul = doc.createElement('ul');
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const li = doc.createElement('li');
        const content = lines[i].replace(/^\s*[-*]\s+/, '');
        if (content) appendInlineNodes(li, content, doc, createIconNode, imageOptions);
        else li.appendChild(doc.createElement('br'));
        ul.appendChild(li);
        i += 1;
      }
      fragment.appendChild(ul);
      continue;
    }

    // Lista numerada (1. )
    if (/^\s*\d+\.\s+/.test(line)) {
      const ol = doc.createElement('ol');
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const li = doc.createElement('li');
        const content = lines[i].replace(/^\s*\d+\.\s+/, '');
        if (content) appendInlineNodes(li, content, doc, createIconNode, imageOptions);
        else li.appendChild(doc.createElement('br'));
        ol.appendChild(li);
        i += 1;
      }
      fragment.appendChild(ol);
      continue;
    }

    // Párrafo normal o línea vacía
    const p = doc.createElement('p');
    if (line.length > 0) {
      appendInlineNodes(p, line, doc, createIconNode, imageOptions);
    } else {
      p.appendChild(doc.createElement('br'));
    }
    fragment.appendChild(p);
    i += 1;
  }

  return fragment;
}

function cleanText(text) {
  return text.replaceAll(ZWSP, '');
}

function serializeInlineChildren(node) {
  return Array.from(node.childNodes).map(serializeInlineNode).join('');
}

function serializeInlineNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return cleanText(node.data);
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const tag = node.tagName;
  if (tag === 'BR') return '\n';

  if (node.dataset?.mdImage === 'true') {
    const src = sanitizeImageUrl(node.dataset.mdImageSrc || node.querySelector('img')?.getAttribute('src'));
    const alt = node.dataset.mdImageAlt ?? node.querySelector('img')?.getAttribute('alt') ?? '';
    const width = clampImageWidth(node.dataset.mdImageWidth);
    return src ? serializeMarkdownImage(alt, src, width) : '';
  }

  if (tag === 'IMG') {
    const src = sanitizeImageUrl(node.getAttribute('src'));
    const alt = node.getAttribute('alt') ?? '';
    const width = clampImageWidth(parseFloat(node.style?.width));
    return src ? serializeMarkdownImage(alt, src, width) : '';
  }

  if (node.dataset?.mdIcon) {
    return buildIconTag(node.dataset.mdIcon, node.dataset.mdIconColor || undefined);
  }

  if (node.dataset?.mdColor) {
    const color = sanitizeColor(node.dataset.mdColor);
    const inner = serializeInlineChildren(node);
    return color && inner ? `{color:${color}}${inner}{/color}` : inner;
  }

  if (node.dataset?.mdCopy === 'true') {
    const inner = serializeInlineChildren(node);
    return inner ? `{copy}${inner}{/copy}` : '';
  }

  if (tag === 'CODE') {
    const codeText = cleanText(node.textContent).replace(/`/g, "'");
    return codeText ? `\`${codeText}\`` : '';
  }

  const inner = serializeInlineChildren(node);

  if (tag === 'A') {
    const href = sanitizeUrl(node.getAttribute('href'));
    return href && inner.trim() ? `[${inner}](${href})` : inner;
  }

  if (tag === 'STRONG' || tag === 'B') {
    const match = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return match && match[2] ? `${match[1]}**${match[2]}**${match[3]}` : inner;
  }

  if (tag === 'EM' || tag === 'I') {
    const match = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return match && match[2] ? `${match[1]}*${match[2]}*${match[3]}` : inner;
  }

  if (tag === 'S' || tag === 'DEL' || tag === 'STRIKE') {
    const match = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return match && match[2] ? `${match[1]}~~${match[2]}~~${match[3]}` : inner;
  }

  if (tag === 'SPAN' && node.style?.color) {
    const color = sanitizeColor(node.style.color);
    return color && inner ? `{color:${color}}${inner}{/color}` : inner;
  }

  return inner;
}

function serializeTableCell(cell) {
  return serializeInlineChildren(cell)
    .replace(/\n+/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function serializeTable(tableEl) {
  const rows = Array.from(tableEl.querySelectorAll('tr'));
  if (rows.length === 0) return '';

  const matrix = rows.map((tr) =>
    Array.from(tr.children)
      .filter((el) => el.tagName === 'TH' || el.tagName === 'TD')
      .map(serializeTableCell)
  );
  const colCount = Math.max(...matrix.map((r) => r.length), 1);
  const padRow = (row) => {
    const out = [];
    for (let c = 0; c < colCount; c += 1) out.push(row[c] ?? '');
    return `| ${out.join(' | ')} |`;
  };

  const headerLine = padRow(matrix[0]);
  const separatorLine = `| ${Array.from({ length: colCount }, () => '---').join(' | ')} |`;
  const bodyLines = matrix.slice(1).map(padRow);
  return [headerLine, separatorLine, ...bodyLines].join('\n');
}

function serializeBlockNode(node) {
  if (node.nodeType === Node.TEXT_NODE) {
    return cleanText(node.data);
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return '';

  const tag = node.tagName;

  if (tag === 'BR') return '';

  if (tag === 'H1' || tag === 'H2' || tag === 'H3') {
    const hashes = '#'.repeat(Number(tag[1]));
    const text = serializeInlineChildren(node).replace(/\n+/g, ' ').trim();
    return text ? `${hashes} ${text}` : '';
  }

  if (tag === 'PRE') {
    const codeText = cleanText(node.textContent).replace(/\n$/, '');
    return `\`\`\`\n${codeText}\n\`\`\``;
  }

  if (tag === 'BLOCKQUOTE') {
    const raw = serializeInlineChildren(node).replace(/\n$/, '');
    return raw
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
  }

  if (tag === 'UL') {
    return Array.from(node.children)
      .filter((child) => child.tagName === 'LI')
      .map((li) => `- ${serializeInlineChildren(li).replace(/\n$/, '').trim()}`)
      .join('\n');
  }

  if (tag === 'OL') {
    return Array.from(node.children)
      .filter((child) => child.tagName === 'LI')
      .map((li, idx) => `${idx + 1}. ${serializeInlineChildren(li).replace(/\n$/, '').trim()}`)
      .join('\n');
  }

  if (tag === 'TABLE') {
    return serializeTable(node);
  }

  if (tag === 'P' || tag === 'DIV') {
    const text = serializeInlineChildren(node);
    // Un <p><br></p> representa una línea vacía real, no '\n' doble.
    if (text === '\n' && node.childNodes.length === 1 && node.firstChild?.tagName === 'BR') {
      return '';
    }
    return text.endsWith('\n') ? text.slice(0, -1) : text;
  }

  return serializeInlineNode(node);
}

/**
 * Serializa el DOM del editor visual de vuelta a Markdown estándar (GFM + tags `{color}`, `{copy}`, `{icon}`).
 */
export function domToRichMarkdown(root) {
  if (!root) return '';
  const blocks = [];
  let inlineBuffer = '';

  const flushInline = () => {
    if (inlineBuffer !== '') {
      blocks.push(inlineBuffer);
      inlineBuffer = '';
    }
  };

  const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'UL', 'OL', 'PRE', 'BLOCKQUOTE', 'TABLE']);

  Array.from(root.childNodes).forEach((child, index, list) => {
    if (child.nodeType === Node.ELEMENT_NODE && BLOCK_TAGS.has(child.tagName)) {
      flushInline();
      // En GFM, una tabla inmediatamente pegada a una lista o párrafo sin línea vacía
      // puede interpretarse como continuación del bloque anterior; aseguramos separación.
      if (child.tagName === 'TABLE' && blocks.length > 0 && blocks[blocks.length - 1] !== '') {
        blocks.push('');
      }
      blocks.push(serializeBlockNode(child));
      const nextChild = list[index + 1];
      if (
        child.tagName === 'TABLE' &&
        nextChild &&
        !(nextChild.nodeType === Node.ELEMENT_NODE && nextChild.tagName === 'P' && nextChild.textContent.replaceAll(ZWSP, '').trim() === '')
      ) {
        blocks.push('');
      }
    } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName === 'BR') {
      flushInline();
      blocks.push('');
    } else {
      inlineBuffer += serializeInlineNode(child);
    }
  });
  flushInline();

  // Limpia solo un trailing empty block cuando el editor está completamente vacío.
  const result = blocks.join('\n');
  return result.replaceAll(ZWSP, '').trim() === '' ? '' : result;
}
