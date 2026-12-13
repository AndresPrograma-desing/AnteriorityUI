import React, { useState } from 'react';
import CustomDatePicker from './CustomDatePicker';

export default {
  title: 'Components/CalendarComponent',
  component: CustomDatePicker,
};

const ControlledTemplate = (args) => {
  const [value, setValue] = useState(args.value || '');
  return (
    <div style={{ maxWidth: 320 }}>
      <CustomDatePicker
        {...args}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          args.onChange?.(e);
        }}
      />
    </div>
  );
};

export const Default = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Fecha de nacimiento',
    name: 'birthDate',
    value: '',
  },
};

export const WithValue = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Fecha de la cita',
    name: 'appointmentDate',
    value: '2026-06-15',
  },
};

export const Required = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Fecha requerida',
    name: 'requiredDate',
    value: '',
    required: true,
  },
};

export const Disabled = {
  render: (args) => <ControlledTemplate {...args} />,
  args: {
    label: 'Fecha bloqueada',
    name: 'disabledDate',
    value: '2026-01-01',
    disabled: true,
  },
};

export const WithBoundsAndCustomTheme = {
  render: (args) => (
    <div style={{ maxWidth: 320, padding: '1rem', background: '#020617', borderRadius: 16 }}>
      <ControlledTemplate {...args} />
    </div>
  ),
  args: {
    label: 'Fecha disponible',
    name: 'boundedDarkDate',
    value: '2026-06-15',
    minDate: '2026-06-05',
    maxDate: '2026-06-25',
    showFooter: true,
    defaultOpen: true,
    bgColor: '#0f172a',
    borderColor: '#334155',
    textColor: '#f8fafc',
    mutedColor: '#94a3b8',
    mutedBgColor: '#1e293b',
    hoverColor: '#1e293b',
    weekdayBgColor: '#1e293b',
    weekdayColor: '#cbd5e1',
    accentColor: '#38bdf8',
    selectedColor: '#0284c7',
    iconColor: '#38bdf8',
    inputBgColor: '#0f172a',
    inputTextColor: '#f8fafc',
    inputBorderColor: '#334155',
    inputLabelColor: '#94a3b8',
  },
};
