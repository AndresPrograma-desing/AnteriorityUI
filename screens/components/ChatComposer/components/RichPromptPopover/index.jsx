import React, { useState } from 'react';
import Button from '../../../Button';
import Input from '../../../Input';
import MenuPopover from '../../../Material-UI/Components/MenuPopover';

// Popover ligero (MenuPopover + Input + Button) para insertar enlaces o imágenes en
// modo visual de ChatComposer sin que el usuario tenga que escribir sintaxis Markdown.
export default function RichPromptPopover({
  icon,
  tooltip,
  urlLabel = 'URL',
  urlPlaceholder = 'https://ejemplo.com',
  textLabel = 'Texto',
  textPlaceholder = '',
  submitLabel = 'Insertar',
  disabled,
  iconColor = 'inherit',
  menuBgColor,
  menuTextColor,
  menuBorderColor,
  onOpen,
  onSubmit,
}) {
  const [url, setUrl] = useState('');
  const [text, setText] = useState('');

  const reset = () => {
    setUrl('');
    setText('');
  };

  const handleConfirm = (close) => {
    const trimmedUrl = url.trim();
    if (!trimmedUrl) return;
    onSubmit?.(trimmedUrl, text.trim());
    reset();
    close();
  };

  return (
    <MenuPopover
      item={{ label: tooltip || urlLabel }}
      bgColor={menuBgColor || '#ffffff'}
      textColor={menuTextColor || '#0f172a'}
      borderColor={menuBorderColor || '#e2e8f0'}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      onClose={reset}
      menuProps={{
        marginThreshold: 12,
        slotProps: {
          list: { disablePadding: true },
          paper: {
            style: {
              borderRadius: '12px',
              padding: '12px',
              width: '268px',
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
          color={iconColor}
          icon={icon}
          disabled={disabled}
          ToolTip={tooltip}
          aria-controls={open ? menuId : undefined}
          aria-haspopup="dialog"
          aria-expanded={open ? 'true' : undefined}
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
          onKeyDown={(event) => {
            event.stopPropagation();
            if (event.key === 'Enter') {
              event.preventDefault();
              handleConfirm(handleClose);
            }
          }}
        >
          <Input
            label={urlLabel}
            type="url"
            autoCorrect={false}
            placeholder={urlPlaceholder}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            bgColor={menuBgColor}
            textColor={menuTextColor}
            autoFocus
          />
          <Input
            label={textLabel}
            placeholder={textPlaceholder}
            value={text}
            onChange={(event) => setText(event.target.value)}
            bgColor={menuBgColor}
            textColor={menuTextColor}
          />
          <Button
            fullWidth
            size={Button.SIZES.SMALL}
            disabled={!url.trim()}
            onClick={() => handleConfirm(handleClose)}
          >
            {submitLabel}
          </Button>
        </div>
      )}
    </MenuPopover>
  );
}
