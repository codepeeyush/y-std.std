// Pierre-style feature-reveal building blocks.
//
// Pulled apart from the Pierre Eliott Lalanne brand reel (b10d8.mp4,
// 41–56 s). Each scene in that sequence shares the same chassis:
//   • warm orange/red atmospheric background with a faint depth grid
//   • a typewriter headline at the top — black main + red emphasis tail
//   • a white rounded card below that slides up, populates rows, then
//     tilts into 3D perspective (rotateY ~6°, rotateX ~3°)
//
// These primitives are prop-driven so each shot can pass its own copy,
// emphasis word, and content. They render at 1920×1080 absolute on the
// canvas (parent supplies <Stage>/<Sprite>).
import React from 'react';
import { Easing, clamp } from '@lib/stage';

// YourGPT brand palette — royal blue primary + soft blue blobs replacing
// Pierre's red/orange. Green is preserved for success/replied pills.
const WARM_BG_TOP    = '#f4f6ff';      // cool near-white with a hint of blue
const WARM_BG_BLOB_A = '#d8e0ff';      // soft blue blob (was orange)
const WARM_BG_BLOB_B = '#c4d0ff';      // slightly deeper blue blob (was coral)
const ACCENT_BLUE    = '#2952ff';      // YourGPT primary (hsl 231 100% 58%)
const ACCENT_BLUE_HEADER = '#3a62ff';  // slightly lighter for card headers
const TEXT_PRIMARY   = '#1a1a1a';
const TEXT_MUTED     = '#6b7280';

// Backwards-compat aliases — older code still references ACCENT_RED.
const ACCENT_RED = ACCENT_BLUE;
const ACCENT_RED_HEADER = ACCENT_BLUE_HEADER;

// ────────────────────────────────────────────────────────────────────────
// WarmAtmosphere — soft branded blur background. Pulls from the global
// --gradient-atmosphere CSS variable so the blue wash matches the bot
// avatar's identity surface and is editable from one place (main.css).
// `entry` is 0..1 (parent-driven fade-in, e.g. 0→1 over 0.5s).
// ────────────────────────────────────────────────────────────────────────
export function WarmAtmosphere({ entry = 1 }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: 'var(--gradient-atmosphere)',
        opacity: entry,
        overflow: 'hidden',
      }}
    >
      {/* Faint depth grid — 3 panel outlines floating in 3D-ish positions */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        opacity: 0.08,
      }}>
        {[{ l: 36, t: 26, w: 22, h: 14 },
          { l: 65, t: 32, w: 24, h: 16 },
          { l: 18, t: 58, w: 26, h: 20 }].map((g, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: `${g.l}%`, top: `${g.t}%`,
            width: `${g.w}%`, height: `${g.h}%`,
            border: `1px solid ${ACCENT_RED}`,
            borderRadius: 12,
          }} />
        ))}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// TypewriterHeadline — per-word reveal. Words after the `emphasisAt`
// index render in `emphasisColor` (default coral red). Set
// `emphasisAt` to the index of the first emphasized word; everything
// from there to the end becomes red.
//
// Renders at canvas-absolute top. Pass `top` to override default y.
// ────────────────────────────────────────────────────────────────────────
export function TypewriterHeadline({
  t,
  text,
  emphasisAt,                  // word index where red emphasis starts (inclusive)
  startAt = 0.30,
  step = 0.10,
  dur = 0.18,
  fontSize = 64,
  top = 110,
  emphasisColor = ACCENT_RED,
}) {
  const words = text.split(' ');
  return (
    <div style={{
      position: 'absolute',
      left: 0, right: 0, top,
      textAlign: 'center',
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize,
      fontWeight: 400,                /* light, matches VaylensIntro */
      letterSpacing: '-0.02em',
      lineHeight: 1.15,
      color: TEXT_PRIMARY,
      padding: '0 80px',
    }}>
      {words.map((w, i) => {
        const wt = clamp((t - (startAt + i * step)) / dur, 0, 1);
        const eased = Easing.easeOutQuart(wt);
        const isEmphasis = emphasisAt != null && i >= emphasisAt;
        return (
          <span key={i} style={{
            display: 'inline-block',
            marginRight: i < words.length - 1 ? '0.32em' : 0,
            opacity: eased,
            transform: `translateY(${(1 - eased) * 14}px)`,
            color: isEmphasis ? emphasisColor : TEXT_PRIMARY,
            willChange: 'transform, opacity',
          }}>
            {w}
          </span>
        );
      })}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// FeatureCard — white rounded card with a red-tint icon header row +
// content body. `iconBg` is the soft tinted square behind the icon
// glyph (defaults to a faint coral). Children render below the header.
// ────────────────────────────────────────────────────────────────────────
export function FeatureCard({
  width = 1080,
  icon,                        // ReactNode (icon glyph)
  title,
  iconBg = '#dee5ff',          /* light blue tint, on-brand */
  children,
}) {
  return (
    <div style={{
      width,
      background: '#ffffff',
      borderRadius: 24,
      boxShadow: '0 30px 80px rgba(41, 82, 255, 0.18), 0 8px 24px rgba(0,0,0,0.06)',
      overflow: 'hidden',
    }}>
      {/* Header row */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 22,
        padding: '32px 40px 24px 40px',
      }}>
        <div style={{
          width: 64, height: 64,
          background: iconBg,
          borderRadius: 14,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: ACCENT_RED, fontSize: 32,
        }}>
          {icon}
        </div>
        <div style={{ flex: 1 }}>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 28, fontWeight: 500, color: TEXT_PRIMARY,
            letterSpacing: '-0.01em',
          }}>
            {title}
          </div>
          {/* Faint underline-style placeholder line */}
          <div style={{
            height: 6, background: '#eef0f3',
            borderRadius: 3, marginTop: 10, width: 220,
          }} />
        </div>
      </div>
      {/* Body */}
      <div style={{ padding: '0 40px 36px 40px' }}>
        {children}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// TiltContainer — wraps any visual and applies a perspective tilt that
// eases in over the given window. `tiltT` is 0..1 progress.
// At tiltT=1: rotateY ~6°, rotateX ~3°, slight scale-down. At tiltT=0:
// flat (rotation 0). Lift/translate via `entry` (0..1).
// ────────────────────────────────────────────────────────────────────────
export function TiltContainer({ tiltT = 0, entry = 1, children }) {
  const ry = Easing.easeInOutCubic(tiltT) * -6;   // tilt right edge back
  const rx = Easing.easeInOutCubic(tiltT) * 3;    // tip top forward
  const sc = 1 - tiltT * 0.04;                     // slight contraction
  const lift = (1 - entry) * 80;                   // slide up on entry
  const op = entry;
  return (
    <div style={{
      perspective: 2000,
      transform: `translateY(${lift}px)`,
      opacity: op,
      willChange: 'transform, opacity',
    }}>
      <div style={{
        transform: `rotateY(${ry}deg) rotateX(${rx}deg) scale(${sc})`,
        transformOrigin: 'center center',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
      }}>
        {children}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// EmailRow — single row inside a FeatureCard's body. Avatar + name +
// title + faint snippet bar + optional right-side flame indicators.
// `entry` (0..1) drives the fade/slide-up reveal.
// ────────────────────────────────────────────────────────────────────────
export function EmailRow({
  avatar,                      // ReactNode (e.g. <LocalAvatar … />)
  name,
  role,                        // small muted line under name
  flames = 0,                   // 0..3 flame icons on the right
  entry = 1,
  dim = false,                 // true → render at lower opacity (queued/cold)
}) {
  const op = entry * (dim ? 0.45 : 1);
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 18,
      padding: '14px 6px',
      opacity: op,
      transform: `translateY(${(1 - entry) * 14}px)`,
      willChange: 'transform, opacity',
    }}>
      <div style={{ width: 56, height: 56, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
        {avatar}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 22, fontWeight: 500, color: ACCENT_BLUE,
          letterSpacing: '-0.01em',
        }}>
          {name}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 12, marginTop: 4,
        }}>
          <span style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 17, color: TEXT_PRIMARY,
          }}>
            {role}
          </span>
          <span style={{
            height: 6, flex: 1, maxWidth: 280,
            background: '#eef0f3', borderRadius: 3,
          }} />
        </div>
      </div>
      {flames > 0 && (
        <div style={{ display: 'flex', gap: 6, paddingRight: 4, alignItems: 'center' }}>
          {Array.from({ length: flames }).map((_, i) => (
            <span key={i} style={{
              width: 10, height: 10, borderRadius: '50%',
              background: ACCENT_BLUE,
              boxShadow: `0 0 10px ${ACCENT_BLUE}55`,
            }} />
          ))}
        </div>
      )}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// StepCard — small card with red header + Step N + body content. Used
// in pairs for the "step flow" (Pierre 47-49 s) — read step → draft step
// connected by a dashed line.
// ────────────────────────────────────────────────────────────────────────
export function StepCard({
  title,
  step,
  width = 360,
  children,
  entry = 1,
}) {
  return (
    <div style={{
      width,
      background: '#ffffff',
      borderRadius: 16,
      boxShadow: '0 18px 44px rgba(41, 82, 255, 0.20), 0 4px 12px rgba(0,0,0,0.06)',
      overflow: 'hidden',
      opacity: entry,
      transform: `translateY(${(1 - entry) * 30}px) scale(${0.95 + 0.05 * entry})`,
      willChange: 'transform, opacity',
    }}>
      <div style={{
        padding: '16px 22px',
        background: ACCENT_RED_HEADER,
        color: '#ffffff',
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <div style={{
          width: 36, height: 36,
          background: 'rgba(255,255,255,0.22)',
          borderRadius: 10,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 18,
        }}>
          ✈
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 500, letterSpacing: '-0.01em' }}>{title}</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 1 }}>Step {step}</div>
        </div>
      </div>
      <div style={{ padding: '20px 22px' }}>
        {children}
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// DashedConnector — horizontal dashed-line link with a small arc and a
// pulsing dot midway. `progress` 0..1 draws the line left→right.
// ────────────────────────────────────────────────────────────────────────
export function DashedConnector({ progress = 1, width = 180 }) {
  return (
    <div style={{
      position: 'relative',
      width, height: 64,
      flexShrink: 0,
    }}>
      {/* Arc curve from left card edge to right */}
      <svg width={width} height={64} viewBox={`0 0 ${width} 64`} style={{ overflow: 'visible' }}>
        <path
          d={`M 0 32 Q ${width / 2} -8 ${width} 32`}
          fill="none"
          stroke={ACCENT_RED}
          strokeWidth={2}
          strokeDasharray="8 8"
          pathLength={1}
          strokeDashoffset={1 - progress}
          style={{ transition: 'none' }}
        />
        <circle cx={0} cy={32} r={5} fill={ACCENT_RED} opacity={progress > 0 ? 1 : 0} />
        <circle cx={width} cy={32} r={5} fill={ACCENT_RED} opacity={progress > 0.6 ? 1 : 0} />
      </svg>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// BetterEmailCard — richer email card with avatar + sender + subject +
// real reply snippet (Pierre 53 s style — "Love the approach, I'm open
// to a quick chat" cards). Used in the gravity-drop "inbox cleared"
// scene where every email reads as a real reply, not a placeholder.
// ────────────────────────────────────────────────────────────────────────
export function BetterEmailCard({ avatar, name, subject, snippet, width = 460 }) {
  return (
    <div style={{
      width,
      background: '#ffffff',
      borderRadius: 16,
      boxShadow: '0 20px 50px rgba(41, 82, 255, 0.18), 0 4px 14px rgba(0,0,0,0.08)',
      padding: '18px 22px',
      display: 'flex', alignItems: 'center', gap: 16,
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: '50%',
        overflow: 'hidden', flexShrink: 0,
        position: 'relative',
      }}>
        {avatar}
        <span style={{
          position: 'absolute', right: -1, bottom: -1,
          width: 14, height: 14, borderRadius: '50%',
          background: '#34d399', border: '2px solid #ffffff',
        }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: 14, fontWeight: 500, color: TEXT_PRIMARY,
          letterSpacing: '-0.01em', marginBottom: 2,
        }}>
          {name}
        </div>
        {subject && (
          <div style={{ height: 5, background: '#eef0f3', borderRadius: 3, marginBottom: 6, width: 180 }} />
        )}
        <div style={{
          fontSize: 15, color: TEXT_PRIMARY, lineHeight: 1.35,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {snippet}
        </div>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// gravityDrop — physics helper. Given a card's start position (x,y in %
// of canvas), launch time `dropAt`, and current `t`, returns the
// transform offset (dx, dy, rot) for a gravity-driven fall.
//
//   gx, gy: current displacement in px (relative to start position)
//   gRot:   accumulated rotation in deg
//   blur:   px (motion blur scale, used by caller)
// ────────────────────────────────────────────────────────────────────────
export function gravityDrop({ t, dropAt, vx0 = 0, vy0 = -120, rotV = 60, g = 3200 }) {
  const lt = t - dropAt;
  if (lt <= 0) return { gx: 0, gy: 0, gRot: 0, fallen: 0 };
  // Position: x = vx0*lt; y = vy0*lt + 0.5*g*lt²
  const gx = vx0 * lt;
  const gy = vy0 * lt + 0.5 * g * lt * lt;
  const gRot = rotV * lt;
  // 0..1 progress for opacity/blur (1 = fully fallen)
  const fallen = clamp(lt / 0.85, 0, 1);
  return { gx, gy, gRot, fallen };
}

// ────────────────────────────────────────────────────────────────────────
// MessageBubble — Pierre-style floating message card: avatar + 1-2
// placeholder lines + a small "Send" red label in the corner. Used in
// FloatingCardSky to fill the canvas with "lots of repeated messages".
// ────────────────────────────────────────────────────────────────────────
export function MessageBubble({ avatar, width = 360, dim = false }) {
  return (
    <div style={{
      width,
      background: '#ffffff',
      borderRadius: 14,
      boxShadow: '0 14px 30px rgba(0,0,0,0.10), 0 2px 6px rgba(0,0,0,0.05)',
      padding: '14px 16px',
      display: 'flex', alignItems: 'center', gap: 12,
      opacity: dim ? 0.85 : 1,
    }}>
      <div style={{
        width: 40, height: 40, borderRadius: '50%',
        overflow: 'hidden', flexShrink: 0,
        position: 'relative',
      }}>
        {avatar}
        {/* Tiny green presence dot */}
        <span style={{
          position: 'absolute', right: -1, bottom: -1,
          width: 12, height: 12, borderRadius: '50%',
          background: '#34d399', border: '2px solid #ffffff',
        }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ height: 6, background: '#e7e9ec', borderRadius: 3, marginBottom: 6 }} />
        <div style={{ height: 6, background: '#e7e9ec', borderRadius: 3, width: '78%' }} />
      </div>
      <span style={{
        color: ACCENT_BLUE, fontSize: 13, fontWeight: 500,
        fontFamily: 'Inter, system-ui, sans-serif',
      }}>
        Send
      </span>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// FloatingCardSky — array of MessageBubble instances scattered with
// varied X/Y/rotation/scale to read as a 3D depth field of repeated
// outbound messages. `entry` (0..1) drives a unified fade-in plus a
// small parallax drift (each card has a deterministic dy offset that
// tweens to 0).
// ────────────────────────────────────────────────────────────────────────
export function FloatingCardSky({ avatars, entry = 1, count = 14 }) {
  // Deterministic placements — same seed always produces the same sky.
  const items = React.useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const r = (n) => {
        const x = Math.sin((i + 1) * 9301 + n * 49297) * 233280;
        return x - Math.floor(x);
      };
      return {
        x: 4 + r(1) * 92,                // 4..96 % of width
        y: 4 + r(2) * 92,                // 4..96 % of height
        rot: (r(3) - 0.5) * 14,          // -7..+7 deg
        scale: 0.72 + r(4) * 0.45,       // 0.72..1.17
        avatarIdx: Math.floor(r(5) * avatars.length),
        delay: r(6) * 0.6,               // 0..0.6 entry stagger
        dy: (r(7) - 0.5) * 80,           // -40..40 px parallax drift
      };
    });
  }, [count, avatars.length]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {items.map((it, i) => {
        const itEntry = clamp((entry - it.delay) / 0.40, 0, 1);
        const eased = Easing.easeOutCubic(itEntry);
        const drift = (1 - eased) * it.dy;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${it.x}%`, top: `${it.y}%`,
              transform: `translate(-50%, -50%) translateY(${drift}px) rotate(${it.rot}deg) scale(${it.scale})`,
              opacity: eased,
              willChange: 'transform, opacity',
            }}
          >
            <MessageBubble avatar={avatars[it.avatarIdx]} />
          </div>
        );
      })}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// PunchFrame — bold all-red headline with two decorative red dash bars
// (top-left + bottom-right). The text scales in (1.5× → 1.0×) with a
// sharp ease for the Pierre 54-56 s "Stop guessing" feel.
// ────────────────────────────────────────────────────────────────────────
export function PunchFrame({
  t,
  text,
  startAt = 0.20,
  fontSize = 200,
}) {
  const dt = clamp((t - startAt) / 0.55, 0, 1);
  const eased = Easing.easeOutQuart(dt);
  const dashesEntry = clamp((t - startAt - 0.05) / 0.50, 0, 1);
  const dashEased = Easing.easeOutCubic(dashesEntry);

  const dashStyle = (top, left, w, rot = 0) => ({
    position: 'absolute',
    top, left, width: w, height: 6,
    background: `linear-gradient(to right, ${ACCENT_RED}, ${ACCENT_RED}cc, ${ACCENT_RED}33)`,
    borderRadius: 3,
    transform: `rotate(${rot}deg) scaleX(${dashEased})`,
    transformOrigin: 'left center',
    opacity: dashEased,
  });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <div style={dashStyle('8%', '6%', 320)} />
      <div style={dashStyle('14%', '60%', 220)} />
      <div style={{ ...dashStyle('86%', '8%', 240), transformOrigin: 'left center' }} />
      <div style={dashStyle('92%', '55%', 360)} />

      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize,
        fontWeight: 400,                /* light, matches VaylensIntro */
        letterSpacing: '-0.03em',
        color: ACCENT_BLUE,
      }}>
        <span style={{
          opacity: eased,
          transform: `scale(${0.5 + 0.5 * eased + (1 - eased) * 1.0})`,
          willChange: 'transform, opacity',
        }}>
          {text}
        </span>
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────
// MorphingPhrase — Vaylens-style letter-flip morph (b10d8.mp4 42-44 s).
//
// Cycles through `phases: [{ text, at }, …]`. When the timeline crosses
// each phase's `at`, that phase becomes active and its letters flip in
// from rotateX(180°) → 0° with a per-letter stagger (~0.04 s each),
// creating the "scramble-into-readable" wave effect.
//
// Easing: easeInOutCubic on the rotation, easeOutQuart on opacity, so
// each letter pauses briefly at start, accelerates through the flip,
// and decelerates into final position. Same shape as the source.
// ────────────────────────────────────────────────────────────────────────
export function MorphingPhrase({
  t,
  phases,
  fontSize = 130,
  fontWeight = 700,
  color = '#ffffff',
  letterStagger = 0.04,
  flipDur = 0.45,
  fontFamily = 'Inter, system-ui, sans-serif',
  letterSpacing = '-0.025em',
}) {
  // Resolve current phase index by timeline.
  let phaseIdx = 0;
  for (let i = phases.length - 1; i >= 0; i--) {
    if (t >= phases[i].at) { phaseIdx = i; break; }
  }
  const phase = phases[phaseIdx];
  const localT = t - phase.at;

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily,
      fontSize,
      fontWeight,
      letterSpacing,
      color,
    }}>
      {/* Re-key the wrapper on phaseIdx so React unmounts/remounts when
          the phase changes — ensures each phase's flip-in plays from
          rotation 180°, not from whatever its previous final state was. */}
      <div key={phaseIdx} style={{
        whiteSpace: 'pre',
        perspective: 1200,
      }}>
        {phase.text.split('').map((ch, i) => {
          const letterStart = i * letterStagger;
          const wt = clamp((localT - letterStart) / flipDur, 0, 1);
          // Rotation: 180° at wt=0 (back face), 0° at wt=1 (front face).
          const rot = (1 - Easing.easeInOutCubic(wt)) * 180;
          // Opacity: fades in over the second half of the flip so the
          // letter is invisible during the edge-on moment.
          const op = Easing.easeOutQuart(clamp((wt - 0.35) / 0.65, 0, 1));
          // Tiny vertical lift while flipping for a bit of weight.
          const lift = (1 - wt) * 8;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                transform: `rotateX(${rot}deg) translateY(${lift}px)`,
                transformOrigin: 'center center',
                transformStyle: 'preserve-3d',
                opacity: op,
                willChange: 'transform, opacity',
              }}
            >
              {ch === ' ' ? ' ' : ch}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export const PIERRE_TOKENS = {
  WARM_BG_TOP, WARM_BG_BLOB_A, WARM_BG_BLOB_B,
  ACCENT_RED, ACCENT_RED_HEADER,
  TEXT_PRIMARY, TEXT_MUTED,
};
