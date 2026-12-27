import { useState } from 'react';
import { Activity, ClipboardList, Home, FileText, Settings, Users, LogOut, User, FilterXIcon } from 'lucide-react';
import ProSidebar from './index';
import SegmentedControl from '../SegmentedControl/index';
import Text from '../Text/index';
import JsonSchemaPreview from '../../../.storybook/components/JsonSchemaPreview/index';

export default {
  title: 'Components/Sidebar',
  component: ProSidebar,
};

const groups = [
  {
    title: 'General',
    items: [
      { id: 'home', label: 'Inicio', icon: Home },
      { id: 'docs', label: 'Documentos', icon: FileText, badge: 'GET', badgeType: 'get' },
      { id: 'team', label: 'Equipo', icon: Users, isOwner: true, isShared: true },
    ],
  },
  {
    title: 'Configuración',
    items: [
      { id: 'settings', label: 'Ajustes', icon: Settings, pinned: true },
    ],
  },
];

const userMenuItems = [
  { id: 'profile', label: 'Mi perfil', icon: User, onClick: () => console.log('profile clicked') },
  { id: 'logout', label: 'Cerrar sesión', icon: LogOut, variant: 'danger', onClick: () => console.log('logout clicked') },
];

const userMenuLinks = [
  { id: 'privacy', label: 'Política de Privacidad', link: 'https://example.com/privacidad' },
  { id: 'terms', label: 'Términos del Servicio', link: 'https://example.com/terminos' },
];

const userFooterAction = {
  icon: Settings,
  tooltip: 'Configuración',
  onClick: () => console.log('settings clicked'),
};

const SidebarWithState = (args) => {
  const [activeId, setActiveId] = useState(args.activeId ?? groups[0].items[0].id);
  return (
    <div style={{ height: 600 }}>
      <ProSidebar
        {...args}
        activeId={activeId}
        onSelect={(item) => setActiveId(item.id)}
      />
    </div>
  );
};

export const Default = {
  render: (args) => <SidebarWithState {...args} />,
  args: {
    groups,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
    userMenuLinks,
    userFooterAction,
  },
};

const SidebarWithFilterState = (args) => {
  const [activeId, setActiveId] = useState(groups[0].items[0].id);
  const [currentFilter, setCurrentFilter] = useState('recent');

  return (
    <div style={{ height: 600 }}>
      <ProSidebar
        {...args}
        activeId={activeId}
        onSelect={(item) => setActiveId(item.id)}
        currentFilter={currentFilter}
        onFilterChange={(filterKey) => {
          console.log('Filtro cambiado a:', filterKey);
          setCurrentFilter(filterKey);
        }}
        filterIcon={FilterXIcon}
        filterPopoverBg="#000000ff"
        filterPopoverTextColor="#c2c2c4ff"
        filterPopoverActiveTextColor="#ffffffff"
        filterBtnActiveColor="#735bfcff"
        filterPopoverTitleColor="#ffffffff"
      />
    </div>
  );
};

export const WithFilter = {
  render: (args) => <SidebarWithFilterState {...args} />,
  args: {
    groups,
    enableFilter: true,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
  },
  parameters: {
    docs: {
      description: {
        story: 'Muestra el componente con la prop `enableFilter={true}` activada, permitiendo desplegar el popover para alternar entre los filtros de Fecha, Nombre (A-Z) y Más reciente.',
      },
    },
  },
};

export const WithItemActions = {
  render: (args) => <SidebarWithState {...args} />,
  args: {
    groups,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
    onItemEdit: (item) => console.log('edit', item),
    onItemDelete: (item) => console.log('delete', item),
    onItemPin: (item) => console.log('pin', item),
    onItemCollaborators: (item) => console.log('collaborators', item),
    onReorderItems: (orderedIds) => console.log('reordered', orderedIds),
  },
};

// Handlers asíncronos: al confirmar "Eliminar" o al elegir "Editar", la opción muestra un
// spinner durante 1.5s antes de cerrar el menú. Los ítems compartidos sin ser dueño muestran
// "Salir" con su propio popover de confirmación.
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const groupsForAsyncActions = [
  {
    title: 'Proyectos',
    items: [
      { id: 'gub', label: 'Proyecto-API', icon: FileText, isOwner: true, isShared: true },
      { id: 'portal', label: 'Portal Demo', icon: FileText, isOwner: false, isShared: true },
      { id: 'anterior', label: 'AnteriorityUI', icon: FileText, isOwner: true, pinned: true },
    ],
  },
];

export const WithAsyncItemActions = {
  render: (args) => <SidebarWithState {...args} />,
  args: {
    groups: groupsForAsyncActions,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
    onItemEdit: async (item) => {
      console.log('edit (async)', item);
      await wait(1500);
    },
    onItemDelete: async (item) => {
      console.log('delete (async)', item);
      await wait(1500);
    },
    onItemPin: (item) => console.log('pin', item),
    onItemCollaborators: (item) => console.log('collaborators', item),
  },
};

export const Loading = {
  render: (args) => <SidebarWithState {...args} />,
  args: {
    groups: [],
    loading: true,
    skeletonItems: 8,
    user: { email: 'jane.doe@example.com' },
  },
};

export const NotCollapsible = {
  render: (args) => <SidebarWithState {...args} />,
  args: {
    groups,
    collapsible: false,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
  },
};

const groupsWithSubItems = [
  {
    title: 'General',
    items: [
      { id: 'home', label: 'Inicio', icon: Home },
      {
        id: 'vaccines',
        label: 'Vacunas',
        icon: Activity,
        subItems: [
          { id: 'vaccines-view', label: 'Ver vacunas' },
          { id: 'vaccines-create', label: 'Crear vacuna' },
          { id: 'vaccines-pending', label: 'Vacunas pendientes' },
          { id: 'vaccines-batches', label: 'Lotes de vacunas' },
        ],
      },
      { id: 'prescriptions', label: 'Gestión de Recetas', icon: ClipboardList },
    ],
  },
];

export const WithSubItems = {
  render: (args) => <SidebarWithState {...args} />,
  args: {
    groups: groupsWithSubItems,
    activeId: 'vaccines-view',
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
  },
};

const MobileDrawerDemo = (args) => {
  const [activeId, setActiveId] = useState(groups[0].items[0].id);
  const [isMobileOpen, setIsMobileOpen] = useState(true);
  return (
    <div style={{ height: 600 }}>
      <button
        type="button"
        onClick={() => setIsMobileOpen(true)}
        style={{ padding: '8px 14px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}
      >
        Abrir menú
      </button>
      <ProSidebar
        {...args}
        activeId={activeId}
        onSelect={(item) => setActiveId(item.id)}
        isMobileOpen={isMobileOpen}
        onCloseMobile={() => setIsMobileOpen(false)}
        filterIcon={FilterXIcon}
        filterPopoverBg="#000000ff"
        filterPopoverTextColor="#c2c2c4ff"
        filterPopoverActiveTextColor="#ffffffff"
        filterBtnActiveColor="#735bfcff"
        filterPopoverTitleColor="#ffffffff"
      />
    </div>
  );
};

export const MobileDrawer = {
  render: (args) => <MobileDrawerDemo {...args} />,
  args: {
    groups,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
    userMenuLinks,
    filterIcon:{FilterXIcon},
    filterPopoverBg:"#000000ff",
    filterPopoverTextColor:"#c2c2c4ff",
    filterPopoverActiveTextColor:"#ffffffff",
    filterBtnActiveColor:"#735bfcff",
    filterPopoverTitleColor:"#ffffffff",
  },
  parameters: {
    docs: {
      description: {
        story: 'Controlado desde el consumidor vía `isMobileOpen`/`onCloseMobile` (ver botón "Abrir menú" arriba). El drawer deslizante con backdrop y botón de cerrar solo aplica por debajo de 767px de viewport — en pantallas más anchas estas props no tienen efecto visual y el Sidebar se ve igual que `Default`; achicar la ventana del navegador para ver el comportamiento real.',
      },
    },
  },
};

const PRO_SIDEBAR_JSON_CONFIG = {
  filter: {
    enabled: true,
    title: 'Ordenar ítems',
    icon: 'ArrowUpDown',
    selectionMode: 'single',
    options: [
      { id: 'recent', label: 'Más reciente', icon: 'Clock' },
      { id: 'name', label: 'Nombre (A-Z)', icon: 'ArrowDownAZ' },
      {
        id: 'audit',
        label: 'Última auditoría',
        icon: 'Shield',
        access: { roles: ['admin'], mode: 'disable', tooltip: 'Solo disponible para Admin' },
      },
    ],
  },
  itemActions: [
    {
      id: 'edit',
      label: 'Editar',
      icon: 'Pencil',
      action: 'edit',
      access: { roles: ['admin', 'editor'], mode: 'hide' },
    },
    {
      id: 'pin',
      label: 'Fijar / Desfijar',
      icon: 'Pin',
      action: 'pin',
    },
    {
      id: 'duplicate',
      label: 'Duplicar',
      icon: 'Copy',
      action: 'duplicate',
      access: { roles: ['admin', 'editor'], mode: 'disable', tooltip: 'Solo editores o admins' },
    },
    {
      id: 'delete',
      label: 'Eliminar',
      icon: 'Trash2',
      action: 'delete',
      danger: true,
      access: { roles: ['admin'], mode: 'hide' },
      confirm: {
        title: '¿Eliminar este elemento?',
        message: 'Esta acción no se puede deshacer.',
        confirmText: 'Eliminar',
      },
    },
  ],
  user: {
    email: 'jane.doe@anteriority.dev',
    name: 'Jane Doe',
  },
  userMenuItems: [
    { id: 'profile', label: 'Mi perfil', icon: 'User', action: 'open_profile' },
    {
      id: 'billing-plan',
      label: 'Plan y facturación',
      icon: 'CreditCard',
      action: 'open_billing',
      access: { roles: ['admin'], mode: 'disable', tooltip: 'Solo administradores' },
    },
    { id: 'logout', label: 'Cerrar sesión', icon: 'LogOut', variant: 'danger', action: 'logout' },
  ],
  userMenuLinks: [
    { id: 'privacy', label: 'Política de Privacidad', href: 'https://example.com/privacidad' },
    { id: 'terms', label: 'Términos del Servicio', href: 'https://example.com/terminos' },
  ],
  userFooterAction: {
    icon: 'Settings',
    tooltip: 'Ajustes de cuenta',
    action: 'open_account_settings',
  },
  sections: [
    {
      id: 'general',
      label: 'General',
      items: [
        {
          id: 'dashboard',
          label: 'Dashboard',
          icon: 'LayoutDashboard',
          href: '#dashboard',
          pinned: true,
        },
        {
          id: 'api-keys',
          label: 'Claves API (oculto sin permiso)',
          icon: 'KeyRound',
          href: '#api-keys',
          badge: { label: 'Solo Admin', tone: 'danger' },
          access: {
            roles: ['admin'],
            mode: 'hide',
          },
        },
        {
          id: 'reports',
          label: 'Reportes',
          icon: 'BarChart3',
          href: '#reports',
          badge: { label: 'Nuevo', tone: 'info' },
          access: {
            permissions: ['reports:read'],
            mode: 'disable',
            tooltip: 'Requiere permiso reports:read',
          },
        },
        {
          id: 'billing',
          label: 'Facturación',
          icon: 'CreditCard',
          href: '#billing',
          badge: { label: 'Pro', tone: 'warning' },
          access: {
            roles: ['admin', 'finance'],
            permissions: ['billing:manage'],
            match: 'any',
            mode: 'disable',
            tooltip: 'Disponible solo para rol admin/finance o permiso billing:manage',
          },
        },
      ],
    },
    {
      id: 'operations',
      label: 'Operaciones',
      access: {
        roles: ['admin', 'editor'],
        match: 'any',
        mode: 'hide',
      },
      items: [
        {
          id: 'projects',
          label: 'Proyectos',
          icon: 'FolderKanban',
          href: '#projects',
          badge: { label: '12', tone: 'success' },
        },
        {
          id: 'deploy',
          label: 'Despliegues',
          icon: 'Rocket',
          href: '#deploy',
          badge: { label: 'Crítico', tone: 'danger' },
          access: {
            roles: ['admin'],
            permissions: ['deploy:prod'],
            match: 'all',
            mode: 'disable',
            tooltip: 'Requiere rol admin Y permiso deploy:prod (match: all)',
          },
        },
      ],
    },
    {
      id: 'admin',
      label: 'Administración',
      access: {
        roles: ['admin'],
        mode: 'hide',
      },
      items: [
        {
          id: 'users',
          label: 'Usuarios y roles',
          icon: 'Shield',
          href: '#users',
          badge: { label: 'Admin', tone: 'neutral' },
        },
        {
          id: 'audit',
          label: 'Auditoría',
          icon: 'ScrollText',
          href: '#audit',
        },
      ],
    },
  ],
};

const ROLE_PRESETS = {
  admin: {
    label: 'Admin completo',
    roles: ['admin'],
    permissions: ['reports:read', 'billing:manage', 'deploy:prod'],
  },
  editor: {
    label: 'Editor',
    roles: ['editor'],
    permissions: ['reports:read'],
  },
  viewer: {
    label: 'Viewer (básico)',
    roles: ['viewer'],
    permissions: [],
  },
};

export const ConfiguracionJsonYPermisos = {
  render: () => {
    const [presetKey, setPresetKey] = useState('editor');
    const [themeMode, setThemeMode] = useState('light');
    const [activeId, setActiveId] = useState('dashboard');
    const [currentFilter, setCurrentFilter] = useState('recent');
    const [lastEvent, setLastEvent] = useState('Probá click derecho en un ítem, el filtro arriba o el menú de usuario abajo...');
    const current = ROLE_PRESETS[presetKey];

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <SegmentedControl
            size="small"
            value={presetKey}
            onChange={setPresetKey}
            options={Object.entries(ROLE_PRESETS).map(([key, p]) => ({
              value: key,
              label: p.label,
            }))}
          />
          <SegmentedControl
            size="small"
            value={themeMode}
            onChange={setThemeMode}
            options={[
              { value: 'light', label: 'Claro' },
              { value: 'dark', label: 'Oscuro' },
            ]}
          />
          <JsonSchemaPreview
            schema={{ ...PRO_SIDEBAR_JSON_CONFIG, theme: themeMode }}
            data={{
              userRoles: current.roles,
              userPermissions: current.permissions,
              activeId,
              currentFilter,
              theme: themeMode,
            }}
            title="ProSidebar — JSON completo (sections + filter + itemActions + userMenu)"
            buttonLabel="Ver JSON de ejemplo"
            description="Ejemplo completo de ProSidebarConfig: secciones, filtro, menú contextual (click derecho) y menú de usuario, todo sobre MenuPopover con reglas access y tema claro/oscuro."
          />
        </div>
        <Text variant="caption">
          Roles: {current.roles.join(', ') || 'ninguno'} · Permisos: {current.permissions.join(', ') || 'ninguno'} · Evento: {lastEvent}
        </Text>
        <div style={{ height: 560 }}>
          <ProSidebar
            config={PRO_SIDEBAR_JSON_CONFIG}
            theme={themeMode}
            userRoles={current.roles}
            userPermissions={current.permissions}
            activeId={activeId}
            currentFilter={currentFilter}
            onFilterChange={(next) => {
              setCurrentFilter(next);
              setLastEvent(`filter -> ${next ?? 'ninguno'}`);
            }}
            onSelect={(item, e) => {
              e?.preventDefault?.();
              setActiveId(item.id);
              setLastEvent(`select("${item.id}")`);
            }}
            onAction={(action, ctx) => {
              setLastEvent(`onAction("${action}"${ctx?.item ? `, item="${ctx.item.id}"` : ''})`);
            }}
          />
        </div>
      </div>
    );
  },
};