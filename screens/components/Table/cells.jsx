import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { LIGHT_COLORS } from '../../../common/theme/colors';
import Button from '../Button';
import Chip from '../Chip/index';
import Swich from '../Swich/index';
import Checks from '../Checks/index';
import Input from '../Input/index';
import Text from '../Text/index';
import MenuPopover from '../Material-UI/Components/MenuPopover/index';
import Selector from '../Material-UI/Components/Selector/index';
import AnchoredCalendar from '../CalendarPicker/components/AnchoredCalendar/index';
import { formatDateValue } from './utils';

// Las celdas interactivas viven dentro de una fila que puede ser clicable/expandible: el click
// no debe burbujear a la fila.
const stop = (e) => e.stopPropagation();

const resolve = (value, row) => (typeof value === 'function' ? value(row) : value);

export function LinkCell({ col, row, value, linkColor }) {
  const href = resolve(col.href, row) ?? (typeof value === 'string' ? value : undefined);
  const text = resolve(col.text, row) ?? value;
  if (text === undefined || text === null || text === '') return null;
  return (
    <a
      href={href}
      target={col.target ?? (href ? '_blank' : undefined)}
      rel="noopener noreferrer"
      onClick={(e) => { e.stopPropagation(); col.onClick?.(row, e); }}
      style={{ color: col.linkColor || linkColor || '#2563eb', textDecoration: 'underline' }}
    >
      {text}
    </a>
  );
}

export function ButtonCell({ col, row }) {
  return (
    <Button
      size={Button.SIZES.SMALL}
      variant={Button.VARIANTS.PRIMARY}
      color={Button.COLORS.PRIMARY}
      {...col.buttonProps}
      icon={col.icon}
      disabled={resolve(col.disabled, row) ?? false}
      onClick={(e) => { e.stopPropagation(); col.onClick?.(row, e); }}
    >
      {resolve(col.text, row) ?? col.label}
    </Button>
  );
}

export function SwitchCell({ col, row, value }) {
  return (
    <span onClick={stop} style={{ display: 'inline-flex' }}>
      <Swich
        value={!!value}
        disabled={resolve(col.disabled, row) ?? false}
        showIcons={col.showIcons}
        activeColor={col.activeColor}
        inactiveColor={col.inactiveColor}
        showTooltip={col.showTooltip ?? false}
        onChange={(next) => col.onChange?.(row, next)}
      />
    </span>
  );
}

export function CheckCell({ col, row, value }) {
  return (
    <span onClick={stop} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Checks
        iconOnly
        size={col.size ?? 'small'}
        checked={!!value}
        disabled={resolve(col.disabled, row) ?? false}
        checkedBgColor={col.checkedBgColor}
        checkColor={col.checkColor ?? LIGHT_COLORS.accent}
        uncheckedColor={col.uncheckedColor ?? LIGHT_COLORS.textMuted}
        ariaLabel={resolve(col.ariaLabel, row)}
        onChange={() => col.onChange?.(row, !value)}
        {...col.checkProps}
      />
    </span>
  );
}

export function DateCell({ col, value }) {
  return <>{formatDateValue(value, col.format, col.locale)}</>;
}

export function NumberCell({ col, value }) {
  if (value === null || value === undefined || value === '') return null;
  return <>{typeof value === 'number' ? value.toLocaleString(col.locale ?? 'es-AR', col.numberFormat) : value}</>;
}

// Input editable en la celda. Mantiene el texto en estado local (así se puede tipear aunque el
// consumidor no actualice `data` en cada tecla) y avisa con onChange(row, next) en cada cambio;
// se resincroniza cuando cambia el valor de la fila. `inputType: 'number'` usa el Input numérico
// y entrega un número (o undefined si está vacío). `onCommit(row, next)` se llama al salir del campo.
export function InputCell({ col, row, value }) {
  const [text, setText] = useState(value ?? '');
  useEffect(() => { setText(value ?? ''); }, [value]);
  const isNumber = col.inputType === 'number';
  const parse = (raw) => (isNumber ? (raw === '' ? undefined : Number(raw)) : raw);

  return (
    <span onClick={stop} onKeyDown={(e) => e.stopPropagation()} style={{ display: 'block', minWidth: col.minInputWidth ?? 120 }}>
      <Input
        id={`${col.key}-${row[col.rowId ?? 'id'] ?? ''}`}
        numeric={isNumber}
        min={col.min}
        max={col.max}
        showStepper={false}
        type={isNumber ? undefined : (col.inputType || 'text')}
        autoCorrect={col.autoCorrect ?? true}
        value={text}
        placeholder={col.placeholder}
        disabled={resolve(col.disabled, row) ?? false}
        error={resolve(col.error, row)}
        bgColor={col.bgColor}
        textColor={col.textColor}
        onChange={(e) => {
          setText(e.target.value);
          col.onChange?.(row, parse(e.target.value));
        }}
        onBlur={(e) => col.onCommit?.(row, parse(e.target.value))}
      />
    </span>
  );
}

// Selector desplegable en la celda. `options`: [{ value, label }]. `selectorProps` (objeto o fn(row))
// se reenvía al Selector: ej. { variant: 'flat', textColor, bgColor } para verlo como badge.
export function SelectCell({ col, row, value }) {
  return (
    <span onClick={stop} style={{ display: 'block', minWidth: col.minInputWidth ?? 140 }}>
      <Selector
        id={`${col.key}-${row[col.rowId ?? 'id'] ?? ''}`}
        options={col.options || []}
        value={value}
        placeholder={col.placeholder}
        disableClearable={col.disableClearable ?? true}
        {...resolve(col.selectorProps, row)}
        onChange={(e) => col.onChange?.(row, e.target.value)}
      />
    </span>
  );
}

// Selector desplegable en celda usando `MenuPopover` (trigger tipo Chip + opciones en popover).
export function PopoverSelectCell({ col, row, value }) {
  const options = col.options || [];
  const disabled = resolve(col.disabled, row) ?? false;
  const activeOpt = options.find((opt) => opt.value === value);
  const chipStyleProps = resolve(col.chipProps, row) || {};
  const popoverProps = resolve(col.popoverProps, row) || {};

  return (
    <span onClick={stop} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <MenuPopover
        selectionMode="single"
        selectedValues={value}
        showArrow={col.showArrow ?? true}
        showCheckIcon={col.showCheckIcon ?? true}
        showActiveCount={false}
        disabled={disabled}
        loading={Boolean(resolve(col.loading, row))}
        loadingVariant={col.loadingVariant}
        loadingSize={col.loadingSize}
        loadingText={col.loadingText}
        loadingColor={col.loadingColor}
        loadingSkeletonRows={col.loadingSkeletonRows}
        loadingProps={col.loadingProps}
        skeletonProps={col.skeletonProps}
        error={resolve(col.error, row)}
        errorIcon={col.errorIcon}
        errorIconSize={col.errorIconSize}
        errorIconColor={col.errorIconColor}
        errorText={resolve(col.errorText, row)}
        errorTextColor={col.errorTextColor}
        onRetry={col.onRetry ? () => col.onRetry(row) : undefined}
        retryLabel={col.retryLabel}
        empty={Boolean(resolve(col.empty, row))}
        emptyIcon={col.emptyIcon}
        emptyIconSize={col.emptyIconSize}
        emptyIconColor={col.emptyIconColor}
        emptyText={resolve(col.emptyText, row)}
        emptyTextColor={col.emptyTextColor}
        minWidth={col.popoverMinWidth ?? 176}
        accentColor={col.accentColor ?? LIGHT_COLORS.accent}
        bgColor={LIGHT_COLORS.surface}
        textColor={LIGHT_COLORS.text}
        borderColor={LIGHT_COLORS.border}
        schema={{
          title: col.popoverTitle,
          options: options.map((opt) => ({
            value: opt.value,
            label: opt.label,
            icon: opt.icon,
            color: opt.color,
            bgColor: opt.bgColor,
            textColor: opt.textColor,
            borderColor: opt.borderColor,
            disabled: opt.disabled,
          })),
        }}
        onSelectionChange={(next) => {
          if (next !== null && next !== undefined) {
            col.onChange?.(row, next);
          }
        }}
        trigger={({ open, handleClick }) => (
          <Chip
            label={activeOpt?.label ?? value ?? col.placeholder ?? 'Elegir'}
            variant={chipStyleProps.variant ?? 'soft'}
            size="small"
            radius="999px"
            disabled={disabled}
            selected={open}
            endIcon={ChevronDown}
            bgColor={chipStyleProps.bgColor ?? activeOpt?.bgColor}
            textColor={chipStyleProps.textColor ?? activeOpt?.textColor}
            borderColor={chipStyleProps.borderColor ?? activeOpt?.borderColor}
            accentColor={chipStyleProps.accentColor ?? activeOpt?.color ?? LIGHT_COLORS.accent}
            onClick={handleClick}
            {...chipStyleProps}
          />
        )}
        {...popoverProps}
      />
    </span>
  );
}

// Fecha editable con el CalendarPicker de la librería. La celda muestra la fecha formateada y, al hacer
// click, abre el calendario compacto (`variant="compact"`, configurable vía `calendarVariant`/`calendarProps`)
// en un portal anclado a la celda (así no lo recorta el overflow de la tabla).
// `onChange(row, 'YYYY-MM-DD')` ('' si se usa "Borrar").
export function DatePickerCell({ col, row, value }) {
  const [rect, setRect] = useState(null);
  const disabled = resolve(col.disabled, row) ?? false;
  const text = formatDateValue(value, col.format, col.locale);
  const calendarProps = resolve(col.calendarProps, row) || {};

  return (
    <span onClick={stop} style={{ display: 'block', minWidth: col.minInputWidth ?? 120 }}>
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => setRect(e.currentTarget.getBoundingClientRect())}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 10px', font: 'inherit',
          color: 'inherit', background: 'transparent', border: `1px solid ${LIGHT_COLORS.borderStrong}`, borderRadius: 6,
          cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <Text variant="inherit" noWrap style={{ opacity: text ? 1 : 0.5 }}>
          {text || col.placeholder || 'Elegir fecha'}
        </Text>
        <CalendarDays size={15} style={{ color: LIGHT_COLORS.textMuted, flexShrink: 0 }} />
      </button>
      {rect && (
        <AnchoredCalendar
          rect={rect}
          variant={col.calendarVariant ?? 'compact'}
          value={value || undefined}
          accentColor={col.accentColor}
          {...calendarProps}
          onPick={(next) => { setRect(null); col.onChange?.(row, next); }}
          onClose={() => setRect(null)}
        />
      )}
    </span>
  );
}
