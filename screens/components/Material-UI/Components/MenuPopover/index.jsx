import React, { useEffect, useMemo, useRef, useState } from 'react';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { ChevronRight } from 'lucide-react';
import Button from '../../../Button';
import ScrollBar from '../../../ScrollBar/index';
import { SchemaOptionsList, MenuLoadingState, MenuFeedbackState } from './components/index';
import {
  ARROW_PLACEMENTS,
  DEFAULT_ANCHOR_ORIGIN,
  DEFAULT_BG_COLOR,
  DEFAULT_BORDER_COLOR,
  DEFAULT_BORDER_RADIUS,
  DEFAULT_SCHEMA_BORDER_RADIUS,
  DEFAULT_BOX_SHADOW,
  DEFAULT_DANGER_COLOR,
  DEFAULT_FEEDBACK_ICON_SIZE,
  DEFAULT_LOADING_SIZE,
  DEFAULT_LOADING_SKELETON_ROWS,
  DEFAULT_LOADING_VARIANT,
  DEFAULT_MIN_WIDTH,
  DEFAULT_RETRY_LABEL,
  DEFAULT_SCHEMA_MIN_WIDTH,
  DEFAULT_SCHEMA_MAX_WIDTH,
  DEFAULT_SCHEMA_MAX_HEIGHT,
  DEFAULT_TEXT_COLOR,
  DEFAULT_TRANSFORM_ORIGIN,
  SCHEMA_OPTION_SELECTION_MODES,
} from './constants';
import {
  buildMenuArrowStyle,
  computeMenuArrowPosition,
  resolvePaperOffsetMargins,
  toCssDimension,
  normalizeOptionsSchema,
  resolveInitialSchemaSelection,
  getSelectedSchemaOptionSet,
  resolveNextSchemaSelection,
} from './utils';

export default function MenuPopover({
  item,
  styles = {},
  renderIcon,
  onNavigate,
  isCollapsed,
  children,
  footer,
  schema,
  schemaTitle,
  selectionMode,
  selectedValues,
  defaultSelectedValues,
  onSelectionChange,
  onOptionAction,
  showCheckIcon,
  checkIcon,
  showActiveCount,
  activeCountLabel,
  optionsMaxHeight = DEFAULT_SCHEMA_MAX_HEIGHT,
  optionsColumns,
  searchable,
  searchPlaceholder,
  emptySearchText,
  searchProps,
  chipSize,
  chipRadius,
  chipProps,
  optionButtonProps,
  scrollBarProps,
  schemaContainerStyle,
  schemaActionContext,
  loading = false,
  loadingVariant = DEFAULT_LOADING_VARIANT,
  loadingSize = DEFAULT_LOADING_SIZE,
  loadingText,
  loadingColor,
  loadingSkeletonRows = DEFAULT_LOADING_SKELETON_ROWS,
  loadingProps,
  skeletonProps,
  error = false,
  errorIcon,
  errorIconSize = DEFAULT_FEEDBACK_ICON_SIZE,
  errorIconColor,
  errorText,
  errorTextColor,
  onRetry,
  retryLabel = DEFAULT_RETRY_LABEL,
  retryButtonProps,
  empty = false,
  emptyIcon,
  emptyIconSize = DEFAULT_FEEDBACK_ICON_SIZE,
  emptyIconColor,
  emptyText,
  emptyTextColor,
  disabled = false,
  trigger,
  triggerProps = {},
  open: openProp,
  anchorEl: anchorElProp,
  onOpenChange,
  showArrow = false,
  offset,
  zIndex,
  borderRadius,
  minWidth,
  boxShadow = DEFAULT_BOX_SHADOW,
  disableAutoFocus,
  anchorOrigin = DEFAULT_ANCHOR_ORIGIN,
  transformOrigin = DEFAULT_TRANSFORM_ORIGIN,
  menuProps = {},
  onClose: onCloseProp,
  bgColor = DEFAULT_BG_COLOR,
  textColor = DEFAULT_TEXT_COLOR,
  borderColor = DEFAULT_BORDER_COLOR,
  dangerColor = DEFAULT_DANGER_COLOR,
  accentColor,
  titleColor,
  countBgColor,
  countTextColor,
  countBorderColor,
  optionBgColor,
  optionTextColor,
  optionBorderColor,
  optionIconColor,
  optionHoverBgColor,
  optionHoverBorderColor,
  optionHoverTextColor,
  optionActiveColor,
  optionActiveBgColor,
  optionActiveTextColor,
  optionActiveBorderColor,
  optionActiveIconColor,
  tooltipBgColor,
  tooltipTextColor,
  className = '',
  style,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [arrowState, setArrowState] = useState({
    offset: 28,
    placement: ARROW_PLACEMENTS.TOP,
    ready: false,
  });
  const anchorRef = useRef(null);
  const paperRef = useRef(null);
  const menuActionRef = useRef(null);

  const normalizedSchema = useMemo(
    () =>
      normalizeOptionsSchema(schema, {
        title: schemaTitle,
        selectionMode,
        showCheckIcon,
        showCount: showActiveCount,
        searchable,
        searchPlaceholder,
        emptySearchText,
        columns: optionsColumns,
      }),
    [
      schema,
      schemaTitle,
      selectionMode,
      showCheckIcon,
      showActiveCount,
      searchable,
      searchPlaceholder,
      emptySearchText,
      optionsColumns,
    ]
  );

  const hasSchemaOptions = Boolean(normalizedSchema && normalizedSchema.options.length > 0);
  const isSelectionControlled = selectedValues !== undefined;
  const hasInteractedSelectionRef = useRef(false);
  const [uncontrolledSelection, setUncontrolledSelection] = useState(() =>
    resolveInitialSchemaSelection(normalizedSchema, defaultSelectedValues)
  );

  useEffect(() => {
    if (isSelectionControlled || hasInteractedSelectionRef.current) return;
    setUncontrolledSelection(
      resolveInitialSchemaSelection(normalizedSchema, defaultSelectedValues)
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSelectionControlled, schema]);

  const activeSelection = isSelectionControlled ? selectedValues : uncontrolledSelection;
  const selectedIdSet = useMemo(
    () => getSelectedSchemaOptionSet(activeSelection, normalizedSchema?.selectionMode),
    [activeSelection, normalizedSchema?.selectionMode]
  );

  const isSchemaSelectable = Boolean(
    hasSchemaOptions &&
      (normalizedSchema.selectionMode === SCHEMA_OPTION_SELECTION_MODES.MULTIPLE ||
        normalizedSchema.selectionMode === SCHEMA_OPTION_SELECTION_MODES.SINGLE)
  );
  const activeCount = isSchemaSelectable
    ? normalizedSchema.options.filter((opt) => selectedIdSet.has(opt.id)).length
    : 0;

  const isControlled = openProp !== undefined;
  const open = isControlled ? Boolean(openProp) : internalOpen;
  const isExternalAnchor = anchorElProp !== undefined;
  const resolvedAnchorEl = isExternalAnchor ? anchorElProp : anchorRef.current;

  const setOpenState = (next) => {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const handleClick = () => {
    if (disabled) return;
    setOpenState(!open);
  };

  const handleClose = (event, reason) => {
    setOpenState(false);
    onCloseProp?.(event, reason);
  };

  // Si el disparador se mueve mientras el menú está abierto (ej. aparecen chips arriba
  // de una tabla o cambia el ancho de las columnas al filtrar), reposicionamos el Menu
  // automáticamente contra el elemento ancla y, si `showArrow` está activo, alineamos
  // la flecha en cualquiera de los 4 lados (top, bottom, left, right).
  useEffect(() => {
    if (!open || !resolvedAnchorEl) {
      if (showArrow) {
        setArrowState((prev) => (prev.ready ? { ...prev, ready: false } : prev));
      }
      return undefined;
    }

    const el = resolvedAnchorEl;
    let lastRect = el.getBoundingClientRect();
    let lastArrowOffset = null;
    let lastPlacement = null;
    let rafId = 0;

    const syncArrow = (anchorRect) => {
      if (!showArrow || !paperRef.current) return;
      const paperRect = paperRef.current.getBoundingClientRect();
      const computed = computeMenuArrowPosition(anchorRect, paperRect);
      if (!computed) return;
      if (
        lastArrowOffset === null ||
        Math.abs(computed.offset - lastArrowOffset) > 0.5 ||
        computed.placement !== lastPlacement
      ) {
        lastArrowOffset = computed.offset;
        lastPlacement = computed.placement;
        setArrowState({ offset: computed.offset, placement: computed.placement, ready: true });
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

  const handleSchemaOptionSelect = (option, event) => {
    if (disabled || option.disabled || !normalizedSchema) return;

    const mode = normalizedSchema.selectionMode;
    let nextSelected = activeSelection;
    let isNowSelected = false;

    if (
      mode === SCHEMA_OPTION_SELECTION_MODES.MULTIPLE ||
      mode === SCHEMA_OPTION_SELECTION_MODES.SINGLE
    ) {
      const result = resolveNextSchemaSelection({
        currentSelection: activeSelection,
        optionId: option.id,
        selectionMode: mode,
        allowDeselect: normalizedSchema.allowDeselect,
      });
      nextSelected = result.nextSelection;
      isNowSelected = result.isSelected;

      if (!isSelectionControlled) {
        hasInteractedSelectionRef.current = true;
        setUncontrolledSelection(nextSelected);
      }

      const selectedIdsArray = Array.isArray(nextSelected)
        ? nextSelected
        : (nextSelected !== null && nextSelected !== undefined && nextSelected !== ''
          ? [nextSelected]
          : []);
      const selectedOptionsList = normalizedSchema.options.filter((opt) =>
        selectedIdsArray.includes(opt.id)
      );

      onSelectionChange?.(nextSelected, {
        option,
        id: option.id,
        action: option.action,
        selected: isNowSelected,
        selectedValues: selectedIdsArray,
        selectedOptions: selectedOptionsList,
        event,
      });
    }

    const selectedIdsArray = Array.isArray(nextSelected)
      ? nextSelected
      : (nextSelected !== null && nextSelected !== undefined && nextSelected !== ''
        ? [nextSelected]
        : []);

    const actionContext = {
      ...(schemaActionContext || {}),
      id: option.id,
      action: option.action,
      selected: isNowSelected,
      selectedValues: selectedIdsArray,
      close: () => handleClose(event, 'optionClick'),
      event,
    };

    if (typeof option.onClick === 'function') {
      option.onClick(option, actionContext);
    }
    if (typeof option.action === 'function') {
      option.action(option, actionContext);
    }
    onOptionAction?.(option, actionContext);

    if (option.closeOnClick) {
      handleClose(event, 'optionClick');
    }
  };

  const itemLabel = item?.label ?? normalizedSchema?.title ?? 'menu';
  const menuId = `menu-${itemLabel}`;
  const buttonId = `menu-button-${itemLabel}`;
  const hasCustomTrigger = trigger !== undefined && trigger !== null;

  const resolvedBorderRadius =
    borderRadius ?? (hasSchemaOptions ? DEFAULT_SCHEMA_BORDER_RADIUS : DEFAULT_BORDER_RADIUS);
  const resolvedMinWidth =
    minWidth ?? (hasSchemaOptions ? DEFAULT_SCHEMA_MIN_WIDTH : DEFAULT_MIN_WIDTH);
  const resolvedDisableAutoFocus =
    disableAutoFocus !== undefined ? Boolean(disableAutoFocus) : hasSchemaOptions;

  const userPaperRef = menuProps.slotProps?.paper?.ref;
  const assignPaperRef = (node) => {
    paperRef.current = node;
    if (typeof userPaperRef === 'function') userPaperRef(node);
    else if (userPaperRef) userPaperRef.current = node;
  };

  const arrowStyle =
    showArrow && arrowState.ready
      ? buildMenuArrowStyle({
          placement: arrowState.placement,
          offset: arrowState.offset,
          bgColor,
          borderColor,
        })
      : null;

  const paperOffsets = resolvePaperOffsetMargins({
    anchorOrigin,
    transformOrigin,
    showArrow,
    offset,
  });

  const mergedMenuSx =
    zIndex !== undefined || menuProps.sx
      ? {
          ...(zIndex !== undefined ? { zIndex } : {}),
          ...(menuProps.sx || {}),
        }
      : undefined;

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
      {...(resolvedDisableAutoFocus
        ? {
            disableAutoFocus: true,
            disableEnforceFocus: true,
            disableAutoFocusItem: true,
          }
        : {})}
      {...menuProps}
      {...(mergedMenuSx ? { sx: mergedMenuSx } : {})}
      slotProps={{
        ...(menuProps.slotProps || {}),
        list: {
          ...(showArrow || hasSchemaOptions ? { disablePadding: true } : {}),
          ...(menuProps.slotProps?.list || {}),
        },
        paper: {
          ...(menuProps.slotProps?.paper || {}),
          ref: assignPaperRef,
          style: {
            backgroundColor: bgColor,
            color: textColor,
            borderRadius: toCssDimension(resolvedBorderRadius),
            ...paperOffsets,
            boxShadow,
            minWidth: toCssDimension(resolvedMinWidth),
            ...(hasSchemaOptions
              ? {
                  width: 'max-content',
                  maxWidth: DEFAULT_SCHEMA_MAX_WIDTH,
                }
              : {}),
            border: `1px solid ${borderColor}`,
            ...(showArrow ? { overflow: 'visible' } : {}),
            ...(menuProps.slotProps?.paper?.style || {}),
          },
        },
      }}
    >
      {arrowStyle && <span aria-hidden="true" style={arrowStyle} />}
      {loading ? (
        <MenuLoadingState
          variant={loadingVariant}
          size={loadingSize}
          text={loadingText}
          color={loadingColor ?? accentColor}
          textColor={textColor}
          skeletonRows={loadingSkeletonRows}
          loadingProps={loadingProps}
          skeletonProps={skeletonProps}
        />
      ) : error ? (
        <MenuFeedbackState
          mode="error"
          icon={errorIcon}
          iconSize={errorIconSize}
          iconColor={errorIconColor ?? dangerColor}
          text={errorText ?? (typeof error === 'string' || React.isValidElement(error) ? error : undefined)}
          textColor={errorTextColor ?? textColor}
          onRetry={onRetry}
          retryLabel={retryLabel}
          retryButtonProps={retryButtonProps}
        />
      ) : empty ? (
        <MenuFeedbackState
          mode="empty"
          icon={emptyIcon}
          iconSize={emptyIconSize}
          iconColor={emptyIconColor}
          text={emptyText}
          textColor={emptyTextColor}
        />
      ) : children ? (
        typeof children === 'function' ? children({ handleClose, selectedValues: activeSelection, activeCount }) : children
      ) : hasSchemaOptions ? (
        <SchemaOptionsList
          schema={normalizedSchema}
          selectedIds={selectedIdSet}
          onSelectOption={handleSchemaOptionSelect}
          disabled={disabled}
          checkIcon={checkIcon}
          activeCountLabel={activeCountLabel}
          chipSize={chipSize}
          chipRadius={chipRadius}
          chipProps={chipProps}
          optionButtonProps={optionButtonProps}
          maxHeight={optionsMaxHeight}
          scrollBarProps={scrollBarProps}
          searchProps={searchProps}
          accentColor={accentColor}
          titleColor={titleColor}
          countBgColor={countBgColor}
          countTextColor={countTextColor}
          countBorderColor={countBorderColor}
          optionBgColor={optionBgColor}
          optionTextColor={optionTextColor}
          optionBorderColor={optionBorderColor}
          optionIconColor={optionIconColor}
          optionHoverBgColor={optionHoverBgColor}
          optionHoverBorderColor={optionHoverBorderColor}
          optionHoverTextColor={optionHoverTextColor}
          optionActiveColor={optionActiveColor}
          optionActiveBgColor={optionActiveBgColor}
          optionActiveTextColor={optionActiveTextColor}
          optionActiveBorderColor={optionActiveBorderColor}
          optionActiveIconColor={optionActiveIconColor}
          tooltipBgColor={tooltipBgColor}
          tooltipTextColor={tooltipTextColor}
          style={schemaContainerStyle}
        />
      ) : (
        item?.subItems && (
          <ScrollBar
            vertical
            horizontal={false}
            maxHeight={optionsMaxHeight}
            {...scrollBarProps}
          >
            {item.subItems.map((subIt) => {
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
            })}
          </ScrollBar>
        )
      )}
      {footer && (
        typeof footer === 'function' ? footer({ handleClose, selectedValues: activeSelection, activeCount }) : footer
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
          trigger({
            open,
            handleClick,
            handleClose,
            menuId,
            buttonId,
            selectedValues: activeSelection,
            activeCount,
          })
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
