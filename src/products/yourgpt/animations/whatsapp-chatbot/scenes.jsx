// WhatsApp Chatbot — low-fidelity scaffold.
// Every sprite renders the same centered placeholder card so the user can
// scrub the timeline and validate pacing before any visual work begins.
// Replace each ShotPlaceholder with a real composition shot-by-shot.
import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import logoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
import waLogoUrl from '@assets/third-party-svg-logos/social/whatsapp/whatsapp.svg';
import { IntroOutro } from '@shared/components/intro-outro';
import {
  WaChatRow, WaTextBubble, WaVoiceBubble, WaImageBubble,
  WaHeader, WaActionBar, WaChatSurface, WaTranscriptionHint,
  WaCard, WaCardCarousel,
} from './bubbles.jsx';

// BotMarkAvatar — header identity for AI-bot scenes. A primary-coloured
// disc with the white YourGPT chatbot mark inside. Use this anywhere a
// chat is anchored by an AI bot (the brand reads through every scene).
function BotMarkAvatar({ size = 36 }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: 'hsl(var(--primary))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
      }}
    >
      <img
        src={logoUrl}
        alt="YourGPT"
        width={Math.round(size * 0.6)}
        height={Math.round(size * 0.6)}
        // The source mark ships dark; force white so the symbol pops on
        // the primary disc.
        style={{ display: 'block', filter: 'brightness(0) invert(1)' }}
        draggable={false}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Placeholder primitive — single source of truth for the lo-fi card.
// Tokens come straight from the design system (hsl(var(--…))). Do NOT add
// any theme override attribute to wrappers — bare `.theme` no longer
// overrides tokens, so the canvas-atmosphere class alone is enough.
// ════════════════════════════════════════════════════════════════════════════
function ShotPlaceholder({ badge, title, description }) {
  return (
    <div
      className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center"
      style={{ padding: '60px 80px' }}
    >
      <span
        className="text-caption font-bold uppercase"
        style={{
          letterSpacing: '0.16em',
          color: 'hsl(var(--muted-foreground))',
          marginBottom: 22,
        }}
      >
        {badge}
      </span>
      <h2
        className="font-bold text-center"
        style={{
          fontSize: 64,
          letterSpacing: '-0.03em',
          lineHeight: 1.08,
          color: 'hsl(var(--foreground))',
          marginBottom: 18,
          maxWidth: 1280,
        }}
      >
        {title}
      </h2>
      <p
        className="text-center"
        style={{
          fontSize: 22,
          fontWeight: 500,
          color: 'hsl(var(--muted-foreground))',
          maxWidth: 920,
          lineHeight: 1.55,
        }}
      >
        {description}
      </p>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Sprites — each one matches a row in the timing table. Names match the
// exports referenced from Animation.jsx.
// ════════════════════════════════════════════════════════════════════════════

// 0 → 5  — opening hook
// Scene_Intro — uses the shared IntroOutro library (same engine the
// stripe-actions / payment-integrations videos use), so this video lands
// in the same family. Title + tagline; everything else is library style.
export function Scene_Intro() {
  return (
    <div className="theme" style={{ position: 'absolute', inset: 0 }}>
      <IntroOutro
        variant="intro2"
        theme="light"
        align="center"
        title="Conversations"
        subtitle="AI Agents for your WhatsApp Business."
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ShotA_Lockup — YourGPT × WhatsApp brand bumper, modelled on the Stripe
// version's wipe choreography:
//   0.00–0.18  YourGPT just appears at scale 0.5 — held tiny, no fade.
//   0.18–0.42  Bump to scale 1.0 with a sharp overshoot (240 ms).
//   0.60–1.10  Light-green panel (#E6FFDB) sweeps in from the left.
//   1.10–1.70  YourGPT shifts left, "×" + WhatsApp slide in from the right.
//   1.70–2.70  Hold full lockup on the green panel.
//   2.70–3.10  Green panel sweeps out, taking the lockup with it.
// Colours: YourGPT stays dark foreground throughout; "WhatsApp" always
// renders in WhatsApp brand green (#25D267); the connecting "×" is muted.
// ════════════════════════════════════════════════════════════════════════════
const SHOT_A_GREEN     = '#E6FFDB'; // light WhatsApp tint for the wipe panel
const SHOT_A_WA_GREEN  = '#25D267'; // brand green for the "WhatsApp" word
const SHOT_A_YG_DARK   = '#0a0a0a'; // YourGPT word color, stays constant

// Stronger overshoot than Easing.easeOutBack's default — matches the snap
// of gsap's `back.out(4.5)` used in the Stripe bumper.
function shotABump(t) {
  const c = 4.5;
  const x = t - 1;
  return 1 + (c + 1) * x ** 3 + c * x ** 2;
}

export function ShotA_Lockup() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  const ygOpacity = localTime > 0 ? 1 : 0;
  const ygBumpP   = shotABump(clamp((localTime - 0.18) / 0.24, 0, 1));
  const ygScale   = 0.5 + 0.5 * ygBumpP;
  const bgIn      = Easing.easeInOutCubic(clamp((localTime - 0.6) / 0.5, 0, 1));
  const lockupP   = Easing.easeOutBack(clamp((localTime - 1.1) / 0.6, 0, 1));
  const bgOut     = Easing.easeInOutCubic(clamp((localTime - 2.7) / 0.4, 0, 1));

  // Sweep clip: panel's right edge advances during enter, then its left
  // edge advances during exit — both run L→R for a consistent wipe.
  const greenInsetR = 100 * (1 - bgIn);
  const greenInsetL = 100 * bgOut;
  const greenClip   = `inset(0 ${greenInsetR}% 0 ${greenInsetL}%)`;

  // Slide-in offsets relative to natural flex slot. YourGPT pops alone at
  // canvas centre, then drifts left to its slot as "× WhatsApp" slide in.
  const ygToCentre  = (1 - lockupP) * 180;
  const crossSlide  = (1 - lockupP) * 220;
  const wappSlide   = (1 - lockupP) * 440;

  const wordStyle = {
    fontWeight: 800,
    fontSize: 80,
    letterSpacing: '-0.03em',
    lineHeight: 1,
    fontFamily:
      'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", sans-serif',
  };

  return (
    <div
      className="theme absolute inset-0"
      style={{ background: '#ffffff', opacity: 1 - exit }}
    >
      {/* Light-green sweep panel — full bleed, revealed via clip-path. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: SHOT_A_GREEN,
          clipPath: greenClip,
          WebkitClipPath: greenClip,
          willChange: 'clip-path',
        }}
      />

      {/* Lockup row — single rendering (no dual dark/light clip needed,
          because YourGPT and WhatsApp keep their colours regardless of
          which side of the wipe they're on). The lockup sits above the
          panel and uses `greenClip` so it appears + exits with the panel. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
          clipPath: greenClip,
          WebkitClipPath: greenClip,
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            ...wordStyle,
            color: SHOT_A_YG_DARK,
            transform: `translate3d(${ygToCentre}px,0,0) scale(${ygScale})`,
            opacity: ygOpacity,
            transformOrigin: '50% 50%',
            willChange: 'transform, opacity',
          }}
        >
          YourGPT
        </span>
        <span
          style={{
            transform: `translate3d(${crossSlide}px,0,0)`,
            opacity: lockupP * 0.55,
            fontSize: 56,
            fontWeight: 300,
            color: SHOT_A_YG_DARK,
            lineHeight: 1,
            willChange: 'transform, opacity',
          }}
          aria-hidden="true"
        >
          ×
        </span>
        <span
          style={{
            ...wordStyle,
            color: SHOT_A_WA_GREEN,
            transform: `translate3d(${wappSlide}px,0,0)`,
            opacity: lockupP,
            willChange: 'transform, opacity',
          }}
        >
          WhatsApp
        </span>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ShotImageMorph — the cinematic intro morph that lands us inside a real
// WhatsApp chat. Same morph language as omnichannel-intro-v2's
// Scene_WhatsAppMessageMorph (single element through phases, arc-traced
// motion, color crossfade), but the destination is an OUTGOING IMAGE
// bubble (customer sending a photo), and the seed shape carries a camera
// glyph instead of a notification "1".
//
// Beats (localTime in seconds, scene starts at sprite t=0):
//   0.00 → 0.45  WhatsApp tile (220 px green rounded square + WA mark)
//                scales in at scene center (back-out overshoot).
//   0.45 → 1.30  Hold — read it.
//   1.30 → 1.70  Tile shrinks to a 130 px circle, WA mark fades out and
//                a white camera glyph fades in. Same DOM element — pure
//                morph (size, border-radius, content swap), no fade-out.
//   1.70 → 2.05  Hold camera dot.
//   2.05 → 2.85  Camera dot traces a swooping arc (up-left → over → land
//                at chat-right slot), growing slightly. Camera glyph
//                fades during the last 30 % of travel.
//   2.85 → 3.40  Dot stretches to outgoing image-bubble dimensions at
//                the landing slot; bg crossfades #25D366 → #d9fdd3
//                (WhatsApp pastel outgoing); border-radius locks into
//                the asymmetric tail. Chat surface chrome (header,
//                action bar, cream wallpaper) fades in around it.
//   3.20 → 3.70  Image placeholder graphic + caption + meta fade in
//                inside the bubble.
//   3.70 → 4.50  Hold — read the customer message.
//   4.50 → 4.90  Image bubble shifts UP to the top of the message area.
//   4.60 → 5.40  Bot reply 1 fades + lifts in below the image.
//   5.10 → 5.85  Bot reply 2 fades + lifts in below reply 1.
// ════════════════════════════════════════════════════════════════════════════

const IM_SCENE_W = 1920;
const IM_SCENE_H = 1080;
const IM_CX = IM_SCENE_W / 2;        // 960
const IM_CY = IM_SCENE_H / 2;        // 540

// Chat surface (cream card centred on the stage). Sized to feel like a
// real WhatsApp app on a phone — narrow + tall — rather than a wide
// desktop pane. Bigger frames make the bubble fonts look small; this
// proportion lets us bump type sizes for legibility.
const IM_CHAT_W   = 560;
const IM_CHAT_H   = 920;
const IM_CHAT_LEFT = (IM_SCENE_W - IM_CHAT_W) / 2;          // 680
const IM_CHAT_TOP  = (IM_SCENE_H - IM_CHAT_H) / 2;          // 80
const IM_HEADER_H  = 84;
const IM_ACTION_H  = 84;
const IM_WALL_TOP  = IM_CHAT_TOP + IM_HEADER_H;             // 164
const IM_WALL_BOT  = IM_CHAT_TOP + IM_CHAT_H - IM_ACTION_H; // 916
const IM_WALL_PAD  = 16;

// Image bubble dimensions (outgoing, hugs right wall).
const IM_IMG_INNER     = 320;
const IM_IMG_BUBBLE_W  = IM_IMG_INNER + 8;                                  // 328
const IM_IMG_CAPTION_H = 52;
const IM_IMG_BUBBLE_H  = 4 + IM_IMG_INNER + 4 + IM_IMG_CAPTION_H;           // 380
const IM_IMG_RIGHT     = IM_CHAT_LEFT + IM_CHAT_W - IM_WALL_PAD;            // 1224
const IM_IMG_CX        = IM_IMG_RIGHT - IM_IMG_BUBBLE_W / 2;                // 1060
const IM_IMG_INITIAL_CY = (IM_WALL_TOP + IM_WALL_BOT) / 2;                  // 540  (alone, centred in wallpaper)
const IM_IMG_FINAL_CY   = IM_WALL_TOP + IM_WALL_PAD + IM_IMG_BUBBLE_H / 2;  // 370  (after replies push it up)

// Bot reply bubbles (incoming, hugs left wall). Heights are per-bubble
// because reply 1 is two lines and reply 2 is one line — using a shared
// minHeight leaves dead space under the shorter reply.
const IM_BOT_BUBBLE_W = 420;
const IM_BOT_REPLY1_H = 102;
const IM_BOT_REPLY2_H = 70;
const IM_BOT_LEFT     = IM_CHAT_LEFT + IM_WALL_PAD;                         // 696
const IM_BOT_CX       = IM_BOT_LEFT + IM_BOT_BUBBLE_W / 2;                  // 906
const IM_BOT1_TOP     = IM_IMG_FINAL_CY + IM_IMG_BUBBLE_H / 2 + 12;         // 572
const IM_BOT1_CY      = IM_BOT1_TOP + IM_BOT_REPLY1_H / 2;                  // 623
const IM_BOT2_TOP     = IM_BOT1_TOP + IM_BOT_REPLY1_H + 10;                 // 684
const IM_BOT2_CY      = IM_BOT2_TOP + IM_BOT_REPLY2_H / 2;                  // 719

// Morph palette.
const IM_TILE_GREEN     = '#25D366';
const IM_BUBBLE_GREEN   = '#d9fdd3';   // outgoing pastel (matches WaImageBubble)
const IM_TILE_SIZE      = 220;
const IM_DOT_SIZE       = 130;
const IM_DOT_GROWN      = 200;
const IM_TILE_RADIUS    = 48;          // rounded square corner
const IM_BUBBLE_RADIUS  = '14px 14px 4px 14px';

// CHAT_BG is defined later in the omnichannel-intro-v2 scene; for THIS file
// just inline the WhatsApp wallpaper cream so we don't depend on imports.
const IM_WALLPAPER = '#efeae2';
const IM_CHAT_TEXT = '#111b21';
const IM_BUBBLE_SHADOW = '0 1px 0.5px rgba(11,20,26,0.13)';
const IM_FRAME_SHADOW  = '0 1px 2px rgba(11,20,26,0.04), 0 24px 60px rgba(11,20,26,0.10)';

// Arc waypoints — relative offsets from scene centre, normalised to [0,1].
// Hand-tuned to read as a confident "swoop": up-and-left, peak, then
// arcing down-right to land at the image-bubble slot. Mirrors the
// "arm-like" loop language of omnichannel-intro-v2's DOT_MORPH_PATH but
// terminates at the chat-right slot rather than scene centre.
const IM_ARC_PATH = [
  { t: 0.00, x:    0, y:    0 },
  { t: 0.18, x:  -90, y: -110 },
  { t: 0.34, x:  -60, y: -210 },
  { t: 0.52, x:   80, y: -240 },
  { t: 0.70, x:  180, y: -180 },
  { t: 0.86, x:  216, y:  -80 },
  { t: 1.00, x: IM_IMG_CX - IM_CX, y: IM_IMG_INITIAL_CY - IM_CY }, // land at bubble slot
];

function sampleArc(t) {
  if (t <= 0) return [IM_ARC_PATH[0].x, IM_ARC_PATH[0].y];
  if (t >= 1) {
    const last = IM_ARC_PATH[IM_ARC_PATH.length - 1];
    return [last.x, last.y];
  }
  for (let i = 0; i < IM_ARC_PATH.length - 1; i++) {
    const a = IM_ARC_PATH[i];
    const b = IM_ARC_PATH[i + 1];
    if (t >= a.t && t <= b.t) {
      const lt = (t - a.t) / (b.t - a.t);
      return [a.x + (b.x - a.x) * lt, a.y + (b.y - a.y) * lt];
    }
  }
  const last = IM_ARC_PATH[IM_ARC_PATH.length - 1];
  return [last.x, last.y];
}

// Hex → rgb lerp for color crossfade during pill stretch.
function imLerpHex(a, b, t) {
  const ac = parseInt(a.slice(1), 16);
  const bc = parseInt(b.slice(1), 16);
  const ar = (ac >> 16) & 0xff, ag = (ac >> 8) & 0xff, ab = ac & 0xff;
  const br = (bc >> 16) & 0xff, bg = (bc >> 8) & 0xff, bb = bc & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${bl})`;
}

// White line-art camera glyph — sits inside the green dot phase.
function CameraGlyph({ size = 64, color = '#ffffff' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block' }}
    >
      <path d="M4 8h3l1.6-2.4A1 1 0 0 1 9.4 5h5.2a1 1 0 0 1 .83.6L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.4" />
    </svg>
  );
}

// Pale-grey image placeholder used inside the formed bubble.
function ImMorphImageInner({ width = IM_IMG_INNER, opacity = 1 }) {
  return (
    <div
      style={{
        width,
        height: width,
        borderRadius: 11,
        background: '#e6e8ea',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#a4adb3',
        opacity,
      }}
    >
      <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="9" r="1.6" fill="currentColor" stroke="none" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    </div>
  );
}

function ImTicks({ size = 18, color = '#53bdeb' }) {
  return (
    <svg width={size * 1.45} height={size} viewBox="0 0 23 16" fill="none" style={{ display: 'block' }}>
      <path d="M1 8.5L5.5 13L13.5 5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8.5 8.5L13 13L21 5"  stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Chat chrome — header bar + action bar + wallpaper card. Renders as a
// single absolute-positioned card at the centre of the stage. The image
// bubble + bot replies are rendered separately on top so the morph
// element can land into a known position.
function ImChatChrome({ opacity }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: IM_CHAT_LEFT,
        top: IM_CHAT_TOP,
        width: IM_CHAT_W,
        height: IM_CHAT_H,
        borderRadius: 22,
        overflow: 'hidden',
        boxShadow: IM_FRAME_SHADOW,
        background: IM_WALLPAPER,
        opacity,
        pointerEvents: 'none',
        willChange: 'opacity',
      }}
    >
      {/* Header */}
      <div
        style={{
          height: IM_HEADER_H,
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 22px',
          gap: 16,
          borderBottom: '1px solid rgba(11,20,26,0.04)',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <div
          style={{
            width: 54, height: 54, borderRadius: '50%',
            background: 'hsl(var(--primary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
          }}
        >
          <img src={logoUrl} alt="" width={32} height={32} style={{ filter: 'brightness(0) invert(1)', display: 'block' }} draggable={false} />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span style={{ fontSize: 23, fontWeight: 600, color: IM_CHAT_TEXT, letterSpacing: '-0.005em' }}>Returns AI</span>
          <span style={{ fontSize: 16, fontWeight: 400, color: '#667781' }}>online</span>
        </div>
        {/* Trailing icon trio — video call · voice call · overflow menu */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, color: '#54656f' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 10.5V7c0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1v10c0 .6.4 1 1 1h12c.6 0 1-.4 1-1v-3.5l4 4v-11l-4 4z" />
          </svg>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1 1 0 0 0-1.02.24l-2.2 2.2a15.07 15.07 0 0 1-6.59-6.59l2.2-2.21a1 1 0 0 0 .25-1.01A11.4 11.4 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1c0 9.39 7.61 17 17 17a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z" />
          </svg>
          <svg width="6" height="24" viewBox="0 0 5 20" fill="currentColor">
            <circle cx="2.5" cy="3" r="2" />
            <circle cx="2.5" cy="10" r="2" />
            <circle cx="2.5" cy="17" r="2" />
          </svg>
        </div>
      </div>
      {/* Action bar */}
      <div
        style={{
          position: 'absolute',
          left: 0, right: 0, bottom: 0,
          height: IM_ACTION_H,
          background: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          padding: '0 18px',
          gap: 14,
          borderTop: '1px solid rgba(11,20,26,0.06)',
        }}
      >
        <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#54656f" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M8 14s1.5 2 4 2 4-2 4-2" />
          <line x1="9" y1="9" x2="9.01" y2="9" />
          <line x1="15" y1="9" x2="15.01" y2="9" />
        </svg>
        <div
          style={{
            flex: 1,
            height: 54,
            borderRadius: 27,
            background: '#f0f2f5',
            display: 'flex',
            alignItems: 'center',
            padding: '0 20px',
            color: '#a4adb3',
            fontSize: 19,
          }}
        >
          Message
        </div>
        <svg width="30" height="30" viewBox="0 0 24 24" fill="#54656f">
          <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V20H8v2h8v-2h-3v-2.08A7 7 0 0 0 19 11Z" />
        </svg>
      </div>
    </div>
  );
}

// The morph element — a single floating div that goes through every
// phase (WhatsApp tile → camera dot → arc → image bubble shape). Once
// the bubble has fully formed at the landing slot, this element keeps
// rendering as the bubble background; ImBubbleContent fades the photo
// + caption + meta on top of it.
function ImMorphElement({ localTime, T }) {
  if (localTime < T.tileIn - 0.02) return null;

  // ── Phase 1: tile pop-in ─────────────────────────────────────────────────
  const tIn = clamp((localTime - T.tileIn) / (T.tileSet - T.tileIn), 0, 1);
  const tilePop = 0.6 + 0.4 * Easing.easeOutBack(tIn);
  const tileOpacity = clamp(tIn * 2, 0, 1);

  // ── Phase 2: shrink-to-dot + content swap (WA → camera) ─────────────────
  const tShrink = clamp((localTime - T.shrinkStart) / (T.shrinkDone - T.shrinkStart), 0, 1);
  const eShrink = Easing.easeInOutCubic(tShrink);
  const morphSize = IM_TILE_SIZE + (IM_DOT_SIZE - IM_TILE_SIZE) * eShrink;     // 220 → 130
  const morphRadius = IM_TILE_RADIUS + (IM_DOT_SIZE / 2 - IM_TILE_RADIUS) * eShrink; // 48 → 65 (full circle)
  const waOpacity = 1 - clamp(tShrink * 1.4, 0, 1);
  const camOpacityShrink = clamp((tShrink - 0.45) / 0.55, 0, 1);

  // ── Phase 3: arc travel ─────────────────────────────────────────────────
  let arcDx = 0;
  let arcDy = 0;
  let arcSize = morphSize;
  let camOpacity = camOpacityShrink;
  if (localTime >= T.arcStart) {
    const tArc = clamp((localTime - T.arcStart) / (T.arcDone - T.arcStart), 0, 1);
    const eArc = Easing.easeInOutCubic(tArc);
    const [px, py] = sampleArc(eArc);
    arcDx = px;
    arcDy = py;
    // Grow slightly during travel.
    arcSize = IM_DOT_SIZE + (IM_DOT_GROWN - IM_DOT_SIZE) * eArc;
    // Camera glyph fades out in the last 30% of travel (handing off to bubble).
    camOpacity = camOpacityShrink * (1 - clamp((tArc - 0.7) / 0.3, 0, 1));
  }

  // ── Phase 4: pill stretch into image bubble ─────────────────────────────
  let cx = IM_CX + arcDx;
  let cy = IM_CY + arcDy;
  let w  = arcSize;
  let h  = arcSize;
  let bg = IM_TILE_GREEN;
  let borderRadius = `${morphRadius}px`;
  if (localTime >= T.stretchStart) {
    const tS = clamp((localTime - T.stretchStart) / (T.stretchDone - T.stretchStart), 0, 1);
    const eS = Easing.easeInOutCubic(tS);
    w = IM_DOT_GROWN + (IM_IMG_BUBBLE_W - IM_DOT_GROWN) * eS;
    h = IM_DOT_GROWN + (IM_IMG_BUBBLE_H - IM_DOT_GROWN) * eS;
    const colorT = clamp(tS * 1.4, 0, 1);
    bg = imLerpHex(IM_TILE_GREEN, IM_BUBBLE_GREEN, colorT);
    borderRadius = IM_BUBBLE_RADIUS;
    cx = IM_IMG_CX;
    cy = IM_IMG_INITIAL_CY;
    camOpacity = 0;
    if (tS >= 1) {
      w = IM_IMG_BUBBLE_W;
      h = IM_IMG_BUBBLE_H;
    }
  }

  // ── Phase 5: shift up when bot reply arrives ────────────────────────────
  if (localTime >= T.shiftStart) {
    const tShift = clamp((localTime - T.shiftStart) / (T.shiftDone - T.shiftStart), 0, 1);
    const eShift = Easing.easeInOutCubic(tShift);
    cx = IM_IMG_CX;
    cy = IM_IMG_INITIAL_CY + (IM_IMG_FINAL_CY - IM_IMG_INITIAL_CY) * eShift;
  }

  const inBubble = localTime >= T.stretchStart;
  const boxShadow = inBubble ? IM_BUBBLE_SHADOW : 'none';

  return (
    <div
      style={{
        position: 'absolute',
        left: cx - w / 2,
        top:  cy - h / 2,
        width: w,
        height: h,
        background: bg,
        borderRadius,
        boxShadow,
        opacity: tileOpacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxSizing: 'border-box',
        willChange: 'transform, width, height, left, top, background, border-radius',
      }}
    >
      {/* Stage 1 content: WhatsApp wordmark inside tile (white-filtered) */}
      {waOpacity > 0 && (
        <img
          src={waLogoUrl}
          alt=""
          draggable={false}
          style={{
            width: '54%',
            height: '54%',
            filter: 'brightness(0) invert(1)',
            position: 'absolute',
            opacity: waOpacity * (1 - clamp((localTime - T.stretchStart + 0.4) / 0.4, 0, 1)),
            pointerEvents: 'none',
          }}
        />
      )}
      {/* Stage 2/3 content: camera glyph */}
      {camOpacity > 0 && (
        <div style={{ position: 'absolute', opacity: camOpacity, pointerEvents: 'none' }}>
          <CameraGlyph size={Math.min(w, h) * 0.46} />
        </div>
      )}
    </div>
  );
}

// Inner content of the formed image bubble — placeholder photo + caption +
// meta. Fades in once the pill has stretched into bubble shape. Tracks the
// same cy as the morph element (initial → final shift).
function ImBubbleContent({ localTime, T }) {
  if (localTime < T.contentIn - 0.05) return null;
  const tC = clamp((localTime - T.contentIn) / (T.contentDone - T.contentIn), 0, 1);
  const opacity = Easing.easeOutQuad(tC);
  if (opacity <= 0) return null;

  let cy = IM_IMG_INITIAL_CY;
  if (localTime >= T.shiftStart) {
    const tShift = clamp((localTime - T.shiftStart) / (T.shiftDone - T.shiftStart), 0, 1);
    const eShift = Easing.easeInOutCubic(tShift);
    cy = IM_IMG_INITIAL_CY + (IM_IMG_FINAL_CY - IM_IMG_INITIAL_CY) * eShift;
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: IM_IMG_CX - IM_IMG_BUBBLE_W / 2,
        top:  cy - IM_IMG_BUBBLE_H / 2,
        width: IM_IMG_BUBBLE_W,
        height: IM_IMG_BUBBLE_H,
        padding: 4,
        boxSizing: 'border-box',
        opacity,
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <ImMorphImageInner width={IM_IMG_INNER} />
      <div style={{ padding: '4px 12px 8px', position: 'relative' }}>
        <span style={{ fontSize: 24, lineHeight: 1.3, color: IM_CHAT_TEXT, fontWeight: 400 }}>
          I'd like to return this — never used.
        </span>
        <span
          style={{
            float: 'right',
            marginLeft: 10,
            marginTop: 6,
            fontSize: 16,
            color: '#667781',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            whiteSpace: 'nowrap',
          }}
        >
          4:21 PM
          <ImTicks size={16} />
        </span>
        <div style={{ clear: 'both' }} />
      </div>
    </div>
  );
}

// One incoming text bubble — used twice for the bot's replies. Height is
// passed per-bubble so the single-line reply doesn't sit in a two-line box.
function ImBotReply({ cx, cy, height, opacity, lift, children }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - IM_BOT_BUBBLE_W / 2,
        top:  cy - height / 2 + lift,
        width: IM_BOT_BUBBLE_W,
        height,
        background: '#ffffff',
        color: IM_CHAT_TEXT,
        borderRadius: '14px 14px 14px 4px',
        padding: '14px 18px 26px',
        boxShadow: IM_BUBBLE_SHADOW,
        opacity,
        boxSizing: 'border-box',
        pointerEvents: 'none',
      }}
    >
      <span style={{ fontSize: 21, lineHeight: 1.32 }}>{children}</span>
      <span
        style={{
          position: 'absolute',
          right: 14,
          bottom: 6,
          fontSize: 14,
          color: '#667781',
        }}
      >
        4:21 PM
      </span>
    </div>
  );
}

export function ShotImageMorph() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.40)) / 0.40, 0, 1);

  // Beats — see the comment block above the constants.
  const T = {
    tileIn:        0.00,
    tileSet:       0.45,
    shrinkStart:   1.30,
    shrinkDone:    1.70,
    arcStart:      2.05,
    arcDone:       2.85,
    stretchStart:  2.85,
    stretchDone:   3.40,
    contentIn:     3.20,
    contentDone:   3.70,
    shiftStart:    4.50,
    shiftDone:     4.90,
    reply1In:      4.60,
    reply1Done:    5.40,
    reply2In:      5.10,
    reply2Done:    5.85,
  };

  // Chrome opacity — fades in as the morph element starts stretching into
  // the bubble shape. By the time the bubble has formed, the chat surface
  // is fully present around it.
  const chromeOpacity = Easing.easeOutQuad(
    clamp((localTime - T.stretchStart) / (T.stretchDone - T.stretchStart + 0.1), 0, 1),
  );

  // Reply opacities + small upward lift (springy entry).
  const tR1 = clamp((localTime - T.reply1In) / (T.reply1Done - T.reply1In), 0, 1);
  const reply1Op = Easing.easeOutQuad(tR1);
  const reply1Lift = (1 - Easing.easeOutCubic(tR1)) * 24;
  const tR2 = clamp((localTime - T.reply2In) / (T.reply2Done - T.reply2In), 0, 1);
  const reply2Op = Easing.easeOutQuad(tR2);
  const reply2Lift = (1 - Easing.easeOutCubic(tR2)) * 24;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        opacity: 1 - sceneOut,
        background: 'hsl(var(--background))',
      }}
    >
      <ImChatChrome opacity={chromeOpacity} />
      <ImMorphElement localTime={localTime} T={T} />
      <ImBubbleContent localTime={localTime} T={T} />
      <ImBotReply
        cx={IM_BOT_CX}
        cy={IM_BOT1_CY}
        height={IM_BOT_REPLY1_H}
        opacity={reply1Op}
        lift={reply1Lift}
      >
        Got it — <strong>Order #4521</strong>, purchased <strong>Feb 14</strong>,
        total <strong>₹2,499</strong>. Refund window closes <strong>Mar 6</strong> ✓
      </ImBotReply>
      <ImBotReply
        cx={IM_BOT_CX}
        cy={IM_BOT2_CY}
        height={IM_BOT_REPLY2_H}
        opacity={reply2Op}
        lift={reply2Lift}
      >
        Want me to start the return now?
      </ImBotReply>
    </div>
  );
}

// 9 → 17 — connect flow
export function ShotB_Connect() {
  return (
    <ShotPlaceholder
      badge="Shot B · 9–17s"
      title="1-click WhatsApp Business connect"
      description="Dashboard → Integrations → WhatsApp → Connect → Facebook OAuth popup → green checkmark"
    />
  );
}

// ShotC_InstantReply — complete WhatsApp chat surface (header + bubbles +
// action bar) with no phone frame. Side-by-side: light mode on the left,
// dark mode on the right — same conversation, same components, different
// theme. Uses LocalAvatar for the contact identity.
export function ShotC_InstantReply() {
  const messages = (theme) => (
    <>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="9:41 AM">
          Hi! Do you have this in size M?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="out" theme={theme}>
        <WaTextBubble side="out" theme={theme} timestamp="9:41 AM" ticks="read">
          Yes — Olivia Skincare M is in stock. Want me to send the link?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="9:42 AM">
          Yes please 🙏
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="out" theme={theme}>
        <WaVoiceBubble
          side="out"
          theme={theme}
          variant="green"
          duration="0:08"
          progress={0.55}
          seed={11}
          speakerAvatar={<LocalAvatar name="emma" size={28} />}
        />
      </WaChatRow>
    </>
  );

  return (
    <div
      className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center"
      style={{ padding: '40px 60px', gap: 24 }}
    >
      <span
        className="text-caption font-bold uppercase"
        style={{ letterSpacing: '0.16em', color: 'hsl(var(--muted-foreground))' }}
      >
        Shot C · 17 → 24 s · Reply to every message, instantly
      </span>

      <div style={{ display: 'flex', gap: 56, alignItems: 'flex-start' }}>
        <WaChatSurface
          theme="light"
          name="Olivia Skincare"
          subtitle="online"
          avatar={<LocalAvatar name="olivia" size={36} />}
          composerPlaceholder="Message"
          width={380}
          height={620}
        >
          {messages('light')}
        </WaChatSurface>

        <WaChatSurface
          theme="dark"
          name="Olivia Skincare"
          subtitle="typing…"
          avatar={<LocalAvatar name="olivia" size={36} />}
          composerPlaceholder="Message"
          composerValue="Sending now"
          composerCaret
          width={380}
          height={620}
        >
          {messages('dark')}
        </WaChatSurface>
      </div>
    </div>
  );
}

// 24 → 38 — rich message types rapid-fire
// ════════════════════════════════════════════════════════════════════════════
// Three composed chat scenarios — each renders a complete WhatsApp surface
// (header + bubbles + action bar, no phone frame) showing one type of
// customer ↔ bot exchange. Drop them anywhere; they accept theme/width/
// height + a contact `name`/`avatar` so they can be reused across scenes.
// ════════════════════════════════════════════════════════════════════════════

// 1) TEXT — customer asks, bot replies. Rendered from the CUSTOMER's POV:
// the customer's messages sit on the right (outgoing, green), the bot's
// replies sit on the left (incoming, white). The header shows the bot
// (YourGPT) since that's the contact the customer is chatting with.
export function WaChatScene_TextQA({ theme = 'light', width = 480, height = 820 }) {
  return (
    <WaChatSurface
      theme={theme}
      name="Saffron AI"
      subtitle="online"
      avatar={<BotMarkAvatar size={36} />}
      composerPlaceholder="Message"
      width={width}
      height={height}
    >
      <WaChatRow side="out" theme={theme}>
        <WaTextBubble side="out" theme={theme} timestamp="9:41 AM" ticks="read">
          Hi! What time does your store close today?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="9:41 AM">
          We're open until 9 PM today. Anything I can help you find before
          you head over?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="out" theme={theme}>
        <WaTextBubble side="out" theme={theme} timestamp="9:42 AM" ticks="read">
          Yes — do you have the leather tote in tan?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="9:42 AM">
          Yes, two left in tan. I'll set one aside under your name 👍
        </WaTextBubble>
      </WaChatRow>
    </WaChatSurface>
  );
}

// 2) VOICE — appointment booking, hands-free. EVERY customer message is
// a voice note; the bot replies in text and surfaces an inline transcription
// hint so the viewer can read what was said. Use case: someone driving /
// busy — they can't type, only speak.
export function WaChatScene_VoiceMessage({ theme = 'light', width = 480, height = 820 }) {
  const customerAvatar = <LocalAvatar name="emma" size={28} />;
  return (
    <WaChatSurface
      theme={theme}
      name="Concierge AI"
      subtitle="online"
      avatar={<BotMarkAvatar size={36} />}
      composerPlaceholder="Message"
      width={width}
      height={height}
    >
      <WaChatRow side="out" theme={theme}>
        <WaVoiceBubble
          side="out" theme={theme} variant="green"
          duration="0:08" progress={0.40} seed={5}
          speakerAvatar={customerAvatar}
        />
      </WaChatRow>
      <WaTranscriptionHint side="in" theme={theme}>
        "Hi, can I book an appointment for tomorrow afternoon?"
      </WaTranscriptionHint>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="2:14 PM">
          Sure! What time works for you between 2 PM and 5 PM?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="out" theme={theme}>
        <WaVoiceBubble
          side="out" theme={theme} variant="green"
          duration="0:04" progress={0} seed={9}
          speakerAvatar={customerAvatar}
        />
      </WaChatRow>
      <WaTranscriptionHint side="in" theme={theme}>
        "3 PM would be perfect."
      </WaTranscriptionHint>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="2:14 PM">
          Done — booked for tomorrow at <strong>3 PM</strong>. Confirmation
          sent to your email 📧
        </WaTextBubble>
      </WaChatRow>
    </WaChatSurface>
  );
}

// 3) IMAGE — customer sends a photo, bot inspects + answers.
// Image is a placeholder grey rectangle with a small "image" glyph for now;
// swap `src` once we have a real product/damage photo to use.
function ImagePlaceholder({ width = 240, theme = 'light' }) {
  const bg = theme === 'dark' ? '#2a3942' : '#e6e8ea';
  const fg = theme === 'dark' ? 'rgba(233,237,239,0.45)' : '#a4adb3';
  return (
    <div
      style={{
        width,
        height: width,
        borderRadius: 11,
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: fg,
      }}
    >
      <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="8.5" cy="9" r="1.6" fill="currentColor" stroke="none" />
        <path d="m21 15-5-5L5 21" />
      </svg>
    </div>
  );
}

// Local inline ticks — keep WaImageBubblePlaceholder self-contained so it
// doesn't need to reach into bubbles.jsx for the WaTicks helper.
function PlaceholderTicks({ kind = 'read', size = 15 }) {
  if (kind === 'none') return null;
  const color = kind === 'read' ? '#53bdeb' : '#8696a0';
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 18 16" fill="none" aria-hidden="true">
      <path d="M2 9 L6 13 L13 4" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {kind !== 'single' && (
        <path d="M7 9 L11 13 L18 4" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
    </svg>
  );
}

function WaImageBubblePlaceholder({
  side = 'in',
  theme = 'light',
  caption,
  timestamp,
  ticks = side === 'out' ? 'read' : 'none',
  width = 248,
}) {
  // Mirrors WaImageBubble's structure but renders a gray placeholder where
  // the photo would go, so scenes can demo the layout before any imagery.
  const bubbleBg = theme === 'dark'
    ? (side === 'out' ? '#005c4b' : '#1f2c33')
    : (side === 'out' ? '#d9fdd3' : '#ffffff');
  const text = theme === 'dark' ? '#e9edef' : '#111b21';
  const meta = theme === 'dark' ? 'rgba(233,237,239,0.6)' : '#667781';
  const radius = side === 'out'
    ? '14px 14px 4px 14px'
    : '14px 14px 14px 4px';
  return (
    <div
      style={{
        borderRadius: radius,
        background: bubbleBg,
        color: text,
        padding: 4,
        boxShadow: '0 1px 0.5px rgba(11,20,26,0.13)',
        width: width + 8,
      }}
    >
      <ImagePlaceholder width={width} theme={theme} />
      {caption && (
        <div style={{ padding: '4px 8px 6px' }}>
          <span style={{ fontSize: 14, lineHeight: 1.4 }}>{caption}</span>
          <span
            style={{
              float: 'right',
              marginLeft: 8,
              marginTop: 2,
              fontSize: 11,
              color: meta,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
            }}
          >
            {timestamp}
            {side === 'out' && <PlaceholderTicks kind={ticks} size={15} />}
          </span>
          <div style={{ clear: 'both' }} />
        </div>
      )}
    </div>
  );
}

// 4) PRODUCT CAROUSEL — shopping flow. Customer asks about a category,
// the bot answers in text + sends a 3-card carousel of products. The
// customer picks one and the bot adds it to cart. Image slots use
// ImagePlaceholder so the layout reads cleanly before real product photos
// are wired in.
export function WaChatScene_ProductCarousel({ theme = 'light', width = 480, height = 820 }) {
  const productCard = (label, price, body) => ({
    image: <ImagePlaceholder width={200} theme={theme} />,
    body: (
      <span>
        <strong style={{ display: 'block', marginBottom: 2, letterSpacing: '-0.005em' }}>
          {label} · <span style={{ color: theme === 'dark' ? '#06cf9c' : '#0a8a4f' }}>{price}</span>
        </strong>
        <span style={{ fontSize: 12.5, lineHeight: 1.35 }}>{body}</span>
      </span>
    ),
    actions: [
      { kind: 'link',  label: 'Buy now' },
      { kind: 'reply', label: 'Send more like this' },
    ],
  });

  const products = [
    productCard('Linen midi',   '$89', 'Lightweight, breathable, made for warm afternoons.'),
    productCard('Floral wrap',  '$69', 'Hand-printed florals on soft viscose.'),
    productCard('Sun-bleached', '$79', 'Vintage wash denim, easy fit, weekend-ready.'),
  ];

  return (
    <WaChatSurface
      theme={theme}
      name="Bloom AI"
      subtitle="online"
      avatar={<BotMarkAvatar size={36} />}
      composerPlaceholder="Message"
      width={width}
      height={height}
    >
      <WaChatRow side="out" theme={theme}>
        <WaTextBubble side="out" theme={theme} timestamp="3:02 PM" ticks="read">
          Got any new summer dresses?
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="3:02 PM">
          Yes! Here are our top picks 👇
        </WaTextBubble>
      </WaChatRow>
      {/* Carousel — fixed-width cards (210 px) that overflow past the
          chat surface to the right, exactly like a real WhatsApp horizontal
          slider. The first ~1.7 cards are visible inside the chat; the
          third card extends past the right edge and is clipped by the
          surface's `overflow: hidden`, signalling "swipe for more" without
          us having to render an extra peek hint. The conversation ENDS at
          the carousel — picking happens off-frame. */}
      <div
        style={{
          alignSelf: 'flex-start',
          width: 'max-content',
          margin: '4px 0 4px 10px',
        }}
      >
        <WaCardCarousel
          theme={theme}
          cardWidth={220}
          gap={8}
          cards={products}
        />
      </div>
    </WaChatSurface>
  );
}

// Image scene — receipt scan for a return. Customer photos a paper receipt
// and asks to return the item; the bot reads the receipt (OCR + order
// lookup), pulls back the order details, and offers to start the return.
// Distinct AI vision moment: "extract structured data from a paper image".
export function WaChatScene_ImageReply({ theme = 'light', width = 480, height = 820 }) {
  return (
    <WaChatSurface
      theme={theme}
      name="Returns AI"
      subtitle="online"
      avatar={<BotMarkAvatar size={36} />}
      composerPlaceholder="Message"
      width={width}
      height={height}
    >
      <WaChatRow side="out" theme={theme}>
        <WaImageBubblePlaceholder
          side="out"
          theme={theme}
          caption="I'd like to return this — never used."
          timestamp="4:21 PM"
          width={248}
        />
      </WaChatRow>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="4:21 PM">
          Got it — <strong>Order #4521</strong>, purchased{' '}
          <strong>Feb 14</strong>, total <strong>₹2,499</strong>. Refund
          window closes <strong>Mar 6</strong> ✓
        </WaTextBubble>
      </WaChatRow>
      <WaChatRow side="in" theme={theme}>
        <WaTextBubble side="in" theme={theme} timestamp="4:21 PM">
          Want me to start the return now?
        </WaTextBubble>
      </WaChatRow>
    </WaChatSurface>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Sequenced scenario step — wheel-carousel transition. Each chat enters
// from the right rotated clockwise, swings into the center upright, holds,
// then exits to the left rotated counter-clockwise. Reads like cards on a
// rotating wheel passing through a center "visible area" — same metaphor
// as the user's sketch.
//
//   ┌────────── visible area ──────────┐
//   ┊      ╱╲                ╲╱      ┊
//   ┊  exiting    centered    entering  ┊
//   ┊  ←  -22°    upright    +22°  ←   ┊
//   └─────────────────────────────────┘
//
// Animation scale (a small entrance pop) is multiplied with the user's
// `scale` prop so the whole chat window can also be sized up uniformly.
// ════════════════════════════════════════════════════════════════════════════
function ChatStep({ start, end, scale = 1, children }) {
  const { localTime } = useSprite();
  const ENTER_DUR = 0.65;
  const EXIT_DUR  = 0.60;
  const enter = Easing.easeOutCubic(clamp((localTime - start) / ENTER_DUR, 0, 1));
  const exit  = Easing.easeInCubic(clamp((localTime - (end - EXIT_DUR)) / EXIT_DUR, 0, 1));
  if (localTime < start - 0.05) return null;
  if (localTime > end + 0.05) return null;

  const TRAVEL_PX = 720;   // horizontal distance off-canvas in either direction
  const ROT_DEG   = 22;    // outward rotation at the off-canvas extremes
  // tx/rot: while entering, comes in from +TRAVEL/+ROT; while exiting, leaves
  // to -TRAVEL/-ROT. Note `enter` and `exit` never overlap (entrance is the
  // first ENTER_DUR; exit is the last EXIT_DUR), so the two contributions
  // simply add.
  const tx  = (1 - enter) * TRAVEL_PX - exit * TRAVEL_PX;
  const rot = (1 - enter) * ROT_DEG   - exit * ROT_DEG;
  const animScale = (0.88 + enter * 0.12) * (1 - exit * 0.10);
  const totalScale = animScale * scale;
  // Opacity ramps quickly; most of the visual story is in the transform.
  const fadeIn  = clamp(enter * 1.6, 0, 1);
  const fadeOut = clamp(exit * 1.6, 0, 1);
  const opacity = fadeIn * (1 - fadeOut);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
        transform: `translateX(${tx}px) rotate(${rot}deg) scale(${totalScale})`,
        transformOrigin: '50% 50%',
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </div>
  );
}

// ShotD_RichTypes — sequence of three chat scenarios with blur cross-fades
// between them. 14-s budget split: text (0–4.8), voice (4.8–9.4), image
// (9.4–14). Each scenario is a full 520×860 chat surface so the chat is the
// hero of the frame. Each step's `ChatStep` wrapper handles the blur+fade
// in/out so the previous scenario softens into the background while the
// next sharpens into focus.
const SHOT_D_LABELS = [
  { label: 'Product carousel',  range: [0.00, 14.00] },
];

function ShotDLabel() {
  const { localTime } = useSprite();
  const idx = SHOT_D_LABELS.findIndex(s => localTime >= s.range[0] && localTime <= s.range[1]);
  const active = idx === -1 ? 0 : idx;
  return (
    <span
      className="text-caption font-bold uppercase"
      style={{
        letterSpacing: '0.16em',
        color: 'hsl(var(--muted-foreground))',
      }}
    >
      Shot D · {Math.round(SHOT_D_LABELS[active].range[0])}–{Math.round(SHOT_D_LABELS[active].range[1])} s · {SHOT_D_LABELS[active].label}
    </span>
  );
}

export function ShotD_RichTypes() {
  return (
    <div
      className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center"
      style={{ padding: '40px 60px', gap: 22 }}
    >
      <ShotDLabel />

      {/* Stage area for the chat surface. Image-reply was lifted into the
          dedicated ShotImageMorph scene that runs just before this one,
          so this shot now leads with the product carousel. */}
      <div style={{ position: 'relative', width: 600, height: 920 }}>
        <ChatStep start={0.00} end={14.0} scale={1.4}>
          <WaChatScene_ProductCarousel  theme="light" width={380} height={620} />
        </ChatStep>
      </div>
    </div>
  );
}

// 38 → 46 — message templates
export function ShotE_Templates() {
  return (
    <ShotPlaceholder
      badge="Shot E · 38–46s"
      title="Message templates"
      description="Dashboard → Templates → pre-approved → sent → delivered ✓✓"
    />
  );
}

// 46 → 53 — access control
export function ShotF_AccessControl() {
  return (
    <ShotPlaceholder
      badge="Shot F · 46–53s"
      title="Block specific numbers or country codes"
      description="Settings → blocklist toggle → country code dropdown → number blocked"
    />
  );
}

// 53 → 60 — custom waiting messages
export function ShotG_WaitingMsg() {
  return (
    <ShotPlaceholder
      badge="Shot G · 53–60s"
      title="Custom waiting messages"
      description="Complex question → friendly waiting line → full reply"
    />
  );
}

// 60 → 70 — unified conversations inbox
export function ShotH_Inbox() {
  return (
    <ShotPlaceholder
      badge="Shot H · 60–70s"
      title="Conversations inbox"
      description="Dashboard inbox with WhatsApp threads, each tagged with WA icon"
    />
  );
}

// Scene_Outro — matches the IntroOutro family (outro3 variant, "YourGPT"
// brand stamp + URL).
export function Scene_Outro() {
  return (
    <div className="theme" style={{ position: 'absolute', inset: 0 }}>
      <IntroOutro
        variant="outro3"
        theme="light"
        align="center"
        title="YourGPT"
        url="yourgpt.ai"
      />
    </div>
  );
}
