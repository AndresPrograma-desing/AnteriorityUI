export const MAX_UI_COLOR_LENGTH = 120;

// Permite colores CSS seguros (hex, nombres estándar, rgb/rgba/hsl/hsla, var(--...),
// transparent, currentColor) bloqueando inyección de propiedades, url() o expression().
export const SAFE_UI_COLOR_PATTERN =
  /^(#[0-9a-f]{3,8}|[a-z]{3,20}|transparent|currentColor|(?:rgb|hsl)a?\(\s*[0-9.%\s,/+-]+\)|var\(--[a-z0-9-]+(?:\s*,\s*[^;{}()]+)?\))$/i;

// Permite únicamente URLs seguras para acciones/enlaces declarativos provenientes de DB/API.
export const SAFE_UI_URL_PATTERN = /^(https?:\/\/|\/(?!\/)|\.\/|\.\.\/|#)/i;

export const UI_ACTION_TYPES = {
  BUTTON: 'button',
  COPY: 'copy',
};

export const UI_BUILTIN_ACTIONS = {
  CLOSE: 'close',
  CANCEL: 'cancel',
  CONFIRM: 'confirm',
  SUBMIT: 'submit',
};

export const UI_BLOCK_TYPES = {
  TEXT: 'text',
  MARKDOWN: 'markdown',
  SCHEMA: 'schema',
  CALLOUT: 'callout',
  CHIPS: 'chips',
  ACTIONS: 'actions',
  DIVIDER: 'divider',
};

export const ALLOWED_BUTTON_VARIANTS = new Set([
  'primary',
  'secondary',
  'outline',
  'ghost',
  'danger',
  'tab',
  'list-item',
]);

export const ALLOWED_SIZES = new Set(['small', 'medium', 'large']);

export const ALLOWED_CHIP_VARIANTS = new Set(['outlined', 'filled', 'soft']);

export const ALLOWED_TEXT_VARIANTS = new Set([
  'h1',
  'h2',
  'h3',
  'body',
  'caption',
  'inherit',
]);

export const ALLOWED_CALLOUT_VARIANTS = new Set([
  'info',
  'warning',
  'danger',
  'success',
  'neutral',
]);
