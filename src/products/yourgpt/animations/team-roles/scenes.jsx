// Team Roles & Access — scene compositions.
// Mirrors the structure of training-inconsistencies: each Shot is a
// static (per-frame) layout; Stage + Sprite drive timeline. Theme tokens
// and atoms come from src/lib + main.css.
import React from 'react';
import { IntroOutro } from '@shared/components/intro-outro';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import { Icon } from '@shared/components/icons';
import { useSprite, Easing, clamp } from '@lib/stage';
import logoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

const PILL_SQUIRCLE = {
  borderRadius: 9999,
  cornerShape: 'squircle',
  WebkitCornerShape: 'squircle',
};

// ════════════════════════════════════════════════════════════════════════════
// Shared atoms — kept local so this project can evolve independently of
// training-inconsistencies. Lifting them into @lib/ui is a future cleanup.
// ════════════════════════════════════════════════════════════════════════════

// SceneTitle — fixed at top of TitledShot at 120 px. Same primitive
// pattern from training-inconsistencies; tracking + size locked to the
// type scale tokens.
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
        <p
          className="text-body font-normal"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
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

function ShotFrame({ children, maxWidth = 1100 }) {
  return (
    <div className="theme canvas-atmosphere absolute inset-0 flex items-center justify-center px-12">
      <div className="w-full" style={{ maxWidth }}>
        {children}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Intro + Outro
// ════════════════════════════════════════════════════════════════════════════
// Same intro2 word-stagger as training-inconsistencies — keeps the
// project family visually coherent (same opener language across every
// product video).
export function Scene_Intro() {
  return (
    <div className="theme" style={{ position: 'absolute', inset: 0 }}>
      <IntroOutro
        variant="intro2"
        theme="light"
        align="center"
        size={64}
        title="Member Roles & Access"
        subtitle="Give people what they need. Nothing more."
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
// Shared atoms for the team-roles UI surface
// ════════════════════════════════════════════════════════════════════════════

// Role color tokens — each role has a distinct hue family. These map to
// the chip background / foreground / dot colors. Owner is brand primary
// so the workspace owner reads as "you"; viewer is the most muted.
const ROLE_TOKENS = {
  owner:    { bg: 'hsl(231 100% 58% / 0.10)', fg: 'hsl(231 100% 50%)',  dot: 'hsl(231 100% 58%)',  label: 'Owner'    },
  editor:   { bg: 'hsl(280 70% 55% / 0.10)',  fg: 'hsl(280 70% 45%)',   dot: 'hsl(280 70% 55%)',   label: 'Editor'   },
  viewer:   { bg: 'hsl(220 8% 48% / 0.10)',   fg: 'hsl(220 8% 38%)',    dot: 'hsl(220 8% 50%)',    label: 'Viewer'   },
  billing:  { bg: 'hsl(160 65% 40% / 0.10)',  fg: 'hsl(160 70% 32%)',   dot: 'hsl(160 65% 40%)',   label: 'Billing'  },
  operator: { bg: 'hsl(195 85% 45% / 0.10)',  fg: 'hsl(195 85% 36%)',   dot: 'hsl(195 85% 45%)',   label: 'Operator' },
  trainer:  { bg: 'hsl(35 90% 50% / 0.12)',   fg: 'hsl(28 85% 42%)',    dot: 'hsl(35 90% 50%)',    label: 'Trainer'  },
  custom:   { bg: 'hsl(310 70% 55% / 0.10)',  fg: 'hsl(310 70% 45%)',   dot: 'hsl(310 70% 55%)',   label: 'Custom'   },
};

function RoleChip({ role, custom }) {
  const t = ROLE_TOKENS[role] || ROLE_TOKENS.viewer;
  const label = custom || t.label;
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 text-caption font-semibold"
      style={{ ...PILL_SQUIRCLE, background: t.bg, color: t.fg, letterSpacing: '0.005em' }}
    >
      <span style={{ width: 6, height: 6, borderRadius: 999, background: t.dot }} />
      {label}
    </span>
  );
}

// MemberRow — avatar + name + (optional) role chip in a tidy 2-column row.
// Used by the dashboard members list and the closing roster.
function MemberRow({ name, seed, bg = '#dbeafe', role, customRole, status }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2.5">
      <LocalAvatar seed={seed} size={36} bg={bg} />
      <span
        className="text-body-sm font-semibold flex-1 min-w-0 truncate"
        style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.005em' }}
      >
        {name}
      </span>
      {role && <RoleChip role={role} custom={customRole} />}
      {status && (
        <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
          {status}
        </span>
      )}
    </div>
  );
}

// FieldButton — looks like a select/input control. Used in the invite modal.
function FieldButton({ children, value, faded = false, suffix }) {
  return (
    <div
      className="squircle flex items-center gap-2 px-3.5 py-2.5 text-body-sm"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        color: faded ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))',
        boxShadow: 'var(--shadow-xs)',
        minHeight: 40,
      }}
    >
      <span className="flex-1 min-w-0 truncate" style={{ letterSpacing: '-0.005em' }}>
        {value || children}
      </span>
      {suffix}
    </div>
  );
}

// PrimaryButton / SecondaryButton — flat squircle buttons. No glow on
// primary (per project rule).
function PrimaryButton({ children, icon }) {
  return (
    <button
      className="squircle inline-flex items-center justify-center gap-2 px-4 py-2.5 text-label font-semibold"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: 'hsl(var(--primary))',
        color: 'hsl(var(--primary-foreground))',
        border: 'none',
        letterSpacing: '-0.005em',
      }}
    >
      {icon}
      {children}
    </button>
  );
}

function SecondaryButton({ children, icon }) {
  return (
    <button
      className="squircle inline-flex items-center justify-center gap-2 px-4 py-2.5 text-label font-semibold"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: 'hsl(var(--card))',
        color: 'hsl(var(--foreground))',
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow-xs)',
        letterSpacing: '-0.005em',
      }}
    >
      {icon}
      {children}
    </button>
  );
}

// Card — generic surface used by every panel in this project.
function Card({ children, padding = '24px', width, maxWidth, className = '', extraStyle = {} }) {
  return (
    <div
      className={`squircle ${className}`}
      style={{
        width, maxWidth,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
        padding,
        ...extraStyle,
      }}
    >
      {children}
    </div>
  );
}

function CardHeader({ title, action }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2
        className="text-body-lg font-bold"
        style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.01em' }}
      >
        {title}
      </h2>
      {action}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot A — Open small + invite modal.
// Composition: a calm "Support Bot" workspace (left, slightly recessed)
// with the active invite dialog overlapping it from the right (raised
// elevation, brand-tinted ring) — so the eye reads "this dialog is doing
// something on top of that workspace" rather than "two unrelated cards".
// ════════════════════════════════════════════════════════════════════════════
export function ShotA_OpenSmall() {
  return (
    <ShotFrame maxWidth={1280}>
      <div className="relative" style={{ height: 560 }}>

        {/* ── Workspace card (background, slightly recessed) ───────── */}
        <div
          style={{
            position: 'absolute',
            top: 60, left: 60,
            width: 520,
            opacity: 0.96,
          }}
        >
          <Card padding="0">
            {/* Project header */}
            <div
              className="flex items-center justify-between px-6 py-5"
              style={{ borderBottom: '1px solid hsl(var(--border))' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <ProjectMark />
                <div className="flex flex-col min-w-0">
                  <span
                    className="text-body font-bold truncate"
                    style={{ letterSpacing: '-0.01em' }}
                  >
                    Support Bot
                  </span>
                  <span
                    className="text-caption"
                    style={{ color: 'hsl(var(--muted-foreground))' }}
                  >
                    Project workspace
                  </span>
                </div>
              </div>
              <SecondaryButton icon={<PlusIcon />}>New Project</SecondaryButton>
            </div>

            {/* Members list — a single row at this stage of the story */}
            <div className="px-6 py-5">
              <div className="flex items-center justify-between mb-3">
                <span
                  className="text-micro font-bold uppercase tracking-wider"
                  style={{ color: 'hsl(var(--muted-foreground))' }}
                >
                  Members · 1
                </span>
                <PrimaryButton icon={<PlusIcon size={13} />}>Invite</PrimaryButton>
              </div>
              <div
                className="squircle flex flex-col"
                style={{
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid hsl(var(--border))',
                  overflow: 'hidden',
                }}
              >
                <MemberRow name="Sarah Chen" seed="Sarah Chen" bg="#fce7f3" role="owner" />
              </div>
            </div>
          </Card>
        </div>

        {/* ── Invite modal (foreground, raised) ───────────────────── */}
        <div
          style={{
            position: 'absolute',
            top: 0, right: 60,
            width: 540,
          }}
        >
          <div
            className="squircle"
            style={{
              borderRadius: 'var(--radius-2xl)',
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              boxShadow:
                'var(--shadow-xl), 0 0 0 6px hsl(var(--primary) / 0.04), var(--rim-light)',
              overflow: 'hidden',
            }}
          >
            {/* Modal header */}
            <div
              className="flex items-center justify-between px-7 py-5"
              style={{ borderBottom: '1px solid hsl(var(--border))' }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="squircle inline-flex items-center justify-center"
                  style={{
                    width: 36, height: 36,
                    borderRadius: 'var(--radius-sm)',
                    background: 'hsl(var(--primary) / 0.10)',
                    color: 'hsl(var(--primary))',
                  }}
                >
                  <UsersAddIcon size={18} />
                </span>
                <div className="flex flex-col">
                  <span
                    className="text-body font-bold"
                    style={{ letterSpacing: '-0.01em' }}
                  >
                    Invite teammates
                  </span>
                  <span
                    className="text-caption"
                    style={{ color: 'hsl(var(--muted-foreground))' }}
                  >
                    They'll get an email link to join.
                  </span>
                </div>
              </div>
              <span
                className="squircle inline-flex items-center justify-center"
                style={{
                  width: 32, height: 32,
                  borderRadius: 'var(--radius-xs)',
                  color: 'hsl(var(--muted-foreground))',
                  cursor: 'default',
                }}
              >
                <Icon name="cancel" size={16} />
              </span>
            </div>

            {/* Body */}
            <div className="px-7 py-6 flex flex-col gap-3">
              <span
                className="text-micro font-bold uppercase tracking-wider"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Email · Role
              </span>

              <div className="flex flex-col gap-2.5">
                <InviteRow email="alex@yourgpt.ai" role="operator" />
                <InviteRow email="jordan@yourgpt.ai" role="trainer" />
              </div>

              <button
                className="squircle inline-flex items-center gap-2 px-3 py-2 text-label font-semibold self-start mt-1"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  background: 'transparent',
                  color: 'hsl(var(--primary))',
                  border: '1px dashed hsl(var(--primary) / 0.30)',
                }}
              >
                <PlusIcon size={12} /> Add another
              </button>
            </div>

            {/* Footer */}
            <div
              className="flex items-center justify-between px-7 py-4"
              style={{
                borderTop: '1px solid hsl(var(--border))',
                background: 'hsl(var(--muted) / 0.35)',
              }}
            >
              <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
                2 invites · roles can be changed anytime
              </span>
              <div className="flex items-center gap-2">
                <SecondaryButton>Cancel</SecondaryButton>
                <PrimaryButton>Send invites</PrimaryButton>
              </div>
            </div>
          </div>
        </div>

      </div>
    </ShotFrame>
  );
}

// Project mark — squircle with the YourGPT logo, brand gradient. Used
// as the workspace identity in the project header.
function ProjectMark({ size = 36 }) {
  return (
    <span
      className="squircle inline-flex items-center justify-center shrink-0"
      style={{
        width: size, height: size,
        borderRadius: 'var(--radius-sm)',
        background:
          'radial-gradient(120% 120% at 30% 25%, hsl(231 100% 70%) 0%, hsl(var(--primary)) 55%, hsl(231 90% 50%) 100%)',
        boxShadow: 'inset 0 1px 0 hsl(0 0% 100% / 0.30), 0 6px 16px hsl(231 100% 50% / 0.18)',
      }}
    >
      <img
        src={logoUrl}
        alt=""
        style={{
          width: size * 0.6, height: size * 0.6,
          filter: 'brightness(0) invert(1)',
        }}
      />
    </span>
  );
}

// Invite row — email field + role chip, side-by-side. Uses InputField
// (input affordance, not button) so it reads as a form, not a list of
// buttons.
function InviteRow({ email, role }) {
  return (
    <div className="flex items-stretch gap-2">
      <div style={{ flex: 1 }}>
        <InputField value={email} />
      </div>
      <div style={{ width: 156 }}>
        <InputField suffix={<ChevronIcon size={11} />}>
          <RoleChip role={role} />
        </InputField>
      </div>
    </div>
  );
}

function InputField({ children, value, suffix }) {
  return (
    <div
      className="squircle flex items-center gap-2 px-3 py-2"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: 'hsl(var(--muted) / 0.55)',
        border: '1px solid hsl(var(--border))',
        minHeight: 40,
        boxShadow: 'inset 0 1px 0 hsl(0 0% 100% / 0.6)',
      }}
    >
      <span
        className="flex-1 min-w-0 truncate text-body-sm"
        style={{
          color: value ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
          letterSpacing: '-0.005em',
        }}
      >
        {value || children}
      </span>
      {suffix}
    </div>
  );
}

function UsersAddIcon({ size = 18 }) {
  // nudge-icons add-team — simplified
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="9" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3 19c0-2.761 2.686-5 6-5s6 2.239 6 5"
        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"
      />
      <path
        d="M17 8 V14 M14 11 H20"
        stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      />
    </svg>
  );
}

function PlusIcon({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M6 2 V10 M2 6 H10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}
function ChevronIcon({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" fill="none" aria-hidden="true" style={{ opacity: 0.6 }}>
      <path d="M3 4.5 L6 7.5 L9 4.5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Stub shots — each one is a placeholder card with the storyboard label.
// We'll fill these in as we iterate on each beat.
// ════════════════════════════════════════════════════════════════════════════
function StubShot({ frame, label, sub }) {
  return (
    <ShotFrame>
      <div
        className="squircle flex flex-col items-center justify-center gap-3 mx-auto"
        style={{
          width: 720, height: 360,
          borderRadius: 'var(--radius-2xl)',
          background: 'hsl(var(--card))',
          border: '1px solid hsl(var(--border))',
          boxShadow: 'var(--shadow-md), var(--rim-light)',
        }}
      >
        <span
          className="text-micro font-bold uppercase tracking-wider"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          Frame {frame}
        </span>
        <span
          className="text-title-2 font-bold"
          style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.02em' }}
        >
          {label}
        </span>
        {sub && (
          <span className="text-body" style={{ color: 'hsl(var(--muted-foreground))' }}>
            {sub}
          </span>
        )}
      </div>
    </ShotFrame>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ShotB_TitleCard — cold-open headline. Family.mp4-style minimalism: an
// eyebrow, a bold two-line headline (word-by-word stagger), a calm subtitle,
// then exit. Nothing else on screen — the whitespace IS the design.
//
// Pacing inside its 4-s sprite (5 → 9 s global):
//   0.00 → 0.40   eyebrow fades in ("YourGPT")
//   0.45 → 1.40   headline words stagger (~5 words × 200 ms)
//   1.55 → 2.10   subtitle fades in
//   2.10 → 3.40   held
//   3.60 → 4.00   exit fade
// ════════════════════════════════════════════════════════════════════════════
export function ShotB_TitleCard() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  const eyebrowP = Easing.easeOutExpo(clamp(localTime / 0.40, 0, 1));

  const HEADLINE_WORDS = ['Member', 'Roles', '&', 'Access'];
  const HEAD_START = 0.45;
  const HEAD_STAGGER = 0.20;

  const subtitleAt = HEAD_START + HEADLINE_WORDS.length * HEAD_STAGGER + 0.10;
  const subtitleP = Easing.easeOutExpo(clamp((localTime - subtitleAt) / 0.40, 0, 1));

  return (
    <div
      className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center"
      style={{ opacity: 1 - exit, padding: '60px 80px' }}
    >
      {/* Eyebrow — small, muted, uppercase */}
      <span
        className="text-caption font-bold uppercase"
        style={{
          letterSpacing: '0.16em',
          color: 'hsl(var(--muted-foreground))',
          marginBottom: 28,
          opacity: eyebrowP,
          transform: `translateY(${(1 - eyebrowP) * 6}px)`,
          willChange: 'opacity, transform',
        }}
      >
        YourGPT
      </span>

      {/* Headline — word-by-word stagger */}
      <h1
        className="font-bold text-center"
        style={{
          fontSize: 96,
          letterSpacing: '-0.04em',
          lineHeight: 1.05,
          color: 'hsl(var(--foreground))',
          marginBottom: 24,
        }}
      >
        {HEADLINE_WORDS.map((w, i) => {
          const at = HEAD_START + i * HEAD_STAGGER;
          const p  = Easing.easeOutBack(clamp((localTime - at) / 0.55, 0, 1));
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                marginRight: i === HEADLINE_WORDS.length - 1 ? 0 : '0.30em',
                opacity: clamp(p, 0, 1),
                transform: `translateY(${(1 - p) * 18}px)`,
                willChange: 'opacity, transform',
              }}
            >
              {w}
            </span>
          );
        })}
      </h1>

      {/* Subtitle — single line, calm */}
      <p
        className="text-center"
        style={{
          fontSize: 24,
          fontWeight: 500,
          letterSpacing: '-0.005em',
          color: 'hsl(var(--muted-foreground))',
          opacity: subtitleP,
          transform: `translateY(${(1 - subtitleP) * 8}px)`,
          willChange: 'opacity, transform',
        }}
      >
        Give people what they need. Nothing more.
      </p>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Sidebar primitive — used by Alex's view and Jordan's view. The same
// nav structure renders in both shots; only the `lit` set changes,
// driving the lit / muted color treatment per row. The visual jump
// between the two shots is the *story* — same product, different surface.
// ════════════════════════════════════════════════════════════════════════════

const SIDEBAR_GROUPS = [
  {
    label: 'Workspace',
    items: [
      { id: 'overview',      label: 'Overview',          icon: 'overview' },
      { id: 'liveActivity',  label: 'Live Activity',     icon: 'activity' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { id: 'conversations', label: 'Conversations',     icon: 'chat'        },
      { id: 'helpdesk',      label: 'Helpdesk',          icon: 'lifering'    },
      { id: 'contacts',      label: 'Contacts',          icon: 'addressbook' },
    ],
  },
  {
    label: 'Knowledge',
    items: [
      { id: 'training',      label: 'Training',          icon: 'brain'        },
      { id: 'automated',     label: 'Automated Responses', icon: 'wand'       },
      { id: 'integrations',  label: 'Integrations',      icon: 'plug'         },
    ],
  },
  {
    label: 'Admin',
    items: [
      { id: 'settings', label: 'Settings', icon: 'cog'   },
      { id: 'members',  label: 'Members',  icon: 'users' },
      { id: 'billing',  label: 'Billing',  icon: 'card'  },
    ],
  },
];

function SidebarPanel({ litSet, projectName = 'Support Bot' }) {
  return (
    <div
      className="squircle flex flex-col shrink-0"
      style={{
        width: 280,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
        overflow: 'hidden',
      }}
    >
      {/* Workspace mark */}
      <div
        className="flex items-center gap-3 px-5 py-4"
        style={{ borderBottom: '1px solid hsl(var(--border))' }}
      >
        <ProjectMark size={32} />
        <div className="flex flex-col min-w-0">
          <span
            className="text-body-sm font-bold truncate"
            style={{ letterSpacing: '-0.005em' }}
          >
            {projectName}
          </span>
          <span
            className="text-caption truncate"
            style={{ color: 'hsl(var(--muted-foreground))' }}
          >
            Project workspace
          </span>
        </div>
      </div>

      {/* Nav groups */}
      <nav className="flex flex-col py-3 px-2 gap-3">
        {SIDEBAR_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            <span
              className="px-3 pt-1 pb-1 text-micro font-bold uppercase tracking-wider"
              style={{ color: 'hsl(var(--muted-foreground) / 0.7)' }}
            >
              {group.label}
            </span>
            {group.items.map((item) => (
              <SidebarItem key={item.id} item={item} lit={litSet.has(item.id)} />
            ))}
          </div>
        ))}
      </nav>
    </div>
  );
}

function SidebarItem({ item, lit }) {
  return (
    <div
      className="squircle flex items-center gap-2.5 px-3 py-2 text-label font-medium"
      style={{
        borderRadius: 'var(--radius-sm)',
        background: lit ? 'hsl(var(--primary) / 0.10)' : 'transparent',
        color: lit ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
        opacity: lit ? 1 : 0.42,
        letterSpacing: '-0.005em',
      }}
    >
      <NavIcon name={item.icon} size={16} />
      <span className="truncate">{item.label}</span>
      {lit && (
        <span
          className="ml-auto"
          style={{
            width: 6, height: 6, borderRadius: 999,
            background: 'hsl(var(--primary))',
          }}
        />
      )}
    </div>
  );
}

// Compact icon set for the sidebar — paths trimmed from nudge-icons.
// Keeping these inline (vs. registering each in @lib/icons) so the
// project owns its own visual vocabulary without leaking icons to
// other animations.
function NavIcon({ name, size = 16 }) {
  const props = {
    width: size, height: size, viewBox: '0 0 24 24',
    fill: 'none', stroke: 'currentColor', strokeWidth: 1.7,
    strokeLinecap: 'round', strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (name) {
    case 'overview':
      return (
        <svg {...props}>
          <rect x="3" y="3"  width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="5" rx="2" />
          <rect x="13" y="10" width="8" height="11" rx="2" />
          <rect x="3"  y="13" width="8" height="8" rx="2" />
        </svg>
      );
    case 'activity':
      return (
        <svg {...props}>
          <path d="M3 12 H7 L9 6 L13 18 L15 12 H21" />
        </svg>
      );
    case 'chat':
      return (
        <svg {...props}>
          <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1Z" />
          <path d="M8 11 H8.01 M12 11 H12.01 M16 11 H16.01" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'lifering':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.5" />
          <path d="M5.5 5.5 L9.5 9.5 M14.5 14.5 L18.5 18.5 M14.5 9.5 L18.5 5.5 M5.5 18.5 L9.5 14.5" />
        </svg>
      );
    case 'addressbook':
      return (
        <svg {...props}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <circle cx="12" cy="11" r="2.5" />
          <path d="M8.5 17 c1-1.6 2.2-2.4 3.5-2.4 c1.3 0 2.5 .8 3.5 2.4" />
          <path d="M3 7 H5 M3 11 H5 M3 15 H5" />
        </svg>
      );
    case 'brain':
      return (
        <svg {...props}>
          <path d="M9 4 c-2.2 0-4 1.8-4 4 v0.5 c-1.2 0.6-2 1.8-2 3.2 c0 1.4 0.8 2.6 2 3.2 V16 c0 2.2 1.8 4 4 4 h0.5 c0.5 1.2 1.7 2 3 2 c2.2 0 4-1.8 4-4 V6 c0-2.2-1.8-4-4-4-1.3 0-2.5 0.8-3 2 H9z" />
          <path d="M9 8 H7 M9 12 H7 M9 16 H7" />
        </svg>
      );
    case 'wand':
      return (
        <svg {...props}>
          <path d="M5 19 L17 7" />
          <path d="M14 4 L16 6 L18 4 L16 2 Z" />
          <path d="M19 11 L21 13 M21 17 L19 19 M11 19 L9 21" />
        </svg>
      );
    case 'plug':
      return (
        <svg {...props}>
          <path d="M9 2 V6 M15 2 V6" />
          <path d="M7 6 H17 V11 a5 5 0 0 1-10 0 V6 Z" />
          <path d="M12 16 V22" />
        </svg>
      );
    case 'cog':
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2 V5 M12 19 V22 M2 12 H5 M19 12 H22 M4.9 4.9 L7 7 M17 17 L19.1 19.1 M4.9 19.1 L7 17 M17 7 L19.1 4.9" />
        </svg>
      );
    case 'users':
      return (
        <svg {...props}>
          <circle cx="9" cy="8" r="3.5" />
          <path d="M3 19 c0-2.8 2.7-5 6-5 s6 2.2 6 5" />
          <circle cx="17" cy="8" r="2.5" />
          <path d="M15 14 c1-0.5 2-0.7 2.5-0.7 c2.8 0 5.5 1.8 5.5 4.7" />
        </svg>
      );
    case 'card':
      return (
        <svg {...props}>
          <rect x="3" y="6" width="18" height="13" rx="2" />
          <path d="M3 10 H21" />
          <path d="M7 16 H10" />
        </svg>
      );
    default:
      return <svg {...props}><circle cx="12" cy="12" r="3" /></svg>;
  }
}

// User identity badge — shows whose POV the sidebar reflects.
function UserPOV({ name, seed, bg, role, customRole }) {
  return (
    <div
      className="squircle flex items-center gap-3 px-5 py-3"
      style={{
        borderRadius: 'var(--radius-pill)',
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
      }}
    >
      <span
        className="text-micro font-bold uppercase tracking-wider"
        style={{ color: 'hsl(var(--muted-foreground))' }}
      >
        Viewing as
      </span>
      <span style={{ width: 1, height: 18, background: 'hsl(var(--border))' }} />
      <LocalAvatar seed={seed} size={28} bg={bg} />
      <span
        className="text-body-sm font-bold"
        style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.005em' }}
      >
        {name}
      </span>
      <RoleChip role={role} custom={customRole} />
    </div>
  );
}

// Shared layout for Alex / Jordan views.
function RoleViewShot({ user, litItems, blurb }) {
  const litSet = new Set(litItems);
  return (
    <ShotFrame maxWidth={1280}>
      <div className="flex flex-col items-center gap-7">
        <UserPOV {...user} />
        <div className="relative">
          <SidebarPanel litSet={litSet} />
          {/* Side caption — pulls the eye to the meaning of the lit/grey split */}
          <div
            className="absolute left-full ml-12 top-1/2"
            style={{
              transform: 'translateY(-50%)',
              width: 360,
            }}
          >
            <span
              className="text-micro font-bold uppercase tracking-wider"
              style={{ color: 'hsl(var(--muted-foreground))' }}
            >
              {blurb.eyebrow}
            </span>
            <p
              className="text-title-3 font-bold mt-2"
              style={{
                color: 'hsl(var(--foreground))',
                letterSpacing: '-0.015em',
                lineHeight: 1.15,
              }}
            >
              {blurb.headline}
            </p>
            <p
              className="text-body mt-3"
              style={{ color: 'hsl(var(--muted-foreground))', letterSpacing: '-0.005em' }}
            >
              {blurb.sub}
            </p>
          </div>
        </div>
      </div>
    </ShotFrame>
  );
}

// Frame 3 — Alex's view: sidebar lights up Conversations/Helpdesk/Contacts; greys Training/Settings/Billing.
export function ShotC_AlexView() {
  return (
    <RoleViewShot
      user={{ name: 'Alex Reed', seed: 'Alex Reed', bg: '#dbeafe', role: 'operator' }}
      litItems={['overview', 'liveActivity', 'conversations', 'helpdesk', 'contacts']}
      blurb={{
        eyebrow: 'Alex · Operator',
        headline: 'Sees what they need to operate.',
        sub: 'Conversations, helpdesk, contacts. Training and billing stay out of reach.',
      }}
    />
  );
}

// Frame 4 — Jordan's view: lights up Training/Automated Responses; greys Settings/Billing/Members.
export function ShotD_JordanView() {
  return (
    <RoleViewShot
      user={{ name: 'Jordan Reyes', seed: 'Jordan Reyes', bg: '#fef3c7', role: 'trainer' }}
      litItems={['overview', 'liveActivity', 'training', 'automated']}
      blurb={{
        eyebrow: 'Jordan · Trainer',
        headline: 'Sees what they need to train.',
        sub: 'Training and automated responses. Operations and admin fade away.',
      }}
    />
  );
}
// ════════════════════════════════════════════════════════════════════════════
// Frame 5 — Two levels of roles. Two horizontal bands stacked: the
// Organization tier (4 roles) and the Project tier (6 roles, including
// Custom). The band visual cleanly separates the two scopes; chip
// styling is shared with the rest of the project.
// ════════════════════════════════════════════════════════════════════════════
function RoleBand({ tier, scope, blurb, roles }) {
  return (
    <div
      className="squircle flex items-center gap-7 px-7 py-6"
      style={{
        borderRadius: 'var(--radius-2xl)',
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        boxShadow: 'var(--shadow-md), var(--rim-light)',
      }}
    >
      {/* Tier label */}
      <div className="flex flex-col gap-1 shrink-0" style={{ width: 240 }}>
        <span
          className="text-micro font-bold uppercase tracking-wider"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          {tier}
        </span>
        <span
          className="text-title-3 font-bold"
          style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.015em' }}
        >
          {scope}
        </span>
        <span
          className="text-label"
          style={{ color: 'hsl(var(--muted-foreground))' }}
        >
          {blurb}
        </span>
      </div>

      <span style={{ width: 1, alignSelf: 'stretch', background: 'hsl(var(--border))' }} />

      {/* Role chips */}
      <div className="flex flex-wrap items-center gap-2.5">
        {roles.map((r) =>
          typeof r === 'string'
            ? <RoleChip key={r} role={r} />
            : <RoleChip key={r.custom} role="custom" custom={r.custom} />
        )}
      </div>
    </div>
  );
}

export function ShotE_TwoLevels() {
  return (
    <TitledShot
      title="Two levels of roles."
      subtitle="Same person, different access per project — if you need it."
      contentMaxWidth={1180}
    >
      <div className="flex flex-col gap-5">
        <RoleBand
          tier="Tier 1"
          scope="Organization"
          blurb="Workspace-wide. Assigned once."
          roles={['owner', 'editor', 'viewer', 'billing']}
        />
        <RoleBand
          tier="Tier 2"
          scope="Project"
          blurb="Per project. Re-assignable."
          roles={['owner', 'editor', 'viewer', 'operator', 'trainer', { custom: '+ Custom' }]}
        />
      </div>
    </TitledShot>
  );
}
// ════════════════════════════════════════════════════════════════════════════
// Frame 6 — Custom Role Builder. Hero scene; gets the most screen time.
// Two-column layout: left = name field + role color preview; right = the
// 14-module permission matrix with Read / Write / Advanced toggles.
// ════════════════════════════════════════════════════════════════════════════

// Permission matrix data — driven from the spec doc. `tiers` is a 3-bit
// number: bit 0 = Read, bit 1 = Write, bit 2 = Advanced. Anything beyond
// what the module supports just doesn't render.
const MODULE_ROWS = [
  { id: 'overview',     label: 'Overview',            supports: ['R'],            granted: ['R']             },
  { id: 'liveActivity', label: 'Live Activity',       supports: ['R'],            granted: ['R']             },
  { id: 'conversations',label: 'Conversations',       supports: ['R','W','A'],    granted: ['R','W','A']     },
  { id: 'helpdesk',     label: 'Helpdesk',            supports: ['R','W'],        granted: ['R','W']         },
  { id: 'contacts',     label: 'Contacts',            supports: ['R','W'],        granted: ['R','W']         },
  { id: 'integrations', label: 'Integrations',        supports: ['R','W'],        granted: ['R']             },
  { id: 'automated',    label: 'Automated Responses', supports: ['R','W'],        granted: ['R','W']         },
  { id: 'functions',    label: 'Functions',           supports: ['R','W'],        granted: ['R']             },
  { id: 'studio',       label: 'Studio / Flows',      supports: ['R','W'],        granted: []                },
  { id: 'training',     label: 'Training',            supports: ['R','W'],        granted: []                },
  { id: 'campaigns',    label: 'Campaigns',           supports: ['R','W'],        granted: ['R','W']         },
  { id: 'debugging',    label: 'Debugging',           supports: ['R','W'],        granted: ['R']             },
  { id: 'settings',     label: 'Settings',            supports: ['R','W'],        granted: []                },
  { id: 'members',      label: 'Members',             supports: ['R','W'],        granted: []                },
];

function PermissionPill({ tier, granted, supported }) {
  const labels = { R: 'Read', W: 'Write', A: 'Advanced' };
  if (!supported) {
    return (
      <span
        className="squircle inline-flex items-center justify-center px-2.5 py-1 text-caption font-semibold"
        style={{
          borderRadius: 'var(--radius-pill)',
          background: 'hsl(var(--muted) / 0.5)',
          color: 'hsl(var(--muted-foreground) / 0.5)',
          border: '1px dashed hsl(var(--border))',
          minWidth: 70, opacity: 0.5,
        }}
      >
        —
      </span>
    );
  }
  if (granted) {
    const tone =
      tier === 'A' ? { bg: 'hsl(310 70% 55% / 0.12)', fg: 'hsl(310 70% 42%)' } :
      tier === 'W' ? { bg: 'hsl(231 100% 58% / 0.12)', fg: 'hsl(231 100% 50%)' } :
                     { bg: 'hsl(195 85% 45% / 0.12)', fg: 'hsl(195 85% 36%)' };
    return (
      <span
        className="squircle inline-flex items-center justify-center gap-1 px-2.5 py-1 text-caption font-semibold"
        style={{
          borderRadius: 'var(--radius-pill)',
          background: tone.bg,
          color: tone.fg,
          minWidth: 70,
          letterSpacing: '0.005em',
        }}
      >
        <Icon name="check" size={11} />
        {labels[tier]}
      </span>
    );
  }
  return (
    <span
      className="squircle inline-flex items-center justify-center px-2.5 py-1 text-caption font-semibold"
      style={{
        borderRadius: 'var(--radius-pill)',
        background: 'transparent',
        color: 'hsl(var(--muted-foreground))',
        border: '1px solid hsl(var(--border))',
        minWidth: 70,
      }}
    >
      {labels[tier]}
    </span>
  );
}

// ModuleRow — supports an `appearAt` localTime so the parent can stagger
// rows in top-to-bottom. Without `appearAt` the row renders fully visible
// (back-compat; nothing else in the project relies on the animation).
function ModuleRow({ row, appearAt }) {
  const { localTime } = useSprite();
  const has = (t) => row.granted.includes(t);
  const can = (t) => row.supports.includes(t);
  const p = appearAt == null
    ? 1
    : Easing.easeOutBack(clamp((localTime - appearAt) / 0.50, 0, 1));
  return (
    <div
      className="grid items-center gap-3 px-5 py-3"
      style={{
        gridTemplateColumns: '1fr 70px 70px 70px',
        borderBottom: '1px solid hsl(var(--border))',
        opacity: clamp(p, 0, 1),
        transform: `translateY(${(1 - p) * 14}px)`,
        willChange: 'opacity, transform',
      }}
    >
      <span className="text-body-sm font-semibold" style={{ letterSpacing: '-0.005em' }}>
        {row.label}
      </span>
      <PermissionPill tier="R" granted={has('R')} supported={can('R')} />
      <PermissionPill tier="W" granted={has('W')} supported={can('W')} />
      <PermissionPill tier="A" granted={has('A')} supported={can('A')} />
    </div>
  );
}

export function ShotF_CustomRole() {
  const grantedCount = MODULE_ROWS.reduce((n, r) => n + r.granted.length, 0);
  return (
    <ShotFrame maxWidth={1280}>
      <Card padding="0">
        {/* Header */}
        <div
          className="flex items-center justify-between px-7 py-5"
          style={{ borderBottom: '1px solid hsl(var(--border))' }}
        >
          <div className="flex items-center gap-3">
            <span
              className="squircle inline-flex items-center justify-center"
              style={{
                width: 36, height: 36,
                borderRadius: 'var(--radius-sm)',
                background: 'hsl(310 70% 55% / 0.10)',
                color: 'hsl(310 70% 45%)',
              }}
            >
              <Icon name="edit" size={16} />
            </span>
            <div className="flex flex-col">
              <span className="text-body font-bold" style={{ letterSpacing: '-0.01em' }}>
                Create custom role
              </span>
              <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
                14 modules · Read · Write · Advanced
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <SecondaryButton>Cancel</SecondaryButton>
            <PrimaryButton>Save role</PrimaryButton>
          </div>
        </div>

        <div className="grid" style={{ gridTemplateColumns: '320px 1fr' }}>
          {/* Left column: name + meta */}
          <div
            className="flex flex-col gap-5 px-7 py-6"
            style={{ borderRight: '1px solid hsl(var(--border))', background: 'hsl(var(--muted) / 0.30)' }}
          >
            <div className="flex flex-col gap-2">
              <span
                className="text-micro font-bold uppercase tracking-wider"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Role name
              </span>
              <div
                className="squircle px-3.5 py-2.5 text-body font-semibold"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  background: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--primary) / 0.40)',
                  boxShadow: '0 0 0 4px hsl(var(--primary) / 0.08)',
                  letterSpacing: '-0.005em',
                }}
              >
                Support Lead
                <span
                  aria-hidden="true"
                  style={{
                    display: 'inline-block', width: 2, height: 18, marginLeft: 2,
                    background: 'hsl(var(--primary))',
                    verticalAlign: 'text-bottom',
                  }}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span
                className="text-micro font-bold uppercase tracking-wider"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Preview
              </span>
              <div>
                <RoleChip role="custom" custom="Support Lead" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span
                className="text-micro font-bold uppercase tracking-wider"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Granted
              </span>
              <div className="flex items-baseline gap-2">
                <span
                  className="text-title-2 font-bold"
                  style={{ color: 'hsl(var(--foreground))', letterSpacing: '-0.025em' }}
                >
                  {grantedCount}
                </span>
                <span className="text-body-sm" style={{ color: 'hsl(var(--muted-foreground))' }}>
                  / {MODULE_ROWS.reduce((n, r) => n + r.supports.length, 0)} permissions
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2 mt-auto">
              <span
                className="text-micro font-bold uppercase tracking-wider"
                style={{ color: 'hsl(var(--muted-foreground))' }}
              >
                Tip
              </span>
              <p className="text-body-sm" style={{ color: 'hsl(var(--muted-foreground))', lineHeight: 1.5 }}>
                Start from a default role and dial individual modules up or down.
              </p>
            </div>
          </div>

          {/* Right column: permission matrix */}
          <div className="flex flex-col">
            {/* Column header */}
            <div
              className="grid gap-3 px-5 py-3 text-micro font-bold uppercase tracking-wider"
              style={{
                gridTemplateColumns: '1fr 70px 70px 70px',
                color: 'hsl(var(--muted-foreground))',
                background: 'hsl(var(--muted) / 0.30)',
                borderBottom: '1px solid hsl(var(--border))',
              }}
            >
              <span>Module</span>
              <span style={{ textAlign: 'center' }}>Read</span>
              <span style={{ textAlign: 'center' }}>Write</span>
              <span style={{ textAlign: 'center' }}>Advanced</span>
            </div>

            {/* Rows — stagger top-to-bottom; each row springs in with a
                small translateY + easeOutBack overshoot. ~90 ms per row,
                ~1.5 s for the full 14-row sweep. */}
            <div className="flex flex-col" style={{ maxHeight: 480, overflow: 'hidden' }}>
              {MODULE_ROWS.map((row, i) => (
                <ModuleRow key={row.id} row={row} appearAt={0.30 + i * 0.09} />
              ))}
            </div>
          </div>
        </div>
      </Card>
    </ShotFrame>
  );
}
// ════════════════════════════════════════════════════════════════════════════
// Frame 7 — Per-project independence. Same Alex, three projects, three
// different roles — including "no access" on the third. The visual
// metaphor: same person; the *project line* is what gates access.
// ════════════════════════════════════════════════════════════════════════════
function ProjectAccessTile({ projectName, hue, role, denied = false }) {
  return (
    <div
      className="squircle flex flex-col gap-3 px-5 py-5"
      style={{
        width: 240,
        background: 'hsl(var(--card))',
        border: `1px solid ${denied ? 'hsl(var(--destructive) / 0.25)' : 'hsl(var(--border))'}`,
        borderRadius: 'var(--radius-xl)',
        boxShadow: denied
          ? 'var(--shadow-md), 0 0 0 4px hsl(var(--destructive) / 0.05)'
          : 'var(--shadow-md), var(--rim-light)',
        opacity: denied ? 0.86 : 1,
      }}
    >
      <div className="flex items-center gap-3">
        <span
          className="squircle inline-flex items-center justify-center"
          style={{
            width: 32, height: 32,
            borderRadius: 'var(--radius-sm)',
            background: hue,
            color: '#fff',
          }}
        >
          <RobotIcon size={18} />
        </span>
        <span className="text-body font-bold" style={{ letterSpacing: '-0.005em' }}>
          {projectName}
        </span>
      </div>
      <div>
        {denied ? (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-caption font-semibold"
            style={{
              ...PILL_SQUIRCLE,
              background: 'hsl(var(--destructive) / 0.10)',
              color: 'hsl(var(--destructive))',
            }}
          >
            <Icon name="cancel" size={11} />
            No access
          </span>
        ) : (
          <RoleChip role={role} />
        )}
      </div>
      <span
        className="text-caption"
        style={{ color: 'hsl(var(--muted-foreground))' }}
      >
        {denied
          ? 'Access stops at the project line.'
          : `Permissions follow the ${ROLE_TOKENS[role].label.toLowerCase()} preset.`}
      </span>
    </div>
  );
}

function RobotIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="9" width="14" height="10" rx="3" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="9" cy="14" r="1.2" fill="currentColor" />
      <circle cx="15" cy="14" r="1.2" fill="currentColor" />
      <path d="M12 5 V9 M10 5 H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function ShotG_PerProject() {
  return (
    <TitledShot
      title="One person. Different projects."
      subtitle="Access stops at the project line."
      contentMaxWidth={1180}
    >
      <div className="flex items-center justify-center gap-9">
        {/* Alex identity column */}
        <div className="flex flex-col items-center gap-3 shrink-0">
          <LocalAvatar seed="Alex Reed" size={140} bg="#dbeafe" />
          <span className="text-title-3 font-bold" style={{ letterSpacing: '-0.015em' }}>
            Alex Reed
          </span>
          <span
            className="text-label"
            style={{ color: 'hsl(var(--muted-foreground))' }}
          >
            Same teammate
          </span>
        </div>

        {/* Connecting strokes */}
        <svg width="120" height="220" viewBox="0 0 120 220" aria-hidden="true">
          <path
            d="M0 110 C 60 110 60 30 120 30 M0 110 H120 M0 110 C 60 110 60 190 120 190"
            stroke="hsl(var(--border))" strokeWidth="1.5" fill="none"
          />
        </svg>

        {/* Three project tiles */}
        <div className="flex flex-col gap-4">
          <ProjectAccessTile
            projectName="Support Bot"
            hue="radial-gradient(120% 120% at 30% 25%, hsl(231 100% 70%), hsl(var(--primary)) 55%, hsl(231 90% 50%))"
            role="operator"
          />
          <ProjectAccessTile
            projectName="Sales Bot"
            hue="radial-gradient(120% 120% at 30% 25%, hsl(35 95% 65%), hsl(28 90% 50%) 55%, hsl(20 85% 38%))"
            role="viewer"
          />
          <ProjectAccessTile
            projectName="HR Bot"
            hue="radial-gradient(120% 120% at 30% 25%, hsl(0 0% 70%), hsl(0 0% 55%) 55%, hsl(0 0% 35%))"
            denied
          />
        </div>
      </div>
    </TitledShot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Frame 8 — Audit log. The script asks for ONE card, not a scrolling
// timeline ("the timeline animation reads as filler"). So we render
// exactly one entry — invite + actor + timestamp + status — and let the
// caption carry the meaning.
// ════════════════════════════════════════════════════════════════════════════
export function ShotH_AuditLog() {
  const { localTime } = useSprite();

  // Real card pops in first with an easeOutBack overshoot.
  const cardP = Easing.easeOutBack(clamp((localTime - 0.55) / 0.55, 0, 1));
  // Ghost cards stagger after, hinting the log goes deeper.
  const ghost1P = Easing.easeOutExpo(clamp((localTime - 1.05) / 0.45, 0, 1));
  const ghost2P = Easing.easeOutExpo(clamp((localTime - 1.30) / 0.45, 0, 1));
  // Soft "live" pulse on the icon disc — sin oscillation, settles after 4 s.
  const pulseFade = clamp(1 - (localTime - 1.5) / 2.5, 0, 1);
  const pulseScale = 1 + Math.sin(localTime * 4.2) * 0.06 * pulseFade;

  return (
    <TitledShot
      title="Everything is logged."
      subtitle="Invites, role changes, removals — all tracked."
      contentMaxWidth={780}
    >
      <div className="flex flex-col gap-5">
        <div
          style={{
            opacity: clamp(cardP, 0, 1),
            transform: `translateY(${(1 - cardP) * 16}px) scale(${0.97 + clamp(cardP, 0, 1) * 0.03})`,
            transformOrigin: '50% 50%',
            willChange: 'opacity, transform',
          }}
        >
          <Card padding="0">
            <div className="flex items-center gap-4 px-6 py-5">
              <span
                className="squircle inline-flex items-center justify-center shrink-0"
                style={{
                  width: 44, height: 44,
                  borderRadius: 'var(--radius-md)',
                  background: 'hsl(195 85% 45% / 0.10)',
                  color: 'hsl(195 85% 36%)',
                  transform: `scale(${pulseScale})`,
                  willChange: 'transform',
                }}
              >
                <UsersAddIcon size={20} />
              </span>
              <div className="flex flex-col flex-1 min-w-0 gap-0.5">
                <span
                  className="text-body font-semibold"
                  style={{ letterSpacing: '-0.005em' }}
                >
                  Alex invited as <strong style={{ color: 'hsl(195 85% 36%)' }}>Operator</strong>
                </span>
                <span
                  className="text-caption"
                  style={{ color: 'hsl(var(--muted-foreground))' }}
                >
                  By Sarah Chen · Support Bot · 2 min ago
                </span>
              </div>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-caption font-semibold"
                style={{
                  ...PILL_SQUIRCLE,
                  background: 'hsl(var(--success) / 0.12)',
                  color: 'hsl(var(--success))',
                }}
              >
                <Icon name="check" size={11} /> Accepted
              </span>
            </div>
          </Card>
        </div>

        {/* Faded ghost cards — hint the log goes deeper without showing more.
            Stagger their entrance after the real card lands. */}
        <div className="flex flex-col gap-3">
          <div
            className="squircle"
            style={{
              height: 56,
              borderRadius: 'var(--radius-xl)',
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              opacity: ghost1P * 0.4,
              transform: `translateY(${(1 - ghost1P) * 12}px) scale(${0.96})`,
              willChange: 'opacity, transform',
            }}
          />
          <div
            className="squircle"
            style={{
              height: 56,
              borderRadius: 'var(--radius-xl)',
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              opacity: ghost2P * 0.24,
              transform: `translateY(${(1 - ghost2P) * 12}px) scale(${0.92})`,
              willChange: 'opacity, transform',
            }}
          />
        </div>
      </div>
    </TitledShot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Frame 9 — Final member roster. Closes the loop: started with Sarah
// alone; closes with 4 members, including a custom-role teammate. The
// last row uses the `custom` color family + the actual custom name.
// ════════════════════════════════════════════════════════════════════════════
export function ShotI_FinalMembers() {
  return (
    <TitledShot
      title="Right access for everyone."
      subtitle="Default roles. Or build your own."
      contentMaxWidth={760}
    >
      <Card padding="0">
        <div
          className="flex items-center justify-between px-7 py-5"
          style={{ borderBottom: '1px solid hsl(var(--border))' }}
        >
          <div className="flex items-center gap-3">
            <ProjectMark />
            <div className="flex flex-col">
              <span className="text-body font-bold" style={{ letterSpacing: '-0.01em' }}>
                Support Bot
              </span>
              <span className="text-caption" style={{ color: 'hsl(var(--muted-foreground))' }}>
                Members · 4
              </span>
            </div>
          </div>
          <PrimaryButton icon={<PlusIcon size={13} />}>Invite</PrimaryButton>
        </div>
        <div
          className="squircle flex flex-col mx-7 my-5"
          style={{
            borderRadius: 'var(--radius-md)',
            border: '1px solid hsl(var(--border))',
            overflow: 'hidden',
          }}
        >
          <MemberRow name="Sarah Chen"   seed="Sarah Chen"   bg="#fce7f3" role="owner"    />
          <div style={{ borderTop: '1px solid hsl(var(--border))' }} />
          <MemberRow name="Alex Reed"   seed="Alex Reed"   bg="#dbeafe" role="operator" />
          <div style={{ borderTop: '1px solid hsl(var(--border))' }} />
          <MemberRow name="Jordan Reyes" seed="Jordan Reyes" bg="#fef3c7" role="trainer"  />
          <div style={{ borderTop: '1px solid hsl(var(--border))' }} />
          <MemberRow
            name="Maya Okafor"
            seed="Maya Okafor"
            bg="#f3e8ff"
            role="custom"
            customRole="Support Lead"
          />
        </div>
      </Card>
    </TitledShot>
  );
}
