import React, { useMemo, useState } from 'react';
import { Braces } from 'lucide-react';
import { getThemeColors, THEME_MODES } from '../../../common/theme/colors';
import CopyText from '../../../screens/components/CopyText/index';
import Modal from '../../../screens/components/Modal/index';
import { DEFAULT_PREVIEW_LABELS } from './constants';
import { stringifyJsonSafe, tokenizeJsonLine } from './utils';
import styles from './index.module.css';

const TOKEN_CLASS_MAP = {
  key: styles.tokenKey,
  string: styles.tokenString,
  number: styles.tokenNumber,
  boolean: styles.tokenBoolean,
  null: styles.tokenNull,
  punct: styles.tokenPunct,
  plain: styles.tokenPlain,
};

// Helper interno exclusivo de Storybook (fuera de `screens/`, no compilado ni publicado en `dist/`).
// Reutiliza el componente público `Modal` para mostrar y copiar el JSON de ejemplo en stories
// de componentes con JSON Schema sin duplicar diseño.
const JsonSchemaPreview = ({
  schema,
  uiSchema,
  data,
  formData,
  title = DEFAULT_PREVIEW_LABELS.title,
  description,
  buttonLabel = DEFAULT_PREVIEW_LABELS.buttonLabel,
  defaultOpen = false,
  theme = THEME_MODES.LIGHT,
  dark = false,
  buttonProps,
  ...restProps
}) => {
  const resolvedData = data !== undefined ? data : formData;
  const palette = getThemeColors(theme);

  const tabItems = useMemo(() => {
    const list = [{ value: 'schema', label: DEFAULT_PREVIEW_LABELS.schemaTab, payload: schema }];
    if (uiSchema !== undefined) {
      list.push({ value: 'uiSchema', label: DEFAULT_PREVIEW_LABELS.uiSchemaTab, payload: uiSchema });
    }
    if (resolvedData !== undefined) {
      list.push({ value: 'data', label: DEFAULT_PREVIEW_LABELS.dataTab, payload: resolvedData });
    }
    return list;
  }, [schema, uiSchema, resolvedData]);

  const [activeTab, setActiveTab] = useState('schema');
  const currentTab = tabItems.find((t) => t.value === activeTab) || tabItems[0];
  const jsonText = useMemo(() => stringifyJsonSafe(currentTab?.payload), [currentTab]);
  const lines = useMemo(() => jsonText.split('\n'), [jsonText]);

  const syntaxVars = {
    '--jsp-code-text': palette.codeText,
    '--jsp-code-line-number': palette.codeLineNumber,
    '--jsp-syntax-key': palette.syntaxKey,
    '--jsp-syntax-string': palette.syntaxString,
    '--jsp-syntax-number': palette.syntaxNumber,
    '--jsp-syntax-boolean': palette.syntaxBoolean,
    '--jsp-syntax-null': palette.syntaxNull,
    '--jsp-syntax-punct': palette.syntaxPunct,
  };

  const renderCodeBody = () => (
    <pre className={styles.codeBlock} style={syntaxVars}>
      {lines.map((line, lineIndex) => (
        <div key={lineIndex} className={styles.codeLine}>
          <span className={styles.lineNumber} aria-hidden="true">
            {lineIndex + 1}
          </span>
          <span className={styles.lineContent}>
            {tokenizeJsonLine(line).map((token, tokenIndex) => (
              <span
                key={tokenIndex}
                className={TOKEN_CLASS_MAP[token.type] || styles.tokenPlain}
              >
                {token.text}
              </span>
            ))}
          </span>
        </div>
      ))}
    </pre>
  );

  const modalTabs =
    tabItems.length > 1
      ? tabItems.map((tab) => ({
          value: tab.value,
          label: tab.label,
          render: renderCodeBody,
        }))
      : undefined;

  return (
    <Modal
      defaultOpen={defaultOpen}
      title={title}
      description={description}
      icon={Braces}
      badge={`${lines.length} líneas`}
      buttonLabel={buttonLabel}
      theme={theme}
      triggerTheme={dark ? THEME_MODES.DARK : theme}
      bodyBgColor={palette.codeBg}
      bodyFlush
      horizontalScroll
      maxHeight="60vh"
      maxWidth="720px"
      tabs={modalTabs}
      activeTab={modalTabs ? currentTab.value : undefined}
      onTabChange={modalTabs ? setActiveTab : undefined}
      triggerButtonProps={buttonProps}
      headerActions={
        <CopyText
          text={jsonText}
          mode="button"
          label={DEFAULT_PREVIEW_LABELS.copyLabel}
          copiedLabel={DEFAULT_PREVIEW_LABELS.copiedLabel}
          bgColor={palette.buttonSecondaryBg}
          textColor={palette.buttonSecondaryText}
          borderColor={palette.buttonSecondaryBorder}
          iconColor={palette.accent}
          copiedBgColor={palette.successBg}
          copiedTextColor={palette.success}
          copiedBorderColor={palette.successBorder}
        />
      }
      {...restProps}
    >
      {!modalTabs && renderCodeBody()}
    </Modal>
  );
};

export default JsonSchemaPreview;
