import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { GripVertical, X } from 'lucide-react';
import useKeyboardShortcut, { formatShortcut } from '../../../common/hooks/useKeyboardShortcut';
import {
  extractUiConfigEnvelope,
  UiActionList,
  UiBadgeList,
  UiBlockList,
  UiIcon,
} from '../../../common/ui-config/index';
import Button from '../Button/index';
import Callout from '../Callout/index';
import RenderJsonSchema from '../RenderJsonSchema/index';
import ScrollBar from '../ScrollBar/index';
import SegmentedControl from '../SegmentedControl/index';
import Text from '../Text/index';
import {
  DEFAULT_MODAL_CLOSE_SHORTCUT,
  DEFAULT_MODAL_LABELS,
  DEFAULT_MODAL_MAX_HEIGHT,
  DEFAULT_MODAL_MIN_HEIGHT,
  DEFAULT_MODAL_MIN_WIDTH,
  DEFAULT_MODAL_PERSISTENT,
  DEFAULT_MODAL_PERSISTENT_DURATION,
  DEFAULT_MODAL_PERSISTENT_ICON,
  DEFAULT_MODAL_PERSISTENT_SHAKE_MS,
  DEFAULT_MODAL_SIZE,
  DEFAULT_MODAL_THEME,
  MODAL_SIZES,
  MODAL_THEMES,
} from './constants';
import {
  clampModalOffset,
  clampModalSize,
  hasEditableTextSelection,
  normalizeModalTabs,
  normalizeSchemaInitialData,
  resolveMaxHeightPx,
  resolveModalTheme,
  resolveModalWidth,
} from './utils';
import styles from './index.module.css';

const MarkdownContent = React.lazy(() => import('../MarkdownContent/index'));

const Modal = ({
  isOpen,
  open,
  defaultOpen = false,
  onClose,
  onOpenChange,
  closeOnOverlayClick,
  closeOnEscape,
  closeShortcut,
  persistent,
  persistentMessage,
  persistentMessageDuration,
  persistentMessageIcon,
  onBlockedClose,
  draggable,
  resizable,
  backdrop,
  minWidth,
  minHeight,
  trigger,
  buttonLabel,
  uiConfig,
  config,
  title,
  titleVariant,
  description,
  icon,
  iconSize,
  badge,
  badges,
  headerExtra,
  headerActions,
  subHeader,
  tabs,
  activeTab,
  defaultActiveTab,
  onTabChange,
  children,
  markdown,
  blocks,
  schema,
  formData,
  defaultFormData,
  schemaEditable,
  onFormDataChange,
  onAction,
  disabled = false,
  footer,
  footerExtra,
  actions,
  showActions,
  showCancelButton,
  showConfirmButton,
  cancelText,
  confirmText,
  onCancel,
  onConfirm,
  loading = false,
  showHeader,
  showCloseButton,
  closeAriaLabel,
  bodyFlush,
  scrollable,
  horizontalScroll,
  animateSize,
  size,
  width,
  maxWidth,
  maxHeight,
  zIndex,
  theme,
  triggerTheme,
  bgColor,
  headerBgColor,
  subHeaderBgColor,
  bodyBgColor,
  footerBgColor,
  textColor,
  mutedTextColor,
  borderColor,
  borderStrongColor,
  accentColor,
  iconColor,
  badgeBgColor,
  badgeTextColor,
  badgeBorderColor,
  overlayColor,
  confirmButtonColor,
  confirmButtonTextColor,
  cancelButtonBgColor,
  cancelButtonTextColor,
  cancelButtonBorderColor,
  closeButtonColor,
  closeButtonBgColor,
  closeButtonBorderColor,
  persistentMessageBgColor,
  persistentMessageTextColor,
  persistentMessageBorderColor,
  triggerBgColor,
  triggerTextColor,
  triggerBorderColor,
  triggerHoverBgColor,
  scrollBarProps = {},
  segmentedControlProps = {},
  renderJsonSchemaProps = {},
  markdownProps = {},
  badgeChipProps = {},
  closeButtonProps = {},
  cancelButtonProps = {},
  confirmButtonProps = {},
  triggerButtonProps = {},
  className = '',
  dialogClassName = '',
  style,
}) => {
  const rawEnvelope = useMemo(
    () => extractUiConfigEnvelope(uiConfig ?? config, schema),
    [uiConfig, config, schema]
  );

  const resolvedOpenProp = isOpen !== undefined ? isOpen : open;
  const isControlled = resolvedOpenProp !== undefined;
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const visible = isControlled ? Boolean(resolvedOpenProp) : internalOpen;

  const resolvedTitle = title ?? rawEnvelope.title ?? DEFAULT_MODAL_LABELS.title;
  const resolvedTitleVariant = titleVariant ?? rawEnvelope.titleVariant ?? 'h3';
  const resolvedDescription = description ?? rawEnvelope.description;
  const resolvedIcon = icon ?? rawEnvelope.icon;
  const resolvedIconSize = iconSize ?? rawEnvelope.iconSize ?? 18;
  const resolvedBadge = badge !== undefined ? badge : rawEnvelope.badge;
  const resolvedBadges = badges !== undefined ? badges : rawEnvelope.badges;
  const resolvedHeaderActions =
    headerActions !== undefined ? headerActions : rawEnvelope.headerActions;
  const resolvedButtonLabel =
    buttonLabel ?? rawEnvelope.buttonLabel ?? DEFAULT_MODAL_LABELS.buttonLabel;
  const resolvedTriggerIcon = rawEnvelope.triggerIcon ?? resolvedIcon;
  const resolvedTheme = theme ?? rawEnvelope.theme ?? DEFAULT_MODAL_THEME;
  const resolvedSize = size ?? rawEnvelope.size ?? DEFAULT_MODAL_SIZE;
  const resolvedMaxHeight = maxHeight ?? rawEnvelope.maxHeight ?? DEFAULT_MODAL_MAX_HEIGHT;
  const resolvedMinWidth = minWidth ?? rawEnvelope.minWidth ?? DEFAULT_MODAL_MIN_WIDTH;
  const resolvedMinHeight = minHeight ?? rawEnvelope.minHeight ?? DEFAULT_MODAL_MIN_HEIGHT;
  const resolvedPersistent = Boolean(
    persistent ?? rawEnvelope.persistent ?? DEFAULT_MODAL_PERSISTENT
  );
  const resolvedPersistentMessage =
    persistentMessage !== undefined
      ? persistentMessage
      : rawEnvelope.persistentMessage !== undefined
        ? rawEnvelope.persistentMessage
        : resolvedPersistent
          ? DEFAULT_MODAL_LABELS.persistentMessage
          : undefined;
  const resolvedPersistentMessageDuration =
    persistentMessageDuration ??
    rawEnvelope.persistentMessageDuration ??
    DEFAULT_MODAL_PERSISTENT_DURATION;
  const resolvedPersistentMessageIcon =
    persistentMessageIcon !== undefined
      ? persistentMessageIcon
      : rawEnvelope.persistentMessageIcon !== undefined
        ? rawEnvelope.persistentMessageIcon
        : DEFAULT_MODAL_PERSISTENT_ICON;
  const resolvedCloseOnOverlayClick = resolvedPersistent
    ? false
    : (closeOnOverlayClick ?? rawEnvelope.closeOnOverlayClick ?? true);
  const resolvedCloseOnEscape =
    closeOnEscape !== undefined
      ? closeOnEscape
      : rawEnvelope.closeOnEscape !== undefined
        ? rawEnvelope.closeOnEscape
        : !resolvedPersistent;
  const hasExplicitCloseShortcut =
    closeShortcut !== undefined || rawEnvelope.closeShortcut !== undefined;
  const resolvedCloseShortcut =
    closeShortcut !== undefined
      ? closeShortcut
      : rawEnvelope.closeShortcut !== undefined
        ? rawEnvelope.closeShortcut
        : DEFAULT_MODAL_CLOSE_SHORTCUT;
  const resolvedDraggable = draggable ?? rawEnvelope.draggable ?? true;
  const resolvedResizable = resizable ?? rawEnvelope.resizable ?? false;
  const resolvedBackdrop = backdrop ?? rawEnvelope.backdrop ?? true;
  const resolvedAnimateSize = animateSize ?? rawEnvelope.animateSize ?? true;
  const resolvedShowHeader = showHeader ?? rawEnvelope.showHeader ?? true;
  const resolvedShowCloseButton = showCloseButton ?? rawEnvelope.showCloseButton ?? true;
  const resolvedCloseAriaLabel =
    closeAriaLabel ?? rawEnvelope.closeAriaLabel ?? DEFAULT_MODAL_LABELS.closeAriaLabel;
  const resolvedBodyFlush = bodyFlush ?? rawEnvelope.bodyFlush ?? false;
  const resolvedScrollable = scrollable ?? rawEnvelope.scrollable ?? true;
  const resolvedHorizontalScroll = horizontalScroll ?? rawEnvelope.horizontalScroll ?? false;
  const resolvedMarkdown = markdown ?? rawEnvelope.markdown;
  const resolvedBlocks = blocks ?? rawEnvelope.blocks;
  const resolvedSchema = schema ?? rawEnvelope.schema;
  const resolvedSchemaEditable =
    schemaEditable ??
    rawEnvelope.schemaEditable ??
    Boolean(onFormDataChange || onConfirm);
  const resolvedShowCancelButton = showCancelButton ?? rawEnvelope.showCancelButton ?? true;
  const resolvedShowConfirmButton = showConfirmButton ?? rawEnvelope.showConfirmButton ?? true;
  const resolvedCancelText = cancelText ?? rawEnvelope.cancelText ?? DEFAULT_MODAL_LABELS.cancelText;
  const resolvedConfirmText = confirmText ?? rawEnvelope.confirmText ?? DEFAULT_MODAL_LABELS.confirmText;
  const resolvedActions = actions ?? rawEnvelope.actions;
  const resolvedShowActions =
    showActions ??
    rawEnvelope.showActions ??
    Boolean(onConfirm || (resolvedSchema && resolvedSchemaEditable));
  const resolvedFooterExtra =
    footerExtra !== undefined
      ? footerExtra
      : rawEnvelope.footerText
        ? (
          <Text variant="caption" color={rawEnvelope.colors.mutedTextColor}>
            {rawEnvelope.footerText}
          </Text>
        )
        : null;

  const normalizedTabs = useMemo(
    () => normalizeModalTabs(tabs ?? rawEnvelope.tabs),
    [tabs, rawEnvelope.tabs]
  );

  const isTabControlled = activeTab !== undefined;
  const [internalTab, setInternalTab] = useState(
    () => defaultActiveTab ?? normalizedTabs[0]?.value ?? ''
  );
  const currentTabValue = isTabControlled ? activeTab : internalTab;
  const currentTab =
    normalizedTabs.find((tab) => tab.value === currentTabValue) || normalizedTabs[0] || null;

  const activeSchema = currentTab?.schema ?? resolvedSchema;
  const activeFormDataProp = currentTab?.formData !== undefined ? currentTab.formData : formData;
  const activeDefaultFormData =
    currentTab?.defaultFormData ?? defaultFormData ?? rawEnvelope.defaultFormData;
  const isFormDataControlled = activeFormDataProp !== undefined;

  const [internalFormData, setInternalFormData] = useState(() =>
    normalizeSchemaInitialData(activeSchema, activeDefaultFormData)
  );

  useEffect(() => {
    if (visible && !isFormDataControlled && activeSchema) {
      setInternalFormData(normalizeSchemaInitialData(activeSchema, activeDefaultFormData));
    }
  }, [visible, isFormDataControlled, activeSchema, activeDefaultFormData]);

  const currentFormData = isFormDataControlled
    ? normalizeSchemaInitialData(activeSchema, activeFormDataProp)
    : internalFormData;

  const dialogRef = useRef(null);
  const bodyInnerRef = useRef(null);
  const hasMeasuredBodyRef = useRef(false);
  const dragSessionRef = useRef(null);
  const resizeSessionRef = useRef(null);
  const shakeTimerRef = useRef(null);
  const shakeRafRef = useRef(0);
  const noticeTimerRef = useRef(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [customSize, setCustomSize] = useState(null);
  const [animatedBodyHeight, setAnimatedBodyHeight] = useState(null);
  const [bodyTransitionReady, setBodyTransitionReady] = useState(false);
  const [isBlockedShaking, setIsBlockedShaking] = useState(false);
  const [showPersistentNotice, setShowPersistentNotice] = useState(false);

  const clearFeedbackTimers = useCallback(() => {
    if (shakeTimerRef.current) {
      clearTimeout(shakeTimerRef.current);
      shakeTimerRef.current = null;
    }
    if (shakeRafRef.current) {
      cancelAnimationFrame(shakeRafRef.current);
      shakeRafRef.current = 0;
    }
    if (noticeTimerRef.current) {
      clearTimeout(noticeTimerRef.current);
      noticeTimerRef.current = null;
    }
  }, []);

  const triggerBlockedFeedback = useCallback(
    (reason) => {
      onBlockedClose?.(reason);
      clearFeedbackTimers();
      setIsBlockedShaking(false);
      shakeRafRef.current = requestAnimationFrame(() => {
        setIsBlockedShaking(true);
        shakeTimerRef.current = setTimeout(() => {
          setIsBlockedShaking(false);
          shakeTimerRef.current = null;
        }, DEFAULT_MODAL_PERSISTENT_SHAKE_MS);
      });

      if (resolvedPersistentMessage) {
        setShowPersistentNotice(true);
        if (resolvedPersistentMessageDuration > 0) {
          noticeTimerRef.current = setTimeout(() => {
            setShowPersistentNotice(false);
            noticeTimerRef.current = null;
          }, resolvedPersistentMessageDuration);
        }
      }
    },
    [
      onBlockedClose,
      clearFeedbackTimers,
      resolvedPersistentMessage,
      resolvedPersistentMessageDuration,
    ]
  );

  useEffect(() => () => clearFeedbackTimers(), [clearFeedbackTimers]);

  const setVisible = useCallback(
    (next) => {
      if (!isControlled) setInternalOpen(next);
      onOpenChange?.(next);
      if (!next) onClose?.();
    },
    [isControlled, onOpenChange, onClose]
  );

  useEffect(() => {
    if (!visible) {
      clearFeedbackTimers();
      setDragOffset({ x: 0, y: 0 });
      setIsDragging(false);
      setCustomSize(null);
      setAnimatedBodyHeight(null);
      setBodyTransitionReady(false);
      setIsBlockedShaking(false);
      setShowPersistentNotice(false);
      hasMeasuredBodyRef.current = false;
      dragSessionRef.current = null;
      resizeSessionRef.current = null;
    }
  }, [visible, clearFeedbackTimers]);

  useEffect(() => {
    if (!visible || !resolvedAnimateSize || customSize) return undefined;
    const innerEl = bodyInnerRef.current;
    if (!innerEl || typeof ResizeObserver === 'undefined') return undefined;

    let rafId = 0;
    const syncHeight = () => {
      const contentHeight = Math.ceil(innerEl.scrollHeight || innerEl.getBoundingClientRect().height);
      if (!contentHeight) return;
      const capPx = resolveMaxHeightPx(resolvedMaxHeight, window.innerHeight);
      const nextHeight = Number.isFinite(capPx) ? Math.min(contentHeight, Math.floor(capPx)) : contentHeight;
      setAnimatedBodyHeight((prev) => (prev === nextHeight ? prev : nextHeight));
      if (!hasMeasuredBodyRef.current) {
        hasMeasuredBodyRef.current = true;
        rafId = requestAnimationFrame(() => setBodyTransitionReady(true));
      }
    };

    syncHeight();
    const observer = new ResizeObserver(syncHeight);
    observer.observe(innerEl);
    window.addEventListener('resize', syncHeight);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', syncHeight);
    };
  }, [visible, resolvedAnimateSize, customSize, resolvedMaxHeight]);

  useKeyboardShortcut({
    shortcut: typeof resolvedCloseShortcut === 'string' ? resolvedCloseShortcut : undefined,
    enabled: Boolean(visible && resolvedCloseShortcut),
    preventDefault: false,
    onTrigger: (event) => {
      // Si el usuario tiene texto seleccionado dentro de un input/textarea, respeta Cortar (Ctrl+X).
      if (hasEditableTextSelection(event.target)) return;
      event.preventDefault();
      if (resolvedPersistent && !hasExplicitCloseShortcut) {
        triggerBlockedFeedback('shortcut');
        return;
      }
      setVisible(false);
    },
  });

  const handleDragStart = (event) => {
    if (!resolvedDraggable || event.button !== 0) return;
    if (event.target.closest('button, a, input, textarea, select, [role="button"]')) return;
    const dialogEl = dialogRef.current;
    if (!dialogEl) return;

    const rect = dialogEl.getBoundingClientRect();
    const baseRect = {
      left: rect.left - dragOffset.x,
      top: rect.top - dragOffset.y,
      right: rect.right - dragOffset.x,
      bottom: rect.bottom - dragOffset.y,
    };

    dragSessionRef.current = {
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: dragOffset.x,
      startY: dragOffset.y,
      baseRect,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleDragMove = (event) => {
    const session = dragSessionRef.current;
    if (!session) return;
    const rawX = session.startX + (event.clientX - session.startClientX);
    const rawY = session.startY + (event.clientY - session.startClientY);
    setDragOffset(
      clampModalOffset({
        x: rawX,
        y: rawY,
        baseRect: session.baseRect,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      })
    );
  };

  const handleDragEnd = (event) => {
    if (!dragSessionRef.current) return;
    dragSessionRef.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleResizeStart = (event) => {
    if (!resolvedResizable || event.button !== 0) return;
    const dialogEl = dialogRef.current;
    if (!dialogEl) return;
    event.stopPropagation();
    const rect = dialogEl.getBoundingClientRect();
    resizeSessionRef.current = {
      startClientX: event.clientX,
      startClientY: event.clientY,
      startWidth: rect.width,
      startHeight: rect.height,
    };
    setIsDragging(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleResizeMove = (event) => {
    const session = resizeSessionRef.current;
    if (!session) return;
    const next = clampModalSize({
      width: session.startWidth + (event.clientX - session.startClientX),
      height: session.startHeight + (event.clientY - session.startClientY),
      minWidth: resolvedMinWidth,
      minHeight: resolvedMinHeight,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
    });
    setCustomSize(next);
  };

  const handleResizeEnd = (event) => {
    if (!resizeSessionRef.current) return;
    resizeSessionRef.current = null;
    setIsDragging(false);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleTabChange = (nextTab) => {
    if (!isTabControlled) setInternalTab(nextTab);
    onTabChange?.(nextTab);
  };

  const handleSchemaChange = (nextData, meta) => {
    if (!isFormDataControlled) setInternalFormData(nextData);
    onFormDataChange?.(nextData, meta);
  };

  const handleCancel = () => {
    onCancel?.();
    setVisible(false);
  };

  const handleConfirm = () => {
    if (activeSchema) {
      onConfirm?.(currentFormData);
    } else {
      onConfirm?.();
    }
  };

  useEffect(() => {
    if (!visible || (!resolvedCloseOnEscape && !resolvedPersistent)) return undefined;
    const handleKeyDown = (event) => {
      if (event.key !== 'Escape') return;
      if (resolvedCloseOnEscape) {
        setVisible(false);
      } else if (resolvedPersistent) {
        triggerBlockedFeedback('escape');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, resolvedCloseOnEscape, resolvedPersistent, setVisible, triggerBlockedFeedback]);

  const cfgColors = rawEnvelope.colors || {};
  const colors = resolveModalTheme({
    theme: resolvedTheme,
    triggerTheme,
    bgColor: bgColor ?? cfgColors.bgColor,
    headerBgColor: headerBgColor ?? cfgColors.headerBgColor,
    subHeaderBgColor: subHeaderBgColor ?? cfgColors.subHeaderBgColor,
    bodyBgColor: bodyBgColor ?? cfgColors.bodyBgColor,
    footerBgColor: footerBgColor ?? cfgColors.footerBgColor,
    textColor: textColor ?? cfgColors.textColor,
    mutedTextColor: mutedTextColor ?? cfgColors.mutedTextColor,
    borderColor: borderColor ?? cfgColors.borderColor,
    borderStrongColor: borderStrongColor ?? cfgColors.borderStrongColor,
    accentColor: accentColor ?? cfgColors.accentColor,
    iconColor: iconColor ?? cfgColors.iconColor,
    badgeBgColor: badgeBgColor ?? cfgColors.badgeBgColor,
    badgeTextColor: badgeTextColor ?? cfgColors.badgeTextColor,
    badgeBorderColor: badgeBorderColor ?? cfgColors.badgeBorderColor,
    overlayColor: overlayColor ?? cfgColors.overlayColor,
    confirmButtonColor: confirmButtonColor ?? cfgColors.confirmButtonColor,
    confirmButtonTextColor: confirmButtonTextColor ?? cfgColors.confirmButtonTextColor,
    cancelButtonBgColor: cancelButtonBgColor ?? cfgColors.cancelButtonBgColor,
    cancelButtonTextColor: cancelButtonTextColor ?? cfgColors.cancelButtonTextColor,
    cancelButtonBorderColor: cancelButtonBorderColor ?? cfgColors.cancelButtonBorderColor,
    closeButtonColor: closeButtonColor ?? cfgColors.closeButtonColor,
    closeButtonBgColor: closeButtonBgColor ?? cfgColors.closeButtonBgColor,
    closeButtonBorderColor: closeButtonBorderColor ?? cfgColors.closeButtonBorderColor,
    persistentMessageBgColor:
      persistentMessageBgColor ?? cfgColors.persistentMessageBgColor,
    persistentMessageTextColor:
      persistentMessageTextColor ?? cfgColors.persistentMessageTextColor,
    persistentMessageBorderColor:
      persistentMessageBorderColor ?? cfgColors.persistentMessageBorderColor,
    triggerBgColor: triggerBgColor ?? cfgColors.triggerBgColor,
    triggerTextColor: triggerTextColor ?? cfgColors.triggerTextColor,
    triggerBorderColor: triggerBorderColor ?? cfgColors.triggerBorderColor,
    triggerHoverBgColor,
  });

  const resolvedDialogWidth = resolveModalWidth({
    width: width ?? rawEnvelope.width,
    maxWidth: maxWidth ?? rawEnvelope.maxWidth,
    size: resolvedSize,
  });

  const cssVars = {
    '--modal-overlay': colors.overlay,
    '--modal-bg': colors.bg,
    '--modal-header-bg': colors.headerBg,
    '--modal-subheader-bg': colors.subHeaderBg,
    '--modal-body-bg': colors.bodyBg,
    '--modal-footer-bg': colors.footerBg,
    '--modal-text': colors.text,
    '--modal-muted': colors.muted,
    '--modal-border': colors.border,
    '--modal-icon': colors.icon,
    '--modal-shadow': colors.shadowModal,
    '--modal-persistent-bg': colors.persistentBg,
    '--modal-persistent-text': colors.persistentText,
    '--modal-persistent-border': colors.persistentBorder,
    ...(zIndex !== undefined ? { zIndex } : {}),
  };

  const { style: closeBtnStyle, ...restCloseBtnProps } = closeButtonProps || {};
  const { style: cancelBtnStyle, ...restCancelBtnProps } = cancelButtonProps || {};
  const { style: confirmBtnStyle, ...restConfirmBtnProps } = confirmButtonProps || {};
  const { style: triggerBtnStyle, ...restTriggerBtnProps } = triggerButtonProps || {};

  const getActionContext = useCallback(
    () => ({
      formData: activeSchema ? currentFormData : undefined,
      activeTab: currentTab?.value,
    }),
    [activeSchema, currentFormData, currentTab]
  );

  const defaultCopyText = useMemo(() => {
    if (currentTab?.markdown) return currentTab.markdown;
    if (resolvedMarkdown) return resolvedMarkdown;
    if (activeSchema) {
      try {
        return JSON.stringify(currentFormData, null, 2);
      } catch {
        return '';
      }
    }
    return '';
  }, [currentTab, resolvedMarkdown, activeSchema, currentFormData]);

  const renderMarkdownBlock = (mdText) => (
    <div className={styles.markdownSection}>
      <Suspense
        fallback={
          <Text variant="caption" color={colors.muted}>
            {DEFAULT_MODAL_LABELS.loadingMarkdown}
          </Text>
        }
      >
        <MarkdownContent
          linkColor={colors.accent}
          style={{ color: colors.text }}
          {...markdownProps}
        >
          {mdText}
        </MarkdownContent>
      </Suspense>
    </div>
  );

  const renderSchemaBlock = (targetSchema, editableFlag) => (
    <RenderJsonSchema
      schema={targetSchema}
      formData={currentFormData}
      editable={editableFlag}
      disabled={disabled || loading}
      onChange={handleSchemaChange}
      showTitle={false}
      bordered={false}
      bgColor={colors.bodyBg}
      textColor={colors.text}
      labelColor={colors.text}
      mutedTextColor={colors.muted}
      borderColor={colors.border}
      accentColor={colors.accent}
      inputBgColor={colors.inputBg}
      inputBorderColor={colors.inputBorder}
      inputTextColor={colors.inputText}
      chipBgColor={colors.chipBg}
      chipTextColor={colors.chipText}
      chipBorderColor={colors.chipBorder}
      {...renderJsonSchemaProps}
    />
  );

  const renderBlocksSection = (targetBlocks) => (
    <UiBlockList
      blocks={targetBlocks}
      themeColors={colors}
      disabled={disabled || loading}
      onAction={onAction}
      onConfirm={handleConfirm}
      onClose={() => setVisible(false)}
      getActionContext={getActionContext}
      renderMarkdown={renderMarkdownBlock}
      renderSchema={(s, ed) => renderSchemaBlock(s, ed ?? resolvedSchemaEditable)}
    />
  );

  const renderBodyContent = () => {
    if (currentTab) {
      const tabEditable = currentTab.editable ?? resolvedSchemaEditable;
      const tabRenderResult =
        typeof currentTab.render === 'function'
          ? currentTab.render({
              tab: currentTab,
              formData: currentFormData,
              setFormData: handleSchemaChange,
              close: () => setVisible(false),
            })
          : currentTab.content ?? currentTab.children;

      return (
        <>
          {currentTab.markdown && renderMarkdownBlock(currentTab.markdown)}
          {currentTab.blocks && renderBlocksSection(currentTab.blocks)}
          {currentTab.schema && renderSchemaBlock(currentTab.schema, tabEditable)}
          {tabRenderResult}
        </>
      );
    }

    return (
      <>
        {resolvedMarkdown && renderMarkdownBlock(resolvedMarkdown)}
        {resolvedBlocks && renderBlocksSection(resolvedBlocks)}
        {resolvedSchema && renderSchemaBlock(resolvedSchema, resolvedSchemaEditable)}
        {children}
      </>
    );
  };

  const hasSubHeader = Boolean(
    normalizedTabs.length > 1 || resolvedDescription || subHeader
  );

  const hasFooter = Boolean(
    footer !== undefined
      ? footer
      : (Array.isArray(resolvedActions) && resolvedActions.length > 0) || resolvedShowActions
  );

  const renderHeaderActionsNode = () => {
    if (!resolvedHeaderActions) return null;
    if (Array.isArray(resolvedHeaderActions)) {
      return (
        <UiActionList
          actions={resolvedHeaderActions}
          themeColors={colors}
          disabled={disabled || loading}
          onAction={onAction}
          onConfirm={handleConfirm}
          onClose={() => setVisible(false)}
          getActionContext={getActionContext}
          defaultCopyText={defaultCopyText}
        />
      );
    }
    return resolvedHeaderActions;
  };

  const renderTrigger = () => {
    if (trigger === null) return null;
    if (typeof trigger === 'function') {
      return trigger({
        open: () => setVisible(true),
        close: () => setVisible(false),
        toggle: () => setVisible(!visible),
        isOpen: visible,
      });
    }
    if (React.isValidElement(trigger)) {
      return React.cloneElement(trigger, {
        onClick: (e) => {
          trigger.props.onClick?.(e);
          if (!e.defaultPrevented) setVisible(true);
        },
      });
    }
    if (isControlled && !buttonLabel && !rawEnvelope.buttonLabel) return null;
    return (
      <div className={`${styles.triggerWrapper} ${className}`.trim()} style={style}>
        <Button
          variant={Button.VARIANTS.OUTLINE}
          size={Button.SIZES.SMALL}
          icon={resolvedTriggerIcon ? <UiIcon icon={resolvedTriggerIcon} size={15} color={colors.triggerText} /> : undefined}
          onClick={() => setVisible(true)}
          {...restTriggerBtnProps}
          style={{
            backgroundColor: colors.triggerBg,
            color: colors.triggerText,
            border: `1px solid ${colors.triggerBorder}`,
            borderColor: colors.triggerBorder,
            borderRadius: '8px',
            fontWeight: 600,
            '&:hover': {
              borderColor: colors.triggerBorderHover,
              backgroundColor: colors.triggerHoverBg,
            },
            ...(triggerBtnStyle || {}),
          }}
        >
          <Text variant="inherit" noWrap>
            {resolvedButtonLabel}
          </Text>
        </Button>
      </div>
    );
  };

  const bodyContent = (
    <div
      ref={bodyInnerRef}
      className={`${styles.bodyInner} ${resolvedBodyFlush ? styles.bodyFlush : ''}`.trim()}
    >
      {renderBodyContent()}
    </div>
  );

  const useSmoothBodyHeight = Boolean(
    resolvedAnimateSize && !customSize && animatedBodyHeight !== null
  );
  const isMoved = dragOffset.x !== 0 || dragOffset.y !== 0;
  const formattedCloseShortcut =
    typeof resolvedCloseShortcut === 'string' ? formatShortcut(resolvedCloseShortcut) : '';

  return (
    <>
      {renderTrigger()}
      {visible &&
        createPortal(
          <div
            className={`${styles.overlay} ${!resolvedBackdrop ? styles.overlayFloating : ''}`.trim()}
            style={cssVars}
            onClick={
              resolvedBackdrop
                ? () => {
                    if (resolvedCloseOnOverlayClick) {
                      setVisible(false);
                    } else if (resolvedPersistent || resolvedPersistentMessage) {
                      triggerBlockedFeedback('overlay');
                    }
                  }
                : undefined
            }
            role="dialog"
            aria-modal={resolvedBackdrop ? 'true' : 'false'}
            aria-label={resolvedTitle || resolvedCloseAriaLabel}
          >
            <div
              ref={dialogRef}
              className={`${styles.dialog} ${isMoved || customSize ? styles.dialogPositioned : ''} ${isDragging ? styles.dialogDragging : ''} ${isBlockedShaking ? styles.dialogBlockedShake : ''} ${dialogClassName}`.trim()}
              style={{
                '--modal-drag-x': `${dragOffset.x}px`,
                '--modal-drag-y': `${dragOffset.y}px`,
                maxWidth: customSize ? `${customSize.width}px` : resolvedDialogWidth,
                ...(customSize ? { width: `${customSize.width}px`, height: `${customSize.height}px`, maxHeight: `${customSize.height}px` } : {}),
                ...(isMoved ? { transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)` } : {}),
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {resolvedShowHeader && (
                <div
                  className={`${styles.header} ${resolvedDraggable ? styles.headerDraggable : ''} ${isDragging && dragSessionRef.current ? styles.headerDragging : ''}`.trim()}
                  onPointerDown={resolvedDraggable ? handleDragStart : undefined}
                  onPointerMove={resolvedDraggable ? handleDragMove : undefined}
                  onPointerUp={resolvedDraggable ? handleDragEnd : undefined}
                  onPointerCancel={resolvedDraggable ? handleDragEnd : undefined}
                  onDoubleClick={resolvedDraggable ? () => setDragOffset({ x: 0, y: 0 }) : undefined}
                >
                  <div className={styles.headerLeft}>
                    {resolvedDraggable && (
                      <span className={styles.dragGrip} aria-hidden="true">
                        <GripVertical size={15} />
                      </span>
                    )}
                    {resolvedIcon && (
                      <span className={styles.headerIcon}>
                        <UiIcon icon={resolvedIcon} size={resolvedIconSize} color={colors.icon} />
                      </span>
                    )}
                    {resolvedTitle && (
                      <Text variant={resolvedTitleVariant} color={colors.text} truncate>
                        {resolvedTitle}
                      </Text>
                    )}
                    <UiBadgeList
                      badge={resolvedBadge}
                      badges={resolvedBadges}
                      defaultBgColor={colors.badgeBg}
                      defaultTextColor={colors.badgeText}
                      defaultBorderColor={colors.badgeBorder}
                      chipProps={badgeChipProps}
                      onAction={onAction}
                      getActionContext={getActionContext}
                    />
                    {headerExtra}
                  </div>

                  <div className={styles.headerRight}>
                    {renderHeaderActionsNode()}
                    {resolvedShowCloseButton && (
                      <Button
                        variant={Button.VARIANTS.OUTLINE}
                        onClick={() => setVisible(false)}
                        aria-label={resolvedCloseAriaLabel}
                        ToolTip={formattedCloseShortcut ? `${resolvedCloseAriaLabel} (${formattedCloseShortcut})` : false}
                        {...restCloseBtnProps}
                        style={{
                          minWidth: 32,
                          width: 32,
                          height: 32,
                          padding: 0,
                          borderRadius: '8px',
                          backgroundColor: colors.closeBg,
                          border: `1px solid ${colors.closeBorder}`,
                          borderColor: colors.closeBorder,
                          color: colors.closeColor,
                          '&:hover': {
                            borderColor: colors.borderStrong,
                            backgroundColor: colors.closeHoverBg,
                          },
                          ...(closeBtnStyle || {}),
                        }}
                      >
                        <X size={16} />
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {hasSubHeader && (
                <div className={styles.subHeader}>
                  {normalizedTabs.length > 1 ? (
                    <SegmentedControl
                      size="small"
                      value={currentTab?.value}
                      onChange={handleTabChange}
                      options={normalizedTabs.map((tab) => ({
                        value: tab.value,
                        label: tab.label,
                        icon: tab.icon ? <UiIcon icon={tab.icon} size={14} /> : undefined,
                      }))}
                      bgColor={colors.tabsSegmentBg}
                      borderColor={colors.border}
                      activeBgColor={colors.tabsSegmentActiveBg}
                      activeBorderColor={colors.borderStrong}
                      textColor={colors.muted}
                      hoverTextColor={colors.text}
                      activeTextColor={colors.tabsSegmentActiveText}
                      {...segmentedControlProps}
                    />
                  ) : (
                    subHeader || <span />
                  )}

                  {resolvedDescription && (
                    <Text variant="caption" color={colors.muted}>
                      {resolvedDescription}
                    </Text>
                  )}
                </div>
              )}

              {showPersistentNotice && resolvedPersistentMessage && (
                <Callout
                  flush
                  variant="warning"
                  theme={resolvedTheme}
                  icon={resolvedPersistentMessageIcon}
                  bgColor={colors.persistentBg}
                  textColor={colors.persistentText}
                  borderColor={colors.persistentBorder}
                  iconColor={colors.persistentText}
                  role="status"
                  aria-live="polite"
                  style={{ flexShrink: 0 }}
                >
                  {resolvedPersistentMessage}
                </Callout>
              )}

              <div
                className={`${styles.body} ${useSmoothBodyHeight && bodyTransitionReady ? styles.bodyAnimated : ''}`.trim()}
                style={useSmoothBodyHeight ? { height: `${animatedBodyHeight}px` } : undefined}
              >
                {resolvedScrollable ? (
                  <ScrollBar
                    vertical
                    horizontal={resolvedHorizontalScroll}
                    autoHide={false}
                    reserveTrackSpace
                    maxHeight={customSize || useSmoothBodyHeight ? '100%' : resolvedMaxHeight}
                    className={`${styles.scrollArea} ${customSize || useSmoothBodyHeight ? styles.scrollAreaResized : ''}`.trim()}
                    {...scrollBarProps}
                  >
                    {bodyContent}
                  </ScrollBar>
                ) : (
                  bodyContent
                )}
              </div>

              {hasFooter && (
                <div className={styles.footer}>
                  {footer !== undefined ? (
                    footer
                  ) : (
                    <>
                      {resolvedFooterExtra}
                      <div className={styles.footerRight}>
                        {Array.isArray(resolvedActions) && resolvedActions.length > 0 ? (
                          <UiActionList
                            actions={resolvedActions}
                            themeColors={colors}
                            disabled={disabled || loading}
                            onAction={onAction}
                            onConfirm={handleConfirm}
                            onClose={() => setVisible(false)}
                            getActionContext={getActionContext}
                            defaultCopyText={defaultCopyText}
                          />
                        ) : (
                          <>
                            {resolvedShowCancelButton && (
                              <Button
                                variant={Button.VARIANTS.OUTLINE}
                                disabled={loading}
                                onClick={handleCancel}
                                {...restCancelBtnProps}
                                style={{
                                  backgroundColor: colors.cancelBg,
                                  color: colors.cancelText,
                                  border: `1px solid ${colors.cancelBorder}`,
                                  borderColor: colors.cancelBorder,
                                  fontWeight: 500,
                                  '&:hover': {
                                    borderColor: colors.borderStrong,
                                    backgroundColor: 'color-mix(in srgb, currentColor 6%, transparent)',
                                  },
                                  ...(cancelBtnStyle || {}),
                                }}
                              >
                                <Text variant="inherit" noWrap>
                                  {resolvedCancelText}
                                </Text>
                              </Button>
                            )}
                            {resolvedShowConfirmButton && (
                              <Button
                                variant={Button.VARIANTS.PRIMARY}
                                color={colors.confirmBg}
                                loading={loading}
                                disabled={disabled}
                                onClick={handleConfirm}
                                {...restConfirmBtnProps}
                                style={{
                                  color: colors.confirmText,
                                  fontWeight: 600,
                                  ...(confirmBtnStyle || {}),
                                }}
                              >
                                <Text variant="inherit" noWrap>
                                  {resolvedConfirmText}
                                </Text>
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </>
                  )}
                </div>
              )}

              {resolvedResizable && (
                <div
                  className={styles.resizeHandle}
                  role="separator"
                  aria-label={DEFAULT_MODAL_LABELS.resizeAriaLabel}
                  onPointerDown={handleResizeStart}
                  onPointerMove={handleResizeMove}
                  onPointerUp={handleResizeEnd}
                  onPointerCancel={handleResizeEnd}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true">
                    <path d="M9 1L1 9M9 5L5 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </div>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};

Modal.SIZES = MODAL_SIZES;
Modal.THEMES = MODAL_THEMES;

export { MODAL_SIZES, MODAL_THEMES };
export default Modal;
