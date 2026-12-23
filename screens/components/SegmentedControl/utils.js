import React from 'react';
import { ICON_SIZES, PIN_INDICATOR_SIZES, VALID_SIZES, DEFAULT_SIZE } from './constants';

export const normalizeSize = (size) =>
  VALID_SIZES.includes(size) ? size : DEFAULT_SIZE;

// Permite pasar strings simples (['Mes', 'Año']) u objetos ({ value, label, icon, disabled, pinned, pinnable }).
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
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    return React.createElement(icon, { size: iconSize });
  }
  return icon;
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
