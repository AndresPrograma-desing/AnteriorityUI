import React, { useMemo } from 'react';
import { ArrowUpDown, Lock } from 'lucide-react';
import Button from '../../../Button/index';
import MenuPopover from '../../../Material-UI/Components/MenuPopover/index';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import { OptionButtonIcon } from '../../../OptionButton/index';
import styles from './index.module.css';
import { TEXTS } from '../../constants';
import { resolveSidebarMenuOptions } from '../../utils';

const DEFAULT_FILTER_OPTIONS = [
  { id: 'date', label: TEXTS.filterByDate },
  { id: 'name', label: TEXTS.filterByName },
  { id: 'recent', label: TEXTS.filterByRecent },
];

function FilterPopover({
  currentFilter,
  onFilterChange,
  filterIcon,
  filterConfig,
  filterOptions,
  accessContext,
  effectiveCollapsed,
  popoverColors = {},
  menuPopoverProps = {},
}) {
  const hasActiveFilter = Array.isArray(currentFilter)
    ? currentFilter.length > 0
    : Boolean(currentFilter);

  const resolvedOptions = useMemo(() => {
    const source =
      Array.isArray(filterOptions) && filterOptions.length > 0
        ? filterOptions
        : Array.isArray(filterConfig?.options) && filterConfig.options.length > 0
          ? filterConfig.options
          : DEFAULT_FILTER_OPTIONS;

    return resolveSidebarMenuOptions(source, accessContext).map((opt) => ({
      ...opt,
      endIcon: opt.accessDenied ? Lock : opt.endIcon,
      closeOnClick: filterConfig?.selectionMode === 'multiple' ? false : (opt.closeOnClick ?? true),
    }));
  }, [filterOptions, filterConfig, accessContext]);

  const filterSchema = useMemo(
    () => ({
      title: filterConfig?.title ?? TEXTS.filterTooltip,
      selectionMode: filterConfig?.selectionMode ?? 'single',
      allowDeselect: filterConfig?.allowDeselect !== false,
      showCheckIcon: filterConfig?.showCheckIcon !== false,
      showCount: Boolean(filterConfig?.showCount ?? filterConfig?.selectionMode === 'multiple'),
      searchable: Boolean(filterConfig?.searchable),
      searchPlaceholder: filterConfig?.searchPlaceholder,
      options: resolvedOptions,
    }),
    [filterConfig, resolvedOptions]
  );

  const resolvedIcon = filterIcon ?? filterConfig?.icon ?? ArrowUpDown;

  return (
    <div className={styles.filterBtnWrapper}>
      <MenuPopover
        schema={filterSchema}
        selectedValues={currentFilter ?? (filterSchema.selectionMode === 'multiple' ? [] : null)}
        onSelectionChange={(nextValue) => {
          onFilterChange?.(nextValue ?? null);
        }}
        showArrow
        anchorOrigin={
          effectiveCollapsed
            ? { vertical: 'top', horizontal: 'right' }
            : { vertical: 'bottom', horizontal: 'right' }
        }
        transformOrigin={
          effectiveCollapsed
            ? { vertical: 'top', horizontal: 'left' }
            : { vertical: 'top', horizontal: 'right' }
        }
        bgColor={popoverColors.bg}
        textColor={popoverColors.text}
        titleColor={popoverColors.title}
        borderColor={popoverColors.border}
        optionBgColor="transparent"
        optionBorderColor="transparent"
        optionTextColor={popoverColors.text}
        optionIconColor={popoverColors.text}
        optionHoverBgColor={popoverColors.hoverBg}
        optionHoverBorderColor="transparent"
        optionHoverTextColor={popoverColors.activeText ?? popoverColors.text}
        optionActiveBgColor={popoverColors.activeBg}
        optionActiveBorderColor="transparent"
        optionActiveTextColor={popoverColors.activeText}
        optionActiveIconColor={popoverColors.checkColor ?? popoverColors.activeText}
        minWidth={190}
        zIndex={2000}
        {...menuPopoverProps}
        trigger={({ open, handleClick }) => (
          <Button
            circle
            size="small"
            variant={Button.VARIANTS.GHOST}
            className={`${styles.filterBtn} ${open || hasActiveFilter ? styles.filterBtnActive : ''}`}
            onClick={handleClick}
            color="transparent"
            aria-label={filterSchema.title}
          >
            <ModalTooltip text={filterSchema.title} position="bottom">
              <OptionButtonIcon icon={resolvedIcon} size={15} />
            </ModalTooltip>
          </Button>
        )}
      />
    </div>
  );
}

export default FilterPopover;
