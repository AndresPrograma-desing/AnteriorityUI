import * as React from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import styles from './index.module.css';
import { DEFAULT_POPPER_Z_INDEX, DEFAULT_SELECTED_TOOLTIP_THRESHOLD } from './constants.js';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import { normalizeVal, createFindOption, measureTextPx } from './utils.js';
import { SelectorOption, SelectorInput } from './components/index';
import { UNDERLINE_VARIANT, underlineSx } from '../../../../../common/utils/underlineSx';

export default function Selector({
    label,
    value,
    onChange,
    options = [],
    id = "custom-autocomplete",
    style = {},
    className = "",
    fullWidth,
    variant = 'outlined', // 'outlined' | 'underline' | 'flat'
    textColor,
    iconColor,
    bgColor,
    borderColor,
    hoverBorderColor,
    labelColor,
    placeholderColor,
    accentColor,
    hoverColor,
    dropdownBgColor,
    dropdownTextColor,
    dropdownBorderColor,
    optionHoverBgColor,
    optionSelectedBgColor,
    optionSelectedTextColor,
    lineColor,
    lineFocusColor,
    wrapOptions = false,
    placeholder,
    required,
    requiredColor = "red",
    disableClearable = false,
    disabled = false,
    readOnly = false,
    hideScrollbar = true,
    multiSelect = false,
    checkedBgColor,
    checkedLabelColor,
    scrollbarColor,
    chipBgColor,
    chipTextColor,
    chipIconColor,
    popperZIndex = DEFAULT_POPPER_Z_INDEX,
    showSelectedTooltip = true,
    selectedTooltipThreshold = DEFAULT_SELECTED_TOOLTIP_THRESHOLD,
    selectedTooltipPosition = 'top',
    selectedTooltipDelay,
    selectedTooltipBgColor,
    selectedTooltipTextColor,
    selectedTooltipProps,
}) {
    const findOption = createFindOption(options);

    const selectedOption = multiSelect ? undefined : findOption(value);
    const selectedOptions = multiSelect
        ? (Array.isArray(value) ? value : []).map(findOption).filter(Boolean)
        : undefined;

    // variant="flat": sin caja ni borde ni subrayado; el texto se muestra completo
    // (ancho según contenido, sin ellipsis). fullWidth por default es true solo en "outlined".
    const isFlat = variant === 'flat';
    // disabled / readOnly (también los manda SchemaForm con readonly): no abre el listado,
    // no deja limpiar la selección y se ve como los demás campos bloqueados.
    const locked = disabled || readOnly;

    // El listado va en un portal y se posiciona contra el campo. Si el campo se mueve (scroll de
    // la página o de un contenedor, p. ej. una fila de tabla o un paso que se desplaza) el listado
    // queda flotando lejos de su campo o encima del header. Para no mostrarlo desancorado, se
    // cierra al hacer scroll fuera de él; el scroll dentro del propio listado no lo cierra.
    const [open, setOpen] = React.useState(false);
    React.useEffect(() => {
        if (!open) return undefined;
        const onScroll = (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest('[role="listbox"]')) return;
            setOpen(false);
        };
        document.addEventListener('scroll', onScroll, true);
        return () => document.removeEventListener('scroll', onScroll, true);
    }, [open]);
    // variant="underline": como outlined (ancho completo por default) pero sin caja, solo la línea
    // inferior; lineColor / lineFocusColor recolorean la línea (reposo / foco).
    const isUnderline = variant === UNDERLINE_VARIANT;
    const resolvedFullWidth = fullWidth ?? !isFlat;

    // En flat el input se dimensiona en ch según el texto visible (label seleccionado o
    // placeholder), así el valor se ve completo y no queda cortado.
    const flatText = multiSelect ? (placeholder || '') : (selectedOption?.label || placeholder || '');
    const flatInputWidth = `${Math.ceil(measureTextPx(flatText) + 2)}px`;

    const displayLabel = label ? (
        <span>
            {label}
            {required && <span style={{ color: requiredColor, marginLeft: '4px' }}>**</span>}
        </span>
    ) : undefined;

    // Tooltip con todas las selecciones (solo multiSelect, opt-in por prop) cuando superan el umbral.
    const showTooltipNow = showSelectedTooltip && multiSelect && (selectedOptions?.length ?? 0) > selectedTooltipThreshold;
    const selectedLabelsText = (selectedOptions ?? []).map((opt) => opt.label).join(', ');

    // En outlined/underline las props principales (bgColor, textColor, borderColor) también
    // tematizan el desplegable para que no quede blanco sobre fondos oscuros. En variant="flat"
    // (usado como badge/pill de color en tablas) el desplegable solo se recolorea si se pasan
    // props explícitas de dropdown/hover/accent.
    const resolvedLabelColor = labelColor ?? (!isFlat && (bgColor || textColor) ? textColor : undefined);
    const resolvedFocusColor = lineFocusColor ?? accentColor;
    const resolvedIconColor = iconColor ?? (!isFlat ? textColor : undefined);
    const resolvedDropdownBg = dropdownBgColor ?? (!isFlat ? bgColor : undefined);
    const resolvedDropdownText = dropdownTextColor ?? (!isFlat ? textColor : undefined);
    const resolvedDropdownBorder = dropdownBorderColor ?? (!isFlat ? borderColor : undefined);
    const resolvedOptionHoverBg =
        optionHoverBgColor ??
        hoverColor ??
        (resolvedDropdownBg ? 'color-mix(in srgb, currentColor 10%, transparent)' : undefined);
    const resolvedOptionSelectedBg =
        optionSelectedBgColor ??
        (accentColor
            ? `color-mix(in srgb, ${accentColor} 18%, transparent)`
            : resolvedDropdownBg
                ? 'color-mix(in srgb, currentColor 16%, transparent)'
                : undefined);
    const resolvedOptionSelectedHoverBg =
        optionSelectedBgColor ??
        (accentColor
            ? `color-mix(in srgb, ${accentColor} 26%, transparent)`
            : resolvedOptionHoverBg);
    const resolvedOptionSelectedText =
        optionSelectedTextColor ?? accentColor ?? resolvedDropdownText;

    const inputThemeSx = {
        ...(bgColor ? { '& .MuiInputBase-root': { backgroundColor: bgColor } } : {}),
        ...(textColor ? { '& .MuiInputBase-input': { color: textColor } } : {}),
        ...((placeholderColor || resolvedLabelColor) ? {
            '& .MuiInputBase-input::placeholder': {
                color: placeholderColor || resolvedLabelColor,
                opacity: placeholderColor ? 1 : 0.65,
            },
        } : {}),
        ...(resolvedLabelColor ? {
            '& .MuiInputLabel-root': { color: resolvedLabelColor },
            '& .MuiInputLabel-root.Mui-focused': { color: resolvedFocusColor || resolvedLabelColor },
        } : resolvedFocusColor && !isUnderline ? {
            '& .MuiInputLabel-root.Mui-focused': { color: resolvedFocusColor },
        } : {}),
        ...(!isUnderline && (borderColor || hoverBorderColor || resolvedFocusColor) ? {
            ...(borderColor ? { '& .MuiOutlinedInput-notchedOutline': { borderColor } } : {}),
            ...((hoverBorderColor || borderColor) ? {
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: hoverBorderColor || borderColor,
                },
            } : {}),
            ...((resolvedFocusColor || borderColor) ? {
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: resolvedFocusColor || borderColor,
                },
            } : {}),
        } : {}),
        ...(isUnderline ? underlineSx(lineColor ?? borderColor, resolvedFocusColor) : {}),
    };

    const paperSx = {
        ...(!wrapOptions ? { width: 'max-content', minWidth: '100%', maxWidth: 'min(90vw, 480px)' } : {}),
        ...(resolvedDropdownBg ? { backgroundColor: resolvedDropdownBg } : {}),
        ...(resolvedDropdownText ? {
            color: resolvedDropdownText,
            '& .MuiAutocomplete-noOptions': { color: resolvedDropdownText },
        } : {}),
        ...(resolvedDropdownBorder ? { border: `1px solid ${resolvedDropdownBorder}` } : {}),
    };

    const listboxColorSx = {
        ...(resolvedDropdownText ? {
            '& .MuiAutocomplete-option': { color: resolvedDropdownText },
        } : {}),
        ...(resolvedOptionHoverBg ? {
            '&& .MuiAutocomplete-option:hover, && .MuiAutocomplete-option.Mui-focused': {
                backgroundColor: resolvedOptionHoverBg,
            },
        } : {}),
        ...((resolvedOptionSelectedBg || resolvedOptionSelectedText) ? {
            '&& .MuiAutocomplete-option[aria-selected="true"]': {
                ...(resolvedOptionSelectedBg ? { backgroundColor: resolvedOptionSelectedBg } : {}),
                ...(resolvedOptionSelectedText ? { color: resolvedOptionSelectedText } : {}),
            },
            '&& .MuiAutocomplete-option[aria-selected="true"]:hover, && .MuiAutocomplete-option[aria-selected="true"].Mui-focused': {
                ...(resolvedOptionSelectedHoverBg ? { backgroundColor: resolvedOptionSelectedHoverBg } : {}),
                ...(resolvedOptionSelectedText ? { color: resolvedOptionSelectedText } : {}),
            },
        } : {}),
    };

    const autocomplete = (
        <Autocomplete
            id={id}
            open={open}
            onOpen={() => setOpen(true)}
            onClose={() => setOpen(false)}
            sx={isFlat
                ? {
                    display: 'inline-flex',
                    alignItems: 'center',
                    width: resolvedFullWidth ? '100%' : 'auto',
                    m: 0,
                    px: '12px',
                    py: '4px',
                    borderRadius: '15px', // badge: pastilla redondeada
                    background: bgColor ?? 'color-mix(in srgb, currentColor 12%, transparent)',
                    border: `1px solid ${borderColor ?? 'transparent'}`,
                    cursor: 'pointer',
                    // "&&" sube la especificidad para ganarle al width/min-width que MUI
                    // le pone al input de Autocomplete.
                    '&& .MuiAutocomplete-input': {
                        ...(textColor ? { color: textColor } : {}),
                        flexGrow: 0,
                        width: flatInputWidth,
                        minWidth: 0,
                        padding: 0,
                        cursor: 'pointer',
                        textOverflow: 'clip',
                        overflow: 'visible',
                    }
                }
                : {
                    width: resolvedFullWidth ? '100%' : 300,
                    m: 0,
                    // multiSelect: los chips no hacen salto de línea (el campo no crece en alto),
                    // los que no entran se recortan y el tooltip lista todos.
                    ...(multiSelect ? {
                        '& .MuiAutocomplete-inputRoot': { flexWrap: 'nowrap', overflow: 'hidden', minWidth: 0 },
                        '& .MuiChip-root': { maxWidth: '100%', minWidth: 0 },
                    } : {}),
                    ...inputThemeSx,
                }}
            style={style}
            className={className}
            options={options}
            autoHighlight
            openOnFocus
            disabled={locked}
            readOnly={readOnly}
            disableClearable={disableClearable || isFlat || locked}
            multiple={multiSelect}
            disableCloseOnSelect={multiSelect}
            getOptionLabel={(option) => option.label || ""}
            value={multiSelect ? selectedOptions : selectedOption}
            onChange={(event, newValue) => {
                if (multiSelect) {
                    onChange({ target: { value: newValue.map((opt) => opt.value) } });
                } else {
                    onChange({ target: { value: newValue ? newValue.value : "" } });
                }
            }}
            isOptionEqualToValue={(option, val) =>
                String(option.value) === String(val?.value) ||
                normalizeVal(option.value) === normalizeVal(val?.value) ||
                normalizeVal(option.label) === normalizeVal(val?.label)
            }
            slotProps={{
                popper: {
                    sx: { zIndex: popperZIndex }
                },
                // Sin wrapOptions el listado toma el ancho de su contenido y las opciones no hacen
                // salto de línea, pero nunca más angosto que el input (minWidth 100% del popper, que mide
                // lo mismo que el campo): un selector ancho tiene un desplegable igual de ancho.
                paper: Object.keys(paperSx).length > 0 ? { sx: paperSx } : undefined,
                popupIndicator: resolvedIconColor ? { sx: { color: resolvedIconColor } } : undefined,
                clearIndicator: resolvedIconColor ? { sx: { color: resolvedIconColor } } : undefined,
                chip: (chipBgColor || chipTextColor || chipIconColor) ? {
                    sx: {
                        ...(chipBgColor ? { backgroundColor: chipBgColor } : {}),
                        ...(chipTextColor ? { color: chipTextColor } : {}),
                        ...(chipIconColor ? { '& .MuiChip-deleteIcon': { color: chipIconColor } } : {})
                    }
                } : undefined,
                // hideScrollbar=true (default): la lista sigue haciendo scroll (rueda/teclado/
                // touch), solo se oculta la barra. hideScrollbar=false: barra visible con la
                // misma estética (grosor/color) que el componente ScrollBar de la librería.
                listbox: hideScrollbar
                    ? {
                        sx: {
                            scrollbarWidth: 'none',
                            msOverflowStyle: 'none',
                            '&::-webkit-scrollbar': { display: 'none' },
                            ...listboxColorSx,
                        }
                    }
                    : {
                        className: styles.listbox,
                        style: scrollbarColor ? { '--selector-scrollbar-thumb': scrollbarColor } : undefined,
                        ...(Object.keys(listboxColorSx).length > 0 ? { sx: listboxColorSx } : {}),
                    }
            }}
            renderOption={(props, option, { selected }) => (
                <SelectorOption
                    key={props.key}
                    props={props}
                    option={option}
                    selected={selected}
                    multiSelect={multiSelect}
                    wrapOptions={wrapOptions}
                    checkedBgColor={checkedBgColor}
                    checkedLabelColor={checkedLabelColor}
                />
            )}
            renderInput={(params) => (
                <SelectorInput
                    params={params}
                    label={displayLabel}
                    placeholder={placeholder}
                    isFlat={isFlat}
                    isUnderline={isUnderline}
                />
            )}
        />
    );

    if (!showTooltipNow) return autocomplete;

    return (
        // selectedTooltipProps va primero: text, children y el ancho del wrapper son del Selector.
        <ModalTooltip
            {...selectedTooltipProps}
            text={selectedLabelsText}
            position={selectedTooltipPosition}
            delay={selectedTooltipDelay}
            bgColor={selectedTooltipBgColor}
            textColor={selectedTooltipTextColor}
            style={{ display: 'block', width: '100%', ...selectedTooltipProps?.style }}
        >
            {autocomplete}
        </ModalTooltip>
    );
}
