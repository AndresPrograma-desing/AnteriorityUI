import React from 'react';
import { ChevronDown, GripVertical, Lock, Pin } from 'lucide-react';
import Button from '../../../Button/index';
import { OptionButtonIcon } from '../../../OptionButton/index';
import Text from '../../../Text/index';
import styles from './index.module.css';
import { getBadgeClass } from '../../utils';

function renderLeftContent(item, css) {
  if (!item?.icon) return null;
  return (
    <span className={css.icon} aria-hidden="true">
      <OptionButtonIcon icon={item.icon} size={18} />
    </span>
  );
}

function SidebarItem({
  item,
  activeId,
  effectiveCollapsed,
  canReorder,
  isExpanded,
  isDragging,
  isDragOver,
  onToggleExpanded,
  onSelect,
  onContextMenu,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
}) {
  const hasSubItems = Array.isArray(item.subItems) && item.subItems.length > 0;
  const isDisabled = Boolean(item.disabled);
  const isActive = !hasSubItems && !isDisabled && activeId === item.id;
  const isDraggable = Boolean(canReorder && !isDisabled);
  const isLink = Boolean(!isDisabled && !hasSubItems && item.href);

  const resolvedTooltip = isDisabled
    ? (item.disabledTooltip || (effectiveCollapsed ? item.label : undefined))
    : (effectiveCollapsed ? item.label : item.tooltip);

  const handleMainClick = (event) => {
    if (isDisabled) {
      event.preventDefault();
      return;
    }
    if (hasSubItems) {
      onToggleExpanded(item.id);
    } else {
      onSelect(item, event);
    }
  };

  return (
    <div className={styles.itemWithSubItems}>
      <Button
        fullWidth
        color="transparent"
        active={isActive}
        disabled={isDisabled}
        component={isLink ? 'a' : undefined}
        href={isLink ? item.href : undefined}
        target={isLink && item.target ? item.target : undefined}
        rel={isLink && item.target === '_blank' ? 'noopener noreferrer' : undefined}
        draggable={isDraggable}
        onDragStart={isDraggable ? (event) => onDragStart(event, item) : undefined}
        onDragOver={isDraggable ? (event) => onDragOver(event, item) : undefined}
        onDragLeave={isDraggable ? () => onDragLeave(item) : undefined}
        onDrop={isDraggable ? (event) => onDrop(event, item) : undefined}
        onDragEnd={isDraggable ? onDragEnd : undefined}
        onClick={handleMainClick}
        onContextMenu={isDisabled ? undefined : (event) => onContextMenu(event, item)}
        className={`${styles.sidebarItemBtn} ${isActive ? styles.activeBtn : ''} ${isDisabled ? styles.disabledBtn : ''} ${isDragging ? styles.dragging : ''} ${isDragOver ? styles.dragOver : ''}`.trim()}
        ToolTip={resolvedTooltip}
      >
        <div className={styles.btnLayout}>
          <div className={styles.leftPart}>
            {isDraggable && !effectiveCollapsed && (
              <span className={styles.dragHandle}><GripVertical size={14} /></span>
            )}
            {renderLeftContent(item, styles)}
            {!effectiveCollapsed && (
              <Text variant="inherit" truncate className={styles.label}>
                {item.label}
              </Text>
            )}
            {!effectiveCollapsed && item.pinned && !isDisabled && (
              <Pin size={12} className={styles.pinnedIcon} />
            )}
          </div>

          {!effectiveCollapsed && item.accessDenied && (
            <Lock size={13} className={styles.lockedIcon} aria-hidden="true" />
          )}

          {!effectiveCollapsed && item.badge && (
            <span className={`${styles.badge} ${getBadgeClass(styles, item.badgeType, item.badgeTone)}`}>
              <Text variant="inherit" noWrap>
                {item.badge}
              </Text>
            </span>
          )}

          {!effectiveCollapsed && hasSubItems && (
            <ChevronDown size={14} className={`${styles.expandChevron} ${isExpanded ? styles.expandChevronOpen : ''}`} />
          )}
        </div>
      </Button>

      {hasSubItems && !effectiveCollapsed && (
        <div className={`${styles.subItemListWrapper} ${isExpanded ? styles.subItemListWrapperOpen : ''}`}>
          <div className={styles.subItemList}>
            {item.subItems.map((subItem) => {
              const isSubDisabled = Boolean(subItem.disabled);
              const isSubActive = !isSubDisabled && activeId === subItem.id;
              const isSubLink = Boolean(!isSubDisabled && subItem.href);
              return (
                <Button
                  key={subItem.id}
                  fullWidth
                  color="transparent"
                  active={isSubActive}
                  disabled={isSubDisabled}
                  component={isSubLink ? 'a' : undefined}
                  href={isSubLink ? subItem.href : undefined}
                  target={isSubLink && subItem.target ? subItem.target : undefined}
                  rel={isSubLink && subItem.target === '_blank' ? 'noopener noreferrer' : undefined}
                  onClick={(event) => {
                    if (isSubDisabled) {
                      event.preventDefault();
                      return;
                    }
                    onSelect(subItem, event);
                  }}
                  ToolTip={isSubDisabled ? subItem.disabledTooltip : subItem.tooltip}
                  className={`${styles.sidebarItemBtn} ${styles.subItemBtn} ${isSubActive ? styles.activeBtn : ''} ${isSubDisabled ? styles.disabledBtn : ''}`.trim()}
                >
                  <div className={styles.btnLayout}>
                    <div className={styles.leftPart}>
                      {renderLeftContent(subItem, styles)}
                      <Text variant="inherit" truncate className={styles.label}>
                        {subItem.label}
                      </Text>
                    </div>

                    {subItem.accessDenied && (
                      <Lock size={12} className={styles.lockedIcon} aria-hidden="true" />
                    )}

                    {subItem.badge && (
                      <span className={`${styles.badge} ${getBadgeClass(styles, subItem.badgeType, subItem.badgeTone)}`}>
                        <Text variant="inherit" noWrap>
                          {subItem.badge}
                        </Text>
                      </span>
                    )}
                  </div>
                </Button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default SidebarItem;
