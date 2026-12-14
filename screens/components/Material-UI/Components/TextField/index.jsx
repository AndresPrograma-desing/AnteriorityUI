import React, { forwardRef } from 'react';
import MuiTextField from '@mui/material/TextField';
import { formatHighlightedText } from '../../../GreenHighlight/utils';
import { UNDERLINE_VARIANT, underlineSx } from '../../../../../common/utils/underlineSx';
import useSpanishAutocorrect, { normalizeAutocorrectProp } from '../../../../../common/hooks/useSpanishAutocorrect';

const TextField = forwardRef(({ 
  label, 
  value, 
  onChange, 
  onKeyDown,
  onPaste,
  error, 
  helperText,
  type = "text",
  variant = "outlined",
  size = "small",
  fullWidth = true,
  placeholder,
  required,
  requiredColor = 'red',
  bgColor,
  textColor = '#0f172a',
  lineColor,
  lineFocusColor,
  autoCorrect = true,
  inputProps,
  ...props
}, ref) => {
  const { enabled: acEnabled, nativeAutoCorrect, options: acOptions } = normalizeAutocorrectProp(autoCorrect, type);
  const { createInputHandlers } = useSpanishAutocorrect({
    enabled: acEnabled,
    ...acOptions,
  });
  const acHandlers = createInputHandlers({ onChange, onKeyDown, onPaste });

  // `variant="underline"`: sin caja, solo la línea inferior donde se escribe (MUI "standard" con
  // fondo transparente). `lineColor` / `lineFocusColor` recolorean la línea (reposo / foco); sin
  // ellas se usan los colores por defecto de MUI.
  const isUnderline = variant === UNDERLINE_VARIANT;
  const muiVariant = isUnderline ? 'standard' : variant;
  const resolvedBg = bgColor ?? (isUnderline ? 'transparent' : '#fff');
  const autofillBg = resolvedBg === 'transparent' ? '#fff' : resolvedBg;

  const formattedLabel = typeof label === 'string' ? formatHighlightedText(label) : label;
  const displayLabel = formattedLabel ? (
    <span>
      {formattedLabel}
      {required && <span style={{ color: requiredColor, marginLeft: '4px' }}>**</span>}
    </span>
  ) : undefined;

  const displayHelperText = typeof helperText === 'string' ? formatHighlightedText(helperText) : helperText;
  const mergedInputProps =
    nativeAutoCorrect !== undefined
      ? { autoCorrect: nativeAutoCorrect, ...inputProps }
      : inputProps;

  return (
    <MuiTextField
      label={displayLabel}
      value={value}
      onChange={acHandlers.onChange}
      onKeyDown={acHandlers.onKeyDown}
      onPaste={acHandlers.onPaste}
      error={!!error}
      helperText={error || displayHelperText}
      type={type}
      variant={muiVariant}
      size={size}
      fullWidth={fullWidth}
      placeholder={placeholder}
      sx={{
        m: 0,
        '& .MuiInputBase-root': { backgroundColor: resolvedBg },
        '& input:-webkit-autofill': {
          WebkitBoxShadow: `0 0 0 1000px ${autofillBg} inset`,
          WebkitTextFillColor: textColor,
          caretColor: textColor,
        },
        ...(isUnderline ? underlineSx(lineColor, lineFocusColor) : {}),
      }}
      inputRef={ref}
      inputProps={mergedInputProps}
      {...props}
    />
  );
});

TextField.displayName = 'TextField';

export default TextField;