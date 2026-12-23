import * as React from 'react';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import OptionAdornment from '../OptionAdornment';

// Input del Autocomplete. En variant="flat" usa TextField "standard" sin subrayado
// (sin caja ni borde). En "underline" usa "standard" con la línea inferior. En "outlined" queda igual que antes.
// Si la opción seleccionada tiene `dotColor` o `icon` (y `showSelectedAdornment`), lo muestra al inicio del campo.
export default function SelectorInput({
    params,
    label,
    placeholder,
    isFlat = false,
    isUnderline = false,
    selectedOption,
    showSelectedAdornment = true,
    dotSize = 8,
    optionIconSize = 15,
}) {
    const hasAdornment = Boolean(
        showSelectedAdornment &&
        selectedOption &&
        (selectedOption.dotColor ||
            (selectedOption.icon !== undefined && selectedOption.icon !== null && selectedOption.icon !== ''))
    );

    const existingStartAdornment =
        params.slotProps?.input?.startAdornment ?? params.InputProps?.startAdornment;
    const combinedStartAdornment = hasAdornment ? (
        <>
            <InputAdornment
                position="start"
                sx={{
                    mr: isFlat ? '6px' : '4px',
                    ml: isFlat ? 0 : '2px',
                    color: 'inherit',
                    pointerEvents: 'none',
                }}
            >
                <OptionAdornment
                    option={selectedOption}
                    dotSize={dotSize}
                    iconSize={optionIconSize}
                    imageSize={isFlat ? 16 : 18}
                />
            </InputAdornment>
            {existingStartAdornment}
        </>
    ) : existingStartAdornment;

    return (
        <TextField
            {...params}
            label={label}
            placeholder={placeholder}
            size="small"
            variant={isFlat || isUnderline ? 'standard' : 'outlined'}
            sx={
                isFlat
                    ? {
                        width: 'auto',
                        '& .MuiInputBase-root': {
                            width: 'auto',
                            flexWrap: 'nowrap',
                            alignItems: 'center',
                            paddingRight: '22px !important',
                        },
                        '& .MuiAutocomplete-endAdornment': {
                            right: '0px',
                        },
                    }
                    : undefined
            }
            inputProps={{
                ...params.inputProps,
                // flat = badge de estado: el texto no es editable; el listado igual se abre al clickear.
                readOnly: isFlat,
                autoComplete: 'off',
                form: {
                    autocomplete: 'off',
                },
            }}
            slotProps={{
                ...params.slotProps,
                input: {
                    ...params.InputProps,
                    ...params.slotProps?.input,
                    ...(isFlat ? { disableUnderline: true } : {}),
                    ...(combinedStartAdornment !== undefined ? { startAdornment: combinedStartAdornment } : {}),
                },
                htmlInput: {
                    ...params.slotProps?.htmlInput,
                    autoComplete: 'off',
                },
            }}
        />
    );
}
