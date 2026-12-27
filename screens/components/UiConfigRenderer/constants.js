export const DEFAULT_UI_CONFIG_SCHEMA_VERSION = 1;

export const BLOCKED_PROP_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  // security-ok: lista negra de props peligrosas bloqueadas al sanitizar JSON
  'dangerouslySetInnerHTML',
  'innerHTML',
  'outerHTML',
  'srcDoc',
  'ref',
  'key',
]);

export const DEFAULT_RENDERER_LABELS = {
  invalidConfigTitle: 'Configuración JSON inválida',
  unsupportedComponent: 'Componente no registrado en el catálogo permitido',
  loadErrorTitle: 'No se pudo cargar la configuración',
  renderErrorTitle: 'Error al renderizar el componente',
  emptyConfig: 'No hay configuración JSON para renderizar.',
};
