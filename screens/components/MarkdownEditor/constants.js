import {
  DEFAULT_MARKDOWN_PENDING_COLOR,
  DEFAULT_MARKDOWN_TOOL_LABELS,
  EN_MARKDOWN_TOOL_LABELS,
} from '../../../common/markdown/constants';

export const DEFAULT_LABELS = {
  ...DEFAULT_MARKDOWN_TOOL_LABELS,
  editorTab: 'Editor',
  splitTab: 'Dividido',
  previewTab: 'Vista previa',
  splitEmptyPreview: 'Vista previa del formato markdown...',
  previewEmptyPreview: 'Sin contenido para previsualizar',
  titleTooltip: 'Título',
  heading2Tooltip: 'Encabezado principal',
  heading3Tooltip: 'Subtítulo',
  resizeHandleTitle: 'Arrastra para cambiar la altura (doble click para expandir/reducir)',
  splitResizeHandleTitle: 'Arrastra para ajustar el ancho entre editor y vista previa (doble click para restablecer)',
};

export const EN_LABELS = {
  ...EN_MARKDOWN_TOOL_LABELS,
  editorTab: 'Editor',
  splitTab: 'Split',
  previewTab: 'Preview',
  splitEmptyPreview: 'Markdown preview...',
  previewEmptyPreview: 'Nothing to preview',
  resizeHandleTitle: 'Drag to resize height (double click to expand/collapse)',
  splitResizeHandleTitle: 'Drag to adjust width between editor and preview (double click to reset)',
};

export const LABELS_BY_LOCALE = {
  es: DEFAULT_LABELS,
  en: EN_LABELS,
};

export const DEFAULT_PENDING_COLOR = DEFAULT_MARKDOWN_PENDING_COLOR;

// Límites de arrastre del resize handle (en px) y los dos "escalones" que alterna el
// doble click (ver utils.js -> getDoubleClickHeight).
export const MIN_EDITOR_HEIGHT = 180;
export const MAX_EDITOR_HEIGHT = 1200;
export const DOUBLE_CLICK_COLLAPSED_HEIGHT = 320;
export const DOUBLE_CLICK_EXPANDED_HEIGHT = 580;
export const DOUBLE_CLICK_EXPAND_THRESHOLD = 450;

export const DEFAULT_SPLIT_RATIO = 0.5;
export const DEFAULT_SPLIT_MIN_WIDTH = 180;
export const DEFAULT_SPLIT_HANDLE_SIZE = 14;

export const IMAGE_TOKEN_PREFIX = 'imagen';
