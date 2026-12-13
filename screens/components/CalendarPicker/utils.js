import {
  startOfDay,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  addDays,
  addMonths,
  subMonths,
  addYears,
  subYears,
  isBefore,
  isAfter,
  isSameDay,
  parse,
  isValid,
} from 'date-fns';
import Holidays from 'date-holidays';
import {
  MONTHS,
  WEEKDAYS,
  WEEKDAYS_ABBR,
  DEFAULT_LABELS,
  DEFAULT_WEEK_STARTS_ON,
  DEFAULT_DATE_FORMAT,
  POPOVER_GAP,
  POPOVER_VIEWPORT_MARGIN,
  MOON_PHASES,
} from './Constants';

// date-holidays no trae caché propia entre renders — una instancia por país
// alcanza para toda la vida de la app (los datos de reglas de feriados son
// estáticos), así que se memoiza por código de país en vez de recrear la
// instancia en cada cálculo de mes.
const holidaysInstanceCache = new Map();

const getHolidaysInstance = (country) => {
  if (!country) return null;
  if (!holidaysInstanceCache.has(country)) {
    const hd = new Holidays();
    try {
      hd.init(country, { types: ['public', 'bank', 'school', 'optional', 'observance'] });
    } catch {
      // Código de país inválido/no soportado por date-holidays: se cachea
      // igual como `null` para no reintentar el init en cada render.
      holidaysInstanceCache.set(country, null);
      return null;
    }
    holidaysInstanceCache.set(country, hd);
  }
  return holidaysInstanceCache.get(country);
};

// Mapa { 'yyyy-MM-dd': [{ label, type }] } de feriados/efemérides oficiales
// de `country` (código ISO 3166-1, ej. "AR", "US") para el año de `monthDate`,
// combinado con `extraHolidays` (mismo shape) para fechas que date-holidays
// no cubre (ej. efemérides internacionales puntuales como un día mundial
// específico). `extraHolidays` puede traer también fechas de años distintos
// al de `monthDate` — esta función ya filtra implícitamente por cómo el
// caller arma las keys, no hace falta year-matching acá.
export const getHolidaysMap = (monthDate, country, extraHolidays) => {
  const map = {};

  const hd = getHolidaysInstance(country);
  if (hd) {
    const year = monthDate.getFullYear();
    // date-holidays no pagina por mes: trae el año completo (barato, son
    // listas cortas) y acá se indexa por fecha para lookup O(1) por celda.
    const list = [
      ...hd.getHolidays(year - 1),
      ...hd.getHolidays(year),
      ...hd.getHolidays(year + 1),
    ];
    list.forEach((holiday) => {
      const key = holiday.date.slice(0, 10);
      if (!map[key]) map[key] = [];
      map[key].push({ label: holiday.name, type: holiday.type });
    });
  }

  if (extraHolidays && typeof extraHolidays === 'object') {
    Object.entries(extraHolidays).forEach(([key, entries]) => {
      const normalized = Array.isArray(entries) ? entries : [entries];
      if (!map[key]) map[key] = [];
      map[key].push(...normalized.map((entry) => (
        typeof entry === 'string' ? { label: entry, type: 'custom' } : entry
      )));
    });
  }

  return map;
};

const SYNODIC_MONTH_DAYS = 29.530588853;
// Luna nueva de referencia conocida (6 de enero de 2000, 18:14 UTC) — cualquier
// otra fecha se ubica dentro del ciclo sinódico contando días transcurridos
// desde esta referencia y tomando el resto módulo el período del ciclo.
const KNOWN_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);

// Fase lunar aproximada para `date` (±1 día de margen de error, suficiente
// para mostrar un ícono por día; no reemplaza una efeméride astronómica
// oficial). Devuelve una entrada de MOON_PHASES ({ key, label }); el
// componente mapea `key` a un ícono de react-icons/wi.
export const getMoonPhase = (date, customLabels) => {
  const daysSinceNewMoon = (date.getTime() - KNOWN_NEW_MOON) / 86400000;
  const cyclePosition = ((daysSinceNewMoon % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const phaseIndex = Math.round(cyclePosition / (SYNODIC_MONTH_DAYS / 8)) % 8;
  const base = MOON_PHASES[phaseIndex];
  if (!customLabels) return base;
  const override = Array.isArray(customLabels) ? customLabels[phaseIndex] : customLabels[base.key];
  return override ? { ...base, label: override } : base;
};

export const parseValueToDate = (value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      return new Date(year, month - 1, day);
    }
    const fallbackDate = new Date(value);
    if (!Number.isNaN(fallbackDate.getTime())) {
      return new Date(
        fallbackDate.getUTCFullYear(),
        fallbackDate.getUTCMonth(),
        fallbackDate.getUTCDate()
      );
    }
  }
  return null;
};

// true si `day` cae estrictamente entre `start` y `end` (sin contar los bordes,
// esos se marcan aparte como rangeStart/rangeEnd).
export const isDayInRange = (day, start, end) => {
  if (!start || !end) return false;
  const [from, to] = isBefore(start, end) ? [start, end] : [end, start];
  return isAfter(day, from) && isBefore(day, to);
};

export const isDaySame = (a, b) => Boolean(a && b && isSameDay(a, b));

export const parseBoundDate = (value) => {
  const parsed = parseValueToDate(value);
  return parsed ? startOfDay(parsed) : null;
};

const buildCandidateDateFormats = (dateFormat = DEFAULT_DATE_FORMAT) => {
  const base = typeof dateFormat === 'string' && dateFormat.trim() ? dateFormat.trim() : DEFAULT_DATE_FORMAT;
  const relaxed = base.replace(/\bdd\b/g, 'd').replace(/\bMM\b/g, 'M');
  const candidates = [base];
  if (relaxed !== base) candidates.push(relaxed);

  if (base.includes('/')) {
    candidates.push(base.replace(/\//g, '-'), base.replace(/\//g, '.'));
    if (relaxed !== base) {
      candidates.push(relaxed.replace(/\//g, '-'), relaxed.replace(/\//g, '.'));
    }
  } else if (base.includes('-')) {
    candidates.push(base.replace(/-/g, '/'), base.replace(/-/g, '.'));
  }

  if (!candidates.includes('yyyy-MM-dd')) {
    candidates.push('yyyy-MM-dd');
  }
  return candidates;
};

// Parsea una fecha escrita manualmente por el usuario respetando `dateFormat`
// (con tolerancia de 1 dígito en día/mes, separadores `/` `-` `.` e ISO `yyyy-MM-dd`),
// exigiendo año de 4 dígitos (>= 1000) para no disparar cambios mientras escribe.
export const parseManualDateInput = (raw, dateFormat = DEFAULT_DATE_FORMAT) => {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const ref = new Date(2000, 0, 1);
  const candidates = buildCandidateDateFormats(dateFormat);

  for (const fmt of candidates) {
    const parsed = parse(trimmed, fmt, ref);
    if (isValid(parsed)) {
      const year = parsed.getFullYear();
      if (year >= 1000 && year <= 9999) {
        return startOfDay(parsed);
      }
    }
  }
  return null;
};

export const parseManualRangeInput = (raw, dateFormat = DEFAULT_DATE_FORMAT) => {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return { start: null, end: null };

  const parts = trimmed.split(/\s*[–—]\s*|\s+-\s+/);
  if (parts.length === 1) {
    const start = parseManualDateInput(parts[0], dateFormat);
    return start ? { start, end: null } : null;
  }
  if (parts.length === 2) {
    const start = parseManualDateInput(parts[0], dateFormat);
    const end = parseManualDateInput(parts[1], dateFormat);
    if (!start || !end) return null;
    if (isBefore(end, start)) return null;
    return { start, end };
  }
  return null;
};

export const isDayDisabled = (day, minDate, maxDate) => {
  if (!day) return false;
  const target = startOfDay(day);
  if (minDate && isBefore(target, minDate)) return true;
  if (maxDate && isAfter(target, maxDate)) return true;
  return false;
};

export const clampDateToRange = (date, minDate, maxDate) => {
  const base = startOfDay(date || new Date());
  if (maxDate && isAfter(base, maxDate)) return new Date(maxDate.getTime());
  if (minDate && isBefore(base, minDate)) return new Date(minDate.getTime());
  return base;
};

export const canNavigatePrevMonth = (currentDate, minDate) => {
  if (!minDate) return true;
  const prevMonthEnd = endOfMonth(subMonths(currentDate, 1));
  return !isBefore(prevMonthEnd, minDate);
};

export const canNavigateNextMonth = (currentDate, maxDate) => {
  if (!maxDate) return true;
  const nextMonthStart = startOfMonth(addMonths(currentDate, 1));
  return !isAfter(nextMonthStart, maxDate);
};

export const canNavigatePrevYear = (currentDate, minDate) => {
  if (!minDate) return true;
  return currentDate.getFullYear() > minDate.getFullYear();
};

export const canNavigateNextYear = (currentDate, maxDate) => {
  if (!maxDate) return true;
  return currentDate.getFullYear() < maxDate.getFullYear();
};

export const stepCalendarDate = (currentDate, navMode, direction, minDate, maxDate) => {
  if (navMode === 'year') {
    if (direction < 0 && !canNavigatePrevYear(currentDate, minDate)) return currentDate;
    if (direction > 0 && !canNavigateNextYear(currentDate, maxDate)) return currentDate;
    const next = direction < 0 ? subYears(currentDate, 1) : addYears(currentDate, 1);
    return clampDateToRange(next, minDate, maxDate);
  }
  if (direction < 0 && !canNavigatePrevMonth(currentDate, minDate)) return currentDate;
  if (direction > 0 && !canNavigateNextMonth(currentDate, maxDate)) return currentDate;
  const next = direction < 0 ? subMonths(currentDate, 1) : addMonths(currentDate, 1);
  return clampDateToRange(next, minDate, maxDate);
};

export const resolveMonths = (months) =>
  Array.isArray(months) && months.length === 12 ? months : MONTHS;

export const resolveWeekdays = (weekdays, fallback = WEEKDAYS) =>
  Array.isArray(weekdays) && weekdays.length === 7 ? weekdays : fallback;

export const resolveWeekdaysAbbr = (weekdaysAbbr, weekdays) => {
  if (Array.isArray(weekdaysAbbr) && weekdaysAbbr.length === 7) return weekdaysAbbr;
  if (Array.isArray(weekdays) && weekdays.length === 7) return weekdays;
  return WEEKDAYS_ABBR;
};

export const resolveLabels = (labels) =>
  labels && typeof labels === 'object' ? { ...DEFAULT_LABELS, ...labels } : DEFAULT_LABELS;

export const getAllowedYears = (currentYear, minDate, maxDate) => {
  let maxYear = maxDate ? maxDate.getFullYear() : currentYear + 5;
  let minYear = minDate ? minDate.getFullYear() : Math.min(currentYear, maxYear) - 104;
  if (!maxDate && minDate) {
    maxYear = Math.max(currentYear + 5, minYear + 20);
  }
  if (maxYear < minYear) {
    return [minYear];
  }
  const length = maxYear - minYear + 1;
  return Array.from({ length }, (_, i) => maxYear - i);
};

export const getAllowedMonths = (year, minDate, maxDate, months = MONTHS) =>
  resolveMonths(months)
    .map((label, index) => ({ value: index, label }))
    .filter(({ value }) => {
      const monthStart = new Date(year, value, 1);
      const monthEnd = endOfMonth(monthStart);
      if (minDate && isBefore(monthEnd, minDate)) return false;
      if (maxDate && isAfter(monthStart, maxDate)) return false;
      return true;
    });

export const getDaysForMonth = (currentDate, weekStartsOn = DEFAULT_WEEK_STARTS_ON) => {
  const monthStart = startOfMonth(currentDate);
  const startDate = startOfWeek(monthStart, { weekStartsOn });
  
  const days = [];
  let dayCursor = startDate;
  for (let i = 0; i < 42; i++) {
    days.push(dayCursor);
    dayCursor = addDays(dayCursor, 1);
  }
  
  return {
    monthStart,
    days
  };
};

const clampValue = (value, min, max) => Math.max(min, Math.min(value, max));

// Calcula coordenadas `fixed` para el popover del calendario adaptándose al viewport:
// 1) debajo del input, 2) arriba, 3) a la derecha, 4) a la izquierda, 5) flotando acotado
// dentro del viewport cuando ningún lado libre alcanza sin recortarse.
export const computeCalendarPopoverPosition = (
  anchorRect,
  popoverWidth,
  popoverHeight,
  vw,
  vh,
  gap = POPOVER_GAP,
  margin = POPOVER_VIEWPORT_MARGIN
) => {
  const anchorBottom = anchorRect.bottom ?? anchorRect.top + (anchorRect.height || 0);
  const anchorRight = anchorRect.right ?? anchorRect.left + (anchorRect.width || 0);

  const maxLeft = Math.max(margin, vw - popoverWidth - margin);
  const maxTop = Math.max(margin, vh - popoverHeight - margin);
  const clampedLeft = clampValue(anchorRect.left, margin, maxLeft);
  const clampedTop = clampValue(anchorRect.top, margin, maxTop);

  // 1. Debajo del disparador
  const spaceBelow = vh - anchorBottom - gap - margin;
  if (spaceBelow >= popoverHeight) {
    return {
      placement: 'bottom',
      top: anchorBottom + gap,
      left: clampedLeft,
    };
  }

  // 2. Arriba del disparador
  const spaceAbove = anchorRect.top - gap - margin;
  if (spaceAbove >= popoverHeight) {
    return {
      placement: 'top',
      top: anchorRect.top - gap - popoverHeight,
      left: clampedLeft,
    };
  }

  // 3. A la derecha del disparador
  const spaceRight = vw - anchorRight - gap - margin;
  if (spaceRight >= popoverWidth) {
    return {
      placement: 'right',
      top: clampedTop,
      left: anchorRight + gap,
    };
  }

  // 4. A la izquierda del disparador
  const spaceLeft = anchorRect.left - gap - margin;
  if (spaceLeft >= popoverWidth) {
    return {
      placement: 'left',
      top: clampedTop,
      left: anchorRect.left - gap - popoverWidth,
    };
  }

  // 5. Fallback flotante acotado al viewport (pantallas muy bajas/angostas)
  const preferBottom = spaceBelow >= spaceAbove;
  const preferredTop = preferBottom
    ? anchorBottom + gap
    : anchorRect.top - gap - popoverHeight;

  return {
    placement: preferBottom ? 'bottom' : 'top',
    top: clampValue(preferredTop, margin, maxTop),
    left: clampedLeft,
  };
};
