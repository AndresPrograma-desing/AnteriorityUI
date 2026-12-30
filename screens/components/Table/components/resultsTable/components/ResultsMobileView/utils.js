export const resolveResultsOption = (option, row, rowIndex, column) =>
  typeof option === 'function' ? option(row, rowIndex, column) : option;

export const formatResultsDisplayValue = (column, row, index) => {
  const value = row?.[column.accessor ?? column.key];
  if (column.render) return column.render(row, index);
  if (column.formatValue) return column.formatValue(value, row, index);
  if (value == null || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (column.type === 'number' && typeof value === 'number') {
    return new Intl.NumberFormat(column.locale ?? 'es-AR', column.numberFormat).format(value);
  }
  return typeof value === 'object' ? JSON.stringify(value) : value;
};

// Divide las columnas de `ResultsTable` para la vista móvil:
// - `primaryCol`: primera columna (título + subtítulo `secondaryKey` + acción inline).
// - `statusCol`: última columna si no es numérica y tiene `cellBgColor` o valores cortos de evaluación (pill superior derecha).
// - `metricCols`: columnas intermedias mostradas como grilla de métricas separadas verticalmente.
export const splitResultsMobileColumns = (columns = []) => {
  if (!Array.isArray(columns) || columns.length === 0) {
    return { primaryCol: null, statusCol: null, metricCols: [] };
  }

  const primaryCol = columns[0];
  const tail = columns.slice(1);
  if (tail.length === 0) {
    return { primaryCol, statusCol: null, metricCols: [] };
  }

  const lastCol = tail[tail.length - 1];
  const looksLikeStatusPill =
    lastCol &&
    lastCol.type !== 'number' &&
    (Boolean(lastCol.cellBgColor) || lastCol.type === 'badge');

  const statusCol = looksLikeStatusPill ? lastCol : null;
  const metricCols = statusCol ? tail.slice(0, -1) : tail;

  return { primaryCol, statusCol, metricCols };
};

export const formatResultsSectionTitle = (count, customTitle) => {
  if (typeof customTitle === 'function') return customTitle(count);
  if (typeof customTitle === 'string') return customTitle;
  return `DETALLE (${count})`;
};

export const formatResultsMobileFooter = (count, customFooter) => {
  if (typeof customFooter === 'function') return customFooter(count);
  if (customFooter !== undefined && customFooter !== null) return customFooter;
  return `Mostrando ${count} de ${count} ${count === 1 ? 'resultado' : 'resultados'}`;
};
