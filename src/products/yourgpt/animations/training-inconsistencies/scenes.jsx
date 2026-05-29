// Static "shot" compositions for Training Data Inconsistencies (Vite port).
// Layout-first: chat-app style, user rows pinned right, bot rows pinned left,
// max-width 70% of the centered container.
//
// Visual language note: this project uses oversized chrome (84px avatars,
// 72% width, big bubble padding) intentionally — the educational shots
// rely on big readable bubbles to land "two answers contradict" at a
// glance. So it does NOT adopt @lib/chat-bubbles' layout components
// (which are sized for productized chat threads). It DOES, however, share
// the visual TOKENS — PRIMARY_SURFACE for the bot identity disc — so
// colour/shadow language stays in sync as the studio evolves.
import React from 'react';
import { IntroOutro } from '@shared/components/intro-outro';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import { Icon } from '@shared/components/icons';
import { PRIMARY_SURFACE } from '@shared/components/chat-bubbles';
import { useSprite, Easing, clamp } from '@lib/stage';
import { CameraRig } from '@shared/components/camera-rig';
import logoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// ────────────────────────────────────────────────────────────────────────
// ExitWipe — top-to-bottom soft-edge wipe-out that fires in a scene's
// last 0.85 s, with a vertical Gaussian motion blur whose amplitude peaks
// mid-wipe and settles at the start/end. Mirror of the email-chatbot
// scene transitions so the visual language stays consistent across the
// whole studio.
//
// To wire into a scene:
//   1. Extend the outgoing <Sprite>'s `end` by 0.85 s (overlaps the next).
//   2. Wrap the outgoing scene in <ExitWipe>.
// ────────────────────────────────────────────────────────────────────────
export function ExitWipe({ children }) {
  const { localTime: t, duration } = useSprite();
  const EXIT_DUR = 0.85;
  const exitT = clamp((t - (duration - EXIT_DUR)) / EXIT_DUR, 0, 1);
  const inExit = exitT > 0;

  const eased = inExit ? Easing.easeInOutCubic(exitT) : 0;
  const SOFT = 18;
  const edgeStart = eased * (100 + SOFT) - SOFT;
  const edgeEnd   = edgeStart + SOFT;
  const maskGradient = `linear-gradient(to bottom, transparent ${edgeStart}%, black ${edgeEnd}%)`;

  const motionVel = inExit ? Math.sin(eased * Math.PI) : 0;
  const vBlur = motionVel * 14;

  return (
    <>
      {inExit && (
        <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden>
          <defs>
            <filter id="ti-scene-exit-vblur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: inExit ? 10 : 'auto',
          WebkitMaskImage: inExit ? maskGradient : undefined,
          maskImage:        inExit ? maskGradient : undefined,
          WebkitMaskSize: '100% 100%',
          maskSize:        '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat:        'no-repeat',
          filter: vBlur > 0.1 ? 'url(#ti-scene-exit-vblur)' : undefined,
          willChange: inExit ? 'mask-image, filter' : 'auto',
        }}
      >
        {children}
      </div>
    </>
  );
}

// Bubble entry — fade + lift, no edge-anchored scale. The Lift atom in
// @lib/chat-bubbles uses scale + edge transformOrigin which produces a
// subtle horizontal jitter at the bubble edge during entry; for these
// oversized educational bubbles that reads as a layout shift. We keep
// translateY + opacity only and pivot from center so any residual scale
// can't drag a visible edge.
//   • physics-subtle-deformation — kept under 0.04 of identity, centered
//   • easing-entrance-ease-out  — easeOutCubic, no overshoot pulling edges
//   • duration-small-state      — 0.32s lands inside the snappy band
function bubbleEntry(localTime, appearAt, { from = 14, dur = 0.32 } = {}) {
  if (appearAt == null) return { opacity: 1, ty: 0, sc: 1 };
  const raw   = clamp((localTime - appearAt) / dur, 0, 1);
  const eased = Easing.easeOutCubic(raw);
  return {
    opacity: eased,
    ty: (1 - eased) * from,
    sc: 0.985 + eased * 0.015,
  };
}

const PILL_SQUIRCLE = {
  borderRadius: 9999,
  cornerShape: 'squircle',
  WebkitCornerShape: 'squircle',
};

// Bubble: card surface + hairline border + layered shadow (md token) +
// a 1-px inner top-rim highlight so the bubble reads "lit from above"
// instead of the previous flat sticker. Tokens come from main.css —
// changing the shadow scale there ripples into every bubble in the
// movie. `textWrap: pretty` cleans up the last-line orphans the longer
// bot replies otherwise produce.
const BUBBLE_STYLE = {
  ...PILL_SQUIRCLE,
  background: 'hsl(var(--card))',
  color: 'hsl(var(--card-foreground))',
  border: '1px solid hsl(var(--border))',
  boxShadow: 'var(--shadow-md), var(--rim-light)',
  textWrap: 'pretty',
};

// ════════════════════════════════════════════════════════════════════════════
// Building blocks
// ════════════════════════════════════════════════════════════════════════════
// BotAvatarPrimary — the YourGPT identity disc. Same PRIMARY_SURFACE recipe
// the payment-chat BotAvatar uses (flat primary + 180° white sheen + 1px
// primary border + inset white top highlight + neutral drop shadow), just
// scaled up for the educational chrome. Logo masked white via brightness/
// invert. Sharing PRIMARY_SURFACE means a single edit there ripples to
// every bot identity in the studio.
export function BotAvatarPrimary({ size = 96 }) {
  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        ...PRIMARY_SURFACE,
        width: size, height: size,
      }}
    >
      <img
        src={logoUrl}
        alt="YourGPT"
        style={{
          width: size * 0.58, height: size * 0.58,
          filter: 'brightness(0) invert(1)',
          position: 'relative', zIndex: 1,
        }}
      />
    </div>
  );
}

function TypingDots({ color = 'hsl(var(--muted-foreground))' }) {
  return (
    <span className="inline-flex items-center gap-2">
      {[0, 1, 2].map(i => (
        <span key={i}
          className="inline-block rounded-full"
          style={{ width: 10, height: 10, background: color, opacity: 0.6 }}
        />
      ))}
    </span>
  );
}

export function Bubble({ children, className = '' }) {
  return (
    <div
      className={`px-9 py-6 text-body-lg font-medium inline-block ${className}`}
      style={{ ...BUBBLE_STYLE, letterSpacing: '-0.005em' }}
    >
      {children}
    </div>
  );
}

// Map a source `kind` (PDF/DOC/WEB/FAQ) to the matching icon name in @lib/icons.
const KIND_ICON = { PDF: 'pdf', DOC: 'doc', WEB: 'web', FAQ: 'faq' };

// SourceBadge: hairline pill with a recessed icon-chip on the left.
// Recessed = a faint inset shadow so the chip looks "let into" the pill
// rather than tacked on top. The destructive variant pulls the same
// trick in --destructive ink.
export function SourceBadge({ kind = 'PDF', label = 'Refund Policy', variant = 'default' }) {
  const isDestructive = variant === 'destructive';
  const pillBg   = isDestructive ? 'hsl(var(--destructive) / 0.08)' : 'hsl(var(--muted))';
  const pillText = isDestructive ? 'hsl(var(--destructive))'        : 'hsl(var(--muted-foreground))';
  const pillBd   = isDestructive ? 'hsl(var(--destructive) / 0.20)' : 'hsl(var(--border))';
  const chipBg   = isDestructive ? 'hsl(var(--destructive) / 0.14)' : 'hsl(var(--foreground) / 0.05)';
  const chipText = isDestructive ? 'hsl(var(--destructive))'        : 'hsl(var(--foreground) / 0.70)';
  return (
    <div
      className="inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1 text-body-sm font-medium"
      style={{
        ...PILL_SQUIRCLE,
        background: pillBg,
        color: pillText,
        border: `1px solid ${pillBd}`,
        boxShadow: 'var(--shadow-xs)',
      }}
    >
      <span
        className="inline-flex items-center justify-center shrink-0"
        style={{
          width: 32, height: 32,
          borderRadius: 'var(--radius-sm)',
          background: chipBg,
          color: chipText,
          boxShadow: 'inset 0 0 0 1px hsl(var(--foreground) / 0.04)',
        }}
      >
        <Icon name={KIND_ICON[kind] || 'pdf'} size={18} strokeWidth={1.8} />
      </span>
      <span style={{ letterSpacing: '-0.005em' }}>{label}</span>
    </div>
  );
}

function UserRow({ text, seed, bg, appearAt }) {
  const { localTime } = useSprite();
  const { opacity, ty, sc } = bubbleEntry(localTime, appearAt);
  return (
    <div
      className="self-end flex items-center gap-6"
      style={{
        maxWidth: '72%',
        opacity,
        transform: `translateY(${ty}px) scale(${sc})`,
        transformOrigin: '50% 50%',
        willChange: appearAt != null ? 'opacity, transform' : undefined,
      }}
    >
      <Bubble>{text}</Bubble>
      <LocalAvatar seed={seed} size={84} bg={bg} />
    </div>
  );
}

function BotRow({ children, badge, appearAt }) {
  const { localTime } = useSprite();
  const { opacity, ty, sc } = bubbleEntry(localTime, appearAt);
  return (
    <div
      className="self-start flex items-start gap-5"
      style={{
        maxWidth: '72%',
        opacity,
        transform: `translateY(${ty}px) scale(${sc})`,
        transformOrigin: '50% 50%',
        willChange: appearAt != null ? 'opacity, transform' : undefined,
      }}
    >
      <BotAvatarPrimary size={84} />
      <div className="flex flex-col items-start gap-4 min-w-0">
        <Bubble>{children}</Bubble>
        {badge}
      </div>
    </div>
  );
}

// Reusable bot response — bubble + badge column WITHOUT an avatar.
// Used in side-by-side comparison shots where multiple responses are stacked.
function BotResponse({ children, badge, align = 'start' }) {
  return (
    <div className={`flex flex-col gap-3 items-${align}`}>
      <Bubble>{children}</Bubble>
      {badge}
    </div>
  );
}

// Red zigzag conflict marker between two contradicting bot responses.
function ConflictMarker({ size = 56 }) {
  const stroke = 'hsl(var(--destructive))';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      style={{ flexShrink: 0 }}
      aria-label="contradiction"
    >
      <path
        d="M22 4 L14 22 L22 22 L14 38 M34 18 L42 34 L34 34 L42 52"
        stroke={stroke}
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Single scene-title primitive — every scene uses this so titles are
// always the same size (text-title-1 = 56 px), tracking, weight, and
// vertical position. Optional subtitle below.
//   • type-text-wrap-balance-headings — keeps multi-line titles even
//   • type-text-wrap-pretty            — fewer orphans in the subtitle
function SceneTitle({ children, subtitle }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <h1
        className="text-title-1 font-bold"
        style={{ color: 'hsl(var(--foreground))', textWrap: 'balance' }}
      >
        {children}
      </h1>
      {subtitle && (
        <p
          className="text-body font-normal"
          style={{ color: 'hsl(var(--muted-foreground))', textWrap: 'pretty' }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

// TitledShot — pins a SceneTitle to a fixed top position and centers the
// rest of the composition in the remaining canvas space. Use for any
// scene where the title is the framing line (frames 5–8, 10).
//
// Top padding (120 px) is the single source-of-truth for where titles sit
// on every scene; change once here and it ripples everywhere.
function TitledShot({ title, subtitle, children, contentMaxWidth = 1100 }) {
  return (
    <div className="theme canvas-atmosphere absolute inset-0">
      {/* Title — pinned to top, same offset on every shot */}
      <div className="absolute left-0 right-0 flex justify-center" style={{ top: 120 }}>
        <SceneTitle subtitle={subtitle}>{title}</SceneTitle>
      </div>

      {/* Content — centered in the remaining canvas */}
      <div className="absolute inset-0 flex items-center justify-center px-12">
        <div className="w-full" style={{ maxWidth: contentMaxWidth }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// `min-height` locks the inner column to the tallest possible exchange
// (UserRow + gap + BotRow with reply + source badge ≈ 360 px) so the
// flex `items-center` centering doesn't reflow between sprites. Without
// this, ShotA's single UserRow sits at canvas centre and then jumps up
// when ShotB mounts a second row — the layout-shift glitch you saw.
// With the lock, every chat shot reserves the same column area; items
// pack to the top of the column (`justifyContent: flex-start`), so the
// user bubble stays put while the bot row slides in below.
const CHAT_COLUMN_MIN_HEIGHT = 360;

function ShotFrame({ children }) {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12"
    >
      <div
        className="w-full max-w-[1024px] flex flex-col gap-y-12 relative"
        style={{
          minHeight: CHAT_COLUMN_MIN_HEIGHT,
          justifyContent: 'flex-start',
        }}
      >
        {children}
      </div>
    </div>
  );
}

// Pushes children visually "to the back" — scaled down, lifted up, faded.
// Used to keep prior chat exchanges legible-but-receded while a new
// exchange takes the foreground. No blur (it muddied small text on the
// X-share crop and read as a lens-defocus rather than a hierarchy cue).
//
// `animateFrom` (seconds) opts into a one-shot transition from the full
// foreground state to the receded state — used at the start of ShotD when
// the first exchange retreats to make room for the second. Subsequent
// shots (E, F) leave it unset so the receded layer carries over silently.
// translateY is tuned to keep the receded layer fully above the new
// exchange's UserRow once the column lock (CHAT_COLUMN_MIN_HEIGHT = 360)
// is in effect. With the column centred at canvas y=540 and the new
// UserRow landing at y=360, the receded BotRow at scale 0.72 has to
// clear y=360 — −260 leaves a small breathing band, no overlap.
const RECEDE_TRANSLATE_Y = -260;
const RECEDE_SCALE       = 0.72;
const RECEDE_OPACITY     = 0.32;

function Receded({ children, animateFrom = null }) {
  const { localTime } = useSprite();
  let p = 1;
  if (animateFrom != null) {
    p = Easing.easeOutCubic(clamp((localTime - animateFrom) / 0.6, 0, 1));
  }
  const ty = RECEDE_TRANSLATE_Y * p;
  const sc = 1 - (1 - RECEDE_SCALE) * p;
  const opacity = 1 - (1 - RECEDE_OPACITY) * p;
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        transform: `translateY(${ty}px) scale(${sc})`,
        opacity,
        transformOrigin: '50% 50%',
        pointerEvents: 'none',
        willChange: animateFrom != null ? 'opacity, transform' : undefined,
      }}
    >
      {children}
    </div>
  );
}

// First exchange in its final settled form — used as the receded backdrop
// behind the second exchange (ChatExchange2). No animation here; the
// active chat-building animation lives in ChatExchange1 below.
function FirstExchange() {
  return (
    <ShotFrame>
      <UserRow
        text="What's your refund window?"
        seed="Olivia Chen"
        bg="#fce7f3"
      />
      <BotRow badge={<SourceBadge kind="PDF" label="Refund Policy" />}>
        <span>
          Our refund window is{' '}
          <strong style={{ color: 'hsl(var(--primary))' }}>30 days</strong>.
        </span>
      </BotRow>
    </ShotFrame>
  );
}

// BotMessage — the bot's chat row where the bubble's content morphs from
// loading dots to the actual reply *within the same message item*. The
// row mounts at `appearAt` showing typing dots; at `replyAt` the dots
// give way to the reply text (cross-fade) and the source badge fades in
// below. Bubble auto-resizes from typing-size to reply-size — that growth
// reads as the answer "landing" in the same bubble that was waiting.
//   • staging-one-focal-point — only the bubble morphs at the swap moment
//   • easing-entrance-ease-out — replyFade is a linear-clamped cubic
function BotMessage({ appearAt, replyAt, replyBadge, children }) {
  const { localTime } = useSprite();
  const { opacity, ty, sc } = bubbleEntry(localTime, appearAt);

  const sinceReply = localTime - replyAt;
  const replyFade  = clamp(sinceReply / 0.28, 0, 1);
  const badgeFade  = clamp((sinceReply - 0.10) / 0.30, 0, 1);
  const showReply  = sinceReply >= 0;

  return (
    <div
      className="self-start flex items-start gap-5"
      style={{
        maxWidth: '72%',
        opacity,
        transform: `translateY(${ty}px) scale(${sc})`,
        transformOrigin: '50% 50%',
        willChange: 'opacity, transform',
      }}
    >
      <BotAvatarPrimary size={84} />
      <div className="flex flex-col items-start gap-4 min-w-0">
        <Bubble>
          {showReply ? (
            <div style={{ opacity: replyFade, willChange: 'opacity' }}>
              {children}
            </div>
          ) : (
            <TypingDots />
          )}
        </Bubble>
        {replyBadge && showReply && (
          <div style={{ opacity: badgeFade, willChange: 'opacity' }}>
            {replyBadge}
          </div>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scenes / Shots
// ════════════════════════════════════════════════════════════════════════════

// Beat 1 — Intro · same shared <IntroOutro variant="intro2"> tile used
// by third-party-apps. Stacked title + subtitle with stagger word reveal,
// one tile, no separate squish-handoff. VO 1: "Improving your trained
// AI knowledge base." (0.10 → 2.16) — split lands the emphasis on
// "AI knowledge base." in the bolder subtitle row.
export function Scene1_Intro() {
  return (
    <div className="theme" style={{ position: 'absolute', inset: 0 }}>
      <IntroOutro
        variant="intro2"
        theme="dark"
        align="center"
        title="Improving your trained"
        subtitle="AI knowledge base."
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Outro — brand smash lockup. Same sizes and timing as the
// email-chatbot outro brand stamp (REST_SIZE 96, wordmark 56, URL 26
// at bottom 64) so the studio has one consistent brand close.
//   Phase 1 (0.0 → 0.5)  YourGPT logo disc pops in at center (easeOutBack)
//   Phase 2 (0.9 → 1.5)  "YourGPT" wordmark flies in from right + motion blur
//   Phase 3 (1.4 → 1.6)  Squash on impact (inner symbol pinches, disc round)
//   Phase 4 (1.8 → 2.3)  yourgpt.ai URL fades in below
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Outro() {
  const { localTime: t, duration } = useSprite();
  const exit = clamp((t - (duration - 0.5)) / 0.5, 0, 1);

  const popP       = Easing.easeOutBack(clamp(t / 0.50, 0, 1));
  const popOpacity = Easing.easeOutCubic(clamp(t / 0.30, 0, 1));

  const smashP = Easing.easeOutBack(clamp((t - 0.90) / 0.60, 0, 1));

  const squashRaw = clamp((t - 1.40) / 0.18, 0, 1);
  const squashAmt = Math.sin(squashRaw * Math.PI);
  const innerScaleY = 1 - 0.14 * squashAmt;
  const innerScaleX = 1 + 0.06 * squashAmt;

  const urlT = Easing.easeOutCubic(clamp((t - 1.80) / 0.50, 0, 1));

  const REST_SIZE   = 96;                    // matches email-chatbot
  const ROW_LOGO_X  = 90;
  const logoOffsetX = ROW_LOGO_X * (1 - smashP);
  const textOffsetX = (1 - smashP) * 150;
  const textBlur    = (1 - smashP) * 6;
  const textScale   = 1 + (1 - smashP) * 0.18;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        background: 'hsl(var(--background))',
        opacity: 1 - exit,
      }}
    >
      {/* Centered logo + wordmark row */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* Logo disc — rounded primary-gradient circle, squash applied
              to the INNER symbol only so the disc stays a clean round. */}
          <div
            style={{
              width: REST_SIZE, height: REST_SIZE,
              borderRadius: '50%',
              flexShrink: 0,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
              boxShadow: '0 6px 18px hsl(231 90% 50% / 0.32), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(231 50% 18% / 0.30)',
              opacity: popOpacity,
              transform: `translateX(${logoOffsetX}px) scale(${popP})`,
              transformOrigin: '50% 50%',
              willChange: 'transform, opacity',
            }}
          >
            <img
              src={logoUrl}
              alt="YourGPT"
              style={{
                width: REST_SIZE * 0.58, height: REST_SIZE * 0.58,
                display: 'block',
                filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 50% 18% / 0.30))',
                transform: `scale(${innerScaleX}, ${innerScaleY})`,
                transformOrigin: 'center',
                willChange: 'transform',
              }}
            />
          </div>
          {/* "YourGPT" wordmark — flies in from right with motion-blur */}
          <span style={{
            fontSize: 56,                              // matches email-chatbot
            fontWeight: 700,
            letterSpacing: '-0.05em',
            color: 'hsl(var(--foreground))',
            lineHeight: 1,
            opacity: clamp(smashP * 1.1, 0, 1),
            transform: `translateX(${textOffsetX}px) scale(${textScale})`,
            filter: `blur(${textBlur}px)`,
            transformOrigin: '0% 50%',
            willChange: 'transform, filter, opacity',
          }}>
            YourGPT
          </span>
        </div>
      </div>

      {/* yourgpt.ai — anchored bottom of canvas. */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, bottom: 64,                 // matches email-chatbot
        display: 'flex', justifyContent: 'center',
        opacity: urlT,
        transform: `translateY(${(1 - urlT) * 8}px)`,
        willChange: 'transform, opacity',
        pointerEvents: 'none',
      }}>
        <span style={{
          fontSize: 26,                                // matches email-chatbot
          fontWeight: 500,
          color: 'hsl(var(--muted-foreground))',
          letterSpacing: '0.01em',
        }}>
          yourgpt.ai
        </span>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ChatExchange1 — first exchange, all in one sprite. Replaces the old
// ShotA / ShotB / ShotC trio. Single sprite means:
//   • The chat column doesn't re-mount between beats, so no cross-sprite
//     layout shift.
//   • The bot bubble persists as one item — typing dots morph into the
//     reply inside that bubble (BotMessage handles the swap).
// Pacing is intentionally tight (user landed by ~0.4s, typing ~0.5s,
// reply at 2.4s) — the prior 4-second-per-shot cadence felt sluggish.
// ════════════════════════════════════════════════════════════════════════════
export function ChatExchange1() {
  return (
    <ShotFrame>
      <UserRow
        appearAt={0.05}
        text="What's your refund window?"
        seed="Olivia Chen"
        bg="#fce7f3"
      />
      <BotMessage
        appearAt={0.55}
        replyAt={2.4}
        replyBadge={<SourceBadge kind="PDF" label="Refund Policy" />}
      >
        <span>
          Our refund window is{' '}
          <strong style={{ color: 'hsl(var(--primary))' }}>30 days</strong>.
        </span>
      </BotMessage>
    </ShotFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ChatExchange2 — second exchange. Replaces the old ShotD / ShotE / ShotF
// trio. First exchange retreats into the Receded backdrop while a new
// customer arrives and gets a contradicting answer (destructive badge),
// landing the "different answers" reveal.
// ════════════════════════════════════════════════════════════════════════════
export function ChatExchange2() {
  return (
    <>
      <Receded animateFrom={0}><FirstExchange /></Receded>
      <ShotFrame>
        <UserRow
          appearAt={0.65}
          text="Can I return an item after 2 weeks?"
          seed="Marcus Reed"
          bg="#dbeafe"
        />
        <BotMessage
          appearAt={1.15}
          replyAt={3.0}
          replyBadge={
            <SourceBadge kind="FAQ" label="FAQ — Returns" variant="destructive" />
          }
        >
          <span>
            Refunds are accepted within{' '}
            <strong style={{ color: 'hsl(var(--destructive))' }}>14 days</strong>.
          </span>
        </BotMessage>
      </ShotFrame>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot G — "Same question. Different answers." (storyboard frame 5)
// Side-by-side: same bot response component, two contradicting answers.
// ════════════════════════════════════════════════════════════════════════════
// ShotG — same question, two responses, but instead of a static side-by-
// side, the bot's reply *flips* between answer A (30 days, PDF) and
// answer B (14 days, FAQ). The user message stays pinned at top; the
// bot row swaps via a horizontal motion-blurred slide. Each "days"
// number lands with a variable-font weight morph + accent underline,
// so the contradiction reads as a transformation, not a comparison.
export function ShotG_SameQuestionDifferentAnswers() {
  const { localTime: t } = useSprite();

  // Beats — sprite-local seconds (0 → 5).
  const T = {
    questionAt:    0.20,   // user message lands
    answerAAt:     0.85,   // bot answer A bubble enters
    morphAFrom:    1.30,   // "30 days" wght-morph + underline begins
    morphADone:    1.95,
    aSlideStart:   2.70,   // answer A begins sliding left
    aSlideDone:    3.30,
    bSlideStart:   2.90,   // answer B starts sliding in (slight overlap)
    bSlideDone:    3.55,
    morphBFrom:    3.55,   // "14 days" wght-morph + underline begins
    morphBDone:    4.15,
  };

  // Slide progress (0 → 1) for each answer's transform.
  const aOut = clamp((t - T.aSlideStart) / (T.aSlideDone - T.aSlideStart), 0, 1);
  const bIn  = clamp((t - T.bSlideStart) / (T.bSlideDone - T.bSlideStart), 0, 1);
  const aTx  = -1100 * Easing.easeInCubic(aOut);            // 0 → −1100
  const bTx  = 1100 * (1 - Easing.easeOutCubic(bIn));       // 1100 → 0
  // Motion blur peaks mid-slide, settles at start + end. Same trick as
  // ExitWipe so the language matches across scenes.
  const aBlurH = 22 * Math.sin(aOut * Math.PI);
  const bBlurH = 22 * Math.sin(bIn  * Math.PI);
  // Answer A fades as it slides out; B fades in.
  const aOp = 1 - Easing.easeInCubic(aOut);
  const bOp = Easing.easeOutCubic(bIn);

  // Variable-font weight morph + accent underline progress for each number.
  const morphAP = Easing.easeOutCubic(clamp((t - T.morphAFrom) / (T.morphADone - T.morphAFrom), 0, 1));
  const morphBP = Easing.easeOutCubic(clamp((t - T.morphBFrom) / (T.morphBDone - T.morphBFrom), 0, 1));
  const wghtA   = 500 + 300 * morphAP;
  const wghtB   = 500 + 300 * morphBP;

  return (
    <ShotFrame>
      <UserRow
        text="What's your refund window?"
        seed="Olivia Chen"
        bg="#fce7f3"
        appearAt={T.questionAt}
      />

      {/* Bot reply slot — A and B layered; A slides out left, B slides in
          from right with horizontal motion blur. */}
      <div style={{ position: 'relative', minHeight: 200, width: '100%' }}>
        {/* Answer A — 30 days / Refund Policy PDF */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateX(${aTx}px)`,
            opacity: aOp,
            filter: aBlurH > 0.2 ? `blur(${aBlurH}px)` : 'none',
            willChange: 'transform, filter, opacity',
            pointerEvents: 'none',
          }}
        >
          <BotRow
            badge={<SourceBadge kind="PDF" label="Refund Policy" />}
            appearAt={T.answerAAt}
          >
            <span>
              Our refund window is{' '}
              <span style={{
                position: 'relative',
                display: 'inline-block',
                fontVariationSettings: `"wght" ${wghtA}`,
                color: 'hsl(var(--primary))',
                willChange: 'font-variation-settings',
              }}>
                30 days
                <span aria-hidden style={{
                  position: 'absolute',
                  left: 0, right: 0, bottom: -3,
                  height: 5,
                  background: 'hsl(var(--primary))',
                  transformOrigin: 'left center',
                  transform: `scaleX(${morphAP})`,
                  borderRadius: 3,
                  willChange: 'transform',
                }} />
              </span>.
            </span>
          </BotRow>
        </div>

        {/* Answer B — 14 days / FAQ Returns (destructive) */}
        {bIn > 0.001 && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translateX(${bTx}px)`,
              opacity: bOp,
              filter: bBlurH > 0.2 ? `blur(${bBlurH}px)` : 'none',
              willChange: 'transform, filter, opacity',
              pointerEvents: 'none',
            }}
          >
            <BotRow
              badge={<SourceBadge kind="FAQ" label="FAQ — Returns" variant="destructive" />}
            >
              <span>
                Refunds are accepted within{' '}
                <span style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontVariationSettings: `"wght" ${wghtB}`,
                  color: 'hsl(var(--destructive))',
                  willChange: 'font-variation-settings',
                }}>
                  14 days
                  <span aria-hidden style={{
                    position: 'absolute',
                    left: 0, right: 0, bottom: -3,
                    height: 5,
                    background: 'hsl(var(--destructive))',
                    transformOrigin: 'left center',
                    transform: `scaleX(${morphBP})`,
                    borderRadius: 3,
                    willChange: 'transform',
                  }} />
                </span>.
              </span>
            </BotRow>
          </div>
        )}
      </div>
    </ShotFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot H — "Different sources. Different updates." (storyboard frame 6)
// 4 source cards in the corners + a scribbled tangle in the center symbolising
// the contradiction across sources. Arrows point from each card toward the
// tangle so the tangle reads as the convergence of conflicting truths.
// ════════════════════════════════════════════════════════════════════════════
export function MiniSourceCard({ kind, label, days, conflict = false }) {
  const dayColor = conflict ? 'hsl(var(--destructive))' : 'hsl(var(--primary))';
  return (
    <div
      className="squircle flex flex-col gap-1.5 px-6 py-5"
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'hsl(var(--card))',
        border: `1px solid ${conflict ? 'hsl(var(--destructive) / 0.25)' : 'hsl(var(--border))'}`,
        boxShadow: conflict
          ? 'var(--shadow-md), 0 0 0 4px hsl(var(--destructive) / 0.05)'
          : 'var(--shadow-md), var(--rim-light)',
        minWidth: 240,
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-flex items-center justify-center shrink-0"
          style={{
            width: 32, height: 32,
            borderRadius: 6,
            background: conflict
              ? 'hsl(var(--destructive) / 0.12)'
              : 'hsl(var(--foreground) / 0.06)',
            color: conflict
              ? 'hsl(var(--destructive))'
              : 'hsl(var(--muted-foreground))',
          }}
        >
          <Icon name={KIND_ICON[kind] || 'pdf'} size={18} strokeWidth={1.8} />
        </span>
        <span
          className="text-body-sm font-medium truncate"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          {label}
        </span>
      </div>
      <span
        className="text-title-3 font-bold"
        style={{ color: dayColor }}
      >
        {days}
      </span>
    </div>
  );
}

// Hand-drawn-feel scribbled tangle — concentrates the eye on the "knot of
// conflicting answers" between the source cards.
function ScribbleTangle({ size = 220 }) {
  const stroke = 'hsl(var(--muted-foreground))';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      fill="none"
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      {/* Three overlapping looping curves — chaotic but readable. */}
      <path
        d="M 60 90
           C 30 60, 70 30, 110 50
           C 150 70, 80 100, 60 130
           C 40 160, 100 180, 140 160
           C 180 140, 150 100, 120 90
           C 90 80, 70 130, 100 150
           C 130 170, 170 130, 160 100"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.55"
      />
      <path
        d="M 80 70
           C 120 50, 170 80, 160 120
           C 150 160, 90 170, 70 140
           C 50 110, 110 90, 130 110
           C 150 130, 110 160, 80 140"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M 50 110
           C 70 90, 100 100, 110 130
           C 120 160, 90 170, 70 150
           C 50 130, 80 100, 130 110"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}

// Subtle dashed arrow pointing toward (cx, cy). Used to wire each corner
// card to the central tangle. `dx/dy` is the unit direction *from* the
// card toward the centre.
function CornerArrow({ direction = 'br' }) {
  // direction: 'br' (bottom-right toward center), 'bl', 'tr', 'tl'
  const stroke = 'hsl(var(--muted-foreground))';
  const paths = {
    br: 'M 6 6 C 18 22, 28 32, 44 44',   // top-left card → center (down-right)
    bl: 'M 54 6 C 42 22, 32 32, 16 44',  // top-right card → center (down-left)
    tr: 'M 6 54 C 18 38, 28 28, 44 16',  // bottom-left card → center (up-right)
    tl: 'M 54 54 C 42 38, 32 28, 16 16', // bottom-right card → center (up-left)
  };
  const arrowHead = {
    br: 'M 38 40 L 46 46 L 38 48',
    bl: 'M 22 40 L 14 46 L 22 48',
    tr: 'M 38 20 L 46 14 L 38 12',
    tl: 'M 22 20 L 14 14 L 22 12',
  };
  return (
    <svg width={60} height={60} viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <path d={paths[direction]} stroke={stroke} strokeWidth="2" strokeLinecap="round"
        strokeDasharray="4 5" fill="none" opacity="0.5" />
      <path d={arrowHead[direction]} stroke={stroke} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.7" />
    </svg>
  );
}

// Source chip — small editorial-feel pill that lists where one of the
// claims lives. Used inside SourceColumn under the giant figure. Mono
// caption type lends a documentary/forensic vibe.
function SourceChip({ kind, label, updated, tone = 'neutral' }) {
  const tokens = tone === 'conflict'
    ? { bg: 'hsl(var(--destructive) / 0.06)', border: 'hsl(var(--destructive) / 0.20)', icon: 'hsl(var(--destructive))' }
    : { bg: 'hsl(var(--card))',                border: 'hsl(var(--border))',             icon: 'hsl(var(--muted-foreground))' };
  return (
    <div
      className="squircle flex items-center gap-3 px-4 py-3"
      style={{
        borderRadius: 'var(--radius-lg)',
        background: tokens.bg,
        border: `1px solid ${tokens.border}`,
        boxShadow: '0 1px 2px hsl(231 50% 18% / 0.04)',
        minWidth: 280,
      }}
    >
      <span
        className="inline-flex items-center justify-center shrink-0"
        style={{
          width: 28, height: 28,
          borderRadius: 8,
          background: 'hsl(var(--background))',
          color: tokens.icon,
          border: `1px solid ${tokens.border}`,
        }}
      >
        <Icon name={KIND_ICON[kind] || 'pdf'} size={14} strokeWidth={1.8} />
      </span>
      <div className="flex flex-col min-w-0 flex-1">
        <span
          className="text-body-sm font-semibold truncate"
          style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.005em' }}
        >
          {label}
        </span>
        <span
          className="text-caption"
          style={{
            color: 'hsl(var(--muted-foreground))',
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 11,
            letterSpacing: '0.02em',
          }}
        >
          {updated}
        </span>
      </div>
    </div>
  );
}

// Editorial column — eyebrow → giant figure → unit → stack of source chips.
// `tone` switches the column between primary (the "right" answer) and
// destructive (the conflicting answer).
function SourceColumn({ tone, eyebrow, figure, unit, sources }) {
  const isConflict = tone === 'conflict';
  const figureColor = isConflict ? 'hsl(var(--destructive))' : 'hsl(var(--primary))';
  const eyebrowColor = isConflict ? 'hsl(var(--destructive))' : 'hsl(var(--primary))';
  return (
    <div className="flex flex-col items-center" style={{ flex: 1, gap: 18 }}>
      {/* Eyebrow chip — declares which "camp" this column belongs to */}
      <div
        className="squircle inline-flex items-center gap-2 px-3 py-1"
        style={{
          borderRadius: 'var(--radius-pill)',
          background: `${eyebrowColor.replace(')', ' / 0.10)')}`,
          color: eyebrowColor,
          letterSpacing: '0.10em',
        }}
      >
        <span
          style={{
            width: 6, height: 6, borderRadius: 999,
            background: eyebrowColor,
            boxShadow: `0 0 0 3px ${eyebrowColor.replace(')', ' / 0.20)')}`,
          }}
        />
        <span className="text-micro font-bold uppercase">{eyebrow}</span>
      </div>

      {/* Hero figure — typography is the story here. Tabular nums + tight
          tracking so the two columns feel like opposing weights of the
          same scale. */}
      <div className="flex items-baseline gap-3" style={{ marginTop: 4 }}>
        <span
          style={{
            color: figureColor,
            fontSize: 168,
            fontWeight: 800,
            lineHeight: 0.9,
            letterSpacing: '-0.06em',
            fontVariantNumeric: 'tabular-nums',
            textShadow: isConflict
              ? '0 18px 40px hsl(var(--destructive) / 0.20)'
              : '0 18px 40px hsl(var(--primary) / 0.18)',
          }}
        >
          {figure}
        </span>
        <span
          className="text-title-2 font-semibold"
          style={{
            color: 'hsl(var(--muted-foreground))',
            letterSpacing: '-0.015em',
          }}
        >
          {unit}
        </span>
      </div>

      {/* Source chips — subordinate metadata, stacked tight */}
      <div className="flex flex-col w-full items-center" style={{ gap: 10, marginTop: 6 }}>
        {sources.map((s, i) => (
          <SourceChip key={i} kind={s.kind} label={s.label} updated={s.updated} tone={tone} />
        ))}
      </div>
    </div>
  );
}

// Center fault-line — a thin vertical rule that fractures around an alert
// chip in the middle. Replaces the old scribble tangle with something
// more deliberate: the divider IS the conflict.
function FaultLine() {
  return (
    <div
      className="relative flex flex-col items-center"
      style={{ width: 88, alignSelf: 'stretch' }}
    >
      {/* Top half of the rule — fades up from chip area */}
      <div
        style={{
          flex: 1,
          width: 1,
          background: 'linear-gradient(180deg, transparent 0%, hsl(var(--border)) 36%, hsl(var(--border)) 100%)',
        }}
      />
      {/* Stack: the alert chip + "conflict" eyebrow live in one cluster
          so the rule has a single clean break. */}
      <div className="flex flex-col items-center" style={{ gap: 10 }}>
        <div
          className="squircle inline-flex items-center justify-center"
          style={{
            width: 56, height: 56,
            borderRadius: 999,
            background: 'hsl(var(--background))',
            border: '1px solid hsl(var(--destructive) / 0.30)',
            color: 'hsl(var(--destructive))',
            boxShadow: '0 0 0 8px hsl(var(--background)), 0 0 0 9px hsl(var(--destructive) / 0.10), 0 14px 28px hsl(var(--destructive) / 0.18)',
          }}
        >
          <Icon name="alert" size={22} strokeWidth={2.2} />
        </div>
        <span
          className="text-micro font-bold uppercase"
          style={{
            color: 'hsl(var(--muted-foreground))',
            letterSpacing: '0.22em',
            fontSize: 10,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
          }}
        >
          Conflict
        </span>
      </div>
      {/* Bottom half */}
      <div
        style={{
          flex: 1,
          width: 1,
          background: 'linear-gradient(180deg, hsl(var(--border)) 0%, hsl(var(--border)) 64%, transparent 100%)',
        }}
      />
    </div>
  );
}

export function ShotH_DifferentSources() {
  return (
    <TitledShot
      title={<>
        Different sources.{' '}
        <span style={{ color: 'hsl(var(--destructive))' }}>Different answers.</span>
      </>}
      subtitle="Refund window — which one is correct?"
      contentMaxWidth={1180}
    >
      {/* Editorial split-screen — two columns of giant numbers, fault-line
          divider in between. The hero typography (168pt tabular figures)
          carries the contradiction; source chips are subordinate metadata. */}
      <div
        className="flex items-stretch justify-center w-full"
        style={{ gap: 32, paddingTop: 12 }}
      >
        <SourceColumn
          tone="primary"
          eyebrow="Sources A · B say"
          figure="30"
          unit="days"
          sources={[
            { kind: 'PDF', label: 'Refund Policy.pdf',     updated: 'updated 3 mo ago' },
            { kind: 'WEB', label: 'website /pricing',      updated: 'updated 1 yr ago' },
          ]}
        />

        <FaultLine />

        <SourceColumn
          tone="conflict"
          eyebrow="Sources C · D say"
          figure="14"
          unit="days"
          sources={[
            { kind: 'FAQ', label: 'FAQ — Returns',         updated: 'updated 6 mo ago' },
            { kind: 'DOC', label: 'Help Center article',   updated: 'updated 2 wk ago' },
          ]}
        />
      </div>
    </TitledShot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot I — "Scan pulse" (storyboard frame 7)
// YourGPT logo in the center on a primary disc with pulse rings; same four
// source cards float around the corners.
// ════════════════════════════════════════════════════════════════════════════
function PulseDisc({ size = 200 }) {
  // Pulse rings live entirely between the disc edge and the surrounding card
  // gutter. Tightened from 1.18/1.40/1.70 → 1.12/1.24/1.38 so the outer ring
  // stops well short of the corner cards.
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <div className="absolute rounded-full" style={{
        width: size * 1.38, height: size * 1.38,
        border: '1.5px solid hsl(var(--primary) / 0.16)',
      }} />
      <div className="absolute rounded-full" style={{
        width: size * 1.24, height: size * 1.24,
        border: '1.5px solid hsl(var(--primary) / 0.28)',
      }} />
      <div className="absolute rounded-full" style={{
        width: size * 1.12, height: size * 1.12,
        border: '1.5px solid hsl(var(--primary) / 0.42)',
      }} />
      {/* Solid disc with the YourGPT chatbot symbol (white) */}
      <div className="relative rounded-full flex items-center justify-center" style={{
        width: size, height: size,
        background:
          'radial-gradient(120% 120% at 30% 25%, hsl(231 100% 70%) 0%, hsl(var(--primary)) 55%, hsl(231 90% 50%) 100%)',
        boxShadow:
          'var(--shadow-primary), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(231 90% 30% / 0.40)',
      }}>
        <img
          src={logoUrl}
          alt="YourGPT"
          style={{
            width: size * 0.58, height: size * 0.58,
            filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 90% 25% / 0.35))',
          }}
        />
      </div>
    </div>
  );
}

export function ShotI_ScanPulse() {
  return (
    <TitledShot
      title="YourGPT scans every source."
      contentMaxWidth={1000}
    >
      <div className="flex justify-center">
        {/* Centered scanner with corner cards in a 3×3 grid */}
        <div
          className="grid items-center justify-items-center"
          style={{
            gridTemplateColumns: 'auto 160px auto',
            gridTemplateRows:    'auto 120px auto',
            columnGap: 40,
            rowGap: 40,
          }}
        >
          <MiniSourceCard kind="PDF" label="Refund Policy" days="30 days" conflict={false} />
          <span />
          <MiniSourceCard kind="FAQ" label="FAQ — Returns" days="14 days" conflict={true}  />

          <span />
          <PulseDisc size={200} />
          <span />

          <MiniSourceCard kind="WEB" label="Website"      days="30 days" conflict={false} />
          <span />
          <MiniSourceCard kind="DOC" label="Help Article" days="14 days" conflict={true}  />
        </div>
      </div>
    </TitledShot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot J — "Inconsistency detected" (storyboard frame 8)
// Toast-style alert with bell icon + red impact sparkles.
// ════════════════════════════════════════════════════════════════════════════
function BellIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8z
           M10 21a2 2 0 0 0 4 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ImpactSparkles() {
  // Five short red lines radiating from the top-left of the alert card —
  // the storyboard's "alert just landed" visual cue.
  const stroke = 'hsl(var(--destructive))';
  const lines = [
    { x1: 12, y1: 4,  x2: 14, y2: 14 },
    { x1: 30, y1: 8,  x2: 26, y2: 18 },
    { x1: 4,  y1: 22, x2: 14, y2: 22 },
    { x1: 8,  y1: 36, x2: 18, y2: 30 },
    { x1: 28, y1: 38, x2: 26, y2: 30 },
  ];
  return (
    <svg
      width={48}
      height={56}
      viewBox="0 0 48 56"
      fill="none"
      style={{ position: 'absolute', top: -12, left: -32, pointerEvents: 'none' }}
      aria-hidden="true"
    >
      {lines.map((l, i) => (
        <line key={i} {...l} stroke={stroke} strokeWidth="3" strokeLinecap="round" />
      ))}
    </svg>
  );
}

export function ShotJ_InconsistencyDetected() {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12"

    >
      <div className="relative">
        <ImpactSparkles />
        {/* Alert toast card */}
        <div
          className="relative flex items-center gap-5 px-7 py-5"
          style={{
            borderRadius: 'var(--radius-xl)',
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            boxShadow:
              'var(--shadow-xl), 0 0 0 6px hsl(var(--destructive) / 0.04), var(--rim-light)',
            minWidth: 460,
          }}
        >
          {/* Red bell badge — gradient solid disc to match the brand-disc treatment */}
          <div
            className="flex items-center justify-center shrink-0 rounded-full"
            style={{
              width: 56, height: 56,
              background:
                'radial-gradient(120% 120% at 30% 25%, hsl(0 84% 70%) 0%, hsl(var(--destructive)) 55%, hsl(0 70% 42%) 100%)',
              color: '#fff',
              boxShadow:
                'var(--shadow-destructive), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(0 70% 22% / 0.40)',
            }}
          >
            <Icon
              name="bell"
              size={28}
              color="#fff"
              style={{ filter: 'drop-shadow(0 1px 1px hsl(0 70% 18% / 0.35))' }}
            />
          </div>

          <div className="flex flex-col gap-0.5">
            <span
              className="text-micro font-bold uppercase"
              style={{ color: 'hsl(var(--destructive))' }}
            >
              Alert
            </span>
            <span
              className="text-title-3 font-semibold"
              style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.015em' }}
            >
              Inconsistency detected
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot J → L morph: the alert popup MORPHS into the inconsistencies panel.
// Same single-element-morph framework as the WhatsApp bubble morph in
// omnichannel-intro-v2 — one card grows from alert size (460×96) to panel
// size (1280×760), border-radius eases, alert content fades out and panel
// content fades in across the morph window.
//
// Replaces the old ShotJ + ShotK + ShotL trio with a continuous alert→panel
// reveal. Drop in over the same time window (~18s) in Animation.jsx.
// ════════════════════════════════════════════════════════════════════════════
export function ShotJ_AlertMorphToList() {
  const { localTime } = useSprite();

  // Beats — same easing language as the WhatsApp message bubble morph.
  //   0.10 → 0.55  alert popup springs in (subtle back-out punch)
  //   0.55 → 1.80  alert holds (with sparkles)
  //   1.80 → 3.10  morph to panel: width/height grow, radius eases
  //   2.10 → 2.85  filters + list fade in BELOW the alert header
  //   3.10 → end   panel state holds
  // The alert header (bell + ALERT + headline) STAYS visible the whole
  // time — it just becomes the panel's persistent header.
  const T = {
    alertIn:        0.10,
    alertSet:       0.55,
    holdEnd:        1.80,
    morphStart:     1.80,
    contentInFrom:  2.10,
    contentInDone:  2.85,
    morphDone:      3.10,
  };

  // Container dimensions for each phase. Panel is sized to just the
  // inconsistencies list (no dashboard chrome) — heading + filter chips
  // + 3 list rows + padding.
  const ALERT_W = 460;
  const ALERT_H = 96;
  const PANEL_W = 1140;
  const PANEL_H = 640;        // taller: rows now stack pill + title + sub
  const ALERT_R = 28;
  const PANEL_R = 28;         // squircle-style — matches --radius-2xl, soft + premium

  // Container width / height / border-radius — interpolated during morph.
  let w, h, br;
  if (localTime < T.morphStart) {
    w = ALERT_W; h = ALERT_H; br = ALERT_R;
  } else if (localTime < T.morphDone) {
    const t = clamp((localTime - T.morphStart) / (T.morphDone - T.morphStart), 0, 1);
    const e = Easing.easeInOutCubic(t);
    w = ALERT_W + (PANEL_W - ALERT_W) * e;
    h = ALERT_H + (PANEL_H - ALERT_H) * e;
    br = ALERT_R + (PANEL_R - ALERT_R) * e;
  } else {
    w = PANEL_W; h = PANEL_H; br = PANEL_R;
  }

  // Entry punch — subtler scale (0.78 → 1.0) matching the WhatsApp
  // ReplyBubble feel, easeOutBack.
  const tIn = clamp((localTime - T.alertIn) / (T.alertSet - T.alertIn), 0, 1);
  const entryScale = 0.78 + 0.22 * Easing.easeOutBack(tIn);
  const containerOpacity = clamp(tIn * 1.6, 0, 1);

  // Filters + list opacity — fade in mid-morph, after the container has
  // grown enough to fit them. easeOutQuad like the WhatsApp meta reveal.
  const contentOpacity = localTime < T.contentInFrom
    ? 0
    : Easing.easeOutQuad(clamp((localTime - T.contentInFrom) / (T.contentInDone - T.contentInFrom), 0, 1));

  const showSparkles = localTime >= T.alertIn && localTime < T.morphStart;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12"
    >
      <div className="relative" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {showSparkles && <ImpactSparkles />}

        {/* Single morphing card — grows from alert size → panel size */}
        <div
          className="squircle relative overflow-hidden"
          style={{
            width: w,
            height: h,
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: `${br}px`,
            boxShadow: localTime < T.morphStart
              ? 'var(--shadow-xl), 0 0 0 6px hsl(var(--destructive) / 0.04), var(--rim-light)'
              : 'var(--shadow-xl), var(--rim-light)',
            transform: `scale(${entryScale})`,
            opacity: containerOpacity,
            transformOrigin: 'top left',
            willChange: 'width, height, transform, opacity',
          }}
        >
          {/* Alert header — bell badge + ALERT label + headline.
              ALWAYS visible. Pinned to top-left of the card; the card
              grows around it during the morph. */}
          <div
            style={{
              position: 'absolute',
              left: 28,
              top: 20,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              pointerEvents: 'none',
            }}
          >
            <div
              className="flex items-center justify-center shrink-0 rounded-full"
              style={{
                width: 56, height: 56,
                background: 'radial-gradient(120% 120% at 30% 25%, hsl(0 84% 70%) 0%, hsl(var(--destructive)) 55%, hsl(0 70% 42%) 100%)',
                color: '#fff',
                boxShadow: 'var(--shadow-destructive), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(0 70% 22% / 0.40)',
              }}
            >
              <Icon name="bell" size={28} color="#fff" style={{ filter: 'drop-shadow(0 1px 1px hsl(0 70% 18% / 0.35))' }} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-micro font-bold uppercase" style={{ color: 'hsl(var(--destructive))' }}>Alert</span>
              <span className="text-title-3 font-semibold" style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.015em' }}>Inconsistency detected</span>
            </div>
          </div>

          {/* Filter chips — refined, normal text scale, more rounded.
              Active = filled with subtle xs-shadow; inactive = ghost outline. */}
          {contentOpacity > 0 && (
            <div
              style={{
                position: 'absolute',
                left: 40,
                right: 40,
                top: 124,
                opacity: contentOpacity,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              {['All (3)', 'High (1)', 'Medium (1)', 'Low (1)'].map((c, i) => {
                const active = i === 0;
                return (
                  <span
                    key={c}
                    className="squircle text-label font-semibold"
                    style={{
                      padding: '8px 16px',
                      borderRadius: 'var(--radius-pill)',
                      background: active ? 'hsl(var(--secondary))' : 'transparent',
                      color: active ? 'hsl(var(--secondary-foreground))' : 'hsl(var(--muted-foreground))',
                      border: '1px solid hsl(var(--border))',
                      boxShadow: active ? 'var(--shadow-xs)' : 'none',
                      letterSpacing: '-0.005em',
                    }}
                  >
                    {c}
                  </span>
                );
              })}
            </div>
          )}

          {/* Inconsistencies — each row is its own soft-bordered card,
              staggered spring-fade entry via `appearAt`. */}
          {contentOpacity > 0 && (
            <div
              className="flex flex-col gap-3"
              style={{
                position: 'absolute',
                left: 40,
                right: 40,
                top: 184,
                opacity: contentOpacity,
              }}
            >
              <InconsistencyRow
                priority="high"
                title="Refund Policy Duration"
                sub="30 days vs 14 days"
                sources={2}
                appearAt={T.contentInFrom + 0.00}
              />
              <InconsistencyRow
                priority="medium"
                title="Onboarding step order"
                sub="Sign-up → verify vs verify → sign-up"
                sources={3}
                appearAt={T.contentInFrom + 0.10}
              />
              <InconsistencyRow
                priority="low"
                title="Effective date — privacy policy"
                sub="Jan 1 vs Jan 5"
                sources={2}
                appearAt={T.contentInFrom + 0.20}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Dashboard chrome — Notion-style sidebar + main pane.
// Used by ShotK / ShotL to show "where the bot's user (the operator)
// experiences the alert" — keeps the visual language consistent across the
// dashboard beats of the storyboard.
// ════════════════════════════════════════════════════════════════════════════

// Skeleton sidebar — pure placeholder bars. Real menu items are
// intentionally hidden so the only legible content is the inconsistencies
// pane that follows.
function SkeletonSidebar() {
  // Mix of bar widths so it doesn't look mechanical
  const rows = [
    { w: 72,  block: true  }, // section header
    { w: 130 }, { w: 110 }, { w: 150 },
    { w: 60,  block: true  },
    { w: 140 }, { w: 100 }, { w: 160 }, { w: 120 },
    { w: 80,  block: true  },
    { w: 130 }, { w: 110 },
  ];
  return (
    <aside
      className="flex flex-col gap-2 px-4 py-5 shrink-0"
      style={{
        width: 230,
        background: 'hsl(var(--muted) / 0.45)',
        borderRight: '1px solid hsl(var(--border))',
      }}
    >
      {/* Workspace logo placeholder */}
      <div className="flex items-center gap-2 mb-4">
        <div
          className="rounded shrink-0"
          style={{ width: 22, height: 22, background: 'hsl(var(--muted))' }}
        />
        <SkeletonBar w={90} h={10} />
      </div>

      {rows.map((r, i) => (
        <div key={i} className={r.block ? 'mt-3' : ''}>
          <SkeletonBar
            w={r.w}
            h={r.block ? 8 : 10}
          />
        </div>
      ))}
    </aside>
  );
}

// Skeleton top bar — placeholder bars for breadcrumb / actions. Children
// (e.g. the notification bell) render in the right slot.
function SkeletonTopBar({ children }) {
  return (
    <header
      className="flex items-center justify-between px-6 py-4"
      style={{ borderBottom: '1px solid hsl(var(--border))' }}
    >
      <div className="flex items-center gap-3">
        <SkeletonBar w={120} h={10} />
        <SkeletonBar w={4}   h={10} />
        <SkeletonBar w={80}  h={10} />
      </div>
      <div className="flex items-center gap-3">
        <SkeletonBar w={140} h={10} />
        {children}
      </div>
    </header>
  );
}

function NotificationBell({ active = false, count = 1 }) {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{
        width: 36, height: 36,
        borderRadius: 8,
        background: active ? 'hsl(var(--destructive) / 0.10)' : 'transparent',
        color: active ? 'hsl(var(--destructive))' : 'hsl(var(--muted-foreground))',
      }}
    >
      <Icon name="bell" size={20} />
      {count > 0 && (
        <span
          className="absolute flex items-center justify-center text-micro font-bold"
          style={{
            top: 4, right: 4,
            width: 14, height: 14,
            borderRadius: 999,
            background: 'hsl(var(--destructive))',
            color: '#fff',
            border: '2px solid hsl(var(--background))',
          }}
        >
          {count}
        </span>
      )}
    </div>
  );
}

// Skeleton loading bars — for the "main pane" placeholder
function SkeletonBar({ w = '100%', h = 14 }) {
  return (
    <div
      style={{
        width: w, height: h,
        borderRadius: 6,
        background: 'hsl(var(--muted) / 0.7)',
      }}
    />
  );
}

function MainSkeleton() {
  return (
    <div className="flex flex-col gap-5 p-8">
      <SkeletonBar w="40%" h={28} />
      <SkeletonBar w="65%" h={14} />
      <div className="grid grid-cols-3 gap-4 mt-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-3 p-5"
            style={{
              borderRadius: 14,
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
            }}
          >
            <SkeletonBar w="60%" h={12} />
            <SkeletonBar w="100%" h={10} />
            <SkeletonBar w="80%" h={10} />
            <SkeletonBar w="40%" h={24} />
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-3 mt-2">
        <SkeletonBar w="100%" h={10} />
        <SkeletonBar w="92%" h={10} />
        <SkeletonBar w="78%" h={10} />
      </div>
    </div>
  );
}

// Cursor pointer SVG — used to indicate the user clicking
function CursorPointer({ size = 28, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" style={style} aria-hidden="true">
      <path
        d="M3 3 L3 18 L8.5 13.5 L11.5 21 L14.5 19.5 L11.5 12 L18 12 Z"
        fill="hsl(var(--foreground))"
        stroke="#fff"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot K — Dashboard with bell notification + cursor about to click
// ════════════════════════════════════════════════════════════════════════════
export function ShotK_DashboardBell() {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12"

    >
      {/* Outer "browser" frame for the dashboard */}
      <div
        className="squircle relative flex w-full overflow-hidden"
        style={{
          maxWidth: 1280,
          height: 760,
          background: 'hsl(var(--card))',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid hsl(var(--border))',
          boxShadow: 'var(--shadow-xl), var(--rim-light)',
        }}
      >
        <SkeletonSidebar />
        <div className="flex-1 flex flex-col min-w-0 relative">
          <SkeletonTopBar>
            <div className="relative">
              <NotificationBell active count={1} />
              {/* Cursor + tooltip pointing at the bell */}
              <CursorPointer
                size={32}
                style={{
                  position: 'absolute',
                  top: 24,
                  right: -2,
                }}
              />
              {/* Tooltip preview of the alert */}
              <div
                className="absolute flex items-center gap-3 px-4 py-3"
                style={{
                  top: 48,
                  right: -8,
                  width: 280,
                  borderRadius: 'var(--radius-md)',
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  boxShadow: 'var(--shadow-lg), var(--rim-light)',
                }}
              >
                <div
                  className="flex items-center justify-center shrink-0 rounded-full"
                  style={{
                    width: 32, height: 32,
                    background: 'hsl(var(--destructive) / 0.12)',
                    color: 'hsl(var(--destructive))',
                  }}
                >
                  <Icon name="bell" size={16} />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-body-sm font-semibold truncate">Inconsistency detected</span>
                  <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    Refund Policy · 2 sources disagree
                  </span>
                </div>
              </div>
            </div>
          </SkeletonTopBar>
          <MainSkeleton />
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot L — Inconsistencies list page (after the user clicks the bell)
// ════════════════════════════════════════════════════════════════════════════
const PRIORITY_TOKENS = {
  high:   { dot: 'hsl(var(--destructive))',           pillBg: 'hsl(var(--destructive) / 0.10)', text: 'hsl(var(--destructive))',      label: 'High'   },
  medium: { dot: 'hsl(var(--warning))',               pillBg: 'hsl(var(--warning) / 0.12)',     text: 'hsl(var(--warning))',          label: 'Medium' },
  low:    { dot: 'hsl(var(--muted-foreground) / 0.6)', pillBg: 'hsl(var(--muted))',              text: 'hsl(var(--muted-foreground))', label: 'Low'    },
};

// Priority pill — clean badge with halo'd dot. Type stays at text-label.
export function PriorityPill({ level }) {
  const t = PRIORITY_TOKENS[level];
  return (
    <span
      className="squircle inline-flex items-center gap-2 px-3 py-1 text-label font-semibold"
      style={{
        ...PILL_SQUIRCLE,
        background: t.pillBg,
        color: t.text,
        letterSpacing: '-0.005em',
      }}
    >
      <span
        style={{
          width: 7, height: 7, borderRadius: 999,
          background: t.dot,
          boxShadow: `0 0 0 3px ${t.dot}25`,
        }}
      />
      {t.label}
    </span>
  );
}

// ListAction — refined buttons. Same text-label size as before (matches
// the rest of the row's meta scale), more rounded corners (--radius-lg),
// and the primary variant uses the YourGPT brand gradient + branded
// shadow + inset highlight for the polished, clickable feel.
export function ListAction({ children, primary = false }) {
  if (primary) {
    return (
      <button
        className="squircle text-label font-semibold"
        style={{
          padding: '10px 20px',
          borderRadius: 'var(--radius-lg)',
          background:
            'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
          color: '#fff',
          border: '1px solid hsl(231 90% 50% / 0.6)',
          boxShadow:
            '0 4px 14px hsl(231 90% 50% / 0.30), inset 0 1px 0 hsl(0 0% 100% / 0.22)',
          letterSpacing: '-0.005em',
          cursor: 'default',
        }}
      >
        {children}
      </button>
    );
  }
  return (
    <button
      className="squircle text-label font-semibold"
      style={{
        padding: '10px 18px',
        borderRadius: 'var(--radius-lg)',
        background: 'hsl(var(--card))',
        color: 'hsl(var(--foreground))',
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow-xs)',
        letterSpacing: '-0.005em',
        cursor: 'default',
      }}
    >
      {children}
    </button>
  );
}

// InconsistencyRow — each row is its OWN soft-bordered card (squircle,
// xs shadow). Staggered springy entry via `appearAt`: each card fades in
// + lifts a hair + scales a touch with `easeOutBack`.
function InconsistencyRow({ priority, title, sub, sources, appearAt = 0 }) {
  const { localTime } = useSprite();
  const ENTRY_DUR = 0.36;
  const tIn = clamp((localTime - appearAt) / ENTRY_DUR, 0, 1);
  const e = Easing.easeOutBack(tIn);
  const opacity = clamp(tIn * 1.8, 0, 1);
  const scale = 0.97 + 0.03 * e;
  const translateY = (1 - e) * 8;

  return (
    <div
      className="squircle flex items-center gap-6 px-8 py-5"
      style={{
        borderRadius: 'var(--radius-2xl)',
        border: '1px solid hsl(var(--border))',
        background: 'hsl(var(--card))',
        boxShadow: 'var(--shadow-sm)',
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        transformOrigin: 'center center',
        willChange: 'transform, opacity',
      }}
    >
      {/* Priority pill stacked ABOVE the title — saves horizontal space
          and gives the title room to breathe full-width. */}
      <div className="flex flex-col gap-1.5 min-w-0 flex-1 items-start">
        <PriorityPill level={priority} />
        <span
          className="text-body font-semibold truncate"
          style={{ letterSpacing: '-0.005em', color: 'hsl(var(--foreground))' }}
        >
          {title}
        </span>
        <span
          className="text-body-sm"
          style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '-0.003em' }}
        >
          {sub}
        </span>
      </div>
      <span
        className="text-label font-medium shrink-0 inline-flex items-center gap-1.5"
        style={{
          color: 'hsl(var(--muted-foreground))',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        <span style={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>{sources}</span>
        sources
      </span>
      <div className="flex items-center gap-2 shrink-0">
        <ListAction>Compare</ListAction>
        <ListAction primary>Fix</ListAction>
      </div>
    </div>
  );
}

export function ShotL_InconsistenciesList() {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12"

    >
      <div
        className="squircle relative flex w-full overflow-hidden"
        style={{
          maxWidth: 1280,
          height: 760,
          background: 'hsl(var(--card))',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid hsl(var(--border))',
          boxShadow: 'var(--shadow-xl), var(--rim-light)',
        }}
      >
        <SkeletonSidebar />
        <div className="flex-1 flex flex-col min-w-0 relative">
          <SkeletonTopBar>
            <NotificationBell active count={1} />
          </SkeletonTopBar>

          <div className="flex flex-col gap-5 p-8">
            {/* Page heading — minimal: just the title at title-3 */}
            <div className="flex items-center justify-between">
              <h1
                className="text-title-3 font-bold"
                style={{ letterSpacing: '-0.015em' }}
              >
                Inconsistencies
              </h1>
              <div className="flex items-center gap-2">
                <ListAction>Snooze all</ListAction>
                <ListAction primary>Run scan</ListAction>
              </div>
            </div>

            {/* Filter chips */}
            <div className="flex items-center gap-2">
              {['All (3)', 'High (1)', 'Medium (1)', 'Low (1)'].map((c, i) => (
                <span
                  key={c}
                  className="px-3 py-1 text-label font-medium"
                  style={{
                    ...PILL_SQUIRCLE,
                    background: i === 0 ? 'hsl(var(--secondary))' : 'transparent',
                    color: i === 0 ? 'hsl(var(--secondary-foreground))' : 'hsl(var(--muted-foreground))',
                    border: i === 0 ? 'none' : '1px solid hsl(var(--border))',
                  }}
                >
                  {c}
                </span>
              ))}
            </div>

            {/* List */}
            <div
              className="squircle flex flex-col"
              style={{
                borderRadius: 'var(--radius-lg)',
                border: '1px solid hsl(var(--border))',
                overflow: 'hidden',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <InconsistencyRow
                priority="high"
                title="Refund Policy Duration"
                sub="30 days vs 14 days"
                sources={2}
              />
              <InconsistencyRow
                priority="medium"
                title="Onboarding step order"
                sub="Sign-up → verify vs verify → sign-up"
                sources={3}
              />
              <InconsistencyRow
                priority="low"
                title="Effective date — privacy policy"
                sub="Jan 1 vs Jan 5"
                sources={2}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot M — Fix flow: dashboard + inline resolve panel
// User clicks "Fix" on the High row; an inline collapsible panel opens
// underneath showing both sources with Keep / Update / Remove actions and a
// canonical answer selector. Save commits the resolution.
// ════════════════════════════════════════════════════════════════════════════

// (Local icon components were replaced by <Icon name="…"> from @lib/icons —
//  same path data, but as a single ESM-shared component themed via `currentColor`.)

// Small icon-button used inside the resolve panel. Variant `danger` paints
// it in destructive tones, `primary` uses the brand color.
export function IconButton({ icon, label, variant = 'default' }) {
  const styleByVariant = {
    default: {
      bg: 'hsl(var(--card))',
      fg: 'hsl(var(--foreground))',
      border: '1px solid hsl(var(--border))',
    },
    primary: {
      bg: 'hsl(var(--primary))',
      fg: 'hsl(var(--primary-foreground))',
      border: 'none',
    },
    danger: {
      bg: 'hsl(var(--card))',
      fg: 'hsl(var(--destructive))',
      border: '1px solid hsl(var(--destructive) / 0.30)',
    },
  };
  const s = styleByVariant[variant];
  return (
    <button
      className="squircle inline-flex items-center gap-1.5 px-3 py-1.5 text-label font-semibold"
      style={{
        borderRadius: 'var(--radius-md)',
        background: s.bg, color: s.fg, border: s.border,
        boxShadow: variant === 'primary' ? 'none' : 'var(--shadow-xs)',
      }}
    >
      {icon}
      {label}
    </button>
  );
}

// Reusable status chip — Canonical (green) / Conflict (red)
export function StatusChip({ kind }) {
  const map = {
    canonical: { bg: 'hsl(var(--success) / 0.12)', fg: 'hsl(var(--success))',     icon: <Icon name="check" size={11} />, label: 'Canonical' },
    conflict:  { bg: 'hsl(var(--destructive) / 0.12)', fg: 'hsl(var(--destructive))', icon: <Icon name="cancel" size={11} />,     label: 'Conflict'  },
  };
  const s = map[kind];
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 text-micro font-bold uppercase tracking-wider"
      style={{ ...PILL_SQUIRCLE, background: s.bg, color: s.fg }}
    >
      {s.icon}
      {s.label}
    </span>
  );
}

function SourceConflictRow({ kind, label, quote, updated, status = 'canonical' }) {
  const isCanonical = status === 'canonical';
  return (
    <div
      className="squircle flex flex-col gap-3 px-5 py-4"
      style={{
        borderRadius: 'var(--radius-md)',
        background: isCanonical ? 'hsl(var(--success) / 0.06)' : 'hsl(var(--card))',
        border: isCanonical
          ? '1px solid hsl(var(--success) / 0.40)'
          : '1px solid hsl(var(--border))',
      }}
    >
      {/* Header — kind chip + label + status pill */}
      <div className="flex items-center gap-3">
        <span
          className="squircle inline-flex items-center justify-center shrink-0"
          style={{
            width: 36, height: 36,
            borderRadius: 'var(--radius-sm)',
            background: 'hsl(var(--foreground) / 0.05)',
            color: 'hsl(var(--muted-foreground))',
            boxShadow: 'inset 0 0 0 1px hsl(var(--foreground) / 0.04)',
          }}
        >
          <Icon name={KIND_ICON[kind] || 'pdf'} size={18} strokeWidth={1.8} />
        </span>
        <span className="text-body-sm font-semibold truncate">{label}</span>
        <span className="ml-auto"><StatusChip kind={status} /></span>
      </div>

      {/* Quote */}
      <div className="pl-12">
        <span className="text-body-sm font-medium" style={{ color: 'hsl(var(--foreground))' }}>
          “{quote}”
        </span>
      </div>

      {/* Action row */}
      <div className="flex items-center gap-2 pl-12 flex-wrap">
        <IconButton icon={<Icon name="view" size={13} />}  label={`Open ${kind}`} />
        <IconButton icon={<Icon name="edit" size={13} />} label="Edit source" />
        {!isCanonical && (
          <>
            <span style={{ width: 1, height: 20, background: 'hsl(var(--border))', margin: '0 4px' }} />
            <IconButton icon={<Icon name="reload" size={13} />} label="Update to 30 days" variant="primary" />
            <IconButton icon={<Icon name="cancel" size={13} />}       label="Remove"            variant="danger" />
          </>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot M — Fix click expands the High row to show the Resolve-conflict
// panel with the two candidate sources. Continues directly from
// ShotJ_AlertMorphToList's end state (panel + 3 rows), so the user reads
// it as one continuous scene.
// ════════════════════════════════════════════════════════════════════════════

// Source statement card (matches real product): "Source N" eyebrow + tiny
// View button, and the conflicting "says" quote below. Minimal — just the
// hook of the disagreement.
// SourceStatement — the soft-bordered card with a Source N eyebrow + View
// button + the conflicting quote. Optional edit cue: when `editAt` is set,
// the `crossOut` substring inside `says` gets a strikethrough applied and
// the `replacement` text fades in next to it (used to dramatise the user
// editing the wrong source from this card's "View" link).
function SourceStatement({
  idx,
  says,
  appearAt = 0,
  viewPressScale = 1,
  highlight = false,
  editAt = null,
  crossOut = null,
  replacement = null,
}) {
  const { localTime } = useSprite();
  const ENTRY_DUR = 0.40;
  const tIn = clamp((localTime - appearAt) / ENTRY_DUR, 0, 1);
  const e = Easing.easeOutBack(tIn);
  const opacity = clamp(tIn * 1.8, 0, 1);
  const scale = 0.97 + 0.03 * e;
  const translateY = (1 - e) * 8;

  // Edit cue progress — controls the strikethrough + replacement reveal.
  const tEdit = editAt != null ? clamp((localTime - editAt) / 0.6, 0, 1) : 0;
  const strikeReveal = clamp(tEdit / 0.45, 0, 1);             // strikethrough wipe in
  const replReveal   = clamp((tEdit - 0.35) / 0.55, 0, 1);    // replacement fades in

  // Render the quote, splitting around `crossOut` when an edit cue is active.
  let quote;
  if (editAt != null && crossOut && says.includes(crossOut)) {
    const [before, after] = says.split(crossOut);
    quote = (
      <>
        “{before}
        <span style={{ position: 'relative', display: 'inline-block', whiteSpace: 'nowrap' }}>
          <span
            style={{
              color: tEdit > 0.05 ? 'hsl(var(--muted-foreground))' : 'inherit',
              transition: 'none',
            }}
          >
            {crossOut}
          </span>
          {/* Strikethrough line that wipes in left → right */}
          <span
            aria-hidden
            style={{
              position: 'absolute',
              left: 0,
              top: '50%',
              height: 2,
              width: `${strikeReveal * 100}%`,
              background: 'hsl(var(--destructive))',
              borderRadius: 1,
              transform: 'translateY(-1px)',
            }}
          />
        </span>
        {replacement && replReveal > 0 && (
          <span
            style={{
              display: 'inline-block',
              opacity: replReveal,
              transform: `translateY(${(1 - replReveal) * 6}px)`,
              color: 'hsl(var(--success))',
              fontWeight: 600,
              marginLeft: 6,
              willChange: 'transform, opacity',
            }}
          >
            {replacement}
          </span>
        )}
        {after}”
      </>
    );
  } else {
    quote = <>“{says}”</>;
  }

  return (
    <div
      className="squircle flex flex-col gap-2.5 p-5 flex-1 min-w-0"
      style={{
        borderRadius: 'var(--radius-xl)',
        background: 'hsl(var(--card))',
        border: highlight
          ? '1px solid hsl(var(--primary) / 0.40)'
          : '1px solid hsl(var(--border))',
        // Depth shadow gives the card lift above the panel sheet; when
        // highlighted we add a primary halo on top of the depth shadow.
        boxShadow: highlight
          ? '0 0 0 4px hsl(var(--primary) / 0.10), 0 14px 32px hsl(231 50% 18% / 0.18), 0 4px 10px hsl(231 50% 18% / 0.10)'
          : '0 8px 22px hsl(231 50% 18% / 0.10), 0 2px 6px hsl(231 50% 18% / 0.06)',
        opacity,
        transform: `translateY(${translateY - (highlight ? 4 : 0)}px) scale(${scale})`,
        transformOrigin: 'center center',
        willChange: 'transform, opacity',
        transition: 'box-shadow 0.25s ease, transform 0.25s ease',
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="text-micro font-bold uppercase"
          style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '0.08em' }}
        >
          Source {idx}
        </span>
        <span
          style={{
            display: 'inline-block',
            transform: `scale(${viewPressScale})`,
            transformOrigin: 'center center',
          }}
        >
          <button
            className="squircle inline-flex items-center gap-1 text-label font-medium"
            style={{
              padding: '4px 10px',
              borderRadius: 'var(--radius-md)',
              background: 'hsl(var(--primary) / 0.10)',
              color: 'hsl(var(--primary))',
              border: '1px solid hsl(var(--primary) / 0.20)',
              cursor: 'default',
            }}
          >
            <Icon name="view" size={12} />
            View
          </button>
        </span>
      </div>
      <p
        className="text-body"
        style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.003em', margin: 0 }}
      >
        {quote}
      </p>
    </div>
  );
}

// Resolved pill — drop-in green-check replacement for PriorityPill once the
// row transitions to its resolved state. Same dimensions / type to avoid
// any layout shift on swap.
function ResolvedPill() {
  return (
    <span
      className="squircle inline-flex items-center gap-2 px-3 py-1 text-label font-semibold"
      style={{
        ...PILL_SQUIRCLE,
        background: 'hsl(var(--success) / 0.12)',
        color: 'hsl(var(--success))',
        letterSpacing: '-0.005em',
      }}
    >
      <span
        className="inline-flex items-center justify-center"
        style={{
          width: 14, height: 14, borderRadius: 999,
          background: 'hsl(var(--success))',
          color: 'hsl(var(--success-foreground))',
          boxShadow: '0 0 0 3px hsl(var(--success) / 0.20)',
        }}
      >
        <Icon name="check" size={9} color="currentColor" />
      </span>
      Resolved
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// FixPanelInner — the panel inner content (alert header + filter chips +
// 3 inconsistency rows with the High row's expand/cursor/success/resolved
// flow). Used by:
//   • ShotM_FixExpand (solo) — wrapped in chrome + CameraRig
//   • Scene_ScanToList — rendered DIRECTLY inside the morphing card,
//     so the morph (disc → bell → banner → panel) and the fix flow share
//     ONE DOM tree. No crossfade, no swap.
//
// Props:
//   localTime    — fix-relative time. 0 = Fix click. Negative = pre-fix
//                  (rows visible, no expand).
//   includeHeader — render the alert badge + "Inconsistency detected"
//                   text inline. Scene_ScanToList passes false because
//                   its morphing bell+text already occupies that slot.
//   rowEntryAt   — { high, medium, low } absolute appear-times in the
//                  same fix-relative clock. Defaults to -10 (rows fully
//                  visible from t = 0). Scene_ScanToList passes negative
//                  values like -1.35 so rows stagger in DURING panel
//                  formation, before the fix click fires.
// ════════════════════════════════════════════════════════════════════════════
const FIX_PANEL_T = {
  fixPressFrom:    0.05, fixPressDone:    0.30,
  expandFrom:      0.30, expandDone:      0.85,
  headerInFrom:    0.70, headerInDone:    1.00,
  sourceA:         1.00,
  sourceB:         1.20,
  actionsInFrom:   1.50, actionsInDone:   1.85,
  cursor1From:     1.95, cursor1Done:     2.60,
  viewPressFrom:   2.60, viewPressDone:   2.80,
  editFrom:        2.85,
  cursor2From:     3.60, cursor2Done:     4.20,
  resolvePress:    4.20, resolveDone:     4.40,
  successFrom:     4.40, successDone:     5.00,
  resolvedFrom:    4.80, resolvedDone:    5.40,
};

function FixPanelInner({
  localTime,
  includeHeader = true,
  rowEntryAt = { high: -10, medium: -10, low: -10 },
}) {
  const T = FIX_PANEL_T;

  // Fix-button click feedback — quick scale dip
  const tFixPress = clamp((localTime - T.fixPressFrom) / (T.fixPressDone - T.fixPressFrom), 0, 1);
  const fixPressScale = 1 - 0.10 * Math.sin(tFixPress * Math.PI);

  // Row expand via maxHeight; once the animation finishes we drop the cap.
  const tExpand = clamp((localTime - T.expandFrom) / (T.expandDone - T.expandFrom), 0, 1);
  const eExpand = Easing.easeInOutCubic(tExpand);
  const expandMaxHeight = tExpand >= 1 ? 'none' : `${eExpand * 360}px`;
  const expandOpacity = clamp(tExpand * 1.6, 0, 1);
  const showExpansion = localTime >= T.expandFrom;

  // "Two sources disagree" header fade
  const tHeader = clamp((localTime - T.headerInFrom) / (T.headerInDone - T.headerInFrom), 0, 1);
  const headerOpacity = Easing.easeOutQuad(tHeader);

  // Action footer fade
  const tActions = clamp((localTime - T.actionsInFrom) / (T.actionsInDone - T.actionsInFrom), 0, 1);
  const actionsOpacity = Easing.easeOutQuad(tActions);

  // Cursor — two-leg path. Coords are relative to the maxHeight container.
  const cursorVisible = localTime >= T.cursor1From && localTime < T.successFrom + 0.3;
  let cursorX = 1100;
  let cursorY = 280;
  if (localTime < T.cursor2From) {
    const t = clamp((localTime - T.cursor1From) / (T.cursor1Done - T.cursor1From), 0, 1);
    const e = Easing.easeInOutCubic(t);
    cursorX = 1100 + (1050 - 1100) * e;
    cursorY = 280 + (100 - 280) * e;
  } else {
    const t = clamp((localTime - T.cursor2From) / (T.cursor2Done - T.cursor2From), 0, 1);
    const e = Easing.easeInOutCubic(t);
    cursorX = 1050 + (960 - 1050) * e;
    cursorY = 100 + (212 - 100) * e;
  }

  // View-button press dip on Source 2 only
  const tViewPress = clamp((localTime - T.viewPressFrom) / (T.viewPressDone - T.viewPressFrom), 0, 1);
  const viewPressScale = localTime >= T.viewPressFrom && localTime <= T.viewPressDone + 0.05
    ? 1 - 0.12 * Math.sin(tViewPress * Math.PI)
    : 1;

  const source2Highlight = localTime >= T.viewPressFrom;

  // Mark Resolved press dip
  const tResolvePress = clamp((localTime - T.resolvePress) / (T.resolveDone - T.resolvePress), 0, 1);
  const resolvePressScale = localTime >= T.resolvePress && localTime <= T.successFrom
    ? 1 - 0.10 * Math.sin(tResolvePress * Math.PI)
    : 1;

  // Success check stamp
  const tSuccess = clamp((localTime - T.successFrom) / (T.successDone - T.successFrom), 0, 1);
  const eSuccess = Easing.easeOutBack(tSuccess);
  const successOpacity = tSuccess > 0 && tSuccess < 0.92 ? clamp(tSuccess * 2, 0, 1) * (1 - clamp((tSuccess - 0.7) / 0.22, 0, 1)) : 0;
  const successScale = 0.6 + 0.5 * eSuccess;

  // Resolved state crossfade
  const tResolved = clamp((localTime - T.resolvedFrom) / (T.resolvedDone - T.resolvedFrom), 0, 1);
  const eResolved = Easing.easeInOutCubic(tResolved);
  const resolvedOpacity = eResolved;
  const unresolvedOpacity = 1 - eResolved;
  const haloAlpha = 0.06 * (1 - eResolved);
  const panelMaxHeight = tResolved >= 1
    ? 0
    : tResolved <= 0
      ? expandMaxHeight
      : `${(1 - eResolved) * 360}px`;
  const panelOpacity = tResolved <= 0 ? expandOpacity : (1 - eResolved) * expandOpacity;

  // Per-row entry stagger (translateY + opacity). When localTime is far
  // past appearAt (default -10), entry is fully done and these are no-ops.
  const ENTRY_DUR = 0.36;
  const rowEntry = (appearAt) => {
    const tIn = clamp((localTime - appearAt) / ENTRY_DUR, 0, 1);
    const e = Easing.easeOutBack(tIn);
    return {
      opacity: clamp(tIn * 1.8, 0, 1),
      translateY: (1 - e) * 8,
      scale: 0.97 + 0.03 * e,
    };
  };
  const eHigh = rowEntry(rowEntryAt.high);
  const eMed  = rowEntry(rowEntryAt.medium);
  const eLow  = rowEntry(rowEntryAt.low);

  return (
    <div
      className="flex flex-col"
      style={{ padding: 40, gap: 20, position: 'relative' }}
    >
      {/* Alert header — optional. When omitted (Scene_ScanToList), a
          placeholder of identical height keeps the chips/rows in the
          same vertical position so the morphing bell+text overlay
          aligns pixel-perfectly. */}
      {includeHeader ? (
        <div className="flex items-center gap-5">
          <div
            className="flex items-center justify-center shrink-0 rounded-full"
            style={{
              width: 56, height: 56,
              background: 'radial-gradient(120% 120% at 30% 25%, hsl(0 84% 70%) 0%, hsl(var(--destructive)) 55%, hsl(0 70% 42%) 100%)',
              color: '#fff',
              boxShadow: 'var(--shadow-destructive), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(0 70% 22% / 0.40)',
            }}
          >
            <Icon name="bell" size={28} color="#fff" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="text-micro font-bold uppercase" style={{ color: 'hsl(var(--destructive))' }}>Alert</span>
            <span className="text-title-3 font-semibold" style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.015em' }}>Inconsistency detected</span>
          </div>
        </div>
      ) : (
        <div style={{ height: 56 }} aria-hidden />
      )}

      {/* Filter chips */}
      <div className="flex items-center gap-2.5">
        {['All (3)', 'High (1)', 'Medium (1)', 'Low (1)'].map((c, i) => {
          const active = i === 0;
          return (
            <span
              key={c}
              className="squircle text-label font-semibold"
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-pill)',
                background: active ? 'hsl(var(--secondary))' : 'transparent',
                color: active ? 'hsl(var(--secondary-foreground))' : 'hsl(var(--muted-foreground))',
                border: '1px solid hsl(var(--border))',
                boxShadow: active ? 'var(--shadow-xs)' : 'none',
              }}
            >
              {c}
            </span>
          );
        })}
      </div>

      {/* Rows — High has the expand/resolve flow inline, Medium/Low stay
          collapsed below. Each row has its own entry stagger driven by
          rowEntryAt. */}
      <div className="flex flex-col gap-3">
        {/* High row */}
        <div
          className="squircle flex flex-col relative"
          style={{
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid hsl(var(--primary) / 0.30)',
            background: 'hsl(var(--card))',
            boxShadow: `var(--shadow-md), 0 0 0 4px hsl(var(--primary) / ${haloAlpha})`,
            overflow: 'hidden',
            opacity: eHigh.opacity,
            transform: `translateY(${eHigh.translateY}px) scale(${eHigh.scale})`,
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
        >
          {/* Row header */}
          <div className="flex items-center gap-6 px-8 py-5 shrink-0">
            <div className="flex flex-col gap-1.5 min-w-0 flex-1 items-start">
              <span className="relative inline-flex">
                <span style={{ opacity: unresolvedOpacity }}>
                  <PriorityPill level="high" />
                </span>
                {tResolved > 0 && (
                  <span
                    className="absolute inset-0"
                    style={{ opacity: resolvedOpacity }}
                  >
                    <ResolvedPill />
                  </span>
                )}
              </span>
              <span className="text-body font-semibold" style={{ letterSpacing: '-0.005em' }}>
                Refund Policy Duration
              </span>
              <span className="text-body-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                30 days vs 14 days
              </span>
            </div>
            <span
              className="text-label font-medium shrink-0 inline-flex items-center gap-1.5"
              style={{ color: 'hsl(var(--muted-foreground))', fontVariantNumeric: 'tabular-nums' }}
            >
              <span style={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>2</span>
              sources
            </span>
            <div className="flex items-center gap-2 shrink-0" style={{ opacity: unresolvedOpacity }}>
              <ListAction>Compare</ListAction>
              <span style={{ display: 'inline-block', transform: `scale(${fixPressScale})`, transformOrigin: 'center center' }}>
                <ListAction primary>Fix</ListAction>
              </span>
            </div>
          </div>

          {/* Resolve panel — animates open via maxHeight */}
          {showExpansion && (
            <div
              style={{
                maxHeight: panelMaxHeight,
                opacity: panelOpacity,
                overflow: 'hidden',
                borderTop: '1px solid hsl(var(--border))',
                background: 'hsl(var(--muted) / 0.30)',
                willChange: 'max-height, opacity',
                position: 'relative',
              }}
            >
              <div className="flex flex-col gap-4 px-8 py-6">
                <div
                  className="flex items-center gap-3"
                  style={{ opacity: headerOpacity }}
                >
                  <span
                    className="inline-flex items-center justify-center shrink-0 rounded-full"
                    style={{
                      width: 28, height: 28,
                      background: 'hsl(var(--warning) / 0.15)',
                      color: 'hsl(var(--warning))',
                    }}
                  >
                    <Icon name="alert" size={14} />
                  </span>
                  <span className="text-body font-semibold" style={{ letterSpacing: '-0.005em' }}>
                    Two sources disagree on the refund window.
                  </span>
                </div>

                <div className="flex items-stretch gap-3">
                  <SourceStatement
                    idx={1}
                    says="Our refund window is 30 days."
                    appearAt={T.sourceA}
                  />
                  <SourceStatement
                    idx={2}
                    says="Refunds are accepted within 14 days."
                    appearAt={T.sourceB}
                    viewPressScale={viewPressScale}
                    highlight={source2Highlight}
                    editAt={T.editFrom}
                    crossOut="14 days"
                    replacement="30 days"
                  />
                </div>

                <div
                  className="flex items-center justify-end gap-2 pt-1"
                  style={{ opacity: actionsOpacity }}
                >
                  <ListAction>Ignore</ListAction>
                  <span
                    style={{
                      display: 'inline-block',
                      transform: `scale(${resolvePressScale})`,
                      transformOrigin: 'center center',
                    }}
                  >
                    <button
                      className="squircle inline-flex items-center gap-2 text-label font-semibold"
                      style={{
                        padding: '10px 18px',
                        borderRadius: 'var(--radius-lg)',
                        background: 'hsl(var(--success))',
                        color: 'hsl(var(--success-foreground))',
                        border: '1px solid hsl(var(--success) / 0.7)',
                        boxShadow:
                          'var(--shadow-success), inset 0 1px 0 hsl(0 0% 100% / 0.22)',
                        letterSpacing: '-0.005em',
                        cursor: 'default',
                      }}
                    >
                      <Icon name="check" size={12} color="currentColor" />
                      Mark Resolved
                    </button>
                  </span>
                </div>

                {successOpacity > 0 && (
                  <div
                    className="absolute inset-0 flex items-center justify-center pointer-events-none"
                    style={{ opacity: successOpacity }}
                  >
                    <span
                      className="inline-flex items-center justify-center rounded-full"
                      style={{
                        width: 84, height: 84,
                        background: 'hsl(var(--success))',
                        color: 'hsl(var(--success-foreground))',
                        boxShadow: 'var(--shadow-success), inset 0 1px 0 hsl(0 0% 100% / 0.25)',
                        transform: `scale(${successScale})`,
                      }}
                    >
                      <Icon name="check" size={44} color="currentColor" />
                    </span>
                  </div>
                )}

                {cursorVisible && (
                  <CursorPointer
                    size={30}
                    style={{
                      position: 'absolute',
                      left: cursorX,
                      top: cursorY,
                      filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.18))',
                      pointerEvents: 'none',
                    }}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Medium row — uses InconsistencyRow but wrapped to apply the
            local entry stagger (the wrapper handles transform/opacity so
            the row stays one DOM node across both call sites). */}
        <div
          style={{
            opacity: 0.55 * eMed.opacity,
            transform: `translateY(${eMed.translateY}px) scale(${eMed.scale})`,
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
        >
          <InconsistencyRow
            priority="medium"
            title="Onboarding step order"
            sub="Sign-up → verify vs verify → sign-up"
            sources={3}
            appearAt={-1}
          />
        </div>
        {/* Low row */}
        <div
          style={{
            opacity: 0.55 * eLow.opacity,
            transform: `translateY(${eLow.translateY}px) scale(${eLow.scale})`,
            transformOrigin: 'center center',
            willChange: 'transform, opacity',
          }}
        >
          <InconsistencyRow
            priority="low"
            title="Effective date — privacy policy"
            sub="Jan 1 vs Jan 5"
            sources={2}
            appearAt={-1}
          />
        </div>
      </div>
    </div>
  );
}

export function ShotM_FixExpand({ localTimeOverride }) {
  // When rendered inside another scene, the parent passes the scene-local
  // clock minus its own offset. Falls back to the sprite's own clock when
  // used solo. Solo use: outer wrapper + CameraRig + chrome + FixPanelInner.
  const sprite = useSprite();
  const localTime = localTimeOverride != null ? localTimeOverride : sprite.localTime;

  return (
    <div className="theme canvas-atmosphere absolute inset-0 overflow-hidden">
      <CameraRig
        perspective={1400}
        transition={2.4}
        ease={Easing.easeInOutCubic}
        shots={[
          { at: 0.0, scale: 1.00, x:    0, y:   0, rotateX: 0, rotateY:  0 },
          { at: 2.4, scale: 1.30, x: -120, y: -25, rotateX: 3, rotateY: -3 },
          { at: 4.8, scale: 1.00, x:    0, y:   0, rotateX: 0, rotateY:  0 },
        ]}
      >
        <div className="absolute inset-0 flex items-center justify-center px-12">
          <div
            className="squircle relative"
            style={{
              width: 1140,
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: 'var(--radius-2xl)',
              boxShadow: 'var(--shadow-xl), var(--rim-light)',
            }}
          >
            <FixPanelInner localTime={localTime} includeHeader={true} />
          </div>
        </div>
      </CameraRig>
    </div>
  );
}

export function ShotM_FixFlow() {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12"

    >
      <div
        className="squircle relative flex w-full overflow-hidden"
        style={{
          maxWidth: 1280,
          height: 760,
          background: 'hsl(var(--card))',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid hsl(var(--border))',
          boxShadow: 'var(--shadow-xl), var(--rim-light)',
        }}
      >
        <SkeletonSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <SkeletonTopBar>
            <NotificationBell active count={1} />
          </SkeletonTopBar>

          <div className="flex flex-col gap-5 p-8 overflow-hidden">
            {/* Page heading — matches ShotL */}
            <div className="flex items-center justify-between">
              <h1
                className="text-title-3 font-bold"
                style={{ letterSpacing: '-0.015em' }}
              >
                Inconsistencies
              </h1>
              <ListAction>Snooze all</ListAction>
            </div>

            {/* Active row — High, expanded */}
            <div
              className="squircle flex flex-col"
              style={{
                borderRadius: 'var(--radius-md)',
                border: '1px solid hsl(var(--primary) / 0.35)',
                background: 'hsl(var(--card))',
                boxShadow: 'var(--shadow-md), 0 0 0 4px hsl(var(--primary) / 0.08), var(--rim-light)',
                overflow: 'hidden',
              }}
            >
              {/* Row header — same as ShotL */}
              <div
                className="flex items-center gap-5 px-5 py-4"
                style={{ borderBottom: '1px solid hsl(var(--border))' }}
              >
                <PriorityPill level="high" />
                <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                  <span className="text-body font-semibold truncate" style={{ letterSpacing: '-0.005em' }}>
                    Refund Policy Duration
                  </span>
                  <span className="text-label" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    30 days vs 14 days
                  </span>
                </div>
                <span
                  className="text-label font-mono shrink-0"
                  style={{ color: 'hsl(var(--muted-foreground))' }}
                >
                  2 sources
                </span>
              </div>

              {/* Inline resolve panel */}
              <div
                className="flex flex-col gap-4 px-5 py-5"
                style={{ background: 'hsl(var(--muted) / 0.35)' }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-body font-semibold"
                    style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.005em' }}
                  >
                    Resolve conflict
                  </span>
                  <span
                    className="text-label"
                    style={{ color: 'hsl(var(--muted-foreground))' }}
                  >
                    Pick the canonical source.
                  </span>
                </div>

                <SourceConflictRow
                  kind="PDF"
                  label="Refund Policy"
                  quote="Our refund window is 30 days."
                  action="keep"
                  selected
                />
                <SourceConflictRow
                  kind="FAQ"
                  label="FAQ — Returns"
                  quote="Refunds are accepted within 14 days."
                  action="alt"
                />

                {/* Footer actions */}
                <div className="flex items-center justify-between mt-1">
                  <span className="text-body-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    Canonical answer:{' '}
                    <strong style={{ color: 'hsl(var(--foreground))' }}>30 days</strong>
                    <span style={{ color: 'hsl(var(--success))', marginLeft: 6 }}>✓</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <ListAction>Cancel</ListAction>
                    <ListAction primary>Save changes</ListAction>
                  </div>
                </div>
              </div>
            </div>

            {/* Other rows below — collapsed */}
            <div
              className="flex flex-col"
              style={{
                borderRadius: 12,
                border: '1px solid hsl(var(--border))',
                opacity: 0.5,
                overflow: 'hidden',
              }}
            >
              <InconsistencyRow
                priority="medium"
                title="Onboarding step order"
                sub="Sign-up → verify vs verify → sign-up"
                sources={3}
              />
              <InconsistencyRow
                priority="low"
                title="Effective date — privacy policy"
                sub="Jan 1 vs Jan 5"
                sources={2}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot N — Resolved: clean consistent answer (storyboard frame 10)
// Same customer asks the second question; bot now gives the canonical answer
// with a green verified-shield, and a "No unresolved inconsistencies" toast
// confirms cleanup.
// ════════════════════════════════════════════════════════════════════════════
export function ShotN_CleanReveal() {
  return (
    <TitledShot
      title="One answer. Every time."
      subtitle="No unresolved inconsistencies."
      contentMaxWidth={1024}
    >
      <div className="flex flex-col gap-y-12">
        {/* Same Marcus question */}
        <div className="self-end flex items-center gap-6" style={{ maxWidth: '72%', marginLeft: 'auto' }}>
          <Bubble>Can I return an item after 2 weeks?</Bubble>
          <LocalAvatar seed="Marcus Reed" size={84} bg="#dbeafe" />
        </div>

        {/* Bot reply — canonical answer + verified shield */}
        <div className="self-start flex items-start gap-5" style={{ maxWidth: '72%' }}>
          <BotAvatarPrimary size={84} />
          <div className="flex flex-col items-start gap-3 min-w-0">
            <div className="flex items-center gap-3">
              <Bubble>
                Our refund window is{' '}
                <strong style={{ color: 'hsl(var(--primary))' }}>30 days</strong>.
              </Bubble>
              {/* Verified shield — gradient green disc, white shield, brand
                  halo via --shadow-success. Mirrors BotAvatarPrimary's
                  treatment so the two discs read as a matched pair. */}
              <span
                className="inline-flex items-center justify-center"
                style={{
                  width: 56, height: 56,
                  borderRadius: '50%',
                  background:
                    'radial-gradient(120% 120% at 30% 25%, hsl(142 76% 50%) 0%, hsl(var(--success)) 55%, hsl(142 76% 26%) 100%)',
                  color: '#fff',
                  boxShadow:
                    'var(--shadow-success), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(142 80% 18% / 0.40)',
                }}
                aria-label="Verified consistent"
              >
                <Icon
                  name="shield"
                  size={30}
                  filled
                  color="#fff"
                  style={{ filter: 'drop-shadow(0 1px 1px hsl(142 80% 16% / 0.35))' }}
                />
              </span>
            </div>
            <SourceBadge kind="PDF" label="Refund Policy" />
          </div>
        </div>
      </div>
    </TitledShot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ShotMN — Resolve to Corrected (replaces ShotM_FixExpand + ShotN_CleanReveal)
//
// Rationale: cross-sprite morphs are impossible (each sprite has its own
// DOM tree), so the "Mark Resolved" → bot-bubble morph the user wanted
// can only happen if both endpoints live in the SAME scene. This scene
// merges the two beats into one continuous animation, omnichannel-v2
// style: ONE element interpolates position, size, color, border-radius,
// and content from button → bubble, while the chat layout (user
// question, avatar, source badge, verified shield) fades in around it.
// ════════════════════════════════════════════════════════════════════════════
export function ShotMN_ResolveToBubble() {
  const { localTime: t } = useSprite();

  // ── Phase boundaries (sprite-local seconds, sprite is 9s body + wipe) ──
  const T = {
    panelIn:        0.10, panelInDone:    0.55,   // panel + button enter
    cursorIn:       0.55, cursorInDone:   0.95,   // cursor enters from off-screen
    cursorMove:     0.95, cursorAtBtn:    1.55,   // cursor moves to Mark Resolved
    pressFrom:      1.55, pressDone:      1.85,   // click feedback (button scale dip)
    morphFrom:      1.85, morphDone:      3.55,   // button → bubble (1.7s)
    questionFrom:   3.05, questionDone:   3.65,   // Marcus question fades in (overlaps morph end)
    avatarFrom:     3.40, avatarDone:     3.95,   // Bot avatar fades in
    badgeFrom:      3.65, badgeDone:      4.10,   // Source badge below bubble
    shieldFrom:     3.85, shieldDone:     4.45,   // Verified shield pops in
    holdEnd:        9.00,
  };

  // ── Element geometry — known canvas-coordinates so the morph is exact ──
  // Button (start of morph) — sits in an "action footer" of the row.
  const BTN_X = 1140, BTN_Y = 530;        // top-left corner on canvas
  const BTN_W = 200,  BTN_H = 52;
  const BTN_RADIUS = 10;
  // Bubble (end of morph) — bot reply, left-aligned chat slot.
  const BUBBLE_X = 540, BUBBLE_Y = 690;
  const BUBBLE_W = 720, BUBBLE_H = 124;
  const BUBBLE_RADIUS = 9999;

  // ── Cursor path ────────────────────────────────────────────────────────
  // Off-screen-bottom-right → idle near the row → button position
  const cursorVisible = t >= T.cursorIn && t < T.morphFrom + 0.3;
  let cursorX = 1500, cursorY = 720;
  if (t < T.cursorMove) {
    const p = clamp((t - T.cursorIn) / (T.cursorInDone - T.cursorIn), 0, 1);
    const e = Easing.easeOutCubic(p);
    cursorX = 1500 + (1300 - 1500) * e;
    cursorY = 720  + (640  - 720)  * e;
  } else {
    const p = clamp((t - T.cursorMove) / (T.cursorAtBtn - T.cursorMove), 0, 1);
    const e = Easing.easeInOutCubic(p);
    cursorX = 1300 + ((BTN_X + BTN_W - 40) - 1300) * e;
    cursorY = 640  + ((BTN_Y + BTN_H/2)    - 640)  * e;
  }

  // ── Phase progress (eased) ──────────────────────────────────────────────
  const tPress = clamp((t - T.pressFrom) / (T.pressDone - T.pressFrom), 0, 1);
  const pressScale = t >= T.pressFrom && t <= T.pressDone
    ? 1 - 0.10 * Math.sin(tPress * Math.PI)
    : 1;

  const tMorph = clamp((t - T.morphFrom) / (T.morphDone - T.morphFrom), 0, 1);
  const eMorph = Easing.easeInOutCubic(tMorph);

  // Interpolated morph element
  const lerp = (a, b, e) => a + (b - a) * e;
  const mX = lerp(BTN_X, BUBBLE_X, eMorph);
  const mY = lerp(BTN_Y, BUBBLE_Y, eMorph);
  const mW = lerp(BTN_W, BUBBLE_W, eMorph);
  const mH = lerp(BTN_H, BUBBLE_H, eMorph);
  const mRadius = lerp(BTN_RADIUS, BUBBLE_RADIUS, eMorph);

  // Color interpolation: primary → white (--card). Use HSL crossfade by
  // simply layering — primary fades out, card fades in via two stacked bgs.
  const bgPrimaryOpacity = 1 - clamp(eMorph * 1.4, 0, 1);
  const bgCardOpacity    = clamp((eMorph - 0.30) / 0.55, 0, 1);

  // Content crossfade — button text fades by 30%, bubble text fades in by 60%.
  const buttonTextOp = 1 - clamp(eMorph * 3, 0, 1);
  const bubbleTextOp = clamp((eMorph - 0.55) / 0.40, 0, 1);

  // Border / shadow gradually transitions from button-shadow to bubble-shadow.
  const buttonShadowOp = 1 - eMorph;
  const bubbleShadowOp = eMorph;

  // ── Surrounding fades (panel, cursor exit, chat layout entry) ──────────
  // Panel/row fades out as the morph progresses past 60%.
  const panelEnter = Easing.easeOutCubic(clamp((t - T.panelIn) / (T.panelInDone - T.panelIn), 0, 1));
  const panelExit  = Easing.easeInCubic(clamp((eMorph - 0.40) / 0.60, 0, 1));
  const panelOp = panelEnter * (1 - panelExit);

  // Chat layout entries
  const fadeIn = (from, done) => Easing.easeOutCubic(clamp((t - from) / (done - from), 0, 1));
  const questionOp = fadeIn(T.questionFrom, T.questionDone);
  const avatarOp   = fadeIn(T.avatarFrom,   T.avatarDone);
  const badgeOp    = fadeIn(T.badgeFrom,    T.badgeDone);
  const shieldOp   = fadeIn(T.shieldFrom,   T.shieldDone);

  return (
    <div className="theme canvas-atmosphere absolute inset-0">
      {/* ── Panel + row + footer button (the "before" state) ──────────────
          Stays visible until the morph passes 40%, then fades out. The
          actual Mark Resolved button visual is replaced at morphFrom by
          the morph element — but the rest of the panel chrome stays
          briefly so the eye understands what just happened. */}
      <div
        style={{
          position: 'absolute',
          left: 280, right: 280, top: 360,
          opacity: panelOp,
          willChange: 'opacity',
          pointerEvents: 'none',
        }}
      >
        {/* Single-row inconsistency card — high priority, with a footer
            containing the Mark Resolved button position. */}
        <div
          className="squircle"
          style={{
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 24,
            boxShadow: 'var(--shadow-md), var(--rim-light)',
            padding: 28,
            position: 'relative',
            minHeight: 220,
          }}
        >
          {/* Priority pill + title */}
          <div className="flex items-center gap-3">
            <PriorityPill level="high" />
            <span
              className="text-title-3 font-semibold"
              style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.015em' }}
            >
              Refund Policy Duration
            </span>
          </div>
          <p
            className="text-body font-normal mt-2"
            style={{ color: 'hsl(var(--muted-foreground))' }}
          >
            Two sources disagree — 30 days vs 14 days.
          </p>
          {/* Footer — left-side note, right-side action slot (where the
              button WILL be morphed FROM at canvas coords BTN_X/BTN_Y). */}
          <div
            className="absolute"
            style={{ left: 28, right: 28, bottom: 24, height: BTN_H, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}
          >
            <span
              className="text-body-sm"
              style={{ color: 'hsl(var(--muted-foreground))', marginRight: 'auto' }}
            >
              Resolution: keep canonical (Refund Policy.pdf — 30 days).
            </span>
          </div>
        </div>
      </div>

      {/* ── The MORPHING element — button at start, bubble at end ─────────
          Single absolutely-positioned div whose styles interpolate every
          frame. omnichannel-v2 pattern: position/size/radius/color/content
          all transition through ONE element. */}
      <div
        style={{
          position: 'absolute',
          left: mX,
          top: mY,
          width: mW,
          height: mH,
          borderRadius: mRadius,
          // Button shadow + bubble shadow stacked, opacity-crossfaded.
          boxShadow: [
            buttonShadowOp > 0.01 ? `0 4px 12px hsl(var(--primary) / ${buttonShadowOp * 0.35})` : null,
            bubbleShadowOp > 0.01 ? `var(--shadow-md), var(--rim-light)` : null,
          ].filter(Boolean).join(', '),
          // Border crossfades — button has none, bubble has hairline.
          border: bubbleShadowOp > 0.01
            ? `1px solid hsl(var(--border) / ${bubbleShadowOp})`
            : 'none',
          // Press dip while still in button form (only before morph).
          transform: tMorph < 0.01 ? `scale(${pressScale})` : 'none',
          transformOrigin: 'center center',
          willChange: 'left, top, width, height, border-radius',
          overflow: 'hidden',
        }}
      >
        {/* Background layers — primary (button) fading out, card (bubble) fading in */}
        <div
          style={{
            position: 'absolute', inset: 0,
            background: 'hsl(var(--primary))',
            opacity: bgPrimaryOpacity,
          }}
        />
        <div
          style={{
            position: 'absolute', inset: 0,
            background: 'hsl(var(--card))',
            opacity: bgCardOpacity,
          }}
        />
        {/* Button label — fades out fast at the start of the morph */}
        <div
          style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: buttonTextOp,
            color: 'hsl(var(--primary-foreground))',
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: '-0.005em',
            whiteSpace: 'nowrap',
          }}
        >
          Mark Resolved
        </div>
        {/* Bubble text — fades in late in the morph */}
        <div
          style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'flex-start',
            paddingLeft: 36, paddingRight: 36,
            opacity: bubbleTextOp,
            color: 'hsl(var(--card-foreground))',
            fontSize: 30,
            fontWeight: 500,
            letterSpacing: '-0.005em',
          }}
        >
          <span>
            Our refund window is{' '}
            <strong style={{ color: 'hsl(var(--primary))' }}>30 days</strong>.
          </span>
        </div>
      </div>

      {/* ── Cursor (visible from cursorIn until morph starts) ─────────────*/}
      {cursorVisible && (
        <CursorPointer
          size={32}
          style={{
            position: 'absolute',
            left: cursorX,
            top: cursorY,
            opacity: t < T.morphFrom ? 1 : 1 - clamp((t - T.morphFrom) / 0.30, 0, 1),
            filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.18))',
            pointerEvents: 'none',
            transition: 'none',
          }}
        />
      )}

      {/* ── User question (Marcus) — fades in above the bubble ────────────*/}
      <div
        style={{
          position: 'absolute',
          right: 280, top: 480,
          display: 'flex', alignItems: 'center', gap: 24,
          opacity: questionOp,
          willChange: 'opacity',
          pointerEvents: 'none',
        }}
      >
        <Bubble>Can I return an item after 2 weeks?</Bubble>
        <LocalAvatar seed="Marcus Reed" size={84} bg="#dbeafe" />
      </div>

      {/* ── Bot avatar (left of bubble) — fades in mid-morph ──────────────*/}
      <div
        style={{
          position: 'absolute',
          left: BUBBLE_X - 110, top: BUBBLE_Y + (BUBBLE_H - 84) / 2,
          opacity: avatarOp,
          willChange: 'opacity',
          pointerEvents: 'none',
        }}
      >
        <BotAvatarPrimary size={84} />
      </div>

      {/* ── Verified shield (right of bubble) — pops in last ───────────────*/}
      <div
        style={{
          position: 'absolute',
          left: BUBBLE_X + BUBBLE_W + 24,
          top:  BUBBLE_Y + (BUBBLE_H - 56) / 2,
          width: 56, height: 56,
          borderRadius: '50%',
          background: 'radial-gradient(120% 120% at 30% 25%, hsl(142 76% 50%) 0%, hsl(var(--success)) 55%, hsl(142 76% 26%) 100%)',
          color: '#fff',
          boxShadow: 'var(--shadow-success), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(142 80% 18% / 0.40)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: shieldOp,
          transform: `scale(${0.6 + 0.4 * Easing.easeOutBack(shieldOp)})`,
          willChange: 'opacity, transform',
          pointerEvents: 'none',
        }}
        aria-label="Verified consistent"
      >
        <Icon
          name="shield"
          size={30}
          filled
          color="#fff"
          style={{ filter: 'drop-shadow(0 1px 1px hsl(142 80% 16% / 0.35))' }}
        />
      </div>

      {/* ── Source badge — below the bubble, fades in last ─────────────────*/}
      <div
        style={{
          position: 'absolute',
          left: BUBBLE_X, top: BUBBLE_Y + BUBBLE_H + 18,
          opacity: badgeOp,
          willChange: 'opacity',
          pointerEvents: 'none',
        }}
      >
        <SourceBadge kind="PDF" label="Refund Policy" />
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// NEW BEATS — keynote-style narrative built around the TTS script.
// Scene_DataIngestion → Scene_Duplication → Scene_Drift → Scene_TwoPhones →
// Scene_Frustration → (existing Scan / Alert+List / Fix) → Scene_Resolved.
// Visual language: dark theme tokens, easeOutBack springs, card elevation,
// shared-element morphs between adjacent beats.
// ════════════════════════════════════════════════════════════════════════════

const KB_CENTER_X = 960;
const KB_CENTER_Y = 540;
const KB_DISC_R   = 110;       // disc radius (220 diameter)

// Six knowledge-base sources arranged in a ring around the disc.
// `icon` references the @lib/icons registry (Nudge / Phosphor-style set).
const KB_SOURCES = [
  { id: 'pdf',     label: 'Refund Policy.pdf', sub: 'updated 3 mo ago',  dest: { x: -540, y: -240 }, dir: { x: -1.6, y: -1.4 }, delay: 0.10, icon: 'pdf',        color: '#E2725B' },
  { id: 'help',    label: 'Help Center',       sub: 'updated 2 days ago', dest: { x:  540, y: -240 }, dir: { x:  1.6, y: -1.4 }, delay: 0.18, icon: 'helpCircle', color: '#22A06B' },
  { id: 'faq',     label: 'FAQ',               sub: 'updated 4 mo ago',  dest: { x: -680, y:   40 }, dir: { x: -1.8, y:  0.2 }, delay: 0.26, icon: 'faq',        color: '#F4B400' },
  { id: 'blog',    label: 'Blog post',         sub: 'updated 1 yr ago',  dest: { x:  680, y:   40 }, dir: { x:  1.8, y:  0.2 }, delay: 0.34, icon: 'web',        color: '#4F8DF6' },
  { id: 'docs',    label: 'Support Docs',      sub: 'updated 6 mo ago',  dest: { x: -540, y:  300 }, dir: { x: -1.4, y:  1.4 }, delay: 0.42, icon: 'doc',        color: '#A06AE3' },
  { id: 'pricing', label: 'Pricing page',      sub: 'updated 1 mo ago',  dest: { x:  540, y:  300 }, dir: { x:  1.4, y:  1.4 }, delay: 0.50, icon: 'invoice',    color: '#16A2A6' },
];

const TILE_W = 380;
const TILE_H = 104;
// Inset (from tile right edge / top edge) for the StatusPill's centre.
// Sized so the wider "ISSUE" pill (~52×20) still sits comfortably inside
// with ~10px clear of the tile chrome on both axes.
const PILL_INSET_X = 38;
const PILL_INSET_Y = 22;

// One source tile — pops in with easeOutBack from off-screen origin.
function SourceTile({ source, localTime, dimmed = false, holdT = 1 }) {
  const { delay, dest, dir, label, sub, color } = source;
  const SPRING_DUR = 0.55;

  const inT  = clamp((localTime - delay) / SPRING_DUR, 0, 1);
  const eIn  = Easing.easeOutBack(inT);
  const opIn = clamp(inT * 1.6, 0, 1);

  const ox = dest.x + dir.x * 600;
  const oy = dest.y + dir.y * 600;
  const cx = ox + (dest.x - ox) * eIn;
  const cy = oy + (dest.y - oy) * eIn;

  const tilt = (1 - eIn) * (dir.x > 0 ? -8 : 8);

  const idle = clamp((localTime - (delay + SPRING_DUR)) / 0.4, 0, 1);
  const pulse = 1 + 0.02 * Math.sin((localTime - delay) * 3.2) * idle;

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X + cx,
        top: KB_CENTER_Y + cy,
        width: TILE_W, height: TILE_H,
        marginLeft: -TILE_W / 2, marginTop: -TILE_H / 2,
        transform: `rotate(${tilt}deg) scale(${pulse})`,
        transformOrigin: 'center',
        opacity: opIn * (dimmed ? 0.35 : 1) * holdT,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 18,
        boxShadow: '0 2px 8px hsl(0 0% 0% / 0.10)',
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '0 18px',
        willChange: 'transform, opacity',
      }}
    >
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: 'hsl(var(--muted) / 0.55)',
        color: 'hsl(var(--muted-foreground))',
        flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={source.icon} size={28} />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0, flex: 1 }}>
        <span style={{
          fontSize: 22, fontWeight: 700,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{label}</span>
        <span style={{
          fontSize: 16, fontWeight: 500,
          color: 'hsl(var(--muted-foreground))',
          letterSpacing: '0.01em',
        }}>{sub}</span>
      </div>
    </div>
  );
}

// Dashed line from each tile to the disc, drawn after the tile lands.
function ArrowToDisc({ source, localTime }) {
  const { delay, dest } = source;
  const drawStart = delay + 0.55 + 0.10;
  const DRAW_DUR  = 0.40;

  const dT = clamp((localTime - drawStart) / DRAW_DUR, 0, 1);
  if (dT <= 0) return null;
  const eased = Easing.easeOutCubic(dT);

  const dx = -dest.x;
  const dy = -dest.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  const ux = dx / len, uy = dy / len;
  const tileInsetX = ux * (TILE_W / 2 - 12);
  const tileInsetY = uy * (TILE_H / 2 - 12);
  const x1 = dest.x + tileInsetX;
  const y1 = dest.y + tileInsetY;
  const x2target = -ux * (KB_DISC_R + 6);
  const y2target = -uy * (KB_DISC_R + 6);

  const ex = x1 + (x2target - x1) * eased;
  const ey = y1 + (y2target - y1) * eased;

  return (
    <svg
      style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y,
        width: 1, height: 1, overflow: 'visible',
        pointerEvents: 'none',
      }}
      aria-hidden
    >
      <line
        x1={x1} y1={y1}
        x2={ex} y2={ey}
        stroke="hsl(var(--muted-foreground))"
        strokeWidth="2"
        strokeDasharray="4 6"
        opacity={0.55}
      />
    </svg>
  );
}

// Central disc — pulses each time an arrow arrives.
function KnowledgeBaseDisc({ localTime }) {
  const tIn = clamp(localTime / 0.45, 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const op  = clamp(tIn * 1.6, 0, 1);

  let ping = 0;
  for (const s of KB_SOURCES) {
    const arrive = s.delay + 1.05;
    const t = localTime - arrive;
    if (t > 0 && t < 0.35) ping = Math.max(ping, Math.sin((t / 0.35) * Math.PI));
  }
  const pingScale = 1 + 0.06 * ping;

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y,
        width: KB_DISC_R * 2, height: KB_DISC_R * 2,
        marginLeft: -KB_DISC_R, marginTop: -KB_DISC_R,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
        boxShadow: '0 12px 40px hsl(231 90% 50% / 0.34), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -3px 8px hsl(231 50% 18% / 0.30)',
        opacity: op,
        transform: `scale(${eIn * pingScale})`,
        transformOrigin: 'center',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        willChange: 'transform, opacity',
      }}
    >
      <img
        src={logoUrl}
        alt=""
        aria-hidden
        style={{
          width: KB_DISC_R * 1.0, height: KB_DISC_R * 1.0,
          filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 50% 18% / 0.30))',
        }}
      />
    </div>
  );
}

// Top headline — fades in early, fades out as scene exits.
function BeatHeadline({ text, localTime, duration, inAt = 0.0, outBefore = 0.5, fontSize = 68 }) {
  const inDur = 0.50;
  const tIn = clamp((localTime - inAt) / inDur, 0, 1);
  const opIn = Easing.easeOutCubic(tIn);
  const enterY = (1 - tIn) * 14;

  const outAt = duration - outBefore;
  const tOut = clamp((localTime - outAt) / 0.40, 0, 1);
  const opOut = 1 - tOut;

  return (
    <div
      style={{
        position: 'absolute',
        top: 110, left: 0, right: 0,
        textAlign: 'center',
        fontSize,
        fontWeight: 600,
        letterSpacing: '-0.04em',
        lineHeight: 1.1,
        color: 'hsl(var(--foreground))',
        opacity: opIn * opOut,
        transform: `translateY(${enterY}px)`,
        willChange: 'transform, opacity',
        pointerEvents: 'none',
      }}
    >
      {text}
    </div>
  );
}

export function Scene_DataIngestion() {
  const { localTime, duration } = useSprite();

  const tOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const sceneOp = 1 - tOut;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))', opacity: sceneOp }}
    >
      <BeatHeadline
        text="Trained on more and more data."
        localTime={localTime}
        duration={duration}
      />

      <KnowledgeBaseDisc localTime={localTime} />

      {KB_SOURCES.map((s) => (
        <ArrowToDisc key={`a-${s.id}`} source={s} localTime={localTime} />
      ))}
      {KB_SOURCES.map((s) => (
        <SourceTile key={s.id} source={s} localTime={localTime} />
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_DuplicationDrift — Beat 3 + 4 combined.
//   Phase A (0.0 → 2.0): Two large source tiles dock in side-by-side with
//   the same field row glowing (`Refund window: …`). Both values held
//   identical. A connecting line bridges the matching rows.
//   Phase B (2.0 → end): Tile A flips red with OUTDATED badge + value
//   "30 days". Tile B stays green with UPDATED badge + value "14 days".
//   The connecting line turns into a red CONFLICT marker.
// ════════════════════════════════════════════════════════════════════════════

const BIG_TILE_W = 540;
const BIG_TILE_H = 280;
const BIG_TILE_GAP = 180;

function BigSourceTile({ source, side, localTime, value, status }) {
  // side: 'left' | 'right'
  const SPRING_DUR = 0.55;
  const delay = side === 'left' ? 0.10 : 0.20;

  const inT = clamp((localTime - delay) / SPRING_DUR, 0, 1);
  const eIn = Easing.easeOutBack(inT);
  const opIn = clamp(inT * 1.6, 0, 1);

  const dirX = side === 'left' ? -1 : 1;
  const ox = dirX * 1100;
  const finalX = dirX * (BIG_TILE_W / 2 + BIG_TILE_GAP / 2);
  const cx = ox + (finalX - ox) * eIn;

  const tilt = (1 - eIn) * (dirX > 0 ? -6 : 6);

  // Status palette — only the small badge + value text carry colour.
  // Border + shadow stay neutral so the cards don't look like alerts.
  const isDrift = status === 'outdated';
  const badgeBg = isDrift ? 'rgba(226, 114, 91, 0.12)' : 'rgba(34, 160, 107, 0.12)';
  const badgeText = isDrift ? '#E2725B' : '#22A06B';
  const valueColor = isDrift ? '#E2725B' : '#22A06B';

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X + cx,
        top: KB_CENTER_Y,
        width: BIG_TILE_W, height: BIG_TILE_H,
        marginLeft: -BIG_TILE_W / 2, marginTop: -BIG_TILE_H / 2,
        transform: `rotate(${tilt}deg)`,
        opacity: opIn,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 22,
        boxShadow: '0 4px 14px hsl(0 0% 0% / 0.10)',
        padding: '24px 28px',
        display: 'flex', flexDirection: 'column', gap: 18,
        willChange: 'transform, opacity',
      }}
    >
      {/* Header row: icon + label + status badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div style={{
          width: 42, height: 42, borderRadius: 12,
          background: 'hsl(var(--muted) / 0.55)',
          color: 'hsl(var(--muted-foreground))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <Icon name={source.icon} size={22} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, flex: 1, minWidth: 0 }}>
          <span style={{
            fontSize: 20, fontWeight: 700,
            color: 'hsl(var(--foreground))',
            letterSpacing: '-0.01em',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{source.label}</span>
          <span style={{
            fontSize: 13, fontWeight: 500,
            color: 'hsl(var(--muted-foreground))',
            letterSpacing: '0.01em',
          }}>{source.sub}</span>
        </div>
        {status && (
          <span style={{
            fontSize: 12, fontWeight: 700,
            color: badgeText,
            background: badgeBg,
            padding: '6px 10px', borderRadius: 6,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}>
            {isDrift ? 'OUTDATED' : 'UPDATED'}
          </span>
        )}
      </div>

      {/* Field row */}
      <div style={{
        background: 'hsl(var(--muted) / 0.4)',
        borderRadius: 12,
        padding: '16px 20px',
        display: 'flex', flexDirection: 'column', gap: 6,
      }}>
        <span style={{
          fontSize: 13, fontWeight: 600,
          color: 'hsl(var(--muted-foreground))',
          letterSpacing: '0.06em', textTransform: 'uppercase',
        }}>Refund window</span>
        <span style={{
          fontSize: 44, fontWeight: 800,
          color: status ? valueColor : 'hsl(var(--foreground))',
          letterSpacing: '-0.02em',
          lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {value}
        </span>
      </div>
    </div>
  );
}

export function Scene_DuplicationDrift() {
  const { localTime, duration } = useSprite();

  const tOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const sceneOp = 1 - tOut;

  // Phase boundary: when drift kicks in.
  const driftStart = 2.20;
  const driftT = clamp((localTime - driftStart) / 0.45, 0, 1);
  const inDrift = driftT > 0.001;

  // Values: pre-drift both show "?", post-drift A=30 days, B=14 days.
  const valueA = inDrift ? '30 days' : '? days';
  const valueB = inDrift ? '14 days' : '? days';

  // Refund Policy tile uses the same colour token as the small tile in Beat 2
  // for visual continuity (would morph across scenes ideally).
  const tileA = KB_SOURCES.find((s) => s.id === 'pdf');
  const tileB = KB_SOURCES.find((s) => s.id === 'help');

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))', opacity: sceneOp }}
    >
      <BeatHeadline
        text={inDrift ? 'Some sources update. Others stay the same.' : 'The same field. Two sources.'}
        localTime={localTime}
        duration={duration}
      />

      <BigSourceTile
        source={tileA}
        side="left"
        localTime={localTime}
        value={valueA}
        status={inDrift ? 'outdated' : null}
      />
      <BigSourceTile
        source={tileB}
        side="right"
        localTime={localTime}
        value={valueB}
        status={inDrift ? 'updated' : null}
      />

      {/* Connecting marker between the two tiles */}
      <DriftMarker localTime={localTime} inDrift={inDrift} driftT={driftT} />
    </div>
  );
}

// Marker between the two tiles. Pre-drift = grey "MATCH" pill. Post-drift =
// red "CONFLICT" badge with a slight pulse.
function DriftMarker({ localTime, inDrift, driftT }) {
  const introT = clamp((localTime - 0.95) / 0.40, 0, 1);
  const op = Easing.easeOutCubic(introT);
  if (op <= 0.001) return null;

  const pulseT = inDrift ? clamp((localTime - (2.20 + 0.45)) / 1.5, 0, 1) : 0;
  const pulse = inDrift ? 1 + 0.05 * Math.sin(pulseT * Math.PI * 4) : 1;

  const bg     = inDrift ? '#E2725B' : 'hsl(var(--muted))';
  const fg     = inDrift ? '#FFFFFF' : 'hsl(var(--muted-foreground))';
  const label  = inDrift ? 'CONFLICT' : 'SAME FIELD';

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y,
        transform: `translate(-50%, -50%) scale(${pulse})`,
        opacity: op,
        background: bg,
        color: fg,
        fontSize: 14, fontWeight: 800,
        letterSpacing: '0.10em',
        padding: '10px 16px',
        borderRadius: 8,
        boxShadow: inDrift ? '0 4px 14px rgba(226, 114, 91, 0.28)' : 'none',
        transition: 'background 0.4s ease, color 0.4s ease, box-shadow 0.4s ease',
        willChange: 'transform, opacity',
      }}
    >
      {label}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_TwoPhones — Beat 5 + 6 combined.
// Two phone-shaped chat surfaces side-by-side. Both show the same question
// from a different customer; the bot replies with two different answers.
// A red WARNING badge punches in between them after the second reply.
// ════════════════════════════════════════════════════════════════════════════

const PHONE_W = 460;
const PHONE_H = 720;

// ChatColumn — chat bubbles laid out directly on canvas (no phone box).
// Springs in from the side; query bubble pops, then bot reply springs in.
function ChatColumn({ side, localTime, customerAvatar, query, answer, queryAt, answerAt }) {
  const SPRING_DUR = 0.50;
  const delay = side === 'left' ? 0.05 : 0.15;
  const inT = clamp((localTime - delay) / SPRING_DUR, 0, 1);
  const eIn = Easing.easeOutBack(inT);
  const opIn = clamp(inT * 1.6, 0, 1);

  const dirX = side === 'left' ? -1 : 1;
  const ox = dirX * 1200;
  const finalX = dirX * 360;            // distance from canvas center
  const cx = ox + (finalX - ox) * eIn;

  const qIn = clamp((localTime - queryAt) / 0.32, 0, 1);
  const qOp = Easing.easeOutCubic(qIn);
  const qY = (1 - qIn) * 12;

  const aIn = clamp((localTime - answerAt) / 0.40, 0, 1);
  const aE = Easing.easeOutBack(aIn);
  const aOp = clamp(aIn * 1.5, 0, 1);
  const aScale = 0.85 + 0.15 * aE;

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X + cx,
        top: KB_CENTER_Y + 60,
        width: 460,
        marginLeft: -230, marginTop: -160,
        opacity: opIn,
        display: 'flex', flexDirection: 'column', gap: 26,
        willChange: 'transform, opacity',
      }}
    >
      {/* User query — right-aligned, primary-coloured bubble */}
      <div style={{
        alignSelf: 'flex-end',
        display: 'flex', alignItems: 'flex-end', gap: 12,
        opacity: qOp, transform: `translateY(${qY}px)`,
      }}>
        <div style={{
          background: '#3B5BDB',
          color: '#FFFFFF',
          padding: '16px 22px',
          borderRadius: 26,
          fontSize: 22, fontWeight: 500,
          letterSpacing: '-0.005em',
          maxWidth: 380,
          boxShadow: '0 2px 8px rgba(59, 91, 219, 0.18)',
        }}>
          {query}
        </div>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          overflow: 'hidden', flexShrink: 0,
          background: 'hsl(var(--muted))',
        }}>
          <LocalAvatar name={customerAvatar} size={44} />
        </div>
      </div>

      {/* Bot reply — left-aligned, card surface */}
      <div style={{
        alignSelf: 'flex-start',
        display: 'flex', alignItems: 'flex-end', gap: 12,
        opacity: aOp,
        transform: `scale(${aScale})`,
        transformOrigin: 'left bottom',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <img src={logoUrl} alt="" aria-hidden style={{
            width: 26, height: 26,
            filter: 'brightness(0) invert(1)',
          }} />
        </div>
        <div style={{
          background: 'hsl(var(--card))',
          color: 'hsl(var(--foreground))',
          padding: '16px 22px',
          borderRadius: 26,
          fontSize: 22, fontWeight: 500,
          letterSpacing: '-0.005em',
          maxWidth: 380,
          border: '1px solid hsl(var(--border))',
          boxShadow: '0 2px 8px hsl(0 0% 0% / 0.08)',
        }}>
          {answer}
        </div>
      </div>
    </div>
  );
}

function WarningBadge({ localTime, appearAt }) {
  const inT = clamp((localTime - appearAt) / 0.45, 0, 1);
  if (inT <= 0) return null;
  const eIn = Easing.easeOutBack(inT);
  const op = clamp(inT * 1.6, 0, 1);
  const pulseRaw = clamp((localTime - (appearAt + 0.45)) / 1.4, 0, 1);
  const pulse = 1 + 0.06 * Math.sin(pulseRaw * Math.PI * 3);

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y + 60,
        width: 96, height: 96,
        marginLeft: -48, marginTop: -48,
        borderRadius: '50%',
        background: '#E2725B',
        boxShadow: '0 6px 18px rgba(226, 114, 91, 0.30)',
        opacity: op,
        transform: `scale(${eIn * pulse})`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#FFFFFF',
        fontSize: 44, fontWeight: 900,
        willChange: 'transform, opacity',
      }}
    >
      !
    </div>
  );
}

export function Scene_TwoPhones() {
  const { localTime, duration } = useSprite();

  const tOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const sceneOp = 1 - tOut;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))', opacity: sceneOp }}
    >
      <BeatHeadline
        text="Same question. Two answers."
        localTime={localTime}
        duration={duration}
      />

      <ChatColumn
        side="left"
        localTime={localTime}
        customerAvatar="emma"
        query="What's your refund window?"
        answer="Our refund window is 30 days."
        queryAt={1.05}
        answerAt={1.85}
      />
      <ChatColumn
        side="right"
        localTime={localTime}
        customerAvatar="mason"
        query="What's your refund window?"
        answer="Our refund window is 14 days."
        queryAt={2.65}
        answerAt={3.45}
      />

      <WarningBadge localTime={localTime} appearAt={4.10} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ScanReveal — Beat 8. Replaces the old ShotI_ScanPulse.
// The KB disc + 6 source tiles from Beat 2 reappear (shared visual
// language). A scan beam sweeps radially from the disc; as it touches
// each tile, a small status pill appears: 4 say OK, 2 (Refund Policy +
// Help Center) say ISSUE — those are the conflicting sources. At the
// end, a bell icon punches in with a red badge dot ready to morph into
// the alert popup in the next beat.
// ════════════════════════════════════════════════════════════════════════════

// Status assignment — drives which tiles get OK vs ISSUE.
const TILE_STATUS = {
  pdf:     'issue',
  help:    'issue',
  faq:     'ok',
  blog:    'ok',
  docs:    'ok',
  pricing: 'ok',
};

// Order tiles by angle so the scan beam touches them in sequence.
const TILE_ANGLES = KB_SOURCES.map((s) => {
  const ang = Math.atan2(s.dest.y, s.dest.x);     // -PI..PI
  const norm = (ang + 2 * Math.PI) % (2 * Math.PI); // 0..2PI
  return { id: s.id, angle: norm };
}).sort((a, b) => a.angle - b.angle);

// When the beam reaches each tile (sweep takes 2.4s, starts at 0.6s).
const SCAN_START = 0.60;
const SCAN_DUR   = 2.40;
function scanReachAt(tileId) {
  const idx = TILE_ANGLES.findIndex((t) => t.id === tileId);
  // Start tiles slightly before the angle hits them so labels fade in smoothly.
  return SCAN_START + (idx / TILE_ANGLES.length) * SCAN_DUR + 0.20;
}

function StatusPill({ tileId, localTime, x, y }) {
  const reachAt = scanReachAt(tileId);
  const inT = clamp((localTime - reachAt) / 0.30, 0, 1);
  if (inT <= 0) return null;
  const eIn = Easing.easeOutBack(inT);
  const op = clamp(inT * 1.6, 0, 1);

  const isIssue = TILE_STATUS[tileId] === 'issue';
  const bg = isIssue ? '#E2725B' : '#22A06B';
  const label = isIssue ? 'ISSUE' : 'OK';

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X + x,
        top: KB_CENTER_Y + y,
        transform: `translate(-50%, -50%) scale(${eIn})`,
        opacity: op,
        background: bg,
        color: '#FFFFFF',
        fontSize: 11, fontWeight: 800,
        letterSpacing: '0.10em',
        padding: '4px 8px',
        borderRadius: 6,
        boxShadow: '0 1px 3px hsl(0 0% 0% / 0.12)',
        willChange: 'transform, opacity',
      }}
    >
      {label}
    </div>
  );
}

// Sweeping beam — a soft conic gradient that rotates around the disc.
function ScanBeam({ localTime }) {
  const inT = clamp((localTime - SCAN_START) / SCAN_DUR, 0, 1);
  if (inT <= 0 || inT >= 1) return null;
  const angleDeg = inT * 360 - 90;   // -90 so it starts pointing right (0°)

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y,
        width: 1700, height: 1700,
        marginLeft: -850, marginTop: -850,
        borderRadius: '50%',
        background: `conic-gradient(from ${angleDeg}deg, hsl(231 100% 65% / 0.30), hsl(231 100% 65% / 0.05) 25deg, transparent 60deg)`,
        pointerEvents: 'none',
        WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 75%)',
        maskImage:        'radial-gradient(circle, black 30%, transparent 75%)',
      }}
    />
  );
}

// Bell with red badge — punches in at the end and morphs into the alert
// popup in Beat 9. (Currently visible inside this scene; shared-element
// morph TBD when we collapse Scan + Alert into one scene.)
function ScanBell({ localTime, appearAt }) {
  const inT = clamp((localTime - appearAt) / 0.45, 0, 1);
  if (inT <= 0) return null;
  const eIn = Easing.easeOutBack(inT);
  const op = clamp(inT * 1.6, 0, 1);

  // Subtle shake once landed.
  const shakeT = clamp((localTime - (appearAt + 0.50)) / 0.35, 0, 1);
  const shake = shakeT > 0 && shakeT < 1 ? Math.sin(shakeT * Math.PI * 6) * (1 - shakeT) * 6 : 0;

  // Red badge dot fades in with the bell.
  const dotIn = clamp((localTime - (appearAt + 0.30)) / 0.30, 0, 1);
  const dotE = Easing.easeOutBack(dotIn);

  return (
    <div
      style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y,
        marginLeft: -70, marginTop: -70,
        width: 140, height: 140,
        opacity: op,
        transform: `scale(${eIn}) rotate(${shake}deg)`,
        transformOrigin: 'center top',
        willChange: 'transform, opacity',
      }}
    >
      <div style={{
        width: 140, height: 140, borderRadius: '50%',
        background: 'hsl(var(--card))',
        boxShadow: '0 8px 28px hsl(0 0% 0% / 0.16)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: 'hsl(var(--foreground))',
        position: 'relative',
      }}>
        <Icon name="bell" size={68} filled strokeWidth={1.4} />
        {/* red badge */}
        <div style={{
          position: 'absolute',
          top: 14, right: 14,
          width: 32, height: 32,
          borderRadius: '50%',
          background: '#E2725B',
          color: '#FFFFFF',
          fontSize: 18, fontWeight: 800,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: clamp(dotIn * 1.6, 0, 1),
          transform: `scale(${dotE})`,
          boxShadow: '0 3px 10px rgba(226,114,91,0.30)',
        }}>1</div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ScanToList — Beat 8 + 9 combined as ONE shared-element morph.
// A single morphing card flows through 4 visual states without ever
// unmounting: KB disc → bell card → alert banner → list panel.
//   Phase 1 (0.0 → 3.0)   Scan reveal: tiles + beam + status pills
//   Phase 2 (3.0 → 3.5)   Disc shrinks + morphs into bell card
//   Phase 3 (3.5 → 4.5)   Bell card extends rightward into alert banner
//                         ("ALERT" / "Inconsistency detected")
//   Phase 4 (4.5 → 5.5)   Alert banner grows into the full list panel,
//                         filter chips + inconsistency rows fade in
//   Phase 5 (5.5 → end)   Panel state holds; rows have staggered entry
// ════════════════════════════════════════════════════════════════════════════

const STL_PHASES = {
  SCAN_END:    3.0,
  BELL_END:    3.5,
  BANNER_END:  4.5,
  PANEL_END:   5.5,
  // After PANEL_END the rows stagger in (PANEL_END+0.15..0.45), then the
  // panel holds while VO 8 plays ("...spots every inconsistency, and
  // flags them the moment they appear." 29.34→34.16). FIX_HANDOFF aligns
  // with the next VO line, "Open the issue, see which sources disagree,
  // fix the data..." (34.90 absolute = sprite-local 10.0 with the
  // sprite starting at 24.9).
  FIX_HANDOFF: 10.0,
};

// Lerp two RGB hex colors. Used during disc→bell colour morph.
function lerpHexRgb(aHex, bHex, t) {
  const ah = aHex.replace('#', ''); const bh = bHex.replace('#', '');
  const ar = parseInt(ah.slice(0, 2), 16), ag = parseInt(ah.slice(2, 4), 16), ab = parseInt(ah.slice(4, 6), 16);
  const br = parseInt(bh.slice(0, 2), 16), bg = parseInt(bh.slice(2, 4), 16), bb = parseInt(bh.slice(4, 6), 16);
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const b = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

export function Scene_ScanToList() {
  const { localTime, duration } = useSprite();
  const tOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const sceneOp = 1 - tOut;

  const inScan       = localTime < STL_PHASES.SCAN_END;
  const morphActive  = localTime >= STL_PHASES.SCAN_END;

  // Phase progress fractions (each 0..1 inside its own window)
  const tDiscToBell = clamp((localTime - STL_PHASES.SCAN_END)   / (STL_PHASES.BELL_END   - STL_PHASES.SCAN_END), 0, 1);
  const tBellToBan  = clamp((localTime - STL_PHASES.BELL_END)   / (STL_PHASES.BANNER_END - STL_PHASES.BELL_END), 0, 1);
  const tBanToPan   = clamp((localTime - STL_PHASES.BANNER_END) / (STL_PHASES.PANEL_END  - STL_PHASES.BANNER_END), 0, 1);

  const eDiscBell = Easing.easeInOutCubic(tDiscToBell);
  const eBellBan  = Easing.easeInOutCubic(tBellToBan);
  const eBanPan   = Easing.easeInOutCubic(tBanToPan);

  // ── Shared element dimensions across all phases ────────────────────────
  // disc: 220×220 round, primary gradient
  // bell: 140×140 round, white card
  // banner: 460×96 pill, white card
  // panel: 1140×640 squircle, white card
  let W, H, BR;
  if (!morphActive) {
    W = 220; H = 220; BR = 110;
  } else if (tDiscToBell < 1) {
    W = 220 + (140 - 220) * eDiscBell;
    H = 220 + (140 - 220) * eDiscBell;
    BR = W / 2;
  } else if (tBellToBan < 1) {
    W  = 140 + (460 - 140) * eBellBan;
    H  = 140 + ( 96 - 140) * eBellBan;
    BR = 70  + ( 28 - 70 ) * eBellBan;
  } else if (tBanToPan < 1) {
    W  = 460 + (1140 - 460) * eBanPan;
    H  =  96 + ( 640 -  96) * eBanPan;
    BR = 28;
  } else {
    W = 1140; H = 640; BR = 28;
  }

  // ── Bg/colour morph: primary gradient → white card ──────────────────────
  // After disc-to-bell completes, bg locks to card colour.
  const bgIsCard = tDiscToBell >= 1;
  const discBg = 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)';
  // For the lerp we crossfade two layered backgrounds via opacity.
  const discFade = 1 - eDiscBell;

  // ── Tiles + scan beam visibility ────────────────────────────────────────
  // Tiles dim once disc-to-bell starts, fully gone by bell-to-banner mid.
  const tilesOp = 1 - clamp((localTime - STL_PHASES.SCAN_END) / 0.6, 0, 1);

  // ── Bell icon visibility inside the morphing element ────────────────────
  // Appears as disc shrinks (from 0.5 → 1.0 of disc-to-bell), holds through
  // banner state, then in panel state the bell shrinks to badge size in the
  // top-left header.
  const bellIn  = clamp((localTime - (STL_PHASES.SCAN_END + 0.20)) / 0.40, 0, 1);
  const bellOp  = Easing.easeOutCubic(bellIn);
  // Logo (YourGPT mark) fades out simultaneously
  const logoOp  = 1 - clamp((localTime - STL_PHASES.SCAN_END) / 0.30, 0, 1);

  // Bell size: 68 (in bell card) → 28 (in alert badge) → 28 (panel header)
  let bellSize = 68;
  if (tBellToBan > 0) bellSize = 68 + (28 - 68) * eBellBan;

  // Bell badge background: in bell phase it's just the bell on white card.
  // In banner/panel phase, the bell sits on a red gradient circle.
  const badgeOp = clamp((localTime - (STL_PHASES.BELL_END - 0.10)) / 0.30, 0, 1);

  // Banner text + ALERT label fade in during bell→banner
  const bannerTextOp = clamp((localTime - (STL_PHASES.BELL_END + 0.15)) / 0.40, 0, 1);

  // Filter chips + list rows fade in during banner→panel
  const panelContentOp = clamp((localTime - (STL_PHASES.BANNER_END + 0.20)) / 0.40, 0, 1);

  // Red badge dot ("1") appears with bell in scan-end phase
  const dotIn = clamp((localTime - (STL_PHASES.SCAN_END + 0.30)) / 0.30, 0, 1);
  const dotE = Easing.easeOutBack(dotIn);
  // Dot fades out as banner takes over (bell becomes red disc badge)
  const dotOp = clamp(dotIn * 1.6, 0, 1) * (1 - clamp((localTime - STL_PHASES.BELL_END) / 0.30, 0, 1));

  // Panel content positioning: bell header lives at top-left, list rows
  // live below. Header position offset is computed for bell to slide into.
  // In banner phase, header is centered. In panel phase, header is top-left.
  // We compute via CSS: when in panel state, set transform origin top-left
  // so header content stays anchored.

  // ── Scan beam timing — only visible during scan phase ──────────────────
  const beamT = clamp(localTime / STL_PHASES.SCAN_END, 0, 1);

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))', opacity: sceneOp }}
    >
      <BeatHeadline
        text={
          inScan ? 'Scanning your training in the background.'
                 : 'Inconsistency detected.'
        }
        localTime={localTime}
        duration={duration}
      />

      {/* Tiles + scan beam — fade out when morph starts */}
      <div style={{ opacity: tilesOp, transition: 'opacity 0.4s ease' }}>
        <ScanBeam localTime={localTime} />
        <div style={{ position: 'absolute', inset: 0 }}>
          {KB_SOURCES.map((s) => {
            const overridden = { ...s, delay: 0 };
            return <SourceTile key={s.id} source={overridden} localTime={localTime} />;
          })}
        </div>
        {KB_SOURCES.map((s) => {
          // Pin status pill to the top-RIGHT inside corner of each tile.
          // Always opposite the icon (which sits at the start/left), so
          // it never collides with the icon — matters for right-of-disc
          // tiles where the disc-facing edge would land ON the icon.
          const x = s.dest.x + (TILE_W / 2 - PILL_INSET_X);
          const y = s.dest.y - (TILE_H / 2 - PILL_INSET_Y);
          return <StatusPill key={`p-${s.id}`} tileId={s.id} localTime={localTime} x={x} y={y} />;
        })}
      </div>

      {/* THE shared morphing card. One DOM div across ALL phases of this
          scene — disc → bell → banner → panel → fix flow. The fix-flow
          content (FixPanelInner) is rendered DIRECTLY inside this same
          div, so there's no crossfade, no DOM swap. The card grows past
          640px once the High row's expand panel opens.
          The whole thing is wrapped in CameraRig that idles flat through
          the morph and panel-form, then pushes in at FIX_HANDOFF and
          pulls back during the resolved-state collapse. */}
      <CameraRig
        perspective={1400}
        transition={2.4}
        ease={Easing.easeInOutCubic}
        shots={[
          { at: 0,                                  scale: 1.00, x:    0, y:   0, rotateX: 0, rotateY:  0 },
          { at: STL_PHASES.FIX_HANDOFF,             scale: 1.00, x:    0, y:   0, rotateX: 0, rotateY:  0 },
          { at: STL_PHASES.FIX_HANDOFF + 2.4,       scale: 1.30, x: -120, y: -25, rotateX: 3, rotateY: -3 },
          { at: STL_PHASES.FIX_HANDOFF + 4.8,       scale: 1.00, x:    0, y:   0, rotateX: 0, rotateY:  0 },
        ]}
      >
      <div
        style={{
          position: 'absolute',
          left: KB_CENTER_X, top: KB_CENTER_Y,
          width: tBanToPan >= 1 ? 1140 : W,
          height: tBanToPan >= 1 ? 'auto' : H,
          minHeight: tBanToPan >= 1 ? 640 : 0,
          marginLeft: tBanToPan >= 1 ? -1140 / 2 : -W / 2,
          // Once panel state is reached, anchor the TOP at KB_CENTER_Y - 320
          // so subsequent fix-flow expansion grows downward without yanking
          // the alert header up. During the morph, stay centred via -H/2.
          marginTop: tBanToPan >= 1 ? -640 / 2 : -H / 2,
          borderRadius: tBanToPan >= 1 ? 'var(--radius-2xl)' : BR,
          background: 'hsl(var(--card))',
          border: tBanToPan >= 1 ? '1px solid hsl(var(--border))' : 'none',
          boxShadow: tBanToPan >= 1
            ? 'var(--shadow-xl), var(--rim-light)'
            : (morphActive ? '0 4px 14px hsl(0 0% 0% / 0.12)' : 'none'),
          willChange: 'width, height, border-radius',
          overflow: tBanToPan >= 1 ? 'visible' : 'hidden',
        }}
      >
        {/* Disc-state primary gradient — fades out as bell card forms */}
        <div
          style={{
            position: 'absolute', inset: 0,
            background: discBg,
            opacity: discFade,
            boxShadow: 'inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -3px 8px hsl(231 50% 18% / 0.30)',
            borderRadius: 'inherit',
            pointerEvents: 'none',
          }}
        />

        {/* Bell badge — single morphing element across bell/banner/panel.
            All geometry computed per-frame so there are no property jumps. */}
        {(() => {
          // Badge centre (in pixels, relative to card top-left).
          // Bell phase: centred in the 140×140 card. Banner+: top-left
          // header position aligned with FixPanelInner's flex padding 40
          // and 56×56 badge → centre at (40+28, 40+28) = (68, 68).
          // Card height during morph is animated; in panel state the card
          // is auto-height starting at 640. The bell's banner Cy targets
          // a position relative to the *initial* panel layout (top-left).
          const cardW = tBanToPan >= 1 ? 1140 : W;
          const cardH = tBanToPan >= 1 ? 640 : H;
          const bellCx = cardW / 2;
          const bellCy = cardH / 2;
          const bannerCx = 40 + 28;
          const bannerCy = 40 + 28;
          const cx = tBellToBan === 0 ? bellCx : bellCx + (bannerCx - bellCx) * eBellBan;
          const cy = tBellToBan === 0 ? bellCy : bellCy + (bannerCy - bellCy) * eBellBan;

          // Badge size: 92 (bell phase) → 56 (banner/panel).
          const badgeSize = 92 + (56 - 92) * eBellBan;
          const iconSize  = 68 + (28 - 68) * eBellBan;

          // Red bg crossfade (transparent → red gradient).
          const redBgOp = eBellBan;
          // Icon colour crossfade — foreground (dark) → white.
          // Render two icons stacked, fade between them.

          return (
            <>
              {/* Badge container */}
              <div
                style={{
                  position: 'absolute',
                  left: cx, top: cy,
                  width: badgeSize, height: badgeSize,
                  marginLeft: -badgeSize / 2, marginTop: -badgeSize / 2,
                  borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: redBgOp > 0
                    ? `0 4px 14px rgba(226,114,91,${(redBgOp * 0.30).toFixed(3)})`
                    : 'none',
                  willChange: 'left, top, width, height',
                }}
              >
                {/* Red gradient layer — fades in during bell→banner */}
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    borderRadius: '50%',
                    background: 'radial-gradient(120% 120% at 30% 25%, hsl(0 84% 70%) 0%, hsl(0 78% 56%) 55%, hsl(0 70% 42%) 100%)',
                    boxShadow: 'inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(0 70% 22% / 0.40)',
                    opacity: redBgOp,
                  }}
                />
                {/* YourGPT logo — fades out in disc→bell morph */}
                {logoOp > 0.001 && (
                  <img
                    src={logoUrl}
                    alt=""
                    aria-hidden
                    style={{
                      position: 'absolute',
                      width: 110, height: 110,
                      filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 50% 18% / 0.30))',
                      opacity: logoOp,
                    }}
                  />
                )}
                {/* Bell icon — dark version (visible in bell phase) */}
                {bellOp > 0.001 && redBgOp < 1 && (
                  <Icon
                    name="bell"
                    size={iconSize}
                    filled
                    color="hsl(var(--foreground))"
                    style={{ opacity: bellOp * (1 - redBgOp), position: 'absolute' }}
                  />
                )}
                {/* Bell icon — white version (visible in banner/panel phase) */}
                {redBgOp > 0 && (
                  <Icon
                    name="bell"
                    size={iconSize}
                    filled
                    color="#FFFFFF"
                    style={{
                      opacity: redBgOp,
                      filter: 'drop-shadow(0 1px 1px hsl(0 70% 18% / 0.35))',
                      position: 'absolute',
                    }}
                  />
                )}
                {/* Red "1" badge dot — visible during bell phase only,
                    fades out as banner takes over */}
                {dotOp > 0.001 && (
                  <div style={{
                    position: 'absolute',
                    top: 14, right: 14,
                    width: 32, height: 32,
                    borderRadius: '50%',
                    background: '#E2725B',
                    color: '#FFFFFF',
                    fontSize: 18, fontWeight: 800,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    opacity: dotOp,
                    transform: `scale(${dotE})`,
                    boxShadow: '0 3px 10px rgba(226,114,91,0.30)',
                  }}>1</div>
                )}
              </div>

              {/* ALERT label + headline — banner/panel only, anchored to
                  the right of the badge in pixel coordinates. */}
              {bannerTextOp > 0.001 && (
                <div style={{
                  position: 'absolute',
                  left: cx + badgeSize / 2 + 20,
                  top: cy,
                  transform: 'translateY(-50%)',
                  display: 'flex', flexDirection: 'column', gap: 2,
                  opacity: bannerTextOp,
                  pointerEvents: 'none',
                }}>
                  <span style={{
                    fontSize: 12, fontWeight: 800,
                    color: '#E2725B',
                    letterSpacing: '0.10em',
                    textTransform: 'uppercase',
                  }}>Alert</span>
                  <span style={{
                    fontSize: 26, fontWeight: 700,
                    color: 'hsl(var(--foreground))',
                    letterSpacing: '-0.015em',
                    whiteSpace: 'nowrap',
                  }}>Inconsistency detected</span>
                </div>
              )}
            </>
          );
        })()}

        {/* Panel inner content — same FixPanelInner used by ShotM_FixExpand
            solo. Renders inside this same morphing card so the morph and
            the fix flow share ONE DOM tree. includeHeader=false because
            the absolute bell+text above already occupies the alert slot;
            the placeholder (height 56) inside FixPanelInner keeps the
            chips/rows aligned with the bell at top-left.
            Width is fixed to 1140 so the layout doesn't reflow during the
            banner→panel morph; overflow:hidden on the card clips it
            until panel state. opacity:panelContentOp fades in the rows
            as the panel finishes forming. */}
        <div
          style={{
            position: tBanToPan >= 1 ? 'relative' : 'absolute',
            top: tBanToPan >= 1 ? undefined : 0,
            left: tBanToPan >= 1 ? undefined : 0,
            width: 1140,
            opacity: panelContentOp,
            willChange: 'opacity',
          }}
        >
          <FixPanelInner
            localTime={localTime - STL_PHASES.FIX_HANDOFF}
            includeHeader={false}
            rowEntryAt={{
              high:   STL_PHASES.PANEL_END + 0.15 - STL_PHASES.FIX_HANDOFF,
              medium: STL_PHASES.PANEL_END + 0.30 - STL_PHASES.FIX_HANDOFF,
              low:    STL_PHASES.PANEL_END + 0.45 - STL_PHASES.FIX_HANDOFF,
            }}
          />
        </div>
      </div>
      </CameraRig>
    </div>
  );
}

export function Scene_ScanReveal() {
  const { localTime, duration } = useSprite();

  const tOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const sceneOp = 1 - tOut;

  // Bell appears once the scan completes.
  const bellAt = SCAN_START + SCAN_DUR + 0.10;

  // Disc and tiles dim when bell appears (so the bell stands alone).
  // Disc fades fully (it would clash with the bell card sitting on top of it).
  const fadeStart = bellAt;
  const fadeT = clamp((localTime - fadeStart) / 0.40, 0, 1);
  const tilesOp = 1 - 0.65 * Easing.easeInOutCubic(fadeT);
  const discOp  = 1 - 1.0  * Easing.easeInOutCubic(fadeT);

  // Per-tile status-badge offset — pinned to the top-RIGHT inside corner
  // of each tile so the pill never collides with the icon (which lives
  // at the start/left edge) regardless of which side of the disc the
  // tile is on.
  function badgeOffsetFor(s) {
    return {
      x: s.dest.x + (TILE_W / 2 - PILL_INSET_X),
      y: s.dest.y - (TILE_H / 2 - PILL_INSET_Y),
    };
  }

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))', opacity: sceneOp }}
    >
      <BeatHeadline
        text="Scanning your training in the background."
        localTime={localTime}
        duration={duration}
      />

      {/* Sweeping conic beam — under everything else */}
      <ScanBeam localTime={localTime} />

      {/* Disc — reuses Beat 2's element. Hidden once bell appears so the
          composition collapses to just the bell + dimmed tiles. */}
      <div style={{ opacity: discOp, transition: 'opacity 0.4s ease' }}>
        <KnowledgeBaseDisc localTime={localTime} />
      </div>

      {/* Source tiles — same look as Beat 2 (no spring re-entry; they're
          treated as "still on stage" from a previous beat). */}
      <div style={{ position: 'absolute', inset: 0, opacity: tilesOp }}>
        {KB_SOURCES.map((s) => {
          // Override the spring delay so tiles appear immediately on entry —
          // we're treating Beat 2 as the entry; this scene is a continuation.
          const overridden = { ...s, delay: 0 };
          return <SourceTile key={s.id} source={overridden} localTime={localTime} />;
        })}
      </div>

      {/* Status pills tucked next to each tile */}
      {KB_SOURCES.map((s) => {
        const off = badgeOffsetFor(s);
        return <StatusPill key={`p-${s.id}`} tileId={s.id} localTime={localTime} x={off.x} y={off.y} />;
      })}

      {/* Bell + red badge — landing element for the morph into Alert popup */}
      <ScanBell localTime={localTime} appearAt={bellAt} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ResolvedBubble — Beat 11. Single bot bubble at center showing the
// canonical answer with a green source check + Refund Policy chip. Springs
// in like the resolved-state bubble in widget-voice.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_ResolvedBubble() {
  const { localTime, duration } = useSprite();

  const tOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const sceneOp = 1 - tOut;

  // Bubble springs in
  const bIn = clamp((localTime - 0.20) / 0.55, 0, 1);
  const bE = Easing.easeOutBack(bIn);
  const bOp = clamp(bIn * 1.5, 0, 1);
  const bScale = 0.85 + 0.15 * bE;

  // Check pulse appears after bubble
  const cIn = clamp((localTime - 0.95) / 0.40, 0, 1);
  const cE = Easing.easeOutBack(cIn);
  const cOp = clamp(cIn * 1.6, 0, 1);

  // Source chip fades in last
  const sIn = clamp((localTime - 1.30) / 0.45, 0, 1);
  const sOp = Easing.easeOutCubic(sIn);

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))', opacity: sceneOp }}
    >
      <BeatHeadline
        text="One answer. Every time."
        localTime={localTime}
        duration={duration}
        fontSize={92}
      />

      {/* Centered bot reply row */}
      <div style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y + 80,
        transform: 'translate(-50%, -50%)',
        display: 'flex', alignItems: 'center', gap: 22,
      }}>
        {/* Bot avatar */}
        <div style={{
          width: 76, height: 76, borderRadius: '50%',
          background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          opacity: bOp,
          boxShadow: '0 2px 8px hsl(231 90% 50% / 0.18)',
        }}>
          <img src={logoUrl} alt="" aria-hidden style={{
            width: 46, height: 46,
            filter: 'brightness(0) invert(1)',
          }} />
        </div>

        {/* Bubble */}
        <div style={{
          background: 'hsl(var(--card))',
          padding: '24px 32px',
          borderRadius: 28,
          fontSize: 36, fontWeight: 500,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.01em',
          boxShadow: '0 2px 8px hsl(0 0% 0% / 0.08)',
          border: '1px solid hsl(var(--border))',
          opacity: bOp,
          transform: `scale(${bScale})`,
          transformOrigin: 'left center',
          willChange: 'transform, opacity',
          whiteSpace: 'nowrap',
        }}>
          Our refund window is <span style={{ color: '#22A06B', fontWeight: 700 }}>30 days</span>.
        </div>

        {/* Green check disc */}
        <div style={{
          width: 56, height: 56, borderRadius: '50%',
          background: '#22A06B',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          opacity: cOp,
          transform: `scale(${cE})`,
          boxShadow: '0 3px 10px rgba(34, 160, 107, 0.22)',
        }}>
          <svg width={32} height={32} viewBox="0 0 24 24" fill="none">
            <path d="M5 12L10 17L19 7" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      {/* Source chip below */}
      <div style={{
        position: 'absolute',
        left: KB_CENTER_X, top: KB_CENTER_Y + 200,
        transform: 'translate(-50%, 0)',
        opacity: sOp,
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'hsl(var(--muted))',
        padding: '8px 14px',
        borderRadius: 8,
        fontSize: 14, fontWeight: 600,
        color: 'hsl(var(--muted-foreground))',
        letterSpacing: '0.02em',
      }}>
        <Icon name="pdf" size={16} />
        Source: Refund Policy
      </div>
    </div>
  );
}

