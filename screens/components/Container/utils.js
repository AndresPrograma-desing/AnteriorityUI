import React from 'react';
import { DEFAULT_HEADER_TOGGLE_ICON_SIZE } from './constants';

// Campos de `values` que pertenecen al `schema` (solo propiedades de primer nivel). Se usa para
// entregarle al consumidor, en `onFormSubmit`, solo los datos del paso que se acaba de enviar
// aunque `formData` acumule los de pasos anteriores. Sin `schema.properties` devuelve `values`.
export const pickSchemaFields = (schema, values) => {
  const keys = schema?.properties ? Object.keys(schema.properties) : null;
  if (!keys || !values || typeof values !== 'object') return values;
  return Object.fromEntries(keys.filter((key) => key in values).map((key) => [key, values[key]]));
};

// Renderiza un ícono personalizado (elemento JSX o componente) o cae al ícono por defecto.
export const renderHeaderToggleIcon = (icon, FallbackIcon, size = DEFAULT_HEADER_TOGGLE_ICON_SIZE) => {
  if (!icon) return React.createElement(FallbackIcon, { size });
  if (React.isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    return React.createElement(icon, { size });
  }
  return icon;
};

// Infiere la cantidad de filas/ítems del listado o Table hijo cuando el consumidor no pasa `totalItems`.
export const inferChildItemCount = (children, maxDepth = 3) => {
  if (maxDepth < 0 || children === null || children === undefined) return null;
  let found = null;
  React.Children.forEach(children, (child) => {
    if (found !== null || !React.isValidElement(child)) return;
    const p = child.props || {};
    if (Array.isArray(p.rows)) {
      found = p.rows.length;
      return;
    }
    if (Array.isArray(p.data)) {
      found = p.data.length;
      return;
    }
    if (Array.isArray(p.items)) {
      found = p.items.length;
      return;
    }
    if (p.children !== undefined) {
      found = inferChildItemCount(p.children, maxDepth - 1);
    }
  });
  return found;
};

// Muestra el paginador solo cuando la cantidad de ítems alcanza o supera `pageSize`
// (ej. >= 5 con pageSize=5, >= 10 con pageSize=10; si hay menos, lo oculta).
export const shouldRenderPagination = ({
  showPagination,
  totalItems,
  paginationCount,
  paginationPage = 1,
  pageSize = 10,
  children,
  hidePaginationBelowPageSize = true,
}) => {
  if (!showPagination) return false;
  if (!hidePaginationBelowPageSize) return true;

  const threshold = Math.max(1, Number(pageSize) || 1);
  if (typeof totalItems === 'number' && Number.isFinite(totalItems)) {
    return totalItems >= threshold;
  }

  const pages = Number(paginationCount);
  if (Number.isFinite(pages) && pages > 1) return true;
  if (Number(paginationPage) > 1) return true;
  if (Number.isFinite(pages) && pages <= 0) return false;

  const inferred = inferChildItemCount(children);
  if (inferred !== null) {
    return inferred >= threshold;
  }
  return false;
};
