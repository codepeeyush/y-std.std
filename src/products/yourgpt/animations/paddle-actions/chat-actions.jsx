// Chat-actions shot — used by Shot3 in paddle-actions. Three Paddle beats
// (pause offer / status check / resume) sharing chat scaffolding from
// @lib/chat-bubbles. Only the brand-specific bits (PaddleLogo,
// PausedCard, ResumedCard) live here.
//
//   • Scene A — Maya: cancel intent → bot offers pause → user picks Pause
//   • Scene B — Diego: status check (tight, single line)
//   • Scene C — Maya, weeks later: resumes subscription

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

const PADDLE_YELLOW = '#FDDD35';

// ════════════════════════════════════════════════════════════════════════════
// Brand-specific — Paddle "P" mark used in the ActionPill.
// ════════════════════════════════════════════════════════════════════════════
function PaddleLogo({ size = 26 }) {
  return (
    <span
      className="flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size, height: size,
        background: '#0a0a0a',
        flexShrink: 0,
      }}
    >
      <svg width={size * 0.65} height={size * 0.65} viewBox="0 0 24 24" fill={PADDLE_YELLOW} aria-hidden="true">
        <path d="M2.363 7.904v.849a3.95 3.95 0 0 1 3.65 2.425c.198.476.3.987.299 1.502h.791c0-1.04.416-2.037 1.157-2.772a3.962 3.962 0 0 1 2.792-1.149V7.91a3.959 3.959 0 0 1-3.65-2.425 3.893 3.893 0 0 1-.299-1.502h-.791c0 1.04-.416 2.037-1.157 2.772a3.96 3.96 0 0 1-2.792 1.149M13.105 2.51H6.312V0h6.793c4.772 0 8.532 3.735 8.532 8.314 0 4.58-3.76 8.314-8.532 8.314H9.156V24H6.312v-9.882h6.793c3.319 0 5.688-2.352 5.688-5.804 0-3.451-2.37-5.804-5.688-5.804" />
      </svg>
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Cards — Paddle-themed paused / resumed status cards.
// ════════════════════════════════════════════════════════════════════════════
function PausedCard({ appearAt, disappearAt }) {
  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<AvatarSpacer />}
      maxWidth="88%"
      stretch
    >
      <div style={{
        ...CARD_SHELL,
        padding: 0,
        width: '100%',
        overflow: 'hidden',
      }}>
        <div style={{ padding: '22px 24px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{
              background: 'hsl(var(--muted))',
              color: 'hsl(var(--muted-foreground))',
              padding: '4px 14px',
              borderRadius: 999,
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: '-0.005em',
              boxShadow: 'inset 0 0 0 1px hsl(var(--border))',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: 999,
                background: 'hsl(var(--muted-foreground))',
              }} />
              Paused
            </span>
            <span style={{
              width: 30, height: 30,
              borderRadius: 999,
              border: '1px solid hsl(var(--border))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'hsl(var(--muted-foreground))',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            </span>
          </div>

          <div style={{
            marginTop: 16,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            lineHeight: 1.1,
          }}>Resumes Jul 24</div>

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
            Paused 3 months · effective next billing cycle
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
          <span style={{ fontWeight: 500 }}>Pro plan</span>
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
          We'll be here when you're back
        </div>
      </div>
    </ChatRow>
  );
}

function ResumedCard({ appearAt, disappearAt }) {
  return (
    <ChatRow
      appearAt={appearAt}
      disappearAt={disappearAt}
      avatar={<AvatarSpacer />}
      maxWidth="88%"
      stretch
    >
      <div style={{
        ...CARD_SHELL,
        padding: 0,
        width: '100%',
        overflow: 'hidden',
      }}>
        <div style={{ padding: '22px 24px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
              color: 'hsl(var(--success))',
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.5L10 17.5L20 7" />
              </svg>
            </span>
          </div>

          <div style={{
            marginTop: 16,
            fontSize: 30,
            fontWeight: 700,
            letterSpacing: '-0.025em',
            lineHeight: 1.1,
          }}>Next charge Apr 24</div>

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
            Pro plan · resumed today, no re-checkout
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
          <span style={{ fontWeight: 500 }}>Pro plan</span>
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
          Welcome back
        </div>
      </div>
    </ChatRow>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot3_ChatActions — three Paddle beats: pause offer (HERO), status check,
// resume. Pacing tuned so the pause beat — the retention wedge — gets the
// most breathing room.
//
// Timing budget: 21s sprite (17 → 38 in Animation.jsx). Roughly:
//   Scene A (pause offer)   : 0.0  → 9.0    (9.0s — hero, breathes)
//   Scene B (status check)  : 9.4  → 13.4   (4.0s — quick beat)
//   Scene C (resume)        : 13.8 → end    (~7s — earned emotional close)
// ════════════════════════════════════════════════════════════════════════════
export function Shot3_ChatActions() {
  return (
    <div className="theme canvas-atmosphere absolute inset-0 overflow-hidden" data-theme="light">
      <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
        {/* Scene A — Maya: cancel intent → bot offers pause → user picks
            Pause 3 months → success. The hero. */}
        <ChatScene appearAt={0.0} disappearAt={9.0} zIndex={1}>
          <UserBubble appearAt={0.3} seed="Maya">
            I want to cancel my subscription.
          </UserBubble>
          <BotMessage appearAt={0.95}>
            Totally understand. Before you do — want to pause it for a month
            or two instead? <VarPill>No charges</VarPill>, full access back
            when you return.
          </BotMessage>
          <ChatChips
            appearAt={2.4}
            selectedAt={4.2}
            selectedIndex={1}
            options={[
              { label: 'Pause 1 month' },
              { label: 'Pause 3 months' },
              { label: 'No, cancel' },
            ]}
          />
          <UserBubble appearAt={4.5} seed="Maya">Pause 3 months</UserBubble>
          <BotMessage
            appearAt={5.6}
            pillAppearAt={4.75}
            pillName="pause_subscription"
            pillLogo={<PaddleLogo />}
          >
            Done. Paused until <VarPill>July 24</VarPill>. We'll be here
            when you're back.
          </BotMessage>
          <PausedCard appearAt={6.4} />
        </ChatScene>

        {/* Scene B — Different customer: status check. */}
        <ChatScene appearAt={9.4} disappearAt={13.4} zIndex={2}>
          <UserBubble appearAt={9.9} seed="Diego">
            When does my plan renew?
          </UserBubble>
          <BotMessage
            appearAt={11.0}
            pillAppearAt={10.15}
            pillName="get_subscription"
            pillLogo={<PaddleLogo />}
          >
            <VarPill>May 12</VarPill> — <VarPill>$49</VarPill> on your Visa
            ending <VarPill>8080</VarPill>.
          </BotMessage>
        </ChatScene>

        {/* Scene C — Same Maya, weeks later, ready to come back. */}
        <ChatScene appearAt={13.8} zIndex={3}>
          <UserBubble appearAt={14.3} seed="Maya">
            I'm ready to come back.
          </UserBubble>
          <BotMessage
            appearAt={15.4}
            pillAppearAt={14.55}
            pillName="resume_subscription"
            pillLogo={<PaddleLogo />}
          >
            Welcome back. Active again — next charge{' '}
            <VarPill>April 24</VarPill>.
          </BotMessage>
          <ResumedCard appearAt={16.2} />
        </ChatScene>
      </div>
    </div>
  );
}
