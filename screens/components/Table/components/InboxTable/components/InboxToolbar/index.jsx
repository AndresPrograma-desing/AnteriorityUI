import React from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
} from 'lucide-react';
import { UiIcon } from '../../../../../../../common/ui-config/index';
import Button from '../../../../../Button/index';
import Checks from '../../../../../Checks/index';
import MenuPopover from '../../../../../Material-UI/Components/MenuPopover/index';
import OptionButton from '../../../../../OptionButton/index';
import ScrollBar from '../../../../../ScrollBar/index';
import Text from '../../../../../Text/index';
import {
  DEFAULT_INBOX_CHEVRON_SIZE,
  DEFAULT_INBOX_ICON_SIZE,
  DEFAULT_INBOX_OVERFLOW_MAX_HEIGHT,
  DEFAULT_INBOX_OVERFLOW_MIN_WIDTH,
} from '../../constants';
import { resolveInboxTooltipText } from '../../utils';
import { InboxTooltip, renderInboxIcon } from '../InboxTooltip/index';
import styles from './index.module.css';

const InboxToolbar = ({
  isMobile = false,
  sticky = true,
  showIndeterminate = false,
  loading,
  rowsCount,
  selectionState,
  onMasterToggle,
  quickSelectOptions,
  quickSelectLoading = false,
  quickSelectError = false,
  onQuickSelect,
  visibleToolbarActions,
  overflowActions,
  overflowLoading = false,
  overflowError = false,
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
  isOverflowOpen,
  onOverflowOpenChange,
  onBulkActionTrigger,
  pagination,
  labels,
  tooltips,
  showTooltips,
  tooltipPosition,
  tooltipDelay,
  tooltipProps,
  icons,
  colors,
  checkProps,
  menuPopoverProps,
}) => {
  const tooltipConfig = {
    enabled: showTooltips,
    position: tooltipPosition,
    delay: tooltipDelay,
    colors,
    tooltipProps,
  };

  const resolvedSubmenuIcon = icons?.submenu ?? ChevronRight;

  // En móvil mantenemos hasta 4 acciones rápidas solo-ícono para conservar una sola barra limpia;
  // el resto pasa automáticamente al menú overflow (⋮).
  const maxMobileInline = 4;
  const effectiveToolbarActions = isMobile
    ? visibleToolbarActions.slice(0, maxMobileInline)
    : visibleToolbarActions;
  const promotedToOverflow = isMobile
    ? visibleToolbarActions.slice(maxMobileInline)
    : [];
  const effectiveOverflowActions =
    promotedToOverflow.length > 0
      ? [...promotedToOverflow, ...(overflowActions || [])]
      : overflowActions;

  return (
    <div
      className={`${styles.toolbar} ${sticky ? styles.toolbarSticky : ''} ${isMobile ? styles.toolbarMobile : ''}`.trim()}
      role="toolbar"
      aria-label={labels.moreActions}
    >
      <div className={styles.toolbarLeft}>
        <div className={styles.selectSplit}>
          <InboxTooltip
            {...tooltipConfig}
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

          {Array.isArray(quickSelectOptions) && quickSelectOptions.length > 0 && (
            <MenuPopover
              bgColor={colors.surface}
              textColor={colors.text}
              borderColor={colors.border}
              accentColor={colors.accent}
              loading={quickSelectLoading}
              loadingVariant={popoverLoadingVariant}
              loadingSize={popoverLoadingSize}
              loadingText={popoverLoadingText}
              loadingProps={popoverLoadingProps}
              skeletonProps={popoverSkeletonProps}
              error={quickSelectError}
              errorIcon={popoverErrorIcon}
              errorIconColor={popoverErrorIconColor ?? colors.dangerColor}
              errorText={popoverErrorText}
              errorTextColor={popoverErrorTextColor ?? colors.text}
              onRetry={onPopoverRetry}
              retryLabel={popoverRetryLabel}
              emptyIcon={popoverEmptyIcon}
              emptyIconColor={popoverEmptyIconColor ?? colors.mutedText}
              emptyText={popoverEmptyText}
              emptyTextColor={popoverEmptyTextColor ?? colors.mutedText}
              minWidth={168}
              borderRadius={10}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
              transformOrigin={{ vertical: 'top', horizontal: 'left' }}
              offset={{ top: 6 }}
              disabled={loading || rowsCount === 0}
              trigger={({ open, handleClick }) => (
                <InboxTooltip
                  {...tooltipConfig}
                  disabled={open}
                  text={resolveInboxTooltipText(tooltips.quickSelect, labels.quickSelect)}
                >
                  <Button
                    variant="ghost"
                    size="small"
                    className={styles.selectChevronBtn}
                    aria-label={labels.quickSelect}
                    disabled={loading || rowsCount === 0}
                    onClick={handleClick}
                    icon={(iconProps) =>
                      renderInboxIcon(
                        icons?.quickSelect,
                        <ChevronDown {...iconProps} size={DEFAULT_INBOX_CHEVRON_SIZE} />,
                        DEFAULT_INBOX_CHEVRON_SIZE
                      )
                    }
                  />
                </InboxTooltip>
              )}
              {...menuPopoverProps}
            >
              {({ handleClose }) => (
                <ScrollBar vertical horizontal={false} maxHeight={240}>
                  <div className={styles.menuList}>
                    {quickSelectOptions.map((opt) => (
                      <OptionButton
                        key={opt.id}
                        label={opt.label}
                        icon={opt.icon}
                        tooltip={opt.tooltip}
                        fullWidth
                        align="left"
                        size="small"
                        bgColor="transparent"
                        textColor={colors.text}
                        borderColor="transparent"
                        hoverBgColor={colors.hoverBg}
                        onClick={() => onQuickSelect(opt.id, handleClose)}
                      />
                    ))}
                  </div>
                </ScrollBar>
              )}
            </MenuPopover>
          )}
        </div>

        {effectiveToolbarActions.map((action) => {
          const renderIconOnly = Boolean(action.iconOnly || (isMobile && action.icon));
          const actionTooltip = resolveInboxTooltipText(
            action.tooltip,
            renderIconOnly ? action.label : ''
          );
          return (
            <InboxTooltip key={action.id} {...tooltipConfig} text={actionTooltip}>
              <Button
                variant="outline"
                size="small"
                loading={Boolean(action.loading)}
                disabled={Boolean(action.disabled)}
                aria-label={renderIconOnly ? action.label : undefined}
                className={`${styles.toolbarActionBtn} ${
                  renderIconOnly ? styles.toolbarActionIconOnly : ''
                } ${
                  action.variant === 'danger' ? styles.toolbarActionDanger : ''
                }`.trim()}
                onClick={() => onBulkActionTrigger(action)}
                icon={
                  action.icon
                    ? () => (
                        <UiIcon
                          icon={action.icon}
                          size={DEFAULT_INBOX_ICON_SIZE}
                          color={action.variant === 'danger' ? colors.dangerColor : colors.textSecondary}
                        />
                      )
                    : undefined
                }
              >
                {!renderIconOnly && action.label && (
                  <Text variant="inherit" noWrap>
                    {action.label}
                  </Text>
                )}
              </Button>
            </InboxTooltip>
          );
        })}

        {(effectiveOverflowActions.length > 0 || overflowLoading || Boolean(overflowError)) && (
          <MenuPopover
            open={isOverflowOpen}
            onOpenChange={onOverflowOpenChange}
            bgColor={colors.surface}
            textColor={colors.text}
            borderColor={colors.border}
            accentColor={colors.accent}
            loading={overflowLoading}
            loadingVariant={popoverLoadingVariant}
            loadingSize={popoverLoadingSize}
            loadingText={popoverLoadingText}
            loadingProps={popoverLoadingProps}
            skeletonProps={popoverSkeletonProps}
            error={overflowError}
            errorIcon={popoverErrorIcon}
            errorIconColor={popoverErrorIconColor ?? colors.dangerColor}
            errorText={popoverErrorText}
            errorTextColor={popoverErrorTextColor ?? colors.text}
            onRetry={onPopoverRetry}
            retryLabel={popoverRetryLabel}
            empty={!overflowLoading && !overflowError && effectiveOverflowActions.length === 0}
            emptyIcon={popoverEmptyIcon}
            emptyIconColor={popoverEmptyIconColor ?? colors.mutedText}
            emptyText={popoverEmptyText}
            emptyTextColor={popoverEmptyTextColor ?? colors.mutedText}
            minWidth={DEFAULT_INBOX_OVERFLOW_MIN_WIDTH}
            borderRadius={10}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            transformOrigin={{ vertical: 'top', horizontal: 'left' }}
            offset={{ top: 6 }}
            trigger={({ open, handleClick }) => (
              <InboxTooltip
                {...tooltipConfig}
                disabled={open}
                text={resolveInboxTooltipText(tooltips.moreActions, labels.moreActions)}
              >
                <Button
                  variant="outline"
                  size="small"
                  className={`${styles.overflowTriggerBtn} ${
                    open ? styles.overflowTriggerBtnOpen : ''
                  }`.trim()}
                  aria-label={labels.moreActions}
                  aria-expanded={open}
                  onClick={handleClick}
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
            {...menuPopoverProps}
          >
            {({ handleClose }) => (
              <ScrollBar
                vertical
                horizontal={false}
                maxHeight={DEFAULT_INBOX_OVERFLOW_MAX_HEIGHT}
              >
                <div className={styles.menuList}>
                  {effectiveOverflowActions.map((action, idx) => {
                    if (action.type === 'divider') {
                      return (
                        <div
                          key={action.id ?? `divider-${idx}`}
                          className={styles.menuDivider}
                          role="separator"
                        />
                      );
                    }
                    const isDanger = action.variant === 'danger';
                    return (
                      <React.Fragment key={action.id ?? `overflow-${idx}`}>
                        {action.dividerBefore && (
                          <div className={styles.menuDivider} role="separator" />
                        )}
                        <OptionButton
                          label={action.label}
                          icon={action.icon}
                          endIcon={action.hasSubmenu ? resolvedSubmenuIcon : action.endIcon}
                          tooltip={action.tooltip}
                          disabled={Boolean(action.disabled)}
                          fullWidth
                          align="left"
                          size="small"
                          bgColor="transparent"
                          textColor={isDanger ? colors.dangerColor : colors.text}
                          iconColor={isDanger ? colors.dangerColor : colors.mutedText}
                          borderColor="transparent"
                          hoverBgColor={colors.hoverBg}
                          hoverTextColor={isDanger ? colors.dangerColor : colors.text}
                          onClick={() => onBulkActionTrigger(action, handleClose)}
                        />
                      </React.Fragment>
                    );
                  })}
                </div>
              </ScrollBar>
            )}
          </MenuPopover>
        )}
      </div>

      {pagination && (
        <div className={styles.toolbarRight}>
          {pagination.label && (
            <Text variant="caption" noWrap className={styles.paginationLabel}>
              {pagination.label}
            </Text>
          )}
          <div className={styles.paginationControls}>
            <InboxTooltip
              {...tooltipConfig}
              disabled={!pagination.hasPrev}
              text={resolveInboxTooltipText(tooltips.prevPage, labels.prevPage)}
            >
              <Button
                variant="ghost"
                size="small"
                className={styles.paginationBtn}
                disabled={!pagination.hasPrev}
                aria-label={labels.prevPage}
                onClick={() => pagination.onPrev?.()}
                icon={(iconProps) =>
                  renderInboxIcon(
                    icons?.prevPage,
                    <ChevronLeft {...iconProps} size={DEFAULT_INBOX_ICON_SIZE} />,
                    DEFAULT_INBOX_ICON_SIZE
                  )
                }
              />
            </InboxTooltip>
            <InboxTooltip
              {...tooltipConfig}
              disabled={!pagination.hasNext}
              text={resolveInboxTooltipText(tooltips.nextPage, labels.nextPage)}
            >
              <Button
                variant="ghost"
                size="small"
                className={styles.paginationBtn}
                disabled={!pagination.hasNext}
                aria-label={labels.nextPage}
                onClick={() => pagination.onNext?.()}
                icon={(iconProps) =>
                  renderInboxIcon(
                    icons?.nextPage,
                    <ChevronRight {...iconProps} size={DEFAULT_INBOX_ICON_SIZE} />,
                    DEFAULT_INBOX_ICON_SIZE
                  )
                }
              />
            </InboxTooltip>
          </div>
        </div>
      )}
    </div>
  );
};

export default InboxToolbar;
