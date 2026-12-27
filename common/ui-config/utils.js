import {
  ALLOWED_BUTTON_VARIANTS,
  ALLOWED_CALLOUT_VARIANTS,
  ALLOWED_CHIP_VARIANTS,
  ALLOWED_SIZES,
  ALLOWED_TEXT_VARIANTS,
  MAX_UI_COLOR_LENGTH,
  SAFE_UI_COLOR_PATTERN,
  SAFE_UI_URL_PATTERN,
  UI_ACTION_TYPES,
  UI_BLOCK_TYPES,
} from './constants';

export function sanitizeUiColor(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > MAX_UI_COLOR_LENGTH) return undefined;
  if (/[;{}<>]|url\s*\(|expression\s*\(/i.test(trimmed)) return undefined;
  return SAFE_UI_COLOR_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function sanitizeUiUrl(value) {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return SAFE_UI_URL_PATTERN.test(trimmed) ? trimmed : undefined;
}

export function sanitizeColorMap(colors) {
  if (!colors || typeof colors !== 'object') return {};
  const result = {};
  Object.entries(colors).forEach(([key, val]) => {
    const safe = sanitizeUiColor(val);
    if (safe !== undefined) result[key] = safe;
  });
  return result;
}

function pickAllowed(value, allowedSet, fallback) {
  if (typeof value === 'string' && allowedSet.has(value)) return value;
  return fallback;
}

export function isPlainObject(value) {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isReactNodeValue(value) {
  return Boolean(value && typeof value === 'object' && value.$$typeof);
}

// Normaliza uno o múltiples badges desde string, objeto JSON de API, array o nodo JSX.
export function normalizeBadgeItems(badge, badges) {
  const rawList = [];
  if (Array.isArray(badges)) {
    rawList.push(...badges);
  }
  if (Array.isArray(badge)) {
    rawList.push(...badge);
  } else if (badge !== undefined && badge !== null && badge !== '') {
    rawList.push(badge);
  }

  return rawList
    .map((entry, index) => {
      if (entry === undefined || entry === null || entry === '') return null;
      if (isReactNodeValue(entry)) {
        return { key: `badge-node-${index}`, node: entry };
      }
      if (typeof entry === 'string' || typeof entry === 'number') {
        return {
          key: `badge-${index}-${String(entry)}`,
          label: String(entry),
          variant: 'soft',
          size: 'small',
          radius: '999px',
        };
      }
      if (!isPlainObject(entry) || entry.hidden) return null;
      const label = entry.label ?? entry.text ?? entry.title;
      if (label === undefined || label === null || label === '') return null;
      return {
        key: String(entry.id ?? `badge-${index}-${label}`),
        id: entry.id,
        label: String(label),
        icon: entry.icon,
        endIcon: entry.endIcon,
        variant: pickAllowed(entry.variant, ALLOWED_CHIP_VARIANTS, 'soft'),
        size: pickAllowed(entry.size, ALLOWED_SIZES, 'small'),
        radius: entry.radius ?? '999px',
        tooltip: typeof entry.tooltip === 'string' ? entry.tooltip : undefined,
        bgColor: sanitizeUiColor(entry.bgColor),
        textColor: sanitizeUiColor(entry.textColor),
        borderColor: sanitizeUiColor(entry.borderColor),
        iconColor: sanitizeUiColor(entry.iconColor),
        accentColor: sanitizeUiColor(entry.accentColor),
        action: typeof entry.action === 'string' ? entry.action : undefined,
        payload: entry.payload,
      };
    })
    .filter(Boolean);
}

// Normaliza botones/acciones declarativas provenientes de JSON (headerActions, footer actions, etc.).
export function normalizeActionItems(actions) {
  if (!Array.isArray(actions) || actions.length === 0) return [];
  return actions
    .map((item, index) => {
      if (!isPlainObject(item) || item.hidden) return null;
      const type =
        item.type === UI_ACTION_TYPES.COPY ? UI_ACTION_TYPES.COPY : UI_ACTION_TYPES.BUTTON;
      const label = item.label ?? item.text ?? item.title ?? '';
      return {
        key: String(item.id ?? item.action ?? `action-${index}`),
        id: item.id ?? item.action ?? `action-${index}`,
        type,
        label: String(label),
        copiedLabel: typeof item.copiedLabel === 'string' ? item.copiedLabel : undefined,
        copyText: typeof item.copyText === 'string'
          ? item.copyText
          : (type === UI_ACTION_TYPES.COPY && typeof item.value === 'string'
              ? item.value
              : (type === UI_ACTION_TYPES.COPY && typeof item.content === 'string' ? item.content : undefined)),
        action: typeof item.action === 'string' ? item.action : undefined,
        variant: pickAllowed(item.variant, ALLOWED_BUTTON_VARIANTS, 'outline'),
        size: pickAllowed(item.size, ALLOWED_SIZES, 'small'),
        icon: item.icon,
        color: sanitizeUiColor(item.color),
        bgColor: sanitizeUiColor(item.bgColor),
        textColor: sanitizeUiColor(item.textColor),
        borderColor: sanitizeUiColor(item.borderColor),
        iconColor: sanitizeUiColor(item.iconColor),
        copiedBgColor: sanitizeUiColor(item.copiedBgColor),
        copiedTextColor: sanitizeUiColor(item.copiedTextColor),
        copiedBorderColor: sanitizeUiColor(item.copiedBorderColor),
        tooltip: typeof item.tooltip === 'string' ? item.tooltip : undefined,
        shortcut: typeof item.shortcut === 'string' ? item.shortcut : undefined,
        showShortcut: Boolean(item.showShortcut),
        disabled: Boolean(item.disabled),
        loading: Boolean(item.loading),
        closeOnClick: Boolean(item.closeOnClick),
        href: sanitizeUiUrl(item.href ?? item.url),
        target: item.target === '_self' ? '_self' : '_blank',
        payload: item.payload,
        onClick: typeof item.onClick === 'function' ? item.onClick : undefined,
        style: isPlainObject(item.style) ? item.style : undefined,
      };
    })
    .filter(Boolean);
}

// Normaliza bloques de contenido declarativos (`blocks`) para construir cuerpos desde JSON/API.
export function normalizeContentBlocks(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) return [];
  return blocks
    .map((block, index) => {
      if (!isPlainObject(block) || block.hidden) return null;
      const type = String(block.type || UI_BLOCK_TYPES.TEXT).toLowerCase();
      const key = String(block.id ?? `block-${index}-${type}`);

      if (type === UI_BLOCK_TYPES.DIVIDER) {
        return { key, type: UI_BLOCK_TYPES.DIVIDER, color: sanitizeUiColor(block.color) };
      }
      if (type === UI_BLOCK_TYPES.MARKDOWN) {
        return {
          key,
          type: UI_BLOCK_TYPES.MARKDOWN,
          content: String(block.content ?? block.markdown ?? block.text ?? ''),
        };
      }
      if (type === UI_BLOCK_TYPES.SCHEMA) {
        return {
          key,
          type: UI_BLOCK_TYPES.SCHEMA,
          schema: isPlainObject(block.schema) ? block.schema : undefined,
          formData: isPlainObject(block.formData) ? block.formData : undefined,
          editable: block.editable,
        };
      }
      if (type === UI_BLOCK_TYPES.CALLOUT) {
        return {
          key,
          type: UI_BLOCK_TYPES.CALLOUT,
          variant: pickAllowed(block.variant, ALLOWED_CALLOUT_VARIANTS, 'info'),
          title: block.title ? String(block.title) : undefined,
          content: String(block.content ?? block.text ?? ''),
          bgColor: sanitizeUiColor(block.bgColor),
          textColor: sanitizeUiColor(block.textColor),
          borderColor: sanitizeUiColor(block.borderColor),
          iconColor: sanitizeUiColor(block.iconColor),
        };
      }
      if (type === UI_BLOCK_TYPES.CHIPS) {
        return {
          key,
          type: UI_BLOCK_TYPES.CHIPS,
          items: normalizeBadgeItems(undefined, block.items ?? block.chips ?? []),
        };
      }
      if (type === UI_BLOCK_TYPES.ACTIONS) {
        return {
          key,
          type: UI_BLOCK_TYPES.ACTIONS,
          items: normalizeActionItems(block.items ?? block.actions ?? []),
        };
      }

      return {
        key,
        type: UI_BLOCK_TYPES.TEXT,
        text: String(block.text ?? block.content ?? ''),
        variant: pickAllowed(block.variant, ALLOWED_TEXT_VARIANTS, 'body'),
        color: sanitizeUiColor(block.color),
        align: block.align,
        markdown: Boolean(block.markdown),
      };
    })
    .filter(Boolean);
}

// Extrae y unifica la configuración de UI desde `uiConfig`, `config`, o desde un JSON Schema
// enriquecido (`x-ui` / `ui` / claves raíz como `header`, `footer`, `colors`, `behavior`, `layout`).
export function extractUiConfigEnvelope(rawConfig, rawSchema) {
  const schemaUiMeta = isPlainObject(rawSchema)
    ? {
        ...(isPlainObject(rawSchema.ui) ? rawSchema.ui : {}),
        ...(isPlainObject(rawSchema['x-ui']) ? rawSchema['x-ui'] : {}),
      }
    : {};

  const configObj = isPlainObject(rawConfig) ? rawConfig : {};
  const configUiMeta = {
    ...(isPlainObject(configObj.ui) ? configObj.ui : {}),
    ...(isPlainObject(configObj['x-ui']) ? configObj['x-ui'] : {}),
  };

  // Si se pasa un JSON Schema directamente en `uiConfig`/`config` (con `properties`),
  // también se extrae como `schema` para renderizar sus campos sin duplicar el objeto.
  const embeddedSchema =
    isPlainObject(configObj.schema)
      ? configObj.schema
      : isPlainObject(configObj.content?.schema)
        ? configObj.content.schema
        : isPlainObject(configObj.properties)
          ? configObj
          : undefined;

  const merged = {
    ...schemaUiMeta,
    ...configObj,
    ...configUiMeta,
  };

  const header = isPlainObject(merged.header) ? merged.header : {};
  const footer = isPlainObject(merged.footer) ? merged.footer : {};
  const layout = isPlainObject(merged.layout) ? merged.layout : {};
  const behavior = isPlainObject(merged.behavior) ? merged.behavior : {};
  const content = isPlainObject(merged.content) ? merged.content : {};
  const trigger = isPlainObject(merged.trigger) ? merged.trigger : {};

  const colors = sanitizeColorMap({
    ...(isPlainObject(merged.colors) ? merged.colors : {}),
    ...(header.titleColor ? { textColor: header.titleColor } : {}),
    ...(header.descriptionColor ? { mutedTextColor: header.descriptionColor } : {}),
    ...(header.iconColor ? { iconColor: header.iconColor } : {}),
    ...(header.bgColor ? { headerBgColor: header.bgColor } : {}),
    ...(footer.bgColor ? { footerBgColor: footer.bgColor } : {}),
    ...(trigger.bgColor ? { triggerBgColor: trigger.bgColor } : {}),
    ...(trigger.textColor ? { triggerTextColor: trigger.textColor } : {}),
    ...(trigger.borderColor ? { triggerBorderColor: trigger.borderColor } : {}),
    ...(merged.bgColor ? { bgColor: merged.bgColor } : {}),
    ...(merged.headerBgColor ? { headerBgColor: merged.headerBgColor } : {}),
    ...(merged.subHeaderBgColor ? { subHeaderBgColor: merged.subHeaderBgColor } : {}),
    ...(merged.bodyBgColor ? { bodyBgColor: merged.bodyBgColor } : {}),
    ...(merged.footerBgColor ? { footerBgColor: merged.footerBgColor } : {}),
    ...(merged.textColor ? { textColor: merged.textColor } : {}),
    ...(merged.mutedTextColor ? { mutedTextColor: merged.mutedTextColor } : {}),
    ...(merged.borderColor ? { borderColor: merged.borderColor } : {}),
    ...(merged.borderStrongColor ? { borderStrongColor: merged.borderStrongColor } : {}),
    ...(merged.accentColor ? { accentColor: merged.accentColor } : {}),
    ...(merged.iconColor ? { iconColor: merged.iconColor } : {}),
    ...(merged.badgeBgColor ? { badgeBgColor: merged.badgeBgColor } : {}),
    ...(merged.badgeTextColor ? { badgeTextColor: merged.badgeTextColor } : {}),
    ...(merged.badgeBorderColor ? { badgeBorderColor: merged.badgeBorderColor } : {}),
    ...(merged.overlayColor ? { overlayColor: merged.overlayColor } : {}),
    ...(merged.confirmButtonColor ? { confirmButtonColor: merged.confirmButtonColor } : {}),
    ...(merged.confirmButtonTextColor ? { confirmButtonTextColor: merged.confirmButtonTextColor } : {}),
    ...(merged.cancelButtonBgColor ? { cancelButtonBgColor: merged.cancelButtonBgColor } : {}),
    ...(merged.cancelButtonTextColor ? { cancelButtonTextColor: merged.cancelButtonTextColor } : {}),
    ...(merged.cancelButtonBorderColor ? { cancelButtonBorderColor: merged.cancelButtonBorderColor } : {}),
    ...(merged.closeButtonColor ? { closeButtonColor: merged.closeButtonColor } : {}),
    ...(merged.closeButtonBgColor ? { closeButtonBgColor: merged.closeButtonBgColor } : {}),
    ...(merged.closeButtonBorderColor ? { closeButtonBorderColor: merged.closeButtonBorderColor } : {}),
    ...(merged.persistentMessageBgColor ? { persistentMessageBgColor: merged.persistentMessageBgColor } : {}),
    ...(merged.persistentMessageTextColor ? { persistentMessageTextColor: merged.persistentMessageTextColor } : {}),
    ...(merged.persistentMessageBorderColor ? { persistentMessageBorderColor: merged.persistentMessageBorderColor } : {}),
  });

  return {
    title: header.title ?? merged.title,
    titleVariant: pickAllowed(header.titleVariant ?? merged.titleVariant, ALLOWED_TEXT_VARIANTS, 'h3'),
    description: header.description ?? merged.description,
    icon: header.icon ?? merged.icon,
    iconSize: typeof (header.iconSize ?? merged.iconSize) === 'number'
      ? (header.iconSize ?? merged.iconSize)
      : undefined,
    badge: header.badge ?? merged.badge,
    badges: header.badges ?? merged.badges,
    showHeader: header.show ?? merged.showHeader,
    showCloseButton: header.showCloseButton ?? merged.showCloseButton,
    closeAriaLabel: header.closeAriaLabel ?? merged.closeAriaLabel,
    headerActions: header.actions ?? merged.headerActions,
    buttonLabel: trigger.label ?? trigger.buttonLabel ?? merged.buttonLabel,
    triggerIcon: trigger.icon ?? merged.triggerIcon,
    theme: merged.theme,
    size: layout.size ?? merged.size,
    width: layout.width ?? merged.width,
    maxWidth: layout.maxWidth ?? merged.maxWidth,
    maxHeight: layout.maxHeight ?? merged.maxHeight,
    minWidth: layout.minWidth ?? merged.minWidth,
    minHeight: layout.minHeight ?? merged.minHeight,
    scrollable: layout.scrollable ?? merged.scrollable,
    horizontalScroll: layout.horizontalScroll ?? merged.horizontalScroll,
    bodyFlush: layout.bodyFlush ?? merged.bodyFlush,
    draggable: behavior.draggable ?? merged.draggable,
    resizable: behavior.resizable ?? merged.resizable,
    backdrop: behavior.backdrop ?? merged.backdrop,
    closeShortcut: behavior.closeShortcut ?? merged.closeShortcut,
    closeOnOverlayClick: behavior.closeOnOverlayClick ?? merged.closeOnOverlayClick,
    closeOnEscape: behavior.closeOnEscape ?? merged.closeOnEscape,
    persistent: behavior.persistent ?? merged.persistent,
    persistentMessage:
      behavior.persistentMessage ??
      behavior.blockedCloseMessage ??
      merged.persistentMessage ??
      merged.blockedCloseMessage,
    persistentMessageDuration:
      behavior.persistentMessageDuration ?? merged.persistentMessageDuration,
    persistentMessageIcon:
      behavior.persistentMessageIcon ?? merged.persistentMessageIcon,
    animateSize: behavior.animateSize ?? merged.animateSize,
    markdown: content.markdown ?? merged.markdown,
    schema: embeddedSchema,
    defaultFormData: content.defaultFormData ?? content.formData ?? merged.defaultFormData ?? merged.formData,
    schemaEditable: content.schemaEditable ?? merged.schemaEditable,
    blocks: content.blocks ?? merged.blocks,
    tabs: merged.tabs,
    actions: footer.actions ?? merged.footerActions ?? merged.actions,
    showActions: footer.show ?? footer.showActions ?? merged.showActions,
    showCancelButton: footer.showCancelButton ?? merged.showCancelButton,
    showConfirmButton: footer.showConfirmButton ?? merged.showConfirmButton,
    cancelText: footer.cancelText ?? merged.cancelText,
    confirmText: footer.confirmText ?? merged.confirmText,
    footerText: footer.text ?? merged.footerText,
    colors,
  };
}
