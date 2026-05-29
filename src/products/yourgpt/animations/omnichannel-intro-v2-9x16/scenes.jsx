// Variant intro scenes — "Introducing YourGPT" then "Omnichannel + logos".
// Self-contained: inlines the LogoTile + tile config so this animation
// can evolve without affecting the original /projects/omnichannel-overview.
import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import { gravityDrop } from '../email-chatbot/pierre-style.jsx';

import whatsappLogoUrl   from '@assets/third-party-svg-logos/social/whatsapp/whatsapp.svg';
import instagramLogoUrl  from '@assets/third-party-svg-logos/social/instagram/instagram.svg';
import telegramLogoUrl   from '@assets/third-party-svg-logos/social/telegram/telegram.svg';
import discordLogoUrl    from '@assets/third-party-svg-logos/social/discord/discord.svg';
import slackLogoUrl      from '@assets/third-party-svg-logos/social/slack/slack.svg';
import gmailLogoUrl      from '@assets/third-party-svg-logos/google/gmail/gmail.svg';
import yourgptLogoUrl    from '@product/yourgpt/assets/yourgpt-logo.svg';
import yourgptChatbotLogo from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
// Outro finale — extra channels we support, flipped through quickly to convey breadth.
import lineLogoUrl       from '@assets/third-party-svg-logos/social/line/line.svg';
import messengerLogoUrl  from '@assets/third-party-svg-logos/social/messenger/messenger.svg';
import chromeLogoUrl     from '@assets/third-party-svg-logos/google/chrome/chrome.svg';
import teamsLogoUrl      from '@assets/third-party-svg-logos/social/microsoft-teams/microsoft-teams.svg';
import linkedinLogoUrl   from '@assets/third-party-svg-logos/social/linkedin/linkedin.svg';
import skypeLogoUrl      from '@assets/third-party-svg-logos/social/skype/skype.svg';
import twitterLogoUrl    from '@assets/third-party-svg-logos/social/twitter/twitter.svg';

// 9:16 portrait — 1080×1920 canvas. Layout constants below were tuned
// for the original 1920×1080; values here are the vertical-friendly ports.
const SCENE_W = 1080;
const SCENE_H = 1920;
const CY = SCENE_H / 2;   // 960

// ─────────────────────────────────────────────────────────────────────────────
// LogoTile — Apple-app-icon-style rounded square. Same visual language as
// the original intro so the two animations feel like siblings.
// ─────────────────────────────────────────────────────────────────────────────
const TILE_BG = {
  whatsapp:  '#25D366',
  telegram:  'linear-gradient(180deg,#2AABEE 0%,#229ED9 100%)',
  discord:   '#5865F2',
  slack:     '#4A154B',
  instagram: 'linear-gradient(45deg,#FEDA75,#FA7E1E,#D62976,#962FBF,#4F5BD5)',
  gmail:     '#FFFFFF',
  web:       'hsl(var(--primary))',
  yourgpt:   'linear-gradient(135deg,hsl(231 100% 65%) 0%,hsl(231 90% 50%) 100%)',
  line:      '#06C755',
  messenger: '#FFFFFF',
  chrome:    '#FFFFFF',
  teams:     '#4B53BC',
  linkedin:  '#0A66C2',
  skype:     '#00AFF0',
  twitter:   '#1DA1F2',
  website:   'linear-gradient(135deg,hsl(231 100% 65%) 0%,hsl(231 90% 50%) 100%)',
  phone:     'linear-gradient(135deg,#34C759 0%,#28A745 100%)',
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
  line:      lineLogoUrl,
  messenger: messengerLogoUrl,
  chrome:    chromeLogoUrl,
  teams:     teamsLogoUrl,
  linkedin:  linkedinLogoUrl,
  skype:     skypeLogoUrl,
  twitter:   twitterLogoUrl,
  website:   yourgptChatbotLogo,
};
// Logos with their own native color palette — don't apply the
// brightness(0) invert(1) white-out filter.
const TILE_KEEP_COLOR = new Set(['slack', 'instagram', 'telegram', 'gmail', 'messenger', 'chrome']);

function LogoTile({ channel, size = 130, radius = 0.22, padding = 0.2 }) {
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
// Scene 1 — "Introducing" → "YourGPT" (0 → 1.25)
// Words squish to a horizontal line (scaleY → 0) and re-expand from it
// — same handoff used in the WhatsApp keynote reference. NO opacity
// fades — pure scaleY morph, stiff/quick. The collapse of word A and the
// expand of word B share the scaleY=0 moment, so the two are seamless.
// ════════════════════════════════════════════════════════════════════════════

// Shared layout constants used by Scene 2 below. Intro titles share FS
// for visual consistency.
const FS = 92;
const TILE = 100;
const G = 12;

const SQUISH_DUR = 0.10;        // expand or collapse — quick + stiff
const HOLD_DUR   = 0.40;        // word holds at scaleY=1

// Per-word lifecycle = expand + hold + collapse. The next word's expand
// begins at this word's collapse end → contiguous, no blank frame.
const WORD_DUR = SQUISH_DUR + HOLD_DUR + SQUISH_DUR; // 0.60s per word

export function Scene_IntroducingYourGPT() {
  const { localTime } = useSprite();

  // Word A expands at 0.05, collapses at 0.55, line at 0.65.
  // Word B expands at 0.65, collapses at 1.15, line at 1.25 (= sprite end).
  // All intro titles share the same font size for visual consistency.
  const words = [
    { text: 'Introducing', expandAt: 0.05, fontSize: 168 },
    { text: 'YourGPT',     expandAt: 0.65, fontSize: 200 },
  ];

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))' }}
    >
      {words.map((w, i) => (
        <SquishWord
          key={i}
          text={w.text}
          fontSize={w.fontSize}
          expandAt={w.expandAt}
          collapseAt={w.expandAt + SQUISH_DUR + HOLD_DUR}
          localTime={localTime}
        />
      ))}
    </div>
  );
}

// scaleY: 0 → 1 (expand) → hold at 1 → 1 → 0 (collapse). No opacity.
// Stiff easing: easeOutQuad on expand (snaps from line), easeInQuad on
// collapse (snaps to line). Origin = center so the squish is symmetric.
function SquishWord({ text, fontSize, expandAt, collapseAt, localTime }) {
  const expandEnd = expandAt + SQUISH_DUR;
  const collapseEnd = collapseAt + SQUISH_DUR;

  if (localTime < expandAt - 0.02 || localTime > collapseEnd + 0.02) return null;

  let scaleY;
  if (localTime < expandEnd) {
    const t = clamp((localTime - expandAt) / SQUISH_DUR, 0, 1);
    scaleY = Easing.easeOutQuad(t);
  } else if (localTime < collapseAt) {
    scaleY = 1;
  } else {
    const t = clamp((localTime - collapseAt) / SQUISH_DUR, 0, 1);
    scaleY = 1 - Easing.easeInQuad(t);
  }

  return (
    <div
      style={{
        position: 'absolute',
        left: SCENE_W / 2,
        top: CY,
        transform: `translate(-50%, -50%) scaleY(${scaleY})`,
        transformOrigin: 'center center',
        fontSize,
        fontWeight: 600,
        letterSpacing: '-0.04em',
        lineHeight: 1,
        color: 'hsl(var(--foreground))',
        whiteSpace: 'nowrap',
        willChange: 'transform',
      }}
    >
      {text}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 2 — "Omnichannel" + logos punch into gaps (5 → 10, local 0 → 5)
// Same shared-element language as the original "Introducing" intro:
//   A. Chunks "Om" / "ni" / "chan" / "nel" arrive from displaced positions.
//   B. They settle into "Omnichannel".
//   C. The chunks part horizontally to open 4 gaps.
//   D. Logos punch into the gaps (Slack, Telegram, WhatsApp, Discord) in
//      two pairs, using easeOutBack spring + tilt — matches the reference.
//   E. Hold the full row, then simple fade exit.
// ════════════════════════════════════════════════════════════════════════════

// Chunk widths at FS=92, weight 600, ls -0.045em — scaled from the
// landscape FS=120 measurements (×92/120 ≈ 0.767).
const OMNI_CW = { Om: 125, ni: 72, chan: 183, nel: 113 };

// Layout: chunk LOGO chunk LOGO chunk LOGO chunk LOGO — 4 chunks + 4 logos.
const OMNI_SETTLED = (() => {
  const totalW = OMNI_CW.Om + OMNI_CW.ni + OMNI_CW.chan + OMNI_CW.nel;
  const left = SCENE_W / 2 - totalW / 2;
  const x = {};
  x.Om   = left + OMNI_CW.Om / 2;
  x.ni   = left + OMNI_CW.Om + OMNI_CW.ni / 2;
  x.chan = left + OMNI_CW.Om + OMNI_CW.ni + OMNI_CW.chan / 2;
  x.nel  = left + OMNI_CW.Om + OMNI_CW.ni + OMNI_CW.chan + OMNI_CW.nel / 2;
  return x;
})();

const OMNI_ROW = (() => {
  const order = [
    { k: 'Om',   w: OMNI_CW.Om   },
    { k: 'sl',   w: TILE         },
    { k: 'ni',   w: OMNI_CW.ni   },
    { k: 'tg',   w: TILE         },
    { k: 'chan', w: OMNI_CW.chan },
    { k: 'wa',   w: TILE         },
    { k: 'nel',  w: OMNI_CW.nel  },
    { k: 'dc',   w: TILE         },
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

export function Scene_OmnichannelLogos() {
  const { localTime, duration } = useSprite();

  // Sprite-local beats. Sprite is contiguous with Scene 1 (which ends with
  // YourGPT at scaleY 0), so Omnichannel expands from the same line.
  // After the logos punch in, the entire row SHIFTS UP and "Support AI
  // Agents" expands directly below it on the same screen.
  // Scene exits with a scaleY collapse so everything snaps to a line.
  const T = {
    expandStart: 0.00,
    expandEnd:   0.10,    // matches Scene 1's SQUISH_DUR — seamless handoff
    holdEnd:     0.50,
    spreadStart: 0.50,
    spreadDone:  0.80,
    punch1:      0.73,    // Slack + Telegram
    punch2:      0.88,    // WhatsApp + Discord
    shiftStart:  1.10,    // row begins lifting up after logos settled
    shiftDone:   1.40,
    titleStart:  1.15,    // "Support AI Agents" expands below
    titleDone:   1.40,
  };

  // Row pushes UP by ROW_Y_OFFSET to make space for the title below.
  // Portrait: row + "Support AI / Agents" should read as ONE headline
  // across multiple lines, so they sit close together around scene-center
  // rather than at top + bottom of the canvas.
  const ROW_Y_OFFSET = -150;
  const tShift = clamp((localTime - T.shiftStart) / (T.shiftDone - T.shiftStart), 0, 1);
  const rowY = ROW_Y_OFFSET * Easing.easeInOutCubic(tShift);

  // "Support AI Agents" pushes in from slightly below while fading in —
  // clean rise + fade, no rotation/squish.
  const tTitle = clamp((localTime - T.titleStart) / (T.titleDone - T.titleStart), 0, 1);
  const titleOpacity = Easing.easeOutQuad(tTitle);
  const titlePushY   = (1 - Easing.easeOutCubic(tTitle)) * 36;  // start 36px below, settle to 0

  // Final-collapse squish — last 0.10s of the sprite. Both the row and
  // the title collapse together via this shared outer scaleY.
  const SQUISH_DUR = 0.10;
  const collapseAt = duration - SQUISH_DUR;
  const collapseScaleY = localTime < collapseAt
    ? 1
    : 1 - Easing.easeInQuad(clamp((localTime - collapseAt) / SQUISH_DUR, 0, 1));

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: 'hsl(var(--background))' }}
    >
      {/* Outer wrap collapses scaleY at scene end. */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `scaleY(${collapseScaleY})`,
          transformOrigin: 'center center',
          willChange: 'transform',
        }}
      >
        {/* Omnichannel row + logos — shifts up at the row-shift beat. */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translateY(${rowY}px)`,
            willChange: 'transform',
          }}
        >
          <OmniChunk text="Om"   x={OMNI_SETTLED.Om}   rowX={OMNI_ROW.Om}   T={T} localTime={localTime} />
          <OmniChunk text="ni"   x={OMNI_SETTLED.ni}   rowX={OMNI_ROW.ni}   T={T} localTime={localTime} />
          <OmniChunk text="chan" x={OMNI_SETTLED.chan} rowX={OMNI_ROW.chan} T={T} localTime={localTime} />
          <OmniChunk text="nel"  x={OMNI_SETTLED.nel}  rowX={OMNI_ROW.nel}  T={T} localTime={localTime} />

          <PunchSlot channel="slack"    rowX={OMNI_ROW.sl} appearAt={T.punch1}        T={T} localTime={localTime} />
          <PunchSlot channel="telegram" rowX={OMNI_ROW.tg} appearAt={T.punch1 + 0.04} T={T} localTime={localTime} />
          <PunchSlot channel="whatsapp" rowX={OMNI_ROW.wa} appearAt={T.punch2}        T={T} localTime={localTime} />
          <PunchSlot channel="discord"  rowX={OMNI_ROW.dc} appearAt={T.punch2 + 0.04} T={T} localTime={localTime} />
        </div>

        {/* "Support AI Agents" — single line at the same FS as the
            Omnichannel-row chunks so the two rows read as one paired
            sentence across two lines. */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: CY + 50,
            transform: `translateY(calc(-50% + ${titlePushY}px))`,
            opacity: titleOpacity,
            fontSize: FS,
            fontWeight: 600,
            letterSpacing: '-0.04em',
            lineHeight: 1,
            color: 'hsl(var(--foreground))',
            textAlign: 'center',
            whiteSpace: 'nowrap',
            willChange: 'transform, opacity',
          }}
        >
          Support AI Agents
        </div>
      </div>
    </div>
  );
}

// All 4 chunks share the expand window, so they read as one word
// "Omnichannel" expanding from a horizontal line. After the expand,
// each chunk slides from SETTLED → ROW (the spread that opens 4 logo
// gaps). No opacity fade, pure scaleY morph.
function OmniChunk({ text, x, rowX, T, localTime }) {
  const tE = clamp((localTime - T.expandStart) / (T.expandEnd - T.expandStart), 0, 1);
  const scaleY = Easing.easeOutQuad(tE);

  const tS = clamp((localTime - T.spreadStart) / (T.spreadDone - T.spreadStart), 0, 1);
  const eS = Easing.easeInOutCubic(tS);
  const cx = x + (rowX - x) * eS;

  if (localTime < T.expandStart - 0.02) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: CY,
        transform: `translate(-50%, -50%) scaleY(${scaleY})`,
        transformOrigin: 'center center',
        fontSize: FS,
        fontWeight: 600,
        letterSpacing: '-0.045em',
        lineHeight: 1,
        color: 'hsl(var(--foreground))',
        whiteSpace: 'nowrap',
        willChange: 'transform',
      }}
    >
      {text}
    </div>
  );
}

function PunchSlot({ channel, rowX, appearAt, T, localTime }) {
  const tP = clamp((localTime - appearAt) / 0.45, 0, 1);
  const punchScale = 0.35 + 0.7 * Easing.easeOutBack(clamp(tP * 1.05, 0, 1));
  const opacity = clamp(tP * 1.8, 0, 1);
  const tilt = (1 - Easing.easeOutBack(tP)) * -8;

  if (localTime < appearAt - 0.02 || opacity <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: rowX,
        top: CY,
        transform: `translate(-50%, -50%) scale(${punchScale}) rotate(${tilt}deg)`,
        transformOrigin: 'center',
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      <LogoTile channel={channel} size={TILE} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 2.5 — "Support AI Agents" title (between Omnichannel and WhatsApp)
// Same scaleY squish handoff as Scene 1 — quick, stiff, no fade.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_SupportAIAgents() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);

  // Squish-flip lifecycle inside the sprite window. Expand starts at
  // localTime=0 so this picks up exactly where Omnichannel's collapse
  // ends — they share the same scaleY=0 horizontal line at the boundary.
  const SQUISH = 0.10;
  const expandEnd   = SQUISH;
  const collapseAt  = duration - 0.30 - SQUISH;
  const collapseEnd = collapseAt + SQUISH;

  let scaleY = 0;
  if (localTime < expandEnd) {
    scaleY = Easing.easeOutQuad(clamp(localTime / SQUISH, 0, 1));
  } else if (localTime < collapseAt) {
    scaleY = 1;
  } else if (localTime < collapseEnd) {
    scaleY = 1 - Easing.easeInQuad(clamp((localTime - collapseAt) / SQUISH, 0, 1));
  } else {
    scaleY = 0;
  }

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ opacity: 1 - sceneOut, background: 'hsl(var(--background))' }}
    >
      <div
        style={{
          position: 'absolute',
          left: SCENE_W / 2,
          top: CY,
          transform: `translate(-50%, -50%) scaleY(${scaleY})`,
          transformOrigin: 'center center',
          fontSize: 140,
          fontWeight: 600,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          color: 'hsl(var(--foreground))',
          whiteSpace: 'nowrap',
          willChange: 'transform',
        }}
      >
        Support AI Agents
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 3 — WhatsApp logo → notification dot → "Hello" message → chat
// conversation. Recreates the morph from the reference clip:
//   1. WhatsApp tile appears at center (the "logo of the message").
//   2. A small blue notification dot pops on its upper-right corner.
//   3. The WhatsApp tile dissolves while the dot grows + recenters.
//   4. The dot stretches horizontally into a pill — "Hello" text fades in.
//   5. The "Hello" pill shrinks and translates to the upper-right (sender).
//   6. A grey "How are you?" reply bubble enters from the lower-left.
// ════════════════════════════════════════════════════════════════════════════

// WhatsApp palette — pulled from projects/whatsapp-chatbot/bubbles.jsx
// (WA_PALETTE.light) so this scene matches the rest of the WhatsApp
// brand pieces in the suite.
const WA_BRAND      = '#25D366';      // brand green (tile background)
const BADGE_RED     = '#FF3B30';      // iOS-style red notification badge
const USER_BG       = '#d9fdd3';      // WhatsApp outgoing pastel green
const USER_TEXT     = '#111b21';      // WhatsApp text
// Incoming bubbles share the theme `--card` token across every channel
// so the reel reads as one cohesive dark composition (was platform-
// authentic white). Outgoing bubbles stay branded (WhatsApp green,
// Telegram green, Instagram purple, Slack purple, Gmail red).
const REPLY_BG      = 'hsl(var(--card))';
const REPLY_TEXT    = 'hsl(var(--foreground))';
const META_GREY     = '#667781';      // WhatsApp meta/timestamp
const TICK_BLUE     = '#53bdeb';      // read-tick color
const BUBBLE_SHADOW = '0 1px 0.5px rgba(11, 20, 26, 0.13)';

// Asymmetric border-radius from the WhatsApp bubbles' BUBBLE_RADIUS —
// tail is the bottom-INSIDE corner of the bubble.
const RADIUS_OUT_FINAL = '24px 24px 6px 24px';   // outgoing user bubble (tail bottom-right)
const RADIUS_IN_FINAL  = '24px 24px 24px 6px';   // incoming reply bubble (tail bottom-left)

// Final bubble dimensions — sized to fit two lines of body text + a meta
// row (time + ticks) with tight WhatsApp-style padding. Heights are
// snug to the content so there's no dead space between text and meta.
// Portrait bumps both width and height up so bubbles read comfortably
// on a phone-sized portrait frame.
const USER_BUBBLE_W = 760;
const USER_BUBBLE_H = 184;
const BOT_BUBBLE_W  = 820;
const BOT_BUBBLE_H  = 184;

// Inner type sizes — single source of truth so both bubbles match.
// Matches widget-voice-attachments-9x16 bot-reply font (44) so chat body
// text reads at the same scale across both reels.
const BUBBLE_FONT  = 44;     // body text
const META_FONT    = 26;     // timestamp + ticks

// Slim padding inside bubbles — meta is absolute-positioned bottom-right
// with these offsets, body text uses the same horizontal pad.
const BUBBLE_PAD_X     = 26;
const BUBBLE_PAD_TOP   = 18;
const META_PAD_BOTTOM  = 10;
const META_PAD_RIGHT   = 20;

// Chat surface bg — was WhatsApp wallpaper cream (#EFEAE2). For the
// dark-mode reel we share ONE base across every channel so the
// composition is cohesive (no per-channel hue swaps). Hex literal so
// it can feed the carousel's lerpHex transitions.
const CHAT_BG = '#0B0B0D';

// Avatar geometry — sit outside each bubble on the bubble's "thread side"
// (right for outgoing, left for incoming), bottom-aligned with the bubble.
// Portrait scales these up to match the bigger BUBBLE_FONT / bubble dims.
const AVATAR_SIZE = 76;
const AVATAR_GAP  = 22;

// Edge inset — distance from each stage edge to the *outer* edge of the
// avatars. Portrait canvas is 1080 wide (vs 1920 landscape) so the inset
// drops dramatically — bubbles fill the frame instead of floating in it.
const CHAT_EDGE_INSET = 30;

// CONTENT_TOP_Y — single anchor for ALL chat-area top edges. WhatsApp
// bubble top, Telegram audio top, Slack first message top, and Email
// card top all line up here. Portrait canvas is 1920 tall — chat sits
// in the lower-mid band (~37% from top), with the carousel channel
// header above it and breathing room below.
const CONTENT_TOP_Y = 720;

// Right-aligned X is constant — the user message lands here directly out
// of the morph and only shifts vertically when the bot reply arrives.
// CX accounts for the avatar so the avatar (not the bubble) is the
// element that respects CHAT_EDGE_INSET.
const USER_FINAL_CX   = SCENE_W - CHAT_EDGE_INSET - AVATAR_SIZE - AVATAR_GAP - USER_BUBBLE_W / 2; // 1048
const USER_INITIAL_CX = USER_FINAL_CX;                       // x doesn't shift
// USER_INITIAL_CY: when the user message is alone, it sits centered in
// the chat space. USER_FINAL_CY: after the bot reply springs in below,
// the user message slides UP to align with CONTENT_TOP_Y.
const USER_INITIAL_CY = CY;                                  // 540 (alone, scene-center)
const USER_FINAL_CY   = CONTENT_TOP_Y + USER_BUBBLE_H / 2;   // 380 + 72 = 452
const BOT_FINAL_CX    = CHAT_EDGE_INSET + AVATAR_SIZE + AVATAR_GAP + BOT_BUBBLE_W / 2;            // 902
const BOT_FINAL_CY    = USER_FINAL_CY + USER_BUBBLE_H / 2 + 50 + BOT_BUBBLE_H / 2;                // 646

// Telegram: audio bubble (108) + single-line clamped transcription stack.
// Inlined as literals here because the underlying TG_AUDIO_BUBBLE_H /
// TG_TRANSCRIPT_* constants are defined later in the file.
//   TG_USER_CY = CONTENT_TOP_Y + 108/2                              = 434
//   TG_BOT_CY  = CONTENT_TOP_Y + 108 + 10 + 32 + 24 + BOT_BUBBLE_H/2 = 626
const TG_USER_CY      = CONTENT_TOP_Y + 54;
const TG_BOT_CY       = CONTENT_TOP_Y + 108 + 10 + 32 + 24 + BOT_BUBBLE_H / 2;

// Two-tone WhatsApp double-tick (read = blue). Matches the reference
// meta cluster "07:12 ✓✓" inside the outgoing bubble.
function DoubleTick({ size = 18, color = TICK_BLUE }) {
  return (
    <svg
      width={size * 1.45}
      height={size}
      viewBox="0 0 23 16"
      fill="none"
      style={{ display: 'block' }}
    >
      <path d="M1 8.5L5.5 13L13.5 5"  stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M8.5 8.5L13 13L21 5"   stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// Cream WhatsApp wallpaper — overlay that crossfades onto the scene
// background as the morph begins. By the time the bubble forms, the
// scene reads as "inside a WhatsApp chat".
function ChatBgOverlay({ localTime, T }) {
  if (localTime < T.bgStart - 0.02) return null;
  const tIn = clamp((localTime - T.bgStart) / (T.bgDone - T.bgStart), 0, 1);
  const opacity = Easing.easeInOutCubic(tIn);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: CHAT_BG,
        opacity,
        pointerEvents: 'none',
      }}
    />
  );
}

// User avatar — sits to the right of the outgoing bubble, bottom-aligned.
// Uses the shared LocalAvatar (hand-drawn portrait stickers) so the chat
// reads as a real customer messaging support.
function UserAvatar({ x, y, opacity, size = AVATAR_SIZE }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: '50%',
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.10)',
        opacity,
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <LocalAvatar name="emma" size={size} bg="#FFFFFF" />
    </div>
  );
}

// Bot avatar — sits to the left of the incoming bubble, bottom-aligned.
// YourGPT gradient with the chatbot symbol logo.
function BotAvatar({ x, y, opacity, size = AVATAR_SIZE }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: '50%',
        background: TILE_BG.yourgpt,
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.10)',
        opacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        pointerEvents: 'none',
      }}
    >
      <img
        src={yourgptChatbotLogo}
        alt=""
        style={{
          width: size * 0.62,
          height: size * 0.62,
          filter: 'brightness(0) invert(1)',
          display: 'block',
        }}
      />
    </div>
  );
}

// Geometry shared by SourceLogo + NotifDot so their morph endpoints line up.
const SRC_TILE_SIZE  = 220;          // WhatsApp tile size at center
const SRC_CORNER_DX  = 62;           // dot offset from tile center (right) — matches reference t=0
const SRC_CORNER_DY  = -78;          // dot offset from tile center (up)
const DOT_SIZE_INIT  = 56;           // dot diameter at corner
const DOT_SIZE_GROWN = 110;          // dot diameter when centered post-morph

// Sampled trajectory of the notification dot during the morph, derived from
// the reference clip (centroid-tracked at 72fps-effective, then scaled 2x to
// match our 220px WhatsApp tile). Offsets are relative to scene center.
// Path is a clockwise loop in screen coords:
//   start upper-right → up → upper-left → far-left → lower-left → bottom
//   → overshoot right → settle. Linear interpolation between waypoints.
const DOT_MORPH_PATH = [
  { t: 0.00, x:   62, y:  -78 },   // 0.83s: start (upper-right corner)
  { t: 0.13, x:   60, y:  -90 },   // 0.88s: drifts UP
  { t: 0.24, x:   60, y: -118 },   // 0.92s: still climbing, no left yet
  { t: 0.27, x:   38, y: -150 },   // 0.93s: starts moving left
  { t: 0.31, x:  -44, y: -186 },   // 0.94s: peak top, mid-left
  { t: 0.35, x: -102, y: -186 },   // 0.96s: sliding left along the top
  { t: 0.42, x: -158, y: -174 },   // 0.99s: dropping from peak top
  { t: 0.46, x: -202, y: -144 },   // 1.00s: deep left, still upper
  { t: 0.54, x: -232, y:  -52 },   // 1.03s: leftmost X, near horizontal
  { t: 0.58, x: -220, y:    6 },   // 1.04s: crossed settle Y, going down
  { t: 0.65, x: -184, y:   54 },   // 1.07s: lower-left arc
  { t: 0.72, x:  -82, y:   92 },   // 1.10s: bottommost
  { t: 0.80, x:    6, y:   84 },   // 1.13s: past settle X, still low
  { t: 0.87, x:   40, y:   68 },   // 1.15s: rising
  { t: 0.91, x:   64, y:   50 },   // 1.17s
  { t: 0.95, x:   78, y:   36 },   // 1.18s
  { t: 0.98, x:   86, y:   26 },   // 1.19s
  { t: 1.00, x:   92, y:   16 },   // 1.22s: dot settles HERE — not (0,0).
                                   // Pill picks up at this offset and
                                   // drifts left during formation.
];

// Linear interpolation between waypoints.
function sampleDotPath(t) {
  if (t <= 0) return [DOT_MORPH_PATH[0].x, DOT_MORPH_PATH[0].y];
  if (t >= 1) return [0, 0];
  for (let i = 0; i < DOT_MORPH_PATH.length - 1; i++) {
    const a = DOT_MORPH_PATH[i];
    const b = DOT_MORPH_PATH[i + 1];
    if (t >= a.t && t <= b.t) {
      const lt = (t - a.t) / (b.t - a.t);
      return [a.x + (b.x - a.x) * lt, a.y + (b.y - a.y) * lt];
    }
  }
  return [0, 0];
}

// Wiggle pulse — fired once when the badge appears (a "ping!" feel).
// Scale punch + rotation oscillation, decays over ~0.40s.
function wigglePulse(localTime, triggerAt) {
  if (triggerAt < 0 || localTime < triggerAt) return { scale: 1, rotation: 0 };
  const PULSE_DUR = 0.40;
  const t = (localTime - triggerAt) / PULSE_DUR;
  if (t >= 1) return { scale: 1, rotation: 0 };
  const decay = Math.exp(-3.2 * t);
  const scale = 1 + 0.18 * Math.sin(t * Math.PI) * (1 - t * 0.4);
  const rotation = 8 * Math.sin(t * Math.PI * 4) * decay;
  return { scale, rotation };
}

// Click squash — quick 1 → 0.88 → 1 sin envelope.
function clickSquash(localTime, clickAt, dur = 0.28) {
  if (localTime < clickAt) return 1;
  const t = (localTime - clickAt) / dur;
  if (t >= 1) return 1;
  return 1 - 0.12 * Math.sin(t * Math.PI);
}

// Hex color lerp for the red→green crossfade during pill stretch.
function lerpHex(a, b, t) {
  const ac = parseInt(a.slice(1), 16);
  const bc = parseInt(b.slice(1), 16);
  const ar = (ac >> 16) & 0xff, ag = (ac >> 8) & 0xff, ab = ac & 0xff;
  const br = (bc >> 16) & 0xff, bg = (bc >> 8) & 0xff, bb = bc & 0xff;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r},${g},${bl})`;
}

export function Scene_WhatsAppMessageMorph() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  // No slide-in for this scene — the WhatsApp tile pop-springs into
  // place via SourceLogo instead. Slide-out is preserved so the next
  // sprite still wipes in cleanly.
  const slideX = getSlideTransform(localTime, duration, 0, SLIDE_DUR);

  // Beats — single message arrives, then morphs into a chat bubble.
  // The badge / morph-dot / pill are ONE element, no separate fades.
  //   0.05 → 0.40  WhatsApp tile scales in
  //   0.55 → 0.78  badge "1" pings in at corner, single wiggle pulse
  //   0.78 → 1.55  hold (read it)
  //   1.55         tile click squash
  //   1.85 → 2.30  scene bg crossfades to WhatsApp cream (#EFEAE2);
  //                same element traces measured arc, drifts toward the
  //                right-side chat slot in the last 30%, growing badge → dot.
  //   2.30 → 2.70  pill stretches to full bubble size DIRECTLY at the
  //                right-side chat position (no center detour); bg
  //                crossfades red → WhatsApp green; tail radius locks in.
  //   2.55 → 2.85  query text fades in inside bubble
  //   2.75 → 3.05  meta (timestamp + double-tick) + user avatar fade in
  //   3.05 → 4.10  hold (read it)
  //   4.10 → 4.55  user message slides UP to make room for the bot reply
  //   4.20 → 4.95  bot reply bubble + avatar spring in below
  const T = {
    tileIn:       0.05,
    tileSet:      0.40,
    badgeStart:   0.55,
    badgeSet:     0.78,
    badgeWiggle:  0.85,
    clickAt:      1.55,
    bgStart:      1.85,
    bgDone:       2.30,
    morphStart:   1.85,
    morphEnd:     2.30,
    pillStart:    2.30,
    pillDone:     2.70,
    queryIn:      2.55,
    queryDone:    2.85,
    metaIn:       2.75,
    metaDone:     3.05,
    shiftStart:   4.10,
    shiftDone:    4.55,
    replyStart:   4.20,
    replyDone:    4.95,
  };

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        opacity: 1 - sceneOut,
        background: 'hsl(var(--background))',
        transform: `translateX(${slideX}px)`,
      }}
    >
      <ChatBgOverlay  localTime={localTime} T={T} />
      <SourceLogo     localTime={localTime} T={T} />
      <MessageElement localTime={localTime} T={T} />
      <ReplyBubble    localTime={localTime} T={T} />
    </div>
  );
}

// ── Source: WhatsApp tile (the "logo of the message"). Scales in, holds,
//    then during the morph drifts SOUTH-EAST while shrinking — so it
//    *trades places* with the dot (which goes north-west into center).
//    No fade-in-place; the dissolution is a directional pull, matching
//    the reference where the bubble visibly slides toward where the dot
//    started before disappearing.
function SourceLogo({ localTime, T }) {
  const tIn = clamp((localTime - T.tileIn) / (T.tileSet - T.tileIn), 0, 1);
  // Pop-spring entrance — back-out overshoot from a small seed, not a
  // gentle scale-up. Tile lands at scene centre with confidence.
  const eIn = Easing.easeOutBack(tIn);
  const inScale = 0.3 + 0.7 * eIn;
  const inOpacity = clamp(tIn * 2.2, 0, 1);

  // Click squash — tile briefly compresses on T.clickAt, like a tap.
  const squash = clickSquash(localTime, T.clickAt);

  // Morph (swap): tile drifts toward bottom-right while shrinking + fading.
  const tM = clamp((localTime - T.morphStart) / (T.morphEnd - T.morphStart), 0, 1);
  const eM = Easing.easeInCubic(tM);
  const driftX = 110 * eM;
  const driftY = 80 * eM;
  const morphScale = 1 - 0.6 * eM;
  const morphOpacity = 1 - clamp((tM - 0.4) / 0.6, 0, 1);

  if (localTime < T.tileIn - 0.02) return null;
  const opacity = inOpacity * morphOpacity;
  if (opacity <= 0) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: SCENE_W / 2 + driftX,
        top: CY + driftY,
        transform: `translate(-50%, -50%) scale(${inScale * morphScale * squash})`,
        transformOrigin: 'center',
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      <LogoTile channel="whatsapp" size={SRC_TILE_SIZE} />
    </div>
  );
}

// ── MessageElement: ONE element through all phases. The notification
//    badge IS the morph dot IS the chat bubble — same DOM div, smoothly
//    transitioning position, size, color, border-radius, and content.
//    No fade-in/fade-out handoffs between separate components.
//
//    Phases (driven by localTime):
//      Badge   → red circle with "1" at tile corner, single wiggle ping
//      Morph   → traces measured arc to center, "1" text fades, growing
//      Pill    → stretches horizontally, color red → WhatsApp pastel
//                green, query text fades in. Border-radius shifts to
//                WhatsApp asymmetric tail FROM the moment the pill
//                forms (per user's spec — bubble looks like a real
//                WhatsApp message immediately, not after the move).
//      Move    → shrinks + translates to upper-right (sender position)
function MessageElement({ localTime, T }) {
  if (localTime < T.badgeStart - 0.05) return null;

  const cornerX = SCENE_W / 2 + SRC_CORNER_DX;
  const cornerY = CY + SRC_CORNER_DY;

  // Defaults — badge state at corner.
  const BADGE_SIZE = 76;
  let cx = cornerX;
  let cy = cornerY;
  let w = BADGE_SIZE;
  let h = BADGE_SIZE;
  let bg = BADGE_RED;
  let borderRadius = '50%';
  let scaleMul = 1;
  let rotation = 0;
  let containerOpacity = 1;
  let badgeTextOpacity = 1;
  let queryTextOpacity = 0;
  let metaOpacity = 0;

  // ── Phase: Badge pop-in ────────────────────────────────────────────────
  const tIn = clamp((localTime - T.badgeStart) / (T.badgeSet - T.badgeStart), 0, 1);
  const popScale = 0.2 + 0.8 * Easing.easeOutBack(tIn);
  const popOpacity = clamp(tIn * 2, 0, 1);

  // ── Phase: Single wiggle pulse on badge ────────────────────────────────
  const wiggle = wigglePulse(localTime, T.badgeWiggle);
  scaleMul = popScale * wiggle.scale;
  rotation = wiggle.rotation;
  containerOpacity = popOpacity;

  // ── Phase: Morph (badge → dot tracing path) ────────────────────────────
  // The dot follows the measured arc, but in the LAST 30% of the morph it
  // also drifts toward USER_INITIAL — the chat-right slot where the pill
  // will form. By the time the dot lands, it's already at the right side,
  // so the pill stretch happens AT the chat slot, not at scene center.
  if (localTime >= T.morphStart) {
    const tM = clamp((localTime - T.morphStart) / (T.morphEnd - T.morphStart), 0, 1);
    let [pathX, pathY] = sampleDotPath(tM);

    // Drift ramp: 0 until t=0.7, then eases toward chat slot.
    const driftRamp = clamp((tM - 0.7) / 0.3, 0, 1);
    const driftEase = Easing.easeInCubic(driftRamp);
    const TARGET_DX = USER_INITIAL_CX - (SCENE_W / 2 + 92);   // 168
    const TARGET_DY = USER_INITIAL_CY - (CY + 16);            // -16
    pathX += TARGET_DX * driftEase;
    pathY += TARGET_DY * driftEase;

    cx = SCENE_W / 2 + pathX;
    cy = CY + pathY;

    // Grow: badge size → dot size
    const eGrow = Easing.easeInOutCubic(tM);
    const morphSize = BADGE_SIZE + (DOT_SIZE_GROWN - BADGE_SIZE) * eGrow;
    w = morphSize;
    h = morphSize;

    // Number text fades fast at start of morph
    badgeTextOpacity = 1 - clamp(tM * 3, 0, 1);

    // No more wiggle/pop — clean motion
    scaleMul = 1;
    rotation = 0;
  }

  // ── Phase: Pill stretch — happens DIRECTLY at the chat slot ──────────
  // No center detour. Position is locked to USER_INITIAL while dimensions,
  // color, border-radius, and content morph into a real WhatsApp bubble.
  if (localTime >= T.pillStart) {
    const tStretch = clamp((localTime - T.pillStart) / (T.pillDone - T.pillStart), 0, 1);
    const eS = Easing.easeInOutCubic(tStretch);
    w = DOT_SIZE_GROWN + (USER_BUBBLE_W - DOT_SIZE_GROWN) * eS;
    h = DOT_SIZE_GROWN + (USER_BUBBLE_H - DOT_SIZE_GROWN) * eS;

    // Color crossfade red → WhatsApp pastel green
    const colorT = clamp(tStretch * 1.4, 0, 1);
    bg = lerpHex(BADGE_RED, USER_BG, colorT);

    // Border-radius locks to WhatsApp asymmetric tail the moment the
    // pill starts forming — looks like a real WhatsApp bubble immediately.
    borderRadius = RADIUS_OUT_FINAL;

    cx = USER_INITIAL_CX;
    cy = USER_INITIAL_CY;

    badgeTextOpacity = 0;

    // Query text fades in late in the stretch
    if (localTime >= T.queryIn) {
      const tQ = clamp((localTime - T.queryIn) / (T.queryDone - T.queryIn), 0, 1);
      queryTextOpacity = Easing.easeOutQuad(tQ);
    }
    // Meta (time + ticks) fades in just after text
    if (localTime >= T.metaIn) {
      const tMeta = clamp((localTime - T.metaIn) / (T.metaDone - T.metaIn), 0, 1);
      metaOpacity = Easing.easeOutQuad(tMeta);
    }

    // Once the pill is fully formed, lock dimensions to final size so
    // float-rounding during stretch can't leave a sub-pixel mismatch.
    if (tStretch >= 1) {
      w = USER_BUBBLE_W;
      h = USER_BUBBLE_H;
    }
  }

  // ── Phase: Shift up — bot reply pushes the user message higher ───────
  if (localTime >= T.shiftStart) {
    const tShift = clamp((localTime - T.shiftStart) / (T.shiftDone - T.shiftStart), 0, 1);
    const eShift = Easing.easeInOutCubic(tShift);
    cx = USER_INITIAL_CX;
    cy = USER_INITIAL_CY + (USER_FINAL_CY - USER_INITIAL_CY) * eShift;
  }

  // Box-shadow tracks the bg color phase. Badge phase has NO shadow —
  // the cream cutout border below does the visual separation work.
  const isGreen = localTime >= T.pillStart;
  const boxShadow = isGreen ? BUBBLE_SHADOW : 'none';

  // Inner content layout only kicks in once we're past the morph (pill formed)
  const inBubble = localTime >= T.pillStart;

  // Cutout border around the badge — uses the theme background variable
  // so it matches whatever bg sits behind the WhatsApp tile (theme-aware).
  // Only on the badge/morph phase; once the pill forms it becomes a real bubble.
  const cutoutBorder = inBubble ? 'none' : `4px solid hsl(var(--background))`;

  // Avatar tracks the bubble's current position once the bubble is real.
  // It fades in alongside the meta cluster.
  const avatarX = cx + USER_BUBBLE_W / 2 + AVATAR_GAP + AVATAR_SIZE / 2;
  const avatarY = cy + USER_BUBBLE_H / 2 - AVATAR_SIZE / 2;
  const avatarOpacity = inBubble ? metaOpacity : 0;

  return (
    <>
    <div
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        width: w,
        height: h,
        marginLeft: -w / 2,
        marginTop: -h / 2,
        borderRadius,
        background: bg,
        border: cutoutBorder,
        boxSizing: 'border-box',
        boxShadow,
        overflow: 'hidden',
        transform: `scale(${scaleMul}) rotate(${rotation}deg)`,
        transformOrigin: 'center',
        opacity: containerOpacity,
        willChange: 'transform, width, height, left, top, background, border-radius',
      }}
    >
      {/* Badge number "1" — centered during badge/morph phases */}
      {badgeTextOpacity > 0 && (
        <span
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: badgeTextOpacity,
            color: '#fff',
            fontWeight: 700,
            fontSize: 40,
            letterSpacing: '-0.02em',
            lineHeight: 1,
            pointerEvents: 'none',
          }}
        >
          1
        </span>
      )}
      {/* Query text — top-aligned inside bubble at full size */}
      {inBubble && queryTextOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            top: BUBBLE_PAD_TOP,
            left: BUBBLE_PAD_X,
            right: BUBBLE_PAD_X,
            opacity: queryTextOpacity,
            color: USER_TEXT,
            fontSize: BUBBLE_FONT,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            lineHeight: 1.25,
            whiteSpace: 'normal',
            pointerEvents: 'none',
          }}
        >
          Hey, I needed some help regarding my subscription plan
        </div>
      )}
      {/* Meta — timestamp + double-tick, bottom-right */}
      {inBubble && metaOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: META_PAD_BOTTOM,
            right: META_PAD_RIGHT,
            opacity: metaOpacity,
            color: META_GREY,
            fontSize: META_FONT,
            fontWeight: 400,
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            pointerEvents: 'none',
          }}
        >
          <span>07:12</span>
          <DoubleTick size={13} color={TICK_BLUE} />
        </div>
      )}
    </div>
    <UserAvatar x={avatarX} y={avatarY} opacity={avatarOpacity} />
    </>
  );
}

// ── ReplyBubble. Incoming support reply at lower-left of the chat area.
//    Springs in once the user message has settled in the sender position.
//    Two-line text + timestamp meta — mirrors the WhatsApp reference.
function ReplyBubble({ localTime, T }) {
  if (localTime < T.replyStart - 0.05) return null;

  // Bubble container fades + scales in (springy entry).
  const tIn = clamp((localTime - T.replyStart) / (T.replyDone - T.replyStart), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const scale = 0.78 + 0.22 * eIn;
  const opacity = clamp(tIn * 1.6, 0, 1);

  // Inner content fades in slightly after the bubble has appeared, so
  // the user reads "bubble lands → text" instead of everything at once.
  const TEXT_OFFSET = 0.20;
  const tText = clamp((localTime - (T.replyStart + TEXT_OFFSET)) /
                      (T.replyDone - T.replyStart - TEXT_OFFSET), 0, 1);
  const textOpacity = Easing.easeOutQuad(tText);

  // Bot avatar — left of bubble, bottom-aligned. Fades with the bubble.
  const botAvatarX = BOT_FINAL_CX - BOT_BUBBLE_W / 2 - AVATAR_GAP - AVATAR_SIZE / 2;
  const botAvatarY = BOT_FINAL_CY + BOT_BUBBLE_H / 2 - AVATAR_SIZE / 2;

  return (
    <>
    <BotAvatar x={botAvatarX} y={botAvatarY} opacity={opacity} />
    <div
      style={{
        position: 'absolute',
        left: BOT_FINAL_CX,
        top: BOT_FINAL_CY,
        width: BOT_BUBBLE_W,
        height: BOT_BUBBLE_H,
        marginLeft: -BOT_BUBBLE_W / 2,
        marginTop: -BOT_BUBBLE_H / 2,
        borderRadius: RADIUS_IN_FINAL,
        background: REPLY_BG,
        boxShadow: BUBBLE_SHADOW,
        overflow: 'hidden',
        transform: `scale(${scale})`,
        transformOrigin: 'left center',
        opacity,
        willChange: 'transform, opacity',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 22,
          left: 28,
          right: 28,
          opacity: textOpacity,
          color: REPLY_TEXT,
          fontSize: BUBBLE_FONT,
          fontWeight: 400,
          letterSpacing: '-0.005em',
          lineHeight: 1.3,
          whiteSpace: 'normal',
          pointerEvents: 'none',
        }}
      >
        Hello, I would be happy to help you. What would you like to know?
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 12,
          right: 22,
          opacity: textOpacity,
          color: 'hsl(var(--muted-foreground))',
          fontSize: META_FONT,
          fontWeight: 400,
          pointerEvents: 'none',
        }}
      >
        07:12
      </div>
    </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 4 — Telegram audio message: waveform plays → transcription appears
//
// Picks up in the same chat space (avatars + bot reply position match
// scene 3) but with a Telegram-blue audio bubble. A playhead sweeps the
// waveform; as it passes each cluster, the matching transcription word
// fades in below. After playback, bars collapse to a small audio chip
// and only the transcript remains. Bot reply is plain text.
//
// NO fresh notification-ping → arc → morph. The bubble just scales in
// (placeholder for the future cross-channel morph from scene 3).
// ════════════════════════════════════════════════════════════════════════════

// Telegram outgoing palette — pulled from the in-app reference clip:
// pastel green bubble + dark green play button & waveform + green-grey
// meta. Bubble sits on Telegram's grey-blue chat wallpaper.
const TG_OUT_BG       = '#E2FFC7';                  // pastel green outgoing (primary, stays brand)
const TG_BG_PATTERN   = '#0B0B0D';                  // shared dark chat surface (was Telegram wallpaper)
const TG_PLAY_BG      = '#4FAE4E';                  // green circular play btn
const TG_BAR_PLAYED   = '#4FAE4E';                  // played-section bars
const TG_BAR_DIM      = '#B5D2BB';                  // unplayed bars (faded green)
const TG_TEXT         = '#111b21';                  // dark text on green
const TG_META         = '#5DA86F';                  // green meta + duration
const TG_TICK         = '#4FAE4E';                  // green double-tick

const TG_AUDIO_BUBBLE_H = 108;                      // compact: play row + meta row only — transcription renders OUTSIDE the bubble, below it
const TG_AUDIO_BUBBLE_W = 380;                      // sized to fit content (play + waveform + meta) — narrower than the standard text bubble
const TG_PLAY_SIZE      = 48;                       // play button diameter
const TG_TRANSCRIPT_GAP = 10;                       // tight gap between bubble and transcription
const TG_TRANSCRIPT_H   = 32;                       // single line clamped with ellipsis

const WAVE_BARS       = 28;
const WAVE_BAR_W      = 4;
const WAVE_BAR_GAP    = 5;
const WAVE_AREA_W     = WAVE_BARS * WAVE_BAR_W + (WAVE_BARS - 1) * WAVE_BAR_GAP; // 28*4 + 27*5 = 247
const WAVE_BAR_MAX_H  = 24;
// Pre-set bar heights — sized for the dense 28-bar Telegram waveform.
const WAVE_HEIGHTS = [
  0.30, 0.55, 0.78, 0.45, 0.92, 0.60, 1.00, 0.72,
  0.48, 0.88, 0.66, 0.95, 0.55, 0.82, 0.42, 1.00,
  0.70, 0.85, 0.50, 0.92, 0.62, 0.78, 0.45, 0.88,
  0.55, 0.72, 0.40, 0.30,
];

// Transcription synced to playhead progress (0..1). Each word fades in
// just as the playhead passes its t-value, so the reveal feels like
// real-time speech-to-text.
const TX_WORDS = [
  { w: 'Hey,',         t: 0.04 },
  { w: "I'm",          t: 0.13 },
  { w: 'trying',       t: 0.22 },
  { w: 'to',           t: 0.32 },
  { w: 'book',         t: 0.38 },
  { w: 'an',           t: 0.46 },
  { w: 'appointment',  t: 0.55 },
  { w: 'for',          t: 0.66 },
  { w: 'next',         t: 0.72 },
  { w: 'Tuesday',      t: 0.80 },
  { w: 'at',           t: 0.90 },
  { w: '3 PM',         t: 0.95 },
];

const TG_BOT_TEXT = "Got it — Tuesday 3 PM works. I'll confirm the appointment now.";

// Telegram-style waveform — dense bars, played-section colored, unplayed
// faded. No prominent playhead marker; the played/unplayed color split
// is the playhead.
function Waveform({ x, y, playProgress = 0, opacity = 1, scale = 1, playedColor = TG_BAR_PLAYED, dimColor = TG_BAR_DIM }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: WAVE_AREA_W,
        height: WAVE_BAR_MAX_H,
        opacity,
        transform: `scale(${scale})`,
        transformOrigin: 'left center',
        pointerEvents: 'none',
      }}
    >
      {WAVE_HEIGHTS.map((normH, i) => {
        const barX = i * (WAVE_BAR_W + WAVE_BAR_GAP);
        const barCenterT = (i + 0.5) / WAVE_BARS;
        const dist = Math.abs(barCenterT - playProgress);
        const pulse = Math.max(0, 1 - dist * 16);
        const h = Math.max(3, normH * WAVE_BAR_MAX_H * (1 + pulse * 0.18));
        const isPlayed = barCenterT < playProgress;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: barX,
              top: (WAVE_BAR_MAX_H - h) / 2,
              width: WAVE_BAR_W,
              height: h,
              borderRadius: WAVE_BAR_W / 2,
              background: isPlayed ? playedColor : dimColor,
            }}
          />
        );
      })}
    </div>
  );
}

// Telegram-style circular play button — solid color disc + white triangle.
// Used inside the audio bubble; stays visible the whole scene.
function PlayButton({ x, y, size = TG_PLAY_SIZE, bg = TG_PLAY_BG, opacity = 1 }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        width: size,
        height: size,
        borderRadius: '50%',
        background: bg,
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.10)',
        opacity,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <svg width={size * 0.36} height={size * 0.36} viewBox="0 0 12 14" fill="none" style={{ marginLeft: 2 }}>
        <path d="M2 1.5L11 7L2 12.5V1.5Z" fill="#FFFFFF" />
      </svg>
    </div>
  );
}

// Telegram audio bubble — green pastel with a circular play button on the
// left, duration label below it, dense waveform across the right. The
// audio row stays visible the whole scene; transcription fills in below
// it as the playhead progresses (mirrors Telegram's transcribe feature).
function TelegramAudioMessage({ localTime, T }) {
  if (localTime < T.bubbleIn - 0.05) return null;

  // Audio bubble is content-sized (narrower than the standard text bubble),
  // RIGHT-aligned to where the standard text bubble's right edge would be
  // — so the avatar still sits at the same scene-x as in other channels.
  const RIGHT_EDGE = USER_FINAL_CX + USER_BUBBLE_W / 2;       // 1368
  const cx = RIGHT_EDGE - TG_AUDIO_BUBBLE_W / 2;              // 1178
  const cy = TG_USER_CY;

  // Bubble entry: scale + fade.
  const tIn = clamp((localTime - T.bubbleIn) / (T.bubbleSet - T.bubbleIn), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const scale = 0.85 + 0.15 * eIn;
  const bubbleOpacity = clamp(tIn * 1.6, 0, 1);

  // Playback progress 0..1 across waveform window.
  const playProgress = localTime >= T.playStart
    ? clamp((localTime - T.playStart) / (T.playDone - T.playStart), 0, 1)
    : 0;

  // Avatar anchored to the standard right edge — unchanged from text bubbles.
  const avatarX = RIGHT_EDGE + AVATAR_GAP + AVATAR_SIZE / 2;
  const avatarY = cy + TG_AUDIO_BUBBLE_H / 2 - AVATAR_SIZE / 2;
  const avatarOpacity = bubbleOpacity;

  // Compact bubble layout (TG_AUDIO_BUBBLE_W × 108):
  //   play button : (20, 20)             48×48 disc
  //   waveform    : starts (84, 30)      height 24, vertically centered with play btn
  //   duration    : bottom-left (20, 76) "0:08"
  //   meta        : bottom-right         "07:14 ✓✓"
  const PLAY_X       = 20;
  const PLAY_Y       = 20;
  const WAVE_LOCAL_X = PLAY_X + TG_PLAY_SIZE + 16;
  const WAVE_LOCAL_Y = PLAY_Y + (TG_PLAY_SIZE - WAVE_BAR_MAX_H) / 2;

  // Per-word transcription render — words fade in as the playhead crosses.
  const renderTranscription = () => TX_WORDS.map((tw, i) => {
    const wOpacity = clamp((playProgress - tw.t) / 0.05, 0, 1);
    return (
      <span key={i} style={{ opacity: wOpacity, marginRight: 8, transition: 'none' }}>
        {tw.w}
      </span>
    );
  });

  // Transcription anchored to scene coords, just below the bubble.
  const transcriptTop = cy + TG_AUDIO_BUBBLE_H / 2 + TG_TRANSCRIPT_GAP;

  return (
    <>
      {/* COMPACT audio bubble — play, waveform, duration, meta. NO transcription. */}
      <div
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          width: TG_AUDIO_BUBBLE_W,
          height: TG_AUDIO_BUBBLE_H,
          marginLeft: -TG_AUDIO_BUBBLE_W / 2,
          marginTop: -TG_AUDIO_BUBBLE_H / 2,
          borderRadius: RADIUS_OUT_FINAL,
          background: TG_OUT_BG,
          boxShadow: BUBBLE_SHADOW,
          overflow: 'hidden',
          transform: `scale(${scale})`,
          transformOrigin: 'right center',
          opacity: bubbleOpacity,
          willChange: 'transform, opacity',
        }}
      >
        <PlayButton x={PLAY_X} y={PLAY_Y} opacity={bubbleOpacity} />
        <Waveform
          x={WAVE_LOCAL_X}
          y={WAVE_LOCAL_Y}
          playProgress={playProgress}
          opacity={bubbleOpacity}
        />
        <div
          style={{
            position: 'absolute',
            left: PLAY_X,
            bottom: 12,
            color: TG_META,
            fontSize: 18,
            fontWeight: 500,
            letterSpacing: '-0.005em',
            opacity: bubbleOpacity,
            pointerEvents: 'none',
          }}
        >
          0:08
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: META_PAD_BOTTOM,
            right: META_PAD_RIGHT,
            color: TG_META,
            fontSize: META_FONT,
            fontWeight: 400,
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            opacity: bubbleOpacity,
            pointerEvents: 'none',
          }}
        >
          <span>07:14</span>
          <DoubleTick size={13} color={TG_TICK} />
        </div>
      </div>

      {/* OUTSIDE-bubble transcription — single-line clamped faded text.
          Anchored to the SAME right edge as the bubble, but allowed to
          extend leftward so the full sentence has horizontal room. */}
      {playProgress > 0 && (
        <div
          style={{
            position: 'absolute',
            left: RIGHT_EDGE,
            top: transcriptTop,
            width: USER_BUBBLE_W,
            marginLeft: -USER_BUBBLE_W,
            color: 'hsl(var(--muted-foreground))',
            fontSize: 30,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            lineHeight: 1.4,
            opacity: bubbleOpacity,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            textAlign: 'right',
            pointerEvents: 'none',
          }}
        >
          {renderTranscription()}
        </div>
      )}

      <UserAvatar x={avatarX} y={avatarY} opacity={avatarOpacity} />
    </>
  );
}

// Telegram bot reply — anchored to TG_BOT_CY so it sits below the
// taller audio bubble (200 vs 144) without overlap.
function TelegramBotReply({ localTime, T }) {
  if (localTime < T.botStart - 0.05) return null;

  const tIn = clamp((localTime - T.botStart) / (T.botDone - T.botStart), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const scale = 0.78 + 0.22 * eIn;
  const opacity = clamp(tIn * 1.6, 0, 1);

  const TEXT_OFFSET = 0.20;
  const tText = clamp((localTime - (T.botStart + TEXT_OFFSET)) /
                      (T.botDone - T.botStart - TEXT_OFFSET), 0, 1);
  const textOpacity = Easing.easeOutQuad(tText);

  const botAvatarX = BOT_FINAL_CX - BOT_BUBBLE_W / 2 - AVATAR_GAP - AVATAR_SIZE / 2;
  const botAvatarY = TG_BOT_CY + BOT_BUBBLE_H / 2 - AVATAR_SIZE / 2;

  return (
    <>
      <BotAvatar x={botAvatarX} y={botAvatarY} opacity={opacity} />
      <div
        style={{
          position: 'absolute',
          left: BOT_FINAL_CX,
          top: TG_BOT_CY,
          width: BOT_BUBBLE_W,
          height: BOT_BUBBLE_H,
          marginLeft: -BOT_BUBBLE_W / 2,
          marginTop: -BOT_BUBBLE_H / 2,
          borderRadius: RADIUS_IN_FINAL,
          background: REPLY_BG,
          boxShadow: BUBBLE_SHADOW,
          overflow: 'hidden',
          transform: `scale(${scale})`,
          transformOrigin: 'left center',
          opacity,
          willChange: 'transform, opacity',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 28,
            right: 28,
            opacity: textOpacity,
            color: REPLY_TEXT,
            fontSize: BUBBLE_FONT,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            lineHeight: 1.25,
            whiteSpace: 'normal',
            pointerEvents: 'none',
          }}
        >
          {TG_BOT_TEXT}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            right: 22,
            opacity: textOpacity,
            color: 'hsl(var(--muted-foreground))',
            fontSize: META_FONT,
            fontWeight: 400,
            pointerEvents: 'none',
          }}
        >
          07:14
        </div>
      </div>
    </>
  );
}

export function Scene_TelegramAudioMorph() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const slideX = getSlideTransform(localTime, duration);

  // Beats
  //   0.10 → 0.55  user audio bubble fades+scales in (right side)
  //   0.70 → 2.50  playhead sweeps waveform; transcription words fade in synced
  //   2.50 → 2.85  bars collapse → small ▶ 0:08 chip; transcription stays
  //   3.05 → 3.65  bot reply springs in (text)
  //   3.65 → end   hold
  const T = {
    bubbleIn:   0.10,
    bubbleSet:  0.55,
    playStart:  0.70,
    playDone:   2.50,
    chipStart:  2.50,
    chipDone:   2.85,
    botStart:   3.05,
    botDone:    3.65,
  };

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        opacity: 1 - sceneOut,
        background: TG_BG_PATTERN,
        transform: `translateX(${slideX}px)`,
      }}
    >
      <ChannelHeader channel="telegram" />
      <TelegramAudioMessage localTime={localTime} T={T} />
      <TelegramBotReply     localTime={localTime} T={T} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scenes 5–7 — Instagram, Slack, Gmail chat scenes (per-channel reskin)
//
// Same chat geometry as scenes 3 & 4 — only the channel header (logo + name)
// at top-left and the outgoing bubble color change. Bot reply stays light
// grey + sparkle avatar = consistent "AI" identity. Each scene = ~4s,
// header fades in → user bubble springs in → bot reply springs in → hold.
// ════════════════════════════════════════════════════════════════════════════

// Sliding card transform — every chat scene slides in from the right at
// its sprite start and slides out to the left at its sprite end. The
// scene's outer div applies translateX(getSlideTransform(...)). Between
// sprites the outer stage bg shows briefly while the next scene slides in.
const SLIDE_DUR = 0.32;
function getSlideTransform(localTime, duration, slideInDur = SLIDE_DUR, slideOutDur = SLIDE_DUR) {
  if (localTime < slideInDur) {
    const t = clamp(localTime / slideInDur, 0, 1);
    return SCENE_W * (1 - Easing.easeOutCubic(t));
  }
  const slideOutStart = duration - slideOutDur;
  if (localTime >= slideOutStart) {
    const t = clamp((localTime - slideOutStart) / slideOutDur, 0, 1);
    return -SCENE_W * Easing.easeInCubic(t);
  }
  return 0;
}

// Channel design tokens. Looked up from each platform's marketing palette;
// the outgoing bg is the hero color the demo uses to identify the channel.
const CHANNEL_PALETTES = {
  whatsapp:  { name: 'WhatsApp',  outBg: USER_BG,    outText: USER_TEXT, outMeta: META_GREY,                  outTick: TICK_BLUE },
  telegram:  { name: 'Telegram',  outBg: TG_OUT_BG,  outText: TG_TEXT,   outMeta: TG_META,                    outTick: TG_TICK },
  instagram: { name: 'Instagram', outBg: '#5542FF',  outText: '#FFFFFF', outMeta: 'rgba(255,255,255,0.88)',   outTick: '#FFFFFF' },
  slack:     { name: 'Slack',     outBg: '#4A154B',  outText: '#FFFFFF', outMeta: 'rgba(255,255,255,0.78)',   outTick: '#FFFFFF' },
  gmail:     { name: 'Email',     outBg: '#EA4335',  outText: '#FFFFFF', outMeta: 'rgba(255,255,255,0.85)',   outTick: '#FFFFFF' },
};

// Portrait layout: HEADER pulled lower so it sits ~150px above the chat
// content (CONTENT_TOP_Y=800) instead of being stranded near the top edge.
// HEADER_X reduced to match the smaller portrait inset.
const HEADER_X         = 60;
const HEADER_Y         = 580;
const HEADER_TILE_SIZE = 64;
const HEADER_NAME_FONT = 44;

// Header bar — channel logo tile + name, top-left of every chat scene.
// Reuses LogoTile so each channel renders its proper brand mark.
function ChannelHeader({ channel, opacity = 1 }) {
  const palette = CHANNEL_PALETTES[channel];
  if (!palette || opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: HEADER_X,
        top: HEADER_Y,
        display: 'flex',
        alignItems: 'center',
        gap: 22,
        opacity,
        pointerEvents: 'none',
      }}
    >
      <LogoTile channel={channel} size={HEADER_TILE_SIZE} radius={0.22} padding={0.18} />
      <span
        style={{
          color: 'hsl(var(--foreground))',
          fontSize: HEADER_NAME_FONT,
          fontWeight: 700,
          letterSpacing: '-0.04em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
        }}
      >
        {palette.name}
      </span>
    </div>
  );
}

// Generic outgoing bubble parameterized by channel palette + text content.
// Springs in like the WhatsApp reply: scale + fade entry, text fades in
// slightly delayed so the bubble lands first then content materializes.
function ChannelUserBubble({ channel, text, time = '07:12', localTime, T }) {
  if (localTime < T.bubbleIn - 0.05) return null;

  const palette = CHANNEL_PALETTES[channel];
  const cx = USER_FINAL_CX;
  const cy = USER_FINAL_CY;

  const tIn = clamp((localTime - T.bubbleIn) / (T.bubbleSet - T.bubbleIn), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const scale = 0.82 + 0.18 * eIn;
  const opacity = clamp(tIn * 1.6, 0, 1);

  const TEXT_OFFSET = 0.20;
  const tText = clamp((localTime - (T.bubbleIn + TEXT_OFFSET)) /
                      (T.bubbleSet - T.bubbleIn - TEXT_OFFSET), 0, 1);
  const textOpacity = Easing.easeOutQuad(tText);

  const avatarX = cx + USER_BUBBLE_W / 2 + AVATAR_GAP + AVATAR_SIZE / 2;
  const avatarY = cy + USER_BUBBLE_H / 2 - AVATAR_SIZE / 2;

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: cx,
          top: cy,
          width: USER_BUBBLE_W,
          height: USER_BUBBLE_H,
          marginLeft: -USER_BUBBLE_W / 2,
          marginTop: -USER_BUBBLE_H / 2,
          borderRadius: RADIUS_OUT_FINAL,
          background: palette.outBg,
          boxShadow: BUBBLE_SHADOW,
          overflow: 'hidden',
          transform: `scale(${scale})`,
          transformOrigin: 'right center',
          opacity,
          willChange: 'transform, opacity',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: BUBBLE_PAD_TOP,
            left: BUBBLE_PAD_X,
            right: BUBBLE_PAD_X,
            opacity: textOpacity,
            color: palette.outText,
            fontSize: BUBBLE_FONT,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            lineHeight: 1.25,
            whiteSpace: 'normal',
            pointerEvents: 'none',
          }}
        >
          {text}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: META_PAD_BOTTOM,
            right: META_PAD_RIGHT,
            opacity: textOpacity,
            color: palette.outMeta,
            fontSize: META_FONT,
            fontWeight: 400,
            lineHeight: 1,
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            pointerEvents: 'none',
          }}
        >
          <span>{time}</span>
          <DoubleTick size={13} color={palette.outTick} />
        </div>
      </div>
      <UserAvatar x={avatarX} y={avatarY} opacity={opacity} />
    </>
  );
}

// Generic incoming bubble — same visual treatment across all channels
// (light grey + sparkle bot avatar). Anchors the AI identity through
// every channel reskin.
function ChannelBotReply({ text, time = '07:12', localTime, T }) {
  if (localTime < T.botStart - 0.05) return null;

  const tIn = clamp((localTime - T.botStart) / (T.botDone - T.botStart), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const scale = 0.78 + 0.22 * eIn;
  const opacity = clamp(tIn * 1.6, 0, 1);

  const TEXT_OFFSET = 0.20;
  const tText = clamp((localTime - (T.botStart + TEXT_OFFSET)) /
                      (T.botDone - T.botStart - TEXT_OFFSET), 0, 1);
  const textOpacity = Easing.easeOutQuad(tText);

  const botAvatarX = BOT_FINAL_CX - BOT_BUBBLE_W / 2 - AVATAR_GAP - AVATAR_SIZE / 2;
  const botAvatarY = BOT_FINAL_CY + BOT_BUBBLE_H / 2 - AVATAR_SIZE / 2;

  return (
    <>
      <BotAvatar x={botAvatarX} y={botAvatarY} opacity={opacity} />
      <div
        style={{
          position: 'absolute',
          left: BOT_FINAL_CX,
          top: BOT_FINAL_CY,
          width: BOT_BUBBLE_W,
          height: BOT_BUBBLE_H,
          marginLeft: -BOT_BUBBLE_W / 2,
          marginTop: -BOT_BUBBLE_H / 2,
          borderRadius: RADIUS_IN_FINAL,
          background: REPLY_BG,
          boxShadow: BUBBLE_SHADOW,
          overflow: 'hidden',
          transform: `scale(${scale})`,
          transformOrigin: 'left center',
          opacity,
          willChange: 'transform, opacity',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 22,
            left: 28,
            right: 28,
            opacity: textOpacity,
            color: REPLY_TEXT,
            fontSize: BUBBLE_FONT,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            lineHeight: 1.25,
            whiteSpace: 'normal',
            pointerEvents: 'none',
          }}
        >
          {text}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: 12,
            right: 22,
            opacity: textOpacity,
            color: 'hsl(var(--muted-foreground))',
            fontSize: META_FONT,
            fontWeight: 400,
            pointerEvents: 'none',
          }}
        >
          {time}
        </div>
      </div>
    </>
  );
}

// Shared shell for the per-channel chat scenes (Instagram / Slack / Gmail).
// Each one drops in a channel + content pair and the timing T; everything
// else (bg, header, bubbles, avatars) is identical.
// Slide-aware bubble chat scene — used by Instagram (and any other
// channel that shows the bubble UI). Slack & Email get their own native
// layouts (flat sender-row and email card respectively).
function ChannelChatScene({ channel, userText, userTime, botText, botTime, T, localTime, sceneOut, bg = CHAT_BG, slideX = 0 }) {
  const headerOpacity = clamp((localTime - T.headerIn) / (T.headerSet - T.headerIn), 0, 1);
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        opacity: 1 - sceneOut,
        background: bg,
        transform: `translateX(${slideX}px)`,
      }}
    >
      <ChannelHeader channel={channel} opacity={headerOpacity} />
      <ChannelUserBubble channel={channel} text={userText} time={userTime} localTime={localTime} T={T} />
      <ChannelBotReply text={botText} time={botTime} localTime={localTime} T={T} />
    </div>
  );
}

// Beats reused across the bubble chat scenes — header in, user bubble in,
// bot reply in, hold to scene end.
const CHANNEL_T_DEFAULT = {
  headerIn:  0.05,
  headerSet: 0.40,
  bubbleIn:  0.45,
  bubbleSet: 1.00,
  botStart:  1.55,
  botDone:   2.20,
};

export function Scene_InstagramChat() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const slideX = getSlideTransform(localTime, duration);
  return (
    <ChannelChatScene
      channel="instagram"
      userText="Hey, do you have any discounts running right now?"
      userTime="07:18"
      botText="Yes! We're offering 20% off everything for our New Year's Sale 🎉"
      botTime="07:18"
      T={CHANNEL_T_DEFAULT}
      localTime={localTime}
      sceneOut={sceneOut}
      slideX={slideX}
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Slack — NATIVE layout. No bubbles. Avatar (square, rounded corners),
// sender name + APP pill (for the bot) + timestamp on a row, message text
// on the line below. Matches Slack's actual desktop UI.
// ════════════════════════════════════════════════════════════════════════════

// Slack scene now sits on the shared dark stage instead of pure white.
// Theme tokens so a future light-mode flip just works.
const SLACK_BG          = 'hsl(var(--background))';
const SLACK_TEXT        = 'hsl(var(--foreground))';
const SLACK_META        = 'hsl(var(--muted-foreground))';
const SLACK_PILL_BG     = 'hsl(var(--muted))';
const SLACK_AVATAR_SIZE = 64;
const SLACK_CONTENT_W   = 960;       // portrait: was 1200 (wider than canvas → indicator bar clipped)
const SLACK_CONTENT_X   = (SCENE_W - SLACK_CONTENT_W) / 2;   // centered: 60 in portrait
const SLACK_CONTENT_Y   = CONTENT_TOP_Y;     // align with all other channels
// Portrait: bumped from landscape baselines (32 / 22 / 32 / 16) for
// readable size on a phone-frame.
const SLACK_NAME_FONT   = 42;
const SLACK_TIME_FONT   = 28;
const SLACK_TEXT_FONT   = 42;
const SLACK_PILL_FONT   = 22;

// Slack-style bot avatar: rounded square with the YourGPT brand —
// matches the YourGPT identity used elsewhere in the demo (BotAvatar).
function SlackBotAvatar({ size = SLACK_AVATAR_SIZE }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: 12,
        background: TILE_BG.yourgpt,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.06)',
        overflow: 'hidden',
      }}
    >
      <img
        src={yourgptChatbotLogo}
        alt=""
        style={{
          width: size * 0.62,
          height: size * 0.62,
          filter: 'brightness(0) invert(1)',
          display: 'block',
        }}
      />
    </div>
  );
}

function SlackMessage({ x, y, avatar, name, time, text, isApp = false, opacity = 1, textOpacity = 1 }) {
  if (opacity <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        opacity,
        display: 'flex',
        gap: 18,
        alignItems: 'flex-start',
        pointerEvents: 'none',
      }}
    >
      {avatar}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
          <span
            style={{
              fontSize: SLACK_NAME_FONT,
              fontWeight: 800,
              color: SLACK_TEXT,
              letterSpacing: '-0.005em',
              lineHeight: 1,
            }}
          >
            {name}
          </span>
          {isApp && (
            <span
              style={{
                fontSize: SLACK_PILL_FONT,
                fontWeight: 700,
                background: SLACK_PILL_BG,
                color: SLACK_META,
                padding: '3px 8px',
                borderRadius: 4,
                letterSpacing: '0.02em',
                lineHeight: 1,
              }}
            >
              APP
            </span>
          )}
          <span style={{ fontSize: SLACK_TIME_FONT, color: SLACK_META, fontWeight: 400, lineHeight: 1 }}>
            {time}
          </span>
        </div>
        <div
          style={{
            fontSize: SLACK_TEXT_FONT,
            color: SLACK_TEXT,
            lineHeight: 1.4,
            fontWeight: 400,
            letterSpacing: '-0.005em',
            opacity: textOpacity,
            maxWidth: 1100,
          }}
        >
          {text}
        </div>
      </div>
    </div>
  );
}

export function Scene_SlackChat() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const slideX = getSlideTransform(localTime, duration);

  const T = {
    headerIn:   0.05, headerSet:  0.40,
    userMsgIn:  0.45, userMsgSet: 0.95,
    botMsgIn:   1.50, botMsgSet:  2.05,
  };

  const headerOpacity     = clamp((localTime - T.headerIn) / (T.headerSet - T.headerIn), 0, 1);
  const userMsgOpacity    = clamp((localTime - T.userMsgIn) / (T.userMsgSet - T.userMsgIn), 0, 1);
  const userMsgTextOp     = clamp((localTime - (T.userMsgIn + 0.15)) / (T.userMsgSet - T.userMsgIn - 0.15), 0, 1);
  const botMsgOpacity     = clamp((localTime - T.botMsgIn) / (T.botMsgSet - T.botMsgIn), 0, 1);
  const botMsgTextOp      = clamp((localTime - (T.botMsgIn + 0.15)) / (T.botMsgSet - T.botMsgIn - 0.15), 0, 1);

  // User message height: name row (~36) + 2 lines of text at 32pt × 1.4 = 90 → ~130
  const userMsgY = SLACK_CONTENT_Y;
  const botMsgY  = userMsgY + 36 + 90 + 50;  // name row + text + gap

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        opacity: 1 - sceneOut,
        background: SLACK_BG,
        transform: `translateX(${slideX}px)`,
      }}
    >
      <ChannelHeader channel="slack" opacity={headerOpacity} />
      <SlackMessage
        x={SLACK_CONTENT_X}
        y={userMsgY}
        avatar={<LocalAvatar name="mason" size={SLACK_AVATAR_SIZE} shape="square" bg="#F0F0F0" />}
        name="Adrian"
        time="3:45 PM"
        text="Check if there are any pending issues that we need to resolve before the day ends."
        isApp={false}
        opacity={userMsgOpacity}
        textOpacity={userMsgTextOp}
      />
      <SlackMessage
        x={SLACK_CONTENT_X}
        y={botMsgY}
        avatar={<SlackBotAvatar />}
        name="YourGPT"
        time="3:45 PM"
        text="You currently have 0 pending issues."
        isApp={true}
        opacity={botMsgOpacity}
        textOpacity={botMsgTextOp}
      />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Email — custom card built in the omnichannel-intro-v2 style. Stacked
// inbound + AI reply sections inside a bordered card; sender chip + subject
// + body, plus icon-buttons (Send / Edit) on the AI reply. Centered in
// stage so it reads as a contained "card" the chat is happening in.
// ════════════════════════════════════════════════════════════════════════════

// Email scene shares the dark stage; the email card itself uses --card
// so it elevates above the bg the same way other cards do.
const EMAIL_BG          = 'hsl(var(--background))';
const EMAIL_CARD_BG     = 'hsl(var(--card))';
const EMAIL_CARD_BORDER = 'hsl(var(--border))';
const EMAIL_TEXT        = 'hsl(var(--foreground))';
const EMAIL_META        = 'hsl(var(--muted-foreground))';
const EMAIL_BODY        = 'hsl(var(--foreground) / 0.78)';
const EMAIL_AI_TINT     = 'rgba(11, 20, 26, 0.035)';     // neutral primary tint, NOT red
const EMAIL_DIVIDER     = 'rgba(11, 20, 26, 0.08)';
const EMAIL_SENT_GREEN  = '#16A34A';                     // sent-confirmation check

const EMAIL_CARD_W = 1000;       // portrait: fits 1080-wide canvas with 40px gutter each side
const EMAIL_CARD_X = (SCENE_W - EMAIL_CARD_W) / 2;
const EMAIL_CARD_Y = CONTENT_TOP_Y;          // align with all other channels

const EMAIL_NAME_FONT    = 34;
const EMAIL_META_FONT    = 20;
const EMAIL_SUBJECT_FONT = 40;
const EMAIL_BODY_FONT    = 32;

// Reply arrow — small icon next to the AI eyebrow row.
function EmailReplyArrow({ size = 22, color = EMAIL_META }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M9 5L4 10L9 15M4 10H14C17.3137 10 20 12.6863 20 16V19" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Sent-confirmation check (the AI reply has already been sent — not a draft).
function EmailSentCheck({ size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke={EMAIL_SENT_GREEN} strokeWidth="1.6" />
      <path d="M8 12L11 15L16 9" stroke={EMAIL_SENT_GREEN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Stacked round avatar — ai variant uses the YourGPT brand, inbound uses initials.
function EmailSenderAvatar({ variant, initials, color = 'hsl(340 60% 60%)', size = 56 }) {
  if (variant === 'ai') {
    return (
      <div
        style={{
          width: size, height: size, borderRadius: '50%',
          background: TILE_BG.yourgpt,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          overflow: 'hidden',
        }}
      >
        <img
          src={yourgptChatbotLogo}
          alt=""
          style={{
            width: size * 0.62,
            height: size * 0.62,
            filter: 'brightness(0) invert(1)',
            display: 'block',
          }}
        />
      </div>
    );
  }
  return (
    <div
      style={{
        width: size, height: size, borderRadius: '50%',
        background: color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#FFFFFF',
        fontSize: size * 0.36,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        flexShrink: 0,
      }}
    >
      {initials}
    </div>
  );
}

function EmailSection({ variant = 'inbound', from, address, time, subject, body, replyDelay, opacity = 1 }) {
  if (opacity <= 0) return null;
  const isAi = variant === 'ai';

  if (isAi) {
    // AI variant: reply-arrow + small bot avatar + "YourGPT AI replied · 0.6s"
    // + sent-check on the right. NO subject, NO action buttons — the reply
    // is already sent (per image #19), not a draft.
    return (
      <div
        style={{
          padding: '20px 28px 24px',
          background: EMAIL_AI_TINT,
          opacity,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <EmailReplyArrow />
          <EmailSenderAvatar variant="ai" size={32} />
          <span style={{ fontSize: EMAIL_NAME_FONT, fontWeight: 700, color: EMAIL_TEXT, letterSpacing: '-0.005em', lineHeight: 1 }}>
            {from}
          </span>
          <span style={{ fontSize: EMAIL_META_FONT, color: EMAIL_META, lineHeight: 1 }}>
            replied · {replyDelay || '0.6s'}
          </span>
          <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center' }}>
            <EmailSentCheck size={24} />
          </span>
        </div>
        <div
          style={{
            fontSize: EMAIL_BODY_FONT,
            lineHeight: 1.45,
            color: EMAIL_BODY,
            letterSpacing: '-0.005em',
            paddingLeft: 4,
          }}
        >
          {body}
        </div>
      </div>
    );
  }

  // Inbound variant: avatar + name (with email below) + subject + body.
  return (
    <div
      style={{
        padding: '24px 28px 22px',
        opacity,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
        <EmailSenderAvatar
          variant="inbound"
          initials={(from || '').split(' ').map(s => s[0]).slice(0, 2).join('')}
          size={48}
        />
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: EMAIL_NAME_FONT, fontWeight: 700, color: EMAIL_TEXT, letterSpacing: '-0.005em', lineHeight: 1.15 }}>
            {from}
          </span>
          {address && (
            <span style={{ fontSize: EMAIL_META_FONT, color: EMAIL_META, marginTop: 2, lineHeight: 1 }}>
              {address}
            </span>
          )}
        </div>
      </div>
      <div
        style={{
          fontSize: EMAIL_SUBJECT_FONT,
          fontWeight: 700,
          letterSpacing: '-0.01em',
          marginBottom: 8,
          color: EMAIL_TEXT,
          lineHeight: 1.2,
        }}
      >
        {subject}
      </div>
      <div
        style={{
          fontSize: EMAIL_BODY_FONT,
          lineHeight: 1.45,
          color: EMAIL_BODY,
          letterSpacing: '-0.005em',
        }}
      >
        {body}
      </div>
    </div>
  );
}

export function Scene_EmailChat() {
  const { localTime, duration } = useSprite();
  const sceneOut = clamp((localTime - (duration - 0.45)) / 0.45, 0, 1);
  const slideX = getSlideTransform(localTime, duration);

  const T = {
    headerIn:   0.05, headerSet:   0.40,
    inboundIn:  0.45, inboundSet:  1.00,
    aiReplyIn:  1.65, aiReplySet:  2.30,
  };

  const headerOpacity  = clamp((localTime - T.headerIn) / (T.headerSet - T.headerIn), 0, 1);
  const inboundOpacity = clamp((localTime - T.inboundIn) / (T.inboundSet - T.inboundIn), 0, 1);
  const aiOpacity      = clamp((localTime - T.aiReplyIn) / (T.aiReplySet - T.aiReplyIn), 0, 1);
  const cardScale      = 0.96 + 0.04 * Easing.easeOutBack(inboundOpacity);

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        opacity: 1 - sceneOut,
        background: EMAIL_BG,
        transform: `translateX(${slideX}px)`,
      }}
    >
      <ChannelHeader channel="gmail" opacity={headerOpacity} />
      <div
        style={{
          position: 'absolute',
          left: EMAIL_CARD_X,
          top: EMAIL_CARD_Y,
          width: EMAIL_CARD_W,
          background: EMAIL_CARD_BG,
          border: `1px solid ${EMAIL_CARD_BORDER}`,
          borderRadius: 24,
          overflow: 'hidden',
          boxShadow: '0 32px 80px -32px rgba(11, 20, 26, 0.20), 0 4px 14px -6px rgba(11, 20, 26, 0.06)',
          opacity: inboundOpacity,
          transform: `scale(${cardScale})`,
          transformOrigin: 'top center',
          willChange: 'transform, opacity',
        }}
      >
        <EmailSection
          variant="inbound"
          from="Sarah Reyes"
          address="sarah@studio.app"
          time="9:42 AM"
          subject="Order #4821 — charged twice?"
          body="Hey — I think I got billed twice for the same order yesterday. Could you check and refund the duplicate charge?"
          opacity={1}
        />
        {aiOpacity > 0 && (
          <>
            <div style={{ borderTop: `1px solid ${EMAIL_DIVIDER}` }} />
            <EmailSection
              variant="ai"
              from="YourGPT AI"
              replyDelay="0.6s"
              body="Hi Sarah — I've refunded $39 to your card on file. The duplicate charge will drop off your statement in 3–5 business days."
              opacity={aiOpacity}
            />
          </>
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 8 — Omnichannel Carousel
//
// ONE persistent stage. Header (logo + name) lives top-center; on each
// channel switch the old header slides LEFT and fades, the new one springs
// in from the RIGHT. Chat content area below crossfades to the new
// channel's content. Background lerps between per-channel colors. No
// separate scenes, no whole-page slide — just content swapping in place.
// ════════════════════════════════════════════════════════════════════════════

// Headers use the same scaleY squish handoff as the intro — quick + stiff.
// Each channel's name expands from a horizontal line on entry, collapses
// back to a line on exit; the next one expands from the same line. No
// horizontal slide.
const CAROUSEL_SQUISH_DUR = 0.10;   // header expand or collapse window
const CAROUSEL_FADE       = 0.30;   // chat content crossfade window

// Carousel runs AFTER the WhatsApp morph scene — WhatsApp keeps its own
// dedicated intro animation. Telegram still uses its brand chat-wallpaper
// (the audio-bubble look needs that colored backdrop). After Telegram the
// bg switches to the theme background — Instagram, Slack, Email all sit
// on neutral so their content drives the visual identity, not the bg.
// Hex literal — used by lerpHex so it has to be a real color, not a
// CSS variable. Matches the global `--background` (#0E100F) defined in
// src/main.css under `.theme[data-theme="dark"]`.
const THEME_BG_HEX = '#0B0B0D';
const CAROUSEL = (() => {
  const items = [
    { id: 'telegram',  name: 'Telegram',  bg: TG_BG_PATTERN, dur: 5.0 },
    { id: 'instagram', name: 'Instagram', bg: THEME_BG_HEX,  dur: 3.5 },
    { id: 'slack',     name: 'Slack',     bg: THEME_BG_HEX,  dur: 3.5 },
    { id: 'gmail',     name: 'Email',     bg: THEME_BG_HEX,  dur: 4.0 },
  ];
  let cursor = 0;
  return items.map(ch => {
    const start = cursor;
    cursor += ch.dur;
    return { ...ch, start, end: start + ch.dur };
  });
})();

const CAROUSEL_TOTAL_DUR = CAROUSEL[CAROUSEL.length - 1].end; // 16.0

// Centered header for one channel. Squishes scaleY from a horizontal line
// → 1 on entry (easeOutQuad), holds at scaleY 1, then collapses back
// (easeInQuad) on exit. Same handoff language as Scene 1's "Introducing
// → YourGPT" — quick, stiff, no fade. The next channel's expand picks up
// from the same scaleY=0 line, so the swap reads as a flip.
function CarouselChannelHeader({ channel, localTime }) {
  const tLocal = localTime - channel.start;
  if (tLocal < 0 || tLocal > channel.dur) return null;

  let scaleY = 1;
  if (tLocal < CAROUSEL_SQUISH_DUR) {
    // Expand from line → full
    const t = clamp(tLocal / CAROUSEL_SQUISH_DUR, 0, 1);
    scaleY = Easing.easeOutQuad(t);
  } else if (tLocal > channel.dur - CAROUSEL_SQUISH_DUR) {
    // Collapse to line
    const t = clamp((tLocal - (channel.dur - CAROUSEL_SQUISH_DUR)) / CAROUSEL_SQUISH_DUR, 0, 1);
    scaleY = 1 - Easing.easeInQuad(t);
  }
  if (scaleY <= 0.001) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: SCENE_W / 2,
        top: 460,
        transform: `translate(-50%, -50%) scaleY(${scaleY})`,
        transformOrigin: 'center center',
        display: 'flex',
        alignItems: 'center',
        gap: 24,
        pointerEvents: 'none',
        willChange: 'transform',
      }}
    >
      {channel.id === 'instagram' ? (
        // Instagram asset already has its own gradient bg + camera icon —
        // render it directly without LogoTile's colored square wrapper.
        <img
          src={instagramLogoUrl}
          alt=""
          style={{ width: 112, height: 112, borderRadius: 24, display: 'block' }}
        />
      ) : (
        <LogoTile channel={channel.id} size={112} radius={0.22} padding={0.18} />
      )}
      <span
        style={{
          fontSize: 88,
          fontWeight: 700,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.04em',
          whiteSpace: 'nowrap',
          lineHeight: 1,
        }}
      >
        {channel.name}
      </span>
    </div>
  );
}

// Bg color at a given localTime — lerps over a small window centered on
// each channel boundary so the bg shift is in sync with the header squish.
function getCarouselBg(localTime) {
  const BG_LERP = CAROUSEL_SQUISH_DUR * 2;        // 0.20s window centered on boundary
  for (let i = 0; i < CAROUSEL.length; i++) {
    const ch = CAROUSEL[i];
    const next = CAROUSEL[i + 1];
    if (next && localTime >= ch.end - BG_LERP / 2 && localTime <= ch.end + BG_LERP / 2) {
      const t = clamp((localTime - (ch.end - BG_LERP / 2)) / BG_LERP, 0, 1);
      return lerpHex(ch.bg, next.bg, Easing.easeInOutCubic(t));
    }
    if (localTime < ch.end) return ch.bg;
  }
  return CAROUSEL[CAROUSEL.length - 1].bg;
}

// Chat content opacity for one channel — fades in 0.3s before its window
// starts and fades out 0.3s before its window ends, so adjacent channels
// crossfade smoothly.
// Per-message gravity drop variation. Each rendered message group
// (user bubble+avatar, bot reply+avatar, transcription, email card)
// gets its own index so the launch direction, height, and rotation
// differ — the group falls like real cards rather than a uniform sweep.
function MESSAGE_DROP_PARAMS(index) {
  const variants = [
    { vx0: -28, vy0: -100, rotV:  20, g: 2700 },
    { vx0:  35, vy0:  -85, rotV: -24, g: 2900 },
    { vx0: -16, vy0: -115, rotV:  15, g: 2800 },
    { vx0:  22, vy0:  -75, rotV: -18, g: 3000 },
  ];
  return variants[index % variants.length];
}

// DropContainer — wraps one "message group" so it can fall independently
// under gravity once the channel ends. Pre-drop it has no transform, so
// the underlying message components still position themselves at their
// usual scene coordinates.
function DropContainer({ children, t, dropAt, index = 0 }) {
  const params = MESSAGE_DROP_PARAMS(index);
  const drop = gravityDrop({ t, dropAt, ...params });
  if (drop.gy > 2100) return null;   // portrait canvas is 1920 tall — cull below stage
  const opacity = 1 - 0.55 * drop.fallen;
  const blur = drop.fallen > 0.2 ? drop.fallen * 4 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translate(${drop.gx}px, ${drop.gy}px) rotate(${drop.gRot}deg)`,
        transformOrigin: 'center center',
        opacity,
        filter: blur ? `blur(${blur}px)` : undefined,
        pointerEvents: 'none',
        willChange: 'transform, opacity, filter',
      }}
    >
      {children}
    </div>
  );
}

// Per-channel chat content. tLocal is relative to channel.start so each
// channel can use familiar internal timing T objects (bubbleIn etc.).
// Wrap-level opacity handles the pre-channel fade-in; each message group
// is wrapped in its own DropContainer for the exit gravity drop.
function CarouselChatContent({ channel, localTime }) {
  const tLocal = localTime - channel.start;

  // Pre-channel fade-in window
  if (tLocal < -CAROUSEL_FADE) return null;
  const fadeInOpacity = tLocal < 0
    ? clamp((tLocal + CAROUSEL_FADE) / CAROUSEL_FADE, 0, 1)
    : 1;

  const dropAt = channel.dur - CAROUSEL_SQUISH_DUR;
  // Each rendered message group references this dropAt + its own index.
  const D = (index) => ({ t: tLocal, dropAt, index });

  const wrap = {
    position: 'absolute',
    inset: 0,
    opacity: fadeInOpacity,
    pointerEvents: 'none',
    willChange: 'opacity',
  };

  switch (channel.id) {
    case 'whatsapp': {
      const T = { bubbleIn: 0.20, bubbleSet: 0.80, botStart: 1.50, botDone: 2.10 };
      return (
        <div style={wrap}>
          <DropContainer {...D(0)}>
            <ChannelUserBubble
              channel="whatsapp"
              text="Hey, I needed some help regarding my subscription plan"
              time="07:12"
              localTime={tLocal}
              T={T}
            />
          </DropContainer>
          <DropContainer {...D(1)}>
            <ChannelBotReply
              text="Hello, I would be happy to help you. What would you like to know?"
              time="07:12"
              localTime={tLocal}
              T={T}
            />
          </DropContainer>
        </div>
      );
    }

    case 'telegram': {
      const T = {
        bubbleIn: 0.10, bubbleSet: 0.55,
        playStart: 0.70, playDone: 2.50,
        botStart: 3.05, botDone: 3.65,
      };
      return (
        <div style={wrap}>
          <DropContainer {...D(0)}>
            <TelegramAudioMessage localTime={tLocal} T={T} />
          </DropContainer>
          <DropContainer {...D(1)}>
            <TelegramBotReply localTime={tLocal} T={T} />
          </DropContainer>
        </div>
      );
    }

    case 'instagram': {
      const T = { bubbleIn: 0.20, bubbleSet: 0.80, botStart: 1.20, botDone: 1.80 };
      return (
        <div style={wrap}>
          <DropContainer {...D(0)}>
            <ChannelUserBubble
              channel="instagram"
              text="Hey, do you have any discounts running right now?"
              time="07:18"
              localTime={tLocal}
              T={T}
            />
          </DropContainer>
          <DropContainer {...D(1)}>
            <ChannelBotReply
              text="Yes! We're offering 20% off everything for our New Year's Sale 🎉"
              time="07:18"
              localTime={tLocal}
              T={T}
            />
          </DropContainer>
        </div>
      );
    }

    case 'slack': {
      const userMsgOpacity = clamp((tLocal - 0.20) / 0.50, 0, 1);
      const userMsgTextOp  = clamp((tLocal - 0.35) / 0.50, 0, 1);
      const botMsgOpacity  = clamp((tLocal - 1.20) / 0.50, 0, 1);
      const botMsgTextOp   = clamp((tLocal - 1.35) / 0.50, 0, 1);
      const userMsgY = SLACK_CONTENT_Y;
      const botMsgY  = userMsgY + 36 + 90 + 50;
      return (
        <div style={wrap}>
          <DropContainer {...D(0)}>
            <SlackMessage
              x={SLACK_CONTENT_X}
              y={userMsgY}
              avatar={<LocalAvatar name="mason" size={SLACK_AVATAR_SIZE} shape="square" bg="#F0F0F0" />}
              name="Adrian"
              time="3:45 PM"
              text="Check if there are any pending issues that we need to resolve before the day ends."
              opacity={userMsgOpacity}
              textOpacity={userMsgTextOp}
            />
          </DropContainer>
          <DropContainer {...D(1)}>
            <SlackMessage
              x={SLACK_CONTENT_X}
              y={botMsgY}
              avatar={<SlackBotAvatar />}
              name="YourGPT"
              time="3:45 PM"
              text="You currently have 0 pending issues."
              isApp={true}
              opacity={botMsgOpacity}
              textOpacity={botMsgTextOp}
            />
          </DropContainer>
        </div>
      );
    }

    case 'gmail': {
      const inboundOpacity = clamp((tLocal - 0.20) / 0.50, 0, 1);
      const aiOpacity      = clamp((tLocal - 1.50) / 0.60, 0, 1);
      const cardScale      = 0.96 + 0.04 * Easing.easeOutBack(inboundOpacity);
      return (
        <div style={wrap}>
          <DropContainer {...D(0)}>
            <div
              style={{
                position: 'absolute',
                left: EMAIL_CARD_X,
                top: EMAIL_CARD_Y,
                width: EMAIL_CARD_W,
                background: EMAIL_CARD_BG,
                border: `1px solid ${EMAIL_CARD_BORDER}`,
                borderRadius: 24,
                overflow: 'hidden',
                boxShadow: '0 32px 80px -32px rgba(11, 20, 26, 0.20), 0 4px 14px -6px rgba(11, 20, 26, 0.06)',
                opacity: inboundOpacity,
                transform: `scale(${cardScale})`,
                transformOrigin: 'top center',
              }}
            >
              <EmailSection
                variant="inbound"
                from="Sarah Reyes"
                address="sarah@studio.app"
                time="9:42 AM"
                subject="Order #4821 — charged twice?"
                body="Hey — I think I got billed twice for the same order yesterday. Could you check and refund the duplicate charge?"
                opacity={1}
              />
              {aiOpacity > 0 && (
                <>
                  <div style={{ borderTop: `1px solid ${EMAIL_DIVIDER}` }} />
                  <EmailSection
                    variant="ai"
                    from="YourGPT AI"
                    replyDelay="0.6s"
                    body="Hi Sarah — I've refunded $39 to your card on file. The duplicate charge will drop off your statement in 3–5 business days."
                    opacity={aiOpacity}
                  />
                </>
              )}
            </div>
          </DropContainer>
        </div>
      );
    }

    default:
      return null;
  }
}

// ────────────────────────────────────────────────────────────────────────
// Outro finale — after Email's content drops, more channel logos punch
// through the center of the stage with a bouncy zoom-pop (no flip).
// Each logo overlaps the next so the cycle reads as a continuous flow
// of "and many more channels supported".
// ────────────────────────────────────────────────────────────────────────
// Outro order: after Email drops, "+ many more" headline punches in
// FIRST as the hook, then logos punch through as supporting examples.
// YourGPT lands LAST in the cycle as the impactful brand reveal.
const OUTRO_LOGOS          = ['line', 'messenger', 'website', 'chrome', 'discord', 'phone', 'yourgpt'];
const OUTRO_FINALE_INDEX   = OUTRO_LOGOS.length - 1;
const OUTRO_START_DELAY    = 0.55;        // wait for Email drop to clear

// Headline phase — "+ many more" springs in, holds, then fades out
// just as the logo cycle starts.
const OUTRO_HEADLINE_IN    = 0.30;
const OUTRO_HEADLINE_HOLD  = 0.55;
const OUTRO_HEADLINE_OUT   = 0.22;
const OUTRO_HEADLINE_DUR   = OUTRO_HEADLINE_IN + OUTRO_HEADLINE_HOLD + OUTRO_HEADLINE_OUT;

// Logo cycle phase
const OUTRO_LOGO_WINDOW    = 0.55;
const OUTRO_LOGO_STAGGER   = 0.26;
// Finale (YourGPT) holds longer than a cycle logo. Used to fade out at
// the end; we now keep the chatbot mark on screen and slide the
// "YourGPT" wordmark in beside it to land on a finished brand lockup,
// so the window is extended to cover punch + hold + slide + lockup hold.
const OUTRO_FINALE_WINDOW  = 2.20;
const OUTRO_CYCLE_DUR      = OUTRO_FINALE_INDEX * OUTRO_LOGO_STAGGER + OUTRO_FINALE_WINDOW;

// No tail hold any more — the finale window itself now extends through the
// brand lockup, so total OUTRO_DUR is unchanged from before (the +0.40 we
// added to the finale window replaces the +0.40 tail hold we removed).
const OUTRO_TAIL_HOLD      = 0;
const OUTRO_DUR            = OUTRO_START_DELAY + OUTRO_HEADLINE_DUR + OUTRO_CYCLE_DUR + OUTRO_TAIL_HOLD;

// Earth icon — inlined from nudge-icons (solid-rounded/earth.svg). Used
// on the Website tile in the outro so it's distinct from the YourGPT
// chatbot symbol (which is reserved for the finale).
function EarthIcon({ size = 24, color = '#FFFFFF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M14.3818 1.51678C14.4521 1.63467 14.5099 1.74947 14.5557 1.85917C14.8718 2.46147 14.9856 3.15817 14.8086 3.81017C14.6221 4.49683 14.1297 5.0644 13.3781 5.3622C13.0448 5.49424 12.9322 5.62091 12.8832 5.69502C12.8226 5.78642 12.7878 5.90074 12.7424 6.15016L12.73 6.2196C12.6913 6.44 12.6319 6.77865 12.472 7.10125C12.2755 7.49775 11.9537 7.83611 11.4529 8.10071C10.0792 8.82644 8.22486 8.52451 6.55932 6.76466C5.75334 5.91303 5.45165 5.67293 4.91074 5.61584C4.90064 5.61478 4.89056 5.61351 4.88051 5.61203C4.54258 5.56242 3.86155 5.60554 3.09474 5.9786C1.93058 7.69668 1.25 9.77016 1.25 12.0018C1.25 17.8514 5.92204 22.6097 11.7381 22.7487C11.6633 22.6932 11.5963 22.6411 11.5377 22.5935C10.925 22.1344 10.5804 21.5615 10.5448 20.8985C10.5115 20.2801 10.7568 19.7102 11.0246 19.2497C11.4151 18.5782 11.5337 18.3611 11.5951 18.1148C11.6603 17.8533 11.6657 17.5393 11.6657 16.6464C11.6657 16.1541 11.7376 15.6579 11.958 15.2144C12.1872 14.7532 12.554 14.3963 13.0535 14.1654C13.988 13.7336 15.3453 13.7635 17.1462 14.1237C17.353 14.165 17.5705 14.1338 17.8568 14.016C18.0947 13.9182 18.322 13.788 18.6019 13.6276C18.6893 13.5776 18.7818 13.5246 18.8813 13.4688C19.6649 13.0291 20.736 12.5063 22.105 12.9874C22.1378 12.9989 22.1696 13.0127 22.2005 13.0286C22.3303 13.0956 22.4902 13.1945 22.6692 13.3256C22.7226 12.8916 22.75 12.4498 22.75 12.0018C22.75 6.88278 19.1726 2.60078 14.3818 1.51678Z" fill={color}/>
      <path d="M11.9514 1.25195C12.7214 1.68974 13.0828 2.21084 13.1777 2.45218C13.1889 2.48079 13.2019 2.50867 13.2166 2.53569C13.3952 2.8647 13.4249 3.18164 13.361 3.41707C13.3026 3.63208 13.1528 3.83802 12.8255 3.96768C12.2788 4.1843 11.889 4.47952 11.6325 4.86687C11.3875 5.23693 11.3136 5.62366 11.2667 5.8812L11.2595 5.92038C11.2111 6.18666 11.1878 6.3145 11.128 6.43516C11.0841 6.52383 11.0011 6.64293 10.7522 6.77442C10.1266 7.10492 8.98212 7.14244 7.64877 5.73359C6.87847 4.91967 6.23139 4.25203 5.083 4.12573C4.9707 4.10991 4.84747 4.0998 4.71497 4.09666C6.61874 2.34146 9.16001 1.26433 11.9514 1.25195Z" fill={color}/>
      <path d="M22.3244 15.0062C22.0022 14.6825 21.7167 14.4772 21.5554 14.3849C20.8662 14.1624 20.3206 14.3812 19.6153 14.7769C19.5475 14.815 19.4757 14.8562 19.401 14.8991C19.1067 15.0682 18.7651 15.2644 18.4274 15.4033C17.978 15.5881 17.4475 15.7136 16.852 15.5945C15.0814 15.2404 14.1471 15.3125 13.6827 15.5271C13.4828 15.6194 13.3734 15.7368 13.3013 15.882C13.2203 16.0448 13.1657 16.2871 13.1657 16.6464L13.1657 16.7466C13.1659 17.5014 13.1661 18.0142 13.0506 18.4776C12.9315 18.9552 12.6948 19.362 12.3656 19.9276L12.3213 20.0037C12.106 20.374 12.0328 20.6349 12.0426 20.818C12.0498 20.9512 12.1046 21.1466 12.4456 21.3994C12.4554 21.4066 12.465 21.4141 12.4744 21.4218C12.8016 21.6899 13.4892 22.1475 14.3176 22.5014C18.1625 21.6566 21.2356 18.7537 22.3244 15.0062Z" fill={color}/>
    </svg>
  );
}

// Website tile — cyan gradient + white earth icon. Represents the website
// chat-widget channel; visually distinct from the YourGPT finale tile.
function WebsiteTile({ size }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        background: 'linear-gradient(135deg, #06B6D4 0%, #0891B2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.10)',
        flexShrink: 0,
      }}
    >
      <EarthIcon size={size * 0.55} color="#FFFFFF" />
    </div>
  );
}

// Call icon — inlined from nudge-icons (solid-rounded/call.svg).
// Filled phone receiver, used on the Phone tile in the outro.
function CallIcon({ size = 24, color = '#FFFFFF' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d="M18.7113 21.7333C20.4365 21.9235 21.7504 20.4991 21.7504 18.9103V17.4402C21.7504 16.3427 20.8839 15.563 19.9766 15.398C19.4468 15.3016 18.8692 15.1405 18.3685 14.9809C17.3064 14.6423 16.0861 14.8688 15.2504 15.7045L12.9863 17.9677C10.0284 16.4015 7.59807 13.9716 6.03211 11.0135L8.35429 8.69325C9.14303 7.90451 9.40357 6.75267 9.09312 5.71221C8.92934 5.16344 8.75071 4.52185 8.63421 3.98605C8.43907 3.08892 7.63771 2.25037 6.56053 2.25037H5.09048C3.50169 2.25037 2.07729 3.56423 2.26749 5.28948C3.22053 13.9249 10.0759 20.7802 18.7113 21.7333Z"
        fill={color}
      />
    </svg>
  );
}

// Phone tile — YourGPT primary gradient bg + white nudge call icon.
// Sits as the second-to-last beat of the outro before the YourGPT brand
// finale.
function PhoneTile({ size }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        background: TILE_BG.yourgpt,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.10)',
        flexShrink: 0,
      }}
    >
      <CallIcon size={size * 0.55} color="#FFFFFF" />
    </div>
  );
}

function renderOutroTile(channelId, size) {
  // Some assets are self-contained logos (already include their own bg + colors).
  // Rendering them inside LogoTile's colored wrapper + white-out filter
  // strips all the design detail, so we render those directly.
  if (channelId === 'instagram' || channelId === 'line') {
    const url = channelId === 'instagram' ? instagramLogoUrl : lineLogoUrl;
    return (
      <img
        src={url}
        alt=""
        style={{ width: size, height: size, borderRadius: size * 0.22, display: 'block' }}
      />
    );
  }
  if (channelId === 'phone') return <PhoneTile size={size} />;
  if (channelId === 'website') return <WebsiteTile size={size} />;
  return <LogoTile channel={channelId} size={size} radius={0.22} padding={0.18} />;
}

function OutroLogo({ channelId, scale, opacity }) {
  if (opacity <= 0) return null;
  const SIZE = 240;
  return (
    <div
      style={{
        position: 'absolute',
        left: SCENE_W / 2,
        top: CY,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        pointerEvents: 'none',
        willChange: 'transform, opacity',
      }}
    >
      {renderOutroTile(channelId, SIZE)}
    </div>
  );
}

// ── OutroFinaleLockup ────────────────────────────────────────────────────
// Replaces the previous "punch in YourGPT chatbot mark, then fade out"
// finale. The mark is now persistent: after the punch + hold, it slides
// LEFT to its lockup slot while the "YourGPT" wordmark slides in from
// the right, locking up as a finished brand stamp that holds to scene end.
//
// Sizing matches the shared IntroOutro outro3 brand stamp (logo ≈ 76,
// title ≈ 44) — scaled up modestly here since this is the hero finale of
// an omnichannel piece, not a closing card layered under a tagline.
//
//   localT (within the finale window, 0 → OUTRO_FINALE_WINDOW = 2.20):
//     0.00 – 0.40   chatbot mark punches in at scene centre (back-out)
//     0.40 – 0.85   hold centred (read it as the brand)
//     0.85 – 1.30   mark slides left to lockup slot; wordmark slides in
//                   from off-screen-right and fades up
//     1.30 – 2.20   hold the lockup until the sprite ends
// ─────────────────────────────────────────────────────────────────────────
// Mark renders at the full hero size (matching the other cycle logos) so
// the punch-in beat lands with the same impact. During the slide-into-
// lockup phase it both moves left AND shrinks to OUTRO_LOCKUP_SHRINK so
// the brand stamp reads as a proper compact lockup.
const OUTRO_FINALE_SYMBOL_SIZE = 240;        // punch-in size, == cycle logos
const OUTRO_LOCKUP_SHRINK      = 132 / OUTRO_FINALE_SYMBOL_SIZE; // 0.55
const OUTRO_LOCKUP_TEXT_FONT   = 76;
const OUTRO_LOCKUP_SYMBOL_DX   = -150;       // centre of mark in lockup state
const OUTRO_LOCKUP_TEXT_DX     = 90;         // centre of wordmark in lockup state
function OutroFinaleLockup({ localT }) {
  const PUNCH    = 0.40;
  const HOLD_END = 0.85;
  const MARK_SLIDE_END = 1.20;
  const TEXT_POP_AT    = 1.05;               // wordmark spring-in start
  const TEXT_POP_DUR   = 0.42;

  // ── Mark scale + opacity (only animated during punch-in) ───────────────
  // Held scale once punched in is 1.05 (matches the cycle-logo hold).
  let markScale = 1.05;
  let markOpacity = 1;
  if (localT < PUNCH) {
    const lt = localT / PUNCH;
    const e = Easing.easeOutBack(lt);
    markScale = 0.4 + 0.65 * e;
    markOpacity = clamp(lt * 1.8, 0, 1);
  }

  // ── Mark slides LEFT to lockup slot AND shrinks to lockup size ─────────
  // (text doesn't slide — it springs in separately).
  let markDx = 0;
  if (localT >= HOLD_END) {
    const lt = clamp((localT - HOLD_END) / (MARK_SLIDE_END - HOLD_END), 0, 1);
    const e = Easing.easeInOutCubic(lt);
    markDx = OUTRO_LOCKUP_SYMBOL_DX * e;
    // Scale: 1.05 (held hero) → OUTRO_LOCKUP_SHRINK (compact lockup).
    markScale = 1.05 + (OUTRO_LOCKUP_SHRINK - 1.05) * e;
  }

  // ── Wordmark pop-spring at its final lockup position (no horizontal
  //    slide) — back-out overshoot scale + opacity ramp.
  let textScale = 0.4;
  let textOpacity = 0;
  if (localT >= TEXT_POP_AT) {
    const lt = clamp((localT - TEXT_POP_AT) / TEXT_POP_DUR, 0, 1);
    textScale = 0.4 + 0.6 * Easing.easeOutBack(lt);
    textOpacity = clamp(lt * 1.8, 0, 1);
  }

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: SCENE_W / 2,
          top: CY,
          transform: `translate(-50%, -50%) translate(${markDx}px, 0) scale(${markScale})`,
          opacity: markOpacity,
          pointerEvents: 'none',
          willChange: 'transform, opacity',
        }}
      >
        {renderOutroTile('yourgpt', OUTRO_FINALE_SYMBOL_SIZE)}
      </div>
      {textOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            left: SCENE_W / 2,
            top: CY,
            transform: `translate(-50%, -50%) translate(${OUTRO_LOCKUP_TEXT_DX}px, 0) scale(${textScale})`,
            transformOrigin: '50% 50%',
            opacity: textOpacity,
            fontSize: OUTRO_LOCKUP_TEXT_FONT,
            fontWeight: 700,
            letterSpacing: '-0.05em',
            lineHeight: 1,
            color: 'hsl(var(--foreground))',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            willChange: 'transform, opacity',
          }}
        >
          YourGPT
        </div>
      )}
    </>
  );
}

function OutroSequence({ tOutro }) {
  if (tOutro < OUTRO_START_DELAY) return null;
  const tPhase = tOutro - OUTRO_START_DELAY;

  // ── Headline phase: "+ many more" punches in, holds, fades out ──────
  if (tPhase < OUTRO_HEADLINE_DUR) {
    let scale, opacity;
    if (tPhase < OUTRO_HEADLINE_IN) {
      const t = tPhase / OUTRO_HEADLINE_IN;
      const e = Easing.easeOutBack(t);
      scale = 0.7 + 0.3 * e;
      opacity = clamp(t * 1.6, 0, 1);
    } else if (tPhase < OUTRO_HEADLINE_IN + OUTRO_HEADLINE_HOLD) {
      scale = 1.0;
      opacity = 1;
    } else {
      const t = (tPhase - (OUTRO_HEADLINE_IN + OUTRO_HEADLINE_HOLD)) / OUTRO_HEADLINE_OUT;
      scale = 1.0 + 0.18 * Easing.easeInCubic(t);
      opacity = 1 - Easing.easeInQuad(t);
    }
    return (
      <div
        style={{
          position: 'absolute',
          left: SCENE_W / 2,
          top: CY,
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity,
          fontSize: 92,
          fontWeight: 800,
          letterSpacing: '-0.05em',
          color: 'hsl(var(--foreground))',
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
          willChange: 'transform, opacity',
        }}
      >
        + many more
      </div>
    );
  }

  // ── Logo cycle phase: punch through examples, YourGPT held last ────
  const tCycle = tPhase - OUTRO_HEADLINE_DUR;
  if (tCycle >= OUTRO_CYCLE_DUR + OUTRO_TAIL_HOLD) return null;

  return (
    <>
      {OUTRO_LOGOS.map((id, idx) => {
        const isFinale = idx === OUTRO_FINALE_INDEX;
        const tStart = idx * OUTRO_LOGO_STAGGER;
        const tWindow = isFinale ? OUTRO_FINALE_WINDOW : OUTRO_LOGO_WINDOW;
        const tEnd = tStart + tWindow;
        if (tCycle < tStart || tCycle > tEnd) return null;

        const localT = tCycle - tStart;

        // Finale = chatbot mark + "YourGPT" wordmark lockup; mark is held
        // through to the end instead of fading out. See OutroFinaleLockup.
        if (isFinale) {
          return <OutroFinaleLockup key={`${id}-${idx}`} localT={localT} />;
        }

        // Cycle logos: quick punch + fade out
        let scale, opacity;
        const t = localT / tWindow;
        if (t < 0.45) {
          const lt = t / 0.45;
          const e = Easing.easeOutBack(lt);
          scale = 0.4 + 0.65 * e;
          opacity = clamp(lt * 1.8, 0, 1);
        } else {
          const lt = (t - 0.45) / 0.55;
          scale = 1.05 + 0.45 * Easing.easeInCubic(lt);
          opacity = 1 - Easing.easeInQuad(lt);
        }

        return <OutroLogo key={`${id}-${idx}`} channelId={id} scale={scale} opacity={opacity} />;
      })}
    </>
  );
}

export function Scene_OmnichannelCarousel() {
  const { localTime } = useSprite();
  const bg = getCarouselBg(localTime);
  const tOutro = localTime - CAROUSEL_TOTAL_DUR;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{ background: bg }}
    >
      {CAROUSEL.map(ch => (
        <CarouselChannelHeader key={ch.id} channel={ch} localTime={localTime} />
      ))}
      {CAROUSEL.map(ch => (
        <CarouselChatContent key={ch.id} channel={ch} localTime={localTime} />
      ))}
      {tOutro >= 0 && <OutroSequence tOutro={tOutro} />}
    </div>
  );
}

// Total duration the carousel needs in its sprite — channels + outro finale.
export const OMNICHANNEL_CAROUSEL_DUR = CAROUSEL_TOTAL_DUR + OUTRO_DUR;
