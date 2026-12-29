import React, { useMemo } from 'react';
import { UiIcon } from '../../../../../../../common/ui-config/index';
import Chip from '../../../../../Chip/index';
import SegmentedControl from '../../../../../SegmentedControl/index';
import Text from '../../../../../Text/index';
import { DEFAULT_INBOX_ICON_SIZE } from '../../constants';
import styles from './index.module.css';

const InboxTabs = ({
  tabs = [],
  activeTabId,
  onTabChange,
  colors,
  segmentedControlProps,
}) => {
  const segmentedOptions = useMemo(
    () =>
      tabs.map((tab) => {
        const hasBadge = tab.badge !== undefined && tab.badge !== null && tab.badge !== '';
        return {
          value: tab.id,
          disabled: Boolean(tab.disabled),
          pinned: Boolean(tab.pinned),
          icon: tab.icon ? (
            <UiIcon icon={tab.icon} size={DEFAULT_INBOX_ICON_SIZE} color="currentColor" />
          ) : undefined,
          label: hasBadge ? (
            <span className={styles.tabLabelWrap}>
              <Text variant="inherit" noWrap>
                {tab.label}
              </Text>
              <Chip
                label={String(tab.badge)}
                variant="soft"
                size="small"
                radius="999px"
                accentColor={tab.badgeColor ?? colors.accent}
                bgColor={tab.badgeBgColor}
                textColor={tab.badgeTextColor}
                style={{ minHeight: 19, padding: '2px 7px', fontSize: '0.7rem', fontWeight: 600 }}
              />
            </span>
          ) : (
            <Text variant="inherit" noWrap>
              {tab.label}
            </Text>
          ),
        };
      }),
    [tabs, colors.accent]
  );

  if (!Array.isArray(tabs) || tabs.length === 0) return null;

  return (
    <div className={styles.tabsBar}>
      <SegmentedControl
        size="small"
        options={segmentedOptions}
        value={activeTabId}
        onChange={(nextId) => {
          const tabObj = tabs.find((t) => t.id === nextId);
          if (tabObj) onTabChange?.(tabObj);
        }}
        bgColor={colors.subtleBg}
        borderColor={colors.border}
        activeBgColor={colors.surface}
        activeBorderColor={colors.border}
        textColor={colors.mutedText}
        hoverTextColor={colors.text}
        activeTextColor={colors.accentText}
        menuBgColor={colors.surface}
        menuBorderColor={colors.border}
        menuTextColor={colors.text}
        menuMutedColor={colors.mutedText}
        menuHoverBgColor={colors.hoverBg}
        menuDividerColor={colors.border}
        {...segmentedControlProps}
      />
    </div>
  );
};

export default InboxTabs;
