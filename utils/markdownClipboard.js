// Punto de entrada público para copiado/pegado inteligente de Markdown con imágenes:
//   import { copyMarkdownSmart, useSmartMarkdownCopy, extractMarkdownImages } from 'anteriority-ui/utils/markdownClipboard';
export {
  extractMarkdownImages,
  isLocalImageReference,
  sanitizeClipboardImageUrl,
  dataUrlToBlob,
  blobToDataUrl,
  ensurePngBlob,
  resolveImageBlob,
  buildSafeRichHtmlFromMarkdown,
  copyMarkdownSmart,
  resolveSmartClipboardPaste,
} from '../common/markdown/smartClipboard';

export { default as useSmartMarkdownCopy } from '../common/hooks/useSmartMarkdownCopy';
