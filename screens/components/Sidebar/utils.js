import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import {
  extractUiConfigEnvelope,
  isPlainObject,
  sanitizeUiColor,
  sanitizeUiUrl,
} from '../../../common/ui-config/utils';
import {
  ACCESS_FALLBACK_MODES,
  ACCESS_MATCH_MODES,
  SIDEBAR_BADGE_TONES,
  TEXTS,
} from './constants';

/**
 * @typedef {'any' | 'all'} AccessMatchMode
 * @typedef {'hide' | 'disable'} AccessFallbackMode
 * @typedef {'neutral' | 'info' | 'success' | 'warning' | 'danger'} SidebarBadgeTone
 *
 * @typedef {Object} SidebarAccessRule
 * @property {string[]} [roles]
 * @property {string[]} [permissions]
 * @property {AccessMatchMode} [match='any']
 * @property {AccessFallbackMode} [mode='hide']
 * @property {string} [tooltip]
 *
 * @typedef {Object} SidebarItemBadgeConfig
 * @property {string} label
 * @property {SidebarBadgeTone} [tone='neutral']
 *
 * @typedef {Object} SidebarItemConfig
 * @property {string} id
 * @property {string} label
 * @property {string | import('react').ElementType | import('react').ReactNode} [icon]
 * @property {string} [href]
 * @property {string | SidebarItemBadgeConfig} [badge]
 * @property {string} [badgeType]
 * @property {boolean} [pinned]
 * @property {boolean} [disabled]
 * @property {SidebarAccessRule} [access]
 * @property {SidebarItemConfig[]} [subItems]
 *
 * @typedef {Object} SidebarSectionConfig
 * @property {string} [id]
 * @property {string} [label]
 * @property {string} [title]
 * @property {SidebarAccessRule} [access]
 * @property {SidebarItemConfig[]} items
 *
 * @typedef {Object} ProSidebarConfig
 * @property {SidebarSectionConfig[]} sections
 */

const VALID_BADGE_TONES = new Set(Object.values(SIDEBAR_BADGE_TONES));

function toStringSet(list) {
  const set = new Set();
  if (!Array.isArray(list)) return set;
  list.forEach((entry) => {
    if (typeof entry === 'string' && entry.trim() !== '') {
      set.add(entry.trim());
    }
  });
  return set;
}

export function sanitizeSidebarHref(href) {
  if (typeof href !== 'string') return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('#')) return trimmed;
  return sanitizeUiUrl(trimmed);
}

/**
 * Evalúa visualmente una regla `access` de sección o ítem contra los roles/permisos
 * provistos por la app consumidora (o un callback `canAccess`).
 * La librería no es dueña de la autenticación ni de la fuente de verdad de permisos.
 *
 * @param {SidebarAccessRule | undefined} accessRule
 * @param {{ userRoles?: string[], userPermissions?: string[], canAccess?: Function, section?: object, item?: object }} [context]
 * @returns {{ allowed: boolean, hidden: boolean, disabled: boolean, mode: AccessFallbackMode, tooltip?: string }}
 */
export function evaluateSidebarAccess(accessRule, context = {}) {
  if (!isPlainObject(accessRule)) {
    return {
      allowed: true,
      hidden: false,
      disabled: false,
      mode: ACCESS_FALLBACK_MODES.HIDE,
      tooltip: undefined,
    };
  }

  const mode =
    accessRule.mode === ACCESS_FALLBACK_MODES.DISABLE
      ? ACCESS_FALLBACK_MODES.DISABLE
      : ACCESS_FALLBACK_MODES.HIDE;

  const { userRoles = [], userPermissions = [], canAccess, section, item } = context;

  let allowed = true;
  if (typeof canAccess === 'function') {
    allowed = Boolean(
      canAccess(accessRule, {
        section,
        item,
        userRoles,
        userPermissions,
      })
    );
  } else {
    const requiredRoles = Array.isArray(accessRule.roles)
      ? accessRule.roles.filter((r) => typeof r === 'string' && r.trim() !== '')
      : [];
    const requiredPermissions = Array.isArray(accessRule.permissions)
      ? accessRule.permissions.filter((p) => typeof p === 'string' && p.trim() !== '')
      : [];

    if (requiredRoles.length > 0 || requiredPermissions.length > 0) {
      const roleSet = toStringSet(userRoles);
      const permSet = toStringSet(userPermissions);
      const match =
        accessRule.match === ACCESS_MATCH_MODES.ALL
          ? ACCESS_MATCH_MODES.ALL
          : ACCESS_MATCH_MODES.ANY;

      if (match === ACCESS_MATCH_MODES.ALL) {
        const rolesOk = requiredRoles.every((r) => roleSet.has(r.trim()));
        const permsOk = requiredPermissions.every((p) => permSet.has(p.trim()));
        allowed = rolesOk && permsOk;
      } else {
        const anyRole = requiredRoles.some((r) => roleSet.has(r.trim()));
        const anyPerm = requiredPermissions.some((p) => permSet.has(p.trim()));
        allowed = anyRole || anyPerm;
      }
    }
  }

  if (allowed) {
    return {
      allowed: true,
      hidden: false,
      disabled: false,
      mode,
      tooltip: undefined,
    };
  }

  return {
    allowed: false,
    hidden: mode === ACCESS_FALLBACK_MODES.HIDE,
    disabled: mode === ACCESS_FALLBACK_MODES.DISABLE,
    mode,
    tooltip:
      mode === ACCESS_FALLBACK_MODES.DISABLE
        ? (typeof accessRule.tooltip === 'string' && accessRule.tooltip.trim()
            ? accessRule.tooltip.trim()
            : TEXTS.accessDeniedTooltip)
        : undefined,
  };
}

function normalizeSidebarBadge(rawBadge, rawBadgeType) {
  if (rawBadge === undefined || rawBadge === null || rawBadge === '') {
    return { badge: undefined, badgeType: rawBadgeType, badgeTone: undefined };
  }
  if (isPlainObject(rawBadge)) {
    const label = rawBadge.label ?? rawBadge.text ?? '';
    if (!label) return { badge: undefined, badgeType: rawBadgeType, badgeTone: undefined };
    const tone =
      typeof rawBadge.tone === 'string' && VALID_BADGE_TONES.has(rawBadge.tone)
        ? rawBadge.tone
        : SIDEBAR_BADGE_TONES.NEUTRAL;
    return {
      badge: String(label),
      badgeType: undefined,
      badgeTone: tone,
    };
  }
  return {
    badge: String(rawBadge),
    badgeType: rawBadgeType,
    badgeTone: undefined,
  };
}

function resolveSidebarItemsList(rawItems, section, inheritedDisabled, inheritedTooltip, context) {
  if (!Array.isArray(rawItems)) return [];

  const resolved = [];
  rawItems.forEach((rawItem) => {
    if (!isPlainObject(rawItem)) return;
    const accessResult = evaluateSidebarAccess(rawItem.access, {
      ...context,
      section,
      item: rawItem,
    });

    if (accessResult.hidden) return;

    const itemDisabled = Boolean(rawItem.disabled || inheritedDisabled || accessResult.disabled);
    const itemTooltip = accessResult.disabled
      ? accessResult.tooltip
      : inheritedDisabled
        ? inheritedTooltip
        : (typeof rawItem.tooltip === 'string' ? rawItem.tooltip : undefined);

    const { badge, badgeType, badgeTone } = normalizeSidebarBadge(
      rawItem.badge,
      rawItem.badgeType
    );

    const safeHref = itemDisabled ? undefined : sanitizeSidebarHref(rawItem.href);
    const rawSubItems = Array.isArray(rawItem.subItems) ? rawItem.subItems : undefined;
    const subItems = rawSubItems
      ? resolveSidebarItemsList(rawSubItems, section, itemDisabled, itemTooltip, context)
      : undefined;

    // Si un ítem padre tenía subItems declarados y todos quedaron ocultos por permisos,
    // tampoco renderizamos un contenedor vacío sin destino propio.
    if (rawSubItems && rawSubItems.length > 0 && subItems.length === 0 && !safeHref && !rawItem.onClick) {
      return;
    }

    resolved.push({
      ...rawItem,
      badge,
      badgeType,
      badgeTone,
      href: safeHref,
      disabled: itemDisabled,
      accessDenied: Boolean(inheritedDisabled || accessResult.disabled),
      disabledTooltip: itemDisabled ? itemTooltip : undefined,
      ...(subItems !== undefined ? { subItems } : {}),
    });
  });

  return resolved;
}

/**
 * Normaliza y evalúa `sections` (schema JSON `ProSidebarConfig`) o `groups` legacy,
 * aplicando reglas `access` por sección y por ítem sin mutar el objeto original.
 *
 * @param {SidebarSectionConfig[] | ProSidebarConfig | undefined} rawSource
 * @param {{ userRoles?: string[], userPermissions?: string[], canAccess?: Function }} [context]
 * @returns {Array<{ id?: string, title?: string, items: object[], disabled: boolean }>}
 */
export function resolveSidebarSections(rawSource, context = {}) {
  const rawList = Array.isArray(rawSource)
    ? rawSource
    : isPlainObject(rawSource) && Array.isArray(rawSource.sections)
      ? rawSource.sections
      : isPlainObject(rawSource) && Array.isArray(rawSource.groups)
        ? rawSource.groups
        : [];

  const resolvedSections = [];
  rawList.forEach((section, index) => {
    if (!isPlainObject(section)) return;

    const sectionAccess = evaluateSidebarAccess(section.access, {
      ...context,
      section,
    });
    if (sectionAccess.hidden) return;

    const rawItems = Array.isArray(section.items) ? section.items : [];
    const items = resolveSidebarItemsList(
      rawItems,
      section,
      sectionAccess.disabled,
      sectionAccess.tooltip,
      context
    );

    // Si la sección tenía ítems pero todos fueron ocultados por permisos, se oculta la sección entera.
    if (rawItems.length > 0 && items.length === 0) return;

    resolvedSections.push({
      id: section.id ?? `section-${index}`,
      title: section.label ?? section.title,
      disabled: sectionAccess.disabled,
      items,
    });
  });

  return resolvedSections;
}

/**
 * Resuelve y filtra una lista de opciones declarativas (filtros, acciones de ítem
 * o menú de usuario) aplicando reglas `access` (`hide` / `disable` + `tooltip`).
 */
export function resolveSidebarMenuOptions(rawOptions, context = {}) {
  if (!Array.isArray(rawOptions)) return [];
  const resolved = [];
  rawOptions.forEach((raw, index) => {
    if (!isPlainObject(raw)) return;
    const accessResult = evaluateSidebarAccess(raw.access, {
      ...context,
      item: raw,
    });
    if (accessResult.hidden) return;

    const disabled = Boolean(raw.disabled || accessResult.disabled);
    const isDanger = Boolean(raw.danger || raw.variant === 'danger');
    const safeHref = disabled ? undefined : sanitizeSidebarHref(raw.href ?? raw.link);

    resolved.push({
      ...raw,
      id: String(raw.id ?? raw.key ?? raw.value ?? raw.action ?? `opt-${index}`),
      label: String(raw.label ?? raw.title ?? raw.text ?? ''),
      icon: raw.icon,
      danger: isDanger,
      color: sanitizeUiColor(raw.color),
      bgColor: sanitizeUiColor(raw.bgColor),
      textColor: sanitizeUiColor(raw.textColor) ?? (isDanger ? '#dc2626' : undefined),
      iconColor: sanitizeUiColor(raw.iconColor) ?? (isDanger ? '#dc2626' : undefined),
      hoverBgColor:
        sanitizeUiColor(raw.hoverBgColor) ??
        (isDanger ? 'color-mix(in srgb, #dc2626 10%, transparent)' : undefined),
      hoverTextColor:
        sanitizeUiColor(raw.hoverTextColor) ?? (isDanger ? '#dc2626' : undefined),
      borderColor: sanitizeUiColor(raw.borderColor),
      href: safeHref,
      link: safeHref,
      disabled,
      accessDenied: Boolean(accessResult.disabled),
      tooltip: accessResult.disabled
        ? accessResult.tooltip
        : (typeof raw.tooltip === 'string' ? raw.tooltip : undefined),
    });
  });
  return resolved;
}

/**
 * Extrae y sanitiza la configuración declarativa JSON (`uiConfig` / `config` / `schema`)
 * para personalizar `Sidebar` desde API/DB sin tocar código (incluyendo `sections`,
 * `filter`, `itemActions`/`contextMenu`, `userMenu`/`userMenuItems`/`userMenuLinks`,
 * `userFooterAction`, `behavior` y `colors`).
 */
export function extractSidebarUiConfig(rawUiConfig) {
  if (!isPlainObject(rawUiConfig)) {
    return { colors: {} };
  }
  const envelope = extractUiConfigEnvelope(rawUiConfig);
  const behavior = isPlainObject(rawUiConfig.behavior) ? rawUiConfig.behavior : {};
  const rawColors = isPlainObject(rawUiConfig.colors) ? rawUiConfig.colors : {};
  const rawFilter = isPlainObject(rawUiConfig.filter) ? rawUiConfig.filter : undefined;
  const rawUserMenu = isPlainObject(rawUiConfig.userMenu) ? rawUiConfig.userMenu : undefined;
  const rawContextMenu = isPlainObject(rawUiConfig.contextMenu) ? rawUiConfig.contextMenu : undefined;

  const pickColor = (key) => sanitizeUiColor(rawColors[key] ?? rawUiConfig[key]);

  const rawItemActions = Array.isArray(rawUiConfig.itemActions)
    ? rawUiConfig.itemActions
    : Array.isArray(rawContextMenu?.actions)
      ? rawContextMenu.actions
      : Array.isArray(rawContextMenu?.options)
        ? rawContextMenu.options
        : undefined;

  const rawUserMenuItems = Array.isArray(rawUiConfig.userMenuItems)
    ? rawUiConfig.userMenuItems
    : Array.isArray(rawUserMenu?.items)
      ? rawUserMenu.items
      : Array.isArray(rawUserMenu?.options)
        ? rawUserMenu.options
        : undefined;

  const rawUserMenuLinks = Array.isArray(rawUiConfig.userMenuLinks)
    ? rawUiConfig.userMenuLinks
    : Array.isArray(rawUserMenu?.links)
      ? rawUserMenu.links
      : undefined;

  return {
    sections: Array.isArray(rawUiConfig.sections) ? rawUiConfig.sections : undefined,
    groups: Array.isArray(rawUiConfig.groups) ? rawUiConfig.groups : undefined,
    user: isPlainObject(rawUiConfig.user) ? rawUiConfig.user : undefined,
    userMenu: rawUserMenu,
    userMenuItems: rawUserMenuItems,
    userMenuLinks: rawUserMenuLinks,
    userFooterAction: isPlainObject(rawUiConfig.userFooterAction)
      ? rawUiConfig.userFooterAction
      : isPlainObject(rawUserMenu?.footerAction)
        ? rawUserMenu.footerAction
        : undefined,
    filter: rawFilter,
    filterOptions: Array.isArray(rawUiConfig.filterOptions)
      ? rawUiConfig.filterOptions
      : Array.isArray(rawFilter?.options)
        ? rawFilter.options
        : undefined,
    itemActions: rawItemActions,
    contextMenu: rawContextMenu,
    collapsible: behavior.collapsible ?? rawUiConfig.collapsible,
    enableFilter:
      behavior.enableFilter ??
      rawUiConfig.enableFilter ??
      (rawFilter !== undefined ? rawFilter.enabled !== false : undefined),
    colors: {
      ...envelope.colors,
      ...(pickColor('mutedTextColor') ? { mutedTextColor: pickColor('mutedTextColor') } : {}),
      ...(pickColor('iconColor') ? { iconColor: pickColor('iconColor') } : {}),
      ...(pickColor('hoverBgColor') ? { hoverBgColor: pickColor('hoverBgColor') } : {}),
      ...(pickColor('activeBgColor') ? { activeBgColor: pickColor('activeBgColor') } : {}),
      ...(pickColor('activeTextColor') ? { activeTextColor: pickColor('activeTextColor') } : {}),
      ...(pickColor('groupTitleColor') ? { groupTitleColor: pickColor('groupTitleColor') } : {}),
      ...(pickColor('dangerColor') ? { dangerColor: pickColor('dangerColor') } : {}),
      ...(pickColor('avatarBgColor') ? { avatarBgColor: pickColor('avatarBgColor') } : {}),
      ...(pickColor('avatarTextColor') ? { avatarTextColor: pickColor('avatarTextColor') } : {}),
      ...(pickColor('pinnedIconColor') ? { pinnedIconColor: pickColor('pinnedIconColor') } : {}),
      ...(pickColor('subItemActiveBgColor') ? { subItemActiveBgColor: pickColor('subItemActiveBgColor') } : {}),
      ...(pickColor('subItemActiveTextColor') ? { subItemActiveTextColor: pickColor('subItemActiveTextColor') } : {}),
      ...(pickColor('filterBtnActiveBg') ? { filterBtnActiveBg: pickColor('filterBtnActiveBg') } : {}),
      ...(pickColor('filterBtnActiveColor') ? { filterBtnActiveColor: pickColor('filterBtnActiveColor') } : {}),
      ...(pickColor('filterPopoverBg') ? { filterPopoverBg: pickColor('filterPopoverBg') } : {}),
      ...(pickColor('filterPopoverTextColor') ? { filterPopoverTextColor: pickColor('filterPopoverTextColor') } : {}),
      ...(pickColor('filterPopoverTitleColor') ? { filterPopoverTitleColor: pickColor('filterPopoverTitleColor') } : {}),
      ...(pickColor('filterPopoverBorderColor') ? { filterPopoverBorderColor: pickColor('filterPopoverBorderColor') } : {}),
      ...(pickColor('filterPopoverHoverBg') ? { filterPopoverHoverBg: pickColor('filterPopoverHoverBg') } : {}),
      ...(pickColor('filterPopoverActiveBg') ? { filterPopoverActiveBg: pickColor('filterPopoverActiveBg') } : {}),
      ...(pickColor('filterPopoverActiveTextColor') ? { filterPopoverActiveTextColor: pickColor('filterPopoverActiveTextColor') } : {}),
      ...(pickColor('filterPopoverCheckColor') ? { filterPopoverCheckColor: pickColor('filterPopoverCheckColor') } : {}),
      ...(pickColor('contextMenuBgColor') ? { contextMenuBgColor: pickColor('contextMenuBgColor') } : {}),
      ...(pickColor('contextMenuTextColor') ? { contextMenuTextColor: pickColor('contextMenuTextColor') } : {}),
      ...(pickColor('contextMenuTitleColor') ? { contextMenuTitleColor: pickColor('contextMenuTitleColor') } : {}),
      ...(pickColor('contextMenuBorderColor') ? { contextMenuBorderColor: pickColor('contextMenuBorderColor') } : {}),
      ...(pickColor('contextMenuHoverBgColor') ? { contextMenuHoverBgColor: pickColor('contextMenuHoverBgColor') } : {}),
      ...(pickColor('contextMenuDangerColor') ? { contextMenuDangerColor: pickColor('contextMenuDangerColor') } : {}),
      ...(pickColor('userMenuBgColor') ? { userMenuBgColor: pickColor('userMenuBgColor') } : {}),
      ...(pickColor('userMenuTextColor') ? { userMenuTextColor: pickColor('userMenuTextColor') } : {}),
      ...(pickColor('userMenuTitleColor') ? { userMenuTitleColor: pickColor('userMenuTitleColor') } : {}),
      ...(pickColor('userMenuBorderColor') ? { userMenuBorderColor: pickColor('userMenuBorderColor') } : {}),
      ...(pickColor('userMenuHoverBgColor') ? { userMenuHoverBgColor: pickColor('userMenuHoverBgColor') } : {}),
      ...(pickColor('userMenuDangerColor') ? { userMenuDangerColor: pickColor('userMenuDangerColor') } : {}),
    },
    theme: envelope.theme,
  };
}

/**
 * Resuelve la paleta completa del `Sidebar` y sus 3 `MenuPopover` internos
 * (`FilterPopover`, `ItemContextMenu`, `UserFooter`) a partir de `theme`
 * (`common/theme/colors.js`) + overrides explícitos por props o JSON.
 */
export function resolveSidebarTheme({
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
} = {}) {
  const base =
    theme === THEME_MODES.DARK || theme === THEME_MODES.LIGHT
      ? getThemeColors(theme)
      : null;

  const resolvedBg = bgColor ?? base?.surface;
  const resolvedText = textColor ?? base?.text;
  const resolvedMuted = mutedTextColor ?? base?.textMuted;
  const resolvedIcon = iconColor ?? resolvedMuted;
  const resolvedBorder = borderColor ?? base?.border;
  const resolvedHoverBg = hoverBgColor ?? base?.surfaceHover;
  const resolvedActiveBg = activeBgColor ?? base?.accentSoft;
  const resolvedActiveText = activeTextColor ?? base?.accentText;
  const resolvedGroupTitle = groupTitleColor ?? resolvedMuted;
  const resolvedDanger = dangerColor ?? base?.danger ?? '#dc2626';
  const resolvedAvatarBg = avatarBgColor ?? base?.accent;
  const resolvedAvatarText = avatarTextColor ?? '#ffffff';

  const sharedPopoverBg = resolvedBg ?? '#ffffff';
  const sharedPopoverText = resolvedText ?? '#0f172a';
  const sharedPopoverTitle = resolvedMuted ?? '#64748b';
  const sharedPopoverBorder = resolvedBorder ?? '#e2e8f0';
  const sharedPopoverHoverBg = resolvedHoverBg ?? '#f1f5f9';
  const sharedPopoverActiveBg = resolvedActiveBg ?? '#eff6ff';
  const sharedPopoverActiveText = resolvedActiveText ?? '#2563eb';

  const resolvedFilterBg = filterPopoverBg ?? sharedPopoverBg;
  const resolvedFilterText = filterPopoverTextColor ?? sharedPopoverText;
  const hasCustomFilterBg = Boolean(filterPopoverBg);
  const resolvedFilterHoverBg =
    filterPopoverHoverBg ??
    (hasCustomFilterBg
      ? `color-mix(in srgb, ${resolvedFilterText} 10%, transparent)`
      : sharedPopoverHoverBg);
  const resolvedFilterActiveBg =
    filterPopoverActiveBg ??
    (hasCustomFilterBg
      ? `color-mix(in srgb, ${resolvedFilterText} 18%, transparent)`
      : sharedPopoverActiveBg);
  const resolvedFilterActiveText =
    filterPopoverActiveTextColor ?? sharedPopoverActiveText;
  const resolvedFilterBorder =
    filterPopoverBorderColor ??
    (hasCustomFilterBg
      ? `color-mix(in srgb, ${resolvedFilterText} 18%, transparent)`
      : sharedPopoverBorder);

  const resolvedContextBg = contextMenuBgColor ?? sharedPopoverBg;
  const resolvedContextText = contextMenuTextColor ?? sharedPopoverText;
  const hasCustomContextBg = Boolean(contextMenuBgColor);

  const resolvedUserBg = userMenuBgColor ?? sharedPopoverBg;
  const resolvedUserText = userMenuTextColor ?? sharedPopoverText;
  const hasCustomUserBg = Boolean(userMenuBgColor);

  const cssVars = {
    ...(resolvedBg ? { '--sidebar-bg': resolvedBg } : {}),
    ...(resolvedText ? { '--sidebar-text': resolvedText } : {}),
    ...(resolvedMuted ? { '--sidebar-text-muted': resolvedMuted } : {}),
    ...(resolvedIcon ? { '--sidebar-icon': resolvedIcon } : {}),
    ...(resolvedBorder
      ? {
          '--sidebar-border': resolvedBorder,
          '--sidebar-border-right': `1px solid ${resolvedBorder}`,
        }
      : {}),
    ...(resolvedHoverBg ? { '--sidebar-hover-bg': resolvedHoverBg } : {}),
    ...(resolvedActiveBg ? { '--sidebar-active-bg': resolvedActiveBg } : {}),
    ...(resolvedActiveText ? { '--sidebar-text-active': resolvedActiveText } : {}),
    ...(resolvedGroupTitle ? { '--sidebar-group-title': resolvedGroupTitle } : {}),
    ...(resolvedAvatarBg ? { '--sidebar-avatar-bg': resolvedAvatarBg } : {}),
    ...(resolvedAvatarText ? { '--sidebar-avatar-text': resolvedAvatarText } : {}),
    ...(pinnedIconColor ? { '--sidebar-pinned-icon': pinnedIconColor } : {}),
    ...(subItemActiveBgColor ? { '--sidebar-subitem-active-bg': subItemActiveBgColor } : {}),
    ...(subItemActiveTextColor ? { '--sidebar-subitem-active-text': subItemActiveTextColor } : {}),
    ...((filterBtnActiveBg ?? base?.accentSoft)
      ? { '--sidebar-filter-btn-active-bg': filterBtnActiveBg ?? base.accentSoft }
      : {}),
    ...((filterBtnActiveColor ?? base?.accentText)
      ? { '--sidebar-filter-btn-active-color': filterBtnActiveColor ?? base.accentText }
      : {}),
    ...(base
      ? {
          '--sidebar-badge-neutral-bg': base.chipBg,
          '--sidebar-badge-neutral-color': base.chipText,
          '--sidebar-badge-info-bg': base.infoBg,
          '--sidebar-badge-info-color': base.info,
          '--sidebar-badge-success-bg': base.successBg,
          '--sidebar-badge-success-color': base.success,
          '--sidebar-badge-warning-bg': base.warningBg,
          '--sidebar-badge-warning-color': base.warning,
          '--sidebar-badge-danger-bg': base.dangerBg,
          '--sidebar-badge-danger-color': base.danger,
        }
      : {}),
  };

  return {
    cssVars,
    dangerColor: resolvedDanger,
    filterPopover: {
      bg: resolvedFilterBg,
      text: resolvedFilterText,
      title: filterPopoverTitleColor ?? sharedPopoverTitle,
      border: resolvedFilterBorder,
      hoverBg: resolvedFilterHoverBg,
      activeBg: resolvedFilterActiveBg,
      activeText: resolvedFilterActiveText,
      checkColor: filterPopoverCheckColor ?? resolvedFilterActiveText,
    },
    contextMenu: {
      bg: resolvedContextBg,
      text: resolvedContextText,
      title: contextMenuTitleColor ?? sharedPopoverTitle,
      border:
        contextMenuBorderColor ??
        (hasCustomContextBg
          ? `color-mix(in srgb, ${resolvedContextText} 18%, transparent)`
          : sharedPopoverBorder),
      hoverBg:
        contextMenuHoverBgColor ??
        (hasCustomContextBg
          ? `color-mix(in srgb, ${resolvedContextText} 10%, transparent)`
          : sharedPopoverHoverBg),
      dangerColor: contextMenuDangerColor ?? resolvedDanger,
    },
    userMenu: {
      bg: resolvedUserBg,
      text: resolvedUserText,
      title: userMenuTitleColor ?? sharedPopoverTitle,
      border:
        userMenuBorderColor ??
        (hasCustomUserBg
          ? `color-mix(in srgb, ${resolvedUserText} 18%, transparent)`
          : sharedPopoverBorder),
      hoverBg:
        userMenuHoverBgColor ??
        (hasCustomUserBg
          ? `color-mix(in srgb, ${resolvedUserText} 10%, transparent)`
          : sharedPopoverHoverBg),
      activeText: sharedPopoverActiveText,
      dangerColor: userMenuDangerColor ?? resolvedDanger,
    },
  };
}

/**
 * Filtra los grupos de menú y sus elementos basándose en un término de búsqueda.
 */
export function filterMenuGroups(groups, query) {
  if (!groups || !Array.isArray(groups)) return [];
  if (!query) return groups;

  const lowercaseQuery = query.toLowerCase();

  return groups
    .map((group) => {
      const filteredItems = (group.items || []).filter((item) => {
        const matchesLabel = item.label?.toLowerCase().includes(lowercaseQuery);
        const matchesSubItems = item.subItems?.some((sub) =>
          sub.label?.toLowerCase().includes(lowercaseQuery)
        );
        return matchesLabel || matchesSubItems;
      });

      return {
        ...group,
        items: filteredItems,
      };
    })
    .filter((group) => group.items.length > 0);
}

/**
 * Invierte el estado de colapso del sidebar y lo persiste en localStorage.
 * Usado tanto por el botón de toggle como por el atajo de teclado.
 */
export function toggleSidebarCollapsed(prevCollapsed) {
  const next = !prevCollapsed;
  localStorage.setItem('sidebar_collapsed', String(next));
  return next;
}

/**
 * Retorna la inicial (mayúscula) de un texto, usada para generar avatares.
 */
export function getInitial(value) {
  if (!value) return '?';
  const trimmed = String(value).trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}

/**
 * Busca, dentro de los subItems de todos los items de todos los grupos, el id
 * del item padre cuyo subItem coincide con activeId. Se usa para auto-expandir
 * ese grupo de subopciones cuando la sección activa inicial es una subopción.
 */
export function findParentIdForActiveItem(groups, activeId) {
  if (!groups || !activeId) return null;
  for (const group of groups) {
    for (const item of group.items || []) {
      if (item.subItems?.some((sub) => sub.id === activeId)) {
        return item.id;
      }
    }
  }
  return null;
}

/**
 * Retorna la clase CSS correspondiente al tipo o tono de badge de la opción del menú.
 */
export function getBadgeClass(styles, badgeType, badgeTone) {
  if (!styles) return '';

  if (badgeTone) {
    switch (badgeTone) {
      case SIDEBAR_BADGE_TONES.INFO:
        return styles.badgeToneInfo || styles.badgeGet || '';
      case SIDEBAR_BADGE_TONES.SUCCESS:
        return styles.badgeToneSuccess || styles.badgePost || '';
      case SIDEBAR_BADGE_TONES.WARNING:
        return styles.badgeToneWarning || styles.badgePut || '';
      case SIDEBAR_BADGE_TONES.DANGER:
        return styles.badgeToneDanger || styles.badgeDelete || '';
      case SIDEBAR_BADGE_TONES.NEUTRAL:
      default:
        return styles.badgeToneNeutral || styles.badgeInfo || '';
    }
  }

  if (!badgeType) return '';

  switch (badgeType) {
    case 'post':
      return styles.badgePost;
    case 'get':
      return styles.badgeGet;
    case 'put':
      return styles.badgePut;
    case 'delete':
      return styles.badgeDelete;
    case 'info':
    default:
      return styles.badgeInfo;
  }
}
