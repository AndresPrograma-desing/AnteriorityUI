import React, { useState } from 'react';
import { Image, Filter, SlidersHorizontal, Tag, CheckCircle2, Paperclip, Sparkles, Pencil } from 'lucide-react';
import Chip from './index';

export default {
  title: 'Components/Chip',
  component: Chip,
  argTypes: {
    variant: { control: 'inline-radio', options: ['outlined', 'filled', 'soft'] },
    size: { control: 'inline-radio', options: ['small', 'medium', 'large'] },
    iconPosition: { control: 'inline-radio', options: ['left', 'right'] },
    showIcon: { control: 'boolean' },
    selected: { control: 'boolean' },
    disabled: { control: 'boolean' },
  },
};

// Caso de referencia: contador compacto con ícono de imagen sobre superficie oscura.
export const ContadorOscuro = {
  render: () => (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 14,
        padding: '14px 20px',
        background: '#171b26',
        borderRadius: 10,
      }}
    >
      <Chip
        icon={Image}
        label={1}
        size="small"
        variant="outlined"
        bgColor="#1f2433"
        textColor="#cbd5e1"
        iconColor="#cbd5e1"
        borderColor="#334155"
        hoverBgColor="#282f42"
        hoverBorderColor="#475569"
        onClick={() => console.log('Ver adjuntos')}
      />
      <Chip
        icon={Paperclip}
        label={4}
        size="small"
        variant="outlined"
        bgColor="#1f2433"
        textColor="#94a3b8"
        iconColor="#94a3b8"
        borderColor="#334155"
      />
      <Pencil size={16} color="#6474d9" />
    </div>
  ),
};

export const Variantes = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <Chip variant="outlined" icon={Image} label="Outlined (1)" />
      <Chip variant="filled" icon={Tag} label="Filled" />
      <Chip variant="soft" accentColor="#2563eb" icon={Sparkles} label="Soft azul" />
      <Chip variant="soft" accentColor="#10b981" icon={CheckCircle2} label="Soft verde" />
    </div>
  ),
};

export const Tamanos = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <Chip size="small" icon={Image} label="Small (1)" />
      <Chip size="medium" icon={Image} label="Medium (12)" />
      <Chip size="large" icon={Image} label="Large (128)" />
    </div>
  ),
};

export const IconosYColoresPersonalizados = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      <Chip
        icon={Filter}
        label="Categoría: Software"
        variant="outlined"
        bgColor="#eff6ff"
        textColor="#1d4ed8"
        iconColor="#2563eb"
        borderColor="#bfdbfe"
        onDelete={() => {}}
      />
      <Chip
        icon={SlidersHorizontal}
        iconPosition="right"
        label="Ícono a la derecha"
        variant="filled"
        bgColor="#fef3c7"
        textColor="#92400e"
        iconColor="#d97706"
        borderColor="#fde68a"
      />
      <Chip
        icon={Image}
        showIcon={false}
        label="Sin ícono (showIcon=false)"
        variant="outlined"
      />
      <Chip
        icon={Image}
        label={3}
        radius={8}
        bgColor="#0f172a"
        textColor="#f8fafc"
        iconColor="#38bdf8"
        borderColor="#334155"
      />
    </div>
  ),
};

export const InteractivosYEliminables = {
  render: () => {
    const [items, setItems] = useState([
      { id: 'cat', icon: Filter, label: 'Categoría: Software' },
      { id: 'prio', icon: SlidersHorizontal, label: 'Prioridad: Alta' },
      { id: 'img', icon: Image, label: 'Adjuntos: 2' },
    ]);
    const [selectedId, setSelectedId] = useState('cat');

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        {items.map((item) => (
          <Chip
            key={item.id}
            icon={item.icon}
            label={item.label}
            size="small"
            variant="soft"
            accentColor="#2563eb"
            selected={selectedId === item.id}
            onClick={() => setSelectedId(item.id)}
            onDelete={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
          />
        ))}
      </div>
    );
  },
};
