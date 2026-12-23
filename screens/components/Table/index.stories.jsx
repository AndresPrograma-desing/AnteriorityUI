import React, { useEffect, useRef, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import Table from './index';
import { Info, RefreshCw } from 'lucide-react';

export default {
  title: 'Components/Table',
  component: Table,
  argTypes: { variant: { control: 'inline-radio', options: ['A', 'B', 'responsive', 'results'] } },
};

const data = [
  { id: 1, name: 'Firulais', species: 'Perro', status: 'Activo' },
  { id: 2, name: 'Michi', species: 'Gato', status: 'Inactivo' },
  { id: 3, name: 'Piolin', species: 'Ave', status: 'Activo' },
];

// Las columnas aceptan header/accessor (estilo TableA) o label/key (estilo TableB), en cualquier variante.
const columnsA = [
  { header: 'Nombre', accessor: 'name' },
  { header: 'Especie', accessor: 'species' },
  { header: 'Estado', accessor: 'status' },
];

const columnsB = [
  { key: 'name', label: 'Nombre' },
  { key: 'species', label: 'Especie' },
  { key: 'status', label: 'Estado', type: 'badge', badgeType: (row) => (row.status === 'Activo' ? 'success' : 'warning') },
  {
    key: 'actions',
    label: 'Acciones',
    type: 'actions',
    align: 'right',
    actions: [{ label: 'Editar', onClick: (row) => console.log('edit', row) }],
  },
];

export const VarianteA = {
  args: { variant: 'A', columns: columnsA, data, keyExtractor: (row) => row.id },
};

export const VarianteB = {
  args: { variant: 'B', columns: columnsB, data },
};

const responsiveColumns = [
  { key: 'name', label: 'Nombre' },
  { key: 'species', label: 'Especie' },
  { key: 'status', label: 'Estado', type: 'badge', badgeType: (row) => (row.status === 'Activo' ? 'success' : 'warning') },
  { key: 'owner', label: 'Responsable' },
  { key: 'email', label: 'Correo' },
  { key: 'phone', label: 'Teléfono' },
  {
    key: 'actions',
    label: 'Acciones',
    type: 'actions',
    actions: [{ label: 'Editar', onClick: (row) => console.log('edit', row) }],
  },
];

const responsiveData = [
  { id: 1, name: 'Firulais', species: 'Perro', status: 'Activo', owner: 'Ana Torres', email: 'ana@example.com', phone: '+58 412-555-0101' },
  { id: 2, name: 'Michi', species: 'Gato', status: 'Inactivo', owner: 'Luis Pérez', email: 'luis@example.com', phone: '+58 424-555-0102' },
  { id: 3, name: 'Piolín', species: 'Ave', status: 'Activo', owner: 'María Díaz', email: 'maria@example.com', phone: '+58 414-555-0103' },
];

// En escritorio conserva tres columnas principales; el resto aparece por fila al pulsar
// los tres puntos. En un viewport de hasta 640 px deja solo la primera columna visible.
export const VarianteResponsiveConMasOpciones = {
  args: {
    variant: 'responsive',
    columns: responsiveColumns,
    data: responsiveData,
    rowKey: 'id',
  },
};

export const VarianteResponsiveEnCelular = {
  ...VarianteResponsiveConMasOpciones,
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};

const resultsSchema = {
  type: 'array', items: { type: 'object', properties: {
    muestra: { type: 'string', title: 'Muestra analizada' },
    pureza: { type: 'number', title: 'Pureza' },
    ph: { type: 'number', title: 'Nivel de pH' },
    concentracion: { type: 'number', title: 'Concentración' },
    estado: { type: 'string', title: 'Evaluación' },
  } },
};
const resultsUiSchema = {
  muestra: { 'ui:options': { secondaryKey: 'codigo', action: { icon: Info, label: 'Ver muestra', onClick: (row) => console.log('Muestra', row) } } },
  pureza: { 'ui:options': { formatValue: (value) => `${value}%`, cellColor: (row) => row.pureza < 90 ? '#b45309' : '#047857' } },
  ph: { 'ui:options': { formatValue: (value) => Number(value).toFixed(1) } },
  concentracion: { 'ui:options': { formatValue: (value) => `${value} mg/L`, action: { icon: RefreshCw, label: 'Repetir medición', onClick: (row) => console.log('Repetir', row) } } },
  estado: { 'ui:options': { cellBgColor: (row) => row.estado === 'Revisar' ? '#fff7e9' : '#edfaf4', cellColor: (row) => row.estado === 'Revisar' ? '#9a5b12' : '#087551' } },
};

export const ResultadosDesdeSchema = {
  args: {
    variant: 'results', schema: resultsSchema, uiSchema: resultsUiSchema,
    data: [
      { id: 1, muestra: 'Agua de entrada', codigo: 'LAB-042', pureza: 98.6, ph: 7.2, concentracion: 12.4, estado: 'Óptimo' },
      { id: 2, muestra: 'Filtro de carbono', codigo: 'LAB-043', pureza: 87.1, ph: 6.4, concentracion: 24.8, estado: 'Revisar' },
      { id: 3, muestra: 'Agua tratada', codigo: 'LAB-044', pureza: 99.2, ph: 7.0, concentracion: 4.1, estado: 'Óptimo' },
    ],
    summary: { muestra: 'Resumen del lote', pureza: 94.9, ph: 6.9, concentracion: 13.8, estado: '3 muestras' },
  },
};

// Estado de carga de la variante results, con el mismo esquema y colores por defecto.
export const ResultadosCargando = {
  args: {
    variant: 'results', schema: resultsSchema, uiSchema: resultsUiSchema,
    loading: true, skeletonRows: 4,
  },
};

export const ResultadosPersonalizadosCargando = {
  args: {
    variant: 'results', schema: resultsSchema, uiSchema: resultsUiSchema,
    loading: true, skeletonRows: 3,
    surfaceColor: '#f1f7f6', headerColor: '#ffffff', accentColor: '#168474',
    alternateCellBgColor: '#e8f3f0', summaryBgColor: '#d5ece6',
    summaryTextColor: '#14594f',
    resultsScrollBarProps: { autoHide: false },
    resultsSkeletonProps: { height: '22px', radius: '10px', style: { backgroundColor: '#b4d9cf' } },
  },
};

// El encabezado fijo está activo por defecto para que los nombres de columna no desaparezcan
// al recorrer tablas largas. Se puede desactivar explícitamente con stickyHeader={false}.
export const EncabezadoSiempreVisible = {
  args: {
    variant: 'results',
    schema: resultsSchema,
    uiSchema: resultsUiSchema,
    maxHeight: 360,
    data: Array.from({ length: 12 }, (_, index) => ({
      id: index + 1,
      muestra: `Muestra ${String(index + 1).padStart(2, '0')}`,
      codigo: `LAB-${String(index + 42).padStart(3, '0')}`,
      pureza: 88 + (index % 10),
      ph: 6.4 + ((index % 7) * 0.1),
      concentracion: 4.1 + (index * 1.7),
      estado: index % 4 === 0 ? 'Revisar' : 'Óptimo',
    })),
    summary: { muestra: 'Total', pureza: 93.5, ph: 6.8, concentracion: 161.4, estado: '12 muestras' },
  },
};

// Mismas funciones en ambas variantes: filas expandibles y badges también en la A.
export const VarianteAConExpandibleYBadges = {
  args: {
    variant: 'A',
    columns: columnsB.filter((c) => c.type !== 'actions'),
    data,
    expandable: { expandedRowRender: (row) => <div>Detalle de {row.name}</div> },
  },
};

export const ConFiltroYClick = {
  render: (args) => {
    const [filtro, setFiltro] = useState('');
    const rows = filtro ? data.filter((r) => r.status === filtro) : data;
    return (
      <Table
        {...args}
        columns={[
          { header: 'Nombre', accessor: 'name' },
          {
            header: 'Estado',
            accessor: 'status',
            filter: {
              value: filtro,
              onChange: setFiltro,
              options: [
                { value: '', label: 'Todos' },
                { value: 'Activo', label: 'Activos' },
                { value: 'Inactivo', label: 'Inactivos' },
              ],
            },
          },
        ]}
        data={rows}
        keyExtractor={(row) => row.id}
        onRowClick={(row) => console.log('click', row)}
      />
    );
  },
  args: { variant: 'B' },
};

export const Cargando = { args: { variant: 'A', columns: columnsA, loading: true } };
export const ErrorConLoadingPersonalizado = {
  args: {
    variant: 'B',
    columns: columnsB,
    error: 'No se pudo cargar la tabla',
    errorLoadingProps: { variant: 'dna-helix', color: '#b91c1c', text: 'Reintentando conexión...' },
  },
};
export const Vacia = { args: { variant: 'B', columns: columnsA, data: [] } };

// Tabla dinámica: las columnas salen de un JSON Schema (+ uiSchema opcional). El `type` se deduce
// del schema (boolean → switch, format date → date, format uri → link, number → número alineado)
// y se puede forzar con 'ui:widget'. Los handlers y demás props de columna van en 'ui:options'.
const personasSchema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      nombre: { type: 'string', title: 'Nombre' },
      apellido: { type: 'string', title: 'Apellido' },
      sitio: { type: 'string', format: 'uri', title: 'Sitio web' },
      nacimiento: { type: 'string', format: 'date', title: 'Nacimiento' },
      puntos: { type: 'integer', title: 'Puntos' },
      plan: { type: 'string', title: 'Plan', enum: ['free', 'pro'], enumNames: ['Gratis', 'Pro'] },
      activo: { type: 'boolean', title: 'Activo' },
      verificado: { type: 'boolean', title: 'Verificado' },
      ver: { type: 'string', title: 'Acciones' },
    },
  },
};

export const TablaDinamicaDesdeSchema = {
  render: (args) => {
    const [rows, setRows] = useState([
      { id: 1, nombre: 'Ana Gómez', sitio: 'https://ana.dev', nacimiento: '1994-03-12', puntos: 1250, plan: 'pro', activo: true, verificado: true },
      { id: 2, nombre: 'Luis Pérez', sitio: 'https://luis.io', nacimiento: '1988-11-02', puntos: 430, plan: 'free', activo: false, verificado: false },
    ]);
    const setField = (key) => (row, next) =>
      setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [key]: next } : r)));

    const uiSchema = {
      nombre: { 'ui:widget': 'input', 'ui:options': { onChange: setField('nombre') } },
      puntos: { 'ui:widget': 'input', 'ui:options': { onChange: setField('puntos'), width: '120px' } },
      plan: { 'ui:widget': 'select', 'ui:options': { onChange: setField('plan') } },
      activo: { 'ui:options': { onChange: setField('activo'), align: 'center' } },
      verificado: { 'ui:widget': 'checkbox', 'ui:options': { onChange: setField('verificado'), align: 'center' } },
      ver: {
        'ui:widget': 'button',
        'ui:options': { label: 'Ver ficha', onClick: (row) => alert(`Ficha de ${row.nombre}`), align: 'right' },
      },
    };

    return <Table {...args} schema={personasSchema} uiSchema={uiSchema} data={rows} keyExtractor={(r) => r.id} />;
  },
  args: { variant: 'B' },
};

// Lo mismo con columnas explícitas (sin schema): cada `type` con sus props.
export const ColumnasConTiposDeCampo = {
  args: {
    variant: 'A',
    keyExtractor: (r) => r.id,
    data: [{ id: 1, titulo: 'Informe Q3', url: 'https://example.com', fecha: '2026-10-30T14:30:00', publicado: true, aprobado: false }],
    columns: [
      { key: 'titulo', label: 'Título' },
      { key: 'url', label: 'Enlace', type: 'link', text: 'Abrir' },
      { key: 'fecha', label: 'Fecha', type: 'date', format: 'datetime' },
      { key: 'publicado', label: 'Publicado', type: 'switch', onChange: (row, next) => console.log('publicado', row.id, next) },
      { key: 'aprobado', label: 'Aprobado', type: 'checkbox', onChange: (row, next) => console.log('aprobado', row.id, next) },
      { key: 'x', type: 'button', label: 'Editar', onClick: (row) => console.log('editar', row) },
    ],
  },
};

// Variante B completa desde schema: badge, columna de acciones (varias) y filas expandibles.
// `expandable` es una prop de la tabla (no de una columna), así que va aparte del schema.
const mascotasSchema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      nombre: { type: 'string', title: 'Nombre' },
      especie: { type: 'string', title: 'Especie' },
      estado: { type: 'string', title: 'Estado', enum: ['activo', 'inactivo'], enumNames: ['Activo', 'Inactivo'] },
      ingreso: { type: 'string', format: 'date', title: 'Ingreso' },
      acciones: { type: 'string', title: 'Acciones' },
    },
  },
};

const mascotasUiSchema = {
  estado: { 'ui:widget': 'badge', 'ui:options': { badgeType: (row) => (row.estado === 'activo' ? 'success' : 'warning') } },
  acciones: {
    'ui:widget': 'actions',
    'ui:options': {
      align: 'right',
      actions: [
        { label: 'Editar', onClick: (row) => console.log('editar', row) },
        { label: 'Eliminar', onClick: (row) => console.log('eliminar', row), disabled: (row) => row.estado === 'activo' },
      ],
    },
  },
};

export const VarianteBDesdeSchema = {
  args: {
    variant: 'B',
    schema: mascotasSchema,
    uiSchema: mascotasUiSchema,
    keyExtractor: (r) => r.id,
    data: [
      { id: 1, nombre: 'Firulais', especie: 'Perro', estado: 'activo', ingreso: '2025-01-15' },
      { id: 2, nombre: 'Michi', especie: 'Gato', estado: 'inactivo', ingreso: '2025-06-03' },
    ],
    expandable: { expandedRowRender: (row) => <div>Historial clínico de {row.nombre}</div> },
  },
};

const filterableRows = [
  { id: 'ORD-101', cliente: 'María López', categoria: 'Software', prioridad: 'Alta', estado: 'Completado' },
  { id: 'ORD-102', cliente: 'Carlos Méndez', categoria: 'Hardware', prioridad: 'Media', estado: 'En revisión' },
  { id: 'ORD-103', cliente: 'Sofía Castro', categoria: 'Soporte', prioridad: 'Baja', estado: 'Pendiente' },
  { id: 'ORD-104', cliente: 'Diego Morales', categoria: 'Software', prioridad: 'Alta', estado: 'Pendiente' },
  { id: 'ORD-105', cliente: 'Lucía Herrera', categoria: 'Consultoría', prioridad: 'Media', estado: 'Completado' },
];

// Demuestra los 3 modos de selección del MenuPopover de filtro + contador en el ícono + chips arriba:
// - Categoría: múltiple selección con Checks (buscador desactivado por defecto)
// - Prioridad: selección única con Checks e ícono personalizado (`icon: SlidersHorizontal`)
// - Estado: lista limpia sin Checks (`selectionMode: 'none'`)
// El popover permanece abierto al elegir opciones y se cierra al hacer click afuera.
export const FiltrosConPopoverYChips = {
  render: (args) => {
    const [categorias, setCategorias] = useState(['Software', 'Soporte']);
    const [prioridad, setPrioridad] = useState('Alta');
    const [estado, setEstado] = useState('');

    const filtered = filterableRows.filter((row) => {
      if (categorias.length > 0 && !categorias.includes(row.categoria)) return false;
      if (prioridad && row.prioridad !== prioridad) return false;
      if (estado && row.estado !== estado) return false;
      return true;
    });

    return (
      <Table
        {...args}
        variant="A"
        data={filtered}
        filterActiveColor="#2563eb"
        columns={[
          { header: 'Código', accessor: 'id' },
          { header: 'Cliente', accessor: 'cliente' },
          {
            header: 'Categoría',
            accessor: 'categoria',
            filter: {
              selectionMode: 'multiple',
              value: categorias,
              onChange: setCategorias,
              options: [
                { value: 'Software', label: 'Software' },
                { value: 'Hardware', label: 'Hardware' },
                { value: 'Soporte', label: 'Soporte' },
                { value: 'Consultoría', label: 'Consultoría' },
              ],
            },
          },
          {
            header: 'Prioridad',
            accessor: 'prioridad',
            filter: {
              selectionMode: 'single',
              icon: SlidersHorizontal,
              value: prioridad,
              onChange: setPrioridad,
              options: [
                { value: 'Alta', label: 'Alta' },
                { value: 'Media', label: 'Media' },
                { value: 'Baja', label: 'Baja' },
              ],
            },
          },
          {
            header: 'Estado',
            accessor: 'estado',
            type: 'badge',
            badgeType: (row) =>
              row.estado === 'Completado' ? 'success' : row.estado === 'En revisión' ? 'warning' : 'danger',
            filter: {
              selectionMode: 'none',
              value: estado,
              onChange: setEstado,
              options: [
                { value: 'Completado', label: 'Completado' },
                { value: 'En revisión', label: 'En revisión' },
                { value: 'Pendiente', label: 'Pendiente' },
              ],
            },
          },
        ]}
      />
    );
  },
  args: {
    showFilterChipIcon: true,
    filterChipSize: 'small',
    filterChipVariant: 'outlined',
  },
};

// Personalización completa de colores del MenuPopover de filtro, contador, Search (opt-in con
// `searchable: true` y botón X para limpiar), checks y chips en tema oscuro.
export const FiltrosPopoverTemaOscuro = {
  render: (args) => {
    const [categorias, setCategorias] = useState(['Software', 'Soporte']);
    const [estado, setEstado] = useState('Pendiente');

    const filtered = filterableRows.filter((row) => {
      if (categorias.length > 0 && !categorias.includes(row.categoria)) return false;
      if (estado && row.estado !== estado) return false;
      return true;
    });

    return (
      <div style={{ padding: '1rem', background: '#020617', borderRadius: 12 }}>
        <Table
          {...args}
          variant="A"
          data={filtered}
          surfaceColor="#0f172a"
          headerColor="#1e293b"
          headingColor="#cbd5e1"
          textColor="#f8fafc"
          mutedTextColor="#94a3b8"
          borderColor="#334155"
          rowBorderColor="#1e293b"
          hoverColor="#1e293b"
          filterIconColor="#94a3b8"
          filterActiveColor="#38bdf8"
          filterCountTextColor="#0f172a"
          filterPopoverBgColor="#0f172a"
          filterPopoverBorderColor="#334155"
          filterPopoverTextColor="#f8fafc"
          filterPopoverMutedColor="#94a3b8"
          filterPopoverFooterBgColor="#1e293b"
          filterPopoverFooterBorderColor="#334155"
          filterOptionHoverBgColor="#1e293b"
          filterOptionSelectedBgColor="rgba(56, 189, 248, 0.16)"
          filterOptionSelectedTextColor="#38bdf8"
          filterCheckBgColor="#38bdf8"
          filterSelectAllColor="#38bdf8"
          filterClearColumnColor="#94a3b8"
          filterChipBgColor="#1e293b"
          filterChipTextColor="#38bdf8"
          filterChipBorderColor="#0284c7"
          clearFiltersColor="#38bdf8"
          columns={[
            { header: 'Código', accessor: 'id' },
            { header: 'Cliente', accessor: 'cliente' },
            {
              header: 'Categoría',
              accessor: 'categoria',
              filter: {
                selectionMode: 'multiple',
                searchable: true,
                value: categorias,
                onChange: setCategorias,
                options: [
                  { value: 'Software', label: 'Software' },
                  { value: 'Hardware', label: 'Hardware' },
                  { value: 'Soporte', label: 'Soporte' },
                  { value: 'Consultoría', label: 'Consultoría' },
                ],
              },
            },
            {
              header: 'Estado',
              accessor: 'estado',
              filter: {
                selectionMode: 'none',
                value: estado,
                onChange: setEstado,
                options: [
                  { value: 'Completado', label: 'Completado' },
                  { value: 'En revisión', label: 'En revisión' },
                  { value: 'Pendiente', label: 'Pendiente' },
                ],
              },
            },
          ]}
        />
      </div>
    );
  },
  args: {
    showFilterChipIcon: true,
    filterChipSize: 'small',
    filterChipVariant: 'outlined',
  },
};

const asyncFilterDataset = [
  {
    id: 'ORD-101',
    cliente: 'Ana Gómez',
    detalle: 'Renovación anual',
    categoria: 'Software',
    estado: 'Completado',
  },
  {
    id: 'ORD-102',
    cliente: 'Corporación Internacional de Logística y Transporte S.A.',
    detalle: 'Implementación completa de infraestructura redundante y monitoreo 24/7',
    categoria: 'Infraestructura',
    estado: 'En revisión',
  },
  {
    id: 'ORD-103',
    cliente: 'Luis Pérez',
    detalle: 'Soporte puntual',
    categoria: 'Soporte',
    estado: 'Pendiente',
  },
  {
    id: 'ORD-104',
    cliente: 'Consultora Financiera del Atlántico Sur',
    detalle: 'Auditoría de seguridad, migración de bases de datos y capacitación técnica',
    categoria: 'Infraestructura',
    estado: 'Completado',
  },
];

// Simula filtrado contra servidor con retraso de carga (`loading={true}`), filas con
// contenidos de distinto ancho y una opción sin resultados: los títulos de columna
// permanecen visibles y estables durante la carga, y los cambios de ancho se animan con transición.
export const FiltrosConCargaYTransicion = {
  render: (args) => {
    const [categoria, setCategoria] = useState('');
    const [estado, setEstado] = useState('');
    const [loading, setLoading] = useState(false);
    const [rows, setRows] = useState(asyncFilterDataset);
    const timerRef = useRef(null);

    const runAsyncFilter = (nextCat, nextEst) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setLoading(true);
      timerRef.current = setTimeout(() => {
        const nextRows = asyncFilterDataset.filter((row) => {
          if (nextCat && row.categoria !== nextCat) return false;
          if (nextEst && row.estado !== nextEst) return false;
          return true;
        });
        setRows(nextRows);
        setLoading(false);
      }, 650);
    };

    useEffect(() => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    }, []);

    return (
      <Table
        {...args}
        loading={loading}
        skeletonRows={4}
        data={rows}
        filterActiveColor="#2563eb"
        columns={[
          { header: 'Código', accessor: 'id' },
          { header: 'Cliente', accessor: 'cliente' },
          { header: 'Detalle del servicio', accessor: 'detalle' },
          {
            header: 'Categoría',
            accessor: 'categoria',
            filter: {
              selectionMode: 'single',
              value: categoria,
              onChange: (next) => {
                setCategoria(next);
                runAsyncFilter(next, estado);
              },
              options: [
                { value: 'Software', label: 'Software (corto)' },
                { value: 'Infraestructura', label: 'Infraestructura (ancho)' },
                { value: 'Soporte', label: 'Soporte (corto)' },
                { value: 'SinDatos', label: 'Sin resultados' },
              ],
            },
          },
          {
            header: 'Estado',
            accessor: 'estado',
            type: 'badge',
            badgeType: (row) =>
              row.estado === 'Completado' ? 'success' : row.estado === 'En revisión' ? 'warning' : 'danger',
            filter: {
              selectionMode: 'single',
              value: estado,
              onChange: (next) => {
                setEstado(next);
                runAsyncFilter(categoria, next);
              },
              options: [
                { value: 'Completado', label: 'Completado' },
                { value: 'En revisión', label: 'En revisión' },
                { value: 'Pendiente', label: 'Pendiente' },
              ],
            },
          },
        ]}
      />
    );
  },
  args: { variant: 'B' },
};
