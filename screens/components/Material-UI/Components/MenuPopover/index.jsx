import React, { useEffect, useRef, useState } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { ChevronRight } from 'lucide-react';
import Button from '../../../Button';

export default function MenuPopover({
  item,
  styles = {},
  renderIcon,
  onNavigate,
  isCollapsed,
  children,
  trigger,
  triggerProps = {},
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
  const [open, setOpen] = useState(false);
  const anchorRef = useRef(null);
  const menuActionRef = useRef(null);

  const handleClick = () => {
    setOpen((prev) => !prev);
  };

  const handleClose = () => {
    setOpen(false);
    onCloseProp?.();
  };

  // Si el disparador se mueve mientras el menú está abierto (ej. aparecen chips arriba
  // de una tabla o cambia el ancho de las columnas al filtrar), reposicionamos el Menu
  // automáticamente contra el contenedor estable `anchorRef`.
  useEffect(() => {
    if (!open || !anchorRef.current) return undefined;
    const el = anchorRef.current;
    let lastRect = el.getBoundingClientRect();
    let rafId = 0;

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
      rafId = requestAnimationFrame(syncPosition);
    };

    rafId = requestAnimationFrame(syncPosition);
    return () => cancelAnimationFrame(rafId);
  }, [open]);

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

      <Menu
        id={menuId}
        aria-labelledby={buttonId}
        action={menuActionRef}
        anchorEl={open ? anchorRef.current : null}
        open={open}
        onClose={handleClose}
        anchorOrigin={anchorOrigin}
        transformOrigin={transformOrigin}
        {...menuProps}
        slotProps={{
          ...(menuProps.slotProps || {}),
          paper: {
            ...(menuProps.slotProps?.paper || {}),
            style: {
              backgroundColor: bgColor,
              color: textColor,
              borderRadius: '8px',
              marginTop: '4px',
              boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
              minWidth: '200px',
              border: `1px solid ${borderColor}`,
              ...(menuProps.slotProps?.paper?.style || {}),
            },
          },
        }}
      >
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
    </div>
  );
}
