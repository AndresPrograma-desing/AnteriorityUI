import React, { useRef } from 'react';
import { ChevronDown, ChevronUp, Inbox, MoreVertical } from 'lucide-react';
import Button from '../../../Button/index';
import Loading from '../../../Loading/index';
import ScrollBar from '../../../ScrollBar/index';
import Skeleton from '../../../Skeleton/index';
import Text from '../../../Text/index';
import TableErrorState from '../TableErrorState/index';
import useStableTableHeight from '../../useStableTableHeight';
import { DEFAULT_MIN_HEIGHT } from '../../constants';
import ActiveFiltersBar from '../ActiveFiltersBar/index';
import ColumnFilterPopover from '../ColumnFilterPopover/index';
import {
  DEFAULT_MOBILE_ACTIONS_ARIA,
  DEFAULT_MOBILE_CARD_SKELETON_ROWS,
  DEFAULT_MOBILE_EMPTY_MESSAGE,
} from './constants';
import {
  formatMobileCountLabel,
  formatMobileFooterText,
  getMobileColHeader,
  resolveMobileCardTheme,
  splitMobileCardColumns,
} from './utils';
import styles from './index.module.css';

const MobileTableCards = ({
  variant = 'A',
  columns = [],
  data = [],
  renderCell,
  keyExtractor,
  rowKey = 'id',
  rowClassName,
  loading = false,
  skeletonRows = DEFAULT_MOBILE_CARD_SKELETON_ROWS,
  error = null,
  errorStateProps = {},
  onRetry,
  onAction,
  errorLoadingProps = {},
  emptyIcon: EmptyIcon = Inbox,
  emptyMessage = DEFAULT_MOBILE_EMPTY_MESSAGE,
  expandable,
  expandedKeys = {},
  onToggleExpand,
  onRowClick,
  rowMenu,
  activeFilterChips = [],
  showFilterChips = true,
  onRemoveFilterChip,
  onClearAllFilters,
  filterDefaults = {},
  filterProps = {},
  showMobileCount = true,
  mobileCountLabel,
  mobileFooter,
  showMobileFooter = true,
  maxHeight,
  minHeight = DEFAULT_MIN_HEIGHT,
  preserveHeight = true,
  theme,
  surfaceColor,
  headerColor,
  textColor,
  headingColor,
  mutedTextColor,
  borderColor,
  rowBorderColor,
  hoverColor,
  accentColor,
  className = '',
  style,
}) => {
  const isVariantB = variant === 'B';
  const bodyAreaRef = useRef(null);
  const resolvedMinHeight = useStableTableHeight(bodyAreaRef, {
    enabled: preserveHeight,
    minHeight,
    rowCount: Array.isArray(data) ? data.length : 0,
    loading,
    error,
  });
  const colors = resolveMobileCardTheme({
    theme,
    surfaceColor,
    headerColor,
    textColor,
    headingColor,
    mutedTextColor,
    borderColor,
    rowBorderColor,
    hoverColor,
    accentColor,
  });

  const {
    checkCol,
    primaryCol,
    headerBadgeCol,
    bodyCols,
    actionCols,
    filterCols,
  } = splitMobileCardColumns(columns, isVariantB);

  const rootStyle = {
    '--mtc-canvas': colors.canvas,
    '--mtc-surface': colors.surface,
    '--mtc-header': colors.headerBg,
    '--mtc-text': colors.text,
    '--mtc-heading': colors.heading,
    '--mtc-muted': colors.muted,
    '--mtc-border': colors.border,
    '--mtc-divider': colors.divider,
    '--mtc-hover': colors.hover,
    '--mtc-accent': colors.accent,
    '--mtc-accent-soft': colors.accentSoft,
    '--mtc-accent-border': colors.accentBorder,
    ...style,
  };

  const countText = showMobileCount
    ? formatMobileCountLabel(data.length, isVariantB, mobileCountLabel)
    : null;
  const footerContent =
    showMobileFooter && !loading && !error && data.length > 0
      ? formatMobileFooterText(data.length, mobileFooter)
      : null;

  const renderCellSafe = (col, row, rowIndex) => {
    const rendered = renderCell(col, row, rowIndex);
    if (rendered === null || rendered === undefined || rendered === '') {
      return <Text variant="caption" color={colors.muted}>—</Text>;
    }
    if (typeof rendered === 'string' || typeof rendered === 'number') {
      return <Text variant="inherit" truncate tooltip>{String(rendered)}</Text>;
    }
    return rendered;
  };

  return (
    <div className={`${styles.root} ${className}`.trim()} style={rootStyle}>
      {(filterCols.length > 0 || (showFilterChips && activeFilterChips.length > 0) || countText) && (
        <div className={styles.topBar}>
          {filterCols.length > 0 && (
            <div className={styles.filtersBar}>
              {filterCols.map((col, idx) => {
                const label = getMobileColHeader(col);
                return (
                  <div key={col.key ?? col.accessor ?? idx} className={styles.filterPill}>
                    <Text variant="caption" noWrap>{label}</Text>
                    <ColumnFilterPopover
                      columnLabel={label}
                      filter={col.filter}
                      tableDefaults={filterDefaults}
                      filterIcon={filterProps.filterIcon}
                      filterIconColor={filterProps.filterIconColor ?? colors.muted}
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
                      popoverMutedColor={filterProps.filterPopoverMutedColor ?? colors.muted}
                      popoverFooterBgColor={filterProps.filterPopoverFooterBgColor}
                      popoverFooterBorderColor={filterProps.filterPopoverFooterBorderColor}
                      optionHoverBgColor={filterProps.filterOptionHoverBgColor ?? colors.hover}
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
                      buttonClassName={styles.filterPillBtn}
                      buttonProps={filterProps.filterButtonProps}
                      popoverProps={filterProps.filterPopoverProps}
                      scrollBarProps={filterProps.filterScrollBarProps}
                      checkProps={filterProps.filterCheckProps}
                      optionButtonProps={filterProps.filterOptionButtonProps}
                      searchInputProps={filterProps.filterSearchInputProps}
                      selectAllButtonProps={filterProps.filterSelectAllButtonProps}
                      clearButtonProps={filterProps.filterClearColumnButtonProps}
                    />
                  </div>
                );
              })}
            </div>
          )}

          {showFilterChips && activeFilterChips.length > 0 && (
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
              chipBgColor={filterProps.filterChipBgColor}
              chipTextColor={filterProps.filterChipTextColor}
              chipIconColor={filterProps.filterChipIconColor}
              chipBorderColor={filterProps.filterChipBorderColor}
              chipDeleteIcon={filterProps.filterChipDeleteIcon}
              chipDeleteIconColor={filterProps.filterChipDeleteIconColor}
              clearColor={filterProps.clearFiltersColor}
              clearHoverBgColor={colors.hover}
              chipProps={filterProps.filterChipProps}
              clearButtonProps={filterProps.clearFiltersButtonProps}
            />
          )}

          {countText && !loading && !error && (
            <Text variant="caption" className={styles.countLabel}>
              {countText}
            </Text>
          )}
        </div>
      )}

      <div
        ref={bodyAreaRef}
        className={styles.bodyArea}
        style={resolvedMinHeight ? { minHeight: resolvedMinHeight } : undefined}
      >
        {loading ? (
        <div className={styles.list}>
          {Array.from({ length: Math.min(skeletonRows, 5) }, (_, idx) => (
            <div key={`skeleton-card-${idx}`} className={styles.card}>
              <div className={`${styles.cardHeader} ${isVariantB ? styles.cardHeaderB : styles.cardHeaderA}`}>
                <Skeleton width="46%" height="18px" radius="6px" />
                <Skeleton width="58px" height="24px" radius="999px" />
              </div>
              <div className={styles.cardBody}>
                <div className={styles.kvRow}>
                  <Skeleton width="28%" height="12px" radius="4px" />
                  <Skeleton width="34%" height="14px" radius="4px" />
                </div>
                <div className={styles.kvRow}>
                  <Skeleton width="32%" height="12px" radius="4px" />
                  <Skeleton width="28%" height="20px" radius="999px" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className={styles.stateBox}>
          {isVariantB && errorLoadingProps && Object.keys(errorLoadingProps).length > 0 ? (
            <Loading
              size="medium"
              phrases={[
                typeof error === 'string' ? error : (errorStateProps.errorTitle || 'Error al cargar'),
                'Revisando conexión',
                'Por favor, intenta de nuevo',
              ]}
              {...errorLoadingProps}
            />
          ) : (
            <TableErrorState
              error={error}
              onRetry={onRetry}
              onAction={onAction}
              theme={theme}
              accentColor={colors.accent}
              style={{ padding: '20px 8px' }}
              {...errorStateProps}
            />
          )}
        </div>
      ) : data.length === 0 ? (
        <div className={styles.stateBox}>
          <EmptyIcon size={28} color={colors.muted} aria-hidden="true" />
          <Text variant="body" color={colors.muted}>{emptyMessage}</Text>
        </div>
      ) : (
        <ScrollBar vertical horizontal={false} maxHeight={maxHeight}>
          <div className={styles.list} role="list">
            {data.map((row, rowIndex) => {
              const customKey = keyExtractor ? keyExtractor(row) : undefined;
              const key = customKey ?? (row?.[rowKey] ?? rowIndex);
              const isExpanded = Boolean(expandedKeys[key]);
              const canExpand = expandable?.rowExpandable ? expandable.rowExpandable(row) : true;
              const isClickable = Boolean(onRowClick || (expandable && canExpand));
              const isContextActive = rowMenu?.contextState?.rowKeyId === key;

              return (
                <div
                  key={key}
                  role="listitem"
                  className={`${styles.card} ${isClickable ? styles.cardClickable : ''} ${
                    isContextActive ? styles.cardContextActive : ''
                  } ${rowClassName ? rowClassName(row, rowIndex) : ''}`.trim()}
                  onClick={() => {
                    onRowClick?.(row, rowIndex);
                    if (expandable && canExpand) onToggleExpand?.(key);
                  }}
                  onContextMenu={(e) => rowMenu?.openAtPosition?.(e, row, rowIndex, key)}
                >
                  <div
                    className={`${styles.cardHeader} ${
                      isVariantB ? styles.cardHeaderB : styles.cardHeaderA
                    }`}
                  >
                    <div className={styles.cardHeaderLeft}>
                      {checkCol && checkCol !== primaryCol && (
                        <div onClick={(e) => e.stopPropagation()}>
                          {renderCell(checkCol, row, rowIndex)}
                        </div>
                      )}
                      {primaryCol && (
                        <div className={styles.cardTitle}>
                          {renderCellSafe(primaryCol, row, rowIndex)}
                        </div>
                      )}
                    </div>

                    <div className={styles.cardHeaderRight}>
                      {headerBadgeCol && renderCell(headerBadgeCol, row, rowIndex)}
                      {rowMenu?.enabled && (
                        <Button
                          variant="ghost"
                          size="small"
                          className={styles.moreBtn}
                          aria-label={DEFAULT_MOBILE_ACTIONS_ARIA}
                          onClick={(e) => {
                            e.stopPropagation();
                            rowMenu.openAtElement(e, row, rowIndex, key);
                          }}
                          icon={() => <MoreVertical size={15} />}
                        />
                      )}
                      {expandable && canExpand && (
                        <Button
                          variant="ghost"
                          size="small"
                          className={styles.moreBtn}
                          aria-label={isExpanded ? 'Contraer detalle' : 'Expandir detalle'}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleExpand?.(key);
                          }}
                          icon={() => (isExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />)}
                        />
                      )}
                    </div>
                  </div>

                  {bodyCols.length > 0 && (
                    <div className={styles.cardBody}>
                      {bodyCols.map((col, colIndex) => (
                        <div key={col.key ?? col.accessor ?? colIndex} className={styles.kvRow}>
                          <Text variant="caption" truncate className={styles.kvLabel}>
                            {getMobileColHeader(col)}
                          </Text>
                          <div className={styles.kvValue}>
                            {renderCellSafe(col, row, rowIndex)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {actionCols.length > 0 && (
                    <div className={styles.cardFooter} onClick={(e) => e.stopPropagation()}>
                      {actionCols.map((col, colIndex) => (
                        <React.Fragment key={col.key ?? col.accessor ?? colIndex}>
                          {renderCell(col, row, rowIndex)}
                        </React.Fragment>
                      ))}
                    </div>
                  )}

                  {expandable && isExpanded && (
                    <div className={styles.expandedSection}>
                      {expandable.expandedRowRender(row, rowIndex)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </ScrollBar>
      )}
      </div>

      {footerContent && (
        <div className={styles.footerNote}>
          {typeof footerContent === 'string' || typeof footerContent === 'number' ? (
            <Text variant="caption" color={colors.muted}>{footerContent}</Text>
          ) : (
            footerContent
          )}
        </div>
      )}
    </div>
  );
};

export default MobileTableCards;
