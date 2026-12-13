import React, { useRef, useState, useLayoutEffect } from 'react';
import { createPortal } from 'react-dom';
import CalendarPicker from '../../index';
import { DEFAULT_POPOVER_Z_INDEX } from '../../Constants';
import { computeCalendarPopoverPosition } from '../../utils';

// Calendario anclado a un elemento (una celda, un botón…): abre el CalendarPicker de la librería
// desplegado, sin mostrar su campo de texto, adaptándose al espacio disponible del viewport
// (debajo, arriba, derecha, izquierda o flotando acotado al viewport).
// `onPick` recibe 'YYYY-MM-DD' (o '' si el usuario usa "Borrar"); `onClose`, el cierre sin elegir
// (Escape o click afuera). Solo uno de los dos se ejecuta.
const AnchoredCalendar = ({ rect, value, minDate, maxDate, onPick, onClose, accentColor, bgColor, textColor, borderColor, ...calendarProps }) => {
  const doneRef = useRef(false);
  const once = (fn) => (arg) => {
    if (doneRef.current) return;
    doneRef.current = true;
    fn(arg);
  };

  const wrapRef = useRef(null);
  const [coords, setCoords] = useState({ top: rect.bottom ?? rect.top, left: rect.left, ready: false });

  useLayoutEffect(() => {
    const root = wrapRef.current;
    const group = root && root.firstElementChild; // contenedor del CalendarPicker: [campo de texto, popover]
    if (!group) return undefined;

    // El campo de texto del CalendarPicker no se muestra: el desplegable nace desde el anclaje.
    const field = group.firstElementChild;
    if (field) field.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;';

    const place = () => {
      const popover = group.lastElementChild;
      if (!popover || popover === field) return;
      const vw = document.documentElement.clientWidth || window.innerWidth;
      const vh = document.documentElement.clientHeight || window.innerHeight;
      const next = computeCalendarPopoverPosition(
        rect,
        popover.offsetWidth || 320,
        popover.offsetHeight || 360,
        vw,
        vh
      );
      // `.calendarPopover` no-portal nace 8px debajo de `.inputGroup`: compensamos esos 8px.
      setCoords({ top: next.top - 8, left: next.left, ready: true });
    };

    place();
    const raf = requestAnimationFrame(place);
    window.addEventListener('resize', place);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', place);
    };
  }, [rect]);

  return createPortal(
    <div
      ref={wrapRef}
      style={{
        position: 'fixed',
        top: coords.top,
        left: coords.left,
        width: Math.max(rect.width || 0, 190),
        zIndex: DEFAULT_POPOVER_Z_INDEX,
        visibility: coords.ready ? 'visible' : 'hidden',
      }}
    >
      <CalendarPicker
        {...calendarProps}
        name="anchored-calendar"
        value={value || undefined}
        minDate={minDate}
        maxDate={maxDate}
        defaultOpen
        usePortal={false}
        showFooter
        accentColor={accentColor}
        bgColor={bgColor}
        textColor={textColor}
        borderColor={borderColor}
        onChange={once((event) => onPick(event.target.value))}
        onClose={once(onClose)}
      />
    </div>,
    document.body,
  );
};

export default AnchoredCalendar;
