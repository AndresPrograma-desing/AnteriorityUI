import React, { useEffect, useRef, useState } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { ChevronRight } from 'lucide-react';
import Button from '../../../Button';

const ARROW_MIN_EDGE = 18;

export default function MenuPopover({
  item,
  styles = {},
  renderIcon,
  onNavigate,
  isCollapsed,
  children,
  trigger,
  triggerProps = {},
  open: openProp,
  anchorEl: anchorElProp,
  onOpenChange,
  showArrow = false,
  anchorOrigin = {
    vertical: 'bottom',
    horizontal: 'right',
  },
  transformOrigin = {
    vertical: 'top',
    horizontal: 'right',
  },
  menuProps = {},
  onClose: onCloseProp,
  bgColor = '#ffffffff',
  textColor = '#000000ff',
  borderColor = 'rgba(0, 0, 0, 0.08)',
  dangerColor = '#ef4444',
  className = '',
  style,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [arrowState, setArrowState] = useState({ left: 28, placement: 'top', ready: false });
  const anchorRef = useRef(null);
  const paperRef = useRef(null);
  const menuActionRef = useRef(null);

  const isControlled = openProp !== undefined;
  const open = isControlled ? Boolean(openProp) : internalOpen;
  const isExternalAnchor = anchorElProp !== undefined;
  const resolvedAnchorEl = isExternalAnchor ? anchorElProp : anchorRef.current;

  const setOpenState = (next) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const handleClick = () => {
    setOpenState(!open);
  };

  const handleClose = (event, reason) => {
    setOpenState(false);
    onCloseProp?.(event, reason);
  };

  // Si el disparador se mueve mientras el menú está abierto (ej. aparecen chips arriba
  // de una tabla o cambia el ancho de las columnas al filtrar), reposicionamos el Menu
  // automáticamente contra el elemento ancla y, si `showArrow` está activo, alineamos la flecha.
  useEffect(() => {
    if (!open || !resolvedAnchorEl) {
      if (showArrow) {
        setArrowState((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      }
      return undefined;
    }

    const el = resolvedAnchorEl;
    let lastRect = el.getBoundingClientRect();
    let lastArrowLeft = null;
    let lastPlacement = null;
    let rafId = 0;

    const syncArrow = (anchorRect) => {
      if (!showArrow || !paperRef.current) return;
      const paperRect = paperRef.current.getBoundingClientRect();
      if (!paperRect.width || !paperRect.height) return;
      const isAbove = paperRect.bottom <= anchorRect.top + 4;
      const placement = isAbove ? 'bottom' : 'top';
      const rawLeft = anchorRect.left + anchorRect.width / 2 - paperRect.left;
      const clampedLeft = Math.max(
        ARROW_MIN_EDGE,
        Math.min(rawLeft, paperRect.width - ARROW_MIN_EDGE)
      );
      if (
        lastArrowLeft === null ||
        Math.abs(clampedLeft - lastArrowLeft) > 0.5 ||
        placement !== lastPlacement
      ) {
        lastArrowLeft = clampedLeft;
        lastPlacement = placement;
        setArrowState({ left: clampedLeft, placement, ready: true });
      }
    };

    const syncPosition = () => {
      const next = el.getBoundingClientRect();
      if (
        Math.abs(next.left - lastRect.left) > 0.5 ||
        Math.abs(next.top - lastRect.top) > 0.5 ||
        Math.abs(next.width - lastRect.width) > 0.5 ||
        Math.abs(next.height - lastRect.height) > 0.5
      ) {
        lastRect = next;
        menuActionRef.current?.updatePosition();
      }
      syncArrow(next);
      rafId = requestAnimationFrame(syncPosition);
    };

    rafId = requestAnimationFrame(syncPosition);
    return () => cancelAnimationFrame(rafId);
  }, [open, resolvedAnchorEl, showArrow]);

  const handleItemClick = (subItem) => {
    handleClose();
    if (onNavigate) {
      onNavigate(subItem);
    }
  };

  const itemLabel = item?.label ?? 'menu';
  const menuId = `menu-${itemLabel}`;
  const buttonId = `menu-button-${itemLabel}`;
  const hasCustomTrigger = trigger !== undefined && trigger !== null;

  const userPaperRef = menuProps.slotProps?.paper?.ref;
  const assignPaperRef = (node) => {
    paperRef.current = node;
    if (typeof userPaperRef === 'function') userPaperRef(node);
    else if (userPaperRef) userPaperRef.current = node;
  };

  const arrowStyle =
    showArrow && arrowState.ready
      ? {
          position: 'absolute',
          width: '10px',
          height: '10px',
          boxSizing: 'border-box',
          backgroundColor: bgColor,
          left: `${arrowState.left}px`,
          marginLeft: '-5px',
          transform: 'rotate(45deg)',
          pointerEvents: 'none',
          ...(arrowState.placement === 'bottom'
            ? {
                bottom: '-5.5px',
                borderRight: `1px solid ${borderColor}`,
                borderBottom: `1px solid ${borderColor}`,
              }
            : {
                top: '-5.5px',
                borderTop: `1px solid ${borderColor}`,
                borderLeft: `1px solid ${borderColor}`,
              }),
        }
      : null;

  const menuElement = (
    <Menu
      id={menuId}
      aria-labelledby={isExternalAnchor ? undefined : buttonId}
      action={menuActionRef}
      anchorEl={open ? resolvedAnchorEl : null}
      open={open}
      onClose={handleClose}
      anchorOrigin={anchorOrigin}
      transformOrigin={transformOrigin}
      {...menuProps}
      slotProps={{
        ...(menuProps.slotProps || {}),
        list: {
          ...(showArrow ? { disablePadding: true } : {}),
          ...(menuProps.slotProps?.list || {}),
        },
        paper: {
          ...(menuProps.slotProps?.paper || {}),
          ref: assignPaperRef,
          style: {
            backgroundColor: bgColor,
            color: textColor,
            borderRadius: '8px',
            marginTop: showArrow ? '10px' : '4px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
            minWidth: '200px',
            border: `1px solid ${borderColor}`,
            ...(showArrow ? { overflow: 'visible' } : {}),
            ...(menuProps.slotProps?.paper?.style || {}),
          },
        },
      }}
    >
      {arrowStyle && <span aria-hidden="true" style={arrowStyle} />}
      {children ? (
        typeof children === 'function' ? children({ handleClose }) : children
      ) : (
        item?.subItems && item.subItems.map((subIt) => {
          const isDanger = subIt.isDanger || subIt.label?.toLowerCase().includes('eliminar') || subIt.label?.toLowerCase().includes('cancelar');
          return (
            <MenuItem
              key={subIt.label}
              onClick={() => handleItemClick(subIt)}
              sx={{
                fontSize: '0.9rem',
                py: 1.25,
                px: 2,
                color: isDanger ? `${dangerColor} !important` : textColor,
                fontWeight: isDanger ? 500 : 400,
                '&:hover': {
                  backgroundColor: isDanger ? 'rgba(239, 68, 68, 0.08)' : '#b3b3b44b'
                }
              }}
            >
              {subIt.label}
            </MenuItem>
          );
        })
      )}
    </Menu>
  );

  if (isExternalAnchor && !hasCustomTrigger) {
    return menuElement;
  }

  return (
    <div
      ref={anchorRef}
      className={className}
      style={{ width: hasCustomTrigger ? 'auto' : '100%', display: hasCustomTrigger ? 'inline-flex' : undefined, ...style }}
    >
      {hasCustomTrigger ? (
        typeof trigger === 'function' ? (
          trigger({ open, handleClick, handleClose, menuId, buttonId })
        ) : (
          <span
            id={buttonId}
            aria-controls={open ? menuId : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
            onClick={handleClick}
            style={{ display: 'inline-flex', alignItems: 'center' }}
          >
            {trigger}
          </span>
        )
      ) : (
        <Button
          id={buttonId}
          variant={Button.VARIANTS.GHOST}
          color="inherit"
          aria-controls={open ? menuId : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          title={isCollapsed ? item.label : undefined}
          {...triggerProps}
          className={`${styles.navItem || ''} ${triggerProps.className || ''}`}
          style={{ justifyContent: isCollapsed ? 'center' : 'flex-start', textTransform: 'none', ...triggerProps.style }}
          onClick={handleClick}
        >
          {renderIcon(item.icon, styles.icon)}
          {!isCollapsed && <span style={{ flex: 1, textAlign: 'left' }}>{item.label}</span>}
          {!isCollapsed && (
            <span style={{ display: 'flex', alignItems: 'center' }}>
              <ChevronRight size={16} />
            </span>
          )}
        </Button>
      )}

      {menuElement}
    </div>
  );
}
