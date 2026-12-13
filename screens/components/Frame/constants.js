export const FRAME_VARIANTS = {
  DEFAULT: 'default',
  DIALOG: 'dialog',
  OUTLINED: 'outlined',
  COMPACT: 'compact',
};

export const VALID_VARIANTS = Object.values(FRAME_VARIANTS);

export const TITLE_ALIGNMENTS = {
  LEFT: 'left',
  CENTER: 'center',
  RIGHT: 'right',
};

export const VALID_TITLE_ALIGNMENTS = Object.values(TITLE_ALIGNMENTS);

export const ICON_POSITIONS = {
  LEFT: 'left',
  RIGHT: 'right',
};

export const VALID_ICON_POSITIONS = Object.values(ICON_POSITIONS);

export const FOOTER_ALIGNMENTS = {
  STRETCH: 'stretch',
  LEFT: 'left',
  CENTER: 'center',
  RIGHT: 'right',
  BETWEEN: 'between',
};

export const VALID_FOOTER_ALIGNMENTS = Object.values(FOOTER_ALIGNMENTS);

export const DEFAULT_VARIANT = FRAME_VARIANTS.DEFAULT;
export const DEFAULT_TITLE_ALIGN = TITLE_ALIGNMENTS.CENTER;
export const DEFAULT_ICON_POSITION = ICON_POSITIONS.RIGHT;
export const DEFAULT_FOOTER_ALIGN = FOOTER_ALIGNMENTS.STRETCH;

export const DEFAULT_LOADING_TYPE = 'spinner';
export const DEFAULT_LOADING_VARIANT = 'default';
export const DEFAULT_SKELETON_COUNT = 3;

export const DEFAULT_CANCEL_TEXT = 'Cancelar';
export const DEFAULT_CONFIRM_TEXT = 'Confirmar';
export const DEFAULT_ICON_SIZE = 20;
