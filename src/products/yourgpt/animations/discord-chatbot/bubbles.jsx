// Discord message-row components — Discord's signature dark surface, round
// avatars, colored usernames, plain-text body. Slash commands render in a
// boxed inline pill. Drop these into any scene without bringing the full
// sidebar/server-list chrome.
//
//   <DcChannel name="general" memberCount={238}>
//     <DcMessage author="maya" authorColor="#F47B67" time="12:04" avatarColor="#E07B47">
//       <DcSlash command="/ask">How do I integrate the SDK?</DcSlash>
//     </DcMessage>
//     <DcMessage author="YourGPT" authorColor="#5865F2" time="12:04" botBadge avatar={<BotAvatar/>}>
//       Run <DcCode>npm i @yourgpt/sdk</DcCode>, then call <DcCode>init({'{ key }'})</DcCode>.
//     </DcMessage>
//   </DcChannel>
import React from 'react';

const DC = {
  surface:      '#313338',
  surfaceRaise: '#2B2D31',
  border:       'rgba(255,255,255,0.04)',
  text:         '#DBDEE1',
  username:     '#F2F3F5',
  meta:         '#949BA4',
  hashChar:     '#80848E',
  brand:        '#5865F2',
  codeBg:       '#2B2D31',
  codeBorder:   'rgba(0,0,0,0.30)',
  botBadge:     '#5865F2',
};

// ── Channel container — Discord's header has a # + channel name ────────────
export function DcChannel({ name = 'general', memberCount, children, width = 660 }) {
  return (
    <div
      style={{
        width,
        background: DC.surface,
        borderRadius: 14,
        overflow: 'hidden',
        boxShadow: '0 28px 70px -28px rgba(0,0,0,0.45)',
        fontFamily:
          '"gg sans", "Noto Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
        color: DC.text,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '12px 18px',
          borderBottom: `1px solid ${DC.border}`,
          background: DC.surfaceRaise,
        }}
      >
        <span style={{ color: DC.hashChar, fontSize: 18, fontWeight: 700 }}>#</span>
        <span style={{ fontSize: 15, fontWeight: 700, color: DC.username }}>
          {name}
        </span>
        {memberCount != null && (
          <span style={{ marginLeft: 'auto', fontSize: 12, color: DC.meta }}>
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
export function DcMessage({
  author = 'user',
  authorColor = DC.username,
  time = '',
  avatar,
  avatarColor = DC.brand,
  avatarInitials,
  botBadge = false,
  threaded = false,
  children,
}) {
  return (
    <div
      style={{
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
        marginLeft: threaded ? 24 : 0,
        paddingLeft: threaded ? 18 : 0,
        borderLeft: threaded ? `2px solid ${DC.brand}` : 'none',
      }}
    >
      <div style={{ width: 40, height: 40, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: authorColor }}>
            {author}
          </span>
          {botBadge && (
            <span
              style={{
                background: DC.botBadge,
                color: '#FFFFFF',
                padding: '1px 6px',
                borderRadius: 4,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              BOT
            </span>
          )}
          {time && (
            <span style={{ fontSize: 12, color: DC.meta }}>{time}</span>
          )}
        </div>
        <div style={{ fontSize: 15, lineHeight: 1.46, color: DC.text }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// ── Slash-command pill — boxed inline command for /ask, /help, etc. ────────
export function DcSlash({ command = '/ask', children }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: DC.surfaceRaise,
        color: '#E1E3E6',
        padding: '6px 12px',
        borderRadius: 8,
        fontSize: 14,
        fontFamily: 'ui-monospace, SFMono-Regular, monospace',
        border: `1px solid ${DC.brand}66`,
      }}
    >
      <span style={{ color: DC.brand, fontWeight: 700 }}>{command}</span>
      {children}
    </span>
  );
}

// ── Inline code ────────────────────────────────────────────────────────────
export function DcCode({ children }) {
  return (
    <code
      style={{
        background: DC.codeBg,
        border: `1px solid ${DC.codeBorder}`,
        padding: '1px 6px',
        borderRadius: 4,
        fontSize: 13,
        fontFamily:
          'ui-monospace, SFMono-Regular, "SF Mono", Consolas, monospace',
        color: '#E1E3E6',
      }}
    >
      {children}
    </code>
  );
}
