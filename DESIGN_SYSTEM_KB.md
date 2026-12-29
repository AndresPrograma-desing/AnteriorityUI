# AnteriorityUI — Base de Conocimiento de Diseño y Design System

> **Propósito de este documento:** Proveer contexto completo y preciso a asistentes de IA (como Gemini o Gems personalizados) sobre la identidad visual, design tokens, tipografía, espaciado, componentes reales, arquitectura de pantallas y reglas de diseño de **AnteriorityUI** (`anteriority-ui` v1.27.0).
> Usá esta guía como fuente de verdad al diseñar pantallas, wireframes, prototipos, layouts, temas o configuraciones JSON (`uiConfig`) para que todos los diseños resulten limpios, consistentes y 100% alineados con la librería.

---

## 1. Identidad Visual y Principios de Diseño

AnteriorityUI tiene una estética **B2B / SaaS operativa moderna, limpia y respirable** (en la línea de Linear, Notion y Tailwind Slate):

1. **Superficies neutras con jerarquía por borde fino:** El lienzo de página es un gris muy suave (`#f8fafc`), sobre el que descansan tarjetas, paneles y modales blancos (`#ffffff`) delimitados por bordes `1px solid #e2e8f0`. Se priorizan los bordes nítidos sobre las sombras pesadas.
2. **Color con disciplina:** El azul real (`#2563eb` / `#3b82f6` en oscuro) es el único acento primario. Los colores semánticos (verde, ámbar, rojo, celeste) se reservan para estados (`Chip`, `Barnner`, `Callout`, `Toast`) en formato **pastel suave** (fondo tintado muy claro + borde pastel + texto saturado de alto contraste).
3. **Cero ruido visual:** Evitar gradientes estridentes, neones, sombras oscuras excesivas o bordes gruesos. La limpieza viene de la alineación, el contraste tipográfico y el espacio en blanco generoso.
4. **Tipografía geométrica y micro-jerarquía:** `Plus Jakarta Sans` en toda la interfaz. Los títulos de sección del sidebar y encabezados de tabla usan micro-etiquetas en mayúsculas (`0.70rem–0.75rem`, `letter-spacing: 0.05em–0.08em`, `#64748b`/`#94a3b8`), creando separación clara sin recargar.
5. **Controles redondeados y consistentes:** Píldoras completas (`999px`) para estados/chips/filtros, radios medios (`8px–12px`) para tarjetas, modales y avisos, y radios compactos (`5px–8px`) para botones e inputs.
6. **Scroll limpio y oculto:** Nunca se muestran barras de scroll nativas toscas del navegador; todo scroll visible usa `ScrollBar` (pista fina de `6px` redondeada que solo aparece al interactuar).
7. **Dual-Theme nativo (Claro y Oscuro):** Todo componente nuevo o diseño propuesto debe soportar de forma coherente las paletas centralizadas `LIGHT_COLORS` y `DARK_COLORS`.

---

## 2. Design Tokens — Paletas de Color

Fuente de verdad oficial: `common/theme/colors.js` (`LIGHT_COLORS`, `DARK_COLORS`, `THEME_MODES`).

### 2.1 Tema Claro (`theme="light"`) — Por defecto

| Categoría | Token | Valor | Uso visual |
|---|---|---|---|
| **Superficies** | `bg` | `#ffffff` | Fondo base principal |
| | `surface` | `#ffffff` | Tarjetas, contenedores, modales, TopBar, Sidebar |
| | `surfaceSubtle` | `#f8fafc` | Lienzo de página (`AppShell`), headers de tabla/drawer, fondos secundarios |
| | `surfaceMuted` | `#f1f5f9` | Pistas de `SegmentedControl`, botones secundarios, chips filled, hovers suaves |
| | `surfaceElevated` | `#ffffff` | Elementos flotantes (popovers, menús, modales) |
| | `surfaceHover` | `#f1f5f9` | Estado hover de filas, ítems de menú y navegación |
| | `overlay` | `rgba(15, 23, 42, 0.45)` | Backdrop de modales y drawers (combinado con `backdrop-filter: blur(4px)`) |
| **Bordes** | `border` | `#e2e8f0` | Borde estándar `1px` en tarjetas, tablas, divisores, TopBar y Sidebar |
| | `borderStrong` | `#cbd5e1` | Bordes de inputs, botones secundarios, chips outlined y hover de tarjetas |
| | `divider` | `#e2e8f0` | Líneas divisorias horizontales y verticales |
| **Textos** | `text` | `#0f172a` | Texto principal, títulos, valores clave (Slate 900) |
| | `textSecondary` | `#334155` | Texto de cuerpo secundario, celdas de tabla, etiquetas (Slate 700) |
| | `textMuted` | `#64748b` | Captions, placeholders, metadatos, subtítulos, íconos inactivos (Slate 500) |
| | `textInverse` | `#ffffff` | Texto sobre botones primarios o fondos oscuros |
| **Acento** | `accent` | `#2563eb` | Acción principal, foco activo, indicadores seleccionados |
| | `accentHover` | `#1d4ed8` | Estado hover del acento principal |
| | `accentSoft` | `#eff6ff` | Fondo suave de ítem activo (Sidebar, chips soft, resaltados) |
| | `accentBorder` | `#bfdbfe` | Borde suave de acento |
| | `accentText` | `#1d4ed8` | Texto de acento con contraste AA sobre `accentSoft` |
| **Semánticos** | `success` / `Bg` / `Border` | `#15803d` / `#f0fdf4` / `#bbf7d0` | Estados completados, confirmaciones, tendencias positivas |
| | `warning` / `Bg` / `Border` | `#b45309` / `#fffbeb` / `#fde68a` | Alertas preventivas, en revisión, precaución |
| | `danger` / `Bg` / `Border` | `#dc2626` / `#fef2f2` / `#fecaca` | Errores, acciones destructivas, prioridad crítica |
| | `info` / `Bg` / `Border` | `#0369a1` / `#f0f9ff` / `#bae6fd` | Avisos informativos, tips, estados en curso |
| **Indicadores** | `star` / `important` | `#eab308` / `#64748b` | Estrella de destacado y marcador de importancia (ej. `Table variant="inbox"`) |
| **Controles** | `inputBg` / `Border` / `Text` / `Placeholder` | `#ffffff` / `#cbd5e1` / `#0f172a` / `#94a3b8` | Inputs, selectores y buscadores |
| | `chipBg` / `Text` / `Border` | `#f1f5f9` / `#475569` / `#e2e8f0` | Píldoras neutras |
| | `buttonSecondaryBg` / `Text` / `Border` / `Hover` | `#ffffff` / `#1e293b` / `#cbd5e1` / `#f8fafc` | Botón secundario/outline neutro |
| **Código/JSON** | `codeBg` / `codeText` / `lineNumber` | `#f8fafc` / `#1e293b` / `#94a3b8` | Bloques de código y vista previa JSON |
| | `syntaxKey` / `String` / `Number` / `Boolean` / `Null` | `#0369a1` / `#15803d` / `#b45309` / `#7e22ce` / `#be123c` | Coloreado de sintaxis JSON |
| **Sombras** | `shadowCard` | `0 1px 3px rgba(15, 23, 42, 0.08)` | Tarjetas y superficies elevadas leves |
| | `shadowModal` | `0 24px 48px rgba(15, 23, 42, 0.18)` | Modales y ventanas flotantes |

### 2.2 Tema Oscuro (`theme="dark"`)

| Categoría | Token | Valor |
|---|---|---|
| **Superficies** | `bg` / `surface` / `surfaceSubtle` / `surfaceElevated` | `#0b1120` / `#0f172a` / `#111827` / `#131b2e` |
| | `surfaceMuted` / `surfaceHover` / `overlay` | `#1e293b` / `#1e293b` / `rgba(2, 6, 23, 0.65)` |
| **Bordes** | `border` / `borderStrong` / `divider` | `#1e293b` / `#334155` / `#1e293b` |
| **Textos** | `text` / `textSecondary` / `textMuted` / `textInverse` | `#f8fafc` / `#cbd5e1` / `#94a3b8` / `#0f172a` |
| **Acento** | `accent` / `accentHover` / `accentSoft` / `accentBorder` / `accentText` | `#3b82f6` / `#2563eb` / `rgba(59, 130, 246, 0.16)` / `rgba(96, 165, 250, 0.4)` / `#93c5fd` |
| **Semánticos** | `success` / `Bg` / `Border` | `#86efac` / `#14532d` / `#166534` |
| | `warning` / `Bg` / `Border` | `#fbbf24` / `rgba(245, 158, 11, 0.16)` / `rgba(245, 158, 11, 0.4)` |
| | `danger` / `Bg` / `Border` | `#f87171` / `rgba(239, 68, 68, 0.16)` / `rgba(239, 68, 68, 0.4)` |
| | `info` / `Bg` / `Border` | `#7dd3fc` / `rgba(56, 189, 248, 0.16)` / `rgba(56, 189, 248, 0.4)` |
| **Indicadores** | `star` / `important` | `#facc15` / `#94a3b8` |
| **Controles** | `inputBg` / `inputBorder` / `inputText` / `inputPlaceholder` | `#111827` / `#334155` / `#f8fafc` / `#64748b` |
| | `chipBg` / `chipText` / `chipBorder` | `#1e293b` / `#cbd5e1` / `#334155` |
| | `buttonSecondaryBg` / `Text` / `Border` / `Hover` | `#111827` / `#e2e8f0` / `#334155` / `#1e293b` |
| **Sombras** | `shadowCard` / `shadowModal` | `0 1px 3px rgba(2, 6, 23, 0.35)` / `0 24px 48px rgba(2, 6, 23, 0.55)` |

### 2.3 Variaciones de acento presentes en componentes estabilizados

- **`Button` (`variant="primary"` / `"outline"`):** usa Sky Blue `#0ea5e9` (hover `#0284c7`) y `danger` `#ef4444` (hover `#dc2626`). Cuando se busca máxima armonía con `common/theme/colors.js`, se puede pasar `color="#2563eb"` o respetar el azul de sistema de forma uniforme en toda la pantalla (no mezclar dos azules distintos en botones vecinos).
- **`Sidebar` (ítem activo):** `#0d52f8` texto/ícono sobre `#eff6ff` fondo.
- **`SegmentedControl` (activo por defecto):** `#6366f1` o `#2563eb` (personalizable vía `activeTextColor`), con indicador blanco deslizante `#ffffff` + borde `#e2e8f0`.
- **Nota sobre `variables.css`:** Existen tokens históricos (ej. `--bg-glass-gradient-green`, `--gr-pink-green`, `--bg-marron-gueso`). **NO usar los tokens legacy ni glassmorphism fosforescente en diseños nuevos.** Usar siempre los tokens neutros Slate + `LIGHT_COLORS` / `DARK_COLORS`.

---

## 3. Tipografía

- **Familia principal:** `'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif` (token `--font-sans`).
- **Regla obligatoria:** Todo texto visible se renderiza con el componente `Text` (no usar tags HTML sueltos salvo excepciones técnicas como inputs o SVG).
- **Soporte de números tabulares:** En chips, contadores, precios y tablas se recomienda `font-variant-numeric: tabular-nums` para alineación vertical limpia.

### Escala tipográfica oficial (`Text`)

| Variante (`variant`) | Tamaño | Peso | Line-height | Color base (Light) | Uso típico |
|---|---|---|---|---|---|
| `h1` | `2rem` (32px) | `700` | `1.25` | `#0f172a` | Título de pantalla principal / hero interno |
| `h2` | `1.5rem` (24px) | `700` | `1.3` | `#0f172a` | Título de sección mayor |
| `h3` | `1.15rem` (18.4px) | `600` | `1.35` | `#0f172a` | Encabezado de tarjeta, `Container`, `Modal`, `DrawPanel` |
| `body` | `1rem` (16px) | `400` | `1.5` | `#0f172a` / `#334155` | Párrafos, contenido principal |
| `caption` | `0.8rem` (12.8px) | `400` | `1.4` | `#64748b` | Metadatos, subtítulos, códigos (`APP-100`), timestamps |
| `inherit` | Hereda | Hereda | Hereda | Hereda | Textos dentro de `Button`, `Chip`, `OptionButton` |

### Micro-tipografía de interfaz (patrones reales de la librería)

- **Header de grupo del Sidebar:** `0.70rem` (11.2px), `weight: 700`, `UPPERCASE`, `letter-spacing: 0.08em`, `#94a3b8`.
- **Header de columna de Tabla (`Table`):** `0.75rem–0.8125rem` (12–13px), `weight: 600`, `UPPERCASE`, `letter-spacing: 0.05em`, `#475569` / `#6b7280`.
- **Celdas de Tabla:** `0.875rem–0.9rem` (14–14.4px), `weight: 400–500`, `#334155`.
- **Título de `TopBar`:** `0.95rem` (15.2px), `weight: 700`, `#0f172a`.
- **Texto de `Callout`:** `0.8125rem` (13px), título `700` / cuerpo `400`, `line-height: 1.45`.
- **Valor KPI (`CardV1`):** `1.4rem` (22.4px), `weight: 800`, `letter-spacing: -0.5px`, `#1e293b`.
- **Badge / `Barnner`:** `12px`, `weight: 700`, `letter-spacing: 0.02em`.
- **Truncamiento elegante:** Siempre usar `Text` con `truncate` (1 línea con `...`), `maxLines={n}` (line-clamp) y `tooltip` automático para evitar roturas de layout.

---

## 4. Espaciado, Radios, Geometría y Elevación

### 4.1 Radios (`border-radius`)

| Escala | Valor | Dónde se usa |
|---|---|---|
| Compacto | `5px–6px` (`--radius-sm: 0.375rem`) | `Button`, tablas (`Table`), botones móviles de `TopBar`, badges de atajo |
| Medio | `7px–8px` (`--radius-md: 0.5rem`) | `Callout`, `Toast`, `Badge`, `Barnner`, inputs, botones de toggle, opción interna de `SegmentedControl` |
| Tarjeta / Contenedor | `10px–12px` (`--radius-lg: 0.75rem`) | `Container`, `Modal`, `SummaryCard`, `CardV1`, pista de `SegmentedControl`, ítem de `Sidebar` |
| Píldora / Circular | `999px` / `50%` | `Chip`, `Avatar`, `Button circle`, badges numéricos de notificación, thumb de `ScrollBar` |

### 4.2 Geometría de Layout y Componentes Clave

| Elemento | Dimensiones estándar |
|---|---|
| **`Sidebar` expandido / colapsado** | `270px` / `72px` (mobile drawer: `280px`, `max-width: 85vw`). Padding `20px 14px`, gap de grupos `18px`, gap de ítems `4px`. |
| **`TopBar`** | `min-height: 64px`, padding `10px 20px` (tablet `10px 14px`, mobile `10px 12px`), buscador centrado `max-width: 420px`. |
| **`Container`** | `max-width: 1300px`, padding `35px` desktop (`24px` mobile), `border-radius: 12px`. |
| **`Modal`** | `max-height: 86vh`, header padding `0.9rem 1.15rem`, body padding `1.15rem 1.25rem` (`gap: 1rem`), footer padding `0.85rem 1.15rem`. |
| **`DrawPanel` (Drawer lateral)** | Ancho típico `420px–520px`, header `1.25rem 1.5rem`, body `1.5rem`, footer `1rem 1.5rem`. |
| **`Table`** | Variante `A` (compacta): padding celda `8px 12px`. Variante `B` (cómoda): padding celda `16px 20px`. |
| **`Toast`** | Ancho `360px` (`max-width: calc(100vw - 32px)`), padding `14px`, ícono circular `28px`, barra de progreso inferior (`CountdownBar`). |
| **`Button` tamaños** | `small`: `6px 12px` (`0.875rem`), `medium`: `8px 16px` (`0.95rem`), `large`: `12px 24px` (`1.1rem`), `circle`: `36×36px`. |
| **`Chip` tamaños** | `small`: `min-height 26px` (`4px 10px`, `0.78rem`), `medium`: `min-height 32px` (`5px 12px`, `0.85rem`), `large`: `min-height 38px` (`7px 15px`, `0.94rem`). |
| **`SegmentedControl`** | Pista `padding: 3px`, `gap: 4px`. `small`: `4px 10px` (`0.75rem`), `medium`: `6px 14px` (`0.85rem`), `large`: `8px 18px` (`0.95rem`). |

### 4.3 Breakpoints Responsive

- **Desktop:** `>= 1024px` (layout completo: Sidebar fijo + TopBar 3 zonas + buscador centrado).
- **Tablet:** `768px – 1023px` (paddings compactados, buscador `max-width: 280px`).
- **Mobile:** `<= 767px` (Sidebar pasa a drawer off-canvas con backdrop; TopBar muestra botón hamburguesa, buscador pasa a lupa + overlay full-width; `Container` reduce padding a `1.5rem`).
- **Mobile pequeño:** `<= 479px` (títulos y breadcrumbs limitados a `30vw` con truncamiento).

### 4.4 Sombras, Capas (`z-index`) y Movimiento

- **Sombras sutiles (Light):**
  - Card / Container: `0 1px 3px rgba(15, 23, 42, 0.08)` o `0 4px 6px -1px rgba(0, 0, 0, 0.05)`
  - Indicador activo (`SegmentedControl`): `0 2px 6px rgba(15, 23, 42, 0.08)`
  - Drawer: `-10px 0 25px rgba(0, 0, 0, 0.1)`
  - Modal: `0 24px 48px rgba(15, 23, 42, 0.18)`
- **Capas (`z-index`):** Sticky headers (`10`) < DrawPanel (`1000`) < Sidebar mobile (`1300`) < Modal (`1400`) < Mobile search overlay (`2100`).
- **Curvas de animación:**
  - Entradas suaves y rápidas: `cubic-bezier(0.16, 1, 0.3, 1)` (`180ms–300ms`).
  - Indicadores deslizantes (tipo spring sutil): `cubic-bezier(0.34, 1.35, 0.64, 1)` (`300ms`).
  - Hover de controles: `150ms–200ms ease`.
  - Siempre respetar `@media (prefers-reduced-motion: reduce)`.

---

## 5. Iconografía

- **Librería principal:** `lucide-react` (re-exportada desde `anteriority-ui/lucide`). Trazo limpio y minimalista (`strokeWidth` 1.75–2).
  - Tamaños habituales: `14px–15px` en chips/callouts/badges, `16px–18px` en botones/sidebar/topbar, `20px–24px` en headers de modal o estados vacíos.
- **Íconos animados:** `anteriority-ui/lucide-animated` (469 íconos Lucide con `motion`, usar con moderación en feedback o acciones destacadas).
- **Íconos de marcas / packs extra:** `react-icons` vía `DynamicIcon` o `IconCatalog` (útil cuando el usuario elige íconos o emojis desde `EmojiPicker`).

---

## 6. Catálogo Real de Componentes (qué usar para qué)

> Al diseñar una pantalla o proponer arquitectura UI, **componé siempre usando los componentes existentes de AnteriorityUI** en vez de inventar controles genéricos.

### Layout y Navegación
- **`AppShell`**: Marco completo de aplicación (`Sidebar` + `TopBar` + canvas `#f8fafc` con `ScrollBar` + `Footer` opcional).
- **`Sidebar`**: Navegación lateral colapsable (`270px` / `72px`) con grupos en mayúsculas, subítems, badges, filtro superior, menú contextual y perfil de usuario al pie. Soporta permisos por rol (`access`).
- **`TopBar`**: Barra superior de 3 zonas (izquierda: logo/título/breadcrumbs; centro: buscador o disparador de `CommandPalette`; derecha: acciones con badges + divisor + CTA + usuario). Soporta `autoHide`.
- **`Footer`**: Barra inferior con zonas izquierda/centro/derecha y botones de acción (`sticky` opcional).
- **`Container`**: Tarjeta principal de contenido (`max-width: 1300px`) con header colapsable/sticky, `Stepper` integrado, `SchemaForm` opcional y `Paginador`.
- **`Frame`**: Tarjeta modular con título, ícono y estados de carga/error; puede abrirse inline o como modal.
- **`Breadcrumbs`**: Ruta jerárquica en `TopBar` o cabecera de vista.
- **`DrawPanel`**: Panel lateral deslizable (derecha/izquierda/arriba) ideal para ver detalles, crear o editar registros sin abandonar la lista. Incluye header, descripción, `Stepper`, `CountdownBar` y protección ante cambios sin guardar.
- **`FloatingPanel`**: Ventana flotante movible y redimensionable anclable a un elemento.
- **`Resizable`**: Panel con handle arrastrable para layouts divididos (split views).
- **`DesplegablePanel`**: Acordeón / fila expandible.
- **`MenuPopover`**: Menú contextual o popover de opciones/filtros (selección simple, múltiple o acción), configurable por JSON Schema.
- **`CommandPalette`**: Paleta de búsqueda rápida global (`Ctrl+K` / `Cmd+K`).
- **`ScrollBar`**: Contenedor con scroll estilizado auto-ocultable.

### Botones y Acciones
- **`Button`**: Variantes `primary`, `secondary`, `outline`, `ghost`, `danger`, `tab`, `list-item`. Tamaños `small`, `medium`, `large`. Soporta `icon`, `circle`, `loading`, `ToolTip` y `shortcut` (muestra badge de atajo de teclado).
- **`OptionButton`**: Fila/botón seleccionable con ícono declarativo, check visual (`✓`), truncamiento automático y color semántico activo.
- **`SegmentedControl`**: Selector tipo pastilla con indicador deslizante animado (ideal para alternar vistas, pestañas en modales, rangos de tiempo o filtros rápidos).
- **`PlaceholderButton`**: Input compacto + botón de guardado inline.
- **`ToggleCard`**: Tarjeta clickeable con estado activo/inactivo para elegir modos o features.
- **`CopyText`**: Texto con acción de copiado en un clic.
- **`BlueLink`**: Enlace estilizado para navegación interna o externa.
- **`KeyboardShortcut`**: Atajo de teclado global sin agregar markup.

### Formularios y Entradas
- **`Input`** / **`TextField`** / **`MultilinePlaceholder`** / **`InputWithIcon`**: Campos de texto (con autocorrección en español activa por defecto).
- **`Selector`**: Select / Autocomplete de opciones fijas (simple o múltiple).
- **`Search`**: Buscador con autocompletado y estado de carga.
- **`CalendarPicker`** (y `CalendarComponent`): Selector de fecha o rango, inline o popover, con reglas de disponibilidad y filtros rápidos superiores (`topOptions`).
- **`HoursPicker`**: Selector de hora (12h/24h, intervalos o 60 minutos, horarios frecuentes, reglas de disponibilidad).
- **`ColorPicker`**: Selector HEX/RGB/HSL.
- **`Checks`**, **`Swich`**, **`Radio`**, **`Slider`**: Controles de selección y rango.
- **`FileDropZone`**: Zona drag-and-drop / click / pegar para subida de archivos.
- **`PasteImageField`** / **`ImagePastePreview`**: Pegado rápido de imágenes (`Ctrl+V`) con chips de previsualización.
- **`EmojiPicker`** / **`EmojiPickerModal`**: Selector de emojis e íconos.
- **`FormCard`**, **`FormInput`**, **`FormTextArea`** (`FormControls`): Bloques listos para formularios en tarjeta.
- **`SchemaForm`**: Formulario completo autogenerado desde JSON Schema + `uiSchema` (`@rjsf`).

### Datos, Tablas y Métricas
- **`Table`**: Tabla unificada con variantes `A` (compacta), `B` (cómoda), `responsive` y `results`. Soporta `stickyHeader`, `maxHeight`, filas expandibles, filtros en columna, resumen inferior, estados `loading` (`Skeleton`) y vacío, y columnas autogeneradas desde JSON Schema.
- **`Filter`**: Botón "Filtrar" con contador de filtros activos + panel lateral de campos construido desde JSON Schema.
- **`Paginador`**: Control de página y "filas por página".
- **`CardV1`**: Tarjeta KPI compacta con badge, valor principal, tendencia, botón de refresco y estados de carga/error/vacío.
- **`SummaryCard`**: Tarjeta de resumen (ideal para resúmenes generados por IA o totales destacados) con gradiente pastel muy sutil (`#fdf4ff` → `#f0fdf4`) y botón copiar.
- **`Chart`**: Gráficos `line` y `bar` (Recharts), `pie` y `calendar` (Nivo).
- **`RenderJsonSchema`**: Vista de ficha en solo lectura o modo `editable` liviano desde JSON Schema.
- **`Stepper`** y **`ProgressLine`**: Flujos paso a paso (wizards) y barras de progreso animadas.
- **`QRCode`**: Generador de QR SVG con logo y descarga.

### Feedback, Estados y Overlays
- **`Modal`**: Modal multipropósito claro/oscuro con header (ícono, título, `Chip` badge, acciones, botón cerrar), subheader con `SegmentedControl` / descripción, cuerpo con `ScrollBar` (children, bloques JSON, Markdown o JSON Schema) y footer de acciones. Soporta `draggable`, `resizable` y `persistent` (bloqueo con vibración y aviso si se intenta cerrar afuera).
- **`AlertModal`**: Modal de alerta o confirmación crítica (con input de confirmación opcional).
- **`ConfirmPopover`**: Popover ligero de confirmación (Cancelar / Confirmar) anclado al disparador para acciones destructivas rápidas sin abrir un modal completo.
- **`Toast`**: Notificación flotante (`info`, `success`, `warning`, `error`) con ícono circular, acción opcional y `CountdownBar` inferior.
- **`Callout`**: Caja o franja (`flush`) de aviso (`info`, `warning`, `danger`, `success`, `neutral`) con soporte Markdown, ícono y acciones.
- **`Chip`**: Píldora versátil (`outlined`, `filled`, `soft`) con ícono, avatar, botón eliminar y colores personalizables. **Elemento clave para estados en tablas, etiquetas y filtros activos.**
- **`Badge`**: Etiqueta clave-valor en caja blanca con borde `1px`.
- **`Barnner`**: Etiqueta compacta de estado (`default`, `success`, `warning`, `danger`).
- **`DateTag`**: Etiqueta estilizada de fecha.
- **`Loading`** y **`Skeleton`**: Indicadores de carga y placeholders shimmer que replican el layout real.
- **`ErrorMessage`** y **`ErrorState`**: Banner en línea y vista de error.
- **`NotificationsPanel`**: Panel de lista de notificaciones con descarte y estado vacío.
- **`InfoTooltip`**, **`ModalTooltip`**, **`CountdownBar`**.

### Texto, Contenido, Media y Chat
- **`Text`**: Primitiva tipográfica obligatoria (`h1`, `h2`, `h3`, `body`, `caption`, `inherit`), con `truncate`, `maxLines`, `noWrap`, `tooltip` y soporte Markdown/animaciones.
- **`MarkdownContent`** y **`MarkdownEditor`**: Render GFM + editor con toolbar.
- **`MediaViewer`**: Visor unificado de imágenes, video, audio, PDF, DOCX, Markdown y planillas editables (`.xlsx`/`.csv`).
- **`FileListItem`**: Fila limpia de archivo con ícono automático por extensión.
- **`Carousel`**: Carrusel de medios/contenido con slide/fade/zoom.
- **`ChatWindow`**, **`ChatComposer`**, **`RichChatInput`**: Suite completa para interfaces de chat o asistentes conversacionales.

### Identidad de Usuario
- **`Avatar`**, **`AvatarChip`**, **`AvatarChipGroup`**, **`Profile`**, **`ProfileAvatar`**, **`UserEditPopover`**, **`PasswordResetPanel`**.

### UI Declarativa por JSON (Runtime)
- **`UiConfigRenderer`** y **`UiConfigEditor`**: Renderizan y editan visualmente en vivo componentes desde un JSON validado (`UiComponentConfig`).

---

## 7. Sistema de Configuración Declarativa (`uiConfig` JSON)

AnteriorityUI permite configurar y renderizar UI desde JSON (DB/API) sin tocar código. Si en Gemini diseñás o generás especificaciones JSON para la librería, respetá esta estructura estándar:

- **14 componentes registrados en `UiConfigRenderer`:**
  `Sidebar`, `TopBar`, `Modal`, `HoursPicker`, `CalendarPicker`, `Filter`, `Callout`, `MenuPopover`, `RenderJsonSchema`, `SchemaForm`, `Table`, `Container`, `DrawPanel`, `MediaViewer`.
- **Estructura del sobre `uiConfig`:**
  ```json
  {
    "schemaVersion": 1,
    "id": "identificador-unico",
    "component": "Modal",
    "name": "Nombre legible",
    "uiConfig": {
      "theme": "light",
      "header": {
        "title": "Título limpio",
        "description": "Subtítulo breve y claro",
        "icon": "Sparkles",
        "badge": { "label": "Beta", "variant": "soft" }
      },
      "content": {
        "blocks": [
          { "type": "callout", "variant": "info", "content": "Mensaje informativo." },
          { "type": "text", "variant": "body", "text": "Cuerpo principal." },
          { "type": "divider" },
          { "type": "chips", "items": [{ "label": "Etiqueta", "variant": "soft" }] }
        ]
      },
      "footer": {
        "actions": [
          { "id": "cancel", "label": "Cancelar", "variant": "outline", "action": "close" },
          { "id": "save", "label": "Guardar", "variant": "primary", "action": "confirm" }
        ]
      },
      "behavior": { "draggable": true, "persistent": false },
      "colors": { "accentColor": "#2563eb" }
    }
  }
  ```
- **Tipos de bloques permitidos (`content.blocks`):** `text`, `markdown`, `schema`, `callout`, `chips`, `actions`, `divider`.
- **Variantes permitidas:**
  - `Button`: `primary`, `secondary`, `outline`, `ghost`, `danger`, `tab`, `list-item`
  - `Chip`: `outlined`, `filled`, `soft`
  - `Callout`: `info`, `warning`, `danger`, `success`, `neutral`
  - `Text`: `h1`, `h2`, `h3`, `body`, `caption`, `inherit`
  - `Size`: `small`, `medium`, `large`

---

## 8. Recetas de Composición para Diseños Limpios

### A. Pantalla de Gestión / Listado Operativo (patrón insignia)
1. **`AppShell`** con `Sidebar` (izquierda, grupos con 3–6 ítems claros) + `TopBar` (título o `Breadcrumbs` + `Search`/`CommandPalette` + 1–2 acciones con ícono + 1 CTA `primary` + `ProfileAvatar`).
2. Dentro del canvas `#f8fafc`, un **`Container`** blanco (`border-radius: 12px`, borde `#e2e8f0`) con:
   - **Header del `Container`:** Título (`Text variant="h3"`) a la izquierda y contador sutil (`Text variant="caption"`) o controles (`SegmentedControl` + `Filter` + CTA) a la derecha.
   - **Aviso contextual opcional:** Un único `Callout variant="info"` conciso solo si aporta instrucción real.
   - **Datos:** `Table variant="B"` con encabezados en mayúsculas, `stickyHeader`, `Chip variant="soft"` para estados/prioridades, `AvatarChip` o `Chip` para responsables, `DateTag` para fechas.
   - **Pie:** `Paginador` integrado si supera 20–25 filas.
3. **Interacción al hacer clic en una fila:** Abrir **`DrawPanel`** desde la derecha (`width: 440px–520px`) para ver/editar detalles sin perder contexto de la tabla.

### B. Dashboard con Métricas + Análisis
1. Fila superior de **3 a 4 `CardV1`** (KPIs esenciales, sin saturar de texto) o un **`SummaryCard`** si hay síntesis ejecutiva.
2. Fila media en grilla limpia (2 columnas en desktop, 1 en mobile) con **`Frame`** o **`Container`** envolviendo **`Chart`** (`bar`/`line`/`pie`) + selector de período en **`SegmentedControl`**.
3. Fila inferior con **`Table variant="A"`** (compacta) para actividad reciente.

### C. Flujos de Edición, Confirmación y Wizards
- **Acción destructiva rápida (ej. eliminar fila):** **`ConfirmPopover`** anclado al botón (más limpio que un modal pesado).
- **Confirmación crítica o con input de validación:** **`AlertModal`**.
- **Formulario corto o configuración puntual:** **`Modal`** (con subheader `SegmentedControl` si hay 2–3 pestañas) usando `SchemaForm` o `RenderJsonSchema editable`.
- **Formulario largo o edición contextual de una fila:** **`DrawPanel`** con `Stepper` si tiene múltiples pasos.

### D. Feedback y Estados de Pantalla
- **Éxito/error tras acción asíncrona:** **`Toast`** (máximo 1–2 visibles a la vez, con duración automática).
- **Carga inicial:** **`Skeleton`** replicando la estructura (evitar pantallas en blanco con un spinner gigante salvo en bloques pequeños).
- **Sin datos:** Estado vacío limpio dentro de `Table` / `Container` (ícono Lucide sutil `#94a3b8` + `Text variant="h3"` + `Text variant="caption"` + 1 botón `primary` de acción).

---

## 9. Reglas de Oro y Anti-Patrones (Checklist para Gemini)

### Qué SÍ hacer
- **Usar jerarquía de botones estricta:** Solo **1 botón `primary`** por vista o footer de modal. Las acciones secundarias van en `secondary` u `outline`; acciones de barra de herramientas o iconos van en `ghost`.
- **Usar paleta Slate + 1 acento:** Mantener 85%+ de la pantalla en blancos, grises Slate (`#f8fafc`, `#f1f5f9`, `#e2e8f0`, `#64748b`, `#0f172a`) y reservar el color para el acento `#2563eb` y chips de estado.
- **Usar `Chip variant="soft"` para estados y categorías:** Fondo pastel suave + texto con buen contraste, siempre con texto corto (1–2 palabras).
- **Alinear en múltiplos de `4px` / `8px`:** Gaps de `8px` (elementos relacionados), `12px–16px` (bloques dentro de una tarjeta), `20px–24px` (secciones principales).
- **Centralizar colores en `common/theme/colors.js`:** nunca declarar literales hex en el `constants.js` de cada componente; todo color base viene de `LIGHT_COLORS`/`DARK_COLORS` (y si hace falta un token nuevo, se agrega en `common/theme/colors.js`).
- **Personalizar colores únicamente con props semánticas:** `bgColor`, `textColor`, `iconColor`, `borderColor`, `accentColor` (nunca hacks de CSS externo sobre clases internas).
- **Respetar `Text` y `ScrollBar`:** Toda tipografía pasa por `Text` (con `truncate` donde haya riesgo de desborde) y todo scroll visible pasa por `ScrollBar` (sin duplicarlo en componentes que ya scrollean por dentro como `Table`, `Modal`, `AppShell`, `DrawPanel` o `ChatWindow`).

### Qué NO hacer (Anti-patrones a evitar)
- **NO** mezclar múltiples colores fuertes de acento, gradientes arcoíris ni glassmorphism recargado.
- **NO** apilar tarjetas dentro de tarjetas dentro de tarjetas (máximo 1 nivel de contenedor sobre el lienzo `#f8fafc`).
- **NO** usar sombras grandes y oscuras en elementos de reposo; reservar elevación fuerte solo para `Modal`, `DrawPanel` y popovers flotantes.
- **NO** sobrecargar la `TopBar` con más de 3–4 controles a la derecha; agrupar acciones secundarias en `MenuPopover`.
- **NO** usar `AlertModal` para simples avisos informativos (usar `Callout` o `Toast`).
- **NO** inventar nombres de componentes ni props inexistentes fuera del catálogo de AnteriorityUI.
- **NO** copiar datos reales o literales de capturas de pantalla en ejemplos, stories o mockups; inventar siempre datos 100% ficticios (nombres, marcas, correos, asuntos y cifras sintéticas).

---

## 10. Prompt Sugerido para Configurar un Gem en Gemini

Si cargás este archivo como conocimiento en un Gem de Gemini, podés pegar estas instrucciones en el campo de instrucciones del Gem:

> Sos diseñador de producto y UI especialista en **AnteriorityUI**. Antes de proponer cualquier pantalla, mockup, código React/JSX o JSON `uiConfig`, consultá la base de conocimiento `DESIGN_SYSTEM_KB.md`.
> Usá exclusivamente los tokens de color (`LIGHT_COLORS`/`DARK_COLORS`), la tipografía `Plus Jakarta Sans` con `Text`, el sistema de espaciado/radios y los componentes reales del catálogo de AnteriorityUI.
> Priorizá siempre diseños limpios, minimalistas, con aire visual, bordes finos `#e2e8f0`, jerarquía clara (1 solo CTA primario por sección) y estados mediante `Chip` suaves. Si generás un diseño conceptual o visual, detallá qué componentes exactos de AnteriorityUI componen cada bloque.
