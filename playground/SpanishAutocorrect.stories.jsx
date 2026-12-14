import React, { useState } from 'react';
import { useSpanishAutocorrect } from '../utils/autocorrect';
import Input from '../screens/components/Input/index';
import MultilinePlaceholder from '../screens/components/Material-UI/Components/MultilinePlaceholder/index';
import RichChatInput from '../screens/components/RichChatInput/index';
import ChatComposer from '../screens/components/ChatComposer/index';
import Search from '../screens/components/Material-UI/Components/Search/index';
import Selector from '../screens/components/Material-UI/Components/Selector/index';

export default {
  title: 'Utilities/SpanishAutocorrect',
  parameters: {
    layout: 'padded',
  },
};

export const Playground = () => {
  const [singleLine, setSingleLine] = useState('');
  const [disabledField, setDisabledField] = useState('');
  const [multiline, setMultiline] = useState('Hola, edita esta frase en medio del párrafo sin perder el cursor.');
  const [richValue, setRichValue] = useState('');
  const [searchValue, setSearchValue] = useState('');
  const [selectorValue, setSelectorValue] = useState('');
  const [events, setEvents] = useState([]);

  const logEvent = (type, detail) => {
    setEvents((prev) => [{ id: Date.now() + Math.random(), type, detail }, ...prev.slice(0, 9)]);
  };

  const acConfig = {
    customDictionary: ['AnteriorityUI', 'CórdobaTech'],
    ignoreWords: ['plabrita'],
    onAutoCorrect: ({ original, corrected, separator }) =>
      logEvent('Corregida', `"${original}" → "${corrected}" (sep: ${JSON.stringify(separator)})`),
    onRevert: ({ original, revertedFrom }) =>
      logEvent('Revertida (Backspace)', `"${revertedFrom}" → "${original}"`),
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 680 }}>
      <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.5 }}>
        <strong>Activo por defecto (<code>autoCorrect=true</code>) en todos los campos de escritura</strong>{' '}
        (desactivable con <code>autoCorrect=&#123;false&#125;</code>). Excluido en buscadores (<code>Search</code>) y selectores (<code>Selector</code>).
        <br />
        Prueba escribir <code>plabra</code>, <code>Espana</code>, <code>Plabra</code>, <code>cancion</code>,{' '}
        <code>arbol</code> o <code>neecsito</code> seguido de Espacio, punto, coma o Enter, y presiona{' '}
        <strong>Backspace</strong> inmediatamente para revertir.
      </div>

      <Input
        label="Input (autoCorrect activo por defecto + diccionario personalizado)"
        placeholder="Prueba: plabra, Espana, cancion, CordobaTech..."
        value={singleLine}
        onChange={(e) => setSingleLine(e.target.value)}
        autoCorrect={acConfig}
      />

      <Input
        label="Input con autoCorrect={false} (deshabilitado por el consumidor)"
        placeholder="Escribe 'plabra ' aquí: no se autocorregirá..."
        value={disabledField}
        onChange={(e) => setDisabledField(e.target.value)}
        autoCorrect={false}
      />

      <MultilinePlaceholder
        label="MultilinePlaceholder (edición en medio de párrafo + Enter)"
        rows={3}
        value={multiline}
        onChange={(e) => setMultiline(e.target.value)}
        autoCorrect={acConfig}
      />

      <div>
        <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 6, color: '#334155' }}>
          RichChatInput (contentEditable con autoCorrect activo por defecto)
        </div>
        <RichChatInput
          value={richValue}
          onChange={setRichValue}
          placeholder="Escribe en español con formato en vivo..."
          autoCorrect={acConfig}
          showSend={false}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Search
          label="Search (sin autocorrección)"
          placeholder="Escribe 'plabra '..."
          value={searchValue}
          onChange={setSearchValue}
          freeSolo
        />
        <Selector
          label="Selector (sin autocorrección)"
          options={['España', 'México', 'Argentina', 'Colombia']}
          value={selectorValue}
          onChange={(e) => setSelectorValue(e.target.value)}
        />
      </div>

      <div
        style={{
          padding: 12,
          borderRadius: 8,
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          fontSize: 12,
        }}
      >
        <div style={{ fontWeight: 600, marginBottom: 6, color: '#0f172a' }}>
          Registro en tiempo real ({events.length})
        </div>
        {events.length === 0 ? (
          <div style={{ color: '#94a3b8' }}>Aún no se dispararon autocorrecciones.</div>
        ) : (
          <ul style={{ margin: 0, paddingLeft: 18, color: '#334155' }}>
            {events.map((ev) => (
              <li key={ev.id}>
                <strong>{ev.type}:</strong> {ev.detail}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export const WithUtilityHookOnNativeElements = () => {
  const [inputVal, setInputVal] = useState('');
  const [textareaVal, setTextareaVal] = useState('');

  const inputAc = useSpanishAutocorrect();
  const textareaAc = useSpanishAutocorrect();
  const editableAc = useSpanishAutocorrect();

  const inputHandlers = inputAc.createInputHandlers({
    onChange: (e) => setInputVal(e.target.value),
  });
  const textareaHandlers = textareaAc.createInputHandlers({
    onChange: (e) => setTextareaVal(e.target.value),
  });
  const editableHandlers = editableAc.createContentEditableHandlers();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 540 }}>
      <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
        <span>Native &lt;input type="text"&gt; usando el hook useSpanishAutocorrect</span>
        <input
          type="text"
          value={inputVal}
          autoCorrect="off"
          placeholder="Escribe 'plabra ' o 'Espana '..."
          style={{ padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1' }}
          {...inputHandlers}
        />
      </label>

      <label style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
        <span>Native &lt;textarea&gt; usando el hook useSpanishAutocorrect</span>
        <textarea
          rows={3}
          value={textareaVal}
          autoCorrect="off"
          placeholder="Soporta saltos de línea (Enter) y puntuación (.,;!?)..."
          style={{ padding: '8px 10px', borderRadius: 6, border: '1px solid #cbd5e1', fontFamily: 'inherit' }}
          {...textareaHandlers}
        />
      </label>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: 13 }}>
        <span>Native contentEditable usando el hook useSpanishAutocorrect</span>
        <div
          contentEditable
          suppressContentEditableWarning
          autoCorrect="off"
          style={{
            minHeight: 72,
            padding: '8px 10px',
            borderRadius: 6,
            border: '1px solid #cbd5e1',
            outline: 'none',
          }}
          {...editableHandlers}
        />
      </div>
    </div>
  );
};

export const InChatComposer = () => {
  const [value, setValue] = useState('');
  const [sent, setSent] = useState([]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 560 }}>
      <ChatComposer
        value={value}
        onChange={setValue}
        onSend={(msg) => {
          setSent((prev) => [...prev, msg]);
          setValue('');
        }}
        sendShortcut="enter"
        placeholder="Escribe un mensaje con errores (ej. 'buneos dias') y presiona Enter..."
      />
      {sent.length > 0 && (
        <div style={{ fontSize: 12, color: '#334155' }}>
          <strong>Enviados:</strong>
          <ul>
            {sent.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
