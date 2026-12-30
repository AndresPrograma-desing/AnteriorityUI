import React from 'react';
import { LIGHT_COLORS } from '../../../common/theme/colors';
import { UiIcon, isPlainObject, sanitizeUiColor } from '../../../common/ui-config/index';
import Chip from '../Chip/index';
import { ICON_SIZES, PIN_INDICATOR_SIZES, VALID_SIZES, DEFAULT_SIZE } from './constants';

export const normalizeSize = (size) =>
  VALID_SIZES.includes(size) ? size : DEFAULT_SIZE;

// Permite pasar strings simples (['Mes', 'Año']) u objetos ({ value, label, icon, badge, chip, disabled, pinned, pinnable }).
export const normalizeOptions = (options) => {
  if (!Array.isArray(options)) return [];
  return options.map((opt) => {
    if (typeof opt === 'string' || typeof opt === 'number') {
      return { value: opt, label: String(opt) };
    }
    return {
      ...opt,
      label: opt?.label ?? String(opt?.value ?? ''),
    };
  });
};

export const renderOptionIcon = (icon, size = DEFAULT_SIZE) => {
  if (!icon) return null;
  const iconSize = ICON_SIZES[size] || ICON_SIZES.small;
  if (React.isValidElement(icon)) return icon;
  if (typeof icon === 'string') {
    return React.createElement(UiIcon, { icon, size: iconSize, color: 'currentColor' });
  }
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    return React.createElement(icon, { size: iconSize });
  }
  return icon;
};

// Renderiza el Chip/badge nativo de una opción (`option.badge` o `option.chip`).
// Acepta string, número, elemento JSX o un objeto `{ label, icon?, variant?, color?, accentColor?,
// bgColor?, textColor?, borderColor?, iconColor?, ...chipProps }`, más props planas en la opción
// (`badgeColor`, `badgeBgColor`, `badgeTextColor`, `badgeBorderColor`, `badgeVariant`, `badgeProps`)
// y defaults globales desde `SegmentedControl`.
export const renderOptionBadge = (option, defaults = {}) => {
  if (!option || typeof option !== 'object') return null;
  const rawBadge = option.badge !== undefined ? option.badge : option.chip;
  if (rawBadge === undefined || rawBadge === null || rawBadge === '' || rawBadge === false) {
    return null;
  }
  if (React.isValidElement(rawBadge)) return rawBadge;

  const obj = isPlainObject(rawBadge) ? rawBadge : { label: String(rawBadge) };
  const label = obj.label ?? obj.text ?? obj.value;
  if (label === undefined || label === null || label === '') return null;

  const {
    label: _l,
    text: _t,
    value: _v,
    icon: objIcon,
    variant: objVariant,
    color: objColor,
    accentColor: objAccent,
    bgColor: objBg,
    textColor: objText,
    borderColor: objBorder,
    iconColor: objIconColor,
    style: objStyle,
    ...objRest
  } = obj;

  const resolvedAccent =
    sanitizeUiColor(objAccent ?? objColor ?? option.badgeAccentColor ?? option.badgeColor) ??
    sanitizeUiColor(defaults.badgeAccentColor) ??
    LIGHT_COLORS.accent;
  const resolvedBg = sanitizeUiColor(objBg ?? option.badgeBgColor ?? defaults.badgeBgColor);
  const resolvedText = sanitizeUiColor(objText ?? option.badgeTextColor ?? defaults.badgeTextColor);
  const resolvedBorder = sanitizeUiColor(objBorder ?? option.badgeBorderColor ?? defaults.badgeBorderColor);
  const resolvedIconColor = sanitizeUiColor(objIconColor ?? option.badgeIconColor ?? defaults.badgeIconColor);
  const resolvedVariant = objVariant ?? option.badgeVariant ?? defaults.badgeVariant ?? 'soft';
  const resolvedIcon = objIcon ?? option.badgeIcon;

  const mergedStyle = {
    minHeight: 19,
    padding: '2px 7px',
    fontSize: '0.7rem',
    fontWeight: 600,
    ...(defaults.badgeProps?.style || {}),
    ...(option.badgeProps?.style || {}),
    ...(objStyle || {}),
  };

  return React.createElement(Chip, {
    label: String(label),
    variant: resolvedVariant,
    size: 'small',
    radius: '999px',
    icon: resolvedIcon,
    accentColor: resolvedAccent,
    bgColor: resolvedBg,
    textColor: resolvedText,
    borderColor: resolvedBorder,
    iconColor: resolvedIconColor,
    ...(defaults.badgeProps || {}),
    ...(option.badgeProps || {}),
    ...objRest,
    style: mergedStyle,
  });
};

export const renderPinIcon = (icon, size = DEFAULT_SIZE) => {
  if (!icon) return null;
  const iconSize = PIN_INDICATOR_SIZES[size] || PIN_INDICATOR_SIZES.small;
  if (React.isValidElement(icon)) {
    return React.cloneElement(icon, {
      size: icon.props.size ?? iconSize,
      'aria-hidden': icon.props['aria-hidden'] ?? true,
    });
  }
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    return React.createElement(icon, { size: iconSize, 'aria-hidden': true });
  }
  return icon;
};

export const orderOptionsWithPins = (options, pinnedList, movePinnedToStart) => {
  if (!movePinnedToStart || !Array.isArray(pinnedList) || pinnedList.length === 0) {
    return options;
  }
  const pinnedSet = new Set(pinnedList);
  const pinnedOptions = [];
  const regularOptions = [];

  options.forEach((opt) => {
    if (pinnedSet.has(opt.value)) {
      pinnedOptions.push(opt);
    } else {
      regularOptions.push(opt);
    }
  });

  // Respeta el orden en el que fueron ancladas.
  pinnedOptions.sort((a, b) => pinnedList.indexOf(a.value) - pinnedList.indexOf(b.value));
  return [...pinnedOptions, ...regularOptions];
};

export const findNextEnabledIndex = (options, startIndex, step) => {
  const len = options.length;
  if (len === 0) return -1;
  for (let i = 1; i <= len; i += 1) {
    const idx = (startIndex + step * i + len) % len;
    if (!options[idx].disabled) return idx;
  }
  return -1;
};
