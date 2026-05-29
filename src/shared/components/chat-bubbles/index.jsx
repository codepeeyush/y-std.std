// chat-bubbles — shared chat scaffolding used by every payment-action
// project (and anywhere else a chat thread shows up). This is the source
// of truth for chat voice: bubble shape, avatar treatment, entrance
// animation, scene fade+blur stacking, action pill, chip selection.
//
// Consumers (stripe-actions, razorpay-actions, paddle-actions, …) keep
// their brand-specific bits (logo, colour, card data) in their own
// chat-actions.jsx and assemble scenes with these atoms.
//
// Exports
//   • Tokens     — PRIMARY_SURFACE, CARD_SHELL
//   • Animation  — Lift (squishy entrance, optional disappear collapse)
//   • Layout     — ChatRow, AvatarSpacer, ChatScene
//   • Atoms      — BotAvatar, BotMessage, UserBubble, VarPill, ChatChips
//   • Action     — ActionPill (takes a `logo` element so any brand can use it)

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import yourgptLogoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// ════════════════════════════════════════════════════════════════════════════
// Design tokens
// ════════════════════════════════════════════════════════════════════════════
export const CARD_SHELL = {
  background: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 22,
  padding: 22,
  boxShadow:
    '0 1px 2px hsl(0 0% 0% / 0.04), 0 8px 24px hsl(240 12% 18% / 0.06)',
};

// PRIMARY_SURFACE — every primary-coloured surface in the chat (user bubble,
// bot avatar, primary buttons, send action) wears this exact recipe so they
// share a single visual treatment.
export const PRIMARY_SURFACE = {
  background: 'hsl(var(--primary))',
  backgroundImage:
    'linear-gradient(180deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0))',
  color: 'hsl(var(--primary-foreground))',
  border: '1px solid hsl(var(--primary))',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.15), 0 1px 1px rgba(46, 54, 80, 0.08)',
};

// ════════════════════════════════════════════════════════════════════════════
// Lift — pure opacity + translateY + tiny scale entrance, with an optional
// `disappearAt` that fades + lifts the row out. The parent ChatScene's
// translate(-50%, -50%) re-centres the stack each frame as new rows mount.
// ════════════════════════════════════════════════════════════════════════════
export function Lift({
  children,
  appearAt,
  disappearAt = null,
  dur = 0.42,
  exitDur = 0.4,
  from = 16,
  ease = Easing.easeOutBack,
  exitEase = Easing.easeInQuad,
  align,
  style,
  gap = 16,
}) {
  const { localTime } = useSprite();
  const enterRaw = clamp((localTime - appearAt) / dur, 0, 1);
  const enterP = ease(enterRaw);
  const enterP01 = clamp(enterP, 0, 1);
  const exitP = disappearAt != null
    ? exitEase(clamp((localTime - disappearAt) / exitDur, 0, 1))
    : 0;

  const opacity = enterP01 * (1 - exitP);
  const ty = (1 - enterP) * from - exitP * 6;
  const sc = 0.96 + enterP01 * 0.04 - exitP * 0.03;
  const alignSelf =
    align === 'end' ? 'flex-end' :
    align === 'start' ? 'flex-start' :
    align === 'stretch' ? 'stretch' :
    undefined;

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${ty}px) scale(${sc})`,
        transformOrigin: '50% 50%',
        marginTop: gap,
        alignSelf,
        willChange: 'opacity, transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// BotAvatar — primary circle with the white YourGPT logo. Same shape and
// 44px size as the user-side DiceBear avatar so both sides of the chat
// share one identity treatment.
// ════════════════════════════════════════════════════════════════════════════
export function BotAvatar({ size = 44 }) {
  return (
    <div
      className="flex items-center justify-center shrink-0"
      style={{
        ...PRIMARY_SURFACE,
        width: size, height: size,
        borderRadius: 999,
      }}
    >
      <img
        src={yourgptLogoUrl}
        alt="YourGPT"
        width={Math.round(size * 0.6)}
        height={Math.round(size * 0.6)}
        style={{ display: 'block', filter: 'brightness(0) invert(1)' }}
      />
    </div>
  );
}

// AvatarSpacer — invisible 44px slot, used by chip rows / cards so they
// line up with the bubble's left edge without rendering a duplicate avatar.
export function AvatarSpacer({ size = 44 }) {
  return <div style={{ width: size, height: size, flexShrink: 0 }} />;
}

// ════════════════════════════════════════════════════════════════════════════
// ChatRow — single reusable chat-row component. Two slots: `avatar` (left
// for bot, right for user) and `children` (the bubble / chips / card /
// whatever content). Both live in a flex row with consistent gap so every
// bot row shares the same vertical guide.
//
//   • Bubbles                : avatar={<BotAvatar/>} or LocalAvatar, no stretch
//   • Chip rows after bubble : avatar={<AvatarSpacer/>}, no stretch
//   • Cards                  : avatar={<AvatarSpacer/>}, stretch (fills width)
//   • Full-bleed (rare)      : no avatar prop, no stretch
// ════════════════════════════════════════════════════════════════════════════
// ChatRow supports an optional inline action pill above its content via
// `pillAppearAt`/`pillName`/`pillLogo`/`pillEndAt`. When a pill is present,
// the row mounts at the pill's appear time (so it's visible first), and
// `contentAppearAt` (defaults to `appearAt`) is used to schedule the
// content's entrance via `<BubbleAppear>`. The pill collapses cleanly into
// the content as the wrapper-height shrinks, so the row body glides up
// smoothly into the spot the pill occupied.
export function ChatRow({
  appearAt,
  disappearAt,
  avatar,
  align = 'start',
  maxWidth = '78%',
  stretch = false,
  pillAppearAt,
  pillName,
  pillLogo,
  pillEndAt,
  contentAppearAt,
  children,
}) {
  const hasAvatar = avatar !== undefined && avatar !== null && avatar !== false;
  const hasPill = pillAppearAt != null && !!pillName;
  const rowAppearAt = hasPill ? pillAppearAt : appearAt;
  const computedPillEnd = pillEndAt ?? appearAt;
  const innerAppearAt = contentAppearAt ?? appearAt;
  const liftAlign = stretch
    ? 'stretch'
    : hasAvatar
      ? (align === 'end' ? 'end' : 'start')
      : (align === 'end' ? 'end' : 'stretch');

  const inner = hasPill ? (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <InlineActionPill
        appearAt={pillAppearAt}
        endAt={computedPillEnd}
        name={pillName}
        logo={pillLogo}
      />
      <BubbleAppear appearAt={innerAppearAt}>
        {children}
      </BubbleAppear>
    </div>
  ) : (
    children
  );

  return (
    <Lift
      appearAt={rowAppearAt}
      disappearAt={disappearAt}
      align={liftAlign}
      style={{ maxWidth }}
    >
      {hasAvatar ? (
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
          flexDirection: align === 'end' ? 'row-reverse' : 'row',
        }}>
          {avatar}
          <div style={{
            minWidth: 0,
            flex: stretch ? 1 : '0 1 auto',
          }}>{inner}</div>
        </div>
      ) : (
        inner
      )}
    </Lift>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// BotMessage — fully-rounded muted bubble with BotAvatar on the left.
//
// Optional inline pill: pass `pillAppearAt`, `pillName`, `pillLogo` to render
// a dark "calling X" action pill ABOVE the bubble inside the same row (so the
// bot avatar sits at the top-left of pill+bubble together, not floating
// detached on the previous row). The row mounts at the pill's appear time;
// the pill acts as a loading state and quickly fades + collapses just as the
// bubble lands at `appearAt`. After exit the pill returns null so the bubble
// occupies the spot where the pill was.
//
// Override the auto-handoff with `pillEndAt` if a custom exit moment is
// needed (defaults to `appearAt`).
// ════════════════════════════════════════════════════════════════════════════
export function BotMessage({
  appearAt,
  disappearAt,
  pillAppearAt,
  pillName,
  pillLogo,
  pillEndAt,
  children,
}) {
  const bubbleStyle = {
    background: 'hsl(var(--muted))',
    color: 'hsl(var(--foreground))',
    padding: '16px 24px',
    borderRadius: 26,
  };

  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<BotAvatar />}
      maxWidth="78%"
      pillAppearAt={pillAppearAt}
      pillName={pillName}
      pillLogo={pillLogo}
      pillEndAt={pillEndAt}
    >
      <div style={bubbleStyle}>
        <div className="text-body-lg" style={{ letterSpacing: '-0.005em', lineHeight: 1.45 }}>
          {children}
        </div>
      </div>
    </ChatRow>
  );
}

// BubbleAppear — local fade/lift entrance for content that should appear
// AFTER its parent ChatRow has already mounted (e.g., the bot bubble that
// follows an inline action pill).
//
// Spring-style blur-fade-in entrance — opacity, scale, translateY, and
// a Gaussian blur all driven by a single easeOutBack curve so the bubble
// "materializes" with a soft focus pull. No height/max-height animation:
//   • measurement-based height ramps unavoidably clip content during the
//     ramp (you'd see the bottom of the bubble cut off)
//   • cap-based max-height ramps (e.g., 0 → 600px) just race past the
//     natural height in the first ~10% and stop being visible
//   • the blur+scale+opacity combo masks the moment the bubble lands
//     in DOM, which is the perceived "shift"
//
// Sized layout effects (column reflow when the bubble is added) still
// happen, but the InlineActionPill's collapse runs simultaneously so
// the net column delta is small (pill 48 shrinks while bubble lands)
// and visually softened by the blur tail.
function BubbleAppear({ appearAt, children }) {
  const { localTime } = useSprite();
  if (localTime < appearAt) return null;

  // Single ramp drives all four properties. easeOutBack gives the
  // spring overshoot; capped at 1.0 so the blur/opacity don't go
  // negative on the bounce.
  const ENTER_DUR = 0.45;
  const enterRaw = clamp((localTime - appearAt) / ENTER_DUR, 0, 1);
  const enter    = Easing.easeOutBack(enterRaw);
  const enter01  = clamp(enter, 0, 1);

  const ty   = (1 - enter) * 8;
  const sc   = 0.95 + enter01 * 0.05;
  const blur = (1 - enter01) * 10; // 10 px → 0 (focus pull)

  return (
    <div
      style={{
        opacity: enter01,
        transform: `translateY(${ty}px) scale(${sc})`,
        filter: blur > 0.4 ? `blur(${blur.toFixed(1)}px)` : undefined,
        transformOrigin: '0 50%',
        willChange: 'opacity, transform, filter',
      }}
    >
      {children}
    </div>
  );
}

// InlineActionPill — same visual as ActionPill but lives in normal flow
// (no 0-height anchor) so it can sit above the bot bubble inside one row.
// Acts as a loading indicator: fades + collapses height out at `endAt` so
// the bubble below glides up smoothly into the spot the pill occupied
// instead of snapping (container-two-div + overflow-hidden pattern).
//
// Layout heights are fixed-known: pill content is 38px tall (6 + 26 + 6)
// and the wrapper reserves 10px below the pill as the gap to the bubble.
const PILL_CONTENT_HEIGHT = 38;
const PILL_TO_BUBBLE_GAP = 10;
const PILL_WRAPPER_HEIGHT = PILL_CONTENT_HEIGHT + PILL_TO_BUBBLE_GAP;

function InlineActionPill({ appearAt, endAt, name, logo }) {
  const { localTime } = useSprite();
  // Exit is phased: fade first (0 → 0.18 s), then collapse the wrapper
  // height (0.14 → 0.34 s). The collapse starts while the pill is already
  // mostly transparent, so the wrapper's `overflow:hidden` never clips a
  // visible pill — fixes the "half-pill ghost" we used to see during exit.
  const FADE_DUR = 0.18;
  const COLLAPSE_DELAY = 0.14;
  const COLLAPSE_DUR = 0.20;
  const exitDur = COLLAPSE_DELAY + COLLAPSE_DUR;
  if (localTime < appearAt) return null;
  if (endAt != null && localTime > endAt + exitDur) return null;

  const t = localTime - appearAt;
  const enter  = Easing.easeOutQuad(clamp(t / 0.22, 0, 1));
  const expand = Easing.easeOutQuad(clamp((t - 0.18) / 0.32, 0, 1));
  const exitFade = endAt != null
    ? Easing.easeInQuad(clamp((localTime - endAt) / FADE_DUR, 0, 1))
    : 0;
  const exitCollapse = endAt != null
    ? Easing.easeInOutCubic(clamp((localTime - endAt - COLLAPSE_DELAY) / COLLAPSE_DUR, 0, 1))
    : 0;

  const opacity = clamp(enter * (1 - exitFade), 0, 1);
  const yOff   = (1 - enter) * 8 - exitFade * 4;
  const sc     = 0.92 + enter * 0.08 - exitFade * 0.08;
  const textW  = name.length * 9 + 14;
  const wrapperHeight = PILL_WRAPPER_HEIGHT * (1 - exitCollapse);

  return (
    <div
      style={{
        height: `${wrapperHeight}px`,
        overflow: 'hidden',
        flexShrink: 0,
        willChange: 'height',
      }}
    >
      <div
        style={{
          opacity,
          transform: `translateY(${yOff}px) scale(${sc})`,
          transformOrigin: '0 50%',
          background: '#0a0a0a',
          // Explicitly null the gradient channels so no inherited Tailwind
          // bg-gradient class can paint a sheen on top of the solid colour.
          backgroundImage: 'none',
          color: '#fff',
          padding: '6px 6px',
          borderRadius: 999,
          display: 'inline-flex', alignItems: 'center', gap: 10,
          boxShadow: '0 2px 6px hsl(0 0% 0% / 0.16)',
          willChange: 'opacity, transform',
        }}
      >
        {logo}
        <div style={{ width: `${expand * textW}px`, overflow: 'hidden' }}>
          <span style={{
            display: 'inline-block',
            whiteSpace: 'nowrap',
            paddingRight: 14,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: '-0.005em',
          }}>{name}</span>
        </div>
      </div>
    </div>
  );
}

// VarPill — bold-only inline emphasis (no chip background) for a variable
// interpolated into a bot message.
export function VarPill({ children }) {
  return (
    <span style={{ fontWeight: 700, letterSpacing: '-0.005em' }}>
      {children}
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// UserBubble — primary pill with DiceBear avatar on the right.
// ════════════════════════════════════════════════════════════════════════════
export function UserBubble({ appearAt, disappearAt, seed = 'User', children }) {
  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<LocalAvatar seed={seed} size={44} bg="#eef0f4" />}
      align="end"
      maxWidth="88%"
    >
      <div
        className="text-body-lg font-medium"
        style={{
          ...PRIMARY_SURFACE,
          padding: '16px 24px',
          borderRadius: 26,
          letterSpacing: '-0.005em',
        }}
      >
        {children}
      </div>
    </ChatRow>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ChatChips — bot-side row of selectable pill chips. At `selectedAt`, the
// chip at `selectedIndex` snaps to PRIMARY_SURFACE and the others dim.
// Each option: { label, price? }.
// ════════════════════════════════════════════════════════════════════════════
export function ChatChips({ appearAt, disappearAt, options, selectedIndex, selectedAt }) {
  const { localTime } = useSprite();
  const isPicked = selectedAt != null && localTime >= selectedAt;

  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<AvatarSpacer />}
      maxWidth="88%"
      stretch
    >
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        {options.map((opt, i) => {
          const sel = isPicked && i === selectedIndex;
          const dim = isPicked && i !== selectedIndex;
          return (
            <div
              key={i}
              style={{
                ...(sel ? PRIMARY_SURFACE : {
                  background: 'hsl(var(--card))',
                  color: 'hsl(var(--foreground))',
                  border: '1px solid hsl(var(--border))',
                  boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04)',
                }),
                borderRadius: 999,
                padding: '14px 26px',
                fontSize: 20,
                letterSpacing: '-0.005em',
                display: 'inline-flex', alignItems: 'center', gap: 12,
                opacity: dim ? 0.55 : 1,
                whiteSpace: 'nowrap',
                transition: 'background 200ms ease, color 200ms ease, border-color 200ms ease, opacity 200ms ease, box-shadow 200ms ease',
              }}
            >
              <span style={{ fontWeight: 600 }}>{opt.label}</span>
              {opt.price && (
                <span style={{
                  fontSize: 17,
                  opacity: sel ? 0.85 : 0.65,
                  fontWeight: 500,
                }}>{opt.price}</span>
              )}
            </div>
          );
        })}
      </div>
    </ChatRow>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ActionPill — floating "[Brand] is calling X" indicator. Lives in a 0-height
// flex anchor so it takes ZERO layout space; the bot reply that follows
// glides up cleanly when the pill exits.
//
// Pass `logo` as a React element (the brand badge — e.g. <StripeLogo/>).
// `name` is the action name shown in monospace next to the logo.
// ════════════════════════════════════════════════════════════════════════════
export function ActionPill({ appearAt, endAt, name, logo }) {
  const { localTime } = useSprite();

  const t = localTime - appearAt;
  const enter  = Easing.easeOutQuad(clamp(t / 0.22, 0, 1));
  const expand = Easing.easeOutQuad(clamp((t - 0.18) / 0.32, 0, 1));
  const exit   = Easing.easeInQuad(clamp((localTime - endAt) / 0.4, 0, 1));

  const opacity = clamp(enter * (1 - exit), 0, 1);
  const yOff = (1 - enter) * 14 + exit * 10;
  // Approximate natural text width — monospace 14px, ≈9px per char + 14px right pad.
  const textW = name.length * 9 + 14;

  return (
    <div
      style={{
        position: 'relative',
        height: 0,
        marginTop: 16,
        alignSelf: 'flex-start',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          opacity,
          transform: `translateY(${yOff}px)`,
          background: '#0a0a0a',
          backgroundImage: 'none',
          color: '#fff',
          padding: '6px 6px',
          borderRadius: 999,
          display: 'inline-flex', alignItems: 'center', gap: 10,
          boxShadow: '0 2px 6px hsl(0 0% 0% / 0.16)',
          willChange: 'opacity, transform',
        }}
      >
        {logo}
        <div style={{ width: `${expand * textW}px`, overflow: 'hidden' }}>
          <span style={{
            display: 'inline-block',
            whiteSpace: 'nowrap',
            paddingRight: 14,
            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: '-0.005em',
          }}>{name}</span>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ChatScene — wraps one scenario's chat thread as a self-contained unit.
// Children render their own squishy entrances; on disappearAt the whole
// scene snaps fast (~0.18s, ease-out cubic) into a light-blur low-opacity
// ghost state and STAYS in the DOM. New scenes mount on top via z-index,
// so older scenes literally stack behind as faded blurred backdrops.
//
// Exit is intentionally short (snappy handoff between scenarios). Tuned
// to feel like a quick "wipe" rather than a heavy dissolve so demos
// rattle along instead of dragging between scenes.
// ════════════════════════════════════════════════════════════════════════════
export function ChatScene({
  appearAt,
  disappearAt,
  zIndex = 1,
  width = 880,
  children,
}) {
  const { localTime } = useSprite();
  const exitDur = 0.18;
  if (localTime < appearAt) return null;

  const exitRaw = disappearAt != null
    ? clamp((localTime - disappearAt) / exitDur, 0, 1)
    : 0;
  const exitP = Easing.easeOutCubic(exitRaw);

  const opacity = 1 - exitP * 0.92;
  const blur    = exitP * 10;
  const scale   = 1 - exitP * 0.08;
  const yOff    = -exitP * 18;

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        width,
        maxHeight: '100%',
        padding: '0 30px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        transform: `translate(-50%, calc(-50% + ${yOff}px)) scale(${scale})`,
        opacity,
        filter: blur > 0 ? `blur(${blur}px)` : 'none',
        zIndex,
        willChange: 'transform, opacity, filter',
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
}
