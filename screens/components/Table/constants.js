export const VARIANTS = {
  A: 'A',
  B: 'B',
  RESULTS: 'results',
  RESPONSIVE: 'responsive',
  INBOX: 'inbox',
  MAIL: 'mail',
};
export const DEFAULT_VARIANT = 'A';

export const FILTER_MODES = {
  POPOVER: 'popover',
  CYCLE: 'cycle',
};

export const FILTER_SELECTION_MODES = {
  SINGLE: 'single',
  MULTIPLE: 'multiple',
  NONE: 'none',
};

export const DEFAULT_FILTER_MODE = FILTER_MODES.POPOVER;
export const DEFAULT_FILTER_SELECTION_MODE = FILTER_SELECTION_MODES.SINGLE;
export const DEFAULT_FILTER_SEARCHABLE = false;
export const DEFAULT_FILTER_CLOSE_ON_SELECT = false;
export const DEFAULT_SHOW_FILTER_COUNT = true;
export const DEFAULT_SHOW_FILTER_SELECT_ALL = true;
export const DEFAULT_SHOW_FILTER_CHIP_ICON = true;
export const DEFAULT_FILTER_CHIP_SIZE = 'small';
export const DEFAULT_FILTER_CHIP_VARIANT = 'outlined';
export const DEFAULT_FILTER_ACTIVE_COLOR = '#10b981';
export const DEFAULT_FILTER_POPOVER_MAX_HEIGHT = 240;
export const DEFAULT_FILTER_POPOVER_Z_INDEX = 10500;
export const DEFAULT_CLEAR_FILTERS_LABEL = 'Limpiar filtros';
export const DEFAULT_CLEAR_COLUMN_FILTER_LABEL = 'Limpiar';
export const DEFAULT_SELECT_ALL_FILTER_LABEL = 'Todos';
export const DEFAULT_FILTER_SEARCH_PLACEHOLDER = 'Buscar opción...';
export const DEFAULT_FILTER_EMPTY_OPTIONS_LABEL = 'Sin opciones';

export const DEFAULT_MAX_HEIGHT = '70vh';
export const DEFAULT_MIN_HEIGHT = '360px';
export const DEFAULT_SKELETON_ROWS = 6;
export const DEFAULT_SCROLL_LEFT_LABEL = 'Desplazar tabla a la izquierda';
export const DEFAULT_SCROLL_RIGHT_LABEL = 'Desplazar tabla a la derecha';
export const DEFAULT_SCROLL_SLIDER_LABEL = 'Posición horizontal de la tabla';
export const DEFAULT_RESPONSIVE_VISIBLE_COLUMNS = 3;
export const DEFAULT_RESPONSIVE_MOBILE_VISIBLE_COLUMNS = 1;
export const DEFAULT_RESPONSIVE_BREAKPOINT = 640;
export const DEFAULT_MOBILE_BREAKPOINT = 640;

export const MOBILE_LAYOUT_MODES = {
  AUTO: 'auto',
  CARDS: 'cards',
  TABLE: 'table',
};
export const DEFAULT_MORE_OPTIONS_LABEL = 'Más opciones';
export const DEFAULT_MORE_OPTIONS_MAX_HEIGHT = 320;

// Cada variante conserva su look original: apunta a su propio CSS module y a su prefijo de
// variables CSS (--tableA-* / --tableB-*). `emptyMessage` default también difiere (con/sin punto).
export const VARIANT_CONFIG = {
  A: { prefix: 'tableA', wrapper: 'tableWrapper', table: 'table', row: 'row', emptyMessage: 'No hay datos disponibles' },
  B: { prefix: 'tableB', wrapper: 'tableContainer', table: 'modernTable', row: 'tableRow', emptyMessage: 'No hay datos disponibles.' },
  responsive: { prefix: 'tableA', wrapper: 'tableWrapper', table: 'table', row: 'row', emptyMessage: 'No hay datos disponibles' },
};
