export const OPTION_BUTTON_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
};

export const OPTION_BUTTON_ALIGNS = {
  LEFT: 'left',
  CENTER: 'center',
};

export const DEFAULT_OPTION_BUTTON_SIZE = OPTION_BUTTON_SIZES.MEDIUM;
export const DEFAULT_OPTION_BUTTON_RADIUS = '9px';
export const DEFAULT_OPTION_BUTTON_ACCENT = '#6366f1';
export const DEFAULT_OPTION_BUTTON_CHECK_STROKE = 2.4;

export const OPTION_BUTTON_SIZE_METRICS = {
  small: {
    minHeight: '28px',
    padding: '4px 10px',
    fontSize: '0.78rem',
    gap: '6px',
    iconSize: 13,
    checkSize: 12,
  },
  medium: {
    minHeight: '36px',
    padding: '7px 12px',
    fontSize: '0.84rem',
    gap: '8px',
    iconSize: 14,
    checkSize: 13,
  },
  large: {
    minHeight: '42px',
    padding: '9px 14px',
    fontSize: '0.92rem',
    gap: '9px',
    iconSize: 16,
    checkSize: 14,
  },
};

export const OPTION_BUTTON_COLOR_MIX = {
  ACTIVE_BG: '14%',
  ACTIVE_BORDER: '45%',
  ACTIVE_HOVER_BG: '22%',
  ACTIVE_HOVER_BORDER: '65%',
};

export const OPTION_BUTTON_INACTIVE_DEFAULTS = {
  BG: 'var(--opt-btn-bg, #f8fafc)',
  TEXT: 'var(--opt-btn-text, #334155)',
  ICON: 'var(--opt-btn-icon, #64748b)',
  BORDER: 'var(--opt-btn-border, #e2e8f0)',
  HOVER_BG: 'var(--opt-btn-hover-bg, #f1f5f9)',
  HOVER_BORDER: 'var(--opt-btn-hover-border, #cbd5e1)',
  HOVER_TEXT: 'var(--opt-btn-hover-text, #0f172a)',
};

export const MAX_COLOR_LENGTH = 120;

// Permite colores CSS seguros (hex, nombres estándar, rgb/rgba/hsl/hsla, var(--...),
// transparent, currentColor) bloqueando inyección de propiedades o url()/expression().
export const SAFE_COLOR_PATTERN = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|transparent|currentColor|(?:rgb|hsl)a?\(\s*[0-9.%\s,/+-]+\)|var\(--[a-z0-9-]+(?:\s*,\s*[^;{}()]+)?\))$/i;
export const SAFE_IMAGE_SRC_PATTERN = /^(https:\/\/|http:\/\/localhost(?::\d+)?\/|\/(?!\/)|\.\/|\.\.\/|data:image\/(?:png|jpe?g|gif|webp|avif);base64,)/i;
export const ICON_IDENTIFIER_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;
export const ALPHANUMERIC_ICON_PATTERN = /^[A-Za-z][A-Za-z0-9]+$/;
