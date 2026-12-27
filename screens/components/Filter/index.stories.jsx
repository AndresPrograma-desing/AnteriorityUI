import React, { useState } from 'react';
import Filter from './index';
import Text from '../Text/index';
import Chip from '../Chip/index';
import TextField from '../Material-UI/Components/TextField/index';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/Filter',
  component: Filter,
};

const filterSchema = {
  type: 'object',
  properties: {
    nombre: {
      type: 'string',
      title: 'Nombre',
      widget: 'search',
      placeholder: 'Buscar por nombre o ID...',
    },
    estado: {
      type: 'string',
      title: 'Estado',
      widget: 'chips',
      includeAllOption: true,
      allOptionLabel: 'Todos',
      oneOf: [
        { const: 'activo', title: 'Activo' },
        { const: 'pendiente', title: 'Pendiente' },
        { const: 'completado', title: 'Completado' },
      ],
    },
    fechaCreacion: {
      type: 'object',
      title: 'Fecha de creación',
      format: 'date-range',
      placeholder: 'Seleccionar período...',
      startPlaceholder: 'Desde',
      endPlaceholder: 'Hasta',
    },
    categoria: {
      type: 'string',
      title: 'Categoría',
      placeholder: 'Seleccionar categoría...',
      oneOf: [
        { const: 'cat1', title: 'Categoría 1' },
        { const: 'cat2', title: 'Categoría 2' },
        { const: 'cat3', title: 'Categoría 3' },
      ],
    },
  },
};

export const ConJsonSchema = {
  render: () => {
    const [applied, setApplied] = useState({
      nombre: '',
      estado: 'activo',
      fechaCreacion: { start: '2026-12-01', end: '2026-12-25' },
      categoria: '',
    });

    return (
      <div style={{ padding: '1rem', minHeight: '72vh', background: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <JsonSchemaPreview
            schema={filterSchema}
            data={applied}
            title="Filter — JSON Schema"
            description="Ejemplo del schema pasado a la prop schema de Filter"
          />
        </div>
        <Filter
          title="Filtros"
          schema={filterSchema}
          values={applied}
          defaultOpen
          showSearch
          searchFieldKey="nombre"
          searchPlaceholder="Buscar por nombre o ID..."
          onApply={(next) => setApplied(next)}
          onClear={(cleared) => setApplied(cleared)}
        />

        <div
          style={{
            background: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '10px',
            padding: '1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <Text variant="h4">Filtros aplicados actualmente</Text>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {applied.nombre && <Chip size={Chip.SIZES.SMALL} label={`Nombre: ${applied.nombre}`} />}
            {applied.estado && <Chip size={Chip.SIZES.SMALL} label={`Estado: ${applied.estado}`} />}
            {(applied.fechaCreacion?.start || applied.fechaCreacion?.end) && (
              <Chip
                size={Chip.SIZES.SMALL}
                label={`Fecha: ${applied.fechaCreacion?.start || '…'} → ${applied.fechaCreacion?.end || '…'}`}
              />
            )}
            {applied.categoria && <Chip size={Chip.SIZES.SMALL} label={`Categoría: ${applied.categoria}`} />}
            {!applied.nombre &&
              !applied.estado &&
              !applied.fechaCreacion?.start &&
              !applied.fechaCreacion?.end &&
              !applied.categoria && (
                <Text variant="caption">Sin filtros aplicados</Text>
              )}
          </div>
        </div>
      </div>
    );
  },
};

export const TemaOscuro = {
  render: () => {
    const [applied, setApplied] = useState({
      nombre: '',
      estado: 'pendiente',
      fechaCreacion: { start: '', end: '' },
      categoria: 'cat2',
    });

    return (
      <div style={{ padding: '1rem', minHeight: '72vh', background: '#0b1120', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <JsonSchemaPreview
            schema={filterSchema}
            data={applied}
            dark
            title="Filter — JSON Schema (Tema oscuro)"
            description="Ejemplo del schema pasado a Filter con paleta oscura"
          />
        </div>
        <Filter
          title="Filtros"
          schema={filterSchema}
          values={applied}
          defaultOpen
          showSearch
          searchFieldKey="nombre"
          bgColor="#0f172a"
          barBgColor="#111827"
          barBorderColor="#1e293b"
          textColor="#f1f5f9"
          mutedTextColor="#94a3b8"
          borderColor="#1e293b"
          accentColor="#3b82f6"
          activeChipBgColor="#1e293b"
          activeChipTextColor="#cbd5e1"
          activeChipBorderColor="#334155"
          activeDotColor="#60a5fa"
          inputBgColor="#111827"
          inputBorderColor="#334155"
          inputTextColor="#f8fafc"
          chipBgColor="#111827"
          chipTextColor="#e2e8f0"
          chipBorderColor="#334155"
          onApply={(next) => setApplied(next)}
          onClear={(cleared) => setApplied(cleared)}
        />
      </div>
    );
  },
};

export const Default = {
  args: {
    title: 'Filtros',
    onApply: () => console.log('applied'),
    onClear: () => console.log('cleared'),
    children: (
      <TextField label="Nombre" placeholder="Buscar por nombre" />
    ),
  },
};

export const WithActiveFiltersAndSearch = {
  args: {
    title: 'Filtros avanzados',
    activeFiltersCount: 3,
    searchTerm: 'reporte mensual',
    onApply: () => console.log('applied'),
    onClear: () => console.log('cleared'),
    children: (
      <>
        <TextField label="Nombre" placeholder="Buscar por nombre" />
        <TextField label="Estado" placeholder="Activo, inactivo..." />
      </>
    ),
  },
};

export const WidePanel = {
  args: {
    title: 'Filtros',
    width: '480px',
    onApply: () => console.log('applied'),
    onClear: () => console.log('cleared'),
    children: (
      <TextField label="Fecha desde" type="date" />
    ),
  },
};
