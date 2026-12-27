import { sanitizeUiColor } from '../../../common/ui-config/utils';
import { MONTHS } from './Constants';
import {
  clampDateToRange,
  getAllowedMonths,
  getAllowedYears,
  isDayDisabled,
  resolveMonths,
} from './utils';

const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const YEAR_MONTH_RE = /^(\d{4})-(\d{1,2})$/;
// Constantes del algoritmo de Sakamoto para calcular el día de la semana (0=Dom..6=Sáb)
// directamente desde (año, mes, día) en calendario gregoriano sin `Date` ni desfases UTC.
const SAKAMOTO_MONTH_OFFSETS = [0, 3, 2, 5, 0, 3, 5, 1, 4, 6, 2, 4];
const DAYS_IN_MONTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const DAY_STYLE_KEYS = [
  'label',
  'badge',
  'subLabel',
  'caption',
  'description',
  'tooltip',
  'title',
  'icon',
  'dotColor',
  'color',
  'bgColor',
  'textColor',
  'borderColor',
  'badgeBgColor',
  'badgeTextColor',
  'disabled',
  'visible',
  'hidden',
  'selectable',
  'action',
  'meta',
  'data',
];

function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function getDaysInMonthCount(year, month) {
  if (month === 2 && isLeapYear(year)) return 29;
  return DAYS_IN_MONTH[month - 1] || 31;
}

// Parsea y valida una fecha ISO estricta `YYYY-MM-DD` sin usar `Date` ni UTC.
export function parseIsoDateParts(dateKey) {
  if (typeof dateKey !== 'string') return null;
  const match = dateKey.trim().match(ISO_DATE_RE);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  const maxDay = getDaysInMonthCount(year, month);
  if (day < 1 || day > maxDay) return null;
  return { year, month, day };
}

// Calcula el día de la semana (0 = domingo .. 6 = sábado) puramente desde `YYYY-MM-DD`,
// sin depender de librerías externas ni de la zona horaria/UTC del entorno.
export function getIsoWeekday(dateKey) {
  const parts = parseIsoDateParts(dateKey);
  if (!parts) return null;
  let y = parts.year;
  const m = parts.month;
  const d = parts.day;
  if (m < 3) y -= 1;
  return (
    y +
    Math.floor(y / 4) -
    Math.floor(y / 100) +
    Math.floor(y / 400) +
    SAKAMOTO_MONTH_OFFSETS[m - 1] +
    d
  ) % 7;
}

export function formatLocalDateToIso(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function formatMonthKey(year, monthIndex) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

function toMonthNumber(raw) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1 || num > 12) return null;
  return num;
}

function toYearNumber(raw) {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < 1000 || num > 9999) return null;
  return num;
}

function extractUiMeta(obj) {
  if (!obj || typeof obj !== 'object') return {};
  return {
    ...(obj.ui && typeof obj.ui === 'object' ? obj.ui : {}),
    ...(obj['x-ui'] && typeof obj['x-ui'] === 'object' ? obj['x-ui'] : {}),
  };
}

function resolveDayKey(rawKey, fallbackYear, fallbackMonth) {
  const str = String(rawKey).trim();
  if (parseIsoDateParts(str)) return str;
  const dayNum = Number(str);
  if (Number.isInteger(dayNum) && dayNum >= 1 && dayNum <= 31 && fallbackYear && fallbackMonth) {
    const candidate = `${fallbackYear}-${String(fallbackMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    if (parseIsoDateParts(candidate)) return candidate;
  }
  return null;
}

// Normaliza años y meses disponibles desde props directas (`availableYears`, `availableMonths`)
// y/o desde el propio JSON (`daysSchema.availableYears`, `daysSchema.availableMonths`).
export function normalizeAvailabilityConstraints({
  daysSchema,
  availableYears,
  availableMonths,
}) {
  const meta = extractUiMeta(daysSchema);
  const rawYears =
    availableYears !== undefined
      ? availableYears
      : daysSchema?.availableYears ?? daysSchema?.years ?? meta.availableYears;
  const rawMonths =
    availableMonths !== undefined
      ? availableMonths
      : daysSchema?.availableMonths ?? daysSchema?.monthsAvailability ?? meta.availableMonths;

  let allowedYearsSet = null;
  if (Array.isArray(rawYears) && rawYears.length > 0) {
    const valid = rawYears.map(toYearNumber).filter((y) => y !== null);
    if (valid.length > 0) allowedYearsSet = new Set(valid);
  }

  let globalAllowedMonths = null;
  let allowedMonthsByYear = null;

  if (Array.isArray(rawMonths) && rawMonths.length > 0) {
    const ymPairs = [];
    const plainMonths = [];

    rawMonths.forEach((entry) => {
      if (typeof entry === 'string') {
        const match = entry.trim().match(YEAR_MONTH_RE);
        if (match) {
          const y = toYearNumber(match[1]);
          const m = toMonthNumber(match[2]);
          if (y !== null && m !== null) {
            ymPairs.push([y, m]);
            return;
          }
        }
      }
      const m = toMonthNumber(entry);
      if (m !== null) plainMonths.push(m);
    });

    if (ymPairs.length > 0) {
      allowedMonthsByYear = new Map();
      ymPairs.forEach(([y, m]) => {
        if (!allowedMonthsByYear.has(y)) allowedMonthsByYear.set(y, new Set());
        allowedMonthsByYear.get(y).add(m);
      });
      if (!allowedYearsSet) {
        allowedYearsSet = new Set(allowedMonthsByYear.keys());
      }
    } else if (plainMonths.length > 0) {
      globalAllowedMonths = new Set(plainMonths);
    }
  } else if (rawMonths && typeof rawMonths === 'object' && !Array.isArray(rawMonths)) {
    const map = new Map();
    Object.entries(rawMonths).forEach(([yearKey, monthsList]) => {
      const y = toYearNumber(yearKey);
      if (y === null || !Array.isArray(monthsList)) return;
      const validMonths = monthsList.map(toMonthNumber).filter((m) => m !== null);
      if (validMonths.length > 0) {
        map.set(y, new Set(validMonths));
      }
    });
    if (map.size > 0) {
      allowedMonthsByYear = map;
      if (!allowedYearsSet) {
        allowedYearsSet = new Set(map.keys());
      }
    }
  }

  return {
    hasRestriction: Boolean(allowedYearsSet || globalAllowedMonths || allowedMonthsByYear),
    allowedYears: allowedYearsSet ? Array.from(allowedYearsSet).sort((a, b) => a - b) : null,
    allowedMonthsByYear,
    globalAllowedMonths,
  };
}

export function getFilteredMonths(year, minDate, maxDate, monthsLabels = MONTHS, availability) {
  const base = getAllowedMonths(year, minDate, maxDate, resolveMonths(monthsLabels));
  if (!availability || !availability.hasRestriction) return base;

  if (availability.allowedYears && !availability.allowedYears.includes(year)) {
    return [];
  }

  if (availability.allowedMonthsByYear) {
    const allowedSet = availability.allowedMonthsByYear.get(year);
    if (!allowedSet) return [];
    return base.filter((opt) => allowedSet.has(opt.value + 1));
  }

  if (availability.globalAllowedMonths) {
    return base.filter((opt) => availability.globalAllowedMonths.has(opt.value + 1));
  }

  return base;
}

export function getFilteredYears(currentYear, minDate, maxDate, availability) {
  const baseYears = availability?.allowedYears
    ? [...availability.allowedYears].sort((a, b) => b - a)
    : getAllowedYears(currentYear, minDate, maxDate);

  const minYear = minDate ? minDate.getFullYear() : -Infinity;
  const maxYear = maxDate ? maxDate.getFullYear() : Infinity;

  return baseYears.filter((year) => {
    if (year < minYear || year > maxYear) return false;
    return getFilteredMonths(year, minDate, maxDate, MONTHS, availability).length > 0;
  });
}

export function isYearMonthAvailable(year, monthIndex, minDate, maxDate, availability) {
  const monthsForYear = getFilteredMonths(year, minDate, maxDate, MONTHS, availability);
  return monthsForYear.some((opt) => opt.value === monthIndex);
}

function getOrderedAvailableYearMonths(referenceYear, minDate, maxDate, availability) {
  const yearsDesc = getFilteredYears(referenceYear, minDate, maxDate, availability);
  const yearsAsc = [...yearsDesc].sort((a, b) => a - b);
  const pairs = [];
  yearsAsc.forEach((year) => {
    const months = getFilteredMonths(year, minDate, maxDate, MONTHS, availability);
    months.forEach((opt) => {
      pairs.push({ year, monthIndex: opt.value });
    });
  });
  return pairs;
}

export function snapDateToAvailableMonth(date, minDate, maxDate, availability) {
  const clamped = clampDateToRange(date || new Date(), minDate, maxDate);
  if (!availability || !availability.hasRestriction) return clamped;

  const y = clamped.getFullYear();
  const m = clamped.getMonth();
  if (isYearMonthAvailable(y, m, minDate, maxDate, availability)) {
    return clamped;
  }

  const pairs = getOrderedAvailableYearMonths(y, minDate, maxDate, availability);
  if (pairs.length === 0) return clamped;

  const targetNum = y * 12 + m;
  let best = pairs[0];
  let bestDiff = Math.abs(best.year * 12 + best.monthIndex - targetNum);
  for (let i = 1; i < pairs.length; i += 1) {
    const diff = Math.abs(pairs[i].year * 12 + pairs[i].monthIndex - targetNum);
    if (diff < bestDiff) {
      best = pairs[i];
      bestDiff = diff;
    }
  }
  return clampDateToRange(new Date(best.year, best.monthIndex, 1), minDate, maxDate);
}

export function findAdjacentAvailableDate(currentDate, navMode, direction, minDate, maxDate, availability) {
  const currYear = currentDate.getFullYear();
  const currMonth = currentDate.getMonth();

  if (!availability || !availability.hasRestriction) {
    return null;
  }

  if (navMode === 'year') {
    const yearsAsc = [...getFilteredYears(currYear, minDate, maxDate, availability)].sort((a, b) => a - b);
    if (yearsAsc.length === 0) return null;

    const targetYear =
      direction > 0
        ? yearsAsc.find((y) => y > currYear)
        : [...yearsAsc].reverse().find((y) => y < currYear);

    if (targetYear === undefined) return null;
    const monthsInYear = getFilteredMonths(targetYear, minDate, maxDate, MONTHS, availability);
    if (monthsInYear.length === 0) return null;

    const sameMonth = monthsInYear.find((opt) => opt.value === currMonth);
    const chosenMonth = sameMonth
      ? sameMonth.value
      : (direction > 0 ? monthsInYear[0].value : monthsInYear[monthsInYear.length - 1].value);

    return clampDateToRange(new Date(targetYear, chosenMonth, 1), minDate, maxDate);
  }

  const pairs = getOrderedAvailableYearMonths(currYear, minDate, maxDate, availability);
  if (pairs.length === 0) return null;

  const currCode = currYear * 12 + currMonth;
  const target =
    direction > 0
      ? pairs.find((p) => p.year * 12 + p.monthIndex > currCode)
      : [...pairs].reverse().find((p) => p.year * 12 + p.monthIndex < currCode);

  if (!target) return null;
  return clampDateToRange(new Date(target.year, target.monthIndex, 1), minDate, maxDate);
}

// Extrae solo los campos explícitamente presentes de un preset, override o excepción de día
// para que un merge superficial nunca borre propiedades heredadas con `undefined`.
function extractExplicitDayFields(raw) {
  if (!raw || typeof raw !== 'object') {
    if (typeof raw === 'string') return { tooltip: raw };
    if (typeof raw === 'boolean') return { disabled: !raw, selectable: raw };
    return {};
  }

  const ui = extractUiMeta(raw);
  const combined = { ...ui, ...raw };
  const out = {};

  DAY_STYLE_KEYS.forEach((key) => {
    if (combined[key] !== undefined) {
      out[key] = combined[key];
    }
  });

  if (typeof combined.preset === 'string' && combined.preset.trim() !== '') {
    out.preset = combined.preset.trim();
  }

  return out;
}

function finalizeResolvedDay(dateKey, merged) {
  if (!merged) return null;

  const visible = merged.hidden === true ? false : merged.visible !== false;
  const disabled = Boolean(merged.disabled) || merged.selectable === false;

  return {
    dateKey,
    ...(merged.preset ? { preset: merged.preset } : {}),
    label: merged.label !== undefined ? String(merged.label) : undefined,
    badge: merged.badge !== undefined && merged.badge !== null ? String(merged.badge) : undefined,
    subLabel: merged.subLabel ?? merged.caption ?? merged.description,
    tooltip: merged.tooltip ?? merged.title ?? merged.description,
    icon: merged.icon,
    bgColor: sanitizeUiColor(merged.bgColor),
    textColor: sanitizeUiColor(merged.textColor),
    borderColor: sanitizeUiColor(merged.borderColor),
    dotColor: sanitizeUiColor(merged.dotColor ?? merged.color),
    badgeBgColor: sanitizeUiColor(merged.badgeBgColor),
    badgeTextColor: sanitizeUiColor(merged.badgeTextColor),
    disabled,
    visible,
    selectable: !disabled && visible,
    action: merged.action,
    meta: merged.meta ?? merged.data,
  };
}

function getSafePresetFields(presets, presetName) {
  if (!presets || typeof presets !== 'object' || typeof presetName !== 'string') return null;
  if (!Object.prototype.hasOwnProperty.call(presets, presetName)) return null;
  const presetObj = presets[presetName];
  if (!presetObj || typeof presetObj !== 'object') return null;
  return extractExplicitDayFields(presetObj);
}

function resolveRawDaysLookup(source, fallbackYear, fallbackMonth) {
  const map = {};
  const rawDays = Array.isArray(source)
    ? source
    : source.days !== undefined
      ? source.days
      : source.properties !== undefined && source.type === 'object'
        ? source.properties
        : null;

  if (Array.isArray(rawDays)) {
    rawDays.forEach((entry) => {
      if (!entry || typeof entry !== 'object') return;
      const key = resolveDayKey(entry.date ?? entry.day ?? entry.id, fallbackYear, fallbackMonth);
      if (key) map[key] = entry;
    });
  } else if (rawDays && typeof rawDays === 'object') {
    Object.entries(rawDays).forEach(([rawKey, rawVal]) => {
      const key = resolveDayKey(rawKey, fallbackYear, fallbackMonth);
      if (key) map[key] = rawVal;
    });
  } else if (
    !source.months &&
    !source.presets &&
    !source.rules &&
    !source.availableYears &&
    !source.availableMonths &&
    !source.year &&
    !source.month
  ) {
    Object.entries(source).forEach(([rawKey, rawVal]) => {
      if (parseIsoDateParts(rawKey)) map[rawKey] = rawVal;
    });
  }

  return map;
}

function ruleMatchesWeekdays(rule, weekday) {
  if (!Array.isArray(rule.weekdays) || rule.weekdays.length === 0) return false;
  return rule.weekdays.some((w) => Number(w) === weekday);
}

function ruleMatchesRanges(rule, dateKey) {
  if (!Array.isArray(rule.ranges) || rule.ranges.length === 0) return false;
  return rule.ranges.some((range) => {
    if (!range || typeof range !== 'object') return false;
    const from = typeof range.from === 'string' ? range.from.trim() : (typeof range.start === 'string' ? range.start.trim() : '');
    const to = typeof range.to === 'string' ? range.to.trim() : (typeof range.end === 'string' ? range.end.trim() : '');
    if (!parseIsoDateParts(from) || !parseIsoDateParts(to)) return false;
    const [low, high] = from <= to ? [from, to] : [to, from];
    return dateKey >= low && dateKey <= high;
  });
}

function ruleMatchesDates(rule, dateKey, fallbackYear, fallbackMonth) {
  if (!Array.isArray(rule.dates) || rule.dates.length === 0) return false;
  return rule.dates.some((entry) => resolveDayKey(entry, fallbackYear, fallbackMonth) === dateKey);
}

function resolveRuleTier(rule) {
  const hasDates = Array.isArray(rule.dates) && rule.dates.length > 0;
  const hasRanges = Array.isArray(rule.ranges) && rule.ranges.length > 0;
  const hasWeekdays = Array.isArray(rule.weekdays) && rule.weekdays.length > 0;
  if (hasDates) return 3;
  if (hasRanges) return 2;
  if (hasWeekdays) return 1;
  return 0;
}

function doesRuleMatchDate(rule, dateKey, weekday, fallbackYear, fallbackMonth) {
  const hasWeekdays = Array.isArray(rule.weekdays) && rule.weekdays.length > 0;
  const hasRanges = Array.isArray(rule.ranges) && rule.ranges.length > 0;
  const hasDates = Array.isArray(rule.dates) && rule.dates.length > 0;
  if (!hasWeekdays && !hasRanges && !hasDates) return false;

  if (hasWeekdays && !ruleMatchesWeekdays(rule, weekday)) return false;
  if (hasRanges && !ruleMatchesRanges(rule, dateKey)) return false;
  if (hasDates && !ruleMatchesDates(rule, dateKey, fallbackYear, fallbackMonth)) return false;
  return true;
}

function applyLayer(current, presets, presetName, explicitFields) {
  const presetFields = getSafePresetFields(presets, presetName);
  const next = {
    ...(current || {}),
    ...(presetFields || {}),
    ...(explicitFields || {}),
  };
  if (presetFields && presetName) {
    next.preset = presetName;
  } else if (explicitFields?.preset && !presetFields) {
    // Referencia a preset inexistente: se ignora sin romper el render ni contaminar el objeto.
    delete next.preset;
  }
  return next;
}

function resolveEffectiveSourceForMonth(config, year, month) {
  if (!config || typeof config !== 'object') return { source: null, isMonthMismatch: false };

  const monthKey = `${year}-${String(month).padStart(2, '0')}`;
  if (config.months && typeof config.months === 'object' && !Array.isArray(config.months)) {
    const slice = config.months[monthKey];
    if (slice && typeof slice === 'object') {
      return {
        source: {
          ...config,
          ...slice,
          presets: {
            ...(config.presets && typeof config.presets === 'object' ? config.presets : {}),
            ...(slice.presets && typeof slice.presets === 'object' ? slice.presets : {}),
          },
          rules: [
            ...(Array.isArray(config.rules) ? config.rules : []),
            ...(Array.isArray(slice.rules) ? slice.rules : []),
          ],
        },
        isMonthMismatch: false,
      };
    }
    return {
      source: { ...config, days: {}, rules: Array.isArray(config.rules) ? config.rules : [] },
      isMonthMismatch: true,
    };
  }

  const schemaYear = toYearNumber(config.year);
  const schemaMonth =
    config.month !== undefined
      ? toMonthNumber(config.month)
      : config.monthIndex !== undefined
        ? toMonthNumber(Number(config.monthIndex) + 1)
        : null;

  const isMonthMismatch =
    schemaYear !== null && schemaMonth !== null && (schemaYear !== year || schemaMonth !== month);

  return { source: config, isMonthMismatch };
}

// Función pura y determinista que resuelve la configuración final para una fecha ISO `YYYY-MM-DD`:
// 1. `rules` con `weekdays` (0 = domingo .. 6 = sábado)
// 2. `rules` con `ranges` (`{ from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }`)
// 3. `rules` con `dates` (`['YYYY-MM-DD', ...]`)
// 4. `days['YYYY-MM-DD']` (siempre tiene la última palabra)
// En cada nivel realiza un merge superficial preservando propiedades heredadas del `preset`
// y de niveles anteriores; si un `preset` no existe, ignora la referencia sin lanzar error.
/**
 * @typedef {Object} CalendarDayStyleFields
 * @property {string} [label]
 * @property {string} [badge]
 * @property {string} [subLabel]
 * @property {string} [tooltip]
 * @property {string} [icon]
 * @property {string} [dotColor]
 * @property {string} [bgColor]
 * @property {string} [textColor]
 * @property {string} [borderColor]
 * @property {string} [badgeBgColor]
 * @property {string} [badgeTextColor]
 * @property {boolean} [disabled]
 * @property {boolean} [visible]
 * @property {boolean} [selectable]
 * @property {string} [action]
 * @property {Object} [meta]
 *
 * @typedef {Object} CalendarDayRule
 * @property {string} [preset]
 * @property {number[]} [weekdays]
 * @property {Array<{ from: string, to: string }>} [ranges]
 * @property {string[]} [dates]
 * @property {Partial<CalendarDayStyleFields>} [override]
 *
 * @typedef {Object} CalendarDaysSchema
 * @property {number} [year]
 * @property {number} [month]
 * @property {number[]} [availableYears]
 * @property {number[]|Record<string, number[]>|string[]} [availableMonths]
 * @property {boolean} [onlyListedDays]
 * @property {boolean} [defaultDisabled]
 * @property {boolean} [hideUnavailableDays]
 * @property {Record<string, CalendarDayStyleFields>} [presets]
 * @property {CalendarDayRule[]} [rules]
 * @property {Record<string, CalendarDayStyleFields & { preset?: string }>} [days]
 *
 * @param {string} dateKey Fecha ISO `YYYY-MM-DD`
 * @param {CalendarDaysSchema|null|undefined} config
 * @returns {(CalendarDayStyleFields & { dateKey: string, preset?: string, disabled: boolean, visible: boolean, selectable: boolean }) | null}
 */
export function resolveDayConfig(dateKey, config) {
  const parts = parseIsoDateParts(dateKey);
  if (!parts || !config || typeof config !== 'object') return null;

  const { source } = resolveEffectiveSourceForMonth(config, parts.year, parts.month);
  if (!source) return null;

  const presets = source.presets && typeof source.presets === 'object' ? source.presets : {};
  const rules = Array.isArray(source.rules) ? source.rules : [];
  const fallbackYear = toYearNumber(source.year) ?? parts.year;
  const fallbackMonth =
    source.month !== undefined
      ? toMonthNumber(source.month)
      : source.monthIndex !== undefined
        ? toMonthNumber(Number(source.monthIndex) + 1)
        : parts.month;

  const weekday = getIsoWeekday(dateKey);
  let acc = null;
  let matched = false;

  // Niveles 1, 2 y 3 en orden determinista: weekdays -> ranges -> dates
  for (const tier of [1, 2, 3]) {
    for (let i = 0; i < rules.length; i += 1) {
      const rule = rules[i];
      if (!rule || typeof rule !== 'object') continue;
      if (resolveRuleTier(rule) !== tier) continue;
      if (!doesRuleMatchDate(rule, dateKey, weekday, fallbackYear, fallbackMonth)) continue;

      matched = true;
      const overrideFields = rule.override && typeof rule.override === 'object'
        ? extractExplicitDayFields(rule.override)
        : {};
      acc = applyLayer(acc, presets, rule.preset, overrideFields);
    }
  }

  // Nivel 4: excepción explícita en `days['YYYY-MM-DD']` (o `days['D']`)
  const daysLookup = resolveRawDaysLookup(source, fallbackYear, fallbackMonth);
  if (Object.prototype.hasOwnProperty.call(daysLookup, dateKey)) {
    matched = true;
    const rawDay = daysLookup[dateKey];
    const dayFields = extractExplicitDayFields(rawDay);
    const dayPresetName = dayFields.preset;
    acc = applyLayer(acc, presets, dayPresetName, dayFields);
  }

  if (!matched) return null;
  return finalizeResolvedDay(dateKey, acc);
}

// Normaliza `daysSchema` para el mes visible (`visibleYear`, `visibleMonthIndex`),
// resolviendo de forma determinista `presets` + `rules` + `days` y manteniendo total
// retrocompatibilidad con el formato anterior (solo `days`).
export function normalizeDaysSchema(daysSchema, visibleYear, visibleMonthIndex) {
  if (!daysSchema || typeof daysSchema !== 'object') {
    return {
      hasSchema: false,
      rawSchema: null,
      daysMap: {},
      onlyListedDays: false,
      defaultDisabled: false,
      hideUnavailableDays: false,
      isMonthMismatch: false,
    };
  }

  const visibleMonthNum = visibleMonthIndex + 1;
  const { source, isMonthMismatch } = resolveEffectiveSourceForMonth(
    daysSchema,
    visibleYear,
    visibleMonthNum
  );

  const ui = extractUiMeta(source);
  const onlyListedDays = Boolean(
    source?.onlyListedDays ?? ui.onlyListedDays ?? (source?.mode === 'allowlist')
  );
  const defaultDisabled = Boolean(source?.defaultDisabled ?? ui.defaultDisabled);
  const hideUnavailableDays = Boolean(source?.hideUnavailableDays ?? ui.hideUnavailableDays);

  // Pre-resuelve todos los días del mes visible con `resolveDayConfig` en O(31) para lookup O(1) en render.
  const daysMap = {};
  const totalDays = getDaysInMonthCount(visibleYear, visibleMonthNum);
  for (let d = 1; d <= totalDays; d += 1) {
    const key = `${visibleYear}-${String(visibleMonthNum).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const resolved = resolveDayConfig(key, source);
    if (resolved) {
      daysMap[key] = resolved;
    }
  }

  return {
    hasSchema: true,
    rawSchema: source,
    daysMap,
    onlyListedDays,
    defaultDisabled,
    hideUnavailableDays,
    isMonthMismatch,
  };
}

export function resolveDayCellState({
  day,
  isCurrentMonth,
  minDate,
  maxDate,
  availability,
  normalizedDaysSchema,
}) {
  const dateKey = formatLocalDateToIso(day);
  let dayConfig = null;
  if (normalizedDaysSchema?.hasSchema) {
    if (Object.prototype.hasOwnProperty.call(normalizedDaysSchema.daysMap, dateKey)) {
      dayConfig = normalizedDaysSchema.daysMap[dateKey];
    } else if (normalizedDaysSchema.rawSchema) {
      dayConfig = resolveDayConfig(dateKey, normalizedDaysSchema.rawSchema);
    }
  }

  const isOutOfRange = isDayDisabled(day, minDate, maxDate);
  const isMonthUnavailable =
    availability?.hasRestriction
      ? !isYearMonthAvailable(day.getFullYear(), day.getMonth(), minDate, maxDate, availability)
      : false;

  const isUnlistedBlocked = Boolean(
    isCurrentMonth &&
      normalizedDaysSchema?.hasSchema &&
      !dayConfig &&
      (normalizedDaysSchema.onlyListedDays || normalizedDaysSchema.defaultDisabled)
  );

  const isHidden = Boolean(
    isCurrentMonth &&
      (dayConfig?.visible === false ||
        (normalizedDaysSchema?.hideUnavailableDays && isUnlistedBlocked))
  );

  const isSchemaDisabled = Boolean(
    isHidden ||
      isMonthUnavailable ||
      dayConfig?.disabled ||
      isUnlistedBlocked
  );

  return {
    dateKey,
    dayConfig,
    isHidden,
    isOutOfRange: isOutOfRange || isSchemaDisabled,
    isBlocked: !isCurrentMonth || isOutOfRange || isSchemaDisabled,
  };
}
