import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Bell, BellOff, ChevronUp, Mail, MailX, Settings, X } from 'lucide-react';
import Button from '../Button/index';
import Chip from '../Chip/index';
import Loading from '../Loading/index';
import ScrollBar from '../ScrollBar/index';
import Skeleton from '../Skeleton/index';
import Text from '../Text/index';
import NotificationItem from './components/NotificationItem';
import styles from './index.module.css';
import {
  DEFAULT_CLOSE_NOTIFICACION_CLOSE,
  DEFAULT_DISMISS_LABEL,
  DEFAULT_EMPTY_ICON_SIZE,
  DEFAULT_EMPTY_MIN_HEIGHT,
  DEFAULT_MAX_HEIGHT,
  DEFAULT_WIDTH,
  resolveNotificationLabels,
} from './constants';
import {
  buildOutlineButtonStyle,
  isNotificationsJsonPayload,
  normalizeNotificationItem,
  resolveSlotContent,
} from './utils';

function NotificationsPanel({
  data,
  title,
  icon,
  showHeaderIcon,
  headerExtra,
  subHeader,
  footer,
  renderFooter,
  notifications = [],
  totalCount,
  unreadCount: unreadCountProp,
  maxVisible,
  expanded: controlledExpanded,
  defaultExpanded = false,
  onExpandedChange,
  onViewAll,
  onActionClick,
  formatTimestamp,
  showViewAll,
  viewAllLabel,
  showLessLabel,
  onMarkAsRead,
  onMarkAllRead,
  allowMarkAsRead = false,
  showMarkAllRead,
  markAllReadLabel,
  markReadLabel,
  showUnreadBadge = true,
  unreadBadgeLabel,
  onSettingsClick,
  showSettings,
  settingsLabel,
  onDismiss,
  emptyTitle,
  emptyMessage,
  emptyIcon,
  emptyIconSize = DEFAULT_EMPTY_ICON_SIZE,
  emptyIconColor,
  emptyTextColor,
  emptyMinHeight = DEFAULT_EMPTY_MIN_HEIGHT,
  maxHeight = DEFAULT_MAX_HEIGHT,
  width = DEFAULT_WIDTH,
  showArrow = false,
  arrowAlign = 'center',
  dismissLabel = DEFAULT_DISMISS_LABEL,
  isModal = false,
  onClose,
  isLoading = false,
  loadingType = 'spinner',
  loadingVariant = 'default',
  loadingProps = {},
  skeletonCount = 3,
  locale = 'es',
  labels,
  className = '',
  style,
  bgColor,
  borderColor,
  dividerColor,
  headerBgColor,
  subHeaderBgColor,
  subHeaderBorderColor,
  footerBgColor,
  footerBorderColor,
  titleColor,
  itemTitleColor,
  textColor,
  mutedTextColor,
  iconColor,
  accentColor,
  itemBgColor,
  unreadBgColor,
  itemHoverBgColor,
  itemBorderColor,
  unreadDotColor,
  readDotColor,
  chipBgColor,
  chipTextColor,
  chipBorderColor,
  codeChipBgColor,
  codeChipTextColor,
  codeChipBorderColor,
  actionLinkColor,
  actionLinkHoverBgColor,
  actionButtonBgColor,
  actionButtonTextColor,
  actionButtonBorderColor,
  actionButtonHoverBgColor,
  markAllBgColor,
  markAllTextColor,
  markAllBorderColor,
  markAllHoverBgColor,
  settingsBgColor,
  settingsIconColor,
  settingsBorderColor,
  settingsHoverBgColor,
  viewAllBgColor,
  viewAllTextColor,
  viewAllBorderColor,
  viewAllHoverBgColor,
  markReadTextColor,
  markReadHoverBgColor,
  dismissIconColor,
  dismissHoverBgColor,
  notificacionCloseText,
  scrollBarProps = {},
  unreadChipProps = {},
  codeChipProps = {},
  bannerProps = {},
  markAllButtonProps = {},
  settingsButtonProps = {},
  viewAllButtonProps = {},
  subHeaderStyle,
  footerStyle,
}) {
  const t = useMemo(() => resolveNotificationLabels(locale, labels), [locale, labels]);

  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const [localReadIds, setLocalReadIds] = useState(() => new Set());
  const [localDismissedIds, setLocalDismissedIds] = useState(() => new Set());

  const isExpanded = controlledExpanded !== undefined ? Boolean(controlledExpanded) : internalExpanded;

  // Permite cerrar con Escape cuando el panel se monta como modal.
  useEffect(() => {
    if (!isModal || !onClose) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isModal, onClose]);

  // Soporta tanto el formato JSON opcional (`data={{ meta, items }}` o pasado directo en `notifications`)
  // como la API manual (`notifications={[...]}` + `totalCount` / `unreadCount`).
  const jsonPayload = isNotificationsJsonPayload(data)
    ? data
    : isNotificationsJsonPayload(notifications)
      ? notifications
      : null;

  const rawItems = Array.isArray(notifications) && notifications.length > 0
    ? notifications
    : jsonPayload?.items ?? (Array.isArray(notifications) ? notifications : []);

  const normalizedItems = useMemo(
    () =>
      rawItems
        .filter((item) => !localDismissedIds.has(item.id))
        .map((item) => normalizeNotificationItem(item, { locale, formatTimestamp })),
    [rawItems, localDismissedIds, locale, formatTimestamp]
  );

  const resolvedNotifications = useMemo(() => {
    if (!allowMarkAsRead || localReadIds.size === 0) return normalizedItems;
    return normalizedItems.map((item) =>
      localReadIds.has(item.id) ? { ...item, read: true } : item
    );
  }, [allowMarkAsRead, localReadIds, normalizedItems]);

  const hasNotifications = resolvedNotifications.length > 0;

  const newlyReadLocally = useMemo(
    () =>
      allowMarkAsRead
        ? normalizedItems.filter((item) => item.read === false && localReadIds.has(item.id)).length
        : 0,
    [allowMarkAsRead, normalizedItems, localReadIds]
  );

  const computedUnreadCount = useMemo(
    () => resolvedNotifications.filter((item) => item.read === false).length,
    [resolvedNotifications]
  );

  const metaUnread = jsonPayload?.meta?.unreadCount;
  const effectiveUnreadCount =
    unreadCountProp !== undefined
      ? unreadCountProp
      : typeof metaUnread === 'number'
        ? Math.max(0, metaUnread - newlyReadLocally)
        : computedUnreadCount;

  const metaTotal = jsonPayload?.meta?.totalCount;
  const resolvedTotalCount =
    totalCount !== undefined
      ? totalCount
      : typeof metaTotal === 'number'
        ? Math.max(resolvedNotifications.length, metaTotal - localDismissedIds.size)
        : resolvedNotifications.length;

  const hasMoreItems =
    typeof maxVisible === 'number' && maxVisible > 0 && resolvedNotifications.length > maxVisible;

  const visibleNotifications =
    hasMoreItems && !isExpanded
      ? resolvedNotifications.slice(0, maxVisible)
      : resolvedNotifications;

  const resolvedTitle = title ?? t.title;
  const resolvedEmptyMessage = emptyMessage ?? t.emptyMessage;
  const resolvedMarkAllLabel = markAllReadLabel ?? t.markAllRead;
  const resolvedMarkReadLabel = markReadLabel ?? t.markRead;
  const resolvedSettingsLabel = settingsLabel ?? t.settings;
  const resolvedDismissTooltip = notificacionCloseText ?? t.dismiss ?? DEFAULT_CLOSE_NOTIFICACION_CLOSE;
  const resolvedShowLessLabel = showLessLabel ?? t.showLess;

  const resolvedViewAllText = isExpanded && !onViewAll
    ? resolvedShowLessLabel
    : typeof viewAllLabel === 'function'
      ? viewAllLabel(resolvedTotalCount)
      : (viewAllLabel ?? t.viewAll(resolvedTotalCount));

  const resolvedUnreadBadge =
    typeof unreadBadgeLabel === 'function'
      ? unreadBadgeLabel(effectiveUnreadCount)
      : (unreadBadgeLabel ?? t.unreadBadge(effectiveUnreadCount));

  const canMarkIndividual = Boolean(onMarkAsRead || allowMarkAsRead);
  const shouldShowMarkAll =
    showMarkAllRead !== undefined
      ? Boolean(showMarkAllRead)
      : Boolean(onMarkAllRead || allowMarkAsRead);
  const shouldShowSettings =
    showSettings !== undefined ? Boolean(showSettings) : Boolean(onSettingsClick);
  const shouldShowViewAll =
    showViewAll !== undefined
      ? Boolean(showViewAll)
      : Boolean(
          onViewAll ||
            hasMoreItems ||
            resolvedTotalCount > visibleNotifications.length
        );

  const handleMarkItemRead = (id, notification) => {
    if (allowMarkAsRead) {
      setLocalReadIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }
    onMarkAsRead?.(id, notification);
  };

  const handleMarkAll = () => {
    if (allowMarkAsRead) {
      setLocalReadIds(new Set(resolvedNotifications.map((n) => n.id)));
    }
    onMarkAllRead?.();
  };

  const handleDismissItem = (id, notification) => {
    if (allowMarkAsRead && !onDismiss) {
      setLocalDismissedIds((prev) => {
        const next = new Set(prev);
        next.add(id);
        return next;
      });
    }
    onDismiss?.(id, notification);
  };

  const handleViewAllClick = () => {
    if (onViewAll) {
      onViewAll({ expanded: isExpanded, totalCount: resolvedTotalCount });
      return;
    }
    const next = !isExpanded;
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  const isMessageContext =
    (typeof resolvedTitle === 'string' && /mensaje|mail|chat/i.test(resolvedTitle)) ||
    (typeof resolvedEmptyMessage === 'string' && /mensaje|mail|chat/i.test(resolvedEmptyMessage));

  let renderedEmptyIcon = null;
  if (emptyIcon !== false && emptyIcon !== null) {
    if (React.isValidElement(emptyIcon)) {
      renderedEmptyIcon = emptyIcon;
    } else if (typeof emptyIcon === 'function') {
      const IconComponent = emptyIcon;
      renderedEmptyIcon = <IconComponent size={emptyIconSize} strokeWidth={1.5} />;
    } else {
      const DefaultEmptyIcon = isMessageContext ? MailX : BellOff;
      renderedEmptyIcon = <DefaultEmptyIcon size={emptyIconSize} strokeWidth={1.5} />;
    }
  }

  const shouldRenderHeaderIcon =
    showHeaderIcon !== undefined ? Boolean(showHeaderIcon) : Boolean(icon);

  const resolvedHeaderIcon = shouldRenderHeaderIcon
    ? icon !== undefined
      ? React.isValidElement(icon)
        ? icon
        : typeof icon === 'function'
          ? React.createElement(icon, { size: 18 })
          : icon
      : isMessageContext
        ? <Mail size={18} />
        : <Bell size={18} />
    : null;

  const arrowAlignClass =
    arrowAlign === 'left'
      ? styles.arrowLeft
      : arrowAlign === 'right'
        ? styles.arrowRight
        : styles.arrowCenter;

  const panelVars = {
    ...(width ? { '--notifications-width': typeof width === 'number' ? `${width}px` : width } : {}),
    ...(bgColor ? { '--notifications-bg': bgColor } : {}),
    ...(borderColor ? { '--notifications-border': borderColor } : {}),
    ...(dividerColor ? { '--notifications-divider': dividerColor } : borderColor ? { '--notifications-divider': borderColor } : {}),
    ...(headerBgColor ? { '--notifications-header-bg': headerBgColor } : {}),
    ...(subHeaderBgColor ? { '--notifications-subheader-bg': subHeaderBgColor } : {}),
    ...(subHeaderBorderColor ? { '--notifications-subheader-border': subHeaderBorderColor } : {}),
    ...(footerBgColor ? { '--notifications-footer-bg': footerBgColor } : {}),
    ...(footerBorderColor ? { '--notifications-footer-border': footerBorderColor } : {}),
    ...(titleColor ? { '--notifications-title': titleColor } : {}),
    ...(itemTitleColor ? { '--notifications-item-title': itemTitleColor } : titleColor ? { '--notifications-item-title': titleColor } : {}),
    ...(textColor ? { '--notifications-text': textColor } : {}),
    ...(mutedTextColor ? { '--notifications-muted': mutedTextColor } : {}),
    ...(iconColor ? { '--notifications-icon': iconColor } : {}),
    ...(itemBgColor ? { '--notifications-item-bg': itemBgColor } : {}),
    ...(unreadBgColor ? { '--notifications-unread-bg': unreadBgColor } : {}),
    ...(itemHoverBgColor ? { '--notifications-item-hover-bg': itemHoverBgColor } : {}),
    ...(emptyIconColor ? { '--notifications-empty-icon': emptyIconColor } : {}),
    ...(emptyTextColor ? { '--notifications-empty-text': emptyTextColor } : mutedTextColor ? { '--notifications-empty-text': mutedTextColor } : {}),
    ...style,
  };

  // Paleta explícita por botón: siempre con contraste nítido y 100% sobrescribible por prop.
  const baseBtnBg = actionButtonBgColor || 'transparent';
  const baseBtnText = actionButtonTextColor || titleColor || '#1e293b';
  const baseBtnBorder = actionButtonBorderColor || borderColor || '#cbd5e1';

  const markAllStyle = buildOutlineButtonStyle({
    bgColor: markAllBgColor ?? baseBtnBg,
    textColor: markAllTextColor || baseBtnText,
    borderColor: markAllBorderColor || baseBtnBorder,
    hoverBgColor: markAllHoverBgColor || actionButtonHoverBgColor,
    extraStyle: markAllButtonProps.style,
  });

  const settingsStyle = buildOutlineButtonStyle({
    bgColor: settingsBgColor ?? baseBtnBg,
    textColor: settingsIconColor || iconColor || baseBtnText,
    borderColor: settingsBorderColor || baseBtnBorder,
    hoverBgColor: settingsHoverBgColor || actionButtonHoverBgColor,
    extraStyle: settingsButtonProps.style,
  });

  const viewAllStyle = buildOutlineButtonStyle({
    bgColor: viewAllBgColor ?? baseBtnBg,
    textColor: viewAllTextColor || baseBtnText,
    borderColor: viewAllBorderColor || baseBtnBorder,
    hoverBgColor: viewAllHoverBgColor || actionButtonHoverBgColor,
    extraStyle: viewAllButtonProps.style,
  });

  const canDismiss = Boolean(onDismiss || allowMarkAsRead);

  const slotContext = {
    totalCount: resolvedTotalCount,
    unreadCount: effectiveUnreadCount,
    visibleCount: visibleNotifications.length,
    expanded: isExpanded,
    isLoading,
    hasMore: hasMoreItems,
    onViewAll: handleViewAllClick,
  };

  const resolvedHeaderExtra = resolveSlotContent(headerExtra, slotContext);
  const resolvedSubHeader = resolveSlotContent(subHeader, slotContext);

  const defaultFooterNode = shouldShowViewAll && !isLoading ? (
    <Button
      variant={Button.VARIANTS.GHOST}
      size={Button.SIZES.SMALL}
      fullWidth
      color="transparent"
      hoverColor={viewAllHoverBgColor || actionButtonHoverBgColor}
      onClick={handleViewAllClick}
      className={styles.viewAllButton}
      {...viewAllButtonProps}
      style={viewAllStyle}
    >
      <span className={styles.viewAllContent}>
        <span className={styles.viewAllLabel}>{resolvedViewAllText}</span>
        <span className={styles.viewAllIcon} aria-hidden="true">
          {isExpanded && !onViewAll ? <ChevronUp size={15} /> : <ArrowRight size={15} />}
        </span>
      </span>
    </Button>
  ) : null;

  const footerContext = {
    ...slotContext,
    defaultFooter: defaultFooterNode,
  };

  let resolvedFooterNode = defaultFooterNode;
  if (typeof renderFooter === 'function') {
    resolvedFooterNode = resolveSlotContent(renderFooter, footerContext);
  } else if (footer !== undefined) {
    const customFooter = resolveSlotContent(footer, footerContext);
    if (showViewAll === true && defaultFooterNode && customFooter) {
      resolvedFooterNode = (
        <>
          {defaultFooterNode}
          {customFooter}
        </>
      );
    } else {
      resolvedFooterNode = customFooter;
    }
  }

  const hasHeaderRight = Boolean(
    resolvedHeaderExtra || shouldShowMarkAll || shouldShowSettings || (isModal && onClose)
  );

  const panelContent = (
    <div className={`${styles.panel} ${className}`.trim()} style={panelVars}>
      {showArrow && <span className={`${styles.arrow} ${arrowAlignClass}`} aria-hidden="true" />}

      <div className={styles.header}>
        <div className={styles.headerLeft}>
          {resolvedHeaderIcon && (
            <span className={styles.headerIcon} aria-hidden="true">
              {resolvedHeaderIcon}
            </span>
          )}
          <Text variant="h3" color={titleColor} className={styles.headerTitle}>
            {resolvedTitle}
          </Text>
          {showUnreadBadge && effectiveUnreadCount > 0 && (
            <Chip
              label={resolvedUnreadBadge}
              size={Chip.SIZES.SMALL}
              variant={Chip.VARIANTS.SOFT}
              radius={6}
              bgColor={chipBgColor || '#eef2f7'}
              textColor={chipTextColor || '#334155'}
              borderColor={chipBorderColor}
              className={styles.unreadChip}
              {...unreadChipProps}
            />
          )}
        </div>

        {hasHeaderRight && (
          <div className={styles.headerRight}>
            {resolvedHeaderExtra && (
              <div className={styles.headerExtra}>{resolvedHeaderExtra}</div>
            )}

            {shouldShowMarkAll && (
              <Button
                variant={Button.VARIANTS.GHOST}
                size={Button.SIZES.SMALL}
                color="transparent"
                hoverColor={markAllHoverBgColor || actionButtonHoverBgColor}
                disabled={effectiveUnreadCount === 0}
                onClick={handleMarkAll}
                className={styles.headerActionBtn}
                {...markAllButtonProps}
                style={markAllStyle}
              >
                {resolvedMarkAllLabel}
              </Button>
            )}

            {shouldShowSettings && (
              <Button
                variant={Button.VARIANTS.GHOST}
                size={Button.SIZES.SMALL}
                color="transparent"
                hoverColor={settingsHoverBgColor || actionButtonHoverBgColor}
                ToolTip={resolvedSettingsLabel}
                aria-label={resolvedSettingsLabel}
                onClick={onSettingsClick}
                className={styles.headerIconBtn}
                {...settingsButtonProps}
                style={settingsStyle}
              >
                <Settings size={15} aria-hidden="true" />
              </Button>
            )}

            {isModal && onClose && (
              <Button
                variant={Button.VARIANTS.GHOST}
                size={Button.SIZES.SMALL}
                circle
                color="transparent"
                hoverColor={dismissHoverBgColor}
                icon={X}
                ToolTip={resolvedDismissTooltip}
                aria-label={resolvedDismissTooltip}
                onClick={onClose}
                className={styles.headerIconBtn}
                style={{ color: dismissIconColor || mutedTextColor || baseBtnText }}
              />
            )}
          </div>
        )}
      </div>

      {resolvedSubHeader && (
        <div className={styles.subHeader} style={subHeaderStyle}>
          {resolvedSubHeader}
        </div>
      )}

      <div className={styles.body}>
        {isLoading ? (
          <div className={styles.loadingContainer}>
            {loadingType === 'skeleton' ? (
              Array.from({ length: skeletonCount }).map((_, idx) => (
                <div key={idx} className={styles.skeletonRow}>
                  <Skeleton variant="text" width="38%" height={14} />
                  <Skeleton variant="text" width="85%" height={16} />
                  <Skeleton variant="text" width="65%" height={13} />
                </div>
              ))
            ) : (
              <Loading variant={loadingVariant} {...loadingProps} />
            )}
          </div>
        ) : !hasNotifications ? (
          <div
            className={styles.emptyContainer}
            style={{
              minHeight: typeof emptyMinHeight === 'number' ? `${emptyMinHeight}px` : emptyMinHeight,
            }}
          >
            {renderedEmptyIcon && <div className={styles.emptyIconWrapper}>{renderedEmptyIcon}</div>}
            {emptyTitle && (
              <Text variant="h3" color={titleColor} className={styles.emptyTitle}>
                {emptyTitle}
              </Text>
            )}
            <Text variant="body" color={emptyTextColor || mutedTextColor} className={styles.emptyMessage}>
              {resolvedEmptyMessage}
            </Text>
          </div>
        ) : (
          <ScrollBar
            vertical
            horizontal={false}
            maxHeight={maxHeight}
            className={styles.scrollArea}
            {...scrollBarProps}
          >
            <div className={styles.list}>
              {visibleNotifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onDismiss={canDismiss ? handleDismissItem : undefined}
                  onMarkAsRead={canMarkIndividual ? handleMarkItemRead : undefined}
                  onActionClick={onActionClick}
                  dismissTooltip={resolvedDismissTooltip}
                  dismissAriaLabel={dismissLabel}
                  markReadLabel={resolvedMarkReadLabel}
                  itemBgColor={itemBgColor}
                  unreadBgColor={unreadBgColor}
                  itemTitleColor={itemTitleColor || titleColor}
                  textColor={textColor}
                  mutedTextColor={mutedTextColor}
                  unreadDotColor={unreadDotColor}
                  readDotColor={readDotColor}
                  accentColor={accentColor}
                  actionLinkColor={actionLinkColor}
                  actionLinkHoverBgColor={actionLinkHoverBgColor}
                  markReadTextColor={markReadTextColor}
                  markReadHoverBgColor={markReadHoverBgColor}
                  dismissIconColor={dismissIconColor}
                  dismissHoverBgColor={dismissHoverBgColor}
                  codeChipBgColor={codeChipBgColor}
                  codeChipTextColor={codeChipTextColor}
                  codeChipBorderColor={codeChipBorderColor || itemBorderColor}
                  bannerProps={bannerProps}
                  codeChipProps={codeChipProps}
                />
              ))}
            </div>
          </ScrollBar>
        )}
      </div>

      {resolvedFooterNode && (
        <div className={styles.footer} style={footerStyle}>
          {resolvedFooterNode}
        </div>
      )}
    </div>
  );

  if (isModal && typeof document !== 'undefined') {
    return createPortal(
      <div
        className={styles.modalOverlay}
        role="dialog"
        aria-modal="true"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose?.();
        }}
      >
        {panelContent}
      </div>,
      document.body
    );
  }

  return panelContent;
}

export default NotificationsPanel;
