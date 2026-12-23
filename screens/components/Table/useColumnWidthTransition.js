import { useEffect, useLayoutEffect, useRef } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const DEFAULT_TRANSITION_DURATION_MS = 260;
const TRANSITION_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const WIDTH_CHANGE_THRESHOLD_PX = 1;

function formatCssSize(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return `${value}px`;
  return value || '';
}

function getHeaderCells(table) {
  if (!table) return [];
  const row = table.tHead?.rows?.[0];
  if (!row) return [];
  return Array.from(row.cells);
}

// Normaliza anchos a enteros exactos cuya suma coincide con `targetTotal` (método del resto mayor)
// para evitar que el redondeo subpíxel genere 1px de desborde horizontal y dispare la barra de scroll.
function distributeIntegerWidths(widths, targetTotal) {
  const rawTotal = widths.reduce((sum, w) => sum + w, 0);
  const intTotal = Math.floor(targetTotal);
  if (rawTotal <= 0 || intTotal <= 0 || widths.length === 0) return widths;

  const scale = intTotal / rawTotal;
  const scaled = widths.map((w, index) => {
    const exact = w * scale;
    const base = Math.floor(exact);
    return { index, base, remainder: exact - base };
  });

  let remaining = intTotal - scaled.reduce((sum, item) => sum + item.base, 0);
  const byRemainder = [...scaled].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < byRemainder.length && remaining > 0; i += 1) {
    byRemainder[i].base += 1;
    remaining -= 1;
  }

  return scaled.map((item) => item.base);
}

function clearInlineColumnStyles(table, ths, declaredWidths, explicitTableWidth, transitionClassName) {
  if (!table) return;
  if (transitionClassName) table.classList.remove(transitionClassName);
  table.style.tableLayout = '';
  table.style.transition = '';
  table.style.width = formatCssSize(explicitTableWidth);
  table.style.minWidth = '';

  ths.forEach((th, index) => {
    const declared = formatCssSize(declaredWidths[index]);
    th.style.transition = '';
    th.style.boxSizing = '';
    th.style.width = declared;
    th.style.minWidth = declared;
    th.style.maxWidth = declared;
  });
}

function applyFrozenWidths(table, ths, snapshot, explicitTableWidth, transitionClassName) {
  if (!table || ths.length !== snapshot.widths.length) return;
  if (transitionClassName) table.classList.remove(transitionClassName);
  table.style.tableLayout = 'fixed';
  table.style.transition = '';

  if (explicitTableWidth) {
    table.style.width = formatCssSize(explicitTableWidth);
    table.style.minWidth = '';
  } else if (snapshot.overflows) {
    table.style.width = '100%';
    table.style.minWidth = `${Math.floor(snapshot.tableWidth)}px`;
  } else {
    table.style.width = '100%';
    table.style.minWidth = '';
  }

  ths.forEach((th, index) => {
    const w = snapshot.widths[index];
    th.style.transition = '';
    th.style.boxSizing = 'border-box';
    th.style.width = `${w}px`;
    th.style.minWidth = '';
    th.style.maxWidth = '';
  });
}

function measureTable(table, ths, scrollArea) {
  const rawWidths = ths.map((th) => th.getBoundingClientRect().width);
  const rawTableWidth = table.getBoundingClientRect().width;
  if (rawTableWidth <= 0 || rawWidths.length === 0 || rawWidths.some((w) => w <= 0)) {
    return null;
  }

  const containerWidth = scrollArea?.clientWidth || 0;
  const overflows = containerWidth > 0 ? rawTableWidth > containerWidth + 1 : false;
  const targetTotal = !overflows && containerWidth > 0 ? containerWidth : Math.floor(rawTableWidth);
  const widths = distributeIntegerWidths(rawWidths, targetTotal);

  return {
    widths,
    tableWidth: targetTotal,
    overflows,
  };
}

/**
 * Mantiene estables los anchos de columna durante estados sin filas (loading, vacío, error)
 * para que los títulos no colapsen ni salten al filtrar con retraso de carga, y anima con una
 * transición suave los cambios de ancho cuando llegan nuevos datos.
 */
export default function useColumnWidthTransition({
  tableRef,
  scrollAreaRef,
  columnSignature,
  declaredWidths,
  explicitTableWidth,
  freezeWidths,
  data,
  loading,
  error,
  transitionClassName,
  durationMs = DEFAULT_TRANSITION_DURATION_MS,
}) {
  const snapshotRef = useRef(null);
  const rafRef = useRef(null);
  const timerRef = useRef(null);
  const isAnimatingRef = useRef(false);
  const isFrozenRef = useRef(false);
  const latestMetaRef = useRef({ columnSignature, freezeWidths });
  latestMetaRef.current = { columnSignature, freezeWidths };
  const declaredWidthsKey = declaredWidths.join('|');

  // Mantiene actualizada la medición mientras la tabla está en reposo (ej. al redimensionar la ventana),
  // de modo que al iniciar un loading posterior se conserven exactamente los anchos visibles actuales.
  useEffect(() => {
    const table = tableRef.current;
    if (!table || typeof ResizeObserver === 'undefined') return undefined;

    const ro = new ResizeObserver(() => {
      if (isAnimatingRef.current || isFrozenRef.current || latestMetaRef.current.freezeWidths) return;
      const ths = getHeaderCells(table);
      const measured = measureTable(table, ths, scrollAreaRef?.current);
      if (measured) {
        snapshotRef.current = {
          signature: latestMetaRef.current.columnSignature,
          ...measured,
        };
      }
    });

    ro.observe(table);
    return () => ro.disconnect();
  }, [tableRef, scrollAreaRef]);

  useIsomorphicLayoutEffect(() => {
    const table = tableRef.current;
    if (!table) return undefined;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const wasAnimating = isAnimatingRef.current;
    const wasFrozen = isFrozenRef.current;
    isAnimatingRef.current = false;

    const ths = getHeaderCells(table);
    if (ths.length === 0) return undefined;

    const scrollArea = scrollAreaRef?.current;
    const prev = snapshotRef.current;
    const sameColumns = Boolean(prev && prev.signature === columnSignature && prev.widths.length === ths.length);

    if (freezeWidths) {
      if (sameColumns) {
        const freezeSource = wasAnimating || wasFrozen ? measureTable(table, ths, scrollArea) || prev : prev;
        isFrozenRef.current = true;
        snapshotRef.current = {
          signature: columnSignature,
          widths: freezeSource.widths,
          tableWidth: freezeSource.tableWidth,
          overflows: freezeSource.overflows,
        };
        applyFrozenWidths(table, ths, freezeSource, explicitTableWidth, transitionClassName);
        return undefined;
      }

      // Primer render ya en estado loading/vacío/error: dejamos que las cabeceras se midan con su
      // ancho natural (sin cortar títulos) y guardamos la medición para animar cuando lleguen los datos.
      isFrozenRef.current = false;
      clearInlineColumnStyles(table, ths, declaredWidths, explicitTableWidth, transitionClassName);
      const initial = measureTable(table, ths, scrollArea);
      if (initial) {
        snapshotRef.current = { signature: columnSignature, ...initial };
      }
      return undefined;
    }

    isFrozenRef.current = false;

    // Si veníamos animando o congelados (`table-layout: fixed`), medimos el estado visual actual
    // (soporta retargeting a mitad de transición y resize durante loading). Si veníamos en reposo
    // (`table-layout: auto`), React ya actualizó el `tbody`, así que usamos `prev` (mantenido al día
    // por el render anterior y el ResizeObserver) como punto de partida real.
    const live = sameColumns && (wasAnimating || wasFrozen) ? measureTable(table, ths, scrollArea) : null;
    const start =
      live ||
      (sameColumns
        ? { widths: prev.widths, tableWidth: prev.tableWidth, overflows: prev.overflows }
        : null);

    const savedScrollLeft = scrollArea ? scrollArea.scrollLeft : 0;

    clearInlineColumnStyles(table, ths, declaredWidths, explicitTableWidth, transitionClassName);
    const target = measureTable(table, ths, scrollArea);
    if (!target) return undefined;

    snapshotRef.current = { signature: columnSignature, ...target };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!start || prefersReducedMotion) {
      if (scrollArea && savedScrollLeft > 0) scrollArea.scrollLeft = savedScrollLeft;
      return undefined;
    }

    const hasWidthDelta =
      Math.abs(target.tableWidth - start.tableWidth) > WIDTH_CHANGE_THRESHOLD_PX ||
      target.widths.some((w, i) => Math.abs(w - start.widths[i]) > WIDTH_CHANGE_THRESHOLD_PX);

    if (!hasWidthDelta) {
      if (scrollArea && savedScrollLeft > 0) scrollArea.scrollLeft = savedScrollLeft;
      return undefined;
    }

    const animateTableWidth = !explicitTableWidth && (start.overflows || target.overflows);

    isAnimatingRef.current = true;
    if (transitionClassName) table.classList.add(transitionClassName);
    table.style.tableLayout = 'fixed';
    table.style.transition = 'none';
    if (explicitTableWidth) {
      table.style.width = formatCssSize(explicitTableWidth);
      table.style.minWidth = '';
    } else if (animateTableWidth) {
      table.style.width = `${start.tableWidth}px`;
      table.style.minWidth = `${start.tableWidth}px`;
    } else {
      table.style.width = '100%';
      table.style.minWidth = '';
    }

    ths.forEach((th, index) => {
      th.style.transition = 'none';
      th.style.boxSizing = 'border-box';
      th.style.width = `${start.widths[index]}px`;
      th.style.minWidth = '';
      th.style.maxWidth = '';
    });

    if (scrollArea && savedScrollLeft > 0) {
      scrollArea.scrollLeft = savedScrollLeft;
    }

    // Fuerza el reflow inicial en los anchos de partida antes del primer frame pintado.
    void table.offsetWidth;

    const columnTransition = `width ${durationMs}ms ${TRANSITION_EASING}`;
    const tableTransition = `width ${durationMs}ms ${TRANSITION_EASING}, min-width ${durationMs}ms ${TRANSITION_EASING}`;

    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      if (animateTableWidth) {
        table.style.transition = tableTransition;
        table.style.width = `${target.tableWidth}px`;
        table.style.minWidth = `${target.tableWidth}px`;
      }

      ths.forEach((th, index) => {
        th.style.transition = columnTransition;
        th.style.width = `${target.widths[index]}px`;
      });

      timerRef.current = setTimeout(() => {
        timerRef.current = null;
        isAnimatingRef.current = false;
        clearInlineColumnStyles(table, ths, declaredWidths, explicitTableWidth, transitionClassName);
      }, durationMs + 30);
    });

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, loading, error, columnSignature, declaredWidthsKey, explicitTableWidth, freezeWidths, durationMs]);
}
