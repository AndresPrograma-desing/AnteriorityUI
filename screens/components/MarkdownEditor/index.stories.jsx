import { useState } from 'react';
import { MarkdownEditor } from './index';
import CopyText from '../CopyText/index';
import Barnner from '../Barnner/index';

export default {
  title: 'Components/MarkdownEditor',
  component: MarkdownEditor,
};

const EditorWithState = (args) => {
  const [value, setValue] = useState(args.value ?? '');
  return (
    <MarkdownEditor
      {...args}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      
    />
  );
};

export const Default = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value: '# Hello world\n\nStart writing **markdown** here.',
    placeholder: 'Write your markdown here...',
    defaultHeight: 320,
  },
};

export const Empty = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value: '',
    placeholder: 'Type something...',
    defaultHeight: 260,
  },
};

export const WithCodeBlock = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value:
      '# Título del snippet\n\nHaz click en el ícono de copiar del título o del bloque para copiarlos rápido.\n\n```js\nfunction fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nconsole.log(fibonacci(10));\n```',
    placeholder: 'Write your markdown here...',
    defaultHeight: 380,
  },
};

export const WithImageAndColor = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value:
      '# Demo de imagen y color\n\nUsa el ícono de imagen de la toolbar para insertar `![alt](url)`, y el ícono de paleta para abrir el selector de color y envolver el texto seleccionado en `{color:X}texto{/color}`.\n\n{color:#ef4444}Este texto ya está en rojo{/color} como ejemplo.\n\n![Imagen de ejemplo](https://via.placeholder.com/300x100.png?text=Ejemplo)',
    placeholder: 'Write your markdown here...',
    defaultHeight: 420,
  },
  parameters: {
    docs: {
      description: {
        story: 'Demuestra los botones de imagen (icono de imagen) y color (icono de paleta, abre un ColorPicker con botón "Aplicar") agregados a la toolbar.',
      },
    },
  },
};

export const WithCopyableText = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value:
      'Usa el ícono de clip (copiar) de la toolbar para envolver el texto seleccionado en `{copy}texto{/copy}` — en la vista previa aparece con un botón de copiar al lado, sin afectar el copy de títulos o bloques de código.\n\nEjemplo ya escrito: el correo {copy}soporte@ejemplo.com{/copy} es copiable.',
    placeholder: 'Write your markdown here...',
    defaultHeight: 380,
  },
};

export const CustomLabels = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value: '## Título\n\nContenido de ejemplo con **negrita**.',
    placeholder: 'Escribe aquí...',
    defaultHeight: 320,
    labels: {
      editorTab: 'Editar',
      splitTab: 'Dividido',
      previewTab: 'Vista previa',
    },
  },
};

export const WithCustomScrollbar = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    value: Array.from({ length: 30 }, (_, i) => `Línea ${i + 1} de contenido de ejemplo.`).join('\n\n'),
    placeholder: 'Write your markdown here...',
    defaultHeight: 220,
    scrollbarColor: '#38bdf8',
  },
};

// Vista dividida con divisor horizontal `Resizable` arrastrable (doble click restablece 50/50).
export const SplitResizable = {
  render: (args) => <EditorWithState {...args} />,
  args: {
    defaultViewMode: 'split',
    defaultHeight: 380,
    defaultSplitRatio: 0.5,
    value:
      '## Vista dividida redimensionable\n\nArrastrá el divisor central para agrandar el **editor** o la **vista previa** (doble click para volver a 50/50).\n\n| Columna 1 | Columna 2 | Columna 3 |\n| --- | --- | --- |\n| Dato 1 | {color:#38bdf8}Destacado{/color} | {copy}ORD-2026{/copy} |\n| Dato 2 | Normal | Listo |',
    placeholder: 'Escribí tu markdown acá...',
  },
};

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABICAIAAACyfKYoAAACIUlEQVR42u3c2VLTYBiAYc6ELjRdIC2lC5Qj70sUV0QUVxREEVdEEBVXFBH37cQL8BJKk7ZJm7RN2l6B4zgDk5yqTBmBqe37zXsFz+Qg+f7J37LG7Mi0QAB0g0L37an29Vsl9lYT+6qJgUpioNK7v9J7wO5gueeQ3eFyz5FyfLAcHzTjR834kBkbMmPHzNiwER02oseN6AkjOmJERkqRk6XIKavu06XuM0Wrs8XwuWJ4tBgeLYTPF7ou2I0Vusb10LgeuqiHJvTghB68pAcva8FJTZzUxCuaOKWJU/nOq/nOa3bX8x03ch037W7lAtO5wLQauK0GZlT/jOq/o/pnFf+c4ptTfHcV37zinVe897Le+1bCg6ywkBUWMsLDjOdRxvPY7km6/ands3T7Ytq9KLufy+4XsntJdi3JrpeSa1lyLkvOV5JzRXKupByvU443Kcdbq7Z3qbb3q1YfVls/2n1Ktn5O7vpi9zUJNNBAAw000EADDTTQQAMNNNCbgfaIu2mDgAYaaKCBBhpooP8l4dsY0Nvr+3tAbztxLdxAb6XyBtY7BP3j5686DOh6hK5R+W/WQAMNdBNCb0r5j9ZA80QD3Zzv0UDzwQI00Ow62N4B/V/so2e/rzVYdXrCAjTQQAMNNNBND01AAw000EADDTTQQAMNNNBAAw000EADDXTDQ/PTPbcbAA000EADDTTQQAMNNNBAA7110Ax3/APN1Dzrkq9EbIZqSrMAAAAASUVORK5CYII=';

// Prueba completa de copiado y pegado inteligente (CU01 + CU02):
// - Botón independiente `CopyText mode="button" smartMarkdown` (o `Ctrl+C` dentro del editor fuente)
// - Pegado híbrido (`Ctrl+V`) en el editor destino preservando Markdown e imágenes sin enlaces rotos.
export const SmartCopyWithImages = {
  render: () => {
    const [images, setImages] = useState({ demo1: SAMPLE_PNG_DATA_URL });
    const [sourceValue, setSourceValue] = useState(
      '## Nota con imagen\n\nTexto con **negrita** e imagen embebida lista para copiar en formato híbrido (`text/plain` + `text/html` + `image/png`):\n\n[imagen:demo1]\n\nPodés usar el botón superior o seleccionar todo y presionar **Ctrl+C**, y luego pegar abajo con **Ctrl+V**.'
    );
    const [targetValue, setTargetValue] = useState('');
    const [targetImages, setTargetImages] = useState({});
    const [lastResult, setLastResult] = useState(null);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <CopyText
            mode="button"
            smartMarkdown
            text={sourceValue}
            images={images}
            label="Copiar Markdown + imágenes"
            copiedLabel="¡Copiado!"
            onCopy={setLastResult}
          />
          <CopyText
            mode="button"
            iconOnly
            smartMarkdown
            text={sourceValue}
            images={images}
            tooltip="Copiar Markdown con imágenes"
            onCopy={setLastResult}
          />
          {lastResult && (
            <Barnner type={lastResult.ok ? 'success' : 'warning'}>
              Modo: {lastResult.mode} · Imágenes copiadas: {lastResult.copiedImages} · Omitidas: {lastResult.skippedImages}
            </Barnner>
          )}
        </div>

        <MarkdownEditor
          value={sourceValue}
          onChange={(e) => setSourceValue(e.target.value)}
          images={images}
          onImagesChange={setImages}
          defaultViewMode="split"
          defaultHeight={280}
        />

        <div style={{ fontSize: 13, color: '#64748b' }}>
          Editor destino (pegá aquí con <strong>Ctrl+V</strong> para verificar el pegado híbrido):
        </div>
        <MarkdownEditor
          value={targetValue}
          onChange={(e) => setTargetValue(e.target.value)}
          images={targetImages}
          onImagesChange={setTargetImages}
          defaultViewMode="split"
          defaultHeight={240}
          placeholder="Pegá aquí el contenido copiado con Ctrl+V…"
        />
      </div>
    );
  },
};
