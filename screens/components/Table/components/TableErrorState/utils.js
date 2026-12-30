import { THEME_MODES, getThemeColors } from '../../../../../common/theme/colors';
import { isPlainObject, sanitizeUiColor } from '../../../../../common/ui-config/index';
import {
  DEFAULT_ERROR_ICON_NAME,
  DEFAULT_ERROR_ICON_SIZE,
  DEFAULT_ERROR_RETRY_ICON_NAME,
  DEFAULT_ERROR_RETRY_LABEL,
  DEFAULT_ERROR_TITLE,
  ERROR_ITEM_TYPES,
} from './constants';

export const resolveTableErrorTheme = ({
  theme = THEME_MODES.LIGHT,
  bgColor,
  iconColor,
  iconBgColor,
  iconBorderColor,
  iconRingColor,
  titleColor,
  descriptionColor,
  codeBgColor,
  codeTextColor,
  codeBorderColor,
  primaryBgColor,
  primaryTextColor,
  secondaryBgColor,
  secondaryTextColor,
  secondaryBorderColor,
  accentColor,
} = {}) => {
  const isDark = theme === THEME_MODES.DARK;
  const palette = getThemeColors(isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT);

  return {
    isDark,
    palette,
    bgColor: sanitizeUiColor(bgColor),
    iconColor: sanitizeUiColor(iconColor) ?? palette.danger,
    iconBgColor: sanitizeUiColor(iconBgColor) ?? palette.dangerSoft,
    iconBorderColor: sanitizeUiColor(iconBorderColor) ?? palette.dangerBorder,
    iconRingColor: sanitizeUiColor(iconRingColor),
    titleColor: sanitizeUiColor(titleColor) ?? palette.text,
    descriptionColor: sanitizeUiColor(descriptionColor) ?? palette.textMuted,
    codeBgColor: sanitizeUiColor(codeBgColor) ?? palette.surfaceSubtle,
    codeTextColor: sanitizeUiColor(codeTextColor) ?? palette.textMuted,
    codeBorderColor: sanitizeUiColor(codeBorderColor) ?? palette.border,
    primaryBgColor: sanitizeUiColor(primaryBgColor) ?? sanitizeUiColor(accentColor) ?? palette.accent,
    primaryTextColor: sanitizeUiColor(primaryTextColor) ?? '#ffffff',
    buttonBg: sanitizeUiColor(secondaryBgColor) ?? palette.buttonSecondaryBg,
    buttonText: sanitizeUiColor(secondaryTextColor) ?? palette.buttonSecondaryText,
    buttonBorder: sanitizeUiColor(secondaryBorderColor) ?? palette.buttonSecondaryBorder,
    buttonHoverBg: palette.buttonSecondaryHoverBg,
  };
};

// Normaliza cualquier entrada de error (`error` string | boolean | objeto | array,
// más props planas opcionales `errorItems`, `errorIcon`, `errorTitle`, `errorDescription`,
// `errorCode`, `errorActions`, `onRetry`) en un array ordenado de bloques opcionales.
export const normalizeTableErrorItems = ({
  error,
  errorItems,
  errorIcon,
  errorIconSize,
  errorIconColor,
  errorIconBgColor,
  errorIconBorderColor,
  errorIconRingColor,
  errorTitle,
  errorDescription,
  errorCode,
  errorActions,
  errorRetryLabel = DEFAULT_ERROR_RETRY_LABEL,
  onRetry,
} = {}) => {
  // 1. Modo array directo (`errorItems` o `error` como array o `error.items`)
  const explicitArray = Array.isArray(errorItems)
    ? errorItems
    : Array.isArray(error)
      ? error
      : isPlainObject(error) && Array.isArray(error.items)
        ? error.items
        : null;

  if (explicitArray) {
    const normalized = explicitArray
      .filter((item) => item !== null && item !== undefined && item !== false)
      .map((item, idx) => {
        if (typeof item === 'string') {
          return {
            id: `err-item-${idx}`,
            type: idx === 0 ? ERROR_ITEM_TYPES.TITLE : ERROR_ITEM_TYPES.DESCRIPTION,
            text: item,
          };
        }
        return { id: item.id ?? `err-item-${idx}`, ...item };
      });

    const hasActions = normalized.some(
      (item) => item.type === ERROR_ITEM_TYPES.ACTIONS || item.type === ERROR_ITEM_TYPES.ACTION
    );
    if (!hasActions && typeof onRetry === 'function') {
      normalized.push({
        id: 'err-default-retry',
        type: ERROR_ITEM_TYPES.ACTIONS,
        items: [
          {
            id: 'retry',
            label: errorRetryLabel,
            icon: DEFAULT_ERROR_RETRY_ICON_NAME,
            variant: 'primary',
            onClick: onRetry,
          },
        ],
      });
    }
    return normalized;
  }

  // 2. Modo objeto estructurado / string / boolean + props planas opcionales
  const obj = isPlainObject(error) ? error : {};
  const resolvedIcon =
    errorIcon !== undefined
      ? errorIcon
      : obj.icon !== undefined
        ? obj.icon
        : DEFAULT_ERROR_ICON_NAME;

  const resolvedTitle =
    errorTitle !== undefined
      ? errorTitle
      : obj.title !== undefined
        ? obj.title
        : typeof error === 'string' && error.trim()
          ? error
          : error === true
            ? DEFAULT_ERROR_TITLE
            : undefined;

  const resolvedDescription =
    errorDescription !== undefined ? errorDescription : obj.description ?? obj.subtitle;

  const resolvedCode =
    errorCode !== undefined ? errorCode : obj.code ?? obj.errorCode;

  const resolvedActions =
    Array.isArray(errorActions)
      ? errorActions
      : Array.isArray(obj.actions)
        ? obj.actions
        : typeof onRetry === 'function'
          ? [
              {
                id: 'retry',
                label: obj.retryLabel ?? errorRetryLabel,
                icon: obj.retryIcon ?? DEFAULT_ERROR_RETRY_ICON_NAME,
                variant: 'primary',
                onClick: onRetry,
              },
            ]
          : [];

  const items = [];

  if (resolvedIcon !== false && resolvedIcon !== null) {
    items.push({
      id: 'err-icon',
      type: ERROR_ITEM_TYPES.ICON,
      icon: resolvedIcon,
      size: errorIconSize ?? obj.iconSize ?? DEFAULT_ERROR_ICON_SIZE,
      color: errorIconColor ?? obj.iconColor,
      bgColor: errorIconBgColor ?? obj.iconBgColor,
      borderColor: errorIconBorderColor ?? obj.iconBorderColor,
      ringColor: errorIconRingColor ?? obj.iconRingColor,
    });
  }

  if (resolvedTitle !== undefined && resolvedTitle !== null && resolvedTitle !== '' && resolvedTitle !== false) {
    items.push({
      id: 'err-title',
      type: ERROR_ITEM_TYPES.TITLE,
      text: resolvedTitle,
      color: obj.titleColor,
    });
  }

  if (resolvedDescription !== undefined && resolvedDescription !== null && resolvedDescription !== '' && resolvedDescription !== false) {
    items.push({
      id: 'err-description',
      type: ERROR_ITEM_TYPES.DESCRIPTION,
      text: resolvedDescription,
      color: obj.descriptionColor,
    });
  }

  if (resolvedCode !== undefined && resolvedCode !== null && resolvedCode !== '' && resolvedCode !== false) {
    items.push({
      id: 'err-code',
      type: ERROR_ITEM_TYPES.CODE,
      text: resolvedCode,
      bgColor: obj.codeBgColor,
      color: obj.codeTextColor,
      borderColor: obj.codeBorderColor,
    });
  }

  if (resolvedActions.length > 0) {
    items.push({
      id: 'err-actions',
      type: ERROR_ITEM_TYPES.ACTIONS,
      items: resolvedActions,
    });
  }

  return items;
};
