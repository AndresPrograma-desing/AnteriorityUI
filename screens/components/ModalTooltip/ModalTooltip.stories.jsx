import React, { useState } from 'react';
import { Bell, ChevronDown, ChevronUp, Globe, Plus, User } from 'lucide-react';
import ModalTooltip from './ModalTooltip';
import Button from '../Button/index';
import Container from '../Container/index';
import Text from '../Text/index';

const centeredStage = {
  minHeight: '180px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '48px',
};

export default {
  title: 'Components/ModalTooltip',
  component: ModalTooltip,
  argTypes: {
    position: {
      control: 'select',
      options: ['auto', 'top', 'bottom', 'left', 'right'],
    },
    delay: { control: 'number' },
    bgColor: { control: 'color' },
    textColor: { control: 'color' },
    borderColor: { control: 'color' },
  },
};

export const Auto = {
  args: {
    text: 'Se adapta automáticamente al espacio disponible',
    position: 'auto',
    delay: 0,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Hover me (auto)
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const Top = {
  args: {
    text: 'Tooltip on top',
    position: 'top',
    delay: 0,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Hover me
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const Bottom = {
  args: {
    text: 'Tooltip on bottom',
    position: 'bottom',
    delay: 0,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Hover me
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const Left = {
  args: {
    text: 'Tooltip on left',
    position: 'left',
    delay: 0,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Hover me
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const Right = {
  args: {
    text: 'Tooltip on right',
    position: 'right',
    delay: 0,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Hover me
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const AllPositions = {
  render: () => (
    <div style={{ ...centeredStage, gap: '16px', flexWrap: 'wrap' }}>
      {['auto', 'top', 'bottom', 'left', 'right'].map((pos) => (
        <ModalTooltip key={pos} text={`Posición: ${pos}`} position={pos} delay={0}>
          <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
            {pos}
          </Button>
        </ModalTooltip>
      ))}
    </div>
  ),
};

// Demuestra el comportamiento de botones circulares pegados al borde derecho:
// con position="auto" se ubica a la izquierda, y con position="bottom" la flecha
// sigue apuntando al disparador sin desalinearse.
export const RightEdgeFloatingToggle = {
  parameters: { layout: 'fullscreen' },
  args: {
    position: 'auto',
    delay: 0,
  },
  render: (args) => {
    const [collapsed, setCollapsed] = useState(false);
    const toggleLabel = collapsed ? 'Mostrar panel superior' : 'Ocultar panel superior';

    return (
      <div style={{ minHeight: '320px', background: '#f8fafc', padding: '16px' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '8px',
            marginBottom: '20px',
          }}
        >
          {[
            { label: 'Cuenta', Icon: User },
            { label: 'Avisos pendientes', Icon: Bell },
            { label: 'Idioma de la interfaz', Icon: Globe },
          ].map(({ label, Icon }) => (
            <ModalTooltip key={label} text={label} position="bottom" delay={0}>
              <Button
                variant={Button.VARIANTS.OUTLINE}
                size={Button.SIZES.SMALL}
                circle
                icon={Icon}
                aria-label={label}
              />
            </ModalTooltip>
          ))}
        </div>

        <Container
          style={{ minHeight: 'auto', padding: '20px' }}
          header={
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
              <Text variant="subtitle">Panel de ejemplo</Text>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {!collapsed && (
                  <Button variant={Button.VARIANTS.PRIMARY} size={Button.SIZES.SMALL} icon={Plus}>
                    Acción principal
                  </Button>
                )}
                <ModalTooltip text={toggleLabel} position={args.position} delay={args.delay}>
                  <Button
                    variant={Button.VARIANTS.OUTLINE}
                    size={Button.SIZES.SMALL}
                    circle
                    icon={collapsed ? ChevronDown : ChevronUp}
                    aria-label={toggleLabel}
                    onClick={() => setCollapsed((v) => !v)}
                  />
                </ModalTooltip>
              </div>
            </div>
          }
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <Text variant="body">
              Mismo disparador en el borde derecho con <code>position=&quot;bottom&quot;</code> (flecha anclada al botón):
            </Text>
            <ModalTooltip text="Alternar visibilidad del panel" position="bottom" delay={0}>
              <Button
                variant={Button.VARIANTS.OUTLINE}
                size={Button.SIZES.SMALL}
                circle
                icon={ChevronUp}
                aria-label="Alternar visibilidad del panel"
              />
            </ModalTooltip>
          </div>
        </Container>
      </div>
    );
  },
};

// Prueba todos los bordes y esquinas del viewport: cambia `position` en Controls
// entre "auto", "top", "bottom", "left" y "right" para ver el flip y el anclaje de la flecha.
export const ViewportEdgesAndCorners = {
  parameters: { layout: 'fullscreen' },
  args: {
    position: 'auto',
    delay: 0,
  },
  render: (args) => {
    const spots = [
      { label: 'Arriba izq.', style: { top: 12, left: 12 } },
      { label: 'Arriba centro', style: { top: 12, left: '50%', transform: 'translateX(-50%)' } },
      { label: 'Arriba der.', style: { top: 12, right: 12 } },
      { label: 'Centro izq.', style: { top: '50%', left: 12, transform: 'translateY(-50%)' } },
      { label: 'Centro', style: { top: '50%', left: '50%', transform: 'translate(-50%, -50%)' } },
      { label: 'Centro der.', style: { top: '50%', right: 12, transform: 'translateY(-50%)' } },
      { label: 'Abajo izq.', style: { bottom: 12, left: 12 } },
      { label: 'Abajo centro', style: { bottom: 12, left: '50%', transform: 'translateX(-50%)' } },
      { label: 'Abajo der.', style: { bottom: 12, right: 12 } },
    ];

    return (
      <div
        style={{
          position: 'relative',
          width: '100vw',
          height: '100vh',
          minHeight: '360px',
          background: '#f8fafc',
          boxSizing: 'border-box',
        }}
      >
        {spots.map(({ label, style }) => (
          <div key={label} style={{ position: 'absolute', ...style }}>
            <ModalTooltip
              text={`Tooltip adaptado en: ${label}`}
              position={args.position}
              delay={args.delay}
            >
              <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
                {label}
              </Button>
            </ModalTooltip>
          </div>
        ))}
      </div>
    );
  },
};

export const EdgeArrowAlignment = {
  parameters: { layout: 'fullscreen' },
  render: () => (
    <div
      style={{
        position: 'relative',
        width: '100vw',
        height: '100vh',
        minHeight: '320px',
        background: '#f8fafc',
      }}
    >
      <div style={{ position: 'absolute', top: 16, left: 12 }}>
        <ModalTooltip
          text="Borde izquierdo con position='bottom' — la flecha apunta al botón"
          position="bottom"
          delay={0}
        >
          <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL} circle>
            L
          </Button>
        </ModalTooltip>
      </div>

      <div style={{ position: 'absolute', top: 16, right: 12 }}>
        <ModalTooltip
          text="Borde derecho con position='bottom' — la flecha apunta al botón"
          position="bottom"
          delay={0}
        >
          <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL} circle>
            R
          </Button>
        </ModalTooltip>
      </div>

      <div style={{ position: 'absolute', bottom: 16, left: 12 }}>
        <ModalTooltip
          text="Esquina inferior izquierda con position='top' — la flecha apunta al botón"
          position="top"
          delay={0}
        >
          <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL} circle>
            BL
          </Button>
        </ModalTooltip>
      </div>

      <div style={{ position: 'absolute', bottom: 16, right: 12 }}>
        <ModalTooltip
          text="Esquina inferior derecha con position='top' — la flecha apunta al botón"
          position="top"
          delay={0}
        >
          <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL} circle>
            BR
          </Button>
        </ModalTooltip>
      </div>
    </div>
  ),
};

export const DynamicTextAndLongContent = {
  render: () => {
    const [copied, setCopied] = useState(false);

    return (
      <div
        style={{
          ...centeredStage,
          justifyContent: 'space-between',
          padding: '64px 16px',
        }}
      >
        <ModalTooltip
          text={copied ? '¡Copiado!' : 'Haga clic para copiar al portapapeles'}
          position="auto"
          delay={0}
        >
          <Button
            variant={Button.VARIANTS.OUTLINE}
            size={Button.SIZES.SMALL}
            onClick={() => setCopied((v) => !v)}
          >
            {copied ? 'Copiado (click para volver)' : 'Texto dinámico'}
          </Button>
        </ModalTooltip>

        <ModalTooltip
          text="Este es un tooltip con texto extenso para verificar el ajuste de línea dentro del max-width sin desbordarse del borde derecho."
          position="auto"
          delay={0}
        >
          <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
            Texto largo en borde derecho
          </Button>
        </ModalTooltip>
      </div>
    );
  },
};

export const CustomColors = {
  args: {
    text: 'Tooltip personalizado (tema claro)',
    position: 'top',
    delay: 0,
    bgColor: '#ffffff',
    textColor: '#0f172a',
    borderColor: '#cbd5e1',
  },
  render: (args) => (
    <div style={{ ...centeredStage, gap: '16px', flexWrap: 'wrap' }}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Tema claro
        </Button>
      </ModalTooltip>
      <ModalTooltip
        text="Tooltip con acento azul"
        position="bottom"
        delay={0}
        bgColor="#1e3a8a"
        textColor="#f8fafc"
        borderColor="#60a5fa"
      >
        <Button variant={Button.VARIANTS.PRIMARY} size={Button.SIZES.SMALL}>
          Tema azul
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const WithDelay = {
  args: {
    text: 'Shows after a longer delay',
    position: 'top',
    delay: 600,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Button variant={Button.VARIANTS.OUTLINE} size={Button.SIZES.SMALL}>
          Slow tooltip
        </Button>
      </ModalTooltip>
    </div>
  ),
};

export const OnText = {
  args: {
    text: 'More information about this label',
    position: 'right',
    delay: 0,
  },
  render: (args) => (
    <div style={centeredStage}>
      <ModalTooltip {...args}>
        <Text variant="body" style={{ textDecoration: 'underline dotted' }}>
          Hover this text
        </Text>
      </ModalTooltip>
    </div>
  ),
};
