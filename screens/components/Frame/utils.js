import React from 'react';
import {
  DEFAULT_CANCEL_TEXT,
  DEFAULT_CONFIRM_TEXT,
  DEFAULT_ICON_SIZE,
} from './constants';

export const normalizeOption = (value, allowed, fallback) =>
  allowed.includes(value) ? value : fallback;

export const formatDimension = (value) => {
  if (value === undefined || value === null || value === '') return undefined;
  return typeof value === 'number' ? `${value}px` : value;
};

// Acepta tanto un ReactNode (<Info size={20} />) como una referencia de componente (Info).
export const renderFrameIcon = (icon, size = DEFAULT_ICON_SIZE) => {
  if (!icon) return null;
  if (React.isValidElement(icon)) return icon;
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    return React.createElement(icon, { size });
  }
  return icon;
};

export const resolveButtonIcon = (icon) => {
  if (!icon) return { iconProp: undefined, startIconProp: undefined };
  if (React.isValidElement(icon)) {
    return { iconProp: undefined, startIconProp: icon };
  }
  return { iconProp: icon, startIconProp: undefined };
};

export const resolveFooterState = ({
  showFooter,
  footer,
  cancelText,
  confirmText,
  onCancel,
  onConfirm,
  cancelButtonProps,
  confirmButtonProps,
  onClose,
}) => {
  const hasCancelConfig = Boolean(
    cancelText !== undefined ||
      onCancel !== undefined ||
      cancelButtonProps !== undefined
  );
  const hasConfirmConfig = Boolean(
    confirmText !== undefined ||
      onConfirm !== undefined ||
      confirmButtonProps !== undefined
  );
  const hasCustomFooter = footer !== undefined && footer !== null && footer !== false;

  const shouldShowFooter =
    showFooter === false
      ? false
      : Boolean(showFooter || hasCustomFooter || hasCancelConfig || hasConfirmConfig);

  if (!shouldShowFooter) {
    return {
      shouldShowFooter: false,
      hasCustomFooter: false,
      showCancel: false,
      showConfirm: false,
      resolvedCancelText: DEFAULT_CANCEL_TEXT,
      resolvedConfirmText: DEFAULT_CONFIRM_TEXT,
      resolvedOnCancel: undefined,
    };
  }

  const showCancel =
    !hasCustomFooter &&
    cancelText !== false &&
    (hasCancelConfig || (showFooter === true && !hasConfirmConfig));

  const showConfirm =
    !hasCustomFooter &&
    confirmText !== false &&
    (hasConfirmConfig || (showFooter === true && !hasCancelConfig));

  return {
    shouldShowFooter: true,
    hasCustomFooter,
    showCancel,
    showConfirm,
    resolvedCancelText:
      typeof cancelText === 'string' ? cancelText : DEFAULT_CANCEL_TEXT,
    resolvedConfirmText:
      typeof confirmText === 'string' ? confirmText : DEFAULT_CONFIRM_TEXT,
    resolvedOnCancel: onCancel ?? onClose,
  };
};
