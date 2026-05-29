// Shared intro / outro scenes — reusable across YourGPT animations.
//
// Usage from any animation page:
//   <link rel="stylesheet" href="/components/intro-outro/styles.css" />
//   <script type="text/babel" src="/components/intro-outro/scenes.jsx"></script>
//
//   // Inside <Stage>…</Stage>:
//   <Sprite start={0} end={5}>
//     <IntroOutro variant="intro1" title="Smart Routing" theme="light" primary="#1B5CFF" align="center" />
//   </Sprite>
//
// Variants: intro1, intro2, intro3, intro4, intro5, outro1, outro2.
// Props match the tweaks panel — variant, theme ('light'|'dark'), primary,
// align ('left'|'center'), title, subtitle (intros), url (outros).
//
// The wrapper sets data-theme + --primary on a scoped <div> so every
// scene that uses this module reads its own colors without leaking to <html>.

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import CHATBOT_SYMBOL from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';

// All color tokens read from CSS variables defined in styles.css.
// `primary` param is passed through but only honored in light mode — dark mode
// uses its own primary (#4E98FF) to stay legible on the dark bg.
function tokens() {
  return {
    bg: 'var(--bg)',
    fg: 'var(--fg)',
    muted: 'var(--muted)',
    soft: 'var(--soft)',
    border: 'var(--border)',
    grid: 'var(--grid)',
    primary: 'var(--primary)',
    primaryContrast: 'var(--primary-contrast)',
  };
}

function alignStyles(align) {
  if (align === 'left') return {
    alignItems: 'flex-start', textAlign: 'left',
    padStart: 160, padEnd: 160,
  };
  return {
    alignItems: 'center', textAlign: 'center',
    padStart: 100, padEnd: 100,
  };
}

// Word stagger — simultaneous fade + slight rise
function StaggerWords({ text, size = 88, weight = 700, color, delay = 0, ls = '-0.06em', lh = 1.05, align = 'center' }) {
  const { localTime, duration } = useSprite();
  const words = text.split(' ');
  const exitStart = duration - 0.5;
  const exit = clamp((localTime - exitStart) / 0.5, 0, 1);
  return (
    <div style={{
      display: 'flex', gap: '0.32em', flexWrap: 'wrap',
      justifyContent: align === 'center' ? 'center' : 'flex-start',
      fontSize: size, fontWeight: weight, color,
      letterSpacing: ls, lineHeight: lh,
      opacity: 1 - exit, width: '100%',
    }}>
      {words.map((w, i) => {
        const t = delay + i * 0.05;
        const p = Easing.easeOutExpo(clamp((localTime - t) / 0.55, 0, 1));
        return (
          <span key={i} style={{
            display: 'inline-block',
            opacity: p,
            transform: `translateY(${(1 - p) * 16}px)`,
          }}>{w}</span>
        );
      })}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// INTRO 1 — "Introducing / <Feature Name>"
// Both lines same size, stacked. No logo, no gradient.
// ════════════════════════════════════════════════════════════════════════════
function Intro1({ title, subtitle, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);

  const introP = Easing.easeOutExpo(clamp(localTime / 0.55, 0, 1));
  const TITLE_SIZE = 104;

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 8,
      opacity: 1 - exit,
    }}>
      <div style={{
        opacity: introP,
        transform: `translateY(${(1 - introP) * 16}px)`,
        fontSize: TITLE_SIZE, fontWeight: 500,
        letterSpacing: '-0.06em', lineHeight: 1.02, color: t.muted,
      }}>Introducing</div>

      <div style={{ width: '100%' }}>
        <StaggerWords
          text={title}
          size={TITLE_SIZE}
          weight={600}
          color={t.fg}
          delay={0.45}
          ls="-0.06em"
          lh={1.02}
          align={align}
        />
      </div>

      {subtitle && (
        <div style={{
          marginTop: 24,
          fontSize: 22, color: t.muted, letterSpacing: '-0.025em', fontWeight: 500,
          opacity: Easing.easeOutExpo(clamp((localTime - 1.4)/0.6,0,1)),
          textAlign: a.textAlign, maxWidth: 1100,
        }}>{subtitle}</div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// INTRO 2 — Direct statement (two lines, same size)
// "Training Data" / "Inconsistencies."  — both at same weight/size.
// ════════════════════════════════════════════════════════════════════════════
function Intro2({ title, subtitle, theme, primary, align, size = 104 }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);
  const SIZE = size;

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 4,
      opacity: 1 - exit,
    }}>
      <div style={{ width: '100%' }}>
        <StaggerWords text={title} size={SIZE} weight={500} color={t.muted} delay={0} ls="-0.06em" lh={1.02} align={align} />
      </div>
      {subtitle && (
        <div style={{ width: '100%' }}>
          <StaggerWords text={subtitle} size={SIZE} weight={600} color={t.fg} delay={0.3 + title.split(' ').length * 0.05} ls="-0.06em" lh={1.02} align={align} />
        </div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// INTRO 3 — Hook question with subtle primary accent underline
// ════════════════════════════════════════════════════════════════════════════
function Intro3({ title, subtitle, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);

  const ruleWordCount = title.split(' ').length;
  const rulePStart = 0.25 + ruleWordCount * 0.05 + 0.2;
  const ruleP = Easing.easeOutExpo(clamp((localTime - rulePStart) / 0.55, 0, 1));
  const subP  = Easing.easeOutExpo(clamp((localTime - 1.6) / 0.6, 0, 1));

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 28,
      opacity: 1 - exit,
    }}>
      <div style={{ width: '100%' }}>
        <StaggerWords text={title} size={96} weight={600} color={t.fg} delay={0.25} ls="-0.06em" lh={1.06} align={align} />
      </div>

      <div style={{
        width: 180 * ruleP, height: 5, borderRadius: 3, background: t.primary,
      }} />

      {subtitle && (
        <div style={{
          fontSize: 24, color: t.muted, letterSpacing: '-0.025em', fontWeight: 500,
          opacity: subP,
          transform: `translateY(${(1 - subP) * 10}px)`,
          textAlign: a.textAlign, maxWidth: 1200, width: '100%',
        }}>{subtitle}</div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// INTRO 4 — "Meet / <Feature Name>"
// Smaller muted eyebrow with dot, feature name huge and primary-colored.
// ════════════════════════════════════════════════════════════════════════════
function Intro4({ title, subtitle, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);

  const ebP = Easing.easeOutExpo(clamp(localTime / 0.5, 0, 1));
  const dotP = Easing.easeOutBack(clamp((localTime - 0.15) / 0.5, 0, 1));
  const barP = Easing.easeOutExpo(clamp((localTime - 0.3) / 0.6, 0, 1));
  const titleDelay = 0.7;
  const subP = Easing.easeOutExpo(clamp((localTime - (titleDelay + title.split(' ').length * 0.05 + 0.35)) / 0.7, 0, 1));

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 36,
      opacity: 1 - exit,
    }}>
      {/* Eyebrow: dot + MEET + accent bar */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 20,
        opacity: ebP,
        transform: `translateY(${(1 - ebP) * 12}px)`,
      }}>
        <span style={{
          width: 18, height: 18, borderRadius: '50%', background: t.primary,
          transform: `scale(${dotP})`,
        }} />
        <span style={{
          fontSize: 32, letterSpacing: '0.22em', textTransform: 'uppercase',
          fontWeight: 700, color: t.fg,
        }}>Meet</span>
        <span style={{
          height: 3, width: 120 * barP, background: t.primary, borderRadius: 2,
          marginLeft: 6,
        }} />
      </div>

      {/* Feature name in primary — huge */}
      <div style={{ width: '100%' }}>
        <StaggerWords
          text={title}
          size={160}
          weight={700}
          color={t.primary}
          delay={titleDelay}
          ls="-0.065em"
          lh={0.98}
          align={align}
        />
      </div>

      {subtitle && (
        <div style={{
          fontSize: 40, color: t.fg, fontWeight: 500,
          letterSpacing: '-0.04em', lineHeight: 1.25,
          opacity: subP,
          transform: `translateY(${(1 - subP) * 12}px)`,
          textAlign: a.textAlign, maxWidth: 1400, width: '100%',
          marginTop: 4,
        }}>{subtitle}</div>
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// INTRO 5 — Two-line: muted prefix + primary feature name
// ════════════════════════════════════════════════════════════════════════════
function Intro5({ title, subtitle, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);
  const SIZE = 96;

  const prefix = subtitle || 'Now in beta';
  const prefixWords = prefix.split(' ').length;

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 2,
      opacity: 1 - exit,
    }}>
      <div style={{ width: '100%' }}>
        <StaggerWords text={prefix} size={SIZE} weight={500} color={t.fg} delay={0} ls="-0.06em" lh={1.05} align={align} />
      </div>
      <div style={{ width: '100%' }}>
        <StaggerWords text={title} size={SIZE} weight={700} color={t.primary} delay={0.25 + prefixWords * 0.05} ls="-0.06em" lh={1.05} align={align} />
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// OUTROS — "Try YourGPT today." with tiny URL at bottom.
// ════════════════════════════════════════════════════════════════════════════

// Springy wiggle — gentle rotate oscillation after settle
function wiggleRotate(localTime, startDelay = 0.8) {
  const t = localTime - startDelay;
  if (t < 0) return 0;
  const decay = Math.exp(-t * 2.2);
  return Math.sin(t * 6.2) * 6 * decay; // max ~6deg
}

function Outro1({ title, url, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);

  const symP = Easing.easeOutBack(clamp(localTime / 0.65, 0, 1));
  const titleP = Easing.easeOutExpo(clamp((localTime - 0.45) / 0.6, 0, 1));
  const urlP = Easing.easeOutExpo(clamp((localTime - 1.2) / 0.5, 0, 1));

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 28,
      opacity: 1 - exit,
    }}>
      <img src={CHATBOT_SYMBOL} style={{
        height: 88, width: 88,
        opacity: symP,
        transform: `scale(${symP}) rotate(${wiggleRotate(localTime, 0.7)}deg)`,
        transformOrigin: '50% 85%',
      }} />

      <div style={{
        fontSize: 60, fontWeight: 700, letterSpacing: '-0.06em', lineHeight: 1.05,
        textAlign: a.textAlign,
        opacity: titleP,
        transform: `translateY(${(1 - titleP) * 12}px)`,
      }}>{title}</div>

      <div style={{
        opacity: urlP,
        transform: `translateY(${(1 - urlP) * 8}px)`,
      }}>
        <span className="mono" style={{
          fontSize: 18, color: t.muted, letterSpacing: '0.04em',
        }}>{url}</span>
      </div>
    </div>
  );
}

function Outro2({ title, url, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);

  const lineP = Easing.easeOutExpo(clamp(localTime / 0.6, 0, 1));
  const urlP  = Easing.easeOutExpo(clamp((localTime - 0.8) / 0.5, 0, 1));

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 18,
      opacity: 1 - exit,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 20,
        opacity: lineP,
        transform: `translateY(${(1 - lineP) * 12}px)`,
      }}>
        <img src={CHATBOT_SYMBOL} style={{
          height: 56, width: 56,
          transform: `rotate(${wiggleRotate(localTime, 0.7)}deg)`,
          transformOrigin: '50% 85%',
        }} />
        <span style={{
          fontSize: 56, fontWeight: 700, letterSpacing: '-0.06em', color: t.fg,
        }}>{title}</span>
      </div>

      <div style={{
        opacity: urlP, transform: `translateY(${(1 - urlP) * 6}px)`,
      }}>
        <span className="mono" style={{
          fontSize: 17, color: t.muted, letterSpacing: '0.05em',
        }}>{url}</span>
      </div>
    </div>
  );
}

function Outro3({ title, url, theme, primary, align }) {
  const t = tokens();
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);
  const a = alignStyles(align);

  // ── Phases ────────────────────────────────────────────────────────────
  // 0.0–0.5  Logo pops in at center (back.out overshoot — the "punch").
  // 0.9–1.5  "YourGPT" text smashes in from the right, decelerating into
  //          its resting spot. The visual cue: large translateX + scale
  //          + a touch of blur (motion-blur stand-in) that all resolve
  //          together via easeOutBack so the text overshoots slightly
  //          on landing.
  // 1.4–1.7  IMPACT — the moment text "hits" the logo. Logo squashes
  //          (scaleY 0.86 → 1) and gets kicked from screen-center to its
  //          left-of-text resting spot.
  // 1.8–2.3  yourgpt.ai fades in below the row.
  // last 0.5s  Container fades out.
  // ─────────────────────────────────────────────────────────────────────

  const popP        = Easing.easeOutBack(clamp(localTime / 0.5, 0, 1));
  const popOpacity  = clamp(localTime / 0.5, 0, 1);

  // Smash: ONE progress variable drives BOTH the text arrival AND the
  // logo's leftward kick. Sharing the curve guarantees the logo is
  // already vacating its centered position as the text approaches —
  // they never collide. Back.out gives the lateral recoil bounce on
  // landing. Window: 0.9 → 1.5s.
  const smashP      = Easing.easeOutBack(clamp((localTime - 0.9) / 0.6, 0, 1));
  // Squash: brief scaleY pinch at the impact moment (1.40–1.58s).
  const squashRaw   = clamp((localTime - 1.40) / 0.18, 0, 1);
  const squashAmt   = Math.sin(squashRaw * Math.PI); // 0 → 1 → 0
  const scaleY      = 1 - 0.14 * squashAmt;
  const scaleX      = 1 + 0.06 * squashAmt;
  // URL: appears after the smash settles.
  const urlP        = Easing.easeOutExpo(clamp((localTime - 1.8) / 0.5, 0, 1));

  // Logo size — settled at 76; slight pop overshoot at entrance.
  const REST_SIZE = 76;
  const size = REST_SIZE * popP;

  // Both elements interpolate against `smashP`:
  //   logo  :  +ROW_LOGO_X  →  0   (kicks left into flow)
  //   text  :  +240          →  0   (flies in from the right)
  // Same easing on both = synced motion = no overlap.
  const ROW_LOGO_X = 90;
  const offsetX = ROW_LOGO_X * (1 - smashP);
  const textX   = (1 - smashP) * 130;

  return (
    <div style={{
      position: 'absolute', inset: 0, background: t.bg, color: t.fg,
      display: 'flex', flexDirection: 'column',
      alignItems: a.alignItems, justifyContent: 'center',
      padding: `0 ${a.padEnd}px 0 ${a.padStart}px`, gap: 24,
      opacity: 1 - exit,
    }}>
      {/* Row 1: logo + YourGPT title */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <img src={CHATBOT_SYMBOL} style={{
          height: size, width: size,
          opacity: popOpacity,
          transform: `translateX(${offsetX}px) scale(${scaleX}, ${scaleY})`,
          transformOrigin: '50% 50%',
          flexShrink: 0,
        }} />
        <span style={{
          fontSize: 44, fontWeight: 700, letterSpacing: '-0.05em',
          color: t.fg, lineHeight: 1,
          opacity: clamp(smashP * 1.1, 0, 1),
          transform: `translateX(${textX}px) scale(${1 + (1 - smashP) * 0.18})`,
          filter: `blur(${(1 - smashP) * 6}px)`,
          transformOrigin: '0% 50%',
          willChange: 'transform, filter',
        }}>{title}</span>
      </div>

      {/* Row 2: url, centered under the row above */}
      <span className="mono" style={{
        fontSize: 16, color: t.muted, letterSpacing: '0.05em',
        opacity: urlP,
        transform: `translateY(${(1 - urlP) * 6}px)`,
      }}>{url}</span>
    </div>
  );
}

// Recommended duration for each variant — handy when wiring a <Sprite>.
const INTRO_OUTRO_DURATIONS = {
  intro1: 5, intro2: 5, intro3: 5, intro4: 5, intro5: 5,
  outro1: 4, outro2: 4, outro3: 4,
};

const INTRO_OUTRO_VARIANTS = {
  intro1: Intro1, intro2: Intro2, intro3: Intro3, intro4: Intro4, intro5: Intro5,
  outro1: Outro1, outro2: Outro2, outro3: Outro3,
};

// Wrapper that scopes the theme + primary to its subtree (so multiple
// IntroOutro instances or surrounding scenes don't leak CSS variables).
function IntroOutro({
  variant = 'intro1',
  theme = 'light',
  primary,
  align = 'center',
  title = '',
  subtitle = '',
  url = '',
  size,
  bg,
}) {
  const Comp = INTRO_OUTRO_VARIANTS[variant] || Intro1;
  const isOutro = variant.startsWith('outro');
  const wrapStyle = { position: 'absolute', inset: 0 };
  // Light-mode honors a custom primary; dark mode keeps its built-in #4E98FF.
  if (theme === 'light' && primary) wrapStyle['--primary'] = primary;
  // Override the scene background — handy when the caller wants to paint
  // its own bg layer (e.g. floating elements that should sit behind text).
  if (bg) wrapStyle['--bg'] = bg;

  const childProps = isOutro
    ? { title, url, theme, primary, align }
    : { title, subtitle, theme, primary, align, size };

  return (
    <div className="intro-outro" data-theme={theme} style={wrapStyle}>
      <Comp {...childProps} />
    </div>
  );
}

export {
  Intro1, Intro2, Intro3, Intro4, Intro5, Outro1, Outro2, Outro3,
  IntroOutro, INTRO_OUTRO_DURATIONS, INTRO_OUTRO_VARIANTS,
};
