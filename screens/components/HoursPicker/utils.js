import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import {
  isPlainObject,
  sanitizeColorMap,
  sanitizeUiColor,
} from '../../../common/ui-config/utils';
import { MINUTES_LIST, QUICK_TIMES } from './Constants';

export const parseTimeTo12h = (value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    const h24 = value.getHours();
    const m = value.getMinutes();
    const period = h24 >= 12 ? 'PM' : 'AM';
    let h12 = h24 % 12;
    if (h12 === 0) h12 = 12;
    return { hours: h12, minutes: m, period };
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const match = value.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      const h24 = Number(match[1]);
      const m = Number(match[2]);
      if (!Number.isNaN(h24) && !Number.isNaN(m) && h24 >= 0 && h24 <= 23 && m >= 0 && m <= 59) {
        const period = h24 >= 12 ? 'PM' : 'AM';
        let h12 = h24 % 12;
        if (h12 === 0) h12 = 12;
        return { hours: h12, minutes: m, period };
      }
    }
  }

  return { hours: 12, minutes: 0, period: 'AM' };
};

export const format12hTo24h = (hours, minutes, period) => {
  let h24 = Number(hours);
  if (period === 'PM' && h24 !== 12) h24 += 12;
  if (period === 'AM' && h24 === 12) h24 = 0;

  const formattedHours = String(h24).padStart(2, '0');
  const formattedMinutes = String(minutes).padStart(2, '0');
  return `${formattedHours}:${formattedMinutes}`;
};

export const to24hHour = (hour, period, format24h) => {
  const num = Number(hour);
  if (!Number.isFinite(num)) return 0;
  if (format24h) return Math.max(0, Math.min(23, Math.trunc(num)));
  if (period === 'PM') return num === 12 ? 12 : num + 12;
  return num === 12 ? 0 : num;
};

export const getCurrentTime12h = () => {
  const now = new Date();
  return parseTimeTo12h(now);
};

// Formatea un valor guardado ("HH:MM" 24h o Date) a texto 12h, sin depender
// del estado "en edición" — se usa para el texto del TextField (cerrado)
// y para el resumen de rango (inicio/fin son independientes).
export const formatStoredTime = (value) => {
  if (!value) return '';
  const { hours, minutes, period } = parseTimeTo12h(value);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
};

// Equivalentes en formato 24h (sin AM/PM) para la prop format24h.
export const parseTimeTo24h = (value) => {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return { hours: value.getHours(), minutes: value.getMinutes() };
  }

  if (typeof value === 'string' && value.trim() !== '') {
    const match = value.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      const hours = Number(match[1]);
      const minutes = Number(match[2]);
      if (!Number.isNaN(hours) && !Number.isNaN(minutes) && hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
        return { hours, minutes };
      }
    }
  }

  return { hours: 0, minutes: 0 };
};

export const format24hToStorage = (hours, minutes) =>
  `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;

export const getCurrentTime24h = () => {
  const now = new Date();
  return parseTimeTo24h(now);
};

export const formatStoredTime24h = (value) => {
  if (!value) return '';
  const { hours, minutes } = parseTimeTo24h(value);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
};

export const parseTimeToMinutesOfDay = (value) => {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (!Number.isInteger(h) || !Number.isInteger(m) || h < 0 || h > 23 || m < 0 || m > 59) {
    return null;
  }
  return h * 60 + m;
};

const normalizeIntList = (list, min, max) => {
  if (!Array.isArray(list)) return null;
  const result = [];
  const seen = new Set();
  list.forEach((raw) => {
    const n = Number(raw);
    if (Number.isInteger(n) && n >= min && n <= max && !seen.has(n)) {
      seen.add(n);
      result.push(n);
    }
  });
  return result;
};

const sanitizeStyleEntry = (entry) => {
  if (!isPlainObject(entry)) return {};
  return {
    preset: typeof entry.preset === 'string' ? entry.preset : undefined,
    disabled: entry.disabled !== undefined ? Boolean(entry.disabled) : undefined,
    tooltip: typeof entry.tooltip === 'string' ? entry.tooltip : undefined,
    icon: entry.icon,
    color: sanitizeUiColor(entry.color),
    bgColor: sanitizeUiColor(entry.bgColor),
    textColor: sanitizeUiColor(entry.textColor),
    borderColor: sanitizeUiColor(entry.borderColor),
    activeBgColor: sanitizeUiColor(entry.activeBgColor),
    activeTextColor: sanitizeUiColor(entry.activeTextColor),
  };
};

const mergeWithPreset = (entry, presets = {}) => {
  if (!isPlainObject(entry)) return {};
  const presetObj =
    typeof entry.preset === 'string' && isPlainObject(presets[entry.preset])
      ? sanitizeStyleEntry(presets[entry.preset])
      : {};
  const own = sanitizeStyleEntry(entry);
  return {
    disabled: own.disabled ?? presetObj.disabled ?? false,
    tooltip: own.tooltip ?? presetObj.tooltip,
    icon: own.icon ?? presetObj.icon,
    color: own.color ?? presetObj.color,
    bgColor: own.bgColor ?? presetObj.bgColor,
    textColor: own.textColor ?? presetObj.textColor,
    borderColor: own.borderColor ?? presetObj.borderColor,
    activeBgColor: own.activeBgColor ?? presetObj.activeBgColor,
    activeTextColor: own.activeTextColor ?? presetObj.activeTextColor,
  };
};

// Extrae y sanitiza la configuración declarativa de horas/minutos/presets/labels desde
// `hoursSchema` / `schema` y/o `uiConfig` / `config`.
export const extractHoursSchemaConfig = (rawHoursSchema, rawUiConfig) => {
  const uiObj = isPlainObject(rawUiConfig) ? rawUiConfig : {};
  const schemaObj = isPlainObject(rawHoursSchema) ? rawHoursSchema : {};
  const nestedFromUi = isPlainObject(uiObj.hoursSchema)
    ? uiObj.hoursSchema
    : isPlainObject(uiObj.hoursConfig)
      ? uiObj.hoursConfig
      : {};
  const nestedXHours = isPlainObject(schemaObj['x-hours']) ? schemaObj['x-hours'] : {};
  const nestedXUi = isPlainObject(schemaObj['x-ui'])
    ? schemaObj['x-ui']
    : isPlainObject(schemaObj.ui)
      ? schemaObj.ui
      : {};

  const merged = {
    ...nestedFromUi,
    ...uiObj,
    ...schemaObj,
    ...nestedXHours,
  };

  const labelsObj = {
    ...(isPlainObject(nestedXUi.labels) ? nestedXUi.labels : {}),
    ...(isPlainObject(uiObj.labels) ? uiObj.labels : {}),
    ...(isPlainObject(merged.labels) ? merged.labels : {}),
  };

  const extraColors = sanitizeColorMap({
    ...(isPlainObject(nestedXUi.colors) ? nestedXUi.colors : {}),
    ...(isPlainObject(uiObj.colors) ? uiObj.colors : {}),
    ...(isPlainObject(merged.colors) ? merged.colors : {}),
    ...(merged.surfaceBgColor ? { surfaceBgColor: merged.surfaceBgColor } : {}),
    ...(merged.tileBgColor ? { tileBgColor: merged.tileBgColor } : {}),
    ...(merged.tileTextColor ? { tileTextColor: merged.tileTextColor } : {}),
    ...(merged.tileBorderColor ? { tileBorderColor: merged.tileBorderColor } : {}),
    ...(merged.tileHoverBgColor ? { tileHoverBgColor: merged.tileHoverBgColor } : {}),
    ...(merged.selectedColor ? { selectedColor: merged.selectedColor } : {}),
    ...(merged.selectedTextColor ? { selectedTextColor: merged.selectedTextColor } : {}),
    ...(merged.dividerColor ? { dividerColor: merged.dividerColor } : {}),
  });

  const presets = isPlainObject(merged.presets) ? merged.presets : {};

  const hoursMap = {};
  if (isPlainObject(merged.hours)) {
    Object.entries(merged.hours).forEach(([key, val]) => {
      const h = Number(key);
      if (Number.isInteger(h) && h >= 0 && h <= 23 && isPlainObject(val)) {
        hoursMap[h] = val;
      }
    });
  }

  const timesMap = {};
  if (isPlainObject(merged.times)) {
    Object.entries(merged.times).forEach(([key, val]) => {
      const mins = parseTimeToMinutesOfDay(key);
      if (mins !== null && isPlainObject(val)) {
        const normalizedKey = format24hToStorage(Math.floor(mins / 60), mins % 60);
        timesMap[normalizedKey] = val;
      }
    });
  }

  const disabledTimesSet = new Set();
  if (Array.isArray(merged.disabledTimes)) {
    merged.disabledTimes.forEach((raw) => {
      const mins = parseTimeToMinutesOfDay(raw);
      if (mins !== null) {
        disabledTimesSet.add(format24hToStorage(Math.floor(mins / 60), mins % 60));
      }
    });
  }

  // Compatibilidad con JSON Schema estándar (`enum` / `oneOf`) como accesos rápidos si no se definió `quickTimes`
  let rawQuickTimes = merged.quickTimes;
  if (rawQuickTimes === undefined) {
    if (Array.isArray(schemaObj.oneOf) && schemaObj.oneOf.length > 0) {
      rawQuickTimes = schemaObj.oneOf;
    } else if (Array.isArray(schemaObj.enum) && schemaObj.enum.length > 0) {
      rawQuickTimes = schemaObj.enum;
    }
  }

  return {
    format24h: merged.format24h,
    range: merged.range,
    showAllMinutes: merged.showAllMinutes,
    minuteStep: merged.minuteStep,
    availableHours: normalizeIntList(merged.availableHours, 0, 23),
    disabledHours: normalizeIntList(merged.disabledHours, 0, 23),
    availableMinutes: normalizeIntList(merged.availableMinutes ?? merged.minutesList, 0, 59),
    disabledMinutes: normalizeIntList(merged.disabledMinutes, 0, 59),
    disabledTimes: disabledTimesSet,
    minTime: merged.minTime,
    maxTime: merged.maxTime,
    minMinutes: parseTimeToMinutesOfDay(merged.minTime),
    maxMinutes: parseTimeToMinutesOfDay(merged.maxTime),
    onlyListedHours: Boolean(merged.onlyListedHours),
    presets,
    hours: hoursMap,
    times: timesMap,
    quickTimes: rawQuickTimes,
    showQuickTimes: merged.showQuickTimes,
    showNowButton: merged.showNowButton,
    showClearButton: merged.showClearButton,
    labels: {
      hourLabel: labelsObj.hourLabel ?? merged.hourLabel,
      minuteLabel: labelsObj.minuteLabel ?? merged.minuteLabel,
      quickTimesTitle: labelsObj.quickTimesTitle ?? merged.quickTimesTitle,
      clearText: labelsObj.clearText ?? merged.clearText,
      nowText: labelsObj.nowText ?? merged.nowText,
      confirmText: labelsObj.confirmText ?? merged.confirmText,
      placeholder: labelsObj.placeholder ?? merged.placeholder,
      startLabel: labelsObj.startLabel ?? merged.startLabel,
      endLabel: labelsObj.endLabel ?? merged.endLabel,
    },
    extraColors,
  };
};

export const resolveHourTileConfig = (hour24, hoursConfig = {}) => {
  const h = Number(hour24);
  if (!Number.isInteger(h) || h < 0 || h > 23) {
    return { disabled: true };
  }

  const rawEntry = hoursConfig.hours?.[h];
  const merged = mergeWithPreset(rawEntry, hoursConfig.presets);

  let disabled = Boolean(merged.disabled);

  if (Array.isArray(hoursConfig.availableHours) && !hoursConfig.availableHours.includes(h)) {
    disabled = true;
  }
  if (Array.isArray(hoursConfig.disabledHours) && hoursConfig.disabledHours.includes(h)) {
    disabled = true;
  }
  if (hoursConfig.onlyListedHours && !rawEntry && !(Array.isArray(hoursConfig.availableHours) && hoursConfig.availableHours.includes(h))) {
    disabled = true;
  }

  const hourStartMin = h * 60;
  const hourEndMin = hourStartMin + 59;
  if (hoursConfig.minMinutes !== null && hoursConfig.minMinutes !== undefined && hourEndMin < hoursConfig.minMinutes) {
    disabled = true;
  }
  if (hoursConfig.maxMinutes !== null && hoursConfig.maxMinutes !== undefined && hourStartMin > hoursConfig.maxMinutes) {
    disabled = true;
  }

  return {
    ...merged,
    disabled,
  };
};

export const resolveMinuteTileConfig = (hour24, minute, hoursConfig = {}) => {
  const h = Number(hour24);
  const m = Number(minute);
  if (!Number.isInteger(h) || h < 0 || h > 23 || !Number.isInteger(m) || m < 0 || m > 59) {
    return { disabled: true };
  }

  const timeKey = format24hToStorage(h, m);
  const rawEntry = hoursConfig.times?.[timeKey];
  const merged = mergeWithPreset(rawEntry, hoursConfig.presets);

  const hourCfg = resolveHourTileConfig(h, hoursConfig);
  let disabled = Boolean(merged.disabled || hourCfg.disabled);

  if (Array.isArray(hoursConfig.availableMinutes) && !hoursConfig.availableMinutes.includes(m)) {
    disabled = true;
  }
  if (Array.isArray(hoursConfig.disabledMinutes) && hoursConfig.disabledMinutes.includes(m)) {
    disabled = true;
  }
  if (hoursConfig.disabledTimes instanceof Set && hoursConfig.disabledTimes.has(timeKey)) {
    disabled = true;
  }

  const slotMin = h * 60 + m;
  if (hoursConfig.minMinutes !== null && hoursConfig.minMinutes !== undefined && slotMin < hoursConfig.minMinutes) {
    disabled = true;
  }
  if (hoursConfig.maxMinutes !== null && hoursConfig.maxMinutes !== undefined && slotMin > hoursConfig.maxMinutes) {
    disabled = true;
  }

  return {
    ...merged,
    disabled,
  };
};

export const isTimeSlotDisabled = (hour24, minute, hoursConfig = {}) =>
  Boolean(resolveMinuteTileConfig(hour24, minute, hoursConfig).disabled);

export const isCurrentTimeAllowed = (hoursConfig = {}, nowDate = new Date()) => {
  if (!(nowDate instanceof Date) || Number.isNaN(nowDate.getTime())) return true;
  return !isTimeSlotDisabled(nowDate.getHours(), nowDate.getMinutes(), hoursConfig);
};

export const buildMinutesList = (minuteStep, customList) => {
  if (Array.isArray(customList) && customList.length > 0) {
    return customList
      .map((m) => Number(m))
      .filter((m) => Number.isInteger(m) && m >= 0 && m <= 59);
  }
  const step = Number(minuteStep);
  if (Number.isInteger(step) && step >= 1 && step <= 30 && 60 % step === 0) {
    const result = [];
    for (let m = 0; m < 60; m += step) result.push(m);
    return result;
  }
  return MINUTES_LIST;
};

export const normalizeQuickTimes = (quickTimes = QUICK_TIMES, hoursConfig = {}) => {
  if (!Array.isArray(quickTimes)) return QUICK_TIMES;
  return quickTimes
    .map((item) => {
      if (typeof item === 'string') {
        const mins = parseTimeToMinutesOfDay(item);
        if (mins === null) return null;
        const h24 = Math.floor(mins / 60);
        const m = mins % 60;
        const h12 = h24 % 12 || 12;
        const period = h24 >= 12 ? 'PM' : 'AM';
        return {
          h24,
          m,
          label: `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`,
          disabled: isTimeSlotDisabled(h24, m, hoursConfig),
        };
      }
      if (isPlainObject(item)) {
        let h24 = null;
        let m = 0;
        const rawTimeStr = item.value ?? item.const ?? item.time;
        if (typeof rawTimeStr === 'string') {
          const mins = parseTimeToMinutesOfDay(rawTimeStr);
          if (mins !== null) {
            h24 = Math.floor(mins / 60);
            m = mins % 60;
          }
        } else if (Number.isInteger(item.h24)) {
          h24 = Math.max(0, Math.min(23, item.h24));
          m = Math.max(0, Math.min(59, Number(item.m ?? item.minutes ?? 0)));
        }
        if (h24 === null) return null;

        const h12 = h24 % 12 || 12;
        const period = h24 >= 12 ? 'PM' : 'AM';
        const mergedStyle = mergeWithPreset(item, hoursConfig.presets);
        const slotDisabled = isTimeSlotDisabled(h24, m, hoursConfig);
        return {
          h24,
          m,
          label:
            item.label ??
            item.title ??
            `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`,
          icon: mergedStyle.icon,
          tooltip: mergedStyle.tooltip,
          color: mergedStyle.color,
          bgColor: mergedStyle.bgColor,
          textColor: mergedStyle.textColor,
          borderColor: mergedStyle.borderColor,
          activeBgColor: mergedStyle.activeBgColor,
          activeTextColor: mergedStyle.activeTextColor,
          disabled: Boolean(mergedStyle.disabled || slotDisabled),
        };
      }
      return null;
    })
    .filter(Boolean);
};

export const isQuickTimeActive = (preset, activeDraft, format24h) => {
  if (!preset || !activeDraft) return false;
  if (format24h) {
    return activeDraft.hours === preset.h24 && activeDraft.minutes === preset.m;
  }
  const h12 = preset.h24 % 12 || 12;
  const period = preset.h24 >= 12 ? 'PM' : 'AM';
  return (
    activeDraft.hours === h12 &&
    activeDraft.minutes === preset.m &&
    activeDraft.period === period
  );
};

export const resolveHoursPickerTheme = ({
  theme = THEME_MODES.LIGHT,
  bgColor,
  surfaceBgColor,
  tileBgColor,
  tileTextColor,
  tileBorderColor,
  tileHoverBgColor,
  selectedColor,
  selectedTextColor,
  accentColor,
  textColor,
  mutedTextColor,
  borderColor,
  dividerColor,
  iconColor,
} = {}) => {
  const base = getThemeColors(theme);
  const resolvedAccent = accentColor || base.accent;
  const resolvedSelected = selectedColor || resolvedAccent;
  const resolvedSelectedText = selectedTextColor || '#ffffff';

  return {
    theme,
    bg: bgColor || base.surface,
    surfaceBg: surfaceBgColor || base.surfaceSubtle,
    tileBg: tileBgColor || base.buttonSecondaryBg,
    tileText: tileTextColor || base.text,
    tileBorder: tileBorderColor || base.border,
    tileHoverBg: tileHoverBgColor || base.surfaceHover,
    selectedBg: resolvedSelected,
    selectedText: resolvedSelectedText,
    accent: resolvedAccent,
    accentSoft: base.accentSoft,
    accentBorder: base.accentBorder,
    text: textColor || base.text,
    muted: mutedTextColor || base.textMuted,
    border: borderColor || base.border,
    borderStrong: base.borderStrong,
    divider: dividerColor || base.divider,
    icon: iconColor || base.textMuted,
    segmentBg: base.surfaceMuted,
    segmentActiveBg: base.surfaceElevated,
    segmentText: base.textSecondary,
    segmentActiveText: resolvedAccent,
  };
};
