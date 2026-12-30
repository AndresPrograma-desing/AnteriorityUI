import React, { useRef } from 'react';
import { MoreVertical } from 'lucide-react';
import Button from '../../../../../Button/index';
import Chip from '../../../../../Chip/index';
import ScrollBar from '../../../../../ScrollBar/index';
import Skeleton from '../../../../../Skeleton/index';
import Text from '../../../../../Text/index';
import TableErrorState from '../../../TableErrorState/index';
import useStableTableHeight from '../../../../useStableTableHeight';
import { DEFAULT_MIN_HEIGHT } from '../../../../constants';
import {
  DEFAULT_RESULTS_MOBILE_ACTIONS_ARIA,
  DEFAULT_RESULTS_MOBILE_EMPTY,
} from './constants';
import {
  formatResultsDisplayValue,
  formatResultsMobileFooter,
  formatResultsSectionTitle,
  resolveResultsOption,
  splitResultsMobileColumns,
} from './utils';
import styles from './index.module.css';

const ResultsMobileView = ({
  columns = [],
  data = [],
  summary,
  summaryLabel = 'Total',
  cellBgColor,
  cellColor,
  loading = false,
  error = null,
  errorStateProps = {},
  onRetry,
  onAction,
  theme,
  accentColor,
  emptyIcon: EmptyIcon,
  emptyMessage = DEFAULT_RESULTS_MOBILE_EMPTY,
  skeletonRows = 3,
  skeletonProps,
  scrollBarProps,
  keyExtractor,
  rowClassName,
  rowKey = 'id',
  onRowClick,
  rowMenu,
  mobileSectionTitle,
  mobileFooter,
  showMobileFooter = true,
  maxHeight,
  minHeight = DEFAULT_MIN_HEIGHT,
  preserveHeight = true,
  vars,
  className = '',
}) => {
  const cardsBodyRef = useRef(null);
  const resolvedMinHeight = useStableTableHeight(cardsBodyRef, {
    enabled: preserveHeight,
    minHeight,
    rowCount: Array.isArray(data) ? data.length : 0,
    loading,
    error,
  });
  const { primaryCol, statusCol, metricCols } = splitResultsMobileColumns(columns);
  const summaryMetrics = columns.slice(1);
  const summaryHeading =
    summary && primaryCol
      ? (summary?.[primaryCol.accessor ?? primaryCol.key] ?? summaryLabel)
      : summaryLabel;
  const summaryBadgeValue =
    summary && statusCol
      ? formatResultsDisplayValue(statusCol, summary, -1)
      : null;

  const sectionLabel = formatResultsSectionTitle(data.length, mobileSectionTitle);
  const footerContent =
    showMobileFooter && !loading && !error && data.length > 0
      ? formatResultsMobileFooter(data.length, mobileFooter)
      : null;

  return (
    <div className={`${styles.root} ${className}`.trim()} style={vars}>
      {summary && (
        <div className={styles.summaryCard}>
          <div className={styles.summaryHeader}>
            <div className={styles.summaryTitleWrap}>
              <Text variant="inherit" truncate className={styles.summaryTitle}>
                {summaryHeading}
              </Text>
            </div>
            {summaryBadgeValue && (
              <Chip
                label={String(summaryBadgeValue)}
                variant="soft"
                size="small"
                radius="999px"
                style={{ minHeight: 22, padding: '2px 10px', fontSize: '0.72rem' }}
              />
            )}
          </div>

          {summaryMetrics.length > 0 && (
            <div className={styles.summaryGrid}>
              {summaryMetrics.map((col, idx) => (
                <div key={col.key ?? col.accessor ?? idx} className={styles.summaryTile}>
                  <Text variant="caption" truncate className={styles.summaryTileLabel}>
                    {col.header ?? col.label}
                  </Text>
                  <Text variant="inherit" truncate className={styles.summaryTileValue}>
                    {formatResultsDisplayValue(col, summary, -1)}
                  </Text>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!loading && !error && data.length > 0 && (
        <Text variant="caption" className={styles.sectionTitle}>
          {sectionLabel}
        </Text>
      )}

      <div
        ref={cardsBodyRef}
        className={styles.bodyArea}
        style={resolvedMinHeight ? { minHeight: resolvedMinHeight } : undefined}
      >
        {loading ? (
        <div className={styles.cardsList}>
          {Array.from({ length: Math.min(skeletonRows, 4) }, (_, idx) => (
            <div key={`res-skel-${idx}`} className={styles.card}>
              <div className={styles.cardHeader}>
                <div className={styles.cardTitleCol}>
                  <Skeleton width="55%" height="16px" radius="5px" {...skeletonProps} />
                  <Skeleton width="30%" height="12px" radius="4px" {...skeletonProps} />
                </div>
                <Skeleton width="64px" height="22px" radius="999px" {...skeletonProps} />
              </div>
              <div className={styles.metricsRow}>
                <div className={styles.metricItem}>
                  <Skeleton width="50%" height="11px" radius="4px" {...skeletonProps} />
                  <Skeleton width="72%" height="16px" radius="4px" {...skeletonProps} />
                </div>
                <div className={styles.metricItem}>
                  <Skeleton width="45%" height="11px" radius="4px" {...skeletonProps} />
                  <Skeleton width="60%" height="16px" radius="4px" {...skeletonProps} />
                </div>
                <div className={styles.metricItem}>
                  <Skeleton width="60%" height="11px" radius="4px" {...skeletonProps} />
                  <Skeleton width="75%" height="16px" radius="4px" {...skeletonProps} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className={styles.stateBox}>
          <TableErrorState
            error={error}
            onRetry={onRetry}
            onAction={onAction}
            theme={theme}
            accentColor={accentColor}
            style={{ padding: '20px 8px' }}
            {...errorStateProps}
          />
        </div>
      ) : data.length === 0 ? (
        <div className={styles.stateBox}>
          {EmptyIcon && <EmptyIcon size={26} aria-hidden="true" />}
          <Text variant="body">{emptyMessage}</Text>
        </div>
      ) : (
        <ScrollBar vertical horizontal={false} maxHeight={maxHeight} {...scrollBarProps}>
          <div className={styles.cardsList} role="list">
            {data.map((row, rowIndex) => {
              const rKey = keyExtractor?.(row) ?? row?.[rowKey] ?? rowIndex;
              const PrimaryActionIcon = primaryCol?.action?.icon;
              const secondaryVal = primaryCol?.secondaryKey ? row?.[primaryCol.secondaryKey] : undefined;
              const statusBg = statusCol
                ? resolveResultsOption(statusCol.cellBgColor ?? cellBgColor, row, rowIndex, statusCol)
                : undefined;
              const statusColor = statusCol
                ? resolveResultsOption(statusCol.cellColor ?? cellColor, row, rowIndex, statusCol)
                : undefined;
              const isContextActive = rowMenu?.contextState?.rowKeyId === rKey;

              return (
                <div
                  key={rKey}
                  role="listitem"
                  className={`${styles.card} ${onRowClick ? styles.cardClickable : ''} ${
                    isContextActive ? styles.cardContextActive : ''
                  } ${rowClassName?.(row, rowIndex) ?? ''}`.trim()}
                  onClick={() => onRowClick?.(row, rowIndex)}
                  onContextMenu={(e) => rowMenu?.openAtPosition?.(e, row, rowIndex, rKey)}
                >
                  <div className={styles.cardHeader}>
                    <div className={styles.cardTitleCol}>
                      {primaryCol && (
                        <div className={styles.cardTitleLine}>
                          <Text variant="inherit" truncate className={styles.cardTitle}>
                            {formatResultsDisplayValue(primaryCol, row, rowIndex)}
                          </Text>
                          {PrimaryActionIcon && (
                            <Button
                              variant="ghost"
                              size="small"
                              circle
                              className={styles.inlineActionBtn}
                              aria-label={primaryCol.action.label}
                              onClick={(e) => {
                                e.stopPropagation();
                                primaryCol.action.onClick?.(row, rowIndex, primaryCol);
                              }}
                              icon={() => <PrimaryActionIcon size={15} />}
                            />
                          )}
                        </div>
                      )}
                      {secondaryVal !== undefined && secondaryVal !== null && secondaryVal !== '' && (
                        <Text variant="caption" truncate className={styles.cardSubtitle}>
                          {String(secondaryVal)}
                        </Text>
                      )}
                    </div>

                    <div className={styles.cardHeaderRight}>
                      {statusCol && (
                        <span
                          className={styles.statusPill}
                          style={{
                            ...(statusBg ? { backgroundColor: statusBg } : {}),
                            ...(statusColor ? { color: statusColor } : {}),
                          }}
                        >
                          <Text variant="inherit" noWrap>
                            {formatResultsDisplayValue(statusCol, row, rowIndex)}
                          </Text>
                        </span>
                      )}
                      {rowMenu?.enabled && (
                        <Button
                          variant="ghost"
                          size="small"
                          circle
                          className={styles.inlineActionBtn}
                          aria-label={DEFAULT_RESULTS_MOBILE_ACTIONS_ARIA}
                          onClick={(e) => {
                            e.stopPropagation();
                            rowMenu.openAtElement(e, row, rowIndex, rKey);
                          }}
                          icon={() => <MoreVertical size={15} />}
                        />
                      )}
                    </div>
                  </div>

                  {metricCols.length > 0 && (
                    <div className={styles.metricsRow}>
                      {metricCols.map((col, colIndex) => {
                        const MetricActionIcon = col.action?.icon;
                        const valColor = resolveResultsOption(col.cellColor ?? cellColor, row, rowIndex, col);
                        return (
                          <div key={col.key ?? col.accessor ?? colIndex} className={styles.metricItem}>
                            <Text variant="caption" truncate className={styles.metricLabel}>
                              {col.header ?? col.label}
                            </Text>
                            <div className={styles.metricValueLine}>
                              <Text
                                variant="inherit"
                                truncate
                                className={styles.metricValue}
                                style={valColor ? { color: valColor } : undefined}
                              >
                                {formatResultsDisplayValue(col, row, rowIndex)}
                              </Text>
                              {MetricActionIcon && (
                                <Button
                                  variant="ghost"
                                  size="small"
                                  circle
                                  className={styles.inlineActionBtn}
                                  aria-label={col.action.label}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    col.action.onClick?.(row, rowIndex, col);
                                  }}
                                  icon={() => <MetricActionIcon size={14} />}
                                />
                              )}
                            </div>
                          </div>
                        );
                      })}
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
            <Text variant="caption">{footerContent}</Text>
          ) : (
            footerContent
          )}
        </div>
      )}
    </div>
  );
};

export default ResultsMobileView;
