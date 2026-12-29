import React, { useMemo, useState } from 'react';
import { Filter as FilterIcon, Check, CheckCheck, RotateCcw } from 'lucide-react';
import Button from '../../../Button/index';
import Checks from '../../../Checks/index';
import ScrollBar from '../../../ScrollBar/index';
import Text from '../../../Text/index';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import Search from '../../../Material-UI/Components/Search/index';
import {
  FILTER_MODES,
  DEFAULT_FILTER_ACTIVE_COLOR,
  DEFAULT_FILTER_SEARCHABLE,
  DEFAULT_FILTER_CLOSE_ON_SELECT,
  DEFAULT_SHOW_FILTER_COUNT,
  DEFAULT_SHOW_FILTER_SELECT_ALL,
  DEFAULT_FILTER_POPOVER_MAX_HEIGHT,
  DEFAULT_FILTER_POPOVER_Z_INDEX,
  DEFAULT_CLEAR_COLUMN_FILTER_LABEL,
  DEFAULT_SELECT_ALL_FILTER_LABEL,
  DEFAULT_FILTER_SEARCH_PLACEHOLDER,
  DEFAULT_FILTER_EMPTY_OPTIONS_LABEL,
} from '../../constants';
import {
  getNextFilterValue,
  isEmptyFilterValue,
  isFilterActive,
  getSelectedFilterValues,
  isFilterOptionSelected,
  computeNextFilterSelection,
  clearColumnFilterValue,
  getFilterTooltipText,
  resolveFilterBehavior,
} from '../../utils';
import styles from './index.module.css';

// Botón + MenuPopover de filtro por columna para Table.
// Usa exclusivamente componentes de la librería (MenuPopover, Button, Checks, Input,
// ScrollBar, Text). Por defecto no muestra buscador (`searchable = false`), muestra
// el contador de filtros activos en el ícono y permanece abierto al seleccionar una
// opción hasta hacer click afuera (`closeOnSelect = false`).
const ColumnFilterPopover = ({
  columnLabel,
  filter,
  tableDefaults,
  filterIcon,
  filterIconColor,
  filterActiveColor = DEFAULT_FILTER_ACTIVE_COLOR,
  showFilterCount = DEFAULT_SHOW_FILTER_COUNT,
  showFilterSelectAll = DEFAULT_SHOW_FILTER_SELECT_ALL,
  filterCountBgColor,
  filterCountTextColor,
  filterSearchable = DEFAULT_FILTER_SEARCHABLE,
  filterCloseOnSelect = DEFAULT_FILTER_CLOSE_ON_SELECT,
  popoverBgColor,
  popoverBorderColor,
  popoverTextColor,
  popoverMutedColor,
  popoverFooterBgColor,
  popoverFooterBorderColor,
  optionHoverBgColor,
  optionSelectedBgColor,
  optionSelectedTextColor,
  checkBgColor,
  selectAllColor,
  clearColor,
  clearColumnLabel = DEFAULT_CLEAR_COLUMN_FILTER_LABEL,
  selectAllLabel = DEFAULT_SELECT_ALL_FILTER_LABEL,
  searchPlaceholder = DEFAULT_FILTER_SEARCH_PLACEHOLDER,
  emptyOptionsLabel = DEFAULT_FILTER_EMPTY_OPTIONS_LABEL,
  popoverMaxHeight = DEFAULT_FILTER_POPOVER_MAX_HEIGHT,
  popoverZIndex = DEFAULT_FILTER_POPOVER_Z_INDEX,
  popoverOffsetTop = 10,
  buttonClassName = '',
  buttonProps,
  popoverProps,
  scrollBarProps,
  checkProps,
  optionButtonProps,
  searchInputProps,
  selectAllButtonProps,
  clearButtonProps,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const { mode, isMultiple, showChecks } = resolveFilterBehavior(filter, tableDefaults);
  const selectedValues = getSelectedFilterValues(filter);
  const activeCount = selectedValues.length;
  const isActive = isFilterActive(filter);
  const options = Array.isArray(filter?.options) ? filter.options : [];
  const isSearchable =
    filter?.searchable !== undefined ? Boolean(filter.searchable) : Boolean(filterSearchable);
  const shouldShowCount =
    filter?.showCount !== undefined ? Boolean(filter.showCount) : Boolean(showFilterCount);
  const shouldShowSelectAll =
    isMultiple &&
    (filter?.showSelectAll !== undefined ? Boolean(filter.showSelectAll) : Boolean(showFilterSelectAll));
  const shouldCloseOnSelect =
    filter?.closeOnSelect !== undefined ? Boolean(filter.closeOnSelect) : Boolean(filterCloseOnSelect);

  const resolvedIcon = filter?.icon ?? filterIcon ?? FilterIcon;
  const isIconElement = React.isValidElement(resolvedIcon);

  const filteredOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => String(opt.label ?? opt.value ?? '').toLowerCase().includes(q));
  }, [options, searchQuery]);

  const selectableValues = useMemo(
    () =>
      filteredOptions
        .filter((opt) => !opt.disabled && !isEmptyFilterValue(opt.value))
        .map((opt) => opt.value),
    [filteredOptions]
  );

  const allSelected =
    selectableValues.length > 0 &&
    selectableValues.every((val) => selectedValues.includes(val));

  const handleSelectAll = () => {
    if (!isMultiple || selectableValues.length === 0) return;
    const merged = Array.from(new Set([...selectedValues, ...selectableValues]));
    filter.onChange?.(merged);
  };

  const handleCycleClick = (e) => {
    e.stopPropagation();
    if (options.length === 0) return;
    filter.onChange?.(getNextFilterValue(options, filter.value));
  };

  const handleSelectOption = (option, closeMenu) => {
    if (option.disabled) return;
    const nextValue = computeNextFilterSelection(filter, option.value, isMultiple);
    filter.onChange?.(nextValue);
    if (shouldCloseOnSelect) {
      closeMenu?.();
    }
  };

  const handleClearColumn = () => {
    clearColumnFilterValue(filter, isMultiple);
  };

  const mergedButtonProps = { ...buttonProps, ...(filter?.buttonProps || {}) };
  const mergedPopoverProps = { ...popoverProps, ...(filter?.popoverProps || {}) };
  const mergedScrollBarProps = { ...scrollBarProps, ...(filter?.scrollBarProps || {}) };
  const mergedCheckProps = { ...checkProps, ...(filter?.checkProps || {}) };
  const mergedOptionButtonProps = { ...optionButtonProps, ...(filter?.optionButtonProps || {}) };
  const mergedSearchInputProps = { ...searchInputProps, ...(filter?.searchInputProps || {}) };
  const mergedSelectAllButtonProps = { ...selectAllButtonProps, ...(filter?.selectAllButtonProps || {}) };
  const mergedClearButtonProps = { ...clearButtonProps, ...(filter?.clearButtonProps || {}) };

  const resolvedSelectedText = optionSelectedTextColor || filterActiveColor;
  const resolvedSelectedBg =
    optionSelectedBgColor || `color-mix(in srgb, ${filterActiveColor} 12%, transparent)`;
  const resolvedHoverBg = optionHoverBgColor || 'color-mix(in srgb, currentColor 8%, transparent)';
  const resolvedCheckBg = checkBgColor || filterActiveColor;
  const resolvedSelectAllColor = selectAllColor || filterActiveColor;
  const resolvedClearColor = clearColor || filterActiveColor;
  const resolvedCountBg = filterCountBgColor || filterActiveColor;
  const resolvedCountText = filterCountTextColor || '#ffffff';
  const resolvedDisabledTextColor = popoverMutedColor
    ? `color-mix(in srgb, ${popoverMutedColor} 50%, transparent)`
    : undefined;
  const resolvedFooterHoverBg = popoverFooterBgColor
    ? 'color-mix(in srgb, currentColor 12%, transparent)'
    : resolvedHoverBg;

  const popoverVars = {
    ...(popoverBgColor ? { '--tf-bg': popoverBgColor } : {}),
    ...(popoverBorderColor ? { '--tf-border': popoverBorderColor } : {}),
    ...(popoverTextColor ? { '--tf-text': popoverTextColor } : {}),
    ...(popoverMutedColor ? { '--tf-muted': popoverMutedColor } : {}),
    ...(popoverFooterBgColor ? { '--tf-footer-bg': popoverFooterBgColor } : {}),
    ...(popoverFooterBorderColor ? { '--tf-footer-border': popoverFooterBorderColor } : {}),
    ...(resolvedSelectedText ? { '--tf-selected-text': resolvedSelectedText } : {}),
    ...(resolvedCheckBg ? { '--tf-check-color': resolvedCheckBg } : {}),
  };

  const canShowSelectAll = shouldShowSelectAll && selectableValues.length > 0;
  const showFooterBar = isActive || canShowSelectAll;

  // Solo muestra título interno si el consumidor lo pide explícitamente en `col.filter.title`
  // (el encabezado de columna ya indica qué columna se está filtrando).
  const popoverTitle = filter?.title;
  const resolvedMaxHeight = filter?.maxHeight ?? popoverMaxHeight;
  const headerName = typeof columnLabel === 'string' || typeof columnLabel === 'number' ? String(columnLabel) : '';
  // Siempre entregamos un tooltip estable para evitar que Button cambie de árbol (con/sin
  // ModalTooltip) al activar el primer filtro y desmonte el nodo.
  const tooltipText =
    getFilterTooltipText(filter) ||
    (headerName ? `Filtrar por ${headerName}` : 'Filtrar');

  const renderTrigger = ({ open, handleClick, menuId, buttonId } = {}) => (
    <span className={styles.triggerWrap}>
      <Button
        id={buttonId}
        circle
        size="small"
        variant={Button.VARIANTS.GHOST}
        icon={isIconElement ? undefined : resolvedIcon}
        color="inherit"
        hoverColor={optionHoverBgColor}
        aria-controls={open ? menuId : undefined}
        aria-haspopup={mode === FILTER_MODES.POPOVER ? 'menu' : undefined}
        aria-expanded={mode === FILTER_MODES.POPOVER ? open : undefined}
        ToolTip={tooltipText}
        {...mergedButtonProps}
        style={{
          color: isActive ? filterActiveColor : (filterIconColor || 'inherit'),
          ...(mergedButtonProps.style || {}),
        }}
        className={`${buttonClassName} ${mergedButtonProps.className || ''}`.trim()}
        onClick={(e) => {
          e.stopPropagation();
          mergedButtonProps.onClick?.(e);
          if (mode === FILTER_MODES.CYCLE) {
            handleCycleClick(e);
          } else {
            handleClick?.(e);
          }
        }}
      >
        {isIconElement ? resolvedIcon : undefined}
      </Button>
      {shouldShowCount && activeCount > 0 && (
        <span
          className={styles.countBadge}
          style={{
            '--tf-count-bg': resolvedCountBg,
            '--tf-count-text': resolvedCountText,
          }}
          aria-label={`${activeCount} ${activeCount === 1 ? 'filtro activo' : 'filtros activos'}`}
        >
          {activeCount}
        </span>
      )}
    </span>
  );

  if (mode === FILTER_MODES.CYCLE) {
    return renderTrigger();
  }

  const labelStr = typeof columnLabel === 'string' || typeof columnLabel === 'number'
    ? String(columnLabel)
    : 'filter';

  return (
    <MenuPopover
      item={{ label: labelStr }}
      bgColor={popoverBgColor || '#ffffff'}
      textColor={popoverTextColor || '#1e293b'}
      borderColor={popoverBorderColor || '#e2e8f0'}
      accentColor={filterActiveColor}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
      transformOrigin={{ vertical: 'top', horizontal: 'left' }}
      onClose={() => setSearchQuery('')}
      trigger={renderTrigger}
      loading={Boolean(filter?.loading)}
      loadingVariant={filter?.loadingVariant}
      loadingSize={filter?.loadingSize}
      loadingText={filter?.loadingText}
      loadingColor={filter?.loadingColor ?? filterActiveColor}
      loadingSkeletonRows={filter?.loadingSkeletonRows}
      loadingProps={filter?.loadingProps}
      skeletonProps={filter?.skeletonProps}
      error={filter?.error}
      errorIcon={filter?.errorIcon}
      errorIconSize={filter?.errorIconSize}
      errorIconColor={filter?.errorIconColor}
      errorText={filter?.errorText}
      errorTextColor={filter?.errorTextColor}
      onRetry={filter?.onRetry}
      retryLabel={filter?.retryLabel}
      empty={Boolean(filter?.empty)}
      emptyIcon={filter?.emptyIcon}
      emptyIconSize={filter?.emptyIconSize}
      emptyIconColor={filter?.emptyIconColor}
      emptyText={filter?.emptyText}
      emptyTextColor={filter?.emptyTextColor}
      {...mergedPopoverProps}
      menuProps={{
        ...(mergedPopoverProps.menuProps || {}),
        marginThreshold: mergedPopoverProps.menuProps?.marginThreshold ?? 12,
        sx: { zIndex: popoverZIndex, ...(mergedPopoverProps.menuProps?.sx || {}) },
        slotProps: {
          ...(mergedPopoverProps.menuProps?.slotProps || {}),
          list: {
            disablePadding: true,
            ...(mergedPopoverProps.menuProps?.slotProps?.list || {}),
          },
          paper: {
            ...(mergedPopoverProps.menuProps?.slotProps?.paper || {}),
            className: `${styles.popoverPaper} ${mergedPopoverProps.menuProps?.slotProps?.paper?.className || ''}`.trim(),
            style: {
              ...popoverVars,
              overflow: 'hidden',
              marginTop: `${popoverOffsetTop}px`,
              ...(mergedPopoverProps.menuProps?.slotProps?.paper?.style || {}),
            },
          },
        },
      }}
    >
      {({ handleClose }) => (
        <div className={styles.popoverBody} onClick={(e) => e.stopPropagation()}>
          <div className={styles.popoverContent}>
            {popoverTitle && (
              <Text variant="caption" className={styles.optionalTitle}>
                {popoverTitle}
              </Text>
            )}

            {isSearchable && (
              <div className={styles.searchWrap} onKeyDown={(e) => e.stopPropagation()}>
                <Search
                  freeSolo
                  options={[]}
                  label=""
                  value={searchQuery}
                  onChange={(nextVal) => setSearchQuery(typeof nextVal === 'string' ? nextVal : '')}
                  placeholder={filter?.searchPlaceholder ?? searchPlaceholder}
                  bgColor={popoverBgColor}
                  textColor={popoverTextColor}
                  borderColor={popoverBorderColor}
                  iconColor={popoverMutedColor}
                  size="small"
                  {...mergedSearchInputProps}
                  sx={{
                    '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: filterActiveColor,
                    },
                    ...(mergedSearchInputProps.sx || {}),
                  }}
                />
              </div>
            )}

            <ScrollBar
              vertical
              maxHeight={resolvedMaxHeight}
              {...mergedScrollBarProps}
            >
              <div className={styles.optionsList} role={isMultiple ? 'group' : 'radiogroup'}>
                {filteredOptions.length === 0 ? (
                  <div className={styles.emptyOptions}>
                    <Text variant="caption" color={popoverMutedColor}>
                      {filter?.emptyLabel ?? emptyOptionsLabel}
                    </Text>
                  </div>
                ) : (
                  filteredOptions.map((option, idx) => {
                    const selected = isFilterOptionSelected(filter, option.value);
                    return (
                      <Button
                        key={`${String(option.value)}-${idx}`}
                        variant={Button.VARIANTS.GHOST}
                        size="small"
                        fullWidth
                        color="inherit"
                        disabled={Boolean(option.disabled)}
                        disabledTextColor={resolvedDisabledTextColor}
                        hoverColor={selected ? resolvedSelectedBg : resolvedHoverBg}
                        onClick={() => handleSelectOption(option, handleClose)}
                        {...mergedOptionButtonProps}
                        style={{
                          justifyContent: 'flex-start',
                          padding: '6px 9px',
                          minWidth: 0,
                          borderRadius: '7px',
                          fontWeight: selected ? 600 : 400,
                          backgroundColor: selected ? resolvedSelectedBg : 'transparent',
                          color: selected ? resolvedSelectedText : (popoverTextColor || 'inherit'),
                          ...(mergedOptionButtonProps.style || {}),
                        }}
                      >
                        <span className={styles.optionRow}>
                          <span className={styles.optionMain}>
                            {showChecks && (
                              <Checks
                                checked={selected}
                                iconOnly
                                disabled={Boolean(option.disabled)}
                                checkedBgColor={resolvedCheckBg}
                                {...mergedCheckProps}
                                style={{ pointerEvents: 'none', ...(mergedCheckProps.style || {}) }}
                              />
                            )}
                            <span className={`${styles.optionLabel} ${selected ? styles.optionLabelSelected : ''}`.trim()}>
                              {option.label}
                            </span>
                          </span>
                          {!showChecks && selected && (
                            <span className={styles.plainCheck} aria-hidden="true">
                              <Check size={14} strokeWidth={2.4} />
                            </span>
                          )}
                        </span>
                      </Button>
                    );
                  })
                )}
              </div>
            </ScrollBar>
          </div>

          {showFooterBar && (
            <div className={styles.popoverFooter}>
              {canShowSelectAll && (
                <Button
                  variant={Button.VARIANTS.GHOST}
                  size="small"
                  fullWidth={!isActive}
                  icon={CheckCheck}
                  color="inherit"
                  disabled={allSelected}
                  disabledTextColor={resolvedDisabledTextColor}
                  hoverColor={resolvedFooterHoverBg}
                  onClick={handleSelectAll}
                  {...mergedSelectAllButtonProps}
                  style={{
                    justifyContent: 'flex-start',
                    color: resolvedSelectAllColor,
                    padding: '5px 8px',
                    minWidth: 0,
                    borderRadius: '7px',
                    fontSize: '0.78rem',
                    fontWeight: 500,
                    ...(mergedSelectAllButtonProps.style || {}),
                  }}
                >
                  {filter?.selectAllLabel ?? selectAllLabel}
                </Button>
              )}
              {isActive && (
                <Button
                  variant={Button.VARIANTS.GHOST}
                  size="small"
                  fullWidth={!canShowSelectAll}
                  icon={RotateCcw}
                  color="inherit"
                  hoverColor={resolvedFooterHoverBg}
                  onClick={handleClearColumn}
                  {...mergedClearButtonProps}
                  style={{
                    justifyContent: canShowSelectAll ? 'flex-end' : 'flex-start',
                    color: resolvedClearColor,
                    padding: '5px 8px',
                    minWidth: 0,
                    borderRadius: '7px',
                    fontSize: '0.78rem',
                    fontWeight: 500,
                    ...(mergedClearButtonProps.style || {}),
                  }}
                >
                  {filter?.clearLabel ?? clearColumnLabel}
                </Button>
              )}
            </div>
          )}
        </div>
      )}
    </MenuPopover>
  );
};

export default ColumnFilterPopover;
