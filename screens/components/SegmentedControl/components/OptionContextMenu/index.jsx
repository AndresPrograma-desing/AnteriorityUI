import React, { useMemo, useState } from 'react';
import MenuPopover from '../../../Material-UI/Components/MenuPopover';
import Button from '../../../Button';
import ScrollBar from '../../../ScrollBar';
import styles from './index.module.css';

const VIEWPORT_PADDING = 12;
const ESTIMATED_MENU_WIDTH = 248;

// Evita que el popover se desborde por izquierda o derecha respecto a la pista
// del SegmentedControl y al viewport: si centrado se sale por la izquierda se alinea
// a la izquierda del ancla (expandiéndose a la derecha); si se sale por la derecha se
// alinea a la derecha del ancla. La flecha de MenuPopover sigue centrada sobre el ancla.
function resolveHorizontalOrigin(anchorEl, boundaryEl) {
  if (!anchorEl || typeof window === 'undefined') return 'center';

  const anchorRect = anchorEl.getBoundingClientRect();
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const boundaryRect = boundaryEl?.getBoundingClientRect?.();

  const minLeft = boundaryRect ? Math.max(VIEWPORT_PADDING, boundaryRect.left) : VIEWPORT_PADDING;
  const maxRight = boundaryRect ? Math.min(vw - VIEWPORT_PADDING, boundaryRect.right) : vw - VIEWPORT_PADDING;

  const centerX = anchorRect.left + anchorRect.width / 2;
  const centeredLeft = centerX - ESTIMATED_MENU_WIDTH / 2;
  const centeredRight = centerX + ESTIMATED_MENU_WIDTH / 2;

  if (centeredLeft >= minLeft && centeredRight <= maxRight) {
    return 'center';
  }

  if (centeredLeft < minLeft && anchorRect.left + ESTIMATED_MENU_WIDTH <= vw - VIEWPORT_PADDING) {
    return 'left';
  }

  if (centeredRight > maxRight && anchorRect.right - ESTIMATED_MENU_WIDTH >= VIEWPORT_PADDING) {
    return 'right';
  }

  return anchorRect.left + ESTIMATED_MENU_WIDTH <= vw - VIEWPORT_PADDING ? 'left' : 'right';
}

// Menú contextual de opción para SegmentedControl.
// Compuesto exclusivamente con componentes de la librería: MenuPopover (con flecha),
// Button (con soporte nativo de comandos `shortcut` y badge visual `showShortcut`) y ScrollBar.
export default function OptionContextMenu({
  open,
  anchorEl,
  boundaryEl,
  title,
  items = [],
  onClose,
  popoverProps = {},
  buttonProps = {},
  menuBgColor,
  menuBorderColor,
  menuTextColor,
  menuMutedColor,
  menuHoverBgColor,
  menuDividerColor,
  menuShortcutBgColor,
  menuShortcutTextColor,
  menuDangerColor,
  menuDangerBgColor,
  pinColor,
  zIndex = 10600,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(0);

  const horizontalOrigin = useMemo(
    () => (open ? resolveHorizontalOrigin(anchorEl, boundaryEl) : 'center'),
    [open, anchorEl, boundaryEl]
  );

  if (!anchorEl) return null;

  const resolvedBg = menuBgColor || '#ffffff';
  const resolvedBorder = menuBorderColor || '#e2e8f0';
  const resolvedText = menuTextColor || '#0f172a';
  const resolvedMuted = menuMutedColor || '#64748b';
  const resolvedHoverBg = menuHoverBgColor || 'color-mix(in srgb, currentColor 8%, transparent)';
  const resolvedDivider = menuDividerColor || resolvedBorder;
  const resolvedDanger = menuDangerColor || '#ef4444';
  const resolvedDangerBg = menuDangerBgColor || `color-mix(in srgb, ${resolvedDanger} 16%, transparent)`;
  const resolvedDangerHoverBg = `color-mix(in srgb, ${resolvedDanger} 12%, transparent)`;
  const resolvedShortcutBg = menuShortcutBgColor || 'color-mix(in srgb, currentColor 11%, transparent)';
  const resolvedShortcutText = menuShortcutTextColor || resolvedMuted;
  const resolvedDisabledText = `color-mix(in srgb, ${resolvedMuted} 55%, transparent)`;

  const mergedMenuProps = popoverProps.menuProps || {};
  const mergedPaperSlot = mergedMenuProps.slotProps?.paper || {};
  const mergedListSlot = mergedMenuProps.slotProps?.list || {};

  const bodyVars = {
    '--segmented-menu-muted': resolvedMuted,
    '--segmented-menu-divider': resolvedDivider,
    ...(pinColor ? { '--segmented-menu-dot': pinColor } : {}),
  };

  return (
    <MenuPopover
      item={{ label: title || 'segmented-option' }}
      open={open}
      anchorEl={anchorEl}
      showArrow
      bgColor={resolvedBg}
      textColor={resolvedText}
      borderColor={resolvedBorder}
      dangerColor={resolvedDanger}
      anchorOrigin={{ vertical: 'bottom', horizontal: horizontalOrigin }}
      transformOrigin={{ vertical: 'top', horizontal: horizontalOrigin }}
      onClose={() => {
        setHoveredIndex(0);
        onClose?.();
      }}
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
    >
      {({ handleClose }) => (
        <div
          className={styles.popoverBody}
          style={bodyVars}
          onClick={(event) => event.stopPropagation()}
        >
          {title && (
            <div className={styles.header}>
              <span className={styles.headerDot} aria-hidden="true" />
              <span className={styles.headerLabel}>{title}</span>
            </div>
          )}

          <ScrollBar vertical horizontal={false} maxHeight="min(320px, calc(100vh - 80px))">
            <div className={styles.items}>
              {items.map((item, idx) => {
                const isDanger = Boolean(item.danger);
                const isHighlighted = !isDanger && hoveredIndex === idx;
                const itemButtonProps = { ...buttonProps, ...(item.buttonProps || {}) };
                const hasShortcutVisual = Boolean(item.shortcut || item.shortcutLabel);

                return (
                  <React.Fragment key={item.id ?? `${item.label}-${idx}`}>
                    {item.dividerBefore && <div className={styles.divider} role="separator" />}
                    <Button
                      role="menuitem"
                      variant={Button.VARIANTS.GHOST}
                      size={Button.SIZES.SMALL}
                      fullWidth
                      color="inherit"
                      icon={item.icon}
                      disabled={Boolean(item.disabled)}
                      active={isHighlighted}
                      activeColor={resolvedHoverBg}
                      hoverColor={isDanger ? resolvedDangerHoverBg : resolvedHoverBg}
                      disabledTextColor={resolvedDisabledText}
                      shortcut={item.shortcut}
                      shortcutLabel={item.shortcutLabel}
                      showShortcut={hasShortcutVisual}
                      shortcutEnabled={open && !item.disabled && Boolean(item.shortcut)}
                      shortcutBgColor={isDanger ? resolvedDangerBg : resolvedShortcutBg}
                      shortcutTextColor={isDanger ? resolvedDanger : resolvedShortcutText}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onFocus={() => setHoveredIndex(idx)}
                      {...itemButtonProps}
                      style={{
                        justifyContent: 'flex-start',
                        padding: '7px 10px',
                        minWidth: 0,
                        borderRadius: '8px',
                        fontSize: '0.86rem',
                        fontWeight: 500,
                        color: isDanger ? resolvedDanger : resolvedText,
                        ...(itemButtonProps.style || {}),
                      }}
                      onClick={(event) => {
                        event?.stopPropagation?.();
                        itemButtonProps.onClick?.(event);
                        if (item.disabled || event?.defaultPrevented) return;
                        item.onClick?.(event);
                        handleClose();
                      }}
                    >
                      {item.label}
                    </Button>
                  </React.Fragment>
                );
              })}
            </div>
          </ScrollBar>
        </div>
      )}
    </MenuPopover>
  );
}
