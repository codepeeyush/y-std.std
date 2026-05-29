// Chat-actions shot — used by Shot3 in razorpay-actions. Three stacked
// Razorpay scenarios sharing the chat scaffolding from @lib/chat-bubbles.
// Only the brand-specific bits (RazorpayLogo, PaymentLinkCard,
// SubscriptionCard) live here.
//
//   • Scene A — Emma: Vitamin C serum → ₹899 payment link → approved
//   • Scene B — Olivia: monthly Essentials box subscription status
//   • Scene C — Emma, a week later: ₹899 refund

import React from 'react';
import {
  ChatScene,
  ChatRow,
  AvatarSpacer,
  BotAvatar,
  BotMessage,
  UserBubble,
  VarPill,
  CARD_SHELL,
} from '@shared/components/chat-bubbles';
import razorpayLogoUrl from '@assets/third-party-svg-logos/billing/razorpay/razorpay.svg';

// Razorpay brand navy. Used on the RazorpayMark + the PaymentLinkCard hero.
const RAZORPAY_NAVY = '#0C2451';
const RAZORPAY_NAVY_DEEP = '#061533';

// ════════════════════════════════════════════════════════════════════════════
// Brand-specific — Razorpay logo disc used in the ActionPill.
// ════════════════════════════════════════════════════════════════════════════
function RazorpayLogo({ size = 26 }) {
  return (
    <div
      className="flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size, height: size,
        background: '#ffffff',
        border: `1px solid ${RAZORPAY_NAVY}33`,
      }}
    >
      <img
        src={razorpayLogoUrl}
        alt="Razorpay"
        width={Math.round(size * 0.62)}
        height={Math.round(size * 0.62)}
        style={{ display: 'block' }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Cards — Razorpay-themed result cards.
// ════════════════════════════════════════════════════════════════════════════
function PaymentLinkCard({
  appearAt, disappearAt,
  amount = '₹899',
  methods = 'UPI · Cards · Netbanking',
  pillAppearAt, pillName, pillLogo, pillEndAt,
}) {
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
      <div
        style={{
          ...CARD_SHELL,
          padding: 0,
          width: '100%',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '22px 24px 18px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <div className="text-label font-semibold uppercase" style={{
              color: 'hsl(var(--muted-foreground))', letterSpacing: '0.08em',
            }}>Payment Link</div>
            <div
              style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: `${RAZORPAY_NAVY}14`,
                border: `1px solid ${RAZORPAY_NAVY}33`,
                color: RAZORPAY_NAVY_DEEP,
                padding: '4px 10px',
                borderRadius: 999,
                fontSize: 13,
                fontWeight: 600,
                letterSpacing: '-0.005em',
              }}
            >
              <img
                src={razorpayLogoUrl}
                alt="Razorpay"
                width={14}
                height={14}
                style={{ display: 'block' }}
              />
              Razorpay
            </div>
          </div>

          <div style={{
            marginTop: 14,
            fontSize: 36,
            fontWeight: 800,
            letterSpacing: '-0.03em',
            lineHeight: 1.05,
            color: RAZORPAY_NAVY_DEEP,
          }}>
            Pay {amount}
          </div>

          <div style={{
            marginTop: 8,
            color: 'hsl(var(--muted-foreground))',
            fontSize: 16,
            letterSpacing: '-0.005em',
          }}>
            {methods}
          </div>
        </div>

        <div style={{
          margin: '0 24px',
          borderTop: '1.5px dashed hsl(var(--border))',
        }} />

        <div style={{
          background: RAZORPAY_NAVY,
          backgroundImage:
            'linear-gradient(180deg, rgba(255, 255, 255, 0.10), rgba(255, 255, 255, 0))',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          fontSize: 16,
          fontWeight: 700,
          color: '#ffffff',
          letterSpacing: '-0.005em',
        }}>
          Pay {amount}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </ChatRow>
  );
}

function SubscriptionCard({ appearAt, disappearAt }) {
  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<AvatarSpacer />}
      maxWidth="88%"
      stretch
    >
      <div
        style={{
          ...CARD_SHELL,
          padding: 0,
          width: '100%',
          overflow: 'hidden',
        }}
      >
        <div style={{ padding: '22px 24px 20px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}>
            <span style={{
              background: 'hsl(var(--success) / 0.12)',
              color: 'hsl(var(--success))',
              padding: '4px 14px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '-0.005em',
              boxShadow: 'inset 0 0 0 1px hsl(var(--success) / 0.30)',
            }}>Active</span>
            <span style={{
              width: 30, height: 30,
              borderRadius: 999,
              border: '1px solid hsl(var(--border))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'hsl(var(--muted-foreground))',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </span>
          </div>

          <div style={{
            marginTop: 16,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            lineHeight: 1.1,
          }}>₹1,499</div>

          <div style={{
            marginTop: 8,
            display: 'flex', alignItems: 'center', gap: 10,
            color: 'hsl(var(--muted-foreground))',
            fontSize: 16,
            letterSpacing: '-0.005em',
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2.5" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            Next charge · Apr 28, 2026
          </div>
        </div>

        <div style={{
          margin: '0 24px',
          borderTop: '1.5px dashed hsl(var(--border))',
        }} />

        <div style={{
          padding: '18px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 17,
          letterSpacing: '-0.005em',
        }}>
          <span style={{ fontWeight: 500 }}>Essentials box</span>
          <span style={{ color: 'hsl(var(--muted-foreground))' }}>monthly</span>
        </div>

        <div style={{
          background: 'hsl(var(--muted))',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          fontSize: 16,
          fontWeight: 600,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.005em',
        }}>
          View subscription
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </ChatRow>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot3_ChatActions — three Razorpay scenarios (Olivia Skincare D2C):
//   A — Emma: Vitamin C serum → ₹899 payment link (UPI · Cards · Netbanking)
//   B — Olivia: monthly Essentials box subscription status
//   C — Emma, a week later: ₹899 refund
// ════════════════════════════════════════════════════════════════════════════
export function Shot3_ChatActions() {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 overflow-hidden"
      data-theme="light"
    >
      <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
        {/* Scene A — Emma: Vitamin C serum → payment link → approved */}
        <ChatScene appearAt={0.0} disappearAt={6.8} zIndex={1}>
          <UserBubble appearAt={0.3} seed="Emma">
            How much is the Vitamin C serum?
          </UserBubble>
          <BotMessage
            appearAt={1.4}
            pillAppearAt={0.55}
            pillName="create_order"
            pillLogo={<RazorpayLogo />}
          >
            <VarPill>₹899</VarPill>. Send you a payment link?
          </BotMessage>
          <UserBubble appearAt={2.4} seed="Emma">
            Yes
          </UserBubble>
          <PaymentLinkCard
            appearAt={3.5}
            amount="₹899"
            methods="UPI · Cards · Netbanking"
            pillAppearAt={2.65}
            pillName="create_payment_link"
            pillLogo={<RazorpayLogo />}
          />
        </ChatScene>

        {/* Scene B — Olivia: monthly Essentials box subscription status */}
        <ChatScene appearAt={7.3} disappearAt={12.6} zIndex={2}>
          <UserBubble appearAt={7.8} seed="Olivia">
            When's my next monthly box coming?
          </UserBubble>
          <BotMessage
            appearAt={9.0}
            pillAppearAt={8.05}
            pillName="fetch_all_subscriptions"
            pillLogo={<RazorpayLogo />}
          >
            <VarPill>April 28</VarPill> — we've charged{' '}
            <VarPill>₹1,499</VarPill> for your Essentials box. Shipping{' '}
            <VarPill>April 30</VarPill>.
          </BotMessage>
          <SubscriptionCard appearAt={9.9} />
        </ChatScene>

        {/* Scene C — Emma, a week later: refund (last scene, persists to end) */}
        <ChatScene appearAt={13.1} zIndex={3}>
          <UserBubble appearAt={13.7} seed="Emma">
            The serum didn't work for me. Refund please.
          </UserBubble>
          <BotMessage
            appearAt={15.5}
            pillAppearAt={14.0}
            pillName="create_refund"
            pillLogo={<RazorpayLogo />}
          >
            Sorry to hear that. <VarPill>₹899 refunded</VarPill> — hits your
            account in <VarPill>5–7 days</VarPill>.
          </BotMessage>
        </ChatScene>
      </div>
    </div>
  );
}
