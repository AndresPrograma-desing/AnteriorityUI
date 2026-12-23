import {
  DEFAULT_MARKDOWN_IMAGE_WIDTH,
  MAX_MARKDOWN_IMAGE_WIDTH,
  MIN_MARKDOWN_IMAGE_WIDTH,
} from './constants';

// Utilidades puras para leer y serializar el ancho de imágenes en Markdown estándar (CommonMark)
// usando el campo `title` (`![alt](url "w=320")`), sin HTML crudo y compatible con react-markdown.

const WIDTH_TOKEN_PATTERN = /(?:^|\s)w=(\d{2,4})(?:\s|$)/i;

export function clampImageWidth(
  value,
  min = MIN_MARKDOWN_IMAGE_WIDTH,
  max = MAX_MARKDOWN_IMAGE_WIDTH
) {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(Math.max(min, Math.min(max, num)));
}

/**
 * Extrae el ancho (`w=NNN`) de un `title` Markdown y devuelve también el título limpio
 * para no mostrar "w=320" como tooltip nativo del navegador.
 */
export function parseMarkdownImageTitle(
  title,
  min = MIN_MARKDOWN_IMAGE_WIDTH,
  max = MAX_MARKDOWN_IMAGE_WIDTH
) {
  if (typeof title !== 'string' || !title.trim()) {
    return { width: null, cleanTitle: undefined };
  }

  const match = title.match(WIDTH_TOKEN_PATTERN);
  if (!match) {
    return { width: null, cleanTitle: title };
  }

  const width = clampImageWidth(match[1], min, max);
  const cleanTitle = title.replace(WIDTH_TOKEN_PATTERN, ' ').trim() || undefined;
  return { width, cleanTitle };
}

/**
 * Serializa una imagen Markdown conservando el ancho solo cuando difiere del tamaño por defecto
 * o cuando el usuario lo redimensionó explícitamente.
 */
export function serializeMarkdownImage(alt, src, width) {
  const safeAlt = String(alt ?? '').replace(/\]/g, '\\]');
  const safeWidth = clampImageWidth(width);
  if (safeWidth && safeWidth !== DEFAULT_MARKDOWN_IMAGE_WIDTH) {
    return `![${safeAlt}](${src} "w=${safeWidth}")`;
  }
  return `![${safeAlt}](${src})`;
}
