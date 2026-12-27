import { THEME_MODES } from '../../../common/theme/colors';

export const MODAL_SIZES = {
  SM: 'sm',
  MD: 'md',
  LG: 'lg',
  XL: 'xl',
  FULL: 'full',
};

export const MODAL_SIZE_WIDTHS = {
  sm: '480px',
  md: '640px',
  lg: '760px',
  xl: '960px',
  full: '94vw',
};

export const MODAL_THEMES = THEME_MODES;

export const DEFAULT_MODAL_SIZE = MODAL_SIZES.LG;
export const DEFAULT_MODAL_THEME = THEME_MODES.LIGHT;
export const DEFAULT_MODAL_MAX_HEIGHT = '62vh';
export const DEFAULT_MODAL_CLOSE_SHORTCUT = 'ctrl+x';
export const DEFAULT_MODAL_VIEWPORT_MARGIN = 12;
export const DEFAULT_MODAL_MIN_WIDTH = 340;
export const DEFAULT_MODAL_MIN_HEIGHT = 220;
export const DEFAULT_MODAL_PERSISTENT = false;
export const DEFAULT_MODAL_PERSISTENT_DURATION = 3000;
export const DEFAULT_MODAL_PERSISTENT_SHAKE_MS = 380;
export const DEFAULT_MODAL_PERSISTENT_ICON = 'Lock';

export const DEFAULT_MODAL_LABELS = {
  title: '',
  buttonLabel: 'Abrir modal',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  closeAriaLabel: 'Cerrar modal',
  dragHint: 'Arrastrá para mover (doble clic para centrar)',
  resizeAriaLabel: 'Redimensionar modal',
  loadingMarkdown: 'Cargando contenido...',
  persistentMessage: 'Este modal está bloqueado. Usa los controles internos para cerrarlo.',
};
