import { IMAGE_TOKEN_PREFIX, MAX_EDITOR_HEIGHT, MIN_EDITOR_HEIGHT } from './constants';
export {
  buildWrappedInsertion,
  buildPlainInsertion,
  buildLinePrefixInsertion,
  buildListContinuation,
  buildTableTemplate,
} from '../../../common/markdown/editorUtils';

/** Alterna entre el alto "colapsado" y "expandido" al hacer doble click en el resize handle. */
export function getDoubleClickHeight(currentHeight, collapsedHeight, expandedHeight, expandThreshold) {
  return currentHeight > expandThreshold ? collapsedHeight : expandedHeight;
}

/** Clampea el alto del editor mientras se arrastra el resize handle. */
export function clampEditorHeight(height) {
  return Math.max(MIN_EDITOR_HEIGHT, Math.min(MAX_EDITOR_HEIGHT, height));
}

/** Id corto y suficientemente único para el token [imagen:id] de una imagen pegada. */
export function generateImageId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function buildImageToken(id) {
  return `[${IMAGE_TOKEN_PREFIX}:${id}]`;
}

/**
 * Reemplaza el token [imagen:id] por `![](url)` en `value`. Puro: no asume que el token
 * siga en la posición donde se insertó (el usuario pudo haber seguido escribiendo entre
 * que se pegó la imagen y que resolvió la subida).
 */
export function replaceImageTokenInValue(value, id, url) {
  const token = buildImageToken(id);
  if (!value.includes(token)) return value;
  return value.replace(token, `![](${url})`);
}
