import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  Archive,
  Bell,
  Bookmark,
  BookmarkX,
  Clock,
  Filter as FilterIcon,
  FolderInput,
  Forward,
  Inbox as InboxIcon,
  Info,
  Mail,
  MailOpen,
  RefreshCw,
  Settings,
  Share2,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  VolumeX,
} from 'lucide-react';
import Table from './index';
import SegmentedControl from '../SegmentedControl/index';
import Text from '../Text/index';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/Table',
  component: Table,
  argTypes: {
    variant: {
      control: 'inline-radio',
      options: ['A', 'B', 'responsive', 'results', 'inbox', 'mail'],
    },
  },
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

const INITIAL_INBOX_ROWS = [
  {
    id: 'conv-101',
    sender: 'NubePulse',
    subject: 'Nuevo comentario en tu tablero de diseño',
    snippet: 'Camila dejó una sugerencia sobre los estados hover de la barra superior...',
    timestamp: '14:18',
    unread: true,
    starred: true,
    important: false,
    attachments: 2,
    tags: [{ label: 'Diseño', accentColor: '#2563eb', bgColor: '#eff6ff', textColor: '#1d4ed8', borderColor: '#bfdbfe' }],
  },
  {
    id: 'conv-102',
    sender: 'Foro Frontend Latam',
    subject: 'Buenas prácticas para tablas densas con selección masiva',
    snippet: 'Resumen semanal con 12 aportes sobre accesibilidad, teclado y scroll personalizado...',
    timestamp: '13:45',
    unread: true,
    starred: false,
    important: false,
    attachments: 0,
    tags: [{ label: 'Comunidad', accentColor: '#9333ea', bgColor: '#faf5ff', textColor: '#7e22ce', borderColor: '#e9d5ff' }],
  },
  {
    id: 'conv-103',
    sender: 'MétricaCloud',
    subject: 'Reporte diario de latencia y disponibilidad',
    snippet: 'Todos los nodos respondieron debajo de 120 ms durante las últimas 24 horas...',
    timestamp: '11:50',
    unread: true,
    starred: false,
    important: false,
    attachments: 1,
    tags: [{ label: 'Infraestructura', accentColor: '#0369a1', bgColor: '#f0f9ff', textColor: '#0369a1', borderColor: '#bae6fd' }],
  },
  {
    id: 'conv-104',
    sender: 'Lucía Fernández',
    subject: 'Revisión del sprint 18 y pendientes de UI',
    snippet: 'Te comparto el listado actualizado de componentes para validar antes del viernes...',
    timestamp: '09:30',
    unread: true,
    starred: false,
    important: false,
    attachments: 0,
    tags: [{ label: 'Sprint 18', accentColor: '#4f46e5', bgColor: '#eef2ff', textColor: '#4338ca', borderColor: '#c7d2fe' }],
  },
  {
    id: 'conv-105',
    sender: 'AulaDev',
    subject: 'Completaste el módulo de patrones declarativos',
    snippet: 'Sumaste 8 sesiones consecutivas. Tu próximo desafío ya está disponible...',
    timestamp: '08:12',
    unread: true,
    starred: false,
    important: false,
    attachments: 0,
    tags: [{ label: 'Cursos', accentColor: '#15803d', bgColor: '#f0fdf4', textColor: '#15803d', borderColor: '#bbf7d0' }],
  },
  {
    id: 'conv-106',
    sender: 'Seguridad Interna',
    threadCount: '[5]',
    subject: 'Resumen de inicios de sesión recientes en tu espacio',
    snippet: 'Se registró un nuevo dispositivo en el entorno de pruebas corporativo...',
    timestamp: '14 abr',
    unread: false,
    starred: false,
    important: false,
    attachments: 0,
    tags: [{ label: 'Seguridad', accentColor: '#dc2626', bgColor: '#fef2f2', textColor: '#b91c1c', borderColor: '#fecaca' }],
  },
  {
    id: 'conv-107',
    sender: 'Mesa de Operaciones',
    subject: 'Solicitud aprobada (expediente #4821)',
    snippet: 'LOGÍSTICA SUR — El legajo técnico quedó aprobado sin observaciones pendientes.',
    timestamp: '14 abr',
    unread: false,
    starred: false,
    important: true,
    attachments: 4,
    tags: [
      { label: 'Aprobado', accentColor: '#15803d', bgColor: '#f0fdf4', textColor: '#15803d', borderColor: '#bbf7d0' },
      { label: 'Operaciones', accentColor: '#475569', bgColor: '#f1f5f9', textColor: '#334155', borderColor: '#e2e8f0' },
    ],
  },
  {
    id: 'conv-108',
    sender: 'Mesa de Operaciones',
    threadCount: '[3]',
    subject: 'Documentación reenviada (expediente #4821)',
    snippet: 'LOGÍSTICA SUR — Recibimos la versión corregida para control de calidad.',
    timestamp: '13 abr',
    unread: false,
    starred: false,
    important: true,
    attachments: 1,
    tags: [{ label: 'Revisión', accentColor: '#b45309', bgColor: '#fffbeb', textColor: '#b45309', borderColor: '#fde68a' }],
  },
  {
    id: 'conv-109',
    sender: 'Mesa de Operaciones',
    threadCount: '[2]',
    subject: 'Revisión parcial completada (expediente #4821)',
    snippet: 'LOGÍSTICA SUR — Falta adjuntar el anexo de horarios antes de la aprobación final.',
    timestamp: '12 abr',
    unread: false,
    starred: false,
    important: true,
    attachments: 0,
    tags: [{ label: 'En revisión', accentColor: '#b45309', bgColor: '#fffbeb', textColor: '#b45309', borderColor: '#fde68a' }],
  },
  {
    id: 'conv-110',
    sender: 'Vértice Hosting',
    subject: 'Comprobante mensual disponible para descarga',
    snippet: 'El comprobante #VH-2026-0419 ya se encuentra emitido en tu panel de cuenta.',
    timestamp: '11 abr',
    unread: false,
    starred: false,
    important: true,
    attachments: 1,
    tags: [{ label: 'Facturación', accentColor: '#0369a1', bgColor: '#f0f9ff', textColor: '#0369a1', borderColor: '#bae6fd' }],
  },
];

const INBOX_TABS = [
  { id: 'primary', label: 'Principal', icon: InboxIcon },
  { id: 'labels', label: 'Etiquetas', icon: Tag },
  { id: 'notifications', label: 'Notificaciones', icon: Bell, badge: '18 nuevas' },
];

const buildInboxBulkActions = (onLog) => [
  { id: 'archive', label: 'Archivar', icon: Archive, onClick: (ids) => onLog(`Archivar (${ids.length})`) },
  { id: 'spam', label: 'Spam', icon: AlertOctagon, onClick: (ids) => onLog(`Marcar como spam (${ids.length})`) },
  { id: 'delete', label: 'Eliminar', icon: Trash2, variant: 'danger', onClick: (ids) => onLog(`Eliminar (${ids.length})`) },
  { id: 'mark-read', label: 'Marcar leído', icon: MailOpen, onClick: (ids) => onLog(`Marcar leído (${ids.length})`) },
  { id: 'move', label: 'Mover a', icon: FolderInput, onClick: (ids) => onLog(`Mover a (${ids.length})`) },
  { id: 'label', label: 'Etiquetar', icon: Tag, onClick: (ids) => onLog(`Etiquetar (${ids.length})`) },
  // Menú contextual de overflow (⋮)
  { id: 'mark-unread', label: 'Marcar como no leída', icon: Mail, placement: 'overflow', onClick: (ids) => onLog(`Marcar como no leída (${ids.length})`) },
  { id: 'snooze', label: 'Posponer', icon: Clock, placement: 'overflow', onClick: (ids) => onLog(`Posponer (${ids.length})`) },
  { id: 'label-as', label: 'Etiquetar como', icon: Tag, placement: 'overflow', hasSubmenu: true, dividerBefore: true, onClick: (ids) => onLog(`Etiquetar como (${ids.length})`) },
  { id: 'star-all', label: 'Destacar con estrella', icon: Star, placement: 'overflow', onClick: (ids) => onLog(`Destacar con estrella (${ids.length})`) },
  { id: 'mark-important', label: 'Marcar como importante', icon: Bookmark, placement: 'overflow', onClick: (ids) => onLog(`Marcar como importante (${ids.length})`) },
  { id: 'mark-not-important', label: 'Marcar como no importante', icon: BookmarkX, placement: 'overflow', onClick: (ids) => onLog(`Marcar como no importante (${ids.length})`) },
  { id: 'forward-attachment', label: 'Reenviar como adjunto', icon: Forward, placement: 'overflow', onClick: (ids) => onLog(`Reenviar adjunto (${ids.length})`) },
  { id: 'filter-like', label: 'Filtrar mensajes similares', icon: FilterIcon, placement: 'overflow', onClick: (ids) => onLog(`Filtrar similares (${ids.length})`) },
  { id: 'mute', label: 'Silenciar hilo', icon: VolumeX, placement: 'overflow', onClick: (ids) => onLog(`Silenciar (${ids.length})`) },
  { id: 'share', label: 'Compartir diagnóstico', icon: Share2, placement: 'overflow', onClick: (ids) => onLog(`Compartir (${ids.length})`) },
  { id: 'advanced-toolbar', label: 'Preferencias de barra', icon: Settings, placement: 'overflow', dividerBefore: true, onClick: () => onLog('Preferencias abiertas') },
];

export const Inbox = {
  render: () => {
    const [rows, setRows] = useState(INITIAL_INBOX_ROWS);
    const [selectedIds, setSelectedIds] = useState(() => INITIAL_INBOX_ROWS.map((r) => r.id));
    const [activeTabId, setActiveTabId] = useState('primary');
    const [page, setPage] = useState(1);
    const [senderFilter, setSenderFilter] = useState([]);
    const [readFilter, setReadFilter] = useState('');
    const [tagFilter, setTagFilter] = useState([]);
    const [attachmentsFilter, setAttachmentsFilter] = useState('');
    const [selectedAllConversations, setSelectedAllConversations] = useState(false);
    const [lastEvent, setLastEvent] = useState('Hacé clic derecho sobre cualquier fila (o en ⋮), filtrá columnas o usá la toolbar.');

    const uniqueSenders = Array.from(new Set(rows.map((r) => r.sender)));
    const uniqueTags = Array.from(
      new Set(
        rows.flatMap((r) =>
          (r.tags || []).map((t) => (typeof t === 'string' ? t : t.label))
        )
      )
    );

    const filteredRows = rows.filter((row) => {
      if (senderFilter.length > 0 && !senderFilter.includes(row.sender)) return false;
      if (readFilter === 'unread' && !row.unread) return false;
      if (readFilter === 'read' && row.unread) return false;
      if (tagFilter.length > 0) {
        const rowTagLabels = (row.tags || []).map((t) => (typeof t === 'string' ? t : t.label));
        if (!tagFilter.some((t) => rowTagLabels.includes(t))) return false;
      }
      if (attachmentsFilter === 'with' && !(row.attachments > 0)) return false;
      if (attachmentsFilter === 'without' && row.attachments > 0) return false;
      return true;
    });

    const allPageSelected =
      filteredRows.length > 0 &&
      filteredRows.every((r) => selectedIds.includes(r.id));

    const handleSelectionChange = (nextIds) => {
      setSelectedIds(nextIds);
      setSelectedAllConversations(false);
    };

    const bulkActions = buildInboxBulkActions((msg) => {
      if (msg.startsWith('Marcar leído')) {
        setRows((prev) => prev.map((r) => (selectedIds.includes(r.id) ? { ...r, unread: false } : r)));
      } else if (msg.startsWith('Marcar como no leída')) {
        setRows((prev) => prev.map((r) => (selectedIds.includes(r.id) ? { ...r, unread: true } : r)));
      } else if (msg.startsWith('Eliminar')) {
        setRows((prev) => prev.filter((r) => !selectedIds.includes(r.id)));
        setSelectedIds([]);
      }
      setLastEvent(msg);
    });

    const buildRowContextMenu = (row) => [
      {
        id: 'toggle-unread',
        label: row.unread ? 'Marcar como leída' : 'Marcar como no leída',
        icon: row.unread ? MailOpen : Mail,
        onClick: (r) => {
          setRows((prev) => prev.map((it) => (it.id === r.id ? { ...it, unread: !it.unread } : it)));
          setLastEvent(`${r.unread ? 'Marcada leída' : 'Marcada no leída'}: ${r.sender}`);
        },
      },
      {
        id: 'snooze-row',
        label: 'Posponer',
        icon: Clock,
        onClick: (r) => setLastEvent(`Pospuesta: ${r.subject}`),
      },
      {
        id: 'tag-row',
        label: 'Etiquetar como',
        icon: Tag,
        hasSubmenu: true,
        onClick: (r) => setLastEvent(`Etiquetar: ${r.subject}`),
      },
      {
        id: 'star-row',
        label: row.starred ? 'Quitar estrella' : 'Destacar con estrella',
        icon: Star,
        onClick: (r) => {
          setRows((prev) => prev.map((it) => (it.id === r.id ? { ...it, starred: !it.starred } : it)));
          setLastEvent(`${r.starred ? 'Quitada estrella' : 'Destacada'}: ${r.sender}`);
        },
      },
      {
        id: 'move-row',
        label: 'Mover a carpeta',
        icon: FolderInput,
        hasSubmenu: true,
        onClick: (r) => setLastEvent(`Mover a carpeta: ${r.subject}`),
      },
      {
        id: 'delete-row',
        label: 'Eliminar',
        icon: Trash2,
        variant: 'danger',
        dividerBefore: true,
        onClick: (r) => {
          setRows((prev) => prev.filter((it) => it.id !== r.id));
          setSelectedIds((prev) => prev.filter((id) => id !== r.id));
          setLastEvent(`Eliminada: ${r.subject}`);
        },
      },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: 12 }}>
        <Table
          variant="inbox"
          rows={filteredRows}
          selectedIds={selectedIds}
          onSelectionChange={handleSelectionChange}
          inboxTabs={INBOX_TABS}
          activeTabId={activeTabId}
          onTabChange={(id) => {
            setActiveTabId(id);
            setLastEvent(`Pestaña activa: ${id}`);
          }}
          bulkActions={bulkActions}
          rowContextMenu={buildRowContextMenu}
          filterActiveColor="#2563eb"
          inboxColumnFilters={{
            sender: {
              selectionMode: 'multiple',
              searchable: true,
              value: senderFilter,
              onChange: setSenderFilter,
              options: uniqueSenders.map((s) => ({ value: s, label: s })),
            },
            subject: {
              selectionMode: 'single',
              value: readFilter,
              onChange: setReadFilter,
              options: [
                { value: 'unread', label: 'Solo no leídas' },
                { value: 'read', label: 'Solo leídas' },
              ],
            },
            tags: {
              selectionMode: 'multiple',
              value: tagFilter,
              onChange: setTagFilter,
              options: uniqueTags.map((t) => ({ value: t, label: t })),
            },
            attachments: {
              selectionMode: 'single',
              value: attachmentsFilter,
              onChange: setAttachmentsFilter,
              options: [
                { value: 'with', label: 'Con adjuntos' },
                { value: 'without', label: 'Sin adjuntos' },
              ],
            },
          }}
          selectionBanner={{
            visible: allPageSelected,
            text: selectedAllConversations
              ? 'Las 420 conversaciones de esta bandeja están seleccionadas.'
              : `Todas las ${filteredRows.length} conversaciones de esta página están seleccionadas.`,
            actionLabel: selectedAllConversations
              ? 'Limpiar selección'
              : 'Seleccionar las 420 conversaciones en Principal',
            onAction: () => {
              if (selectedAllConversations) {
                setSelectedIds([]);
                setSelectedAllConversations(false);
              } else {
                setSelectedAllConversations(true);
                setLastEvent('Todas las 420 conversaciones seleccionadas');
              }
            },
            onDismiss: () => setSelectedAllConversations(false),
          }}
          pagination={{
            label: `${(page - 1) * 25 + 1}–${page * 25} de 420`,
            hasPrev: page > 1,
            hasNext: page < 17,
            onPrev: () => setPage((p) => Math.max(1, p - 1)),
            onNext: () => setPage((p) => p + 1),
          }}
          inboxFooter={`Mostrando 1–${filteredRows.length} de 420 conversaciones • Última sincronización hace 2 minutos`}
          onRowClick={(row) => {
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, unread: false } : r)));
            setLastEvent(`Abierta conversación: ${row.sender} — ${row.subject}`);
          }}
          onStarToggle={(row, nextStarred) => {
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, starred: nextStarred } : r)));
            setLastEvent(`${nextStarred ? 'Destacada' : 'Sin estrella'}: ${row.sender}`);
          }}
          onImportantToggle={(row, nextImportant) => {
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, important: nextImportant } : r)));
            setLastEvent(`${nextImportant ? 'Marcada importante' : 'Quitada importancia'}: ${row.sender}`);
          }}
        />
        <Text variant="caption">{lastEvent}</Text>
      </div>
    );
  },
};
export const InboxDark = {
  render: () => {
    const [rows, setRows] = useState(INITIAL_INBOX_ROWS.slice(0, 7));
    const [selectedIds, setSelectedIds] = useState(['conv-101', 'conv-102']);
    const [activeTabId, setActiveTabId] = useState('primary');

    return (
      <div style={{ backgroundColor: '#0b1120', padding: '1.25rem', borderRadius: 12 }}>
        <Table
          variant="inbox"
          theme="dark"
          rows={rows}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          inboxTabs={INBOX_TABS}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          bulkActions={buildInboxBulkActions(() => {})}
          selectionBanner={{
            visible: selectedIds.length === rows.length,
            text: `Todas las ${rows.length} conversaciones de esta página están seleccionadas.`,
            actionLabel: 'Seleccionar todas las conversaciones',
          }}
          pagination={{
            label: '1–7 de 420',
            hasPrev: false,
            hasNext: true,
          }}
          onStarToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, starred: next } : r)))
          }
          onImportantToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, important: next } : r)))
          }
        />
      </div>
    );
  },
};

const INBOX_UI_CONFIG = {
  theme: 'light',
  inboxTabs: [
    { id: 'primary', label: 'Principal', icon: 'Inbox' },
    { id: 'labels', label: 'Etiquetas', icon: 'Tag' },
    { id: 'notifications', label: 'Notificaciones', icon: 'Bell', badge: '9 nuevas' },
  ],
  bulkActions: [
    { id: 'archive', label: 'Archivar', icon: 'Archive' },
    { id: 'delete', label: 'Eliminar', icon: 'Trash2', variant: 'danger' },
    { id: 'mark-read', label: 'Marcar leído', icon: 'MailOpen' },
    { id: 'snooze', label: 'Posponer', icon: 'Clock', placement: 'overflow' },
    { id: 'mute', label: 'Silenciar hilo', icon: 'VolumeX', placement: 'overflow' },
  ],
  colors: {
    accentColor: '#2563eb',
  },
};

export const InboxUiConfigJson = {
  render: () => {
    const [selectedIds, setSelectedIds] = useState(['conv-101']);
    const [lastAction, setLastAction] = useState('Probá seleccionar filas y ejecutar una acción declarada por JSON.');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <JsonSchemaPreview
          schema={{ variant: 'inbox', uiConfig: INBOX_UI_CONFIG }}
          data={{ selectedIds }}
          title="Table (variant='inbox') — Configuración declarativa uiConfig"
          description="Tabs, acciones de toolbar, menú overflow y colores definidos por JSON"
        />
        <Table
          variant="inbox"
          uiConfig={INBOX_UI_CONFIG}
          rows={INITIAL_INBOX_ROWS.slice(0, 6)}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          pagination={{ label: '1–6 de 48', hasPrev: false, hasNext: true }}
          onAction={(actionId, ctx) =>
            setLastAction(`onAction("${actionId}") sobre ${ctx.selectedIds.length} fila(s)`)
          }
        />
        <Text variant="caption">{lastAction}</Text>
      </div>
    );
  },
};

export const InboxPersonalizadoIconosYTooltips = {
  render: () => {
    const [rows, setRows] = useState(INITIAL_INBOX_ROWS.slice(0, 6));
    const [selectedIds, setSelectedIds] = useState(['conv-101']);
    const [activeTabId, setActiveTabId] = useState('primary');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <Table
          variant="inbox"
          rows={rows}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          inboxTabs={INBOX_TABS}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          bulkActions={buildInboxBulkActions(() => {}).map((a) => ({
            ...a,
            tooltip: a.placement === 'overflow' ? undefined : `Acción rápida: ${a.label}`,
          }))}
          starIcon="Heart"
          starActiveIcon="Heart"
          starColor="#e11d48"
          starTooltip="Guardar en favoritos"
          starActiveTooltip="Quitar de favoritos"
          importantIcon="Flag"
          importantActiveIcon="Flag"
          importantColor="#d97706"
          importantTooltip="Marcar prioridad alta"
          importantActiveTooltip="Quitar prioridad alta"
          tooltipPosition="top"
          inboxTooltips={{
            selectAll: 'Marcar todos los hilos visibles',
            moreActions: 'Ver más opciones de bandeja',
          }}
          pagination={{ label: '1–6 de 90', hasPrev: false, hasNext: true }}
          onStarToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, starred: next } : r)))
          }
          onImportantToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, important: next } : r)))
          }
        />
        <Text variant="caption">
          Pasá el cursor sobre los íconos de favorito (Heart), prioridad (Flag), checkbox, acciones o paginación para ver los tooltips personalizados.
        </Text>
      </div>
    );
  },
};

export const InboxPopoversCargando = {
  render: () => {
    const [popoverState, setPopoverState] = useState('loading');
    const [loadingVariant, setLoadingVariant] = useState('default');
    const [selectedIds, setSelectedIds] = useState(['conv-101']);

    const isLoading = popoverState === 'loading';
    const isError = popoverState === 'error';
    const isEmpty = popoverState === 'empty';

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <SegmentedControl
            size="small"
            value={popoverState}
            onChange={setPopoverState}
            options={[
              { value: 'loading', label: 'Cargando' },
              { value: 'error', label: 'Error' },
              { value: 'empty', label: 'Vacío' },
            ]}
          />
          {isLoading && (
            <SegmentedControl
              size="small"
              value={loadingVariant}
              onChange={setLoadingVariant}
              options={[
                { value: 'default', label: 'Redondo (default)' },
                { value: 'bars', label: 'Bars' },
                { value: 'liquid-pulse', label: 'Liquid Pulse' },
                { value: 'skeleton', label: 'Skeleton' },
              ]}
            />
          )}
        </div>

        <Table
          variant="inbox"
          rows={INITIAL_INBOX_ROWS.slice(0, 5)}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          inboxTabs={INBOX_TABS}
          bulkActions={buildInboxBulkActions(() => {}).filter((a) => a.placement !== 'overflow')}
          overflowLoading={isLoading}
          overflowError={isError}
          rowContextMenuLoading={isLoading}
          rowContextMenuError={isError}
          rowContextMenuEmpty={isEmpty}
          popoverLoadingVariant={loadingVariant}
          popoverErrorIcon="WifiOff"
          popoverErrorIconColor="#dc2626"
          popoverErrorText="No se pudieron cargar las acciones"
          onPopoverRetry={() => setPopoverState('loading')}
          popoverEmptyIcon="Inbox"
          popoverEmptyText="Sin acciones disponibles"
          inboxColumnFilters={{
            sender: {
              loading: isLoading,
              loadingVariant,
              error: isError,
              errorIcon: 'WifiOff',
              errorText: 'No se pudieron cargar los remitentes',
              onRetry: () => setPopoverState('loading'),
              empty: isEmpty,
              emptyText: 'Sin remitentes',
              options: [],
              value: [],
              onChange: () => {},
            },
            tags: {
              loading: isLoading,
              loadingVariant,
              error: isError,
              errorText: 'Error al cargar etiquetas',
              onRetry: () => setPopoverState('loading'),
              empty: isEmpty,
              emptyText: 'Sin etiquetas',
              options: [],
              value: [],
              onChange: () => {},
            },
          }}
          pagination={{ label: '1–5 de 42', hasPrev: false, hasNext: true }}
        />
        <Text variant="caption">
          Abrí el menú ⋮, un filtro de columna o hacé clic derecho sobre una fila para probar los estados Cargando, Error (con ícono/color/reintento) y Vacío.
        </Text>
      </div>
    );
  },
};

const INBOX_JSON_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      sender: { type: 'string', title: 'REMITENTE' },
      subject: { type: 'string', title: 'ASUNTO Y MENSAJE' },
      status: {
        type: 'string',
        title: 'ESTADO',
        enum: ['pendiente', 'en_curso', 'resuelto'],
        enumNames: ['Pendiente', 'En curso', 'Resuelto'],
      },
      assignee: {
        type: 'string',
        title: 'RESPONSABLE',
        enum: ['Camila Ruiz', 'Mateo Silva', 'Sofía Paredes', 'Lucas Navarro'],
      },
      dueDate: { type: 'string', format: 'date', title: 'VENCE' },
      escalated: { type: 'boolean', title: 'ESCALAR' },
      rowButtons: { type: 'string', title: 'ACCIONES' },
    },
  },
};

const INITIAL_SCHEMA_INBOX_ROWS = [
  {
    id: 'tk-301',
    sender: 'NubePulse',
    threadCount: '[3]',
    subject: 'Actualización de certificados en nodo oeste',
    snippet: 'Se programó la ventana de renovación automática para esta noche.',
    status: 'en_curso',
    assignee: 'Camila Ruiz',
    dueDate: '2026-12-30',
    escalated: false,
    unread: true,
    starred: true,
    important: true,
  },
  {
    id: 'tk-302',
    sender: 'Mesa de Operaciones',
    subject: 'Aprobación de expediente técnico #7042',
    snippet: 'Falta confirmar el responsable asignado antes del cierre diario.',
    status: 'pendiente',
    assignee: 'Mateo Silva',
    dueDate: '2026-12-31',
    escalated: true,
    unread: true,
    starred: false,
    important: false,
  },
  {
    id: 'tk-303',
    sender: 'Vértice Hosting',
    subject: 'Validación de cuota mensual de almacenamiento',
    snippet: 'El consumo del entorno de pruebas volvió al umbral esperado.',
    status: 'resuelto',
    assignee: 'Sofía Paredes',
    dueDate: '2027-01-03',
    escalated: false,
    unread: false,
    starred: false,
    important: false,
  },
  {
    id: 'tk-304',
    sender: 'Seguridad Interna',
    threadCount: '[2]',
    subject: 'Revisión de accesos temporales del equipo',
    snippet: 'Dos credenciales de soporte vencen en las próximas 48 horas.',
    status: 'pendiente',
    assignee: 'Lucas Navarro',
    dueDate: '2027-01-05',
    escalated: true,
    unread: false,
    starred: true,
    important: true,
  },
];

const STATUS_STYLE_MAP = {
  pendiente: { bgColor: '#fffbeb', textColor: '#b45309', borderColor: '#fde68a', color: '#d97706' },
  en_curso: { bgColor: '#eff6ff', textColor: '#1d4ed8', borderColor: '#bfdbfe', color: '#2563eb' },
  resuelto: { bgColor: '#f0fdf4', textColor: '#15803d', borderColor: '#bbf7d0', color: '#16a34a' },
};

// `variant="inbox"` alimentada completamente desde JSON Schema + uiSchema (mismo contrato que
// variantes A y B): soporta `popover-select`, `select` (`underline`), `datepicker` compacto,
// `switch`, `actions`/`button` inline, filtros por columna y menú contextual con clic derecho.
export const InboxDesdeJsonSchema = {
  render: () => {
    const [rows, setRows] = useState(INITIAL_SCHEMA_INBOX_ROWS);
    const [selectedIds, setSelectedIds] = useState(['tk-301']);
    const [statusFilter, setStatusFilter] = useState([]);
    const [lastEvent, setLastEvent] = useState('Editá el estado, responsable, fecha, switch o tocá los botones de cada fila.');

    const filteredRows = rows.filter((row) => {
      if (statusFilter.length > 0 && !statusFilter.includes(row.status)) return false;
      return true;
    });

    const handleCellChange = (row, fieldKey, nextValue) => {
      setRows((prev) => prev.map((item) => (item.id === row.id ? { ...item, [fieldKey]: nextValue } : item)));
      setLastEvent(`Actualizado ${fieldKey} de "${row.sender}" → ${String(nextValue)}`);
    };

    const uiSchema = {
      'ui:order': ['sender', 'subject', 'status', 'assignee', 'dueDate', 'escalated', 'rowButtons'],
      status: {
        'ui:widget': 'popover-select',
        'ui:options': {
          width: 132,
          popoverTitle: 'Cambiar estado',
          options: [
            { value: 'pendiente', label: 'Pendiente', ...STATUS_STYLE_MAP.pendiente },
            { value: 'en_curso', label: 'En curso', ...STATUS_STYLE_MAP.en_curso },
            { value: 'resuelto', label: 'Resuelto', ...STATUS_STYLE_MAP.resuelto },
          ],
          filter: {
            selectionMode: 'multiple',
            value: statusFilter,
            onChange: setStatusFilter,
            options: [
              { value: 'pendiente', label: 'Pendiente' },
              { value: 'en_curso', label: 'En curso' },
              { value: 'resuelto', label: 'Resuelto' },
            ],
          },
        },
      },
      assignee: {
        'ui:widget': 'select',
        'ui:options': {
          width: 152,
          minInputWidth: 132,
          selectorProps: { variant: 'underline' },
        },
      },
      dueDate: {
        'ui:widget': 'datepicker',
        'ui:options': { width: 136 },
      },
      escalated: {
        'ui:widget': 'switch',
        'ui:options': { width: 78, align: 'center' },
      },
      rowButtons: {
        'ui:widget': 'actions',
        'ui:options': {
          width: 172,
          align: 'right',
          actions: [
            {
              id: 'open',
              label: 'Abrir',
              icon: 'ExternalLink',
              variant: 'outlined',
              color: 'primary',
            },
            {
              id: 'resolve',
              label: 'Listo',
              icon: 'Check',
              color: 'green',
              disabled: (row) => row.status === 'resuelto',
              onClick: (row) => {
                setRows((prev) =>
                  prev.map((item) => (item.id === row.id ? { ...item, status: 'resuelto', unread: false } : item))
                );
              },
            },
          ],
        },
      },
    };

    const previewUiSchema = {
      'ui:order': uiSchema['ui:order'],
      status: { 'ui:widget': 'popover-select', 'ui:options': { popoverTitle: 'Cambiar estado' } },
      assignee: { 'ui:widget': 'select', 'ui:options': { selectorProps: { variant: 'underline' } } },
      dueDate: { 'ui:widget': 'datepicker' },
      escalated: { 'ui:widget': 'switch' },
      rowButtons: {
        'ui:widget': 'actions',
        'ui:options': {
          actions: [
            { id: 'open', label: 'Abrir', icon: 'ExternalLink', variant: 'outlined', color: 'primary' },
            { id: 'resolve', label: 'Listo', icon: 'Check', color: 'green' },
          ],
        },
      },
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <JsonSchemaPreview
          schema={INBOX_JSON_SCHEMA}
          uiSchema={previewUiSchema}
          data={rows.slice(0, 2)}
          title="Table (variant='inbox') — JSON Schema + uiSchema"
          description="Selectores (MenuPopover y Selector underline), DatePicker compacto, Switch y botones por fila declarados desde JSON Schema"
        />
        <Table
          variant="inbox"
          schema={INBOX_JSON_SCHEMA}
          uiSchema={uiSchema}
          rows={filteredRows}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          inboxTabs={INBOX_TABS}
          bulkActions={buildInboxBulkActions((msg) => setLastEvent(msg))}
          rowContextMenu={(row) => [
            { id: 'ctx-open', label: 'Abrir hilo', icon: MailOpen },
            { id: 'ctx-resolve', label: 'Marcar resuelto', icon: Archive },
            { id: 'ctx-delete', label: 'Eliminar', icon: Trash2, variant: 'danger', dividerBefore: true },
          ]}
          onCellChange={handleCellChange}
          onAction={(actionId, ctx) => {
            if (ctx?.row) {
              setLastEvent(`Acción "${actionId}" en fila "${ctx.row.sender}"`);
            } else {
              setLastEvent(`Acción masiva "${actionId}" (${ctx?.selectedIds?.length ?? 0} filas)`);
            }
          }}
          onStarToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, starred: next } : r)))
          }
          onImportantToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, important: next } : r)))
          }
          pagination={{ label: `1–${filteredRows.length} de 48`, hasPrev: false, hasNext: true }}
        />
        <Text variant="caption">{lastEvent}</Text>
      </div>
    );
  },
};
// Modo híbrido: filas clásicas de Inbox + columnas extra explícitas (`columns`) con
// `Selector` (`underline`), `popover-select` y botón de acción inline sin perder remitente ni asunto.
export const InboxConSelectoresYBotones = {
  render: () => {
    const [rows, setRows] = useState(() =>
      INITIAL_INBOX_ROWS.slice(0, 6).map((row, idx) => ({
        ...row,
        status: idx % 3 === 0 ? 'en_curso' : idx % 3 === 1 ? 'pendiente' : 'resuelto',
        assignee: ['Camila Ruiz', 'Mateo Silva', 'Sofía Paredes'][idx % 3],
      }))
    );
    const [selectedIds, setSelectedIds] = useState(['conv-101']);
    const [lastEvent, setLastEvent] = useState('Modo híbrido: conserva remitente/asunto/fecha y agrega selectores y botón por fila.');

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <Table
          variant="inbox"
          rows={rows}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          bulkActions={buildInboxBulkActions((msg) => setLastEvent(msg))}
          showInboxTagsColumn={false}
          showInboxAttachments={false}
          onCellChange={(row, key, val) => {
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, [key]: val } : r)));
            setLastEvent(`Campo ${key} actualizado en "${row.sender}" → ${val}`);
          }}
          columns={[
            {
              key: 'status',
              label: 'ESTADO',
              type: 'popover-select',
              width: 132,
              popoverTitle: 'Estado del hilo',
              options: [
                { value: 'pendiente', label: 'Pendiente', ...STATUS_STYLE_MAP.pendiente },
                { value: 'en_curso', label: 'En curso', ...STATUS_STYLE_MAP.en_curso },
                { value: 'resuelto', label: 'Resuelto', ...STATUS_STYLE_MAP.resuelto },
              ],
            },
            {
              key: 'assignee',
              label: 'ASIGNADO',
              type: 'select',
              width: 148,
              minInputWidth: 128,
              selectorProps: { variant: 'underline' },
              options: [
                { value: 'Camila Ruiz', label: 'Camila Ruiz' },
                { value: 'Mateo Silva', label: 'Mateo Silva' },
                { value: 'Sofía Paredes', label: 'Sofía Paredes' },
              ],
            },
            {
              key: 'reply',
              label: 'ACCIÓN',
              type: 'button',
              width: 118,
              align: 'right',
              text: 'Responder',
              icon: 'Send',
              buttonProps: { variant: 'outlined', color: 'primary' },
              onClick: (row) => setLastEvent(`Responder a "${row.sender}" — ${row.subject}`),
            },
          ]}
          onStarToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, starred: next } : r)))
          }
          onImportantToggle={(row, next) =>
            setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, important: next } : r)))
          }
          pagination={{ label: '1–6 de 32', hasPrev: false, hasNext: true }}
        />
        <Text variant="caption">{lastEvent}</Text>
      </div>
    );
  },
};

const MOBILE_PHONE_FRAME_STYLE = {
  width: 375,
  maxWidth: '100%',
  borderRadius: 20,
  border: '1px solid #cbd5e1',
  backgroundColor: '#f8fafc',
  padding: 12,
  boxSizing: 'border-box',
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const MOBILE_RECORDS_DATA = [
  { id: 'reg-1', nombre: 'Boby', categoria: 'Canino', estado: 'Activo' },
  { id: 'reg-2', nombre: 'Nala', categoria: 'Felino', estado: 'Inactivo' },
  { id: 'reg-3', nombre: 'Kiko', categoria: 'Ave', estado: 'Activo' },
];

const MOBILE_RESULTS_DATA = [
  { id: 1, lote: 'Agua de ingreso', codigo: 'LAB-204', pureza: 98.4, ph: 7.1, concentracion: 11.8, evaluacion: 'Óptimo' },
  { id: 2, lote: 'Módulo de carbón', codigo: 'LAB-205', pureza: 86.9, ph: 6.3, concentracion: 23.5, evaluacion: 'Revisar' },
  { id: 3, lote: 'Salida tratada', codigo: 'LAB-206', pureza: 99.1, ph: 7.0, concentracion: 3.9, evaluacion: 'Óptimo' },
];

const MOBILE_RESULTS_SCHEMA = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      lote: { type: 'string', title: 'Muestra analizada' },
      pureza: { type: 'number', title: 'Pureza' },
      ph: { type: 'number', title: 'Nivel de pH' },
      concentracion: { type: 'number', title: 'Concentración' },
      evaluacion: { type: 'string', title: 'Evaluación' },
    },
  },
};

const MOBILE_RESULTS_UI_SCHEMA = {
  lote: { 'ui:options': { secondaryKey: 'codigo', action: { icon: Info, label: 'Ver detalle', onClick: () => {} } } },
  pureza: { 'ui:options': { formatValue: (v) => `${v}%`, cellColor: (row) => (row.pureza < 90 ? '#b45309' : '#047857') } },
  ph: { 'ui:options': { formatValue: (v) => Number(v).toFixed(1) } },
  concentracion: { 'ui:options': { formatValue: (v) => `${v} mg/L`, action: { icon: RefreshCw, label: 'Repetir', onClick: () => {} } } },
  evaluacion: {
    'ui:options': {
      cellBgColor: (row) => (row.evaluacion === 'Revisar' ? '#fff7e9' : '#edfaf4'),
      cellColor: (row) => (row.evaluacion === 'Revisar' ? '#9a5b12' : '#087551'),
    },
  },
};

// Vista móvil unificada de las 4 variantes (`inbox`, `A`, `B` y `results`) simuladas en marcos
// de 375 px (`mobileLayout="cards"`). En un celular real (`<= 640px`), `mobileLayout="auto"`
// activa estos diseños automáticamente sin configuración extra.
export const MobileTodasLasVariantes = {
  render: () => {
    const [view, setView] = useState('all');
    const [inboxRows, setInboxRows] = useState(INITIAL_INBOX_ROWS.slice(0, 6));
    const [selectedIds, setSelectedIds] = useState(['conv-101', 'conv-102', 'conv-103']);
    const [activeTab, setActiveTab] = useState('primary');

    const show = (id) => view === 'all' || view === id;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <SegmentedControl
          size="small"
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: 'Las 4 variantes' },
            { value: 'inbox', label: 'V Inbox' },
            { value: 'A', label: 'V Table A' },
            { value: 'B', label: 'V Table B' },
            { value: 'results', label: 'V Resume' },
          ]}
        />

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-start' }}>
          {show('inbox') && (
            <div style={MOBILE_PHONE_FRAME_STYLE}>
              <Text variant="caption" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                V Inbox (375px)
              </Text>
              <Table
                variant="inbox"
                mobileLayout="cards"
                rows={inboxRows}
                selectedIds={selectedIds}
                onSelectionChange={setSelectedIds}
                inboxTabs={INBOX_TABS}
                activeTabId={activeTab}
                onTabChange={setActiveTab}
                bulkActions={buildInboxBulkActions(() => {})}
                rowContextMenu={() => [
                  { id: 'read', label: 'Marcar leída', icon: MailOpen },
                  { id: 'archive', label: 'Archivar', icon: Archive },
                  { id: 'del', label: 'Eliminar', icon: Trash2, variant: 'danger', dividerBefore: true },
                ]}
                selectionBanner={{
                  visible: selectedIds.length === inboxRows.length,
                  text: `Todas las ${inboxRows.length} conversaciones seleccionadas.`,
                  actionLabel: 'Seleccionar las 420 en Principal',
                }}
                pagination={{ label: '1–25 de 420', hasPrev: false, hasNext: true }}
                inboxFooter="Mostrando 1–6 de 420 • Sincronizado hace 2 min"
                onStarToggle={(row, next) =>
                  setInboxRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, starred: next } : r)))
                }
              />
            </div>
          )}

          {show('A') && (
            <div style={MOBILE_PHONE_FRAME_STYLE}>
              <Text variant="caption" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                V Table A (375px)
              </Text>
              <Table
                variant="A"
                mobileLayout="cards"
                data={MOBILE_RECORDS_DATA}
                rowContextMenu={() => [
                  { id: 'ver', label: 'Ver detalle', icon: Info },
                  { id: 'del', label: 'Eliminar', icon: Trash2, variant: 'danger', dividerBefore: true },
                ]}
                columns={[
                  { header: 'Nombre', accessor: 'nombre' },
                  { header: 'Especie', accessor: 'categoria' },
                  {
                    header: 'Estado',
                    accessor: 'estado',
                    type: 'badge',
                    badgeType: (row) => (row.estado === 'Activo' ? 'success' : 'danger'),
                  },
                ]}
              />
            </div>
          )}

          {show('B') && (
            <div style={MOBILE_PHONE_FRAME_STYLE}>
              <Text variant="caption" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                V Table B (375px)
              </Text>
              <Table
                variant="B"
                mobileLayout="cards"
                data={MOBILE_RECORDS_DATA}
                mobileCountLabel={(n) => `${n} REGISTROS — VARIANTE B (CÓMODA)`}
                columns={[
                  { key: 'nombre', label: 'Nombre' },
                  { key: 'categoria', label: 'Especie' },
                  {
                    key: 'estado',
                    label: 'Estado',
                    type: 'badge',
                    badgeType: (row) => (row.estado === 'Activo' ? 'success' : 'warning'),
                  },
                  {
                    key: 'acciones',
                    label: 'Acciones',
                    type: 'actions',
                    actions: [{ label: 'Editar', icon: 'Pencil', onClick: () => {} }],
                  },
                ]}
              />
            </div>
          )}

          {show('results') && (
            <div style={MOBILE_PHONE_FRAME_STYLE}>
              <Text variant="caption" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
                V Resume / Results (375px)
              </Text>
              <Table
                variant="results"
                mobileLayout="cards"
                schema={MOBILE_RESULTS_SCHEMA}
                uiSchema={MOBILE_RESULTS_UI_SCHEMA}
                data={MOBILE_RESULTS_DATA}
                mobileSectionTitle={(n) => `DETALLE DE MUESTRAS (${n})`}
                mobileFooter={(n) => `Mostrando ${n} de ${n} muestras • Actualizado hace 1 min`}
                summary={{
                  lote: 'Resumen del lote',
                  pureza: 94.8,
                  ph: 6.8,
                  concentracion: 13.1,
                  evaluacion: '3 muestras',
                }}
              />
            </div>
          )}
        </div>
      </div>
    );
  },
};

export const InboxEnCelular = {
  ...Inbox,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const VarianteAEnCelular = {
  ...VarianteA,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const VarianteBEnCelular = {
  ...VarianteB,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

export const ResultadosEnCelular = {
  ...ResultadosDesdeSchema,
  parameters: { viewport: { defaultViewport: 'mobile1' } },
};

// Estado de carga directo de `variant="inbox"` con filas Skeleton y altura preservada.
export const InboxCargando = {
  args: {
    variant: 'inbox',
    loading: true,
    skeletonRows: 8,
    inboxTabs: INBOX_TABS,
    activeTabId: 'primary',
    bulkActions: buildInboxBulkActions(() => {}),
    pagination: { label: 'Cargando...', hasPrev: false, hasNext: false },
    inboxFooter: 'Sincronizando conversaciones...',
  },
};

// Demuestra los estados de `variant="inbox"` (Cargando, 10 filas, 2 filas, Vacía y Error)
// conservando el tamaño del contenedor sin saltos (`preserveHeight` + `minHeight`) y con
// transición suave al vaciarse.
export const InboxEstados = {
  render: () => {
    const [mode, setMode] = useState('loading');
    const [activeTab, setActiveTab] = useState('primary');

    const currentRows =
      mode === 'full'
        ? INITIAL_INBOX_ROWS
        : mode === 'few'
          ? INITIAL_INBOX_ROWS.slice(0, 2)
          : [];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <SegmentedControl
          size="small"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'loading', label: 'Cargando' },
            { value: 'full', label: '10 filas' },
            { value: 'few', label: '2 filas' },
            { value: 'empty', label: 'Vacía' },
            { value: 'error', label: 'Error' },
          ]}
        />
        <Table
          variant="inbox"
          rows={currentRows}
          loading={mode === 'loading'}
          skeletonRows={8}
          error={
            mode === 'error'
              ? [
                  { type: 'icon', icon: 'CloudOff', color: '#dc2626', size: 28 },
                  { type: 'title', text: 'No se pudo sincronizar la bandeja' },
                  {
                    type: 'description',
                    text: [
                      'Ocurrió una interrupción temporal al consultar el servidor de mensajería.',
                      'Verificá tu red o volvé a intentar en unos segundos.',
                    ],
                  },
                  { type: 'code', text: 'Código de error: ERR_SYNC_TIMEOUT_504' },
                  {
                    type: 'actions',
                    items: [
                      {
                        id: 'retry',
                        label: 'Volver a intentar',
                        icon: 'RefreshCw',
                        variant: 'primary',
                        onClick: () => setMode('loading'),
                      },
                      {
                        id: 'diagnostics',
                        label: 'Abrir diagnóstico',
                        variant: 'outline',
                        onClick: () => setMode('full'),
                      },
                    ],
                  },
                ]
              : null
          }
          inboxTabs={INBOX_TABS}
          activeTabId={activeTab}
          onTabChange={setActiveTab}
          bulkActions={buildInboxBulkActions(() => {})}
          pagination={{
            label:
              mode === 'loading'
                ? 'Cargando...'
                : `1–${currentRows.length} de ${currentRows.length}`,
            hasPrev: false,
            hasNext: mode === 'full',
          }}
          inboxFooter={
            mode === 'loading'
              ? 'Actualizando bandeja...'
              : `Mostrando ${currentRows.length} conversaciones`
          }
        />
        <Text variant="caption">
          Alterná entre Cargando, 10 filas, 2 filas, Vacía y Error para comprobar que el contenedor conserva su altura y transiciona sin saltos.
        </Text>
      </div>
    );
  },
};

// Estado de error declarativo mediante array (`error` / `errorItems`) con todos los bloques
// y colores opcionales (`icon`, `title`, `description`, `code`, `actions`).
export const ErrorDesdeArrayConColores = {
  render: () => {
    const [variant, setVariant] = useState('inbox');
    const [lastAction, setLastAction] = useState('Probá alternar la variante de tabla o disparar las acciones del error.');

    const errorBlocks = [
      {
        type: 'icon',
        icon: 'CloudOff',
        size: 28,
        color: '#b91c1c',
        bgColor: '#fef2f2',
        borderColor: '#fecaca',
        ringColor: '#fee2e2',
      },
      {
        type: 'title',
        text: 'No se pudo sincronizar la bandeja',
        color: '#0f172a',
      },
      {
        type: 'description',
        color: '#64748b',
        text: [
          'Ocurrió una interrupción temporal al consultar el servidor de mensajería.',
          'Verificá tu red o intentá recargar nuevamente.',
        ],
      },
      {
        type: 'code',
        text: 'Código de error: ERR_SYNC_TIMEOUT_504',
        bgColor: '#f8fafc',
        color: '#64748b',
        borderColor: '#e2e8f0',
      },
      {
        type: 'actions',
        items: [
          {
            id: 'retry',
            label: 'Volver a intentar',
            icon: 'RefreshCw',
            variant: 'primary',
            bgColor: '#2563eb',
            textColor: '#ffffff',
            onClick: () => setLastAction('Acción: Volver a intentar'),
          },
          {
            id: 'diag',
            label: 'Abrir diagnóstico',
            variant: 'outline',
            bgColor: '#ffffff',
            textColor: '#334155',
            borderColor: '#cbd5e1',
            onClick: () => setLastAction('Acción: Abrir diagnóstico'),
          },
        ],
      },
    ];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <SegmentedControl
          size="small"
          value={variant}
          onChange={setVariant}
          options={[
            { value: 'inbox', label: 'Inbox' },
            { value: 'A', label: 'Variante A' },
            { value: 'B', label: 'Variante B' },
            { value: 'results', label: 'Results' },
          ]}
        />
        <Table
          variant={variant}
          columns={columnsA}
          error={errorBlocks}
          inboxFooter="Mostrando 0 conversaciones"
        />
        <Text variant="caption">{lastAction}</Text>
      </div>
    );
  },
};
