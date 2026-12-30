# Documentación de componentes — anteriority-ui

Referencia detallada de uso de cada componente de la librería (props, ejemplos, notas). Para instalación y setup del proyecto, ver [README.md](README.md). Para convenciones internas (patrón de colores, estructura de carpetas), ver [CLAUDE.md](CLAUDE.md).

---

## Skill para la IA del proyecto consumidor

La librería incluye una **skill agnóstica para agentes de código** que enseña a Claude Code, Codex u otro agente del proyecto consumidor a usar los componentes como están pensados: setup, qué componente usar para cada caso, cómo importar, dónde leer las props exactas y las reglas de color y de API. Está en el repo en `skill/anteriority-ui/SKILL.md` y viaja dentro del paquete publicado, en `node_modules/anteriority-ui/skill/anteriority-ui/SKILL.md`.

### Instalación

Los agentes no deben depender de leer skills desde `node_modules`. Por eso hay que copiarla una vez, desde la **raíz del proyecto consumidor**; el comando crea `.claude/skills/anteriority-ui/` para Claude Code y `.agents/skills/anteriority-ui/` para Codex:

```bash
pnpm anteriority-ui-install-skill
# o: npx anteriority-ui-install-skill
```

Resultado: dos copias sincronizadas dentro del proyecto consumidor. El comando:

- Usa como destino la carpeta desde donde se ejecuta (`INIT_CWD` de pnpm/npm, o el cwd actual).
- Acepta otra carpeta como argumento: `pnpm anteriority-ui-install-skill ../otro-proyecto`.
- Borra la copia anterior antes de copiar, así que nunca quedan archivos de versiones viejas.
- Requiere que la librería esté instalada completa; si no encuentra la skill, termina con error y lo informa.

**Actualizar:** después de `pnpm update anteriority-ui`, volver a ejecutar el mismo comando. Claude Code y Codex toman la skill nueva en la próxima sesión (o al reiniciar).

**Verificar que quedó instalada:** existen `.claude/skills/anteriority-ui/SKILL.md` y `.agents/skills/anteriority-ui/SKILL.md`. Si el agente no la muestra, revisar que el archivo esté en la carpeta del proyecto que se abrió (no en la carpeta padre ni en `node_modules`) y reiniciar la sesión.

**Desinstalar:** borrar `.claude/skills/anteriority-ui/` y `.agents/skills/anteriority-ui/`.

### Qué contiene y qué no

- Setup mínimo (CSS base, `ThemeProvider`, dependencias opcionales por componente).
- Cómo importar (barrel, subpaths, íconos) y las trampas de nombres.
- Índice de componentes agrupado por caso de uso, para reutilizar en vez de reimplementar.
- Reglas de color (props `bgColor`, `textColor`, `iconColor`, `borderColor`, `accentColor`) y de configuración de API (`configureApiClient`).
- **No duplica las props de cada componente.** La skill indica a la IA que las busque en `node_modules/anteriority-ui/AnteriorityUI.md` (esta misma página), sección `### NombreComponente`. Por eso la documentación de props siempre corresponde a la versión instalada.

### Cómo se mantiene

Cuando se agrega, renombra o elimina un componente, se actualiza `skill/anteriority-ui/SKILL.md` en el mismo cambio (ver [CLAUDE.md](CLAUDE.md#skill-para-consumidores-skillanteriority-ui)). Los cambios de props solo requieren actualizar esta página, no la skill.

---

### Carousel

Carrusel de slides que puede mezclar **imágenes, videos, texto, markdown** y render propio (`render`). Transiciones `slide` (default), `fade` y `zoom` en CSS, con duración configurable. Navegación con flechas (`Button` de la librería), puntos, teclado (`←` `→`) y swipe. Autoplay opcional, pausado con el mouse encima. Responsive: ocupa el ancho del contenedor y la altura se controla con `height`.

**Import:**
```jsx
import { Carousel } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<Carousel
  height={320}
  slides={[
    { src: '/banner-1.jpg', alt: 'Promo', caption: 'Descuento de verano' },
    { src: '/clip.mp4', poster: '/clip.jpg' },
    { title: 'Aviso', content: 'Texto plano' },
    { content: '**Markdown** con [links](https://example.com)' },
    { render: ({ active }) => <MiWidget activo={active} /> },
  ]}
/>
```

**Tipo de cada slide** (campo `type` opcional):
- `image`: `src`, `alt`, `caption`. Sin `type`, un `src` que no termina en extensión de video se trata como imagen.
- `video`: `src` (`.mp4`, `.webm`, `.ogg`, `.mov` se detectan solos), `poster`, `muted` (default `true`), `caption`. Se pausa cuando el slide deja de estar activo.
- `text`: `title?`, `content` (texto plano).
- `markdown`: `title?`, `content` (markdown, vía `MarkdownContent`). Sin `type`, un slide con `content` se trata como markdown.
- `custom`: `render({ active, index })`, devuelve cualquier nodo de React. Sin `type`, un slide con `render` se trata como custom.

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| slides | array | `[]` | Lista de slides (ver tipos arriba). `id` opcional como key. |
| initialIndex | number | `0` | Slide inicial. |
| onChange | `(index, slide) => void` | — | Se llama cada vez que cambia el slide activo (no al montar). |
| autoPlay | boolean | `false` | Avanza solo cada `interval` ms. |
| interval | number | `5000` | Tiempo entre slides en autoplay (ms). |
| loop | boolean | `true` | Al llegar al último continúa con el primero, que entra desde el costado en la misma dirección (no retrocede por todos los slides). Con `false` las flechas se deshabilitan en los extremos. |
| pauseOnHover | boolean | `true` | Pausa el autoplay mientras el mouse está encima. |
| transition | `'slide'` \| `'fade'` \| `'zoom'` | `'slide'` | Tipo de transición entre slides. |
| transitionDuration | number | `450` | Duración de la transición (ms). Con `prefers-reduced-motion` se desactiva. |
| height | number \| string | `320` | Alto del carrusel. Número = px; string = cualquier valor CSS (ej. `'clamp(200px, 40vh, 480px)'`). |
| showArrows | boolean | `true` | Muestra las flechas prev/next (solo si hay más de un slide). |
| showDots | boolean | `true` | Muestra los puntos de posición (solo si hay más de un slide). |
| keyboard | boolean | `true` | Navegación con `←` / `→` cuando el carrusel tiene el foco. |
| swipe | boolean | `true` | Swipe horizontal (mouse o touch) para cambiar de slide. |
| arrowLabels | `{ prev?, next? }` | `{ prev: 'Anterior', next: 'Siguiente' }` | Textos (aria-label / tooltip) de las flechas. |
| dotLabel | string | `'Ir al slide'` | Prefijo del aria-label de cada punto. |
| ariaLabel | string | `'Carrusel'` | Nombre accesible de la región. |
| bgColor | string | — | Fondo del carrusel y de los slides. |
| textColor | string | — | Color del texto de los slides de texto y markdown. |
| captionBgColor | string | — | Degradado de fondo detrás del `caption`. |
| captionTextColor | string | — | Color del texto del `caption`. |
| arrowColor | string | — | Color del ícono de las flechas. |
| arrowSize | number | `40` | Alto y ancho (px) de cada flecha. |
| arrowIconSize | number | `20` | Tamaño (px) del ícono de cada flecha. |
| arrowBgColor | string | — | Fondo circular de las flechas. |
| arrowBorderColor | string | — | Borde de las flechas. |
| arrowHoverBgColor | string | — | Fondo de las flechas al pasar el mouse. |
| dotColor | string | — | Color de los puntos inactivos. |
| dotActiveColor | string | — | Color del punto activo (y del foco de teclado). |
| imageProps | object | — | Props extra para cada `<img>` (ej. `{ loading: 'eager', className }`). |
| videoProps | object | — | Props extra para cada `<video>` (ej. `{ controls: false, loop: true }`). |
| markdownProps | object | — | Props extra para el `MarkdownContent` de los slides markdown (ej. `{ linkColor, openLinksInNewTab: false }`). |
| prevArrowProps / nextArrowProps | object | — | Props extra para cada `Button` de flecha (ej. `{ ToolTip: true }`). `disabled` se combina con el estado de `loop`. |
| className | string | `''` | Clase CSS adicional del contenedor. |
| style | object | — | Estilos inline del contenedor. |

**Notas:** Todos los slides se renderizan a la vez y se posicionan con `transform` / `opacity`; el video del slide inactivo queda cargado pero pausado. El swipe usa `pointer` events y se activa a partir de 50px. Los colores se pasan como variables CSS (`--carousel-*`) al contenedor; los `bgColor` / `textColor` de cada slide individual se hacen con `render` o `content` propio.

---

### ConfirmPopover

Popover flotante de confirmación (Cancelar / Confirmar) anclado en una posición fija del viewport, pensado para acciones destructivas junto a un menú o botón (ej. eliminar desde un menú contextual). A diferencia de `AlertModal` (modal centrado), no bloquea la pantalla. El título y el mensaje aceptan **markdown** (vía `MarkdownContent`).

**Import:**
```jsx
import { ConfirmPopover } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<ConfirmPopover
  open={open}
  position={{ top: 120, left: 240 }}
  danger
  title="¿Eliminar este elemento?"
  message="Se eliminará junto con su contenido. Esta acción **no se puede deshacer**."
  confirmText="Eliminar"
  onCancel={() => setOpen(false)}
  onConfirm={async () => { await deleteItem(id); setOpen(false); }}
/>
```

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| open | boolean | `true` | Si es `false`, no renderiza nada. |
| position | `{ top, left }` | `{ top: 0, left: 0 }` | Posición fija en el viewport (px). |
| title | string (markdown) | — | Título del popover. |
| message | string (markdown) | — | Cuerpo del popover. |
| confirmText | string | `'Confirmar'` | Texto del botón de confirmar. |
| cancelText | string | `'Cancelar'` | Texto del botón de cancelar. |
| danger | boolean | `false` | Variante peligrosa: el botón de confirmar usa `Button` `variant="danger"` (rojo por default). |
| confirmIcon | component (lucide) | — | Ícono del botón de confirmar (`Button` `icon`). |
| cancelIcon | component (lucide) | — | Ícono del botón de cancelar (`Button` `icon`). |
| buttonSize | `'small'` \| `'medium'` \| `'large'` | `'small'` | Tamaño de ambos botones (`Button` `size`). |
| confirmButtonProps | object | — | Props extra para el `Button` de confirmar (ej. `{ fullWidth: true, ToolTip: 'Borra el item' }`). Se aplican antes que las del popover: `onClick`, `loading` y `disabled` (cuando hay una confirmación en curso) siguen controlados por el popover. |
| cancelButtonProps | object | — | Props extra para el `Button` de cancelar. Mismo criterio que `confirmButtonProps`. |
| onConfirm | function | — | Se llama al confirmar. Si devuelve una promesa, el botón de confirmar entra en `loading` (spinner de `Button`) hasta que termine. Si falla, el popover queda abierto y el error se loguea. |
| onCancel | function | — | Se llama al cancelar, con el botón o con `Escape` (no con `Escape` mientras una confirmación está en curso). |
| bgColor | string | — | Fondo del popover. Sin prop: blanco. |
| borderColor | string | — | Borde del popover y del botón cancelar. |
| titleColor | string | — | Color del título. |
| textColor | string | — | Color del mensaje. |
| confirmBgColor | string | — | Fondo del botón de confirmar (pisa el rojo de `danger`). |
| confirmTextColor | string | — | Texto del botón de confirmar. |
| className | string | `''` | Clase CSS adicional. |
| style | object | — | Estilos inline adicionales. |

**Notas:** Se renderiza con `createPortal` en `document.body`. Acepta `ref` (apunta al contenedor del popover) para que el padre detecte clicks fuera. El cierre por click fuera no lo maneja el componente: lo decide el padre.

---

### AlertModal

Modal de alerta/confirmación genérico que se renderiza vía portal sobre `document.body`. Traduce y formatea automáticamente mensajes de error (string, array u objeto con `errors`/`details`) al español, y puede incluir un input de texto o select embebido.

**Import:**
```jsx
import AlertModal from '../AlertModal/AlertModal'; // export default
```

**Uso básico:**
```jsx
<AlertModal
  open={true}
  title="Alerta"
  message="¿Estás seguro de que deseas continuar con esta acción?"
  confirmText="Ok"
  cancelText="Cancelar"
  onClose={() => setOpen(false)}
  onConfirm={handleConfirm}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `open` | boolean | — | Controla si el modal se renderiza (si es falsy, retorna `null`) |
| `title` | string | `'Alerta'` | Título del modal |
| `message` | string \| array \| object | `''` | Mensaje o error a mostrar; se parsea automáticamente (soporta objetos de error tipo API con `errors`/`details`) |
| `onClose` | function | — | Handler del botón cancelar / click en overlay; si no es función, no se renderiza el botón cancelar |
| `onConfirm` | function | — | Handler del botón confirmar; si no se pasa, el botón confirmar actúa como `onClose` |
| `confirmText` | string | `'Ok'` | Texto del botón de confirmación |
| `cancelText` | string | `'Cancelar'` | Texto del botón de cancelar |
| `hideActions` | boolean | `false` | Oculta la fila de botones de acción |
| `children` | node | — | Contenido adicional (ej. un formulario) renderizado dentro del cuerpo |
| `showInput` | boolean | `false` | Muestra un input (`TextField` o `Selector`) dentro del modal |
| `inputType` | string | `'text'` | Tipo de input; `'select'` renderiza un `Selector`, cualquier otro valor un `TextField` |
| `inputLabel` | string | `''` | Label del input |
| `inputPlaceholder` | string | `''` | Placeholder del input |
| `inputValue` | string | `''` | Valor controlado del input |
| `onInputChange` | function | — | Handler de cambio del input |
| `inputOptions` | array | `[]` | Opciones para el `Selector` (`{ value, label }`) |
| `inputError` | string | `''` | Mensaje de error mostrado bajo el `TextField` |
| `autoCorrect` | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en el `TextField` del modal (ignorado en `select`, `password`, `email`, `number`, etc.); pasar `false` para desactivarla |
| `imageUrl` | string | `''` | Si se define, muestra una imagen de vista previa |
| `showWarningIcon` | boolean | `true` | Muestra el ícono de alerta triangular junto al título |
| `bgColor` | string | — | Sobrescribe el color de fondo del modal (`--alertmodal-bg`) |
| `titleBorderColor` | string | — | Sobrescribe el borde bajo el título (`--alertmodal-title-border`) |
| `errorTextColor` | string | — | Color del texto de errores (`--alertmodal-error-text`) |
| `errorBgColor` | string | — | Color de fondo/borde de la lista de errores (`--alertmodal-error-bg`/`--alertmodal-error-border`) |

**Ejemplos:**
```jsx
// Con input de texto controlado
<AlertModal
  open
  title="Renombrar elemento"
  showInput
  inputType="text"
  inputLabel="Nombre"
  inputValue={value}
  onInputChange={(e) => setValue(e.target.value)}
  onConfirm={handleSave}
  onClose={handleClose}
/>

// Con imagen y sin botón cancelar
<AlertModal
  open
  title="Foto de Perfil"
  imageUrl="https://i.pravatar.cc/300?img=12"
  confirmText="Cerrar"
  showWarningIcon={false}
  onClose={handleClose}
/>
```

**Notas:** Se renderiza con `createPortal` en `document.body`, por lo que puede colocarse en cualquier parte del árbol. Depende de `Button`, `TextField` y `Selector` (Material-UI) internos del sistema de diseño.

---

### AppShell

Plantilla de layout principal de una aplicación: compone `Sidebar` (columna fija a la izquierda, alto completo) + `TopBar` (barra superior) + un área de contenido central con scroll propio, para no tener que armar esa estructura a mano en cada proyecto. No redeclara las props de `Sidebar`/`TopBar` una por una — se les pasa un objeto (`sidebarProps`/`topBarProps`) que se spreadea tal cual sobre cada uno, así que cualquier prop que esos componentes acepten hoy o agreguen en el futuro ya es compatible sin tocar `AppShell`.

**Import:**
```jsx
import AppShell from '../AppShell/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<AppShell
  sidebarProps={{
    groups: [{ title: 'General', items: [{ id: 'home', label: 'Inicio', icon: Home }] }],
    activeId: 'home',
    onSelect: (item) => navigate(item.id),
    headerContent: <Logo />, // evita el espacio vacío arriba del sidebar
  }}
  topBarProps={{ title: 'Panel de control', logo: <Logo /> }}
  useContainer
>
  <h2>Contenido de la página</h2>
</AppShell>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `sidebarProps` | object | `{}` | Spreadeado tal cual sobre el `Sidebar` interno (`groups`, `activeId`, `onSelect`, `user`, colores, etc. — ver [Sidebar](#sidebar)) |
| `topBarProps` | object | `{}` | Spreadeado tal cual sobre el `TopBar` interno (`title`, `actions`, `user`, `searchProps`, colores, etc. — ver [TopBar](#topbar)). Con `autoHide: true`, el área de contenido reserva `scroll-padding-top` para que un campo enfocado no quede debajo de la barra. |
| `sidebarCollapseIcon` | `node` | `<ChevronLeft size={16} />` | Icono del botón de colapso de la sidebar interna (se pasa a `Sidebar` como `collapseIcon`). |
| `sidebarExpandIcon` | `node` | `<ChevronRight size={16} />` | Icono del botón de expandir de la sidebar interna (se pasa a `Sidebar` como `expandIcon`). |
| `children` | node | — | Contenido principal, renderizado dentro del área central con scroll propio |
| `useContainer` | boolean | `false` | Envuelve `children` en un [Container](#container) (con `wattermark={false}`) para darle marco (card con borde/sombra) al contenido sin que el consumidor tenga que importarlo aparte |
| `containerProps` | object | `{}` | Spreadeado tal cual sobre el `Container` interno cuando `useContainer` está activo (`borderColor`, `bgImage`, `showPagination`, etc. — ver [Container](#container)); ignorado si `useContainer` es `false` |
| `contentBgColor` | string | `'#f8fafc'` | Color de fondo del área de contenido (no afecta a `Sidebar`/`TopBar`, que mantienen su propio fondo vía `sidebarProps`/`topBarProps`) |
| `className` | string | `''` | Clase adicional en el contenedor raíz del layout |
| `style` | object | — | Estilos inline adicionales para el contenedor raíz |

**Ejemplos:**
```jsx
// Estado mobile del Sidebar manejado automáticamente: AppShell conecta por
// defecto el botón hamburguesa de TopBar (onMenuClick) con isMobileOpen/
// onCloseMobile de Sidebar. Pasar esas props dentro de sidebarProps/topBarProps
// las sobreescribe si se necesita un control propio.
<AppShell
  sidebarProps={{
    groups,
    activeId,
    onSelect: setActiveId,
    user: { email: 'jane.doe@example.com' },
    userMenuItems,
  }}
  topBarProps={{
    title: 'Reportes',
    actions: [{ key: 'notifications', icon: Bell, tooltip: 'Notificaciones', onClick: () => {} }],
    user: { email: 'jane.doe@example.com' },
  }}
  contentBgColor="#eef2ff"
  useContainer
  containerProps={{ borderColor: '#6366f1' }}
>
  <ReportsPage />
</AppShell>
```

**Notas:** Compone `Sidebar`, `TopBar`, `ScrollBar` y (con `useContainer`) `Container` internos del sistema — ver sus respectivas secciones para la lista completa de props disponibles vía `sidebarProps`/`topBarProps`/`containerProps`. El layout es `height: 100vh` (pensado para ocupar toda la ventana); el `Sidebar` ya trae su propio `height: 100vh` y el `TopBar` es `width: 100%` sin alto fijo, por lo que encajan sin ajustes adicionales. El área de `children` scrollea con el `ScrollBar` de la librería (track/thumb estilizados, auto-hide) en vez de la barra de scroll nativa del navegador — el scroll horizontal queda deshabilitado (`horizontal={false}`), ya que el área de contenido está pensada para crecer solo en alto. Si se pasa `onMenuClick`/`isMobileOpen`/`onCloseMobile` manualmente dentro de `topBarProps`/`sidebarProps`, reemplaza el manejo automático del estado mobile que `AppShell` provee por defecto. Ninguno de los dos trae un logo por defecto: sin `sidebarProps.headerContent` el bloque superior del sidebar queda vacío (o directamente no se renderiza, salvo que `collapsible` esté activo), y sin `topBarProps.logo` el `TopBar` arranca directo en el título — pasar el mismo logo a ambas props (`headerContent` y `logo`) es el uso esperado.

---

### common/autocorrect y useSpanishAutocorrect

Utilidad no visual de la librería (bajo `common/autocorrect/` y `common/hooks/useSpanishAutocorrect.js`) que implementa **autocorrección ortográfica en español en tiempo real** en memoria (UTF-8 con soporte completo para `á, é, í, ó, ú, ü, ñ` y mayúsculas, búsqueda en `< 1 ms` por palabra).

Viene **activada por defecto (`autoCorrect={true}`)** en todos los componentes de escritura de la librería (`TextField`, `Input`, `FormInput`, `MultilinePlaceholder`, `FormTextArea`, `InputWithIcon`, `ChatComposer`, `ChatWindow`, `MarkdownEditor`, `RichChatInput`, `SchemaForm`, `PlaceholderButton`, `AlertModal`, `UserEditPopover` y celdas editables de `Table`), y puede deshabilitarse con `autoCorrect={false}` o personalizarse pasando un objeto de configuración. Queda excluida de selectores (`Selector`, `CalendarPicker`, `HoursPicker`, `ColorPicker`), buscadores (`Search`, `CommandPalette`, `TopBar`, `type="search"`) y campos no-prosa (`numeric`, `password`, `email`, `url`, `tel`, códigos).

**Import:**
```jsx
import {
  useSpanishAutocorrect,
  createSpanishAutocorrector,
  correctSpanishWord,
  isValidSpanishWord,
} from 'anteriority-ui/utils/autocorrect';
// o desde el barrel de utilidades:
// import { useSpanishAutocorrect } from 'anteriority-ui/utils';
```

**Uso en componentes de la librería:**
```jsx
// Activa por defecto:
<Input label="Título" value={title} onChange={(e) => setTitle(e.target.value)} />

// Deshabilitada explícitamente por el consumidor:
<Input label="Código interno" value={code} onChange={(e) => setCode(e.target.value)} autoCorrect={false} />

// Con diccionario personalizado y exclusiones:
<MultilinePlaceholder
  label="Descripción"
  value={desc}
  onChange={(e) => setDesc(e.target.value)}
  autoCorrect={{ customDictionary: ['AnteriorityUI', 'CórdobaTech'], ignoreWords: ['rjsf'] }}
/>
```

**Uso en controles nativos propios (`<input>`, `<textarea>`, `contentEditable`) con el hook:**
```jsx
const { createInputHandlers, createContentEditableHandlers } = useSpanishAutocorrect({
  customDictionary: ['AnteriorityUI'],
  ignoreWords: ['plabrita'],
});

const handlers = createInputHandlers({ onChange: (e) => setText(e.target.value) });
<textarea value={text} autoCorrect="off" {...handlers} />;

const editableHandlers = createContentEditableHandlers();
<div contentEditable autoCorrect="off" {...editableHandlers} />;
```

**Comportamiento:**
- **Momento de evaluación:** evalúa únicamente al finalizar una palabra mediante un separador (Espacio, `.`, `,`, `;`, `:`, `!`, `?`, `)`, `]`, `}`, comillas o `Enter`), nunca mientras se escriben letras intermedias.
- **Preservación de mayúsculas y cursor:** conserva la mayúscula inicial (`Espana` → `España`, `Plabra` → `Palabra`) y todo-mayúsculas (`PLABRA` → `PALABRA`), mantiene el separador presionado y deja el cursor inmediatamente después sin alterar texto posterior al editar en medio de un párrafo.
- **Respeto a palabras válidas y homófonos:** las palabras válidas del diccionario español (incluyendo tildes, `ñ`, `ü` y homófonos como `hecho`/`echo`, `tubo`/`tuvo`) no se modifican. Tampoco se alteran letras sueltas, números, símbolos, siglas cortas (`DNI`, `PDF`, `API`), URLs, correos ni cadenas sin sugerencia clara.
- **Reversión con Backspace:** presionar `Backspace` inmediatamente después de una autocorrección restaura la palabra original y evita volver a autocorregirla en el mismo contexto inmediato.
- **Pegado (Ctrl+V):** pegar bloques de texto no dispara autocorrección palabra por palabra.

**Opciones de `autoCorrect` / `useSpanishAutocorrect`:**

| Opción | Tipo | Default | Descripción |
|---|---|---|---|
| `enabled` | boolean | `true` | Habilita o deshabilita la autocorrección (en componentes también se puede pasar directamente `autoCorrect={false}`). |
| `customDictionary` | `string[]` | `[]` | Términos del negocio, nombres propios o tecnicismos que se consideran válidos (y se sugieren si se omiten tildes/ñ). |
| `ignoreWords` | `string[]` | `[]` | Palabras excluidas explícitamente de la autocorrección (insensible a mayúsculas). |
| `replacements` | `Record<string, string>` | — | Reemplazos deterministas propios `{ error: reemplazo }` (respetando mayúscula inicial). |
| `onAutoCorrect` | `({ original, corrected, separator, start, end }) => void` | — | Callback disparado cada vez que se aplica una autocorrección automática. |
| `onRevert` | `({ original, revertedFrom, start }) => void` | — | Callback disparado cuando el usuario revierte una autocorrección con `Backspace`. |

---

### Avatar

Componente de avatar nativo (sin dependencias de MUI) para fotos de perfil, iniciales de nombre o íconos, con generación automática de colores armoniosos basados en el texto/nombre e iniciales automáticas.

**Import:**
```jsx
import Avatar from '../Avatar'; // o import { Avatar } from 'anteriority-ui'
```

**Uso básico:**
```jsx
<Avatar src="/foto.jpg" alt="Natacha" />
<Avatar name="Martin Perez" />
<Avatar>M</Avatar>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `src` | string | — | URL de la imagen del avatar |
| `alt` | string | `''` | Texto alternativo de la imagen |
| `name` | string | `''` | Nombre usado para calcular la inicial y el color de fondo si no hay imagen |
| `children` | node | — | Contenido libre o letra inicial directa (ej. `<Avatar>M</Avatar>`) |
| `size` | number \| `'small'` \| `'medium'` \| `'large'` | `32` | Diámetro del avatar en píxeles |
| `shape` | `'circle'` \| `'rounded'` \| `'square'` | `'circle'` | Forma geométrica del avatar |
| `bgColor` | string | — | Color de fondo personalizado |
| `textColor` | string | `'#ffffff'` | Color del texto |
| `icon` | component | — | Icono opcional (ej. de `lucide-react`) si no hay foto ni inicial |

---

### AvatarChip

Componente de chip/píldora con avatar, texto y acciones opcionales (sin MUI). Incluye la prop especial `expandOnHover` para mostrar inicialmente solo el avatar circular y desplegar suavemente el nombre/label hacia un lado al colocar el puntero encima. Incluye `AvatarChipGroup` para agrupar chips fácilmente reemplazando `Stack`.

**Import:**
```jsx
import AvatarChip, { Chip, Avatar, AvatarChipGroup } from '../AvatarChip'; 
// o import { AvatarChip, Chip, AvatarChipGroup } from 'anteriority-ui'
```

**Uso básico:**
```jsx
// 1. Estilo MUI Chip con Avatar y Stack
<AvatarChipGroup direction="row" spacing={8}>
  <Chip avatar={<Avatar>M</Avatar>} label="Avatar" />
  <Chip
    avatar={<Avatar alt="Natacha" src="/foto.jpg" />}
    label="Avatar"
    variant="outlined"
  />
</AvatarChipGroup>

// 2. Con animación expandOnHover (solo avatar, se despliega al hover)
<AvatarChip
  expandOnHover
  src="/foto.jpg"
  label="Natacha Romanov"
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `avatar` | node | — | Elemento Avatar personalizado (ej. `<Avatar>M</Avatar>`) |
| `src` | string | — | Atajo directo para la foto del avatar |
| `name` | string | — | Atajo para el nombre (calcula iniciales y color automáticamente) |
| `initial` | string | — | Atajo para la inicial directa del avatar (ej. `"M"`) |
| `icon` | component | — | Atajo para icono en lugar de avatar de imagen |
| `label` | node | — | Texto o contenido principal del chip |
| `variant` | `'filled'` \| `'outlined'` | `'filled'` | Estilo visual del chip |
| `size` | `'small'` \| `'medium'` \| `'large'` | `'medium'` | Tamaño del chip (`small` = 24px, `medium` = 32px, `large` = 40px) |
| `expandOnHover` | boolean | `false` | Si es `true`, muestra solo el avatar circular y lo expande suavemente a un lado mostrando el label al colocar el puntero (hover) |
| `collapsed` | boolean | — | Control manual del estado colapsado (opcional) |
| `onClick` | function | — | Si se define, el chip se vuelve clickeable con hover y accesibilidad de botón |
| `onDelete` | function | — | Si se define, renderiza un botón de eliminar (icono X) al extremo derecho |
| `deleteIcon` | node | — | Icono personalizado para el botón de eliminar |
| `disabled` | boolean | `false` | Deshabilita la interacción del chip |
| `bgColor` | string | — | Color de fondo personalizado |
| `textColor` | string | — | Color de texto personalizado |
| `borderColor` | string | — | Color de borde personalizado |

---

### Badge

Etiqueta pequeña e inline para mostrar un par label/valor, opcionalmente con ícono, usada para indicadores de estado o métricas cortas.

**Import:**
```jsx
import Badge from '../Badge'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<Badge label="Estado" value="Activo" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `icon` | componente (lucide-react) | — | Ícono a mostrar antes del texto (prop interna `Icon`) |
| `label` | string | — | Etiqueta opcional antes del valor (se renderiza como `label:`) |
| `value` | node | — | Valor principal mostrado |
| `iconColor` | string | `'#000000ff'` | Color del ícono |
| `bgColor` | string | — | Color de fondo (`--badge-bg`) |
| `borderColor` | string | — | Color de borde (`--badge-border`) |
| `labelColor` | string | — | Color del texto de la etiqueta (`--badge-label`) |
| `valueColor` | string | — | Color del texto del valor (`--badge-value`) |
| `style` | object | `{}` | Estilos inline adicionales fusionados con las variables CSS |

**Ejemplos:**
```jsx
<Badge icon={Star} label="Puntaje" value="4.8" iconColor="#f59e0b" />

<Badge icon={Clock} value="12:30" />
```

---

### Barnner

Chip/etiqueta de estado con variantes de color predefinidas (default, success, warning, danger) y un ícono opcional.

**Import:**
```jsx
import Barnner from '../Barnner'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<Barnner type="default">Default</Barnner>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | node | — | Contenido del banner |
| `icon` | componente (lucide-react) | — | Ícono opcional mostrado antes del texto |
| `type` | string: `'default' \| 'success' \| 'warning' \| 'danger'` (o cualquier variante definida en el CSS) | `'default'` | Determina la clase de color (`badge{Type}`); si no existe, cae a `badgeDefault` |
| `className` | string | `''` | Clase CSS adicional |
| `bgColor` | string | — | Sobrescribe el color de fondo inline |
| `textColor` | string | — | Sobrescribe el color de texto inline |
| `borderColor` | string | — | Sobrescribe el borde inline (agrega `1px solid`) |

**Ejemplos:**
```jsx
<Barnner type="success" icon={CheckCircle}>Completado</Barnner>

<Barnner type="danger" icon={XCircle}>Cancelado</Barnner>
```

> `screens/components/Barnner/utils.js` existe pero está vacío; no exporta nada actualmente usado por el componente.

---

### BlueLink

Enlace de texto con estilo de "link azul" que abre URLs externas en una nueva pestaña o navega internamente vía una función `navigate`, envuelto en un tooltip.

**Import:**
```jsx
import BlueLink from '../BlueLink/index'; // export default
```

**Uso básico:**
```jsx
<BlueLink label="Visitar sitio web" url="https://example.com" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `label` | string | — | Texto visible del enlace |
| `url` | string | — | URL destino; si empieza con `http://` o `https://` se abre en nueva pestaña, si no, se usa `navigate(url)` |
| `navigate` | function | — | Función de navegación interna (ej. router) usada para URLs no absolutas |
| `color` | string | — | Sobrescribe el color del enlace (`--bluelink-color`) |

**Ejemplos:**
```jsx
<BlueLink
  label="Ir al perfil"
  url="/profile/123"
  navigate={(path) => router.push(path)}
/>
```

**Notas:** Envuelve el link en `ModalTooltip` (muestra "Ir a {label}"); si `url` no está definido, `url.startsWith` lanzará un error, así que `url` es efectivamente requerido.

---

### Breadcrumbs

Rastro de navegación (breadcrumb trail) animado; el último elemento de `items` siempre se muestra como página actual (texto en negrita, no clicable, sin chip/fondo), y los anteriores con `onClick` se renderizan como botones.

**Import:**
```jsx
import { Breadcrumbs } from '../Breadcrumbs/index'; // named export (también default export)
```

**Uso básico:**
```jsx
<Breadcrumbs
  items={[
    { label: 'Inicio', onClick: goHome },
    { label: 'Pacientes', onClick: goPatients },
    { label: 'Juan Pérez' },
  ]}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `items` | array de `{ id?, label, icon?, onClick? }` | `[]` | Ruta completa de migas de pan en orden; si está vacío no renderiza nada. `icon` es opcional, un componente (ej. ícono de `lucide-react`) que se muestra antes del label de ese ítem puntual |
| `className` | string | `''` | Clase CSS adicional en el `<nav>` |
| `separator` | string | `'/'` | Carácter divisor entre crumbs (ej. `'/'`, `'-'`, `'>'`) |
| `iconColor` | string | — | Color de los íconos de los crumbs (`--crumb-icon-color`) |
| `linkColor` | string | — | Color de los crumbs clicables (`--crumb-link-color`) |
| `currentColor` | string | — | Color del último crumb (página actual, texto en negrita) (`--crumb-current-color`). Útil para usar `Breadcrumbs` sobre fondos claros — el default (`#e6e8ec`) está pensado para fondo oscuro. |
| `maxItems` | number | — | Si `items.length` supera este valor, colapsa los crumbs del medio detrás de un botón "…" con un menú |
| `itemsBeforeCollapse` | number | `1` | Cantidad de crumbs visibles antes del colapso (solo aplica si `maxItems` está seteado) |
| `itemsAfterCollapse` | number | `1` | Cantidad de crumbs visibles después del colapso, incluyendo el actual (solo aplica si `maxItems` está seteado) |
| `menuBgColor` | string | `'#1b1f27'` | Fondo del menú desplegable de crumbs colapsados |
| `menuTextColor` | string | `'#e6e8ec'` | Color de texto del menú desplegable de crumbs colapsados |
| `separatorColor` | string | — | Color del separador entre crumbs (`--crumb-separator-color`) |
| `tooltipBgColor` | string | — | Fondo del tooltip que se muestra al pasar el mouse sobre un crumb truncado (pasa a `ModalTooltip.bgColor`) |
| `tooltipTextColor` | string | — | Color de texto del tooltip de crumb truncado (pasa a `ModalTooltip.textColor`) |

**Ejemplos:**
```jsx
<Breadcrumbs
  items={[
    { label: 'Inicio', onClick: goHome },
    { label: 'Sesiones', onClick: goSessions },
    { label: '2024-05-10', onClick: goDate },
    { label: 'Detalle' },
  ]}
/>
```

Con íconos por crumb y separador custom:
```jsx
import { Home, Flame, Gem } from 'lucide-react';

<Breadcrumbs
  separator=">"
  items={[
    { label: 'MUI', icon: Home, onClick: goHome },
    { label: 'Core', icon: Flame, onClick: goCore },
    { label: 'Breadcrumb', icon: Gem },
  ]}
/>
```

Con colapso de crumbs intermedios detrás de un menú:
```jsx
<Breadcrumbs
  maxItems={3}
  items={[
    { label: 'Breadcrumb 1', onClick: go1 },
    { label: 'Breadcrumb 2', onClick: go2 },
    { label: 'Breadcrumb 3', onClick: go3 },
    { label: 'Breadcrumb 4', onClick: go4 },
    { label: 'Breadcrumb 5', onClick: go5 },
    { label: 'Breadcrumb 6' },
  ]}
/>
```

**Notas:** Si un ítem no trae `icon`, el primer crumb cae por defecto en el ícono de casa (comportamiento sin cambios); los demás no muestran ícono salvo que se pase uno. Las animaciones de entrada usan `--crumb-index` y respetan `prefers-reduced-motion`. El botón "…" de crumbs colapsados reutiliza [MenuPopover](#menupopover) (`isCollapsed` + `triggerProps={{ circle: true }}` para el ícono redondo, `children` como render-prop para la lista de items ocultos con sus propios `MenuItem`) en vez de armar un `@mui/material/Menu` propio — así ambos componentes comparten el mismo mecanismo de dropdown y escalan juntos si ese diseño cambia. Se puede importar tanto como named export (`{ Breadcrumbs }`) o default.

Cada crumb (clicable o actual) mide su propio ancho en runtime (`scrollWidth` vs. `clientWidth`) y, solo si el `text-overflow: ellipsis` realmente lo está cortando, se envuelve en [ModalTooltip](#modaltooltip) para revelar el label completo al pasar el mouse — en vez de dejarlo cortado sin forma de leerlo. Esto no agrega un tooltip en crumbs que ya entran completos. El link clicable trunca a `max-width: 200px` (antes no truncaba individualmente, solo el contenedor general con `overflow: hidden`); el crumb actual sigue truncando a `max-width: 360px` como antes.

---

### Button

Botón estándar del sistema, construido sobre `MuiButton` de Material-UI, con variantes, tamaños, colores, estado de carga, forma circular y tooltip integrado.

**Import:**
```jsx
import Button, { VARIANTS, SIZES, COLORS } from '../Button'; // export default + named exports
```

**Uso básico:**
```jsx
<Button variant={VARIANTS.PRIMARY} size={SIZES.MEDIUM} onClick={handleSave}>
  Guardar
</Button>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | node | — | Contenido del botón |
| `variant` | `'primary' \| 'secondary' \| 'ghost' \| 'danger' \| 'outline' \| 'tab' \| 'list-item'` (`VARIANTS`) | `'primary'` | Estilo visual; mapea a `variant`/`color` de MUI |
| `size` | `'small' \| 'medium' \| 'large'` (`SIZES`) | `'medium'` | Tamaño del botón e ícono |
| `active` | boolean | `false` | Aplica el fondo de `activeColor` (estado activo/seleccionado) |
| `fullWidth` | boolean | `false` | Ancho completo del contenedor |
| `icon` | componente (lucide-react) | — | Ícono inicial (`startIcon`) o único contenido si `circle` |
| `onClick` | function | — | Handler de click (no se dispara si está deshabilitado/loading) |
| `disabled` | boolean | `false` | Deshabilita el botón |
| `type` | string | `'button'` | Tipo HTML del botón (`'submit'`, etc.) |
| `className` | string | `''` | Clase CSS adicional |
| `color` | string (valor CSS o de `COLORS`) | — | Color custom o uno de los colores estándar MUI/`COLORS` |
| `border` | string | — | Color de borde (fuerza variante `outlined`) |
| `borderColor` | string | — | Igual que `border` |
| `hoverColor` | string | `color-mix(in srgb, currentColor 10%, transparent)` | Fondo del hover. Por default se deriva de `currentColor`, así se adapta automáticamente al color de texto resultante (útil en botones `color="transparent"`/`ghost` cuyo fondo real lo define el contenedor, ej. filas de `Sidebar` o items de un popover oscuro — evita el hover blanco fijo de MUI sobre fondos de color) |
| `activeColor` | string | `color-mix(in srgb, currentColor 16%, transparent)` | Fondo aplicado cuando `active={true}`. Mismo criterio de default que `hoverColor` |
| `style` | object | `{}` | Estilos `sx` adicionales, se aplican al final (mayor prioridad) |
| `loading` | boolean | `false` | Deshabilita el botón (estado disabled, gris) manteniendo su contenido y tamaño; no muestra spinner |
| `disabledBgColor` | string | — | Color de fondo en estado disabled/loading (default: gris disabled de MUI) |
| `disabledTextColor` | string | — | Color de texto/ícono en estado disabled/loading |
| `disabledBorderColor` | string | — | Color de borde en estado disabled/loading |
| `success` | boolean \| undefined | `undefined` | Si es `false`, deshabilita el botón |
| `circle` | boolean | `false` | Botón circular que muestra solo el ícono como children |
| `ToolTip` | boolean \| string | `false` | Si es truthy, envuelve el botón en `ModalTooltip` (usa el string como texto, o `title` si es `true`) |
| `title` | string | — | Texto de tooltip cuando `ToolTip={true}` |
| `shortcut` | string | — | Combinación global que ejecuta el mismo `onClick` del botón (ej. `'ctrl+s'`, `'ctrl+shift+a'`, `'cmd+k'`). `ctrl` y `cmd`/`meta` son equivalentes entre Windows/Linux y macOS. Respeta `disabled`, `loading` y `success={false}`. |
| `shortcutEnabled` | boolean | `true` | Permite activar o desactivar el atajo sin quitar su combinación. |
| `shortcutPreventDefault` | boolean | `true` | Evita la acción nativa del navegador cuando se dispara el atajo (por ejemplo, el diálogo de guardar con Ctrl+S). |
| `showShortcut` | boolean | `false` | Muestra a la derecha del contenido un indicador visual (`<kbd>`) con el comando formateado de `shortcut` (ej. `'alt+a'` → `Alt+A`, `'ctrl+d'` → `Ctrl+D`, `'ctrl+s'` → `Ctrl+S`). |
| `shortcutLabel` | string | formateado desde `shortcut` | Etiqueta personalizada opcional para el indicador visual del atajo cuando `showShortcut` está activo. |
| `shortcutBgColor` / `shortcutTextColor` / `shortcutBorderColor` | string | derivados de `currentColor` | Colores de fondo (`--button-shortcut-bg`), texto (`--button-shortcut-color`) y borde (`--button-shortcut-border`) del badge de comando. |
| `...props` | — | — | Cualquier otra prop se pasa directo a `MuiButton` |

**Ejemplos:**
```jsx
<Button variant={VARIANTS.PRIMARY} loading>Guardando...</Button>

<Button
  variant={VARIANTS.GHOST}
  circle
  icon={Star}
  color={COLORS.GREEN}
  ToolTip
  title="Marcar como favorito"
  onClick={handleFavorite}
/>

{/* Botón "transparent" sobre un contenedor de color propio (ej. sidebar azul oscuro):
    sin hoverColor/activeColor, el hover/active ya se adapta solo vía currentColor */}
<Button color="transparent" active={isActive} onClick={handleSelect}>
  Inicio
</Button>

{/* Override explícito del hover/active, ej. para un contraste puntual distinto al default */}
<Button
  color="transparent"
  active={isActive}
  hoverColor="rgba(13, 82, 248, 0.12)"
  activeColor="rgba(13, 82, 248, 0.2)"
  onClick={handleSelect}
>
  Inicio
</Button>

<Button shortcut="ctrl+s" onClick={handleSave}>
  Guardar
</Button>
```

**Notas:** Es un `React.forwardRef`. Expone `Button.VARIANTS`, `Button.SIZES` y `Button.COLORS` como propiedades estáticas además de los named exports. `shortcut` usa internamente el mismo `useKeyboardShortcut` que [KeyboardShortcut](#keyboardshortcut); el wrapper sigue disponible para asignar atajos a elementos que no sean `Button`. El hover/active de los botones `color="transparent"` (y en general cualquiera con `muiColor` `inherit`) ya no usa el blanco/negro translúcido fijo de MUI — se deriva de `currentColor`, por lo que se adapta solo al color de texto resultante sobre cualquier fondo heredado del contenedor (ej. filas de `Sidebar`, items de un popover con fondo de color). Usar `hoverColor`/`activeColor` solo cuando se necesite un color puntual distinto a ese default.

---

### CalendarComponent

Alias/wrapper de compatibilidad sobre `CalendarPicker`. Expone exactamente el mismo calendario actualizado (edición manual de fecha, selector `Mes`/`Año` con `SegmentedControl` y avance continuo al mantener presionado, `minDate`/`maxDate`, soporte completo de idiomas por props, posicionamiento adaptativo en portal, `inputVariant`/`selectedVariant`, `showFooter=false` por defecto y tematización completa por props).

**Import:**
```jsx
import { CalendarComponent } from 'anteriority-ui';
// o subpath:
import CustomDatePicker from '../CalendarComponent/CustomDatePicker'; // export default
```

**Uso básico:**
```jsx
<CalendarComponent
  label="Fecha de nacimiento"
  name="birthDate"
  value={birthDate}
  onChange={(e) => setBirthDate(e.target.value)}
/>
```

**Props:**

Acepta y reenvía todas las props de [`CalendarPicker`](#calendarpicker), manteniendo compatibilidad total con la interfaz previa (`label`, `name`, `value`, `onChange`, `required`, `disabled`, `selectedColor`, `accentColor`, `className`, `style`).

**Ejemplos:**
```jsx
<CalendarComponent
  label="Fecha de la cita"
  name="appointmentDate"
  value="2026-06-15"
  minDate="2026-06-01"
  maxDate="2026-06-30"
  onChange={handleChange}
/>

<CalendarComponent label="Fecha bloqueada" name="disabledDate" value="2026-01-01" disabled onChange={handleChange} />
```

**Notas:** Comparte la misma implementación que `CalendarPicker` (sin código duplicado). El valor se emite como string `YYYY-MM-DD` (o `{ start, end }` cuando se pasa `range`). Ver la tabla completa de props y colores en [CalendarPicker](#calendarpicker).

---

### CalendarPicker

Selector de fecha con cuatro variantes (`variant`):

- `'popover'` (default): un `TextField` que al clickearse abre un calendario chico (círculos) flotando debajo, anclado al input, con selectores rápidos de mes/año.
- `'inline'`: sin `TextField` — se renderiza directo un calendario grande tipo "hoja de agenda" (celdas rectangulares, pensado para ocupar el ancho de un container, ej. una vista de citas/turnos).
- `'compact'`: variante minimalista y reducida (`248px` de ancho) en modo popover con encabezado en una sola fila (`< Sep 2025 ▾ >`), selector rápido compacto de meses/años en grilla, banda de días de la semana (`L M X J V S D`), celdas de `30×30px` (omitiendo la 6.ª fila cuando es íntegramente del mes siguiente), paleta claro/oscuro desde `common/theme/colors.js` y footer `Borrar` / `Hoy` visible por defecto.
- `'compact-inline'`: la misma tarjeta compacta de `248px` renderizada directamente inline sin `TextField` ni portal.

Internamente delega el grid de cada variante a un subcomponente propio (`components/CalendarGrid` para `popover`, `compact` y `compact-inline`; `components/AgendaGrid` para `inline`) controlado por `CalendarPicker`, que mantiene todo el estado (mes visible, selección, rango, drag). También acepta configuración declarativa por JSON (`uiConfig` / `config` o `x-ui`/`ui` dentro de `daysSchema`) vía `common/ui-config`.

**Import:**
```jsx
import CalendarPicker from '../CalendarPicker/index'; // export default
```

**Uso básico:**
```jsx
<CalendarPicker
  label="Fecha de nacimiento"
  name="birthDate"
  value={birthDate}
  onChange={(e) => setBirthDate(e.target.value)}
/>

// Modo agenda (sin TextField, calendario grande inline)
<CalendarPicker
  name="agendaDate"
  variant="inline"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `variant` | `'popover'` \| `'inline'` \| `'compact'` \| `'compact-inline'` | `'popover'` | `'popover'`: `TextField` + calendario flotante estándar (`320px`). `'inline'`: calendario grande tipo agenda (`max-width: 880px`). `'compact'`: `TextField`/trigger + popover compacto (`248px`, encabezado `< Mes Año ▾ >`, footer `Borrar`/`Hoy` visible por defecto). `'compact-inline'`: tarjeta compacta (`248px`) renderizada inline sin `TextField`. |
| `theme` | `'light'` \| `'dark'` | `'light'` | Paleta base tomada desde `common/theme/colors.js` (`LIGHT_COLORS` / `DARK_COLORS`). Las variantes compactas usan esta paleta por defecto en ambos modos; cualquier prop de color individual sobrescribe el token correspondiente. |
| `uiConfig` / `config` | object | — | Configuración declarativa por JSON (compatible con `common/ui-config` y bloque `x-ui`/`ui` dentro de `daysSchema`) para definir `variant`, `theme`, `label`/`header.title`, `range`, `footer` (`show`, `clearText`, `todayText`), `labels`, `months`, `monthsShort`, `weekdays` y `colors` sanitizados. Las props directas tienen prioridad. |
| `monthsShort` | `string[]` (12) | `MONTHS_SHORT` (`['Ene'..'Dic']`) | Abreviaturas de los 12 meses usadas en el encabezado y selector rápido de las variantes `compact` / `compact-inline` (si se pasa `months` sin `monthsShort`, deriva las primeras 3 letras de cada mes). |
| `label` | string | — | Label del `TextField` (solo aplica en `variant="popover"`) |
| `name` | string | — | Nombre usado en el evento sintético `onChange` |
| `value` | string (`YYYY-MM-DD`) \| Date | — | Fecha seleccionada (modo simple). Ignorado si `range` es `true`. |
| `onChange` | function | — | Recibe un evento `{ target: { name, value, type } }`. `type` es `'date'` en modo simple o `'date-range'` en modo rango. |
| `required` | boolean | `false` | Marca el campo como requerido (solo `variant="popover"`) |
| `requiredColor` | string | `'red'` | Color del indicador `**` cuando `required` es `true` (solo `variant="popover"`) |
| `disabled` | boolean | `false` | Deshabilita la edición y la apertura del calendario (solo `variant="popover"`) |
| `readOnly` | boolean | `false` | Solo `variant="popover"`. Si es `true`, desactiva la escritura manual en el input dejando solo la selección desde el calendario. Por defecto (`false`) se puede escribir la fecha manualmente respetando `dateFormat` (y `minDate`/`maxDate`). |
| `inputVariant` | `'outlined' \| 'underline' \| 'standard' \| 'filled'` | `'outlined'` | Solo `variant="popover"`. Variante visual del `TextField` disparador (`'outlined'` con caja, `'underline'` solo línea inferior sin caja, etc.). En `SchemaForm`, `DateWidget` hereda `inputVariant` automáticamente. |
| `lineColor` | string | — | Color de la línea inferior en reposo cuando `inputVariant="underline"`. |
| `lineFocusColor` | string | — | Color de la línea inferior y label al enfocar cuando `inputVariant="underline"`. |
| `selectedVariant` | `'filled' \| 'outline'` | `'filled'` | Estilo visual del día seleccionado (y extremos del rango) en `variant="popover"`: `'filled'` (círculo sólido) o `'outline'` (contorno sin relleno). |
| `minDate` | string (`YYYY-MM-DD`) \| Date | — | Fecha mínima seleccionable. Bloquea días, meses y años anteriores, deshabilita navegación hacia atrás y el botón "Hoy" si hoy está fuera de rango, y abre el calendario en `minDate` si no hay valor seleccionado y hoy es anterior. |
| `maxDate` | string (`YYYY-MM-DD`) \| Date | — | Fecha máxima seleccionable. Bloquea días, meses y años posteriores, deshabilita navegación hacia adelante y el botón "Hoy" si hoy está fuera de rango, y abre el calendario en `maxDate` si no hay valor seleccionado y hoy es posterior. |
| `months` | `string[]` (12) | `MONTHS` (es) | Nombres de los 12 meses (enero→diciembre) para cambiar idioma en header, selector de mes y vista inline. |
| `weekdays` | `string[]` (7) | `WEEKDAYS` (`['L'..'D']`) | Etiquetas cortas de los 7 días de la semana en el encabezado de `variant="popover"`. |
| `weekdaysAbbr` | `string[]` (7) | `WEEKDAYS_ABBR` (`['Lun'..'Dom']`) | Etiquetas abreviadas de los 7 días en el encabezado de `variant="inline"` (si no se pasa pero sí `weekdays`, hereda `weekdays`). |
| `weekStartsOn` | `0 \| 1 \| 2 \| 3 \| 4 \| 5 \| 6` | `1` (lunes) | Día de inicio de semana (`0` = domingo, `1` = lunes); alinear con el orden de `weekdays`/`weekdaysAbbr`. |
| `labels` | `object` | `DEFAULT_LABELS` (es) | Textos configurables para i18n: `{ month, year, clear, today, confirm, rangeStart, rangeEnd, placeholder, rangePlaceholder, prevMonth, nextMonth, prevYear, nextYear }`. |
| `moonPhaseLabels` | `object \| string[]` | `MOON_PHASES` (es) | Textos alternativos para las 8 fases lunares (por clave `new`, `full`, etc. o array de 8 strings). |
| `dateFormat` | `string` | `'dd/MM/yyyy'` | Formato de visualización (`date-fns`) de la fecha en el input y tooltips de fase lunar. |
| `showFooter` | boolean | `false` (`true` en `compact` / `compact-inline`) | Muestra el footer con los botones "Borrar" (limpia el valor) y "Hoy" (selecciona la fecha actual) debajo del grid de días. Por defecto es `false` en `popover` y `true` en `compact` / `compact-inline`. |
| `open` | boolean | — | Solo `variant="popover"`. Controla el estado abierto/cerrado desde afuera (modo controlado, combinar con `onOpenChange`). |
| `defaultOpen` | boolean | `false` | Solo `variant="popover"`. El calendario nace abierto en modo no controlado (útil cuando el picker se monta justo para elegir una fecha, ej. al editar una celda). |
| `onOpenChange` | `function(nextOpen: boolean)` | — | Solo `variant="popover"`. Se dispara cuando el calendario se abre o se cierra. |
| `onClose` | function | — | Solo `variant="popover"`. Se llama cuando el calendario se cierra (al elegir un día, con Escape o al hacer click afuera). |
| `trigger` | `ReactNode \| function({ isOpen, open, close, toggle, displayText, disabled, value }) => ReactNode` | — | Solo `variant="popover"`. Reemplaza al `TextField` por un disparador personalizado (un `Button`, botón de ícono, badge o render-prop) y ancla el popover adaptativo a ese elemento. Si es un nodo JSX, el click alterna la apertura automáticamente; si es función, el consumidor conecta `toggle`/`open`/`close`. |
| `children` | `ReactNode \| function(...) => ReactNode` | — | Alias de `trigger` para escribir `<CalendarPicker ...><Button ... /></CalendarPicker>` o render-prop como hijo directo. |
| `range` | boolean | `false` | Activa selección de rango. `value`/`onChange` pasan a usar `{ start, end }` (strings `YYYY-MM-DD`) en vez de una fecha suelta. Funciona igual en ambas variantes. |
| `inputSx` | object | — | `sx` custom pasado al `TextField` interno (solo `variant="popover"`) |
| `renderDay` | `function(date: Date) => ReactNode` | — | Solo `variant="inline"`. Contenido custom por celda (ej. eventos/citas de ese día + acciones). Si no se pasa, la celda entera es un único `Button` de la librería (click selecciona el día); si se pasa, la celda es un contenedor y solo el número de día es un `Button` circular aparte (un `<button>` no puede contener otro `<button>`, así que el contenido de `renderDay` puede incluir sus propios `Button`s — ver ejemplo). |
| `country` | string | — | Código de país ISO 3166-1 (ej. `"AR"`, `"US"`) para calcular feriados/efemérides oficiales vía `date-holidays`. Funciona en ambas variantes. |
| `showHolidays` | boolean | `Boolean(country)` | Marca los días con feriado/efeméride. Por default se activa solo si se pasó `country`. Funciona en ambas variantes (ver nota sobre cómo se ve en cada una). |
| `extraHolidays` | `{ [yyyy-MM-dd]: string \| {label, type} \| Array<...> }` | — | Feriados/efemérides custom que `date-holidays` no cubre (ej. una efeméride internacional puntual), combinados con los oficiales de `country`. Funciona en ambas variantes. |
| `showMoonPhases` | boolean | `false` | Marca los días con un ícono de fase lunar (react-icons/wi), calculada por ciclo sinódico (±1 día de margen). Funciona en ambas variantes. |
| `selectedColor` | string | `#6366f1` / `#0ea5e9` | Fondo del día seleccionado, extremos del rango y botón Confirmar (`--cp-selected`). |
| `selectedTextColor` | string | `#ffffff` | Color del texto del día seleccionado y del botón Confirmar (`--cp-selected-text`). |
| `rangeBgColor` | string | derivado de `selectedColor` | Fondo de los días intermedios en modo `range` (`--cp-range-bg`). |
| `rangeTextColor` | string | `inherit` | Color de texto de los días intermedios en modo `range` (`--cp-range-text`). |
| `accentColor` | string | `#6366f1` | Color de acento (día "Hoy", botón "Hoy", opción activa de `SegmentedControl`, chevron abierto) (`--cp-accent`). |
| `todayColor` | string | `accentColor` / `selectedColor` | Color del número del día actual ("Hoy") (`--cp-today-color`). |
| `todayBgColor` | string | `transparent` / tintado en inline | Color de fondo del número del día actual ("Hoy") (`--cp-today-bg`). |
| `bgColor` | string | `#ffffff` | Fondo del calendario en ambas variantes (`popover` e `inline`) (`--cp-bg` / `--cp-agenda-bg`). También sirve de fallback para `activeBgColor` de `SegmentedControl` y `bgColor` de los `Selector`. |
| `borderColor` | string | `#e2e8f0` | Borde exterior del popover / contenedor inline y fallback de bordes internos (`--cp-border` / `--cp-agenda-border`). |
| `textColor` | string | `#1e293b` / `#0f172a` | Color de texto principal en ambas variantes (`--cp-text` / `--cp-agenda-text`). |
| `headerTextColor` | string | `textColor` | Color del título de mes/año en el encabezado (`--cp-header-text`). |
| `mutedColor` | string | `#94a3b8` / `#475569` | Color secundario (año en agenda, chevron, hint de rango, fallback de días fuera de mes/deshabilitados e íconos de `Selector`) (`--cp-muted` / `--cp-agenda-muted`). |
| `mutedBgColor` | string | `#fafbfc` / `#f1f5f9` | Fondo secundario (celdas fuera de mes en inline y fallback del fondo de pista de `SegmentedControl`) (`--cp-muted-bg` / `--cp-agenda-muted-bg`). |
| `hoverColor` | string | `#f1f5f9` / `#f8fafc` | Fondo hover de días, título y botones (`--cp-hover-bg` / `--cp-agenda-hover`). |
| `weekdayColor` | string | `#334155` | Color del texto del encabezado de días de la semana (`--cp-weekday-color`). |
| `weekdayBgColor` | string | `#f1f5f9` | Color de fondo del encabezado de días de la semana (`--cp-weekday-bg`). |
| `dayTextColor` | string | `textColor` (`#334155`) | Color específico de los números de días del mes actual (`--cp-day-color`). |
| `dayHoverTextColor` | string | `textColor` (`#0f172a`) | Color del número al pasar el mouse sobre un día (`--cp-day-hover-color`). |
| `otherMonthColor` | string | `mutedColor` (`#e2e8f0` / `#cbd5e1`) | Color de los números de días pertenecientes al mes anterior/siguiente (`--cp-other-month-color`). |
| `disabledDayColor` | string | `mutedColor` (`#cbd5e1`) | Color de los días bloqueados por `minDate`/`maxDate` (`--cp-disabled-day-color`). |
| `footerBorderColor` | string | `borderColor` (`#f1f5f9`) | Color de la línea divisoria superior del footer en `variant="popover"` (`--cp-footer-border`). |
| `navButtonColor` | string | `inherit` (`textColor`) | Color de ícono/texto de los botones de navegación `<` / `>` (y botón "Hoy" de agenda si no se pasa `todayButtonColor`). |
| `navButtonBgColor` | string | `transparent` | Color de fondo de los botones de navegación `<` / `>`. |
| `navButtonHoverBgColor` | string | `hoverColor` | Color de fondo al hacer hover en los botones de navegación `<` / `>`. |
| `clearButtonColor` | string | `inherit` | Color del botón "Borrar" del footer (`variant="popover"`). |
| `todayButtonColor` | string | `accentColor` (popover) / `navButtonColor` (inline) | Color del botón "Hoy". |
| `confirmButtonColor` | string | `selectedColor` | Fondo del botón "Confirmar Selección" del panel de Mes/Año (`variant="popover"`). |
| `confirmButtonTextColor` | string | `selectedTextColor` (`#ffffff`) | Color de texto del botón "Confirmar Selección". |
| `segmentedBgColor` | string | `mutedBgColor` (`#f1f5f9`) | Color de fondo de la pista del `SegmentedControl` (Mes / Año). |
| `segmentedBorderColor` | string | `'transparent'` | Color del borde exterior del `SegmentedControl`. |
| `segmentedActiveBgColor` | string | `bgColor` (`#ffffff`) | Fondo de la pastilla activa del `SegmentedControl`. |
| `segmentedActiveBorderColor` | string | `borderColor` (`#e2e8f0`) | Borde de la pastilla activa del `SegmentedControl`. |
| `segmentedTextColor` | string | `mutedColor` (`#475569`) | Color de texto de las opciones inactivas del `SegmentedControl`. |
| `segmentedHoverTextColor` | string | `textColor` (`#0f172a`) | Color de texto al pasar el mouse en el `SegmentedControl`. |
| `segmentedActiveTextColor` | string | `accentColor` (`#6366f1`) | Color de texto de la opción activa del `SegmentedControl`. |
| `segmentedRippleColor` | string | derivado de `segmentedActiveTextColor` | Color de la onda (ripple) al alternar entre Mes / Año en el `SegmentedControl`. |
| `iconColor` | string | `#64748b` | Solo `variant="popover"`. Color del ícono `CalendarDays` en el `TextField`. |
| `inputBgColor` | string | `#ffffff` | Solo `variant="popover"`. Fondo del `TextField` disparador. |
| `inputTextColor` | string | `#0f172a` | Solo `variant="popover"`. Color de texto del `TextField` disparador. |
| `inputBorderColor` | string | — | Solo `variant="popover"`. Color del borde del `TextField` disparador. |
| `inputLabelColor` | string | — | Solo `variant="popover"`. Color de la etiqueta del `TextField` disparador. |
| `holidayColor` | string | `#ef4444` | Solo `variant="inline"`. Color del nombre del feriado/efeméride en la celda (`--cp-agenda-holiday`). |
| `holidayBorderColor` | string | `#ef4444` (rojo) | Color del anillo/borde que marca la celda de un día con feriado/efeméride, en ambas variantes (`--cp-agenda-holiday-border` en inline, `--cp-holiday-border` en popover). |
| `moonPhaseColor` | string | `#64748b` | Color del ícono/punto de fase lunar, en ambas variantes (`--cp-agenda-moon` en inline, `--cp-moon-dot` en popover). |
| `tooltipBgColor` | string | — | Fondo del tooltip (`ModalTooltip`) que muestra el detalle de un feriado/fase lunar al hacer hover, en ambas variantes. |
| `tooltipTextColor` | string | — | Color de texto de ese tooltip, en ambas variantes. |
| `segmentedControlProps` | object | — | Props passthrough reenviadas al `SegmentedControl` interno (Mes / Año); se aplican al final. |
| `navButtonProps` | object | — | Props passthrough reenviadas a los `Button` de navegación `<` / `>`. |
| `clearButtonProps` | object | — | Solo `variant="popover"`. Props passthrough al `Button` "Borrar" del footer. |
| `todayButtonProps` | object | — | Props passthrough al `Button` "Hoy". |
| `confirmButtonProps` | object | — | Solo `variant="popover"`. Props passthrough al `Button` "Confirmar Selección". |
| `selectorProps` | object | — | Solo `variant="popover"`. Props passthrough a los `Selector` de Mes y Año. |
| `textFieldProps` | object | — | Solo `variant="popover"`. Props passthrough al `TextField` disparador (preservando el valor y apertura controlados por el calendario). |
| `selectorsPopperZIndex` | number | `100000` (default interno de `Selector`) | Solo `variant="popover"`. `z-index` del `Popper` de los `Selector` (Material-UI) de "Mes"/"Año" que se abren al clickear el título del calendario — ese `Popper` se renderiza vía portal al final de `<body>`, fuera del popover del calendario. Ajustar si un modal/drawer propio del proyecto consumidor tiene un `z-index` mayor y "tapa" los clics del listado de años (ver nota). |
| `popoverZIndex` | number | `10500` | Solo `variant="popover"`. `z-index` del popover del calendario renderizado vía portal en `document.body` con posicionamiento `fixed` adaptativo. |
| `topOptions` | `object \| Array` | — | Esquema JSON (o array de opciones) que renderiza opciones/filtros configurables en el calendario (funciona en `popover` e `inline`). Por defecto (`topOptionsDisplay="popover"`) agrega un botón `Filtros` (con contador de activos) en el header que despliega un `MenuPopover` lateral con flecha, encabezado con contador (`N activos`) y lista vertical en `ScrollBar` de `Chip`s; con `topOptionsDisplay="inline"` los renderiza en bloque arriba del calendario. Acepta: (1) JSON config `{ title, triggerLabel, displayMode, selectionMode, showCheckIcon, showCount, allowDeselect, divider, options: [...] }` (o `items`), (2) JSON Schema estándar (`properties` o `oneOf`/`anyOf`/`items.oneOf`), o (3) array directo de ítems `{ id/value/const, label/text/title, icon, endIcon, color, alwaysColored, bgColor, textColor, borderColor, iconColor, active*Color, hover*Color, selected/active/default, disabled, tooltip, action, onClick, dateValue, closeOnClick, chipProps, payload }`. |
| `topOptionsDisplay` | `'popover' \| 'inline'` | `'popover'` | Modo de visualización de `topOptions`: `'popover'` (botón `Filtros` en el header + `MenuPopover` lateral con flecha y `ScrollBar`) o `'inline'` (chips desplegados directamente arriba del calendario). |
| `topOptionsTitle` | string | `topOptions.title` | Título opcional mostrado arriba de las opciones (sobrescribe `topOptions.title`). |
| `topOptionsTriggerLabel` / `topOptionsTriggerIcon` | string / `Component \| ReactNode \| string` | `'Filtros'` / `ListFilter` | Etiqueta e ícono del botón disparador del `MenuPopover` en modo `topOptionsDisplay="popover"`. |
| `topOptionsOpen` / `defaultTopOptionsOpen` / `onTopOptionsOpenChange` | boolean / boolean / `function(bool)` | — / `false` / — | Controla (o define el estado inicial) de apertura del `MenuPopover` de opciones en modo `'popover'`. |
| `showTopOptionsCount` / `topOptionsCountLabel` | boolean / `string \| (count) => string` | `true` / `N activos` | Muestra el `Chip` de contador de opciones activas junto al título dentro del `MenuPopover`. |
| `topOptionsPopoverWidth` / `topOptionsPopoverMaxHeight` | `number \| string` / `number \| string` | auto (`min 296px`, `max 360px`) / `280` | Ancho del `MenuPopover` lateral (por defecto se adapta en una línea sin cortes hasta `360px`) y alto máximo del `ScrollBar` interno de opciones (con 7+ opciones reserva espacio para el thumb). |
| `topOptionsSearchable` / `topOptionsSearchPlaceholder` / `topOptionsEmptySearchText` / `topOptionsColumns` | `boolean \| 'auto' \| number` / string / string / `1 \| 2` | `false` / `'Buscar...'` / `'Sin resultados'` / `1` | Buscador interno (`Search`, con `'auto'` se activa desde 8 opciones o con un número umbral custom) y distribución en 1 o 2 columnas dentro del `MenuPopover` (también definibles en el JSON `schema.searchable` / `schema.columns`). |
| `topOptionsSelectionMode` | `'multiple' \| 'single' \| 'action'` | `'multiple'` (o inferido del schema) | Modo de interacción de las opciones: `'multiple'` (toggle múltiple con check), `'single'` (selección única) o `'action'` (botones de acción/presets sin estado persistente). |
| `selectedTopOptions` | `string[] \| string \| null` | — | Estado controlado de las opciones seleccionadas (`string[]` en `'multiple'`, `string \| null` en `'single'`). |
| `defaultSelectedTopOptions` | `string[] \| string \| null` | derivado de `selected`/`default` del schema | Selección inicial en modo no controlado. |
| `onTopOptionsChange` | `function(nextSelected, meta)` | — | Se dispara al cambiar la selección en modo `'multiple'` o `'single'`. `meta` incluye `{ option, id, action, selected, selectedValues, selectedOptions, event }`. |
| `onTopOptionAction` | `function(option, context)` | — | Se dispara al clickear cualquier opción (en cualquier modo). `context` incluye `{ id, action, selected, selectedValues, value, setValue, clear, setToday, close, event }`. Además se ejecutan `option.onClick` y `option.action` si son funciones. |
| `showTopOptionsCheckIcon` | boolean | `true` | Muestra un ícono de check (`✓`) delante del ícono en las opciones seleccionadas (modos `'multiple'` y `'single'`). |
| `topOptionsCheckIcon` | `Component \| ReactNode` | `Check` (lucide-react) | Reemplaza el ícono de check usado en opciones seleccionadas. |
| `showTopOptionsDivider` | boolean | `true` | Solo `topOptionsDisplay="inline"`. Muestra la línea divisoria inferior separando las opciones del encabezado del calendario. |
| `topOptionsChipSize` | `'small' \| 'medium' \| 'large'` | `'medium'` (popover) / `'small'` (inline) | Tamaño de los `Chip` de opciones (sobrescribible por opción con `option.size`). |
| `topOptionsChipRadius` | `string \| number` | `'9px'` (popover) / `'8px'` (inline) | Radio de borde de los `Chip` de opciones (sobrescribible por opción con `option.radius`). |
| `topOptionsChipProps` | object | — | Props passthrough reenviadas a cada `Chip` de opciones (se aplican antes de `option.chipProps`). |
| `topOptionsTriggerProps` / `topOptionsPopoverProps` / `topOptionsScrollBarProps` / `topOptionsSearchProps` | object | — | Props passthrough reenviadas al `Button` disparador `Filtros`, al `MenuPopover` lateral, al `ScrollBar` interno y al `Search` en modo `'popover'`. |
| `topOptionsPopoverBgColor` / `topOptionsPopoverTextColor` / `topOptionsPopoverBorderColor` | string | `bgColor` / `textColor` / `borderColor` | Colores del panel del `MenuPopover` de opciones (y de su flecha). |
| `topOptionsTriggerBgColor` / `topOptionsTriggerTextColor` / `topOptionsTriggerBorderColor` / `topOptionsTriggerHoverBgColor` / `topOptionsTriggerIconColor` | string | tokens del calendario | Colores del botón disparador `Filtros` (`--cp-top-opt-trigger-*`). |
| `topOptionsBadgeBgColor` / `topOptionsBadgeTextColor` | string | derivado de `accentColor` | Colores del badge circular numérico dentro del botón `Filtros` (`--cp-top-opt-badge-*`). |
| `topOptionsCountBgColor` / `topOptionsCountTextColor` / `topOptionsCountBorderColor` | string | `mutedBgColor` / `mutedColor` / `'transparent'` | Colores del `Chip` `N activos` en el encabezado del `MenuPopover`. |
| `topOptionsTitleColor` | string | `mutedColor` (`#94a3b8`) | Color del título de la sección de opciones (`--cp-top-opt-title`). |
| `topOptionsBgColor` | string | `'transparent'` | Fondo opcional del bloque de opciones (en `'inline'`) o fallback del `MenuPopover` (`--cp-top-opt-section-bg`). |
| `topOptionsDividerColor` | string | `borderColor` (`#e2e8f0`) | Color de la línea divisoria inferior en modo `'inline'` (`--cp-top-opt-divider`). |
| `topOptionBgColor` | string | `mutedBgColor` (`#f8fafc`) | Fondo de los chips de opciones en estado inactivo (`--cp-top-opt-bg`). |
| `topOptionTextColor` | string | `textColor` (`#334155`) | Color de texto de los chips inactivos (`--cp-top-opt-text`). |
| `topOptionBorderColor` | string | `borderColor` (`#e2e8f0`) | Color de borde de los chips inactivos (`--cp-top-opt-border`). |
| `topOptionIconColor` | string | `mutedColor` (`#64748b`) | Color de ícono de los chips inactivos (`--cp-top-opt-icon`). |
| `topOptionHoverBgColor` | string | `hoverColor` (`#f1f5f9`) | Fondo hover de los chips inactivos (`--cp-top-opt-hover-bg`). |
| `topOptionHoverBorderColor` | string | `borderColor` (`#cbd5e1`) | Borde hover de los chips inactivos (`--cp-top-opt-hover-border`). |
| `topOptionHoverTextColor` | string | `textColor` (`#0f172a`) | Color de texto hover de los chips inactivos (`--cp-top-opt-hover-text`). |
| `topOptionActiveColor` | string | `accentColor` / `selectedColor` | Color semántico fallback para opciones activas cuando el ítem no define `option.color`. |
| `topOptionActiveBgColor` | string | derivado de `option.color` | Fondo override para opciones activas (por defecto tinte suave derivado de `option.color`). |
| `topOptionActiveTextColor` | string | `option.color` | Color de texto override para opciones activas. |
| `topOptionActiveBorderColor` | string | derivado de `option.color` | Color de borde override para opciones activas. |
| `topOptionActiveIconColor` | string | `topOptionActiveTextColor` / `option.color` | Color de ícono override para opciones activas. |
| `topOptionsStyle` | object | — | Estilos inline adicionales para el contenedor de opciones. |
| `daysSchema` | object | — | Esquema JSON por mes (o multi-mes) para personalizar días y restringir años/meses desde API/DB: `{ year?, month? (1..12), availableYears?: number[], availableMonths?: number[] \| Record<year, number[]> \| string[], onlyListedDays?, defaultDisabled?, hideUnavailableDays?, presets?: Record<string, DayPreset>, rules?: Array<{ preset?, weekdays?: number[] (0=Dom..6=Sáb), ranges?: Array<{ from: 'YYYY-MM-DD', to: 'YYYY-MM-DD' }>, dates?: string[], override? }>, days?: Record<'YYYY-MM-DD' \| 'D', DayException> \| Array }` (también soporta `months: { 'YYYY-MM': ... }` y JSON Schema con `properties`). **Prioridad determinista** al resolver cada fecha ISO (`resolveDayConfig(dateKey, config)`, sin librerías externas ni desfases UTC): 1) `rules` con `weekdays`, 2) `rules` con `ranges`, 3) `rules` con `dates`, 4) `days['YYYY-MM-DD']` (siempre última palabra), haciendo merge superficial en cada nivel (preservando propiedades heredadas del `preset`) e ignorando silenciosamente referencias a presets inexistentes. Si `onlyListedDays` es `true`, un día queda habilitado cuando coincide con alguna regla o existe en `days` (y no tiene `disabled: true`); el botón `Hoy` se deshabilita automáticamente si la fecha actual queda bloqueada. Función pura exportada `resolveDayConfig` (con JSDoc `@typedef` en `daySchemaUtils.js`). |
| `availableYears` | `number[]` | `daysSchema.availableYears` | Lista estricta de años permitidos: filtra el `Selector` de año, restringe la navegación `<`/`>` (en `popover` e `inline`) y reubica el mes inicial al disponible más cercano. |
| `availableMonths` | `number[] \| Record<string, number[]> \| string[]` | `daysSchema.availableMonths` | Meses disponibles (1–12 global, mapa `{ '2026': [11, 12], '2027': [1, 2] }` o array `['2026-11', '2026-12']`): restringe el `Selector` de mes, salta meses no disponibles al pulsar `<`/`>`, deshabilita botones en los extremos y deshabilita `Hoy` si el mes/día no está disponible. |
| `loading` | boolean | `false` | Muestra un grid de `Skeleton` (42 círculos en `popover` o 42 tarjetas en `inline`) mientras se cargan los días del mes. |
| `autoSkeletonOnMonthMismatch` | boolean | `true` | Si se pasa `onVisibleMonthChange` y `daysSchema` declara `year`/`month` distintos al mes visible actual, muestra automáticamente el `Skeleton` hasta que llegue el JSON del nuevo mes. |
| `onVisibleMonthChange` | `function({ year, month, monthIndex, monthKey, date })` | — | Se dispara al abrir y al cambiar de mes/año visible para que el consumidor solicite el JSON del nuevo mes a su API (`month` es 1–12 y `monthKey` es `'YYYY-MM'`). |
| `onLoadMonth` | `async function({ year, month, monthIndex, monthKey, date }) => daysSchema` | — | Cargador asíncrono integrado por mes: muestra automáticamente el `Skeleton` mientras resuelve la promesa, descarta respuestas obsoletas si el usuario navega rápido y cachea resultados por `monthKey`. |
| `cacheLoadedMonths` | boolean | `true` | Activa o desactiva la caché en memoria por mes para `onLoadMonth`. |
| `onDaySchemaClick` | `function(day, dayConfig, { dateKey, action, meta })` | — | Se ejecuta al seleccionar un día que tenga configuración en `daysSchema`. |
| `skeletonProps` | object | — | Props passthrough para los `Skeleton` de las celdas durante la carga. |

**Ejemplos:**
```jsx
<CalendarPicker label="Fecha requerida" name="requiredDate" value="" required onChange={handleChange} />

<CalendarPicker label="Fecha bloqueada" name="disabledDate" value="2024-01-01" disabled onChange={handleChange} />

// Disparador personalizado (botón outline o ícono en vez de TextField)
<CalendarPicker
  name="customTriggerDate"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
>
  {({ toggle, displayText, isOpen }) => (
    <Button variant={isOpen ? 'primary' : 'outline'} icon={CalendarDays} onClick={toggle}>
      {displayText || 'Elegir fecha'}
    </Button>
  )}
</CalendarPicker>

// Rango de fechas
<CalendarPicker
  label="Rango de estadía"
  name="stayRange"
  range
  value={{ start: '2024-06-10', end: '2024-06-18' }}
  onChange={(e) => setStayRange(e.target.value)} // e.target.value = { start, end }
/>

// Agenda con feriados de Argentina + fases lunares
<CalendarPicker
  name="agendaDate"
  variant="inline"
  country="AR"
  showMoonPhases
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
/>

// Agenda con eventos propios por día (usa el Button de la librería para cada acción)
<CalendarPicker
  name="agendaWithEvents"
  variant="inline"
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
  renderDay={(day) => {
    const events = getEventsForDay(day); // lógica del consumidor
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {events.map((ev) => (
          <Button key={ev.id} variant="primary" size="small" onClick={(e) => { e.stopPropagation(); openEvent(ev); }}>
            {ev.label}
          </Button>
        ))}
      </div>
    );
  }}
/>
```

**Ejemplo (popover con feriados y fases lunares):**
```jsx
<CalendarPicker
  label="Fecha de la cita"
  name="popoverHolidays"
  country="AR"
  showMoonPhases
  value={selectedDate}
  onChange={(e) => setSelectedDate(e.target.value)}
/>
```

**Ejemplo (opciones superiores definidas por JSON schema):**
```jsx
const filterSchema = {
  title: 'Filtrar por tipo de fecha',
  selectionMode: 'multiple',
  showCheckIcon: true,
  options: [
    { id: 'caducidad', label: 'Caducidad', icon: 'Hourglass', color: '#f59e0b', selected: true, action: 'filter:caducidad' },
    { id: 'objetivo', label: 'Objetivo', icon: 'Target', color: '#60a5fa', selected: true, action: 'filter:objetivo' },
    { id: 'recordatorio', label: 'Recordatorio', icon: 'Bell', color: '#c084fc', action: 'filter:recordatorio' },
    { id: 'fecha_inicio', label: 'Fecha de inicio', icon: 'Calendar', color: '#34d399', action: 'filter:fecha_inicio' },
    { id: 'creado', label: 'Creado', icon: 'Timer', color: '#94a3b8', action: 'filter:creado' },
  ],
};

<CalendarPicker
  name="dateFilter"
  range
  value={dateRange}
  onChange={(e) => setDateRange(e.target.value)}
  topOptions={filterSchema}
  selectedTopOptions={selectedFilters}
  onTopOptionsChange={(nextIds) => setSelectedFilters(nextIds)}
  onTopOptionAction={(option, ctx) => console.log(option.action, ctx.selected)}
/>
```

**Notas:**
- `topOptions` reutiliza internamente `Chip` (y `ModalTooltip` cuando una opción incluye `tooltip`) y admite íconos declarativos en JSON: nombres de `react-icons` (`"LuHourglass"`, `"FiBell"`, `"FaClock"`), nombres cortos de Lucide en PascalCase o kebab-case (`"Hourglass"`, `"calendar-days"`), emojis (`"⏳"`), URLs seguras de imagen (`https://`, rutas relativas o `data:image/*` no-SVG) o componentes/nodos React. Los colores venidos en JSON se sanitizan antes de aplicarse y en modo `popover` el posicionamiento adaptativo se recalcula automáticamente al cambiar la altura del bloque superior.
- En modo `range`, la selección soporta dos gestos, intercambiables: (1) click en el día de inicio → click en el día de fin (el panel queda abierto entre medio, permitiendo navegar de mes con las flechas sin perder el progreso), o (2) mousedown sobre el día de inicio + arrastrar + soltar sobre el día de fin (confirma al soltar, sin necesidad de un segundo click). Si el día de fin es anterior al de inicio, se reordenan automáticamente. Mientras se arrastra/pasa el mouse se previsualiza el rango con un resaltado tenue antes de confirmar.
- `country`/`showHolidays`/`extraHolidays`/`showMoonPhases` funcionan en **ambas** variantes, pero se muestran distinto por el espacio disponible en cada una:
  - `variant="inline"` (celda rectangular grande): el nombre del feriado se ve como texto (truncado si no entra) y la fase lunar como un ícono de `react-icons/wi`, ambos dentro de la celda.
  - `variant="popover"` (círculo chico de 36px, tamaño fijo — nunca se agranda ni deforma): el feriado se marca con un anillo/borde de color alrededor del círculo (`holidayBorderColor`) y la fase lunar con un punto diminuto (`moonPhaseColor`); ninguno de los dos se muestra como texto/ícono visible ahí, porque no entra sin romper el tamaño fijo de la celda.
  - En ambas variantes, pasar el mouse sobre el día revela el detalle completo (nombre del feriado, fase lunar + fecha) en un tooltip (`ModalTooltip`, vía portal a `document.body` — un tooltip `position: absolute` local no alcanza porque cada celda del grid es su propio stacking context y las celdas de filas siguientes, pintadas después en el DOM, lo taparían).
- `holidayColor` (color del *texto* del nombre del feriado) solo existe en `variant="inline"`, porque el popover nunca muestra ese texto. `holidayBorderColor`/`moonPhaseColor`/`tooltipBgColor`/`tooltipTextColor` sí aplican a ambas variantes.
- `bgColor`/`textColor`/`mutedColor`/`mutedBgColor`/`borderColor`/`hoverColor` (paleta general del calendario grande) solo existen en `variant="inline"` — el popover usa su propia paleta fija (ver `selectedColor`/`accentColor`).
- El cálculo de feriados usa `date-holidays` (datos reales por país, no hardcodeados en la librería); el de fase lunar es un cálculo astronómico aproximado por ciclo sinódico (sin dependencia de red), con ±1 día de margen de error — no reemplaza una efeméride astronómica oficial.
- El popover (`variant="popover"`) se renderiza vía `createPortal` en `document.body` con posicionamiento `fixed` adaptativo (evitando recortes de ancestros con `overflow: hidden`): intenta abrirse debajo del input; si no cabe verticalmente se invierte hacia arriba; si tampoco cabe verticalmente prueba a la derecha o a la izquierda; y en viewports muy chicos flota acotado dentro de la pantalla. Se recalcula automáticamente al abrir, al cambiar de vista/alto (`ResizeObserver`), al scrollear y al redimensionar la ventana.
- Si al abrir el selector de "Año"/"Mes" dentro de un modal/drawer propio (ej. un panel lateral) la lista se ve pero los clics no registran, es un conflicto de capas: el `Popper` de MUI vive en un portal a `<body>`, fuera de ese modal, y si el modal tiene su propio overlay con `z-index` mayor al default del `Popper` (`100000`), ese overlay intercepta los clics aunque visualmente el listado quede encima. Subir `selectorsPopperZIndex` por encima del `z-index` de ese overlay soluciona el bloqueo.

---

### Callout

Caja de aviso/notificación (advertencia, error, éxito, info, nota neutral) con ícono y paleta de color por `variant`, título opcional, timestamp opcional y cuerpo en Markdown completo (listas, negrita, links, bloques de código, tablas, etc. — reutiliza `MarkdownContent` por dentro). Pensado para usarse suelto en una vista, dentro de `DrawPanel`/`Frame`, o como notificación (es el building block que usa `NotificationsPanel` para cada item de la lista). Opcionalmente clickeable/navegable vía `onClick`/`href`.

**Import:**
```jsx
import Callout from '../Callout/index'; // export default
```

**Uso básico:**
```jsx
<Callout variant="warning" title="Advertencia">
  {'Esta acción afecta a **todos los usuarios** del workspace.'}
</Callout>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `uiConfig` / `config` | object | — | Configuración declarativa por JSON vía `common/ui-config` (`variant`, `theme`, `title`/`header.title`, `icon`/`header.icon`, `text`/`content`, `timestamp`, `flush`, `markdown`, `href`, `actions`, `colors`). Las props explícitas tienen prioridad. |
| `variant` | `'info'` \| `'warning'` \| `'danger'` \| `'success'` \| `'neutral'` | `'info'` | Determina paleta (desde `common/theme/colors.js`) e ícono por default (`Callout.VARIANTS`). |
| `theme` | `'light'` \| `'dark'` | `'light'` | Paleta base claro/oscuro desde `common/theme/colors.js` (`Callout.THEMES`). |
| `flush` | boolean | `false` | Modo franja de ancho completo sin bordes laterales ni radio (ideal dentro de `Modal` o encabezados de panel). |
| `markdown` | boolean | auto | Fuerza o desactiva el render con `MarkdownContent`. Por defecto usa `Text` para texto plano y `MarkdownContent` automáticamente si detecta sintaxis Markdown. |
| `title` | string | — | Título en negrita sobre el cuerpo (renderizado con `Text`). |
| `children` | string \| node | — | Contenido del aviso (texto plano vía `Text`, Markdown vía `MarkdownContent` o JSX libre). |
| `timestamp` | string | — | Texto pequeño (ej. `"Hace 5 minutos"`) mostrado debajo del cuerpo. |
| `icon` | string \| component \| node | según `variant` | Ícono (componente React, JSX, emoji, imagen segura o nombre string Lucide/`react-icons`). Pasá `null` para ocultarlo. |
| `iconSize` | number | `15` | Tamaño en px del ícono. |
| `actions` | node | — | Contenido (ej. botones) renderizado debajo del cuerpo. También soporta `uiConfig.actions` declarativos con callback `onAction`. |
| `onAction` | `(actionId, ctx) => void` | — | Callback al hacer clic en acciones declarativas definidas en `uiConfig.actions`. |
| `onClose` | `function()` | — | Si se define, muestra un botón `Button` de cerrar (`×`) a la derecha. Su click no dispara `onClick`/`href`. |
| `closeLabel` | string | `'Cerrar aviso'` | `aria-label` del botón de cerrar. |
| `closeTextButton` | string | — | Texto opcional del tooltip (`ModalTooltip`) al pasar sobre el botón de cerrar. |
| `onClick` | `function(event)` | — | Si se define (y no hay `href`), el Callout entero se vuelve clickeable (`<div role="button" tabIndex={0}>`) con soporte de teclado. |
| `href` | string | — | URL segura (`https:`, `http:`, `mailto:`, `tel:`, `/`, `#`); renderiza como `<a>`. |
| `bgColor` / `textColor` / `iconColor` / `borderColor` | string | paleta del `variant` | Sobrescriben los colores de fondo, texto, ícono y borde (`--callout-*`). |
| `linkColor` | string | — | Color de los links dentro del markdown (pasa a `MarkdownContent`). |
| `markdownComponents` | object | — | Renderers custom de `react-markdown` (pasa a `MarkdownContent`). |
| `tooltipBgColor` | string | — | Color de fondo del tooltip del botón de cerrar. |
| `className` | string | `''` | Clase adicional en el contenedor raíz. |
| `style` | object | — | Estilos inline adicionales en el contenedor raíz. |

**Ejemplos:**
```jsx
// Con Markdown completo
<Callout variant="warning" title="Antes de continuar">
  {`- La migración **no es reversible**\n- Backup desde \`Configuración → Backups\`\n- [Documentación](https://example.com/docs)`}
</Callout>

// Con acciones y botón de cerrar
<Callout
  variant="danger"
  title="Eliminar cuenta"
  onClose={() => setShow(false)}
  actions={<>
    <Button size="small" variant={Button.VARIANTS.DANGER}>Eliminar</Button>
    <Button size="small" variant={Button.VARIANTS.GHOST}>Cancelar</Button>
  </>}
>
  Esta acción es permanente y no se puede deshacer.
</Callout>
```

**Notas:** Si no se pasa `title` ni `children`, el componente retorna `null`. `role` se calcula automáticamente (`'alert'` para `warning`/`danger`, `'status'` para el resto).

---

### CardV1

Tarjeta de métrica/KPI con badge superior, botón de acción (ej. refrescar), estados de carga/error/vacío, un valor principal grande y un footer opcional con ícono de tendencia.

**Import:**
```jsx
import CardV1 from '../CardV1'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<CardV1
  badgeIcon={DollarSign}
  badgeText="Ingresos"
  primaryText="Total del mes"
  secondaryText="$12,450"
  footerIcon={TrendingUp}
  footerContent="+12% vs mes anterior"
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `badgeIcon` | componente (lucide-react) | — | Ícono del badge principal |
| `badgeText` | string | — | Texto del badge principal |
| `badgeBgColor` | string | `'#f1f5f9'` | Fondo del badge principal |
| `badgeTextColor` | string | `'#475569'` | Color de texto del badge principal |
| `extraBadges` | array de `{ text, bgColor, textColor }` | `[]` | Badges adicionales junto al principal |
| `actionIcon` | componente (lucide-react) | — | Ícono del botón de acción (esquina superior derecha) |
| `onActionClick` | function | — | Handler del botón de acción |
| `actionDisabled` | boolean | `false` | Deshabilita el botón de acción |
| `actionTooltip` | string | — | Si se define, envuelve el botón de acción en `ModalTooltip` |
| `isSpinning` | boolean | `false` | Pasa `loading` al botón de acción (para íconos de refresco) |
| `actionCustomClass` | string | — | Clase custom para el botón de acción (declarada pero no aplicada en el JSX actual) |
| `isLoading` | boolean | `false` | Muestra un skeleton en el contenido principal |
| `isError` | boolean | `false` | Muestra `errorText` en vez del contenido |
| `isEmpty` | boolean | `false` | Muestra `emptyText` en vez del contenido |
| `errorText` | string | `'Error'` | Texto mostrado en estado de error |
| `emptyText` | string | `'Vacío'` | Texto mostrado en estado vacío |
| `primaryText` | node | — | Subtítulo/label sobre el valor principal |
| `secondaryText` | node | — | Valor principal grande |
| `secondaryTextStyle` | object | `{}` | Estilos inline para el valor principal |
| `footerIcon` | componente (lucide-react) | — | Ícono del footer |
| `footerIconColor` | string | — | Color del ícono del footer |
| `footerContent` | node | — | Contenido del footer (si no se define, el footer no se renderiza) |
| `className` | string | `''` | Clase CSS adicional en la tarjeta |
| `variant` | `'default' \| 'glass-pink-green'` | `'default'` | Variante visual de la tarjeta |
| `children` | node | — | Contenido adicional insertado después de `secondaryText` |

**Ejemplos:**
```jsx
<CardV1
  badgeText="Ingresos"
  extraBadges={[{ text: 'Nuevo', bgColor: '#fef3c7', textColor: '#92400e' }]}
  primaryText="Total del mes"
  secondaryText="$8,920"
  footerIcon={TrendingDown}
  footerIconColor="#ef4444"
  footerContent="-5% vs mes anterior"
/>

<CardV1 badgeText="Ingresos" isLoading primaryText="Total del mes" />
```

**Notas:** El archivo `utils.js` del componente exporta helpers (`getPriorityData`, `getAppointmentColorByTime`) que no son usados directamente dentro de `CardV1`; están pensados para que el consumidor calcule colores/badges antes de pasarlos como props.

---

### Chart

Gráficos con un componente único que delega a un motor distinto según `type`: `"line"` y `"bar"` usan [Recharts](https://recharts.org/), `"pie"` usa [@nivo/pie](https://nivo.rocks/pie/) y `"nivo-calendar"` (calendario de actividad estilo GitHub contributions) usa [@nivo/calendar](https://nivo.rocks/calendar/). La card exterior soporta `title`/`description` en Markdown (vía `MarkdownContent`) y un slot `actions` libre (cualquier `ReactNode`: `Search`, `Selector`, `Swich`, botones, etc.) en el header, al lado del título.

**Import:**
```jsx
import Chart from '../Chart/index'; // export default
```

**Uso básico:**
```jsx
<Chart
  type="line"
  data={[{ month: 'Jan', revenue: 4200 }, { month: 'Feb', revenue: 5800 }]}
  xKey="month"
  lines={[{ dataKey: 'revenue' }]}
/>
```

**Props comunes (`Chart`, el wrapper — aplican sin importar el `type`):**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `type` | `'line'` \| `'pie'` \| `'bar'` \| `'nivo-calendar'` | `'line'` | Motor de gráfico a renderizar. También expuesto como `Chart.TYPE`. |
| `title` | string (Markdown) | — | Título renderizado arriba del gráfico con `MarkdownContent` (soporta headings, negrita, links, etc.). |
| `description` | string (Markdown) | — | Texto renderizado debajo del gráfico con `MarkdownContent`. |
| `actions` | node | — | Contenido libre en el header, a la derecha del `title` (ej. `Search`, `Selector`, `Swich`, botones de ícono, filtros de fecha). El header solo se renderiza si hay `title` y/o `actions`. |
| `bgColor` | string | `#ffffff` | Fondo de la card contenedora. |
| `borderColor` | string | `#e5e7eb` | Color del borde (2px) de la card. El radio es fijo en 6px. |
| `titleColor` | string | — | Color de texto del `title`. |
| `descriptionColor` | string | — | Color de texto del `description`. |
| `className` | string | `''` | Clase adicional en la card. |
| `style` | object | — | Estilos inline adicionales en la card. |

El resto de las props (`data`, colores específicos del motor, etc.) depende del `type` y se pasa directo al mini-componente correspondiente — ver cada uno abajo.

---

#### Chart (`type="line"`)

Basado en Recharts `LineChart`. Soporta eje X categórico o numérico, múltiples líneas, referencias (línea/punto) y tick icons custom en el eje X.

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `data` | array | — | `[{ [xKey]: valor, [lines[i].dataKey]: number }]`. |
| `lines` | array | — | `[{ dataKey, name?, color?, strokeWidth?, strokeDasharray? }]`. Color por default según `DEFAULT_LINE_COLORS` (ciclo de 5 colores) si no se pasa `color`. |
| `xKey` | string | `'name'` | Key de `data` usada en el eje X. |
| `xType` | `'category'` \| `'number'` | `'category'` | Tipo de eje X (default real de Recharts). |
| `xTicks` | array de number | — | Valores fijos de los ticks del eje X. |
| `xScale` | string | `'auto'` | Escala del eje X (`'auto'`, `'linear'`, `'symlog'`, etc. — cualquier escala válida de Recharts). |
| `xTickIcon` | `function(value) => pathString` | — | Si se pasa, reemplaza el tick de texto del eje X por un ícono SVG (path `d`, viewBox 1024×1024). |
| `xTickIconColor` | string | hereda `axisColor` | Color del ícono del tick. |
| `xTickIconSize` | number | `24` | Tamaño (px) del ícono del tick. |
| `xAxisHeight` | number | — | Alto del eje X (útil para dar espacio a `xTickIcon`). |
| `yTicks` | array de number | — | Valores fijos de los ticks del eje Y. |
| `yScale` | string | `'auto'` | Escala del eje Y. |
| `showGrid` | bool | `true` | Muestra el `CartesianGrid`. |
| `showTooltip` | bool | `true` | Muestra el tooltip al hover. |
| `showLegend` | bool | `true` | Muestra la leyenda. |
| `referenceLines` | array | `[]` | `[{ y, label?, labelPosition?, color?, strokeDasharray? }]` — línea horizontal en un valor de dato. |
| `referenceDots` | array | `[]` | `[{ x, y, label?, labelPosition?, color?, radius? }]` — punto destacado en coordenadas de dato. |
| `gridColor` | string | `#c7d2fe` | Color del grid. |
| `axisColor` | string | `#4338ca` | Color de los ejes. |
| `textColor` | string | `#1e1b4b` | Color del texto de ticks y del label del tooltip. |
| `tooltipBgColor` | string | `#eef2ff` | Fondo del tooltip. |
| `tooltipBorderColor` | string | `#4338ca` | Borde del tooltip. |
| `tooltipTextColor` | string | — | Color de cada fila del tooltip (por default toma el color de su línea). |
| `legendTextColor` | string | — | Color del texto de la leyenda (por default toma el color de su línea). |
| `height` | number | `300` | Alto en px del gráfico. |

---

#### Chart (`type="bar"`)

Basado en Recharts `BarChart`. Soporta múltiples series, color por serie o por item individual, labels encima de cada barra y ejes formateados.

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `data` | array | — | `[{ [xKey]: valor, [bars[i].dataKey]: number, color? }]`. `color` por item pisa el color de la serie en esa barra puntual (ej. un color distinto por categoría dentro de una única serie). |
| `bars` | array | — | `[{ dataKey, name?, color?, unit?, showValueLabel?, labelFormatter? }]`. |
| `xKey` | string | `'name'` | Key de `data` usada en el eje X. |
| `xTickFormatter` | `function(value)` | — | Formatea el texto de cada tick del eje X. |
| `yTickFormatter` | `function(value)` | — | Formatea el texto de cada tick del eje Y. |
| `xAxisLabel` | string | — | Título del eje X (posición `insideBottomRight`). |
| `yLabel` | string | — | Título del eje Y, rotado (posición `insideLeft`). |
| `yDomain` | `[min, max]` | — | Dominio fijo del eje Y (activa `allowDataOverflow`). |
| `yAxisWidth` | number | — | Ancho del eje Y (útil cuando `yLabel`/los ticks son largos). |
| `showGrid` | bool | `true` | Muestra el `CartesianGrid`. |
| `showTooltip` | bool | `true` | Muestra el tooltip al hover. |
| `showLegend` | bool | `true` | Muestra la leyenda. |
| `gridColor` | string | `#c7d2fe` | Color del grid. |
| `axisColor` | string | `#4338ca` | Color de los ejes. |
| `textColor` | string | `#1e1b4b` | Color del texto de ticks y del label del tooltip. |
| `tooltipBgColor` | string | `#eef2ff` | Fondo del tooltip. |
| `tooltipBorderColor` | string | `#4338ca` | Borde del tooltip. |
| `tooltipTextColor` | string | — | Color de cada fila del tooltip. |
| `legendTextColor` | string | — | Color del texto de la leyenda. |
| `labelColor` | string | hereda `textColor` | Color del texto de `showValueLabel` encima de cada barra. |
| `height` | number | `300` | Alto en px del gráfico. |

---

#### Chart (`type="pie"`)

Basado en [@nivo/pie](https://nivo.rocks/pie/) — dona o torta llena con labels externos conectados por línea, color-matched al segmento, ícono configurable en el centro (si hay hueco) y porciones clickeables.

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `data` | array | — | `[{ name, value, color? }]`. `color` por item pisa el color de paleta para esa porción. |
| `colors` | array de string | paleta de 12 colores | Paleta cíclica usada cuando el item no trae `color` propio. |
| `innerRadius` | number (0–1) | `0.5` | Proporción del hueco central (`0` = torta llena, `~1` = anillo muy fino). |
| `padAngle` | number | `0.6` | Separación angular entre porciones. |
| `cornerRadius` | number | `2` | Redondeo de las esquinas de cada porción. |
| `onSliceClick` | `function({ name, value, color }, index, event)` | — | Si se define, cada porción se vuelve clickeable (cursor pointer). |
| `centerIcon` | node | `<FiPieChart />` (solo si `innerRadius > 0`) | Ícono/elemento en el centro de la dona. `null`/`false` lo oculta explícitamente; en torta llena (`innerRadius={0}`) no se muestra por default porque se superpondría con las porciones. |
| `centerIconColor` | string | `#1e1b4b` | Color del ícono central default. |
| `showTooltip` | bool | `true` | Muestra el tooltip al hover. |
| `showLegend` | bool | `true` | Muestra la leyenda (abajo, símbolo circular). |
| `sliceStrokeColor` | string | `#fff` | Color del borde entre porciones. |
| `textColor` | string | `#1e1b4b` | Color del label del tooltip y de los links de las etiquetas externas (`arcLinkLabelsTextColor`). |
| `arcLabelColor` | string/objeto | arco oscurecido (`darker`, 2) | Color del número dentro de cada porción. |
| `tooltipBgColor` | string | `#eef2ff` | Fondo del tooltip. |
| `tooltipBorderColor` | string | `#4338ca` | Borde del tooltip. |
| `tooltipTextColor` | string | hereda `textColor` | Color del valor dentro del tooltip. |
| `legendTextColor` | string | `#1e1b4b` | Color del texto de la leyenda. |
| `height` | number | `400` | Alto en px del gráfico. |

---

#### Chart (`type="nivo-calendar"`)

Basado en [@nivo/calendar](https://nivo.rocks/calendar/) — calendario de actividad por día (estilo GitHub contributions), con celdas clickeables.

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `data` | array | — | `[{ day: 'YYYY-MM-DD', value: number }]`. |
| `from` | string/Date | — | Fecha de inicio del rango mostrado. |
| `to` | string/Date | — | Fecha de fin del rango mostrado. |
| `colors` | array de string | `['#61cdbb', '#97e3d5', '#e8c1a0', '#f47560']` | Escala de color según `value` (días sin dato usan `emptyColor`). |
| `emptyColor` | string | `#eeeeee` | Color de los días sin dato en `data`. |
| `monthBorderColor` | string | `#ffffff` | Color del borde entre meses. |
| `dayBorderColor` | string | `#ffffff` | Color del borde entre días. |
| `dayBorderWidth` | number | `2` | Grosor del borde entre días. |
| `yearSpacing` | number | `40` | Espacio (px) entre filas de años, si el rango cruza más de un año. |
| `margin` | object | `{ top: 40, right: 40, bottom: 40, left: 40 }` | Márgenes del gráfico. |
| `showLegend` | bool | `true` | Muestra la leyenda de intensidad (abajo a la derecha). |
| `showTooltip` | bool | `true` | Muestra el tooltip al pasar sobre un día (fecha: valor). Con `false`, no aparece. |
| `tooltipBgColor` | string | — | Fondo del tooltip (vía `theme.tooltip.container` de Nivo). Sin prop: blanco. |
| `tooltipTextColor` | string | — | Texto del tooltip. Sin prop: color de Nivo por default. |
| `tooltipBorderColor` | string | — | Borde del tooltip. Sin prop: sin borde. |
| `tooltipComponent` | component | — | Componente propio del tooltip (recibe `{ value, day, color }`, reemplaza el de Nivo). Tiene prioridad sobre los colores. |
| `valueFormat` | string \| function | — | Formato del valor mostrado en el tooltip y la leyenda (pasa a Nivo `valueFormat`). |
| `onDayClick` | `function(day, event)` | — | Si se define, cada celda se vuelve clickeable (cursor pointer); `day` trae `day`/`value`/`date`/`color` del día (o solo `day`/`date` si no tiene dato). |
| `height` | number | `300` | Alto en px del gráfico. |

**Ejemplos:**
```jsx
// Barra con color por item individual y eje Y con dominio fijo
<Chart
  type="bar"
  data={[
    { name: 'Sun', massKg: 1.989e30, color: '#ffa700' },
    { name: 'Mercury', massKg: 3.3e23, color: '#1a1a1a' },
  ]}
  xKey="name"
  bars={[{ dataKey: 'massKg', unit: 'kg' }]}
  yDomain={[1e23, 2e27]}
  yLabel="Mass [kg]"
/>

// Torta clickeable con título/descripción en Markdown
<Chart
  type="pie"
  title="## Distribución por categoría"
  description="Hacé click en una porción para ver el detalle."
  data={[{ name: 'A', value: 30 }, { name: 'B', value: 70 }]}
  onSliceClick={(entry) => console.log(entry.name, entry.value)}
/>

// Calendario de actividad con acciones en el header (Search + botón)
<Chart
  type="nivo-calendar"
  data={[{ day: '2024-03-01', value: 12 }]}
  from="2024-03-01"
  to="2024-07-12"
  title="## Actividad del usuario"
  actions={<button onClick={refresh}>Refrescar</button>}
  onDayClick={(day) => openDrawPanel(day)}
/>
```

**Notas:** `recharts`, `@nivo/core`, `@nivo/pie` y `@nivo/calendar` vienen empaquetados como `dependencies` de la librería — no hace falta instalarlos en el proyecto consumidor. `type="pie"` usa Nivo (reemplazó una implementación previa en Recharts); `type="line"`/`"bar"` siguen en Recharts. Choropleth (`@nivo/geo`) se evaluó pero no se implementó: requiere un GeoJSON de `features` que la librería no embebe (queda a criterio del consumidor agregarlo si lo necesita).

---

### ChatWindow

Ventana de chat completa (header de contacto, lista de mensajes con auto-scroll, indicador de "escribiendo" y composer) con un mini-lenguaje de formato propio que se traduce a Markdown.

**Import:**
```jsx
import ChatWindow from '../ChatWindow/index'; // export default
```

**Uso básico:**
```jsx
<ChatWindow
  messages={messages}
  currentUser={{ id: 'user-1' }}
  selectedContact={selectedContact}
  onSend={(text) => sendMessage(text)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `messages` | array de `{ id, from, content, createdAt }` | `[]` | Lista de mensajes; `content` puede ser string (parseado con el mini-formato) o un nodo React |
| `currentUser` | object `{ id }` | `{}` | Usuario actual, usado para alinear mensajes propios |
| `selectedContact` | object `{ id, name, avatarUrl, raw }` | `{}` | Contacto activo mostrado en el header |
| `isTyping` | boolean | `false` | Muestra el indicador de "escribiendo" |
| `onSend` | function(text) | — | Handler al enviar un mensaje (Enter o botón enviar) |
| `showHeader` | boolean | `true` | Muestra/oculta el header del hilo |
| `isMobile` | boolean | `false` | Muestra botón "Volver" en el header (para layout móvil) |
| `showContactsList` | boolean | `false` | Declarado pero no usado en el render actual |
| `handleBackToList` | function | — | Handler del botón "Volver" en modo móvil |
| `isLoading` | boolean | `false` | Muestra el componente `Loading` en el área de mensajes |
| `loadingText` | string | `'Cargando hilo...'` | Texto base del `Loading` del hilo. |
| `loadingProps` | object | `{}` | Props adicionales para el `Loading` del hilo (`variant`, `size`, `phrases`, `color`, `className`, etc.); se aplican al final y prevalecen sobre `loadingText` y el tamaño interno. |
| `placeholder` | string | `'Escribe tu mensaje aquí...'` | Placeholder del textarea de composición |
| `autoCorrect` | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real en el textarea del chat; pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| `accentColor` | string | — | Color de acento (`--chat-accent`) |
| `accentColorDark` | string | — | Color de acento oscuro (`--chat-accent-dark`) |

**Ejemplos:**
```jsx
<ChatWindow messages={messages} currentUser={currentUser} selectedContact={selectedContact} isTyping onSend={handleSend} />

<ChatWindow
  messages={messages}
  currentUser={currentUser}
  selectedContact={selectedContact}
  isMobile
  handleBackToList={() => setSelected(null)}
  onSend={handleSend}
/>
```

**Notas:** El texto de cada mensaje soporta un mini-formato propio: `**texto**` para resaltado (vía `GreenHighlight`), `$Label|url$` para enlaces (`BlueLink`) y `(texto)` para bloques copiables (`CopyText`); todo se convierte a Markdown y se renderiza con `MarkdownContent`. Depende de `UserAvatar`, `Loading`, `CopyText`, `GreenHighlight`, `BlueLink` y `MarkdownContent`, además de `Popover` de Material-UI para el menú de ayuda de formato.

---

### Checks

Ítem de checkbox de permisos: fila completa clicable con un `Checkbox` de Material-UI y una etiqueta, pensado para listas de permisos/opciones.

**Import:**
```jsx
import PermissionCheckboxItem from '../Checks/index'; // export default
```

**Uso básico:**
```jsx
<PermissionCheckboxItem
  label="Ver historial clínico"
  checked={checked}
  onChange={() => setChecked(!checked)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `label` | string | — | Texto de la opción (también usado como texto del tooltip sobre el checkbox) |
| `checked` | boolean | `false` | Estado marcado/desmarcado |
| `indeterminate` | boolean | `false` | Estado indeterminado (ej. selección parcial en checkbox maestro de `Table variant="inbox"`) |
| `onChange` | function | — | Handler al hacer click en toda la fila (no solo en el checkbox) |
| `disabled` | boolean | `false` | Deshabilita la fila y el checkbox |
| `size` | `'small'` \| `'medium'` | `'medium'` | Tamaño del `Checkbox` de MUI |
| `iconOnly` | boolean | `false` | Renderiza únicamente el checkbox compacto sin padding ni etiqueta |
| `stopPropagation` | boolean | `false` | Detiene la propagación del click al contenedor padre (útil dentro de filas clicables) |
| `ariaLabel` | string | — | Etiqueta accesible del input checkbox (útil cuando `iconOnly` es `true`) |
| `checkedBgColor` | string | — | Color de fondo cuando está marcado (`--checks-checked-bg`) |
| `checkColor` / `uncheckedColor` | string | tema | Colores del ícono del checkbox marcado/indeterminado y sin marcar |

**Ejemplos:**
```jsx
<PermissionCheckboxItem label="Editar información de pacientes" checked onChange={toggle} />

<PermissionCheckboxItem label="Eliminar registros (bloqueado)" checked={false} disabled onChange={toggle} />
```

**Notas:** Todo el `ButtonBase` es clicable (no solo el checkbox visual), y el checkbox interno tiene `tabIndex={-1}` para que el foco recaiga en el contenedor.

---

### Chip

Píldora compacta y reutilizable para contadores con ícono (ej. `[🖼 1]`), etiquetas, filtros activos y acciones rápidas (sin MUI). Soporta ícono izquierdo o derecho configurable (`icon`, `showIcon`, `iconPosition`, `iconSize`, `endIcon`), variantes (`outlined`, `filled`, `soft`), tamaños (`small`, `medium`, `large`), radio de borde, estado interactivo/seleccionado, botón de borrado (`onDelete`) y personalización completa de colores por prop. Reutilizado internamente por la barra de filtros activos de `Table`.

**Import:**
```jsx
import { Chip } from 'anteriority-ui'; // o import Chip from 'screens/components/Chip';
```

**Uso básico:**
```jsx
import { Chip } from 'anteriority-ui';
import { Image } from 'anteriority-ui/lucide';

<Chip
  icon={Image}
  label={1}
  size="small"
  variant="outlined"
  bgColor="#1f2433"
  textColor="#cbd5e1"
  iconColor="#cbd5e1"
  borderColor="#334155"
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `label` | `node` | — | Texto o valor principal (soporta números incluido `0`, strings o JSX). Si se omite, renderiza `children`. |
| `children` | `node` | — | Contenido alternativo cuando no se pasa `label`. |
| `icon` | componente \| JSX | — | Ícono principal (componente de `lucide-react` o nodo JSX). |
| `showIcon` | `boolean` | `true` | Muestra u oculta `icon` sin necesidad de quitar la prop. |
| `iconPosition` | `'left'` \| `'right'` | `'left'` | Posición de `icon` respecto al contenido. |
| `iconSize` | `number` | `14` / `16` / `18` según `size` | Tamaño del ícono en px. |
| `endIcon` | componente \| JSX | — | Ícono adicional al final (antes del botón de borrado). |
| `avatar` | `node` | — | Avatar opcional a la izquierda (compatibilidad con uso de `<Chip avatar={<Avatar />} />`). |
| `variant` | `'outlined'` \| `'filled'` \| `'soft'` | `'outlined'` | Variante visual (`soft` deriva fondo, texto y borde suaves desde `accentColor`). |
| `size` | `'small'` \| `'medium'` \| `'large'` | `'medium'` | Escala de altura, padding y tipografía. |
| `radius` | `number` \| `string` | `'999px'` | Radio del borde (`--chip-radius`). |
| `fullWidth` | `boolean` | `false` | Hace que el chip ocupe el 100% del ancho disponible. |
| `maxWidth` | `number` \| `string` | — | Ancho máximo opcional; trunca el texto largo con elipsis. |
| `clickable` | `boolean` | `Boolean(onClick)` | Activa estilos e interacción de botón (teclado `Enter`/`Space`). |
| `selected` | `boolean` | `false` | Resalta el chip como seleccionado. |
| `disabled` | `boolean` | `false` | Deshabilita interacción y reduce opacidad. |
| `onClick` | `function(event)` | — | Handler al pulsar el chip. |
| `onDelete` | `function(event)` | — | Muestra el botón de borrado (`×`) y ejecuta el callback deteniendo la propagación. |
| `deleteIcon` | componente \| JSX | `X` (`lucide-react`) | Ícono personalizado del botón de borrado. |
| `deleteIconSize` | `number` | `12` / `14` / `16` según `size` | Tamaño del ícono de borrado en px. |
| `deleteAriaLabel` | `string` | `'Eliminar'` | Etiqueta accesible del botón de borrado. |
| `deleteButtonProps` | `object` | `{}` | Props passthrough reenviadas al `<button>` interno de borrado. |
| `bgColor` / `textColor` / `iconColor` / `borderColor` / `accentColor` | `string` | según `variant` | Colores de fondo (`--chip-bg`), texto (`--chip-text`), ícono (`--chip-icon`), borde (`--chip-border`) y acento (`--chip-accent`). |
| `hoverBgColor` / `hoverBorderColor` / `hoverTextColor` | `string` | derivados | Colores de hover cuando el chip es interactivo. |
| `deleteIconColor` / `deleteHoverBgColor` / `deleteHoverColor` | `string` | heredan de `iconColor` / `currentColor` | Colores del botón de borrado en reposo y hover. |
| `className` / `style` / `...props` | `string` / `object` | `''` / `{}` | Clase, estilos inline y atributos adicionales sobre el contenedor raíz. |

**Constantes estáticas:** `Chip.VARIANTS` (`OUTLINED`, `FILLED`, `SOFT`), `Chip.SIZES` (`SMALL`, `MEDIUM`, `LARGE`), `Chip.ICON_POSITIONS` (`LEFT`, `RIGHT`).

---

### ColorPicker

Selector de color: botón con muestra + hex que despliega un popover con área de saturación/brillo, barra de matiz y edición numérica en HEX, RGB o HSL. Lógica portada del `ColorPickerPanel` de Workspace-Backoffice-Web (sin `energy-ui` ni `i18next`).

**Import:**
```jsx
import ColorPicker from '../ColorPicker/index'; // export default (memo), archivo index.jsx
```

**Uso básico:**
```jsx
const [color, setColor] = useState('#1717FF');
<ColorPicker label="Color" value={color} onChange={setColor} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| value | string | `'#000000'` | Color en hex de 6 dígitos (con o sin `#`). Controlado: si cambia desde afuera, el panel se resincroniza. |
| onChange | function | — | Recibe el hex en mayúsculas (`'#RRGGBB'`). Durante el arrastre se emite con throttle de 80 ms y se hace flush al soltar. |
| label | string | — | Etiqueta sobre el botón. |
| ariaLabel | string | `label` | `aria-label` del botón. |
| disabled | boolean | `false` | Deshabilita el selector. |
| placement | string | `'bottom-start'` | Posición del popover (se voltea/ajusta solo si no hay espacio). |
| labels | object | textos en español | Textos traducibles: `saturation`, `hue`, `invalidHex`, `invalidRgb`, `invalidHsl`, `channels` (`r g b h s l`). |
| className | string | `''` | Clase CSS del contenedor. |
| bgColor / textColor / borderColor / accentColor | string | blanco / `#1e293b` / `#e2e8f0` / `#1717ff` | Colores del botón y del popover. |

**Notas:** Accesible por teclado (flechas sobre el área de saturación y la barra de matiz, Escape cierra). Soporta mouse y touch (pointer events). Un valor inválido en HEX/RGB/HSL muestra error y se restaura al salir del campo.

---

### CommandPalette

Paleta de comandos modal con búsqueda, navegación por teclado, agrupación por categoría y estados de carga mediante `Loading` o `Skeleton`.

**Props de carga:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `isLoading` | boolean | `false` | Sustituye los resultados por el estado de carga. |
| `loadingType` | `'spinner'` \| `'skeleton'` | `'spinner'` | Selecciona `Loading` o filas `Skeleton`. |
| `loadingVariant` | string | `'default'` | Variante base del `Loading`. |
| `loadingProps` | object | `{}` | Props adicionales para `Loading` (`size`, `text`, `phrases`, `color`, `className`, etc.); se aplican al final y prevalecen sobre la variante/tamaño internos. |
| `skeletonCount` | number | `4` | Cantidad de filas cuando `loadingType="skeleton"`. |

---

### Container

Envoltorio de tarjeta genérico para secciones de contenido, con soporte opcional de paginación integrada (`Paginador` de Material-UI) de un indicador de pasos integrado (`Stepper`) y de un formulario generado desde un JSON Schema (`SchemaForm`). El formulario y el `Stepper` son independientes: funcionan juntos o por separado.

**Import:**
```jsx
import Container from '../Container'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<Container>
  <p>Contenido de ejemplo dentro del contenedor.</p>
</Container>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | node | — | Contenido del contenedor |
| `className` | string | `''` | Clase CSS adicional |
| `showPagination` | boolean | `false` | Muestra el bloque de paginación al pie (oculto automáticamente si los ítems son menores que `pageSize`, configurable con `hidePaginationBelowPageSize`). |
| `totalItems` / `itemCount` | number | — | Total de ítems de la lista. Si se pasa, el paginador solo se muestra cuando `totalItems >= pageSize` (ej. desde 5 ítems con `pageSize=5`, desde 10 con `pageSize=10`) y calcula `paginationCount` automáticamente si no se pasa explícitamente. Si no se pasa y `paginationCount <= 1`, `Container` infiere la cantidad de filas del `Table`/listado hijo. |
| `hidePaginationBelowPageSize` | boolean | `true` | Oculta el `Paginador` cuando el total de ítems es menor que `pageSize`. Pasar `false` para mostrarlo siempre que `showPagination` sea `true`. |
| `paginationCount` | number | auto (`Math.ceil(totalItems / pageSize)`) o `10` | Total de páginas para el `Paginador`. |
| `paginationPage` | number | `1` | Página actual |
| `onPaginationChange` | function | — | Handler de cambio de página |
| `paginationProps` | object | `{}` | Props adicionales pasadas directo al `Paginador` |
| `pageSize` | number | `10` | Tamaño de página actual |
| `pageSizeOptions` | array | `[5, 10, 20, 50]` | Opciones de tamaño de página |
| `onPageSizeChange` | function | — | Handler de cambio de tamaño de página |
| `showStepper` | boolean | `false` | Muestra un `Stepper` arriba del contenido (bajo el `header`), con una línea separadora. Al cambiar `activeStep` la vista sube hasta el `Stepper` (`scrollIntoView` con un margen de 96px, `scroll-margin-top`), sin hacerlo al montar. |
| `steps` | array | `[]` | Pasos del `Stepper` (ver sección Stepper). |
| `activeStep` | number | `0` | Índice del paso activo. |
| `onStepClick` | function(index, step) | — | Hace clicables los pasos completados. |
| `stepperProps` | object | `{}` | Props adicionales pasadas directo al `Stepper` (colores, `orientation`, `size`, `surface`, etc.), spread al final: si repite `steps`/`activeStep`/`onStepClick`, gana este objeto. Por defecto usa `surface="plain"` para no duplicar la tarjeta. |
| `schema` | object | — | JSON Schema: si viene, el `Container` renderiza un formulario (`SchemaForm`) después de `children` y antes de la paginación. No requiere `showStepper`. Si no viene pero `showStepper` está activo y el paso activo trae `steps[i].schema` (y opcional `steps[i].uiSchema`), se muestra el del paso. |
| `uiSchema` | object | — | `uiSchema` de rjsf para el `schema` propio. |
| `formData` | object | — | Valores del formulario (controlado). |
| `onFormChange` | function(formData, event) | — | Se llama en cada cambio. |
| `onFormSubmit` | function(formData, event, { step, stepData }) | — | Se llama al enviar un formulario válido. `formData` trae todo lo acumulado en `formData`; el 3er argumento trae `step` (índice del paso activo, `undefined` sin `steps` por paso) y `stepData` (solo los campos del `schema` que se acaba de enviar), ideal para guardar cada paso por separado. |
| `onFormError` | function | — | Se llama si el envío falla la validación. |
| `formDisabled` | boolean | `false` | Deshabilita el formulario. |
| `showFormSubmit` | boolean | `true` | Muestra el botón de envío del formulario (texto con `schemaFormProps.submitText`). |
| `schemaFormProps` | object | `{}` | Props adicionales pasadas directo a `SchemaForm` (`widgets`, `fieldGap`, `errorMessages`, `submitText`, etc.), spread al final: gana sobre las props nombradas. Por defecto el `Container` pasa `inputVariant: 'underline'` (campos sin caja, solo la línea inferior); para volver a la caja: `schemaFormProps={{ inputVariant: 'outlined' }}`. |
| `loading` | boolean | `false` | Oculta el `Stepper`, el formulario (`schema`) y la paginación, y muestra un `Loading` en su lugar. Pensado para cuando los pasos y el schema vienen de un JSON que todavía se está pidiendo. El `header` y `children` siguen visibles (los controla el consumidor). |
| `formLoading` | boolean | `false` | Muestra el skeleton solo en el lugar del formulario y deja visibles el `Stepper`, el `header` y `children`. Pensado para pedir el `schema` de cada paso de a uno (un paso sin `schema` aún no muestra formulario). `loading` tiene prioridad. |
| `loadingText` | string | — | Texto del `Loading`. |
| `loadingVariant` | string | `'skeleton'` | `'skeleton'` (default): con `showStepper` y/o `schema` muestra un esqueleto con la forma del contenido (círculos con línea para el stepper y campos para el formulario, en las mismas columnas del `uiSchema`); sin ellos, las líneas del `Loading` `skeleton`. Cualquier otra variante se pasa al `Loading` (ver [Loading](#loading)). `loadingText` no se muestra en `skeleton`. |
| `showFormSkeleton` | boolean | `showStepper \|\| !!schema` | Fuerza (o quita) los campos del esqueleto; útil si el `schema` llega recién con los datos y `showStepper` está apagado. |
| `loadingColor` | string | — | Color del `Loading` (también el de la carga del módulo del formulario). |
| `loadingProps` | object | `{}` | Props adicionales pasadas directo a `Loading` (`size`, `phrases`, `color`, `className`, etc.), spread al final. También se reenvían al loading que aparece mientras se carga dinámicamente el módulo `SchemaForm`. |
| `wattermarkText` | string | `'Desarrollado por AnteriorityUI'` | Texto del banner de marca de agua (solo con `wattermark`). |
| `wattermarkProps` | object | `{}` | Props adicionales pasadas directo al banner (`Barnner`: `type`, `icon`, `textColor`, `borderColor`, `bgColor`, etc.), spread al final: gana sobre el `bgColor` por defecto (`'#e1ddecff'`). |
| `schemaMissingLabel` | string | — | Mensaje que se muestra si no se pudo cargar el formulario (falta `@rjsf/core`). Sin prop, el de `ErrorState`. |
| `header` | node | — | Topbar propio del Container (títulos, filtros, acciones). Ocupa todo el ancho de la tarjeta, sobre el contenido. |
| `stickyHeader` | boolean | `true` | Con `header`: lo deja fijo arriba (`position: sticky`) del área con scroll, así el contenido que sube pasa por debajo en vez de quedar cortado. Requiere que el scroll lo haga un ancestro (ej. el área de `AppShell`). |
| `collapsibleHeader` | boolean | `false` | Con `header`: muestra un botón circular flotante en la esquina superior derecha para ocultar y desplegar suavemente el `header` (usa `ModalTooltip` adaptativo). |
| `headerCollapsed` | boolean | — | Control manual del estado colapsado del `header` (solo con `collapsibleHeader`). |
| `defaultHeaderCollapsed` | boolean | `false` | Estado inicial colapsado del `header` en modo no controlado (solo con `collapsibleHeader`). |
| `onHeaderCollapsedChange` | function(collapsed) | — | Callback al alternar el estado colapsado del `header`. |
| `headerCollapseLabel` / `headerExpandLabel` | string | `'Ocultar barra superior'` / `'Mostrar barra superior'` | Texto del tooltip y `aria-label` del botón flotante cuando el `header` está visible u oculto. |
| `headerCollapseIcon` / `headerExpandIcon` | node \| ComponentType | `<ChevronUp size={16} />` / `<ChevronDown size={16} />` | Íconos del botón flotante de colapso/despliegue. |
| `headerToggleTooltipProps` | object | `{}` | Props adicionales reenviadas al `ModalTooltip` del botón flotante (`position`, `delay`, `bgColor`, `textColor`, `borderColor`, etc.). |
| `headerBgColor` / `headerTextColor` / `headerBorderColor` | string | `#ffffff` / heredado / `rgba(0, 0, 0, 0.08)` | Colores del `header` (el fondo debe ser opaco para tapar el contenido que pasa por debajo). |
| `headerToggleBgColor` / `headerToggleColor` / `headerToggleBorderColor` / `headerToggleHoverBgColor` | string | `#ffffff` / `#0f172a` / `rgba(15, 23, 42, 0.12)` / `#f8fafc` | Colores del botón circular flotante que oculta/despliega el `header` (`--container-header-toggle-*`). |
| `borderColor` | string | `'rgba(0, 0, 0, 0.08)'` | Color del borde del contenedor (`--container-border`). Por defecto un negro claro sutil. |
| `bgImage` | string | — | URL de una imagen de fondo, renderizada detrás del contenido (capa independiente del `backdrop-filter` existente) |
| `blurBackground` | boolean | `false` | Difumina la imagen de `bgImage` (no afecta el `backdrop-filter` del contenido, que sigue activo siempre por compatibilidad) |
| `...props` | — | — | Cualquier otra prop (ej. `onClick`, `id`, `style`) se pasa al `div` raíz |

**Guardar paso a paso o todo al final:** `formData` lo controlas tú y se acumula entre pasos. Para guardar cada paso, en `onFormSubmit(values, event, { step, stepData })` llama a tu API con `stepData` (solo los campos de ese paso), usa `formDisabled` mientras guarda y avanza `activeStep`. Para un único envío, avanza en cada submit y llama a la API solo en el último paso con `values` (todo acumulado). Si el `schema` de cada paso llega por separado, ve completando `steps[i].schema` y usa `formLoading` mientras llega (a diferencia de `loading`, mantiene visible el `Stepper`).

**Formato del JSON (Stepper + formulario):** el `Container` se alimenta con datos, así que los pasos y los formularios pueden venir de un único JSON del backend. Todo es opcional; el `Stepper` aparece solo si hay `steps` y el formulario si hay `schema` (propio o del paso activo).
```jsx
const config = {
  steps: [                                   // → Stepper
    {
      label: 'Titular',                      // obligatorio
      description: '…', error: false, disabled: false, icon: '…',   // opcionales (ver Stepper)
      schema: { type: 'object', required: ['nombre'],                // formulario de ESE paso
        properties: { nombre: { type: 'string', title: 'Nombre' } } },
      uiSchema: { 'ui:options': { columns: 2 } },                   // opcional
    },
    { label: 'Confirmar', schema: { type: 'object', properties: { acepta: { type: 'boolean', title: 'Acepto' } } } },
  ],
  // O un formulario único, con o sin steps:
  // schema: { … }, uiSchema: { … },        // el uiSchema raíz también es el fallback de los pasos sin uiSchema
};

<Container
  showStepper={!!config.steps}
  steps={config.steps ?? []}
  activeStep={step}
  onStepClick={setStep}
  schema={config.schema}
  uiSchema={config.uiSchema}
  formData={data}
  onFormChange={setData}
  onFormSubmit={() => setStep(step + 1)}
  loading={!config}
/>
```
`uiSchema` útil: `'ui:options': { columns: 2, columnFlow: 'column' | 'row' }` (columnas), por campo `{ 'ui:options': { colSpan: 'full' } }` (ancho completo) o `{ 'ui:widget': 'textarea' }`. Para editar estos JSON en vivo, ver las stories **Container (JSON)** en Storybook.

**Ejemplos:**
```jsx
<Container
  showPagination
  paginationCount={50}
  paginationPage={1}
  pageSize={10}
  onPaginationChange={handlePageChange}
  onPageSizeChange={handlePageSizeChange}
>
  <p>Lista de resultados paginados.</p>
</Container>

<Container showStepper steps={[{ label: 'Titular' }, { label: 'Ubicación' }, { label: 'Confirmar' }]} activeStep={step} onStepClick={setStep}>
  <p>Contenido del paso actual.</p>
</Container>

<Container schema={schema} formData={data} onFormChange={setData} onFormSubmit={save} schemaFormProps={{ submitText: 'Guardar' }} />

<Container
  showStepper
  steps={[{ label: 'Titular', schema: titularSchema }, { label: 'Ubicación', schema: ubicacionSchema }]}
  activeStep={step}
  onFormSubmit={() => setStep(step + 1)}
/>

<Container bgImage="/fondo.jpg" blurBackground style={{ minHeight: '100vh' }}>
  <p>Contenedor usado como fondo de pantalla completa, con imagen difuminada detrás.</p>
</Container>
```

**Notas:**
- El formulario requiere `@rjsf/core` (peer opcional) y se carga con import dinámico solo cuando hay `schema`: quien no lo usa no necesita instalarlo.
- Para usar `Container` como fondo de pantalla completa, combinar con `style={{ minHeight: '100vh', maxWidth: 'none' }}` (el `max-width: 1300px` por defecto está pensado para secciones de contenido, no para fondos).

---

### CopyText

Texto/código con click-to-copy o **botón independiente** (`mode="button"` / `iconOnly`) para copiar texto plano o **Markdown con imágenes** (`smartMarkdown`, vía `ClipboardItem` multi-formato `text/plain` + `text/html` + `image/png` con degradación segura ante CORS/errores). Muestra feedback visual (ícono de check) y `ModalTooltip`.

**Import:**
```jsx
import { CopyText } from 'anteriority-ui';
```

**Uso básico:**
```jsx
{/* Inline clásico */}
<CopyText text="ABC-12345-XYZ" />

{/* Botón independiente con copiado inteligente de Markdown + imágenes */}
<CopyText
  mode="button"
  smartMarkdown
  text={markdownConImagenes}
  label="Copiar contenido"
  copiedLabel="¡Copiado!"
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `text` | string | `''` | Texto o Markdown a copiar al portapapeles (también se muestra en `mode="inline"`). |
| `mode` | `'inline'` \| `'button'` | `'inline'` | `'inline'` muestra la pastilla con el texto; `'button'` renderiza un `Button` independiente sin imprimir el texto largo. |
| `iconOnly` | boolean | `false` | Muestra solo el ícono circular (`Copy` / `Check`) usando `Button`. |
| `smartMarkdown` | boolean | `true` si se pasan `images`/`resolveImageBlob`, si no `false` | Usa `useSmartMarkdownCopy` (`copyMarkdownSmart`) para copiar Markdown + HTML seguro + binario `image/png` (con fallback a texto). |
| `images` / `resolveImageBlob` | object \| `Map` / `(src, ref) => Promise<Blob \| string>` | — | Mapa o resolver personalizado de imágenes para `smartMarkdown`. |
| `includeHtml` / `includeImageBinary` | boolean / boolean | `true` / `true` | Controla qué formatos MIME se adjuntan en `ClipboardItem` cuando `smartMarkdown` está activo. |
| `label` / `copiedLabel` | string / string | `'Copiar'` / `'Copiado'` | Texto del botón en `mode="button"` (y `aria-label` en `iconOnly`). |
| `tooltip` / `copiedTooltip` | string / string | `'Haga clic para copiar'` / `'¡Copiado!'` | Textos del `ModalTooltip`. |
| `variant` / `size` / `disabled` / `resetMs` | string / string / boolean / number | `'outline'` / `'small'` / `false` / `2000` | Configuración del `Button` en `mode="button"` y duración del feedback. |
| `bgColor` / `borderColor` / `textColor` / `iconColor` / `copiedColor` / `hoverBgColor` | string | — | Props de color completas (inline y botón). |
| `onCopy(result)` / `onError(result)` | function | — | Callbacks con el resultado (`{ ok, mode, copiedImages, skippedImages }`). |
| `buttonProps` | object | `{}` | Props passthrough reenviadas al `Button` interno en `mode="button"`. |

**Ejemplos:**
```jsx
<CopyableText text="f47ac10b-58cc-4372-a567-0e02b2c3d479" />
```

**Notas:** Muestra un `ModalTooltip` con "Haga clic para copiar" / "¡Copiado!" según el estado; requiere un contexto de navegador con `navigator.clipboard` disponible (HTTPS o localhost).

---

### CountdownBar

Barra de progreso/cuenta regresiva animada, con color interpolado dinámicamente según el progreso; soporta modo temporizador automático (por duración o fecha de expiración) o modo de valor controlado externamente, y una variante "overlay" a pantalla completa.

**Import:**
```jsx
import CountdownBar from '../CountdownBar'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<CountdownBar active duration={10000} onComplete={() => console.log('listo')} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `active` | boolean | — | Si es `false`, el componente no renderiza nada |
| `duration` | number (ms) | `10000` | Duración del temporizador cuando no se usa `value`/`expiresAt` |
| `onComplete` | function | — | Callback al llegar a 0 |
| `height` | string | `'6px'` | Alto de la barra |
| `width` | string | `'100%'` | Ancho del wrapper |
| `colors` | array de strings hex | `['#ef4444', '#f59e0b', '#10b981', '#3b82f6']` | Gradiente de colores interpolado según el progreso (rojo→azul de fin a inicio) |
| `expiresAt` | string/Date | — | Fecha/hora de expiración absoluta, alternativa a `duration` |
| `totalDuration` | number (ms) | `900000` | Duración total usada para calcular el % cuando se usa `expiresAt` |
| `value` | number (0-100) | — | Si se define, el progreso es controlado externamente (ignora el temporizador interno) |
| `increment` | boolean | `false` | Cuando se usa `value`, invierte la barra para que se vea "creciente" en vez de "decreciente" |
| `isOverlay` | boolean | `false` | Renderiza la barra centrada como overlay de pantalla, con `overlayMessage` |
| `overlayMessage` | string | — | Mensaje mostrado sobre la barra en modo overlay |
| `showTooltip` | boolean | `true` | Envuelve la barra en `ModalTooltip` (porcentaje o segundos). `false` la deja sin tooltip |
| `color` | string | — | Color sólido de la barra; si se pasa, reemplaza el gradiente de `colors` |
| `trackColor` | string | `#f1f5f9` | Fondo de la pista (`transparent` para que solo se vea la barra) |
| `borderColor` | string | `#e2e8f0` | Borde de la pista |

**Ejemplos:**
```jsx
<CountdownBar active duration={15000} height="10px" colors={['#ef4444', '#f97316', '#22c55e']} onComplete={handleDone} />

<CountdownBar active value={65} increment height="8px" />

<CountdownBar active duration={8000} isOverlay overlayMessage="Guardando cambios, no cierres esta ventana..." onComplete={handleDone} />
```

**Notas:** Envuelve la barra en `ModalTooltip` mostrando el porcentaje o segundos restantes. El hook interno `useCountdown` (en `utils.js`) captura `expiresAt`/`totalDuration` solo la primera vez que se activa.

---

### DateTag

Etiqueta/chip que muestra una fecha (y hora) formateada en español con un ícono de calendario.

**Import:**
```jsx
import DateTag from '../DateTag'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<DateTag date="2026-09-12T10:30:00" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `date` | string \| Date | — | Fecha a mostrar; si es falsy, el componente no renderiza nada |
| `bgColor` | string | `'var(--tag-bg, #f1f5f9)'` | Color de fondo |
| `textColor` | string | `'var(--tag-text, #475569)'` | Color de texto |
| `iconColor` | string | usa `textColor` como fallback | Color del ícono de calendario |
| `style` | object | `{}` | Estilos inline adicionales (tienen prioridad sobre `bgColor`/`textColor`) |

**Ejemplos:**
```jsx
<DateTag date="2026-01-05T08:00:00" bgColor="#fee2e2" textColor="#b91c1c" />

<DateTag date="2026-12-25T00:00:00" bgColor="#dcfce7" textColor="#166534" iconColor="#16a34a" />
```

**Notas:** El formato de fecha es fijo: `dd/MM/yyyy HH:mm` en locale `es-ES` (vía `toLocaleString`), no configurable por props.

---

### DesplegablePanel

Panel/fila expandible tipo "settings" (acordeón de un solo ítem): muestra un ícono, título y descripción, y al hacer click alterna la visibilidad de su contenido (controlado externamente vía `isOpen`/`onToggle`).

**Import:**
```jsx
import DesplegablePanel from '../DesplegablePanel'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<DesplegablePanel
  title="Notificaciones"
  description="Administra cómo recibes las alertas del sistema"
  icon={Bell}
  isOpen={open}
  onToggle={() => setOpen(!open)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `title` | string | — | Título de la fila |
| `description` | string | — | Descripción secundaria (opcional) |
| `icon` | componente (lucide-react) | — | Ícono a la izquierda |
| `iconColorVariant` | `'blue' \| 'green' \| 'purple' \| 'red' \| 'green2'` | — | Variante de color predefinida del contenedor del ícono |
| `iconColor` | string | — | Sobrescribe el color del ícono (`--dp-icon-color`) |
| `iconBgColor` | string | — | Sobrescribe el fondo del ícono (`--dp-icon-bg`) |
| `isOpen` | boolean | `false` | Controla si el contenido (`children`) está expandido |
| `onToggle` | function | — | Handler al hacer click en la fila |
| `action` | node | — | Si se define, reemplaza la flecha (chevron) por este contenido a la derecha |
| `children` | node | — | Contenido expandible, solo se renderiza si `isOpen` es `true` |

**Ejemplos:**
```jsx
<DesplegablePanel
  title="Seguridad"
  description="Configura las opciones de seguridad de tu cuenta"
  icon={Shield}
  iconColorVariant="green"
  isOpen
  onToggle={toggle}
>
  <p>Aquí puedes activar la autenticación en dos pasos.</p>
</DesplegablePanel>

<DesplegablePanel
  title="Perfil"
  icon={User}
  action={<span style={{ fontSize: '0.8rem', color: '#64748b' }}>Editar</span>}
  onToggle={toggle}
/>
```

**Notas:** El componente es totalmente controlado: no maneja estado interno de apertura, depende de que el consumidor guarde `isOpen` y actualice en `onToggle`.

---

### DrawPanel

Panel lateral (drawer) deslizante renderizado vía portal, con header, footer de acciones opcional, barra de progreso (`CountdownBar`) opcional y protección contra cierre accidental cuando hay cambios sin guardar. Además puede **pintar un formulario dinámico a partir de un JSON Schema** (prop `schema`, ver [Modo JSON Schema](#drawpanel-modo-json-schema) más abajo): según el JSON que le llegue, el panel arma los campos, valida, y el botón confirmar del footer envía el formulario.

**Import:**
```jsx
import DrawPanel from '../DrawPanel'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<DrawPanel
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Detalle del registro"
  description="Revisa la información antes de continuar"
  width="420px"
>
  <p>Contenido del panel lateral.</p>
</DrawPanel>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `isOpen` | boolean | — | Controla apertura/cierre (anima entrada/salida antes de desmontar) |
| `onClose` | function | — | Handler de cierre (click en overlay, botón X o cancelar) |
| `title` | string | — | Título del panel (renderizado con `Text`) |
| `headerExtra` | node | — | Contenido inline renderizado junto al título en el header (ej. un `Chip` contador `• 2 activos`) |
| `headerActions` | node | — | Acciones renderizadas en el lado derecho del header, inmediatamente a la izquierda del botón de cerrar (ej. botón `Limpiar filtros`) |
| `closeIcon` | component | `XCircle` (lucide-react) | Ícono del botón de cerrar; recibe `size` y `color` como props (mismo contrato que cualquier ícono de lucide-react) |
| `closeIconSize` | number | `24` | Tamaño en px pasado a `closeIcon` |
| `closeButtonProps` | object | — | Props adicionales spreadeadas sobre el `Button` de cerrar del header (ej. `circle={false}`, `variant`, `style` para botón cuadrado con borde) |
| `footer` | node | — | Contenido libre para reemplazar los botones por defecto del footer manteniendo el contenedor fijo del panel |
| `description` | string | — | Texto descriptivo, ubicado según `descriptionPosition` |
| `descriptionPosition` | `'top' \| 'bottom' \| 'body'` | `'top'` | Dónde se muestra la descripción (o el `markdown`): `'top'` en el encabezado, junto al título; `'bottom'` al final del cuerpo, separado por una línea; `'body'` al inicio del cuerpo, como contenido normal (ideal para un markdown largo con tablas o listas, que no debe quedar pegado al título). |
| `markdown` | string | — | Texto markdown renderizado con `MarkdownContent` (negritas, listas, links, tablas, `{color:..}`, bloques copiables, Mermaid). Si viene, reemplaza a `description` y respeta `descriptionPosition`. |
| `markdownProps` | object | — | Props extra para el `MarkdownContent` interno (`components`, `linkColor`, `images`, labels de copiar…). |
| `richChatInput` | boolean \| object | `false` | Renderiza un `RichChatInput` nativo fijo en el footer. Puede ser `true` para usar `richChatInputProps`, o un objeto con las props del editor. |
| `richChatInputProps` | object | `{}` | Props del `RichChatInput` cuando `richChatInput` es `true` (por ejemplo `value`, `onChange`, `onSend`, `tools` y `placeholder`). |
| `children` | node | — | Contenido principal del panel |
| `width` | string | `'400px'` | Ancho máximo del panel |
| `showActions` | boolean | `true` | Muestra footer con botones cancelar/confirmar |
| `showCancelButton` / `showConfirmButton` | boolean | `true` / `true` | Muestran u ocultan cada botón del footer (con `showActions`). Útil para dejar solo "Cerrar" al terminar un proceso, o "Reintentar" + "Cerrar" si falló. |
| `onConfirm` | function | — | Handler del botón confirmar |
| `confirmText` | string | `'Confirmar'` | Texto del botón confirmar (ignorado si `confirmButtonProps.children` viene definido) |
| `cancelText` | string | `'Cancelar'` | Texto del botón cancelar (ignorado si `cancelButtonProps.children` viene definido) |
| `confirmButtonProps` | object | — | Props adicionales spreadeadas sobre el `Button` de confirmar (override total: variant, color, icon, children, etc.) |
| `cancelButtonProps` | object | — | Props adicionales spreadeadas sobre el `Button` de cancelar (override total: variant, color, icon, children, etc.) |
| `formId` | string | — | Si se define, el botón confirmar es `type="submit"` con `form={formId}`. Con `schema` y sin `formId`, el panel genera uno automáticamente. |
| `schema` | object | — | JSON Schema que describe el formulario. Si se pasa, el panel renderiza un [SchemaForm](#schemaform) dentro del área de contenido (arriba de `children`). Ver [Modo JSON Schema](#drawpanel-modo-json-schema). |
| `uiSchema` | object | — | `uiSchema` de rjsf (widget por campo, `ui:options`, orden, etc.). Solo con `schema`. |
| `defaultFormData` | object | — | Datos iniciales del formulario cuando no se controla con `formData`. El panel vuelve a este valor cada vez que se cierra. Solo con `schema`. |
| `onFormDataChange` | `function(formData, event)` | — | Se llama en cada cambio de cualquier campo (con datos controlados o internos). Solo con `schema`. |
| `onSubmit` | `function(formData, event)` | — | Se llama al enviar el formulario **ya validado** (click en confirmar, o Enter). Solo con `schema`. |
| `onSubmitError` | function | — | Se llama cuando el envío falla la validación del schema (rjsf no llama a `onSubmit` en ese caso). Solo con `schema`. |
| `schemaFormProps` | object | — | Props extra pasadas al `SchemaForm` interno (`widgets`, `fields`, `templates`, `validator`, `readonly`, etc.). Solo con `schema`. |
| `schemaMissingLabel` | string | `'No se pudo cargar el formulario. Verificá que @rjsf/core esté instalado.'` | Mensaje mostrado si no se pudo cargar `SchemaForm` (típicamente, falta instalar `@rjsf/core`). Solo con `schema`. |
| `showStepper` | boolean | `false` | Muestra un `Stepper` vertical arriba del contenido del panel, pensado como seguimiento de un envío o proceso por etapas: el consumidor avanza `activeStep` a medida que cada etapa termina (por ejemplo, con los eventos del backend). Por defecto es vertical, con círculos chicos (28px), conectores punteados, más espacio entre pasos (36px) y la paleta del panel (`panelColor`, `textColor`, `mutedTextColor`, `borderColor`). |
| `steps` | `Array<{ label, description?, icon?, error?, loading? }>` | `[]` | Pasos del `Stepper` (ver sección Stepper). |
| `activeStep` | number | `0` | Paso activo; `steps.length` = todo completado. |
| `onStepClick` | function(index, step) | — | Hace clicables los pasos completados. |
| `stepperProps` | object | `{}` | Props adicionales pasadas directo al `Stepper` (`activeLoading`, `orientation`, `size`, colores, etc.), spread al final: pisa los defaults (`orientation="vertical"`, `surface="plain"`, `size`, `lineStyle="dashed"`, `stepGap` y la paleta del panel). |
| `loading` | boolean | `false` | Estado de carga de los botones del footer |
| `contentLoading` | boolean | `false` | Reemplaza `children` (y la descripción bottom) por un `Loading` centrado dentro del área de contenido |
| `contentLoadingText` | string | — | Texto mostrado bajo el spinner cuando `contentLoading` está activo (pasado a `Loading` como `text`; ignorado si `typeLoading` es `'skeleton'`) |
| `typeLoading` | string | `'default'` | Variante de `Loading` usada cuando `contentLoading` está activo. `'skeleton'`/`'Skeleton'` (sin distinguir mayúsculas) fuerza el placeholder de líneas; cualquier otro valor se pasa tal cual como `variant` a `Loading` (`'bars'`, `'bounce'`, `'box'`, o cualquier otro string, que cae al spinner `'default'` de `Loading` si no matchea ninguna variante) |
| `contentLoadingProps` | object | `{}` | Props adicionales para el `Loading` del contenido (`size`, `text`, `phrases`, `variant`, `color`, `className`, etc.); se aplican al final y también llegan al loader del `SchemaForm` dinámico. |
| `success` | boolean \| undefined | `undefined` | Pasado al `Button` de confirmar |
| `className` | string | `''` | Clase adicional en el panel |
| `showCountdown` | boolean | `false` | Muestra una `CountdownBar` dentro del header (debajo del título), pegada a la línea divisoria |
| `countdownActive` | boolean | `true` | Activa el temporizador de la `CountdownBar` |
| `countdownDuration` | number | — | Duración pasada a `CountdownBar` |
| `countdownOnComplete` | function | — | Callback al completar el countdown |
| `countdownExpiresAt` | string/Date | — | Fecha de expiración para `CountdownBar` |
| `countdownTotalDuration` | number | — | Duración total para `CountdownBar` |
| `countdownValue` | number | — | Valor manual de progreso (ver `calculatedProgress`) |
| `countdownHeight` | string | — | Alto de la `CountdownBar` |
| `countdownColors` | array | — | Colores de la `CountdownBar` |
| `countdownIncrement` | boolean | `true` | Modo incremental de la `CountdownBar` |
| `progressMode` | `'count' \| 'selection' \| 'form'` | `'count'` (`'form'` si hay `schema`) | Cómo se calcula el progreso automáticamente |
| `totalFields` | number | `0` | Total de campos (modo `'count'`) |
| `filledFields` | number | `0` | Campos completados (modo `'count'`) |
| `totalItems` | array | `[]` | Ítems totales (modo `'selection'`) |
| `selectedItems` | array | `[]` | Ítems seleccionados (modo `'selection'`) |
| `formData` | object | — | Datos del formulario (modo `'form'`, y para detectar cambios sin guardar). Con `schema`, son los datos **controlados** del formulario (junto con `onFormDataChange`); si no se pasa, el panel guarda los datos internamente. |
| `requiredFields` | array | `[]` | Campos requeridos a validar (modo `'form'`). Con `schema`, si no se pasa se usan los `required` del propio schema. |
| `panelColor` | string | `'#ffffff'` | Color de fondo del panel/header/footer |
| `textColor` | string | `'#0f172a'` | Color del texto del título |
| `mutedTextColor` | string | `'#64748b'` | Color de textos secundarios/íconos |
| `borderColor` | string | `'#e2e8f0'` | Color de bordes del header/footer |
| `hasUnsavedChanges` | boolean | — | Fuerza el estado "sucio"; si no se define, se infiere de `formData` |
| `closeConfirmMessage` | string | `'Vuelve a hacer clic fuera para cerrar sin guardar'` | Mensaje mostrado al intentar cerrar con cambios sin guardar |
| `anchor` | `'right' \| 'top'` | `'right'` | Lado desde el que se desliza el panel |

**Ejemplos:**
```jsx
<DrawPanel
  isOpen
  onClose={handleClose}
  onConfirm={handleConfirm}
  title="Confirmar acción"
  description="Esta acción no se puede deshacer"
  descriptionPosition="bottom"
  showActions
  confirmText="Guardar"
>
  <p>Formulario o resumen de la acción a confirmar.</p>
</DrawPanel>

<DrawPanel
  isOpen
  onClose={handleClose}
  title="Selecciona elementos"
  showCountdown
  progressMode="selection"
  totalItems={['a', 'b', 'c', 'd']}
  selectedItems={['a', 'b']}
>
  <p>2 de 4 elementos seleccionados.</p>
</DrawPanel>

<DrawPanel
  isOpen
  onClose={handleClose}
  title="Detalle del registro"
  closeIcon={MedalIcon} // ícono propio (lucide-react) en vez del XCircle default
>
  <p>Contenido del panel lateral.</p>
</DrawPanel>

<DrawPanel
  isOpen
  onClose={handleClose}
  title="Detalle del registro"
  contentLoading={isFetching}
  contentLoadingText="Cargando información..."
>
  <p>Este contenido no se muestra mientras contentLoading es true.</p>
</DrawPanel>

<DrawPanel
  isOpen
  onClose={handleClose}
  title="Detalle del registro"
  contentLoading={isFetching}
  typeLoading="skeleton"
>
  <p>Este contenido no se muestra mientras contentLoading es true.</p>
</DrawPanel>
```

<a id="drawpanel-modo-json-schema"></a>

**Modo JSON Schema:** al pasar `schema`, el contenido del panel se genera a partir del JSON — no hace falta escribir los inputs a mano. Usa [SchemaForm](#schemaform) por dentro, así que soporta todos sus widgets y formatos (texto, número, select, fecha, color, archivos, audio con `AudioWidget`, etc.) y la validación de rjsf.

```jsx
const schema = {
  type: 'object',
  required: ['nombre', 'email'],
  properties: {
    nombre: { type: 'string', title: 'Nombre' },
    email: { type: 'string', title: 'Email', format: 'email' },
    comentarios: { type: 'string', title: 'Comentarios' },
  },
};

// Datos internos: el panel guarda los datos y los reinicia al cerrarse.
<DrawPanel
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Nueva solicitud"
  schema={schema}
  uiSchema={{ comentarios: { 'ui:widget': 'TextareaWidget' } }}
  confirmText="Enviar"
  onSubmit={(data) => save(data)}
/>

// Datos controlados: el formulario vive en el estado del padre (ej. para precargar un registro).
<DrawPanel
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Editar solicitud"
  schema={schema}
  formData={formData}
  onFormDataChange={setFormData}
  onSubmit={(data) => save(data)}
/>
```

- **Envío:** el botón confirmar del footer (`confirmText`) es `type="submit"` y apunta al formulario por `formId` (generado solo si no lo pasás). Si la validación falla, no se llama a `onSubmit` (sí a `onSubmitError`) y se marcan los campos. Con `showActions={false}` el propio formulario muestra su botón de envío. El panel **no se cierra solo** al enviar: cerrarlo es responsabilidad del consumidor (típico en `onSubmit`).
- **Datos controlados o internos:** con `formData` + `onFormDataChange` los controlás vos; sin `formData`, el panel los guarda y los reinicia a `defaultFormData` cada vez que se cierra.
- **Cambios sin guardar:** en modo schema la detección es recursiva (un objeto/array vacío o un toggle en `false` no cuentan como datos cargados); se puede forzar con `hasUnsavedChanges`.
- **Progreso:** con `showCountdown`, el progreso por default sigue a los campos `required` del schema (`progressMode: 'form'`).
- **`loading`:** además de deshabilitar el botón confirmar, deshabilita los campos del formulario mientras se guarda.
- **`@rjsf/core`:** `SchemaForm` depende de `@rjsf/core` (peer dependency opcional de la librería). El panel lo carga **bajo demanda** (import dinámico), solo cuando recibe un `schema`: un `DrawPanel` normal no obliga a instalarlo. Si no está instalado se muestra `schemaMissingLabel` en vez del formulario.
- **Tema:** los widgets del formulario no heredan `panelColor`/`textColor` del panel (cada widget tiene su paleta; se tematizan vía `ui:options`, ver [SchemaForm](#schemaform)).

**Notas:** Se renderiza con `createPortal` en `document.body`. Si hay `formData` con valores (o `hasUnsavedChanges` es `true`), el primer click fuera del panel o en el botón cerrar solo muestra un aviso (`closeConfirmMessage`); un segundo click sí cierra. Compone `Button`, `CountdownBar` y `Loading` internos del sistema. El header (título + `CountdownBar` si `showCountdown`) queda fijo (`flex-shrink: 0`) mientras solo el contenido (`children`) hace scroll; al scrollear el contenido aparece una sombra interna sutil bajo el header (color derivado de `borderColor`) como indicador de que hay más contenido arriba. En `anchor="top"` el panel queda acotado a la altura del viewport (`max-height: 100%`) para que el scroll ocurra siempre dentro del contenido, nunca en la página. `contentLoading` es independiente del `loading` de los botones del footer: se puede mostrar el panel con los botones habilitados mientras el contenido todavía carga, o viceversa.

---

### FileListItem

Fila de lista de archivos: checkbox de selección opcional, ícono cuadrado de color según el tipo de archivo (mismo mapeo que [MediaViewer](#mediaviewer), ver [common/icons/fileType.js](#común-iconsfiletypejs)), nombre, metadata (tamaño · fecha) y acciones a la derecha. Las acciones por default son compartir/descargar/eliminar (solo se renderiza el botón cuyo callback se pasa); se pueden reemplazar completamente por botones propios (ej. "Editar") vía la prop `actions`. Pensado para listar varias instancias apiladas (ver story `ListaCompleta`). Responsive: en viewports angostos (`max-width: 480px`) reduce paddings, tamaño del ícono y de los botones de acción; el nombre siempre trunca con ellipsis en vez de desbordar.

**Import:**
```jsx
import FileListItem from 'anteriority-ui/screens/components/FileListItem'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<FileListItem name="Product Backlog - Proyecto Demo v2.pdf" size="114.7 KB" date="16/10/2026" />

<FileListItem
  name="Historias de Usuario.docx"
  size="30.8 KB"
  date="15/10/2026"
  selectable
  selected={selected}
  onSelectChange={setSelected}
  onShare={() => share(file)}
  onDownload={() => download(file)}
  onDelete={() => remove(file)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| name | string | — | Nombre de archivo a mostrar (también se usa para inferir el ícono/color por extensión). |
| url | string | — | URL del archivo; si no se pasa `name`, se usa para inferir el tipo igual (no se renderiza como link por sí sola — ver `onClick`/`actions` para eso). |
| size | string | — | Texto de tamaño ya formateado (ej. `'114.7 KB'`). El componente no formatea bytes — para eso usar `formatFileSize` auxiliar de ser necesario antes de pasarlo. |
| date | string | — | Texto de fecha ya formateado (ej. `'16/10/2026'`). |
| selectable | bool | `false` | Muestra el checkbox de selección (MUI `Checkbox`) a la izquierda. |
| selected | bool | `false` | Estado controlado del checkbox. |
| onSelectChange | function | — | Callback `(checked: bool)` al tildar/destildar. |
| selectLabel | string | `'Seleccionar archivo'` | `aria-label` del checkbox. |
| onShare | function | — | Si se pasa, renderiza el botón de compartir (ícono `Share2`) en las acciones default. |
| onDownload | function | — | Si se pasa, renderiza el botón de descarga (ícono `Download`) en las acciones default. |
| onDelete | function | — | Si se pasa, renderiza el botón de eliminar (ícono `Trash2`, se pinta rojo en hover) en las acciones default. |
| shareLabel | string | `'Compartir'` | `aria-label`/`title` del botón de compartir. |
| downloadLabel | string | `'Descargar'` | `aria-label`/`title` del botón de descargar. |
| deleteLabel | string | `'Eliminar'` | `aria-label`/`title` del botón de eliminar. |
| actions | node | — | Si se pasa (incluso `null`), reemplaza por completo el bloque de acciones default — útil para botones propios como "Editar". El click dentro de este bloque no dispara el `onClick` de la fila (`stopPropagation`). |
| onClick | function | — | Si se pasa, toda la fila es clickeable (cursor pointer, hover, `role="button"`, accesible por teclado). |
| bgColor | string | `'transparent'` | Color de fondo de la fila. |
| borderColor | string | `'#e2e8f0'` | Color de borde de la fila. |
| textColor | string | `'#1e293b'` | Color del nombre de archivo. |
| metaColor | string | `'#64748b'` | Color del texto de metadata (tamaño/fecha) y de los íconos de acción. |
| className | string | `''` | Clase adicional para la fila. |
| style | object | — | Estilos inline adicionales para la fila. |

**Ejemplos:**
```jsx
// Lista completa con selección individual y eliminar que saca el item del estado
{files.map((file) => (
  <FileListItem
    key={file.id}
    name={file.name}
    size={file.size}
    date={file.date}
    selectable
    selected={file.selected}
    onSelectChange={(checked) => toggleSelected(file.id, checked)}
    onShare={() => share(file)}
    onDownload={() => download(file)}
    onDelete={() => removeFile(file.id)}
  />
))}

// Acciones completamente custom (ej. un botón "Editar" en vez de compartir/descargar/eliminar)
<FileListItem
  name="reporte-ventas.xlsx"
  size="45 KB"
  date="01/10/2026"
  actions={<Button size="small" onClick={() => editFile(file)}>Editar</Button>}
/>
```

**Notas:** El ícono cuadrado de color no tiene prop propia — viene del tipo de archivo detectado (mismo mapeo que `MediaViewer`), igual que su glifo blanco. No persiste selección ni hace llamadas de red — es puramente presentacional/controlado.

---

### Filter

Barra y panel lateral de filtros construido 100% con componentes de la librería (`Button`, `Chip`, `Text`, `Search`, `DrawPanel`, `ScrollBar`, `ModalTooltip` y `RenderJsonSchema` en modo editable). Soporta tanto **JSON Schema** (delegando el renderizado de campos en `RenderJsonSchema` con `editable={true}`) como `children` manuales para compatibilidad retroactiva.

**Import:**
```jsx
import Filter from '../Filter/index'; // export default, archivo index.jsx
```

**Uso con JSON Schema:**
```jsx
const filterSchema = {
  type: 'object',
  properties: {
    nombre: { type: 'string', title: 'Nombre', widget: 'search', placeholder: 'Buscar por nombre o ID...' },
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
      ],
    },
  },
};

<Filter
  title="Filtros"
  schema={filterSchema}
  values={filters}
  showSearch
  searchFieldKey="nombre"
  onApply={setFilters}
  onClear={setFilters}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `schema` | object | — | JSON Schema renderizado dentro del panel mediante `<RenderJsonSchema editable />` (`widget: 'search' \| 'chips' \| 'select' \| 'date' \| 'date-range' \| 'switch' \| 'checkbox'`). |
| `values` / `formData` | object | — | Valores aplicados en modo controlado (el drawer edita un borrador interno y solo los confirma al pulsar `Aplicar filtros`). |
| `defaultValues` | object | — | Valores iniciales en modo no controlado. |
| `children` | node | — | Campos personalizados adicionales (o uso manual sin `schema`). |
| `onChange` | `(draftValues, meta) => void` | — | Callback cada vez que cambia un campo del borrador. |
| `onApply` | `(appliedValues?) => void` | — | Se ejecuta al pulsar `Aplicar filtros` (recibe el objeto aplicado cuando se usa `schema`/`values`/`defaultValues`) y cierra el panel. |
| `onClear` | `(clearedValues?) => void` | — | Se ejecuta al pulsar `Limpiar filtros` (reinicia el borrador vía `buildEmptySchemaValues(schema)`). |
| `onCancel` | `() => void` | — | Se ejecuta al cancelar o cerrar el panel descartando cambios sin aplicar. |
| `open` / `defaultOpen` / `onOpenChange` | boolean / boolean / function | `undefined` / `false` / — | Control opcional de apertura del panel lateral. |
| `disabled` | boolean | `false` | Deshabilita los botones y campos del filtro. |
| `showSearch` | boolean | `Boolean(onSearchChange \|\| searchFieldKey)` | Muestra el buscador rápido (`Search` con lupa) junto al botón `Filtrar`. |
| `searchFieldKey` | string | — | Clave de `schema.properties` sincronizada bidireccionalmente con el buscador rápido de la barra. |
| `applyOnSearchChange` | boolean | `true` | Si `searchFieldKey` está definido, invoca `onApply` en vivo al escribir en el buscador rápido. |
| `onSearchChange` | `(term) => void` | — | Callback al cambiar el texto del buscador rápido. |
| `searchPlaceholder` | string | `'Buscar por nombre o ID...'` | Placeholder del buscador rápido. |
| `searchTerm` | string | `''` | Término actual (modo clásico: si no hay buscador rápido, muestra un `Chip` `"Buscar: {searchTerm}"`). |
| `showBarClear` | boolean | `Boolean(onClear && !schema)` | Muestra u oculta el botón `Limpiar` en la barra superior (en modo `schema` la limpieza vive dentro del drawer). |
| `clearPosition` | `'header' \| 'footer'` | `'header'` | Ubicación del botón `Limpiar filtros` dentro del drawer: `'header'` (junto al botón `×`, arriba a la derecha) o `'footer'` (a la izquierda de `Cancelar` / `Aplicar filtros`). |
| `showActiveChip` | boolean | `true` | Muestra el `Chip` `• N activos` junto al título dentro del header del drawer. |
| `activeFiltersCount` | number | auto (si hay `schema`) o `0` | Conteo manual de filtros activos; si se omite y hay `schema`, se calcula automáticamente con `countActiveSchemaValues`. |
| `activeCountLabel` | `string \| (count) => string` | `(n) => n === 1 ? '1 activo' : '${n} activos'` | Texto del chip contador del header del drawer. |
| `width` | string | `'420px'` | Ancho del panel lateral (`DrawPanel`). |
| `title` | string | `'Filtros'` | Título del panel lateral. |
| `filterButtonLabel` / `barClearLabel` / `clearLabel` / `cancelLabel` / `applyLabel` | string | `'Filtrar'` / `'Limpiar'` / `'Limpiar filtros'` / `'Cancelar'` / `'Aplicar filtros'` | Textos configurables de cada botón. |
| `badgeTooltip` | string | `'Filtros aplicados'` | Tooltip del badge contador sobre el botón `Filtrar`. |
| `bgColor` / `barBgColor` / `barBorderColor` / `textColor` / `mutedTextColor` / `borderColor` / `accentColor` | string | tema claro | Colores base del panel, barra y acento (propagados a `DrawPanel`, `RenderJsonSchema`, `Search`, `Chip` y `Button`). |
| `badgeColor` / `badgeBgColor` / `badgeTextColor` | string | `'#ef4444'` / `'#ffffff'` | Colores del badge contador del botón `Filtrar` (`badgeColor` se mantiene como alias). |
| `activeChipBgColor` / `activeChipTextColor` / `activeChipBorderColor` / `activeDotColor` | string | `'#f1f5f9'` / `'#475569'` / `'#e2e8f0'` / `'#94a3b8'` | Colores del chip `• N activos` y su punto indicador en el header. |
| `filterButtonColor` / `filterButtonTextColor` / `applyButtonColor` / `applyButtonTextColor` / `cancelButtonBgColor` / `cancelButtonTextColor` / `cancelButtonBorderColor` / `clearButtonTextColor` / `closeButtonBgColor` / `closeButtonBorderColor` / `closeButtonIconColor` | string | derivados del tema | Overrides granulares de cada botón del trigger y del drawer. |
| `inputBgColor` / `inputBorderColor` / `inputTextColor` / `chipBgColor` / `chipTextColor` / `chipBorderColor` | string | derivados del tema | Colores de los campos y chips internos propagados a `RenderJsonSchema` y `Search`. |
| `drawPanelProps` / `renderJsonSchemaProps` / `scrollBarProps` / `filterButtonProps` / `searchProps` / `clearButtonProps` / `cancelButtonProps` / `applyButtonProps` / `activeChipProps` / `badgeChipProps` | object | `{}` | Passthroughs hacia cada subcomponente de la librería. |

**Notas:** Reutiliza `RenderJsonSchema` (`editable={true}`) para evitar lógica duplicada de JSON Schema y envuelve el contenido del drawer en `ScrollBar` sin scrollbars nativos.

---

### FormControls

Conjunto de tres componentes para armar formularios en tarjeta: `FormCard` (contenedor con encabezado e ícono), `FormInput` (campo de texto) y `FormTextArea` (área de texto multilínea).

**Import:**
```jsx
import { FormCard, FormInput, FormTextArea } from '../FormControls/index'; // named exports, archivo index.jsx
```

**Uso básico:**
```jsx
<FormCard icon={Settings} title="Preferencias">
  <FormInput label="Nombre completo" placeholder="Juan Pérez" />
  <FormTextArea label="Descripción" placeholder="Cuéntanos más detalles" rows={5} />
</FormCard>
```

**Props:**

#### FormCard

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| icon | componente (ícono) | — | Ícono (ej. de lucide-react) mostrado junto al título. |
| title | string | — | Título de la tarjeta. |
| children | node | — | Contenido del cuerpo de la tarjeta. |
| headerActions | node | — | Elemento(s) alineados a la derecha del header (ej. un botón "Editar"). |
| iconColor | string | — | Color del ícono (`--form-card-icon`). |

#### FormInput

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string | — | Etiqueta del campo, pasada a `TextField`. |
| icon | componente | — | Se recibe pero actualmente no se renderiza (no tiene efecto visual). |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español (heredada de `TextField`); pasar `false` para deshabilitarla. |
| ...props | any | — | Cualquier otra prop válida de `TextField` (placeholder, value, onChange, error, helperText, etc.). |

#### FormTextArea

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string | — | Etiqueta del campo, pasada a `MultilinePlaceholder`. |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español (heredada de `MultilinePlaceholder`); pasar `false` para deshabilitarla. |
| icon | componente | — | Se recibe pero actualmente no se renderiza (no tiene efecto visual). |
| ...props | any | — | Cualquier otra prop válida de `MultilinePlaceholder` (rows, placeholder, value, onChange, error, etc.). |

**Ejemplos:**
```jsx
<FormCard icon={FileText} title="Datos del contacto" headerActions={<button type="button">Editar</button>}>
  <FormInput label="Nombre completo" placeholder="Juan Pérez" />
</FormCard>
```

**Notas:** `FormInput` y `FormTextArea` son wrappers delgados de `TextField` y `MultilinePlaceholder` respectivamente: heredan todas sus props.

---

### FileDropZone

Zona para recibir un archivo por **arrastre, pegado (Ctrl/Cmd+V) o click** (selector del sistema). Sin `children` se muestra como tarjeta vacía; con `children` los envuelve y, al arrastrar un archivo encima, muestra un overlay para reemplazarlo. `MediaViewer` (modo `droppable`) usa este componente.

**Import:**
```jsx
import { FileDropZone } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<FileDropZone accept=".pdf,image/*" onFile={(file) => upload(file)} onReject={(file) => alert(`No admitido: ${file.name}`)} />

// Envolviendo contenido existente (reemplazo por arrastre)
<FileDropZone onFile={setFile}>
  <MiPreview file={file} />
</FileDropZone>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `onFile` | function | — | Callback `(file: File)` con el archivo recibido (solo el primero si llegan varios). |
| `onReject` | function | — | Callback `(file: File)` cuando el archivo no cumple `accept`. |
| `accept` | string | — | Filtro con la sintaxis del `<input accept>` (`'.xlsx,.csv'`, `'image/*'`, `'application/pdf'`). Se aplica al elegir, arrastrar y pegar. |
| `children` | node | — | Contenido a envolver. Sin él se renderiza la tarjeta vacía clickeable. |
| `disabled` | boolean | `false` | Desactiva click, arrastre y pegado. |
| `pasteEnabled` | boolean | `true` | Escucha Ctrl/Cmd+V a nivel ventana (ignora campos editables). |
| `label` / `activeLabel` | string | `'Arrastrá un archivo, pegalo (Ctrl+V) o hacé click para elegirlo'` / `'Soltá el archivo para cargarlo'` | Texto de la tarjeta vacía y texto mientras se arrastra (también del overlay). |
| `extra` | node | — | Acciones propias dentro de la tarjeta vacía (no abren el selector al clickearlas). |
| `bgColor` / `borderColor` / `textColor` / `accentColor` | string | `#f8fafc` / `#cbd5e1` / `#475569` / `#2563eb` | Colores de la zona. |
| `className` / `style` | string / object | — | Clase y estilo extra del contenedor. |

---

### Footer

Barra inferior reutilizable: tres zonas (izquierda, centro y derecha) para texto, botones o cualquier nodo, con una línea separadora arriba. Sirve para acciones de página o de formulario (guardar, cancelar, paginar, etc.). `actions` es un atajo para botones en la zona derecha.

**Import:**
```jsx
import { Footer } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<Footer
  left={<span>3 cambios sin guardar</span>}
  actions={[
    { key: 'cancel', label: 'Cancelar', onClick: () => {} },
    { key: 'save', label: 'Guardar', icon: Save, onClick: save },
  ]}
/>
```

**Zonas personalizadas (botones de la librería):**
```jsx
<Footer
  left={<Button variant="outline" size="small">Volver</Button>}
  center={<small>Paso 2 de 4</small>}
  right={<Button size="small">Continuar</Button>}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `left` / `center` / `right` | node \| string | — | Contenido de cada zona. Un **string** se muestra con el componente [Text](#text) (con el color `textColor` de la barra; admite emojis e íconos inline `{icon:Nombre}`); cualquier otro nodo se renderiza tal cual. |
| `actions` | `Array<{ key, label, icon?, variant?, onClick, disabled? }>` | — | Botones (`Button` de la librería, tamaño `small`) que se agregan al final de la zona derecha. `variant`: `'outline'` (default), `'primary'`, `'ghost'`, `'danger'`. |
| `children` | node | — | Va al centro si no se pasa `center`. |
| `sticky` | boolean | `false` | Lo deja pegado al borde inferior del contenedor con scroll (`position: sticky`). |
| `height` | number \| string | `64` | Alto mínimo (px o cualquier largo CSS). |
| `padding` | number \| string | `'0 24px'` | Padding interno. |
| `bgColor` | string | `'#ffffff'` | Fondo de la barra. |
| `textColor` | string | `'#0f172a'` | Color del texto de la barra y de las acciones que no son `primary`. |
| `borderColor` | string | `'#e2e8f0'` | Color de la línea superior y del borde de los botones `outline`. |
| `accentColor` | string | — | Fondo de las acciones `variant: 'primary'`. Sin la prop, usan el color primario del `Button`. |
| `textProps` | object | `{}` | Props extra para el `Text` de cada zona que recibe un string (`variant`, `icon`, `markdown`, `animate`…, ver [Text](#text)). `style` se combina con el interno. |
| `actionProps` | object | `{}` | Props por defecto para todos los botones de `actions` (`size`, `variant`, `iconPosition`…, ver [Button](#button)). Los de cada acción ganan; `style` se combina con los colores de la barra. |
| `className` / `style` | string / object | — | Clase y estilo extra del contenedor. |

**Notas:** en pantallas angostas (≤ 480px) las zonas se apilan en columna. Con `sticky`, la barra se queda visible mientras el contenido scrollea dentro de su contenedor.

---

### FloatingPanel

Ventana flotante genérica que muestra **cualquier contenido** (`children`) en un panel que se puede mover, redimensionar y anclar a un elemento. Va en un portal a `body`, así que no lo recorta el `overflow` de quien lo usa.

**Import:**
```jsx
import { FloatingPanel } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<FloatingPanel title="Vista previa" subtitle="contrato.pdf" onClose={() => setOpen(false)}>
  <p>Cualquier contenido: texto, formularios, tablas o un iframe.</p>
</FloatingPanel>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | node | — | Contenido del panel. |
| `title` / `subtitle` | node | — | Título y subtítulo del encabezado. Si no hay título, ni `onClose` ni `getAnchorRect`, no se muestra encabezado. |
| `getAnchorRect` | function | — | Devuelve `{ left, top, right, bottom }` (px de viewport) o `null`. Si se pasa, el panel se ubica junto a ese rectángulo (derecha, izquierda, debajo o arriba, lo que entre) y lo sigue al scrollear o cambiar el tamaño de la ventana. |
| `defaultPosition` | `{ left, top }` | esquina superior derecha | Posición inicial cuando no hay `getAnchorRect`. |
| `width` / `height` | number | `280` / `300` | Tamaño inicial en px. |
| `minWidth` / `minHeight` | number | `230` / `150` | Tamaño mínimo al redimensionar. |
| `gap` | number | `10` | Separación con el ancla. |
| `margin` | number | `8` | Distancia mínima al borde de la ventana. |
| `zIndex` | number | `1300` | `z-index` del panel. |
| `draggable` | bool | `true` | Permite arrastrar por el encabezado. Al moverlo, deja de seguir al ancla. |
| `resizable` | bool | `true` | Permite redimensionar desde la esquina inferior derecha. |
| `onClose` | function | — | Muestra el botón de cerrar. |
| `labels` | object | `{ title, pin, close }` en español | Textos de los botones del encabezado. Se mezcla con los defaults. |
| `bgColor` | string | `#ffffff` | Fondo del panel. |
| `textColor` | string | `#334155` | Color del texto. |
| `borderColor` | string | `#e2e8f0` | Color del borde. |
| `headerBgColor` | string | `#f1f5f9` | Fondo del encabezado. |
| `accentColor` | string | `#2563eb` | Color de los botones del encabezado. |
| `className`, `style` | — | — | Estándar. El resto de las props se pasan al `div` del panel. |

**Ejemplos:**
```jsx
// Anclado a un elemento: sigue la posición al scrollear; la chincheta lo vuelve a anclar tras arrastrarlo
<FloatingPanel
  title="Detalle"
  getAnchorRect={() => {
    const r = document.getElementById('boton')?.getBoundingClientRect();
    return r && { left: r.left, top: r.top, right: r.right, bottom: r.bottom };
  }}
>
  <p>Se ubica junto al botón.</p>
</FloatingPanel>

// Caja flotante fija, sin encabezado
<FloatingPanel defaultPosition={{ left: 80, top: 80 }} draggable={false} resizable={false}>
  <strong>Aviso</strong>
</FloatingPanel>
```

**Notas:** La posición se calcula con `getBoundingClientRect` y se recalcula en scroll (captura) y `resize`. Los colores se aplican como variables CSS del propio panel, así que funcionan dentro del portal. [XlsxViewer](#mediaviewer)'s calculadora flotante usa este componente con los resultados de la selección como contenido.

---

### Frame

Contenedor tipo "card" con variantes (`default`, `dialog`, `outlined`, `compact`), título e ícono con alineación configurable, descripción con fondo opcional, estado de error/carga y footer opcional con botones de acción (`Button`). Puede renderizarse inline o como modal (overlay + portal). Opcionalmente scrollea su contenido internamente (vía `ScrollBar`, sin barra de scroll nativa) cuando el contenido supera un alto máximo.

**Import:**
```jsx
import Frame from '../Frame/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<Frame title="Información general" content="Este es un panel de contenido simple con título y descripción." />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `title` | `string \| node` | — | Título en el header del frame. |
| `titleAlign` | `'left' \| 'center' \| 'right'` | `'center'` | Alineación horizontal del header (`title` + `icon`) y de `content` cuando no tiene caja de fondo. |
| `icon` | `node \| ComponentType` | — | Ícono mostrado junto al título (acepta JSX como `<Info size={20} />` o referencia de componente como `Info`). |
| `iconPosition` | `'left' \| 'right'` | `'right'` | Lado del título donde se ubica el ícono. |
| `showIcon` | `boolean` | `true` | Permite ocultar el ícono aunque la prop `icon` esté definida. |
| `content` | `string \| node` | — | Texto o contenido descriptivo debajo del header. Por defecto se muestra sin fondo gris. |
| `showDescriptionBg` | `boolean` | `false` | Si es `true` (o si se pasa `descriptionBgColor`), muestra `content` dentro del recuadro gris redondeado (ej. fecha destacada). |
| `error` | `string` | — | Mensaje de error mostrado debajo del header/descripción. |
| `children` | `node` | — | Contenido principal del frame. |
| `variant` | `'default' \| 'dialog' \| 'outlined' \| 'compact'` | `'default'` | Variante visual del frame (`Frame.VARIANTS`): `'default'` card clásico, `'dialog'` modal/detalle con bordes redondeados de `16px` y sombra elevada, `'outlined'` con borde plano, `'compact'` con padding reducido. |
| `width` | `number \| string` | — | Override de ancho del frame (si es número se interpreta en `px`). |
| `className` | `string` | `''` | Clase(s) CSS adicionales. |
| `style` | `object` | — | Estilos inline adicionales aplicados al contenedor principal del frame. |
| `isModal` | `boolean` | `false` | Si es `true`, renderiza el frame como overlay modal vía `createPortal` a `document.body`. |
| `onClose` | `function` | — | Se ejecuta al hacer click en el overlay (solo aplica con `isModal`) y sirve como fallback de `onCancel` si no se pasa `onCancel`. |
| `isLoading` | `boolean` | `false` | Muestra un overlay sobre el contenido (oculto con `visibility: hidden`, no desmontado) mientras carga. El tipo de overlay lo decide `loadingType`. |
| `loadingType` | `'spinner' \| 'skeleton'` | `'spinner'` | Con `isLoading`: `'spinner'` muestra `Loading` (`size="giant"`); `'skeleton'` muestra `skeletonCount` barras `Skeleton` genéricas apiladas. |
| `loadingVariant` | `string` | `'default'` | Con `loadingType="spinner"`, se pasa tal cual como prop `variant` a `Loading` (`'default' \| 'bars' \| 'bounce' \| 'box'`). |
| `loadingProps` | `object` | `{}` | Props adicionales para `Loading` (`size`, `text`, `phrases`, `variant`, `color`, `className`, etc.); se aplican al final y prevalecen sobre `loadingVariant` y `size="giant"`. |
| `skeletonCount` | `number` | `3` | Con `loadingType="skeleton"`, cantidad de barras `Skeleton` a mostrar. |
| `scrollable` | `boolean` | `false` | Si es `true`, envuelve `children` con `ScrollBar` (scroll interno sin barra nativa, thumb delgado visible solo on hover/scroll). |
| `maxHeight` | `number \| string` | — | Con `scrollable`, alto máximo del área scrolleable (pasa a `ScrollBar` como `maxHeight`). Sin `maxHeight`, el contenido crece libremente (el `ScrollBar` no limita el alto por sí solo). |
| `scrollBarProps` | `object` | `{}` | Props adicionales reenviadas a `ScrollBar` cuando `scrollable` es `true`. |
| `showFooter` | `boolean` | — | Fuerza mostrar (`true`) u ocultar (`false`) el footer. Si se omite, el footer aparece automáticamente cuando se pasa `footer` o alguna prop de acción (`cancelText`, `confirmText`, `onCancel`, `onConfirm`, `cancelButtonProps`, `confirmButtonProps`). |
| `footer` | `node` | — | Contenido custom dentro de la barra del footer (reemplaza los botones por defecto). |
| `footerAlign` | `'stretch' \| 'left' \| 'center' \| 'right' \| 'between'` | `'stretch'` | Distribución de los botones/elementos en el footer (`'stretch'` reparte el ancho en partes iguales). |
| `cancelText` | `string \| false` | `'Cancelar'` | Texto del botón secundario (estilo `outline`). Pasar `false` para ocultarlo explícitamente. |
| `cancelIcon` | `ComponentType \| node` | — | Ícono del botón secundario. |
| `onCancel` | `function` | — | Callback del botón secundario (si se omite, cae a `onClose`). |
| `cancelButtonProps` | `object` | — | Props adicionales reenviadas al final del `Button` secundario (prevalecen sobre `variant`, `icon`, `disabled`, etc.). |
| `confirmText` | `string \| false` | `'Confirmar'` | Texto del botón primario (estilo `primary`). Pasar `false` para ocultarlo explícitamente. |
| `confirmIcon` | `ComponentType \| node` | — | Ícono del botón primario. |
| `onConfirm` | `function` | — | Callback del botón primario. |
| `confirmButtonProps` | `object` | — | Props adicionales reenviadas al final del `Button` primario (prevalecen sobre `variant`, `icon`, `disabled`, etc.). |
| `bgColor` | `string` | — | Color de fondo del frame y de su overlay de carga (`--frame-bg`). |
| `borderColor` | `string` | — | Color del borde del frame (`--frame-border`); si se pasa en una variante sin borde, activa un borde de `1px`. |
| `titleColor` | `string` | — | Color del título (`--frame-title`). |
| `textColor` | `string` | — | Color base del texto del cuerpo (`--frame-text`). |
| `iconColor` | `string` | — | Color del contenedor del ícono (`--frame-icon`). |
| `descriptionColor` | `string` | — | Color del texto de `content` (`--frame-description-text`). |
| `descriptionBgColor` | `string` | — | Color de fondo de la caja de `content` (`--frame-description-bg`); pasarlo activa también el estilo de caja resaltada. |
| `errorColor` | `string` | — | Color del mensaje `error` (`--frame-error`). |
| `footerBgColor` | `string` | — | Color de fondo de la barra del footer (`--frame-footer-bg`). |
| `footerBorderColor` | `string` | — | Color del borde superior del footer (`--frame-footer-border`). |

**Ejemplos:**
```jsx
import { MessageSquareWarning, Pencil, X } from 'lucide-react';

// Variante dialog con caja destacada opcional y footer con dos botones de acción
<Frame
  variant="dialog"
  isModal
  onClose={handleClose}
  title="Detalle del elemento"
  titleAlign="center"
  icon={MessageSquareWarning}
  iconPosition="right"
  content="Actualizado el 15 mar 2026, 10:30"
  showDescriptionBg
  cancelText="Cerrar"
  cancelIcon={X}
  onCancel={handleClose}
  confirmText="Editar"
  confirmIcon={Pencil}
  onConfirm={handleEdit}
>
  <p>Contenido descriptivo del detalle.</p>
</Frame>
```
```jsx
<Frame title="Error al cargar" error="No se pudo obtener la información solicitada." />
```
```jsx
<Frame title="Cargando datos" isLoading={true}>
  <p>Este contenido queda oculto mientras carga.</p>
</Frame>
```
```jsx
// Overlay tipo skeleton en vez del spinner default
<Frame title="Cargando datos" isLoading loadingType="skeleton" skeletonCount={4}>
  <p>Este contenido queda oculto mientras carga.</p>
</Frame>
```
```jsx
// Lista larga con scroll interno (sin barra de scroll nativa)
<Frame title="Lista larga" scrollable maxHeight={220}>
  {items.map((item) => <p key={item.id}>{item.label}</p>)}
</Frame>
```

**Notas:** `isModal` renderiza vía `createPortal` sobre `document.body` con un overlay que cierra al hacer click fuera (así lo usa internamente `HoursPicker`). El fondo gris de `content` ya no se muestra por defecto: se activa únicamente con `showDescriptionBg` o al especificar `descriptionBgColor`. El estado `isLoading` depende de `Loading` (modo `'spinner'`, default) o de `Skeleton` (modo `'skeleton'`). Los botones del footer usan `Button` y aceptan cualquier prop adicional mediante `cancelButtonProps` y `confirmButtonProps`.

---

### GreenHighlight

Envoltorio `<strong>` para resaltar texto (por ejemplo montos o palabras clave) con color de texto/fondo personalizables.

**Import:**
```jsx
import GreenHighlight from '../GreenHighlight/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<GreenHighlight>texto destacado</GreenHighlight>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| children | node | — | Contenido a resaltar. |
| textColor | string | — | Color del texto (`--green-highlight-text`). |
| bgColor | string | — | Color de fondo (`--green-highlight-bg`). |
| style | object | — | Estilos inline adicionales; se combinan con las variables de color. |

**Ejemplos:**
```jsx
<p>
  El pedido fue <GreenHighlight>aprobado exitosamente</GreenHighlight> y está listo para su envío.
</p>
```
```jsx
<GreenHighlight>$1,250.00</GreenHighlight>
```

**Notas:** Existe un helper `formatHighlightedText` (`GreenHighlight/utils.jsx`) que convierte automáticamente segmentos `**texto**` dentro de un string en `<GreenHighlight>`; lo usan internamente `TextField` y `MultilinePlaceholder` para sus props `label`/`helperText`.

---

### HoursPicker

Selector de hora (formato 12h AM/PM por default en la UI, valor siempre en formato 24h `"HH:MM"`) implementado como un `TextField` de solo lectura que abre un **`Modal`** de la librería con vista previa grande de la hora, selector `AM`/`PM` con `SegmentedControl`, grillas de tarjetas seleccionables (`OptionButton`) para **HORA** y **MINUTOS**, sección de **HORARIOS FRECUENTES** y footer con **Borrar**, **Hora actual** y **Confirmar**. Soporta modo rango (hora de inicio/fin), formato 24h, tema claro/oscuro desde `common/theme/colors` y personalización completa de colores.

**Import:**
```jsx
import HoursPicker from '../HoursPicker/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<HoursPicker
  label="Hora de inicio"
  name="startTime"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string | — | Etiqueta del `TextField` que dispara el selector. |
| name | string | — | Nombre devuelto en `event.target.name`. |
| value | string \| object | — | Hora en formato 24h `"HH:MM"` (ej. `"14:30"`). En modo `range`, objeto `{ start, end }` con strings `"HH:MM"`. |
| onChange | function | — | Se llama con un evento simulado `{ target: { name, value, type } }` al confirmar o limpiar (`type` es `'time'` o `'time-range'`). |
| required | boolean | `false` | Marca el campo como obligatorio. |
| disabled | boolean | `false` | Deshabilita la apertura del selector. |
| range | boolean | `false` | Activa selección de rango (`Inicio` / `Fin`). |
| format24h | boolean | `false` | Usa grilla de horas `00`–`23` sin selector AM/PM. El valor almacenado siempre es `"HH:MM"` 24h. |
| uiConfig / config | object | — | Configuración declarativa de UI por JSON vía `common/ui-config` (`header`, `behavior`, `layout`, `theme`, `colors`, `labels`, `blocks`, `hoursConfig`). Las props explícitas tienen prioridad. |
| hoursSchema / schema | object | — | JSON Schema / esquema declarativo de horas (`minTime`, `maxTime`, `availableHours`, `disabledHours`, `availableMinutes`, `disabledMinutes`, `disabledTimes`, `onlyListedHours`, `minuteStep`, `presets`, `hours`, `times`, `quickTimes`, `enum`/`oneOf`, bloque `x-ui`). |
| onAction | function | — | Callback `(action, ctx)` para acciones declarativas de `headerActions`, `badges` o `blocks`. |
| title | string | `'Seleccionar Hora'` | Título del `Modal` (en modo `range` usa `'Seleccionar Rango de Horario'`). |
| description | string | — | Descripción opcional en el sub-header del `Modal`. |
| icon | string \| component \| node | — | Ícono del header del `Modal` (soporta nombre string vía `UiIcon`). |
| badge / badges | string \| object \| array | — | Uno o varios badges declarativos en el header del `Modal`. |
| headerExtra / headerActions | node \| array | — | Contenido o acciones declarativas en el header del `Modal`. |
| blocks | array | — | Bloques declarativos (`UiBlockList`: `text`, `callout`, `chips`, `divider`, etc.) renderizados dentro del cuerpo del picker. |
| placeholder | string | — | Placeholder del `TextField` (override sobre los defaults 12h/24h/rango). |
| hourLabel | string | `'HORA'` | Encabezado de la columna de horas. |
| minuteLabel | string | `'MINUTOS'` | Encabezado de la columna de minutos. |
| quickTimesTitle | string | `'HORARIOS FRECUENTES'` | Encabezado de la sección de horarios frecuentes. |
| clearText | string | `'Borrar'` | Texto del botón limpiar. |
| nowText | string | `'Hora actual'` | Texto del botón para cargar la hora actual (se deshabilita automáticamente si la hora actual está bloqueada por `hoursSchema`). |
| confirmText | string | `'Confirmar'` | Texto del botón confirmar (se deshabilita si la hora seleccionada está bloqueada por `hoursSchema`). |
| quickTimes | array | `QUICK_TIMES` | Lista de horarios frecuentes (`"HH:MM"`, `{ value, label, preset, icon, tooltip, color, bgColor, textColor, borderColor, disabled }` o `{ h24, m, label }`). |
| showQuickTimes | boolean | `true` | Muestra u oculta la sección de horarios frecuentes. |
| showClearButton | boolean | `true` | Muestra u oculta el botón `Borrar`. |
| showNowButton | boolean | `true` | Muestra u oculta el botón `Hora actual`. |
| minuteStep | number | `5` | Paso en minutos para generar la grilla (divisor de 60: `1` muestra los 60 minutos `00`–`59` con `ScrollBar`, `5`, `10`, `15`, etc.). |
| showAllMinutes | boolean | `false` | Atajo equivalente a `minuteStep={1}` para mostrar los 60 minutos (`00`–`59`) en grilla compacta de 5 columnas con `ScrollBar`. |
| minutesList | number[] | — | Lista explícita de minutos (pisa `minuteStep`). |
| theme | `'light'` \| `'dark'` | `'light'` | Paleta base desde `common/theme/colors` (`HoursPicker.THEMES`). |
| width / maxWidth / maxHeight | string | `'440px'` | Dimensiones del `Modal`. |
| draggable | boolean | `true` | Hace el `Modal` movible arrastrándolo desde el header (doble clic recentra). |
| resizable | boolean | `false` | Permite redimensionar el `Modal` desde la esquina inferior derecha. |
| backdrop | boolean | `true` | Muestra fondo con blur; en `false` queda flotante sin bloquear el fondo. |
| closeShortcut | string \| false | `'ctrl+x'` | Atajo de teclado para cerrar el modal. |
| closeOnOverlayClick / closeOnEscape / animateSize | boolean | `true` | Comportamiento de cierre y transición de tamaño del `Modal`. |
| persistent / persistentMessage / persistentMessageDuration / onBlockedClose | boolean / string / number / function | `false` / mensaje default / `3000` | Bloquea el cierre del `Modal` al hacer clic afuera (o `Escape`/`Ctrl+X`) mostrando sacudida visual y mensaje de aviso. |
| defaultOpen / open / onOpenChange | boolean / function | `false` | Control opcional de apertura del modal. |
| accentColor | string | tema | Color principal (botón `Confirmar`, `Hora actual`, `AM/PM` activo y fallback de `selectedColor`). |
| selectedColor | string | `accentColor` | Fondo de la celda de hora/minuto y horario frecuente seleccionado. |
| selectedTextColor | string | `'#ffffff'` | Texto de la celda seleccionada y del botón `Confirmar`. |
| bgColor | string | tema | Fondo del `Modal`. |
| surfaceBgColor | string | tema | Fondo del contenedor de las grillas `HORA` / `MINUTOS`. |
| tileBgColor | string | tema | Fondo de las tarjetas inactivas de hora, minuto y horario frecuente. |
| tileTextColor | string | tema | Texto de las tarjetas inactivas. |
| tileBorderColor | string | tema | Borde de las tarjetas inactivas. |
| tileHoverBgColor | string | tema | Fondo hover de las tarjetas inactivas. |
| textColor | string | tema | Color principal de texto y hora grande. |
| mutedTextColor | string | tema | Color de subtítulos (`HORA`, `MINUTOS`, `HORARIOS FRECUENTES`) y botón `Borrar`. |
| borderColor | string | tema | Color de borde del modal y la caja de grillas. |
| dividerColor | string | tema | Color del divisor vertical entre `HORA` y `MINUTOS`. |
| iconColor | string | tema | Color del ícono de reloj en el `TextField` y del header del `Modal`. |
| modalProps | object | `{}` | Props passthrough para el `Modal` interno. |
| segmentedControlProps | object | `{}` | Props passthrough para el `SegmentedControl` `AM`/`PM`. |
| inputProps | object | `{}` | Props passthrough para el `TextField` disparador. |

**Ejemplos:**
```jsx
<HoursPicker label="Hora límite" name="deadlineTime" value="09:00" required onChange={handleChange} />
```
```jsx
// Tema oscuro y horarios frecuentes personalizados
<HoursPicker
  label="Hora de reunión"
  name="meetingTime"
  theme="dark"
  value="10:15"
  quickTimes={['08:00', '09:30', '14:00', '16:30']}
  onChange={handleChange}
/>
```
```jsx
// Rango de horario
<HoursPicker
  label="Horario de atención"
  name="attentionRange"
  range
  value={{ start: '09:00', end: '17:30' }}
  onChange={(e) => setRange(e.target.value)} // e.target.value = { start, end }
/>
```
```jsx
// Formato 24h (también combinable con range)
<HoursPicker label="Hora (24h)" name="militaryTime" format24h value="14:30" onChange={handleChange} />
```

**Notas:** Reutiliza `Modal` como base (con cierre por `Escape`, `Ctrl+X`, overlay y botón `×` con borde), `SegmentedControl` para `AM`/`PM`, `OptionButton` para las grillas `HORA`/`MINUTOS` y `HORARIOS FRECUENTES`, `Button` y `Text`. Elimina el scroll nativo de ruedas anterior. Depende de `TextField`, `Modal`, `SegmentedControl`, `OptionButton`, `Button` y `Text`.

---

### Icons (lucide-react)

No es un componente con props propias, sino un re-export: `anteriority-ui/lucide` expone [lucide-react](https://lucide.dev/) completo, para que un proyecto consumidor importe cualquier ícono de lucide **sin instalar `lucide-react` por su cuenta** — queda disponible transitivamente al instalar `anteriority-ui` (ya es una `dependency` de la librería, usada internamente por la mayoría de los componentes).

**Import:**
```jsx
import { Home, Bell, Search } from 'anteriority-ui/lucide';
```

**Uso básico:**
```jsx
<Home size={24} color="#0ea5e9" />
```

**Notas:** Los nombres son exactamente los que exporta `lucide-react` — ver el [buscador oficial](https://lucide.dev/icons/). Es un re-export de 1 línea (`export * from 'lucide-react'`) en [lucide.js](lucide.js), en la raíz del paquete.

---

### Icons (lucide-animated)

Catálogo completo de **469 íconos animados** sincronizados desde [lucide-animated](https://lucide-animated.com/) (`pqoqubbw/icons`, licencia MIT) y construidos con `motion`, listos para usar **sin instalar `motion` ni ejecutar `shadcn add @lucide-animated/...` en el proyecto consumidor**.

**Import:**
```jsx
import { ArchiveIcon, BellIcon, CheckIcon } from 'anteriority-ui/lucide-animated';
// o subpath individual por ícono:
import { ArchiveIcon } from 'anteriority-ui/screens/components/AnimatedIcons/icons/archive';
```

**Uso básico:**
```jsx
<ArchiveIcon size={24} />

// Control programático al hacer hover en un contenedor o Button:
const iconRef = useRef(null);
<Button
  variant="outline"
  onMouseEnter={() => iconRef.current?.startAnimation()}
  onMouseLeave={() => iconRef.current?.stopAnimation()}
>
  <ArchiveIcon ref={iconRef} size={18} />
  Archivar
</Button>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `size` | `number` | `28` | Ancho y alto del SVG en píxeles. |
| `className` | `string` | — | Clase CSS adicional en el contenedor del ícono. |
| `style` | `object` | — | Estilos inline (ej. `style={{ color: '#38bdf8' }}`; el SVG usa `stroke="currentColor"`). |
| `ref` | `Ref<{ startAnimation: () => void, stopAnimation: () => void }>` | — | Permite disparar/detener la animación manualmente (cuando se pasa `ref`, el hover automático interno cede el control al consumidor). |
| `...props` | `HTMLAttributes<HTMLDivElement>` | — | Props estándar del `div` contenedor (`onMouseEnter`, `onMouseLeave`, `aria-label`, etc.). |

**Notas:** El entrypoint `anteriority-ui/lucide-animated` es independiente del barrel principal y el paquete declara `sideEffects: ["*.css"]`, por lo que Vite/Webpack hacen tree-shaking e incluyen solo los íconos importados + `motion`. Se sincroniza con `pnpm sync-lucide-animated` (`scripts/sync-lucide-animated.mjs`). Ver story `Components/AnimatedIcons` en Storybook para buscar y previsualizar los 469 íconos.

---

### Icons (react-icons)

No es un componente con props propias, sino un mecanismo de subpaths: `anteriority-ui` empaqueta [react-icons](https://react-icons.github.io/react-icons/) completo como dependency propia (igual que `lucide-react`), para que un proyecto consumidor use cualquier ícono de cualquier pack de react-icons (Simple Icons, Font Awesome, Material Design, Bootstrap Icons, Ionicons, etc.) **sin instalar `react-icons` por su cuenta** — queda disponible transitivamente al instalar `anteriority-ui`.

**Import:**
```jsx
import { SiJavascript, SiYaml, SiDocker } from 'anteriority-ui/screens/components/Icons/si';
import { FaFileAudio } from 'anteriority-ui/screens/components/Icons/fa';
import { VscJson } from 'anteriority-ui/screens/components/Icons/vsc';
```

**Uso básico:**
```jsx
<SiJavascript size={24} color="#f7df1e" />
```

**Packs disponibles:** cada pack de react-icons se expone en `screens/components/Icons/<pack>`, con el mismo nombre de carpeta que usa react-icons: `ai`, `bi`, `bs`, `cg`, `ci`, `di`, `fa`, `fa6`, `fc`, `fi`, `gi`, `go`, `gr`, `hi`, `hi2`, `im`, `io`, `io5`, `lia`, `lu`, `md`, `pi`, `ri`, `rx`, `si`, `sl`, `tb`, `tfi`, `ti`, `vsc`, `wi`.

**Notas:** Los nombres de cada ícono son exactamente los que exporta react-icons — usar el [buscador oficial](https://react-icons.github.io/react-icons/), el componente [IconCatalog](#iconcatalog) o la función [findIcons](#findicons) para encontrar el nombre exacto dentro de su pack. `si` (Simple Icons) es el pack más relevante para logos de marcas/lenguajes/herramientas (JavaScript, YAML, Docker, etc.), pero **no tiene cobertura total** — por ejemplo no existe un ícono de C# en `si`; ese logo vive en los packs `tb` (`TbBrandCSharp`) y `pi` (`PiFileCSharp`). Si un ícono no aparece en `si`, buscarlo en otros packs antes de asumir que no está disponible — o usar `findIcons`, que ya busca en los 31 a la vez. Packs como `fa` o `md` cubren además íconos genéricos de tipo de archivo (audio, pdf, imagen) que no tienen un logo de marca propio. Los archivos `screens/components/Icons/<pack>/index.js` son re-exports de 1 línea generados por `node scripts/generate-icon-packs.mjs` (correr de nuevo solo si react-icons agrega o quita un pack); quedan versionados en el repo como cualquier otro archivo fuente, no se regeneran en cada build. `screens/components/Icons/registry.js` centraliza el import de los 31 packs (`ICON_PACKS`, `ICON_PACK_NAMES`) — tanto `IconCatalog` como `findIcons` lo reusan en vez de repetir la lista de imports.

---

### findIcons

Busca un término (substring, case-insensitive) en el nombre de ícono de **todos** los packs de react-icons a la vez, sin necesidad de saber de antemano en qué pack vive cada uno. Pensada para resolver casos como "necesito el logo de C#" sin tener que adivinar o probar pack por pack — `findIcons('csharp')` ya devuelve los matches de `tb`, `pi`, etc. en un solo llamado.

**Import:**
```jsx
import { findIcons } from 'anteriority-ui/common/icons';
```

**Uso básico:**
```jsx
const results = findIcons('csharp');
// [{ pack: 'tb', name: 'TbBrandCSharp', Icon: [Function] }, { pack: 'pi', name: 'PiFileCSharp', Icon: [Function] }, ...]

const { Icon } = results[0];
<Icon size={24} />
```

**Firma:** `findIcons(query: string) => { pack: string, name: string, Icon: ComponentType }[]`

**Notas:** Es una utilidad de **búsqueda en runtime**, no un import estático — devuelve el componente ya resuelto (`Icon`), listo para renderizar, pero no reemplaza el subpath import para un ícono que ya se conoce (ver [Icons (react-icons)](#icons-react-icons)), que sigue siendo más explícito y con mejor tree-shaking cuando el nombre exacto ya está decidido. Con query vacío devuelve `[]`. Puede devolver cientos de resultados con términos muy cortos/genéricos (ej. `'a'`) — conviene truncar/paginar en la UI que consuma el resultado, como hace [IconCatalog](#iconcatalog) internamente. También se puede usar directo desde `anteriority-ui/screens/components/Icons/findIcons` (el subpath real); `anteriority-ui/common/icons` es solo un alias más corto.

---

### DynamicIcon

Renderiza el valor que devuelve [EmojiPicker](#emojipicker): un **nombre de ícono** de react-icons (de cualquiera de los 31 packs) o un **emoji**. Los packs se cargan bajo demanda la primera vez que se pide un ícono, así que usar `DynamicIcon` (o [Text](#text) / [MarkdownContent](#markdowncontent), que lo usan por dentro) no suma todos los packs al bundle inicial. Mientras carga, o si el nombre no existe, no renderiza nada.

**Import:**
```jsx
import { DynamicIcon } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<DynamicIcon name="SiReact" color="#06b6d4" size={32} />
<DynamicIcon name="🚀" size={32} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `name` | string | — | Nombre de ícono de react-icons (`'SiReact'`, `'LuHome'`) o un emoji |
| `color` | string | — | Color del ícono. Sin valor hereda el color del texto (`currentColor`). No afecta a los emojis |
| `size` | number \| string | `'1.1em'` | Tamaño (acepta `em`, `px`, número) |
| `className`, `style` | string, object | — | Clase/estilos adicionales |
| `title` | string | — | Texto accesible; sin él el ícono es decorativo (`aria-hidden`) |

**Notas:** Un valor se considera nombre de ícono si es alfanumérico (`/^[A-Za-z][A-Za-z0-9]+$/`); cualquier otra cosa se muestra como texto (emoji). La resolución sincrónica/asíncrona vive en `common/icons/useIcon.js` (`useIcon`, `getIconSync`).

---

### EmojiPickerModal

Modal selector de emoji **o ícono** **sin botón propio**: se abre y cierra desde afuera (`open` / `onClose`), así que se puede disparar desde cualquier botón — el de un chat, una toolbar, un atajo de teclado. [EmojiPicker](#emojipicker) es este mismo modal con un botón disparador de formulario ya incluido.

**Abre primero una franja compacta estilo Slack** con los últimos emojis/íconos usados (completada con unos sugeridos si todavía hay pocos) y un botón redondo `+` al final que expande al selector completo. Con `anchorEl` la franja se ancla junto a ese elemento (debajo, o arriba si no hay lugar); sin él queda centrada. Los recientes se guardan en `localStorage` (valor + color del ícono). Con `initialView="full"` se salta la franja y abre directo el selector completo.

El selector completo es un modal centrado (portal en `<body>`, backdrop, cierre por `Esc` / clic fuera / botón ✕, bloquea el scroll del fondo) con dos pestañas: **Emojis** (buscador, categorías, tono de piel) e **Íconos** (búsqueda + filtro sobre los 31 packs de react-icons, y [ColorPicker](#colorpicker) para teñir el ícono). Las grillas usan [Search](#search), [Selector](#selector), [Button](#button) y [ScrollBar](#scrollbar) de la librería.

**Import:**
```jsx
import { EmojiPickerModal } from 'anteriority-ui';
import { toInlineValue } from 'anteriority-ui/screens/components/EmojiPickerModal/index';
```

**Uso básico (botón propio, ej. un chat):**
```jsx
const [open, setOpen] = useState(false);
const buttonRef = useRef(null);

<Button ref={buttonRef} variant="ghost" circle icon={Smile} onClick={() => setOpen(true)} />

<EmojiPickerModal
  anchorEl={buttonRef}
  open={open}
  onClose={() => setOpen(false)}
  onSelect={(value, { color }) => setDraft((d) => d + toInlineValue(value, { color }))}
/>
```

`toInlineValue(value, { color })` devuelve el texto listo para insertar en un mensaje que luego se muestra con [Text](#text) o [MarkdownContent](#markdowncontent): un emoji tal cual (`'🚀'`) y un ícono como `{icon:SiReact:#06b6d4}`.

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `open` | boolean | `false` | Muestra el modal (controlado) |
| `onClose` | function | — | `() => void`; se llama con `Esc`, clic fuera, botón ✕ y al elegir si `closeOnSelect` |
| `onSelect` | function | — | `(value: string, { color }) => void`. `value` es el emoji o el nombre del ícono de react-icons; `color` es el hex elegido (`''` para emojis o sin color) |
| `closeOnSelect` | boolean | `true` | Cierra el modal al elegir. Con `false` queda abierto para insertar varios seguidos |
| `value` | string | `''` | Valor actual, solo para resaltar el ícono ya elegido en la grilla |
| `color` | string | `''` | Color inicial/controlado del ícono (hex) |
| `onColorChange` | function | — | `(hex: string) => void`; `''` con "Sin color" |
| `allowColor` | boolean | `true` | Muestra el selector de color en la pestaña Íconos |
| `colorPickerProps` | object | — | Props extra para el [ColorPicker](#colorpicker) (`placement`, `className`, `disabled`, `labels`, colores) |
| `initialView` | `'compact' \| 'full'` | `'compact'` | Vista con la que abre: franja de usados recientemente o selector completo. Se restablece cada vez que `open` pasa a `true` |
| `anchorEl` | HTMLElement \| ref | — | Elemento junto al que se ancla la franja compacta (el botón que la abre). Sin él la franja queda centrada |
| `quickEmojis` | string[] | `['👍','❤️','😂','🎉','🙏','👀','🔥','✅']` | Sugeridos que completan la franja cuando hay pocos recientes |
| `recentLimit` | number | `8` | Cantidad máxima de ítems en la franja y de recientes guardados |
| `recentsStorageKey` | string | `'anteriority-ui:emoji-recents'` | Clave de `localStorage` donde se guardan los recientes (usar una distinta por contexto, ej. un chat vs. un formulario) |
| `locale` | `'es' \| 'en'` | `'es'` | Idioma de la UI y del dataset de emojis |
| `labels` | object | — | Override parcial de los textos del idioma (ver `LABELS` en `constants.js`) |
| `title` | string | según `locale` | Título del modal |
| `theme` | `'light' \| 'dark'` | `'light'` | Paleta base |
| `bgColor` | string | `#ffffff` (dark: `#1e293b`) | Fondo del modal |
| `surfaceColor` | string | `#f8fafc` (dark: `#0f172a`) | Header, celdas, inputs |
| `textColor` | string | `#1e293b` | Texto principal |
| `mutedColor` | string | `#64748b` | Texto secundario, pestañas inactivas |
| `iconColor` | string | `#334155` | Color de los íconos de la grilla |
| `borderColor` | string | `#e2e8f0` | Bordes |
| `accentColor` | string | `#2563eb` | Pestaña activa, hover/selección |
| `backdropColor` | string | `rgba(15,23,42,0.5)` | Fondo detrás del modal |
| `dangerColor` | string | `#ef4444` | Hover de "Sin color" |

**Notas:** Elegir algo de la franja o del selector completo lo agrega a recientes (el emoji/ícono va al frente y sin duplicados; un ícono guarda también su color). [EmojiPicker](#emojipicker) ancla la franja a su propio botón automáticamente. Mientras `open` es `false` no renderiza nada (el dataset de emojis y los packs de íconos se cargan recién al abrir). El valor elegido se puede mostrar con [DynamicIcon](#dynamicicon), [Text](#text) (`icon` o `{icon:...}`) o [MarkdownContent](#markdowncontent).

---

### EmojiPicker

Selector de emoji **o ícono** como campo de formulario: un botón disparador (muestra la selección, con botón para quitarla) que abre el modal de [EmojiPickerModal](#emojipickermodal). Para abrir el selector desde **tu propio botón** (ej. el de un chat) usar directamente [EmojiPickerModal](#emojipickermodal). El modal es centrado (portal en `<body>`, backdrop, cierre por `Esc` / clic fuera / botón ✕, bloquea el scroll del fondo). Tiene dos pestañas: **Emojis** (buscador, categorías, selector de tono de piel y grilla con [ScrollBar](#scrollbar), armados con [Search](#search), [Button](#button) y los datasets de `emoji-picker-react`, que se cargan por idioma bajo demanda) e **Íconos** (búsqueda + filtro por pack sobre los 31 packs de react-icons empaquetados en [Icons (react-icons)](#icons-react-icons), no solo Simple Icons; la grilla se carga por scroll).

**Import:**
```jsx
import { EmojiPicker } from 'anteriority-ui';
import { resolveIcon } from 'anteriority-ui/screens/components/EmojiPicker/index';
```

**Uso básico:**
```jsx
const [icon, setIcon] = useState('');
const [iconTint, setIconTint] = useState('');
<EmojiPicker value={icon} onChange={setIcon} color={iconTint} onColorChange={setIconTint} locale="en" />

// Mostrar el valor guardado:
const Icon = resolveIcon(icon); // null si es un emoji
{Icon ? <Icon size={24} color={iconTint || undefined} /> : icon}
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | string | `''` | Emoji (`'🚀'`) o nombre de ícono de react-icons (`'SiReact'`, `'LuHome'`) |
| `onChange` | function | — | `(value: string, { color }) => void`; `value` es `''` al quitar la selección. `color` es el hex elegido para un ícono (`''` para emojis o sin color) |
| `color` | string | `''` | Color del ícono (hex), controlado. `''` = sin color (el ícono hereda el del texto) |
| `onColorChange` | function | — | `(hex: string) => void`; `''` al usar "Sin color" |
| `allowColor` | boolean | `true` | Muestra el [ColorPicker](#colorpicker) en la pestaña Íconos (como el resto de las props de [EmojiPickerModal](#emojipickermodal): `closeOnSelect`, etc., se reenvían al modal) (los emojis no se tiñen) |
| `colorPickerProps` | object | — | Props extra para el [ColorPicker](#colorpicker) del ícono (`placement`, `className`, `disabled`, `labels`, y los colores `bgColor`/`textColor`/`borderColor`/`accentColor`, que pisan los del tema). El resultado se muestra con [DynamicIcon](#dynamicicon) |
| `locale` | `'es' \| 'en'` | `'es'` | Idioma de toda la UI (pestañas, placeholders, tooltips, ColorPicker) y del dataset de emojis (nombres de categorías, búsqueda) |
| `labels` | object | — | Override parcial de los textos del idioma elegido (claves como `placeholder`, `modalTitle`, `tabs`, `search`, `iconColor`, `noColor`, `colorPicker`... ver `LABELS` en `constants.js`) |
| `placeholder` | string | según `locale` (`'Seleccionar ícono o emoji'`) | Texto del botón sin selección |
| `modalTitle` | string | según `locale` (`'Selector de Elementos'`) | Título del modal |
| `allowClear` | boolean | `true` | Muestra el botón para quitar la selección |
| `disabled` | boolean | `false` | Deshabilita el selector |
| `theme` | `'light' \| 'dark'` | `'light'` | Paleta base del modal |
| `className`, `style` | string, object | — | Para el contenedor del botón |
| `bgColor` | string | `#ffffff` (dark: `#1e293b`) | Fondo del modal y del botón |
| `surfaceColor` | string | `#f8fafc` (dark: `#0f172a`) | Header, celdas, inputs |
| `textColor` | string | `#1e293b` | Texto principal |
| `mutedColor` | string | `#64748b` | Texto secundario, placeholder, pestañas inactivas |
| `iconColor` | string | `#334155` | Color de los íconos de la grilla |
| `borderColor` | string | `#e2e8f0` | Bordes |
| `accentColor` | string | `#2563eb` | Pestaña activa, hover/selección, ícono seleccionado |
| `backdropColor` | string | `rgba(15,23,42,0.5)` | Fondo detrás del modal |
| `dangerColor` | string | `#ef4444` | Hover del botón de quitar |

**Notas:** Los íconos se guardan por nombre (los nombres de react-icons llevan prefijo de pack, así que son únicos). El tono de piel elegido se aplica a los emojis que lo soportan. Al pasar el mouse sobre un emoji o ícono, su nombre aparece sobre la grilla. Las grillas se renderizan por páginas (scroll infinito) para no montar miles de botones. El color del ícono se previsualiza en la grilla y en el botón; el popover del `ColorPicker` recibe los colores del tema (props `bgColor`, `textColor`, `borderColor`, `accentColor`).

---

### IconCatalog

Página/panel navegable para buscar y copiar el nombre exacto de cualquier ícono de cualquier pack de react-icons empaquetado en [Icons (react-icons)](#icons-react-icons). Pensado para que un proyecto consumidor lo monte en una ruta propia (ej. `/dev/icons`) y así explorar qué íconos tiene disponibles la librería sin depender del Storybook de `anteriority-ui`.

**Import:**
```jsx
import { IconCatalog } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<Route path="/dev/icons" element={<IconCatalog />} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `defaultPack` | string | `'si'` | Pack de react-icons seleccionado al montar (ver lista de packs en [Icons (react-icons)](#icons-react-icons)) |

**Ejemplos:**
```jsx
<IconCatalog />

<IconCatalog defaultPack="tb" />
```

**Notas:** El selector de pack reutiliza [Selector](#selector) y el buscador de texto reutiliza [Search](#search) (en modo `freeSolo`, sin `options`, como `TextField` libre) en vez de elementos nativos — consistente con el resto de la librería. Muestra hasta 200 resultados por búsqueda (`MAX_RESULTS` en `constants.js`) para no renderizar packs completos de miles de íconos de una sola vez. Cada resultado incluye el ícono renderizado junto a su nombre exacto envuelto en [CopyText](#copytext), para copiarlo con un clic y pegarlo directo en un import. No expone `size`/`color` como props porque es una herramienta de exploración, no un ícono para usar en UI final — una vez encontrado el nombre, se importa directo desde el subpath del pack correspondiente (ver [Icons (react-icons)](#icons-react-icons)).

---

### ImagePastePreview

Fila de chips (miniatura + badge con label + botón de quitar) para mostrar las imágenes extraídas por el hook `usePasteImage` (`common/hooks/usePasteImage.js`). Es la pieza visual compartida por [MultilinePlaceholder](#multilineplaceholder) y [PasteImageField](#pasteimagefield) para no duplicar ese bloque entre ambos — también puede usarse standalone si se arma una integración de paste propia con el hook.

**Import:**
```jsx
import ImagePastePreview from 'anteriority-ui/screens/components/ImagePastePreview'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
const { onPaste, previews, clearPreview } = usePasteImage({ onImagePaste });

<textarea onPaste={onPaste} />
<ImagePastePreview previews={previews} onRemove={clearPreview} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| previews | array | — | Array de previews tal como los devuelve `usePasteImage` (`{ id, url, file }` por cada imagen). Si está vacío o es `undefined`, el componente no renderiza nada. |
| onRemove | function | — | Callback `(id)` invocado al hacer click en el botón de quitar de un chip. |
| label | string | `'Imagen pegada'` | Texto del badge (`Barnner`) de cada chip (y `alt` de la miniatura). |
| removeLabel | string | `'Quitar imagen'` | `aria-label` del botón de quitar. |
| borderColor | string | `'#e2e8f0'` | Color de borde del chip contenedor (miniatura + badge + botón). |
| thumbBorderColor | string | `'#cbd5e1'` | Color de borde propio de la miniatura (el `<img>`). |
| labelBgColor | string | `'#dbeafe'` | Color de fondo del badge del label (prop `bgColor` de `Barnner`). |
| labelTextColor | string | `'#1e40af'` | Color de texto del badge del label (prop `textColor` de `Barnner`). |
| className | string | `''` | Clase adicional para el contenedor de la lista. |
| style | object | — | Estilos inline adicionales para el contenedor de la lista. |

**Ejemplos:**
```jsx
<ImagePastePreview
  previews={previews}
  onRemove={clearPreview}
  label="Adjunto"
  labelBgColor="#fce7f3"
  labelTextColor="#9d174d"
/>
```

**Notas:** No sube ni persiste nada — es puramente presentacional; la extracción/estado vive en `usePasteImage`. El badge del label usa [Barnner](#barnner) (el mismo chip que usan las celdas de `TableB`) en vez de un chip reimplementado a mano.

---

### InfoTooltip

Botón de ayuda (ícono) que al hacer click abre un popover con un título y contenido explicativo; se cierra al hacer click fuera.

**Import:**
```jsx
import InfoTooltip from '../InfoTooltip/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<InfoTooltip
  title="¿Qué es esto?"
  content="Este campo se utiliza para identificar de forma única cada registro en el sistema."
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| content | string \| string[] | — | Contenido del popover; si es un arreglo de strings, se renderiza un párrafo por elemento. |
| title | string | — | Título del popover (también se usa como `aria-label` del botón disparador). |
| icon | componente | `HelpCircle` (lucide-react) | Ícono del botón disparador. |
| iconSize | number | `18` | Tamaño del ícono. |
| iconColor | string | `'#94a3b8'` | Color del ícono. |
| width | string | `'280px'` | Ancho del popover. |

**Ejemplos:**
```jsx
<InfoTooltip
  title="Detalles del cálculo"
  content={[
    'El total se calcula sumando todos los conceptos activos.',
    'Los descuentos se aplican antes de los impuestos.',
  ]}
/>
```
```jsx
<InfoTooltip title="Información adicional" content="..." icon={Info} iconSize={22} iconColor="#3b82f6" width="320px" />
```

---

### Input

Wrapper de `TextField` que agrega manejo simplificado de `required` (asterisco `**`) y de `error`/`helperText`.

**Import:**
```jsx
import Input from '../Input/index'; // export default, forwardRef, archivo index.jsx
```

**Uso básico:**
```jsx
<Input label="Nombre" placeholder="Escribe tu nombre" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string | — | Etiqueta del campo; si `required` es `true` se le agrega `**` en el color de `requiredColor`. |
| id | string | — | id del input. |
| className | string | `''` | Clase CSS adicional. |
| error | string | — | Mensaje de error; si existe, reemplaza a `helperText` y activa el estado de error. |
| helperText | string | — | Texto de ayuda bajo el campo (se ignora si hay `error`). |
| required | boolean | — | Muestra el indicador `**` junto a la etiqueta. |
| requiredColor | string | `'red'` | Color del indicador de requerido. |
| variant | `'outlined'` \| `'filled'` \| `'standard'` \| `'underline'` | `'outlined'` | `'underline'` quita la caja y deja solo la línea donde se escribe (ver `TextField`). |
| lineColor / lineFocusColor | string | colores de MUI | Solo `variant="underline"`: color de la línea en reposo / al enfocar. |
| numeric | boolean | `false` | Solo acepta números. Al enfocar muestra un popover con flechas ▲▼; la rueda del mouse y las flechas del teclado también suben/bajan el valor. |
| min / max | number | — | Límites (solo con `numeric`); se aplican al usar el stepper y al salir del campo. |
| step | number | `1` | Incremento por click/rueda (solo con `numeric`). |
| allowDecimal | boolean | `false` | Permite punto decimal (solo con `numeric`). |
| allowNegative | boolean | `min < 0` o sin `min` | Permite signo `-` (solo con `numeric`). |
| showStepper | boolean | `true` | Muestra el popover de flechas (solo con `numeric`). |
| popoverPlacement | `'top'` \| `'bottom'` | `'top'` | Lado del popover respecto al campo (se voltea solo si no hay espacio; solo con `numeric`). |
| popoverBgColor / popoverIconColor | string | `'#ffffff'` / `'#0f172a'` | Colores del popover (solo con `numeric`). |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real (solo cuando `numeric` es `false`); pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| ...props | any | — | Cualquier otra prop de `TextField` (`type`, `placeholder`, `value`, `onChange`, `disabled`, etc.). |

**Ejemplos:**
```jsx
<Input label="Teléfono" placeholder="555-555-5555" error="El número de teléfono no es válido" />
```
```jsx
<Input label="Contraseña" type="password" helperText="Debe tener al menos 8 caracteres" />
```

**Notas:** Es un wrapper de `TextField` con `forwardRef`, por lo que la `ref` se reenvía al input nativo.

---
[]()
### ChatComposer

Composer para chats y prompts: una barra superior con botones configurables, un campo de texto que acepta Markdown (con vista previa renderizada por `MarkdownContent`) y pegado de imágenes. Las imágenes pegadas se muestran **arriba** del campo. Por dentro usa `MultilinePlaceholder` para el textarea.

**Import:**
```jsx
import { ChatComposer } from 'anteriority-ui';
```

**Uso básico:**
```jsx
const [texto, setTexto] = useState('');
<ChatComposer
  value={texto}
  onChange={setTexto}
  onSend={(text) => { enviar(text); setTexto(''); }}
  toolbar={[
    { type: 'icon', icon: Paperclip, tooltip: 'Adjuntar', onClick: abrirSelector },
    { type: 'toggle', label: 'Modo rápido', icon: Zap, active: rapido, onClick: () => setRapido(!rapido) },
    { type: 'button', label: 'Plantilla', onClick: usarPlantilla },
  ]}
  onImagePaste={(files) => subir(files)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` / `onChange(text)` | string / function | `''` / — | Texto controlado (`onChange` recibe el string, no el evento). |
| `onSend(text)` | function | — | Se llama con el atajo de envío (Ctrl+Shift+Enter por defecto) o con el botón de envío. Enter solo inserta un salto de línea. No limpia el texto solo: el consumidor decide. |
| `saveShortcut` | boolean | `false` | Activa Ctrl/Cmd+S dentro del campo para guardar el borrador. Evita la acción nativa del navegador y no envía ni limpia el composer. |
| `onSave(text)` | function | — | Recibe el texto actual cuando `saveShortcut` está activo y se presiona Ctrl/Cmd+S. |
| `placeholder`, `rows`, `maxRows`, `disabled` | — | `'Escribí un mensaje… (Markdown soportado)'`, `3`, `15`, `false` | Campo de texto. Crece con el contenido hasta `maxRows` líneas, sin barra de scroll visible. |
| `toolbar` | `Array<item>` | `[]` | Botones propios de la barra superior (ver tipos abajo). |
| `markdownTools` | `Array<string>` | `[]` | Array configurable de herramientas Markdown a mostrar en la barra (en el orden indicado): `'bold'`, `'italic'`, `'heading1'` (`'h1'`), `'heading2'` (`'h2'`), `'heading3'` (`'h3'`), `'bulletList'`, `'orderedList'`, `'quote'`, `'code'` (`'codeBlock'`), `'link'`, `'image'`, `'table'`, `'copyable'`, `'emoji'`, `'color'`, `'separator'`. Disponibles en `ChatComposer.MARKDOWN_TOOLS` y `ChatComposer.ALL_MARKDOWN_TOOLS`. |
| `markdownToolLabels` | object | `{}` | Overrides opcionales de cualquier texto de `markdownTools` (se mezclan sobre el preset del `locale` activo `'es'`/`'en'` definido en `common/markdown/constants`): tooltips (`boldTooltip`, `tableTooltip`, etc.), textos por defecto (`boldDefaultText`, `codeDefaultText`, `colorDefaultText`, etc.), botón de color (`applyColorLabel`), tabla (`tableColumnLabels`, `tableRowLabels`, `addRow`, `removeRow`, `addColumn`, `removeColumn`, `removeTable`) y popovers de enlace/imagen (`linkUrlLabel`, `linkUrlPlaceholder`, `linkTextLabel`, `linkSubmitLabel`, `imageUrlLabel`, `imageUrlInputPlaceholder`, `imageTextLabel`, `imageSubmitLabel`). |
| `markdown` | boolean | `true` | Habilita Markdown: el valor se renderiza con `MarkdownContent` dentro de `ScrollBar` en vista previa o dividida. |
| `richMode` | boolean | `true` si `markdownTools` tiene elementos; `false` si está vacío | Activa la edición visual WYSIWYG sin sintaxis Markdown (`RichMarkdownSurface` dentro de `ScrollBar`): negrita, cursiva, títulos, listas, citas, código, color, texto copiable, enlaces/imágenes vía popover (o pegadas con `Ctrl+V` cuando no se usa `onImagePaste`), imágenes con tamaño compacto inicial y redimensionables arrastrando la esquina (persisten su ancho como `![alt](url "w=NNN")`), y tablas editables celda por celda (`Tab`/`Shift+Tab` navega y agrega fila al final, con barra contextual `+ Fila`, `- Fila`, `+ Columna`, `- Columna`, `Quitar tabla`). Al pegar Markdown directamente (tablas GFM, listas, encabezados, código, enlaces, imágenes) se renderiza visualmente al instante sanitizando URLs/colores; `value`/`onChange`/`onSend` siguen siendo Markdown estándar. Pasar `richMode={false}` para editar Markdown crudo. |
| `imageDefaultWidth` / `resizableImages` | number \| false / boolean | `240` / `true` | Ancho inicial compacto (en px) y habilitación de redimensionado interactivo de imágenes tanto en `RichMarkdownSurface` como en la vista previa (`MarkdownContent`). |
| `smartCopy` / `resolveImageBlob` / `onImageUpload` | boolean / `(src, ref) => Promise<Blob \| string>` / `(file) => Promise<string>` | `true` / — / — | Activa el copiado y pegado inteligente de Markdown con imágenes (`ClipboardItem` con `text/plain`, `text/html` e `image/png`, degradando a solo texto ante CORS/errores). Al pegar contenido híbrido en `richMode`, resuelve binarios y renderiza el fragmento visualmente sin enlaces rotos. |
| `previewToggle` / `splitPreview` | boolean / boolean | `false` en `richMode`, `true` en Markdown plano / `false` | Agrega los botones de vista previa y/o vista dividida (editor + preview lado a lado con `Resizable` horizontal). En `richMode` el propio campo ya renderiza el contenido visualmente, por lo que ambos quedan ocultos por defecto (`splitPreview` solo aplica en modo Markdown plano `richMode={false}`). |
| `defaultViewMode` / `defaultPreview` | `'write'` \| `'split'` \| `'preview'` / boolean | `'write'` / `false` | Modo de vista inicial (`defaultPreview={true}` fuerza `'preview'`). |
| `previewLabel`, `splitLabel`, `emptyPreviewText` | string | `'Vista previa'`, `'Dividido'`, `'Nada para previsualizar'` | Textos de los toggles y de la vista previa vacía. |
| `previewMaxHeight` | number \| string | `280` | Alto máximo del `ScrollBar` de la vista previa/dividida. |
| `splitResizableProps` | object | — | Props passthrough reenviadas al `Resizable` de la vista dividida. |
| `emojiPickerProps` / `colorPickerProps` / `locale` | object / object / `'es'` \| `'en'` | — / — / `'es'` | Props passthrough para `EmojiPickerModal` (herramienta `'emoji'`) y `ColorPickerPanel` (herramienta `'color'`), e idioma base (`'es'` o `'en'`) para las etiquetas de `markdownTools` (sobrescribible en cualquier idioma vía `markdownToolLabels`) y el selector de emojis. |
| `markdownProps` | object | — | Props extra para el `MarkdownContent` (`components`, `linkColor`, `images`…). |
| `onImagePaste(files, event)` | function | — | Recibe las imágenes pegadas (array de `File`). Sin este prop el pegado de imágenes está desactivado. |
| `imagePreviewLabel`, `imageRemoveLabel` | string | `'Imagen'`, `'Quitar imagen'` | Textos de los chips de imagen. |
| `showSend` | boolean | `true` | Muestra el botón circular de envío (se deshabilita si no hay texto ni imágenes). |
| `sendShortcut` | `'ctrl+shift+enter'` \| `'enter'` \| `'none'` | `'ctrl+shift+enter'` | Atajo de teclado para enviar. `'enter'` envía con Enter solo; `'none'` desactiva el atajo. |
| `sendLabel`, `sendIcon`, `sendColor` | — | `'Enviar'`, `Send`, `Button.COLORS.PRIMARY` | Configuración del botón de envío, que va dentro del campo, abajo a la derecha. |
| `sendMenu` | `Array<{ key?, label, icon?, onClick(texto), disabled? }>` | `[]` | Si tiene elementos, aparece un chevron pegado al botón de enviar que abre un popover con estas acciones. `onClick` recibe el texto actual. |
| `sendMenuLabel` | string | `'Más opciones de envío'` | `aria-label` del chevron. |
| `menuBgColor`, `menuTextColor`, `menuBorderColor`, `menuHoverColor` | string | — | Colores del popover de acciones (fondo, texto, borde y fondo al pasar el mouse). |
| `sendMenuIconColor` | string | `#ffffff` | Color del chevron que abre el menú de envío. |
| `mutedTextColor` | string | `#94a3b8` | Texto de la vista previa vacía. |
| `placeholderColor` | string | `rgba(0,0,0,0.42)` | Color del placeholder del campo. |
| `imagePreviewBorderColor`, `imageThumbBorderColor`, `imageLabelBgColor`, `imageLabelTextColor` | string | — | Colores de los chips de imagen pegada (los mismos que `ImagePastePreview`). |
| `imagePreviewProps` | object | — | Props extra que se reenvían tal cual a `ImagePastePreview` (ej. `style`, o cualquier prop nueva de ese componente). Tiene prioridad sobre las props `image*` de arriba. |
| `footerToolbar` | `Array<item>` | `[]` | Botones de la parte inferior del campo, a la izquierda del envío (mismos tipos que `toolbar`). |
| `bgColor`, `borderColor`, `textColor` | string | — | Fondo, borde y texto del composer (CSS vars `--chat-composer-*`). |
| `toolbarBgColor`, `toolbarBorderColor`, `toolbarIconColor` | string | — | Fondo, línea y color de íconos de la barra superior. |
| `inputBgColor` | string | — | Fondo del campo de texto. |
| `sendLoading` | boolean | `false` | Muestra el spinner en el botón de enviar (ej. mientras se envía el mensaje). |
| `sendButtonProps` | object | — | Props extra para el botón de enviar (`size`, `activeColor`, `hoverColor`…). `disabled`, `onClick` y `loading` los controla el composer, así que no se pueden pisar desde acá. |
| `textareaProps` | object | — | Props extra para el textarea (`variant`, `size`, `id`, `name`, `autoFocus`, `inputProps`…). `value`, `onChange` y `onKeyDown` los controla el composer. |
| `autoCorrect` | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real en el textarea (también corrige la última palabra antes de enviar con `Enter`); pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| `autoCorrectToggle` | boolean | `true` | Muestra un switch pequeño (`Swich` con `size="small"`) en el footer para activar o desactivar la autocorrección al vuelo. |
| `autoCorrectLabel` | string \| false | `'Autocorrector'` | Etiqueta junto al switch del autocorrector; pasar `''` o `false` para mostrar solo el switch. |
| `onAutoCorrectChange` | `(enabled: boolean) => void` | — | Callback disparado al alternar el switch del autocorrector. |
| `autoCorrectLabelColor` | string | `mutedTextColor` / `'#64748b'` | Color del ícono y etiqueta junto al switch (`--chat-composer-autocorrect-color`). |
| `autoCorrectSwitchProps` | object | — | Props extra reenviadas al `Swich` del autocorrector (`activeColor`, `inactiveColor`, `thumbColor`, `tooltip`, `showIcons`, etc.). `value`, `onChange` y `disabled` los controla el composer. |
| `ref` | ref | — | Apunta al `<textarea>` del campo. Útil para enfocarlo desde afuera (ej. `ref.current.focus()` después de enviar). |
| `width`, `maxWidth` | string \| number | `100%` (ancho) / — | Ancho del composer. Sin valor ocupa todo el contenedor padre. Ej.: `width={720}` o `maxWidth="60vw"`. |
| `className`, `style` | — | — | Se aplican al contenedor. |

**Tipos de item de `toolbar`:**

| `type` | Props | Qué renderiza |
|---|---|---|
| `button` (default) | `label`, `icon?`, `onClick`, `disabled?`, `tooltip?`, `color?`, `variant?` | Botón con texto. |
| `icon` | `icon`, `tooltip?`, `onClick`, `color?`, `active?` | Botón circular de solo ícono. |
| `toggle` | `label`, `icon?`, `active`, `onClick`, `activeColor?`, `color?` | Botón con estado activo (`aria-pressed`). |
| `custom` | `node` | Cualquier nodo React (selector, badge…). |
| `separator` / `spacer` | — | Divisor vertical o espacio flexible (empuja lo que sigue a la derecha). |

Los colores por item (`color`, `activeColor`) pasan directo al `Button`. Las stories: `Default`, `ConPegadoDeImagenes`, `SinVistaPreviaNiEnvio`, `TemaOscuro`, `ConMenuDeEnvio`, `ConGuardadoCtrlS`, `ConPropsDeHijos`, `ConSwitchDeAutocorrector`, `ConHerramientasMarkdown` y `ConSubconjuntoDeHerramientas`.

### RichChatInput

Input de chat con **formato en vivo**: lo que se escribe se renderiza al instante (negrita, cursiva, tachado, código en línea, enlaces) en vez de verse como `**texto**`. A diferencia de `ChatComposer` (textarea + vista previa) y `MarkdownEditor` (editor con panel de preview), acá es un solo campo editable. El valor que entra y sale es **markdown** inline con saltos de línea.

**Import:**
```jsx
import { RichChatInput } from 'anteriority-ui';
```

**Uso básico:**
```jsx
const [texto, setTexto] = useState('');
<RichChatInput
  value={texto}
  onChange={setTexto}
  onSend={(markdown) => { enviar(markdown); setTexto(''); }}
/>
```

Cómo se aplica el formato: con los botones de la barra, con atajos (`Ctrl+B` negrita, `Ctrl+I` cursiva, `Ctrl+Shift+X` tachado, `Ctrl+E` código, `Ctrl+K` enlace) o escribiendo el markdown (`**x**`, `*x*`, `_x_`, `~~x~~`, `` `x` ``), que se convierte al cerrar el marcador. Los botones muestran su estado activo según donde está el cursor. Al pegar texto se toma el texto plano (nunca el HTML ajeno) y se interpreta como markdown, así lo copiado con `**x**` o `` `código` `` llega ya formateado. Con `onImagePaste`, pegar una imagen (Ctrl+V) la muestra como chip arriba del campo.

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` / `onChange(markdown)` | string / function | `''` / — | Markdown controlado (`onChange` recibe el string, no el evento). Si `value` cambia desde afuera (ej. `''` tras enviar) el campo se vuelve a renderizar; si el cambio vino del propio campo no se toca el cursor. |
| `onSend(markdown, files)` | function | — | Se llama con el atajo de envío o el botón. `files` son las imágenes pegadas que siguen en los chips (los chips se limpian solos al enviar). No limpia el texto: el consumidor decide. |
| `onImagePaste(files, event)` | function | — | Recibe las imágenes pegadas (array de `File`). Sin este prop el pegado de imágenes está desactivado. El botón de enviar también se habilita con solo imágenes. |
| `imagePreviewLabel`, `imageRemoveLabel`, `imagePreviewProps` | string / string / object | `'Imagen'`, `'Quitar imagen'`, — | Chips de imagen (mismos que `ChatComposer`). |
| `sendShortcut` | `'enter'` \| `'ctrl+enter'` \| `'ctrl+shift+enter'` \| `'none'` | `'enter'` | Atajo de envío. Con `'enter'`, Shift+Enter inserta un salto de línea; con los demás, Enter lo inserta. |
| `placeholder`, `disabled`, `autoFocus` | — | `'Escribí un mensaje…'`, `false`, `false` | Campo editable. |
| `autoCorrect` | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real sobre el editor `contentEditable` preservando formato, selección y rangos DOM; pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| `minRows`, `maxRows` | number | `2`, `10` | Alto mínimo y máximo en líneas; pasado el máximo scrollea con el `ScrollBar` de la librería. |
| `tools` | `Array<'bold'\|'italic'\|'strike'\|'code'\|'link'\|'emoji'>` | todas | Herramientas habilitadas (botón, atajo y autoformato). `'emoji'` abre el `EmojiPickerModal` anclado a la barra e inserta el emoji en el cursor (un ícono se muestra como SVG inline dentro del campo, con el color elegido, y se borra de una vez con Backspace; en el markdown queda como `{icon:Nombre}` o `{icon:Nombre:color}`, que renderiza `MarkdownContent`). |
| `emojiPickerProps` | object | — | Props extra para el `EmojiPickerModal` (`locale`, `theme`, `quickEmojis`, colores…). `anchorEl`, `open`, `onClose` y `onSelect` los controla el componente. |
| `toolbarPosition` | `'top'` \| `'bottom'` | `'top'` | Barra arriba del campo (con una línea separadora) o abajo, junto al envío. |
| `extraTools` | `Array<item>` | `[]` | Botones propios al final de la barra; mismos items que el `toolbar` de `ChatComposer` (`icon`, `button`, `toggle`, `custom`, `separator`, `spacer`). |
| `labels` | object | — | Textos: `boldTooltip`, `italicTooltip`, `strikeTooltip`, `codeTooltip`, `linkTooltip`, `emojiTooltip`, `linkPlaceholder`, `linkApplyLabel`, `linkCancelLabel`. |
| `showSend`, `sendLabel`, `sendIcon`, `sendColor`, `sendLoading`, `sendButtonProps` | — | `true`, `'Enviar (Enter)'`, `Send`, `Button.COLORS.PRIMARY`, `false`, — | Botón de envío (igual que `ChatComposer`; `disabled`/`onClick` los controla el componente). |
| `bgColor`, `borderColor`, `focusBorderColor`, `textColor`, `placeholderColor`, `toolbarBorderColor` | string | — | Colores del contenedor, borde (normal y con foco), texto, placeholder y líneas internas. |
| `codeBgColor`, `codeTextColor`, `linkColor` | string | — | Colores del código en línea y de los enlaces. |
| `ref` | ref | — | Apunta al elemento editable (`ref.current.focus()`). |
| `width`, `maxWidth`, `className`, `style` | — | `100%` | Se aplican al contenedor. |

**Notas:**
- Solo se soporta markdown inline (negrita, cursiva, tachado, código, enlaces `[texto](url)`) y saltos de línea; no hay listas, títulos ni imágenes. Para renderizar el resultado en el historial del chat, usar `MarkdownContent`.
- Cada enlace muestra al final un ícono de "abrir en otra pestaña"; al hacerle click abre la URL en una pestaña nueva (el click en el texto del enlace solo mueve el cursor, para poder editarlo).
- Los enlaces se validan con la misma regla que usa `MarkdownContent` al mostrarlos (`http(s)`, `mailto:` y poco más): lo que acepta el campo se renderiza igual después. Una URL sin esquema se completa con `https://`; cualquier otra cosa (`javascript:`, `data:`…) se descarta.
- Las stories: `Default`, `WithInitialValue`, `CustomTools`, `ExtraToolsAndColors` y `Disabled`.

### Radio

Grupo de opciones excluyentes (radio buttons) sobre MUI, con etiqueta, dirección y colores configurables. Se compone de `RadioGroup` (el grupo) y `Radio` (cada opción).

**Import:**
```jsx
import { RadioGroup, Radio } from '../Radio/index'; // export con nombre (también `RadioGroup` es el default)
```

**Uso básico:**
```jsx
<RadioGroup label="Permitir" name="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)}>
  <Radio value="letters" label="Solo letras" />
  <Radio value="number" label="Solo números" />
</RadioGroup>
```

**Props de `RadioGroup`:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `label` | node | — | Título del grupo. |
| `name` | string | id generado | Nombre del grupo. |
| `value` / `defaultValue` | string | — | Valor seleccionado (controlado / inicial). |
| `onChange` | function | — | `(event) => void`; el valor está en `event.target.value`. |
| `direction` | `'row'` \| `'column'` | `'column'` | Disposición de las opciones. |
| `size` | `'small'` \| `'medium'` \| `'large'` | `'medium'` | Tamaño (se propaga a cada `Radio`). |
| `color` | `'primary'` \| `'secondary'` \| `'success'` \| `'error'` \| `'info'` \| `'warning'` | `'primary'` | Color de la paleta MUI (se propaga a cada `Radio`). |
| `accentColor` | string | — | Color libre (hex, rgb…) del radio marcado; pisa a `color`. Se propaga a cada `Radio`. |
| `textColor` | string | — | Color libre del texto de las opciones. Se propaga a cada `Radio`. |
| `variant` | `'default'` \| `'card'` | `'default'` | `'card'`: cada opción es una tarjeta con borde y fondo; la marcada resalta con el acento. |
| `radius` | number \| string | `8` (px) | Radio de las esquinas de la tarjeta (solo `variant="card"`). Número = px. |
| `bgColor` / `borderColor` | string | `transparent` / `#e2e8f0` | Fondo y borde de la tarjeta (solo `variant="card"`). La opción marcada usa `accentColor` (default `#2563eb`). |
| `disabled` | boolean | `false` | Deshabilita todas las opciones. |

**Props de `Radio`:** `value`, `label`, `checked`, `onChange`, `disabled`, `size`, `color`, `accentColor`, `textColor`, `variant`, `radius`, `bgColor`, `borderColor`, `className`, `style`. Las que no se pasan se heredan del `RadioGroup`.

---

### Resizable

Contenedor con un handle arrastrable para agrandar o achicar un panel, igual que la terminal de VS Code. El handle va en el borde indicado y, al arrastrarlo, cambia el tamaño del área de contenido. Funciona también con teclado y, al hacer doble click, vuelve al tamaño inicial.

**Import:**
```jsx
import { Resizable } from 'anteriority-ui';
```

**Uso básico (panel inferior, como la terminal):**
```jsx
<div style={{ height: 400, display: 'flex', flexDirection: 'column' }}>
  <div style={{ flex: 1 }}>Editor</div>
  <Resizable handlePosition="start" defaultSize={200} minSize={80} maxSize={480}>
    <div>Terminal</div>
  </Resizable>
</div>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | node | — | Contenido del panel (se renderiza dentro de un área con scroll). |
| `direction` | `'vertical'` \| `'horizontal'` | `'vertical'` | `vertical` cambia el alto; `horizontal` cambia el ancho. |
| `handlePosition` | `'end'` \| `'start'` | `'end'` | Borde donde va el handle. Con `start` arrastrar hacia el inicio agranda el panel (ej. terminal arriba del borde inferior). |
| `size` | number | — | Tamaño controlado (px). Si se pasa, el componente no guarda estado propio. |
| `defaultSize` | number | `240` | Tamaño inicial (no controlado) y tamaño al hacer doble click. |
| `minSize` / `maxSize` | number | `80` / `Infinity` | Límites del tamaño del contenido. |
| `step` | number | `1` | Paso en px con las flechas del teclado, para ajuste fino. Shift lo multiplica por 10; `Home`/`End` van a mínimo/máximo. Al pasar el puntero sobre la franja, el handle toma el foco y las flechas la mueven; si otro elemento (ej. un input) tiene el foco, hay que hacer clic en la franja primero. También funciona con Tab. |
| `onSizeChange` | `function(size)` | — | Se llama en cada cambio durante el arrastre. |
| `onResizeEnd` | `function(size)` | — | Se llama al soltar el handle (o tras una tecla). Útil para guardar la preferencia sin hacerlo en cada pixel. |
| `resetOnDoubleClick` | boolean | `true` | Doble click en el handle vuelve a `defaultSize`. |
| `disabled` | boolean | `false` | Desactiva arrastre y teclado. |
| `showHandle` | boolean | `true` | Oculta el handle (el tamaño sigue controlándose por `size`). |
| `handleSize` | number | `8` | Grosor del área de agarre en px (no se ve). Se suma al tamaño total del contenedor. |
| `handleBgColor` | string | transparente | Fondo del área de agarre. |
| `lineThickness` | number | `1` | Grosor de la franja visible en px. |
| `lineColor` / `lineActiveColor` | string | `rgba(148,163,184,0.35)` / `#7c9cff` | Color de la franja en reposo / al pasar el mouse, arrastrar o enfocar. |
| `showGrip` | boolean | `true` | Muestra el recuadro central con flechas. |
| `gripIcon` | component \| `null` | `ChevronsUpDown` (alto) / `ChevronsLeftRight` (ancho) | Ícono (lucide u otro) dentro del grip. `null` deja el recuadro vacío. |
| `gripSize` / `gripIconSize` | number | `20` / `14` | Tamaño del recuadro y del ícono en px. |
| `gripStrokeWidth` | number | `2` | Grosor del trazo del ícono. |
| `gripRadius` | number | `6` | Radio de esquina del recuadro en px. |
| `gripBgColor` / `gripBorderColor` / `gripIconColor` | string | transparente / `rgba(148,163,184,0.6)` / `#94a3b8` | Colores del recuadro y del ícono. |
| `handleLabel` | string | `'Redimensionar'` | `aria-label` del separador. |
| `className`, `style` | — | — | Se aplican al contenedor externo. |

**Notas:**
- `size` es el tamaño del contenido; el contenedor mide `size + handleSize`.
- Para `direction="horizontal"` el contenedor padre debe tener altura definida (ej. `style={{ height: '100%' }}` en el `Resizable`).
- Teclado: al pasar el puntero sobre la franja toma el foco y las flechas la mueven; al salir, el foco se suelta. Accesibilidad: el handle es un `role="separator"` con `aria-valuenow`, `aria-valuemin` y `aria-valuemax`, y recibe foco con Tab.

### KeyboardShortcut

Envoltorio genérico que asigna un atajo de teclado global a **cualquier** `children` (`Button`, `Input`, un `<div>` propio, etc.) sin agregar markup propio al DOM — renderiza exactamente el `children` recibido, así que no altera layouts `flex`/`grid` del padre. Internamente usa el hook compartido `useKeyboardShortcut` (`common/hooks/useKeyboardShortcut.js`), el mismo que usan los atajos Ctrl/Cmd+K de `TopBar` y Ctrl/Cmd+B de `Sidebar`.

**Import:**
```jsx
import KeyboardShortcut from 'anteriority-ui/screens/components/KeyboardShortcut'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<KeyboardShortcut shortcut="ctrl+e" onTrigger={handleEdit}>
  <Button onClick={handleEdit}>Editar</Button>
</KeyboardShortcut>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| children | node | — | El elemento a envolver; se renderiza tal cual, sin wrapper adicional. |
| shortcut | string | — | Combinación de teclas (ej. `'ctrl+e'`, `'ctrl+shift+a'`, `'cmd+k'`). `ctrl` y `cmd`/`meta` son equivalentes, para que el mismo atajo funcione en Windows/Linux y Mac sin distinguir el sistema operativo. |
| enabled | boolean | `true` | Si es `false`, el atajo no se registra (útil para deshabilitarlo condicionalmente, ej. cuando el elemento envuelto está disabled). |
| onTrigger | function | — | Callback invocado cuando se presiona la combinación. |
| preventDefault | boolean | `true` | Si llama `event.preventDefault()` al disparar el atajo (evita comportamiento default del navegador en esa combinación). |

**Ejemplos:**
```jsx
<KeyboardShortcut shortcut="ctrl+shift+f" onTrigger={() => inputRef.current?.focus()}>
  <TextField inputRef={inputRef} label="Buscar" value={value} onChange={onChange} />
</KeyboardShortcut>
```

**Notas:** Es intencionalmente un wrapper y no una prop de `Button` u otro componente puntual — así el mismo mecanismo sirve para cualquier elemento, incluso componentes ajenos a esta librería en un proyecto consumidor. No sube ni persiste nada; es puramente el registro/cleanup del listener de teclado vía `useKeyboardShortcut`.

---

### Loading

Indicador de carga con varias variantes visuales (spinner, barras, rebote, caja, skeleton, y un set de loaders más elaborados: barra rebotando, barra continua, escáner neón, pulso líquido, órbita 3D, waveform, hélice ADN, cohete despegando) y texto opcional, incluyendo rotación automática entre varias frases.

**Import:**
```jsx
import Loading from '../Loading/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<Loading text="Cargando..." />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| text | string | `''` | Texto fijo mostrado junto al loader (se ignora si se pasa `phrases`). |
| phrases | string[] | `[]` | Frases que rotan automáticamente cada 3.5s con transición de fundido. |
| size | `'small'` \| `'medium'` \| `'large'` \| `'giant'` | `'medium'` | Tamaño del loader. |
| variant | `'default'` \| `'bars'` \| `'bounce'` \| `'box'` \| `'skeleton'` \| `'bounce-bar'` \| `'continuous-bar'` \| `'neon-scanner'` \| `'liquid-pulse'` \| `'orbit-3d'` \| `'waveform'` \| `'dna-helix'` \| `'rocket'` \| `'cube-3d'` \| `'prism-3d'` \| `'text-3d'` \| `'text-3d-static'` | `'default'` | Estilo visual del loader (`'default'` es el spinner circular; `'skeleton'` muestra 5 líneas de placeholder con shimmer, ver nota). Un valor no reconocido cae al spinner `'default'`. |
| className | string | `''` | Clase(s) CSS adicionales. |
| color | string | — | Color personalizado del loader (`--loading-color`). |
| active | boolean | `true` | Controla la animación de salida (ver nota). Pasar `active={false}` cuando la carga termina en vez de desmontar `Loading` directamente — sigue renderizado un instante animando la salida y recién después retorna `null` por su cuenta. |
| onExited | function | — | Callback disparado cuando termina la animación de salida (`active={false}`) y `Loading` ya se ocultó internamente — útil para desmontar el componente padre recién ahí. |

**Ejemplos:**
```jsx
<Loading phrases={['Cargando datos...', 'Procesando información...', 'Casi listo...']} />
```
```jsx
<Loading text="Un momento..." size="large" variant="bars" />
```
```jsx
<Loading variant="skeleton" color="#94a3b8" />
```
```jsx
<Loading text="Desplegando..." size="giant" variant="rocket" />
```
```jsx
<Loading text="Cargando" variant="neon-scanner" />
```
```jsx
<Loading text="Renderizando..." size="giant" variant="cube-3d" />
```
```jsx
<Loading text="A" size="giant" variant="text-3d" />
```
```jsx
<Loading text="AnteriorityUI" size="giant" variant="text-3d-static" />
```
```jsx
// Al terminar la carga real, pasar active={false} en vez de dejar de renderizar
// Loading de golpe: así alcanza a animar la salida antes de ocultarse.
<Loading text="AnteriorityUI" size="giant" variant="text-3d" active={!loadingFinished} />
```

**Notas:** Es usado internamente por `Frame` (prop `isLoading`) con `size="giant"` y por `DrawPanel` (prop `contentLoading`, ver [DrawPanel](#drawpanel)). La variante `'skeleton'` ignora `text`/`phrases`/`size` (no tiene spinner ni texto) y usa `className` sobre su propio contenedor (`height: 100%`) en vez del de `loadingContainer` — para que ocupe el espacio disponible necesita que su contenedor padre tenga una altura definida (como el `.contentLoading` de `DrawPanel`, que estira el `Loading` con `height: 100%`).

Las 12 variantes elaboradas (`'bounce-bar'`, `'continuous-bar'`, `'neon-scanner'`, `'liquid-pulse'`, `'orbit-3d'`, `'waveform'`, `'dna-helix'`, `'rocket'`, `'cube-3d'`, `'prism-3d'`, `'text-3d'`, `'text-3d-static'`) viven como sub-componentes propios en `screens/components/Loading/components/<Nombre>/` (mismo patrón de descomposición que [MediaViewer](#mediaviewer)): cada una es `index.jsx` + `index.module.css`, no son componentes públicos de la librería (no están en el barrel raíz). Todas aceptan `color` (mapeado a `--loading-color`, igual que el resto de variantes) para su tono principal, con el mismo azul (`#0d52f8`) como default en todas — consistente entre sí, no cada una con un color distinto; donde el diseño original tenía varios tonos fijos (ej. el segundo anillo de `'orbit-3d'`, las caras de `'cube-3d'`/`'prism-3d'`, antes cada una de un color del espectro), los tonos secundarios se derivan del `color` recibido con `color-mix()`/opacidad en vez de quedar completamente hardcodeados — excepción consciente: el fuego/humo de `'rocket'` mantiene su paleta de fuego (naranja/rojo) mezclada parcialmente con `color`, porque es un efecto físico, no el color del cohete en sí (que sí es 100% `color`, un solo tono para el casco completo). `'rocket'` agrupa el SVG del cohete y su fuego en un único elemento animado (`.ship`) para que viajen pegados durante el despegue, en vez de que el fuego quede fijo mientras el cuerpo se mueve. `'cube-3d'` (cubo isométrico con 6 caras `preserve-3d`) y `'prism-3d'` (octaedro flotante con 8 caras tipo `border-triangle`) son los dos loaders 3D más pesados en CSS del set — usan `perspective`/`transform-style: preserve-3d`, igual de livianos en JS que el resto (solo CSS, sin JS de animación). `'text-3d'` extruye el `text` recibido (sin límite de longitud) apilando 10 capas en `translateZ` que rotan 360° en Y a `3s` por vuelta; a propósito **no** usa `backface-visibility: hidden`, así que al cruzar 90°/180°/270° el texto se ve momentáneamente espejado — es el efecto elegido para esta variante, no un bug a corregir. `'text-3d-static'` usa la misma extrusión en capas pero sin rotación (ángulo fijo `rotateY(-22deg) rotateX(10deg)`, siempre legible); en su lugar, la capa frontal tiene un reflejo/shine que la recorre (`background-clip: text` con gradiente animado en `background-position`, mismo mecanismo que el shimmer de `'skeleton'` pero aplicado al glifo del texto en vez de a un bloque). Todas menos `'neon-scanner'`/`'text-3d'`/`'text-3d-static'` reutilizan el wrapper estándar de `Loading` (`text`/`phrases` animados debajo del loader, igual que `'bars'`/`'bounce'`/`'box'`); `'neon-scanner'` integra el texto dentro de su propio diseño (mayúsculas, estilo neón) en vez de usar el texto genérico de abajo, así que no muestra doble texto.

**Animación de salida (`active`):** `'text-3d'` y `'text-3d-static'` tienen una animación de salida con estilo cuando `active` pasa a `false` — en vez de desaparecer de golpe (porque el padre dejó de renderizar `Loading`), el loader hace fade + scale-down + un giro de 90° en Y (`loadingExit`, 0.5s) antes de ocultarse. El patrón es el mismo que `DrawPanel.isOpen`: `Loading` sigue montado internamente durante la animación (estado `render` propio) y recién retorna `null` cuando termina (`onAnimationEnd` → `onExited`, si se pasó). El resto de variantes (`'default'`, `'bars'`, `'rocket'`, `'cube-3d'`, etc.) todavía no tienen esta animación de salida — `active={false}` en ellas no hace nada visible, simplemente no se les aplica la clase `.exiting`.

---

### MarkdownContent

Renderiza una cadena markdown como HTML, con soporte GFM (tablas, listas de tareas, etc.) vía `react-markdown` + `remark-gfm`. Los bloques de código (` ``` `) y los encabezados (`#` a `######`) muestran, al pasar el mouse (o al enfocarlos con teclado), un botón con ícono de copiar en la esquina que copia respectivamente el código completo o el texto del título al portapapeles (con feedback visual de "copiado" por ~1.6s). El color de texto es `inherit` por default (hereda del contenedor donde se use), así que se puede soltar directamente dentro de cualquier componente (`Frame`, `DrawPanel`, `Callout`, burbujas de chat, etc.) sin quedar ilegible por un color fijo; usar `style`/`linkColor` para un color puntual.

Las imágenes usan la sintaxis estándar de markdown (`![alt](url)`) — `react-markdown` las soporta nativamente, sin ninguna prop extra; el CSS ya las limita a `max-width: 100%` con `border-radius: 6px`. Además, **una URL http(s) pegada sola en su propia línea** (sin texto alrededor ni la sintaxis `![alt](url)`) se detecta automáticamente y se muestra como imagen — útil para URLs de Google Images u otros servicios que no terminan en una extensión reconocible (`.png`/`.jpg`/etc.), donde exigir extensión dejaría afuera el caso más común. Si la URL autodetectada en realidad no es una imagen y falla la carga, cae a un link clickeable normal (`<a target="_blank">`) en vez de mostrar un ícono de imagen rota.

Para colorear texto puntual (markdown no tiene sintaxis nativa para esto) se soporta una convención propia del repo: `{color:X}texto{/color}`, donde `X` es cualquier color CSS válido (hex, `rgb()`, nombre). Internamente se reescribe a un link markdown con protocolo custom (`[texto](color:X)`) antes de pasarlo a `react-markdown`; como `react-markdown` sanea por default los `href` con protocolos no estándar (para prevenir XSS, ej. `javascript:`), se pasa un `urlTransform` propio que deja pasar `color:` intacto y delega el resto al saneo default. El renderer de `a` intercepta ese protocolo devolviendo un `<span style="color: X">` en vez de un `<a>` — por eso el contenido de bloques/inline code (` ``` ` o `` ` ``) queda exento tanto de este reemplazo como del de imágenes (un snippet que contenga ese texto literal no se toca). `MarkdownEditor` ya trae un botón de toolbar con selector de color que inserta esta sintaxis (ver [MarkdownEditor](#markdowneditor)).

Para marcar texto como copiable (con un botón de copiar al lado) se soporta `{copy}contenido{/copy}`, con dos formas según el contenido:
- **Inline** (una línea, sin salto de línea ni ` ``` `): se resuelve con el mismo truco de link markdown que `{color:X}` (protocolo `copy:`), renderizando un `<span>` con el texto seguido de un botón de copiar.
- **Bloque** (contiene saltos de línea y/o ` ``` `fences` ``` `, ej. una sección completa con headings + código + texto): se resuelve con un plugin remark propio (`remarkCopyBlocks`, en `copyBlocks.js`) que agrupa los nodos del AST entre marcadores en un `<div>` contenedor con un botón de copiar flotante — el markdown interno se sigue renderizando normal (headings, code fences, listas, etc.), y el botón copia el **markdown fuente** tal cual se escribió (no el HTML renderizado).

Para insertar un ícono de react-icons inline se soporta `{icon:Nombre}` o `{icon:Nombre:color}` (ej. `{icon:SiReact:#06b6d4}`, el color es cualquier color CSS). Se resuelve con el mismo truco de link markdown que `{color:X}` (protocolo `icon:`, color codificado con `encodeURIComponent`) y se renderiza con [DynamicIcon](#dynamicicon), que hereda el tamaño y color del texto si no se indica color. Los emojis son texto Unicode normal y funcionan sin sintaxis especial; el contenido de bloques/inline code queda exento. Un nombre que no existe no renderiza nada.

**Import:**
```jsx
import { MarkdownContent } from '../MarkdownContent/index'; // named export (también default export)
```

**Uso básico:**
```jsx
<MarkdownContent>{'# Heading\n\nThis is a **bold** paragraph.'}</MarkdownContent>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| children | string | — | Contenido markdown a renderizar. |
| className | string | `''` | Clase(s) CSS adicionales. |
| style | object | — | Estilos inline adicionales. |
| components | object | — | Mapa de renderers personalizados de `react-markdown`. Un renderer propio para `code`/`pre`/`h1`-`h6` reemplaza por completo el renderer con botón de copiar de ese tag. |
| linkColor | string | — | Color de los enlaces (`--markdown-link`). |
| openLinksInNewTab | boolean | `true` | Los enlaces externos (no `#anclas`, y que no traigan `target` propio) abren en una pestaña nueva (`target="_blank"` + `rel="noopener noreferrer"`). Pasar `false` para que abran en la misma pestaña. |
| copyCodeLabel | string | `'Copiar código'` | Tooltip/aria-label del botón de copiar sobre bloques de código. |
| copiedCodeLabel | string | `'Código copiado'` | Tooltip/aria-label del botón tras copiar un bloque de código. |
| copyTitleLabel | string | `'Copiar título'` | Tooltip/aria-label del botón de copiar sobre encabezados (`h1`-`h6`). |
| copiedTitleLabel | string | `'Título copiado'` | Tooltip/aria-label del botón tras copiar un encabezado. |
| copyTextLabel | string | `'Copiar'` | Tooltip/aria-label del botón de copiar sobre texto marcado con `{copy}...{/copy}` (inline o bloque). |
| copiedTextLabel | string | `'Copiado'` | Tooltip/aria-label del botón tras copiar ese texto. |
| images | object | — | Mapa `id -> url/base64` para resolver tokens `[imagen:id]` (los inserta `MarkdownEditor` al pegar una captura del portapapeles). |
| imageDefaultWidth | number \| false | `240` | Ancho inicial compacto (en px) para imágenes sin ancho explícito (`![alt](url)`), evitando que capturas o fotos grandes ocupen todo el ancho o rompan tablas. Pasar `false` para usar el tamaño natural acotado a `100%`. Si la imagen incluye `"w=NNN"` en su `title` Markdown (`![alt](url "w=360")`), se respeta ese ancho. |
| imageMinWidth / imageMaxWidth | number / number | `96` / `960` | Límites mínimo y máximo (en px) al redimensionar imágenes o al leer `"w=NNN"`. |
| resizableImages | boolean | `true` | Habilita ampliar/contraer la imagen con clic (o con el botón flotante en hover) y redimensionarla arrastrando su esquina inferior derecha (doble clic en el tirador restablece el tamaño inicial). |
| expandImageLabel / shrinkImageLabel / resizeImageLabel | string | `'Ampliar imagen'` / `'Volver al tamaño compacto'` / `'Arrastra para cambiar el tamaño (doble clic para restablecer)'` | Tooltips/etiquetas accesibles de los controles de tamaño de imagen. |
| smartCopy / resolveImageBlob | boolean / `(src, ref) => Promise<Blob \| string>` | `true` / — | Al copiar bloques `{copy}...{/copy}` que contienen imágenes, usa `copyMarkdownSmart` (`ClipboardItem` multi-formato con degradación segura a texto si falla la descarga o CORS). |

**Ejemplos:**
```jsx
<MarkdownContent>{'| Col 1 | Col 2 |\n| --- | --- |\n| A | B |'}</MarkdownContent>
```
```jsx
<MarkdownContent>{'```js\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n```'}</MarkdownContent>
```
```jsx
<MarkdownContent copyCodeLabel="Copy code" copiedCodeLabel="Copied!" copyTitleLabel="Copy title" copiedTitleLabel="Copied!">
  {'# My Title\n\n```js\nconsole.log("hi");\n```'}
</MarkdownContent>
```
```jsx
<MarkdownContent>{'![Logo](https://ejemplo.com/logo.png)'}</MarkdownContent>
```
```jsx
{/* URL sola, pegada directamente sin escribir ![alt](url) — se autodetecta como imagen */}
<MarkdownContent>{'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFvLKiCCYeL-dqH4i8rEAHVcLw9aMIxp3qFmMk-CMDjg&s=10'}</MarkdownContent>
```
```jsx
<MarkdownContent>
  {'Este texto tiene {color:#ef4444}una palabra en rojo{/color} en el medio.'}
</MarkdownContent>
```
```jsx
{/* {copy} inline: un valor puntual (email, ID, IP) */}
<MarkdownContent>
  {'El correo de soporte es {copy}soporte@ejemplo.com{/copy}.'}
</MarkdownContent>
```
```jsx
{/* {copy} como bloque: envuelve headings + código + texto, un solo botón copia todo el markdown fuente */}
<MarkdownContent>
  {'{copy}# Guía\n\n## Paso 1\n\n```js\nconst x = 1;\n```\n{/copy}\n\nEsto queda afuera del bloque.'}
</MarkdownContent>
```

**Notas sobre imágenes pegadas (URL sola en su línea):** el criterio es deliberadamente amplio (cualquier línea que sea únicamente una URL `http(s)://`, sin exigir extensión de archivo) porque las URLs de imagen de Google Images y otros servicios casi nunca terminan en `.png`/`.jpg`. Esto significa que una URL que el usuario pegó pensando en un link normal (no una imagen) también se intentará mostrar como `<img>`; si la carga falla, el fallback a `<a target="_blank">` cubre ese caso sin dejar un ícono de imagen rota. El bloque de código (` ``` ` o `` ` ``) también queda exento de esta detección.

**Notas sobre `{color:X}`:** el patrón solo soporta texto plano simple adentro (no anida otro `{color:}` dentro del mismo bloque); `X` acepta cualquier valor CSS de color (`#ef4444`, `rgb(239, 68, 68)`, `red`). Como se implementa reescribiendo a un link `[texto](color:X)`, un markdown que por casualidad contenga un link real cuya URL empiece literalmente con `color:` (muy improbable) se renderizaría como texto coloreado en vez de como link.

---

### MarkdownEditor

Editor de texto markdown con barra de herramientas (negrita, cursiva, título, encabezados, listas, cita, código, enlace, imagen, tabla, texto copiable, color de texto, emoji o ícono), atajos de teclado, modos Editor/Dividido/Vista previa y altura ajustable con arrastre. El botón de título inserta un encabezado `# ` y el de código un bloque ` ``` `; ambos, al previsualizarse (con `MarkdownContent`), muestran un botón de copiar rápido (ver [MarkdownContent](#markdowncontent)).

El botón de texto copiable (ícono `Copy`) envuelve la selección actual en `{copy}...{/copy}` — en la vista previa aparece con su propio botón de copiar al lado, sin afectar los copiables de título/código (ver la sintaxis en [MarkdownContent](#markdowncontent)).

El botón de imagen (ícono de imagen) inserta `![descripción](url-de-la-imagen)` alrededor de la selección (o del texto placeholder si no hay selección) — mismo mecanismo que el botón de enlace. El botón de color (ícono de paleta) abre un popover con el panel de [ColorPicker](#colorpicker) (saturación/matiz + HEX/RGB/HSL); mientras se arrastra el selector solo cambia el color de preview del ícono de la paleta, y recién al tocar el botón "Aplicar" del popover se envuelve el texto seleccionado (o el texto placeholder) en `{color:HEX}...{/color}` y se cierra el popover — así evita insertar texto en cada frame del arrastre. Ver la sintaxis `{color:X}...{/color}` en [MarkdownContent](#markdowncontent).

**Import:**
```jsx
import { MarkdownEditor } from '../MarkdownEditor/index'; // named export (también default export)
```

**Uso básico:**
```jsx
const [value, setValue] = useState('# Hello world');

<MarkdownEditor
  value={value}
  onChange={(e) => setValue(e.target.value)}
  placeholder="Write your markdown here..."
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| value | string | `''` | Contenido markdown controlado. |
| onChange | function | — | Se llama con un evento simulado `{ target: { value } }`. |
| placeholder | string | `''` | Placeholder del textarea. |
| defaultHeight | number | `320` | Alto inicial (px) del área de contenido; ajustable arrastrando el handle inferior (entre 180 y 1200px). |
| defaultViewMode | `'write'` \| `'split'` \| `'preview'` | `'write'` | Modo de vista inicial del editor. |
| defaultSplitRatio | number | `0.5` | Proporción inicial del panel del editor respecto al total en vista dividida (`0.15`–`0.85`); doble click en el divisor `Resizable` restablece esta proporción. |
| splitMinWidth | number | `180` | Ancho mínimo (px) de cada panel (editor y vista previa) en vista dividida. |
| splitResizableProps | object | — | Props passthrough reenviadas al `Resizable` horizontal de la vista dividida (`handleSize`, `lineColor`, `lineActiveColor`, `gripBgColor`, `onSizeChange`, `onResizeEnd`, etc.). |
| locale | `'es' \| 'en'` | `'es'` | Idioma base para las etiquetas de la toolbar/pestañas (sobrescribible en cualquier idioma con `labels`) y para el selector de emojis e íconos que abre el botón de la toolbar. Al elegir, inserta el emoji tal cual o un ícono como `{icon:Nombre:color}` en la posición del cursor (lo renderiza [MarkdownContent](#markdowncontent)). |
| labels | object | `{}` | Textos personalizables: `emojiTooltip` (tooltip del botón de emoji), `editorTab`, `splitTab`, `previewTab`, tooltips de cada botón (incluye `titleTooltip`, `imageTooltip`, `colorTooltip`, `copyableTooltip`), textos por defecto al insertar formato (incluye `imageAltDefaultText`, `imageUrlPlaceholder`, `colorDefaultText`, `copyableDefaultText`), `applyColorLabel` (texto del botón "Aplicar" del popover de color), encabezados de la tabla de ejemplo. |
| activeColor | string | — | Color de acento del modo/pestaña activa (`--markdown-editor-active`). |
| scrollbarColor | string | — | Color del thumb del scrollbar del textarea (mismo estilo delgado que usa `Selector`). |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real en el textarea del editor (modos `write` y `split`); pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| smartCopy / resolveImageBlob | boolean / `(src, ref) => Promise<Blob \| string>` | `true` / — | Intercepta `Ctrl+C` cuando la selección incluye imágenes (`![alt](url)`, `<img>` o `[imagen:id]`) para copiar en formato híbrido (`text/plain` + `text/html` + `image/png`) con fallback seguro ante CORS/errores; al pegar contenido híbrido (`Ctrl+V`), preserva el Markdown y resuelve/sube binarios evitando rutas rotas. |

**Ejemplos:**
```jsx
<MarkdownEditor
  value={value}
  onChange={(e) => setValue(e.target.value)}
  defaultHeight={260}
  placeholder="Type something..."
/>
```
```jsx
<MarkdownEditor
  value={value}
  onChange={(e) => setValue(e.target.value)}
  labels={{ editorTab: 'Editar', splitTab: 'Dividido', previewTab: 'Vista previa' }}
/>
```

**Notas:** Es un componente controlado (`value`/`onChange` obligatorios); el modo de vista es estado interno. Soporta atajos `Ctrl+B`, `Ctrl+I`, `Ctrl+K` y continuación automática de listas al presionar Enter. Usa `MarkdownContent` para la vista previa. El popover de color reutiliza directamente `ColorPickerPanel` (la pieza interna de [ColorPicker](#colorpicker), sin su botón trigger propio) dentro de un `Popper`/`ClickAwayListener` propio anclado al botón de paleta de la toolbar.

---

### MediaViewer

Renderiza un archivo (imagen, video, audio, PDF o cualquier otro tipo) a partir de una `url`. El tipo de media se infiere automáticamente del `mimeType`/`type` o, si no se pasa, de la extensión del `name`/`url`; también se puede forzar explícitamente. Si no hay `type`/`mimeType` ni extensión reconocible (ej. una url de API del tipo `/api/files/42/raw`, o un CDN como `picsum.photos` que no incluye extensión), el componente prueba la `url` en cascada contra un `<img>`/`<video>`/`<audio>` real fuera del DOM visible (ver `autoDetectType` para desactivar esto) — a diferencia de `fetch()`, cargar estas etiquetas para mostrarse no está sujeto a CORS, así que funciona incluso contra CDNs que no mandan `Access-Control-Allow-Origin`. Si ni así se puede determinar el tipo, cae en una tarjeta genérica con ícono cuadrado de color según el tipo de archivo (PDF, Word, Excel, Zip, Markdown, código, etc.) + nombre + tamaño + botón de descarga — ese mapeo extensión → ícono/color vive en [common/icons/fileType.js](#común-iconsfiletypejs) y es compartido con [FileListItem](#filelistitem). Totalmente responsive: imagen/video/iframe de PDF se ajustan al ancho del contenedor padre, con tamaños reducidos en viewports angostos (`max-width: 480px`). Para imagen/video/audio se puede agregar opcionalmente un botón de acción genérico de ancho completo debajo del marco (ver `actionLabel`/`actionIcon`/`onAction`) — no viene activado por default, y no está atado a "descargar": el consumidor decide el texto, el ícono y qué hace al clickearlo (ej. abrir un panel de detalle externo, como el header con flecha de un visor de archivos).

Cuando el tipo resuelve a video y `controls` es `true` (default), el `<video>` no usa los controles nativos del browser: renderiza un reproductor custom (`components/VideoPlayer`) con la paleta de la librería — play/pause central y en la barra inferior, seek bar con preview de tiempo al hover y buscador de tiempo por texto (`mm:ss` o segundos), control de volumen, velocidad de reproducción (0.5x–2x), fullscreen y Picture-in-Picture (si el browser lo soporta), overlay de buffering (usando el componente `Loading`) y overlay de error con reintento. La barra espaciadora pausa/reanuda mientras el mouse está sobre el player o en fullscreen (vía el componente `KeyboardShortcut`, sin capturar la tecla globalmente en el resto de la página). Pasar `controls={false}` devuelve el `<video>` nativo del browser sin ningún control (útil para videos de fondo/autoplay silencioso).

Cuando el tipo resuelve a hoja de cálculo (`.xlsx`, `.xls`, `.csv`, o `mimeType` de Excel/CSV) y `controls` es `true` (default), renderiza un visor (`components/XlsxViewer`), **de solo lectura por defecto** y editable con `xlsxEditable`: grilla estilo Excel con letras de columna y números de fila, pestañas por hoja en la barra inferior, valores ya formateados (fechas, moneda, porcentajes; las fórmulas muestran su resultado) y descarga del archivo original. Las filas están **virtualizadas** (solo se montan las visibles), así que soporta hojas con decenas de miles de filas. Se puede seleccionar una celda, un rango (arrastrar o shift+click), una fila completa (click en el número), una columna completa (click en la letra) o toda la hoja (esquina o Ctrl+A) y **copiarla** con el botón "Copiar" o Ctrl/Cmd+C; el texto copiado es tabulado, así que pegarlo en Excel o Google Sheets reconstruye las celdas. Navegación con flechas / PageUp / PageDown (sin selección previa, las flechas simplemente mueven el contenido). Cuando hay contenido fuera de vista aparecen **botones de flecha** (arriba / abajo / izquierda / derecha) que mueven la grilla al hacer click, y mantenerlos apretados repite el movimiento; las pestañas de hojas tienen sus propias flechas ◄ ► y la pestaña activa siempre queda visible. **Click derecho** sobre la selección (o sobre una celda, número de fila o letra de columna, que pasan a ser la selección si caían fuera) abre un menú con: copiar, copiar con encabezados (antepone la fila 1), copiar como CSV, copiar como JSON (array de objetos con la fila 1 como claves) y seleccionar fila / columna / todo. «Cortar» solo aparece con `xlsxEditable` (en solo lectura no hay nada que quitar). Requiere instalar el peer opcional `xlsx` (ver Notas).

Cuando el tipo resuelve a Markdown (`.md`/`.markdown`, o `mimeType` `text/markdown`) y `controls` es `true` (default), el componente descarga el texto de la `url` y lo renderiza con [MarkdownContent](#markdowncontent) (`components/MarkdownViewer`), así que soporta todo lo que ese componente (tablas y listas GFM, bloques de código con botón de copiar, mermaid, íconos, etc.). Con `controls={false}` cae en la tarjeta genérica de archivo. Como hace un `fetch` real, necesita que el servidor de la `url` permita CORS.

**Import:**
```jsx
import MediaViewer from 'anteriority-ui/screens/components/MediaViewer'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<MediaViewer url="https://ejemplo.com/foto.png" />
<MediaViewer url="https://ejemplo.com/video.mp4" />
<MediaViewer url="https://ejemplo.com/audio.mp3" name="nota-de-voz.mp3" />
<MediaViewer url="https://ejemplo.com/contrato.docx" name="contrato.docx" size={512000} />
<MediaViewer url="https://ejemplo.com/README.md" name="README.md" />
<MediaViewer url="https://ejemplo.com/ventas.xlsx" name="ventas.xlsx" />

// El usuario carga el archivo: arrastrar, pegar (Ctrl+V) o click
<MediaViewer droppable accept=".xlsx,.xls,.csv" onFileSelect={(file) => console.log(file)} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| url / src | string | — | URL del archivo a mostrar. Si no se pasa ninguna de las dos, el componente no renderiza nada. `src` es alias de `url`. |
| type / mimeType | string | — | Fuerza el tipo de media en vez de inferirlo. Acepta un mimeType real (`'image/png'`, `'application/pdf'`, etc.) o directamente uno de los valores de `MediaViewer.KIND` (`'image'`, `'video'`, `'audio'`, `'pdf'`, `'docx'`, `'markdown'`, `'file'`). |
| name | string | — | Nombre de archivo a mostrar (y a usar para inferir el tipo por extensión si no hay `mimeType`). Si no se pasa, se intenta extraer del final de la `url`. |
| size | number | — | Tamaño en bytes, mostrado formateado (`KB`/`MB`/`GB`) en la tarjeta genérica de archivo. |
| alt | string | nombre del archivo | Texto alternativo para imagen/video. |
| poster | string | — | Poster del `<video>` (atributo nativo, también usado por el reproductor custom). |
| controls | bool | `true` | Si es video, `true` usa el reproductor custom (`VideoPlayer`); `false` devuelve el `<video>` nativo del browser sin controles. Para audio sigue siendo el atributo `controls` nativo. |
| autoPlay | bool | `false` | Autoplay nativo de `<video>`/`<audio>`. |
| loop | bool | `false` | Loop nativo de `<video>`/`<audio>`. |
| muted | bool | `false` | Mute nativo de `<video>`/`<audio>`. |
| zoomable | bool | `true` | Si es imagen, permite hacer click para ampliarla manteniendo estable el ancho y alto del contenedor. El desplazamiento ampliado usa el `ScrollBar` de la librería. Volver a hacer click restaura la vista. |
| imageZoomScale | number | — | Escala usada al ampliar (`2` = 200% del ancho del viewport). Sin valor, conserva el comportamiento previo y usa el tamaño natural de la imagen. |
| imageZoomed | boolean | — | Estado controlado del zoom. Debe actualizarse desde `onImageZoomChange`; si no se pasa, el componente mantiene su estado interno. |
| defaultImageZoomed | boolean | `false` | Estado inicial del zoom no controlado. |
| onImageZoomChange | function(boolean) | — | Se ejecuta al solicitar acercar o alejar la imagen. |
| imageMaxHeight | number \| string | `480px` (`280px` en móvil) | Alto máximo configurable del viewport de imagen. El marco conserva este límite al cambiar el zoom. |
| actionLabel | string | — | Texto de un botón genérico de ancho completo debajo del marco (imagen/video/audio). No tiene acción propia — es puramente de presentación; qué hace se define con `onAction`. Solo se renderiza si `onAction` está definido. |
| actionIcon | component | `Download` (lucide-react) | Ícono (componente, no elemento) que se muestra junto a `actionLabel` en el botón. Pasar `null` para que el botón se vea sin ícono. |
| onAction | function | — | Callback del botón genérico. Si no se pasa, el botón no se renderiza (no es exclusivo de "descargar" — se usa para cualquier acción, ej. abrir un visor externo, compartir, etc., según lo que pase el consumidor). |
| autoDetectType | bool | `true` | Si no se pudo inferir el tipo por `type`/`mimeType`/extensión, prueba la `url` contra un `<img>`/`<video>`/`<audio>` real (sin tocar el DOM visible) para determinar el tipo. Poner en `false` para evitar ese intento (ej. si ya se sabe que la URL no es un media reconocible, o para no generar carga innecesaria en listas largas). No se dispara si se pasó `type`/`mimeType` explícito. |
| downloadable | bool | `true` | Muestra el botón de descarga en la tarjeta genérica de archivo (no aplica a imagen/video/audio/PDF). |
| downloadLabel | string | `'Descargar'` | `aria-label`/`title` del botón de descarga. |
| openLabel | string | `'Abrir'` | Texto del link "abrir en pestaña nueva" que acompaña al visor de PDF. |
| bgColor | string | `'#f8fafc'` | Color de fondo del contenedor. |
| borderColor | string | `'#e2e8f0'` | Color de borde del contenedor. |
| textColor | string | `'#334155'` | Color de texto (nombre de archivo, metadata, nombre de audio). |
| accentColor | string | `'#2563eb'` | Color del botón de descarga y del link "Abrir" del PDF. |
| videoBgColor | string | `'#0d0f14'` | Color de fondo del reproductor de video custom (detrás del `<video>`, visible en los bordes si el aspect ratio no llena el contenedor). |
| videoAccentColor | string | `'#7c9cff'` | Color de acento del reproductor de video custom: seek bar, slider de volumen y opción de velocidad activa. |
| videoControlsColor | string | `'#f1f3f6'` | Color de los íconos/texto de los controles del reproductor de video custom (play, volumen, fullscreen, PiP, velocidad, buscador de tiempo) y del overlay de buffering. |
| videoPip | bool | `true` | Muestra el botón de Picture-in-Picture en el reproductor de video custom (solo si el browser lo soporta). |
| videoErrorLabel | string | `'No se pudo cargar el video'` | Texto del overlay de error del reproductor de video custom. |
| videoRetryLabel | string | `'Reintentar'` | Texto del botón de reintento en el overlay de error del reproductor de video custom. |
| videoLoadingVariant | string | `'bars'` | `variant` pasado al componente `Loading` del overlay de buffering del reproductor de video custom (`'default'`, `'bars'`, `'bounce'`, `'box'`). |
| videoLoadingSize | string | `'medium'` | `size` pasado al componente `Loading` del overlay de buffering del reproductor de video custom. |
| loadingProps | object | `{}` | Props adicionales para los `Loading` internos de PDF, DOCX, Markdown, planillas y video (`text`, `phrases`, `variant`, `size`, `color`, `className`, etc.); se aplican al final. |
| videoLoadingProps | object | `{}` | Overrides exclusivos del `Loading` de buffering de video. Se combinan después de `loadingProps`, por lo que prevalecen sobre las opciones compartidas y sobre `videoLoadingVariant`/`videoLoadingSize`. |
| senderName | string | — | Solo audio: nombre de quién envió el audio. Si se pasa (o `senderAvatar`), la insignia con ícono de música del reproductor se reemplaza por el componente [Avatar](#avatar) (iniciales con color generado a partir del nombre). Sin ninguno de los dos queda el ícono de música. |
| senderAvatar | string | — | Solo audio: URL de la foto del remitente, mostrada en el `Avatar` (si no carga, cae a las iniciales de `senderName`). |
| avatarBgColor | string | color generado del nombre | Solo audio: color de fondo del `Avatar` del remitente (por default se genera a partir de `senderName`; con foto es transparente). |
| avatarTextColor | string | `'#ffffff'` | Solo audio: color de las iniciales del `Avatar` del remitente. |
| markdownAccentColor | string | `'#2563eb'` | Color de acento del visor de Markdown: spinner de carga y color de los links del documento. |
| markdownTextColor | string | `'#334155'` | Color de texto del visor de Markdown (el contenido lo hereda) y del mensaje de error. |
| markdownBgColor | string | `'#ffffff'` | Color de fondo del área del visor de Markdown. |
| markdownErrorLabel | string | `'No se pudo cargar el documento Markdown'` | Texto del estado de error del visor de Markdown (el botón de abrir usa `openLabel`). |
| droppable | bool | `false` | Modo "cargar archivo": sin `url` muestra una zona para **arrastrar** un archivo, **pegarlo** (Ctrl/Cmd+V) o **elegirlo** con click, y lo renderiza con el visor que corresponda a su tipo (imagen, video, audio, PDF, DOCX, planilla, Markdown u otro). Con archivo cargado aparece su nombre con un botón "Quitar archivo", y arrastrar otro encima lo reemplaza. Si se pasa `url`/`src`, se muestra ese archivo hasta que el usuario cargue uno propio. El pegado escucha a nivel ventana y se ignora dentro de inputs/textarea/contenteditable; si hay varios `MediaViewer droppable` montados, todos reaccionan al pegar (usar `pasteEnabled={false}` en los que no deban). |
| accept | string | — | Solo con `droppable`: filtro de archivos admitidos con la sintaxis del `<input accept>` (`'.xlsx,.xls,.csv'`, `'image/*'`, `'application/pdf'`). Se aplica al elegir, arrastrar y pegar. |
| onFileSelect | function | — | Solo con `droppable`: callback `(file: File)` al cargar un archivo (para subirlo, guardarlo, etc.). |
| onFileReject | function | — | Solo con `droppable`: callback `(file: File)` cuando el archivo no cumple `accept`. |
| onClear | function | — | Solo con `droppable`: callback al tocar "Quitar archivo". |
| pasteEnabled | bool | `true` | Solo con `droppable`: permite cargar el archivo con Ctrl/Cmd+V. |
| dropLabel / dropActiveLabel / clearLabel | string | `'Arrastrá un archivo, pegalo (Ctrl+V) o hacé click para elegirlo'` / `'Soltá el archivo para verlo'` / `'Quitar archivo'` | Textos de la zona de carga, del estado "arrastrando" y del botón para quitar el archivo. |
| dropBgColor / dropBorderColor / dropTextColor / dropAccentColor | string | `'#f8fafc'` / `'#cbd5e1'` / `'#475569'` / `'#2563eb'` | Colores de la zona de carga (fondo, borde punteado, texto y acento al pasar el mouse o arrastrar). |
| xlsxAccentColor | string | `'#2563eb'` | Color de acento del visor de hojas de cálculo: selección, encabezados activos, pestaña activa y spinner de carga. |
| xlsxTextColor | string | `'#334155'` | Color de texto del visor de hojas de cálculo. |
| xlsxBgColor | string | `'#ffffff'` | Color de fondo de la grilla. |
| xlsxHeaderBgColor | string | `'#f1f5f9'` | Color de fondo de los encabezados (letras de columna, números de fila) y de la barra inferior. |
| xlsxBorderColor | string | `'#e2e8f0'` | Color de las líneas de la grilla. |
| xlsxErrorLabel | string | `'No se pudo cargar la hoja de cálculo'` | Texto del estado de error del visor de hojas de cálculo (el botón de abrir usa `openLabel`). |
| xlsxCopyLabel / xlsxCopiedLabel | string | `'Copiar'` / `'Copiado'` | Textos del botón de copiar la selección y de su confirmación. |
| xlsxNew | bool | `false` | **Crea una planilla en blanco** (sin `url`): un libro nuevo con una hoja vacía, ya editable (implica `xlsxEditable`). Se llena con las mismas herramientas de edición (texto, números, fechas, fórmulas), se le pueden agregar hojas (botón «+» de la barra) y filas (menú contextual) y se guarda con «Guardar». Nombre del archivo guardado: `name` (default `planilla.xlsx`). |
| xlsxNewRows / xlsxNewCols | number | `100` / `20` | Tamaño inicial de cada hoja nueva (filas × columnas). Se pueden agregar más filas de a 100 desde el menú contextual. |
| xlsxData | array | — | **Arma la planilla desde JSON** (sin `url`): un array de objetos, una fila por registro. Implica planilla editable con `xlsxEditable`. Pasar una referencia estable (estado o `useMemo`): si cambia, la planilla se vuelve a armar y se pierden las ediciones. Ver «Planilla desde JSON». |
| xlsxSchema | object | — | JSON Schema de `xlsxData` (`{ type: 'array', items: { properties } }`, `{ type: 'object', properties }` o `{ properties }`). Define las columnas (en el orden de `properties`, o de `'ui:order'`), sus títulos (`title`) y las validaciones. Sin esquema, las columnas salen de las claves de los datos. |
| xlsxSheetName | string | `'Datos'` | Nombre de la hoja generada desde JSON. |
| creatable | bool | `false` | Solo con `droppable`: agrega a la zona de carga un botón «Crear planilla en blanco» (equivale a `xlsxNew`). Textos: `createLabel` (default `'Crear planilla en blanco'`) y `newBarLabel` (default `'Planilla nueva'`, el título sobre la planilla creada). |
| xlsxStatsLabels | object | ver descripción | Textos de la calculadora flotante. Claves: `title`, `sum`, `avg`, `count`, `min`, `max`, `empty`, `copy`, `insert`, `destination`, `below`, `right`, `single`, `pin`, `close`, `button`, `inserted` (defaults en español: «Calculadora», «Suma», «Promedio», «Cuenta», «Mínimo», «Máximo»…). Se mezcla con los defaults. |
| xlsxEditable | bool | `false` | Habilita la **edición** del visor de hojas de cálculo (ver «Edición» en Notas): editar celdas, calendario en celdas de fecha, fórmulas, pegar, borrar, cortar, deshacer/rehacer y guardar. |
| onXlsxChange | function | — | Solo con `xlsxEditable`: se llama en cada edición con `{ sheet, edits: [{ row, col, value, formula }] }` (`row`/`col` base 0). |
| onXlsxSave | function | — | Solo con `xlsxEditable`: callback `({ blob, fileName, workbook })` del botón «Guardar» (para subir el archivo editado). Si no se pasa, «Guardar» descarga el archivo editado (xlsx; `.xls`/`.csv` conservan su formato). |
| xlsxSaveLabel | string | `'Guardar'` | Texto del botón de guardar. |
| xlsxValidations | array | — | Solo con `xlsxEditable`. Reglas de validación de datos iniciales: `[{ sheet?, range, type, pattern?, message? }]`. `range` en notación A1: `'E:E'` (columna completa), `'E2:E50'`, `'B2'`, `'3:3'` (fila completa). `type`: `'letters'` (solo letras), `'alphanumeric'` (letras y números), `'number'`, `'integer'`, `'date'`, `'custom'` (con `pattern`, una expresión regular) o `'any'`. `sheet` limita la regla a esa hoja (sin él, a todas). `message` reemplaza el texto del aviso de error; sin él se muestra un mensaje por defecto según el tipo (ej. «Solo se permiten letras»). Un valor que no cumple **no se guarda** (al tipear, pegar o insertar); vaciar la celda siempre se permite, y las fórmulas `=...` se aceptan en `number`/`integer`/`date`. |
| xlsxValidationLabels | object | ver descripción | Textos del panel «Validar datos…» y del aviso de error. Claves: `title`, `range`, `type`, `pattern`, `patternPlaceholder`, `message`, `apply`, `clear`, `cancel`, `invalid`, `messages` (mensaje de error por defecto de cada tipo, `{ letters, alphanumeric, number, integer, date, custom }`) y `types` (`{ any, letters, alphanumeric, number, integer, date, custom }`). Se mezcla con los defaults. |
| xlsxErrorColor | string | `'#dc2626'` | Color del aviso flotante de dato no válido. |
| xlsxMenuLabels | object | ver descripción | Textos del menú contextual (click derecho). Claves: `copy`, `cut`, `edit`, `validate`, `editDate`, `pickDate`, `insertToday`, `insertNow`, `clear`, `autosum`, `copyWithHeaders`, `copyCsv`, `copyJson`, `selectRow`, `selectColumn`, `selectAll` (defaults: «Copiar», «Copiar con encabezados», «Copiar como CSV», «Copiar como JSON», «Seleccionar fila», «Seleccionar columna», «Seleccionar todo»). Se mezcla con los defaults, así que se puede pasar solo la clave a cambiar. |
| xlsxEmptyLabel | string | `'Hoja vacía'` | Texto cuando la hoja activa no tiene datos. |
| onError | function | — | Callback del evento `onError` nativo de `<img>`/`<video>`/`<audio>` (ej. para mostrar un fallback si la URL no carga). |
| className | string | `''` | Clase adicional para el contenedor. |
| style | object | — | Estilos inline adicionales para el contenedor. |

**Ejemplos:**
```jsx
// Tipo forzado explícitamente (útil si la url no tiene extensión, ej. un endpoint de descarga)
<MediaViewer url="/api/files/42/raw" type="image" name="foto-perfil" />

// Imagen sin zoom al hacer click
<MediaViewer url="/api/files/10/raw" name="banner.png" zoomable={false} />

// Imagen con botón de acción debajo del marco (acción genérica, definida por el consumidor)
import { Download } from 'lucide-react';

<MediaViewer
  url="/api/files/55/raw"
  name="F1-Logo-black.jpeg"
  actionLabel="Descargar"
  actionIcon={Download}
  onAction={() => downloadFile(fileId)}
/>

// Video con el reproductor custom repaletizado al branding del consumidor
<MediaViewer
  url="/api/files/77/raw"
  name="presentacion.mp4"
  poster="/api/files/77/poster"
  videoBgColor="#1a0f2e"
  videoAccentColor="#a855f7"
  videoControlsColor="#f3e8ff"
/>

// Video sin PiP y con controles nativos del browser en vez del reproductor custom
<MediaViewer url="/api/files/78/raw" name="clip.mp4" videoPip={false} />
<MediaViewer url="/api/files/79/raw" name="fondo.mp4" controls={false} autoPlay loop muted />

// Tarjeta de archivo genérico con colores personalizados
<MediaViewer
  url="/api/files/99/raw"
  name="contrato.docx"
  size={512000}
  bgColor="#f5f3ff"
  borderColor="#ddd6fe"
  accentColor="#7c3aed"
/>
```

**Notas:** No sube ni persiste nada — es puramente presentacional, recibe una URL ya resuelta. Una `url` que sea una data-URL (`data:audio/webm;base64,...`) se tipa por su propio mimeType (no por extensión) y no se usa como nombre de archivo. El PDF se muestra embebido en un `<iframe>` (sujeto a las políticas de same-origin/CSP del sitio que lo sirve) con un link "Abrir" como fallback — la story `PdfLocal` usa un PDF de prueba real servido desde `fixtures/MediaViewer/documento-de-prueba.pdf` (ver `.storybook/main.js`, `staticDirs: ["../fixtures"]`). `MediaViewer.KIND` expone las constantes de tipo (`MediaViewer.KIND.IMAGE`, etc.) para quien quiera forzar `type` sin hardcodear el string. El ícono cuadrado de la tarjeta genérica de archivo no tiene prop de color propia (su color viene del tipo de archivo detectado); usar `bgColor`/`borderColor`/`textColor`/`accentColor` para el resto del contenedor. El request de detección por `HEAD`/`GET` (ver `detectTypeByHead`) necesita que la `url` sea alcanzable por `fetch` desde el navegador con CORS permitido — si el servidor bloquea el origen, el intento falla silenciosamente y el componente se queda con el fallback por extensión/tarjeta genérica, sin romper el render.

**Calculadora flotante:** el botón de la calculadora de la barra inferior abre un panel con **suma, promedio, cuenta, mínimo y máximo** de los números seleccionados (las fechas no cuentan). El panel:
- se ubica solo **al lado de la selección** (a la derecha si entra, si no a la izquierda, debajo o arriba) y la sigue al cambiarla, al scrollear y al redimensionar la ventana, sin salirse de la pantalla;
- se **arrastra** por el encabezado (queda donde lo dejes) y la chincheta lo vuelve a anclar a la selección;
- se **redimensiona** desde la esquina inferior derecha;
- cada valor se **copia** al hacerle click;
- con `xlsxEditable` (y `fast-formula-parser`), el botón ↳ de cada fila **inserta el resultado en la hoja como fórmula** (`=SUM(...)`, `=AVERAGE(...)`, `=COUNT(...)`, `=MIN(...)`, `=MAX(...)`), según el destino elegido: debajo de cada columna, a la derecha de cada fila, o en una sola celda debajo de la selección con todo el rango. La fórmula queda viva (se recalcula al editar los datos) y se puede deshacer con Ctrl+Z.

**Planilla desde JSON (`xlsxData` + `xlsxSchema`):**
```jsx
const schema = {
  type: 'array',
  items: {
    type: 'object',
    required: ['id', 'titulo'],
    properties: {
      id:      { type: 'integer', title: 'ID', minimum: 1 },
      titulo:  { type: 'string', title: 'Título', minLength: 3, maxLength: 60 },
      estado:  { type: 'string', title: 'Estado', enum: ['todo', 'progress', 'done'] },
      horas:   { type: 'number', title: 'Horas', minimum: 0, maximum: 200 },
      vence:   { type: 'string', format: 'date', title: 'Vence' },
      contacto:{ type: 'string', format: 'email', title: 'Contacto' },
      urgente: { type: 'boolean', title: 'Urgente' },
    },
  },
};

<MediaViewer
  xlsxData={tareas}          // [{ id: 1, titulo: 'Diseñar login', estado: 'todo', vence: '2026-11-10', ... }]
  xlsxSchema={schema}
  xlsxSheetName="Tareas"
  xlsxEditable
  name="tareas.xlsx"
  onXlsxSave={({ blob, fileName, data }) => api.save(fileName, blob, data)}
/>
```
La fila 1 son los títulos y cada registro ocupa una fila. Las fechas ISO (`format: 'date'` / `'date-time'`) se convierten en fechas reales de Excel (se ven como `dd/mm/aaaa`, se editan con el calendario y se exportan como fecha); los booleanos como VERDADERO/FALSO, los números como números y los objetos/arrays como texto JSON. Un valor que no cumple el esquema **no se guarda** y aparece el aviso con el motivo.

| Palabra del esquema | Validación |
|---|---|
| `type: 'integer'` / `'number'` / `'boolean'` | Solo enteros / números / verdadero-falso |
| `format: 'date'` / `'date-time'` | Solo fechas |
| `format: 'email'` | Formato de correo |
| `pattern` | Expresión regular (ECMA-262, con soporte `\p{L}`) |
| `enum` | Solo esos valores |
| `minimum` / `maximum` | Rango numérico |
| `minLength` / `maxLength` | Largo del texto |
| `required` | La celda no puede quedar vacía al tipear (borrar con Supr sigue permitido) |
| `x-message` / `errorMessage` | Mensaje de error propio de la columna |

**Ejemplo completo en JSON puro** (lo que llega de una API o de un archivo `.json`; se pega tal cual en el editor de la story `Components/MediaViewer/Planilla desde JSON → Editor`):

`schema.json`
```json
{
  "type": "array",
  "items": {
    "type": "object",
    "required": ["id", "titulo", "estado"],
    "properties": {
      "id":       { "type": "integer", "title": "ID", "minimum": 1 },
      "titulo":   { "type": "string", "title": "Título", "minLength": 3, "maxLength": 60 },
      "estado":   { "type": "string", "title": "Estado", "enum": ["todo", "progress", "review", "done"] },
      "horas":    { "type": "number", "title": "Horas", "minimum": 0, "maximum": 200 },
      "vence":    { "type": "string", "format": "date", "title": "Vence" },
      "contacto": { "type": "string", "format": "email", "title": "Contacto" },
      "urgente":  { "type": "boolean", "title": "Urgente" }
    }
  }
}
```

`data.json`
```json
[
  { "id": 1, "titulo": "Diseñar pantalla de login", "estado": "todo", "horas": 6.5, "vence": "2026-11-10", "contacto": "ana@ejemplo.com", "urgente": true },
  { "id": 2, "titulo": "Corregir error al exportar PDF", "estado": "progress", "horas": 3, "vence": "2026-11-12", "contacto": "luis@ejemplo.com", "urgente": false },
  { "id": 3, "titulo": "Migrar tabla de usuarios", "estado": "review", "horas": 12, "vence": "2026-11-20", "contacto": "marta@ejemplo.com", "urgente": false }
]
```
Resultado: una hoja con los títulos «ID · Título · Estado · Horas · Vence · Contacto · Urgente» y 3 filas. Si en la celda de Estado se escribe `inventado`, no se guarda y avisa «Valores permitidos: todo, progress, review, done»; si en Horas se escribe `999`, avisa «Debe ser menor o igual a 200». Lo que devuelve `onXlsxSave({ data })` tiene la misma forma que `data.json`.

La story `Components/MediaViewer/Planilla desde JSON → Editor` permite escribir o pegar otro esquema y otros datos (o soltar un `.json`), elegir entre ejemplos (tareas, clientes, productos, sin esquema) y aplicar para ver cómo se arma y valida la planilla; un JSON inválido muestra el error sin romper nada.

**Exportar:** «Guardar» descarga el `.xlsx` (o llama a `onXlsxSave`). Con una planilla desde JSON, `onXlsxSave` recibe además `data`: los registros actuales como array de objetos tipados con las claves del esquema (fechas como ISO, números y booleanos reales; filas vacías omitidas). Las validaciones **no** se escriben en el `.xlsx` (limitación de SheetJS community); quedan solo en el visor. Pendiente: que el archivo exportado conserve validaciones, estilos de encabezado y anchos de columna.

**Planilla nueva (`xlsxNew`):**
```jsx
<MediaViewer xlsxNew name="presupuesto.xlsx" onXlsxSave={({ blob, fileName }) => upload(blob, fileName)} />

// Zona de carga que además permite empezar de cero
<MediaViewer droppable creatable xlsxEditable accept=".xlsx,.xls,.csv" />
```
Empieza con una hoja `Hoja1` de 100 × 20 celdas. Botón «+» de la barra inferior: agrega una hoja (`Hoja2`, `Hoja3`…); doble click en una pestaña la renombra (máx. 31 caracteres, sin `[ ] : * ? / \`, sin repetir). Menú contextual → «Agregar 100 filas». «Guardar» exporta un `.xlsx` real (con fórmulas), o llama a `onXlsxSave`. Renombrar una hoja no actualiza las fórmulas que la referencian.

**Edición (`xlsxEditable`):**
- **Editar:** doble click, Enter o F2 sobre una celda (o simplemente escribir con la celda seleccionada). Enter confirma y baja, Tab confirma y avanza, Esc cancela. Supr/Retroceso borra la selección; Ctrl+X corta; Ctrl+V pega desde Excel/Sheets/este visor (un solo valor se replica en toda la selección); Ctrl+Z / Ctrl+Y deshacen y rehacen (hasta 200 pasos).
- **Fechas:** en una celda de fecha (o vacía dentro de una columna de fechas) el doble click abre el [CalendarPicker](#calendarpicker) pegado a la celda, con «Borrar» y «Hoy»; el valor se guarda como fecha real de Excel, con el formato de la celda. En columnas de fechas también se puede tipear `15/01/2025`, `15-1-25` o `2025-01-15`.
- **Números y texto:** lo tipeado como número (`12,5` o `12.5`) se guarda como número conservando el formato de la celda; todo lo demás, como texto.
- **Cálculos:** una celda que empieza con `=` es una fórmula (`=SUM(D2:D20)`, `=D2*1.21`, `=IF(D2>100,"alto","bajo")`, `=AVERAGE(A1:A9)`, referencias a otras hojas, etc.). Se recalculan todas las fórmulas del libro en cada edición y se muestra el resultado; el menú contextual tiene **Autosuma**, que escribe `=SUM(...)` bajo cada columna seleccionada. Las fórmulas con funciones que el motor no soporta conservan el valor que dejó Excel. Con 2 o más números seleccionados, la barra inferior muestra **Suma, Promedio y Cantidad** (el tooltip agrega mínimo y máximo), también en modo solo lectura.
- **Fechas:** el visor reconoce como fecha tanto las celdas con formato de fecha como el texto ISO (`2026-10-25`, `2026-10-25T14:30:00Z`, típico de datos exportados de una API). Click derecho sobre una fecha → «Editar fecha…» abre el calendario (conserva el formato de la celda y, si la tenía, la hora). Click derecho sobre una celda **vacía** → «Elegir fecha…» (calendario), «Insertar fecha de hoy» e «Insertar fecha y hora actual», que escriben de una vez con el mismo estilo que las fechas de esa columna. La hora no se elige en el calendario: se edita como texto o se inserta la actual.
- **Redimensionar:** el borde derecho de cada letra de columna y el borde inferior de cada número de fila se arrastran (usan el componente [Resizable](#resizable)) para cambiar el ancho (40–800 px) y el alto (22–400 px). Doble click en el borde vuelve al tamaño automático. Los tamaños se conservan al cambiar de hoja y se pierden al recargar el archivo (no se escriben en el `.xlsx`). El menú contextual usa el scroll de la librería (`ScrollBar`) cuando no entra en pantalla.
- **Validación de datos:** click derecho sobre una celda, fila, columna o rango → «Validar datos…» abre un panel lateral pegado al menú (a la derecha, o a la izquierda si no hay lugar) para elegir qué se permite escribir (solo letras, letras y números, números, enteros, fechas, un patrón propio o cualquier valor). También se puede declarar por prop con `xlsxValidations`. Cuando un valor no cumple, no se guarda y aparece un aviso rojo sobre la grilla (editar, pegar e «Insertar fecha» pasan por la misma validación; con una regla de fecha, un texto como `15/01/2025` se convierte a fecha). Las reglas viven en el visor (no se escriben en el `.xlsx`: SheetJS community no exporta validaciones) y la más reciente que cubra una celda es la que aplica.
- **Guardar:** el botón «Guardar» (activo tras el primer cambio) descarga el archivo editado o llama a `onXlsxSave`. El archivo original no se modifica.
- **Dependencia:** las fórmulas usan `fast-formula-parser`, un peer **opcional** (`pnpm add fast-formula-parser`) cargado con `import()` solo cuando `xlsxEditable` es `true`; sin él, las celdas que empiezan con `=` se guardan como texto. Recalcular todo en cada edición es lineal en la cantidad de fórmulas: libros con decenas de miles de fórmulas pueden notarse lentos.
- **Límites:** no se pueden insertar ni eliminar filas o columnas (sí escribir debajo de la última fila, por ejemplo con Autosuma); no se editan estilos de celda; borrados y pegados masivos están limitados a 200.000 celdas.

**Notas (hojas de cálculo):** SheetJS (`xlsx`) es un peer **opcional** que el consumidor debe instalar en su proyecto: la librería no lo incluye como dependencia. Se carga con `import()` dinámico solo cuando se muestra una planilla. Instalar la versión oficial desde el CDN de SheetJS: `pnpm add https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`. La versión de npm (0.18.x) está desactualizada y con vulnerabilidades conocidas; la 0.20.3 no se publica en npm, por eso `pnpm add xlsx` falla con `No matching version found for xlsx@^0.20.3`. Con `anteriority-ui` 1.18.0 hay que usar el tarball del CDN; desde la versión que acepta `^0.18.5 || ^0.20.3` también sirve `xlsx@0.18.5`. El archivo se descarga con `fetch` (requiere CORS) y se parsea completo en el hilo principal: con archivos de varios MB puede haber una pausa breve al abrir; solo las filas visibles se pintan. No muestra estilos de celda de Excel (colores, bordes, celdas combinadas), imágenes ni gráficos.

---

### common/icons/fileType.js

No es un componente — es el módulo compartido que mapea una extensión de archivo (`pdf`, `docx`, `xlsx`, `zip`, `md`, `mp3`, `png`, etc.) a `{ icon, bgColor, label }`, usado por [MediaViewer](#mediaviewer) y [FileListItem](#filelistitem) para no duplicar esa lógica. Los íconos son de `react-icons/bs` (set "file earmark"). Si se agrega soporte para una extensión nueva, se agrega en `FILE_TYPE_MAP` de este archivo y ambos componentes lo heredan automáticamente.

**Import:**
```jsx
import { getFileTypeInfo, getExtension } from 'anteriority-ui/common/icons/fileType';
```

**API:**

| Export | Tipo | Descripción |
|---|---|---|
| getFileTypeInfo(nameOrUrl) | function | Devuelve `{ icon: ComponentType, bgColor: string, label: string }` para la extensión detectada en `nameOrUrl`. Si no matchea ninguna extensión conocida, devuelve `DEFAULT_FILE_TYPE` (ícono genérico, gris, label `'Archivo'`). |
| getExtension(value) | function | Extrae la extensión en minúsculas de un nombre de archivo o URL (ignora querystring/hash). Devuelve `''` si no hay extensión. |
| FILE_TYPE_MAP | object | El mapa completo `extensión → { icon, bgColor, label }`, por si un consumidor necesita iterarlo o extenderlo localmente. |
| DEFAULT_FILE_TYPE | object | El fallback usado cuando la extensión no matchea. |

---

### InputWithIcon

Campo de texto de Material-UI con un ícono (lucide-react) como adorno, con tres presentaciones distintas: `outlined`/`filled` (adorno dentro del campo), `standard` y `row` (ícono al costado, fuera del campo).

**Import:**
```jsx
import InputWithIcon from '../Material-UI/Components/InputWithIcon/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<InputWithIcon label="Correo electrónico" icon={Mail} value={value} onChange={(e) => setValue(e.target.value)} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string | — | Etiqueta del campo. |
| value | string | — | Valor controlado. |
| onChange | function | — | Handler estándar de evento de input. |
| icon | componente (ícono) | — | Ícono mostrado como adorno. |
| placeholder | string | — | Placeholder del campo. |
| type | string | `'text'` | Tipo de input HTML. |
| variant | `'standard'` \| `'outlined'` \| `'row'` \| `'filled'` \| `'underline'` | `'outlined'` | Presentación visual; `'row'` coloca el ícono fuera del campo; `'underline'` deja el ícono dentro del campo pero sin caja (solo la línea inferior). |
| lineColor / lineFocusColor | string | colores de MUI | Con `underline`, `standard` y `row`: color de la línea en reposo / al enfocar. |
| fullWidth | boolean | `true` | Si ocupa el 100% del ancho disponible. |
| iconColor | string | `'black'` | Color del ícono (solo aplica en `standard` y `row`; en `outlined`/`filled` usa `currentColor`). |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real; pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| ...props | any | — | Cualquier otra prop de `TextField`/`Input` de Material-UI. |

**Ejemplos:**
```jsx
<InputWithIcon label="Usuario" icon={User} variant="standard" value={value} onChange={onChange} />
```
```jsx
<InputWithIcon label="Buscar" icon={SearchIcon} variant="row" value={value} onChange={onChange} />
```

---

### MenuPopover

Botón de navegación que al hacer click abre un menú desplegable de Material-UI (`Menu`/`MenuItem`), pensado para ítems de un sidebar con sub-opciones.

**Import:**
```jsx
import MenuPopover from '../Material-UI/Components/MenuPopover/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<MenuPopover
  item={{ label: 'Opciones', icon: Settings, subItems: [{ label: 'Editar' }, { label: 'Eliminar', isDanger: true }] }}
  renderIcon={(Icon) => (Icon ? <Icon size={18} /> : null)}
  onNavigate={(subItem) => console.log('navigate to', subItem)}
  isCollapsed={false}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| item | object | — | `{ label, icon, subItems: [{ label, isDanger? }] }`. Requerido. |
| styles | object | `{}` | Objeto de clases CSS externas (ej. `{ navItem, icon }`) aplicadas al botón disparador. |
| renderIcon | function | — | `(icon, className) => node`; renderiza el ícono de `item.icon`. |
| onNavigate | function | — | Se llama con el `subItem` clickeado. |
| isCollapsed | boolean | — | Si es `true`, oculta el texto del label y la flecha. |
| children | node \| function | — | Contenido personalizado del menú; si es función, recibe `{ handleClose, selectedValues, activeCount }` (render prop). |
| schema | `object \| Array` | — | Esquema JSON (o array de opciones) que renderiza nativamente dentro del popover un encabezado con título + `Chip` contador (`N activos`) y lista vertical en `ScrollBar` de `Chip`s interactivos con ícono, color, check (`✓`), tooltip (`ModalTooltip`) y acción. Acepta JSON config (`{ title, selectionMode, showCheckIcon, showCount, allowDeselect, options/items }`), JSON Schema estándar (`properties`, `oneOf`/`anyOf`/`items.oneOf`) o array directo de ítems `{ id/value/const, label/text/title, icon, endIcon, color, alwaysColored, bgColor, textColor, borderColor, iconColor, active*Color, hover*Color, selected/active/default, disabled, tooltip, action, onClick, closeOnClick, chipProps, payload }`. |
| schemaTitle / selectionMode | string / `'multiple' \| 'single' \| 'action'` | `schema.title` / `'multiple'` | Título y modo de interacción para `schema` (`'multiple'`, `'single'` o `'action'`). |
| selectedValues / defaultSelectedValues / onSelectionChange | `string[] \| string \| null` / idem / `function(next, meta)` | — / del schema / — | Estado controlado o no controlado de las opciones seleccionadas de `schema`. |
| onOptionAction / schemaActionContext | `function(option, ctx)` / object | — / — | Callback invocado al clickear cualquier opción de `schema` (además de `option.onClick` y `option.action` si son funciones). `ctx` incluye `{ id, action, selected, selectedValues, close, event, ...schemaActionContext }`. |
| showCheckIcon / checkIcon / showActiveCount / activeCountLabel | boolean / node \| comp / boolean / `string \| (n) => string` | `true` / `Check` / `true` / `N activos` | Check visual de selección y contador de opciones activas en el encabezado del `schema`. |
| optionsMaxHeight / optionsColumns / searchable / searchPlaceholder / emptySearchText / searchProps | `number\|string` / `1\|2` / `bool\|'auto'\|number` / string / string / object | `280` / `1` / `false` / `'Buscar...'` / `'Sin resultados'` / — | Alto máximo del `ScrollBar` interno (reserva espacio del thumb automáticamente con 7+ ítems), grilla en 1 o 2 columnas y buscador opcional (`Search`) para listas largas de `schema`. |
| chipSize / chipRadius / chipProps / scrollBarProps / schemaContainerStyle | — | `'medium'` / `'9px'` / — | Tamaño de chips y passthroughs para modo `schema`. |
| Colores modo `schema` | string | — | `accentColor`, `titleColor`, `countBgColor`, `countTextColor`, `countBorderColor`, `optionBgColor`, `optionTextColor`, `optionBorderColor`, `optionIconColor`, `optionHoverBgColor`, `optionHoverBorderColor`, `optionHoverTextColor`, `optionActiveColor`, `optionActiveBgColor`, `optionActiveTextColor`, `optionActiveBorderColor`, `optionActiveIconColor`, `tooltipBgColor`, `tooltipTextColor`. |
| trigger | node \| function | — | Disparador personalizado que reemplaza al botón por defecto; si es función, recibe `{ open, handleClick, handleClose, menuId, buttonId, selectedValues, activeCount }`. |
| triggerProps | object | `{}` | Props adicionales que se mezclan en el botón disparador por defecto. |
| open / anchorEl / onOpenChange | boolean / Element / function | — | Modo controlado con ancla externa (útil para menús contextuales por clic derecho sin envolver el disparador). |
| showArrow | boolean | `false` | Dibuja una flecha direccional alineada dinámicamente al centro del elemento ancla en cualquiera de las 4 direcciones (`top`, `bottom`, `left`, `right`) según el lado real donde se abre el popover (`bgColor` y `borderColor`). |
| offset | `number \| { x?, y? }` | auto (`4px`/`10px` vertical, `6px`/`12px` horizontal) | Separación entre el ancla y el `Paper` del menú; cuando `anchorOrigin`/`transformOrigin` son laterales se aplica horizontalmente automáticamente. |
| zIndex | number | — | `z-index` aplicado al `Menu` de MUI (útil para abrir `MenuPopover` sobre otros popovers/modales). |
| borderRadius / minWidth / boxShadow | `string \| number` / `string \| number` / string | `'8px'` / `'200px'` / sombra por defecto | Personalización del `Paper` del menú sin escribir `menuProps.slotProps.paper.style`. |
| disableAutoFocus | boolean | `false` | Desactiva `disableAutoFocus`, `disableEnforceFocus` y `disableAutoFocusItem` en el `Menu` de MUI (recomendado cuando `children` contiene controles interactivos custom como chips o botones). |
| anchorOrigin / transformOrigin | object | `{ vertical: 'bottom', horizontal: 'right' }` / `{ vertical: 'top', horizontal: 'right' }` | Puntos de anclaje del `Menu` de MUI. |
| menuProps | object | `{}` | Props passthrough reenviadas al `Menu` interno de MUI (`sx`, `slotProps`, etc.). |
| onClose | function | — | Callback al cerrar el menú. |
| `loading` / `loadingVariant` / `loadingSize` / `loadingText` / `loadingColor` / `loadingSkeletonRows` / `loadingProps` / `skeletonProps` | `boolean` / `'default' \| LoadingVariant \| 'skeleton'` / `'small'\|'medium'\|'large'` / `string` / `string` / `number` / `object` | `false` / `'default'` (redondo) / `'medium'` / `''` (sin texto) / `accentColor` / `4` | Muestra el estado de carga dentro del popover. Por defecto usa el spinner redondo mediano (`variant="default"`, `size="medium"`) sin texto, y acepta cualquiera de las variantes de `Loading` (`'bars'`, `'bounce'`, `'liquid-pulse'`, `'orbit-3d'`, `'dna-helix'`, etc.) o `'skeleton'`. |
| `error` / `errorIcon` / `errorIconSize` / `errorIconColor` / `errorText` / `errorTextColor` / `onRetry` / `retryLabel` / `retryButtonProps` | `boolean \| string \| ReactNode` / `string \| Component \| ReactNode` / `number` / `string` / `string \| ReactNode` / `string` / `function` / `string` / `object` | `false` / `AlertCircle` / `22` / `dangerColor` / `'No se pudo cargar'` / `textColor` / — / `'Reintentar'` | Estado de error cuando falla la carga de opciones del popover, con ícono (`UiIcon`), color, texto y botón opcional de reintento totalmente configurables por props. |
| `empty` / `emptyIcon` / `emptyIconSize` / `emptyIconColor` / `emptyText` / `emptyTextColor` | `boolean` / `string \| Component \| ReactNode` / `number` / `string` / `string \| ReactNode` / `string` | `false` / `Inbox` / `22` / `textMuted` / `'Sin opciones disponibles'` / `textMuted` | Estado vacío cuando la carga termina sin elementos disponibles, con ícono, color y texto personalizables por props. |
| bgColor | string | `'#ffffffff'` | Color de fondo del panel del menú. |
| textColor | string | `'#000000ff'` | Color de texto de las opciones. |
| borderColor | string | `'rgba(0, 0, 0, 0.08)'` | Color del borde del panel del menú. |
| dangerColor | string | `'#ef4444'` | Color de las opciones marcadas como peligrosas. |

**Ejemplos:**
```jsx
<MenuPopover item={item} renderIcon={renderIcon} onNavigate={onNavigate} isCollapsed={true} />
```

**Notas:** Un `subItem` se resalta con `dangerColor` si tiene `isDanger: true`, o si su `label` contiene "eliminar" o "cancelar".

---

### MultilinePlaceholder

`TextField` multilínea (textarea), hermano de `TextField` de este mismo kit, con el mismo soporte de resaltado `**texto**` en `label`/`helperText`.

**Import:**
```jsx
import MultilinePlaceholder from '../Material-UI/Components/MultilinePlaceholder/index'; // export default, forwardRef, archivo index.jsx
```

**Uso básico:**
```jsx
<MultilinePlaceholder label="Descripción" placeholder="Escribe una descripción..." rows={4} value={value} onChange={onChange} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string \| node | — | Etiqueta del campo; admite `**texto**` para resaltar con `GreenHighlight`. |
| value | string | — | Valor controlado. |
| onChange | function | — | Handler de evento de input. |
| error | string | — | Mensaje de error; si existe, activa el estado de error y reemplaza a `helperText`. |
| helperText | string \| node | — | Texto de ayuda (admite `**texto**` como el `label`). |
| rows | number | `4` | Número de filas visibles. |
| maxRows | number | — | Límite de filas al auto-crecer. |
| variant | string | `'outlined'` | Variant del campo: `'outlined'`, `'filled'`, `'standard'` o `'underline'` (sin caja: solo la línea inferior, fondo transparente). |
| lineColor / lineFocusColor | string | colores de MUI | Solo `variant="underline"`: color de la línea en reposo / al enfocar (también el del label enfocado). |
| size | string | `'small'` | Tamaño de `TextField`. |
| fullWidth | boolean | `true` | Si ocupa el 100% del ancho disponible. |
| placeholder | string | — | Placeholder del campo. |
| bgColor | string | `'#fff'` (`'transparent'` con `variant="underline"`) | Color de fondo del input. |
| onImagePaste | function | — | Callback `(files, event)` invocado cuando se pegan (Ctrl+V) una o más imágenes desde el clipboard; `files` es un array de `File` nativos listos para subir o guardar en cualquier storage (si se pega una sola imagen, el array tiene un elemento). Una imagen ya pegada antes (mismo archivo, detectado por nombre+tamaño+fecha+tipo) se ignora para no duplicarla. Si no se pasa, el paste de imágenes no se intercepta (se comporta como un textarea normal). |
| showImagePreview | boolean | `true` | Si se muestran miniaturas de las imágenes pegadas debajo del textarea, cada una con su propio botón para quitarla. Solo aplica si se pasó `onImagePaste`. |
| imagePreviewLabel | string | `'Imagen pegada'` | Texto del badge (`Barnner`) de cada imagen pegada (y `alt` de la miniatura). |
| imageRemoveLabel | string | `'Quitar imagen'` | `aria-label` del botón de quitar. |
| imagePreviewBorderColor | string | `'#e2e8f0'` | Color de borde del chip contenedor del preview (miniatura + badge + botón de quitar). |
| imageThumbBorderColor | string | `'#cbd5e1'` | Color de borde propio de la miniatura de la imagen (el `<img>`). |
| imageLabelBgColor | string | `'#dbeafe'` | Color de fondo del badge del label (prop `bgColor` de `Barnner`). |
| imageLabelTextColor | string | `'#1e40af'` | Color de texto del badge del label (prop `textColor` de `Barnner`). |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real; pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| ...props | any | — | Cualquier otra prop de `TextField` de Material-UI. |

**Ejemplos:**
```jsx
<MultilinePlaceholder label="Notas" helperText="Opcional, máximo 500 caracteres." rows={3} value={value} onChange={onChange} />
```
```jsx
<MultilinePlaceholder label="Comentarios" error="Este campo es obligatorio" rows={3} value={value} onChange={onChange} />
```
```jsx
<MultilinePlaceholder
  label="Descripción"
  value={value}
  onChange={onChange}
  onImagePaste={(files) => files.forEach(saveToStorage)}
/>
```

**Notas sobre `onImagePaste`:** la extracción de los `File` se apoya en el hook compartido `usePasteImage` (`common/hooks/usePasteImage.js`), el mismo que usa el wrapper genérico `PasteImageField`. Si el clipboard trae varias imágenes a la vez, se extraen todas (ninguna se descarta en silencio); si una imagen ya fue pegada antes (mismo archivo), se ignora para no duplicarla. El preview debajo del textarea se renderiza con [ImagePastePreview](#imagepastepreview) — el mismo componente que usa `PasteImageField` — en vez de reimplementar el chip acá; todas las props `image*` de esta tabla se reenvían a ese componente. El componente sigue aceptando `onPaste` propio (se encadena, no se pisa).

---

### Paginador

Barra de paginación de Material-UI con selector opcional de "filas por página".

**Import:**
```jsx
import Paginador from '../Material-UI/Components/Paginador/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<Paginador count={10} page={page} onChange={(e, value) => setPage(value)} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| count | number | `10` | Número total de páginas. |
| page | number | `1` | Página actual. |
| onChange | function | — | Handler estándar de `Pagination` de MUI: `(event, page) => void`. |
| color | string | `'primary'` | Color de `Pagination`. |
| size | string | `'medium'` | Tamaño de `Pagination`. |
| disabled | boolean | `false` | Deshabilita la paginación (y el selector de filas, si está presente). |
| variant | string | `'outlined'` | Variant de `Pagination`. |
| shape | string | `'rounded'` | Forma de los botones de `Pagination`. |
| pageSize | number | — | Valor actual del selector de "Filas". Si se pasa junto con `onPageSizeChange`, se muestra el `Select` a la izquierda. |
| pageSizeOptions | number[] | `[5, 10, 20, 50]` | Opciones del selector de filas por página. |
| onPageSizeChange | function | — | `(newPageSize: number) => void`. |
| ...props | any | — | Cualquier otra prop de `Pagination` de Material-UI. |

**Ejemplos:**
```jsx
<Paginador
  count={15}
  page={page}
  onChange={(e, value) => setPage(value)}
  pageSize={pageSize}
  pageSizeOptions={[5, 10, 20, 50]}
  onPageSizeChange={setPageSize}
/>
```
```jsx
<Paginador count={10} page={3} disabled onChange={onChange} />
```

**Notas:** El selector de "Filas" solo se renderiza si se pasan **ambos** `pageSize` y `onPageSizeChange`.

---

### Search

Campo de búsqueda basado en `Autocomplete` de Material-UI, con estado de carga, modo `freeSolo` (texto libre sin opciones) y un botón de limpiar (ícono `X` de lucide-react) activo por default en ambos modos — aparece automáticamente cuando hay texto/valor cargado, sin necesitar ninguna prop.

**Import:**
```jsx
import Search from '../Material-UI/Components/Search/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<Search
  options={options}
  value={value}
  onChange={setValue}
  inputValue={inputValue}
  onInputChange={setInputValue}
  label="Buscar usuario"
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| open | boolean | — | Controla si el desplegable está abierto. |
| onOpen | function | — | Callback al abrirse el desplegable. |
| onClose | function | — | Callback al cerrarse el desplegable. |
| options | array | `[]` | Lista de opciones (objetos, ej. `{ label, value }`). |
| loading | boolean | `false` | Muestra un `CircularProgress` como adorno final. |
| value | any | — | Opción seleccionada (controlado). |
| onChange | function | — | `(newValue) => void` — recibe el valor directamente, no el evento de MUI. |
| inputValue | string | — | Texto actual del input (controlado). |
| onInputChange | function | — | `(newInputValue) => void`. |
| getOptionLabel | function | `option => option?.label \|\| ''` | Cómo obtener el texto de cada opción. |
| isOptionEqualToValue | function | `(option, val) => option?.value === val?.value` | Comparador de igualdad de opciones. |
| label | string | `'Buscar'` | Etiqueta del `TextField` interno. |
| placeholder | string | `'Buscar...'` | Placeholder del `TextField` interno. |
| freeSolo | boolean | `false` | Si es `true` y `options` está vacío, renderiza un `TextField` simple (texto libre) en vez de `Autocomplete`. |
| size | `'small'` \| `'medium'` | `'small'` | Tamaño del input. |
| error | boolean | `false` | Estado de error del `TextField`. |
| helperText | string | — | Texto de ayuda/error debajo del input. |
| bgColor | string | — | Fondo del input. |
| textColor | string | — | Color del texto del input. |
| borderColor | string | — | Color del borde (variant outlined). |
| showSearchIcon | boolean | `false` | Muestra un ícono de lupa (`Search` de lucide-react) al inicio del input (en `freeSolo` y `Autocomplete`), conservando el botón de limpiar `X`. |
| borderRadius | string \| number | — | Radio de borde personalizado del input interno. |
| showSelectedTooltip | boolean | `false` | Solo `multiSelect`. Si es `true` y hay más de 3 seleccionados, al pasar el mouse sobre el campo aparece un tooltip con todas las selecciones (`ModalTooltip`). En multiSelect los chips ya no hacen salto de línea: el campo mantiene su altura y los que no entran se recortan. |
| selectedTooltipThreshold | number | `3` | Solo `multiSelect` con `showSelectedTooltip`. Cantidad de seleccionados a partir de la cual (superada) aparece el tooltip. |
| selectedTooltipPosition | `'top'` \| `'bottom'` | `'top'` | Posición del tooltip de selecciones (pasa a `ModalTooltip` `position`). |
| selectedTooltipDelay | number | `150` (default de `ModalTooltip`) | Retardo en ms antes de mostrar el tooltip de selecciones. |
| selectedTooltipBgColor | string | — | Fondo del tooltip de selecciones (pasa a `ModalTooltip` `bgColor`). |
| selectedTooltipTextColor | string | — | Texto del tooltip de selecciones (pasa a `ModalTooltip` `textColor`). |
| selectedTooltipProps | object | — | Props extra para el `ModalTooltip` de selecciones. Van antes que las del Selector: `text`, `children` y el ancho del wrapper siguen controlados por el Selector. |
| wrapOptions | boolean | `false` | Si es `false`, las opciones del listado no hacen salto de línea (el listado toma el ancho de su contenido, pero nunca menos que el campo: un selector ancho tiene un desplegable igual de ancho). Con `true`, el texto de cada opción puede partirse en varias líneas. |
| iconColor | string | `rgba(0, 0, 0, 0.54)` | Color del ícono de limpiar (mismo gris que usa MUI por default para íconos de acción). |
| ...props | any | — | Cualquier otra prop de `Autocomplete` de Material-UI. |

**Ejemplos:**
```jsx
<Search options={[]} loading={true} label="Buscar usuario" value={value} onChange={setValue} inputValue={inputValue} onInputChange={setInputValue} />
```
```jsx
<Search freeSolo options={[]} label="Buscar" placeholder="Escribe texto libre..." value={value} onChange={setValue} />
```
```jsx
// Colores custom + error
<Search
  freeSolo
  options={[]}
  label="Buscar"
  error
  helperText="Ingresa al menos 3 caracteres"
  bgColor="#0f172a"
  textColor="#e2e8f0"
  borderColor="#38bdf8"
  iconColor="#38bdf8"
  value={value}
  onChange={setValue}
/>
```

**Notas:** A diferencia del `Autocomplete` nativo de MUI, `onChange` y `onInputChange` reciben directamente el valor (no `(event, value)`). El botón de limpiar no requiere ninguna prop para activarse: en modo `freeSolo` aparece apenas hay texto escrito; en modo `Autocomplete` ya viene habilitado salvo que se pase `disableClearable`.

---

### Selector

`Autocomplete` de Material-UI configurado como un select de opciones fijas, con matching flexible de valores (por `value` exacto o normalizado). Soporta selección múltiple con checkbox (`multiSelect`), usando el componente `Checks` de la librería para el indicador visual de cada opción.

**Import:**
```jsx
import Selector from '../Material-UI/Components/Selector/index'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<Selector
  label="Especie"
  options={[{ value: 'perro', label: 'Perro' }, { value: 'gato', label: 'Gato' }]}
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>
```
`
**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string | — | Etiqueta del campo. |
| value | string | — | Valor seleccionado (se busca en `options` por `value` o, si no matchea, de forma normalizada). |
| onChange | function | — | Se llama con un evento simulado `{ target: { value } }`, no con `(event, newValue)` de MUI. |
| options | array | `[]` | Lista de opciones `{ value, label, dotColor?, icon?, iconColor? }`. `dotColor` dibuja un punto de color (ej. `'#22c55e'`); `icon` acepta un componente React/Lucide, nodo JSX, URL de imagen o emoji/texto corto (con color opcional en `iconColor`). Ambos se muestran tanto en el listado desplegable como delante del valor seleccionado (en modo simple). |
| id | string | `'custom-autocomplete'` | id del `Autocomplete`. |
| style | object | `{}` | Estilo inline del `Autocomplete` (prop `style` nativa, no `sx`) — útil para pisar el ancho default sin pelear con `fullWidth` (ej. `style={{ width: 200 }}`). |
| className | string | `''` | Clase CSS adicional. |
| fullWidth | boolean | `true` | Si ocupa el 100% del ancho (si `false`, ancho fijo de 300px). Para un ancho distinto que no sea 300px fijo, usar `style={{ width }}` junto con `fullWidth={false}`. |
| placeholder | string | — | Placeholder del campo. |
| required | boolean | — | Muestra un indicador `**` junto a la etiqueta. |
| requiredColor | string | `'red'` | Color del indicador de requerido. |
| disableClearable | boolean | `false` | Si es `true`, oculta el botón de limpiar selección. |
| disabled | boolean | `false` | Bloquea el selector: no abre el listado, no muestra el botón de limpiar y se ve como un campo deshabilitado. |
| readOnly | boolean | `false` | Igual que `disabled` para el comportamiento (no abre el listado ni limpia), pensado para pantallas de solo lectura. `SchemaForm` pasa `disabled` cuando un campo tiene `readonly`, así que un `enum` en un formulario de solo lectura queda bloqueado. |
| lineColor | string | — | Solo `variant="underline"`. Color de la línea inferior en reposo. Sin prop, usa el color por defecto de MUI. |
| lineFocusColor | string | — | Solo `variant="underline"`. Color de la línea inferior y de la etiqueta con foco. Sin prop, usa el color por defecto de MUI. |
| hideScrollbar | boolean | `true` | Oculta la barra de scroll de la lista desplegable (el scroll con rueda/teclado/touch sigue funcionando). Con `false`, la barra se muestra con una estética delgada propia (mismo grosor/color que `ScrollBar`) en vez del scrollbar crudo del navegador. |
| multiSelect | boolean | `false` | Activa selección múltiple (`Autocomplete multiple`). En este modo `value` es un array de `value`s y `onChange` recibe `{ target: { value: nuevoArray } }`. Cada opción muestra un checkbox (`Checks`, modo `iconOnly`) como indicador de selección. |
| checkedBgColor | string | — | Color de fondo del checkbox marcado (propaga a `Checks`, solo aplica con `multiSelect`). |
| checkedLabelColor | string | — | Color del label del checkbox marcado (propaga a `Checks`). |
| scrollbarColor | string | — | Color del thumb del scrollbar cuando `hideScrollbar={false}`. |
| chipBgColor | string | — | Fondo de los chips de selección (modo `multiSelect`). |
| chipTextColor | string | — | Color de texto de los chips. |
| chipIconColor | string | — | Color del ícono "X" de cada chip. |
| maxVisibleChips | number | auto (según ancho) | Límite máximo opcional de chips visibles en `multiSelect`. Por defecto el selector mide su propio ancho (`ResizeObserver`), muestra solo los chips que caben sin reducirse y agrupa las opciones restantes en un chip `+X` (activando el tooltip con todas las selecciones si `showSelectedTooltip=true`). |
| overflowChipLabel | `(hiddenCount: number) => string` | `(n) => \`+\${n}\`` | Texto del chip resumen de opciones ocultas en `multiSelect`. |
| overflowChipBgColor / overflowChipTextColor / overflowChipBorderColor | string | `chipBgColor` / `chipTextColor` / — | Colores del chip `+X` en `multiSelect`. |
| variant | `'outlined'` \| `'underline'` \| `'flat'` | `'outlined'` | `'outlined'`: caja con borde (comportamiento de siempre). `'underline'`: sin caja, solo la línea inferior (igual que `Input`/`TextField`); ancho completo por default y recoloreable con `lineColor`/`lineFocusColor`. `'flat'`: sin caja, borde ni subrayado; el texto se muestra completo (ancho según contenido, sin `…`) y el listado sigue abriéndose al clickear. Con `flat`, `fullWidth` default pasa a `false`. |
| textColor | string | — | Color del texto del campo (todas las variantes) y fallback de `dropdownTextColor`/`labelColor`/`iconColor` en `outlined`/`underline`. Sin prop, usa el tema de MUI. |
| bgColor | string | — | Fondo del campo (en `outlined`/`underline` también se propaga al desplegable `Paper` salvo que se defina `dropdownBgColor`; en `flat` colorea el badge). |
| borderColor | string | — | Color del borde del campo (en `outlined`/`underline` también se propaga a `dropdownBorderColor` y `lineColor`; en `flat` colorea el borde del badge). |
| hoverBorderColor | string | `borderColor` | Color del borde al hacer hover en `variant="outlined"` y `variant="flat"`. |
| hoverBgColor | string | — | Color de fondo del campo al hacer hover en `variant="flat"` y `variant="outlined"`. |
| borderRadius | number \| string | `'15px'` en `flat` / default MUI en `outlined` | Radio de borde del campo (ej. `borderRadius={8}` para pills rectangulares redondeadas). |
| fontSize | number \| string | — | Tamaño de fuente del valor seleccionado (en `flat` también ajusta el cálculo de ancho del texto). |
| popupIcon | `'chevron'` \| component \| node | default MUI | Ícono del indicador desplegable; pasar `'chevron'` (o un componente como `ChevronDown`) para usar chevron fino. |
| dotSize / optionIconSize / showSelectedAdornment | number / number / boolean | `8` / `15` / `true` | Tamaño del punto `option.dotColor` y de `option.icon`, y visibilidad del indicador delante del valor seleccionado. |
| labelColor | string | `textColor` (si está definido) | Color de la etiqueta (`label`) del campo. |
| placeholderColor | string | `labelColor` / `textColor` | Color del placeholder del campo. |
| accentColor | string | — | Color de acento para borde/label en foco y estado seleccionado del desplegable. |
| hoverColor | string | — | Color de fondo al hacer hover o foco por teclado sobre una opción del desplegable (fallback de `optionHoverBgColor`). |
| iconColor | string | `textColor` (en `outlined`/`underline`) | Color de la flecha del listado y del ícono limpiar (`X`). Sin prop, usa el color del tema de MUI. |
| dropdownBgColor | string | `bgColor` (en `outlined`/`underline`) | Color de fondo del menú desplegable (`Paper`). |
| dropdownTextColor | string | `textColor` (en `outlined`/`underline`) | Color de texto de las opciones y estado vacío del menú desplegable. |
| dropdownBorderColor | string | `borderColor` (en `outlined`/`underline`) | Color del borde del menú desplegable (`Paper`). |
| optionHoverBgColor | string | `hoverColor` / tinte automático si hay `dropdownBgColor` | Fondo al pasar el mouse o enfocar con teclado una opción del listado. |
| optionSelectedBgColor | string | derivado de `accentColor` / `dropdownBgColor` | Fondo de la opción seleccionada dentro del listado. |
| optionSelectedTextColor | string | `accentColor` / `dropdownTextColor` | Color de texto de la opción seleccionada dentro del listado. |
| popperZIndex | number | `100000` | `z-index` del `Popper` del listado desplegable (se renderiza en un portal al final de `<body>`, fuera del árbol del componente). Ajustar si un overlay/modal propio del proyecto consumidor tiene un `z-index` mayor y tapa los clics del listado. |

Nota: mientras el listado está abierto, un scroll de la página o de un contenedor (que no sea el propio listado) lo cierra, para que no quede desanclado de su campo.

**Ejemplos:**
```jsx
<Selector label="Especie" options={options} required value={value} onChange={onChange} />
```
```jsx
<Selector label="Especie" options={options} value="gato" onChange={onChange} />
```
```jsx
<Selector label="Especie" options={options} value={value} onChange={onChange} fullWidth={false} style={{ width: 180 }} />
```
```jsx
// Selección múltiple con chips y checkbox personalizados
<Selector
  label="Especies"
  options={options}
  multiSelect
  value={values}
  onChange={(e) => setValues(e.target.value)}
  checkedBgColor="#0369a1"
  chipBgColor="#0369a1"
  chipTextColor="#ffffff"
/>
```

**Notas:** El matching de `value` contra `options` ignora mayúsculas, espacios, guiones y guiones bajos si no hay coincidencia exacta por `value`. `fullWidth` default es `true` — si solo se pasa `className` para controlar el ancho sin `fullWidth={false}`, el `sx.width: '100%'` default sigue ganando; para un ancho custom, combinar `fullWidth={false}` con `style={{ width }}`. En `multiSelect`, `disableCloseOnSelect` se activa automáticamente (el dropdown no se cierra después de cada click). `popperZIndex`: el `Popper` de MUI se monta vía portal al final de `<body>`, fuera de cualquier contenedor con overflow/scroll o `z-index` local del componente padre (ej. el popover de `CalendarPicker`, con `z-index: 20`) — si el proyecto consumidor tiene un modal/drawer propio con `z-index` superior al default (`100000`), esa capa puede interceptar los clics sobre el listado aunque se vea visualmente encima; subir `popperZIndex` por encima de esa capa resuelve el bloqueo de clics.

---

### TextField

Wrapper del `TextField` de Material-UI usado como base de varios otros componentes del kit (`Input`, `Filter`, `FormInput`, `HoursPicker`), con manejo de `required` y resaltado `**texto**` en `label`/`helperText`.

**Import:**
```jsx
import TextField from '../Material-UI/Components/TextField/index'; // export default, forwardRef, archivo index.jsx
```

**Uso básico:**
```jsx
<TextField label="Nombre" placeholder="Escribe tu nombre..." value={value} onChange={onChange} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| label | string \| node | — | Etiqueta del campo; admite `**texto**` para resaltar con `GreenHighlight`. |
| value | string | — | Valor controlado. |
| onChange | function | — | Handler de evento de input. |
| error | boolean \| string | — | Estado/mensaje de error; si es un string, reemplaza a `helperText`. |
| helperText | string \| node | — | Texto de ayuda (admite `**texto**` como el `label`). |
| type | string | `'text'` | Tipo de input HTML. |
| variant | string | `'outlined'` | Variant de `TextField`: `'outlined'`, `'filled'`, `'standard'` o `'underline'` (sin caja: solo la línea inferior, fondo transparente). |
| lineColor / lineFocusColor | string | colores de MUI | Solo `variant="underline"`: color de la línea en reposo / al enfocar (también el del label enfocado). |
| size | string | `'small'` | Tamaño de `TextField`. |
| fullWidth | boolean | `true` | Si ocupa el 100% del ancho disponible. |
| placeholder | string | — | Placeholder del campo. |
| required | boolean | — | Muestra un indicador `**` junto a la etiqueta. |
| requiredColor | string | `'red'` | Color del indicador de requerido. |
| bgColor | string | `'#fff'` (`'transparent'` con `variant="underline"`) | Color de fondo del input (incluye fix de autofill de Chrome). |
| textColor | string | `'#0f172a'` | Color de texto usado en el fix de autofill. |
| autoCorrect | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en tiempo real para inputs de texto (se desactiva automáticamente en `password`, `email`, `url`, `number`, `search`, `tel`, etc.); pasar `false` para desactivarla (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| ...props | any | — | Cualquier otra prop de `TextField` de Material-UI. |

**Ejemplos:**
```jsx
<TextField label="Contraseña" type="password" error helperText="La contraseña debe tener al menos 6 caracteres" />
```
```jsx
<TextField label="Correo electrónico (Autocompletado)" value="usuario@correo.com" disabled />
```

**Notas:** El `ref` se reenvía al input interno de Material-UI (`inputRef`). Es el componente base que usan internamente `Input`, `Filter`, `FormInput` y `HoursPicker`.

---

### Modal

Modal multipropósito renderizado vía portal, construido 100% con componentes de la librería (`Button`, `Text`, `Chip`, `SegmentedControl`, `ScrollBar`, `RenderJsonSchema`, `MarkdownContent`, `DynamicIcon`) y paletas centralizadas claro/oscuro desde `common/theme/colors.js`. Sirve para cualquier caso de uso: contenido JSX libre (`children`), formularios o vistas declarativas por **JSON Schema** (delegando en `RenderJsonSchema`), contenido **Markdown** (vía `MarkdownContent`), pestañas mixtas (`tabs` con `SegmentedControl`) o configuración completa por JSON (`config`).

**Import:**
```jsx
import { Modal } from 'anteriority-ui';
// o subpath con constantes:
import Modal, { MODAL_SIZES, MODAL_THEMES } from 'anteriority-ui/screens/components/Modal';
```

**Uso básico:**
```jsx
<Modal
  isOpen={open}
  onClose={() => setOpen(false)}
  title="Nuevo pendiente"
  description="Completá los datos o revisá la guía"
  badge="JSON Schema"
  schema={ticketSchema}
  schemaEditable
  confirmText="Guardar"
  onConfirm={(formData) => handleSave(formData)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `isOpen` / `open` | boolean | — | Controla apertura en modo controlado (`isOpen` y `open` son equivalentes). |
| `defaultOpen` | boolean | `false` | Estado inicial en modo no controlado (con `trigger` o `buttonLabel`). |
| `onClose` / `onOpenChange` | `() => void` / `(open) => void` | — | Callbacks de cierre y cambio de visibilidad. |
| `closeOnOverlayClick` / `closeOnEscape` / `closeShortcut` | boolean / boolean / `string \| false` | `true` / `true` / `'ctrl+x'` | Cierra el modal al hacer clic fuera, presionar `Escape` o pulsar el atajo de teclado (`Ctrl+X` por defecto; respeta Cortar si hay texto seleccionado dentro de un input/textarea). |
| `persistent` / `persistentMessage` / `persistentMessageDuration` / `persistentMessageIcon` / `onBlockedClose` | boolean / string\|node / number / string\|component\|node / `(reason) => void` | `false` / `'Este modal está bloqueado...'` / `3000` / `'Lock'` / — | Cuando `persistent={true}`, bloquea el cierre al hacer clic fuera (y `Escape`/`Ctrl+X` salvo que se habiliten explícitamente), dispara una sacudida sutil del cuadro, muestra una barra con el mensaje (`persistentMessage`) durante `persistentMessageDuration` ms (`0` permanece visible) e invoca `onBlockedClose('overlay' \| 'escape' \| 'shortcut')`. Configurable también en `uiConfig.behavior` y coloreable con `persistentMessageBgColor`, `persistentMessageTextColor` y `persistentMessageBorderColor`. |
| `draggable` / `resizable` / `backdrop` | boolean | `true` / `false` / `true` | Permite mover el modal arrastrando su encabezado (doble clic vuelve al centro, acotado al viewport), redimensionarlo desde la esquina inferior derecha (`minWidth`/`minHeight`) y desactivar el fondo bloqueante (`backdrop={false}`) para usarlo como ventana/iframe flotante. |
| `minWidth` / `minHeight` | number | `340` / `220` | Dimensiones mínimas en px al redimensionar (`resizable={true}`). |
| `trigger` / `buttonLabel` | node \| `({ open, close, toggle, isOpen }) => node` \| `null` / string | botón `'Abrir modal'` | Disparador opcional en modo no controlado (si se pasa `isOpen`/`open` sin `trigger` ni `buttonLabel`, no renderiza disparador). |
| `uiConfig` / `config` | object | — | Configuración declarativa completa desde DB/API procesada con `common/ui-config`: permite definir sin tocar código `header` (`title`, `titleVariant`, `description`, `icon`, `iconSize`, `badge`/`badges` con colores/íconos/tooltips, `actions` con botones normales o `type: 'copy'`, `show`, `showCloseButton`), `footer` (`text`, `actions` con `action: 'close'\|'cancel'\|'confirm'\|'submit'\|'<custom>'`, colores, íconos, shortcuts, `closeOnClick`), `layout`, `behavior`, `trigger`, `colors` (sanitizados), `theme`, `content` (`markdown`, `schema`, `blocks`: `text`\|`markdown`\|`schema`\|`callout`\|`chips`\|`actions`\|`divider`) y `tabs`. También lee `x-ui`/`ui` embebido dentro de `schema`. |
| `onAction` | `(actionId, ctx) => void` | — | Callback único para cualquier acción declarativa disparada desde `header.actions`, `footer.actions`, `badges` o `blocks` (`ctx: { action, payload, formData, activeTab, close }`). |
| `title` / `titleVariant` / `description` / `icon` / `iconSize` / `badge` / `badges` | string / variant / string / component\|node\|string / number / string\|object\|node / array | — | Encabezado del modal (`icon` acepta Lucide por nombre corto, `react-icons`, emoji, imagen segura o JSX vía `UiIcon`; `badge`/`badges` soportan string u objetos `{ label, icon, variant, bgColor, textColor, borderColor, tooltip, action }`). |
| `headerExtra` / `headerActions` / `subHeader` | node / node \| `Array<ActionConfig>` / node | — | Slots del header y subheader; `headerActions` acepta tanto JSX como array declarativo JSON de botones y `type: 'copy'`. |
| `tabs` | `Array<{ id\|value, label\|title, icon?, content?, children?, render?, markdown?, blocks?, schema?, formData?, defaultFormData?, editable? }>` | — | Pestañas con `SegmentedControl` que pueden mezclar contenido libre, bloques declarativos, Markdown y JSON Schema (editable o solo lectura). |
| `activeTab` / `defaultActiveTab` / `onTabChange` | string / string / `(tab) => void` | primera pestaña | Control de la pestaña activa. |
| `children` / `blocks` | node / `Array<BlockConfig>` | — | Contenido JSX libre y/o bloques declarativos JSON (`text`, `markdown`, `schema`, `callout`, `chips`, `actions`, `divider`) dentro del cuerpo. |
| `markdown` | string | — | Contenido Markdown renderizado con `MarkdownContent` (carga diferida con `React.lazy`). |
| `schema` / `formData` / `defaultFormData` / `schemaEditable` / `onFormDataChange` | object / object / object / boolean / `(data, meta) => void` | `schemaEditable`: `Boolean(onFormDataChange \|\| onConfirm)` | Renderiza campos o vistas declarativas mediante `RenderJsonSchema` (editable o solo lectura). |
| `footer` / `footerExtra` / `actions` | node / node / `Array<{ id?, label, variant?, color?, icon?, disabled?, loading?, onClick?, style? }>` | — | Pie completamente libre, contenido izquierdo extra o lista declarativa de botones. |
| `showActions` / `showCancelButton` / `showConfirmButton` / `cancelText` / `confirmText` / `onCancel` / `onConfirm` / `loading` / `disabled` | boolean / string / function | `'Cancelar'` / `'Confirmar'` | Botones estándar del footer; con `schema`, `onConfirm` recibe los datos actuales del formulario. |
| `showHeader` / `showCloseButton` / `closeAriaLabel` | boolean / boolean / string | `true` / `true` / `'Cerrar modal'` | Control del encabezado y botón `×`. |
| `size` / `width` / `maxWidth` / `maxHeight` / `zIndex` | `'sm'\|'md'\|'lg'\|'xl'\|'full'` / string\|number / number | `'lg'` (`760px`) / `'62vh'` / `1400` | Dimensiones del diálogo y alto máximo del área scrolleable. |
| `scrollable` / `horizontalScroll` / `bodyFlush` / `animateSize` | boolean | `true` / `false` / `false` / `true` | Usa `ScrollBar` en el cuerpo, permite contenido sin padding (`bodyFlush`) y anima suavemente el cambio de alto/ancho cuando cambia el contenido o pestaña (`animateSize`, respetando `prefers-reduced-motion`). |
| `theme` / `triggerTheme` | `'light' \| 'dark'` | `'light'` | Paleta base desde `common/theme/colors.js` para el modal y su botón disparador. |
| `bgColor` / `headerBgColor` / `subHeaderBgColor` / `bodyBgColor` / `footerBgColor` / `textColor` / `mutedTextColor` / `borderColor` / `borderStrongColor` / `accentColor` / `iconColor` / `badge*Color` / `overlayColor` / `confirmButton*Color` / `cancelButton*Color` / `closeButton*Color` / `trigger*Color` | string | desde `theme` | Overrides opcionales de cada color visible. |
| `scrollBarProps` / `segmentedControlProps` / `renderJsonSchemaProps` / `markdownProps` / `badgeChipProps` / `closeButtonProps` / `cancelButtonProps` / `confirmButtonProps` / `triggerButtonProps` | object | `{}` | Passthroughs hacia cada subcomponente de la librería. |

**Ejemplos:**
```jsx
// Modal con pestañas mixtas: JSON Schema editable + guía en Markdown
<Modal
  defaultOpen
  title="Configuración del flujo"
  badge="2 secciones"
  buttonLabel="Configurar"
  confirmText="Aplicar"
  onConfirm={(data) => console.log(data)}
  tabs={[
    { value: 'form', label: 'Formulario', schema: mySchema, editable: true },
    { value: 'docs', label: 'Guía', markdown: '## Ayuda\nCompletá los campos **requeridos**.' },
  ]}
/>
```

**Notas:** Usa `ScrollBar` internamente (sin scrollbars nativos) y carga `MarkdownContent` de forma diferida solo cuando se pasa `markdown`. Todos los textos visibles se renderizan con `Text`.

---

### ModalTooltip

Tooltip flotante que se muestra al pasar el mouse (o enfocar con teclado) sobre su contenido, renderizado en un portal con posicionamiento `fixed` para evitar problemas de overflow/z-index, con adaptación automática a los bordes del viewport y flecha alineada dinámicamente al disparador.

**Import:**
```jsx
import ModalTooltip from 'screens/components/ModalTooltip/ModalTooltip';
```

**Uso básico:**
```jsx
<ModalTooltip text="Más información">
  <button type="button">Hover me</button>
</ModalTooltip>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `text` | `string` | — | Texto mostrado dentro del tooltip. Si es vacío/falsy no renderiza el tooltip. |
| `children` | `node` | — | Elemento(s) que disparan el tooltip al hacer hover o foco visible por teclado. |
| `position` | `"auto"` \| `"top"` \| `"bottom"` \| `"left"` \| `"right"` | `"auto"` | Posición preferida del tooltip. Con `"auto"` elige el primer lado (`top`, `bottom`, `left`, `right`) que cabe sin desplazamiento; con una dirección fija intenta esa cara, se invierte a la opuesta o al eje perpendicular si no hay espacio, y mantiene la flecha apuntando al centro del disparador aunque el cuerpo se desplace junto al borde del viewport. |
| `delay` | `number` | `150` | Milisegundos de espera antes de mostrar el tooltip tras el `mouseenter`. |
| `open` | `boolean` | — | Controla manualmente la visibilidad del tooltip (modo controlado). |
| `anchorEl` | `HTMLElement` \| `RefObject` | — | Elemento ancla externo para posicionar el tooltip sin envolverlo en un `span` (cuando se omite `children`). |
| `className` | `string` | `""` | Clase CSS adicional para el `span` contenedor. |
| `style` | `object` | — | Estilos inline adicionales para el contenedor `span` que envuelve a `children`. |
| `bgColor` | `string` | — | Color de fondo del tooltip (`--modaltooltip-bg`). |
| `textColor` | `string` | — | Color del texto del tooltip (`--modaltooltip-text`). |
| `borderColor` | `string` | — | Color del borde del tooltip y de la flecha (`--modaltooltip-border`, default `rgba(255, 255, 255, 0.1)`). |
| `...props` | — | — | Cualquier otro prop se pasa al `span` contenedor (`onMouseEnter`, `onMouseLeave`, `onFocus` y `onBlur` se encadenan con los internos). |

**Ejemplos:**
```jsx
<ModalTooltip text="Ocultar panel superior">
  <Button circle icon={ChevronUp} />
</ModalTooltip>

<ModalTooltip text="Shows after a longer delay" position="right" delay={600}>
  <button type="button">Slow tooltip</button>
</ModalTooltip>
```

---

### ErrorMessage

Banner de notificación en línea para mostrar mensajes de error o de éxito, con icono y título.

**Import:**
```jsx
import ErrorMessage from 'screens/components/Notification/Error/ErrorMessage';
```

**Uso básico:**
```jsx
<ErrorMessage title="Atención" message="No se pudo completar la operación." variant="danger" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `message` | `string` | — | Texto del mensaje. Si es falsy, el componente no renderiza nada (`return null`). |
| `title` | `string` | `"Atención"` | Título en negrita mostrado sobre el mensaje. |
| `variant` | `"danger"` \| `"success"` | `"danger"` | Controla el icono (`AlertCircle` o `CheckCircle`) y el estilo del banner. |
| `bgColor` | `string` | — | Color de fondo (`--errormessage-bg`). |
| `borderColor` | `string` | — | Color del borde (`--errormessage-border`). |
| `style` | `object` | — | Estilos inline adicionales. |

**Ejemplos:**
```jsx
<ErrorMessage title="Operación Exitosa" message="¡Contraseña actualizada correctamente!" variant="success" />
```

---

### NotificationsPanel

Panel de notificaciones moderno compuesto con componentes existentes de la librería: **`Text`** (título, descripciones y fechas), **`Chip`** (contador de nuevas en el header y código/referencia por notificación), **`Barnner`** (etiqueta de categoría por variante), **`Button`** (marcar todas leídas, ajustes, descartar `×`, acción principal con flecha, `✓ Marcar leído` individual y botón inferior `Ver todas las notificaciones (N) →`), **`ScrollBar`** (scroll interno sin barras nativas), **`Loading`** y **`Skeleton`**. Soporta flecha superior opcional (`showArrow`) para popovers de campana, modo modal (`isModal`), localización (`locale="es" | "en"` + `labels`), tematización completa por props de color y passthroughs hacia cada subcomponente hijo.

**Import:**
```jsx
import { NotificationsPanel } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<NotificationsPanel
  notifications={[
    {
      id: 'evt-1',
      category: 'Despliegue',
      variant: 'success',
      title: 'Versión publicada en producción',
      code: '[REL-2026-84F2A1]',
      message: 'El paquete de servicios principales terminó sin incidentes.',
      timestamp: 'hace 8 min',
      actionLabel: 'Ver resumen',
      onAction: () => {},
      read: false,
    },
  ]}
  maxVisible={3}
  onMarkAsRead={(id) => marcarLeida(id)}
  onMarkAllRead={() => marcarTodasLeidas()}
  onDismiss={(id) => descartar(id)}
  onSettingsClick={() => abrirAjustes()}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `data` | `{ meta?: { totalCount?, unreadCount? }, items: Array }` | — | Payload JSON opcional listo para conectar directo desde un backend (también aceptado si se pasa directamente en `notifications`). Cada item del JSON soporta `{ id, read, dismissible, timestamp (ISO-8601 formateado automáticamente según `locale` o texto), banner: { tone, color }, badge: { label, tone, color, bgColor?, textColor?, borderColor? }, title, referenceCode, message, actions: [{ id, label, href, color?, variant? }] }`. Si no se usa `data`, el componente funciona con las props manuales (`notifications`, `totalCount`, `unreadCount`). |
| `onActionClick` / `formatTimestamp` | `function(action, item, event)` / `function(timestamp, rawItem)` | — / formateador ISO automático | Callback global para interceptar acciones de los ítems (ideal con `data` JSON y routers SPA) y formateador opcional para timestamps. |
| `title` | string | `'Notificaciones'` (según `locale`) | Título del header (`Text`). |
| `icon` / `showHeaderIcon` | node \| component / boolean | `undefined` / `Boolean(icon)` | Ícono opcional junto al título del header. |
| `headerExtra` | `ReactNode \| function(ctx) => ReactNode` | — | Contenido libre inyectado en el lado derecho del header, antes de los botones `Marcar leído` y ajustes (ideal para un botón de actualizar o acción rápida). Si es función recibe `{ totalCount, unreadCount, visibleCount, expanded, isLoading, hasMore, onViewAll }`. |
| `subHeader` | `ReactNode \| function(ctx) => ReactNode` | — | Barra secundaria opcional renderizada entre el header y la lista (ideal para filtros con `SegmentedControl`, buscador o botón de actualizar sin envolver el panel). Si es función recibe el mismo contexto que `headerExtra`. |
| `footer` | `ReactNode \| function(ctx) => ReactNode` | — | Contenido libre para el pie del panel. Reemplaza el botón `viewAll` por defecto salvo que se pase `showViewAll={true}` explícitamente (en cuyo caso renderiza `viewAll` seguido de `footer`). Si es función recibe el mismo contexto que `renderFooter`. |
| `renderFooter` | `function(ctx) => ReactNode` | — | Render-prop con control total del pie del panel; recibe `{ totalCount, unreadCount, visibleCount, expanded, isLoading, hasMore, onViewAll, defaultFooter }`, permitiendo reemplazar o componer junto al botón `defaultFooter`. Si devuelve `null`/`false`, oculta el contenedor de footer. |
| `notifications` | array | `[]` | Lista de notificaciones. Cada item acepta: `{ id, category? \| badge?, badgeType?, badgeIcon?, badgeBgColor?, badgeTextColor?, badgeBorderColor?, title?, titleColor?, code?, codeBgColor?, codeTextColor?, codeBorderColor?, message?, markdown?, timestamp?, variant?, read?, dotColor?, readDotColor?, actionLabel?, actionColor?, onAction?, href?, openInNewTab?, actions?, onClick?, dismissible?, bgColor?, borderColor?, textColor? }`. `variant` (`'neutral'` \| `'info'` \| `'success'` \| `'warning'` \| `'danger'`) define el color del punto indicador, el `type` del `Barnner` y el color del enlace de acción. |
| `maxVisible` | number | — | Cantidad máxima de notificaciones visibles antes de mostrar el botón inferior `Ver todas las notificaciones (N) →`. Al hacer clic sin `onViewAll`, expande todas las notificaciones dentro de `ScrollBar` y cambia a `Mostrar menos`. |
| `totalCount` / `unreadCount` | number / number | `notifications.length` / calculado por `read === false` | Contadores opcionales (útil si el backend pagina). |
| `expanded` / `defaultExpanded` / `onExpandedChange` | boolean / boolean / `function(bool)` | — / `false` / — | Control opcional del estado expandido al ver todas las notificaciones. |
| `onViewAll` / `showViewAll` / `viewAllLabel` / `showLessLabel` | `function` / boolean / string \| `(n) => string` / string | — / auto / i18n / i18n | Acción y textos del botón inferior `Ver todas las notificaciones (N) →`. |
| `onMarkAsRead` / `onMarkAllRead` / `allowMarkAsRead` | `function(id, item)` / `function()` / boolean | — / — / `false` | Habilita el botón `✓ Marcar leído` en cada item no leído y el botón `Marcar leído` del header (que se deshabilita automáticamente cuando `unreadCount === 0`, incluso pasando `onMarkAllRead`; sobrescribible vía `markAllButtonProps={{ disabled }}`). Con `allowMarkAsRead={true}` el panel gestiona el estado de lectura internamente sin requerir estado externo. |
| `showMarkAllRead` / `markAllReadLabel` / `markReadLabel` | boolean / string / string | auto / i18n / i18n | Visibilidad y textos de los botones de marcado como leído. |
| `showUnreadBadge` / `unreadBadgeLabel` | boolean / string \| `(n) => string` | `true` / i18n (`'3 nuevas'`) | Muestra el `Chip` de contador junto al título cuando hay no leídas. |
| `onSettingsClick` / `showSettings` / `settingsLabel` | `function` / boolean / string | — / `Boolean(onSettingsClick)` / i18n | Botón de configuración (`Settings` con `ToolTip`) en el header. |
| `onDismiss` / `dismissLabel` / `notificacionCloseText` | `function(id, item)` / string / string | — / `'Quitar notificación'` / `'Quitar'` | Botón `×` (`Button` con `ModalTooltip`) en cada notificación. |
| `width` / `maxHeight` | number \| string / number \| string | `420` / `400` | Ancho del panel y alto máximo de la lista scrolleable con `ScrollBar`. |
| `showArrow` / `arrowAlign` | boolean / `'left'` \| `'center'` \| `'right'` | `false` / `'center'` | Flecha superior estilo popover (para anclar debajo de un botón de campana). |
| `emptyTitle` / `emptyMessage` / `emptyIcon` / `emptyIconSize` / `emptyMinHeight` | — | — / i18n / auto / `46` / `200` | Configuración del estado vacío. |
| `isModal` / `onClose` | boolean / `function` | `false` / — | Renderiza el panel centrado dentro de un overlay modal (`createPortal`, cierre con click afuera o `Escape`). |
| `isLoading` / `loadingType` / `loadingVariant` / `loadingProps` / `skeletonCount` | — | `false` / `'spinner'` / `'default'` / `{}` / `3` | Estado de carga con `Loading` o `Skeleton`. |
| `locale` / `labels` | `'es'` \| `'en'` / object | `'es'` / `{}` | Idioma base y overrides de etiquetas (`title`, `markAllRead`, `markRead`, `settings`, `dismiss`, `viewAll`, `showLess`, `unreadBadge`, `emptyMessage`). |
| Colores del panel y texto | string | — | `bgColor`, `borderColor`, `dividerColor`, `headerBgColor`, `subHeaderBgColor`, `subHeaderBorderColor`, `footerBgColor`, `footerBorderColor`, `titleColor`, `itemTitleColor`, `textColor`, `mutedTextColor`, `iconColor`, `accentColor`, `itemBgColor`, `unreadBgColor`, `itemHoverBgColor`, `itemBorderColor`, `unreadDotColor`, `readDotColor`, `emptyIconColor`, `emptyTextColor`. |
| Colores de chips y botones | string | — | `chipBgColor`, `chipTextColor`, `chipBorderColor` (contador del header), `codeChipBgColor`, `codeChipTextColor`, `codeChipBorderColor` (código por ítem), `actionLinkColor`, `actionLinkHoverBgColor` (enlace con flecha), `actionButtonBgColor`, `actionButtonTextColor`, `actionButtonBorderColor`, `actionButtonHoverBgColor` (defaults compartidos para botones con borde), y overrides granulares por botón: `markAllBgColor`/`markAllTextColor`/`markAllBorderColor`/`markAllHoverBgColor`, `settingsBgColor`/`settingsIconColor`/`settingsBorderColor`/`settingsHoverBgColor`, `viewAllBgColor`/`viewAllTextColor`/`viewAllBorderColor`/`viewAllHoverBgColor`, `markReadTextColor`/`markReadHoverBgColor`, `dismissIconColor`/`dismissHoverBgColor`. |
| Passthroughs a hijos | object | `{}` | `scrollBarProps` (`ScrollBar`), `unreadChipProps` (`Chip` del contador), `codeChipProps` (`Chip` de código), `bannerProps` (`Barnner` de categoría), `markAllButtonProps`, `settingsButtonProps`, `viewAllButtonProps` (`Button`). |
| `className` / `style` / `subHeaderStyle` / `footerStyle` | string / object | `''` / — | Clase y estilos adicionales en el contenedor del panel, barra `subHeader` y pie `footer`. |

**Ejemplos:**
```jsx
// Vacío
<NotificationsPanel notifications={[]} />

// Con descarte controlado por el consumidor
function Example() {
  const [items, setItems] = useState(notifications);
  return (
    <NotificationsPanel
      notifications={items}
      onDismiss={(id) => setItems((prev) => prev.filter((n) => n.id !== id))}
    />
  );
}

// Como modal
<NotificationsPanel notifications={notifications} isModal onClose={() => setOpen(false)} />

// Loading tipo skeleton
<NotificationsPanel notifications={[]} isLoading loadingType="skeleton" skeletonCount={4} />

// Notificación clickeable (navega al hacer click) y con paleta/colores propios
<NotificationsPanel
  notifications={[
    {
      id: 1,
      variant: 'danger',
      title: 'Pago rechazado',
      message: 'No se pudo procesar el pago.',
      onClick: () => navigate('/facturas/00234'),
    },
    {
      id: 2,
      title: 'Con colores propios',
      message: 'Esta tarjeta define su propio bgColor/borderColor/textColor.',
      bgColor: '#ecfdf5',
      borderColor: '#a7f3d0',
      textColor: '#065f46',
    },
  ]}
/>
```

**Notas:** No persiste ni elimina notificaciones por su cuenta — es UI pura (ver regla de separación en `CLAUDE.md`). `onDismiss` solo informa el `id`; el array `notifications` sigue siendo responsabilidad de quien lo use. El contenedor interno aplica `overflow` vía `ScrollBar`, que oculta el track nativo del navegador y muestra un thumb delgado solo mientras se hace hover/scroll. Cada tarjeta es un `Callout` — para personalizar algo no cubierto por las props de `NotificationsPanel` (ej. `linkColor`, `markdownComponents`), usar `Callout` directamente en vez de este componente.

---

### OptionButton

Botón seleccionable/de opción reutilizable de la librería, construido sobre **`Button`**, **`Text`** (`variant="inherit" truncate` con tooltip automático al truncarse) y **`ModalTooltip`**. Pensado para opciones de filtro, selectores tipo lista o pills con ícono, check visual (`✓`), color semántico activo y soporte de íconos declarativos (nombres cortos de Lucide, nombres de `react-icons`, emojis, URLs seguras de imagen o componentes/JSX). Es el componente usado internamente por `MenuPopover` (`schema`) y `CalendarPicker` (`topOptions`).

**Import:**
```jsx
import { OptionButton } from 'anteriority-ui';
// o subpath:
import OptionButton, { OPTION_BUTTON_SIZES, OPTION_BUTTON_ALIGNS } from 'anteriority-ui/screens/components/OptionButton';
```

**Uso básico:**
```jsx
<OptionButton
  label="Caducidad"
  icon="Hourglass"
  color="#f59e0b"
  selected={isActive}
  fullWidth
  onClick={() => setIsActive((v) => !v)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `label` / `children` | node | — | Texto visible renderizado mediante `Text` (`variant="inherit"`). |
| `icon` / `showIcon` / `endIcon` / `iconSize` | `string \| Component \| ReactNode` / boolean / idem / number | — / `true` / — / según `size` | Ícono principal y opcional al final. Acepta nombre corto de Lucide (`'Hourglass'`, `'calendar-days'`), nombre de `react-icons` (`'LuHourglass'`, `'FiBell'`), emoji, URL segura de imagen o componente/elemento React. |
| `selected` | boolean | `false` | Activa el estado seleccionado: aplica la paleta derivada de `color`/`accentColor` y muestra el check (`✓`) si `showCheckIcon` es `true`. |
| `showCheckIcon` / `checkIcon` / `checkIconSize` | boolean / `Component \| ReactNode` / number | `true` / `Check` / según `size` | Controla y personaliza el ícono de check mostrado delante del ícono cuando `selected` es `true`. |
| `alwaysColored` | boolean | `false` | Aplica la paleta de `color` incluso cuando `selected` es `false` (útil para accesos rápidos o botones de acción). |
| `size` | `'small' \| 'medium' \| 'large'` | `'medium'` | Tamaño del botón, tipografía, padding e íconos (`OptionButton.SIZES`). |
| `radius` | `string \| number` | `'9px'` | Radio de borde del botón. |
| `fullWidth` | boolean | `false` | Ocupa el 100% del ancho disponible (alinea a la izquierda por defecto). |
| `align` | `'left' \| 'center'` | `'left'` si `fullWidth`, `'center'` si no | Alineación horizontal del contenido (`OptionButton.ALIGNS`). |
| `truncate` / `truncateTooltip` | boolean / boolean | `true` / `true` | Trunca el texto con puntos suspensivos (`...`) vía `Text` y muestra el texto completo en `ModalTooltip` al hacer hover cuando se recorta (si no se pasó un `tooltip` explícito). |
| `disabled` / `onClick` / `ariaLabel` | boolean / function / string | `false` / — / — | Estado deshabilitado, handler de clic y etiqueta accesible. |
| `tooltip` / `tooltipPosition` / `tooltipBgColor` / `tooltipTextColor` / `tooltipProps` | string / string / string / string / object | — / `'top'` / — | Tooltip explícito con `ModalTooltip`. |
| `color` / `accentColor` | string | `'#6366f1'` | Color semántico principal usado en estado activo (`selected` o `alwaysColored`) para derivar fondo suave, borde, texto e íconos. |
| `bgColor` / `textColor` / `iconColor` / `borderColor` / `hoverBgColor` / `hoverBorderColor` / `hoverTextColor` | string | tokens `--opt-btn-*` | Colores del estado inactivo y hover. |
| `activeBgColor` / `activeTextColor` / `activeIconColor` / `activeBorderColor` / `activeHoverBgColor` / `activeHoverBorderColor` | string | derivados de `color` | Overrides granulares de colores en estado activo. |
| `buttonProps` / `textProps` | object | `{}` | Passthroughs reenviados a los componentes internos `Button` y `Text`. |
| `className` / `style` | string / object | `''` / — | Clase CSS y estilos `sx` adicionales aplicados al `Button`. |

**Ejemplos:**
```jsx
// Lista vertical de filtros en tema oscuro
<OptionButton
  label="Objetivo"
  icon="Target"
  color="#60a5fa"
  selected
  fullWidth
  bgColor="#161b26"
  borderColor="#2a3345"
  textColor="#cbd5e1"
  onClick={handleToggle}
/>

// Acción coloreada sin check
<OptionButton
  label="Hoy"
  icon="Sparkles"
  color="#2563eb"
  alwaysColored
  showCheckIcon={false}
  onClick={goToday}
/>
```

---

### PasswordResetPanel

Panel deslizante (basado en `DrawPanel`) para que un administrador solicite y complete el restablecimiento de contraseña de un usuario, incluyendo lista de solicitudes pendientes, polling de estado y asignación de nueva clave.

**Import:**
```jsx
import PasswordResetPanel from 'screens/components/PasswordResetPanel';
```

**Uso básico:**
```jsx
<PasswordResetPanel isOpen={isOpen} onClose={() => setIsOpen(false)} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `isOpen` | `boolean` | — | Controla si el panel está abierto. |
| `onClose` | `function` | — | Callback al cerrar el panel. |
| `cancelColor` | `string` | `'var(--button-red, #ef4444)'` | Color del botón "Cancelar Espera". |
| `pendingColor` | `{ label, bg, text }` | `{ label: '#b45309', bg: '#fffbeb', text: '#92400e' }` | Colores para el estado "Pending" en la lista de solicitudes. |
| `acceptedColor` | `{ label, bg, text }` | `{ label: '#16a34a', bg: '#f0fdf4', text: '#166534' }` | Colores para el estado "Accepted". |
| `expiredColor` | `{ label, bg, text }` | `{ label: '#ef4444', bg: '#fef2f2', text: '#991b1b' }` | Colores para solicitudes expiradas. |
| `loadingProps` | object | `{}` | Props compartidas por los `Loading` del flujo (`size`, `variant`, `text`, `phrases`, `color`, `className`, etc.); se aplican al final. |
| `waitingLoadingProps` | object | `{}` | Overrides adicionales para el `Loading` de espera de aprobación; prevalecen sobre `loadingProps`. |

**Ejemplos:**
```jsx
<PasswordResetPanel isOpen={false} onClose={() => console.log('close panel')} />
```

**Notas:** Internamente usa el hook `useAdminPasswordReset` (`hooks/useAdminPasswordReset.js`), que llama a `features/password-reset/api.js`. Para que las llamadas de red reales funcionen en una app consumidora hace falta tener configurado `configureApiClient` (`common/api/client.js`); sin esa configuración el panel igual renderiza su UI inicial/carga/error sin fallar.

---

### PasteImageField

Wrapper genérico que agrega la capacidad de pegar (Ctrl+V) una o más imágenes desde el clipboard a **cualquier** campo de texto que se le pase como `children` (`MultilinePlaceholder`, `TextField`, un `<textarea>` plano, etc.), sin acoplar esa lógica a un componente de texto en particular. Si el clipboard pegado contiene al menos una imagen, se previene el paste normal (texto/base64) y se extraen todos los `File` nativos encontrados; si no, el campo recibe el paste normal sin cambios. Una imagen ya pegada antes (mismo archivo) se ignora para no duplicarla. La extracción/preview vive en el hook `usePasteImage` (`common/hooks/usePasteImage.js`), reutilizable también sin este wrapper.

**Import:**
```jsx
import PasteImageField from 'anteriority-ui/screens/components/PasteImageField'; // export default, archivo index.jsx
```

**Uso básico:**
```jsx
<PasteImageField onImagePaste={(files) => files.forEach(saveToStorage)}>
  <MultilinePlaceholder label="Descripción" value={value} onChange={onChange} />
</PasteImageField>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| children | node | — | El campo de texto a envolver (debe aceptar/reenviar `onPaste`, como `MultilinePlaceholder`, `TextField` o un `<textarea>`/`<input>` nativo). |
| onImagePaste | function | — | Callback `(files, event)` invocado cuando se pegan una o más imágenes; `files` es un array de `File` nativos listos para subir o guardar en cualquier storage (un elemento si se pegó una sola imagen). Una imagen ya pegada antes (mismo archivo, detectado por nombre+tamaño+fecha+tipo) se excluye del array. |
| disabled | boolean | `false` | Si es `true`, ignora el paste de imágenes (el campo sigue aceptando paste de texto normal). |
| showPreview | boolean | `true` | Si muestra una miniatura propia por cada imagen pegada, con botón para quitarla individualmente. |
| previewLabel | string | `'Imagen pegada'` | Texto junto a cada miniatura (y `alt` de la imagen). |
| removeLabel | string | `'Quitar imagen'` | `aria-label` del botón de quitar preview. |
| borderColor | string | `'#e2e8f0'` | Color de borde del chip contenedor del preview (miniatura + label + botón de quitar). |
| thumbBorderColor | string | `'#cbd5e1'` | Color de borde propio de la miniatura de la imagen (el `<img>`). |
| labelBgColor | string | `'#dbeafe'` | Color de fondo del chip del label ("Imagen pegada"). |
| labelTextColor | string | `'#1e40af'` | Color de texto del chip del label. |
| ...props | any | — | Cualquier otra prop se pasa al `div` contenedor (`className`, `style`, etc.). |

**Ejemplos:**
```jsx
<PasteImageField onImagePaste={(files) => setLastFiles(files)}>
  <TextField label="Comentario" value={value} onChange={onChange} />
</PasteImageField>
```
```jsx
<PasteImageField showPreview={false} onImagePaste={(files) => files.forEach(uploadFile)}>
  <MultilinePlaceholder label="Notas" rows={3} value={value} onChange={onChange} />
</PasteImageField>
```

**Notas:** No sube ni persiste las imágenes por sí mismo — solo las extrae del clipboard y las entrega vía `onImagePaste` para que el consumidor decida qué hacer (subir a un backend, guardar en `localStorage`/IndexedDB, etc.). Si se pegan varias imágenes a la vez, se extraen todas (ninguna se descarta en silencio). El preview se renderiza con [ImagePastePreview](#imagepastepreview) — el mismo componente que usa `MultilinePlaceholder` — en vez de un chip reimplementado acá; todas las props de color/label de esta tabla se reenvían a ese componente. El hook subyacente `usePasteImage({ onImagePaste, disabled })` (`common/hooks/usePasteImage.js`) puede usarse directamente si se prefiere conectar `onPaste` a mano en vez de usar este wrapper.

---

### PlaceholderButton

Campo de configuración compuesto por un input (numérico, texto o multilínea) más un botón de guardado, con manejo de estado de carga, mensajes de éxito/error y validación.

**Import:**
```jsx
import PlaceholderButton from 'screens/components/PlaceholderButton';
```

**Uso básico:**
```jsx
<PlaceholderButton
  icon={Calendar}
  placeholder="Días"
  unitText="días"
  buttonText="Guardar"
  initialValue="7"
  onSavePromise={(value) => api.save(value)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `icon` | `component` | — | Icono mostrado dentro del input (modo no-multilínea). |
| `tooltipText` | `string` | — | (recibido pero no usado en el render actual). |
| `placeholder` | `string` | — | Placeholder del input. |
| `unitText` | `string` | — | Texto de unidad mostrado junto al input (p. ej. "días"). |
| `buttonText` | `string` | — | Texto del botón de guardar. |
| `hintText` | `string` | — | Texto de ayuda mostrado debajo del input. |
| `disabledHintText` | `string` | — | Texto mostrado cuando `disabled` es `true`. |
| `initialValue` | `string` | `''` | Valor inicial del input (se sincroniza si cambia). |
| `inputType` | `"number"` \| `"text"` \| otros | `'number'` | Tipo de input; determina si el valor se parsea con `parseInt`. |
| `min` | `string` | `"1"` | Atributo `min` del input numérico. |
| `disabled` | `boolean` | `false` | Deshabilita el input y el botón. |
| `multiline` | `boolean` | `false` | Si es `true`, usa un textarea (`InputWithIcon` multilínea) en vez de input simple. |
| `autoCorrect` | `boolean \| object \| 'on' \| 'off'` | `true` | Autocorrección ortográfica en español en modo texto/multilínea (se omite automáticamente cuando `inputType="number"`); pasar `false` para desactivarla. |
| `onSavePromise` | `function` | — | Función que retorna una promesa; se invoca con el valor al guardar. |
| `clearCache` | `function` | — | Callback opcional invocado tras guardar (limpieza de caché). |
| `successMessage` | `string` | — | Mensaje mostrado tras guardar con éxito. |
| `errorMessage` | `string` | — | Mensaje mostrado si `onSavePromise` falla. |
| `validationErrorMsg` | `string` | — | Mensaje mostrado si la validación del valor falla. |
| `clearOnSuccess` | `boolean` | `false` | Si es `true`, limpia el input tras guardar con éxito. |
| `focusColor` | `string` | — | Color de foco (`--placeholderbutton-focus`). |
| `unitBgColor` | `string` | — | Color de fondo del texto de unidad (`--placeholderbutton-unit-bg`). |

**Ejemplos:**
```jsx
<PlaceholderButton
  placeholder="Escribe una nota..."
  buttonText="Guardar nota"
  multiline
  clearOnSuccess
  onSavePromise={fakeSavePromise}
/>

<PlaceholderButton
  {...defaultArgs}
  disabled
  disabledHintText="Esta opción está deshabilitada por ahora."
/>
```

---

### Profile

Encabezado de perfil de usuario para barras superiores/sidebars: avatar, nombre de usuario y botón de edición.

**Import:**
```jsx
import Profile from 'screens/components/Profile/index';
```

**Uso básico:**
```jsx
<Profile username="Ana Gomez" avatarUrl="" onEditClick={() => {}} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `username` | `string` | — | Nombre mostrado junto al avatar. |
| `avatarUrl` | `string` | — | URL de la imagen de avatar (si está vacío, se muestra el fallback con inicial). |
| `onEditClick` | `function` | — | Callback al hacer click en el icono de lápiz. |
| `textColor` | `string` | `'#ffffff'` | Color del texto del nombre y del icono de edición. |

**Ejemplos:**
```jsx
<Profile username="Maria Fernanda Rodriguez Castillo" avatarUrl="" onEditClick={() => {}} />
```

**Notas:** Internamente renderiza `Profile/Avatar` (`UserAvatar`) con `size={35}` fijo, no configurable desde este componente.

---

### Avatar (Profile/Avatar)

Avatar de usuario (basado en MUI `Avatar`) con fallback de inicial y color generado a partir del nombre, estado de carga, indicador de actividad (online/offline) y vista ampliada opcional.

**Import:**
```jsx
import Avatar from 'screens/components/Profile/Avatar/index';
```

**Uso básico:**
```jsx
<Avatar name="Ana Gomez" src="https://i.pravatar.cc/100?img=12" size={48} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `src` | `string` | — | URL de la imagen; si no hay, se muestra la inicial sobre un color generado del `name`. |
| `name` | `string` | `'Usuario'` | Nombre usado para la inicial y el color de fallback. |
| `size` | `number` | `35` | Tamaño (px) del avatar. |
| `editable` | `boolean` | `false` | Si es `true`, envuelve el avatar en un `ModalTooltip` ("Cambiar Foto de Perfil") y muestra un overlay con icono de cámara al hover; el click dispara `onEditClick`. |
| `onEditClick` | `function` | `() => {}` | Callback al hacer click cuando `editable` es `true`. |
| `loading` | `boolean` | `false` | Muestra un spinner (`Loading`) en vez del avatar. |
| `loadingBgColor` | `string` | `'#f3f4f6'` | Fondo circular del avatar mientras carga. |
| `loadingProps` | object | `{}` | Props adicionales para el `Loading` interno (`variant`, `size`, `text`, `phrases`, `color`, `className`, etc.); se aplican al final y pueden sobrescribir `size="small"`. |
| `viewable` | `boolean` | `false` | Si es `true` y hay `src`, permite abrir la imagen en un `AlertModal` a pantalla completa al hacer click. |
| `isActive` | `boolean` \| `null` | `null` | Si no es `null`/`undefined`, muestra un punto de estado (activo/inactivo). |
| `fallbackBgColor` | `string` | — | Color de fondo del fallback (`--avatar-fallback-bg`). |
| `activeStatusColor` | `string` | `'#10b981'` | Color del punto de estado cuando `isActive` es `true`. |
| `inactiveStatusColor` | `string` | `'#ef4444'` | Color del punto de estado cuando `isActive` es `false`. |

**Ejemplos:**
```jsx
<Avatar name="Marta Ruiz" size={64} editable onEditClick={() => console.log('edit avatar clicked')} />

<Avatar name="Ana Gomez" size={48} loading />
```

---

### ScrollBar

Contenedor con scrollbars personalizados (vertical y/u horizontal) que se ocultan automáticamente cuando no hay interacción.

**Import:**
```jsx
import { ScrollBar } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<ScrollBar vertical maxHeight={200}>
  <div>Contenido largo...</div>
</ScrollBar>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | `node` | — | Contenido a scrollear. |
| `vertical` | `boolean` | `true` | Habilita scroll/thumb vertical. |
| `horizontal` | `boolean` | `true` | Habilita scroll/thumb horizontal. |
| `autoHide` | `boolean` | `true` | Si es `false`, los thumbs permanecen siempre visibles. |
| `maxHeight` | `string` \| `number` | — | Altura máxima del área scrolleable. |
| `hideHorizontalTrack` | `boolean` | `false` | Oculta el thumb/track horizontal propio (el scroll sigue funcionando). Lo usa `TableA` cuando muestra su pie de desplazamiento. |
| `hideVerticalTrack` | `boolean` | `false` | Oculta el thumb/track vertical propio (el scroll sigue funcionando). Lo usa `TableA`/`TableB` con `stickyHeader`. |
| `reserveTrackSpace` | `boolean` | `false` | Reserva `padding-right` en el área de scroll para que el thumb vertical no quede superpuesto sobre el contenido (texto/botones). Pensado para listas verticales de tarjetas (lo usa `Frame` cuando `scrollable`); no afecta el ancho de tablas con scroll horizontal porque es opt-in. |
| `scrollAreaRef` | `ref` \| `function` | — | Recibe el elemento del área de scroll interna, para poder leer o mover `scrollLeft`/`scrollTop` desde afuera. |
| `className` | `string` | `''` | Clase adicional para el contenedor raíz. |
| `contentClassName` | `string` | `''` | Clase adicional para el área de scroll interna. |
| `style` | `object` | — | Estilos inline para el contenedor raíz. |

**Ejemplos:**
```jsx
<ScrollBar vertical={false} horizontal autoHide>
  <div style={{ width: '1600px' }}>Contenido muy ancho...</div>
</ScrollBar>
```

**Notas:** Es usado internamente por `TableA` y `TableB` para el scroll horizontal de sus tablas.

---

### SchemaForm

Renderiza un formulario completo a partir de un JSON Schema (+ `uiSchema` opcional), usando los widgets ya existentes de la librería (`Input`, `Checks`, `Swich`, `Selector`, `CalendarPicker`, `FormTextArea`) para cada tipo de campo, en vez de los inputs default de rjsf. Pensado para usarse como `children` de cualquier contenedor (ej. `DrawPanel`): el contenedor no sabe que adentro hay un `SchemaForm`, solo le llega el schema correspondiente a cada caso (login, alta de usuario, etc.).

Es un wrapper de [`@rjsf/core`](https://rjsf-team.github.io/react-jsonschema-form/docs/) — requiere `@rjsf/core` como peer dependency (opcional: solo hace falta instalarlo si se usa este componente). El validador (`@rjsf/validator-ajv8`) ya viene empaquetado como dependency de `anteriority-ui` y se usa por default, así que no hace falta instalarlo ni pasarlo por prop; la prop `validator` queda disponible solo para quien quiera forzar otra versión/implementación.

**Import:**
```jsx
import SchemaForm from '../SchemaForm'; // export default (index.jsx)
```

**Uso básico:**
```jsx
const schema = {
  type: 'object',
  required: ['email', 'password'],
  properties: {
    email: { type: 'string', title: 'Email', format: 'email' },
    password: { type: 'string', title: 'Contraseña' },
  },
};

<SchemaForm
  schema={schema}
  formData={formData}
  onChange={setFormData}
  onSubmit={(data) => login(data)}
  submitText="Ingresar"
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `schema` | object | — | JSON Schema que describe los campos del formulario |
| `uiSchema` | object | — | `uiSchema` de rjsf: qué widget usar por campo (`'ui:widget'`), opciones de cada uno (`'ui:options'`), orden, etc. |
| `formData` | object | — | Valores actuales del formulario (controlado) |
| `validator` | object | validador ajv8 incluido | Validador de rjsf; solo hace falta pasarlo para reemplazar el default empaquetado |
| `widgets` | object | — | Widgets adicionales/override, mergeados sobre los widgets default de `SchemaForm` |
| `fields` | object | — | `fields` custom de rjsf (para `ObjectField`/`ArrayField` a medida) |
| `formId` | string | — | `id` del `<form>`; útil para disparar el submit desde un botón externo (ej. el footer de `DrawPanel`) |
| `onChange` | function | — | `(formData, rjsfEvent) => void`, en cada cambio de cualquier campo |
| `onSubmit` | function | — | `(formData, rjsfEvent) => void`, al enviar el formulario válido |
| `onError` | function | — | Callback de errores de validación de rjsf. Si no se pasa, `SchemaForm` no imprime `Form validation failed` en la consola y muestra los errores inline junto a cada campo. |
| `showSubmitButton` | boolean | `true` | Si no hay `children`, muestra un botón de submit (`Button` primario) |
| `submitText` | string | `'Enviar'` | Texto del botón de submit default |
| `disabled` | boolean | `false` | Deshabilita todos los campos |
| `readonly` | boolean | `false` | Vuelve todos los campos de solo lectura |
| `noHtml5Validate` | boolean | `true` | Desactiva la validación nativa del navegador (el globo "Incluye un signo @…"). La validación la hace el JSON Schema y el error sale inline bajo cada campo (incluyendo `TextareaWidget`, `SelectWidget`, `DateWidget`, etc.). |
| `errorMessages` | object | — | Pisa los mensajes por defecto en español. Clave = keyword de ajv (`required`, `minimum`, `minLength`, `pattern`…) o `format:<nombre>` (ej. `format:email`); valor = string o `(params) => string`. |
| `errorColor` | string | — | Color del texto de error inline en widgets sin helper nativo de MUI (`--schemaform-error-color`). |
| `requiredColor` | string | `'red'` | Color del indicador `**` en todos los campos marcados como `required` en el JSON Schema (`--schemaform-required-color`; también configurable por campo vía `'ui:options': { requiredColor }`). |
| `transformErrors` | function | — | `transformErrors` de rjsf; se aplica después de traducir los mensajes. |
| `inputVariant` | `'outlined'` \| `'underline'` | — | Variante de todos los campos de texto/número/email/contraseña (`'underline'` = solo la línea inferior, sin caja). Un campo puede pisarla con `'ui:options': { variant }`; la línea se recolorea con `'ui:options': { lineColor, lineFocusColor }`. No afecta a `Selector`, `CalendarPicker` ni al resto de widgets. |
| `fileUploadComponent` | `'FileWidget' \| 'FileDropZone' \| 'PasteImageField'` | `'FileWidget'` | Componente por defecto usado por `FileWidget` para campos `format: 'data-url'` cuando se elige por nombre (también configurable por campo con `'ui:widget': 'FileDropZone'` o `'ui:options': { component: 'FileDropZone' }`). |
| `autoCorrect` | boolean \| object \| `'on'` \| `'off'` | `true` | Autocorrección ortográfica en español en los campos de texto y textarea del formulario; pasar `false` para desactivarla globalmente o por campo con `'ui:options': { autoCorrect: false }` (ver [common/autocorrect y useSpanishAutocorrect](#commonautocorrect-y-usespanishautocorrect)). |
| `fieldGap` | string | `'1.25rem'` | Espacio vertical entre campos (cualquier valor CSS: `'2rem'`, `'24px'`). En `DrawPanel` se pasa con `schemaFormProps={{ fieldGap: '2rem' }}`. |
| `showErrorList` | boolean \| `'top'` \| `'bottom'` | `false` | Lista de errores de rjsf arriba/abajo del form. Por defecto se muestran solo inline. |

**Validación numérica:** el widget de `number`/`integer` toma `minimum`, `maximum`, `exclusiveMinimum/Maximum` y `multipleOf` del schema. Siempre bloquea letras al tipear; si `minimum >= 0` también bloquea el signo `-` (ej. `edad: { type: 'integer', minimum: 0, maximum: 120 }`). `integer` no admite decimales.
| `className` | string | `''` | Clase adicional en el `<form>` |
| `style` | object | — | Estilos inline en el `<form>` |
| `children` | node | — | Si se define, reemplaza el botón de submit default (ej. para poner acciones propias, o nada si los botones ya los provee un contenedor externo como `DrawPanel`) |

**Widgets incluidos** (seleccionables desde `uiSchema` con `'ui:widget': '<Nombre>'`; además de los nombres `*Widget` clásicos, todos aceptan el **nombre exacto del componente** de AnteriorityUI como `'Chip'`, `'OptionButton'`, `'Badge'`, `'Barnner'`, `'SegmentedControl'`, `'FileDropZone'`, `'PasteImageField'`, `'HoursPicker'`, `'EmojiPicker'`, `'Search'`, `'ToggleCard'`, `'CalendarPicker'`, `'ColorPicker'`, `'Slider'`, `'Selector'`, `'Swich'`, `'Checks'`, `'Callout'`, `'AudioRecorder'`):

| Widget (y alias por nombre de componente) | Usa | Tipo de campo típico |
|---|---|---|
| `TextWidget` / `Input` | `Input` | `string` (default) |
| `NumberWidget` | `Input` (`numeric`) | `number` / `integer` (default) |
| `TextareaWidget` / `FormTextArea` | `FormTextArea` | `string` largo (ej. `'ui:widget': 'TextareaWidget'`) |
| `CheckboxWidget` / `SwitchWidget` / `Swich` / `Switch` | `Swich` (con `showIcons`: ✓ / ✗ en el thumb) | `boolean` (default) |
| `ChecksWidget` / `Checks` | `Checks` | `boolean` con el look de checkbox tachable |
| `ToggleCardWidget` / `ToggleCard` | `ToggleCard` + `Swich` | `boolean` como tarjeta interactiva con título, descripción e ícono (acepta nombre de ícono string en `ui:options.icon`) |
| `CheckboxesWidget` | `Checks` (uno por opción) | `array` de `string` con `enum` + `uniqueItems` |
| `ChipWidget` / `Chip` | `Chip` | Selección única (`string` con `enum`/`oneOf`), múltiple (`array` con `uniqueItems`), tags libres o chip decorativo (`when` + `text`) |
| `OptionButtonWidget` / `OptionButton` | `OptionButton` | Selección única o múltiple con check `✓`, íconos por nombre (`optionMeta`), colores, `includeAllOption` y grilla opcional (`columns`) |
| `SegmentedControlWidget` / `SegmentedControl` | `SegmentedControl` | `string` con `enum`/`oneOf` como selector segmentado (soporta íconos por nombre en `optionMeta`, `fullWidth`, `size` y colores) |
| `SelectWidget` / `Selector` | `Selector` | `string` con `enum` (default cuando hay `enum`) |
| `SearchWidget` / `Search` | `Search` | Búsqueda libre (`freeSolo`) o con autocompletado sobre `enum`/`oneOf` |
| `RadioWidget` / `Radio` | `RadioGroup` + `Radio` | `string` con `enum` + `'ui:widget': 'radio'` |
| `DateWidget` / `CalendarPicker` | `CalendarPicker` | `string` con `format: 'date'`; reenvía `minDate`/`maxDate`, `daysSchema`, `availableYears`, `availableMonths`, `loading`, `onVisibleMonthChange` y `onLoadMonth` |
| `DateRangeWidget` / `DateRange` / `CalendarRange` | `CalendarPicker` (`range`) | Rango de fechas `{ start, end }` |
| `HoursPickerWidget` / `HoursPicker` / `TimeWidget` | `HoursPicker` | `string` con `format: 'time'` o `'ui:widget': 'HoursPicker'` (`format24h`, `range`) |
| `EmojiPickerWidget` / `EmojiPicker` | `EmojiPicker` | `string` para elegir emoji o ícono |
| `ColorWidget` / `ColorPicker` | `ColorPicker` | `string` con `format: 'color'` |
| `RangeWidget` / `Slider` | `Slider` | `number` / `integer` con `'ui:widget': 'range'` |
| `FileDropZoneWidget` / `FileDropZone` | `FileDropZone` + `ImagePastePreview` / `Chip` | `string` o `array` con `format: 'data-url'` para subir imágenes/archivos por arrastre, click o Ctrl/Cmd+V (acepta `onUploadFile(file)` para subir a API/storage) |
| `PasteImageWidget` / `PasteImageField` | `PasteImageField` + `FormTextArea` | Texto o imagen pegada con `Ctrl+V` |
| `FileWidget` | botón de subida + `ImagePastePreview` (o delega por nombre vía `'ui:options': { component: 'FileDropZone' \| 'PasteImageField' }` / `fileUploadComponent`) | `string` o `array` con `format: 'data-url'` |
| `AudioWidget` / `AudioRecorder` | `AudioRecorder` (de `MediaViewer`) + reproductor de audio | `string` o `array` con `format: 'data-url'` + `'ui:widget': 'AudioWidget'` |
| `NoteWidget` / `Callout` | `Callout` | Decorativo condicional (`when`, `title`, `text`, `icon` como componente o string) |
| `BadgeWidget` / `Badge` | `Badge` | Decorativo condicional (`when`, `badgeLabel`, `text`, `icon` como componente o string) |
| `BarnnerWidget` / `Barnner` | `Barnner` | Píldora de estado decorativa (`type`, `text`, `when`, `icon` como componente o string) |
| `EmailWidget` / `URLWidget` | `Input` (`type="email"`/`"url"`) | `string` con `format: 'email'` / `format: 'uri'` |
| `PasswordWidget` | `Input` (`type="password"`) | `string` con `'ui:widget': 'password'` |

**Columnas:** por defecto los campos van en cascada (una columna). Con `'ui:options': { columns: N }` en el `uiSchema` del objeto (en la raíz: `uiSchema={{ 'ui:options': { columns: 2 } }}`) se reparten en N columnas.
- `columnFlow: 'row'` (default) llena de izquierda a derecha, fila por fila; `columnFlow: 'column'` llena columna por columna (10 campos en 2 columnas → los primeros 5 a la izquierda y los otros 5 a la derecha).
- Cada campo puede ocupar varias columnas con `'ui:options': { colSpan: N | 'full' }` (solo con `columnFlow: 'row'`); sirve para campos anchos como una dirección o notas.
- Responsive según el ancho del propio formulario (no del viewport): por debajo de 520px vuelve a una columna. `fieldGap` controla el espacio entre filas y columnas. Aplica a cada objeto, incluidos los anidados.

**Texto junto al switch:** por defecto el switch de un `boolean` va solo. Con `'ui:options': { labelPosition: 'top' | 'right' | 'left' }` muestra el `title` del campo (o `text` si se pasa) arriba, a la derecha o a la izquierda. También acepta `textColor`, `activeColor` e `inactiveColor`.

**Textos y badges entre campos:** `NoteWidget` (usa `Callout`) y `BadgeWidget` (usa `Badge`) son campos decorativos: se declaran en el schema como un `string` más, no guardan valor ni validan, y se dibujan en su posición. `ui:options`: `variant` (`info`/`warning`/`danger`/`success`/`neutral`), `title`, `text`, `badgeLabel`, `icon`, `when` y colores (`bgColor`, `textColor`, `iconColor`, `borderColor`, `labelColor`, `valueColor`). `text`, `title` y `when` aceptan funciones de `formData` para mostrarse según lo ingresado:

```js
avisoMenor: { type: 'string' }
// uiSchema
avisoMenor: { 'ui:widget': 'NoteWidget', 'ui:options': {
  variant: 'warning',
  when: (d) => d.edad < 18,
  text: (d) => `Con ${d.edad} años se requiere un tutor.`,
} }
```

Stories: `TextosYBadgesEntreCampos`, `TextosYBadgesEnDrawPanel` y `TextosYBadgesPersonalizados` (todas las variantes, colores propios, íconos de lucide, badges con label + valor y textos dinámicos según `formData`).

**Nota sobre `boolean`:** `Checks` tacha el label al marcarlo (pensado para listas de permisos/to-do), lo cual se ve mal en un campo booleano suelto de formulario. Por eso el widget registrado como `CheckboxWidget` (el que rjsf usa por default para todo `boolean`) es en realidad un `Swich`; para el look de checkbox clásico hay que pedirlo explícito con `'ui:widget': 'ChecksWidget'`.

**Nota sobre archivos (`FileWidget`):** el valor que entrega `onChange` es un data-URL en base64 (string), o un array de data-URLs si el campo es `array`/`'ui:options': { multiple: true }` — no un `File` nativo del browser. Restringir el tipo de archivo con `'ui:options': { accept: 'image/*' }` (mismo formato que el atributo HTML `accept`). El preview reusa `ImagePastePreview` (el mismo chip que usan `PasteImageField`/`MultilinePlaceholder`).

**Nota sobre audio (`AudioWidget`):** graba audio desde el micrófono (necesita permiso del navegador y `localhost`/HTTPS). El flujo es grabar → escuchar → **Guardar audio**: recién al guardar se escribe el valor, que queda como data-URL en base64 (ej. `data:audio/webm;base64,...`), igual que `FileWidget` — no un `File`/`Blob`. Lo ya guardado se muestra con el reproductor de audio y un botón para eliminarlo; con `multiple` se pueden acumular varias grabaciones, y sin `multiple` el grabador desaparece mientras haya una guardada. En modo `disabled`/`readonly` solo se muestra lo guardado. Las opciones del grabador se pasan vía `'ui:options'` con los mismos nombres que las props del `AudioRecorder`: `maxDurationSeconds` (default 300; `0`/`null` = sin límite), `audioBitsPerSecond` (default 32000, voz), `recordLabel`/`stopLabel`/`discardLabel`/`sendLabel` (default `'Guardar audio'`)/`sendingLabel`, más `removeLabel` (`'Eliminar audio'`), los colores `bgColor`/`borderColor`/`textColor`/`accentColor`/`recordingColor`/`errorColor`/`iconBgColor`, y `senderName`/`senderAvatar`/`avatarBgColor`/`avatarTextColor` para identificar quién graba con un `Avatar` en lugar del ícono de música (ver `MediaViewer`). El audio guardado lo muestra [RenderJsonSchema](#renderjsonschema) directamente con el reproductor.

**Nota sobre theming de `ColorWidget`/`RadioWidget`/`RangeWidget`:** estos tres widgets no tienen ninguna prop de color directa en `SchemaForm` — `widgets.jsx` no inyecta un theme global a los widgets internos. Para tematizarlos hay que pasar las props de color del componente subyacente vía `'ui:options'` en el campo correspondiente del `uiSchema`, igual que `accept`/`multiple` en `FileWidget`:
- `ColorWidget` → `'ui:options': { bgColor, textColor, borderColor, accentColor }` (mismas props que acepta `ColorPicker`, incluido el popover).
- `RadioWidget` → `'ui:options': { color }` (prop `color` de `RadioGroup`/`Radio` de MUI: `'primary'` / `'secondary'` / etc., no un hex libre).
- `RangeWidget` → `'ui:options': { accentColor }` (prop `accentColor` de `Slider`, sí acepta hex).

Sin `ui:options`, los tres quedan con la paleta default de su componente (no heredan ningún color del resto del formulario).

**Schema de referencia completo:** este `schema` + `uiSchema` ejercitan todos los tipos/formatos que `SchemaForm` sabe interpretar — útil como plantilla para armar uno propio o para ver de un vistazo qué forma de JSON Schema produce cada widget.

```js
const schema = {
  type: 'object',
  required: ['nombre', 'email'],
  properties: {
    nombre: {
      type: 'string',
      title: 'Nombre',
      minLength: 2,
      maxLength: 50,
      description: 'Texto corto → TextWidget (Input)',
    },
    bio: {
      type: 'string',
      title: 'Biografía',
      description: 'Texto largo → TextareaWidget si se pide en uiSchema (FormTextArea)',
    },
    edad: {
      type: 'integer',
      title: 'Edad',
      minimum: 18,
      maximum: 99,
      description: 'number/integer → NumberWidget (Input numeric)',
    },
    email: {
      type: 'string',
      format: 'email',
      title: 'Email',
      description: "format: 'email' → EmailWidget (Input type=email)",
    },
    password: {
      type: 'string',
      title: 'Contraseña',
      description: "ui:widget: 'password' → PasswordWidget (Input type=password)",
    },
    sitioWeb: {
      type: 'string',
      format: 'uri',
      title: 'Sitio web',
      description: "format: 'uri' → URLWidget (Input type=url)",
    },
    activo: {
      type: 'boolean',
      title: 'Cuenta activa',
      default: true,
      description: 'boolean (default) → CheckboxWidget, que en SchemaForm es un Swich',
    },
    recibirNotificaciones: {
      type: 'boolean',
      title: 'Recibir notificaciones',
      description: "boolean + ui:widget: 'ChecksWidget' → look de checkbox clásico (Checks)",
    },
    pais: {
      type: 'string',
      title: 'País',
      enum: ['ar', 'uy', 'br'],
      description: 'string + enum → SelectWidget (Selector, single-select)',
    },
    plan: {
      type: 'string',
      title: 'Plan',
      enum: ['free', 'pro', 'enterprise'],
      description: "string + enum + ui:widget: 'radio' → RadioWidget (RadioGroup + Radio)",
    },
    roles: {
      type: 'array',
      title: 'Roles',
      items: { type: 'string', enum: ['admin', 'editor', 'viewer'] },
      minItems: 1,
      uniqueItems: true,
      description: "array de enum + ui:widget: 'CheckboxesWidget' → selección múltiple (Checks)",
    },
    nacimiento: {
      type: 'string',
      format: 'date',
      title: 'Fecha de nacimiento',
      description: "format: 'date' + ui:widget: 'DateWidget' → CalendarPicker",
    },
    avatar: {
      type: 'string',
      format: 'data-url',
      title: 'Foto de perfil',
      description: "format: 'data-url' → FileWidget, un solo archivo (data-URL en base64)",
    },
    adjuntos: {
      type: 'array',
      title: 'Archivos adjuntos',
      items: { type: 'string', format: 'data-url' },
      description: "array de format: 'data-url' → FileWidget con multiple=true (detectado solo por rjsf)",
    },
    colorFavorito: {
      type: 'string',
      format: 'color',
      title: 'Color favorito',
      default: '#2563eb',
      description: "format: 'color' → ColorWidget (ColorPicker)",
    },
    satisfaccion: {
      type: 'integer',
      title: 'Satisfacción',
      minimum: 0,
      maximum: 10,
      default: 5,
      description: "number/integer + ui:widget: 'range' → RangeWidget (Slider), min/max desde minimum/maximum",
    },
    direccion: {
      type: 'object',
      title: 'Dirección',
      properties: {
        calle: { type: 'string', title: 'Calle' },
        ciudad: { type: 'string', title: 'Ciudad' },
        codigoPostal: {
          type: 'string',
          title: 'Código postal',
          pattern: '^[0-9]{4,6}$',
        },
      },
      required: ['calle', 'ciudad'],
      description: 'object anidado → ObjectFieldTemplate, recursivo (cada property usa su propio widget)',
    },
  },
};

const uiSchema = {
  bio: { 'ui:widget': 'TextareaWidget' },
  password: { 'ui:widget': 'password' },
  recibirNotificaciones: { 'ui:widget': 'ChecksWidget' },
  roles: {
    'ui:widget': 'CheckboxesWidget',
    'ui:options': {
      enumOptions: [
        { value: 'admin', label: 'Admin' },
        { value: 'editor', label: 'Editor' },
        { value: 'viewer', label: 'Viewer' },
      ],
    },
  },
  plan: { 'ui:widget': 'radio', 'ui:options': { color: 'secondary' } },
  nacimiento: { 'ui:widget': 'DateWidget' },
  avatar: { 'ui:options': { accept: 'image/*' } },
  adjuntos: { 'ui:options': { multiple: true } },
  colorFavorito: { 'ui:options': { bgColor: '#1e293b', textColor: '#f1f5f9', borderColor: '#334155' } },
  satisfaccion: { 'ui:widget': 'range', 'ui:options': { accentColor: '#f97316' } },
};

<SchemaForm schema={schema} uiSchema={uiSchema} formData={formData} onChange={setFormData} onSubmit={handleSave} />
```

**Ejemplos:**
```jsx
// Formulario de perfil con textarea, select y fecha, dentro de un DrawPanel
const schema = {
  type: 'object',
  required: ['nombre'],
  properties: {
    nombre: { type: 'string', title: 'Nombre' },
    bio: { type: 'string', title: 'Biografía' },
    pais: { type: 'string', title: 'País', enum: ['ar', 'uy', 'br'] },
    nacimiento: { type: 'string', title: 'Fecha de nacimiento', format: 'date' },
  },
};

const uiSchema = {
  bio: { 'ui:widget': 'TextareaWidget' },
  pais: {
    'ui:options': {
      enumOptions: [
        { value: 'ar', label: 'Argentina' },
        { value: 'uy', label: 'Uruguay' },
        { value: 'br', label: 'Brasil' },
      ],
    },
  },
};

<DrawPanel isOpen={open} onClose={handleClose} title="Editar perfil" showActions formId="profile-form" onConfirm={() => {}}>
  <SchemaForm
    formId="profile-form"
    schema={schema}
    uiSchema={uiSchema}
    formData={formData}
    onChange={setFormData}
    onSubmit={handleSave}
    showSubmitButton={false}
  />
</DrawPanel>
```

**Notas:** El validador (`@rjsf/validator-ajv8`) viene empaquetado como dependency de `anteriority-ui` y se usa por default — no hace falta instalarlo ni pasarlo por prop; `validator` solo sirve para forzar otra implementación. Los widgets propios pueden extenderse o pisarse por campo vía la prop `widgets` (se mergean sobre los default) sin perder el resto. Al igual que el resto de componentes con `children` libre, no se acopla a `DrawPanel` ni a ningún contenedor — cualquier componente puede envolverlo. `templates.ButtonTemplates.SubmitButton` está pisado con un componente que no renderiza nada: `@rjsf/core` agrega su propio botón de submit nativo (sin estilo) además de cualquier `children`/botón que se le pase al `<Form>`, así que sin ese override quedarían dos submits — el de `SchemaForm` y el default de rjsf.

---

### ProgressLine

Línea de progreso: una pista con un relleno que avanza de 0 a 100 con animación. Continua o punteada (`- - - - -`), horizontal o vertical. Es la pieza que usa `Stepper` para los conectores entre pasos y la barra del resumen compacto; sirve también como barra de progreso o separador con avance.

**Import:**
```jsx
import { ProgressLine } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<ProgressLine progress={40} />
<ProgressLine lineStyle="dashed" progress={70} />
<div style={{ height: 160 }}><ProgressLine orientation="vertical" progress={50} /></div>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `progress` | `number` | `0` | Avance de 0 a 100 (se limita a ese rango); el relleno se anima al cambiar. |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Horizontal ocupa el ancho del contenedor; vertical el alto (el padre lo define con `height`/`flex` vía `className` o `style`). |
| `lineStyle` | `'solid' \| 'dashed'` | `'solid'` | Continua o punteada. |
| `thickness` | `number` | `4` (`2` si `dashed`) | Grosor en px. |
| `dash` / `gap` | `number` | `6` / `5` | Solo `dashed`: largo de cada raya y del hueco, en px. |
| `trackColor` | `string` | `'#dbe7fb'` | Color de la pista (la parte sin avanzar). |
| `fillColor` | `string` | `'#0284c7'` | Color del relleno (la parte avanzada). |
| `as` | `string` | `'span'` | Etiqueta renderizada (`'li'` para usarla dentro de una lista). |
| `aria-label` | `string` | — | Si se pasa, la línea se expone como `progressbar` (`aria-valuenow`); si no, es decorativa (`aria-hidden`). |
| `className`, `style` | | | Clase / estilos extra. |

**Notas:** el relleno se revela con `clip-path` (no con `scale`) para no deformar las rayas.

---

### QRCode

Genera un código QR funcional (SVG) a partir de un texto o URL. Soporta logo central, tres estilos de módulo, colores configurables y descarga como PNG/SVG.

**Import:**
```jsx
import { QRCode } from 'anteriority-ui';
```

**Uso básico:**
```jsx
<QRCode value="https://example.com" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | string | `''` | Contenido a codificar (URL, texto, `WIFI:...`). Vacío no renderiza nada |
| `size` | number | `200` | Lado en px |
| `level` | `'L'`, `'M'`, `'Q'`, `'H'` | `'M'` | Corrección de errores (con `logo` se fuerza `'H'`) |
| `margin` | number | `2` | Quiet zone, en módulos |
| `moduleStyle` | `'square'`, `'rounded'`, `'dots'` | `'square'` | Forma de los módulos (los 3 ojos de las esquinas siempre son cuadrados) |
| `logo` | string, elemento o función | — | Logo centrado: URL/data URI, un elemento React (ícono de `lucide-react` / `react-icons`, [Avatar](#avatar), etc.) o una función `(px) => nodo` que recibe el lado real en px (útil para que `Avatar` use `size={px}`) |
| `logoBgColor` | string | el de `bgColor` | Fondo de la placa detrás del logo |
| `logoRatio` | number | `0.22` | Fracción del lado que ocupa el logo (máx. 0.3) |
| `downloadable` | boolean | `false` | Muestra botones "Descargar PNG / SVG" |
| `fileName` | string | `'qr'` | Nombre base del archivo descargado |
| `onError` | function | — | Se llama si el contenido es demasiado largo o falla la descarga |
| `fgColor` | string | `#000000` | Color de los módulos |
| `bgColor` | string | `#ffffff` | Color de fondo |
| `borderColor` | string | `#d1d5db` | Color del borde del marco (`--qr-border`) |
| `borderWidth` | number | `1` | Grosor del borde, en px |
| `borderRadius` | number | `12` | Radio de las esquinas del marco, en px |
| `padding` | number | `12` | Espacio entre el borde y el QR, en px |
| `frameBgColor` | string | `#ffffff` | Fondo del marco (visible alrededor del QR cuando hay `padding`) |
| `buttonBgColor`, `buttonTextColor`, `buttonBorderColor` | string | los de `Button` | Colores de los botones de descarga (mapean a `color`, `style.color` y `borderColor` de [Button](#button)) |
| `buttonProps` | object | — | Props extra para ambos `Button` (ej. `variant`, `size`) |
| `errorColor` | string | `#b91c1c` | Color del mensaje de error |
| `loadingColor` | string | gris del `Skeleton` | Fondo de la capa de carga |
| `overlayTextColor` | string | `#111827` | Color del texto de `blurOverlay` |
| `loading` | boolean | `false` | Estado de carga: muestra un shimmer sobre el QR (sin `value` también reserva el espacio) y oculta los botones de descarga |
| `blurred` | boolean | `false` | Difumina el QR con transición (ej. QR oculto/expirado hasta que el usuario lo revele) |
| `blurAmount` | number | `8` | Intensidad del difuminado, en px |
| `blurOverlay` | node | — | Contenido centrado sobre el QR difuminado (texto o botón "Mostrar") |
| `visible` | boolean | `true` | Al pasar a `false` reproduce la animación de salida y luego desmonta; al volver a `true` reproduce la de entrada |
| `animation` | `'scale'`, `'fade'`, `'slide'`, `'none'` | `'scale'` | Tipo de animación de entrada/salida |
| `animationDuration` | number | `300` | Duración en ms (también de la transición del difuminado) |
| `onExited` | function | — | Se llama cuando termina la animación de salida |
| `className`, `style`, `aria-label` | — | — | Estándar |

**Ejemplos:**
```jsx
<QRCode value="https://example.com" moduleStyle="dots" fgColor="#4f46e5" downloadable fileName="mi-qr" />
<QRCode value="https://example.com" logo="/logo.png" size={260} />
```

**Notas:** Depende de la librería `qrcode` (solo calcula la matriz); el SVG lo dibuja el componente. Para que un QR con colores sea escaneable, mantené buen contraste y `fgColor` más oscuro que `bgColor`. El PNG exportado usa 4x la resolución de `size`; un `logo` de imagen de otro origen sin CORS puede impedir la exportación PNG (el SVG funciona igual). Los logos de tipo elemento/función se renderizan dentro de un `foreignObject` y al exportar se copian sus estilos computados; las imágenes externas dentro de ellos (ej. `Avatar` con `src` remoto) pueden no aparecer en el PNG — usar iniciales/íconos o un data URI.

---

### RenderJsonSchema

Renderizador declarativo a partir de un JSON Schema sin dependencia de `@rjsf/core`:
- **Solo lectura (`editable={false}`, default)**: recorre `schema.properties` y muestra cada valor de `formData` con `Text` (o `MediaViewer` para `format: 'data-url'`), resolviendo `title`, `enum`/`enumNames`, `oneOf`/`anyOf`, `boolean`, `format: 'date'`/`'date-time'` y rangos `{ start, end }`.
- **Modo interactivo (`editable={true}`)**: renderiza controles editables usando únicamente componentes de la librería (`Search`, `OptionButton`, `CalendarPicker` simple o rango con sub-inputs `Desde`/`Hasta`, `Selector`, `Swich`, `Checks`, `Input` y `Text`). Reutilizado internamente por `Filter`.

Tolera datos guardados por un widget roto o una versión vieja: en lugar de romper o mostrar `"[object Object]"`, ese campo se muestra vacío (`"Sin datos"` por default).

**Import:**
```jsx
import RenderJsonSchema from '../RenderJsonSchema'; // export default (index.jsx)
```

**Uso básico (solo lectura y editable):**
```jsx
const schema = {
  type: 'object',
  properties: {
    nombre: { type: 'string', title: 'Nombre', widget: 'search', placeholder: 'Buscar por nombre o ID...' },
    estado: {
      type: 'string',
      title: 'Estado',
      widget: 'chips',
      includeAllOption: true,
      oneOf: [
        { const: 'activo', title: 'Activo' },
        { const: 'pendiente', title: 'Pendiente' },
      ],
    },
    fechaCreacion: { type: 'object', title: 'Fecha de creación', format: 'date-range' },
    pais: { type: 'string', title: 'País', enum: ['ar', 'uy', 'br'], enumNames: ['Argentina', 'Uruguay', 'Brasil'] },
  },
};

// Solo lectura
<RenderJsonSchema schema={schema} formData={{ nombre: 'Jane', estado: 'activo', pais: 'ar' }} />

// Interactivo / editable
<RenderJsonSchema schema={schema} formData={filters} editable onChange={setFilters} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `schema` | object | — | JSON Schema (`properties`, `title`, `enum`/`enumNames`, `oneOf`/`anyOf`, `options`, `format`, `widget` / `ui.widget` / `x-ui.widget`: `'search' \| 'chips' \| 'select' \| 'date' \| 'date-range' \| 'switch' \| 'checkbox'`, `includeAllOption`, `allOptionLabel`, `showRangeInputs`, `startPlaceholder`, `endPlaceholder`, `placeholder`, `hidden`). |
| `formData` | object | — | Datos actuales a mostrar o editar; si falta una key en modo lectura se muestra `emptyText`. |
| `editable` | boolean | `false` | Activa el modo interactivo con controles de `anteriority-ui` (`Search`, `OptionButton`, `CalendarPicker`, `Selector`, `Swich`, `Checks`, `Input`). |
| `onChange` | `(nextFormData, meta) => void` | — | Callback emitido en modo `editable` al modificar cualquier campo (`meta: { key, value, propSchema }`). |
| `disabled` | boolean | `false` | Deshabilita todos los controles en modo `editable`. |
| `emptyText` | string | `'Sin datos'` | Texto para un campo sin valor en modo lectura. |
| `showTitle` | boolean | `true` | Muestra `schema.title` como encabezado superior cuando existe. |
| `bordered` | boolean | `true` | Si `true`, envuelve los campos en un panel con fondo/borde propio. |
| `bgColor` / `textColor` / `labelColor` / `borderColor` / `mutedTextColor` / `accentColor` | string | tema claro (`accentColor: '#2563eb'`) | Paleta base del componente propagada a `MediaViewer` y controles editables. |
| `inputBgColor` / `inputBorderColor` / `inputTextColor` / `chipBgColor` / `chipTextColor` / `chipBorderColor` | string | derivados del tema | Overrides opcionales de colores para inputs y chips `OptionButton` en modo `editable`. |
| `inputProps` / `searchProps` / `selectorProps` / `calendarProps` / `optionButtonProps` / `switchProps` | object | `{}` | Passthroughs hacia cada control interno en modo `editable`. |
| `className` | string | `''` | Clase adicional en el contenedor raíz. |
| `style` | object | — | Estilos inline en el contenedor raíz. |

**Ejemplos:**
```jsx
// object anidado → recursión (mismo componente, con indentación); array de enum → labels unidos por coma
const schema = {
  type: 'object',
  properties: {
    roles: {
      type: 'array',
      title: 'Roles',
      items: { type: 'string', enum: ['admin', 'editor'], enumNames: ['Admin', 'Editor'] },
    },
    direccion: {
      type: 'object',
      title: 'Dirección',
      properties: {
        calle: { type: 'string', title: 'Calle' },
        ciudad: { type: 'string', title: 'Ciudad' },
      },
    },
  },
};

<RenderJsonSchema
  schema={schema}
  formData={{ roles: ['admin', 'editor'], direccion: { calle: 'Av. Siempre Viva 742', ciudad: 'Springfield' } }}
/>
```

**Notas:** No usa ningún widget de `SchemaForm` ni acepta `uiSchema` — el mapeo de presentación (enum→label, boolean→Sí/No, fecha formateada `dd/MM/yyyy` con `date-fns`) está fijo y se resuelve solo con lo que ya describe el `schema`. Layout en una sola columna: cada campo es una fila (label en mayúsculas chico arriba, valor grande abajo) separada de la siguiente por una línea divisoria, todo dentro de un único panel — así es naturalmente responsive, sin media queries. Un `object` anidado recorre el mismo componente dentro de la fila del campo padre (sin repetir panel/borde), heredando los mismos props de color. Para `format: 'data-url'` (archivo/imagen, single o array) cada valor se renderiza con `MediaViewer` (detecta imagen/video/audio/PDF/archivo genérico solo), no con un `<img>` a mano; `bgColor`/`textColor`/`borderColor` se propagan también a ese `MediaViewer` interno (usa sus propios tokens CSS, no los hereda solo). Los colores son light por default (como el resto de la librería); para un panel oscuro (ej. para integrarlo en un contenedor con tema oscuro) usar `bgColor`/`textColor`/`labelColor`/`borderColor` en vez de CSS global, siguiendo la convención de props de color del resto de componentes — ver [Convención: props de color](#convención-props-de-color) en CLAUDE.md.

---

### SegmentedControl

Selector segmentado tipo pastilla (`radiogroup` accesible) para alternar entre un conjunto acotado de opciones mutuamente excluyentes (modos de vista, unidades de tiempo, filtros rápidos), con indicador deslizante animado tipo resorte, efecto de ondulación (ripple) al seleccionar, entrada suave del contenido activo (respeta `prefers-reduced-motion`), soporte de estado controlado/no controlado, íconos opcionales, navegación por teclado (flechas, `Home`, `End`), tamaños y personalización completa de colores. Usado internamente por `CalendarPicker` para alternar entre `Mes` y `Año`.

**Import:**
```jsx
import { SegmentedControl } from 'anteriority-ui';
// o subpath:
import SegmentedControl, { SIZES } from '../SegmentedControl/index';
```

**Uso básico:**
```jsx
<SegmentedControl
  options={[
    { value: 'day', label: 'Día' },
    { value: 'week', label: 'Semana' },
    { value: 'month', label: 'Mes' },
  ]}
  value={period}
  onChange={setPeriod}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `options` | `Array<string \| number \| { value, label, icon?, badge?, chip?, badgeColor?, badgeBgColor?, badgeTextColor?, badgeBorderColor?, badgeVariant?, badgeIcon?, badgeProps?, disabled?, pinned?, pinnable? }>` | `[]` | Opciones del control. Acepta valores primitivos o objetos con `label`, `icon` (nombre de `UiIcon`, JSX o componente), **`badge`/`chip` nativo** (renderizado con `Chip` tanto en la pista como en el menú `...` de desborde: acepta string, número, JSX u objeto `{ label, icon?, variant?, accentColor?, bgColor?, textColor?, borderColor?, ...chipProps }`), `disabled`, `pinned` y `pinnable: false`. |
| `badgeVariant` / `badgeAccentColor` / `badgeBgColor` / `badgeTextColor` / `badgeBorderColor` / `badgeIconColor` / `badgeProps` | `'soft'\|'outlined'\|'filled'` / `string` / `object` | `'soft'` / `activeTextColor` / — | Defaults globales para el `Chip` de todas las opciones con `badge`/`chip` (sobrescribibles por opción). |
| `uiConfig` / `config` | `object` | — | Configuración declarativa JSON (`options`, `size`, `fullWidth`, `disabled`, `overflowMode`, `badgeVariant`, `colors`) vía `common/ui-config`. |
| `value` | `any` | — | Valor seleccionado en modo controlado. |
| `defaultValue` | `any` | primera opción habilitada | Valor inicial en modo no controlado. |
| `onChange` | `function(value, option)` | — | Se ejecuta cuando cambia la opción seleccionada. |
| `size` | `'small' \| 'medium' \| 'large'` | `'small'` | Tamaño de los botones y paddings (`SegmentedControl.SIZES`). |
| `fullWidth` | `boolean` | `false` | Expande el control al 100% del contenedor repartiendo el ancho en partes iguales entre opciones. |
| `disabled` | `boolean` | `false` | Deshabilita todas las opciones del control. |
| `ariaLabel` | `string` | — | Etiqueta accesible (`aria-label`) del `radiogroup`. |
| `overflowMode` | `'menu' \| 'scroll'` | `'menu'` | Cómo maneja el desborde horizontal cuando las opciones superan el contenedor o la pantalla (`SegmentedControl.OVERFLOW_MODES`): `'menu'` (default, activo incluso sin pasar la prop) oculta las opciones excedentes tras un botón `...` con `MenuPopover` + `ScrollBar`; `'scroll'` envuelve la pista en el `ScrollBar` horizontal de la librería y desplaza la opción activa a la vista. |
| `overflowIcon` / `overflowLabel` / `overflowIconColor` | componente \| JSX / `string` / `string` | `MoreHorizontal` / `'Más opciones'` / `textColor` | Ícono, etiqueta accesible/tooltip y color del botón de tres puntos en `overflowMode="menu"`. |
| `overflowButtonProps` / `overflowPopoverProps` / `overflowItemButtonProps` / `overflowScrollBarProps` | `object` | — | Props passthrough para el `Button` `...`, su `MenuPopover`, cada `Button` del listado oculto y su `ScrollBar` interno en `overflowMode="menu"`. |
| `scrollBarProps` | `object` | — | Props passthrough reenviadas al `ScrollBar` horizontal en `overflowMode="scroll"`. |
| `pinnable` | `boolean` | `false` | Activa la capacidad de anclar/fijar opciones mediante menú contextual (clic derecho o `Shift+F10` / tecla `ContextMenu`) y atajo `Alt+A`. |
| `pinnedValues` | `Array<any>` | — | Lista controlada de valores anclados. |
| `defaultPinnedValues` | `Array<any>` | opciones con `pinned: true` | Lista inicial de valores anclados en modo no controlado. |
| `onPinChange` | `function(nextPinnedValues, option, isPinned)` | — | Se ejecuta al anclar o desanclar una opción. |
| `maxPinned` | `number` | — | Límite opcional de opciones ancladas simultáneamente (`1` reemplaza la anclada previa; `> 1` deshabilita anclar adicionales al llegar al tope). |
| `movePinnedToStart` | `boolean` | `true` | Mueve automáticamente las opciones ancladas al inicio de la barra respetando su orden de anclado. |
| `showPinIndicator` | `boolean` | `true` | Muestra el ícono indicador de anclado junto al texto de las opciones fijadas. |
| `enablePinShortcut` | `boolean` | `true` | Habilita el atajo `pinShortcut` sobre la opción enfocada (y en el `Button` del menú contextual) mostrando su badge visual. |
| `pinLabel` / `unpinLabel` | `string` | `'Anclar pestaña'` / `'Desanclar pestaña'` | Etiquetas de la acción de fijar/desfijar en el menú contextual. |
| `pinShortcut` / `pinShortcutLabel` | `string` | `'alt+a'` / formateado (`Alt+A`) | Comando real pasado a `Button` (`shortcut`) y etiqueta visual opcional (`shortcutLabel`). |
| `pinIcon` / `unpinIcon` | componente \| JSX | `Pin` / `PinOff` | Íconos usados en el indicador de fijado y en el menú contextual. |
| `optionActions` | `Array \| (option, ctx) => Array` | — | Acciones adicionales opcionales para el menú contextual (ej. Duplicar, Cerrar): `{ id?, label, icon?, shortcut?, shortcutLabel?, danger?, disabled?, dividerBefore?, buttonProps?, onClick(option, ctx) }`. Cada ítem se renderiza con `Button` (ejecutando su `shortcut` con indicador visual) dentro de `MenuPopover` + `ScrollBar`. |
| `contextMenuProps` / `menuButtonProps` / `menuZIndex` | `object` / `object` / `number` | — / — / `10600` | Props passthrough para el `MenuPopover` (con `showArrow`) y cada `Button` interno del menú contextual, además del `z-index`. |
| `bgColor` | `string` | `'#f1f5f9'` | Color de fondo de la pista contenedora (`--segmented-bg`). |
| `borderColor` | `string` | `'transparent'` | Color del borde exterior de la pista (`--segmented-border`). |
| `activeBgColor` | `string` | `'#ffffff'` | Color de fondo de la opción activa (`--segmented-active-bg`). |
| `activeBorderColor` | `string` | `'#e2e8f0'` | Color de borde de la opción activa (`--segmented-active-border`). |
| `textColor` | `string` | `'#475569'` | Color de texto de las opciones inactivas (`--segmented-text`). |
| `hoverTextColor` | `string` | `'#0f172a'` | Color de texto al pasar el mouse sobre una opción inactiva (`--segmented-hover-text`). |
| `activeTextColor` | `string` | `'#6366f1'` | Color de texto e ícono de la opción activa (`--segmented-active-text`). |
| `rippleColor` | `string` | derivado de `activeTextColor` | Color de la onda (ripple) al cambiar de opción (`--segmented-ripple-color`). |
| `pinColor` | `string` | `activeTextColor` | Color del indicador de opción anclada y del punto en el encabezado del menú (`--segmented-pin-color`). |
| `menuBgColor` / `menuBorderColor` / `menuTextColor` / `menuMutedColor` / `menuHoverBgColor` / `menuDividerColor` | `string` | heredan de `bgColor`/`borderColor`/`hoverTextColor`/`textColor`/`activeBgColor` | Colores del menú contextual flotante, su flecha, encabezado, hover y divisor. |
| `menuShortcutBgColor` / `menuShortcutTextColor` / `menuDangerColor` / `menuDangerBgColor` | `string` | derivados / `'#ef4444'` | Colores de los badges de atajos de teclado y de las acciones destructivas (`danger: true`). |
| `className` | `string` | `''` | Clase CSS adicional en el contenedor raíz. |
| `style` | `object` | — | Estilos inline adicionales en el contenedor raíz. |
| `...props` | — | — | Props adicionales pasadas al `div` raíz (`role="radiogroup"`). |

**Ejemplos:**
```jsx
import { LayoutGrid, List } from 'lucide-react';

<SegmentedControl
  size="medium"
  options={[
    { value: 'list', label: 'Lista', icon: List },
    { value: 'grid', label: 'Tarjetas', icon: LayoutGrid },
  ]}
  value={view}
  onChange={setView}
/>
```

---

### Sidebar

Barra lateral de navegación colapsable con grupos de items, subitems anidados y colapsables (ej. "Vacunas" → Ver/Crear/Pendientes/Lotes), badges por método HTTP, menú de usuario (sale al costado de la sidebar, con animación de entrada y salida; se desactiva con `prefers-reduced-motion`), menú contextual por item (editar/eliminar/fijar/colaboradores; eliminar y salir piden confirmación en un popover al costado de la opción; si el handler devuelve una promesa, la opción muestra un spinner hasta que termine) y reordenamiento por drag & drop.

**Import:**
```jsx
import Sidebar from 'screens/components/Sidebar/index';
// también disponible como export nombrado: import { ProSidebar } from 'screens/components/Sidebar/index';
```

**Uso básico:**
```jsx
<Sidebar
  groups={groups}
  activeId={activeId}
  onSelect={(item) => setActiveId(item.id)}
  user={{ email: 'jane.doe@example.com' }}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `config` / `uiConfig` / `schema` | `ProSidebarConfig` (`{ sections, filter?, itemActions?, contextMenu?, user?, userMenu?, userMenuItems?, userMenuLinks?, userFooterAction?, colors?, behavior? }`) | — | Configuración declarativa JSON completa del sidebar: `sections[]` con `access`, `filter` (`enabled`, `title`, `icon`, `selectionMode`, `searchable`, `options[]` con `access`), `itemActions`/`contextMenu` (click derecho con `access`, `danger`, `confirm`), `userMenu`/`userMenuItems`/`userMenuLinks`/`userFooterAction` (con `access`), `colors` y `behavior`. Los 3 popovers (`FilterPopover`, `ItemContextMenu` y `UserFooter`) renderizan sobre `MenuPopover` con soporte directo a JSON Schema. Retrocompatible si el backend ya filtró el menú y manda JSON sin `access`. |
| `sections` | `Array<SidebarSectionConfig>` | — | Shorthand directo para pasar `sections[]` con evaluación de `access` (alternativa moderna a `groups`). |
| `filterConfig` / `filterOptions` | object / array | — | Configuración/opciones declarativas JSON para el `MenuPopover` del filtro (con `access`, `icon`, `selectionMode`, `searchable`). |
| `itemActions` / `contextMenuConfig` | array / object | — | Acciones declarativas JSON para el menú contextual (click derecho) sobre `MenuPopover`, con `access`, `confirm`, `ownerOnly`, `sharedOnly` y `danger`. |
| `onAction` / `onItemAction` | `(action, ctx) => void` / `(action, item, ctx) => void` | — | Callbacks unificados para acciones declarativas disparadas desde `itemActions`, `userMenuItems`, `userMenuLinks` o `userFooterAction`. |
| `filterPopoverProps` / `contextMenuProps` / `userMenuProps` | object | `{}` | Passthroughs hacia cada `MenuPopover` interno. |
| `theme` | `'light'` \| `'dark'` | — | Paleta base centralizada (`common/theme/colors.js`, `ProSidebar.THEMES`) aplicada al sidebar, badges por tono y propagada automáticamente a sus 3 `MenuPopover` (`FilterPopover`, `ItemContextMenu` + `ConfirmPopover`, y `UserFooter`). |
| `bgColor` / `textColor` / `mutedTextColor` / `iconColor` / `borderColor` / `hoverBgColor` / `activeBgColor` / `activeTextColor` / `groupTitleColor` / `dangerColor` / `avatarBgColor` / `avatarTextColor` | string | tema | Overrides de color del sidebar (se propagan automáticamente como fallback a los 3 `MenuPopover`). |
| `contextMenuBgColor` / `contextMenuTextColor` / `contextMenuTitleColor` / `contextMenuBorderColor` / `contextMenuHoverBgColor` / `contextMenuDangerColor` | string | heredan del sidebar | Overrides específicos del `MenuPopover` contextual (click derecho). |
| `userMenuBgColor` / `userMenuTextColor` / `userMenuTitleColor` / `userMenuBorderColor` / `userMenuHoverBgColor` / `userMenuDangerColor` | string | heredan del sidebar | Overrides específicos del `MenuPopover` del pie de usuario y sus enlaces. |
| `userRoles` | `string[]` | `[]` | Roles actuales del usuario provistos por la app consumidora (la librería solo interpreta visualmente las reglas `access`, no gestiona auth). |
| `userPermissions` | `string[]` | `[]` | Permisos actuales del usuario provistos por la app consumidora. |
| `canAccess` | `(rule, context) => boolean` | — | Callback opcional para delegar la evaluación de cualquier regla `access` a la app consumidora (`context: { section, item, userRoles, userPermissions }`). |
| `groups` | `Array<{ title?, access?, items: Array<{ id, label, icon?, href?, badge?, badgeType?, pinned?, access?, isOwner?, isShared?, subItems? }> }>` | — | Estructura legacy de grupos e items del menú (también acepta `access`, `href`, íconos Lucide por string y `badge: { label, tone }`). `subItems` renderiza un header colapsable con chevron. |
| `activeId` | `string`\|`number` | — | Id del item (o subitem) actualmente activo. Si matchea el id de un subitem, ese subitem se resalta y su grupo padre se auto-expande al montar el componente. |
| `onSelect` | `function(item)` | — | Callback al seleccionar un item. |
| `collapsible` | `boolean` | `true` | Muestra el botón de colapsar y habilita el atajo de teclado para colapsar/expandir. |
| `collapseIcon` | `node` | `<ChevronLeft size={16} />` | Icono del botón de colapso mientras la sidebar está abierta. |
| `expandIcon` | `node` | `<ChevronRight size={16} />` | Icono del botón de expandir mientras la sidebar está colapsada. |
| `loading` | `boolean` | `false` | Muestra `skeletonItems` filas de `Skeleton` en vez de los grupos reales. |
| `skeletonItems` | `number` | `15` | Cantidad de filas skeleton al cargar. |
| `className` | `string` | `''` | Clase adicional para el `<aside>` raíz. |
| `headerContent` | `node` | — | Contenido custom del header (oculto si está colapsado). |
| `footerContent` | `node` | — | Contenido custom del footer (oculto si está colapsado). |
| `user` | `{ email }` | — | Si tiene `email`, muestra el footer de usuario con menú desplegable. |
| `userMenuItems` | `Array<{ id?, label, icon?, onClick?, variant? }>` | `[]` | Items del menú de usuario (variant `'danger'` los resalta en rojo). |
| `userMenuLinks` | `Array<{ id?, label, link, target?, onClick? }>` | `[]` | Links secundarios (ej. "Política de Privacidad") agrupados debajo de `userMenuItems` dentro del mismo menú desplegable, con divisor y estilo chico/centrado. `target` por default es `'_blank'`. |
| `userFooterAction` | `{ icon, tooltip, onClick, tooltipPosition? }` | — | Botón circular de acción al lado del perfil (ej. ajustes), con `ModalTooltip`. No abre el menú de usuario al hacer click. Se oculta si el sidebar está colapsado. |
| `onItemEdit` | `function(item)` | — | Habilita "Editar" en el menú contextual del item. |
| `onItemDelete` | `function(item)` | — | Habilita "Eliminar"/"Salir" en el menú contextual. |
| `onItemPin` | `function(item)` | — | Habilita "Fijar"/"Desfijar" en el menú contextual. |
| `onItemCollaborators` | `function(item)` | — | Habilita "Colaboradores" (solo si `item.isOwner !== false && item.isShared`). |
| `onReorderItems` | `function(orderedIds)` | — | Si se define, habilita drag & drop para reordenar items dentro de un grupo. |
| `avatarBgColor` | `string` | — | Color del avatar de usuario. |
| `pinnedIconColor` | `string` | — | Color del icono de "fijado". |
| `methodBadgeColors` | `{ post?, get?, put?, delete?, info?: { bg, color } }` | — | Sobrescribe los colores de badge por método HTTP. |
| `subItemActiveBgColor` | `string` | — | Color de fondo de un subitem activo (dentro de un item con `subItems`). |
| `subItemActiveTextColor` | `string` | — | Color de texto de un subitem activo. |
| `isMobileOpen` | `boolean` | `false` | Controla la apertura del drawer en modo mobile (ver "Responsive" abajo). |
| `onCloseMobile` | `function()` | — | Callback al cerrar el drawer mobile (backdrop, Escape, X, o al seleccionar un item). |
| `style` | `object` | — | Estilos inline adicionales para el `<aside>` raíz; se mergea con las CSS custom properties que generan las props de color. |
| `enableFilter` | `boolean` | `false` | Muestra el botón de filtro (ícono embudo) en el header, que despliega un popover con las opciones de `currentFilter`. |
| `currentFilter` | `string`\|`null` | — | Key del filtro activo (`'date'`, `'name'`, `'recent'`); resalta esa opción en el popover con un check. |
| `onFilterChange` | `function(filterKey \| null)` | — | Callback al elegir una opción del popover. Si se vuelve a elegir la opción ya activa, se llama con `null` (deselecciona). |
| `filterIcon` | componente (lucide-react) \| `node` | `ArrowUpDown` | Ícono del botón de filtro. |
| `filterBtnActiveBg` | `string` | `#eff6ff` | Fondo del botón de filtro cuando el popover está abierto o hay un filtro activo. |
| `filterBtnActiveColor` | `string` | `#0d52f8` | Color de texto/ícono del botón de filtro en ese mismo estado. |
| `filterPopoverBg` | `string` | `#ffffff` | Fondo del popover del filtro (vía portal, fuera del árbol del sidebar). |
| `filterPopoverTextColor` | `string` | `--sidebar-text` (`#0f172a`) | Color de texto base de las opciones del popover. |
| `filterPopoverTitleColor` | `string` | `--sidebar-text-muted` (`#64748b`) | Color del título "FILTRAR POR". |
| `filterPopoverBorderColor` | `string` | `--sidebar-border` (`#e2e8f0`) | Color de borde del popover y del separador bajo el título. |
| `filterPopoverHoverBg` | `string` | derivado de `filterPopoverTextColor` (ver Notas) | Fondo al pasar el mouse sobre una opción del popover. |
| `filterPopoverActiveBg` | `string` | derivado de `filterPopoverTextColor` (ver Notas) | Fondo de la opción actualmente seleccionada (`currentFilter`). |
| `filterPopoverActiveTextColor` | `string` | `--sidebar-text-active` (`#0d52f8`) | Color de texto de la opción seleccionada. |
| `filterPopoverCheckColor` | `string` | = `filterPopoverActiveTextColor` | Color del ícono de check en la opción seleccionada. |

**Ejemplos:**
```jsx
// Item con subItems colapsables (ej. "Vacunas")
<Sidebar
  groups={[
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
      ],
    },
  ]}
  activeId="vaccines-view"
  onSelect={(item) => setActiveId(item.id)}
  user={{ email: 'jane.doe@example.com' }}
/>

<Sidebar groups={[]} loading skeletonItems={8} user={{ email: 'jane.doe@example.com' }} />

<Sidebar
  groups={groups}
  user={{ email: 'jane.doe@example.com' }}
  onItemEdit={(item) => console.log('edit', item)}
  onItemDelete={(item) => console.log('delete', item)}
  onReorderItems={(orderedIds) => console.log('reordered', orderedIds)}
/>

// Menú de usuario con links legales + botón de acción (ajustes) al lado del perfil
<Sidebar
  groups={groups}
  user={{ email: 'jane.doe@example.com' }}
  userMenuItems={[{ id: 'logout', label: 'Cerrar sesión', icon: LogOut, variant: 'danger', onClick: handleLogout }]}
  userMenuLinks={[
    { id: 'privacy', label: 'Política de Privacidad', link: '/privacidad' },
    { id: 'terms', label: 'Términos del Servicio', link: '/terminos' },
  ]}
  userFooterAction={{ icon: Settings, tooltip: 'Configuración', onClick: () => navigate('/settings') }}
/>

// Botón de filtro con popover personalizado por completo, incluyendo un fondo oscuro
<Sidebar
  groups={groups}
  user={{ email: 'jane.doe@example.com' }}
  enableFilter
  currentFilter={currentFilter}
  onFilterChange={setCurrentFilter}
  filterPopoverBg="#140e46"
  filterPopoverTextColor="#e6e8ec"
  filterBtnActiveColor="#2207c4"
  // filterPopoverHoverBg / filterPopoverActiveBg no se pasan a propósito:
  // al quedar sin especificar, se derivan solos de filterPopoverTextColor
  // (ver Notas) y ya se ven bien sobre el fondo oscuro de filterPopoverBg.
/>
```

**Notas:** Persiste el estado colapsado en `localStorage` bajo la clave `sidebar_collapsed`. Los subitems no soportan drag & drop (`onReorderItems`), menú contextual (`onItemEdit`/`onItemDelete`/`onItemPin`/`onItemCollaborators`) ni colapsado individual persistido — solo navegación simple vía `onSelect`. Cuando el sidebar está colapsado (`isCollapsed`), los grupos con `subItems` se muestran colapsados y sin chevron (igual que cualquier item simple, con tooltip); hay que expandir el sidebar para ver/navegar los subitems. `onSearch`/`filterMenuGroups` matchea por `label` del item padre o de cualquiera de sus `subItems`, pero si matchea, se muestra el item completo con **todos** sus subitems (no solo el que matcheó).

**Popover de filtro — hover/active derivados por default:** si no se pasan `filterPopoverHoverBg`/`filterPopoverActiveBg` explícitamente, ya no caen en el tema claro fijo del propio Sidebar (`#f1f5f9`/`#eff6ff`) — eso producía un hover/active blanco o celeste pálido que se veía mal cuando `filterPopoverBg` se personalizaba a un color oscuro (el fondo quedaba oscuro pero el hover/active de las opciones seguía claro, sin relación con ese fondo). Ahora el fallback se deriva mezclando `filterPopoverTextColor` (el color de texto del propio popover, que normalmente ya contrasta con `filterPopoverBg`) con transparencia (`color-mix`), así se adapta solo a cualquier fondo de popover, claro u oscuro. `filterPopoverHoverBg`/`filterPopoverActiveBg` siguen existiendo para fijar un color puntual distinto a ese default.

**Responsive (mobile):** por debajo de 767px de viewport, el sidebar se comporta como un drawer: queda oculto fuera de pantalla y aparece un botón flotante con ícono de hamburguesa (esquina superior izquierda) para abrirlo. Al abrirse, se desliza como overlay a ancho completo (280px, hasta 85vw) sobre un backdrop oscuro; se cierra al tocar el backdrop, al presionar Escape, al tocar la X del propio drawer, o automáticamente al seleccionar un item (`onSelect`). El botón de colapsar (`collapsible`) se oculta en este modo, ya que no aplica a un drawer full-width. No requiere ninguna prop nueva — la detección de mobile es automática vía `matchMedia`.

---

### Skeleton

Placeholder de carga (shimmer) simple, en forma de bloque, línea o círculo.

**Import:**
```jsx
import Skeleton from 'screens/components/Skeleton/index';
// también disponible como export nombrado: import { Skeleton } from 'screens/components/Skeleton/index';
```

**Uso básico:**
```jsx
<Skeleton width="200px" height="1em" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `width` | `string`\|`number` | `'100%'` | Ancho del skeleton. |
| `height` | `string`\|`number` | `'1em'` | Alto del skeleton. |
| `radius` | `string` | `'6px'` | Radio de borde (ignorado si `circle` es `true`). |
| `circle` | `boolean` | `false` | Si es `true`, fuerza `border-radius: 50%`. |
| `className` | `string` | `''` | Clase adicional. |
| `style` | `object` | `{}` | Estilos inline adicionales. |

**Ejemplos:**
```jsx
<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
  <Skeleton circle width={28} height={28} />
  <Skeleton width="60%" height="12px" />
</div>
```

---

### Slider

Slider horizontal controlado, basado en el `Slider` de MUI, con color de acento configurable y tooltip opcional con el porcentaje. Es el que usa el pie de desplazamiento de `TableA`/`TableB`.

**Import:**
```jsx
import Slider from 'screens/components/Slider/index';
// también disponible como export nombrado: import { Slider } from 'screens/components/Slider/index';
```

**Uso básico:**
```jsx
const [value, setValue] = useState(30);

<Slider value={value} onChange={setValue} showPercentage aria-label="Volumen" />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | `number` | `0` | Valor actual (controlado). |
| `min` | `number` | `0` | Valor mínimo. |
| `max` | `number` | `100` | Valor máximo. |
| `step` | `number` | `1` | Incremento. |
| `onChange` | `function(value: number)` | — | Se llama con el nuevo valor ya convertido a número. |
| `disabled` | `boolean` | `false` | Deshabilita el slider. |
| `showPercentage` | `boolean` | `false` | Muestra en el tooltip del thumb el porcentaje del recorrido (`(value - min) / (max - min)`), al arrastrar o pasar el mouse. |
| `accentColor` | `string` | `'#7c9cff'` | Color de acento (barra rellena y thumb). |
| `thickness` | `number` | `8` | Grosor de la línea en px (el thumb crece en proporción). |
| `className` | `string` | `''` | Clase adicional. |
| `style` | `object` | — | Estilos inline. |
| `aria-label` | `string` | — | Texto accesible del slider. |

---

### Stepper

Indicador de pasos para workflows / wizards (ej. Titular → Ubicación → Servicio → Instalación → Confirmar). Controlado por `activeStep`: los pasos anteriores se ven completados (check), el activo resaltado con halo y los siguientes pendientes. Responsive según **su propio ancho** (container query): por debajo de 560px oculta las etiquetas por paso (siguen disponibles para lectores de pantalla) y muestra una línea "Paso X de N · Etiqueta" con barra de progreso.

**Import:**
```jsx
import { Stepper } from 'anteriority-ui';
```

**Uso básico:**
```jsx
const [step, setStep] = useState(0);

<Stepper
  activeStep={step}
  steps={[{ label: 'Titular' }, { label: 'Ubicación' }, { label: 'Servicio' }, { label: 'Instalación' }, { label: 'Confirmar' }]}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `steps` | `Array<{ label, description?, icon?, error?, disabled?, id? }>` | `[]` | Pasos. `icon` reemplaza el número/check dentro del círculo y se mantiene en todos los estados (completado y error muestran una insignia en la esquina). Acepta: URL o data URI de imagen/SVG (`string` → `<img>`), un elemento (`<svg>`, ícono de `lucide-react`) o un componente; `description` se muestra bajo la etiqueta (en modo angosto se oculta). |
| `activeStep` | `number` | `0` | Índice (0-based) del paso activo. `activeStep === steps.length` marca todos los pasos como completados (ej. el proceso ya se entregó). |
| `activeLoading` | `boolean` | `false` | Marca el paso activo como en curso: sin `icon` muestra un spinner en vez del número; con `icon` conserva el ícono y dibuja un aro que gira alrededor del círculo. También por paso: `steps[i].loading` (útil para mostrarlo solo en un paso). |
| `lineStyle` | `'solid' \| 'dashed'` | `'solid'` | Estilo de los conectores: continuo o punteado (`- - - -`). Los conectores y la barra compacta son [ProgressLine](#progressline). |
| `stepGap` | `number` | `28` | Solo `orientation="vertical"`: espacio en px entre un paso y el siguiente (largo del conector). |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | Disposición. |
| `surface` | `'card' \| 'plain'` | `'card'` | `card`: contenedor con degradé suave, borde y sombra; `plain`: sin fondo ni borde (para ponerlo sobre tu propia superficie). |
| `imageFit` | `'cover' \| 'contain'` | `'cover'` | Ajuste de las imágenes (`icon` como string) dentro del círculo. |
| `size` | `number` | `44` | Diámetro del círculo en px (en modo angosto se limita a 36). |
| `onStepClick` | `function(index, step)` | — | Si se pasa, los pasos clicables son botones. |
| `clickableSteps` | `'completed' \| 'all'` | `'completed'` | Qué pasos se pueden clickear (solo con `onStepClick`). |
| `completedLabel`, `errorLabel` | `string` | `'Completado'`, `'Con error'` | Texto para lectores de pantalla. |
| `compactLabel` | `function(current, total, label) => string` | `Paso X de N · label` | Texto del resumen en modo angosto. |
| `aria-label` | `string` | `'Progreso'` | Nombre accesible de la lista. |
| `bgColor` | `string` | `'#ffffff'` | Fondo del círculo pendiente. |
| `surfaceColor` / `surfaceBorderColor` | `string` | degradé `#ffffff → #f1f6fe` / `'#e2e8f0'` | Fondo (acepta gradientes) y borde de la tarjeta (`surface="card"`). |
| `textColor` | `string` | `'#475569'` | Etiquetas y números pendientes. |
| `activeTextColor` | `string` | `'#0f172a'` | Etiqueta del paso activo/completado y resumen compacto. |
| `descriptionColor` | `string` | `'#94a3b8'` | Descripciones. |
| `accentColor` | `string` | `linear-gradient(135deg, #0ea5e9, #0369a1)` | Fondo del círculo activo/completado (acepta gradientes). |
| `iconColor` | `string` | `'#ffffff'` | Número/check dentro del círculo relleno. |
| `borderColor` | `string` | `'#bfdbfe'` | Borde del círculo pendiente. |
| `haloColor` | `string` | `'#d4ecfc'` | Halo alrededor del paso activo. |
| `lineColor` / `lineActiveColor` | `string` | `'#dbe7fb'` / `'#0284c7'` | Conector pendiente / completado (también barra de progreso compacta, brillo y foco). |
| `errorColor` | `string` | `'#dc2626'` | Paso con `error`. |
| `successColor` | `string` | `'#16a34a'` | Insignia de completado sobre marcadores con `icon`. |
| `className`, `style` | | | Clase / estilos extra. |

**Si un paso falla:** márcalo con `error: true` y deja `activeStep` en ese paso: el círculo se pone rojo con una X, la línea hacia el siguiente no se rellena y los pasos posteriores quedan pendientes. En un `DrawPanel` con `showStepper`, el footer puede pasar a "Reintentar" + "Cerrar" (`showConfirmButton`, `onConfirm`, `cancelText`); ver la story del `DrawPanel`.

**Ejemplo clicable y vertical:**
```jsx
<Stepper steps={steps} activeStep={step} onStepClick={(i) => setStep(i)} />
<Stepper orientation="vertical" steps={[{ label: 'Titular', description: 'Datos del titular' }, { label: 'Ubicación' }]} activeStep={0} />
```

---

### SummaryCard

Tarjeta destacada (con gradiente) para mostrar un resumen generado, con botón opcional de copiar al portapapeles.

**Import:**
```jsx
import SummaryCard from 'screens/components/SummaryCard';
```

**Uso básico:**
```jsx
<SummaryCard title="Resumen generado" text="Este es un resumen de ejemplo..." />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `title` | `string` | — | Título de la tarjeta. |
| `text` | `string` | — | Cuerpo del resumen. |
| `enableCopy` | `boolean` | `false` | Muestra un botón para copiar `text` al portapapeles. |
| `gradientStart` | `string` | — | Color inicial del gradiente de fondo (`--summarycard-gradient-start`). |
| `gradientEnd` | `string` | — | Color final del gradiente (`--summarycard-gradient-end`). |
| `headerColor` | `string` | — | Color del header/icono (`--summarycard-header-color`). |

**Ejemplos:**
```jsx
<SummaryCard title="Resumen con copia" text="..." enableCopy />
```

---

### Swich

Interruptor (toggle) tipo switch con animación de ripple al hacer click y tooltip que indica el estado actual.

**Import:**
```jsx
import Swich from 'screens/components/Swich/index';
```

**Uso básico:**
```jsx
const [value, setValue] = useState(false);
<Swich value={value} onChange={setValue} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | `boolean` | `false` | Estado controlado del switch (encendido/apagado). |
| `onChange` | `function(newActive)` | — | Callback invocado con el nuevo valor al hacer click. |
| `disabled` | `boolean` | `false` | Deshabilita la interacción. |
| `activeColor` | `string` | `'#088d4f'` | Color de fondo cuando está activo. |
| `inactiveColor` | `string` | `'#919191'` | Color de fondo cuando está inactivo. |
| `thumbColor` | `string` | `'#ffffff'` | Color del "thumb" (círculo deslizante). |
| `className` | `string` | `''` | Clase adicional para el botón. |
| `style` | `object` | `{}` | Estilos inline adicionales. |

**Ejemplos:**
```jsx
<Swich value={true} activeColor="#2563eb" inactiveColor="#cbd5e1" thumbColor="#ffffff" />
```

**Notas:** Es controlado, así que se debe pasar `value` junto con `onChange` para reflejar el estado externo. Envuelve el botón en un `ModalTooltip` que muestra "activado"/"desactivado".

---

### Table

Tabla unificada: `variant` elige `'A'` compacta, `'B'` cómoda, `'responsive'` para conservar columnas principales y agrupar las secundarias en un popover de tres puntos por fila, `'results'` para resultados organizados en columnas con cabecera acentuada y resumen destacado, o `'inbox'` (alias `'mail'`) para una bandeja de entrada densa estilo correo con toolbar de selección/acciones masivas, menú overflow (`MenuPopover`), banner de selección (`Callout`), pestañas con badges (`Chip`), filas leídas/no leídas y scroll con `ScrollBar`. (`TableA` y `TableB` fueron deprecados y archivados fuera de uso en `deprecated/components/`.)

**Import:**
```jsx
import { Table } from 'anteriority-ui'; // o import Table from 'screens/components/Table';
```

**Uso básico:**
```jsx
<Table variant="B" columns={[{ key: 'name', label: 'Nombre' }]} data={rows} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `variant` | `'A'` \| `'B'` \| `'responsive'` \| `'results'` \| `'inbox'` \| `'mail'` | `'A'` | `'responsive'` usa la apariencia compacta de A y agrupa columnas excedentes en un popover por fila. `'results'` muestra columnas visuales amplias con resumen. `'inbox'` (alias `'mail'`) renderiza la bandeja densa de conversaciones reutilizando `Checks`, `Button`, `Chip`, `Callout`, `MenuPopover`, `OptionButton`, `ScrollBar`, `Skeleton` y `Text`. |
| `rows` | `Array<{ id, sender, threadCount?, subject, snippet?, timestamp?, unread?, starred?, important?, tags?, raw? }>` | `data` | Solo `variant="inbox"` / `"mail"`. Ítems de conversación (también acepta `data` como fallback). |
| `selectedIds` / `defaultSelectedIds` / `onSelectionChange` | `Array<string\|number>` / `Array` / `function(nextIds, { rows, source })` | — / `[]` / — | Solo `variant="inbox"`. Selección controlada o no controlada de filas (incluye checkbox maestro con estado `indeterminate` y menú de selección rápida). |
| `inboxTabs` / `activeTabId` / `defaultActiveTabId` / `onTabChange` | `Array<{ id, label, icon?, badge?, badgeColor?, badgeBgColor?, badgeTextColor?, disabled?, pinned? }>` / `string` / `string` / `function(tabId, tab)` | `[]` | Solo `variant="inbox"`. Pestañas superiores renderizadas con `SegmentedControl` (con ícono vía `UiIcon`, `Chip` contador opcional ej. `18 nuevas`, indicador deslizante y overflow automático). |
| `bulkActions` / `overflowActions` / `showBulkActionsWhenEmpty` / `stickyToolbar` / `stickyToolbarOffset` | `Array<...>` / `Array` / `boolean` / `boolean` / `number\|string` | `[]` / — / `false` / `true` / `0` | Solo `variant="inbox"`. Acciones masivas contextuales para la toolbar y para el menú `MenuPopover` de tres puntos (`⋮`). `stickyToolbar` mantiene la barra superior fija (`position: sticky`) al hacer scroll en la página o en el contenedor padre (configurable con `stickyToolbarOffset` en px/CSS si hay una barra fija encima; pasar `stickyToolbar={false}` para que se desplace con el contenido). |
| `overflowOpen` / `defaultOverflowOpen` / `onOverflowOpenChange` / `quickSelectOptions` | `boolean` / `boolean` / `function(bool)` / `Array<{ id, label, icon?, tooltip? }>` | — / `false` / — / presets | Solo `variant="inbox"`. Control opcional del menú overflow `⋮` y opciones del desplegable de selección rápida junto al checkbox maestro. |
| `selectionBanner` | `{ visible?, text, actionLabel?, onAction?, onDismiss?, clearOnDismiss? }` | — | Solo `variant="inbox"`. Franja opcional (`Callout` suave `#eff6ff` / `#bfdbfe`) para seleccionar el total de conversaciones. Al pulsar `×` limpia la selección automáticamente (`clearOnDismiss = true` por defecto). |
| `showInboxColumnHeader` / `inboxColumnLabels` / `inboxColumnFilters` / `inboxColumnsMode` | `boolean` / `{ sender, subject, tags, attachments, timestamp, actions }` / `{ [colKey]: filterConfig }` / `'auto'\|'append'\|'replace'` | `true` / ES / — / `'auto'` | Solo `variant="inbox"`. Cabecera de columnas con checkbox maestro, `ColumnFilterPopover` por columna y `ActiveFiltersBar`. Además **`variant="inbox"` soporta `schema` + `uiSchema` y `columns`** exactamente igual que las variantes `A` y `B` (con celdas `select`, `popover-select`, `button`, `actions`, `datepicker`, `switch`, `checkbox`, `input`, `link`, `badge`, `date`, `number` y `render` personalizado, más `ScrollBar` horizontal automático cuando hay columnas extra). En modo `'auto'`, pasar `schema` reemplaza las columnas en el orden del esquema (manteniendo el render enriquecido de `sender`, `subject`, `tags`, `attachments` y `timestamp`), y pasar `columns` extra sin `sender`/`subject` las añade junto a remitente y asunto. |
| `onCellChange` | `function(row, colKey, nextValue, column)` | — | **Disponible en todas las variantes con celdas editables (`A`, `B`, `responsive`, `inbox`).** Callback unificado disparado junto a `col.onChange` al editar cualquier celda interactiva (`select`, `popover-select`, `datepicker`, `switch`, `checkbox`, `input`). |
| `mobileLayout` / `mobileBreakpoint` | `'auto'\|'cards'\|'table'` / `number` | `'auto'` (`'table'` en `responsive`) / `640` | Diseño responsive automático para celulares (detecta viewport y ancho de contenedor `<= mobileBreakpoint`): en `A` muestra tarjetas compactas clave-valor con `⋮`, en `B` tarjetas cómodas con badge superior derecho y footer de acciones, en `results` tarjeta de resumen KPI 2×2 + tarjetas de detalle con métricas separadas verticalmente, y en `inbox` toolbar solo-ícono + filas apiladas con `Avatar` inicial, tags, adjuntos y controles de JSON Schema. Pasar `mobileLayout="table"` para conservar la tabla horizontal. |
| `showMobileCount` / `mobileCountLabel` / `mobileSectionTitle` / `mobileFooter` / `showMobileFooter` / `showInboxMobileAvatar` | `boolean` / `string\|fn(n)` / `string\|fn(n)` / `string\|node\|fn(n)` / `boolean` / `boolean` | `true` / auto / `'DETALLE (n)'` / auto / `true` / `true` | Personalización del contador superior, subtítulo de sección (`results`), pie de conteo y avatar circular inicial en la vista móvil de `Table`. |
| `showInboxTagsColumn` / `showInboxAttachments` / `showInboxRowActions` / `inboxFooter` | `boolean` / `boolean` / `boolean` / `string \| ReactNode` | auto / — | Solo `variant="inbox"`. Columnas alineadas de `ETIQUETAS` (`Chip`), `ADJUNTOS` (`Chip` con `Paperclip` o `—`), `ACCIONES` (`⋮`) y franja inferior opcional de estado. |
| `pagination` | `{ label, hasPrev?, hasNext?, onPrev?, onNext? }` | — | Solo `variant="inbox"`. Paginación compacta a la derecha de la toolbar (ej. `1–25 de 420` con `tabular-nums` y botones `<` / `>`). |
| `onStarToggle` / `onImportantToggle` / `showStar` / `showImportant` | `function(row, nextVal, idx)` / `boolean` | auto según datos/handlers | Solo `variant="inbox"`. Indicadores interactivos de favorito (estrella) e importancia por fila sin propagar el click a `onRowClick`. |
| `starIcon` / `starActiveIcon` / `starIconSize` / `importantIcon` / `importantActiveIcon` / `importantIconSize` | `string \| Component \| ReactNode \| function({ active, row, size })` / `number` | `Star` / `ImportantMarker` / `15` | Solo `variant="inbox"`. Permite reemplazar completamente los íconos de favorito e importancia (en estado inactivo y activo) por nombres de `UiIcon`, componentes Lucide, JSX o render-prop. |
| `quickSelectIcon` / `overflowIcon` / `prevPageIcon` / `nextPageIcon` / `submenuIcon` | `string \| Component \| ReactNode` | `ChevronDown` / `MoreVertical` / `ChevronLeft` / `ChevronRight` | Solo `variant="inbox"`. Íconos configurables de la toolbar, paginación y submenús de overflow (también configurables vía `uiConfig.icons`). |
| `showTooltips` / `inboxTooltips` / `starTooltip` / `starActiveTooltip` / `importantTooltip` / `importantActiveTooltip` | `boolean` / `object` / `string \| function(row)` | `true` / `DEFAULT_INBOX_LABELS` | Solo `variant="inbox"`. Tooltips (`ModalTooltip`) activos al hover sobre checkboxes, estrella, importancia, selección rápida, overflow, paginación y acciones (`action.tooltip`). Cada entrada admite string, función `(row) => string` o `false` para ocultarlo puntualmente. |
| `tooltipPosition` / `tooltipDelay` / `tooltipBgColor` / `tooltipTextColor` / `tooltipBorderColor` | `'top'\|'bottom'\|'left'\|'right'\|'auto'` / `number` / `string` | `'top'` / tema | Solo `variant="inbox"`. Posición, retardo y colores de los `ModalTooltip` internos. |
| `theme` / `uiConfig` / `config` / `onAction` | `'light'\|'dark'` / `object` / `object` / `function(actionId, ctx)` | `'light'` / — | Solo `variant="inbox"`. Paletas centralizadas desde `common/theme/colors.js` y configuración declarativa JSON vía `common/ui-config` (`icons`, `tooltips`, `showTooltips`, `inboxTabs`, `bulkActions`, `colors`). |
| `selectedBgColor`, `unreadBgColor`, `readBgColor`, `bannerBgColor`, `bannerBorderColor`, `bannerTextColor`, `starColor`, `importantColor`, `dangerColor` | `string` | tema | Solo `variant="inbox"`. Overrides de color específicos para filas seleccionadas, leídas/no leídas, banner e indicadores. |
| `inboxScrollBarProps` / `inboxMenuPopoverProps` / `inboxSegmentedControlProps` / `inboxBannerProps` / `inboxSkeletonProps` / `inboxCheckProps` / `inboxTooltipProps` | `object` | — | Solo `variant="inbox"`. Props passthrough reenviadas a los hijos `ScrollBar`, `MenuPopover`, `SegmentedControl`, `Callout`, `Skeleton`, `Checks` y `ModalTooltip`. |
| `columns` | `Array<{ header\|label, accessor\|key, align?, width?, type?, render?(row, rowIndex), badgeType?(row), badgeClass?(row), actions?: Array<{ label, onClick(row), disabled?(row), icon?, invertIcon?, size? }>, filter?: { options, value, onChange, tooltip? } }>` | `[]` | Definición de columnas (acepta forma `header`/`accessor` o `label`/`key`). Soporta `type`: `'badge'` (`Barnner`), `'actions'`, `'link'`, `'button'`, `'switch'`, `'checkbox'` (`Checks` con `size`, `checkColor`, `uncheckedColor`, `ariaLabel`, `checkProps`), `'input'`, `'select'` (`Selector`), `'popover-select'` (`MenuPopover` + `Chip` trigger con `showArrow`, `chipProps`, `popoverProps`, `popoverTitle`), `'datepicker'` (`AnchoredCalendar` con `calendarVariant="compact"` por defecto y `calendarProps`), `'date'` y `'number'`. |
| `data` | `Array<object>` | `[]` | Filas a renderizar; cada fila es un objeto plano accedido por `accessor`/`key` o `render`. |
| `keyExtractor` / `rowKey` | `function(row) => key` / `string` | `'id'` | Clave única de cada fila. |
| `rowClassName` | `function(row, rowIndex) => string` | — | Clase CSS adicional por fila. |
| `loading` / `skeletonRows` | `boolean` / `number` | `false` / `6` | Muestra filas de `Skeleton` mientras carga. |
| `error` / `errorItems` / `onRetry` | `string \| boolean \| { icon?, title?, description?, code?, actions?, items? } \| Array<{ type: 'icon'\|'title'\|'description'\|'code'\|'actions'\|'action', ... }>` / `Array` / `function` | `null` / — | Estado de error visual unificado (`TableErrorState`) en todas las variantes (`A`, `B`, `responsive`, `results`, `inbox` y vistas móviles). Todos los bloques (anillo de ícono, título, descripción, píldora de código monospace y fila de botones) son opcionales y aceptan colores propios (`color`/`textColor`, `bgColor`, `borderColor`, `ringColor`, `iconColor`, `hoverBgColor`). |
| `errorIcon` / `errorIconSize` / `errorTitle` / `errorDescription` / `errorCode` / `errorActions` / `errorRetryLabel` | `string\|Component\|false` / `number` / `string` / `string\|string[]` / `string` / `Array<Action>` / `string` | `'CloudOff'` / `26` / — / — / — / — / `'Reintentar carga'` | Props planas opcionales alternativas al modo array/objeto para componer el estado de error de `Table`. |
| `errorBgColor`, `errorIconColor`, `errorIconBgColor`, `errorIconBorderColor`, `errorIconRingColor`, `errorTitleColor`, `errorDescriptionColor`, `errorCodeBgColor`, `errorCodeTextColor`, `errorCodeBorderColor`, `errorPrimaryBgColor`, `errorPrimaryTextColor`, `errorSecondaryBgColor`, `errorSecondaryTextColor`, `errorSecondaryBorderColor` | `string` | tema (`common/theme/colors.js`) | Overrides opcionales de color sanitizados para cada pieza del estado de error de `Table`. |
| `emptyIcon` / `emptyMessage` | `component` / `string` | `Inbox` / `"No hay datos disponibles"` | Estado vacío cuando `data` no tiene elementos. |
| `onRowClick` | `function(row)` | — | Hace las filas clicables (`cursor: pointer`). |
| `rowContextMenu` / `onRowContextAction` / `rowContextMenuProps` / `rowContextMenuLoading` / `rowContextMenuLoadingVariant` / `rowContextMenuLoadingSize` / `rowContextMenuLoadingText` / `rowContextMenuLoadingProps` | `Array \| (row, rowIndex) => Array \| { items, loading?, loadingVariant?, loadingText?, minWidth?, maxHeight?, onAction? }` / `function` / `object` / `boolean \| (row) => boolean` | — / `'default'` (redondo) | **Disponible en todas las variantes (`A`, `B`, `responsive`, `results`, `inbox`/`mail`).** Abre un `MenuPopover` (con `ScrollBar` + `OptionButton`) en la posición del cursor al hacer clic derecho sobre cualquier fila y resalta la fila activa con un borde punteado de acento. Soporta estado `loading` con todas las variantes de `Loading` (redondo por defecto) o `'skeleton'`. En `variant="inbox"` también agrega automáticamente la columna `ACCIONES` (`⋮`) que abre el mismo menú. |
| `overflowLoading` / `overflowError` / `quickSelectLoading` / `quickSelectError` / `rowContextMenuError` / `rowContextMenuEmpty` / `popoverLoadingVariant` / `popoverLoadingSize` / `popoverLoadingText` / `popoverLoadingProps` / `popoverSkeletonProps` | `boolean` / `'default' \| LoadingVariant \| 'skeleton'` / `'small'\|'medium'\|'large'` / `string` / `object` | `false` / `'default'` (redondo) / `'medium'` (sin texto) | Estados de carga, error y vacío para los popovers de `Table` (`InboxToolbar`, `RowContextMenu`, `ColumnFilterPopover` vía `col.filter.loading`/`error`/`empty`, y `PopoverSelectCell` vía `col.loading`/`error`/`empty`). |
| `popoverErrorIcon` / `popoverErrorIconColor` / `popoverErrorText` / `popoverErrorTextColor` / `onPopoverRetry` / `popoverRetryLabel` / `popoverEmptyIcon` / `popoverEmptyIconColor` / `popoverEmptyText` / `popoverEmptyTextColor` | `string \| Component \| ReactNode` / `string` / `function` | `AlertCircle` / `danger` / `'No se pudo cargar'` / `Inbox` / `muted` / `'Sin opciones disponibles'` | Personalización de ícono, color, texto y botón de reintento cuando un popover de `Table` falla al cargar o queda sin opciones. |
| `expandable` | `{ rowExpandable?(row) => boolean, expandedRowRender(row, rowIndex) => node }` | — | Agrega una columna para expandir contenido detalle por fila. |
| `stickyFirstColumn` / `stickyHeader` / `maxHeight` / `minHeight` / `preserveHeight` / `width` | `boolean` / `boolean` / `string\|number` / `string\|number` / `boolean` / `string\|number` | `false` / `true` / `'70vh'` / `'360px'` / `true` / — | Primera columna fija horizontal, encabezado fijo vertical dentro de `maxHeight`, altura mínima constante (`minHeight`, pasar `0` o `'auto'` para desactivar) y preservación automática de altura (`preserveHeight`) para que el contenedor no se acorte ni salte al cargar 0, 1 o 2 filas (con transición suave de `min-height` y entrada de estados en todas las variantes). |
| `scrollFooter` / `scrollFooterBgColor` / `scrollFooterBorderColor` / `scrollControlsColor` / `scrollLeftLabel` / `scrollRightLabel` / `scrollSliderLabel` | `boolean` / `string` | `false` / tema | Pie `position: sticky` con botones ◀ ▶ y `Slider` para desplazar tablas anchas horizontalmente. |
| `surfaceColor`, `headerColor`, `textColor`, `headingColor`, `mutedTextColor`, `borderColor`, `hoverColor`, `rowBorderColor`, `badgeColors`, `filterIconColor`, `filterActiveColor` | `string` / `object` | tema | Overrides de color de la tabla, badges y filtros por columna. |
| `responsiveVisibleColumns` / `responsiveMobileVisibleColumns` | number | `3` / `1` | Cantidad de columnas principales visibles en la variante `responsive`. El valor mobile se aplica cuando el viewport no supera `responsiveBreakpoint`. Siempre se conserva al menos una. |
| `responsiveBreakpoint` | number | `640` | Ancho de viewport en px a partir del cual `responsive` usa `responsiveMobileVisibleColumns`. |
| `moreOptionsLabel` / `moreOptionsIcon` | string / componente | `'Más opciones'` / `MoreHorizontal` | Etiqueta accesible e ícono del botón de tres puntos que abre las columnas secundarias de cada fila. |
| `moreOptionsMaxHeight` | number \| string | `320` | Alto máximo del `ScrollBar` vertical dentro del popover de columnas secundarias. |
| `moreOptionsIconColor` / `moreOptionsButtonBgColor` / `moreOptionsButtonHoverBgColor` | string | heredan de `mutedTextColor` / transparente / `hoverColor` | Colores del disparador de tres puntos. |
| `moreOptionsPopoverBgColor` / `moreOptionsPopoverBorderColor` / `moreOptionsPopoverTextColor` / `moreOptionsLabelColor` / `moreOptionsDividerColor` | string | heredan de los colores de la tabla | Colores del popover, etiquetas de columna y separadores en la variante `responsive`. |
| `moreOptionsButtonProps` / `moreOptionsPopoverProps` / `moreOptionsScrollBarProps` | object | — | Props adicionales para el `Button`, `MenuPopover` y `ScrollBar` que componen las opciones secundarias. |
| `summary` / `summaryLabel` | object / string | — / `'Total'` | Fila de totales al inicio de `results`; cada clave usa el mismo formato de su columna. Si falta el valor de la primera columna se muestra `summaryLabel`. |
| `cellBgColor` / `cellColor` | string o función `(row, rowIndex, column)` | — | Color de fondo y texto de las celdas de `results`. Cada columna puede sobrescribirlos en `columns` o `uiSchema[field]['ui:options']`. |
| `alternateCellBgColor` | string | `'#f8fafc'` | Fondo de las filas alternas en `results`. Si se pasa `cellBgColor` como string y no esta prop, ambos fondos usan `cellBgColor`. |
| `summaryBgColor` / `summaryTextColor` / `accentColor` | string | — | Colores de los resúmenes y del acento de cabecera. `surfaceColor`, `headerColor`, `headingColor`, `textColor`, `mutedTextColor`, `borderColor` y `hoverColor` también aplican. |
| `resultsScrollBarProps` / `resultsSkeletonProps` | object | — | Props adicionales para `ScrollBar` y `Skeleton` de carga en `results`. Se reenvían al final; en `ScrollBar`, `className` y `style` se combinan con los del panel. |
| `errorLoadingProps` | object | `{}` | En variante B, props adicionales para el `Loading` del estado de error (`variant`, `size`, `text`, `phrases`, `color`, `className`, etc.); se aplican al final. |
| `stickyHeader` | `boolean` | `true` | Mantiene siempre visibles los nombres de columna (en una línea, sin colapsarse ni quedar tapados al filtrar o cargar). La tabla scrollea verticalmente por dentro con `ScrollBar` hasta `maxHeight`, conserva los anchos de columna durante `loading`/vacío/error y aplica una transición suave cuando los datos requieren reajustar anchos; usar `false` solo cuando se prefiera que crezca con todo su contenido. |
| `maxHeight` | `string` \| `number` | `'70vh'` | Alto máximo del área con scroll interno cuando `stickyHeader` está activo. |
| `columns` | `Array` | `[]` | Acepta `header`/`accessor` (estilo A) o `label`/`key` (estilo B) en cualquier variante, además de `type: 'badge' \| 'actions'`, `render(row, index)`, `filter`, `align`, `width`. |
| `keyExtractor` / `rowKey` | `function` / `string` | — / `'id'` | Clave de fila: `keyExtractor(row)` si existe, si no `row[rowKey]`, si no el índice. |
| `expandable` | `{ expandedRowRender, rowExpandable? }` | — | Filas expandibles (también en la variante A). |
| `onRowClick` | `function(row, index)` | — | Click en fila (también en la variante B; convive con `expandable`). |
| `badgeColors` | `{ success, warning, danger }` | — | Colores de badges `{ bg, color }` (ambas variantes). |
| `filterIcon` | componente \| JSX | `Filter` (`lucide-react`) | Ícono del botón de filtro junto al título de cada columna filtrable. Sobrescribible por columna en `col.filter.icon`. |
| `showFilterCount` | `boolean` | `true` | Muestra sobre el ícono de filtro un badge con la cantidad de filtros activos en esa columna. Sobrescribible por columna en `col.filter.showCount`. |
| `filterCountBgColor` / `filterCountTextColor` | `string` | `filterActiveColor` / `'#ffffff'` | Colores del badge contador de filtros activos sobre el ícono de columna. |
| `filterMode` | `'popover'` \| `'cycle'` | `'popover'` | `'popover'` abre un `MenuPopover` al pulsar el ícono de filtro de la columna; `'cycle'` conserva la rotación directa por click. Sobrescribible por columna en `col.filter.mode`. |
| `filterSelectionMode` | `'single'` \| `'multiple'` \| `'none'` | `'single'` | Modo por defecto del `MenuPopover` de filtro: `'single'` (selección única con `Checks`), `'multiple'` (selección múltiple con `Checks`, `value` array), `'none'` (lista limpia de `Button` sin checks). Sobrescribible por columna en `col.filter.selectionMode` (o con `col.filter.multiple` / `col.filter.showChecks`). |
| `filterShowChecks` | `boolean` | `filterSelectionMode !== 'none'` | Muestra u oculta los `Checks` en las opciones del `MenuPopover` de filtro. |
| `filterSearchable` | `boolean` | `false` | Activa un buscador (`Search`, con botón `×` para limpiar) dentro del `MenuPopover` de filtro. Por defecto es `false`; sobrescribible por columna en `col.filter.searchable`. |
| `filterCloseOnSelect` | `boolean` | `false` | Por defecto `false`: el `MenuPopover` permanece abierto al seleccionar una opción y se cierra al hacer click afuera (o con `Escape`). Pasar `true` para cerrar tras elegir; sobrescribible por columna en `col.filter.closeOnSelect`. |
| `showFilterChips` | `boolean` | `true` | Muestra encima de la tabla una barra con `Chip` por cada filtro activo (con botón `×` individual) y un `Button` para limpiar todos los filtros. |
| `showFilterChipIcon` | `boolean` | `true` | Muestra u oculta el ícono de filtro dentro de cada `Chip` activo (usa el mismo ícono de la columna `col.filter.icon` / `filterIcon`). Sobrescribible por columna en `col.filter.showChipIcon`. |
| `filterChipIcon` | componente \| JSX | `filterIcon` (`Filter`) | Ícono por defecto para los chips de filtros activos si se desea diferenciarlo del ícono del encabezado. Sobrescribible por columna en `col.filter.chipIcon`. |
| `filterChipSize` / `filterChipVariant` | `'small'` \| `'medium'` \| `'large'` / `'outlined'` \| `'filled'` \| `'soft'` | `'small'` / `'outlined'` | Tamaño y variante visual reenviados al `Chip` de cada filtro activo. |
| `onClearAllFilters` | `function()` | limpia cada columna filtrable | Callback al pulsar «Limpiar filtros». Si se omite, `Table` limpia automáticamente el filtro de todas las columnas activas llamando a su `filter.onChange`. |
| `formatFilterChipLabel` | `function(columnLabel, optionLabel, ctx) => string` | `` `${columnLabel}: ${optionLabel}` `` | Personaliza el texto de cada chip de filtro activo. |
| `clearFiltersLabel` / `clearFiltersIcon` | `string` / componente | `'Limpiar filtros'` / `X` | Texto e ícono del botón «Limpiar filtros» de la barra de chips. |
| `clearColumnFilterLabel` / `selectAllFilterLabel` | `string` | `'Limpiar'` / `'Todos'` | Textos de los botones de limpiar columna y seleccionar todos (en modo múltiple) en el footer del `MenuPopover`. |
| `showFilterSelectAll` | `boolean` | `true` | Muestra el botón «Todos» (seleccionar todas las opciones habilitadas) en el footer del `MenuPopover` cuando la columna es de selección múltiple. Sobrescribible por columna en `col.filter.showSelectAll`. |
| `filterSearchPlaceholder` / `filterEmptyOptionsLabel` | `string` | `'Buscar opción...'` / `'Sin opciones'` | Placeholders del `Search` opcional (`searchable`) y estado vacío del popover. |
| `filterPopoverMaxHeight` / `filterPopoverZIndex` | `number \| string` / `number` | `240` / `10500` | Alto máximo del `ScrollBar` interno del `MenuPopover` y `z-index` del menú. |
| `filterPopoverBgColor` / `filterPopoverBorderColor` / `filterPopoverTextColor` / `filterPopoverMutedColor` | `string` | heredan de `surfaceColor`/`borderColor`/`textColor`/`mutedTextColor` | Colores del contenedor del `MenuPopover` de filtro. |
| `filterPopoverFooterBgColor` / `filterPopoverFooterBorderColor` | `string` | `'transparent'` / derivado de `filterPopoverBorderColor` | Fondo y borde superior del footer del `MenuPopover` de filtro (donde viven «Todos» y «Limpiar»). |
| `filterOptionHoverBgColor` / `filterOptionSelectedBgColor` / `filterOptionSelectedTextColor` / `filterCheckBgColor` | `string` | derivados de `hoverColor` y `filterActiveColor` | Colores de hover, opción activa y `Checks` dentro del `MenuPopover` de filtro. |
| `filterSelectAllColor` / `filterClearColumnColor` | `string` | `filterActiveColor` / `clearFiltersColor` | Colores de los botones «Todos» y «Limpiar» en el footer del `MenuPopover` de filtro. |
| `filterChipBgColor` / `filterChipTextColor` / `filterChipIconColor` / `filterChipBorderColor` / `filterChipDeleteIconColor` / `clearFiltersColor` | `string` | `'#eff6ff'` / `'#1d4ed8'` / `filterChipTextColor` / `'#bfdbfe'` / `filterChipTextColor` / `'#2563eb'` | Colores de los `Chip` de filtros activos (fondo, texto, ícono, borde y botón `×`) y del botón «Limpiar filtros». |
| `filterChipDeleteIcon` | componente \| JSX | `X` | Ícono personalizado del botón de borrado dentro de cada `Chip` de filtro activo. |
| `filterButtonProps` / `filterPopoverProps` / `filterScrollBarProps` / `filterCheckProps` / `filterOptionButtonProps` / `filterSearchInputProps` / `filterSelectAllButtonProps` / `filterClearColumnButtonProps` | `object` | — | Props passthrough reenviadas a los componentes hijos internos del filtro (`Button`, `MenuPopover`, `ScrollBar`, `Checks`, `Search`). También se aceptan por columna en `col.filter` (`buttonProps`, `popoverProps`, `scrollBarProps`, `checkProps`, `optionButtonProps`, `searchInputProps`, `selectAllButtonProps`, `clearButtonProps`). |
| `filterChipProps` / `clearFiltersButtonProps` | `object` | — | Props passthrough reenviadas al final a cada `Chip` (sobrescriben las props nombradas si coinciden; también aceptado por columna en `col.filter.chipProps`) y al `Button` «Limpiar filtros» de la barra superior. |

**Opciones de `col.filter` por columna:** `{ value, onChange, options: [{ value, label, disabled? }], mode?, selectionMode?, multiple?, showChecks?, showCount?, showSelectAll?, showChipIcon?, searchable?, closeOnSelect?, title?, emptyValue?, chipColumnLabel?, formatChipLabel?, tooltip?, icon?, chipIcon?, maxHeight?, selectAllLabel?, clearLabel?, searchPlaceholder?, emptyLabel?, buttonProps?, popoverProps?, scrollBarProps?, checkProps?, optionButtonProps?, searchInputProps?, selectAllButtonProps?, clearButtonProps?, chipProps? }`. En modo `'multiple'`, `value` es un array de valores seleccionados.

**Variante responsive:** las primeras `responsiveVisibleColumns` se muestran como columnas normales. Si existen más, se agrega una columna angosta con tres puntos; su popover presenta cada columna secundaria como etiqueta/valor y reutiliza el renderer original, incluidos badges, links, inputs y acciones. En celulares muestra por defecto solo la primera columna. El popover se desplaza automáticamente para mantenerse dentro del viewport cuando falta espacio arriba o abajo, y su ancho/alto quedan limitados a la pantalla. El listado usa `ScrollBar`, no scroll nativo.

```jsx
<Table
  variant="responsive"
  columns={columns}
  data={rows}
  responsiveVisibleColumns={3}
  responsiveMobileVisibleColumns={1}
/>
```

**Tabla dinámica (tipos de celda y `schema`):** cada columna acepta `type` para renderizar distintos campos. Los de datos leen `row[key]`; todos los handlers reciben la fila para que el consumidor actualice su estado.

| `type` | Props de columna | Qué renderiza |
|---|---|---|
| `text` (default) | `render?` | Texto plano |
| `number` | `numberFormat?`, `locale?` | Número formateado (`toLocaleString`) |
| `date` | `format?` (`'date'` \| `'datetime'` \| `'time'` \| `fn`), `locale?` | Fecha formateada (`'es-AR'` por default) |
| `link` | `href?` (string/fn), `text?`, `target?`, `onClick?`, `linkColor?` | `<a>`; sin `href` usa el valor como URL |
| `button` | `label`/`text`, `onClick(row)`, `icon?`, `disabled?`, `buttonProps?` | `Button` en la celda |
| `input` | `inputType?` (`'text'` \| `'number'` \| `'email'`…), `onChange(row, next)`, `onCommit(row, next)` (al salir del campo), `placeholder?`, `min?`, `max?`, `disabled?`, `error?`, `bgColor?`, `textColor?` | `Input` editable (`number` entrega un número) |
| `select` | `options: [{ value, label }]`, `onChange(row, next)`, `placeholder?`, `disableClearable?`, `selectorProps?` (objeto o `fn(row)` que se reenvía al `Selector`, ej. `{ variant: 'flat', textColor, bgColor }` para verlo como badge con color por fila) | `Selector` desplegable |
| `datepicker` | `onChange(row, 'YYYY-MM-DD')` (`''` si se usa «Borrar»), `format?`, `locale?`, `placeholder?`, `disabled?`, `accentColor?` | Fecha **editable** con el [CalendarPicker](#calendarpicker) de la librería: la celda muestra la fecha y al hacer click abre el calendario anclado (en un portal, no lo recorta el overflow de la tabla) |
| `switch` | `onChange(row, next)`, `disabled?`, `showIcons?`, `activeColor?`, `inactiveColor?` | `Swich` |
| `checkbox` | `onChange(row, next)`, `disabled?`, `checkedBgColor?` | `Checks` (solo ícono) |
| `badge` / `actions` | ver TableB | Badge / botones de acción |

Los controles interactivos no disparan `onRowClick` ni expanden la fila. `linkColor` (prop de `Table`) define el color por defecto de los links.

En `variant="results"`, el `schema` define columnas y `data` aporta las filas. Cada campo acepta en `uiSchema[field]['ui:options']` las opciones `formatValue(value, row, rowIndex)`, `secondaryKey` (clave para una segunda línea), `cellBgColor` / `cellColor` (valor o función) y `action: { icon, label, onClick(row, rowIndex, column) }`. Las mismas opciones se pueden pasar en `columns` explícitas. La fila `summary` usa `formatValue`, pero no acciones ni colores individuales.
`emptyIcon` y `rowClassName` funcionan también en `results`. Las opciones en `resultsScrollBarProps` y `resultsSkeletonProps` prevalecen sobre los valores que `Table` asigna a esos hijos, salvo `className` y `style` del scroll, que se combinan para conservar la apariencia de la variante.

**Desde un JSON Schema:** `schema` (objeto con `properties`, o array con `items`) y `uiSchema` generan las columnas, igual que `SchemaForm`. El `type` se deduce (`boolean` → `switch`, `format: 'date'` → `date`, `format: 'uri'` → `link`, `number`/`integer` → `number` alineado a la derecha, `enum` → etiqueta con `enumNames`); se fuerza con `'ui:widget'` y se agregan props de columna con `'ui:options'`. `'ui:order'` ordena. Si también pasás `columns`, esas mandan.

**Ejemplo completo (schema + uiSchema + data en JSON):**

```jsx
const schema = {
  type: 'array',
  items: {
    type: 'object',
    properties: {
      nombre:     { type: 'string',  title: 'Nombre' },
      email:      { type: 'string',  title: 'Email' },
      edad:       { type: 'integer', title: 'Edad' },
      web:        { type: 'string',  format: 'uri',  title: 'Sitio' },
      ingreso:    { type: 'string',  format: 'date', title: 'Ingreso' },
      puntos:     { type: 'integer', title: 'Puntos' },
      rol:        { type: 'string',  title: 'Rol', enum: ['admin', 'editor', 'lector'], enumNames: ['Administrador', 'Editor', 'Lector'] },
      estado:     { type: 'string',  title: 'Estado', enum: ['activo', 'pendiente'], enumNames: ['Activo', 'Pendiente'] },
      activo:     { type: 'boolean', title: 'Activo' },
      verificado: { type: 'boolean', title: 'Verificado' },
      acciones:   { type: 'string',  title: 'Acciones' },
    },
  },
};

const uiSchema = {
  'ui:order': ['nombre', 'email', 'edad', 'rol', 'estado', 'web', 'ingreso', 'puntos', 'activo', 'verificado', 'acciones'],
  nombre:     { 'ui:widget': 'input', 'ui:options': { onChange: (row, v) => editar(row.id, 'nombre', v) } },
  email:      { 'ui:widget': 'input', 'ui:options': { inputType: 'email', onCommit: (row, v) => guardar(row.id, { email: v }) } },
  edad:       { 'ui:widget': 'input', 'ui:options': { min: 0, max: 120, onChange: (row, v) => editar(row.id, 'edad', v), width: '110px' } },
  rol:        { 'ui:widget': 'select', 'ui:options': { onChange: (row, v) => editar(row.id, 'rol', v) } },
  estado:     { 'ui:widget': 'badge', 'ui:options': { badgeType: (row) => (row.estado === 'activo' ? 'success' : 'warning') } },
  ingreso:    { 'ui:options': { format: 'date' } },
  activo:     { 'ui:options': { align: 'center', onChange: (row, v) => editar(row.id, 'activo', v) } },
  verificado: { 'ui:widget': 'checkbox', 'ui:options': { align: 'center', onChange: (row, v) => editar(row.id, 'verificado', v) } },
  acciones:   { 'ui:widget': 'button', 'ui:options': { label: 'Ver ficha', align: 'right', onClick: (row) => abrirFicha(row.id) } },
};

// data: llega tal cual de un JSON/API
const data = [
  { "id": 1, "nombre": "Ana Gómez",  "email": "ana@correo.com",  "edad": 31, "web": "https://ana.dev",
    "ingreso": "2024-03-12", "puntos": 1250, "rol": "admin",  "estado": "activo",    "activo": true,  "verificado": true },
  { "id": 2, "nombre": "Luis Pérez", "email": "luis@correo.com", "edad": 27, "web": "https://luis.io",
    "ingreso": "2025-11-02", "puntos": 430,  "rol": "editor", "estado": "pendiente", "activo": false, "verificado": false }
];

<Table variant="B" schema={schema} uiSchema={uiSchema} data={data} keyExtractor={(r) => r.id} />
```

**Variante B (badges, acciones, filas expandibles):** el schema funciona igual con `variant="B"`. Los extras de B se piden así: `'ui:widget': 'badge'` + `badgeType` (colores con `badgeColors`), `'ui:widget': 'actions'` + `'ui:options': { actions: [{ label, onClick(row), disabled?(row), icon? }] }`, y las filas expandibles con la prop `expandable` de la tabla (no es de una columna, así que no va dentro del schema). Ver el story `VarianteBDesdeSchema`.

`editar(id, campo, valor)` y `guardar(id, cambios)` son funciones del consumidor (típicamente un `setRows` o una llamada a la API): la tabla nunca modifica `data` por sí misma.

```jsx
<Table
  variant="B"
  schema={{ type: 'array', items: { type: 'object', properties: {
    nombre: { type: 'string', title: 'Nombre' },
    activo: { type: 'boolean', title: 'Activo' },
    nacimiento: { type: 'string', format: 'date', title: 'Nacimiento' },
  } } }}
  uiSchema={{ activo: { 'ui:options': { onChange: (row, next) => guardar(row.id, next) } } }}
  data={rows}
  keyExtractor={(r) => r.id}
/>
```

Diferencias que se conservan por variante: el estado de error (A: ícono + mensaje + "Reintentar"; B: `Loading` con frases) y el `emptyMessage` por defecto (A sin punto final, B con punto).

---

### Swich

Componente interruptor (toggle switch) interactivo con animación de onda (ripple), tooltip de estado y opciones visuales para mostrar íconos en el thumb (redondito blanco) o etiquetas de texto en el espacio libre del track.

**Import:**
```jsx
import Switch from 'screens/components/Swich'; // o import { Swich } from 'anteriority-ui'
```

**Uso básico:**
```jsx
const [enabled, setEnabled] = useState(false);

<Switch value={enabled} onChange={setEnabled} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | `boolean` | `false` | Estado actual del interruptor (`true` = activo / habilitado, `false` = inactivo). |
| `onChange` | `function(boolean)` | — | Callback invocado al alternar el estado con el nuevo valor booleano. |
| `disabled` | `boolean` | `false` | Deshabilita la interacción del switch. |
| `activeColor` | `string` | `'#088d4f'` | Color de fondo del switch cuando está activo. |
| `inactiveColor` | `string` | `'#919191'` | Color de fondo del switch cuando está inactivo. |
| `thumbColor` | `string` | `'#ffffff'` | Color del círculo deslizante (thumb / redondito blanco). |
| `variant` | `'default'` \| `'icons'` \| `'labels'` \| `'both'` | `'default'` | Variante visual: `'icons'` muestra check/X en el thumb; `'labels'` muestra SI/NO en la parte libre del track; `'both'` activa ambos. |
| `size` | `'default'` \| `'small'` | `'default'` | Tamaño del interruptor (`'default'` 50×24 px; `'small'` 32×18 px para barras compactas como el footer de `ChatComposer`). |
| `showIcons` / `icons` | `boolean` | `true` | Muestra un check cuando está activo y una X cuando está inactivo dentro del círculo blanco (thumb). Es el comportamiento por defecto; para un switch liso usar `showIcons={false}` (con `icons` sin definir). |
| `showLabels` / `labels` | `boolean` | `false` | Muestra texto descriptivo en la parte que queda libre del track (por defecto "SI" cuando está activo y "NO" cuando está inactivo). |
| `yesText` | `string` | `'SI'` | Texto para el estado activo cuando `showLabels` está habilitado. |
| `noText` | `string` | `'NO'` | Texto para el estado inactivo cuando `showLabels` está habilitado. |
| `iconActiveColor` | `string` | `activeColor` | Color del ícono de check dentro del thumb. |
| `iconInactiveColor` | `string` | `inactiveColor` | Color del ícono de X dentro del thumb. |
| `labelActiveColor` | `string` | `'#ffffff'` | Color del texto "SI" en el track. |
| `labelInactiveColor` | `string` | `'#ffffff'` | Color del texto "NO" en el track. |
| `showTooltip` | `boolean` | `true` | Habilita o deshabilita el tooltip flotante de estado. Pasar `false` para no mostrar tooltip. |
| `tooltip` | `boolean` \| `string` \| `{ enabled?, disabled? }` | — | Configura el tooltip. Si es `false`, oculta el tooltip; si es un `string`, muestra ese texto fijo; si es un objeto, permite personalizar los textos según el estado. |
| `className` | `string` | `''` | Clase CSS adicional en el elemento `<button>`. |
| `style` | `object` | `{}` | Estilos inline adicionales. |

**Ejemplos:**
```jsx
// Switch con Check / X en el redondito blanco (thumb)
<Switch value={value} onChange={setValue} showIcons />

// Switch con texto SI / NO en la parte que queda libre (track)
<Switch value={value} onChange={setValue} showLabels />

// Switch con ambos
<Switch value={value} onChange={setValue} variant="both" />

// Switch sin tooltip
<Switch value={value} onChange={setValue} showTooltip={false} />

// Switch con tooltip personalizado
<Switch value={value} onChange={setValue} tooltip="Activar notificaciones" />
```

---

### Text

Bloque de texto genérico (título o párrafo) para usar dentro de layouts como `Container` o `Frame` cuando se necesita meter texto suelto sin armar un componente nuevo. La `variant` define tanto el tag HTML semántico (`h1`/`h2`/`h3`/`p`/`span`) como su tamaño de fuente por defecto. Incluye además un set de animaciones de entrada/salida opcionales (`animate`) para títulos o textos destacados. Soporta **emojis**, **íconos** de react-icons (con la prop `icon` o inline con `{icon:Nombre:color}`) y **markdown** (`markdown`), pensado para mostrar lo que devuelve [EmojiPicker](#emojipicker).

**Import:**
```jsx
import Text from '../Text'; // export default (index.jsx)
```

**Uso básico:**
```jsx
<Text variant="h2">Título de la sección</Text>
<Text>Texto de párrafo normal.</Text>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `children` | node | — | Contenido del texto. Solo se usa como texto plano (string) en las animaciones `typing` y `letter-fade-in`/`letter-fade-out`; con cualquier otro `animate` (o sin animación) puede ser cualquier `node`. |
| `variant` | `'h1' \| 'h2' \| 'h3' \| 'body' \| 'caption' \| 'inherit'` | `'body'` | Define el tag HTML (`h1`/`h2`/`h3`/`p`/`span`) y el tamaño/peso de fuente. `'inherit'` hereda tipografía, peso, tamaño y color del elemento padre (ideal dentro de `Chip`, `Button`, badges). |
| `color` | string | — | Color del texto (`--text-color`; default `#0f172a`, `#64748b` en `caption`, `inherit` en `inherit`) |
| `align` | `'left' \| 'center' \| 'right'` | `'left'` | Alineación del texto (`text-align`) |
| `truncate` | boolean | `false` | Trunca el texto en una sola línea con puntos suspensivos (`...`) usando `text-overflow: ellipsis` y `white-space: nowrap`. |
| `maxLines` | number | — | Trunca el texto en `N` líneas con puntos suspensivos (`-webkit-line-clamp`). Si es `1`, equivale a `truncate`. |
| `noWrap` | boolean | `false` | Evita saltos de línea (`white-space: nowrap`) sin cortar con puntos suspensivos. |
| `tooltip` | `boolean \| string` | `false` | Con `true`, muestra el texto completo en un `ModalTooltip` al pasar el mouse/enfocar **solo cuando el texto realmente se trunca**; si se pasa un string, muestra siempre ese tooltip. |
| `tooltipPosition` / `tooltipBgColor` / `tooltipTextColor` / `tooltipProps` | `'auto'\|'top'\|'bottom'\|'left'\|'right'` / string / string / object | `'auto'` / — | Posición, colores y passthrough del `ModalTooltip` interno cuando `tooltip` está activo. |
| `className` | string | `''` | Clase CSS adicional |
| `style` | object | — | Estilos inline adicionales, mergeados con los internos |
| `icon` | string | — | Ícono (nombre de react-icons, ej. `'SiReact'`) o emoji (`'🚀'`) junto al texto — acepta directo el `value` de `EmojiPicker` (se renderiza con [DynamicIcon](#dynamicicon)) |
| `iconColor` | string | — | Color del ícono de `icon` (hereda el del texto por default; no afecta a emojis) |
| `iconSize` | string \| number | `'1.1em'` | Tamaño del ícono (también el de los `{icon:...}` inline) |
| `iconGap` | string | `'0.4em'` | Separación entre el ícono y el texto |
| `iconPosition` | `'start' \| 'end'` | `'start'` | Lado del texto donde va `icon` |
| `markdown` | boolean | `false` | Renderiza `children` (string) como markdown vía [MarkdownContent](#markdowncontent) (carga perezosa). El contenedor pasa a ser un `<div>` en vez del tag de `variant`; `typing` y `letter-fade-*` se ignoran (se muestra estático) |
| `animate` | `'fade-in' \| 'fade-out' \| 'typing' \| 'letter-fade-in' \| 'letter-fade-out' \| 'rise-and-fade'` | — | Animación aplicada al montar. Sin esta prop, el texto se muestra estático. |
| `duration` | number (ms) | `800` | Duración total de la animación para `fade-in`, `fade-out`, `letter-fade-in` y `letter-fade-out`. En las letter-fade, se reparte entre todas las letras (cada una anima con un delay escalonado). |
| `typingSpeed` | number (ms) | `50` | Milisegundos entre cada letra en `animate="typing"`. |
| `riseDuration` | number (ms) | `1000` | Duración de la animación en `animate="rise-and-fade"`. |
| `riseDelay` | number (ms) | `400` | Espera antes de que arranque `rise-and-fade` (útil para encadenar varios `Text` en secuencia). |

**Ejemplos:**
```jsx
<Text variant="h1">Título principal</Text>
<Text variant="h3" color="#2563eb" align="center">Subtítulo centrado</Text>
<Text variant="caption">Nota aclaratoria</Text>

{/* Aparece letra por letra como si se tipeara */}
<Text animate="typing" typingSpeed={30}>Escribiendo texto...</Text>

{/* Íconos y emojis: prop `icon` (acepta el valor de EmojiPicker) o tokens inline en el texto */}
<Text variant="h2" icon={value} iconColor={color}>Título con ícono</Text>
<Text>Hecho con {'{icon:SiReact:#06b6d4}'} React y {'{icon:FaHeart:#e11d48}'} cariño 🚀</Text>

{/* Markdown (soporta también {icon:...}, {color:...}{/color} y el resto de MarkdownContent) */}
<Text markdown>{'## Hola {icon:SiMarkdown}\n\nTexto **en negrita** con emojis 🎉'}</Text>

{/* Fade-in del bloque completo */}
<Text variant="h1" animate="fade-in" duration={1000} color="#0d52f8">
  Apareciendo suavemente
</Text>

{/* Cada letra aparece/desaparece con su propio delay escalonado */}
<Text animate="letter-fade-in" duration={1500}>Texto letra por letra...</Text>
<Text animate="letter-fade-out" duration={1500}>Desaparece de atrás hacia adelante...</Text>

{/* Sube y se desvanece tras un delay — útil para intros/splash */}
<Text
  variant="h1"
  animate="rise-and-fade"
  riseDelay={500}
  riseDuration={1200}
  color="#8b5cf6"
  align="center"
>
  Palabra que sube y desaparece
</Text>
```

**Notas:** `fade-in`/`fade-out`/`rise-and-fade` animan el bloque completo (el `Tag` resultante); `letter-fade-in`/`letter-fade-out` envuelven cada carácter en su propio `span` con `animationDelay` escalonado (de izquierda a derecha para `-in`, de derecha a izquierda para `-out`) — por eso solo soportan `children` como string, cualquier otro nodo se ignora en el cálculo de letras. `typing` reconstruye el string letra por letra con `setInterval` y muestra un cursor parpadeante (`border-right`) mientras dura la animación. Ninguna animación hace loop ni se revierte sola: son de una sola pasada al montar (controlar su repetición vía `key` desde el padre, como hace `KeyboardShortcut`/`ModalTooltip` en otros componentes del repo para resetear animaciones).

---

### Toast

Notificación flotante (tarjeta con ícono por tipo, título, mensaje, acción opcional y barra de caducidad). Título y mensaje se renderizan con [Text](#text), así que heredan sus animaciones. Se cierra sola tras `duration` ms — la barra se pausa al pasar el mouse — o con el botón ✕. Montala dentro de tu propio contenedor fijo (esquina de la pantalla) y quitala de tu estado en `onClose`.

**Import:**
```jsx
import { Toast } from 'anteriority-ui';
```

**Uso básico:**
```jsx
const [toasts, setToasts] = useState([]);
const remove = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

<Toast id={1} type="success" title="¡Listo!" message="Los cambios se guardaron." onClose={remove} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `id` | string \| number | — | Identificador que recibe `onClose` |
| `type` | `'success' \| 'error' \| 'info' \| 'warning'` | `'success'` | Define el ícono y el color de acento. `error` se anuncia como `role="alert"`, el resto como `role="status"` |
| `title` | node | — | Título en negrita |
| `message` | node | — | Cuerpo del mensaje (acepta texto o nodos) |
| `animate` | string | `'letter-fade-in'` | Animación de [Text](#text) aplicada al mensaje (`'letter-fade-in'`, `'fade-in'`, `'typing'`, etc.). Solo aplica si `message` es texto |
| `action` | `{ label, onClick }` | — | Botón de acción. Al usarlo ejecuta `onClick` y cierra la notificación |
| `icon` | componente (lucide-react) | según `type` | Reemplaza el ícono del tipo |
| `duration` | number (ms) | `4000` | Tiempo antes de cerrarse solo. `0` = no se cierra sola |
| `showProgress` | boolean | `true` | Muestra la línea de caducidad inferior, dibujada con [CountdownBar](#countdownbar) en el color de acento (se encoge en `duration` ms y se pausa con el hover) |
| `pauseOnHover` | boolean | `true` | Pausa el temporizador y la barra mientras el mouse está encima |
| `closable` | boolean | `true` | Muestra el botón ✕ |
| `closeLabel` | string | `'Cerrar notificación'` | `aria-label` del botón ✕ |
| `onClose` | function | — | `(id) => void`, se llama al terminar la animación de salida (por tiempo, ✕ o acción) |
| `bgColor` | string | tinte del tipo (ej. `#f0fdf4` en `success`) | Fondo de la tarjeta |
| `textColor` | string | `#0f172a` | Color del título |
| `mutedColor` | string | `#64748b` | Color del mensaje |
| `iconColor` | string | color sólido del tipo (ej. `#22c55e` en `success`) | Fondo del círculo del ícono |
| `iconTextColor` | string | `#ffffff` | Color del ícono dentro del círculo |
| `borderColor` | string | borde del tipo (ej. `#86efac` en `success`) | Borde de la tarjeta |
| `accentColor` | string | color oscuro del tipo (ej. `#16a34a` en `success`) | Color del texto de la acción y de la barra de caducidad |
| `hoverColor` | string | `#f1f5f9` | Fondo del botón ✕ al pasar el mouse |
| `className`, `style` | string, object | — | Clase y estilos del contenedor |

Colores por tipo (tarjeta / borde / círculo del ícono): `success` `#f0fdf4` / `#86efac` / `#22c55e`; `info` `#eff6ff` / `#93c5fd` / `#3b82f6`; `warning` `#fefce8` / `#fde047` / `#eab308`; `error` `#fef2f2` / `#fca5a5` / `#ef4444`.

**Ejemplos:**
```jsx
<Toast type="error" title="Error de conexión" message="No se pudo contactar al servidor." duration={5000} onClose={remove} />

<Toast
  type="info"
  title="Mensaje eliminado"
  message="La conversación se movió a la papelera."
  action={{ label: 'Deshacer', onClick: undo }}
  onClose={remove}
/>

{/* No se cierra sola: el usuario la descarta con ✕ */}
<Toast type="warning" title="Sesión por expirar" duration={0} onClose={remove} />
```

**Notas:** La animación de salida dura 300 ms (se desvanece y sube suavemente) antes de llamar a `onClose`, así que quitar el elemento de tu estado en ese callback no corta la transición. Si la prop `duration` cambia, el temporizador se reinicia. Con `prefers-reduced-motion` se desactivan las animaciones de entrada, salida y barra.

---

### ToggleCard

Tarjeta informativa/aviso con icono, título y descripción (con soporte de texto resaltado tipo `**negrita**`), acción custom y botón de cierre opcional.

**Import:**
```jsx
import ToggleCard from 'screens/components/ToggleCard';
```

**Uso básico:**
```jsx
<ToggleCard title="Nueva funcionalidad disponible" description="Ahora puedes **destacar** texto." icon={Info} />
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `title` | `string`\|`node` | — | Título de la tarjeta (si es `string`, se procesa con `formatHighlightedText` para resaltar `**texto**`). |
| `description` | `string`\|`node` | — | Descripción de la tarjeta (mismo procesamiento de resaltado si es `string`). |
| `icon` | `component` | — | Icono mostrado junto al título. |
| `action` | `node` | — | Elemento de acción custom (p. ej. un botón) mostrado en la sección de acciones. |
| `children` | `node` | — | Contenido adicional renderizado debajo del bloque principal. |
| `onClose` | `function` | — | Si se define, muestra un botón de cierre. |
| `closeText` | `string` | `"Cerrar"` | Texto del botón de cierre. |
| `variant` | `"default"` \| `"floating"` | `"default"` | `"floating"` aplica un estilo flotante/elevado. |
| `onClick` | `function` | — | Si se define, hace clicable toda la tarjeta. |
| `backgroundColor` | `string` | — | Color de fondo custom. |
| `borderColor` | `string` | — | Color de borde custom. |
| `titleColor` | `string` | — | Color del título. |
| `descriptionColor` | `string` | — | Color de la descripción. |
| `iconColor` | `string` | — | Color del icono. |

**Ejemplos:**
```jsx
<ToggleCard
  title="Acción requerida"
  description="Revisa los cambios pendientes antes de continuar."
  icon={Info}
  action={<button type="button">Revisar</button>}
  backgroundColor="#fef3c7"
  borderColor="#f59e0b"
  onClick={() => console.log('card clicked')}
/>
```

**Notas:** Es usado internamente por `PasswordResetPanel` (variant `"floating"`) para mostrar avisos flotantes de estado.

---

### TopBar

Barra superior de navegación de 3 secciones (izquierda / centro / derecha), estilo "top nav" de apps tipo GitHub: logo + breadcrumb a la izquierda, buscador centrado con atajo de teclado, y botones de acción (casi cuadrados, con borde fino y fondo gris claro) + separador vertical + usuario con menú desplegable a la derecha. Reutiliza `Breadcrumbs` para la navegación jerárquica y `Profile/Avatar` para el avatar de usuario.

**Import:**
```jsx
import TopBar from '../TopBar/index'; // export default
```

**Uso básico:**
```jsx
<TopBar
  logo={<Logo />}
  breadcrumbItems={[{ label: 'Mi Empresa', onClick: goHome }, { label: 'Proyecto' }]}
  searchProps={{ value, onChange: (e) => setValue(e.target.value) }}
  actions={[{ icon: Bell, tooltip: 'Notificaciones', badge: 3, onClick: openNotifications }]}
  user={{ name: 'Jane Doe', email: 'jane.doe@example.com' }}
  userMenuItems={[{ label: 'Cerrar sesión', icon: LogOut, variant: 'danger', onClick: logout }]}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `uiConfig` / `config` | object | — | Configuración declarativa por JSON vía `common/ui-config` (`header.title`, `header.icon`, `header.badge`/`badges`, `header.actions`, `breadcrumbItems`, `navLinks`, `ctaButton`, `user`, `theme`, `colors` sanitizados, `behavior.autoHide`, `behavior.collapseActionsOnMobile`, `behavior.showDivider`). Las props explícitas tienen prioridad. |
| `onAction` | `(actionId, ctx) => void` | — | Callback único para acciones declarativas definidas en `actions`/`ctaButton`/`badges` vía JSON (`uiConfig`). |
| `theme` | `'light'` \| `'dark'` | — | Paleta base desde `common/theme/colors.js` (`TopBar.THEMES`); sobrescribible con `bgColor`/`textColor`/etc. |
| `children` | node | — | Contenido JSX libre dentro de la barra (sin props adicionales, `<TopBar />` renderiza únicamente la barra limpia con su fondo y borde inferior). |
| `collapseActionsOnMobile` | boolean | `false` | Opt-in: si es `true`, en pantallas `< 768px` agrupa `actions` dentro del botón `···` (`MobileActionsPanel`). Por defecto es `false` (no aparece el botón de tres puntos). |
| `badge` / `badges` | string \| object \| array | — | Uno o varios badges declarativos junto al título/breadcrumb vía `UiBadgeList`. |
| `logo` | node | — | Contenido del logo (ej. un `<svg>` o `<img>`), renderizado en un botón si se pasa `onLogoClick`. |
| `onLogoClick` | `function()` | — | Si se define, el logo se vuelve clickeable. |
| `breadcrumbItems` | array de `{ label, icon?, onClick? }` | — | Si se define y no está vacío, renderiza `Breadcrumbs` con estos items (mismo formato que el componente `Breadcrumbs`). Tiene prioridad sobre `title`. |
| `title` | string | — | Título simple mostrado cuando no hay `breadcrumbItems`. |
| `searchProps` | `{ value, onChange, placeholder?, shortcut?, onFocus?, onBlur? }` | — | Si se define, renderiza un input de búsqueda estilizado con ícono y badge de atajo de teclado a la derecha (ej. `/`). `shortcut: false` oculta el badge. Tiene prioridad sobre `centerContent`. |
| `centerContent` | node | — | Contenido libre para la sección central (alternativa a `searchProps` para casos custom). |
| `actions` | array de `{ key?, icon, tooltip?, badge?, onClick?, disabled? }` | `[]` | Botones de acción a la derecha (casi cuadrados — `border-radius: 6px`, no círculos). `icon` es un componente (ej. de `lucide-react`); `tooltip` envuelve el botón en `ModalTooltip`. `badge` es flexible: `true` muestra un punto de notificación; cualquier otro valor truthy (número o string, ej. `3`, `'Nuevo'`) se muestra como texto dentro de un pill superpuesto en la esquina; `undefined`/`false`/`null` no muestra nada. Pensado para números cortos (1-2 dígitos) o texto corto — un string largo se desborda del pill. |
| `user` | `{ name?, email?, avatarUrl? }` | — | Si se define, muestra el avatar de usuario (`Profile/Avatar`) con menú desplegable al hacer click. |
| `userMenuItems` | array de `{ id?, label, icon?, onClick?, variant? }` | `[]` | Items del menú de usuario (variant `'danger'` los resalta en rojo). |
| `className` | string | `''` | Clase adicional en el `<header>` raíz. |
| `autoHide` | boolean | `false` | Auto-ocultado: la barra se desliza hacia arriba cuando el puntero no está sobre ella y vuelve a aparecer al acercar el puntero al borde superior, donde estaba. Ver nota de auto-ocultado debajo. |
| `autoHideDelay` | number | `600` | Milisegundos que espera, tras salir el puntero, antes de ocultar la barra (evita parpadeos si el puntero la roza). Solo con `autoHide`. |
| `autoHideTriggerHeight` | number | `12` | Alto en px de la franja invisible en el borde superior que vuelve a mostrar la barra al acercar el puntero. Solo con `autoHide`. |
| `autoHideShowHandle` | boolean | `true` | Muestra una pestaña con una flecha hacia abajo colgando del borde superior mientras la barra está oculta, para que se note que hay una barra. Con `false` solo queda la franja invisible. Solo con `autoHide`. |
| `autoHideHandlePosition` | `'left'` \| `'center'` \| `'right'` | `'center'` | Posición horizontal de la pestaña. Solo con `autoHide`. |
| `autoHideHandleLabel` | string | `'Mostrar barra superior'` | `aria-label`/`title` de la pestaña (es un botón: el click o el foco también muestran la barra). Solo con `autoHide`. |
| `showDivider` | boolean | `true` | Si es `true` y hay tanto `actions` (no vacío) como `user`, muestra una línea divisora vertical entre el grupo de acciones y el avatar. |
| `bgColor` | string | — | Color de fondo de la barra (`--topbar-bg`). |
| `textColor` | string | — | Color del texto/título y del crumb activo (`--topbar-text`, también se usa como `currentColor` de `Breadcrumbs` si no se pasa `breadcrumbCurrentColor`). |
| `borderColor` | string | — | Color del borde inferior (`--topbar-border`). |
| `iconColor` | string | — | Color de los íconos de acción y del buscador (`--topbar-icon`). |
| `accentColor` | string | — | Color de foco del buscador; también default del fondo del badge si no se pasa `badgeBgColor` (`--topbar-accent`). |
| `searchBgColor` | string | — | Color de fondo del input de búsqueda (`--topbar-search-bg`). Ajustar junto con `bgColor` en temas oscuros — sin esta prop, el buscador mantiene su fondo claro default. |
| `actionBgColor` | string | — | Color de fondo de los botones de acción (`--topbar-action-bg`). |
| `actionBorderColor` | string | — | Color de borde de los botones de acción (`--topbar-action-border`). Pasar `"transparent"` para quitar visualmente el borde (sigue ocupando 1px de layout). |
| `dividerColor` | string | — | Color de la línea divisora entre acciones y usuario (`--topbar-divider`). |
| `badgeBgColor` | string | — | Color de fondo del badge (punto o pill numérico) (`--topbar-badge-bg`). Si no se pasa, cae a `accentColor` y luego al rojo default. |
| `badgeTextColor` | string | — | Color del texto dentro del badge numérico/texto (`--topbar-badge-text`). |
| `breadcrumbLinkColor` | string | `'#64748b'` | Color de los crumbs clicables (pasa a `Breadcrumbs.linkColor`). El default de `Breadcrumbs` está pensado para fondo oscuro, por eso `TopBar` pisa este valor con uno legible en su tema claro default. |
| `breadcrumbCurrentColor` | string | `'#0f172a'` | Color del crumb activo cuando no se pasa `textColor` (pasa a `Breadcrumbs.currentColor`). |
| `loading` | boolean | `false` | Activa el estado de carga utilizando el componente `Skeleton` para logo, breadcrumbs/título, buscador y acciones, conservando la estructura y layout sin saltos visuales. |
| `isLoading` | boolean | `false` | Alias de conveniencia para `loading`. |
| `skeletonActionsCount` | number | `3` (o `actions.length`) | Cantidad de botones de acción a mostrar como skeleton durante el estado de carga. |
| `actionHover` | boolean | `true` | Controla si los botones de acción tienen efecto hover. Pasar `false` para quitar/desactivar el hover por completo. |
| `actionHoverBgColor` | string | `'#e2e8f0'` | Color de fondo en hover para los botones de acción (`--topbar-action-hover-bg`). |
| `actionHoverTextColor` | string | `'#0f172a'` | Color de texto/icono en hover para los botones de acción (`--topbar-action-hover-text`). |
| `actionHoverBorderColor` | string | `'#e2e8f0'` | Color del borde en hover para los botones de acción (`--topbar-action-hover-border`). |
| `actionRippleColor` | string | `'rgba(15, 23, 42, 0.28)'` | Color de la animación de onda (ripple/olas) al hacer click en los botones de acción (`--topbar-action-ripple`). |



**Ejemplos:**
```jsx
// Con título simple en vez de breadcrumb
<TopBar logo={<Logo />} title="Panel de administración" actions={actions} user={user} />

// Tema oscuro estilo GitHub, logrado solo con props de color
<TopBar
  logo={<Logo />}
  breadcrumbItems={breadcrumbItems}
  searchProps={searchProps}
  actions={actions}
  user={user}
  bgColor="#0d1117"
  textColor="#e6edf3"
  borderColor="#30363d"
  iconColor="#9198a1"
  accentColor="#2f81f7"
  searchBgColor="#161b22"
  breadcrumbLinkColor="#9198a1"
/>
```

**Notas:** El menú de usuario se renderiza vía `createPortal` a `document.body` (mismo patrón que el menú de usuario de `Sidebar`), posicionado contra el botón del avatar. `actions` son completamente genéricas — no asume ningún set fijo de íconos (notificaciones, mensajes, ayuda, etc. quedan a elección del consumidor). El atajo de teclado Ctrl/Cmd+K para abrir el `CommandPalette` (`useCommandPaletteShortcut` en `utils.js`) usa el hook genérico `useKeyboardShortcut` (`common/hooks/useKeyboardShortcut.js`), reutilizable para registrar cualquier otro atajo global (`{ key, ctrlOrMeta, shift, alt, enabled, onTrigger }`) sin reimplementar el listener de teclado a mano en cada componente nuevo.

**Responsive:** `leftSection` (logo + breadcrumb/título) se encoge primero y trunca con ellipsis; `rightSection` (acciones + divisor + avatar + `ctaButton`) nunca se encoge, para que los botones nunca queden apretados ni se superpongan entre sí. Por debajo de 1023px el buscador central se angosta, por debajo de 767px se oculta por completo (el consumidor puede ofrecer una lupa en `actions` para ese breakpoint) y el header pasa a `flex-wrap` como red de seguridad si aun así no entra todo en una fila; por debajo de 479px se reducen aún más los paddings de los botones de acción y el ancho máximo de breadcrumb/título.

**Auto-ocultado (`autoHide`):** con `autoHide`, la barra se desliza hacia arriba y se desvanece `autoHideDelay` ms después de que el puntero sale de ella, y vuelve a aparecer al instante cuando el puntero entra a una franja invisible de `autoHideTriggerHeight` px en el borde superior (el lugar donde estaba) o a la propia barra. Mientras está oculta queda una pestaña con una flecha hacia abajo colgando de ese borde (`autoHideShowHandle`, `autoHideHandlePosition`); usa los mismos colores del `TopBar` (`bgColor`, `borderColor`, `iconColor`, `textColor`, `accentColor`), así que se recolorea con esas props. Cosas a tener en cuenta:
- **Pasa a overlay:** con `autoHide` activo la barra deja de ocupar lugar en el layout (se dibuja `position: absolute` encima del contenido, con `z-index` 1100, pisable con la variable CSS `--topbar-auto-hide-z-index`). Así el contenido de abajo no salta al ocultarse/mostrarse, pero si necesitás que no quede tapado hay que dejarle ese espacio al contenido (ej. un `padding-top`).
- **No se oculta** mientras tenga el foco adentro (navegación por teclado: al tabular hacia la barra oculta, vuelve a aparecer), mientras esté abierta la paleta de comandos, el panel de acciones mobile o la búsqueda mobile, ni mientras el puntero esté sobre un menú abierto desde la barra (ej. el de usuario).
- **Solo con hover:** en dispositivos táctiles (sin `(hover: hover) and (pointer: fine)`) se ignora y la barra queda siempre visible, porque no habría forma de volver a mostrarla.
- Respeta `prefers-reduced-motion` (sin animación). No afecta al estado `loading` (el skeleton siempre se ve).

---

### UserEditPopover

Popover (basado en MUI `Popover`) para editar el nombre de usuario, con guardado contra la API real.

**Import:**
```jsx
import UserEditPopover from 'screens/components/UserEditPopover';
```

**Uso básico:**
```jsx
<UserEditPopover
  open={open}
  anchorEl={anchorEl}
  onClose={() => setOpen(false)}
  currentName="Ana Gomez"
  onSuccess={(name) => setUsername(name)}
/>
```

**Props:**

| Prop          | Tipo                | Default | Descripción                                                                                                                          |
| ---------------| ---------------------| ---------| --------------------------------------------------------------------------------------------------------------------------------------|
| `open`        | `boolean`           | —       | Controla la visibilidad del popover.                                                                                                 |
| `anchorEl`    | `HTMLElement`       | —       | Nodo DOM al que se ancla el popover (requerido por MUI `Popover`).                                                                   |
| `onClose`     | `function`          | —       | Callback al cerrar el popover (también se llama tras guardar).                                                                       |
| `currentName` | `string`            | —       | Nombre actual, usado para precargar el input al abrir.                                                                               |
| `onSuccess`   | `function(newName)` | —       | Callback invocado con el nuevo nombre tras un guardado exitoso (o incluso si la llamada a la API falla, como fallback para pruebas). |
| `autoCorrect` | `boolean \| object \| 'on' \| 'off'` | `true` | Autocorrección ortográfica en español en el campo de nombre; pasar `false` para desactivarla. |
| `bgColor`     | `string`            | —       | Color de fondo del popover (`--usereditpopover-bg`).                                                                                 |
| `saveColor`   | `string`            | —       | Color del botón guardar (`--usereditpopover-save`).                                                                                  |
| `cancelColor` | `string`            | —       | Color del botón cancelar (`--usereditpopover-cancel`).                                                                               |

**Ejemplos:**
```jsx
<UserEditPopover open={true} anchorEl={anchorEl} currentName="" onClose={() => {}} onSuccess={(name) => console.log('saved name', name)} />
```

**Notas:** Al guardar, llama a `updateUserName` de `features/user-profile/api.js` y a `getUserId` de `common/storage/LocalStorage.js`. Para que la petición real funcione en una app consumidora es necesario tener configurado `configureApiClient` (`common/api/client.js`); si la llamada falla, el componente igual invoca `onSuccess` con el nombre local como fallback para pruebas.

---

### NotificationsPanel

Panel de notificaciones y mensajes con soporte para scroll interno, descartado de ítems, acciones por ítem, estados de carga (Skeleton y Spinner) y un estado vacío (*empty state*) espacioso y personalizable. Si el título o el mensaje hacen referencia a mensajes/correo, detecta el contexto automáticamente y muestra los íconos de sobre correspondientes.

**Import:**
```jsx
import NotificationsPanel from 'screens/components/NotificationsPanel';
// o desde el barrel:
import { NotificationsPanel } from 'anteriority-ui';
```

**Uso básico (con notificaciones):**
```jsx
<NotificationsPanel
  title="Notificaciones"
  notifications={[
    {
      id: 1,
      title: 'Nueva cita agendada',
      message: 'Se agendó una cita para mañana a las 15:00.',
      timestamp: 'Hace 5 minutos',
    },
  ]}
  onDismiss={(id) => handleDismiss(id)}
/>
```

**Uso estado vacío (Mensajes / Screenshot):**
```jsx
<NotificationsPanel
  title="Mensajes"
  emptyMessage="No tienes mensajes."
  notifications={[]}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `title` | `string` | `'Notificaciones'` | Título del panel. Si contiene palabras como "mensaje", "mail" o "chat", adapta los íconos por defecto a correo. |
| `icon` | `ReactNode` | `<Bell size={20} />` \| `<Mail size={20} />` | Ícono del encabezado. Si no se pasa, se deduce según el contexto del título. |
| `notifications` | `Array<NotificationItem>` | `[]` | Lista de notificaciones a mostrar. Si está vacía, muestra el contenedor de estado vacío. |
| `onDismiss` | `function(id)` | — | Callback invocado cuando el usuario descarta una notificación. |
| `emptyTitle` | `string` | — | Título opcional para el estado vacío (ej. `"Bandeja limpia"`). |
| `emptyMessage` | `string` | `'No tenés notificaciones nuevas.'` | Mensaje descriptivo del estado vacío. |
| `emptyIcon` | `ReactNode \| ReactComponent \| boolean` | Auto (`MailX` o `BellOff`) | Ícono central del estado vacío. Pasar `false` para ocultarlo. |
| `emptyIconSize` | `number` | `46` | Tamaño en píxeles del ícono del estado vacío. |
| `emptyIconColor` | `string` | `'#94a3b8'` | Color del ícono del estado vacío. |
| `emptyTextColor` | `string` | `'#64748b'` | Color del texto del estado vacío. |
| `emptyMinHeight` | `number \| string` | `200` | Altura mínima del contenedor de estado vacío en píxeles. |
| `maxHeight` | `number \| string` | `380` | Altura máxima del contenido con scroll interno. |
| `dismissLabel` | `string` | `'Quitar notificación'` | Tooltip/aria-label para el botón de descartar. |
| `isModal` | `boolean` | `false` | Renderiza el panel dentro de un modal. |
| `onClose` | `function` | — | Callback al cerrar el panel cuando se usa en modo modal. |
| `isLoading` | `boolean` | `false` | Muestra estado de carga. |
| `loadingType` | `'skeleton' \| 'spinner'` | `'skeleton'` | Tipo de indicador de carga. |
| `loadingVariant` | `string` | — | Variante del spinner (`'bars'`, `'dots'`, etc.). |
| `skeletonCount` | `number` | `3` | Cantidad de skeletons a renderizar. |
| `bgColor` | `string` | — | Color de fondo del panel (`--frame-bg`). |
| `iconColor` | `string` | — | Color del ícono del encabezado (`--frame-icon-color`). |
| `itemBgColor` | `string` | — | Fondo por defecto de las tarjetas de notificación. |
| `itemBorderColor` | `string` | — | Borde por defecto de las tarjetas de notificación. |
| `itemIconColor` | `string` | — | Color del ícono por defecto de las tarjetas. |
| `textColor` | `string` | — | Color de texto principal. |



---

### UiConfigRenderer

Renderizador runtime declarativo que consume un JSON bajo el contrato `UiComponentConfig` (o lo carga opcionalmente desde `endpoint` / `onLoad`), lo valida contra una allowlist de componentes (`DEFAULT_UI_COMPONENT_REGISTRY` o un `registry` extendido), sanitiza todas sus `props` serializables (colores y URLs seguros, bloqueando handlers `on*` y `__proto__`), e inyecta estado y callbacks de runtime (`context`, `handlers`, `onAction`, `componentProps`) dentro de un `ErrorBoundary` + `Suspense` con `Skeleton`.

**Import:**
```jsx
import { UiConfigRenderer } from 'anteriority-ui';
// o por subpath:
import UiConfigRenderer, {
  validateUiComponentConfig,
  sanitizeComponentProps,
  buildResolvedComponentProps,
} from 'anteriority-ui/screens/components/UiConfigRenderer';
```

**Contrato JSON requerido (`UiComponentConfig`):**
```json
{
  "schemaVersion": 1,
  "id": "main-sidebar",
  "component": "Sidebar",
  "name": "Sidebar principal",
  "description": "Opcional",
  "props": {
    "collapsible": true
  },
  "uiConfig": {
    "theme": "light",
    "sections": [
      {
        "id": "general",
        "label": "General",
        "items": [
          { "id": "dashboard", "label": "Dashboard", "icon": "LayoutDashboard" }
        ]
      }
    ]
  },
  "schema": {},
  "lockedFields": ["component"]
}
```

**Componentes soportados por defecto (`common/ui-config/registry.js` — 14 componentes):**
`Sidebar`, `TopBar`, `Modal`, `HoursPicker`, `CalendarPicker`, `Filter`, `Callout`, `MenuPopover`, `RenderJsonSchema`, `SchemaForm`, `Table`, `Container`, `DrawPanel`, `MediaViewer`. Puedes registrar componentes propios pasando `registry` (se combina con el catálogo base mediante `mergeComponentRegistry`).

**Uso básico:**
```jsx
<UiConfigRenderer
  config={sidebarJsonFromApi}
  context={{ userRoles: ['editor'], userPermissions: ['read'] }}
  componentProps={{ activeId, onSelect: (item) => setActiveId(item.id) }}
  onAction={(action, payload) => handleUiAction(action, payload)}
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `config` | `UiComponentConfig` | — | Objeto JSON de configuración del componente a renderizar. |
| `uiConfig` | `UiComponentConfig` | — | Alias de `config` por consistencia con la librería. |
| `endpoint` | `string` | — | Ruta GET opcional para cargar el JSON vía `common/api/client` cuando no se pasa `config`. |
| `onLoad` | `() => Promise<UiComponentConfig>` | — | Cargador asíncrono personalizado cuando no se pasa `config`. |
| `fallbackConfig` | `UiComponentConfig` | — | Configuración de respaldo si `endpoint`/`onLoad` falla o si `config` no es válido. |
| `registry` | `Record<string, RegistryEntry>` | `DEFAULT_UI_COMPONENT_REGISTRY` | Entradas adicionales o sobrescritas para la allowlist de componentes permitidos. |
| `context` | `{ userRoles?: string[], userPermissions?: string[], canAccess?: function }` | — | Contexto de runtime (ej. roles/permisos para `Sidebar`). |
| `componentProps` | `Object` | — | Props de runtime (estado controlado, callbacks) que se fusionan por encima del JSON. |
| `handlers` | `Record<string, function>` | — | Mapa de handlers por nombre de acción para resolver `onAction(action, payload)`. |
| `onAction` | `(action, payload) => void` | — | Callback unificado para acciones declaradas en el JSON. |
| `onLoaded` | `(config) => void` | — | Se ejecuta al completar la carga remota. |
| `onError` | `(error) => void` | — | Callback de error de carga o renderizado en el `ErrorBoundary`. |
| `theme` | `'light' \| 'dark'` | `'light'` | Tema de los avisos de validación/error y respaldo del componente renderizado. |
| `loadingFallback` | `ReactNode` | `Skeleton` | Placeholder mientras carga el endpoint o el chunk `React.lazy`. |
| `errorFallback` | `ReactNode \| (error) => ReactNode` | `Callout` | Vista de respaldo ante errores de renderizado. |
| `showValidationErrors` | `boolean` | `true` | Muestra un `Callout` con los errores de contrato cuando el JSON es inválido. |
| `className` | `string` | `''` | Clase CSS adicional del contenedor. |
| `style` | `CSSProperties` | — | Estilos inline del contenedor. |

---

### UiConfigEditor

Editor interactivo reutilizable para que el consumidor permita ajustar uno o varios componentes de la librería vía JSON sin tocar código. Sincroniza una pestaña **Visual** (`RenderJsonSchema` editable) con una pestaña **JSON** (validación de sintaxis y contrato en tiempo real, formateo, copia con `CopyText`, restauración y protección de `lockedFields`) junto a una **Vista previa** en vivo impulsada por `UiConfigRenderer` con selector de viewport (`Desktop` / `Tablet` / `Móvil`), cambio de tema Claro/Oscuro y simulador opcional de roles.

**Import:**
```jsx
import { UiConfigEditor } from 'anteriority-ui';
// o por subpath:
import UiConfigEditor, {
  EDITOR_TABS,
  PREVIEW_VIEWPORTS,
  normalizeEditorInput,
  serializeEditorOutput,
  parseAndValidateJsonDraft,
} from 'anteriority-ui/screens/components/UiConfigEditor';
```

**Formatos de entrada soportados en `value` / `defaultValue`:**
1. **Un solo componente:** `UiComponentConfig` (`{ schemaVersion: 1, component: 'Callout', ... }`)
2. **Catálogo con sobre:** `{ schemaVersion: 1, components: [ ...UiComponentConfig ] }`
3. **Arreglo directo:** `UiComponentConfig[]`

`onChange` y `onSave` emiten el JSON actualizado respetando exactamente el mismo formato recibido.

**Uso básico:**
```jsx
<UiConfigEditor
  value={catalogJson}
  onChange={(nextJson) => setCatalogJson(nextJson)}
  onSave={async (nextJson) => {
    await saveConfigToBackend(nextJson);
  }}
  allowAddComponent
  showRoleSimulator
/>
```

**Props:**

| Prop | Tipo | Default | Descripción |
|---|---|---|---|
| `value` | `UiComponentConfig \| { schemaVersion, components } \| UiComponentConfig[]` | — | Configuración controlada a editar. |
| `defaultValue` | `UiComponentConfig \| { schemaVersion, components } \| UiComponentConfig[]` | — | Configuración inicial en modo no controlado. |
| `onChange` | `(nextJson, meta) => void` | — | Se invoca en cada edición válida desde la pestaña Visual o JSON. |
| `onSave` | `(nextJson, meta) => Promise<void> \| void` | — | Habilita el botón **Guardar cambios** y recibe el JSON final serializado. |
| `onReset` | `(restoredJson) => void` | — | Se invoca al restaurar el estado inicial. |
| `endpoint` | `string` | — | Endpoint opcional para GET inicial (modo no controlado) y persistencia (`saveMethod`). |
| `saveMethod` | `'PUT' \| 'POST' \| 'PATCH'` | `'PUT'` | Método HTTP usado al guardar contra `endpoint`. |
| `onLoad` | `() => Promise<any>` | — | Cargador asíncrono alternativo a `endpoint`. |
| `registry` | `Record<string, RegistryEntry>` | `DEFAULT_UI_COMPONENT_REGISTRY` | Permite sumar componentes propios al catálogo del editor y del preview. |
| `context` | `Object` | — | Contexto de runtime enviado a `UiConfigRenderer` en la vista previa. |
| `componentProps` | `Object` | — | Props de runtime inyectadas en el componente previsualizado. |
| `handlers` | `Record<string, function>` | — | Mapa de handlers para el preview. |
| `onAction` | `(action, payload) => void` | — | Callback invocado cuando el componente previsualizado dispara una acción. |
| `uiConfig` / `config` | `Object` | — | Configuración declarativa (`common/ui-config`) del propio encabezado, tema y colores del editor. |
| `title` | `string` | `'Editor de configuración UI'` | Título del encabezado del editor. |
| `description` | `string` | — | Subtítulo descriptivo del editor. |
| `icon` | `string \| ReactNode` | `'SlidersHorizontal'` | Ícono del encabezado. |
| `badges` | `Array` | `[]` | Badges opcionales en el encabezado. |
| `showCatalog` | `boolean` | Automático | Muestra/oculta la columna izquierda de catálogo de componentes. |
| `allowAddComponent` | `boolean` | `false` | Permite agregar nuevos componentes desde el registro al catálogo. |
| `showViewportControls` | `boolean` | `true` | Muestra selector `Desktop` / `Tablet` / `Móvil` en la vista previa. |
| `showThemeToggle` | `boolean` | `true` | Muestra botón para alternar el editor entre tema Claro y Oscuro. |
| `showRoleSimulator` | `boolean` | `false` | Muestra chips de simulación de roles/permisos para probar `access` en vivo. |
| `rolePresets` | `Array<{ id, label, roles, permissions }>` | `DEFAULT_ROLE_PRESETS` | Perfiles disponibles en el simulador de roles. |
| `defaultTab` | `'visual' \| 'json'` | `'visual'` | Pestaña inicial del editor. |
| `theme` | `'light' \| 'dark'` | `'light'` | Paleta base desde `common/theme/colors.js`. |
| `bgColor`, `headerBgColor`, `panelBgColor`, `previewBgColor`, `textColor`, `mutedTextColor`, `borderColor`, `accentColor`, `codeBgColor`, `codeTextColor` | `string` | — | Overrides opcionales de color sanitizados. |
| `rendererProps` | `Object` | `{}` | Passthrough hacia el `UiConfigRenderer` interno de la vista previa. |
| `className` | `string` | `''` | Clase CSS adicional del contenedor raíz. |
| `style` | `CSSProperties` | — | Estilos inline del contenedor raíz. |
