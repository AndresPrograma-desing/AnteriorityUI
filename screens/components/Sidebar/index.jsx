import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { THEME_MODES } from '../../../common/theme/colors';
import Button from '../Button/index';
import KeyboardShortcut from '../KeyboardShortcut/index';
import Text from '../Text/index';
import { SidebarItem, SidebarSkeleton, FilterPopover, UserFooter, ItemContextMenu } from './components/index';
import styles from './index.module.css';
import {
  ACCESS_FALLBACK_MODES,
  ACCESS_MATCH_MODES,
  DEFAULT_METHOD_BADGE_COLORS,
  SIDEBAR_BADGE_TONES,
  TEXTS,
} from './constants';
import {
  evaluateSidebarAccess,
  extractSidebarUiConfig,
  findParentIdForActiveItem,
  resolveSidebarMenuOptions,
  resolveSidebarSections,
  resolveSidebarTheme,
  toggleSidebarCollapsed,
} from './utils';
import ModalTooltip from '../ModalTooltip/ModalTooltip';

export const ProSidebar = ({
  uiConfig,
  config,
  schema,
  sections,
  groups,
  userRoles = [],
  userPermissions = [],
  canAccess,
  activeId,
  onSelect,
  collapsible,
  collapseIcon,
  expandIcon,
  loading = false,
  skeletonItems = 12,
  className = '',
  headerContent,
  footerContent,
  user,
  userMenuItems,
  userMenuLinks,
  userFooterAction,
  userMenuConfig,
  itemActions,
  contextMenuConfig,
  onAction,
  onItemAction,
  onItemEdit,
  onItemDelete,
  onItemPin,
  onItemCollaborators,
  onReorderItems,
  theme,
  bgColor,
  textColor,
  mutedTextColor,
  iconColor,
  borderColor,
  hoverBgColor,
  activeBgColor,
  activeTextColor,
  groupTitleColor,
  dangerColor,
  avatarBgColor,
  avatarTextColor,
  pinnedIconColor,
  methodBadgeColors,
  subItemActiveBgColor,
  subItemActiveTextColor,
  isMobileOpen = false,
  onCloseMobile,
  style,
  enableFilter,
  filterConfig,
  filterOptions,
  currentFilter,
  onFilterChange,
  filterIcon,
  filterBtnActiveBg,
  filterBtnActiveColor,
  filterPopoverBg,
  filterPopoverTextColor,
  filterPopoverTitleColor,
  filterPopoverBorderColor,
  filterPopoverHoverBg,
  filterPopoverActiveBg,
  filterPopoverActiveTextColor,
  filterPopoverCheckColor,
  contextMenuBgColor,
  contextMenuTextColor,
  contextMenuTitleColor,
  contextMenuBorderColor,
  contextMenuHoverBgColor,
  contextMenuDangerColor,
  userMenuBgColor,
  userMenuTextColor,
  userMenuTitleColor,
  userMenuBorderColor,
  userMenuHoverBgColor,
  userMenuDangerColor,
  filterPopoverProps = {},
  contextMenuProps = {},
  userMenuProps = {},
}) => {
  const cfg = useMemo(
    () => extractSidebarUiConfig(uiConfig ?? config ?? schema),
    [uiConfig, config, schema]
  );

  const rawMenuSource =
    sections !== undefined
      ? sections
      : groups !== undefined
        ? groups
        : cfg.sections !== undefined
          ? cfg.sections
          : cfg.groups;

  const accessContext = useMemo(
    () => ({ userRoles, userPermissions, canAccess }),
    [userRoles, userPermissions, canAccess]
  );

  const resolvedGroups = useMemo(
    () => resolveSidebarSections(rawMenuSource, accessContext),
    [rawMenuSource, accessContext]
  );

  const resolvedUser = user !== undefined ? user : cfg.user;
  const resolvedUserMenuConfig = userMenuConfig ?? cfg.userMenu;
  const resolvedUserMenuItems = userMenuItems !== undefined ? userMenuItems : (cfg.userMenuItems ?? []);
  const resolvedUserMenuLinks = userMenuLinks !== undefined ? userMenuLinks : (cfg.userMenuLinks ?? []);
  const resolvedUserFooterAction =
    userFooterAction !== undefined ? userFooterAction : cfg.userFooterAction;
  const resolvedFilterConfig = filterConfig ?? cfg.filter;
  const resolvedFilterOptions = filterOptions ?? cfg.filterOptions;
  const resolvedItemActions = itemActions ?? cfg.itemActions;
  const resolvedContextMenuConfig = contextMenuConfig ?? cfg.contextMenu;
  const resolvedCollapsible = collapsible ?? cfg.collapsible ?? true;
  const resolvedEnableFilter = Boolean(enableFilter ?? cfg.enableFilter ?? false);

  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebar_collapsed');
    return saved !== null ? saved === 'true' : false;
  });

  const effectiveCollapsed = isCollapsed && !isMobileOpen;
  const [expandedIds, setExpandedIds] = useState(() => {
    const parentId = findParentIdForActiveItem(resolvedGroups, activeId);
    return parentId ? new Set([parentId]) : new Set();
  });

  const [contextMenu, setContextMenu] = useState(null);
  const [draggedItemId, setDraggedItemId] = useState(null);
  const [dragOverItemId, setDragOverItemId] = useState(null);
  const contextMenuRef = useRef(null);

  const hasGlobalItemActions = Boolean(
    onItemEdit ||
    onItemDelete ||
    onItemPin ||
    onItemCollaborators ||
    (Array.isArray(resolvedItemActions) && resolvedItemActions.length > 0)
  );
  const canReorder = Boolean(onReorderItems);

  const badgeThemeVars = Object.keys(DEFAULT_METHOD_BADGE_COLORS).reduce((acc, key) => {
    const override = methodBadgeColors && methodBadgeColors[key];
    if (override?.bg) acc[`--sidebar-badge-${key}-bg`] = override.bg;
    if (override?.color) acc[`--sidebar-badge-${key}-color`] = override.color;
    return acc;
  }, {});

  const sidebarTheme = useMemo(
    () =>
      resolveSidebarTheme({
        theme: theme ?? cfg.theme,
        bgColor: bgColor ?? cfg.colors.bgColor,
        textColor: textColor ?? cfg.colors.textColor,
        mutedTextColor: mutedTextColor ?? cfg.colors.mutedTextColor,
        iconColor: iconColor ?? cfg.colors.iconColor,
        borderColor: borderColor ?? cfg.colors.borderColor,
        hoverBgColor: hoverBgColor ?? cfg.colors.hoverBgColor,
        activeBgColor: activeBgColor ?? cfg.colors.activeBgColor,
        activeTextColor: activeTextColor ?? cfg.colors.activeTextColor,
        groupTitleColor: groupTitleColor ?? cfg.colors.groupTitleColor,
        dangerColor: dangerColor ?? cfg.colors.dangerColor,
        avatarBgColor: avatarBgColor ?? cfg.colors.avatarBgColor,
        avatarTextColor: avatarTextColor ?? cfg.colors.avatarTextColor,
        pinnedIconColor: pinnedIconColor ?? cfg.colors.pinnedIconColor,
        subItemActiveBgColor: subItemActiveBgColor ?? cfg.colors.subItemActiveBgColor,
        subItemActiveTextColor: subItemActiveTextColor ?? cfg.colors.subItemActiveTextColor,
        filterBtnActiveBg: filterBtnActiveBg ?? cfg.colors.filterBtnActiveBg,
        filterBtnActiveColor: filterBtnActiveColor ?? cfg.colors.filterBtnActiveColor,
        filterPopoverBg: filterPopoverBg ?? cfg.colors.filterPopoverBg,
        filterPopoverTextColor: filterPopoverTextColor ?? cfg.colors.filterPopoverTextColor,
        filterPopoverTitleColor: filterPopoverTitleColor ?? cfg.colors.filterPopoverTitleColor,
        filterPopoverBorderColor: filterPopoverBorderColor ?? cfg.colors.filterPopoverBorderColor,
        filterPopoverHoverBg: filterPopoverHoverBg ?? cfg.colors.filterPopoverHoverBg,
        filterPopoverActiveBg: filterPopoverActiveBg ?? cfg.colors.filterPopoverActiveBg,
        filterPopoverActiveTextColor: filterPopoverActiveTextColor ?? cfg.colors.filterPopoverActiveTextColor,
        filterPopoverCheckColor: filterPopoverCheckColor ?? cfg.colors.filterPopoverCheckColor,
        contextMenuBgColor: contextMenuBgColor ?? cfg.colors.contextMenuBgColor,
        contextMenuTextColor: contextMenuTextColor ?? cfg.colors.contextMenuTextColor,
        contextMenuTitleColor: contextMenuTitleColor ?? cfg.colors.contextMenuTitleColor,
        contextMenuBorderColor: contextMenuBorderColor ?? cfg.colors.contextMenuBorderColor,
        contextMenuHoverBgColor: contextMenuHoverBgColor ?? cfg.colors.contextMenuHoverBgColor,
        contextMenuDangerColor: contextMenuDangerColor ?? cfg.colors.contextMenuDangerColor,
        userMenuBgColor: userMenuBgColor ?? cfg.colors.userMenuBgColor,
        userMenuTextColor: userMenuTextColor ?? cfg.colors.userMenuTextColor,
        userMenuTitleColor: userMenuTitleColor ?? cfg.colors.userMenuTitleColor,
        userMenuBorderColor: userMenuBorderColor ?? cfg.colors.userMenuBorderColor,
        userMenuHoverBgColor: userMenuHoverBgColor ?? cfg.colors.userMenuHoverBgColor,
        userMenuDangerColor: userMenuDangerColor ?? cfg.colors.userMenuDangerColor,
      }),
    [
      theme,
      cfg.theme,
      cfg.colors,
      bgColor,
      textColor,
      mutedTextColor,
      iconColor,
      borderColor,
      hoverBgColor,
      activeBgColor,
      activeTextColor,
      groupTitleColor,
      dangerColor,
      avatarBgColor,
      avatarTextColor,
      pinnedIconColor,
      subItemActiveBgColor,
      subItemActiveTextColor,
      filterBtnActiveBg,
      filterBtnActiveColor,
      filterPopoverBg,
      filterPopoverTextColor,
      filterPopoverTitleColor,
      filterPopoverBorderColor,
      filterPopoverHoverBg,
      filterPopoverActiveBg,
      filterPopoverActiveTextColor,
      filterPopoverCheckColor,
      contextMenuBgColor,
      contextMenuTextColor,
      contextMenuTitleColor,
      contextMenuBorderColor,
      contextMenuHoverBgColor,
      contextMenuDangerColor,
      userMenuBgColor,
      userMenuTextColor,
      userMenuTitleColor,
      userMenuBorderColor,
      userMenuHoverBgColor,
      userMenuDangerColor,
    ]
  );

  const themeVars = {
    ...sidebarTheme.cssVars,
    ...badgeThemeVars,
    ...style,
  };

  const handleDragStart = (event, item) => {
    event.dataTransfer.effectAllowed = 'move';
    setDraggedItemId(item.id);
  };

  const handleDragOver = (event, item) => {
    event.preventDefault();
    if (item.id !== draggedItemId) setDragOverItemId(item.id);
  };

  const handleDragLeave = (item) => {
    setDragOverItemId((prev) => (prev === item.id ? null : prev));
  };

  const makeHandleDrop = (groupItems) => (event, targetItem) => {
    event.preventDefault();
    setDragOverItemId(null);
    if (!draggedItemId || draggedItemId === targetItem.id) return;

    const fromIndex = groupItems.findIndex((it) => it.id === draggedItemId);
    const toIndex = groupItems.findIndex((it) => it.id === targetItem.id);
    if (fromIndex === -1 || toIndex === -1) return;

    const reordered = groupItems.map((it) => it.id);
    const [movedId] = reordered.splice(fromIndex, 1);
    reordered.splice(toIndex, 0, movedId);

    onReorderItems && onReorderItems(reordered);
  };

  const handleDragEnd = () => {
    setDraggedItemId(null);
    setDragOverItemId(null);
  };

  const toggleExpanded = (itemId) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const handleItemContextMenu = (event, item) => {
    const hasPerItemActions = Array.isArray(item?.actions) && item.actions.length > 0;
    if (!hasGlobalItemActions && !hasPerItemActions) return;
    event.preventDefault();
    event.stopPropagation();
    setContextMenu({ x: event.clientX, y: event.clientY, item });
  };

  useEffect(() => {
    if (!isMobileOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCloseMobile && onCloseMobile();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const handleSelect = (item, event) => {
    if (item?.disabled) return;
    onSelect && onSelect(item, event);
    onCloseMobile && onCloseMobile();
  };

  const hasDesktopHeader = Boolean(headerContent || resolvedCollapsible || resolvedEnableFilter);
  const hasAnyHeader = hasDesktopHeader || Boolean(onCloseMobile);

  return (
    <KeyboardShortcut
      shortcut="ctrl+b"
      enabled={resolvedCollapsible}
      onTrigger={() => setIsCollapsed(toggleSidebarCollapsed)}
    >
      {isMobileOpen && (
        <div className={styles.mobileBackdrop} onClick={onCloseMobile} />
      )}

      <div className={`${styles.sidebarWrapper} ${isMobileOpen ? styles.mobileOpen : ''}`}>
        <aside
          className={`${styles.sidebar} ${effectiveCollapsed ? styles.collapsed : ''} ${className}`}
          style={themeVars}
        >
          {hasAnyHeader && (
            <div
              className={`${styles.sidebarHeader} ${!hasDesktopHeader ? styles.sidebarHeaderMobileOnly : ''}`.trim()}
            >
              {!effectiveCollapsed && headerContent && (
                <div className={styles.headerContent}>{headerContent}</div>
              )}

              <div className={styles.headerActions}>
                {resolvedEnableFilter && (
                  <FilterPopover
                    currentFilter={currentFilter}
                    onFilterChange={onFilterChange}
                    filterIcon={filterIcon}
                    filterConfig={resolvedFilterConfig}
                    filterOptions={resolvedFilterOptions}
                    accessContext={accessContext}
                    effectiveCollapsed={effectiveCollapsed}
                    popoverColors={sidebarTheme.filterPopover}
                    menuPopoverProps={filterPopoverProps}
                  />
                )}

                {resolvedCollapsible && (
                  <Button
                    circle
                    size="small"
                    variant={Button.VARIANTS.GHOST}
                    className={styles.toggleBtn}
                    onClick={() => setIsCollapsed(toggleSidebarCollapsed)}
                    color="transparent"
                  >
                    <ModalTooltip
                      key={effectiveCollapsed}
                      text={effectiveCollapsed ? TEXTS.openMenu : TEXTS.closeMenu}
                      position="bottom"
                    >
                      {effectiveCollapsed
                        ? (expandIcon ?? <ChevronRight size={16} />)
                        : (collapseIcon ?? <ChevronLeft size={16} />)}
                    </ModalTooltip>
                  </Button>
                )}

                {onCloseMobile && (
                  <Button
                    circle
                    size="small"
                    variant={Button.VARIANTS.GHOST}
                    className={styles.mobileCloseBtn}
                    onClick={onCloseMobile}
                    aria-label={TEXTS.closeMobileMenu}
                    color="transparent"
                  >
                    <X size={16} />
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className={styles.navContainer}>
            {loading ? (
              <SidebarSkeleton skeletonItems={skeletonItems} effectiveCollapsed={effectiveCollapsed} />
            ) : resolvedGroups && resolvedGroups.map((group, gIdx) => (
              <div key={group.id ?? gIdx} className={styles.menuGroup}>
                {group.title && !effectiveCollapsed && (
                  <Text variant="caption" className={styles.groupTitle}>
                    {group.title}
                  </Text>
                )}

                <div className={styles.buttonList}>
                  {group.items && group.items.map((item) => {
                    const hasSubItems = Array.isArray(item.subItems) && item.subItems.length > 0;
                    const isDragging = draggedItemId === item.id;
                    const isDragOver = canReorder && dragOverItemId === item.id && !isDragging;
                    const isExpanded = hasSubItems && expandedIds.has(item.id) && !effectiveCollapsed;

                    return (
                      <SidebarItem
                        key={item.id}
                        item={item}
                        activeId={activeId}
                        effectiveCollapsed={effectiveCollapsed}
                        canReorder={canReorder}
                        isExpanded={isExpanded}
                        isDragging={isDragging}
                        isDragOver={isDragOver}
                        onToggleExpanded={toggleExpanded}
                        onSelect={handleSelect}
                        onContextMenu={handleItemContextMenu}
                        onDragStart={handleDragStart}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={makeHandleDrop(group.items)}
                        onDragEnd={handleDragEnd}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {(footerContent || resolvedUser?.email || resolvedUser?.name) && (
            <div className={styles.footerGroup}>
              {footerContent && !effectiveCollapsed && (
                <div className={styles.footerContent}>{footerContent}</div>
              )}

              <UserFooter
                user={resolvedUser}
                userMenuConfig={resolvedUserMenuConfig}
                userMenuItems={resolvedUserMenuItems}
                userMenuLinks={resolvedUserMenuLinks}
                userFooterAction={resolvedUserFooterAction}
                accessContext={accessContext}
                onAction={onAction}
                effectiveCollapsed={effectiveCollapsed}
                popoverColors={sidebarTheme.userMenu}
                menuPopoverProps={userMenuProps}
              />
            </div>
          )}

          <ItemContextMenu
            contextMenu={contextMenu}
            contextMenuRef={contextMenuRef}
            onClose={() => setContextMenu(null)}
            itemActions={resolvedItemActions}
            contextMenuConfig={resolvedContextMenuConfig}
            accessContext={accessContext}
            onItemAction={onItemAction}
            onAction={onAction}
            onItemEdit={onItemEdit}
            onItemDelete={onItemDelete}
            onItemPin={onItemPin}
            onItemCollaborators={onItemCollaborators}
            popoverColors={sidebarTheme.contextMenu}
            menuPopoverProps={contextMenuProps}
          />
        </aside>
      </div>
    </KeyboardShortcut>
  );
};

ProSidebar.THEMES = THEME_MODES;
ProSidebar.ACCESS_MATCH_MODES = ACCESS_MATCH_MODES;
ProSidebar.ACCESS_FALLBACK_MODES = ACCESS_FALLBACK_MODES;
ProSidebar.BADGE_TONES = SIDEBAR_BADGE_TONES;

export {
  THEME_MODES,
  ACCESS_FALLBACK_MODES,
  ACCESS_MATCH_MODES,
  SIDEBAR_BADGE_TONES,
  evaluateSidebarAccess,
  resolveSidebarMenuOptions,
  resolveSidebarSections,
  resolveSidebarTheme,
};
export default ProSidebar;
