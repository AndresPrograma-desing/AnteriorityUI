import { ERROR_MESSAGES } from './constants';

// Traduce los errores de ajv (en inglés, técnicos) a mensajes legibles para el usuario.
// Los textos viven en ERROR_MESSAGES (constants.js) y se pueden pisar por prop `errorMessages`.
// El mensaje puede ser un string o una función (params) => string.
export function localizeError(error, messages = ERROR_MESSAGES) {
  const params = error.params || {};
  const key = error.name === 'format' ? `format:${params.format}` : error.name;
  const entry = messages[key] ?? messages[error.name];
  if (!entry) return error;
  const message = typeof entry === 'function' ? entry(params) : entry;
  return { ...error, message };
}

// Arma el transformErrors de rjsf: primero traduce, después aplica el del consumidor (si hay).
export function buildTransformErrors(errorMessages, custom) {
  const messages = { ...ERROR_MESSAGES, ...errorMessages };
  return (errors, uiSchema) => {
    const localized = errors.map((e) => localizeError(e, messages));
    return custom ? custom(localized, uiSchema) : localized;
  };
}

// Props de restricción numérica derivadas del JSON Schema para el Input numérico:
// minimum/maximum → min/max (si min >= 0 el Input bloquea el signo "-" al tipear),
// multipleOf → step, type 'integer' → sin decimales.
export function numericPropsFromSchema(schema = {}) {
  const min = schema.minimum ?? (schema.exclusiveMinimum !== undefined ? schema.exclusiveMinimum : undefined);
  const max = schema.maximum ?? (schema.exclusiveMaximum !== undefined ? schema.exclusiveMaximum : undefined);
  return {
    min,
    max,
    step: schema.multipleOf ?? 1,
    allowDecimal: schema.type !== 'integer',
  };
}

// Normaliza opciones enriquecidas (label, value, icon, color, tooltip, disabled) combinando
// `options.enumOptions` de rjsf, `schema.oneOf`/`anyOf`/`items.oneOf`, `options.options` y `options.optionMeta`.
export function resolveWidgetEnumOptions(schema = {}, options = {}) {
  const source = schema?.type === 'array' && schema?.items && typeof schema.items === 'object'
    ? schema.items
    : schema;

  const unionList = Array.isArray(source?.oneOf)
    ? source.oneOf
    : Array.isArray(source?.anyOf)
      ? source.anyOf
      : [];
  const unionByVal = new Map();
  unionList.forEach((entry) => {
    if (entry && typeof entry === 'object') {
      const val = entry.const ?? entry.value;
      if (val !== undefined) unionByVal.set(val, entry);
    }
  });

  const explicitList = Array.isArray(options?.options)
    ? options.options
    : Array.isArray(options?.items)
      ? options.items
      : null;

  const metaMap = options?.optionMeta && typeof options.optionMeta === 'object'
    ? options.optionMeta
    : {};

  if (explicitList && explicitList.length > 0) {
    return explicitList.map((item) => {
      if (typeof item !== 'object' || item === null) {
        return { value: item, label: String(item) };
      }
      const val = item.value ?? item.const ?? item.id ?? '';
      const extra = metaMap[val] || {};
      return {
        value: val,
        label: item.label ?? item.title ?? String(val),
        icon: item.icon ?? extra.icon,
        endIcon: item.endIcon ?? extra.endIcon,
        color: item.color ?? extra.color,
        bgColor: item.bgColor ?? extra.bgColor,
        textColor: item.textColor ?? extra.textColor,
        borderColor: item.borderColor ?? extra.borderColor,
        tooltip: item.tooltip ?? extra.tooltip,
        disabled: Boolean(item.disabled ?? extra.disabled),
        isAll: Boolean(item.isAll ?? extra.isAll),
      };
    });
  }

  const baseEnum = Array.isArray(options?.enumOptions) ? options.enumOptions : [];
  if (baseEnum.length > 0) {
    return baseEnum.map((opt) => {
      const u = unionByVal.get(opt.value) || {};
      const uUi = u['x-ui'] || u.ui || {};
      const extra = metaMap[opt.value] || {};
      return {
        value: opt.value,
        label: opt.label ?? u.title ?? String(opt.value),
        icon: extra.icon ?? u.icon ?? uUi.icon,
        endIcon: extra.endIcon ?? u.endIcon ?? uUi.endIcon,
        color: extra.color ?? u.color ?? uUi.color,
        bgColor: extra.bgColor ?? u.bgColor ?? uUi.bgColor,
        textColor: extra.textColor ?? u.textColor ?? uUi.textColor,
        borderColor: extra.borderColor ?? u.borderColor ?? uUi.borderColor,
        tooltip: extra.tooltip ?? u.tooltip ?? uUi.tooltip,
        disabled: Boolean(extra.disabled ?? u.disabled),
        isAll: Boolean(extra.isAll ?? u.isAll ?? uUi.isAll),
      };
    });
  }

  if (unionList.length > 0) {
    return unionList.map((u) => {
      const val = u?.const ?? u?.value ?? '';
      const uUi = u?.['x-ui'] || u?.ui || {};
      const extra = metaMap[val] || {};
      return {
        value: val,
        label: u?.title ?? u?.label ?? String(val),
        icon: extra.icon ?? u?.icon ?? uUi.icon,
        endIcon: extra.endIcon ?? u?.endIcon ?? uUi.endIcon,
        color: extra.color ?? u?.color ?? uUi.color,
        bgColor: extra.bgColor ?? u?.bgColor ?? uUi.bgColor,
        textColor: extra.textColor ?? u?.textColor ?? uUi.textColor,
        borderColor: extra.borderColor ?? u?.borderColor ?? uUi.borderColor,
        tooltip: extra.tooltip ?? u?.tooltip ?? uUi.tooltip,
        disabled: Boolean(extra.disabled ?? u?.disabled),
        isAll: Boolean(extra.isAll ?? u?.isAll ?? uUi.isAll),
      };
    });
  }

  if (Array.isArray(source?.enum)) {
    const names = Array.isArray(source?.enumNames) ? source.enumNames : [];
    return source.enum.map((val, idx) => {
      const extra = metaMap[val] || {};
      return {
        value: val,
        label: extra.label ?? names[idx] ?? String(val),
        icon: extra.icon,
        endIcon: extra.endIcon,
        color: extra.color,
        bgColor: extra.bgColor,
        textColor: extra.textColor,
        borderColor: extra.borderColor,
        tooltip: extra.tooltip,
        disabled: Boolean(extra.disabled),
        isAll: Boolean(extra.isAll),
      };
    });
  }

  return [];
}

export function readFileToDataURL(file) {
  return new Promise((resolve) => {
    if (!file || typeof FileReader === 'undefined') {
      resolve(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : null);
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

export function isImageDataOrUrl(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (/^data:image\//i.test(trimmed)) return true;
  if (/^blob:/i.test(trimmed)) return true;
  if (/^(javascript|vbscript|data):/i.test(trimmed)) return false;
  return /\.(png|jpe?g|gif|webp|avif|svg)(?:[?#].*)?$/i.test(trimmed);
}

// Normaliza el nombre de componente pasado por string (ej. 'FileDropZone', 'filedropzone',
// 'file-drop-zone', 'PasteImageField') para resolver el componente de subida de imágenes/archivos.
export function normalizeComponentAlias(rawName) {
  if (typeof rawName !== 'string') return '';
  return rawName.trim().toLowerCase().replace(/[-_\s]/g, '');
}
