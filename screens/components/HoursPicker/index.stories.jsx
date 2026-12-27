import React, { useState } from 'react';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';
import HoursPicker from './index';

export default {
  title: 'Components/HoursPicker',
  component: HoursPicker,
};

const InteractiveHoursPicker = (args) => {
  const [val, setVal] = useState(args.value);
  return (
    <div style={{ maxWidth: 360 }}>
      <HoursPicker
        {...args}
        value={val}
        onChange={(e) => {
          setVal(e.target.value);
          args.onChange?.(e);
        }}
      />
    </div>
  );
};

export const Default = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora de inicio',
    name: 'startTime',
    value: '',
  },
};

export const OpenModalPreview = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora de reunión',
    name: 'meetingTime',
    value: '00:00',
    defaultOpen: true,
    draggable: true,
  },
};

export const WithPreselectedValue = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora de la cita',
    name: 'appointmentTime',
    value: '14:30',
  },
};

export const DarkTheme = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora (Tema oscuro)',
    name: 'darkTime',
    value: '10:15',
    theme: 'dark',
    defaultOpen: true,
  },
};

export const CustomColors = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora (Colores personalizados)',
    name: 'customTime',
    value: '09:30',
    accentColor: '#7c3aed',
    selectedColor: '#7c3aed',
    surfaceBgColor: '#f5f3ff',
    borderColor: '#ddd6fe',
    defaultOpen: true,
  },
};

const JSON_UI_CONFIG_EXAMPLE = {
  header: {
    title: 'Horario de cita médica',
    icon: 'Clock',
    badge: {
      label: 'GMT-4',
      bgColor: '#eff6ff',
      textColor: '#1d4ed8',
      borderColor: '#bfdbfe',
    },
  },
  behavior: {
    draggable: true,
    resizable: false,
    backdrop: true,
    closeShortcut: 'ctrl+x',
  },
  layout: {
    width: '450px',
  },
  theme: 'light',
  colors: {
    accentColor: '#2563eb',
    selectedColor: '#2563eb',
  },
  labels: {
    hourLabel: 'HORA DISPONIBLE',
    minuteLabel: 'MINUTOS',
    quickTimesTitle: 'TURNOS SUGERIDOS',
    clearText: 'Limpiar',
    nowText: 'Hora actual',
    confirmText: 'Agendar hora',
  },
  blocks: [
    {
      type: 'callout',
      variant: 'info',
      content: 'Atención de 08:00 AM a 06:00 PM. Almuerzo bloqueado de 12:00 PM a 01:59 PM.',
    },
  ],
};

const HOURS_SCHEMA_EXAMPLE = {
  type: 'string',
  format: 'time',
  minTime: '08:00',
  maxTime: '18:00',
  minuteStep: 15,
  disabledHours: [12, 13],
  disabledTimes: ['10:30', '15:45'],
  presets: {
    peak: {
      bgColor: '#fffbeb',
      textColor: '#b45309',
      borderColor: '#fde68a',
      tooltip: 'Alta demanda en esta franja',
    },
    preferred: {
      bgColor: '#f0fdf4',
      textColor: '#15803d',
      borderColor: '#bbf7d0',
      tooltip: 'Horario recomendado',
    },
  },
  hours: {
    9: { preset: 'preferred' },
    10: { preset: 'peak' },
    16: { preset: 'peak' },
  },
  times: {
    '10:30': { disabled: true, tooltip: 'Turno ya reservado' },
    '15:45': { disabled: true, tooltip: 'Mantenimiento interno' },
  },
  quickTimes: [
    { value: '08:00', label: '08:00 AM' },
    { value: '09:00', label: '09:00 AM', preset: 'preferred' },
    { value: '10:00', label: '10:00 AM', preset: 'peak' },
    { value: '11:00', label: '11:00 AM' },
    { value: '14:00', label: '02:00 PM' },
    { value: '15:00', label: '03:00 PM' },
    { value: '16:00', label: '04:00 PM', preset: 'peak' },
    { value: '17:00', label: '05:00 PM' },
  ],
};

export const ConfiguracionJsonSchemaYUi = {
  render: () => {
    const [val, setVal] = useState('09:00');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 420 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <JsonSchemaPreview
            title="HoursPicker — JSON Schema + UI Config"
            buttonLabel="Ver JSON de ejemplo"
            schema={HOURS_SCHEMA_EXAMPLE}
            data={{ uiConfig: JSON_UI_CONFIG_EXAMPLE, value: val }}
            description="Ejemplo combinado de hoursSchema (disponibilidad, presets, bloques) y uiConfig (common/ui-config)."
          />
        </div>
        <HoursPicker
          label="Cita configurable desde API/JSON"
          name="jsonConfiguredTime"
          value={val}
          uiConfig={JSON_UI_CONFIG_EXAMPLE}
          hoursSchema={HOURS_SCHEMA_EXAMPLE}
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

export const Required = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora límite',
    name: 'deadlineTime',
    value: '09:00',
    required: true,
  },
};

export const Disabled = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora de cierre',
    name: 'closeTime',
    value: '18:00',
    disabled: true,
  },
};

export const Range = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Horario de atención',
    name: 'attentionRange',
    range: true,
    value: { start: '', end: '' },
  },
};

export const RangeWithValue = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Turno',
    name: 'shiftRange',
    range: true,
    value: { start: '09:00', end: '17:30' },
  },
};

export const Format24h = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Hora (formato 24h)',
    name: 'militaryTime',
    format24h: true,
    value: '14:30',
  },
};

const FULL_24H_60M_SCHEMA = {
  type: 'string',
  format: 'time',
  format24h: true,
  minuteStep: 1,
  showQuickTimes: true,
};

export const TodasLas24HorasY60Minutos = {
  render: () => {
    const [val, setVal] = useState('14:37');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 420 }}>
        <JsonSchemaPreview
          title="HoursPicker — 24 horas y 60 minutos"
          buttonLabel="Ver JSON de ejemplo"
          schema={FULL_24H_60M_SCHEMA}
          data={{ value: val }}
          description="Muestra las 24 horas (00–23) y los 60 minutos (00–59) con ScrollBar en la columna de minutos."
        />
        <HoursPicker
          label="Hora exacta (24h y 60 min)"
          name="exactTime24h60m"
          value={val}
          format24h
          showAllMinutes
          defaultOpen
          onChange={(e) => setVal(e.target.value)}
        />
      </div>
    );
  },
};

export const Format24hRange = {
  render: (args) => <InteractiveHoursPicker {...args} />,
  args: {
    label: 'Horario de atención (24h)',
    name: 'attentionRange24h',
    range: true,
    format24h: true,
    value: { start: '09:00', end: '22:00' },
  },
};
