import { buildEmptySchemaValues, countActiveSchemaValues } from '../RenderJsonSchema/utils';
import { DEFAULT_FILTER_COLORS } from './constants';

export function formatActiveFiltersLabel(count, customFormatter) {
  if (typeof customFormatter === 'function') return customFormatter(count);
  if (typeof customFormatter === 'string') return customFormatter;
  return count === 1 ? '1 activo' : `${count} activos`;
}

export function normalizeFilterValues(schema, rawValues) {
  const base = schema ? buildEmptySchemaValues(schema) : {};
  if (!rawValues || typeof rawValues !== 'object') return base;
  return { ...base, ...rawValues };
}

export function resolveActiveFiltersCount({
  activeFiltersCount,
  schema,
  values,
}) {
  if (typeof activeFiltersCount === 'number') return activeFiltersCount;
  if (schema) return countActiveSchemaValues(schema, values);
  return 0;
}

export function resolveFilterTheme({
  bgColor,
  barBgColor,
  barBorderColor,
  textColor,
  mutedTextColor,
  borderColor,
  accentColor,
  badgeColor,
  badgeBgColor,
  badgeTextColor,
  activeChipBgColor,
  activeChipTextColor,
  activeChipBorderColor,
  activeDotColor,
  filterButtonColor,
  filterButtonTextColor,
  applyButtonColor,
  applyButtonTextColor,
  cancelButtonBgColor,
  cancelButtonTextColor,
  cancelButtonBorderColor,
  clearButtonTextColor,
  closeButtonBgColor,
  closeButtonBorderColor,
  closeButtonIconColor,
}) {
  const panelBg = bgColor ?? DEFAULT_FILTER_COLORS.bgColor;
  const text = textColor ?? DEFAULT_FILTER_COLORS.textColor;
  const muted = mutedTextColor ?? DEFAULT_FILTER_COLORS.mutedTextColor;
  const border = borderColor ?? DEFAULT_FILTER_COLORS.borderColor;
  const accent = accentColor ?? DEFAULT_FILTER_COLORS.accentColor;

  return {
    panelBg,
    barBg: barBgColor,
    barBorder: barBorderColor,
    text,
    muted,
    border,
    accent,
    badgeBg: badgeBgColor ?? badgeColor ?? DEFAULT_FILTER_COLORS.badgeBgColor,
    badgeText: badgeTextColor ?? DEFAULT_FILTER_COLORS.badgeTextColor,
    activeChipBg: activeChipBgColor ?? DEFAULT_FILTER_COLORS.activeChipBgColor,
    activeChipText: activeChipTextColor ?? DEFAULT_FILTER_COLORS.activeChipTextColor,
    activeChipBorder: activeChipBorderColor ?? DEFAULT_FILTER_COLORS.activeChipBorderColor,
    activeDot: activeDotColor ?? DEFAULT_FILTER_COLORS.activeDotColor,
    filterBtnBg: filterButtonColor ?? accent,
    filterBtnText: filterButtonTextColor ?? DEFAULT_FILTER_COLORS.buttonTextColor,
    applyBtnBg: applyButtonColor ?? accent,
    applyBtnText: applyButtonTextColor ?? DEFAULT_FILTER_COLORS.buttonTextColor,
    cancelBtnBg: cancelButtonBgColor ?? panelBg,
    cancelBtnText: cancelButtonTextColor ?? text,
    cancelBtnBorder: cancelButtonBorderColor ?? border,
    clearBtnText: clearButtonTextColor ?? muted,
    closeBtnBg: closeButtonBgColor ?? panelBg,
    closeBtnBorder: closeButtonBorderColor ?? border,
    closeBtnIcon: closeButtonIconColor ?? muted,
  };
}
