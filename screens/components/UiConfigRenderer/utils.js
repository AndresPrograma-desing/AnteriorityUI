import {
  isPlainObject,
  sanitizeUiColor,
  sanitizeUiUrl,
} from '../../../common/ui-config/utils';
import {
  BLOCKED_PROP_KEYS,
  DEFAULT_RENDERER_LABELS,
  DEFAULT_UI_CONFIG_SCHEMA_VERSION,
} from './constants';

/**
 * @typedef {Object} UiComponentConfig
 * @property {number} [schemaVersion=1]
 * @property {string} [id]
 * @property {string} component
 * @property {string} [name]
 * @property {string} [description]
 * @property {Object} [props]
 * @property {Object} [uiConfig]
 * @property {Object} [schema]
 * @property {string[]} [lockedFields]
 */

const EVENT_HANDLER_PROP_PATTERN = /^on[A-Z]/;
const COLOR_PROP_PATTERN = /(^color$|Color$|Bg$|Background$)/;
const URL_PROP_PATTERN = /(^href$|^url$|Url$|Href$)/;

function sanitizePrimitiveOrArray(value) {
  if (
    value === null ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
  ) {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeSerializableValue(item)).filter((item) => item !== undefined);
  }
  if (isPlainObject(value)) {
    const clean = {};
    Object.entries(value).forEach(([k, v]) => {
      if (BLOCKED_PROP_KEYS.has(k) || EVENT_HANDLER_PROP_PATTERN.test(k)) return;
      const sanitized = sanitizeSerializableValue(v, k);
      if (sanitized !== undefined) clean[k] = sanitized;
    });
    return clean;
  }
  return undefined;
}

function sanitizeSerializableValue(value, key = '') {
  if (typeof value === 'string') {
    if (COLOR_PROP_PATTERN.test(key)) {
      return sanitizeUiColor(value);
    }
    if (URL_PROP_PATTERN.test(key)) {
      if (value.trim().startsWith('#')) return value.trim();
      return sanitizeUiUrl(value);
    }
    return value;
  }
  return sanitizePrimitiveOrArray(value);
}

/**
 * Filtra y sanitiza `props` serializables provenientes de JSON contra la allowlist
 * del componente (si existe) y bloqueando claves peligrosas o handlers `on*`.
 */
export function sanitizeComponentProps(rawProps, allowedProps) {
  if (!isPlainObject(rawProps)) return {};
  const allowSet =
    Array.isArray(allowedProps) && allowedProps.length > 0 ? new Set(allowedProps) : null;

  const result = {};
  Object.entries(rawProps).forEach(([key, value]) => {
    if (BLOCKED_PROP_KEYS.has(key) || EVENT_HANDLER_PROP_PATTERN.test(key)) return;
    if (allowSet && !allowSet.has(key)) return;
    const clean = sanitizeSerializableValue(value, key);
    if (clean !== undefined) {
      result[key] = clean;
    }
  });
  return result;
}

/**
 * Valida y normaliza un objeto `UiComponentConfig` contra el `registry` permitido.
 */
export function validateUiComponentConfig(rawConfig, registry = {}) {
  const errors = [];

  if (!isPlainObject(rawConfig)) {
    return {
      valid: false,
      errors: [DEFAULT_RENDERER_LABELS.emptyConfig],
      normalized: null,
      entry: null,
    };
  }

  const componentName =
    typeof rawConfig.component === 'string' ? rawConfig.component.trim() : '';

  if (!componentName) {
    errors.push('Falta el campo obligatorio "component" (nombre del componente a renderizar).');
  }

  const entry =
    componentName &&
    !BLOCKED_PROP_KEYS.has(componentName) &&
    Object.prototype.hasOwnProperty.call(registry, componentName)
      ? registry[componentName]
      : null;

  if (componentName && !entry) {
    errors.push(
      `${DEFAULT_RENDERER_LABELS.unsupportedComponent}: "${componentName}".`
    );
  }

  if (rawConfig.props !== undefined && !isPlainObject(rawConfig.props)) {
    errors.push('El campo "props" debe ser un objeto JSON.');
  }
  if (rawConfig.uiConfig !== undefined && !isPlainObject(rawConfig.uiConfig)) {
    errors.push('El campo "uiConfig" debe ser un objeto JSON.');
  }
  if (rawConfig.schema !== undefined && !isPlainObject(rawConfig.schema)) {
    errors.push('El campo "schema" debe ser un objeto JSON.');
  }
  if (rawConfig.lockedFields !== undefined && !Array.isArray(rawConfig.lockedFields)) {
    errors.push('El campo "lockedFields" debe ser un arreglo de strings.');
  }

  const normalized = {
    schemaVersion:
      typeof rawConfig.schemaVersion === 'number'
        ? rawConfig.schemaVersion
        : DEFAULT_UI_CONFIG_SCHEMA_VERSION,
    id: typeof rawConfig.id === 'string' ? rawConfig.id : undefined,
    component: componentName,
    name: typeof rawConfig.name === 'string' ? rawConfig.name : entry?.label || componentName,
    description: typeof rawConfig.description === 'string' ? rawConfig.description : undefined,
    props: isPlainObject(rawConfig.props) ? rawConfig.props : {},
    uiConfig: isPlainObject(rawConfig.uiConfig) ? rawConfig.uiConfig : undefined,
    schema: isPlainObject(rawConfig.schema) ? rawConfig.schema : undefined,
    lockedFields: Array.isArray(rawConfig.lockedFields)
      ? rawConfig.lockedFields.filter((f) => typeof f === 'string')
      : [],
  };

  return {
    valid: errors.length === 0,
    errors,
    normalized,
    entry,
  };
}

/**
 * Combina el JSON normalizado (`props` + `uiConfig` + `schema`), el contexto runtime
 * (`userRoles`, `userPermissions`, `canAccess`), los `handlers` / `onAction` y las
 * `componentProps` pasadas por la app consumidora.
 *
 * Si el componente acepta `uiConfig`/`config` nativamente (`entry.configPropName`),
 * lo pasa directo; si no (`configPropName: null`), mapea automáticamente `uiConfig.theme`,
 * `uiConfig.header`, `uiConfig.colors` y `uiConfig.behavior` hacia sus `allowedProps`
 * sanitizadas para que cualquier componente pueda personalizarse visualmente vía `uiConfig`.
 */
export function buildResolvedComponentProps({
  normalized,
  entry,
  context = {},
  componentProps = {},
  onAction,
  handlers = {},
}) {
  const bridgedUiProps = {};
  if (isPlainObject(normalized?.uiConfig) && !entry?.configPropName) {
    const ui = normalized.uiConfig;
    if (typeof ui.theme === 'string') {
      bridgedUiProps.theme = ui.theme;
    }
    if (isPlainObject(ui.header)) {
      if (typeof ui.header.title === 'string') {
        const titleKey = entry?.uiTitleProp || 'title';
        bridgedUiProps[titleKey] = ui.header.title;
      }
      if (typeof ui.header.description === 'string') {
        bridgedUiProps.description = ui.header.description;
      }
    }
    if (isPlainObject(ui.colors)) {
      Object.assign(bridgedUiProps, ui.colors);
    }
    if (isPlainObject(ui.behavior)) {
      Object.assign(bridgedUiProps, ui.behavior);
    }
  }

  const safeBridgedUiProps = sanitizeComponentProps(bridgedUiProps, entry?.allowedProps);
  const safeJsonProps = sanitizeComponentProps(normalized?.props, entry?.allowedProps);
  const mergedProps = { ...safeBridgedUiProps, ...safeJsonProps };

  if (normalized?.uiConfig && entry?.configPropName) {
    mergedProps[entry.configPropName] = normalized.uiConfig;
  }

  if (normalized?.schema && entry?.schemaPropName) {
    mergedProps[entry.schemaPropName] = normalized.schema;
  }

  if (entry?.supportsContext && isPlainObject(context)) {
    if (Array.isArray(context.userRoles)) mergedProps.userRoles = context.userRoles;
    if (Array.isArray(context.userPermissions)) mergedProps.userPermissions = context.userPermissions;
    if (typeof context.canAccess === 'function') mergedProps.canAccess = context.canAccess;
  }

  const hasActionHandler =
    typeof onAction === 'function' || (isPlainObject(handlers) && Object.keys(handlers).length > 0);

  if (hasActionHandler) {
    mergedProps.onAction = (actionId, ctx) => {
      if (
        isPlainObject(handlers) &&
        typeof actionId === 'string' &&
        typeof handlers[actionId] === 'function'
      ) {
        handlers[actionId](ctx);
      }
      onAction?.(actionId, ctx);
    };
  }

  // Las props runtime pasadas por el consumidor siempre tienen prioridad (estado controlado, callbacks)
  return {
    ...mergedProps,
    ...(isPlainObject(componentProps) ? componentProps : {}),
  };
}
