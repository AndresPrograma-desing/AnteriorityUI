import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import {
    extractUiConfigEnvelope,
    isPlainObject,
    sanitizeUiColor,
} from '../../../common/ui-config/utils';

export function buildThemeVars({
    theme,
    bgColor,
    textColor,
    borderColor,
    iconColor,
    actionBgColor,
    actionBorderColor,
    actionHoverBgColor,
    actionHoverTextColor,
    actionHoverBorderColor,
    actionRippleColor,
    accentColor,
    searchBgColor,
    dividerColor,
    badgeBgColor,
    badgeTextColor,
}) {
    const palette = theme === THEME_MODES.DARK || theme === THEME_MODES.LIGHT
        ? getThemeColors(theme)
        : null;

    const resolvedBg = bgColor ?? palette?.surface;
    const resolvedText = textColor ?? palette?.text;
    const resolvedBorder = borderColor ?? palette?.border;
    const resolvedIcon = iconColor ?? palette?.textMuted;
    const resolvedActionBg = actionBgColor ?? palette?.surfaceMuted;
    const resolvedActionBorder = actionBorderColor ?? palette?.border;
    const resolvedActionHoverBg = actionHoverBgColor ?? palette?.surfaceHover;
    const resolvedActionHoverText = actionHoverTextColor ?? palette?.text;
    const resolvedActionHoverBorder = actionHoverBorderColor ?? palette?.borderStrong;
    const resolvedAccent = accentColor ?? palette?.accent;
    const resolvedSearchBg = searchBgColor ?? palette?.surfaceSubtle;
    const resolvedDivider = dividerColor ?? palette?.divider;

    return {
        ...(resolvedBg ? { '--topbar-bg': resolvedBg } : {}),
        ...(resolvedText ? { '--topbar-text': resolvedText } : {}),
        ...(resolvedBorder ? { '--topbar-border': resolvedBorder } : {}),
        ...(resolvedIcon ? { '--topbar-icon': resolvedIcon } : {}),
        ...(resolvedActionBg ? { '--topbar-action-bg': resolvedActionBg } : {}),
        ...(resolvedActionBorder ? { '--topbar-action-border': resolvedActionBorder } : {}),
        ...(resolvedActionHoverBg ? { '--topbar-action-hover-bg': resolvedActionHoverBg } : {}),
        ...(resolvedActionHoverText ? { '--topbar-action-hover-text': resolvedActionHoverText } : {}),
        ...(resolvedActionHoverBorder ? { '--topbar-action-hover-border': resolvedActionHoverBorder } : {}),
        ...(actionRippleColor ? { '--topbar-action-ripple': actionRippleColor } : {}),
        ...(resolvedAccent ? { '--topbar-accent': resolvedAccent } : {}),
        ...(resolvedSearchBg ? { '--topbar-search-bg': resolvedSearchBg } : {}),
        ...(resolvedDivider ? { '--topbar-divider': resolvedDivider } : {}),
        ...(badgeBgColor ? { '--topbar-badge-bg': badgeBgColor } : {}),
        ...(badgeTextColor ? { '--topbar-badge-text': badgeTextColor } : {}),
    };
}

export function hasActionHoverEnabled({ actionHover, showActionHover, disableActionHover }) {
    return actionHover !== false && showActionHover !== false && !disableActionHover;
}

// Solo muestra el buscador (y el botón lupa en mobile) cuando el consumidor pasó
// explícitamente `searchProps` (objeto válido) o `commandItems` — nunca por defecto
// en un `<TopBar />` vacío.
export function hasCenterSearch({ centerContent, searchProps, commandItems }) {
    if (centerContent) return false;
    return Boolean(searchProps) || commandItems !== undefined;
}

export function extractTopBarUiConfig(rawUiConfig) {
    if (!isPlainObject(rawUiConfig)) {
        return { colors: {} };
    }
    const envelope = extractUiConfigEnvelope(rawUiConfig);
    const behavior = isPlainObject(rawUiConfig.behavior) ? rawUiConfig.behavior : {};
    const header = isPlainObject(rawUiConfig.header) ? rawUiConfig.header : {};
    const rawColors = isPlainObject(rawUiConfig.colors) ? rawUiConfig.colors : {};

    const extraColors = {
        ...envelope.colors,
        ...(sanitizeUiColor(rawColors.searchBgColor ?? rawUiConfig.searchBgColor)
            ? { searchBgColor: sanitizeUiColor(rawColors.searchBgColor ?? rawUiConfig.searchBgColor) }
            : {}),
        ...(sanitizeUiColor(rawColors.actionBgColor ?? rawUiConfig.actionBgColor)
            ? { actionBgColor: sanitizeUiColor(rawColors.actionBgColor ?? rawUiConfig.actionBgColor) }
            : {}),
        ...(sanitizeUiColor(rawColors.actionBorderColor ?? rawUiConfig.actionBorderColor)
            ? { actionBorderColor: sanitizeUiColor(rawColors.actionBorderColor ?? rawUiConfig.actionBorderColor) }
            : {}),
        ...(sanitizeUiColor(rawColors.dividerColor ?? rawUiConfig.dividerColor)
            ? { dividerColor: sanitizeUiColor(rawColors.dividerColor ?? rawUiConfig.dividerColor) }
            : {}),
        ...(sanitizeUiColor(rawColors.badgeBgColor ?? rawUiConfig.badgeBgColor)
            ? { badgeBgColor: sanitizeUiColor(rawColors.badgeBgColor ?? rawUiConfig.badgeBgColor) }
            : {}),
        ...(sanitizeUiColor(rawColors.badgeTextColor ?? rawUiConfig.badgeTextColor)
            ? { badgeTextColor: sanitizeUiColor(rawColors.badgeTextColor ?? rawUiConfig.badgeTextColor) }
            : {}),
    };

    const rawActions = Array.isArray(header.actions)
        ? header.actions
        : Array.isArray(rawUiConfig.actions)
            ? rawUiConfig.actions
            : undefined;

    return {
        title: envelope.title,
        icon: envelope.icon,
        iconSize: envelope.iconSize,
        badge: envelope.badge,
        badges: envelope.badges,
        theme: envelope.theme,
        breadcrumbItems: Array.isArray(rawUiConfig.breadcrumbItems) ? rawUiConfig.breadcrumbItems : undefined,
        navLinks: Array.isArray(rawUiConfig.navLinks) ? rawUiConfig.navLinks : undefined,
        actions: rawActions,
        ctaButton: isPlainObject(rawUiConfig.ctaButton) ? rawUiConfig.ctaButton : undefined,
        user: isPlainObject(rawUiConfig.user) ? rawUiConfig.user : undefined,
        userMenuItems: Array.isArray(rawUiConfig.userMenuItems) ? rawUiConfig.userMenuItems : undefined,
        showDivider: behavior.showDivider ?? rawUiConfig.showDivider,
        autoHide: behavior.autoHide ?? rawUiConfig.autoHide,
        autoHideDelay: behavior.autoHideDelay ?? rawUiConfig.autoHideDelay,
        collapseActionsOnMobile:
            behavior.collapseActionsOnMobile ?? rawUiConfig.collapseActionsOnMobile,
        colors: extraColors,
    };
}
