import React, { useMemo } from 'react';
import { X } from 'lucide-react';
import Button from '../Button/index';
import MarkdownContent from '../MarkdownContent/index';
import ModalTooltip from '../ModalTooltip/ModalTooltip';
import { OptionButtonIcon } from '../OptionButton/index';
import Text from '../Text/index';
import {
  CALLOUT_THEMES,
  CALLOUT_VARIANTS,
  DEFAULT_CALLOUT_THEME,
  DEFAULT_CLOSE_LABEL,
  DEFAULT_ICON_SIZE,
  DEFAULT_VARIANT,
} from './constants';
import {
  extractCalloutUiConfig,
  hasMarkdownSyntax,
  resolveCalloutPalette,
  sanitizeCalloutHref,
} from './utils';
import styles from './index.module.css';

export const Callout = ({
  uiConfig,
  config,
  variant,
  theme,
  title,
  closeTextButton,
  children,
  timestamp,
  icon,
  iconSize,
  actions,
  onAction,
  onClose,
  closeLabel,
  onClick,
  href,
  flush,
  markdown,
  bgColor,
  textColor,
  iconColor,
  borderColor,
  linkColor,
  markdownComponents,
  tooltipBgColor,
  role: roleProp,
  className = '',
  style,
  ...restProps
}) => {
  const cfg = useMemo(
    () => extractCalloutUiConfig(uiConfig ?? config),
    [uiConfig, config]
  );

  const resolvedTitle = title ?? cfg.title;
  const resolvedChildren = children !== undefined ? children : cfg.content;
  const resolvedTimestamp = timestamp ?? cfg.timestamp;

  if (!resolvedTitle && !resolvedChildren) return null;

  const resolvedVariant = variant ?? cfg.variant ?? DEFAULT_VARIANT;
  const resolvedTheme = theme ?? cfg.theme ?? DEFAULT_CALLOUT_THEME;
  const resolvedFlush = Boolean(flush ?? cfg.flush ?? false);
  const resolvedIconSize = iconSize ?? cfg.iconSize ?? DEFAULT_ICON_SIZE;
  const resolvedCloseLabel = closeLabel ?? cfg.closeLabel ?? DEFAULT_CLOSE_LABEL;
  const resolvedCloseTextButton = closeTextButton ?? cfg.closeTextButton;
  const resolvedHref = sanitizeCalloutHref(href ?? cfg.href);
  const resolvedLinkColor = linkColor ?? cfg.colors.linkColor;
  const resolvedTooltipBg = tooltipBgColor ?? cfg.colors.tooltipBgColor;

  const palette = resolveCalloutPalette({
    variant: resolvedVariant,
    theme: resolvedTheme,
    bgColor: bgColor ?? cfg.colors.bgColor,
    borderColor: borderColor ?? cfg.colors.borderColor,
    textColor: textColor ?? cfg.colors.textColor,
    iconColor: iconColor ?? cfg.colors.iconColor,
  });

  const resolvedIcon = icon !== undefined ? icon : (cfg.icon !== undefined ? cfg.icon : palette.defaultIcon);
  const resolvedRole =
    roleProp ??
    (palette.variant === CALLOUT_VARIANTS.DANGER || palette.variant === CALLOUT_VARIANTS.WARNING
      ? 'alert'
      : 'status');

  const hasJsonActions = actions === undefined && cfg.actions.length > 0;
  const hasActions = Boolean(actions) || hasJsonActions;
  const isMultiline = Boolean(
    resolvedTitle ||
      resolvedTimestamp ||
      hasActions ||
      (typeof resolvedChildren === 'string' && resolvedChildren.includes('\n'))
  );

  const shouldUseMarkdown =
    typeof resolvedChildren === 'string' &&
    (markdown === true ||
      cfg.markdown === true ||
      Boolean(markdownComponents) ||
      Boolean(resolvedLinkColor) ||
      (markdown !== false && cfg.markdown !== false && hasMarkdownSyntax(resolvedChildren)));

  const isClickable = Boolean(onClick || resolvedHref);
  const Tag = resolvedHref ? 'a' : 'div';
  const clickableProps = isClickable
    ? {
        onClick,
        href: resolvedHref,
        role: resolvedHref ? undefined : 'button',
        tabIndex: 0,
        onKeyDown: resolvedHref
          ? undefined
          : (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick?.(e);
              }
            },
      }
    : {};

  const cssVars = {
    '--callout-bg': palette.bgColor,
    '--callout-border': palette.borderColor,
    '--callout-text': palette.textColor,
    '--callout-icon': palette.iconColor,
    ...(style || {}),
  };

  const renderActionsNode = () => {
    if (actions) return actions;
    if (!hasJsonActions) return null;
    return cfg.actions.map((item) => (
      <Button
        key={item.key}
        variant={item.variant}
        size={item.size}
        color={item.color}
        disabled={item.disabled}
        loading={item.loading}
        style={{
          ...(item.bgColor ? { backgroundColor: item.bgColor } : {}),
          ...(item.textColor ? { color: item.textColor } : {}),
          ...(item.borderColor ? { borderColor: item.borderColor } : {}),
          ...(item.style || {}),
        }}
        onClick={(e) => {
          item.onClick?.(e);
          if (item.action === 'close') {
            onClose?.(e);
          } else if (item.action) {
            onAction?.(item.action, { action: item.action, payload: item.payload });
          }
        }}
      >
        <Text variant="inherit" noWrap>
          {item.label}
        </Text>
      </Button>
    ));
  };

  const closeButtonNode = onClose ? (
    <Button
      variant={Button.VARIANTS.GHOST}
      size={Button.SIZES.SMALL}
      color="transparent"
      aria-label={resolvedCloseLabel}
      onClick={(e) => {
        e.stopPropagation();
        onClose(e);
      }}
      style={{
        minWidth: 24,
        width: 24,
        height: 24,
        padding: 0,
        borderRadius: '6px',
        color: palette.textColor,
        opacity: 0.72,
        '&:hover:not(.Mui-disabled)': {
          opacity: 1,
          backgroundColor: 'color-mix(in srgb, currentColor 10%, transparent)',
        },
      }}
    >
      <X size={15} />
    </Button>
  ) : null;

  return (
    <Tag
      {...restProps}
      role={isClickable ? clickableProps.role : resolvedRole}
      className={`${styles.callout} ${isMultiline ? styles.calloutMultiline : ''} ${resolvedFlush ? styles.calloutFlush : ''} ${isClickable ? styles.clickable : ''} ${className}`.trim()}
      style={cssVars}
      {...clickableProps}
    >
      {resolvedIcon && (
        <span className={styles.icon} aria-hidden="true">
          <OptionButtonIcon icon={resolvedIcon} size={resolvedIconSize} />
        </span>
      )}

      <div className={styles.body}>
        {resolvedTitle && (
          <Text variant="caption" color={palette.textColor} className={styles.title}>
            {resolvedTitle}
          </Text>
        )}

        {resolvedChildren !== undefined && resolvedChildren !== null && resolvedChildren !== '' && (
          shouldUseMarkdown ? (
            <MarkdownContent
              className={styles.markdownBody}
              linkColor={resolvedLinkColor}
              components={markdownComponents}
              style={{ color: palette.textColor }}
            >
              {resolvedChildren}
            </MarkdownContent>
          ) : typeof resolvedChildren === 'string' || typeof resolvedChildren === 'number' ? (
            <Text variant="caption" color={palette.textColor} className={styles.plainBody}>
              {resolvedChildren}
            </Text>
          ) : (
            <div className={styles.plainBody}>{resolvedChildren}</div>
          )
        )}

        {resolvedTimestamp && (
          <Text variant="caption" color={palette.textColor} className={styles.timestamp}>
            {resolvedTimestamp}
          </Text>
        )}

        {hasActions && (
          <div className={styles.actions} onClick={(e) => e.stopPropagation()}>
            {renderActionsNode()}
          </div>
        )}
      </div>

      {closeButtonNode && (
        <div className={styles.closeSlot}>
          {resolvedCloseTextButton ? (
            <ModalTooltip text={resolvedCloseTextButton} bgColor={resolvedTooltipBg}>
              {closeButtonNode}
            </ModalTooltip>
          ) : (
            closeButtonNode
          )}
        </div>
      )}
    </Tag>
  );
};

Callout.VARIANTS = CALLOUT_VARIANTS;
Callout.THEMES = CALLOUT_THEMES;

export { CALLOUT_VARIANTS, CALLOUT_THEMES };
export default Callout;
