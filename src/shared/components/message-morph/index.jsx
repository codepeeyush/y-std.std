// Message Morph — reference component
// ────────────────────────────────────
// A logo (WhatsApp tile) appears, a blue notification dot pops on its
// upper-right corner, the logo dissolves while the dot traces a
// measured arc to center, the dot stretches into a chat-bubble pill
// with "Hello" text, then the bubble settles into a chat-conversation
// layout (sender top-right + grey reply bottom-left).
//
// The dot's path was traced from a reference clip via centroid tracking
// (see `motion-trace` skill). DOT_MORPH_PATH below is the measured
// trajectory — pixel-accurate to the reference, not a guessed analytic
// curve.
//
// Public API:
//   <MessageMorph />                                    — full standalone <Stage>
//   <MessageMorphScene />                               — just the inner scene (mount inside your own Stage/Sprite)
//   import { DOT_MORPH_PATH, sampleDotPath } from ...   — reuse the path data
import React from 'react';
import { Stage, Sprite, useSprite, Easing, clamp } from '@lib/stage';

import whatsappLogoUrl    from '@assets/third-party-svg-logos/social/whatsapp/whatsapp.svg';
import yourgptChatbotLogo from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// ─────────────────────────────────────────────────────────────────────────────
// Colors — sender bubble blue, reply grey, WhatsApp brand green.
// ─────────────────────────────────────────────────────────────────────────────
const MSG_BLUE   = '#1FA5FF';
const REPLY_GREY = 'hsl(0 0% 92%)';
const REPLY_TEXT = 'hsl(0 0% 12%)';

// Stage geometry (1920×1080 reference; the scene scales naturally).
const SCENE_W = 1920;
const CY = 540;

// Source-element geometry — keep these in sync if you swap the source
// LogoTile for something larger/smaller.
const SRC_TILE_SIZE  = 220;
const SRC_CORNER_DX  = 62;     // dot offset from tile center (right) — matches reference
const SRC_CORNER_DY  = -78;    // dot offset from tile center (up)
const DOT_SIZE_INIT  = 56;
const DOT_SIZE_GROWN = 110;

// ─────────────────────────────────────────────────────────────────────────────
// LogoTile — Apple-app-icon-style rounded square. Used as the source
// element ("logo of the message"). The skill is independent of which
// logo you put here — swap channel="whatsapp" for any other key in
// TILE_BG / TILE_LOGO_URL.
// ─────────────────────────────────────────────────────────────────────────────
const TILE_BG = {
  whatsapp: '#25D366',
  yourgpt:  'linear-gradient(135deg,hsl(231 100% 65%) 0%,hsl(231 90% 50%) 100%)',
};
const TILE_LOGO_URL = {
  whatsapp: whatsappLogoUrl,
  yourgpt:  yourgptChatbotLogo,
};
const TILE_KEEP_COLOR = new Set([]);  // WhatsApp uses inverted-white; add channels here to keep brand color.

function LogoTile({ channel = 'whatsapp', size = 130, radius = 0.22, padding = 0.2 }) {
  const url = TILE_LOGO_URL[channel];
  const bg = TILE_BG[channel] || '#222';
  const keepColor = TILE_KEEP_COLOR.has(channel);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * radius,
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <img
        src={url}
        alt=""
        style={{
          width: size * (1 - padding * 2),
          height: size * (1 - padding * 2),
          filter: keepColor ? 'none' : 'brightness(0) invert(1)',
          display: 'block',
        }}
      />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// DOT_MORPH_PATH — sampled trajectory of the notification dot during
// the morph, derived from the reference clip via centroid tracking
// (motion-trace skill). Offsets are relative to scene center, scaled
// 2× to match a 220px tile (vs the reference's ~110px bubble).
// ─────────────────────────────────────────────────────────────────────────────
export const DOT_MORPH_PATH = [
  { t: 0.00, x:   62, y:  -78 },
  { t: 0.13, x:   60, y:  -90 },
  { t: 0.24, x:   60, y: -118 },
  { t: 0.27, x:   38, y: -150 },
  { t: 0.31, x:  -44, y: -186 },
  { t: 0.35, x: -102, y: -186 },
  { t: 0.42, x: -158, y: -174 },
  { t: 0.46, x: -202, y: -144 },
  { t: 0.54, x: -232, y:  -52 },
  { t: 0.58, x: -220, y:    6 },
  { t: 0.65, x: -184, y:   54 },
  { t: 0.72, x:  -82, y:   92 },
  { t: 0.80, x:    6, y:   84 },
  { t: 0.87, x:   40, y:   68 },
  { t: 0.91, x:   64, y:   50 },
  { t: 0.95, x:   78, y:   36 },
  { t: 0.98, x:   86, y:   26 },
  { t: 1.00, x:   92, y:   16 },
];

export function sampleDotPath(t) {
  if (t <= 0) return [DOT_MORPH_PATH[0].x, DOT_MORPH_PATH[0].y];
  if (t >= 1) {
    const last = DOT_MORPH_PATH[DOT_MORPH_PATH.length - 1];
    return [last.x, last.y];
  }
  for (let i = 0; i < DOT_MORPH_PATH.length - 1; i++) {
    const a = DOT_MORPH_PATH[i];
    const b = DOT_MORPH_PATH[i + 1];
    if (t >= a.t && t <= b.t) {
      const lt = (t - a.t) / (b.t - a.t);
      return [a.x + (b.x - a.x) * lt, a.y + (b.y - a.y) * lt];
    }
  }
  return [0, 0];
}

// ════════════════════════════════════════════════════════════════════════════
// Scene
// ════════════════════════════════════════════════════════════════════════════
export function MessageMorphScene({ sourceChannel = 'whatsapp' } = {}) {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);

  const T = {
    bubbleIn:    0.05,
    bubbleSet:   0.25,
    dotAppear:   0.45,
    dotSettled:  0.62,
    morphStart:  0.85,
    morphEnd:    1.22,
    pillStart:   1.22,
    pillDone:    1.45,
    helloIn:     1.30,
    helloDone:   1.50,
    moveStart:   2.40,
    moveDone:    2.90,
    replyStart:  3.00,
    replyDone:   3.50,
  };

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ opacity: 1 - sceneOut, background: 'hsl(var(--background))' }}
    >
      <SourceLogo  localTime={localTime} T={T} channel={sourceChannel} />
      <NotifDot    localTime={localTime} T={T} />
      <HelloPill   localTime={localTime} T={T} />
      <ReplyBubble localTime={localTime} T={T} />
    </div>
  );
}

// ── Source logo: scales in, holds, then drifts SE while shrinking + fading.
function SourceLogo({ localTime, T, channel }) {
  const tIn = clamp((localTime - T.bubbleIn) / (T.bubbleSet - T.bubbleIn), 0, 1);
  const eIn = Easing.easeOutCubic(tIn);
  const inScale = 0.7 + 0.3 * eIn;
  const inOpacity = clamp(tIn * 1.6, 0, 1);

  const tM = clamp((localTime - T.morphStart) / (T.morphEnd - T.morphStart), 0, 1);
  const eM = Easing.easeInCubic(tM);
  const driftX = 110 * eM;
  const driftY = 80 * eM;
  const morphScale = 1 - 0.6 * eM;
  const morphOpacity = 1 - clamp((tM - 0.4) / 0.6, 0, 1);

  if (localTime < T.bubbleIn - 0.02) return null;
  const opacity = inOpacity * morphOpacity;
  if (opacity <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: SCENE_W / 2 + driftX,
        top: CY + driftY,
        transform: `translate(-50%, -50%) scale(${inScale * morphScale})`,
        transformOrigin: 'center',
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      <LogoTile channel={channel} size={SRC_TILE_SIZE} />
    </div>
  );
}

// ── Notification dot: clean pop, then traces DOT_MORPH_PATH to center.
function NotifDot({ localTime, T }) {
  if (localTime < T.dotAppear - 0.02 || localTime >= T.pillStart) return null;

  const cornerX = SCENE_W / 2 + SRC_CORNER_DX;
  const cornerY = CY + SRC_CORNER_DY;

  const tPop = clamp((localTime - T.dotAppear) / (T.dotSettled - T.dotAppear), 0, 1);
  const ePop = Easing.easeOutBack(tPop);
  const popScale = 0.2 + 0.8 * ePop;
  const popOpacity = clamp(tPop * 2, 0, 1);

  let cx = cornerX;
  let cy = cornerY;
  let size = DOT_SIZE_INIT;
  let extraScale = popScale;

  if (localTime >= T.morphStart) {
    const tM = clamp((localTime - T.morphStart) / (T.morphEnd - T.morphStart), 0, 1);
    const [pathX, pathY] = sampleDotPath(tM);
    cx = SCENE_W / 2 + pathX;
    cy = CY + pathY;
    const eGrow = Easing.easeInOutCubic(tM);
    size = DOT_SIZE_INIT + (DOT_SIZE_GROWN - DOT_SIZE_INIT) * eGrow;
    extraScale = 1;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: '50%',
        background: MSG_BLUE,
        transform: `scale(${extraScale})`,
        transformOrigin: 'center',
        opacity: popOpacity,
        willChange: 'transform, opacity, width, height, left, top',
      }}
    />
  );
}

// ── HelloPill: picks up at the dot's landing position, stretches into
//    a pill, drifts to scene center, then moves to upper-right.
function HelloPill({ localTime, T }) {
  if (localTime < T.pillStart - 0.02) return null;

  const PILL_W_FROM = DOT_SIZE_GROWN;
  const PILL_W_TO   = 380;
  const PILL_H_FROM = DOT_SIZE_GROWN;
  const PILL_H_TO   = 130;

  const tStretch = clamp((localTime - T.pillStart) / (T.pillDone - T.pillStart), 0, 1);
  const eS = Easing.easeInOutCubic(tStretch);
  const w = PILL_W_FROM + (PILL_W_TO - PILL_W_FROM) * eS;
  const h = PILL_H_FROM + (PILL_H_TO - PILL_H_FROM) * eS;

  const tHello = clamp((localTime - T.helloIn) / (T.helloDone - T.helloIn), 0, 1);
  const helloOpacity = Easing.easeOutQuad(tHello);

  const TAIL_SIZE = 24;
  const tailOpacity = clamp(tStretch * 1.6, 0, 1);
  const tailScale = clamp(tStretch * 1.4, 0, 1);

  const PILL_DOT_DX = 92;
  const PILL_DOT_DY = 16;
  const eDrift = Easing.easeInOutCubic(tStretch);
  const baseCx = SCENE_W / 2 + PILL_DOT_DX * (1 - eDrift);
  const baseCy = CY + PILL_DOT_DY * (1 - eDrift);

  const SENDER_X = SCENE_W - 480;
  const SENDER_Y = CY - 240;
  const tMove = clamp((localTime - T.moveStart) / (T.moveDone - T.moveStart), 0, 1);
  const eMove = Easing.easeInOutCubic(tMove);

  const cx = baseCx + (SENDER_X - SCENE_W / 2) * eMove;
  const cy = baseCy + (SENDER_Y - CY) * eMove;
  const finalScale = 1 - 0.32 * eMove;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          width: w,
          height: h,
          marginLeft: -w / 2,
          marginTop: -h / 2,
          borderRadius: 999,
          background: MSG_BLUE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `scale(${finalScale})`,
          transformOrigin: 'center',
          willChange: 'transform, width, height, left, top',
        }}
      >
        <span
          style={{
            opacity: helloOpacity,
            color: '#fff',
            fontSize: 60,
            fontWeight: 600,
            letterSpacing: '-0.02em',
            lineHeight: 1,
          }}
        >
          Hello
        </span>
      </div>
      {tailOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: cx + w / 2 - 8,
            top: cy + h / 2 + 6,
            width: TAIL_SIZE,
            height: TAIL_SIZE,
            marginLeft: -TAIL_SIZE / 2,
            marginTop: -TAIL_SIZE / 2,
            borderRadius: '50%',
            background: MSG_BLUE,
            transform: `scale(${tailScale * finalScale})`,
            transformOrigin: 'center',
            opacity: tailOpacity,
            willChange: 'transform, opacity, left, top',
          }}
        />
      )}
    </>
  );
}

// ── ReplyBubble: grey "How are you?" with tail-dot, springs in lower-left.
function ReplyBubble({ localTime, T }) {
  if (localTime < T.replyStart - 0.05) return null;

  const tIn = clamp((localTime - T.replyStart) / (T.replyDone - T.replyStart), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const scale = 0.4 + 0.6 * eIn;
  const opacity = clamp(tIn * 1.6, 0, 1);

  const REPLY_CX = 520;
  const REPLY_CY = CY + 240;
  const TAIL_SIZE = 22;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: REPLY_CX,
          top: REPLY_CY,
          transform: `translate(-50%, -50%) scale(${scale})`,
          transformOrigin: 'center',
          opacity,
          padding: '30px 52px',
          borderRadius: 999,
          background: REPLY_GREY,
          color: REPLY_TEXT,
          fontSize: 54,
          fontWeight: 500,
          letterSpacing: '-0.01em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          willChange: 'transform, opacity',
        }}
      >
        How are you?
      </div>
      <div
        style={{
          position: 'absolute',
          left: REPLY_CX - 200,
          top: REPLY_CY + 60,
          width: TAIL_SIZE,
          height: TAIL_SIZE,
          marginLeft: -TAIL_SIZE / 2,
          marginTop: -TAIL_SIZE / 2,
          borderRadius: '50%',
          background: REPLY_GREY,
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          opacity,
          willChange: 'transform, opacity',
        }}
      />
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Standalone Stage wrapper — for previewing or dropping into a route.
// ════════════════════════════════════════════════════════════════════════════
export default function MessageMorph({
  persistKey = 'studio-component-message-morph',
  autoplay = true,
  duration = 5,
  sourceChannel = 'whatsapp',
}) {
  return (
    <Stage
      width={1920}
      height={1080}
      duration={duration}
      background="hsl(var(--background))"
      persistKey={persistKey}
      autoplay={autoplay}
    >
      <Sprite start={0} end={duration}>
        <MessageMorphScene sourceChannel={sourceChannel} />
      </Sprite>
    </Stage>
  );
}
