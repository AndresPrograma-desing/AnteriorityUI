import * as React from 'react';

const IMAGE_URL_PATTERN = /^(https?:\/\/|\/|\.\/|\.\.\/|data:image\/)/i;
const IMAGE_EXT_PATTERN = /\.(png|jpe?g|gif|webp|avif|svg|ico)(\?.*)?$/i;

function isImageSrc(val) {
  if (typeof val !== 'string') return false;
  const trimmed = val.trim();
  return IMAGE_URL_PATTERN.test(trimmed) || IMAGE_EXT_PATTERN.test(trimmed);
}

// Renderiza el indicador visual de una opción (`dotColor` y/o `icon`: componente React/Lucide,
// nodo JSX, URL de imagen o emoji/texto corto). Se reutiliza tanto en el menú desplegable
// (`SelectorOption`) como delante del valor seleccionado (`SelectorInput`).
export default function OptionAdornment({
  option,
  dotSize = 8,
  iconSize = 16,
  imageSize = 20,
}) {
  if (!option) return null;
  const hasDot = Boolean(option.dotColor);
  const hasIcon = option.icon !== undefined && option.icon !== null && option.icon !== '';
  if (!hasDot && !hasIcon) return null;

  let renderedIcon = null;
  if (hasIcon) {
    const icon = option.icon;
    const iconStyle = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      ...(option.iconColor ? { color: option.iconColor } : {}),
    };

    if (React.isValidElement(icon)) {
      renderedIcon = (
        <span style={iconStyle} aria-hidden="true">
          {React.cloneElement(icon, {
            size: icon.props.size ?? iconSize,
          })}
        </span>
      );
    } else if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof)) {
      const IconComponent = icon;
      renderedIcon = (
        <span style={iconStyle} aria-hidden="true">
          <IconComponent size={iconSize} />
        </span>
      );
    } else if (isImageSrc(icon)) {
      renderedIcon = (
        <img
          src={icon}
          alt=""
          style={{
            width: imageSize,
            height: imageSize,
            objectFit: 'contain',
            flexShrink: 0,
            display: 'block',
          }}
        />
      );
    } else {
      renderedIcon = (
        <span
          style={{
            ...iconStyle,
            fontSize: `${iconSize}px`,
            lineHeight: 1,
          }}
          aria-hidden="true"
        >
          {icon}
        </span>
      );
    }
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        flexShrink: 0,
      }}
    >
      {hasDot && (
        <span
          aria-hidden="true"
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: '9999px',
            backgroundColor: option.dotColor,
            display: 'inline-block',
            flexShrink: 0,
          }}
        />
      )}
      {renderedIcon}
    </span>
  );
}
