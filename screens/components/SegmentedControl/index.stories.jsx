import React, { useState } from 'react';
import {
  Calendar,
  LayoutGrid,
  List,
  Table as TableIcon,
  History,
  ListChecks,
  FileText,
  Folder,
  MessageSquare,
  Copy,
  X,
} from 'lucide-react';
import SegmentedControl from './index';
import Text from '../Text/index';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
    },
    overflowMode: {
      control: 'inline-radio',
      options: ['menu', 'scroll'],
    },
    fullWidth: { control: 'boolean' },
    disabled: { control: 'boolean' },
    bgColor: { control: 'color' },
    borderColor: { control: 'color' },
    activeBgColor: { control: 'color' },
    activeBorderColor: { control: 'color' },
    textColor: { control: 'color' },
    hoverTextColor: { control: 'color' },
    activeTextColor: { control: 'color' },
    rippleColor: { control: 'color' },
  },
};

export const Default = {
  args: {
    size: 'small',
    options: [
      { value: 'day', label: 'Día' },
      { value: 'week', label: 'Semana' },
      { value: 'month', label: 'Mes' },
    ],
    defaultValue: 'month',
  },
};

export const Controlled = {
  render: () => {
    const [mode, setMode] = useState('list');
    const options = [
      { value: 'list', label: 'Lista', icon: List },
      { value: 'grid', label: 'Tarjetas', icon: LayoutGrid },
      { value: 'table', label: 'Tabla', icon: TableIcon },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.75rem' }}>
        <SegmentedControl
          options={options}
          value={mode}
          onChange={setMode}
          size="medium"
          ariaLabel="Modo de visualización"
        />
        <Text variant="caption">Vista seleccionada: {mode}</Text>
      </div>
    );
  },
};

export const Sizes = {
  render: () => {
    const options = [
      { value: 'a', label: 'Opción A' },
      { value: 'b', label: 'Opción B' },
      { value: 'c', label: 'Opción C' },
    ];
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1rem' }}>
        <SegmentedControl size="small" options={options} defaultValue="a" />
        <SegmentedControl size="medium" options={options} defaultValue="b" />
        <SegmentedControl size="large" options={options} defaultValue="c" />
      </div>
    );
  },
};

export const FullWidthAndDisabledOption = {
  render: () => (
    <div style={{ maxWidth: 420, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <SegmentedControl
        fullWidth
        size="medium"
        options={[
          { value: 'month', label: 'Mensual', icon: Calendar },
          { value: 'quarter', label: 'Trimestral' },
          { value: 'annual', label: 'Anual', disabled: true },
        ]}
        defaultValue="month"
      />
      <SegmentedControl
        fullWidth
        size="small"
        disabled
        options={['Primero', 'Segundo']}
        defaultValue="Primero"
      />
    </div>
  ),
};

export const CustomColors = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'center' }}>
      <SegmentedControl
        size="medium"
        options={[
          { value: 'light', label: 'Claro' },
          { value: 'dark', label: 'Oscuro' },
        ]}
        defaultValue="dark"
        bgColor="#0f172a"
        borderColor="#334155"
        activeBgColor="#1e293b"
        activeBorderColor="#38bdf8"
        textColor="#94a3b8"
        hoverTextColor="#e2e8f0"
        activeTextColor="#38bdf8"
        rippleColor="rgba(56, 189, 248, 0.32)"
      />
      <SegmentedControl
        size="medium"
        options={[
          { value: 'open', label: 'Abiertos' },
          { value: 'closed', label: 'Cerrados' },
        ]}
        defaultValue="open"
        bgColor="#ecfdf5"
        borderColor="#a7f3d0"
        activeBgColor="#059669"
        activeBorderColor="#059669"
        textColor="#065f46"
        hoverTextColor="#064e3b"
        activeTextColor="#ffffff"
        rippleColor="rgba(255, 255, 255, 0.35)"
      />
    </div>
  ),
};

const initialDarkTabs = [
  { value: 'sesiones', label: 'Sesiones', icon: History },
  { value: 'pendientes', label: 'Pendientes', icon: ListChecks },
  { value: 'notas', label: 'Notas', icon: FileText },
  { value: 'archivos', label: 'Archivos', icon: Folder },
  { value: 'feedback', label: 'FeedbackHub', icon: MessageSquare },
];

// Replica el diseño de referencia en tema oscuro: clic derecho sobre cualquier pestaña
// abre el menú contextual con flecha para anclar/desanclar (⌥A), duplicar (⌘D) o cerrar (⌘W).
export const AnclableTemaOscuro = {
  render: (args) => {
    const [tabs, setTabs] = useState(initialDarkTabs);
    const [active, setActive] = useState('pendientes');
    const [pinned, setPinned] = useState([]);

    const handleDuplicate = (opt) => {
      const nextValue = `${opt.value}-${Date.now().toString(36).slice(-3)}`;
      setTabs((prev) => {
        const idx = prev.findIndex((item) => item.value === opt.value);
        const copy = { ...opt, value: nextValue, label: `${opt.label} copia` };
        if (idx < 0) return [...prev, copy];
        return [...prev.slice(0, idx + 1), copy, ...prev.slice(idx + 1)];
      });
      setActive(nextValue);
    };

    const handleClose = (opt) => {
      setTabs((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.filter((item) => item.value !== opt.value);
        if (active === opt.value) setActive(next[0]?.value);
        return next;
      });
      setPinned((prev) => prev.filter((val) => val !== opt.value));
    };

    return (
      <div
        style={{
          padding: '28px 24px 190px',
          background: '#0d1017',
          borderRadius: 14,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 12,
        }}
      >
        <SegmentedControl
          {...args}
          size="medium"
          options={tabs}
          value={active}
          onChange={setActive}
          pinnable
          pinnedValues={pinned}
          onPinChange={setPinned}
          bgColor="#121621"
          borderColor="#23293a"
          activeBgColor="#1e2436"
          activeBorderColor="#3b4768"
          textColor="#94a3b8"
          hoverTextColor="#f1f5f9"
          activeTextColor="#7c9bff"
          pinColor="#7c9bff"
          rippleColor="rgba(124, 155, 255, 0.25)"
          menuBgColor="#141822"
          menuBorderColor="#262c3d"
          menuTextColor="#e2e8f0"
          menuMutedColor="#8b95ab"
          menuHoverBgColor="#202636"
          menuDividerColor="#23293a"
          menuShortcutBgColor="#262c3d"
          menuShortcutTextColor="#94a3b8"
          menuDangerColor="#f87171"
          menuDangerBgColor="rgba(248, 113, 113, 0.16)"
          optionActions={(opt, { isPinned }) => [
            {
              id: 'duplicate',
              label: 'Duplicar',
              icon: Copy,
              shortcut: 'ctrl+d',
              onClick: () => handleDuplicate(opt),
            },
            {
              id: 'close',
              label: 'Cerrar',
              icon: X,
              shortcut: 'ctrl+w',
              danger: true,
              disabled: tabs.length <= 1 || isPinned,
              onClick: () => handleClose(opt),
            },
          ]}
        />
        <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
          Haz clic derecho sobre cualquier pestaña (o presiona Alt+A / Shift+F10) para anclar, duplicar o cerrar.
          {pinned.length > 0 ? ` Ancladas: ${pinned.join(', ')}` : ''}
        </span>
      </div>
    );
  },
  args: {
    overflowMode: 'menu',
    movePinnedToStart: true,
    showPinIndicator: true,
  },
};

export const AnclableTemaClaro = {
  render: (args) => {
    const [active, setActive] = useState('grid');
    const [pinned, setPinned] = useState(['list']);

    return (
      <div style={{ padding: '16px 0 120px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
        <SegmentedControl
          {...args}
          size="medium"
          value={active}
          onChange={setActive}
          pinnable
          pinnedValues={pinned}
          onPinChange={setPinned}
          options={[
            { value: 'list', label: 'Lista', icon: List },
            { value: 'grid', label: 'Tarjetas', icon: LayoutGrid },
            { value: 'table', label: 'Tabla', icon: TableIcon },
            { value: 'calendar', label: 'Calendario', icon: Calendar },
          ]}
        />
        <Text variant="caption">
          Clic derecho en cualquier opción para fijar o desfijar. Fijadas: {pinned.length ? pinned.join(', ') : 'ninguna'}
        </Text>
      </div>
    );
  },
  args: {
    overflowMode: 'menu',
    movePinnedToStart: true,
    showPinIndicator: true,
  },
};

const manyTabs = [
  { value: 'sesiones', label: 'Sesiones', icon: History },
  { value: 'pendientes', label: 'Pendientes', icon: ListChecks },
  { value: 'notas', label: 'Notas', icon: FileText },
  { value: 'archivos', label: 'Archivos', icon: Folder },
  { value: 'feedback', label: 'FeedbackHub', icon: MessageSquare },
  { value: 'reportes', label: 'Reportes mensuales', icon: TableIcon },
  { value: 'agenda', label: 'Agenda del equipo', icon: Calendar },
  { value: 'tableros', label: 'Tableros', icon: LayoutGrid },
];

// Muestra las dos variantes de desborde en un contenedor acotado:
// - `overflowMode="menu"` (default): oculta excedentes y agrega botón `...` con MenuPopover.
// - `overflowMode="scroll"`: habilita el ScrollBar horizontal de la librería sin desbordar.
export const DesbordeMenuYScroll = {
  render: () => {
    const [tabMenu, setTabMenu] = useState('pendientes');
    const [tabScroll, setTabScroll] = useState('pendientes');
    const [pinnedMenu, setPinnedMenu] = useState(['archivos']);

    const darkPalette = {
      bgColor: '#121621',
      borderColor: '#23293a',
      activeBgColor: '#1e2436',
      activeBorderColor: '#3b4768',
      textColor: '#94a3b8',
      hoverTextColor: '#f1f5f9',
      activeTextColor: '#7c9bff',
      pinColor: '#7c9bff',
      menuBgColor: '#141822',
      menuBorderColor: '#262c3d',
      menuTextColor: '#e2e8f0',
      menuMutedColor: '#8b95ab',
      menuHoverBgColor: '#202636',
      menuDividerColor: '#23293a',
    };

    return (
      <div
        style={{
          maxWidth: 460,
          padding: '24px 20px 180px',
          background: '#0d1017',
          borderRadius: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>
            overflowMode=&quot;menu&quot; (por defecto — botón ... con popover)
          </span>
          <SegmentedControl
            size="medium"
            overflowMode="menu"
            options={manyTabs}
            value={tabMenu}
            onChange={setTabMenu}
            pinnable
            pinnedValues={pinnedMenu}
            onPinChange={setPinnedMenu}
            {...darkPalette}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8', fontWeight: 600 }}>
            overflowMode=&quot;scroll&quot; (ScrollBar horizontal de la librería)
          </span>
          <SegmentedControl
            size="medium"
            overflowMode="scroll"
            scrollBarProps={{ autoHide: false }}
            options={manyTabs}
            value={tabScroll}
            onChange={setTabScroll}
            pinnable
            {...darkPalette}
          />
        </div>
      </div>
    );
  },
};

const SEGMENTED_BADGE_UI_CONFIG = {
  size: 'small',
  options: [
    { value: 'primary', label: 'Principal', icon: 'Inbox' },
    { value: 'labels', label: 'Etiquetas', icon: 'Tag', badge: 4 },
    {
      value: 'notifications',
      label: 'Notificaciones',
      icon: 'Bell',
      badge: { label: '18 nuevas', accentColor: '#2563eb' },
    },
    {
      value: 'alerts',
      label: 'Alertas',
      icon: 'AlertTriangle',
      badge: '3 críticas',
      badgeColor: '#dc2626',
      badgeBgColor: '#fef2f2',
      badgeTextColor: '#b91c1c',
      badgeBorderColor: '#fecaca',
    },
  ],
};

// Soporte nativo de `Chip` / `badge` por opción (string, número u objeto) y por `uiConfig` JSON.
export const ConChipsYBadges = {
  render: () => {
    const [tab, setTab] = useState('primary');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
        <JsonSchemaPreview
          schema={{ uiConfig: SEGMENTED_BADGE_UI_CONFIG }}
          data={{ value: tab }}
          title="SegmentedControl — Chips nativos y uiConfig"
          description="Opciones con `badge` (string, número u objeto Chip), colores por opción e íconos string"
        />
        <SegmentedControl
          uiConfig={SEGMENTED_BADGE_UI_CONFIG}
          value={tab}
          onChange={setTab}
        />
        <Text variant="caption">
          Pestaña seleccionada: {tab}
        </Text>
      </div>
    );
  },
};
