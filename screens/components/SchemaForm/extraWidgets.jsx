import React, { useState } from 'react';
import { FileText } from 'lucide-react';
import { UiIcon } from '../../../common/ui-config/index';
import Barnner from '../Barnner/index';
import CalendarPicker from '../CalendarPicker/index';
import Chip from '../Chip/index';
import EmojiPicker from '../EmojiPicker/index';
import FileDropZone from '../FileDropZone/index';
import { FormTextArea } from '../FormControls/index';
import HoursPicker from '../HoursPicker/index';
import ImagePastePreview from '../ImagePastePreview/index';
import Input from '../Input/index';
import OptionButton from '../OptionButton/index';
import PasteImageField from '../PasteImageField/index';
import SegmentedControl from '../SegmentedControl/index';
import Swich from '../Swich/index';
import Text from '../Text/index';
import ToggleCard from '../ToggleCard/index';
import Search from '../Material-UI/Components/Search/index';
import { DEFAULT_WIDGET_LABELS } from './constants';
import {
  isImageDataOrUrl,
  readFileToDataURL,
  resolveWidgetEnumOptions,
} from './utils';
import styles from './index.module.css';

const firstError = (rawErrors) =>
  Array.isArray(rawErrors) && rawErrors.length > 0 ? rawErrors[0] : undefined;

function WidgetLabel({ label, required, color }) {
  if (!label) return null;
  return (
    <div className={styles.widgetLabelRow}>
      <Text variant="caption" className={styles.checkboxesLabel} style={{ margin: 0 }}>
        {label}
      </Text>
      {required && (
        <Text
          variant="inherit"
          className={styles.requiredMark}
          color={color}
        >
          **
        </Text>
      )}
    </div>
  );
}

function WidgetError({ errors }) {
  const message = firstError(errors);
  if (!message) return null;
  return (
    <Text variant="caption" className={styles.fieldError}>
      {message}
    </Text>
  );
}

function wrapIconAsComponent(icon, color, size = 16) {
  if (!icon) return undefined;
  if (typeof icon === 'function' || (typeof icon === 'object' && icon.$$typeof && !React.isValidElement(icon))) {
    return icon;
  }
  return function WrappedUiIcon({ size: s, color: c }) {
    return <UiIcon icon={icon} size={s ?? size} color={c ?? color} />;
  };
}

function resolveDynamicOption(option, formData) {
  return typeof option === 'function' ? option(formData) : option;
}

// ChipWidget (`'ui:widget': 'Chip'` o `'ChipWidget'`):
// - Con `enum` / `oneOf` / `options.items`: selector interactivo (único en `string`, múltiple en `array`).
// - Con `type: 'array'` sin enum: entrada libre de tags (escribe y Enter para agregar Chips borrables).
// - Sin opciones ni array editable: chip decorativo de estado (similar a BadgeWidget).
export function ChipWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  placeholder,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const [tagDraft, setTagDraft] = useState('');
  const locked = disabled || readonly;
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const formData = formContext?.formData ?? {};
  const isMulti = schema?.type === 'array';
  const enumOpts = resolveWidgetEnumOptions(schema, options);

  // Modo decorativo (condicional `when` + `text`)
  if (enumOpts.length === 0 && !isMulti) {
    if (options?.when && !options.when(formData)) return null;
    const chipLabel = resolveDynamicOption(options?.text, formData) ?? value ?? label;
    return (
      <div id={id} className={styles.widgetBlock}>
        <Chip
          label={String(chipLabel ?? '')}
          icon={options?.icon ? <UiIcon icon={options.icon} size={14} color={options?.iconColor} /> : undefined}
          variant={options?.variant ?? Chip.VARIANTS.SOFT}
          size={options?.size ?? Chip.SIZES.MEDIUM}
          radius={options?.radius ?? '999px'}
          bgColor={options?.bgColor}
          textColor={options?.textColor}
          iconColor={options?.iconColor}
          borderColor={options?.borderColor}
          accentColor={options?.accentColor}
        />
        <WidgetError errors={rawErrors} />
      </div>
    );
  }

  // Modo tags libres (`type: 'array'` sin enum)
  if (enumOpts.length === 0 && isMulti) {
    const tags = Array.isArray(value) ? value : [];
    const addTag = () => {
      const clean = tagDraft.trim();
      if (!clean || locked) return;
      if (!tags.includes(clean)) {
        onChange([...tags, clean]);
      }
      setTagDraft('');
    };

    return (
      <div id={id} className={styles.tagInputRow}>
        <WidgetLabel label={label} required={required} color={reqColor} />
        <Input
          placeholder={placeholder || options?.placeholder || DEFAULT_WIDGET_LABELS.addTagPlaceholder}
          value={tagDraft}
          disabled={locked}
          onChange={(e) => setTagDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              addTag();
            }
          }}
        />
        {tags.length > 0 && (
          <div className={styles.chipsRow}>
            {tags.map((tag) => (
              <Chip
                key={String(tag)}
                label={String(tag)}
                variant={options?.variant ?? Chip.VARIANTS.SOFT}
                size={options?.size ?? Chip.SIZES.SMALL}
                radius={options?.radius ?? '999px'}
                bgColor={options?.bgColor}
                textColor={options?.textColor}
                borderColor={options?.borderColor}
                accentColor={options?.accentColor}
                disabled={locked}
                onDelete={locked ? undefined : () => onChange(tags.filter((item) => item !== tag))}
              />
            ))}
          </div>
        )}
        <WidgetError errors={rawErrors} />
      </div>
    );
  }

  // Modo selector interactivo con `enum` / `oneOf`
  const selectedArr = isMulti
    ? (Array.isArray(value) ? value : [])
    : (value !== undefined && value !== null ? [value] : []);
  const allowDeselect = options?.allowDeselect ?? true;

  const handleToggle = (opt) => {
    if (locked || opt.disabled) return;
    if (isMulti) {
      const exists = selectedArr.includes(opt.value);
      onChange(exists ? selectedArr.filter((v) => v !== opt.value) : [...selectedArr, opt.value]);
      return;
    }
    const isSame = value === opt.value;
    onChange(isSame && allowDeselect ? undefined : opt.value);
  };

  return (
    <div id={id} className={styles.widgetBlock}>
      <WidgetLabel label={label} required={required} color={reqColor} />
      <div className={styles.chipsRow} role="group" aria-label={label || id}>
        {enumOpts.map((opt) => {
          const isSelected = selectedArr.includes(opt.value);
          return (
            <Chip
              key={String(opt.value)}
              label={opt.label}
              icon={opt.icon ? <UiIcon icon={opt.icon} size={13} /> : undefined}
              endIcon={opt.endIcon ? <UiIcon icon={opt.endIcon} size={13} /> : undefined}
              variant={options?.variant ?? (isSelected ? Chip.VARIANTS.FILLED : Chip.VARIANTS.OUTLINED)}
              size={options?.size ?? Chip.SIZES.MEDIUM}
              radius={options?.radius ?? '999px'}
              clickable
              selected={isSelected}
              disabled={locked || opt.disabled}
              bgColor={isSelected ? (opt.color ?? options?.activeBgColor) : (opt.bgColor ?? options?.bgColor)}
              textColor={isSelected ? options?.activeTextColor : (opt.textColor ?? options?.textColor)}
              borderColor={isSelected ? (opt.color ?? options?.activeBorderColor) : (opt.borderColor ?? options?.borderColor)}
              accentColor={opt.color ?? options?.accentColor}
              onClick={() => handleToggle(opt)}
            />
          );
        })}
      </div>
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// OptionButtonWidget (`'ui:widget': 'OptionButton'` o `'OptionButtonWidget'`):
// Selección única (`string`) o múltiple (`array`) usando `OptionButton` de la librería.
export function OptionButtonWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const locked = disabled || readonly;
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const isMulti = schema?.type === 'array';
  const rawOptions = resolveWidgetEnumOptions(schema, options);
  const includeAllOption = !isMulti && Boolean(options?.includeAllOption);
  const allLabel = options?.allOptionLabel ?? DEFAULT_WIDGET_LABELS.allOption;

  const list = includeAllOption && !rawOptions.some((o) => o.isAll || o.value === '')
    ? [{ value: '', label: allLabel, isAll: true }, ...rawOptions]
    : rawOptions;

  const selectedValues = isMulti
    ? (Array.isArray(value) ? value : [])
    : (value !== undefined && value !== null ? [value] : ['']);
  const allowDeselect = options?.allowDeselect ?? true;
  const columns = Number(options?.columns) > 0 ? Number(options.columns) : null;

  const handleToggle = (opt) => {
    if (locked || opt.disabled) return;
    if (isMulti) {
      const exists = selectedValues.includes(opt.value);
      onChange(exists ? selectedValues.filter((v) => v !== opt.value) : [...selectedValues, opt.value]);
      return;
    }
    if (opt.isAll || opt.value === '') {
      onChange(undefined);
      return;
    }
    const isSame = value === opt.value;
    onChange(isSame && allowDeselect ? undefined : opt.value);
  };

  return (
    <div id={id} className={styles.widgetBlock}>
      <WidgetLabel label={label} required={required} color={reqColor} />
      <div
        className={columns ? styles.optionsGrid : styles.chipsRow}
        style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}
        role="group"
        aria-label={label || id}
      >
        {list.map((opt) => {
          const isSelected = isMulti
            ? selectedValues.includes(opt.value)
            : (opt.isAll || opt.value === ''
              ? value === undefined || value === null || value === ''
              : value === opt.value);

          return (
            <OptionButton
              key={String(opt.value)}
              label={opt.label}
              icon={opt.icon}
              endIcon={opt.endIcon}
              tooltip={opt.tooltip}
              selected={isSelected}
              showCheckIcon={options?.showCheckIcon !== false && !opt.isAll && opt.value !== ''}
              size={options?.size ?? OptionButton.SIZES.SMALL}
              radius={options?.radius ?? '999px'}
              fullWidth={Boolean(columns || options?.fullWidth)}
              align={options?.align}
              disabled={locked || opt.disabled}
              color={opt.color ?? options?.accentColor ?? options?.color}
              bgColor={opt.bgColor ?? options?.bgColor}
              textColor={opt.textColor ?? options?.textColor}
              borderColor={opt.borderColor ?? options?.borderColor}
              activeBgColor={options?.activeBgColor}
              activeTextColor={options?.activeTextColor}
              activeBorderColor={options?.activeBorderColor}
              onClick={() => handleToggle(opt)}
            />
          );
        })}
      </div>
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// SegmentedControlWidget (`'ui:widget': 'SegmentedControl'` o `'SegmentedControlWidget'`):
export function SegmentedControlWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const locked = disabled || readonly;
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const enumOpts = resolveWidgetEnumOptions(schema, options);

  const segmentOptions = enumOpts.map((opt) => ({
    value: opt.value,
    label: opt.label,
    disabled: locked || opt.disabled,
    icon: opt.icon ? <UiIcon icon={opt.icon} size={14} /> : undefined,
  }));

  return (
    <div id={id} className={styles.widgetBlock}>
      <WidgetLabel label={label} required={required} color={reqColor} />
      <SegmentedControl
        ariaLabel={label || id}
        value={value ?? ''}
        onChange={(next) => {
          if (!locked) onChange(next === '' ? undefined : next);
        }}
        options={segmentOptions}
        size={options?.size ?? 'medium'}
        fullWidth={Boolean(options?.fullWidth)}
        bgColor={options?.bgColor}
        borderColor={options?.borderColor}
        activeBgColor={options?.activeBgColor}
        activeBorderColor={options?.activeBorderColor}
        textColor={options?.textColor}
        hoverTextColor={options?.hoverTextColor}
        activeTextColor={options?.activeTextColor}
        rippleColor={options?.rippleColor}
      />
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// FileDropZoneWidget (`'ui:widget': 'FileDropZone'` o `'FileDropZoneWidget'`, o desde FileWidget vía
// `'ui:options': { component: 'FileDropZone' }` / `<SchemaForm fileUploadComponent="FileDropZone" />`):
// Soporta carga de imágenes y archivos por arrastre, click o Ctrl/Cmd+V (single o multiple),
// devolviendo data-URL (o el resultado de `options.onUploadFile(file)` si el consumidor sube a su API).
export function FileDropZoneWidget({
  id,
  value,
  multiple,
  required,
  disabled,
  readonly,
  label,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const locked = disabled || readonly;
  const isMultiple = Boolean(multiple || schema?.type === 'array');
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const values = Array.isArray(value) ? value.filter(Boolean) : value ? [value] : [];
  const accept = options?.accept ? String(options.accept) : undefined;

  const handleFile = async (file) => {
    if (!file || locked) return;
    let storedValue = null;
    if (typeof options?.onUploadFile === 'function') {
      storedValue = await Promise.resolve(options.onUploadFile(file));
    } else {
      storedValue = await readFileToDataURL(file);
    }
    if (!storedValue) return;
    if (isMultiple) {
      onChange([...values, storedValue]);
    } else {
      onChange(storedValue);
    }
  };

  const removeAt = (index) => {
    if (locked) return;
    if (isMultiple) {
      const next = values.filter((_, i) => i !== index);
      onChange(next.length > 0 ? next : []);
    } else {
      onChange(undefined);
    }
  };

  const imagePreviews = [];
  const otherFiles = [];
  values.forEach((entry, index) => {
    if (isImageDataOrUrl(entry)) {
      imagePreviews.push({ id: `${id || 'fdz'}-${index}`, index, url: entry });
    } else {
      otherFiles.push({ id: `${id || 'fdz'}-${index}`, index, value: entry });
    }
  });

  return (
    <div id={id} className={styles.widgetBlock}>
      <WidgetLabel label={label} required={required} color={reqColor} />
      <FileDropZone
        accept={accept}
        disabled={locked}
        pasteEnabled={options?.pasteEnabled !== false}
        label={options?.dropLabel ?? options?.label}
        activeLabel={options?.activeLabel}
        bgColor={options?.bgColor}
        borderColor={options?.borderColor}
        textColor={options?.textColor}
        accentColor={options?.accentColor}
        onFile={handleFile}
        onReject={options?.onReject}
      />

      {imagePreviews.length > 0 && (
        <ImagePastePreview
          previews={imagePreviews}
          onRemove={
            locked
              ? undefined
              : (previewId) => {
                  const found = imagePreviews.find((p) => p.id === previewId);
                  if (found) removeAt(found.index);
                }
          }
          label={options?.previewLabel ?? DEFAULT_WIDGET_LABELS.uploadedImage}
          removeLabel={options?.removeLabel ?? DEFAULT_WIDGET_LABELS.removeFile}
        />
      )}

      {otherFiles.length > 0 && (
        <div className={styles.fileChipsRow}>
          {otherFiles.map((item) => (
            <Chip
              key={item.id}
              icon={FileText}
              size={Chip.SIZES.SMALL}
              variant={Chip.VARIANTS.SOFT}
              label={`${options?.fileLabel ?? DEFAULT_WIDGET_LABELS.uploadedFile} #${item.index + 1}`}
              disabled={locked}
              onDelete={locked ? undefined : () => removeAt(item.index)}
            />
          ))}
        </div>
      )}

      <WidgetError errors={rawErrors} />
    </div>
  );
}

// PasteImageWidget (`'ui:widget': 'PasteImageField'` o `'PasteImageWidget'`):
// Permite pegar imágenes (Ctrl+V) sobre un campo de texto o directamente capturar una imagen como data-URL.
export function PasteImageWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  placeholder,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const locked = disabled || readonly;
  const isDataUrlField = schema?.format === 'data-url' || options?.mode === 'image';
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;

  const handleImagePaste = async (file) => {
    if (!file || locked) return;
    if (typeof options?.onImagePaste === 'function') {
      const uploaded = await Promise.resolve(options.onImagePaste(file));
      if (isDataUrlField && typeof uploaded === 'string') {
        onChange(uploaded);
      }
      return;
    }
    if (isDataUrlField) {
      const dataURL = await readFileToDataURL(file);
      if (dataURL) onChange(dataURL);
    }
  };

  return (
    <div id={id} className={styles.widgetBlock}>
      <PasteImageField
        disabled={locked}
        showPreview={options?.showPreview !== false}
        previewLabel={options?.previewLabel}
        removeLabel={options?.removeLabel}
        borderColor={options?.borderColor}
        thumbBorderColor={options?.thumbBorderColor}
        labelBgColor={options?.labelBgColor}
        labelTextColor={options?.labelTextColor}
        onImagePaste={handleImagePaste}
      >
        <FormTextArea
          id={`${id}-input`}
          label={label}
          required={required}
          {...(reqColor ? { requiredColor: reqColor } : {})}
          disabled={locked}
          placeholder={placeholder || options?.placeholder || 'Escribí o pegá una imagen con Ctrl+V...'}
          value={isDataUrlField ? '' : (value ?? '')}
          rows={options?.rows ?? 3}
          onChange={(e) => {
            if (!isDataUrlField) {
              onChange(e.target.value === '' ? undefined : e.target.value);
            }
          }}
        />
      </PasteImageField>
      {isDataUrlField && typeof value === 'string' && value && (
        <ImagePastePreview
          previews={[{ id: `${id}-img`, url: value }]}
          onRemove={locked ? undefined : () => onChange(undefined)}
          label={options?.previewLabel ?? DEFAULT_WIDGET_LABELS.uploadedImage}
        />
      )}
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// HoursPickerWidget (`'ui:widget': 'HoursPicker'` o `'HoursPickerWidget'`):
export function HoursPickerWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  options,
  rawErrors,
  onChange,
}) {
  return (
    <div id={id} className={styles.widgetBlock}>
      <HoursPicker
        label={label}
        name={id}
        value={value ?? (options?.range ? { start: '', end: '' } : '')}
        required={required}
        disabled={disabled || readonly}
        range={options?.range}
        format24h={options?.format24h}
        uiConfig={options?.uiConfig ?? options?.config}
        hoursSchema={options?.hoursSchema}
        onAction={options?.onAction}
        title={options?.title}
        description={options?.description}
        icon={options?.icon}
        badge={options?.badge}
        badges={options?.badges}
        headerActions={options?.headerActions}
        blocks={options?.blocks}
        theme={options?.theme}
        quickTimes={options?.quickTimes}
        showQuickTimes={options?.showQuickTimes}
        minuteStep={options?.minuteStep}
        showAllMinutes={options?.showAllMinutes}
        minutesList={options?.minutesList}
        draggable={options?.draggable}
        resizable={options?.resizable}
        backdrop={options?.backdrop}
        closeShortcut={options?.closeShortcut}
        persistent={options?.persistent}
        persistentMessage={options?.persistentMessage}
        onBlockedClose={options?.onBlockedClose}
        selectedColor={options?.selectedColor}
        selectedTextColor={options?.selectedTextColor}
        accentColor={options?.accentColor}
        bgColor={options?.bgColor}
        surfaceBgColor={options?.surfaceBgColor}
        textColor={options?.textColor}
        borderColor={options?.borderColor}
        modalProps={options?.modalProps}
        onChange={(e) => {
          const next = e?.target ? e.target.value : e;
          onChange(next || undefined);
        }}
      />
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// EmojiPickerWidget (`'ui:widget': 'EmojiPicker'` o `'EmojiPickerWidget'`):
export function EmojiPickerWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  placeholder,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  return (
    <div id={id} className={styles.widgetBlock}>
      <WidgetLabel label={label} required={required} color={reqColor} />
      <EmojiPicker
        value={value ?? ''}
        disabled={disabled || readonly}
        placeholder={placeholder || options?.placeholder}
        allowClear={options?.allowClear !== false}
        modalTitle={options?.modalTitle}
        locale={options?.locale}
        labels={options?.labels}
        theme={options?.theme}
        bgColor={options?.bgColor}
        surfaceColor={options?.surfaceColor}
        textColor={options?.textColor}
        mutedColor={options?.mutedColor}
        iconColor={options?.iconColor}
        borderColor={options?.borderColor}
        accentColor={options?.accentColor}
        onChange={(next) => onChange(next || undefined)}
      />
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// SearchWidget (`'ui:widget': 'Search'` o `'SearchWidget'`):
export function SearchWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  placeholder,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const enumOpts = resolveWidgetEnumOptions(schema, options);
  const isFreeSolo = options?.freeSolo ?? enumOpts.length === 0;
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const selectedObj = !isFreeSolo
    ? enumOpts.find((opt) => opt.value === value) || null
    : (value ?? '');

  return (
    <div id={id} className={styles.widgetBlock}>
      {required && !label ? null : (
        <WidgetLabel label={label} required={required} color={reqColor} />
      )}
      <Search
        freeSolo={isFreeSolo}
        showSearchIcon={options?.showSearchIcon !== false}
        label=""
        size={options?.size ?? 'small'}
        borderRadius={options?.borderRadius ?? '8px'}
        placeholder={placeholder || options?.placeholder || 'Buscar...'}
        options={enumOpts}
        value={selectedObj}
        disabled={disabled || readonly}
        bgColor={options?.bgColor}
        textColor={options?.textColor}
        borderColor={options?.borderColor}
        iconColor={options?.iconColor}
        onChange={(next) => {
          if (isFreeSolo) {
            onChange(next === '' || next === null ? undefined : next);
          } else {
            onChange(next?.value ?? undefined);
          }
        }}
      />
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// ToggleCardWidget (`'ui:widget': 'ToggleCard'` o `'ToggleCardWidget'`):
export function ToggleCardWidget({
  id,
  value,
  required,
  disabled,
  readonly,
  label,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const locked = disabled || readonly;
  const checked = Boolean(value);
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const IconComp = wrapIconAsComponent(options?.icon, options?.iconColor, 18);

  return (
    <div id={id} className={styles.widgetBlock}>
      <ToggleCard
        title={options?.title ?? label}
        description={options?.description ?? schema?.description}
        icon={IconComp}
        backgroundColor={options?.bgColor ?? options?.backgroundColor}
        borderColor={options?.borderColor}
        titleColor={options?.titleColor ?? options?.textColor}
        descriptionColor={options?.descriptionColor}
        iconColor={options?.iconColor}
        onClick={locked ? undefined : () => onChange(!checked)}
        action={
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {required && (
              <Text variant="inherit" className={styles.requiredMark} color={reqColor}>
                **
              </Text>
            )}
            <Swich
              value={checked}
              showIcons
              disabled={locked}
              activeColor={options?.activeColor}
              inactiveColor={options?.inactiveColor}
              onChange={(next) => onChange(next)}
            />
          </div>
        }
      />
      <WidgetError errors={rawErrors} />
    </div>
  );
}

// BarnnerWidget (`'ui:widget': 'Barnner'` o `'BarnnerWidget'`): píldora decorativa de estado.
export function BarnnerWidget({ label, options, formContext }) {
  const formData = formContext?.formData ?? {};
  if (options?.when && !options.when(formData)) return null;
  const text = resolveDynamicOption(options?.text, formData) ?? label;
  const IconComp = wrapIconAsComponent(options?.icon, options?.textColor, 14);
  return (
    <Barnner
      type={options?.type ?? 'default'}
      icon={IconComp}
      bgColor={options?.bgColor}
      textColor={options?.textColor}
      borderColor={options?.borderColor}
    >
      {text}
    </Barnner>
  );
}

// DateRangeWidget (`'ui:widget': 'DateRange'` / `'DateRangeWidget'` / `'CalendarRange'`):
export function DateRangeWidget({
  label,
  value,
  required,
  disabled,
  readonly,
  schema,
  options,
  formContext,
  rawErrors,
  onChange,
}) {
  const reqColor = options?.requiredColor ?? formContext?.requiredColor;
  const safeVal = value && typeof value === 'object' ? value : { start: '', end: '' };
  return (
    <div className={styles.widgetBlock}>
      <CalendarPicker
        label={label}
        range
        value={safeVal}
        required={required}
        {...(reqColor ? { requiredColor: reqColor } : {})}
        disabled={disabled || readonly}
        minDate={options?.minDate ?? schema?.minDate}
        maxDate={options?.maxDate ?? schema?.maxDate}
        daysSchema={options?.daysSchema}
        availableYears={options?.availableYears}
        availableMonths={options?.availableMonths}
        showFooter={options?.showFooter !== false}
        labels={options?.labels}
        onChange={(e) => {
          const next = e?.target?.value;
          onChange(next && (next.start || next.end) ? next : undefined);
        }}
      />
      <WidgetError errors={rawErrors} />
    </div>
  );
}
