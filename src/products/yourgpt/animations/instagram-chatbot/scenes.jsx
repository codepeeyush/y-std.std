// Instagram Chatbot — low-fidelity scene scaffold.
// Each shot renders a centered placeholder card (badge + title + description)
// so the timeline structure is scrubbable before any visual is built. Once
// the storyboard is approved, replace each component body with its real
// composition; the Stage/Sprite wiring in Animation.jsx stays the same.
//
// Theme rules: bare `.theme` no longer overrides tokens. Use
// `hsl(var(--background))` etc. and DO NOT pin a light data-theme on any
// wrapper — let tokens flow from the active theme.
import React from 'react';

// ════════════════════════════════════════════════════════════════════════════
// Placeholder atom — the only visual primitive used in this scaffold.
// Centered card with three layers:
//   • BADGE       — uppercase shot identifier (e.g. "SHOT B · CONNECT")
//   • TITLE       — the line the viewer is meant to read on screen
//   • DESCRIPTION — what the final shot will actually show
// Tokens drive every color so light/dark switches transparently.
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
// Intro — 0 → 5
// Hook beat: an Instagram DM notification slides in, customer asks a
// product question, bot replies with a green checkmark. Sets the problem
// (DMs are flooding in) and the answer (we reply automatically) in one shot.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Intro() {
  return (
    <ShotPlaceholder
      badge="INTRO · 0–5s"
      title={'“Customers are DMing you right now.”'}
      description={'Instagram DM notification: “Hi, is this product available?” → bot reply ✅'}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot A — Lockup — 5 → 9
// Brand bumper: YourGPT logo crossed with the Instagram gradient icon.
// Establishes the integration's identity before any product UI lands.
// ════════════════════════════════════════════════════════════════════════════
export function ShotA_Lockup() {
  return (
    <ShotPlaceholder
      badge="SHOT A · LOCKUP · 5–9s"
      title="YourGPT × Instagram"
      description="Brand bumper — YourGPT logo + Instagram gradient icon"
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot B — Connect — 9 → 16
// Onboarding payoff: dashboard → Instagram integration card → Connect
// button → OAuth popup → green checkmark. The "it really is one click" beat.
// ════════════════════════════════════════════════════════════════════════════
export function ShotB_Connect() {
  return (
    <ShotPlaceholder
      badge="SHOT B · CONNECT · 9–16s"
      title="1-click Instagram connect"
      description="Dashboard → IG card → Connect → OAuth popup → green checkmark"
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot C — Auto-reply — 16 → 24
// Side-by-side: customer DM lands left, bot reply lands right within
// seconds. Drives the core value prop — no DM goes unanswered.
// ════════════════════════════════════════════════════════════════════════════
export function ShotC_AutoReply() {
  return (
    <ShotPlaceholder
      badge="SHOT C · AUTO-REPLY · 16–24s"
      title={'“Reply to every DM, instantly.”'}
      description="Split screen: customer DM | bot reply within seconds"
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot D — Rich types — 24 → 38
// Fastest section. 5-cut rapid-fire: image · 3-card carousel swipe · button
// row · video clip · audio. Sells the "we speak Instagram natively" claim.
// ════════════════════════════════════════════════════════════════════════════
export function ShotD_RichTypes() {
  return (
    <ShotPlaceholder
      badge="SHOT D · RICH TYPES · 24–38s"
      title={'Every format Instagram supports ✓'}
      description={'Rapid-fire 5-cut: image · carousel-of-3 swipe · button row · video clip · audio'}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot E — Waiting — 38 → 45
// Complex question lands → typing indicator → "Great question! Let me
// check..." holding reply → full answer arrives. Sells thoughtful pacing,
// not silence, while the model thinks.
// ════════════════════════════════════════════════════════════════════════════
export function ShotE_Waiting() {
  return (
    <ShotPlaceholder
      badge="SHOT E · WAITING · 38–45s"
      title={'“No dead air while the AI answers.”'}
      description={'Complex question → typing indicator → “Great question! Let me check...” → full answer'}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot F — Human handoff — 45 → 55
// Bot reply → "Transfer to Operator" button → human types → countdown
// timer → bot resumes. Reassures buyers there's a human escape hatch.
// ════════════════════════════════════════════════════════════════════════════
export function ShotF_HumanHandoff() {
  return (
    <ShotPlaceholder
      badge="SHOT F · HANDOFF · 45–55s"
      title="Hand off to your team"
      description={'Bot reply → “Transfer to Operator” button → human types → timer countdown → bot resumes'}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot G — Comments (HERO) — 55 → 70
// Longest single shot. Instagram post with comments rolling in
// ("Where can I buy this?", "Price?") → bot replies publicly under the
// post AND slides into DMs. The differentiator beat — most competitors
// don't do public comment auto-reply.
// ════════════════════════════════════════════════════════════════════════════
export function ShotG_Comments() {
  return (
    <ShotPlaceholder
      badge="SHOT G · COMMENTS · HERO · 55–70s"
      title="Comment auto-reply"
      description={'Instagram post → comments rolling in (“Where can I buy this?”, “Price?”) → bot replies publicly + slides into DMs'}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot H — Settings — 70 → 78
// Settings panel: keyword filter toggle, reply variation list, rate limit
// slider. Shows operators they're in control without ever touching code.
// ════════════════════════════════════════════════════════════════════════════
export function ShotH_Settings() {
  return (
    <ShotPlaceholder
      badge="SHOT H · SETTINGS · 70–78s"
      title="Trigger filters"
      description="Settings panel: keyword filter toggle, reply variations, rate limit"
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot I — Inbox — 78 → 87
// Dashboard inbox view, multiple Instagram DM threads tagged with the IG
// icon alongside other channels. Resolves the omnichannel promise.
// ════════════════════════════════════════════════════════════════════════════
export function ShotI_Inbox() {
  return (
    <ShotPlaceholder
      badge="SHOT I · INBOX · 78–87s"
      title={'“All your DMs in one place.”'}
      description="Dashboard inbox with Instagram DM threads tagged with IG icon"
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Outro — 87 → 95
// Brand stamp + glowing integration card + yourgpt.ai URL. Final CTA frame.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Outro() {
  return (
    <ShotPlaceholder
      badge="OUTRO · 87–95s"
      title={'“Start automating your Instagram DMs.”'}
      description="Brand stamp + integration card glowing + yourgpt.ai"
    />
  );
}
