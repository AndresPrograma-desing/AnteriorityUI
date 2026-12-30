import React from 'react';
import { UiIcon, sanitizeUiColor } from '../../../../../common/ui-config/index';
import Button from '../../../Button/index';
import Text from '../../../Text/index';
import {
  DEFAULT_ERROR_ICON_SIZE,
  DEFAULT_ERROR_RETRY_LABEL,
  ERROR_ITEM_TYPES,
} from './constants';
import { normalizeTableErrorItems, resolveTableErrorTheme } from './utils';
import styles from './index.module.css';

const renderActionButton = (action, idx, themeColors, onAction) => {
  if (!action || action.hidden) return null;
  const isPrimary = action.variant === 'primary' || (!action.variant && idx === 0);
  const buttonVariant = action.variant ?? (isPrimary ? 'primary' : 'outline');
  const iconSize = action.iconSize ?? 15;
  const iconEl = action.icon
    ? () => (
        <UiIcon
          icon={action.icon}
          size={iconSize}
          color={sanitizeUiColor(action.iconColor)}
        />
      )
    : undefined;

  const safeBg = sanitizeUiColor(action.bgColor);
  const safeText = sanitizeUiColor(action.textColor);
  const safeBorder = sanitizeUiColor(action.borderColor);
  const safeHover = sanitizeUiColor(action.hoverBgColor);
  const customBtnStyle = {
    ...(safeBg ? { backgroundColor: `${safeBg} !important` } : {}),
    ...(safeText ? { color: `${safeText} !important` } : {}),
    ...(safeBorder ? { borderColor: `${safeBorder} !important` } : {}),
    ...(action.style || {}),
  };

  return (
    <Button
      key={action.id ?? action.label ?? idx}
      type="button"
      variant={buttonVariant}
      size={action.size ?? 'small'}
      color={action.color}
      hoverColor={safeHover}
      disabled={Boolean(action.disabled)}
      loading={Boolean(action.loading)}
      icon={iconEl}
      className={
        action.color
          ? action.className
          : `${isPrimary ? styles.primaryBtn : styles.secondaryBtn} ${action.className || ''}`.trim()
      }
      style={Object.keys(customBtnStyle).length ? customBtnStyle : undefined}
      onClick={(e) => {
        action.onClick?.(e, action);
        onAction?.(action.id ?? action.label ?? `error-action-${idx}`, {
          action,
          source: 'table-error',
        });
      }}
      {...action.buttonProps}
    >
      {action.label && (
        <Text variant="inherit" noWrap>
          {action.label}
        </Text>
      )}
    </Button>
  );
};

/**
 * Estado de error visual compartido entre todas las variantes de `Table` (`A`, `B`,
 * `responsive`, `results`, `inbox`/`mail` y vistas móviles).
 *
 * Cada bloque es opcional y puede pasarse como array (`error` / `errorItems`), como objeto
 * estructurado (`error={{ icon, title, description, code, actions }}`) o por props planas.
 */
const TableErrorState = ({
  error,
  errorItems,
  errorBgColor,
  errorIcon,
  errorIconSize,
  errorIconColor,
  errorIconBgColor,
  errorIconBorderColor,
  errorIconRingColor,
  errorTitle,
  errorTitleColor,
  errorDescription,
  errorDescriptionColor,
  errorCode,
  errorCodeBgColor,
  errorCodeTextColor,
  errorCodeBorderColor,
  errorPrimaryBgColor,
  errorPrimaryTextColor,
  errorSecondaryBgColor,
  errorSecondaryTextColor,
  errorSecondaryBorderColor,
  errorActions,
  errorRetryLabel = DEFAULT_ERROR_RETRY_LABEL,
  onRetry,
  onAction,
  theme,
  accentColor,
  className = '',
  style,
}) => {
  const colors = resolveTableErrorTheme({
    theme,
    bgColor: errorBgColor,
    iconColor: errorIconColor,
    iconBgColor: errorIconBgColor,
    iconBorderColor: errorIconBorderColor,
    iconRingColor: errorIconRingColor,
    titleColor: errorTitleColor,
    descriptionColor: errorDescriptionColor,
    codeBgColor: errorCodeBgColor,
    codeTextColor: errorCodeTextColor,
    codeBorderColor: errorCodeBorderColor,
    primaryBgColor: errorPrimaryBgColor,
    primaryTextColor: errorPrimaryTextColor,
    secondaryBgColor: errorSecondaryBgColor,
    secondaryTextColor: errorSecondaryTextColor,
    secondaryBorderColor: errorSecondaryBorderColor,
    accentColor,
  });

  const items = normalizeTableErrorItems({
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
    errorRetryLabel,
    onRetry,
  });

  if (items.length === 0) return null;

  const themeVars = {
    ...(colors.bgColor ? { backgroundColor: colors.bgColor } : {}),
    '--tes-icon-color': colors.iconColor,
    '--tes-icon-bg': colors.iconBgColor,
    '--tes-icon-border': colors.iconBorderColor,
    ...(colors.iconRingColor ? { '--tes-icon-ring': colors.iconRingColor } : {}),
    '--tes-title-color': colors.titleColor,
    '--tes-desc-color': colors.descriptionColor,
    '--tes-code-bg': colors.codeBgColor,
    '--tes-code-color': colors.codeTextColor,
    '--tes-code-border': colors.codeBorderColor,
    '--tes-accent': colors.primaryBgColor,
    '--tes-primary-text': colors.primaryTextColor,
    '--tes-btn-bg': colors.buttonBg,
    '--tes-btn-text': colors.buttonText,
    '--tes-btn-border': colors.buttonBorder,
    '--tes-btn-hover': colors.buttonHoverBg,
    ...style,
  };

  return (
    <div className={`${styles.root} ${className}`.trim()} style={themeVars} role="alert">
      {items.map((item, idx) => {
        if (item.type === ERROR_ITEM_TYPES.ICON) {
          const itemIconColor = sanitizeUiColor(item.iconColor ?? item.color) ?? colors.iconColor;
          const itemBg = sanitizeUiColor(item.bgColor);
          const itemBorder = sanitizeUiColor(item.borderColor);
          const itemRing = sanitizeUiColor(item.ringColor);
          const ringStyle = {
            ...(itemBg ? { '--tes-icon-bg': itemBg } : {}),
            ...(itemBorder ? { '--tes-icon-border': itemBorder } : {}),
            ...(itemRing ? { '--tes-icon-ring': itemRing } : {}),
            ...(itemIconColor ? { '--tes-icon-color': itemIconColor } : {}),
          };
          return (
            <div key={item.id ?? `icon-${idx}`} className={styles.iconOuterRing} style={ringStyle}>
              <div className={styles.iconInnerCircle}>
                <UiIcon
                  icon={item.icon}
                  size={item.size ?? DEFAULT_ERROR_ICON_SIZE}
                  color={itemIconColor}
                />
              </div>
            </div>
          );
        }

        if (item.type === ERROR_ITEM_TYPES.TITLE) {
          const color = sanitizeUiColor(item.textColor ?? item.color);
          return (
            <Text
              key={item.id ?? `title-${idx}`}
              variant="inherit"
              className={styles.title}
              color={color}
            >
              {item.text}
            </Text>
          );
        }

        if (item.type === ERROR_ITEM_TYPES.DESCRIPTION) {
          const color = sanitizeUiColor(item.textColor ?? item.color);
          const lines = Array.isArray(item.text) ? item.text : [item.text];
          return (
            <div key={item.id ?? `desc-${idx}`} className={styles.descriptionGroup}>
              {lines.map((line, lineIdx) => (
                <Text
                  key={`${item.id ?? idx}-line-${lineIdx}`}
                  variant="inherit"
                  className={styles.description}
                  color={color}
                >
                  {line}
                </Text>
              ))}
            </div>
          );
        }

        if (item.type === ERROR_ITEM_TYPES.CODE) {
          const textColor = sanitizeUiColor(item.textColor ?? item.color);
          const pillStyle = {
            ...(sanitizeUiColor(item.bgColor) ? { backgroundColor: sanitizeUiColor(item.bgColor) } : {}),
            ...(textColor ? { color: textColor } : {}),
            ...(sanitizeUiColor(item.borderColor) ? { borderColor: sanitizeUiColor(item.borderColor) } : {}),
          };
          return (
            <div key={item.id ?? `code-${idx}`} className={styles.codePill} style={pillStyle}>
              <Text variant="inherit">{item.text}</Text>
            </div>
          );
        }

        if (item.type === ERROR_ITEM_TYPES.ACTIONS && Array.isArray(item.items)) {
          return (
            <div key={item.id ?? `actions-${idx}`} className={styles.actionsRow}>
              {item.items.map((act, actIdx) => renderActionButton(act, actIdx, colors, onAction))}
            </div>
          );
        }

        if (item.type === ERROR_ITEM_TYPES.ACTION) {
          return (
            <div key={item.id ?? `action-${idx}`} className={styles.actionsRow}>
              {renderActionButton(item, 0, colors, onAction)}
            </div>
          );
        }

        return null;
      })}
    </div>
  );
};

export default TableErrorState;
