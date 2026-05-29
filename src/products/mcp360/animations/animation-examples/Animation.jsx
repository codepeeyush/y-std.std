// Card Linear Product Showcase
// Intro 0–1.35s | Focus 1.35–5s | Outro 5–7s
//
// Performance contract:
//   - All 6 grid cards always in DOM (no mount/unmount per frame)
//   - DOM size is constant (CARD_W × CARD_H). All visual sizing via transform scale.
//   - Positions via transform translate, never via left/top (no layout reflow)
//   - will-change: transform, opacity on every card wrapper

import React from 'react';
import { Stage, Sprite, useSprite, Easing, clamp } from '@lib/stage';

// ── Constants ─────────────────────────────────────────────────────────────────
const DURATION = 7.0;
const W = 1920;
const H = 1080;
const CX = W / 2;
const CY = H / 2;

const PRODUCTS = [
  { emoji: '📱', label: 'App UI',     sub: 'Mobile',     color: '#3B82F6' },
  { emoji: '👜', label: 'Wallet',     sub: 'Leather',    color: '#7C3AED' },
  { emoji: '✨', label: 'Serum',      sub: 'Beauty',     color: '#EC4899' },
  { emoji: '💍', label: 'Ring',       sub: 'Jewelry',    color: '#F59E0B' },
  { emoji: '🎧', label: 'AirPods',    sub: 'Audio',      color: '#10B981' },
  { emoji: '📦', label: 'Power Bank', sub: 'Accessory',  color: '#6366F1' },
];

// Fixed card dimensions — never change in the DOM
const CARD_W   = 258;
const CARD_H   = 278;
const CARD_HW  = CARD_W / 2;
const CARD_HH  = CARD_H / 2;
const CARD_GAP = 34;
const GRID_L   = (W - 3 * CARD_W - 2 * CARD_GAP) / 2;
const GRID_T   = (H - 2 * CARD_H - CARD_GAP) / 2;

// Pre-compute grid center positions (cx, cy of each card)
const GRID_CX = Array.from({ length: 6 }, (_, i) =>
  GRID_L + (i % 3) * (CARD_W + CARD_GAP) + CARD_HW
);
const GRID_CY = Array.from({ length: 6 }, (_, i) =>
  GRID_T + Math.floor(i / 3) * (CARD_H + CARD_GAP) + CARD_HH
);

// Fan-out deltas, rotations, and per-card stagger delays.
// Cards peel off one by one (card[2] = hero, immediate; others peel outward).
const FAN_DELTA = [
  { dx: -130, dy: -75,  rot: -11, delay: 0.10 },
  { dx:  -65, dy: -38,  rot:  -5, delay: 0.05 },
  { dx:    0, dy:   0,  rot:   0, delay: 0.00 },  // hero
  { dx:   65, dy:  38,  rot:   5, delay: 0.05 },
  { dx:  130, dy:  75,  rot:  10, delay: 0.10 },
  { dx:  170, dy: 108,  rot:  14, delay: 0.16 },
];

// Spotlight: card[3] (Ring) is featured at a larger scale
const SPOT_IDX  = 3;
const SPOT_SX   = 340 / CARD_W;   // scale relative to CARD_W
const SPOT_SY   = 368 / CARD_H;
const SIDE_SX   = 194 / CARD_W;
const SIDE_SY   = 214 / CARD_H;

// 5 side-slot center positions for non-featured cards during spotlight
const SIDE_SLOTS = [
  { cx: 296  + 194/2, cy: 300  + 214/2 },
  { cx: 296  + 194/2, cy: 548  + 214/2 },
  { cx: 1430 + 194/2, cy: 300  + 214/2 },
  { cx: 1430 + 194/2, cy: 548  + 214/2 },
  null,
];

// Reel card scale factors
const REEL_W  = 380;
const REEL_H  = 416;
const REEL_SX = REEL_W / CARD_W;
const REEL_SY = REEL_H / CARD_H;
const REEL_CX = CX;
const REEL_CY = CY - 18;

// Pre-compute fixed ProductCard styles (no dynamic sizing → React.memo is fully effective)
const PC_RADIUS    = Math.round(CARD_W * 0.092);
const PC_BOX       = Math.round(CARD_W * 0.58);
const PC_BOX_R     = Math.round(PC_BOX * 0.22);
const PC_EMOJI     = Math.round(CARD_W * 0.195);
const PC_LABEL     = Math.round(CARD_W * 0.077);
const PC_SUB       = Math.round(CARD_W * 0.060);
const PC_GAP       = Math.round(CARD_W * 0.048);

// ── Helpers ───────────────────────────────────────────────────────────────────
function lerp(a, b, t) { return a + (b - a) * t; }

// Build a transform string that:
//   1. translates to card center (cx, cy)
//   2. rotates
//   3. scales
//   4. offsets back to top-left
// This keeps rotation/scale origin at the card's visual center.
function cardTransform(cx, cy, rot, sx, sy) {
  return `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)},${sy.toFixed(4)}) translate(${-CARD_HW}px,${-CARD_HH}px)`;
}

// ── ProductCard ───────────────────────────────────────────────────────────────
// Props never change for the 6 persistent grid cards, so React.memo is maximally
// effective — the card interior never re-renders during the animation.
const ProductCard = React.memo(function ProductCard({ product }) {
  return (
    <div style={{
      width: CARD_W, height: CARD_H,
      background: '#fff',
      border: '1.5px solid rgba(0,0,0,0.065)',
      borderRadius: PC_RADIUS,
      boxShadow: '0 8px 40px rgba(0,0,0,0.09), 0 2px 8px rgba(0,0,0,0.05)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: PC_GAP,
      overflow: 'hidden',
      userSelect: 'none',
    }}>
      <div style={{
        width: PC_BOX, height: PC_BOX,
        borderRadius: PC_BOX_R,
        background: `${product.color}14`,
        border: `1.5px solid ${product.color}28`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: PC_EMOJI,
        lineHeight: 1,
      }}>
        {product.emoji}
      </div>
      <div style={{ textAlign: 'center', padding: '0 12px' }}>
        <div style={{
          fontSize: PC_LABEL, fontWeight: 700, color: '#0f172a',
          lineHeight: 1.2, fontFamily: '"Geist", Inter, system-ui, sans-serif',
        }}>
          {product.label}
        </div>
        <div style={{
          fontSize: PC_SUB, color: '#94a3b8', marginTop: 4,
          lineHeight: 1, fontFamily: '"Geist", Inter, system-ui, sans-serif',
        }}>
          {product.sub}
        </div>
      </div>
    </div>
  );
});

// Reel card is the same visual but at a larger scale — still same DOM size.
const ReelCard = React.memo(function ReelCard({ product }) {
  return <ProductCard product={product} />;
});

// ── Main animation ─────────────────────────────────────────────────────────────
function CardAnimation() {
  const { localTime: lt } = useSprite();

  const inSpot  = lt >= 1.50 && lt < 2.20;
  const inReel  = lt >= 2.20 && lt < 5.00;
  const inOutro = lt >= 5.00;

  // ── Reel ──────────────────────────────────────────────────────────────────
  const REEL_ITEM_DUR = (5.00 - 2.20) / PRODUCTS.length;
  const reelElapsed   = inReel ? lt - 2.20 : 0;
  const reelIdxRaw    = reelElapsed / REEL_ITEM_DUR;
  const reelIdx       = Math.min(Math.floor(reelIdxRaw), PRODUCTS.length - 1);
  const reelFrac      = reelIdxRaw - Math.floor(Math.min(reelIdxRaw, PRODUCTS.length - 0.001));
  const prevReelIdx   = (reelIdx - 1 + PRODUCTS.length) % PRODUCTS.length;
  const reelSlideIn   = Easing.easeOutCubic(clamp(reelFrac / 0.28, 0, 1));
  const reelSlideOut  = Easing.easeInCubic(clamp((reelFrac - 0.70) / 0.28, 0, 1));

  // ── Phase progress ─────────────────────────────────────────────────────────
  const spotP    = Easing.easeInOutCubic(clamp((lt - 1.50) / 0.55, 0, 1));
  const endFadeP = Easing.easeInCubic(clamp((lt - 6.55) / 0.45, 0, 1));

  // Hero P0 — card[2] fades + scales in (no 3D tilt — avoids expensive composite path)
  const heroInP = Easing.easeOutCubic(clamp(lt / 0.36, 0, 1));

  // ── Per-card transforms ────────────────────────────────────────────────────
  const cardProps = PRODUCTS.map((_, i) => {
    const fd = FAN_DELTA[i];

    // Per-card fan: each card has its own eased progress + stagger delay.
    // Cards peel off one by one instead of all bursting out simultaneously.
    const fanStart = 0.28 + fd.delay;
    const fanCardP = Easing.easeOutCubic(clamp((lt - fanStart) / 0.46, 0, 1));

    // Staggered cascade to grid — delay matches fan stagger so fast-fans cascade first
    const cascadeP = Easing.easeOutBack(clamp((lt - (0.92 + fd.delay)) / 0.44, 0, 1));

    // Fan center positions
    const fanCX = CX + fd.dx;
    const fanCY = CY + fd.dy;

    // Opacity: hero (i=2) fades in from P0; others fade in as they peel off
    let opacity = i === 2
      ? heroInP
      : Easing.easeOutCubic(clamp((lt - fanStart) / 0.38, 0, 1));

    // Default: stacked at hero center, hero scale
    let cx = CX, cy = CY, sx = 1, sy = 1, rot = 0;
    if (i === 2 && lt < 0.28) {
      sx = 0.82 + heroInP * 0.18;
      sy = sx;
    }

    // Per-card fan out (each card peels to its own fan position independently)
    if (fanCardP > 0) {
      cx = lerp(CX, fanCX, fanCardP);
      cy = lerp(CY, fanCY, fanCardP);
      rot = fd.rot * fanCardP;
    }

    // Cascade to grid
    if (cascadeP > 0) {
      cx = lerp(fanCX, GRID_CX[i], cascadeP);
      cy = lerp(fanCY, GRID_CY[i], cascadeP);
      rot = fd.rot * (1 - clamp(cascadeP, 0, 1));
    }

    // Spotlight
    if (inSpot) {
      if (i === SPOT_IDX) {
        cx = lerp(GRID_CX[i], CX, spotP);
        cy = lerp(GRID_CY[i], CY, spotP);
        sx = lerp(1, SPOT_SX, spotP);
        sy = lerp(1, SPOT_SY, spotP);
      } else {
        const si   = i < SPOT_IDX ? i : i - 1;
        const slot = SIDE_SLOTS[si];
        if (slot) {
          cx = lerp(GRID_CX[i], slot.cx, spotP);
          cy = lerp(GRID_CY[i], slot.cy, spotP);
          sx = lerp(1, SIDE_SX, spotP);
          sy = lerp(1, SIDE_SY, spotP);
          opacity *= lerp(1, 0.60, spotP);
        } else {
          opacity *= lerp(1, 0, spotP);
        }
      }
    }

    // Reel: send to grid positions, nearly invisible
    if (inReel) {
      cx = GRID_CX[i]; cy = GRID_CY[i]; sx = 1; sy = 1; rot = 0;
      opacity = 0.08;
    }

    // Outro: retract to center with stagger
    if (inOutro) {
      const outroCardP = Easing.easeInOutCubic(clamp((lt - 5.00 - i * 0.065) / 1.55, 0, 1));
      cx = lerp(GRID_CX[i], CX, outroCardP);
      cy = lerp(GRID_CY[i], CY, outroCardP);
      rot = fd.rot * outroCardP;
      sx = 1; sy = 1;
      opacity = 1 - outroCardP * 0.10;
    }

    return { opacity, transform: cardTransform(cx, cy, rot, sx, sy), zIndex: i };
  });

  return (
    <div style={{ position: 'absolute', inset: 0, fontFamily: '"Geist", Inter, system-ui, sans-serif' }}>

      {/* ── 6 persistent grid cards — always in DOM ───────────────────── */}
      {PRODUCTS.map((product, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: 0, top: 0,
          width: CARD_W, height: CARD_H,
          willChange: 'transform, opacity',
          zIndex: cardProps[i].zIndex,
          opacity: cardProps[i].opacity,
          transform: cardProps[i].transform,
          transformOrigin: '0 0',
        }}>
          <ProductCard product={product} />
        </div>
      ))}

      {/* ── Product reel ─────────────────────────────────────────────── */}
      {inReel && (
        <>
          {reelFrac < 0.45 && reelIdx > 0 && (
            <div style={{
              position: 'absolute', left: 0, top: 0,
              width: CARD_W, height: CARD_H,
              willChange: 'transform, opacity',
              zIndex: 50,
              opacity: 1 - reelSlideOut,
              transform: cardTransform(
                REEL_CX + lerp(0, -55, reelSlideOut),
                REEL_CY,
                0, REEL_SX, REEL_SY
              ),
              transformOrigin: '0 0',
            }}>
              <ReelCard product={PRODUCTS[prevReelIdx]} />
            </div>
          )}
          <div style={{
            position: 'absolute', left: 0, top: 0,
            width: CARD_W, height: CARD_H,
            willChange: 'transform, opacity',
            zIndex: 51,
            opacity: reelSlideIn,
            transform: cardTransform(
              REEL_CX + lerp(55, 0, reelSlideIn),
              REEL_CY,
              0, REEL_SX, REEL_SY
            ),
            transformOrigin: '0 0',
          }}>
            <ReelCard product={PRODUCTS[reelIdx]} />
          </div>

          {/* Pagination dots — width driven by JS, no CSS transition */}
          <div style={{
            position: 'absolute', bottom: 76,
            left: '50%', transform: 'translateX(-50%)',
            display: 'flex', alignItems: 'center', gap: 10, zIndex: 52,
          }}>
            {PRODUCTS.map((_, di) => (
              <div key={di} style={{
                height: 8, borderRadius: 4,
                width: di === reelIdx ? 28 : 8,
                background: di === reelIdx ? '#3B82F6' : 'rgba(0,0,0,0.16)',
              }} />
            ))}
          </div>
        </>
      )}

      {/* ── End fade ─────────────────────────────────────────────────── */}
      {endFadeP > 0 && (
        <div style={{
          position: 'absolute', inset: 0, zIndex: 200,
          background: 'linear-gradient(135deg, #f8fafc, #eef2f7)',
          opacity: endFadeP, pointerEvents: 'none',
        }} />
      )}

    </div>
  );
}

// ── Entry ──────────────────────────────────────────────────────────────────────
export default function CardLinearShowcase() {
  const autoplay = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : ''
  ).get('pause') !== '1';

  return (
    <Stage
      width={W}
      height={H}
      duration={DURATION}
      background="linear-gradient(150deg, #f8fafc 0%, #eef2f7 100%)"
      persistKey="anim-ex-card-linear"
      autoplay={autoplay}
    >
      <Sprite start={0} end={DURATION}>
        <CardAnimation />
      </Sprite>
    </Stage>
  );
}
