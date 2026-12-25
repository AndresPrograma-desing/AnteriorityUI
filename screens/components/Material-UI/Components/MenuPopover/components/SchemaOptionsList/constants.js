export const SCHEMA_OPTION_SELECTION_MODES = {
  MULTIPLE: 'multiple',
  SINGLE: 'single',
  ACTION: 'action',
};

export const SCHEMA_OPTION_LAYOUTS = {
  VERTICAL: 'vertical',
  INLINE: 'inline',
};

export const SCHEMA_OPTION_SELECTION_MODE_ALIASES = {
  multiple: SCHEMA_OPTION_SELECTION_MODES.MULTIPLE,
  multi: SCHEMA_OPTION_SELECTION_MODES.MULTIPLE,
  single: SCHEMA_OPTION_SELECTION_MODES.SINGLE,
  action: SCHEMA_OPTION_SELECTION_MODES.ACTION,
  none: SCHEMA_OPTION_SELECTION_MODES.ACTION,
};

export const DEFAULT_SCHEMA_SELECTION_MODE = SCHEMA_OPTION_SELECTION_MODES.MULTIPLE;
export const DEFAULT_SCHEMA_LAYOUT = SCHEMA_OPTION_LAYOUTS.VERTICAL;
export const DEFAULT_SCHEMA_CHIP_SIZE = 'medium';
export const DEFAULT_SCHEMA_INLINE_CHIP_SIZE = 'small';
export const DEFAULT_SCHEMA_CHIP_RADIUS = '9px';
export const DEFAULT_SCHEMA_INLINE_CHIP_RADIUS = '8px';
export const DEFAULT_SCHEMA_ALLOW_DESELECT = true;
export const DEFAULT_SCHEMA_SHOW_CHECK = true;
export const DEFAULT_SCHEMA_SHOW_COUNT = true;
export const DEFAULT_SCHEMA_SHOW_DIVIDER = true;
export const DEFAULT_SCHEMA_MAX_HEIGHT = 280;
export const DEFAULT_SCHEMA_COLUMNS = 1;
export const DEFAULT_SCHEMA_SCROLL_RESERVE_THRESHOLD = 6;
export const DEFAULT_SCHEMA_SEARCH_THRESHOLD = 8;
export const DEFAULT_SCHEMA_SEARCH_PLACEHOLDER = 'Buscar...';
export const DEFAULT_SCHEMA_EMPTY_SEARCH_TEXT = 'Sin resultados';

export const SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS = {
  BG: 'var(--mp-opt-bg, var(--cp-top-opt-bg, var(--cp-muted-bg, #f8fafc)))',
  TEXT: 'var(--mp-opt-text, var(--cp-top-opt-text, var(--cp-text, #334155)))',
  ICON: 'var(--mp-opt-icon, var(--cp-top-opt-icon, var(--cp-muted, #64748b)))',
  BORDER: 'var(--mp-opt-border, var(--cp-top-opt-border, var(--cp-border, #e2e8f0)))',
  HOVER_BG: 'var(--mp-opt-hover-bg, var(--cp-top-opt-hover-bg, var(--cp-hover-bg, #f1f5f9)))',
  HOVER_BORDER: 'var(--mp-opt-hover-border, var(--cp-top-opt-hover-border, var(--cp-border, #cbd5e1)))',
  HOVER_TEXT: 'var(--mp-opt-hover-text, var(--cp-top-opt-hover-text, var(--cp-text, #0f172a)))',
};
