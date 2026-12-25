// Utilidades puras para normalizar el payload JSON ({ meta, items }) opcional de NotificationsPanel,
// formatear timestamps ISO-8601 y validar URLs/colores de manera segura.

const SAFE_HREF_PATTERN = /^(https?:|mailto:|\/|#)/i;
const SAFE_COLOR_PATTERN = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)|var\(--[a-z0-9-]+\))$/i;
const ISO_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;

const TONE_TO_VARIANT = {
  neutral: 'neutral',
  default: 'neutral',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  error: 'danger',
};

const TONE_TO_BANNER_TYPE = {
  neutral: 'default',
  default: 'default',
  info: 'default',
  success: 'success',
  warning: 'warning',
  danger: 'danger',
  error: 'danger',
};

export function isNotificationsJsonPayload(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value) && Array.isArray(value.items));
}

export function getSafeHref(href) {
  if (typeof href !== 'string') return undefined;
  const trimmed = href.trim();
  return SAFE_HREF_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function getSafeColor(color) {
  if (typeof color !== 'string') return undefined;
  const trimmed = color.trim();
  return SAFE_COLOR_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function formatNotificationTimestamp(timestamp, locale = 'es') {
  if (!timestamp || typeof timestamp !== 'string') return timestamp;
  const trimmed = timestamp.trim();
  if (!ISO_TIMESTAMP_PATTERN.test(trimmed)) return timestamp;

  const date = new Date(trimmed);
  if (Number.isNaN(date.getTime())) return timestamp;

  const lang = String(locale || 'es').toLowerCase().startsWith('en') ? 'en' : 'es';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMs >= 0 && diffMin < 1) {
    return lang === 'en' ? 'just now' : 'ahora';
  }
  if (diffMs >= 0 && diffMin < 60) {
    return lang === 'en' ? `${diffMin}m ago` : `hace ${diffMin} min`;
  }
  const diffHours = Math.floor(diffMin / 60);
  if (diffMs >= 0 && diffHours < 24) {
    return lang === 'en' ? `${diffHours}h ago` : `hace ${diffHours} h`;
  }

  try {
    const datePart = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
      day: 'numeric',
      month: 'short',
    }).format(date);
    const timePart = new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
    return `${datePart}, ${timePart}`;
  } catch {
    return trimmed;
  }
}

/**
 * Normaliza un ítem que puede venir tanto en el formato manual clásico como en la
 * estructura JSON `{ id, read, dismissible, timestamp, banner, badge, title, referenceCode, message, actions }`.
 */
export function normalizeNotificationItem(raw, { locale = 'es', formatTimestamp } = {}) {
  if (!raw || typeof raw !== 'object') return raw;

  const bannerObj = raw.banner && typeof raw.banner === 'object' ? raw.banner : null;
  const badgeObj = raw.badge && typeof raw.badge === 'object' ? raw.badge : null;

  const rawTone = raw.variant || bannerObj?.tone || badgeObj?.tone || 'neutral';
  const variant = TONE_TO_VARIANT[String(rawTone).toLowerCase()] || 'neutral';

  const bannerColor = getSafeColor(bannerObj?.color);
  const badgeColor = getSafeColor(badgeObj?.color);
  const badgeTone = badgeObj?.tone ? String(badgeObj.tone).toLowerCase() : null;

  const category =
    raw.category ??
    (typeof raw.badge === 'string' ? raw.badge : badgeObj?.label);

  const badgeType =
    raw.badgeType ||
    (badgeTone ? TONE_TO_BANNER_TYPE[badgeTone] : undefined);

  const badgeTextColor = getSafeColor(raw.badgeTextColor || badgeObj?.textColor) || badgeColor;
  const badgeBgColor =
    getSafeColor(raw.badgeBgColor || badgeObj?.bgColor) ||
    (badgeColor ? `color-mix(in srgb, ${badgeColor} 15%, transparent)` : undefined);
  const badgeBorderColor = getSafeColor(raw.badgeBorderColor || badgeObj?.borderColor);

  const dotColor = getSafeColor(raw.dotColor) || bannerColor || badgeColor;

  const formattedTimestamp = formatTimestamp
    ? formatTimestamp(raw.timestamp, raw)
    : formatNotificationTimestamp(raw.timestamp, locale);

  const code = raw.code ?? raw.referenceCode;

  return {
    ...raw,
    variant,
    category,
    badgeType,
    badgeTextColor,
    badgeBgColor,
    badgeBorderColor,
    dotColor,
    code,
    timestamp: formattedTimestamp,
  };
}

export function buildOutlineButtonStyle({ bgColor, textColor, borderColor, hoverBgColor, extraStyle }) {
  const hoverBg = hoverBgColor || 'color-mix(in srgb, currentColor 8%, transparent)';
  return {
    backgroundColor: bgColor || 'transparent',
    color: textColor,
    border: `1px solid ${borderColor}`,
    '&:hover': {
      backgroundColor: hoverBg,
      borderColor,
    },
    ...extraStyle,
  };
}

export function resolveSlotContent(slot, context) {
  if (slot === undefined || slot === null || slot === false) return null;
  if (typeof slot === 'function') {
    const rendered = slot(context);
    return rendered === undefined || rendered === null || rendered === false ? null : rendered;
  }
  return slot;
}
