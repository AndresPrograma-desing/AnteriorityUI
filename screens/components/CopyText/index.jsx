import React from 'react';
import { Copy, Check } from 'lucide-react';
import Button from '../Button/index';
import ModalTooltip from '../ModalTooltip/ModalTooltip';
import useCopyToClipboard from '../../../common/hooks/useCopyToClipboard';
import useSmartMarkdownCopy from '../../../common/hooks/useSmartMarkdownCopy';
import styles from './index.module.css';

export default function CopyableText({
  text = '',
  mode = 'inline',
  smartMarkdown,
  images,
  resolveImageBlob,
  includeHtml = true,
  includeImageBinary = true,
  label = 'Copiar',
  copiedLabel = 'Copiado',
  tooltip = 'Haga clic para copiar',
  copiedTooltip = '¡Copiado!',
  iconOnly = false,
  variant = Button.VARIANTS.OUTLINE,
  size = Button.SIZES.SMALL,
  disabled = false,
  resetMs = 2000,
  bgColor,
  borderColor,
  textColor,
  iconColor,
  copiedColor,
  hoverBgColor,
  onCopy,
  onError,
  buttonProps = {},
  className = '',
  style,
}) {
  const useSmart = Boolean(
    smartMarkdown !== undefined ? smartMarkdown : (images || resolveImageBlob)
  );
  const isButtonMode = mode === 'button' || iconOnly;

  const plain = useCopyToClipboard({
    resetMs,
    onError: () => onError?.({ ok: false, mode: 'failed' }),
  });

  const smart = useSmartMarkdownCopy({
    resetMs,
    images,
    resolveImageBlob,
    includeHtml,
    includeImageBinary,
    onSuccess: (result) => onCopy?.(result),
    onError: (result) => onError?.(result),
  });

  const copied = useSmart ? Boolean(smart.copied) : Boolean(plain.copied);
  const copying = useSmart ? smart.copying : false;

  const handleCopy = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled || copying) return;

    if (useSmart) {
      await smart.copy(text ?? '');
      return;
    }

    const ok = await plain.copy(text ?? '');
    if (ok) {
      onCopy?.({ ok: true, mode: 'plain', copiedImages: 0, skippedImages: 0 });
    }
  };

  const tooltipText = copied ? copiedTooltip : tooltip;

  if (isButtonMode) {
    const hasCustomColors = Boolean(bgColor || textColor || borderColor || iconColor || copiedColor || hoverBgColor);
    const resolvedIconColor = copied ? (copiedColor || '#16a34a') : (iconColor || textColor);
    const customButtonStyle = {
      ...(bgColor ? { backgroundColor: bgColor } : {}),
      ...(textColor ? { color: textColor } : {}),
      ...(borderColor ? { border: `1px solid ${borderColor}` } : {}),
      ...(hoverBgColor ? { '&:hover': { backgroundColor: hoverBgColor, ...(borderColor ? { borderColor } : {}) } } : {}),
      ...buttonProps.style,
      ...style,
    };

    const IconNode = copied ? (
      <Check size={15} style={resolvedIconColor ? { color: resolvedIconColor } : undefined} aria-hidden="true" />
    ) : (
      <Copy size={15} style={resolvedIconColor ? { color: resolvedIconColor } : undefined} aria-hidden="true" />
    );

    return (
      <Button
        variant={hasCustomColors && variant === Button.VARIANTS.OUTLINE ? Button.VARIANTS.GHOST : variant}
        size={size}
        circle={iconOnly}
        color={hasCustomColors ? 'transparent' : buttonProps.color}
        hoverColor={hoverBgColor}
        disabled={disabled}
        loading={copying}
        ToolTip={tooltipText}
        aria-label={iconOnly ? (copied ? copiedLabel : label) : undefined}
        onClick={handleCopy}
        className={className}
        {...buttonProps}
        style={Object.keys(customButtonStyle).length > 0 ? customButtonStyle : undefined}
      >
        {iconOnly ? (
          IconNode
        ) : (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {IconNode}
            <span>{copied ? copiedLabel : label}</span>
          </span>
        )}
      </Button>
    );
  }

  return (
    <ModalTooltip text={tooltipText}>
      <span
        className={`${styles.copyableContainer} ${className}`.trim()}
        onClick={handleCopy}
        style={{
          ...(bgColor ? { '--copytext-bg': bgColor } : {}),
          ...(borderColor ? { '--copytext-border': borderColor } : {}),
          ...(textColor ? { '--copytext-text': textColor } : {}),
          ...style,
        }}
      >
        <span className={styles.copyableText}>{text}</span>
        {copied ? (
          <Check
            size={14}
            className={styles.copyIconSuccess}
            style={copiedColor ? { color: copiedColor } : undefined}
          />
        ) : (
          <Copy
            size={14}
            className={styles.copyIcon}
            style={iconColor ? { color: iconColor } : undefined}
          />
        )}
      </span>
    </ModalTooltip>
  );
}
