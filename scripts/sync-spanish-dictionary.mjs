// Genera el diccionario español compacto y ordenado por frecuencia en
// common/autocorrect/dictionaryData.js cruzando dos fuentes abiertas:
//   1. wooorm/dictionaries (es/index.dic + es/index.aff, diccionario Hunspell RLA-ES/LibreOffice,
//      licencia MPL-1.1 / LGPL-3.0 / GPL-3.0) como autoridad ortográfica (tildes, ñ, ü y flexiones).
//   2. HermitDave FrequencyWords (es_50k.txt, licencia MIT) para ordenar las palabras válidas
//      por frecuencia real de uso en español.
//
// Uso:
//   pnpm sync-spanish-dictionary
//   node scripts/sync-spanish-dictionary.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const outDir = path.join(rootDir, 'common', 'autocorrect');

const FREQ_URL = 'https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/es/es_50k.txt';
const DIC_URL = 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/es/index.dic';
const AFF_URL = 'https://raw.githubusercontent.com/wooorm/dictionaries/main/dictionaries/es/index.aff';

const SPANISH_WORD_RE = /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]+$/;

// Términos modernos de uso frecuente (tecnología, interfaz, lingüística y topónimos
// con tilde/ñ) que garantizamos presentes incluso si no figuran en los subtítulos de 2018.
const CURATED_MODERN_WORDS = [
  'autocorrección', 'autocorregir', 'autocorrector', 'ortografía', 'ortográfico',
  'ortográfica', 'ortográficos', 'ortográficas', 'homófono', 'homófonos', 'homófona',
  'homófonas', 'delimitador', 'delimitadores', 'mayúscula', 'mayúsculas', 'minúscula',
  'minúsculas', 'párrafo', 'párrafos', 'configuración', 'configuraciones', 'notificación',
  'notificaciones', 'verificación', 'verificaciones', 'actualización', 'actualizaciones',
  'documentación', 'autenticación', 'autorización', 'validación', 'validaciones',
  'implementación', 'implementaciones', 'contraseña', 'contraseñas', 'sesión', 'sesiones',
  'navegador', 'navegadores', 'buscador', 'buscadores', 'servidor', 'servidores',
  'archivo', 'archivos', 'carpeta', 'carpetas', 'enlace', 'enlaces', 'etiqueta', 'etiquetas',
  'botón', 'botones', 'teclado', 'teclados', 'pantalla', 'pantallas', 'ratón', 'móvil',
  'móviles', 'portátil', 'portátiles', 'tableta', 'tabletas', 'escáner', 'impresora',
  'impresoras', 'españa', 'méxico', 'américa', 'bogotá', 'córdoba', 'málaga', 'cádiz',
  'parís', 'perú', 'panamá', 'canadá', 'haití', 'berlín', 'moscú', 'áfrica', 'oceanía',
  'antártida', 'pacífico', 'atlántico', 'mediterráneo', 'ávila', 'león', 'jaén', 'almería',
  'cáceres', 'castellón', 'álava', 'guipúzcoa', 'múnich', 'zúrich', 'pekín', 'sáhara',
  'líbano', 'irán', 'mónaco', 'japón', 'túnez', 'hungría', 'turquía', 'etiopía', 'ucrania',
  'bélgica', 'búlgaro', 'árabe', 'inglés', 'francés', 'alemán', 'portugués', 'japonés',
  'español', 'española', 'españoles', 'españolas',
  'pingüino', 'pingüinos', 'bilingüe', 'bilingües', 'lingüística', 'lingüístico',
  'lingüísticos', 'ambigüedad', 'ambigüedades', 'paragüero', 'lengüeta', 'agüita', 'halagüeño',
];

async function fetchText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} al descargar ${url}`);
  return res.text();
}

function parseAffixRules(affText) {
  const sfx = new Map();
  const pfx = new Map();
  const sfxCross = new Set();
  const pfxCross = new Set();

  for (const rawLine of affText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split(/\s+/);
    const type = parts[0];
    if (type !== 'SFX' && type !== 'PFX') continue;

    // Cabecera de regla: SFX <flag> <Y|N> <count>
    if (parts.length >= 4 && (parts[2] === 'Y' || parts[2] === 'N')) {
      if (parts[2] === 'Y') {
        if (type === 'SFX') sfxCross.add(parts[1]);
        else pfxCross.add(parts[1]);
      }
      continue;
    }

    if (parts.length < 5) continue;
    const flag = parts[1];
    const strip = parts[2] === '0' ? '' : parts[2];
    const addRaw = parts[3].split('/')[0];
    const add = addRaw === '0' ? '' : addRaw;
    const cond = parts[4];
    const map = type === 'SFX' ? sfx : pfx;
    if (!map.has(flag)) map.set(flag, []);
    map.get(flag).push({
      strip,
      add,
      re: cond === '.' ? null : new RegExp(type === 'SFX' ? `${cond}$` : `^${cond}`),
    });
  }

  return { sfx, pfx, sfxCross, pfxCross };
}

function expandHunspell(dicText, affText) {
  const { sfx, pfx, sfxCross, pfxCross } = parseAffixRules(affText);
  const validLower = new Set();
  const lemmas = new Set();
  const properWords = new Set();

  const lines = dicText.split(/\r?\n/).slice(1);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    const slash = line.indexOf('/');
    const base = (slash === -1 ? line : line.slice(0, slash)).split(/\s+/)[0];
    const flags = slash === -1 ? '' : line.slice(slash + 1).split(/\s+/)[0];
    if (!SPANISH_WORD_RE.test(base)) continue;

    const lowerBase = base.toLowerCase();
    validLower.add(lowerBase);
    lemmas.add(lowerBase);

    if (base[0] !== base[0].toLowerCase() && base.slice(1) === base.slice(1).toLowerCase()) {
      properWords.add(lowerBase);
    }

    const crossPrefixForms = [];
    for (const flag of flags) {
      const pRules = pfx.get(flag);
      if (pRules) {
        const allowCross = pfxCross.has(flag);
        for (const r of pRules) {
          if (!r.re || r.re.test(base)) {
            const stem = r.strip ? base.slice(r.strip.length) : base;
            const form = r.add + stem;
            validLower.add(form.toLowerCase());
            if (allowCross) crossPrefixForms.push(form);
          }
        }
      }
    }

    for (const flag of flags) {
      const sRules = sfx.get(flag);
      if (sRules) {
        const allowCross = sfxCross.has(flag);
        for (const r of sRules) {
          if (!r.re || r.re.test(base)) {
            const stem = r.strip ? base.slice(0, base.length - r.strip.length) : base;
            validLower.add((stem + r.add).toLowerCase());
          }
          if (allowCross && crossPrefixForms.length > 0) {
            for (const pf of crossPrefixForms) {
              if (!r.re || r.re.test(pf)) {
                const stem = r.strip ? pf.slice(0, pf.length - r.strip.length) : pf;
                validLower.add((stem + r.add).toLowerCase());
              }
            }
          }
        }
      }
    }
  }

  return { validLower, lemmas, properWords };
}

function encodeFrontCoded(sortedWords) {
  let prev = '';
  const encoded = [];
  for (const word of sortedWords) {
    let prefixLen = 0;
    while (
      prefixLen < prev.length &&
      prefixLen < word.length &&
      prev[prefixLen] === word[prefixLen] &&
      prefixLen < 35
    ) {
      prefixLen += 1;
    }
    encoded.push(prefixLen.toString(36) + word.slice(prefixLen));
    prev = word;
  }
  return encoded.join(' ');
}

async function main() {
  console.log('Descargando fuentes del diccionario español...');
  const [freqText, dicText, affText] = await Promise.all([
    fetchText(FREQ_URL),
    fetchText(DIC_URL),
    fetchText(AFF_URL),
  ]);

  const { validLower, lemmas, properWords } = expandHunspell(dicText, affText);
  console.log(`Hunspell expandido: ${validLower.size} formas válidas, ${lemmas.size} lemas, ${properWords.size} topónimos/propios.`);

  const ranked = [];
  const seen = new Set();

  const addWord = (word) => {
    const lw = word.toLowerCase();
    if (!lw || !SPANISH_WORD_RE.test(lw) || seen.has(lw)) return;
    seen.add(lw);
    ranked.push(lw);
  };

  for (const rawLine of freqText.trim().split(/\r?\n/)) {
    const [word] = rawLine.split(' ');
    if (!word) continue;
    const lw = word.toLowerCase();
    if (validLower.has(lw)) {
      addWord(lw);
    }
  }

  for (const word of CURATED_MODERN_WORDS) {
    addWord(word);
  }

  for (const proper of properWords) {
    addWord(proper);
  }

  // Lemas adicionales del diccionario español (no presentes en el top de frecuencia)
  // codificados con front-coding para validar palabras válidas poco frecuentes sin
  // disparar falsos positivos.
  const extraLemmas = [...lemmas].filter((w) => !seen.has(w)).sort();
  const extraLemmasEncoded = encodeFrontCoded(extraLemmas);

  await mkdir(outDir, { recursive: true });

  const coreJoined = ranked.join(' ');
  const moduleSource = `// Archivo generado por scripts/sync-spanish-dictionary.mjs — no editar a mano.
// Fuentes: HermitDave FrequencyWords es_50k (MIT) + wooorm/dictionaries es (MPL-1.1/LGPL-3.0/GPL-3.0).
// Ver common/autocorrect/NOTICE para atribución y licencias.

export const CORE_WORDS_RAW = ${JSON.stringify(coreJoined)};

export const EXTRA_LEMMAS_ENCODED = ${JSON.stringify(extraLemmasEncoded)};
`;

  const noticeText = `Spanish Autocorrect Dictionary — Attributions & Licenses
======================================================

The Spanish dictionary data in \`dictionaryData.js\` is generated by
\`scripts/sync-spanish-dictionary.mjs\` combining two open-source resources:

1. Spanish Hunspell Spelling Dictionary (\`wooorm/dictionaries/dictionaries/es\`,
   upstream Recursos Lingüísticos Abiertos del Español / LibreOffice RLA-ES)
   - Source: https://github.com/wooorm/dictionaries/tree/main/dictionaries/es
   - License: MPL-1.1 OR LGPL-3.0 OR GPL-3.0
   - Role: Authoritative Spanish orthographic word validation (diacritics, ñ, ü, inflections).

2. HermitDave FrequencyWords (\`es_50k.txt\`)
   - Source: https://github.com/hermitdave/FrequencyWords
   - License: MIT License
   - Role: Real-world Spanish word frequency ordering.
`;

  await writeFile(path.join(outDir, 'dictionaryData.js'), moduleSource, 'utf8');
  await writeFile(path.join(outDir, 'NOTICE'), noticeText, 'utf8');

  console.log(
    `OK: ${ranked.length} palabras ordenadas por frecuencia (${Buffer.byteLength(coreJoined, 'utf8')} bytes) + ` +
      `${extraLemmas.length} lemas adicionales (${Buffer.byteLength(extraLemmasEncoded, 'utf8')} bytes front-coded).`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
