import React, { useRef } from 'react';
import ScrollBar from '../../../ScrollBar';
import Skeleton from '../../../Skeleton/index';
import useIsMobileTable from '../../useIsMobileTable';
import useStableTableHeight from '../../useStableTableHeight';
import { DEFAULT_MIN_HEIGHT, DEFAULT_MOBILE_BREAKPOINT, MOBILE_LAYOUT_MODES } from '../../constants';
import RowContextMenu, { useRowContextMenu } from '../RowContextMenu/index';
import TableErrorState from '../TableErrorState/index';
import ResultsMobileView from './components/ResultsMobileView/index';
import styles from './index.module.css';

const resolve = (option, row, rowIndex, column) =>
  typeof option === 'function' ? option(row, rowIndex, column) : option;

const displayValue = (column, row, index) => {
  const value = row?.[column.accessor ?? column.key];
  if (column.render) return column.render(row, index);
  if (column.formatValue) return column.formatValue(value, row, index);
  if (value == null || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (column.type === 'number' && typeof value === 'number')
    return new Intl.NumberFormat(column.locale ?? 'es-AR', column.numberFormat).format(value);
  return typeof value === 'object' ? JSON.stringify(value) : value;
};

const ResultsTable = ({
  columns, data, summary, summaryLabel, cellBgColor, alternateCellBgColor, cellColor,
  summaryBgColor, summaryTextColor, accentColor, surfaceColor, headerColor, textColor,
  headingColor, mutedTextColor, borderColor, hoverColor, loading, error,
  errorStateProps = {},
  onRetry, emptyIcon: EmptyIcon, emptyMessage, skeletonRows, skeletonProps,
  scrollBarProps, keyExtractor, rowClassName, rowKey, onRowClick,
  rowContextMenu,
  rowContextMenuLoading,
  rowContextMenuLoadingVariant,
  rowContextMenuLoadingSize,
  rowContextMenuLoadingText,
  rowContextMenuLoadingProps,
  rowContextMenuError,
  rowContextMenuEmpty,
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
  onRowContextAction,
  rowContextMenuProps,
  theme,
  onAction,
  mobileLayout = MOBILE_LAYOUT_MODES.AUTO,
  mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT,
  mobileSectionTitle,
  mobileFooter,
  showMobileFooter = true,
  stickyHeader, maxHeight, minHeight = DEFAULT_MIN_HEIGHT, preserveHeight = true, width, className, style,
}) => {
  const containerRef = useRef(null);
  const desktopWrapperRef = useRef(null);
  const isMobile = useIsMobileTable(mobileLayout, mobileBreakpoint, containerRef);
  const resolvedDesktopMinHeight = useStableTableHeight(desktopWrapperRef, {
    enabled: preserveHeight && !isMobile,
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
  const { className: scrollBarClassName = '', style: scrollBarStyle, ...otherScrollBarProps } = scrollBarProps ?? {};
  const vars = {
    ...(surfaceColor && { '--results-surface': surfaceColor }),
    ...(headerColor && { '--results-header': headerColor }),
    ...(textColor && { '--results-text': textColor }),
    ...(headingColor && { '--results-heading': headingColor }),
    ...(mutedTextColor && { '--results-muted': mutedTextColor }),
    ...(borderColor && { '--results-border': borderColor }),
    ...(hoverColor && { '--results-hover': hoverColor }),
    ...(cellBgColor && typeof cellBgColor !== 'function' && { '--results-cell': cellBgColor }),
    ...(alternateCellBgColor && { '--results-cell-alt': alternateCellBgColor }),
    ...(!alternateCellBgColor && cellBgColor && typeof cellBgColor !== 'function' && { '--results-cell-alt': cellBgColor }),
    ...(cellColor && typeof cellColor !== 'function' && { '--results-cell-text': cellColor }),
    ...(summaryBgColor && { '--results-summary': summaryBgColor }),
    ...(summaryTextColor && { '--results-summary-text': summaryTextColor }),
    ...(accentColor && { '--results-accent': accentColor }),
    ...style,
  };

  const cell = (column, row, index, isSummary = false) => {
    const bg = resolve(column.cellBgColor ?? cellBgColor, row, index, column);
    const color = resolve(column.cellColor ?? cellColor, row, index, column);
    const ActionIcon = column.action?.icon;
    const secondary = column.secondaryKey ? row?.[column.secondaryKey] : undefined;
    return (
      <td key={column.key ?? column.accessor} style={{ width: column.width, minWidth: column.width }}>
        <div className={isSummary ? styles.summaryCell : styles.cell} style={{
          ...(!isSummary && bg && { backgroundColor: bg }),
          ...(!isSummary && color && { color }),
        }}>
          <span className={styles.cellContent}>
            <span className={styles.value}>{isSummary && row?.[column.accessor ?? column.key] == null && column === columns[0]
              ? summaryLabel : displayValue(column, row, index)}</span>
            {!isSummary && secondary != null && <span className={styles.secondary}>{secondary}</span>}
          </span>
          {!isSummary && ActionIcon && (
            <button type="button" className={styles.action}
              aria-label={column.action.label} onClick={(event) => {
                event.stopPropagation();
                column.action.onClick?.(row, index, column);
              }}>
              <ActionIcon size={18} />
            </button>
          )}
        </div>
      </td>
    );
  };

  const contextMenuEl = (
    <RowContextMenu
      contextState={rowMenu.contextState}
      rowContextMenu={rowContextMenu}
      loading={rowContextMenuLoading}
      loadingVariant={rowContextMenuLoadingVariant}
      loadingSize={rowContextMenuLoadingSize}
      loadingText={rowContextMenuLoadingText}
      loadingProps={rowContextMenuLoadingProps}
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
      accentColor={accentColor}
      menuPopoverProps={rowContextMenuProps}
    />
  );

  if (isMobile) {
    return (
      <div ref={containerRef} style={{ width: width || '100%' }}>
        <ResultsMobileView
          columns={columns}
          data={data}
          summary={summary}
          summaryLabel={summaryLabel}
          cellBgColor={cellBgColor}
          cellColor={cellColor}
          loading={loading}
          error={error}
          errorStateProps={errorStateProps}
          onRetry={onRetry}
          onAction={onAction}
          theme={theme}
          accentColor={accentColor}
          emptyIcon={EmptyIcon}
          emptyMessage={emptyMessage}
          skeletonRows={skeletonRows}
          skeletonProps={skeletonProps}
          scrollBarProps={otherScrollBarProps}
          keyExtractor={keyExtractor}
          rowClassName={rowClassName}
          rowKey={rowKey}
          onRowClick={onRowClick}
          rowMenu={rowMenu}
          mobileSectionTitle={mobileSectionTitle}
          mobileFooter={mobileFooter}
          showMobileFooter={showMobileFooter}
          maxHeight={stickyHeader ? maxHeight : undefined}
          minHeight={minHeight}
          preserveHeight={preserveHeight}
          vars={{ ...vars, ...scrollBarStyle }}
          className={`${className} ${scrollBarClassName}`.trim()}
        />
        {contextMenuEl}
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{ width: width || '100%' }}>
      <ScrollBar
        horizontal
        vertical={stickyHeader}
        maxHeight={stickyHeader ? maxHeight : undefined}
        scrollAreaRef={desktopWrapperRef}
        className={`${styles.wrapper} ${className} ${scrollBarClassName}`.trim()}
        style={{
          ...vars,
          ...scrollBarStyle,
          ...(resolvedDesktopMinHeight ? { minHeight: resolvedDesktopMinHeight } : {}),
        }}
        {...otherScrollBarProps}
      >
        <table className={styles.table} style={width ? { width } : undefined}>
          <thead className={stickyHeader ? styles.sticky : undefined}>
            <tr>
              {columns.map((column, index) => (
                <th key={column.key ?? column.accessor ?? index} scope="col" style={{ width: column.width, minWidth: column.width }}>
                  <span>{column.header ?? column.label}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {summary && <tr className={styles.summaryRow}>{columns.map((column) => cell(column, summary, -1, true))}</tr>}
            {loading ? (
              Array.from({ length: skeletonRows }, (_, index) => (
                <tr key={index}>
                  {columns.map((column, columnIndex) => (
                    <td key={column.key ?? column.accessor ?? columnIndex}>
                      <div className={styles.cell}><Skeleton height="20px" width="75%" {...skeletonProps} /></div>
                    </td>
                  ))}
                </tr>
              ))
            ) : error ? (
              <tr>
                <td colSpan={columns.length} style={{ padding: 0 }}>
                  <TableErrorState
                    error={error}
                    onRetry={onRetry}
                    onAction={onAction}
                    theme={theme}
                    accentColor={accentColor}
                    {...errorStateProps}
                  />
                </td>
              </tr>
            ) : data.length ? (
              data.map((row, index) => {
                const rKey = keyExtractor?.(row) ?? row[rowKey] ?? index;
                return (
                  <tr
                    key={rKey}
                    className={`${onRowClick ? styles.clickable : ''} ${rowMenu.contextState?.rowKeyId === rKey ? styles.rowContextActive : ''} ${rowClassName?.(row, index) ?? ''}`.trim()}
                    onClick={() => onRowClick?.(row, index)}
                    onContextMenu={(e) => rowMenu.openAtPosition(e, row, index, rKey)}
                  >
                    {columns.map((column) => cell(column, row, index))}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={columns.length} className={styles.message}>
                  <EmptyIcon size={28} aria-hidden="true" /> {emptyMessage ?? 'No hay resultados disponibles'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </ScrollBar>
      {contextMenuEl}
    </div>
  );
};

export default ResultsTable;
