export const INBOX_VARIANTS = {
  INBOX: 'inbox',
  MAIL: 'mail',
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
