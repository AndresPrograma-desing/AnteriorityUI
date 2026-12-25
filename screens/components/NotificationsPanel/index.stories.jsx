import React, { useState } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import Button from '../Button/index';
import SegmentedControl from '../SegmentedControl/index';
import Text from '../Text/index';
import NotificationsPanel from './index';

export default {
  title: 'Components/NotificationsPanel',
  component: NotificationsPanel,
};

// Datos ficticios inventados para Storybook (proyectos, despliegues, equipo y facturación).
const sampleNotifications = [
  {
    id: 'evt-1',
    category: 'Despliegue',
    variant: 'success',
    title: 'Versión publicada en producción',
    code: '[REL-2026-84F2A1]',
    message: 'El paquete de servicios principales terminó sin incidentes en la región sur.',
    timestamp: 'hace 8 min',
    actionLabel: 'Ver resumen',
    onAction: () => console.log('ver resumen despliegue'),
    read: false,
  },
  {
    id: 'evt-2',
    category: 'Despliegue',
    variant: 'info',
    title: 'Copia de respaldo completada',
    code: '[BKP-2026-19C04E]',
    message: 'Se archivó el snapshot diario de la base principal con verificación íntegra.',
    timestamp: '14 oct, 19:40',
    actionLabel: 'Ver detalle',
    onAction: () => console.log('ver detalle respaldo'),
    read: true,
  },
  {
    id: 'evt-3',
    category: 'Atención',
    variant: 'warning',
    title: 'Aprobación de presupuesto pendiente',
    code: '[FIN-2026-70B312]',
    message: 'Falta confirmación del responsable financiero para liberar la orden trimestral.',
    timestamp: '13 oct, 11:25',
    actionLabel: 'Revisar solicitud',
    onAction: () => console.log('revisar solicitud'),
    read: false,
  },
  {
    id: 'evt-4',
    category: 'Seguridad',
    variant: 'danger',
    title: 'Nuevo acceso desde dispositivo desconocido',
    code: '[SEC-2026-55D901]',
    message: 'Se detectó un inicio de sesión desde Montevideo. Confirmá si reconocés esta actividad.',
    timestamp: '12 oct, 22:10',
    actionLabel: 'Verificar sesión',
    onAction: () => console.log('verificar sesion'),
    read: false,
  },
  {
    id: 'evt-5',
    category: 'Equipo',
    variant: 'neutral',
    title: 'Nuevo comentario en tablero de diseño',
    code: '[PRJ-2026-30A118]',
    message: 'Valeria dejó observaciones sobre los componentes de navegación móvil.',
    timestamp: '11 oct, 16:05',
    actionLabel: 'Abrir hilo',
    onAction: () => console.log('abrir hilo'),
    read: true,
  },
  {
    id: 'evt-6',
    category: 'Reportes',
    variant: 'info',
    title: 'Informe mensual de métricas listo',
    code: '[REP-2026-09E774]',
    message: 'Ya podés consultar la evolución de tiempos de respuesta y uso por módulo.',
    timestamp: '10 oct, 09:00',
    actionLabel: 'Abrir reporte',
    onAction: () => console.log('abrir reporte'),
    read: true,
  },
];

// Maqueta interactiva: contador de nuevas, marcar individual (✓) y global, descartar (×)
// y botón inferior "Ver todas las notificaciones (N) →" que expande el listado dentro de ScrollBar.
export const Default = {
  render: (args) => {
    const [items, setItems] = useState(sampleNotifications);
    return (
      <NotificationsPanel
        {...args}
        notifications={items}
        maxVisible={3}
        onMarkAsRead={(id) =>
          setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
        }
        onMarkAllRead={() =>
          setItems((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onDismiss={(id) =>
          setItems((prev) => prev.filter((n) => n.id !== id))
        }
        onSettingsClick={() => console.log('abrir configuración de alertas')}
      />
    );
  },
};

// Simulación del panel desplegado bajo la campana de una barra superior (con flecha superior).
export const PopoverDesdeCampana = {
  render: () => {
    const [open, setOpen] = useState(true);
    const [items, setItems] = useState(sampleNotifications);
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 440,
            maxWidth: '100%',
            height: 52,
            borderRadius: 12,
            background: '#1e3350',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Button
            variant={Button.VARIANTS.GHOST}
            color="#e2e8f0"
            style={{
              width: 36,
              height: 36,
              minWidth: 36,
              padding: 0,
              borderRadius: 9,
              backgroundColor: 'rgba(255, 255, 255, 0.12)',
            }}
            ToolTip="Notificaciones"
            aria-label="Abrir notificaciones"
            onClick={() => setOpen((v) => !v)}
          >
            <Bell size={18} />
          </Button>
        </div>

        {open && (
          <NotificationsPanel
            showArrow
            arrowAlign="center"
            notifications={items}
            maxVisible={3}
            onMarkAsRead={(id) =>
              setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
            }
            onMarkAllRead={() =>
              setItems((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onDismiss={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
            onSettingsClick={() => console.log('configuración')}
          />
        )}
      </div>
    );
  },
};

// Payload JSON completo con la estructura opcional `{ meta, items }` (datos 100% inventados).
const sampleJsonPayload = {
  meta: {
    totalCount: 18,
    unreadCount: 2,
  },
  items: [
    {
      id: 'srv-001',
      read: false,
      dismissible: true,
      timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
      banner: {
        tone: 'success',
        color: '#230ee2ff',
      },
      badge: {
        label: 'DESPLIEGUE',
        tone: 'success',
        color: '#4008daff',
      },
      title: 'Release publicado',
      referenceCode: 'REL-2026-84F2A1',
      message: 'Todos los nodos de la región sur respondieron correctamente.',
      actions: [
        {
          id: 'act-rel-1',
          label: 'Ver resumen',
          href: '/releases/REL-2026-84F2A1',
        },
      ],
    },
    {
      id: 'srv-002',
      read: true,
      dismissible: true,
      timestamp: '2026-12-11T21:01:00Z',
      banner: {
        tone: 'neutral',
      },
      badge: {
        label: 'RESPALDO',
        tone: 'neutral',
      },
      title: 'Snapshot archivado',
      referenceCode: 'BKP-2026-19C04E',
      message: 'Copia diaria verificada y guardada en almacenamiento frío.',
      actions: [
        {
          id: 'act-bkp-2',
          label: 'Ver detalle',
          href: '/backups/BKP-2026-19C04E',
        },
      ],
    },
    {
      id: 'srv-003',
      read: false,
      dismissible: true,
      timestamp: '2026-12-10T14:15:00Z',
      banner: {
        tone: 'warning',
        color: '#D97706',
      },
      badge: {
        label: 'ATENCIÓN',
        tone: 'warning',
        color: '#D97706',
      },
      title: 'Aprobación pendiente',
      referenceCode: 'FIN-2026-70B312',
      message: 'Se requiere validación del líder de área para liberar el presupuesto.',
      actions: [
        {
          id: 'act-fin-3',
          label: 'Revisar solicitud',
          href: '/presupuestos/FIN-2026-70B312',
        },
      ],
    },
  ],
};

// Carga directa desde el JSON `{ meta: { totalCount, unreadCount }, items: [...] }`.
export const DesdeJSON = {
  render: () => {
    const [lastAction, setLastAction] = useState('');
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-start' }}>
        <NotificationsPanel
          data={sampleJsonPayload}
          allowMarkAsRead
          onSettingsClick={() => setLastAction('Ajustes abiertos')}
          onActionClick={(action, item) =>
            setLastAction(`Acción "${action.label}" (${action.href}) en ${item.id}`)
          }
          onViewAll={({ totalCount }) => setLastAction(`Ver todas las notificaciones (${totalCount})`)}
        />
        {lastAction && (
          <div style={{ fontSize: 12, color: '#475569' }}>Último evento: {lastAction}</div>
        )}
      </div>
    );
  },
};

// Tema oscuro completo usando únicamente las props de color del componente y de cada botón.
export const TemaOscuro = {
  render: () => {
    const [items, setItems] = useState(sampleNotifications);
    return (
      <div style={{ background: '#070b14', padding: 24, borderRadius: 16, display: 'inline-block' }}>
        <NotificationsPanel
          notifications={items}
          maxVisible={3}
          bgColor="#0f172a"
          borderColor="#1e293b"
          dividerColor="#1e293b"
          titleColor="#f1f5f9"
          itemTitleColor="#f8fafc"
          textColor="#cbd5e1"
          mutedTextColor="#94a3b8"
          iconColor="#e2e8f0"
          unreadBgColor="rgba(30, 41, 59, 0.55)"
          itemHoverBgColor="rgba(51, 65, 85, 0.45)"
          accentColor="#60a5fa"
          actionLinkColor="#60a5fa"
          chipBgColor="#1e293b"
          chipTextColor="#e2e8f0"
          codeChipBgColor="#1e293b"
          codeChipTextColor="#e2e8f0"
          codeChipBorderColor="#334155"
          markAllBgColor="rgba(30, 41, 59, 0.7)"
          markAllTextColor="#f1f5f9"
          markAllBorderColor="#334155"
          markAllHoverBgColor="rgba(51, 65, 85, 0.8)"
          settingsBgColor="rgba(30, 41, 59, 0.7)"
          settingsIconColor="#e2e8f0"
          settingsBorderColor="#334155"
          viewAllBgColor="rgba(30, 41, 59, 0.5)"
          viewAllTextColor="#f1f5f9"
          viewAllBorderColor="#334155"
          viewAllHoverBgColor="rgba(51, 65, 85, 0.7)"
          markReadTextColor="#cbd5e1"
          dismissIconColor="#94a3b8"
          onMarkAsRead={(id) =>
            setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
          }
          onMarkAllRead={() =>
            setItems((prev) => prev.map((n) => ({ ...n, read: true })))
          }
          onDismiss={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
          onSettingsClick={() => console.log('ajustes oscuros')}
        />
      </div>
    );
  },
};

// Modo no controlado con `allowMarkAsRead` y props reenviadas a los hijos (`unreadChipProps`, `codeChipProps`).
export const ConPassthroughsYLocaleEn = {
  args: {
    locale: 'en',
    allowMarkAsRead: true,
    maxVisible: 2,
    notifications: [
      {
        id: 'en-1',
        category: 'Build',
        variant: 'success',
        title: 'Pipeline finished cleanly',
        code: '[CI-2026-411]',
        message: 'All verification artifacts were generated without warnings.',
        timestamp: '5m ago',
        actionLabel: 'Inspect logs',
        onAction: () => console.log('inspect logs'),
        read: false,
      },
      {
        id: 'en-2',
        category: 'Review',
        variant: 'warning',
        title: 'Changes requested on module',
        code: '[PR-2026-908]',
        message: 'Two teammates suggested adjustments before merging.',
        timestamp: 'Yesterday',
        actionLabel: 'Open review',
        onAction: () => console.log('open review'),
        read: false,
      },
      {
        id: 'en-3',
        category: 'Billing',
        variant: 'neutral',
        title: 'Monthly statement ready',
        code: '[INV-2026-042]',
        message: 'Your workspace summary for this period is available.',
        timestamp: '2 days ago',
        actionLabel: 'Download PDF',
        onAction: () => console.log('download pdf'),
        read: true,
      },
    ],
    unreadChipProps: { bgColor: '#dbeafe', textColor: '#1d4ed8' },
    codeChipProps: { radius: 999 },
    onSettingsClick: () => console.log('settings'),
  },
};

export const Empty = {
  args: {
    notifications: [],
  },
};

export const EmptyCustom = {
  args: {
    title: 'Bandeja de alertas',
    emptyTitle: 'Todo al día',
    emptyMessage: 'No hay novedades pendientes por revisar en este momento.',
    emptyIconSize: 52,
    emptyIconColor: '#38bdf8',
    notifications: [],
  },
};

export const LoadingSkeleton = {
  args: {
    notifications: sampleNotifications,
    isLoading: true,
    loadingType: 'skeleton',
    skeletonCount: 3,
  },
};

export const LoadingSpinner = {
  args: {
    notifications: sampleNotifications,
    isLoading: true,
    loadingType: 'spinner',
    loadingProps: { variant: 'prism-3d', color: '#7c3aed', text: 'Actualizando avisos...' },
  },
};

export const AsModal = {
  render: (args) => {
    const [open, setOpen] = useState(true);
    const [items, setItems] = useState(sampleNotifications);
    return open ? (
      <NotificationsPanel
        {...args}
        notifications={items}
        maxVisible={3}
        isModal
        onClose={() => setOpen(false)}
        onMarkAsRead={(id) =>
          setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
        }
        onMarkAllRead={() =>
          setItems((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onDismiss={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
      />
    ) : (
      <Button onClick={() => setOpen(true)}>Abrir notificaciones</Button>
    );
  },
};

// Muestra los nuevos slots `headerExtra`, `subHeader` (SegmentedControl + botón
// de actualizar) y `renderFooter` (pie libre con contexto), además del auto-disabled
// del botón "Marcar leído" al llegar a 0 no leídas aun con `onMarkAllRead`.
export const ConSubHeaderYFooterCustom = {
  render: () => {
    const [items, setItems] = useState(sampleNotifications);
    const [filter, setFilter] = useState('all');
    const [refreshCount, setRefreshCount] = useState(0);

    const filteredItems =
      filter === 'unread' ? items.filter((n) => !n.read) : items;
    const unreadCount = items.filter((n) => !n.read).length;

    return (
      <NotificationsPanel
        notifications={filteredItems}
        unreadCount={unreadCount}
        totalCount={items.length}
        headerExtra={
          <Button
            variant={Button.VARIANTS.GHOST}
            size={Button.SIZES.SMALL}
            color="transparent"
            ToolTip="Actualizar"
            aria-label="Actualizar notificaciones"
            onClick={() => setRefreshCount((c) => c + 1)}
            style={{
              minWidth: 30,
              width: 30,
              height: 30,
              padding: 0,
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              color: '#334155',
            }}
          >
            <RefreshCw size={14} />
          </Button>
        }
        subHeader={
          <>
            <SegmentedControl
              size="small"
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: `Todas (${items.length})` },
                { value: 'unread', label: `No leídas (${unreadCount})` },
              ]}
            />
            <Text variant="caption" color="#64748b">
              {refreshCount > 0 ? `Actualizado ×${refreshCount}` : 'Al día'}
            </Text>
          </>
        }
        renderFooter={({ unreadCount: pending, totalCount: total }) => (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <Text variant="caption" color="#64748b">
              {pending} sin leer de {total}
            </Text>
            <Button
              variant={Button.VARIANTS.OUTLINE}
              size={Button.SIZES.SMALL}
              onClick={() => setItems(sampleNotifications)}
            >
              Restaurar demo
            </Button>
          </div>
        )}
        onMarkAsRead={(id) =>
          setItems((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
        }
        onMarkAllRead={() =>
          setItems((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onDismiss={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
        onSettingsClick={() => console.log('configurar notificaciones')}
      />
    );
  },
};
