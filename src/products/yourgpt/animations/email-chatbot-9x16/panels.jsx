// Email-chatbot — reusable panel components.
//
// Three building blocks the timeline composes:
//   - <GmailFrame>            → full inbox layout (header + sidebar + skeleton rows)
//   - <ComposeWindow>         → floating Gmail-style "New Message" composer
//   - <YourGPTReplyPanel>     → notification-style YourGPT panel that drafts a reply
//
// All three accept entry/exit progress so scenes.jsx can drive their motion off
// the Sprite localTime without each component re-implementing easing.
//
// Design language: lo-fi but real — Gmail-ish proportions and chrome, but
// painted with the studio's design tokens (`hsl(var(--…))`) so it inherits
// theme + atmosphere instead of hardcoding Google's red/grey.
import React from 'react';
import { Easing, clamp } from '@lib/stage';
import logoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// ── Easing helpers --------------------------------------------------------
const ease = (t, fn = Easing.easeOutCubic) => fn(clamp(t, 0, 1));

// ── Tiny inline icons (kept here so panels.jsx is self-contained) --------
function IconSearch({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
      <path d="m20 20-3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function IconInbox({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M3 13l3-8h12l3 8M3 13v6a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-6M3 13h5l1 2h6l1-2h5"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
function IconStar({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="m12 3 2.6 5.6 6 .7-4.5 4.2 1.2 5.9L12 16.7 6.7 19.4l1.2-5.9L3.4 9.3l6-.7L12 3z"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
function IconSend({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M3 12 21 4l-7 17-3-7-8-2z"
        stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}
function IconDraft({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M5 4h10l4 4v12H5V4z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M14 4v5h5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
function IconPlus({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
function IconMin({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M3 11h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function IconExpand({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="M3 7V3h4M11 7v4H7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function IconClose({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
      <path d="m3.5 3.5 7 7M10.5 3.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// GmailFrame — the inbox shell (header + sidebar + main email list area).
// Children render INTO the main list area so callers can swap in skeleton
// rows, real rows, or a shimmer layer per scene.
//
// Layout is tuned for a 1920×1080 canvas with ~120px breathing room on
// either side (the frame itself is 1680×900, centered).
// ════════════════════════════════════════════════════════════════════════════
export function GmailFrame({
  width = 1680,
  height = 900,
  x = (1920 - 1680) / 2,
  y = (1080 - 900) / 2,
  // Entry: 0..1 — drives a slight rise + fade; held at 1 during the scene.
  entry = 1,
  // Children render in the main email-list area. Callers pass <EmailListSkeleton/>
  // or <EmailRow .../> stacks here.
  children,
}) {
  const ty = (1 - entry) * 24;

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        opacity: entry,
        transform: `translateY(${ty}px)`,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-lg)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        willChange: 'transform, opacity',
      }}
    >
      {/* ── Top bar: brand mark + search + account ─────────────────────── */}
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 20,
          padding: '0 24px',
          borderBottom: '1px solid hsl(var(--border))',
          flexShrink: 0,
        }}
      >
        {/* Lo-fi "Mail" wordmark — neutral, not Google */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: 200 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: 'hsl(var(--muted))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'hsl(var(--muted-foreground))',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
              <path d="m3 7 9 6 9-6" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="text-body" style={{ fontWeight: 600, color: 'hsl(var(--foreground))' }}>
            Mail
          </span>
        </div>

        {/* Search bar — wide, pill-shaped, lo-fi */}
        <div
          style={{
            flex: 1,
            maxWidth: 720,
            height: 44,
            background: 'hsl(var(--muted))',
            borderRadius: 22,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '0 18px',
            color: 'hsl(var(--muted-foreground))',
          }}
        >
          <IconSearch size={18} />
          <span className="text-body-sm" style={{ fontWeight: 500 }}>
            Search mail
          </span>
        </div>

        <div style={{ flex: 1 }} />

        {/* Account avatar */}
        <div
          style={{
            width: 36, height: 36, borderRadius: 18,
            background: 'hsl(var(--primary))',
            color: 'hsl(var(--primary-foreground))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 600, fontSize: 14,
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          R
        </div>
      </div>

      {/* ── Body: sidebar + main list ─────────────────────────────────── */}
      <div style={{ flex: 1, display: 'flex', minHeight: 0 }}>
        <Sidebar />
        <div
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            background: 'hsl(var(--background))',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

function Sidebar() {
  const items = [
    { label: 'Inbox', count: 47, icon: <IconInbox />, active: true },
    { label: 'Starred', icon: <IconStar /> },
    { label: 'Sent', icon: <IconSend /> },
    { label: 'Drafts', count: 3, icon: <IconDraft /> },
  ];
  return (
    <div
      style={{
        width: 240,
        flexShrink: 0,
        padding: '20px 14px',
        borderRight: '1px solid hsl(var(--border))',
        background: 'hsl(var(--card))',
      }}
    >
      {/* Compose button — the brand-coloured CTA Gmail uses */}
      <div
        style={{
          height: 52,
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 18px',
          borderRadius: 'var(--radius-pill)',
          background: 'hsl(var(--primary))',
          color: 'hsl(var(--primary-foreground))',
          fontWeight: 600,
          fontSize: 15,
          boxShadow: 'var(--shadow-md)',
          marginBottom: 16,
        }}
      >
        <IconPlus size={20} />
        <span>Compose</span>
      </div>

      {items.map((it) => (
        <div
          key={it.label}
          style={{
            height: 38,
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '0 16px',
            borderRadius: 'var(--radius-pill)',
            background: it.active ? 'hsl(var(--primary) / 0.10)' : 'transparent',
            color: it.active ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
            fontWeight: it.active ? 600 : 500,
            fontSize: 14,
            marginBottom: 2,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', color: 'inherit' }}>
            {it.icon}
          </span>
          <span style={{ flex: 1 }}>{it.label}</span>
          {it.count != null && (
            <span style={{
              fontSize: 12,
              fontWeight: 600,
              color: 'inherit',
              opacity: it.active ? 1 : 0.6,
            }}>
              {it.count}
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// EmailListSkeleton — the lo-fi version of the email rows. Each row is a
// stack of skeleton bars (sender, subject, snippet, time) that shimmer
// in via a staggered cascade so the inbox feels "alive but not committed".
//
// Props:
//   localTime  — sprite local time (s) used to drive the cascade
//   startAt    — when the cascade should begin (s, default 0)
//   stagger    — gap between each row's reveal (s, default 0.06)
//   rows       — how many skeleton rows to draw (default 8)
// ════════════════════════════════════════════════════════════════════════════
export function EmailListSkeleton({
  localTime = 0,
  startAt = 0,
  stagger = 0.06,
  rowDur = 0.45,
  rows = 8,
}) {
  return (
    <div style={{ flex: 1, padding: '8px 0', overflow: 'hidden' }}>
      {Array.from({ length: rows }).map((_, i) => {
        const t = clamp((localTime - startAt - i * stagger) / rowDur, 0, 1);
        const e = Easing.easeOutCubic(t);
        return (
          <SkeletonRow key={i} progress={e} index={i} />
        );
      })}
    </div>
  );
}

function SkeletonRow({ progress, index }) {
  const opacity = progress;
  const ty = (1 - progress) * 8;
  // Gentle width variation so rows don't look uniform
  const subjectW = 140 + ((index * 47) % 180);
  const snippetW = 240 + ((index * 73) % 260);
  const senderW = 90 + ((index * 31) % 60);
  return (
    <div
      style={{
        height: 56,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '0 24px',
        borderBottom: '1px solid hsl(var(--border) / 0.6)',
        opacity,
        transform: `translateY(${ty}px)`,
        willChange: 'transform, opacity',
      }}
    >
      {/* Star */}
      <div style={{ width: 18, color: 'hsl(var(--muted-foreground) / 0.5)' }}>
        <IconStar size={18} />
      </div>
      {/* Avatar dot */}
      <div style={{
        width: 28, height: 28, borderRadius: 14,
        background: 'hsl(var(--muted))',
        flexShrink: 0,
      }} />
      {/* Sender skeleton */}
      <SkeletonBar width={senderW} height={12} />
      {/* Subject + snippet skeletons */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
        <SkeletonBar width={subjectW} height={12} dark />
        <SkeletonBar width={snippetW} height={10} />
      </div>
      {/* Time */}
      <SkeletonBar width={42} height={10} />
    </div>
  );
}

function SkeletonBar({ width, height, dark = false }) {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 4,
        background: dark
          ? 'hsl(var(--muted-foreground) / 0.22)'
          : 'hsl(var(--muted-foreground) / 0.13)',
        flexShrink: 0,
      }}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ComposeWindow — Gmail-style floating "New Message" panel.
//
// Positioned bottom-right of the canvas by default, sized 580×460. Drives
// its own slide-in entrance off the `entry` prop (0..1). Caller controls
// the typing by passing `subject` and `body` strings — the component
// renders them with a blinking cursor wherever it's still being typed.
//
// Typing model: pass `typedSubjectChars` and `typedBodyChars` as integers
// (chars revealed). Caller drives them off Sprite localTime so the
// timeline owns the pacing.
// ════════════════════════════════════════════════════════════════════════════
export function ComposeWindow({
  width = 580,
  height = 460,
  // Anchor to bottom-right of canvas: x/y are top-left, but defaults match
  // a 1920×1080 stage with 60px margin.
  x = 1920 - 580 - 60,
  y = 1080 - 460 - 60,
  entry = 1,
  exit = 0,
  to = 'support@yourbrand.com',
  subject = '',
  body = '',
  typedSubjectChars = subject.length,
  typedBodyChars = body.length,
  // Cursor state: 'subject' | 'body' | 'send' | 'none'
  cursor = 'body',
  cursorBlink = true,
  // Send button state: 'idle' | 'hover' | 'pressed'
  sendState = 'idle',
}) {
  // Entry slides up from below + fades; exit slides down + fades.
  const entryTy = (1 - entry) * 60;
  const exitTy = exit * 80;
  const opacity = clamp(entry - exit, 0, 1);

  const visibleSubject = subject.slice(0, typedSubjectChars);
  const visibleBody = body.slice(0, typedBodyChars);

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        opacity,
        transform: `translateY(${entryTy + exitTy}px)`,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-xl)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        willChange: 'transform, opacity',
      }}
    >
      {/* Header bar — "New Message" + window controls */}
      <div
        style={{
          height: 40,
          display: 'flex',
          alignItems: 'center',
          padding: '0 14px',
          background: 'hsl(var(--foreground) / 0.92)',
          color: 'hsl(var(--background))',
          fontSize: 13,
          fontWeight: 600,
          letterSpacing: '0.01em',
          flexShrink: 0,
        }}
      >
        <span style={{ flex: 1 }}>New Message</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, opacity: 0.75 }}>
          <IconMin />
          <IconExpand />
          <IconClose />
        </div>
      </div>

      {/* To */}
      <ComposeField label="To" value={to} muted />

      {/* Subject */}
      <ComposeField
        label="Subject"
        value={visibleSubject}
        cursorVisible={cursor === 'subject' && cursorBlink}
      />

      {/* Body */}
      <div
        style={{
          flex: 1,
          padding: '16px 20px',
          fontSize: 15,
          lineHeight: 1.55,
          color: 'hsl(var(--foreground))',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          overflow: 'hidden',
        }}
      >
        {visibleBody}
        {cursor === 'body' && cursorBlink && <Caret />}
      </div>

      {/* Footer — Send button */}
      <div
        style={{
          height: 56,
          display: 'flex',
          alignItems: 'center',
          padding: '0 16px',
          borderTop: '1px solid hsl(var(--border))',
          flexShrink: 0,
        }}
      >
        <SendButton state={sendState} />
      </div>
    </div>
  );
}

function ComposeField({ label, value, muted = false, cursorVisible = false }) {
  return (
    <div
      style={{
        height: 44,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '0 20px',
        borderBottom: '1px solid hsl(var(--border))',
        fontSize: 14,
        color: muted ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))',
        flexShrink: 0,
      }}
    >
      <span style={{ width: 56, fontWeight: 500, color: 'hsl(var(--muted-foreground))' }}>
        {label}
      </span>
      <span style={{ flex: 1, fontWeight: muted ? 500 : 600 }}>
        {value}
        {cursorVisible && <Caret />}
      </span>
    </div>
  );
}

function Caret() {
  return (
    <span
      style={{
        display: 'inline-block',
        width: 2,
        height: '1em',
        marginLeft: 1,
        verticalAlign: '-0.15em',
        background: 'hsl(var(--primary))',
        borderRadius: 1,
      }}
    />
  );
}

function SendButton({ state }) {
  const pressed = state === 'pressed';
  const hover = state === 'hover' || pressed;
  return (
    <div
      style={{
        height: 38,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '0 22px',
        borderRadius: 'var(--radius-pill)',
        background: 'hsl(var(--primary))',
        color: 'hsl(var(--primary-foreground))',
        fontWeight: 600,
        fontSize: 14,
        boxShadow: hover ? 'var(--shadow-primary)' : 'var(--shadow-sm)',
        transform: pressed ? 'scale(0.96)' : 'scale(1)',
        transition: 'transform 80ms ease-out',
      }}
    >
      <span>Send</span>
      <IconSend size={16} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// YourGPTReplyPanel — the AI side. A notification-style panel with the
// YourGPT brand mark in the header, the customer's question quoted at the
// top, and a streaming reply being composed underneath.
//
// Caller drives streaming with `typedReplyChars` (int).
// ════════════════════════════════════════════════════════════════════════════
export function YourGPTReplyPanel({
  width = 640,
  height = 540,
  x = (1920 - 640) / 2,
  y = (1080 - 540) / 2,
  entry = 1,
  exit = 0,
  // Inbound email (the question)
  fromName = 'Maya Patel',
  fromEmail = 'maya.p@gmail.com',
  subject = "Where's my order?",
  // Reply being composed
  reply = '',
  typedReplyChars = reply.length,
  // 'thinking' | 'composing' | 'ready' | 'sent'
  status = 'composing',
  cursorBlink = true,
}) {
  const entryTy = (1 - entry) * 60;
  const entrySc = 0.96 + entry * 0.04;
  const exitTy = exit * -40;
  const exitSc = 1 - exit * 0.04;
  const opacity = clamp(entry - exit, 0, 1);

  const visibleReply = reply.slice(0, typedReplyChars);
  const isComposing = status === 'composing' || status === 'thinking';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width,
        height,
        opacity,
        transform: `translateY(${entryTy + exitTy}px) scale(${entrySc * exitSc})`,
        transformOrigin: 'center',
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-xl), var(--shadow-primary)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        willChange: 'transform, opacity',
      }}
    >
      {/* Header — YourGPT mark + status */}
      <div
        style={{
          height: 60,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '0 22px',
          borderBottom: '1px solid hsl(var(--border))',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: 36, height: 36, borderRadius: 18,
            background: 'hsl(var(--primary))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'var(--shadow-primary)',
            flexShrink: 0,
          }}
        >
          <img
            src={logoUrl}
            alt="YourGPT"
            width={20}
            height={20}
            style={{ display: 'block', filter: 'brightness(0) invert(1)' }}
            draggable={false}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--foreground))' }}>
            YourGPT · Email assistant
          </span>
          <span style={{
            fontSize: 12,
            fontWeight: 500,
            color: isComposing ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <PulseDot active={isComposing} />
            {status === 'thinking' && 'Reading email…'}
            {status === 'composing' && 'Drafting reply…'}
            {status === 'ready' && 'Reply ready'}
            {status === 'sent' && 'Reply sent'}
          </span>
        </div>
      </div>

      {/* Inbound email card — the question */}
      <div
        style={{
          margin: '18px 22px 0',
          padding: '14px 16px',
          background: 'hsl(var(--muted))',
          borderRadius: 'var(--radius-md)',
          border: '1px solid hsl(var(--border))',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <div style={{
            width: 24, height: 24, borderRadius: 12,
            background: 'hsl(var(--foreground) / 0.85)',
            color: 'hsl(var(--background))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 11, fontWeight: 700,
          }}>
            {fromName[0]}
          </div>
          <span style={{ fontSize: 13, fontWeight: 600, color: 'hsl(var(--foreground))' }}>
            {fromName}
          </span>
          <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            {fromEmail}
          </span>
        </div>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--foreground))' }}>
          {subject}
        </div>
      </div>

      {/* Reply being streamed */}
      <div
        style={{
          flex: 1,
          margin: '14px 22px 0',
          padding: '16px 18px',
          background: 'hsl(var(--primary) / 0.06)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid hsl(var(--primary) / 0.18)',
          fontSize: 14.5,
          lineHeight: 1.55,
          color: 'hsl(var(--foreground))',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          overflow: 'hidden',
          minHeight: 0,
        }}
      >
        <div style={{
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: 'hsl(var(--primary))',
          marginBottom: 8,
        }}>
          AI Draft
        </div>
        {visibleReply}
        {isComposing && cursorBlink && <Caret />}
      </div>

      {/* Footer — Send reply */}
      <div
        style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '0 22px',
          borderTop: '1px solid hsl(var(--border))',
          flexShrink: 0,
        }}
      >
        <span style={{ flex: 1, fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
          {isComposing ? 'Writing in your tone…' : 'Reviewed by guardrails'}
        </span>
        <SendButton state={status === 'ready' || status === 'sent' ? 'hover' : 'idle'} />
      </div>
    </div>
  );
}

function PulseDot({ active }) {
  return (
    <span style={{ position: 'relative', display: 'inline-block', width: 8, height: 8 }}>
      <span style={{
        position: 'absolute', inset: 0,
        borderRadius: 4,
        background: active ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
      }} />
      {active && (
        <span style={{
          position: 'absolute', inset: -3,
          borderRadius: 8,
          background: 'hsl(var(--primary) / 0.35)',
          animation: 'pulse-dot 1.4s ease-out infinite',
        }} />
      )}
    </span>
  );
}

// Inject the keyframes once. Cheap + co-located so the panel file is
// self-contained.
if (typeof document !== 'undefined' && !document.getElementById('panels-keyframes')) {
  const style = document.createElement('style');
  style.id = 'panels-keyframes';
  style.textContent = `
    @keyframes pulse-dot {
      0%   { transform: scale(0.6); opacity: 0.7; }
      80%  { transform: scale(1.6); opacity: 0; }
      100% { transform: scale(1.6); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

// ── Helpers exported for scenes ─────────────────────────────────────────
export { ease };
