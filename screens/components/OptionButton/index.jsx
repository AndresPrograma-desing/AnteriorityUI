import React from 'react';
import { Check } from 'lucide-react';
import Button from '../Button/index';
import Text from '../Text/index';
import ModalTooltip from '../ModalTooltip/ModalTooltip';
import { useIcon } from '../../../common/icons/useIcon';
import {
  OPTION_BUTTON_SIZES,
  OPTION_BUTTON_ALIGNS,
  DEFAULT_OPTION_BUTTON_SIZE,
  DEFAULT_OPTION_BUTTON_RADIUS,
  DEFAULT_OPTION_BUTTON_CHECK_STROKE,
} from './constants';
import {
  isReactComponentType,
  getSafeOptionImageSrc,
  resolveIconCandidates,
  resolveOptionButtonMetrics,
  resolveOptionButtonTheme,
  buildOptionButtonSx,
} from './utils';
import styles from './index.module.css';

// Resuelve un ícono por nombre (Lucide corto como `Hourglass` / `calendar-days`,
// `react-icons` como `LuHourglass` / `FiBell`), emoji, URL segura de imagen o componente/JSX.
export const OptionButtonIcon = ({ icon, size = 14 }) => {
  const safeImageSrc = typeof icon === 'string' ? getSafeOptionImageSrc(icon) : undefined;
  const candidates = typeof icon === 'string' && !safeImageSrc
    ? resolveIconCandidates(icon)
    : { directName: null, lucideName: null, isIconName: false };

  const DirectIcon = useIcon(candidates.directName);
  const LucideIcon = useIcon(!DirectIcon ? candidates.lucideName : null);

  if (!icon) return null;

  if (React.isValidElement(icon)) {
    return React.cloneElement(icon, {
      size: icon.props.size ?? size,
      'aria-hidden': icon.props['aria-hidden'] ?? true,
    });
  }

  if (isReactComponentType(icon)) {
    const IconComponent = icon;
    return <IconComponent size={size} aria-hidden="true" />;
  }

  if (safeImageSrc) {
    return (
      <img
        src={safeImageSrc}
        alt=""
        aria-hidden="true"
        className={styles.imageIcon}
        style={{ width: size, height: size }}
      />
    );
  }

  if (candidates.isIconName) {
    const ResolvedIcon = DirectIcon || LucideIcon;
    if (!ResolvedIcon) return null;
    return <ResolvedIcon size={size} aria-hidden="true" />;
  }

  return (
    <span
      className={styles.emojiIcon}
      style={{ fontSize: `${size}px` }}
      aria-hidden="true"
    >
      {String(icon)}
    </span>
  );
};

const OptionButton = React.forwardRef(({
  label,
  children,
  icon,
  showIcon = true,
  endIcon,
  iconSize,
  selected = false,
  showCheckIcon = true,
  checkIcon,
  checkIconSize,
  alwaysColored = false,
  size = DEFAULT_OPTION_BUTTON_SIZE,
  radius = DEFAULT_OPTION_BUTTON_RADIUS,
  fullWidth = false,
  align,
  truncate = true,
  truncateTooltip = true,
  disabled = false,
  onClick,
  ariaLabel,
  tooltip,
  tooltipPosition = 'top',
  tooltipBgColor,
  tooltipTextColor,
  tooltipProps,
  color,
  accentColor,
  bgColor,
  textColor,
  iconColor,
  borderColor,
  hoverBgColor,
  hoverBorderColor,
  hoverTextColor,
  activeBgColor,
  activeTextColor,
  activeIconColor,
  activeBorderColor,
  activeHoverBgColor,
  activeHoverBorderColor,
  buttonProps = {},
  textProps = {},
  className = '',
  style,
  ...restProps
}, ref) => {
  const metrics = resolveOptionButtonMetrics(size);
  const resolvedIconSize = iconSize ?? metrics.iconSize;
  const resolvedCheckSize = checkIconSize ?? metrics.checkSize;
  const resolvedAlign = align || (fullWidth ? OPTION_BUTTON_ALIGNS.LEFT : OPTION_BUTTON_ALIGNS.CENTER);

  const theme = resolveOptionButtonTheme({
    selected,
    alwaysColored,
    color,
    accentColor,
    bgColor,
    textColor,
    iconColor,
    borderColor,
    hoverBgColor,
    hoverBorderColor,
    hoverTextColor,
    activeBgColor,
    activeTextColor,
    activeIconColor,
    activeBorderColor,
    activeHoverBgColor,
    activeHoverBorderColor,
  });

  const {
    className: passthroughClassName = '',
    style: passthroughStyle,
    onClick: passthroughOnClick,
    ...restButtonProps
  } = buttonProps || {};

  const buttonSx = buildOptionButtonSx({
    theme,
    metrics,
    radius,
    fullWidth,
    align: resolvedAlign,
    style: {
      ...(style || {}),
      ...(passthroughStyle || {}),
    },
  });

  const content = label !== undefined && label !== null && label !== '' ? label : children;
  const hasContent = content !== undefined && content !== null && content !== '';
  const shouldShowCheck = Boolean(selected && showCheckIcon);
  const hasOptionIcon = Boolean(showIcon && icon);
  const hasLeading = shouldShowCheck || hasOptionIcon;

  let checkNode = null;
  if (shouldShowCheck) {
    if (React.isValidElement(checkIcon)) {
      checkNode = React.cloneElement(checkIcon, {
        size: checkIcon.props.size ?? resolvedCheckSize,
        'aria-hidden': true,
      });
    } else if (isReactComponentType(checkIcon)) {
      const CustomCheck = checkIcon;
      checkNode = <CustomCheck size={resolvedCheckSize} aria-hidden="true" />;
    } else {
      checkNode = (
        <Check
          size={resolvedCheckSize}
          strokeWidth={DEFAULT_OPTION_BUTTON_CHECK_STROKE}
          aria-hidden="true"
        />
      );
    }
  }

  const buttonNode = (
    <Button
      ref={ref}
      variant={Button.VARIANTS.GHOST}
      size={size === OPTION_BUTTON_SIZES.LARGE ? Button.SIZES.LARGE : size === OPTION_BUTTON_SIZES.SMALL ? Button.SIZES.SMALL : Button.SIZES.MEDIUM}
      color="transparent"
      fullWidth={fullWidth}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={restProps['aria-pressed']}
      data-selected={selected ? 'true' : 'false'}
      {...restProps}
      {...restButtonProps}
      className={`${styles.optionButton} ${passthroughClassName} ${className}`.trim()}
      style={buttonSx}
      onClick={(event) => {
        passthroughOnClick?.(event);
        if (!event.defaultPrevented && !disabled) {
          onClick?.(event);
        }
      }}
    >
      <span
        className={`${styles.content} ${
          resolvedAlign === OPTION_BUTTON_ALIGNS.LEFT ? styles.contentLeft : styles.contentCenter
        }`}
        style={{ gap: metrics.gap }}
      >
        {hasLeading && (
          <span
            className={styles.leadingIcons}
            style={{ color: theme.iconColor }}
            aria-hidden="true"
          >
            {checkNode}
            {hasOptionIcon && <OptionButtonIcon icon={icon} size={resolvedIconSize} />}
          </span>
        )}

        {hasContent && (
          <Text
            variant="inherit"
            truncate={truncate}
            tooltip={!tooltip && truncate && truncateTooltip}
            tooltipPosition={tooltipPosition}
            tooltipBgColor={tooltipBgColor}
            tooltipTextColor={tooltipTextColor}
            className={styles.label}
            {...textProps}
          >
            {content}
          </Text>
        )}

        {endIcon && (
          <span
            className={styles.trailingIcon}
            style={{ color: theme.iconColor }}
            aria-hidden="true"
          >
            <OptionButtonIcon icon={endIcon} size={resolvedIconSize} />
          </span>
        )}
      </span>
    </Button>
  );

  if (tooltip) {
    return (
      <ModalTooltip
        text={tooltip}
        position={tooltipPosition}
        bgColor={tooltipBgColor}
        textColor={tooltipTextColor}
        style={{
          display: fullWidth ? 'flex' : 'inline-flex',
          width: fullWidth ? '100%' : undefined,
        }}
        {...tooltipProps}
      >
        {buttonNode}
      </ModalTooltip>
    );
  }

  return buttonNode;
});

OptionButton.displayName = 'OptionButton';
OptionButton.SIZES = OPTION_BUTTON_SIZES;
OptionButton.ALIGNS = OPTION_BUTTON_ALIGNS;

export { OPTION_BUTTON_SIZES, OPTION_BUTTON_ALIGNS };
export default OptionButton;
