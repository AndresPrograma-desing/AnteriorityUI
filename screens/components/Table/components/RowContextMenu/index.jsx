import React, { useCallback, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import OptionButton from '../../../OptionButton/index';
import ScrollBar from '../../../ScrollBar/index';
import {
  DEFAULT_ROW_CONTEXT_BORDER_RADIUS,
  DEFAULT_ROW_CONTEXT_MAX_HEIGHT,
  DEFAULT_ROW_CONTEXT_MIN_WIDTH,
  DEFAULT_ROW_CONTEXT_Z_INDEX,
} from './constants';
import {
  hasRowContextMenu,
  resolveRowContextMenuError,
  resolveRowContextMenuItems,
  resolveRowContextMenuLoading,
  resolveRowContextMenuTheme,
} from './utils';
import styles from './index.module.css';

// Hook compartido por todas las variantes de Table (A, B, responsive, results, inbox)
// para abrir el menú contextual al hacer clic derecho sobre una fila o desde un botón de acciones.
export function useRowContextMenu(rowContextMenu, loadingProp, errorProp, emptyProp) {
  const [contextState, setContextState] = useState(null);
  const enabled = hasRowContextMenu(
    rowContextMenu,
    Boolean(loadingProp),
    Boolean(errorProp),
    Boolean(emptyProp)
  );

  const canOpenForRow = useCallback(
    (row, rowIndex) => {
      const isLoading = resolveRowContextMenuLoading(rowContextMenu, loadingProp, row, rowIndex);
      const hasError = Boolean(resolveRowContextMenuError(rowContextMenu, errorProp, row, rowIndex));
      const items = resolveRowContextMenuItems(rowContextMenu, row, rowIndex);
      return isLoading || hasError || Boolean(emptyProp) || items.length > 0;
    },
    [rowContextMenu, loadingProp, errorProp, emptyProp]
  );

  const openAtPosition = useCallback(
    (event, row, rowIndex, rowKeyId) => {
      if (!enabled || !canOpenForRow(row, rowIndex)) return;
      event.preventDefault();
      event.stopPropagation();
      setContextState({
        top: event.clientY,
        left: event.clientX,
        row,
        rowIndex,
        rowKeyId,
      });
    },
    [enabled, canOpenForRow]
  );

  const openAtElement = useCallback(
    (event, row, rowIndex, rowKeyId) => {
      if (!enabled || !canOpenForRow(row, rowIndex)) return;
      event.stopPropagation();
      const rect = event.currentTarget.getBoundingClientRect();
      setContextState({
        top: Math.round(rect.bottom + 4),
        left: Math.round(rect.right),
        row,
        rowIndex,
        rowKeyId,
      });
    },
    [enabled, canOpenForRow]
  );

  const closeContextMenu = useCallback(() => {
    setContextState(null);
  }, []);

  return {
    enabled,
    contextState,
    openAtPosition,
    openAtElement,
    closeContextMenu,
  };
}

// Menú contextual de fila reutilizable construido con MenuPopover + ScrollBar + OptionButton.
const RowContextMenu = ({
  contextState,
  rowContextMenu,
  onClose,
  onRowContextAction,
  onAction,
  loading,
  loadingVariant,
  loadingSize,
  loadingText,
  loadingColor,
  loadingSkeletonRows,
  loadingProps,
  skeletonProps,
  error,
  errorIcon,
  errorIconSize,
  errorIconColor,
  errorText,
  errorTextColor,
  onRetry,
  retryLabel,
  empty,
  emptyIcon,
  emptyIconSize,
  emptyIconColor,
  emptyText,
  emptyTextColor,
  submenuIcon = ChevronRight,
  theme,
  bgColor,
  textColor,
  mutedColor,
  borderColor,
  hoverBgColor,
  dangerColor,
  accentColor,
  minWidth,
  maxHeight,
  zIndex = DEFAULT_ROW_CONTEXT_Z_INDEX,
  menuPopoverProps,
}) => {
  const isOpen = Boolean(contextState);
  const items = useMemo(
    () =>
      contextState
        ? resolveRowContextMenuItems(rowContextMenu, contextState.row, contextState.rowIndex)
        : [],
    [contextState, rowContextMenu]
  );

  const colors = useMemo(
    () =>
      resolveRowContextMenuTheme({
        theme,
        bgColor,
        textColor,
        mutedColor,
        borderColor,
        hoverBgColor,
        dangerColor,
        accentColor,
      }),
    [theme, bgColor, textColor, mutedColor, borderColor, hoverBgColor, dangerColor, accentColor]
  );

  const cfgObj =
    rowContextMenu && typeof rowContextMenu === 'object' && !Array.isArray(rowContextMenu)
      ? rowContextMenu
      : {};

  const resolvedMinWidth = minWidth ?? cfgObj.minWidth ?? DEFAULT_ROW_CONTEXT_MIN_WIDTH;
  const resolvedMaxHeight = maxHeight ?? cfgObj.maxHeight ?? DEFAULT_ROW_CONTEXT_MAX_HEIGHT;
  const resolvedLoading = contextState
    ? resolveRowContextMenuLoading(rowContextMenu, loading, contextState.row, contextState.rowIndex)
    : false;
  const resolvedError = contextState
    ? resolveRowContextMenuError(rowContextMenu, error, contextState.row, contextState.rowIndex)
    : false;
  const resolvedEmpty = Boolean(empty ?? cfgObj.empty) || (!resolvedLoading && !resolvedError && items.length === 0);

  if (!isOpen || (!resolvedLoading && !resolvedError && !Boolean(empty ?? cfgObj.empty) && items.length === 0)) {
    return null;
  }

  const handleSelectItem = (item) => {
    if (item.disabled) return;
    const { row, rowIndex } = contextState;
    item.onClick?.(row, rowIndex, item);
    cfgObj.onAction?.(item.id, { row, rowIndex, action: item });
    onRowContextAction?.(item.id, { row, rowIndex, action: item });
    onAction?.(item.id, { row, rowIndex, action: item, source: 'row-context-menu' });
    onClose?.();
  };

  return (
    <MenuPopover
      open={isOpen}
      anchorEl={null}
      onClose={onClose}
      loading={resolvedLoading}
      loadingVariant={loadingVariant ?? cfgObj.loadingVariant}
      loadingSize={loadingSize ?? cfgObj.loadingSize}
      loadingText={loadingText ?? cfgObj.loadingText}
      loadingColor={loadingColor ?? cfgObj.loadingColor ?? colors.accent}
      loadingSkeletonRows={loadingSkeletonRows ?? cfgObj.loadingSkeletonRows}
      loadingProps={loadingProps ?? cfgObj.loadingProps}
      skeletonProps={skeletonProps ?? cfgObj.skeletonProps}
      error={resolvedError}
      errorIcon={errorIcon ?? cfgObj.errorIcon}
      errorIconSize={errorIconSize ?? cfgObj.errorIconSize}
      errorIconColor={errorIconColor ?? cfgObj.errorIconColor ?? colors.danger}
      errorText={errorText ?? cfgObj.errorText}
      errorTextColor={errorTextColor ?? cfgObj.errorTextColor ?? colors.text}
      onRetry={onRetry ?? cfgObj.onRetry}
      retryLabel={retryLabel ?? cfgObj.retryLabel}
      empty={resolvedEmpty}
      emptyIcon={emptyIcon ?? cfgObj.emptyIcon}
      emptyIconSize={emptyIconSize ?? cfgObj.emptyIconSize}
      emptyIconColor={emptyIconColor ?? cfgObj.emptyIconColor ?? colors.muted}
      emptyText={emptyText ?? cfgObj.emptyText}
      emptyTextColor={emptyTextColor ?? cfgObj.emptyTextColor ?? colors.muted}
      bgColor={colors.bg}
      textColor={colors.text}
      borderColor={colors.border}
      accentColor={colors.accent}
      minWidth={resolvedMinWidth}
      borderRadius={DEFAULT_ROW_CONTEXT_BORDER_RADIUS}
      zIndex={zIndex}
      menuProps={{
        anchorReference: 'anchorPosition',
        anchorPosition: { top: contextState.top, left: contextState.left },
        ...(menuPopoverProps?.menuProps || {}),
      }}
      {...menuPopoverProps}
    >
      <ScrollBar vertical horizontal={false} maxHeight={resolvedMaxHeight}>
        <div
          className={styles.menuList}
          style={{ '--rcm-border': colors.border }}
          onContextMenu={(e) => e.preventDefault()}
        >
          {items.map((item, idx) => {
            if (item.type === 'divider') {
              return (
                <div
                  key={item.key ?? `rcm-div-${idx}`}
                  className={styles.menuDivider}
                  role="separator"
                />
              );
            }
            const isDanger = item.variant === 'danger';
            return (
              <React.Fragment key={item.key}>
                {item.dividerBefore && (
                  <div className={styles.menuDivider} role="separator" />
                )}
                <OptionButton
                  label={item.label}
                  icon={item.icon}
                  endIcon={item.hasSubmenu ? submenuIcon : item.endIcon}
                  tooltip={item.tooltip}
                  disabled={item.disabled}
                  fullWidth
                  align="left"
                  size="small"
                  bgColor="transparent"
                  textColor={isDanger ? colors.danger : colors.text}
                  iconColor={isDanger ? colors.danger : colors.muted}
                  borderColor="transparent"
                  hoverBgColor={colors.hoverBg}
                  hoverTextColor={isDanger ? colors.danger : colors.text}
                  onClick={() => handleSelectItem(item)}
                />
              </React.Fragment>
            );
          })}
        </div>
      </ScrollBar>
    </MenuPopover>
  );
};

export default RowContextMenu;
