import {
  ALPHANUMERIC_ICON_PATTERN,
  DEFAULT_OPTION_BUTTON_ACCENT,
  DEFAULT_OPTION_BUTTON_RADIUS,
  DEFAULT_OPTION_BUTTON_SIZE,
  ICON_IDENTIFIER_PATTERN,
  MAX_COLOR_LENGTH,
  OPTION_BUTTON_ALIGNS,
  OPTION_BUTTON_COLOR_MIX,
  OPTION_BUTTON_INACTIVE_DEFAULTS,
  OPTION_BUTTON_SIZE_METRICS,
  SAFE_COLOR_PATTERN,
  SAFE_IMAGE_SRC_PATTERN,
} from './constants';

export const isReactComponentType = (value) =>
  typeof value === 'function' || (typeof value === 'object' && value !== null && Boolean(value.$$typeof));

export const getSafeOptionColor = (value) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_COLOR_LENGTH) return undefined;
  if (/[;{}<>]|url\s*\(|expression\s*\(/i.test(trimmed)) return undefined;
  return SAFE_COLOR_PATTERN.test(trimmed) ? trimmed : undefined;
};

export const getSafeOptionImageSrc = (value) => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return SAFE_IMAGE_SRC_PATTERN.test(trimmed) ? trimmed : undefined;
};

export const toPascalCase = (value) => {
  if (typeof value !== 'string') return '';
  return value
    .trim()
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
};

// Resuelve candidatos de nombre de ícono para `useIcon`:
// - Nombre directo de react-icons (`LuHourglass`, `FiBell`, `MdEvent`...)
// - Nombre corto de Lucide en PascalCase o kebab-case (`Hourglass`, `calendar-days` -> `LuCalendarDays`)
export const resolveIconCandidates = (icon) => {
  if (typeof icon !== 'string') return { directName: null, lucideName: null, isIconName: false };
  const trimmed = icon.trim();
  if (!trimmed || !ICON_IDENTIFIER_PATTERN.test(trimmed)) {
    return { directName: null, lucideName: null, isIconName: false };
  }
  const directName = ALPHANUMERIC_ICON_PATTERN.test(trimmed) ? trimmed : null;
  const pascal = toPascalCase(trimmed);
  const lucideName = pascal
    ? (pascal.startsWith('Lu') && pascal.length > 2 && /[A-Z]/.test(pascal[2]) ? pascal : `Lu${pascal}`)
    : null;
  return {
    directName,
    lucideName: lucideName !== directName ? lucideName : null,
    isIconName: true,
  };
};

export const resolveOptionButtonMetrics = (size) =>
  OPTION_BUTTON_SIZE_METRICS[size] || OPTION_BUTTON_SIZE_METRICS[DEFAULT_OPTION_BUTTON_SIZE];

export const resolveOptionButtonTheme = ({
  selected = false,
  alwaysColored = false,
  color,
  accentColor,
  bgColor,
  textColor,
  iconColor,
  borderColor,
  hoverBgColor,
  hoverBorderColor,
  hoverTextColor,
  activeBgColor,
  activeTextColor,
  activeIconColor,
  activeBorderColor,
  activeHoverBgColor,
  activeHoverBorderColor,
}) => {
  const isColoredState = Boolean(selected || alwaysColored);
  const resolvedAccent = color || accentColor || DEFAULT_OPTION_BUTTON_ACCENT;

  if (!isColoredState) {
    return {
      isColoredState: false,
      accent: resolvedAccent,
      bgColor: bgColor || OPTION_BUTTON_INACTIVE_DEFAULTS.BG,
      textColor: textColor || OPTION_BUTTON_INACTIVE_DEFAULTS.TEXT,
      iconColor: iconColor || OPTION_BUTTON_INACTIVE_DEFAULTS.ICON,
      borderColor: borderColor || OPTION_BUTTON_INACTIVE_DEFAULTS.BORDER,
      hoverBgColor: hoverBgColor || OPTION_BUTTON_INACTIVE_DEFAULTS.HOVER_BG,
      hoverBorderColor: hoverBorderColor || OPTION_BUTTON_INACTIVE_DEFAULTS.HOVER_BORDER,
      hoverTextColor: hoverTextColor || OPTION_BUTTON_INACTIVE_DEFAULTS.HOVER_TEXT,
    };
  }

  const activeBg =
    activeBgColor ||
    (!selected ? bgColor : undefined) ||
    `color-mix(in srgb, ${resolvedAccent} ${OPTION_BUTTON_COLOR_MIX.ACTIVE_BG}, transparent)`;

  const activeText =
    activeTextColor ||
    (!selected ? textColor : undefined) ||
    resolvedAccent;

  const activeIcon =
    activeIconColor ||
    activeTextColor ||
    (!selected ? iconColor : undefined) ||
    resolvedAccent;

  const activeBorder =
    activeBorderColor ||
    (!selected ? borderColor : undefined) ||
    `color-mix(in srgb, ${resolvedAccent} ${OPTION_BUTTON_COLOR_MIX.ACTIVE_BORDER}, transparent)`;

  const activeHoverBg =
    activeHoverBgColor ||
    hoverBgColor ||
    `color-mix(in srgb, ${resolvedAccent} ${OPTION_BUTTON_COLOR_MIX.ACTIVE_HOVER_BG}, transparent)`;

  const activeHoverBorder =
    activeHoverBorderColor ||
    hoverBorderColor ||
    `color-mix(in srgb, ${resolvedAccent} ${OPTION_BUTTON_COLOR_MIX.ACTIVE_HOVER_BORDER}, transparent)`;

  return {
    isColoredState: true,
    accent: resolvedAccent,
    bgColor: activeBg,
    textColor: activeText,
    iconColor: activeIcon,
    borderColor: activeBorder,
    hoverBgColor: activeHoverBg,
    hoverBorderColor: activeHoverBorder,
    hoverTextColor: hoverTextColor || activeText,
  };
};

export const buildOptionButtonSx = ({
  theme,
  metrics,
  radius = DEFAULT_OPTION_BUTTON_RADIUS,
  fullWidth = false,
  align,
  style,
}) => {
  const resolvedRadius = typeof radius === 'number' ? `${radius}px` : radius;
  const resolvedAlign = align || (fullWidth ? OPTION_BUTTON_ALIGNS.LEFT : OPTION_BUTTON_ALIGNS.CENTER);

  return {
    minWidth: 0,
    minHeight: metrics.minHeight,
    padding: metrics.padding,
    fontSize: metrics.fontSize,
    fontWeight: 500,
    lineHeight: 1.2,
    borderRadius: resolvedRadius,
    justifyContent: resolvedAlign === OPTION_BUTTON_ALIGNS.LEFT ? 'flex-start' : 'center',
    textAlign: resolvedAlign === OPTION_BUTTON_ALIGNS.LEFT ? 'left' : 'center',
    backgroundColor: theme.bgColor,
    color: theme.textColor,
    border: `1px solid ${theme.borderColor}`,
    boxShadow: 'none',
    transition: 'background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.12s ease',
    '&:hover:not(.Mui-disabled)': {
      backgroundColor: theme.hoverBgColor,
      borderColor: theme.hoverBorderColor,
      color: theme.hoverTextColor,
      boxShadow: 'none',
    },
    '&:active:not(.Mui-disabled)': {
      transform: 'scale(0.99)',
    },
    '&.Mui-disabled': {
      pointerEvents: 'auto !important',
      cursor: 'not-allowed !important',
      opacity: 0.48,
      backgroundColor: theme.bgColor,
      borderColor: theme.borderColor,
      boxShadow: 'none',
      '&:hover': {
        backgroundColor: theme.bgColor,
        borderColor: theme.borderColor,
        boxShadow: 'none',
      },
    },
    '&:focus-visible': {
      outline: `2px solid ${theme.accent}`,
      outlineOffset: '2px',
    },
    ...(style || {}),
  };
};
