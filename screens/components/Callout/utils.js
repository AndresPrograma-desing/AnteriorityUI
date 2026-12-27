import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import {
  extractUiConfigEnvelope,
  isPlainObject,
  normalizeActionItems,
  sanitizeUiColor,
  sanitizeUiUrl,
} from '../../../common/ui-config/utils';
import {
  CALLOUT_VARIANTS,
  DEFAULT_CALLOUT_THEME,
  DEFAULT_VARIANT,
  MARKDOWN_SYNTAX_PATTERN,
  VARIANT_ICONS,
} from './constants';

const VALID_VARIANTS = new Set(Object.values(CALLOUT_VARIANTS));

export function normalizeCalloutVariant(variant) {
  if (typeof variant === 'string' && VALID_VARIANTS.has(variant)) {
    return variant;
  }
  return DEFAULT_VARIANT;
}

export function resolveCalloutPalette({
  variant = DEFAULT_VARIANT,
  theme = DEFAULT_CALLOUT_THEME,
  bgColor,
  borderColor,
  textColor,
  iconColor,
} = {}) {
  const safeVariant = normalizeCalloutVariant(variant);
  const base = getThemeColors(theme === THEME_MODES.DARK ? THEME_MODES.DARK : THEME_MODES.LIGHT);

  const byVariant = {
    info: {
      bgColor: base.infoBg,
      borderColor: base.infoBorder,
      textColor: base.info,
      iconColor: base.info,
    },
    warning: {
      bgColor: base.warningBg,
      borderColor: base.warningBorder,
      textColor: base.warning,
      iconColor: base.warning,
    },
    danger: {
      bgColor: base.dangerBg,
      borderColor: base.dangerBorder,
      textColor: base.danger,
      iconColor: base.danger,
    },
    success: {
      bgColor: base.successBg,
      borderColor: base.successBorder,
      textColor: base.success,
      iconColor: base.success,
    },
    neutral: {
      bgColor: base.surfaceSubtle,
      borderColor: base.border,
      textColor: base.textSecondary,
      iconColor: base.textSecondary,
    },
  };

  const resolvedBase = byVariant[safeVariant] || byVariant[DEFAULT_VARIANT];
  const finalText = textColor || resolvedBase.textColor;

  return {
    variant: safeVariant,
    bgColor: bgColor || resolvedBase.bgColor,
    borderColor: borderColor || resolvedBase.borderColor,
    textColor: finalText,
    iconColor: iconColor || (textColor ? finalText : resolvedBase.iconColor),
    defaultIcon: VARIANT_ICONS[safeVariant] || VARIANT_ICONS[DEFAULT_VARIANT],
  };
}

export function extractCalloutUiConfig(rawUiConfig) {
  if (!isPlainObject(rawUiConfig)) {
    return { colors: {}, actions: [] };
  }
  const envelope = extractUiConfigEnvelope(rawUiConfig);
  const contentObj = isPlainObject(rawUiConfig.content) ? rawUiConfig.content : {};

  return {
    variant: rawUiConfig.variant,
    theme: envelope.theme,
    title: envelope.title,
    content:
      rawUiConfig.text ??
      rawUiConfig.message ??
      (typeof rawUiConfig.content === 'string' ? rawUiConfig.content : undefined) ??
      contentObj.text ??
      envelope.markdown,
    timestamp: typeof rawUiConfig.timestamp === 'string' ? rawUiConfig.timestamp : undefined,
    icon: envelope.icon,
    iconSize: envelope.iconSize,
    flush: rawUiConfig.flush !== undefined ? Boolean(rawUiConfig.flush) : undefined,
    markdown: rawUiConfig.markdown !== undefined ? Boolean(rawUiConfig.markdown) : undefined,
    href: sanitizeUiUrl(rawUiConfig.href ?? rawUiConfig.url),
    closeLabel: envelope.closeAriaLabel ?? rawUiConfig.closeLabel,
    closeTextButton:
      typeof rawUiConfig.closeTextButton === 'string' ? rawUiConfig.closeTextButton : undefined,
    actions: normalizeActionItems(rawUiConfig.actions ?? envelope.actions),
    colors: {
      ...envelope.colors,
      ...(sanitizeUiColor(rawUiConfig.linkColor)
        ? { linkColor: sanitizeUiColor(rawUiConfig.linkColor) }
        : {}),
      ...(sanitizeUiColor(rawUiConfig.tooltipBgColor)
        ? { tooltipBgColor: sanitizeUiColor(rawUiConfig.tooltipBgColor) }
        : {}),
    },
  };
}

export function sanitizeCalloutHref(href) {
  if (typeof href !== 'string') return undefined;
  const trimmed = href.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('#')) return trimmed;
  return sanitizeUiUrl(trimmed);
}

export function hasMarkdownSyntax(value) {
  if (typeof value !== 'string') return false;
  return MARKDOWN_SYNTAX_PATTERN.test(value);
}
