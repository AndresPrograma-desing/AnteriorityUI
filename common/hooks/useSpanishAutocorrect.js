import { useCallback, useMemo, useRef } from 'react';
import {
  WORD_SEPARATORS,
  createSpanishAutocorrector,
  extractWordBeforeOffset,
} from '../autocorrect/index.js';

const NON_PROSE_INPUT_TYPES = new Set([
  'password',
  'email',
  'url',
  'number',
  'search',
  'tel',
  'date',
  'datetime-local',
  'month',
  'week',
  'time',
  'color',
  'file',
  'hidden',
  'range',
  'checkbox',
  'radio',
]);

const NAVIGATION_KEYS = new Set([
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
  'PageUp',
  'PageDown',
  'Escape',
]);

const BLOCKED_INPUT_TYPES = new Set([
  'insertFromPaste',
  'insertFromPasteAsQuotation',
  'insertFromDrop',
  'insertReplacementText',
  'historyUndo',
  'historyRedo',
  'deleteContentBackward',
  'deleteContentForward',
  'deleteByCut',
  'deleteByDrag',
  'deleteWordBackward',
  'deleteWordForward',
  'deleteSoftLineBackward',
  'deleteSoftLineForward',
  'deleteHardLineBackward',
  'deleteHardLineForward',
]);

/**
 * Normaliza la prop `autoCorrect` de los componentes de entrada:
 * - `true`: activa la autocorrección en español con configuración por defecto.
 * - `{ enabled?, customDictionary?, ignoreWords?, replacements?, onAutoCorrect?, onRevert? }`:
 *   activa la autocorrección con opciones personalizadas (salvo `enabled: false`).
 * - `'on' | 'off'` (string): se reenvía como atributo nativo HTML sin activar el motor JS.
 * - `false | undefined`: desactivado.
 */
export function normalizeAutocorrectProp(autoCorrect, inputType) {
  if (typeof autoCorrect === 'string') {
    return {
      enabled: false,
      nativeAutoCorrect: autoCorrect,
      options: undefined,
    };
  }

  const isTypeAllowed = !inputType || !NON_PROSE_INPUT_TYPES.has(String(inputType).toLowerCase());

  if (autoCorrect === true) {
    return {
      enabled: isTypeAllowed,
      nativeAutoCorrect: isTypeAllowed ? 'off' : undefined,
      options: {},
    };
  }

  if (autoCorrect && typeof autoCorrect === 'object') {
    const enabled = autoCorrect.enabled !== false && isTypeAllowed;
    return {
      enabled,
      nativeAutoCorrect: enabled ? 'off' : undefined,
      options: autoCorrect,
    };
  }

  return {
    enabled: false,
    nativeAutoCorrect: undefined,
    options: undefined,
  };
}

function setNativeInputValue(element, nextValue) {
  const proto =
    element instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
  if (descriptor?.set) {
    descriptor.set.call(element, nextValue);
  } else {
    element.value = nextValue;
  }
}

function restoreSelectionLater(element, expectedValue, caretPos) {
  const apply = () => {
    if (
      typeof document !== 'undefined' &&
      document.activeElement === element &&
      element.value === expectedValue
    ) {
      try {
        element.setSelectionRange(caretPos, caretPos);
      } catch {
        // Algunos tipos de input no soportan setSelectionRange.
      }
    }
  };
  if (typeof queueMicrotask === 'function') queueMicrotask(apply);
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(apply);
}

function isInsideNonAutocorrectElement(node, root) {
  let curr = node?.nodeType === Node.TEXT_NODE ? node.parentElement : node;
  while (curr && curr !== root) {
    const tag = curr.tagName?.toLowerCase();
    if (tag === 'code' || tag === 'pre' || curr.getAttribute?.('contenteditable') === 'false') {
      return true;
    }
    curr = curr.parentElement;
  }
  return false;
}

function setCollapsedRange(node, offset) {
  const selection = window.getSelection?.();
  if (!selection) return;
  const range = document.createRange();
  const safeOffset = Math.max(0, Math.min(offset, node.data.length));
  range.setStart(node, safeOffset);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

/**
 * Hook reutilizable de autocorrección ortográfica en tiempo real en español.
 * Soporta `<input type="text">`, `<textarea>` y elementos `contentEditable`.
 */
const useSpanishAutocorrect = ({
  enabled = true,
  customDictionary,
  ignoreWords,
  replacements,
  onAutoCorrect,
  onRevert,
} = {}) => {
  const isPastingRef = useRef(false);
  const isDispatchingRef = useRef(false);
  const lastCorrectionRef = useRef(null);
  const suppressedRef = useRef(null);

  const onAutoCorrectRef = useRef(onAutoCorrect);
  onAutoCorrectRef.current = onAutoCorrect;
  const onRevertRef = useRef(onRevert);
  onRevertRef.current = onRevert;

  const customKey = Array.isArray(customDictionary) ? customDictionary.join('\u0000') : '';
  const ignoreKey = Array.isArray(ignoreWords) ? ignoreWords.join('\u0000') : '';
  const replacementsKey = replacements && typeof replacements === 'object'
    ? JSON.stringify(replacements)
    : '';

  const engine = useMemo(() => {
    if (!enabled) return null;
    return createSpanishAutocorrector({
      customDictionary,
      ignoreWords,
      replacements,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, customKey, ignoreKey, replacementsKey]);

  const reset = useCallback(() => {
    lastCorrectionRef.current = null;
    suppressedRef.current = null;
    isPastingRef.current = false;
  }, []);

  const notifyInputChange = useCallback((el, event, userOnChange) => {
    if (typeof userOnChange === 'function') {
      const synthetic = {
        ...event,
        type: 'change',
        target: el,
        currentTarget: el,
        nativeEvent: event?.nativeEvent ?? event,
      };
      userOnChange(synthetic);
      return;
    }
    if (typeof Event === 'function') {
      isDispatchingRef.current = true;
      try {
        el.dispatchEvent(new Event('input', { bubbles: true }));
      } finally {
        isDispatchingRef.current = false;
      }
    }
  }, []);

  const applyInputCorrectionAtEnd = useCallback(
    (el, wordEnd, separator, event, userOnChange) => {
      if (!engine || !el) return null;
      const value = el.value;
      const extracted = extractWordBeforeOffset(value, wordEnd);
      if (!extracted) {
        lastCorrectionRef.current = null;
        return null;
      }

      const { word, start, end } = extracted;

      // Respetar palabra recién revertida con Backspace en el mismo contexto inmediato.
      const suppressed = suppressedRef.current;
      if (
        suppressed &&
        suppressed.mode === 'input' &&
        suppressed.start === start &&
        suppressed.word === word
      ) {
        lastCorrectionRef.current = null;
        return null;
      }

      const corrected = engine.correct(word);
      if (!corrected || corrected === word) {
        lastCorrectionRef.current = null;
        if (suppressed && (suppressed.start !== start || suppressed.word !== word)) {
          suppressedRef.current = null;
        }
        return null;
      }

      const nextValue = value.slice(0, start) + corrected + value.slice(end);
      const nextCaret = start + corrected.length + separator.length;

      setNativeInputValue(el, nextValue);
      try {
        el.setSelectionRange(nextCaret, nextCaret);
      } catch {
        // Ignorar en elementos sin soporte de selección.
      }
      restoreSelectionLater(el, nextValue, nextCaret);

      lastCorrectionRef.current = {
        mode: 'input',
        original: word,
        corrected,
        start,
        separator,
        caretAfter: nextCaret,
      };
      suppressedRef.current = null;

      onAutoCorrectRef.current?.({
        original: word,
        corrected,
        separator,
        start,
        end: start + corrected.length,
      });

      if (userOnChange && event?.type === 'keydown') {
        notifyInputChange(el, event, userOnChange);
      } else if (!userOnChange && event?.type === 'keydown') {
        notifyInputChange(el, event, null);
      }

      return { nextValue, nextCaret, original: word, corrected };
    },
    [engine, notifyInputChange],
  );

  // Corrige la palabra inmediatamente anterior al cursor de un <input>/<textarea> antes de un envío
  // por teclado (ej. Enter en ChatComposer o ChatWindow) y devuelve el nuevo texto si hubo cambio.
  const flushInputElement = useCallback(
    (el, event, userOnChange) => {
      if (!enabled || !engine || !el) return null;
      const caret = el.selectionStart;
      if (typeof caret !== 'number' || caret !== el.selectionEnd || caret === 0) return null;
      return applyInputCorrectionAtEnd(el, caret, '', event, userOnChange);
    },
    [enabled, engine, applyInputCorrectionAtEnd],
  );

  const createInputHandlers = useCallback(
    ({ onChange, onKeyDown, onPaste } = {}) => {
      if (!enabled) {
        return { onChange, onKeyDown, onPaste };
      }

      const handlePaste = (event) => {
        isPastingRef.current = true;
        lastCorrectionRef.current = null;
        if (typeof queueMicrotask === 'function') {
          queueMicrotask(() => {
            isPastingRef.current = false;
          });
        } else {
          setTimeout(() => {
            isPastingRef.current = false;
          }, 0);
        }
        onPaste?.(event);
      };

      const handleKeyDown = (event) => {
        const el = event.target;
        if (event.nativeEvent?.isComposing || event.isComposing) {
          onKeyDown?.(event);
          return;
        }

        const isInputEl =
          el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;

        if (isInputEl && NAVIGATION_KEYS.has(event.key)) {
          lastCorrectionRef.current = null;
          onKeyDown?.(event);
          return;
        }

        // Escenario 4: Backspace inmediato tras una autocorrección revierte a la palabra original
        // y evita volver a autocorregirla en el mismo contexto inmediato.
        if (
          isInputEl &&
          event.key === 'Backspace' &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          lastCorrectionRef.current?.mode === 'input'
        ) {
          const last = lastCorrectionRef.current;
          const caret = el.selectionStart;
          const value = el.value;
          const expectedEnd = last.start + last.corrected.length + last.separator.length;

          if (
            caret === el.selectionEnd &&
            caret === last.caretAfter &&
            value.slice(last.start, last.start + last.corrected.length) === last.corrected &&
            value.slice(last.start + last.corrected.length, expectedEnd) === last.separator
          ) {
            event.preventDefault();
            const restoredValue =
              value.slice(0, last.start) + last.original + value.slice(expectedEnd);
            const restoredCaret = last.start + last.original.length;

            setNativeInputValue(el, restoredValue);
            try {
              el.setSelectionRange(restoredCaret, restoredCaret);
            } catch {
              // Ignorar
            }
            restoreSelectionLater(el, restoredValue, restoredCaret);

            lastCorrectionRef.current = null;
            suppressedRef.current = {
              mode: 'input',
              start: last.start,
              word: last.original,
            };

            onRevertRef.current?.({
              original: last.original,
              revertedFrom: last.corrected,
              start: last.start,
            });

            notifyInputChange(el, event, onChange);
            return;
          }
          lastCorrectionRef.current = null;
        }

        // Enter en <input type="text"> (no inserta '\n' ni dispara onChange): corregir antes de enviar.
        if (
          el instanceof HTMLInputElement &&
          event.key === 'Enter' &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          const caret = el.selectionStart;
          if (typeof caret === 'number' && caret === el.selectionEnd && caret > 0) {
            applyInputCorrectionAtEnd(el, caret, '', event, onChange);
          }
        }

        onKeyDown?.(event);
      };

      const handleChange = (event) => {
        if (isDispatchingRef.current) {
          onChange?.(event);
          return;
        }

        const nativeEvent = event.nativeEvent;
        const inputType = nativeEvent?.inputType;

        if (
          isPastingRef.current ||
          nativeEvent?.isComposing ||
          (inputType && BLOCKED_INPUT_TYPES.has(inputType))
        ) {
          lastCorrectionRef.current = null;
          onChange?.(event);
          return;
        }

        const el = event.target;
        const value = el?.value;
        const caret = el?.selectionStart;

        if (
          typeof value === 'string' &&
          typeof caret === 'number' &&
          caret > 0 &&
          caret === el.selectionEnd
        ) {
          const sep = value[caret - 1];
          // En inserciones de texto normal o salto de línea, solo evaluamos al detectar separador.
          const isAllowedType =
            !inputType ||
            inputType === 'insertText' ||
            inputType === 'insertLineBreak' ||
            inputType === 'insertParagraph';

          if (isAllowedType && WORD_SEPARATORS.has(sep)) {
            applyInputCorrectionAtEnd(el, caret - 1, sep, event, null);
          } else {
            lastCorrectionRef.current = null;
          }
        } else {
          lastCorrectionRef.current = null;
        }

        onChange?.(event);
      };

      return {
        onChange: handleChange,
        onKeyDown: handleKeyDown,
        onPaste: handlePaste,
      };
    },
    [enabled, applyInputCorrectionAtEnd, notifyInputChange],
  );

  // Corrige la palabra en el nodo de texto actual de un contentEditable justo antes de un offset.
  const applyContentEditableCorrection = useCallback(
    (root, node, wordEnd, separator, { afterEnter = false } = {}) => {
      if (!engine || !node || node.nodeType !== Node.TEXT_NODE) return null;
      if (isInsideNonAutocorrectElement(node, root)) return null;

      const text = node.data;
      const extracted = extractWordBeforeOffset(text, wordEnd);
      if (!extracted) {
        lastCorrectionRef.current = null;
        return null;
      }

      const { word, start, end } = extracted;

      const suppressed = suppressedRef.current;
      if (
        suppressed &&
        suppressed.mode === 'contenteditable' &&
        suppressed.node === node &&
        suppressed.start === start &&
        suppressed.word === word
      ) {
        lastCorrectionRef.current = null;
        return null;
      }

      const corrected = engine.correct(word);
      if (!corrected || corrected === word) {
        lastCorrectionRef.current = null;
        if (suppressed && (suppressed.node !== node || suppressed.start !== start || suppressed.word !== word)) {
          suppressedRef.current = null;
        }
        return null;
      }

      // Uso seguro de CharacterData.replaceData (sin innerHTML) para preservar el resto del DOM.
      node.replaceData(start, end - start, corrected);
      const nextCaret = start + corrected.length + separator.length;
      setCollapsedRange(node, nextCaret);

      lastCorrectionRef.current = {
        mode: 'contenteditable',
        node,
        original: word,
        corrected,
        start,
        separator,
        caretAfter: nextCaret,
        afterEnter,
      };
      suppressedRef.current = null;

      onAutoCorrectRef.current?.({
        original: word,
        corrected,
        separator: afterEnter ? '\n' : separator,
        start,
        end: start + corrected.length,
      });

      return { original: word, corrected, start, nextCaret };
    },
    [engine],
  );

  const flushContentEditable = useCallback(
    (root, { afterEnter = false } = {}) => {
      if (!enabled || !engine || !root) return null;
      const selection = window.getSelection?.();
      if (!selection || !selection.rangeCount) return null;
      const range = selection.getRangeAt(0);
      if (!range.collapsed || !root.contains(range.startContainer)) return null;
      const node = range.startContainer;
      if (node.nodeType !== Node.TEXT_NODE || range.startOffset === 0) return null;
      return applyContentEditableCorrection(root, node, range.startOffset, '', { afterEnter });
    },
    [enabled, engine, applyContentEditableCorrection],
  );

  const createContentEditableHandlers = useCallback(
    ({ onInput, onKeyDown, onPaste, onEmit } = {}) => {
      if (!enabled) {
        return { onInput, onKeyDown, onPaste };
      }

      const handlePaste = (event) => {
        isPastingRef.current = true;
        lastCorrectionRef.current = null;
        if (typeof queueMicrotask === 'function') {
          queueMicrotask(() => {
            isPastingRef.current = false;
          });
        } else {
          setTimeout(() => {
            isPastingRef.current = false;
          }, 0);
        }
        onPaste?.(event);
      };

      const handleKeyDown = (event) => {
        const root = event.currentTarget;
        if (event.nativeEvent?.isComposing || event.isComposing) {
          onKeyDown?.(event);
          return;
        }

        if (NAVIGATION_KEYS.has(event.key)) {
          lastCorrectionRef.current = null;
          onKeyDown?.(event);
          return;
        }

        // Escenario 4 en contentEditable: Backspace inmediato tras autocorrección.
        if (
          event.key === 'Backspace' &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey &&
          lastCorrectionRef.current?.mode === 'contenteditable'
        ) {
          const last = lastCorrectionRef.current;
          const selection = window.getSelection?.();
          const range = selection?.rangeCount ? selection.getRangeAt(0) : null;

          if (range?.collapsed && last.node.isConnected && root.contains(last.node)) {
            const expectedEnd = last.start + last.corrected.length + last.separator.length;
            const currentWord = last.node.data.slice(last.start, last.start + last.corrected.length);
            const currentSep = last.node.data.slice(last.start + last.corrected.length, expectedEnd);

            const isDirectMatch =
              range.startContainer === last.node &&
              range.startOffset === last.caretAfter &&
              currentWord === last.corrected &&
              currentSep === last.separator;

            // También cubre Backspace justo después de Enter (<br> o nuevo bloque) en contentEditable.
            let lineBreakToRemove = null;
            if (!isDirectMatch && last.afterEnter && currentWord === last.corrected) {
              const container = range.startContainer;
              const offset = range.startOffset;
              if (container.nodeType === Node.ELEMENT_NODE && offset > 0) {
                const prevChild = container.childNodes[offset - 1];
                if (prevChild?.nodeName === 'BR' && prevChild.previousSibling === last.node) {
                  lineBreakToRemove = prevChild;
                }
              } else if (
                container.nodeType === Node.ELEMENT_NODE &&
                offset === 0 &&
                container !== root &&
                (container.textContent === '' || container.innerHTML === '<br>')
              ) {
                lineBreakToRemove = container;
              }
            }

            if (isDirectMatch || lineBreakToRemove) {
              event.preventDefault();
              if (lineBreakToRemove) lineBreakToRemove.remove();
              last.node.replaceData(last.start, expectedEnd - last.start, last.original);
              setCollapsedRange(last.node, last.start + last.original.length);

              lastCorrectionRef.current = null;
              suppressedRef.current = {
                mode: 'contenteditable',
                node: last.node,
                start: last.start,
                word: last.original,
              };

              onRevertRef.current?.({
                original: last.original,
                revertedFrom: last.corrected,
                start: last.start,
              });

              onEmit?.();
              return;
            }
          }
          lastCorrectionRef.current = null;
        }

        // Enter en contentEditable: corrige la palabra previa al cursor antes del salto o envío.
        if (event.key === 'Enter' && !event.ctrlKey && !event.metaKey && !event.altKey) {
          const result = flushContentEditable(root, { afterEnter: true });
          if (result) onEmit?.();
        }

        onKeyDown?.(event);
      };

      const handleInput = (event) => {
        const root = event.currentTarget;
        const nativeEvent = event.nativeEvent;
        const inputType = nativeEvent?.inputType;

        if (
          !isPastingRef.current &&
          !nativeEvent?.isComposing &&
          (!inputType || !BLOCKED_INPUT_TYPES.has(inputType))
        ) {
          const selection = window.getSelection?.();
          const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
          if (
            range?.collapsed &&
            root.contains(range.startContainer) &&
            range.startContainer.nodeType === Node.TEXT_NODE &&
            range.startOffset > 0
          ) {
            const node = range.startContainer;
            const sep = node.data[range.startOffset - 1];
            const isAllowedType =
              !inputType ||
              inputType === 'insertText' ||
              inputType === 'insertLineBreak' ||
              inputType === 'insertParagraph';

            if (isAllowedType && WORD_SEPARATORS.has(sep)) {
              applyContentEditableCorrection(root, node, range.startOffset - 1, sep);
            } else {
              lastCorrectionRef.current = null;
            }
          } else {
            lastCorrectionRef.current = null;
          }
        } else {
          lastCorrectionRef.current = null;
        }

        onInput?.(event);
      };

      return {
        onInput: handleInput,
        onKeyDown: handleKeyDown,
        onPaste: handlePaste,
      };
    },
    [enabled, applyContentEditableCorrection, flushContentEditable],
  );

  return {
    enabled,
    engine,
    createInputHandlers,
    createContentEditableHandlers,
    flushInputElement,
    flushContentEditable,
    reset,
  };
};

export default useSpanishAutocorrect;
