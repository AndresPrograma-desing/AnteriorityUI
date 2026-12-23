import React, { useState } from 'react';
import { Paperclip, Smile, Zap, FileText, Sparkles, Plus, Type, AtSign, Clock, Bookmark, Trash2, Copy, Check } from 'lucide-react';
import ChatComposer from './index';
import Button from '../Button/index';
import Barnner from '../Barnner/index';
import useSmartMarkdownCopy from '../../../common/hooks/useSmartMarkdownCopy';

export default {
  title: 'Components/ChatComposer',
  component: ChatComposer,
};

const textoEjemplo = '**Hola**, probá `código` y una lista:\n\n- Opción A\n- Opción B\n\n[Documentación](https://example.com)';

// Caso base: barra con botones de distintos tipos, Markdown por defecto y envío con Enter.
export const Default = {
  render: () => {
    const [value, setValue] = useState(textoEjemplo);
    const [enviados, setEnviados] = useState([]);
    const [rapido, setRapido] = useState(false);
    const toolbar = [
      { type: 'icon', key: 'adjuntar', icon: Paperclip, tooltip: 'Adjuntar archivo', onClick: () => console.log('adjuntar') },
      { type: 'icon', key: 'emoji', icon: Smile, tooltip: 'Emojis', onClick: () => console.log('emoji') },
      { type: 'separator', key: 'sep1' },
      { type: 'toggle', key: 'rapido', label: 'Modo rápido', icon: Zap, active: rapido, onClick: () => setRapido((r) => !r) },
      { type: 'button', key: 'plantilla', label: 'Plantilla', icon: FileText, onClick: () => setValue('Resumí el documento en 3 puntos.') },
      { type: 'spacer', key: 'espacio' },
      { type: 'custom', key: 'modelo', node: <Barnner type="success">Modelo: rápido</Barnner> },
    ];
    const footerToolbar = [
      { type: 'icon', key: 'mas', icon: Plus, tooltip: 'Agregar', onClick: () => {} },
      { type: 'icon', key: 'formato', icon: Type, tooltip: 'Formato', onClick: () => {} },
      { type: 'icon', key: 'emoji', icon: Smile, tooltip: 'Emojis', onClick: () => {} },
      { type: 'icon', key: 'mencion', icon: AtSign, tooltip: 'Mencionar', onClick: () => {} },
    ];
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          onSend={(text) => {
            setEnviados((prev) => [...prev, text]);
            setValue('');
          }}
          toolbar={toolbar}
          footerToolbar={footerToolbar}
        />
        <div style={{ marginTop: 12, fontSize: 13 }}>
          Enviados: {enviados.length}
          {enviados.map((text, i) => (
            <pre key={i} style={{ whiteSpace: 'pre-wrap', margin: '6px 0' }}>{text}</pre>
          ))}
        </div>
      </div>
    );
  },
};

// Imágenes: al pegar una (Ctrl+V) aparece el preview ARRIBA del campo. onImagePaste recibe los File.
export const ConPegadoDeImagenes = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          onImagePaste={(files) => console.log('imágenes pegadas', files)}
          onSend={() => setValue('')}
          placeholder="Pegá una imagen con Ctrl+V…"
        />
      </div>
    );
  },
};

// Sin vista previa de Markdown ni botón de envío (solo la barra y el campo).
export const SinVistaPreviaNiEnvio = {
  render: () => {
    const [value, setValue] = useState('');
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          previewToggle={false}
          showSend={false}
          toolbar={[{ type: 'button', key: 'x', label: 'Acción', onClick: () => {} }]}
        />
      </div>
    );
  },
};

// Colores por prop (tema oscuro): fondo, bordes, texto, barra y botón de envío.
export const TemaOscuro = {
  render: () => {
    const [value, setValue] = useState('Probá la **vista previa** del tema oscuro.');
    return (
      <div style={{ maxWidth: 560, background: '#0b1020', padding: 16, borderRadius: 12 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          bgColor="#111827"
          borderColor="#334155"
          textColor="#e2e8f0"
          toolbarBgColor="#0f172a"
          toolbarBorderColor="#334155"
          inputBgColor="#111827"
          sendColor="#7c3aed"
          toolbar={[
            { type: 'toggle', key: 'ia', label: 'IA', icon: Sparkles, active: true, activeColor: '#4c1d95', color: '#c4b5fd' },
            { type: 'icon', key: 'adjuntar', icon: Paperclip, color: '#94a3b8' },
          ]}
        />
      </div>
    );
  },
};

// Botón de envío con menú: el chevron al lado abre un popover con acciones extra.
// Cada acción recibe el texto actual en onClick(texto).
export const ConMenuDeEnvio = {
  render: () => {
    const [value, setValue] = useState('Mensaje para programar o guardar como borrador');
    const [log, setLog] = useState('');
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          onSend={() => { setLog('Enviado'); setValue(''); }}
          sendMenu={[
            { key: 'programar', label: 'Programar envío', icon: Clock, onClick: (texto) => setLog(`Programado: ${texto}`) },
            { key: 'borrador', label: 'Guardar borrador', icon: Bookmark, onClick: (texto) => setLog(`Borrador: ${texto}`) },
            { key: 'limpiar', label: 'Descartar', icon: Trash2, disabled: !value, onClick: () => setValue('') },
          ]}
        />
        <div style={{ marginTop: 12, fontSize: 13 }}>Última acción: {log || '—'}</div>
      </div>
    );
  },
};

// Guardado de borrador desde el textarea. Ctrl+S evita el diálogo nativo del navegador y
// entrega al consumidor el valor actual sin enviarlo ni limpiar el composer.
export const ConGuardadoCtrlS = {
  render: () => {
    const [value, setValue] = useState('Borrador editable');
    const [saved, setSaved] = useState('');
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          onSend={() => {}}
          saveShortcut
          onSave={(text) => setSaved(text)}
        />
        <div style={{ marginTop: 12, fontSize: 13 }}>
          Presiona Ctrl+S dentro del campo. Último borrador: {saved || '—'}
        </div>
      </div>
    );
  },
};

// Props de los hijos expuestas por el composer: spinner en el envío, tamaño del botón,
// variante del textarea y foco desde afuera con ref.
export const ConPropsDeHijos = {
  render: () => {
    const [value, setValue] = useState('');
    const [enviando, setEnviando] = useState(false);
    const campoRef = React.useRef(null);
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          ref={campoRef}
          value={value}
          onChange={setValue}
          sendLoading={enviando}
          sendButtonProps={{ size: 'large' }}
          textareaProps={{ variant: 'standard', autoFocus: true }}
          onSend={() => {
            setEnviando(true);
            setTimeout(() => {
              setEnviando(false);
              setValue('');
              campoRef.current?.focus();
            }, 1200);
          }}
        />
        <div style={{ marginTop: 12, fontSize: 13 }}>Al enviar muestra el spinner y devuelve el foco al campo.</div>
      </div>
    );
  },
};

// Switch pequeño en el footer para activar o desactivar el autocorrector ortográfico al vuelo.
export const ConSwitchDeAutocorrector = {
  render: () => {
    const [value, setValue] = useState('');
    const [enabled, setEnabled] = useState(true);
    return (
      <div style={{ maxWidth: 560 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          onSend={() => setValue('')}
          autoCorrect={enabled}
          onAutoCorrectChange={setEnabled}
          placeholder="Escribe 'plabra ' o 'Espana ' y prueba alternar el switch de abajo…"
        />
        <div style={{ marginTop: 12, fontSize: 13 }}>
          Autocorrector: <strong>{enabled ? 'Activado' : 'Desactivado'}</strong>
        </div>
      </div>
    );
  },
};

// Herramientas Markdown configurables mediante el array `markdownTools` (tablas, color, emoji,
// enlaces, imágenes, código, etc.). En modo visual (`richMode`, activo por defecto con
// `markdownTools`) el usuario aplica formato, edita celdas de tabla y cambia colores sin ver
// sintaxis Markdown, mientras `value`/`onChange`/`onSend` siguen emitiendo Markdown estándar.
export const ConHerramientasMarkdown = {
  render: () => {
    const [value, setValue] = useState(
      '### Resumen del reporte\n\nTexto con {color:#38bdf8}color personalizado{/color} y **negrita**.\n\n| Área | Estado | Responsable |\n| --- | --- | --- |\n| Diseño | Listo | Ana |\n| QA | En curso | Luis |'
    );
    const [richMode, setRichMode] = useState(true);
    return (
      <div style={{ maxWidth: 760, background: '#0b1020', padding: 16, borderRadius: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, color: '#cbd5e1', fontSize: 13 }}>
          <span>
            Modo actual: <strong>{richMode ? 'Visual sin sintaxis (richMode)' : 'Markdown plano (richMode=false)'}</strong>
          </span>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={richMode}
              onChange={(e) => setRichMode(e.target.checked)}
            />
            Modo visual sin sintaxis
          </label>
        </div>
        <ChatComposer
          value={value}
          onChange={setValue}
          onSend={() => setValue('')}
          markdownTools={ChatComposer.ALL_MARKDOWN_TOOLS}
          richMode={richMode}
          splitPreview={!richMode}
          defaultViewMode="write"
          rows={6}
          bgColor="#111827"
          borderColor="#334155"
          textColor="#e2e8f0"
          mutedTextColor="#94a3b8"
          placeholderColor="#64748b"
          toolbarBgColor="#0f172a"
          toolbarBorderColor="#334155"
          toolbarIconColor="#cbd5e1"
          inputBgColor="transparent"
          menuBgColor="#0f172a"
          menuTextColor="#e2e8f0"
          menuBorderColor="#334155"
          sendColor="#6366f1"
        />
        <details style={{ marginTop: 12, color: '#94a3b8', fontSize: 12 }}>
          <summary style={{ cursor: 'pointer', userSelect: 'none' }}>
            Ver Markdown generado (salida de <code>onChange</code> / <code>onSend</code>)
          </summary>
          <pre
            style={{
              margin: '8px 0 0',
              padding: 10,
              borderRadius: 8,
              background: '#0f172a',
              border: '1px solid #1e293b',
              color: '#e2e8f0',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontSize: 12,
            }}
          >
            {value || '(vacío)'}
          </pre>
        </details>
      </div>
    );
  },
};

// Solo se muestran las herramientas incluidas en el array `markdownTools` (ej. negrita, tabla y color)
// con edición visual directa sin sintaxis Markdown.
export const ConSubconjuntoDeHerramientas = {
  render: () => {
    const [value, setValue] = useState('Probá insertar una **tabla** o aplicar {color:#10b981}color{/color}.');
    return (
      <div style={{ maxWidth: 620 }}>
        <ChatComposer
          value={value}
          onChange={setValue}
          onSend={() => setValue('')}
          markdownTools={['bold', 'italic', 'separator', 'table', 'color', 'emoji']}
        />
      </div>
    );
  },
};

// PNG 120x72 válido en base64 para probar ClipboardItem sin depender de CORS externo.
const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABICAIAAACyfKYoAAACIUlEQVR42u3c2VLTYBiAYc6ELjRdIC2lC5Qj70sUV0QUVxREEVdEEBVXFBH37cQL8BJKk7ZJm7RN2l6B4zgDk5yqTBmBqe37zXsFz+Qg+f7J37LG7Mi0QAB0g0L37an29Vsl9lYT+6qJgUpioNK7v9J7wO5gueeQ3eFyz5FyfLAcHzTjR834kBkbMmPHzNiwER02oseN6AkjOmJERkqRk6XIKavu06XuM0Wrs8XwuWJ4tBgeLYTPF7ou2I0Vusb10LgeuqiHJvTghB68pAcva8FJTZzUxCuaOKWJU/nOq/nOa3bX8x03ch037W7lAtO5wLQauK0GZlT/jOq/o/pnFf+c4ptTfHcV37zinVe897Le+1bCg6ywkBUWMsLDjOdRxvPY7km6/ands3T7Ytq9KLufy+4XsntJdi3JrpeSa1lyLkvOV5JzRXKupByvU443Kcdbq7Z3qbb3q1YfVls/2n1Ktn5O7vpi9zUJNNBAAw000EADDTTQQAMNNNCbgfaIu2mDgAYaaKCBBhpooP8l4dsY0Nvr+3tAbztxLdxAb6XyBtY7BP3j5686DOh6hK5R+W/WQAMNdBNCb0r5j9ZA80QD3Zzv0UDzwQI00Ow62N4B/V/so2e/rzVYdXrCAjTQQAMNNNBND01AAw000EADDTTQQAMNNNBAAw000EADDXTDQ/PTPbcbAA000EADDTTQQAMNNNBAA7110Ax3/APN1Dzrkq9EbIZqSrMAAAAASUVORK5CYII=';

// Demo interactivo de CU01 + CU02: copiado inteligente de Markdown + imágenes (text/plain + text/html + image/png)
// y pegado híbrido en ChatComposer manteniendo formato e imágenes renderizadas sin enlaces rotos.
export const CopiadoInteligenteConImagenes = {
  render: () => {
    const [sourceValue, setSourceValue] = useState(
      `### Reporte de verificación\n\nTexto con **negrita** e imagen embebida lista para copiar:\n\n![Muestra de estado](${SAMPLE_PNG_DATA_URL} "w=160")\n\nSeleccioná todo y presioná **Ctrl+C**, o usá el botón superior, luego pegá abajo con **Ctrl+V**.`
    );
    const [targetValue, setTargetValue] = useState('');
    const { copied, copying, lastResult, copy } = useSmartMarkdownCopy();

    return (
      <div style={{ maxWidth: 680, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <Button
            size={Button.SIZES.SMALL}
            icon={copied ? Check : Copy}
            loading={copying}
            onClick={() => copy(sourceValue)}
          >
            {copied ? 'Copiado con imagen' : 'Copiar Markdown + imagen'}
          </Button>
          {lastResult && (
            <Barnner type={lastResult.ok ? 'success' : 'warning'}>
              Modo: {lastResult.mode} · Imágenes copiadas: {lastResult.copiedImages} · Omitidas: {lastResult.skippedImages}
            </Barnner>
          )}
        </div>

        <ChatComposer
          value={sourceValue}
          onChange={setSourceValue}
          onSend={() => {}}
          showSend={false}
          markdownTools={['bold', 'italic', 'heading3', 'image', 'table', 'color']}
          rows={5}
        />

        <div style={{ fontSize: 13, color: '#475569' }}>
          Destino (pegá aquí con <strong>Ctrl+V</strong> para verificar el pegado híbrido):
        </div>
        <ChatComposer
          value={targetValue}
          onChange={setTargetValue}
          onSend={() => setTargetValue('')}
          placeholder="Pegá aquí el contenido copiado con Ctrl+V…"
          markdownTools={['bold', 'italic', 'heading3', 'image', 'table', 'color']}
          rows={4}
        />
      </div>
    );
  },
};
