// Floating Chaos — competitor reference (Chatbase-style chaos panel).
//
// This module is a *reference implementation* of the "many destructive-tinted
// query bubbles parallax-drift around a centred headline" panel pattern used
// by Chatbase and similar tools. It's preserved here so we can quickly drop
// it into any animation for an A/B comparison against our own treatment —
// the same way we keep `lib/intro-outro` for reusable framing scenes.
//
// USAGE
// ─────────────────────────────────────────────────────────────────────────
// import { FloatingChaosScene, FloatingBubble } from '@shared/components/competitor-refs/floating-chaos';
//
// // Quick drop-in (default 10-bubble billing/refund chorus + 3-line headline):
// <Sprite start={4} end={9}>
//   <FloatingChaosScene />
// </Sprite>
//
// // Custom headline + custom bubble field:
// <Sprite start={4} end={9}>
//   <FloatingChaosScene
//     bubbles={[ { text: '…', x: 20, y: 30, depth: 0, enterAt: 0.4, seed: 1, active: true }, … ]}
//     headline={[
//       [{ text: 'Too' }, { text: 'many' }],
//       [{ text: 'queries', color: 'hsl(var(--destructive))' }],
//     ]}
//     subtitle="Every one of them used to be a ticket. Not anymore."
//   />
// </Sprite>
//
// EXPORTS
// ─────────────────────────────────────────────────────────────────────────
//   FloatingBubble       — single bubble with parallax drift + enter/exit
//   FloatingBubbleField  — array → FloatingBubble grid
//   FloatingChaosScene   — the full scene (field + vignette + headline + sub)
//   DEFAULT_BUBBLES      — the 10-bubble preset used in our stripe-actions
//                          competitor parity panel; export so other scenes
//                          can extend or remix it.
//
// NOTES
// ─────────────────────────────────────────────────────────────────────────
// • Color treatment is destructive-red (the competitor's signature). Don't
//   use this pattern for "ours" beats — it reads as their identity.
// • Depths 0/1/2 control size, opacity, and drift amplitude; mix all three
//   in any custom bubble list to keep the parallax illusion intact.
// • Ships its own StaggeredHeadline + FadeInLine so this file is fully
//   self-contained — you can drop it into any animation without pulling
//   stripe-actions atoms along for the ride.

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';

// Stable pseudo-random — same `seed` returns the same value across renders
// so per-bubble drift phases don't flicker.
function rand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

// FloatingBubble — a question chip with an entrance (slide + fade) and a
// continuous parallax drift driven by sin/cos of localTime × seed.
//
// `depth` (0 = foreground, 1 = midground, 2 = background) controls size,
// opacity, and drift amplitude — closer bubbles read crisper and brighter,
// farther ones drift wider but read fainter, sells depth.
//
// `active` flips the bubble to the loud destructive treatment (the
// competitor's "this is a problem!" red); inactive bubbles are softer pinks.
export function FloatingBubble({
  text,
  x, y,             // home position (% of canvas)
  rotate = 0,
  depth = 0,
  enterAt = 0,
  seed = 1,
  active = false,
}) {
  const { localTime, duration } = useSprite();

  // Entrance: 0 → 1 over 0.55s.
  const enter = Easing.easeOutBack(clamp((localTime - enterAt) / 0.55, 0, 1));

  // Exit: last 0.6s of the sprite.
  const exitStart = duration - 0.6;
  const exit = clamp((localTime - exitStart) / 0.6, 0, 1);

  // Continuous drift — sin/cos with depth-scaled amplitude. Bigger amplitude
  // for background bubbles (parallax illusion).
  const driftAmp = depth === 0 ? 6 : depth === 1 ? 12 : 20;
  const driftPeriodX = 5 + rand(seed) * 2;
  const driftPeriodY = 4 + rand(seed + 7) * 2;
  const dx = Math.sin((localTime / driftPeriodX) * Math.PI * 2 + rand(seed + 11) * 6) * driftAmp;
  const dy = Math.cos((localTime / driftPeriodY) * Math.PI * 2 + rand(seed + 13) * 6) * driftAmp * 0.7;

  // Tilt wobble (only foreground bubbles, very subtle).
  const wobble = depth === 0 ? Math.sin((localTime / 3) * Math.PI * 2 + seed) * 1.2 : 0;

  const enterOffsetY = (1 - enter) * 36;
  const enterOffsetX = (1 - enter) * rand(seed + 23) * 60;
  const enterScale = 0.7 + 0.3 * enter;

  const opacityByDepth = depth === 0 ? 1 : depth === 1 ? 0.85 : 0.6;
  const opacity = (1 - exit) * enter * opacityByDepth;

  // Color treatment — destructive red, intensity falls with depth.
  const tone = active
    ? { bg: 'hsl(var(--destructive))', fg: 'hsl(var(--destructive-foreground, 0 0% 100%))', border: 'hsl(var(--destructive))' }
    : depth === 0
      ? { bg: 'hsl(0 85% 96%)',     fg: 'hsl(0 75% 42%)',     border: 'hsl(0 75% 75% / 0.6)' }
      : depth === 1
        ? { bg: 'hsl(0 85% 97%)',   fg: 'hsl(0 65% 50%)',     border: 'hsl(0 70% 80% / 0.5)' }
        : { bg: 'hsl(var(--card))', fg: 'hsl(0 50% 60%)',     border: 'hsl(0 60% 85% / 0.5)' };

  // Typography + padding scale with depth — type tokens come from main.css
  // so weight / line-height / tracking stay inside the design system.
  const typeCls = depth === 0
    ? 'text-body-lg font-semibold'
    : depth === 1
      ? 'text-body font-semibold'
      : 'text-body-sm font-medium';
  const padX = depth === 0 ? 22 : depth === 1 ? 18 : 14;
  const padY = depth === 0 ? 11 : depth === 1 ? 9  : 7;

  return (
    <div
      className={typeCls}
      style={{
        position: 'absolute',
        left: `${x}%`, top: `${y}%`,
        transform: `translate(-50%, -50%) translate(${dx + enterOffsetX}px, ${dy + enterOffsetY}px) rotate(${rotate + wobble}deg) scale(${enterScale})`,
        opacity,
        pointerEvents: 'none',
        background: tone.bg,
        color: tone.fg,
        border: `1px solid ${tone.border}`,
        borderRadius: 9999,
        padding: `${padY}px ${padX}px`,
        whiteSpace: 'nowrap',
        boxShadow: depth === 0
          ? 'var(--shadow-md), var(--rim-light)'
          : depth === 1
            ? 'var(--shadow-sm)'
            : 'none',
        cornerShape: 'squircle',
        WebkitCornerShape: 'squircle',
      }}
    >
      {text}
    </div>
  );
}

// Word-stagger headline — words land one-by-one with easeOutExpo. Self-
// contained so this lib can be dropped into any animation without pulling
// scene-local atoms.
function StaggeredHeadline({
  lines,
  startAt = 0,
  exitAt = null,
  typeClass = 'text-display font-semibold',
}) {
  const { localTime } = useSprite();
  const exit = exitAt != null
    ? Easing.easeInQuad(clamp((localTime - exitAt) / 0.5, 0, 1))
    : 0;

  return (
    <div className={`flex flex-col items-center text-center ${typeClass}`}>
      {lines.map((line, li) => (
        <div key={li} className="flex justify-center flex-wrap" style={{ gap: '0.28em' }}>
          {line.map((w, wi) => {
            const wordStart = startAt + (w.delay ?? li * 0.18 + wi * 0.05);
            const p = Easing.easeOutExpo(clamp((localTime - wordStart) / 0.55, 0, 1));
            const opacity = p * (1 - exit);
            const ty = (1 - p) * 18 - exit * 12;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  color: w.color ?? 'hsl(var(--foreground))',
                  opacity,
                  transform: `translateY(${ty}px)`,
                  willChange: 'transform, opacity',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function FadeInLine({ children, appearAt, exitAt, ...style }) {
  const { localTime } = useSprite();
  const enter = Easing.easeOutQuad(clamp((localTime - appearAt) / 0.5, 0, 1));
  const exit = exitAt != null ? clamp((localTime - exitAt) / 0.45, 0, 1) : 0;
  return (
    <div
      style={{
        opacity: enter * (1 - exit),
        transform: `translateY(${(1 - enter) * 12 + exit * 8}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// Soft radial vignette — lifts the headline out of the bubble field so the
// centre column doesn't compete with floating chips.
function ChaosVignette() {
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(60% 50% at 50% 48%, hsl(var(--background)) 0%, hsl(var(--background) / 0) 70%)',
        pointerEvents: 'none',
      }}
    />
  );
}

// Default 10-bubble billing/refund chorus — positions hand-tuned (% of
// canvas) so the chips read as scattered but never collide with the centre
// title column. Exported so consumers can extend or remix it.
export const DEFAULT_BUBBLES = [
  { text: "What's my next charge?",       x: 14, y: 22, rotate: -3,  depth: 0, enterAt: 0.55, seed: 1, active: true },
  { text: 'Send me my last invoice',      x: 84, y: 18, rotate: 2,   depth: 0, enterAt: 0.65, seed: 2, active: true },
  { text: 'Refund the extra one',         x: 88, y: 56, rotate: -2,  depth: 0, enterAt: 0.95, seed: 3, active: true },
  { text: 'Cancel my subscription',       x: 12, y: 60, rotate: 3,   depth: 0, enterAt: 1.05, seed: 4, active: true },
  { text: 'Can I switch to monthly?',     x: 72, y: 78, rotate: 1.5, depth: 1, enterAt: 1.25, seed: 5 },
  { text: 'Update my billing address',    x: 28, y: 82, rotate: -2,  depth: 1, enterAt: 1.35, seed: 6 },
  { text: 'Charge me less please',        x: 6,  y: 40, rotate: -4,  depth: 2, enterAt: 1.55, seed: 7 },
  { text: 'What plan am I on?',           x: 94, y: 38, rotate: 4,   depth: 2, enterAt: 1.65, seed: 8 },
  { text: 'I want to downgrade',          x: 22, y: 8,  rotate: 1,   depth: 1, enterAt: 1.85, seed: 9 },
  { text: 'Receipt for last month?',      x: 78, y: 6,  rotate: -2,  depth: 2, enterAt: 1.95, seed: 10 },
];

// Default headline + subtitle — the "Too many customer queries about
// billing?" framing the original panel ships with.
export const DEFAULT_HEADLINE = [
  [{ text: 'Too' }, { text: 'many' }],
  [
    { text: 'customer', color: 'hsl(var(--destructive))' },
    { text: 'queries',  color: 'hsl(var(--destructive))' },
  ],
  [{ text: 'about' }, { text: 'billing?' }],
];
export const DEFAULT_SUBTITLE = (
  <>
    Every one of them used to be a ticket.{' '}
    <strong style={{ color: 'hsl(var(--foreground))' }}>Not anymore.</strong>
  </>
);

// FloatingBubbleField — render an array of bubble configs as drift chips.
// Useful when you want the bubble grid without the headline / vignette
// (e.g. layering bubbles around your own custom centre piece).
export function FloatingBubbleField({ bubbles = DEFAULT_BUBBLES }) {
  return (
    <>
      {bubbles.map((b, i) => <FloatingBubble key={i} {...b} />)}
    </>
  );
}

// FloatingChaosScene — the full panel: drift field + vignette + word-
// stagger headline + late-fade subtitle. Drop it into a Sprite for the
// competitor parity beat.
export function FloatingChaosScene({
  bubbles = DEFAULT_BUBBLES,
  headline = DEFAULT_HEADLINE,
  subtitle = DEFAULT_SUBTITLE,
  headlineExitAt = 4.5,
  subtitleAppearAt = 3.6,
  subtitleExitAt = 4.5,
}) {
  return (
    <div className="theme canvas-atmosphere absolute inset-0 overflow-hidden" data-theme="light">
      <FloatingBubbleField bubbles={bubbles} />
      <ChaosVignette />

      <div className="absolute inset-0 flex items-center justify-center px-12">
        <div className="flex flex-col items-center gap-8" style={{ position: 'relative', zIndex: 1 }}>
          <StaggeredHeadline
            startAt={0}
            exitAt={headlineExitAt}
            typeClass="text-display font-semibold"
            lines={headline}
          />
          {subtitle ? (
            <FadeInLine appearAt={subtitleAppearAt} exitAt={subtitleExitAt}>
              <p
                className="text-body-lg font-normal text-center"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                {subtitle}
              </p>
            </FadeInLine>
          ) : null}
        </div>
      </div>
    </div>
  );
}
