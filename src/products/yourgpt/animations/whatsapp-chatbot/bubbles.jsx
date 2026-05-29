// WhatsApp message-bubble components — extracted from the brand-piece refs
// in /plans/integrations/whatsapp-chatbot/refs/ (group-chat dark mode,
// message-yourself, voice-messages, pinned-bookmarked). These are *just the
// bubbles* — no phone frame, no chat-window chrome — so any scene can drop
// them onto a canvas with realistic WhatsApp visual language.
//
//   <WaChatRow side="in" sender="Tim O'Connors" senderColor="#0ed4af">
//     <WaTextBubble side="in" timestamp="8:15 AM">
//       Who's up to go again March 5? I'm in.
//     </WaTextBubble>
//   </WaChatRow>
//
//   <WaChatRow side="out">
//     <WaVoiceBubble side="out" duration="0:11" progress={0.35} />
//   </WaChatRow>
//
//   <WaChatRow side="in">
//     <WaImageBubble side="in" src={photoUrl} caption="No está su juguete favorito!" timestamp="17:16" />
//   </WaChatRow>
//
// Theme: WhatsApp uses its own colour system, not the studio's design tokens.
// The components accept a `theme` prop ("light" | "dark", default "light")
// to switch palette. Outgoing bubble = light-green tint (light) / deep teal
// (dark); incoming = white / dark slate.
import React from 'react';

// ── Palette ────────────────────────────────────────────────────────────────
const WA_PALETTE = {
  light: {
    canvas:        '#efeae2', // optional bg for surrounding scene
    incomingBg:    '#ffffff',
    outgoingBg:    '#d9fdd3',
    voiceOutBg:    '#25d366', // brighter green for voice/status
    voiceInBg:     '#ffffff',
    text:          '#111b21',
    meta:          '#667781',
    metaInverse:   'rgba(255,255,255,0.85)',
    sender:        '#0ed4af',
    waveformBase:  '#9bc1b1',
    waveformPlayed:'#0a3d2c',
    waveformOnGreen: '#ffffff',
    waveformPlayedOnGreen: 'rgba(255,255,255,0.55)',
    tickRead:      '#53bdeb',
    tickDelivered: '#8696a0',
    bubbleShadow:  '0 1px 0.5px rgba(11, 20, 26, 0.13)',
  },
  dark: {
    canvas:        '#0b141a',
    incomingBg:    '#1f2c33',
    outgoingBg:    '#005c4b',
    voiceOutBg:    '#005c4b',
    voiceInBg:     '#1f2c33',
    text:          '#e9edef',
    meta:          'rgba(233,237,239,0.6)',
    metaInverse:   'rgba(233,237,239,0.65)',
    sender:        '#06cf9c',
    waveformBase:  '#3b525c',
    waveformPlayed:'#aebac1',
    waveformOnGreen: '#aebac1',
    waveformPlayedOnGreen: 'rgba(255,255,255,0.85)',
    tickRead:      '#53bdeb',
    tickDelivered: '#8696a0',
    bubbleShadow:  '0 1px 0.5px rgba(0, 0, 0, 0.3)',
  },
};

const BUBBLE_RADIUS = {
  // Default: tail is the bottom-INSIDE corner (bottom-left for incoming,
  // bottom-right for outgoing). The other three corners get a larger radius;
  // the tail corner gets a small radius to read as "this side belongs to me".
  in:  { borderRadius: '14px 14px 14px 4px' },
  out: { borderRadius: '14px 14px 4px 14px' },
};

// ── Tick ticks ─────────────────────────────────────────────────────────────
// "single" → grey single check (sent), "double" → grey double (delivered),
// "read" → blue double (read). Only meaningful on outgoing messages.
function WaTicks({ kind = 'read', theme = 'light', size = 16 }) {
  const p = WA_PALETTE[theme];
  if (kind === 'none') return null;
  const color = kind === 'read' ? p.tickRead : p.tickDelivered;
  const single = (
    <path d="M2 9 L6 13 L13 4" stroke={color} strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  const second = (
    <path d="M7 9 L11 13 L18 4" stroke={color} strokeWidth="1.6"
      strokeLinecap="round" strokeLinejoin="round" fill="none" />
  );
  return (
    <svg width={size} height={size * 0.7} viewBox="0 0 18 16" fill="none" aria-hidden="true">
      {single}
      {kind !== 'single' && second}
    </svg>
  );
}

// ── Chat row: handles avatar slot + alignment ──────────────────────────────
// In WhatsApp's official preview language the *incoming* bubble has its
// avatar (in a group chat) sit just outside the bubble's tail corner. In
// 1-1 chats the avatar is omitted and only the tail anchors the side.
export function WaChatRow({
  side = 'in',
  sender,           // group-chat sender name shown above the bubble
  senderColor,      // sender name colour (WhatsApp picks a stable hue per user)
  avatar,           // optional <img|component> (44 px) for group rows
  theme = 'light',
  children,
  style,
}) {
  const p = WA_PALETTE[theme];
  const isOut = side === 'out';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isOut ? 'row-reverse' : 'row',
        alignItems: 'flex-end',
        gap: 6,
        margin: '2px 0',
        ...style,
      }}
    >
      {avatar && (
        <div style={{ width: 28, height: 28, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
          {avatar}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: isOut ? 'flex-end' : 'flex-start', maxWidth: '78%' }}>
        {sender && !isOut && (
          <span
            style={{
              fontSize: 13.5,
              fontWeight: 600,
              color: senderColor || p.sender,
              padding: '2px 12px 0',
              letterSpacing: '-0.005em',
            }}
          >
            {sender}
          </span>
        )}
        {children}
      </div>
    </div>
  );
}

// ── Text bubble ────────────────────────────────────────────────────────────
export function WaTextBubble({
  side = 'in',
  theme = 'light',
  timestamp,
  ticks = side === 'out' ? 'read' : 'none',
  bookmarked = false,
  children,
}) {
  const p = WA_PALETTE[theme];
  const bg = side === 'out' ? p.outgoingBg : p.incomingBg;
  return (
    <div
      style={{
        ...BUBBLE_RADIUS[side],
        background: bg,
        color: p.text,
        padding: '6px 9px 8px 12px',
        boxShadow: p.bubbleShadow,
        fontSize: 14.5,
        lineHeight: 1.4,
        letterSpacing: '-0.005em',
        position: 'relative',
        wordBreak: 'break-word',
      }}
    >
      <span style={{ display: 'inline' }}>{children}</span>
      {/* Inline timestamp + ticks float at bottom-right of last line */}
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
          marginLeft: 8,
          float: 'right',
          marginTop: 2,
          fontSize: 11,
          color: p.meta,
          whiteSpace: 'nowrap',
        }}
      >
        {bookmarked && (
          <svg width={11} height={11} viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d="M3 1 H9 V11 L6 8.5 L3 11 Z" />
          </svg>
        )}
        {timestamp}
        {side === 'out' && <WaTicks kind={ticks} theme={theme} size={15} />}
      </span>
      <div style={{ clear: 'both' }} />
    </div>
  );
}

// ── Voice waveform ─────────────────────────────────────────────────────────
// Generates a deterministic pseudo-random bar pattern from a seed so the
// same voice bubble always renders the same shape. `progress` (0–1) tints
// the played portion.
function WaWaveform({
  bars = 32,
  seed = 1,
  progress = 0,
  baseColor,
  playedColor,
  height = 18,
}) {
  // Lehmer LCG for stable per-bar heights (no deps).
  let s = seed >>> 0;
  const rand = () => {
    s = (s * 48271) % 0x7fffffff;
    return s / 0x7fffffff;
  };
  const heights = Array.from({ length: bars }, () => 0.35 + rand() * 0.65);
  const playedUpTo = Math.floor(progress * bars);
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      height,
      flex: 1,
      minWidth: 0,
    }}>
      {heights.map((h, i) => (
        <span
          key={i}
          style={{
            width: 2,
            height: `${h * 100}%`,
            background: i <= playedUpTo ? playedColor : baseColor,
            borderRadius: 1,
            flexShrink: 0,
          }}
        />
      ))}
    </div>
  );
}

// ── Voice bubble ───────────────────────────────────────────────────────────
// Two visual variants. The bright-green "voice on green" is the iconic
// outgoing-voice-on-status look (matches /refs/wa-voice-messages.mp4 frame
// 22). The "in white" variant is a normal-conversation incoming voice.
export function WaVoiceBubble({
  side = 'out',
  theme = 'light',
  duration = '0:11',
  progress = 0,
  bars = 32,
  seed = 7,
  speakerAvatar,   // optional <img>; rendered as 28-px circle inside bubble
  variant = side === 'out' ? 'green' : 'plain',
}) {
  const p = WA_PALETTE[theme];
  const onGreen = variant === 'green';
  const bg = onGreen ? p.voiceOutBg : (side === 'out' ? p.outgoingBg : p.voiceInBg);
  const textColor = onGreen ? '#ffffff' : p.text;
  const metaColor = onGreen ? p.metaInverse : p.meta;
  const baseColor   = onGreen ? p.waveformPlayedOnGreen : p.waveformBase;
  const playedColor = onGreen ? p.waveformOnGreen        : p.waveformPlayed;
  return (
    <div
      style={{
        ...BUBBLE_RADIUS[side],
        background: bg,
        color: textColor,
        padding: '8px 12px',
        boxShadow: p.bubbleShadow,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        minWidth: 220,
      }}
    >
      {/* Avatar circle with mic indicator on bottom-right */}
      <div style={{ position: 'relative', width: 28, height: 28, flexShrink: 0 }}>
        <div
          style={{
            width: 28, height: 28, borderRadius: '50%', overflow: 'hidden',
            background: 'rgba(0,0,0,0.15)',
          }}
        >
          {speakerAvatar}
        </div>
        <span
          style={{
            position: 'absolute', right: -2, bottom: -2,
            width: 14, height: 14, borderRadius: '50%',
            background: '#34b7f1', // WA mic-indicator blue
            color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: `1.5px solid ${bg}`,
          }}
          aria-hidden="true"
        >
          <svg width={8} height={8} viewBox="0 0 12 12" fill="currentColor">
            <path d="M6 1 a2 2 0 0 0-2 2 v3 a2 2 0 0 0 4 0 V3 a2 2 0 0 0-2-2z M3 6 a3 3 0 0 0 6 0 M6 9 v2" stroke="currentColor" strokeWidth="0.9" fill="none" strokeLinecap="round" />
          </svg>
        </span>
      </div>
      {/* Waveform fills the remaining space */}
      <WaWaveform
        bars={bars}
        seed={seed}
        progress={progress}
        baseColor={baseColor}
        playedColor={playedColor}
      />
      {/* Duration */}
      <span style={{ fontSize: 12, fontWeight: 500, color: metaColor, fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
        {duration}
      </span>
    </div>
  );
}

// ── Transcription hint ─────────────────────────────────────────────────────
// A subtle "transcribed by AI" label that sits directly below a voice
// bubble, visually attaching the spoken message to the bot's text reply
// that follows. Right-aligned by default (sits under an outgoing voice
// message); pass `side="in"` to mirror under an incoming voice message.
//
//   <WaChatRow side="out"><WaVoiceBubble side="out" .../></WaChatRow>
//   <WaTranscriptionHint side="out" theme="light">
//     "Do you have the leather jacket in size M?"
//   </WaTranscriptionHint>
//   <WaChatRow side="in"><WaTextBubble side="in" ...>Got it…</WaTextBubble></WaChatRow>
export function WaTranscriptionHint({ side = 'out', theme = 'light', children }) {
  const p = WA_PALETTE[theme];
  const isOut = side === 'out';
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: isOut ? 'flex-end' : 'flex-start',
        padding: '0 8px',
        marginTop: 2,
        marginBottom: 6,
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          maxWidth: '78%',
          fontSize: 12,
          fontStyle: 'italic',
          color: p.meta,
          letterSpacing: '-0.005em',
          lineHeight: 1.35,
        }}
      >
        {/* Tiny sparkle glyph — signals "AI did this" */}
        <svg width="11" height="11" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true" style={{ flexShrink: 0, opacity: 0.85 }}>
          <path d="M6 0.5 L6.9 4.1 L10.5 5 L6.9 5.9 L6 9.5 L5.1 5.9 L1.5 5 L5.1 4.1 Z" />
        </svg>
        <span style={{ wordBreak: 'break-word' }}>
          Transcribed: {children}
        </span>
      </span>
    </div>
  );
}

// ── Image bubble ───────────────────────────────────────────────────────────
// An image attachment in chat. Image fills top of bubble; optional caption
// below; timestamp + ticks float at bottom-right (overlaying the image when
// no caption is present, sitting under the caption otherwise).
export function WaImageBubble({
  side = 'in',
  theme = 'light',
  src,
  alt = '',
  caption,
  timestamp,
  ticks = side === 'out' ? 'read' : 'none',
  width = 240,
}) {
  const p = WA_PALETTE[theme];
  const bg = side === 'out' ? p.outgoingBg : p.incomingBg;
  const meta = caption ? p.meta : p.metaInverse;
  return (
    <div
      style={{
        ...BUBBLE_RADIUS[side],
        background: bg,
        color: p.text,
        padding: 4,
        boxShadow: p.bubbleShadow,
        width,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
      }}
    >
      <div style={{ position: 'relative', borderRadius: 11, overflow: 'hidden' }}>
        <img
          src={src}
          alt={alt}
          width={width - 8}
          style={{ display: 'block', width: '100%', height: 'auto', objectFit: 'cover' }}
          draggable={false}
        />
        {!caption && timestamp && (
          <span
            style={{
              position: 'absolute',
              right: 8,
              bottom: 6,
              padding: '2px 6px',
              borderRadius: 4,
              background: 'rgba(0,0,0,0.45)',
              color: meta,
              fontSize: 11,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
            }}
          >
            {timestamp}
            {side === 'out' && <WaTicks kind={ticks} theme="dark" size={14} />}
          </span>
        )}
      </div>
      {caption && (
        <div style={{ padding: '2px 8px 6px', position: 'relative' }}>
          <span style={{ fontSize: 14, lineHeight: 1.4, color: p.text }}>
            {caption}
          </span>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              marginLeft: 8,
              float: 'right',
              marginTop: 2,
              fontSize: 11,
              color: p.meta,
              whiteSpace: 'nowrap',
            }}
          >
            {timestamp}
            {side === 'out' && <WaTicks kind={ticks} theme={theme} size={15} />}
          </span>
          <div style={{ clear: 'both' }} />
        </div>
      )}
    </div>
  );
}

// ── Header (top chrome) ────────────────────────────────────────────────────
// The chat-screen header. Renders the contact/group avatar + name +
// subtitle (e.g. "online" or "last seen today at 14:22") and the standard
// trailing icon trio (video call, voice call, menu).
//
//   <WaHeader theme="light" name="Olivia Skincare" subtitle="online"
//             avatar={<img src="..." />} />
//
// `variant="green"` switches to the older WhatsApp green-bar look (matches
// /refs/wa-message-yourself.mp4 frame 7 — solid green bar with white text).
// Default ("default") is the modern look: white bg in light, dark slate in
// dark. Use whichever matches the era your scene is paying tribute to.
const WA_HEADER_HEIGHT = 56;

export function WaHeader({
  theme = 'light',
  variant = 'default',
  name = 'Contact',
  subtitle,
  avatar,
  showBack = true,
  showCallIcons = true,
  width = '100%',
}) {
  const p = WA_PALETTE[theme];
  const onGreen = variant === 'green';
  // Default variant pulls from the studio's design tokens so it follows the
  // sidebar light/dark toggle automatically and blends with the surrounding
  // canvas — no greyish panel breaking the surface continuity. Only the
  // legacy "green" variant keeps its iconic hardcoded WhatsApp brand bar.
  const bg = onGreen ? '#075e54' : 'hsl(var(--background))';
  const fg = onGreen ? '#e9edef' : 'hsl(var(--foreground))';
  const subFg = onGreen ? 'rgba(255,255,255,0.65)' : 'hsl(var(--muted-foreground))';

  const IconBtn = ({ children }) => (
    <span
      style={{
        width: 24, height: 24,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        color: fg,
      }}
      aria-hidden="true"
    >
      {children}
    </span>
  );

  return (
    <div
      style={{
        width,
        height: WA_HEADER_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '0 16px',
        background: bg,
        color: fg,
        boxShadow: theme === 'dark' || onGreen
          ? '0 1px 0 rgba(0,0,0,0.25)'
          : '0 1px 0 rgba(11,20,26,0.05)',
      }}
    >
      {showBack && (
        <IconBtn>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
        </IconBtn>
      )}
      <div
        style={{
          width: 36, height: 36,
          borderRadius: '50%',
          overflow: 'hidden',
          background: 'rgba(0,0,0,0.18)',
          flexShrink: 0,
        }}
      >
        {avatar}
      </div>
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <span style={{ fontSize: 15.5, fontWeight: 600, color: fg, letterSpacing: '-0.005em', lineHeight: 1.2 }}>
          {name}
        </span>
        {subtitle && (
          <span style={{ fontSize: 12.5, color: subFg, lineHeight: 1.2, marginTop: 1 }}>
            {subtitle}
          </span>
        )}
      </div>
      {showCallIcons && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <IconBtn>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17 10.5V7c0-.6-.4-1-1-1H4c-.6 0-1 .4-1 1v10c0 .6.4 1 1 1h12c.6 0 1-.4 1-1v-3.5l4 4v-11l-4 4z" />
            </svg>
          </IconBtn>
          <IconBtn>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1 1 0 0 0-1.02.24l-2.2 2.2a15.07 15.07 0 0 1-6.59-6.59l2.2-2.21a1 1 0 0 0 .25-1.01A11.4 11.4 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1c0 9.39 7.61 17 17 17a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z" />
            </svg>
          </IconBtn>
          <IconBtn>
            <svg width="5" height="20" viewBox="0 0 5 20" fill="currentColor">
              <circle cx="2.5" cy="3" r="2" />
              <circle cx="2.5" cy="10" r="2" />
              <circle cx="2.5" cy="17" r="2" />
            </svg>
          </IconBtn>
        </div>
      )}
    </div>
  );
}

// ── Action bar (bottom composer) ──────────────────────────────────────────
// The bottom chrome — emoji button + text input pill (with placeholder or a
// typed value, optional caret), attachment paperclip + camera icons inside
// the input, and a trailing mic / send button. The trailing button morphs:
//   value === ''  → mic   (background = WA green disc)
//   value !== ''  → send  (paper-plane on the same green disc)
//
//   <WaActionBar theme="dark" placeholder="Message" />
//   <WaActionBar theme="light" value="Hi there" caret />
const WA_ACTIONBAR_HEIGHT = 60;

export function WaActionBar({
  theme = 'light',
  placeholder = 'Message',
  value = '',
  caret = false,
  showAttachments = true,
  width = '100%',
}) {
  // Bar + input pill follow the studio's design tokens so the WhatsApp
  // chrome blends with the canvas. The bar uses --background (matches the
  // studio canvas), the input pill uses --muted so it still reads as a
  // distinct surface inside the bar. Only the trailing mic/send disc keeps
  // the WA-green brand colour (#25d366).
  const barBg   = 'hsl(var(--background))';
  const inputBg = 'hsl(var(--muted))';
  const inputFg = 'hsl(var(--foreground))';
  const ghostFg = 'hsl(var(--muted-foreground))';
  const isSendMode = value.length > 0;

  const InsideIcon = ({ children, rotate = 0 }) => (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 24, height: 24,
        color: ghostFg,
        flexShrink: 0,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
      }}
      aria-hidden="true"
    >
      {children}
    </span>
  );

  return (
    <div
      style={{
        width,
        height: WA_ACTIONBAR_HEIGHT,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '8px 12px',
        background: barBg,
      }}
    >
      {/* Input pill — emoji button + text + paperclip + camera */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          height: 44,
          padding: '0 10px',
          borderRadius: 22,
          background: inputBg,
          border: '1px solid hsl(var(--border))',
        }}
      >
        {/* Emoji button (smiley) */}
        <InsideIcon>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="9" />
            <circle cx="9" cy="10" r="0.8" fill="currentColor" />
            <circle cx="15" cy="10" r="0.8" fill="currentColor" />
            <path d="M8.5 14.5c1.2 1.3 2.3 1.8 3.5 1.8s2.3-.5 3.5-1.8" strokeLinecap="round" />
          </svg>
        </InsideIcon>

        {/* Text or placeholder */}
        <span
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 15.5,
            color: isSendMode ? inputFg : ghostFg,
            letterSpacing: '-0.005em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          {isSendMode ? value : placeholder}
          {caret && (
            <span
              style={{
                display: 'inline-block',
                width: 1.5,
                height: 18,
                background: '#25d366',
                marginLeft: 1,
                verticalAlign: 'text-bottom',
              }}
            />
          )}
        </span>

        {showAttachments && (
          <>
            {/* Paperclip — rotated 45° to match WA's icon */}
            <InsideIcon rotate={-45}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
            </InsideIcon>
            {/* Camera */}
            <InsideIcon>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
            </InsideIcon>
          </>
        )}
      </div>

      {/* Trailing mic/send disc */}
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: '#25d366',
          color: '#ffffff',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 1px 1.5px rgba(11,20,26,0.18)',
        }}
        aria-label={isSendMode ? 'Send' : 'Record voice'}
      >
        {isSendMode ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
            <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="3" width="6" height="11" rx="3" fill="currentColor" stroke="none" />
            <path d="M5 11a7 7 0 0 0 14 0" />
            <path d="M12 18v3" />
          </svg>
        )}
      </div>
    </div>
  );
}

// ── Chat surface ───────────────────────────────────────────────────────────
// A complete chat-screen surface (header + scrollable messages area + action
// bar) without a phone frame. Drops onto any canvas with realistic WhatsApp
// chrome. Children render inside the message area.
//
//   <WaChatSurface theme="light" name="Olivia" subtitle="online" width={380} height={720}>
//     <WaChatRow side="in"><WaTextBubble side="in">…</WaTextBubble></WaChatRow>
//     <WaChatRow side="out"><WaTextBubble side="out">…</WaTextBubble></WaChatRow>
//   </WaChatSurface>
export function WaChatSurface({
  theme = 'light',
  name = 'Contact',
  subtitle,
  avatar,
  variant = 'default',         // header variant
  composerPlaceholder = 'Message',
  composerValue = '',
  composerCaret = false,
  width = 380,
  height,
  children,
  // The canvas-pattern look is iconic but can be heavy in a scene; keep it
  // simple by default (solid wallpaper colour). Override with `pattern` to
  // turn it on.
  pattern = false,
}) {
  const p = WA_PALETTE[theme];
  const wallpaper = theme === 'dark' ? '#0b141a' : '#efeae2';
  const patternBg = pattern
    ? `radial-gradient(circle at 1px 1px, ${theme === 'dark' ? 'rgba(255,255,255,0.025)' : 'rgba(11,20,26,0.05)'} 1px, transparent 1.5px)`
    : 'none';

  return (
    <div
      style={{
        width,
        height,
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 18,
        overflow: 'hidden',
        // Soft elevation — subtle enough to lift the surface off the canvas
        // without reading as a heavy floating card.
        boxShadow: theme === 'dark'
          ? '0 1px 2px rgba(0,0,0,0.10), 0 12px 28px rgba(0,0,0,0.18)'
          : '0 1px 2px rgba(11,20,26,0.03), 0 10px 28px rgba(11,20,26,0.05)',
        background: wallpaper,
      }}
    >
      <WaHeader theme={theme} variant={variant} name={name} subtitle={subtitle} avatar={avatar} />
      <div
        style={{
          flex: 1,
          minHeight: 0,
          padding: '14px 10px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          gap: 0,
          background: patternBg,
          backgroundColor: wallpaper,
          backgroundSize: '24px 24px',
        }}
      >
        {children}
      </div>
      <WaActionBar
        theme={theme}
        placeholder={composerPlaceholder}
        value={composerValue}
        caret={composerCaret}
      />
    </div>
  );
}

// ── Card + Carousel (rich product / catalogue cards) ──────────────────────
// WhatsApp Business interactive message — a horizontal carousel of cards
// where each card has a header image, body copy, and one or more action
// buttons stacked at the bottom. Drop the carousel into a chat row to
// follow up a regular bot message ("Hey there! Summer is here, we've got
// the freshest lemons…") with a swipeable product set.
//
//   <WaChatRow side="in" theme={theme}>
//     <WaCardCarousel theme={theme} cards={[
//       { image: 'https://…', body: 'Rare lemons for those unique cocktails over the rocks on the weekends.',
//         actions: [
//           { kind: 'link',  label: 'Buy now' },
//           { kind: 'reply', label: 'Send more like this' },
//         ] },
//       …
//     ]} />
//   </WaChatRow>
//
// Cards default to 220 px wide; pass `cardWidth` to size them. The carousel
// scrolls horizontally if the cards overflow the chat row.
const WA_CARD_LINK = '#027eb5';   // WhatsApp action-button blue (light)
const WA_CARD_LINK_DARK = '#53bdeb';

function CardActionIcon({ kind, color, size = 14 }) {
  if (kind === 'reply') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
        stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 17l-5-5 5-5" />
        <path d="M4 12h11a5 5 0 0 1 0 10h-1" />
      </svg>
    );
  }
  if (kind === 'phone') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M20 15.5c-1.25 0-2.45-.2-3.57-.57a1 1 0 0 0-1.02.24l-2.2 2.2a15.07 15.07 0 0 1-6.59-6.59l2.2-2.21a1 1 0 0 0 .25-1.01A11.4 11.4 0 0 1 8.5 4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1c0 9.39 7.61 17 17 17a1 1 0 0 0 1-1v-3.5a1 1 0 0 0-1-1z" />
      </svg>
    );
  }
  // default: external link / "buy now"
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  );
}

export function WaCard({
  image,         // string URL or React element (rendered into header slot)
  imageAlt = '',
  body,
  actions = [],  // [{ kind: 'link' | 'reply' | 'phone', label }]
  theme = 'light',
  width = 220,
}) {
  const isDark = theme === 'dark';
  const cardBg = isDark ? '#1f2c33' : '#ffffff';
  const cardText = isDark ? '#e9edef' : '#111b21';
  const divider = isDark ? 'rgba(233,237,239,0.10)' : '#e9edef';
  const linkColor = isDark ? WA_CARD_LINK_DARK : WA_CARD_LINK;
  const headerBg = isDark ? '#0b141a' : '#e9edef';

  return (
    <div
      style={{
        flexShrink: 0,
        width,
        background: cardBg,
        color: cardText,
        borderRadius: 8,
        overflow: 'hidden',
        boxShadow: isDark
          ? '0 1px 0.5px rgba(0,0,0,0.4)'
          : '0 1px 0.5px rgba(11,20,26,0.13)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header — image (3:4 aspect, top of card). Accepts URL or element
          so callers can drop in a real <img> or a placeholder. */}
      <div
        style={{
          width: '100%',
          aspectRatio: '4 / 3',
          background: headerBg,
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {typeof image === 'string' ? (
          <img
            src={image}
            alt={imageAlt}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            draggable={false}
          />
        ) : (image ?? null)}
      </div>

      {/* Body — main copy under the header */}
      {body && (
        <div
          style={{
            padding: '10px 12px 12px',
            fontSize: 13.5,
            lineHeight: 1.4,
            letterSpacing: '-0.005em',
            color: cardText,
          }}
        >
          {body}
        </div>
      )}

      {/* Buttons — stacked, each with a top divider. WA action-button blue
          for the label + leading icon. */}
      {actions.map((a, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '11px 10px',
            borderTop: `1px solid ${divider}`,
            color: linkColor,
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: '-0.005em',
          }}
        >
          <CardActionIcon kind={a.kind} color={linkColor} />
          <span>{a.label}</span>
        </div>
      ))}
    </div>
  );
}

export function WaCardCarousel({
  cards = [],
  theme = 'light',
  cardWidth = 220,
  gap = 6,
  // Total carousel width — defaults to fitting all cards inline. Pass a
  // smaller value to make it look "swipable" (cards overflow horizontally).
  width,
  peek = false,
}) {
  // When `peek` is true, cap the visible width at ~2.4 cards so the third
  // card peeks in from the right (mirrors the lemon reference).
  const computedWidth = width ?? (peek
    ? Math.round(cardWidth * 2.35 + gap * 2)
    : undefined);
  return (
    <div
      style={{
        width: computedWidth,
        maxWidth: '100%',
        overflowX: peek ? 'hidden' : 'visible',
        display: 'flex',
        gap,
        paddingBottom: 4,
      }}
    >
      {cards.map((c, i) => (
        <WaCard key={i} {...c} theme={theme} width={cardWidth} />
      ))}
    </div>
  );
}
