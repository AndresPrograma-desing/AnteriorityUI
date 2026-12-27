import { format as formatDate, isValid as isValidDate, parseISO } from 'date-fns';
import {
  DEFAULT_BOOLEAN_LABELS,
  DEFAULT_DATE_FORMAT,
  DEFAULT_EDITABLE_LABELS,
  RJS_WIDGETS,
} from './constants';

// Dado un enum con enumNames paralelo (convención de rjsf/JSON Schema Form)
// o un oneOf/anyOf de const+title (convención de json-schema-to-ui), resuelve el
// label legible de un valor crudo. Si no encuentra nada, devuelve el valor tal cual.
export function resolveEnumLabel(propSchema, rawValue) {
  if (rawValue === undefined || rawValue === null) return rawValue;

  const { enum: enumValues, enumNames, anyOf, oneOf } = propSchema || {};

  if (Array.isArray(enumValues) && Array.isArray(enumNames)) {
    const index = enumValues.indexOf(rawValue);
    if (index !== -1 && enumNames[index] !== undefined) return enumNames[index];
  }

  const unionList = Array.isArray(oneOf) ? oneOf : Array.isArray(anyOf) ? anyOf : null;
  if (unionList) {
    const match = unionList.find((option) => option?.const === rawValue);
    if (match?.title || match?.label) return match.title || match.label;
  }

  return rawValue;
}

function isPlainDisplayable(rawValue) {
  if (rawValue === null || rawValue === undefined) return false;
  const type = typeof rawValue;
  return type === 'string' || type === 'number' || type === 'boolean';
}

function formatDateValue(rawValue) {
  if (typeof rawValue !== 'string') return null;
  const parsed = parseISO(rawValue);
  if (!isValidDate(parsed)) return null;
  return formatDate(parsed, DEFAULT_DATE_FORMAT);
}

export function isDateRangeValue(rawValue) {
  return Boolean(
    rawValue &&
      typeof rawValue === 'object' &&
      !Array.isArray(rawValue) &&
      ('start' in rawValue || 'end' in rawValue)
  );
}

export function formatDateRangeValue(rawValue) {
  if (!isDateRangeValue(rawValue)) return null;
  const start = rawValue.start ? (formatDateValue(rawValue.start) || String(rawValue.start)) : '';
  const end = rawValue.end ? (formatDateValue(rawValue.end) || String(rawValue.end)) : '';
  const formatted = [start, end].filter(Boolean).join(' – ');
  return formatted || null;
}

// Punto central de formateo para modo solo lectura: devuelve siempre un string (o null).
export function formatPrimitiveValue(propSchema, rawValue) {
  if (rawValue === undefined || rawValue === null || rawValue === '') return null;

  if (isDateRangeValue(rawValue)) {
    return formatDateRangeValue(rawValue);
  }

  if (propSchema?.type === 'boolean') {
    if (typeof rawValue !== 'boolean') return null;
    return DEFAULT_BOOLEAN_LABELS[String(rawValue)];
  }

  if (propSchema?.format === 'date' || propSchema?.format === 'date-time') {
    return formatDateValue(rawValue) ?? (isPlainDisplayable(rawValue) ? String(rawValue) : null);
  }

  if (propSchema?.enum || propSchema?.anyOf || propSchema?.oneOf) {
    const label = resolveEnumLabel(propSchema, rawValue);
    return isPlainDisplayable(label) ? String(label) : null;
  }

  if (!isPlainDisplayable(rawValue)) return null;

  return String(rawValue);
}

export function getPropUiMeta(propSchema) {
  if (!propSchema || typeof propSchema !== 'object') return {};
  return {
    ...(propSchema.ui && typeof propSchema.ui === 'object' ? propSchema.ui : {}),
    ...(propSchema['x-ui'] && typeof propSchema['x-ui'] === 'object' ? propSchema['x-ui'] : {}),
  };
}

// Extrae opciones normalizadas `[{ value, label, color, icon, disabled, isAll }]`
// desde `enum`/`enumNames`, `oneOf`, `anyOf`, `options` o `items.{enum|oneOf|anyOf}`.
export function extractSchemaOptions(propSchema) {
  if (!propSchema || typeof propSchema !== 'object') return [];
  const source = propSchema.type === 'array' && propSchema.items && typeof propSchema.items === 'object'
    ? propSchema.items
    : propSchema;

  if (Array.isArray(source.options)) {
    return source.options.map((opt) =>
      typeof opt === 'object' && opt !== null
        ? {
            value: opt.value ?? opt.const ?? opt.id ?? '',
            label: opt.label ?? opt.title ?? String(opt.value ?? opt.const ?? opt.id ?? ''),
            color: opt.color,
            icon: opt.icon,
            disabled: Boolean(opt.disabled),
            isAll: Boolean(opt.isAll),
          }
        : { value: opt, label: String(opt) }
    );
  }

  const unionList = Array.isArray(source.oneOf)
    ? source.oneOf
    : Array.isArray(source.anyOf)
      ? source.anyOf
      : null;

  if (unionList) {
    return unionList.map((entry) => {
      const entryUi = getPropUiMeta(entry);
      const val = entry?.const ?? entry?.value ?? '';
      return {
        value: val,
        label: entry?.title ?? entry?.label ?? String(val),
        color: entry?.color ?? entryUi.color,
        icon: entry?.icon ?? entryUi.icon,
        disabled: Boolean(entry?.disabled),
        isAll: Boolean(entry?.isAll ?? entryUi.isAll),
      };
    });
  }

  if (Array.isArray(source.enum)) {
    const names = Array.isArray(source.enumNames) ? source.enumNames : [];
    return source.enum.map((val, idx) => ({
      value: val,
      label: names[idx] !== undefined ? String(names[idx]) : String(val),
    }));
  }

  return [];
}

export function resolveEditableWidget(propSchema) {
  if (!propSchema || typeof propSchema !== 'object') return RJS_WIDGETS.TEXT;
  const ui = getPropUiMeta(propSchema);
  const explicit = String(propSchema.widget ?? ui.widget ?? '').trim().toLowerCase();

  if (explicit === 'search') return RJS_WIDGETS.SEARCH;
  if (explicit === 'chips' || explicit === 'options' || explicit === 'pills') return RJS_WIDGETS.CHIPS;
  if (explicit === 'select' || explicit === 'dropdown') return RJS_WIDGETS.SELECT;
  if (explicit === 'date-range' || explicit === 'daterange') return RJS_WIDGETS.DATE_RANGE;
  if (explicit === 'date') return RJS_WIDGETS.DATE;
  if (explicit === 'checkbox') return RJS_WIDGETS.CHECKBOX;
  if (explicit === 'switch' || explicit === 'boolean') return RJS_WIDGETS.BOOLEAN;

  if (propSchema.format === 'search') return RJS_WIDGETS.SEARCH;
  if (propSchema.format === 'date-range') return RJS_WIDGETS.DATE_RANGE;
  if (propSchema.format === 'date' || propSchema.format === 'date-time') return RJS_WIDGETS.DATE;

  if (
    propSchema.type === 'object' &&
    propSchema.properties &&
    ('start' in propSchema.properties || 'end' in propSchema.properties) &&
    (propSchema.properties.start?.format === 'date' || propSchema.properties.end?.format === 'date')
  ) {
    return RJS_WIDGETS.DATE_RANGE;
  }

  if (propSchema.type === 'object' && propSchema.properties) return RJS_WIDGETS.OBJECT;
  if (propSchema.type === 'boolean') return RJS_WIDGETS.BOOLEAN;

  const options = extractSchemaOptions(propSchema);
  if (options.length > 0) return RJS_WIDGETS.SELECT;

  if (propSchema.type === 'number' || propSchema.type === 'integer') return RJS_WIDGETS.NUMBER;
  return RJS_WIDGETS.TEXT;
}

export function isSchemaFieldActive(propSchema, value) {
  if (value === undefined || value === null || value === '') return false;
  if (typeof value === 'boolean') return value === true;
  if (Array.isArray(value)) return value.length > 0;
  if (isDateRangeValue(value)) {
    return Boolean(
      (typeof value.start === 'string' && value.start.trim() !== '') ||
        (typeof value.end === 'string' && value.end.trim() !== '')
    );
  }
  if (typeof value === 'object') {
    if (propSchema?.properties) {
      return countActiveSchemaValues(propSchema, value) > 0;
    }
    return Object.values(value).some((v) => v !== undefined && v !== null && v !== '');
  }

  // Si la opción elegida corresponde a la opción "Todos" (isAll: true), no suma como filtro activo.
  const options = extractSchemaOptions(propSchema);
  const allOption = options.find((opt) => opt.isAll);
  if (allOption && value === allOption.value) return false;

  if (typeof value === 'string') return value.trim() !== '';
  return true;
}

export function countActiveSchemaValues(schema, formData) {
  if (!schema?.properties || !formData || typeof formData !== 'object') return 0;
  return Object.entries(schema.properties).reduce((acc, [key, propSchema]) => {
    if (propSchema?.hidden) return acc;
    return acc + (isSchemaFieldActive(propSchema, formData[key]) ? 1 : 0);
  }, 0);
}

export function buildEmptySchemaValues(schema) {
  if (!schema?.properties || typeof schema.properties !== 'object') return {};
  const result = {};
  Object.entries(schema.properties).forEach(([key, propSchema]) => {
    const widget = resolveEditableWidget(propSchema);
    if (widget === RJS_WIDGETS.DATE_RANGE) {
      result[key] = { start: '', end: '' };
    } else if (widget === RJS_WIDGETS.OBJECT) {
      result[key] = buildEmptySchemaValues(propSchema);
    } else if (propSchema?.type === 'array') {
      result[key] = [];
    } else if (widget === RJS_WIDGETS.BOOLEAN || widget === RJS_WIDGETS.CHECKBOX) {
      result[key] = false;
    } else {
      const options = extractSchemaOptions(propSchema);
      const allOption = options.find((opt) => opt.isAll);
      result[key] = allOption ? allOption.value : '';
    }
  });
  return result;
}

export function resolveFieldPlaceholder(propSchema, widget) {
  const ui = getPropUiMeta(propSchema);
  const custom = propSchema?.placeholder ?? ui.placeholder;
  if (custom) return custom;
  if (widget === RJS_WIDGETS.SEARCH) return DEFAULT_EDITABLE_LABELS.searchPlaceholder;
  if (widget === RJS_WIDGETS.SELECT) return DEFAULT_EDITABLE_LABELS.selectPlaceholder;
  if (widget === RJS_WIDGETS.DATE) return DEFAULT_EDITABLE_LABELS.datePlaceholder;
  if (widget === RJS_WIDGETS.DATE_RANGE) return DEFAULT_EDITABLE_LABELS.dateRangePlaceholder;
  return '';
}

// Deriva todas las props profundas de tematización de `CalendarPicker` (SegmentedControl
// Mes/Año, barra de días L-D, hover de celdas, footer y botones de navegación) a partir de
// la paleta base de `RenderJsonSchema`, evitando fondos blancos o textos invisibles en tema oscuro.
export function buildCalendarThemeProps({
  bgColor,
  textColor,
  mutedTextColor,
  borderColor,
  accentColor,
  inputBgColor,
  inputTextColor,
  inputBorderColor,
}) {
  const surfaceBg = bgColor || inputBgColor;
  const primaryText = textColor || inputTextColor;
  const border = borderColor || inputBorderColor;
  const muted = mutedTextColor;

  const subtleSurface =
    surfaceBg && primaryText
      ? `color-mix(in srgb, ${primaryText} 7%, ${surfaceBg})`
      : undefined;
  const hoverSurface =
    surfaceBg && primaryText
      ? `color-mix(in srgb, ${primaryText} 14%, ${surfaceBg})`
      : undefined;
  const todayBg = accentColor
    ? `color-mix(in srgb, ${accentColor} 18%, transparent)`
    : undefined;
  const rangeBg = accentColor
    ? `color-mix(in srgb, ${accentColor} 20%, transparent)`
    : undefined;

  return {
    ...(surfaceBg ? { bgColor: surfaceBg } : {}),
    ...(primaryText
      ? {
          textColor: primaryText,
          headerTextColor: primaryText,
          dayTextColor: primaryText,
          dayHoverTextColor: primaryText,
          rangeTextColor: primaryText,
          segmentedHoverTextColor: primaryText,
        }
      : {}),
    ...(border
      ? {
          borderColor: border,
          footerBorderColor: border,
          segmentedBorderColor: border,
          segmentedActiveBorderColor: border,
        }
      : {}),
    ...(muted
      ? {
          mutedColor: muted,
          iconColor: muted,
          weekdayColor: muted,
          otherMonthColor: muted,
          navButtonColor: muted,
          clearButtonColor: muted,
          segmentedTextColor: muted,
        }
      : {}),
    ...(subtleSurface
      ? {
          mutedBgColor: subtleSurface,
          weekdayBgColor: 'transparent',
          segmentedBgColor: subtleSurface,
        }
      : {}),
    ...(hoverSurface
      ? {
          hoverColor: hoverSurface,
          navButtonHoverBgColor: hoverSurface,
          segmentedActiveBgColor: hoverSurface,
        }
      : {}),
    ...(accentColor
      ? {
          accentColor,
          selectedColor: accentColor,
          selectedTextColor: '#ffffff',
          todayColor: accentColor,
          todayBgColor: todayBg,
          rangeBgColor: rangeBg,
          todayButtonColor: accentColor,
          segmentedActiveTextColor: accentColor,
        }
      : {}),
    ...(inputBgColor ? { inputBgColor } : {}),
    ...(inputTextColor ? { inputTextColor } : {}),
    ...(inputBorderColor ? { inputBorderColor } : {}),
  };
}
