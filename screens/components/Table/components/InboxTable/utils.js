import { THEME_MODES, getThemeColors } from '../../../../../common/theme/colors';
import {
  extractUiConfigEnvelope,
  isPlainObject,
  sanitizeColorMap,
} from '../../../../../common/ui-config/index';
import {
  DEFAULT_INBOX_LABELS,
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
