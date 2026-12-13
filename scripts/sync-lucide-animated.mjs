// Descarga y sincroniza el catálogo oficial de lucide-animated (https://lucide-animated.com,
// licencia MIT) hacia screens/components/AnimatedIcons/icons/*.jsx en JSX puro (sin TypeScript,
// Tailwind ni @/lib/utils), generando también el barrel y el manifiesto.
//
// Uso:
//   pnpm sync-lucide-animated
//   node scripts/sync-lucide-animated.mjs
import { transform } from 'esbuild';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const animatedDir = path.join(rootDir, 'screens', 'components', 'AnimatedIcons');
const iconsDir = path.join(animatedDir, 'icons');

const REGISTRY_URL = 'https://lucide-animated.com/r/registry.json';
const ITEM_URL = (name) => `https://lucide-animated.com/r/${encodeURIComponent(name)}.json`;
const CONCURRENCY = 16;
const MAX_RETRIES = 3;

async function fetchJsonWithRetry(url) {
  let lastErr;
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < MAX_RETRIES) {
        await new Promise((r) => setTimeout(r, 300 * attempt));
      }
    }
  }
  throw lastErr;
}

function extractExportNames(code) {
  const names = new Set();
  const blockRe = /export\s*\{([^}]+)\}/g;
  let match;
  while ((match = blockRe.exec(code)) !== null) {
    for (const part of match[1].split(',')) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const aliasParts = cleaned.split(/\s+as\s+/);
      names.add((aliasParts[1] || aliasParts[0]).trim());
    }
  }
  const declRe = /export\s+(?:const|function|class)\s+([A-Za-z0-9_$]+)/g;
  while ((match = declRe.exec(code)) !== null) {
    names.add(match[1]);
  }
  return [...names];
}

async function convertTsxToJsx(tsxSource, name) {
  let source = tsxSource
    .replace(/\r\n/g, '\n')
    .replace(/from\s+["']@\/lib\/utils["']/g, "from '../utils'");

  const unexpectedAlias = source.match(/from\s+["']@\/[^"']+["']/g);
  if (unexpectedAlias) {
    throw new Error(`Icon "${name}" has unexpected alias imports: ${unexpectedAlias.join(', ')}`);
  }

  const result = await transform(source, {
    loader: 'tsx',
    jsx: 'preserve',
    format: 'esm',
    target: 'es2020',
  });

  // esbuild preserva 'use client' pero a veces deja líneas en blanco extra; normalizamos.
  const jsxCode = `// Source: lucide-animated (${name}) — MIT License (ver ../NOTICE)\n${result.code.trim()}\n`;
  const exports = extractExportNames(jsxCode);
  if (exports.length === 0) {
    throw new Error(`Icon "${name}" produced no named exports.`);
  }
  return { jsxCode, exports };
}

async function runPool(items, worker, limit) {
  const results = new Array(items.length);
  let cursor = 0;

  async function next() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, next));
  return results;
}

async function main() {
  console.log(`Fetching registry: ${REGISTRY_URL}`);
  const registry = await fetchJsonWithRetry(REGISTRY_URL);
  const items = Array.isArray(registry?.items) ? registry.items : [];
  if (items.length === 0) {
    throw new Error('Registry returned 0 items.');
  }

  // Filtramos entradas válidas ordenadas alfabéticamente por nombre.
  const iconNames = items
    .map((item) => item?.name)
    .filter((name) => typeof name === 'string' && /^[a-z0-9-]+$/.test(name))
    .sort((a, b) => a.localeCompare(b));

  console.log(`Downloading and converting ${iconNames.length} animated icons...`);

  await rm(iconsDir, { recursive: true, force: true });
  await mkdir(iconsDir, { recursive: true });

  const unexpectedDeps = new Set();
  const seenExports = new Map();

  const entries = await runPool(
    iconNames,
    async (name) => {
      const item = await fetchJsonWithRetry(ITEM_URL(name));
      for (const dep of item.dependencies || []) {
        if (dep !== 'motion') unexpectedDeps.add(`${name}:${dep}`);
      }
      const file = item.files?.[0];
      if (!file?.content) {
        throw new Error(`Icon "${name}" missing file content.`);
      }
      const { jsxCode, exports } = await convertTsxToJsx(file.content, name);
      await writeFile(path.join(iconsDir, `${name}.jsx`), jsxCode, 'utf8');
      return { name, exports };
    },
    CONCURRENCY
  );

  if (unexpectedDeps.size > 0) {
    console.warn('Warning: unexpected dependencies found:', [...unexpectedDeps]);
  }

  const barrelLines = [
    '// Barrel generado automáticamente por scripts/sync-lucide-animated.mjs.',
    '// Fuente: lucide-animated (MIT License, ver ./NOTICE).',
    '// Los re-exports nombrados permiten tree-shaking con sideEffects: ["*.css"].',
    '',
  ];
  const manifestEntries = [];

  for (const { name, exports } of entries) {
    const uniqueExports = [];
    for (const exp of exports) {
      if (seenExports.has(exp)) {
        console.warn(`Skipping duplicate export "${exp}" from "${name}" (already in "${seenExports.get(exp)}")`);
        continue;
      }
      seenExports.set(exp, name);
      uniqueExports.push(exp);
    }
    if (uniqueExports.length > 0) {
      barrelLines.push(`export { ${uniqueExports.join(', ')} } from './icons/${name}';`);
      manifestEntries.push({ name, exportName: uniqueExports[0] });
    }
  }

  await writeFile(path.join(animatedDir, 'index.js'), barrelLines.join('\n') + '\n', 'utf8');

  const manifestCode = [
    '// Manifiesto generado automáticamente por scripts/sync-lucide-animated.mjs.',
    `export const ANIMATED_ICON_MANIFEST = ${JSON.stringify(manifestEntries, null, 2)};`,
    '',
  ].join('\n');
  await writeFile(path.join(animatedDir, 'manifest.js'), manifestCode, 'utf8');

  console.log(`OK: ${manifestEntries.length} animated icons synced -> screens/components/AnimatedIcons/`);
}

main().catch((err) => {
  console.error('FAIL sync-lucide-animated:', err);
  process.exit(1);
});
