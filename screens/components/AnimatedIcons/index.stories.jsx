import React, { useMemo, useRef, useState } from 'react';
import * as AnimatedIcons from './index';
import { ANIMATED_ICON_MANIFEST } from './manifest';
import Search from '../Material-UI/Components/Search/index';
import Button from '../Button/index';
import CopyText from '../CopyText/index';
import Text from '../Text/index';

export default {
  title: 'Components/AnimatedIcons',
};

const PAGE_SIZE = 60;

export const Catalog = {
  render: () => {
    const [query, setQuery] = useState('');
    const [limit, setLimit] = useState(PAGE_SIZE);

    const filtered = useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return ANIMATED_ICON_MANIFEST;
      return ANIMATED_ICON_MANIFEST.filter(
        ({ name, exportName }) =>
          name.toLowerCase().includes(q) || exportName.toLowerCase().includes(q)
      );
    }, [query]);

    const visible = filtered.slice(0, limit);

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontFamily: 'var(--font-sans, sans-serif)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
          <div style={{ minWidth: 280, flex: '1 1 280px', maxWidth: 420 }}>
            <Search
              freeSolo
              options={[]}
              value={query}
              onChange={(next) => {
                setQuery(next);
                setLimit(PAGE_SIZE);
              }}
              label="Buscar ícono animado"
              placeholder="Ej. archive, bell, check, heart..."
            />
          </div>
          <Text variant="caption">
            Mostrando {visible.length} de {filtered.length} íconos (pasa el mouse sobre cada ícono para ver la animación)
          </Text>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
            gap: '0.75rem',
          }}
        >
          {visible.map(({ name, exportName }) => {
            const Icon = AnimatedIcons[exportName];
            if (!Icon) return null;
            return (
              <div
                key={name}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem',
                  padding: '0.85rem 0.5rem',
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                  backgroundColor: '#ffffff',
                  color: '#0f172a',
                }}
              >
                <Icon size={28} />
                <CopyText text={exportName} />
              </div>
            );
          })}
        </div>

        {filtered.length > visible.length && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
            <Button variant="outline" onClick={() => setLimit((prev) => prev + PAGE_SIZE)}>
              Cargar más ({filtered.length - visible.length} restantes)
            </Button>
          </div>
        )}
      </div>
    );
  },
};

export const WithButtonsAndControlledRef = {
  render: () => {
    const archiveRef = useRef(null);
    const bellRef = useRef(null);
    const { ArchiveIcon, BellIcon, CheckIcon, RefreshCWIcon } = AnimatedIcons;

    return (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <Button
          variant="outline"
          onMouseEnter={() => archiveRef.current?.startAnimation()}
          onMouseLeave={() => archiveRef.current?.stopAnimation()}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <ArchiveIcon ref={archiveRef} size={18} />
            <span>Archivar</span>
          </span>
        </Button>

        <Button
          variant="primary"
          onMouseEnter={() => bellRef.current?.startAnimation()}
          onMouseLeave={() => bellRef.current?.stopAnimation()}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <BellIcon ref={bellRef} size={18} />
            <span>Notificaciones</span>
          </span>
        </Button>

        {CheckIcon && (
          <Button variant="ghost" icon={CheckIcon}>
            Confirmar
          </Button>
        )}

        {RefreshCWIcon && (
          <Button variant="outline" circle icon={RefreshCWIcon} aria-label="Actualizar" />
        )}
      </div>
    );
  },
};
