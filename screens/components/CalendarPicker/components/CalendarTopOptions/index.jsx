import React, { useEffect, useState } from 'react';
import { ListFilter } from 'lucide-react';
import Button from '../../../Button/index';
import Text from '../../../Text/index';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import {
  SchemaOptionsList,
  SchemaOptionIcon,
} from '../../../Material-UI/Components/MenuPopover/components/index';
import { SCHEMA_OPTION_LAYOUTS } from '../../../Material-UI/Components/MenuPopover/constants';
import {
  TOP_OPTIONS_DISPLAY_MODES,
  DEFAULT_TOP_OPTIONS_TRIGGER_ICON_SIZE,
  DEFAULT_TOP_OPTIONS_POPOVER_WIDTH,
  DEFAULT_TOP_OPTIONS_POPOVER_MAX_WIDTH,
  DEFAULT_TOP_OPTIONS_POPOVER_MAX_HEIGHT,
  DEFAULT_TOP_OPTIONS_POPOVER_RADIUS,
  DEFAULT_TOP_OPTIONS_POPOVER_OFFSET,
  DEFAULT_TOP_OPTIONS_POPOVER_Z_OFFSET,
  DEFAULT_TOP_OPTIONS_ANCHOR_ORIGIN,
  DEFAULT_TOP_OPTIONS_TRANSFORM_ORIGIN,
  TOP_OPTIONS_POPOVER_DATA_ATTR,
} from './constants';
import {
  buildTopOptionsPortalVars,
  buildTopOptionsTriggerVars,
} from './utils';
import styles from './index.module.css';

// Wrapper liviano que delega el renderizado del JSON schema a `MenuPopover` (en modo
// `'popover'`, con botón `Filtros` + flecha lateral) o a `SchemaOptionsList` (en modo `'inline'`).
const CalendarTopOptions = ({
  schema,
  selectedValues,
  selectedIds,
  onSelectionChange,
  onOptionAction,
  onInlineSelectOption,
  actionContext,
  disabled = false,
  parentOpen = true,
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  triggerIcon,
  countLabel,
  checkIcon,
  chipSize,
  chipRadius,
  chipProps,
  triggerProps,
  popoverProps,
  popoverWidth,
  popoverMaxHeight = DEFAULT_TOP_OPTIONS_POPOVER_MAX_HEIGHT,
  popoverZIndex,
  searchProps,
  bgColor,
  textColor,
  borderColor,
  mutedColor,
  mutedBgColor,
  hoverColor,
  accentColor,
  selectedColor,
  topOptionsTitleColor,
  topOptionsBgColor,
  topOptionsDividerColor,
  topOptionsPopoverBgColor,
  topOptionsPopoverTextColor,
  topOptionsPopoverBorderColor,
  topOptionsTriggerBgColor,
  topOptionsTriggerTextColor,
  topOptionsTriggerBorderColor,
  topOptionsTriggerHoverBgColor,
  topOptionsTriggerIconColor,
  topOptionsBadgeBgColor,
  topOptionsBadgeTextColor,
  topOptionsCountBgColor,
  topOptionsCountTextColor,
  topOptionsCountBorderColor,
  topOptionBgColor,
  topOptionTextColor,
  topOptionBorderColor,
  topOptionIconColor,
  topOptionHoverBgColor,
  topOptionHoverBorderColor,
  topOptionHoverTextColor,
  topOptionActiveColor,
  topOptionActiveBgColor,
  topOptionActiveTextColor,
  topOptionActiveBorderColor,
  topOptionActiveIconColor,
  tooltipBgColor,
  tooltipTextColor,
  scrollBarProps,
  className = '',
  style,
}) => {
  const isOpenControlled = openProp !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);

  // Espera al montaje del ancla antes de abrir con `defaultOpen` para evitar que
  // el Menu de MUI se posicione antes de que el botón disparador exista en el DOM.
  useEffect(() => {
    if (isOpenControlled || !defaultOpen || !parentOpen) return undefined;
    const raf = requestAnimationFrame(() => setUncontrolledOpen(true));
    return () => cancelAnimationFrame(raf);
  }, [isOpenControlled, defaultOpen, parentOpen]);

  // Al cerrarse el calendario padre, cerramos también el popover lateral no controlado.
  useEffect(() => {
    if (!parentOpen && !isOpenControlled) {
      setUncontrolledOpen(false);
    }
  }, [parentOpen, isOpenControlled]);

  if (!schema || !Array.isArray(schema.options) || schema.options.length === 0) {
    return null;
  }

  const isPopoverMode = schema.displayMode !== TOP_OPTIONS_DISPLAY_MODES.INLINE;
  const isMenuOpen = isOpenControlled ? Boolean(openProp) : uncontrolledOpen;
  const setMenuOpen = (next) => {
    if (!isOpenControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  if (!isPopoverMode) {
    return (
      <SchemaOptionsList
        schema={schema}
        selectedIds={selectedIds}
        onSelectOption={onInlineSelectOption}
        layout={SCHEMA_OPTION_LAYOUTS.INLINE}
        disabled={disabled}
        checkIcon={checkIcon}
        chipSize={chipSize}
        chipRadius={chipRadius}
        chipProps={chipProps}
        accentColor={accentColor || selectedColor}
        titleColor={topOptionsTitleColor}
        sectionBgColor={topOptionsBgColor}
        dividerColor={topOptionsDividerColor}
        optionBgColor={topOptionBgColor}
        optionTextColor={topOptionTextColor}
        optionBorderColor={topOptionBorderColor}
        optionIconColor={topOptionIconColor}
        optionHoverBgColor={topOptionHoverBgColor}
        optionHoverBorderColor={topOptionHoverBorderColor}
        optionHoverTextColor={topOptionHoverTextColor}
        optionActiveColor={topOptionActiveColor}
        optionActiveBgColor={topOptionActiveBgColor}
        optionActiveTextColor={topOptionActiveTextColor}
        optionActiveBorderColor={topOptionActiveBorderColor}
        optionActiveIconColor={topOptionActiveIconColor}
        tooltipBgColor={tooltipBgColor}
        tooltipTextColor={tooltipTextColor}
        className={className}
        style={style}
      />
    );
  }

  const triggerVars = buildTopOptionsTriggerVars({
    topOptionsTriggerBgColor,
    topOptionsTriggerTextColor,
    topOptionsTriggerBorderColor,
    topOptionsTriggerHoverBgColor,
    topOptionsTriggerIconColor,
    topOptionsBadgeBgColor,
    topOptionsBadgeTextColor,
    style,
  });

  const portalVars = buildTopOptionsPortalVars({
    bgColor,
    textColor,
    borderColor,
    mutedColor,
    mutedBgColor,
    hoverColor,
    accentColor,
  });

  const resolvedPopoverBg = topOptionsPopoverBgColor || topOptionsBgColor || bgColor || '#ffffff';
  const resolvedPopoverText = topOptionsPopoverTextColor || textColor || '#1e293b';
  const resolvedPopoverBorder = topOptionsPopoverBorderColor || borderColor || '#e2e8f0';
  const resolvedPopoverZIndex =
    popoverZIndex !== undefined ? popoverZIndex + DEFAULT_TOP_OPTIONS_POPOVER_Z_OFFSET : undefined;

  const {
    className: triggerPassthroughClass = '',
    style: triggerPassthroughStyle,
    onClick: triggerPassthroughOnClick,
    ...restTriggerProps
  } = triggerProps || {};

  const {
    menuProps: userMenuProps = {},
    ...restPopoverProps
  } = popoverProps || {};

  const hasExplicitPopoverWidth = popoverWidth !== undefined;
  const resolvedMinWidth = hasExplicitPopoverWidth ? popoverWidth : DEFAULT_TOP_OPTIONS_POPOVER_WIDTH;

  const mergedMenuProps = {
    ...userMenuProps,
    slotProps: {
      ...(userMenuProps.slotProps || {}),
      root: {
        ...(userMenuProps.slotProps?.root || {}),
        [TOP_OPTIONS_POPOVER_DATA_ATTR]: 'true',
      },
      paper: {
        ...(userMenuProps.slotProps?.paper || {}),
        style: {
          ...(hasExplicitPopoverWidth
            ? {
                width: typeof popoverWidth === 'number' ? `${popoverWidth}px` : popoverWidth,
                maxWidth: 'calc(100vw - 24px)',
              }
            : {
                width: 'max-content',
                maxWidth: DEFAULT_TOP_OPTIONS_POPOVER_MAX_WIDTH,
              }),
          ...(userMenuProps.slotProps?.paper?.style || {}),
        },
      },
    },
  };

  return (
    <div className={`${styles.triggerWrap} ${className}`.trim()} style={triggerVars}>
      <MenuPopover
        open={isMenuOpen}
        onOpenChange={setMenuOpen}
        showArrow
        disableAutoFocus
        anchorOrigin={DEFAULT_TOP_OPTIONS_ANCHOR_ORIGIN}
        transformOrigin={DEFAULT_TOP_OPTIONS_TRANSFORM_ORIGIN}
        offset={DEFAULT_TOP_OPTIONS_POPOVER_OFFSET}
        bgColor={resolvedPopoverBg}
        textColor={resolvedPopoverText}
        borderColor={resolvedPopoverBorder}
        borderRadius={DEFAULT_TOP_OPTIONS_POPOVER_RADIUS}
        minWidth={resolvedMinWidth}
        zIndex={resolvedPopoverZIndex}
        schema={schema}
        selectedValues={selectedValues}
        onSelectionChange={onSelectionChange}
        onOptionAction={onOptionAction}
        schemaActionContext={actionContext}
        disabled={disabled}
        checkIcon={checkIcon}
        activeCountLabel={countLabel}
        optionsMaxHeight={popoverMaxHeight}
        chipSize={chipSize}
        chipRadius={chipRadius}
        chipProps={chipProps}
        scrollBarProps={scrollBarProps}
        searchProps={searchProps}
        schemaContainerStyle={portalVars}
        accentColor={accentColor || selectedColor}
        titleColor={topOptionsTitleColor}
        countBgColor={topOptionsCountBgColor || mutedBgColor}
        countTextColor={topOptionsCountTextColor || mutedColor}
        countBorderColor={topOptionsCountBorderColor}
        optionBgColor={topOptionBgColor}
        optionTextColor={topOptionTextColor}
        optionBorderColor={topOptionBorderColor}
        optionIconColor={topOptionIconColor}
        optionHoverBgColor={topOptionHoverBgColor}
        optionHoverBorderColor={topOptionHoverBorderColor}
        optionHoverTextColor={topOptionHoverTextColor}
        optionActiveColor={topOptionActiveColor}
        optionActiveBgColor={topOptionActiveBgColor}
        optionActiveTextColor={topOptionActiveTextColor}
        optionActiveBorderColor={topOptionActiveBorderColor}
        optionActiveIconColor={topOptionActiveIconColor}
        tooltipBgColor={tooltipBgColor}
        tooltipTextColor={tooltipTextColor}
        {...restPopoverProps}
        menuProps={mergedMenuProps}
        trigger={({ open, handleClick, menuId, buttonId, activeCount }) => (
          <Button
            id={buttonId}
            variant={Button.VARIANTS.GHOST}
            size={Button.SIZES.SMALL}
            color="transparent"
            disabled={disabled}
            aria-controls={open ? menuId : undefined}
            aria-haspopup="true"
            aria-expanded={open ? 'true' : undefined}
            {...restTriggerProps}
            className={[
              styles.triggerButton,
              open ? styles.triggerButtonOpen : '',
              triggerPassthroughClass,
            ]
              .filter(Boolean)
              .join(' ')}
            style={triggerPassthroughStyle}
            onClick={(event) => {
              event.stopPropagation();
              triggerPassthroughOnClick?.(event);
              if (!event.defaultPrevented && !disabled) {
                handleClick();
              }
            }}
          >
            <span className={styles.triggerContent}>
              <span className={styles.triggerIcon} aria-hidden="true">
                {triggerIcon !== undefined ? (
                  <SchemaOptionIcon icon={triggerIcon} size={DEFAULT_TOP_OPTIONS_TRIGGER_ICON_SIZE} />
                ) : (
                  <ListFilter size={DEFAULT_TOP_OPTIONS_TRIGGER_ICON_SIZE} />
                )}
              </span>
              <Text variant="inherit" noWrap>{schema.triggerLabel}</Text>
              {activeCount > 0 && (
                <Text variant="inherit" className={styles.triggerBadge}>{activeCount}</Text>
              )}
            </span>
          </Button>
        )}
      />
    </div>
  );
};

export default CalendarTopOptions;
