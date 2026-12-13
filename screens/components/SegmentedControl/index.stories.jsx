import React, { useState } from 'react';
import { Calendar, LayoutGrid, List, Table as TableIcon } from 'lucide-react';
import SegmentedControl from './index';
import Text from '../Text/index';

export default {
  title: 'Components/SegmentedControl',
  component: SegmentedControl,
  argTypes: {
    size: {
      control: 'select',
      options: ['small', 'medium', 'large'],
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
