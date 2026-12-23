import * as React from 'react';
import Autocomplete from '@mui/material/Autocomplete';
import { ChevronDown } from 'lucide-react';
import styles from './index.module.css';
import { DEFAULT_POPPER_Z_INDEX, DEFAULT_SELECTED_TOOLTIP_THRESHOLD } from './constants.js';
import Chip from '../../../Chip/index';
import ModalTooltip from '../../../ModalTooltip/ModalTooltip';
import {
    normalizeVal,
    createFindOption,
    measureTextPx,
    computeMultiChipLayout,
} from './utils.js';
import { SelectorOption, SelectorInput, OptionAdornment } from './components/index';
import { UNDERLINE_VARIANT, underlineSx } from '../../../../../common/utils/underlineSx';

const useIsomorphicLayoutEffect =
    typeof window !== 'undefined' ? React.useLayoutEffect : React.useEffect;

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
    hoverBgColor,
    borderColor,
    hoverBorderColor,
    borderRadius,
    fontSize,
    popupIcon,
    dotSize = 8,
    optionIconSize = 15,
    showSelectedAdornment = true,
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
    maxVisibleChips,
    overflowChipLabel,
    overflowChipBgColor,
    overflowChipTextColor,
    overflowChipBorderColor,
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
    const autocompleteRef = React.useRef(null);
    const [containerWidth, setContainerWidth] = React.useState(0);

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

    // En multiSelect medimos el ancho real del campo para renderizar solo los chips
    // que caben a tamaño completo (sin aplastarse) y mostrar `+X` con las restantes.
    useIsomorphicLayoutEffect(() => {
        if (!multiSelect) return undefined;
        const node = autocompleteRef.current;
        if (!node) return undefined;

        const measure = () => {
            const inputRoot = node.querySelector?.('.MuiInputBase-root') || node;
            const nextWidth = inputRoot.clientWidth || node.clientWidth || 0;
            if (nextWidth > 0) {
                setContainerWidth((prev) => (Math.abs(prev - nextWidth) > 1 ? nextWidth : prev));
            }
        };

        measure();
        if (typeof ResizeObserver === 'undefined') {
            window.addEventListener('resize', measure);
            return () => window.removeEventListener('resize', measure);
        }

        const observer = new ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
    }, [multiSelect]);
    // variant="underline": como outlined (ancho completo por default) pero sin caja, solo la línea
    // inferior; lineColor / lineFocusColor recolorean la línea (reposo / foco).
    const isUnderline = variant === UNDERLINE_VARIANT;
    const resolvedFullWidth = fullWidth ?? !isFlat;

    // En flat el input se dimensiona según el texto visible (label seleccionado o
    // placeholder), así el valor se ve completo y no queda cortado.
    const flatText = multiSelect ? (placeholder || '') : (selectedOption?.label || placeholder || '');
    const parsedFontSizePx =
        typeof fontSize === 'number'
            ? fontSize
            : typeof fontSize === 'string' && fontSize.endsWith('px')
                ? parseFloat(fontSize) || 14
                : typeof fontSize === 'string' && fontSize.endsWith('rem')
                    ? (parseFloat(fontSize) || 0.875) * 16
                    : 15;
    const flatInputWidth = `${Math.ceil(measureTextPx(flatText, parsedFontSizePx) + 4)}px`;

    const resolvedBorderRadius =
        borderRadius !== undefined
            ? typeof borderRadius === 'number'
                ? `${borderRadius}px`
                : borderRadius
            : undefined;

    const resolvedFontSize =
        fontSize !== undefined
            ? typeof fontSize === 'number'
                ? `${fontSize}px`
                : fontSize
            : undefined;

    const resolvedPopupIcon = React.useMemo(() => {
        if (popupIcon === undefined) return undefined;
        if (popupIcon === 'chevron') return <ChevronDown size={15} />;
        if (React.isValidElement(popupIcon)) return popupIcon;
        if (typeof popupIcon === 'function' || (typeof popupIcon === 'object' && popupIcon.$$typeof)) {
            const IconComp = popupIcon;
            return <IconComp size={15} />;
        }
        return popupIcon;
    }, [popupIcon]);

    const displayLabel = label ? (
        <span>
            {label}
            {required && <span style={{ color: requiredColor, marginLeft: '4px' }}>**</span>}
        </span>
    ) : undefined;

    const formatOverflowText = React.useCallback(
        (count) => (typeof overflowChipLabel === 'function' ? overflowChipLabel(count) : `+${count}`),
        [overflowChipLabel]
    );

    const endAdornmentsReserve = (disableClearable || isFlat || locked) ? 38 : 66;
    const availableChipsWidth = containerWidth > 0
        ? Math.max(0, containerWidth - endAdornmentsReserve - 22)
        : 0;

    const multiChipLayout = React.useMemo(
        () =>
            multiSelect
                ? computeMultiChipLayout(selectedOptions, availableChipsWidth, {
                    maxVisibleChips,
                    formatOverflowLabel: formatOverflowText,
                    dotSize,
                    iconSize: Math.min(optionIconSize, 14),
                })
                : { visibleCount: 0, hiddenCount: 0, singleChipMaxWidth: undefined },
        [multiSelect, selectedOptions, availableChipsWidth, maxVisibleChips, formatOverflowText, dotSize, optionIconSize]
    );

    // Tooltip con todas las selecciones (solo multiSelect, opt-in por prop) cuando hay chips
    // ocultos en `+X` o cuando superan el umbral configurado.
    const showTooltipNow =
        showSelectedTooltip &&
        multiSelect &&
        (multiChipLayout.hiddenCount > 0 || (selectedOptions?.length ?? 0) > selectedTooltipThreshold);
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
        ...((bgColor || resolvedBorderRadius || hoverBgColor) ? {
            '& .MuiInputBase-root': {
                ...(bgColor ? { backgroundColor: bgColor } : {}),
                ...(resolvedBorderRadius ? { borderRadius: resolvedBorderRadius } : {}),
                ...(hoverBgColor ? { '&:hover': { backgroundColor: hoverBgColor } } : {}),
            },
        } : {}),
        ...((textColor || resolvedFontSize) ? {
            '& .MuiInputBase-input': {
                ...(textColor ? { color: textColor } : {}),
                ...(resolvedFontSize ? { fontSize: resolvedFontSize } : {}),
            },
        } : {}),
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

    const resolvedChipBg = chipBgColor ?? (bgColor ? 'color-mix(in srgb, currentColor 14%, transparent)' : undefined);
    const resolvedChipText = chipTextColor ?? textColor;
    const resolvedChipDeleteIcon = chipIconColor ?? resolvedIconColor;

    const renderMultiValue = (tagValue, getItemProps) => {
        if (!Array.isArray(tagValue) || tagValue.length === 0) return null;
        const { visibleCount, hiddenCount, singleChipMaxWidth } = multiChipLayout;
        const visibleTags = tagValue.slice(0, visibleCount);
        const nodes = visibleTags.map((option, index) => {
            const itemProps = getItemProps({ index });
            const hasAdornment = Boolean(
                option?.dotColor ||
                (option?.icon !== undefined && option?.icon !== null && option?.icon !== '')
            );
            return (
                <Chip
                    key={itemProps.key ?? option.value ?? index}
                    label={option.label}
                    size={Chip.SIZES.SMALL}
                    variant={Chip.VARIANTS.SOFT}
                    icon={
                        hasAdornment ? (
                            <OptionAdornment
                                option={option}
                                dotSize={Math.min(dotSize, 7)}
                                iconSize={Math.min(optionIconSize, 13)}
                                imageSize={14}
                            />
                        ) : undefined
                    }
                    disabled={locked}
                    onDelete={
                        locked
                            ? undefined
                            : (event) => {
                                event?.stopPropagation?.();
                                itemProps.onDelete?.(event);
                            }
                    }
                    deleteButtonProps={{
                        onMouseDown: (event) => event.stopPropagation(),
                    }}
                    bgColor={resolvedChipBg}
                    textColor={resolvedChipText}
                    deleteIconColor={resolvedChipDeleteIcon}
                    maxWidth={visibleCount === 1 && singleChipMaxWidth ? singleChipMaxWidth : undefined}
                    style={{
                        flexShrink: visibleCount === 1 && singleChipMaxWidth ? 1 : 0,
                        minWidth: visibleCount === 1 && singleChipMaxWidth ? 0 : 'max-content',
                    }}
                />
            );
        });

        if (hiddenCount > 0) {
            nodes.push(
                <Chip
                    key="__selector-overflow-count"
                    label={formatOverflowText(hiddenCount)}
                    size={Chip.SIZES.SMALL}
                    variant={Chip.VARIANTS.SOFT}
                    bgColor={overflowChipBgColor ?? resolvedChipBg}
                    textColor={overflowChipTextColor ?? resolvedChipText}
                    borderColor={overflowChipBorderColor}
                    style={{
                        flexShrink: 0,
                        minWidth: 'max-content',
                        fontWeight: 600,
                    }}
                />
            );
        }

        return nodes;
    };

    const autocomplete = (
        <Autocomplete
            ref={autocompleteRef}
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
                    px: '10px',
                    py: '4px',
                    borderRadius: resolvedBorderRadius ?? '15px', // badge: pastilla redondeada (configurable con borderRadius)
                    background: bgColor ?? 'color-mix(in srgb, currentColor 12%, transparent)',
                    border: `1px solid ${borderColor ?? 'transparent'}`,
                    transition: 'background-color 0.15s ease, border-color 0.15s ease',
                    cursor: 'pointer',
                    ...((hoverBgColor || hoverBorderColor) ? {
                        '&:hover': {
                            ...(hoverBgColor ? { background: hoverBgColor } : {}),
                            ...(hoverBorderColor ? { borderColor: hoverBorderColor } : {}),
                        },
                    } : {}),
                    // "&&" sube la especificidad para ganarle al width/min-width que MUI
                    // le pone al input de Autocomplete.
                    '&& .MuiAutocomplete-input': {
                        ...(textColor ? { color: textColor } : {}),
                        ...(resolvedFontSize ? { fontSize: resolvedFontSize } : {}),
                        flexGrow: 0,
                        width: flatInputWidth,
                        minWidth: 0,
                        padding: 0,
                        cursor: 'pointer',
                        textOverflow: 'clip',
                        overflow: 'visible',
                    },
                    ...(placeholderColor ? {
                        '&& .MuiAutocomplete-input::placeholder': {
                            color: placeholderColor,
                            opacity: 1,
                        },
                    } : {}),
                }
                : {
                    width: resolvedFullWidth ? '100%' : 300,
                    m: 0,
                    // multiSelect: los chips no hacen salto de línea ni se aplastan;
                    // los que caben se muestran a tamaño completo y el resto se agrupa en `+X`.
                    ...(multiSelect ? {
                        '& .MuiAutocomplete-inputRoot': {
                            flexWrap: 'nowrap',
                            overflow: 'hidden',
                            minWidth: 0,
                            gap: '4px',
                            alignItems: 'center',
                        },
                        '& .MuiAutocomplete-input': {
                            minWidth: (selectedOptions?.length ?? 0) > 0 ? '4px !important' : '30px',
                            width: (selectedOptions?.length ?? 0) > 0 ? '4px' : undefined,
                            padding: (selectedOptions?.length ?? 0) > 0 ? '2.5px 0 !important' : undefined,
                        },
                    } : {}),
                    ...inputThemeSx,
                }}
            style={style}
            className={className}
            options={options}
            popupIcon={resolvedPopupIcon}
            autoHighlight
            openOnFocus
            disabled={locked}
            readOnly={readOnly}
            disableClearable={disableClearable || isFlat || locked}
            multiple={multiSelect}
            disableCloseOnSelect={multiSelect}
            renderValue={multiSelect ? renderMultiValue : undefined}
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
                    dotSize={dotSize}
                    optionIconSize={optionIconSize}
                />
            )}
            renderInput={(params) => (
                <SelectorInput
                    params={params}
                    label={displayLabel}
                    placeholder={placeholder}
                    isFlat={isFlat}
                    isUnderline={isUnderline}
                    selectedOption={multiSelect ? null : selectedOption}
                    showSelectedAdornment={showSelectedAdornment}
                    dotSize={dotSize}
                    optionIconSize={optionIconSize}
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
