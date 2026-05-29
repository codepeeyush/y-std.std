// Prompt Tracker — scenes
//
// Theming: className="theme canvas-atmosphere" on every root — inherits
// data-theme from the Studio shell. No data-theme is set here.
//
// Color discipline (mirrors yourgpt animations):
//   - Cards:     hsl(var(--card)) bg + 1px hsl(var(--border)) — no colored borders
//   - Text:      hsl(var(--foreground)) / hsl(var(--muted-foreground))
//   - Brand:     MCP360 purple used for ONE accent per scene only
//   - Gradient:  Only on the hero title word in Scene_Intro + tagline in ParallelExec
//   - Logos:     Platform tiles keep their brand colors (data identity)
import React from 'react';
import { useSprite, Easing, clamp, animate } from '@lib/stage';

import openaiLogo      from '@assets/third-party-svg-logos/ai-companies/openai/openai-dark.svg';
import claudeLogo      from '@assets/third-party-svg-logos/ai-companies/claude/claude.svg';
import geminiLogo      from '@assets/third-party-svg-logos/ai-companies/gemini/gemini.svg';
import perplexityLogo  from '@assets/third-party-svg-logos/ai-companies/perplexity/perplexity.svg';
import grokLogo        from '@assets/third-party-svg-logos/ai-companies/grok/grok-dark.svg';
import mcp360Symbol    from '@product/mcp360/assets/mcp360-logo-symbol.svg';
import mcp360Logo      from '@product/mcp360/assets/mcp360-logo.svg';

// ── CSS var shorthands ────────────────────────────────────────────────────
const C = {
  fg:     'hsl(var(--foreground))',
  card:   'hsl(var(--card))',
  muted:  'hsl(var(--muted-foreground))',
  border: 'hsl(var(--border))',
  purple: 'var(--mcp-purple)',
  gradA:  'var(--mcp-grad-a)',
  gradB:  'var(--mcp-grad-b)',
};

const T = {
  display: { fontSize: 'var(--text-display)', lineHeight: 'var(--text-display--line-height)', letterSpacing: 'var(--text-display--letter-spacing)' },
  title1:  { fontSize: 'var(--text-title-1)',  lineHeight: 'var(--text-title-1--line-height)',  letterSpacing: 'var(--text-title-1--letter-spacing)'  },
  title2:  { fontSize: 'var(--text-title-2)',  lineHeight: 'var(--text-title-2--line-height)',  letterSpacing: 'var(--text-title-2--letter-spacing)'  },
  title3:  { fontSize: 'var(--text-title-3)',  lineHeight: 'var(--text-title-3--line-height)',  letterSpacing: 'var(--text-title-3--letter-spacing)'  },
  bodyLg:  { fontSize: 'var(--text-body-lg)',  lineHeight: 'var(--text-body-lg--line-height)'  },
  body:    { fontSize: 'var(--text-body)',      lineHeight: 'var(--text-body--line-height)'      },
  label:   { fontSize: 'var(--text-label)',    lineHeight: 'var(--text-label--line-height)'    },
  micro:   { fontSize: 'var(--text-micro)',    lineHeight: 'var(--text-micro--line-height)',    letterSpacing: 'var(--text-micro--letter-spacing)'    },
};

// nativeColors: true  → logo keeps its own colors, use tileBg for the tile
const PLATFORMS = [
  { key: 'chatgpt', name: 'ChatGPT', color: '#10A37F', logo: openaiLogo },
  { key: 'claude',  name: 'Claude',  color: '#D4703C', logo: claudeLogo },
  { key: 'gemini',  name: 'Gemini',  color: '#4285F4', logo: geminiLogo, tileBg: '#131314', nativeColors: true },
];

// All five platforms — used only in Scene_ParallelExec
const PLATFORMS_ALL = [
  { key: 'chatgpt',    name: 'ChatGPT',    color: '#10A37F', logo: openaiLogo     },
  { key: 'claude',     name: 'Claude',     color: '#D4703C', logo: claudeLogo     },
  { key: 'perplexity', name: 'Perplexity', color: '#1FB8CD', logo: perplexityLogo },
  { key: 'grok',       name: 'Grok',       color: '#1A1A1A', logo: grokLogo       },
  { key: 'gemini',     name: 'Gemini',     color: '#4285F4', logo: geminiLogo,     tileBg: '#131314', nativeColors: true },
];

const LOGO_WHITE = 'brightness(0) invert(1)';

// ── Helpers ───────────────────────────────────────────────────────────────

function fadeBlurUp(lt, delay = 0, dur = 0.55) {
  const t = clamp((lt - delay) / dur, 0, 1);
  const e = Easing.easeOutCubic(t);
  const blurPx = Math.max(0, (1 - e) * 10);
  // Always apply blur (even at 0) so the compositing layer stays stable —
  // toggling between `blur(...)` and `none` causes a 1-frame flicker.
  return {
    opacity:   e,
    transform: `translateY(${((1 - e) * 24).toFixed(2)}px)`,
    filter:    `blur(${blurPx.toFixed(2)}px)`,
  };
}

// TiltCard — wraps children in a proper CSS perspective context so 3D looks real.
// Usage: <TiltCard lt={lt} delay={1.2} rotX={14} rotY={-5} origin="bottom left">
//          <div style={cardStyles}>...</div>
//        </TiltCard>
// Keep your fadeBlurUp div OUTSIDE TiltCard so transforms don't collide.
function TiltCard({
  lt, delay = 0,
  rotX = 14, rotY = 0,
  scaleMax = 1.10,
  origin = 'bottom center',
  inDur  = 0.45,
  holdDur = 1.0,
  outDur = 0.35,
  children,
}) {
  const t       = lt - delay;
  const holdEnd = inDur + holdDur;
  const total   = holdEnd + outDur;

  let p = 0;
  if      (t > 0 && t < inDur)    p = Easing.easeOutCubic(t / inDur);
  else if (t >= inDur && t < holdEnd)  p = 1;
  else if (t >= holdEnd && t < total)  p = 1 - Easing.easeInOutCubic((t - holdEnd) / outDur);

  if (p < 0.001) return children;

  const sc = 1 + p * (scaleMax - 1);
  const sh = p * 0.22;

  return (
    <div style={{
      perspective: '640px',
      perspectiveOrigin: origin,
      position: 'relative',
      zIndex: 2,
    }}>
      <div style={{
        transform:       `rotateX(${(p * rotX).toFixed(2)}deg) rotateY(${(p * rotY).toFixed(2)}deg) scale(${sc.toFixed(4)})`,
        transformOrigin: origin,
        transformStyle:  'preserve-3d',
        willChange:      'transform',
        filter:          `drop-shadow(0 ${(p * 28).toFixed(0)}px ${(p * 48).toFixed(0)}px rgba(0,0,0,${sh.toFixed(2)}))`,
      }}>
        {children}
      </div>
    </div>
  );
}

// Bouncing loading dots — 4 dots, staggered bounce loop.
function LoadingDots({ lt, delay = 0 }) {
  return (
    <span style={{ display: 'inline-flex', gap: 5, alignItems: 'center', marginLeft: 6 }}>
      {[0, 1, 2, 3].map(i => {
        const t      = Math.max(0, lt - delay - i * 0.14);
        const cycle  = t % 0.88;
        const bounce = cycle < 0.44 ? Math.sin((cycle / 0.44) * Math.PI) : 0;
        const op     = clamp(t / 0.2, 0, 1);
        return (
          <span key={i} style={{
            display: 'inline-block', width: 6, height: 6, borderRadius: '50%',
            background: 'var(--mcp-purple)',
            opacity: op * (0.35 + 0.65 * bounce),
            transform: `translateY(${-bounce * 5}px)`,
          }} />
        );
      })}
    </span>
  );
}

// ── Layout constants ──────────────────────────────────────────────────────
const HEADER_Y    = 80;   // eyebrow top — same on every scene
const CONTENT_TOP = 188;  // below header (eyebrow + gap + title1 + breathing room)

function SceneRoot({ children, style: s }) {
  // The canvas-atmosphere background is fully opaque. If a new scene mounts
  // during the previous scene's wipe overlap, that opaque background would
  // cover the outgoing scene at lt=0 and produce a 1-frame flash. We fade
  // the whole SceneRoot (including its atmosphere bg) in over the first
  // 0.3s so the outgoing scene reads through during the wipe handoff.
  const { localTime: lt } = useSprite();
  const sceneOp = Math.min(1, Math.max(0, lt / 0.3));
  return (
    <div
      className="theme canvas-atmosphere"
      style={{
        '--mcp-purple': '#831DFF',
        '--mcp-grad-a': '#9B99FE',
        '--mcp-grad-b': '#2BC8B7',
        '--text-display':                '156px',
        '--text-display--line-height':   '1.04',
        '--text-display--letter-spacing': '-0.06em',
        '--text-title-1':                '84px',
        '--text-title-1--line-height':   '1.08',
        '--text-title-1--letter-spacing': '-0.05em',
        '--text-title-2':                '60px',
        '--text-title-2--line-height':   '1.12',
        '--text-title-2--letter-spacing': '-0.04em',
        '--text-title-3':                '45px',
        '--text-title-3--line-height':   '1.25',
        '--text-body-lg':                '39px',
        '--text-body-lg--line-height':   '1.35',
        '--text-body':                   '30px',
        '--text-body--line-height':      '1.4',
        '--text-label':                  '21px',
        '--text-label--line-height':     '1.4',
        '--text-micro':                  '15px',
        '--text-micro--line-height':     '1.3',
        '--text-micro--letter-spacing':  '0.06em',
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: '"Geist", Inter, system-ui, sans-serif',
        fontFeatureSettings: '"ss01", "cv11"',
        WebkitFontSmoothing: 'antialiased',
        overflow: 'hidden',
        opacity: sceneOp,
        ...s,
      }}
    >
      {children}
    </div>
  );
}

// SceneHeader — eyebrow + title pinned to HEADER_Y.
// Absolutely positioned so it doesn't affect content flow.
function SceneHeader({ lt, eyebrow, title, titleNode }) {
  return (
    <div style={{
      position: 'absolute', top: HEADER_Y, left: 0, right: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      textAlign: 'center', pointerEvents: 'none',
    }}>
      <div style={fadeBlurUp(lt, 0, 0.4)}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </div>
      {titleNode ?? (title && (
        <div style={{ ...T.title1, fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.10, 0.5) }}>
          {title}
        </div>
      ))}
    </div>
  );
}

// ContentZone — centers content in the space below the header.
// top: CONTENT_TOP keeps it clear of the SceneHeader.
function ContentZone({ children, top = CONTENT_TOP, bottom = 60 }) {
  return (
    <div style={{
      position: 'absolute', top, bottom, left: 0, right: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      {children}
    </div>
  );
}

function Eyebrow({ children, style: s = {} }) {
  return (
    <div style={{
      ...T.micro,
      fontWeight: 700,
      letterSpacing: '0.16em',
      textTransform: 'uppercase',
      color: C.muted,
      ...s,
    }}>
      {children}
    </div>
  );
}

function PlatformTile({ platform, size = 96 }) {
  const bg     = platform.tileBg ?? platform.color;
  const filter = platform.nativeColors ? 'none' : LOGO_WHITE;
  return (
    <div style={{
      width: size, height: size,
      borderRadius: size * 0.22,
      background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 6px 28px ${bg}40`,
    }}>
      <img src={platform.logo} alt={platform.name}
        style={{ width: size * 0.55, height: size * 0.55, filter }} />
    </div>
  );
}

function LogoBadge({ platform, size = 22 }) {
  const bg     = platform.tileBg ?? platform.color;
  const filter = platform.nativeColors ? 'none' : LOGO_WHITE;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      width: size, height: size,
      borderRadius: size * 0.25,
      background: bg, flexShrink: 0,
    }}>
      <img src={platform.logo} alt=""
        style={{ width: size * 0.62, height: size * 0.62, filter }} />
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ExitWipe — top-to-bottom soft-edge wipe for scene transitions.
// ════════════════════════════════════════════════════════════════════════════
export function ExitWipe({ children }) {
  const { localTime: t, duration } = useSprite();
  const EXIT_DUR = 0.85;
  const exitT    = clamp((t - (duration - EXIT_DUR)) / EXIT_DUR, 0, 1);
  // Inclusive boundary — the next scene mounts at exactly t = duration - EXIT_DUR
  // (because of the wipe overlap), and we need the outgoing scene to be on top
  // (z-index 10) on that very frame, not one frame later. Otherwise the new
  // scene's atmosphere covers us at exactly t=27.00, giving a 1-frame white flash.
  const inExit   = t >= (duration - EXIT_DUR);

  const eased    = inExit ? Easing.easeInOutCubic(exitT) : 0;
  const SOFT     = 18;
  const edgeStart = eased * (100 + SOFT) - SOFT;
  const edgeEnd   = edgeStart + SOFT;
  const maskGrad  = `linear-gradient(to bottom, transparent ${edgeStart}%, black ${edgeEnd}%)`;
  const vBlur     = inExit ? Math.sin(eased * Math.PI) * 14 : 0;

  // Strategy: pre-build a stable compositing layer with translateZ(0) and
  // willChange, so when mask/filter activate during exit, the browser doesn't
  // have to create a new layer (which is what causes the 1-frame flash).
  // Mask is applied always (cheap; it's a CSS gradient, no offscreen buffer);
  // SVG-filter is applied only during exit (it forces an offscreen rasterization
  // that can show as white on first frame if the buffer isn't ready).
  return (
    <>
      {inExit && (
        <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden>
          <defs>
            <filter id="pt-exit-vblur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div style={{
        position: 'absolute', inset: 0,
        zIndex: inExit ? 10 : 'auto',
        WebkitMaskImage:  maskGrad,
        maskImage:        maskGrad,
        WebkitMaskSize:   '100% 100%', maskSize:  '100% 100%',
        WebkitMaskRepeat: 'no-repeat',  maskRepeat: 'no-repeat',
        filter:     vBlur > 0.1 ? 'url(#pt-exit-vblur)' : undefined,
        transform:  'translateZ(0)',          // force GPU layer always
        willChange: 'mask-image, transform',  // keep layer warm
        backfaceVisibility: 'hidden',
      }}>
        {children}
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Intro — intro-2 word-stagger. Gradient only on the hero word.
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Intro() {
  const { localTime: lt } = useSprite();

  const words = [
    { text: 'Prompt',  delay: 0.20 },
    { text: 'Tracker', delay: 0.44, gradient: true },
  ];

  function wordStyle(delay, gradient) {
    const t = clamp((lt - delay) / 0.65, 0, 1);
    const e = Easing.easeOutCubic(t);
    const blurPx = Math.max(0, (1 - e) * 10);
    const base = {
      opacity: e,
      transform: `translateY(${((1 - e) * 22).toFixed(2)}px)`,
      filter: `blur(${blurPx.toFixed(2)}px)`,
      display: 'inline-block',
      willChange: 'transform, filter, opacity',
    };
    return { ...base, color: gradient ? C.purple : C.fg };
  }

  const envOut = animate({ from: 1, to: 0, start: 3.5, end: 3.9, ease: Easing.easeInCubic })(lt);

  // ── Spotlight series label: 💡 morphs into "Spotlight" ──
  const LAMP_IN  = 0.28;
  const MORPH_AT = 0.95;

  const lampIn    = Easing.easeOutBack(clamp((lt - LAMP_IN) / 0.38, 0, 1));
  const morphP    = Easing.easeInOutCubic(clamp((lt - MORPH_AT) / 0.42, 0, 1));
  const lampOp    = Math.max(0, Math.min(1, lampIn) - morphP * 1.5);
  const lampScale = 1 + morphP * 0.55;
  const lampBlur  = morphP * 14;
  const swing     = lampIn > 0.85 && morphP < 0.05
    ? Math.sin((lt - LAMP_IN - 0.4) * 7.5) * Easing.easeOutCubic(clamp((lt - LAMP_IN - 0.3) / 0.4, 0, 1)) * 14
    : 0;
  const bloomOp = Math.sin(morphP * Math.PI) * 0.55;

  function letterP(i) {
    const dist  = Math.abs(i - 4);
    const delay = MORPH_AT + 0.06 + dist * 0.048;
    return Easing.easeOutExpo(clamp((lt - delay) / 0.36, 0, 1));
  }

  return (
    <SceneRoot>
      <div style={{ textAlign: 'center', opacity: envOut }}>

        {/* ── Spotlight series label ─────────────────────── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 32, height: 48, position: 'relative',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            fontSize: 24, fontWeight: 700, letterSpacing: '0.18em',
            textTransform: 'uppercase', color: C.muted,
            fontFamily: '"Geist", Inter, system-ui, sans-serif',
          }}>
            {'Spotlight'.split('').map((char, i) => {
              const lP = letterP(i);
              return (
                <span key={i} style={{
                  display: 'inline-block',
                  opacity: lP,
                  transform: `scale(${(0.68 + lP * 0.32).toFixed(3)})`,
                  filter: lP < 0.92 ? `blur(${((1 - lP) * 5).toFixed(1)}px)` : 'none',
                  willChange: 'opacity, transform, filter',
                }}>{char}</span>
              );
            })}
          </div>

          {bloomOp > 0.01 && (
            <div style={{
              position: 'absolute',
              left: '50%', top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 180, height: 64,
              borderRadius: '50%',
              background: `radial-gradient(ellipse, rgba(255,240,140,${bloomOp.toFixed(3)}) 0%, rgba(255,200,80,${(bloomOp * 0.35).toFixed(3)}) 45%, transparent 75%)`,
              pointerEvents: 'none',
            }} />
          )}

          {lampOp > 0.01 && (
            <div style={{
              position: 'absolute',
              left: '50%', top: '50%',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}>
              <span style={{
                display: 'inline-block', fontSize: 32,
                opacity: lampOp,
                transform: `scale(${lampScale.toFixed(3)}) rotate(${swing.toFixed(1)}deg)`,
                filter: [
                  lampBlur > 0.1 ? `blur(${lampBlur.toFixed(1)}px)` : '',
                  morphP > 0 ? `brightness(${(1 + morphP * 3).toFixed(2)})` : '',
                ].filter(Boolean).join(' ') || 'none',
                transformOrigin: 'center top',
                willChange: 'opacity, transform, filter',
              }}>💡</span>
            </div>
          )}
        </div>

        <div style={{ ...fadeBlurUp(lt, 0, 0.45), marginBottom: 36, display: 'flex', justifyContent: 'center' }}>
          <img src={mcp360Logo} alt="MCP360" style={{ height: 68, width: 'auto', display: 'block' }} />
        </div>

        <div style={{
          fontFamily: '"Geist", Inter, system-ui, sans-serif',
          fontSize: 132,
          fontWeight: 600,
          letterSpacing: '-0.045em',
          lineHeight: 1.0,
          display: 'flex', flexDirection: 'row',
          alignItems: 'center', gap: '0.18em',
        }}>
          {words.map(({ text, delay, gradient }) => (
            <span key={text} style={wordStyle(delay, gradient)}>{text}</span>
          ))}
        </div>

        <div style={{
          ...fadeBlurUp(lt, 0.80, 0.5),
          ...T.body,
          color: C.muted,
          marginTop: 32,
        }}>
          Compare · Rank · Optimize
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Problem — 4 → 8 s
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Problem() {
  const { localTime: lt } = useSprite();
  const audiences = ['Marketing Agencies', 'SaaS Companies', 'AI Consultants'];

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Challenge" />
      <ContentZone top={130}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ ...T.display, fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.10, 0.6), lineHeight: 1.1 }}>
            Which prompt
          </div>
          <div style={{ ...T.display, fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.26, 0.6), lineHeight: 1.1, marginBottom: 56 }}>
            performs best?
          </div>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
            {audiences.map((label, i) => (
              <div key={label} style={{
                ...fadeBlurUp(lt, 1.1 + i * 0.18, 0.4),
                ...T.body, padding: '12px 28px',
                border: `1px solid ${C.border}`, borderRadius: 9999,
                color: C.muted, background: C.card,
              }}>
                {label}
              </div>
            ))}
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ManualPain — 8 → 16 s (8 s, two pages)
//
// Page 1 (0–4 s):  "Test it across every platform"
//                  → script: "test the same prompt again and again, across
//                  OpenAI, Claude, Gemini, and more."
//
// Page 2 (4–8 s):  "Copy. Paste. Wait. Score. Compare."
//                  → script: "copying, pasting, waiting, scoring, and
//                  comparing by hand."
// ════════════════════════════════════════════════════════════════════════════

// Three pain cards mapped to the script: "copying, pasting, waiting,
// scoring, and comparing by hand." Five verbs grouped into three TiltCards.
const PAIN_CARDS = [
  { label: 'Copy + Paste', sub: 'into every tool' },
  { label: 'Wait + Score', sub: 'every response'  },
  { label: 'Compare',      sub: 'by hand'         },
];

export function Scene_ManualPain() {
  const { localTime: lt } = useSprite();

  // ── Page transitions ────────────────────────────────────────────────────
  const PAGE_SWAP = 4.0;
  const SWAP_DUR  = 0.45;

  // Page 1: enter 0→0.4s, exit at PAGE_SWAP
  const p1In  = Easing.easeOutCubic(clamp(lt / 0.40, 0, 1));
  const p1Out = Easing.easeInOutCubic(clamp((lt - (PAGE_SWAP - 0.10)) / SWAP_DUR, 0, 1));
  const p1Op  = p1In * (1 - p1Out);

  // Page 2: enter at PAGE_SWAP
  const p2In  = Easing.easeOutCubic(clamp((lt - PAGE_SWAP) / 0.45, 0, 1));
  const p2Op  = p2In;

  // Header swaps mid-scene too, so eyebrow + title cross-fade
  const headerEyebrow = lt < PAGE_SWAP ? 'The Manual Loop' : 'By Hand';
  const headerTitle   = lt < PAGE_SWAP
    ? 'Test it across every platform'
    : 'Copy. Paste. Wait. Score. Compare.';
  const headerKey = lt < PAGE_SWAP ? 'p1' : 'p2';

  // Per-platform copy-paste arrow (page 1)
  const arrowOp = Easing.easeOutCubic(clamp((lt - 1.20) / 0.5, 0, 1)) * (1 - p1Out);

  return (
    <SceneRoot>
      {/* Cross-fading header — re-rendered via key to retrigger fadeBlurUp */}
      <div key={headerKey} style={{
        position: 'absolute', top: HEADER_Y, left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        textAlign: 'center', pointerEvents: 'none',
        opacity: lt < PAGE_SWAP ? p1Op : p2Op,
      }}>
        <div style={fadeBlurUp(lt < PAGE_SWAP ? lt : (lt - PAGE_SWAP), 0, 0.4)}>
          <Eyebrow>{headerEyebrow}</Eyebrow>
        </div>
        <div style={{
          ...T.title1, fontWeight: 600, color: C.fg,
          ...fadeBlurUp(lt < PAGE_SWAP ? lt : (lt - PAGE_SWAP), 0.10, 0.5),
        }}>
          {headerTitle}
        </div>
      </div>

      <ContentZone>
        <div style={{ position: 'relative', width: 1500, height: 520, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>

          {/* ── PAGE 1 — Platform copy-paste flow ───────────────────────── */}
          {p1Op > 0.001 && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36,
              opacity: p1Op,
              transform: `translateY(${((1 - p1Op) * -10).toFixed(1)}px)`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center' }}>
                {PLATFORMS.map((p, i) => (
                  <React.Fragment key={p.key}>
                    <div style={fadeBlurUp(lt, 0.30 + i * 0.20, 0.4)}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
                        <PlatformTile platform={p} size={130} />
                        <span style={{ ...T.body, fontWeight: 600, color: C.fg }}>{p.name}</span>
                      </div>
                    </div>
                    {i < 2 && (
                      <div style={{
                        width: 130, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', gap: 5,
                        opacity: arrowOp, transform: `translateX(${((1 - arrowOp) * 12).toFixed(1)}px)`,
                      }}>
                        <span style={{ ...T.micro, letterSpacing: '0.10em', color: C.muted, textTransform: 'uppercase' }}>copy · paste</span>
                        <span style={{ fontSize: 22, color: C.muted }}>→</span>
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
              <div style={{ ...fadeBlurUp(lt, 1.7, 0.45), ...T.body, color: C.muted, fontWeight: 500 }}>
                Same prompt. Run after run.
              </div>
            </div>
          )}

          {/* ── PAGE 2 — Three pain cards (TiltCard, script verbs) ──── */}
          {p2Op > 0.001 && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 44,
              opacity: p2Op,
              transform: `translateY(${((1 - p2Op) * 10).toFixed(1)}px)`,
            }}>
              <div style={{ display: 'flex', gap: 20 }}>
                {PAIN_CARDS.map(({ label, sub }, i) => {
                  // lt2 is the page-2 local time so TiltCard timing is consistent
                  const lt2 = lt - PAGE_SWAP;
                  const d   = 0.20 + i * 0.16;
                  return (
                    <div key={label} style={fadeBlurUp(lt2, d, 0.4)}>
                      <TiltCard lt={lt2} delay={d + 0.4} rotX={13} rotY={i === 0 ? -4 : i === 2 ? 4 : 0} origin="bottom center" holdDur={2.2}>
                        <div style={{
                          padding: '22px 40px', background: C.card,
                          border: `1px solid ${C.border}`, borderRadius: 16, textAlign: 'center',
                        }}>
                          <div style={{ ...T.title2, fontWeight: 700, color: C.fg }}>{label}</div>
                          <div style={{ ...T.label, color: C.muted, marginTop: 6 }}>{sub}</div>
                        </div>
                      </TiltCard>
                    </div>
                  );
                })}
              </div>
              <div style={{
                ...fadeBlurUp(lt - PAGE_SWAP, 1.4, 0.45),
                ...T.body, color: C.muted, fontWeight: 500,
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.muted, opacity: 0.6 }} />
                <span>Hours per prompt. By hand.</span>
              </div>
            </div>
          )}
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_AskMCP360 — type-on → mini agent → morph-expand canvas → routes
// ════════════════════════════════════════════════════════════════════════════
const QUESTION = 'Compare our top 3 customer support prompts across ChatGPT, Claude, and Gemini. Which ranks highest?';
const ASK_STATUSES = ['Searching', 'Fetching prompts', 'Scanning responses'];

// Cubic bezier point at t∈[0,1]
function bezierPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const tt = t * t, uu = u * u;
  const uuu = uu * u, ttt = tt * t;
  return [
    uuu*p0[0] + 3*uu*t*p1[0] + 3*u*tt*p2[0] + ttt*p3[0],
    uuu*p0[1] + 3*uu*t*p1[1] + 3*u*tt*p2[1] + ttt*p3[1],
  ];
}

function SearchIcon({ size = 14, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>
    </svg>
  );
}
function SendIcon({ size = 13, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>
    </svg>
  );
}
function RefreshIcon({ size = 14, color = 'currentColor', spin = 0 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" style={{ transform: `rotate(${spin.toFixed(1)}deg)`, transformOrigin: 'center' }}>
      <path d="M21 12a9 9 0 1 1-3-6.7"/>
      <path d="M21 4v5h-5"/>
    </svg>
  );
}
function WaveformIcon({ size = 14, color = 'currentColor', t = 0 }) {
  // 5 bars whose heights breathe over time
  const bars = [0, 1, 2, 3, 4].map(i => {
    const phase = t * 4 + i * 0.7;
    const h = 4 + (0.5 + 0.5 * Math.sin(phase)) * 12;
    return { x: 4 + i * 4, h };
  });
  return (
    <svg width={size + 4} height={size} viewBox={`0 0 24 18`} fill="none">
      {bars.map((b, i) => (
        <rect key={i} x={b.x} y={(18 - b.h) / 2} width={2.4} height={b.h} rx={1.2} fill={color} />
      ))}
    </svg>
  );
}

export function Scene_AskMCP360() {
  const { localTime: lt } = useSprite();

  // ── Phase timing ──────────────────────────────────────────────────────
  const T_TEAM      = 0.05;
  const T_TYPE      = 0.20;
  const T_TYPE_END  = 1.20;
  const T_MINI      = 1.30;            // pill pops in
  const T_MORPH     = 1.80;            // pill begins growing into full canvas
  const MORPH_DUR   = 0.65;
  const T_MORPH_END = T_MORPH + MORPH_DUR;
  const T_SEARCH    = T_MORPH_END - 0.10;
  const T_HUB       = T_MORPH_END + 0.05;
  const T_PATHS     = T_MORPH_END + 0.15;
  const T_PLATS     = T_MORPH_END + 0.20;
  const T_PACKETS   = T_MORPH_END + 0.55;
  const T_ACTIVITY  = T_MORPH_END + 0.65;

  // ── Typing ────────────────────────────────────────────────────────────
  const typeP    = clamp((lt - T_TYPE) / (T_TYPE_END - T_TYPE), 0, 1);
  const visChars = Math.floor(typeP * QUESTION.length);
  const showCursor = lt >= T_TYPE && lt < T_MORPH + 0.15;
  const cursorOn   = Math.sin(lt * 7) > 0;

  // ── Card pop-in (small pill) + size-morph (small → large) ────────────
  const popE   = Easing.easeOutCubic(clamp((lt - T_MINI)  / 0.35, 0, 1));
  const morphP = Easing.easeInOutCubic(clamp((lt - T_MORPH) / MORPH_DUR, 0, 1));

  // Card dimensions (interpolated between pill state and canvas state)
  const MINI_W = 400, MINI_H = 86;
  const FULL_W = 1240, FULL_H = 600;
  const W = MINI_W + (FULL_W - MINI_W) * morphP;
  const H = MINI_H + (FULL_H - MINI_H) * morphP;

  // Inside cross-fades during morph
  const statusFade = 1 - clamp(morphP / 0.4, 0, 1);
  const liveBadge  = clamp((morphP - 0.50) / 0.30, 0, 1);

  // Hub + paths
  const hubE     = Easing.easeOutCubic(clamp((lt - T_HUB) / 0.40, 0, 1));
  const hubPulse = 0.5 + 0.5 * Math.sin((lt - T_HUB) * 2.4);

  // ── Geometry (within diagram SVG) ─────────────────────────────────────
  const VW = 1184;
  const VH = 360;
  const HUB    = { x: 545, y: VH / 2 };
  const SEARCH = { x: 175, y: VH / 2 };
  const PLATS  = [
    { x: 875, y:  46 },
    { x: 875, y: 154 },
    { x: 875, y: 262 },
  ];
  const CARD_W = 290, CARD_H = 64;

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="A Better Way" title="Just ask MCP360" />
      <ContentZone top={188} bottom={28}>
        <div style={{ width: 1240, display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* ── TEAM question with type-on ──────────────────────────────── */}
          <div style={{ ...fadeBlurUp(lt, T_TEAM, 0.4), padding: '0 6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 22, height: 22, borderRadius: 6, background: 'hsl(var(--muted) / 0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="4" fill="currentColor" opacity="0.65"/>
                  <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" opacity="0.65"/>
                </svg>
              </div>
              <span style={{ ...T.micro, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.muted, fontWeight: 700 }}>Team</span>
            </div>
            <div style={{ fontSize: 26, lineHeight: 1.32, color: C.fg, fontWeight: 500, maxWidth: 980, minHeight: '2.6em' }}>
              {QUESTION.slice(0, visChars)}
              {showCursor && (
                <span style={{ opacity: cursorOn ? 1 : 0, color: C.purple, fontWeight: 300, marginLeft: 2 }}>|</span>
              )}
            </div>
          </div>

          {/* ── ONE morphing card: pill → full canvas ──────────────────── */}
          <div style={{
            width:  W,
            height: H,
            opacity: popE,
            // Combine pop-in scale and morph identity into one expression so the
            // transform never toggles between value↔'none' (avoids layer flip).
            transform: `scale(${(morphP > 0.001 ? 1 : (0.88 + popE * 0.12)).toFixed(3)})`,
            transformOrigin: 'top left',
            background: C.card,
            border: `1px solid hsla(265, 100%, 56%, ${(0.18 + morphP * 0.10).toFixed(2)})`,
            borderRadius: 14 + morphP * 8,
            padding: '20px 28px',
            overflow: 'hidden',
            boxShadow: `0 ${(6 + morphP * 8).toFixed(0)}px ${(20 + morphP * 22).toFixed(0)}px rgba(131,29,255,${(0.06 + morphP * 0.02).toFixed(3)})`,
            position: 'relative',
          }}>
            {/* Header row — always visible */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 12,
              marginBottom: (4 + morphP * 10).toFixed(0) + 'px',
            }}>
              <img src={mcp360Symbol} alt="MCP360" style={{ width: 38, height: 38, display: 'block', flexShrink: 0 }} />
              <span style={{ ...T.micro, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.fg, fontWeight: 700 }}>MCP360 Agent</span>
              {liveBadge > 0.01 && (
                <div style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '3px 10px',
                  background: 'hsla(150, 65%, 45%, 0.12)',
                  border: '1px solid hsla(150, 60%, 40%, 0.30)',
                  borderRadius: 999,
                  opacity: liveBadge,
                  transform: `scale(${(0.9 + liveBadge * 0.1).toFixed(2)})`,
                }}>
                  <span style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: 'hsl(150, 65%, 42%)',
                    boxShadow: `0 0 ${(4 + (0.5 + 0.5 * Math.sin(lt * 3)) * 6).toFixed(0)}px hsla(150, 70%, 45%, 0.7)`,
                  }} />
                  <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.10em', color: 'hsl(150, 65%, 30%)' }}>LIVE</span>
                </div>
              )}
            </div>

            {/* Status line — visible only in pill state, collapses as it morphs */}
            <div style={{
              opacity: statusFade,
              height: (22 * statusFade).toFixed(1) + 'px',
              overflow: 'hidden',
              marginLeft: 50,
              marginTop: -2,
              ...T.label, color: C.fg, fontWeight: 500,
              display: 'flex', alignItems: 'center',
            }}>
              Running live comparison
              <LoadingDots lt={lt} delay={T_MINI + 0.25} />
            </div>

            {/* ── Diagram (fixed full-state size; clipped while card is small) ── */}
            <div style={{ position: 'relative', width: VW, height: VH }}>
              <svg
                width={VW} height={VH} viewBox={`0 0 ${VW} ${VH}`}
                style={{ position: 'absolute', inset: 0, overflow: 'visible' }}
              >
                {PLATS.map((pp, i) => {
                  const pColor = PLATFORMS[i].color;
                  const pathE = Easing.easeOutCubic(clamp((lt - T_PATHS - i * 0.08) / 0.55, 0, 1));
                  const start = [HUB.x + 50, HUB.y];
                  const end   = [pp.x - 6,  pp.y + CARD_H / 2];
                  const cp1   = [HUB.x + 200, HUB.y];
                  const cp2   = [pp.x - 180,  pp.y + CARD_H / 2];
                  const d = `M${start[0]},${start[1]} C${cp1[0]},${cp1[1]} ${cp2[0]},${cp2[1]} ${end[0]},${end[1]}`;

                  // Per-platform colored packet — staggered loop
                  const tt = lt - T_PACKETS - i * 0.30;
                  let pk = null;
                  if (tt > 0) {
                    const cyc = (tt % 1.5) / 1.5;
                    const [px, py] = bezierPoint(start, cp1, cp2, end, cyc);
                    const fade = cyc < 0.1 ? cyc / 0.1 : (cyc > 0.9 ? (1 - cyc) / 0.1 : 1);
                    pk = (
                      <g style={{ opacity: fade }}>
                        <circle cx={px} cy={py} r={11} fill="none" stroke={pColor} strokeWidth={1.2} opacity={0.32} />
                        <circle cx={px} cy={py} r={5} fill={pColor} opacity={0.92} />
                      </g>
                    );
                  }

                  return (
                    <g key={i} style={{ opacity: pathE }}>
                      <path d={d} fill="none"
                        stroke={`${pColor}80`}
                        strokeWidth={1.5}
                        strokeDasharray="4 6"
                        strokeLinecap="round"
                      />
                      {pk}
                    </g>
                  );
                })}
              </svg>

              {/* Search bar pill */}
              <div style={{
                position: 'absolute', left: SEARCH.x - 165, top: SEARCH.y - 22,
                width: 330, height: 44,
                background: 'hsla(265, 100%, 56%, 0.07)',
                border: '1px solid hsla(265, 100%, 56%, 0.22)',
                borderRadius: 12,
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '0 14px',
                opacity: clamp((lt - T_SEARCH) / 0.4, 0, 1),
                transform: `scale(${(0.94 + clamp((lt - T_SEARCH) / 0.4, 0, 1) * 0.06).toFixed(3)})`,
                transformOrigin: 'center',
              }}>
                <SearchIcon size={15} color="var(--mcp-purple)" />
                <span style={{ ...T.label, color: C.fg, fontWeight: 500 }}>Comparing top 3 customer support prompts</span>
              </div>

              {/* Hub with MCP360 label below */}
              <div style={{
                position: 'absolute', left: HUB.x - 50, top: HUB.y - 50,
                width: 100, height: 100,
                opacity: hubE,
                transform: `scale(${(0.6 + hubE * 0.4).toFixed(3)})`,
                transformOrigin: 'center',
              }}>
                <div style={{
                  position: 'absolute', inset: -14,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, hsla(265, 100%, 56%, ${(0.18 + hubPulse * 0.14).toFixed(2)}) 0%, transparent 60%)`,
                }} />
                <div style={{
                  position: 'absolute', inset: 4,
                  borderRadius: '50%',
                  border: `1.5px dashed hsla(265, 100%, 56%, ${(0.30 + hubPulse * 0.18).toFixed(2)})`,
                }} />
                <img src={mcp360Symbol} alt="MCP360" style={{
                  position: 'absolute', inset: 18,
                  width: 64, height: 64, display: 'block',
                  filter: `drop-shadow(0 4px 22px hsla(265, 100%, 56%, ${(0.45 + hubPulse * 0.25).toFixed(2)}))`,
                }} />
                <div style={{
                  position: 'absolute', bottom: -22, left: '50%', transform: 'translateX(-50%)',
                  fontSize: 10, fontWeight: 700, color: C.muted, letterSpacing: '0.12em',
                  whiteSpace: 'nowrap',
                }}>MCP360</div>
              </div>

              {/* Platform cards */}
              {PLATFORMS.map((p, i) => {
                const pp = PLATS[i];
                const platE = Easing.easeOutCubic(clamp((lt - T_PLATS - i * 0.10) / 0.45, 0, 1));
                const pulseT = (lt - T_PACKETS) * 1.6 + i * 0.4;
                const pulse  = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(pulseT));
                return (
                  <div key={p.key} style={{
                    position: 'absolute',
                    left:  pp.x,
                    top:   pp.y,
                    width: CARD_W,
                    height: CARD_H,
                    opacity: platE,
                    transform: `translateX(${((1 - platE) * 22).toFixed(1)}px)`,
                    background: C.card,
                    border: `1px solid hsl(var(--border))`,
                    borderRadius: 12,
                    padding: '0 14px',
                    display: 'flex', alignItems: 'center', gap: 12,
                    boxShadow: `0 6px 16px rgba(0,0,0,0.04)`,
                  }}>
                    <PlatformTile platform={p} size={42} />
                    <div style={{ display: 'flex', flexDirection: 'column', flex: 1, gap: 2, minWidth: 0 }}>
                      <div style={{ ...T.label, fontWeight: 700, color: C.fg }}>{p.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <span style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>{ASK_STATUSES[i]}</span>
                        <LoadingDots lt={lt} delay={T_PLATS + i * 0.10 + 0.30} />
                      </div>
                    </div>
                    <div style={{
                      width: 14, height: 14, borderRadius: '50%',
                      background: p.color,
                      boxShadow: `0 0 ${(8 + pulse * 14).toFixed(0)}px ${p.color}`,
                      opacity: 0.7 + pulse * 0.3,
                      flexShrink: 0,
                    }} />
                  </div>
                );
              })}
            </div>

            {/* ── Live activity strip ─────────────────────────────────── */}
            <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {[
                  { key: 'send',    label: 'Prompt A sent',   color: C.purple,            icon: 'send' },
                  { key: 'claude',  label: 'Claude checking', color: PLATFORMS[1].color,  icon: 'refresh' },
                  { key: 'gemini',  label: 'Gemini loading',  color: PLATFORMS[2].color,  icon: 'refresh' },
                  { key: 'chatgpt', label: 'ChatGPT parsing', color: PLATFORMS[0].color,  icon: 'refresh' },
                ].map((chip, i) => {
                  const t = clamp((lt - (T_ACTIVITY + 0.08 + i * 0.07)) / 0.4, 0, 1);
                  const e = Easing.easeOutCubic(t);
                  const spin = chip.icon === 'refresh' ? lt * 200 : 0;
                  return (
                    <div key={chip.key} style={{
                      opacity: e,
                      transform: `translateY(${((1 - e) * 8).toFixed(1)}px)`,
                      display: 'flex', alignItems: 'center', gap: 8,
                      background: C.card,
                      border: '1px solid hsl(var(--border))',
                      borderRadius: 999,
                      padding: '6px 14px',
                      boxShadow: '0 2px 6px rgba(0,0,0,0.02)',
                    }}>
                      {chip.icon === 'send'
                        ? <SendIcon size={13} color={chip.color} />
                        : <RefreshIcon size={14} color={chip.color} spin={spin} />}
                      <span style={{ ...T.label, color: C.fg, fontWeight: 500 }}>{chip.label}</span>
                      <LoadingDots lt={lt} delay={T_ACTIVITY + 0.08 + i * 0.07 + 0.3} />
                    </div>
                  );
                })}
              </div>
              <div style={{
                ...fadeBlurUp(lt, T_ACTIVITY + 0.55, 0.4),
                marginTop: 4,
                padding: '10px 0',
                background: 'hsla(265, 100%, 56%, 0.04)',
                border: '1px solid hsla(265, 100%, 56%, 0.10)',
                borderRadius: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              }}>
                <WaveformIcon size={16} color="var(--mcp-purple)" t={lt} />
                <span style={{ fontSize: 13, color: C.muted, fontWeight: 500 }}>Results compiling — No final ranking yet</span>
              </div>
            </div>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Demo — full-bleed product demo video, no frame.
// Video fills the canvas with object-fit:cover so the recording's own
// background becomes the scene background — looks like one surface.
// VIDEO_OFFSET lets you choose which second of the source to start from.
// ════════════════════════════════════════════════════════════════════════════
const VIDEO_OFFSET = 0; // video is pre-trimmed — no offset needed
const IS_HEADLESS = new URLSearchParams(window.location.search).get('kc') === '1';

export function Scene_Demo() {
  const { localTime: lt } = useSprite();
  const videoRef = React.useRef(null);

  React.useLayoutEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const target = VIDEO_OFFSET + lt;
    if (IS_HEADLESS) {
      // Export mode: always seek to exact frame, never let the video free-run
      if (v.paused === false) v.pause();
      v.currentTime = target;
    } else {
      const drift = Math.abs(v.currentTime - target);
      if (drift > 0.5) {
        v.currentTime = target;
      } else if (v.paused && target < (v.duration || Infinity) - 0.1) {
        v.play().catch(() => {});
      }
    }
  });

  // Video: PT_demo.mp4, 1594×990 (≈16:10, no sidebars to crop).
  // Container matches the video aspect closely so objectFit:cover only
  // trims a few pixels of overscan — safe to use objectPosition:'center'.
  const VW = 1280;
  const VH = 800;

  return (
    <SceneRoot style={{ background: '#1D1D1D' }}>
      <div style={{
        ...fadeBlurUp(lt, 0, 0.35),
        width: VW, height: VH,
        borderRadius: 16,
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        <video
          ref={videoRef}
          src="/videos/PT_demo_speedup.mp4"
          muted
          autoPlay
          playsInline
          preload="auto"
          style={{
            width: '100%', height: '100%', display: 'block',
            objectFit: 'cover',
            objectPosition: 'center',
          }}
        />
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ParallelExec — (shifted after demo scene)
// ════════════════════════════════════════════════════════════════════════════
const HUB      = { x: 480, y: 230 };
const NODE_POS = [
  { x:  80, y:  50 },   // top-left  — ChatGPT
  { x: 480, y:  20 },   // top-center — Claude
  { x: 880, y:  50 },   // top-right  — Perplexity
  { x: 100, y: 420 },   // bottom-left — Grok
  { x: 860, y: 420 },   // bottom-right — Gemini
];

export function Scene_ParallelExec() {
  const { localTime: lt } = useSprite();

  const hubE  = Easing.easeOutBack(clamp(lt / 0.65, 0, 1));
  const tagOp = animate({ from: 0, to: 1, start: 4.0, end: 4.7, ease: Easing.easeOutCubic })(lt);
  const tagTy = (1 - tagOp) * 20;

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Parallel Execution" />
      <ContentZone>
        <div style={{ position: 'relative', width: 960, height: 460 }}>
          <svg viewBox="0 0 960 560"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
            {PLATFORMS_ALL.map((p, i) => {
              const nd  = NODE_POS[i];
              const ap  = Easing.easeInOutCubic(clamp((lt - 0.60 - i * 0.15) / 1.0, 0, 1));
              const glowOp = 0.35 + 0.25 * Math.sin(Math.max(0, lt - 2.5) * 2.2 + i * 1.2);
              return (
                <line key={p.key}
                  x1={HUB.x} y1={HUB.y}
                  x2={HUB.x + (nd.x - HUB.x) * ap}
                  y2={HUB.y + (nd.y - HUB.y) * ap}
                  stroke={p.color} strokeWidth={2}
                  strokeDasharray="7 4"
                  opacity={ap * (lt > 2 ? glowOp : 0.4)}
                />
              );
            })}
          </svg>

          {/* MCP360 hub */}
          <div style={{
            position: 'absolute', left: HUB.x, top: HUB.y,
            transform: `translate(-50%, -50%) scale(${Math.max(0, hubE)})`,
            opacity: Math.min(hubE, 1),
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
            zIndex: 2,
          }}>
            <div style={{
              width: 110, height: 110, borderRadius: 26,
              background: 'hsl(var(--card))',
              border: '2px solid rgba(131,29,255,0.35)',
              boxShadow: '0 0 48px rgba(131,29,255,0.18)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <img src={mcp360Symbol} alt="MCP360"
                style={{ width: 66, height: 66 }} />
            </div>
            <img src={mcp360Logo} alt="MCP360" style={{ height: 36, width: 'auto', display: 'block' }} />
          </div>

          {/* Platform nodes */}
          {PLATFORMS_ALL.map((p, i) => {
            const nd = NODE_POS[i];
            const ne = Easing.easeOutBack(clamp((lt - 1.3 - i * 0.18) / 0.55, 0, 1));
            return (
              <div key={p.key} style={{
                position: 'absolute', left: nd.x, top: nd.y,
                transform: `translate(-50%, -50%) scale(${Math.max(0, ne)})`,
                opacity: clamp(ne, 0, 1),
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
              }}>
                <PlatformTile platform={p} size={80} />
                <span style={{ ...T.label, fontWeight: 600, color: C.fg }}>{p.name}</span>
              </div>
            );
          })}
        </div>
      </ContentZone>

      <div style={{
        position: 'absolute', bottom: 52, left: '50%',
        transform: `translateX(-50%) translateY(${tagTy}px)`,
        opacity: tagOp, whiteSpace: 'nowrap',
      }}>
        <span style={{ ...T.title1, fontWeight: 600, color: C.fg }}>All platforms. Simultaneously.</span>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ResponseEval — comparison matrix with sparklines + summary footer
// ════════════════════════════════════════════════════════════════════════════
const PROMPTS = [
  {
    label: 'Prompt A',
    desc:  'Creative storytelling\nwith rich detail',
    icon:  'pen',
    tint:  '#10A37F',
    scores: {
      chatgpt: { v: 82, note: 'Strong narrative flow and depth.\nEngaging and vivid responses.', spark: [40, 50, 48, 60, 68, 75, 82] },
      claude:  { v: 92, note: 'Excellent depth and nuance.\nHighly coherent and engaging.',      spark: [55, 65, 70, 78, 82, 88, 92] },
      gemini:  { v: 78, note: 'Good creativity and structure.\nEngaging with room to expand.',   spark: [40, 48, 55, 62, 68, 72, 78] },
    },
  },
  {
    label: 'Prompt B',
    desc:  'Factual accuracy\nand clarity',
    icon:  'bulb',
    tint:  '#D4703C',
    scores: {
      chatgpt: { v: 75, note: 'Generally accurate and clear.\nMinor gaps in detail.',     spark: [40, 48, 55, 60, 65, 70, 75] },
      claude:  { v: 84, note: 'Very accurate and well-sourced.\nClear and trustworthy.',   spark: [48, 56, 62, 68, 75, 80, 84] },
      gemini:  { v: 70, note: 'Mostly accurate with good clarity.\nSome nuance missed.',   spark: [38, 45, 50, 55, 60, 65, 70] },
    },
  },
  {
    label: 'Prompt C',
    desc:  'Problem solving\nand reasoning',
    icon:  'chart',
    tint:  '#4285F4',
    scores: {
      chatgpt: { v: 68, note: 'Solid approach and logic.\nCould be more thorough.',      spark: [32, 40, 45, 52, 58, 62, 68] },
      claude:  { v: 76, note: 'Thoughtful reasoning.\nWell-structured solutions.',        spark: [40, 48, 55, 60, 65, 70, 76] },
      gemini:  { v: 65, note: 'Good attempt and structure.\nNeeds deeper analysis.',      spark: [30, 38, 44, 50, 55, 60, 65] },
    },
  },
];

const WINNER = { row: 0, col: 'claude' }; // Prompt A × Claude → 92

function Sparkline({ values, color, progress, width = 150, height = 38 }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => [
    (i / (values.length - 1)) * width,
    height - ((v - min) / range) * (height - 4) - 2,
  ]);
  const d = pts.reduce((acc, [x, y], i) => acc + (i ? ` L${x.toFixed(1)},${y.toFixed(1)}` : `M${x.toFixed(1)},${y.toFixed(1)}`), '');
  const len = pts.slice(1).reduce((acc, [x, y], i) => {
    const [px, py] = pts[i];
    return acc + Math.hypot(x - px, y - py);
  }, 0);
  const draw = clamp(progress, 0, 1);
  const [endX, endY] = pts[pts.length - 1];

  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      <path
        d={d} fill="none" stroke={color} strokeWidth={2}
        strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={(1 - draw) * len}
      />
      <circle cx={endX} cy={endY} r={3} fill={color} opacity={draw > 0.95 ? 1 : 0} />
    </svg>
  );
}

function PromptIcon({ kind, size = 22, color = 'currentColor' }) {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const ic = {
    pen:   <path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z"/>,
    bulb:  <><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/></>,
    chart: <><path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M7 16V8"/><path d="M12 16V12"/><path d="M17 16V4"/></>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}>{ic[kind]}</svg>;
}

function StatIcon({ kind, size = 22, color = 'currentColor' }) {
  const s = { fill: 'none', stroke: color, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  const ic = {
    trophy: <><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21 1.18.54 2.03 2.03 2.03 3.79"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></>,
    shield: <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>,
    pulse:  <path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.5.5 0 0 1-.96 0L9.68 3.18a.5.5 0 0 0-.96 0l-2.35 8.36A2 2 0 0 1 4.44 13H2"/>,
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" {...s}>{ic[kind]}</svg>;
}

function StarIcon({ size = 12, color = '#fff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color}>
      <path d="M11.52 2.3a.53.53 0 0 1 .95 0l2.31 4.68a2.12 2.12 0 0 0 1.6 1.16l5.16.76a.53.53 0 0 1 .3.9l-3.74 3.64a2.12 2.12 0 0 0-.61 1.88l.88 5.14a.53.53 0 0 1-.77.56l-4.62-2.43a2.12 2.12 0 0 0-1.97 0L6.4 21.01a.53.53 0 0 1-.77-.56l.88-5.14a2.12 2.12 0 0 0-.61-1.88L2.16 9.8a.53.53 0 0 1 .3-.91l5.16-.75a2.12 2.12 0 0 0 1.6-1.16z"/>
    </svg>
  );
}

export function Scene_ResponseEval() {
  const { localTime: lt } = useSprite();
  // Subtle ambient breathing on the main card shadow
  const breathe = 0.5 + 0.5 * Math.sin(lt * 1.1);

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Comparing Response Quality" title="Metrics across all platforms" />
      <ContentZone>
        <div style={{ width: 1560 }}>
          <div style={{
            ...fadeBlurUp(lt, 0.18, 0.45),
            background: C.card,
            border: `1px solid ${C.border}`,
            borderRadius: 22,
            padding: '26px 32px 24px',
            boxShadow: `0 ${(8 + breathe * 6).toFixed(0)}px ${(36 + breathe * 18).toFixed(0)}px rgba(0,0,0,0.06)`,
          }}>
            {/* ── Column headers ──────────────────────────────────────────── */}
            <div style={{
              display: 'grid', gridTemplateColumns: '270px repeat(3, 1fr)',
              columnGap: 24, paddingBottom: 14,
            }}>
              <div />
              {PLATFORMS.map((p, i) => {
                const t = clamp((lt - (0.30 + i * 0.08)) / 0.45, 0, 1);
                const e = Easing.easeOutCubic(t);
                return (
                  <div key={p.key} style={{
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                    opacity: e,
                    transform: `translateX(${(1 - e) * -28}px)`,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <LogoBadge platform={p} size={26} />
                      <span style={{ ...T.body, fontWeight: 600, color: C.fg }}>{p.name}</span>
                    </div>
                    <div style={{ width: 64, height: 2, borderRadius: 2, background: p.color }} />
                  </div>
                );
              })}
            </div>

            {/* ── Rows ─────────────────────────────────────────────────────── */}
            {PROMPTS.map((row, ri) => {
              const rowDelay = 0.55 + ri * 0.18;
              const rE      = Easing.easeOutCubic(clamp((lt - rowDelay)         / 0.5,  0, 1));
              const drawT   = Easing.easeOutCubic(clamp((lt - rowDelay - 0.15) / 0.85, 0, 1));
              const countT  = Easing.easeOutCubic(clamp((lt - rowDelay - 0.10) / 0.7,  0, 1));

              return (
                <div key={row.label} style={{
                  opacity:   rE,
                  transform: `translateY(${(1 - rE) * 12}px)`,
                  display: 'grid', gridTemplateColumns: '270px repeat(3, 1fr)',
                  columnGap: 24, padding: '16px 0',
                  borderTop: ri > 0 ? `1px solid hsl(var(--border) / 0.55)` : 'none',
                }}>
                  {/* Prompt label */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{
                      width: 46, height: 46, borderRadius: 12,
                      background: `${row.tint}1A`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <PromptIcon kind={row.icon} size={22} color={row.tint} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <div style={{ ...T.body, fontWeight: 700, color: C.fg }}>{row.label}</div>
                      <div style={{
                        fontSize: 13, lineHeight: 1.35, color: C.muted,
                        whiteSpace: 'pre-line', fontWeight: 500,
                      }}>{row.desc}</div>
                    </div>
                  </div>

                  {/* Score cells */}
                  {PLATFORMS.map(p => {
                    const cell     = row.scores[p.key];
                    const isWinner = ri === WINNER.row && p.key === WINNER.col;

                    // Pulse cycle for winner cell — soft glow + scale breath
                    const pulseStart = rowDelay + 0.95;
                    const pulseT     = Math.max(0, lt - pulseStart);
                    const pulse      = isWinner ? (0.5 + 0.5 * Math.sin(pulseT * 2.0 - Math.PI / 2)) : 0;
                    const badgeIn    = clamp((lt - rowDelay - 0.55) / 0.4, 0, 1);

                    return (
                      <div key={p.key} style={{
                        position: 'relative',
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: isWinner ? 'hsla(265, 100%, 56%, 0.04)' : 'transparent',
                        border:     isWinner ? `1.5px solid hsla(265, 100%, 56%, ${(0.35 + pulse * 0.30).toFixed(2)})` : '1.5px solid transparent',
                        boxShadow:  isWinner ? `0 0 ${(18 + pulse * 26).toFixed(0)}px hsla(265, 100%, 56%, ${(0.14 + pulse * 0.22).toFixed(2)})` : 'none',
                        transition: 'none',
                      }}>
                        {/* BEST badge */}
                        {isWinner && (
                          <div style={{
                            position: 'absolute', top: -11, right: 12,
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            padding: '4px 9px',
                            background: 'var(--mcp-purple)',
                            color: '#fff',
                            borderRadius: 6,
                            fontSize: 11,
                            fontWeight: 700,
                            letterSpacing: '0.10em',
                            opacity: badgeIn,
                            transform: `scale(${(0.86 + badgeIn * 0.14).toFixed(3)})`,
                            transformOrigin: 'center',
                            boxShadow: '0 4px 14px rgba(131,29,255,0.35)',
                          }}>
                            <StarIcon size={11} color="#fff" />
                            BEST
                          </div>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          {/* Score chip */}
                          <div style={{
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                            minWidth: 58, height: 36,
                            padding: '0 10px',
                            borderRadius: 8,
                            background: `${p.color}1A`,
                            color: p.color,
                            fontFamily: '"Geist Mono", monospace',
                            fontWeight: 700,
                            fontSize: 22,
                            letterSpacing: '-0.02em',
                            tabularNums: true,
                          }}>
                            {Math.round(cell.v * countT)}
                          </div>
                          <Sparkline values={cell.spark} color={p.color} progress={drawT} width={150} height={38} />
                        </div>

                        <div style={{
                          marginTop: 8,
                          fontSize: 13, lineHeight: 1.4,
                          color: C.muted,
                          whiteSpace: 'pre-line',
                          fontWeight: 500,
                        }}>{cell.note}</div>
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* ── Footer summary ──────────────────────────────────────────── */}
            <div style={{
              ...fadeBlurUp(lt, 1.85, 0.5),
              marginTop: 14,
              padding: '18px 22px',
              background: 'hsla(265, 100%, 56%, 0.04)',
              border: '1px solid hsla(265, 100%, 56%, 0.18)',
              borderRadius: 14,
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              columnGap: 22,
            }}>
              {[
                { icon: 'trophy', label: 'Best overall platform', value: 'Claude',   sub: 'Highest average score' },
                { icon: 'shield', label: 'Confidence',            value: 'High',     sub: '82% confidence' },
                { icon: 'pulse',  label: 'Comparison status',     value: 'Complete', sub: '3 prompts  •  3 platforms' },
              ].map((s, i) => {
                const t = clamp((lt - (1.95 + i * 0.08)) / 0.45, 0, 1);
                const e = Easing.easeOutCubic(t);
                return (
                  <div key={s.label} style={{
                    display: 'flex', alignItems: 'center', gap: 14,
                    opacity: e,
                    transform: `translateY(${(1 - e) * 10}px)`,
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 11,
                      background: 'hsla(265, 100%, 56%, 0.10)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      flexShrink: 0,
                    }}>
                      <StatIcon kind={s.icon} size={22} color={C.purple} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 600, color: C.muted, letterSpacing: '0.02em' }}>{s.label}</div>
                      <div style={{ ...T.body, fontWeight: 700, color: C.fg, lineHeight: 1.15 }}>{s.value}</div>
                      <div style={{ fontSize: 12, color: C.purple, fontWeight: 500 }}>{s.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Ranking — 26 → 30 s
// ════════════════════════════════════════════════════════════════════════════
const RANKINGS = [
  { rank: 1, prompt: 'Prompt A', platform: 'Claude',  score: 92, label: '1st', pIdx: 1, best: true  },
  { rank: 2, prompt: 'Prompt A', platform: 'ChatGPT', score: 87, label: '2nd', pIdx: 0, best: false },
  { rank: 3, prompt: 'Prompt B', platform: 'Claude',  score: 84, label: '3rd', pIdx: 1, best: false },
  { rank: 4, prompt: 'Prompt B', platform: 'ChatGPT', score: 79, label: '4th', pIdx: 0, best: false },
  { rank: 5, prompt: 'Prompt C', platform: 'Gemini',  score: 76, label: '5th', pIdx: 2, best: false },
];

export function Scene_Ranking() {
  const { localTime: lt } = useSprite();

  // ── Camera zoom-pan state machine ────────────────────────────────────────
  // Phase 1: zoom in  → left side  (rank + prompt name)
  // Phase 2: hold left
  // Phase 3: pan right with mid-move scale dip  (score + platform badge)
  // Phase 4: hold right
  // Phase 5: zoom out back to full list
  //
  // Transform: scale(S) translateX(tx)  with transformOrigin '50% 34px'
  // To focus container-x onto canvas centre: tx = 420 - focusX
  //   left  focus x≈180  → tx = +240
  //   right focus x≈700  → tx = -280

  const ZL_IN_S   = 1.70;
  const ZL_IN_E   = 2.20;
  const ZL_HOLD_E = 2.70;
  const PAN_E     = 3.22;
  const ZR_HOLD_E = 3.52;
  const ZO_E      = 3.88;

  const SCALE_MAX = 2.0;
  const TX_LEFT   =  240;
  const TX_RIGHT  = -280;

  let camScale = 1;
  let camTx    = 0;

  if (lt >= ZL_IN_S && lt < ZL_IN_E) {
    const p  = Easing.easeInOutCubic((lt - ZL_IN_S) / (ZL_IN_E - ZL_IN_S));
    camScale = 1 + p * (SCALE_MAX - 1);
    camTx    = p * TX_LEFT;
  } else if (lt >= ZL_IN_E && lt < ZL_HOLD_E) {
    camScale = SCALE_MAX;
    camTx    = TX_LEFT;
  } else if (lt >= ZL_HOLD_E && lt < PAN_E) {
    const p   = Easing.easeInOutCubic((lt - ZL_HOLD_E) / (PAN_E - ZL_HOLD_E));
    const dip = Math.sin(p * Math.PI) * 0.35; // scale pulls back mid-pan
    camScale  = SCALE_MAX - dip;
    camTx     = TX_LEFT + p * (TX_RIGHT - TX_LEFT);
  } else if (lt >= PAN_E && lt < ZR_HOLD_E) {
    camScale = SCALE_MAX;
    camTx    = TX_RIGHT;
  } else if (lt >= ZR_HOLD_E && lt < ZO_E) {
    const p  = Easing.easeInOutCubic((lt - ZR_HOLD_E) / (ZO_E - ZR_HOLD_E));
    camScale = SCALE_MAX - p * (SCALE_MAX - 1);
    camTx    = TX_RIGHT * (1 - p);
  }

  const isCamActive = camScale > 1.001 || Math.abs(camTx) > 0.5;

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Results" title="Top performing prompts" />
      <ContentZone>
        <div style={{
          width: 840,
          // Always apply transform (even when at identity) so the GPU layer
          // stays stable — toggling between value↔undefined causes a flicker.
          transform:       `scale(${camScale.toFixed(4)}) translateX(${camTx.toFixed(2)}px)`,
          transformOrigin: '50% 34px',
          willChange: 'transform',
        }}>
          {RANKINGS.map(({ rank, prompt, platform, score, label, pIdx, best }, i) => {
            const p        = PLATFORMS[pIdx];
            const rowDelay = 0.45 + i * 0.16;
            const rowS     = fadeBlurUp(lt, rowDelay, 0.4);

            const card = (
              <div style={{
                display: 'flex', alignItems: 'center', gap: 20,
                padding: best ? '22px 28px' : '14px 28px',
                background: best ? 'rgba(131,29,255,0.06)' : C.card,
                border: `1px solid ${best ? 'rgba(131,29,255,0.20)' : C.border}`,
                borderRadius: 14,
              }}>
                <span style={{ fontFamily: '"Geist Mono", monospace', ...T.label, fontWeight: 700, color: C.muted, width: 32, flexShrink: 0 }}>
                  {label}
                </span>
                <span style={{ ...(best ? T.title3 : T.body), fontWeight: 700, color: C.fg, flex: 1 }}>
                  {prompt}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <LogoBadge platform={p} size={20} />
                  <span style={{ ...T.label, fontWeight: 600, color: C.muted }}>{platform}</span>
                </div>
                <span style={{
                  fontFamily: '"Geist Mono", monospace', fontWeight: 800,
                  ...(best ? T.title3 : T.body),
                  color: C.fg, minWidth: 44, textAlign: 'right',
                }}>
                  {score}
                </span>
                {best && (
                  <span style={{
                    ...T.micro, letterSpacing: '0.14em', textTransform: 'uppercase',
                    fontWeight: 700, padding: '5px 12px', borderRadius: 9999,
                    background: 'hsl(var(--muted) / 0.5)',
                    border: `1px solid ${C.border}`,
                    color: C.muted, whiteSpace: 'nowrap',
                  }}>
                    Best
                  </span>
                )}
              </div>
            );

            return (
              <div key={rank} style={{ ...rowS, marginBottom: 10 }}>
                {card}
              </div>
            );
          })}
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_BeforeAfter — 30 → 34 s
// ════════════════════════════════════════════════════════════════════════════
export function Scene_BeforeAfter() {
  const { localTime: lt } = useSprite();

  const statEa = Easing.easeOutCubic(clamp((lt - 2.0) / 1.0, 0, 1));

  const beforeItems = ['Manual copy-paste', 'Guessing results',    'No comparison data' ];
  const afterItems  = ['Parallel testing',  'Data-driven ranking', 'Cross-platform clarity'];

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Difference" />
      <ContentZone>
        <div style={{ width: 1440, display: 'flex', flexDirection: 'column', gap: 32 }}>
          <div style={{ display: 'flex', alignItems: 'stretch' }}>
            {/* BEFORE */}
            <div style={{
              ...fadeBlurUp(lt, 0.18, 0.55),
              flex: 1, padding: '44px 52px', textAlign: 'left',
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: '20px 0 0 20px',
            }}>
              <div style={{ ...T.micro, letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 700, color: C.muted, marginBottom: 24 }}>
                Before
              </div>
              <div style={{ ...T.display, fontWeight: 700, color: C.fg, lineHeight: 1, marginBottom: 4 }}>4{' '}–{' '}6h</div>
              <div style={{ ...T.body, color: C.muted, marginBottom: 32 }}>per prompt</div>
              {beforeItems.map((item, i) => (
                <div key={item} style={{
                  display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12,
                  opacity: Easing.easeOutCubic(clamp((lt - 0.5 - i * 0.14) / 0.4, 0, 1)),
                }}>
                  <span style={{ color: C.muted, flexShrink: 0, fontSize: 15 }}>—</span>
                  <span style={{ ...T.body, color: C.muted }}>{item}</span>
                </div>
              ))}
            </div>

            {/* Divider */}
            <div style={{ width: 1, flexShrink: 0, background: C.border }} />

            {/* AFTER */}
            <div style={{
              ...fadeBlurUp(lt, 0.36, 0.55),
              flex: 1, padding: '44px 52px', textAlign: 'left',
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: '0 20px 20px 0',
            }}>
              <div style={{ ...T.micro, letterSpacing: '0.16em', textTransform: 'uppercase', fontWeight: 700, color: C.muted, marginBottom: 24 }}>
                After MCP360
              </div>
              <div style={{ ...T.display, fontWeight: 700, color: C.fg, lineHeight: 1, marginBottom: 4 }}>5 min</div>
              <div style={{ ...T.body, color: C.muted, marginBottom: 32 }}>per prompt</div>
              {afterItems.map((item, i) => (
                <div key={item} style={{
                  display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12,
                  opacity: Easing.easeOutCubic(clamp((lt - 0.7 - i * 0.14) / 0.4, 0, 1)),
                }}>
                  <span style={{ color: C.fg, flexShrink: 0, fontSize: 15 }}>✓</span>
                  <span style={{ ...T.body, color: C.fg }}>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* +35% hero stat — the one accent moment in this scene */}
          <div style={{
            ...fadeBlurUp(lt, 2.0, 0.55),
            display: 'flex', justifyContent: 'center',
          }}>
            <TiltCard lt={lt} delay={2.4} rotX={12} rotY={0} scaleMax={1.12} origin="bottom center" holdDur={0.9}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 16,
                padding: '18px 44px',
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 9999,
              }}>
                <span style={{ ...T.title1, fontWeight: 800, color: C.purple }}>
                  +{Math.round(35 * statEa)}%
                </span>
                <span style={{ ...T.title3, color: C.fg }}>better response quality</span>
              </div>
            </TiltCard>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}
