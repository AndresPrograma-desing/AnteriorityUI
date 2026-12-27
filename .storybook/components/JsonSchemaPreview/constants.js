export const DEFAULT_PREVIEW_LABELS = {
  buttonLabel: 'Ver JSON Schema',
  title: 'JSON Schema de ejemplo',
  copyLabel: 'Copiar JSON',
  copiedLabel: 'Copiado',
  schemaTab: 'Schema',
  uiSchemaTab: 'uiSchema',
  dataTab: 'Datos',
};

export const JSON_TOKEN_REGEX =
  /("(?:\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?|[{}[\],:])/g;
