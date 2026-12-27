import React, { useState } from 'react';
import { FileText, Layers, SlidersHorizontal, Sparkles } from 'lucide-react';
import Modal from './index';
import Button from '../Button/index';
import Chip from '../Chip/index';
import Text from '../Text/index';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/Modal',
  component: Modal,
};

const ticketSchema = {
  type: 'object',
  properties: {
    asunto: {
      type: 'string',
      title: 'Asunto',
      placeholder: 'Ej. Actualizar permisos de facturación',
    },
    prioridad: {
      type: 'string',
      title: 'Prioridad',
      widget: 'chips',
      oneOf: [
        { const: 'baja', title: 'Baja' },
        { const: 'media', title: 'Media' },
        { const: 'alta', title: 'Alta', color: '#ef4444' },
      ],
    },
    fechaLimite: {
      type: 'string',
      title: 'Fecha límite',
      format: 'date',
      placeholder: 'Seleccionar fecha...',
    },
    modulo: {
      type: 'string',
      title: 'Módulo',
      placeholder: 'Seleccionar módulo...',
      oneOf: [
        { const: 'ventas', title: 'Ventas' },
        { const: 'soporte', title: 'Soporte' },
        { const: 'reportes', title: 'Reportes' },
      ],
    },
    notificarEquipo: {
      type: 'boolean',
      title: 'Notificar al equipo',
      description: 'Envía una notificación inmediata al guardar',
    },
  },
};

const releaseNotesMarkdown = `## Novedades de la actualización

Este modal acepta **contenido libre**, **JSON Schema** (editable o solo lectura) y **Markdown completo** (tablas GFM, citas, listas y código).

| Característica | Soporte | Notas |
| --- | --- | --- |
| Contenido JSX libre | Sí | Cualquier componente de \`anteriority-ui\` |
| JSON Schema | Sí | Delegado a \`RenderJsonSchema\` |
| Markdown | Sí | Renderizado diferido con \`MarkdownContent\` |
| Pestañas | Sí | Con \`SegmentedControl\` en el subheader |

> Todo el contenido largo scrollea con el \`ScrollBar\` de la librería y usa las paletas centralizadas de \`common/theme/colors.js\`.
`;

export const ContenidoLibre = {
  render: () => {
    const [open, setOpen] = useState(true);
    return (
      <div style={{ padding: '1rem' }}>
        <Button onClick={() => setOpen(true)} icon={Sparkles}>
          Abrir modal
        </Button>
        <Modal
          isOpen={open}
          onClose={() => setOpen(false)}
          title="Detalle de la tarea"
          description="Modal multipropósito con contenido libre"
          icon={Sparkles}
          badge="En progreso"
          confirmText="Guardar cambios"
          onConfirm={() => setOpen(false)}
        >
          <Text variant="body">
            Podés renderizar cualquier vista, formulario, resumen o flujo interactivo dentro de este modal
            manteniendo encabezado, subheader, scroll con <code>ScrollBar</code> y pie consistentes.
          </Text>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Chip size={Chip.SIZES.SMALL} label="Frontend" />
            <Chip size={Chip.SIZES.SMALL} label="UI Kit" />
            <Chip size={Chip.SIZES.SMALL} label="Tema claro/oscuro" />
          </div>
        </Modal>
      </div>
    );
  },
};

export const ConJsonSchema = {
  render: () => {
    const [saved, setSaved] = useState({
      asunto: 'Revisar reportes mensuales',
      prioridad: 'media',
      fechaLimite: '2026-12-30',
      modulo: 'reportes',
      notificarEquipo: true,
    });

    return (
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Modal
            defaultOpen
            title="Nuevo pendiente"
            description="Formulario generado a partir de un JSON Schema"
            icon={SlidersHorizontal}
            badge="JSON Schema"
            buttonLabel="Crear pendiente"
            schema={ticketSchema}
            defaultFormData={saved}
            schemaEditable
            confirmText="Guardar pendiente"
            onConfirm={(data) => setSaved(data)}
          />
          <JsonSchemaPreview
            schema={ticketSchema}
            data={saved}
            title="Modal — JSON Schema de ejemplo"
          />
        </div>
        <Text variant="caption">
          Último guardado: {saved.asunto || '—'} · Prioridad: {saved.prioridad || '—'} · Módulo: {saved.modulo || '—'}
        </Text>
      </div>
    );
  },
};

export const ConMarkdown = {
  render: () => (
    <div style={{ padding: '1rem' }}>
      <Modal
        defaultOpen
        title="Notas de versión"
        description="Renderizado nativo con MarkdownContent"
        icon={FileText}
        badge="v1.27"
        buttonLabel="Ver notas de versión"
        markdown={releaseNotesMarkdown}
        showActions
        showCancelButton={false}
        confirmText="Entendido"
        onConfirm={() => {}}
      />
    </div>
  ),
};

export const ConPestanasMixtas = {
  render: () => {
    const [data, setData] = useState({
      asunto: 'Configurar alertas',
      prioridad: 'alta',
      fechaLimite: '2026-12-28',
      modulo: 'soporte',
      notificarEquipo: true,
    });

    return (
      <div style={{ padding: '1rem', display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
        <Modal
          defaultOpen
          title="Configuración del flujo"
          description="Combina pestañas de Formulario (JSON Schema), Guía (Markdown) y Resumen"
          icon={Layers}
          badge="3 secciones"
          buttonLabel="Abrir modal con pestañas"
          formData={data}
          onFormDataChange={setData}
          confirmText="Aplicar"
          onConfirm={(next) => setData(next)}
          tabs={[
            {
              value: 'form',
              label: 'Formulario',
              schema: ticketSchema,
              editable: true,
            },
            {
              value: 'guia',
              label: 'Guía Markdown',
              markdown: releaseNotesMarkdown,
            },
            {
              value: 'resumen',
              label: 'Resumen',
              schema: ticketSchema,
              editable: false,
            },
          ]}
        />
        <JsonSchemaPreview
          schema={ticketSchema}
          data={data}
          title="Modal — Schema de pestañas"
        />
      </div>
    );
  },
};

export const TemaOscuro = {
  render: () => (
    <div style={{ padding: '1rem', background: '#0b1120', borderRadius: 12 }}>
      <Modal
        defaultOpen
        theme={Modal.THEMES.DARK}
        title="Modal en tema oscuro"
        description="Paleta oscura centralizada desde common/theme/colors.js · Cerrá con Ctrl+X o arrastrá el encabezado"
        icon={Layers}
        badge="Dark mode"
        buttonLabel="Abrir modal oscuro"
        resizable
        tabs={[
          { value: 'form', label: 'Formulario', schema: ticketSchema, editable: true },
          { value: 'md', label: 'Markdown', markdown: releaseNotesMarkdown },
        ]}
        showActions
        confirmText="Aceptar"
        onConfirm={() => {}}
      />
    </div>
  ),
};

export const VentanaMovibleTipoIframe = {
  render: () => (
    <div
      style={{
        padding: '1.5rem',
        minHeight: '72vh',
        background: '#f8fafc',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
      }}
    >
      <Text variant="h3">Fondo interactivo detrás de la ventana flotante</Text>
      <Text variant="caption">
        Arrastrá el modal desde su barra superior (doble clic para centrar), redimensioná desde la esquina inferior derecha o cerrá con Ctrl+X.
      </Text>
      <div>
        <Modal
          defaultOpen
          draggable
          resizable
          backdrop={false}
          closeShortcut="ctrl+x"
          size={Modal.SIZES.MD}
          title="Ventana flotante movible"
          description="Modo sin backdrop (tipo ventana / iframe arrastrable)"
          icon={Layers}
          badge="Ctrl+X"
          buttonLabel="Abrir ventana movible"
          tabs={[
            { value: 'form', label: 'Formulario', schema: ticketSchema, editable: true },
            { value: 'md', label: 'Guía Markdown', markdown: releaseNotesMarkdown },
          ]}
          showActions
          confirmText="Guardar"
          onConfirm={() => {}}
        />
      </div>
    </div>
  ),
};

// Configuración 100% desde JSON (ej. guardada en DB y servida por API) mediante `uiConfig`
// y la utilidad interna `common/ui-config`: personaliza título, ícono, badges con color,
// botones del header (incluyendo copiado), pestañas, bloques declarativos, formulario
// JSON Schema, botones del footer, tema, colores y comportamiento sin tocar código.
const modalApiJsonConfig = {
  theme: 'light',
  trigger: {
    label: 'Abrir modal desde API JSON',
    icon: 'Sparkles',
  },
  layout: {
    size: 'lg',
    maxHeight: '60vh',
  },
  behavior: {
    draggable: true,
    resizable: true,
    closeShortcut: 'ctrl+x',
    animateSize: true,
  },
  header: {
    title: 'Orden de servicio #4821',
    description: 'Todo este modal proviene de un único JSON de API/DB',
    icon: 'Layers',
    iconColor: '#2563eb',
    badges: [
      {
        id: 'env',
        label: 'Producción',
        icon: 'ShieldCheck',
        bgColor: '#eff6ff',
        textColor: '#1d4ed8',
        borderColor: '#bfdbfe',
        tooltip: 'Badge configurado desde DB',
      },
      {
        id: 'ver',
        label: 'v2.4',
        bgColor: '#f1f5f9',
        textColor: '#475569',
        borderColor: '#e2e8f0',
      },
    ],
    actions: [
      {
        id: 'copy-id',
        type: 'copy',
        label: 'Copiar ID',
        copiedLabel: 'Copiado',
        copyText: 'ORD-4821',
      },
      {
        id: 'export',
        label: 'Exportar',
        icon: 'Download',
        variant: 'outline',
        action: 'export_order',
        tooltip: 'Dispara onAction("export_order")',
      },
    ],
  },
  tabs: [
    {
      value: 'datos',
      label: 'Formulario',
      icon: 'SlidersHorizontal',
      blocks: [
        {
          type: 'callout',
          variant: 'info',
          title: 'Configurable por API',
          content: 'Podés cambiar **títulos, badges, botones, colores y campos** desde tu base de datos sin redeployar frontend.',
        },
      ],
      schema: ticketSchema,
      editable: true,
    },
    {
      value: 'guia',
      label: 'Documentación',
      icon: 'FileText',
      markdown: releaseNotesMarkdown,
    },
    {
      value: 'resumen',
      label: 'Resumen',
      icon: 'Eye',
      schema: ticketSchema,
      editable: false,
    },
  ],
  footer: {
    text: 'Atajo: Ctrl+X para cerrar',
    actions: [
      {
        id: 'cancel',
        label: 'Cerrar',
        variant: 'outline',
        action: 'close',
      },
      {
        id: 'archive',
        label: 'Archivar',
        icon: 'Archive',
        variant: 'outline',
        action: 'archive_order',
        textColor: '#b45309',
        borderColor: '#fde68a',
        bgColor: '#fffbeb',
      },
      {
        id: 'save',
        label: 'Guardar cambios',
        icon: 'Check',
        variant: 'primary',
        color: '#2563eb',
        action: 'confirm',
        closeOnClick: true,
      },
    ],
  },
};

export const ConfigurablePorJsonDesdeApi = {
  render: () => {
    const [lastEvent, setLastEvent] = useState('Interactuá con los botones del header o footer...');
    const [formData, setFormData] = useState({
      asunto: 'Actualizar SLA de soporte',
      prioridad: 'alta',
      fechaLimite: '2026-12-29',
      modulo: 'soporte',
      notificarEquipo: true,
    });

    return (
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Modal
            defaultOpen
            uiConfig={modalApiJsonConfig}
            formData={formData}
            onFormDataChange={setFormData}
            onConfirm={(data) => setLastEvent(`Confirmado: ${JSON.stringify(data)}`)}
            onAction={(actionId, ctx) =>
              setLastEvent(`onAction("${actionId}") · tab=${ctx.activeTab || '—'}`)
            }
          />
          <JsonSchemaPreview
            schema={modalApiJsonConfig}
            data={formData}
            title="Modal — Configuración JSON completa (API / DB)"
            description="Ejemplo del objeto uiConfig procesado por common/ui-config"
          />
        </div>
        <Text variant="caption">{lastEvent}</Text>
      </div>
    );
  },
};

const persistentModalJsonConfig = {
  header: {
    title: 'Confirmación obligatoria',
    description: 'Hacé clic fuera del modal o presioná Escape para ver el bloqueo con mensaje',
    icon: 'Lock',
    badge: {
      label: 'Bloqueado',
      bgColor: '#fffbeb',
      textColor: '#b45309',
      borderColor: '#fde68a',
    },
  },
  behavior: {
    persistent: true,
    persistentMessage:
      'No podés cerrar este modal haciendo clic afuera. Completá o cancelá con los botones inferiores.',
    persistentMessageDuration: 3500,
    draggable: true,
  },
};

export const BloqueadoAlClickAfuera = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [blockedCount, setBlockedCount] = useState(0);

    return (
      <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <Button onClick={() => setOpen(true)}>Abrir modal bloqueado</Button>
          <JsonSchemaPreview
            schema={persistentModalJsonConfig}
            data={{ blockedAttempts: blockedCount }}
            title="Modal — Configuración persistent (JSON UI)"
            description="Ejemplo de uiConfig con behavior.persistent y persistentMessage"
          />
        </div>
        <Text variant="caption">Intentos bloqueados de cierre externo: {blockedCount}</Text>
        <Modal
          isOpen={open}
          onClose={() => setOpen(false)}
          uiConfig={persistentModalJsonConfig}
          onBlockedClose={() => setBlockedCount((c) => c + 1)}
          confirmText="Aceptar y cerrar"
          cancelText="Cancelar"
          onConfirm={() => setOpen(false)}
        >
          <Text variant="body">
            Cuando <code>persistent</code> está activo, hacer clic fuera del modal (o presionar{' '}
            <code>Escape</code> / <code>Ctrl+X</code>) no lo cierra: aplica una sacudida visual
            suave y muestra un mensaje informativo dentro del modal.
          </Text>
        </Modal>
      </div>
    );
  },
};
