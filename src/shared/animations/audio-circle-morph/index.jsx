// Audio Circle Morph — measured from xdownloader.com_family_74ddc.mp4
// (clip-audio-circle.mp4 = original 5.3s–9.0s).
//
// Sequence:
//   Phase A — "Recording…" UI: a hairline ring with a cyan progress
//     arc filling clockwise from 12 o'clock; a centered waveform pulses;
//     "Recording…" label sits below.
//   Phase B — circle morphs into a horizontal pill bubble. Centroid-
//     traced bbox over 13 frames (f094 → f107):
//        W:  322 → 372 → 404 → 436 → 478 → 484 → 510 → 520
//        H:  340 → 304 → 268 → 186 → 162 → 138 → 120 → 116
//     Original time: 1.32s → 1.49s — ~170 ms total. The squish is
//     vertical; width swells laterally while height collapses. bbox
//     center also rises ~35 px (from 386 → 350), because the
//     "Recording…" text under the circle disappears during the morph
//     and stops pulling the centroid down.
//   Phase C — pill settles as a play / waveform / "12s" audio bubble.
//
// All numbers below are scaled from the 720×720 reference into the
// stage's 1080×1080 working frame via S = 1080/720 = 1.5.
import React from 'react';
import { Stage, useTime, Easing, clamp } from '@lib/stage';

const W = 1080, H = 1080;
const S = W / 720;
const px = (n) => n * S;

const CYAN     = '#1FB1F4';
const RING_GR  = 'rgba(0,0,0,0.06)';

// Phase timing (in seconds).
const T_RECORD_END  = 1.40;   // arc finishes filling, morph begins
const T_MORPH_END   = 1.70;   // pill fully formed — 0.30s morph
const T_REPLY_START = 2.00;   // cyan pill starts rising; gray reply pill
                              // begins fading in below it (matches f120→f140
                              // of the slomo, original time ≈ 0.20s after morph)
const T_REPLY_END   = 2.30;   // both pills settled
const T_LOOP        = 3.30;

// Reply (gray text) pill geometry — sits below the cyan voice-note.
// Sized for "Sounds great!" rather than the wider audio-track layout, so
// the bubble is shorter than the original f150 reference.
const REPLY_CX  = px(290);
const REPLY_CY  = px(440);
const REPLY_W   = px(360);
const REPLY_H   = px(96);
const RAISED_CY = px(280);     // cyan pill rises from 350 to here

// Reference settle position of the pill (bbox center), scaled.
const PILL_CX = px(360);
const PILL_CY = px(350);
// Pill final dimensions from settled frames (~520×116).
const PILL_W  = px(520);
const PILL_H  = px(116);
// Circle initial dimensions (the recording UI ring).
const CIRC_W  = px(322);
const CIRC_H  = px(340);
// Circle bbox center sat at ~(409, 386) before morph — so the pill
// center is offset UP-LEFT by (~-49, ~-36) relative to the circle.
const CIRC_CX = px(409);
const CIRC_CY = px(386);

function progress(t, start, end) {
  return clamp((t - start) / (end - start), 0, 1);
}

// Rounded-triangle (squircle-style) play-icon path. The reference's play
// glyph isn't a sharp triangle with a single round-join — its corners
// have a real radius, which reads as a "squircle triangle" (bezier
// cap on every corner instead of a stroked-join hack). Build it as a
// path: line along an edge, quadratic curve through the corner, line
// along the next edge.
//
//   p1, p2, p3 = triangle vertices (clockwise: top-left, right tip, bottom-left)
//   r          = corner radius
function roundedTrianglePath(p1, p2, p3, r) {
  const cap = ([ax, ay], [bx, by]) => {
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy);
    return [ax + (dx / len) * r, ay + (dy / len) * r];
  };
  const a1 = cap(p1, p2);          // start, in along p1→p2
  const a2 = cap(p2, p1);           // arrive, in along p2→p1 (= near p2 from p1 side)
  const b1 = cap(p2, p3);
  const b2 = cap(p3, p2);
  const c1 = cap(p3, p1);
  const c2 = cap(p1, p3);
  return [
    `M ${a1[0]} ${a1[1]}`,
    `L ${a2[0]} ${a2[1]}`,
    `Q ${p2[0]} ${p2[1]} ${b1[0]} ${b1[1]}`,
    `L ${b2[0]} ${b2[1]}`,
    `Q ${p3[0]} ${p3[1]} ${c1[0]} ${c1[1]}`,
    `L ${c2[0]} ${c2[1]}`,
    `Q ${p1[0]} ${p1[1]} ${a1[0]} ${a1[1]}`,
    'Z',
  ].join(' ');
}

// rgb-lerp two hex colors. Used so the morph shape glides from white
// (recording state, no fill) through pale cyan into solid cyan, mirroring
// how the reference's interior tint ramps continuously during the squish.
function lerpColor(c1, c2, t) {
  const hx = (c) => {
    const v = parseInt(c.replace('#', ''), 16);
    return [(v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff];
  };
  const [r1, g1, b1] = hx(c1);
  const [r2, g2, b2] = hx(c2);
  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

// SVG arc path from angle 0 (top) to `degrees`, clockwise, on a circle
// of given radius centered at (cx, cy).
function arcPath(cx, cy, r, degrees) {
  const rad = (deg) => (deg - 90) * (Math.PI / 180);
  const sx = cx + r * Math.cos(rad(0));
  const sy = cy + r * Math.sin(rad(0));
  const ex = cx + r * Math.cos(rad(degrees));
  const ey = cy + r * Math.sin(rad(degrees));
  const large = degrees > 180 ? 1 : 0;
  return `M ${sx} ${sy} A ${r} ${r} 0 ${large} 1 ${ex} ${ey}`;
}

// Waveform — 9 vertical bars of varying heights that pulse with `t`.
function Waveform({ x, y, height, scale = 1, color = CYAN, alpha = 1 }) {
  const bars = [0.25, 0.55, 0.85, 0.45, 1.0, 0.55, 0.85, 0.4, 0.25];
  const time = useTime();
  const gap = 8 * scale;
  const barW = 6 * scale;
  const totalW = bars.length * barW + (bars.length - 1) * gap;
  return (
    <g transform={`translate(${x - totalW / 2}, ${y})`} opacity={alpha}>
      {bars.map((h, i) => {
        const wobble = 0.85 + 0.15 * Math.sin(time * 6 + i * 0.7);
        const bh = height * h * wobble;
        return (
          <rect
            key={i}
            x={i * (barW + gap)}
            y={-bh / 2}
            width={barW}
            height={bh}
            rx={barW / 2}
            fill={color}
          />
        );
      })}
    </g>
  );
}

// The morphing shape — TWO overlapping shapes during transition, not
// a single interpolating rect. Inspecting f091 of the slomo reveals:
//
//   • the circle's hairline outline stays put (it's a separate stroked
//     shape that just fades),
//   • a pale-cyan PILL emerges *underneath* it at near-final dimensions,
//     extending past the circle laterally,
//   • where the two shapes' edges overlap, you can see a "striped"
//     border — the user's Venn-diagram sketch (Image #2) captures it
//     exactly.
//
// A single tweened rect can't produce that layered border because it
// has only one edge at any moment. So we render both shapes during the
// morph and let their boundaries overlay.
function MorphingShape({ t }) {
  // Phase A — recording: pure white circle, no pill yet.
  if (t < T_RECORD_END) {
    return (
      <circle
        cx={CIRC_CX} cy={CIRC_CY} r={CIRC_W / 2}
        fill="#fff"
      />
    );
  }
  // Phase C — settled pill (with rise during reply phase).
  if (t >= T_MORPH_END) {
    const pRise = clamp(progress(t, T_REPLY_START, T_REPLY_END), 0, 1);
    const cy = PILL_CY + (RAISED_CY - PILL_CY) * Easing.easeOutCubic(pRise);
    return (
      <rect
        x={PILL_CX - PILL_W / 2} y={cy - PILL_H / 2}
        width={PILL_W} height={PILL_H} rx={PILL_H / 2}
        fill={CYAN}
      />
    );
  }
  // Phase B — morph: circle (fading) + pill (growing in from ~70% scale).
  // Both rendered at full geometry; their alphas crossfade. The pill's
  // width starts shorter than its final value so the lateral protrusion
  // past the circle grows progressively, which is what drives the
  // overlapping-borders look between f088 and f098.
  const p = progress(t, T_RECORD_END, T_MORPH_END);
  const e = Easing.easeOutCubic(p);
  const circleAlpha = 1 - e;
  const pillAlpha = e;
  const pillScaleW = 0.62 + 0.38 * e;        // 62% → 100% of final width
  const pillH = CIRC_H + (PILL_H - CIRC_H) * e;
  const pillW = PILL_W * pillScaleW;
  const pillCX = CIRC_CX + (PILL_CX - CIRC_CX) * e;
  const pillCY = CIRC_CY + (PILL_CY - CIRC_CY) * e;
  const pillFill = lerpColor('#ffffff', CYAN, e);
  return (
    <g>
      {/* circle — same primitive as Phase A, alpha-fading */}
      <circle
        cx={CIRC_CX} cy={CIRC_CY} r={CIRC_W / 2}
        fill="#fff" opacity={circleAlpha}
      />
      {/* pill emerging behind/around it */}
      <rect
        x={pillCX - pillW / 2} y={pillCY - pillH / 2}
        width={pillW} height={pillH} rx={pillH / 2}
        fill={pillFill} opacity={pillAlpha}
      />
    </g>
  );
}

function Scene() {
  const time = useTime();
  const t = time % T_LOOP;

  // Phase A — progress arc fills clockwise during the recording phase.
  const arcP = progress(t, 0, T_RECORD_END);
  const arcDegrees = arcP * 358;
  const arcVisible = t < T_RECORD_END + 0.08;
  const arcAlpha = clamp(1 - progress(t, T_RECORD_END, T_RECORD_END + 0.15), 0, 1);

  // "Recording…" text fades out as the morph starts.
  const recAlpha = clamp(1 - progress(t, T_RECORD_END - 0.10, T_RECORD_END + 0.10), 0, 1);

  // Hairline ring stays visible deep into the morph — in the reference
  // it's still a faint outline at f094-f096 while the pill emerges
  // beneath, producing the layered "two-border" look. Only fully gone
  // around f098.
  const ringAlpha = clamp(1 - progress(t, T_RECORD_END + 0.10, T_MORPH_END - 0.05), 0, 1);

  // Cyan recording-waveform fades during the first third of the morph.
  const recWaveAlpha = clamp(1 - progress(t, T_RECORD_END, T_RECORD_END + 0.15), 0, 1);

  // Pill content (play, white waveform, "12s") fades in once the shape
  // has cleared its peak (around p≈0.3), so the icons appear inside the
  // already-mostly-pill silhouette rather than during the squish.
  const pillContentAlpha = clamp(progress(t, T_RECORD_END + 0.10, T_MORPH_END - 0.05), 0, 1);

  // Cyan-pill rise during reply phase — same curve as MorphingShape.
  const pRise = clamp(progress(t, T_REPLY_START, T_REPLY_END), 0, 1);
  const pillCY = PILL_CY + (RAISED_CY - PILL_CY) * Easing.easeOutCubic(pRise);

  // Gray reply pill fades + slides up from below as the cyan rises.
  const replyAlpha = Easing.easeOutCubic(pRise);
  const replyDY = (1 - Easing.easeOutCubic(pRise)) * px(40);   // slides up 40 ref-px

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff' }}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {/* Hairline ring background — drawn behind everything during Phase A. */}
        <circle
          cx={CIRC_CX} cy={CIRC_CY} r={CIRC_W / 2}
          fill="none" stroke={RING_GR} strokeWidth={px(2)}
          opacity={ringAlpha}
        />

        {/* Morphing primary shape (circle fill → pill fill). */}
        <MorphingShape t={t} />

        {/* Progress arc — clockwise, cyan, on the ring's path. */}
        {arcVisible && (
          <path
            d={arcPath(CIRC_CX, CIRC_CY, CIRC_W / 2, arcDegrees)}
            stroke={CYAN}
            strokeWidth={px(5)}
            strokeLinecap="round"
            fill="none"
            opacity={arcAlpha}
          />
        )}

        {/* Waveform during Phase A (cyan, in the white circle). */}
        {recWaveAlpha > 0 && (
          <Waveform
            x={CIRC_CX} y={CIRC_CY} height={px(60)}
            scale={S} color={CYAN} alpha={recWaveAlpha}
          />
        )}

        {/* Pill content — play triangle, white waveform, "12s" label. */}
        {pillContentAlpha > 0 && (
          <g opacity={pillContentAlpha}>
            {/* play icon — wider, with proper squircle (rounded-triangle)
                corners built into the path itself. Bigger than the prior
                iteration to match the reference's chunky iconography. */}
            {(() => {
              const px0 = PILL_CX - PILL_W / 2 + px(72);
              const py0 = pillCY;
              const sz = px(30);
              const p1 = [px0 - sz * 0.45, py0 - sz];
              const p2 = [px0 + sz * 0.95, py0];
              const p3 = [px0 - sz * 0.45, py0 + sz];
              return (
                <path
                  d={roundedTrianglePath(p1, p2, p3, px(8))}
                  fill="#fff"
                />
              );
            })()}
            {/* white waveform inside the pill */}
            <Waveform
              x={PILL_CX + px(10)} y={pillCY} height={px(50)}
              scale={S * 0.9} color="#fff" alpha={1}
            />
            {/* "12s" label on the right */}
            <text
              x={PILL_CX + PILL_W / 2 - px(60)} y={pillCY + px(10)}
              fill="#fff" fontFamily="-apple-system, system-ui, sans-serif"
              fontWeight={600} fontSize={px(28)} textAnchor="middle"
            >
              12s
            </text>
          </g>
        )}

        {/* Text reply pill — gray, iMessage-style received bubble with
            a tail droplet at its bottom-left. The first message is the
            cyan voice-note above; this one is the *text* response back. */}
        {replyAlpha > 0 && (
          <g
            opacity={replyAlpha}
            transform={`translate(0, ${replyDY})`}
          >
            <rect
              x={REPLY_CX - REPLY_W / 2}
              y={REPLY_CY - REPLY_H / 2}
              width={REPLY_W} height={REPLY_H} rx={REPLY_H / 2}
              fill="#ECECEC"
            />
            {/* tail droplet at bottom-left */}
            <circle
              cx={REPLY_CX - REPLY_W / 2 + px(20)}
              cy={REPLY_CY + REPLY_H / 2 + px(12)}
              r={px(10)} fill="#ECECEC"
            />
            <text
              x={REPLY_CX} y={REPLY_CY + px(12)}
              fill="#222" fontFamily="-apple-system, system-ui, sans-serif"
              fontWeight={500} fontSize={px(34)} textAnchor="middle"
              letterSpacing="-0.005em"
            >
              Sounds great!
            </text>
          </g>
        )}
      </svg>

      {/* "Recording…" label — sits below the circle, fades out at morph. */}
      {recAlpha > 0 && (
        <div style={{
          position: 'absolute',
          left: 0, right: 0,
          top: CIRC_CY + CIRC_H / 2 + px(40),
          textAlign: 'center',
          color: CYAN,
          fontFamily: '-apple-system, system-ui, sans-serif',
          fontWeight: 500,
          fontSize: px(28),
          letterSpacing: '0.01em',
          opacity: recAlpha,
        }}>
          Recording…
        </div>
      )}
    </div>
  );
}

export default function AudioCircleMorph() {
  return (
    <Stage
      width={W}
      height={H}
      duration={T_LOOP}
      background="#fff"
      persistKey="studio-component-audio-circle-morph"
    >
      <Scene />
    </Stage>
  );
}
