import React from 'react';
import { MoreVertical, Paperclip, Star } from 'lucide-react';
import Avatar from '../../../../../Avatar/index';
import Button from '../../../../../Button/index';
import Checks from '../../../../../Checks/index';
import Chip from '../../../../../Chip/index';
import Text from '../../../../../Text/index';
import { renderTableCell } from '../../../../cells';
import { DEFAULT_INBOX_ICON_SIZE } from '../../constants';
import {
  getInboxColumnLayoutStyle,
  isInteractiveInboxColumn,
  normalizeRowTag,
  resolveInboxTooltipText,
} from '../../utils';
import { InboxTooltip, renderInboxIcon } from '../InboxTooltip/index';
import styles from './index.module.css';

// Ícono estilo etiqueta-flecha de importancia (fiel al indicador clásico de bandeja de entrada).
const ImportantMarkerIcon = ({ filled = false, size = DEFAULT_INBOX_ICON_SIZE }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 18 18"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M2.5 4.25C2.5 3.7 2.95 3.25 3.5 3.25H11.15C11.55 3.25 11.92 3.45 12.14 3.78L15.25 8.45C15.48 8.79 15.48 9.21 15.25 9.55L12.14 14.22C11.92 14.55 11.55 14.75 11.15 14.75H3.5C2.95 14.75 2.5 14.3 2.5 13.75V4.25Z"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
  </svg>
);

const InboxRow = ({
  isMobile = false,
  showMobileAvatar = true,
  row,
  rowIndex,
  rowId,
  isSelected,
  isContextActive = false,
  shouldShowStar,
  shouldShowImportant,
  displayColumns = [],
  hasTagsColumn = false,
  hasCustomColumns = false,
  showActionsColumn = false,
  onToggleSelect,
  onRowClick,
  onRowContextMenu,
  onRowActionsClick,
  onStarToggle,
  onImportantToggle,
  onCellChange,
  onAction,
  linkColor,
  themeMode,
  labels,
  tooltips,
  starTooltip,
  starActiveTooltip,
  importantTooltip,
  importantActiveTooltip,
  showTooltips,
  tooltipPosition,
  tooltipDelay,
  tooltipProps,
  icons,
  starIconSize = DEFAULT_INBOX_ICON_SIZE,
  importantIconSize = DEFAULT_INBOX_ICON_SIZE,
  colors,
  checkProps,
  extraClassName = '',
}) => {
  const isUnread = Boolean(row.unread);
  const isStarred = Boolean(row.starred);
  const isImportant = Boolean(row.important);
  const normalizedTags = Array.isArray(row.tags)
    ? row.tags.map(normalizeRowTag).filter(Boolean)
    : [];
  const attachmentsCount = Array.isArray(row.attachments)
    ? row.attachments.length
    : Number(row.attachments || 0);

  const leadingWidthClass =
    shouldShowStar && shouldShowImportant
      ? styles.rowLeadingBoth
      : shouldShowStar || shouldShowImportant
        ? styles.rowLeadingStar
        : styles.rowLeadingOnlyCheck;

  const tooltipConfig = {
    enabled: showTooltips,
    position: tooltipPosition,
    delay: tooltipDelay,
    colors,
    tooltipProps,
  };

  const selectTip = resolveInboxTooltipText(
    row.selectTooltip ?? tooltips.selectRow,
    labels.selectRow,
    row
  );

  const starTip = resolveInboxTooltipText(
    isStarred
      ? (row.unstarTooltip ?? starActiveTooltip ?? tooltips.unstar)
      : (row.starTooltip ?? starTooltip ?? tooltips.star),
    isStarred ? labels.unstar : labels.star,
    row
  );
  const chosenStarIcon = isStarred ? (icons?.starActive ?? icons?.star) : icons?.star;

  const impTip = resolveInboxTooltipText(
    isImportant
      ? (row.unimportantTooltip ?? importantActiveTooltip ?? tooltips.markNotImportant)
      : (row.importantTooltip ?? importantTooltip ?? tooltips.markImportant),
    isImportant ? labels.markNotImportant : labels.markImportant,
    row
  );
  const chosenImpIcon = isImportant
    ? (icons?.importantActive ?? icons?.important)
    : icons?.important;

  const customEntries = displayColumns.filter((entry) => !entry.builtinKind);
  const firstFallbackEntry = displayColumns[0];

  if (isMobile) {
    const mobileSenderText =
      row.sender ??
      (firstFallbackEntry && !firstFallbackEntry.builtinKind
        ? row?.[firstFallbackEntry.col?.accessor ?? firstFallbackEntry.key]
        : '');

    return (
      <div
        role="listitem"
        tabIndex={0}
        aria-selected={isSelected}
        className={`${styles.mobileRow} ${
          isSelected
            ? styles.rowSelected
            : isUnread
              ? styles.rowUnread
              : styles.rowRead
        } ${isContextActive ? styles.rowContextActive : ''} ${extraClassName}`.trim()}
        onClick={() => onRowClick?.(row, rowIndex)}
        onContextMenu={(e) => onRowContextMenu?.(e, row, rowIndex, rowId)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onRowClick?.(row, rowIndex);
          }
        }}
      >
        <div className={styles.mobileLeading} onClick={(e) => e.stopPropagation()}>
          <InboxTooltip {...tooltipConfig} text={selectTip}>
            <Checks
              iconOnly
              size="small"
              stopPropagation
              checked={isSelected}
              onChange={() => onToggleSelect(rowId)}
              checkColor={colors.accent}
              uncheckedColor={colors.mutedText}
              ariaLabel={`${labels.selectRow}: ${row.subject || mobileSenderText || rowId}`}
              {...checkProps}
            />
          </InboxTooltip>

          {shouldShowStar && (
            <InboxTooltip {...tooltipConfig} text={starTip}>
              <Button
                variant="ghost"
                size="small"
                circle
                className={`${styles.rowIconBtn} ${isStarred ? styles.starActive : ''}`.trim()}
                aria-label={starTip || (isStarred ? labels.unstar : labels.star)}
                aria-pressed={isStarred}
                onClick={(e) => {
                  e.stopPropagation();
                  onStarToggle?.(row, !isStarred, rowIndex);
                }}
                icon={() =>
                  renderInboxIcon(
                    chosenStarIcon,
                    <Star
                      size={starIconSize}
                      fill={isStarred ? 'currentColor' : 'none'}
                      strokeWidth={1.75}
                    />,
                    starIconSize,
                    { active: isStarred, row, rowIndex }
                  )
                }
              />
            </InboxTooltip>
          )}

          {showMobileAvatar && mobileSenderText && (
            <Avatar
              name={String(mobileSenderText)}
              src={row.avatar}
              size={24}
              shape="circle"
              className={styles.mobileAvatar}
            />
          )}
        </div>

        <div className={styles.mobileBody}>
          <div className={styles.mobileTopLine}>
            <div className={styles.mobileSenderWrap}>
              {mobileSenderText && (
                <Text
                  variant="inherit"
                  truncate
                  className={isUnread ? styles.senderUnread : styles.senderRead}
                >
                  {String(mobileSenderText)}
                </Text>
              )}
              {row.threadCount !== undefined && row.threadCount !== null && row.threadCount !== '' && (
                <Text variant="caption" noWrap className={styles.threadCount}>
                  {row.threadCount}
                </Text>
              )}
            </div>
            {row.timestamp !== undefined && row.timestamp !== null && row.timestamp !== '' && (
              <Text
                variant="caption"
                noWrap
                className={isUnread ? styles.timestampUnread : styles.timestampRead}
              >
                {row.timestamp}
              </Text>
            )}
          </div>

          {row.subject && (
            <Text
              variant="inherit"
              truncate
              className={isUnread ? styles.mobileSubjectUnread : styles.mobileSubjectRead}
            >
              {row.subject}
            </Text>
          )}

          {row.snippet && (
            <Text variant="inherit" truncate className={styles.mobileSnippet}>
              {row.snippet}
            </Text>
          )}

          {(normalizedTags.length > 0 || attachmentsCount > 0 || shouldShowImportant || showActionsColumn) && (
            <div className={styles.mobileMetaRow}>
              <div className={styles.mobileMetaLeft}>
                {normalizedTags.map((tag) => (
                  <Chip
                    key={tag.key}
                    label={tag.label}
                    variant={tag.variant}
                    size="small"
                    radius="999px"
                    icon={tag.icon}
                    accentColor={tag.accentColor ?? colors.accent}
                    bgColor={tag.bgColor}
                    textColor={tag.textColor}
                    borderColor={tag.borderColor}
                    iconColor={tag.iconColor}
                    style={{ minHeight: 20, padding: '1px 7px', fontSize: '0.7rem' }}
                  />
                ))}
                {attachmentsCount > 0 && (
                  <span className={styles.mobileAttachmentBadge}>
                    <Paperclip size={12} aria-hidden="true" />
                    <Text variant="caption" noWrap>{attachmentsCount}</Text>
                  </span>
                )}
              </div>

              <div className={styles.mobileMetaRight} onClick={(e) => e.stopPropagation()}>
                {shouldShowImportant && (
                  <InboxTooltip {...tooltipConfig} text={impTip}>
                    <Button
                      variant="ghost"
                      size="small"
                      circle
                      className={`${styles.rowIconBtn} ${isImportant ? styles.importantActive : ''}`.trim()}
                      aria-label={impTip || (isImportant ? labels.markNotImportant : labels.markImportant)}
                      aria-pressed={isImportant}
                      onClick={(e) => {
                        e.stopPropagation();
                        onImportantToggle?.(row, !isImportant, rowIndex);
                      }}
                      icon={() =>
                        renderInboxIcon(
                          chosenImpIcon,
                          <ImportantMarkerIcon filled={isImportant} size={importantIconSize - 1} />,
                          importantIconSize - 1,
                          { active: isImportant, row, rowIndex }
                        )
                      }
                    />
                  </InboxTooltip>
                )}
                {showActionsColumn && (
                  <InboxTooltip
                    {...tooltipConfig}
                    disabled={isContextActive}
                    text={resolveInboxTooltipText(tooltips.rowActions, labels.rowActions, row)}
                  >
                    <Button
                      variant="ghost"
                      size="small"
                      circle
                      className={styles.rowIconBtn}
                      aria-label={labels.rowActions}
                      onClick={(e) => onRowActionsClick?.(e, row, rowIndex, rowId)}
                      icon={(iconProps) =>
                        renderInboxIcon(
                          icons?.overflow,
                          <MoreVertical {...iconProps} size={DEFAULT_INBOX_ICON_SIZE} />,
                          DEFAULT_INBOX_ICON_SIZE
                        )
                      }
                    />
                  </InboxTooltip>
                )}
              </div>
            </div>
          )}

          {customEntries.length > 0 && (
            <div className={styles.mobileCustomControls} onClick={(e) => e.stopPropagation()}>
              {customEntries
                .filter((entry) => entry !== firstFallbackEntry || row.sender !== undefined)
                .map((entry) => {
                  const rendered = renderTableCell(entry.col, row, rowIndex, {
                    linkColor: linkColor ?? colors.accentText,
                    theme: themeMode,
                    onCellChange,
                    onAction,
                    wrapPlainText: true,
                  });
                  if (rendered === null || rendered === undefined || rendered === '') return null;
                  return (
                    <div key={entry.key} className={styles.mobileCustomItem}>
                      <Text variant="caption" className={styles.mobileCustomLabel}>
                        {entry.label}
                      </Text>
                      <div className={styles.mobileCustomValue}>{rendered}</div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const renderColumnCell = (entry) => {
    const customLayout = !entry.col?.width && !entry.col?.align
      ? undefined
      : getInboxColumnLayoutStyle(entry);

    if (entry.builtinKind === 'sender') {
      return (
        <div key={entry.key} className={styles.rowSender} style={customLayout}>
          <Text
            variant="inherit"
            truncate
            tooltip
            className={isUnread ? styles.senderUnread : styles.senderRead}
          >
            {row.sender}
          </Text>
          {row.threadCount !== undefined && row.threadCount !== null && row.threadCount !== '' && (
            <Text variant="caption" noWrap className={styles.threadCount}>
              {row.threadCount}
            </Text>
          )}
        </div>
      );
    }

    if (entry.builtinKind === 'subject') {
      return (
        <div key={entry.key} className={styles.rowContent} style={customLayout}>
          {!hasTagsColumn && normalizedTags.length > 0 && (
            <div className={styles.tagsWrap}>
              {normalizedTags.map((tag) => (
                <Chip
                  key={tag.key}
                  label={tag.label}
                  variant={tag.variant}
                  size="small"
                  radius="999px"
                  icon={tag.icon}
                  accentColor={tag.accentColor ?? colors.accent}
                  bgColor={tag.bgColor}
                  textColor={tag.textColor}
                  borderColor={tag.borderColor}
                  iconColor={tag.iconColor}
                  style={{ minHeight: 20, padding: '2px 8px', fontSize: '0.72rem' }}
                />
              ))}
            </div>
          )}

          <div className={styles.subjectLine}>
            {row.subject && (
              <Text
                variant="inherit"
                truncate
                className={`${isUnread ? styles.subjectUnread : styles.subjectRead} ${
                  row.snippet ? styles.subjectWithSnippet : ''
                }`.trim()}
              >
                {row.subject}
              </Text>
            )}
            {row.subject && row.snippet && (
              <Text variant="inherit" noWrap className={styles.snippetSep}>
                —
              </Text>
            )}
            {row.snippet && (
              <Text variant="inherit" truncate className={styles.snippet}>
                {row.snippet}
              </Text>
            )}
          </div>
        </div>
      );
    }

    if (entry.builtinKind === 'tags') {
      return (
        <div key={entry.key} className={styles.rowTagsCol} style={customLayout}>
          {normalizedTags.length > 0 ? (
            normalizedTags.map((tag) => (
              <Chip
                key={tag.key}
                label={tag.label}
                variant={tag.variant}
                size="small"
                radius="999px"
                icon={tag.icon}
                accentColor={tag.accentColor ?? colors.accent}
                bgColor={tag.bgColor}
                textColor={tag.textColor}
                borderColor={tag.borderColor}
                iconColor={tag.iconColor}
                style={{ minHeight: 21, padding: '2px 8px', fontSize: '0.72rem' }}
              />
            ))
          ) : (
            <Text variant="caption" className={styles.mutedDash}>—</Text>
          )}
        </div>
      );
    }

    if (entry.builtinKind === 'attachments') {
      return (
        <div key={entry.key} className={styles.rowAttachmentsCol} style={customLayout}>
          {attachmentsCount > 0 ? (
            <InboxTooltip
              {...tooltipConfig}
              text={resolveInboxTooltipText(
                row.attachmentsTooltip ?? tooltips.attachments,
                `${attachmentsCount} ${labels.attachmentsTooltip}`,
                row
              )}
            >
              <Chip
                label={String(attachmentsCount)}
                variant="filled"
                size="small"
                radius="999px"
                icon={Paperclip}
                iconSize={12}
                bgColor={colors.chipBg}
                textColor={colors.chipText}
                borderColor={colors.chipBorder}
                style={{ minHeight: 22, padding: '2px 8px', fontSize: '0.72rem' }}
              />
            </InboxTooltip>
          ) : (
            <Text variant="caption" className={styles.mutedDash}>—</Text>
          )}
        </div>
      );
    }

    if (entry.builtinKind === 'timestamp') {
      const hasVal = row.timestamp !== undefined && row.timestamp !== null && row.timestamp !== '';
      return (
        <div key={entry.key} className={styles.rowTimestamp} style={customLayout}>
          {hasVal ? (
            <Text
              variant="caption"
              noWrap
              className={isUnread ? styles.timestampUnread : styles.timestampRead}
            >
              {row.timestamp}
            </Text>
          ) : (
            <Text variant="caption" className={styles.mutedDash}>—</Text>
          )}
        </div>
      );
    }

    const layoutStyle = getInboxColumnLayoutStyle(entry);
    const interactive = isInteractiveInboxColumn(entry.col);
    const rendered = renderTableCell(entry.col, row, rowIndex, {
      linkColor: linkColor ?? colors.accentText,
      theme: themeMode,
      onCellChange,
      onAction,
      wrapPlainText: true,
    });

    return (
      <div
        key={entry.key}
        className={`${styles.rowCustomCell} ${isUnread ? styles.customCellUnread : styles.customCellRead}`.trim()}
        style={layoutStyle}
        onClick={interactive ? (e) => e.stopPropagation() : undefined}
        onKeyDown={interactive ? (e) => e.stopPropagation() : undefined}
      >
        {rendered !== null && rendered !== undefined && rendered !== '' ? (
          rendered
        ) : (
          <Text variant="caption" className={styles.mutedDash}>—</Text>
        )}
      </div>
    );
  };

  return (
    <div
      role="listitem"
      tabIndex={0}
      aria-selected={isSelected}
      className={`${styles.row} ${
        hasCustomColumns ? styles.rowWithCustomCols : ''
      } ${
        isSelected
          ? styles.rowSelected
          : isUnread
            ? styles.rowUnread
            : styles.rowRead
      } ${isContextActive ? styles.rowContextActive : ''} ${extraClassName}`.trim()}
      onClick={() => onRowClick?.(row, rowIndex)}
      onContextMenu={(e) => onRowContextMenu?.(e, row, rowIndex, rowId)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onRowClick?.(row, rowIndex);
        }
      }}
    >
      <div className={`${styles.rowLeading} ${leadingWidthClass}`} onClick={(e) => e.stopPropagation()}>
        <InboxTooltip {...tooltipConfig} text={selectTip}>
          <Checks
            iconOnly
            size="small"
            stopPropagation
            checked={isSelected}
            onChange={() => onToggleSelect(rowId)}
            checkColor={colors.accent}
            uncheckedColor={colors.mutedText}
            ariaLabel={`${labels.selectRow}: ${row.subject || row.sender || rowId}`}
            {...checkProps}
          />
        </InboxTooltip>

        {shouldShowStar && (
          <InboxTooltip {...tooltipConfig} text={starTip}>
            <Button
              variant="ghost"
              size="small"
              circle
              className={`${styles.rowIconBtn} ${isStarred ? styles.starActive : ''}`.trim()}
              aria-label={starTip || (isStarred ? labels.unstar : labels.star)}
              aria-pressed={isStarred}
              onClick={(e) => {
                e.stopPropagation();
                onStarToggle?.(row, !isStarred, rowIndex);
              }}
              icon={() =>
                renderInboxIcon(
                  chosenStarIcon,
                  <Star
                    size={starIconSize}
                    fill={isStarred ? 'currentColor' : 'none'}
                    strokeWidth={1.75}
                  />,
                  starIconSize,
                  { active: isStarred, row, rowIndex }
                )
              }
            />
          </InboxTooltip>
        )}

        {shouldShowImportant && (
          <InboxTooltip {...tooltipConfig} text={impTip}>
            <Button
              variant="ghost"
              size="small"
              circle
              className={`${styles.rowIconBtn} ${isImportant ? styles.importantActive : ''}`.trim()}
              aria-label={impTip || (isImportant ? labels.markNotImportant : labels.markImportant)}
              aria-pressed={isImportant}
              onClick={(e) => {
                e.stopPropagation();
                onImportantToggle?.(row, !isImportant, rowIndex);
              }}
              icon={() =>
                renderInboxIcon(
                  chosenImpIcon,
                  <ImportantMarkerIcon filled={isImportant} size={importantIconSize} />,
                  importantIconSize,
                  { active: isImportant, row, rowIndex }
                )
              }
            />
          </InboxTooltip>
        )}
      </div>

      {displayColumns.map(renderColumnCell)}

      {showActionsColumn && (
        <div className={styles.rowActionsCol} onClick={(e) => e.stopPropagation()}>
          <InboxTooltip
            {...tooltipConfig}
            disabled={isContextActive}
            text={resolveInboxTooltipText(tooltips.rowActions, labels.rowActions, row)}
          >
            <Button
              variant="ghost"
              size="small"
              circle
              className={styles.rowIconBtn}
              aria-label={labels.rowActions}
              onClick={(e) => onRowActionsClick?.(e, row, rowIndex, rowId)}
              icon={(iconProps) =>
                renderInboxIcon(
                  icons?.overflow,
                  <MoreVertical {...iconProps} size={DEFAULT_INBOX_ICON_SIZE} />,
                  DEFAULT_INBOX_ICON_SIZE
                )
              }
            />
          </InboxTooltip>
        </div>
      )}
    </div>
  );
};

export default InboxRow;
