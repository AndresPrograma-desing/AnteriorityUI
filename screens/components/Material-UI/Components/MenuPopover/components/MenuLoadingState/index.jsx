import React from 'react';
import { LIGHT_COLORS } from '../../../../../../../common/theme/colors';
import Loading from '../../../../../Loading/index';
import Skeleton from '../../../../../Skeleton/index';
import Text from '../../../../../Text/index';
import {
  DEFAULT_LOADING_SIZE,
  DEFAULT_LOADING_SKELETON_ROWS,
  DEFAULT_LOADING_VARIANT,
  LOADING_SKELETON_VARIANT,
} from '../../constants';
import styles from './index.module.css';

const MenuLoadingState = ({
  variant = DEFAULT_LOADING_VARIANT,
  size = DEFAULT_LOADING_SIZE,
  text,
  color,
  textColor,
  skeletonRows = DEFAULT_LOADING_SKELETON_ROWS,
  loadingProps = {},
  skeletonProps = {},
}) => {
  const resolvedVariant = variant || DEFAULT_LOADING_VARIANT;
  const resolvedColor = color ?? LIGHT_COLORS.accent;

  if (resolvedVariant === LOADING_SKELETON_VARIANT) {
    const rowCount = Math.max(1, Number(skeletonRows) || DEFAULT_LOADING_SKELETON_ROWS);
    return (
      <div
        className={styles.skeletonList}
        role="status"
        aria-busy="true"
        onClick={(e) => e.stopPropagation()}
      >
        {Array.from({ length: rowCount }, (_, idx) => (
          <div key={`mp-sk-${idx}`} className={styles.skeletonRow}>
            <Skeleton width={16} height={16} circle {...skeletonProps} />
            <Skeleton
              height={13}
              width={idx % 2 === 0 ? '78%' : '62%'}
              {...skeletonProps}
            />
          </div>
        ))}
        {text && (
          <Text variant="caption" color={textColor} className={styles.loadingCaption}>
            {text}
          </Text>
        )}
      </div>
    );
  }

  return (
    <div
      className={styles.loaderContainer}
      role="status"
      aria-busy="true"
      onClick={(e) => e.stopPropagation()}
    >
      <Loading
        variant={resolvedVariant}
        size={size}
        text={text || ''}
        color={resolvedColor}
        {...loadingProps}
      />
    </div>
  );
};

export default MenuLoadingState;
