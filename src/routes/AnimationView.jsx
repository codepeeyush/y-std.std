import React, { Suspense, lazy, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { findAnimation } from '../registry.js';
import { StagePane } from './StagePane.jsx';

export function AnimationView({ scope }) {
  const { slug, product } = useParams();
  const entry = findAnimation({ scope, product, slug });

  // `key={path}` forces React to fully unmount the previous animation's tree
  // when the route changes — without it, two `lazy(...)` results can collide
  // as the same component type and React reuses the subtree, leaving the old
  // Stage's RAF loop / time state / persistKey effects attached to the new
  // animation. Keying on path guarantees a clean remount on every switch.
  const Loaded = useMemo(() => (entry ? lazy(entry.loader) : null), [entry]);

  if (!entry) return <NotFound label={`Animation "${slug}" not found.`} />;

  return (
    <StagePane key={entry.path} label={entry.title}>
      <Suspense fallback={<Loading />}>
        <Loaded />
      </Suspense>
    </StagePane>
  );
}

function Loading() {
  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: '#000',
        color: 'rgba(255,255,255,0.55)',
        fontFamily: "'JetBrains Mono', ui-monospace, monospace",
        fontSize: 10,
        letterSpacing: '0.18em',
        textTransform: 'uppercase',
      }}
    >
      loading
    </div>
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
