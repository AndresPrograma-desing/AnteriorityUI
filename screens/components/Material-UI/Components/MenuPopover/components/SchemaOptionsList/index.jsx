import React, { useMemo, useState } from 'react';
import Chip from '../../../../../Chip/index';
import OptionButton, { OptionButtonIcon } from '../../../../../OptionButton/index';
import ScrollBar from '../../../../../ScrollBar/index';
import Text from '../../../../../Text/index';
import Search from '../../../Search/index';
import {
  SCHEMA_OPTION_SELECTION_MODES,
  SCHEMA_OPTION_LAYOUTS,
  SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS,
  DEFAULT_SCHEMA_LAYOUT,
  DEFAULT_SCHEMA_CHIP_SIZE,
  DEFAULT_SCHEMA_INLINE_CHIP_SIZE,
  DEFAULT_SCHEMA_CHIP_RADIUS,
  DEFAULT_SCHEMA_INLINE_CHIP_RADIUS,
  DEFAULT_SCHEMA_MAX_HEIGHT,
  DEFAULT_SCHEMA_SCROLL_RESERVE_THRESHOLD,
} from './constants';
import {
  formatSchemaActiveCount,
  shouldShowSchemaSearch,
  filterSchemaOptions,
  buildSchemaListCssVars,
} from './utils';
import styles from './index.module.css';

export { OptionButtonIcon as SchemaOptionIcon };

const SchemaOptionsList = ({
  schema,
  selectedIds,
  onSelectOption,
  layout = DEFAULT_SCHEMA_LAYOUT,
  disabled = false,
  checkIcon,
  activeCountLabel,
  chipSize,
  chipRadius,
  chipProps,
  optionButtonProps,
  maxHeight = DEFAULT_SCHEMA_MAX_HEIGHT,
  scrollBarProps,
  searchProps,
  accentColor,
  titleColor,
  sectionBgColor,
  dividerColor,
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
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const allOptions = schema?.options || [];
  const showSearch = shouldShowSchemaSearch(schema?.searchable, allOptions.length);
  const visibleOptions = useMemo(
    () => (showSearch ? filterSchemaOptions(allOptions, searchQuery) : allOptions),
    [showSearch, allOptions, searchQuery]
  );

  if (!schema || !Array.isArray(schema.options) || schema.options.length === 0) {
    return null;
  }

  const {
    title,
    selectionMode,
    showCheckIcon,
    showCount,
    divider,
    searchPlaceholder,
    emptySearchText,
    columns,
    options,
  } = schema;

  const isVertical = layout !== SCHEMA_OPTION_LAYOUTS.INLINE;
  const isSelectable =
    selectionMode === SCHEMA_OPTION_SELECTION_MODES.MULTIPLE ||
    selectionMode === SCHEMA_OPTION_SELECTION_MODES.SINGLE;

  const activeCount = isSelectable
    ? options.filter((opt) => selectedIds.has(opt.id)).length
    : 0;

  const resolvedSize =
    chipSize ?? (isVertical ? DEFAULT_SCHEMA_CHIP_SIZE : DEFAULT_SCHEMA_INLINE_CHIP_SIZE);
  const resolvedRadius =
    chipRadius ?? (isVertical ? DEFAULT_SCHEMA_CHIP_RADIUS : DEFAULT_SCHEMA_INLINE_CHIP_RADIUS);

  const cssVars = buildSchemaListCssVars({
    titleColor,
    sectionBgColor,
    dividerColor,
    optionBgColor,
    optionTextColor,
    optionBorderColor,
    optionIconColor,
    optionHoverBgColor,
    optionHoverBorderColor,
    optionHoverTextColor,
    style,
  });

  const renderedOptions = visibleOptions.map((option) => {
    const isSelected = isSelectable && selectedIds.has(option.id);
    const isOptionDisabled = disabled || option.disabled;
    const shouldShowCheck =
      isSelectable &&
      (option.showCheckIcon !== undefined ? Boolean(option.showCheckIcon) : Boolean(showCheckIcon));
    const isActionColored = !isSelectable && Boolean(option.color);

    const mergedPassthrough = {
      ...(chipProps || {}),
      ...(optionButtonProps || {}),
      ...(option.chipProps || {}),
      ...(option.buttonProps || {}),
    };

    const {
      onClick: passthroughOnClick,
      style: passthroughStyle,
      ...restPassthrough
    } = mergedPassthrough;

    return (
      <OptionButton
        key={option.id}
        label={option.label}
        icon={option.icon}
        showIcon={option.showIcon}
        endIcon={option.endIcon}
        selected={isSelected}
        showCheckIcon={shouldShowCheck}
        checkIcon={checkIcon}
        alwaysColored={option.alwaysColored || isActionColored}
        size={option.size || resolvedSize}
        radius={option.radius ?? resolvedRadius}
        fullWidth={isVertical}
        align={isVertical ? OptionButton.ALIGNS.LEFT : OptionButton.ALIGNS.CENTER}
        disabled={isOptionDisabled}
        ariaLabel={option.ariaLabel}
        aria-pressed={isSelectable ? isSelected : undefined}
        data-option-id={option.id}
        tooltip={option.tooltip}
        tooltipBgColor={tooltipBgColor}
        tooltipTextColor={tooltipTextColor}
        color={option.color}
        accentColor={optionActiveColor || accentColor}
        bgColor={option.bgColor || optionBgColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.BG}
        textColor={option.textColor || optionTextColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.TEXT}
        iconColor={option.iconColor || optionIconColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.ICON}
        borderColor={option.borderColor || optionBorderColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.BORDER}
        hoverBgColor={option.hoverBgColor || optionHoverBgColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.HOVER_BG}
        hoverBorderColor={option.hoverBorderColor || optionHoverBorderColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.HOVER_BORDER}
        hoverTextColor={option.hoverTextColor || optionHoverTextColor || SCHEMA_OPTION_INACTIVE_VAR_FALLBACKS.HOVER_TEXT}
        activeBgColor={option.activeBgColor || optionActiveBgColor}
        activeTextColor={option.activeTextColor || optionActiveTextColor}
        activeIconColor={option.activeIconColor || optionActiveIconColor}
        activeBorderColor={option.activeBorderColor || optionActiveBorderColor}
        {...restPassthrough}
        style={passthroughStyle}
        onClick={(event) => {
          event.stopPropagation();
          passthroughOnClick?.(event);
          if (!event.defaultPrevented && !isOptionDisabled) {
            onSelectOption?.(option, event);
          }
        }}
      />
    );
  });

  if (!isVertical) {
    return (
      <div
        className={[
          styles.inlineContainer,
          divider ? styles.withDivider : '',
          sectionBgColor ? styles.withSurfaceBg : '',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={cssVars}
        role="group"
        aria-label={title || undefined}
      >
        {title && (
          <Text
            variant="caption"
            truncate
            tooltip
            color={titleColor}
            className={styles.sectionTitle}
          >
            {title}
          </Text>
        )}
        <div className={styles.optionsListInline}>{renderedOptions}</div>
      </div>
    );
  }

  return (
    <div
      className={`${styles.verticalContainer} ${className}`.trim()}
      style={cssVars}
      role="group"
      aria-label={title || undefined}
      onClick={(event) => event.stopPropagation()}
    >
      {(title || (isSelectable && showCount)) && (
        <div className={styles.headerRow}>
          {title && (
            <Text
              variant="caption"
              truncate
              tooltip
              color={titleColor}
              className={styles.sectionTitle}
            >
              {title}
            </Text>
          )}
          {isSelectable && showCount && (
            <Chip
              label={formatSchemaActiveCount(activeCount, activeCountLabel)}
              size={Chip.SIZES.SMALL}
              variant={Chip.VARIANTS.SOFT}
              radius="999px"
              bgColor={countBgColor || 'var(--cp-muted-bg, #f1f5f9)'}
              textColor={countTextColor || 'var(--cp-muted, #64748b)'}
              borderColor={countBorderColor || 'transparent'}
              className={styles.countChip}
            />
          )}
        </div>
      )}

      {showSearch && (
        <div
          className={styles.searchWrap}
          onKeyDown={(event) => {
            if (event.key !== 'Escape') event.stopPropagation();
          }}
        >
          <Search
            freeSolo
            size="small"
            label=""
            placeholder={searchPlaceholder}
            value={searchQuery}
            onChange={(next) => setSearchQuery(typeof next === 'string' ? next : '')}
            bgColor={optionBgColor}
            textColor={optionTextColor}
            borderColor={optionBorderColor}
            iconColor={optionIconColor}
            {...searchProps}
          />
        </div>
      )}

      <ScrollBar
        vertical
        horizontal={false}
        maxHeight={maxHeight}
        reserveTrackSpace={visibleOptions.length > DEFAULT_SCHEMA_SCROLL_RESERVE_THRESHOLD}
        className={styles.scrollArea}
        {...scrollBarProps}
      >
        {visibleOptions.length > 0 ? (
          <div className={columns === 2 ? styles.optionsGridTwoCols : styles.optionsListVertical}>
            {renderedOptions}
          </div>
        ) : (
          <Text
            variant="caption"
            align="center"
            color={titleColor}
            className={styles.emptySearch}
          >
            {emptySearchText}
          </Text>
        )}
      </ScrollBar>
    </div>
  );
};

export default SchemaOptionsList;
