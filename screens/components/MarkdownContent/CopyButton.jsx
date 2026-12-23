import { Copy, Check } from 'lucide-react';
import Button from '../Button/index';
import useCopyToClipboard from '../../../common/hooks/useCopyToClipboard';
import useSmartMarkdownCopy from '../../../common/hooks/useSmartMarkdownCopy';
import { extractMarkdownImages } from '../../../common/markdown/smartClipboard';

export const CopyButton = ({
  text,
  className = '',
  label = 'Copiar',
  copiedLabel = 'Copiado',
  smartCopy = false,
  images,
  resolveImageBlob,
}) => {
  // Si el portapapeles no está disponible (permisos, contexto inseguro) simplemente no hay feedback.
  const plainCopy = useCopyToClipboard({ resetMs: 1600 });
  const smartMarkdownCopy = useSmartMarkdownCopy({
    resetMs: 1600,
    images,
    resolveImageBlob,
  });

  const copied = Boolean(plainCopy.copied || smartMarkdownCopy.copied);

  const handleCopy = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const content = text ?? '';
    if (smartCopy && extractMarkdownImages(content, images).length > 0) {
      smartMarkdownCopy.copy(content);
      return;
    }
    plainCopy.copy(content);
  };

  return (
    <Button
      variant="ghost"
      color="transparent"
      circle
      onClick={handleCopy}
      className={className}
      style={{ width: '1.6rem', height: '1.6rem', minWidth: 0, padding: 0 }}
      ToolTip={copied ? copiedLabel : label}
      aria-label={copied ? copiedLabel : label}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
    </Button>
  );
};

export default CopyButton;
