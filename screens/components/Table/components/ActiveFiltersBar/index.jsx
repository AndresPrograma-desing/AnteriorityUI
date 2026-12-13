import React from 'react';
import { X } from 'lucide-react';
import { Chip } from '../../../AvatarChip/index';
import Button from '../../../Button/index';
import { DEFAULT_CLEAR_FILTERS_LABEL } from '../../constants';
import styles from './index.module.css';

// Barra superior con chips de filtros activos y botón para limpiar todos.
// Reutiliza `Chip` (AvatarChip) y `Button` de la librería y expone sus props
// y personalización completa de colores.
const ActiveFiltersBar = ({
  chips = [],
  onRemoveChip,
  onClearAll,
  clearLabel = DEFAULT_CLEAR_FILTERS_LABEL,
  clearIcon = X,
  chipBgColor,
  chipTextColor,
  chipBorderColor,
  clearColor,
  clearHoverBgColor,
  chipProps,
  clearButtonProps,
  className = '',
  style,
}) => {
  if (!Array.isArray(chips) || chips.length === 0) return null;

  const resolvedChipBg = chipBgColor ?? '#eff6ff';
  const resolvedChipText = chipTextColor ?? '#1d4ed8';
  const resolvedChipBorder = chipBorderColor ?? '#bfdbfe';
  const resolvedClearColor = clearColor ?? '#2563eb';

  return (
    <div className={`${styles.bar} ${className}`.trim()} style={style} role="region" aria-label="Filtros activos">
      {chips.map((item) => (
        <Chip
          key={item.key}
          size="small"
          variant="outlined"
          label={item.label}
          bgColor={resolvedChipBg}
          textColor={resolvedChipText}
          borderColor={resolvedChipBorder}
          deleteAriaLabel={`Quitar filtro ${item.label}`}
          onDelete={() => onRemoveChip?.(item)}
          {...chipProps}
          style={{
            height: '28px',
            paddingLeft: '10px',
            paddingRight: '10px',
            fontSize: '0.8rem',
            '--chip-delete-color': resolvedChipText,
            ...(chipProps?.style || {}),
          }}
        />
      ))}

      <Button
        variant={Button.VARIANTS.GHOST}
        size="small"
        icon={clearIcon}
        color="inherit"
        hoverColor={clearHoverBgColor}
        onClick={onClearAll}
        {...clearButtonProps}
        style={{
          color: resolvedClearColor,
          padding: '4px 8px',
          minWidth: 0,
          fontSize: '0.82rem',
          fontWeight: 600,
          ...(clearButtonProps?.style || {}),
        }}
      >
        {clearLabel}
      </Button>
    </div>
  );
};

export default ActiveFiltersBar;
