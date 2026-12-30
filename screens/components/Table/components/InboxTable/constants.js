export const INBOX_VARIANTS = {
  INBOX: 'inbox',
  MAIL: 'mail',
};

export const INBOX_COLUMNS_MODES = {
  AUTO: 'auto',
  APPEND: 'append',
  REPLACE: 'replace',
};

export const INBOX_BUILTIN_COLUMN_KEYS = ['sender', 'subject', 'tags', 'attachments', 'timestamp'];

export const INBOX_COLUMN_DEFAULT_WIDTHS = {
  sender: 176,
  tags: 168,
  attachments: 108,
  timestamp: 78,
  select: 152,
  'popover-select': 136,
  datepicker: 134,
  input: 148,
  button: 112,
  actions: 148,
  switch: 74,
  checkbox: 68,
  badge: 124,
  date: 108,
  number: 96,
  link: 148,
  text: 148,
};

export const DEFAULT_INBOX_MAX_HEIGHT = '70vh';
export const DEFAULT_INBOX_SKELETON_ROWS = 8;
export const DEFAULT_INBOX_EMPTY_MESSAGE = 'No hay conversaciones en esta bandeja.';
export const DEFAULT_INBOX_OVERFLOW_MAX_HEIGHT = 360;
export const DEFAULT_INBOX_OVERFLOW_MIN_WIDTH = 248;
export const DEFAULT_INBOX_ICON_SIZE = 15;
export const DEFAULT_INBOX_CHEVRON_SIZE = 14;
export const DEFAULT_INBOX_TOOLTIP_POSITION = 'top';

export const DEFAULT_INBOX_LABELS = {
  selectAll: 'Seleccionar todas',
  selectNone: 'Deseleccionar todas',
  selectRow: 'Seleccionar conversación',
  quickSelect: 'Opciones de selección',
  moreActions: 'Más acciones',
  rowActions: 'Acciones de fila',
  prevPage: 'Página anterior',
  nextPage: 'Página siguiente',
  star: 'Destacar con estrella',
  unstar: 'Quitar estrella',
  markImportant: 'Marcar como importante',
  markNotImportant: 'Quitar marca de importante',
  dismissBanner: 'Cerrar aviso de selección',
  retry: 'Reintentar',
  attachmentsTooltip: 'Archivos adjuntos',
};

export const DEFAULT_INBOX_COLUMN_LABELS = {
  sender: 'REMITENTE',
  subject: 'ASUNTO Y MENSAJE',
  tags: 'ETIQUETAS',
  attachments: 'ADJUNTOS',
  timestamp: 'FECHA',
  actions: 'ACCIONES',
};

export const QUICK_SELECT_IDS = {
  ALL: 'all',
  NONE: 'none',
  READ: 'read',
  UNREAD: 'unread',
  STARRED: 'starred',
  UNSTARRED: 'unstarred',
};

export const DEFAULT_QUICK_SELECT_OPTIONS = [
  { id: QUICK_SELECT_IDS.ALL, label: 'Todas' },
  { id: QUICK_SELECT_IDS.NONE, label: 'Ninguna' },
  { id: QUICK_SELECT_IDS.READ, label: 'Leídas' },
  { id: QUICK_SELECT_IDS.UNREAD, label: 'No leídas' },
  { id: QUICK_SELECT_IDS.STARRED, label: 'Destacadas' },
  { id: QUICK_SELECT_IDS.UNSTARRED, label: 'Sin destacar' },
];
