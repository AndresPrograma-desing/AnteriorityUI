import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { LIGHT_COLORS, THEME_MODES, getThemeColors } from '../../../common/theme/colors';
import { UiIcon, sanitizeUiUrl } from '../../../common/ui-config/index';
import Barnner from '../Barnner/index';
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

const isImageUrl = (value) =>
  typeof value === 'string' &&
  (/^(https?:|\/|\.|data:image\/)/i.test(value) || /\.(svg|png|jpe?g|webp|gif)(\?.*)?$/i.test(value));

const resolveButtonIcon = (icon, iconSize = 14) => {
  if (!icon) return undefined;
  if (typeof icon === 'string' && !isImageUrl(icon)) {
    return () => <UiIcon name={icon} size={iconSize} />;
  }
  return icon;
};

const emitCellChange = (col, row, next, onCellChange) => {
  col.onChange?.(row, next);
  onCellChange?.(row, col.key ?? col.accessor, next, col);
};

export function LinkCell({ col, row, value, linkColor }) {
  const rawHref = resolve(col.href, row) ?? (typeof value === 'string' ? value : undefined);
  const href = rawHref ? sanitizeUiUrl(rawHref) : undefined;
  const text = resolve(col.text, row) ?? value;
  if (text === undefined || text === null || text === '') return null;
  return (
    <a
      href={href || undefined}
      target={col.target ?? (href ? '_blank' : undefined)}
      rel="noopener noreferrer"
      onClick={(e) => { e.stopPropagation(); col.onClick?.(row, e); }}
      style={{ color: col.linkColor || linkColor || LIGHT_COLORS.accent, textDecoration: 'underline' }}
    >
      <Text variant="inherit" truncate>{text}</Text>
    </a>
  );
}

export function ButtonCell({ col, row, rowIndex, onAction }) {
  const text = resolve(col.text, row) ?? col.label;
  const icon = resolveButtonIcon(resolve(col.icon, row), col.iconSize ?? 14);
  return (
    <span onClick={stop} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Button
        size={Button.SIZES.SMALL}
        variant={Button.VARIANTS.PRIMARY}
        color={Button.COLORS.PRIMARY}
        {...resolve(col.buttonProps, row)}
        icon={icon}
        disabled={resolve(col.disabled, row) ?? false}
        onClick={(e) => {
          e.stopPropagation();
          col.onClick?.(row, e);
          onAction?.(col.actionId ?? col.key ?? col.accessor ?? 'button', {
            column: col,
            row,
            rowIndex,
          });
        }}
      >
        {text}
      </Button>
    </span>
  );
}

export function ActionsCell({ col, row, rowIndex, onAction, actionButtonsClassName, actionIconClassName, actionIconInvertClassName }) {
  const actionsList = resolve(col.actions, row) || [];
  if (!Array.isArray(actionsList) || actionsList.length === 0) return null;
  const justify =
    col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : (col.align || 'flex-start');

  return (
    <div
      onClick={stop}
      className={actionButtonsClassName}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        flexWrap: 'nowrap',
        justifyContent: justify,
      }}
    >
      {actionsList.map((act, actIdx) => {
        if (!act || act.hidden) return null;
        const isImgIcon = isImageUrl(act.icon);
        const safeImgSrc = isImgIcon ? sanitizeUiUrl(act.icon) : undefined;
        const buttonIcon = !isImgIcon ? resolveButtonIcon(act.icon, act.iconSize ?? 14) : undefined;
        const isDisabled = typeof act.disabled === 'function' ? act.disabled(row) : Boolean(act.disabled);
        const extraButtonProps = typeof act.buttonProps === 'function' ? act.buttonProps(row) : act.buttonProps;

        return (
          <Button
            key={act.id ?? act.label ?? actIdx}
            variant={act.variant || Button.VARIANTS.PRIMARY}
            size={act.size || Button.SIZES.SMALL}
            color={act.color || Button.COLORS.GREEN}
            icon={buttonIcon}
            {...extraButtonProps}
            onClick={(e) => {
              e.stopPropagation();
              act.onClick?.(row, e);
              onAction?.(act.id ?? act.label ?? `action-${actIdx}`, {
                action: act,
                column: col,
                row,
                rowIndex,
              });
            }}
            disabled={isDisabled}
          >
            {act.label}
            {safeImgSrc && (
              <img
                src={safeImgSrc}
                alt={act.label || ''}
                className={`${actionIconClassName || ''} ${act.invertIcon ? (actionIconInvertClassName || '') : ''}`.trim()}
              />
            )}
          </Button>
        );
      })}
    </div>
  );
}

export function SwitchCell({ col, row, value, onCellChange }) {
  return (
    <span onClick={stop} style={{ display: 'inline-flex' }}>
      <Swich
        value={!!value}
        disabled={resolve(col.disabled, row) ?? false}
        showIcons={col.showIcons}
        activeColor={col.activeColor}
        inactiveColor={col.inactiveColor}
        showTooltip={col.showTooltip ?? false}
        onChange={(next) => emitCellChange(col, row, next, onCellChange)}
      />
    </span>
  );
}

export function CheckCell({ col, row, value, onCellChange, theme }) {
  const palette = getThemeColors(theme === THEME_MODES.DARK ? THEME_MODES.DARK : THEME_MODES.LIGHT);
  return (
    <span onClick={stop} style={{ display: 'inline-flex', alignItems: 'center' }}>
      <Checks
        iconOnly
        size={col.size ?? 'small'}
        checked={!!value}
        disabled={resolve(col.disabled, row) ?? false}
        checkedBgColor={col.checkedBgColor}
        checkColor={col.checkColor ?? palette.accent}
        uncheckedColor={col.uncheckedColor ?? palette.textMuted}
        ariaLabel={resolve(col.ariaLabel, row)}
        onChange={() => emitCellChange(col, row, !value, onCellChange)}
        {...col.checkProps}
      />
    </span>
  );
}

export function DateCell({ col, value }) {
  const formatted = formatDateValue(value, col.format, col.locale);
  if (!formatted) return null;
  return <Text variant="inherit" noWrap style={{ fontVariantNumeric: 'tabular-nums' }}>{formatted}</Text>;
}

export function NumberCell({ col, value }) {
  if (value === null || value === undefined || value === '') return null;
  const formatted = typeof value === 'number'
    ? value.toLocaleString(col.locale ?? 'es-AR', col.numberFormat)
    : String(value);
  return <Text variant="inherit" noWrap style={{ fontVariantNumeric: 'tabular-nums' }}>{formatted}</Text>;
}

// Input editable en la celda. Mantiene el texto en estado local (así se puede tipear aunque el
// consumidor no actualice `data` en cada tecla) y avisa con onChange(row, next) en cada cambio;
// se resincroniza cuando cambia el valor de la fila. `inputType: 'number'` usa el Input numérico
// y entrega un número (o undefined si está vacío). `onCommit(row, next)` se llama al salir del campo.
export function InputCell({ col, row, value, onCellChange }) {
  const [text, setText] = useState(value ?? '');
  useEffect(() => { setText(value ?? ''); }, [value]);
  const isNumber = col.inputType === 'number';
  const parse = (raw) => (isNumber ? (raw === '' ? undefined : Number(raw)) : raw);

  return (
    <span onClick={stop} onKeyDown={(e) => e.stopPropagation()} style={{ display: 'block', minWidth: col.minInputWidth ?? 120, width: '100%' }}>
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
          emitCellChange(col, row, parse(e.target.value), onCellChange);
        }}
        onBlur={(e) => col.onCommit?.(row, parse(e.target.value))}
      />
    </span>
  );
}

// Selector desplegable en la celda. `options`: [{ value, label }]. `selectorProps` (objeto o fn(row))
// se reenvía al Selector: ej. { variant: 'underline' } o { variant: 'flat', textColor, bgColor }.
export function SelectCell({ col, row, value, onCellChange, theme }) {
  const isDark = theme === THEME_MODES.DARK;
  const palette = getThemeColors(isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT);
  const extraProps = resolve(col.selectorProps, row) || {};
  return (
    <span onClick={stop} style={{ display: 'block', minWidth: col.minInputWidth ?? 132, width: '100%' }}>
      <Selector
        id={`${col.key}-${row[col.rowId ?? 'id'] ?? ''}`}
        options={col.options || []}
        value={value}
        placeholder={col.placeholder}
        disableClearable={col.disableClearable ?? true}
        disabled={resolve(col.disabled, row) ?? false}
        textColor={isDark ? palette.text : undefined}
        bgColor={isDark ? palette.surface : undefined}
        borderColor={isDark ? palette.border : undefined}
        {...extraProps}
        onChange={(e) => emitCellChange(col, row, e.target.value, onCellChange)}
      />
    </span>
  );
}

// Selector desplegable en celda usando `MenuPopover` (trigger tipo Chip + opciones en popover).
export function PopoverSelectCell({ col, row, value, onCellChange, theme }) {
  const isDark = theme === THEME_MODES.DARK;
  const palette = getThemeColors(isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT);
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
        accentColor={col.accentColor ?? palette.accent}
        bgColor={palette.surface}
        textColor={palette.text}
        borderColor={palette.border}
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
            emitCellChange(col, row, next, onCellChange);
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
            accentColor={chipStyleProps.accentColor ?? activeOpt?.color ?? palette.accent}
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
export function DatePickerCell({ col, row, value, onCellChange, theme }) {
  const isDark = theme === THEME_MODES.DARK;
  const palette = getThemeColors(isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT);
  const [rect, setRect] = useState(null);
  const disabled = resolve(col.disabled, row) ?? false;
  const text = formatDateValue(value, col.format, col.locale);
  const calendarProps = resolve(col.calendarProps, row) || {};

  return (
    <span onClick={stop} style={{ display: 'inline-flex', minWidth: col.minInputWidth ?? 116 }}>
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => setRect(e.currentTarget.getBoundingClientRect())}
        style={{
          display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 9px', font: 'inherit',
          fontSize: '0.8rem',
          color: 'inherit', background: 'transparent', border: `1px solid ${palette.borderStrong}`, borderRadius: 6,
          cursor: disabled ? 'not-allowed' : 'pointer', opacity: disabled ? 0.6 : 1,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <Text variant="inherit" noWrap style={{ opacity: text ? 1 : 0.5 }}>
          {text || col.placeholder || 'Elegir fecha'}
        </Text>
        <CalendarDays size={14} style={{ color: palette.textMuted, flexShrink: 0 }} />
      </button>
      {rect && (
        <AnchoredCalendar
          rect={rect}
          variant={col.calendarVariant ?? 'compact'}
          theme={calendarProps.theme ?? (isDark ? THEME_MODES.DARK : THEME_MODES.LIGHT)}
          value={value || undefined}
          accentColor={col.accentColor ?? palette.accent}
          {...calendarProps}
          onPick={(next) => { setRect(null); emitCellChange(col, row, next, onCellChange); }}
          onClose={() => setRect(null)}
        />
      )}
    </span>
  );
}

// Renderizador unificado de celdas compartido entre `Table` (`A`, `B`, `responsive`) e `InboxTable`.
export function renderTableCell(col, row, rowIndex, ctx = {}) {
  const {
    linkColor,
    theme,
    onCellChange,
    onAction,
    getBadgeOverrideClass,
    actionButtonsClassName,
    actionIconClassName,
    actionIconInvertClassName,
    wrapPlainText = false,
  } = ctx;

  const value = row?.[col.accessor ?? col.key];

  if (col.type === 'actions' && (col.actions || typeof col.actions === 'function')) {
    return (
      <ActionsCell
        col={col}
        row={row}
        rowIndex={rowIndex}
        onAction={onAction}
        actionButtonsClassName={actionButtonsClassName}
        actionIconClassName={actionIconClassName}
        actionIconInvertClassName={actionIconInvertClassName}
      />
    );
  }
  if (col.type === 'badge') {
    const type = typeof col.badgeType === 'function' ? col.badgeType(row) : col.badgeType;
    const overrideClass = typeof getBadgeOverrideClass === 'function' ? getBadgeOverrideClass(type) : '';
    const extraBadgeClass = typeof col.badgeClass === 'function' ? col.badgeClass(row) : (col.badgeClass || '');
    return (
      <Barnner type={type} className={`${overrideClass} ${extraBadgeClass}`.trim()}>
        {col.render ? col.render(row, rowIndex) : value}
      </Barnner>
    );
  }
  if (col.render) return col.render(row, rowIndex);
  switch (col.type) {
    case 'link': return <LinkCell col={col} row={row} value={value} linkColor={linkColor} />;
    case 'button': return <ButtonCell col={col} row={row} rowIndex={rowIndex} onAction={onAction} />;
    case 'switch': return <SwitchCell col={col} row={row} value={value} onCellChange={onCellChange} />;
    case 'checkbox': return <CheckCell col={col} row={row} value={value} onCellChange={onCellChange} theme={theme} />;
    case 'input': return <InputCell col={col} row={row} value={value} onCellChange={onCellChange} />;
    case 'select': return <SelectCell col={col} row={row} value={value} onCellChange={onCellChange} theme={theme} />;
    case 'popover-select': return <PopoverSelectCell col={col} row={row} value={value} onCellChange={onCellChange} theme={theme} />;
    case 'datepicker': return <DatePickerCell col={col} row={row} value={value} onCellChange={onCellChange} theme={theme} />;
    case 'date': return <DateCell col={col} value={value} />;
    case 'number': return <NumberCell col={col} value={value} />;
    default:
      if (wrapPlainText && (typeof value === 'string' || typeof value === 'number')) {
        return <Text variant="inherit" truncate tooltip>{String(value)}</Text>;
      }
      return value;
  }
}
