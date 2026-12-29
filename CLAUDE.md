
# CLAUDE.md

Guía para trabajar en este repo. Para documentación orientada a consumidores de la librería, ver [README.md](README.md) (instalación, setup, estructura) y [AnteriorityUI.md](AnteriorityUI.md) (props y ejemplos de uso de cada uno de los 50 componentes, en un único documento).

## Qué es este proyecto

`anteriority-ui` es una librería interna de componentes React, extraída originalmente del proyecto `vet-system-WEB` (en `C:\Users\Usuario\ProjectoUniversidad\vet-system-WEB`), con el objetivo de reutilizarla en otros proyectos. Los componentes viven en `screens/components/` y están construidos sobre MUI + CSS Modules + lucide-react.

## Estructura

```
index.js              → barrel: re-exporta los ~50 componentes por nombre (import { Button } from 'anteriority-ui')
screens/components/   → ~50 componentes de UI, uno por carpeta (index.jsx + .module.css + .stories.jsx, siempre en minúscula)
common/
  table/              → piezas internas compartidas por TableA/TableB (TableScrollFooter); no son componentes públicos
  styles/             → variables.css (design tokens en :root) y typography.css (fuente global + import de Google Fonts)
  theme/muiTheme.js   → theme de MUI compartido (fontFamily: var(--font-sans))
  theme/colors.js     → paletas centralizadas de tema claro y oscuro (`LIGHT_COLORS`, `DARK_COLORS`, `THEME_MODES`, `getThemeColors`) para todos los componentes/modales nuevos de ahora en adelante
  ui-config/          → utilidad interna compartida (`extractUiConfigEnvelope`, sanitizadores de color/URL y renderers `UiIcon`/`UiBadgeList`/`UiActionList`/`UiBlockList`) para configurar componentes completos vía JSON desde DB/API sin tocar código (`SchemaForm` se mantiene aparte para formularios rjsf)
  api/client.js       → cliente HTTP genérico (fetch wrapper), sin lógica de negocio ni endpoints hardcodeados
  storage/LocalStorage.js → utilidades de sessionStorage/localStorage (getUserId/setUserId)
  hooks/              → lógica no-visual compartida entre componentes: useCopyToClipboard (copiar + feedback "Copiado"), useKeyboardShortcut, usePasteImage, useSwipeToDismiss
  utils/              → utilidades puras compartidas: copyToClipboard (con fallback a execCommand), downloadBlob
features/
  password-reset/api.js  → funciones de API específicas del flujo de reseteo de contraseña
  user-profile/api.js    → función de API para actualizar nombre de usuario
hooks/useAdminPasswordReset.js → hook que consume features/password-reset/api.js
.storybook/           → config de Storybook (main.js, preview.jsx)
```

**Regla de separación:** `screens/components/*` es UI pura y reutilizable. `features/*` y `hooks/*` son lógica de negocio (llamadas a API con endpoints concretos) — solo dos componentes dependen de ellos (`PasswordResetPanel`, `UserEditPopover`), y ambos siguen funcionando/renderizando sin crashear aunque no haya backend real detrás (las llamadas fallan silenciosamente, atrapadas en try/catch).

## Origen y por qué existen `common/api`, `features/`, `hooks/`

Al extraer componentes de `vet-system-WEB`, algunos (`Button`, `Sidebar`, `PasswordResetPanel`, `UserEditPopover`, etc.) importaban cosas fuera del árbol de componentes: `ModalTooltip`, `AlertModal`, `Notification/Error/ErrorMessage` (ya copiados dentro de `screens/components/`), y lógica real de negocio (`services/api`, `hooks/useAdminPasswordReset`, `context/LocalStorage`). Para esta última parte, en vez de copiar el cliente API completo de vet-system-WEB (771 líneas acopladas a axios/config/dummyDB/tokens de esa app específica), se reimplementó un cliente HTTP genérico (`common/api/client.js`) y solo las funciones puntuales que los dos componentes necesitan (`features/password-reset`, `features/user-profile`), para que la librería no dependa del backend de ningún proyecto en particular.

Un consumidor de la librería que quiera usar `PasswordResetPanel` o `UserEditPopover` con datos reales debe llamar `configureApiClient({ baseURL, getAuthToken })` (ver README.md) antes de que se disparen las llamadas.

## Convención: props de color

**Por qué:** el objetivo es que quien consume la librería pueda adaptar la paleta de un componente al tema de su propio proyecto sin pelear con overrides de CSS por fuera (`!important`, selectores frágiles contra CSS Modules con nombres hasheados, etc.). Todo color visible de un componente debería poder cambiarse por prop; si algo solo se puede recolorear escribiendo CSS externo, es una laguna que hay que cerrar.

La mayoría de los componentes con color propio (fondo, texto, ícono, borde) exponen props opcionales de color (`bgColor`, `textColor`, `iconColor`, `borderColor`, `accentColor`, o nombres específicos del rol cuando ninguno de esos encaja). Reglas al tocar o agregar componentes:

- **Todo prop de color es opcional y su default debe reproducir exactamente el color hardcodeado que existía antes** — es un cambio aditivo, nunca un rediseño.
- **Mecanismo:** si el color vive en el CSS module, se convierte a `var(--token-local, <valor-original>)` y el componente aplica `style={{ '--token-local': prop }}` solo cuando la prop viene definida (merge con cualquier `style` que el componente ya reciba). Esto funciona incluso para gradientes, `:hover` y contenido en portales (las CSS custom properties heredan).
- Si el color ya estaba inline en JSX (`style`, `sx`, `color=` de MUI), se reemplaza el literal por la prop con ese mismo valor como default de parámetro.
- **Los componentes con sistema `variant`/`type` (Barnner, DesplegablePanel, Notification/Error, TableB) mantienen su variant tal cual** — las props de color nuevas son un override opcional por encima de la paleta que resolvería el variant.
- Nombres reutilizados a propósito para consistencia entre componentes: `bgColor`, `textColor`, `iconColor`, `borderColor`, `accentColor`.
- **Componentes que renderizan otro componente interno con sus propias props de color** (ej. `RenderJsonSchema` usando `MediaViewer` para previews de archivo) no pueden asumir que las CSS custom properties del padre llegan solas — si el hijo lee sus propios tokens (`--media-viewer-*` en vez de los del padre), hay que propagar explícitamente las props de color recibidas hacia ese hijo. Cubrir el contenedor principal y olvidarse de los sub-componentes internos dejaría una paleta a medio personalizar.
- **Paletas centralizadas (`common/theme/colors.js`) — regla estricta de ahora en adelante:** **no escribir literales hex de color en el `constants.js` de cada componente** ni repetir colores sueltos en `utils.js`/`index.jsx`. Todo componente o modal nuevo o modificado debe tomar sus colores base desde `common/theme/colors` (`LIGHT_COLORS`, `DARK_COLORS`, `THEME_MODES`, `getThemeColors`). Si hace falta un color que todavía no existe, agregar el token correspondiente en `common/theme/colors.js` (tanto en `LIGHT_COLORS` como en `DARK_COLORS`) y consumirlo desde ahí. Esta regla aplica progresivamente a todo lo nuevo o modificado; los componentes ya existentes que no se toquen se dejan como están sin refactor masivo.

**Verificación obligatoria al crear un componente nuevo:** todo componente visual nuevo debe poder recolorearse completamente por props antes de darse por terminado — no es opcional ni queda para "después". Usar la skill `design-color-props` (`.claude/skills/design-color-props/`) para auditar el componente (incluyendo sub-componentes internos, ver convención de descomposición más abajo) y aplicar las props de color que falten. Esto no depende de que se recuerde invocarla a mano: hay un hook `PostToolUse` sobre `Write|Edit` (`.claude/settings.json` → `.claude/hooks/remind-color-props.mjs`) que, cada vez que se escribe o edita un `index.jsx` bajo `screens/components/**/`, inyecta un recordatorio obligatorio en el contexto para correr la skill antes de cerrar la tarea.

## Convención: scroll siempre con el `ScrollBar` de la librería

Ninguna superficie con scroll visible al usuario (listas, menús, diálogos, paneles, popovers) usa la barra nativa del navegador: se usa `screens/components/ScrollBar`. Es una falla recurrente (menú contextual y diálogo del visor de planillas, `AppShell`), por eso hay tres piezas:
- `pnpm check-scroll [ruta]` (`scripts/check-native-scroll.mjs`): audita `overflow: auto|scroll` y superficies de MUI sin `ScrollBar`. Informa y sale en 0; con `--strict` falla. El baseline actual tiene hallazgos viejos: no ampliarlo. Una excepción legítima se marca con un comentario `native-scroll-ok: <motivo>` en el archivo.
- Skill interna `native-scroll-audit` (`.claude/skills/native-scroll-audit/`): proceso, recetas para `Menu`/`Dialog`/`Popover`/`Select`/`Autocomplete` de MUI y verificación en el navegador.
- Hook `PostToolUse` (`.claude/hooks/remind-native-scroll.mjs`): al escribir un `.css`/`.jsx` de `screens/components` con scroll nativo, inyecta un aviso para correr la skill.

## Convención: descomponer componentes grandes en subcomponentes

**Por qué:** un `index.jsx` que crece mezclando múltiples responsabilidades visuales (ej. un viewer que renderiza 5 tipos de media distintos, cada uno con su propia barra de controles) se vuelve difícil de leer, de tocar sin romper otro caso, y de testear/documentar por partes. Partirlo en subcomponentes mantiene cada pieza enfocada y hace que el árbol de archivos refleje la estructura visual real.

**Ejemplo de referencia: `screens/components/MediaViewer/`.** Es el componente mejor dividido del repo — úsalo como plantilla al descomponer cualquier otro:

```
MediaViewer/
  index.jsx                          → orquesta: resuelve el tipo de media y delega a cada player
  constants.js, utils.js
  components/
    index.js                         → barrel interno (solo para los sub-componentes de ESTE componente)
    VideoPlayer/
      index.jsx
      index.module.css
      components/
        index.js
        VideoControlsBar/index.jsx + .module.css
        VideoSeekBar/index.jsx + .module.css
        VideoSpeedControl/index.jsx + .module.css
        VideoCenterPlayButton/index.jsx + .module.css
        VideoErrorOverlay/index.jsx + .module.css
    AudioPlayer/      (mismo patrón: index.jsx + components/AudioPlayerSkeleton/)
    PdfViewer/        (mismo patrón: index.jsx + components/PdfControlsBar/, PdfPageJumper/)
    DocxViewer/       (mismo patrón: index.jsx + components/DocxControlsBar/)
```

Reglas al descomponer un componente que creció demasiado:
- El split va en una carpeta **`components/` interna al componente** (`screens/components/<Nombre>/components/<SubNombre>/`), no en `screens/components/` de primer nivel — estas piezas no son componentes públicos de la librería, son implementación interna de `<Nombre>`. No se agregan al barrel `index.js` raíz.
- Cada sub-componente sigue el mismo patrón que uno público: su propia carpeta con `index.jsx` + `index.module.css`, más su propio `constants.js` y `utils.js` cuando tenga constantes o lógica pura propia (y `components/` propio si a su vez necesita dividirse — ver `VideoPlayer/components/`, dos niveles de anidación en este repo). No mezclar las constantes ni utilidades de un sub-componente dentro de los archivos del padre.
- El barrel `components/index.js` del componente padre re-exporta cada sub-componente por nombre (mismo mecanismo que el barrel raíz, pero con alcance local).
- El criterio de corte es responsabilidad visual, no tamaño de archivo: cada tipo de media/variante/estado complejo que el componente orquesta pasa a ser su propio sub-componente; el `index.jsx` del padre queda como orquestador (resuelve qué caso aplica y delega), no como lugar donde vive el detalle de cada caso.
- **Las props de color del componente padre se propagan explícitamente a cada sub-componente** (ver "Convención: props de color" arriba) — un sub-componente con sus propios tokens CSS no hereda la paleta del padre solo por estar anidado en el DOM.
- No hace falta tocar `scripts/build.mjs` ni `check-case` — recorren `screens/components/` recursivamente, así que la carpeta `components/` anidada ya queda cubierta.
- Usar la skill `decompose-large-component` para auditar un componente existente y aplicar este split.

## Convención: separar constantes en `constants.js` y lógica pura en `utils.js`

Esta regla aplica tanto a componentes públicos (`screens/components/<Nombre>/`) como a sub-componentes internos (`screens/components/<Nombre>/components/<SubNombre>/`):

- **`constants.js`**: todo valor fijo que no es una prop (tamaños/radios por defecto, grosores, pasos, enums/modos, alias, patrones regex, listas de opciones o etiquetas por defecto) se define en un `constants.js` dentro de la propia carpeta del componente o sub-componente con `export const` en `MAYÚSCULAS`, y el `index.jsx` lo importa (`import { DEFAULT_THICKNESS } from './constants'`). **No declarar colores hex en `constants.js`:** los colores base se importan siempre desde `common/theme/colors.js` (agregando ahí el token en `LIGHT_COLORS`/`DARK_COLORS` si falta). No dejar literales sueltos dentro del `index.jsx` ni mezclarlos en el `constants.js` del padre.
- **`utils.js`**: toda lógica pura que no depende de hooks/JSX (normalización de esquemas/datos, sanitización de colores/URLs, cálculos de selección/layout, formateo, resolución de variables CSS o paletas por estado) vive en un `utils.js` dentro de la misma carpeta del componente o sub-componente, manteniendo `index.jsx` enfocado en estado y render.
- **Ejemplos de referencia:** `screens/components/Slider/constants.js` (`DEFAULT_ACCENT`, `DEFAULT_THICKNESS`), `screens/components/CalendarPicker/components/CalendarTopOptions/` (`constants.js` + `utils.js` + `index.jsx`), además de `CalendarPicker`, `ColorPicker`, `CountdownBar`, `DesplegablePanel`, `HoursPicker`, `NotificationsPanel`, `Sidebar` y `Swich`.

## Convención: configuración declarativa de UI por JSON (`common/ui-config/`) — regla obligatoria de ahora en adelante

A partir de ahora, **todo componente nuevo y todo componente existente que se modifique debe aceptar configuración declarativa de UI por JSON** (`uiConfig` / `config`, y soporte de `x-ui`/`ui` cuando el componente también acepte un JSON Schema) para poder ajustarlo vía API/DB sin tocar código:

- Reutilizar siempre `common/ui-config` (`extractUiConfigEnvelope`, `sanitizeUiColor`, `sanitizeUiUrl`, `sanitizeColorMap`, `UiIcon`, `UiBadgeList`, `UiActionList`, `UiBlockList`) en lugar de duplicar parsers o sanitizadores en cada componente.
- Permitir configurar por JSON: textos/títulos/etiquetas, íconos por nombre string, badges, acciones de header/footer, bloques opcionales, tema (`light`/`dark`), colores sanitizados (`colors` o props planas) y comportamiento (ej. `draggable`, `resizable`, `backdrop`, atajos).
- Prioridad de resolución: las props explícitas de React tienen prioridad sobre el JSON (`prop ?? uiConfigValue ?? default`), para que ambos enfoques coexistan sin romper compatibilidad.
- `SchemaForm` se mantiene aparte para formularios rjsf; los componentes previos que no se estén tocando no se refactorizan masivamente.

## Convención: Playground sincronizado reutilizando stories (sin duplicar código)

Cuando un componente presente en `playground/` (o un componente/variante nueva relevante para mostrar en el `AppShell` del Playground) recibe cambios de diseño, nuevas variantes o props configurables, debe exponerse también en `playground/demos.jsx` mostrando todas esas props y diseños **sin duplicar código**:

- **Reutilizar las stories reales del componente:** importar los exports CSF3 desde `screens/components/<Nombre>/index.stories.jsx` dentro de `playground/demos.jsx` y montarlos con `createStoryDemo` o `createStoriesShowcase` (`playground/storyAdapter.jsx`), que permite alternar entre las distintas stories del componente con `SegmentedControl`.
- Alternativamente, para demos interactivos complejos que necesiten layout propio, extraer el demo a `screens/components/<Nombre>/stories/<Demo>.jsx` e importarlo tanto en `index.stories.jsx` como en `playground/demos.jsx` (como ya hacen `Container` y `DrawPanel`).
- **Nunca** re-exportar stories importadas desde `playground/Playground.stories.jsx` (para no duplicar entradas en el índice de Storybook); los imports de stories viven únicamente en `playground/demos.jsx`.

## Convención: stories con datos 100% ficticios (prohibido copiar datos de capturas)

**Regla estricta:** nunca copiar nombres reales, correos, remitentes, asuntos, marcas, números de expediente/factura, montos ni textos literales que aparezcan en capturas de pantalla o referencias visuales enviadas por el usuario dentro de `.stories.jsx`, fixtures o documentación. Todos los datos de ejemplo deben inventarse desde cero (entidades, personas, textos y números ficticios), replicando únicamente el diseño, la estructura y la densidad visual de la referencia.

## Convención: usar siempre el componente `Text` (regla estricta)

Todo texto visible dentro de componentes de `screens/components/` (títulos, subtítulos, etiquetas, párrafos, contadores, estados vacíos y textos que requieran puntos suspensivos `...`) debe renderizarse usando el componente **`Text`** (`screens/components/Text/index`), nunca con `<span>`, `<p>` o `<div>` sueltos reimplementando estilos de texto o `text-overflow: ellipsis` a mano:

- Para truncamiento en una línea con `...` usar `truncate`; para truncamiento multilínea usar `maxLines={N}`; para evitar saltos de línea sin cortar usar `noWrap`; para revelar el texto completo al hacer hover cuando se trunca usar `tooltip` (renderiza `ModalTooltip` sin wrapper extra).
- Cuando el texto viva dentro de un contenedor que ya define su propia tipografía y color (ej. `Chip`, `Button`, badges), usar `variant="inherit"` para heredar fuente, tamaño, peso y color del padre manteniendo el soporte nativo de `truncate`/`noWrap`/`tooltip`.
- **Excepciones únicamente técnicas:** solo se omitirá `Text` donde técnicamente no sea posible usarlo (inputs nativos, `<textarea>`, `contentEditable`, nodos `<text>` de SVG o props de terceros que exijan `string` plano).

## Tipografía y theme

La fuente global es **Plus Jakarta Sans** (Google Fonts), no Roboto (default de MUI) ni el serif por default del navegador. Esto requiere DOS piezas trabajando juntas:
- `common/styles/typography.css` → importa la fuente y define `body { font-family: var(--font-sans) }` (arregla elementos HTML planos, ej. un `<h3>` sin clase).
- `common/theme/muiTheme.js` → `ThemeProvider` de MUI con `typography.fontFamily: 'var(--font-sans)'` (arregla componentes MUI, que si no, ignoran el `body` y usan su propio theme default).

Si se agrega un componente nuevo con texto visible, verificar que se vea con la fuente correcta en Storybook (`.storybook/preview.jsx` ya envuelve todas las stories en ambos).

## Comandos

```bash
pnpm storybook          # levanta Storybook en http://localhost:6006
pnpm build-storybook    # build estático de Storybook
pnpm build              # check-case + compila a dist/ + verify-dist — correr antes de confiar en un release
pnpm check-case         # solo el audit de mayúsculas/minúsculas en imports (rápido, sin compilar)
pnpm check-scroll       # audita scroll nativo (ver "Convención: scroll siempre con el ScrollBar")
pnpm check-security     # auditor estático de seguridad (ver skill component-security-audit); --strict falla con hallazgos high
```

**No hay linter ni tests unitarios configurados.** El script `pnpm test` es un placeholder que falla a propósito, `vitest.config.js` existe pero `vitest` no está en `devDependencies`, y no hay ESLint. No inventar esos comandos ni darlos por ejecutados. La verificación real del repo son los comandos de arriba más la revisión visual en Storybook (`pnpm storybook`) y, para seguridad, el agente `component-security-reviewer`.

## Definición de "terminado" (verificación obligatoria)

**Una tarea no se da por terminada sin haber ejecutado la verificación y confirmado que pasa sin errores.** Hay que correr los comandos, leer su salida y reportarla fielmente; si algo falla o no se pudo correr, se dice, no se omite.

Según lo que se tocó, el mínimo es:
- **Cualquier cambio en código bajo `screens/`, `common/`, `features/`, `hooks/` o `index.js`:** `pnpm build` (incluye `check-case`, compilación y `verify-dist`). `pnpm build-storybook` si se tocaron stories o la config de Storybook.
- **Componente con scroll, listas, menús o diálogos:** además `pnpm check-scroll <ruta>` sin hallazgos nuevos.
- **Componente que renderiza contenido externo o del usuario, enlaces, iframes, requests o storage:** además `pnpm check-security <ruta>` sin hallazgos nuevos (o el agente `component-security-reviewer`).
- **Componente visual nuevo o con cambios visuales:** verlo en Storybook (skill `browser-automation` si hace falta) antes de cerrar.
- **Cambio de props o comportamiento visible:** `AnteriorityUI.md`, `CHANGELOG.md` y la story actualizados en el mismo cambio (ver reglas más abajo).

## Flujo de trabajo con slash commands (`.claude/commands/`)

Flujo por fases: planificar, implementar, corregir y revisar. Cada comando está en `.claude/commands/<nombre>.md`:
- `/plan <tarea>`: explora y propone un plan por pasos; **se detiene a pedir confirmación antes de tocar código**.
- `/implement [plan]`: ejecuta el plan aprobado de forma incremental, verificando al terminar cada bloque.
- `/fix [error]`: diagnostica y corrige en bucle hasta que `pnpm build` (y los chequeos que apliquen) pasen en verde.
- `/review`: revisa `git diff`/`git status` contra estas convenciones antes de commitear.

Los comandos no reemplazan las reglas de este archivo: las aplican. Los commits y ramas siguen la convención `UI-<n>` y nunca se crean PRs (el usuario los abre).

## Barrel (`index.js`) — indexación de componentes

`index.js` en la raíz re-exporta cada componente por nombre (`export { default as Button } from './screens/components/Button/index.js'`, etc.) para que un consumidor pueda hacer `import { Button, Sidebar } from 'anteriority-ui'` sin conocer el subpath de cada uno. Es un archivo **mantenido a mano**, no generado — al agregar un componente nuevo en `screens/components/`, agregarlo también acá. Reglas:
- Alias siempre = nombre de la carpeta (no el nombre interno de la variable/función, que a veces difiere — ej. `Sidebar/index.jsx` exporta internamente `ProSidebar`, pero el barrel lo expone como `Sidebar`).
- Solo se re-exporta el `default` de cada componente, nunca `export *` — varios componentes tienen sus propios `VARIANTS`/`SIZES`/`COLORS` locales (ver [Convención: props de color](#convención-props-de-color) y el patrón `variant`/`type`) que colisionarían entre sí como named exports al tope del barrel. Quien necesite esos named exports sigue importando el subpath directo del componente.
- `screens/components/Avatar/` (el stub vacío) queda **fuera** del barrel a propósito — ver [Componentes sin implementar](#componentes-sin-implementar). El avatar real (`Profile/Avatar`) está en el barrel como `ProfileAvatar`.
- `FormControls` no tiene default export (exporta `FormCard`, `FormInput`, `FormTextArea` con nombre propio) — se re-exportan tal cual, sin alias de carpeta.

## Build y publicación (versionado real, npm público)

El paquete se publica en el registro público de npm como `anteriority-ui`, no vía `git+https://...` apuntando a `main` (ese instalaba el HEAD del branch sin versión ni changelog — ver [.github/workflows/publish.yml](.github/workflows/publish.yml)). Se eligió npm público en vez de GitHub Packages a propósito: GitHub Packages exige autenticación hasta para instalar (incluso en repos públicos), y la prioridad acá era que instalar fuera tan simple como `pnpm add mui` — sin `.npmrc` ni token del lado del consumidor. El costo es que el código queda visible públicamente en npm (el repo de GitHub puede seguir siendo privado).

- `scripts/build.mjs` transpila JSX → JS con esbuild (`jsx: 'automatic'`) y copia CSS Modules/otros assets, preservando la misma estructura de carpetas que el código fuente para que los subpath imports documentados en README.md sigan resolviendo igual. También genera `dist/package.json` (subset de campos del `package.json` raíz — ver el script para la lista exacta) porque `publishConfig.directory: "dist"` en el `package.json` raíz le dice a `pnpm publish` que empaquete desde ahí, no desde la raíz del repo.
- **Todos los imports relativos internos deben ser sin extensión** (`from '../Loading/index'`, no `'../Loading/index.jsx'`). Un import con extensión `.jsx` explícita funciona en el código fuente (Vite/Storybook resuelve contra el archivo `.jsx` real), pero rompe en `dist/` una vez compilado, porque esbuild transpila `.jsx` → `.js` sin reescribir el string del import — queda apuntando a un archivo que ya no existe. `scripts/verify-dist.mjs` (bundlea `dist/index.js` completo con esbuild, con los peer deps como `external`) es lo único que detecta esto; `pnpm build-storybook` NO alcanza porque corre contra el código fuente, no contra el paquete compilado.
- `scripts/check-case.mjs` audita que cada import relativo matchee el nombre real en disco con mayúsculas/minúsculas exactas (había 22 componentes con entry file `Index.jsx` en vez de `index.jsx` — rompía deploys en Linux por ser case-sensitive, invisible en Windows/Mac). Corre como parte de `pnpm build` y en CI ([.github/workflows/ci.yml](.github/workflows/ci.yml)).
- **Gotcha real ya vivido:** un rename de archivo solo-de-casing (`Index.jsx` → `index.jsx`) en Windows puede quedar sin aplicar físicamente en disco después de un `git checkout`/merge, aunque el índice de git ya diga `index.jsx` — NTFS es case-insensitive y git a veces no reescribe el archivo físico si solo cambia el casing. Si `pnpm check-case` falla después de un pull que "debería" traer un fix de casing ya mergeado, sospechar de esto antes de asumir que el fix nunca se aplicó.
- El workflow de publish se dispara con push de un tag `vX.Y.Z` y valida que coincida con la versión de `package.json` antes de publicar — ver la sección "Versionado y releases" en README.md para el flujo (`pnpm version patch/minor/major` + `git push --tags`).
- Si se agrega un componente/carpeta nueva bajo `screens/`, `common/`, `features/` o `hooks/`, no hace falta tocar nada del build — `scripts/build.mjs` recorre esos cuatro directorios dinámicamente. Sí hay que agregarlo a mano al barrel `index.js` (ver arriba).
- `react`, `react-dom`, `@mui/material`, `@emotion/*` ya son `peerDependencies` (no van empaquetados) — eso ya estaba bien resuelto antes de este cambio; lo que faltaba era el build + versionado, no las peer deps.

## Ramas y commits: prefijo de tarea `UI-<n>`

- **Rama nueva:** `<tipo>/UI-<n>-<slug>`, con el slug en minúsculas, ej. `feat/UI-1-consumer-skill`. Tipos permitidos: `feat`, `fix`, `add`, `revert`, `chore`, `docs`, `refactor`, `test`, `style`, `perf`, `build`, `ci` (los mismos que usan las ramas existentes, `feat/...` y `fix/...`). Se crea desde `main` salvo que se indique otra base. El `<n>` es el número de tarea que indica el usuario; no inventarlo.
- **Commit:** el asunto empieza con `UI-<n>: ` seguido del asunto en inglés, ej. `UI-1: Add consumer skill`. El cuerpo, si lo hay, también en inglés.
- **Sin firma de Claude:** los commits no llevan `Co-Authored-By: Claude`, `Generated with Claude Code` ni autor/committer Claude/Anthropic. `.claude/hooks/block-claude-signature.mjs` bloquea el `git commit` que la traiga (mensaje, `--author`, `GIT_AUTHOR_*`) y, como red de seguridad, el `git push` si algún commit local sin subir ya la tiene. Si pasa, rehacer el commit local sin ella (`git reset --soft HEAD~1` y commitear de nuevo).
- **Enforcement:** `.claude/hooks/require-task-prefix.mjs` (PreToolUse sobre Bash) bloquea: rama nueva sin prefijo, asunto de commit sin prefijo, y commit desde una rama sin prefijo (`main` excluido). Corre junto a `block-spanish-git.mjs`, que exige inglés.
- Para que el hook pueda leer el asunto, usar `-m "UI-<n>: ..."` o un heredoc con el asunto en la primera línea. `-F archivo` se bloquea. `git commit --amend` sin `-m` se permite.
- **Numeración automática:** el `<n>` de una tarea nueva es el número más alto ya usado en las ramas (locales y remotas) y en los commits con prefijo `UI-<n>`, más 1. Si el último es `UI-2`, la siguiente es `UI-3`. Antes de crear la rama, revisar `git branch -a` y `git log --all` para calcularlo; no hace falta preguntarlo al usuario salvo que la rama o el commit estén ambiguos.
- Las ramas anteriores a esta regla (`feat/...`, `fix/...`) no se renombran.
- Los hooks y `.claude/settings.json` están versionados (excepciones en `.gitignore`). `.claude/settings.local.json` sigue ignorado porque es local.

## Skill para consumidores (`skill/anteriority-ui/`)

Hay DOS carpetas de skills del repo, no confundirlas:
- `.claude/skills/` → skills **internas** de este repo, para trabajar en la librería (`design-color-props`, `expose-child-props`, `extract-shared-components`). No se publican.
- `skill/anteriority-ui/SKILL.md` → skill **para los consumidores**: le enseña a Claude Code, Codex u otro agente del proyecto que instala la librería a usar sus componentes. Se publica dentro del paquete.

**Cómo llega al consumidor:**
- `scripts/build.mjs` copia `skill/` a `dist/skill/` y `bin/` a `dist/bin/`, y agrega el campo `bin` al `dist/package.json`.
- `bin/install-skill.mjs` (comando `anteriority-ui-install-skill`) copia `dist/skill/anteriority-ui/` a `.claude/skills/anteriority-ui/` y `.agents/skills/anteriority-ui/` del proyecto consumidor. Así se mantienen disponibles para Claude Code y Codex sin depender de leerlas desde `node_modules`.
- El README y [AnteriorityUI.md](AnteriorityUI.md#skill-para-la-ia-del-proyecto-consumidor) documentan el comando. Si cambia el nombre del comando, la ruta de la skill o el destino, actualizar los tres (README, AnteriorityUI.md y `bin/install-skill.mjs`).

**Qué mantener sincronizado en `SKILL.md`:**
- **Componente nuevo** → agregarlo al índice de la sección 4 (en el grupo que corresponda) y verificar que su nombre esté en el barrel `index.js`.
- **Componente renombrado o eliminado** → quitarlo o renombrarlo en el índice y en cualquier ejemplo de la skill. Buscar el nombre viejo con `grep -n` en `skill/` antes de cerrar el cambio.
- **Cambio de setup** (CSS base, `ThemeProvider`, `configureApiClient`, dependencias opcionales por componente) → actualizar las secciones 1 y 5 de la skill y la sección de setup del README.
- **Cambio de reglas de color o de convenciones** que la IA del consumidor debe respetar → actualizar la sección 6 (o 7) de la skill.
- **Cambio de props de un componente** → NO tocar la skill. Solo `AnteriorityUI.md`, que es la fuente de verdad que la skill le indica a la IA que lea.
- La skill nunca debe duplicar tablas de props: si se copian props ahí, quedan desactualizadas en la siguiente versión.

**Cómo verificar un cambio en la skill:**
1. `pnpm build` → confirmar que `dist/skill/anteriority-ui/SKILL.md` y `dist/bin/install-skill.mjs` existen y que `dist/package.json` tiene `bin`.
2. Probar el comando contra una carpeta temporal: `node dist/bin/install-skill.mjs <carpeta-temporal>` y verificar `<carpeta-temporal>/.claude/skills/anteriority-ui/SKILL.md` y `<carpeta-temporal>/.agents/skills/anteriority-ui/SKILL.md`.
3. Si el frontmatter de `SKILL.md` cambia, revisar que `name` siga siendo `anteriority-ui` (es el nombre de la carpeta destino) y que `description` siga describiendo cuándo activarla.

**Por qué `skill/` y no `.claude/skills/`:** `.gitignore` ignora `.claude/*` y solo re-incluye las configuraciones internas versionadas. Ubicar la skill del consumidor en `skill/` la mantiene separada de las internas y permite que el build la publique para instalarla en ambos agentes.

## ⚠️ Gotcha de pnpm workspace

`C:\Users\Usuario` (la carpeta home del usuario) es raíz de OTRO proyecto suyo no relacionado (`proyecto-hp-backend`, con su propio `package.json`/`pnpm-workspace.yaml`/`.git`). Como está dos niveles arriba de este repo, pnpm puede tratarlo como raíz del workspace y mezclar instalaciones ahí en vez de aislarlas acá. Por eso este repo tiene su propio `pnpm-workspace.yaml` (con `packages: []`) — **no lo borres** — sirve para que pnpm pare la búsqueda hacia arriba y trate `AnteriorityUI` como su propia raíz. Si algo similar vuelve a romperse (paquetes no encontrados en runtime pese a estar en `package.json`), sospechar primero de esto antes de reinstalar todo.

## Storybook

Cada componente en `screens/components/` tiene un `.stories.jsx` (formato CSF3) al lado de su implementación.

**Componentes con muchas variantes:** cuando un componente cubre varios tipos o casos bien distintos (ej. `MediaViewer`: imagen, video, audio, PDF, planillas…), no se deja un único `index.stories.jsx` de decenas de stories mezcladas. Se parte en un archivo por tipo dentro de la misma carpeta (`Image.stories.jsx`, `Pdf.stories.jsx`, …), cada uno con `title: 'Components/<Componente>/<Grupo>'`, así la barra lateral los muestra como subgrupos. Los helpers que usa un solo grupo (ej. `buildSampleSheetUrl` de las planillas) viven en el archivo de ese grupo. Ver `screens/components/MediaViewer/`. Al agregar un componente nuevo, agregarle también su story con variantes reales (no placeholders) — son la referencia que se usa para escribir/actualizar la sección correspondiente en AnteriorityUI.md.

**Playground (`playground/`):** story `Playground/AppShell` que renderiza cualquier componente dentro del `AppShell` real (sidebar + topbar) para verlo en contexto. Vive fuera de `screens/` porque no es un componente de la librería (no se compila ni se publica). Para ver otro componente, agregar una entrada a `DEMOS` en `playground/demos.jsx`. Requiere reiniciar Storybook si se cambia `.storybook/main.js`.

**Regla de stories con JSON Schema (`.storybook/components/JsonSchemaPreview/`):** siempre que un componente soporte JSON Schema (`schema`, `topOptions`, etc.), sus stories deben incluir el botón de ejemplo usando el helper interno `.storybook/components/JsonSchemaPreview/index` (fuera de `screens/`, no compilado ni consumible desde la librería) para inspeccionar y copiar el `schema` (y opcionalmente `uiSchema` / `data`) con diseño uniforme sin duplicar bloques de código en cada story.

## Regla: documentar cada modificación de componente

Toda vez que se agregue, cambie o elimine una prop (o cualquier comportamiento visible) de un componente en `screens/components/`, hay que actualizar en el mismo cambio la sección correspondiente en [AnteriorityUI.md](AnteriorityUI.md) (tabla de props, ejemplos de uso, notas) — no dejarlo para después. Si la sección del componente todavía no existe, crearla siguiendo el formato de las demás (Import / Uso básico / Props / Ejemplos / Notas). Si el cambio agrega o modifica variantes visuales relevantes, reflejarlo también en el `.stories.jsx` del componente (ver [Storybook](#storybook)).

## Regla: anotar en el CHANGELOG

Todo cambio visible para quien consume la librería (componente o prop nueva, cambio de comportamiento, fix, obsolescencia) se anota en la sección **Sin publicar** de [CHANGELOG.md](CHANGELOG.md), en el mismo cambio, bajo Agregado / Cambiado / Corregido / Obsoleto / Eliminado. Una línea por cambio, en español, escrita desde el punto de vista del consumidor (qué puede hacer ahora, qué se comporta distinto). Al publicar una versión (`pnpm version ...`), esa sección pasa a llevar el número y la fecha.

## Dos componentes de avatar distintos

Hay dos implementaciones de avatar en el repo, ambas reales y en el barrel — no confundirlas:
- `screens/components/Avatar/` → avatar nativo standalone (sin MUI), con generación de color/inicial automática a partir de `name`. Expuesto en el barrel como `Avatar`. Lo consume `AvatarChip`.
- `screens/components/Profile/Avatar/` → el avatar usado dentro de `Sidebar`/`TopBar` para el menú de usuario. Expuesto en el barrel como `ProfileAvatar`.
