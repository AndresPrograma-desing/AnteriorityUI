import { DEFAULT_MARKDOWN_TOOL_LABELS } from './constants';
import { ZWSP, createImageNode, sanitizeColor, sanitizeImageUrl, sanitizeUrl } from './richComposerUtils';

// Comandos DOM modulares para el editor visual (WYSIWYG) de ChatComposer.
// Operan directamente sobre la selección del `contentEditable` sin pasar por `innerHTML`
// ni reconstruir todo el árbol en cada pulsación.

export function getRangeInEditor(editor) {
  if (!editor || typeof window === 'undefined') return null;
  const selection = window.getSelection();
  if (!selection?.rangeCount) return null;
  const range = selection.getRangeAt(0);
  return editor.contains(range.commonAncestorContainer) ? range : null;
}

export function saveEditorRange(editor) {
  const range = getRangeInEditor(editor);
  return range ? range.cloneRange() : null;
}

export function setCaretAt(node, offset) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange();
  range.setStart(node, offset);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}

export function selectElementContents(element) {
  const selection = window.getSelection();
  if (!selection || !element) return;
  const range = document.createRange();
  range.selectNodeContents(element);
  selection.removeAllRanges();
  selection.addRange(range);
}

export function placeCaretAfter(element) {
  const doc = element.ownerDocument;
  const anchor = doc.createTextNode(ZWSP);
  element.after(anchor);
  setCaretAt(anchor, 1);
}

function ensureSafeEditableRange(editor, range) {
  if (!editor || !range) return range;
  const startNode = range.startContainer;
  const startEl = startNode?.nodeType === Node.ELEMENT_NODE ? startNode : startNode?.parentElement;
  const containerTag = startEl?.tagName;

  // Evita insertar contenido como hijo directo de TABLE / THEAD / TBODY / TR
  // (lo que desalineaba columnas creando celdas anónimas fuera de <td>/<th>).
  if (containerTag === 'TR' || containerTag === 'THEAD' || containerTag === 'TBODY' || containerTag === 'TABLE') {
    const fallbackCell =
      startEl.children?.[Math.min(range.startOffset, Math.max(0, startEl.children.length - 1))]?.closest?.('td, th') ||
      startEl.querySelector?.('td, th') ||
      startEl.closest?.('table')?.querySelector('tbody td, th');
    if (fallbackCell) {
      const safe = editor.ownerDocument.createRange();
      safe.selectNodeContents(fallbackCell);
      safe.collapse(false);
      const sel = window.getSelection();
      sel?.removeAllRanges();
      sel?.addRange(safe);
      return safe;
    }
  }
  return range;
}

export function restoreEditorRange(editor, savedRange) {
  if (!editor) return null;
  editor.focus();
  const selection = window.getSelection();
  if (!selection) return null;

  if (savedRange && editor.contains(savedRange.commonAncestorContainer)) {
    selection.removeAllRanges();
    selection.addRange(savedRange);
    return ensureSafeEditableRange(editor, savedRange);
  }

  const live = getRangeInEditor(editor);
  if (live) return ensureSafeEditableRange(editor, live);

  const fallback = document.createRange();
  fallback.selectNodeContents(editor);
  fallback.collapse(false);
  selection.removeAllRanges();
  selection.addRange(fallback);
  return ensureSafeEditableRange(editor, fallback);
}

function closestBlockInEditor(editor, node) {
  let current = node?.nodeType === Node.ELEMENT_NODE ? node : node?.parentElement;
  while (current && current !== editor) {
    if (
      current.parentElement === editor &&
      ['P', 'DIV', 'H1', 'H2', 'H3', 'BLOCKQUOTE', 'PRE', 'UL', 'OL', 'TABLE'].includes(current.tagName)
    ) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

export function applyInlineFormat(editor, savedRange, { tagName, defaultText = '', dataset = {}, style = {} }) {
  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  const wrapper = doc.createElement(tagName);
  Object.entries(dataset).forEach(([key, val]) => {
    if (val !== undefined && val !== null) wrapper.dataset[key] = String(val);
  });
  Object.entries(style).forEach(([key, val]) => {
    if (val !== undefined && val !== null) wrapper.style[key] = val;
  });

  if (!range.collapsed) {
    const contents = range.extractContents();
    wrapper.appendChild(contents);
    range.insertNode(wrapper);
    placeCaretAfter(wrapper);
    return true;
  }

  // Sin selección: inserta el nodo con texto guía seleccionado o listo para escribir directamente en ese formato.
  const textNode = doc.createTextNode(defaultText || ZWSP);
  wrapper.appendChild(textNode);
  range.insertNode(wrapper);
  if (defaultText) {
    selectElementContents(wrapper);
  } else {
    setCaretAt(textNode, 1);
  }
  return true;
}

export function applyColorFormat(
  editor,
  savedRange,
  color,
  defaultText = DEFAULT_MARKDOWN_TOOL_LABELS.colorDefaultText
) {
  const safeColor = sanitizeColor(color);
  if (!safeColor) return false;
  return applyInlineFormat(editor, savedRange, {
    tagName: 'span',
    defaultText,
    dataset: { mdColor: safeColor },
    style: { color: safeColor },
  });
}

export function applyBlockFormat(
  editor,
  savedRange,
  tagName,
  defaultText = DEFAULT_MARKDOWN_TOOL_LABELS.codeDefaultText
) {
  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  const targetTag = tagName.toUpperCase();
  const block = closestBlockInEditor(editor, range.startContainer);

  // Si ya es del mismo tipo (ej. H1 -> clic en H1), lo devuelve a párrafo normal.
  const nextTag = block && block.tagName === targetTag ? 'p' : tagName.toLowerCase();

  if (block && block.tagName !== 'TABLE' && block.tagName !== 'UL' && block.tagName !== 'OL') {
    const replacement = doc.createElement(nextTag);
    if (nextTag === 'pre') {
      const code = doc.createElement('code');
      code.textContent = block.textContent || defaultText;
      replacement.appendChild(code);
      block.replaceWith(replacement);
      selectElementContents(code);
      return true;
    }
    while (block.firstChild) replacement.appendChild(block.firstChild);
    if (!replacement.firstChild) replacement.appendChild(doc.createElement('br'));
    block.replaceWith(replacement);
    const endRange = doc.createRange();
    endRange.selectNodeContents(replacement);
    endRange.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(endRange);
    return true;
  }

  const newBlock = doc.createElement(nextTag);
  if (nextTag === 'pre') {
    const code = doc.createElement('code');
    code.textContent = !range.collapsed ? range.toString() : defaultText;
    if (!range.collapsed) range.deleteContents();
    newBlock.appendChild(code);
    editor.appendChild(newBlock);
    const trailing = doc.createElement('p');
    trailing.appendChild(doc.createElement('br'));
    editor.appendChild(trailing);
    selectElementContents(code);
    return true;
  }

  if (!range.collapsed) {
    newBlock.appendChild(range.extractContents());
  } else {
    newBlock.appendChild(doc.createElement('br'));
  }
  editor.appendChild(newBlock);
  setCaretAt(newBlock, 0);
  return true;
}

export function applyListFormat(editor, savedRange, listTag = 'ul') {
  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  const block = closestBlockInEditor(editor, range.startContainer);

  if (block && (block.tagName === 'UL' || block.tagName === 'OL')) {
    // Si es la misma lista, la convierte en párrafos; si cambia ul <-> ol, cambia el tipo.
    if (block.tagName.toLowerCase() === listTag.toLowerCase()) {
      const frag = doc.createDocumentFragment();
      let lastP = null;
      Array.from(block.children).forEach((li) => {
        const p = doc.createElement('p');
        while (li.firstChild) p.appendChild(li.firstChild);
        if (!p.firstChild) p.appendChild(doc.createElement('br'));
        frag.appendChild(p);
        lastP = p;
      });
      block.replaceWith(frag);
      if (lastP) setCaretAt(lastP, lastP.childNodes.length);
      return true;
    }

    const swapped = doc.createElement(listTag);
    while (block.firstChild) swapped.appendChild(block.firstChild);
    block.replaceWith(swapped);
    const firstLi = swapped.querySelector('li');
    if (firstLi) setCaretAt(firstLi, firstLi.childNodes.length);
    return true;
  }

  const list = doc.createElement(listTag);
  const li = doc.createElement('li');
  if (block && block.tagName !== 'TABLE') {
    while (block.firstChild) li.appendChild(block.firstChild);
    if (!li.firstChild) li.appendChild(doc.createElement('br'));
    list.appendChild(li);
    block.replaceWith(list);
  } else {
    if (!range.collapsed) {
      li.appendChild(range.extractContents());
    } else {
      li.appendChild(doc.createElement('br'));
    }
    list.appendChild(li);
    editor.appendChild(list);
  }
  setCaretAt(li, li.childNodes.length);
  return true;
}

export function insertEditableTable(
  editor,
  savedRange,
  columnLabels = DEFAULT_MARKDOWN_TOOL_LABELS.tableColumnLabels,
  rowLabels = DEFAULT_MARKDOWN_TOOL_LABELS.tableRowLabels
) {
  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  const table = doc.createElement('table');
  const thead = doc.createElement('thead');
  const headTr = doc.createElement('tr');
  columnLabels.forEach((colLabel) => {
    const th = doc.createElement('th');
    th.textContent = colLabel;
    headTr.appendChild(th);
  });
  thead.appendChild(headTr);
  table.appendChild(thead);

  const tbody = doc.createElement('tbody');
  const bodyTr = doc.createElement('tr');
  columnLabels.forEach((_, idx) => {
    const td = doc.createElement('td');
    td.textContent = rowLabels[idx] ?? '';
    if (!td.textContent) td.appendChild(doc.createElement('br'));
    bodyTr.appendChild(td);
  });
  tbody.appendChild(bodyTr);
  table.appendChild(tbody);

  const trailingP = doc.createElement('p');
  trailingP.appendChild(doc.createElement('br'));

  const currentBlock = closestBlockInEditor(editor, range.startContainer);
  if (currentBlock && currentBlock.parentElement === editor) {
    currentBlock.after(table, trailingP);
  } else {
    editor.appendChild(table);
    editor.appendChild(trailingP);
  }

  const firstCell = table.querySelector('tbody td') || table.querySelector('th');
  if (firstCell) selectElementContents(firstCell);
  return true;
}

export function insertRichLink(editor, savedRange, url, label) {
  const safeHref = sanitizeUrl(url);
  if (!safeHref) return false;

  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  const a = doc.createElement('a');
  a.href = safeHref;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';

  const selected = !range.collapsed ? range.toString() : '';
  if (!range.collapsed) range.deleteContents();
  a.textContent = (label && label.trim()) || selected || safeHref;

  range.insertNode(a);
  placeCaretAfter(a);
  return true;
}

export function insertRichImage(editor, savedRange, url, alt = '', imageOptions = {}) {
  const safeSrc = sanitizeImageUrl(url);
  if (!safeSrc) return false;

  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  if (!range.collapsed) range.deleteContents();
  const imgWrap = createImageNode(doc, safeSrc, alt, imageOptions);
  range.insertNode(imgWrap);
  placeCaretAfter(imgWrap);
  return true;
}

export function insertRichTextOrNode(editor, savedRange, valueOrNode) {
  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;

  const doc = editor.ownerDocument;
  if (!range.collapsed) range.deleteContents();

  if (typeof valueOrNode === 'string') {
    const textNode = doc.createTextNode(valueOrNode);
    range.insertNode(textNode);
    setCaretAt(textNode, textNode.data.length);
    return true;
  }

  if (valueOrNode) {
    const isFragment = valueOrNode.nodeType === Node.DOCUMENT_FRAGMENT_NODE;
    const lastInserted = isFragment ? valueOrNode.lastChild : valueOrNode;
    range.insertNode(valueOrNode);
    if (lastInserted) {
      if (lastInserted.nodeType === Node.TEXT_NODE) {
        setCaretAt(lastInserted, lastInserted.data.length);
      } else if (lastInserted.parentNode) {
        placeCaretAfter(lastInserted);
      }
    }
    return true;
  }
  return false;
}

const TOP_LEVEL_BLOCK_TAGS = new Set([
  'P',
  'DIV',
  'H1',
  'H2',
  'H3',
  'BLOCKQUOTE',
  'PRE',
  'UL',
  'OL',
  'TABLE',
]);

function hasMeaningfulNodes(el) {
  if (!el) return false;
  return Array.from(el.childNodes).some((node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.data.replaceAll(ZWSP, '').trim().length > 0;
    return node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR';
  });
}

function flattenFragmentForInlineCell(doc, fragment) {
  const inlineFrag = doc.createDocumentFragment();
  const blocks = Array.from(fragment.childNodes);
  blocks.forEach((node, idx) => {
    if (idx > 0) inlineFrag.appendChild(doc.createTextNode(' '));
    if (node.nodeType === Node.ELEMENT_NODE && TOP_LEVEL_BLOCK_TAGS.has(node.tagName)) {
      while (node.firstChild) inlineFrag.appendChild(node.firstChild);
    } else {
      inlineFrag.appendChild(node);
    }
  });
  return inlineFrag;
}

/**
 * Inserta un `DocumentFragment` generado por `buildFragmentFromMarkdown` respetando
 * la jerarquía de bloques del editor:
 * - Si el fragmento es un único `<p>` inline, desenvuelve sus hijos y los inserta en el cursor.
 * - Si contiene bloques (`<table>`, `<ul>`, `<ol>`, `<h1>-<h3>`, `<pre>`, `<blockquote>` o varios `<p>`),
 *   los inserta como hermanos de nivel superior (nunca anida una `<table>` o `<p>` dentro de un `<li>` o `<p>`).
 */
export function insertRichFragment(editor, savedRange, fragment) {
  if (!editor || !fragment || fragment.childNodes.length === 0) return false;

  const doc = editor.ownerDocument;
  const children = Array.from(fragment.childNodes);

  // Caso inline puro: un solo <p> sin bloques complejos dentro -> insertar inline en el cursor.
  const isSingleParagraph =
    children.length === 1 &&
    children[0].nodeType === Node.ELEMENT_NODE &&
    children[0].tagName === 'P';

  if (isSingleParagraph) {
    const inlineFrag = doc.createDocumentFragment();
    const singleP = children[0];
    while (singleP.firstChild) {
      if (singleP.firstChild.nodeType === Node.ELEMENT_NODE && singleP.firstChild.tagName === 'BR' && singleP.childNodes.length === 1) {
        singleP.firstChild.remove();
        continue;
      }
      inlineFrag.appendChild(singleP.firstChild);
    }
    if (inlineFrag.childNodes.length === 0) return false;
    return insertRichTextOrNode(editor, savedRange, inlineFrag);
  }

  const range = restoreEditorRange(editor, savedRange);
  if (!range) return false;
  if (!range.collapsed) range.deleteContents();

  // Dentro de una celda de tabla, evitamos anidar bloques/tablas rompiendo la grilla.
  const startEl =
    range.startContainer.nodeType === Node.ELEMENT_NODE
      ? range.startContainer
      : range.startContainer.parentElement;
  const activeCell = startEl?.closest?.('td, th');
  if (activeCell && editor.contains(activeCell)) {
    const flattened = flattenFragmentForInlineCell(doc, fragment);
    return insertRichTextOrNode(editor, range, flattened);
  }

  const currentBlock = closestBlockInEditor(editor, range.startContainer);
  const lastInsertedBlock = children[children.length - 1];

  // Si el cursor está dentro de un bloque (<p>, <li>, <h*>, <blockquote>), extraemos
  // cualquier contenido posterior al cursor para no mezclarlo con los bloques insertados.
  let trailingFragment = null;
  if (currentBlock && currentBlock.tagName !== 'TABLE') {
    const splitHost =
      (currentBlock.tagName === 'UL' || currentBlock.tagName === 'OL')
        ? startEl?.closest?.('li')
        : currentBlock;

    if (splitHost && currentBlock.contains(splitHost)) {
      const tailRange = doc.createRange();
      tailRange.setStart(range.endContainer, range.endOffset);
      tailRange.selectNodeContents(splitHost);
      tailRange.setStart(range.endContainer, range.endOffset);
      const extracted = tailRange.extractContents();
      const tempCheck = doc.createElement('div');
      tempCheck.appendChild(extracted.cloneNode(true));
      if (hasMeaningfulNodes(tempCheck)) {
        trailingFragment = extracted;
      }
    }
  }

  const nodesToInsert = [...children];
  if (trailingFragment) {
    const tailP = doc.createElement('p');
    tailP.appendChild(trailingFragment);
    nodesToInsert.push(tailP);
  }
  if (
    currentBlock &&
    (currentBlock.tagName === 'UL' || currentBlock.tagName === 'OL')
  ) {
    const activeLi = startEl?.closest?.('li');
    if (activeLi && currentBlock.contains(activeLi) && activeLi.nextElementSibling) {
      const restList = doc.createElement(currentBlock.tagName.toLowerCase());
      while (activeLi.nextElementSibling) {
        restList.appendChild(activeLi.nextElementSibling);
      }
      nodesToInsert.push(restList);
    }
  }

  const insertAnchor =
    currentBlock && currentBlock.parentElement === editor ? currentBlock : null;

  if (insertAnchor) {
    const isEmptyBlock =
      insertAnchor.tagName !== 'TABLE' && !hasMeaningfulNodes(insertAnchor);

    if (isEmptyBlock) {
      const replaceFrag = doc.createDocumentFragment();
      nodesToInsert.forEach((n) => replaceFrag.appendChild(n));
      insertAnchor.replaceWith(replaceFrag);
    } else {
      let cursor = insertAnchor;
      nodesToInsert.forEach((n) => {
        cursor.after(n);
        cursor = n;
      });
    }
  } else {
    nodesToInsert.forEach((n) => editor.appendChild(n));
  }

  // Si el último bloque insertado es TABLE o PRE y no hay párrafo debajo, agrega uno vacío para seguir escribiendo.
  const finalNode = nodesToInsert[nodesToInsert.length - 1] || lastInsertedBlock;
  if (
    finalNode &&
    (finalNode.tagName === 'TABLE' || finalNode.tagName === 'PRE') &&
    !finalNode.nextSibling
  ) {
    const trailingP = doc.createElement('p');
    trailingP.appendChild(doc.createElement('br'));
    finalNode.after(trailingP);
    setCaretAt(trailingP, 0);
    return true;
  }

  if (finalNode) {
    if (finalNode.tagName === 'TABLE') {
      const targetCell = finalNode.querySelector('tbody td:last-child') || finalNode.querySelector('th:last-child');
      if (targetCell) {
        const endRange = doc.createRange();
        endRange.selectNodeContents(targetCell);
        endRange.collapse(false);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(endRange);
        return true;
      }
    }
    const endRange = doc.createRange();
    endRange.selectNodeContents(finalNode);
    endRange.collapse(false);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(endRange);
  }
  return true;
}

export function findActiveTableCell(editor, fallbackRange = null) {
  const range = getRangeInEditor(editor) || (fallbackRange && editor?.contains(fallbackRange.startContainer) ? fallbackRange : null);
  if (!range) return null;
  const node = range.startContainer;
  const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  const cell = el?.closest?.('td, th');
  return cell && editor.contains(cell) ? cell : null;
}

export function findActiveTable(editor, fallbackRange = null) {
  const range = getRangeInEditor(editor) || (fallbackRange && editor?.contains(fallbackRange.startContainer) ? fallbackRange : null);
  if (!range) return null;
  const node = range.startContainer;
  const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  const table = el?.closest?.('table');
  return table && editor.contains(table) ? table : null;
}

/**
 * Elimina un nodo de imagen embebida (`[data-md-image="true"]`) dejando el cursor
 * posicionado limpiamente y asegurando un `<br>` si la celda o párrafo queda vacío.
 */
export function removeRichImageNode(wrap, editor) {
  if (!wrap || !editor?.contains(wrap)) return false;
  const doc = editor.ownerDocument;
  const parent = wrap.parentElement;

  // Limpia el nodo ZWSP adyacente que usa placeCaretAfter.
  const next = wrap.nextSibling;
  if (next?.nodeType === Node.TEXT_NODE && next.data === ZWSP) {
    next.remove();
  }
  const prev = wrap.previousSibling;
  if (prev?.nodeType === Node.TEXT_NODE && prev.data === ZWSP) {
    prev.remove();
  }

  const anchorAfter = wrap.nextSibling;
  wrap.remove();

  if (parent && editor.contains(parent)) {
    const meaningfulContent = Array.from(parent.childNodes).some((node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.data.replaceAll(ZWSP, '').length > 0;
      return node.nodeType === Node.ELEMENT_NODE && node.tagName !== 'BR';
    });

    if (!meaningfulContent && ['TD', 'TH', 'P', 'LI', 'DIV', 'BLOCKQUOTE', 'H1', 'H2', 'H3'].includes(parent.tagName)) {
      if (!parent.querySelector('br')) {
        parent.replaceChildren(doc.createElement('br'));
      }
      setCaretAt(parent, 0);
      return true;
    }

    if (anchorAfter && parent.contains(anchorAfter)) {
      const idx = Array.from(parent.childNodes).indexOf(anchorAfter);
      setCaretAt(parent, Math.max(0, idx));
    } else {
      setCaretAt(parent, parent.childNodes.length);
    }
  } else {
    editor.focus();
  }
  return true;
}

/**
 * Normaliza una tabla para que todas las filas (`thead` y `tbody`) tengan el mismo
 * número de celdas y no existan nodos sueltos como hijos directos de `<tr>`.
 */
export function normalizeTableStructure(
  table,
  columnPrefix = DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix
) {
  if (!table) return false;
  const doc = table.ownerDocument;
  const rows = Array.from(table.querySelectorAll('tr'));
  if (rows.length === 0) return false;

  let mutated = false;

  // Reubica cualquier nodo suelto dentro de <tr> hacia la última celda válida (o crea una nueva).
  rows.forEach((tr, rowIdx) => {
    const isHeader = tr.parentElement?.tagName === 'THEAD' || rowIdx === 0;
    const cellTag = isHeader ? 'th' : 'td';
    Array.from(tr.childNodes).forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE && (child.tagName === 'TD' || child.tagName === 'TH')) {
        return;
      }
      if (child.nodeType === Node.TEXT_NODE && child.data.replaceAll(ZWSP, '').trim() === '') {
        child.remove();
        mutated = true;
        return;
      }
      const targetCell = tr.lastElementChild && ['TD', 'TH'].includes(tr.lastElementChild.tagName)
        ? tr.lastElementChild
        : tr.appendChild(doc.createElement(cellTag));
      targetCell.appendChild(child);
      mutated = true;
    });
  });

  const colCount = Math.max(
    ...rows.map((tr) => Array.from(tr.children).filter((el) => el.tagName === 'TD' || el.tagName === 'TH').length),
    1
  );

  rows.forEach((tr, rowIdx) => {
    const isHeader = tr.parentElement?.tagName === 'THEAD' || rowIdx === 0;
    const cellTag = isHeader ? 'th' : 'td';
    let currentCols = Array.from(tr.children).filter((el) => el.tagName === 'TD' || el.tagName === 'TH').length;
    while (currentCols < colCount) {
      const cell = doc.createElement(cellTag);
      if (isHeader) {
        cell.textContent = `${columnPrefix} ${currentCols + 1}`;
      } else {
        cell.appendChild(doc.createElement('br'));
      }
      tr.appendChild(cell);
      currentCols += 1;
      mutated = true;
    }
  });

  return mutated;
}

export function addTableRow(table, columnPrefix = DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix) {
  if (!table) return null;
  normalizeTableStructure(table, columnPrefix);
  const doc = table.ownerDocument;
  const tbody = table.querySelector('tbody') || table.appendChild(doc.createElement('tbody'));
  const colCount = table.querySelector('tr')?.children.length || 3;
  const tr = doc.createElement('tr');
  for (let i = 0; i < colCount; i += 1) {
    const td = doc.createElement('td');
    td.appendChild(doc.createElement('br'));
    tr.appendChild(td);
  }
  tbody.appendChild(tr);
  const firstTd = tr.querySelector('td');
  if (firstTd) setCaretAt(firstTd, 0);
  return tr;
}

export function addTableColumn(table, columnPrefix = DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix) {
  if (!table) return;
  normalizeTableStructure(table, columnPrefix);
  const doc = table.ownerDocument;
  const rows = Array.from(table.querySelectorAll('tr'));
  rows.forEach((tr, rowIdx) => {
    const isHeader = tr.parentElement?.tagName === 'THEAD' || rowIdx === 0;
    const cell = doc.createElement(isHeader ? 'th' : 'td');
    if (isHeader) {
      cell.textContent = `${columnPrefix} ${tr.children.length + 1}`;
    } else {
      cell.appendChild(doc.createElement('br'));
    }
    tr.appendChild(cell);
  });
}

export function removeTableColumn(
  table,
  activeCell = null,
  editor = null,
  columnPrefix = DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix
) {
  if (!table) return null;
  normalizeTableStructure(table, columnPrefix);

  const rows = Array.from(table.querySelectorAll('tr'));
  if (rows.length === 0) return null;

  const getRowCells = (tr) =>
    Array.from(tr.children).filter((el) => el.tagName === 'TD' || el.tagName === 'TH');

  const colCount = getRowCells(rows[0]).length;
  if (colCount <= 1) {
    removeTable(table, editor);
    return 'removed-table';
  }

  let targetColIdx = colCount - 1;
  let activeRowIdx = 0;

  if (activeCell && table.contains(activeCell)) {
    const activeRow = activeCell.closest('tr');
    if (activeRow) {
      const cells = getRowCells(activeRow);
      const foundIdx = cells.indexOf(activeCell);
      if (foundIdx !== -1) {
        targetColIdx = foundIdx;
        activeRowIdx = Math.max(0, rows.indexOf(activeRow));
      }
    }
  }

  rows.forEach((tr) => {
    const cells = getRowCells(tr);
    const cellToRemove = cells[targetColIdx];
    if (cellToRemove) cellToRemove.remove();
  });

  const focusRow = rows[activeRowIdx] || rows[0];
  const remainingCells = getRowCells(focusRow);
  const nextCell = remainingCells[Math.min(targetColIdx, remainingCells.length - 1)];
  if (nextCell) {
    setCaretAt(nextCell, 0);
  }
  return 'mutated';
}

export function removeTableRow(
  table,
  activeCell = null,
  editor = null,
  columnPrefix = DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix
) {
  if (!table) return null;
  normalizeTableStructure(table, columnPrefix);

  const tbody = table.querySelector('tbody');
  const bodyRows = tbody ? Array.from(tbody.querySelectorAll('tr')) : [];
  if (bodyRows.length <= 1) {
    removeTable(table, editor);
    return 'removed-table';
  }

  let targetRowIdx = bodyRows.length - 1;
  if (activeCell && tbody?.contains(activeCell)) {
    const activeRow = activeCell.closest('tr');
    const foundIdx = activeRow ? bodyRows.indexOf(activeRow) : -1;
    if (foundIdx !== -1) {
      targetRowIdx = foundIdx;
    }
  }

  const rowToRemove = bodyRows[targetRowIdx];
  const nextRow = bodyRows[targetRowIdx + 1] || bodyRows[targetRowIdx - 1];
  rowToRemove?.remove();

  const focusCell = nextRow?.querySelector('td, th');
  if (focusCell) {
    setCaretAt(focusCell, 0);
  }
  return 'mutated';
}

export function removeTable(table, editor) {
  if (!table) return;
  const nextFocus = table.nextElementSibling || table.previousElementSibling;
  table.remove();
  if (nextFocus && editor?.contains(nextFocus)) {
    setCaretAt(nextFocus, 0);
  } else if (editor) {
    const doc = editor.ownerDocument;
    if (!editor.firstChild) {
      const p = doc.createElement('p');
      p.appendChild(doc.createElement('br'));
      editor.appendChild(p);
      setCaretAt(p, 0);
    } else {
      editor.focus();
    }
  }
}

function isCaretAtCellEdge(cell, range, edge) {
  if (!cell || !range?.collapsed) return false;
  const probe = cell.ownerDocument.createRange();
  probe.selectNodeContents(cell);
  if (edge === 'start') {
    probe.setEnd(range.startContainer, range.startOffset);
  } else {
    probe.setStart(range.endContainer, range.endOffset);
  }
  const frag = probe.cloneContents();
  if (frag.querySelector('img, span[data-md-image], span[data-md-icon]')) return false;
  return frag.textContent.replaceAll(ZWSP, '').length === 0;
}

function findAdjacentImageNode(editor, range, direction) {
  if (!range?.collapsed) return null;
  let container = range.startContainer;
  let offset = range.startOffset;

  const isIgnorableText = (node) =>
    node?.nodeType === Node.TEXT_NODE && node.data.replaceAll(ZWSP, '') === '';

  if (container.nodeType === Node.TEXT_NODE) {
    const beforeOrAfter =
      direction === 'prev'
        ? container.data.slice(0, offset).replaceAll(ZWSP, '')
        : container.data.slice(offset).replaceAll(ZWSP, '');
    if (beforeOrAfter.length > 0) return null;

    let sibling = direction === 'prev' ? container.previousSibling : container.nextSibling;
    while (sibling && isIgnorableText(sibling)) {
      sibling = direction === 'prev' ? sibling.previousSibling : sibling.nextSibling;
    }
    return sibling?.nodeType === Node.ELEMENT_NODE && sibling.dataset?.mdImage === 'true' ? sibling : null;
  }

  if (container.nodeType === Node.ELEMENT_NODE && editor.contains(container)) {
    let idx = direction === 'prev' ? offset - 1 : offset;
    let candidate = container.childNodes[idx];
    while (candidate && isIgnorableText(candidate)) {
      idx += direction === 'prev' ? -1 : 1;
      candidate = container.childNodes[idx];
    }
    return candidate?.nodeType === Node.ELEMENT_NODE && candidate.dataset?.mdImage === 'true'
      ? candidate
      : null;
  }

  return null;
}

/**
 * Maneja `Backspace` / `Delete` sobre imágenes embebidas (para borrarlas limpiamente)
 * y en los límites de celdas `<td>`/`<th>` (evitando que el navegador borre o fusione celdas
 * y desalinee la tabla).
 * Devuelve `'mutated'` si modificó el DOM, `'blocked'` si solo previno el comportamiento nativo,
 * o `null` si el evento debe continuar normalmente.
 */
export function handleRichDeleteKey(editor, event) {
  if (event.key !== 'Backspace' && event.key !== 'Delete') return null;
  const range = getRangeInEditor(editor);
  if (!range) return null;

  const startEl =
    range.startContainer.nodeType === Node.ELEMENT_NODE
      ? range.startContainer
      : range.startContainer.parentElement;
  const endEl =
    range.endContainer.nodeType === Node.ELEMENT_NODE
      ? range.endContainer
      : range.endContainer.parentElement;

  const startCell = startEl?.closest?.('td, th');
  const endCell = endEl?.closest?.('td, th');

  // Si la selección abarca múltiples celdas de la misma tabla:
  // - si abarca toda la tabla y todas las celdas ya están vacías, elimina la tabla completa;
  // - si no, limpia el contenido de las celdas seleccionadas preservando la estructura.
  if (!range.collapsed && startCell && endCell && startCell !== endCell) {
    const table = startCell.closest('table');
    if (table && table === endCell.closest('table') && editor.contains(table)) {
      event.preventDefault();
      const doc = editor.ownerDocument;
      const cells = Array.from(table.querySelectorAll('th, td'));
      const from = cells.indexOf(startCell);
      const to = cells.indexOf(endCell);
      const low = Math.min(from, to);
      const high = Math.max(from, to);
      const coversWholeTable = low === 0 && high === cells.length - 1;
      const allCellsEmpty = cells.every((c) => !hasMeaningfulNodes(c));

      if (coversWholeTable && allCellsEmpty) {
        removeTable(table, editor);
        return 'mutated';
      }

      for (let i = low; i <= high; i += 1) {
        cells[i].replaceChildren(doc.createElement('br'));
      }
      setCaretAt(cells[low], 0);
      return 'mutated';
    }
  }

  // Eliminación directa de imagen adyacente con Backspace / Delete.
  if (range.collapsed) {
    const direction = event.key === 'Backspace' ? 'prev' : 'next';
    const adjacentImage = findAdjacentImageNode(editor, range, direction);
    if (adjacentImage) {
      event.preventDefault();
      removeRichImageNode(adjacentImage, editor);
      return 'mutated';
    }

    // Evita que Backspace al inicio o Delete al final de una celda rompa la tabla.
    if (startCell && editor.contains(startCell)) {
      const edge = event.key === 'Backspace' ? 'start' : 'end';
      if (isCaretAtCellEdge(startCell, range, edge)) {
        event.preventDefault();
        return 'blocked';
      }
    }
  }

  return null;
}

/**
 * Permite navegar entre celdas de una tabla con Tab / Shift+Tab,
 * y agrega automáticamente una nueva fila al presionar Tab en la última celda.
 */
export function handleTableTabNavigation(
  editor,
  event,
  columnPrefix = DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix
) {
  if (event.key !== 'Tab') return false;
  const range = getRangeInEditor(editor);
  if (!range) return false;
  const node = range.startContainer;
  const el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  const cell = el?.closest?.('td, th');
  const table = cell?.closest?.('table');
  if (!cell || !table || !editor.contains(table)) return false;

  event.preventDefault();
  const cells = Array.from(table.querySelectorAll('th, td'));
  const idx = cells.indexOf(cell);
  if (idx === -1) return true;

  if (event.shiftKey) {
    if (idx > 0) selectElementContents(cells[idx - 1]);
    return true;
  }

  if (idx + 1 < cells.length) {
    selectElementContents(cells[idx + 1]);
  } else {
    addTableRow(table, columnPrefix);
  }
  return true;
}
