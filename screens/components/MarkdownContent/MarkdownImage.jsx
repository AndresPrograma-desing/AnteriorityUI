import { useEffect, useRef, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import Button from '../Button/index';
import ModalTooltip from '../ModalTooltip/ModalTooltip';
import {
  DEFAULT_MARKDOWN_IMAGE_WIDTH,
  DEFAULT_MARKDOWN_TOOL_LABELS,
  MAX_MARKDOWN_IMAGE_WIDTH,
  MIN_MARKDOWN_IMAGE_WIDTH,
} from '../../../common/markdown/constants';
import { clampImageWidth, parseMarkdownImageTitle } from '../../../common/markdown/imageSizing';
import styles from './index.module.css';

// Imagen renderizada dentro de MarkdownContent con tamaño compacto por defecto (no gigante)
// y controles para ampliarla/contraerla con clic o redimensionarla arrastrando la esquina.
export const MarkdownImage = ({
  src,
  alt,
  title,
  defaultWidth = DEFAULT_MARKDOWN_IMAGE_WIDTH,
  minWidth = MIN_MARKDOWN_IMAGE_WIDTH,
  maxWidth = MAX_MARKDOWN_IMAGE_WIDTH,
  resizable = true,
  expandLabel = DEFAULT_MARKDOWN_TOOL_LABELS.expandImageTooltip,
  shrinkLabel = DEFAULT_MARKDOWN_TOOL_LABELS.shrinkImageTooltip,
  resizeLabel = DEFAULT_MARKDOWN_TOOL_LABELS.resizeImageTooltip,
  onError,
  style,
  className = '',
  ...rest
}) => {
  const { width: markdownWidth, cleanTitle } = parseMarkdownImageTitle(title, minWidth, maxWidth);
  const baseWidth = markdownWidth ?? (defaultWidth ? clampImageWidth(defaultWidth, minWidth, maxWidth) : null);

  const [customWidth, setCustomWidth] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const imgRef = useRef(null);
  const cleanupRef = useRef(null);

  useEffect(() => {
    setCustomWidth(null);
    setExpanded(false);
  }, [src, markdownWidth, defaultWidth]);

  useEffect(() => () => {
    cleanupRef.current?.();
  }, []);

  const effectiveWidth = expanded ? null : (customWidth ?? baseWidth);

  const handleToggleExpand = (event) => {
    if (!resizable) return;
    event.preventDefault();
    event.stopPropagation();
    setCustomWidth(null);
    setExpanded((prev) => !prev);
  };

  const handleResizeStart = (event) => {
    if (!resizable || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();

    const imgEl = imgRef.current;
    if (!imgEl) return;

    const startX = event.clientX;
    const startWidth = imgEl.getBoundingClientRect().width || baseWidth || DEFAULT_MARKDOWN_IMAGE_WIDTH;
    setExpanded(false);
    setIsResizing(true);

    const onPointerMove = (moveEvent) => {
      const delta = moveEvent.clientX - startX;
      const next = clampImageWidth(startWidth + delta, minWidth, maxWidth);
      if (next) setCustomWidth(next);
    };

    const stopResize = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', stopResize);
      window.removeEventListener('pointercancel', stopResize);
      cleanupRef.current = null;
      setIsResizing(false);
    };

    cleanupRef.current = stopResize;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', stopResize);
    window.addEventListener('pointercancel', stopResize);
  };

  const handleResetSize = (event) => {
    event.preventDefault();
    event.stopPropagation();
    setCustomWidth(null);
    setExpanded(false);
  };

  const imgStyle = {
    ...(effectiveWidth ? { width: `${effectiveWidth}px` } : { width: '100%' }),
    ...style,
  };

  return (
    <span
      className={`${styles.imageWrapper} ${isResizing ? styles.imageWrapperResizing : ''} ${resizable ? styles.imageWrapperInteractive : ''}`.trim()}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        title={cleanTitle}
        loading="lazy"
        onError={onError}
        onClick={resizable ? handleToggleExpand : undefined}
        className={`${styles.markdownImg} ${expanded ? styles.markdownImgExpanded : ''} ${className}`.trim()}
        style={imgStyle}
        {...rest}
      />

      {resizable && (
        <>
          <span className={styles.imageExpandWrap}>
            <Button
              variant="ghost"
              color="rgba(15, 23, 42, 0.72)"
              circle
              onClick={handleToggleExpand}
              style={{ width: '1.65rem', height: '1.65rem', minWidth: 0, padding: 0, color: '#ffffff' }}
              ToolTip={expanded ? shrinkLabel : expandLabel}
              aria-label={expanded ? shrinkLabel : expandLabel}
            >
              {expanded ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
            </Button>
          </span>

          <span className={styles.imageResizeWrap}>
            <ModalTooltip text={isResizing ? '' : resizeLabel} position="auto">
              <span
                role="separator"
                aria-orientation="vertical"
                aria-label={resizeLabel}
                className={styles.imageResizeHandle}
                onPointerDown={handleResizeStart}
                onDoubleClick={handleResetSize}
              />
            </ModalTooltip>
          </span>

          {isResizing && customWidth && (
            <span className={styles.imageSizeBadge} aria-hidden="true">
              {customWidth}px
            </span>
          )}
        </>
      )}
    </span>
  );
};

export default MarkdownImage;
