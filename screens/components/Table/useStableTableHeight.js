import { useEffect, useState } from 'react';

const formatCssHeight = (value) => {
  if (value === undefined || value === null || value === false || value === '' || value === 'auto' || value === 0 || value === '0' || value === '0px') {
    return undefined;
  }
  return typeof value === 'number' ? `${value}px` : String(value);
};

// Mantiene estable la altura del contenedor de la tabla aunque cargue 0, 1 o 2 filas
// (al filtrar, paginar o recargar), evitando saltos bruscos de layout.
// - `minHeight`: altura mínima fija/base (ej. `'360px'`, `420`, `'50vh'`, o `0`/`'auto'` para desactivar).
// - `enabled` (`preserveHeight`): recuerda la mayor altura visible alcanzada con filas
//   (ya acotada por `maxHeight`) y la conserva al reducirse o vaciarse los datos.
export default function useStableTableHeight(
  targetRef,
  { enabled = true, minHeight, rowCount = 0, loading = false, error = null } = {}
) {
  const [preservedPx, setPreservedPx] = useState(0);

  useEffect(() => {
    if (!enabled) {
      setPreservedPx(0);
      return undefined;
    }
    const el = targetRef?.current;
    if (!el) return undefined;

    const capture = () => {
      if (loading || error || rowCount <= 0) return;
      const measured = Math.round(el.getBoundingClientRect().height);
      if (measured > 0) {
        setPreservedPx((prev) => (measured > prev ? measured : prev));
      }
    };

    capture();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(capture);
    observer.observe(el);
    return () => observer.disconnect();
  }, [targetRef, enabled, rowCount, loading, error]);

  const baseCss = formatCssHeight(minHeight);
  const preservedCss = enabled && preservedPx > 0 ? `${preservedPx}px` : undefined;

  if (baseCss && preservedCss) {
    return `max(${baseCss}, ${preservedCss})`;
  }
  return preservedCss ?? baseCss;
}
