// camera-rig — minimal showcase of the rig at /components/camera-rig.
// Moved from projects/ since this is a demo of the reusable atoms in
// @lib/camera-rig (CameraRig / TypewriterInput / FakeCursor), not a
// narrative animation.
//
// A single card slides through scale/y shots so you can see the camera
// move. Use it as a sanity check for the rig itself.

import React from 'react';
// import { Agentation } from 'agentation';   // disabled — was rendering a dev-only floating overlay
import { Stage, Sprite, Easing } from '@lib/stage';
import { CameraRig } from '@shared/components/camera-rig';

const PERSIST_KEY = 'studio-camera-rig';

function CameraRigDemo() {
  return (
    <div className="theme canvas-atmosphere absolute inset-0 overflow-hidden">
      <CameraRig
        perspective={1300}
        transition={0.9}
        ease={Easing.easeInOutCubic}
        shots={[
          { at: 0.0,  scale: 1.0,  y: 0    },
          { at: 2.0,  scale: 1.25, y: -120 },
          { at: 6.0,  scale: 1.25, y: 80   },
          { at: 10.0, scale: 1.0,  y: 0    },
          { at: 14.0, scale: 1.0,  y: 0    },
        ]}
      >
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            style={{
              width: 520,
              padding: '32px 36px',
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 22,
              boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04), 0 18px 40px hsl(240 12% 18% / 0.08)',
            }}
          >
            <div className="text-label font-semibold uppercase" style={{
              color: 'hsl(var(--muted-foreground))',
              letterSpacing: '0.08em',
            }}>Camera-rig demo</div>
            <div
              className="text-display-sm font-bold"
              style={{
                marginTop: 10,
                fontSize: 32,
                letterSpacing: '-0.025em',
                lineHeight: 1.15,
              }}
            >
              CameraRig, TypewriterInput &amp; FakeCursor.
            </div>
            <div
              className="text-body"
              style={{
                marginTop: 12,
                color: 'hsl(var(--muted-foreground))',
                letterSpacing: '-0.005em',
                lineHeight: 1.5,
              }}
            >
              Atoms live in <code>@lib/camera-rig</code>. This page just
              exercises the rig itself so the atoms stay reusable.
            </div>
          </div>
        </div>
      </CameraRig>
    </div>
  );
}

export default function CameraRigComponent() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  return (
    <>
      <Stage
        width={1920}
        height={1080}
        duration={21}
        background="hsl(var(--background))"
        persistKey={PERSIST_KEY}
        autoplay={autoplay}
      >
        <Sprite start={0} end={21}>
          <CameraRigDemo />
        </Sprite>
      </Stage>
      {/* {import.meta.env.DEV && <Agentation />} */}
    </>
  );
}
