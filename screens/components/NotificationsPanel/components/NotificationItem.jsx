import React, { memo } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import Barnner from '../../Barnner/index';
import Button from '../../Button/index';
import Chip from '../../Chip/index';
import Text from '../../Text/index';
import { VARIANT_STYLES } from '../constants';
import { getSafeColor, getSafeHref } from '../utils';
import styles from '../index.module.css';

// Ítem individual de notificación fiel a la maqueta, compuesto con componentes de la librería:
// Barnner (categoría), Chip (código/referencia), Text (título, descripción, fecha) y
// Button (acciones, ✓ Marcar leído, × quitar) con colores explícitos que no chocan con la paleta.
const NotificationItem = memo(({
  notification,
  onDismiss,
  onMarkAsRead,
  onActionClick,
  dismissTooltip,
  dismissAriaLabel,
  markReadLabel,
  itemBgColor,
  unreadBgColor,
  itemTitleColor,
  textColor,
  mutedTextColor,
  unreadDotColor,
  readDotColor,
  accentColor,
  actionLinkColor,
  actionLinkHoverBgColor,
  markReadTextColor,
  markReadHoverBgColor,
  dismissIconColor,
  dismissHoverBgColor,
  codeChipBgColor,
  codeChipTextColor,
  codeChipBorderColor,
  bannerProps,
  codeChipProps,
}) => {
  const variantKey = VARIANT_STYLES[notification.variant] ? notification.variant : 'neutral';
  const variantPalette = VARIANT_STYLES[variantKey];
  const isRead = Boolean(notification.read);

  const resolvedDotColor = isRead
    ? (notification.readDotColor || readDotColor || '#94a3b8')
    : (notification.dotColor || unreadDotColor || variantPalette.dotColor);

  const resolvedActionColor =
    getSafeColor(notification.actionColor) ||
    actionLinkColor ||
    (variantKey === 'warning' || variantKey === 'danger'
      ? notification.dotColor || variantPalette.actionColor
      : accentColor || variantPalette.actionColor);

  const resolvedMarkReadColor = markReadTextColor || mutedTextColor || textColor || '#475569';
  const resolvedDismissColor = dismissIconColor || mutedTextColor || '#64748b';

  const categoryLabel = notification.category ?? (typeof notification.badge === 'string' ? notification.badge : undefined);
  const resolvedBannerType =
    notification.badgeType ||
    (isRead && !notification.badgeBgColor ? 'default' : variantPalette.bannerType);

  const safeHref = getSafeHref(notification.href);
  const hasPrimaryLink = Boolean(notification.actionLabel && (notification.onAction || safeHref || onActionClick));

  // Acciones del array `actions`: las que no especifican `variant` (como en el payload JSON)
  // se muestran con el estilo limpio de enlace con flecha `→` de la maqueta; si traen `variant`
  // explícito (`'primary'`, `'outline'`, etc.), se renderizan como botón clásico.
  const rawActions = Array.isArray(notification.actions) ? notification.actions : [];
  const linkActions = rawActions.filter((act) => !act.variant || act.variant === 'link');
  const buttonActions = rawActions.filter((act) => act.variant && act.variant !== 'link');

  const showMarkRead = Boolean(onMarkAsRead && !isRead);
  const showDismiss = Boolean(onDismiss && notification.dismissible !== false);
  const isRowClickable = Boolean(notification.onClick || (safeHref && !hasPrimaryLink && rawActions.length === 0));

  const rowStyle = {
    ...(notification.bgColor
      ? { backgroundColor: notification.bgColor }
      : !isRead && unreadBgColor
        ? { backgroundColor: unreadBgColor }
        : itemBgColor
          ? { backgroundColor: itemBgColor }
          : {}),
    ...(notification.borderColor ? { borderColor: notification.borderColor } : {}),
  };

  const handleRowClick = (event) => {
    if (!isRowClickable) return;
    notification.onClick?.(notification, event);
  };

  const handlePrimaryActionClick = (event) => {
    event.stopPropagation();
    if (notification.onAction) {
      notification.onAction(notification, event);
      return;
    }
    if (onActionClick) {
      event.preventDefault();
      onActionClick(
        { id: 'primary', label: notification.actionLabel, href: safeHref },
        notification,
        event
      );
    }
  };

  const handleMarkReadClick = (event) => {
    event.stopPropagation();
    onMarkAsRead?.(notification.id, notification);
  };

  const handleDismissClick = (event) => {
    event.stopPropagation();
    onDismiss?.(notification.id, notification);
  };

  const hasFooterRow = hasPrimaryLink || linkActions.length > 0 || buttonActions.length > 0 || showMarkRead;

  return (
    <div
      className={`${styles.itemRow} ${isRead ? styles.itemRowRead : styles.itemRowUnread} ${
        isRowClickable ? styles.itemRowClickable : ''
      }`.trim()}
      style={rowStyle}
      onClick={isRowClickable ? handleRowClick : undefined}
      role={isRowClickable ? 'button' : undefined}
      tabIndex={isRowClickable ? 0 : undefined}
      onKeyDown={
        isRowClickable
          ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                handleRowClick(event);
              }
            }
          : undefined
      }
    >
      <div className={styles.dotColumn} aria-hidden="true">
        <span className={styles.statusDot} style={{ backgroundColor: resolvedDotColor }} />
      </div>

      <div className={styles.itemBody}>
        {(categoryLabel || notification.timestamp || showDismiss) && (
          <div className={styles.itemTopRow}>
            <div className={styles.itemCategorySlot}>
              {categoryLabel && (
                <Barnner
                  type={resolvedBannerType}
                  icon={notification.badgeIcon}
                  bgColor={notification.badgeBgColor}
                  textColor={notification.badgeTextColor}
                  borderColor={notification.badgeBorderColor}
                  className={styles.categoryBanner}
                  {...bannerProps}
                >
                  {categoryLabel}
                </Barnner>
              )}
            </div>

            <div className={styles.itemMetaRight}>
              {notification.timestamp && (
                <Text
                  variant="caption"
                  color={mutedTextColor}
                  className={styles.timestampText}
                >
                  {notification.timestamp}
                </Text>
              )}
              {showDismiss && (
                <Button
                  variant={Button.VARIANTS.GHOST}
                  size={Button.SIZES.SMALL}
                  circle
                  color="transparent"
                  hoverColor={dismissHoverBgColor}
                  icon={X}
                  ToolTip={dismissTooltip}
                  aria-label={dismissAriaLabel}
                  onClick={handleDismissClick}
                  className={styles.dismissButton}
                  style={{ color: resolvedDismissColor }}
                />
              )}
            </div>
          </div>
        )}

        {(notification.title || notification.code) && (
          <div className={styles.itemTitleRow}>
            {notification.title && (
              <Text
                variant="body"
                color={notification.titleColor || itemTitleColor}
                className={styles.itemTitle}
              >
                {notification.title}
              </Text>
            )}
            {notification.code && (
              <Chip
                label={notification.code}
                size={Chip.SIZES.SMALL}
                variant={Chip.VARIANTS.OUTLINED}
                radius={6}
                bgColor={notification.codeBgColor || codeChipBgColor}
                textColor={notification.codeTextColor || codeChipTextColor}
                borderColor={notification.codeBorderColor || codeChipBorderColor}
                className={styles.codeChip}
                {...codeChipProps}
              />
            )}
          </div>
        )}

        {notification.message && (
          <Text
            variant="body"
            color={notification.textColor || textColor}
            markdown={Boolean(notification.markdown)}
            className={styles.itemMessage}
          >
            {notification.message}
          </Text>
        )}

        {hasFooterRow && (
          <div className={styles.itemFooterRow}>
            <div className={styles.itemPrimaryActions}>
              {hasPrimaryLink && (
                <Button
                  variant={Button.VARIANTS.GHOST}
                  size={Button.SIZES.SMALL}
                  color="transparent"
                  hoverColor={actionLinkHoverBgColor}
                  href={!notification.onAction && !onActionClick ? safeHref : undefined}
                  target={!notification.onAction && !onActionClick && notification.openInNewTab ? '_blank' : undefined}
                  rel={!notification.onAction && !onActionClick && notification.openInNewTab ? 'noopener noreferrer' : undefined}
                  onClick={notification.onAction || onActionClick ? handlePrimaryActionClick : (e) => e.stopPropagation()}
                  className={styles.linkActionButton}
                  style={{ color: resolvedActionColor }}
                >
                  <span className={styles.linkActionContent}>
                    <span>{notification.actionLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </span>
                </Button>
              )}

              {linkActions.map((action, index) => {
                const actionHref = getSafeHref(action.href);
                const actColor = getSafeColor(action.color) || resolvedActionColor;
                const usesJsHandler = Boolean(action.onClick || onActionClick);
                return (
                  <Button
                    key={action.id ?? action.key ?? index}
                    variant={Button.VARIANTS.GHOST}
                    size={Button.SIZES.SMALL}
                    color="transparent"
                    hoverColor={actionLinkHoverBgColor}
                    href={!usesJsHandler ? actionHref : undefined}
                    target={!usesJsHandler && action.openInNewTab ? '_blank' : undefined}
                    rel={!usesJsHandler && action.openInNewTab ? 'noopener noreferrer' : undefined}
                    onClick={(event) => {
                      event.stopPropagation();
                      if (action.onClick) {
                        action.onClick(notification, event);
                      } else if (onActionClick) {
                        event.preventDefault();
                        onActionClick(action, notification, event);
                      }
                    }}
                    className={styles.linkActionButton}
                    style={{ color: actColor }}
                  >
                    <span className={styles.linkActionContent}>
                      <span>{action.label}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </span>
                  </Button>
                );
              })}

              {buttonActions.length > 0 && (
                <div className={styles.extraActionsGroup}>
                  {buttonActions.map((action, index) => (
                    <Button
                      key={action.id ?? action.key ?? index}
                      size={action.size || Button.SIZES.SMALL}
                      variant={action.variant}
                      color={action.color}
                      icon={action.icon}
                      fullWidth={action.fullWidth}
                      onClick={(event) => {
                        event.stopPropagation();
                        if (action.onClick) {
                          action.onClick(notification, event);
                        } else if (onActionClick) {
                          onActionClick(action, notification, event);
                        }
                      }}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              )}
            </div>

            {showMarkRead && (
              <Button
                variant={Button.VARIANTS.GHOST}
                size={Button.SIZES.SMALL}
                color="transparent"
                hoverColor={markReadHoverBgColor}
                icon={Check}
                onClick={handleMarkReadClick}
                className={styles.markReadButton}
                style={{ color: resolvedMarkReadColor }}
              >
                {markReadLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

NotificationItem.displayName = 'NotificationItem';

export default NotificationItem;
