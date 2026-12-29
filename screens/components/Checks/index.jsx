import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import ButtonBase from '@mui/material/ButtonBase';
import styles from './index.module.css';

import ModalTooltip from '../ModalTooltip/ModalTooltip';

export default function PermissionCheckboxItem({
  label,
  checked = false,
  indeterminate = false,
  onChange,
  disabled = false,
  required = false,
  requiredColor = 'red',
  checkedBgColor,
  checkColor,
  uncheckedColor,
  labelColor,
  checkedLabelColor,
  size = 'medium',
  ariaLabel,
  stopPropagation = false,
  iconOnly = false,
  className = '',
  style: styleProp,
}) {
  const style = {
    ...(checkedBgColor ? { '--checks-checked-bg': checkedBgColor } : {}),
    ...(labelColor ? { '--checks-label': labelColor } : {}),
    ...(checkedLabelColor ? { '--checks-checked-label': checkedLabelColor } : {}),
  };

  const containerClasses = [
    styles.itemContainer,
    checked ? styles.checked : '',
    iconOnly ? styles.iconOnly : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const checkboxClasses = checked || indeterminate ? styles.animatedCheck : '';

  const checkboxSx = {
    ...(iconOnly ? { p: 0 } : {}),
    ...(uncheckedColor ? { color: uncheckedColor } : {}),
    ...(checkColor
      ? {
          '&.Mui-checked': { color: checkColor },
          '&.MuiCheckbox-indeterminate': { color: checkColor },
        }
      : {}),
  };

  const handleClick = (event) => {
    if (stopPropagation) {
      event.stopPropagation();
    }
    if (!disabled && typeof onChange === 'function') {
      onChange(event);
    }
  };

  const checkboxElement = (
    <Checkbox
      checked={Boolean(checked)}
      indeterminate={Boolean(indeterminate)}
      disabled={disabled}
      size={size}
      disableRipple
      tabIndex={-1}
      className={checkboxClasses}
      inputProps={ariaLabel ? { 'aria-label': ariaLabel } : undefined}
      sx={Object.keys(checkboxSx).length > 0 ? checkboxSx : undefined}
    />
  );

  return (
    <ButtonBase
      component="div"
      className={containerClasses}
      onClick={handleClick}
      disabled={disabled}
      focusRipple={!iconOnly}
      style={{ ...style, ...styleProp }}
    >
      {label ? (
        <ModalTooltip text={label}>
          {checkboxElement}
        </ModalTooltip>
      ) : (
        checkboxElement
      )}

      {!iconOnly && label && (
        <span className={styles.label}>
          {label}
          {required && <span style={{ color: requiredColor, marginLeft: '4px' }}>**</span>}
        </span>
      )}
    </ButtonBase>
  );
}