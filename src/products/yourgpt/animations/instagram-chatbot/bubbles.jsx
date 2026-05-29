// Instagram message-bubble components — Direct-Messages visual language.
// Outgoing bubble carries Instagram's signature radial gradient (warm
// magenta → orange); incoming is the platform's neutral gray pill. No phone
// frame, no chat-window chrome — drop these into any scene.
//
//   <IgChatRow side="in"><IgTextBubble side="in">…</IgTextBubble></IgChatRow>
//   <IgChatRow side="out"><IgTextBubble side="out">…</IgTextBubble></IgChatRow>
//
// Theme: Instagram has a single canonical palette — light mode here. The
// gradient and gray are platform-locked, so we don't take theme tokens.
import React from 'react';

// ── Palette ────────────────────────────────────────────────────────────────
const IG = {
  outgoingGradient:
    'linear-gradient(135deg,#7C3AED 0%,#E11D74 45%,#F97316 100%)',
  incomingBg: '#EFEFEF',
  textOut:    '#FFFFFF',
  textIn:     '#0F0F0F',
  meta:       '#737373',
  divider:    '#E5E5E5',
};

const BUBBLE_RADIUS = {
  in:  { borderRadius: '20px 20px 20px 6px' },
  out: { borderRadius: '20px 20px 6px 20px' },
};

// ── Chat row: handles avatar slot + alignment ──────────────────────────────
export function IgChatRow({ side = 'in', avatar = null, children }) {
  const isOut = side === 'out';
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: isOut ? 'flex-end' : 'flex-start',
        gap: 8,
        width: '100%',
      }}
    >
      {!isOut && (
        <div style={{ width: 28, height: 28, flexShrink: 0 }}>
          {avatar}
        </div>
      )}
      {children}
    </div>
  );
}

// ── Text bubble ────────────────────────────────────────────────────────────
export function IgTextBubble({ side = 'in', children }) {
  const isOut = side === 'out';
  return (
    <div
      style={{
        ...BUBBLE_RADIUS[side],
        background: isOut ? IG.outgoingGradient : IG.incomingBg,
        color: isOut ? IG.textOut : IG.textIn,
        padding: '11px 16px',
        maxWidth: 360,
        fontSize: 16,
        lineHeight: 1.35,
        letterSpacing: '-0.005em',
        wordBreak: 'break-word',
      }}
    >
      {children}
    </div>
  );
}

// ── Heart / like reaction floating below a bubble ──────────────────────────
export function IgHeart({ side = 'in' }) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 22, height: 22,
        borderRadius: 999,
        background: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(0,0,0,0.18)',
        marginTop: -10,
        marginLeft: side === 'in' ? 12 : 'auto',
        marginRight: side === 'out' ? 12 : 0,
      }}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="#ED4956">
        <path d="M12 21s-7-4.35-9.5-8.5C.5 8.5 3 4 7 4c2 0 3.5 1 5 2.5C13.5 5 15 4 17 4c4 0 6.5 4.5 4.5 8.5C19 16.65 12 21 12 21z" />
      </svg>
    </div>
  );
}

// ── Meta line: timestamp / "Seen" indicator below thread ───────────────────
export function IgMeta({ children, align = 'right' }) {
  return (
    <div
      style={{
        fontSize: 11,
        color: IG.meta,
        fontWeight: 500,
        letterSpacing: '0.005em',
        textAlign: align,
        width: '100%',
        padding: '2px 4px',
      }}
    >
      {children}
    </div>
  );
}
