import React from 'react';
import { Filter as DefaultFilterIcon, X } from 'lucide-react';
import Chip from '../../../Chip';
import Button from '../../../Button/index';
import {
  DEFAULT_CLEAR_FILTERS_LABEL,
  DEFAULT_SHOW_FILTER_CHIP_ICON,
  DEFAULT_FILTER_CHIP_SIZE,
  DEFAULT_FILTER_CHIP_VARIANT,
} from '../../constants';
import styles from './index.module.css';

// Barra superior con chips de filtros activos y botón para limpiar todos.
// Reutiliza `Chip` y `Button` de la librería y expone sus props
// y personalización completa de colores e ícono de filtro.
const ActiveFiltersBar = ({
  chips = [],
  onRemoveChip,
  onClearAll,
  clearLabel = DEFAULT_CLEAR_FILTERS_LABEL,
  clearIcon = X,
  chipIcon = DefaultFilterIcon,
  showChipIcon = DEFAULT_SHOW_FILTER_CHIP_ICON,
  chipSize = DEFAULT_FILTER_CHIP_SIZE,
  chipVariant = DEFAULT_FILTER_CHIP_VARIANT,
  chipBgColor,
  chipTextColor,
  chipIconColor,
  chipBorderColor,
  chipDeleteIcon,
  chipDeleteIconColor,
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
  const resolvedChipIconColor = chipIconColor ?? resolvedChipText;
  const resolvedChipBorder = chipBorderColor ?? '#bfdbfe';
  const resolvedChipDeleteColor = chipDeleteIconColor ?? resolvedChipText;
  const resolvedClearColor = clearColor ?? '#2563eb';

  return (
    <div className={`${styles.bar} ${className}`.trim()} style={style} role="region" aria-label="Filtros activos">
      {chips.map((item) => {
        const mergedChipProps = { ...(chipProps || {}), ...(item.chipProps || {}) };
        const resolvedIcon = item.icon ?? chipIcon ?? DefaultFilterIcon;
        const resolvedShowIcon = item.showIcon !== undefined ? Boolean(item.showIcon) : Boolean(showChipIcon);

        return (
          <Chip
            key={item.key}
            size={chipSize}
            variant={chipVariant}
            icon={resolvedIcon}
            showIcon={resolvedShowIcon}
            label={item.label}
            bgColor={resolvedChipBg}
            textColor={resolvedChipText}
            iconColor={resolvedChipIconColor}
            borderColor={resolvedChipBorder}
            deleteIcon={chipDeleteIcon}
            deleteIconColor={resolvedChipDeleteColor}
            deleteAriaLabel={`Quitar filtro ${item.label}`}
            onDelete={() => onRemoveChip?.(item)}
            {...mergedChipProps}
          />
        );
      })}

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
