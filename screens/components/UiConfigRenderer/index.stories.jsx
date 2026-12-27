import React, { useState } from 'react';
import { Code2, RotateCcw, Wand2, X } from 'lucide-react';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';
import { DEFAULT_UI_COMPONENT_REGISTRY } from '../../../common/ui-config/registry';
import Button from '../Button/index';
import Callout from '../Callout/index';
import Chip from '../Chip/index';
import CopyText from '../CopyText/index';
import ScrollBar from '../ScrollBar/index';
import Text from '../Text/index';
import UiConfigRenderer from './index';

export default {
  title: 'Components/UiConfigRenderer',
  component: UiConfigRenderer,
};

const SIDEBAR_CONFIG = {
  schemaVersion: 1,
  id: 'runtime-sidebar',
  component: 'Sidebar',
  name: 'Sidebar principal',
  props: { collapsible: true },
  uiConfig: {
    theme: 'light',
    behavior: { enableFilter: true },
    user: { email: 'ana@anteriority.dev', name: 'Ana' },
    userMenuItems: [
      { id: 'profile', label: 'Mi perfil', icon: 'User', action: 'open_profile' },
      { id: 'logout', label: 'Cerrar sesión', icon: 'LogOut', variant: 'danger', action: 'logout' },
    ],
    sections: [
      {
        id: 'main',
        label: 'General',
        items: [
          { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard', pinned: true },
          { id: 'reports', label: 'Reportes', icon: 'BarChart3', badge: { label: 'Nuevo', tone: 'info' } },
          {
            id: 'admin',
            label: 'Administración',
            icon: 'Shield',
            access: { roles: ['admin'], mode: 'disable', tooltip: 'Requiere rol admin' },
          },
        ],
      },
    ],
  },
};

const HOURS_PICKER_CONFIG = {
  schemaVersion: 1,
  id: 'runtime-hours',
  component: 'HoursPicker',
  props: { label: 'Hora de reserva' },
  uiConfig: {
    theme: 'light',
    header: { title: 'Elegir horario', icon: 'Clock' },
    behavior: { draggable: true },
  },
  schema: {
    format24h: true,
    showAllMinutes: true,
    minTime: '08:00',
    maxTime: '18:00',
  },
};

const PORTAL_COMPONENTS = new Set(['Modal', 'HoursPicker', 'DrawPanel']);

function LiveJsonRendererDemo({
  initialConfig,
  defaultEditorOpen = false,
  allowPresets = true,
  context,
  extraComponentProps = {},
  previewHeight,
}) {
  const [liveConfig, setLiveConfig] = useState(initialConfig);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(initialConfig, null, 2));
  const [parseError, setParseError] = useState(null);
  const [editorOpen, setEditorOpen] = useState(defaultEditorOpen);
  const [activeId, setActiveId] = useState('dashboard');
  const [time, setTime] = useState('09:30');
  const [portalOpen, setPortalOpen] = useState(false);
  const [simulatedRole, setSimulatedRole] = useState('editor');
  const [lastEvent, setLastEvent] = useState('Interactúa o edita el JSON para ver los cambios en vivo...');

  const handleJsonChange = (e) => {
    const nextText = e.target.value;
    setJsonText(nextText);
    try {
      const parsed = JSON.parse(nextText);
      setLiveConfig(parsed);
      setParseError(null);
    } catch (err) {
      setParseError(err?.message || 'JSON inválido');
    }
  };

  const handleFormat = () => {
    try {
      const parsed = JSON.parse(jsonText);
      setJsonText(JSON.stringify(parsed, null, 2));
      setParseError(null);
    } catch (err) {
      setParseError(err?.message || 'JSON inválido');
    }
  };

  const handleReset = () => {
    setLiveConfig(initialConfig);
    setJsonText(JSON.stringify(initialConfig, null, 2));
    setParseError(null);
    setPortalOpen(false);
  };

  const handleSelectPreset = (componentKey) => {
    const preset = DEFAULT_UI_COMPONENT_REGISTRY[componentKey]?.defaultConfig;
    if (!preset) return;
    setLiveConfig(preset);
    setJsonText(JSON.stringify(preset, null, 2));
    setParseError(null);
    setPortalOpen(false);
  };

  const isPortal = PORTAL_COMPONENTS.has(liveConfig?.component);
  const dynamicProps = {
    ...extraComponentProps,
    ...(liveConfig?.component === 'Sidebar'
      ? {
          activeId,
          onSelect: (item) => {
            setActiveId(item?.id);
            setLastEvent(`select("${item?.id}")`);
          },
        }
      : {}),
    ...(liveConfig?.component === 'HoursPicker'
      ? {
          value: time,
          isOpen: portalOpen,
          onClose: () => setPortalOpen(false),
          onChange: (val) => {
            const next = typeof val === 'string' ? val : val?.target?.value;
            setTime(next || '');
            setLastEvent(`time("${next || 'vacío'}")`);
          },
        }
      : {}),
    ...(liveConfig?.component === 'Modal' || liveConfig?.component === 'DrawPanel'
      ? {
          isOpen: portalOpen,
          onClose: () => setPortalOpen(false),
        }
      : {}),
    ...(liveConfig?.component === 'MenuPopover'
      ? {
          trigger: ({ open, activeCount }) => (
            <Button variant="outline" size="small" active={open}>
              <Text variant="inherit">
                {liveConfig?.props?.schemaTitle || 'Abrir menú'}
                {activeCount > 0 ? ` (${activeCount})` : ''}
              </Text>
            </Button>
          ),
        }
      : {}),
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
        <Button
          variant={editorOpen ? 'primary' : 'outline'}
          size="small"
          icon={editorOpen ? X : Code2}
          onClick={() => setEditorOpen((prev) => !prev)}
        >
          <Text variant="inherit">
            {editorOpen ? 'Cerrar editor JSON' : 'Editar JSON en vivo'}
          </Text>
        </Button>

        <JsonSchemaPreview
          schema={liveConfig}
          title="UiConfigRenderer — Contrato JSON"
          buttonLabel="Ver JSON consumido"
          description="El mismo JSON que edita UiConfigEditor se renderiza directamente con UiConfigRenderer."
        />

        <Text variant="caption">{lastEvent}</Text>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: editorOpen ? 'minmax(320px, 440px) minmax(0, 1fr)' : '1fr',
          gap: '1rem',
          alignItems: 'start',
        }}
      >
        {editorOpen ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
              padding: '0.85rem',
              borderRadius: 12,
              border: '1px solid #e2e8f0',
              background: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
              <Text variant="body" weight="semibold">
                Editor JSON en vivo
              </Text>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Button variant="outline" size="small" icon={Wand2} onClick={handleFormat}>
                  <Text variant="inherit">Formatear</Text>
                </Button>
                <CopyText
                  mode="button"
                  text={jsonText}
                  label="Copiar JSON"
                  copiedLabel="Copiado"
                />
                <Button variant="outline" size="small" icon={RotateCcw} onClick={handleReset}>
                  <Text variant="inherit">Restaurar</Text>
                </Button>
              </div>
            </div>

            {allowPresets ? (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                <Text variant="caption">Plantillas:</Text>
                {Object.keys(DEFAULT_UI_COMPONENT_REGISTRY).map((key) => (
                  <Chip
                    key={key}
                    label={key}
                    size="small"
                    clickable
                    selected={liveConfig?.component === key}
                    onClick={() => handleSelectPreset(key)}
                  />
                ))}
              </div>
            ) : null}

            {parseError ? (
              <Callout variant="danger" title="Error de sintaxis JSON">
                {parseError}
              </Callout>
            ) : null}

            <div
              style={{
                borderRadius: 10,
                border: `1px solid ${parseError ? '#fca5a5' : '#cbd5e1'}`,
                background: '#f8fafc',
                overflow: 'hidden',
              }}
            >
              <ScrollBar maxHeight="420px" horizontal={false} reserveTrackSpace>
                <div style={{ display: 'grid', minHeight: 380 }}>
                  <div
                    aria-hidden="true"
                    style={{
                      gridArea: '1 / 1',
                      padding: '0.75rem',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      fontSize: 12.5,
                      lineHeight: 1.5,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      visibility: 'hidden',
                      pointerEvents: 'none',
                      userSelect: 'none',
                      boxSizing: 'border-box',
                    }}
                  >
                    {`${jsonText}\n`}
                  </div>
                  <textarea
                    value={jsonText}
                    onChange={handleJsonChange}
                    spellCheck={false}
                    aria-label="Escribir JSON para renderizar en vivo"
                    style={{
                      gridArea: '1 / 1',
                      width: '100%',
                      height: '100%',
                      margin: 0,
                      padding: '0.75rem',
                      border: 'none',
                      background: 'transparent',
                      color: '#0f172a',
                      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
                      fontSize: 12.5,
                      lineHeight: 1.5,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      resize: 'none',
                      overflow: 'hidden',
                      boxSizing: 'border-box',
                      outline: 'none',
                      tabSize: 2,
                    }}
                  />
                </div>
              </ScrollBar>
            </div>
          </div>
        ) : null}

        <div
          style={{
            minHeight: previewHeight || 420,
            padding: '1rem',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            background: '#f8fafc',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
        >
          {isPortal ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Button variant="primary" size="small" onClick={() => setPortalOpen(true)}>
                <Text variant="inherit">Abrir {liveConfig?.component} renderizado</Text>
              </Button>
              {liveConfig?.component === 'HoursPicker' ? (
                <Text variant="caption">Hora seleccionada: {time || 'ninguna'}</Text>
              ) : null}
            </div>
          ) : null}

          {liveConfig?.component === 'Sidebar' ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <Text variant="caption">Simular rol:</Text>
              {['admin', 'editor', 'viewer'].map((role) => (
                <Chip
                  key={role}
                  label={role}
                  size="small"
                  clickable
                  selected={simulatedRole === role}
                  onClick={() => setSimulatedRole(role)}
                />
              ))}
            </div>
          ) : null}

          <UiConfigRenderer
            config={liveConfig}
            context={
              context
                ? { ...context, userRoles: [simulatedRole] }
                : { userRoles: [simulatedRole], userPermissions: [] }
            }
            componentProps={dynamicProps}
            onAction={(action) => setLastEvent(`onAction("${action}")`)}
          />
        </div>
      </div>
    </div>
  );
}

export const PlaygroundJsonEnVivo = {
  render: () => (
    <LiveJsonRendererDemo
      initialConfig={SIDEBAR_CONFIG}
      defaultEditorOpen
      allowPresets
      context={{ userRoles: ['editor'], userPermissions: [] }}
      previewHeight={480}
    />
  ),
};

export const RenderSidebarDesdeJson = {
  render: () => (
    <LiveJsonRendererDemo
      initialConfig={SIDEBAR_CONFIG}
      defaultEditorOpen={false}
      allowPresets={false}
      context={{ userRoles: ['editor'], userPermissions: [] }}
      previewHeight={480}
    />
  ),
};

export const RenderHoursPickerDesdeJson = {
  render: () => (
    <LiveJsonRendererDemo
      initialConfig={HOURS_PICKER_CONFIG}
      defaultEditorOpen={false}
      allowPresets={false}
      previewHeight={160}
    />
  ),
};
