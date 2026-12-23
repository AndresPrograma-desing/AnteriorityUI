import React, { useState } from 'react';
import CopyableText from './index';
import Barnner from '../Barnner/index';
import ChatComposer from '../ChatComposer/index';

export default {
  title: 'Components/CopyText',
  component: CopyableText,
};

const SAMPLE_PNG_DATA_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAHgAAABICAIAAACyfKYoAAACIUlEQVR42u3c2VLTYBiAYc6ELjRdIC2lC5Qj70sUV0QUVxREEVdEEBVXFBH37cQL8BJKk7ZJm7RN2l6B4zgDk5yqTBmBqe37zXsFz+Qg+f7J37LG7Mi0QAB0g0L37an29Vsl9lYT+6qJgUpioNK7v9J7wO5gueeQ3eFyz5FyfLAcHzTjR834kBkbMmPHzNiwER02oseN6AkjOmJERkqRk6XIKavu06XuM0Wrs8XwuWJ4tBgeLYTPF7ou2I0Vusb10LgeuqiHJvTghB68pAcva8FJTZzUxCuaOKWJU/nOq/nOa3bX8x03ch037W7lAtO5wLQauK0GZlT/jOq/o/pnFf+c4ptTfHcV37zinVe897Le+1bCg6ywkBUWMsLDjOdRxvPY7km6/ands3T7Ytq9KLufy+4XsntJdi3JrpeSa1lyLkvOV5JzRXKupByvU443Kcdbq7Z3qbb3q1YfVls/2n1Ktn5O7vpi9zUJNNBAAw000EADDTTQQAMNNNCbgfaIu2mDgAYaaKCBBhpooP8l4dsY0Nvr+3tAbztxLdxAb6XyBtY7BP3j5686DOh6hK5R+W/WQAMNdBNCb0r5j9ZA80QD3Zzv0UDzwQI00Ow62N4B/V/so2e/rzVYdXrCAjTQQAMNNNBND01AAw000EADDTTQQAMNNNBAAw000EADDXTDQ/PTPbcbAA000EADDTTQQAMNNNBAA7110Ax3/APN1Dzrkq9EbIZqSrMAAAAASUVORK5CYII=';

export const Default = {
  args: {
    text: 'ABC-12345-XYZ',
  },
};

export const Email = {
  args: {
    text: 'contacto@empresa.com',
  },
};

export const LongCode = {
  args: {
    text: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
  },
};

// Botón independiente (fuera de MarkdownContent) para copiar Markdown + imágenes en el portapapeles.
export const BotonAparteMarkdownConImagenes = {
  render: () => {
    const markdown = `### Resumen de captura\n\nTexto con **formato** e imagen lista para pegar:\n\n![Muestra](${SAMPLE_PNG_DATA_URL} "w=160")`;
    const [lastResult, setLastResult] = useState(null);
    const [pasted, setPasted] = useState('');

    return (
      <div style={{ maxWidth: 620, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <CopyableText
            mode="button"
            smartMarkdown
            text={markdown}
            label="Copiar Markdown + imagen"
            copiedLabel="¡Copiado!"
            onCopy={setLastResult}
          />

          <CopyableText
            mode="button"
            iconOnly
            smartMarkdown
            text={markdown}
            tooltip="Copiar Markdown con imágenes"
            onCopy={setLastResult}
          />

          {lastResult && (
            <Barnner type={lastResult.ok ? 'success' : 'warning'}>
              Modo: {lastResult.mode} · Imágenes: {lastResult.copiedImages}
            </Barnner>
          )}
        </div>

        <ChatComposer
          value={pasted}
          onChange={setPasted}
          onSend={() => setPasted('')}
          placeholder="Pegá aquí con Ctrl+V para probar lo copiado desde el botón…"
          markdownTools={['bold', 'italic', 'image', 'table']}
          rows={4}
        />
      </div>
    );
  },
};

// Botón independiente tematizado en modo oscuro.
export const BotonTemaOscuro = {
  render: () => (
    <div style={{ padding: 20, background: '#0b101b', borderRadius: 12, display: 'inline-flex', gap: 12 }}>
      <CopyableText
        mode="button"
        smartMarkdown
        text={`## Nota rápida\n\n![Imagen](${SAMPLE_PNG_DATA_URL})`}
        label="Copiar reporte"
        copiedLabel="Copiado"
        bgColor="#131a29"
        borderColor="#273248"
        textColor="#e2e8f0"
        iconColor="#94a3b8"
        copiedColor="#4ade80"
        hoverBgColor="#1e293b"
      />
      <CopyableText
        mode="button"
        iconOnly
        smartMarkdown
        text={`## Nota rápida\n\n![Imagen](${SAMPLE_PNG_DATA_URL})`}
        bgColor="#131a29"
        borderColor="#273248"
        iconColor="#e2e8f0"
        copiedColor="#4ade80"
        hoverBgColor="#1e293b"
      />
    </div>
  ),
};
