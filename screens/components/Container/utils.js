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
