// Full-bleed wrapper for an animation. The <Stage> component (and any
// other animation root) handles canvas sizing + letterbox scaling
// internally, so StagePane just gives it an absolute, black-backed
// container to fill — no extra scale layer (which would compound).
import React from 'react';

export function StagePane({ children, label }) {
  return (
    <div
      className="absolute inset-0"
      style={{ background: '#000' }}
      aria-label={label}
    >
      {children}
    </div>
  );
}
