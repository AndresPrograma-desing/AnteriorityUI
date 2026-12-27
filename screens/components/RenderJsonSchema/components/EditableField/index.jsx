import React from 'react';
import CalendarPicker from '../../../CalendarPicker/index';
import Checks from '../../../Checks/index';
import Input from '../../../Input/index';
import OptionButton from '../../../OptionButton/index';
import Swich from '../../../Swich/index';
import Text from '../../../Text/index';
import Search from '../../../Material-UI/Components/Search/index';
import Selector from '../../../Material-UI/Components/Selector/index';
import {
  DEFAULT_ACCENT_COLOR,
  DEFAULT_CHIP_RADIUS,
  DEFAULT_EDITABLE_LABELS,
  DEFAULT_INPUT_RADIUS,
  RJS_WIDGETS,
} from '../../constants';
import {
  buildCalendarThemeProps,
  extractSchemaOptions,
  getPropUiMeta,
  isDateRangeValue,
  resolveEditableWidget,
  resolveFieldPlaceholder,
} from '../../utils';
import styles from './index.module.css';

// Renderiza el control editable de la librería que corresponde a un campo del JSON Schema.
// Usa exclusivamente componentes públicos de AnteriorityUI (Search, Input, OptionButton,
// CalendarPicker, Selector, Swich, Checks, Text).
const EditableField = ({
  fieldKey,
  propSchema,
  value,
  onFieldChange,
  disabled = false,
  accentColor = DEFAULT_ACCENT_COLOR,
  bgColor,
  textColor,
  mutedTextColor,
  borderColor,
  inputBgColor,
  inputBorderColor,
  inputTextColor,
  chipBgColor,
  chipTextColor,
  chipBorderColor,
  inputProps = {},
  searchProps = {},
  selectorProps = {},
  calendarProps = {},
  optionButtonProps = {},
  switchProps = {},
  renderNestedObject,
}) => {
  const widget = resolveEditableWidget(propSchema);
  const ui = getPropUiMeta(propSchema);
  const isFieldDisabled = disabled || Boolean(propSchema?.readOnly || propSchema?.disabled || ui.disabled);
  const placeholder = resolveFieldPlaceholder(propSchema, widget);

  const resolvedInputBg = inputBgColor ?? bgColor;
  const resolvedInputBorder = inputBorderColor ?? borderColor;
  const resolvedInputText = inputTextColor ?? textColor;
  const resolvedMuted = mutedTextColor;

  if (widget === RJS_WIDGETS.OBJECT && typeof renderNestedObject === 'function') {
    return renderNestedObject(propSchema, value);
  }

  if (widget === RJS_WIDGETS.SEARCH) {
    return (
      <Search
        freeSolo
        showSearchIcon
        label=""
        size="small"
        borderRadius={DEFAULT_INPUT_RADIUS}
        placeholder={placeholder}
        value={typeof value === 'string' ? value : ''}
        onChange={(next) => onFieldChange(fieldKey, typeof next === 'string' ? next : '')}
        disabled={isFieldDisabled}
        bgColor={resolvedInputBg}
        textColor={resolvedInputText}
        borderColor={resolvedInputBorder}
        iconColor={resolvedMuted}
        {...searchProps}
      />
    );
  }

  if (widget === RJS_WIDGETS.CHIPS) {
    const rawOptions = extractSchemaOptions(propSchema);
    const isMulti = propSchema?.type === 'array';
    const includeAllOption = !isMulti && (propSchema?.includeAllOption ?? ui.includeAllOption);
    const allLabel = propSchema?.allOptionLabel ?? ui.allOptionLabel ?? DEFAULT_EDITABLE_LABELS.allOptionLabel;

    const options = includeAllOption && !rawOptions.some((o) => o.isAll || o.value === '')
      ? [{ value: '', label: allLabel, isAll: true }, ...rawOptions]
      : rawOptions;

    const selectedValues = isMulti
      ? (Array.isArray(value) ? value : [])
      : (value !== undefined && value !== null ? [value] : ['']);

    const handleToggle = (opt) => {
      if (isFieldDisabled || opt.disabled) return;
      if (isMulti) {
        const exists = selectedValues.includes(opt.value);
        const next = exists
          ? selectedValues.filter((item) => item !== opt.value)
          : [...selectedValues, opt.value];
        onFieldChange(fieldKey, next);
        return;
      }

      if (opt.isAll || opt.value === '') {
        onFieldChange(fieldKey, opt.value);
        return;
      }

      const isSame = value === opt.value;
      const allowDeselect = propSchema?.allowDeselect ?? ui.allowDeselect ?? true;
      onFieldChange(fieldKey, isSame && allowDeselect ? '' : opt.value);
    };

    const resolvedChipBg = chipBgColor ?? resolvedInputBg ?? '#ffffff';
    const resolvedChipText = chipTextColor ?? resolvedInputText ?? '#334155';
    const resolvedChipBorder = chipBorderColor ?? resolvedInputBorder ?? '#cbd5e1';

    return (
      <div className={styles.chipsGroup} role="group" aria-label={propSchema?.title || fieldKey}>
        {options.map((opt) => {
          const isSelected = isMulti
            ? selectedValues.includes(opt.value)
            : (opt.isAll || opt.value === ''
              ? value === undefined || value === null || value === '' || value === opt.value
              : value === opt.value);

          return (
            <OptionButton
              key={String(opt.value)}
              label={opt.label}
              icon={opt.icon}
              selected={isSelected}
              showCheckIcon={!opt.isAll && opt.value !== ''}
              size={OptionButton.SIZES.SMALL}
              radius={propSchema?.chipRadius ?? ui.chipRadius ?? DEFAULT_CHIP_RADIUS}
              disabled={isFieldDisabled || opt.disabled}
              color={opt.color || accentColor}
              bgColor={resolvedChipBg}
              textColor={resolvedChipText}
              iconColor={resolvedMuted ?? resolvedChipText}
              borderColor={resolvedChipBorder}
              hoverBgColor={`color-mix(in srgb, ${resolvedChipText} 7%, ${resolvedChipBg})`}
              hoverBorderColor={resolvedChipBorder}
              hoverTextColor={resolvedChipText}
              onClick={() => handleToggle(opt)}
              {...optionButtonProps}
            />
          );
        })}
      </div>
    );
  }

  if (widget === RJS_WIDGETS.DATE_RANGE) {
    const rangeVal = isDateRangeValue(value)
      ? { start: value.start || '', end: value.end || '' }
      : { start: '', end: '' };
    const showRangeInputs = (propSchema?.showRangeInputs ?? ui.showRangeInputs) !== false;
    const startPlaceholder = propSchema?.startPlaceholder ?? ui.startPlaceholder ?? DEFAULT_EDITABLE_LABELS.rangeStartPlaceholder;
    const endPlaceholder = propSchema?.endPlaceholder ?? ui.endPlaceholder ?? DEFAULT_EDITABLE_LABELS.rangeEndPlaceholder;
    const sharedCalendarColors = buildCalendarThemeProps({
      bgColor,
      textColor,
      mutedTextColor,
      borderColor,
      accentColor,
      inputBgColor: resolvedInputBg,
      inputTextColor: resolvedInputText,
      inputBorderColor: resolvedInputBorder,
    });
    const roundedInputSx = {
      '& .MuiInputBase-root': { borderRadius: DEFAULT_INPUT_RADIUS },
      ...(calendarProps?.inputSx || {}),
    };

    return (
      <div className={styles.dateRangeGroup}>
        <CalendarPicker
          name={fieldKey}
          range
          value={rangeVal}
          minDate={propSchema?.minDate ?? ui.minDate}
          maxDate={propSchema?.maxDate ?? ui.maxDate}
          disabled={isFieldDisabled}
          showFooter
          labels={{
            rangePlaceholder: placeholder,
            ...(calendarProps?.labels || {}),
          }}
          {...sharedCalendarColors}
          {...calendarProps}
          inputSx={roundedInputSx}
          onChange={(e) => onFieldChange(fieldKey, e.target.value)}
        />

        {showRangeInputs && (
          <div className={styles.dateRangeSubRow}>
            <CalendarPicker
              name={`${fieldKey}-start`}
              value={rangeVal.start}
              minDate={propSchema?.minDate ?? ui.minDate}
              maxDate={rangeVal.end || propSchema?.maxDate || ui.maxDate}
              disabled={isFieldDisabled}
              showFooter
              labels={{
                placeholder: startPlaceholder,
                ...(calendarProps?.labels || {}),
              }}
              {...sharedCalendarColors}
              {...calendarProps}
              inputSx={roundedInputSx}
              onChange={(e) => onFieldChange(fieldKey, { ...rangeVal, start: e.target.value })}
            />
            <CalendarPicker
              name={`${fieldKey}-end`}
              value={rangeVal.end}
              minDate={rangeVal.start || propSchema?.minDate || ui.minDate}
              maxDate={propSchema?.maxDate ?? ui.maxDate}
              disabled={isFieldDisabled}
              showFooter
              labels={{
                placeholder: endPlaceholder,
                ...(calendarProps?.labels || {}),
              }}
              {...sharedCalendarColors}
              {...calendarProps}
              inputSx={roundedInputSx}
              onChange={(e) => onFieldChange(fieldKey, { ...rangeVal, end: e.target.value })}
            />
          </div>
        )}
      </div>
    );
  }

  if (widget === RJS_WIDGETS.DATE) {
    const calendarColors = buildCalendarThemeProps({
      bgColor,
      textColor,
      mutedTextColor,
      borderColor,
      accentColor,
      inputBgColor: resolvedInputBg,
      inputTextColor: resolvedInputText,
      inputBorderColor: resolvedInputBorder,
    });

    return (
      <CalendarPicker
        name={fieldKey}
        value={typeof value === 'string' ? value : ''}
        minDate={propSchema?.minDate ?? ui.minDate}
        maxDate={propSchema?.maxDate ?? ui.maxDate}
        disabled={isFieldDisabled}
        showFooter
        labels={{
          placeholder,
          ...(calendarProps?.labels || {}),
        }}
        {...calendarColors}
        {...calendarProps}
        inputSx={{
          '& .MuiInputBase-root': { borderRadius: DEFAULT_INPUT_RADIUS },
          ...(calendarProps?.inputSx || {}),
        }}
        onChange={(e) => onFieldChange(fieldKey, e.target.value)}
      />
    );
  }

  if (widget === RJS_WIDGETS.SELECT) {
    const options = extractSchemaOptions(propSchema);
    const isMulti = propSchema?.type === 'array';
    return (
      <Selector
        id={`rjs-select-${fieldKey}`}
        options={options}
        multiSelect={isMulti}
        placeholder={placeholder}
        value={isMulti ? (Array.isArray(value) ? value : []) : (value ?? '')}
        disabled={isFieldDisabled}
        borderRadius={DEFAULT_INPUT_RADIUS}
        bgColor={resolvedInputBg}
        textColor={resolvedInputText}
        borderColor={resolvedInputBorder}
        iconColor={resolvedMuted}
        accentColor={accentColor}
        dropdownBgColor={bgColor}
        dropdownTextColor={textColor}
        dropdownBorderColor={borderColor}
        onChange={(e) => onFieldChange(fieldKey, e.target.value)}
        {...selectorProps}
      />
    );
  }

  if (widget === RJS_WIDGETS.CHECKBOX) {
    return (
      <Checks
        checked={Boolean(value)}
        onChange={(checked) => onFieldChange(fieldKey, Boolean(checked))}
        disabled={isFieldDisabled}
        label={propSchema?.description || propSchema?.title || fieldKey}
        activeColor={accentColor}
      />
    );
  }

  if (widget === RJS_WIDGETS.BOOLEAN) {
    return (
      <div className={styles.booleanRow}>
        <Swich
          value={Boolean(value)}
          onChange={(next) => onFieldChange(fieldKey, Boolean(next))}
          disabled={isFieldDisabled}
          activeColor={accentColor}
          size="small"
          {...switchProps}
        />
        {propSchema?.description && (
          <Text variant="caption" color={resolvedMuted}>
            {propSchema.description}
          </Text>
        )}
      </div>
    );
  }

  const isNumeric = widget === RJS_WIDGETS.NUMBER;
  return (
    <Input
      id={`rjs-input-${fieldKey}`}
      numeric={isNumeric}
      placeholder={placeholder}
      value={value ?? ''}
      disabled={isFieldDisabled}
      bgColor={resolvedInputBg}
      textColor={resolvedInputText}
      sx={{
        '& .MuiInputBase-root': { borderRadius: DEFAULT_INPUT_RADIUS },
        ...(resolvedInputBorder
          ? {
              '& .MuiOutlinedInput-notchedOutline': { borderColor: resolvedInputBorder },
              '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: resolvedInputBorder,
              },
            }
          : {}),
        ...(inputProps?.sx || {}),
      }}
      onChange={(e) => {
        const raw = e?.target ? e.target.value : e;
        if (isNumeric) {
          onFieldChange(fieldKey, raw === '' ? '' : Number(raw));
        } else {
          onFieldChange(fieldKey, raw);
        }
      }}
      {...inputProps}
    />
  );
};

export default EditableField;
