import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import { buildEmptySchemaValues } from '../RenderJsonSchema/utils';
import {
  DEFAULT_MODAL_MIN_HEIGHT,
  DEFAULT_MODAL_MIN_WIDTH,
  DEFAULT_MODAL_SIZE,
  DEFAULT_MODAL_VIEWPORT_MARGIN,
  MODAL_SIZE_WIDTHS,
} from './constants';

export function resolveModalWidth({ width, maxWidth, size = DEFAULT_MODAL_SIZE }) {
  if (maxWidth !== undefined) return typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth;
  if (width !== undefined) return typeof width === 'number' ? `${width}px` : width;
  return MODAL_SIZE_WIDTHS[size] || MODAL_SIZE_WIDTHS[DEFAULT_MODAL_SIZE];
}

// Convierte un maxHeight CSS común (px, vh, dvh, rem o número) a píxeles para
// acotar la transición suave de altura del cuerpo del modal sin romper el scroll.
export function resolveMaxHeightPx(maxHeight, viewportHeight = 800) {
  if (typeof maxHeight === 'number' && Number.isFinite(maxHeight)) return maxHeight;
  if (typeof maxHeight !== 'string') return Infinity;
  const trimmed = maxHeight.trim().toLowerCase();
  if (!trimmed || trimmed === 'none' || trimmed === 'auto') return Infinity;

  const pxMatch = trimmed.match(/^([0-9.]+)px$/);
  if (pxMatch) return parseFloat(pxMatch[1]);

  const vhMatch = trimmed.match(/^([0-9.]+)d?vh$/);
  if (vhMatch) return (parseFloat(vhMatch[1]) / 100) * viewportHeight;

  const remMatch = trimmed.match(/^([0-9.]+)rem$/);
  if (remMatch) return parseFloat(remMatch[1]) * 16;

  return Infinity;
}

// Acota el desplazamiento (dx, dy) al arrastrar para que el encabezado nunca quede fuera del viewport.
export function clampModalOffset({
  x,
  y,
  baseRect,
  viewportWidth,
  viewportHeight,
  margin = DEFAULT_MODAL_VIEWPORT_MARGIN,
}) {
  if (!baseRect) return { x, y };
  const minX = margin - baseRect.left;
  const maxX = Math.max(minX, viewportWidth - margin - baseRect.right);
  const minY = margin - baseRect.top;
  const maxY = Math.max(minY, viewportHeight - margin - baseRect.bottom);
  return {
    x: Math.min(Math.max(x, minX), maxX),
    y: Math.min(Math.max(y, minY), maxY),
  };
}

export function clampModalSize({
  width,
  height,
  minWidth = DEFAULT_MODAL_MIN_WIDTH,
  minHeight = DEFAULT_MODAL_MIN_HEIGHT,
  viewportWidth,
  viewportHeight,
  margin = DEFAULT_MODAL_VIEWPORT_MARGIN,
}) {
  const maxW = Math.max(minWidth, viewportWidth - margin * 2);
  const maxH = Math.max(minHeight, viewportHeight - margin * 2);
  return {
    width: Math.min(Math.max(width, minWidth), maxW),
    height: Math.min(Math.max(height, minHeight), maxH),
  };
}

export function hasEditableTextSelection(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA') {
    const start = target.selectionStart;
    const end = target.selectionEnd;
    return typeof start === 'number' && typeof end === 'number' && start !== end;
  }
  if (target.isContentEditable && typeof window !== 'undefined') {
    const sel = window.getSelection?.();
    return Boolean(sel && !sel.isCollapsed);
  }
  return false;
}

export function normalizeModalTabs(tabs) {
  if (!Array.isArray(tabs) || tabs.length === 0) return [];
  return tabs.map((tab, index) => ({
    ...tab,
    value: String(tab.value ?? tab.id ?? `tab-${index}`),
    label: tab.label ?? tab.title ?? `Tab ${index + 1}`,
  }));
}

export function normalizeSchemaInitialData(schema, rawData) {
  const base = schema ? buildEmptySchemaValues(schema) : {};
  if (!rawData || typeof rawData !== 'object') return base;
  return { ...base, ...rawData };
}

export function resolveModalTheme({
  theme = THEME_MODES.LIGHT,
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
}) {
  const base = getThemeColors(theme);
  const triggerBase = getThemeColors(triggerTheme ?? theme);

  return {
    overlay: overlayColor ?? base.overlay,
    bg: bgColor ?? base.surface,
    headerBg: headerBgColor ?? base.surfaceSubtle,
    subHeaderBg: subHeaderBgColor ?? bgColor ?? base.surface,
    bodyBg: bodyBgColor ?? bgColor ?? base.surface,
    footerBg: footerBgColor ?? headerBgColor ?? base.surfaceSubtle,
    tabsSegmentBg: base.surfaceMuted,
    tabsSegmentActiveBg: bgColor ?? base.surface,
    tabsSegmentActiveText: accentColor ?? base.accentText,
    text: textColor ?? base.text,
    muted: mutedTextColor ?? base.textMuted,
    border: borderColor ?? base.border,
    borderStrong: borderStrongColor ?? borderColor ?? base.borderStrong,
    accent: accentColor ?? base.accent,
    icon: iconColor ?? accentColor ?? base.accent,
    badgeBg: badgeBgColor ?? base.chipBg,
    badgeText: badgeTextColor ?? base.chipText,
    badgeBorder: badgeBorderColor ?? base.chipBorder,
    confirmBg: confirmButtonColor ?? accentColor ?? base.accent,
    confirmText: confirmButtonTextColor ?? base.textInverse,
    cancelBg: cancelButtonBgColor ?? base.buttonSecondaryBg,
    cancelText: cancelButtonTextColor ?? base.buttonSecondaryText,
    cancelBorder: cancelButtonBorderColor ?? base.buttonSecondaryBorder,
    closeColor: closeButtonColor ?? mutedTextColor ?? base.textSecondary,
    closeBg: closeButtonBgColor ?? base.buttonSecondaryBg,
    closeBorder: closeButtonBorderColor ?? base.buttonSecondaryBorder,
    closeHoverBg: base.buttonSecondaryHoverBg,
    persistentBg: persistentMessageBgColor ?? base.warningBg,
    persistentText: persistentMessageTextColor ?? base.warning,
    persistentBorder: persistentMessageBorderColor ?? base.warningBorder,
    success: base.success,
    successBg: base.successBg,
    successBorder: base.successBorder,
    shadowModal: base.shadowModal,
    inputBg: base.inputBg,
    inputBorder: base.inputBorder,
    inputText: base.inputText,
    chipBg: base.chipBg,
    chipText: base.chipText,
    chipBorder: base.chipBorder,
    triggerBg: triggerBgColor ?? triggerBase.buttonSecondaryBg,
    triggerText: triggerTextColor ?? triggerBase.buttonSecondaryText,
    triggerBorder: triggerBorderColor ?? triggerBase.buttonSecondaryBorder,
    triggerBorderHover: triggerBorderColor ?? triggerBase.borderStrong,
    triggerHoverBg: triggerHoverBgColor ?? triggerBase.buttonSecondaryHoverBg,
  };
}
