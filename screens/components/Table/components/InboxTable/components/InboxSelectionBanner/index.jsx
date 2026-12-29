import React from 'react';
import Button from '../../../../../Button/index';
import Callout from '../../../../../Callout/index';
import Text from '../../../../../Text/index';
import styles from './index.module.css';

const InboxSelectionBanner = ({
  banner,
  themeMode,
  colors,
  dismissLabel,
  onDismiss,
  bannerProps,
}) => {
  if (!banner) return null;

  return (
    <div className={styles.bannerWrap}>
      <Callout
        variant="info"
        theme={themeMode}
        icon={null}
        bgColor={colors.bannerBg}
        borderColor={colors.bannerBorder}
        textColor={colors.bannerText}
        onClose={onDismiss}
        closeLabel={dismissLabel}
        markdown={false}
        {...bannerProps}
      >
        <div className={styles.bannerContent}>
          <Text variant="inherit">{banner.text}</Text>
          {banner.actionLabel && (
            <Button
              variant="ghost"
              size="small"
              className={styles.bannerActionBtn}
              onClick={() => banner.onAction?.()}
            >
              <Text variant="inherit" noWrap>
                {banner.actionLabel}
              </Text>
            </Button>
          )}
        </div>
      </Callout>
    </div>
  );
};

export default InboxSelectionBanner;
