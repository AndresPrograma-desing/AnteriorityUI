import { useState } from 'react';
import { MarkdownContent } from './index';
import CopyText from '../CopyText/index';
import Barnner from '../Barnner/index';

export default {
  title: 'Components/MarkdownContent',
  component: MarkdownContent,
};

export const Default = {
  args: {
    children: '# Heading\n\nThis is a **bold** paragraph with some *italic* text and a [link](https://example.com).',
  },
};

export const WithList = {
  args: {
    children: '## Features\n\n- First item\n- Second item\n- Third item\n\n1. Ordered one\n2. Ordered two',
  },
};

export const WithTable = {
  args: {
    children: '| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Data 1 | Data 2 | Data 3 |\n| Data 4 | Data 5 | Data 6 |',
  },
};

export const WithCodeBlock = {
  args: {
    children: '```js\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n```',
  },
};

export const WithCopyableTitleAndCode = {
  args: {
    children:
      '# Guía rápida\n\nPasa el mouse sobre el título para ver el botón de copiar, y sobre el bloque de código para copiarlo completo.\n\n```js\nfunction fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nconsole.log(fibonacci(10));\n```',
  },
};

export const WithImage = {
  args: {
    children:
      '# Captura de pantalla\n\n![Logo de ejemplo](https://via.placeholder.com/320x120.png?text=Imagen+de+ejemplo)\n\nLas imágenes usan la sintaxis estándar de markdown: `![alt](url)`.',
  },
};

export const WithColoredText = {
  args: {
    children:
      'Este párrafo tiene {color:#ef4444}texto en rojo{/color}, {color:#16a34a}texto en verde{/color} y {color:#2563eb}texto en azul{/color} usando la sintaxis `{color:X}texto{/color}`.\n\nTambién funciona dentro de **negrita con {color:#d97706}color adentro{/color}**.',
  },
};

export const WithCopyableText = {
  args: {
    children:
      'Pasa el mouse sobre el texto para ver el botón de copiar.\n\nEl correo de soporte es {copy}soporte@ejemplo.com{/copy} y la IP del servidor es {copy}192.168.1.1{/copy}.\n\nEsto no afecta a los demás copiables: el título y el bloque de código de abajo siguen funcionando igual.\n\n# Título copiable\n\n```js\nconst apiKey = "abc123";\n```',
  },
};

export const WithCopyableBlock = {
  args: {
    children:
      '{copy}# Colocar un Storage al Paginador\n\n## Objetivo\n\nEvitar que al entrar a un detalle y volver, el paginador se reinicie a la página 1.\n\n### Guardar la página\n\n```javascript\nconst handlePageChange = (newPage) => {\n  setPage(newPage);\n  localStorage.setItem(\'currentPage\', newPage);\n};\n```\n\n### Leer la página al iniciar\n\n```javascript\nconst [page, setPage] = useState(() => {\n  const saved = localStorage.getItem(\'currentPage\');\n  return saved ? Number(saved) : 1;\n});\n```\n{/copy}\n\nEste texto queda afuera del bloque copiable.',
  },
};

export const WithBarePastedImageUrl = {
  args: {
    children:
      '# Imagen pegada directa\n\nSi pegás una URL sola en su propia línea (sin escribir `![alt](url)`), se muestra como imagen automáticamente — útil para URLs de Google Images u otros servicios que no terminan en `.png`/`.jpg`.\n\nhttps://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTFvLKiCCYeL-dqH4i8rEAHVcLw9aMIxp3qFmMk-CMDjg&s=10',
  },
};

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABICAIAAACyfKYoAAACIUlEQVR42u3c2VLTYBiAYc6ELjRdIC2lC5Qj70sUV0QUVxREEVdEEBVXFBH37cQL8BJKk7ZJm7RN2l6B4zgDk5yqTBmBqe37zXsFz+Qg+f7J37LG7Mi0QAB0g0L37an29Vsl9lYT+6qJgUpioNK7v9J7wO5gueeQ3eFyz5FyfLAcHzTjR834kBkbMmPHzNiwER02oseN6AkjOmJERkqRk6XIKavu06XuM0Wrs8XwuWJ4tBgeLYTPF7ou2I0Vusb10LgeuqiHJvTghB68pAcva8FJTZzUxCuaOKWJU/nOq/nOa3bX8x03ch037W7lAtO5wLQauK0GZlT/jOq/o/pnFf+c4ptTfHcV37zinVe897Le+1bCg6ywkBUWMsLDjOdRxvPY7km6/ands3T7Ytq9KLufy+4XsntJdi3JrpeSa1lyLkvOV5JzRXKupByvU443Kcdbq7Z3qbb3q1YfVls/2n1Ktn5O7vpi9zUJNNBAAw000EADDTTQQAMNNNCbgfaIu2mDgAYaaKCBBhpooP8l4dsY0Nvr+3tAbztxLdxAb6XyBtY7BP3j5686DOh6hK5R+W/WQAMNdBNCb0r5j9ZA80QD3Zzv0UDzwQI00Ow62N4B/V/so2e/rzVYdXrCAjTQQAMNNNBND01AAw000EADDTTQQAMNNNBAAw000EADDXTDQ/PTPbcbAA000EADDTTQQAMNNNBAA7110Ax3/APN1Dzrkq9EbIZqSrMAAAAASUVORK5CYII=';

// Copiado inteligente tanto desde el bloque `{copy}...{/copy}` como desde un botón aparte `CopyText`.
export const SmartCopyBlockAndButton = {
  render: () => {
    const markdown = `### Guía con captura\n\nContenido **enriquecido** junto con una imagen embebida:\n\n![Captura de prueba](${SAMPLE_PNG_DATA_URL} "w=160")`;
    const [lastResult, setLastResult] = useState(null);

    return (
      <div style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <CopyText
            mode="button"
            smartMarkdown
            text={markdown}
            label="Copiar desde botón aparte"
            copiedLabel="¡Copiado!"
            onCopy={setLastResult}
          />
          {lastResult && (
            <Barnner type={lastResult.ok ? 'success' : 'warning'}>
              Modo: {lastResult.mode} · Imágenes copiadas: {lastResult.copiedImages} · Omitidas: {lastResult.skippedImages}
            </Barnner>
          )}
        </div>

        <MarkdownContent>{`{copy}${markdown}{/copy}`}</MarkdownContent>
      </div>
    );
  },
};
