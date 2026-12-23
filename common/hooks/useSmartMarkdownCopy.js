import { useCallback, useEffect, useRef, useState } from 'react';
import { copyMarkdownSmart } from '../markdown/smartClipboard';

// Hook reutilizable para copiado inteligente de Markdown con imágenes (ClipboardItem multi-formato:
// `text/plain` + `text/html` + `image/png`, con fallback silencioso a solo texto ante CORS/errores).
export default function useSmartMarkdownCopy({
  resetMs = 2000,
  images,
  resolveImageBlob,
  includeHtml = true,
  includeImageBinary = true,
  timeoutMs,
  onSuccess,
  onError,
} = {}) {
  const [copied, setCopied] = useState(false);
  const [copying, setCopying] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const timerRef = useRef(null);

  const optionsRef = useRef({
    images,
    resolveImageBlob,
    includeHtml,
    includeImageBinary,
    timeoutMs,
    onSuccess,
    onError,
  });
  optionsRef.current = {
    images,
    resolveImageBlob,
    includeHtml,
    includeImageBinary,
    timeoutMs,
    onSuccess,
    onError,
  };

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const copy = useCallback(
    async (markdown, overrides = {}) => {
      const opts = { ...optionsRef.current, ...overrides };
      const key = overrides.key ?? true;
      setCopying(true);
      try {
        const result = await copyMarkdownSmart(markdown, {
          images: opts.images,
          resolveImageBlob: opts.resolveImageBlob,
          includeHtml: opts.includeHtml,
          includeImageBinary: opts.includeImageBinary,
          timeoutMs: opts.timeoutMs,
        });
        setLastResult(result);
        if (!result.ok) {
          opts.onError?.(result);
          return result;
        }
        setCopied(key);
        clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setCopied(false), resetMs);
        opts.onSuccess?.(result);
        return result;
      } finally {
        setCopying(false);
      }
    },
    [resetMs]
  );

  return { copied, copying, lastResult, copy };
}
