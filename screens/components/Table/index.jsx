import React, { useEffect, useMemo, useRef, useState } from 'react';
import stylesA from './tableA.module.css';
import stylesB from './tableB.module.css';
import { ResultsTable, InboxTable, MobileTableCards, TableErrorState, RowContextMenu, useRowContextMenu, ColumnFilterPopover, ActiveFiltersBar, OverflowColumnsPopover } from './components';
import { isInboxVariant } from './components/InboxTable/utils';
import { Inbox, ChevronDown, ChevronUp } from 'lucide-react';
import Button from '../Button';
import Loading from '../Loading/index';
import Skeleton from '../Skeleton/index';
import ScrollBar from '../ScrollBar';
import TableScrollFooter from '../../../common/table/TableScrollFooter';
import useColumnWidthTransition from './useColumnWidthTransition';
import useIsMobileTable from './useIsMobileTable';
import useStableTableHeight from './useStableTableHeight';
import {
  columnsFromSchema,
  collectActiveFilterChips,
  removeSingleFilterValue,
  clearColumnFilterValue,
  resolveFilterBehavior,
} from './utils';
import { renderTableCell } from './cells';
import {
  DEFAULT_VARIANT,
  DEFAULT_FILTER_MODE,
  DEFAULT_FILTER_SELECTION_MODE,
  DEFAULT_FILTER_SEARCHABLE,
  DEFAULT_FILTER_CLOSE_ON_SELECT,
  DEFAULT_SHOW_FILTER_COUNT,
  DEFAULT_SHOW_FILTER_SELECT_ALL,
  DEFAULT_SHOW_FILTER_CHIP_ICON,
  DEFAULT_FILTER_CHIP_SIZE,
  DEFAULT_FILTER_CHIP_VARIANT,
  DEFAULT_FILTER_ACTIVE_COLOR,
  DEFAULT_FILTER_POPOVER_MAX_HEIGHT,
  DEFAULT_FILTER_POPOVER_Z_INDEX,
  DEFAULT_CLEAR_FILTERS_LABEL,
  DEFAULT_CLEAR_COLUMN_FILTER_LABEL,
  DEFAULT_SELECT_ALL_FILTER_LABEL,
  DEFAULT_FILTER_SEARCH_PLACEHOLDER,
  DEFAULT_FILTER_EMPTY_OPTIONS_LABEL,
  DEFAULT_MAX_HEIGHT,
  DEFAULT_MIN_HEIGHT,
  DEFAULT_SKELETON_ROWS,
  DEFAULT_SCROLL_LEFT_LABEL,
  DEFAULT_SCROLL_RIGHT_LABEL,
  DEFAULT_SCROLL_SLIDER_LABEL,
  DEFAULT_RESPONSIVE_VISIBLE_COLUMNS,
  DEFAULT_RESPONSIVE_MOBILE_VISIBLE_COLUMNS,
  DEFAULT_RESPONSIVE_BREAKPOINT,
  DEFAULT_MOBILE_BREAKPOINT,
  DEFAULT_MORE_OPTIONS_LABEL,
  DEFAULT_MORE_OPTIONS_MAX_HEIGHT,
  FILTER_MODES,
  FILTER_SELECTION_MODES,
  MOBILE_LAYOUT_MODES,
  VARIANT_CONFIG,
} from './constants';

// Tabla unificada. `variant="A"` reproduce TableA (compacta), `variant="B"` reproduce TableB
// (cómoda), `variant="responsive"` colapsa columnas excedentes, `variant="results"` muestra
// grillas de resultados, y `variant="inbox"` (alias `"mail"`) renderiza una bandeja densa de
// conversaciones con toolbar de acciones masivas, banner de selección, pestañas y paginación.
/**
 * @param {Object} props
 * @param {'A'|'B'|'responsive'|'results'|'inbox'|'mail'} [props.variant='A']
 * @param {Array} [props.rows] Filas para `variant="inbox"` / `"mail"` (también acepta `data`).
 * @param {Array<string|number>} [props.selectedIds] IDs seleccionados en modo `inbox`.
 * @param {Array<string|number>} [props.defaultSelectedIds] Selección inicial no controlada en modo `inbox`.
 * @param {function} [props.onSelectionChange] Callback `(nextIds, meta)` al cambiar selección en `inbox`.
 * @param {Array} [props.inboxTabs] Pestañas superiores opcionales en `inbox`.
 * @param {string} [props.activeTabId] Pestaña activa controlada en `inbox`.
 * @param {string} [props.defaultActiveTabId] Pestaña inicial en `inbox`.
 * @param {function} [props.onTabChange] Callback `(tabId, tab)` al cambiar de pestaña en `inbox`.
 * @param {Array} [props.bulkActions] Acciones masivas para toolbar y overflow en `inbox`.
 * @param {Array} [props.overflowActions] Acciones adicionales exclusivas del menú overflow en `inbox`.
 * @param {Object} [props.selectionBanner] Banner opcional `{ visible, text, actionLabel, onAction, onDismiss }`.
 * @param {Object} [props.pagination] Paginación compacta `{ label, hasPrev, hasNext, onPrev, onNext }`.
 * @param {function} [props.onStarToggle] Callback `(row, nextStarred, rowIndex)` en `inbox`.
 * @param {function} [props.onImportantToggle] Callback `(row, nextImportant, rowIndex)` en `inbox`.
 * @param {'light'|'dark'} [props.theme] Paleta base (`common/theme/colors.js`) para `variant="inbox"`.
 * @param {Object} [props.uiConfig] Configuración declarativa JSON (`common/ui-config`).
 * @param {Object} [props.config] Alias de `uiConfig`.
 */
const Table = ({
  variant = DEFAULT_VARIANT,
  columns: columnsProp,
  schema,
  uiSchema,
  summary,
  summaryLabel = 'Total',
  cellBgColor,
  alternateCellBgColor,
  cellColor,
  summaryBgColor,
  summaryTextColor,
  accentColor,
  resultsScrollBarProps,
  resultsSkeletonProps,
  linkColor,
  data = [],
  rows,
  selectedIds,
  defaultSelectedIds,
  onSelectionChange,
  inboxTabs,
  activeTabId,
  defaultActiveTabId,
  onTabChange,
  bulkActions,
  overflowActions,
  showBulkActionsWhenEmpty,
  overflowOpen,
  defaultOverflowOpen,
  onOverflowOpenChange,
  overflowLoading,
  overflowError,
  quickSelectLoading,
  quickSelectError,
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
  quickSelectOptions,
  selectionBanner,
  pagination,
  onStarToggle,
  onImportantToggle,
  onCellChange,
  onAction,
  inboxColumnsMode,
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
  showInboxColumnHeader,
  inboxColumnLabels,
  inboxColumnFilters,
  showInboxTagsColumn,
  showInboxAttachments,
  showInboxRowActions,
  inboxFooter,
  showStar,
  showImportant,
  starIcon,
  starActiveIcon,
  starIconSize,
  importantIcon,
  importantActiveIcon,
  importantIconSize,
  quickSelectIcon,
  overflowIcon,
  prevPageIcon,
  nextPageIcon,
  submenuIcon,
  showTooltips,
  inboxTooltips,
  starTooltip,
  starActiveTooltip,
  importantTooltip,
  importantActiveTooltip,
  tooltipPosition,
  tooltipDelay,
  tooltipBgColor,
  tooltipTextColor,
  tooltipBorderColor,
  theme,
  uiConfig,
  config: configProp,
  inboxLabels,
  selectedBgColor,
  unreadBgColor,
  readBgColor,
  bannerBgColor,
  bannerBorderColor,
  bannerTextColor,
  starColor,
  importantColor,
  dangerColor,
  inboxScrollBarProps,
  inboxMenuPopoverProps,
  inboxSegmentedControlProps,
  inboxBannerProps,
  inboxSkeletonProps,
  inboxCheckProps,
  inboxTooltipProps,
  keyExtractor,
  rowKey = 'id',
  rowClassName,
  loading = false,
  skeletonRows = DEFAULT_SKELETON_ROWS,
  error = null,
  errorItems,
  errorBgColor,
  errorIcon,
  errorIconSize,
  errorIconColor,
  errorIconBgColor,
  errorIconBorderColor,
  errorIconRingColor,
  errorTitle,
  errorTitleColor,
  errorDescription,
  errorDescriptionColor,
  errorCode,
  errorCodeBgColor,
  errorCodeTextColor,
  errorCodeBorderColor,
  errorPrimaryBgColor,
  errorPrimaryTextColor,
  errorSecondaryBgColor,
  errorSecondaryTextColor,
  errorSecondaryBorderColor,
  errorActions,
  errorRetryLabel,
  onRetry,
  errorLoadingProps = {},
  emptyIcon: EmptyIcon = Inbox,
  emptyMessage,
  expandable,
  onRowClick,
  surfaceColor,
  headerColor,
  textColor,
  headingColor,
  mutedTextColor,
  borderColor,
  hoverColor,
  rowBorderColor,
  badgeColors,
  filterIcon,
  filterIconColor,
  filterActiveColor = DEFAULT_FILTER_ACTIVE_COLOR,
  showFilterCount = DEFAULT_SHOW_FILTER_COUNT,
  showFilterSelectAll = DEFAULT_SHOW_FILTER_SELECT_ALL,
  filterCountBgColor,
  filterCountTextColor,
  filterMode = DEFAULT_FILTER_MODE,
  filterSelectionMode = DEFAULT_FILTER_SELECTION_MODE,
  filterShowChecks,
  filterSearchable = DEFAULT_FILTER_SEARCHABLE,
  filterCloseOnSelect = DEFAULT_FILTER_CLOSE_ON_SELECT,
  showFilterChips = true,
  showFilterChipIcon = DEFAULT_SHOW_FILTER_CHIP_ICON,
  filterChipIcon,
  filterChipSize = DEFAULT_FILTER_CHIP_SIZE,
  filterChipVariant = DEFAULT_FILTER_CHIP_VARIANT,
  onClearAllFilters,
  formatFilterChipLabel,
  clearFiltersLabel = DEFAULT_CLEAR_FILTERS_LABEL,
  clearFiltersIcon,
  clearColumnFilterLabel = DEFAULT_CLEAR_COLUMN_FILTER_LABEL,
  selectAllFilterLabel = DEFAULT_SELECT_ALL_FILTER_LABEL,
  filterSearchPlaceholder = DEFAULT_FILTER_SEARCH_PLACEHOLDER,
  filterEmptyOptionsLabel = DEFAULT_FILTER_EMPTY_OPTIONS_LABEL,
  filterPopoverMaxHeight = DEFAULT_FILTER_POPOVER_MAX_HEIGHT,
  filterPopoverZIndex = DEFAULT_FILTER_POPOVER_Z_INDEX,
  filterPopoverBgColor,
  filterPopoverBorderColor,
  filterPopoverTextColor,
  filterPopoverMutedColor,
  filterPopoverFooterBgColor,
  filterPopoverFooterBorderColor,
  filterOptionHoverBgColor,
  filterOptionSelectedBgColor,
  filterOptionSelectedTextColor,
  filterCheckBgColor,
  filterSelectAllColor,
  filterClearColumnColor,
  filterChipBgColor,
  filterChipTextColor,
  filterChipIconColor,
  filterChipBorderColor,
  filterChipDeleteIcon,
  filterChipDeleteIconColor,
  clearFiltersColor,
  filterButtonProps,
  filterPopoverProps,
  filterScrollBarProps,
  filterCheckProps,
  filterOptionButtonProps,
  filterSearchInputProps,
  filterSelectAllButtonProps,
  filterClearColumnButtonProps,
  filterChipProps,
  clearFiltersButtonProps,
  stickyFirstColumn = false,
  stickyHeader = true,
  stickyToolbar = true,
  stickyToolbarOffset = 0,
  maxHeight = DEFAULT_MAX_HEIGHT,
  minHeight = DEFAULT_MIN_HEIGHT,
  preserveHeight = true,
  width,
  scrollFooter = false,
  scrollFooterBgColor,
  scrollFooterBorderColor,
  scrollControlsColor,
  scrollLeftLabel = DEFAULT_SCROLL_LEFT_LABEL,
  scrollRightLabel = DEFAULT_SCROLL_RIGHT_LABEL,
  scrollSliderLabel = DEFAULT_SCROLL_SLIDER_LABEL,
  responsiveVisibleColumns = DEFAULT_RESPONSIVE_VISIBLE_COLUMNS,
  responsiveMobileVisibleColumns = DEFAULT_RESPONSIVE_MOBILE_VISIBLE_COLUMNS,
  responsiveBreakpoint = DEFAULT_RESPONSIVE_BREAKPOINT,
  mobileLayout,
  mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT,
  showMobileCount = true,
  mobileCountLabel,
  mobileSectionTitle,
  mobileFooter,
  showMobileFooter = true,
  showInboxMobileAvatar = true,
  showInboxIndeterminate = false,
  moreOptionsLabel = DEFAULT_MORE_OPTIONS_LABEL,
  moreOptionsIcon,
  moreOptionsMaxHeight = DEFAULT_MORE_OPTIONS_MAX_HEIGHT,
  moreOptionsIconColor,
  moreOptionsButtonBgColor,
  moreOptionsButtonHoverBgColor,
  moreOptionsPopoverBgColor,
  moreOptionsPopoverBorderColor,
  moreOptionsPopoverTextColor,
  moreOptionsLabelColor,
  moreOptionsDividerColor,
  moreOptionsButtonProps,
  moreOptionsPopoverProps,
  moreOptionsScrollBarProps,
  className = '',
  style,
}) => {
  // `schema` (+ `uiSchema`) genera las columnas; si además llega `columns`, esa definición manda.
  const columns = columnsProp ?? (schema ? columnsFromSchema(schema, uiSchema) : []);
  const [expandedKeys, setExpandedKeys] = useState({});
  const [isResponsiveMobile, setIsResponsiveMobile] = useState(false);
  const scrollAreaRef = useRef(null);
  const tableRef = useRef(null);
  const mobileContainerRef = useRef(null);
  const isResponsive = variant === 'responsive';
  const effectiveMobileLayout =
    mobileLayout ?? (isResponsive ? MOBILE_LAYOUT_MODES.TABLE : MOBILE_LAYOUT_MODES.AUTO);
  const isMobileCards = useIsMobileTable(
    isInboxVariant(variant) || variant === 'results' ? MOBILE_LAYOUT_MODES.TABLE : effectiveMobileLayout,
    mobileBreakpoint,
    mobileContainerRef
  );
  const resolvedDesktopMinHeight = useStableTableHeight(scrollAreaRef, {
    enabled: preserveHeight && !isInboxVariant(variant) && variant !== 'results' && !isMobileCards,
    minHeight,
    rowCount: Array.isArray(data) ? data.length : 0,
    loading,
    error,
  });
  const rowMenu = useRowContextMenu(
    rowContextMenu,
    rowContextMenuLoading,
    rowContextMenuError,
    rowContextMenuEmpty
  );

  const hasError = Boolean(error || (Array.isArray(errorItems) && errorItems.length > 0));
  const sharedErrorProps = {
    errorItems,
    errorBgColor,
    errorIcon,
    errorIconSize,
    errorIconColor,
    errorIconBgColor,
    errorIconBorderColor,
    errorIconRingColor,
    errorTitle,
    errorTitleColor,
    errorDescription,
    errorDescriptionColor,
    errorCode,
    errorCodeBgColor,
    errorCodeTextColor,
    errorCodeBorderColor,
    errorPrimaryBgColor,
    errorPrimaryTextColor,
    errorSecondaryBgColor,
    errorSecondaryTextColor,
    errorSecondaryBorderColor,
    errorActions,
    errorRetryLabel,
  };

  const isB = variant === 'B';
  const isSpecialVariant = isInboxVariant(variant) || variant === 'results';
  const config = VARIANT_CONFIG[isB ? 'B' : isResponsive ? 'responsive' : 'A'];
  const styles = isB ? stylesB : stylesA;
  const colHeader = (col) => col.header ?? col.label;
  const visibleColumnCount = Math.max(
    1,
    Number(isResponsiveMobile ? responsiveMobileVisibleColumns : responsiveVisibleColumns) || 1
  );
  const visibleColumns = isResponsive ? columns.slice(0, visibleColumnCount) : columns;
  const overflowColumns = isResponsive ? columns.slice(visibleColumnCount) : [];
  const hasOverflowColumns = overflowColumns.length > 0;

  const filterDefaults = {
    filterMode,
    filterSelectionMode,
    filterShowChecks,
    filterIcon,
    filterChipIcon,
    showFilterChipIcon,
  };

  const activeFilterChips = useMemo(
    () =>
      !isSpecialVariant && showFilterChips
        ? collectActiveFilterChips(columns, colHeader, formatFilterChipLabel, filterDefaults)
        : [],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      isSpecialVariant,
      showFilterChips,
      columns,
      formatFilterChipLabel,
      filterMode,
      filterSelectionMode,
      filterShowChecks,
      filterIcon,
      filterChipIcon,
      showFilterChipIcon,
    ]
  );

  const columnSignature = [
    ...visibleColumns.map((col, idx) => String(col.key ?? col.accessor ?? idx)),
    ...(hasOverflowColumns ? ['__moreOptions'] : []),
    ...(expandable ? ['__expandable'] : []),
  ].join('|');

  const declaredWidths = [
    ...visibleColumns.map((col) => col.width ?? ''),
    ...(hasOverflowColumns ? [''] : []),
    ...(expandable ? [''] : []),
  ];

  const freezeColumnWidths = Boolean(isSpecialVariant || loading || hasError || !data || data.length === 0);

  useColumnWidthTransition({
    tableRef,
    scrollAreaRef,
    columnSignature,
    declaredWidths,
    explicitTableWidth: width,
    freezeWidths: freezeColumnWidths,
    data,
    loading,
    error: hasError ? error : null,
    transitionClassName: styles.columnsTransitioning,
  });

  useEffect(() => {
    if (!isResponsive || typeof window === 'undefined' || !window.matchMedia) return undefined;
    const query = window.matchMedia(`(max-width: ${responsiveBreakpoint}px)`);
    const sync = () => setIsResponsiveMobile(query.matches);
    sync();
    query.addEventListener?.('change', sync);
    return () => query.removeEventListener?.('change', sync);
  }, [isResponsive, responsiveBreakpoint]);
  if (isInboxVariant(variant)) {
    return (
      <InboxTable
        rows={rows}
        data={data}
        rowKey={rowKey}
        keyExtractor={keyExtractor}
        rowClassName={rowClassName}
        selectedIds={selectedIds}
        defaultSelectedIds={defaultSelectedIds}
        onSelectionChange={onSelectionChange}
        inboxTabs={inboxTabs}
        activeTabId={activeTabId}
        defaultActiveTabId={defaultActiveTabId}
        onTabChange={onTabChange}
        bulkActions={bulkActions}
        overflowActions={overflowActions}
        showBulkActionsWhenEmpty={showBulkActionsWhenEmpty}
        overflowOpen={overflowOpen}
        defaultOverflowOpen={defaultOverflowOpen}
        onOverflowOpenChange={onOverflowOpenChange}
        overflowLoading={overflowLoading}
        overflowError={overflowError}
        quickSelectLoading={quickSelectLoading}
        quickSelectError={quickSelectError}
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
        quickSelectOptions={quickSelectOptions}
        selectionBanner={selectionBanner}
        pagination={pagination}
        onRowClick={onRowClick}
        onStarToggle={onStarToggle}
        onImportantToggle={onImportantToggle}
        onCellChange={onCellChange}
        onAction={onAction}
        linkColor={linkColor}
        rowContextMenu={rowContextMenu}
        rowContextMenuLoading={rowContextMenuLoading}
        rowContextMenuLoadingVariant={rowContextMenuLoadingVariant}
        rowContextMenuLoadingSize={rowContextMenuLoadingSize}
        rowContextMenuLoadingText={rowContextMenuLoadingText}
        rowContextMenuLoadingProps={rowContextMenuLoadingProps}
        rowContextMenuError={rowContextMenuError}
        rowContextMenuEmpty={rowContextMenuEmpty}
        onRowContextAction={onRowContextAction}
        rowContextMenuProps={rowContextMenuProps}
        showColumnHeader={showInboxColumnHeader}
        columnLabels={inboxColumnLabels}
        columnFilters={inboxColumnFilters}
        columns={columnsProp}
        uiSchema={uiSchema}
        inboxColumnsMode={inboxColumnsMode}
        mobileLayout={mobileLayout ?? MOBILE_LAYOUT_MODES.AUTO}
        mobileBreakpoint={mobileBreakpoint}
        showMobileAvatar={showInboxMobileAvatar}
        showIndeterminate={showInboxIndeterminate}
        stickyToolbar={stickyToolbar}
        stickyToolbarOffset={stickyToolbarOffset}
        stickyHeader={stickyHeader}
        showFilterChips={showFilterChips}
        filterDefaults={{
          filterMode,
          filterSelectionMode,
          filterShowChecks,
          filterIcon,
          filterChipIcon,
          showFilterChipIcon,
        }}
        filterProps={{
          filterIcon,
          filterIconColor,
          filterActiveColor,
          showFilterCount,
          showFilterSelectAll,
          filterCountBgColor,
          filterCountTextColor,
          filterSearchable,
          filterCloseOnSelect,
          showFilterChipIcon,
          filterChipIcon,
          filterChipSize,
          filterChipVariant,
          clearFiltersLabel,
          clearFiltersIcon,
          clearColumnFilterLabel,
          selectAllFilterLabel,
          filterSearchPlaceholder,
          filterEmptyOptionsLabel,
          filterPopoverMaxHeight,
          filterPopoverZIndex,
          filterPopoverBgColor,
          filterPopoverBorderColor,
          filterPopoverTextColor,
          filterPopoverMutedColor,
          filterPopoverFooterBgColor,
          filterPopoverFooterBorderColor,
          filterOptionHoverBgColor,
          filterOptionSelectedBgColor,
          filterOptionSelectedTextColor,
          filterCheckBgColor,
          filterSelectAllColor,
          filterClearColumnColor,
          filterChipBgColor,
          filterChipTextColor,
          filterChipIconColor,
          filterChipBorderColor,
          filterChipDeleteIcon,
          filterChipDeleteIconColor,
          clearFiltersColor,
          filterButtonProps,
          filterPopoverProps,
          filterScrollBarProps,
          filterCheckProps,
          filterOptionButtonProps,
          filterSearchInputProps,
          filterSelectAllButtonProps,
          filterClearColumnButtonProps,
          filterChipProps,
          clearFiltersButtonProps,
        }}
        onClearAllFilters={onClearAllFilters}
        formatFilterChipLabel={formatFilterChipLabel}
        showTagsColumn={showInboxTagsColumn}
        showAttachments={showInboxAttachments}
        showRowActions={showInboxRowActions}
        footer={inboxFooter}
        showStar={showStar}
        showImportant={showImportant}
        starIcon={starIcon}
        starActiveIcon={starActiveIcon}
        starIconSize={starIconSize}
        importantIcon={importantIcon}
        importantActiveIcon={importantActiveIcon}
        importantIconSize={importantIconSize}
        quickSelectIcon={quickSelectIcon}
        overflowIcon={overflowIcon}
        prevPageIcon={prevPageIcon}
        nextPageIcon={nextPageIcon}
        submenuIcon={submenuIcon}
        showTooltips={showTooltips}
        tooltips={inboxTooltips}
        starTooltip={starTooltip}
        starActiveTooltip={starActiveTooltip}
        importantTooltip={importantTooltip}
        importantActiveTooltip={importantActiveTooltip}
        tooltipPosition={tooltipPosition}
        tooltipDelay={tooltipDelay}
        tooltipBgColor={tooltipBgColor}
        tooltipTextColor={tooltipTextColor}
        tooltipBorderColor={tooltipBorderColor}
        theme={theme}
        uiConfig={uiConfig}
        config={configProp}
        schema={schema}
        loading={loading}
        skeletonRows={skeletonRows}
        error={hasError ? (error || true) : null}
        errorStateProps={sharedErrorProps}
        onRetry={onRetry}
        emptyIcon={EmptyIcon}
        emptyMessage={emptyMessage}
        maxHeight={maxHeight}
        minHeight={minHeight}
        preserveHeight={preserveHeight}
        width={width}
        labels={inboxLabels}
        surfaceColor={surfaceColor}
        headerColor={headerColor}
        textColor={textColor}
        headingColor={headingColor}
        mutedTextColor={mutedTextColor}
        borderColor={borderColor}
        rowBorderColor={rowBorderColor}
        hoverColor={hoverColor}
        accentColor={accentColor}
        selectedBgColor={selectedBgColor}
        unreadBgColor={unreadBgColor}
        readBgColor={readBgColor}
        bannerBgColor={bannerBgColor}
        bannerBorderColor={bannerBorderColor}
        bannerTextColor={bannerTextColor}
        starColor={starColor}
        importantColor={importantColor}
        dangerColor={dangerColor}
        scrollBarProps={inboxScrollBarProps}
        menuPopoverProps={inboxMenuPopoverProps}
        segmentedControlProps={inboxSegmentedControlProps}
        bannerProps={inboxBannerProps}
        skeletonProps={inboxSkeletonProps}
        checkProps={inboxCheckProps}
        tooltipProps={inboxTooltipProps}
        className={className}
        style={style}
      />
    );
  }
  if (variant === 'results') {
    return <ResultsTable
      columns={columns} data={data} summary={summary} summaryLabel={summaryLabel}
      cellBgColor={cellBgColor} alternateCellBgColor={alternateCellBgColor} cellColor={cellColor}
      summaryBgColor={summaryBgColor} summaryTextColor={summaryTextColor}
      accentColor={accentColor}
      surfaceColor={surfaceColor} headerColor={headerColor} textColor={textColor}
      headingColor={headingColor} mutedTextColor={mutedTextColor} borderColor={borderColor}
      hoverColor={hoverColor} loading={loading} error={hasError ? (error || true) : null}
      errorStateProps={sharedErrorProps} onRetry={onRetry}
      emptyIcon={EmptyIcon} emptyMessage={emptyMessage} skeletonRows={skeletonRows}
      skeletonProps={resultsSkeletonProps} scrollBarProps={resultsScrollBarProps}
      keyExtractor={keyExtractor} rowClassName={rowClassName}
      rowKey={rowKey} onRowClick={onRowClick}
      rowContextMenu={rowContextMenu}
      rowContextMenuLoading={rowContextMenuLoading}
      rowContextMenuLoadingVariant={rowContextMenuLoadingVariant ?? popoverLoadingVariant}
      rowContextMenuLoadingSize={rowContextMenuLoadingSize ?? popoverLoadingSize}
      rowContextMenuLoadingText={rowContextMenuLoadingText ?? popoverLoadingText}
      rowContextMenuLoadingProps={rowContextMenuLoadingProps ?? popoverLoadingProps}
      rowContextMenuError={rowContextMenuError}
      rowContextMenuEmpty={rowContextMenuEmpty}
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
      onRowContextAction={onRowContextAction}
      rowContextMenuProps={rowContextMenuProps} theme={theme} onAction={onAction}
      mobileLayout={mobileLayout ?? MOBILE_LAYOUT_MODES.AUTO}
      mobileBreakpoint={mobileBreakpoint}
      mobileSectionTitle={mobileSectionTitle}
      mobileFooter={mobileFooter}
      showMobileFooter={showMobileFooter}
      stickyHeader={stickyHeader}
      maxHeight={maxHeight}
      minHeight={minHeight}
      preserveHeight={preserveHeight}
      width={width} className={className} style={style}
    />;
  }
  const p = config.prefix;
  const resolvedEmptyMessage = emptyMessage ?? config.emptyMessage;

  const handleRemoveFilterChip = (chipItem) => {
    removeSingleFilterValue(chipItem.filter, chipItem.value, chipItem.isMultiple);
  };

  const handleClearAllFilters = () => {
    if (typeof onClearAllFilters === 'function') {
      onClearAllFilters();
      return;
    }
    columns.forEach((col) => {
      if (!col?.filter) return;
      const { isMultiple } = resolveFilterBehavior(col.filter, filterDefaults);
      clearColumnFilterValue(col.filter, isMultiple);
    });
  };

  const toggleExpand = (key) => setExpandedKeys((prev) => ({ ...prev, [key]: !prev[key] }));

  const themeVars = {
    [`--${p}-surface`]: surfaceColor,
    [`--${p}-header`]: headerColor,
    [`--${p}-text`]: textColor,
    [`--${p}-heading-text`]: headingColor,
    [`--${p}-muted-text`]: mutedTextColor,
    [`--${p}-border`]: borderColor,
    [`--${p}-hover`]: hoverColor,
    [`--${p}-row-border`]: rowBorderColor,
    [`--${p}-badge-success-bg`]: badgeColors?.success?.bg,
    [`--${p}-badge-success-color`]: badgeColors?.success?.color,
    [`--${p}-badge-warning-bg`]: badgeColors?.warning?.bg,
    [`--${p}-badge-warning-color`]: badgeColors?.warning?.color,
    [`--${p}-badge-danger-bg`]: badgeColors?.danger?.bg,
    [`--${p}-badge-danger-color`]: badgeColors?.danger?.color,
    '--tableFooter-bg': scrollFooterBgColor ?? surfaceColor,
    '--tableFooter-border': scrollFooterBorderColor ?? borderColor,
    '--tableFooter-accent': scrollControlsColor,
    ...style,
  };

  const getBadgeOverrideClass = (type) => {
    if (type === 'success') return styles.badgeSuccess;
    if (type === 'warning') return styles.badgeWarning;
    if (type === 'danger') return styles.badgeDanger;
    return '';
  };

  const cellStyle = (col) => ({
    textAlign: col.align || 'left',
    width: col.width,
    minWidth: col.width,
    maxWidth: col.width,
  });

  const hasAnyColumnFilter = columns.some((col) => Boolean(col?.filter));
  const hasFilterChipsBar = showFilterChips && activeFilterChips.length > 0;
  // Mantenemos el contenedor raíz estable cuando hay columnas filtrables (aunque aún no
  // haya filtros activos) para no desmontar/remontar la tabla ni perder el anclaje del
  // MenuPopover cuando aparece la barra de chips al elegir el primer filtro.
  const needsRootWrapper = scrollFooter || hasFilterChipsBar || (showFilterChips && hasAnyColumnFilter);
  const wrapperClassName = `${styles[config.wrapper]} ${stickyFirstColumn ? styles.stickyFirstColumn : ''} ${stickyHeader ? styles.stickyHeader : ''} ${scrollFooter ? styles.withFooter : ''} ${needsRootWrapper ? '' : className}`.trim();
  const colSpan = visibleColumns.length + (hasOverflowColumns ? 1 : 0) + (expandable ? 1 : 0);

  const renderCell = (col, row, rowIndex) =>
    renderTableCell(col, row, rowIndex, {
      linkColor,
      theme,
      onCellChange,
      onAction,
      getBadgeOverrideClass,
      actionButtonsClassName: styles.actionButtons,
      actionIconClassName: styles.actionIcon,
      actionIconInvertClassName: styles.actionIconInvert,
    });

  const hasCustomErrorLoading =
    isB && errorLoadingProps && Object.keys(errorLoadingProps).length > 0;

  const renderError = () => (
    <tr>
      <td colSpan={colSpan} style={{ padding: 0 }}>
        {hasCustomErrorLoading ? (
          <div className={styles.centerSection}>
            <div style={{ marginBottom: '16px' }}>
              <Loading
                size="large"
                phrases={[
                  typeof error === 'string' ? error : (errorTitle || 'Error al cargar'),
                  'Revisando conexión',
                  'Por favor, intenta de nuevo',
                ]}
                {...errorLoadingProps}
              />
            </div>
          </div>
        ) : (
          <TableErrorState
            error={error}
            onRetry={onRetry}
            onAction={onAction}
            theme={theme}
            accentColor={accentColor}
            {...sharedErrorProps}
          />
        )}
      </td>
    </tr>
  );

  const renderRows = () =>
    data.map((row, rowIndex) => {
      const customKey = keyExtractor ? keyExtractor(row) : undefined;
      const key = customKey ?? (row[rowKey] || rowIndex);
      const isExpanded = !!expandedKeys[key];
      const canExpand = expandable?.rowExpandable ? expandable.rowExpandable(row) : true;
      // TableB históricamente mostraba cursor pointer en toda fila expandible (y, sin `expandable`,
      // en todas); TableA solo cuando hay onRowClick. Se conserva cada comportamiento.
      const pointer = onRowClick ? true : expandable ? canExpand : isB ? canExpand : false;

      return (
        <React.Fragment key={key}>
          <tr
            className={`${styles[config.row]} ${isExpanded ? styles.rowExpanded : ''} ${rowMenu.contextState?.rowKeyId === key ? styles.rowContextActive : ''} ${rowClassName ? rowClassName(row, rowIndex) : ''}`}
            onClick={() => {
              onRowClick?.(row, rowIndex);
              if ((expandable || isB) && canExpand) toggleExpand(key);
            }}
            onContextMenu={(e) => rowMenu.openAtPosition(e, row, rowIndex, key)}
            style={{ cursor: pointer ? 'pointer' : isB ? 'default' : undefined }}
          >
            {visibleColumns.map((col, colIndex) => (
              <td key={col.key ?? col.accessor ?? colIndex} style={cellStyle(col)}>
                {renderCell(col, row, rowIndex)}
              </td>
            ))}
            {hasOverflowColumns && (
              <td className={styles.moreOptionsCell}>
                <OverflowColumnsPopover
                  columns={overflowColumns}
                  row={row}
                  rowIndex={rowIndex}
                  getColumnLabel={colHeader}
                  renderCell={renderCell}
                  label={moreOptionsLabel}
                  icon={moreOptionsIcon}
                  maxHeight={moreOptionsMaxHeight}
                  iconColor={moreOptionsIconColor ?? mutedTextColor}
                  buttonBgColor={moreOptionsButtonBgColor}
                  buttonHoverBgColor={moreOptionsButtonHoverBgColor ?? hoverColor}
                  popoverBgColor={moreOptionsPopoverBgColor ?? surfaceColor}
                  popoverBorderColor={moreOptionsPopoverBorderColor ?? borderColor}
                  popoverTextColor={moreOptionsPopoverTextColor ?? textColor}
                  labelColor={moreOptionsLabelColor ?? headingColor ?? mutedTextColor}
                  dividerColor={moreOptionsDividerColor ?? borderColor}
                  buttonProps={moreOptionsButtonProps}
                  popoverProps={moreOptionsPopoverProps}
                  scrollBarProps={moreOptionsScrollBarProps}
                />
              </td>
            )}
            {expandable && (
              <td className={styles.expandCell}>
                {canExpand ? (
                  <div className={styles.expandIconWrapper}>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </div>
                ) : null}
              </td>
            )}
          </tr>
          {expandable && isExpanded && (
            <tr className={styles.expandedContentRow}>
              <td colSpan={colSpan} className={styles.expandedContentCell}>
                <div className={styles.expandedWrapper}>{expandable.expandedRowRender(row, rowIndex)}</div>
              </td>
            </tr>
          )}
        </React.Fragment>
      );
    });

  const table = (
    <ScrollBar
      horizontal
      vertical={stickyHeader}
      hideVerticalTrack
      maxHeight={stickyHeader ? maxHeight : undefined}
      scrollAreaRef={scrollAreaRef}
      hideHorizontalTrack={scrollFooter}
      className={wrapperClassName}
      style={{
        ...themeVars,
        ...(resolvedDesktopMinHeight ? { minHeight: resolvedDesktopMinHeight } : {}),
      }}
    >
      <table ref={tableRef} className={styles[config.table]} style={width ? { width } : undefined}>
        <thead>
          <tr>
            {visibleColumns.map((col, idx) => (
              <th key={col.key ?? col.accessor ?? idx} style={cellStyle(col)}>
                {col.filter ? (
                  <div
                    className={styles.headerFilterWrap}
                    style={{ justifyContent: col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start' }}
                  >
                    <span className={styles.headerTitle}>{colHeader(col)}</span>
                    <ColumnFilterPopover
                      columnLabel={colHeader(col)}
                      filter={col.filter}
                      tableDefaults={filterDefaults}
                      filterIcon={filterIcon}
                      filterIconColor={filterIconColor}
                      filterActiveColor={filterActiveColor}
                      showFilterCount={showFilterCount}
                      showFilterSelectAll={showFilterSelectAll}
                      filterCountBgColor={filterCountBgColor}
                      filterCountTextColor={filterCountTextColor}
                      filterSearchable={filterSearchable}
                      filterCloseOnSelect={filterCloseOnSelect}
                      popoverBgColor={filterPopoverBgColor ?? surfaceColor}
                      popoverBorderColor={filterPopoverBorderColor ?? borderColor}
                      popoverTextColor={filterPopoverTextColor ?? textColor}
                      popoverMutedColor={filterPopoverMutedColor ?? mutedTextColor}
                      popoverFooterBgColor={filterPopoverFooterBgColor}
                      popoverFooterBorderColor={filterPopoverFooterBorderColor}
                      optionHoverBgColor={filterOptionHoverBgColor ?? hoverColor}
                      optionSelectedBgColor={filterOptionSelectedBgColor}
                      optionSelectedTextColor={filterOptionSelectedTextColor}
                      checkBgColor={filterCheckBgColor}
                      selectAllColor={filterSelectAllColor}
                      clearColor={filterClearColumnColor ?? clearFiltersColor}
                      clearColumnLabel={clearColumnFilterLabel}
                      selectAllLabel={selectAllFilterLabel}
                      searchPlaceholder={filterSearchPlaceholder}
                      emptyOptionsLabel={filterEmptyOptionsLabel}
                      popoverMaxHeight={filterPopoverMaxHeight}
                      popoverZIndex={filterPopoverZIndex}
                      popoverOffsetTop={isB ? 18 : 10}
                      buttonClassName={styles.headerFilterBtn}
                      buttonProps={filterButtonProps}
                      popoverProps={filterPopoverProps}
                      scrollBarProps={filterScrollBarProps}
                      checkProps={filterCheckProps}
                      optionButtonProps={filterOptionButtonProps}
                      searchInputProps={filterSearchInputProps}
                      selectAllButtonProps={filterSelectAllButtonProps}
                      clearButtonProps={filterClearColumnButtonProps}
                    />
                  </div>
                ) : (
                  <span className={styles.headerTitle}>{colHeader(col)}</span>
                )}
              </th>
            ))}
            {hasOverflowColumns && (
              <th className={styles.moreOptionsHeader} aria-label={moreOptionsLabel}>
                <span className={styles.visuallyHidden}>{moreOptionsLabel}</span>
              </th>
            )}
            {expandable && <th className={styles.expandHeader}></th>}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: skeletonRows }).map((_, rowIdx) => (
              <tr key={`skeleton-${rowIdx}`} className={isB ? undefined : styles.row}>
                {visibleColumns.map((col, colIdx) => (
                  <td key={col.key ?? col.accessor ?? colIdx} style={cellStyle(col)}>
                    <Skeleton height="14px" width={col.align === 'right' || col.align === 'center' ? '60%' : '85%'} />
                  </td>
                ))}
                {hasOverflowColumns && <td className={styles.moreOptionsCell}><Skeleton height="28px" width="28px" /></td>}
                {expandable && <td className={styles.expandCell} />}
              </tr>
            ))
          ) : hasError ? (
            renderError()
          ) : (!data || data.length === 0) ? (
            <tr>
              <td colSpan={colSpan} style={{ padding: '1.5rem' }}>
                <div className={styles.emptyState}>
                  <EmptyIcon size={48} className={styles.emptyIcon} />
                  <p style={{ margin: 0 }}>{resolvedEmptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            renderRows()
          )}
        </tbody>
      </table>
    </ScrollBar>
  );

  const contextMenuNode = (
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
      errorIconColor={popoverErrorIconColor}
      errorText={popoverErrorText}
      errorTextColor={popoverErrorTextColor}
      onRetry={onPopoverRetry}
      retryLabel={popoverRetryLabel}
      empty={rowContextMenuEmpty}
      emptyIcon={popoverEmptyIcon}
      emptyIconColor={popoverEmptyIconColor}
      emptyText={popoverEmptyText}
      emptyTextColor={popoverEmptyTextColor}
      onClose={rowMenu.closeContextMenu}
      onRowContextAction={onRowContextAction}
      onAction={onAction}
      theme={theme}
      bgColor={surfaceColor}
      textColor={textColor}
      mutedColor={mutedTextColor}
      borderColor={borderColor}
      hoverBgColor={hoverColor}
      dangerColor={dangerColor}
      accentColor={accentColor}
      menuPopoverProps={rowContextMenuProps}
    />
  );

  if (isMobileCards) {
    return (
      <div ref={mobileContainerRef} style={{ width: width || '100%' }}>
        <MobileTableCards
          variant={isB ? 'B' : 'A'}
          columns={columns}
          data={data}
          renderCell={renderCell}
          keyExtractor={keyExtractor}
          rowKey={rowKey}
          rowClassName={rowClassName}
          loading={loading}
          skeletonRows={skeletonRows}
          error={hasError ? (error || true) : null}
          errorStateProps={sharedErrorProps}
          onRetry={onRetry}
          onAction={onAction}
          errorLoadingProps={errorLoadingProps}
          emptyIcon={EmptyIcon}
          emptyMessage={resolvedEmptyMessage}
          expandable={expandable}
          expandedKeys={expandedKeys}
          onToggleExpand={toggleExpand}
          onRowClick={onRowClick}
          rowMenu={rowMenu}
          activeFilterChips={activeFilterChips}
          showFilterChips={showFilterChips}
          onRemoveFilterChip={handleRemoveFilterChip}
          onClearAllFilters={handleClearAllFilters}
          filterDefaults={filterDefaults}
          filterProps={{
            filterIcon,
            filterIconColor,
            filterActiveColor,
            showFilterCount,
            showFilterSelectAll,
            filterCountBgColor,
            filterCountTextColor,
            filterSearchable,
            filterCloseOnSelect,
            showFilterChipIcon,
            filterChipIcon,
            filterChipSize,
            filterChipVariant,
            clearFiltersLabel,
            clearFiltersIcon,
            clearColumnFilterLabel,
            selectAllFilterLabel,
            filterSearchPlaceholder,
            filterEmptyOptionsLabel,
            filterPopoverMaxHeight,
            filterPopoverZIndex,
            filterPopoverBgColor,
            filterPopoverBorderColor,
            filterPopoverTextColor,
            filterPopoverMutedColor,
            filterPopoverFooterBgColor,
            filterPopoverFooterBorderColor,
            filterOptionHoverBgColor,
            filterOptionSelectedBgColor,
            filterOptionSelectedTextColor,
            filterCheckBgColor,
            filterSelectAllColor,
            filterClearColumnColor,
            filterChipBgColor,
            filterChipTextColor,
            filterChipIconColor,
            filterChipBorderColor,
            filterChipDeleteIcon,
            filterChipDeleteIconColor,
            clearFiltersColor,
            filterButtonProps,
            filterPopoverProps,
            filterScrollBarProps,
            filterCheckProps,
            filterOptionButtonProps,
            filterSearchInputProps,
            filterSelectAllButtonProps,
            filterClearColumnButtonProps,
            filterChipProps,
            clearFiltersButtonProps,
          }}
          showMobileCount={showMobileCount}
          mobileCountLabel={mobileCountLabel}
          mobileFooter={mobileFooter}
          showMobileFooter={showMobileFooter}
          maxHeight={stickyHeader ? maxHeight : undefined}
          minHeight={minHeight}
          preserveHeight={preserveHeight}
          theme={theme}
          surfaceColor={surfaceColor}
          headerColor={headerColor}
          textColor={textColor}
          headingColor={headingColor}
          mutedTextColor={mutedTextColor}
          borderColor={borderColor}
          rowBorderColor={rowBorderColor}
          hoverColor={hoverColor}
          accentColor={accentColor}
          className={className}
          style={style}
        />
        {contextMenuNode}
      </div>
    );
  }

  if (!needsRootWrapper) {
    return (
      <div ref={mobileContainerRef} style={{ width: width || '100%' }}>
        {table}
        {contextMenuNode}
      </div>
    );
  }

  return (
    <div ref={mobileContainerRef} className={`${styles.root} ${className}`.trim()} style={themeVars}>
      {hasFilterChipsBar && (
        <ActiveFiltersBar
          chips={activeFilterChips}
          onRemoveChip={handleRemoveFilterChip}
          onClearAll={handleClearAllFilters}
          clearLabel={clearFiltersLabel}
          clearIcon={clearFiltersIcon}
          chipIcon={filterChipIcon ?? filterIcon}
          showChipIcon={showFilterChipIcon}
          chipSize={filterChipSize}
          chipVariant={filterChipVariant}
          chipBgColor={
            filterChipBgColor ??
            (surfaceColor ? `color-mix(in srgb, ${filterActiveColor} 16%, ${surfaceColor})` : undefined)
          }
          chipTextColor={filterChipTextColor ?? (surfaceColor ? filterActiveColor : undefined)}
          chipIconColor={filterChipIconColor ?? filterChipTextColor ?? (surfaceColor ? filterActiveColor : undefined)}
          chipBorderColor={
            filterChipBorderColor ??
            (surfaceColor ? `color-mix(in srgb, ${filterActiveColor} 45%, ${borderColor || surfaceColor})` : undefined)
          }
          chipDeleteIcon={filterChipDeleteIcon}
          chipDeleteIconColor={
            filterChipDeleteIconColor ?? filterChipTextColor ?? (surfaceColor ? filterActiveColor : undefined)
          }
          clearColor={clearFiltersColor ?? (surfaceColor ? filterActiveColor : undefined)}
          clearHoverBgColor={hoverColor}
          chipProps={filterChipProps}
          clearButtonProps={clearFiltersButtonProps}
        />
      )}
      {table}
      {scrollFooter && (
        <TableScrollFooter
          scrollAreaRef={scrollAreaRef}
          controlsColor={scrollControlsColor}
          leftLabel={scrollLeftLabel}
          rightLabel={scrollRightLabel}
          sliderLabel={scrollSliderLabel}
        />
      )}
      {contextMenuNode}
    </div>
  );
};

Table.VARIANTS = { A: 'A', B: 'B', RESULTS: 'results', RESPONSIVE: 'responsive', INBOX: 'inbox', MAIL: 'mail' };
Table.FILTER_MODES = FILTER_MODES;
Table.FILTER_SELECTION_MODES = FILTER_SELECTION_MODES;

export default Table;
