export const SEGMENTED_SIZES = {
  SMALL: 'small',
  MEDIUM: 'medium',
  LARGE: 'large',
};

export const VALID_SIZES = Object.values(SEGMENTED_SIZES);

export const SEGMENTED_OVERFLOW_MODES = {
  MENU: 'menu',
  SCROLL: 'scroll',
};

export const VALID_OVERFLOW_MODES = Object.values(SEGMENTED_OVERFLOW_MODES);

export const DEFAULT_SIZE = SEGMENTED_SIZES.SMALL;
export const DEFAULT_FULL_WIDTH = false;
export const DEFAULT_DISABLED = false;
export const DEFAULT_OVERFLOW_MODE = SEGMENTED_OVERFLOW_MODES.MENU;
export const DEFAULT_OVERFLOW_LABEL = 'Más opciones';

export const DEFAULT_PINNABLE = false;
export const DEFAULT_MOVE_PINNED_TO_START = true;
export const DEFAULT_SHOW_PIN_INDICATOR = true;
export const DEFAULT_ENABLE_PIN_SHORTCUT = true;
export const DEFAULT_PIN_LABEL = 'Anclar pestaña';
export const DEFAULT_UNPIN_LABEL = 'Desanclar pestaña';
export const DEFAULT_PIN_SHORTCUT = 'alt+a';

export const ICON_SIZES = {
  small: 14,
  medium: 16,
  large: 18,
};

export const PIN_INDICATOR_SIZES = {
  small: 11,
  medium: 12,
  large: 13,
};

export const RIPPLE_DIAMETER_MULTIPLIER = 2.2;
export const MAX_ACTIVE_RIPPLES = 5;
