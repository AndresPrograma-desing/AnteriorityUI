import React from 'react';
import { Palette } from 'lucide-react';
import Button from '../../../Button';
import MenuPopover from '../../../Material-UI/Components/MenuPopover';
import ColorPickerPanel from '../../../ColorPicker/ColorPickerPanel';

// Botón de selector de color para la barra Markdown de ChatComposer.
// Usa MenuPopover, Button y ColorPickerPanel de la librería.
export default function MarkdownColorButton({
  pendingColor,
  onOpen,
  onColorPreview,
  onApplyColor,
  disabled,
  tooltip,
  applyLabel,
  menuBgColor,
  menuTextColor,
  menuBorderColor,
  colorPickerProps,
}) {
  return (
    <MenuPopover
      item={{ label: tooltip || 'Color' }}
      bgColor={menuBgColor || '#ffffff'}
      textColor={menuTextColor || '#0f172a'}
      borderColor={menuBorderColor || '#e2e8f0'}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      menuProps={{
        marginThreshold: 12,
        slotProps: {
          list: { disablePadding: true },
          paper: {
            style: {
              borderRadius: '12px',
              padding: '10px',
              overflow: 'hidden',
              marginTop: '6px',
            },
          },
        },
      }}
      trigger={({ open, handleClick, menuId, buttonId }) => (
        <Button
          id={buttonId}
          circle
          size={Button.SIZES.SMALL}
          variant={Button.VARIANTS.GHOST}
          color="inherit"
          icon={Palette}
          disabled={disabled}
          ToolTip={tooltip}
          aria-controls={open ? menuId : undefined}
          aria-haspopup="dialog"
          aria-expanded={open ? 'true' : undefined}
          style={{ color: pendingColor }}
          onClick={(event) => {
            event.stopPropagation();
            if (!open) onOpen?.();
            handleClick();
          }}
        />
      )}
    >
      {({ handleClose }) => (
        <div
          style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
          onClick={(event) => event.stopPropagation()}
        >
          <ColorPickerPanel
            value={pendingColor}
            onChange={onColorPreview}
            {...colorPickerProps}
          />
          <Button
            fullWidth
            size={Button.SIZES.SMALL}
            color={pendingColor}
            onClick={() => {
              onApplyColor?.();
              handleClose();
            }}
          >
            {applyLabel}
          </Button>
        </div>
      )}
    </MenuPopover>
  );
}
