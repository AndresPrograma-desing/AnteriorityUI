import React, { useState } from 'react';
import SegmentedControl from '../screens/components/SegmentedControl/index';
import Text from '../screens/components/Text/index';

// Renderiza una story CSF3 (`{ render, args }`) directamente dentro del Playground
// sin duplicar ejemplos ni datos ficticios.
// Nota: importar stories SOLO desde archivos no-`*.stories.jsx` (ej. `playground/demos.jsx`),
// nunca re-exportarlas desde `Playground.stories.jsx`, para no duplicar entradas en Storybook.
const StoryHost = ({ story, Component, overrideArgs }) => {
  const mergedArgs = { ...(story?.args || {}), ...(overrideArgs || {}) };
  if (typeof story?.render === 'function') {
    const RenderFn = story.render;
    return <RenderFn {...mergedArgs} />;
  }
  if (Component) {
    return <Component {...mergedArgs} />;
  }
  return null;
};

export function createStoryDemo(story, Component, overrideArgs) {
  const Demo = () => (
    <StoryHost story={story} Component={Component} overrideArgs={overrideArgs} />
  );
  return Demo;
}

// Arma un showcase con `SegmentedControl` para alternar entre múltiples stories
// reales de un mismo componente sin repetir código en el Playground.
export function createStoriesShowcase({ description, Component, stories = [] }) {
  const Showcase = () => {
    const [activeId, setActiveId] = useState(stories[0]?.id ?? '');
    const active = stories.find((item) => item.id === activeId) || stories[0];

    if (!active) return null;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          {description ? (
            <Text variant="caption">{description}</Text>
          ) : null}
          {stories.length > 1 && (
            <SegmentedControl
              size="small"
              value={active.id}
              onChange={setActiveId}
              options={stories.map((item) => ({
                value: item.id,
                label: item.label,
              }))}
            />
          )}
        </div>
        <StoryHost
          key={active.id}
          story={active.story}
          Component={active.Component ?? Component}
          overrideArgs={active.args}
        />
      </div>
    );
  };
  return Showcase;
}
