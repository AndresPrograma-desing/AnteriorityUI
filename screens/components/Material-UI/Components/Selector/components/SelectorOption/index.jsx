import * as React from 'react';
import Box from '@mui/material/Box';
import Checks from '../../../../../Checks/index';
import OptionAdornment from '../OptionAdornment';
import styles from './index.module.css';

// Una fila del listado. Con multiSelect muestra el checkbox (Checks) y pasa
// los colores de check por prop. Soporta `option.dotColor` y `option.icon`
// (componente React/Lucide, JSX, URL de imagen o emoji).
export default function SelectorOption({
    props,
    option,
    selected,
    multiSelect = false,
    wrapOptions = false,
    checkedBgColor,
    checkedLabelColor,
    dotSize = 8,
    optionIconSize = 16,
}) {
    const { key, ...optionProps } = props;
    return (
        <Box
            key={key}
            component="li"
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                whiteSpace: wrapOptions ? 'normal' : 'nowrap',
                ...optionProps.sx,
            }}
            {...optionProps}
            className={[styles.option, optionProps.className].filter(Boolean).join(' ')}
        >
            {multiSelect && (
                <Checks
                    checked={selected}
                    iconOnly
                    checkedBgColor={checkedBgColor}
                    checkedLabelColor={checkedLabelColor}
                    style={{ pointerEvents: 'none' }}
                />
            )}
            <OptionAdornment
                option={option}
                dotSize={dotSize}
                iconSize={optionIconSize}
                imageSize={24}
            />
            {option.label}
        </Box>
    );
}
