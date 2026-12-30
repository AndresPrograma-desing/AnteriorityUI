import { THEME_MODES, getThemeColors } from '../../../../../common/theme/colors';
import {
  DEFAULT_MOBILE_COUNT_SUFFIX_A,
  DEFAULT_MOBILE_COUNT_SUFFIX_B,
} from './constants';

export const getMobileColHeader = (col) => col?.header ?? col?.label ?? col?.key ?? col?.accessor ?? '';

export const isActionCol = (col) => col?.type === 'actions' || col?.type === 'button';

export const isBadgeCol = (col) => col?.type === 'badge';

// Divide las columnas para las tarjetas móviles de variante A (compacta) y B (cómoda):
// - `checkCol`: primera columna checkbox si existe (se muestra junto al título).
// - `primaryCol`: primera columna de contenido principal (título de la tarjeta).
// - `headerBadgeCol`: en variante B, promueve la primera columna `type: 'badge'` a la esquina superior derecha.
// - `actionCols`: columnas `actions` / `button` (footer de la tarjeta).
// - `bodyCols`: resto de columnas en formato clave-valor (`LABEL` ↔ valor).
export const splitMobileCardColumns = (columns = [], isVariantB = false) => {
  if (!Array.isArray(columns) || columns.length === 0) {
    return {
      checkCol: null,
      primaryCol: null,
      headerBadgeCol: null,
      bodyCols: [],
      actionCols: [],
      filterCols: [],
    };
  }

  const filterCols = columns.filter((col) => Boolean(col?.filter));
  const actionCols = columns.filter(isActionCol);
  const nonActionCols = columns.filter((col) => !isActionCol(col));

  const firstCol = nonActionCols[0];
  const checkCol = firstCol?.type === 'checkbox' ? firstCol : null;
  const remainingAfterCheck = checkCol ? nonActionCols.slice(1) : nonActionCols;

  const primaryCol = remainingAfterCheck[0] ?? checkCol ?? columns[0];
  const rest = remainingAfterCheck.filter((col) => col !== primaryCol);

  const headerBadgeCol = isVariantB ? rest.find(isBadgeCol) ?? null : null;
  const bodyCols = headerBadgeCol ? rest.filter((col) => col !== headerBadgeCol) : rest;

  return {
    checkCol,
    primaryCol,
    headerBadgeCol,
    bodyCols,
    actionCols,
    filterCols,
  };
};

export const resolveMobileCardTheme = ({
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
} = {}) => {
  const isDark = theme === THEME_MODES.DARK;
  const palette = getThemeColors(isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT);

  return {
    isDark,
    palette,
    canvas: palette.bg,
    surface: surfaceColor ?? palette.surface,
    headerBg: headerColor ?? palette.surfaceSubtle,
    text: textColor ?? palette.text,
    heading: headingColor ?? textColor ?? palette.text,
    muted: mutedTextColor ?? palette.textMuted,
    border: borderColor ?? palette.border,
    divider: rowBorderColor ?? palette.divider,
    hover: hoverColor ?? palette.surfaceHover,
    accent: accentColor ?? palette.accent,
    accentSoft: palette.accentSoft,
    accentBorder: palette.accentBorder,
    danger: palette.danger,
  };
};

export const formatMobileCountLabel = (count, isVariantB, customLabel) => {
  if (typeof customLabel === 'function') return customLabel(count);
  if (typeof customLabel === 'string') return customLabel;
  const suffix = isVariantB ? DEFAULT_MOBILE_COUNT_SUFFIX_B : DEFAULT_MOBILE_COUNT_SUFFIX_A;
  return `${count} ${suffix}`;
};

export const formatMobileFooterText = (count, customFooter) => {
  if (typeof customFooter === 'function') return customFooter(count);
  if (customFooter !== undefined && customFooter !== null) return customFooter;
  return `Mostrando ${count} de ${count} ${count === 1 ? 'registro' : 'registros'}`;
};
