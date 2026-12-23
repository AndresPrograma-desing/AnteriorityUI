import React, { useState, useRef, useEffect, useLayoutEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import styles from "./ModalTooltip.module.css";
import { DEFAULT_DELAY, DEFAULT_GAP, DEFAULT_POSITION } from "./constants";
import {
  getTriggerRect,
  isRectOffscreen,
  computeTooltipPosition,
} from "./utils";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const ModalTooltip = ({
  text,
  children,
  position = DEFAULT_POSITION,
  delay = DEFAULT_DELAY,
  open: controlledOpen,
  anchorEl,
  style,
  bgColor,
  textColor,
  borderColor,
  className = "",
  onMouseEnter,
  onMouseLeave,
  onFocus,
  onBlur,
  ...props
}) => {
  const isControlled = controlledOpen !== undefined;
  const [internalVisible, setInternalVisible] = useState(false);
  const visible = isControlled ? Boolean(controlledOpen) : internalVisible;
  const [layout, setLayout] = useState({
    side: position === "auto" ? "top" : position,
    top: 0,
    left: 0,
    arrowOffset: null,
    ready: false,
  });

  const triggerRef = useRef(null);
  const tooltipRef = useRef(null);
  const timeoutRef = useRef(null);

  const hasText = text !== null && text !== undefined && text !== "";

  const updatePosition = useCallback(() => {
    const resolvedAnchor = anchorEl?.current ?? anchorEl ?? triggerRef.current;
    if (!resolvedAnchor || !tooltipRef.current) return;

    const triggerRect = getTriggerRect(resolvedAnchor);
    if (!triggerRect) return;

    const vw = document.documentElement.clientWidth || window.innerWidth;
    const vh = document.documentElement.clientHeight || window.innerHeight;

    // Si el trigger salió completamente del viewport al hacer scroll, ocultar el tooltip.
    if (isRectOffscreen(triggerRect, vw, vh)) {
      if (!isControlled) setInternalVisible(false);
      return;
    }

    // offsetWidth/offsetHeight miden dimensiones sin verse afectadas por el scale de la animación.
    const tooltipWidth = tooltipRef.current.offsetWidth;
    const tooltipHeight = tooltipRef.current.offsetHeight;
    if (!tooltipWidth || !tooltipHeight) return;

    const next = computeTooltipPosition(
      position,
      triggerRect,
      tooltipWidth,
      tooltipHeight,
      vw,
      vh,
      DEFAULT_GAP
    );

    setLayout((prev) => {
      if (
        prev.ready &&
        prev.side === next.side &&
        Math.abs(prev.top - next.top) < 0.5 &&
        Math.abs(prev.left - next.left) < 0.5 &&
        Math.abs((prev.arrowOffset ?? 0) - next.arrowOffset) < 0.5
      ) {
        return prev;
      }
      return {
        side: next.side,
        top: next.top,
        left: next.left,
        arrowOffset: next.arrowOffset,
        ready: true,
      };
    });
  }, [anchorEl, isControlled, position]);

  // Recalcular antes del primer pintado y al cambiar texto, posición, tamaño, scroll o resize.
  useIsomorphicLayoutEffect(() => {
    if (!visible || !hasText) {
      setLayout((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      return;
    }

    updatePosition();

    const handleScrollOrResize = () => updatePosition();
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !isControlled) setInternalVisible(false);
    };

    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    window.addEventListener("keydown", handleKeyDown);

    let resizeObserver;
    if (typeof ResizeObserver !== "undefined" && tooltipRef.current) {
      resizeObserver = new ResizeObserver(updatePosition);
      resizeObserver.observe(tooltipRef.current);
    }

    return () => {
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
      window.removeEventListener("keydown", handleKeyDown);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [visible, hasText, text, anchorEl, isControlled, updatePosition]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const showWithDelay = () => {
    if (isControlled || !hasText) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (delay <= 0) {
      setInternalVisible(true);
    } else {
      timeoutRef.current = setTimeout(() => {
        setInternalVisible(true);
      }, delay);
    }
  };

  const hideTooltip = () => {
    if (isControlled) return;
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setInternalVisible(false);
    setLayout((prev) => (prev.ready ? { ...prev, ready: false } : prev));
  };

  const handleMouseEnter = (e) => {
    showWithDelay();
    onMouseEnter?.(e);
  };

  const handleMouseLeave = (e) => {
    hideTooltip();
    onMouseLeave?.(e);
  };

  const handleFocus = (e) => {
    if (e.target?.matches?.(":focus-visible")) {
      showWithDelay();
    }
    onFocus?.(e);
  };

  const handleBlur = (e) => {
    hideTooltip();
    onBlur?.(e);
  };

  const tooltipPortal =
    visible &&
    hasText &&
    typeof document !== "undefined" &&
    createPortal(
      <div
        ref={tooltipRef}
        role="tooltip"
        className={`${styles.tooltip} ${styles[layout.side] || ""} ${
          layout.ready ? styles.ready : styles.measuring
        }`.trim()}
        style={{
          top: `${layout.top}px`,
          left: `${layout.left}px`,
          ...(layout.arrowOffset !== null
            ? { "--modaltooltip-arrow-offset": `${layout.arrowOffset}px` }
            : {}),
          ...(bgColor ? { "--modaltooltip-bg": bgColor } : {}),
          ...(textColor ? { "--modaltooltip-text": textColor } : {}),
          ...(borderColor ? { "--modaltooltip-border": borderColor } : {}),
        }}
      >
        {text}
        <span className={styles.arrow} />
      </div>,
      document.body
    );

  // Modo anclado externo (sin `children`): solo renderiza el portal sobre el ancla,
  // sin insertar un <span> vacío en el flujo del layout.
  if (children === undefined) {
    return tooltipPortal || null;
  }

  return (
    <span
      ref={triggerRef}
      className={`${styles.container} ${className}`.trim()}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      style={{
        display: "inline-flex",
        alignItems: "center",
        position: "relative",
        ...style,
      }}
      {...props}
    >
      {children}
      {tooltipPortal}
    </span>
  );
};

export default ModalTooltip;