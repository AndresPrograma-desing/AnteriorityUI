import React, { createElement, forwardRef, memo, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Columns2, Minus, Rows2, Trash2 } from 'lucide-react';
import ScrollBar from '../../../ScrollBar';
import Button from '../../../Button';
import Text from '../../../Text';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import { resolveIcon } from '../../../EmojiPickerModal';
import useSpanishAutocorrect, { normalizeAutocorrectProp } from '../../../../../common/hooks/useSpanishAutocorrect';
import {
  DEFAULT_MARKDOWN_IMAGE_WIDTH,
  DEFAULT_MARKDOWN_TOOL_LABELS,
  MAX_MARKDOWN_IMAGE_WIDTH,
  MIN_MARKDOWN_IMAGE_WIDTH,
} from '../../../../../common/markdown/constants';
import { clampImageWidth } from '../../../../../common/markdown/imageSizing';
import {
  buildFragmentFromMarkdown,
  containsMarkdownSyntax,
  domToRichMarkdown,
  sanitizeColor,
} from '../../../../../common/markdown/richComposerUtils';
import {
  copyMarkdownSmart,
  extractMarkdownImages,
  resolveSmartClipboardPaste,
} from '../../../../../common/markdown/smartClipboard';
import {
  addTableColumn,
  addTableRow,
  applyBlockFormat,
  applyColorFormat,
  applyInlineFormat,
  applyListFormat,
  findActiveTable,
  findActiveTableCell,
  handleRichDeleteKey,
  handleTableTabNavigation,
  insertEditableTable,
  insertRichFragment,
  insertRichImage,
  insertRichLink,
  insertRichTextOrNode,
  normalizeTableStructure,
  removeRichImageNode,
  removeTable,
  removeTableColumn,
  removeTableRow,
  saveEditorRange,
} from '../../../../../common/markdown/richDomCommands';
import styles from './index.module.css';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Crea un <span> no editable con el SVG de un ícono de react-icons validado vía resolveIcon.
// Usa DOMParser('image/svg+xml') sobre la salida controlada de renderToStaticMarkup (sin innerHTML).
function createIconDomNode(doc, name, color) {
  const Icon = resolveIcon(name);
  if (!Icon || typeof DOMParser === 'undefined') return null;

  const safeColor = color ? sanitizeColor(color) : '';
  const svgMarkup = renderToStaticMarkup(createElement(Icon, { size: '1.15em', color: safeColor || undefined }));
  const parsed = new DOMParser().parseFromString(svgMarkup, 'image/svg+xml');
  const svgEl = parsed.documentElement;
  if (!svgEl || svgEl.nodeName.toLowerCase() !== 'svg') return null;

  const span = doc.createElement('span');
  span.dataset.mdIcon = name;
  if (safeColor) span.dataset.mdIconColor = safeColor;
  span.contentEditable = 'false';
  span.appendChild(doc.importNode(svgEl, true));
  return span;
}

const RichMarkdownSurface = memo(forwardRef(({
  value = '',
  onChange,
  onPasteImage,
  onKeyDown,
  placeholder = '',
  rows = 3,
  maxRows = 15,
  disabled = false,
  autoCorrect = true,
  inputBgColor,
  onSelectionSnapshot,
  tableLabels = {},
  imageDefaultWidth = DEFAULT_MARKDOWN_IMAGE_WIDTH,
  resizableImages = true,
  smartCopy = true,
  resolveImageBlob,
  onImageUpload,
}, ref) => {
  const editorRef = useRef(null);
  const lastMarkdownRef = useRef(null);
  const savedRangeRef = useRef(null);
  const activeTableRef = useRef(null);
  const activeCellRef = useRef(null);
  const syncRafRef = useRef(null);
  const resizeCleanupRef = useRef(null);
  const [isEmpty, setIsEmpty] = useState(!value);
  const [inTable, setInTable] = useState(false);
  const [hoveredTooltip, setHoveredTooltip] = useState(null);

  const columnPrefix = tableLabels.columnPrefix ?? DEFAULT_MARKDOWN_TOOL_LABELS.columnPrefix;

  const imageOptions = {
    defaultWidth: imageDefaultWidth,
    resizable: resizableImages,
    removable: !disabled,
    resizeTitle: tableLabels.resizeImageTooltip ?? DEFAULT_MARKDOWN_TOOL_LABELS.resizeImageTooltip,
    removeTitle: tableLabels.removeImageTooltip ?? DEFAULT_MARKDOWN_TOOL_LABELS.removeImageTooltip,
  };
  const imageOptionsRef = useRef(imageOptions);
  imageOptionsRef.current = imageOptions;

  const { enabled: acEnabled, nativeAutoCorrect, options: acOptions } = normalizeAutocorrectProp(autoCorrect);
  const { createContentEditableHandlers, flushContentEditable } = useSpanishAutocorrect({
    enabled: acEnabled && !disabled,
    ...acOptions,
  });

  // Sincroniza el DOM SOLO cuando `value` cambia desde afuera (limpiar al enviar, cargar borrador).
  // Mientras el usuario escribe, el DOM es la fuente viva -> cero parpadeos y cero lag.
  useIsomorphicLayoutEffect(() => {
    const editor = editorRef.current;
    if (!editor || value === lastMarkdownRef.current) return;

    const fragment = buildFragmentFromMarkdown(
      value,
      editor.ownerDocument,
      createIconDomNode,
      imageOptionsRef.current
    );
    editor.replaceChildren(fragment);
    lastMarkdownRef.current = value;
    setIsEmpty(!value.trim());
  }, [value]);

  const resolveActiveTableContext = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return { table: null, cell: null };

    const liveTable = findActiveTable(editor, savedRangeRef.current);
    const liveCell = findActiveTableCell(editor, savedRangeRef.current);
    if (liveTable) {
      activeTableRef.current = liveTable;
      activeCellRef.current = liveCell || activeCellRef.current;
      return { table: liveTable, cell: liveCell || activeCellRef.current };
    }

    if (activeTableRef.current && editor.contains(activeTableRef.current)) {
      const validCell =
        activeCellRef.current && activeTableRef.current.contains(activeCellRef.current)
          ? activeCellRef.current
          : null;
      return { table: activeTableRef.current, cell: validCell };
    }

    activeTableRef.current = null;
    activeCellRef.current = null;
    return { table: null, cell: null };
  }, []);

  const syncTableFocus = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    const liveTable = findActiveTable(editor);
    const liveCell = findActiveTableCell(editor);
    if (liveTable) {
      activeTableRef.current = liveTable;
      activeCellRef.current = liveCell;
      setInTable(true);
    } else {
      activeTableRef.current = null;
      activeCellRef.current = null;
      setInTable(false);
    }
  }, []);

  const emitMarkdownNow = useCallback(() => {
    if (syncRafRef.current) {
      cancelAnimationFrame(syncRafRef.current);
      syncRafRef.current = null;
    }
    const editor = editorRef.current;
    if (!editor) return lastMarkdownRef.current ?? '';

    const markdown = domToRichMarkdown(editor);
    if (!markdown && editor.firstChild) {
      editor.replaceChildren();
    }
    const changed = markdown !== lastMarkdownRef.current;
    lastMarkdownRef.current = markdown;
    setIsEmpty(!markdown.trim());
    if (changed) onChange?.(markdown);
    return markdown;
  }, [onChange]);

  const scheduleEmitMarkdown = useCallback(() => {
    const editor = editorRef.current;
    if (!editor) return;
    // Si el usuario editó dentro de una tabla, garantiza que thead y tbody mantengan
    // exactamente las mismas columnas y ningún nodo suelto quede fuera de <td>/<th>.
    const activeTable = findActiveTable(editor);
    if (activeTable) {
      normalizeTableStructure(activeTable, columnPrefix);
    }
    setIsEmpty(!editor.textContent.trim() && !editor.querySelector('img, table, span[data-md-icon]'));

    if (syncRafRef.current) return;
    syncRafRef.current = requestAnimationFrame(() => {
      syncRafRef.current = null;
      emitMarkdownNow();
    });
  }, [columnPrefix, emitMarkdownNow]);

  useEffect(() => () => {
    if (syncRafRef.current) cancelAnimationFrame(syncRafRef.current);
    resizeCleanupRef.current?.();
  }, []);

  const captureRange = useCallback(() => {
    const range = saveEditorRange(editorRef.current);
    if (range) savedRangeRef.current = range;
    onSelectionSnapshot?.(range);
    syncTableFocus();
    return savedRangeRef.current;
  }, [onSelectionSnapshot, syncTableFocus]);

  const runCommand = useCallback(
    (executor) => {
      const editor = editorRef.current;
      if (!editor || disabled) return;
      const changed = executor(editor, savedRangeRef.current);
      if (changed) {
        emitMarkdownNow();
        captureRange();
      }
    },
    [disabled, emitMarkdownNow, captureRange]
  );

  useImperativeHandle(
    ref,
    () => ({
      focus: () => editorRef.current?.focus(),
      getElement: () => editorRef.current,
      saveSelection: captureRange,
      flush: () => {
        if (editorRef.current) flushContentEditable(editorRef.current);
        return emitMarkdownNow();
      },
      bold: (defaultText) =>
        runCommand((ed, range) => applyInlineFormat(ed, range, { tagName: 'strong', defaultText })),
      italic: (defaultText) =>
        runCommand((ed, range) => applyInlineFormat(ed, range, { tagName: 'em', defaultText })),
      copyable: (defaultText) =>
        runCommand((ed, range) =>
          applyInlineFormat(ed, range, { tagName: 'span', defaultText, dataset: { mdCopy: 'true' } })
        ),
      color: (hex, defaultText) =>
        runCommand((ed, range) => applyColorFormat(ed, range, hex, defaultText)),
      heading: (level) =>
        runCommand((ed, range) => applyBlockFormat(ed, range, `h${level}`)),
      quote: () =>
        runCommand((ed, range) => applyBlockFormat(ed, range, 'blockquote')),
      codeBlock: (defaultText) =>
        runCommand((ed, range) => applyBlockFormat(ed, range, 'pre', defaultText)),
      bulletList: () =>
        runCommand((ed, range) => applyListFormat(ed, range, 'ul')),
      orderedList: () =>
        runCommand((ed, range) => applyListFormat(ed, range, 'ol')),
      table: (colLabels, rowLabels) =>
        runCommand((ed, range) => insertEditableTable(ed, range, colLabels, rowLabels)),
      link: (url, label) =>
        runCommand((ed, range) => insertRichLink(ed, range, url, label)),
      image: (url, alt) =>
        runCommand((ed, range) => insertRichImage(ed, range, url, alt, imageOptionsRef.current)),
      emojiOrIcon: (item, color) =>
        runCommand((ed, range) => {
          const iconName =
            typeof item === 'string'
              ? resolveIcon(item)
                ? item
                : null
              : item?.name && resolveIcon(item.name)
                ? item.name
                : null;
          if (iconName) {
            const node = createIconDomNode(ed.ownerDocument, iconName, color);
            if (node) return insertRichTextOrNode(ed, range, node);
          }
          const emojiText = typeof item === 'string' ? item : item?.emoji || '';
          return emojiText ? insertRichTextOrNode(ed, range, emojiText) : false;
        }),
    }),
    [captureRange, emitMarkdownNow, flushContentEditable, runCommand]
  );

  const handleSurfaceKeyDown = (event) => {
    if (disabled) return;
    if (handleTableTabNavigation(editorRef.current, event, columnPrefix)) {
      scheduleEmitMarkdown();
      syncTableFocus();
      return;
    }
    const deleteResult = handleRichDeleteKey(editorRef.current, event);
    if (deleteResult === 'mutated') {
      emitMarkdownNow();
      captureRange();
      return;
    }
    if (deleteResult === 'blocked') {
      return;
    }
    onKeyDown?.(event, emitMarkdownNow);
  };

  // CU01: al copiar selección con imágenes embebidas desde el editor visual, escribe
  // simultáneamente Markdown (`text/plain`), HTML seguro (`text/html`) e `image/png`.
  const handleSurfaceCopy = (event) => {
    if (!smartCopy || disabled || !editorRef.current) return;
    const selection = window.getSelection?.();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    if (!editorRef.current.contains(range.commonAncestorContainer)) return;

    const temp = editorRef.current.ownerDocument.createElement('div');
    temp.appendChild(range.cloneContents());
    const selectedMarkdown = domToRichMarkdown(temp);
    if (!selectedMarkdown || extractMarkdownImages(selectedMarkdown).length === 0) return;

    event.preventDefault();
    copyMarkdownSmart(selectedMarkdown, { resolveImageBlob });
  };

  // CU02 + pegado seguro:
  // - Si el portapapeles combina Markdown + imágenes (o Markdown con `![alt](url)`), resuelve
  //   binarios/rutas locales y renderiza el fragmento visualmente sin sintaxis cruda ni enlaces rotos.
  // - Si el texto pegado contiene sintaxis Markdown (tablas GFM, encabezados, listas, código,
  //   enlaces, énfasis) o múltiples líneas, lo convierte a nodos visuales al instante sin requerir
  //   alternar la vista previa.
  // - Si solo son archivos de imagen y el consumidor maneja `onImagePaste`, delega a chips.
  // - El texto plano de una sola línea entra como texto puro (nunca HTML crudo externo).
  const handleSurfacePaste = (event) => {
    if (disabled) return;
    const clipboardData = event.clipboardData;
    const plain = clipboardData?.getData('text/plain') || '';
    const files = Array.from(clipboardData?.files || []).filter((f) => f.type?.startsWith('image/'));

    if (plain && (files.length > 0 || extractMarkdownImages(plain).length > 0)) {
      event.preventDefault();
      const targetRange = saveEditorRange(editorRef.current);
      // Snapshot sincrónico: el navegador vacía `event.clipboardData` al salir del handler.
      const clipboardSnapshot = {
        getData: (type) => (type === 'text/plain' ? plain : ''),
        files,
      };
      resolveSmartClipboardPaste(clipboardSnapshot, { onUploadImage: onImageUpload }).then((result) => {
        const editor = editorRef.current;
        if (!editor || !result?.markdown) return;
        const fragment = buildFragmentFromMarkdown(
          result.markdown,
          editor.ownerDocument,
          createIconDomNode,
          imageOptionsRef.current
        );
        insertRichFragment(editor, targetRange || saveEditorRange(editor), fragment);
        const activeTable = findActiveTable(editor);
        if (activeTable) normalizeTableStructure(activeTable, columnPrefix);
        emitMarkdownNow();
        captureRange();
      });
      return;
    }

    if (files.length > 0) {
      if (onPasteImage) {
        onPasteImage(event);
        return;
      }
      event.preventDefault();
      const targetRange = saveEditorRange(editorRef.current);
      files.forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== 'string' || !editorRef.current) return;
          insertRichImage(
            editorRef.current,
            targetRange || saveEditorRange(editorRef.current),
            reader.result,
            file.name || '',
            imageOptionsRef.current
          );
          const activeTable = findActiveTable(editorRef.current);
          if (activeTable) normalizeTableStructure(activeTable, columnPrefix);
          emitMarkdownNow();
          captureRange();
        };
        reader.readAsDataURL(file);
      });
      return;
    }

    if (plain) {
      event.preventDefault();
      const editor = editorRef.current;
      const targetRange = saveEditorRange(editor);
      if (editor && containsMarkdownSyntax(plain)) {
        const fragment = buildFragmentFromMarkdown(
          plain,
          editor.ownerDocument,
          createIconDomNode,
          imageOptionsRef.current
        );
        insertRichFragment(editor, targetRange, fragment);
        const activeTable = findActiveTable(editor);
        if (activeTable) normalizeTableStructure(activeTable, columnPrefix);
      } else {
        insertRichTextOrNode(editor, targetRange, plain);
      }
      emitMarkdownNow();
      captureRange();
    }
  };

  // Eliminación directa de imagen con el botón `×` en la esquina superior derecha.
  const handleImageActionClick = (event) => {
    if (disabled) return;
    const removeBtn = event.target?.closest?.('[data-md-image-remove="true"]');
    if (!removeBtn) return;

    const wrap = removeBtn.closest('[data-md-image="true"]');
    if (!wrap || !editorRef.current) return;

    event.preventDefault();
    event.stopPropagation();
    setHoveredTooltip(null);
    if (removeRichImageNode(wrap, editorRef.current)) {
      emitMarkdownNow();
      captureRange();
    }
  };

  // Tooltip de la librería (ModalTooltip) para los controles de imagen (`×` y tirador de resize),
  // evitando el tooltip nativo del navegador.
  const handleSurfaceMouseOver = (event) => {
    const target = event.target?.closest?.('[data-md-image-remove="true"], [data-md-image-handle="true"]');
    if (!target || !editorRef.current?.contains(target)) {
      setHoveredTooltip((prev) => (prev ? null : prev));
      return;
    }
    const text = target.dataset.tooltip || target.getAttribute('aria-label') || '';
    if (!text) return;
    setHoveredTooltip((prev) => (prev?.anchorEl === target && prev?.text === text ? prev : { anchorEl: target, text }));
  };

  const handleSurfaceMouseOut = (event) => {
    const leaving = event.target?.closest?.('[data-md-image-remove="true"], [data-md-image-handle="true"]');
    if (!leaving) return;
    const next = event.relatedTarget?.closest?.('[data-md-image-remove="true"], [data-md-image-handle="true"]');
    if (next && next === leaving) return;
    setHoveredTooltip(null);
  };

  // Arrastre delegado sobre el tirador de esquina de cualquier imagen embebida para redimensionarla.
  const handleImageResizePointerDown = (event) => {
    if (disabled || event.button !== 0) return;
    if (event.target?.closest?.('[data-md-image-remove="true"]')) {
      event.preventDefault();
      return;
    }
    if (!resizableImages) return;
    const handle = event.target?.closest?.('[data-md-image-handle="true"]');
    if (!handle) return;

    const wrap = handle.closest('[data-md-image="true"]');
    const img = wrap?.querySelector('img');
    if (!wrap || !img) return;

    event.preventDefault();
    event.stopPropagation();
    setHoveredTooltip(null);

    const badge = wrap.querySelector('[data-md-image-size="true"]');
    const startX = event.clientX;
    const startWidth =
      img.getBoundingClientRect().width ||
      clampImageWidth(wrap.dataset.mdImageWidth) ||
      clampImageWidth(imageDefaultWidth) ||
      DEFAULT_MARKDOWN_IMAGE_WIDTH;

    let latestWidth = Math.round(startWidth);
    wrap.dataset.resizing = 'true';
    if (badge) badge.textContent = `${latestWidth}px`;

    const onPointerMove = (moveEvent) => {
      const next = clampImageWidth(
        startWidth + (moveEvent.clientX - startX),
        MIN_MARKDOWN_IMAGE_WIDTH,
        MAX_MARKDOWN_IMAGE_WIDTH
      );
      if (!next) return;
      latestWidth = next;
      img.style.width = `${next}px`;
      if (badge) badge.textContent = `${next}px`;
    };

    const stopResize = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopResize);
      window.removeEventListener('pointercancel', stopResize);
      resizeCleanupRef.current = null;
      delete wrap.dataset.resizing;
      wrap.dataset.mdImageWidth = String(latestWidth);
      emitMarkdownNow();
    };

    resizeCleanupRef.current = stopResize;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopResize);
    window.addEventListener('pointercancel', stopResize);
  };

  const handleImageResizeDoubleClick = (event) => {
    if (disabled || !resizableImages) return;
    const handle = event.target?.closest?.('[data-md-image-handle="true"]');
    if (!handle) return;

    const wrap = handle.closest('[data-md-image="true"]');
    const img = wrap?.querySelector('img');
    if (!wrap || !img) return;

    event.preventDefault();
    event.stopPropagation();
    const defaultW = clampImageWidth(imageDefaultWidth) || DEFAULT_MARKDOWN_IMAGE_WIDTH;
    delete wrap.dataset.mdImageWidth;
    img.style.width = `${defaultW}px`;
    emitMarkdownNow();
  };

  const acHandlers = createContentEditableHandlers({
    onInput: scheduleEmitMarkdown,
    onKeyDown: handleSurfaceKeyDown,
    onPaste: handleSurfacePaste,
    onEmit: emitMarkdownNow,
  });

  const minHeight = `${Math.max(2, rows) * 1.6}em`;
  const maxHeight = `${Math.max(rows + 2, maxRows) * 1.6}em`;

  return (
    <div
      className={styles.wrapper}
      style={{
        '--rich-composer-min-height': minHeight,
        ...(inputBgColor ? { backgroundColor: inputBgColor } : {}),
      }}
    >
      {inTable && !disabled && (
        <div className={styles.tableControls} role="toolbar" aria-label="Acciones de tabla">
          <Button
            size={Button.SIZES.SMALL}
            variant={Button.VARIANTS.GHOST}
            color="inherit"
            icon={Rows2}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const { table } = resolveActiveTableContext();
              if (table) {
                addTableRow(table, columnPrefix);
                emitMarkdownNow();
                captureRange();
              }
            }}
          >
            <Text variant="inherit" noWrap>
              {tableLabels.addRow ?? DEFAULT_MARKDOWN_TOOL_LABELS.addRow}
            </Text>
          </Button>
          <Button
            size={Button.SIZES.SMALL}
            variant={Button.VARIANTS.GHOST}
            color="inherit"
            icon={Minus}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const { table, cell } = resolveActiveTableContext();
              if (table) {
                const res = removeTableRow(table, cell, editorRef.current, columnPrefix);
                if (res === 'removed-table') {
                  activeTableRef.current = null;
                  activeCellRef.current = null;
                  savedRangeRef.current = null;
                  setInTable(false);
                }
                emitMarkdownNow();
                captureRange();
              }
            }}
          >
            <Text variant="inherit" noWrap>
              {tableLabels.removeRow ?? DEFAULT_MARKDOWN_TOOL_LABELS.removeRow}
            </Text>
          </Button>
          <Button
            size={Button.SIZES.SMALL}
            variant={Button.VARIANTS.GHOST}
            color="inherit"
            icon={Columns2}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const { table } = resolveActiveTableContext();
              if (table) {
                addTableColumn(table, columnPrefix);
                emitMarkdownNow();
                captureRange();
              }
            }}
          >
            <Text variant="inherit" noWrap>
              {tableLabels.addColumn ?? DEFAULT_MARKDOWN_TOOL_LABELS.addColumn}
            </Text>
          </Button>
          <Button
            size={Button.SIZES.SMALL}
            variant={Button.VARIANTS.GHOST}
            color="inherit"
            icon={Minus}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const { table, cell } = resolveActiveTableContext();
              if (table) {
                const res = removeTableColumn(table, cell, editorRef.current, columnPrefix);
                if (res === 'removed-table') {
                  activeTableRef.current = null;
                  activeCellRef.current = null;
                  savedRangeRef.current = null;
                  setInTable(false);
                }
                emitMarkdownNow();
                captureRange();
              }
            }}
          >
            <Text variant="inherit" noWrap>
              {tableLabels.removeColumn ?? DEFAULT_MARKDOWN_TOOL_LABELS.removeColumn}
            </Text>
          </Button>
          <Button
            size={Button.SIZES.SMALL}
            variant={Button.VARIANTS.GHOST}
            color="var(--color-danger)"
            icon={Trash2}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const { table } = resolveActiveTableContext();
              if (table) {
                removeTable(table, editorRef.current);
                activeTableRef.current = null;
                activeCellRef.current = null;
                savedRangeRef.current = null;
                setInTable(false);
                emitMarkdownNow();
                captureRange();
              }
            }}
          >
            <Text variant="inherit" noWrap>
              {tableLabels.removeTable ?? DEFAULT_MARKDOWN_TOOL_LABELS.removeTable}
            </Text>
          </Button>
        </div>
      )}

      <ScrollBar vertical horizontal={false} maxHeight={maxHeight} className={styles.scrollRoot}>
        <div style={{ position: 'relative' }}>
          {isEmpty && placeholder && (
            <span className={styles.placeholder} aria-hidden="true">
              {placeholder}
            </span>
          )}
          <div
            ref={editorRef}
            role="textbox"
            aria-multiline="true"
            aria-disabled={disabled || undefined}
            aria-placeholder={placeholder || undefined}
            contentEditable={!disabled}
            suppressContentEditableWarning
            spellCheck={false}
            autoCorrect={nativeAutoCorrect}
            className={`${styles.editor} ${disabled ? styles.editorDisabled : ''}`.trim()}
            onInput={acHandlers.onInput}
            onKeyDown={acHandlers.onKeyDown}
            onPaste={acHandlers.onPaste}
            onCopy={handleSurfaceCopy}
            onClick={handleImageActionClick}
            onMouseOver={handleSurfaceMouseOver}
            onMouseOut={handleSurfaceMouseOut}
            onMouseLeave={() => setHoveredTooltip(null)}
            onPointerDown={handleImageResizePointerDown}
            onDoubleClick={handleImageResizeDoubleClick}
            onMouseUp={captureRange}
            onKeyUp={captureRange}
            onFocus={syncTableFocus}
            onBlur={() => {
              setHoveredTooltip(null);
              emitMarkdownNow();
            }}
          />
        </div>
      </ScrollBar>

      {hoveredTooltip && (
        <ModalTooltip
          open
          anchorEl={hoveredTooltip.anchorEl}
          text={hoveredTooltip.text}
          delay={0}
          position="auto"
        />
      )}
    </div>
  );
}));

RichMarkdownSurface.displayName = 'RichMarkdownSurface';

export default RichMarkdownSurface;
