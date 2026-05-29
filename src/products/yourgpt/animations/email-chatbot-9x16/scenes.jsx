// Email Chatbot — scenes.
//
// Each scene either renders a designed composition or, for the un-built
// shots, a centered ShotPlaceholder so the timeline still reads end-to-end.
//
// Theme rules: bare `.theme` no longer overrides tokens; we use
// `hsl(var(--background))`, `hsl(var(--foreground))`, etc. directly. Do
// NOT add `data-theme="light"` to any wrapper.
import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import {
  GmailFrame,
  EmailListSkeleton,
  ComposeWindow,
  YourGPTReplyPanel,
} from './panels.jsx';
import {
  WarmAtmosphere,
  TypewriterHeadline,
  FeatureCard,
  TiltContainer,
  EmailRow,
  StepCard,
  DashedConnector,
  FloatingCardSky,
  PunchFrame,
  BetterEmailCard,
  gravityDrop,
  MorphingPhrase,
} from './pierre-style.jsx';
import { Icon } from '@shared/components/icons';
// `yourgpt-chatbot-symbol-logo.svg` is the white-on-transparent symbol
// used across the billing animations — designed to be filtered to white
// and placed on a colored gradient disc (BotAvatarPrimary).
import yourgptSymbolUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
import gmailLogoUrl from '@assets/third-party-svg-logos/google/gmail/gmail.svg';
import outlookLogoUrl from '@assets/third-party-svg-logos/social/microsoft-outlook/microsoft-outlook.svg';
import whatsappLogoUrl from '@assets/third-party-svg-logos/social/whatsapp/whatsapp.svg';

// ────────────────────────────────────────────────────────────────────────
// ExitWipe — top-to-bottom soft-edge wipe-OUT that runs in a scene's
// last 0.85 s. Mirror of Shot 3's brand reveal (vaylens-intro.jsx) but
// in reverse: scene starts fully visible, mask sweeps top → bottom and
// turns the scene transparent. easeInOutCubic for the wipe; vertical
// Gaussian motion blur whose amplitude follows sin(easedT·π) — peaks
// mid-wipe, settles to crisp at start/end.
//
// To wire into a scene transition:
//   1. Extend the outgoing <Sprite>'s `end` by 0.85 s so it overlaps
//      the next sprite.
//   2. Wrap the outgoing scene in <ExitWipe>.
//   3. ExitWipe sets z-index=10 during the wipe so the outgoing scene
//      paints over the incoming one until the mask reveals it from
//      underneath.
//
//   <Sprite start={12} end={26.85}>
//     <ExitWipe><ShotI_AutoReplies /></ExitWipe>
//   </Sprite>
//
// During the extra 0.85 s the scene holds at its last designed frame;
// the wipe just masks that held content away.
// ────────────────────────────────────────────────────────────────────────
export function ExitWipe({ children }) {
  const { localTime: t, duration } = useSprite();
  const EXIT_DUR = 0.85;
  const exitT = clamp((t - (duration - EXIT_DUR)) / EXIT_DUR, 0, 1);
  const inExit = exitT > 0;

  const eased = inExit ? Easing.easeInOutCubic(exitT) : 0;
  const SOFT = 18;
  const edgeStart = eased * (100 + SOFT) - SOFT;
  const edgeEnd = edgeStart + SOFT;
  const maskGradient = `linear-gradient(to bottom, transparent ${edgeStart}%, black ${edgeEnd}%)`;

  const motionVel = inExit ? Math.sin(eased * Math.PI) : 0;
  const vBlur = motionVel * 14;

  return (
    <>
      {inExit && (
        <svg
          style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
          aria-hidden
        >
          <defs>
            <filter id="scene-exit-vblur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: inExit ? 10 : 'auto',
          WebkitMaskImage: inExit ? maskGradient : undefined,
          maskImage: inExit ? maskGradient : undefined,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          filter: vBlur > 0.1 ? 'url(#scene-exit-vblur)' : undefined,
          willChange: inExit ? 'mask-image, filter' : 'auto',
        }}
      >
        {children}
      </div>
    </>
  );
}

// ────────────────────────────────────────────────────────────────────────
// Shared headline top — every scene's TypewriterHeadline anchors here so
// titles read at the same baseline across the whole piece. 9:16 sibling
// has plenty of vertical real estate, so the title sits 220 px down (was
// 100 in 16:9) — gives a clear "page header" feel and pushes the content
// into the middle of the canvas.
// ────────────────────────────────────────────────────────────────────────
const HEADLINE_TOP = 220;
// 9:16 — uniform headline font size across all scenes. Bumped from
// 56-64 (16:9 sibling values) so titles read confidently on a vertical
// viewport. Used as the `fontSize` prop on every TypewriterHeadline.
const HEADLINE_FONT = 72;

// ────────────────────────────────────────────────────────────────────────
// BotAvatarPrimary — same identity disc used in stripe-actions /
// payment-integrations: radial royal-blue gradient + inner-shadow rim,
// white-filtered chatbot symbol inside. Use everywhere a "YourGPT AI"
// avatar is needed so the brand reads consistently across pieces.
// ────────────────────────────────────────────────────────────────────────
function BotAvatarPrimary({ size = 32, imgTransform = '' }) {
  return (
    <div
      style={{
        width: size, height: size,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        background: 'var(--gradient-primary)',
        boxShadow:
          'var(--shadow-primary), inset 0 1px 0 rgba(255,255,255,0.30), inset 0 -2px 6px rgba(20, 30, 90, 0.40)',
      }}
    >
      <img
        src={yourgptSymbolUrl}
        alt="YourGPT"
        style={{
          width: size * 0.58, height: size * 0.58,
          display: 'block',
          filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px rgba(20, 30, 90, 0.35))',
          transform: imgTransform || undefined,
          transformOrigin: 'center center',
          willChange: imgTransform ? 'transform' : 'auto',
        }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ShotPlaceholder — the only visual primitive in this file (for now).
// Renders a centered badge + huge title + supporting description on the
// canvas-atmosphere background. Same pattern every scene reuses so the
// timeline scrubs cleanly before any real shot art lands.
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
// Timeline scenes — one export per Sprite slot in Animation.jsx.
// Order matches the storyboard table; timing is owned by Animation.jsx.
// ════════════════════════════════════════════════════════════════════════════

// 0 → 9 — Customer opens Gmail and types a support inquiry into a floating
// compose window. Skeleton inbox rows shimmer in behind it, then the
// compose slides up and the customer's words type out character-by-char.
//
// Beat sheet (sprite-local time):
//   0.00 → 0.80   Gmail frame fades + lifts in
//   0.30 → 1.40   Inbox skeleton rows cascade (8 rows × 0.06 s stagger)
//   1.20 → 1.80   Compose window slides up from bottom-right
//   2.00 → 2.80   Subject types ("Where's my order?")
//   2.90 → 6.40   Body types (3-line support inquiry)
//   6.80 → 7.20   Send button hover → press
//   7.40 → 8.20   Compose folds away (shrinks + fades) into Send icon path
//   8.20 → 9.00   Hold on inbox; one row at top now reads as "you · sent"
const INQUIRY_SUBJECT = "Where's my order?";
const INQUIRY_BODY =
  "Hi support,\n\n" +
  "My order #34829 was supposed to arrive yesterday but tracking " +
  "hasn't updated in 3 days. Could you check what's going on?\n\n" +
  "Thanks,\nMaya";

export function Scene_Intro() {
  const { localTime } = useSprite();

  // Gmail frame entry: 0.00 → 0.80
  const frameEntry = Easing.easeOutCubic(clamp(localTime / 0.8, 0, 1));

  // Compose window entry: 1.20 → 1.80
  const composeEntry = Easing.easeOutCubic(clamp((localTime - 1.2) / 0.6, 0, 1));
  // Compose exit: 7.40 → 8.20
  const composeExit = Easing.easeInCubic(clamp((localTime - 7.4) / 0.8, 0, 1));

  // Typing — Subject (28 cps): 2.00 → 2.80
  const subjectChars = Math.floor(
    clamp((localTime - 2.0) / 0.8, 0, 1) * INQUIRY_SUBJECT.length
  );
  // Typing — Body (~50 cps): 2.90 → 6.40
  const bodyChars = Math.floor(
    clamp((localTime - 2.9) / 3.5, 0, 1) * INQUIRY_BODY.length
  );

  // Cursor placement: subject while typing it, body while typing it,
  // none after body finishes typing.
  let cursor = 'none';
  if (localTime > 1.9 && localTime < 2.85) cursor = 'subject';
  else if (localTime > 2.85 && localTime < 6.5) cursor = 'body';

  // Cursor blink — 1 Hz, on for first half of each second.
  const cursorBlink = (localTime % 1) < 0.55;

  // Send state: idle → hover (6.8) → pressed (7.1)
  let sendState = 'idle';
  if (localTime > 6.8 && localTime < 7.1) sendState = 'hover';
  else if (localTime >= 7.1 && localTime < 7.4) sendState = 'pressed';

  return (
    <div
      className="canvas-atmosphere absolute inset-0"
      style={{ overflow: 'hidden' }}
    >
      <GmailFrame entry={frameEntry}>
        <EmailListSkeleton localTime={localTime} startAt={0.3} stagger={0.06} />
      </GmailFrame>

      <ComposeWindow
        entry={composeEntry}
        exit={composeExit}
        subject={INQUIRY_SUBJECT}
        body={INQUIRY_BODY}
        typedSubjectChars={subjectChars}
        typedBodyChars={bodyChars}
        cursor={cursor}
        cursorBlink={cursorBlink}
        sendState={sendState}
      />
    </div>
  );
}

// 5 → 9 — Brand bumper: YourGPT × Email envelope.
export function ShotA_Lockup() {
  return (
    <ShotPlaceholder
      badge="Shot A · 5–9s"
      title="YourGPT × Email"
      description="Brand bumper — YourGPT logo + envelope icon."
    />
  );
}

// 33 → 42 — Pierre-style feature reveal: "It reads every support email."
//
// Composition (matches the Pierre 44-46 s frame): a primary inbox card
// in the upper-mid, anchored by two satellite cards (an AI-scan status
// pill on the upper-right and a "drafted reply" preview card on the
// lower-left). Everything tilts together in perspective so the canvas
// reads as a 3D dashboard, not a single floating card.
//
// Beat sheet (sprite-local time, 0..9 s):
//   0.00 → 0.50   Warm atmosphere fades in
//   0.30 → 1.60   Headline types: "It reads every support email"
//   1.20 → 2.00   Primary inbox card slides up + fades in
//   2.00 → 4.20   5 inbox rows reveal one by one (0.20 s stagger)
//   2.40 → 3.20   AI-scan status pill pops in (upper-right)
//   3.40 → 4.40   "Drafted reply" preview card slides in (lower-left)
//   4.40 → 5.60   Whole 3-card composition tilts into 3D perspective
//   5.60 → 9.00   Hold tilted state until cut
const SHOTB_INBOX_ROWS = [
  { name: 'Emma Wilson',  role: 'Order #34829 — tracking issue',      avatar: 'emma',  flames: 3 },
  { name: 'James Carter',   role: 'Refund request — wrong size',        avatar: 'james',  flames: 3 },
  { name: 'Sophia Brown',   role: 'Password reset email never arrives', avatar: 'sophia',  flames: 2 },
  { name: 'Daniel Hayes',  role: 'Subscription renewal question',      avatar: 'daniel',  flames: 2 },
  { name: 'Olivia Bennett', role: 'Bulk order discount inquiry',        avatar: 'olivia',  flames: 1, dim: true },
];

// Small status pill: pulsing green dot + "AI scanning…" text.
function AIScanPill({ entry }) {
  const pulse = 0.55 + 0.45 * (Math.sin(entry * Math.PI * 6) * 0.5 + 0.5);
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 12,
      padding: '14px 22px',
      background: '#ffffff',
      borderRadius: 999,
      boxShadow: '0 18px 40px rgba(41, 82, 255, 0.18), 0 4px 12px rgba(0,0,0,0.06)',
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSize: 18, fontWeight: 600, color: '#1a1a1a',
      opacity: entry,
      transform: `translateY(${(1 - entry) * 12}px) scale(${0.96 + 0.04 * entry})`,
      willChange: 'transform, opacity',
    }}>
      <span style={{
        width: 12, height: 12, borderRadius: '50%',
        background: '#34d399', opacity: pulse,
        boxShadow: '0 0 0 4px rgba(52, 211, 153, 0.18)',
      }} />
      AI scanning inbox…
    </div>
  );
}

// Compact draft-preview card: avatar header + 3 placeholder lines + a
// small "Reply ready" chip. Sits below-left of the main card.
function DraftPreviewCard({ entry }) {
  return (
    <div style={{
      width: 460,
      background: '#ffffff',
      borderRadius: 18,
      boxShadow: '0 22px 60px rgba(41, 82, 255, 0.22), 0 6px 18px rgba(0,0,0,0.08)',
      padding: '22px 24px',
      opacity: entry,
      transform: `translateY(${(1 - entry) * 24}px) scale(${0.96 + 0.04 * entry})`,
      willChange: 'transform, opacity',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <LocalAvatar name="emma" size={42} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 16, fontWeight: 500, color: '#1a1a1a',
            letterSpacing: '-0.01em',
          }}>
            Re: Order #34829
          </div>
          <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
            Drafted by AI · 0.6 s
          </div>
        </div>
        <span style={{
          padding: '4px 10px', borderRadius: 999,
          background: '#defce9', color: '#0b7a3f',
          fontSize: 12, fontWeight: 500,
        }}>
          Reply ready
        </span>
      </div>
      <div style={{ height: 7, background: '#eef0f3', borderRadius: 3, marginBottom: 8 }} />
      <div style={{ height: 7, background: '#eef0f3', borderRadius: 3, marginBottom: 8, width: '88%' }} />
      <div style={{ height: 7, background: '#eef0f3', borderRadius: 3, width: '64%' }} />
    </div>
  );
}

export function ShotB_AIAddress() {
  const { localTime: t } = useSprite();

  // Atmosphere
  const bgEntry = Easing.easeOutCubic(clamp(t / 0.50, 0, 1));

  // Primary card entry: 1.20 → 2.00
  const cardEntry = Easing.easeOutCubic(clamp((t - 1.20) / 0.80, 0, 1));

  // AI scan pill: 2.40 → 3.20
  const pillEntry = Easing.easeOutCubic(clamp((t - 2.40) / 0.80, 0, 1));

  // Draft preview card: 3.40 → 4.40
  const draftEntry = Easing.easeOutCubic(clamp((t - 3.40) / 1.00, 0, 1));

  // Whole-composition tilt: 4.40 → 5.60
  const tiltT = Easing.easeInOutCubic(clamp((t - 4.40) / 1.20, 0, 1));

  return (
    <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
      <WarmAtmosphere entry={bgEntry} />

      {/* Headline */}
      <TypewriterHeadline
        t={t}
        text="It reads every support email"
        emphasisAt={2}                  /* "every support email" → red */
        startAt={0.30}
        step={0.10}
        dur={0.18}
        fontSize={HEADLINE_FONT}
        top={HEADLINE_TOP}
      />

      {/* Composition layer — all three cards share one perspective so
          they tilt together. */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: 280, bottom: 0,
      }}>
        <TiltContainer entry={1} tiltT={tiltT}>
          <div style={{ position: 'relative', width: '100%', height: 800 }}>

            {/* Primary inbox card — center */}
            <div style={{
              position: 'absolute',
              left: '50%', top: 0,
              transform: 'translateX(-50%)',
              width: 1080,
              opacity: cardEntry,
              transformOrigin: 'center top',
            }}>
              <div style={{
                transform: `translateY(${(1 - cardEntry) * 60}px)`,
                willChange: 'transform',
              }}>
                <FeatureCard
                  width={1080}
                  title="Latest support inbox"
                  icon={<span style={{ fontSize: 28 }}>✉</span>}
                >
                  {SHOTB_INBOX_ROWS.map((row, i) => {
                    const rowEntry = Easing.easeOutCubic(
                      clamp((t - (2.00 + i * 0.20)) / 0.40, 0, 1)
                    );
                    return (
                      <EmailRow
                        key={i}
                        avatar={<LocalAvatar name={row.avatar} size={56} />}
                        name={row.name}
                        role={row.role}
                        flames={row.flames}
                        entry={rowEntry}
                        dim={row.dim}
                      />
                    );
                  })}
                </FeatureCard>
              </div>
            </div>

            {/* AI scan pill — upper-right of the primary card */}
            <div style={{
              position: 'absolute',
              right: 220, top: -40,
            }}>
              <AIScanPill entry={pillEntry} />
            </div>

            {/* Drafted reply preview — lower-left, overlapping primary card */}
            <div style={{
              position: 'absolute',
              left: 200, top: 620,
            }}>
              <DraftPreviewCard entry={draftEntry} />
            </div>
          </div>
        </TiltContainer>
      </div>
    </div>
  );
}

// 42 → 52 — Pierre-style "And drafts the right reply automatically."
//
// Composition: two StepCards side by side connected by an arched dashed
// red line — Step 1 reads the inbound email, Step 2 sends the reply.
// Whole pair tilts into perspective once both cards are settled.
//
// Beat sheet (sprite-local time, 0..10 s):
//   0.00 → 0.50   Warm atmosphere fades in
//   0.30 → 1.70   Headline types: "And drafts the right reply automatically"
//   1.40 → 2.20   Step 1 card slides up
//   2.40 → 3.20   Dashed connector arcs in (left → right)
//   3.10 → 3.90   Step 2 card slides up
//   4.20 → 5.40   Pair tilts into 3D perspective
//   5.40 → 10.00  Hold tilted state until cut
export function ShotC_CustomDomain() {
  const { localTime: t } = useSprite();

  const bgEntry = Easing.easeOutCubic(clamp(t / 0.50, 0, 1));
  const step1Entry = Easing.easeOutCubic(clamp((t - 1.40) / 0.80, 0, 1));
  const lineProgress = Easing.easeOutCubic(clamp((t - 2.40) / 0.80, 0, 1));
  const step2Entry = Easing.easeOutCubic(clamp((t - 3.10) / 0.80, 0, 1));
  const tiltT = Easing.easeInOutCubic(clamp((t - 4.20) / 1.20, 0, 1));

  return (
    <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
      <WarmAtmosphere entry={bgEntry} />

      <TypewriterHeadline
        t={t}
        text="And drafts the right reply automatically"
        emphasisAt={4}                  /* "automatically" → red */
        startAt={0.30}
        step={0.10}
        dur={0.18}
        fontSize={HEADLINE_FONT}
        top={HEADLINE_TOP}
      />

      {/* Two-step composition centered vertically */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: 380, bottom: 0,
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      }}>
        <TiltContainer entry={1} tiltT={tiltT}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 0 }}>
            <StepCard title="Read email" step={1} width={420} entry={step1Entry}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                <LocalAvatar name="emma" size={38} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 15, fontWeight: 500, color: '#1a1a1a' }}>Emma Wilson</div>
                  <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>Order #34829 — tracking issue</div>
                </div>
              </div>
              <div style={{
                background: '#f6f7f9', borderRadius: 10,
                padding: '10px 12px',
                fontSize: 14, color: '#374151', lineHeight: 1.4,
              }}>
                “My package was supposed to arrive yesterday but tracking hasn't updated…”
              </div>
            </StepCard>

            <DashedConnector progress={lineProgress} width={200} />

            <StepCard title="Send reply" step={2} width={420} entry={step2Entry}>
              <div style={{
                fontSize: 13, color: '#6b7280', marginBottom: 8,
                textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500,
              }}>
                AI Draft
              </div>
              <div style={{
                background: '#f6f7f9', borderRadius: 10,
                padding: '10px 12px',
                fontSize: 14, color: '#374151', lineHeight: 1.4,
                marginBottom: 14,
              }}>
                Hi Emma, your order cleared the carrier hub last night. New ETA: today by 6 PM.
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <span style={{
                  padding: '6px 12px', borderRadius: 999,
                  background: '#defce9', color: '#0b7a3f',
                  fontSize: 12, fontWeight: 500,
                }}>
                  ✓ Sent · 0.6 s
                </span>
                <span style={{
                  padding: '6px 12px', borderRadius: 999,
                  background: '#eef0f3', color: '#374151',
                  fontSize: 12, fontWeight: 600,
                }}>
                  98 contacts
                </span>
              </div>
            </StepCard>
          </div>
        </TiltContainer>
      </div>
    </div>
  );
}

// 28 → 38 — YourGPT panel reads the customer's email, drafts a reply
// token-by-token, then sends it. The panel sits centered on the inbox in
// the background (skeleton rows still readable), like a notification
// pulled forward.
//
// Beat sheet (sprite-local time, 0..10):
//   0.00 → 0.50   Inbox stays visible behind a soft wash
//   0.40 → 1.20   YourGPT panel pops in (lift + slight scale)
//   1.20 → 2.00   Status reads "Reading email…" (thinking)
//   2.00 → 7.50   Reply streams char-by-char (status: "Drafting reply…")
//   7.50 → 8.10   Status flips to "Reply ready" (green-ish CTA)
//   8.10 → 8.40   Send button presses
//   8.40 → 9.20   Panel folds away upward; status: "Reply sent"
//   9.20 → 10.00  Hold on inbox — top row briefly highlights (the new reply)
const REPLY_BODY =
  "Hi Maya,\n\n" +
  "I checked order #34829 — it cleared the carrier hub last night and " +
  "is out for delivery today. New ETA: by 6 PM.\n\n" +
  "I've added a tracking link below. Let me know if it doesn't show " +
  "up by tomorrow morning and I'll escalate.\n\n" +
  "— Support";

export function ShotD_AutoReply() {
  const { localTime } = useSprite();

  // Background inbox — held flat behind the panel.
  // Panel entry: 0.40 → 1.20
  const panelEntry = Easing.easeOutBack(clamp((localTime - 0.4) / 0.8, 0, 1));
  // Panel exit: 8.40 → 9.20
  const panelExit = Easing.easeInCubic(clamp((localTime - 8.4) / 0.8, 0, 1));

  // Status flips
  let status = 'thinking';
  if (localTime >= 1.2 && localTime < 2.0) status = 'thinking';
  else if (localTime >= 2.0 && localTime < 7.5) status = 'composing';
  else if (localTime >= 7.5 && localTime < 8.4) status = 'ready';
  else if (localTime >= 8.4) status = 'sent';

  // Streaming reply: 2.00 → 7.50 (5.5 s for ~210 chars ≈ 38 cps)
  const replyChars = Math.floor(
    clamp((localTime - 2.0) / 5.5, 0, 1) * REPLY_BODY.length
  );

  const cursorBlink = (localTime % 1) < 0.55;

  return (
    <div
      className="canvas-atmosphere absolute inset-0"
      style={{ overflow: 'hidden' }}
    >
      {/* Inbox stays visible behind the panel — slightly dimmed so the
          YourGPT panel reads as the focal layer. */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.55, filter: 'saturate(0.85)' }}>
        <GmailFrame entry={1}>
          <EmailListSkeleton localTime={10} startAt={0} stagger={0} rows={8} />
        </GmailFrame>
      </div>

      {/* Soft wash so the panel's shadow has something to land on */}
      <div
        style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(60% 60% at 50% 50%, hsl(var(--background) / 0.55), transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      <YourGPTReplyPanel
        entry={panelEntry}
        exit={panelExit}
        fromName="Maya Patel"
        fromEmail="maya.p@gmail.com"
        subject="Where's my order?"
        reply={REPLY_BODY}
        typedReplyChars={replyChars}
        status={status}
        cursorBlink={cursorBlink}
      />
    </div>
  );
}

// 52 → 62 — Pierre-style gravity-drop "inbox cleared" sequence.
//
// Beat sheet (sprite-local time, 0..10 s):
//   0.00 → 0.50   Warm atmosphere fades in
//   0.30 → 1.50   Headline types: "And handles them all in seconds"
//   1.20 → 3.40   ~10 BetterEmailCards reveal at scattered positions
//                 with slight rotation (Pierre 53 s reply-card layout)
//   3.40 → 4.20   Hold — full inbox visible
//   4.20 → 5.40   GRAVITY DROP — every card accelerates downward,
//                 rotating slightly, blur trail behind. Each card has
//                 a deterministic per-index offset (vx, vy0, rotV) so
//                 the fall doesn't read as a uniform sweep.
//   5.40 → 6.40   Stage cleared — brief silence
//   6.40 → 9.50   Punch frame: "Inbox cleared" in bold red
//   9.50 → 10.0   Hold for cut
const SHOTE_REPLIES = [
  { name: 'Emma Wilson',   avatar: 'emma',  snippet: 'Got it, ETA today by 6 PM works. Thanks for the quick update!' },
  { name: 'James Carter',    avatar: 'james',  snippet: 'Refund initiated. Appreciate the fast turnaround.' },
  { name: 'Sophia Brown',    avatar: 'sophia',  snippet: 'Reset link finally arrived. Logged back in. All good now.' },
  { name: 'Daniel Hayes',   avatar: 'daniel',  snippet: 'Confirmed renewal — invoice received. Cheers.' },
  { name: 'Olivia Bennett',  avatar: 'olivia',  snippet: 'Bulk pricing is exactly what we needed. Sending PO today.' },
  { name: 'Ethan Walker',   avatar: 'ethan',  snippet: 'Replacement arrived this morning. Quality looks great.' },
  { name: 'William Cooper',    avatar: 'william', snippet: 'Discount applied — checkout went through. Thanks!' },
  { name: 'Mason Reed',  avatar: 'mason', snippet: 'Tracking link works now. Out for delivery — perfect.' },
  { name: 'Henry Foster',  avatar: 'henry',  snippet: 'Got the integration docs. Will set it up this week.' },
  { name: 'Emma Wilson',   avatar: 'emma',  snippet: 'Following up — same address fine. Waiting for confirmation.' },
];

// Deterministic float positions (% of canvas) for each card. Mimics the
// scattered Pierre 53s layout — varied X/Y/rotation/scale so the wall
// reads as a real inbox, not a tidy grid.
// 9:16 retune — y values are now absolute canvas-% (no +18 offset
// applied later in the render). Pile sits in the upper-middle (y 30-66),
// clearing the title at top (~19%) and leaving the bottom ~30% empty
// for the brand smash that follows. Cards overlap inside the cluster.
const SHOTE_LAYOUT = [
  { x: 32, y: 30, rot: -3.5, scale: 0.86 },
  { x: 64, y: 28, rot:  2.0, scale: 0.92 },
  { x: 36, y: 38, rot: -1.5, scale: 0.88 },
  { x: 68, y: 42, rot:  4.0, scale: 0.94 },
  { x: 30, y: 48, rot: -2.5, scale: 0.90 },
  { x: 62, y: 52, rot:  1.5, scale: 0.84 },
  { x: 38, y: 56, rot:  3.5, scale: 0.88 },
  { x: 66, y: 60, rot: -3.0, scale: 0.94 },
  { x: 34, y: 64, rot:  2.5, scale: 0.88 },
  { x: 64, y: 66, rot: -2.0, scale: 0.82 },
];

export function ShotE_Guardrails() {
  const { localTime: t } = useSprite();

  const bgEntry = Easing.easeOutCubic(clamp(t / 0.50, 0, 1));
  const dropAt  = 2.25;       // when gravity kicks in
  // Brand stamp emerges in the center *as* the cards begin to fall.
  // Tuned so the logo POPS at scene-local 2.05 (= reel 33.15) — exactly
  // when vo_part6 says "YourGPT" — and the wordmark smash lands at +0.90
  // (reel 34.05) on "today!".
  const punchAt = 2.05;

  // Headline fades out alongside the brand-stamp reveal
  const headlineOut = clamp((t - 1.85) / 0.40, 0, 1);
  const headlineOpacity = 1 - Easing.easeInCubic(headlineOut);

  return (
    <div
      className="absolute inset-0"
      style={{
        overflow: 'hidden',
        background: 'hsl(var(--background))',
      }}
    >
      <div style={{ opacity: headlineOpacity }}>
        <TypewriterHeadline
          t={t}
          text="Put your email support on autopilot."
          emphasisAt={4}                 /* "on autopilot" → blue */
          startAt={0.30}
          step={0.10}
          dur={0.18}
          fontSize={HEADLINE_FONT}
          top={HEADLINE_TOP}
        />
      </div>

      {/* Card layer */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {SHOTE_REPLIES.map((reply, i) => {
          const layout = SHOTE_LAYOUT[i];
          // Reveal stagger: 0.50 + i * 0.13. Tighter pace so all 10 cards
          // are on-screen by ~1.97 s — just before the logo punch at 2.05.
          const revealAt = 0.50 + i * 0.13;
          const revealEntry = Easing.easeOutCubic(clamp((t - revealAt) / 0.30, 0, 1));

          // Gravity drop — per-card velocity offset so the fall is varied.
          // Even-index cards drift left, odd drift right; vy0 jitters
          // slightly for a more organic "everyone falls a bit different".
          const cardDropAt = dropAt + (i % 5) * 0.04;
          const vx0 = (i % 2 === 0 ? -1 : 1) * (40 + (i * 17 % 60));
          const vy0 = -120 - (i * 11 % 80);
          const rotV = (i % 2 === 0 ? -1 : 1) * (50 + (i * 7 % 40));
          const { gx, gy, gRot, fallen } = gravityDrop({
            t, dropAt: cardDropAt, vx0, vy0, rotV,
          });

          // Once fully fallen, hide the card so it doesn't poke into
          // the cleared frame at large gy values.
          if (fallen >= 1 && gy > 1400) return null;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${layout.x}%`,
                top: `${layout.y}%`,         // 9:16: y values are absolute % (no +18 offset — title clearance baked into SHOTE_LAYOUT)
                transform: `translate(-50%, -50%) translate(${gx}px, ${gy}px) rotate(${layout.rot + gRot}deg) scale(${layout.scale * (revealEntry > 0 ? 1 : 0.9)})`,
                opacity: revealEntry * (1 - 0.4 * fallen),
                filter: fallen > 0.2 ? `blur(${fallen * 4}px)` : 'none',
                willChange: 'transform, opacity, filter',
              }}
            >
              <OutroReplyCard
                avatar={<LocalAvatar name={reply.avatar} size={44} />}
                name={reply.name}
                snippet={reply.snippet}
              />
            </div>
          );
        })}
      </div>

      {/* YourGPT brand stamp — same smash-impact pattern used by the
          stripe-actions outro (IntroOutro `outro3` variant):
            • logo pops in at center (back-out overshoot)
            • "YourGPT" wordmark smashes in from the right with motion-blur
            • IMPACT — logo squashes (scaleY pinch) + kicks LEFT into flow
            • yourgpt.ai URL fades in below at the bottom of the canvas */}
      {t >= punchAt && (() => {
        const lt = t - punchAt;

        // Phase 1 — Logo pops in at center (0.0 → 0.5 s)
        const popP       = Easing.easeOutBack(clamp(lt / 0.50, 0, 1));
        const popOpacity = Easing.easeOutCubic(clamp(lt / 0.30, 0, 1));

        // Phase 2 — Wordmark smashes in from the right (0.9 → 1.5 s).
        // Same smashP drives BOTH the wordmark's arrival AND the logo's
        // leftward kick so they're synchronized — logo vacates as text
        // approaches.
        const smashP = Easing.easeOutBack(clamp((lt - 0.90) / 0.60, 0, 1));

        // Phase 3 — Squash on impact (1.40 → 1.58 s) — brief scaleY pinch
        const squashRaw = clamp((lt - 1.40) / 0.18, 0, 1);
        const squashAmt = Math.sin(squashRaw * Math.PI);    /* 0 → 1 → 0 */
        const scaleY    = 1 - 0.14 * squashAmt;
        const scaleX    = 1 + 0.06 * squashAmt;

        // Phase 4 — URL fades in (1.80 → 2.30 s)
        const urlT = Easing.easeOutCubic(clamp((lt - 1.80) / 0.50, 0, 1));

        // Resting layout — logo size + initial x-offsets
        const REST_SIZE = 96;                               /* larger outro disc */
        const ROW_LOGO_X = 90;
        const logoOffsetX = ROW_LOGO_X * (1 - smashP);    /* +90 → 0 */
        const textOffsetX = (1 - smashP) * 150;           /* +150 → 0 */
        const textBlur    = (1 - smashP) * 6;             /* 6 → 0 px */
        const textScale   = 1 + (1 - smashP) * 0.18;      /* 1.18 → 1.00 */

        return (
          <>
            {/* Centered logo + wordmark row */}
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'Inter, system-ui, sans-serif',
              pointerEvents: 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
                {/* Logo — disc pops in at center, then kicks left.
                    The squash on impact is applied ONLY to the inner
                    symbol image (via imgTransform) so the rounded disc
                    itself stays a clean circle — it's the symbol that
                    "wiggles" on impact, not the bezel. */}
                <div
                  style={{
                    opacity: popOpacity,
                    transform: `translateX(${logoOffsetX}px) scale(${popP})`,
                    transformOrigin: '50% 50%',
                    willChange: 'transform, opacity',
                  }}
                >
                  <BotAvatarPrimary
                    size={REST_SIZE}
                    imgTransform={`scale(${scaleX}, ${scaleY})`}
                  />
                </div>
                {/* "YourGPT" wordmark — flies in from right with motion-blur */}
                <span style={{
                  fontSize: 56, fontWeight: 700,
                  letterSpacing: '-0.05em', color: '#1a1a1a',
                  opacity: clamp(smashP * 1.1, 0, 1),
                  transform: `translateX(${textOffsetX}px) scale(${textScale})`,
                  filter: `blur(${textBlur}px)`,
                  transformOrigin: '0% 50%',
                  willChange: 'transform, filter, opacity',
                }}>
                  YourGPT
                </span>
              </div>
            </div>

            {/* yourgpt.ai — anchored to the bottom of the canvas as a
                small URL line, separate from the centered lockup. */}
            <div style={{
              position: 'absolute',
              left: 0, right: 0, bottom: 64,
              display: 'flex', justifyContent: 'center',
              fontFamily: 'Inter, system-ui, sans-serif',
              opacity: urlT,
              transform: `translateY(${(1 - urlT) * 8}px)`,
              willChange: 'transform, opacity',
              pointerEvents: 'none',
            }}>
              <span style={{
                fontSize: 26, fontWeight: 500,
                color: '#6b7280', letterSpacing: '0.01em',
              }}>
                yourgpt.ai
              </span>
            </div>
          </>
        );
      })()}
    </div>
  );
}

// 55 → 62 — Vaylens-style multi-layer morphing feature reveal.
//
// Recreates the Vaylens b10d8 reel 41-46 s chassis: a centered visual
// element (we use a stylized email-strip card) that scales/translates
// per phase change, with the headline phrase morphing in via per-letter
// rotateX flips above it. The whole thing sits on the royal-blue Vaylens
// field with a subtle parallax blur layer behind for depth.
//
// Beat sheet (sprite-local time, 0..7 s):
//   0.00 → 0.40   Blue field fades in + email-card slides up (lead visual)
//   0.10 → 1.40   "Email replying is no headache." flips in
//   1.40 → 2.30   morphs to "Auto-reply." — card pulses + scales
//   2.30 → 3.20   morphs to "Inbound 24/7." — card slides left
//   3.20 → 4.10   morphs to "Human in the loop." — card slides right
//   4.10 → 7.00   morphs to "All in one place." — card collapses to strip
//
// Per-phase the email-card animates a fresh enter (scale 0.92 → 1, lift
// 24px → 0, opacity 0 → 1, eased Quart) so the phrase + visual feel
// like one synchronized beat, not two parallel layers.
const SHOTF_PHASES = [
  { at: 0.10, text: 'Email replying is no headache.', cardX:    0, cardScale: 1.00 },
  { at: 1.40, text: 'Auto-reply.',                    cardX:    0, cardScale: 1.10 },
  { at: 2.30, text: 'Inbound 24/7.',                  cardX: -180, cardScale: 0.95 },
  { at: 3.20, text: 'Human in the loop.',             cardX: +180, cardScale: 0.95 },
  { at: 4.10, text: 'All in one place.',              cardX:    0, cardScale: 0.40 },
];

// Email-strip "card": a wide pill that hints at an email row
// (avatar + sender + subject) without competing with the headline.
function EmailStripCard({ entry, x, scale }) {
  return (
    <div style={{
      width: 720,
      background: 'rgba(255,255,255,0.96)',
      borderRadius: 18,
      boxShadow: '0 30px 80px rgba(0,0,0,0.30), 0 8px 22px rgba(0,0,0,0.18)',
      padding: '20px 26px',
      display: 'flex', alignItems: 'center', gap: 18,
      opacity: entry,
      transform: `translate(${x}px, ${(1 - entry) * 24}px) scale(${scale * (0.92 + 0.08 * entry)})`,
      transformOrigin: 'center center',
      willChange: 'transform, opacity',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: '50%',
        overflow: 'hidden', flexShrink: 0,
      }}>
        <LocalAvatar name="emma" size={48} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ height: 6, background: '#e7e9ec', borderRadius: 3, marginBottom: 8, width: 240 }} />
        <div style={{ height: 6, background: '#e7e9ec', borderRadius: 3, width: '85%' }} />
      </div>
      <span style={{
        padding: '6px 12px', borderRadius: 999,
        background: '#defce9', color: '#0b7a3f',
        fontSize: 13, fontWeight: 500,
      }}>
        ✓ Replied
      </span>
    </div>
  );
}

export function ShotF_Disclaimer() {
  const { localTime: t } = useSprite();

  // Bg fade — 0.0 → 0.4 s
  const bgEntry = Easing.easeOutCubic(clamp(t / 0.40, 0, 1));

  // Resolve current and next phase for the email card (so the card
  // animates ON every phase change, not just the first).
  let phaseIdx = 0;
  for (let i = SHOTF_PHASES.length - 1; i >= 0; i--) {
    if (t >= SHOTF_PHASES[i].at) { phaseIdx = i; break; }
  }
  const phase = SHOTF_PHASES[phaseIdx];
  const phaseLT = t - phase.at;
  // Card re-enters on each phase change with a 0.5 s easeOutQuart envelope.
  const cardEntry = Easing.easeOutQuart(clamp(phaseLT / 0.50, 0, 1));

  return (
    <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
      {/* Vaylens royal blue field */}
      <div style={{
        position: 'absolute', inset: 0,
        background: '#3742F0',
        opacity: bgEntry,
      }} />

      {/* Faint atmospheric depth — soft white wash blob, off-center,
          gives the blue field a sense of light direction so the
          headline + card don't feel pasted on a flat color. */}
      <div style={{
        position: 'absolute',
        left: '-10%', top: '-20%',
        width: '70%', height: '90%',
        background: 'radial-gradient(closest-side, rgba(255,255,255,0.10), transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none',
      }} />

      {/* Background email-strip ghost — a faded duplicate of the lead
          card sitting behind, slightly offset, for parallax depth.
          (Vaylens 42 s has a similar background layer behind the
          centered photo card.) */}
      <div style={{
        position: 'absolute',
        left: '50%', top: '64%',
        transform: `translate(calc(-50% + ${phase.cardX * 0.4}px), 18px) scale(${phase.cardScale * 0.92})`,
        opacity: 0.18 * cardEntry,
        filter: 'blur(2px)',
      }}>
        <EmailStripCard entry={1} x={0} scale={1} />
      </div>

      {/* Foreground email-strip card — sits below the morphing
          headline, animates per-phase to a new (cardX, cardScale).
          Re-keyed by phaseIdx so React replays the entry envelope
          on every phase change. */}
      <div
        key={phaseIdx}
        style={{
          position: 'absolute',
          left: '50%', top: '62%',
          transform: 'translateX(-50%)',
        }}
      >
        <EmailStripCard
          entry={cardEntry}
          x={phase.cardX}
          scale={phase.cardScale}
        />
      </div>

      {/* Morphing headline above the card */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: '20%', height: '32%',
      }}>
        <MorphingPhrase
          t={t}
          phases={SHOTF_PHASES}
          fontSize={108}
          fontWeight={500}
          color="#ffffff"
          letterStagger={0.035}
          flipDur={0.48}
        />
      </div>
    </div>
  );
}

// 55 → 63 — Signature editor → renders at bottom of outgoing email.
export function ShotG_Signature() {
  return (
    <ShotPlaceholder
      badge="Shot G · 55–63s"
      title="Brand signature"
      description="Signature editor (logo + name + title + social) → appears at bottom of outgoing email."
    />
  );
}

// 63 → 71 — Attachment received and referenced in reply.
export function ShotH_Attachments() {
  return (
    <ShotPlaceholder
      badge="Shot H · 63–71s"
      title="Attachment handling"
      description="Email arrives with PDF attachment → AI references it in reply."
    />
  );
}

// 12 → 22 — Pierre-style "Automatic replies from your trained AI chatbot."
//
// Composition: 3 real email cards scattered across the canvas at varied
// positions and tilts. As they settle, a "YourGPT · Replied ✓" chip
// slides up from below each card in sequence — the chip *is* the proof
// that the AI handled the email. No scan pill, no compose stream;
// just inbound message → branded reply chip.
//
// Beat sheet (sprite-local time, 0..10 s):
//   0.00 → 0.50   Warm atmosphere fades in
//   0.30 → 1.80   Headline types: "Automatic replies from your trained AI chatbot"
//   1.60 → 2.20   Email card 1 slides in (top-left scatter)
//   2.00 → 2.60   Email card 2 slides in (top-right scatter)
//   2.40 → 3.00   Email card 3 slides in (bottom-mid scatter)
//   3.40 → 4.00   "Replied ✓" chip slides in below card 1
//   3.80 → 4.40   "Replied ✓" chip slides in below card 2
//   4.20 → 4.80   "Replied ✓" chip slides in below card 3
//   4.80 → 10.0   Hold
const SHOTI_EMAILS = [
  {
    name: 'Emma Wilson',
    email: 'emma.s@gmail.com',
    avatar: 'emma',
    subject: 'Where\'s my order? #34829',
    snippet: 'My package was supposed to arrive yesterday but tracking hasn\'t updated in 3 days. Could you check what\'s going on?',
    time: '2m',
    reply: 'Hi Emma, your order #34829 cleared the carrier hub last night. New ETA today by 6 PM — tracking link below.',
    x: 40, y: 34, rot: -3.0,             // 9:16 cascade — top-left, clears the title at HEADLINE_TOP
  },
  {
    name: 'James Carter',
    email: 'james.shah@outlook.com',
    avatar: 'james',
    subject: 'Refund request — wrong size',
    snippet: 'Hi, I received the wrong size in my last order. Can you help process a refund or send a replacement?',
    time: '5m',
    reply: 'Hi James, sorry about the size mix-up. Refund is initiated and a free return label is on its way to your inbox.',
    x: 60, y: 50, rot: 3.0,              // 9:16 cascade — middle-right, overlaps Emma above + Sophia below
  },
  {
    /* Critical / escalated case — AI flags this instead of replying. */
    name: 'Sophia Brown',
    email: 'sophia.iyer@hey.com',
    avatar: 'sophia',
    subject: 'URGENT: unauthorized charges on my account',
    snippet: 'Someone accessed my account — I see 3 charges from yesterday I didn\'t make. Please freeze it immediately and call me back.',
    time: '8m',
    escalated: true,
    reply: 'I understand — this needs urgent attention. Let me transfer you to our human agent right away.',
    x: 40, y: 66, rot: -2.0,             // 9:16 cascade — bottom-left, overlaps James above (escalated card)
  },
];

// WigglingBell — bell icon that does ONE notification-style shake on
// entry, then sits dead still. Used inline in the "Escalated to human"
// chip — the shake reads as a one-time alert, not a perpetual ring.
function WigglingBell({ t = 0, size = 14, color = '#92400e' }) {
  // Single-pulse envelope: linear decay from 1 → 0 over 0.6 s.
  // After 0.6 s the angle is exactly 0 forever.
  const env = clamp(1 - t / 0.6, 0, 1);
  const angle = Math.sin(t * Math.PI * 8) * 16 * env;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      transform: `rotate(${angle}deg)`,
      transformOrigin: '50% 18%',
      willChange: 'transform',
    }}>
      <Icon name="bell" size={size} color={color} filled={true} />
    </span>
  );
}

// OutroReplyCard — richer email-row card used in the outro gravity-drop.
// Replaces the older BetterEmailCard for ShotE_Guardrails so each falling
// card reads as a real email row: a Gmail-style header strip with the
// nudge mail icon, the customer's reply, and a small "Reply" pill button
// with the reply-arrow glyph.
function OutroReplyCard({ avatar, name, snippet, time = '2m', width = 460 }) {
  return (
    <div style={{
      width,
      background: '#ffffff',
      borderRadius: 16,
      border: '1px solid #e4e4e7',
      boxShadow: '0 14px 32px rgba(41, 82, 255, 0.10), 0 3px 8px rgba(0,0,0,0.04)',
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* Header strip — mail icon + INBOX label + time + star */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        padding: '8px 14px',
        borderBottom: '1px solid #eef0f3',
        color: '#9ca3af', fontSize: 11, fontWeight: 500,
      }}>
        <Icon name="mail" size={13} color="#9ca3af" strokeWidth={1.6} />
        <span style={{ textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Inbox
        </span>
        <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#cbd0d8' }} />
        <span style={{ fontSize: 11 }}>{time}</span>
        <div style={{ flex: 1 }} />
        <Icon name="star" size={13} color="#cbd0d8" strokeWidth={1.6} />
      </div>

      {/* Body — avatar + name/snippet + Reply button */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 14,
        padding: '14px 16px',
      }}>
        <div style={{
          width: 44, height: 44, borderRadius: '50%',
          overflow: 'hidden', flexShrink: 0,
        }}>
          {avatar}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 13, fontWeight: 600, color: '#1a1a1a',
            letterSpacing: '-0.005em',
          }}>
            {name}
          </div>
          <div style={{
            fontSize: 12, color: '#6b7280', marginTop: 2, lineHeight: 1.4,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {snippet}
          </div>
        </div>

        {/* Reply pill — reply arrow + label */}
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          padding: '6px 11px',
          borderRadius: 8,
          background: '#eef2ff',
          border: '1px solid #c7d2fe',
          color: '#3730a3',
          fontSize: 11, fontWeight: 600,
          fontFamily: 'inherit',
          flexShrink: 0,
          cursor: 'pointer',
        }}>
          <ReplyArrow size={11} color="#3730a3" />
          Reply
        </button>
      </div>
    </div>
  );
}

// ReplyArrow — small inline SVG glyph for "reply" (corner-down-right
// arrow). Used in the threaded reply divider.
function ReplyArrow({ size = 14, color = '#6b7280' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M9 14L4 9L9 4" stroke={color} strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 9H14C17.866 9 21 12.134 21 16V20" stroke={color}
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// EmailThreadCard — single card containing both the inbound email and
// the YourGPT reply as a threaded conversation. Inbound section is
// always visible; reply section animates in via `replyEntry` (0..1) —
// expand-down + fade — so the card visually grows when AI replies.
function EmailThreadCard({
  name, email, avatar, subject, snippet, time,
  replyText, replyEntry = 0, width = 480,
  // Human-handoff sub-section (only shown for the escalated card when
  // it zooms to center). Each entry animates a discrete element inside
  // a single growing panel below the AI reply.
  handoffActive = false,
  chipEntry = 0,
  joinEntry = 0,
  sarahReplyEntry = 0,
  bellTime = 0,                       /* seconds-since-chip-appeared */
}) {
  // Smooth height expansion on the reply block.
  const replyHeight = replyEntry * 108;     /* px when fully open — tight to the 2-line clamp */
  // Handoff section — opens once any sub-element starts revealing.
  const handoffOpenT = Math.max(chipEntry, joinEntry, sarahReplyEntry);
  const handoffHeight = handoffActive ? handoffOpenT * 170 : 0;

  return (
    <div style={{
      width,
      background: '#ffffff',
      borderRadius: 18,
      border: '1px solid #e4e4e7',
      boxShadow: '0 16px 36px rgba(41, 82, 255, 0.10), 0 3px 8px rgba(0,0,0,0.04)',
      overflow: 'hidden',
      fontFamily: 'Inter, system-ui, sans-serif',
    }}>
      {/* ── Header strip ───────────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 18px',
        borderBottom: '1px solid #eef0f3',
        color: '#6b7280', fontSize: 13, fontWeight: 500,
      }}>
        <Icon name="mail" size={16} color="#6b7280" strokeWidth={1.6} />
        <span style={{ textTransform: 'uppercase', letterSpacing: '0.08em', fontSize: 11 }}>
          Inbox
        </span>
        <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#cbd0d8' }} />
        <span style={{ fontSize: 12 }}>{time} ago</span>
        <div style={{ flex: 1 }} />
        <Icon name="star" size={16} color="#cbd0d8" strokeWidth={1.6} />
      </div>

      {/* ── Inbound email body ─────────────────────────────────────── */}
      <div style={{ padding: '18px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
            <LocalAvatar name={avatar} size={44} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a', letterSpacing: '-0.01em' }}>
              {name}
            </div>
            <div style={{ fontSize: 12, color: '#6b7280', marginTop: 1 }}>{email}</div>
          </div>
        </div>

        <div style={{
          fontSize: 16, fontWeight: 600, color: '#1a1a1a',
          letterSpacing: '-0.01em', marginBottom: 6,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {subject}
        </div>
        <div style={{
          fontSize: 14, color: '#4b5563', lineHeight: 1.45,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}>
          {snippet}
        </div>
      </div>

      {/* ── Reply section — expand-down on replyEntry ──────────────── */}
      <div style={{
        height: replyHeight,
        overflow: 'hidden',
        transition: 'none',
        background: 'linear-gradient(to bottom, #f7f9ff, #ffffff)',
        borderTop: replyEntry > 0.05 ? '1px solid #eef0f3' : 'none',
      }}>
        <div style={{
          padding: '14px 20px 16px 20px',
          opacity: replyEntry,
          transform: `translateY(${(1 - replyEntry) * 8}px)`,
          willChange: 'transform, opacity',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            marginBottom: 8,
          }}>
            <ReplyArrow size={14} color="#6b7280" />
            <BotAvatarPrimary size={22} />
            <span style={{
              fontSize: 12, fontWeight: 600, color: '#1a1a1a',
              letterSpacing: '-0.005em',
            }}>
              YourGPT AI
            </span>
            <span style={{ fontSize: 11, color: '#6b7280' }}>replied · 0.6s</span>
            <div style={{ flex: 1 }} />
            <Icon name="checkCircle" size={16} color="#0b7a3f" strokeWidth={1.8} />
          </div>

          {/* Reply text — clamped to 2 lines */}
          <div style={{
            fontSize: 13, color: '#374151', lineHeight: 1.5,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}>
            {replyText}
          </div>
        </div>
      </div>

      {/* ── Human handoff section (escalated card only) ───────────── */}
      <div style={{
        height: handoffHeight,
        overflow: 'hidden',
        background: '#ffffff',
        borderTop: handoffOpenT > 0.05 ? '1px solid #eef0f3' : 'none',
      }}>
        <div style={{ padding: '12px 20px 16px 20px' }}>
          {/* "Escalated to human" chip — bell wiggles for notification flavor */}
          <div style={{
            display: 'flex', justifyContent: 'center',
            opacity: chipEntry,
            transform: `translateY(${(1 - chipEntry) * 8}px)`,
            marginBottom: 10,
          }}>
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '5px 12px', borderRadius: 999,
              background: '#fef3c7', color: '#92400e',
              fontSize: 11, fontWeight: 600, letterSpacing: '0.02em',
            }}>
              <WigglingBell t={bellTime} size={13} color="#92400e" />
              Escalated to human
            </span>
          </div>

          {/* "Sarah has just joined the chat" event */}
          <div style={{
            display: 'flex', justifyContent: 'center',
            opacity: joinEntry,
            transform: `translateY(${(1 - joinEntry) * 8}px)`,
            marginBottom: 10,
          }}>
            <span style={{
              fontSize: 11, color: '#6b7280', fontWeight: 500,
              letterSpacing: '-0.005em',
            }}>
              · Sarah has just joined the chat ·
            </span>
          </div>

          {/* Sarah's chat bubble — left-aligned with avatar */}
          <div style={{
            display: 'flex', alignItems: 'flex-end', gap: 8,
            opacity: sarahReplyEntry,
            transform: `translateY(${(1 - sarahReplyEntry) * 10}px)`,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              overflow: 'hidden', flexShrink: 0,
            }}>
              <LocalAvatar name="olivia" size={28} />
            </div>
            <div>
              <div style={{
                fontSize: 10, fontWeight: 600, color: '#1a1a1a',
                marginBottom: 3, letterSpacing: '-0.005em',
              }}>
                Sarah · Security team
              </div>
              <div style={{
                background: '#f3f4f6',
                borderRadius: '12px 12px 12px 4px',
                padding: '8px 12px',
                fontSize: 12, color: '#1a1a1a', lineHeight: 1.5,
                maxWidth: 360,
              }}>
                Hi Sophia, I've frozen your card. Calling you in 2 minutes — please have your ID ready.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ShotI_AutoReplies() {
  const { localTime: t } = useSprite();

  const bgEntry = Easing.easeOutCubic(clamp(t / 0.50, 0, 1));

  // Camera dolly into the handoff section (6.4 → 7.2 s).
  // Drives: headline fade, card scale lift, slight upward shift.
  const focusT = Easing.easeInOutCubic(clamp((t - 6.4) / 0.80, 0, 1));

  return (
    <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
      <WarmAtmosphere entry={bgEntry} />

      {/* Headline A — auto-replies framing (0 → ~5 s) */}
      <div style={{
        opacity: 1 - Easing.easeInCubic(clamp((t - 4.5) / 0.50, 0, 1)),
        willChange: 'opacity',
      }}>
        <TypewriterHeadline
          t={t}
          text="Automatic replies to support inquiries."
          emphasisAt={3}                  /* "support inquiries" → blue */
          startAt={0.30}
          step={0.10}
          dur={0.18}
          fontSize={HEADLINE_FONT}
          top={HEADLINE_TOP}
        />
      </div>

      {/* Headline B removed — vo_part3 ("And you get notified only for
          critical inquiries — the ones that really need you.") already
          carries this message, so the on-screen title was redundant. */}

      {/* Card layer */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        {SHOTI_EMAILS.map((email, i) => {
          // Email card reveal: 1.60 / 2.00 / 2.40 — 0.40 s stagger
          const cardAt = 1.60 + i * 0.40;
          const cardEntry = Easing.easeOutCubic(clamp((t - cardAt) / 0.60, 0, 1));

          // Reply expands inside the same card: 3.40 / 3.80 / 4.20.
          // Spring-like (easeOutBack overshoots ~10 %) and quicker —
          // 0.50 s instead of 0.70 — so the AI reply pops in.
          const replyAt = 3.40 + i * 0.40;
          const replyEntry = Easing.easeOutBack(clamp((t - replyAt) / 0.50, 0, 1));

          // ── Spotlight transition (5.0 → ~6.1 s) ──
          // The escalated card springs to center; the others blur + fade.
          // Spring (easeOutBack) gives a small settle bounce; duration
          // shortened from 1.50 → 1.10 s to feel snappier.
          const isEscalated = !!email.escalated;
          const zoomT = Easing.easeOutBack(clamp((t - 5.0) / 1.10, 0, 1));
          const fadeT = Easing.easeInOutCubic(clamp((t - 5.0) / 1.00, 0, 1));

          // Animated position/rotation/scale for the escalated card.
          const targetX = 50;     /* center horizontally */
          const targetY = 62;     /* below center so the headline above stays clear */
          const x = isEscalated ? email.x + (targetX - email.x) * zoomT : email.x;
          const baseY = isEscalated ? email.y + (targetY - email.y) * zoomT : email.y;
          const rot = email.rot * (isEscalated ? (1 - zoomT) : 1);

          // ── Second-stage camera dolly (7.4 → 8.2 s) ──
          // Title is fading out, so we have room: shift up + push scale.
          const cardFocusT = isEscalated ? focusT : 0;
          const focusScale  = 1 + 0.24 * cardFocusT;     /* extra zoom */
          const focusYShift = -10 * cardFocusT;          /* % of viewport */
          const y = baseY + focusYShift;
          const zoomScale = isEscalated ? (1 + 0.40 * zoomT) * focusScale : 1;

          // Fade + blur on non-escalated cards
          const fadeOpacity = isEscalated ? 1 : 1 - 0.70 * fadeT;
          const blurPx = isEscalated ? 0 : fadeT * 5;

          // Handoff sub-section entries (only meaningful for the
          // escalated card once it has zoomed in)
          // Escalation cascade timings shifted +1.5 s (was 6.6 / 7.4 / 8.2)
          // so chip+bell, Sarah-joined, and Sarah-reply land during vo_part3
          // ("And you get notified only for critical inquiries…", reel
          // 14.99 → 19.68 = scene-local 8.54 → 13.23). The card spotlight
          // and camera dolly still fire at the original times — the card
          // just holds a beat after the dolly before the cascade kicks in.
          const chipEntry        = isEscalated ? Easing.easeOutCubic(clamp((t - 8.10) / 0.50, 0, 1)) : 0;
          const joinEntry        = isEscalated ? Easing.easeOutCubic(clamp((t - 8.90) / 0.50, 0, 1)) : 0;
          const sarahReplyEntry  = isEscalated ? Easing.easeOutCubic(clamp((t - 9.70) / 0.70, 0, 1)) : 0;
          // Bell wiggle starts when the chip first appears (8.10 s)
          const bellTime = isEscalated ? Math.max(0, t - 8.10) : 0;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: `${x}%`,
                top: `${y}%`,
                transform: `translate(-50%, -50%) rotate(${rot}deg)`,
                opacity: cardEntry * fadeOpacity,
                filter: blurPx > 0.1 ? `blur(${blurPx}px)` : 'none',
                zIndex: isEscalated ? 10 : 1,
                willChange: 'transform, opacity, filter',
              }}
            >
              <div style={{
                transform: `translateY(${(1 - cardEntry) * 30}px) scale(${zoomScale * (0.94 + 0.06 * cardEntry)})`,
                willChange: 'transform',
              }}>
                <EmailThreadCard
                  name={email.name}
                  email={email.email}
                  avatar={email.avatar}
                  subject={email.subject}
                  snippet={email.snippet}
                  time={email.time}
                  replyText={email.reply}
                  replyEntry={replyEntry}
                  handoffActive={isEscalated && zoomT > 0.5}
                  chipEntry={chipEntry}
                  joinEntry={joinEntry}
                  sarahReplyEntry={sarahReplyEntry}
                  bellTime={bellTime}
                  width={480}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 26 → 34 — Omnichannel inbox: dashboard showcasing the centralized
// inbox where conversations from email, WhatsApp, and website chat
// all land in one place.
//
// Camera rig: starts CLOSE on the sidebar (zoomed 2.2×, slight 3D
// tilt) so the conversation list reads first; rows tap in one by
// one with a lifted-shadow → settled-shadow effect; then the camera
// dollies back to a flat, full-frame view; once it settles, the
// headline fades in at the top.
//
// Beat sheet (sprite-local time, 0..8 s):
//   0.00 → 0.50   Atmosphere fades in
//   0.00 → 1.00   Camera holds close on sidebar (2.2× scale, -10° rotY, 3° rotX)
//   0.50 → 3.30   Conversation rows tap in (6 × 0.20 s) — large→small drop shadow
//   1.00 → 3.60   Camera dollies back: scale 2.2 → 1.0, rotation flattens to 0
//   3.60 → 4.10   Headline fades in: "Centralized inbox for every support channel."
//   3.80 → 4.60   Right panel populates with the active thread
//   4.60 → 5.20   Sarah's chat bubble slides in
//   5.20 → 8.00   Hold

const SHOTJ_THREADS = [
  { name: 'Sophia Brown',    avatar: 'sophia',  channel: 'email',    subject: 'URGENT: unauthorized charges',     time: '8m',  escalated: true, active: true },
  { name: 'Emma Wilson',   avatar: 'emma',  channel: 'whatsapp', subject: 'Where\'s my order? #34829',        time: '2m',  replied: true },
  { name: 'James Carter',    avatar: 'james',  channel: 'email',    subject: 'Refund — wrong size',              time: '5m',  replied: true },
  { name: 'Daniel Hayes',   avatar: 'daniel',  channel: 'website',  subject: 'Subscription renewal question',    time: '11m', replied: true },
  { name: 'Olivia Bennett',  avatar: 'olivia',  channel: 'whatsapp', subject: 'Bulk order discount inquiry',      time: '14m', replied: true },
  { name: 'Ethan Walker',   avatar: 'ethan',  channel: 'website',  subject: 'Replacement received',             time: '21m', replied: true },
];

// ChannelBadge — small circular badge that sits on the bottom-right of
// an avatar to indicate the conversation source channel.
function ChannelBadge({ channel }) {
  const wrap = {
    position: 'absolute',
    right: -3, bottom: -3,
    width: 16, height: 16, borderRadius: '50%',
    background: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    overflow: 'hidden',
  };
  if (channel === 'email') {
    return (
      <span style={wrap}>
        <img src={gmailLogoUrl} alt="" style={{ width: 11, height: 11, display: 'block' }} />
      </span>
    );
  }
  if (channel === 'whatsapp') {
    return (
      <span style={wrap}>
        <img src={whatsappLogoUrl} alt="" style={{ width: 12, height: 12, display: 'block' }} />
      </span>
    );
  }
  if (channel === 'website') {
    return (
      <span style={wrap}>
        <Icon name="web" size={11} color="#2952ff" strokeWidth={2} />
      </span>
    );
  }
  return null;
}

const SARAH_REPLY =
  "Hi Sophia, I've frozen your card. Calling you in 2 minutes — please have your ID ready so we can verify and reverse the disputed charges.";

function ConversationRow({ thread, entry = 1, active = false }) {
  // Tap-in shadow effect: row lifts in from above with a big drop-shadow
  // then settles flat. The shadow shrinks large → small as the row
  // "lands" in place — like a card being tapped onto a stack.
  const liftT = 1 - entry;                     /* 1 = lifted, 0 = settled */
  const liftPx = liftT * 14;
  const tapShadow = liftT > 0.04
    ? `0 ${liftT * 14 + 2}px ${liftT * 32 + 6}px rgba(41, 82, 255, ${0.22 * liftT + 0.02})`
    : 'none';
  const tapBg = active
    ? '#eef2ff'
    : (liftT > 0.04 ? `rgba(255, 255, 255, ${0.95 * liftT + 0.05})` : 'transparent');

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12,
      padding: '12px 16px',
      borderRadius: 10,
      background: tapBg,
      boxShadow: tapShadow,
      opacity: entry,
      transform: `translateY(${-liftPx}px)`,
      willChange: 'transform, opacity, box-shadow',
    }}>
      <div style={{
        position: 'relative',
        width: 36, height: 36, flexShrink: 0,
      }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', overflow: 'hidden' }}>
          <LocalAvatar name={thread.avatar} size={36} />
        </div>
        <ChannelBadge channel={thread.channel} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 13, fontWeight: 600, color: '#1a1a1a',
          letterSpacing: '-0.005em', marginBottom: 2,
        }}>
          <span style={{
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            flex: '0 1 auto',
          }}>
            {thread.name}
          </span>
          <div style={{ flex: 1 }} />
          <span style={{ fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>{thread.time}</span>
        </div>
        <div style={{
          fontSize: 12, color: '#6b7280',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {thread.subject}
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ShotK_ConnectInbox — single-card morph between "Connect existing inbox"
// and "Set up a new one." Same DOM frame throughout; only inner layers
// swap. Lifts the squash + spark pulse from widget-voice-attachments
// (scenes.jsx → MorphFrame).
//
// Sub-beats (sprite-local time, 0..5.50 s):
//   0.00 → 0.55   Card enters (scale 0.85 → 1.05 → 1.00, easeOutBack)
//   0.55 → 2.50   "Existing inbox" content visible: Gmail + Outlook
//                 logos → support@yourcompany.com → forwarding arrow →
//                 YourGPT badge
//   2.50 → 3.10   MORPH APEX — squash pulse + sparks. Existing layer
//                 fades / scales out; new layer fades / scales in.
//   3.10 → 4.50   "New inbox" content visible: + icon → branded address
//                 (support.yourbrand@yourgpt.email) → Verified ✓ pop
//   4.50 → 5.50   Card lifts upward, scales up slightly, fades out
//                 (hands off to ShotJ's omnichannel inbox)
// ════════════════════════════════════════════════════════════════════════════

// Sparks burst at the morph apex — pre-randomised so the pattern is stable
// across re-renders / time-scrubbing. Same DNA as VoiceSparks in the widget
// project, tuned slightly tighter for the smaller card morph.
const CONNECT_SPARK_SEEDS = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 + 0.18;
  const r = 0.70 + ((i * 7) % 10) / 10 * 0.50;     // 0.70 → 1.20
  const sz = 4 + ((i * 11) % 5);                    // 4 → 8
  const dur = 0.55 + ((i * 13) % 7) / 100;          // 0.55 → 0.61
  return { a, r, sz, dur };
});

function ConnectSparks({ apexAt, originX, originY, localTime }) {
  return (
    <>
      {CONNECT_SPARK_SEEDS.map((s, i) => {
        const tt = clamp((localTime - apexAt) / s.dur, 0, 1);
        if (tt <= 0 || tt >= 1) return null;
        const e = Easing.easeOutCubic(tt);
        const dist = 140 * s.r * e;
        const x = Math.cos(s.a) * dist;
        const y = Math.sin(s.a) * dist;
        const opacity = 1 - clamp((tt - 0.4) / 0.6, 0, 1);
        const scale = 0.6 + 0.6 * (1 - tt);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: originX + x,
              top: originY + y,
              width: s.sz, height: s.sz,
              borderRadius: 999,
              background: 'hsl(var(--primary))',
              opacity,
              transform: `translate(-50%, -50%) scale(${scale})`,
              boxShadow: '0 0 12px hsl(var(--primary) / 0.8)',
              pointerEvents: 'none',
              willChange: 'transform, opacity',
            }}
          />
        );
      })}
    </>
  );
}

export function ShotK_ConnectInbox() {
  const { localTime: t } = useSprite();

  // ── Phase progress ───────────────────────────────────────────────────
  const tEnter = clamp(t / 0.55, 0, 1);
  const eEnter = Easing.easeOutBack(tEnter);

  // Apex window: 2.50 → 3.10 (squash + spark pulse, content swap)
  const tApex  = clamp((t - 2.50) / 0.60, 0, 1);
  const eApex  = Easing.easeInOutCubic(tApex);

  // Exit lift: 4.50 → 5.50 (card squashes upward + fades)
  const tExit = clamp((t - 4.50) / 1.00, 0, 1);
  const eExit = Easing.easeInCubic(tExit);

  // ── Squash transform — only fires during apex ────────────────────────
  // Half-sine pulse so the squash builds, peaks, then relaxes back.
  const squashPulse = Math.sin(clamp((t - 2.55) / 0.45, 0, 1) * Math.PI);
  const scaleX = 1 + 0.05 * squashPulse;
  const scaleY = 1 - 0.16 * squashPulse;

  // ── Card transform (entry × exit × squash) ──────────────────────────
  const entryScale = 0.85 + 0.20 * eEnter;          // 0.85 → 1.05 → 1.00
  const exitLiftY  = -eExit * 60;
  const exitScaleK = 1 + eExit * 0.04;
  const exitOpacity = 1 - eExit;

  // ── Inner layer opacities (existing → new content swap) ─────────────
  const existingLayerOp = clamp(tEnter, 0, 1) * (1 - eApex);
  const newLayerOp      = Easing.easeOutCubic(clamp((t - 2.85) / 0.45, 0, 1));
  const verifiedScale   = Easing.easeOutBack(clamp((t - 3.40) / 0.40, 0, 1));

  // ── Headline: swaps phrasing across the morph apex ──────────────────
  const headlineEnter = Easing.easeOutCubic(clamp((t - 0.30) / 0.50, 0, 1));
  const phraseAOp = headlineEnter * (1 - clamp((t - 2.40) / 0.30, 0, 1));
  const phraseBOp = Easing.easeOutCubic(clamp((t - 2.80) / 0.40, 0, 1));

  return (
    <div
      className="absolute inset-0"
      style={{
        overflow: 'hidden',
        background: 'hsl(var(--background))',
      }}
    >
      {/* Headline — fades A → B at the morph apex.
          9:16: anchors at HEADLINE_TOP like every other scene so titles
          read at the same baseline across the whole piece. */}
      <div
        style={{
          position: 'absolute',
          top: HEADLINE_TOP, left: 0, right: 0,
          textAlign: 'center',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: HEADLINE_FONT,
          fontWeight: 500,
          letterSpacing: '-0.015em',
          color: 'hsl(var(--foreground))',
          willChange: 'opacity',
        }}
      >
        <div style={{ position: 'absolute', left: 0, right: 0, opacity: phraseAOp }}>
          Connect your existing inbox
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, opacity: phraseBOp }}>
          Or set up a new one.
        </div>
      </div>

      {/* Single morphing card — layered surface, atmospheric shadow.
          9:16: VERTICAL orientation (was horizontal 920×340). Card is
          820 wide × 880 tall, so the connection flow reads top→bottom:
            providers row → vertical dotted line → YourGPT tile → email.
          Wider than the 720 first pass so the longer
          "support.yourbrand@yourgpt.email" address fits at fontSize 26
          without truncation. */}
      <div
        style={{
          position: 'absolute',
          left: '50%', top: '58%',
          width: 820, height: 880,
          transform: [
            'translate(-50%, -50%)',
            `translateY(${exitLiftY}px)`,
            `scale(${entryScale * exitScaleK * scaleX}, ${entryScale * exitScaleK * scaleY})`,
          ].join(' '),
          background: 'hsl(var(--card))',
          backgroundImage:
            'radial-gradient(ellipse 80% 65% at 50% -10%, hsl(var(--primary) / 0.045), transparent 70%)',
          border: '1px solid hsl(var(--border))',
          borderRadius: 24,
          boxShadow: [
            'inset 0 1px 0 hsl(0 0% 100% / 0.7)',
            '0 1px 0 hsl(220 25% 15% / 0.04)',
            '0 60px 120px -50px hsl(220 30% 18% / 0.22)',
            '0 16px 38px -14px hsl(220 30% 18% / 0.12)',
            '0 4px 8px -2px hsl(220 30% 18% / 0.06)',
          ].join(', '),
          overflow: 'hidden',
          opacity: exitOpacity,
          willChange: 'transform, opacity',
        }}
      >
        {/* ── EXISTING-INBOX layer (9:16 vertical flow) ─────────────
            providers row at top → vertical dotted line → YourGPT
            tile in the middle → email row anchored at the bottom.
            justify-content space-between distributes them through the
            tall card with no dead band. */}
        <div
          style={{
            position: 'absolute', inset: 0,
            padding: '52px 50px',
            opacity: existingLayerOp,
            willChange: 'opacity',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'stretch',
          }}
        >
          {/* Top group — providers, vertical connector, YourGPT */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
            {/* Provider tiles row — Gmail + Outlook, centred */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              {/* Gmail tile — sized to match the "+" tile in the new-inbox layer */}
              <div
                style={{
                  width: 168, height: 168, borderRadius: 36,
                  background: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: 'inset 0 1px 0 hsl(0 0% 100% / 0.6), 0 1px 2px hsl(0 0% 0% / 0.04)',
                }}
              >
                <img src={gmailLogoUrl} style={{ width: 96, height: 96 }} alt="Gmail" />
              </div>

              {/* Outlook tile */}
              <div
                style={{
                  width: 168, height: 168, borderRadius: 36,
                  background: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--border))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: 'inset 0 1px 0 hsl(0 0% 100% / 0.6), 0 1px 2px hsl(0 0% 0% / 0.04)',
                }}
              >
                <img src={outlookLogoUrl} style={{ width: 96, height: 96 }} alt="Outlook" />
              </div>
            </div>

            {/* Vertical dotted connector */}
            <div
              style={{
                width: 0,
                height: 220,
                borderLeft: '2px dotted hsl(var(--muted-foreground) / 0.32)',
              }}
            />

            {/* YourGPT destination — primary brand tile, matches the "+" tile size */}
            <div
              style={{
                width: 168, height: 168, borderRadius: 36,
                background:
                  'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--primary) / 0.88) 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: [
                  'inset 0 1px 0 hsl(0 0% 100% / 0.22)',
                  '0 8px 22px -8px hsl(var(--primary) / 0.50)',
                  '0 2px 4px hsl(var(--primary) / 0.18)',
                ].join(', '),
              }}
            >
              <img
                src={yourgptSymbolUrl}
                style={{ width: 92, height: 92, filter: 'brightness(0) invert(1)' }}
                alt="YourGPT"
              />
            </div>
          </div>

          {/* Email row — leading icon tile + monospace email + inline FORWARDING pill.
              9:16: bumped font 18→22, icon tile 32→44, mail icon 16→22 so the
              row reads at the camera/viewing distance of a vertical reel. */}
          <div
            style={{
              padding: '18px 18px 18px 22px',
              borderRadius: 16,
              background: 'hsl(var(--muted) / 0.55)',
              border: '1px solid hsl(var(--border))',
              display: 'flex', alignItems: 'center', gap: 14,
            }}
          >
            {/* Leading icon tile */}
            <div
              style={{
                width: 56, height: 56, borderRadius: 14,
                background: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon name="mail" size={28} color="hsl(var(--muted-foreground))" />
            </div>

            {/* Email address */}
            <span
              style={{
                flex: 1, minWidth: 0,
                fontSize: 30, fontWeight: 500,
                color: 'hsl(var(--foreground))',
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                letterSpacing: '-0.005em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              support@yourcompany.com
            </span>

            {/* FORWARDING pill — primary-tinted */}
            <div
              style={{
                flexShrink: 0,
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                background: 'hsl(var(--primary) / 0.10)',
                border: '1px solid hsl(var(--primary) / 0.22)',
              }}
            >
              <span
                style={{
                  width: 6, height: 6, borderRadius: 999,
                  background: 'hsl(var(--primary))',
                  boxShadow: '0 0 0 3px hsl(var(--primary) / 0.18)',
                }}
              />
              <span
                style={{
                  fontSize: 12, fontWeight: 700,
                  color: 'hsl(var(--primary))',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                Forwarding
              </span>
            </div>
          </div>
        </div>

        {/* ── NEW-INBOX layer (9:16 vertical) ──────────────────────── */}
        <div
          style={{
            position: 'absolute', inset: 0,
            padding: '52px 50px',
            opacity: newLayerOp,
            willChange: 'opacity',
            display: 'flex', flexDirection: 'column',
            justifyContent: 'space-between',
            alignItems: 'stretch',
          }}
        >
          {/* Top group — big "+" tile + a vertical dotted connector that
              fills the dead band between the tile and the email row, so
              the layer doesn't read as empty. Mirrors the existing-inbox
              layer's rhythm. */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
            <div
              style={{
                width: 168, height: 168, borderRadius: 36,
                background: 'hsl(var(--muted))',
                border: '1px solid hsl(var(--border))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path
                  d="M12 5v14M5 12h14"
                  stroke="hsl(var(--muted-foreground))"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <div
              style={{
                width: 0,
                height: 280,
                borderLeft: '2px dotted hsl(var(--muted-foreground) / 0.32)',
              }}
            />
          </div>

          {/* Email row — leading icon tile + branded email + inline VERIFIED pill */}
          <div
            style={{
              padding: '18px 18px 18px 22px',
              borderRadius: 16,
              background: 'hsl(var(--muted) / 0.55)',
              border: '1px solid hsl(var(--border))',
              display: 'flex', alignItems: 'center', gap: 14,
            }}
          >
            {/* Leading icon tile — YourGPT symbol */}
            <div
              style={{
                width: 56, height: 56, borderRadius: 14,
                background: 'hsl(var(--background))',
                border: '1px solid hsl(var(--border))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <img
                src={yourgptSymbolUrl}
                style={{
                  width: 28, height: 28,
                  filter: 'brightness(0) invert(0.30)',
                }}
                alt="YourGPT"
              />
            </div>

            {/* Branded email address */}
            <span
              style={{
                flex: 1, minWidth: 0,
                fontSize: 30, fontWeight: 500,
                color: 'hsl(var(--foreground))',
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                letterSpacing: '-0.005em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              support.yourbrand@yourgpt.email
            </span>

            {/* VERIFIED pill — green-tinted, scale-animates in */}
            <div
              style={{
                flexShrink: 0,
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '6px 12px',
                borderRadius: 999,
                background: 'hsl(142 71% 45% / 0.10)',
                border: '1px solid hsl(142 71% 45% / 0.24)',
                transform: `scale(${verifiedScale})`,
                transformOrigin: 'right center',
                opacity: verifiedScale,
                willChange: 'transform, opacity',
              }}
            >
              <Icon name="checkCircle" size={13} color="hsl(142 71% 38%)" filled={true} />
              <span
                style={{
                  fontSize: 12, fontWeight: 700,
                  color: 'hsl(142 71% 30%)',
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                }}
              >
                Verified
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sparks burst at morph apex (~2.80 s) */}
      {t > 2.55 && t < 3.40 && (
        <ConnectSparks apexAt={2.80} originX={960} originY={580} localTime={t} />
      )}
    </div>
  );
}

export function ShotJ_HumanHandoff() {
  const { localTime: t } = useSprite();

  const bgEntry    = Easing.easeOutCubic(clamp(t / 0.50, 0, 1));

  // ── Camera rig (9:16) ─────────────────────────────────────────
  // Dashboard stays horizontal (sidebar + thread side-by-side). Camera
  // is held zoomed-in on the MIDDLE — not the full extended view — and
  // slowly drifts left → right over the shot so the conversation list
  // reads first, then the open thread comes into focus. The dashboard
  // itself sits centred in the canvas; cam shifts pan it across.
  //
  // Phase A (0 → 3.0): camera focused on the left half (conversation list).
  //   At scale 1.55 the dashboard is 1705 wide — wider than the 1080
  //   canvas. camTx +320 pushes the sidebar (left 420 of dashboard) so
  //   its LEFT edge lands at canvas x=0 (was +220, which clipped the
  //   sidebar's first ~90 px).
  // Phase B (3.0 → 7.5): slow pan rightward, settling on the thread.
  // No 3D rotation — keeps the read clean on a vertical viewport.
  const panP = Easing.easeInOutCubic(clamp((t - 3.0) / 4.5, 0, 1));
  const camScale = 1.55;                                     /* held — cropped middle, not full view */
  // X pan: from +400 (sidebar with breathing room on canvas left) to -260 (thread fully visible)
  const camTx = 400 + (-260 - 400) * panP;
  const camTy = 0;
  const camRy = 0;
  const camRx = 0;
  // Headline-fade dependency that the old code computed via camP — reuse
  // panP-equivalent so existing fade logic still works.
  const camP = panP;
  // ───────────────────────────────────────────────────────────────

  const headlineOpacity = Easing.easeOutCubic(clamp((t - 0.80) / 0.40, 0, 1));
  const panelEntry = Easing.easeOutCubic(clamp((t - 3.80) / 0.80, 0, 1));
  const sarahReplyEntry = Easing.easeOutCubic(clamp((t - 4.60) / 0.60, 0, 1));

  return (
    <div className="absolute inset-0" style={{ overflow: 'hidden' }}>
      <WarmAtmosphere entry={bgEntry} />

      {/* Headline — types in alongside the start of the camera move */}
      <div style={{ opacity: headlineOpacity, willChange: 'opacity' }}>
        <TypewriterHeadline
          t={t - 0.80}
          text="Omnichannel Shared Support Inbox."
          emphasisAt={1}                  /* "Shared Support Inbox" → blue */
          startAt={0}
          step={0.08}
          dur={0.18}
          fontSize={HEADLINE_FONT}
          top={HEADLINE_TOP}
        />
      </div>

      {/* Camera rig — wraps the dashboard so the perspective transform
          and dolly happen in one place. */}
      <div style={{
        position: 'absolute', inset: 0,
        perspective: 2400,
        perspectiveOrigin: '50% 49%',
        overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          transform: `translate(${camTx}px, ${camTy}px) rotateY(${camRy}deg) rotateX(${camRx}deg) scale(${camScale})`,
          transformOrigin: '50% 49%',
          transformStyle: 'preserve-3d',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          willChange: camP < 1 ? 'transform' : 'auto',
        }}>

      {/* Dashboard frame — kept HORIZONTAL (sidebar + thread side-by-side)
          like the 16:9 sibling. The 9:16 viewport is tall, so the camera
          rig above pans across the dashboard instead of stacking it.
          Frame is centred vertically on the canvas; the camera's scale
          (1.55) crops to the middle, then drifts L→R to walk through
          the conversation list, then the open thread. */}
      <div style={{
        position: 'absolute',
        left: '50%', top: '50%',
        transform: 'translate(-50%, -50%)',
        transformOrigin: 'center',
        width: 1100, height: 600,
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        WebkitFontSmoothing: 'antialiased',
        MozOsxFontSmoothing: 'grayscale',
        textRendering: 'geometricPrecision',
        background: '#ffffff',
        borderRadius: 22,
        border: '1px solid #e4e4e7',
        boxShadow: '0 20px 50px rgba(41, 82, 255, 0.10), 0 4px 12px rgba(0,0,0,0.04)',
        overflow: 'hidden',
        display: 'flex',
        fontFamily: 'Inter, system-ui, sans-serif',
      }}>
        {/* ── Sidebar — conversation list ──────────────────────── */}
        <div style={{
          width: 420,                           /* slightly wider so headers/rows breathe at the camera-zoomed scale */
          background: '#fafbfd',
          borderRight: '1px solid #eef0f3',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{
            padding: '20px 24px',                  /* 9:16: bumped from 16/20 */
            borderBottom: '1px solid #eef0f3',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <BotAvatarPrimary size={30} />
            <span style={{
              fontSize: 17, fontWeight: 700, color: '#1a1a1a', letterSpacing: '-0.01em',
            }}>
              Conversations
            </span>
            <div style={{ flex: 1 }} />
            <span style={{
              padding: '3px 10px', borderRadius: 999,
              background: '#eef2ff', color: '#2952ff',
              fontSize: 13, fontWeight: 700,
            }}>
              {SHOTJ_THREADS.length}
            </span>
          </div>

          <div style={{
            flex: 1, overflow: 'hidden',
            padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 2,
          }}>
            {SHOTJ_THREADS.map((thread, i) => {
              // Cascade timing during the camera-zoomed phase
              const rowAt = 0.50 + i * 0.20;
              const rowEntry = Easing.easeOutCubic(clamp((t - rowAt) / 0.45, 0, 1));
              return (
                <ConversationRow
                  key={i}
                  thread={thread}
                  entry={rowEntry}
                  active={!!thread.active}
                />
              );
            })}
          </div>
        </div>

        {/* ── Right panel — open thread ──────────────────────── */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          opacity: panelEntry,
          transform: `translateY(${(1 - panelEntry) * 16}px)`,
          willChange: 'transform, opacity',
        }}>
          {/* Thread header — 9:16: text wraps OK in the wider thread panel */}
          <div style={{
            padding: '22px 30px',
            borderBottom: '1px solid #eef0f3',
            display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <div style={{ width: 44, height: 44, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
              <LocalAvatar name="sophia" size={44} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: 19, fontWeight: 700, color: '#1a1a1a',
                letterSpacing: '-0.01em', lineHeight: 1.3,
              }}>
                URGENT: unauthorized charges on my account
              </div>
              <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>
                Sophia Brown · sophia.iyer@hey.com
              </div>
            </div>
            <span style={{
              padding: '5px 12px', borderRadius: 999,
              background: '#eef2ff', color: '#3730a3',
              fontSize: 12, fontWeight: 700, letterSpacing: '0.04em',
            }}>
              Open
            </span>
          </div>

          {/* Thread body — left/right chat bubbles */}
          <div style={{ flex: 1, padding: '20px 28px', overflow: 'hidden' }}>
            {/* Customer message — LEFT */}
            <div style={{
              display: 'flex', alignItems: 'flex-end', gap: 10,
              marginBottom: 14,
            }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                <LocalAvatar name="sophia" size={32} />
              </div>
              <div style={{
                maxWidth: '70%',                  /* 9:16: more horizontal room since thread is full panel */
                background: '#f9fafb',
                border: '1px solid #e4e4e7',
                borderRadius: '14px 14px 14px 4px',
                padding: '12px 16px',
                fontSize: 15, fontWeight: 500,
                color: '#1a1a1a', lineHeight: 1.5,
                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
              }}>
                Someone accessed my account — I see 3 charges from yesterday I didn't make.
                Please freeze it immediately and call me back. This is urgent.
              </div>
            </div>

            {/* AI transfer message — RIGHT */}
            <div style={{
              display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-end', gap: 10,
              marginBottom: 14,
            }}>
              <div style={{ maxWidth: '70%' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 6,
                  marginBottom: 5,
                  fontSize: 12, color: '#6b7280',
                }}>
                  <span style={{ fontWeight: 700, color: '#1a1a1a' }}>YourGPT AI</span>
                  <span>· 0.6s</span>
                </div>
                <div style={{
                  background: '#2952ff',
                  border: '1px solid rgba(41, 82, 255, 0.3)',
                  borderRadius: '14px 14px 4px 14px',
                  padding: '12px 16px',
                  fontSize: 15, fontWeight: 500,
                  color: '#ffffff', lineHeight: 1.5,
                  boxShadow: '0 1px 2px rgba(41, 82, 255, 0.12)',
                }}>
                  I understand — this needs urgent attention. Let me transfer you to our human agent right away.
                </div>
              </div>
              <BotAvatarPrimary size={32} />
            </div>

            {/* Sarah's reply — LEFT (agent on the customer-side bubble
                pattern feels more conversational here in the inbox view) */}
            <div style={{
              display: 'flex', alignItems: 'flex-end', gap: 10,
              opacity: sarahReplyEntry,
              transform: `translateY(${(1 - sarahReplyEntry) * 10}px)`,
              willChange: 'transform, opacity',
            }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', overflow: 'hidden', flexShrink: 0 }}>
                <LocalAvatar name="olivia" size={32} />
              </div>
              <div style={{ maxWidth: '70%' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  marginBottom: 5,
                  fontSize: 12, color: '#6b7280',
                }}>
                  <span style={{ fontWeight: 700, color: '#1a1a1a' }}>Sarah</span>
                  <span style={{
                    padding: '2px 7px', borderRadius: 4,
                    background: '#dcfce7', color: '#166534',
                    fontSize: 10, fontWeight: 800, letterSpacing: '0.04em',
                  }}>
                    HUMAN
                  </span>
                  <span>· Security team</span>
                </div>
                <div style={{
                  background: '#f9fafb',
                  border: '1px solid #e4e4e7',
                  borderRadius: '14px 14px 14px 4px',
                  padding: '12px 16px',
                  fontSize: 15, fontWeight: 500,
                  color: '#1a1a1a', lineHeight: 1.5,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                }}>
                  {SARAH_REPLY}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
        </div>
      </div>
    </div>
  );
}

// 71 → 80 — Outro brand stamp.
export function Scene_Outro() {
  return (
    <ShotPlaceholder
      badge="Outro · 71–80s"
      title="Put your email support on autopilot."
      description="Brand stamp + yourgpt.ai"
    />
  );
}
