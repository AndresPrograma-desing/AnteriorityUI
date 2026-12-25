import { splitIconTokens } from '../../../common/icons/iconTokens';
import { OVERFLOW_TOLERANCE_PX } from './constants';

// Divide en grafemas (un emoji con modificadores/ZWJ cuenta como UNA letra) para las
// animaciones letra por letra; sin Intl.Segmenter cae a code points.
export const segmentGraphemes = (text) => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    return Array.from(
      new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
      (s) => s.segment
    );
  }
  return Array.from(text);
};

// Unidades animables del texto: cada carácter/emoji y cada {icon:...} cuentan como una.
export const toUnits = (text) =>
  splitIconTokens(text).flatMap((part) =>
    part.icon
      ? [{ icon: part.icon, color: part.color }]
      : segmentGraphemes(part.text).map((char) => ({ char }))
  );

// Resuelve el modo de truncamiento:
// - `maxLines > 1` -> truncamiento multilínea con `-webkit-line-clamp`
// - `truncate === true` o `maxLines === 1` -> truncamiento en una línea con `...`
// - `noWrap === true` -> evita saltos de línea sin cortar con `...`
export const resolveTruncationMode = ({ truncate = false, maxLines, noWrap = false }) => {
  const numericLines = typeof maxLines === 'number' && Number.isFinite(maxLines)
    ? Math.floor(maxLines)
    : null;

  if (numericLines && numericLines > 1) {
    return { singleLine: false, multiLine: numericLines, noWrap: false };
  }
  if (truncate || numericLines === 1) {
    return { singleLine: true, multiLine: null, noWrap: false };
  }
  return { singleLine: false, multiLine: null, noWrap: Boolean(noWrap) };
};

export const isElementOverflowing = (el) => {
  if (!el) return false;
  return (
    el.scrollWidth > el.clientWidth + OVERFLOW_TOLERANCE_PX ||
    el.scrollHeight > el.clientHeight + OVERFLOW_TOLERANCE_PX
  );
};
