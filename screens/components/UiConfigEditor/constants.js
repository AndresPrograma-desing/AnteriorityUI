import { THEME_MODES } from '../../../common/theme/colors';

export const EDITOR_TABS = {
  VISUAL: 'visual',
  JSON: 'json',
};

export const PREVIEW_VIEWPORTS = {
  DESKTOP: 'desktop',
  TABLET: 'tablet',
  MOBILE: 'mobile',
};

export const PREVIEW_VIEWPORT_WIDTHS = {
  [PREVIEW_VIEWPORTS.DESKTOP]: '100%',
  [PREVIEW_VIEWPORTS.TABLET]: '768px',
  [PREVIEW_VIEWPORTS.MOBILE]: '390px',
};

export const DEFAULT_EDITOR_THEME = THEME_MODES.LIGHT;

export const DEFAULT_ROLE_PRESETS = [
  { id: 'admin', label: 'Admin', roles: ['admin'], permissions: ['*'] },
  { id: 'editor', label: 'Editor', roles: ['editor'], permissions: ['read', 'write'] },
  { id: 'viewer', label: 'Lectura', roles: ['viewer'], permissions: ['read'] },
];

export const BLOCKED_PATH_SEGMENTS = new Set(['__proto__', 'constructor', 'prototype']);

export const DEFAULT_EDITOR_LABELS = {
  title: 'Editor de configuración UI',
  description: 'Ajusta propiedades visuales o edita el JSON directamente con vista previa en tiempo real.',
  catalogTitle: 'Componentes',
  addComponentLabel: 'Agregar',
  visualTabLabel: 'Visual',
  jsonTabLabel: 'JSON',
  previewTitle: 'Vista previa',
  formatLabel: 'Formatear',
  copyLabel: 'Copiar JSON',
  copiedLabel: 'Copiado',
  resetLabel: 'Restaurar',
  saveLabel: 'Guardar cambios',
  savingLabel: 'Guardando...',
  savedMessage: 'Configuración guardada correctamente.',
  saveErrorTitle: 'No se pudo guardar la configuración',
  loadErrorTitle: 'No se pudo cargar la configuración',
  jsonInvalidTitle: 'JSON inválido',
  jsonValidLabel: 'JSON válido',
  lockedFieldsTitle: 'Campos bloqueados',
  noVisualSchemaMessage: 'Este componente no define campos visuales rápidos. Puedes editar toda su configuración desde la pestaña JSON.',
  roleSimulatorLabel: 'Simular rol:',
  openPreviewModalLabel: 'Abrir vista previa interactiva',
  lastActionPrefix: 'Última acción:',
  emptyCatalogMessage: 'No hay componentes cargados para editar.',
};
