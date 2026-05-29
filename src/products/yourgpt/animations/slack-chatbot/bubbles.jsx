// Slack message-row components — flat layout, no bubbles. Slack puts the
// avatar on the left, "username · time" header above the body, and the
// message body below. Hover-stripe is left out for static stage use.
//
//   <SlChannel name="support" memberCount={42}>
//     <SlMessage author="Maya" time="12:04" avatarColor="#E07B47">
//       How do I integrate the SDK?
//     </SlMessage>
//     <SlMessage author="YourGPT" botBadge time="12:04" avatar={<BotAvatar/>}>
//       Run npm i @yourgpt/sdk, then call init({ key }).
//     </SlMessage>
//   </SlChannel>
//
// Theme: Slack's surface palette — white card, subtle borders. We don't take
// theme tokens because the rest of the studio's palette is too cold for
// Slack's warm neutrals.
import React from 'react';

const SL = {
  surface:    '#FFFFFF',
  border:     '#E0DFDF',
  channelBar: '#F8F8F8',
  text:       '#1D1C1D',
  meta:       '#616061',
  username:   '#1D1C1D',
  hashChar:   '#616061',
  botAccent:  '#611F69',     // Slack aubergine — for the BOT badge fill
  codeBg:     '#F8F8F8',
  codeBorder: '#DDDDDD',
};

// ── Channel container — header bar + members + slot for messages ───────────
export function SlChannel({ name = 'general', memberCount, children, width = 660 }) {
  return (
    <div
      style={{
        width,
        background: SL.surface,
        border: `1px solid ${SL.border}`,
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: '0 18px 40px -16px rgba(0,0,0,0.14)',
        fontFamily:
          '"Lato", "Helvetica Neue", Helvetica, Arial, sans-serif',
        color: SL.text,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '12px 18px',
          borderBottom: `1px solid ${SL.border}`,
          background: SL.channelBar,
        }}
      >
        <span style={{ color: SL.hashChar, fontSize: 16, fontWeight: 700 }}>#</span>
        <span style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.005em' }}>
          {name}
        </span>
        {memberCount != null && (
          <span style={{ marginLeft: 'auto', fontSize: 12, color: SL.meta }}>
            {memberCount} members
          </span>
        )}
      </div>
      <div style={{ padding: '14px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {children}
      </div>
    </div>
  );
}

// ── A single message row ───────────────────────────────────────────────────
export function SlMessage({
  author = 'user',
  time = '',
  avatar,
  avatarColor = '#4A154B',
  avatarInitials,
  botBadge = false,
  children,
}) {
  return (
    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
      <div style={{ width: 36, height: 36, borderRadius: 8, overflow: 'hidden', flexShrink: 0 }}>
        {avatar ?? (
          <div
            style={{
              width: '100%', height: '100%',
              background: avatarColor,
              color: '#FFFFFF',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14, fontWeight: 700, letterSpacing: '0.02em',
            }}
          >
            {avatarInitials ?? author.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: SL.username }}>
            {author}
          </span>
          {botBadge && (
            <span
              style={{
                background: SL.botAccent,
                color: '#FFFFFF',
                padding: '1px 6px',
                borderRadius: 3,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              APP
            </span>
          )}
          {time && (
            <span style={{ fontSize: 11, color: SL.meta }}>{time}</span>
          )}
        </div>
        <div style={{ fontSize: 15, lineHeight: 1.46, color: SL.text }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Inline code chip — used inside message bodies ──────────────────────────
export function SlCode({ children }) {
  return (
    <code
      style={{
        background: SL.codeBg,
        border: `1px solid ${SL.codeBorder}`,
        padding: '1px 6px',
        borderRadius: 4,
        fontSize: 13,
        fontFamily:
          'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',
        color: '#A21E20',
      }}
    >
      {children}
    </code>
  );
}
