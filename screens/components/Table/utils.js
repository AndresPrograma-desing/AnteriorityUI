export function getNextFilterValue(options, currentValue) {
  if (!Array.isArray(options) || options.length === 0) return currentValue;
  const currentIndex = options.findIndex((option) => option.value === currentValue);
  const nextIndex = (currentIndex + 1) % options.length;
  return options[nextIndex].value;
}

export function getFilterOptionLabel(options, value) {
  if (!Array.isArray(options)) return undefined;
  return options.find((option) => option.value === value)?.label;
}

export function isEmptyFilterValue(value) {
  return value === undefined || value === null || value === '';
}

export function isFilterActive(filter) {
  if (!filter) return false;
  if (Array.isArray(filter.value)) {
    return filter.value.some((v) => !isEmptyFilterValue(v));
  }
  return !isEmptyFilterValue(filter.value);
}

export function getSelectedFilterValues(filter) {
  if (!filter) return [];
  if (Array.isArray(filter.value)) {
    return filter.value.filter((v) => !isEmptyFilterValue(v));
  }
  return isEmptyFilterValue(filter.value) ? [] : [filter.value];
}

export function resolveFilterBehavior(filter, defaults = {}) {
  const mode = filter?.mode ?? defaults.filterMode ?? 'popover';
  const selectionMode = filter?.selectionMode ?? defaults.filterSelectionMode ?? 'single';
  const isMultiple =
    filter?.multiple !== undefined
      ? Boolean(filter.multiple)
      : selectionMode === 'multiple'
        ? true
        : selectionMode === 'single'
          ? false
          : Array.isArray(filter?.value);
  const showChecks =
    filter?.showChecks !== undefined
      ? Boolean(filter.showChecks)
      : selectionMode === 'none'
        ? false
        : defaults.filterShowChecks !== undefined
          ? Boolean(defaults.filterShowChecks)
          : true;

  return { mode, selectionMode, isMultiple, showChecks };
}

export function isFilterOptionSelected(filter, optionValue) {
  if (isEmptyFilterValue(optionValue)) {
    return !isFilterActive(filter);
  }
  return getSelectedFilterValues(filter).includes(optionValue);
}

export function computeNextFilterSelection(filter, optionValue, isMultiple) {
  const emptyVal = filter?.emptyValue !== undefined ? filter.emptyValue : '';
  if (isMultiple) {
    if (isEmptyFilterValue(optionValue)) return [];
    const current = getSelectedFilterValues(filter);
    return current.includes(optionValue)
      ? current.filter((v) => v !== optionValue)
      : [...current, optionValue];
  }
  if (isEmptyFilterValue(optionValue)) return emptyVal;
  return filter?.value === optionValue ? emptyVal : optionValue;
}

export function clearColumnFilterValue(filter, isMultiple) {
  if (!filter?.onChange) return;
  const emptyVal = filter.emptyValue !== undefined ? filter.emptyValue : '';
  const multi = isMultiple ?? (Array.isArray(filter.value) || filter.multiple || filter.selectionMode === 'multiple');
  filter.onChange(multi ? [] : emptyVal);
}

export function removeSingleFilterValue(filter, valueToRemove, isMultiple) {
  if (!filter?.onChange) return;
  const multi = isMultiple ?? (Array.isArray(filter.value) || filter.multiple || filter.selectionMode === 'multiple');
  if (multi) {
    const next = getSelectedFilterValues(filter).filter((v) => v !== valueToRemove);
    filter.onChange(next);
  } else {
    const emptyVal = filter.emptyValue !== undefined ? filter.emptyValue : '';
    filter.onChange(emptyVal);
  }
}

export function getFilterTooltipText(filter) {
  if (!filter) return undefined;
  if (filter.tooltip) return filter.tooltip;
  const selected = getSelectedFilterValues(filter);
  if (selected.length === 0) {
    return getFilterOptionLabel(filter.options, filter.value);
  }
  return selected
    .map((val) => getFilterOptionLabel(filter.options, val) ?? String(val))
    .join(', ');
}

export function collectActiveFilterChips(columns, getColHeader, formatChipLabel, defaults = {}) {
  if (!Array.isArray(columns)) return [];
  const chips = [];

  columns.forEach((col, colIndex) => {
    const filter = col?.filter;
    if (!filter || !isFilterActive(filter)) return;

    const { isMultiple } = resolveFilterBehavior(filter, defaults);
    const colKey = col.key ?? col.accessor ?? `col-${colIndex}`;
    const rawColHeader = filter.chipColumnLabel ?? getColHeader(col);
    const columnLabel = typeof rawColHeader === 'string' || typeof rawColHeader === 'number'
      ? String(rawColHeader)
      : String(colKey);

    const selectedValues = getSelectedFilterValues(filter);
    selectedValues.forEach((val) => {
      const optionLabel = getFilterOptionLabel(filter.options, val) ?? String(val);
      const label =
        typeof filter.formatChipLabel === 'function'
          ? filter.formatChipLabel(columnLabel, optionLabel, val)
          : typeof formatChipLabel === 'function'
            ? formatChipLabel(columnLabel, optionLabel, { column: col, value: val })
            : `${columnLabel}: ${optionLabel}`;

      chips.push({
        key: `${colKey}::${String(val)}`,
        column: col,
        filter,
        value: val,
        isMultiple,
        columnLabel,
        optionLabel,
        label,
        icon: filter.chipIcon ?? filter.icon ?? defaults.filterChipIcon ?? defaults.filterIcon,
        showIcon:
          filter.showChipIcon !== undefined
            ? Boolean(filter.showChipIcon)
            : defaults.showFilterChipIcon !== undefined
              ? Boolean(defaults.showFilterChipIcon)
              : true,
        chipProps: filter.chipProps,
      });
    });
  });

  return chips;
}

// ---- Tabla dinámica (schema) -------------------------------------------------------------

const DATE_FORMATS = {
  date: { dateStyle: 'short' },
  datetime: { dateStyle: 'short', timeStyle: 'short' },
  time: { timeStyle: 'short' },
};

// Formatea un valor de fecha. `format`: 'date' | 'datetime' | 'time' | (value) => string.
export function formatDateValue(value, format = 'date', locale = 'es-AR') {
  if (value === null || value === undefined || value === '') return '';
  if (typeof format === 'function') return format(value);
  // 'YYYY-MM-DD' se parsea como UTC y corre un día en zonas con offset negativo: se fuerza local.
  const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat(locale, DATE_FORMATS[format] || DATE_FORMATS.date).format(date);
}

// Deduce el type de columna a partir de una propiedad de JSON Schema.
function inferColumnType(prop = {}) {
  if (prop.type === 'boolean') return 'switch';
  if (prop.type === 'number' || prop.type === 'integer') return 'number';
  if (prop.format === 'date' || prop.format === 'date-time') return 'date';
  if (prop.format === 'uri' || prop.format === 'url') return 'link';
  return 'text';
}

// Convierte un JSON Schema (objeto con `properties`, o array cuyo `items` lo sea) + uiSchema en
// definición de columnas. uiSchema por campo: { 'ui:widget': <type de columna>, 'ui:options': {...props de columna} }.
// `ui:widget: 'input'` / `'select'` / `'popover-select'` hacen editable la celda; un enum o oneOf toma sus options del schema.
export function columnsFromSchema(schema, uiSchemaArg) {
  const objectSchema = schema?.type === 'array' ? schema.items : schema;
  const properties = objectSchema?.properties || {};
  const embeddedUiSchema =
    schema?.['x-ui']?.uiSchema ??
    schema?.ui?.uiSchema ??
    objectSchema?.['x-ui']?.uiSchema ??
    objectSchema?.ui?.uiSchema;
  const uiSchema = uiSchemaArg || embeddedUiSchema || {};
  const order = uiSchema['ui:order'];
  const keys = Array.isArray(order)
    ? [...order.filter((k) => k in properties), ...Object.keys(properties).filter((k) => !order.includes(k))]
    : Object.keys(properties);

  return keys.map((key) => {
    const prop = properties[key] || {};
    const ui = uiSchema[key] || {};
    const type = ui['ui:widget'] || inferColumnType(prop);

    let schemaOptions;
    if (Array.isArray(prop.enum)) {
      schemaOptions = prop.enum.map((v, i) => ({ value: v, label: prop.enumNames?.[i] ?? String(v) }));
    } else if (Array.isArray(prop.oneOf) && prop.oneOf.length > 0) {
      schemaOptions = prop.oneOf
        .filter((item) => item && item.const !== undefined)
        .map((item) => ({ value: item.const, label: item.title ?? String(item.const) }));
    } else if (Array.isArray(prop.anyOf) && prop.anyOf.length > 0) {
      schemaOptions = prop.anyOf
        .filter((item) => item && item.const !== undefined)
        .map((item) => ({ value: item.const, label: item.title ?? String(item.const) }));
    }

    const enumLabels = schemaOptions
      ? Object.fromEntries(schemaOptions.map((opt) => [opt.value, opt.label]))
      : undefined;

    const column = {
      key,
      label: prop.title ?? key,
      type,
      ...(type === 'number' ? { align: 'right' } : {}),
    };
    if (type === 'input' && (prop.type === 'number' || prop.type === 'integer')) column.inputType = 'number';
    if ((type === 'select' || type === 'popover-select') && schemaOptions) {
      column.options = schemaOptions;
    } else if (enumLabels && type === 'text') {
      column.render = (row) => enumLabels[row[key]] ?? row[key];
    }
    return { ...column, ...ui['ui:options'] };
  });
}
