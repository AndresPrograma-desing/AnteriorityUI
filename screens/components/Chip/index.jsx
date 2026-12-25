import React from 'react';
import { X as CloseIcon } from 'lucide-react';
import Text from '../Text/index';
import styles from './index.module.css';
import {
  CHIP_VARIANTS,
  CHIP_SIZES,
  CHIP_ICON_POSITIONS,
  DEFAULT_CHIP_VARIANT,
  DEFAULT_CHIP_SIZE,
  DEFAULT_CHIP_ICON_POSITION,
  DEFAULT_CHIP_RADIUS,
  DEFAULT_CHIP_DELETE_ARIA_LABEL,
  CHIP_ICON_SIZES,
  CHIP_DELETE_ICON_SIZES,
  CHIP_AVATAR_SIZES,
} from './constants';

function renderIconNode(icon, size) {
  if (!icon) return null;
  if (React.isValidElement(icon)) {
    return React.cloneElement(icon, {
      size: icon.props.size ?? size,
      'aria-hidden': icon.props['aria-hidden'] ?? true,
    });
  }
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
    const IconComponent = icon;
    return <IconComponent size={size} aria-hidden="true" />;
  }
  return icon;
}

const Chip = React.forwardRef(({
  label,
  children,
  icon,
  showIcon = true,
  iconPosition = DEFAULT_CHIP_ICON_POSITION,
  iconSize,
  endIcon,
  avatar,
  variant = DEFAULT_CHIP_VARIANT,
  size = DEFAULT_CHIP_SIZE,
  radius = DEFAULT_CHIP_RADIUS,
  fullWidth = false,
  maxWidth,
  clickable,
  selected = false,
  disabled = false,
  onClick,
  onDelete,
  deleteIcon,
  deleteIconSize,
  deleteAriaLabel = DEFAULT_CHIP_DELETE_ARIA_LABEL,
  deleteButtonProps = {},
  bgColor,
  textColor,
  iconColor,
  borderColor,
  accentColor,
  hoverBgColor,
  hoverBorderColor,
  hoverTextColor,
  deleteIconColor,
  deleteHoverBgColor,
  deleteHoverColor,
  className = '',
  style = {},
  ...props
}, ref) => {
  const resolvedSize = CHIP_ICON_SIZES[size] ? size : DEFAULT_CHIP_SIZE;
  const resolvedIconSize = iconSize ?? CHIP_ICON_SIZES[resolvedSize];
  const resolvedDeleteIconSize = deleteIconSize ?? CHIP_DELETE_ICON_SIZES[resolvedSize];
  const resolvedAvatarSize = CHIP_AVATAR_SIZES[resolvedSize];

  const sizeClass =
    resolvedSize === CHIP_SIZES.SMALL
      ? styles.sizeSmall
      : resolvedSize === CHIP_SIZES.LARGE
        ? styles.sizeLarge
        : styles.sizeMedium;

  const variantClass =
    variant === CHIP_VARIANTS.FILLED
      ? styles.variantFilled
      : variant === CHIP_VARIANTS.SOFT
        ? styles.variantSoft
        : styles.variantOutlined;

  const isInteractive = !disabled && (clickable ?? Boolean(onClick));
  const useNativeButton = Boolean((clickable ?? Boolean(onClick)) && !onDelete);
  const RootTag = useNativeButton ? 'button' : 'span';
  const content = label !== undefined && label !== null && label !== '' ? label : children;
  const hasContent = content !== undefined && content !== null && content !== '';
  const shouldRenderIcon = Boolean(showIcon && icon);
  const renderedIcon = shouldRenderIcon ? renderIconNode(icon, resolvedIconSize) : null;
  const renderedEndIcon = endIcon ? renderIconNode(endIcon, resolvedIconSize) : null;

  let renderedAvatar = null;
  if (React.isValidElement(avatar)) {
    renderedAvatar = React.cloneElement(avatar, {
      size: avatar.props.size ?? resolvedAvatarSize,
    });
  } else if (avatar) {
    renderedAvatar = avatar;
  }

  const resolvedRadius = typeof radius === 'number' ? `${radius}px` : radius;
  const resolvedMaxWidth = typeof maxWidth === 'number' ? `${maxWidth}px` : maxWidth;

  const themeVars = {
    ...(resolvedRadius ? { '--chip-radius': resolvedRadius } : {}),
    ...(bgColor ? { '--chip-bg': bgColor } : {}),
    ...(textColor ? { '--chip-text': textColor } : {}),
    ...(iconColor ? { '--chip-icon': iconColor } : {}),
    ...(borderColor ? { '--chip-border': borderColor } : {}),
    ...(accentColor ? { '--chip-accent': accentColor } : {}),
    ...(hoverBgColor ? { '--chip-hover-bg': hoverBgColor } : {}),
    ...(hoverBorderColor ? { '--chip-hover-border': hoverBorderColor } : {}),
    ...(hoverTextColor ? { '--chip-hover-text': hoverTextColor } : {}),
    ...(deleteIconColor ? { '--chip-delete-color': deleteIconColor } : {}),
    ...(deleteHoverBgColor ? { '--chip-delete-hover-bg': deleteHoverBgColor } : {}),
    ...(deleteHoverColor ? { '--chip-delete-hover-color': deleteHoverColor } : {}),
    ...(resolvedMaxWidth ? { maxWidth: resolvedMaxWidth } : {}),
    ...style,
  };

  const handleKeyDown = (event) => {
    props.onKeyDown?.(event);
    if (useNativeButton || !isInteractive || event.defaultPrevented) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick?.(event);
    }
  };

  const handleDeleteClick = (event) => {
    event.stopPropagation();
    deleteButtonProps.onClick?.(event);
    if (disabled || event.defaultPrevented) return;
    onDelete?.(event);
  };

  const {
    className: deleteButtonClassName = '',
    onClick: _deleteButtonOnClick,
    ...restDeleteButtonProps
  } = deleteButtonProps;

  return (
    <RootTag
      ref={ref}
      type={useNativeButton ? (props.type || 'button') : undefined}
      disabled={useNativeButton ? disabled : undefined}
      role={!useNativeButton && isInteractive ? 'button' : props.role}
      tabIndex={!useNativeButton && isInteractive ? (props.tabIndex ?? 0) : props.tabIndex}
      aria-disabled={!useNativeButton && disabled ? true : undefined}
      onClick={isInteractive ? onClick : undefined}
      className={[
        styles.chip,
        sizeClass,
        variantClass,
        renderedAvatar ? styles.hasAvatar : '',
        fullWidth ? styles.fullWidth : '',
        isInteractive ? styles.clickable : '',
        selected ? styles.selected : '',
        disabled ? styles.disabled : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={themeVars}
      {...props}
      onKeyDown={isInteractive || props.onKeyDown ? handleKeyDown : undefined}
    >
      {renderedAvatar && <span className={styles.avatarWrapper}>{renderedAvatar}</span>}

      {renderedIcon && iconPosition === CHIP_ICON_POSITIONS.LEFT && (
        <span className={styles.icon}>{renderedIcon}</span>
      )}

      {hasContent && (
        <Text variant="inherit" truncate className={styles.label}>
          {content}
        </Text>
      )}

      {renderedIcon && iconPosition === CHIP_ICON_POSITIONS.RIGHT && (
        <span className={styles.icon}>{renderedIcon}</span>
      )}

      {renderedEndIcon && <span className={styles.icon}>{renderedEndIcon}</span>}

      {onDelete && (
        <button
          type="button"
          aria-label={deleteAriaLabel}
          disabled={disabled}
          {...restDeleteButtonProps}
          className={`${styles.deleteButton} ${deleteButtonClassName}`.trim()}
          onClick={handleDeleteClick}
        >
          {renderIconNode(deleteIcon || CloseIcon, resolvedDeleteIconSize)}
        </button>
      )}
    </RootTag>
  );
});

Chip.displayName = 'Chip';
Chip.VARIANTS = CHIP_VARIANTS;
Chip.SIZES = CHIP_SIZES;
Chip.ICON_POSITIONS = CHIP_ICON_POSITIONS;

export { CHIP_VARIANTS, CHIP_SIZES, CHIP_ICON_POSITIONS };
export default Chip;
