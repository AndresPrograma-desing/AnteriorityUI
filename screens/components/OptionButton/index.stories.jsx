import React, { useState } from 'react';
import OptionButton from './index';
import Text from '../Text/index';

export default {
  title: 'Components/OptionButton',
  component: OptionButton,
};

const FILTER_OPTIONS = [
  { id: 'caducidad', label: 'Caducidad', icon: 'Hourglass', color: '#f59e0b' },
  { id: 'objetivo', label: 'Objetivo', icon: 'Target', color: '#60a5fa' },
  { id: 'recordatorio', label: 'Recordatorio', icon: 'Bell', color: '#c084fc' },
  { id: 'fecha_inicio', label: 'Fecha de inicio', icon: 'Calendar', color: '#34d399' },
  { id: 'creado', label: 'Creado', icon: 'Timer', color: '#94a3b8' },
];

// Lista vertical en tema oscuro (mismo patrón usado en MenuPopover y CalendarPicker).
export const DarkFilterList = {
  render: () => {
    const [selected, setSelected] = useState(['caducidad', 'objetivo']);
    const toggle = (id) =>
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          width: 280,
          padding: 16,
          background: '#131720',
          border: '1px solid #262e3d',
          borderRadius: 14,
        }}
      >
        {FILTER_OPTIONS.map((opt) => (
          <OptionButton
            key={opt.id}
            label={opt.label}
            icon={opt.icon}
            color={opt.color}
            selected={selected.includes(opt.id)}
            fullWidth
            bgColor="#161b26"
            borderColor="#2a3345"
            textColor="#cbd5e1"
            iconColor="#94a3b8"
            hoverBgColor="#1f2737"
            hoverBorderColor="#3d4961"
            onClick={() => toggle(opt.id)}
          />
        ))}
      </div>
    );
  },
};

// Modo claro con botones compactos en fila y tamaños small / medium / large.
export const LightPillsAndSizes = {
  render: () => {
    const [selected, setSelected] = useState(['caducidad', 'objetivo']);
    const toggle = (id) =>
      setSelected((prev) =>
        prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {FILTER_OPTIONS.map((opt) => (
            <OptionButton
              key={opt.id}
              label={opt.label}
              icon={opt.icon}
              color={opt.color}
              size={OptionButton.SIZES.SMALL}
              selected={selected.includes(opt.id)}
              onClick={() => toggle(opt.id)}
            />
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <OptionButton label="Small" icon="Sparkles" color="#2563eb" size="small" selected />
          <OptionButton label="Medium" icon="Sparkles" color="#2563eb" size="medium" selected />
          <OptionButton label="Large" icon="Sparkles" color="#2563eb" size="large" selected />
        </div>
      </div>
    );
  },
};

// Truncamiento automático con puntos suspensivos (`Text` + `truncate` + `tooltip`)
// y variantes `alwaysColored`, `endIcon` y `disabled`.
export const LongTextAndVariants = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 240 }}>
      <Text variant="caption" color="#64748b">
        Pasá el mouse sobre la opción larga para ver el tooltip automático:
      </Text>
      <OptionButton
        label="Fecha estimada de cierre de sprint y revisión final"
        icon="Flag"
        color="#8b5cf6"
        selected
        fullWidth
      />
      <OptionButton
        label="Acceso rápido coloreado"
        icon="Zap"
        endIcon="ChevronRight"
        color="#10b981"
        alwaysColored
        showCheckIcon={false}
        fullWidth
      />
      <OptionButton
        label="Opción deshabilitada"
        icon="Lock"
        disabled
        fullWidth
      />
    </div>
  ),
};
