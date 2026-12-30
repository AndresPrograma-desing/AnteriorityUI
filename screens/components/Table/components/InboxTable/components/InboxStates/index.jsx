import React from 'react';
import { Inbox } from 'lucide-react';
import Skeleton from '../../../../../Skeleton/index';
import Text from '../../../../../Text/index';
import TableErrorState from '../../../TableErrorState/index';
import styles from './index.module.css';

export const InboxLoadingState = ({
  skeletonRows,
  showStar,
  showImportant,
  skeletonProps,
}) => (
  <div className={styles.skeletonList} aria-busy="true">
    {Array.from({ length: skeletonRows }, (_, idx) => (
      <div key={`inbox-sk-${idx}`} className={styles.skeletonRow}>
        <Skeleton width={18} height={18} {...skeletonProps} />
        {showStar && <Skeleton width={18} height={18} circle {...skeletonProps} />}
        {showImportant && <Skeleton width={18} height={18} {...skeletonProps} />}
        <Skeleton width={130} height={14} {...skeletonProps} />
        <Skeleton width="55%" height={14} {...skeletonProps} />
        <div className={styles.skeletonTime}>
          <Skeleton width={56} height={12} {...skeletonProps} />
        </div>
      </div>
    ))}
  </div>
);

export const InboxErrorState = ({
  error,
  themeMode,
  onRetry,
  onAction,
  retryLabel,
  accentColor,
  errorStateProps = {},
}) => (
  <TableErrorState
    error={error}
    theme={themeMode}
    onRetry={onRetry}
    onAction={onAction}
    errorRetryLabel={retryLabel}
    accentColor={accentColor}
    {...errorStateProps}
  />
);

export const InboxEmptyState = ({ emptyIcon: EmptyIcon = Inbox, message, mutedColor }) => (
  <div className={styles.stateBox}>
    <EmptyIcon size={36} strokeWidth={1.6} />
    <Text variant="body" color={mutedColor}>
      {message}
    </Text>
  </div>
);
