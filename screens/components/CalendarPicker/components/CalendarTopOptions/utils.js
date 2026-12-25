import {
  normalizeOptionsSchema,
  resolveInitialSchemaSelection,
  getSelectedSchemaOptionSet,
  resolveNextSchemaSelection,
} from '../../../Material-UI/Components/MenuPopover/utils';
import {
  TOP_OPTIONS_DISPLAY_MODES,
  DEFAULT_TOP_OPTIONS_DISPLAY_MODE,
  DEFAULT_TOP_OPTIONS_TRIGGER_LABEL,
} from './constants';

export {
  resolveInitialSchemaSelection as resolveInitialTopOptionsSelection,
  getSelectedSchemaOptionSet as getSelectedTopOptionSet,
  resolveNextSchemaSelection as resolveNextTopOptionsSelection,
};

export const normalizeDisplayMode = (mode, fallback = DEFAULT_TOP_OPTIONS_DISPLAY_MODE) => {
  if (!mode || typeof mode !== 'string') return fallback;
  const lower = mode.trim().toLowerCase();
  if (lower === TOP_OPTIONS_DISPLAY_MODES.INLINE) return TOP_OPTIONS_DISPLAY_MODES.INLINE;
  if (lower === TOP_OPTIONS_DISPLAY_MODES.POPOVER) return TOP_OPTIONS_DISPLAY_MODES.POPOVER;
  return fallback;
};

export const normalizeTopOptionsSchema = (schema, overrides = {}) => {
  const normalized = normalizeOptionsSchema(schema, overrides);
  if (!normalized) return null;
  return {
    ...normalized,
    triggerLabel: normalized.triggerLabel ?? DEFAULT_TOP_OPTIONS_TRIGGER_LABEL,
    displayMode: normalizeDisplayMode(normalized.displayMode, DEFAULT_TOP_OPTIONS_DISPLAY_MODE),
  };
};

export const buildTopOptionsTriggerVars = ({
  topOptionsTriggerBgColor,
  topOptionsTriggerTextColor,
  topOptionsTriggerBorderColor,
  topOptionsTriggerHoverBgColor,
  topOptionsTriggerIconColor,
  topOptionsBadgeBgColor,
  topOptionsBadgeTextColor,
  style,
}) => ({
  ...(topOptionsTriggerBgColor ? { '--cp-top-opt-trigger-bg': topOptionsTriggerBgColor } : {}),
  ...(topOptionsTriggerTextColor ? { '--cp-top-opt-trigger-text': topOptionsTriggerTextColor } : {}),
  ...(topOptionsTriggerBorderColor ? { '--cp-top-opt-trigger-border': topOptionsTriggerBorderColor } : {}),
  ...(topOptionsTriggerHoverBgColor ? { '--cp-top-opt-trigger-hover-bg': topOptionsTriggerHoverBgColor } : {}),
  ...(topOptionsTriggerIconColor ? { '--cp-top-opt-trigger-icon': topOptionsTriggerIconColor } : {}),
  ...(topOptionsBadgeBgColor ? { '--cp-top-opt-badge-bg': topOptionsBadgeBgColor } : {}),
  ...(topOptionsBadgeTextColor ? { '--cp-top-opt-badge-text': topOptionsBadgeTextColor } : {}),
  ...style,
});

export const buildTopOptionsPortalVars = ({
  bgColor,
  textColor,
  borderColor,
  mutedColor,
  mutedBgColor,
  hoverColor,
  accentColor,
}) => ({
  ...(bgColor ? { '--cp-bg': bgColor } : {}),
  ...(textColor ? { '--cp-text': textColor } : {}),
  ...(borderColor ? { '--cp-border': borderColor } : {}),
  ...(mutedColor ? { '--cp-muted': mutedColor } : {}),
  ...(mutedBgColor ? { '--cp-muted-bg': mutedBgColor } : {}),
  ...(hoverColor ? { '--cp-hover-bg': hoverColor } : {}),
  ...(accentColor ? { '--cp-accent': accentColor } : {}),
});
