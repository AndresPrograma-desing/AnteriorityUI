import { useEffect, useState } from 'react';
import { DEFAULT_MOBILE_BREAKPOINT, MOBILE_LAYOUT_MODES } from './constants';

// Detecta si la tabla debe renderizar su diseño móvil en tarjetas.
// - `mobileLayout="cards"`: fuerza tarjetas siempre.
// - `mobileLayout="table"`: fuerza tabla horizontal siempre.
// - `mobileLayout="auto"`: activa tarjetas cuando el viewport o el contenedor
//   es menor o igual a `mobileBreakpoint`.
export default function useIsMobileTable(
  mobileLayout = MOBILE_LAYOUT_MODES.AUTO,
  mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT,
  containerRef = null
) {
  const [matchesViewport, setMatchesViewport] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(`(max-width: ${mobileBreakpoint}px)`).matches;
  });
  const [matchesContainer, setMatchesContainer] = useState(false);

  useEffect(() => {
    if (mobileLayout !== MOBILE_LAYOUT_MODES.AUTO) return undefined;
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia(`(max-width: ${mobileBreakpoint}px)`);
    const sync = () => setMatchesViewport(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, [mobileLayout, mobileBreakpoint]);

  useEffect(() => {
    if (mobileLayout !== MOBILE_LAYOUT_MODES.AUTO) return undefined;
    const el = containerRef?.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const updateWidth = (width) => {
      if (width > 0) {
        setMatchesContainer(width <= mobileBreakpoint);
      }
    };

    updateWidth(el.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      updateWidth(entry.contentRect?.width ?? el.getBoundingClientRect().width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobileLayout, mobileBreakpoint, containerRef]);

  if (mobileLayout === MOBILE_LAYOUT_MODES.CARDS) return true;
  if (mobileLayout === MOBILE_LAYOUT_MODES.TABLE) return false;
  return matchesViewport || matchesContainer;
}
