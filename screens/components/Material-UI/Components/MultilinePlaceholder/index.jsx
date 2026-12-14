import React, { forwardRef } from 'react';
import MuiTextField from '@mui/material/TextField';
import ImagePastePreview from '../../../ImagePastePreview/index';
import { formatHighlightedText } from '../../../GreenHighlight/utils';
import { UNDERLINE_VARIANT, underlineSx } from '../../../../../common/utils/underlineSx';
import usePasteImage from '../../../../../common/hooks/usePasteImage';
import useSpanishAutocorrect, { normalizeAutocorrectProp } from '../../../../../common/hooks/useSpanishAutocorrect';
import styles from './index.module.css';
import {
  DEFAULT_BG_COLOR,
  DEFAULT_IMAGE_PREVIEW_BORDER_COLOR,
  DEFAULT_IMAGE_THUMB_BORDER_COLOR,
  DEFAULT_IMAGE_LABEL_BG_COLOR,
  DEFAULT_IMAGE_LABEL_TEXT_COLOR,
  DEFAULT_IMAGE_PREVIEW_LABEL,
  DEFAULT_IMAGE_REMOVE_LABEL,
} from './constants.js';

const MultilinePlaceholder = forwardRef(({
  label,
  value,
  onChange,
  error,
  helperText,
  rows = 4,
  maxRows,
  variant = "outlined",
  size = "small",
  fullWidth = true,
  placeholder,
  required,
  requiredColor = 'red',
  bgColor,
  lineColor,
  lineFocusColor,
  onImagePaste,
  showImagePreview = true,
  imagePreviewLabel = DEFAULT_IMAGE_PREVIEW_LABEL,
  imageRemoveLabel = DEFAULT_IMAGE_REMOVE_LABEL,
  imagePreviewBorderColor = DEFAULT_IMAGE_PREVIEW_BORDER_COLOR,
  imageThumbBorderColor = DEFAULT_IMAGE_THUMB_BORDER_COLOR,
  imageLabelBgColor = DEFAULT_IMAGE_LABEL_BG_COLOR,
  imageLabelTextColor = DEFAULT_IMAGE_LABEL_TEXT_COLOR,
  autoCorrect = true,
  onKeyDown,
  onPaste,
  wrapperClassName = '',
  wrapperStyle,
  ...props
}, ref) => {
  const formattedLabel = typeof label === 'string' ? formatHighlightedText(label) : label;
  const displayLabel = formattedLabel ? (
    <span>
      {formattedLabel}
      {required && <span style={{ color: requiredColor, marginLeft: '4px' }}>**</span>}
    </span>
  ) : undefined;
  const displayHelperText = typeof helperText === 'string' ? formatHighlightedText(helperText) : helperText;

  const { onPaste: handleImagePaste, previews, clearPreview } = usePasteImage({
    onImagePaste,
    disabled: !onImagePaste,
  });

  const handleCombinedPaste = (event) => {
    onPaste?.(event);
    handleImagePaste(event);
  };

  const { enabled: acEnabled, nativeAutoCorrect, options: acOptions } = normalizeAutocorrectProp(autoCorrect);
  const { createInputHandlers } = useSpanishAutocorrect({
    enabled: acEnabled,
    ...acOptions,
  });
  const acHandlers = createInputHandlers({
    onChange,
    onKeyDown,
    onPaste: handleCombinedPaste,
  });

  const { inputProps, ...restProps } = props;

  // `variant="underline"`: sin caja, solo la línea inferior (MUI "standard", fondo transparente).
  const isUnderline = variant === UNDERLINE_VARIANT;
  const resolvedBg = bgColor ?? (isUnderline ? 'transparent' : DEFAULT_BG_COLOR);

  return (
    <div className={wrapperClassName || undefined} style={wrapperStyle}>
      <MuiTextField
        label={displayLabel}
        value={value}
        onChange={acHandlers.onChange}
        onKeyDown={acHandlers.onKeyDown}
        error={!!error}
        helperText={error || displayHelperText}
        variant={isUnderline ? 'standard' : variant}
        size={size}
        fullWidth={fullWidth}
        placeholder={placeholder}
        multiline
        rows={rows}
        maxRows={maxRows}
        sx={{
          m: 0,
          '& .MuiInputBase-root': { backgroundColor: resolvedBg },
          ...(isUnderline ? underlineSx(lineColor, lineFocusColor) : {}),
        }}
        inputRef={ref}
        onPaste={acHandlers.onPaste}
        inputProps={{
          ...(nativeAutoCorrect !== undefined ? { autoCorrect: nativeAutoCorrect } : {}),
          ...inputProps,
          className: [styles.textarea, inputProps?.className].filter(Boolean).join(' '),
        }}
        {...restProps}
      />
      {showImagePreview && (
        <ImagePastePreview
          previews={previews}
          onRemove={clearPreview}
          label={imagePreviewLabel}
          removeLabel={imageRemoveLabel}
          borderColor={imagePreviewBorderColor}
          thumbBorderColor={imageThumbBorderColor}
          labelBgColor={imageLabelBgColor}
          labelTextColor={imageLabelTextColor}
          className={styles.imagePreviewList}
        />
      )}
    </div>
  );
});

export default MultilinePlaceholder;
