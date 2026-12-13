import {
  VALID_POSITIONS,
  OPPOSITE_SIDE,
  PERPENDICULAR_SIDES,
  AUTO_ORDER,
  DEFAULT_GAP,
  VIEWPORT_PADDING,
  ARROW_EDGE_PADDING,
  TOOLTIP_BORDER,
} from "./constants";

export const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

// Si el wrapper span colapsa a 0x0 (por ejemplo, cuando envuelve un hijo con
// position: absolute/fixed), medimos el primer hijo visible para anclar al elemento real.
export const getTriggerRect = (triggerEl) => {
  if (!triggerEl) return null;
  const rect = triggerEl.getBoundingClientRect();
  if (rect.width > 0 || rect.height > 0) return rect;
  const firstChild = triggerEl.firstElementChild;
  if (firstChild) {
    const childRect = firstChild.getBoundingClientRect();
    if (childRect.width > 0 || childRect.height > 0) return childRect;
  }
  return rect;
};

export const isRectOffscreen = (rect, vw, vh) =>
  rect.bottom <= 0 || rect.top >= vh || rect.right <= 0 || rect.left >= vw;

export const evaluateSide = (
  side,
  triggerRect,
  tooltipWidth,
  tooltipHeight,
  vw,
  vh,
  gap = DEFAULT_GAP
) => {
  const triggerCenterX = triggerRect.left + triggerRect.width / 2;
  const triggerCenterY = triggerRect.top + triggerRect.height / 2;

  let available = 0;
  let needed = 0;
  let rawLeft = 0;
  let rawTop = 0;

  if (side === "top") {
    available = triggerRect.top - VIEWPORT_PADDING - gap;
    needed = tooltipHeight;
    rawTop = triggerRect.top - gap - tooltipHeight;
    rawLeft = triggerCenterX - tooltipWidth / 2;
  } else if (side === "bottom") {
    available = vh - triggerRect.bottom - VIEWPORT_PADDING - gap;
    needed = tooltipHeight;
    rawTop = triggerRect.bottom + gap;
    rawLeft = triggerCenterX - tooltipWidth / 2;
  } else if (side === "left") {
    available = triggerRect.left - VIEWPORT_PADDING - gap;
    needed = tooltipWidth;
    rawLeft = triggerRect.left - gap - tooltipWidth;
    rawTop = triggerCenterY - tooltipHeight / 2;
  } else {
    available = vw - triggerRect.right - VIEWPORT_PADDING - gap;
    needed = tooltipWidth;
    rawLeft = triggerRect.right + gap;
    rawTop = triggerCenterY - tooltipHeight / 2;
  }

  const maxLeft = Math.max(VIEWPORT_PADDING, vw - tooltipWidth - VIEWPORT_PADDING);
  const maxTop = Math.max(VIEWPORT_PADDING, vh - tooltipHeight - VIEWPORT_PADDING);

  const left = clamp(rawLeft, VIEWPORT_PADDING, maxLeft);
  const top = clamp(rawTop, VIEWPORT_PADDING, maxTop);

  const isVertical = side === "top" || side === "bottom";
  const crossShift = isVertical ? Math.abs(left - rawLeft) : Math.abs(top - rawTop);
  const fitsPrimary = available >= needed;
  const fitsCleanly = fitsPrimary && crossShift === 0;
  const overflow = Math.max(0, needed - available);

  // Posición de la flecha respecto al padding-box del tooltip (descontando 1px de borde),
  // acotada dentro del radio de las esquinas para mantenerse siempre alineada al trigger.
  const arrowPad = isVertical
    ? Math.min(tooltipWidth / 2, ARROW_EDGE_PADDING)
    : Math.min(tooltipHeight / 2, ARROW_EDGE_PADDING);

  const rawArrowOffset = isVertical
    ? triggerCenterX - left
    : triggerCenterY - top;

  const maxArrowOffset = isVertical
    ? Math.max(arrowPad, tooltipWidth - arrowPad)
    : Math.max(arrowPad, tooltipHeight - arrowPad);

  const arrowOffset = clamp(rawArrowOffset, arrowPad, maxArrowOffset) - TOOLTIP_BORDER;

  return {
    side,
    left,
    top,
    arrowOffset,
    fitsPrimary,
    fitsCleanly,
    crossShift,
    overflow,
  };
};

export const computeTooltipPosition = (
  position,
  triggerRect,
  tooltipWidth,
  tooltipHeight,
  vw,
  vh,
  gap = DEFAULT_GAP
) => {
  const normalized = VALID_POSITIONS.includes(position) ? position : "auto";
  const candidates = {
    top: evaluateSide("top", triggerRect, tooltipWidth, tooltipHeight, vw, vh, gap),
    bottom: evaluateSide("bottom", triggerRect, tooltipWidth, tooltipHeight, vw, vh, gap),
    left: evaluateSide("left", triggerRect, tooltipWidth, tooltipHeight, vw, vh, gap),
    right: evaluateSide("right", triggerRect, tooltipWidth, tooltipHeight, vw, vh, gap),
  };

  if (normalized === "auto") {
    // 1. Primer lado que cabe completo sin colisión ni desplazamiento lateral.
    const clean = AUTO_ORDER.map((s) => candidates[s]).find((c) => c.fitsCleanly);
    if (clean) return clean;

    // 2. Si todos requieren ajuste transversal, elegir el que entra en su eje con menor desplazamiento.
    const fitting = AUTO_ORDER.map((s) => candidates[s]).filter((c) => c.fitsPrimary);
    if (fitting.length > 0) {
      return fitting.reduce((best, cur) =>
        cur.crossShift < best.crossShift ? cur : best
      );
    }

    // 3. Fallback extremo: lado con menor desborde.
    return AUTO_ORDER.map((s) => candidates[s]).reduce((best, cur) =>
      cur.overflow < best.overflow ? cur : best
    );
  }

  const preferred = candidates[normalized];
  if (preferred.fitsPrimary) return preferred;

  // 1. Invertir al lado opuesto si cabe.
  const opposite = candidates[OPPOSITE_SIDE[normalized]];
  if (opposite.fitsPrimary) return opposite;

  // 2. Probar el eje perpendicular si ninguno del eje preferido cabe.
  const perpendicular = PERPENDICULAR_SIDES[normalized]
    .map((s) => candidates[s])
    .filter((c) => c.fitsPrimary);
  if (perpendicular.length > 0) {
    return perpendicular.reduce((best, cur) =>
      cur.crossShift < best.crossShift ? cur : best
    );
  }

  // 3. Fallback extremo: menor desborde priorizando eje preferido.
  const fallbackOrder = [
    normalized,
    OPPOSITE_SIDE[normalized],
    ...PERPENDICULAR_SIDES[normalized],
  ];
  return fallbackOrder
    .map((s) => candidates[s])
    .reduce((best, cur) => (cur.overflow < best.overflow ? cur : best));
};
