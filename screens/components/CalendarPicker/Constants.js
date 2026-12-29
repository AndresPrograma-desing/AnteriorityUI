export const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export const MONTHS_SHORT = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun',
  'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

export const CALENDAR_VARIANTS = {
  POPOVER: 'popover',
  INLINE: 'inline',
  COMPACT: 'compact',
  COMPACT_INLINE: 'compact-inline',
};

export const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const WEEKDAYS_ABBR = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

export const BUTTONS = {
  CLEAR: 'Borrar',
  TODAY: 'Hoy',
  CONFIRM: 'Confirmar Selección',
};

export const RANGE_HINTS = {
  START: 'Seleccioná la fecha de inicio',
  END: 'Seleccioná la fecha de fin',
};

export const NAV_MODES = {
  MONTH: 'month',
  YEAR: 'year',
};

export const INPUT_VARIANTS = {
  OUTLINED: 'outlined',
  UNDERLINE: 'underline',
  STANDARD: 'standard',
  FILLED: 'filled',
};

export const SELECTED_VARIANTS = {
  FILLED: 'filled',
  OUTLINE: 'outline',
};

export const DEFAULT_CALENDAR_VARIANT = CALENDAR_VARIANTS.POPOVER;
export const DEFAULT_NAV_MODE = NAV_MODES.MONTH;
export const DEFAULT_INPUT_VARIANT = INPUT_VARIANTS.OUTLINED;
export const DEFAULT_SELECTED_VARIANT = SELECTED_VARIANTS.FILLED;
export const DEFAULT_SHOW_FOOTER = false;
export const DEFAULT_COMPACT_SHOW_FOOTER = true;
export const DEFAULT_WEEK_STARTS_ON = 1;
export const DEFAULT_DATE_FORMAT = 'dd/MM/yyyy';

export const COMPACT_POPOVER_WIDTH = 248;
export const COMPACT_SKELETON_CELL_COUNT = 35;

export const HOLD_INITIAL_DELAY_MS = 350;
export const HOLD_REPEAT_INTERVAL_MS = 110;

export const POPOVER_GAP = 8;
export const POPOVER_VIEWPORT_MARGIN = 8;
export const DEFAULT_POPOVER_Z_INDEX = 10500;
export const SKELETON_CELL_COUNT = 42;

export const DEFAULT_LABELS = {
  month: 'Mes',
  year: 'Año',
  clear: BUTTONS.CLEAR,
  today: BUTTONS.TODAY,
  confirm: BUTTONS.CONFIRM,
  rangeStart: RANGE_HINTS.START,
  rangeEnd: RANGE_HINTS.END,
  placeholder: 'dd/mm/aaaa',
  rangePlaceholder: 'dd/mm/aaaa – dd/mm/aaaa',
  prevMonth: 'Mes anterior',
  nextMonth: 'Mes siguiente',
  prevYear: 'Año anterior',
  nextYear: 'Año siguiente',
  loadingMonth: 'Cargando días del mes...',
};

// lucide-react no tiene las 8 fases lunares como íconos distintos (solo un
// ícono de luna genérico) — react-icons/wi (Weather Icons) sí trae las 8 como
// SVG reales; se usa el ícono del medio de cada serie "crescent"/"gibbous"
// (ej. WiMoonWaxingCrescent3 de 5) como representativo de esa fase genérica.
// El componente importa los íconos directamente desde 'react-icons/wi' (no
// quedan acá para no mezclar componentes de ícono con constantes de datos);
// esto solo define el orden/metadata de las 8 fases del ciclo.
export const MOON_PHASES = [
  { key: 'new', label: 'Luna nueva' },
  { key: 'waxing-crescent', label: 'Luna creciente' },
  { key: 'first-quarter', label: 'Cuarto creciente' },
  { key: 'waxing-gibbous', label: 'Gibosa creciente' },
  { key: 'full', label: 'Luna llena' },
  { key: 'waning-gibbous', label: 'Gibosa menguante' },
  { key: 'last-quarter', label: 'Cuarto menguante' },
  { key: 'waning-crescent', label: 'Luna menguante' },
];
