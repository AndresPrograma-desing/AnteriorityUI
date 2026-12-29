import React from 'react';
import { UiIcon } from '../../../../../../../common/ui-config/index';
import ModalTooltip from '../../../../../ModalTooltip/ModalTooltip';
import {
  DEFAULT_INBOX_ICON_SIZE,
  DEFAULT_INBOX_TOOLTIP_POSITION,
} from '../../constants';

// Envuelve cualquier control de InboxTable con `ModalTooltip` de la librería.
export const InboxTooltip = ({
  text,
  enabled = true,
  disabled = false,
  position = DEFAULT_INBOX_TOOLTIP_POSITION,
  delay,
  colors,
  tooltipProps,
  children,
}) => {
  if (!enabled || disabled || !text) return children;
  return (
    <ModalTooltip
      text={text}
      position={position}
      {...(delay !== undefined ? { delay } : {})}
      bgColor={colors?.tooltipBg}
      textColor={colors?.tooltipText}
      borderColor={colors?.tooltipBorder}
      {...tooltipProps}
    >
      {children}
    </ModalTooltip>
  );
};

// Renderiza un ícono configurable (string vía UiIcon, componente React, JSX o render-prop).
export const renderInboxIcon = (
  customIcon,
  defaultNode,
  size = DEFAULT_INBOX_ICON_SIZE,
  ctx
) => {
  if (customIcon === undefined || customIcon === null) return defaultNode;
  if (
    typeof customIcon === 'function' &&
    !customIcon.prototype?.isReactComponent &&
    ctx
  ) {
    const maybeElement = customIcon({ size, ...ctx });
    if (React.isValidElement(maybeElement)) return maybeElement;
  }
  return <UiIcon icon={customIcon} size={size} color="currentColor" />;
};

export default InboxTooltip;
