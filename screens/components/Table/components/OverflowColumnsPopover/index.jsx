import React from 'react';
import { MoreHorizontal } from 'lucide-react';
import Button from '../../../Button';
import ScrollBar from '../../../ScrollBar';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import styles from './index.module.css';

// Presenta las columnas secundarias de una fila sin ensanchar la tabla. El contenido
// conserva el renderer original de cada celda, por lo que links, badges y acciones siguen
// funcionando dentro del popover.
export default function OverflowColumnsPopover({
  columns,
  row,
  rowIndex,
  getColumnLabel,
  renderCell,
  label = 'Más opciones',
  icon: Icon = MoreHorizontal,
  maxHeight = 320,
  iconColor,
  buttonBgColor,
  buttonHoverBgColor,
  popoverBgColor,
  popoverBorderColor,
  popoverTextColor,
  labelColor,
  dividerColor,
  buttonProps = {},
  popoverProps = {},
  scrollBarProps = {},
  loading = false,
  loadingVariant,
  loadingSize,
  loadingText,
  loadingColor,
  loadingSkeletonRows,
  loadingProps,
  skeletonProps,
}) {
  if (!columns.length) return null;
  const viewportSafeMaxHeight = `min(${typeof maxHeight === 'number' ? `${maxHeight}px` : maxHeight}, calc(100vh - 32px))`;

  return (
    <MenuPopover
      bgColor={popoverBgColor}
      borderColor={popoverBorderColor}
      textColor={popoverTextColor}
      loading={loading}
      loadingVariant={loadingVariant}
      loadingSize={loadingSize}
      loadingText={loadingText}
      loadingColor={loadingColor}
      loadingSkeletonRows={loadingSkeletonRows}
      loadingProps={loadingProps}
      skeletonProps={skeletonProps}
      {...popoverProps}
      menuProps={{
        ...popoverProps.menuProps,
        marginThreshold: popoverProps.menuProps?.marginThreshold ?? 12,
        slotProps: {
          ...(popoverProps.menuProps?.slotProps || {}),
          paper: {
            ...(popoverProps.menuProps?.slotProps?.paper || {}),
            style: {
              overflow: 'hidden',
              maxHeight: 'calc(100vh - 24px)',
              maxWidth: 'min(360px, calc(100vw - 24px))',
              ...(popoverProps.menuProps?.slotProps?.paper?.style || {}),
            },
          },
          list: {
            ...(popoverProps.menuProps?.slotProps?.list || {}),
            style: {
              padding: 0,
              overflow: 'hidden',
              ...(popoverProps.menuProps?.slotProps?.list?.style || {}),
            },
          },
        },
      }}
      trigger={({ open, handleClick, menuId, buttonId }) => (
        <Button
          type="button"
          variant={Button.VARIANTS.GHOST}
          color="transparent"
          hoverColor={buttonHoverBgColor}
          circle
          size={Button.SIZES.SMALL}
          icon={Icon}
          aria-label={label}
          title={label}
          id={buttonId}
          aria-controls={open ? menuId : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          {...buttonProps}
          style={{
            color: iconColor,
            backgroundColor: buttonBgColor,
            ...(buttonProps.style || {}),
          }}
          onClick={(event) => {
            event.stopPropagation();
            buttonProps.onClick?.(event);
            if (!event.defaultPrevented) handleClick();
          }}
        />
      )}
    >
      <ScrollBar
        vertical
        horizontal={false}
        maxHeight={viewportSafeMaxHeight}
        {...scrollBarProps}
        className={`${styles.scroll} ${scrollBarProps.className || ''}`.trim()}
      >
        <div
          className={styles.list}
          role="list"
          onClick={(event) => event.stopPropagation()}
          style={{ '--overflow-divider': dividerColor }}
        >
          {columns.map((column, columnIndex) => (
            <div className={styles.item} role="listitem" key={column.key ?? column.accessor ?? columnIndex}>
              <span className={styles.label} style={{ color: labelColor }}>
                {getColumnLabel(column)}
              </span>
              <div className={styles.value}>{renderCell(column, row, rowIndex)}</div>
            </div>
          ))}
        </div>
      </ScrollBar>
    </MenuPopover>
  );
}
