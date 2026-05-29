// Third Party Apps — animated storyboard following the sketch in
// plans/studio/third-party-apps/third-party-apps-2.png (Variant A — Direct
// Feature Flow). Each section maps 1:1 to a panel in the storyboard:
//
//   Scene_ProblemIntro     — bot says "I can't do that" → red lock+X overlay
//   Scene_FeatureIntro     — app logos converge into the YourGPT Studio mark
//   Scene_AppGrid          — 50+ apps grid lands with a stagger
//   Scene_BookAppointment  — Calendly slots get picked inside chat
//   Scene_TriggerCascade   — one user message fans out into 3 service actions
//   Scene_NoCodeBuilder    — drag a Stripe node onto the no-code canvas
//   Scene_Result           — green checkmarks stack over the original chat
//   Scene_Outro            — "Connect your stack. Automate the work." + yourgpt.ai
//
// The visual language follows the same primitives we use across the
// stripe-actions / payment-integrations family: BotAvatarPrimary disc,
// pill-squircle bubbles, ChatWindow chrome, IntroOutro for the close.
import React from 'react';
import { IntroOutro } from '@shared/components/intro-outro';
import { Icon } from '@shared/components/icons';
import { useSprite, Easing, clamp } from '@lib/stage';
import logoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// ════════════════════════════════════════════════════════════════════════════
// Tokens — visual language local to this project.
// ════════════════════════════════════════════════════════════════════════════
const PILL_SQUIRCLE = {
  borderRadius: 9999,
  cornerShape: 'squircle',
  WebkitCornerShape: 'squircle',
};

const CARD_SHELL = {
  background: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 'var(--radius-2xl)',
  boxShadow: 'var(--shadow-md), var(--rim-light)',
};

// ════════════════════════════════════════════════════════════════════════════
// BrandTile — squircle tile painted in a brand colour with a white wordmark
// stub (e.g. "S" for Stripe). The whole 50+ app catalogue uses these so the
// tiles stay legible at small grid sizes without depending on per-vendor SVGs.
// ════════════════════════════════════════════════════════════════════════════
const BRANDS = {
  stripe:    { label: 'stripe',    initial: 'S',  bg: '#635BFF', fg: '#fff' },
  shopify:   { label: 'shopify',   initial: 'S',  bg: '#95BF47', fg: '#fff' },
  slack:     { label: 'slack',     initial: '#',  bg: '#4A154B', fg: '#ECB22E' },
  hubspot:   { label: 'hubspot',   initial: 'H',  bg: '#FF7A59', fg: '#fff' },
  salesforce:{ label: 'salesforce',initial: 'sf', bg: '#00A1E0', fg: '#fff' },
  calendly:  { label: 'calendly',  initial: 'C',  bg: '#006BFF', fg: '#fff' },
  zapier:    { label: 'zapier',    initial: 'Z',  bg: '#FF4F00', fg: '#fff' },
  make:      { label: 'make',      initial: 'M',  bg: '#6D00CC', fg: '#fff' },
  google:    { label: 'google',    initial: 'G',  bg: '#fff',    fg: '#4285F4', border: '1px solid hsl(var(--border))' },
  gmail:     { label: 'gmail',     initial: 'M',  bg: '#EA4335', fg: '#fff' },
  twilio:    { label: 'twilio',    initial: 'T',  bg: '#F22F46', fg: '#fff' },
  n8n:       { label: 'n8n',       initial: 'n',  bg: '#EA4B71', fg: '#fff' },
  pabbly:    { label: 'pabbly',    initial: 'P',  bg: '#0089EA', fg: '#fff' },
  jasper:    { label: 'jasper',    initial: 'J',  bg: '#1F1F1F', fg: '#FF7C66' },
  notion:    { label: 'notion',    initial: 'N',  bg: '#fff',    fg: '#111', border: '1px solid hsl(var(--border))' },
  airtable:  { label: 'airtable',  initial: 'A',  bg: '#FCB400', fg: '#fff' },
  intercom:  { label: 'intercom',  initial: 'I',  bg: '#1F8DED', fg: '#fff' },
  mailchimp: { label: 'mailchimp', initial: 'M',  bg: '#FFE01B', fg: '#241C15' },
  sendgrid:  { label: 'sendgrid',  initial: 's',  bg: '#1A82E2', fg: '#fff' },
  whatsapp:  { label: 'whatsapp',  initial: 'W',  bg: '#25D366', fg: '#fff' },
  telegram:  { label: 'telegram',  initial: 't',  bg: '#0088CC', fg: '#fff' },
  discord:   { label: 'discord',   initial: 'D',  bg: '#5865F2', fg: '#fff' },
  zoom:      { label: 'zoom',      initial: 'Z',  bg: '#2D8CFF', fg: '#fff' },
  shopline:  { label: 'shopline',  initial: 'S',  bg: '#000',    fg: '#fff' },
  klaviyo:   { label: 'klaviyo',   initial: 'k',  bg: '#000',    fg: '#fff' },
};

function BrandTile({ id, size = 64, radius }) {
  const b = BRANDS[id] || { label: id, initial: id[0].toUpperCase(), bg: '#777', fg: '#fff' };
  const r = radius ?? Math.round(size * 0.28);
  return (
    <div
      className="squircle inline-flex items-center justify-center shrink-0"
      style={{
        width: size,
        height: size,
        borderRadius: r,
        background: b.bg,
        color: b.fg,
        border: b.border || '0',
        fontWeight: 800,
        fontSize: Math.round(size * 0.46),
        letterSpacing: '-0.04em',
        lineHeight: 1,
        fontFamily: 'ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
        boxShadow: '0 1px 2px hsl(0 0% 0% / 0.06), 0 6px 18px hsl(240 12% 18% / 0.06)',
      }}
      title={b.label}
    >
      {b.initial}
    </div>
  );
}

// BotAvatarPrimary — YourGPT identity disc, same gradient + halo treatment
// the rest of the family uses.
function BotAvatarPrimary({ size = 56 }) {
  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size, height: size,
        background:
          'radial-gradient(120% 120% at 30% 25%, hsl(231 100% 70%) 0%, hsl(var(--primary)) 55%, hsl(231 90% 50%) 100%)',
        boxShadow:
          'var(--shadow-primary), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(231 90% 30% / 0.40)',
      }}
    >
      <img
        src={logoUrl}
        alt="YourGPT"
        style={{
          width: size * 0.58, height: size * 0.58,
          filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 90% 25% / 0.35))',
        }}
      />
    </div>
  );
}

// YourGptStudioMark — white card with the bot disc + "YourGPT Studio"
// wordmark; reads as the product lockup the third-party apps connect into.
function YourGptStudioMark({ size = 'md' }) {
  const FS = size === 'lg' ? 56 : size === 'md' ? 36 : 24;
  return (
    <div
      className="squircle inline-flex items-center gap-3 px-6 py-4"
      style={{
        ...CARD_SHELL,
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-lg), var(--rim-light)',
      }}
    >
      <BotAvatarPrimary size={FS} />
      <span
        style={{
          color: 'hsl(var(--foreground))',
          fontWeight: 800,
          fontSize: FS,
          letterSpacing: '-0.025em',
          lineHeight: 1,
        }}
      >
        YourGPT
      </span>
      <span
        style={{
          color: 'hsl(var(--muted-foreground))',
          fontWeight: 500,
          fontSize: FS * 0.78,
          letterSpacing: '-0.015em',
          lineHeight: 1,
        }}
      >
        Studio
      </span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Frame primitives — same triad used across the family.
// ════════════════════════════════════════════════════════════════════════════
function SceneTitle({ children, subtitle, color = 'hsl(var(--foreground))' }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <h1 className="text-title-1 font-bold" style={{ color, letterSpacing: '-0.035em' }}>
        {children}
      </h1>
      {subtitle && (
        <p className="text-body font-normal" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {subtitle}
        </p>
      )}
    </div>
  );
}

function FrameCenter({ children, maxWidth = 1280 }) {
  return (
    <div className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12">
      <div className="w-full" style={{ maxWidth }}>
        {children}
      </div>
    </div>
  );
}

function FrameTitled({ title, subtitle, children, contentMaxWidth = 1280, titleColor }) {
  const { localTime } = useSprite();
  const titleP = Easing.easeOutExpo(clamp(localTime / 0.6, 0, 1));
  return (
    <div className="theme canvas-atmosphere absolute inset-0">
      <div className="absolute left-0 right-0 flex justify-center" style={{ top: 100 }}>
        <div
          style={{
            opacity: titleP,
            transform: `translateY(${(1 - titleP) * 14}px)`,
          }}
        >
          <SceneTitle subtitle={subtitle} color={titleColor}>{title}</SceneTitle>
        </div>
      </div>
      <div className="absolute inset-0 flex items-center justify-center px-12" style={{ paddingTop: 230 }}>
        <div className="w-full" style={{ maxWidth: contentMaxWidth }}>
          {children}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Chat surface — bare floating column. Bubbles + cards sit directly on the
// canvas with no window chrome (no traffic-light header, no composer). This
// keeps the focus on the content the way stripe-actions / chat-bubbles do.
// ════════════════════════════════════════════════════════════════════════════
function ChatSurface({ children, width = 640 }) {
  return (
    <div
      className="flex flex-col shrink-0 mx-auto"
      style={{
        width,
        gap: 14,
        background: 'transparent',
      }}
    >
      {children}
    </div>
  );
}

// Bubble — generic chat bubble. tone='user' tints with primary soft fill.
// Bare bubble (no window chrome behind it). Larger type than the in-window
// version since these float directly on the canvas.
function Bubble({ children, tone = 'bot', appearAt = 0, style }) {
  const { localTime } = useSprite();
  const p = Easing.easeOutBack(clamp((localTime - appearAt) / 0.42, 0, 1));
  const p01 = clamp(p, 0, 1);
  const isUser = tone === 'user';
  return (
    <div
      className={isUser ? 'self-end' : 'self-start flex items-end gap-3'}
      style={{
        opacity: p01,
        transform: `translateY(${(1 - p) * 10}px)`,
        maxWidth: '92%',
      }}
    >
      {!isUser && <BotAvatarPrimary size={44} />}
      <div
        className="font-medium"
        style={{
          ...PILL_SQUIRCLE,
          background: isUser ? 'hsl(var(--primary) / 0.12)' : 'hsl(var(--card))',
          color: 'hsl(var(--foreground))',
          border: isUser ? '1px solid hsl(var(--primary) / 0.20)' : '1px solid hsl(var(--border))',
          boxShadow: isUser ? 'var(--shadow-xs)' : 'var(--shadow-md), var(--rim-light)',
          padding: '14px 22px',
          fontSize: 20,
          letterSpacing: '-0.005em',
          lineHeight: 1.4,
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 1 — Problem Intro (0 → 5s)
// "Can I get a refund?" → bot stalls → red lock + X overlay slams over the
// chat. The frame text reads: "Your bot answers but takes no action."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_ProblemIntro() {
  const { localTime, duration } = useSprite();
  const lockP = Easing.easeOutBack(clamp((localTime - 3.0) / 0.6, 0, 1));
  const captionP = Easing.easeOutExpo(clamp((localTime - 3.4) / 0.5, 0, 1));
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);

  return (
    <FrameCenter maxWidth={820}>
      <div style={{ opacity: 1 - exit }}>
        <div className="relative mx-auto" style={{ width: 720 }}>
          <ChatSurface width={720}>
            <Bubble tone="user" appearAt={0.3}>
              Can I get a refund for order #4421?
            </Bubble>
            <Bubble tone="bot" appearAt={1.2}>
              I can't process that here — please email support@…
            </Bubble>
            <Bubble tone="user" appearAt={2.2} style={{ background: 'hsl(0 75% 96%)', borderColor: 'hsl(0 75% 80%)' }}>
              That's just an email forwarder.
            </Bubble>
          </ChatSurface>

          {/* Red lock + X overlay slams in around 3s — sits clear of the
              bubbles so the chat content stays legible. */}
          <div
            className="absolute"
            style={{
              top: -64, right: -88,
              transform: `scale(${lockP}) rotate(${-12 * (1 - lockP)}deg)`,
              opacity: lockP,
            }}
          >
            <div
              className="squircle flex items-center justify-center"
              style={{
                width: 96, height: 96,
                borderRadius: 24,
                background: 'hsl(0 75% 50%)',
                color: '#fff',
                boxShadow: '0 14px 30px hsl(0 75% 30% / 0.35)',
                border: '3px solid #fff',
              }}
            >
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect x="4" y="11" width="16" height="10" rx="2" stroke="#fff" strokeWidth="2" />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                <path d="M9 14L15 18 M15 14L9 18" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>

        <div
          className="mt-10 text-center"
          style={{
            opacity: captionP,
            transform: `translateY(${(1 - captionP) * 12}px)`,
          }}
        >
          <h2
            className="font-bold"
            style={{
              fontSize: 56,
              letterSpacing: '-0.035em',
              lineHeight: 1.05,
              color: 'hsl(var(--foreground))',
            }}
          >
            Your bot answers. <span style={{ color: 'hsl(0 75% 50%)' }}>It can't act.</span>
          </h2>
        </div>
      </div>
    </FrameCenter>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 2 — Feature Intro (5 → 10s)
// Two app logos (Gmail + HubSpot) drift in from left and right, get drawn
// into the YourGPT Studio mark in the centre. Caption beneath.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_FeatureIntro() {
  const { localTime, duration } = useSprite();
  const studioP = Easing.easeOutBack(clamp(localTime / 0.6, 0, 1));
  const leftIn  = Easing.easeOutExpo(clamp((localTime - 0.3) / 0.7, 0, 1));
  const rightIn = Easing.easeOutExpo(clamp((localTime - 0.45) / 0.7, 0, 1));
  // Logos drift toward the centre after they land.
  const leftPull  = Easing.easeInOutCubic(clamp((localTime - 1.6) / 1.2, 0, 1));
  const rightPull = Easing.easeInOutCubic(clamp((localTime - 1.7) / 1.2, 0, 1));
  const captionP = Easing.easeOutExpo(clamp((localTime - 2.6) / 0.6, 0, 1));
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  // Extra brand satellites added once the central pull-in lands so the
  // beat ends with a small constellation of connected apps.
  const orbitP = Easing.easeOutExpo(clamp((localTime - 3.2) / 0.7, 0, 1));
  const orbits = [
    { id: 'slack',    x: -310, y: -70 },
    { id: 'calendly', x:  300, y: -80 },
    { id: 'shopify',  x: -260, y: 110 },
    { id: 'stripe',   x:  280, y: 120 },
  ];

  return (
    <FrameCenter maxWidth={1200}>
      <div className="relative" style={{ height: 460, opacity: 1 - exit }}>
        {/* Left lane — Gmail */}
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            transform: `translate(-50%, -50%) translateX(${-360 + 360 * leftIn - 360 * leftPull}px) scale(${1 - leftPull * 0.4})`,
            opacity: 1 - leftPull * 0.7,
          }}
        >
          <BrandTile id="gmail" size={88} />
        </div>

        {/* Right lane — HubSpot */}
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            transform: `translate(-50%, -50%) translateX(${360 - 360 * rightIn + 360 * rightPull}px) scale(${1 - rightPull * 0.4})`,
            opacity: 1 - rightPull * 0.7,
          }}
        >
          <BrandTile id="hubspot" size={88} />
        </div>

        {/* Centre — YourGPT Studio mark */}
        <div
          className="absolute top-1/2 left-1/2"
          style={{
            transform: `translate(-50%, -50%) scale(${studioP})`,
            opacity: studioP,
          }}
        >
          <YourGptStudioMark size="md" />
        </div>

        {/* Outer satellites — appear once Gmail+HubSpot have landed */}
        {orbits.map((o, i) => (
          <div
            key={o.id}
            className="absolute top-1/2 left-1/2"
            style={{
              transform: `translate(-50%, -50%) translate(${o.x}px, ${o.y}px) scale(${0.5 + orbitP * 0.5})`,
              opacity: orbitP,
            }}
          >
            <BrandTile id={o.id} size={64} />
          </div>
        ))}
      </div>

      <div
        className="text-center mt-2"
        style={{
          opacity: captionP,
          transform: `translateY(${(1 - captionP) * 10}px)`,
        }}
      >
        <h2 className="font-bold" style={{ fontSize: 48, letterSpacing: '-0.035em', lineHeight: 1.1 }}>
          Connect your favourite tools.<br />
          <span style={{ color: 'hsl(var(--primary))' }}>Turn replies into real actions.</span>
        </h2>
      </div>
    </FrameCenter>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 3 — App Grid (10 → 17s)
// 50+ apps. The catalogue lands in a stagger from top-left to bottom-right,
// then a "+ many more" tile arrives last to close the grid.
// ════════════════════════════════════════════════════════════════════════════
const GRID_BRANDS = [
  'stripe', 'shopify', 'slack', 'hubspot', 'salesforce', 'calendly',
  'zapier', 'make', 'google', 'gmail', 'twilio', 'n8n',
  'pabbly', 'jasper', 'notion', 'airtable', 'intercom', 'mailchimp',
  'sendgrid', 'whatsapp', 'telegram', 'discord', 'zoom', 'klaviyo',
];

export function Scene_AppGrid() {
  const { localTime } = useSprite();
  const COLS = 6;
  const TILE = 130;
  const GAP = 18;

  return (
    <FrameTitled
      title="50+ apps. One bot."
      subtitle="Stripe, Shopify, Slack, HubSpot, Salesforce, Calendly, Zapier — and more."
    >
      <div className="flex flex-col items-center">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${COLS}, ${TILE}px)`,
            gap: GAP,
            justifyContent: 'center',
          }}
        >
          {GRID_BRANDS.map((id, i) => {
            const row = Math.floor(i / COLS);
            const col = i % COLS;
            // Diagonal stagger — top-left first.
            const delay = 1.2 + (row * 0.10) + (col * 0.06);
            const p = Easing.easeOutBack(clamp((localTime - delay) / 0.45, 0, 1));
            const p01 = clamp(p, 0, 1);
            return (
              <div
                key={id}
                className="squircle flex items-center justify-center flex-col gap-2"
                style={{
                  width: TILE, height: TILE,
                  ...CARD_SHELL,
                  borderRadius: 22,
                  opacity: p01,
                  transform: `scale(${0.7 + p * 0.3}) translateY(${(1 - p) * 10}px)`,
                }}
              >
                <BrandTile id={id} size={56} />
                <span
                  className="text-caption font-semibold"
                  style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '-0.005em' }}
                >
                  {BRANDS[id].label}
                </span>
              </div>
            );
          })}
        </div>

        {/* "+ 26 more" tile lands last. */}
        {(() => {
          const delay = 1.2 + (Math.ceil(GRID_BRANDS.length / COLS) * 0.10) + 0.2;
          const p = Easing.easeOutBack(clamp((localTime - delay) / 0.5, 0, 1));
          const p01 = clamp(p, 0, 1);
          return (
            <div
              className="squircle inline-flex items-center gap-2 mt-6 px-5 py-3"
              style={{
                ...PILL_SQUIRCLE,
                background: 'hsl(var(--primary) / 0.10)',
                color: 'hsl(var(--primary))',
                border: '1px solid hsl(var(--primary) / 0.25)',
                opacity: p01,
                transform: `translateY(${(1 - p) * 8}px) scale(${0.9 + p01 * 0.1})`,
                letterSpacing: '-0.01em',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              + 26 more apps
            </div>
          );
        })()}
      </div>
    </FrameTitled>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 4 — Book Appointment (17 → 26s)
// User asks "Book a demo for Friday at 2pm." Bot fetches Calendly slots,
// 4 slot tiles appear, the 2pm tile gets selected, confirmation lands.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_BookAppointment() {
  const { localTime } = useSprite();

  const SLOTS = ['10:00 am', '11:30 am', '1:00 pm', '2:00 pm'];
  // The 2pm slot (index 3) gets picked.
  const PICK_AT = 5.0;
  const isPicked = localTime >= PICK_AT;

  return (
    <FrameTitled
      title="Book appointments — inside the conversation."
      subtitle="No redirects. No back-and-forth."
    >
      <ChatSurface width={760}>
        <Bubble tone="user" appearAt={0.3}>
          Book a demo for Friday at 2pm.
        </Bubble>

        {/* Bot calling-pill — small loading state showing it's hitting Calendly */}
        {(() => {
          const callP = clamp((localTime - 1.0) / 0.3, 0, 1);
          const exit  = clamp((localTime - 2.4) / 0.3, 0, 1);
          const op = callP * (1 - exit);
          if (op <= 0.01) return null;
          return (
            <div
              className="self-start flex items-center gap-3"
              style={{ opacity: op, transform: `translateY(${(1 - callP) * 8}px)` }}
            >
              <BotAvatarPrimary size={44} />
              <div
                className="inline-flex items-center gap-2 px-4 py-2"
                style={{
                  background: '#0a0a0a',
                  color: '#fff',
                  borderRadius: 999,
                  fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                  fontSize: 14,
                  fontWeight: 500,
                }}
              >
                <BrandTile id="calendly" size={20} radius={6} />
                calendly.fetch_slots()
              </div>
            </div>
          );
        })()}

        <Bubble tone="bot" appearAt={2.6}>
          Here are 4 open slots on Friday:
        </Bubble>

        {/* Slot tiles row — each lands in sequence */}
        <div className="self-start flex gap-2.5 flex-wrap" style={{ marginLeft: 56, maxWidth: '92%' }}>
          {SLOTS.map((label, i) => {
            const delay = 3.1 + i * 0.18;
            const p = Easing.easeOutBack(clamp((localTime - delay) / 0.4, 0, 1));
            const p01 = clamp(p, 0, 1);
            const sel = isPicked && i === 3;
            const dim = isPicked && i !== 3;
            return (
              <div
                key={label}
                className="squircle flex items-center gap-2 px-5 py-3"
                style={{
                  ...PILL_SQUIRCLE,
                  background: sel ? 'hsl(var(--primary))' : 'hsl(var(--card))',
                  color: sel ? 'hsl(var(--primary-foreground))' : 'hsl(var(--foreground))',
                  border: sel ? '1px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                  boxShadow: sel ? 'var(--shadow-md), var(--rim-light)' : 'var(--shadow-xs)',
                  fontWeight: 600,
                  fontSize: 17,
                  letterSpacing: '-0.005em',
                  opacity: dim ? 0.45 : p01,
                  transform: `translateY(${(1 - p) * 8}px) scale(${0.94 + p01 * 0.06})`,
                  transition: 'background 200ms ease, color 200ms ease, opacity 200ms ease',
                }}
              >
                {sel && <Icon name="check" size={16} color="hsl(var(--primary-foreground))" />}
                {label}
              </div>
            );
          })}
        </div>

        <Bubble tone="user" appearAt={5.4}>
          Lock in 2pm.
        </Bubble>

        {/* Confirmation card */}
        {(() => {
          const appearAt = 6.4;
          const p = Easing.easeOutBack(clamp((localTime - appearAt) / 0.5, 0, 1));
          const p01 = clamp(p, 0, 1);
          if (p01 <= 0) return null;
          return (
            <div
              className="self-start flex items-end gap-3"
              style={{ opacity: p01, transform: `translateY(${(1 - p) * 12}px)` }}
            >
              <BotAvatarPrimary size={44} />
              <div
                className="squircle flex items-center gap-3 px-5 py-4"
                style={{
                  ...CARD_SHELL,
                  borderRadius: 18,
                  minWidth: 380,
                }}
              >
                <span
                  className="squircle inline-flex items-center justify-center"
                  style={{
                    width: 40, height: 40, borderRadius: 999,
                    background: 'hsl(var(--success) / 0.14)',
                    color: 'hsl(var(--success))',
                  }}
                >
                  <Icon name="check" size={22} filled />
                </span>
                <div className="flex flex-col">
                  <span className="font-bold" style={{ fontSize: 17, letterSpacing: '-0.005em' }}>
                    Booked — Fri 2:00 pm
                  </span>
                  <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
                    Calendar invite sent · #DEMO-2841
                  </span>
                </div>
              </div>
            </div>
          );
        })()}
      </ChatSurface>
    </FrameTitled>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 5 — Trigger Cascade (26 → 35s)
// One inbound user message. The bot fans out three actions in parallel:
// HubSpot CRM updated, Gmail follow-up sent, Slack notification posted.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_TriggerCascade() {
  const { localTime } = useSprite();

  const ACTIONS = [
    { id: 'hubspot',   verb: 'CRM contact updated',     name: 'hubspot.update_contact()' },
    { id: 'gmail',     verb: 'Follow-up email sent',    name: 'gmail.send_email()' },
    { id: 'slack',     verb: 'Team notified in #sales', name: 'slack.post_message()' },
  ];

  return (
    <FrameTitled
      title="One message. Your whole stack fires."
      subtitle="Trigger automations across every connected app."
    >
      <div className="flex items-center justify-center gap-12">
        {/* Left: inbound message */}
        <div className="flex flex-col items-end gap-3" style={{ width: 360 }}>
          <Bubble tone="user" appearAt={0.4}>
            I'd like to upgrade to the Pro plan.
          </Bubble>
        </div>

        {/* Centre: bot disc with pulsing ring + 3 outgoing arrows */}
        <CascadeHub />

        {/* Right: 3 service rows that animate in */}
        <div className="flex flex-col gap-3" style={{ width: 460 }}>
          {ACTIONS.map((a, i) => {
            const appearAt = 2.2 + i * 0.5;
            const p = Easing.easeOutBack(clamp((localTime - appearAt) / 0.5, 0, 1));
            const p01 = clamp(p, 0, 1);
            const checkAt = appearAt + 0.9;
            const cp = Easing.easeOutBack(clamp((localTime - checkAt) / 0.4, 0, 1));
            const cp01 = clamp(cp, 0, 1);
            return (
              <div
                key={a.id}
                className="squircle flex items-center gap-3 px-4 py-3"
                style={{
                  ...CARD_SHELL,
                  borderRadius: 16,
                  opacity: p01,
                  transform: `translateX(${(1 - p) * 30}px)`,
                }}
              >
                <BrandTile id={a.id} size={44} />
                <div className="flex flex-col flex-1">
                  <span className="text-body-sm font-bold" style={{ letterSpacing: '-0.005em' }}>
                    {a.verb}
                  </span>
                  <span
                    className="text-caption font-mono"
                    style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '-0.005em' }}
                  >
                    {a.name}
                  </span>
                </div>
                <span
                  className="squircle inline-flex items-center justify-center"
                  style={{
                    width: 28, height: 28, borderRadius: 999,
                    background: 'hsl(var(--success) / 0.14)',
                    color: 'hsl(var(--success))',
                    opacity: cp01,
                    transform: `scale(${0.6 + cp01 * 0.4})`,
                  }}
                >
                  <Icon name="check" size={16} filled />
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </FrameTitled>
  );
}

function CascadeHub() {
  const { localTime } = useSprite();
  // Pulsing ring — gentle 1s breath that telegraphs the bot dispatching work.
  const pulse = (Math.sin(localTime * Math.PI * 2 / 1.4) + 1) / 2;
  const ringScale = 1 + pulse * 0.18;
  const ringOpacity = 0.4 - pulse * 0.3;
  return (
    <div className="relative flex items-center justify-center" style={{ width: 140, height: 140 }}>
      <div
        className="absolute"
        style={{
          width: 140, height: 140, borderRadius: 999,
          border: '2px solid hsl(var(--primary))',
          opacity: ringOpacity,
          transform: `scale(${ringScale})`,
        }}
      />
      <BotAvatarPrimary size={88} />
      {/* Three outgoing dotted lines — purely decorative. */}
      <svg
        width="220" height="180"
        style={{ position: 'absolute', left: 80, top: -20, pointerEvents: 'none' }}
        viewBox="0 0 220 180"
      >
        {[20, 90, 160].map((y, i) => (
          <path
            key={i}
            d={`M0 90 Q 80 ${y}, 200 ${y}`}
            stroke="hsl(var(--primary))"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            fill="none"
            opacity={0.45}
          />
        ))}
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 6 — No-Code Builder (35 → 45s)
// Studio canvas: a "Trigger" node sits left, a Stripe action node drags in
// from the right and snaps into place. A ghost cursor drives the drag.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_NoCodeBuilder() {
  const { localTime } = useSprite();

  // Drag phases: cursor enters → grabs Stripe tile → drags it onto canvas →
  // dotted connection animates → "Connected" stamp.
  const enterP = Easing.easeOutExpo(clamp(localTime / 0.6, 0, 1));
  const dragP  = Easing.easeInOutCubic(clamp((localTime - 1.6) / 1.4, 0, 1));
  const snapP  = Easing.easeOutBack(clamp((localTime - 3.2) / 0.4, 0, 1));
  const lineP  = Easing.easeOutExpo(clamp((localTime - 3.7) / 0.7, 0, 1));
  const stampP = Easing.easeOutBack(clamp((localTime - 4.6) / 0.5, 0, 1));

  return (
    <FrameTitled
      title="Drag, drop, done."
      subtitle="A no-code builder — connect any app in a few clicks."
    >
      <div
        className="relative mx-auto"
        style={{
          width: 1200, height: 480,
          ...CARD_SHELL,
          borderRadius: 28,
          background: 'hsl(var(--card))',
          backgroundImage:
            'radial-gradient(circle, hsl(var(--border)) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0',
          overflow: 'hidden',
          opacity: enterP,
        }}
      >
        {/* Trigger node — fixed on the left */}
        <FlowNode
          x={120} y={170}
          title="When customer says…"
          subtitle="Trigger"
          tone="primary"
        />

        {/* Connection line — animates after snap. Trigger right-edge sits at
            x=380; Stripe action left-edge lands at x=720, so the line spans
            340px in between. */}
        <svg
          width="340" height="40"
          style={{ position: 'absolute', left: 380, top: 200, pointerEvents: 'none' }}
        >
          <path
            d="M 0 20 H 340"
            stroke="hsl(var(--primary))"
            strokeWidth="2.5"
            strokeDasharray="340"
            strokeDashoffset={(1 - lineP) * 340}
            fill="none"
            strokeLinecap="round"
          />
        </svg>

        {/* Stripe action node — drags in from the right. End position must
            sit clear of the Apps palette (palette spans x ∈ [1028, 1176]). */}
        <div
          style={{
            position: 'absolute',
            left: 880 - dragP * 160,
            top: 170 - snapP * 4,
            transform: `scale(${1 + (1 - dragP) * 0.06}) rotate(${(1 - dragP) * 4}deg)`,
            opacity: enterP,
            transition: 'none',
          }}
        >
          <FlowNode
            title="Process refund"
            subtitle="Stripe action"
            tone="brand"
            brand="stripe"
            hot={dragP > 0.05 && snapP < 0.95}
          />
        </div>

        {/* Cursor — tracks the dragged tile so it stays on the grab handle. */}
        <Cursor
          x={(880 - dragP * 160) + 130 - enterP * 6}
          y={(170 - snapP * 4) + 24}
          opacity={enterP}
        />

        {/* Connected stamp once line completes — centred over the line. */}
        <div
          className="squircle inline-flex items-center gap-2 px-3 py-1.5"
          style={{
            position: 'absolute',
            left: 478, top: 174,
            background: 'hsl(var(--success) / 0.12)',
            color: 'hsl(var(--success))',
            border: '1px solid hsl(var(--success) / 0.30)',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            opacity: stampP,
            transform: `scale(${0.7 + stampP * 0.3})`,
          }}
        >
          <Icon name="check" size={14} color="hsl(var(--success))" />
          Connected
        </div>

        {/* Side palette — small list of apps you can also drag */}
        <div
          className="absolute"
          style={{ right: 24, top: 24, width: 148 }}
        >
          <span
            className="text-caption font-bold uppercase block mb-2"
            style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '0.08em' }}
          >
            Apps
          </span>
          <div className="flex flex-col gap-2">
            {['stripe', 'calendly', 'hubspot', 'slack'].map((id, i) => (
              <div
                key={id}
                className="squircle flex items-center gap-2 px-2 py-1.5"
                style={{
                  background: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 10,
                  opacity: id === 'stripe' && dragP > 0.05 && snapP < 0.95 ? 0.35 : 1,
                }}
              >
                <BrandTile id={id} size={22} radius={5} />
                <span className="text-caption font-semibold" style={{ letterSpacing: '-0.005em' }}>
                  {BRANDS[id].label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </FrameTitled>
  );
}

function FlowNode({ x, y, title, subtitle, tone = 'primary', brand, hot = false }) {
  const isBrand = tone === 'brand' && brand;
  return (
    <div
      className="squircle flex items-center gap-3 px-4 py-3"
      style={{
        position: 'absolute',
        left: x, top: y,
        width: 260,
        ...CARD_SHELL,
        borderRadius: 18,
        boxShadow: hot
          ? '0 12px 30px hsl(var(--primary) / 0.30), var(--rim-light)'
          : 'var(--shadow-md), var(--rim-light)',
        outline: hot ? '2px solid hsl(var(--primary))' : 'none',
      }}
    >
      {isBrand ? (
        <BrandTile id={brand} size={40} />
      ) : (
        <span
          className="squircle inline-flex items-center justify-center"
          style={{
            width: 40, height: 40, borderRadius: 12,
            background: 'hsl(var(--primary) / 0.12)',
            color: 'hsl(var(--primary))',
          }}
        >
          <Icon name="bell" size={20} filled />
        </span>
      )}
      <div className="flex flex-col">
        <span className="text-body-sm font-bold" style={{ letterSpacing: '-0.005em' }}>
          {title}
        </span>
        <span
          className="text-caption font-semibold uppercase"
          style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '0.06em' }}
        >
          {subtitle}
        </span>
      </div>
    </div>
  );
}

function Cursor({ x, y, opacity = 1 }) {
  return (
    <svg
      width="22" height="26" viewBox="0 0 22 26"
      style={{
        position: 'absolute',
        left: x, top: y,
        opacity,
        pointerEvents: 'none',
        filter: 'drop-shadow(0 2px 4px hsl(0 0% 0% / 0.20))',
      }}
    >
      <path
        d="M2 2 L20 13 L11 14 L7 22 Z"
        fill="#fff"
        stroke="#111"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 7 — Result (45 → 53s)
// The same chat from the Problem Intro reopens — three green checkmarks
// stack as the bot announces what it just did.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Result() {
  const { localTime } = useSprite();

  const RESULTS = [
    { label: 'Demo booked — Friday 2 pm', icon: 'calendly' },
    { label: 'Refund processed — $48.00', icon: 'stripe' },
    { label: 'Follow-up sent to inbox',   icon: 'gmail' },
  ];

  return (
    <FrameTitled
      title="A bot that doesn't just talk — it delivers."
    >
      <ChatSurface width={760}>
        <Bubble tone="user" appearAt={0.3}>
          Refund my last order, book a demo, and send me details.
        </Bubble>

        <Bubble tone="bot" appearAt={1.4}>
          All done — three things handled.
        </Bubble>

        <div className="self-start flex flex-col gap-2.5" style={{ marginLeft: 56 }}>
          {RESULTS.map((r, i) => {
            const appearAt = 2.5 + i * 0.6;
            const p = Easing.easeOutBack(clamp((localTime - appearAt) / 0.5, 0, 1));
            const p01 = clamp(p, 0, 1);
            return (
              <div
                key={r.label}
                className="squircle flex items-center gap-3 px-5 py-3.5"
                style={{
                  ...CARD_SHELL,
                  borderRadius: 16,
                  minWidth: 440,
                  opacity: p01,
                  transform: `translateY(${(1 - p) * 12}px) scale(${0.96 + p01 * 0.04})`,
                }}
              >
                <BrandTile id={r.icon} size={40} />
                <span
                  className="font-semibold flex-1"
                  style={{ fontSize: 17, letterSpacing: '-0.005em' }}
                >
                  {r.label}
                </span>
                <span
                  className="squircle inline-flex items-center justify-center"
                  style={{
                    width: 30, height: 30, borderRadius: 999,
                    background: 'hsl(var(--success))',
                    color: '#fff',
                  }}
                >
                  <Icon name="check" size={16} color="#fff" />
                </span>
              </div>
            );
          })}
        </div>
      </ChatSurface>
    </FrameTitled>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Outro — brand stamp.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Intro() {
  return (
    <div className="theme" style={{ position: 'absolute', inset: 0 }}>
      <IntroOutro
        variant="intro2"
        theme="light"
        align="center"
        title="Connect every app."
        subtitle="Right inside your bot."
      />
    </div>
  );
}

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
