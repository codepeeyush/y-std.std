// Brand intro/outro — minimal, clean, product-agnostic. Three variants:
//
//   intro-1  Wght pulse   title fades in; emphasis word swells via
//                         variable-font weight (wght 400 → 800 → 400)
//   intro-2  Stagger blur  title flies in word-by-word with motion blur
//   outro-1  Smash impact  logo at center → name from right → squash → url
//
// Surface colors (bg / fg / muted / border) come from the studio's
// animation theme variables (--background, --foreground, --muted-foreground,
// --border), defined per data-theme in main.css. The brand only contributes
// `primary` (the accent), `name`, `url`, `introTitle`, `introEmphasis`,
// and the logo for outros.

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';

// ── theme token aliases ─────────────────────────────────────────────
const C = {
  bg:    'hsl(var(--background))',
  fg:    'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))',
  faint: 'hsl(var(--muted-foreground) / 0.55)',
  line:  'hsl(var(--border))',
};

const FONT_DISPLAY = "'Inter', system-ui, sans-serif";
const FONT_MONO    = "'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace";

// in/out fade keyed off Sprite localTime — same envelope across variants
function useEnvelope({ enter = 0.4, exit = 0.45 } = {}) {
  const { localTime, duration } = useSprite();
  const t = localTime;
  const inA = clamp(t / enter, 0, 1);
  const outA = clamp((duration - t) / exit, 0, 1);
  const opacity = Math.min(Easing.easeOutCubic(inA), Easing.easeOutCubic(outA));
  const yIn = (1 - Easing.easeOutCubic(inA)) * 14;
  const yOut = (1 - Easing.easeOutCubic(outA)) * -10;
  return { opacity, y: yIn + yOut, t, duration };
}

// Word stagger — entrance only. Each word fades + rises + de-blurs.
function useWordStagger(text, { start = 0, perWord = 0.08, dur = 0.7 } = {}) {
  const { localTime } = useSprite();
  const words = text.split(' ');
  return words.map((word, i) => {
    const t0 = start + i * perWord;
    const a = clamp((localTime - t0) / dur, 0, 1);
    const eased = Easing.easeOutCubic(a);
    return {
      word,
      opacity: eased,
      y: (1 - eased) * 22,
      blur: (1 - eased) * 8,
    };
  });
}

// ── intro-1: variable-font weight pulse ─────────────────────────────
//
// Title fades in flat (wght 400). Each emphasis token then swells to
// wght 800 in sequence — each peak is staggered so the eye reads them
// one at a time. Underline draws under each peak in `primary`.
//
// `emphasis` accepts either a single string or an array. Title supports
// `\n` line breaks; lines stack vertically.
function Intro1({ title, emphasis, primary, bgEffect }) {
  const env = useEnvelope({ enter: 0.5, exit: 0.6 });
  const { localTime } = useSprite();

  // Normalize emphasis to array.
  const emphasisList = !emphasis
    ? []
    : Array.isArray(emphasis) ? emphasis : [emphasis];

  // Title fade-in
  const titleT = clamp(localTime / 0.6, 0, 1);

  // Per-emphasis pulse profile, sequential. Each peak takes ~1.6s
  // (ramp 0.6, hold 0.4, fall 0.6). They're spaced ~1.4s apart so the
  // first finishes peaking before the next starts — feels like reading.
  const SPAN  = 1.4;
  const RISE  = 0.6;
  const HOLD  = 0.4;
  const FALL  = 0.6;
  const START = 0.7;
  const pulses = emphasisList.map((_, i) => {
    const t0 = START + i * SPAN;
    const peak = clamp((localTime - t0) / RISE, 0, 1);
    const fall = clamp((localTime - t0 - RISE - HOLD) / FALL, 0, 1);
    return Math.max(0, Easing.easeOutCubic(peak) - Easing.easeOutCubic(fall));
  });

  // Split each line on emphasis tokens (case-insensitive). Returns a
  // list of { text, emphasisIndex } chunks per line.
  const lines = title.split('\n').map((line) => tokenizeEmphasis(line, emphasisList));

  return (
    <Frame bgEffect={bgEffect}>
      <div
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '0 100px',
          gap: '0.16em',
          opacity: env.opacity,
          transform: `translateY(${env.y}px)`,
        }}
      >
        {lines.map((tokens, lineIdx) => (
          <div
            key={lineIdx}
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 132,
              fontWeight: 400,
              letterSpacing: '-0.04em',
              lineHeight: 1.05,
              color: C.fg,
              textAlign: 'center',
              opacity: Easing.easeOutCubic(titleT),
              transform: `translateY(${(1 - Easing.easeOutCubic(titleT)) * 14}px)`,
            }}
          >
            {tokens.map((tok, i) => {
              if (tok.emphasisIndex == null) {
                return <span key={i}>{tok.text}</span>;
              }
              const p = pulses[tok.emphasisIndex] || 0;
              const wght = 400 + 400 * p;
              return (
                <span
                  key={i}
                  style={{
                    position: 'relative',
                    display: 'inline-block',
                    fontVariationSettings: `"wght" ${wght}`,
                    willChange: 'font-variation-settings',
                  }}
                >
                  {tok.text}
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 0,
                      bottom: '0.06em',
                      height: 4,
                      width: '100%',
                      background: primary,
                      borderRadius: 2,
                      transform: `scaleX(${Easing.easeOutCubic(p)})`,
                      transformOrigin: 'left center',
                    }}
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
    </Frame>
  );
}

// Splits `line` into chunks; each emphasis match becomes its own chunk
// tagged with the matching emphasis index. Greedy first-match search.
function tokenizeEmphasis(line, emphasisList) {
  if (emphasisList.length === 0) return [{ text: line, emphasisIndex: null }];
  const out = [];
  let cursor = 0;
  while (cursor < line.length) {
    let best = null;
    for (let i = 0; i < emphasisList.length; i++) {
      const em = emphasisList[i];
      if (!em) continue;
      const idx = line.toLowerCase().indexOf(em.toLowerCase(), cursor);
      if (idx >= 0 && (!best || idx < best.idx)) {
        best = { idx, len: em.length, emphasisIndex: i };
      }
    }
    if (!best) {
      out.push({ text: line.slice(cursor), emphasisIndex: null });
      break;
    }
    if (best.idx > cursor) {
      out.push({ text: line.slice(cursor, best.idx), emphasisIndex: null });
    }
    out.push({
      text: line.slice(best.idx, best.idx + best.len),
      emphasisIndex: best.emphasisIndex,
    });
    cursor = best.idx + best.len;
  }
  return out;
}

// ── intro-2: word-stagger blur ──────────────────────────────────────
//
// Each word of the title flies in from below with motion-blur, settles
// into place. The whole title holds, then fades out as a unit. Supports
// `\n` line breaks — each line is its own row with shared word stagger.
function Intro2({ title, bgEffect }) {
  const env = useEnvelope({ enter: 0.4, exit: 0.5 });
  // Single shared stagger across all words so the eye reads in order.
  const flat = title.replace(/\n/g, ' ');
  const words = useWordStagger(flat, { start: 0.2, perWord: 0.13, dur: 0.7 });

  // Split words back into lines for layout.
  const lineWords = title.split('\n').map((line) => line.split(' '));
  let cursor = 0;
  const lines = lineWords.map((wordsInLine) => {
    const slice = words.slice(cursor, cursor + wordsInLine.length);
    cursor += wordsInLine.length;
    return slice;
  });

  return (
    <Frame bgEffect={bgEffect}>
      <div
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: '0 100px',
          gap: '0.12em',
          opacity: env.opacity,
        }}
      >
        {lines.map((lineWordObjs, lineIdx) => (
          <div
            key={lineIdx}
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 132,
              fontWeight: 600,
              letterSpacing: '-0.045em',
              lineHeight: 1.05,
              color: C.fg,
              textAlign: 'center',
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.28em',
            }}
          >
            {lineWordObjs.map((w, i) => (
              <span
                key={i}
                style={{
                  opacity: w.opacity,
                  transform: `translateY(${w.y}px)`,
                  filter: w.blur > 0.05 ? `blur(${w.blur}px)` : 'none',
                  display: 'inline-block',
                  willChange: 'transform, filter, opacity',
                }}
              >
                {w.word}
              </span>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

// ── outro-1: smash-impact lockup ────────────────────────────────────
//
// Logo pops at center → name flies in from right (motion-blur) → logo
// kicks left + squashes → url fades in below. Same easing pattern as
// the email-chatbot outro.
function Outro1({ name, url, logo, primary, theme, logoBoxed, logoBoxBg, bgEffect }) {
  const env = useEnvelope({ enter: 0.3, exit: 0.5 });
  const { localTime: t } = useSprite();

  const popP       = Easing.easeOutBack(clamp(t / 0.50, 0, 1));
  const popOpacity = Easing.easeOutCubic(clamp(t / 0.30, 0, 1));
  const smashP     = Easing.easeOutBack(clamp((t - 0.90) / 0.60, 0, 1));

  const squashRaw = clamp((t - 1.40) / 0.18, 0, 1);
  const squashAmt = Math.sin(squashRaw * Math.PI);
  const scaleY    = 1 - 0.14 * squashAmt;
  const scaleX    = 1 + 0.06 * squashAmt;

  const urlT = Easing.easeOutCubic(clamp((t - 1.80) / 0.50, 0, 1));

  const REST_SIZE     = 84;
  const ROW_LOGO_X    = 80;
  const logoOffsetX   = ROW_LOGO_X * (1 - smashP);
  const textOffsetX   = (1 - smashP) * 130;
  const textBlur      = (1 - smashP) * 6;
  const textScale     = 1 + (1 - smashP) * 0.16;

  return (
    <Frame bgEffect={bgEffect}>
      <div
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: env.opacity,
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div
            style={{
              opacity: popOpacity,
              transform: `translateX(${logoOffsetX}px) scale(${popP})`,
              transformOrigin: '50% 50%',
              willChange: 'transform, opacity',
            }}
          >
            <LogoMark
              src={logo}
              size={REST_SIZE}
              tint={primary}
              theme={theme}
              boxed={logoBoxed}
              boxBg={logoBoxBg}
              imgTransform={`scale(${scaleX}, ${scaleY})`}
            />
          </div>

          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 60,
              fontWeight: 700,
              letterSpacing: '-0.05em',
              color: C.fg,
              opacity: clamp(smashP * 1.1, 0, 1),
              transform: `translateX(${textOffsetX}px) scale(${textScale})`,
              filter: `blur(${textBlur}px)`,
              transformOrigin: '0% 50%',
              willChange: 'transform, filter, opacity',
            }}
          >
            {name}
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 0, right: 0, bottom: 80,
          display: 'flex', justifyContent: 'center',
          opacity: urlT * env.opacity,
          transform: `translateY(${(1 - urlT) * 8}px)`,
          willChange: 'transform, opacity',
          pointerEvents: 'none',
        }}
      >
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: '0.01em',
            color: C.muted,
          }}
        >
          {url}
        </span>
      </div>
    </Frame>
  );
}

// ── shared sub-pieces ───────────────────────────────────────────────
function Frame({ children, bgEffect }) {
  // Background paints the theme bg so each scene reads on either light or
  // dark. Stage already provides the canvas; we paint a transparent-friendly
  // surface that matches the active data-theme.
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: C.bg,
        overflow: 'hidden',
      }}
    >
      {bgEffect?.kind === 'grain' && <GrainOverlay {...bgEffect} />}
      {children}
    </div>
  );
}

// Delta4's signature 10-step background-position shuffle — a film-like
// grain that runs at 5fps continuously. CSS-only so it doesn't tax the
// React tree; sits above the bg color and below the content.
function GrainOverlay({ src, opacity = 0.45 }) {
  return (
    <>
      <style>{`
        @keyframes brand-noise {
          0%,100% { background-position: 0 0 }
          10%  { background-position: -5% -10% }
          20%  { background-position: -15% 5% }
          30%  { background-position: 7% -25% }
          40%  { background-position: 20% 25% }
          50%  { background-position: -25% 10% }
          60%  { background-position: 15% 5% }
          70%  { background-position: 0% 15% }
          80%  { background-position: 25% 35% }
          90%  { background-position: -10% 10% }
        }
      `}</style>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          backgroundImage: `url('${src}')`,
          backgroundRepeat: 'repeat',
          animation: '0.2s infinite brand-noise',
          opacity,
          // Punchier grain — contrast pushes mids toward extremes, brightness
          // lifts the white particles. No blend mode so the full noise PNG
          // composites at the chosen opacity (matches the design system).
          filter: 'contrast(1.4) brightness(1.15)',
          zIndex: 2,
        }}
      />
    </>
  );
}

function LogoMark({
  src,
  size = 88,
  opacity = 1,
  scale = 1,
  translateX = 0,
  tint,
  theme,
  imgTransform,
  boxed = true,
  boxBg,
}) {
  if (!boxed) {
    return (
      <img
        src={src}
        alt=""
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          objectFit: 'contain',
          opacity,
          transform: `translateX(${translateX}px) scale(${scale})`,
          transformOrigin: '50% 50%',
        }}
      />
    );
  }

  // Boxed: subtle theme-aware chip by default, or an explicit `boxBg`
  // override (for products whose mark MUST sit on a fixed surface — e.g.
  // copilot-sdk's indigo-on-white logo always wants a white chip).
  const isPinned = !!boxBg;
  const surface = isPinned
    ? boxBg
    : theme === 'dark'
      ? 'rgba(255,255,255,0.04)'
      : 'rgba(10,10,10,0.02)';
  // When pinned to a specific bg, draw a neutral-ink hairline border so
  // the chip reads on either theme. Otherwise inherit the theme's border.
  const borderColor = isPinned ? 'rgba(10,10,10,0.08)' : C.line;
  return (
    <div
      style={{
        width: size,
        height: size,
        background: surface,
        borderRadius: size * 0.22,
        border: `1px solid ${borderColor}`,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: size * 0.16,
        opacity,
        transform: `translateX(${translateX}px) scale(${scale})`,
        boxShadow: theme === 'dark'
          ? `0 1px 2px rgba(0,0,0,0.4), 0 8px 24px ${tint}1A`
          : `0 1px 2px rgba(10,10,10,0.05), 0 8px 24px ${tint}14`,
      }}
    >
      <img
        src={src}
        alt=""
        aria-hidden="true"
        style={{
          width: '100%', height: '100%', objectFit: 'contain',
          transform: imgTransform,
          transformOrigin: '50% 50%',
        }}
      />
    </div>
  );
}

// ── main switch ─────────────────────────────────────────────────────
export const BRAND_INTRO_OUTRO_DURATIONS = {
  'intro-1': 4.5,    // wght pulse
  'intro-2': 4.5,    // word-stagger blur
  'outro-1': 4.5,    // smash-impact lockup
};

export function BrandIntroOutro({
  variant,
  // outro fields
  name,
  url,
  logo,
  logoBoxed = true,
  logoBoxBg,
  primary,
  theme = 'light',
  // intro fields
  title,
  emphasis,
  // ambient bg
  bgEffect,
}) {
  switch (variant) {
    case 'intro-1':  return <Intro1 title={title} emphasis={emphasis} primary={primary} bgEffect={bgEffect} />;
    case 'intro-2':  return <Intro2 title={title} bgEffect={bgEffect} />;
    case 'outro-1':
      return (
        <Outro1
          name={name}
          url={url}
          logo={logo}
          logoBoxed={logoBoxed}
          logoBoxBg={logoBoxBg}
          primary={primary}
          theme={theme}
          bgEffect={bgEffect}
        />
      );
    default:         return null;
  }
}
