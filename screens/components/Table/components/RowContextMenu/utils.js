import { THEME_MODES, getThemeColors } from '../../../../../common/theme/colors';

export const hasRowContextMenu = (rowContextMenu, loading = false, error = false, empty = false) => {
  if (loading || error || empty) return true;
  if (!rowContextMenu) return false;
  if (typeof rowContextMenu === 'function') return true;
  if (Array.isArray(rowContextMenu)) return rowContextMenu.length > 0;
  if (typeof rowContextMenu === 'object') {
    if (rowContextMenu.loading || rowContextMenu.error || rowContextMenu.empty) return true;
    if (typeof rowContextMenu.items === 'function') return true;
    if (Array.isArray(rowContextMenu.items)) return rowContextMenu.items.length > 0;
  }
  return false;
};

export const resolveRowContextMenuLoading = (rowContextMenu, loadingProp, row, rowIndex) => {
  if (loadingProp !== undefined) {
    return typeof loadingProp === 'function' ? Boolean(loadingProp(row, rowIndex)) : Boolean(loadingProp);
  }
  if (rowContextMenu && typeof rowContextMenu === 'object' && !Array.isArray(rowContextMenu)) {
    const raw = rowContextMenu.loading;
    return typeof raw === 'function' ? Boolean(raw(row, rowIndex)) : Boolean(raw);
  }
  return false;
};

export const resolveRowContextMenuError = (rowContextMenu, errorProp, row, rowIndex) => {
  if (errorProp !== undefined && errorProp !== false && errorProp !== null) {
    return typeof errorProp === 'function' ? errorProp(row, rowIndex) : errorProp;
  }
  if (rowContextMenu && typeof rowContextMenu === 'object' && !Array.isArray(rowContextMenu)) {
    const raw = rowContextMenu.error;
    if (raw !== undefined && raw !== false && raw !== null) {
      return typeof raw === 'function' ? raw(row, rowIndex) : raw;
    }
  }
  return false;
};

export const resolveRowContextMenuItems = (rowContextMenu, row, rowIndex) => {
  if (!rowContextMenu || !row) return [];
  let rawItems = [];
  if (typeof rowContextMenu === 'function') {
    rawItems = rowContextMenu(row, rowIndex) || [];
  } else if (Array.isArray(rowContextMenu)) {
    rawItems = rowContextMenu;
  } else if (typeof rowContextMenu === 'object') {
    rawItems =
      typeof rowContextMenu.items === 'function'
        ? rowContextMenu.items(row, rowIndex) || []
        : Array.isArray(rowContextMenu.items)
          ? rowContextMenu.items
          : [];
  }

  if (!Array.isArray(rawItems)) return [];

  return rawItems
    .filter((item) => {
      if (!item) return false;
      const isHidden = typeof item.hidden === 'function' ? item.hidden(row, rowIndex) : Boolean(item.hidden);
      return !isHidden;
    })
    .map((item, idx) => ({
      ...item,
      key: item.id ?? `rcm-${idx}`,
      disabled:
        typeof item.disabled === 'function'
          ? Boolean(item.disabled(row, rowIndex))
          : Boolean(item.disabled),
    }));
};

export const resolveRowContextMenuTheme = ({
  theme = THEME_MODES.LIGHT,
  bgColor,
  textColor,
  mutedColor,
  borderColor,
  hoverBgColor,
  dangerColor,
  accentColor,
} = {}) => {
  const palette = getThemeColors(theme === THEME_MODES.DARK ? THEME_MODES.DARK : THEME_MODES.LIGHT);
  return {
    bg: bgColor ?? palette.surface,
    text: textColor ?? palette.text,
    muted: mutedColor ?? palette.textMuted,
    border: borderColor ?? palette.border,
    hoverBg: hoverBgColor ?? palette.surfaceHover,
    danger: dangerColor ?? palette.danger,
    accent: accentColor ?? palette.accent,
  };
};
