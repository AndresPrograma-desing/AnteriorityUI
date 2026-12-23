import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MarkdownContent } from '../../../MarkdownContent/index';
import ScrollBar from '../../../ScrollBar/index';
import Resizable from '../../../Resizable';
import {
  DEFAULT_SPLIT_HANDLE_SIZE,
  DEFAULT_SPLIT_MIN_WIDTH,
  DEFAULT_SPLIT_RATIO,
} from '../../constants';
import styles from './index.module.css';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

function EditorContent({
  viewMode,
  editorHeight,
  value,
  onChange,
  onKeyDown,
  onPaste,
  onCopy,
  autoCorrect,
  placeholder,
  textareaRef,
  images,
  smartCopy,
  resolveImageBlob,
  activeColor,
  defaultSplitRatio = DEFAULT_SPLIT_RATIO,
  splitMinWidth = DEFAULT_SPLIT_MIN_WIDTH,
  splitResizeHandleTitle,
  splitResizableProps = {},
  splitEmptyPreview,
  previewEmptyPreview,
}) {
  const hasContent = Boolean(value.trim());
  const splitAreaRef = useRef(null);
  const clampedInitialRatio = Math.min(0.85, Math.max(0.15, defaultSplitRatio));
  const [splitRatio, setSplitRatio] = useState(clampedInitialRatio);
  const [splitAreaWidth, setSplitAreaWidth] = useState(0);

  useIsomorphicLayoutEffect(() => {
    if (viewMode !== 'split') return undefined;
    const node = splitAreaRef.current;
    if (!node) return undefined;

    const syncWidth = () => {
      const next = node.clientWidth;
      if (next > 0) {
        setSplitAreaWidth((prev) => (Math.abs(prev - next) > 0.5 ? next : prev));
      }
    };

    syncWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', syncWidth);
      return () => window.removeEventListener('resize', syncWidth);
    }

    const observer = new ResizeObserver(syncWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, [viewMode]);

  const handleSize = splitResizableProps.handleSize ?? DEFAULT_SPLIT_HANDLE_SIZE;
  const availableSplitWidth = Math.max(0, splitAreaWidth - handleSize);
  const effectiveMinSize =
    availableSplitWidth > 0
      ? Math.min(splitMinWidth, Math.max(80, Math.floor(availableSplitWidth * 0.25)))
      : splitMinWidth;
  const effectiveMaxSize =
    availableSplitWidth > 0
      ? Math.max(effectiveMinSize, availableSplitWidth - effectiveMinSize)
      : Infinity;
  const defaultEditorPaneWidth =
    availableSplitWidth > 0
      ? Math.round(availableSplitWidth * clampedInitialRatio)
      : 320;
  const currentEditorPaneWidth =
    availableSplitWidth > 0
      ? Math.round(
          Math.min(
            effectiveMaxSize,
            Math.max(effectiveMinSize, availableSplitWidth * splitRatio)
          )
        )
      : defaultEditorPaneWidth;

  const handleSplitSizeChange = (nextWidth) => {
    if (availableSplitWidth > 0) {
      setSplitRatio(nextWidth / availableSplitWidth);
    }
    splitResizableProps.onSizeChange?.(nextWidth);
  };

  return (
    <div className={styles.contentArea} style={{ height: `${editorHeight}px` }}>
      {viewMode === 'write' && (
        <textarea
          ref={textareaRef}
          className={styles.textarea}
          value={value}
          onChange={onChange}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          onCopy={onCopy}
          autoCorrect={autoCorrect}
          placeholder={placeholder}
          spellCheck={false}
        />
      )}

      {viewMode === 'split' && (
        <div ref={splitAreaRef} className={styles.splitArea}>
          <Resizable
            direction="horizontal"
            handlePosition="end"
            handleSize={handleSize}
            handleLabel={splitResizeHandleTitle}
            lineColor="rgba(255, 255, 255, 0.1)"
            lineActiveColor={activeColor}
            gripBgColor="#151822"
            gripBorderColor="rgba(255, 255, 255, 0.16)"
            gripIconColor="#94a3b8"
            {...splitResizableProps}
            size={splitResizableProps.size ?? (availableSplitWidth > 0 ? currentEditorPaneWidth : undefined)}
            defaultSize={splitResizableProps.defaultSize ?? defaultEditorPaneWidth}
            minSize={splitResizableProps.minSize ?? effectiveMinSize}
            maxSize={splitResizableProps.maxSize ?? effectiveMaxSize}
            onSizeChange={handleSplitSizeChange}
            className={`${styles.splitResizable} ${splitResizableProps.className || ''}`.trim()}
            style={{
              ...(availableSplitWidth <= 0 ? { width: `${clampedInitialRatio * 100}%` } : {}),
              ...(splitResizableProps.style || {}),
            }}
          >
            <textarea
              ref={textareaRef}
              className={`${styles.textarea} ${styles.splitEditor}`}
              value={value}
              onChange={onChange}
              onKeyDown={onKeyDown}
              onPaste={onPaste}
              onCopy={onCopy}
              autoCorrect={autoCorrect}
              placeholder={placeholder}
              spellCheck={false}
            />
          </Resizable>
          <div className={styles.previewPane}>
            {hasContent ? (
              <ScrollBar className={styles.previewScrollBar} contentClassName={styles.previewScrollBarContent} horizontal={false}>
                <MarkdownContent images={images} smartCopy={smartCopy} resolveImageBlob={resolveImageBlob}>{value}</MarkdownContent>
              </ScrollBar>
            ) : (
              <span className={styles.emptyPreview}>{splitEmptyPreview}</span>
            )}
          </div>
        </div>
      )}

      {viewMode === 'preview' && (
        <div className={styles.previewPane}>
          {hasContent ? (
            <ScrollBar className={styles.previewScrollBar} contentClassName={styles.previewScrollBarContent} horizontal={false}>
              <MarkdownContent images={images} smartCopy={smartCopy} resolveImageBlob={resolveImageBlob}>{value}</MarkdownContent>
            </ScrollBar>
          ) : (
            <span className={styles.emptyPreview}>{previewEmptyPreview}</span>
          )}
        </div>
      )}
    </div>
  );
}

export default EditorContent;
