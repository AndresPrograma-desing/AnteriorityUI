import React from 'react';
import MediaViewer from '../MediaViewer/index';
import Text from '../Text/index';
import { getDataUrlMime } from '../MediaViewer/utils';
import { EditableField } from './components/index';
import styles from './index.module.css';
import { DEFAULT_ACCENT_COLOR, DEFAULT_EMPTY_TEXT } from './constants';
import { formatPrimitiveValue } from './utils';

// Renderizador declarativo de JSON Schema sin dependencia de `@rjsf/core`:
// - Por defecto (`editable={false}`): vista de solo lectura de datos guardados,
//   mostrando cada propiedad de `schema.properties` con formato (enum/boolean/date/date-range/data-url).
// - En modo interactivo (`editable={true}`): renderiza controles editables usando únicamente
//   componentes de la librería (`Search`, `Input`, `OptionButton`, `CalendarPicker`, `Selector`,
//   `Swich`, `Checks`, `Text`), ideal para paneles de filtros (`Filter`) o formularios livianos.
function getDataURLs(rawValue) {
  const values = Array.isArray(rawValue) ? rawValue : [rawValue];
  return values.filter((v) => typeof v === 'string' && v.startsWith('data:'));
}

function FileValue({ rawValue, mediaColors }) {
  const files = getDataURLs(rawValue);
  return (
    <div className={styles.fileList}>
      {files.map((dataURL, index) => {
        const mime = getDataUrlMime(dataURL);
        const isImage = !mime || mime.startsWith('image/');
        return (
          <MediaViewer
            key={index}
            url={dataURL}
            className={isImage ? styles.fileItem : styles.fileItemWide}
            {...mediaColors}
          />
        );
      })}
    </div>
  );
}

function PropertyValue({ propSchema, rawValue, emptyText, colorProps }) {
  const empty = (
    <Text variant="inherit" className={styles.emptyValue}>
      {emptyText}
    </Text>
  );
  const mediaColors = {
    bgColor: colorProps?.bgColor,
    borderColor: colorProps?.borderColor,
    textColor: colorProps?.textColor,
    audioControlsColor: colorProps?.textColor,
  };

  if (propSchema?.type === 'object' && propSchema?.format !== 'date-range' && propSchema?.properties) {
    return (
      <RenderJsonSchema
        schema={propSchema}
        formData={rawValue}
        emptyText={emptyText}
        className={styles.nested}
        showTitle={false}
        bordered={false}
        {...colorProps}
      />
    );
  }

  if (propSchema?.type === 'array') {
    if (!Array.isArray(rawValue) || rawValue.length === 0) return empty;

    if (propSchema?.items?.format === 'data-url') {
      return getDataURLs(rawValue).length > 0 ? <FileValue rawValue={rawValue} mediaColors={mediaColors} /> : empty;
    }

    const labels = rawValue.map((item) => formatPrimitiveValue(propSchema?.items, item)).filter(Boolean);
    return labels.length > 0 ? <Text variant="inherit">{labels.join(', ')}</Text> : empty;
  }

  if (propSchema?.format === 'data-url') {
    return getDataURLs(rawValue).length > 0 ? <FileValue rawValue={rawValue} mediaColors={mediaColors} /> : empty;
  }

  const formatted = formatPrimitiveValue(propSchema, rawValue);
  return formatted ? <Text variant="inherit">{formatted}</Text> : empty;
}

const RenderJsonSchema = ({
  schema,
  formData,
  editable = false,
  onChange,
  disabled = false,
  emptyText = DEFAULT_EMPTY_TEXT,
  showTitle = true,
  bordered = true,
  bgColor,
  textColor,
  labelColor,
  borderColor,
  mutedTextColor,
  accentColor = DEFAULT_ACCENT_COLOR,
  inputBgColor,
  inputBorderColor,
  inputTextColor,
  chipBgColor,
  chipTextColor,
  chipBorderColor,
  inputProps,
  searchProps,
  selectorProps,
  calendarProps,
  optionButtonProps,
  switchProps,
  className = '',
  style,
}) => {
  const properties = schema?.properties;
  const data = formData && typeof formData === 'object' ? formData : {};

  const cssVars = {
    ...(bgColor ? { '--rjs-bg': bgColor } : {}),
    ...(textColor ? { '--rjs-text': textColor } : {}),
    ...(labelColor ? { '--rjs-label': labelColor } : {}),
    ...(borderColor ? { '--rjs-border': borderColor } : {}),
  };
  const mergedStyle = { ...cssVars, ...style };
  const rootClassName = [
    styles.root,
    editable ? styles.editableRoot : '',
    bordered ? styles.bordered : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const colorProps = { bgColor, textColor, labelColor, borderColor };

  if (!properties || typeof properties !== 'object') {
    return (
      <div className={rootClassName} style={mergedStyle}>
        <Text variant="caption" className={styles.emptyValue}>
          {emptyText}
        </Text>
      </div>
    );
  }

  const entries = Object.entries(properties).filter(([, propSchema]) => !propSchema?.hidden);

  const handleFieldChange = (fieldKey, nextFieldValue) => {
    const nextData = { ...data, [fieldKey]: nextFieldValue };
    onChange?.(nextData, { key: fieldKey, value: nextFieldValue, propSchema: properties[fieldKey] });
  };

  return (
    <div className={rootClassName} style={mergedStyle}>
      {showTitle && schema.title && (
        <Text variant="h3" color={textColor} className={styles.sectionTitle}>
          {schema.title}
        </Text>
      )}
      {entries.map(([key, propSchema]) => (
        <div key={key} className={editable ? styles.editableRow : styles.row}>
          <Text
            variant="caption"
            color={labelColor}
            className={editable ? styles.editableLabel : styles.label}
          >
            {propSchema?.title || key}
          </Text>

          {editable ? (
            <EditableField
              fieldKey={key}
              propSchema={propSchema}
              value={data[key]}
              onFieldChange={handleFieldChange}
              disabled={disabled}
              accentColor={accentColor}
              bgColor={bgColor}
              textColor={textColor}
              mutedTextColor={mutedTextColor}
              borderColor={borderColor}
              inputBgColor={inputBgColor}
              inputBorderColor={inputBorderColor}
              inputTextColor={inputTextColor}
              chipBgColor={chipBgColor}
              chipTextColor={chipTextColor}
              chipBorderColor={chipBorderColor}
              inputProps={inputProps}
              searchProps={searchProps}
              selectorProps={selectorProps}
              calendarProps={calendarProps}
              optionButtonProps={optionButtonProps}
              switchProps={switchProps}
              renderNestedObject={(nestedSchema, nestedValue) => (
                <RenderJsonSchema
                  schema={nestedSchema}
                  formData={nestedValue}
                  editable
                  disabled={disabled}
                  onChange={(nextNested) => handleFieldChange(key, nextNested)}
                  showTitle={false}
                  bordered={false}
                  className={styles.nested}
                  bgColor={bgColor}
                  textColor={textColor}
                  labelColor={labelColor}
                  borderColor={borderColor}
                  mutedTextColor={mutedTextColor}
                  accentColor={accentColor}
                  inputBgColor={inputBgColor}
                  inputBorderColor={inputBorderColor}
                  inputTextColor={inputTextColor}
                  chipBgColor={chipBgColor}
                  chipTextColor={chipTextColor}
                  chipBorderColor={chipBorderColor}
                  inputProps={inputProps}
                  searchProps={searchProps}
                  selectorProps={selectorProps}
                  calendarProps={calendarProps}
                  optionButtonProps={optionButtonProps}
                  switchProps={switchProps}
                />
              )}
            />
          ) : (
            <div className={styles.value}>
              <PropertyValue
                propSchema={propSchema}
                rawValue={data[key]}
                emptyText={emptyText}
                colorProps={colorProps}
              />
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default RenderJsonSchema;
