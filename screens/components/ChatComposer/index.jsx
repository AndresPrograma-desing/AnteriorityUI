import React, { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Bold,
  ChevronDown,
  Code,
  Columns,
  Copy,
  Eye,
  Heading1,
  Heading2,
  Heading3,
  Image as ImageIcon,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Send,
  Smile,
  SpellCheck,
  Table as TableIcon,
} from 'lucide-react';
import Popper from '@mui/material/Popper';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import MultilinePlaceholder from '../Material-UI/Components/MultilinePlaceholder/index';
import ImagePastePreview from '../ImagePastePreview/index';
import MarkdownContent from '../MarkdownContent/index';
import Button from '../Button/index';
import Swich from '../Swich/index';
import ScrollBar from '../ScrollBar';
import Resizable from '../Resizable';
import EmojiPickerModal, { toInlineValue } from '../EmojiPickerModal';
import usePasteImage from '../../../common/hooks/usePasteImage';
import useSpanishAutocorrect, { normalizeAutocorrectProp } from '../../../common/hooks/useSpanishAutocorrect';
import {
  DEFAULT_MARKDOWN_IMAGE_WIDTH,
  DEFAULT_MARKDOWN_PENDING_COLOR,
} from '../../../common/markdown/constants';
import {
  buildLinePrefixInsertion,
  buildListContinuation,
  buildPlainInsertion,
  buildTableTemplate,
  buildWrappedInsertion,
  resolveMarkdownToolLabels,
} from '../../../common/markdown/editorUtils';
import ComposerToolbar from './components/ComposerToolbar/index';
import MarkdownColorButton from './components/MarkdownColorButton';
import RichMarkdownSurface from './components/RichMarkdownSurface';
import RichPromptPopover from './components/RichPromptPopover';
import styles from './index.module.css';
import {
  ALL_MARKDOWN_TOOLS,
  DEFAULT_AUTOCORRECT_LABEL,
  DEFAULT_AUTOCORRECT_OFF_TOOLTIP,
  DEFAULT_AUTOCORRECT_ON_TOOLTIP,
  DEFAULT_EMPTY_PREVIEW_TEXT,
  DEFAULT_IMAGE_LABEL,
  DEFAULT_IMAGE_REMOVE_LABEL,
  DEFAULT_MAX_ROWS,
  DEFAULT_PLACEHOLDER,
  DEFAULT_PREVIEW_LABEL,
  DEFAULT_PREVIEW_MAX_HEIGHT,
  DEFAULT_ROWS,
  DEFAULT_SEND_LABEL,
  DEFAULT_SEND_MENU_LABEL,
  DEFAULT_SPLIT_LABEL,
  MARKDOWN_TOOLS,
} from './constants';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

// Composer de chat: barra superior con herramientas Markdown configurables por array
// (`markdownTools`) y botones propios (`toolbar`). Cuando se pasan `markdownTools` (o
// `richMode={true}`), renderiza una superficie visual WYSIWYG (`RichMarkdownSurface`) para
// escribir con formato, tablas editables, color, imágenes y enlaces sin ver sintaxis Markdown,
// manteniendo `value`/`onChange`/`onSend` en Markdown estándar.
const ChatComposer = forwardRef(({
  value = '',
  onChange,
  onSend,
  onSave,
  saveShortcut = false,
  placeholder = DEFAULT_PLACEHOLDER,
  rows = DEFAULT_ROWS,
  maxRows = DEFAULT_MAX_ROWS,
  disabled = false,

  toolbar = [],
  markdownTools = [],
  markdownToolLabels = {},
  markdown = true,
  richMode,
  imageDefaultWidth = DEFAULT_MARKDOWN_IMAGE_WIDTH,
  resizableImages = true,
  smartCopy = true,
  resolveImageBlob,
  onImageUpload,
  previewToggle,
  splitPreview = false,
  defaultViewMode = 'write',
  defaultPreview = false,
  previewLabel = DEFAULT_PREVIEW_LABEL,
  splitLabel = DEFAULT_SPLIT_LABEL,
  previewMaxHeight = DEFAULT_PREVIEW_MAX_HEIGHT,
  splitResizableProps,
  markdownProps,
  emojiPickerProps,
  colorPickerProps,
  locale,
  emptyPreviewText = DEFAULT_EMPTY_PREVIEW_TEXT,

  onImagePaste,
  imagePreviewLabel = DEFAULT_IMAGE_LABEL,
  imageRemoveLabel = DEFAULT_IMAGE_REMOVE_LABEL,

  showSend = true,
  sendLabel = DEFAULT_SEND_LABEL,
  sendIcon = Send,
  sendShortcut = 'ctrl+shift+enter',
  footerToolbar = [],
  sendColor,
  sendMenu = [],
  sendMenuLabel = DEFAULT_SEND_MENU_LABEL,
  sendLoading = false,
  sendButtonProps,

  textareaProps,
  autoCorrect,
  autoCorrectToggle = true,
  autoCorrectLabel = DEFAULT_AUTOCORRECT_LABEL,
  onAutoCorrectChange,
  autoCorrectLabelColor,
  autoCorrectSwitchProps,

  bgColor,
  borderColor,
  textColor,
  toolbarBgColor,
  toolbarBorderColor,
  toolbarIconColor,
  mutedTextColor,
  placeholderColor,
  inputBgColor,
  menuBgColor,
  menuTextColor,
  menuBorderColor,
  menuHoverColor,
  sendMenuIconColor,

  imagePreviewBorderColor,
  imageThumbBorderColor,
  imageLabelBgColor,
  imageLabelTextColor,
  imagePreviewProps,

  width,
  maxWidth,

  className = '',
  style,
}, ref) => {
  const hasMarkdownTools = Array.isArray(markdownTools) && markdownTools.length > 0;
  // Con `markdownTools` activos (y `markdown=true`), el modo visual WYSIWYG se habilita por
  // defecto para evitar sintaxis cruda; el consumidor puede forzar `richMode={false}` o `{true}`.
  const isRichMode = Boolean(markdown && (richMode !== undefined ? richMode : hasMarkdownTools));
  // En modo visual el propio editor ya renderiza el contenido (tablas, imágenes, colores, etc.),
  // por lo que "Dividido" y "Vista previa" quedan ocultos por defecto (solo se muestran en modo
  // Markdown plano o si el consumidor activa explícitamente `previewToggle={true}`).
  const effectivePreviewToggle = Boolean(markdown && (previewToggle !== undefined ? previewToggle : !isRichMode));
  const effectiveSplitPreview = Boolean(markdown && !isRichMode && splitPreview);

  const [viewMode, setViewMode] = useState(() => {
    if (defaultPreview && effectivePreviewToggle) return 'preview';
    if (defaultViewMode === 'split' && !effectiveSplitPreview) return 'write';
    if (defaultViewMode === 'preview' && !effectivePreviewToggle) return 'write';
    return defaultViewMode;
  });

  useEffect(() => {
    if (viewMode === 'split' && !effectiveSplitPreview) {
      setViewMode('write');
    } else if (viewMode === 'preview' && !effectivePreviewToggle) {
      setViewMode('write');
    }
  }, [viewMode, effectiveSplitPreview, effectivePreviewToggle]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pendingColor, setPendingColor] = useState(DEFAULT_MARKDOWN_PENDING_COLOR);
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [splitRatio, setSplitRatio] = useState(0.5);
  const [splitWidth, setSplitWidth] = useState(0);

  const textareaRef = useRef(null);
  const richSurfaceRef = useRef(null);
  const sendGroupRef = useRef(null);
  const emojiButtonRef = useRef(null);
  const splitAreaRef = useRef(null);
  const savedSelectionRef = useRef({ start: 0, end: 0 });

  const setTextareaRef = useCallback(
    (node) => {
      textareaRef.current = node;
      if (!isRichMode) {
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }
    },
    [ref, isRichMode]
  );

  const setRichRef = useCallback(
    (handle) => {
      richSurfaceRef.current = handle;
      if (isRichMode) {
        const target = handle?.getElement?.() ?? handle;
        if (typeof ref === 'function') ref(target);
        else if (ref) ref.current = target;
      }
    },
    [ref, isRichMode]
  );

  const { onPaste, previews, clearPreview, clearAllPreviews } = usePasteImage({
    onImagePaste,
    disabled: !onImagePaste || disabled,
  });

  const toolLabels = resolveMarkdownToolLabels(locale, markdownToolLabels);

  const rawAutoCorrect =
    autoCorrect !== undefined
      ? autoCorrect
      : textareaProps?.autoCorrect !== undefined
        ? textareaProps.autoCorrect
        : true;
  const { enabled: initialAcEnabled, options: baseAcOptions } = normalizeAutocorrectProp(rawAutoCorrect);
  const [autoCorrectEnabled, setAutoCorrectEnabled] = useState(initialAcEnabled);

  useEffect(() => {
    setAutoCorrectEnabled(initialAcEnabled);
  }, [initialAcEnabled]);

  useIsomorphicLayoutEffect(() => {
    if (viewMode !== 'split') return undefined;
    const node = splitAreaRef.current;
    if (!node) return undefined;

    const sync = () => {
      const next = node.clientWidth;
      if (next > 0) setSplitWidth((prev) => (Math.abs(prev - next) > 0.5 ? next : prev));
    };

    sync();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', sync);
      return () => window.removeEventListener('resize', sync);
    }

    const observer = new ResizeObserver(sync);
    observer.observe(node);
    return () => observer.disconnect();
  }, [viewMode]);

  const handleAutoCorrectToggle = (next) => {
    if (disabled) return;
    setAutoCorrectEnabled(next);
    onAutoCorrectChange?.(next);
  };

  const effectiveAutoCorrect =
    rawAutoCorrect && typeof rawAutoCorrect === 'object'
      ? { ...rawAutoCorrect, enabled: autoCorrectEnabled }
      : typeof rawAutoCorrect === 'string' && !autoCorrectEnabled
        ? rawAutoCorrect
        : autoCorrectEnabled;

  const { flushInputElement } = useSpanishAutocorrect({
    enabled: autoCorrectEnabled && !disabled,
    ...baseAcOptions,
  });

  const hasText = value.trim().length > 0;
  const canSend = !disabled && (hasText || previews.length > 0);
  const isPurePreview = markdown && viewMode === 'preview';
  const isSplitMode = markdown && viewMode === 'split';

  const focusSelection = (start, end) => {
    setTimeout(() => {
      const textarea = textareaRef.current;
      if (!textarea) return;
      textarea.focus();
      textarea.setSelectionRange(start, end);
    }, 0);
  };

  const getSelectionRange = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      return { start: textarea.selectionStart ?? value.length, end: textarea.selectionEnd ?? value.length };
    }
    return { start: value.length, end: value.length };
  };

  const saveSelection = () => {
    if (isRichMode) {
      richSurfaceRef.current?.saveSelection();
    } else {
      savedSelectionRef.current = getSelectionRange();
    }
  };

  const applyTextareaInsertion = (result) => {
    if (!result) return;
    onChange?.(result.newContent);
    focusSelection(result.newSelectionStart, result.newSelectionEnd);
  };

  const insertFormatting = (before, after = '', defaultText = '') => {
    if (disabled || isPurePreview) return;
    const { start, end } = getSelectionRange();
    applyTextareaInsertion(buildWrappedInsertion(value, start, end, before, after, defaultText));
  };

  const insertLinePrefix = (prefix) => {
    if (disabled || isPurePreview) return;
    const { start, end } = getSelectionRange();
    applyTextareaInsertion(buildLinePrefixInsertion(value, start, end, prefix));
  };

  const handleApplyColor = () => {
    if (disabled || isPurePreview) return;
    if (isRichMode) {
      richSurfaceRef.current?.color(pendingColor, toolLabels.colorDefaultText);
      return;
    }
    const { start, end } = savedSelectionRef.current;
    applyTextareaInsertion(
      buildWrappedInsertion(value, start, end, `{color:${pendingColor}}`, '{/color}', toolLabels.colorDefaultText)
    );
  };

  const handleEmojiSelect = (item, { color: itemColor } = {}) => {
    if (disabled || isPurePreview) return;
    if (isRichMode) {
      richSurfaceRef.current?.emojiOrIcon(item, itemColor);
      return;
    }
    const { start, end } = savedSelectionRef.current;
    applyTextareaInsertion(buildPlainInsertion(value, start, end, toInlineValue(item, { color: itemColor })));
  };

  const getLatestMarkdownValue = () => {
    if (isRichMode && richSurfaceRef.current) {
      return richSurfaceRef.current.flush();
    }
    return value;
  };

  const send = (overrideValue) => {
    const textToSend = overrideValue !== undefined ? overrideValue : getLatestMarkdownValue();
    const canSendNow = !disabled && (textToSend.trim().length > 0 || previews.length > 0);
    if (!canSendNow) return;
    onSend?.(textToSend);
    clearAllPreviews();
  };

  const isSendShortcut = (event) => {
    if (event.key !== 'Enter' || event.nativeEvent?.isComposing) return false;
    if (sendShortcut === 'ctrl+shift+enter') return (event.ctrlKey || event.metaKey) && event.shiftKey;
    if (sendShortcut === 'enter') return !event.shiftKey && !event.ctrlKey && !event.metaKey;
    return false;
  };

  const handleSharedShortcuts = (event, flushValueFn) => {
    if (
      saveShortcut &&
      !disabled &&
      (event.ctrlKey || event.metaKey) &&
      !event.shiftKey &&
      !event.altKey &&
      event.key.toLowerCase() === 's'
    ) {
      event.preventDefault();
      const latest = flushValueFn();
      onSave?.(latest);
      return true;
    }

    if (isSendShortcut(event)) {
      event.preventDefault();
      const latest = flushValueFn();
      send(latest);
      return true;
    }

    if (!disabled && markdown && hasMarkdownTools) {
      const lowerKey = event.key?.toLowerCase();
      if ((event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey) {
        if (lowerKey === 'b' && markdownTools.includes(MARKDOWN_TOOLS.BOLD)) {
          event.preventDefault();
          if (isRichMode) richSurfaceRef.current?.bold(toolLabels.boldDefaultText);
          else insertFormatting('**', '**', toolLabels.boldDefaultText);
          return true;
        }
        if (lowerKey === 'i' && markdownTools.includes(MARKDOWN_TOOLS.ITALIC)) {
          event.preventDefault();
          if (isRichMode) richSurfaceRef.current?.italic(toolLabels.italicDefaultText);
          else insertFormatting('*', '*', toolLabels.italicDefaultText);
          return true;
        }
        if (lowerKey === 'k' && markdownTools.includes(MARKDOWN_TOOLS.LINK) && !isRichMode) {
          event.preventDefault();
          insertFormatting('[', '](https://)', toolLabels.linkDefaultText);
          return true;
        }
      }
    }
    return false;
  };

  const handleTextareaKeyDown = (event) => {
    const handled = handleSharedShortcuts(event, () => {
      const flushed = flushInputElement(event.target, event, null);
      if (flushed) onChange?.(flushed.nextValue);
      return flushed ? flushed.nextValue : value;
    });
    if (handled) return;

    if (!disabled && markdown && hasMarkdownTools && event.key === 'Enter' && !event.nativeEvent?.isComposing) {
      const textarea = textareaRef.current;
      if (textarea) {
        const continuation = buildListContinuation(value, textarea.selectionStart);
        if (continuation) {
          event.preventDefault();
          onChange?.(continuation.newContent);
          focusSelection(continuation.newCursorPosition, continuation.newCursorPosition);
        }
      }
    }
  };

  const handleRichKeyDown = useCallback(
    (event, flushRich) => {
      handleSharedShortcuts(event, () => flushRich?.() ?? getLatestMarkdownValue());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [disabled, saveShortcut, sendShortcut, markdown, hasMarkdownTools, isRichMode, value, previews.length]
  );

  const toolsDisabled = disabled || isPurePreview;
  const resolvedToolColor = toolbarIconColor ?? 'inherit';
  const resolvedMenuBg = menuBgColor ?? bgColor;
  const resolvedMenuText = menuTextColor ?? textColor;
  const resolvedMenuBorder = menuBorderColor ?? borderColor;

  const buildMarkdownToolItems = () => {
    if (!hasMarkdownTools) return [];
    const built = [];

    markdownTools.forEach((toolEntry, idx) => {
      const toolName = typeof toolEntry === 'string' ? toolEntry : toolEntry?.type;
      const key = `__md-${toolName}-${idx}`;

      switch (toolName) {
        case MARKDOWN_TOOLS.SEPARATOR:
          built.push({ type: 'separator', key });
          break;
        case MARKDOWN_TOOLS.BOLD:
          built.push({
            type: 'icon',
            key,
            icon: Bold,
            color: resolvedToolColor,
            tooltip: toolLabels.boldTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () =>
              isRichMode
                ? richSurfaceRef.current?.bold(toolLabels.boldDefaultText)
                : insertFormatting('**', '**', toolLabels.boldDefaultText),
          });
          break;
        case MARKDOWN_TOOLS.ITALIC:
          built.push({
            type: 'icon',
            key,
            icon: Italic,
            color: resolvedToolColor,
            tooltip: toolLabels.italicTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () =>
              isRichMode
                ? richSurfaceRef.current?.italic(toolLabels.italicDefaultText)
                : insertFormatting('*', '*', toolLabels.italicDefaultText),
          });
          break;
        case MARKDOWN_TOOLS.HEADING_1:
        case 'h1':
          built.push({
            type: 'icon',
            key,
            icon: Heading1,
            color: resolvedToolColor,
            tooltip: toolLabels.titleTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () => (isRichMode ? richSurfaceRef.current?.heading(1) : insertLinePrefix('# ')),
          });
          break;
        case MARKDOWN_TOOLS.HEADING_2:
        case 'h2':
          built.push({
            type: 'icon',
            key,
            icon: Heading2,
            color: resolvedToolColor,
            tooltip: toolLabels.heading2Tooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () => (isRichMode ? richSurfaceRef.current?.heading(2) : insertLinePrefix('## ')),
          });
          break;
        case MARKDOWN_TOOLS.HEADING_3:
        case 'h3':
          built.push({
            type: 'icon',
            key,
            icon: Heading3,
            color: resolvedToolColor,
            tooltip: toolLabels.heading3Tooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () => (isRichMode ? richSurfaceRef.current?.heading(3) : insertLinePrefix('### ')),
          });
          break;
        case MARKDOWN_TOOLS.BULLET_LIST:
          built.push({
            type: 'icon',
            key,
            icon: List,
            color: resolvedToolColor,
            tooltip: toolLabels.bulletListTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () => (isRichMode ? richSurfaceRef.current?.bulletList() : insertLinePrefix('- ')),
          });
          break;
        case MARKDOWN_TOOLS.ORDERED_LIST:
          built.push({
            type: 'icon',
            key,
            icon: ListOrdered,
            color: resolvedToolColor,
            tooltip: toolLabels.orderedListTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () => (isRichMode ? richSurfaceRef.current?.orderedList() : insertLinePrefix('1. ')),
          });
          break;
        case MARKDOWN_TOOLS.QUOTE:
          built.push({
            type: 'icon',
            key,
            icon: Quote,
            color: resolvedToolColor,
            tooltip: toolLabels.quoteTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () => (isRichMode ? richSurfaceRef.current?.quote() : insertLinePrefix('> ')),
          });
          break;
        case MARKDOWN_TOOLS.CODE:
        case 'codeBlock':
          built.push({
            type: 'icon',
            key,
            icon: Code,
            color: resolvedToolColor,
            tooltip: toolLabels.codeBlockTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () =>
              isRichMode
                ? richSurfaceRef.current?.codeBlock(toolLabels.codeDefaultText)
                : insertFormatting('```\n', '\n```', toolLabels.codeDefaultText),
          });
          break;
        case MARKDOWN_TOOLS.LINK:
          if (isRichMode) {
            built.push({
              type: 'custom',
              key,
              node: (
                <RichPromptPopover
                  icon={LinkIcon}
                  tooltip={toolLabels.linkTooltip}
                  urlLabel={toolLabels.linkUrlLabel}
                  urlPlaceholder={toolLabels.linkUrlPlaceholder}
                  textLabel={toolLabels.linkTextLabel}
                  textPlaceholder={toolLabels.linkDefaultText}
                  submitLabel={toolLabels.linkSubmitLabel}
                  disabled={toolsDisabled}
                  iconColor={resolvedToolColor}
                  menuBgColor={resolvedMenuBg}
                  menuTextColor={resolvedMenuText}
                  menuBorderColor={resolvedMenuBorder}
                  onOpen={saveSelection}
                  onSubmit={(url, label) => richSurfaceRef.current?.link(url, label)}
                />
              ),
            });
          } else {
            built.push({
              type: 'icon',
              key,
              icon: LinkIcon,
              color: resolvedToolColor,
              tooltip: toolLabels.linkTooltip,
              disabled: toolsDisabled,
              onClick: () => insertFormatting('[', '](https://)', toolLabels.linkDefaultText),
            });
          }
          break;
        case MARKDOWN_TOOLS.IMAGE:
          if (isRichMode) {
            built.push({
              type: 'custom',
              key,
              node: (
                <RichPromptPopover
                  icon={ImageIcon}
                  tooltip={toolLabels.imageTooltip}
                  urlLabel={toolLabels.imageUrlLabel}
                  urlPlaceholder={toolLabels.imageUrlInputPlaceholder}
                  textLabel={toolLabels.imageTextLabel}
                  textPlaceholder={toolLabels.imageAltDefaultText}
                  submitLabel={toolLabels.imageSubmitLabel}
                  disabled={toolsDisabled}
                  iconColor={resolvedToolColor}
                  menuBgColor={resolvedMenuBg}
                  menuTextColor={resolvedMenuText}
                  menuBorderColor={resolvedMenuBorder}
                  onOpen={saveSelection}
                  onSubmit={(url, alt) => richSurfaceRef.current?.image(url, alt)}
                />
              ),
            });
          } else {
            built.push({
              type: 'icon',
              key,
              icon: ImageIcon,
              color: resolvedToolColor,
              tooltip: toolLabels.imageTooltip,
              disabled: toolsDisabled,
              onClick: () =>
                insertFormatting('![', `](${toolLabels.imageUrlPlaceholder})`, toolLabels.imageAltDefaultText),
            });
          }
          break;
        case MARKDOWN_TOOLS.TABLE:
          built.push({
            type: 'icon',
            key,
            icon: TableIcon,
            color: resolvedToolColor,
            tooltip: toolLabels.tableTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () =>
              isRichMode
                ? richSurfaceRef.current?.table(toolLabels.tableColumnLabels, toolLabels.tableRowLabels)
                : insertFormatting(buildTableTemplate(toolLabels.tableColumnLabels, toolLabels.tableRowLabels), ''),
          });
          break;
        case MARKDOWN_TOOLS.COPYABLE:
          built.push({
            type: 'icon',
            key,
            icon: Copy,
            color: resolvedToolColor,
            tooltip: toolLabels.copyableTooltip,
            disabled: toolsDisabled,
            buttonProps: isRichMode ? { onMouseDown: (e) => e.preventDefault() } : undefined,
            onClick: () =>
              isRichMode
                ? richSurfaceRef.current?.copyable(toolLabels.copyableDefaultText)
                : insertFormatting('{copy}', '{/copy}', toolLabels.copyableDefaultText),
          });
          break;
        case MARKDOWN_TOOLS.EMOJI:
          built.push({
            type: 'icon',
            key,
            buttonRef: emojiButtonRef,
            icon: Smile,
            color: resolvedToolColor,
            active: isEmojiPickerOpen,
            tooltip: toolLabels.emojiTooltip,
            disabled: toolsDisabled,
            onClick: () => {
              saveSelection();
              setIsEmojiPickerOpen((prev) => !prev);
            },
          });
          break;
        case MARKDOWN_TOOLS.COLOR:
          built.push({
            type: 'custom',
            key,
            node: (
              <MarkdownColorButton
                pendingColor={pendingColor}
                onOpen={saveSelection}
                onColorPreview={setPendingColor}
                onApplyColor={handleApplyColor}
                disabled={toolsDisabled}
                tooltip={toolLabels.colorTooltip}
                applyLabel={toolLabels.applyColorLabel}
                menuBgColor={resolvedMenuBg}
                menuTextColor={resolvedMenuText}
                menuBorderColor={resolvedMenuBorder}
                colorPickerProps={colorPickerProps}
              />
            ),
          });
          break;
        default:
          break;
      }
    });

    return built;
  };

  const markdownToolItems = buildMarkdownToolItems();

  const items = [...markdownToolItems];
  if (markdownToolItems.length > 0 && toolbar.length > 0) {
    items.push({ type: 'separator', key: '__md-custom-sep' });
  }
  items.push(...toolbar);

  const showViewToggles = effectivePreviewToggle || effectiveSplitPreview;
  if (showViewToggles && items.length > 0 && !items.some((it) => it.type === 'spacer')) {
    items.push({ type: 'spacer', key: '__view-spacer' });
  }
  if (effectiveSplitPreview) {
    items.push({
      type: 'toggle',
      key: '__split',
      label: splitLabel,
      icon: Columns,
      color: resolvedToolColor,
      active: isSplitMode,
      onClick: () => setViewMode((current) => (current === 'split' ? 'write' : 'split')),
    });
  }
  if (effectivePreviewToggle) {
    items.push({
      type: 'toggle',
      key: '__preview',
      label: previewLabel,
      icon: Eye,
      color: resolvedToolColor,
      active: isPurePreview,
      onClick: () => setViewMode((current) => (current === 'preview' ? 'write' : 'preview')),
    });
  }

  const colorVars = {
    ...(bgColor ? { '--chat-composer-bg': bgColor } : {}),
    ...(borderColor ? { '--chat-composer-border': borderColor } : {}),
    ...(textColor ? { '--chat-composer-text': textColor } : {}),
    ...(mutedTextColor ? { '--chat-composer-muted': mutedTextColor } : {}),
    ...(placeholderColor ? { '--chat-composer-placeholder': placeholderColor } : {}),
    ...(toolbarBgColor ? { '--chat-composer-toolbar-bg': toolbarBgColor } : {}),
    ...(toolbarBorderColor ? { '--chat-composer-toolbar-border': toolbarBorderColor } : {}),
    ...(toolbarIconColor ? { '--chat-composer-toolbar-icon': toolbarIconColor } : {}),
    ...(sendMenuIconColor ? { '--chat-composer-send-icon': sendMenuIconColor } : {}),
    ...(menuHoverColor ? { '--chat-composer-menu-hover': menuHoverColor } : {}),
    ...(menuBgColor ? { '--chat-composer-menu-bg': menuBgColor } : {}),
    ...(menuTextColor ? { '--chat-composer-menu-text': menuTextColor } : {}),
    ...(menuBorderColor ? { '--chat-composer-menu-border': menuBorderColor } : {}),
    ...(autoCorrectLabelColor ? { '--chat-composer-autocorrect-color': autoCorrectLabelColor } : {}),
  };

  const editorInput = isRichMode ? (
    <RichMarkdownSurface
      ref={setRichRef}
      value={value}
      onChange={onChange}
      onPasteImage={onImagePaste ? onPaste : undefined}
      onKeyDown={handleRichKeyDown}
      placeholder={placeholder}
      rows={rows}
      maxRows={maxRows}
      disabled={disabled}
      autoCorrect={effectiveAutoCorrect}
      inputBgColor={inputBgColor}
      tableLabels={toolLabels}
      imageDefaultWidth={imageDefaultWidth}
      resizableImages={resizableImages}
      smartCopy={smartCopy}
      resolveImageBlob={resolveImageBlob}
      onImageUpload={onImageUpload}
    />
  ) : (
    <MultilinePlaceholder
      {...textareaProps}
      ref={setTextareaRef}
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      onPaste={onPaste}
      onKeyDown={handleTextareaKeyDown}
      autoCorrect={effectiveAutoCorrect}
      placeholder={placeholder}
      rows={rows}
      maxRows={maxRows}
      disabled={disabled}
      bgColor={inputBgColor ?? 'transparent'}
      showImagePreview={false}
      wrapperClassName={styles.field}
      fullWidth
    />
  );

  const previewNode = (
    <ScrollBar
      vertical
      horizontal={false}
      maxHeight={previewMaxHeight}
      className={styles.markdownScroll}
    >
      <div className={styles.markdownView}>
        {hasText ? (
          <MarkdownContent
            imageDefaultWidth={imageDefaultWidth}
            resizableImages={resizableImages}
            smartCopy={smartCopy}
            resolveImageBlob={resolveImageBlob}
            expandImageLabel={toolLabels.expandImageTooltip}
            shrinkImageLabel={toolLabels.shrinkImageTooltip}
            resizeImageLabel={toolLabels.resizeImageTooltip}
            {...markdownProps}
          >
            {value}
          </MarkdownContent>
        ) : (
          <span className={styles.emptyPreview}>{emptyPreviewText}</span>
        )}
      </div>
    </ScrollBar>
  );

  const splitHandleSize = splitResizableProps?.handleSize ?? 12;
  const availableSplitWidth = Math.max(0, splitWidth - splitHandleSize);
  const splitMinPane =
    availableSplitWidth > 0 ? Math.min(180, Math.max(100, Math.floor(availableSplitWidth * 0.25))) : 160;
  const splitMaxPane =
    availableSplitWidth > 0 ? Math.max(splitMinPane, availableSplitWidth - splitMinPane) : Infinity;
  const currentSplitPaneWidth =
    availableSplitWidth > 0
      ? Math.round(Math.min(splitMaxPane, Math.max(splitMinPane, availableSplitWidth * splitRatio)))
      : 260;

  return (
    <div
      className={`${styles.root} ${className}`.trim()}
      style={{
        ...colorVars,
        ...(width !== undefined ? { width } : {}),
        ...(maxWidth !== undefined ? { maxWidth } : {}),
        ...style,
      }}
    >
      {items.length > 0 && <ComposerToolbar items={items} />}

      {hasMarkdownTools && markdownTools.includes(MARKDOWN_TOOLS.EMOJI) && (
        <EmojiPickerModal
          anchorEl={emojiButtonRef}
          open={isEmojiPickerOpen}
          onClose={() => setIsEmojiPickerOpen(false)}
          onSelect={handleEmojiSelect}
          locale={locale}
          {...emojiPickerProps}
        />
      )}

      <div className={styles.body}>
        {previews.length > 0 && (
          <ImagePastePreview
            previews={previews}
            onRemove={clearPreview}
            label={imagePreviewLabel}
            removeLabel={imageRemoveLabel}
            borderColor={imagePreviewBorderColor}
            thumbBorderColor={imageThumbBorderColor}
            labelBgColor={imageLabelBgColor}
            labelTextColor={imageLabelTextColor}
            className={styles.previews}
            {...imagePreviewProps}
          />
        )}

        {isPurePreview ? (
          previewNode
        ) : isSplitMode ? (
          <div ref={splitAreaRef} className={styles.splitArea}>
            <Resizable
              direction="horizontal"
              handlePosition="end"
              handleSize={splitHandleSize}
              lineColor={borderColor || 'rgba(148, 163, 184, 0.35)'}
              gripBgColor={bgColor || '#ffffff'}
              gripBorderColor={borderColor || 'rgba(148, 163, 184, 0.5)'}
              gripIconColor={mutedTextColor || '#64748b'}
              {...splitResizableProps}
              size={splitResizableProps?.size ?? (availableSplitWidth > 0 ? currentSplitPaneWidth : undefined)}
              defaultSize={splitResizableProps?.defaultSize ?? Math.round(availableSplitWidth * 0.5)}
              minSize={splitResizableProps?.minSize ?? splitMinPane}
              maxSize={splitResizableProps?.maxSize ?? splitMaxPane}
              onSizeChange={(next) => {
                if (availableSplitWidth > 0) setSplitRatio(next / availableSplitWidth);
                splitResizableProps?.onSizeChange?.(next);
              }}
              className={`${styles.splitResizable} ${splitResizableProps?.className || ''}`.trim()}
              style={{
                ...(availableSplitWidth <= 0 ? { width: '50%' } : {}),
                ...(splitResizableProps?.style || {}),
              }}
            >
              <div className={styles.splitEditorPane}>{editorInput}</div>
            </Resizable>
            <div className={styles.splitPreviewPane}>{previewNode}</div>
          </div>
        ) : (
          editorInput
        )}
      </div>

      {(footerToolbar.length > 0 || showSend || autoCorrectToggle) && (
        <div className={styles.footer}>
          {footerToolbar.length > 0 && <ComposerToolbar items={footerToolbar} className={styles.footerTools} />}
          <span className={styles.spacer} />
          {autoCorrectToggle && (
            <div className={`${styles.autoCorrectToggle} ${disabled ? styles.autoCorrectToggleDisabled : ''}`.trim()}>
              {autoCorrectLabel && (
                <span
                  className={styles.autoCorrectLabel}
                  onClick={() => handleAutoCorrectToggle(!autoCorrectEnabled)}
                >
                  <SpellCheck size={14} aria-hidden="true" />
                  <span>{autoCorrectLabel}</span>
                </span>
              )}
              <Swich
                tooltip={{
                  enabled: DEFAULT_AUTOCORRECT_ON_TOOLTIP,
                  disabled: DEFAULT_AUTOCORRECT_OFF_TOOLTIP,
                }}
                {...autoCorrectSwitchProps}
                size={autoCorrectSwitchProps?.size ?? 'small'}
                value={autoCorrectEnabled}
                onChange={handleAutoCorrectToggle}
                disabled={disabled}
              />
            </div>
          )}
          {showSend && (
            <div
              className={`${styles.sendGroup} ${sendMenu.length > 0 ? styles.sendGroupWithMenu : ''}`.trim()}
              ref={sendGroupRef}
            >
              <Button
                {...sendButtonProps}
                variant={Button.VARIANTS.PRIMARY}
                color={sendColor ?? Button.COLORS.PRIMARY}
                icon={sendIcon}
                loading={sendLoading}
                disabled={!canSend}
                onClick={() => send()}
                ToolTip={sendLabel}
                className={styles.sendBtn}
              />
              {sendMenu.length > 0 && (
                <button
                  type="button"
                  className={styles.sendMenuBtn}
                  style={{ background: sendColor ?? Button.COLORS.PRIMARY }}
                  aria-label={sendMenuLabel}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  <ChevronDown size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {sendMenu.length > 0 && (
        <Popper open={menuOpen} anchorEl={sendGroupRef.current} placement="top-end" style={{ zIndex: 1400 }}>
          <ClickAwayListener
            onClickAway={(event) => {
              if (sendGroupRef.current?.contains(event.target)) return;
              setMenuOpen(false);
            }}
          >
            <div
              className={styles.menu}
              role="menu"
              style={{
                ...(menuBgColor ? { '--chat-composer-menu-bg': menuBgColor } : {}),
                ...(menuTextColor ? { '--chat-composer-menu-text': menuTextColor } : {}),
                ...(menuBorderColor ? { '--chat-composer-menu-border': menuBorderColor } : {}),
              }}
              onKeyDown={(event) => { if (event.key === 'Escape') setMenuOpen(false); }}
            >
              {sendMenu.map((item, index) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key ?? index}
                    type="button"
                    role="menuitem"
                    className={styles.menuItem}
                    disabled={item.disabled}
                    onClick={() => {
                      setMenuOpen(false);
                      item.onClick?.(getLatestMarkdownValue());
                    }}
                  >
                    {Icon && <Icon size={16} />}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </ClickAwayListener>
        </Popper>
      )}
    </div>
  );
});

ChatComposer.displayName = 'ChatComposer';
ChatComposer.MARKDOWN_TOOLS = MARKDOWN_TOOLS;
ChatComposer.ALL_MARKDOWN_TOOLS = ALL_MARKDOWN_TOOLS;

export { MARKDOWN_TOOLS, ALL_MARKDOWN_TOOLS };
export default ChatComposer;
