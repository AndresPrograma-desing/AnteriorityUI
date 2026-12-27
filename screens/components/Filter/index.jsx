import React, { useEffect, useMemo, useState } from 'react';
import { Eraser, Filter as FilterIcon, Search as SearchIcon, Trash2, X } from 'lucide-react';
import Button from '../Button/index';
import Chip from '../Chip/index';
import DrawPanel from '../DrawPanel/index';
import ModalTooltip from '../ModalTooltip/ModalTooltip';
import RenderJsonSchema from '../RenderJsonSchema/index';
import ScrollBar from '../ScrollBar/index';
import Text from '../Text/index';
import Search from '../Material-UI/Components/Search/index';
import { buildEmptySchemaValues } from '../RenderJsonSchema/utils';
import {
  DEFAULT_FILTER_LABELS,
  DEFAULT_FILTER_WIDTH,
  FILTER_CLEAR_POSITIONS,
} from './constants';
import {
  formatActiveFiltersLabel,
  normalizeFilterValues,
  resolveActiveFiltersCount,
  resolveFilterTheme,
} from './utils';
import styles from './index.module.css';

const Filter = ({
  children,
  schema,
  values,
  formData,
  defaultValues,
  onChange,
  onClear,
  onApply,
  onCancel,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  searchTerm = '',
  showSearch,
  onSearchChange,
  searchPlaceholder = DEFAULT_FILTER_LABELS.searchPlaceholder,
  searchFieldKey,
  applyOnSearchChange = true,
  showBarClear,
  clearPosition = FILTER_CLEAR_POSITIONS.HEADER,
  showActiveChip = true,
  width = DEFAULT_FILTER_WIDTH,
  title = DEFAULT_FILTER_LABELS.title,
  filterButtonLabel = DEFAULT_FILTER_LABELS.filterButton,
  barClearLabel = DEFAULT_FILTER_LABELS.barClearButton,
  clearLabel = DEFAULT_FILTER_LABELS.clearButton,
  cancelLabel = DEFAULT_FILTER_LABELS.cancelButton,
  applyLabel = DEFAULT_FILTER_LABELS.applyButton,
  activeCountLabel,
  badgeTooltip = DEFAULT_FILTER_LABELS.badgeTooltip,
  activeFiltersCount,
  badgeColor,
  bgColor,
  barBgColor,
  barBorderColor,
  textColor,
  mutedTextColor,
  borderColor,
  accentColor,
  badgeBgColor,
  badgeTextColor,
  activeChipBgColor,
  activeChipTextColor,
  activeChipBorderColor,
  activeDotColor,
  filterButtonColor,
  filterButtonTextColor,
  applyButtonColor,
  applyButtonTextColor,
  cancelButtonBgColor,
  cancelButtonTextColor,
  cancelButtonBorderColor,
  clearButtonTextColor,
  closeButtonBgColor,
  closeButtonBorderColor,
  closeButtonIconColor,
  inputBgColor,
  inputBorderColor,
  inputTextColor,
  chipBgColor,
  chipTextColor,
  chipBorderColor,
  drawPanelProps = {},
  renderJsonSchemaProps = {},
  scrollBarProps = {},
  filterButtonProps = {},
  searchProps = {},
  clearButtonProps = {},
  cancelButtonProps = {},
  applyButtonProps = {},
  activeChipProps = {},
  badgeChipProps = {},
  className = '',
  style,
}) => {
  const isOpenControlled = open !== undefined;
  const [internalOpen, setInternalOpen] = useState(Boolean(defaultOpen));
  const isOpen = isOpenControlled ? Boolean(open) : internalOpen;

  const externalValues = values !== undefined ? values : formData;
  const isValuesControlled = externalValues !== undefined;

  const [internalCommittedValues, setInternalCommittedValues] = useState(() =>
    normalizeFilterValues(schema, defaultValues)
  );
  const committedValues = useMemo(
    () => (isValuesControlled ? normalizeFilterValues(schema, externalValues) : internalCommittedValues),
    [isValuesControlled, schema, externalValues, internalCommittedValues]
  );

  const [draftValues, setDraftValues] = useState(() => committedValues);

  useEffect(() => {
    if (!isOpen) {
      setDraftValues(committedValues);
    }
  }, [isOpen, committedValues]);

  const setOpenState = (next) => {
    if (!isOpenControlled) setInternalOpen(next);
    onOpenChange?.(next);
  };

  const handleOpen = () => {
    setDraftValues(committedValues);
    setOpenState(true);
  };

  const handleClose = () => {
    setDraftValues(committedValues);
    setOpenState(false);
    onCancel?.();
  };

  const handleDraftChange = (nextValues, meta) => {
    setDraftValues(nextValues);
    onChange?.(nextValues, meta);
  };

  const handleApply = () => {
    if (!isValuesControlled) {
      setInternalCommittedValues(draftValues);
    }
    setOpenState(false);
    if (schema || isValuesControlled || defaultValues !== undefined) {
      onApply?.(draftValues);
    } else {
      onApply?.();
    }
  };

  const handleClear = () => {
    const cleared = schema ? buildEmptySchemaValues(schema) : {};
    setDraftValues(cleared);
    if (!isValuesControlled) {
      setInternalCommittedValues(cleared);
    }
    onChange?.(cleared, { cleared: true });
    if (schema || isValuesControlled || defaultValues !== undefined) {
      onClear?.(cleared);
    } else {
      onClear?.();
    }
  };

  const hasQuickSearch = showSearch ?? Boolean(onSearchChange || searchFieldKey);
  const quickSearchValue = searchFieldKey
    ? String((isOpen ? draftValues : committedValues)?.[searchFieldKey] ?? '')
    : String(searchTerm ?? '');

  const handleQuickSearchChange = (nextTerm) => {
    const clean = typeof nextTerm === 'string' ? nextTerm : '';
    onSearchChange?.(clean);

    if (searchFieldKey) {
      const base = isOpen ? draftValues : committedValues;
      const next = { ...base, [searchFieldKey]: clean };
      setDraftValues(next);
      if (!isValuesControlled) {
        setInternalCommittedValues(next);
      }
      onChange?.(next, { key: searchFieldKey, value: clean, source: 'quickSearch' });
      if (applyOnSearchChange) {
        onApply?.(next);
      }
    }
  };

  const theme = resolveFilterTheme({
    bgColor,
    barBgColor,
    barBorderColor,
    textColor,
    mutedTextColor,
    borderColor,
    accentColor,
    badgeColor,
    badgeBgColor,
    badgeTextColor,
    activeChipBgColor,
    activeChipTextColor,
    activeChipBorderColor,
    activeDotColor,
    filterButtonColor,
    filterButtonTextColor,
    applyButtonColor,
    applyButtonTextColor,
    cancelButtonBgColor,
    cancelButtonTextColor,
    cancelButtonBorderColor,
    clearButtonTextColor,
    closeButtonBgColor,
    closeButtonBorderColor,
    closeButtonIconColor,
  });

  const barCount = resolveActiveFiltersCount({
    activeFiltersCount,
    schema,
    values: committedValues,
  });

  const drawerCount = resolveActiveFiltersCount({
    activeFiltersCount,
    schema,
    values: draftValues,
  });

  const shouldShowBarClear = showBarClear ?? Boolean(onClear && !schema);
  const shouldShowClearInDrawer = Boolean(schema || onClear);

  const barCssVars = {
    ...(theme.barBg ? { '--filter-bar-bg': theme.barBg } : {}),
    ...(theme.barBorder ? { '--filter-bar-border': theme.barBorder } : {}),
  };

  const headerActiveChip = showActiveChip && drawerCount > 0 ? (
    <Chip
      size={Chip.SIZES.SMALL}
      variant={Chip.VARIANTS.SOFT}
      radius="999px"
      icon={
        <span
          className={styles.activeDot}
          style={{ '--filter-active-dot': theme.activeDot }}
          aria-hidden="true"
        />
      }
      label={formatActiveFiltersLabel(drawerCount, activeCountLabel)}
      bgColor={theme.activeChipBg}
      textColor={theme.activeChipText}
      borderColor={theme.activeChipBorder}
      className={styles.activeCountChip}
      {...activeChipProps}
    />
  ) : null;

  const { style: clearBtnStyle, ...restClearButtonProps } = clearButtonProps || {};
  const { style: cancelBtnStyle, ...restCancelButtonProps } = cancelButtonProps || {};
  const { style: applyBtnStyle, ...restApplyButtonProps } = applyButtonProps || {};
  const { style: filterBtnStyle, ...restFilterButtonProps } = filterButtonProps || {};
  const { closeButtonProps: customCloseButtonProps, ...restDrawPanelProps } = drawPanelProps || {};
  const { style: customCloseBtnStyle, ...restCustomCloseBtnProps } = customCloseButtonProps || {};

  const clearButtonNode = shouldShowClearInDrawer ? (
    clearPosition === FILTER_CLEAR_POSITIONS.HEADER ? (
      <Button
        variant={Button.VARIANTS.OUTLINE}
        size={Button.SIZES.SMALL}
        icon={Eraser}
        disabled={disabled}
        onClick={handleClear}
        {...restClearButtonProps}
        style={{
          backgroundColor: theme.cancelBtnBg,
          color: theme.text,
          border: `1px solid ${theme.cancelBtnBorder}`,
          borderColor: theme.cancelBtnBorder,
          borderRadius: '8px',
          fontWeight: 500,
          fontSize: '0.8rem',
          padding: '4px 10px',
          minHeight: '32px',
          '&:hover': {
            borderColor: theme.cancelBtnBorder,
            backgroundColor: 'color-mix(in srgb, currentColor 6%, transparent)',
          },
          ...(clearBtnStyle || {}),
        }}
      >
        <Text variant="inherit" noWrap>
          {clearLabel}
        </Text>
      </Button>
    ) : (
      <Button
        variant={Button.VARIANTS.GHOST}
        color="transparent"
        size={Button.SIZES.SMALL}
        icon={Eraser}
        disabled={disabled}
        onClick={handleClear}
        {...restClearButtonProps}
        style={{
          color: theme.clearBtnText,
          fontWeight: 500,
          padding: '6px 10px',
          ...(clearBtnStyle || {}),
        }}
      >
        <Text variant="inherit" noWrap>
          {clearLabel}
        </Text>
      </Button>
    )
  ) : null;

  const drawerHeaderActions =
    clearPosition === FILTER_CLEAR_POSITIONS.HEADER ? clearButtonNode : null;

  const drawerFooter = (
    <div className={styles.drawerFooter}>
      {clearPosition === FILTER_CLEAR_POSITIONS.FOOTER && clearButtonNode}

      <div className={styles.drawerFooterRight}>
        <Button
          variant={Button.VARIANTS.OUTLINE}
          size={Button.SIZES.MEDIUM}
          disabled={disabled}
          onClick={handleClose}
          {...restCancelButtonProps}
          style={{
            backgroundColor: theme.cancelBtnBg,
            color: theme.cancelBtnText,
            borderColor: theme.cancelBtnBorder,
            fontWeight: 500,
            padding: '6px 16px',
            '&:hover': {
              borderColor: theme.cancelBtnBorder,
              backgroundColor: 'color-mix(in srgb, currentColor 6%, transparent)',
            },
            ...(cancelBtnStyle || {}),
          }}
        >
          <Text variant="inherit" noWrap>
            {cancelLabel}
          </Text>
        </Button>

        <Button
          variant={Button.VARIANTS.PRIMARY}
          size={Button.SIZES.MEDIUM}
          color={theme.applyBtnBg}
          disabled={disabled}
          onClick={handleApply}
          {...restApplyButtonProps}
          style={{
            color: theme.applyBtnText,
            fontWeight: 600,
            padding: '6px 16px',
            ...(applyBtnStyle || {}),
          }}
        >
          <Text variant="inherit" noWrap>
            {applyLabel}
          </Text>
        </Button>
      </div>
    </div>
  );

  return (
    <div
      className={`${styles.filterWrapper} ${className}`.trim()}
      style={{ ...barCssVars, ...style }}
    >
      <div className={styles.filterBar}>
        <div className={styles.actions}>
          <div className={styles.filterButtonWrapper}>
            <Button
              onClick={handleOpen}
              variant={Button.VARIANTS.PRIMARY}
              color={theme.filterBtnBg}
              icon={FilterIcon}
              disabled={disabled}
              {...restFilterButtonProps}
              style={{
                color: theme.filterBtnText,
                ...(filterBtnStyle || {}),
              }}
            >
              <Text variant="inherit" noWrap>
                {filterButtonLabel}
              </Text>
            </Button>

            {barCount > 0 && (
              <div className={styles.badgeWrapper}>
                <ModalTooltip text={badgeTooltip} position="top">
                  <Chip
                    size={Chip.SIZES.SMALL}
                    variant={Chip.VARIANTS.FILLED}
                    radius="999px"
                    label={String(barCount)}
                    bgColor={theme.badgeBg}
                    textColor={theme.badgeText}
                    borderColor={theme.badgeBg}
                    className={styles.badgeChip}
                    {...badgeChipProps}
                  />
                </ModalTooltip>
              </div>
            )}
          </div>

          {hasQuickSearch && (
            <div className={styles.barSearchWrapper}>
              <Search
                freeSolo
                showSearchIcon
                label=""
                size="small"
                borderRadius="8px"
                placeholder={searchPlaceholder}
                value={quickSearchValue}
                onChange={handleQuickSearchChange}
                disabled={disabled}
                bgColor={inputBgColor ?? bgColor}
                textColor={inputTextColor ?? textColor}
                borderColor={inputBorderColor ?? borderColor}
                iconColor={mutedTextColor}
                {...searchProps}
              />
            </div>
          )}

          {shouldShowBarClear && (
            <Button
              onClick={handleClear}
              variant={Button.VARIANTS.OUTLINE}
              icon={Trash2}
              disabled={disabled}
              style={{
                backgroundColor: 'transparent',
                color: theme.clearBtnText,
                borderColor: theme.border,
              }}
            >
              <Text variant="inherit" noWrap>
                {barClearLabel}
              </Text>
            </Button>
          )}
        </div>

        {!hasQuickSearch && searchTerm !== undefined && searchTerm !== null && searchTerm !== '' && (
          <Chip
            size={Chip.SIZES.SMALL}
            variant={Chip.VARIANTS.SOFT}
            radius="999px"
            icon={SearchIcon}
            label={`${DEFAULT_FILTER_LABELS.searchIndicatorPrefix} ${searchTerm}`}
            bgColor={theme.activeChipBg}
            textColor={theme.activeChipText}
            borderColor={theme.activeChipBorder}
          />
        )}
      </div>

      <DrawPanel
        isOpen={isOpen}
        onClose={handleClose}
        title={title}
        headerExtra={headerActiveChip}
        headerActions={drawerHeaderActions}
        closeIcon={X}
        closeIconSize={18}
        footer={drawerFooter}
        width={width}
        panelColor={theme.panelBg}
        textColor={theme.text}
        mutedTextColor={theme.muted}
        borderColor={theme.border}
        hasUnsavedChanges={false}
        {...restDrawPanelProps}
        closeButtonProps={{
          circle: false,
          variant: Button.VARIANTS.GHOST,
          color: Button.COLORS.TRANSPARENT,
          ...restCustomCloseBtnProps,
          style: {
            minWidth: 32,
            width: 32,
            height: 32,
            padding: 0,
            borderRadius: '8px',
            color: theme.closeBtnIcon,
            ...(customCloseBtnStyle || {}),
          },
        }}
      >
        <div className={styles.filterContent}>
          <ScrollBar
            vertical
            horizontal={false}
            className={styles.scrollArea}
            {...scrollBarProps}
          >
            <div className={styles.fields}>
              {schema && (
                <RenderJsonSchema
                  schema={schema}
                  formData={draftValues}
                  editable
                  disabled={disabled}
                  onChange={handleDraftChange}
                  showTitle={false}
                  bordered={false}
                  bgColor={theme.panelBg}
                  textColor={theme.text}
                  labelColor={theme.text}
                  mutedTextColor={theme.muted}
                  borderColor={theme.border}
                  accentColor={theme.accent}
                  inputBgColor={inputBgColor ?? theme.panelBg}
                  inputBorderColor={inputBorderColor ?? theme.border}
                  inputTextColor={inputTextColor ?? theme.text}
                  chipBgColor={chipBgColor}
                  chipTextColor={chipTextColor}
                  chipBorderColor={chipBorderColor}
                  {...renderJsonSchemaProps}
                />
              )}
              {children}
            </div>
          </ScrollBar>
        </div>
      </DrawPanel>
    </div>
  );
};

export default Filter;
