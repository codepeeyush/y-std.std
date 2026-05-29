// Stripe Actions — Sequence Variant B (Modular Problem to Resolution)
// Static "shot" compositions; Stage + Sprite drives timeline. Same atom-local
// pattern as team-roles: every primitive lives in this file so the project
// can evolve independently of training-inconsistencies / team-roles.
import React from 'react';
import gsap from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { getArrow } from 'perfect-arrows';
import { IntroOutro } from '@shared/components/intro-outro';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import { Icon } from '@shared/components/icons';
import { useSprite, Easing, clamp } from '@lib/stage';
import logoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
export { Shot3_ChatActions } from './chat-actions.jsx';
import whatsappLogoUrl   from '@assets/third-party-svg-logos/social/whatsapp/whatsapp.svg';
import telegramLogoUrl   from '@assets/third-party-svg-logos/social/telegram/telegram.svg';
import messengerLogoUrl  from '@assets/third-party-svg-logos/social/messenger/messenger.svg';
import slackLogoUrl      from '@assets/third-party-svg-logos/social/slack/slack.svg';
import stripeGlyphUrl    from '@assets/third-party-svg-logos/billing/stripe/stripe.svg';
import stripeWordmarkUrl from '@assets/third-party-svg-logos/billing/stripe/stripe-wordmark.svg';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(SplitText, Flip);
}

// ════════════════════════════════════════════════════════════════════════════
// Constants — visual language tokens local to this project.
// ════════════════════════════════════════════════════════════════════════════
const PILL_SQUIRCLE = {
  borderRadius: 9999,
  cornerShape: 'squircle',
  WebkitCornerShape: 'squircle',
};

// Stripe brand purple. Used sparingly: only on the StripeMark, the
// FlowFooter pill chain, and the Studio action picker selected state. The
// rest of the piece stays in YourGPT primary so it reads as a YourGPT
// video that *uses* Stripe — not a Stripe video.
const STRIPE_PURPLE = '#635BFF';
const STRIPE_PURPLE_DEEP = '#4F46E5';

// Multi-partner lockup palette for Shot2_PaymentLockups — sourced from the
// standalone paddle-actions / razorpay-actions pieces so brand bg matches
// what those animations already use (PADDLE_PRIMARY / RAZORPAY_NAVY).
// "Custom" is a neutral zinc-800 to read as "your stack" without colliding
// with any of the partner brand hues.
const PADDLE_BG    = '#0F172A'; // slate-900, mirrors paddle-actions
const PADDLE_TEXT  = '#FFFFFF';
const RAZORPAY_BG  = '#0C2451'; // navy, mirrors razorpay-actions
const RAZORPAY_TEXT = '#FFFFFF';
const CUSTOM_BG    = '#27272A'; // zinc-800, neutral dark grey
const CUSTOM_TEXT  = '#FFFFFF';

const BUBBLE_STYLE = {
  ...PILL_SQUIRCLE,
  background: 'hsl(var(--card))',
  color: 'hsl(var(--card-foreground))',
  border: '1px solid hsl(var(--border))',
  boxShadow: 'var(--shadow-md), var(--rim-light)',
};

// ════════════════════════════════════════════════════════════════════════════
// Frame primitives — same triad used across every YourGPT animation:
// SceneTitle (top-pinned), TitledShot (title + centered content),
// ShotFrame (full-bleed centered content with no title).
// ════════════════════════════════════════════════════════════════════════════
function SceneTitle({ children, subtitle }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <h1
        className="text-title-1 font-bold"
        style={{ color: 'hsl(var(--foreground))' }}
      >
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

function TitledShot({ title, subtitle, children, contentMaxWidth = 1100 }) {
  return (
    <div className="theme canvas-atmosphere absolute inset-0">
      <div className="absolute left-0 right-0 flex justify-center" style={{ top: 120 }}>
        <SceneTitle subtitle={subtitle}>{title}</SceneTitle>
      </div>
      <div className="absolute inset-0 flex items-center justify-center px-12">
        <div className="w-full" style={{ maxWidth: contentMaxWidth }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function ShotFrame({ children, maxWidth = 1280 }) {
  return (
    <div className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12">
      <div className="w-full" style={{ maxWidth }}>
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Brand atoms
// ════════════════════════════════════════════════════════════════════════════
// BotAvatarPrimary — the YourGPT identity disc. Same gradient + halo
// treatment used across every project.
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

// StripeMark — Stripe wordmark in their official purple. Drawn as text
// (not an SVG of the logo) so it scales with type tokens; kerning tightened
// to read as the recognisable wordmark silhouette.
function StripeMark({ size = 'md' }) {
  const fontSize = size === 'lg' ? 56 : size === 'md' ? 36 : 24;
  return (
    <span
      style={{
        color: STRIPE_PURPLE,
        fontWeight: 800,
        fontSize,
        letterSpacing: '-0.03em',
        lineHeight: 1,
        fontFamily:
          'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", sans-serif',
      }}
    >
      stripe
    </span>
  );
}

// YourGPT wordmark — drawn as text, weight matched to StripeMark so the
// lockup reads as a balanced pair. Uses theme primary.
function YourGptMark({ size = 'md' }) {
  const fontSize = size === 'lg' ? 56 : size === 'md' ? 36 : 24;
  return (
    <span
      className="inline-flex items-center gap-2 shrink-0"
      style={{
        color: 'hsl(var(--foreground))',
        fontWeight: 800,
        fontSize,
        letterSpacing: '-0.025em',
        lineHeight: 1,
      }}
    >
      <BotAvatarPrimary size={fontSize} />
      <span>YourGPT</span>
    </span>
  );
}

// BrandLockup — YourGPT × Stripe. The "×" is a small muted glyph between
// the two marks; the whole thing sits on a clean card surface so it reads
// as a sanctioned partnership lockup rather than two stickers next to each
// other.
function BrandLockup({ size = 'md' }) {
  const cross = size === 'lg' ? 28 : 20;
  return (
    <div
      className="squircle inline-flex items-center gap-7 px-8 py-6"
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-lg), var(--rim-light)',
      }}
    >
      <YourGptMark size={size} />
      <span
        style={{
          fontSize: cross,
          color: 'hsl(var(--muted-foreground) / 0.55)',
          fontWeight: 300,
          lineHeight: 1,
        }}
      >
        ×
      </span>
      <StripeMark size={size} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Chat atoms — desktop chat window. The dominant container in this piece;
// every shot 1–4 lives inside one.
// ════════════════════════════════════════════════════════════════════════════
function ChatWindow({ children, width = 640, height, footer, dim = false }) {
  return (
    <div
      className="squircle flex flex-col shrink-0 overflow-hidden"
      style={{
        width,
        height,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-xl), var(--rim-light)',
        opacity: dim ? 0.92 : 1,
      }}
    >
      <ChatHeader />
      <div
        className="flex-1 flex flex-col gap-3 px-5 py-5 min-h-0 overflow-hidden"
        style={{ background: 'hsl(var(--background))' }}
      >
        {children}
      </div>
      {footer}
      <ChatComposer />
    </div>
  );
}

function ChatHeader() {
  return (
    <div
      className="flex items-center gap-3 px-5 py-3.5 shrink-0"
      style={{ borderBottom: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }}
    >
      <div className="flex items-center gap-1.5 shrink-0">
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{ width: 11, height: 11, borderRadius: 999, background: c }} />
        ))}
      </div>
      <span style={{ width: 1, height: 16, background: 'hsl(var(--border))' }} />
      <BotAvatarPrimary size={26} />
      <div className="flex flex-col leading-tight">
        <span className="text-body-sm font-bold" style={{ letterSpacing: '-0.005em' }}>Support Bot</span>
        <span className="text-caption" style={{ color: 'hsl(var(--success))' }}>● online</span>
      </div>
      <span className="ml-auto text-caption font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
        Chat
      </span>
    </div>
  );
}

function ChatComposer() {
  return (
    <div
      className="flex items-center gap-2 px-4 py-3 shrink-0"
      style={{ borderTop: '1px solid hsl(var(--border))', background: 'hsl(var(--card))' }}
    >
      <div
        className="squircle flex-1 flex items-center px-4 py-2 text-body-sm"
        style={{
          borderRadius: 'var(--radius-pill)',
          background: 'hsl(var(--muted) / 0.55)',
          border: '1px solid hsl(var(--border))',
          color: 'hsl(var(--muted-foreground))',
          minHeight: 38,
          letterSpacing: '-0.005em',
        }}
      >
        Type a message…
      </div>
      <button
        className="squircle inline-flex items-center justify-center"
        style={{
          width: 38, height: 38,
          borderRadius: 999,
          background: 'hsl(var(--primary))',
          color: 'hsl(var(--primary-foreground))',
          border: 'none',
        }}
        aria-label="Send"
      >
        <SendArrowIcon size={16} />
      </button>
    </div>
  );
}

function SendArrowIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12 L21 4 L17 12 L21 20 Z" fill="currentColor" />
    </svg>
  );
}

// Bubble — pill-squircle chat bubble. tone='user' tints with the primary
// soft fill so user messages read distinctly without breaking the bubble
// silhouette family.
function Bubble({ children, tone = 'bot', tight = false }) {
  const isUser = tone === 'user';
  return (
    <div
      className={`px-4 ${tight ? 'py-2' : 'py-2.5'} text-body-sm font-medium inline-block`}
      style={{
        ...BUBBLE_STYLE,
        background: isUser ? 'hsl(var(--primary) / 0.10)' : 'hsl(var(--card))',
        color: 'hsl(var(--foreground))',
        border: isUser ? '1px solid hsl(var(--primary) / 0.20)' : '1px solid hsl(var(--border))',
        boxShadow: isUser ? 'var(--shadow-xs)' : 'var(--shadow-md), var(--rim-light)',
        letterSpacing: '-0.005em',
        maxWidth: '88%',
        lineHeight: 1.45,
      }}
    >
      {children}
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <span key={i}
          className="inline-block rounded-full"
          style={{ width: 7, height: 7, background: 'hsl(var(--muted-foreground))', opacity: 0.55 }}
        />
      ))}
    </span>
  );
}

// UserMsg / BotMsg — alignment + avatar treatment. The user side has no
// avatar (mirrors the storyboard's chat panel layout); the bot side gets a
// small primary disc.
function UserMsg({ children }) {
  return (
    <div className="self-end flex max-w-full">
      <Bubble tone="user">{children}</Bubble>
    </div>
  );
}

function BotMsg({ children }) {
  return (
    <div className="self-start flex items-end gap-2 max-w-full">
      <BotAvatarPrimary size={32} />
      <Bubble tone="bot">{children}</Bubble>
    </div>
  );
}

// BotMsgFree — bot row that hosts arbitrary content (an InvoiceCard,
// a RefundDiagram) instead of a text bubble.
function BotMsgFree({ children }) {
  return (
    <div className="self-start flex items-end gap-2 max-w-full">
      <BotAvatarPrimary size={32} />
      <div className="flex flex-col gap-2 max-w-[88%]">{children}</div>
    </div>
  );
}

// "— Next day —" divider that drops between two days of the same thread.
function DateDivider({ label = 'Next day' }) {
  return (
    <div className="flex items-center gap-3 my-1 self-center" style={{ width: '100%' }}>
      <span className="flex-1" style={{ height: 1, background: 'hsl(var(--border))' }} />
      <span
        className="text-caption font-semibold uppercase tracking-wider"
        style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '0.06em' }}
      >
        {label}
      </span>
      <span className="flex-1" style={{ height: 1, background: 'hsl(var(--border))' }} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// FlowFooter — the small "node → node" pill chain shown beneath the chat
// in shots 3 / 4 to make the underlying Studio flow visible without
// cutting away from the chat. Stripe-purple ink so it reads as the
// integration's voice.
// ════════════════════════════════════════════════════════════════════════════
function FlowNode({ children }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 text-caption font-semibold"
      style={{
        ...PILL_SQUIRCLE,
        background: `${STRIPE_PURPLE}14`, // ~8% alpha
        color: STRIPE_PURPLE_DEEP,
        border: `1px solid ${STRIPE_PURPLE}33`,
        letterSpacing: '-0.005em',
        whiteSpace: 'nowrap',
      }}
    >
      <StripeS size={11} />
      {children}
    </span>
  );
}

function FlowArrow() {
  return (
    <svg width={20} height={10} viewBox="0 0 20 10" fill="none" aria-hidden="true">
      <path d="M1 5 H17 M13 1 L17 5 L13 9" stroke={STRIPE_PURPLE} strokeWidth="1.5"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FlowFooter({ nodes }) {
  return (
    <div
      className="flex items-center justify-center gap-2 px-4 py-3 shrink-0"
      style={{
        borderTop: '1px dashed hsl(var(--border))',
        background: `linear-gradient(180deg, hsl(var(--card)) 0%, ${STRIPE_PURPLE}06 100%)`,
      }}
    >
      <span
        className="text-caption font-semibold uppercase tracking-wider mr-1"
        style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '0.08em' }}
      >
        Flow
      </span>
      {nodes.map((n, i) => (
        <React.Fragment key={i}>
          <FlowNode>{n}</FlowNode>
          {i < nodes.length - 1 && <FlowArrow />}
        </React.Fragment>
      ))}
    </div>
  );
}

// Tiny stripe S-glyph used inside the FlowNode pills + Studio action rows.
function StripeS({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect width="16" height="16" rx="3.6" fill={STRIPE_PURPLE} />
      <path
        d="M7.4 6.5 c0-.5 .4-.7 .9-.7 .8 0 1.6 .25 2.3 .65 V4.7 C9.8 4.4 9.0 4.2 8.3 4.2 c-1.9 0-3.2 1-3.2 2.6 c0 2.55 3.5 2.15 3.5 3.25 c0 .55-.5 .75-1.05 .75 c-.85 0-1.95-.35-2.7-.8 V11.7 c.85 .35 1.7 .55 2.7 .55 c1.95 0 3.3-.95 3.3-2.6 c0-2.7-3.45-2.25-3.45-3.15z"
        fill="white"
      />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Invoice + charge atoms — used in shots 3 & 4.
// ════════════════════════════════════════════════════════════════════════════
function InvoiceCard({ month = 'March', amount = '$29.00', paidOn = 'Mar 2', invoiceNo = 'INV-2841' }) {
  return (
    <div
      className="squircle flex items-center gap-3 px-4 py-3"
      style={{
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
        minWidth: 320,
      }}
    >
      {/* PDF chip */}
      <span
        className="squircle inline-flex items-center justify-center shrink-0"
        style={{
          width: 44, height: 52,
          borderRadius: 'var(--radius-sm)',
          background: `${STRIPE_PURPLE}14`,
          color: STRIPE_PURPLE_DEEP,
          border: `1px solid ${STRIPE_PURPLE}33`,
          position: 'relative',
        }}
      >
        <Icon name="pdf" size={22} strokeWidth={1.8} />
      </span>
      <div className="flex flex-col flex-1 min-w-0 gap-0.5">
        <span className="text-body-sm font-bold truncate" style={{ letterSpacing: '-0.005em' }}>
          {month} invoice
        </span>
        <span className="text-caption font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {invoiceNo} · paid {paidOn}
        </span>
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className="text-body-sm font-bold" style={{ letterSpacing: '-0.01em' }}>{amount}</span>
        <span
          className="inline-flex items-center gap-1 px-1.5 py-0.5 text-micro font-bold uppercase tracking-wider"
          style={{
            ...PILL_SQUIRCLE,
            background: 'hsl(var(--success) / 0.12)',
            color: 'hsl(var(--success))',
          }}
        >
          <Icon name="check" size={9} /> Paid
        </span>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Ticket atoms — Shot 1. Sticky-note style cards showing the volume of
// tickets the chat replaces.
// ════════════════════════════════════════════════════════════════════════════
function TicketCard({ id, kind, title, rotate = 0, lift = 0 }) {
  const tones = {
    billing: { fg: 'hsl(231 100% 50%)', bg: 'hsl(231 100% 96%)' },
    invoice: { fg: 'hsl(280 70% 45%)',  bg: 'hsl(280 70% 96%)'  },
    refund:  { fg: 'hsl(0 75% 48%)',    bg: 'hsl(0 75% 96%)'    },
  };
  const t = tones[kind];
  return (
    <div
      className="squircle px-4 py-4 flex flex-col gap-1.5"
      style={{
        width: 280,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
        transform: `rotate(${rotate}deg) translateY(${lift}px)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span
          className="inline-flex items-center gap-1.5 px-2 py-0.5 text-micro font-bold uppercase tracking-wider"
          style={{
            ...PILL_SQUIRCLE,
            background: t.bg,
            color: t.fg,
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: 999, background: t.fg }} />
          {kind}
        </span>
        <span className="text-caption font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
          #{id}
        </span>
      </div>
      <span
        className="text-body-sm font-semibold"
        style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.005em', lineHeight: 1.35 }}
      >
        {title}
      </span>
      <div className="flex items-center gap-2 mt-1">
        <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
          opened · waiting
        </span>
        <span style={{ width: 6, height: 6, borderRadius: 999, background: 'hsl(var(--warning))' }} />
      </div>
    </div>
  );
}

function TicketStack() {
  return (
    <div className="relative" style={{ width: 320, height: 360 }}>
      <div style={{ position: 'absolute', top: 0,   left: 0   }}>
        <TicketCard id="1023" kind="billing" title="When's my next charge?" rotate={-3} />
      </div>
      <div style={{ position: 'absolute', top: 110, left: 24  }}>
        <TicketCard id="1024" kind="invoice" title="Send me my last invoice please." rotate={1.5} />
      </div>
      <div style={{ position: 'absolute', top: 220, left: 8   }}>
        <TicketCard id="1025" kind="refund"  title="I was charged twice — refund the extra one." rotate={-1.5} />
      </div>
      {/* "+more" ghost card to imply the stack continues */}
      <div
        style={{
          position: 'absolute', top: 320, left: 30,
          width: 240, height: 26, borderRadius: 8,
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          opacity: 0.5,
          transform: 'rotate(2deg)',
        }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Studio atoms — Shot 6. The action picker pane with stripe header,
// search, and 14 stripe action rows. Selected row uses stripe purple.
// ════════════════════════════════════════════════════════════════════════════
const STRIPE_ACTIONS = [
  { id: 'create_customer',                label: 'Create Customer',             group: 'Customers' },
  { id: 'retrieve_customer',              label: 'Retrieve Customer',           group: 'Customers' },
  { id: 'update_customer',                label: 'Update Customer',             group: 'Customers' },
  { id: 'create_payment_intent',          label: 'Create Payment Intent',       group: 'Payments'  },
  { id: 'create_subscription',            label: 'Create Subscription',         group: 'Subscriptions' },
  { id: 'retrieve_subscription',          label: 'Retrieve Subscription',       group: 'Subscriptions' },
  { id: 'list_customer_subscriptions',    label: 'List Customer Subscriptions', group: 'Subscriptions' },
  { id: 'cancel_subscription',            label: 'Cancel Subscription',         group: 'Subscriptions' },
  { id: 'retrieve_invoices',              label: 'Retrieve Invoices',           group: 'Invoices'  },
  { id: 'retrieve_customer_invoices',     label: 'Retrieve Customer Invoices',  group: 'Invoices', selected: true },
  { id: 'send_invoice',                   label: 'Send Invoice',                group: 'Invoices'  },
  { id: 'create_refund',                  label: 'Create Refund',               group: 'Refunds'   },
  { id: 'retrieve_refund',                label: 'Retrieve Refund',             group: 'Refunds'   },
  { id: 'create_billing_portal_session',  label: 'Billing Portal Session',      group: 'Other'     },
];

function StudioActionPanel() {
  // Group the actions by `group` while preserving order.
  const groups = [];
  const seen = new Map();
  for (const action of STRIPE_ACTIONS) {
    if (!seen.has(action.group)) {
      seen.set(action.group, groups.length);
      groups.push({ name: action.group, items: [] });
    }
    groups[seen.get(action.group)].items.push(action);
  }

  return (
    <div
      className="squircle flex flex-col shrink-0 overflow-hidden"
      style={{
        width: 340,
        height: 700,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-xl), var(--rim-light)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-5 py-4 shrink-0"
        style={{ borderBottom: '1px solid hsl(var(--border))' }}
      >
        <div className="flex items-center gap-2.5">
          <StripeS size={28} />
          <div className="flex flex-col">
            <span className="text-body font-bold" style={{ letterSpacing: '-0.01em' }}>Stripe</span>
            <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
              {STRIPE_ACTIONS.length} actions
            </span>
          </div>
        </div>
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 text-micro font-bold uppercase tracking-wider"
          style={{
            ...PILL_SQUIRCLE,
            background: 'hsl(var(--success) / 0.12)',
            color: 'hsl(var(--success))',
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: 999, background: 'hsl(var(--success))' }} />
          Connected
        </span>
      </div>

      {/* Search */}
      <div className="px-4 py-3 shrink-0" style={{ borderBottom: '1px solid hsl(var(--border))' }}>
        <div
          className="squircle flex items-center gap-2 px-3 py-2 text-body-sm"
          style={{
            borderRadius: 'var(--radius-sm)',
            background: 'hsl(var(--muted) / 0.55)',
            border: '1px solid hsl(var(--border))',
            color: 'hsl(var(--muted-foreground))',
          }}
        >
          <SearchIcon size={14} />
          Search Stripe actions
        </div>
      </div>

      {/* List */}
      <div className="flex flex-col flex-1 min-h-0 overflow-hidden">
        {groups.map((g, gi) => (
          <div key={g.name} className="flex flex-col">
            <span
              className="px-4 py-1.5 text-micro font-bold uppercase tracking-wider"
              style={{
                color: 'hsl(var(--muted-foreground) / 0.7)',
                background: 'hsl(var(--muted) / 0.22)',
                borderTop: gi === 0 ? 'none' : '1px solid hsl(var(--border))',
                borderBottom: '1px solid hsl(var(--border))',
                letterSpacing: '0.06em',
              }}
            >
              {g.name}
            </span>
            {g.items.map((action) => (
              <StripeActionRow key={action.id} action={action} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function StripeActionRow({ action }) {
  return (
    <div
      className="flex items-center gap-2.5 px-4 py-1.5"
      style={{
        background: action.selected ? `${STRIPE_PURPLE}12` : 'transparent',
        borderLeft: action.selected ? `3px solid ${STRIPE_PURPLE}` : '3px solid transparent',
        borderBottom: '1px solid hsl(var(--border) / 0.5)',
      }}
    >
      <StripeS size={14} />
      <span
        className="text-body-sm font-semibold flex-1 truncate"
        style={{
          color: action.selected ? STRIPE_PURPLE_DEEP : 'hsl(var(--foreground))',
          letterSpacing: '-0.005em',
        }}
      >
        {action.label}
      </span>
      {action.selected ? (
        <Icon name="check" size={14} color={STRIPE_PURPLE} />
      ) : (
        <ChevronRightIcon size={12} />
      )}
    </div>
  );
}

function SearchIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 16 L21 21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function ChevronRightIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ opacity: 0.45 }}>
      <path d="M4.5 3 L7.5 6 L4.5 9" stroke="currentColor" strokeWidth="1.5" fill="none"
        strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Intro / Outro — same primitives the inconsistencies + team-roles pieces
// use, so the project family stays visually coherent.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Intro() {
  return (
    <div className="theme" style={{ position: 'absolute', inset: 0 }}>
      <IntroOutro
        variant="intro2"
        theme="light"
        align="center"
        title="Billing Inquiries"
        subtitle="inside your Support AI Chatbot."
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

// ════════════════════════════════════════════════════════════════════════════
// Shot 1 — "Stacks of billing tickets — every day."
// Faithful to the storyboard sketch: three vertical stacks of tickets
// (billing question / invoice request / refund request), each stack
// visibly deep with offset/rotated cards behind the lead card. Motion is
// per-stack lift-in + cards drop down one-by-one, then a continuous
// breathing tilt so the stacks feel alive.
// ════════════════════════════════════════════════════════════════════════════

// Hash-stable pseudo-random helper. Returns a deterministic [-1, 1] value
// for a given seed, so each bubble's drift is unique but reproducible
// (no flicker between renders).
function rand(seed) {
  const x = Math.sin(seed * 9301 + 49297) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
}

// StaggeredHeadline — words land one-by-one with easeOutExpo. Same engine
// the IntroOutro StaggerWords uses, lifted into the project so we can
// color-tag specific words. Typography is locked to the project tokens
// (text-display / text-title-1 / etc.) — no inline fontSize / weight /
// letter-spacing overrides; everything inherits from main.css.
//
// `lines` is an array of arrays of word descriptors:
//   [[{ text: 'Too', delay: 0 }, { text: 'many', delay: 0.05 }], …]
//
// `delay` is per-word in seconds; the first word fires at `startAt`.
// `typeClass` defaults to 'text-display font-bold' — pick a smaller token
// (text-title-1, text-title-2) when the context calls for it.
function StaggeredHeadline({
  lines,
  startAt = 0,
  exitAt = null,
  // Default matches the intro/outro voice: tight tracking + medium-heavy
  // weight (600). Bumping to font-bold (700) is reserved for closing brand
  // stamps; for body-of-piece scene punchlines, 600 reads emphatic without
  // going clunky against the -0.06em display tracking.
  typeClass = 'text-display font-semibold',
}) {
  const { localTime, duration } = useSprite();
  const exit = exitAt != null
    ? Easing.easeInQuad(clamp((localTime - exitAt) / 0.5, 0, 1))
    : 0;

  return (
    <div className={`flex flex-col items-center text-center ${typeClass}`}>
      {lines.map((line, li) => (
        <div key={li} className="flex justify-center flex-wrap" style={{ gap: '0.28em' }}>
          {line.map((w, wi) => {
            const wordStart = startAt + (w.delay ?? li * 0.18 + wi * 0.05);
            const p = Easing.easeOutExpo(clamp((localTime - wordStart) / 0.55, 0, 1));
            const opacity = p * (1 - exit);
            const ty = (1 - p) * 18 - exit * 12;
            return (
              <span
                key={wi}
                style={{
                  display: 'inline-block',
                  color: w.color ?? 'hsl(var(--foreground))',
                  opacity,
                  transform: `translateY(${ty}px)`,
                  willChange: 'transform, opacity',
                }}
              >
                {w.text}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// Subtitle — fades in late, slight upward drift, exits with the headline.
function FadeInLine({ children, appearAt, exitAt, ...style }) {
  const { localTime } = useSprite();
  const enter = Easing.easeOutQuad(clamp((localTime - appearAt) / 0.5, 0, 1));
  const exit = exitAt != null ? clamp((localTime - exitAt) / 0.45, 0, 1) : 0;
  return (
    <div
      style={{
        opacity: enter * (1 - exit),
        transform: `translateY(${(1 - enter) * 12 + exit * 8}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Stack-of-tickets atoms — match the pencil sketch from the storyboard:
// each stack is a lead card on top + 2 receding cards behind, with a
// category icon + label + ticket number. Color treatment uses YourGPT
// primary so the panel reads as "ours, not theirs" and the destructive
// red stays reserved for the inconsistencies project.
// ────────────────────────────────────────────────────────────────────────────

// One ticket card. `lift` and `rotate` let the parent stack offset cards
// behind the lead one. Category-specific tone tints the icon chip + the
// faint left rule on the card.
function TicketCardV2({
  category,
  iconName,
  label,
  ticketNo,
  example,
  rotate = 0,
  lift = 0,
  scale = 1,
  depth = 0,        // 0 = lead card, 1 = behind, 2 = furthest behind
  enter = 1,        // 0..1 entrance progress
}) {
  // Depth tints + opacity — receding cards read fainter so the lead pops.
  const depthOpacity = depth === 0 ? 1 : depth === 1 ? 0.84 : 0.62;
  const cardBg       = depth === 0 ? 'hsl(var(--card))' : 'hsl(var(--muted) / 0.45)';
  const borderTone   = depth === 0
    ? 'hsl(var(--border))'
    : 'hsl(var(--border) / 0.7)';
  const shadow       = depth === 0
    ? 'var(--shadow-md), var(--rim-light)'
    : depth === 1
      ? 'var(--shadow-sm)'
      : 'none';

  // Entrance: lift up + fade in.
  const ty = (1 - enter) * 24 + lift;
  const op = enter * depthOpacity;

  return (
    <div
      className="squircle"
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translateY(${ty}px) rotate(${rotate}deg) scale(${scale})`,
        transformOrigin: '50% 80%',
        opacity: op,
        background: cardBg,
        border: `1px solid ${borderTone}`,
        borderRadius: 'var(--radius-lg)',
        boxShadow: shadow,
        padding: '14px 18px',
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}
    >
      {/* Header row — category chip + ticket number */}
      <div className="flex items-center justify-between">
        <span
          className="inline-flex items-center gap-1.5 px-2 py-0.5 text-micro font-bold uppercase tracking-wider"
          style={{
            ...PILL_SQUIRCLE,
            background: category.bg,
            color: category.fg,
            border: `1px solid ${category.border}`,
          }}
        >
          <Icon name={iconName} size={11} strokeWidth={2} color={category.fg} />
          {label}
        </span>
        <span className="text-caption font-mono" style={{ color: 'hsl(var(--muted-foreground))' }}>
          #{ticketNo}
        </span>
      </div>

      {/* Example query line — a real customer ask, italic for "verbatim" feel */}
      <span
        className="text-body-sm font-medium"
        style={{
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.005em',
          lineHeight: 1.3,
        }}
      >
        “{example}”
      </span>

      {/* Status footer — opened · waiting */}
      <div className="flex items-center gap-1.5 mt-0.5">
        <span style={{ width: 5, height: 5, borderRadius: 999, background: 'hsl(var(--warning))' }} />
        <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
          opened · awaiting reply
        </span>
      </div>
    </div>
  );
}

// One stack of ticket cards. Lead card on top + N background cards
// rotated/offset to imply "this is one of many." Cards drop in one-by-one.
function TicketStackV2({
  category,
  iconName,
  label,
  cards,           // [{ ticketNo, example }]
  homeX,           // % left of home position (stack centre)
  homeY,           // % top
  enterAt,         // local time when this stack starts entering
}) {
  const { localTime, duration } = useSprite();

  // Stack-wide entrance: stack lifts in. Then individual cards drop one-by-one.
  const stackEnter = Easing.easeOutCubic(clamp((localTime - enterAt) / 0.5, 0, 1));

  // Continuous breathing tilt so the stack feels alive. Tiny — 0.6° amplitude.
  const tilt = Math.sin((localTime / 4) * Math.PI * 2 + cards.length) * 0.6;

  // Exit fades whole stack starting at duration - 0.6.
  const exit = clamp((localTime - (duration - 0.6)) / 0.6, 0, 1);

  // Card geometry — lead is depth=0 with no offset, behind cards stack up
  // and to the right with a slight rotation, classic "deck of cards" feel.
  const layers = cards.slice(0, 3); // hard cap at 3 visible cards
  const stackOpacity = stackEnter * (1 - exit);

  return (
    <div
      style={{
        position: 'absolute',
        left: `${homeX}%`,
        top: `${homeY}%`,
        width: 320,
        height: 130,
        transform: `translate(-50%, -50%) translateY(${(1 - stackEnter) * 28}px) rotate(${tilt}deg)`,
        opacity: stackOpacity,
      }}
    >
      {/* Behind cards rendered first so the lead overlaps them. Stack
          offsets — receding cards peek up + slightly off-side, scaled
          smaller to feel "behind" without competing with the lead. */}
      {layers.map((c, i) => {
        const depth = layers.length - 1 - i; // last in array = lead (depth 0)
        const cardEnterDelay = enterAt + 0.15 + (layers.length - 1 - i) * 0.18;
        const cardEnter = Easing.easeOutBack(clamp((localTime - cardEnterDelay) / 0.55, 0, 1));

        // Each receding card peeks up + slightly off the side, scaled down.
        // The "deck of cards" feel from the storyboard sketch.
        const rot   = depth === 0 ? 0    : depth === 1 ? -1.5 : -3;
        const liftY = -depth * 18;     // higher, so previous tickets peek above
        const liftX = depth * 6;       // tiny lateral drift
        const sc    = depth === 0 ? 1 : depth === 1 ? 0.95 : 0.90;

        return (
          <div
            key={i}
            style={{
              position: 'absolute', inset: 0,
              transform: `translate(${liftX}px, ${liftY}px) scale(${sc})`,
              transformOrigin: '50% 100%',
              zIndex: 10 - depth,
            }}
          >
            <TicketCardV2
              category={category}
              iconName={iconName}
              label={label}
              ticketNo={c.ticketNo}
              example={c.example}
              rotate={rot}
              depth={depth}
              enter={cardEnter}
            />
          </div>
        );
      })}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 1 — Combined: the headline lands first, queries float in like the
// competitor's chaos panel, then each query is sucked into its category
// stack. Stacks grow + counters climb as queries pile in. End state matches
// the original storyboard sketch (3 labelled stacks, primary-blue).
//
// The pure competitor parity panel (destructive-red drifting bubbles) lives
// in `@lib/competitor-refs/floating-chaos` so we can drop it back in for
// A/B comparison without polluting this scene file.
// ════════════════════════════════════════════════════════════════════════════

// Bubbles for the combined shot — each tagged with its target stack so the
// absorption phase can route it to the right home position. Positions sit in
// a 3×3 band beneath the headline (y ≥ 40%) and above the stacks (y ≤ 60%)
// so nothing collides with the title or the deck home line.
//
// Each bubble carries:
//   variant — 'solid' (filled primary chip) or 'ghost' (faint tinted pill).
//             Mixing the two breaks the "wall of identical chips" look the
//             competitor avoids — some queries pop, some recede.
//   size    — 'sm' | 'md' | 'lg' — varies type token + padding so the field
//             reads as a real chorus of voices, not a print-shop grid.
//   rotate  — small tilt (deg) so chips never stack parallel.
const SHOT1C_BUBBLES = [
  { text: "What's my next charge?",         target: 'billing', x: 12, y: 42, rotate: -3,   variant: 'solid', size: 'lg', enterAt: 1.4, absorbAt: 3.7, seed: 1  },
  { text: 'Send me my last invoice',        target: 'invoice', x: 50, y: 40, rotate: 2,    variant: 'solid', size: 'md', enterAt: 1.5, absorbAt: 3.9, seed: 2  },
  { text: 'Refund the extra one',           target: 'refund',  x: 88, y: 42, rotate: -2,   variant: 'ghost', size: 'md', enterAt: 1.6, absorbAt: 4.1, seed: 3  },
  { text: 'When does my plan renew?',       target: 'billing', x: 26, y: 52, rotate: 1.5,  variant: 'ghost', size: 'sm', enterAt: 1.7, absorbAt: 4.3, seed: 4  },
  { text: 'Need an invoice for accounting', target: 'invoice', x: 62, y: 52, rotate: -1.5, variant: 'solid', size: 'md', enterAt: 1.8, absorbAt: 4.5, seed: 5  },
  { text: 'Charged twice — refund one',     target: 'refund',  x: 92, y: 52, rotate: 3,    variant: 'ghost', size: 'sm', enterAt: 1.9, absorbAt: 4.7, seed: 6  },
  { text: 'Switch to annual billing?',      target: 'billing', x: 14, y: 62, rotate: -2,   variant: 'solid', size: 'md', enterAt: 2.0, absorbAt: 4.9, seed: 7  },
  { text: 'Resend the March invoice?',      target: 'invoice', x: 50, y: 62, rotate: 2,    variant: 'ghost', size: 'sm', enterAt: 2.1, absorbAt: 5.1, seed: 8  },
  { text: 'Cancel and refund this month',   target: 'refund',  x: 86, y: 62, rotate: -1,   variant: 'solid', size: 'lg', enterAt: 2.2, absorbAt: 5.3, seed: 9  },
];

// One floating bubble that morphs across three life stages:
//   1) entrance (~0.4s after enterAt) — quick spring-in (easeOutBack).
//   2) free float (drift via sin/cos) until absorbAt.
//   3) absorption (~0.55s after absorbAt) — travel to target stack, shrink, fade.
//
// Visual treatment is a duet: 'solid' chips are filled primary with a soft
// drop shadow (NOT the loud primary halo we used before); 'ghost' chips are
// barely-there primary tints with a thin border, no shadow. Mixing the two
// gives the chorus its texture instead of marching the same chip across
// the canvas. Sizes vary too (sm/md/lg) for the same reason.
function FloatingBubbleAbsorbing({
  text, x, y, seed = 1, rotate = 0,
  variant = 'solid', size = 'md',
  enterAt = 0, absorbAt = 3.5,
  targetX, targetY,
}) {
  const { localTime } = useSprite();
  // Snappier spring-in — 0.4s with easeOutBack overshoot. Reads quick + light.
  const enter  = Easing.easeOutBack(clamp((localTime - enterAt) / 0.4, 0, 1));
  // Faster absorb too — 0.55s instead of 0.7s.
  const absorb = Easing.easeInQuad(clamp((localTime - absorbAt) / 0.55, 0, 1));

  // Free drift while floating — quiets down as absorption begins.
  const driftAmp = 8 * (1 - absorb);
  const dx = Math.sin((localTime / 4.5) * Math.PI * 2 + rand(seed) * 6) * driftAmp;
  const dy = Math.cos((localTime / 5.5) * Math.PI * 2 + rand(seed + 7) * 6) * driftAmp * 0.8;

  // Smaller initial offset — the spring overshoot does the work of selling
  // the entrance, no need to also slide a long way.
  const enterOffsetY = (1 - enter) * 20;
  const enterScale   = 0.85 + 0.15 * enter;

  // Travel along a straight path home → stack centre, accelerating in.
  const lerpX = x + (targetX - x) * absorb;
  const lerpY = y + (targetY - y) * absorb;

  // During absorb: shrink + fade so the bubble visually merges into the stack.
  const absorbScale = 1 - absorb * 0.85;
  const absorbOp    = 1 - absorb;

  const opacity = enter * absorbOp;
  const scale   = enterScale * absorbScale;

  // Size variants — varies the type token + padding so chips read as
  // different scales (their composition trick).
  const typeCls = size === 'lg' ? 'text-body-lg font-semibold'
                : size === 'sm' ? 'text-body-sm font-medium'
                                : 'text-body font-semibold';
  const padX = size === 'lg' ? 26 : size === 'sm' ? 16 : 22;
  const padY = size === 'lg' ? 13 : size === 'sm' ? 8  : 11;

  // Variant treatment — solid (filled chip with the same gradient sheen +
  // inset rim-light recipe the user bubble / send button wear, so all
  // primary-coloured surfaces share one visual language) vs ghost (faint
  // primary tint, thin border, no shadow). Half the field is ghost so the
  // field reads layered, not stacked.
  const tone = variant === 'solid'
    ? {
        bg: 'hsl(var(--primary))',
        bgImage: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0))',
        fg: 'hsl(var(--primary-foreground))',
        border: '1px solid hsl(var(--primary))',
        // Inset rim-light (top edge highlight) + soft outer drop shadow.
        shadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 8px 22px hsl(240 10% 20% / 0.10)',
      }
    : {
        bg: 'hsl(var(--primary) / 0.07)',
        bgImage: 'none',
        fg: 'hsl(var(--primary) / 0.65)',
        border: '1px solid hsl(var(--primary) / 0.18)',
        shadow: 'none',
      };

  return (
    <div
      className={`squircle ${typeCls}`}
      style={{
        position: 'absolute',
        left: `${lerpX}%`, top: `${lerpY}%`,
        transform: `translate(-50%, -50%) translate(${dx}px, ${dy + enterOffsetY}px) rotate(${rotate}deg) scale(${scale})`,
        opacity,
        pointerEvents: 'none',
        background: tone.bg,
        backgroundImage: tone.bgImage,
        color: tone.fg,
        border: tone.border,
        borderRadius: 9999,
        padding: `${padY}px ${padX}px`,
        whiteSpace: 'nowrap',
        boxShadow: tone.shadow,
        zIndex: 5,
      }}
    >
      {text}
    </div>
  );
}

// Growing ticket stack — same render as TicketStackV2 plus a `growth` (0..1)
// that scales the deck up and a `displayCount` rendered in a counter badge.
// `pulse` (0..1) briefly brightens the badge when a query has just landed.
function TicketStackV3({
  category, iconName, label,
  cards,
  homeX, homeY,
  enterAt,
  growth = 0,
  displayCount = 0,
  pulse = 0,
}) {
  const { localTime } = useSprite();
  const stackEnter = Easing.easeOutCubic(clamp((localTime - enterAt) / 0.55, 0, 1));
  const tilt = Math.sin((localTime / 4) * Math.PI * 2 + cards.length) * 0.6;

  // Stack scale: 1.0 base → 1.30 fully grown.
  const finalScale = 1 + growth * 0.30;

  return (
    <div
      style={{
        position: 'absolute',
        left: `${homeX}%`, top: `${homeY}%`,
        width: 320, height: 130,
        transform: `translate(-50%, -50%) translateY(${(1 - stackEnter) * 28}px) rotate(${tilt}deg) scale(${finalScale * stackEnter})`,
        transformOrigin: '50% 100%',
        opacity: stackEnter,
        zIndex: 10,
      }}
    >
      {cards.slice(0, 3).map((c, i) => {
        const layers = cards.slice(0, 3);
        const depth = layers.length - 1 - i;
        const cardEnterDelay = enterAt + 0.2 + (layers.length - 1 - i) * 0.18;
        const cardEnter = Easing.easeOutBack(clamp((localTime - cardEnterDelay) / 0.55, 0, 1));

        const rot   = depth === 0 ? 0    : depth === 1 ? -1.5 : -3;
        const liftY = -depth * 18;
        const liftX = depth * 6;
        const sc    = depth === 0 ? 1 : depth === 1 ? 0.95 : 0.90;

        return (
          <div
            key={i}
            style={{
              position: 'absolute', inset: 0,
              transform: `translate(${liftX}px, ${liftY}px) scale(${sc})`,
              transformOrigin: '50% 100%',
              zIndex: 10 - depth,
            }}
          >
            <TicketCardV2
              category={category}
              iconName={iconName}
              label={label}
              ticketNo={c.ticketNo}
              example={c.example}
              rotate={rot}
              depth={depth}
              enter={cardEnter}
            />
          </div>
        );
      })}

      {/* Counter badge — top-right of stack. Pulses when count ticks up. */}
      <div
        style={{
          position: 'absolute',
          top: -22, right: -10,
          background: category.fg,
          color: '#fff',
          borderRadius: 999,
          padding: '4px 12px',
          fontSize: 13, fontWeight: 700,
          letterSpacing: '0.02em',
          boxShadow: `0 4px 14px ${category.fg}55`,
          opacity: stackEnter,
          transform: `scale(${1 + pulse * 0.15})`,
          transition: 'none',
          zIndex: 20,
        }}
      >
        +{displayCount} today
      </div>
    </div>
  );
}

export function Shot1_TicketsVsChat() {
  const { localTime } = useSprite();

  // Category palette — primary blue dominates; invoice/refund pick up cool
  // and warm neighbour hues so the three stacks read as related but distinct.
  const billingTone = {
    bg:     'hsl(var(--primary) / 0.10)',
    fg:     'hsl(var(--primary))',
    border: 'hsl(var(--primary) / 0.25)',
  };
  const invoiceTone = {
    bg:     'hsl(190 90% 38% / 0.10)',
    fg:     'hsl(190 95% 32%)',
    border: 'hsl(190 90% 50% / 0.25)',
  };
  const refundTone = {
    bg:     'hsl(28 90% 50% / 0.10)',
    fg:     'hsl(28 90% 42%)',
    border: 'hsl(28 90% 50% / 0.25)',
  };
  // Stack home positions (% of canvas) — also serve as absorption destinations
  // so the routing data is single-sourced.
  const stackHomes = {
    billing: { x: 22, y: 76 },
    invoice: { x: 50, y: 76 },
    refund:  { x: 78, y: 76 },
  };

  // Per-category absorption progress — each bubble contributes a 0..1 ramp
  // over its 0.7s absorption. Sum drives stack growth + counter ticks.
  const absorbed = { billing: 0, invoice: 0, refund: 0 };
  const tickCount = { billing: 0, invoice: 0, refund: 0 };
  const lastLand  = { billing: -10, invoice: -10, refund: -10 };
  for (const b of SHOT1C_BUBBLES) {
    const p = clamp((localTime - b.absorbAt) / 0.7, 0, 1);
    absorbed[b.target] += p;
    if (p >= 0.85) {
      tickCount[b.target] += 1;
      const landTime = b.absorbAt + 0.7;
      if (landTime > lastLand[b.target]) lastLand[b.target] = landTime;
    }
  }

  // Stack growth caps at 1 once 3 bubbles have been fully absorbed per stack.
  const growth = {
    billing: clamp(absorbed.billing / 3, 0, 1),
    invoice: clamp(absorbed.invoice / 3, 0, 1),
    refund:  clamp(absorbed.refund  / 3, 0, 1),
  };

  // Counter pulse — brief 0→1→0 wave the moment a bubble lands.
  const pulseFor = (cat) => {
    const dt = localTime - lastLand[cat];
    if (dt < 0 || dt > 0.35) return 0;
    return Math.sin((dt / 0.35) * Math.PI);
  };

  // Base counts — what the stacks claim before the new queries pile on.
  const baseCount = { billing: 11, invoice: 9, refund: 7 };

  // Headline lands centred vertically (so the typed-in words own the
  // canvas), then glides up to its pinned upper-third home so the ticket
  // stacks have room. Last word finishes typing at ~0.85s; start the
  // glide just after that.
  const HEADLINE_RISE_AT = 1.0;
  const HEADLINE_RISE_DUR = 0.7;
  const HEADLINE_DROP_PX = 320; // canvas centre (540) – headline mid (~220)
  const headlineRiseP = Easing.easeInOutCubic(
    clamp((localTime - HEADLINE_RISE_AT) / HEADLINE_RISE_DUR, 0, 1)
  );
  const headlineY = HEADLINE_DROP_PX * (1 - headlineRiseP);

  return (
    <div className="theme canvas-atmosphere absolute inset-0 overflow-hidden">
      {/* Headline — types in centred, then rises to its pinned upper-third
          home as the rest of the scene takes over. */}
      <div
        className="absolute left-0 right-0 flex justify-center"
        style={{
          top: 110,
          transform: `translate3d(0, ${headlineY}px, 0)`,
          willChange: 'transform',
        }}
      >
        <StaggeredHeadline
          startAt={0}
          typeClass="text-display font-semibold"
          lines={[
            [{ text: 'Every' }, { text: 'billing' }, { text: 'question' }],
            [
              { text: 'becomes' },
              { text: 'a' },
              { text: 'ticket.', color: 'hsl(var(--primary))' },
            ],
          ]}
        />
      </div>

      {/* Three ticket stacks — fade in just before the bubbles start arriving.
          Each grows + counter ticks as its target bubbles get absorbed. */}
      <TicketStackV3
        category={billingTone}
        iconName="helpCircle"
        label="billing question"
        homeX={stackHomes.billing.x}
        homeY={stackHomes.billing.y}
        enterAt={3.0}
        growth={growth.billing}
        displayCount={baseCount.billing + tickCount.billing}
        pulse={pulseFor('billing')}
        cards={[
          { ticketNo: '1019', example: 'When does my plan renew this month?' },
          { ticketNo: '1020', example: 'Can I switch to annual billing?'      },
          { ticketNo: '1021', example: "What's my next charge?"               },
        ]}
      />
      <TicketStackV3
        category={invoiceTone}
        iconName="invoice"
        label="invoice request"
        homeX={stackHomes.invoice.x}
        homeY={stackHomes.invoice.y}
        enterAt={3.2}
        growth={growth.invoice}
        displayCount={baseCount.invoice + tickCount.invoice}
        pulse={pulseFor('invoice')}
        cards={[
          { ticketNo: '1018', example: 'Need an invoice for accounting.'   },
          { ticketNo: '1020', example: 'Last month’s receipt please.'      },
          { ticketNo: '1022', example: 'Can you resend the March invoice?' },
        ]}
      />
      <TicketStackV3
        category={refundTone}
        iconName="returnRequest"
        label="refund request"
        homeX={stackHomes.refund.x}
        homeY={stackHomes.refund.y}
        enterAt={3.4}
        growth={growth.refund}
        displayCount={baseCount.refund + tickCount.refund}
        pulse={pulseFor('refund')}
        cards={[
          { ticketNo: '1017', example: 'Charged twice — please refund one.' },
          { ticketNo: '1019', example: 'Refund my last payment, mistake.'   },
          { ticketNo: '1023', example: 'Cancel and refund this month.'      },
        ]}
      />

      {/* Floating bubbles — fly in, drift, then get absorbed into their stack */}
      {SHOT1C_BUBBLES.map((b, i) => (
        <FloatingBubbleAbsorbing
          key={i}
          {...b}
          targetX={stackHomes[b.target].x}
          targetY={stackHomes[b.target].y}
        />
      ))}

      {/* Subtitle — lands once the queries have settled into their stacks */}
      <div className="absolute left-0 right-0 flex justify-center" style={{ bottom: 60 }}>
        <FadeInLine appearAt={6.4}>
          <p
            className="text-body-lg font-normal text-center"
            style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '-0.005em' }}
          >
            Stacks of them. Every day.{' '}
            <strong style={{ color: 'hsl(var(--foreground))' }}>Not anymore.</strong>
          </p>
        </FadeInLine>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 2 — Brand bumper. Text-only "YourGPT + stripe" lockup. A solid
// Stripe-purple panel sweeps left→right across the canvas via clip-path,
// holds, then continues sweeping out the same direction. The lockup is
// rendered twice (dark over white, light over purple), each clipped to
// match the panel — contrast updates per-pixel as the wipe advances.
// On exit no dark copy is rendered, so the lockup rides the panel off
// the stage and the canvas returns to clean white.
// Easing is GSAP's `power3.inOut` — refined curve, smoother feel.
// We deliberately avoid `filter: drop-shadow` here: combined with an
// animated clip-path it's the slow path that made the wipe feel laggy.
// ════════════════════════════════════════════════════════════════════════════
const SHOT2_PANEL_EASE = gsap.parseEase('power3.inOut');
// "YourGPT" thud: hold at small scale, then a sudden, heavy bump to full
// size with a strong overshoot. `back.out(4.5)` lands well past 1 before
// settling — gives the lockup a single percussive beat, no soft ramp.
const SHOT2_BUMP_EASE  = gsap.parseEase('back.out(4.5)');

export function Shot2_PaymentLockups() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  // Phases (9-second window — see Animation.jsx).
  // 0.00–0.18  YourGPT *just appears* at scale 0.5 — no fade.
  // 0.18–0.42  Sudden thud to scale 1.0 with strong overshoot.
  // 0.6–1.1    Stripe purple panel sweeps in (L→R).
  // 1.1–1.7    YourGPT shifts left, "×" + stripe slide in from right.
  // 1.7–2.7    Hold full Stripe lockup on purple.
  // 2.7–3.2    Paddle panel wipes up from the bottom over the Stripe one.
  //            Lockup is baked into the panel, so YourGPT × paddle rides
  //            the wipe and lands in the *exact same position* as Stripe.
  // 3.2–4.5    Hold YourGPT × paddle on Paddle slate-900.
  // 4.5–5.0    Razorpay panel wipes up from the bottom.
  // 5.0–6.2    Hold YourGPT × razorpay on Razorpay navy.
  // 6.2–6.7    Custom panel wipes up from the bottom (zinc-800 grey).
  // 6.7–7.9    Hold YourGPT × Custom — the "your stack too" beat.
  // 7.9–8.3    Synchronized exit wipe — all four panels' left edge
  //            advances rightward in unison (mirrors the original Stripe
  //            exit), clearing the canvas back to white.
  // 8.6–9.0    Sprite-level wrapper fade.
  const ygOpacity = localTime > 0 ? 1 : 0;
  const ygBumpP   = SHOT2_BUMP_EASE(clamp((localTime - 0.18) / 0.24, 0, 1));
  const ygScale   = 0.5 + (1 - 0.5) * ygBumpP;
  const bgIn      = SHOT2_PANEL_EASE(clamp((localTime - 0.6) / 0.5, 0, 1));
  const lockupP   = Easing.easeOutBack(clamp((localTime - 1.1) / 0.6, 0, 1));
  const paddleP   = SHOT2_PANEL_EASE(clamp((localTime - 2.7) / 0.5, 0, 1));
  const razorpayP = SHOT2_PANEL_EASE(clamp((localTime - 4.5) / 0.5, 0, 1));
  const customP   = SHOT2_PANEL_EASE(clamp((localTime - 6.2) / 0.5, 0, 1));
  const exitWipeP = SHOT2_PANEL_EASE(clamp((localTime - 7.9) / 0.4, 0, 1));

  // Right inset retreats during the Stripe entrance; left inset advances
  // during the synchronized exit. Same left-inset is applied to every
  // panel so they sweep off in unison, revealing the white wrapper.
  const stripeInsetR = 100 * (1 - bgIn);
  const exitInsetL   = 100 * exitWipeP;
  const stripeClip   = `inset(0 ${stripeInsetR}% 0 ${exitInsetL}%)`;
  // Dark-text clip — only meaningful while the Stripe panel is sweeping
  // across the white canvas. Once paddleP>0 the Paddle panel covers it.
  const darkEnterClip = `inset(0 0 0 ${100 - stripeInsetR}%)`;
  // Bottom-up wipes: top inset goes 100% → 0% as each panel rises.
  // Left inset is shared with the synchronized exit.
  const paddleClip   = `inset(${(1 - paddleP) * 100}% 0 0 ${exitInsetL}%)`;
  const razorpayClip = `inset(${(1 - razorpayP) * 100}% 0 0 ${exitInsetL}%)`;
  const customClip   = `inset(${(1 - customP) * 100}% 0 0 ${exitInsetL}%)`;

  // Slide-in offsets for the *animated* Stripe lockup. Paddle and Razorpay
  // use a static lockup at the lockupP=1 resting position so the wordmark
  // change reads as a clean swap, not a re-entry.
  const ygToCentre  = (1 - lockupP) * 180;
  const crossSlide  = (1 - lockupP) * 220;
  const stripeSlide = (1 - lockupP) * 440;

  const wordStyle = {
    fontWeight: 800,
    fontSize: 80,
    letterSpacing: '-0.03em',
    lineHeight: 1,
    fontFamily:
      'ui-rounded, "SF Pro Rounded", system-ui, -apple-system, "Segoe UI", sans-serif',
    color: 'currentColor',
  };

  // Animated lockup used for the Stripe entrance only.
  const Lockup = ({ color, clipPath, glow = false }) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
        color,
        clipPath,
        WebkitClipPath: clipPath,
        textShadow: glow ? '0 2px 18px rgba(0,0,0,0.18)' : 'none',
        pointerEvents: 'none',
      }}
    >
      <span
        style={{
          ...wordStyle,
          transform: `translate3d(${ygToCentre}px,0,0) scale(${ygScale})`,
          opacity: ygOpacity,
          transformOrigin: '50% 50%',
          willChange: 'transform, opacity',
        }}
      >
        YourGPT
      </span>
      <span
        style={{
          transform: `translate3d(${crossSlide}px,0,0)`,
          opacity: lockupP * 0.6,
          fontSize: 56,
          fontWeight: 300,
          color: 'currentColor',
          lineHeight: 1,
          willChange: 'transform, opacity',
        }}
        aria-hidden="true"
      >
        ×
      </span>
      <span
        style={{
          ...wordStyle,
          transform: `translate3d(${stripeSlide}px,0,0)`,
          opacity: lockupP,
          willChange: 'transform, opacity',
        }}
      >
        stripe
      </span>
    </div>
  );

  // Resting-state lockup baked into Paddle/Razorpay panels. Identical
  // geometry to the Stripe lockup at lockupP=1 so the swap stays planted.
  const StaticLockup = ({ color, wordmark, glow = false }) => (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
        color,
        textShadow: glow ? '0 2px 18px rgba(0,0,0,0.18)' : 'none',
        pointerEvents: 'none',
      }}
    >
      <span style={wordStyle}>YourGPT</span>
      <span
        style={{
          fontSize: 56,
          fontWeight: 300,
          color: 'currentColor',
          opacity: 0.6,
          lineHeight: 1,
        }}
        aria-hidden="true"
      >
        ×
      </span>
      <span style={wordStyle}>{wordmark}</span>
    </div>
  );

  return (
    // Pinned to light intentionally: the per-pixel contrast trick (dark
    // text revealed in the white strip ahead of the purple slab) only
    // reads correctly on a white canvas. Theme toggle bypasses this shot.
    <div
      className="theme absolute inset-0"
      style={{ background: '#ffffff', opacity: 1 - exit }}
    >
      {/* Stripe purple panel — sweeps in L→R, then sits full-bleed. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: STRIPE_PURPLE,
          clipPath: stripeClip,
          WebkitClipPath: stripeClip,
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.10)',
          willChange: 'clip-path',
        }}
      />

      {/* Dark lockup — only readable in the white strip ahead of the
          advancing purple edge during the Stripe entrance. */}
      <Lockup color="#0a0a0a" clipPath={darkEnterClip} />

      {/* Light Stripe lockup — clipped to the purple panel. */}
      <Lockup color="#ffffff" clipPath={stripeClip} glow />

      {/* Paddle panel — bottom-up wipe; lockup baked in so the wordmark
          rises with the bg. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: PADDLE_BG,
          clipPath: paddleClip,
          WebkitClipPath: paddleClip,
          willChange: 'clip-path',
        }}
      >
        <StaticLockup color={PADDLE_TEXT} wordmark="paddle" glow />
      </div>

      {/* Razorpay panel — same bottom-up wipe, on top of Paddle. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: RAZORPAY_BG,
          clipPath: razorpayClip,
          WebkitClipPath: razorpayClip,
          willChange: 'clip-path',
        }}
      >
        <StaticLockup color={RAZORPAY_TEXT} wordmark="razorpay" glow />
      </div>

      {/* Custom panel — neutral grey, reads as "your stack too". Same
          bottom-up wipe, sits on top of the partner stack. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: CUSTOM_BG,
          clipPath: customClip,
          WebkitClipPath: customClip,
          willChange: 'clip-path',
        }}
      >
        <StaticLockup color={CUSTOM_TEXT} wordmark="custom gateway" glow />
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 3 — Invoice retrieved. Single chat thread spanning two days. Bot
// returns an inline InvoiceCard. FlowFooter shows the underlying action.
// ════════════════════════════════════════════════════════════════════════════
// Shot3_ChatActions has been moved to ./chat-actions.jsx (re-exported at the
// top of this file). Kept the old Shot3_InvoiceDone below as legacy/standby.
export function Shot3_InvoiceDone() {
  return (
    <TitledShot
      title={<>Invoices — <span style={{ color: STRIPE_PURPLE }}>delivered in chat.</span></>}
      subtitle="Bot pulls the file. Customer never leaves the thread."
      contentMaxWidth={760}
    >
      <ChatWindow
        width={720}
        height={620}
        footer={<FlowFooter nodes={['Retrieve Customer Invoices']} />}
      >
        <UserMsg>When's my next charge?</UserMsg>
        <BotMsg>
          <span>
            <strong style={{ color: 'hsl(var(--primary))' }}>March 28</strong> — $29, Pro plan.
          </span>
        </BotMsg>

        <DateDivider label="Next day" />

        <UserMsg>Can you send me my last invoice?</UserMsg>
        <BotMsgFree>
          <Bubble tone="bot">Here it is — March, paid on the 2nd.</Bubble>
          <InvoiceCard month="March" amount="$29.00" paidOn="Mar 2" invoiceNo="INV-2841" />
        </BotMsgFree>
      </ChatWindow>
    </TitledShot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 6 — Hero category cards. Storyboard frame: title → 4 big card-boxes
// stagger in from below → dotted arrows draw down → bot bubble lands with
// the closing line. Same composition as Shot5's chip row, but bigger,
// slower, and framed as *categories* (Manage Subscription / Invoices /
// Refund / Cancellation) rather than the verb-chips Shot5 used.
// ════════════════════════════════════════════════════════════════════════════
const STRIPE_HERO_CARDS = [
  {
    label: 'Manage Subscription',
    sub: 'Pause · resume · switch plan',
    icon: 'reload',
    accent: 'hsl(231 100% 58%)',  // YourGPT primary
    tint:   'hsl(231 100% 96%)',
  },
  {
    label: 'Invoices',
    sub: 'Send · retrieve · history',
    icon: 'invoice',
    accent: STRIPE_PURPLE,
    tint:   'hsl(245 100% 96%)',
  },
  {
    label: 'Refund',
    sub: 'Find · process · confirm',
    icon: 'returnRequest',
    accent: 'hsl(142 70% 36%)',
    tint:   'hsl(142 60% 95%)',
  },
  {
    label: 'Cancellation',
    sub: 'Cancel · retain · win-back',
    icon: 'cancel',
    accent: 'hsl(0 78% 56%)',
    tint:   'hsl(0 78% 96%)',
  },
];

// Convergence arrows — geometry is deterministic (cards + landing pad sit at
// fixed coordinates inside the SVG viewBox), so we precompute once here using
// `perfect-arrows` and just animate the stroke-dash + arrowhead opacity at
// render time. Each card gets its own arrow with its own arrowhead — landing
// points are fanned across a short horizontal segment so the heads don't
// collide on a single pixel.
const SHOT6_ARROW_VIEW = { w: 1296, h: 140 };
const SHOT6_ARROWS = (() => {
  const cardCenters = [150, 482, 814, 1146];        // SVG-space x of each card
  const landCenter  = 648;
  // Spread the 4 landings: outer cards land further from center than inner.
  const landOffsets = [-58, -20, 20, 58];
  const endY = 124;
  return cardCenters.map((sx, i) => {
    const ex = landCenter + landOffsets[i];
    const [asx, asy, cx, cy, aex, aey, ae] = getArrow(sx, 0, ex, endY, {
      bow: 0.18,
      stretch: 0.30,
      stretchMin: 30,
      stretchMax: 220,
      padStart: 0,
      padEnd: 4,
      straights: false,
    });
    const chord = Math.hypot(aex - asx, aey - asy);
    return {
      d: `M ${asx},${asy} Q ${cx},${cy} ${aex},${aey}`,
      tipX: aex,
      tipY: aey,
      tipDeg: ae * 180 / Math.PI,
      L: chord * 1.20,
    };
  });
})();

const SHOT6_CARD_DELAY  = 0.55;
const SHOT6_CARD_STAGGER = 0.18;
const SHOT6_LAST_CARD_AT = SHOT6_CARD_DELAY + (STRIPE_HERO_CARDS.length - 1) * SHOT6_CARD_STAGGER;

// Channel carousel — the avatar disc next to the bubble cycles through
// YourGPT → WhatsApp → Telegram → Messenger → Slack to show the same
// chat experience landing on every channel. Each frame slides up out of
// the previous one's slot as the next slides in from below.
const SHOT6_CHANNELS = [
  { kind: 'yourgpt' },
  { kind: 'img', src: whatsappLogoUrl,  alt: 'WhatsApp'  },
  { kind: 'img', src: telegramLogoUrl,  alt: 'Telegram'  },
  { kind: 'img', src: messengerLogoUrl, alt: 'Messenger' },
  { kind: 'img', src: slackLogoUrl,     alt: 'Slack'     },
];

// ChannelDisc — only the YourGPT identity gets the gradient disc + halo
// (BotAvatarPrimary). Third-party brand SVGs already carry their own
// shape language (WhatsApp/Telegram/Messenger are full circles; Slack is
// a 4-color clover) so they render flat — no circular crop, no shadow.
function ChannelDisc({ ch, size }) {
  if (ch.kind === 'yourgpt') return <BotAvatarPrimary size={size} />;
  return (
    <img
      src={ch.src}
      alt={ch.alt}
      width={size}
      height={size}
      draggable={false}
      style={{ width: size, height: size, display: 'block' }}
    />
  );
}

// ChannelCarousel — sequential, non-overlapping slots. Per frame:
//   · Entrance (TR_IN):   slide up from below + scale 0.88 → 1.00 + fade in
//   · Hold:               sits centered, sharp
//   · Exit (TR_OUT):      scale 1.00 → 0.45 + blur 0 → 8 px + tiny lift +
//                         fade out — recedes "behind" the next arrival
// Previous frame fully exits before the next begins, so two logos are
// never on stage at once. Last frame holds indefinitely.
function ChannelCarousel({ localTime, startAt, slotDuration = 1.0, size = 72 }) {
  const TR_IN  = 0.32;
  const TR_OUT = 0.24;
  const HOLD   = Math.max(0, slotDuration - TR_IN - TR_OUT);
  const SLIDE_IN_PX = size + 38;
  const last = SHOT6_CHANNELS.length - 1;

  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {SHOT6_CHANNELS.map((ch, i) => {
        const tIn0    = startAt + i * slotDuration;
        const tIn1    = tIn0 + TR_IN;
        const tOut0   = tIn0 + TR_IN + HOLD;
        const tOut1   = tOut0 + TR_OUT;
        const isLast  = i === last;
        const exitOn  = isLast ? Infinity : tOut0;
        const exitEnd = isLast ? Infinity : tOut1;

        if (localTime < tIn0)     return null;
        if (localTime >= exitEnd) return null;

        let ty = 0, scale = 1, opacity = 1, blurPx = 0;
        if (localTime < tIn1) {
          const p = Easing.easeOutExpo((localTime - tIn0) / TR_IN);
          ty      = (1 - p) * SLIDE_IN_PX;
          scale   = 0.88 + 0.12 * p;
          opacity = p;
        } else if (localTime < exitOn) {
          // Held — sharp center, no transform
        } else {
          const p = Easing.easeInExpo((localTime - exitOn) / TR_OUT);
          ty      = -8  * p;
          scale   = 1   - 0.55 * p;
          opacity = 1   - p;
          blurPx  = 8   * p;
        }

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translateY(${ty}px) scale(${scale})`,
              transformOrigin: '50% 50%',
              opacity,
              filter: blurPx > 0.05 ? `blur(${blurPx}px)` : undefined,
              willChange: 'transform, opacity, filter',
            }}
          >
            <ChannelDisc ch={ch} size={size} />
          </div>
        );
      })}
    </div>
  );
}

function StripeHeroCard({ card, idx, localTime }) {
  const onAt = SHOT6_CARD_DELAY + idx * SHOT6_CARD_STAGGER;
  const p    = Easing.easeOutBack(clamp((localTime - onAt) / 0.55, 0, 1));
  return (
    <div
      className="squircle flex flex-col items-center justify-center text-center"
      style={{
        width: 300, height: 260,
        padding: '34px 26px 30px',
        background: 'hsl(var(--card))',
        borderRadius: 32,
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
        opacity: p,
        transform: `translateY(${(1 - p) * 40}px) scale(${0.92 + 0.08 * p})`,
        transformOrigin: '50% 80%',
        willChange: 'transform, opacity',
      }}
    >
      <span
        className="inline-flex items-center justify-center rounded-full"
        style={{
          width: 92, height: 92,
          background: card.tint,
          color: card.accent,
          marginBottom: 22,
        }}
      >
        <Icon name={card.icon} size={46} color={card.accent} strokeWidth={1.8} />
      </span>
      <span
        className="font-semibold"
        style={{
          fontSize: 26,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.02em',
          lineHeight: 1.2,
          marginBottom: 8,
        }}
      >
        {card.label}
      </span>
      <span
        className="text-body-sm"
        style={{
          color: 'hsl(var(--muted-foreground))',
          letterSpacing: '0.005em',
        }}
      >
        {card.sub}
      </span>
    </div>
  );
}

export function Shot6_ActionCatalog() {
  const { localTime, duration } = useSprite();
  const exit    = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);
  const headerP = Easing.easeOutExpo(clamp(localTime / 0.5, 0, 1));
  // Arrows start drawing once the last card has settled.
  const arrowsP  = Easing.easeOutExpo(
    clamp((localTime - (SHOT6_LAST_CARD_AT + 0.30)) / 0.55, 0, 1)
  );
  const bubbleP  = Easing.easeOutBack(
    clamp((localTime - (SHOT6_LAST_CARD_AT + 0.85)) / 0.55, 0, 1)
  );

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center"
      style={{ opacity: 1 - exit, padding: '60px 80px 50px' }}
    >
      {/* Title */}
      <h2
        className="font-bold text-center"
        style={{
          fontSize: 48,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.03em',
          lineHeight: 1.05,
          marginBottom: 36,
          opacity: headerP,
          transform: `translateY(${(1 - headerP) * 10}px)`,
        }}
      >
        Everything you can do.
      </h2>

      {/* Card row */}
      <div className="flex items-stretch justify-center" style={{ gap: 32 }}>
        {STRIPE_HERO_CARDS.map((c, i) => (
          <StripeHeroCard key={c.label} card={c} idx={i} localTime={localTime} />
        ))}
      </div>

      {/* Convergence arrows — geometry computed once via perfect-arrows
          (see SHOT6_ARROWS at module top). Per-arrow draw-on uses
          stroke-dashoffset; arrowheads fade in once each line is drawn. */}
      <svg
        width={SHOT6_ARROW_VIEW.w}
        height={SHOT6_ARROW_VIEW.h}
        viewBox={`0 0 ${SHOT6_ARROW_VIEW.w} ${SHOT6_ARROW_VIEW.h}`}
        fill="none" aria-hidden="true"
        style={{ marginTop: 22, marginBottom: 10 }}
      >
        {SHOT6_ARROWS.map((a, i) => {
          const localP  = clamp((arrowsP * 1.25) - i * 0.05, 0, 1);
          const headFade = clamp((localP - 0.85) / 0.15, 0, 1);
          return (
            <g key={i} opacity={0.6}>
              <path
                d={a.d}
                stroke="hsl(var(--muted-foreground))"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
                strokeDasharray={`${a.L} ${a.L}`}
                strokeDashoffset={a.L * (1 - localP)}
              />
              <g
                transform={`translate(${a.tipX} ${a.tipY}) rotate(${a.tipDeg})`}
                style={{ opacity: headFade }}
              >
                <path
                  d="M -9,-5 L 0,0 L -9,5"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Bot bubble landing pad */}
      <div
        className="flex items-center gap-5"
        style={{
          opacity: bubbleP,
          transform: `scale(${0.9 + 0.1 * bubbleP})`,
          transformOrigin: '50% 50%',
        }}
      >
        <ChannelCarousel
          localTime={localTime}
          startAt={SHOT6_LAST_CARD_AT + 0.85}
          slotDuration={1.0}
          size={72}
        />
        <div
          className="squircle inline-flex items-center"
          style={{
            ...PILL_SQUIRCLE,
            padding: '22px 32px',
            background: 'hsl(var(--card))',
            color: 'hsl(var(--foreground))',
            border: '1px solid hsl(var(--border))',
            boxShadow: 'var(--shadow-md), var(--rim-light)',
          }}
        >
          <span
            className="font-semibold"
            style={{ fontSize: 32, letterSpacing: '-0.02em', lineHeight: 1.15 }}
          >
            All from chat.
          </span>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// SplitTextLine — GSAP SplitText splits the text into chars/words/lines and
// runs a `from()` tween. The tween is built once on mount and paused; we then
// scrub it with `tl.seek(localTime - appearAt)` so the animation stays in sync
// with the Stage's scrubbable timeline (no React state, no triggers).
//
// Driven by useSprite, so it works the same as every other animated atom in
// this project — but the actual motion (chars, words, line rotations) is
// expressed in GSAP's tween language, which is what the user shared as the
// reference syntax (gsap.from(split.chars, { x: 150, opacity: 0, … })).
// ════════════════════════════════════════════════════════════════════════════
function SplitTextLine({
  children,
  appearAt = 0,
  type = 'chars',
  from = { x: 150, opacity: 0 },
  duration = 0.7,
  ease = 'power4.out',
  stagger = 0.04,
  className = '',
  style,
  exitAt,
}) {
  const { localTime } = useSprite();
  const ref = React.useRef(null);
  const animRef = React.useRef(null);

  React.useLayoutEffect(() => {
    if (!ref.current) return;
    const split = new SplitText(ref.current, { type });
    const targets = split[type];
    const tl = gsap.timeline({ paused: true });
    tl.from(targets, { ...from, duration, ease, stagger });
    animRef.current = { tl, split };
    return () => {
      tl.kill();
      split.revert();
    };
  }, []);

  React.useLayoutEffect(() => {
    if (!animRef.current) return;
    const t = Math.max(0, localTime - appearAt);
    const tl = animRef.current.tl;
    tl.seek(Math.min(t, tl.duration()));
  });

  // Optional fade-out controlled by useSprite localTime — independent of the
  // GSAP tween. Lets the scene exit cleanly without unmounting mid-motion.
  const exit = exitAt != null
    ? Easing.easeInQuad(clamp((localTime - exitAt) / 0.4, 0, 1))
    : 0;

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: 1 - exit,
        transform: `translateY(${exit * -8}px)`,
        willChange: exit > 0 ? 'transform, opacity' : undefined,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Outro Pre-headline — "Many queries, every flavour"
// Six composer pills land one after another via GSAP chars-slide animation.
// Each pill carries a different brand-coloured send button so the
// composition reads as "lots of different actions can run through chat" at a
// glance — without us having to spell that out anywhere.
// ════════════════════════════════════════════════════════════════════════════

// Each pill lands at its own scattered (x, y) on the canvas, types its
// text, and then its send button morphs into a green check — so the
// gallery reads as "many different asks, each one resolved in chat".
// Timings are sequenced so pill N's check appears just before pill N+1
// starts typing — like a stage filling up with happy little ✓s.
const SHOWCASE_QUERIES = [
  { text: "Switch to monthly billing",  sendColor: '#22c55e', seed: 'Maya',   x: '6%',  y: '12%', rot: -2.5, appearAt: 0.00, checkAt: 0.75 },
  { text: "Cancel my subscription",     sendColor: '#ef4444', seed: 'Diego',  x: '52%', y: '6%',  rot:  1.8, appearAt: 0.55, checkAt: 1.30 },
  { text: "Send last month's invoice",  sendColor: '#3b82f6', seed: 'Emma',  x: '10%', y: '44%', rot:  1.2, appearAt: 1.10, checkAt: 1.85 },
  { text: "Refund my last charge",      sendColor: '#f97316', seed: 'Theo',   x: '54%', y: '50%', rot: -1.6, appearAt: 1.65, checkAt: 2.40 },
  { text: "Pause my plan for a month",  sendColor: '#a855f7', seed: 'Kenji',  x: '26%', y: '78%', rot:  0.6, appearAt: 2.20, checkAt: 2.95 },
];

function ShowcaseComposerPill({ query, sendColor, seed, position, appearAt, checkAt, exitAt }) {
  const { localTime } = useSprite();

  // Pop entrance — fade + slight scale-up with overshoot.
  const enter = Easing.easeOutBack(clamp((localTime - appearAt) / 0.45, 0, 1));

  // Send → green check morph. Cross-fades the two icons and tweens the
  // background colour from the pill's brand send hue to a confident green.
  const checkP = Easing.easeOutQuad(clamp((localTime - checkAt) / 0.32, 0, 1));
  const checkPop = Easing.easeOutBack(clamp((localTime - checkAt) / 0.4, 0, 1));

  // Signature exit — easeInQuad over ~0.5s, lift + fade. Same voice as
  // Scene_Intro / StaggeredHeadline.
  const exit = exitAt != null
    ? Easing.easeInQuad(clamp((localTime - exitAt) / 0.5, 0, 1))
    : 0;

  // Lerp send colour → green for the button background.
  const lerpHex = (a, b, t) => {
    const ah = a.replace('#', ''), bh = b.replace('#', '');
    const ar = parseInt(ah.slice(0, 2), 16), ag = parseInt(ah.slice(2, 4), 16), ab = parseInt(ah.slice(4, 6), 16);
    const br = parseInt(bh.slice(0, 2), 16), bg = parseInt(bh.slice(2, 4), 16), bb = parseInt(bh.slice(4, 6), 16);
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl = Math.round(ab + (bb - ab) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  };
  const buttonBg = lerpHex(sendColor, '#16a34a', checkP);

  return (
    <div
      className="flex items-center gap-4 absolute"
      style={{
        left: position.x,
        top: position.y,
        width: 560,
        opacity: enter * (1 - exit),
        transform: `rotate(${position.rot}deg) translateY(${(1 - enter) * 14 - exit * 12}px) scale(${0.94 + enter * 0.06})`,
        willChange: 'transform, opacity',
      }}
    >
      <LocalAvatar seed={seed} size={56} bg="#eef0f4" />

      <div
        className="flex items-center gap-3 rounded-full flex-1"
        style={{
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          padding: '14px 14px 14px 26px',
          boxShadow:
            '0 1px 2px hsl(0 0% 0% / 0.05), 0 10px 28px hsl(240 10% 20% / 0.10)',
        }}
      >
        <SplitTextLine
          appearAt={appearAt + 0.15}
          type="chars"
          from={{ opacity: 0 }}
          duration={0.18}
          ease="power1.out"
          stagger={0.035}
          className="text-body-lg flex-1"
          style={{ letterSpacing: '-0.005em', whiteSpace: 'nowrap', overflow: 'hidden' }}
        >
          {query}
        </SplitTextLine>

        {/* Smiley reaction stub — keeps composer anatomy honest */}
        <span
          className="flex items-center justify-center rounded-full"
          style={{
            width: 36, height: 36,
            color: 'hsl(var(--muted-foreground))',
            border: '1.5px solid hsl(var(--muted-foreground) / 0.4)',
            flexShrink: 0,
          }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9" />
            <path d="M9 10h.01M15 10h.01" />
            <path d="M9 14.5c1 1 2 1.5 3 1.5s2-.5 3-1.5" />
          </svg>
        </span>

        {/* Send → check morph button. Colour tweens send-hue → green and
            the two icons cross-fade with a tiny overshoot pop on the check. */}
        <span
          className="flex items-center justify-center rounded-full relative"
          style={{
            width: 44, height: 44,
            background: buttonBg,
            backgroundImage:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0))',
            color: '#fff',
            flexShrink: 0,
            boxShadow:
              'inset 0 1px 0 rgba(255, 255, 255, 0.18), 0 1px 2px rgba(0, 0, 0, 0.10)',
          }}
        >
          {/* Send arrow — fades and shrinks out as the check arrives */}
          <svg
            width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"
            style={{
              position: 'absolute',
              opacity: 1 - checkP,
              transform: `scale(${1 - checkP * 0.4})`,
            }}
          >
            <path d="M12 19V5" />
            <path d="M5 12l7-7 7 7" />
          </svg>
          {/* Green check — pops in with overshoot */}
          <svg
            width="22" height="22" viewBox="0 0 24 24" fill="none"
            stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
            style={{
              position: 'absolute',
              opacity: checkP,
              transform: `scale(${0.4 + checkPop * 0.7})`,
            }}
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </span>
      </div>
    </div>
  );
}

export function Scene_QueriesShowcase() {
  const { duration } = useSprite();
  // Start exit fade ~0.5s before the sprite ends so the cut to the next
  // sprite isn't a hard jump.
  const exitAt = duration - 0.5;
  return (
    <ShotFrame>
      <div className="relative" style={{ width: '100%', height: '100%', minHeight: 920 }}>
        {SHOWCASE_QUERIES.map((q, i) => (
          <ShowcaseComposerPill
            key={i}
            query={q.text}
            sendColor={q.sendColor}
            seed={q.seed}
            position={{ x: q.x, y: q.y, rot: q.rot }}
            appearAt={q.appearAt}
            checkAt={q.checkAt}
            exitAt={exitAt}
          />
        ))}
      </div>
    </ShotFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Outro Headline — "Every Billing action / handled in chat."
// Uses the same StaggeredHeadline engine as Scene_Intro / IntroOutro: each
// word lands one-by-one with easeOutExpo (translateY 18 → 0, opacity 0 → 1)
// so the headline shares the rest of the piece's voice instead of standing
// out as a 3D flip.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_AllHandled() {
  const { duration } = useSprite();
  const exitAt = duration - 0.5;
  return (
    <ShotFrame>
      <StaggeredHeadline
        startAt={0.05}
        exitAt={exitAt}
        typeClass="text-display font-semibold"
        lines={[
          [
            { text: 'Every',   delay: 0.00 },
            { text: 'Billing', delay: 0.10 },
            { text: 'action,', delay: 0.20 },
          ],
          [
            { text: 'handled', delay: 0.40 },
            { text: 'in',      delay: 0.50 },
            { text: 'chat.',   delay: 0.60 },
          ],
        ]}
      />
    </ShotFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_BillingReveal — succeeds Scene_AllHandled. Mirrors the reference
// (xdownloader 57-58 s "Billing that just works"):
//   1. "Billing" lands HUGE in canvas center (~168 px, dark foreground)
//   2. holds for a beat, then GSAP Flip morphs the SAME span back to its
//      sentence position + size (~84 px). One DOM element, one transform —
//      no clipping, no dual-element crossfade.
//   3. tail words ("management,", "simple.") stagger in to complete line 1
//   4. subtitle "With YourGPT AI Chatbot." fades in below
// ════════════════════════════════════════════════════════════════════════════
const BILLING_HERO_HOLD = 0.55;       // huge "Billing" stays put until this localTime
const BILLING_MORPH_DUR = 0.75;       // duration of the Flip morph
const BILLING_TAIL_START = BILLING_HERO_HOLD + BILLING_MORPH_DUR + 0.10;

export function Scene_BillingReveal() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  const billingRef = React.useRef(null);
  const flipRef    = React.useRef(null);

  // Build the Flip tween once on mount: capture the HERO pose state, restore
  // the natural sentence pose, then Flip.from() returns a paused tween whose
  // playhead 0 = hero, playhead duration = sentence. We .seek() this from
  // localTime so the morph stays scrubbable with the Stage timeline.
  React.useLayoutEffect(() => {
    const el = billingRef.current;
    if (!el) return;

    const originalCss = el.style.cssText;

    // Apply hero pose: pop out of flow, center on the canvas, blow up font.
    el.style.cssText = `
      position: absolute;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);
      font-size: 168px;
      letter-spacing: -0.05em;
      line-height: 1;
      z-index: 5;
    `;

    const state = Flip.getState(el);

    // Snap back to the natural sentence pose.
    el.style.cssText = originalCss;

    // No `absolute: true` — when scrubbing (paused tween + .seek) GSAP never
    // runs the post-tween cleanup that would re-flow the element, so it would
    // stay absolutely-positioned and the tail words would collapse onto its
    // slot. Keeping Billing in flow lets siblings sit next to its 84-px box;
    // the visual scale-up to 168 px overflows its box but tail words have
    // opacity 0 during the hero hold, so the visual overlap is invisible.
    const tween = Flip.from(state, {
      duration: BILLING_MORPH_DUR,
      ease: 'power3.inOut',
      paused: true,
      scale: true,
    });
    flipRef.current = tween;

    return () => {
      tween.kill();
      flipRef.current = null;
    };
  }, []);

  // Scrub the Flip tween from localTime. Before BILLING_HERO_HOLD the tween
  // sits at playhead 0 (hero pose); after HERO_HOLD + MORPH_DUR it sits at
  // the end (sentence pose).
  React.useLayoutEffect(() => {
    const tween = flipRef.current;
    if (!tween) return;
    const t = clamp(localTime - BILLING_HERO_HOLD, 0, tween.duration());
    tween.seek(t);
  });

  // Tail words + subtitle (independent of Flip, plain time-driven fades)
  const TAIL_STAGGER = 0.16;
  const tailWords    = ['made', 'simple'];
  const subtitleAt   = BILLING_TAIL_START + tailWords.length * TAIL_STAGGER + 0.10;
  const subtitleP    = Easing.easeOutExpo(clamp((localTime - subtitleAt) / 0.42, 0, 1));

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ opacity: 1 - exit }}
    >
      <div
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 22,
        }}
      >
        <h2
          className="font-semibold"
          style={{
            fontSize: 84,
            letterSpacing: '-0.035em',
            lineHeight: 1.08,
            textAlign: 'center',
            whiteSpace: 'nowrap',
            color: 'hsl(var(--muted-foreground))',
          }}
        >
          <span
            ref={billingRef}
            style={{
              display: 'inline-block',
              color: 'hsl(var(--foreground))',
            }}
          >
            Billings
          </span>
          {tailWords.map((w, i) => {
            const at = BILLING_TAIL_START + i * TAIL_STAGGER;
            const p  = Easing.easeOutExpo(clamp((localTime - at) / 0.34, 0, 1));
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  marginLeft: '0.32em',
                  opacity: p,
                  transform: `translateY(${(1 - p) * 10}px)`,
                }}
              >
                {w}
              </span>
            );
          })}
        </h2>

        <p
          className="font-semibold"
          style={{
            fontSize: 84,
            fontWeight: 600,
            color: 'hsl(var(--muted-foreground))',
            letterSpacing: '-0.035em',
            lineHeight: 1.08,
            whiteSpace: 'nowrap',
            opacity: subtitleP,
            transform: `translateY(${(1 - subtitleP) * 10}px)`,
          }}
        >
          with{' '}
          <span style={{ color: 'hsl(var(--foreground))' }}>
            YourGPT AI Chatbot
          </span>
        </p>
      </div>
    </div>
  );
}
