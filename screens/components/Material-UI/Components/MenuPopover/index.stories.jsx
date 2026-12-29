import React, { useState } from 'react';
import { Settings } from 'lucide-react';
import MenuPopover from './index';
import Button from '../../../Button/index';
import SegmentedControl from '../../../SegmentedControl/index';
import Text from '../../../Text/index';
import JsonSchemaPreview from '../../../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/Material-UI/MenuPopover',
  component: MenuPopover,
};

const item = {
  label: 'Opciones',
  icon: Settings,
  subItems: [
    { label: 'Editar' },
    { label: 'Duplicar' },
    { label: 'Eliminar', isDanger: true },
  ],
};

export const Default = {
  args: {
    item,
    renderIcon: (Icon) => (Icon ? <Icon size={18} /> : null),
    onNavigate: (subItem) => console.log('navigate to', subItem),
    isCollapsed: false,
  },
};

export const Collapsed = {
  args: {
    item,
    renderIcon: (Icon) => (Icon ? <Icon size={18} /> : null),
    onNavigate: (subItem) => console.log('navigate to', subItem),
    isCollapsed: true,
  },
};

// Popover lateral con flecha automática y opciones definidas por JSON schema (`schema`),
// con íconos por nombre, color semántico, check de selección, contador `N activos` y ScrollBar.
export const SidePopoverWithArrow = {
  render: () => {
    const [selected, setSelected] = React.useState(['caducidad', 'objetivo']);
    const [lastAction, setLastAction] = React.useState('');

    const filterSchema = {
      title: 'Filtrar por tipo de fecha',
      selectionMode: 'multiple',
      showCheckIcon: true,
      options: [
        { id: 'caducidad', label: 'Caducidad', icon: 'Hourglass', color: '#f59e0b', action: 'filter:caducidad' },
        { id: 'objetivo', label: 'Objetivo', icon: 'Target', color: '#60a5fa', action: 'filter:objetivo' },
        { id: 'recordatorio', label: 'Recordatorio', icon: 'Bell', color: '#c084fc', action: 'filter:recordatorio' },
        { id: 'fecha_inicio', label: 'Fecha de inicio', icon: 'Calendar', color: '#34d399', action: 'filter:fecha_inicio' },
        { id: 'creado', label: 'Creado', icon: 'Timer', color: '#94a3b8', action: 'filter:creado' },
      ],
    };

    return (
      <div style={{ padding: 24, background: '#0b0f17', borderRadius: 12, display: 'inline-flex', flexDirection: 'column', gap: 12 }}>
        <JsonSchemaPreview
          schema={filterSchema}
          data={{ selectedValues: selected }}
          dark
          title="MenuPopover — JSON Schema"
        />
        <MenuPopover
          showArrow
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
          bgColor="#131720"
          textColor="#e2e8f0"
          borderColor="#262e3d"
          optionBgColor="#161b26"
          optionBorderColor="#2a3345"
          optionTextColor="#cbd5e1"
          optionIconColor="#94a3b8"
          optionHoverBgColor="#1f2737"
          countBgColor="#1c2230"
          countTextColor="#cbd5e1"
          schema={filterSchema}
          selectedValues={selected}
          onSelectionChange={(next) => setSelected(next)}
          onOptionAction={(opt, ctx) => setLastAction(`${opt.label} (${ctx.action}) -> ${ctx.selected ? 'on' : 'off'}`)}
          trigger={({ handleClick, activeCount }) => (
            <button
              type="button"
              onClick={handleClick}
              style={{
                padding: '6px 12px',
                borderRadius: 9,
                border: '1px solid #2d3648',
                background: '#1c2230',
                color: '#e2e8f0',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Filtros ({activeCount})
            </button>
          )}
        />
        <div style={{ fontSize: 12, color: '#94a3b8' }}>
          Activos: {selected.join(', ') || 'ninguno'} {lastAction ? `· ${lastAction}` : ''}
        </div>
      </div>
    );
  },
};

export const LoadingVariantes = {
  render: () => {
    const [variant, setVariant] = useState('default');
    const [stateMode, setStateMode] = useState('loading');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start', padding: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <SegmentedControl
            size="small"
            value={stateMode}
            onChange={setStateMode}
            options={[
              { value: 'loading', label: 'Cargando' },
              { value: 'error', label: 'Error' },
              { value: 'empty', label: 'Vacío' },
              { value: 'ready', label: 'Listo' },
            ]}
          />
          {stateMode === 'loading' && (
            <SegmentedControl
              size="small"
              value={variant}
              onChange={setVariant}
              options={[
                { value: 'default', label: 'Redondo (default)' },
                { value: 'bars', label: 'Bars' },
                { value: 'bounce', label: 'Bounce' },
                { value: 'liquid-pulse', label: 'Liquid Pulse' },
                { value: 'orbit-3d', label: 'Orbit 3D' },
                { value: 'skeleton', label: 'Skeleton' },
              ]}
            />
          )}
        </div>

        <MenuPopover
          item={item}
          loading={stateMode === 'loading'}
          loadingVariant={variant}
          error={stateMode === 'error'}
          errorIcon="WifiOff"
          errorIconColor="#dc2626"
          errorText="No se pudieron cargar las opciones"
          onRetry={() => setStateMode('loading')}
          empty={stateMode === 'empty'}
          emptyIcon="Inbox"
          emptyIconColor="#64748b"
          emptyText="No hay acciones disponibles"
          accentColor="#2563eb"
          borderRadius={10}
          showArrow
          trigger={({ handleClick }) => (
            <Button variant="outline" size="small" icon={Settings} onClick={handleClick}>
              Abrir popover ({stateMode})
            </Button>
          )}
        />

        <Text variant="caption">
          Por defecto `loadingSize="medium"` y `loadingVariant="default"` (redondo, sin texto). Si falla la carga o no hay ítems, soporta `error` y `empty` con ícono, color, texto y `onRetry`.
        </Text>
      </div>
    );
  },
};
