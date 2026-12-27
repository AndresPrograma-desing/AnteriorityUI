import React from 'react';
import Button from '../../screens/components/Button/index';
import Callout from '../../screens/components/Callout/index';
import Chip from '../../screens/components/Chip/index';
import CopyText from '../../screens/components/CopyText/index';
import ModalTooltip from '../../screens/components/ModalTooltip/ModalTooltip';
import { OptionButtonIcon } from '../../screens/components/OptionButton/index';
import Text from '../../screens/components/Text/index';
import {
  UI_ACTION_TYPES,
  UI_BLOCK_TYPES,
  UI_BUILTIN_ACTIONS,
} from './constants';
import {
  normalizeActionItems,
  normalizeBadgeItems,
  normalizeContentBlocks,
} from './utils';
import styles from './index.module.css';

// Resuelve íconos declarativos provenientes de DB/API (Lucide corto, react-icons,
// emoji, imagen segura, componente React o JSX) reutilizando OptionButtonIcon.
export const UiIcon = ({ icon, size = 16, color }) => {
  if (!icon) return null;
  if (React.isValidElement(icon)) {
    return React.cloneElement(icon, {
      size: icon.props.size ?? size,
      color: icon.props.color ?? color,
      'aria-hidden': icon.props['aria-hidden'] ?? true,
    });
  }
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', color }} aria-hidden="true">
      <OptionButtonIcon icon={icon} size={size} />
    </span>
  );
};

// Renderiza uno o varios badges configurados por JSON/API usando `Chip` + `ModalTooltip`.
export const UiBadgeList = ({
  badge,
  badges,
  defaultBgColor,
  defaultTextColor,
  defaultBorderColor,
  chipProps = {},
  onAction,
  getActionContext,
}) => {
  const items = normalizeBadgeItems(badge, badges);
  if (items.length === 0) return null;

  return (
    <div className={styles.badgeRow}>
      {items.map((item) => {
        if (item.node) {
          return <React.Fragment key={item.key}>{item.node}</React.Fragment>;
        }
        const chipEl = (
          <Chip
            key={item.key}
            size={item.size}
            variant={item.variant}
            radius={item.radius}
            label={item.label}
            icon={item.icon ? <UiIcon icon={item.icon} size={13} color={item.iconColor} /> : undefined}
            endIcon={item.endIcon ? <UiIcon icon={item.endIcon} size={13} color={item.iconColor} /> : undefined}
            bgColor={item.bgColor ?? defaultBgColor}
            textColor={item.textColor ?? defaultTextColor}
            borderColor={item.borderColor ?? defaultBorderColor}
            iconColor={item.iconColor}
            accentColor={item.accentColor}
            onClick={
              item.action && onAction
                ? () => onAction(item.action, { badge: item, payload: item.payload, ...(getActionContext?.() || {}) })
                : undefined
            }
            {...chipProps}
          />
        );

        if (item.tooltip) {
          return (
            <ModalTooltip key={item.key} text={item.tooltip} position="top">
              {chipEl}
            </ModalTooltip>
          );
        }
        return chipEl;
      })}
    </div>
  );
};

// Renderiza botones y botones de copiado declarativos desde JSON/API (`headerActions`, `actions`, etc.).
export const UiActionList = ({
  actions,
  themeColors = {},
  disabled = false,
  onAction,
  onConfirm,
  onClose,
  getActionContext,
  defaultCopyText = '',
  className = '',
}) => {
  const items = normalizeActionItems(actions);
  if (items.length === 0) return null;

  const handleActionClick = (item, event) => {
    const ctx = {
      action: item,
      payload: item.payload,
      close: onClose,
      ...(getActionContext?.() || {}),
    };

    item.onClick?.(ctx.formData ?? event, ctx);

    const actionName = item.action;
    if (actionName === UI_BUILTIN_ACTIONS.CLOSE || actionName === UI_BUILTIN_ACTIONS.CANCEL) {
      onAction?.(actionName, ctx);
      onClose?.();
      return;
    }

    if (actionName === UI_BUILTIN_ACTIONS.CONFIRM || actionName === UI_BUILTIN_ACTIONS.SUBMIT) {
      onConfirm?.(ctx.formData);
      onAction?.(actionName, ctx);
      if (item.closeOnClick) onClose?.();
      return;
    }

    if (item.href && typeof window !== 'undefined') {
      if (item.target === '_self') {
        window.location.assign(item.href);
      } else {
        window.open(item.href, '_blank', 'noopener,noreferrer');
      }
    }

    if (actionName || item.id) {
      onAction?.(actionName || item.id, ctx);
    }

    if (item.closeOnClick) {
      onClose?.();
    }
  };

  return (
    <div className={`${styles.actionRow} ${className}`.trim()}>
      {items.map((item) => {
        if (item.type === UI_ACTION_TYPES.COPY) {
          const textToCopy = item.copyText ?? defaultCopyText;
          return (
            <CopyText
              key={item.key}
              text={textToCopy}
              mode="button"
              label={item.label || 'Copiar'}
              copiedLabel={item.copiedLabel || 'Copiado'}
              bgColor={item.bgColor ?? themeColors.cancelBg}
              textColor={item.textColor ?? themeColors.cancelText}
              borderColor={item.borderColor ?? themeColors.cancelBorder}
              iconColor={item.iconColor ?? themeColors.accent}
              copiedBgColor={item.copiedBgColor ?? themeColors.successBg}
              copiedTextColor={item.copiedTextColor ?? themeColors.success}
              copiedBorderColor={item.copiedBorderColor ?? themeColors.successBorder}
            />
          );
        }

        const isOutline = item.variant === Button.VARIANTS.OUTLINE;
        const isPrimary = item.variant === Button.VARIANTS.PRIMARY;
        const resolvedStyle = {
          ...(isOutline
            ? {
                backgroundColor: item.bgColor ?? themeColors.cancelBg,
                color: item.textColor ?? themeColors.cancelText,
                border: `1px solid ${item.borderColor ?? themeColors.cancelBorder}`,
                borderColor: item.borderColor ?? themeColors.cancelBorder,
              }
            : {}),
          ...(isPrimary && item.textColor ? { color: item.textColor } : {}),
          ...(!isOutline && !isPrimary && item.bgColor ? { backgroundColor: item.bgColor } : {}),
          ...(!isOutline && !isPrimary && item.textColor ? { color: item.textColor } : {}),
          ...(!isOutline && item.borderColor ? { border: `1px solid ${item.borderColor}` } : {}),
          ...(item.style || {}),
        };

        return (
          <Button
            key={item.key}
            variant={item.variant}
            size={item.size}
            color={item.color ?? (isPrimary ? themeColors.confirmBg : undefined)}
            icon={item.icon ? <UiIcon icon={item.icon} size={15} color={item.iconColor} /> : undefined}
            disabled={disabled || item.disabled}
            loading={item.loading}
            ToolTip={item.tooltip || false}
            shortcut={item.shortcut}
            showShortcut={item.showShortcut}
            onClick={(event) => handleActionClick(item, event)}
            style={resolvedStyle}
          >
            <Text variant="inherit" noWrap>
              {item.label}
            </Text>
          </Button>
        );
      })}
    </div>
  );
};

// Renderiza bloques declarativos de contenido provenientes de DB/API (`blocks`).
export const UiBlockList = ({
  blocks,
  themeColors = {},
  disabled = false,
  onAction,
  onConfirm,
  onClose,
  getActionContext,
  renderMarkdown,
  renderSchema,
}) => {
  const items = normalizeContentBlocks(blocks);
  if (items.length === 0) return null;

  return (
    <div className={styles.blockList}>
      {items.map((block) => {
        if (block.type === UI_BLOCK_TYPES.DIVIDER) {
          return (
            <hr
              key={block.key}
              className={styles.divider}
              style={{ backgroundColor: block.color ?? themeColors.border }}
            />
          );
        }
        if (block.type === UI_BLOCK_TYPES.MARKDOWN && renderMarkdown) {
          return <React.Fragment key={block.key}>{renderMarkdown(block.content)}</React.Fragment>;
        }
        if (block.type === UI_BLOCK_TYPES.SCHEMA && block.schema && renderSchema) {
          return (
            <React.Fragment key={block.key}>
              {renderSchema(block.schema, block.editable)}
            </React.Fragment>
          );
        }
        if (block.type === UI_BLOCK_TYPES.CALLOUT) {
          return (
            <Callout
              key={block.key}
              variant={block.variant}
              title={block.title}
              bgColor={block.bgColor}
              textColor={block.textColor}
              borderColor={block.borderColor}
              iconColor={block.iconColor}
            >
              {block.content}
            </Callout>
          );
        }
        if (block.type === UI_BLOCK_TYPES.CHIPS) {
          return (
            <UiBadgeList
              key={block.key}
              badges={block.items}
              defaultBgColor={themeColors.badgeBg}
              defaultTextColor={themeColors.badgeText}
              defaultBorderColor={themeColors.badgeBorder}
              onAction={onAction}
              getActionContext={getActionContext}
            />
          );
        }
        if (block.type === UI_BLOCK_TYPES.ACTIONS) {
          return (
            <UiActionList
              key={block.key}
              actions={block.items}
              themeColors={themeColors}
              disabled={disabled}
              onAction={onAction}
              onConfirm={onConfirm}
              onClose={onClose}
              getActionContext={getActionContext}
            />
          );
        }
        return (
          <Text
            key={block.key}
            variant={block.variant}
            color={block.color ?? themeColors.text}
            align={block.align}
            markdown={block.markdown}
          >
            {block.text}
          </Text>
        );
      })}
    </div>
  );
};
