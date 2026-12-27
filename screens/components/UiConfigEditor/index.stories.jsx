import React, { useState } from 'react';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';
import { DEFAULT_UI_COMPONENT_REGISTRY } from '../../../common/ui-config/registry';
import UiConfigEditor from './index';

const CATALOG_JSON_EXAMPLE = {
  schemaVersion: 1,
  components: [
    DEFAULT_UI_COMPONENT_REGISTRY.Sidebar.defaultConfig,
    DEFAULT_UI_COMPONENT_REGISTRY.TopBar.defaultConfig,
    DEFAULT_UI_COMPONENT_REGISTRY.Callout.defaultConfig,
    DEFAULT_UI_COMPONENT_REGISTRY.HoursPicker.defaultConfig,
    DEFAULT_UI_COMPONENT_REGISTRY.Modal.defaultConfig,
  ],
};

const SINGLE_CALLOUT_EXAMPLE = {
  schemaVersion: 1,
  id: 'billing-notice',
  component: 'Callout',
  name: 'Aviso de facturación',
  lockedFields: ['component', 'uiConfig.header.title'],
  props: {
    variant: 'warning',
    dismissible: false,
  },
  uiConfig: {
    theme: 'light',
    header: {
      title: 'Aviso bloqueado por política',
      description: 'Edita el mensaje o cambia el tema sin modificar el título protegido.',
    },
  },
};

export default {
  title: 'Components/UiConfigEditor',
  component: UiConfigEditor,
  parameters: {
    layout: 'padded',
  },
};

export const CatalogoMultiComponente = () => {
  const [catalog, setCatalog] = useState(CATALOG_JSON_EXAMPLE);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <JsonSchemaPreview
          schema={catalog}
          buttonLabel="Ver JSON del catálogo actual"
          title="JSON actual del catálogo (UiConfigEditor)"
        />
      </div>

      <UiConfigEditor
        value={catalog}
        onChange={(nextCatalog) => setCatalog(nextCatalog)}
        onSave={async (nextCatalog) => {
          setCatalog(nextCatalog);
        }}
        allowAddComponent
        showRoleSimulator
      />
    </div>
  );
};

export const EditorDeUnSoloComponenteConCamposBloqueados = () => {
  const [itemConfig, setItemConfig] = useState(SINGLE_CALLOUT_EXAMPLE);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <JsonSchemaPreview
          schema={itemConfig}
          buttonLabel="Ver JSON del componente"
          title="Contrato UiComponentConfig con lockedFields"
        />
      </div>

      <UiConfigEditor
        value={itemConfig}
        onChange={(next) => setItemConfig(next)}
        onSave={async (next) => setItemConfig(next)}
        title="Editor puntual de Callout"
        description="Ejemplo de un único componente con lockedFields activos."
      />
    </div>
  );
};

export const TemaOscuro = () => {
  const [catalog, setCatalog] = useState(CATALOG_JSON_EXAMPLE);

  return (
    <div style={{ background: '#020617', padding: 16, borderRadius: 14 }}>
      <UiConfigEditor
        value={catalog}
        onChange={(next) => setCatalog(next)}
        theme="dark"
        showRoleSimulator
      />
    </div>
  );
};
