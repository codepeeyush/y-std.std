// Chat-actions shot — used by Shot3 in stripe-actions. Four stacked
// scenarios that reuse the shared chat atoms from @lib/chat-bubbles. Only
// the brand-specific bits (StripeLogo, SubscriptionCard, InvoiceCard,
// SuccessCard) live here; everything else (ChatRow, ChatScene, BotMessage,
// UserBubble, ChatChips, BotAvatar, Lift, AvatarSpacer, PRIMARY_SURFACE,
// CARD_SHELL) is shared. Action pills here are inline — passed to BotMessage
// via `pillAppearAt`/`pillName`/`pillLogo` so the pill sits above its
// matching bot bubble inside one row, sharing the bot avatar.
//
//   • Scene A — Maya: subscription enquiry → SubscriptionCard
//   • Scene B — Maya: upgrade flow with conversational chips
//   • Scene C — Diego: invoice
//   • Scene D — Emma: refund

import React from 'react';
import {
  ChatScene,
  ChatRow,
  AvatarSpacer,
  BotMessage,
  UserBubble,
  VarPill,
  ChatChips,
  CARD_SHELL,
} from '@shared/components/chat-bubbles';

// ════════════════════════════════════════════════════════════════════════════
// Brand-specific — Stripe logo disc used in the ActionPill.
// ════════════════════════════════════════════════════════════════════════════
function StripeLogo({ size = 26 }) {
  return (
    <div
      className="flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size, height: size,
        background: '#635BFF',
        color: '#fff',
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        fontWeight: 800,
        fontSize: size * 0.6,
        letterSpacing: '-0.06em',
      }}
    >S</div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Cards — Stripe-themed result cards for the chat scenarios.
// ════════════════════════════════════════════════════════════════════════════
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
          }}>$14.00 USD</div>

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
            23 Apr, 2025 – 23 May, 2025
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
          <span style={{ fontWeight: 500 }}>Hobby plan</span>
          <span style={{ color: 'hsl(var(--muted-foreground))' }}>×1</span>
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
          View receipt
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </div>
      </div>
    </ChatRow>
  );
}

function InvoiceCard({ appearAt, disappearAt }) {
  const ROW_LABEL = {
    color: 'hsl(var(--muted-foreground))',
    letterSpacing: '-0.005em',
  };
  const ROW_VAL = {
    fontWeight: 600,
    letterSpacing: '-0.005em',
  };
  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<AvatarSpacer />}
      maxWidth="88%"
      stretch
    >
      <div style={{ ...CARD_SHELL, width: '100%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div className="text-label font-semibold uppercase" style={{
              color: 'hsl(var(--muted-foreground))', letterSpacing: '0.08em',
            }}>Invoice</div>
            <div className="text-body" style={{
              fontWeight: 700, letterSpacing: '-0.02em', marginTop: 2,
            }}>March 2026</div>
          </div>
          <span className="text-label font-bold uppercase" style={{
            background: 'hsl(var(--success) / 0.14)',
            color: 'hsl(var(--success))',
            padding: '4px 12px',
            borderRadius: 999,
            letterSpacing: '0.06em',
            boxShadow: 'inset 0 0 0 1px hsl(var(--success) / 0.25)',
          }}>Paid</span>
        </div>

        <div style={{
          marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10,
          paddingTop: 16, borderTop: '1px solid hsl(var(--border))',
        }}>
          <div className="text-body-sm" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={ROW_LABEL}>Amount</span>
            <span style={ROW_VAL}>$14.00 USD</span>
          </div>
          <div className="text-body-sm" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={ROW_LABEL}>Paid on</span>
            <span style={ROW_VAL}>Mar 2, 2026</span>
          </div>
          <div className="text-body-sm" style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={ROW_LABEL}>Reference</span>
            <span style={{ ...ROW_VAL, fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 14 }}>INV-2841</span>
          </div>
        </div>

        <button style={{
          marginTop: 18, width: '100%',
          background: 'hsl(var(--muted) / 0.5)',
          color: 'hsl(var(--foreground))',
          border: '1px solid hsl(var(--border))',
          borderRadius: 12, padding: '12px 18px',
          fontSize: 15, fontWeight: 600, letterSpacing: '-0.005em',
          cursor: 'default', display: 'flex',
          alignItems: 'center', justifyContent: 'center', gap: 8,
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4v12" />
            <path d="M6 12l6 6 6-6" />
            <path d="M5 20h14" />
          </svg>
          Download PDF
        </button>
      </div>
    </ChatRow>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot3_ChatActions — the whole 4-scenario sequence.
// ════════════════════════════════════════════════════════════════════════════
export function Shot3_ChatActions() {
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0 overflow-hidden"

    >
      <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
        {/* Scene A — Maya: subscription enquiry */}
        <ChatScene appearAt={0.0} disappearAt={3.7} zIndex={1}>
          <UserBubble appearAt={0.3} seed="Maya">
            What plan am I subscribed to?
          </UserBubble>
          <BotMessage
            appearAt={1.4}
            pillAppearAt={0.55}
            pillName="retrieve_subscription"
            pillLogo={<StripeLogo />}
          >
            You are currently subscribed to this plan:
          </BotMessage>
          <SubscriptionCard appearAt={1.9} />
        </ChatScene>

        {/* Scene B — Maya: upgrade flow with conversational chips.
            Starts as Scene A is already wiping out (0.05s gap) for a
            snappy hand-off. */}
        <ChatScene appearAt={3.75} disappearAt={11.5} zIndex={2}>
          <UserBubble appearAt={4.4} seed="Maya">
            I want to upgrade my plan
          </UserBubble>
          <BotMessage
            appearAt={5.2}
            pillAppearAt={4.65}
            pillName="list_subscription_plans"
            pillLogo={<StripeLogo />}
          >
            Let me show you the available plans you can choose from:
          </BotMessage>
          <ChatChips
            appearAt={5.7}
            selectedAt={6.9}
            selectedIndex={0}
            options={[
              { label: 'Standard', price: '$150/mo' },
              { label: 'Pro', price: '$500/mo' },
            ]}
          />
          <UserBubble appearAt={7.2} seed="Maya">Standard</UserBubble>
          <BotMessage appearAt={7.6}>
            Confirm upgrade to <VarPill>Standard</VarPill> for{' '}
            <VarPill>$150/mo</VarPill>?
          </BotMessage>
          <ChatChips
            appearAt={8.1}
            selectedAt={9.1}
            selectedIndex={0}
            options={[
              { label: 'Yes, upgrade' },
              { label: 'Cancel' },
            ]}
          />
          <UserBubble appearAt={9.4} seed="Maya">Yes, upgrade</UserBubble>
          <BotMessage
            appearAt={10.1}
            pillAppearAt={9.6}
            pillName="update_subscription"
            pillLogo={<StripeLogo />}
          >
            Done — your plan has been upgraded from <VarPill>Hobby</VarPill> to{' '}
            <VarPill>Standard</VarPill>. The new <VarPill>$150/mo</VarPill> rate
            starts on your next billing cycle.
          </BotMessage>
        </ChatScene>

        {/* Scene C — Diego: invoice. Tight 0.05s gap after Scene B. */}
        <ChatScene appearAt={11.55} disappearAt={15.2} zIndex={3}>
          <UserBubble appearAt={12.4} seed="Diego">
            Send me my last invoice
          </UserBubble>
          <BotMessage
            appearAt={13.5}
            pillAppearAt={12.65}
            pillName="retrieve_customer_invoices"
            pillLogo={<StripeLogo />}
          >
            Here it is — your <VarPill>March</VarPill> invoice for{' '}
            <VarPill>$14.00</VarPill>, sent to <VarPill>jordan@skybook.app</VarPill>.
          </BotMessage>
          <InvoiceCard appearAt={14.1} />
        </ChatScene>

        {/* Scene D — Emma: refund (last scene, persists to end).
            Tight 0.05s gap after Scene C. */}
        <ChatScene appearAt={15.25} zIndex={4}>
          <UserBubble appearAt={16.0} seed="Emma">
            I was charged twice last month. Refund the extra one.
          </UserBubble>
          <BotMessage
            appearAt={17.1}
            pillAppearAt={16.25}
            pillName="create_refund"
            pillLogo={<StripeLogo />}
          >
            I see it — <VarPill>$29 refunded</VarPill>. It'll show in your
            account in <VarPill>5–10 business days</VarPill>. Reference{' '}
            <VarPill>REF_91A2</VarPill>.
          </BotMessage>
        </ChatScene>
      </div>
    </div>
  );
}
