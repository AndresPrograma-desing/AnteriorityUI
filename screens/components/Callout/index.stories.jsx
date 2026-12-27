import React, { useState } from 'react';
import Callout from './index';
import Button from '../Button/index';
import Text from '../Text/index';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/Callout',
  component: Callout,
};

export const AvisoCompacto = {
  args: {
    variant: 'warning',
    icon: 'Lock',
    children: 'No podés cerrar este modal haciendo clic afuera. Completá o cancelá con los botones inferiores.',
  },
};

export const FlushBanner = {
  args: {
    variant: 'warning',
    icon: 'Lock',
    flush: true,
    children: 'No podés cerrar este modal haciendo clic afuera. Completá o cancelá con los botones inferiores.',
  },
};

export const Info = {
  args: {
    variant: 'info',
    title: 'Dato útil',
    children: 'Podés invitar a más miembros del equipo desde **Configuración → Equipo**.',
  },
};

export const Warning = {
  args: {
    variant: 'warning',
    title: 'Advertencia',
    children: 'Esta acción afecta a **todos los usuarios** del workspace. Revisá los cambios antes de confirmar.',
  },
};

export const Danger = {
  args: {
    variant: 'danger',
    title: 'Error al guardar',
    children: 'No se pudo conectar con el servidor. Verificá tu conexión e intentá nuevamente.',
  },
};

export const Success = {
  args: {
    variant: 'success',
    title: 'Listo',
    children: 'Los cambios se guardaron correctamente.',
  },
};

export const Neutral = {
  args: {
    variant: 'neutral',
    title: 'Nota',
    children: 'Este es un aviso sin color asociado a ningún estado en particular.',
  },
};

export const MarkdownCompleto = {
  args: {
    variant: 'warning',
    title: 'Antes de continuar',
    children: `Revisá los siguientes puntos:

- La migración **no es reversible**
- Hacé un backup desde \`Configuración → Backups\`
- Más info en la [documentación oficial](https://example.com/docs)

\`\`\`js
await db.migrate({ dryRun: false });
\`\`\`
`,
  },
};

export const ConAcciones = {
  args: {
    variant: 'danger',
    title: 'Eliminar cuenta',
    children: 'Esta acción es permanente y no se puede deshacer.',
    actions: (
      <>
        <Button size="small" variant={Button.VARIANTS.DANGER}>Eliminar</Button>
        <Button size="small" variant={Button.VARIANTS.GHOST}>Cancelar</Button>
      </>
    ),
  },
};

export const Cerrable = {
  args: {
    variant: 'info',
    title: 'Nueva función disponible',
    children: 'Ahora podés exportar tus reportes en formato CSV.',
    onClose: () => console.log('cerrado'),
  },
};

export const ConTimestamp = {
  args: {
    variant: 'neutral',
    title: 'Nueva cita agendada',
    children: 'Se agendó una cita para el 08/10/2026 a las 15:00.',
    timestamp: 'Hace 5 minutos',
  },
};

// Título y cuerpo con strings largos sin espacios (emails, URLs) en un contenedor angosto: el
// texto debe partirse dentro de la tarjeta en vez de desbordarla.
export const TextoLargoSinEspacios = {
  args: {
    variant: 'info',
    title: 'dev.demo@example.com',
    children: '@maria.demo@example.com',
    timestamp: '15:36',
  },
  decorators: [
    (Story) => (
      <div style={{ width: 260 }}>
        <Story />
      </div>
    ),
  ],
};

export const ClickableConOnClick = {
  args: {
    variant: 'neutral',
    title: 'Click para ver el detalle',
    children: 'Esta notificación ejecuta una función al hacer click (ej. navegar con react-router).',
    timestamp: 'Hace 1 hora',
    onClick: () => console.log('onClick disparado'),
  },
};

export const ClickableConHref = {
  args: {
    variant: 'neutral',
    title: 'Click para abrir el link',
    children: 'Esta notificación se renderiza como <a> real (soporta Ctrl+click, abrir en pestaña nueva, etc).',
    timestamp: 'Ayer',
    href: '#destino',
  },
};

export const ColoresPersonalizados = {
  args: {
    variant: 'info',
    title: 'Con colores custom',
    children: 'Los colores de fondo, borde, ícono y texto se pueden pisar sin perder la paleta del variant.',
    bgColor: '#f5f3ff',
    borderColor: '#ddd6fe',
    textColor: '#6d28d9',
    iconColor: '#7c3aed',
  },
};

export const TemaOscuro = {
  render: () => (
    <div style={{ backgroundColor: '#0b1120', padding: '1rem', borderRadius: 12, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <Callout theme="dark" variant="warning" icon="Lock">
        No podés cerrar este modal haciendo clic afuera. Completá o cancelá con los botones inferiores.
      </Callout>
      <Callout theme="dark" variant="info" title="Actualización disponible">
        Hay una nueva versión lista para instalar.
      </Callout>
      <Callout theme="dark" variant="success">
        Cambios sincronizados correctamente.
      </Callout>
      <Callout theme="dark" variant="danger">
        No se pudo conectar con el servidor.
      </Callout>
    </div>
  ),
};

const calloutJsonConfig = {
  variant: 'warning',
  theme: 'light',
  header: {
    title: 'Horario especial',
    icon: 'Clock',
  },
  text: 'Este aviso se configura íntegramente desde un objeto JSON servido por API/DB.',
  timestamp: 'Actualizado hace 2 min',
  actions: [
    { id: 'ver_mas', label: 'Ver detalle', variant: 'outline', action: 'view_detail' },
  ],
};

export const ConfigurablePorJson = {
  render: () => {
    const [lastAction, setLastAction] = useState('Sin interacciones aún');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxWidth: 520 }}>
        <JsonSchemaPreview
          schema={calloutJsonConfig}
          title="Callout — Configuración JSON UI"
          buttonLabel="Ver JSON de ejemplo"
          description="Ejemplo de uiConfig procesado por common/ui-config"
        />
        <Callout
          uiConfig={calloutJsonConfig}
          onAction={(action) => setLastAction(`onAction("${action}")`)}
          onClose={() => setLastAction('onClose()')}
        />
        <Text variant="caption">{lastAction}</Text>
      </div>
    );
  },
};
