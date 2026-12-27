export const TEXT_HOURS_PICKER = {
  TITLE: 'Seleccionar Hora',
  TITLE_RANGE: 'Seleccionar Rango de Horario',
  PLACEHOLDER: '00:00 AM',
  PLACEHOLDER_RANGE: '00:00 AM – 00:00 PM',
  PLACEHOLDER_24H: '00:00',
  PLACEHOLDER_RANGE_24H: '00:00 – 00:00',
  LABEL_START: 'Inicio',
  LABEL_END: 'Fin',
  HOUR_SECTION_TITLE: 'HORA',
  MINUTE_SECTION_TITLE: 'MINUTOS',
  QUICK_PRESETS_TITLE: 'HORARIOS FRECUENTES',
  BUTTON_CLEAR: 'Borrar',
  BUTTON_CONFIRM: 'Confirmar',
  BUTTON_NOW: 'Hora actual',
  SCROLL_UP: 'Subir',
  SCROLL_DOWN: 'Bajar',
  CLOSE_ARIA_LABEL: 'Cerrar selector de hora',
};

export const DEFAULT_HOURS_MODAL_WIDTH = '440px';
export const DEFAULT_HOURS_MODAL_DENSE_WIDTH = '548px';
export const DENSE_MINUTES_THRESHOLD = 12;
export const DENSE_MINUTES_MAX_HEIGHT_12H = '144px';
export const DENSE_MINUTES_MAX_HEIGHT_24H = '184px';
export const DENSE_MINUTES_SCROLL_STEP = 112;
export const DEFAULT_HOURS_DRAGGABLE = true;
export const DEFAULT_HOURS_RESIZABLE = false;
export const DEFAULT_HOURS_BACKDROP = true;

export const PERIOD_OPTIONS = [
  { value: 'AM', label: 'AM' },
  { value: 'PM', label: 'PM' },
];

export const HOURS_LIST = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

export const HOURS_LIST_24 = Array.from({ length: 24 }, (_, i) => i);

export const MINUTES_LIST = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

export const QUICK_TIMES = [
  { label: '08:00 AM', h24: 8, m: 0 },
  { label: '09:00 AM', h24: 9, m: 0 },
  { label: '10:00 AM', h24: 10, m: 0 },
  { label: '11:00 AM', h24: 11, m: 0 },
  { label: '02:00 PM', h24: 14, m: 0 },
  { label: '03:00 PM', h24: 15, m: 0 },
  { label: '04:00 PM', h24: 16, m: 0 },
  { label: '05:00 PM', h24: 17, m: 0 },
];
