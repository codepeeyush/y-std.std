// after-effects-blob — recreates the static "After Effects." title
// frame as a 12-second seamless loop. Mounted at /components/after-
// effects-blob (moved from projects/ since this is a reusable visual
// component, not a narrative animation).
//
// The colour is NOT filled into a closed hard-edged silhouette. It's
// the inverse — soft diffuse colour clouds bleeding into the white
// background, with thin crisp ribbon curves sweeping through. The
// ribbons define the silhouette feel; the colour clouds are loose
// washes underneath.
//
// Only motion: ±4° gentle rotation oscillation (period 12s = full loop).

import React from 'react';
import { Stage, useTime } from '@lib/stage';

const PERSIST_KEY = 'studio-after-effects-blob';
const W = 1080, H = 1920;
const CX = W / 2, CY = H * 0.5;

function BlobLoop() {
  const time = useTime();
  const rotation = Math.sin((time / 12) * Math.PI * 2) * 4;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fafafa' }}>
      <svg
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <radialGradient id="cloud-purple">
            <stop offset="0%"   stopColor="#7530c5" stopOpacity="0.85" />
            <stop offset="45%"  stopColor="#9450d4" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#9450d4" stopOpacity="0"    />
          </radialGradient>

          <radialGradient id="cloud-coral">
            <stop offset="0%"   stopColor="#d22d44" stopOpacity="0.9"  />
            <stop offset="45%"  stopColor="#e84d6e" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#e84d6e" stopOpacity="0"    />
          </radialGradient>

          <radialGradient id="cloud-coral-soft">
            <stop offset="0%"   stopColor="#e84d6e" stopOpacity="0.45" />
            <stop offset="60%"  stopColor="#f08a9a" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#f08a9a" stopOpacity="0"    />
          </radialGradient>

          {/* Heavy blur turns the cloud ellipses into soft washes that
              bleed beyond their bounds — no alpha threshold, we want the
              soft falloff. */}
          <filter id="cloud-blur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="32" />
          </filter>

          <linearGradient
            id="ribbon-stroke"
            gradientUnits="userSpaceOnUse"
            x1="200" y1="650" x2="700" y2="1400"
          >
            <stop offset="0%"   stopColor="#9450d4" stopOpacity="0.45" />
            <stop offset="50%"  stopColor="#c8334f" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#e8506e" stopOpacity="0.35" />
          </linearGradient>

          <linearGradient
            id="ribbon-stroke-soft"
            gradientUnits="userSpaceOnUse"
            x1="800" y1="1400" x2="1080" y2="1700"
          >
            <stop offset="0%"   stopColor="#a268d4" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#e8506e" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        <g transform={`rotate(${rotation} ${CX} ${CY})`}>
          {/* Colour layer — soft diffuse hotspots */}
          <g filter="url(#cloud-blur)">
            <ellipse cx="430" cy="720"  rx="220" ry="250" fill="url(#cloud-purple)" />
            <ellipse cx="540" cy="990"  rx="240" ry="260" fill="url(#cloud-coral)" />
            <ellipse cx="320" cy="1100" rx="140" ry="160" fill="url(#cloud-purple)" opacity="0.6" />
            <ellipse cx="920" cy="1500" rx="160" ry="180" fill="url(#cloud-coral-soft)" />
          </g>

          {/* Ribbon layer — thin crisp curves over the soft colours */}
          <path
            d="M 120 600 C 320 670 500 830 660 1060 C 800 1260 880 1450 870 1620"
            stroke="url(#ribbon-stroke)"
            strokeWidth="1.2"
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 320 580 C 510 540 720 620 880 800"
            stroke="#a268d4"
            strokeWidth="1"
            fill="none"
            opacity="0.3"
            strokeLinecap="round"
          />
          <path
            d="M 700 1380 C 830 1430 970 1500 1060 1620"
            stroke="url(#ribbon-stroke-soft)"
            strokeWidth="1"
            fill="none"
            strokeLinecap="round"
            opacity="0.55"
          />
          <path
            d="M 180 1140 C 280 1230 410 1290 540 1310"
            stroke="#c8889a"
            strokeWidth="0.9"
            fill="none"
            opacity="0.28"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </div>
  );
}

export default function AfterEffectsBlob() {
  const qs = new URLSearchParams(window.location.search);
  const qT = parseFloat(qs.get('t'));
  if (Number.isFinite(qT)) {
    try { localStorage.setItem(`${PERSIST_KEY}:t`, String(qT)); } catch {}
  }
  const autoplay = qs.get('pause') !== '1';

  return (
    <Stage
      width={W}
      height={H}
      duration={15}
      background="#fafafa"
      persistKey={PERSIST_KEY}
      autoplay={autoplay}
    >
      <BlobLoop />
    </Stage>
  );
}
