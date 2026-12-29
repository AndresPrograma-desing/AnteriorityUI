import React from 'react';
import { AlertCircle, Inbox, RotateCcw } from 'lucide-react';
import { LIGHT_COLORS } from '../../../../../../../common/theme/colors';
import { UiIcon } from '../../../../../../../common/ui-config/index';
import Button from '../../../../../Button/index';
import Text from '../../../../../Text/index';
import {
  DEFAULT_EMPTY_TEXT,
  DEFAULT_ERROR_TEXT,
  DEFAULT_FEEDBACK_ICON_SIZE,
  DEFAULT_RETRY_LABEL,
} from '../../constants';
import styles from './index.module.css';

const MenuFeedbackState = ({
  mode = 'error',
  icon,
  iconSize = DEFAULT_FEEDBACK_ICON_SIZE,
  iconColor,
  text,
  textColor,
  onRetry,
  retryLabel = DEFAULT_RETRY_LABEL,
  retryButtonProps,
}) => {
  const isError = mode === 'error';
  const resolvedIcon = icon !== undefined ? icon : (isError ? AlertCircle : Inbox);
  const resolvedIconColor =
    iconColor ?? (isError ? LIGHT_COLORS.danger : LIGHT_COLORS.textMuted);
  const resolvedText =
    text !== undefined && text !== null && text !== ''
      ? text
      : isError
        ? DEFAULT_ERROR_TEXT
        : DEFAULT_EMPTY_TEXT;
  const resolvedTextColor = textColor ?? LIGHT_COLORS.textMuted;

  return (
    <div
      className={styles.feedbackContainer}
      role={isError ? 'alert' : 'status'}
      onClick={(e) => e.stopPropagation()}
    >
      {resolvedIcon !== null && resolvedIcon !== false && (
        <span className={styles.iconWrap} style={{ color: resolvedIconColor }}>
          <UiIcon icon={resolvedIcon} size={iconSize} color={resolvedIconColor} />
        </span>
      )}

      {typeof resolvedText === 'string' || typeof resolvedText === 'number' ? (
        <Text variant="caption" color={resolvedTextColor} className={styles.feedbackText}>
          {resolvedText}
        </Text>
      ) : (
        resolvedText
      )}

      {isError && typeof onRetry === 'function' && (
        <Button
          variant="outline"
          size="small"
          icon={RotateCcw}
          onClick={(e) => {
            e.stopPropagation();
            onRetry(e);
          }}
          {...retryButtonProps}
        >
          <Text variant="inherit" noWrap>
            {retryLabel}
          </Text>
        </Button>
      )}
    </div>
  );
};

export default MenuFeedbackState;
