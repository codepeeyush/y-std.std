// Connected Apps — isometric squircle "integration mesh".
//
// A central hub (the YourGPT brand squircle) is wired to a constellation
// of peripheral app squircles via animated dotted lines. Each squircle is
// a real CSS-3D rounded prism (top face + side faces) so the depth is
// honest — not faked with box-shadow.
//
// Beat sheet (sprite-local time, 0 → 6 s loop):
//   0.00 → 0.55   Hub squircle unfolds at canvas center
//   0.30 → 1.65   Peripheral squircles unfold one-by-one, staggered
//                 (0.18 s gap × 5 apps), each starting flat-front and
//                 tilting back into isometric pose with a back-out spring
//   1.00 → 2.50   Dotted wires draw outward from hub to each peripheral
//                 (stagger matches the squircle reveal so each wire
//                 lands on its app the moment that app is fully revealed)
//   2.50 → 6.00   Idle — every squircle bobs gently on a sin offset;
//                 wires shimmer with a slow dash-offset drift
//   6.00          Loop point

import React from 'react';
import { Stage, useTime, Easing, clamp } from '@lib/stage';
import yourgptSymbolUrl  from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
import gmailLogoUrl      from '@assets/third-party-svg-logos/google/gmail/gmail.svg';
import gcalLogoUrl       from '@assets/third-party-svg-logos/google/calendar/calendar.svg';
import googleLogoUrl     from '@assets/third-party-svg-logos/google/google/google.svg';
import sheetsLogoUrl     from '@assets/third-party-svg-logos/google/sheets/sheets.svg';
import meetLogoUrl       from '@assets/third-party-svg-logos/google/meet/meet.svg';

const W = 1080;
const H = 720;
const T_LOOP = 6.0;

// Squircle geometry (in canvas px).
const HUB_SIZE   = 130;
const HUB_DEPTH  = 22;
const APP_SIZE   = 110;
const APP_DEPTH  = 18;

// Isometric pose — the angles each squircle settles into. Reveal animates
// rotateX from 0 (flat-front) → ISO_PITCH and Z-translates upward.
const ISO_PITCH = 52;     // deg — tilt back along X (top face viewed from above)
const ISO_YAW   = -12;    // deg — slight Z spin so the right side shows

// Layout — peripheral apps positioned around the central hub. Each entry's
// (x, y) is the canvas-pixel center; revealAt is sprite-local seconds.
const HUB = { x: W * 0.50, y: H * 0.54 };

const APPS = [
  // Top — Gmail (small floating "near" the camera in the image)
  { id: 'gmail',  logo: gmailLogoUrl,  x: W * 0.43, y: H * 0.18, revealAt: 0.30, wireAt: 1.10 },
  // Upper-left — Google Calendar
  { id: 'gcal',   logo: gcalLogoUrl,   x: W * 0.26, y: H * 0.32, revealAt: 0.48, wireAt: 1.30 },
  // Upper-right — Google Meet
  { id: 'meet',   logo: meetLogoUrl,   x: W * 0.74, y: H * 0.32, revealAt: 0.66, wireAt: 1.50 },
  // Lower-left — Google
  { id: 'google', logo: googleLogoUrl, x: W * 0.24, y: H * 0.74, revealAt: 0.84, wireAt: 1.70 },
  // Lower-right — Sheets
  { id: 'sheets', logo: sheetsLogoUrl, x: W * 0.78, y: H * 0.74, revealAt: 1.02, wireAt: 1.90 },
];

// ── Squircle3D — a CSS-3D rounded prism with a tilt-up reveal ─────────────
function Squircle3D({ cx, cy, size, depth, isHub, logo, revealT, idleT, idlePhase }) {
  // revealT: 0 → 1 unfold from flat-front to isometric pose.
  // Use easeOutBack so the lift overshoots slightly before settling.
  const eEnter = Easing.easeOutBack(revealT);
  const opacity = clamp(revealT * 1.6, 0, 1);

  // Animated pose
  const pitch = ISO_PITCH * eEnter;
  const yaw   = ISO_YAW   * eEnter;
  const lift  = -8 * eEnter;                                // gentle Y rise

  // Idle bob — only after fully revealed
  const idleBob = revealT >= 1
    ? Math.sin((idleT * 1.05) + idlePhase) * 4
    : 0;

  const topFaceColor    = isHub ? '#0a0a0a' : '#ffffff';
  const sideFaceColor   = isHub ? '#1f1f1f' : '#e7e9ec';
  const bottomFaceColor = isHub ? '#000000' : '#dcdfe3';
  const radius = size * 0.18;

  return (
    <div
      style={{
        position: 'absolute',
        left: cx, top: cy,
        width: size, height: size,
        transform: `translate(-50%, calc(-50% + ${lift + idleBob}px))`,
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      {/* Floor shadow under the prism — soft ellipse, fades in with reveal */}
      <div
        aria-hidden
        style={{
          position: 'absolute',
          left: '50%', bottom: -depth * 1.3,
          transform: 'translateX(-50%)',
          width: size * 1.05, height: size * 0.32,
          background: 'radial-gradient(ellipse at center, rgba(15,30,60,0.20) 0%, rgba(15,30,60,0.08) 45%, transparent 75%)',
          filter: 'blur(2px)',
          opacity: revealT,
          pointerEvents: 'none',
        }}
      />

      {/* Tilted prism — preserves 3D for the four faces */}
      <div
        style={{
          position: 'absolute', inset: 0,
          transformStyle: 'preserve-3d',
          transform: `rotateX(${pitch}deg) rotateZ(${yaw}deg)`,
          willChange: 'transform',
        }}
      >
        {/* TOP FACE — where the logo sits */}
        <div
          style={{
            position: 'absolute', inset: 0,
            background: topFaceColor,
            borderRadius: radius,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `translateZ(${depth / 2}px)`,
            boxShadow: isHub
              ? 'inset 0 0 0 1px rgba(255,255,255,0.04)'
              : 'inset 0 0 0 1px rgba(15,30,60,0.06)',
          }}
        >
          {logo && (
            <img
              src={logo}
              alt=""
              aria-hidden
              style={{
                width:  size * 0.50,
                height: size * 0.50,
                objectFit: 'contain',
                /* Hub uses the YourGPT chatbot symbol — original is white-
                   on-transparent, we keep it white against the black face.
                   Other logos render in their native color. */
                filter: isHub ? 'none' : 'none',
                opacity: clamp((revealT - 0.55) / 0.30, 0, 1),
              }}
            />
          )}
        </div>

        {/* BOTTOM FACE — only visible at edges; gives the prism a body */}
        <div
          style={{
            position: 'absolute', inset: 0,
            background: bottomFaceColor,
            borderRadius: radius,
            transform: `translateZ(-${depth / 2}px)`,
          }}
        />

        {/* SIDE FACES — 4 thin rectangles around the perimeter, rotated
            into place. translucent borders give the rounded-prism look
            (true rounded sides need beveled geometry; flat side faces
            on a square footprint read fine at this tilt). */}
        {/* Front side (closest to viewer, biggest visible) */}
        <div
          style={{
            position: 'absolute',
            left: 0, top: '100%',
            width: size, height: depth,
            background: sideFaceColor,
            transform: `rotateX(-90deg) translateY(${-depth}px)`,
            transformOrigin: 'top center',
            boxShadow: isHub
              ? 'inset 0 1px 0 rgba(255,255,255,0.04)'
              : 'inset 0 1px 0 rgba(15,30,60,0.06)',
          }}
        />
        {/* Right side */}
        <div
          style={{
            position: 'absolute',
            left: '100%', top: 0,
            width: depth, height: size,
            background: sideFaceColor,
            transform: `rotateY(90deg) translateX(${-depth}px)`,
            transformOrigin: 'left center',
          }}
        />
        {/* Back side (mostly hidden after tilt) */}
        <div
          style={{
            position: 'absolute',
            left: 0, top: -depth,
            width: size, height: depth,
            background: bottomFaceColor,
            transform: `rotateX(-90deg)`,
            transformOrigin: 'bottom center',
          }}
        />
        {/* Left side (mostly hidden after yaw) */}
        <div
          style={{
            position: 'absolute',
            left: -depth, top: 0,
            width: depth, height: size,
            background: bottomFaceColor,
            transform: `rotateY(90deg)`,
            transformOrigin: 'right center',
          }}
        />
      </div>
    </div>
  );
}

// ── DottedWire — animated SVG path from hub → app ────────────────────────
//
// Manhattan-routed path (hub → vertical to halfway → horizontal → vertical
// to app) with rounded line joins. Two phases:
//   • Drawing (drawT < 1): a SOLID stroke grows from hub end to app end
//     using pathLength=1 normalization so we can use 0-1 fractions for
//     the dasharray.
//   • Drawn (drawT >= 1): switches to dotted pattern with a slow dashoffset
//     drift so the dots subtly flow from hub toward the app — reads as
//     "data flowing" without being a visible animation.
function DottedWire({ from, to, drawT, idleT }) {
  const midY = from.y + (to.y - from.y) * 0.55;
  const path = `M ${from.x} ${from.y} L ${from.x} ${midY} L ${to.x} ${midY} L ${to.x} ${to.y}`;

  if (drawT < 1) {
    // Draw phase — solid line growing from hub
    return (
      <path
        d={path}
        fill="none"
        stroke="rgba(40, 60, 100, 0.45)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength="1"
        strokeDasharray={`${drawT} ${1 - drawT + 0.001}`}
      />
    );
  }

  // Drawn — dotted with drifting offset (dots flow hub → app at ~6 px/s)
  return (
    <path
      d={path}
      fill="none"
      stroke="rgba(40, 60, 100, 0.45)"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="3 7"
      strokeDashoffset={-idleT * 6}
    />
  );
}

// ── Scene composition ────────────────────────────────────────────────────
function Scene() {
  const time = useTime();
  const t = time % T_LOOP;

  // Hub reveals first
  const hubReveal = clamp((t - 0.00) / 0.55, 0, 1);

  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        background:
          'linear-gradient(180deg, hsl(202 70% 88%) 0%, hsl(204 50% 92%) 45%, hsl(36 60% 92%) 100%)',
        overflow: 'hidden',
        perspective: 1400,
        perspectiveOrigin: '50% 30%',
      }}
    >
      {/* Wires layer — drawn BELOW the squircles so they emerge from
          underneath each prism's edge. */}
      <svg
        aria-hidden
        width={W}
        height={H}
        viewBox={`0 0 ${W} ${H}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
      >
        {APPS.map((app) => {
          const drawT = Easing.easeInOutCubic(clamp((t - app.wireAt) / 0.65, 0, 1));
          return (
            <DottedWire
              key={`wire-${app.id}`}
              from={HUB}
              to={{ x: app.x, y: app.y }}
              drawT={drawT}
              idleT={t}
            />
          );
        })}
      </svg>

      {/* Central hub squircle */}
      <Squircle3D
        cx={HUB.x}
        cy={HUB.y}
        size={HUB_SIZE}
        depth={HUB_DEPTH}
        isHub
        logo={yourgptSymbolUrl}
        revealT={hubReveal}
        idleT={t}
        idlePhase={0}
      />

      {/* Peripheral app squircles */}
      {APPS.map((app, i) => {
        const reveal = clamp((t - app.revealAt) / 0.55, 0, 1);
        return (
          <Squircle3D
            key={app.id}
            cx={app.x}
            cy={app.y}
            size={APP_SIZE}
            depth={APP_DEPTH}
            isHub={false}
            logo={app.logo}
            revealT={reveal}
            idleT={t}
            idlePhase={i * 0.7}
          />
        );
      })}
    </div>
  );
}

export default function ConnectedApps() {
  return (
    <Stage
      width={W}
      height={H}
      duration={T_LOOP}
      background="#fff"
      persistKey="studio-component-connected-apps"
    >
      <Scene />
    </Stage>
  );
}
