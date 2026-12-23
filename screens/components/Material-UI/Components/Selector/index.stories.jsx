import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, Flame, Folder, Shield, Tag } from 'lucide-react';
import Selector from './index';

export default {
  title: 'Components/Material-UI/Selector',
  component: Selector,
};

const options = [
  { value: 'perro', label: 'Perro' },
  { value: 'gato', label: 'Gato' },
  { value: 'ave', label: 'Ave' },
];

export const Flat = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: undefined,
    options,
    variant: 'flat',
    value: 'gato',
    placeholder: 'Selecciona una especie',
  },
};

// Badge estilo "pill" con relleno de color (ej. estado "En Curso").
export const FlatBadge = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    options: [
      { value: 'texto largo largo', label: 'texto largo largo' },
      { value: 'pausa', label: 'En Pausa' },
    ],
    variant: 'flat',
    value: 'curso',
    bgColor: '#1d4ed8',
    borderColor: '#60a5fa',
    textColor: '#ffffff',
    iconColor: '#ffffff',
  },
};

export const FlatCustomColors = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    options,
    variant: 'flat',
    value: 'ave',
    textColor: '#f97316',
    iconColor: '#f97316',
    placeholder: 'Selecciona una especie',
  },
};

// Sin caja: solo la línea inferior. lineColor / lineFocusColor recolorean la línea en reposo y en foco.
export const Underline = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    variant: 'underline',
    placeholder: 'Selecciona una especie',
  },
};

export const UnderlineCustomLine = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    variant: 'underline',
    value: 'perro',
    lineColor: '#cbd5e1',
    lineFocusColor: '#059669',
    placeholder: 'Selecciona una especie',
  },
};

// disabled / readOnly: no abre el listado, no muestra limpiar y se ve bloqueado (igual que SchemaForm con readonly).
export const Disabled = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    value: 'perro',
    disabled: true,
    placeholder: 'Selecciona una especie',
  },
};

export const ReadOnly = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    value: 'gato',
    readOnly: true,
    placeholder: 'Selecciona una especie',
  },
};

const ControlledTemplate = (args) => {
  const [value, setValue] = useState(args.value || '');
  return (
    <Selector
      {...args}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
};

export const Default = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    placeholder: 'Selecciona una especie',
  },
};

export const Required = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    required: true,
    placeholder: 'Selecciona una especie',
  },
};

export const WithValue = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Especie',
    options,
    value: 'gato',
  },
};

const MultiSelectTemplate = (args) => {
  const [value, setValue] = useState(args.value || []);
  return (
    <Selector
      {...args}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
};

export const MultiSelect = {
  render: (args) => <MultiSelectTemplate {...args} />,
  args: {
    label: 'Especies',
    options,
    multiSelect: true,
    value: ['perro', 'ave'],
    placeholder: 'Selecciona especies',
  },
};

export const MultiSelectCustomColors = {
  render: (args) => <MultiSelectTemplate {...args} />,
  args: {
    label: 'Especies',
    options,
    multiSelect: true,
    value: ['gato'],
    checkedBgColor: '#0369a1',
    placeholder: 'Selecciona especies',
  },
};

export const MultiSelectCustomChips = {
  render: (args) => <MultiSelectTemplate {...args} />,
  args: {
    label: 'Especies',
    options,
    multiSelect: true,
    value: ['gato', 'perro'],
    chipBgColor: '#0369a1',
    chipTextColor: '#ffffff',
    chipIconColor: '#e0f2fe',
    placeholder: 'Selecciona especies',
  },
};

// multiSelect con más de 3 seleccionados: los chips quedan en una sola línea sin comprimirse
// ni amontonarse — se muestran los que caben completos y el resto en `+X` (con tooltip al pasar el mouse).
export const MultiSelectSelectedTooltip = {
  render: (args) => <MultiSelectTemplate {...args} />,
  args: {
    label: 'Estado',
    options: [
      { value: 'enviados', label: 'Enviados' },
      { value: 'pendientes', label: 'Pendientes de revisión' },
      { value: 'fallidos', label: 'Fallidos' },
      { value: 'archivados', label: 'Archivados' },
    ],
    multiSelect: true,
    value: ['enviados', 'pendientes', 'fallidos', 'archivados'],
    showSelectedTooltip: true,
    placeholder: 'Selecciona estados',
  },
};

// Reproducción del caso con muchos seleccionados en un selector angosto (tema oscuro):
// solo muestra los chips que caben sin achicarse y agrupa las restantes en `+X`.
export const MultiSelectOverflowDark = {
  render: () => {
    const estadoOptions = [
      { value: 'enviado', label: 'Enviado', dotColor: '#38bdf8' },
      { value: 'despachado', label: 'Despachado', dotColor: '#22c55e' },
      { value: 'rechazado', label: 'Rechazado', dotColor: '#ef4444' },
      { value: 'suspendido', label: 'Suspendido', dotColor: '#f59e0b' },
      { value: 'modificado', label: 'Modificado', dotColor: '#a78bfa' },
      { value: 'fallido', label: 'Fallido', dotColor: '#f43f5e' },
      { value: 'pendiente', label: 'Pendiente', dotColor: '#eab308' },
    ];
    const [val1, setVal1] = useState(estadoOptions.map((o) => o.value));
    const [val2, setVal2] = useState(estadoOptions.map((o) => o.value));

    const darkProps = {
      label: 'Estado',
      multiSelect: true,
      options: estadoOptions,
      bgColor: '#0f172a',
      textColor: '#f1f5f9',
      labelColor: '#94a3b8',
      borderColor: '#334155',
      iconColor: '#e2e8f0',
      accentColor: '#38bdf8',
      hoverColor: '#1e293b',
      chipBgColor: '#1e293b',
      chipTextColor: '#f1f5f9',
      chipIconColor: '#94a3b8',
    };

    return (
      <div
        style={{
          padding: 24,
          background: '#0b101b',
          borderRadius: 12,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 20,
          alignItems: 'center',
        }}
      >
        <div style={{ width: 220 }}>
          <Selector
            {...darkProps}
            value={val1}
            onChange={(e) => setVal1(e.target.value)}
          />
        </div>
        <div style={{ width: 380 }}>
          <Selector
            {...darkProps}
            value={val2}
            onChange={(e) => setVal2(e.target.value)}
          />
        </div>
      </div>
    );
  },
};

// Ejemplo completo en variant="outlined" (tema claro y tema oscuro):
// puntos de color (`dotColor`), íconos (`icon`/`iconColor`), chevron fino y multiSelect con `+X`.
export const OutlinedWithDotsIconsAndMulti = {
  render: () => {
    const statusOptions = [
      { value: 'pendiente', label: 'Pendiente', dotColor: '#f59e0b' },
      { value: 'en_curso', label: 'En curso', dotColor: '#38bdf8' },
      { value: 'completada', label: 'Completada', dotColor: '#22c55e' },
      { value: 'bloqueada', label: 'Bloqueada', dotColor: '#ef4444' },
    ];

    const iconOptions = [
      { value: 'seguridad', label: 'Seguridad', icon: Shield, iconColor: '#0284c7' },
      { value: 'incidente', label: 'Incidente', icon: Flame, iconColor: '#dc2626' },
      { value: 'revision', label: 'Revisión', icon: Clock, iconColor: '#d97706' },
      { value: 'verificado', label: 'Verificado', icon: CheckCircle2, iconColor: '#16a34a' },
    ];

    const [lightStatus, setLightStatus] = useState('pendiente');
    const [lightIcon, setLightIcon] = useState('seguridad');
    const [lightMulti, setLightMulti] = useState(['pendiente', 'en_curso', 'completada', 'bloqueada']);

    const [darkStatus, setDarkStatus] = useState('completada');
    const [darkIcon, setDarkIcon] = useState('incidente');
    const [darkMulti, setDarkMulti] = useState(['pendiente', 'en_curso', 'completada', 'bloqueada']);

    const darkOutlinedProps = {
      variant: 'outlined',
      popupIcon: 'chevron',
      borderRadius: 8,
      bgColor: '#0f172a',
      hoverBgColor: '#162033',
      borderColor: '#334155',
      hoverBorderColor: '#475569',
      textColor: '#f1f5f9',
      labelColor: '#94a3b8',
      iconColor: '#94a3b8',
      accentColor: '#38bdf8',
      hoverColor: '#1e293b',
      chipBgColor: '#1e293b',
      chipTextColor: '#f1f5f9',
      chipIconColor: '#94a3b8',
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 760 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 20, borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ width: 210 }}>
            <Selector
              variant="outlined"
              label="Estado"
              popupIcon="chevron"
              borderRadius={8}
              options={statusOptions}
              value={lightStatus}
              onChange={(e) => setLightStatus(e.target.value)}
            />
          </div>
          <div style={{ width: 220 }}>
            <Selector
              variant="outlined"
              label="Categoría"
              popupIcon="chevron"
              borderRadius={8}
              options={iconOptions}
              value={lightIcon}
              onChange={(e) => setLightIcon(e.target.value)}
            />
          </div>
          <div style={{ width: 240 }}>
            <Selector
              variant="outlined"
              label="Estados (múltiple)"
              multiSelect
              popupIcon="chevron"
              borderRadius={8}
              options={statusOptions}
              value={lightMulti}
              onChange={(e) => setLightMulti(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 20, borderRadius: 12, background: '#0b101b' }}>
          <div style={{ width: 210 }}>
            <Selector
              {...darkOutlinedProps}
              label="Estado"
              options={statusOptions}
              value={darkStatus}
              onChange={(e) => setDarkStatus(e.target.value)}
            />
          </div>
          <div style={{ width: 220 }}>
            <Selector
              {...darkOutlinedProps}
              label="Categoría"
              options={iconOptions}
              value={darkIcon}
              onChange={(e) => setDarkIcon(e.target.value)}
            />
          </div>
          <div style={{ width: 240 }}>
            <Selector
              {...darkOutlinedProps}
              label="Estados (múltiple)"
              multiSelect
              options={statusOptions}
              value={darkMulti}
              onChange={(e) => setDarkMulti(e.target.value)}
            />
          </div>
        </div>
      </div>
    );
  },
};

// Ejemplo completo en variant="underline" (tema claro y tema oscuro):
// puntos de color (`dotColor`), íconos (`icon`/`iconColor`), chevron fino y multiSelect con `+X`.
export const UnderlineWithDotsIconsAndMulti = {
  render: () => {
    const statusOptions = [
      { value: 'pendiente', label: 'Pendiente', dotColor: '#f59e0b' },
      { value: 'en_curso', label: 'En curso', dotColor: '#38bdf8' },
      { value: 'completada', label: 'Completada', dotColor: '#22c55e' },
      { value: 'bloqueada', label: 'Bloqueada', dotColor: '#ef4444' },
    ];

    const iconOptions = [
      { value: 'seguridad', label: 'Seguridad', icon: Shield, iconColor: '#0284c7' },
      { value: 'incidente', label: 'Incidente', icon: Flame, iconColor: '#dc2626' },
      { value: 'revision', label: 'Revisión', icon: Clock, iconColor: '#d97706' },
      { value: 'verificado', label: 'Verificado', icon: CheckCircle2, iconColor: '#16a34a' },
    ];

    const [lightStatus, setLightStatus] = useState('pendiente');
    const [lightIcon, setLightIcon] = useState('seguridad');
    const [lightMulti, setLightMulti] = useState(['pendiente', 'en_curso', 'completada', 'bloqueada']);

    const [darkStatus, setDarkStatus] = useState('completada');
    const [darkIcon, setDarkIcon] = useState('incidente');
    const [darkMulti, setDarkMulti] = useState(['pendiente', 'en_curso', 'completada', 'bloqueada']);

    const darkUnderlineProps = {
      variant: 'underline',
      popupIcon: 'chevron',
      lineColor: '#334155',
      lineFocusColor: '#38bdf8',
      textColor: '#f1f5f9',
      labelColor: '#94a3b8',
      iconColor: '#94a3b8',
      accentColor: '#38bdf8',
      dropdownBgColor: '#0f172a',
      dropdownTextColor: '#f1f5f9',
      dropdownBorderColor: '#334155',
      hoverColor: '#1e293b',
      chipBgColor: '#1e293b',
      chipTextColor: '#f1f5f9',
      chipIconColor: '#94a3b8',
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 760 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 20, borderRadius: 12, border: '1px solid #e2e8f0', background: '#ffffff' }}>
          <div style={{ width: 210 }}>
            <Selector
              variant="underline"
              label="Estado"
              popupIcon="chevron"
              lineColor="#cbd5e1"
              lineFocusColor="#2563eb"
              options={statusOptions}
              value={lightStatus}
              onChange={(e) => setLightStatus(e.target.value)}
            />
          </div>
          <div style={{ width: 220 }}>
            <Selector
              variant="underline"
              label="Categoría"
              popupIcon="chevron"
              lineColor="#cbd5e1"
              lineFocusColor="#2563eb"
              options={iconOptions}
              value={lightIcon}
              onChange={(e) => setLightIcon(e.target.value)}
            />
          </div>
          <div style={{ width: 240 }}>
            <Selector
              variant="underline"
              label="Estados (múltiple)"
              multiSelect
              popupIcon="chevron"
              lineColor="#cbd5e1"
              lineFocusColor="#2563eb"
              options={statusOptions}
              value={lightMulti}
              onChange={(e) => setLightMulti(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, padding: 20, borderRadius: 12, background: '#0b101b' }}>
          <div style={{ width: 210 }}>
            <Selector
              {...darkUnderlineProps}
              label="Estado"
              options={statusOptions}
              value={darkStatus}
              onChange={(e) => setDarkStatus(e.target.value)}
            />
          </div>
          <div style={{ width: 220 }}>
            <Selector
              {...darkUnderlineProps}
              label="Categoría"
              options={iconOptions}
              value={darkIcon}
              onChange={(e) => setDarkIcon(e.target.value)}
            />
          </div>
          <div style={{ width: 240 }}>
            <Selector
              {...darkUnderlineProps}
              label="Estados (múltiple)"
              multiSelect
              options={statusOptions}
              value={darkMulti}
              onChange={(e) => setDarkMulti(e.target.value)}
            />
          </div>
        </div>
      </div>
    );
  },
};

const manyOptions = Array.from({ length: 30 }, (_, i) => ({
  value: `option-${i}`,
  label: `Opción ${i + 1}`,
}));

export const VisibleScrollbar = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Opciones',
    options: manyOptions,
    hideScrollbar: false,
    placeholder: 'Abrí el listado para ver el scrollbar',
  },
};

export const VisibleScrollbarCustomColor = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Opciones',
    options: manyOptions,
    hideScrollbar: false,
    scrollbarColor: '#38bdf8',
    placeholder: 'Abrí el listado para ver el scrollbar',
  },
};

// Simula el bug real: un overlay propio del consumidor (ej. el backdrop de un
// modal/drawer) con z-index mayor al popper default de MUI (100000). El
// overlay SÍ intercepta clics (sin pointerEvents: 'none') — por eso la lista
// se ve pero clickear una opción no hace nada, el síntoma exacto reportado.
// Subiendo popperZIndex por encima del overlay, el Autocomplete vuelve a
// responder a los clics.
const HighZIndexOverlayTemplate = (args) => {
  const [value, setValue] = useState('');
  return (
    <div style={{ position: 'relative' }}>
      <Selector
        {...args}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <div
        title="Overlay simulado (z-index: 999999) — intercepta clics como lo haría el backdrop de un modal propio"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 999999,
          background: 'rgba(239, 68, 68, 0.05)',
          border: '2px dashed #ef4444',
        }}
      />
    </div>
  );
};

export const BlockedByConsumerOverlay = {
  render: (args) => <HighZIndexOverlayTemplate {...args} />,
  args: {
    label: 'Especie (bloqueado)',
    options,
    placeholder: 'El overlay rojo bloquea los clics del listado',
    // Sin esta prop (o con un valor menor al z-index del overlay), la lista
    // se abre y se ve, pero clickear una opción no selecciona nada.
    popperZIndex: 500,
  },
};

export const AbovePageOverlay = {
  render: (args) => <HighZIndexOverlayTemplate {...args} />,
  args: {
    label: 'Especie (solucionado)',
    options,
    placeholder: 'popperZIndex por encima del overlay simulado',
    popperZIndex: 1000000,
  },
};

// Tema oscuro completo: tanto el campo como el listado desplegable (Paper,
// opciones, hover y opción seleccionada) toman la paleta sin quedar en blanco.
export const DarkTheme = {
  render: (args) => (
    <div style={{ padding: '1.5rem', background: '#0f172a', borderRadius: 12, maxWidth: 340 }}>
      <ControlledTemplate {...args} />
    </div>
  ),
  args: {
    label: 'Año',
    options: [
      { value: '2026', label: '2026' },
      { value: '2025', label: '2025' },
      { value: '2024', label: '2024' },
      { value: '2023', label: '2023' },
    ],
    value: '2026',
    bgColor: '#0f172a',
    textColor: '#f8fafc',
    labelColor: '#94a3b8',
    borderColor: '#334155',
    iconColor: '#94a3b8',
    accentColor: '#38bdf8',
    hoverColor: '#1e293b',
    placeholder: 'Selecciona un año',
  },
};

// Override granular del desplegable separado del campo (dropdownBgColor,
// optionHoverBgColor, optionSelectedBgColor y optionSelectedTextColor).
export const CustomDropdownColors = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Categoría',
    options: [
      { value: 'general', label: 'General' },
      { value: 'soporte', label: 'Soporte' },
      { value: 'ventas', label: 'Ventas' },
    ],
    value: 'soporte',
    bgColor: '#fdfaf6',
    textColor: '#3b2f2f',
    labelColor: '#785a44',
    borderColor: '#d6bfa0',
    iconColor: '#785a44',
    accentColor: '#b45309',
    dropdownBgColor: '#fffbf5',
    dropdownBorderColor: '#d6bfa0',
    optionHoverBgColor: '#f5ede3',
    optionSelectedBgColor: 'rgba(180, 83, 9, 0.16)',
    optionSelectedTextColor: '#92400e',
  },
};

// Selectores compactos oscuros con puntos de color (`dotColor`) e íconos (`icon` / `iconColor`),
// chevron fino (`popupIcon="chevron"`) y `borderRadius={8}`, ideales para tablas y barras de filtros.
export const StatusPillsAndIconsDark = {
  render: () => {
    const [status, setStatus] = useState('pendiente');
    const [priority, setPriority] = useState('alta');
    const [filter, setFilter] = useState('');
    const [category, setCategory] = useState('infra');
    const [outlinedIcon, setOutlinedIcon] = useState('seguridad');

    const statusOptions = [
      { value: 'pendiente', label: 'Pendiente', dotColor: '#f59e0b' },
      { value: 'completada', label: 'Completada', dotColor: '#22c55e' },
      { value: 'bloqueada', label: 'Bloqueada', dotColor: '#ef4444' },
    ];

    const priorityOptions = [
      { value: 'alta', label: 'Alta', dotColor: '#ef4444' },
      { value: 'media', label: 'Media', dotColor: '#f59e0b' },
      { value: 'baja', label: 'Baja', dotColor: '#38bdf8' },
    ];

    const iconOptions = [
      { value: 'infra', label: 'Infraestructura', icon: Folder, iconColor: '#60a5fa' },
      { value: 'urgente', label: 'Incidente crítico', icon: Flame, iconColor: '#f87171' },
      { value: 'revision', label: 'En revisión', icon: Clock, iconColor: '#fbbf24' },
      { value: 'listo', label: 'Verificado', icon: CheckCircle2, iconColor: '#4ade80' },
    ];

    const outlinedIconOptions = [
      { value: 'seguridad', label: 'Seguridad', icon: Shield, iconColor: '#38bdf8' },
      { value: 'alerta', label: 'Alerta', icon: AlertTriangle, iconColor: '#fbbf24' },
      { value: 'etiqueta', label: 'Etiqueta', icon: Tag, iconColor: '#a78bfa' },
    ];

    const darkPillProps = {
      variant: 'flat',
      popupIcon: 'chevron',
      borderRadius: 8,
      fontSize: 13,
      bgColor: '#131a29',
      hoverBgColor: '#1b2438',
      borderColor: '#273248',
      hoverBorderColor: '#3b4a69',
      textColor: '#e2e8f0',
      placeholderColor: '#cbd5e1',
      iconColor: '#94a3b8',
      dropdownBgColor: '#131a29',
      dropdownTextColor: '#e2e8f0',
      dropdownBorderColor: '#273248',
      optionHoverBgColor: '#1e293b',
      optionSelectedBgColor: 'rgba(59, 130, 246, 0.18)',
      optionSelectedTextColor: '#93c5fd',
    };

    return (
      <div
        style={{
          padding: 24,
          background: '#0b101b',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          maxWidth: 640,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Selector
            {...darkPillProps}
            options={statusOptions}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          />
          <Selector
            {...darkPillProps}
            options={priorityOptions}
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          />
          <Selector
            {...darkPillProps}
            options={statusOptions}
            value={filter}
            placeholder="Estados"
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <Selector
            {...darkPillProps}
            options={iconOptions}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <div style={{ width: 240 }}>
            <Selector
              label="Módulo"
              options={outlinedIconOptions}
              value={outlinedIcon}
              onChange={(e) => setOutlinedIcon(e.target.value)}
              popupIcon="chevron"
              borderRadius={8}
              bgColor="#131a29"
              borderColor="#273248"
              hoverBorderColor="#3b4a69"
              textColor="#e2e8f0"
              labelColor="#94a3b8"
              iconColor="#94a3b8"
              accentColor="#38bdf8"
              hoverColor="#1e293b"
            />
          </div>
        </div>
      </div>
    );
  },
};
