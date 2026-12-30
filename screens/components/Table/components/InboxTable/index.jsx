import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Inbox } from 'lucide-react';
import { THEME_MODES } from '../../../../../common/theme/colors';
import ScrollBar from '../../../ScrollBar/index';
import Text from '../../../Text/index';
import useIsMobileTable from '../../useIsMobileTable';
import useStableTableHeight from '../../useStableTableHeight';
import { DEFAULT_MIN_HEIGHT, DEFAULT_MOBILE_BREAKPOINT, MOBILE_LAYOUT_MODES } from '../../constants';
import ColumnFilterPopover from '../ColumnFilterPopover/index';
import {
  DEFAULT_INBOX_COLUMN_LABELS,
  DEFAULT_INBOX_EMPTY_MESSAGE,
  DEFAULT_INBOX_ICON_SIZE,
  DEFAULT_INBOX_MAX_HEIGHT,
  DEFAULT_INBOX_SKELETON_ROWS,
  DEFAULT_INBOX_TOOLTIP_POSITION,
  DEFAULT_QUICK_SELECT_OPTIONS,
  INBOX_COLUMNS_MODES,
} from './constants';
import {
  collectActiveFilterChips,
  removeSingleFilterValue,
  clearColumnFilterValue,
  resolveFilterBehavior,
} from '../../utils';
import {
  computeInboxSelectionState,
  computeQuickSelectIds,
  extractInboxUiConfig,
  getInboxRowId,
  normalizeInboxRows,
  resolveInboxColumns,
  resolveInboxLabels,
  resolveInboxTheme,
  splitBulkActions,
} from './utils';
import RowContextMenu, { useRowContextMenu } from '../RowContextMenu/index';
import {
  InboxActiveFiltersSlot,
  InboxColumnHeader,
  InboxEmptyState,
  InboxErrorState,
  InboxLoadingState,
  InboxRow,
  InboxSelectionBanner,
  InboxTabs,
  InboxToolbar,
} from './components/index';
import styles from './index.module.css';

/**
 * Variante tipo bandeja de entrada (`variant="inbox"` / `"mail"`) para `Table`.
 * Orquesta `InboxToolbar`, `InboxSelectionBanner`, `InboxTabs` (`SegmentedControl`),
 * `InboxRow` y `InboxStates`, componiendo componentes de AnteriorityUI y paletas
 * centralizadas desde `common/theme/colors.js`.
 */
const InboxTable = ({
  rows,
  data,
  rowKey = 'id',
  keyExtractor,
  rowClassName,
  selectedIds,
  defaultSelectedIds = [],
  onSelectionChange,
  inboxTabs,
  activeTabId,
  defaultActiveTabId,
  onTabChange,
  bulkActions,
  overflowActions,
  showBulkActionsWhenEmpty = false,
  overflowOpen,
  defaultOverflowOpen = false,
  onOverflowOpenChange,
  overflowLoading = false,
  overflowError = false,
  quickSelectLoading = false,
  quickSelectError = false,
  popoverLoadingVariant,
  popoverLoadingSize,
  popoverLoadingText,
  popoverLoadingProps,
  popoverSkeletonProps,
  popoverErrorIcon,
  popoverErrorIconColor,
  popoverErrorText,
  popoverErrorTextColor,
  onPopoverRetry,
  popoverRetryLabel,
  popoverEmptyIcon,
  popoverEmptyIconColor,
  popoverEmptyText,
  popoverEmptyTextColor,
  quickSelectOptions = DEFAULT_QUICK_SELECT_OPTIONS,
  selectionBanner,
  pagination,
  onRowClick,
  onStarToggle,
  onImportantToggle,
  onCellChange,
  onAction,
  linkColor,
  rowContextMenu,
  rowContextMenuLoading,
  rowContextMenuLoadingVariant,
  rowContextMenuLoadingSize,
  rowContextMenuLoadingText,
  rowContextMenuLoadingProps,
  rowContextMenuError,
  rowContextMenuEmpty,
  onRowContextAction,
  rowContextMenuProps,
  showColumnHeader = true,
  columnLabels,
  columnFilters,
  columns: columnsProp,
  uiSchema,
  inboxColumnsMode = INBOX_COLUMNS_MODES.AUTO,
  mobileLayout = MOBILE_LAYOUT_MODES.AUTO,
  mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT,
  showMobileAvatar = true,
  showIndeterminate = false,
  stickyToolbar = true,
  stickyToolbarOffset = 0,
  stickyHeader = true,
  showFilterChips = true,
  filterDefaults,
  filterProps,
  onClearAllFilters,
  formatFilterChipLabel,
  showTagsColumn,
  showAttachments,
  showRowActions,
  footer: inboxFooter,
  showStar,
  showImportant,
  starIcon,
  starActiveIcon,
  starIconSize = DEFAULT_INBOX_ICON_SIZE,
  importantIcon,
  importantActiveIcon,
  importantIconSize = DEFAULT_INBOX_ICON_SIZE,
  quickSelectIcon,
  overflowIcon,
  prevPageIcon,
  nextPageIcon,
  submenuIcon,
  showTooltips,
  tooltips,
  starTooltip,
  starActiveTooltip,
  importantTooltip,
  importantActiveTooltip,
  tooltipPosition = DEFAULT_INBOX_TOOLTIP_POSITION,
  tooltipDelay,
  tooltipBgColor,
  tooltipTextColor,
  tooltipBorderColor,
  theme,
  uiConfig,
  config,
  schema,
  loading = false,
  skeletonRows = DEFAULT_INBOX_SKELETON_ROWS,
  error = null,
  errorStateProps = {},
  onRetry,
  emptyIcon = Inbox,
  emptyMessage,
  maxHeight = DEFAULT_INBOX_MAX_HEIGHT,
  minHeight = DEFAULT_MIN_HEIGHT,
  preserveHeight = true,
  width,
  labels,
  surfaceColor,
  headerColor,
  textColor,
  headingColor,
  mutedTextColor,
  borderColor,
  rowBorderColor,
  hoverColor,
  accentColor,
  selectedBgColor,
  unreadBgColor,
  readBgColor,
  bannerBgColor,
  bannerBorderColor,
  bannerTextColor,
  starColor,
  importantColor,
  dangerColor,
  scrollBarProps,
  menuPopoverProps,
  segmentedControlProps,
  bannerProps,
  skeletonProps,
  checkProps,
  tooltipProps,
  className = '',
  style,
}) => {
  const containerRef = useRef(null);
  const bodyAreaRef = useRef(null);
  const isMobile = useIsMobileTable(mobileLayout, mobileBreakpoint, containerRef);

  const uiCfg = useMemo(
    () => extractInboxUiConfig(uiConfig ?? config, schema),
    [uiConfig, config, schema]
  );

  const resolvedThemeMode = theme ?? uiCfg.theme ?? THEME_MODES.LIGHT;
  const resolvedRows = useMemo(() => normalizeInboxRows(rows, data), [rows, data]);
  const resolvedTabs = inboxTabs ?? uiCfg.tabs ?? [];
  const resolvedBulkActions = bulkActions ?? uiCfg.bulkActions ?? [];
  const resolvedEmptyMessage = emptyMessage ?? uiCfg.emptyMessage ?? DEFAULT_INBOX_EMPTY_MESSAGE;
  const resolvedBodyMinHeight = useStableTableHeight(bodyAreaRef, {
    enabled: preserveHeight,
    minHeight,
    rowCount: resolvedRows.length,
    loading,
    error,
  });

  const resolvedLabels = useMemo(
    () => resolveInboxLabels(uiCfg.labels ? { ...uiCfg.labels, ...(labels || {}) } : labels),
    [uiCfg.labels, labels]
  );
  const resolvedColumnLabels = useMemo(
    () => ({ ...DEFAULT_INBOX_COLUMN_LABELS, ...(columnLabels || {}) }),
    [columnLabels]
  );

  const {
    displayColumns,
    hasCustomColumns,
    hasTagsColumn,
    mergedColumnFilters: resolvedColumnFilters,
  } = useMemo(
    () =>
      resolveInboxColumns({
        columnsProp,
        schema,
        uiSchema,
        rows: resolvedRows,
        columnLabels: resolvedColumnLabels,
        columnFilters,
        showTagsColumn,
        showAttachments,
        showColumnHeader,
        inboxColumnsMode,
      }),
    [
      columnsProp,
      schema,
      uiSchema,
      resolvedRows,
      resolvedColumnLabels,
      columnFilters,
      showTagsColumn,
      showAttachments,
      showColumnHeader,
      inboxColumnsMode,
    ]
  );

  const filterColumnsList = useMemo(
    () =>
      displayColumns
        .filter((entry) => Boolean(entry.col?.filter ?? resolvedColumnFilters[entry.key]))
        .map((entry) => ({
          key: entry.key,
          label: entry.label,
          filter: entry.col?.filter ?? resolvedColumnFilters[entry.key],
        })),
    [displayColumns, resolvedColumnFilters]
  );

  const activeFilterChips = useMemo(
    () =>
      showFilterChips && filterColumnsList.length > 0
        ? collectActiveFilterChips(
            filterColumnsList,
            (col) => col.label,
            formatFilterChipLabel,
            filterDefaults || {}
          )
        : [],
    [showFilterChips, filterColumnsList, formatFilterChipLabel, filterDefaults]
  );

  const handleRemoveFilterChip = (chipItem) => {
    removeSingleFilterValue(chipItem.filter, chipItem.value, chipItem.isMultiple);
  };

  const handleClearAllFilters = () => {
    if (typeof onClearAllFilters === 'function') {
      onClearAllFilters();
      return;
    }
    filterColumnsList.forEach((col) => {
      const { isMultiple } = resolveFilterBehavior(col.filter, filterDefaults || {});
      clearColumnFilterValue(col.filter, isMultiple);
    });
  };

  const rowMenu = useRowContextMenu(
    rowContextMenu,
    rowContextMenuLoading,
    rowContextMenuError,
    rowContextMenuEmpty
  );

  const shouldShowActionsColumn = useMemo(
    () => (showRowActions !== undefined ? Boolean(showRowActions) : rowMenu.enabled),
    [showRowActions, rowMenu.enabled]
  );

  const needsHorizontalScroll = !isMobile && (hasCustomColumns || displayColumns.length > 5);
  const resolvedTooltips = useMemo(
    () => ({ ...(uiCfg.tooltips || {}), ...(tooltips || {}) }),
    [uiCfg.tooltips, tooltips]
  );
  const resolvedShowTooltips = showTooltips ?? uiCfg.showTooltips ?? true;

  const resolvedIcons = useMemo(
    () => ({
      star: starIcon ?? uiCfg.icons?.star,
      starActive: starActiveIcon ?? uiCfg.icons?.starActive,
      important: importantIcon ?? uiCfg.icons?.important,
      importantActive: importantActiveIcon ?? uiCfg.icons?.importantActive,
      quickSelect: quickSelectIcon ?? uiCfg.icons?.quickSelect,
      overflow: overflowIcon ?? uiCfg.icons?.overflow,
      prevPage: prevPageIcon ?? uiCfg.icons?.prevPage,
      nextPage: nextPageIcon ?? uiCfg.icons?.nextPage,
      submenu: submenuIcon ?? uiCfg.icons?.submenu,
    }),
    [
      starIcon,
      starActiveIcon,
      importantIcon,
      importantActiveIcon,
      quickSelectIcon,
      overflowIcon,
      prevPageIcon,
      nextPageIcon,
      submenuIcon,
      uiCfg.icons,
    ]
  );

  const colors = useMemo(
    () =>
      resolveInboxTheme({
        theme: resolvedThemeMode,
        surfaceColor: surfaceColor ?? uiCfg.colors.surfaceColor ?? uiCfg.colors.bgColor,
        headerColor: headerColor ?? uiCfg.colors.headerColor ?? uiCfg.colors.headerBgColor,
        textColor: textColor ?? uiCfg.colors.textColor,
        headingColor: headingColor ?? uiCfg.colors.headingColor,
        mutedTextColor: mutedTextColor ?? uiCfg.colors.mutedTextColor,
        borderColor: borderColor ?? uiCfg.colors.borderColor,
        rowBorderColor: rowBorderColor ?? uiCfg.colors.rowBorderColor,
        hoverColor: hoverColor ?? uiCfg.colors.hoverColor,
        accentColor: accentColor ?? uiCfg.colors.accentColor,
        selectedBgColor: selectedBgColor ?? uiCfg.colors.selectedBgColor,
        unreadBgColor: unreadBgColor ?? uiCfg.colors.unreadBgColor,
        readBgColor: readBgColor ?? uiCfg.colors.readBgColor,
        bannerBgColor: bannerBgColor ?? uiCfg.colors.bannerBgColor,
        bannerBorderColor: bannerBorderColor ?? uiCfg.colors.bannerBorderColor,
        bannerTextColor: bannerTextColor ?? uiCfg.colors.bannerTextColor,
        starColor: starColor ?? uiCfg.colors.starColor,
        importantColor: importantColor ?? uiCfg.colors.importantColor,
        dangerColor: dangerColor ?? uiCfg.colors.dangerColor,
        tooltipBgColor: tooltipBgColor ?? uiCfg.colors.tooltipBgColor,
        tooltipTextColor: tooltipTextColor ?? uiCfg.colors.tooltipTextColor,
        tooltipBorderColor: tooltipBorderColor ?? uiCfg.colors.tooltipBorderColor,
      }),
    [
      resolvedThemeMode,
      uiCfg.colors,
      surfaceColor,
      headerColor,
      textColor,
      headingColor,
      mutedTextColor,
      borderColor,
      rowBorderColor,
      hoverColor,
      accentColor,
      selectedBgColor,
      unreadBgColor,
      readBgColor,
      bannerBgColor,
      bannerBorderColor,
      bannerTextColor,
      starColor,
      importantColor,
      dangerColor,
      tooltipBgColor,
      tooltipTextColor,
      tooltipBorderColor,
    ]
  );

  // Estado controlado o no controlado de selección
  const isSelectionControlled = Array.isArray(selectedIds);
  const [internalSelectedIds, setInternalSelectedIds] = useState(() =>
    Array.isArray(defaultSelectedIds) ? defaultSelectedIds : []
  );
  const currentSelectedIds = isSelectionControlled ? selectedIds : internalSelectedIds;
  const selectedIdSet = useMemo(() => new Set(currentSelectedIds), [currentSelectedIds]);

  const selectionState = useMemo(
    () => computeInboxSelectionState(resolvedRows, selectedIdSet, rowKey, keyExtractor),
    [resolvedRows, selectedIdSet, rowKey, keyExtractor]
  );

  const emitSelectionChange = (nextIds, source) => {
    if (!isSelectionControlled) setInternalSelectedIds(nextIds);
    if (typeof onSelectionChange === 'function') {
      const nextSet = new Set(nextIds);
      const nextRows = resolvedRows.filter((row, idx) =>
        nextSet.has(getInboxRowId(row, idx, rowKey, keyExtractor))
      );
      onSelectionChange(nextIds, { rows: nextRows, source });
    }
  };

  // Estado controlado o no controlado de pestaña activa
  const isTabControlled = activeTabId !== undefined;
  const [internalTabId, setInternalTabId] = useState(
    () => defaultActiveTabId ?? resolvedTabs[0]?.id ?? ''
  );
  const currentTabId = isTabControlled ? activeTabId : internalTabId;

  // Estado controlado o no controlado del menú de overflow
  const isOverflowControlled = overflowOpen !== undefined;
  const [internalOverflowOpen, setInternalOverflowOpen] = useState(Boolean(defaultOverflowOpen));
  const isOverflowOpen = isOverflowControlled ? Boolean(overflowOpen) : internalOverflowOpen;

  const setOverflowOpenState = (next) => {
    if (!isOverflowControlled) setInternalOverflowOpen(next);
    onOverflowOpenChange?.(next);
  };

  const [bannerLocallyDismissed, setBannerLocallyDismissed] = useState(false);
  useEffect(() => {
    if (selectionBanner?.visible) setBannerLocallyDismissed(false);
  }, [selectionBanner?.visible, selectionBanner?.text]);

  const { toolbar: toolbarActions, overflow: resolvedOverflowActions } = useMemo(
    () => splitBulkActions(resolvedBulkActions, overflowActions),
    [resolvedBulkActions, overflowActions]
  );

  const visibleToolbarActions = useMemo(
    () =>
      toolbarActions.filter(
        (action) =>
          selectionState.selectedCount > 0 ||
          showBulkActionsWhenEmpty ||
          Boolean(action.alwaysVisible)
      ),
    [toolbarActions, selectionState.selectedCount, showBulkActionsWhenEmpty]
  );

  const shouldShowStar = useMemo(
    () =>
      showStar !== undefined
        ? Boolean(showStar)
        : Boolean(onStarToggle) || resolvedRows.some((row) => row?.starred !== undefined),
    [showStar, onStarToggle, resolvedRows]
  );

  const shouldShowImportant = useMemo(
    () =>
      showImportant !== undefined
        ? Boolean(showImportant)
        : Boolean(onImportantToggle) || resolvedRows.some((row) => row?.important !== undefined),
    [showImportant, onImportantToggle, resolvedRows]
  );

  const handleMasterToggle = () => {
    if (selectionState.allSelected || (showIndeterminate && selectionState.someSelected)) {
      emitSelectionChange([], 'master-clear');
    } else {
      const allIds = resolvedRows.map((row, idx) => getInboxRowId(row, idx, rowKey, keyExtractor));
      emitSelectionChange(allIds, 'master-all');
    }
  };

  const handleRowToggle = (rowId) => {
    const nextIds = selectedIdSet.has(rowId)
      ? currentSelectedIds.filter((id) => id !== rowId)
      : [...currentSelectedIds, rowId];
    emitSelectionChange(nextIds, 'row');
  };

  const handleQuickSelect = (presetId, closeMenu) => {
    const nextIds = computeQuickSelectIds(presetId, resolvedRows, rowKey, keyExtractor);
    emitSelectionChange(nextIds, `quick-${presetId}`);
    closeMenu?.();
  };

  const handleBulkActionTrigger = (action, closeMenu) => {
    if (action.disabled) return;
    action.onClick?.(currentSelectedIds, selectionState.selectedRows, action);
    onAction?.(action.id, {
      action,
      selectedIds: currentSelectedIds,
      selectedRows: selectionState.selectedRows,
    });
    closeMenu?.();
  };

  const handleTabSelect = (tab) => {
    if (tab.disabled) return;
    if (!isTabControlled) setInternalTabId(tab.id);
    onTabChange?.(tab.id, tab);
  };

  const handleDismissBanner = () => {
    if (selectionBanner?.clearOnDismiss !== false) {
      emitSelectionChange([], 'banner-dismiss');
    }
    if (typeof selectionBanner?.onDismiss === 'function') {
      selectionBanner.onDismiss();
    } else {
      setBannerLocallyDismissed(true);
    }
  };

  const showBanner = Boolean(selectionBanner?.visible) && !bannerLocallyDismissed;
  const hasToolbar =
    resolvedRows.length > 0 ||
    toolbarActions.length > 0 ||
    resolvedOverflowActions.length > 0 ||
    Boolean(pagination);

  const themeVars = {
    '--inbox-surface': colors.surface,
    '--inbox-header-bg': colors.headerBg,
    '--inbox-subtle': colors.subtleBg,
    '--inbox-border': colors.border,
    '--inbox-row-border': colors.rowBorder,
    '--inbox-text': colors.text,
    '--inbox-text-secondary': colors.textSecondary,
    '--inbox-muted': colors.mutedText,
    '--inbox-hover': colors.hoverBg,
    '--inbox-accent': colors.accent,
    '--inbox-accent-text': colors.accentText,
    '--inbox-accent-soft': colors.accentSoft,
    '--inbox-accent-border': colors.accentBorder,
    '--inbox-selected': colors.selectedBg,
    '--inbox-unread-bg': colors.unreadBg,
    '--inbox-read-bg': colors.readBg,
    '--inbox-star': colors.starColor,
    '--inbox-important': colors.importantColor,
    '--inbox-danger': colors.dangerColor,
    '--inbox-btn-bg': colors.buttonBg,
    '--inbox-btn-text': colors.buttonText,
    '--inbox-btn-border': colors.buttonBorder,
    '--inbox-sticky-top':
      typeof stickyToolbarOffset === 'number'
        ? `${stickyToolbarOffset}px`
        : String(stickyToolbarOffset || '0px'),
    ...(width ? { width } : {}),
    ...style,
  };

  return (
    <div
      ref={containerRef}
      className={`${styles.inboxRoot} ${className}`.trim()}
      style={themeVars}
      data-theme={resolvedThemeMode}
    >
      {isMobile && (
        <InboxTabs
          tabs={resolvedTabs}
          activeTabId={currentTabId}
          onTabChange={handleTabSelect}
          colors={colors}
          segmentedControlProps={segmentedControlProps}
        />
      )}

      {hasToolbar && (
        <InboxToolbar
          isMobile={isMobile}
          sticky={stickyToolbar}
          showIndeterminate={showIndeterminate}
          loading={loading}
          rowsCount={resolvedRows.length}
          selectionState={selectionState}
          onMasterToggle={handleMasterToggle}
          quickSelectOptions={quickSelectOptions}
          quickSelectLoading={quickSelectLoading}
          quickSelectError={quickSelectError}
          onQuickSelect={handleQuickSelect}
          visibleToolbarActions={visibleToolbarActions}
          overflowActions={resolvedOverflowActions}
          overflowLoading={overflowLoading}
          overflowError={overflowError}
          popoverLoadingVariant={popoverLoadingVariant}
          popoverLoadingSize={popoverLoadingSize}
          popoverLoadingText={popoverLoadingText}
          popoverLoadingProps={popoverLoadingProps}
          popoverSkeletonProps={popoverSkeletonProps}
          popoverErrorIcon={popoverErrorIcon}
          popoverErrorIconColor={popoverErrorIconColor}
          popoverErrorText={popoverErrorText}
          popoverErrorTextColor={popoverErrorTextColor}
          onPopoverRetry={onPopoverRetry}
          popoverRetryLabel={popoverRetryLabel}
          popoverEmptyIcon={popoverEmptyIcon}
          popoverEmptyIconColor={popoverEmptyIconColor}
          popoverEmptyText={popoverEmptyText}
          popoverEmptyTextColor={popoverEmptyTextColor}
          isOverflowOpen={isOverflowOpen}
          onOverflowOpenChange={setOverflowOpenState}
          onBulkActionTrigger={handleBulkActionTrigger}
          pagination={pagination}
          labels={resolvedLabels}
          tooltips={resolvedTooltips}
          showTooltips={resolvedShowTooltips}
          tooltipPosition={tooltipPosition}
          tooltipDelay={tooltipDelay}
          tooltipProps={tooltipProps}
          icons={resolvedIcons}
          colors={colors}
          checkProps={checkProps}
          menuPopoverProps={menuPopoverProps}
        />
      )}

      {showBanner && (
        <InboxSelectionBanner
          banner={selectionBanner}
          themeMode={resolvedThemeMode}
          colors={colors}
          dismissLabel={resolvedLabels.dismissBanner}
          onDismiss={handleDismissBanner}
          bannerProps={bannerProps}
        />
      )}

      {!isMobile && (
        <InboxTabs
          tabs={resolvedTabs}
          activeTabId={currentTabId}
          onTabChange={handleTabSelect}
          colors={colors}
          segmentedControlProps={segmentedControlProps}
        />
      )}

      {isMobile && filterColumnsList.length > 0 && (
        <div className={styles.mobileFiltersBar}>
          {filterColumnsList.map((col) => (
            <div key={col.key} className={styles.mobileFilterPill}>
              <Text variant="caption" noWrap>{col.label}</Text>
              <ColumnFilterPopover
                columnLabel={col.label}
                filter={col.filter}
                tableDefaults={filterDefaults}
                filterIcon={filterProps?.filterIcon}
                filterIconColor={filterProps?.filterIconColor ?? colors.mutedText}
                filterActiveColor={filterProps?.filterActiveColor ?? colors.accent}
                showFilterCount={filterProps?.showFilterCount}
                showFilterSelectAll={filterProps?.showFilterSelectAll}
                filterCountBgColor={filterProps?.filterCountBgColor ?? colors.accent}
                filterCountTextColor={filterProps?.filterCountTextColor}
                filterSearchable={filterProps?.filterSearchable}
                filterCloseOnSelect={filterProps?.filterCloseOnSelect}
                popoverBgColor={filterProps?.filterPopoverBgColor ?? colors.surface}
                popoverBorderColor={filterProps?.filterPopoverBorderColor ?? colors.border}
                popoverTextColor={filterProps?.filterPopoverTextColor ?? colors.text}
                popoverMutedColor={filterProps?.filterPopoverMutedColor ?? colors.mutedText}
                popoverFooterBgColor={filterProps?.filterPopoverFooterBgColor}
                popoverFooterBorderColor={filterProps?.filterPopoverFooterBorderColor}
                optionHoverBgColor={filterProps?.filterOptionHoverBgColor ?? colors.hoverBg}
                optionSelectedBgColor={filterProps?.filterOptionSelectedBgColor}
                optionSelectedTextColor={filterProps?.filterOptionSelectedTextColor}
                checkBgColor={filterProps?.filterCheckBgColor}
                selectAllColor={filterProps?.filterSelectAllColor ?? colors.accent}
                clearColor={filterProps?.filterClearColumnColor ?? filterProps?.clearFiltersColor}
                clearColumnLabel={filterProps?.clearColumnFilterLabel}
                selectAllLabel={filterProps?.selectAllFilterLabel}
                searchPlaceholder={filterProps?.filterSearchPlaceholder}
                emptyOptionsLabel={filterProps?.filterEmptyOptionsLabel}
                popoverMaxHeight={filterProps?.filterPopoverMaxHeight}
                popoverZIndex={filterProps?.filterPopoverZIndex}
                buttonClassName={styles.mobileFilterBtn}
                buttonProps={filterProps?.filterButtonProps}
                popoverProps={filterProps?.filterPopoverProps}
                scrollBarProps={filterProps?.filterScrollBarProps}
                checkProps={filterProps?.filterCheckProps}
                optionButtonProps={filterProps?.filterOptionButtonProps}
                searchInputProps={filterProps?.filterSearchInputProps}
                selectAllButtonProps={filterProps?.filterSelectAllButtonProps}
                clearButtonProps={filterProps?.filterClearColumnButtonProps}
              />
            </div>
          ))}
        </div>
      )}

      <InboxActiveFiltersSlot
        activeFilterChips={activeFilterChips}
        onRemoveFilterChip={handleRemoveFilterChip}
        onClearAllFilters={handleClearAllFilters}
        filterProps={filterProps}
        colors={colors}
      />

      <div
        ref={bodyAreaRef}
        className={styles.bodyArea}
        style={resolvedBodyMinHeight ? { minHeight: resolvedBodyMinHeight } : undefined}
      >
        {error ? (
          <>
            {showColumnHeader && !isMobile && (
              <InboxColumnHeader
                showIndeterminate={showIndeterminate}
                selectionState={selectionState}
                onMasterToggle={handleMasterToggle}
                loading={loading}
                rowsCount={resolvedRows.length}
                showStar={shouldShowStar}
                showImportant={shouldShowImportant}
                displayColumns={displayColumns}
                showActionsColumn={shouldShowActionsColumn}
                columnLabels={resolvedColumnLabels}
                columnFilters={resolvedColumnFilters}
                renderActiveFilters={false}
                filterDefaults={filterDefaults}
                filterProps={filterProps}
                labels={resolvedLabels}
                tooltips={resolvedTooltips}
                showTooltips={resolvedShowTooltips}
                tooltipPosition={tooltipPosition}
                tooltipDelay={tooltipDelay}
                tooltipProps={tooltipProps}
                colors={colors}
                checkProps={checkProps}
              />
            )}
            <InboxErrorState
              error={error}
              themeMode={resolvedThemeMode}
              onRetry={onRetry}
              onAction={onAction}
              retryLabel={errorStateProps.errorRetryLabel ?? resolvedLabels.retry}
              accentColor={colors.accent}
              errorStateProps={errorStateProps}
            />
          </>
        ) : loading ? (
          <>
            {showColumnHeader && !isMobile && (
              <InboxColumnHeader
                showIndeterminate={showIndeterminate}
                selectionState={selectionState}
                onMasterToggle={handleMasterToggle}
                loading={loading}
                rowsCount={resolvedRows.length}
                showStar={shouldShowStar}
                showImportant={shouldShowImportant}
                displayColumns={displayColumns}
                showActionsColumn={shouldShowActionsColumn}
                columnLabels={resolvedColumnLabels}
                columnFilters={resolvedColumnFilters}
                renderActiveFilters={false}
                filterDefaults={filterDefaults}
                filterProps={filterProps}
                labels={resolvedLabels}
                tooltips={resolvedTooltips}
                showTooltips={resolvedShowTooltips}
                tooltipPosition={tooltipPosition}
                tooltipDelay={tooltipDelay}
                tooltipProps={tooltipProps}
                colors={colors}
                checkProps={checkProps}
              />
            )}
            <InboxLoadingState
              skeletonRows={skeletonRows}
              showStar={shouldShowStar}
              showImportant={shouldShowImportant}
              skeletonProps={skeletonProps}
            />
          </>
        ) : resolvedRows.length === 0 ? (
          <>
            {showColumnHeader && !isMobile && (
              <InboxColumnHeader
                showIndeterminate={showIndeterminate}
                selectionState={selectionState}
                onMasterToggle={handleMasterToggle}
                loading={loading}
                rowsCount={resolvedRows.length}
                showStar={shouldShowStar}
                showImportant={shouldShowImportant}
                displayColumns={displayColumns}
                showActionsColumn={shouldShowActionsColumn}
                columnLabels={resolvedColumnLabels}
                columnFilters={resolvedColumnFilters}
                renderActiveFilters={false}
                filterDefaults={filterDefaults}
                filterProps={filterProps}
                labels={resolvedLabels}
                tooltips={resolvedTooltips}
                showTooltips={resolvedShowTooltips}
                tooltipPosition={tooltipPosition}
                tooltipDelay={tooltipDelay}
                tooltipProps={tooltipProps}
                colors={colors}
                checkProps={checkProps}
              />
            )}
            <InboxEmptyState
              emptyIcon={emptyIcon}
              message={resolvedEmptyMessage}
              mutedColor={colors.mutedText}
            />
          </>
        ) : (
          <ScrollBar
            vertical
            horizontal={needsHorizontalScroll}
            maxHeight={maxHeight}
            {...scrollBarProps}
          >
            <div className={`${styles.tableTrack} ${needsHorizontalScroll ? styles.tableTrackScrollable : ''}`.trim()}>
              {showColumnHeader && !isMobile && (
                <InboxColumnHeader
                  sticky={stickyHeader}
                  showIndeterminate={showIndeterminate}
                  selectionState={selectionState}
                  onMasterToggle={handleMasterToggle}
                  loading={loading}
                  rowsCount={resolvedRows.length}
                  showStar={shouldShowStar}
                  showImportant={shouldShowImportant}
                  displayColumns={displayColumns}
                  showActionsColumn={shouldShowActionsColumn}
                  columnLabels={resolvedColumnLabels}
                  columnFilters={resolvedColumnFilters}
                  renderActiveFilters={false}
                  filterDefaults={filterDefaults}
                  filterProps={filterProps}
                  labels={resolvedLabels}
                  tooltips={resolvedTooltips}
                  showTooltips={resolvedShowTooltips}
                  tooltipPosition={tooltipPosition}
                  tooltipDelay={tooltipDelay}
                  tooltipProps={tooltipProps}
                  colors={colors}
                  checkProps={checkProps}
                />
              )}
              <div className={styles.rowsList} role="list">
                {resolvedRows.map((row, rowIndex) => {
                  const id = getInboxRowId(row, rowIndex, rowKey, keyExtractor);
                  return (
                    <InboxRow
                      key={id}
                      isMobile={isMobile}
                      showMobileAvatar={showMobileAvatar}
                      row={row}
                      rowIndex={rowIndex}
                      rowId={id}
                      isSelected={selectedIdSet.has(id)}
                      isContextActive={rowMenu.contextState?.rowKeyId === id}
                      shouldShowStar={shouldShowStar}
                      shouldShowImportant={shouldShowImportant}
                      displayColumns={displayColumns}
                      hasTagsColumn={hasTagsColumn}
                      hasCustomColumns={hasCustomColumns}
                      showActionsColumn={shouldShowActionsColumn}
                      onToggleSelect={handleRowToggle}
                      onRowClick={onRowClick}
                      onRowContextMenu={rowMenu.openAtPosition}
                      onRowActionsClick={rowMenu.openAtElement}
                      onStarToggle={onStarToggle}
                      onImportantToggle={onImportantToggle}
                      onCellChange={onCellChange}
                      onAction={onAction}
                      linkColor={linkColor}
                      themeMode={resolvedThemeMode}
                      labels={resolvedLabels}
                      tooltips={resolvedTooltips}
                      starTooltip={starTooltip}
                      starActiveTooltip={starActiveTooltip}
                      importantTooltip={importantTooltip}
                      importantActiveTooltip={importantActiveTooltip}
                      showTooltips={resolvedShowTooltips}
                      tooltipPosition={tooltipPosition}
                      tooltipDelay={tooltipDelay}
                      tooltipProps={tooltipProps}
                      icons={resolvedIcons}
                      starIconSize={starIconSize}
                      importantIconSize={importantIconSize}
                      colors={colors}
                      checkProps={checkProps}
                      extraClassName={typeof rowClassName === 'function' ? rowClassName(row, rowIndex) : ''}
                    />
                  );
                })}
              </div>
            </div>
          </ScrollBar>
        )}
      </div>

      {inboxFooter && (
        <div className={styles.footerBar}>
          {typeof inboxFooter === 'string' || typeof inboxFooter === 'number' ? (
            <Text variant="caption" color={colors.mutedText}>
              {inboxFooter}
            </Text>
          ) : (
            inboxFooter
          )}
        </div>
      )}

      <RowContextMenu
        contextState={rowMenu.contextState}
        rowContextMenu={rowContextMenu}
        loading={rowContextMenuLoading}
        loadingVariant={rowContextMenuLoadingVariant ?? popoverLoadingVariant}
        loadingSize={rowContextMenuLoadingSize ?? popoverLoadingSize}
        loadingText={rowContextMenuLoadingText ?? popoverLoadingText}
        loadingProps={rowContextMenuLoadingProps ?? popoverLoadingProps}
        skeletonProps={popoverSkeletonProps}
        error={rowContextMenuError}
        errorIcon={popoverErrorIcon}
        errorIconColor={popoverErrorIconColor ?? colors.dangerColor}
        errorText={popoverErrorText}
        errorTextColor={popoverErrorTextColor ?? colors.text}
        onRetry={onPopoverRetry}
        retryLabel={popoverRetryLabel}
        empty={rowContextMenuEmpty}
        emptyIcon={popoverEmptyIcon}
        emptyIconColor={popoverEmptyIconColor ?? colors.mutedText}
        emptyText={popoverEmptyText}
        emptyTextColor={popoverEmptyTextColor ?? colors.mutedText}
        onClose={rowMenu.closeContextMenu}
        onRowContextAction={onRowContextAction}
        onAction={onAction}
        submenuIcon={resolvedIcons.submenu}
        theme={resolvedThemeMode}
        bgColor={colors.surface}
        textColor={colors.text}
        mutedColor={colors.mutedText}
        borderColor={colors.border}
        hoverBgColor={colors.hoverBg}
        dangerColor={colors.dangerColor}
        accentColor={colors.accent}
        menuPopoverProps={rowContextMenuProps ?? menuPopoverProps}
      />
    </div>
  );
};

export default InboxTable;
