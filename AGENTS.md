# AGENTS.md

Guía compartida para agentes de código que trabajen en `anteriority-ui`.

`CLAUDE.md` sigue siendo válido para Claude Code y conserva las reglas
específicas de ese entorno. Este archivo es la entrada equivalente para Codex
y otros agentes: no reemplaza `CLAUDE.md`; ambos deben mantenerse compatibles.

## Contexto del proyecto

Es una librería React de componentes reutilizables. La UI pública vive en
`screens/components/`; la lógica compartida en `common/`; la lógica de negocio
aislada en `features/` y `hooks/`. El barrel público es `index.js`.

Antes de crear UI, buscar primero un componente existente en el barrel y leer
la sección correspondiente de `AnteriorityUI.md`. No inventar props: si una
prop no aparece en la documentación ni en el código del componente, tratarla
como inexistente.

## Reglas de implementación

- Preservar cambios existentes y editar solo el alcance solicitado.
- Usar `apply_patch` para editar archivos.
- Mantener componentes visuales reutilizables y configurables por props.
- Separar constantes fijas en `constants.js` (`export const` en `MAYÚSCULAS`) y
  lógica pura en `utils.js` (normalización, sanitización, cálculos, resolución
  de temas/estilos) dentro de la propia carpeta de cada componente y
  subcomponente (`screens/components/<Nombre>/` o `components/<SubNombre>/`),
  manteniendo `index.jsx` enfocado en estado y render.
- Los colores visibles deben seguir la convención `bgColor`, `textColor`,
  `iconColor`, `borderColor`, `accentColor` o un nombre específico del rol.
- **Paletas centralizadas de tema (`common/theme/colors.js`) — regla estricta:**
  a partir de ahora, **no escribir colores/literales hex en el `constants.js` de
  cada componente ni duplicarlos sueltos en `utils.js`/`index.jsx`**. Todo
  componente o modal nuevo o modificado debe tomar sus colores base desde
  `common/theme/colors` (`LIGHT_COLORS`, `DARK_COLORS`, `THEME_MODES`,
  `getThemeColors`). Si se necesita un color nuevo que todavía no existe en
  `common/theme/colors.js`, agregar el token correspondiente ahí (en
  `LIGHT_COLORS` y `DARK_COLORS`) y consumirlo desde ese archivo; los
  componentes ya existentes antes de esta regla que no se estén tocando se
  mantienen como están (no refactorizarlos masivamente).
- **Configuración declarativa de UI por JSON desde DB/API (`common/ui-config/`) — regla obligatoria de ahora en adelante**:
  **todo componente nuevo y todo componente existente que se modifique a partir de
  ahora debe aceptar configuración declarativa de UI por JSON** (`uiConfig` /
  `config` y soporte de bloque `x-ui`/`ui` cuando también acepte JSON Schema)
  para personalizar sin tocar código sus textos/títulos, íconos, badges, botones
  de header/footer, bloques, tema, colores y comportamiento. Reutilizar siempre
  las utilidades y renderers sanitizados de `common/ui-config`
  (`extractUiConfigEnvelope`, `sanitizeUiColor`, `sanitizeUiUrl`, `UiIcon`,
  `UiBadgeList`, `UiActionList`, `UiBlockList`) en lugar de duplicar parsers en
  cada componente; `SchemaForm` se mantiene intacto para formularios rjsf. Los
  componentes que no se estén tocando se mantienen como están (no refactorizarlos
  masivamente).
- Usar `ScrollBar` para scroll visible; no introducir barras nativas sin una
  razón documentada.
- **Regla estricta de texto (`Text`)**: todo texto visible en componentes de UI
  (títulos, etiquetas, párrafos, contadores, estados vacíos y textos truncados
  con `...`) debe renderizarse usando el componente `Text`
  (`screens/components/Text/index`), aprovechando sus props `truncate`,
  `maxLines`, `noWrap`, `tooltip` y `variant="inherit"` (cuando deba heredar
  tipografía y color del padre, ej. dentro de `Chip` o `Button`). Solo se
  permiten tags HTML planos (`<span>`/`<p>`/`<div>`) en excepciones técnicas
  donde `Text` no sea viable (inputs nativos, `<textarea>`, `contentEditable`,
  SVG o librerías externas que exijan string).
- Los imports internos relativos no llevan extensión.
- Si se agrega un componente público, actualizar `index.js`, su story y la
  documentación correspondiente.
- **Stories con datos 100% ficticios — regla estricta (prohibido copiar datos de capturas):**
  **nunca** copiar nombres reales, correos, remitentes, asuntos, marcas,
  números de trámite, facturas, montos ni fechas literales que aparezcan en
  capturas de pantalla o imágenes de referencia del usuario dentro de
  `.stories.jsx`, fixtures o documentación. Los datos de ejemplo siempre deben
  inventarse por completo (ficticios), replicando únicamente la estructura,
  densidad y diseño visual.
- **Playground sincronizado reutilizando stories (sin duplicar código):**
  cada vez que se agreguen o modifiquen variantes, diseños o props relevantes en
  un componente que se muestra en `playground/` (o un componente nuevo destacado
  que convenga sumar al Playground), reflejar esos ejemplos en
  `playground/demos.jsx` **reutilizando directamente las stories reales del
  componente** (`screens/components/<Nombre>/index.stories.jsx`) mediante
  `createStoryDemo` o `createStoriesShowcase` de `playground/storyAdapter.jsx`
  (o extrayendo un demo compartido en `screens/components/<Nombre>/stories/`
  importado por ambos). Nunca duplicar código de ejemplo entre la story y el
  Playground, ni re-exportar stories desde `Playground.stories.jsx`.
- **Stories con JSON Schema (`JsonSchemaPreview`)**: siempre que un componente
  soporte JSON Schema, sus stories deben incluir un botón para ver y copiar el
  JSON de ejemplo usando el helper interno exclusivo de Storybook
  `.storybook/components/JsonSchemaPreview/index` (fuera de `screens/`, no
  compilado ni consumible por usuarios de la librería) para no duplicar diseño.
- Todo cambio visible para consumidores se anota en `CHANGELOG.md` bajo
  "Sin publicar".
- No crear commits, ramas, PRs ni hacer cambios externos salvo que el usuario
  lo pida explícitamente.

## Skills y agentes compartidos

Los playbooks internos viven en `.claude/skills/` para Claude Code. Las entradas
descubribles por Codex están en `.agents/skills/` y enlazan esas mismas
instrucciones. Usar el que corresponda:

- `component-security-audit`: contenido externo, enlaces, HTML/Markdown, URLs,
  iframes, requests, storage o datos sensibles.
- `design-color-props`: componente visual nuevo o cambio de tematización.
- `expose-child-props`: un componente padre compone otros componentes y debe
  exponer sus configuraciones.
- `extract-shared-components`: UI o lógica repetida que conviene extraer.
- `native-scroll-audit`: cambios relacionados con scroll o viewport.

Para una revisión de seguridad completa, seguir el perfil neutral de
`agents/component-security-reviewer.md`. El perfil Claude equivalente en
`.claude/agents/` conserva su integración con Claude Code.

## Verificación obligatoria

No dar una tarea por terminada sin ejecutar las verificaciones aplicables y
reportar su resultado:

- Cambios en código de la librería: `pnpm build`.
- Cambios en stories o configuración de Storybook: `pnpm build-storybook`.
- Cambios con scroll: `pnpm check-scroll <ruta>`.
- Cambios con contenido externo o datos del usuario: `pnpm check-security <ruta>`.
- Cambios visuales: revisar la story en Storybook cuando sea posible.

No usar `pnpm test` como evidencia: es un placeholder que falla a propósito y
no hay suite unitaria configurada.

## Skill para consumidores

`skill/anteriority-ui/SKILL.md` es la guía que se publica junto con la librería
para que cualquier agente de código use correctamente sus componentes. No
duplica las tablas de props: la fuente de verdad es `AnteriorityUI.md` de la
versión instalada.
