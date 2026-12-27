import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import { isPlainObject, sanitizeUiColor } from '../../../common/ui-config/utils';
import { DEFAULT_UI_CONFIG_SCHEMA_VERSION } from '../UiConfigRenderer/constants';
import { validateUiComponentConfig } from '../UiConfigRenderer/utils';
import {
  BLOCKED_PATH_SEGMENTS,
  DEFAULT_EDITOR_THEME,
} from './constants';

/**
 * Clona profundamente un valor serializable JSON de forma segura.
 */
export function cloneJsonSafe(value) {
  if (value === null || value === undefined) return value;
  try {
    return JSON.parse(JSON.stringify(value));
  } catch {
    return value;
  }
}

/**
 * Normaliza la entrada del editor (objeto único, catálogo `{ schemaVersion, components }`
 * o arreglo `UiComponentConfig[]`) a una estructura interna uniforme.
 */
export function normalizeEditorInput(value, registry = {}) {
  if (Array.isArray(value)) {
    const items = value
      .filter((item) => isPlainObject(item))
      .map((item, idx) => ensureItemShape(item, idx));
    return {
      mode: 'array',
      items,
      envelope: null,
    };
  }

  if (isPlainObject(value) && Array.isArray(value.components)) {
    const { components, ...restEnvelope } = value;
    const items = components
      .filter((item) => isPlainObject(item))
      .map((item, idx) => ensureItemShape(item, idx));
    return {
      mode: 'catalog',
      items,
      envelope: {
        schemaVersion:
          typeof restEnvelope.schemaVersion === 'number'
            ? restEnvelope.schemaVersion
            : DEFAULT_UI_CONFIG_SCHEMA_VERSION,
        ...restEnvelope,
      },
    };
  }

  if (isPlainObject(value) && typeof value.component === 'string') {
    return {
      mode: 'single',
      items: [ensureItemShape(value, 0)],
      envelope: null,
    };
  }

  const firstKey = Object.keys(registry)[0];
  const fallbackItem = firstKey && registry[firstKey]?.defaultConfig
    ? ensureItemShape(cloneJsonSafe(registry[firstKey].defaultConfig), 0)
    : null;

  return {
    mode: 'single',
    items: fallbackItem ? [fallbackItem] : [],
    envelope: null,
  };
}

function ensureItemShape(item, index) {
  const cloned = cloneJsonSafe(item);
  const componentName = typeof cloned.component === 'string' ? cloned.component : 'Component';
  return {
    schemaVersion:
      typeof cloned.schemaVersion === 'number'
        ? cloned.schemaVersion
        : DEFAULT_UI_CONFIG_SCHEMA_VERSION,
    id: typeof cloned.id === 'string' && cloned.id.trim()
      ? cloned.id.trim()
      : `${componentName.toLowerCase()}-${index + 1}`,
    ...cloned,
  };
}

/**
 * Reconstruye el formato original (`single`, `catalog` o `array`) al emitir `onChange`/`onSave`.
 */
export function serializeEditorOutput(mode, items, envelope) {
  const safeItems = Array.isArray(items) ? items.map((item) => cloneJsonSafe(item)) : [];
  if (mode === 'single') {
    return safeItems[0] || null;
  }
  if (mode === 'array') {
    return safeItems;
  }
  return {
    schemaVersion: DEFAULT_UI_CONFIG_SCHEMA_VERSION,
    ...(isPlainObject(envelope) ? cloneJsonSafe(envelope) : {}),
    components: safeItems,
  };
}

/**
 * Lee una ruta con notación de puntos (ej. `uiConfig.header.title`) bloqueando
 * segmentos peligrosos (`__proto__`, `constructor`, `prototype`).
 */
export function getValueAtPath(obj, path) {
  if (!isPlainObject(obj) || typeof path !== 'string' || !path.trim()) return undefined;
  const segments = path.split('.').filter(Boolean);
  let cursor = obj;
  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (BLOCKED_PATH_SEGMENTS.has(seg)) return undefined;
    if (!isPlainObject(cursor) || !Object.prototype.hasOwnProperty.call(cursor, seg)) {
      return undefined;
    }
    cursor = cursor[seg];
  }
  return cursor;
}

/**
 * Escribe de manera inmutable en una ruta con notación de puntos, bloqueando
 * contaminación de prototipos. Si `value === undefined` o `''` (cuando `omitEmpty`),
 * limpia la clave objetivo.
 */
export function setValueAtPath(obj, path, value, { omitEmptyString = false } = {}) {
  const base = isPlainObject(obj) ? cloneJsonSafe(obj) : {};
  if (typeof path !== 'string' || !path.trim()) return base;

  const segments = path.split('.').filter(Boolean);
  if (segments.some((seg) => BLOCKED_PATH_SEGMENTS.has(seg))) {
    return base;
  }

  let cursor = base;
  for (let i = 0; i < segments.length - 1; i += 1) {
    const seg = segments[i];
    if (!isPlainObject(cursor[seg])) {
      cursor[seg] = {};
    }
    cursor = cursor[seg];
  }

  const last = segments[segments.length - 1];
  const shouldDelete =
    value === undefined ||
    (omitEmptyString && typeof value === 'string' && value.trim() === '');

  if (shouldDelete) {
    delete cursor[last];
  } else {
    cursor[last] = value;
  }

  return base;
}

/**
 * Extrae los valores actuales del `UiComponentConfig` para alimentar `RenderJsonSchema` editable
 * según los `visualFields` definidos en el registro.
 */
export function extractVisualFormValues(itemConfig, entry) {
  const fields = Array.isArray(entry?.visualFields) ? entry.visualFields : [];
  const formData = {};
  fields.forEach((field) => {
    if (!field?.key || !field?.target) return;
    const val = getValueAtPath(itemConfig, field.target);
    if (val !== undefined) {
      formData[field.key] = val;
    }
  });
  return formData;
}

/**
 * Aplica los cambios del formulario visual de vuelta sobre el `UiComponentConfig`
 * respetando todas las demás claves existentes (secciones, reglas, acciones, etc.).
 */
export function mergeVisualFormValues(itemConfig, formData, entry) {
  const fields = Array.isArray(entry?.visualFields) ? entry.visualFields : [];
  let next = isPlainObject(itemConfig) ? cloneJsonSafe(itemConfig) : {};
  if (!isPlainObject(formData)) return next;

  fields.forEach((field) => {
    if (!field?.key || !field?.target) return;
    if (!Object.prototype.hasOwnProperty.call(formData, field.key)) return;
    const rawVal = formData[field.key];
    const propType = entry?.editorSchema?.properties?.[field.key]?.type;
    const omitEmptyString = propType === 'string';
    next = setValueAtPath(next, field.target, rawVal, { omitEmptyString });
  });

  return next;
}

/**
 * Restaura cualquier ruta listada en `lockedFields` usando su valor de referencia
 * para impedir que el usuario modifique campos bloqueados desde la pestaña Visual o JSON.
 */
export function applyLockedFields(nextConfig, referenceConfig, lockedFields) {
  if (!isPlainObject(nextConfig)) return nextConfig;
  const effectiveLocked = Array.isArray(lockedFields)
    ? lockedFields
    : Array.isArray(referenceConfig?.lockedFields)
      ? referenceConfig.lockedFields
      : [];

  if (effectiveLocked.length === 0) return nextConfig;

  let result = cloneJsonSafe(nextConfig);
  effectiveLocked.forEach((path) => {
    if (typeof path !== 'string' || !path.trim()) return;
    const lockedValue = getValueAtPath(referenceConfig, path);
    result = setValueAtPath(result, path, cloneJsonSafe(lockedValue));
  });

  if (Array.isArray(referenceConfig?.lockedFields)) {
    result.lockedFields = [...referenceConfig.lockedFields];
  }

  return result;
}

/**
 * Construye un `editorSchema` derivado ocultando o deshabilitando campos cuyos
 * `target` coinciden con `lockedFields`.
 */
export function filterVisualSchemaByLockedFields(entry, lockedFields = []) {
  const baseSchema = entry?.editorSchema;
  if (!isPlainObject(baseSchema) || !isPlainObject(baseSchema.properties)) return null;

  const lockedSet = new Set(Array.isArray(lockedFields) ? lockedFields : []);
  if (lockedSet.size === 0) return baseSchema;

  const targetByKey = {};
  (entry?.visualFields || []).forEach((f) => {
    if (f?.key && f?.target) targetByKey[f.key] = f.target;
  });

  const nextProps = {};
  Object.entries(baseSchema.properties).forEach(([key, propSchema]) => {
    const target = targetByKey[key];
    const isLocked =
      target &&
      Array.from(lockedSet).some(
        (lockedPath) => target === lockedPath || target.startsWith(`${lockedPath}.`)
      );
    if (!isLocked) {
      nextProps[key] = propSchema;
    }
  });

  return {
    ...baseSchema,
    properties: nextProps,
  };
}

/**
 * Parsea texto JSON crudo y lo valida contra el contrato `UiComponentConfig` y el `registry`.
 */
export function parseAndValidateJsonDraft(rawText, registry = {}) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return {
      valid: false,
      errors: ['El JSON no puede estar vacío.'],
      parsed: null,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch (err) {
    return {
      valid: false,
      errors: [`Error de sintaxis JSON: ${err?.message || 'formato inválido'}`],
      parsed: null,
    };
  }

  const validation = validateUiComponentConfig(parsed, registry);
  return {
    valid: validation.valid,
    errors: validation.errors,
    parsed: validation.valid ? parsed : null,
  };
}

/**
 * Formatea un objeto como JSON indentado a 2 espacios.
 */
export function formatJsonString(value) {
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return '{}';
  }
}

/**
 * Resuelve la paleta del editor usando `common/theme/colors.js` con overrides seguros.
 */
export function resolveEditorTheme({
  theme = DEFAULT_EDITOR_THEME,
  bgColor,
  headerBgColor,
  panelBgColor,
  previewBgColor,
  textColor,
  mutedTextColor,
  borderColor,
  accentColor,
  codeBgColor,
  codeTextColor,
} = {}) {
  const mode = theme === THEME_MODES.DARK ? THEME_MODES.DARK : THEME_MODES.LIGHT;
  const palette = getThemeColors(mode);

  return {
    mode,
    bgColor: sanitizeUiColor(bgColor) || palette.surface,
    headerBgColor: sanitizeUiColor(headerBgColor) || palette.surfaceSubtle,
    panelBgColor: sanitizeUiColor(panelBgColor) || palette.surface,
    previewBgColor: sanitizeUiColor(previewBgColor) || palette.surfaceSubtle,
    textColor: sanitizeUiColor(textColor) || palette.text,
    mutedTextColor: sanitizeUiColor(mutedTextColor) || palette.textMuted,
    borderColor: sanitizeUiColor(borderColor) || palette.border,
    accentColor: sanitizeUiColor(accentColor) || palette.accent,
    accentSoft: palette.accentSoft,
    accentBorder: palette.accentBorder,
    accentText: palette.accentText,
    inputBgColor: palette.inputBg,
    inputBorderColor: palette.inputBorder,
    inputTextColor: palette.inputText,
    chipBgColor: palette.chipBg,
    chipTextColor: palette.chipText,
    chipBorderColor: palette.chipBorder,
    codeBgColor: sanitizeUiColor(codeBgColor) || palette.codeBg,
    codeTextColor: sanitizeUiColor(codeTextColor) || palette.codeText,
    shadowCard: palette.shadowCard,
  };
}
