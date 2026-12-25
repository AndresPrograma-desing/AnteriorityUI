import {
  getSafeOptionColor,
  getSafeOptionImageSrc,
  resolveIconCandidates,
} from '../../../../../OptionButton/utils';
import {
  SCHEMA_OPTION_SELECTION_MODES,
  SCHEMA_OPTION_SELECTION_MODE_ALIASES,
  DEFAULT_SCHEMA_SELECTION_MODE,
  DEFAULT_SCHEMA_ALLOW_DESELECT,
  DEFAULT_SCHEMA_SHOW_CHECK,
  DEFAULT_SCHEMA_SHOW_COUNT,
  DEFAULT_SCHEMA_SHOW_DIVIDER,
  DEFAULT_SCHEMA_COLUMNS,
  DEFAULT_SCHEMA_SEARCH_THRESHOLD,
  DEFAULT_SCHEMA_SEARCH_PLACEHOLDER,
  DEFAULT_SCHEMA_EMPTY_SEARCH_TEXT,
} from './constants';

export {
  getSafeOptionColor,
  getSafeOptionImageSrc,
  resolveIconCandidates,
};

export const formatSchemaActiveCount = (count, countLabel) => {
  if (typeof countLabel === 'function') return countLabel(count);
  if (typeof countLabel === 'string') return countLabel;
  return count === 1 ? '1 activo' : `${count} activos`;
};

export const shouldShowSchemaSearch = (searchable, optionCount) => {
  if (searchable === true) return optionCount > 0;
  if (searchable === 'auto') return optionCount >= DEFAULT_SCHEMA_SEARCH_THRESHOLD;
  if (typeof searchable === 'number' && searchable > 0) return optionCount >= searchable;
  return false;
};

const normalizeSearchText = (value) =>
  String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const filterSchemaOptions = (options, query) => {
  if (!Array.isArray(options)) return [];
  const normalizedQuery = normalizeSearchText(query).trim();
  if (!normalizedQuery) return options;
  return options.filter((opt) => {
    const labelMatch = normalizeSearchText(opt.label).includes(normalizedQuery);
    const idMatch = normalizeSearchText(opt.id).includes(normalizedQuery);
    return labelMatch || idMatch;
  });
};

export const normalizeColumns = (columns, fallback = DEFAULT_SCHEMA_COLUMNS) => {
  const num = Number(columns);
  return num === 2 ? 2 : fallback;
};

const normalizeSelectionMode = (mode, fallback = DEFAULT_SCHEMA_SELECTION_MODE) => {
  if (!mode || typeof mode !== 'string') return fallback;
  const resolved = SCHEMA_OPTION_SELECTION_MODE_ALIASES[mode.trim().toLowerCase()];
  return resolved || fallback;
};

const normalizeSingleOption = (raw, index, fallbackId) => {
  if (raw === null || raw === undefined) return null;

  if (typeof raw === 'string' || typeof raw === 'number') {
    const id = String(raw);
    return {
      id,
      value: id,
      label: id,
      icon: undefined,
      endIcon: undefined,
      showIcon: true,
      showCheckIcon: undefined,
      color: undefined,
      alwaysColored: false,
      bgColor: undefined,
      textColor: undefined,
      borderColor: undefined,
      iconColor: undefined,
      activeBgColor: undefined,
      activeTextColor: undefined,
      activeBorderColor: undefined,
      activeIconColor: undefined,
      hoverBgColor: undefined,
      hoverBorderColor: undefined,
      hoverTextColor: undefined,
      selected: false,
      disabled: false,
      tooltip: undefined,
      ariaLabel: undefined,
      action: undefined,
      onClick: undefined,
      dateValue: undefined,
      closeOnClick: false,
      size: undefined,
      radius: undefined,
      buttonProps: undefined,
      chipProps: undefined,
      payload: undefined,
      raw,
    };
  }

  if (typeof raw !== 'object' || raw.hidden === true) return null;

  const uiMeta = (raw['x-ui'] && typeof raw['x-ui'] === 'object' ? raw['x-ui'] : null)
    || (raw.ui && typeof raw.ui === 'object' ? raw.ui : null)
    || {};

  const rawId = raw.id ?? raw.value ?? raw.const ?? raw.key ?? fallbackId ?? `option-${index}`;
  const id = String(rawId);
  const label = raw.label ?? raw.text ?? raw.title ?? id;

  const selectedFlag =
    raw.selected !== undefined
      ? Boolean(raw.selected)
      : raw.active !== undefined
        ? Boolean(raw.active)
        : raw.checked !== undefined
          ? Boolean(raw.checked)
          : typeof raw.default === 'boolean'
            ? raw.default
            : false;

  return {
    id,
    value: raw.value ?? raw.const ?? id,
    label,
    icon: raw.icon ?? uiMeta.icon,
    endIcon: raw.endIcon ?? uiMeta.endIcon,
    showIcon: raw.showIcon ?? uiMeta.showIcon ?? true,
    showCheckIcon: raw.showCheckIcon ?? uiMeta.showCheckIcon,
    color: getSafeOptionColor(raw.color ?? uiMeta.color),
    alwaysColored: Boolean(raw.alwaysColored ?? uiMeta.alwaysColored),
    bgColor: getSafeOptionColor(raw.bgColor ?? uiMeta.bgColor),
    textColor: getSafeOptionColor(raw.textColor ?? uiMeta.textColor),
    borderColor: getSafeOptionColor(raw.borderColor ?? uiMeta.borderColor),
    iconColor: getSafeOptionColor(raw.iconColor ?? uiMeta.iconColor),
    activeBgColor: getSafeOptionColor(raw.activeBgColor ?? uiMeta.activeBgColor),
    activeTextColor: getSafeOptionColor(raw.activeTextColor ?? uiMeta.activeTextColor),
    activeBorderColor: getSafeOptionColor(raw.activeBorderColor ?? uiMeta.activeBorderColor),
    activeIconColor: getSafeOptionColor(raw.activeIconColor ?? uiMeta.activeIconColor),
    hoverBgColor: getSafeOptionColor(raw.hoverBgColor ?? uiMeta.hoverBgColor),
    hoverBorderColor: getSafeOptionColor(raw.hoverBorderColor ?? uiMeta.hoverBorderColor),
    hoverTextColor: getSafeOptionColor(raw.hoverTextColor ?? uiMeta.hoverTextColor),
    selected: selectedFlag,
    disabled: Boolean(raw.disabled ?? raw.readOnly),
    tooltip: raw.tooltip ?? raw.description ?? uiMeta.tooltip,
    ariaLabel: raw.ariaLabel ?? uiMeta.ariaLabel,
    action: raw.action ?? uiMeta.action,
    onClick: typeof raw.onClick === 'function' ? raw.onClick : undefined,
    dateValue: raw.dateValue ?? uiMeta.dateValue,
    closeOnClick: Boolean(raw.closeOnClick ?? uiMeta.closeOnClick),
    size: raw.size ?? uiMeta.size,
    radius: raw.radius ?? uiMeta.radius,
    buttonProps: raw.buttonProps && typeof raw.buttonProps === 'object' ? raw.buttonProps : undefined,
    chipProps: raw.chipProps && typeof raw.chipProps === 'object' ? raw.chipProps : undefined,
    payload: raw.payload ?? raw.meta ?? raw.data,
    raw,
  };
};

// Normaliza cualquier formato de JSON schema para opciones del popover:
// 1) JSON config directo: `{ title, triggerLabel, displayMode, selectionMode, showCheckIcon, showCount, divider, options: [...] }` (o `items: [...]`)
// 2) Array directo: `[ { id, label, icon, color, action, ... } ]`
// 3) JSON Schema estándar:
//    - `{ title, type: 'array', items: { oneOf | anyOf | enum: [...] } }`
//    - `{ title, type: 'string', oneOf | anyOf: [...] }`
//    - `{ title, type: 'object', properties: { key: { title, default, color, icon, action, ... } } }`
export const normalizeOptionsSchema = (schema, overrides = {}) => {
  if (!schema) return null;

  if (schema.__normalizedSchema && Object.values(overrides).every((v) => v === undefined)) {
    return schema;
  }

  if (Array.isArray(schema)) {
    const options = schema
      .map((item, index) => normalizeSingleOption(item, index))
      .filter(Boolean);

    if (options.length === 0) return null;

    return {
      __normalizedSchema: true,
      title: overrides.title,
      triggerLabel: overrides.triggerLabel,
      displayMode: overrides.displayMode,
      selectionMode: normalizeSelectionMode(overrides.selectionMode, DEFAULT_SCHEMA_SELECTION_MODE),
      showCheckIcon: overrides.showCheckIcon ?? DEFAULT_SCHEMA_SHOW_CHECK,
      showCount: overrides.showCount ?? DEFAULT_SCHEMA_SHOW_COUNT,
      allowDeselect: overrides.allowDeselect ?? DEFAULT_SCHEMA_ALLOW_DESELECT,
      divider: overrides.divider ?? DEFAULT_SCHEMA_SHOW_DIVIDER,
      searchable: overrides.searchable ?? false,
      searchPlaceholder: overrides.searchPlaceholder ?? DEFAULT_SCHEMA_SEARCH_PLACEHOLDER,
      emptySearchText: overrides.emptySearchText ?? DEFAULT_SCHEMA_EMPTY_SEARCH_TEXT,
      columns: normalizeColumns(overrides.columns, DEFAULT_SCHEMA_COLUMNS),
      options,
    };
  }

  if (typeof schema !== 'object') return null;

  const uiRoot = (schema['x-ui'] && typeof schema['x-ui'] === 'object' ? schema['x-ui'] : null)
    || (schema.ui && typeof schema.ui === 'object' ? schema.ui : null)
    || {};

  let rawList = [];
  let inferredMode = DEFAULT_SCHEMA_SELECTION_MODE;

  if (Array.isArray(schema.options)) {
    rawList = schema.options;
  } else if (Array.isArray(schema.items)) {
    rawList = schema.items;
  } else if (schema.items && typeof schema.items === 'object') {
    if (Array.isArray(schema.items.oneOf)) {
      rawList = schema.items.oneOf;
    } else if (Array.isArray(schema.items.anyOf)) {
      rawList = schema.items.anyOf;
    } else if (Array.isArray(schema.items.enum)) {
      rawList = schema.items.enum;
    }
    inferredMode = schema.type === 'string'
      ? SCHEMA_OPTION_SELECTION_MODES.SINGLE
      : SCHEMA_OPTION_SELECTION_MODES.MULTIPLE;
  } else if (Array.isArray(schema.oneOf)) {
    rawList = schema.oneOf;
    inferredMode = schema.type === 'array'
      ? SCHEMA_OPTION_SELECTION_MODES.MULTIPLE
      : SCHEMA_OPTION_SELECTION_MODES.SINGLE;
  } else if (Array.isArray(schema.anyOf)) {
    rawList = schema.anyOf;
    inferredMode = SCHEMA_OPTION_SELECTION_MODES.MULTIPLE;
  } else if (schema.properties && typeof schema.properties === 'object' && !Array.isArray(schema.properties)) {
    rawList = Object.entries(schema.properties).map(([propKey, propDef]) => ({
      ...(propDef && typeof propDef === 'object' ? propDef : { title: String(propDef ?? propKey) }),
      id: (propDef && typeof propDef === 'object' ? (propDef.id ?? propDef.value ?? propDef.const) : undefined) ?? propKey,
    }));
    inferredMode = SCHEMA_OPTION_SELECTION_MODES.MULTIPLE;
  }

  const options = rawList
    .map((item, index) => (item?.raw !== undefined && item?.id !== undefined ? item : normalizeSingleOption(item, index)))
    .filter(Boolean);

  if (options.length === 0) return null;

  const selectionMode = normalizeSelectionMode(
    overrides.selectionMode ?? schema.selectionMode ?? uiRoot.selectionMode,
    inferredMode
  );

  const schemaDefaults = Array.isArray(schema.default)
    ? schema.default.map(String)
    : typeof schema.default === 'string' && schema.default
      ? [schema.default]
      : null;

  const enrichedOptions = schemaDefaults
    ? options.map((opt) => ({
        ...opt,
        selected: opt.selected || schemaDefaults.includes(opt.id),
      }))
    : options;

  return {
    __normalizedSchema: true,
    title: overrides.title !== undefined ? overrides.title : (schema.title ?? schema.label),
    triggerLabel:
      overrides.triggerLabel !== undefined
        ? overrides.triggerLabel
        : (schema.triggerLabel ?? uiRoot.triggerLabel),
    displayMode:
      overrides.displayMode !== undefined
        ? overrides.displayMode
        : (schema.displayMode ?? uiRoot.displayMode),
    selectionMode,
    showCheckIcon:
      overrides.showCheckIcon !== undefined
        ? overrides.showCheckIcon
        : (schema.showCheckIcon ?? uiRoot.showCheckIcon ?? DEFAULT_SCHEMA_SHOW_CHECK),
    showCount:
      overrides.showCount !== undefined
        ? overrides.showCount
        : (schema.showCount ?? uiRoot.showCount ?? DEFAULT_SCHEMA_SHOW_COUNT),
    allowDeselect:
      overrides.allowDeselect !== undefined
        ? overrides.allowDeselect
        : (schema.allowDeselect ?? uiRoot.allowDeselect ?? DEFAULT_SCHEMA_ALLOW_DESELECT),
    divider:
      overrides.divider !== undefined
        ? overrides.divider
        : (schema.divider ?? uiRoot.divider ?? DEFAULT_SCHEMA_SHOW_DIVIDER),
    searchable:
      overrides.searchable !== undefined
        ? overrides.searchable
        : (schema.searchable ?? uiRoot.searchable ?? false),
    searchPlaceholder:
      overrides.searchPlaceholder !== undefined
        ? overrides.searchPlaceholder
        : (schema.searchPlaceholder ?? uiRoot.searchPlaceholder ?? DEFAULT_SCHEMA_SEARCH_PLACEHOLDER),
    emptySearchText:
      overrides.emptySearchText !== undefined
        ? overrides.emptySearchText
        : (schema.emptySearchText ?? uiRoot.emptySearchText ?? DEFAULT_SCHEMA_EMPTY_SEARCH_TEXT),
    columns: normalizeColumns(
      overrides.columns ?? schema.columns ?? uiRoot.columns,
      DEFAULT_SCHEMA_COLUMNS
    ),
    options: enrichedOptions,
  };
};

export const resolveInitialSchemaSelection = (normalizedSchema, defaultSelected) => {
  if (!normalizedSchema) return [];
  const { selectionMode, options } = normalizedSchema;

  if (selectionMode === SCHEMA_OPTION_SELECTION_MODES.ACTION) {
    return [];
  }

  if (defaultSelected !== undefined) {
    if (selectionMode === SCHEMA_OPTION_SELECTION_MODES.SINGLE) {
      if (Array.isArray(defaultSelected)) {
        return defaultSelected.length > 0 ? String(defaultSelected[0]) : null;
      }
      return defaultSelected !== null && defaultSelected !== '' ? String(defaultSelected) : null;
    }
    if (Array.isArray(defaultSelected)) {
      return defaultSelected.map(String);
    }
    return defaultSelected !== null && defaultSelected !== '' ? [String(defaultSelected)] : [];
  }

  const preselected = options.filter((opt) => opt.selected).map((opt) => opt.id);
  if (selectionMode === SCHEMA_OPTION_SELECTION_MODES.SINGLE) {
    return preselected[0] ?? null;
  }
  return preselected;
};

export const getSelectedSchemaOptionSet = (selection, selectionMode) => {
  if (selectionMode === SCHEMA_OPTION_SELECTION_MODES.ACTION) {
    return new Set();
  }
  if (Array.isArray(selection)) {
    return new Set(selection.map(String));
  }
  if (selection !== null && selection !== undefined && selection !== '') {
    return new Set([String(selection)]);
  }
  return new Set();
};

export const resolveNextSchemaSelection = ({
  currentSelection,
  optionId,
  selectionMode,
  allowDeselect = DEFAULT_SCHEMA_ALLOW_DESELECT,
}) => {
  const id = String(optionId);

  if (selectionMode === SCHEMA_OPTION_SELECTION_MODES.SINGLE) {
    const currentId = Array.isArray(currentSelection)
      ? (currentSelection[0] !== undefined ? String(currentSelection[0]) : null)
      : (currentSelection !== null && currentSelection !== undefined && currentSelection !== ''
        ? String(currentSelection)
        : null);

    if (currentId === id) {
      if (allowDeselect) {
        return { nextSelection: null, isSelected: false };
      }
      return { nextSelection: id, isSelected: true };
    }
    return { nextSelection: id, isSelected: true };
  }

  const currentList = Array.isArray(currentSelection)
    ? currentSelection.map(String)
    : (currentSelection !== null && currentSelection !== undefined && currentSelection !== ''
      ? [String(currentSelection)]
      : []);

  const exists = currentList.includes(id);
  if (exists) {
    if (!allowDeselect && currentList.length <= 1) {
      return { nextSelection: currentList, isSelected: true };
    }
    return {
      nextSelection: currentList.filter((item) => item !== id),
      isSelected: false,
    };
  }
  return {
    nextSelection: [...currentList, id],
    isSelected: true,
  };
};

export const buildSchemaListCssVars = ({
  titleColor,
  sectionBgColor,
  dividerColor,
  optionBgColor,
  optionTextColor,
  optionBorderColor,
  optionIconColor,
  optionHoverBgColor,
  optionHoverBorderColor,
  optionHoverTextColor,
  style,
}) => ({
  ...(titleColor ? { '--mp-opt-title': titleColor } : {}),
  ...(sectionBgColor ? { '--mp-opt-section-bg': sectionBgColor } : {}),
  ...(dividerColor ? { '--mp-opt-divider': dividerColor } : {}),
  ...(optionBgColor ? { '--mp-opt-bg': optionBgColor } : {}),
  ...(optionTextColor ? { '--mp-opt-text': optionTextColor } : {}),
  ...(optionBorderColor ? { '--mp-opt-border': optionBorderColor } : {}),
  ...(optionIconColor ? { '--mp-opt-icon': optionIconColor } : {}),
  ...(optionHoverBgColor ? { '--mp-opt-hover-bg': optionHoverBgColor } : {}),
  ...(optionHoverBorderColor ? { '--mp-opt-hover-border': optionHoverBorderColor } : {}),
  ...(optionHoverTextColor ? { '--mp-opt-hover-text': optionHoverTextColor } : {}),
  ...style,
});
