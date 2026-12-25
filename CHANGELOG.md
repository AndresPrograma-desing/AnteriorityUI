# Changelog

Todos los cambios relevantes de `anteriority-ui` se anotan acá. Formato basado en [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/); las versiones siguen [semver](https://semver.org/lang/es/) y se publican con un tag `vX.Y.Z` (ver "Versionado y releases" en el [README](README.md)).

Al hacer un cambio visible para quien consume la librería, se agrega una línea en **Sin publicar** (agrupada en Agregado / Cambiado / Corregido / Obsoleto / Eliminado). Al publicar, esa sección pasa a llevar el número de versión y la fecha.

## [Sin publicar]

## [1.26.0] - 2026-12-25

### Agregado

- Nuevo componente público `OptionButton` (`screens/components/OptionButton/`, exportado en el barrel `index.js`): botón seleccionable/de opción reutilizable construido sobre `Button`, `Text` (`variant="inherit" truncate` con tooltip automático al truncarse) y `ModalTooltip`, con íconos declarativos (`icon`/`endIcon` como nombre corto de Lucide, nombre de `react-icons`, emoji, imagen segura o componente/JSX), check visual (`✓`), `alwaysColored`, tamaños (`small`/`medium`/`large`), `fullWidth`/`align`, tematización completa (inactivo y activo) y passthroughs `buttonProps`/`textProps`/`tooltipProps`. Reutilizado internamente por `MenuPopover` (`schema`) y `CalendarPicker` (`topOptions`).
- `CalendarPicker` (y `CalendarComponent`): nueva sección de opciones/filtros configurable por JSON schema (`topOptions`) en ambas variantes (`popover` e `inline`). Por defecto (`topOptionsDisplay="popover"`) incorpora un botón `Filtros` con contador en el header que despliega un `MenuPopover` lateral con flecha direccional, título + chip contador (`N activos`) y lista vertical en `ScrollBar` de `OptionButton`s full-width; también admite `topOptionsDisplay="inline"` arriba del calendario. Soporta formato config JSON (`{ title, triggerLabel, displayMode, selectionMode, showCheckIcon, showCount, divider, options }`), JSON Schema estándar (`properties`, `oneOf`/`anyOf`/`items.oneOf`) y array directo; cada opción soporta texto (`label`/`text`/`title`), ícono declarativo (`icon`/`endIcon` como nombre de Lucide, nombre de `react-icons`, emoji, imagen segura o componente/JSX), color semántico (`color` + overrides `bgColor`/`textColor`/`borderColor`/`iconColor`/`active*Color`/`hover*Color`), tooltip (`ModalTooltip`), estado inicial o controlado (`selectedTopOptions`/`defaultSelectedTopOptions`/`onTopOptionsChange`), modos `'multiple'`/`'single'`/`'action'`, presets de fecha (`dateValue`, `closeOnClick`), callbacks de acción (`action`, `onClick`, `onTopOptionAction`), tematización completa por props y passthroughs (`topOptionsChipProps`, `topOptionsTriggerProps`, `topOptionsPopoverProps`, `topOptionsScrollBarProps`).
- `MenuPopover`: soporte nativo de JSON schema (`schema`) para renderizar opciones/filtros interactivos directamente dentro del popover (encabezado en una sola línea sin saltos con `Text` + chip `N activos`, buscador opcional `searchable` con `Search` — `true`, `'auto'` desde 8 ítems o umbral numérico —, grilla en 1 o 2 columnas con `optionsColumns`, lista con `ScrollBar` y `reserveTrackSpace` automático en listas largas, botones `OptionButton` full-width con ícono declarativo de Lucide/`react-icons`/emoji/imagen/JSX, color semántico + overrides, check `✓`, `ModalTooltip`, modos `'multiple'`/`'single'`/`'action'`, estado controlado/no controlado con `selectedValues`/`defaultSelectedValues`/`onSelectionChange`, `onOptionAction`, `trigger` con `activeCount` y `selectedValues`, y passthroughs `optionButtonProps`/`chipProps`/`scrollBarProps`/`searchProps`). Además `showArrow` detecta automáticamente las 4 direcciones (`top`, `bottom`, `left`, `right`), ajusta el margen lateral cuando el menú se ancla a izquierda/derecha y expone `offset`, `zIndex`, `borderRadius`, `minWidth`, `boxShadow` y `disableAutoFocus`, con constantes y utilidades organizadas en `constants.js`, `utils.js` y `components/SchemaOptionsList/`.
- `NotificationsPanel`: nuevos slots configurables `headerExtra` (contenido adicional en el lado derecho del header), `subHeader` (barra secundaria entre el header y la lista, ideal para `SegmentedControl` y botón de actualizar, con `subHeaderBgColor`, `subHeaderBorderColor` y `subHeaderStyle`) y `footer` / `renderFooter` (contenido libre o render-prop con acceso a `{ totalCount, unreadCount, visibleCount, expanded, isLoading, hasMore, onViewAll, defaultFooter }`, más `footerBorderColor` y `footerStyle`).
- `Text`: soporte nativo de truncamiento con puntos suspensivos (`truncate` para 1 línea, `maxLines` para multilínea con `-webkit-line-clamp`, `noWrap` para evitar saltos de línea), tooltip automático al truncarse vía `ModalTooltip` (`tooltip`, `tooltipPosition`, `tooltipBgColor`, `tooltipTextColor`, `tooltipProps`) y nueva variante `variant="inherit"` para heredar tipografía y color dentro de otros componentes (`Chip`, `Button`, encabezados, etc.), separando utilidades en `utils.js`.
- `Chip`: los chips interactivos sin botón de borrado (`!onDelete`) ahora renderizan un `<button type="button">` semántico en lugar de `<span role="button">`, y su etiqueta interna usa el componente `Text` (`variant="inherit" truncate`) en lugar de un `<span>` manual.

### Corregido

- `NotificationsPanel`: el botón `Marcar leído` del header ahora se deshabilita automáticamente cuando el contador efectivo de no leídas llega a `0` incluso al pasar `onMarkAllRead` (sin requerir `markAllButtonProps={{ disabled: unreadCount === 0 }}`, manteniendo la posibilidad de sobrescribirlo vía `markAllButtonProps`).

## [1.25.0] - 2026-12-23

### Agregado

- Nuevo componente `Chip` (`screens/components/Chip/`): píldora compacta y configurable por props para contadores con ícono (ej. `[🖼 1]`), etiquetas y filtros activos; soporta `label`/`children`, `icon`, `showIcon`, `iconPosition` (`'left'`/`'right'`), `iconSize`, `endIcon`, `avatar`, `variant` (`'outlined'`/`'filled'`/`'soft'`), `size` (`'small'`/`'medium'`/`'large'`), `radius`, `fullWidth`, `maxWidth`, `clickable`, `selected`, `disabled`, `onClick`, `onDelete`, `deleteIcon`/`deleteIconSize`/`deleteButtonProps` y tematización completa (`bgColor`, `textColor`, `iconColor`, `borderColor`, `accentColor`, colores de hover y borrado).
- `Table`: los chips de filtros activos ahora usan el nuevo componente `Chip` y muestran el mismo ícono de filtro de cada columna (`col.filter.icon` / `filterIcon`), configurable con `showFilterChipIcon` (default `true`, sobrescribible por columna en `col.filter.showChipIcon`), además de reexponer `filterChipIcon`, `filterChipSize`, `filterChipVariant`, `filterChipIconColor`, `filterChipDeleteIcon`, `filterChipDeleteIconColor`, `filterChipProps` y `col.filter.chipProps`.
- `Button`: nuevas props opcionales `showShortcut`, `shortcutLabel`, `shortcutBgColor`, `shortcutTextColor` y `shortcutBorderColor` para renderizar el indicador visual (`<kbd>`) del comando `shortcut` (formateado automáticamente vía `formatShortcut`, ej. `'alt+a'` → `Alt+A`, `'ctrl+d'` → `Ctrl+D`, `'ctrl+s'` → `Ctrl+S`), además de aceptar nodos JSX en `icon`.
- `MenuPopover`: soporte de apertura controlada con ancla externa (`open`, `anchorEl`, `onOpenChange`) y flecha direccional opcional (`showArrow`) alineada automáticamente al centro del ancla.
- `SegmentedControl`: nueva prop `pinnable` para anclar/fijar opciones (controlado con `pinnedValues`/`onPinChange` o no controlado con `defaultPinnedValues` y `option.pinned`), con menú contextual compuesto con `MenuPopover` (`showArrow`), `Button` (comandos `shortcut` reales + badge visual `showShortcut`) y `ScrollBar`, encabezado de pestaña, atajo configurable (`pinShortcut="alt+a"`, `pinShortcutLabel`, `enablePinShortcut`), reordenamiento opcional al inicio (`movePinnedToStart`), indicador visual (`showPinIndicator`/`pinIcon`/`unpinIcon`/`pinColor`), `maxPinned`, acciones contextuales adicionales (`optionActions`, ej. Duplicar y Cerrar con estilo `danger`), passthroughs `contextMenuProps`/`menuButtonProps` y tematización completa del menú (`menu*Color`, `menuZIndex`). Además incorpora manejo automático de desborde horizontal con `overflowMode` (`'menu'` por defecto — incluso sin pasar la prop — agrupando excedentes en un botón `...` con `MenuPopover`, o `'scroll'` usando el `ScrollBar` horizontal de la librería), junto con `overflowIcon`, `overflowLabel`, `overflowIconColor`, `overflowButtonProps`, `overflowPopoverProps`, `overflowItemButtonProps`, `overflowScrollBarProps` y `scrollBarProps`.
- `MarkdownEditor`: la vista dividida (`Dividido`) ahora usa el componente `Resizable` horizontal para arrastrar y agrandar el editor o la vista previa (doble clic restablece la proporción 50/50), exponiendo `defaultViewMode`, `defaultSplitRatio`, `splitMinWidth` y `splitResizableProps`.
- Copiado y pegado inteligente de Markdown con imágenes (`anteriority-ui/utils/markdownClipboard` y `anteriority-ui/utils`, junto con integración nativa en `CopyText`, `MarkdownContent`, `MarkdownEditor` y `ChatComposer`): nuevas utilidades puras (`extractMarkdownImages`, `resolveImageBlob`, `ensurePngBlob`, `buildSafeRichHtmlFromMarkdown`, `copyMarkdownSmart`, `resolveSmartClipboardPaste`) y hook `useSmartMarkdownCopy`. `CopyText` agrega además `mode="button"`, `iconOnly`, `smartMarkdown`, `images`, `resolveImageBlob`, `label`/`copiedLabel`, `tooltip`/`copiedTooltip`, colores completos y `buttonProps` para usar el copiado inteligente desde cualquier botón independiente fuera de `MarkdownContent`. Detecta imágenes en sintaxis Markdown (`![alt](url)`), HTML (`<img>`) y tokens `[imagen:id]`, escribe múltiples formatos MIME simultáneamente vía `ClipboardItem` (`text/plain`, `text/html` escapado e `image/png` convertido para compatibilidad entre navegadores) con degradación silenciosa a solo texto ante CORS/errores, y al pegar contenido híbrido (`Ctrl+V`) preserva el Markdown resolviendo o subiendo los binarios de imagen (`onImageUpload`) sin dejar rutas rotas.
- `Selector`: cada opción ahora soporta punto de color (`option.dotColor`) e íconos flexibles (`option.icon` como componente React/Lucide, nodo JSX, URL de imagen o emoji, con `option.iconColor`), mostrados tanto en el listado desplegable como delante del valor seleccionado (`showSelectedAdornment`, `dotSize`, `optionIconSize`). Se agregan además `popupIcon` (`'chevron'`, componente o nodo JSX), `borderRadius`, `hoverBgColor`, `hoverBorderColor` en `variant="flat"` y `fontSize`. En modo `multiSelect`, los chips ahora se renderizan con el componente `Chip` a tamaño completo sin amontonarse ni comprimirse, midiendo dinámicamente el ancho disponible (`ResizeObserver`) para mostrar solo los que caben y agrupar el resto en un chip `+X` (`maxVisibleChips`, `overflowChipLabel`, `overflowChip*Color`), con tooltip automático de todas las selecciones al hacer hover.
- `NotificationsPanel`: rediseñado según la nueva maqueta reutilizando componentes de la librería (`Text`, `Chip` para contador de nuevas y códigos de referencia, `Barnner` para categorías, `Button` para acciones/configuración/descarte, `ScrollBar`, `Loading` y `Skeleton`). Acepta opcionalmente el payload JSON `{ meta: { totalCount, unreadCount }, items: [...] }` vía `data` (o directo en `notifications`, con normalización de `banner`, `badge`, `referenceCode`, timestamps ISO-8601 y `actions` + `onActionClick`/`formatTimestamp`) manteniendo la API manual clásica. Incorpora marcado individual con check (`✓ Marcar leído` vía `onMarkAsRead` o `allowMarkAsRead`), marcado global (`Marcar leído` vía `onMarkAllRead`), botón inferior `Ver todas las notificaciones (N) →` (`maxVisible`, `totalCount`, `onViewAll` o expansión integrada con `Mostrar menos`), botón de configuración (`onSettingsClick`), flecha superior opcional (`showArrow`/`arrowAlign`), localización (`locale="es"|"en"` + `labels`), tematización granular de cada botón (`markAll*Color`, `settings*Color`, `viewAll*Color`, `markRead*Color`, `dismiss*Color`, `actionLinkColor`, `actionButton*Color`) y passthroughs a subcomponentes (`scrollBarProps`, `unreadChipProps`, `codeChipProps`, `bannerProps`, `markAllButtonProps`, `settingsButtonProps`, `viewAllButtonProps`).
- `ModalTooltip`: soporte opcional de modo controlado con ancla externa (`open`, `anchorEl`) para reutilizar el tooltip de la librería sobre elementos sin envolverlos (usado por los controles de imagen de `RichMarkdownSurface` y `MarkdownImage`, eliminando tooltips nativos del navegador).
- `MarkdownContent` y `ChatComposer`: las imágenes en Markdown ahora se muestran por defecto en un tamaño compacto legible (`imageDefaultWidth = 240`, configurable con `imageMinWidth`/`imageMaxWidth` y `resizableImages = true`) sin romper tablas ni ocupar todo el ancho, y pueden ampliarse/contraerse con clic o redimensionarse arrastrando su esquina inferior derecha (doble clic en el tirador restablece el tamaño), usando `ModalTooltip` en lugar de tooltips nativos. En el modo visual de `ChatComposer` (`RichMarkdownSurface`) el ancho elegido se persiste en Markdown estándar CommonMark (`![alt](url "w=NNN")`) mediante helpers compartidos en `common/markdown/imageSizing`, cada imagen incluye un botón `×` en hover (y soporte limpio de `Backspace`/`Delete`) para eliminarla fácilmente, los íconos de `react-icons`/`Simple Icons` elegidos en `EmojiPickerModal` se renderizan directamente como SVG en el editor, pegar una imagen sin `onImagePaste` la inserta controlada en tamaño compacto, y las tablas protegen la estructura de columnas (`table-layout: fixed`, normalización de `thead`/`tbody` y bloqueo de borrado accidental de celdas `<td>`/`<th>`).
- `ChatComposer`: nueva prop `markdownTools` (array configurable con `ChatComposer.MARKDOWN_TOOLS` / `ChatComposer.ALL_MARKDOWN_TOOLS`: `'bold'`, `'italic'`, `'heading1'`, `'heading2'`, `'heading3'`, `'bulletList'`, `'orderedList'`, `'quote'`, `'code'`, `'link'`, `'image'`, `'table'`, `'copyable'`, `'emoji'`, `'color'`, `'separator'`) y edición visual sin sintaxis Markdown (`richMode`, activo por defecto cuando se pasan `markdownTools`, configurable con `richMode={true|false}`): superficie `RichMarkdownSurface` optimizada (sincronización diferida por `requestAnimationFrame` sin re-renders de Markdown al teclear, tablas editables con navegación `Tab` y controles contextuales `+ Fila`/`+ Columna`/`Quitar tabla`, popovers `RichPromptPopover` para enlaces e imágenes, pegado en texto plano y sanitización estricta de URLs/colores), manteniendo `value`/`onChange`/`onSend` en Markdown estándar mediante utilidades puras en `common/markdown/richComposerUtils` y `common/markdown/richDomCommands`, y constantes multi-idioma (`es`/`en` + overrides completos en `markdownToolLabels` y `labels` de `MarkdownEditor`) centralizadas en `common/markdown/constants`. Incorpora además vista dividida redimensionable (`splitPreview`, `defaultViewMode`, `splitResizableProps`), `ScrollBar` en la vista previa y superficie visual (`previewMaxHeight`), `MenuPopover` + `ColorPickerPanel`, `EmojiPickerModal`, y `toolbarIconColor`/`markdownToolLabels`/`emojiPickerProps`/`colorPickerProps`.

### Corregido

- `Table`: los títulos de columna permanecen siempre visibles y en una sola línea (sin colapsarse ni quedar cubiertos por otras columnas fijas o el popover de filtro) mientras se filtra o se recargan datos; durante estados de carga (`loading`), vacío o error se conservan los anchos previos de columna para evitar saltos visuales, y cuando los nuevos datos requieren ajustar anchos de columna el cambio se aplica con una transición suave (respetando `prefers-reduced-motion`).

## [1.24.0] - 2026-12-14

### Agregado

- `Table`: nueva variante `responsive` que mantiene un número configurable de columnas principales y agrupa las restantes por fila en un `MenuPopover` accesible con botón de tres puntos; en celular reduce por defecto la vista a una columna, limita el popover al viewport y usa el `ScrollBar` de la librería.
- `Button`: nuevas props `shortcut`, `shortcutEnabled` y `shortcutPreventDefault` para ejecutar su mismo `onClick` mediante una combinación global configurable, respetando los estados deshabilitado/loading.
- `ChatComposer`: nuevas props `saveShortcut` y `onSave` para guardar el borrador con Ctrl/Cmd+S desde el campo sin enviarlo ni limpiar su contenido.
- Autocorrección ortográfica en español en tiempo real como utilidad de la librería (`anteriority-ui/utils/autocorrect` y `anteriority-ui/utils`): motor en memoria (`common/autocorrect`, UTF-8 con tildes, `ñ` y `ü`, búsqueda en `< 1 ms` por palabra) y hook reutilizable `useSpanishAutocorrect` (compatible con `<input type="text">`, `<textarea>` y `contentEditable`). Evalúa únicamente al finalizar una palabra mediante delimitadores (Espacio, `.`, `,`, `;`, `:`, `!`, `?`, `Enter`, etc.), preserva mayúsculas iniciales y posición del cursor incluso editando en medio de un párrafo, respeta palabras válidas y homófonos (`hecho`/`echo`, `tubo`/`tuvo`), siglas, números y pegado (`Ctrl+V`), revierte al original al presionar `Backspace` inmediatamente después sin volver a autocorregir en el mismo contexto inmediato, y admite diccionario personalizado (`customDictionary`, `ignoreWords`, `replacements`) y callbacks (`onAutoCorrect`, `onRevert`).
- Prop `autoCorrect` (`boolean | object | 'on' | 'off'`, por defecto `true` y deshabilitable con `false`) integrada en todos los componentes de escritura (`TextField`, `Input`, `FormInput`, `MultilinePlaceholder`, `FormTextArea`, `InputWithIcon`, `ChatComposer`, `ChatWindow`, `MarkdownEditor`, `RichChatInput`, `SchemaForm`, `PlaceholderButton`, `AlertModal`, `UserEditPopover` y celdas editables de `Table`), excluida en selectores (`Selector`, `CalendarPicker`, `HoursPicker`, `ColorPicker`), buscadores (`Search`, `CommandPalette`, `TopBar`, `type="search"`) y campos no-prosa (`numeric`, `password`, `email`, `url`, `tel`, códigos).
- `ChatComposer` y `Swich`: `Swich` agrega tamaño compacto `size="small"` (32×18 px), y `ChatComposer` incorpora un switch pequeño en el footer (`autoCorrectToggle=true`) para habilitar o deshabilitar la autocorrección al vuelo con etiqueta configurable (`autoCorrectLabel`, `autoCorrectLabelColor`), callback (`onAutoCorrectChange`) y passthrough `autoCorrectSwitchProps`.

## [1.23.0] - 2026-12-13

### Agregado

- `ModalTooltip`: nueva prop opcional `borderColor` (`--modaltooltip-border`) para personalizar el borde del tooltip y de su flecha sin CSS externo.
- `Frame`: variantes visuales (`variant`: `'default'`, `'dialog'`, `'outlined'`, `'compact'`), alineación del header (`titleAlign`, `iconPosition`, `showIcon`), footer con botones de acción configurables (`showFooter`, `footer`, `footerAlign`, `cancelText`/`cancelIcon`/`onCancel`/`cancelButtonProps`, `confirmText`/`confirmIcon`/`onConfirm`/`confirmButtonProps`), prop opt-in `showDescriptionBg` para el recuadro de `content`, `width`, `style`, `scrollBarProps` y props de color completas (`borderColor`, `titleColor`, `textColor`, `descriptionColor`, `errorColor`, `footerBgColor`, `footerBorderColor`).
- `Container`: soporte para ocultar y desplegar su `header` (topbar) con `collapsibleHeader`, estado controlado/no controlado (`headerCollapsed`, `defaultHeaderCollapsed`, `onHeaderCollapsedChange`), etiquetas e íconos personalizables (`headerCollapseLabel`, `headerExpandLabel`, `headerCollapseIcon`, `headerExpandIcon`, `headerToggleTooltipProps`) y colores del botón flotante (`headerToggleBgColor`, `headerToggleColor`, `headerToggleBorderColor`, `headerToggleHoverBgColor`).
- `CalendarPicker` y `SchemaForm` (`DateWidget`): nuevas props `minDate` y `maxDate` (`'YYYY-MM-DD'` o `Date`) que bloquean días, meses y años fuera de rango (en modo popover e inline), deshabilitan la navegación fuera de límites y el botón "Hoy" si hoy queda fuera, y abren el calendario directamente en `maxDate`/`minDate` cuando no hay fecha seleccionada y hoy excede el rango. En `SchemaForm`, `DateWidget` los toma desde `ui:options`, `schema.minDate`/`schema.maxDate` o `formatMinimum`/`formatMaximum`.
- `CalendarPicker`: botones `Mes` / `Año` en el encabezado para alternar si `<` / `>` avanzan por mes o por año con soporte de avance continuo al mantener presionado (`useHoldRepeat`); soporte completo de idiomas por props (`months`, `weekdays`, `weekdaysAbbr`, `weekStartsOn`, `labels`, `moonPhaseLabels`, `dateFormat`, también reenviados desde `SchemaForm` `DateWidget` vía `ui:options`), encabezado de días más pronunciado (`weekdayColor`/`weekdayBgColor`), edición manual de fecha en el input (con `readOnly` opcional), soporte de `inputVariant` (`'outlined'`/`'underline'`/`'standard'`/`'filled'`, `lineColor`, `lineFocusColor`, integrado también en `SchemaForm` `DateWidget`), `selectedVariant` (`'filled'`/`'outline'`) y `showFooter` en `false` por defecto.
- `CalendarPicker`: tematización completa por props en ambas variantes (`popover` e `inline`) cubriendo fondo, bordes, textos, días, selección, rango, "Hoy", botones de navegación/acciones (`navButton*`, `clearButtonColor`, `todayButtonColor`, `confirmButton*`), `SegmentedControl` interno (`segmented*Color`), input disparador (`iconColor`, `inputBgColor`, `inputTextColor`, `inputBorderColor`, `inputLabelColor`) y passthroughs a subcomponentes (`segmentedControlProps`, `navButtonProps`, `clearButtonProps`, `todayButtonProps`, `confirmButtonProps`, `selectorProps`, `textFieldProps`).
- `CalendarPicker` (y `CalendarComponent`): soporte para disparadores personalizados (`trigger` / `children` como nodo JSX o render-prop `({ isOpen, open, close, toggle, displayText, disabled, value })`) para abrir el calendario desde cualquier botón o ícono sin renderizar el `TextField`, además de apertura controlada con `open` y `onOpenChange`.
- Nuevo entrypoint `anteriority-ui/lucide-animated`: expone el catálogo completo de 469 íconos animados de `lucide-animated` (MIT) con `motion` como dependencia transitiva, para que los consumidores importen íconos animados (`import { ArchiveIcon } from 'anteriority-ui/lucide-animated'`) sin instalar `motion` ni ejecutar `shadcn`; incluye script `pnpm sync-lucide-animated`, story `Components/AnimatedIcons` y `sideEffects: ["*.css"]` para tree-shaking.
- `Table` (`TableA` / `TableB`): el botón de filtro en encabezados (con ícono personalizable vía `filterIcon`/`col.filter.icon` y badge contador de filtros activos `showFilterCount`/`filterCountBgColor`/`filterCountTextColor`) ahora despliega el `MenuPopover` de la librería (`filterMode="popover"` por defecto, conservando `'cycle'`) con selección múltiple con `Checks` (`selectionMode="multiple"`), selección única con `Checks` (`'single'`) o lista limpia sin checks (`'none'`/`showChecks={false}`), buscador opcional con `Search` (`searchable=false` por defecto, con botón `×` para limpiar), `ScrollBar` interno, cierre solo al hacer click afuera (`filterCloseOnSelect=false` por defecto) y footer con acciones «Todos» (en múltiple, `showFilterSelectAll`) y «Limpiar» tematizables (`filterPopoverFooterBgColor`, `filterPopoverFooterBorderColor`, `filterSelectAllColor`, `filterClearColumnColor`); además muestra encima de la tabla chips de filtros activos (`Chip` + `Button` «Limpiar filtros») con borrado individual o total, personalización completa de colores y passthroughs a sus subcomponentes.
- `MenuPopover`: nuevas props opcionales `trigger` (disparador custom o render-prop), `borderColor`, `anchorOrigin`, `transformOrigin`, `onClose` y `menuProps`, y `Search` ahora aplica correctamente `bgColor`, `textColor` y `borderColor` sobre el input interno.
- Nuevo componente `SegmentedControl`: selector segmentado accesible (`radiogroup`) con indicador deslizante animado tipo resorte, efecto de ondulación (ripple) y entrada suave al cambiar de opción (respetando `prefers-reduced-motion`), estado controlado/no controlado, tamaños (`small`/`medium`/`large`), `fullWidth`, íconos por opción, navegación por teclado y tematización completa por props (`bgColor`, `borderColor`, `activeBgColor`, `activeBorderColor`, `textColor`, `hoverTextColor`, `activeTextColor`, `rippleColor`). Reutilizado internamente por `CalendarPicker`.

### Cambiado

- `ModalTooltip`: soporta ahora `position="auto"` (nuevo default), `"top"`, `"bottom"`, `"left"` y `"right"`, eligiendo automáticamente la cara con mejor espacio disponible y cayendo al lado opuesto o perpendicular si colisiona con el viewport.
- `Frame`: `content` ya no muestra el fondo gris por defecto; para activarlo pasar `showDescriptionBg` (o `descriptionBgColor`). La tipografía usa `var(--font-sans)` (Plus Jakarta Sans) en lugar de Roboto.
- `CalendarComponent` (`CustomDatePicker`): refactorizado para delegar íntegramente en `CalendarPicker`, unificando la implementación y exponiendo todas las mejoras (edición manual, `Mes`/`Año` con `SegmentedControl` y avance continuo, `minDate`/`maxDate`, i18n, popover adaptativo, `inputVariant`/`selectedVariant`, `showFooter=false` por defecto y tematización completa por props).

### Corregido

- `ModalTooltip`: la flecha ahora sigue dinámicamente el centro del disparador cuando el tooltip se desplaza junto a los bordes del viewport (evitando que apunte a otro botón en esquinas/bordes), usa coordenadas `fixed` sin parpadeo inicial en `(0, 0)`, recalcula al cambiar `text` o el tamaño y limpia timers al desmontar.
- `SchemaForm`: `TextareaWidget` ahora reenvía los errores de validación (`rawErrors`) a `FormTextArea` y el resto de los widgets (`SelectWidget`, `DateWidget`, `RadioWidget`, `FileWidget`, `AudioWidget`, etc.) también muestran su error inline bajo el campo; además, cuando no se pasa `onError`, ya no envía `Form validation failed` a `console.error`.
- `SchemaForm`: todos los tipos de widgets (`Text`, `Number`, `Textarea`, `Select`, `Date`, `Radio`, `Checkboxes`, `Checks`, `Switch`, `Color`, `Range`, `File` y `Audio`) ahora muestran de forma consistente el indicador `required` (`**`, personalizable con `requiredColor`), y `MultilinePlaceholder`, `Checks`, `RadioGroup`, `ColorPicker` y `CalendarPicker` soportan `required`/`requiredColor`.
- `CalendarPicker`: el popover ahora se renderiza vía `createPortal` con posicionamiento `fixed` adaptativo (debajo → arriba → derecha → izquierda → flotando acotado al viewport) y recalcula ante scroll, resize o cambio de alto, evitando recortes en bordes inferiores/laterales o dentro de contenedores con `overflow: hidden`.
- `Selector`: `bgColor`, `textColor`, `borderColor` e `iconColor` ahora aplican también a `variant="outlined"` y `variant="underline"` (además de `flat`) y se propagan automáticamente al menú desplegable (`Paper`/opciones), evitando que el listado quede blanco sobre temas oscuros; se agregaron además `labelColor`, `placeholderColor`, `hoverBorderColor`, `accentColor`, `hoverColor`, `dropdownBgColor`, `dropdownTextColor`, `dropdownBorderColor`, `optionHoverBgColor`, `optionSelectedBgColor` y `optionSelectedTextColor` (propagados también desde `CalendarPicker` y `SchemaForm` `SelectWidget`).
- `MenuPopover` y `Table`: el anclaje del menú ahora usa una `ref` estable en el contenedor y sincroniza su posición automáticamente (`updatePosition`) si el disparador se desplaza mientras está abierto (por ejemplo al aparecer/envolver chips de filtro o cambiar el ancho de columnas), evitando que el popover salte a la esquina superior izquierda al seleccionar una opción.
- `Search`, `AvatarChip` y `Table` (filtros): corregidos problemas de contraste en tema oscuro (`Search` ya combina `sx` con sus variables de color sin sobrescribir `bgColor`/`textColor`/`borderColor`; `.deleteButton:hover` de `AvatarChip` usa `currentColor` en lugar de `#0f172a` fijo; el popover y los chips de filtros heredan fallbacks oscuros legibles y contraste correcto en botones deshabilitados y hover).

## [1.22.0] - 2026-12-10

### Agregado

- `MediaViewer`: zoom de imágenes controlable con `imageZoomed`/`onImageZoomChange`, estado inicial con `defaultImageZoomed`, escala configurable con `imageZoomScale` y alto mediante `imageMaxHeight`.
- `Button`: props `disabledBgColor`, `disabledTextColor` y `disabledBorderColor` para personalizar el estado disabled/loading.

### Cambiado

- `Button`: `loading` ya no muestra un spinner ni reduce el tamaño del botón; conserva el contenido y queda en estado disabled (gris).
- `Table`: el encabezado de columnas ahora es fijo por defecto (`stickyHeader=true`), para que sus nombres permanezcan visibles al recorrer tablas largas; se puede desactivar explícitamente.
- Los componentes que renderizan `Loading` internamente ahora exponen passthroughs configurables: `loadingProps` en `ChatWindow`, `CommandPalette`, `Container`, `Frame`, `MediaViewer`, `NotificationsPanel`, `PasswordResetPanel` y `UserAvatar`; `contentLoadingProps` en `DrawPanel`; `errorLoadingProps` en `Table`; y overrides específicos de video/espera donde aplica. Los objetos se aplican al final para permitir cambiar variante, tamaño, texto, frases, color y clase sin CSS externo.

### Corregido

- `MediaViewer`: el visor de imágenes mantiene estable su contenedor al acercar/alejar y usa `ScrollBar` para recorrer la imagen ampliada, evitando la barra nativa y el marco estrecho observado dentro de paneles.

## [1.21.0] - 2026-11-17

### Agregado

- `Table`: variante `results` con columnas de resultados, resumen destacado, colores por celda y datos/columnas desde JSON Schema y `uiSchema`.
- `Table results`: permite personalizar el fondo alterno y reenviar opciones a `ScrollBar` y `Skeleton`; también respeta `emptyIcon` y `rowClassName`.
- Nuevo componente `RichChatInput`: input de chat con formato en vivo (negrita, cursiva, tachado, código en línea, enlaces, emojis e íconos SVG con `EmojiPickerModal` y pegado de imágenes con `onImagePaste`) que se renderiza mientras se escribe, con barra de herramientas configurable, atajos de teclado y autoformato al cerrar `**x**`, `*x*`, `~~x~~` o `` `x` ``. Los enlaces muestran al final un ícono que abre la URL en una pestaña nueva. El valor es markdown.

### Corregido

- `Table results`: los botones de acción ya no muestran el tooltip nativo del navegador; conservan su etiqueta accesible.
- `SchemaForm`: los campos con `enum` (`SelectWidget`) ahora respetan `inputVariant` / `'ui:options': { variant, lineColor, lineFocusColor }`, igual que los demás campos; con `inputVariant: 'underline'` el `Selector` también se muestra con línea inferior.
- `Sidebar`: en el drawer mobile el menú del usuario ya no se corta por el borde derecho de la pantalla; si no entra al costado de la sidebar se muestra arriba del botón, dentro de la pantalla.

## [1.20.0] - 2026-11-15

### Agregado

- `Selector`: nueva variante `variant="underline"` (sin caja, solo la línea inferior) con `lineColor` y `lineFocusColor`, igual que `Input`/`TextField`.
- `Sidebar` / `AppShell`: nuevas props `collapseIcon` y `expandIcon` en `ProSidebar`, y `sidebarCollapseIcon` / `sidebarExpandIcon` en `AppShell`, para cambiar el icono del botón de ocultar/desplegar la sidebar.

### Cambiado

- `Container`: al cambiar de paso con `showStepper`, la vista sube hasta el `Stepper` (`scrollIntoView`, con `scroll-margin-top` de 96px).

### Corregido

- `Selector`: con `disabled` o `readOnly` (también con `readonly` en `SchemaForm`) ya no abre el desplegable, no muestra el botón de limpiar y se ve bloqueado. Antes los campos `enum` seguían editables en formularios de solo lectura.
- `Selector`: el desplegable se cierra al hacer scroll fuera de él, para que no quede flotando desanclado de su campo o encima del header.
- `AppShell`: con `topBarProps.autoHide`, el área de scroll reserva `scroll-padding-top` para que un campo enfocado no quede debajo de la barra superior.

## [1.19.0] - 2026-11-14

### Agregado

- Componente `ProgressLine`: línea de progreso (continua o punteada, horizontal o vertical) con relleno animado; es la pieza que ahora usa `Stepper` para sus conectores y su barra compacta.
- Componente `Stepper`: indicador de pasos para workflows/wizards (horizontal y vertical), con estados completado/activo/pendiente/error, pasos clicables, íconos o imágenes (SVG, URL, componente) por paso y props de color. Es responsive según su propio ancho: en contenedores angostos oculta las etiquetas por paso y muestra "Paso X de N".

- `Container`: nuevas props `showStepper`, `steps`, `activeStep`, `onStepClick` y `stepperProps` para integrar el `Stepper` arriba del contenido, igual que la paginación.
- `Container`: nuevas props `schema`, `uiSchema`, `formData`, `onFormChange`, `onFormSubmit`, `onFormError`, `formDisabled`, `showFormSubmit` y `schemaFormProps` para renderizar un formulario desde un JSON Schema. Funciona con o sin `Stepper`; con `Stepper`, cada paso puede traer su propio `schema`.
- `SchemaForm`: los campos se pueden repartir en columnas con `'ui:options': { columns: N }` en el `uiSchema` del objeto (`columnFlow: 'column'` para llenar columna por columna, `colSpan` por campo). Vuelve a una columna en formularios angostos.
- `Input` y `TextField`: nueva variante `variant="underline"` (sin caja, solo la línea inferior) con `lineColor` y `lineFocusColor`. En `SchemaForm`, `inputVariant="underline"` la aplica a todos los campos de texto/número (o por campo con `'ui:options': { variant }`). La variante `underline` también existe en `InputWithIcon` y `MultilinePlaceholder`/`FormTextArea`. Los formularios del `Container` usan `underline` por defecto (`schemaFormProps={{ inputVariant: 'outlined' }}` para volver a la caja).
- `Container`: nuevas props `loading`, `loadingText`, `loadingVariant`, `loadingColor` y `loadingProps`: mientras `loading` es true se oculta el `Stepper`, el formulario y la paginación y se muestra un `Loading` con la variante `skeleton` por defecto, que dibuja la forma del contenido (stepper y campos del formulario) cuando hay `showStepper` o `schema` (útil cuando los pasos y el schema vienen de un JSON).
- `Container`: nuevas props `wattermarkText`, `wattermarkProps` (passthrough al banner de marca de agua) y `schemaMissingLabel`.

- Storybook: stories **Container (JSON)** con un editor de JSON en vivo (wizard y solo formulario) para probar los `steps`/`schema`/`uiSchema` que espera el `Container`.
- `Container`: nueva prop `formLoading` (skeleton solo donde va el formulario, sin ocultar el `Stepper`) y `onFormSubmit` recibe un 3er argumento `{ step, stepData }` con el paso enviado y solo sus campos (para guardar cada paso por separado).
- `Stepper`: `activeStep === steps.length` marca todos los pasos como completados, y nuevas props `activeLoading` / `steps[i].loading` para mostrar un spinner en el paso en curso (seguimiento de un proceso).
- `Stepper`: nuevas props `lineStyle` (`'dashed'` = conectores punteados) y `stepGap` (espacio entre pasos en vertical); en vertical la línea ahora siempre toca el círculo. Con `icon` en el paso, `activeLoading` conserva el ícono y muestra un aro que gira.
- `DrawPanel`: nuevas props `showCancelButton` y `showConfirmButton` para mostrar solo uno de los botones del footer (ej. solo "Cerrar" al terminar un proceso).
- `DrawPanel`: nuevas props `showStepper`, `steps`, `activeStep`, `onStepClick` y `stepperProps` para mostrar un `Stepper` vertical con el progreso de un envío por etapas, con la paleta del panel.

### Corregido

- `Selector`: el desplegable ya no queda más angosto que el campo cuando el selector es ancho; toma como mínimo el ancho del input (y crece según el contenido, hasta 480px).
- `SchemaForm` sin `formData` controlado: ya no se reinicia el campo en cada tecla (no se podía escribir).

## [1.18.1] - 2026-11-10

### Corregido

- El peer opcional `xlsx` ahora acepta `^0.18.5 || ^0.20.3`. Antes exigía `^0.20.3`, que no existe en npm (la última publicada es 0.18.5), así que instalar `anteriority-ui` 1.18.0 fallaba al resolver dependencias. La versión oficial de SheetJS (0.20.3, desde su CDN) sigue funcionando.
- Documentación de instalación de `xlsx` (README, AnteriorityUI.md, skill del consumidor): aclara que es un peer opcional que el consumidor instala, y cómo resolver el error `No matching version found for xlsx@^0.20.3`.

## [1.18.0] - 2026-11-08

### Agregado

- **`Footer`**: barra inferior reutilizable con zonas izquierda/centro/derecha, botones de acción (`actions`, con el `Button` de la librería), `sticky`, colores y alto configurables. Los strings se muestran con `Text`; `textProps` y `actionProps` reenvían props a los hijos.
- **`FileDropZone`**: zona para cargar un archivo por arrastre, pegado (Ctrl/Cmd+V) o click, con filtro `accept`. Se extrajo de `MediaViewer` y ahora es un componente público.
- **`MediaViewer` — planillas** (`.xlsx`, `.xls`, `.csv`):
  - Visor/editor con edición de celdas, fórmulas (`fast-formula-parser`), deshacer/rehacer, pegado desde Excel, guardado y calculadora flotante de selección.
  - Planilla en blanco (`xlsxNew`) y modo `droppable`/`creatable` para cargar o crear una.
  - **Planilla desde JSON** (`xlsxData` + `xlsxSchema`): columnas, títulos y validaciones salen de un JSON Schema; las fechas ISO pasan a fechas reales; `onXlsxSave` entrega además `data` tipada.
  - **Validación de datos** por rango (menú «Validar datos…» o prop `xlsxValidations`): letras, números, enteros, fechas, patrón, `enum`, mínimo/máximo, largo y `required`; el valor inválido no se guarda y se avisa el motivo.
  - Reconocimiento de fechas en texto ISO; menú contextual con «Editar fecha…», «Elegir fecha…», «Insertar fecha de hoy» e «Insertar fecha y hora actual».
  - Columnas y filas redimensionables arrastrando el borde del encabezado (`Resizable`).
- **`Table`**: celda `datepicker` (fecha editable con `CalendarPicker`) y `selectorProps` en las columnas `select` (ej. `Selector` en variante `flat` como badge por fila).
- **`Container`**: topbar propio (`header`, `stickyHeader`, `headerBgColor`, `headerTextColor`, `headerBorderColor`).
- **`DrawPanel`**: `descriptionPosition="body"` para mostrar la descripción/`markdown` como contenido del cuerpo, no pegada al título.
- **`Radio`**: variante `card` (`variant`, `radius`, `bgColor`, `borderColor`) y colores libres `accentColor`/`textColor`.
- **`CalendarPicker`**: `defaultOpen` y `onClose`.
- **`FloatingPanel`** y **`QRCode`**: nuevos componentes (documentados en `AnteriorityUI.md`).
- Utilidades compartidas: `useCopyToClipboard`, `copyToClipboard`, `downloadBlob`.
- **Playground** (`playground/`): story `Playground/AppShell` para ver componentes dentro del layout real (sidebar + topbar), con demos de tablero de tareas, planillas y más.
- Storybook publicado en GitHub Pages (workflow `storybook.yml`) y logo vectorial `assets/anteriorityUI/anteriority-logo.svg`.
- Tooling: `pnpm check-scroll` (auditor de scroll nativo), skill interna `native-scroll-audit` y hook que avisa al escribir scroll nativo.

### Cambiado

- `Table`: los botones de las columnas `actions` ahora son `small` por default (cada acción puede pedir otro `size`) y el borde de la tabla pasa de 12 a 6 px de radio.
- `MediaViewer`: las stories se separaron por tipo de media dentro de `screens/components/MediaViewer/stories/`.
- Stories y playground: datos de ejemplo reemplazados por datos ficticios, archivos de stories de `MediaViewer` renombrados al inglés y textos del playground movidos a `playground/constants.js`. El playground suma una pestaña de introducción, la vista «Ver JSON» y un enlace a las Stories.
- El menú contextual del visor de planillas usa el `ScrollBar` de la librería en vez de la barra nativa.

### Corregido

- `ScrollBar`: el thumb se calculaba contra el alto completo y no contra el del track (que tiene 4 px de margen por lado), por lo que al llegar al final sobresalía del contenedor y podía generar un segundo scroll en la página.
- `AppShell` (stories): el padding por defecto de Storybook hacía desbordar el `100vh` y aparecía un scroll extra.

### Obsoleto

- `TableA` y `TableB` quedan marcados como *legacy* (`@deprecated`): usar `<Table variant="A" />` / `<Table variant="B" />`. Siguen exportados.

## [1.17.0]

### Agregado

- `Carousel`, `ConfirmPopover` y la variante `flat` del `Selector` (UI-2).

## [1.16.0]

### Agregado

- Skill para consumidores (`skill/anteriority-ui/`) y el comando `anteriority-ui-install-skill` que la instala en `.claude/skills/` del proyecto (UI-1).

### Cambiado

- Ajustes en los componentes de chat, tablas, media, topbar y schema (UI-1).

## [1.15.0]

### Agregado

- Selector de emojis e íconos (`EmojiPicker`), `DynamicIcon`, íconos en markdown y rediseño del `Toast`.
