// Camera-Rig — reusable atoms for the "virtual camera flying over a UI"
// technique (Chatbase-style 3D pans/dollies driven by a sprite timeline).
//
// Atoms exported from this module:
//   1. CameraRig        — 3D perspective wrapper, lerps between named "shots"
//   2. TypewriterInput  — char-by-char composer reveal driven by localTime
//   3. FakeCursor       — synthetic pointer with click ripple, follows waypoints
//
// All three read time from useSprite(), so they MUST be rendered inside a
// <Sprite> from @lib/stage. Times in shot/waypoint arrays are sprite-local.

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';

// ════════════════════════════════════════════════════════════════════════════
// CameraRig — 3D perspective container, lerps between camera shots.
// Each shot is { at, scale, rotateX, rotateY, rotateZ, x, y } — all optional.
// ════════════════════════════════════════════════════════════════════════════
function lerpShot(a, b, p) {
  const v = (k, def = 0) => (a[k] ?? def) + ((b[k] ?? def) - (a[k] ?? def)) * p;
  return {
    scale:   (a.scale ?? 1) + ((b.scale ?? 1) - (a.scale ?? 1)) * p,
    rotateX: v('rotateX'),
    rotateY: v('rotateY'),
    rotateZ: v('rotateZ'),
    x:       v('x'),
    y:       v('y'),
  };
}

export function CameraRig({
  shots,
  transition = 0.7,
  perspective = 1300,
  ease = Easing.easeInOutCubic,
  disabled = false,
  children,
}) {
  const { localTime } = useSprite();

  // Disabled: just render children flat, no perspective/transform.
  if (disabled) {
    return <div style={{ position: 'absolute', inset: 0 }}>{children}</div>;
  }

  let cur = shots[0];
  let next = null;
  for (let i = 0; i < shots.length; i++) {
    if (localTime >= shots[i].at) {
      cur = shots[i];
      next = shots[i + 1] ?? null;
    } else { break; }
  }

  let cam = {
    scale:   cur.scale ?? 1,
    rotateX: cur.rotateX ?? 0,
    rotateY: cur.rotateY ?? 0,
    rotateZ: cur.rotateZ ?? 0,
    x:       cur.x ?? 0,
    y:       cur.y ?? 0,
  };

  if (next) {
    // Transition window is [tStart, next.at]. We clamp tStart to >= cur.at
    // so a long `transition` never bleeds backwards into a previous shot's
    // time window — that was causing visible jumps when shots are spaced
    // more closely than `transition` (the lerp would already be partway
    // through as soon as `cur` advanced to the next shot).
    const tStart = Math.max(cur.at, next.at - transition);
    const tDur   = Math.max(0.001, next.at - tStart);
    if (localTime >= tStart) {
      const p = ease(clamp((localTime - tStart) / tDur, 0, 1));
      cam = lerpShot(cur, next, p);
    }
  }

  return (
    <div style={{ position: 'absolute', inset: 0, perspective: `${perspective}px`, perspectiveOrigin: '50% 45%' }}>
      <div
        style={{
          position: 'absolute', inset: 0,
          transformStyle: 'preserve-3d',
          transform: `translate3d(${cam.x}px, ${cam.y}px, 0) rotateX(${cam.rotateX}deg) rotateY(${cam.rotateY}deg) rotateZ(${cam.rotateZ}deg) scale(${cam.scale})`,
          transformOrigin: '50% 50%',
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// TypewriterInput — char-by-char text reveal driven by useSprite localTime.
// Pinned-pill composer styling with placeholder until typing begins.
// ════════════════════════════════════════════════════════════════════════════
const TYPEWRITER_PRIMARY = {
  background: 'hsl(var(--primary))',
  backgroundImage:
    'linear-gradient(180deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0))',
  color: 'hsl(var(--primary-foreground))',
  border: '1px solid hsl(var(--primary))',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 1px 1px rgba(46, 54, 80, 0.08)',
};

export function TypewriterInput({
  text = '',
  startAt = 0,
  charsPerSecond = 22,
  placeholder = 'Ask a question…',
  active = false,
}) {
  const { localTime } = useSprite();
  const elapsed = Math.max(0, localTime - startAt);
  const charsToShow = Math.min(text.length, Math.floor(elapsed * charsPerSecond));
  const visible = text.slice(0, charsToShow);
  const showPlaceholder = elapsed <= 0;
  const cursorOn = Math.floor(localTime * 3) % 2 === 0;
  const sendActive = active && charsToShow >= text.length && text.length > 0;

  return (
    <div
      className="flex items-center gap-3 rounded-full"
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        padding: '12px 14px 12px 22px',
        boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04), 0 4px 14px hsl(240 10% 20% / 0.04)',
      }}
    >
      <span
        className="text-body-lg flex-1"
        style={{
          color: showPlaceholder
            ? 'hsl(var(--muted-foreground))'
            : 'hsl(var(--foreground))',
          letterSpacing: '-0.005em',
        }}
      >
        {showPlaceholder ? placeholder : visible}
        {!showPlaceholder && (
          <span style={{ opacity: cursorOn ? 1 : 0, marginLeft: 1, fontWeight: 300 }}>|</span>
        )}
      </span>
      <button
        className="flex items-center justify-center rounded-full"
        style={{
          width: 36, height: 36,
          background: 'transparent',
          color: 'hsl(var(--muted-foreground))',
          border: 'none',
          cursor: 'default',
        }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M9 10h.01M15 10h.01" />
          <path d="M9 14.5c1 1 2 1.5 3 1.5s2-.5 3-1.5" />
        </svg>
      </button>
      <button
        className="flex items-center justify-center rounded-full"
        style={{
          width: 40, height: 40,
          cursor: 'default',
          ...(sendActive
            ? TYPEWRITER_PRIMARY
            : {
                background: 'hsl(var(--muted))',
                color: 'hsl(var(--muted-foreground))',
                border: '1px solid transparent',
              }),
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5" />
          <path d="M5 12l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// FakeCursor — synthetic pointer + click ripple. Waypoints lerp with
// easeInOutCubic for that "purposeful but smooth" pointer feel. A waypoint
// marked { click: true } emits an expanding ring at its timestamp.
// ════════════════════════════════════════════════════════════════════════════
export function FakeCursor({ waypoints, size = 36 }) {
  const { localTime } = useSprite();

  let prev = waypoints[0];
  let next = waypoints[0];
  for (let i = 0; i < waypoints.length; i++) {
    if (localTime >= waypoints[i].at) {
      prev = waypoints[i];
      next = waypoints[i + 1] ?? waypoints[i];
    } else {
      next = waypoints[i];
      break;
    }
  }

  let x = prev.x, y = prev.y;
  if (next.at > prev.at) {
    const p = Easing.easeInOutCubic(clamp((localTime - prev.at) / (next.at - prev.at), 0, 1));
    x = prev.x + (next.x - prev.x) * p;
    y = prev.y + (next.y - prev.y) * p;
  }

  let pulse = 1;
  const ripples = [];
  for (const w of waypoints) {
    if (w.click) {
      const dt = localTime - w.at;
      if (dt >= 0 && dt < 0.45) {
        pulse = Math.max(pulse, 1 + 0.35 * Math.sin((dt / 0.45) * Math.PI));
      }
      if (dt >= 0 && dt < 0.6) {
        const p = dt / 0.6;
        ripples.push({ key: w.at, p, x: w.x, y: w.y });
      }
    }
  }

  const cursorBeforeVisible = waypoints[0]?.at <= localTime;

  return (
    <>
      {ripples.map(r => (
        <div
          key={r.key}
          style={{
            position: 'absolute',
            left: `${r.x}%`, top: `${r.y}%`,
            width: 12, height: 12,
            transform: `translate(-50%, -50%) scale(${0.4 + r.p * 4})`,
            border: '2px solid hsl(0 0% 0% / 0.55)',
            borderRadius: 999,
            opacity: 1 - r.p,
            pointerEvents: 'none',
            zIndex: 49,
          }}
        />
      ))}
      {cursorBeforeVisible && (
        <svg
          width={size} height={size}
          viewBox="0 0 24 24"
          style={{
            position: 'absolute',
            left: `${x}%`, top: `${y}%`,
            transform: `translate(-4px, -4px) scale(${pulse})`,
            transformOrigin: '0% 0%',
            pointerEvents: 'none',
            filter: 'drop-shadow(0 4px 8px hsl(0 0% 0% / 0.32))',
            zIndex: 50,
          }}
        >
          <path
            d="M3 2 L21 12 L13 14 L11 22 Z"
            fill="#0a0a0a"
            stroke="#fff"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </>
  );
}
