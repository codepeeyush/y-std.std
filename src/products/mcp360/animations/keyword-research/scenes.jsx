// Keyword Research — scenes
//
// Color discipline:
//   Cards:  hsl(var(--card)) bg + 1px hsl(var(--border))
//   Text:   hsl(var(--foreground)) / hsl(var(--muted-foreground))
//   Brand:  MCP purple for ONE accent per scene
//   Verdicts / status: semantic green / red / amber only

import React from 'react';
import { useSprite, Easing, clamp, animate } from '@lib/stage';
import { FakeCursor, CameraRig } from '@shared/components/camera-rig';
import mcp360Symbol from '@product/mcp360/assets/mcp360-logo-symbol.svg';
import mcp360Logo   from '@product/mcp360/assets/mcp360-logo.svg';

// ── CSS var shorthands ────────────────────────────────────────────────────────
const C = {
  fg:     'hsl(var(--foreground))',
  card:   'hsl(var(--card))',
  muted:  'hsl(var(--muted-foreground))',
  border: 'hsl(var(--border))',
  purple: 'var(--mcp-purple)',
  gradA:  'var(--mcp-grad-a)',
  gradB:  'var(--mcp-grad-b)',
  red:    '#EF4444',
  green:  '#22C55E',
  amber:  '#F59E0B',
  blue:   '#3B82F6',
};

const T = {
  display: { fontSize: 'var(--text-display)', lineHeight: 'var(--text-display--line-height)', letterSpacing: 'var(--text-display--letter-spacing)' },
  title1:  { fontSize: 'var(--text-title-1)',  lineHeight: 'var(--text-title-1--line-height)',  letterSpacing: 'var(--text-title-1--letter-spacing)'  },
  title2:  { fontSize: 'var(--text-title-2)',  lineHeight: 'var(--text-title-2--line-height)',  letterSpacing: 'var(--text-title-2--letter-spacing)'  },
  title3:  { fontSize: 'var(--text-title-3)',  lineHeight: 'var(--text-title-3--line-height)',  letterSpacing: 'var(--text-title-3--letter-spacing)'  },
  bodyLg:  { fontSize: 'var(--text-body-lg)',  lineHeight: 'var(--text-body-lg--line-height)'  },
  body:    { fontSize: 'var(--text-body)',      lineHeight: 'var(--text-body--line-height)'     },
  label:   { fontSize: 'var(--text-label)',    lineHeight: 'var(--text-label--line-height)'    },
  micro:   { fontSize: 'var(--text-micro)',    lineHeight: 'var(--text-micro--line-height)',    letterSpacing: 'var(--text-micro--letter-spacing)'    },
  numMd:   { fontSize: 40, lineHeight: 1.0, letterSpacing: '-0.03em' },
};

const HEADER_Y    = 80;
const CONTENT_TOP = 188;

// ── Helpers ───────────────────────────────────────────────────────────────────

function fadeBlurUp(lt, delay = 0, dur = 0.55) {
  const t = clamp((lt - delay) / dur, 0, 1);
  const e = Easing.easeOutCubic(t);
  const blurPx = Math.max(0, (1 - e) * 10);
  return {
    opacity:   e,
    transform: `translateY(${((1 - e) * 24).toFixed(2)}px)`,
    filter:    `blur(${blurPx.toFixed(2)}px)`,
  };
}

function bezierPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const uu = u * u, tt = t * t;
  return [
    u*uu*p0[0] + 3*uu*t*p1[0] + 3*u*tt*p2[0] + t*tt*p3[0],
    u*uu*p0[1] + 3*uu*t*p1[1] + 3*u*tt*p2[1] + t*tt*p3[1],
  ];
}

function SceneRoot({ children, style: s }) {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;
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

function SceneHeader({ lt, eyebrow, title, titleNode }) {
  return (
    <div style={{
      position: 'absolute', top: HEADER_Y, left: 0, right: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      textAlign: 'center', pointerEvents: 'none',
    }}>
      <div style={fadeBlurUp(lt, 0, 0.4)}><Eyebrow>{eyebrow}</Eyebrow></div>
      {titleNode ?? (title && (
        <div style={{ ...T.title1, fontSize: 'calc(var(--text-title-1) * 0.8)', fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.10, 0.5) }}>
          {title}
        </div>
      ))}
    </div>
  );
}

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
      ...T.micro, fontWeight: 700, letterSpacing: '0.16em',
      textTransform: 'uppercase', color: C.muted, ...s,
    }}>
      {children}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ExitWipe
// ════════════════════════════════════════════════════════════════════════════
export function ExitWipe({ children }) {
  const { localTime: t, duration } = useSprite();
  const EXIT_DUR  = 0.85;
  const exitT     = clamp((t - (duration - EXIT_DUR)) / EXIT_DUR, 0, 1);
  const inExit    = t >= (duration - EXIT_DUR);
  const eased     = inExit ? Easing.easeInOutCubic(exitT) : 0;
  const SOFT      = 18;
  const edgeStart = eased * (100 + SOFT) - SOFT;
  const edgeEnd   = edgeStart + SOFT;
  const maskGrad  = `linear-gradient(to bottom, transparent ${edgeStart}%, black ${edgeEnd}%)`;
  const vBlur     = inExit ? Math.sin(eased * Math.PI) * 14 : 0;

  return (
    <>
      {inExit && (
        <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden>
          <defs>
            <filter id="kwr-exit-vblur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div style={{
        position: 'absolute', inset: 0,
        zIndex: inExit ? 10 : 'auto',
        WebkitMaskImage:  maskGrad, maskImage:        maskGrad,
        WebkitMaskSize:   '100% 100%', maskSize:       '100% 100%',
        WebkitMaskRepeat: 'no-repeat',  maskRepeat:    'no-repeat',
        filter:     inExit ? (vBlur > 0.1 ? 'url(#kwr-exit-vblur)' : 'blur(0px)') : 'blur(0px)',
        transform:  'translateZ(0)',
        willChange: 'mask-image, transform',
        backfaceVisibility: 'hidden',
      }}>
        {children}
      </div>
    </>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Intro — 0 → 4 s
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Intro() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;
  const words = [
    { text: 'Keyword',  delay: 0.20 },
    { text: 'Research', delay: 0.44, gradient: true },
  ];

  function wordStyle(delay, gradient) {
    const t = clamp((lt - delay) / 0.65, 0, 1);
    const e = Easing.easeOutCubic(t);
    const blurPx = Math.max(0, (1 - e) * 10);
    return {
      opacity:   e,
      transform: `translateY(${((1 - e) * 22).toFixed(2)}px)`,
      filter:    `blur(${blurPx.toFixed(2)}px)`,
      display:   'inline-block',
      willChange: 'transform, filter, opacity',
      color: gradient ? C.purple : C.fg,
    };
  }

  const envOut = animate({ from: 1, to: 0, start: 3.5, end: 3.9, ease: Easing.easeInCubic })(lt);

  // ── Spotlight series label: 💡 morphs into "Spotlight" ──
  const LAMP_IN  = 0.28;
  const MORPH_AT = 0.95;

  // Lamp entrance + wobble
  const lampIn    = Easing.easeOutBack(clamp((lt - LAMP_IN) / 0.38, 0, 1));
  const morphP    = Easing.easeInOutCubic(clamp((lt - MORPH_AT) / 0.42, 0, 1));
  const lampOp    = Math.max(0, Math.min(1, lampIn) - morphP * 1.5);
  const lampScale = 1 + morphP * 0.55;
  const lampBlur  = morphP * 14;
  // Pendulum swing while waiting to morph
  const swing     = lampIn > 0.85 && morphP < 0.05
    ? Math.sin((lt - LAMP_IN - 0.4) * 7.5) * Easing.easeOutCubic(clamp((lt - LAMP_IN - 0.3) / 0.4, 0, 1)) * 14
    : 0;

  // Light bloom pulse at the morph moment
  const bloomOp = Math.sin(morphP * Math.PI) * 0.55;

  // Letters of "Spotlight" crystallize outward from center (letter 4 = 'l')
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
          {/* "Spotlight" text — letters resolve from center outward */}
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

          {/* Light bloom flash at morph moment */}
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

          {/* Lamp emoji — pops in, swings, then blooms out */}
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

        {/* ── Brand logo ─────────────────────────────────── */}
        <div style={{ ...fadeBlurUp(lt, 0, 0.45), marginBottom: 36, display: 'flex', justifyContent: 'center' }}>
          <img src={mcp360Logo} alt="MCP360" style={{ height: 68, width: 'auto', display: 'block' }} />
        </div>

        {/* ── Title ──────────────────────────────────────── */}
        <div style={{
          fontSize: 132, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.0,
          display: 'flex', flexDirection: 'row', alignItems: 'baseline', gap: '0.22em',
        }}>
          {words.map(({ text, delay, gradient }) => (
            <span key={text} style={wordStyle(delay, gradient)}>{text}</span>
          ))}
        </div>

        <div style={{ ...fadeBlurUp(lt, 0.80, 0.5), ...T.body, color: C.muted, marginTop: 32 }}>
          Find · Rank · Publish
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ChaosPain — 4 → 10 s (6 s)
// VO: "Content planning slows down when keyword research takes too long."
// ════════════════════════════════════════════════════════════════════════════

const TOOL_CARDS = [
  { name: 'Google Trends',   color: '#4285F4', icon: '📈', rot: -7, col: 0, row: 0 },
  { name: 'Keyword Planner', color: '#34A853', icon: '🔍', rot:  5, col: 1, row: 0 },
  { name: 'SEMrush',         color: '#FF6B35', icon: '📊', rot: -4, col: 0, row: 1 },
  { name: 'Ahrefs',          color: '#1A73E8', icon: '🔗', rot:  8, col: 1, row: 1 },
  { name: 'Moz Explorer',    color: '#00C8FF', icon: '📉', rot: -5, col: 0, row: 2 },
  { name: 'SurferSEO',       color: '#8B5CF6', icon: '🏄', rot:  4, col: 1, row: 2 },
];

const TIME_BREAKDOWN = [
  { label: 'Check volume',   time: '45 min', frac: 0.50, color: '#4285F4', delay: 2.60 },
  { label: 'Find related',   time: '60 min', frac: 0.67, color: '#9B59B6', delay: 3.00 },
  { label: 'Compare demand', time: '90 min', frac: 1.00, color: '#16A085', delay: 3.40 },
  { label: 'Copy to sheet',  time: '45 min', frac: 0.50, color: '#E67E22', delay: 3.80 },
];

const TC_COL_X = [0, 290];
const TC_ROW_Y = [0, 144, 288];
const TC_CARD_W = 240;

export function Scene_ChaosPain() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  // Phase 1–2: cards enter with 3D tilt (0–2.8 s)
  const tiltIn     = Easing.easeOutCubic(clamp((lt - 0.4) / 1.0, 0, 1));

  // Phase 3: friction — manual loop arrows + jitter (3.0–4.8 s)
  const frictionIn = Easing.easeInOutCubic(clamp((lt - 3.0) / 0.8, 0, 1));
  const jitterAmp  = Math.min(2.5, Math.max(0, lt - 3.2) * 0.9);

  // Phase 4: right-side agent incompatibility (dims tools, shows blocks)
  const toolsDim    = Easing.easeInOutCubic(clamp((lt - 3.0) / 0.9, 0, 1));
  const agentCardIn = Easing.easeOutCubic(clamp((lt - 0.6) / 0.7, 0, 1));

  // Friction arrows — traced loop between 6 tool cards
  // Card centers in 580×436 container: col 0 x≈120, col 1 x≈410; rows y≈50,194,338
  const ARROWS = [
    { d: 'M 200 50 Q 295 18 360 50',                               c: '#4285F4' }, // Trends → Planner
    { d: 'M 422 80 Q 454 132 422 164',                             c: '#34A853' }, // Planner ↓ Ahrefs
    { d: 'M 360 194 Q 295 226 200 194',                            c: '#1A73E8' }, // Ahrefs → SEMrush
    { d: 'M 108 226 Q 68 272 108 308',                             c: '#FF6B35' }, // SEMrush ↓ Moz
    { d: 'M 200 338 Q 295 308 360 338',                            c: '#00C8FF' }, // Moz → SurferSEO
    { d: 'M 432 306 C 540 230 548 70 446 34 C 394 8 296 12 228 44', c: '#8B5CF6' }, // loop back
  ];

  // FakeCursor: clicks through tools during friction phase
  // Canvas 1920×1080; tool cards left edge at x≈340 (=(1920-1240)/2)
  // Planner x≈(340+290+120)/1920=39.1%, rows: 40.4%, 53.7%, 67.0%
  const CP_CURSOR = [
    { at: 3.2, x: 39.1, y: 40.4 },
    { at: 3.6, x: 39.1, y: 40.4, click: true },
    { at: 4.0, x: 39.1, y: 53.7 },
    { at: 4.4, x: 39.1, y: 53.7, click: true },
    { at: 4.8, x: 24.0, y: 53.7 },
    { at: 5.2, x: 24.0, y: 53.7, click: true },
    { at: 5.5, x: 24.0, y: 53.7 },
  ];

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Problem" title="Most tools weren't built for agents" />
      <ContentZone>
        <div style={{ display: 'flex', gap: 72, alignItems: 'center', width: 1240 }}>

          {/* ── Left: tool card grid + friction arrows ── */}
          <div style={{
            flexShrink: 0, width: 580, height: 436, position: 'relative',
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, #000 11%, #000 89%, transparent 100%)',
            maskImage:       'linear-gradient(180deg, transparent 0%, #000 11%, #000 89%, transparent 100%)',
          }}>
            <div style={{
              position: 'absolute', inset: 0,
              transform: `perspective(1100px) rotateX(${(-5 * tiltIn).toFixed(2)}deg) rotateY(${(4 * tiltIn).toFixed(2)}deg)`,
              transformStyle: 'preserve-3d',
              opacity: 1,
            }}>
              {TOOL_CARDS.map((card, i) => {
                const cardIn  = Easing.easeOutBack(clamp((lt - 0.12 - i * 0.20) / 0.55, 0, 1));
                const floatY  = Math.sin(lt * 0.82 + i * 1.3) * 5;
                const jitterX = jitterAmp * Math.sin(lt * 8.5 + i * 2.3);
                const jitterY = jitterAmp * Math.sin(lt * 7.2 + i * 3.1) * 0.5;
                return (
                  <div key={card.name} style={{
                    position: 'absolute',
                    left: TC_COL_X[card.col],
                    top:  TC_ROW_Y[card.row] + 20,
                    width: TC_CARD_W,
                    opacity: cardIn,
                    transform: `translate(${jitterX.toFixed(2)}px, ${((1 - cardIn) * 30 + floatY + jitterY).toFixed(1)}px) rotate(${card.rot}deg) scale(${(0.74 + cardIn * 0.26).toFixed(3)})`,
                    filter: `blur(${(Math.max(0, (1 - cardIn) * 7)).toFixed(2)}px)`,
                  }}>
                    <div style={{
                      background: C.card, border: `1px solid ${C.border}`,
                      borderRadius: 16, padding: '14px 20px',
                      display: 'flex', alignItems: 'center', gap: 11,
                      boxShadow: '0 6px 32px rgba(0,0,0,0.10)',
                    }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                        background: card.color,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 16,
                      }}>{card.icon}</div>
                      <span style={{ ...T.label, fontWeight: 600, color: C.fg }}>{card.name}</span>
                    </div>
                  </div>
                );
              })}

              {/* Friction arrows — inside 3D div to share perspective transform */}
              {frictionIn > 0 && (
                <svg
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}
                  viewBox="0 0 580 436" fill="none"
                >
                  {ARROWS.map((arr, idx) => {
                    const p = Easing.easeInOutCubic(clamp((frictionIn - idx * 0.13) * 2.0, 0, 1));
                    return p > 0 ? (
                      <path key={idx} d={arr.d}
                        stroke={arr.c} strokeWidth={1.8} strokeDasharray="5 4"
                        strokeLinecap="round"
                        opacity={(p * 0.62).toFixed(4)}
                        pathLength={1} strokeDashoffset={(1 - p).toFixed(4)}
                      />
                    ) : null;
                  })}
                </svg>
              )}
            </div>
          </div>

          {/* ── Right: agent incompatibility ─────────────────────────── */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20, height: 436 }}>

            {/* Agent status card */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              background: C.card, border: `1.5px solid ${C.border}`,
              borderRadius: 16, padding: '16px 20px',
              boxShadow: '0 6px 24px rgba(0,0,0,0.08)',
              opacity: agentCardIn,
              transform: `translateX(${((1 - agentCardIn) * 24).toFixed(1)}px)`,
              filter: `blur(${(Math.max(0, (1 - agentCardIn) * 5)).toFixed(2)}px)`,
            }}>
              <div style={{
                width: 44, height: 44, borderRadius: 11, flexShrink: 0,
                background: '#831DFF18', border: '1px solid #831DFF30',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <svg width={26} height={26} viewBox="0 0 34 34" fill="none">
                  <rect x={4} y={8} width={26} height={20} rx={5.5} stroke="#831DFF" strokeWidth={1.8}/>
                  <circle cx={12.5} cy={18} r={2.8} fill="#831DFF"/>
                  <circle cx={21.5} cy={18} r={2.8} fill="#831DFF"/>
                  <line x1={17} y1={5} x2={17} y2={8} stroke="#831DFF" strokeWidth={1.8} strokeLinecap="round"/>
                  <circle cx={17} cy={4} r={2} fill="#831DFF"/>
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ ...T.label, fontWeight: 700, color: C.fg }}>AI Agent</div>
                <div style={{ ...T.micro, color: C.muted, marginTop: 2 }}>Requesting keyword data…</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexShrink: 0 }}>
                <div style={{
                  width: 8, height: 8, borderRadius: '50%', background: C.red,
                  opacity: 0.65 + 0.35 * Math.sin(lt * 3.1),
                }} />
                <span style={{ ...T.micro, fontWeight: 700, color: C.red }}>Blocked</span>
              </div>
            </div>

            {/* Eyebrow */}
            <div style={{
              ...T.micro, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase',
              color: C.muted, opacity: agentCardIn,
            }}>
              Why these tools fail agents
            </div>

            {/* 3 incompatibility items */}
            {[
              { label: 'Requires browser login',    detail: 'Agents cannot authenticate interactively' },
              { label: 'Returns unstructured HTML', detail: 'No machine-readable output format'        },
              { label: 'No chainable API output',   detail: 'Cannot pass results to the next step'    },
            ].map((item, i) => {
              const chipP = clamp(Easing.easeOutBack(clamp((lt - (3.2 + i * 0.48)) / 0.55, 0, 1)), 0, 1);
              if (chipP <= 0) return null;
              return (
                <div key={i} style={{
                  display: 'flex', alignItems: 'flex-start', gap: 14,
                  opacity: chipP,
                  transform: `translateX(${((1 - chipP) * 24).toFixed(1)}px)`,
                  filter: `blur(${(Math.max(0, (1 - chipP) * 3)).toFixed(2)}px)`,
                }}>
                  <div style={{
                    width: 30, height: 30, borderRadius: '50%', flexShrink: 0, marginTop: 1,
                    background: `${C.red}14`, border: `1.5px solid ${C.red}35`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
                      <path d="M3 3L9 9M9 3L3 9" stroke={C.red} strokeWidth={1.8} strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div>
                    <div style={{ ...T.label, fontWeight: 700, color: C.fg }}>{item.label}</div>
                    <div style={{ ...T.micro, color: C.muted, marginTop: 3 }}>{item.detail}</div>
                  </div>
                </div>
              );
            })}

          </div>
        </div>
      </ContentZone>

      {lt > 3.2 && lt < 5.6 && <FakeCursor waypoints={CP_CURSOR} size={32} />}
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ManualLoop — 13 → 22 s (9 s)
// VO: "So your agent hits a wall before it even starts."
// ════════════════════════════════════════════════════════════════════════════

const ML_STEPS = [
  { num: '1', label: 'Open a Tab',         color: '#4285F4', delay: 0.70 },
  { num: '2', label: 'Log In',             color: '#9B59B6', delay: 1.45 },
  { num: '3', label: 'Run the Search',     color: '#16A085', delay: 2.25 },
  { num: '4', label: 'Copy Data Manually', color: '#E67E22', delay: 3.05 },
];

function MLIcon({ index, color }) {
  if (index === 0) return (
    <svg width={46} height={40} viewBox="0 0 46 40" fill="none">
      <rect x={2}  y={28} width={8} height={10} rx={2} fill={`${color}55`}/>
      <rect x={13} y={20} width={8} height={18} rx={2} fill={`${color}88`}/>
      <rect x={24} y={10} width={8} height={28} rx={2} fill={color}/>
      <rect x={35} y={16} width={8} height={22} rx={2} fill={`${color}66`}/>
      <path d="M2 6 Q14 2 23 10 Q33 18 44 4" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none"/>
    </svg>
  );
  if (index === 1) return (
    <svg width={46} height={46} viewBox="0 0 46 46" fill="none">
      <rect x={5} y={18} width={36} height={24} rx={5} stroke={color} strokeWidth={1.8}/>
      <path d="M14 18 V14 C14 8.5 32 8.5 32 14 V18" stroke={color} strokeWidth={1.8} strokeLinecap="round" fill="none"/>
      <circle cx={23} cy={30} r={3} fill={color}/>
      <rect x={21} y={33} width={4} height={5} rx={1} fill={color}/>
    </svg>
  );
  if (index === 2) return (
    <svg width={46} height={46} viewBox="0 0 46 46" fill="none">
      <circle cx={20} cy={20} r={13} stroke={color} strokeWidth={2} fill="none"/>
      <path d="M30 30 L40 40" stroke={color} strokeWidth={2.5} strokeLinecap="round"/>
      <line x1={14} y1={20} x2={26} y2={20} stroke={color} strokeWidth={1.5}/>
      <line x1={20} y1={14} x2={20} y2={26} stroke={color} strokeWidth={1.5}/>
    </svg>
  );
  if (index === 3) return (
    <svg width={46} height={46} viewBox="0 0 46 46" fill="none">
      <rect x={4} y={8} width={38} height={32} rx={4} stroke={color} strokeWidth={1.8} fill="none"/>
      <line x1={4}  y1={20} x2={42} y2={20} stroke={color} strokeWidth={1.4}/>
      <line x1={4}  y1={30} x2={42} y2={30} stroke={color} strokeWidth={1.4}/>
      <line x1={16} y1={8}  x2={16} y2={40} stroke={color} strokeWidth={1.4}/>
      <line x1={30} y1={8}  x2={30} y2={40} stroke={color} strokeWidth={1.4}/>
    </svg>
  );
  return null;
}

export function Scene_ManualLoop() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  const ML_CARD_W = 500;
  const ML_CARD_H = 320;
  const ML_H_STEP = 96;
  const ML_V_STEP = 12;
  const stackW = ML_CARD_W + (ML_STEPS.length - 1) * ML_H_STEP;
  const stackH = ML_CARD_H + (ML_STEPS.length - 1) * ML_V_STEP;

  const ML_CURSOR = [
    { at: 0.5,  x: 43.6, y: 54.6 },
    { at: 1.0,  x: 43.6, y: 54.6, click: true },
    { at: 1.6,  x: 47.9, y: 55.5 },
    { at: 2.1,  x: 47.9, y: 55.5, click: true },
    { at: 2.7,  x: 52.1, y: 56.4 },
    { at: 3.2,  x: 52.1, y: 56.4, click: true },
    { at: 3.8,  x: 56.4, y: 57.3 },
    { at: 4.3,  x: 56.4, y: 57.3, click: true },
    { at: 5.8,  x: 56.4, y: 57.3 },
  ];

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Manual Loop" title="Your agent hits a wall before it even starts." />
      <ContentZone top={188}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 36 }}>

          <div style={{ ...fadeBlurUp(lt, 0.08, 0.4) }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'hsl(var(--muted) / 0.35)',
              border: `1px solid ${C.border}`,
              borderRadius: 9999, padding: '7px 18px',
            }}>
              <span style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.muted }}>
                Keyword
              </span>
              <span style={{ ...T.label, fontWeight: 600, color: C.fg }}>
                AI customer support tools
              </span>
            </div>
          </div>

          <div style={{ position: 'relative', width: stackW, height: stackH }}>
            {ML_STEPS.map((step, i) => {
              const dur = 0.58;
              const raw = clamp((lt - step.delay) / dur, 0, 1);
              const p   = Easing.easeOutBack(raw);
              const op  = clamp(raw * 5, 0, 1);

              let cardLeft, cardTop, cardScale;
              if (i === 0) {
                cardLeft  = 0; cardTop = 0; cardScale = 0.80 + 0.20 * p;
              } else {
                const prevL = (i - 1) * ML_H_STEP;
                const prevT = (i - 1) * ML_V_STEP;
                cardLeft  = prevL + (i * ML_H_STEP - prevL) * p;
                cardTop   = prevT + (i * ML_V_STEP - prevT) * p;
                cardScale = 0.72 + 0.28 * p;
              }

              const isTop     = i === ML_STEPS.length - 1;
              const floatY    = (isTop && raw >= 1) ? Math.sin(lt * 1.4) * 3 : 0;
              const isSettled = raw >= 0.92;

              return (
                <div key={step.label} style={{
                  position: 'absolute', left: cardLeft, top: cardTop + floatY,
                  width: ML_CARD_W, height: ML_CARD_H, opacity: op,
                  transform: `scale(${cardScale.toFixed(4)})`,
                  transformOrigin: 'center center', borderRadius: 20,
                  background: C.card,
                  border: `1.5px solid ${isTop && isSettled ? step.color + '44' : step.color + '22'}`,
                  boxShadow: isTop && isSettled
                    ? `0 24px 64px rgba(0,0,0,0.16), 0 0 0 1px ${step.color}20`
                    : '0 8px 28px rgba(0,0,0,0.09)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  justifyContent: 'center', gap: 10, padding: '20px', overflow: 'hidden',
                }}>
                  <div style={{
                    position: 'absolute', top: 14, left: 16,
                    width: 28, height: 28, borderRadius: '50%',
                    background: `${step.color}15`, border: `2px solid ${step.color}50`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <span style={{ ...T.micro, fontWeight: 800, color: step.color, lineHeight: 1 }}>
                      {step.num}
                    </span>
                  </div>
                  <div style={{
                    width: 64, height: 64, borderRadius: 14,
                    background: `${step.color}0D`, border: `1px solid ${step.color}22`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <MLIcon index={i} color={step.color} />
                  </div>
                  <span style={{ ...T.label, fontWeight: 600, color: C.fg }}>{step.label}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, width: '70%' }}>
                    {[60, 42].map((w, li) => (
                      <div key={li} style={{
                        height: 3, borderRadius: 2, width: `${w}%`, margin: '0 auto',
                        background: li === 0 ? `${step.color}30` : C.border,
                      }} />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {['Tabs.', 'Logins.', 'Copy-paste.'].map((word, i) => {
              const wIn = Easing.easeOutCubic(clamp((lt - 4.50 - i * 0.22) / 0.42, 0, 1));
              return (
                <span key={word} style={{
                  ...T.title3, fontWeight: 700, fontStyle: 'italic',
                  color: i === 0 ? C.red : i === 1 ? C.amber : C.muted,
                  opacity: wIn,
                  transform: `translateY(${((1 - wIn) * 14).toFixed(1)}px)`,
                  filter: `blur(${(Math.max(0, (1 - wIn) * 4)).toFixed(2)}px)`,
                }}>{word}</span>
              );
            })}
          </div>

        </div>
      </ContentZone>
      <FakeCursor waypoints={ML_CURSOR} size={34} />
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_MCPChangesThings — 21 → 32 s (11 s)
// VO: "That is where MCP360 changes things. MCP360 gives your AI agent
//      access to keyword research through one integration."
// ════════════════════════════════════════════════════════════════════════════

// 5 source tool cards — full card style with abbr + name + data metrics
const OI_SOURCES = [
  { name: 'Google Trends',   color: '#4285F4', abbr: 'GT', y: 248,
    metrics: [{ label: 'Interest', value: '0–100' }, { label: 'Regions', value: '195' }] },
  { name: 'Keyword Planner', color: '#34A853', abbr: 'KP', y: 383,
    metrics: [{ label: 'Volume', value: '12.4K' }, { label: 'CPC', value: '$1.82' }] },
  { name: 'SEMrush',         color: '#FF6B35', abbr: 'SE', y: 518,
    metrics: [{ label: 'KD%', value: '67%' }, { label: 'SERP', value: '8 feat.' }] },
  { name: 'Ahrefs',          color: '#1A73E8', abbr: 'AH', y: 653,
    metrics: [{ label: 'KD', value: '54/100' }, { label: 'Clicks', value: '8.2K' }] },
  { name: 'Moz',             color: '#00C8FF', abbr: 'MZ', y: 788,
    metrics: [{ label: 'DA', value: '92' }, { label: 'PA', value: '74' }] },
];

const OI_CARD_W  = 232;
const OI_CARD_H  = 68;
const OI_SRC_X   = 120;   // card left edge
const OI_HUB_X   = 900;
const OI_HUB_Y   = 540;
const OI_HUB_R   = 54;    // hub radius
const OI_AGT_X   = 1590;
const OI_AGT_Y   = 540;

export function Scene_MCPChangesThings() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  // ── Phase timings ──────────────────────────────────────────────
  // P1 Tools stagger in:      lt 0.25 – 2.6
  // P2 Connections trace:     lt 2.0  – 5.0
  // P3 Hub focus zoom:        lt 4.5  – 6.5  (bell-curve zoom)
  // P4 Agent + output line:   lt 5.8  – 8.0
  // P5 Final settle:          lt 7.8  – 10.0
  // Caption:                  lt 9.0  – 11.0

  const hubIn    = Easing.easeOutBack(clamp((lt - 0.15) / 0.7, 0, 1));
  const hubPulse = 1 + 0.04 * Math.sin(lt * 1.7);

  // Phase 3 zoom: bell-curve (0 → peak → 0)
  const zoomRaw  = Easing.easeInOutCubic(clamp((lt - 4.5) / 1.0, 0, 1));
  const zoomBack = Easing.easeInOutCubic(clamp((lt - 6.0) / 1.0, 0, 1));
  const zoomP    = Math.max(0, zoomRaw - zoomBack);
  const hubScale = 1 + zoomP * 0.22;

  const labelIn  = Easing.easeOutCubic(clamp((lt - 4.2) / 0.5, 0, 1));
  const agentIn  = Easing.easeOutBack(clamp((lt - 5.8) / 0.65, 0, 1));
  const outLineP = Easing.easeInOutCubic(clamp((lt - 6.3) / 1.0, 0, 1));

  // Phase 5 final settle: sources dim, chip pops to "connected ✓"
  const finalP   = Easing.easeInOutCubic(clamp((lt - 7.8) / 0.9, 0, 1));
  const chipSwap = Easing.easeOutBack(clamp((lt - 8.5) / 0.5, 0, 1));
  const captionP = Easing.easeOutCubic(clamp((lt - 9.0) / 0.55, 0, 1));

  // Bezier path: tool right edge → hub left edge
  const dimSc   = 1 - finalP * 0.06;
  const txRight = OI_SRC_X + OI_CARD_W * dimSc;
  const hxLeft  = OI_HUB_X - OI_HUB_R;

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Fix" title="One integration. All your keyword data." />

      {/* ── SVG: connection lines ────────────────────────────────── */}
      <svg
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        viewBox="0 0 1920 1080" fill="none"
      >
        <defs>
          <linearGradient id="kr-oi-out-grad" gradientUnits="userSpaceOnUse"
            x1={OI_HUB_X + OI_HUB_R} y1={OI_HUB_Y}
            x2={OI_AGT_X - 110} y2={OI_AGT_Y}>
            <stop offset="0%" stopColor="#831DFF" stopOpacity="0.95"/>
            <stop offset="100%" stopColor="#2BC8B7" stopOpacity="0.95"/>
          </linearGradient>
          <filter id="kr-oi-glow" filterUnits="userSpaceOnUse" x="880" y="460" width="720" height="160">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* P2: input bezier lines — each tool → hub, path-draw animation */}
        {OI_SOURCES.map((src, i) => {
          const lineP = Easing.easeInOutCubic(clamp((lt - (2.0 + i * 0.28)) / 0.85, 0, 1));
          if (lineP <= 0) return null;
          const ty = src.y + OI_CARD_H / 2;
          const dimOp = 0.62 - finalP * 0.36;
          return (
            <path key={i}
              d={`M ${txRight} ${ty} C ${txRight + 180} ${ty} ${hxLeft - 120} ${OI_HUB_Y} ${hxLeft} ${OI_HUB_Y}`}
              stroke="#94A3B8"
              strokeWidth={2}
              strokeDasharray="8 5"
              strokeLinecap="round"
              opacity={(lineP * dimOp).toFixed(3)}
              pathLength={1}
              strokeDashoffset={(1 - lineP).toFixed(4)}
            />
          );
        })}

        {/* P4: output line — hub → agent, gradient solid */}
        {outLineP > 0 && (
          <path
            d={`M ${OI_HUB_X + OI_HUB_R} ${OI_HUB_Y} C ${OI_HUB_X + 220} ${OI_HUB_Y} ${OI_AGT_X - 240} ${OI_AGT_Y} ${OI_AGT_X - 110} ${OI_AGT_Y}`}
            stroke="#94A3B8"
            strokeWidth={3.5}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1"
            strokeDashoffset={(1 - outLineP).toFixed(4)}
            filter="url(#kr-oi-glow)"
          />
        )}
      </svg>

      {/* ── P1: Tool source cards (left column) ─────────────────── */}
      {OI_SOURCES.map((src, i) => {
        const cardIn    = Easing.easeOutBack(clamp((lt - (0.25 + i * 0.22)) / 0.55, 0, 1));
        const metricsIn = Easing.easeOutExpo(clamp((lt - (0.72 + i * 0.22)) / 0.38, 0, 1));
        const dimOp  = 1 - finalP * 0.58;
        return (
          <React.Fragment key={src.name}>
            {/* Card */}
            <div style={{
              position: 'absolute',
              left: OI_SRC_X, top: src.y,
              width: OI_CARD_W, height: OI_CARD_H,
              opacity: clamp(cardIn * dimOp, 0, 1),
              transform: [
                `translateX(${((1 - cardIn) * -44).toFixed(1)}px)`,
                `perspective(800px) rotateY(${((1 - cardIn) * 10).toFixed(1)}deg)`,
                `scale(${dimSc.toFixed(3)})`,
              ].join(' '),
              transformOrigin: 'left center',
              filter: `blur(${(Math.max(0, (1 - cardIn) * 5)).toFixed(2)}px)`,
            }}>
              <div style={{
                width: '100%', height: '100%',
                background: C.card,
                border: `1px solid ${C.border}`,
                borderRadius: 14,
                padding: '0 14px',
                display: 'flex', alignItems: 'center', gap: 10,
                boxShadow: '0 4px 22px rgba(0,0,0,0.08)',
              }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 11, flexShrink: 0,
                  background: `${src.color}14`,
                  border: `1.5px solid ${src.color}38`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: src.color }}>{src.abbr}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ ...T.label, fontWeight: 600, color: C.fg, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {src.name}
                  </div>
                </div>
              </div>
            </div>

            {/* Metric chips — below the card */}
            <div style={{
              position: 'absolute',
              left: OI_SRC_X, top: src.y + OI_CARD_H + 6,
              display: 'flex', gap: 5,
              opacity: clamp(metricsIn * dimOp, 0, 1),
              transform: [
                `translateX(${((1 - cardIn) * -44).toFixed(1)}px)`,
                `translateY(${((1 - metricsIn) * 6).toFixed(1)}px)`,
              ].join(' '),
              pointerEvents: 'none',
            }}>
              {src.metrics.map((m, mi) => (
                <div key={mi} style={{
                  padding: '5px 11px',
                  borderRadius: 8,
                  background: mi === 0 ? `${src.color}16` : 'rgba(128,128,128,0.08)',
                  border: `1px solid ${mi === 0 ? src.color + '32' : 'rgba(128,128,128,0.14)'}`,
                  display: 'flex', alignItems: 'center', gap: 5,
                }}>
                  <span style={{ fontSize: 11, fontWeight: 500, color: C.muted, letterSpacing: '0.04em' }}>{m.label}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: mi === 0 ? src.color : C.fg, letterSpacing: '0.02em' }}>{m.value}</span>
                </div>
              ))}
            </div>
          </React.Fragment>
        );
      })}

      {/* ── MCP360 hub (center) — P3 zooms in ──────────────────── */}
      <div style={{
        position: 'absolute',
        left: OI_HUB_X - 60, top: OI_HUB_Y - 60,
        width: 120, height: 120,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        {/* Pulse rings — grow during phase 3 focus */}
        {[2.2, 1.68, 1.25].map((s, ri) => (
          <div key={ri} style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: `1px solid #831DFF`,
            opacity: hubIn * (0.055 + ri * 0.055),
            transform: `scale(${(s * hubScale * (ri === 0 ? hubPulse : 1)).toFixed(4)})`,
          }} />
        ))}
        {/* Hub disk */}
        <div style={{
          width: 108, height: 108, borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 32%, rgba(131,29,255,0.26), rgba(131,29,255,0.08))',
          border: `2.5px solid #831DFF`,
          boxShadow: `0 0 ${(28 + zoomP * 24).toFixed(0)}px rgba(131,29,255,${(hubIn * 0.26 + zoomP * 0.14).toFixed(3)}), inset 0 1px 0 rgba(255,255,255,0.10)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          opacity: hubIn,
          transform: `scale(${((0.3 + hubIn * 0.7) * hubScale).toFixed(4)})`,
        }}>
          <img src={mcp360Symbol} alt="MCP360" style={{ width: 48, height: 48, display: 'block' }} />
        </div>
      </div>

      {/* "Single integration point" label under hub */}
      <div style={{
        position: 'absolute',
        left: OI_HUB_X - 130, top: OI_HUB_Y + 72,
        width: 260, textAlign: 'center',
        opacity: labelIn,
        transform: `translateY(${((1 - labelIn) * 10).toFixed(1)}px)`,
        pointerEvents: 'none',
      }}>
        <span style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.purple }}>
          Single integration point
        </span>
      </div>

      {/* ── P4: AI Agent card (right) ────────────────────────────── */}
      <div style={{
        position: 'absolute',
        left: OI_AGT_X - 110, top: OI_AGT_Y - 76,
        width: 220, height: 152,
        background: C.card,
        border: `1.5px solid ${C.border}`,
        borderRadius: 24,
        boxShadow: '0 18px 56px rgba(0,0,0,0.10)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
        opacity: agentIn,
        transform: `translateX(${((1 - agentIn) * 44).toFixed(1)}px) scale(${(0.82 + agentIn * 0.18).toFixed(4)})`,
        filter: `blur(${(Math.max(0, (1 - agentIn) * 8)).toFixed(2)}px)`,
      }}>
        {/* Robot face icon */}
        <div style={{
          width: 56, height: 56, borderRadius: 14,
          background: 'hsl(var(--muted) / 0.12)',
          border: `1px solid ${C.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width={34} height={34} viewBox="0 0 34 34" fill="none">
            <rect x={4} y={8} width={26} height={20} rx={5.5} stroke={C.muted} strokeWidth={1.8}/>
            <circle cx={12.5} cy={18} r={2.8} fill={C.muted}/>
            <circle cx={21.5} cy={18} r={2.8} fill={C.muted}/>
            <line x1={17} y1={5} x2={17} y2={8} stroke={C.muted} strokeWidth={1.8} strokeLinecap="round"/>
            <circle cx={17} cy={4} r={2} fill={C.muted}/>
            <rect x={1.5} y={14} width={2.5} height={7} rx={1.2} fill={C.muted} opacity={0.35}/>
            <rect x={30} y={14} width={2.5} height={7} rx={1.2} fill={C.muted} opacity={0.35}/>
          </svg>
        </div>

        <div style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.11em', textTransform: 'uppercase', color: C.muted }}>
          AI Agent
        </div>

        {/* P4→P5 chip crossfade: "keyword access" → "connected ✓" */}
        <div style={{ position: 'relative', height: 30, width: '100%', display: 'flex', justifyContent: 'center' }}>
          <div style={{
            position: 'absolute',
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 9999,
            background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.28)',
            opacity: clamp(1 - chipSwap * 2, 0, 1), whiteSpace: 'nowrap',
          }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: C.green, opacity: 0.65 + 0.35 * Math.abs(Math.sin(lt * 3.0)) }}/>
            <span style={{ ...T.micro, fontWeight: 600, color: C.green }}>keyword access</span>
          </div>
          <div style={{
            position: 'absolute',
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 9999,
            background: 'rgba(34,197,94,0.12)', border: '1.5px solid rgba(34,197,94,0.42)',
            opacity: clamp(chipSwap * 2 - 1, 0, 1),
            transform: `scale(${clamp(0.55 + clamp(chipSwap * 2 - 1, 0, 1) * 0.45, 0.55, 1.05).toFixed(3)})`,
            whiteSpace: 'nowrap',
          }}>
            <svg width={13} height={13} viewBox="0 0 13 13" fill="none">
              <circle cx={6.5} cy={6.5} r={5.5} stroke={C.green} strokeWidth={1.5}/>
              <path d="M4 6.5 L5.8 8.3 L9 5" stroke={C.green} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span style={{ ...T.micro, fontWeight: 600, color: C.green }}>connected</span>
          </div>
        </div>
      </div>

      {/* ── P5 + caption ─────────────────────────────────────────── */}
      <div style={{
        position: 'absolute', bottom: 70, left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
        opacity: captionP,
        transform: `translateY(${((1 - captionP) * 20).toFixed(1)}px)`,
        filter: `blur(${(Math.max(0, (1 - captionP) * 5)).toFixed(2)}px)`,
        pointerEvents: 'none',
      }}>
        <div style={{ ...T.title3, fontWeight: 700, color: C.fg, textAlign: 'center' }}>
          No logins. No tabs. Just one API call.
        </div>
        <div style={{ ...T.body, color: C.muted, textAlign: 'center' }}>
          Your agent gets keyword data through one unified gateway.
        </div>
      </div>

    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_AgentKeywords — 32 → 39 s (7 s)
// VO: "So your agent can understand the right keywords for your topic,
//      without waiting on you to pull the data."
// ════════════════════════════════════════════════════════════════════════════

const AK_KW_DATA = [
  { rank: 1, label: 'AI customer support tools', score: 92, tag: 'Quick Win', tagColor: '#22C55E' },
  { rank: 2, label: 'chatbot automation',         score: 87, tag: 'Strong',   tagColor: '#4285F4' },
  { rank: 3, label: 'support ticket AI',          score: 76, tag: 'High',     tagColor: '#F97316' },
];

const AK_INT_ROWS = [
  { label: 'Understanding topic',   delay: 0    },
  { label: 'Scanning data sources', delay: 0.45 },
  { label: 'Ranking opportunities', delay: 0.90 },
];

export function Scene_AgentKeywords() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25; // 7 s → 8.75 lt units

  // Layout constants
  const HUB_CX    = 290;
  const HUB_CY    = 510;
  const HUB_R     = 54;
  const CARD_CX   = 870;
  const CARD_CY   = 510;
  const CARD_W_SM = 170;
  const CARD_H_SM = 240;
  const CARD_W_LG = 300;
  const CARD_H_LG = 360;

  // Phase progressions
  const hubIn      = Easing.easeOutBack(clamp(lt / 0.8, 0, 1));
  const hubPulse   = 1 + 0.035 * Math.sin(lt * 2.2);
  const agentIn    = Easing.easeOutBack(clamp(lt / 0.65, 0, 1));
  const chipIn     = Easing.easeOutCubic(clamp((lt - 0.4) / 0.5, 0, 1));
  const connP      = Easing.easeInOutCubic(clamp((lt - 1.5) / 0.85, 0, 1));
  const zoomP      = Easing.easeInOutCubic(clamp((lt - 1.8) / 1.2, 0, 1));
  const glowP      = Easing.easeOutCubic(clamp((lt - 2.2) / 0.8, 0, 1));
  const slideOut   = Easing.easeInOutCubic(clamp((lt - 5.2) / 0.5, 0, 1));
  const resHeaderP = Easing.easeOutCubic(clamp((lt - 5.3) / 0.5, 0, 1));
  const captionP   = Easing.easeOutCubic(clamp((lt - 7.0) / 0.65, 0, 1));

  // Card morphs from small → large, centered at (CARD_CX, CARD_CY)
  const cardW = CARD_W_SM + zoomP * (CARD_W_LG - CARD_W_SM);
  const cardH = CARD_H_SM + zoomP * (CARD_H_LG - CARD_H_SM);
  const cardL = CARD_CX - cardW / 2;
  const cardT = CARD_CY - cardH / 2;

  // Results panel sits to the right of the fully-expanded card
  const RES_L = CARD_CX + CARD_W_LG / 2 + 22; // 1037
  const RES_T = CARD_CY - 195;                  // 315
  const RES_W = 620;

  // Connector: hub right edge → card left edge (tracks zoom)
  const connStartX = HUB_CX + HUB_R;
  const connStartY = HUB_CY;
  const connEndX   = cardL;
  const connEndY   = CARD_CY;

  // Subtle processing shake (bell-curve peak mid-P3)
  const shakeBase = clamp((lt - 3.0) / 2.0, 0, 1);
  const shakeAmt  = shakeBase * (1 - shakeBase) * 4 * 2.0 * Math.sin(lt * 18);

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Smart Research" title="Your agent finds the right keywords — automatically." />

      {/* ── SVG: hub → agent connector ───────────────────────────────── */}
      <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}
        viewBox="0 0 1920 1080" fill="none">
        <defs>
          <linearGradient id="ak-conn-g" gradientUnits="userSpaceOnUse"
            x1={connStartX} y1={connStartY} x2={connEndX} y2={connEndY}>
            <stop offset="0%" stopColor="#831DFF" stopOpacity="0.45"/>
            <stop offset="100%" stopColor="#831DFF" stopOpacity="0.90"/>
          </linearGradient>
        </defs>

        {connP > 0 && (
          <path
            d={`M ${connStartX} ${connStartY} C ${connStartX + 180} ${connStartY} ${connEndX - 160} ${connEndY} ${connEndX} ${connEndY}`}
            stroke="url(#ak-conn-g)"
            strokeWidth={2.5}
            strokeDasharray="8 5"
            strokeLinecap="round"
            opacity={connP * 0.85}
            pathLength={1}
            strokeDashoffset={(1 - connP).toFixed(4)}
          />
        )}
      </svg>

      {/* ── P1: MCP360 hub ───────────────────────────────────────────── */}
      <div style={{
        position: 'absolute',
        left: HUB_CX - 70, top: HUB_CY - 70,
        width: 140, height: 140,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none', opacity: hubIn,
      }}>
        {[2.1, 1.62, 1.22].map((s, ri) => (
          <div key={ri} style={{
            position: 'absolute', inset: 0, borderRadius: '50%',
            border: '1px solid #831DFF',
            opacity: hubIn * (0.055 + ri * 0.05),
            transform: `scale(${(s * hubPulse).toFixed(4)})`,
          }} />
        ))}
        <div style={{
          width: 108, height: 108, borderRadius: '50%',
          background: 'radial-gradient(circle at 38% 32%, rgba(131,29,255,0.22), rgba(131,29,255,0.07))',
          border: '2.5px solid #831DFF',
          boxShadow: `0 0 28px rgba(131,29,255,${(hubIn * 0.24).toFixed(3)})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transform: `scale(${(0.3 + hubIn * 0.7).toFixed(4)})`,
        }}>
          <img src={mcp360Symbol} alt="MCP360" style={{ width: 48, height: 48 }} />
        </div>
      </div>
      <div style={{
        position: 'absolute',
        left: HUB_CX - 60, top: HUB_CY + 76,
        width: 120, textAlign: 'center',
        ...T.micro, fontWeight: 700, color: '#831DFF',
        letterSpacing: '0.12em', textTransform: 'uppercase',
        opacity: hubIn * 0.80,
      }}>
        MCP360
      </div>

      {/* ── P1: Topic chip — sits ON the connector line as a topic node ── */}
      <div style={{
        position: 'absolute',
        left: HUB_CX + HUB_R + 44,
        top: HUB_CY,
        transform: `translateY(-50%) translateX(${((1 - chipIn) * 14).toFixed(1)}px)`,
        opacity: chipIn,
        filter: `blur(${(Math.max(0, (1 - chipIn) * 4)).toFixed(2)}px)`,
        zIndex: 2,
      }}>
        <div style={{
          position: 'relative',
          display: 'inline-flex', flexDirection: 'column',
          background: C.card,
          backgroundImage: 'linear-gradient(180deg, rgba(131,29,255,0.07), rgba(131,29,255,0.02))',
          border: '1.5px solid #831DFF35',
          borderRadius: 16, padding: '12px 24px',
          boxShadow: '0 6px 22px rgba(131,29,255,0.10), inset 0 1px 0 rgba(255,255,255,0.6)',
        }}>
          {/* Left entry node */}
          <div style={{
            position: 'absolute', left: -5, top: '50%',
            transform: 'translateY(-50%)',
            width: 10, height: 10, borderRadius: '50%',
            background: '#831DFF',
            boxShadow: '0 0 8px rgba(131,29,255,0.55)',
          }} />
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            ...T.micro, color: '#831DFF', fontWeight: 700,
            marginBottom: 6, letterSpacing: '0.14em', textTransform: 'uppercase',
          }}>
            <svg width={9} height={9} viewBox="0 0 12 12" fill="none">
              <circle cx={6} cy={6} r={3.5} fill="#831DFF" opacity={0.4} />
              <circle cx={6} cy={6} r={1.8} fill="#831DFF" />
            </svg>
            Topic
          </div>
          <div style={{
            ...T.label, fontWeight: 700, color: C.fg,
            letterSpacing: '-0.015em', whiteSpace: 'nowrap',
          }}>
            AI customer support tools
          </div>
        </div>
        {/* Right exit arrow */}
        <div style={{
          position: 'absolute', right: -9, top: '50%',
          transform: 'translateY(-50%)',
          width: 0, height: 0,
          borderTop: '7px solid transparent',
          borderBottom: '7px solid transparent',
          borderLeft: '9px solid #831DFF',
          filter: 'drop-shadow(0 0 6px rgba(131,29,255,0.45))',
        }} />
      </div>

      {/* ── P1+P2: AI Agent card (morphs small → large) ──────────────── */}
      <div style={{
        position: 'absolute',
        left: cardL, top: cardT,
        width: cardW, height: cardH,
        background: C.card, border: `1.5px solid ${C.border}`,
        borderRadius: 22, overflow: 'hidden',
        boxShadow: [
          '0 1px 0 rgba(255,255,255,0.6) inset',
          '0 2px 6px rgba(15,23,42,0.04)',
          '0 18px 44px rgba(15,23,42,0.10)',
          glowP > 0 ? `0 0 ${Math.round(glowP * 38)}px rgba(131,29,255,${(glowP * 0.20).toFixed(3)})` : '',
        ].filter(Boolean).join(', '),
        opacity: agentIn,
        transform: `translateX(${((1 - agentIn) * 30 + shakeAmt).toFixed(2)}px)`,
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Header */}
        <div style={{
          padding: `${Math.round(16 + zoomP * 6)}px ${Math.round(12 + zoomP * 8)}px 12px`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
        }}>
          <div style={{
            width: 52, height: 52, borderRadius: 14,
            background: glowP > 0
              ? `linear-gradient(135deg, rgba(131,29,255,${(glowP * 0.10).toFixed(3)}), rgba(131,29,255,${(glowP * 0.04).toFixed(3)}))`
              : 'hsl(var(--muted) / 0.10)',
            border: `1px solid ${glowP > 0.2 ? `rgba(131,29,255,${(glowP * 0.32).toFixed(3)})` : C.border}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)',
          }}>
            <svg width={30} height={30} viewBox="0 0 34 34" fill="none">
              <rect x={4} y={8} width={26} height={20} rx={5.5} stroke={glowP > 0.5 ? '#831DFF' : C.muted} strokeWidth={1.8}/>
              <circle cx={12.5} cy={18} r={2.8} fill={glowP > 0.5 ? '#831DFF' : C.muted}/>
              <circle cx={21.5} cy={18} r={2.8} fill={glowP > 0.5 ? '#831DFF' : C.muted}/>
              <line x1={17} y1={5} x2={17} y2={8} stroke={glowP > 0.5 ? '#831DFF' : C.muted} strokeWidth={1.8} strokeLinecap="round"/>
              <circle cx={17} cy={4} r={2} fill={glowP > 0.5 ? '#831DFF' : C.muted}/>
            </svg>
          </div>
          <div style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.muted }}>
            AI Agent
          </div>
        </div>

        <div style={{ height: 1, background: C.border, margin: '0 16px', opacity: zoomP * 0.6 }} />

        {/* P3: Processing rows */}
        <div style={{
          padding: `${Math.round(zoomP * 18)}px 18px ${Math.round(zoomP * 4)}px`,
          display: 'flex', flexDirection: 'column', gap: 14,
          opacity: zoomP,
          flex: 1,
        }}>
          {AK_INT_ROWS.map((row, i) => {
            const rowInP    = clamp(Easing.easeOutBack(clamp((lt - (3.0 + row.delay)) / 0.6, 0, 1)), 0, 1);
            const rawP      = clamp((lt - (3.0 + row.delay + 0.25)) / 1.3, 0, 1);
            const progressP = Easing.easeOutCubic(rawP);
            const isDone    = progressP >= 0.995;
            const isActive  = progressP > 0.02 && !isDone;
            if (rowInP <= 0) return null;
            const pct = Math.round(progressP * 100);
            return (
              <div key={i} style={{
                opacity: rowInP * (1 - slideOut),
                transform: `translateX(${((1 - rowInP) * 20 + slideOut * 280).toFixed(1)}px)`,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{
                    ...T.micro, fontWeight: isActive ? 700 : 600,
                    color: isDone ? C.fg : isActive ? '#831DFF' : C.muted,
                    flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    letterSpacing: '-0.005em',
                  }}>
                    {row.label}
                  </span>
                  <span style={{
                    ...T.micro, fontWeight: 700,
                    color: isDone ? '#831DFF' : C.muted,
                    fontVariantNumeric: 'tabular-nums',
                    opacity: rawP > 0.02 ? 1 : 0.4,
                  }}>
                    {isDone ? '' : `${pct}%`}
                  </span>
                  {isDone && (
                    <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
                      <path d="M2.5 6.2 L5 8.5 L9.6 3.5" stroke="#831DFF" strokeWidth={2}
                        strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <div style={{
                  position: 'relative', height: 6, borderRadius: 999,
                  background: 'hsl(var(--muted) / 0.45)', overflow: 'hidden',
                  boxShadow: 'inset 0 0 0 1px rgba(131,29,255,0.06)',
                }}>
                  <div style={{
                    position: 'absolute', inset: 0,
                    width: `${(progressP * 100).toFixed(2)}%`,
                    background: 'linear-gradient(90deg, rgba(131,29,255,0.5) 0%, #831DFF 60%, #A855F7 100%)',
                    borderRadius: 999,
                  }} />
                  {isActive && (
                    <div style={{
                      position: 'absolute', top: -2, bottom: -2,
                      left: `calc(${(progressP * 100).toFixed(2)}% - 12px)`,
                      width: 16, borderRadius: '50%',
                      background: 'radial-gradient(circle, #A855F7 0%, rgba(131,29,255,0.5) 40%, transparent 70%)',
                    }} />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* P4: Done panel */}
        {slideOut > 0.05 && (() => {
          const doneIn  = Easing.easeOutBack(clamp((lt - 5.45) / 0.55, 0, 1));
          const stampIn = Easing.easeOutBack(clamp((lt - 5.65) / 0.45, 0, 1));
          const numP    = clamp((lt - 5.85) / 0.55, 0, 1);
          const displayNum = Math.round(3 * numP);
          return (
            <div style={{
              position: 'absolute', left: 0, right: 0, top: 116, bottom: 0,
              padding: '0 18px',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 10,
              opacity: doneIn, pointerEvents: 'none',
              background: `radial-gradient(circle at 50% 45%, rgba(131,29,255,${(doneIn * 0.08).toFixed(3)}), transparent 70%)`,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, #831DFF, #A855F7)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 8px 22px rgba(131,29,255,0.32), inset 0 1px 0 rgba(255,255,255,0.45)`,
                transform: `scale(${(0.4 + stampIn * 0.6).toFixed(3)})`,
                opacity: stampIn,
              }}>
                <svg width={28} height={28} viewBox="0 0 24 24" fill="none">
                  <path d="M5 12 L10 17 L19 7"
                    stroke="white" strokeWidth={2.6}
                    strokeLinecap="round" strokeLinejoin="round"
                    strokeDasharray={32}
                    strokeDashoffset={(32 * (1 - stampIn)).toFixed(2)}
                  />
                </svg>
              </div>
              <div style={{
                ...T.micro, fontWeight: 700, color: '#831DFF',
                letterSpacing: '0.14em', textTransform: 'uppercase',
                opacity: clamp(stampIn * 1.2, 0, 1),
              }}>
                Analysis Complete
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, opacity: clamp(numP * 1.4, 0, 1) }}>
                <span style={{
                  ...T.numMd, fontWeight: 800, color: C.fg,
                  letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums',
                }}>{displayNum}</span>
                <span style={{ ...T.label, color: C.muted, fontWeight: 600 }}>opportunities</span>
              </div>
            </div>
          );
        })()}

        {/* Status footer */}
        {(() => {
          const doneCount = AK_INT_ROWS.filter((row) =>
            Easing.easeOutCubic(clamp((lt - (3.0 + row.delay + 0.25)) / 1.3, 0, 1)) >= 0.995
          ).length;
          const allDone  = doneCount === AK_INT_ROWS.length;
          const footerOp = clamp(zoomP * 1.6 - 0.4, 0, 1) * (1 - slideOut);
          const beat     = Math.sin(lt * 3.2) * 0.5 + 0.5;
          return (
            <div style={{
              padding: '12px 18px 16px',
              borderTop: `1px solid ${C.border}`,
              background: 'hsl(var(--muted) / 0.22)',
              display: 'flex', alignItems: 'center', gap: 10,
              opacity: footerOp,
              transform: `translateX(${(slideOut * 280).toFixed(1)}px)`,
            }}>
              <div style={{ position: 'relative', width: 12, height: 12, flexShrink: 0 }}>
                {!allDone && (
                  <div style={{
                    position: 'absolute', inset: -2, borderRadius: '50%',
                    background: 'rgba(131,29,255,0.30)',
                    transform: `scale(${(1 + beat * 0.6).toFixed(3)})`,
                    opacity: beat * 0.7,
                  }} />
                )}
                <div style={{
                  position: 'absolute', inset: 2, borderRadius: '50%',
                  background: allDone ? '#22C55E' : '#831DFF',
                  boxShadow: allDone ? '0 0 8px #22C55Eaa' : '0 0 6px #831DFFaa',
                }} />
              </div>
              <span style={{
                ...T.micro, fontWeight: 700,
                color: allDone ? '#22C55E' : '#831DFF',
                letterSpacing: '0.08em', textTransform: 'uppercase', flex: 1,
              }}>
                {allDone ? 'Ready' : 'Processing'}
              </span>
              <span style={{ ...T.micro, fontWeight: 600, color: C.muted, fontVariantNumeric: 'tabular-nums' }}>
                {doneCount}/{AK_INT_ROWS.length}
              </span>
            </div>
          );
        })()}
      </div>

      {/* ── P4: Keyword results panel ─────────────────────────────────── */}
      <div style={{ position: 'absolute', left: RES_L, top: RES_T, width: RES_W }}>
        <div style={{
          ...T.micro, fontWeight: 700, letterSpacing: '0.13em', textTransform: 'uppercase',
          color: '#831DFF', marginBottom: 16,
          opacity: resHeaderP,
          transform: `translateY(${((1 - resHeaderP) * 8).toFixed(1)}px)`,
        }}>
          Keyword Opportunities
        </div>

        {AK_KW_DATA.map((kw, i) => {
          const rowP        = clamp(Easing.easeOutBack(clamp((lt - (5.6 + i * 0.38)) / 0.58, 0, 1)), 0, 1);
          const checkP      = clamp(Easing.easeOutBack(clamp((lt - (7.0 + i * 0.20)) / 0.40, 0, 1)), 0, 1);
          const rowCountP   = clamp((lt - (5.6 + i * 0.38)) / 0.8, 0, 1);
          const displayScore = Math.round(kw.score * rowCountP);
          if (rowP <= 0) return null;
          return (
            <div key={kw.rank} style={{
              display: 'flex', alignItems: 'center', gap: 14,
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 14, padding: '14px 18px', marginBottom: 12,
              opacity: rowP,
              transform: `translateX(${((1 - rowP) * 32).toFixed(1)}px)`,
              boxShadow: '0 3px 16px rgba(0,0,0,0.07)',
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%',
                background: '#831DFF14', border: '1.5px solid #831DFF30',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}>
                <span style={{ ...T.micro, fontWeight: 800, color: '#831DFF' }}>{kw.rank}</span>
              </div>
              <div style={{ flex: 1, ...T.label, fontWeight: 600, color: C.fg, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {kw.label}
              </div>
              <div style={{ ...T.label, fontWeight: 800, color: '#831DFF', minWidth: 32, textAlign: 'right' }}>
                {displayScore}
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 20, flexShrink: 0 }}>
                {[0.5, 0.65, 0.55, 0.82, 1.0].map((h, bi) => (
                  <div key={bi} style={{ width: 5, height: `${h * 100}%`, borderRadius: 2, background: kw.tagColor, opacity: 0.60 }} />
                ))}
              </div>
              <div style={{
                padding: '4px 11px', borderRadius: 9999,
                background: `${kw.tagColor}18`, border: `1px solid ${kw.tagColor}40`, flexShrink: 0,
              }}>
                <span style={{ ...T.micro, fontWeight: 700, color: kw.tagColor }}>{kw.tag}</span>
              </div>
              <div style={{
                width: 22, height: 22, borderRadius: '50%',
                border: `1.5px solid ${kw.tagColor}55`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                opacity: checkP, transform: `scale(${checkP.toFixed(3)})`, flexShrink: 0,
              }}>
                <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
                  <path d="M2.5 6L5 8.5L9.5 3.5" stroke={kw.tagColor} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
          );
        })}

        <div style={{
          textAlign: 'center', ...T.label, color: C.muted, letterSpacing: '0.20em',
          opacity: Easing.easeOutCubic(clamp((lt - 7.2) / 0.4, 0, 1)),
        }}>· · ·</div>
      </div>

      {/* ── P5: Caption ──────────────────────────────────────────────── */}
      <div style={{
        position: 'absolute', bottom: 70, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: captionP,
        transform: `translateY(${((1 - captionP) * 20).toFixed(1)}px)`,
        filter: `blur(${(Math.max(0, (1 - captionP) * 5)).toFixed(2)}px)`,
        pointerEvents: 'none',
      }}>
        <div style={{ ...T.title3, fontWeight: 700, color: C.fg, textAlign: 'center' }}>
          From topic to ranked keyword opportunities in seconds.
        </div>
      </div>

    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_TheQuestion — 16 → 22 s (6 s)
// VO: "Content teams do not need more keyword lists.
//      They need a clear answer to one simple question."
// ════════════════════════════════════════════════════════════════════════════
const TQ_CARDS = [
  { label: 'Content Agent',  icon: 'people', campaigns: 12, keywords: 8,  hours: 3, delay: 0.50, color: '#4285F4' },
  { label: 'SEO Agent',      icon: 'cart',   campaigns: 18, keywords: 5,  hours: 5, delay: 3.40, color: '#EF4444' },
  { label: 'Campaign Agent', icon: 'box',    campaigns: 8,  keywords: 20, hours: 8, delay: 6.30, color: '#8B5CF6' },
];

// Canvas 1920×1080. Cards centered at x≈[546, 958, 1374], y≈497.
// x_offset = (960 − card_x) × scale  →  brings card center to canvas center.
// y_offset = (540 − 497) × scale     →  lifts slightly into vertical center.
const TQ_CAM_SHOTS = [
  { at: 0,    scale: 1.0,  x:    0, y:  0 },  // wide — card 0 entering
  { at: 1.6,  scale: 1.38, x:  571, y: 59 },  // focus card 0 — Agency Client
  { at: 3.4,  scale: 1.38, x:    3, y: 59 },  // pan → card 1 as it appears
  { at: 6.3,  scale: 1.38, x: -565, y: 59 },  // pan → card 2 as it appears
  { at: 9.5,  scale: 1.0,  x:    0, y:  0 },  // zoom back out — wide
];

function TQIcon({ type, color }) {
  if (type === 'people') return (
    <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
      <circle cx={11} cy={8} r={4} stroke={color} strokeWidth={1.8}/>
      <path d="M3 24 C3 18 6.5 15.5 11 15.5 S19 18 19 24" stroke={color} strokeWidth={1.8} strokeLinecap="round"/>
      <circle cx={20} cy={8} r={3} stroke={color} strokeWidth={1.5} opacity={0.55}/>
      <path d="M18 16.5 C21 17 24 19 24 23" stroke={color} strokeWidth={1.5} strokeLinecap="round" opacity={0.55}/>
    </svg>
  );
  if (type === 'cart') return (
    <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
      <path d="M3 4 H7 L10 18 H22 L25 9 H9" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx={11} cy={22.5} r={1.8} fill={color}/>
      <circle cx={21} cy={22.5} r={1.8} fill={color}/>
    </svg>
  );
  return (
    <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
      <rect x={4} y={9} width={20} height={16} rx={2.5} stroke={color} strokeWidth={1.8}/>
      <path d="M4 14.5 H24" stroke={color} strokeWidth={1.8}/>
      <path d="M14 9 V25" stroke={color} strokeWidth={1.5}/>
      <path d="M9 4.5 L14 9 L19 4.5" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export function Scene_TheQuestion() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  const TQ_CARD_W = 360;
  const TQ_CARD_H = 310;
  const TQ_GAP    = 52;
  const totalW    = TQ_CARD_W * 3 + TQ_GAP * 2; // 1188

  const words    = ['Your', 'agents,', 'fully', 'equipped.'];
  const cardsOut = Easing.easeInCubic(clamp((lt - 10.3) / 0.70, 0, 1));
  const connP01  = Easing.easeInOutCubic(clamp((lt - 2.5) / 0.9, 0, 1));
  const connP12  = Easing.easeInOutCubic(clamp((lt - 5.5) / 0.9, 0, 1));
  const subIn    = Easing.easeOutCubic(clamp((lt - 12.0) / 0.5, 0, 1));

  // Card center-x positions within totalW
  const cardCX = [
    TQ_CARD_W / 2,
    TQ_CARD_W + TQ_GAP + TQ_CARD_W / 2,
    TQ_CARD_W * 2 + TQ_GAP * 2 + TQ_CARD_W / 2,
  ];

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Solution" />

      {/* ── Cards section — CameraRig zooms into each card in sequence ── */}
      <CameraRig shots={TQ_CAM_SHOTS} transition={0.85} perspective={1400}>
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: `translate(-50%, calc(-50% - 16px)) translateY(${(-cardsOut * 40).toFixed(1)}px) translateZ(0)`,
        opacity: 1 - cardsOut,
        filter: `blur(${(cardsOut * 9).toFixed(2)}px)`,
        willChange: 'transform, opacity, filter',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}>
        {/* Cards row */}
        <div style={{ display: 'flex', gap: TQ_GAP }}>
          {TQ_CARDS.map((card, i) => {
            const dur    = 0.58;
            const cardIn = Easing.easeOutBack(clamp((lt - card.delay) / dur, 0, 1));

            // Hours count-up
            const countStart   = card.delay + 0.55;
            const countP       = Easing.easeOutCubic(clamp((lt - countStart) / 1.35, 0, 1));
            const displayH     = Math.round(countP * card.hours);
            const badgeSettled = lt > countStart + 1.45;
            const badgePulse   = badgeSettled
              ? 1 + 0.06 * Math.sin((lt - (countStart + 1.45)) * 2.6 + i * 0.85)
              : 1;

            // Per-card float + 3D tilt (after entrance settles)
            const floatT = Math.max(0, lt - (card.delay + dur + 0.1));
            const floatY = Math.sin(floatT * 0.72 + i * 1.2) * 5;
            const tiltX  = Math.sin(floatT * 0.52 + i * 0.85) * 1.8;
            const tiltY  = Math.cos(floatT * 0.42 + i * 1.05) * 2.5;

            // Shake / burden — builds from 4.5s, peaks ~2px
            const shakeT   = Math.max(0, lt - 4.5);
            const shakeAmp = Math.min(2.0, shakeT * 0.28);
            const shakeX   = Math.sin(shakeT * 7.2 + i * 2.4) * shakeAmp;

            return (
              <div key={card.label} style={{ position: 'relative', flexShrink: 0, width: TQ_CARD_W }}>

                {/* Ghost echo cards — offset behind to show "stacking projects" */}
                {[2, 1].map((g) => (
                  <div key={g} style={{
                    position: 'absolute',
                    top: g * 6, left: g * 5,
                    width: TQ_CARD_W, height: TQ_CARD_H,
                    background: C.card,
                    border: `1px solid ${C.border}`,
                    borderRadius: 24,
                    opacity: Math.max(0, cardIn - 0.1) * (g === 1 ? 0.28 : 0.16),
                    zIndex: -g,
                  }} />
                ))}

                {/* Main card */}
                <div style={{
                  width: TQ_CARD_W, height: TQ_CARD_H,
                  background: C.card,
                  border: `1px solid ${C.border}`,
                  borderRadius: 24,
                  padding: '26px 30px',
                  boxShadow: '0 16px 52px rgba(0,0,0,0.09)',
                  opacity: cardIn,
                  transform: [
                    'perspective(900px)',
                    `translateY(${((1 - cardIn) * 52 + floatY).toFixed(2)}px)`,
                    `translateX(${shakeX.toFixed(2)}px)`,
                    `rotateX(${((1 - cardIn) * 4 + tiltX).toFixed(2)}deg)`,
                    `rotateY(${((1 - cardIn) * 2 + tiltY).toFixed(2)}deg)`,
                    `scale(${(0.88 + cardIn * 0.12).toFixed(4)})`,
                  ].join(' '),
                  filter: `blur(${(Math.max(0, (1 - cardIn) * 6)).toFixed(2)}px)`,
                  display: 'flex', flexDirection: 'column',
                  textAlign: 'left', position: 'relative', zIndex: 1,
                  willChange: 'transform, opacity',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}>

                  {/* Top row: icon + three-dot menu */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: 14,
                      background: `${card.color}12`, border: `1px solid ${card.color}22`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <TQIcon type={card.icon} color={card.color} />
                    </div>
                    <div style={{ display: 'flex', gap: 4, paddingTop: 6 }}>
                      {[0, 1, 2].map((d) => (
                        <div key={d} style={{ width: 4, height: 4, borderRadius: '50%', background: C.muted, opacity: 0.35 }} />
                      ))}
                    </div>
                  </div>

                  {/* Title */}
                  <div style={{ ...T.title3, fontWeight: 700, color: C.fg, marginBottom: 14 }}>
                    {card.label}
                  </div>

                  {/* Stats row */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, ...T.micro, color: C.muted, marginBottom: 'auto' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
                        <rect x={1} y={5} width={2} height={6} rx={0.8} fill="currentColor" opacity={0.4}/>
                        <rect x={4.5} y={3} width={2} height={8} rx={0.8} fill="currentColor" opacity={0.65}/>
                        <rect x={8} y={1} width={2} height={10} rx={0.8} fill="currentColor"/>
                      </svg>
                      {card.campaigns} tasks/day
                    </span>
                    <span style={{ width: 1, height: 12, background: C.border, flexShrink: 0 }} />
                    <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
                        <circle cx={5} cy={5} r={3.5} stroke="currentColor" strokeWidth={1.2}/>
                        <path d="M7.8 7.8 L10.5 10.5" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round"/>
                      </svg>
                      {card.keywords} queries/run
                    </span>
                  </div>

                  {/* Count-up hours badge */}
                  <div style={{ marginTop: 22 }}>
                    <div style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '8px 18px', borderRadius: 9999,
                      background: '#FEF2F2', border: '2px solid #FCA5A5',
                      transform: `scale(${badgePulse.toFixed(4)})`,
                      transformOrigin: 'left center',
                    }}>
                      <svg width={14} height={14} viewBox="0 0 14 14" fill="none">
                        <circle cx={7} cy={7} r={5.5} stroke={C.red} strokeWidth={1.5}/>
                        <path d="M7 4 V7 L9.5 9" stroke={C.red} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      <span style={{ ...T.label, fontWeight: 700, color: C.red }}>
                        blocked — no API
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Dotted connector SVG — traces sequentially: 0→1 then 1→2 */}
        <svg
          width={totalW} height={55}
          viewBox={`0 0 ${totalW} 55`}
          style={{ display: 'block', marginTop: 4, overflow: 'visible' }}
          fill="none"
        >
          {/* Node circles — appear as thread reaches each card */}
          <circle cx={cardCX[0]} cy={8} r={4.5}
            fill="none" stroke={C.blue} strokeWidth={1.5}
            opacity={connP01 > 0 ? 0.5 : 0}
          />
          <circle cx={cardCX[1]} cy={8} r={4.5}
            fill="none" stroke={C.red} strokeWidth={1.5}
            opacity={connP01 >= 1 ? 0.5 : 0}
          />
          <circle cx={cardCX[2]} cy={8} r={4.5}
            fill="none" stroke={TQ_CARDS[2].color} strokeWidth={1.5}
            opacity={connP12 >= 1 ? 0.5 : 0}
          />
          {/* Segment 0→1 */}
          <path
            d={`M ${cardCX[0]} 8 Q ${(cardCX[0] + cardCX[1]) / 2} 46 ${cardCX[1]} 8`}
            stroke={C.blue} strokeWidth={1.5}
            strokeDasharray="6 5" strokeLinecap="round"
            opacity={0.45}
            pathLength={1}
            strokeDashoffset={(1 - connP01).toFixed(4)}
          />
          {/* Segment 1→2 */}
          <path
            d={`M ${cardCX[1]} 8 Q ${(cardCX[1] + cardCX[2]) / 2} 46 ${cardCX[2]} 8`}
            stroke={C.red} strokeWidth={1.5}
            strokeDasharray="6 5" strokeLinecap="round"
            opacity={0.45}
            pathLength={1}
            strokeDashoffset={(1 - connP12).toFixed(4)}
          />
        </svg>
      </div>
      </CameraRig>

      {/* ── Question section — centered, fades in at 10.6s (outside CameraRig) ── */}
      <div style={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center', width: 960,
      }}>
        <div style={{
          fontSize: 88, fontWeight: 700, letterSpacing: '-0.04em', lineHeight: 1.1,
          display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 18px',
        }}>
          {words.map((word, i) => {
            const e = Easing.easeOutCubic(clamp((lt - 10.6 - i * 0.13) / 0.55, 0, 1));
            return (
              <span key={word} style={{
                display: 'inline-block', opacity: e,
                transform: `translateY(${((1 - e) * 28).toFixed(2)}px)`,
                filter: `blur(${(Math.max(0, (1 - e) * 10)).toFixed(2)}px)`,
                color: word === 'equipped.' ? C.purple : C.fg,
              }}>{word}</span>
            );
          })}
        </div>

        <div style={{ width: 48, height: 2, background: C.border, borderRadius: 2, margin: '28px auto', opacity: subIn }} />

        <div style={{
          opacity: subIn,
          transform: `translateY(${((1 - subIn) * 12).toFixed(1)}px)`,
          filter: `blur(${(Math.max(0, (1 - subIn) * 4)).toFixed(2)}px)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        }}>
          <span style={{ ...T.body, color: C.muted }}>Keyword data flows directly to your agent —</span>
          <span style={{
            ...T.label, fontWeight: 700, color: C.purple,
            padding: '4px 10px', borderRadius: 9999,
            background: 'rgba(131,29,255,0.08)', border: '1px solid rgba(131,29,255,0.28)',
          }}>no manual lookups</span>
        </div>
      </div>

    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_AskMCP360 — 22 → 29 s (7 s)
// Claude-style input bar: text types in → dark pill morphs to fill full canvas.
// VO: "Instead of opening every tool manually, you ask the AI agent once."
// ════════════════════════════════════════════════════════════════════════════
const QUERY_TEXT = 'Find high-opportunity keywords for AI customer support tools. Show me search volumes and related keyword suggestions.';

// Input bar fixed dimensions — used for content layout inside expanding box
const BAR_W = 860;
const BAR_H = 68;

const SUGGESTION_PILLS = [
  { icon: '📊', label: 'Search volumes'   },
  { icon: '🔁', label: 'Related keywords' },
  { icon: '⭐', label: 'Opportunity scores' },
];

export function Scene_AskMCP360() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  // Phase 1 — text types into the input
  const TYPE_START = 0.65;
  const TYPE_DUR   = 3.1;
  const charCount  = Math.floor(clamp((lt - TYPE_START) / TYPE_DUR, 0, 1) * QUERY_TEXT.length);
  const displayText = QUERY_TEXT.slice(0, charCount);
  const showCursor  = lt > TYPE_START && charCount < QUERY_TEXT.length;

  // Send button activates when typing finishes
  const sendIn = Easing.easeOutBack(clamp((lt - (TYPE_START + TYPE_DUR)) / 0.4, 0, 1));

  // Phase 2 — dark pill morphs to fill the full 1920×1080 canvas
  const MORPH_START = TYPE_START + TYPE_DUR + 0.35; // ~4.1 s
  const MORPH_DUR   = 2.15;
  const morphP  = Easing.easeInOutCubic(clamp((lt - MORPH_START) / MORPH_DUR, 0, 1));

  // Box dims: pill → full canvas
  const boxW  = BAR_W  + (1920 - BAR_W)  * morphP;
  const boxH  = BAR_H  + (1080 - BAR_H)  * morphP;
  // Always centered in the 1920×1080 canvas
  const boxLeft = (1920 - boxW) / 2;
  const boxTop  = (1080 - boxH) / 2;
  // Border-radius pill → square
  const boxBR   = 38 * (1 - Easing.easeInCubic(morphP));

  // Offset so input content stays at the original center as box grows
  const contentOffsetX = (boxW - BAR_W) / 2;
  const contentOffsetY = (boxH - BAR_H) / 2;

  // UI elements outside the box (header, pills) fade out when morph starts
  const uiOp  = 1 - Easing.easeInOutCubic(clamp((lt - MORPH_START) / 0.55, 0, 1));
  // Input bar content fades out mid-morph
  const barContentOp = 1 - Easing.easeInCubic(clamp((morphP - 0.25) / 0.45, 0, 1));
  // Dark-window content fades in as morph nears completion
  const darkContentOp = Easing.easeOutCubic(clamp((morphP - 0.70) / 0.30, 0, 1));
  // JSON response card streams in after tool executes
  const jsonIn = Easing.easeOutCubic(clamp((lt - 6.4) / 0.4, 0, 1));

  // Whole bar fades in
  const barIn = Easing.easeOutCubic(clamp((lt - 0.15) / 0.5, 0, 1));

  return (
    <SceneRoot>

      {/* ── Header — fades out as morph starts ──────────────────────────── */}
      <div style={{
        position: 'absolute', top: HEADER_Y, left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
        textAlign: 'center', pointerEvents: 'none',
        opacity: uiOp,
        filter: `blur(${(Math.max(0, (1 - uiOp) * 5)).toFixed(2)}px)`,
      }}>
        <div style={fadeBlurUp(lt, 0, 0.4)}><Eyebrow>The Better Way</Eyebrow></div>
        <div style={{ ...T.title1, fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.10, 0.5) }}>
          Ask the AI agent once
        </div>
      </div>

      {/* ── Suggestion pills — below the bar, dark-styled ────────────────── */}
      <div style={{
        position: 'absolute',
        top: (1080 / 2) + (BAR_H / 2) + 24,
        left: 0, right: 0,
        display: 'flex', justifyContent: 'center', gap: 12,
        opacity: uiOp * Easing.easeOutCubic(clamp((lt - 0.5) / 0.45, 0, 1)),
        pointerEvents: 'none',
      }}>
        {SUGGESTION_PILLS.map(({ label }) => (
          <div key={label} style={{
            display: 'flex', alignItems: 'center',
            padding: '9px 18px', borderRadius: 9999,
            background: 'rgba(28,28,28,0.06)',
            border: '1px solid rgba(28,28,28,0.14)',
            ...T.label, color: C.muted,
          }}>
            {label}
          </div>
        ))}
      </div>

      {/* ── Full-canvas dark flood — covers edge gaps as morph expands ──── */}
      {morphP > 0 && (
        <div style={{
          position: 'absolute', inset: 0,
          background: '#1C1C1C',
          opacity: Easing.easeInCubic(clamp((morphP - 0.45) / 0.55, 0, 1)),
          pointerEvents: 'none',
        }} />
      )}

      {/* ── Morphing dark input box ──────────────────────────────────────── */}
      <div style={{
        position: 'absolute',
        left: boxLeft, top: boxTop,
        width: boxW, height: boxH,
        borderRadius: boxBR,
        background: '#1C1C1C',
        border: `1px solid rgba(255,255,255,${(0.14 * (1 - morphP)).toFixed(3)})`,
        boxShadow: morphP < 0.85 ? '0 10px 48px rgba(0,0,0,0.40)' : 'none',
        overflow: 'hidden',
        opacity: barIn,
      }}>
        {/* Input bar content — centered inside the expanding box */}
        <div style={{
          position: 'absolute',
          left: contentOffsetX, top: contentOffsetY,
          width: BAR_W, height: BAR_H,
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '0 12px 0 18px',
          opacity: barContentOp,
        }}>
          {/* + button */}
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            border: '1.5px solid rgba(255,255,255,0.22)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,0.55)" strokeWidth={2} strokeLinecap="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
          </div>

          {/* Typed text */}
          <div style={{
            flex: 1, ...T.body, color: 'rgba(255,255,255,0.9)',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {displayText
              ? (
                <>
                  {displayText}
                  {showCursor && (
                    <span style={{
                      display: 'inline-block', width: 2, height: '1em',
                      background: 'rgba(255,255,255,0.75)', marginLeft: 1,
                      verticalAlign: 'text-bottom',
                      opacity: Math.sin(lt * 6) > 0 ? 1 : 0,
                    }} />
                  )}
                </>
              )
              : <span style={{ color: 'rgba(255,255,255,0.30)' }}>Ask anything</span>
            }
          </div>

          {/* Right controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            {/* "Thinking" badge */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4,
              ...T.micro, color: 'rgba(255,255,255,0.45)',
              padding: '5px 10px', borderRadius: 9999,
              border: '1px solid rgba(255,255,255,0.14)',
            }}>
              Thinking
              <svg width={10} height={10} viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                <path d="m6 9 6 6 6-6"/>
              </svg>
            </div>

            {/* Mic */}
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none"
              stroke="rgba(255,255,255,0.40)" strokeWidth={1.8} strokeLinecap="round">
              <rect x="9" y="2" width="6" height="12" rx="3"/>
              <path d="M5 10a7 7 0 0 0 14 0M12 19v3M9 22h6"/>
            </svg>

            {/* Send button — white circle with waveform bars */}
            <div style={{
              width: 36, height: 36, borderRadius: '50%',
              background: sendIn > 0.01 ? '#fff' : 'rgba(255,255,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              opacity: 0.35 + sendIn * 0.65,
              transform: `scale(${(0.82 + sendIn * 0.18).toFixed(3)})`,
            }}>
              <svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                {[[3,6],[7,14],[11,10],[15,18],[19,8]].map(([x, h], i) => (
                  <rect key={i} x={x} y={(24 - h) / 2} width={2.5} height={h} rx={1.25}
                    fill={sendIn > 0.5 ? '#1C1C1C' : 'rgba(255,255,255,0.45)'} />
                ))}
              </svg>
            </div>
          </div>
        </div>

        {/* ── Dark-window content — visible after morph fills canvas ─── */}
        {darkContentOp > 0.01 && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: 40,
            opacity: darkContentOp,
          }}>
            {/* Submitted query — user bubble, dark theme */}
            <div style={{
              maxWidth: 820, width: '100%',
              display: 'flex', justifyContent: 'flex-end',
              paddingRight: 60,
            }}>
              <div style={{
                background: 'rgba(255,255,255,0.10)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '18px 18px 4px 18px',
                padding: '16px 22px',
                ...T.body, color: 'rgba(255,255,255,0.85)',
                fontWeight: 500, lineHeight: 1.55,
                maxWidth: 680,
              }}>
                {QUERY_TEXT}
              </div>
            </div>

            {/* MCP360 thinking row */}
            <div style={{
              maxWidth: 820, width: '100%',
              display: 'flex', alignItems: 'flex-start', gap: 14,
              paddingLeft: 60,
            }}>
              {/* MCP360 avatar */}
              <div style={{
                width: 38, height: 38, borderRadius: 10,
                background: 'rgba(131,29,255,0.18)',
                border: '1px solid rgba(131,29,255,0.35)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <img src={mcp360Symbol} alt="MCP360"
                  style={{ width: 26, height: 26 }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <span style={{ ...T.micro, color: 'rgba(255,255,255,0.40)', fontWeight: 600, letterSpacing: '0.08em' }}>
                  MCP360 TOOL
                </span>
                {/* Thinking label + animated dots */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ ...T.body, color: 'rgba(255,255,255,0.55)', fontStyle: 'italic' }}>
                    search_keyword tool executing
                  </span>
                  {/* Bouncing dots */}
                  <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
                    {[0, 1, 2].map(i => {
                      const cycle  = (lt * 1.8 + i * 0.28) % 1;
                      const bounce = cycle < 0.5 ? Math.sin(cycle / 0.5 * Math.PI) : 0;
                      return (
                        <span key={i} style={{
                          display: 'inline-block',
                          width: 5, height: 5, borderRadius: '50%',
                          background: 'rgba(255,255,255,0.45)',
                          opacity: 0.4 + 0.6 * bounce,
                          transform: `translateY(${(-bounce * 5).toFixed(1)}px)`,
                        }} />
                      );
                    })}
                  </span>
                </div>

                {/* Status chips — staggered reveal */}
                <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                  {[
                    { label: 'Search Volume', color: '#4285F4', delay: 0 },
                    { label: 'Related Terms', color: '#9B59B6', delay: 0.15 },
                    { label: 'Global Demand', color: '#16A085', delay: 0.30 },
                  ].map(({ label, color, delay }) => {
                    const chipIn = Easing.easeOutCubic(clamp((darkContentOp - delay) / 0.3, 0, 1));
                    return (
                      <div key={label} style={{
                        display: 'flex', alignItems: 'center', gap: 5,
                        padding: '5px 12px', borderRadius: 9999,
                        background: color + '22',
                        border: `1px solid ${color}44`,
                        opacity: chipIn,
                        transform: `translateY(${((1 - chipIn) * 6).toFixed(1)}px)`,
                        filter: `blur(${(Math.max(0, (1 - chipIn) * 4)).toFixed(2)}px)`,
                      }}>
                        <span style={{
                          width: 6, height: 6, borderRadius: '50%',
                          background: color,
                          boxShadow: `0 0 6px ${color}`,
                          animation: 'none',
                          opacity: 0.6 + 0.4 * Math.sin(lt * 3 + delay * 10),
                        }} />
                        <span style={{ ...T.micro, color: color, fontWeight: 600 }}>{label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* JSON response card — streams in after tool executes */}
            {jsonIn > 0.01 && (
              <div style={{
                maxWidth: 820, width: '100%',
                paddingLeft: 60 + 38 + 14,
                opacity: jsonIn,
                transform: `translateY(${((1 - jsonIn) * 8).toFixed(1)}px)`,
              }}>
                <div style={{
                  background: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(255,255,255,0.10)',
                  borderRadius: 10, padding: '14px 18px',
                  fontFamily: '"Geist Mono", ui-monospace, monospace',
                  fontSize: 12, lineHeight: 1.65,
                  overflow: 'hidden',
                }}>
                  {[
                    { txt: '{',                                                     col: 'rgba(255,255,255,0.40)' },
                    { txt: '  "keywords": [',                                       col: 'rgba(255,255,255,0.40)' },
                    { txt: '    { "keyword": "seo tools",',                         col: '#22C55E' },
                    { txt: '      "search_volume": 49500, "cpc": 22.44, "competition": "LOW" },', col: '#9B99FE' },
                    { txt: '    { "keyword": "keyword research",',                  col: '#22C55E' },
                    { txt: '      "search_volume": 301000, "cpc": 11.93, "competition": "LOW" },', col: '#9B99FE' },
                    { txt: '    { "keyword": "ai content generator",',              col: '#22C55E' },
                    { txt: '      "search_volume": 1600, "cpc": 10.95, "competition": "LOW" }', col: '#9B99FE' },
                    { txt: '  ],',                                                   col: 'rgba(255,255,255,0.40)' },
                    { txt: '  "total_count": 3, "location": "United States"',       col: '#9B99FE' },
                    { txt: '}',                                                      col: 'rgba(255,255,255,0.40)' },
                  ].map(({ txt, col }, i) => {
                    const lineIn = Easing.easeOutCubic(clamp((lt - 6.45 - i * 0.055) / 0.25, 0, 1));
                    return (
                      <div key={i} style={{
                        color: col, whiteSpace: 'pre', overflow: 'hidden',
                        opacity: lineIn,
                        transform: `translateX(${((1 - lineIn) * 8).toFixed(1)}px)`,
                      }}>{txt}</div>
                    );
                  })}
                </div>
              </div>
            )}

          </div>
        )}

      </div>

    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ParallelResearch — 29 → 38 s (9 s)
// Style: Agent Execution Panel — 4 horizontal lanes with L→R progress trace
// VO: "MCP360 checks every signal at once — volume, demand, related terms, scores"
// ════════════════════════════════════════════════════════════════════════════

const PIPELINE_LANES = [
  { key: 'volume',  fn: 'search_volume',  label: 'Search Volume', color: '#4285F4', metric: '301,000', unit: '/mo',  scoreLabel: '301K',  delay: 0.55 },
  { key: 'cpc',     fn: 'cpc',            label: 'Cost Per Click', color: '#9B59B6', metric: '$11.93',  unit: '',     scoreLabel: 'Low',   delay: 1.20 },
  { key: 'comp',    fn: 'competition',    label: 'Competition',    color: '#16A085', metric: 'LOW',     unit: '',     scoreLabel: 'Good',  delay: 1.85 },
  { key: 'count',   fn: 'total_count',    label: 'Keywords Found', color: '#E67E22', metric: '3',       unit: 'kwds', scoreLabel: 'Done',  delay: 2.50 },
];
const PL_TRACE_DUR = 1.15;
const PL_RESULT_OFFSET = 0.22;

export function Scene_ParallelResearch() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  // Panel geometry
  const PANEL_W = 1080;
  const BAR_H   = 63;
  const ROW_H   = 78;
  const FOOT_H  = 54;
  const FULL_H  = BAR_H + ROW_H * PIPELINE_LANES.length + FOOT_H; // 63+312+54=429

  // Phase 1: compact bar slides in
  const barIn  = Easing.easeOutCubic(clamp((lt - 0.15) / 0.55, 0, 1));

  // Phase 2: div-size morph — height expands from BAR_H → FULL_H (0.9 → 2.0 s)
  const morphP  = Easing.easeInOutCubic(clamp((lt - 0.9) / 1.1, 0, 1));
  const panelH  = BAR_H + (FULL_H - BAR_H) * morphP;
  const ghostOp = Math.max(0, 1 - morphP * 2.8); // ghost fades fast once morph starts

  // Phase 3: rows stagger in after morph (2.0 → 5.0 s)
  const MORPH_DONE = 2.0;
  const ROW_DELAYS = PIPELINE_LANES.map((_, i) => MORPH_DONE + i * 0.55);
  const footerIn   = Easing.easeOutCubic(clamp((lt - 4.6) / 0.55, 0, 1));

  // Phase 5: settle — soft bounce scale + purple glow (5.5 s)
  const settleP     = Easing.easeOutBack(clamp((lt - 5.5) / 0.85, 0, 1));
  const glowOp      = lt > 5.5 ? settleP * 0.55 : 0;
  const damped      = lt > 5.5 ? Math.sin((lt - 5.5) * Math.PI * 3.8) * Math.max(0, 1 - (lt - 5.5) * 0.9) : 0;
  const bounceScale = 1 + damped * 0.007;

  const spinDeg = (lt * 260) % 360;

  return (
    <SceneRoot>

      <SceneHeader lt={lt} eyebrow="MCP360 In Action" title="Returns volume, CPC, and competition at once" />

      {/* Outer wrapper — positions & reveals the whole component */}
      <div style={{
        position: 'absolute',
        top: 390, left: '50%',
        transform: `translateX(-50%) translateY(${((1 - barIn) * 24).toFixed(1)}px) scale(${bounceScale.toFixed(4)})`,
        width: PANEL_W,
        opacity: barIn,
        filter: `blur(${(Math.max(0, (1 - barIn) * 5)).toFixed(2)}px)`,
      }}>

        {/* Ghost outline — shows hidden table area before morph (Phase 1) */}
        {ghostOp > 0.01 && (
          <div style={{
            position: 'absolute',
            top: BAR_H + 4, left: 1, right: 1,
            height: FULL_H - BAR_H - 4,
            border: `1.5px dashed ${C.border}`,
            borderRadius: '0 0 22px 22px',
            opacity: ghostOp,
            pointerEvents: 'none',
          }} />
        )}

        {/* Main panel — height morphs from BAR_H → FULL_H (Phase 2) */}
        <div style={{
          width: PANEL_W,
          height: Math.round(panelH),
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 24,
          boxShadow: glowOp > 0.01
            ? `0 16px 72px rgba(0,0,0,0.10), 0 0 0 2px rgba(131,29,255,${glowOp.toFixed(2)})`
            : '0 12px 64px rgba(0,0,0,0.09)',
          overflow: 'hidden',
        }}>

          {/* Title bar — locked in place as height grows */}
          <div style={{
            height: BAR_H, boxSizing: 'border-box',
            padding: '0 28px',
            borderBottom: `1px solid ${C.border}`,
            background: 'hsl(var(--muted) / 0.38)',
            display: 'flex', alignItems: 'center', gap: 12,
            flexShrink: 0,
          }}>
            {/* AI agent icon + name */}
            <div style={{
              width: 28, height: 28, borderRadius: 8, flexShrink: 0,
              background: 'linear-gradient(135deg, #9B99FE22, #2BC8B722)',
              border: '1px solid #9B99FE44',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width={16} height={16} viewBox="0 0 16 16" fill="none">
                <defs>
                  <linearGradient id="agGrad" x1="0" y1="0" x2="16" y2="16" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#9B99FE"/>
                    <stop offset="100%" stopColor="#2BC8B7"/>
                  </linearGradient>
                </defs>
                <circle cx={8} cy={8} r={6.5} stroke="url(#agGrad)" strokeWidth={1.4}/>
                <path d="M5 8 L7 6 L9 10 L11 8" stroke="url(#agGrad)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span style={{ ...T.label, fontWeight: 700, color: C.fg, letterSpacing: '-0.01em' }}>AI Agent</span>
            <span style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 13, color: C.muted, flex: 1 }}>
              search_keywords(&quot;AI customer support tools&quot;, location=&quot;US&quot;)
            </span>
            <div style={{
              width: 14, height: 14, flexShrink: 0,
              border: `2px solid ${C.border}`, borderTopColor: C.purple,
              borderRadius: '50%',
              transform: `rotate(${spinDeg.toFixed(0)}deg)`,
            }} />
            <span style={{ ...T.micro, color: C.muted, fontWeight: 600 }}>Running</span>
          </div>

          {/* Lane rows — stagger in after morph (Phase 3) */}
          {PIPELINE_LANES.map((lane, i) => {
            const rowDelay = ROW_DELAYS[i];
            const laneIn   = Easing.easeOutCubic(clamp((lt - rowDelay) / 0.42, 0, 1));
            const traceP   = Easing.easeInOutCubic(clamp((lt - rowDelay - 0.28) / PL_TRACE_DUR, 0, 1));
            const resultIn = Easing.easeOutBack(clamp((lt - rowDelay - 0.28 - PL_TRACE_DUR - PL_RESULT_OFFSET) / 0.40, 0, 1));
            const isDone   = traceP >= 1;
            const dotOp    = isDone ? 1 : (0.55 + 0.45 * Math.sin(lt * 3.5 + i * 2.1));

            if (laneIn < 0.01) return null;

            return (
              <div key={lane.key} style={{
                display: 'flex', alignItems: 'center',
                padding: '0 28px',
                height: ROW_H, boxSizing: 'border-box',
                borderBottom: i < PIPELINE_LANES.length - 1 ? `1px solid ${C.border}` : 'none',
                gap: 18,
                opacity: laneIn,
                transform: `translateY(${((1 - laneIn) * 10).toFixed(1)}px)`,
                filter: `blur(${(Math.max(0, (1 - laneIn) * 3)).toFixed(2)}px)`,
              }}>

                {/* Live dot */}
                <div style={{
                  width: 9, height: 9, borderRadius: '50%', flexShrink: 0,
                  background: isDone ? C.green : lane.color,
                  boxShadow: isDone ? `0 0 7px ${C.green}99` : `0 0 7px ${lane.color}88`,
                  opacity: dotOp,
                }} />

                {/* Icon */}
                <div style={{
                  width: 34, height: 34, borderRadius: 9, flexShrink: 0,
                  background: `${lane.color}14`, border: `1px solid ${lane.color}24`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15,
                }}>{lane.icon}</div>

                {/* Function call + label */}
                <div style={{ width: 252, flexShrink: 0 }}>
                  <div style={{ fontFamily: '"Geist Mono", ui-monospace, monospace', fontSize: 13, fontWeight: 500, color: lane.color, lineHeight: 1.3 }}>
                    {lane.fn}()
                  </div>
                  <div style={{ ...T.micro, color: C.muted, marginTop: 2 }}>{lane.label}</div>
                </div>

                {/* Progress track — draws L→R (Phase 3) */}
                <div style={{ flex: 1, height: 5, background: `${lane.color}16`, borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${(traceP * 100).toFixed(2)}%`,
                    background: `linear-gradient(90deg, ${lane.color}66, ${lane.color})`,
                    borderRadius: 3,
                  }} />
                </div>

                {/* Metric */}
                <div style={{
                  width: 118, textAlign: 'right', flexShrink: 0,
                  opacity: resultIn,
                  transform: `scale(${(0.70 + resultIn * 0.30).toFixed(3)})`,
                  transformOrigin: 'right center',
                }}>
                  <span style={{ fontSize: 28, fontWeight: 800, color: lane.color, letterSpacing: '-0.03em', lineHeight: 1 }}>
                    {lane.metric}
                  </span>
                  <span style={{ ...T.micro, color: C.muted, marginLeft: 3 }}>{lane.unit}</span>
                </div>

                {/* Score badge */}
                <div style={{
                  width: 74, flexShrink: 0, display: 'flex', justifyContent: 'flex-end',
                  opacity: resultIn,
                  transform: `scale(${(0.60 + resultIn * 0.40).toFixed(3)})`,
                  transformOrigin: 'right center',
                }}>
                  <span style={{
                    ...T.micro, fontWeight: 700, padding: '4px 10px',
                    background: `${lane.color}16`, color: lane.color,
                    borderRadius: 9999, border: `1px solid ${lane.color}33`,
                  }}>{lane.scoreLabel}</span>
                </div>
              </div>
            );
          })}

          {/* Footer */}
          <div style={{
            height: FOOT_H, boxSizing: 'border-box',
            padding: '0 28px',
            borderTop: `1px solid ${C.border}`,
            display: 'flex', alignItems: 'center', gap: 10,
            opacity: footerIn,
            transform: `translateY(${((1 - footerIn) * 8).toFixed(1)}px)`,
          }}>
            <span style={{ fontSize: 14 }}>✅</span>
            <span style={{ ...T.label, color: C.muted, fontWeight: 500 }}>
              3 keywords · search_volume, cpc, competition · United States
            </span>
          </div>

        </div>
      </div>

    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_RankedResults — 38 → 45 s (7 s)
// VO: "your team gets a ranked list with quick wins at the top"
// ════════════════════════════════════════════════════════════════════════════

// Rows in UNSORTED starting order — hero (opp 87) begins at index 1, sorts to index 0
const RR_ROWS = [
  { id: 'cust_sw', keyword: 'Customer support AI software', vol: '12,100', diff: 71, opp: 34, verdict: 'Skip',     won: false, startIdx: 0, endIdx: 3 },
  { id: 'ai_cust', keyword: 'AI customer support tools',    vol:  '8,100', diff: 42, opp: 87, verdict: 'Quick Win', won: true,  startIdx: 1, endIdx: 0, isHero: true },
  { id: 'ai_chat', keyword: 'AI chatbot for support',       vol:  '5,400', diff: 38, opp: 82, verdict: 'Quick Win', won: true,  startIdx: 2, endIdx: 1 },
  { id: 'ai_supp', keyword: 'AI support automation',        vol:  '3,200', diff: 29, opp: 79, verdict: 'Quick Win', won: true,  startIdx: 3, endIdx: 2 },
  { id: 'ai_help', keyword: 'AI helpdesk platform',         vol:  '2,900', diff: 55, opp: 41, verdict: 'Consider',  won: null,  startIdx: 4, endIdx: 4 },
];

function DiffBar({ value, lt, delay }) {
  const barIn = Easing.easeOutCubic(clamp((lt - delay) / 0.5, 0, 1));
  const color = value < 40 ? C.green : value < 60 ? C.amber : C.red;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
      <div style={{
        width: 60, height: 6, borderRadius: 3,
        background: 'hsl(var(--muted))',
        overflow: 'hidden',
      }}>
        <div style={{
          width: `${barIn * value}%`, height: '100%',
          background: color, borderRadius: 3,
          transition: 'none',
        }} />
      </div>
      <span style={{ ...T.micro, fontWeight: 600, color, minWidth: 22 }}>{value}</span>
    </div>
  );
}

export function Scene_RankedResults() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;
  const ROW_H = 66;

  // Phase 1 — table fades in (0 → 1 s)
  const tableIn  = Easing.easeOutCubic(clamp((lt - 0.15) / 0.5,  0, 1));
  // Phase 2 — spotlight hero row (1.5 → 2.1 s)
  const hlP      = Easing.easeOutCubic(clamp((lt - 1.5)  / 0.6,  0, 1));
  // Phase 3 — hero lifts up (2.4 → 3.55 s)
  const liftP    = Easing.easeInOutCubic(clamp((lt - 2.4) / 1.15, 0, 1));
  // Phase 4 — others slide to sorted positions (3.1 → 4.4 s)
  const slideP   = Easing.easeInOutCubic(clamp((lt - 3.1) / 1.3,  0, 1));
  // Phase 5 — bounce settle + star badge (4.55 s+)
  const bounceP  = Easing.easeOutBack(clamp((lt - 3.55)  / 0.55,  0, 1));
  const heroScaleY = 0.97 + bounceP * 0.03;
  const ghostOp  = Math.max(0, liftP * 1.8) * Math.max(0, 1 - slideP * 2.5);
  const summaryIn = Easing.easeOutCubic(clamp((lt - 5.4)  / 0.45,  0, 1));

  const getRowY = (row) => {
    if (row.isHero) {
      // hero: lifts from startIdx → 0 via liftP
      return row.startIdx * ROW_H * (1 - liftP);
    }
    // others: slide from startIdx → endIdx via slideP
    return (row.startIdx + (row.endIdx - row.startIdx) * slideP) * ROW_H;
  };

  const heroGlow = hlP > 0.01
    ? `inset 0 0 0 1.5px rgba(0,0,0,${(hlP * 0.12).toFixed(2)})`
    : 'none';

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Results In 3 Minutes" title="Ranked by opportunity — ready to act" />
      <ContentZone top={170}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 1120 }}>
          {/* Results table */}
          <div style={{
            opacity: tableIn,
            transform: `translateY(${((1 - tableIn) * 14).toFixed(1)}px)`,
            filter: `blur(${(Math.max(0, (1 - tableIn) * 5)).toFixed(2)}px)`,
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
            overflow: 'hidden', width: '100%',
            boxShadow: '0 8px 48px rgba(0,0,0,0.07)',
          }}>
            {/* Table header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2.8fr 1fr 1fr 1fr 1fr',
              padding: '14px 28px', borderBottom: `1px solid ${C.border}`,
              background: 'hsl(var(--muted) / 0.4)',
            }}>
              {['Keyword', 'Vol / mo', 'Difficulty', 'Opp. Score', 'Verdict'].map((h, i) => (
                <span key={h} style={{
                  ...T.micro, fontWeight: 700, letterSpacing: '0.10em',
                  textTransform: 'uppercase', color: C.muted,
                  textAlign: i === 0 ? 'left' : 'center',
                }}>{h}</span>
              ))}
            </div>

            {/* Rows — absolutely positioned for sort animation */}
            <div style={{ position: 'relative', height: RR_ROWS.length * ROW_H }}>
              {/* Ghost placeholder at hero's original slot (startIdx 1) */}
              {ghostOp > 0.01 && (
                <div style={{
                  position: 'absolute', left: 0, right: 0,
                  top: 1 * ROW_H, height: ROW_H,
                  border: '1.5px dashed rgba(131,29,255,0.30)',
                  borderRadius: 6, margin: '0 6px',
                  opacity: ghostOp,
                  pointerEvents: 'none',
                }} />
              )}

              {RR_ROWS.map((row) => {
                const rowIn = Easing.easeOutCubic(clamp((lt - 0.4 - row.startIdx * 0.25) / 0.45, 0, 1));
                const verdictColor = row.won === true ? C.green : row.won === false ? C.red : C.amber;
                const verdictBg   = row.won === true ? '#DCFCE7' : row.won === false ? '#FEE2E2' : '#FEF3C7';
                const rowY = getRowY(row);
                const isHero = row.isHero;

                return (
                  <div key={row.id} style={{
                    position: 'absolute', left: 0, right: 0,
                    top: rowY,
                    height: ROW_H,
                    display: 'grid', gridTemplateColumns: '2.8fr 1fr 1fr 1fr 1fr',
                    padding: '0 28px',
                    alignItems: 'center',
                    borderBottom: `1px solid ${C.border}`,
                    background: isHero
                      ? `rgba(0,0,0,${(hlP * 0.04).toFixed(3)})`
                      : row.won === true ? 'rgba(34,197,94,0.03)' : 'transparent',
                    boxShadow: isHero ? heroGlow : 'none',
                    transform: isHero ? `scaleY(${heroScaleY.toFixed(4)})` : 'none',
                    transformOrigin: 'center center',
                    opacity: rowIn,
                    zIndex: isHero ? 2 : 1,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ ...T.body, fontWeight: isHero ? 600 : 500, color: C.fg }}>{row.keyword}</span>
                    </div>
                    <span style={{ ...T.body, textAlign: 'center', color: C.fg, fontVariantNumeric: 'tabular-nums' }}>{row.vol}</span>
                    <DiffBar value={row.diff} lt={lt} delay={0.5 + row.startIdx * 0.25} />
                    <span style={{
                      ...T.body, textAlign: 'center', fontWeight: 700,
                      color: row.opp >= 75 ? C.green : row.opp >= 50 ? C.amber : C.red,
                      fontVariantNumeric: 'tabular-nums',
                    }}>{row.opp}</span>
                    <div style={{ display: 'flex', justifyContent: 'center' }}>
                      <span style={{
                        ...T.micro, fontWeight: 700, padding: '4px 10px', borderRadius: 9999,
                        background: verdictBg, color: verdictColor,
                        border: `1px solid ${verdictColor}44`,
                      }}>
                        {row.verdict}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Footer summary */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '100%' }}>
            <div style={{
              flex: 1, background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 12, padding: '10px 18px',
              display: 'flex', alignItems: 'center', gap: 10,
              opacity: summaryIn,
              transform: `translateY(${((1 - summaryIn) * 6).toFixed(1)}px)`,
              filter: `blur(${(Math.max(0, (1 - summaryIn) * 4)).toFixed(2)}px)`,
            }}>
              <img src={mcp360Symbol} alt="" style={{ width: 22, height: 22, flexShrink: 0 }} />
              <span style={{ ...T.label, color: C.muted }}>
                Top 3 keywords have high volume, low difficulty, and strong opportunity scores — start here.
              </span>
            </div>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_KeywordIntelligence — 62 → 68.85 s (6.85 s)
// VO: "Enhance your agent with keyword intelligence it can act on — instantly."
// ════════════════════════════════════════════════════════════════════════════

const KI_TOOLS = [
  { label: 'Keyword Tools',         x: 590,  y: 340, color: '#4285F4' },
  { label: 'MCP Tool',              x: 1150, y: 340, color: '#831DFF' },
  { label: 'SEO Power',             x: 590,  y: 760, color: '#16A085' },
  { label: 'Right Keyword Context', x: 1120, y: 760, color: '#E67E22' },
];

const KI_INTEL_CHIPS = [
  { label: 'AI customer support', value: '8.1K/mo',  delay: 0    },
  { label: 'Search volume',       value: '↑ High',   delay: 0.28 },
  { label: 'Related terms',       value: '42 found', delay: 0.56 },
  { label: 'Opportunity score',   value: '87 / 100', delay: 0.84 },
];

const KI_ACTIONS = [
  { label: 'Create content',      delay: 0    },
  { label: 'Plan campaign',       delay: 0.20 },
  { label: 'Prioritize keywords', delay: 0.40 },
];

const KI_CARD_CX = 960;
const KI_CARD_CY = 620;
const KI_CARD_W  = 380;

function KIToolIcon({ index, color }) {
  if (index === 0) return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <circle cx={8} cy={8} r={5} stroke={color} strokeWidth={1.6}/>
      <line x1={12} y1={12} x2={15.5} y2={15.5} stroke={color} strokeWidth={1.6} strokeLinecap="round"/>
    </svg>
  );
  if (index === 1) return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <rect x={5.5} y={7.5} width={7} height={7} rx={2} stroke={color} strokeWidth={1.5}/>
      <line x1={7} y1={4} x2={7} y2={7.5} stroke={color} strokeWidth={1.5} strokeLinecap="round"/>
      <line x1={11} y1={4} x2={11} y2={7.5} stroke={color} strokeWidth={1.5} strokeLinecap="round"/>
      <line x1={9} y1={14.5} x2={9} y2={16.5} stroke={color} strokeWidth={1.5} strokeLinecap="round"/>
    </svg>
  );
  if (index === 2) return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <rect x={2} y={11} width={3.5} height={5} rx={1} fill={color} opacity={0.65}/>
      <rect x={7} y={7} width={3.5} height={9} rx={1} fill={color} opacity={0.8}/>
      <rect x={12} y={3} width={3.5} height={13} rx={1} fill={color}/>
    </svg>
  );
  return (
    <svg width={18} height={18} viewBox="0 0 18 18" fill="none">
      <rect x={2} y={3} width={14} height={10} rx={3} stroke={color} strokeWidth={1.5}/>
      <path d="M6 13 L5 16" stroke={color} strokeWidth={1.5} strokeLinecap="round"/>
      <path d="M12 13 L13 16" stroke={color} strokeWidth={1.5} strokeLinecap="round"/>
    </svg>
  );
}

function KIActionIcon({ index }) {
  const c = '#831DFF';
  if (index === 0) return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
      <path d="M7.5 1.5L10.5 4.5L4 11H1V8L7.5 1.5Z" stroke={c} strokeWidth={1.3} strokeLinejoin="round"/>
    </svg>
  );
  if (index === 1) return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
      <path d="M2 4.5H4.5L9 2V10L4.5 7.5H2V4.5Z" stroke={c} strokeWidth={1.3} strokeLinejoin="round"/>
      <line x1={2} y1={7.5} x2={2} y2={10.5} stroke={c} strokeWidth={1.3} strokeLinecap="round"/>
    </svg>
  );
  return (
    <svg width={12} height={12} viewBox="0 0 12 12" fill="none">
      <line x1={3} y1={1.5} x2={3} y2={11} stroke={c} strokeWidth={1.3} strokeLinecap="round"/>
      <path d="M3 2H10L7.5 5H10L7.5 8.5H3" stroke={c} strokeWidth={1.3} strokeLinejoin="round"/>
    </svg>
  );
}

export function Scene_KeywordIntelligence() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25; // 6.85 s → 8.56 lt units

  // Phase timings (normalized lt):
  // P1 idle:   lt 0   – 1.8  (agent + tool chips appear, soft float)
  // P2 gather: lt 1.5 – 3.5  (tool chips slide toward agent)
  // P3 absorb: lt 3.0 – 5.0  (dissolve + agent shake)
  // P4 intel:  lt 4.2 – 7.0  (internal chips stagger in + glow + score)
  // P5 ready:  lt 6.5 – 8.5  (action items + status chip)

  const agentIn  = Easing.easeOutBack(clamp(lt / 0.65, 0, 1));
  const gatherP  = Easing.easeInOutCubic(clamp((lt - 1.5) / 1.8, 0, 1));
  const absorbP  = Easing.easeInOutCubic(clamp((lt - 3.0) / 1.6, 0, 1));
  const shakeX   = absorbP * (1 - absorbP) * 4 * 9 * Math.sin(lt * 30);
  const shakeY   = absorbP * (1 - absorbP) * 4 * 4 * Math.cos(lt * 22);
  const morphP   = Easing.easeInOutCubic(clamp((lt - 4.2) / 1.2, 0, 1));
  const glowP    = Easing.easeOutCubic(clamp((lt - 4.8) / 0.9, 0, 1));
  const scoreP   = Easing.easeOutBack(clamp((lt - 5.7) / 0.5, 0, 1));
  const actionP  = Easing.easeInOutCubic(clamp((lt - 6.5) / 0.8, 0, 1));
  const statusP  = clamp(Easing.easeOutBack(clamp((lt - 7.6) / 0.5, 0, 1)), 0, 1);
  const captionP = Easing.easeOutCubic(clamp((lt - 7.2) / 0.6, 0, 1));

  const cardH = 390 + morphP * 240;
  const intelOp = Math.max(0, Math.min(morphP * 2.2, 1) - actionP * 2.2);
  const idleOp  = Math.max(0, 1 - absorbP * 2.2);

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Intelligence" titleNode={
        <div style={{ ...T.title1, fontSize: 'calc(var(--text-title-1) * 0.8)', fontWeight: 600, color: C.fg, textAlign: 'center', whiteSpace: 'nowrap', ...fadeBlurUp(lt, 0.10, 0.5) }}>
          Keyword intelligence, ready to act on — instantly.
        </div>
      } />

      {/* ── P1-2: Surrounding tool chips ────────────────────────────── */}
      {KI_TOOLS.map((tool, i) => {
        const toolIn = Easing.easeOutBack(clamp((lt - i * 0.20) / 0.55, 0, 1));
        const floatY = Math.sin(lt * 0.82 + i * 1.4) * 7 * (1 - gatherP);
        const dx = (KI_CARD_CX - tool.x - 65) * gatherP;
        const dy = (KI_CARD_CY - tool.y - 36) * gatherP + floatY;
        return (
          <div key={tool.label} style={{
            position: 'absolute', left: tool.x, top: tool.y,
            opacity: toolIn * (1 - absorbP),
            transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(${(1 - gatherP * 0.32).toFixed(3)})`,
            transformOrigin: 'center center',
          }}>
            <div style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 14, padding: '10px 14px',
              boxShadow: '0 4px 18px rgba(0,0,0,0.08)',
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              width: 128,
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 10,
                background: `${tool.color}14`, border: `1px solid ${tool.color}30`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <KIToolIcon index={i} color={tool.color} />
              </div>
              <div style={{ ...T.micro, fontWeight: 700, color: C.fg, textAlign: 'center', lineHeight: 1.3 }}>
                {tool.label}
              </div>
            </div>
          </div>
        );
      })}

      {/* ── Agent card ───────────────────────────────────────────────── */}
      <div style={{
        position: 'absolute',
        left: KI_CARD_CX - KI_CARD_W / 2,
        top: KI_CARD_CY - cardH / 2,
        width: KI_CARD_W, height: cardH,
        background: C.card,
        border: `1.5px solid ${morphP > 0.15 ? `rgba(131,29,255,${(morphP * 0.55).toFixed(3)})` : C.border}`,
        borderRadius: 28,
        boxShadow: glowP > 0
          ? `0 0 ${(40 + glowP * 70).toFixed(0)}px rgba(131,29,255,${(glowP * 0.24).toFixed(3)}), 0 12px 50px rgba(0,0,0,0.10)`
          : '0 12px 50px rgba(0,0,0,0.10)',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '24px 18px 18px',
        opacity: agentIn,
        transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px) scale(${(0.88 + agentIn * 0.12).toFixed(4)})`,
      }}>
        {/* Header */}
        <div style={{ ...T.micro, fontWeight: 800, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.muted, marginBottom: 14 }}>
          AI Agent
        </div>

        {/* Robot icon */}
        <div style={{
          width: 64, height: 64, borderRadius: 16, marginBottom: 16,
          background: glowP > 0 ? `rgba(131,29,255,${(glowP * 0.10).toFixed(3)})` : 'hsl(var(--muted) / 0.10)',
          border: `1.5px solid ${glowP > 0 ? `rgba(131,29,255,${(glowP * 0.38).toFixed(3)})` : C.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width={38} height={38} viewBox="0 0 34 34" fill="none">
            <rect x={4} y={8} width={26} height={20} rx={5.5}
              stroke={morphP > 0.35 ? '#831DFF' : C.muted} strokeWidth={1.8}/>
            <circle cx={12.5} cy={18} r={2.8} fill={morphP > 0.5 ? '#831DFF' : C.muted}/>
            <circle cx={21.5} cy={18} r={2.8} fill={morphP > 0.5 ? '#831DFF' : C.muted}/>
            <line x1={17} y1={5} x2={17} y2={8} stroke={morphP > 0.35 ? '#831DFF' : C.muted} strokeWidth={1.8} strokeLinecap="round"/>
            <circle cx={17} cy={4} r={2} fill={morphP > 0.35 ? '#831DFF' : C.muted}/>
          </svg>
        </div>

        {/* Content area — all phases absolutely stacked to prevent layout shifts */}
        <div style={{ position: 'relative', width: '100%', flex: 1 }}>

          {/* P1 idle content */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: idleOp, pointerEvents: 'none' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 14 }}>
              {[88, 62, 42].map((w, i) => (
                <div key={i} style={{ height: 3, borderRadius: 2, background: C.border, width: `${w}%` }} />
              ))}
            </div>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              padding: '5px 14px', borderRadius: 9999,
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)',
            }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: C.green, opacity: 0.65 + 0.35 * Math.abs(Math.sin(lt * 2.8)) }} />
              <span style={{ ...T.micro, fontWeight: 600, color: C.green }}>Idle</span>
            </div>
          </div>

          {/* P4: Intelligence chips */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: intelOp, pointerEvents: 'none' }}>
            {KI_INTEL_CHIPS.map((chip, i) => {
              const chipIn  = clamp(Easing.easeOutBack(clamp((lt - 4.5 - chip.delay) / 0.45, 0, 1)), 0, 1);
              const checkIn = clamp(Easing.easeOutBack(clamp((lt - 4.5 - chip.delay - 0.3) / 0.35, 0, 1)), 0, 1);
              return (
                <div key={chip.label} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '8px 12px', borderRadius: 10, marginBottom: 10,
                  background: 'rgba(131,29,255,0.05)',
                  border: '1px solid rgba(131,29,255,0.18)',
                  opacity: chipIn,
                  transform: `translateY(${((1 - chipIn) * 12).toFixed(1)}px)`,
                }}>
                  <div style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: '#831DFF', flexShrink: 0, opacity: 0.7,
                  }} />
                  <span style={{ ...T.micro, fontWeight: 600, color: C.fg, flex: 1 }}>{chip.label}</span>
                  <span style={{
                    ...T.micro, fontWeight: 700, color: '#831DFF',
                    background: 'rgba(131,29,255,0.10)', borderRadius: 6,
                    padding: '2px 8px', flexShrink: 0,
                  }}>{chip.value}</span>
                  <div style={{ opacity: checkIn, transform: `scale(${checkIn.toFixed(3)})`, flexShrink: 0 }}>
                    <svg width={13} height={13} viewBox="0 0 13 13" fill="none">
                      <circle cx={6.5} cy={6.5} r={5.5} fill="rgba(131,29,255,0.12)" stroke="rgba(131,29,255,0.40)" strokeWidth={1.2}/>
                      <path d="M4 6.5 L5.8 8.2 L9 5" stroke="#831DFF" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              );
            })}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              marginTop: 10, padding: '4px 10px',
              opacity: scoreP, transform: `scale(${(0.6 + scoreP * 0.4).toFixed(3)})`,
            }}>
              <span style={{ ...T.micro, fontWeight: 700, color: C.muted }}>Score</span>
              <div style={{ padding: '3px 12px', borderRadius: 9999, background: '#831DFF18', border: '1.5px solid #831DFF40' }}>
                <span style={{ ...T.label, fontWeight: 800, color: '#831DFF' }}>86</span>
              </div>
            </div>
          </div>

          {/* P5: Action items */}
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: Math.min(actionP * 2.2, 1), pointerEvents: 'none' }}>
            {KI_ACTIONS.map((action, i) => {
              const actIn   = Easing.easeOutCubic(clamp((lt - 6.5 - action.delay) / 0.42, 0, 1));
              const checkIn = clamp(Easing.easeOutBack(clamp((lt - 6.5 - action.delay - 0.3) / 0.35, 0, 1)), 0, 1);
              return (
                <div key={action.label} style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '9px 12px', borderRadius: 10, marginBottom: 10,
                  background: 'rgba(131,29,255,0.05)', border: '1px solid rgba(131,29,255,0.18)',
                  opacity: actIn, transform: `translateY(${((1 - actIn) * 10).toFixed(1)}px)`,
                }}>
                  <div style={{
                    width: 22, height: 22, borderRadius: 6,
                    background: '#831DFF14', border: '1px solid #831DFF28',
                    flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <KIActionIcon index={i} />
                  </div>
                  <span style={{ ...T.micro, fontWeight: 600, color: C.fg, flex: 1 }}>{action.label}</span>
                  <div style={{ opacity: checkIn, transform: `scale(${checkIn.toFixed(3)})`, flexShrink: 0 }}>
                    <svg width={13} height={13} viewBox="0 0 13 13" fill="none">
                      <circle cx={6.5} cy={6.5} r={5.5} fill="rgba(131,29,255,0.12)" stroke="rgba(131,29,255,0.40)" strokeWidth={1.2}/>
                      <path d="M4 6.5 L5.8 8.2 L9 5" stroke="#831DFF" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                </div>
              );
            })}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              padding: '7px 14px', borderRadius: 9999, marginTop: 8,
              background: 'rgba(34,197,94,0.10)', border: '1.5px solid rgba(34,197,94,0.38)',
              opacity: statusP, transform: `scale(${(0.65 + statusP * 0.35).toFixed(3)})`,
            }}>
              <svg width={13} height={13} viewBox="0 0 13 13" fill="none">
                <circle cx={6.5} cy={6.5} r={5.5} stroke={C.green} strokeWidth={1.5}/>
                <path d="M4 6.5L5.8 8.3L9 5" stroke={C.green} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span style={{ ...T.micro, fontWeight: 700, color: C.green }}>Keyword intelligence loaded</span>
            </div>
          </div>

        </div>
      </div>

      {/* P5: caption */}
      <div style={{
        position: 'absolute', bottom: 70, left: 0, right: 0,
        display: 'flex', justifyContent: 'center',
        opacity: captionP,
        transform: `translateY(${((1 - captionP) * 20).toFixed(1)}px)`,
        filter: `blur(${(Math.max(0, (1 - captionP) * 5)).toFixed(2)}px)`,
        pointerEvents: 'none',
      }}>
        <div style={{ ...T.body, color: C.muted, textAlign: 'center' }}>
          Act on it — instantly.
        </div>
      </div>

    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ThreeMinutes — 51 → 62 s (10 s)
// VO: "What used to take 4-6 hours can now happen in 3-5 minutes.
//      Find winning keywords in 3 minutes with MCP360."
// ════════════════════════════════════════════════════════════════════════════

const TM_TASKS = [
  { label: 'Check volume',   target: 45, unit: 'm', color: '#4285F4', delay: 0.35 },
  { label: 'Find related',   target: 60, unit: 'm', color: '#9B59B6', delay: 0.65 },
  { label: 'Compare demand', target: 90, unit: 'm', color: '#16A085', delay: 0.95 },
  { label: 'Copy to sheet',  target: 45, unit: 'm', color: '#E67E22', delay: 1.25 },
];

const TM_RESULTS = [
  { kw: 'AI customer support', vol: '9,100/mo', kd: 38, delay: 4.0 },
  { kw: 'chatbot automation',  vol: '5,450/mo', kd: 62, delay: 4.35 },
  { kw: 'support ticket AI',   vol: '3,200/mo', kd: 71, delay: 4.7 },
];

export function Scene_ThreeMinutes() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  // Phase 1 — card builds in (0 → 1.5s)
  const cardIn   = Easing.easeOutCubic(clamp((lt - 0.15) / 0.4,  0, 1));
  const bigNumIn = Easing.easeOutBack(clamp((lt - 0.4)  / 0.45, 0, 1));

  // Phase 2 — echo stack + shake (1.5 → 2.8s)
  const echoP    = Easing.easeOutCubic(clamp((lt - 1.5) / 0.5,  0, 1));
  const echoFade = Math.max(0, 1 - Math.max(0, lt - 2.6) / 0.45);
  const shakeT   = Math.max(0, lt - 1.5);
  const shakeAmp = echoP * echoFade * 3.0;
  const shakeX   = Math.sin(shakeT * 19) * shakeAmp;
  const shakeR   = Math.sin(shakeT * 13) * shakeAmp * 0.28;

  // Phase 3 — card morphs red → green (2.8 → 3.9s)
  const morphP = Easing.easeInOutCubic(clamp((lt - 2.8) / 0.95, 0, 1));
  // content crossfade helpers
  const beforeOp = Math.max(0, 1 - morphP * 2.2);
  const afterOp  = Math.max(0, morphP * 2.2 - 1);

  // Phase 4 — keyword rows slide in (3.8 → 5.5s)
  const chipPop = Easing.easeOutBack(clamp((lt - 5.2) / 0.45, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Outcome" title="Hours collapse into minutes" />
      <ContentZone top={170}>
        <div style={{ display: 'flex', justifyContent: 'center' }}>

          {/* Single morphing card + echo stack */}
          <div style={{ position: 'relative', width: 460 }}>

            {/* Echo ghost cards — stack behind during shake, fade as morph begins */}
            {[2, 1].map((idx) => (
              <div key={idx} style={{
                position: 'absolute', inset: 0, borderRadius: 24,
                background: C.card, border: `1px solid ${C.border}`,
                opacity: echoP * echoFade * (idx === 1 ? 0.40 : 0.20),
                transform: `translate(${idx * 10 + shakeX * 0.5}px, ${idx * -10}px) rotate(${(idx === 1 ? 1.8 : 3.2) + shakeR * 0.5}deg)`,
                zIndex: -idx, pointerEvents: 'none',
              }} />
            ))}

            {/* Main card */}
            <div style={{
              borderRadius: 24, padding: '34px 42px', position: 'relative', zIndex: 1,
              background: C.card,
              border: morphP > 0.1
                ? `1px solid rgba(34,197,94,${(morphP * 0.28).toFixed(3)})`
                : `1px solid ${C.border}`,
              boxShadow: morphP > 0.2
                ? `0 8px 56px rgba(34,197,94,${(morphP * 0.09).toFixed(3)})`
                : '0 8px 40px rgba(0,0,0,0.07)',
              opacity: cardIn,
              transform: `translateX(${shakeX.toFixed(2)}px) rotate(${shakeR.toFixed(3)}deg)`,
              overflow: 'hidden',
            }}>

              {/* Subtle green overlay — fades in during morph */}
              {morphP > 0 && (
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 24,
                  background: 'rgba(34,197,94,0.045)',
                  opacity: morphP, pointerEvents: 'none',
                }} />
              )}

              {/* Label crossfade */}
              <div style={{ position: 'relative', height: 16, marginBottom: 12, textAlign: 'center' }}>
                <span style={{
                  ...T.micro, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
                  color: C.muted, position: 'absolute', inset: 0,
                  display: 'flex', justifyContent: 'center', alignItems: 'center',
                  opacity: beforeOp,
                }}>Manual Research</span>
                <span style={{
                  ...T.micro, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
                  color: C.green, position: 'absolute', inset: 0,
                  display: 'flex', justifyContent: 'center', alignItems: 'center',
                  opacity: afterOp,
                }}>With MCP360</span>
              </div>

              {/* Big number crossfade — 4-6h red → 3-5m green */}
              <div style={{ position: 'relative', height: 82, marginBottom: 6 }}>
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center',
                  fontSize: 68, fontWeight: 800, color: C.red, letterSpacing: '-0.04em',
                  opacity: Math.max(0, 1 - morphP * 2.4) * bigNumIn,
                  transform: `scale(${(0.6 + 0.4 * bigNumIn).toFixed(3)}) translateY(${(morphP * -14).toFixed(1)}px)`,
                }}>4–6h</div>
                <div style={{
                  position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center',
                  fontSize: 68, fontWeight: 800, color: C.green, letterSpacing: '-0.04em',
                  opacity: Math.max(0, morphP * 2.4 - 1),
                  transform: `scale(${(0.68 + 0.32 * morphP).toFixed(3)}) translateY(${((1 - morphP) * 12).toFixed(1)}px)`,
                }}>3–5m</div>
              </div>

              {/* Subtitle crossfade */}
              <div style={{ position: 'relative', height: 20, marginBottom: 20, textAlign: 'center' }}>
                <span style={{
                  ...T.label, color: C.muted, position: 'absolute', inset: 0,
                  display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: beforeOp,
                }}>per keyword plan</span>
                <span style={{
                  ...T.label, color: C.muted, position: 'absolute', inset: 0,
                  display: 'flex', justifyContent: 'center', alignItems: 'center', opacity: afterOp,
                }}>Complete ranked list</span>
              </div>

              {/* Content area — before/after sections overlap */}
              <div style={{ position: 'relative', minHeight: 192 }}>

                {/* BEFORE: task rows with count-up chips */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: beforeOp, pointerEvents: beforeOp < 0.05 ? 'none' : 'auto' }}>
                  {TM_TASKS.map((task) => {
                    const rowIn    = Easing.easeOutCubic(clamp((lt - task.delay) / 0.38, 0, 1));
                    const countP   = Easing.easeOutCubic(clamp((lt - task.delay) / 0.55, 0, 1));
                    const chipTime = Math.round(countP * task.target);
                    return (
                      <div key={task.label} style={{
                        opacity: rowIn,
                        transform: `translateX(${((1 - rowIn) * 14).toFixed(1)}px)`,
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '8px 0', borderBottom: `1px solid ${C.border}`,
                      }}>
                        <span style={{ ...T.micro, color: C.muted, fontWeight: 500 }}>{task.label}</span>
                        <span style={{
                          ...T.micro, fontWeight: 700, color: task.color,
                          background: `${task.color}15`, border: `1px solid ${task.color}30`,
                          padding: '2px 10px', borderRadius: 6, minWidth: 38, textAlign: 'center',
                          fontVariantNumeric: 'tabular-nums',
                        }}>{chipTime}{task.unit}</span>
                      </div>
                    );
                  })}
                  <div style={{
                    marginTop: 12,
                    opacity: Easing.easeOutCubic(clamp((lt - 1.5) / 0.4, 0, 1)),
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <span style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.muted }}>Total Time</span>
                    <span style={{ ...T.label, fontWeight: 800, color: C.red }}>4–6h</span>
                  </div>
                </div>

                {/* AFTER: keyword table rows slide in */}
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, opacity: afterOp, pointerEvents: afterOp < 0.05 ? 'none' : 'auto' }}>
                  <div style={{
                    display: 'grid', gridTemplateColumns: '1fr 88px 40px',
                    padding: '0 0 7px', borderBottom: `1px solid ${C.border}`,
                  }}>
                    {['KEYWORD', 'VOLUME', 'KD'].map((h, i) => (
                      <span key={h} style={{
                        ...T.micro, fontWeight: 700, color: C.muted, letterSpacing: '0.08em',
                        textAlign: i === 0 ? 'left' : 'center',
                      }}>{h}</span>
                    ))}
                  </div>
                  {TM_RESULTS.map((kw, i) => {
                    const kwIn    = Easing.easeOutCubic(clamp((lt - kw.delay) / 0.42, 0, 1));
                    const kdColor = kw.kd < 45 ? C.green : kw.kd < 65 ? C.amber : C.red;
                    return (
                      <div key={kw.kw} style={{
                        opacity: kwIn,
                        transform: `translateX(${((1 - kwIn) * -18).toFixed(1)}px)`,
                        display: 'grid', gridTemplateColumns: '1fr 88px 40px',
                        padding: '8px 0', alignItems: 'center',
                        borderBottom: i < TM_RESULTS.length - 1 ? `1px solid ${C.border}` : 'none',
                      }}>
                        <span style={{ ...T.micro, color: C.fg, fontWeight: 500 }}>{kw.kw}</span>
                        <span style={{ ...T.micro, color: C.muted, fontVariantNumeric: 'tabular-nums', textAlign: 'center' }}>{kw.vol}</span>
                        <span style={{ ...T.micro, fontWeight: 700, color: kdColor, textAlign: 'center', fontVariantNumeric: 'tabular-nums' }}>{kw.kd}</span>
                      </div>
                    );
                  })}
                  <div style={{
                    marginTop: 12, display: 'flex', justifyContent: 'center',
                    opacity: chipPop, transform: `scale(${(0.55 + chipPop * 0.45).toFixed(3)})`,
                  }}>
                    <span style={{
                      ...T.micro, color: C.green, fontWeight: 600,
                      background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)',
                      padding: '4px 16px', borderRadius: 9999,
                    }}>50K+ more keywords</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </ContentZone>
    </SceneRoot>
  );
}
