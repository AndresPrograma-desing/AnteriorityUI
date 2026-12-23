export const DEFAULT_TITLE = 'Notificaciones';
export const DEFAULT_EMPTY_MESSAGE = 'No tenés notificaciones nuevas.';
export const DEFAULT_MAX_HEIGHT = 400;
export const DEFAULT_DISMISS_LABEL = 'Quitar notificación';
export const DEFAULT_EMPTY_ICON_SIZE = 46;
export const DEFAULT_EMPTY_MIN_HEIGHT = 200;
export const DEFAULT_CLOSE_NOTIFICACION_CLOSE = 'Quitar';
export const DEFAULT_WIDTH = 420;
export const DEFAULT_MARK_ALL_READ_LABEL = 'Marcar leído';
export const DEFAULT_MARK_READ_LABEL = 'Marcar leído';
export const DEFAULT_SETTINGS_LABEL = 'Configurar notificaciones';
export const DEFAULT_SHOW_LESS_LABEL = 'Mostrar menos';

export const DEFAULT_LABELS_ES = {
  title: DEFAULT_TITLE,
  markAllRead: DEFAULT_MARK_ALL_READ_LABEL,
  markRead: DEFAULT_MARK_READ_LABEL,
  settings: DEFAULT_SETTINGS_LABEL,
  dismiss: DEFAULT_CLOSE_NOTIFICACION_CLOSE,
  viewAll: (count) =>
    typeof count === 'number' && count > 0
      ? `Ver todas las notificaciones (${count})`
      : 'Ver todas las notificaciones',
  showLess: DEFAULT_SHOW_LESS_LABEL,
  unreadBadge: (count) => (count === 1 ? '1 nueva' : `${count} nuevas`),
  emptyMessage: DEFAULT_EMPTY_MESSAGE,
};

export const DEFAULT_LABELS_EN = {
  title: 'Notifications',
  markAllRead: 'Mark all read',
  markRead: 'Mark as read',
  settings: 'Notification settings',
  dismiss: 'Dismiss',
  viewAll: (count) =>
    typeof count === 'number' && count > 0
      ? `View all notifications (${count})`
      : 'View all notifications',
  showLess: 'Show less',
  unreadBadge: (count) => `${count} new`,
  emptyMessage: 'You have no new notifications.',
};

export const LABELS_BY_LOCALE = {
  es: DEFAULT_LABELS_ES,
  en: DEFAULT_LABELS_EN,
};

// Paleta por variante para el punto indicador, el Barnner de categoría y el enlace de acción.
export const VARIANT_STYLES = {
  neutral: {
    dotColor: '#14b8a6',
    bannerType: 'default',
    actionColor: '#1d4ed8',
  },
  info: {
    dotColor: '#14b8a6',
    bannerType: 'success',
    actionColor: '#1d4ed8',
  },
  success: {
    dotColor: '#10b981',
    bannerType: 'success',
    actionColor: '#1d4ed8',
  },
  warning: {
    dotColor: '#eab308',
    bannerType: 'warning',
    actionColor: '#92400e',
  },
  danger: {
    dotColor: '#ef4444',
    bannerType: 'danger',
    actionColor: '#b91c1c',
  },
};

export function resolveNotificationLabels(locale = 'es', overrides = {}) {
  const key = String(locale || 'es').toLowerCase().split('-')[0];
  const base = LABELS_BY_LOCALE[key] || DEFAULT_LABELS_ES;
  return { ...base, ...overrides };
}
