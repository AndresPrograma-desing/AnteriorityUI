import { JSON_TOKEN_REGEX } from './constants';

export function stringifyJsonSafe(value) {
  if (value === undefined) return '{}';
  try {
    return JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
}

export function tokenizeJsonLine(line) {
  if (!line) return [{ type: 'plain', text: ' ' }];
  const tokens = [];
  let lastIndex = 0;

  for (const match of line.matchAll(JSON_TOKEN_REGEX)) {
    const start = match.index ?? 0;
    const raw = match[0];

    if (start > lastIndex) {
      tokens.push({ type: 'plain', text: line.slice(lastIndex, start) });
    }

    if (raw.startsWith('"') && raw.endsWith(':')) {
      const colonIdx = raw.lastIndexOf(':');
      tokens.push({ type: 'key', text: raw.slice(0, colonIdx) });
      tokens.push({ type: 'punct', text: raw.slice(colonIdx) });
    } else if (raw.startsWith('"')) {
      tokens.push({ type: 'string', text: raw });
    } else if (raw === 'true' || raw === 'false') {
      tokens.push({ type: 'boolean', text: raw });
    } else if (raw === 'null') {
      tokens.push({ type: 'null', text: raw });
    } else if (/^-?\d/.test(raw)) {
      tokens.push({ type: 'number', text: raw });
    } else {
      tokens.push({ type: 'punct', text: raw });
    }

    lastIndex = start + raw.length;
  }

  if (lastIndex < line.length) {
    tokens.push({ type: 'plain', text: line.slice(lastIndex) });
  }

  return tokens;
}

