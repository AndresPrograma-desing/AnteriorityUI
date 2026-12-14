// Entrypoint público para la utilidad de autocorrección ortográfica en español:
//   import { useSpanishAutocorrect } from 'anteriority-ui/utils/autocorrect';
//   import { createSpanishAutocorrector, correctSpanishWord, isValidSpanishWord } from 'anteriority-ui/utils/autocorrect';
export {
  default as useSpanishAutocorrect,
  normalizeAutocorrectProp,
} from '../common/hooks/useSpanishAutocorrect.js';
export {
  WORD_SEPARATORS,
  createSpanishAutocorrector,
  correctSpanishWord,
  isValidSpanishWord,
  extractWordBeforeOffset,
  foldDiacritics,
  preserveCase,
} from '../common/autocorrect/index.js';
