import { CORE_WORDS_RAW, EXTRA_LEMMAS_ENCODED } from './dictionaryData.js';

// Separadores que confirman el fin de una palabra (incluye NBSP U+00A0 usado por contentEditable).
export const WORD_SEPARATORS = new Set([
  ' ',
  '\u00A0',
  '.',
  ',',
  ';',
  ':',
  '!',
  '?',
  '\n',
  '\r',
  ')',
  ']',
  '}',
  '"',
  "'",
  '»',
  '”',
  '’',
]);

const SPANISH_LETTER_RE = /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]$/;
const SPANISH_WORD_RE = /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]+$/;
const VALID_LEADING_BOUNDARY_RE = /^[\s(["'{«“‘¡¿—–*`~]$/;
const MIXED_INTERNAL_CASE_RE = /[a-záéíóúüñ][A-ZÁÉÍÓÚÜÑ]|[A-ZÁÉÍÓÚÜÑ]{2,}[a-záéíóúüñ]/;

// Errores tipográficos muy frecuentes de 3 letras sin ambigüedad con siglas comunes.
const SHORT_UNAMBIGUOUS_TYPOS = new Map([
  ['qeu', 'que'],
  ['lso', 'los'],
  ['lsa', 'las'],
  ['cno', 'con'],
  ['pra', 'para'],
  ['cmo', 'como'],
  ['tdo', 'todo'],
]);

// Límite de palabras más frecuentes indexadas en el índice SymSpell de 1 borrado
// para mantener el uso de memoria acotado y evitar sugerencias con palabras arcaicas.
const SYMSPELL_INDEX_LIMIT = 25000;
const PHONETIC_INDEX_LIMIT = 22000;
const SHORT_WORD_MAX_RANK = 8000;
const MAX_DELETE_BUCKET = 8;

const PRODUCTIVE_PREFIXES = [
  'contra', 'sobre', 'super', 'inter', 'multi', 'micro', 'macro', 'extra',
  'ultra', 'hiper', 'pseudo', 'auto', 'anti', 'post', 'semi', 'tele',
  'meta', 'sub', 'pre', 'des', 're', 'co',
];

const ENCLITIC_SUFFIXES = [
  'selos', 'selas', 'melos', 'melas', 'telos', 'telas', 'noslo', 'nosla',
  'selo', 'sela', 'melo', 'mela', 'telo', 'tela',
  'los', 'las', 'les', 'nos', 'me', 'te', 'se', 'lo', 'la', 'le',
];

const REGULAR_VERB_ENDINGS = [
  ['aríamos', 'ar'], ['eríamos', 'er'], ['iríamos', 'ir'],
  ['ábamos', 'ar'], ['íamos', 'er'], ['íamos', 'ir'],
  ['áramos', 'ar'], ['iéramos', 'er'], ['iéramos', 'ir'],
  ['aremos', 'ar'], ['eremos', 'er'], ['iremos', 'ir'],
  ['asteis', 'ar'], ['isteis', 'er'], ['isteis', 'ir'],
  ['arías', 'ar'], ['erías', 'er'], ['irías', 'ir'],
  ['aría', 'ar'], ['ería', 'er'], ['iría', 'ir'],
  ['ando', 'ar'], ['iendo', 'er'], ['iendo', 'ir'],
];

export function foldDiacritics(str) {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Clave fonética simplificada del español (seseo/ceceo, yeísmo, b/v, g/j, h muda, qu/k/c)
// para corregir errores ortográficos clásicos de distancia 2 como "nesecito" -> "necesito"
// o "desicion" -> "decisión" en O(1).
function spanishPhoneticKey(lower) {
  let s = foldDiacritics(lower);
  s = s.replace(/ch/g, 'C');
  s = s.replace(/h/g, '');
  s = s.replace(/qu(?=[ei])/g, 'k');
  s = s.replace(/c(?=[ei])/g, 's');
  s = s.replace(/z/g, 's');
  s = s.replace(/x/g, 's');
  s = s.replace(/v/g, 'b');
  s = s.replace(/g(?=[ei])/g, 'j');
  s = s.replace(/ll/g, 'y');
  s = s.replace(/c/g, 'k');
  s = s.replace(/(.)\1+/g, '$1');
  return s;
}

function damerauLevenshtein(a, b, maxDist = 2) {
  const la = a.length;
  const lb = b.length;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (a === b) return 0;

  const prev2 = new Int16Array(lb + 1);
  const prev1 = new Int16Array(lb + 1);
  const curr = new Int16Array(lb + 1);

  for (let j = 0; j <= lb; j += 1) prev1[j] = j;

  for (let i = 1; i <= la; i += 1) {
    curr[0] = i;
    let rowMin = i;
    const ai = a.charCodeAt(i - 1);
    const aiPrev = i > 1 ? a.charCodeAt(i - 2) : -1;

    for (let j = 1; j <= lb; j += 1) {
      const bj = b.charCodeAt(j - 1);
      const cost = ai === bj ? 0 : 1;
      let v = prev1[j] + 1;
      const ins = curr[j - 1] + 1;
      if (ins < v) v = ins;
      const sub = prev1[j - 1] + cost;
      if (sub < v) v = sub;

      if (i > 1 && j > 1 && ai === b.charCodeAt(j - 2) && aiPrev === bj) {
        const trans = prev2[j - 2] + cost;
        if (trans < v) v = trans;
      }

      curr[j] = v;
      if (v < rowMin) rowMin = v;
    }

    if (rowMin > maxDist) return maxDist + 1;

    for (let j = 0; j <= lb; j += 1) {
      prev2[j] = prev1[j];
      prev1[j] = curr[j];
    }
  }

  return prev1[lb];
}

function decodeFrontCoded(encoded) {
  if (!encoded) return [];
  const tokens = encoded.split(' ');
  const out = new Array(tokens.length);
  let prev = '';
  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const prefixLen = parseInt(token[0], 36);
    const word = prev.slice(0, prefixLen) + token.slice(1);
    out[i] = word;
    prev = word;
  }
  return out;
}

// Singleton perezoso: solo construye el índice en memoria la primera vez que se usa
// autocorrección. Quien no activa `autoCorrect` paga 0 ms de CPU y 0 bytes de índice.
let sharedBaseIndex = null;

function getBaseIndex() {
  if (sharedBaseIndex) return sharedBaseIndex;

  const coreWords = CORE_WORDS_RAW.split(' ');
  const extraLemmas = decodeFrontCoded(EXTRA_LEMMAS_ENCODED);

  const validWords = new Set(coreWords);
  for (let i = 0; i < extraLemmas.length; i += 1) {
    validWords.add(extraLemmas[i]);
  }

  const wordRank = new Map();
  const foldedMap = new Map();
  const phoneticMap = new Map();
  const deleteMap = new Map();

  for (let i = 0; i < coreWords.length; i += 1) {
    const word = coreWords[i];
    wordRank.set(word, i);

    const folded = foldDiacritics(word);
    if (!foldedMap.has(folded)) {
      foldedMap.set(folded, word);
    }

    if (i < PHONETIC_INDEX_LIMIT && word.length >= 4) {
      const pk = spanishPhoneticKey(word);
      const bucket = phoneticMap.get(pk);
      if (bucket === undefined) {
        phoneticMap.set(pk, i);
      } else if (typeof bucket === 'number') {
        if (bucket !== i) phoneticMap.set(pk, [bucket, i]);
      } else if (bucket.length < 6) {
        bucket.push(i);
      }
    }

    if (i < SYMSPELL_INDEX_LIMIT && folded.length >= 3) {
      for (let j = 0; j < folded.length; j += 1) {
        const del = folded.slice(0, j) + folded.slice(j + 1);
        const bucket = deleteMap.get(del);
        if (bucket === undefined) {
          deleteMap.set(del, i);
        } else if (typeof bucket === 'number') {
          if (bucket !== i) deleteMap.set(del, [bucket, i]);
        } else if (bucket.length < MAX_DELETE_BUCKET) {
          bucket.push(i);
        }
      }
    }
  }

  // También registrar lemas extra en foldedMap solo si su forma sin tilde no existía ya,
  // para poder restaurar tildes en palabras menos frecuentes (ej. "ortografico" -> "ortográfico").
  for (let i = 0; i < extraLemmas.length; i += 1) {
    const word = extraLemmas[i];
    const folded = foldDiacritics(word);
    if (!foldedMap.has(folded)) {
      foldedMap.set(folded, word);
    }
  }

  sharedBaseIndex = {
    coreWords,
    validWords,
    wordRank,
    foldedMap,
    phoneticMap,
    deleteMap,
  };
  return sharedBaseIndex;
}

// Reconoce flexiones regulares válidas del español (plurales, género, adverbios -mente,
// prefijos productivos, verbos con pronombres enclíticos y tiempos regulares) para no
// alterar palabras españolas válidas poco frecuentes.
function isValidMorphologicalSpanish(lower, validWords) {
  const len = lower.length;
  if (len < 4) return false;

  // Plurales regulares (-s, -es, -ces -> -z)
  if (lower.endsWith('s') && validWords.has(lower.slice(0, -1))) return true;
  if (lower.endsWith('es') && len >= 5) {
    const stem = lower.slice(0, -2);
    if (validWords.has(stem)) return true;
    if (lower.endsWith('ces') && validWords.has(`${lower.slice(0, -3)}z`)) return true;
    if (lower.endsWith('ciones') && validWords.has(`${lower.slice(0, -6)}ción`)) return true;
    if (lower.endsWith('siones') && validWords.has(`${lower.slice(0, -6)}sión`)) return true;
  }

  // Flexión de género en adjetivos/sustantivos (-a/-o, -as/-os)
  if (len >= 5) {
    if (lower.endsWith('a') && validWords.has(`${lower.slice(0, -1)}o`)) return true;
    if (lower.endsWith('as') && validWords.has(`${lower.slice(0, -2)}o`)) return true;
    if (lower.endsWith('os') && validWords.has(`${lower.slice(0, -2)}o`)) return true;
  }

  // Adverbios en -mente (ej. "ortográficamente")
  if (lower.endsWith('mente') && len >= 8) {
    const base = lower.slice(0, -5);
    if (validWords.has(base)) return true;
    if (base.endsWith('a') && validWords.has(`${base.slice(0, -1)}o`)) return true;
  }

  // Prefijos productivos (ej. "autocorrección", "deshabilitar", "multiusuario")
  for (let i = 0; i < PRODUCTIVE_PREFIXES.length; i += 1) {
    const prefix = PRODUCTIVE_PREFIXES[i];
    if (lower.startsWith(prefix) && len - prefix.length >= 4) {
      const rest = lower.slice(prefix.length);
      if (validWords.has(rest)) return true;
      if (rest.endsWith('s') && validWords.has(rest.slice(0, -1))) return true;
    }
  }

  // Verbos con pronombres enclíticos (ej. "implementarle", "enviárselo", "diciéndole")
  if (len >= 6) {
    for (let i = 0; i < ENCLITIC_SUFFIXES.length; i += 1) {
      const clitic = ENCLITIC_SUFFIXES[i];
      if (lower.endsWith(clitic) && len - clitic.length >= 4) {
        const stem = lower.slice(0, -clitic.length);
        if (validWords.has(stem)) return true;
        // Al añadir enclíticos se agrega tilde gráfica al infinitivo/gerundio (enviár+selo -> enviar)
        const strippedStem = foldDiacritics(stem);
        if (strippedStem !== stem && validWords.has(strippedStem)) return true;
      }
    }
  }

  // Conjugaciones regulares comunes de infinitivos presentes en el diccionario (ej. "caminábamos")
  if (len >= 6) {
    for (let i = 0; i < REGULAR_VERB_ENDINGS.length; i += 1) {
      const [ending, inf] = REGULAR_VERB_ENDINGS[i];
      if (lower.endsWith(ending) && len - ending.length >= 2) {
        if (validWords.has(lower.slice(0, -ending.length) + inf)) return true;
      }
    }
  }

  return false;
}

export function preserveCase(original, suggestion) {
  if (!original || !suggestion) return suggestion;

  const upperOrig = original.toLocaleUpperCase('es');
  const lowerOrig = original.toLocaleLowerCase('es');

  if (original.length >= 2 && original === upperOrig && original !== lowerOrig) {
    return suggestion.toLocaleUpperCase('es');
  }

  const first = original[0];
  if (first === first.toLocaleUpperCase('es') && first !== first.toLocaleLowerCase('es')) {
    return suggestion[0].toLocaleUpperCase('es') + suggestion.slice(1);
  }

  return suggestion;
}

// Extrae la palabra en español inmediatamente anterior a `endOffset` en `text`, validando que
// el carácter previo al inicio sea un delimitador legítimo (evita tocar URLs, emails, paths,
// hashtags, identificadores snake_case o números pegados).
export function extractWordBeforeOffset(text, endOffset) {
  if (typeof text !== 'string' || endOffset <= 0 || endOffset > text.length) return null;

  let start = endOffset;
  while (start > 0 && SPANISH_LETTER_RE.test(text[start - 1])) {
    start -= 1;
  }

  if (start === endOffset) return null;

  if (start > 0 && !VALID_LEADING_BOUNDARY_RE.test(text[start - 1])) {
    return null;
  }

  return {
    word: text.slice(start, endOffset),
    start,
    end: endOffset,
  };
}

function normalizeWordList(list) {
  if (!Array.isArray(list)) return [];
  return list
    .filter((w) => typeof w === 'string' && w.trim().length > 0)
    .map((w) => w.trim());
}

/**
 * Crea una instancia de autocorrector ortográfico en español.
 * Reutiliza un único índice base en memoria y aplica diccionarios personalizados por instancia.
 */
export function createSpanishAutocorrector({
  customDictionary = [],
  ignoreWords = [],
  replacements = null,
} = {}) {
  const customTerms = normalizeWordList(customDictionary);
  const customExactLower = new Set();
  const customFoldedMap = new Map();
  for (const term of customTerms) {
    const lower = term.toLocaleLowerCase('es');
    customExactLower.add(lower);
    const folded = foldDiacritics(lower);
    if (!customFoldedMap.has(folded)) {
      customFoldedMap.set(folded, term);
    }
  }

  const ignoredLower = new Set(
    normalizeWordList(ignoreWords).map((w) => w.toLocaleLowerCase('es')),
  );

  const customReplacements = new Map();
  if (replacements && typeof replacements === 'object') {
    for (const [key, val] of Object.entries(replacements)) {
      if (typeof key === 'string' && typeof val === 'string' && key.trim() && val.trim()) {
        customReplacements.set(key.trim().toLocaleLowerCase('es'), val.trim());
      }
    }
  }

  const isValidWord = (word) => {
    if (typeof word !== 'string' || !word) return false;
    const lower = word.toLocaleLowerCase('es');
    if (ignoredLower.has(lower) || customExactLower.has(lower)) return true;
    const base = getBaseIndex();
    if (base.validWords.has(lower)) return true;
    return isValidMorphologicalSpanish(lower, base.validWords);
  };

  const correct = (word) => {
    if (typeof word !== 'string' || word.length < 2) return null;
    if (!SPANISH_WORD_RE.test(word)) return null;

    const lower = word.toLocaleLowerCase('es');

    // Palabras excluidas o del diccionario personalizado exacto: nunca se alteran.
    if (ignoredLower.has(lower) || customExactLower.has(lower)) return null;

    // Reemplazos explícitos configurados por el consumidor (respetando mayúscula inicial).
    if (customReplacements.has(lower)) {
      const target = customReplacements.get(lower);
      return target === word ? null : preserveCase(word, target);
    }

    const folded = foldDiacritics(lower);

    // Coincidencia por tildes/ñ en diccionario personalizado del consumidor (incluso en marcas CamelCase).
    const customFoldHit = customFoldedMap.get(folded);
    if (customFoldHit) {
      const resolved = MIXED_INTERNAL_CASE_RE.test(customFoldHit)
        ? customFoldHit
        : preserveCase(word, customFoldHit);
      return resolved === word ? null : resolved;
    }

    // Respetar camelCase / PascalCase de identificadores y marcas (ej. AnteriorityUI, useState).
    if (MIXED_INTERNAL_CASE_RE.test(word)) return null;

    const base = getBaseIndex();

    // Escenario 3 y regla de homófonos: si la palabra existe exactamente en español, jamás se modifica.
    if (base.validWords.has(lower)) {
      return null;
    }

    // Nivel 1: restauración exacta de tildes, diéresis o ñ en O(1) (ej. "Espana" -> "España",
    // "cancion" -> "canción", "despues" -> "después", "pinguino" -> "pingüino").
    // Se evalúa ANTES de la morfología por prefijos para evitar falsos splits como "des" + "pues".
    const foldHit = base.foldedMap.get(folded);
    if (foldHit) {
      const resolved = preserveCase(word, foldHit);
      return resolved === word ? null : resolved;
    }

    // Flexiones morfológicas válidas del español (plurales, género, -mente, enclíticos, conjugaciones).
    if (isValidMorphologicalSpanish(lower, base.validWords)) {
      return null;
    }

    // Siglas en mayúsculas cortas (DNI, PDF, API, HTML, JSON, etc.) sin match exacto de tilde: respetar.
    const isAllCaps = word === word.toLocaleUpperCase('es') && word !== lower;
    if (isAllCaps && word.length <= 4) return null;

    // Palabras de 2-3 letras: solo errores tipográficos muy comunes sin ambigüedad con siglas.
    if (word.length <= 3) {
      const shortHit = SHORT_UNAMBIGUOUS_TYPOS.get(folded);
      return shortHit ? preserveCase(word, shortHit) : null;
    }

    // Nivel 2 + Nivel 3 unificados:
    // - SymSpell de 1 borrado sobre formas sin tildes -> todas las inserciones, eliminaciones,
    //   sustituciones y transposiciones adyacentes (DL = 1) en < 1 ms.
    // - Índice fonético del español (b/v, c/s/z, g/j, h, ll/y, x) -> errores ortográficos
    //   clásicos de DL <= 2 ("nesecito" -> "necesito", "desicion" -> "decisión").
    // Se evalúan juntos priorizando menor distancia DL, coincidencia de primera letra y frecuencia.
    const symSpellCandidates = new Set();
    const addSymBucket = (bucket) => {
      if (bucket === undefined) return;
      if (typeof bucket === 'number') {
        symSpellCandidates.add(bucket);
      } else {
        for (let i = 0; i < bucket.length; i += 1) symSpellCandidates.add(bucket[i]);
      }
    };

    addSymBucket(base.deleteMap.get(folded));
    for (let j = 0; j < folded.length; j += 1) {
      const del = folded.slice(0, j) + folded.slice(j + 1);
      const exactFold = base.foldedMap.get(del);
      if (exactFold !== undefined) {
        const exactRank = base.wordRank.get(exactFold);
        if (exactRank !== undefined) symSpellCandidates.add(exactRank);
      }
      addSymBucket(base.deleteMap.get(del));
    }

    const maxAllowedRank = word.length === 4 ? SHORT_WORD_MAX_RANK : SYMSPELL_INDEX_LIMIT;
    let bestWord = null;
    let bestScore = Infinity;

    for (const idx of symSpellCandidates) {
      if (idx > maxAllowedRank) continue;
      const cand = base.coreWords[idx];
      const candFolded = foldDiacritics(cand);
      const dist = damerauLevenshtein(folded, candFolded, 1);
      if (dist > 1) continue;

      const sameFirstPenalty = folded[0] === candFolded[0] ? 0 : 3500;
      const lenPenalty = Math.abs(folded.length - candFolded.length) * 600;
      const score = dist * 100000 + idx + sameFirstPenalty + lenPenalty;

      if (score < bestScore) {
        bestScore = score;
        bestWord = cand;
      }
    }

    const pk = spanishPhoneticKey(lower);
    const phoneticBucket = base.phoneticMap.get(pk);
    if (phoneticBucket !== undefined) {
      const indices = typeof phoneticBucket === 'number' ? [phoneticBucket] : phoneticBucket;
      for (let i = 0; i < indices.length; i += 1) {
        const idx = indices[i];
        const cand = base.coreWords[idx];
        const candFolded = foldDiacritics(cand);
        const dist = damerauLevenshtein(folded, candFolded, 2);
        if (dist > 2) continue;

        const sameFirstPenalty = folded[0] === candFolded[0] ? 0 : 3500;
        const lenPenalty = Math.abs(folded.length - candFolded.length) * 600;
        // Pequeño bono fonético cuando la primera letra coincide (ej. "haver" -> "haber" antes que "hacer").
        const phoneticBonus = sameFirstPenalty === 0 ? -1500 : 0;
        const score = dist * 100000 + idx + sameFirstPenalty + lenPenalty + phoneticBonus;

        if (score < bestScore) {
          bestScore = score;
          bestWord = cand;
        }
      }
    }

    if (!bestWord) return null;
    const resolved = preserveCase(word, bestWord);
    return resolved === word ? null : resolved;
  };

  return {
    correct,
    isValidWord,
  };
}

let defaultAutocorrector = null;

function getDefaultAutocorrector() {
  if (!defaultAutocorrector) {
    defaultAutocorrector = createSpanishAutocorrector();
  }
  return defaultAutocorrector;
}

export function correctSpanishWord(word, options) {
  if (!options) return getDefaultAutocorrector().correct(word);
  return createSpanishAutocorrector(options).correct(word);
}

export function isValidSpanishWord(word, options) {
  if (!options) return getDefaultAutocorrector().isValidWord(word);
  return createSpanishAutocorrector(options).isValidWord(word);
}
