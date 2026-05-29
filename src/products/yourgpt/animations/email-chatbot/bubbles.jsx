// Email bubble components — typical email-thread UI. An EmThread holds
// stacked EmMessage cards; each card has a sender chip + subject + body and
// a divider above. The AI-reply variant carries a faint surface tint and an
// "AI Reply" eyebrow so the auto-response reads distinctly from the inbound.
//
//   <EmThread>
//     <EmMessage from="Sarah Reyes" address="sarah@studio.app" time="9:42 AM"
//                avatarColor="hsl(340 60% 60%)" subject="Re: Order #4521 — charged twice?">
//       Hey — I think I got billed twice for the same order yesterday. Could
//       you check and refund the duplicate?
//     </EmMessage>
//     <EmMessage variant="ai" from="YourGPT" eyebrow="AI Reply" avatar={<Bot/>}
//                actions={[{label:'Send', primary:true}, {label:'Edit'}]}>
//       Hi Sarah — refunded $39 to your card …
//     </EmMessage>
//   </EmThread>
import React from 'react';

// We bind to the studio's design tokens so the email card sits cleanly in
// either light or dark canvases.
const TOKEN = {
  cardBg:    'hsl(var(--card))',
  border:    'hsl(var(--border))',
  text:      'hsl(var(--foreground))',
  meta:      'hsl(var(--muted-foreground))',
  primary:   'hsl(var(--primary))',
  primaryFg: 'hsl(var(--primary-foreground))',
  aiTint:    'hsl(var(--muted) / 0.35)',
};

export function EmThread({ width = 720, children }) {
  return (
    <div
      style={{
        width,
        background: TOKEN.cardBg,
        border: `1px solid ${TOKEN.border}`,
        borderRadius: 22,
        overflow: 'hidden',
        boxShadow:
          '0 30px 80px -30px hsl(0 0% 0% / 0.30), 0 4px 14px -6px hsl(0 0% 0% / 0.08)',
      }}
    >
      {React.Children.map(children, (child, i) => (
        <React.Fragment key={i}>
          {i > 0 && <div style={{ borderTop: `1px solid ${TOKEN.border}` }} />}
          {child}
        </React.Fragment>
      ))}
    </div>
  );
}

export function EmMessage({
  variant = 'inbound',          // 'inbound' | 'ai'
  from = '',
  address = '',
  time = '',
  subject = '',
  eyebrow,                       // e.g. "AI Reply"
  avatar,
  avatarColor = 'hsl(220 12% 70%)',
  avatarInitials,
  actions,                       // [{ label, primary?, onClick? }]
  children,
}) {
  const isAi = variant === 'ai';
  return (
    <div
      style={{
        padding: '18px 22px',
        background: isAi ? TOKEN.aiTint : 'transparent',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 999, overflow: 'hidden', flexShrink: 0 }}>
          {avatar ?? (
            <div
              style={{
                width: '100%', height: '100%',
                background: avatarColor,
                color: '#FFFFFF',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 13, fontWeight: 700,
              }}
            >
              {avatarInitials ?? from.split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase()}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <span style={{ fontSize: 14, fontWeight: 700, color: TOKEN.text }}>
            {from}
          </span>
          <span style={{ fontSize: 12, color: TOKEN.meta }}>
            {address}{address && time ? ' · ' : ''}{time}
          </span>
        </div>
        {eyebrow && (
          <span
            style={{
              marginLeft: 'auto',
              fontSize: 11, fontWeight: 700,
              letterSpacing: '0.06em', textTransform: 'uppercase',
              color: TOKEN.meta,
            }}
          >
            {eyebrow}
          </span>
        )}
      </div>
      {subject && (
        <div
          style={{
            fontSize: 18,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            marginBottom: 6,
            color: TOKEN.text,
          }}
        >
          {subject}
        </div>
      )}
      <div style={{ fontSize: 15, lineHeight: 1.5, color: isAi ? TOKEN.text : TOKEN.meta }}>
        {children}
      </div>
      {actions && actions.length > 0 && (
        <div style={{ marginTop: 14, display: 'flex', gap: 8 }}>
          {actions.map((a, i) => (
            <span
              key={i}
              onClick={a.onClick}
              style={{
                background: a.primary ? TOKEN.primary : 'transparent',
                color: a.primary ? TOKEN.primaryFg : TOKEN.meta,
                border: a.primary ? 'none' : `1px solid ${TOKEN.border}`,
                padding: '8px 16px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                cursor: a.onClick ? 'pointer' : 'default',
              }}
            >
              {a.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
