import { useEffect, useRef, useCallback } from 'react';
import { HOLD_INITIAL_DELAY_MS, HOLD_REPEAT_INTERVAL_MS } from './Constants';

// Repite `callback` mientras el usuario mantiene presionado el botón (mouse o touch).
// Un click corto o Enter/Space dispara una sola vez vía `onClick`; mantener presionado
// espera HOLD_INITIAL_DELAY_MS y luego repite cada HOLD_REPEAT_INTERVAL_MS sin doble disparo al soltar.
export const useHoldRepeat = (callback, disabled = false) => {
  const callbackRef = useRef(callback);
  const delayRef = useRef(null);
  const intervalRef = useRef(null);
  const didHoldRef = useRef(false);

  callbackRef.current = callback;

  const stop = useCallback(() => {
    if (delayRef.current) {
      clearTimeout(delayRef.current);
      delayRef.current = null;
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    }
  }, []);

  useEffect(() => {
    if (disabled) stop();
  }, [disabled, stop]);

  useEffect(() => stop, [stop]);

  const onPointerDown = useCallback((e) => {
    if (disabled) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    stop();
    didHoldRef.current = false;
    if (typeof window !== 'undefined') {
      window.addEventListener('pointerup', stop);
      window.addEventListener('pointercancel', stop);
    }
    delayRef.current = setTimeout(() => {
      didHoldRef.current = true;
      callbackRef.current?.();
      intervalRef.current = setInterval(() => {
        callbackRef.current?.();
      }, HOLD_REPEAT_INTERVAL_MS);
    }, HOLD_INITIAL_DELAY_MS);
  }, [disabled, stop]);

  const onClick = useCallback((e) => {
    if (disabled) return;
    if (didHoldRef.current) {
      didHoldRef.current = false;
      e.preventDefault();
      return;
    }
    callbackRef.current?.();
  }, [disabled]);

  return {
    onClick,
    onPointerDown,
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onBlur: stop,
  };
};
