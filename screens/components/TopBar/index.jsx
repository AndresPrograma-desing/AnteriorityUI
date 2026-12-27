import { useCallback, useMemo, useState } from 'react';
import { Menu, Search, MoreHorizontal, X } from 'lucide-react';
import { THEME_MODES } from '../../../common/theme/colors';
import { UiBadgeList, UiIcon } from '../../../common/ui-config/index';
import Breadcrumbs from '../Breadcrumbs/index';
import CommandPalette from '../CommandPalette/index';
import Button from '../Button/index';
import KeyboardShortcut from '../KeyboardShortcut/index';
import Text from '../Text/index';
import { TopBarSkeleton, SearchBar, TopBarActions, UserMenu, NavLinks, MobileActionsPanel, AutoHideShell } from './components/index';
import styles from './index.module.css';
import {
    buildThemeVars,
    extractTopBarUiConfig,
    hasActionHoverEnabled,
    hasCenterSearch,
} from './utils';
import useAutoHide from './useAutoHide';
import {
    DEFAULT_AUTO_HIDE_DELAY_MS,
    DEFAULT_AUTO_HIDE_TRIGGER_HEIGHT,
    DEFAULT_AUTO_HIDE_HANDLE_LABEL,
    DEFAULT_AUTO_HIDE_HANDLE_POSITION,
    DEFAULT_BREADCRUMB_LINK_COLOR,
    DEFAULT_BREADCRUMB_CURRENT_COLOR,
    DEFAULT_COLLAPSE_ACTIONS_ON_MOBILE,
    DEFAULT_COMMAND_PALETTE_PLACEHOLDER,
    DEFAULT_MOBILE_MENU_LABEL,
    DEFAULT_MOBILE_ACTIONS_LABEL,
    DEFAULT_MOBILE_SEARCH_LABEL,
    DEFAULT_MOBILE_SEARCH_CLOSE_LABEL,
    DEFAULT_SEARCH_PLACEHOLDER,
} from './constants';

function TopBar(props) {
    const {
        uiConfig,
        config,
        onAction,
        theme,
        children,
        logo,
        onLogoClick,
        breadcrumbItems,
        title,
        badge,
        badges,
        searchProps,
        centerContent,
        actions,
        user,
        userMenuItems,
        className = '',
        style,
        bgColor,
        textColor,
        borderColor,
        iconColor,
        accentColor,
        searchBgColor,
        actionBgColor,
        actionBorderColor,
        dividerColor,
        showDivider,
        badgeBgColor,
        badgeTextColor,
        breadcrumbLinkColor = DEFAULT_BREADCRUMB_LINK_COLOR,
        breadcrumbCurrentColor = DEFAULT_BREADCRUMB_CURRENT_COLOR,
        loading = false,
        isLoading = false,
        skeletonActionsCount,
        actionHover = true,
        showActionHover = true,
        disableActionHover = false,
        actionHoverBgColor,
        actionHoverTextColor,
        actionHoverBorderColor,
        actionRippleColor,
        commandItems,
        commandPaletteShortcut = true,
        commandPalettePlaceholder = DEFAULT_COMMAND_PALETTE_PLACEHOLDER,
        onCommandPaletteOpen,
        onCommandPaletteClose,
        paletteBgColor,
        paletteTextColor,
        paletteBorderColor,
        paletteIconColor,
        paletteAccentColor,
        paletteCategoryColor,
        commandPaletteLoading = false,
        commandPaletteLoadingType,
        commandPaletteLoadingVariant,
        commandPaletteSkeletonCount,
        commandPaletteClearQueryOnClose = false,
        navLinks,
        navLinkColor,
        navLinkActiveColor,
        ctaButton,
        onMenuClick,
        mobileMenuLabel = DEFAULT_MOBILE_MENU_LABEL,
        collapseActionsOnMobile,
        autoHide,
        autoHideDelay,
        autoHideTriggerHeight = DEFAULT_AUTO_HIDE_TRIGGER_HEIGHT,
        autoHideShowHandle = true,
        autoHideHandlePosition = DEFAULT_AUTO_HIDE_HANDLE_POSITION,
        autoHideHandleLabel = DEFAULT_AUTO_HIDE_HANDLE_LABEL,
    } = props;

    const cfg = useMemo(
        () => extractTopBarUiConfig(uiConfig ?? config),
        [uiConfig, config]
    );

    const resolvedTheme = theme ?? cfg.theme;
    const resolvedTitle = title !== undefined ? title : cfg.title;
    const resolvedLogo =
        logo !== undefined
            ? logo
            : cfg.icon
                ? <UiIcon icon={cfg.icon} size={cfg.iconSize ?? 22} color={iconColor ?? cfg.colors.iconColor} />
                : undefined;
    const resolvedBadge = badge !== undefined ? badge : cfg.badge;
    const resolvedBadges = badges !== undefined ? badges : cfg.badges;
    const resolvedBreadcrumbItems = breadcrumbItems !== undefined ? breadcrumbItems : cfg.breadcrumbItems;
    const resolvedNavLinks = navLinks !== undefined ? navLinks : cfg.navLinks;
    const resolvedActions = actions !== undefined ? actions : (cfg.actions ?? []);
    const resolvedUser = user !== undefined ? user : cfg.user;
    const resolvedUserMenuItems = userMenuItems !== undefined ? userMenuItems : (cfg.userMenuItems ?? []);
    const resolvedCtaButton = ctaButton !== undefined ? ctaButton : cfg.ctaButton;
    const resolvedShowDivider = showDivider ?? cfg.showDivider ?? true;
    const resolvedAutoHide = Boolean(autoHide ?? cfg.autoHide ?? false);
    const resolvedAutoHideDelay = autoHideDelay ?? cfg.autoHideDelay ?? DEFAULT_AUTO_HIDE_DELAY_MS;
    const resolvedCollapseActionsOnMobile = Boolean(
        collapseActionsOnMobile ?? cfg.collapseActionsOnMobile ?? DEFAULT_COLLAPSE_ACTIONS_ON_MOBILE
    );

    const isTopBarLoading = Boolean(loading || isLoading);
    const hasGlobalHover = hasActionHoverEnabled({ actionHover, showActionHover, disableActionHover });
    const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
    const [isMobileActionsOpen, setIsMobileActionsOpen] = useState(false);
    const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

    // Auto-ocultado: no se oculta mientras haya algo abierto desde la barra (paleta de comandos,
    // panel de acciones mobile o búsqueda mobile), porque quedarían flotando sin su origen.
    const autoHideState = useAutoHide({
        enabled: resolvedAutoHide,
        hideDelay: resolvedAutoHideDelay,
        keepVisible: isCommandPaletteOpen || isMobileActionsOpen || isMobileSearchOpen,
    });

    const openCommandPalette = useCallback(() => {
        setIsCommandPaletteOpen(true);
        onCommandPaletteOpen && onCommandPaletteOpen();
    }, [onCommandPaletteOpen]);

    const closeCommandPalette = useCallback(() => {
        setIsCommandPaletteOpen(false);
        onCommandPaletteClose && onCommandPaletteClose();
    }, [onCommandPaletteClose]);

    const toggleCommandPalette = useCallback(() => {
        setIsCommandPaletteOpen((prev) => {
            const next = !prev;
            if (next) onCommandPaletteOpen && onCommandPaletteOpen();
            else onCommandPaletteClose && onCommandPaletteClose();
            return next;
        });
    }, [onCommandPaletteOpen, onCommandPaletteClose]);

    const hasMobileSearch =
        hasCenterSearch({ centerContent, searchProps, commandItems }) &&
        !(resolvedNavLinks && resolvedNavLinks.length > 0);
    const hasPendingActionBadge = resolvedActions.some(
        (action) => action.badge !== undefined && action.badge !== null && action.badge !== false
    );

    const handleMobileSearchClick = () => {
        if (commandItems !== undefined) {
            openCommandPalette();
        } else {
            setIsMobileSearchOpen(true);
        }
    };

    const themeVars = {
        ...buildThemeVars({
            theme: resolvedTheme,
            bgColor: bgColor ?? cfg.colors.bgColor,
            textColor: textColor ?? cfg.colors.textColor,
            borderColor: borderColor ?? cfg.colors.borderColor,
            iconColor: iconColor ?? cfg.colors.iconColor,
            actionBgColor: actionBgColor ?? cfg.colors.actionBgColor,
            actionBorderColor: actionBorderColor ?? cfg.colors.actionBorderColor,
            actionHoverBgColor,
            actionHoverTextColor,
            actionHoverBorderColor,
            actionRippleColor,
            accentColor: accentColor ?? cfg.colors.accentColor,
            searchBgColor: searchBgColor ?? cfg.colors.searchBgColor,
            dividerColor: dividerColor ?? cfg.colors.dividerColor,
            badgeBgColor: badgeBgColor ?? cfg.colors.badgeBgColor,
            badgeTextColor: badgeTextColor ?? cfg.colors.badgeTextColor,
        }),
        ...(style || {}),
    };

    const hasLeftContent = Boolean(
        onMenuClick ||
        resolvedLogo ||
        (resolvedBreadcrumbItems && resolvedBreadcrumbItems.length > 0) ||
        resolvedTitle ||
        resolvedBadge ||
        (Array.isArray(resolvedBadges) && resolvedBadges.length > 0)
    );
    const hasCenterContent = Boolean(
        (resolvedNavLinks && resolvedNavLinks.length > 0) ||
        centerContent ||
        searchProps ||
        commandItems !== undefined
    );
    const hasRightContent = Boolean(
        hasMobileSearch ||
        resolvedActions.length > 0 ||
        resolvedUser ||
        resolvedCtaButton
    );

    if (isTopBarLoading) {
        const hasUser = resolvedUser !== null && resolvedUser !== false && ('user' in props ? Boolean(resolvedUser) : Boolean(cfg.user));

        return (
            <TopBarSkeleton
                className={className}
                themeVars={themeVars}
                onMenuClick={onMenuClick}
                logo={resolvedLogo}
                breadcrumbItems={resolvedBreadcrumbItems}
                title={resolvedTitle}
                centerContent={centerContent}
                searchProps={searchProps}
                commandItems={commandItems}
                hasUser={hasUser}
                actions={resolvedActions.length > 0 ? resolvedActions : ('actions' in props ? props.actions : undefined)}
                skeletonActionsCount={skeletonActionsCount}
                showDivider={resolvedShowDivider}
            />
        );
    }

    const shouldCollapseActionsMobile = resolvedCollapseActionsOnMobile && resolvedActions.length > 0;

    return (
        <KeyboardShortcut
            shortcut="ctrl+k"
            enabled={commandItems !== undefined && commandPaletteShortcut !== false}
            onTrigger={toggleCommandPalette}
        >
        <AutoHideShell
            active={autoHideState.active}
            isHidden={autoHideState.isHidden}
            onReveal={autoHideState.reveal}
            triggerHeight={autoHideTriggerHeight}
            showHandle={autoHideShowHandle}
            handlePosition={autoHideHandlePosition}
            handleLabel={autoHideHandleLabel}
            style={themeVars}
        >
        <header
            className={`${styles.topbar} ${shouldCollapseActionsMobile ? styles.collapseActionsMobile : ''} ${autoHideState.active ? styles.autoHideBar : ''} ${autoHideState.isHidden ? styles.autoHideBarHidden : ''} ${className}`.trim()}
            style={themeVars}
            {...(autoHideState.active ? autoHideState.barHandlers : {})}
        >
            {hasLeftContent && (
                <div className={styles.leftSection}>
                    {onMenuClick && (
                        <button
                            type="button"
                            className={styles.mobileMenuButton}
                            onClick={onMenuClick}
                            aria-label={mobileMenuLabel}
                        >
                            <Menu size={20} />
                        </button>
                    )}

                    {resolvedLogo && (
                        <button
                            type="button"
                            className={styles.logoButton}
                            onClick={onLogoClick}
                            disabled={!onLogoClick}
                        >
                            {resolvedLogo}
                        </button>
                    )}

                    {resolvedBreadcrumbItems && resolvedBreadcrumbItems.length > 0 ? (
                        <Breadcrumbs
                            items={resolvedBreadcrumbItems}
                            className={styles.breadcrumbs}
                            linkColor={breadcrumbLinkColor}
                            currentColor={textColor || cfg.colors.textColor || breadcrumbCurrentColor}
                        />
                    ) : (
                        resolvedTitle && (
                            <Text variant="inherit" truncate className={styles.title}>
                                {resolvedTitle}
                            </Text>
                        )
                    )}

                    <UiBadgeList
                        badge={resolvedBadge}
                        badges={resolvedBadges}
                        onAction={onAction}
                    />
                </div>
            )}

            {hasCenterContent && (
                <div className={styles.centerSection}>
                    {resolvedNavLinks && resolvedNavLinks.length > 0 ? (
                        <NavLinks
                            navLinks={resolvedNavLinks}
                            navLinkColor={navLinkColor}
                            navLinkActiveColor={navLinkActiveColor}
                        />
                    ) : (
                        <SearchBar
                            centerContent={centerContent}
                            searchProps={searchProps}
                            commandItems={commandItems}
                            commandPaletteShortcut={commandPaletteShortcut}
                            commandPalettePlaceholder={commandPalettePlaceholder}
                            onOpenCommandPalette={openCommandPalette}
                        />
                    )}
                </div>
            )}

            {children}

            {hasRightContent && (
                <div className={styles.rightSection}>
                    {hasMobileSearch && (
                        <button
                            type="button"
                            className={styles.mobileSearchButton}
                            onClick={handleMobileSearchClick}
                            aria-label={DEFAULT_MOBILE_SEARCH_LABEL}
                        >
                            <Search size={18} />
                        </button>
                    )}

                    {shouldCollapseActionsMobile && (
                        <span className={styles.mobileActionsButtonWrapper}>
                            <button
                                type="button"
                                className={styles.mobileActionsButton}
                                onClick={() => setIsMobileActionsOpen(true)}
                                aria-label={DEFAULT_MOBILE_ACTIONS_LABEL}
                            >
                                <MoreHorizontal size={18} />
                            </button>
                            {hasPendingActionBadge && (
                                <span className={`${styles.actionBadge} ${styles.actionBadgeDot}`} />
                            )}
                        </span>
                    )}

                    <TopBarActions
                        actions={resolvedActions}
                        hasGlobalHover={hasGlobalHover}
                        onAction={onAction}
                    />

                    {resolvedShowDivider && resolvedActions.length > 0 && resolvedUser && (
                        <span className={styles.actionsDivider} aria-hidden="true" />
                    )}

                    <UserMenu user={resolvedUser} userMenuItems={resolvedUserMenuItems} />

                    {resolvedCtaButton && (
                        <Button
                            size={resolvedCtaButton.size || 'small'}
                            variant={resolvedCtaButton.variant || Button.VARIANTS.PRIMARY}
                            color={resolvedCtaButton.color}
                            onClick={(event) => {
                                resolvedCtaButton.onClick?.(event);
                                if (typeof resolvedCtaButton.action === 'string' && onAction) {
                                    onAction(resolvedCtaButton.action, {
                                        action: resolvedCtaButton.action,
                                        payload: resolvedCtaButton.payload,
                                    });
                                }
                            }}
                            className={styles.ctaButton}
                            style={resolvedCtaButton.style}
                        >
                            <Text variant="inherit" noWrap>
                                {resolvedCtaButton.label}
                            </Text>
                        </Button>
                    )}
                </div>
            )}

            {commandItems !== undefined && (
                <CommandPalette
                    open={isCommandPaletteOpen}
                    onClose={closeCommandPalette}
                    items={commandItems}
                    bgColor={paletteBgColor}
                    textColor={paletteTextColor}
                    borderColor={paletteBorderColor}
                    iconColor={paletteIconColor}
                    accentColor={paletteAccentColor}
                    categoryColor={paletteCategoryColor}
                    isLoading={commandPaletteLoading}
                    loadingType={commandPaletteLoadingType}
                    loadingVariant={commandPaletteLoadingVariant}
                    skeletonCount={commandPaletteSkeletonCount}
                    clearQueryOnClose={commandPaletteClearQueryOnClose}
                />
            )}

            {shouldCollapseActionsMobile && (
                <MobileActionsPanel
                    open={isMobileActionsOpen}
                    onClose={() => setIsMobileActionsOpen(false)}
                    actions={resolvedActions}
                />
            )}

            {isMobileSearchOpen && searchProps && (
                <div className={styles.mobileSearchOverlay}>
                    <input
                        type="text"
                        autoFocus
                        className={styles.mobileSearchOverlayInput}
                        placeholder={searchProps.placeholder ?? DEFAULT_SEARCH_PLACEHOLDER}
                        value={searchProps.value}
                        onChange={searchProps.onChange}
                        onFocus={searchProps.onFocus}
                        onBlur={searchProps.onBlur}
                    />
                    <button
                        type="button"
                        className={styles.mobileSearchOverlayClose}
                        onClick={() => setIsMobileSearchOpen(false)}
                        aria-label={DEFAULT_MOBILE_SEARCH_CLOSE_LABEL}
                    >
                        <X size={18} />
                    </button>
                </div>
            )}
        </header>
        </AutoHideShell>
        </KeyboardShortcut>
    );
}

TopBar.THEMES = THEME_MODES;

export { THEME_MODES };
export default TopBar;
