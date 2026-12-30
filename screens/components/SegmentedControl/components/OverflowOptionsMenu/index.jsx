import React from 'react';
import { Check, MoreHorizontal } from 'lucide-react';
import MenuPopover from '../../../Material-UI/Components/MenuPopover';
import Button from '../../../Button';
import ScrollBar from '../../../ScrollBar';
import { renderOptionBadge, renderOptionIcon, renderPinIcon } from '../../utils';
import styles from './index.module.css';

// Botón de tres puntos (`...`) + MenuPopover con las opciones que no entran en la pista
// de SegmentedControl cuando `overflowMode="menu"`. Compuesto con MenuPopover, Button y ScrollBar.
export default function OverflowOptionsMenu({
  options = [],
  selectedValue,
  pinnedSet,
  showPinIndicator,
  pinIcon,
  size,
  disabled,
  isActiveInOverflow,
  onSelectOption,
  onOptionContextMenu,
  overflowIcon = MoreHorizontal,
  overflowLabel = 'Más opciones',
  triggerRef,
  triggerClassName = '',
  buttonProps = {},
  popoverProps = {},
  itemButtonProps = {},
  scrollBarProps = {},
  menuBgColor,
  menuBorderColor,
  menuTextColor,
  menuMutedColor,
  menuHoverBgColor,
  triggerTextColor,
  triggerHoverTextColor,
  overflowIconColor,
  activeTextColor,
  pinColor,
  badgeDefaults,
  zIndex = 10600,
}) {
  if (!options.length) return null;

  const resolvedBg = menuBgColor || '#ffffff';
  const resolvedBorder = menuBorderColor || '#e2e8f0';
  const resolvedText = menuTextColor || '#0f172a';
  const resolvedMuted = menuMutedColor || '#64748b';
  const resolvedHoverBg = menuHoverBgColor || 'color-mix(in srgb, currentColor 8%, transparent)';
  const resolvedActive = activeTextColor || '#6366f1';
  const resolvedTriggerColor = overflowIconColor || triggerTextColor || '#475569';
  const resolvedTriggerHoverColor = triggerHoverTextColor || resolvedText;
  const resolvedPin = pinColor || resolvedActive;
  const resolvedDisabledText = `color-mix(in srgb, ${resolvedMuted} 55%, transparent)`;

  const mergedMenuProps = popoverProps.menuProps || {};
  const mergedPaperSlot = mergedMenuProps.slotProps?.paper || {};
  const mergedListSlot = mergedMenuProps.slotProps?.list || {};

  const bodyVars = {
    '--segmented-overflow-active': resolvedActive,
    '--segmented-overflow-pin': resolvedPin,
  };

  return (
    <MenuPopover
      item={{ label: overflowLabel }}
      showArrow
      bgColor={resolvedBg}
      textColor={resolvedText}
      borderColor={resolvedBorder}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      {...popoverProps}
      menuProps={{
        marginThreshold: 12,
        ...mergedMenuProps,
        sx: { zIndex, ...(mergedMenuProps.sx || {}) },
        slotProps: {
          ...(mergedMenuProps.slotProps || {}),
          list: {
            disablePadding: true,
            ...mergedListSlot,
          },
          paper: {
            ...mergedPaperSlot,
            className: `${styles.popoverPaper} ${mergedPaperSlot.className || ''}`.trim(),
            style: {
              ...(mergedPaperSlot.style || {}),
            },
          },
        },
      }}
      trigger={({ open, handleClick, menuId, buttonId }) => (
        <Button
          ref={triggerRef}
          id={buttonId}
          type="button"
          variant={Button.VARIANTS.GHOST}
          size={Button.SIZES.SMALL}
          color="inherit"
          disabled={disabled}
          aria-label={overflowLabel}
          aria-controls={open ? menuId : undefined}
          aria-haspopup="menu"
          aria-expanded={open ? 'true' : undefined}
          ToolTip={overflowLabel}
          hoverColor="transparent"
          {...buttonProps}
          className={`${triggerClassName} ${buttonProps.className || ''}`.trim()}
          style={{
            minWidth: 0,
            color: isActiveInOverflow ? resolvedActive : resolvedTriggerColor,
            '&:hover': {
              backgroundColor: 'transparent',
              color: isActiveInOverflow ? resolvedActive : resolvedTriggerHoverColor,
            },
            ...(buttonProps.style || {}),
          }}
          onClick={(event) => {
            event.stopPropagation();
            buttonProps.onClick?.(event);
            if (!event.defaultPrevented) handleClick();
          }}
        >
          {renderOptionIcon(overflowIcon, size)}
        </Button>
      )}
    >
      {({ handleClose }) => (
        <div
          className={styles.popoverBody}
          style={bodyVars}
          onClick={(event) => event.stopPropagation()}
        >
          <ScrollBar
            vertical
            horizontal={false}
            maxHeight="min(320px, calc(100vh - 80px))"
            {...scrollBarProps}
          >
            <div className={styles.items} role="menu" aria-label={overflowLabel}>
              {options.map((option) => {
                const isActive = option.value === selectedValue;
                const isPinned = pinnedSet?.has(option.value);
                const isOptionDisabled = disabled || Boolean(option.disabled);
                const iconNode = renderOptionIcon(option.icon, size);
                const badgeNode = renderOptionBadge(option, badgeDefaults);
                const pinNode = isPinned && showPinIndicator ? renderPinIcon(pinIcon, size) : null;

                return (
                  <Button
                    key={String(option.value)}
                    role="menuitemradio"
                    aria-checked={isActive}
                    variant={Button.VARIANTS.GHOST}
                    size={Button.SIZES.SMALL}
                    fullWidth
                    color="inherit"
                    icon={iconNode}
                    disabled={isOptionDisabled}
                    active={isActive}
                    activeColor={resolvedHoverBg}
                    hoverColor={resolvedHoverBg}
                    disabledTextColor={resolvedDisabledText}
                    {...itemButtonProps}
                    style={{
                      justifyContent: 'flex-start',
                      padding: '7px 10px',
                      minWidth: 0,
                      borderRadius: '8px',
                      fontSize: '0.86rem',
                      fontWeight: isActive ? 600 : 500,
                      color: isActive ? resolvedActive : resolvedText,
                      ...(itemButtonProps.style || {}),
                    }}
                    onContextMenu={(event) => {
                      if (!onOptionContextMenu || isOptionDisabled) return;
                      event.preventDefault();
                      handleClose();
                      onOptionContextMenu(event, option);
                    }}
                    onClick={(event) => {
                      event.stopPropagation();
                      itemButtonProps.onClick?.(event);
                      if (isOptionDisabled || event.defaultPrevented) return;
                      onSelectOption?.(option, event);
                      handleClose();
                    }}
                  >
                    <span className={styles.itemRow}>
                      <span className={styles.itemLabel}>{option.label}</span>
                      {(badgeNode || pinNode || isActive) && (
                        <span className={styles.itemMeta}>
                          {badgeNode}
                          {pinNode && <span className={styles.pinIcon}>{pinNode}</span>}
                          {isActive && (
                            <span className={styles.activeCheck} aria-hidden="true">
                              <Check size={14} strokeWidth={2.5} />
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </Button>
                );
              })}
            </div>
          </ScrollBar>
        </div>
      )}
    </MenuPopover>
  );
}
