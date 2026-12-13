import React, { useState } from 'react';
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

// multiSelect con más de 3 seleccionados: los chips quedan en una sola línea y, con
// showSelectedTooltip, al pasar el mouse aparece el listado completo.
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
