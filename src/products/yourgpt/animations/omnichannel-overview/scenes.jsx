// Omnichannel Overview — every scene + atom for the 50 s explainer.
// Architectural reference: stripe-actions/. Same Stage + Sprite + useSprite
// pattern; same theme-token discipline (no hardcoded data-theme; brand colors
// stay literal but everything else reads from hsl(var(--*))).
import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';

// Per-platform bubble components — each chatbot project owns its own
// bubble visual language. We pull only the message-shape primitives
// (rows / bubbles / inline atoms) so scenes can drop them onto the canvas
// without bringing the surrounding phone-frame chrome.
import {
  WaChatRow,
  WaTextBubble,
} from '../whatsapp-chatbot/bubbles.jsx';
import {
  IgChatRow,
  IgTextBubble,
  IgMeta,
} from '../instagram-chatbot/bubbles.jsx';
import {
  DcChannel,
  DcMessage,
  DcSlash,
  DcCode,
} from '../discord-chatbot/bubbles.jsx';
import {
  EmThread,
  EmMessage,
} from '../email-chatbot/bubbles.jsx';

// Logos — sourced from the shared /assets/ store via the @assets alias.
import whatsappLogoUrl   from '@assets/third-party-svg-logos/social/whatsapp/whatsapp.svg';
import instagramLogoUrl  from '@assets/third-party-svg-logos/social/instagram/instagram.svg';
import telegramLogoUrl   from '@assets/third-party-svg-logos/social/telegram/telegram.svg';
import discordLogoUrl    from '@assets/third-party-svg-logos/social/discord/discord.svg';
import messengerLogoUrl  from '@assets/third-party-svg-logos/social/messenger/messenger.svg';
import slackLogoUrl      from '@assets/third-party-svg-logos/social/slack/slack.svg';
import lineLogoUrl       from '@assets/third-party-svg-logos/social/line/line.svg';
import gmailLogoUrl      from '@assets/third-party-svg-logos/google/gmail/gmail.svg';
import twilioLogoUrl     from '@assets/third-party-svg-logos/saas/twilio/twilio.svg';
import yourgptLogoUrl    from '@product/yourgpt/assets/yourgpt-logo.svg';
import yourgptChatbotLogo from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// ════════════════════════════════════════════════════════════════════════════
// Channel data table — single source of truth. brand = literal hex (logo
// fidelity); accent = HSL alt for soft fills; logo = bundled SVG URL.
// ════════════════════════════════════════════════════════════════════════════
const CHANNELS = {
  whatsapp:  { key: 'whatsapp',  name: 'WhatsApp',  brand: '#25D366', accent: 'hsl(142 70% 36%)', logo: whatsappLogoUrl  },
  instagram: { key: 'instagram', name: 'Instagram', brand: '#E4405F', accent: 'hsl(340 80% 55%)', logo: instagramLogoUrl,
               gradient: 'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)' },
  telegram:  { key: 'telegram',  name: 'Telegram',  brand: '#229ED9', accent: 'hsl(199 70% 48%)', logo: telegramLogoUrl  },
  gmail:     { key: 'gmail',     name: 'Email',     brand: '#EA4335', accent: 'hsl(4 78% 56%)',   logo: gmailLogoUrl     },
  discord:   { key: 'discord',   name: 'Discord',   brand: '#5865F2', accent: 'hsl(235 86% 65%)', logo: discordLogoUrl   },
  web:       { key: 'web',       name: 'Website',   brand: '#2949FF', accent: 'hsl(231 100% 58%)', logo: yourgptLogoUrl   },
};

// ════════════════════════════════════════════════════════════════════════════
// Brand atoms
// ════════════════════════════════════════════════════════════════════════════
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
        src={yourgptLogoUrl}
        alt="YourGPT"
        style={{
          width: size * 0.58, height: size * 0.58,
          filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 90% 25% / 0.35))',
        }}
      />
    </div>
  );
}

// LogoDisc — generic colored circle that holds a brand SVG. Used for the
// chaos grid + the lockup-inline mark. `bg` overrides the default brand fill.
function LogoDisc({ channel, size = 80, bg, padding = 0.22 }) {
  const c = CHANNELS[channel] || channel;
  const finalBg = bg ?? c.gradient ?? c.brand;
  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size, height: size,
        background: finalBg,
        boxShadow:
          '0 12px 28px -10px hsl(0 0% 0% / 0.30), inset 0 1px 0 hsl(0 0% 100% / 0.18)',
      }}
    >
      <img
        src={c.logo}
        alt={c.name}
        style={{
          width: size * (1 - padding * 2),
          height: size * (1 - padding * 2),
          filter: 'brightness(0) invert(1)',
        }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Bubble + chat atoms — adapted from stripe-actions/scenes.jsx so the chat
// vocabulary is identical across YourGPT animations.
// ════════════════════════════════════════════════════════════════════════════
function Bubble({ children, tone = 'bot', brand, tight = false }) {
  const isUser = tone === 'user';
  const userBg = brand ? brand : 'hsl(var(--primary))';
  return (
    <div
      className={`px-4 ${tight ? 'py-2' : 'py-2.5'} text-body-sm font-medium inline-block`}
      style={{
        borderRadius: 18,
        background: isUser ? userBg : 'hsl(var(--card))',
        color: isUser ? '#fff' : 'hsl(var(--foreground))',
        border: isUser ? 'none' : '1px solid hsl(var(--border))',
        boxShadow: isUser
          ? `0 6px 20px -8px ${brand || 'hsl(var(--primary))'}40`
          : '0 4px 12px -6px hsl(0 0% 0% / 0.10)',
        letterSpacing: '-0.005em',
        maxWidth: '90%',
        lineHeight: 1.45,
        fontSize: 18,
      }}
    >
      {children}
    </div>
  );
}

function UserMsg({ children, brand, appearAt = 0 }) {
  const { localTime } = useSprite();
  const p = Easing.easeOutExpo(clamp((localTime - appearAt) / 0.4, 0, 1));
  return (
    <div
      className="self-end flex max-w-full"
      style={{ opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}
    >
      <Bubble tone="user" brand={brand}>{children}</Bubble>
    </div>
  );
}

function BotMsg({ children, appearAt = 0 }) {
  const { localTime } = useSprite();
  const p = Easing.easeOutExpo(clamp((localTime - appearAt) / 0.4, 0, 1));
  return (
    <div
      className="self-start flex items-end gap-2 max-w-full"
      style={{ opacity: p, transform: `translateY(${(1 - p) * 10}px)` }}
    >
      <BotAvatarPrimary size={32} />
      <Bubble tone="bot">{children}</Bubble>
    </div>
  );
}

// ChatWindow — a small, channel-agnostic chat surface used inside each
// channel-beat shot. Header carries the channel mark + name; body is a
// vertical message stack; optional bottom toast pill.
function ChatWindow({ channel, width = 560, height = 380, children, toast, toastAt }) {
  const c = CHANNELS[channel];
  const { localTime } = useSprite();
  const toastP = toastAt != null
    ? Easing.easeOutBack(clamp((localTime - toastAt) / 0.45, 0, 1))
    : 0;

  return (
    <div
      className="flex flex-col shrink-0 overflow-hidden relative"
      style={{
        width,
        height,
        background: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        borderRadius: 22,
        boxShadow: '0 30px 80px -30px hsl(0 0% 0% / 0.30), 0 4px 14px -6px hsl(0 0% 0% / 0.08)',
      }}
    >
      {/* Header */}
      <div
        className="flex items-center gap-3 px-5 py-3.5 shrink-0"
        style={{
          borderBottom: '1px solid hsl(var(--border))',
          background: 'hsl(var(--card))',
        }}
      >
        <LogoDisc channel={channel} size={28} padding={0.20} />
        <div className="flex flex-col leading-tight">
          <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: '-0.005em' }}>
            {c.name}
          </span>
          <span style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
            ● online
          </span>
        </div>
      </div>

      {/* Body */}
      <div
        className="flex-1 flex flex-col gap-3 px-5 py-5 min-h-0 overflow-hidden"
        style={{ background: 'hsl(var(--background))' }}
      >
        {children}
      </div>

      {/* Toast pill */}
      {toast && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            bottom: 18,
            transform: `translate(-50%, ${(1 - toastP) * 24}px) scale(${0.92 + toastP * 0.08})`,
            opacity: toastP,
            background: c.brand,
            color: '#fff',
            padding: '8px 16px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: '-0.005em',
            boxShadow: `0 10px 24px -8px ${c.brand}55`,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            whiteSpace: 'nowrap',
          }}
        >
          <span style={{
            display: 'inline-block', width: 6, height: 6, borderRadius: 999,
            background: '#fff',
          }} />
          {toast}
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Helpers
// ════════════════════════════════════════════════════════════════════════════
function FadeWrap({ children, exitDur = 0.4, enterDur = 0.4 }) {
  const { localTime, duration } = useSprite();
  const enter = Easing.easeOutExpo(clamp(localTime / enterDur, 0, 1));
  const exit = clamp((localTime - (duration - exitDur)) / exitDur, 0, 1);
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ opacity: enter * (1 - exit) }}
    >
      {children}
    </div>
  );
}

// LockupLine — the big "[verb] on [logo] [Brand]" headline that anchors each
// channel beat. Prefix in foreground, brand mark inline (logo + name in
// brand color).
function LockupLine({ verb, channel, fontSize = 64, appearAt = 0 }) {
  const c = CHANNELS[channel];
  const { localTime } = useSprite();
  const p = Easing.easeOutExpo(clamp((localTime - appearAt) / 0.5, 0, 1));
  return (
    <div
      style={{
        opacity: p,
        transform: `translateY(${(1 - p) * 14}px)`,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        fontSize,
        fontWeight: 600,
        letterSpacing: '-0.025em',
        lineHeight: 1.05,
        color: 'hsl(var(--foreground))',
        whiteSpace: 'nowrap',
      }}
    >
      <span>{verb}</span>
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          color: c.brand,
          fontWeight: 700,
        }}
      >
        <LogoDisc channel={channel} size={fontSize * 0.92} padding={0.22} />
        <span>{c.name}</span>
      </span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// LogoTile — Apple-app-icon-style rounded square. Holds a brand SVG on a
// brand-coloured background. Used by the punch-in intro and the channel
// lockup reel that lands on Slack.
// ════════════════════════════════════════════════════════════════════════════
const TILE_BG = {
  whatsapp: '#25D366',
  // Match telegram.svg's built-in circle gradient so its transparent
  // corners blend with the rounded-square tile.
  telegram: 'linear-gradient(180deg,#2AABEE 0%,#229ED9 100%)',
  discord:  '#5865F2',
  slack:    '#4A154B',
  instagram:'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)',
  gmail:    '#FFFFFF',
  web:      'hsl(var(--primary))',
  // YourGPT brand — used as the destination of the Discord→YourGPT morph.
  yourgpt: 'linear-gradient(135deg,hsl(231 100% 65%) 0%,hsl(231 90% 50%) 100%)',
};

const TILE_LOGO_URL = {
  whatsapp:  whatsappLogoUrl,
  telegram:  telegramLogoUrl,
  discord:   discordLogoUrl,
  slack:     slackLogoUrl,
  instagram: instagramLogoUrl,
  gmail:     gmailLogoUrl,
  web:       yourgptLogoUrl,
  yourgpt:   yourgptChatbotLogo,
};

// These bundled SVGs already carry their own colours — don't invert them.
// Telegram includes its blue circle + white plane in-svg.
const TILE_KEEP_COLOR = new Set(['slack', 'instagram', 'telegram']);

function LogoTile({ channel, size = 96, radius = 0.22, padding = 0.2 }) {
  const url = TILE_LOGO_URL[channel];
  const bg = TILE_BG[channel] || '#222';
  const keepColor = TILE_KEEP_COLOR.has(channel);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * radius,
        background: bg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <img
        src={url}
        alt=""
        style={{
          width: size * (1 - padding * 2),
          height: size * (1 - padding * 2),
          filter: keepColor ? 'none' : 'brightness(0) invert(1)',
          display: 'block',
        }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 0 — Shared-element intro (0 → 8)
// Frame-accurate recreation of the reference, with shared elements that
// persist across phases:
//   A. Chunks "In" / "tro" / "duc" / "ing" arrive from displaced positions
//      ("duc" from above, "ing" from below, "tro" small from below).
//   B. Chunks settle into "Introducing".
//   C. Chunks part horizontally to open 4 gaps.
//   D. Logos punch into the gaps in two pairs (Slack+Discord, then
//      Telegram+WhatsApp).
//   E. Hold the full row.
//   F. Asymmetric exit — "tro/duc/ing" + Telegram/WhatsApp scatter; Slack,
//      "In" and Discord briefly persist, then Discord MIGRATES leftward to
//      sit beside the new word "Bots".
//   G. "Bots" → "Bots built" → "Bots built by AI" word-builds.
//   H. Crossfade to "AI can now build bots for" (typewriter on long line).
//   I. Vertical lockup reel scrolls down (Telegram → Discord+Telegram →
//      WhatsApp+Discord) and settles on Slack.
// ════════════════════════════════════════════════════════════════════════════

// Layout constants — canvas 1920×1080.
const SCENE_W = 1920;
const CY = 540;        // baseline-ish vertical center
const FS = 145;        // chunk text font-size
const TILE = 130;      // logo tile size
const G = 16;          // inter-element gap

// Chunk widths at the chosen font (Inter 600, ls -0.045em, fs 145).
// Measured from rendered DOM (getBoundingClientRect) — keep these in sync
// with FS if you change it.
const CW = { In: 105, tro: 158, duc: 223, ing: 179 };

// Settled "Introducing" geometry — chunks butted together, no logos.
const SETTLED = (() => {
  const totalW = CW.In + CW.tro + CW.duc + CW.ing;
  const left = SCENE_W / 2 - totalW / 2;
  const x = {};
  x.In  = left + CW.In  / 2;
  x.tro = left + CW.In + CW.tro / 2;
  x.duc = left + CW.In + CW.tro + CW.duc / 2;
  x.ing = left + CW.In + CW.tro + CW.duc + CW.ing / 2;
  return x;
})();

// Full-row geometry — chunks parted, logos in 4 gaps.
const ROW = (() => {
  const order = [
    { k: 'In',  w: CW.In  },
    { k: 'sl',  w: TILE   },
    { k: 'tro', w: CW.tro },
    { k: 'tg',  w: TILE   },
    { k: 'duc', w: CW.duc },
    { k: 'wa',  w: TILE   },
    { k: 'ing', w: CW.ing },
    { k: 'dc',  w: TILE   },
  ];
  const totalW = order.reduce((s, o) => s + o.w, 0) + G * (order.length - 1);
  let x = SCENE_W / 2 - totalW / 2;
  const out = {};
  for (const o of order) {
    out[o.k] = x + o.w / 2;
    x += o.w + G;
  }
  return out;
})();

// YourGPT lockup layout — final landing position after Discord migrates and
// morphs into the YourGPT logo. Layout: [YGPT tile] gap "YourGPT AI Bot for".
// Measured: "YourGPT AI Bot for" = 970px at fs=130, weight 600, ls -0.04em.
const YGPT_TEXT = 'YourGPT AI Bot for';
const YGPT_TEXT_W = 820;     // measured at FS 110
const YGPT_TEXT_FS = 110;
const YGPT_GAP = 36;

const YGPT_LOCKUP = (() => {
  const totalW = TILE + YGPT_GAP + YGPT_TEXT_W;
  const left = SCENE_W / 2 - totalW / 2;
  return {
    logoX: left + TILE / 2,
    textCenterX: left + TILE + YGPT_GAP + YGPT_TEXT_W / 2,
  };
})();

// Discord migrates here, then morphs (crossfade) into the YourGPT tile.
const DISCORD_LANDING_X = YGPT_LOCKUP.logoX;

// Reel scrolls DOWN — newer rows enter from the top, pushing older rows
// down. So at start, only the BOTTOM-of-strip row is visible at center;
// over time, the strip translates down and earlier rows slide into center.
// Strip order top→bottom = [Slack, WhatsApp, Discord, Telegram].
// Telegram (last/bottom) is first to be centered; Slack (first/top) is the
// final landing.
const REEL_STRIP = ['slack', 'whatsapp', 'discord', 'telegram'];

export function Scene_Intro_LogoPunch() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);

  // ── Beat anchors (seconds, sprite-local). 10s total. ──────────────────
  const T = {
    inIn:        0.10,   // "In" arrives
    ducIn:       0.30,   // "duc" from above
    ingIn:       0.38,   // "ing" from below
    troIn:       0.45,   // "tro" small from below
    settled:     0.95,   // chunks settled into "Introducing"
    spreadStart: 1.25,   // chunks part, gaps open
    spreadDone:  1.65,
    punch1:      1.55,   // Slack + Discord punch in
    punch2:      1.70,   // Telegram + WhatsApp punch in
    holdEnd:     2.70,   // full row held
    troDucIngOut:2.70,   // tro/duc/ing fade
    tgWaOut:     2.85,   // Telegram + WhatsApp fade
    inSlackOut:  3.20,   // In + Slack fade out
    discordMig:  3.05,   // Discord migrates leftward
    discordSet:  3.65,   // Discord at landing position
    morphStart:  3.65,   // Discord begins morph to YourGPT (crossfade)
    morphEnd:    4.05,   // YourGPT fully visible
    lineIn:      4.10,   // "YourGPT AI Bot for" types in
    lineDone:    5.10,
    lineHold:    5.80,   // hold the YourGPT lockup
    lineOut:     5.90,   // begin fade out (gone by 6.20)
    reelIn:      6.30,   // reel begins after YourGPT is fully gone
    reelLand:    9.30,
    slackHold:   9.95,
  };

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ opacity: 1 - sceneOut, background: 'hsl(var(--background))' }}
    >
      <SharedRow localTime={localTime} T={T} />
      <YourGPTLockup localTime={localTime} T={T} />
      <ChannelReel
        localTime={localTime}
        start={T.reelIn}
        land={T.reelLand}
        end={T.slackHold + 0.3}
      />
    </div>
  );
}

// ── SharedRow — the persistent chunks + 4 logos across phases A–F. ─────────
function SharedRow({ localTime, T }) {
  // Row-level fade-out kicks in after Discord has migrated.
  const rowGone = localTime > T.discordSet + 0.3;
  if (rowGone) return null;

  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <Chunk
        text="In"
        x={SETTLED.In}
        rowX={ROW.In}
        appearAt={T.inIn}
        startTy={0}
        startScale={1}
        T={T}
        localTime={localTime}
        exitWith="anchor"  // "In" leaves with Slack/Discord — phase F
      />
      <Chunk
        text="tro"
        x={SETTLED.tro}
        rowX={ROW.tro}
        appearAt={T.troIn}
        startTy={70}
        startScale={0.45}
        T={T}
        localTime={localTime}
        exitWith="early"   // tro leaves with the others — phase F early
      />
      <Chunk
        text="duc"
        x={SETTLED.duc}
        rowX={ROW.duc}
        appearAt={T.ducIn}
        startTy={-90}
        startScale={1}
        T={T}
        localTime={localTime}
        exitWith="early"
      />
      <Chunk
        text="ing"
        x={SETTLED.ing}
        rowX={ROW.ing}
        appearAt={T.ingIn}
        startTy={90}
        startScale={1}
        T={T}
        localTime={localTime}
        exitWith="early"
      />
      <PunchLogo
        channel="slack"
        rowX={ROW.sl}
        appearAt={T.punch1}
        T={T}
        localTime={localTime}
        role="anchor"      // stays through phase F, exits with In
      />
      <PunchLogo
        channel="telegram"
        rowX={ROW.tg}
        appearAt={T.punch2}
        T={T}
        localTime={localTime}
        role="early"
      />
      <PunchLogo
        channel="whatsapp"
        rowX={ROW.wa}
        appearAt={T.punch2 + 0.04}
        T={T}
        localTime={localTime}
        role="early"
      />
      <PunchLogo
        channel="discord"
        rowX={ROW.dc}
        appearAt={T.punch1 + 0.04}
        T={T}
        localTime={localTime}
        role="migrating"   // migrates to BOTS_LEFT_DISCORD_X in phase F→G
      />
    </div>
  );
}

// ── Chunk — a chunk of letters with arrival, settle, spread, exit. ─────────
function Chunk({ text, x, rowX, appearAt, startTy, startScale, T, localTime, exitWith }) {
  // Arrival t (displaced → settled state)
  const tA = clamp((localTime - appearAt) / (T.settled - appearAt), 0, 1);
  const eA = Easing.easeOutExpo(tA);
  const ty = startTy * (1 - eA);
  const scale = startScale + (1 - startScale) * eA;
  const opacity = clamp(tA * 1.6, 0, 1);

  // Spread t (settled x → row x). Active between settled & spreadDone.
  const tS = clamp((localTime - T.spreadStart) / (T.spreadDone - T.spreadStart), 0, 1);
  const eS = Easing.easeInOutCubic(tS);
  const cx = x + (rowX - x) * eS;

  // Exit
  let exitOp = 1;
  let exitTy = 0;
  if (exitWith === 'early') {
    const tE = clamp((localTime - T.troDucIngOut) / 0.30, 0, 1);
    exitOp = 1 - tE;
    exitTy = -tE * 28;
  } else { // anchor: In leaves with Slack
    const tE = clamp((localTime - T.inSlackOut) / 0.30, 0, 1);
    exitOp = 1 - tE;
    exitTy = -tE * 22;
  }

  if (localTime < appearAt - 0.02) return null;
  if (opacity * exitOp <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: CY,
        transform: `translate(-50%, calc(-50% + ${ty + exitTy}px)) scale(${scale})`,
        transformOrigin: 'center',
        opacity: opacity * exitOp,
        fontSize: FS,
        fontWeight: 600,
        letterSpacing: '-0.045em',
        lineHeight: 1,
        color: 'hsl(var(--foreground))',
        whiteSpace: 'nowrap',
        willChange: 'transform, opacity',
      }}
    >
      {text}
    </div>
  );
}

// ── PunchLogo — punches into a row gap; handles persist/migrate/early-exit.
function PunchLogo({ channel, rowX, appearAt, T, localTime, role }) {
  // Punch in
  const tP = clamp((localTime - appearAt) / 0.45, 0, 1);
  const punchScale = 0.35 + 0.7 * Easing.easeOutBack(clamp(tP * 1.05, 0, 1));
  const punchOp = clamp(tP * 1.8, 0, 1);
  const tilt = (1 - Easing.easeOutBack(tP)) * -8;

  // Position + exit per role
  let cx = rowX;
  let opacity = punchOp;
  let extraScale = 1;
  let extraTy = 0;

  if (role === 'early') {
    const tE = clamp((localTime - T.tgWaOut) / 0.30, 0, 1);
    opacity *= (1 - tE);
    extraTy = -tE * 22;
  } else if (role === 'anchor') {
    const tE = clamp((localTime - T.inSlackOut) / 0.30, 0, 1);
    opacity *= (1 - tE);
    extraTy = -tE * 22;
  } else if (role === 'migrating') {
    // Discord migrates from rowX → DISCORD_LANDING_X between discordMig
    // and discordSet, then crossfades (Flip-style shared-element morph)
    // into the YourGPT logo at the same x. Discord fades out as YourGPT
    // tile fades in (rendered separately in YourGPTLockup).
    const tM = clamp((localTime - T.discordMig) / (T.discordSet - T.discordMig), 0, 1);
    const eM = Easing.easeInOutCubic(tM);
    cx = rowX + (DISCORD_LANDING_X - rowX) * eM;
    const tMorph = clamp((localTime - T.morphStart) / (T.morphEnd - T.morphStart), 0, 1);
    opacity *= (1 - tMorph);
  }

  if (localTime < appearAt - 0.02 || opacity <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: CY,
        transform: `translate(-50%, calc(-50% + ${extraTy}px)) scale(${punchScale * extraScale}) rotate(${tilt}deg)`,
        transformOrigin: 'center',
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      <LogoTile channel={channel} size={TILE} />
    </div>
  );
}

// ── YourGPTLockup — Discord→YourGPT shared-element morph + text reveal. ───
//
// Two visual elements are pinned to the same x position so the cross-fade
// reads as a single "Flip"-style shared element transition:
//   • Discord tile (rendered in SharedRow) fades out on morphStart→morphEnd
//   • YourGPT tile (rendered here) fades in on the same window
//
// Text "YourGPT AI Bot for" word-builds to the right of the tile.
function YourGPTLockup({ localTime, T }) {
  if (localTime < T.morphStart - 0.05 || localTime > T.lineOut + 0.3) return null;

  // YourGPT tile crossfade-in. A tiny scale punch makes the morph feel like
  // a real handover rather than a fade.
  const tMorph = clamp((localTime - T.morphStart) / (T.morphEnd - T.morphStart), 0, 1);
  const eMorph = Easing.easeOutBack(tMorph);
  const tileOpacity = clamp(tMorph * 1.6, 0, 1);
  const tileScale = 0.85 + 0.15 * eMorph;

  // Lockup-wide exit (when handing off to the channel reel).
  const tOut = clamp((localTime - T.lineOut) / 0.35, 0, 1);
  const exitOpacity = 1 - Easing.easeInQuad(tOut);
  const exitTy = -tOut * 24;

  return (
    <div style={{ position: 'absolute', inset: 0, opacity: exitOpacity }}>
      {/* YourGPT tile at the same x where Discord landed. */}
      <div
        style={{
          position: 'absolute',
          left: YGPT_LOCKUP.logoX,
          top: CY,
          transform: `translate(-50%, calc(-50% + ${exitTy}px)) scale(${tileScale})`,
          transformOrigin: 'center',
          opacity: tileOpacity,
          willChange: 'transform, opacity',
        }}
      >
        <LogoTile channel="yourgpt" size={TILE} />
      </div>

      {/* "YourGPT AI Bot for" — words reveal one by one to the right. */}
      <YourGPTWords localTime={localTime} T={T} extraTy={exitTy} />
    </div>
  );
}

// Words appear staggered after the morph completes. Each word has its own
// (measured) x position so they sit on a single baseline without overlap.
function YourGPTWords({ localTime, T, extraTy }) {
  // Measured at FS 130, weight 600, ls -0.04em (see YGPT_TEXT_W = 970).
  // Per-word widths: YourGPT 474, AI 110, Bot 183, for 141. Word gap ~28.
  const wG = 28;
  const lockup = YGPT_LOCKUP;
  const textLeft = lockup.textCenterX - YGPT_TEXT_W / 2;

  const words = [
    { t: 'YourGPT', w: 401 },
    { t: 'AI',      w: 93  },
    { t: 'Bot',     w: 154 },
    { t: 'for',     w: 119 },
  ];

  // Absolute centers for each word.
  let cur = textLeft;
  const placed = words.map((w) => {
    const cx = cur + w.w / 2;
    cur += w.w + wG;
    return { ...w, cx };
  });

  // Stagger appearance: first word at lineIn, each subsequent +0.18s.
  const tIn = (i) => T.lineIn + i * 0.18;

  return (
    <>
      {placed.map((w, i) => {
        const t = clamp((localTime - tIn(i)) / 0.45, 0, 1);
        const e = Easing.easeOutExpo(t);
        const opacity = clamp(t * 1.6, 0, 1);
        const ty = (1 - e) * 28;
        if (opacity <= 0) return null;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: w.cx,
              top: CY,
              transform: `translate(-50%, calc(-50% + ${ty + extraTy}px))`,
              opacity,
              fontSize: YGPT_TEXT_FS,
              fontWeight: 600,
              letterSpacing: '-0.04em',
              lineHeight: 1,
              color: 'hsl(var(--foreground))',
              whiteSpace: 'pre',
              willChange: 'transform, opacity',
            }}
          >
            {w.t}
          </div>
        );
      })}
    </>
  );
}

// WordReveal — split a sentence into words, mask each word's rise. Apple-y.
function WordReveal({ text, start, end, size = 120 }) {
  const { localTime } = useSprite();
  const inDur = 0.55;
  const outDur = 0.35;
  const tIn = clamp((localTime - start) / inDur, 0, 1);
  const tOut = clamp((localTime - (end - outDur)) / outDur, 0, 1);
  if (localTime < start - 0.05 || localTime > end + 0.05) return null;

  const words = text.split(' ');
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: '0.28em',
        fontSize: size,
        fontWeight: 600,
        letterSpacing: '-0.04em',
        lineHeight: 1.05,
        color: 'hsl(var(--foreground))',
        whiteSpace: 'nowrap',
      }}
    >
      {words.map((w, wi) => {
        const wordIn = Easing.easeOutExpo(clamp(tIn - wi * 0.06, 0, 1));
        const wordOut = Easing.easeInQuad(tOut);
        const opacity = wordIn * (1 - wordOut);
        const ty = (1 - wordIn) * 36 + wordOut * -22;
        return (
          <span
            key={wi}
            style={{
              display: 'inline-block',
              overflow: 'hidden',
              paddingBottom: '0.12em',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                opacity,
                transform: `translateY(${ty}px)`,
                willChange: 'transform, opacity',
              }}
            >
              {w}
            </span>
          </span>
        );
      })}
    </div>
  );
}

// ChannelReel — sequential springy pop-in list. Each lockup pops in from
// below with an easeOutBack spring and holds briefly, then the strip jumps
// to the next item. Final settle on Slack.
//
// REEL_STRIP top→bottom: [Slack, WhatsApp, Discord, Telegram]
// Stops fire in REVERSE order so the visible item walks up the strip:
//   step 0 → Telegram (idx 3)
//   step 1 → Discord  (idx 2)
//   step 2 → Whatsapp (idx 1)
//   step 3 → Slack    (idx 0)
function ChannelReel({ localTime, start, land, end }) {
  if (localTime < start - 0.05 || localTime > end + 0.05) return null;

  const inT = clamp((localTime - start) / 0.20, 0, 1);
  const outT = clamp((localTime - end) / 0.35, 0, 1);
  const containerOpacity = Easing.easeOutExpo(inT) * (1 - Easing.easeInQuad(outT));

  const lastIdx = REEL_STRIP.length - 1;
  // Per-step beat: pop-in (POP_DUR) then a brief hold so each channel reads.
  // The final step's pop must finish exactly at `land` — solve so that
  //   lastIdx * STEP_DUR + POP_DUR == (land - start)
  const POP_DUR = 0.34;
  const STEP_DUR = (land - start - POP_DUR) / lastIdx;  // ≈ 0.82s

  // Mild overshoot — feels springy without being cartoonish.
  const easeOutBackMild = (t) => {
    const c1 = 1.05, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  };

  const elapsed = localTime - start;
  // Current step (0..lastIdx). Past the last pop, stripPos stays at 0.
  const stepIdx = Math.min(Math.floor(elapsed / STEP_DUR), lastIdx);
  const stepLocal = elapsed - stepIdx * STEP_DUR;
  const popT = clamp(stepLocal / POP_DUR, 0, 1);
  // For step 0, we come from below the screen (lastIdx + 0.6). For
  // subsequent steps, we come from the previous index.
  const fromPos = stepIdx === 0 ? lastIdx + 0.6 : (lastIdx - (stepIdx - 1));
  const toPos = lastIdx - stepIdx;
  const stripPos = fromPos + (toPos - fromPos) * easeOutBackMild(popT);

  // Spacing between lockups. Wide enough that an adjacent lockup sits
  // squarely inside the stage-edge fade region during hold, so only the
  // active item reads — but close enough that 2 lockups overlap visibly
  // during the spring transition (the slot-machine overlap moment).
  const ROW_H = 460;
  // Viewport spans full stage height — soft fade only at stage top/bottom.
  const VIEW_H = 1080;
  const FADE_MASK =
    'linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%)';

  // Tiny breathing on Slack once the reel has fully landed.
  const breatheT = localTime - land;
  const settleScale = breatheT > 0 ? 1 + Math.sin(breatheT * 1.6) * 0.003 : 1;

  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: containerOpacity,
        transform: `scale(${settleScale})`,
        transformOrigin: 'center',
        willChange: 'transform, opacity',
      }}
    >
      <div
        style={{
          width: 1200,
          height: VIEW_H,
          overflow: 'hidden',
          position: 'relative',
          WebkitMaskImage: FADE_MASK,
          maskImage: FADE_MASK,
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0, right: 0,
            top: '50%',
            // Place strip so item at stripPos is centered in viewport.
            transform: `translateY(${-stripPos * ROW_H - ROW_H / 2}px)`,
            willChange: 'transform',
          }}
        >
          {REEL_STRIP.map((ch, i) => (
            <ReelRow key={i} channel={ch} height={ROW_H} />
          ))}
        </div>
      </div>
    </div>
  );
}

function ReelRow({ channel, height }) {
  const display =
    channel === 'whatsapp' ? 'Whatsapp' :
    channel === 'gmail'    ? 'Email' :
    channel === 'web'      ? 'Website' :
    channel.charAt(0).toUpperCase() + channel.slice(1);

  return (
    <div
      style={{
        height,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 36,
        fontSize: 140,
        fontWeight: 600,
        letterSpacing: '-0.045em',
        color: 'hsl(var(--foreground))',
        lineHeight: 1,
      }}
    >
      <LogoTile channel={channel} size={150} />
      <span>{display}</span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 0 — Opening typography (0 → 4)
// Three lines, stagger word-by-word. Line 3 in primary blue.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Intro_OmnichannelTypography() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  const LINES = [
    { words: 'A support AI agent'.split(' '),       color: 'hsl(var(--foreground))', startAt: 0.05 },
    { words: 'that runs across'.split(' '),         color: 'hsl(var(--foreground))', startAt: 0.55 },
    { words: 'your different channels'.split(' '),  color: 'hsl(var(--primary))',     startAt: 1.10, weight: 700 },
  ];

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
          gap: 4, padding: '0 120px',
        }}
      >
        {LINES.map((line, li) => (
          <div
            key={li}
            style={{
              display: 'flex',
              gap: '0.32em',
              fontSize: 88,
              fontWeight: line.weight ?? 600,
              letterSpacing: '-0.04em',
              lineHeight: 1.06,
              color: line.color,
              whiteSpace: 'nowrap',
            }}
          >
            {line.words.map((w, wi) => {
              const wordAt = line.startAt + wi * 0.09;
              const p = Easing.easeOutExpo(clamp((localTime - wordAt) / 0.5, 0, 1));
              return (
                <span
                  key={wi}
                  style={{
                    display: 'inline-block',
                    opacity: p,
                    transform: `translateY(${(1 - p) * 14}px)`,
                    willChange: 'transform, opacity',
                  }}
                >
                  {w}
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 1 — Channel chaos (4 → 9)
// 6 channel discs in a 3×2 grid; each has a red badge whose count climbs.
// ════════════════════════════════════════════════════════════════════════════
const CHAOS_CHANNELS = ['whatsapp', 'instagram', 'gmail', 'telegram', 'discord', 'web'];

const BADGE_KEYFRAMES = {
  whatsapp:  ['12', '47', '128', '200+'],
  instagram: ['8',  '34', '97',  '180+'],
  gmail:     ['5',  '22', '64',  '120+'],
  telegram:  ['3',  '18', '52',  '99+'],
  discord:   ['7',  '29', '74',  '150+'],
  web:       ['4',  '21', '58',  '110+'],
};

function ChaosDisc({ channel, gridX, gridY, enter }) {
  const { localTime } = useSprite();
  const c = CHANNELS[channel];

  // Pick badge value from keyframes by time. localTime starts at 0 here.
  const frames = BADGE_KEYFRAMES[channel];
  const tBadge = clamp((localTime - 0.4) / 3.5, 0, 1);
  const idx = Math.min(frames.length - 1, Math.floor(tBadge * frames.length));
  const badgeText = frames[idx];

  // Pulse: tied to localTime, slight phase per channel so they don't pulse in unison.
  const phase = (gridX + gridY * 7) * 0.6;
  const pulse = 1 + Math.sin(localTime * 8 + phase) * 0.045;

  const SIZE = 168;
  const W = 620, H = 360;
  // 3×2 grid, gridX 0..2, gridY 0..1
  const x = (gridX - 1) * 220;  // -220 / 0 / +220
  const y = (gridY - 0.5) * 230;

  const settle = Easing.easeOutBack(enter);

  return (
    <div
      style={{
        position: 'absolute',
        left: '50%', top: '50%',
        transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${0.6 + settle * 0.4})`,
        opacity: enter,
        width: SIZE,
        height: SIZE,
      }}
    >
      <div style={{
        transform: `scale(${pulse})`,
        transformOrigin: 'center',
      }}>
        <LogoDisc channel={channel} size={SIZE} padding={0.24} />
      </div>

      {/* Notification badge */}
      <div
        style={{
          position: 'absolute',
          top: -8, right: -8,
          minWidth: 50, height: 36,
          padding: '0 12px',
          borderRadius: 999,
          background: '#FF3B30',
          color: '#fff',
          fontSize: 18,
          fontWeight: 800,
          letterSpacing: '-0.01em',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 18px -6px #FF3B3088, 0 0 0 3px hsl(var(--background))',
          transform: `scale(${1 + Math.sin(localTime * 10 + phase) * 0.06})`,
          transformOrigin: 'center',
        }}
      >
        {badgeText}
      </div>
    </div>
  );
}

export function Shot1_ChannelChaos() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  return (
    <div className="theme canvas-atmosphere absolute inset-0" style={{ opacity: 1 - exit }}>
      {/* Grid container */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {CHAOS_CHANNELS.map((ch, i) => {
          const gridX = i % 3;
          const gridY = Math.floor(i / 3);
          const appearAt = 0.05 + i * 0.08;
          const enter = Easing.easeOutExpo(clamp((localTime - appearAt) / 0.5, 0, 1));
          return (
            <ChaosDisc
              key={ch}
              channel={ch}
              gridX={gridX}
              gridY={gridY}
              enter={enter}
            />
          );
        })}
      </div>

      {/* Caption — appears once badges have climbed */}
      <CaptionLine
        appearAt={2.6}
        primaryAt={3.05}
        text="Your customers are everywhere."
        primaryText="Your support isn't."
      />
    </div>
  );
}

// CaptionLine — two-part muted/foreground sentence pinned near bottom.
function CaptionLine({ appearAt, primaryAt, text, primaryText }) {
  const { localTime } = useSprite();
  const p1 = Easing.easeOutExpo(clamp((localTime - appearAt) / 0.45, 0, 1));
  const p2 = Easing.easeOutExpo(clamp((localTime - primaryAt) / 0.45, 0, 1));
  return (
    <div
      style={{
        position: 'absolute',
        left: 0, right: 0,
        bottom: 96,
        textAlign: 'center',
        fontSize: 36,
        fontWeight: 600,
        letterSpacing: '-0.02em',
      }}
    >
      <span style={{
        color: 'hsl(var(--muted-foreground))',
        opacity: p1,
        display: 'inline-block',
        transform: `translateY(${(1 - p1) * 8}px)`,
      }}>
        {text}{' '}
      </span>
      <span style={{
        color: 'hsl(var(--foreground))',
        opacity: p2,
        display: 'inline-block',
        transform: `translateY(${(1 - p2) * 8}px)`,
      }}>
        {primaryText}
      </span>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 2 — One AI. Every channel. (9 → 12)
// 6 chaos discs collapse to canvas center, scale toward 0; YourGPT mark
// blooms in their place.
// ════════════════════════════════════════════════════════════════════════════
export function Shot2_OneAIEveryChannel() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);

  // Collapse over 0 → 1.0s, then YourGPT bloom, then headline.
  const collapseT = Easing.easeInOutCubic(clamp(localTime / 1.0, 0, 1));
  const bloomT = Easing.easeOutBack(clamp((localTime - 0.85) / 0.7, 0, 1));
  const h1 = Easing.easeOutExpo(clamp((localTime - 1.4) / 0.5, 0, 1));
  const h2 = Easing.easeOutExpo(clamp((localTime - 1.65) / 0.5, 0, 1));

  return (
    <div className="theme canvas-atmosphere absolute inset-0" style={{ opacity: 1 - exit }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        {/* Discs — start in 3x2 grid, lerp toward center as collapseT advances. */}
        {CHAOS_CHANNELS.map((ch, i) => {
          const gridX = i % 3;
          const gridY = Math.floor(i / 3);
          const x0 = (gridX - 1) * 220;
          const y0 = (gridY - 0.5) * 230;
          const x = x0 * (1 - collapseT);
          const y = y0 * (1 - collapseT);
          const s = 1 - collapseT * 0.7;
          const op = 1 - collapseT;
          return (
            <div
              key={ch}
              style={{
                position: 'absolute',
                left: '50%', top: '50%',
                transform: `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${s})`,
                opacity: op,
              }}
            >
              <LogoDisc channel={ch} size={150} padding={0.24} />
            </div>
          );
        })}

        {/* YourGPT mark blooms in. */}
        <div
          style={{
            position: 'absolute',
            left: '50%', top: '50%',
            transform: `translate(-50%, -50%) translateY(-30px) scale(${bloomT})`,
            opacity: bloomT,
          }}
        >
          <BotAvatarPrimary size={210} />
        </div>

        {/* Headline */}
        <div
          style={{
            position: 'absolute',
            left: 0, right: 0,
            top: '60%',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontSize: 62,
              fontWeight: 700,
              letterSpacing: '-0.035em',
              lineHeight: 1.04,
              color: 'hsl(var(--foreground))',
            }}
          >
            <span style={{
              display: 'inline-block',
              opacity: h1,
              transform: `translateY(${(1 - h1) * 12}px)`,
            }}>One AI.</span>{' '}
            <span style={{
              display: 'inline-block',
              opacity: h2,
              transform: `translateY(${(1 - h2) * 12}px)`,
              color: 'hsl(var(--primary))',
            }}>Every channel.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shared shell for channel beats (Shots 3–8). 4 s each. Lockup top, chat below.
// ════════════════════════════════════════════════════════════════════════════
function ChannelBeatShell({ verb, channel, children }) {
  return (
    <FadeWrap>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 56 }}>
        <LockupLine verb={verb} channel={channel} appearAt={0.05} />
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {children}
        </div>
      </div>
    </FadeWrap>
  );
}

// ── Shot 3 — WhatsApp ───────────────────────────────────────────────────────
// Bare bubbles — no chat frame (no header, no composer). Just the WA
// message bubbles from /projects/whatsapp-chatbot/bubbles.jsx floating on
// the canvas, so the channel-specific bubble language reads without the
// extra phone-style chrome. Width-bounded column so the user/bot bubbles
// alternate sides like a real exchange.
export function Shot3_WhatsAppBeat() {
  const { localTime } = useSprite();
  const userP = Easing.easeOutExpo(clamp((localTime - 0.6) / 0.4, 0, 1));
  const botP  = Easing.easeOutExpo(clamp((localTime - 1.4) / 0.4, 0, 1));
  return (
    <ChannelBeatShell verb="Reply on" channel="whatsapp">
      <div style={{
        width: 520,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
      }}>
        <div style={{
          opacity: userP,
          transform: `translateY(${(1 - userP) * 8}px)`,
          willChange: 'opacity, transform',
        }}>
          <WaChatRow side="out" theme="light">
            <WaTextBubble side="out" theme="light" timestamp="9:41 AM" ticks="read">
              Where's my order?
            </WaTextBubble>
          </WaChatRow>
        </div>
        <div style={{
          opacity: botP,
          transform: `translateY(${(1 - botP) * 8}px)`,
          willChange: 'opacity, transform',
        }}>
          <WaChatRow side="in" theme="light">
            <WaTextBubble side="in" theme="light" timestamp="9:41 AM">
              Order #4521 — out for delivery, arriving at 4:30 PM today.
            </WaTextBubble>
          </WaChatRow>
        </div>
      </div>
    </ChannelBeatShell>
  );
}

// ── Shot 4 — Instagram ──────────────────────────────────────────────────────
// IG-style DM thread: incoming gray pill from the user, outgoing gradient
// pill from the brand. No post-tile chrome — keeps the shot focused on the
// bubble language.
export function Shot4_InstagramBeat() {
  const { localTime } = useSprite();
  const inP   = Easing.easeOutExpo(clamp((localTime - 0.6) / 0.4, 0, 1));
  const outP  = Easing.easeOutExpo(clamp((localTime - 1.4) / 0.4, 0, 1));
  const seenP = Easing.easeOutExpo(clamp((localTime - 2.0) / 0.4, 0, 1));
  return (
    <ChannelBeatShell verb="Reply on" channel="instagram">
      <div style={{ width: 480, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{
          opacity: inP,
          transform: `translateY(${(1 - inP) * 8}px)`,
        }}>
          <IgChatRow side="in">
            <IgTextBubble side="in">Is the linen shirt back in stock?</IgTextBubble>
          </IgChatRow>
        </div>
        <div style={{
          opacity: outP,
          transform: `translateY(${(1 - outP) * 8}px)`,
        }}>
          <IgChatRow side="out">
            <IgTextBubble side="out">Yes! Just restocked — sending the link 🔗</IgTextBubble>
          </IgChatRow>
        </div>
        <div style={{ opacity: seenP }}>
          <IgMeta align="right">Seen · just now</IgMeta>
        </div>
      </div>
    </ChannelBeatShell>
  );
}

// ── Shot 5 — Telegram ───────────────────────────────────────────────────────
export function Shot5_TelegramBeat() {
  const { localTime } = useSprite();
  const btnsP = Easing.easeOutExpo(clamp((localTime - 2.0) / 0.5, 0, 1));
  return (
    <ChannelBeatShell verb="Answer on" channel="telegram">
      <ChatWindow channel="telegram" height={420}>
        <UserMsg appearAt={0.5} brand={CHANNELS.telegram.brand}>
          How do I reset my password?
        </UserMsg>
        <BotMsg appearAt={1.2}>
          I can help with that. Pick one:
        </BotMsg>
        {/* Action buttons */}
        <div style={{
          display: 'flex', gap: 10, marginTop: 6, opacity: btnsP,
          transform: `translateY(${(1 - btnsP) * 10}px)`,
        }}>
          {['Reset link', 'Talk to a human'].map((label, i) => (
            <span
              key={i}
              style={{
                background: i === 0 ? CHANNELS.telegram.brand : 'hsl(var(--card))',
                color: i === 0 ? '#fff' : CHANNELS.telegram.brand,
                border: i === 0 ? 'none' : `1.5px solid ${CHANNELS.telegram.brand}`,
                padding: '10px 18px',
                borderRadius: 999,
                fontSize: 15,
                fontWeight: 600,
                letterSpacing: '-0.005em',
              }}
            >
              {label}
            </span>
          ))}
        </div>
      </ChatWindow>
    </ChannelBeatShell>
  );
}

// ── Shot 6 — Email (Gmail) ──────────────────────────────────────────────────
export function Shot6_EmailBeat() {
  const { localTime } = useSprite();
  const inboundP = Easing.easeOutExpo(clamp((localTime - 0.5) / 0.5, 0, 1));
  const replyP   = Easing.easeOutExpo(clamp((localTime - 1.6) / 0.5, 0, 1));
  return (
    <ChannelBeatShell verb="Email replies that sound like you on" channel="gmail">
      <EmThread width={720}>
        <div style={{
          opacity: inboundP,
          transform: `translateY(${(1 - inboundP) * 8}px)`,
        }}>
          <EmMessage
            from="Sarah Reyes"
            address="sarah@studio.app"
            time="9:42 AM"
            subject="Re: Order #4521 — charged twice?"
            avatarColor="hsl(340 60% 60%)"
            avatarInitials="SR"
          >
            Hey — I think I got billed twice for the same order yesterday. Could you check and refund the duplicate?
          </EmMessage>
        </div>
        <div style={{
          opacity: replyP,
          transform: `translateY(${(1 - replyP) * 8}px)`,
        }}>
          <EmMessage
            variant="ai"
            from="YourGPT"
            eyebrow="AI Reply"
            avatar={<BotAvatarPrimary size={32} />}
            actions={[
              { label: 'Send', primary: true },
              { label: 'Edit' },
            ]}
          >
            Hi Sarah — refunded $39 to your card. It should land in 3–5 business days. Reference REF-91A2. Anything else I can help with?
          </EmMessage>
        </div>
      </EmThread>
    </ChannelBeatShell>
  );
}

// ── Shot 7 — Discord ────────────────────────────────────────────────────────
export function Shot7_DiscordBeat() {
  const { localTime } = useSprite();
  const u = Easing.easeOutExpo(clamp((localTime - 0.55) / 0.4, 0, 1));
  const b = Easing.easeOutExpo(clamp((localTime - 1.4) / 0.4, 0, 1));
  return (
    <ChannelBeatShell verb="Help your community on" channel="discord">
      <DcChannel name="general" memberCount={238}>
        <div style={{
          opacity: u,
          transform: `translateY(${(1 - u) * 10}px)`,
        }}>
          <DcMessage
            author="maya"
            authorColor="#F47B67"
            time="12:04"
            avatarColor="hsl(28 80% 55%)"
            avatarInitials="MK"
          >
            <DcSlash command="/ask">How do I integrate the SDK?</DcSlash>
          </DcMessage>
        </div>
        <div style={{
          opacity: b,
          transform: `translateY(${(1 - b) * 10}px)`,
        }}>
          <DcMessage
            author="YourGPT"
            authorColor="#5865F2"
            time="12:04"
            botBadge
            threaded
            avatar={<BotAvatarPrimary size={40} />}
          >
            Run <DcCode>npm i @yourgpt/sdk</DcCode>, then call <DcCode>init({'{ key }'})</DcCode>. Full docs ↗
          </DcMessage>
        </div>
      </DcChannel>
    </ChannelBeatShell>
  );
}

// ── Shot 8 — Website widget ─────────────────────────────────────────────────
export function Shot8_WebsiteBeat() {
  return (
    <ChannelBeatShell verb="Chat widget on your" channel="web">
      <WidgetMock />
    </ChannelBeatShell>
  );
}

function WidgetMock() {
  return (
    <div
      style={{
        position: 'relative',
        width: 760,
        height: 380,
        background: 'hsl(var(--muted) / 0.35)',
        border: '1px solid hsl(var(--border))',
        borderRadius: 22,
        overflow: 'hidden',
      }}
    >
      {/* Fake site backdrop */}
      <div style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ height: 14, width: 200, background: 'hsl(var(--border))', borderRadius: 4 }} />
        <div style={{ height: 10, width: 360, background: 'hsl(var(--border) / 0.7)', borderRadius: 4 }} />
        <div style={{ height: 10, width: 320, background: 'hsl(var(--border) / 0.5)', borderRadius: 4 }} />
        <div style={{ marginTop: 14, display: 'flex', gap: 10 }}>
          <div style={{ height: 80, width: 140, background: 'hsl(var(--border))', borderRadius: 10 }} />
          <div style={{ height: 80, width: 140, background: 'hsl(var(--border) / 0.7)', borderRadius: 10 }} />
          <div style={{ height: 80, width: 140, background: 'hsl(var(--border) / 0.5)', borderRadius: 10 }} />
        </div>
      </div>

      {/* Widget — bottom right */}
      <div style={{ position: 'absolute', right: 18, bottom: 18, width: 280 }}>
        <ChatWindow channel="web" width={280} height={300} toast="Answered · 0.8s" toastAt={2.4}>
          <UserMsg appearAt={0.5} brand={CHANNELS.web.brand}>
            Do you ship to the EU?
          </UserMsg>
          <BotMsg appearAt={1.2}>
            Yes — free EU shipping over €50.
          </BotMsg>
        </ChatWindow>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 9 — Unified inbox (36 → 42)
// 6 conversation rows stagger in, each tagged with its channel logo.
// ════════════════════════════════════════════════════════════════════════════
const INBOX_ROWS = [
  { channel: 'whatsapp',  who: 'Maya Singh',       msg: 'Where\'s my order #4521?',          time: '2m' },
  { channel: 'instagram', who: 'studiofan_07',     msg: 'Is this in stock?',                  time: '4m' },
  { channel: 'telegram',  who: 'Diego Alvarez',    msg: 'How do I reset my password?',        time: '8m' },
  { channel: 'gmail',     who: 'Sarah Reyes',      msg: 'Re: Order #4521 — charged twice?',  time: '12m' },
  { channel: 'discord',   who: 'maya · #general',  msg: '/ask How do I integrate the SDK?',  time: '14m' },
  { channel: 'web',       who: 'Anonymous',        msg: 'Do you ship to the EU?',             time: '17m' },
];

export function Shot9_OneInbox() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);
  const h1 = Easing.easeOutExpo(clamp((localTime - 0.2) / 0.5, 0, 1));
  const h2 = Easing.easeOutExpo(clamp((localTime - 0.55) / 0.5, 0, 1));

  return (
    <div className="theme canvas-atmosphere absolute inset-0" style={{ opacity: 1 - exit }}>
      <div
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 32,
        }}
      >
        {/* Headline */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h2
            style={{
              fontSize: 64, fontWeight: 700,
              letterSpacing: '-0.035em', lineHeight: 1.05,
              color: 'hsl(var(--foreground))',
              opacity: h1,
              transform: `translateY(${(1 - h1) * 12}px)`,
            }}
          >
            Every conversation. <span style={{ color: 'hsl(var(--primary))' }}>One inbox.</span>
          </h2>
          <p style={{
            fontSize: 22, fontWeight: 500,
            color: 'hsl(var(--muted-foreground))',
            letterSpacing: '-0.01em',
            opacity: h2,
            transform: `translateY(${(1 - h2) * 10}px)`,
          }}>
            No tab-switching. No missed messages.
          </p>
        </div>

        {/* Inbox card */}
        <div
          style={{
            width: 880,
            background: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 22,
            boxShadow: '0 40px 100px -40px hsl(0 0% 0% / 0.30)',
            overflow: 'hidden',
          }}
        >
          {/* Inbox toolbar */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '14px 20px',
            borderBottom: '1px solid hsl(var(--border))',
            background: 'hsl(var(--muted) / 0.30)',
          }}>
            <span style={{
              fontSize: 13, fontWeight: 700,
              letterSpacing: '0.06em', textTransform: 'uppercase',
              color: 'hsl(var(--muted-foreground))',
            }}>
              Inbox
            </span>
            <span style={{
              background: 'hsl(var(--primary))',
              color: '#fff',
              padding: '2px 8px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 700,
            }}>
              {INBOX_ROWS.length} new
            </span>
            <span style={{ marginLeft: 'auto', fontSize: 12, color: 'hsl(var(--muted-foreground))' }}>
              All channels
            </span>
          </div>
          {/* Rows */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {INBOX_ROWS.map((r, i) => {
              const at = 0.95 + i * 0.22;
              const p = Easing.easeOutExpo(clamp((localTime - at) / 0.5, 0, 1));
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    padding: '14px 20px',
                    borderBottom: i < INBOX_ROWS.length - 1 ? '1px solid hsl(var(--border) / 0.6)' : 'none',
                    opacity: p,
                    transform: `translateY(${(1 - p) * 12}px)`,
                  }}
                >
                  <LogoDisc channel={r.channel} size={36} padding={0.22} />
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
                    <span style={{
                      fontSize: 15, fontWeight: 700,
                      color: 'hsl(var(--foreground))',
                      letterSpacing: '-0.005em',
                    }}>
                      {r.who}
                    </span>
                    <span style={{
                      fontSize: 14,
                      color: 'hsl(var(--muted-foreground))',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: 540,
                    }}>
                      {r.msg}
                    </span>
                  </div>
                  <span style={{
                    fontSize: 12, fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                    color: 'hsl(var(--muted-foreground))',
                  }}>
                    {r.time}
                  </span>
                  <span style={{
                    width: 8, height: 8, borderRadius: 999,
                    background: 'hsl(var(--primary))',
                  }} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 10 — Logo scatter + "and more!" (42 → 47)
// 9 logos pop in around a centered headline.
// ════════════════════════════════════════════════════════════════════════════
const SCATTER = [
  // x, y are CSS positions relative to centered container 1920×880.
  { ch: 'whatsapp',  x: 280,  y: 170, size: 88, rot: -4 },
  { ch: 'instagram', x: 540,  y:  90, size: 76, rot:  3 },
  { ch: 'telegram',  x: 820,  y: 200, size: 68, rot: -2 },
  { ch: 'discord',   x: 1230, y: 110, size: 80, rot:  4 },
  { ch: 'messenger', x: 1500, y: 220, size: 72, rot: -3 },
  { ch: 'slack',     x: 1640, y: 540, size: 64, rot:  2 },
  { ch: 'gmail',     x: 320,  y: 620, size: 76, rot:  3 },
  { ch: 'line',      x: 600,  y: 730, size: 60, rot: -3 },
  { ch: 'twilio',    x: 1320, y: 740, size: 70, rot:  2 },
];

export function Shot10_LogoScatter() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.4)) / 0.4, 0, 1);
  const headlineP = Easing.easeOutExpo(clamp((localTime - 1.2) / 0.55, 0, 1));

  return (
    <div className="theme canvas-atmosphere absolute inset-0" style={{ opacity: 1 - exit }}>
      <div style={{ position: 'absolute', inset: 0 }}>
        {SCATTER.map((s, i) => {
          const at = 0.05 + i * 0.075;
          const raw = clamp((localTime - at) / 0.55, 0, 1);
          const p = Easing.easeOutBack(raw);
          const op = Easing.easeOutQuad(raw);
          const isCore = s.ch in CHANNELS;
          return (
            <div
              key={s.ch}
              style={{
                position: 'absolute',
                left: s.x, top: s.y,
                opacity: op,
                transform: `scale(${0.6 + p * 0.4}) rotate(${s.rot}deg)`,
                transformOrigin: 'center',
              }}
            >
              {isCore
                ? <LogoDisc channel={s.ch} size={s.size} padding={0.22} />
                : <ExtraLogoDisc channel={s.ch} size={s.size} />}
            </div>
          );
        })}

        {/* Centered "and more!" */}
        <div
          style={{
            position: 'absolute',
            left: '50%', top: '50%',
            transform: `translate(-50%, -50%) scale(${0.92 + headlineP * 0.08})`,
            opacity: headlineP,
            fontSize: 104,
            fontWeight: 800,
            letterSpacing: '-0.045em',
            color: 'hsl(var(--foreground))',
            whiteSpace: 'nowrap',
          }}
        >
          and <span style={{ color: 'hsl(var(--primary))' }}>more!</span>
        </div>
      </div>
    </div>
  );
}

// FallbackLogoDisc — handles the 4 logos not in CHANNELS (messenger, slack,
// line, twilio). Picks brand colors per logo so the disc reads correctly.
const EXTRA_BRANDS = {
  messenger: { brand: 'linear-gradient(135deg,#0090FF,#A033FF,#FF5F6D)', logo: messengerLogoUrl, name: 'Messenger' },
  slack:     { brand: '#4A154B', logo: slackLogoUrl, name: 'Slack' },
  line:      { brand: '#06C755', logo: lineLogoUrl,  name: 'LINE' },
  twilio:    { brand: '#F22F46', logo: twilioLogoUrl, name: 'Twilio' },
};

function ExtraLogoDisc({ channel, size }) {
  const c = EXTRA_BRANDS[channel];
  if (!c) return null;
  return (
    <div
      className="relative flex items-center justify-center rounded-full shrink-0"
      style={{
        width: size, height: size,
        background: c.brand,
        boxShadow: '0 12px 28px -10px hsl(0 0% 0% / 0.30), inset 0 1px 0 hsl(0 0% 100% / 0.18)',
      }}
    >
      <img
        src={c.logo}
        alt={c.name}
        style={{
          width: size * 0.56,
          height: size * 0.56,
          filter: 'brightness(0) invert(1)',
        }}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Outro — "Meet your customers where they already are." + yourgpt.ai stamp
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Outro_OmnichannelClose() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);

  const WORDS = 'Meet your customers where they already are.'.split(' ');

  const stampAt = 0.05 + WORDS.length * 0.08 + 0.15;
  const stampP = Easing.easeOutExpo(clamp((localTime - stampAt) / 0.5, 0, 1));

  return (
    <div className="theme canvas-atmosphere absolute inset-0" style={{ opacity: 1 - exit }}>
      <div
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 36, padding: '0 140px',
        }}
      >
        <div
          style={{
            display: 'flex', flexWrap: 'wrap',
            justifyContent: 'center',
            fontSize: 76, fontWeight: 700,
            letterSpacing: '-0.04em', lineHeight: 1.1,
            color: 'hsl(var(--foreground))',
            gap: '0.32em',
            textAlign: 'center',
            maxWidth: 1500,
          }}
        >
          {WORDS.map((w, i) => {
            const at = 0.05 + i * 0.08;
            const p = Easing.easeOutExpo(clamp((localTime - at) / 0.5, 0, 1));
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  opacity: p,
                  transform: `translateY(${(1 - p) * 14}px)`,
                  color: i === WORDS.length - 1 ? 'hsl(var(--primary))' : 'hsl(var(--foreground))',
                }}
              >
                {w}
              </span>
            );
          })}
        </div>

        {/* yourgpt.ai stamp */}
        <div
          style={{
            display: 'flex', alignItems: 'center', gap: 12,
            opacity: stampP,
            transform: `translateY(${(1 - stampP) * 10}px)`,
          }}
        >
          <BotAvatarPrimary size={36} />
          <span style={{
            fontSize: 22, fontWeight: 600,
            letterSpacing: '-0.015em',
            color: 'hsl(var(--muted-foreground))',
          }}>
            yourgpt.ai
          </span>
        </div>
      </div>
    </div>
  );
}
