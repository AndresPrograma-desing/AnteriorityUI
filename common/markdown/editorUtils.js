// Funciones puras compartidas para inserción y formato de Markdown en textareas
// (reutilizadas por MarkdownEditor y ChatComposer).

import {
  DEFAULT_MARKDOWN_TOOL_LABELS,
  MARKDOWN_TOOL_LABELS_BY_LOCALE,
} from './constants';

export function resolveMarkdownToolLabels(locale = 'es', overrides) {
  const normalized = String(locale || 'es').toLowerCase().split('-')[0];
  const base = MARKDOWN_TOOL_LABELS_BY_LOCALE[normalized] || DEFAULT_MARKDOWN_TOOL_LABELS;
  return overrides ? { ...base, ...overrides } : { ...base };
}

export function buildWrappedInsertion(value, selectionStart, selectionEnd, before, after = '', defaultText = '') {
  const safeValue = value ?? '';
  const start = Math.max(0, Math.min(selectionStart ?? safeValue.length, safeValue.length));
  const end = Math.max(start, Math.min(selectionEnd ?? start, safeValue.length));
  const selectedText = safeValue.substring(start, end);
  const textToInsert = selectedText || defaultText;

  const newContent =
    safeValue.substring(0, start) + before + textToInsert + after + safeValue.substring(end);

  const newSelectionStart = start + before.length;
  const newSelectionEnd = newSelectionStart + textToInsert.length;

  return { newContent, newSelectionStart, newSelectionEnd };
}

export function buildPlainInsertion(value, selectionStart, selectionEnd, text) {
  const safeValue = value ?? '';
  const start = Math.max(0, Math.min(selectionStart ?? safeValue.length, safeValue.length));
  const end = Math.max(start, Math.min(selectionEnd ?? start, safeValue.length));
  const newContent = safeValue.substring(0, start) + text + safeValue.substring(end);
  const newSelectionStart = start + text.length;
  return { newContent, newSelectionStart, newSelectionEnd: newSelectionStart };
}

export function buildLinePrefixInsertion(value, selectionStart, selectionEnd, prefix) {
  const safeValue = value ?? '';
  const start = Math.max(0, Math.min(selectionStart ?? safeValue.length, safeValue.length));
  const end = Math.max(start, Math.min(selectionEnd ?? start, safeValue.length));
  const lastNewline = safeValue.lastIndexOf('\n', start - 1);
  const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;

  const selectedLines = safeValue.substring(lineStart, end).split('\n');
  const prefixedLines = selectedLines.map((line) => `${prefix}${line}`).join('\n');

  const newContent = safeValue.substring(0, lineStart) + prefixedLines + safeValue.substring(end);

  return {
    newContent,
    newSelectionStart: lineStart + prefix.length,
    newSelectionEnd: lineStart + prefixedLines.length,
  };
}

const BULLET_LINE_PATTERN = /^(\s*)-\s+/;
const ORDERED_LINE_PATTERN = /^(\s*)(\d+)\.\s+/;

export function buildListContinuation(value, cursorPosition) {
  const safeValue = value ?? '';
  const cursor = Math.max(0, Math.min(cursorPosition ?? safeValue.length, safeValue.length));
  const lastNewline = safeValue.lastIndexOf('\n', cursor - 1);
  const lineStart = lastNewline === -1 ? 0 : lastNewline + 1;
  const currentLine = safeValue.substring(lineStart, cursor);

  const bulletMatch = currentLine.match(BULLET_LINE_PATTERN);
  const orderedMatch = currentLine.match(ORDERED_LINE_PATTERN);

  if (bulletMatch) {
    if (currentLine.trim() === '-') {
      const newContent = safeValue.substring(0, lineStart) + safeValue.substring(cursor);
      return { newContent, newCursorPosition: lineStart };
    }
    const newText = `\n${bulletMatch[1]}- `;
    const newContent = safeValue.substring(0, cursor) + newText + safeValue.substring(cursor);
    return { newContent, newCursorPosition: cursor + newText.length };
  }

  if (orderedMatch) {
    const num = parseInt(orderedMatch[2], 10);
    if (currentLine.trim() === `${num}.`) {
      const newContent = safeValue.substring(0, lineStart) + safeValue.substring(cursor);
      return { newContent, newCursorPosition: lineStart };
    }
    const newText = `\n${orderedMatch[1]}${num + 1}. `;
    const newContent = safeValue.substring(0, cursor) + newText + safeValue.substring(cursor);
    return { newContent, newCursorPosition: cursor + newText.length };
  }

  return null;
}

export function buildTableTemplate([col1, col2, col3], [row1, row2, row3]) {
  return `\n| ${col1} | ${col2} | ${col3} |\n| --- | --- | --- |\n| ${row1} | ${row2} | ${row3} |\n`;
}
