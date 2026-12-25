import {
  ARROW_EDGE_OFFSET_PX,
  ARROW_HALF_PX,
  ARROW_MIN_EDGE,
  ARROW_PLACEMENTS,
  ARROW_SIZE_PX,
  DEFAULT_HORIZONTAL_ARROW_OFFSET_PX,
  DEFAULT_HORIZONTAL_OFFSET_PX,
  DEFAULT_VERTICAL_ARROW_OFFSET_PX,
  DEFAULT_VERTICAL_OFFSET_PX,
  PLACEMENT_TOLERANCE_PX,
} from './constants';

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

export const toCssDimension = (value) =>
  typeof value === 'number' ? `${value}px` : value;

// Detecta en qué cara del Paper debe dibujarse la flecha comparando el rect real
// del Paper contra el del elemento ancla (soporta 4 direcciones: top, bottom, left, right).
export const computeMenuArrowPosition = (anchorRect, paperRect) => {
  if (!anchorRect || !paperRect || !paperRect.width || !paperRect.height) {
    return null;
  }

  // Popover ubicado a la derecha del ancla -> flecha en el borde izquierdo del Paper
  if (paperRect.left >= anchorRect.right - PLACEMENT_TOLERANCE_PX) {
    const rawTop = anchorRect.top + anchorRect.height / 2 - paperRect.top;
    const minEdge = Math.min(ARROW_MIN_EDGE, paperRect.height / 2);
    return {
      placement: ARROW_PLACEMENTS.LEFT,
      offset: clamp(rawTop, minEdge, paperRect.height - minEdge),
    };
  }

  // Popover ubicado a la izquierda del ancla -> flecha en el borde derecho del Paper
  if (paperRect.right <= anchorRect.left + PLACEMENT_TOLERANCE_PX) {
    const rawTop = anchorRect.top + anchorRect.height / 2 - paperRect.top;
    const minEdge = Math.min(ARROW_MIN_EDGE, paperRect.height / 2);
    return {
      placement: ARROW_PLACEMENTS.RIGHT,
      offset: clamp(rawTop, minEdge, paperRect.height - minEdge),
    };
  }

  // Popover ubicado arriba del ancla -> flecha en el borde inferior del Paper
  const rawLeft = anchorRect.left + anchorRect.width / 2 - paperRect.left;
  const minEdge = Math.min(ARROW_MIN_EDGE, paperRect.width / 2);
  const clampedLeft = clamp(rawLeft, minEdge, paperRect.width - minEdge);

  if (paperRect.bottom <= anchorRect.top + PLACEMENT_TOLERANCE_PX) {
    return {
      placement: ARROW_PLACEMENTS.BOTTOM,
      offset: clampedLeft,
    };
  }

  // Default: popover debajo del ancla -> flecha en el borde superior del Paper
  return {
    placement: ARROW_PLACEMENTS.TOP,
    offset: clampedLeft,
  };
};

export const buildMenuArrowStyle = ({ placement, offset, bgColor, borderColor }) => {
  const base = {
    position: 'absolute',
    width: `${ARROW_SIZE_PX}px`,
    height: `${ARROW_SIZE_PX}px`,
    boxSizing: 'border-box',
    backgroundColor: bgColor,
    transform: 'rotate(45deg)',
    pointerEvents: 'none',
    zIndex: 1,
  };

  if (placement === ARROW_PLACEMENTS.LEFT) {
    return {
      ...base,
      left: `${ARROW_EDGE_OFFSET_PX}px`,
      top: `${offset}px`,
      marginTop: `-${ARROW_HALF_PX}px`,
      borderLeft: `1px solid ${borderColor}`,
      borderBottom: `1px solid ${borderColor}`,
    };
  }

  if (placement === ARROW_PLACEMENTS.RIGHT) {
    return {
      ...base,
      right: `${ARROW_EDGE_OFFSET_PX}px`,
      top: `${offset}px`,
      marginTop: `-${ARROW_HALF_PX}px`,
      borderTop: `1px solid ${borderColor}`,
      borderRight: `1px solid ${borderColor}`,
    };
  }

  if (placement === ARROW_PLACEMENTS.BOTTOM) {
    return {
      ...base,
      bottom: `${ARROW_EDGE_OFFSET_PX}px`,
      left: `${offset}px`,
      marginLeft: `-${ARROW_HALF_PX}px`,
      borderRight: `1px solid ${borderColor}`,
      borderBottom: `1px solid ${borderColor}`,
    };
  }

  return {
    ...base,
    top: `${ARROW_EDGE_OFFSET_PX}px`,
    left: `${offset}px`,
    marginLeft: `-${ARROW_HALF_PX}px`,
    borderTop: `1px solid ${borderColor}`,
    borderLeft: `1px solid ${borderColor}`,
  };
};

// Resuelve el margen entre el ancla y el Paper respetando orientación horizontal/vertical
// o el override explícito `offset` (`number | { x?, y? }`).
export const resolvePaperOffsetMargins = ({ anchorOrigin, transformOrigin, showArrow, offset }) => {
  const isRightSide =
    anchorOrigin?.horizontal === 'right' && transformOrigin?.horizontal === 'left';
  const isLeftSide =
    anchorOrigin?.horizontal === 'left' && transformOrigin?.horizontal === 'right';
  const isAbove =
    anchorOrigin?.vertical === 'top' && transformOrigin?.vertical === 'bottom';

  if (typeof offset === 'number') {
    if (isRightSide) return { marginLeft: `${offset}px`, marginTop: 0 };
    if (isLeftSide) return { marginLeft: `-${offset}px`, marginTop: 0 };
    if (isAbove) return { marginTop: `-${offset}px` };
    return { marginTop: `${offset}px` };
  }

  if (offset && typeof offset === 'object') {
    return {
      ...(offset.x !== undefined ? { marginLeft: toCssDimension(offset.x) } : {}),
      ...(offset.y !== undefined ? { marginTop: toCssDimension(offset.y) } : {}),
    };
  }

  if (isRightSide) {
    const gap = showArrow ? DEFAULT_HORIZONTAL_ARROW_OFFSET_PX : DEFAULT_HORIZONTAL_OFFSET_PX;
    return { marginLeft: `${gap}px`, marginTop: 0 };
  }

  if (isLeftSide) {
    const gap = showArrow ? DEFAULT_HORIZONTAL_ARROW_OFFSET_PX : DEFAULT_HORIZONTAL_OFFSET_PX;
    return { marginLeft: `-${gap}px`, marginTop: 0 };
  }

  const verticalGap = showArrow ? DEFAULT_VERTICAL_ARROW_OFFSET_PX : DEFAULT_VERTICAL_OFFSET_PX;
  if (isAbove) {
    return { marginTop: `-${verticalGap}px` };
  }

  return { marginTop: `${verticalGap}px` };
};

export {
  normalizeOptionsSchema,
  resolveInitialSchemaSelection,
  getSelectedSchemaOptionSet,
  resolveNextSchemaSelection,
  getSafeOptionColor,
  getSafeOptionImageSrc,
  resolveIconCandidates,
  formatSchemaActiveCount,
} from './components/SchemaOptionsList/utils';
