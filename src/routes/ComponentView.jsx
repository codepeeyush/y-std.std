import React, { Suspense, lazy, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { findComponent } from '../registry.js';
import { StagePane } from './StagePane.jsx';

export function ComponentView({ scope }) {
  const { slug, product } = useParams();
  const entry = findComponent({ scope, product, slug });

  const Loaded = useMemo(() => (entry ? lazy(entry.loader) : null), [entry]);

  if (!entry) return <NotFound label={`Component "${slug}" not found.`} />;

  return (
    <StagePane key={entry.path} label={entry.title}>
      <Suspense fallback={null}>
        <Loaded />
      </Suspense>
    </StagePane>
  );
}

function NotFound({ label }) {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center px-6 studio-chrome"
      style={{ background: 'var(--chrome-bg)' }}
    >
      <span
        style={{
          fontSize: 11,
          color: 'var(--chrome-muted)',
          letterSpacing: '0.01em',
        }}
      >
        {label.toLowerCase()}
      </span>
    </div>
  );
}
