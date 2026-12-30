import React from 'react';
import Checks from '../../../../../Checks/index';
import Text from '../../../../../Text/index';
import ColumnFilterPopover from '../../../ColumnFilterPopover/index';
import ActiveFiltersBar from '../../../ActiveFiltersBar/index';
import { InboxTooltip } from '../InboxTooltip/index';
import { getInboxColumnLayoutStyle, resolveInboxTooltipText } from '../../utils';
import styles from './index.module.css';

export const InboxActiveFiltersSlot = ({
  activeFilterChips = [],
  onRemoveFilterChip,
  onClearAllFilters,
  filterProps = {},
  colors,
}) => {
  if (!activeFilterChips || activeFilterChips.length === 0) return null;
  return (
    <div className={styles.activeFiltersSlot}>
      <ActiveFiltersBar
        chips={activeFilterChips}
        onRemoveChip={onRemoveFilterChip}
        onClearAll={onClearAllFilters}
        clearLabel={filterProps.clearFiltersLabel}
        clearIcon={filterProps.clearFiltersIcon}
        chipIcon={filterProps.filterChipIcon ?? filterProps.filterIcon}
        showChipIcon={filterProps.showFilterChipIcon}
        chipSize={filterProps.filterChipSize}
        chipVariant={filterProps.filterChipVariant}
        chipBgColor={filterProps.filterChipBgColor ?? colors.accentSoft}
        chipTextColor={filterProps.filterChipTextColor ?? colors.accentText}
        chipIconColor={filterProps.filterChipIconColor ?? colors.accentText}
        chipBorderColor={filterProps.filterChipBorderColor ?? colors.accentBorder}
        chipDeleteIcon={filterProps.filterChipDeleteIcon}
        chipDeleteIconColor={filterProps.filterChipDeleteIconColor ?? colors.accentText}
        clearColor={filterProps.clearFiltersColor ?? colors.accentText}
        clearHoverBgColor={colors.hoverBg}
        chipProps={filterProps.filterChipProps}
        clearButtonProps={filterProps.clearFiltersButtonProps}
      />
    </div>
  );
};

const InboxColumnHeader = ({
  showMasterCheck = true,
  showIndeterminate = false,
  selectionState,
  onMasterToggle,
  loading,
  rowsCount,
  showStar,
  showImportant,
  displayColumns = [],
  showActionsColumn,
  columnLabels,
  columnFilters = {},
  activeFilterChips = [],
  renderActiveFilters = true,
  sticky = false,
  onRemoveFilterChip,
  onClearAllFilters,
  filterDefaults,
  filterProps = {},
  labels,
  tooltips,
  showTooltips,
  tooltipPosition,
  tooltipDelay,
  tooltipProps,
  colors,
  checkProps,
}) => {
  const leadingWidthClass =
    showStar && showImportant
      ? styles.colLeadingBoth
      : showStar || showImportant
        ? styles.colLeadingStar
        : styles.colLeadingOnlyCheck;

  const getBuiltinColClass = (entry) => {
    if (entry.builtinKind === 'sender') return styles.colSender;
    if (entry.builtinKind === 'subject') return styles.colSubject;
    if (entry.builtinKind === 'tags') return styles.colTags;
    if (entry.builtinKind === 'attachments') return styles.colAttachments;
    if (entry.builtinKind === 'timestamp') return styles.colTimestamp;
    return '';
  };

  return (
    <>
      {renderActiveFilters && (
        <InboxActiveFiltersSlot
          activeFilterChips={activeFilterChips}
          onRemoveFilterChip={onRemoveFilterChip}
          onClearAllFilters={onClearAllFilters}
          filterProps={filterProps}
          colors={colors}
        />
      )}

      <div className={`${styles.headerRow} ${sticky ? styles.headerRowSticky : ''}`.trim()} role="row">
        <div className={`${styles.colLeading} ${leadingWidthClass}`}>
          {showMasterCheck && (
            <InboxTooltip
              enabled={showTooltips}
              position={tooltipPosition}
              delay={tooltipDelay}
              colors={colors}
              tooltipProps={tooltipProps}
              text={resolveInboxTooltipText(
                selectionState.allSelected ? tooltips.selectNone : tooltips.selectAll,
                selectionState.allSelected ? labels.selectNone : labels.selectAll
              )}
            >
              <Checks
                iconOnly
                size="small"
                checked={selectionState.allSelected}
                indeterminate={showIndeterminate && selectionState.someSelected}
                onChange={onMasterToggle}
                disabled={loading || rowsCount === 0}
                checkColor={colors.accent}
                uncheckedColor={colors.mutedText}
                ariaLabel={
                  selectionState.allSelected ? labels.selectNone : labels.selectAll
                }
                {...checkProps}
              />
            </InboxTooltip>
          )}
        </div>

        {displayColumns.map((entry) => {
          const filter = entry.col?.filter ?? columnFilters?.[entry.key];
          const builtinClass = getBuiltinColClass(entry);
          const inlineStyle = builtinClass && !entry.col?.width && !entry.col?.align
            ? undefined
            : getInboxColumnLayoutStyle(entry);

          return (
            <div
              key={entry.key}
              className={`${styles.colCell} ${builtinClass}`.trim()}
              style={inlineStyle}
            >
              <Text variant="inherit" noWrap truncate className={styles.colLabel}>
                {entry.label}
              </Text>
              {filter && (
                <ColumnFilterPopover
                  columnLabel={entry.label}
                  filter={filter}
                  tableDefaults={filterDefaults}
                  filterIcon={filterProps.filterIcon}
                  filterIconColor={filterProps.filterIconColor ?? colors.mutedText}
                  filterActiveColor={filterProps.filterActiveColor ?? colors.accent}
                  showFilterCount={filterProps.showFilterCount}
                  showFilterSelectAll={filterProps.showFilterSelectAll}
                  filterCountBgColor={filterProps.filterCountBgColor ?? colors.accent}
                  filterCountTextColor={filterProps.filterCountTextColor}
                  filterSearchable={filterProps.filterSearchable}
                  filterCloseOnSelect={filterProps.filterCloseOnSelect}
                  popoverBgColor={filterProps.filterPopoverBgColor ?? colors.surface}
                  popoverBorderColor={filterProps.filterPopoverBorderColor ?? colors.border}
                  popoverTextColor={filterProps.filterPopoverTextColor ?? colors.text}
                  popoverMutedColor={filterProps.filterPopoverMutedColor ?? colors.mutedText}
                  popoverFooterBgColor={filterProps.filterPopoverFooterBgColor}
                  popoverFooterBorderColor={filterProps.filterPopoverFooterBorderColor}
                  optionHoverBgColor={filterProps.filterOptionHoverBgColor ?? colors.hoverBg}
                  optionSelectedBgColor={filterProps.filterOptionSelectedBgColor}
                  optionSelectedTextColor={filterProps.filterOptionSelectedTextColor}
                  checkBgColor={filterProps.filterCheckBgColor}
                  selectAllColor={filterProps.filterSelectAllColor ?? colors.accent}
                  clearColor={filterProps.filterClearColumnColor ?? filterProps.clearFiltersColor}
                  clearColumnLabel={filterProps.clearColumnFilterLabel}
                  selectAllLabel={filterProps.selectAllFilterLabel}
                  searchPlaceholder={filterProps.filterSearchPlaceholder}
                  emptyOptionsLabel={filterProps.filterEmptyOptionsLabel}
                  popoverMaxHeight={filterProps.filterPopoverMaxHeight}
                  popoverZIndex={filterProps.filterPopoverZIndex}
                  popoverOffsetTop={10}
                  buttonClassName={styles.filterBtn}
                  buttonProps={filterProps.filterButtonProps}
                  popoverProps={filterProps.filterPopoverProps}
                  scrollBarProps={filterProps.filterScrollBarProps}
                  checkProps={filterProps.filterCheckProps}
                  optionButtonProps={filterProps.filterOptionButtonProps}
                  searchInputProps={filterProps.filterSearchInputProps}
                  selectAllButtonProps={filterProps.filterSelectAllButtonProps}
                  clearButtonProps={filterProps.filterClearColumnButtonProps}
                />
              )}
            </div>
          );
        })}

        {showActionsColumn && (
          <div className={`${styles.colCell} ${styles.colActions}`}>
            <Text variant="inherit" noWrap className={styles.colLabel}>
              {columnLabels.actions}
            </Text>
          </div>
        )}
      </div>
    </>
  );
};

export default InboxColumnHeader;
