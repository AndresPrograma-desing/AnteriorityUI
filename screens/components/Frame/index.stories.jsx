import React from 'react';
import { Check, Info, MessageSquareWarning, Pencil, Trash2, X } from 'lucide-react';
import Frame from './index';
import Text from '../Text/index';

export default {
  title: 'Components/Frame',
  component: Frame,
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'dialog', 'outlined', 'compact'],
    },
    titleAlign: {
      control: 'select',
      options: ['left', 'center', 'right'],
    },
    iconPosition: {
      control: 'select',
      options: ['left', 'right'],
    },
    showIcon: { control: 'boolean' },
    showDescriptionBg: { control: 'boolean' },
    footerAlign: {
      control: 'select',
      options: ['stretch', 'left', 'center', 'right', 'between'],
    },
    bgColor: { control: 'color' },
    borderColor: { control: 'color' },
    titleColor: { control: 'color' },
    textColor: { control: 'color' },
    iconColor: { control: 'color' },
    descriptionColor: { control: 'color' },
    descriptionBgColor: { control: 'color' },
    errorColor: { control: 'color' },
    footerBgColor: { control: 'color' },
    footerBorderColor: { control: 'color' },
  },
};

export const Default = {
  args: {
    title: 'Información general',
    content: 'Este es un panel de contenido simple con título y descripción.',
  },
};

export const DialogWithTwoActions = {
  args: {
    variant: 'dialog',
    title: 'Detalle del elemento',
    titleAlign: 'center',
    icon: MessageSquareWarning,
    iconPosition: 'right',
    showIcon: true,
    content: 'Actualizado el 15 mar 2026, 10:30',
    showDescriptionBg: true,
    cancelText: 'Cerrar',
    cancelIcon: X,
    onCancel: () => {},
    confirmText: 'Editar',
    confirmIcon: Pencil,
    onConfirm: () => {},
    footerAlign: 'stretch',
  },
  render: (args) => (
    <Frame {...args}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <Text variant="caption" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
            Resumen
          </Text>
          <Text variant="body">
            Descripción breve del estado actual y los comentarios asociados al registro.
          </Text>
        </div>
        <div>
          <Text variant="caption" style={{ fontWeight: 700, textTransform: 'uppercase' }}>
            Responsable
          </Text>
          <Text variant="body">equipo@ejemplo.com</Text>
        </div>
      </div>
    </Frame>
  ),
};

export const VariantsShowcase = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
      {['default', 'dialog', 'outlined', 'compact'].map((variant) => (
        <Frame
          key={variant}
          variant={variant}
          title={`Variante: ${variant}`}
          icon={Info}
          content="Descripción sin fondo gris por defecto."
          cancelText="Cancelar"
          confirmText="Guardar"
          onCancel={() => {}}
          onConfirm={() => {}}
        >
          <Text variant="body">Contenido del cuerpo del frame.</Text>
        </Frame>
      ))}
    </div>
  ),
};

export const TitleAlignmentAndIcon = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'flex-start' }}>
      <Frame
        variant="outlined"
        width={300}
        title="Título a la izquierda"
        titleAlign="left"
        icon={Info}
        iconPosition="left"
        content="Ícono a la izquierda y texto alineado a la izquierda."
      />
      <Frame
        variant="outlined"
        width={300}
        title="Título centrado"
        titleAlign="center"
        icon={MessageSquareWarning}
        iconPosition="right"
        content="Ícono a la derecha (default) y texto centrado."
      />
      <Frame
        variant="outlined"
        width={300}
        title="Título a la derecha"
        titleAlign="right"
        icon={Info}
        iconPosition="right"
        content="Alineado a la derecha."
      />
      <Frame
        variant="outlined"
        width={300}
        title="Sin ícono"
        titleAlign="left"
        icon={Info}
        showIcon={false}
        content="Mismo header ocultando el ícono con showIcon={false}."
      />
    </div>
  ),
};

export const DescriptionBackgroundOptIn = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'flex-start' }}>
      <Frame
        variant="outlined"
        width={320}
        title="Por defecto (sin bg)"
        titleAlign="left"
        content="Subtítulo o dato secundario"
      >
        <Text variant="body">
          Sin <code>showDescriptionBg</code>, el texto se muestra limpio sin recuadro gris.
        </Text>
      </Frame>
      <Frame
        variant="outlined"
        width={320}
        title="Con showDescriptionBg"
        titleAlign="center"
        content="Subtítulo destacado en caja"
        showDescriptionBg
      >
        <Text variant="body">
          Con <code>showDescriptionBg</code> activado, se muestra el recuadro gris redondeado.
        </Text>
      </Frame>
      <Frame
        variant="outlined"
        width={320}
        title="Color custom en la caja"
        titleAlign="center"
        content="Dato resaltado con color custom"
        descriptionBgColor="#dbeafe"
        descriptionColor="#1e3a8a"
      >
        <Text variant="body">
          Pasar <code>descriptionBgColor</code> también activa la caja con ese color.
        </Text>
      </Frame>
    </div>
  ),
};

export const FooterOptions = {
  render: () => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', alignItems: 'flex-start' }}>
      <Frame
        variant="dialog"
        width={400}
        title="Confirmar acción"
        titleAlign="left"
        icon={Trash2}
        iconPosition="left"
        iconColor="#dc2626"
        content="Esta operación no se puede deshacer."
        cancelText="Volver"
        confirmText="Eliminar"
        confirmIcon={Trash2}
        confirmButtonProps={{ variant: 'danger' }}
        footerAlign="right"
        onCancel={() => {}}
        onConfirm={() => {}}
      />
      <Frame
        variant="outlined"
        width={400}
        title="Acción única"
        titleAlign="left"
        content="También se puede mostrar un solo botón en el footer."
        confirmText="Entendido"
        confirmIcon={Check}
        footerAlign="right"
        onConfirm={() => {}}
      />
    </div>
  ),
};

export const CustomColorsDarkTheme = {
  args: {
    variant: 'dialog',
    title: 'Tema oscuro personalizado',
    titleAlign: 'left',
    icon: MessageSquareWarning,
    iconPosition: 'left',
    content: 'Texto destacado en tema oscuro',
    showDescriptionBg: true,
    bgColor: '#0f172a',
    borderColor: '#334155',
    titleColor: '#f8fafc',
    textColor: '#e2e8f0',
    iconColor: '#38bdf8',
    descriptionColor: '#cbd5e1',
    descriptionBgColor: '#1e293b',
    footerBgColor: '#1e293b',
    footerBorderColor: '#334155',
    cancelText: 'Cerrar',
    cancelIcon: X,
    cancelButtonProps: { borderColor: '#64748b', style: { color: '#e2e8f0' } },
    confirmText: 'Guardar',
    confirmIcon: Check,
    onCancel: () => {},
    onConfirm: () => {},
  },
  render: (args) => (
    <Frame {...args}>
      <Text variant="body" color="#e2e8f0">
        Todos los colores del frame (fondo, borde, título, descripción, ícono y footer) se personalizan por props.
      </Text>
    </Frame>
  ),
};

export const WithIconAndChildren = {
  args: {
    title: 'Detalles',
    icon: <Info size={20} />,
    children: <Text variant="body">Contenido personalizado dentro del marco.</Text>,
  },
};

export const WithError = {
  args: {
    title: 'Error al cargar',
    error: 'No se pudo obtener la información solicitada.',
  },
};

export const Loading = {
  args: {
    title: 'Cargando datos',
    isLoading: true,
    loadingType: 'spinner',
    children: <Text variant="body">Este contenido queda oculto mientras carga.</Text>,
  },
};

export const LoadingSpinnerVariant = {
  args: {
    title: 'Cargando datos',
    isLoading: true,
    loadingType: 'spinner',
    loadingVariant: 'bars',
    loadingProps: { variant: 'cube-3d', color: '#7c3aed', text: 'Procesando...' },
    children: <Text variant="body">Este contenido queda oculto mientras carga.</Text>,
  },
};

export const LoadingSkeleton = {
  args: {
    title: 'Cargando datos',
    isLoading: true,
    loadingType: 'skeleton',
    skeletonCount: 4,
    children: <Text variant="body">Este contenido queda oculto mientras carga.</Text>,
  },
};

export const Scrollable = {
  args: {
    title: 'Lista larga',
    scrollable: true,
    maxHeight: 220,
    children: (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
        {Array.from({ length: 12 }).map((_, i) => (
          <Text key={i} variant="body" style={{ padding: '0.5rem', background: '#f1f5f9', borderRadius: 6 }}>
            Item #{i + 1}
          </Text>
        ))}
      </div>
    ),
  },
};
