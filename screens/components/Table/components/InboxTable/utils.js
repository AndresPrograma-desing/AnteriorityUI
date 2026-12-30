import { THEME_MODES, getThemeColors } from '../../../../../common/theme/colors';
import {
  extractUiConfigEnvelope,
  isPlainObject,
  sanitizeColorMap,
} from '../../../../../common/ui-config/index';
import { columnsFromSchema } from '../../utils';
import {
  DEFAULT_INBOX_LABELS,
  INBOX_BUILTIN_COLUMN_KEYS,
  INBOX_COLUMN_DEFAULT_WIDTHS,
  INBOX_COLUMNS_MODES,
  INBOX_VARIANTS,
  QUICK_SELECT_IDS,
} from './constants';

export const isInboxVariant = (variant) =>
  variant === INBOX_VARIANTS.INBOX || variant === INBOX_VARIANTS.MAIL;

export const getInboxRowId = (row, index, rowKey = 'id', keyExtractor) => {
  if (typeof keyExtractor === 'function') {
    const custom = keyExtractor(row, index);
    if (custom !== undefined && custom !== null) return custom;
  }
  const direct = row?.[rowKey] ?? row?.id;
  return direct !== undefined && direct !== null ? direct : index;
};

export const normalizeInboxRows = (rows, data) => {
  if (Array.isArray(rows)) return rows;
  if (Array.isArray(data)) return data;
  return [];
};

export const splitBulkActions = (bulkActions = [], overflowActionsProp) => {
  const toolbar = [];
  const overflow = [];

  if (Array.isArray(bulkActions)) {
    bulkActions.forEach((action) => {
      if (!action || action.hidden) return;
      if (action.placement === 'overflow' || action.overflowOnly) {
        overflow.push(action);
      } else {
        toolbar.push(action);
      }
    });
  }

  if (Array.isArray(overflowActionsProp)) {
    overflowActionsProp.forEach((action) => {
      if (!action || action.hidden) return;
      overflow.push(action);
    });
  }

  return { toolbar, overflow };
};

export const computeInboxSelectionState = (rows, selectedIdSet, rowKey = 'id', keyExtractor) => {
  const total = rows.length;
  let selectedCount = 0;
  const selectedRows = [];

  rows.forEach((row, idx) => {
    const id = getInboxRowId(row, idx, rowKey, keyExtractor);
    if (selectedIdSet.has(id)) {
      selectedCount += 1;
      selectedRows.push(row);
    }
  });

  return {
    total,
    selectedCount,
    selectedRows,
    allSelected: total > 0 && selectedCount === total,
    someSelected: selectedCount > 0 && selectedCount < total,
  };
};

export const computeQuickSelectIds = (presetId, rows, rowKey = 'id', keyExtractor) => {
  if (presetId === QUICK_SELECT_IDS.NONE) return [];
  const result = [];
  rows.forEach((row, idx) => {
    const id = getInboxRowId(row, idx, rowKey, keyExtractor);
    if (presetId === QUICK_SELECT_IDS.ALL) {
      result.push(id);
    } else if (presetId === QUICK_SELECT_IDS.UNREAD && row?.unread) {
      result.push(id);
    } else if (presetId === QUICK_SELECT_IDS.READ && !row?.unread) {
      result.push(id);
    } else if (presetId === QUICK_SELECT_IDS.STARRED && row?.starred) {
      result.push(id);
    } else if (presetId === QUICK_SELECT_IDS.UNSTARRED && !row?.starred) {
      result.push(id);
    }
  });
  return result;
};

export const resolveInboxLabels = (labels) =>
  isPlainObject(labels) ? { ...DEFAULT_INBOX_LABELS, ...labels } : DEFAULT_INBOX_LABELS;

export const resolveInboxTheme = ({
  theme = THEME_MODES.LIGHT,
  surfaceColor,
  headerColor,
  textColor,
  headingColor,
  mutedTextColor,
  borderColor,
  rowBorderColor,
  hoverColor,
  accentColor,
  selectedBgColor,
  unreadBgColor,
  readBgColor,
  bannerBgColor,
  bannerBorderColor,
  bannerTextColor,
  starColor,
  importantColor,
  dangerColor,
  tooltipBgColor,
  tooltipTextColor,
  tooltipBorderColor,
} = {}) => {
  const isDark = theme === THEME_MODES.DARK;
  const palette = getThemeColors(isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT);

  return {
    isDark,
    palette,
    surface: surfaceColor ?? palette.surface,
    headerBg: headerColor ?? palette.surface,
    subtleBg: palette.surfaceSubtle,
    border: borderColor ?? palette.border,
    borderStrong: borderColor ?? palette.borderStrong,
    rowBorder: rowBorderColor ?? palette.divider,
    text: textColor ?? palette.text,
    headingText: headingColor ?? textColor ?? palette.text,
    textSecondary: palette.textSecondary,
    mutedText: mutedTextColor ?? palette.textMuted,
    hoverBg: hoverColor ?? palette.surfaceHover,
    accent: accentColor ?? palette.accent,
    accentText: accentColor ?? palette.accentText,
    accentSoft: palette.accentSoft,
    accentBorder: palette.accentBorder,
    selectedBg: selectedBgColor ?? palette.accentSoft,
    unreadBg: unreadBgColor ?? (surfaceColor ?? palette.surface),
    readBg: readBgColor ?? (isDark ? palette.bg : palette.surfaceSubtle),
    bannerBg: bannerBgColor ?? palette.accentSoft,
    bannerBorder: bannerBorderColor ?? palette.accentBorder,
    bannerText: bannerTextColor ?? palette.textSecondary,
    starColor: starColor ?? palette.star,
    importantColor: importantColor ?? palette.important,
    dangerColor: dangerColor ?? palette.danger,
    tooltipBg: tooltipBgColor ?? (isDark ? palette.surfaceElevated : undefined),
    tooltipText: tooltipTextColor ?? (isDark ? palette.text : undefined),
    tooltipBorder: tooltipBorderColor ?? (isDark ? palette.borderStrong : undefined),
    chipBg: palette.chipBg,
    chipText: palette.chipText,
    chipBorder: palette.chipBorder,
    buttonBg: palette.buttonSecondaryBg,
    buttonText: palette.buttonSecondaryText,
    buttonBorder: palette.buttonSecondaryBorder,
    buttonHoverBg: palette.buttonSecondaryHoverBg,
  };
};

export const extractInboxUiConfig = (rawUiConfig, rawSchema) => {
  const envelope = extractUiConfigEnvelope(rawUiConfig, rawSchema);
  const cfg = isPlainObject(rawUiConfig) ? rawUiConfig : {};
  const merged = {
    ...(isPlainObject(cfg.ui) ? cfg.ui : {}),
    ...(isPlainObject(cfg['x-ui']) ? cfg['x-ui'] : {}),
    ...cfg,
  };

  const extraColors = sanitizeColorMap({
    ...(isPlainObject(merged.colors) ? merged.colors : {}),
    ...(merged.surfaceColor ? { surfaceColor: merged.surfaceColor } : {}),
    ...(merged.headerColor ? { headerColor: merged.headerColor } : {}),
    ...(merged.rowBorderColor ? { rowBorderColor: merged.rowBorderColor } : {}),
    ...(merged.hoverColor ? { hoverColor: merged.hoverColor } : {}),
    ...(merged.selectedBgColor ? { selectedBgColor: merged.selectedBgColor } : {}),
    ...(merged.unreadBgColor ? { unreadBgColor: merged.unreadBgColor } : {}),
    ...(merged.readBgColor ? { readBgColor: merged.readBgColor } : {}),
    ...(merged.bannerBgColor ? { bannerBgColor: merged.bannerBgColor } : {}),
    ...(merged.bannerBorderColor ? { bannerBorderColor: merged.bannerBorderColor } : {}),
    ...(merged.bannerTextColor ? { bannerTextColor: merged.bannerTextColor } : {}),
    ...(merged.starColor ? { starColor: merged.starColor } : {}),
    ...(merged.importantColor ? { importantColor: merged.importantColor } : {}),
    ...(merged.tooltipBgColor ? { tooltipBgColor: merged.tooltipBgColor } : {}),
    ...(merged.tooltipTextColor ? { tooltipTextColor: merged.tooltipTextColor } : {}),
    ...(merged.tooltipBorderColor ? { tooltipBorderColor: merged.tooltipBorderColor } : {}),
  });

  return {
    theme: envelope.theme,
    tabs: Array.isArray(merged.inboxTabs ?? merged.tabs) ? (merged.inboxTabs ?? merged.tabs) : undefined,
    bulkActions: Array.isArray(merged.bulkActions) ? merged.bulkActions : undefined,
    emptyMessage: typeof merged.emptyMessage === 'string' ? merged.emptyMessage : undefined,
    labels: isPlainObject(merged.labels) ? merged.labels : undefined,
    icons: isPlainObject(merged.icons) ? merged.icons : undefined,
    tooltips: isPlainObject(merged.tooltips) ? merged.tooltips : undefined,
    showTooltips: typeof merged.showTooltips === 'boolean' ? merged.showTooltips : undefined,
    colors: {
      ...envelope.colors,
      ...extraColors,
    },
  };
};

// Resuelve el texto de un tooltip permitiendo string, función `(ctx) => string`,
// `false` para ocultarlo puntualmente o fallback al label por defecto.
export const resolveInboxTooltipText = (override, fallback, ctx) => {
  if (override === false || override === null) return '';
  if (typeof override === 'function') {
    const computed = override(ctx);
    return computed ? String(computed) : '';
  }
  if (typeof override === 'string') return override;
  if (typeof fallback === 'string') return fallback;
  return '';
};

export const normalizeRowTag = (tag, index) => {
  if (tag === null || tag === undefined || tag === '') return null;
  if (typeof tag === 'string' || typeof tag === 'number') {
    return {
      key: `tag-${index}-${String(tag)}`,
      label: String(tag),
      variant: 'soft',
    };
  }
  if (!isPlainObject(tag)) return null;
  const label = tag.label ?? tag.text ?? tag.name;
  if (!label) return null;
  return {
    key: String(tag.id ?? `tag-${index}-${label}`),
    label: String(label),
    variant: tag.variant || 'soft',
    icon: tag.icon,
    bgColor: tag.bgColor,
    textColor: tag.textColor,
    borderColor: tag.borderColor,
    iconColor: tag.iconColor,
    accentColor: tag.accentColor ?? tag.color,
  };
};

const INTERACTIVE_COLUMN_TYPES = new Set([
  'select',
  'popover-select',
  'button',
  'actions',
  'datepicker',
  'switch',
  'checkbox',
  'input',
  'link',
]);

export const isInteractiveInboxColumn = (col) =>
  Boolean(col && (INTERACTIVE_COLUMN_TYPES.has(col.type) || Array.isArray(col.actions)));

const canUseBuiltinRenderer = (key, col) => {
  if (!INBOX_BUILTIN_COLUMN_KEYS.includes(key)) return false;
  if (col?.render || col?.actions) return false;
  if (!col?.type || col.type === 'text') return true;
  if (key === 'attachments' && col.type === 'number') return true;
  return false;
};

const alignToJustify = (align, fallback = 'flex-start') => {
  if (align === 'right' || align === 'end') return 'flex-end';
  if (align === 'center') return 'center';
  if (align === 'left' || align === 'start') return 'flex-start';
  return fallback;
};

export const getInboxColumnLayoutStyle = (entry) => {
  const { col = {}, builtinKind, isFlex } = entry || {};
  const explicitWidth = col.width;
  const defaultJustify =
    builtinKind === 'attachments' || col.type === 'switch' || col.type === 'checkbox'
      ? 'center'
      : builtinKind === 'timestamp' || col.type === 'number' || col.type === 'actions'
        ? 'flex-end'
        : 'flex-start';
  const justifyContent = alignToJustify(col.align, defaultJustify);
  const textAlign =
    justifyContent === 'flex-end' ? 'right' : justifyContent === 'center' ? 'center' : 'left';

  if (explicitWidth !== undefined && explicitWidth !== null && explicitWidth !== '') {
    return {
      width: explicitWidth,
      minWidth: col.minWidth ?? explicitWidth,
      flexShrink: 0,
      justifyContent,
      textAlign,
    };
  }

  if (isFlex) {
    return {
      flex: '1 1 220px',
      minWidth: col.minWidth ?? 200,
      justifyContent,
      textAlign,
    };
  }

  if (col.type === 'actions' && Array.isArray(col.actions)) {
    const computedWidth = Math.max(112, col.actions.length * 88);
    return {
      width: col.minWidth ?? computedWidth,
      minWidth: col.minWidth ?? computedWidth,
      flexShrink: 0,
      justifyContent,
      textAlign,
    };
  }

  const fallbackWidth =
    col.minInputWidth ??
    (builtinKind ? INBOX_COLUMN_DEFAULT_WIDTHS[builtinKind] : undefined) ??
    INBOX_COLUMN_DEFAULT_WIDTHS[col.type] ??
    INBOX_COLUMN_DEFAULT_WIDTHS.text;

  return {
    width: col.minWidth ?? fallbackWidth,
    minWidth: col.minWidth ?? fallbackWidth,
    flexShrink: 0,
    justifyContent,
    textAlign,
  };
};

// Resuelve la lista unificada de columnas de `InboxTable` combinando:
// - Modo clásico (sin `columns` ni `schema`): remitente, asunto, etiquetas, adjuntos y fecha.
// - Modo híbrido (`columns` extra con filas de bandeja): conserva remitente + asunto y añade las columnas extra.
// - Modo completo (`schema` + `uiSchema`, o `columns` que incluyen `sender`/`subject` o `inboxColumnsMode="replace"`):
//   renderiza exactamente las columnas declaradas respetando estilos enriquecidos para claves nativas.
export const resolveInboxColumns = ({
  columnsProp,
  schema,
  uiSchema,
  rows = [],
  columnLabels = {},
  columnFilters = {},
  showTagsColumn,
  showAttachments,
  showColumnHeader = true,
  inboxColumnsMode = INBOX_COLUMNS_MODES.AUTO,
}) => {
  const objectSchema = schema?.type === 'array' ? schema?.items : schema;
  const schemaHasProperties =
    isPlainObject(objectSchema?.properties) && Object.keys(objectSchema.properties).length > 0;

  const hasExplicitColumns = Array.isArray(columnsProp) && columnsProp.length > 0;
  const rawColumns = hasExplicitColumns
    ? columnsProp
    : schemaHasProperties
      ? columnsFromSchema(schema, uiSchema)
      : [];

  const mergedColumnFilters = { ...(columnFilters || {}) };
  rawColumns.forEach((col) => {
    const key = col?.key ?? col?.accessor;
    if (key && col?.filter && !mergedColumnFilters[key]) {
      mergedColumnFilters[key] = col.filter;
    }
  });

  const resolvedShowTags =
    showTagsColumn !== undefined
      ? Boolean(showTagsColumn)
      : Boolean(mergedColumnFilters.tags) ||
        (showColumnHeader && rows.some((r) => Array.isArray(r?.tags) && r.tags.length > 0));

  const resolvedShowAttachments =
    showAttachments !== undefined
      ? Boolean(showAttachments)
      : Boolean(mergedColumnFilters.attachments) ||
        rows.some((r) => r?.attachments !== undefined);

  const hasTimestampData =
    rows.length === 0 ||
    Boolean(mergedColumnFilters.timestamp) ||
    rows.some((r) => r?.timestamp !== undefined && r?.timestamp !== null && r?.timestamp !== '');

  const buildBuiltinEntry = (key, overrideCol = {}) => ({
    key,
    label: overrideCol.header ?? overrideCol.label ?? columnLabels[key] ?? key,
    builtinKind: canUseBuiltinRenderer(key, overrideCol) ? key : null,
    isFlex: key === 'subject' || Boolean(overrideCol.flex || overrideCol.grow),
    col: {
      ...overrideCol,
      key,
      filter: overrideCol.filter ?? mergedColumnFilters[key],
    },
  });

  const buildRawEntry = (col, idx) => {
    const key = col?.key ?? col?.accessor ?? `col-${idx}`;
    const builtinKind = canUseBuiltinRenderer(key, col) ? key : null;
    return {
      key,
      label: col.header ?? col.label ?? columnLabels[key] ?? key,
      builtinKind,
      isFlex: key === 'subject' || Boolean(col.flex || col.grow),
      col: {
        ...col,
        key,
        filter: col.filter ?? mergedColumnFilters[key],
      },
    };
  };

  const isFilterOnlyOverrides =
    !schemaHasProperties &&
    inboxColumnsMode === INBOX_COLUMNS_MODES.AUTO &&
    rawColumns.length > 0 &&
    rawColumns.every((col) => {
      const key = col?.key ?? col?.accessor;
      return (
        INBOX_BUILTIN_COLUMN_KEYS.includes(key) &&
        !col.type &&
        !col.render &&
        !col.actions &&
        Boolean(col.filter)
      );
    });

  if (rawColumns.length === 0 || isFilterOnlyOverrides) {
    const overridesByKey = Object.fromEntries(
      rawColumns.map((col) => [col.key ?? col.accessor, col])
    );
    const classic = [
      buildBuiltinEntry('sender', overridesByKey.sender),
      buildBuiltinEntry('subject', overridesByKey.subject),
      ...(resolvedShowTags ? [buildBuiltinEntry('tags', overridesByKey.tags)] : []),
      ...(resolvedShowAttachments ? [buildBuiltinEntry('attachments', overridesByKey.attachments)] : []),
      ...(hasTimestampData ? [buildBuiltinEntry('timestamp', overridesByKey.timestamp)] : []),
    ];

    return {
      displayColumns: classic,
      hasCustomColumns: false,
      hasTagsColumn: resolvedShowTags,
      mergedColumnFilters,
    };
  }

  const rawKeys = new Set(rawColumns.map((col, idx) => col?.key ?? col?.accessor ?? `col-${idx}`));
  const hasInboxShapeRows =
    rows.length > 0 && rows.some((r) => r?.sender !== undefined || r?.subject !== undefined);

  const useReplace =
    inboxColumnsMode === INBOX_COLUMNS_MODES.REPLACE ||
    (inboxColumnsMode === INBOX_COLUMNS_MODES.AUTO &&
      (schemaHasProperties ||
        rawKeys.has('sender') ||
        rawKeys.has('subject') ||
        (rows.length > 0 && !hasInboxShapeRows)));

  let displayColumns;
  if (useReplace) {
    displayColumns = rawColumns.map(buildRawEntry);
  } else {
    // Modo híbrido (append): conserva remitente + asunto y añade las columnas extra
    displayColumns = [
      ...(!rawKeys.has('sender') ? [buildBuiltinEntry('sender')] : []),
      ...(!rawKeys.has('subject') ? [buildBuiltinEntry('subject')] : []),
      ...rawColumns.map(buildRawEntry),
      ...(resolvedShowTags && !rawKeys.has('tags') ? [buildBuiltinEntry('tags')] : []),
      ...(resolvedShowAttachments && !rawKeys.has('attachments')
        ? [buildBuiltinEntry('attachments')]
        : []),
      ...(hasTimestampData && !rawKeys.has('timestamp') ? [buildBuiltinEntry('timestamp')] : []),
    ];
  }

  // Garantiza que siempre haya al menos una columna flexible que ocupe el espacio restante.
  if (!displayColumns.some((entry) => entry.isFlex) && displayColumns.length > 0) {
    const preferredIdx = displayColumns.findIndex(
      (entry) =>
        !entry.col.width &&
        (!entry.col.type || entry.col.type === 'text') &&
        !isInteractiveInboxColumn(entry.col)
    );
    const flexIdx = preferredIdx >= 0 ? preferredIdx : 0;
    displayColumns = displayColumns.map((entry, idx) =>
      idx === flexIdx ? { ...entry, isFlex: true } : entry
    );
  }

  const hasCustomColumns = displayColumns.some((entry) => !entry.builtinKind);
  const hasTagsColumn = displayColumns.some((entry) => entry.key === 'tags');

  return {
    displayColumns,
    hasCustomColumns,
    hasTagsColumn,
    mergedColumnFilters,
  };
};
