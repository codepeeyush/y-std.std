// Email Validator — scenes (YouGPT design language)
// Color discipline: PURPLE for brand accent, semantic green/red/amber for status only.
import React from 'react';
import { useSprite, Easing, clamp, animate } from '@lib/stage';
import mcp360Symbol from '@product/mcp360/assets/mcp360-logo-symbol.svg';
import mcp360Logo   from '@product/mcp360/assets/mcp360-logo.svg';
import claudeLogo   from '@assets/third-party-svg-logos/ai-companies/claude/claude.svg';

// ── Tokens ─────────────────────────────────────────────────────────────────────
const PURPLE     = '#831DFF';
const PURPLE_DIM = 'rgba(131,29,255,0.10)';
const GREEN      = '#22C55E';
const GREEN_DIM  = 'rgba(34,197,94,0.12)';
const RED        = '#EF4444';
const RED_DIM    = 'rgba(239,68,68,0.12)';
const AMBER      = '#F59E0B';
const AMBER_DIM  = 'rgba(245,158,11,0.12)';

const PILL_SQUIRCLE = {
  borderRadius: 9999,
  cornerShape: 'squircle',
  WebkitCornerShape: 'squircle',
};

const CARD_SHELL = {
  background: 'hsl(var(--card))',
  border: '1px solid hsl(var(--border))',
  borderRadius: 'var(--radius-2xl)',
  boxShadow: 'var(--shadow-md), var(--rim-light)',
};

// ── CSS var shorthands (mirrors prompt-tracker) ────────────────────────────────
const C = {
  fg:     'hsl(var(--foreground))',
  card:   'hsl(var(--card))',
  muted:  'hsl(var(--muted-foreground))',
  border: 'hsl(var(--border))',
  purple: 'var(--mcp-purple)',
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
};

function TrafficLights() {
  return (
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
      {['#FF5F57', '#FEBC2E', '#28C840'].map(c => (
        <span key={c} style={{
          width: 11, height: 11, borderRadius: 999, background: c,
          boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.18), inset 0 1px 0 rgba(255,255,255,0.32)',
        }} />
      ))}
    </div>
  );
}

function MacWindow({ title, children, style, dim = false }) {
  return (
    <div style={{
      background: 'hsl(var(--card))',
      border: '1px solid hsl(var(--border))',
      borderRadius: 12,
      boxShadow: 'var(--shadow-xl), var(--rim-light)',
      overflow: 'hidden',
      opacity: dim ? 0.92 : 1,
      ...style,
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '10px 14px',
        background: 'hsl(var(--card))',
        borderBottom: '1px solid hsl(var(--border))',
      }}>
        <TrafficLights />
        {title && (
          <>
            <span style={{ width: 1, height: 16, background: 'hsl(var(--border))', marginLeft: 4 }} />
            <span style={{
              fontFamily: '"Geist Mono", ui-monospace, monospace',
              fontSize: 12, fontWeight: 500, color: 'hsl(var(--muted-foreground))',
              letterSpacing: '-0.005em',
            }}>
              {title}
            </span>
          </>
        )}
      </div>
      {children}
    </div>
  );
}

// ── Source brands ──────────────────────────────────────────────────────────────
const SOURCE_BRANDS = [
  { key: 'linkedin', abbr: 'in',  color: '#0A66C2', label: 'LinkedIn',        count: 1240 },
  { key: 'partners', abbr: 'Pa',  color: '#64748B', label: 'Partner Lists',    count:  880 },
  { key: 'webinars', abbr: 'W',   color: '#EC4899', label: 'Webinars',         count:  534 },
  { key: 'paid',     abbr: 'Ad',  color: '#F59E0B', label: 'Paid Campaigns',   count:  712 },
  { key: 'events',   abbr: 'Ev',  color: '#22C55E', label: 'Event Sign-ups',   count:  396 },
];

function SourceTile({ brand, size = 44 }) {
  const r = Math.round(size * 0.28);
  return (
    <div style={{
      width: size, height: size, borderRadius: r, flexShrink: 0,
      background: 'hsl(var(--muted) / 0.60)',
      border: '1px solid hsl(var(--border))',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'hsl(var(--foreground))', fontWeight: 800,
      fontSize: Math.round(size * 0.38), letterSpacing: '-0.03em', lineHeight: 1,
    }}>
      {brand.abbr}
    </div>
  );
}

// ── Identity discs ─────────────────────────────────────────────────────────────
// Recipe matches yourgpt BotAvatarPrimary: radial gradient at 30% 25% (half-lit
// sphere), white top-rim inset, deep brand shadow on bottom inset, neutral
// drop shadow in the same hue family. Scales cleanly across sizes.
function MCP360Disc({ size = 56 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: `radial-gradient(120% 120% at 30% 25%, #c089ff 0%, ${PURPLE} 55%, #4a00b8 100%)`,
      boxShadow: [
        `0 6px 22px ${PURPLE}55`,
        'inset 0 1px 0 hsl(0 0% 100% / 0.32)',
        'inset 0 -2px 6px hsl(265 90% 24% / 0.45)',
      ].join(', '),
    }}>
      <img src={mcp360Symbol} alt="" style={{
        width: size * 0.56, height: size * 0.56,
        filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(265 90% 18% / 0.35))',
      }} />
    </div>
  );
}

function AgentDisc({ size = 64 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(120% 120% at 30% 25%, #5a5a68 0%, #2a2a34 55%, #14141c 100%)',
      boxShadow: [
        '0 6px 22px rgba(0,0,0,0.35)',
        'inset 0 1px 0 hsl(0 0% 100% / 0.16)',
        'inset 0 -2px 6px hsl(0 0% 0% / 0.55)',
      ].join(', '),
    }}>
      <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 24 24" fill="none">
        <rect x={3}  y={3}  width={8} height={8} rx={2} fill="rgba(255,255,255,0.92)" />
        <rect x={13} y={3}  width={8} height={8} rx={2} fill="rgba(255,255,255,0.68)" />
        <rect x={3}  y={13} width={8} height={8} rx={2} fill="rgba(255,255,255,0.68)" />
        <rect x={13} y={13} width={8} height={8} rx={2} fill="rgba(255,255,255,0.44)" />
      </svg>
    </div>
  );
}

function ClaudeDisc({ size = 64 }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', flexShrink: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'radial-gradient(120% 120% at 30% 25%, #4a4a56 0%, #22222e 55%, #0e0e16 100%)',
      boxShadow: [
        '0 6px 22px rgba(0,0,0,0.40)',
        'inset 0 1px 0 hsl(0 0% 100% / 0.14)',
        'inset 0 -2px 6px hsl(0 0% 0% / 0.60)',
      ].join(', '),
    }}>
      <svg width={size * 0.46} height={size * 0.46} viewBox="0 0 24 24" fill="none">
        <path d="M12 4C8 4 5 7.5 5 12C5 16.5 8 20 12 20C16 20 19 16.5 19 12C19 7.5 16 4 12 4Z"
          stroke="rgba(255,255,255,0.78)" strokeWidth={1.6} fill="none" />
        <path d="M9 12L11 14.2L15.5 9.5" stroke="rgba(255,255,255,0.92)" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ── Status helpers ─────────────────────────────────────────────────────────────
const STATUS_COLOR = { valid: GREEN, invalid: RED, risky: AMBER };
const STATUS_BG    = { valid: GREEN_DIM, invalid: RED_DIM, risky: AMBER_DIM };
const STATUS_ICON  = { valid: '✓', invalid: '✗', risky: '⚠' };

// ── Animation helpers ──────────────────────────────────────────────────────────
function fadeBlurUp(lt, delay = 0, dur = 0.55) {
  const t = clamp((lt - delay) / dur, 0, 1);
  const e = Easing.easeOutCubic(t);
  return {
    opacity:   e,
    transform: `translateY(${((1 - e) * 24).toFixed(2)}px)`,
    filter:    `blur(${Math.max(0, (1 - e) * 10).toFixed(2)}px)`,
  };
}

// Snappy fade + lift, no edge-anchored scale. Used for all card/list reveals.
// Centered-origin micro-scale (0.985→1) keeps edges still while bubbles "settle".
function bubbleEntry(lt, appearAt, { from = 14, dur = 0.32 } = {}) {
  if (appearAt == null) return { opacity: 1, ty: 0, sc: 1 };
  const eased = Easing.easeOutCubic(clamp((lt - appearAt) / dur, 0, 1));
  return {
    opacity: eased,
    ty: (1 - eased) * from,
    sc: 0.985 + eased * 0.015,
  };
}

function up(lt, delay = 0, dur = 0.45) {
  const e = Easing.easeOutExpo(clamp((lt - delay) / dur, 0, 1));
  return { opacity: e, transform: `translateY(${((1 - e) * 16).toFixed(2)}px)` };
}
function pop(lt, delay = 0, dur = 0.45) {
  const e = Easing.easeOutBack(clamp((lt - delay) / dur, 0, 1));
  return { opacity: clamp(e * 2, 0, 1), transform: `scale(${(0.72 + e * 0.28).toFixed(4)})` };
}

// TiltCard — 3D perspective tilt with enter / hold / exit phases.
// Matches prompt-tracker exactly. Keep fadeBlurUp wrapper OUTSIDE TiltCard.
function TiltCard({
  lt, delay = 0,
  rotX = 14, rotY = 0,
  scaleMax = 1.10,
  origin = 'bottom center',
  inDur  = 0.45,
  holdDur = 1.0,
  outDur  = 0.35,
  children,
}) {
  const t       = lt - delay;
  const holdEnd = inDur + holdDur;
  const total   = holdEnd + outDur;

  let p = 0;
  if      (t > 0 && t < inDur)          p = Easing.easeOutCubic(t / inDur);
  else if (t >= inDur && t < holdEnd)    p = 1;
  else if (t >= holdEnd && t < total)    p = 1 - Easing.easeInOutCubic((t - holdEnd) / outDur);

  if (p < 0.001) return children;

  const sc = 1 + p * (scaleMax - 1);
  const sh = p * 0.22;

  return (
    <div style={{ perspective: '640px', perspectiveOrigin: origin, position: 'relative', zIndex: 2 }}>
      <div style={{
        transform:      `rotateX(${(p * rotX).toFixed(2)}deg) rotateY(${(p * rotY).toFixed(2)}deg) scale(${sc.toFixed(4)})`,
        transformOrigin: origin,
        transformStyle: 'preserve-3d',
        willChange:     'transform',
        filter:         `drop-shadow(0 ${(p * 28).toFixed(0)}px ${(p * 48).toFixed(0)}px rgba(0,0,0,${sh.toFixed(2)}))`,
      }}>
        {children}
      </div>
    </div>
  );
}

// LoadingDots — 4 bouncing dots, staggered loop. Matches prompt-tracker exactly.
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
            background: C.purple,
            opacity: op * (0.35 + 0.65 * bounce),
            transform: `translateY(${-bounce * 5}px)`,
          }} />
        );
      })}
    </span>
  );
}

// ── Frame primitives ───────────────────────────────────────────────────────────
function SceneRoot({ children }) {
  const { localTime: lt } = useSprite();
  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        '--mcp-purple': '#831DFF',
        '--mcp-grad-a': '#9B99FE',
        '--mcp-grad-b': '#2BC8B7',
        '--text-display':                   '156px',
        '--text-display--line-height':      '1.04',
        '--text-display--letter-spacing':   '-0.06em',
        '--text-title-1':                   '84px',
        '--text-title-1--line-height':      '1.08',
        '--text-title-1--letter-spacing':   '-0.05em',
        '--text-title-2':                   '60px',
        '--text-title-2--line-height':      '1.12',
        '--text-title-2--letter-spacing':   '-0.04em',
        '--text-title-3':                   '45px',
        '--text-title-3--line-height':      '1.25',
        '--text-body-lg':                   '39px',
        '--text-body-lg--line-height':      '1.35',
        '--text-body':                      '30px',
        '--text-body--line-height':         '1.4',
        '--text-label':                     '21px',
        '--text-label--line-height':        '1.4',
        '--text-micro':                     '15px',
        '--text-micro--line-height':        '1.3',
        '--text-micro--letter-spacing':     '0.06em',
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        opacity: Math.min(1, lt / 0.22), overflow: 'hidden',
        fontFamily: '"Geist", ui-rounded, "SF Pro Rounded", system-ui, sans-serif',
        fontFeatureSettings: '"ss01", "cv11"',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      {children}
    </div>
  );
}

// ── Eyebrow / SceneHeader / ContentZone — exact prompt-tracker pattern ────────
function Eyebrow({ children }) {
  return (
    <div style={{
      ...T.micro, fontWeight: 700, letterSpacing: '0.16em',
      textTransform: 'uppercase', color: C.muted,
    }}>
      {children}
    </div>
  );
}

function SceneHeader({ lt, eyebrow, title }) {
  return (
    <div style={{
      position: 'absolute', top: 80, left: 0, right: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      textAlign: 'center', pointerEvents: 'none',
    }}>
      <div style={fadeBlurUp(lt, 0, 0.4)}><Eyebrow>{eyebrow}</Eyebrow></div>
      {title && (
        <div style={{
          fontSize: 'calc(var(--text-title-1) * 0.8)',
          lineHeight: 'var(--text-title-1--line-height)',
          letterSpacing: 'var(--text-title-1--letter-spacing)',
          fontWeight: 600, color: C.fg,
          maxWidth: 1100, textWrap: 'balance',
          ...fadeBlurUp(lt, 0.10, 0.5),
        }}>
          {title}
        </div>
      )}
    </div>
  );
}

// Scale-up applied only to body content — leaves SceneHeader (eyebrow + title) untouched.
const CONTENT_SCALE = 1.18;

function ContentZone({ children, top = 260, bottom = 56, maxWidth = 1360 }) {
  return (
    <div style={{
      position: 'absolute', top, bottom, left: 0, right: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 64px',
    }}>
      <div style={{
        width: '100%', maxWidth,
        transform: `scale(${CONTENT_SCALE})`,
        transformOrigin: 'center center',
        willChange: 'transform',
      }}>
        {children}
      </div>
    </div>
  );
}

// FrameTitled — convenience wrapper keeping all existing scene calls unchanged
function FrameTitled({ eyebrow, title, children, contentTop = 260, maxWidth = 1360 }) {
  const { localTime: lt } = useSprite();
  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow={eyebrow} title={title} />
      <ContentZone top={contentTop} maxWidth={maxWidth}>{children}</ContentZone>
    </SceneRoot>
  );
}

// ── ExitWipe ───────────────────────────────────────────────────────────────────
// Top-to-bottom soft-edge wipe with vertical Gaussian motion blur whose
// amplitude peaks mid-wipe. Mirror of the yourgpt training-inconsistencies
// pattern — keeps the studio's transition language consistent.
export function ExitWipe({ children }) {
  const { localTime: t, duration } = useSprite();
  const EXIT_DUR  = 0.85;
  const exitT     = clamp((t - (duration - EXIT_DUR)) / EXIT_DUR, 0, 1);
  const inExit    = exitT > 0;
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
            <filter id="ev-scene-exit-vblur" x="-50%" y="-100%" width="200%" height="300%">
              <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      )}
      <div style={{
        position: 'absolute', inset: 0,
        zIndex: inExit ? 10 : 'auto',
        WebkitMaskImage:  inExit ? maskGrad : undefined,
        maskImage:        inExit ? maskGrad : undefined,
        WebkitMaskSize: '100% 100%', maskSize: '100% 100%',
        WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
        filter: vBlur > 0.1 ? 'url(#ev-scene-exit-vblur)' : undefined,
        willChange: inExit ? 'mask-image, filter' : 'auto',
      }}>
        {children}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 1 — Intro  (identical pattern to keyword-research Scene_Intro)
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_Intro() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  const words = [
    { text: 'Email',     delay: 0.20 },
    { text: 'Validator', delay: 0.44, gradient: true },
  ];

  function wordStyle(delay, gradient) {
    const t = clamp((lt - delay) / 0.65, 0, 1);
    const e = Easing.easeOutCubic(t);
    return {
      opacity:    e,
      transform:  `translateY(${((1 - e) * 22).toFixed(2)}px)`,
      filter:     `blur(${Math.max(0, (1 - e) * 10).toFixed(2)}px)`,
      display:    'inline-block',
      willChange: 'transform, filter, opacity',
      color: gradient ? PURPLE : 'hsl(var(--foreground))',
    };
  }

  // Intro holds its final frame until ExitWipe takes over at the end of the sprite.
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
      <div style={{ textAlign: 'center' }}>

        {/* ── Spotlight series label ── */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginBottom: 32, height: 48, position: 'relative',
        }}>
          {/* Letters crystallize outward from center */}
          <div style={{
            display: 'flex', alignItems: 'center',
            fontSize: 24, fontWeight: 700, letterSpacing: '0.18em',
            textTransform: 'uppercase', color: 'hsl(var(--muted-foreground))',
            fontFamily: '"Geist", Inter, system-ui, sans-serif',
          }}>
            {'Spotlight'.split('').map((char, i) => {
              const lP = letterP(i);
              return (
                <span key={i} style={{
                  display: 'inline-block', opacity: lP,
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
              position: 'absolute', left: '50%', top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 180, height: 64, borderRadius: '50%',
              background: `radial-gradient(ellipse, rgba(255,240,140,${bloomOp.toFixed(3)}) 0%, rgba(255,200,80,${(bloomOp * 0.35).toFixed(3)}) 45%, transparent 75%)`,
              pointerEvents: 'none',
            }} />
          )}

          {/* Lamp emoji — pops in, swings, then blooms out */}
          {lampOp > 0.01 && (
            <div style={{ position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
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

        {/* ── Brand logo ── */}
        <div style={{ ...fadeBlurUp(lt, 0, 0.45), marginBottom: 36, display: 'flex', justifyContent: 'center' }}>
          <img src={mcp360Logo} alt="MCP360" style={{ height: 68, width: 'auto', display: 'block' }} />
        </div>

        {/* ── Title ── */}
        <div style={{
          fontSize: 132, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.0,
          display: 'flex', flexDirection: 'row', alignItems: 'baseline', gap: '0.22em',
          justifyContent: 'center',
        }}>
          {words.map(({ text, delay, gradient }) => (
            <span key={text} style={wordStyle(delay, gradient)}>{text}</span>
          ))}
        </div>

        {/* ── Tagline ── */}
        <div style={{ ...fadeBlurUp(lt, 0.80, 0.5), fontSize: 30, color: 'hsl(var(--muted-foreground))', marginTop: 32 }}>
          Verify · Classify · Filter
        </div>

      </div>
    </SceneRoot>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 2 — LeadCollection
// ═══════════════════════════════════════════════════════════════════════════════
const SAMPLE_EMAILS = [
  'sarah.johnson@techcorp.io',
  'mike.chen@startupxyz.com',
  'admin@partnerfirm.net',
  'j.doe@webinaruser.org',
  'leads@campaignlead.co',
  'events@confex.com',
  'info@digitalagency.io',
  'hello@saascompany.com',
];

export function Scene_LeadCollection() {
  const { localTime: lt } = useSprite();
  const total = SOURCE_BRANDS.reduce((a, s) => a + s.count, 0);

  // Source name pop-in times — synced to actual audio.
  // Sprite starts at real time 1.65s.
  //                       LinkedIn  Partner   Webinars  PaidCamp  Events
  //          real time    3.00s     4.59s     5.82s     ~7.10s    ~8.40s   (last two estimated)
  //          scene lt     1.35s     2.94s     4.17s     5.45s     6.75s
  const SOURCE_POP = [1.35, 2.94, 4.17, 5.45, 6.75];

  return (
    <FrameTitled eyebrow="Lead Generation" title="All into one list" contentTop={244}>
      <div className="flex items-center justify-center gap-14">

        {/* Source rows — pop in as their name is spoken */}
        <div className="flex flex-col gap-3" style={{ width: 290 }}>
          {SOURCE_BRANDS.map((s, i) => {
            const delay = SOURCE_POP[i];
            const t = clamp((lt - delay) / 0.42, 0, 1);
            const e = Easing.easeOutBack(t);
            // brief highlight pulse for the first ~0.6s after pop
            const pulse = clamp((lt - delay) / 0.6, 0, 1);
            const glowOp = pulse < 1 ? Math.sin(pulse * Math.PI) * 0.6 : 0;
            return (
              <div key={s.key} className="flex items-center gap-3 px-4 py-3"
                style={{
                  ...CARD_SHELL, borderRadius: 10,
                  opacity: clamp(t * 2, 0, 1),
                  transform: `scale(${(0.72 + e * 0.28).toFixed(4)})`,
                  boxShadow: glowOp > 0
                    ? `var(--shadow-md), var(--rim-light), 0 0 0 3px ${PURPLE}${Math.round(glowOp * 64).toString(16).padStart(2,'0')}`
                    : 'var(--shadow-md), var(--rim-light)',
                  transformOrigin: 'left center',
                }}>
                <SourceTile brand={s} size={40} />
                <div className="flex flex-col flex-1">
                  <span style={{ fontWeight: 700, fontSize: 14.5, letterSpacing: '-0.01em', color: 'hsl(var(--foreground))' }}>
                    {s.label}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'hsl(var(--muted-foreground))' }}>
                    {s.count.toLocaleString()} leads
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Arrow — fades in once a few sources are added; shrinks as table morphs */}
        <div className="flex flex-col items-center gap-2"
          style={{
            ...up(lt, 2.5, 0.4),
          }}>
          <svg width={64} height={20} viewBox="0 0 64 20" fill="none">
            <path d="M 0 10 L 50 10 M 43 4 L 57 10 L 43 16"
              stroke={PURPLE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{
            ...PILL_SQUIRCLE, background: PURPLE_DIM, color: PURPLE,
            border: `1px solid ${PURPLE}33`, padding: '3px 12px',
            fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
          }}>
            combined
          </span>
        </div>

        {/* Combined list — starts small with loading state while names pronounce,
            then morphs to full size after the last source name. */}
        {(() => {
          // Count how many sources have been "received" based on current lt
          const sourcesAdded = SOURCE_POP.filter(t => lt >= t).length;

          // Morph trigger — fires shortly after the last source name (event sign-ups)
          const MORPH_AT  = 7.30;   // scene lt (real time ~8.95s)
          const MORPH_DUR = 0.70;
          const morphT = clamp((lt - MORPH_AT) / MORPH_DUR, 0, 1);
          const morphE = Easing.easeInOutCubic(morphT);

          // Width morph: 340px (small, wide enough for filename) → 460px (full)
          const cardWidth = 340 + (460 - 340) * morphE;
          // Mac window appears at scene start
          const appearOp = clamp((lt - 0.6) / 0.4, 0, 1);
          // Loading view fades out as morph progresses; full view fades in
          const loadingOp = clamp(1 - morphE * 1.8, 0, 1);
          const fullOp    = clamp((morphE - 0.35) / 0.45, 0, 1);

          return (
            <div style={{
              width: cardWidth,
              opacity: appearOp,
              transition: 'none',
            }}>
              <MacWindow title="combined-leads.csv" style={{ width: '100%' }}>
                {/* Header (always visible) */}
                <div className="flex items-center justify-between px-5 py-3"
                  style={{ borderBottom: '1px solid hsl(var(--border))' }}>
                  <span style={{ fontWeight: 700, fontSize: 13.5, letterSpacing: '-0.01em', color: 'hsl(var(--foreground))' }}>
                    Combined Lead List
                  </span>
                  <div style={{
                    ...PILL_SQUIRCLE, background: PURPLE_DIM, color: PURPLE,
                    border: `1px solid ${PURPLE}33`, padding: '3px 10px',
                    fontSize: 12, fontWeight: 700,
                  }}>
                    {morphE > 0.5
                      ? total.toLocaleString()
                      : `${sourcesAdded} / ${SOURCE_BRANDS.length}`}
                  </div>
                </div>

                {/* Body container — height transitions with morph */}
                <div style={{
                  position: 'relative',
                  minHeight: 220 + morphE * 180,
                  overflow: 'hidden',
                }}>
                  {/* Loading state — small, with progress indicator */}
                  {loadingOp > 0.01 && (
                    <div style={{
                      position: 'absolute', inset: 0,
                      display: 'flex', flexDirection: 'column',
                      alignItems: 'center', justifyContent: 'center',
                      gap: 16, padding: 20,
                      opacity: loadingOp,
                    }}>
                      {/* Pulsing dot loader */}
                      <div style={{ display: 'flex', gap: 6 }}>
                        {[0, 1, 2].map(i => {
                          const phase = (lt * 1.6 + i * 0.25) % 1.0;
                          const op = 0.3 + Math.abs(Math.sin(phase * Math.PI)) * 0.7;
                          return (
                            <div key={i} style={{
                              width: 9, height: 9, borderRadius: '50%',
                              background: PURPLE, opacity: op,
                            }} />
                          );
                        })}
                      </div>
                      <div style={{
                        ...T.micro, fontWeight: 700, letterSpacing: '0.08em',
                        textTransform: 'uppercase', color: C.muted, textAlign: 'center',
                      }}>
                        Awaiting sources
                      </div>
                      {/* Progress bar */}
                      <div style={{
                        width: 140, height: 4, borderRadius: 999,
                        background: 'hsl(var(--muted) / 0.5)', overflow: 'hidden',
                      }}>
                        <div style={{
                          width: `${(sourcesAdded / SOURCE_BRANDS.length) * 100}%`,
                          height: '100%', background: PURPLE,
                          transition: 'width 0.35s ease',
                          borderRadius: 999,
                        }} />
                      </div>
                      <div style={{
                        ...T.micro, color: C.muted,
                        fontFamily: '"Geist Mono", monospace',
                      }}>
                        {sourcesAdded} / {SOURCE_BRANDS.length} sources
                      </div>
                    </div>
                  )}

                  {/* Full state — lead list with emails */}
                  {fullOp > 0.01 && (
                    <div style={{ position: 'absolute', inset: 0, opacity: fullOp }}>
                      {SAMPLE_EMAILS.map((email, i) => {
                        const rowDelay = (MORPH_AT + MORPH_DUR * 0.5) + i * 0.05;
                        return (
                          <div key={email} className="flex items-center gap-3 px-5 py-2.5" style={{
                            borderBottom: i < SAMPLE_EMAILS.length - 1 ? '1px solid hsl(var(--border) / 0.45)' : 'none',
                            ...up(lt, rowDelay, 0.30),
                          }}>
                            <div style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: PURPLE }} />
                            <span style={{ fontFamily: '"Geist Mono", monospace', fontSize: 12.5, color: 'hsl(var(--foreground))' }}>
                              {email}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </MacWindow>
            </div>
          );
        })()}

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 3 — HiddenProblem
// ═══════════════════════════════════════════════════════════════════════════════
const NOISY_EMAILS = [
  { email: 'sarah.johnson@techcorp.io',  status: 'valid',   issue: '—' },
  { email: 'admin@tyopomain.cm',          status: 'invalid', issue: 'Typo in domain' },
  { email: 'user@nodomain.xyz',           status: 'invalid', issue: 'No MX record' },
  { email: 'test@tempmail.io',            status: 'risky',   issue: 'Disposable address' },
  { email: 'info@fakeco.net',             status: 'invalid', issue: 'Domain not found' },
  { email: 'mike.chen@startupxyz.com',   status: 'valid',   issue: '—' },
  { email: 'noreply@baddomain..co',       status: 'invalid', issue: 'Malformed domain' },
  { email: 'leads@spamsender.ru',         status: 'risky',   issue: 'Risky sender pattern' },
  { email: 'j.doe@webinaruser.org',       status: 'valid',   issue: '—' },
  { email: 'user123@guerrillamail.com',   status: 'risky',   issue: 'Disposable address' },
];

export function Scene_HiddenProblem() {
  const { localTime: lt } = useSprite();
  return (
    <FrameTitled eyebrow="The Problem" title="You're getting a lot of noise" contentTop={244}>
      <MacWindow title="lead-list — 3,762 addresses" style={{ maxWidth: 920, margin: '0 auto' }}>
        <div className="grid px-6 py-3" style={{
          gridTemplateColumns: '1fr 110px 1fr',
          background: 'hsl(var(--muted) / 0.5)',
          borderBottom: '1px solid hsl(var(--border))',
          fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
          color: 'hsl(var(--muted-foreground))',
          ...up(lt, 0.08, 0.4),
        }}>
          <span>Email Address</span><span>Status</span><span>Issue</span>
        </div>
        {NOISY_EMAILS.map((row, i) => {
          const c  = STATUS_COLOR[row.status];
          const bg = STATUS_BG[row.status];
          return (
            <div key={row.email} className="grid items-center px-6" style={{
              gridTemplateColumns: '1fr 110px 1fr',
              paddingTop: 10, paddingBottom: 10,
              borderBottom: i < NOISY_EMAILS.length - 1 ? '1px solid hsl(var(--border) / 0.5)' : 'none',
              background: row.status !== 'valid' ? `${c}07` : 'transparent',
              ...up(lt, 0.16 + i * 0.06, 0.33),
            }}>
              <span style={{ fontFamily: '"Geist Mono", monospace', fontSize: 13, color: 'hsl(var(--foreground))' }}>
                {row.email}
              </span>
              <div>
                <div style={{
                  ...PILL_SQUIRCLE, background: bg, color: c,
                  padding: '3px 10px', fontSize: 12, fontWeight: 700,
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  border: `1px solid ${c}33`,
                }}>
                  {STATUS_ICON[row.status]} {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                </div>
              </div>
              <span style={{ fontSize: 13, fontWeight: 500, color: row.issue === '—' ? 'hsl(var(--muted-foreground))' : c }}>
                {row.issue}
              </span>
            </div>
          );
        })}
      </MacWindow>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 4 — CampaignGoesOut
// ═══════════════════════════════════════════════════════════════════════════════
const SMTP_LOGS = [
  { time: '09:23:41', type: 'ok',   msg: 'Delivered → sarah.johnson@techcorp.io' },
  { time: '09:23:42', type: 'ok',   msg: 'Delivered → mike.chen@startupxyz.com' },
  { time: '09:23:43', type: 'hard', msg: 'HARD BOUNCE (5.1.1) → admin@tyopomain.cm' },
  { time: '09:23:44', type: 'hard', msg: 'HARD BOUNCE (5.1.2) → user@nodomain.xyz' },
  { time: '09:23:45', type: 'soft', msg: 'SOFT BOUNCE (4.2.2) → test@tempmail.io' },
  { time: '09:23:46', type: 'hard', msg: 'HARD BOUNCE (5.1.1) → info@fakeco.net' },
  { time: '09:23:47', type: 'hard', msg: 'HARD BOUNCE (5.1.1) → noreply@baddomain..co' },
  { time: '09:23:48', type: 'soft', msg: 'SOFT BOUNCE (4.5.0) → leads@spamsender.ru' },
];

export function Scene_CampaignGoesOut() {
  const { localTime: lt } = useSprite();
  const hardCount     = Math.min(4, Math.floor(clamp((lt - 0.8) / 2.0, 0, 1) * 4 + 0.5));
  const deliveryScore = Math.max(15, 91 - hardCount * 19);
  const scoreColor    = deliveryScore > 70 ? 'hsl(var(--foreground))' : RED;

  return (
    <FrameTitled eyebrow="What Happens Next" title="You don't catch them until bounces start" contentTop={268}>
      <div className="flex items-start justify-center gap-8">

        {/* Terminal */}
        <div style={{
          borderRadius: 12, overflow: 'hidden', width: 640,
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: 'var(--shadow-md)',
          ...up(lt, 0.1, 0.45),
        }}>
          <div className="flex items-center gap-2 px-4 py-3"
            style={{ background: '#1a1a22', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            <TrafficLights />
            <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#666', marginLeft: 8 }}>
              smtp — campaign_leads.csv
            </span>
          </div>
          <div style={{ background: '#0f1117', padding: '16px 20px' }}>
            {SMTP_LOGS.map((log, i) => (
              <div key={i} className="flex gap-4 mb-1.5" style={up(lt, 0.22 + i * 0.14, 0.3)}>
                <span style={{ fontFamily: 'monospace', fontSize: 11.5, color: '#555', flexShrink: 0 }}>{log.time}</span>
                <span style={{
                  fontFamily: 'monospace', fontSize: 11.5,
                  color: log.type !== 'ok' ? RED : 'hsl(var(--muted-foreground))',
                  fontWeight: log.type !== 'ok' ? 700 : 400,
                }}>
                  {log.msg}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Score card */}
        <div style={{ ...CARD_SHELL, padding: '28px 32px', width: 256, ...up(lt, 0.25, 0.45) }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'hsl(var(--muted-foreground))', marginBottom: 18 }}>
            Delivery Score
          </div>
          <div style={{ fontSize: 72, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: scoreColor, marginBottom: 14, transition: 'color 0.5s' }}>
            {deliveryScore}%
          </div>
          <div style={{ height: 8, borderRadius: 4, background: 'hsl(var(--muted))', overflow: 'hidden', marginBottom: 18 }}>
            <div style={{ height: '100%', width: `${deliveryScore}%`, background: scoreColor, borderRadius: 4, transition: 'width 0.6s ease, background 0.5s' }} />
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: RED }}>
            {hardCount} hard bounce{hardCount !== 1 ? 's' : ''}
          </div>
          <div style={{ fontSize: 12.5, color: 'hsl(var(--muted-foreground))', marginTop: 4 }}>
            Reputation at risk
          </div>
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 5 — ReputationDamage
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_ReputationDamage() {
  const { localTime: lt } = useSprite();
  const progress = clamp((lt - 0.3) / 2.8, 0, 1);
  const repScore = Math.round(84 - progress * 58);
  const repColor = repScore > 70 ? 'hsl(var(--foreground))' : RED;
  const arcLen   = Math.PI * 80;
  const filled   = arcLen * (repScore / 100);

  return (
    <FrameTitled eyebrow="The Consequences" title="Hard bounces kill your reputation score" contentTop={268}>
      <div className="flex items-center justify-center gap-16">

        {/* Arc gauge */}
        <div style={{ ...CARD_SHELL, padding: '40px 48px', textAlign: 'center', ...up(lt, 0.1, 0.5) }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'hsl(var(--muted-foreground))', marginBottom: 28 }}>
            Sender Reputation
          </div>
          <div style={{ position: 'relative', width: 200, height: 114, margin: '0 auto 16px' }}>
            <svg width={200} height={114} viewBox="0 0 200 114" overflow="visible">
              <path d="M 20 100 A 80 80 0 0 1 180 100"
                stroke="hsl(var(--muted))" strokeWidth={14} fill="none" strokeLinecap="round" />
              <path d="M 20 100 A 80 80 0 0 1 180 100"
                stroke={repColor} strokeWidth={14} fill="none" strokeLinecap="round"
                strokeDasharray={`${filled} ${arcLen}`}
                style={{ transition: 'stroke-dasharray 0.45s, stroke 0.45s' }}
              />
              <text x={6}   y={118} fontSize={10} fill="hsl(var(--muted-foreground))" textAnchor="middle">Bad</text>
              <text x={194} y={118} fontSize={10} fill="hsl(var(--muted-foreground))" textAnchor="middle">Good</text>
            </svg>
            <div style={{
              position: 'absolute', bottom: 8, left: 0, right: 0, textAlign: 'center',
              fontSize: 48, fontWeight: 900, letterSpacing: '-0.04em', color: repColor,
              transition: 'color 0.45s',
            }}>
              {repScore}
            </div>
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: repColor }}>
            {progress > 0.72 ? 'Blocklisted' : progress > 0.42 ? 'IP Flagged' : 'Declining'}
          </div>
        </div>

        {/* Arrow */}
        <div className="flex flex-col items-center gap-2" style={up(lt, 0.5, 0.4)}>
          <svg width={44} height={18} viewBox="0 0 44 18" fill="none">
            <path d="M 0 9 L 32 9 M 26 3 L 38 9 L 26 15"
              stroke={RED} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{ fontSize: 11, fontWeight: 700, color: RED, letterSpacing: '0.06em' }}>results in</span>
        </div>

        {/* Consequences */}
        <div className="flex flex-col gap-3">
          {[
            { label: 'Spam Filters',    sub: 'ESPs flag your sending IP',    color: RED   },
            { label: 'IP Blocklists',   sub: 'Blacklisted by mail servers',  color: RED   },
            { label: 'Inbox Rate Drop', sub: 'Your reach collapses',         color: RED   },
          ].map((item, i) => (
            <div key={item.label} className="flex items-center gap-4 px-5 py-4"
              style={{ ...CARD_SHELL, borderRadius: 10, minWidth: 310, ...up(lt, 0.54 + i * 0.1, 0.42) }}>
              <div style={{ width: 4, height: 36, borderRadius: 2, background: item.color, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: item.color }}>{item.label}</div>
                <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginTop: 2 }}>{item.sub}</div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 6 — AIAgentEnters  (old way)
// ═══════════════════════════════════════════════════════════════════════════════
const OLD_WAY = [
  { step: '01', title: 'Manual Regex',        sub: 'Write patterns for every edge case',         pain: 'Error-prone, constant maintenance' },
  { step: '02', title: '3rd Party Validator', sub: 'Hit an external validation service per call', pain: 'Rate limits, extra cost, latency'  },
  { step: '03', title: 'Separate API Calls',  sub: 'One call per address, custom glue code',     pain: 'N × latency, no unified response'  },
];

export function Scene_AIAgentEnters() {
  const { localTime: lt } = useSprite();
  return (
    <FrameTitled eyebrow="The Old Way" title="Manual. Slow. Doesn't scale." contentTop={244}>
      <div className="flex flex-col items-center gap-10">
        <div className="flex items-center justify-center gap-5">
          {OLD_WAY.map((step, i) => (
            <React.Fragment key={step.step}>
              {(() => {
                const { opacity, ty, sc } = bubbleEntry(lt, 0.08 + i * 0.18, { from: 32, dur: 0.52 });
                return (
                  <div style={{
                    background: C.card, border: `1px solid ${C.border}`,
                    borderRadius: 12, padding: '28px 32px', width: 288, textAlign: 'center',
                    boxShadow: 'var(--shadow-md), var(--rim-light)',
                    opacity, transform: `translateY(${ty}px) scale(${sc})`,
                  }}>
                    <div style={{
                      ...PILL_SQUIRCLE, display: 'inline-block',
                      background: 'hsl(var(--muted) / 0.55)', color: C.muted,
                      border: `1px solid ${C.border}`,
                      padding: '4px 14px', fontSize: 11, fontWeight: 800,
                      letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 18,
                    }}>
                      Step {step.step}
                    </div>
                    <div style={{ ...T.label, fontWeight: 800, letterSpacing: '-0.025em', color: C.fg, marginBottom: 8 }}>
                      {step.title}
                    </div>
                    <div style={{ ...T.micro, color: C.muted, lineHeight: 1.5, marginBottom: 14, letterSpacing: '0.01em' }}>
                      {step.sub}
                    </div>
                    <div style={{
                      background: RED_DIM, border: `1px solid ${RED}22`,
                      borderRadius: 10, padding: '7px 12px',
                      fontSize: 12.5, fontWeight: 600, color: RED,
                    }}>
                      {step.pain}
                    </div>
                  </div>
                );
              })()}
              {i < OLD_WAY.length - 1 && (
                <svg key={`a${i}`} width={36} height={18} viewBox="0 0 36 18" fill="none"
                  style={up(lt, 0.22 + i * 0.14, 0.35)}>
                  <path d="M 0 9 L 24 9 M 18 3 L 30 9 L 18 15"
                    stroke={C.border} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </React.Fragment>
          ))}
        </div>
        <div style={{
          ...PILL_SQUIRCLE, padding: '10px 30px',
          background: RED_DIM, border: `1px solid ${RED}33`,
          fontSize: 15, fontWeight: 700, color: RED,
          ...up(lt, 0.65, 0.4),
        }}>
          Three separate tools. Custom glue. Doesn't scale.
        </div>
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 7 — SimpleAsk  (new way)
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_SimpleAsk() {
  const { localTime: lt } = useSprite();

  // Link/chain draws between the two boxes — pulse glow at completion.
  const linkT     = clamp((lt - 0.36) / 0.55, 0, 1);
  const linkE     = Easing.easeOutCubic(linkT);
  const pulse     = linkT >= 1
    ? 0.6 + 0.4 * Math.sin((lt - 0.95) * 6)
    : 0;

  return (
    <FrameTitled eyebrow="The Connection" title="Connect MCP360 Email Validator to Claude" contentTop={268}>
      <div className="flex items-center justify-center" style={{ gap: 36 }}>

        {/* Claude box — slides in from the left */}
        <div style={{
          ...CARD_SHELL, borderRadius: 14, padding: '36px 44px', textAlign: 'center', width: 260,
          opacity: clamp((lt - 0.05) / 0.45, 0, 1),
          transform: `translateX(${((1 - clamp((lt - 0.05) / 0.45, 0, 1)) * -36).toFixed(1)}px)`,
        }}>
          <div className="flex justify-center mb-4">
            <div style={{
              width: 84, height: 84,
              borderRadius: Math.round(84 * 0.22),
              background: '#D4703C',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 6px 28px #D4703C40',
            }}>
              <img src={claudeLogo} alt="Claude" style={{ width: 84 * 0.55, height: 84 * 0.55, filter: 'brightness(0) invert(1)' }} />
            </div>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.025em', color: C.fg }}>Claude</div>
        </div>

        {/* Link/chain that draws between them */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          position: 'relative', width: 168,
        }}>
          <svg width={168} height={56} viewBox="0 0 168 56" fill="none">
            {/* dashed line being drawn */}
            <line x1={6} y1={28} x2={162} y2={28}
              stroke={PURPLE} strokeWidth={2.5} strokeLinecap="round"
              strokeDasharray="6 6"
              pathLength={1}
              style={{ strokeDasharray: `${linkE * 156} 156` }}
            />

            {/* Left ring (Claude side) */}
            <g transform="translate(54 28)">
              <circle r={11} fill="none" stroke={PURPLE} strokeWidth={2.5}
                opacity={clamp((lt - 0.30) / 0.3, 0, 1)} />
              <rect x={-5} y={-8} width={10} height={16} rx={3} fill="none" stroke={PURPLE} strokeWidth={2.2}
                opacity={clamp((lt - 0.30) / 0.3, 0, 1)} />
            </g>

            {/* Right ring (MCP360 side) — overlaps with left to form chain link */}
            <g transform="translate(114 28)">
              <circle r={11} fill="none" stroke={PURPLE} strokeWidth={2.5}
                opacity={clamp((lt - 0.50) / 0.3, 0, 1)} />
              <rect x={-5} y={-8} width={10} height={16} rx={3} fill="none" stroke={PURPLE} strokeWidth={2.2}
                opacity={clamp((lt - 0.50) / 0.3, 0, 1)} />
            </g>

            {/* Pulse glow at the join */}
            {pulse > 0 && (
              <circle cx={84} cy={28} r={14 + pulse * 6}
                fill="none" stroke={PURPLE}
                strokeWidth={1.2} opacity={pulse * 0.55} />
            )}
          </svg>
          <div style={{
            ...PILL_SQUIRCLE, background: PURPLE_DIM, color: PURPLE,
            border: `1px solid ${PURPLE}33`, padding: '3px 12px',
            fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
            opacity: clamp((lt - 0.85) / 0.4, 0, 1),
          }}>
            connected
          </div>
        </div>

        {/* MCP360 box — slides in from the right */}
        <div style={{
          ...CARD_SHELL, borderRadius: 14, padding: '36px 44px', textAlign: 'center', width: 260,
          border: `2px solid ${PURPLE}55`,
          boxShadow: `var(--shadow-md), var(--rim-light), 0 0 0 4px ${PURPLE}0e`,
          opacity: clamp((lt - 0.10) / 0.45, 0, 1),
          transform: `translateX(${((1 - clamp((lt - 0.10) / 0.45, 0, 1)) * 36).toFixed(1)}px)`,
        }}>
          <div className="flex justify-center mb-4">
            <div style={{
              width: 84, height: 84, borderRadius: 20,
              background: C.card,
              border: '2px solid rgba(131,29,255,0.35)',
              boxShadow: '0 0 48px rgba(131,29,255,0.18)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <img src={mcp360Symbol} alt="MCP360" style={{ width: 52, height: 52 }} />
            </div>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: '-0.025em', color: C.fg }}>MCP360</div>
          <div style={{ ...T.micro, color: C.muted, marginTop: 4, letterSpacing: '0.01em' }}>Email Validator</div>
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 8 — MCPValidation
// ═══════════════════════════════════════════════════════════════════════════════
// Claude.ai-style chat scene: warm light background, Claude orange accents,
// user prompt bubble + Claude reply with MCP360 tool-use card + JSON output.
const MCPV_QUERY = 'Validate these emails and flag any invalid or risky addresses for my campaign list.';
const CLAUDE_ORANGE = '#D4703C';
const CLAUDE_CREAM  = '#F5F0EB';
const CLAUDE_BG     = '#FAF7F2';

export function Scene_MCPValidation() {
  const { localTime: _lt } = useSprite();
  const lt = _lt * 1.25;

  // Phase 1: chat surface fades in
  const surfaceIn = Easing.easeOutCubic(clamp(lt / 0.45, 0, 1));

  // Phase 2: user types the prompt
  const TYPE_START = 0.45;
  const TYPE_DUR   = 2.4;
  const charCount  = Math.floor(clamp((lt - TYPE_START) / TYPE_DUR, 0, 1) * MCPV_QUERY.length);
  const displayText = MCPV_QUERY.slice(0, charCount);
  const cursorOn   = lt > TYPE_START && charCount < MCPV_QUERY.length && Math.sin(lt * 7) > 0;
  const userBubbleSettle = Easing.easeOutCubic(clamp((lt - (TYPE_START + TYPE_DUR + 0.15)) / 0.35, 0, 1));

  // Phase 3: Claude reply card slides up
  const REPLY_AT = TYPE_START + TYPE_DUR + 0.5;
  const replyIn  = Easing.easeOutCubic(clamp((lt - REPLY_AT) / 0.45, 0, 1));

  // Phase 4: tool-use card expands
  const TOOL_AT  = REPLY_AT + 0.5;
  const toolIn   = Easing.easeOutCubic(clamp((lt - TOOL_AT) / 0.4, 0, 1));

  // Phase 5: JSON output streams
  const JSON_AT  = TOOL_AT + 0.9;

  return (
    <SceneRoot>
      {/* Warm cream background flood (Claude.ai aesthetic) */}
      <div style={{
        position: 'absolute', inset: 0,
        background: `radial-gradient(120% 90% at 20% 0%, ${CLAUDE_CREAM} 0%, transparent 60%), ${CLAUDE_BG}`,
        opacity: surfaceIn,
      }} />

      {/* Top header bar — Claude branding */}
      <div style={{
        position: 'absolute', top: 36, left: 0, right: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18,
        opacity: surfaceIn,
      }}>
        <div style={{
          width: 52, height: 52,
          borderRadius: Math.round(52 * 0.22),
          background: CLAUDE_ORANGE,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: `0 6px 22px ${CLAUDE_ORANGE}48`,
        }}>
          <img src={claudeLogo} alt="Claude" style={{
            width: 52 * 0.55, height: 52 * 0.55,
            filter: 'brightness(0) invert(1)',
          }} />
        </div>
        <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', color: '#1a1a1a' }}>
          Claude
        </span>
      </div>

      {/* Chat conversation area */}
      <div style={{
        position: 'absolute',
        top: 150, bottom: 60, left: 0, right: 0,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        padding: '0 80px',
        opacity: surfaceIn,
      }}>
        <div style={{
          width: '100%', maxWidth: 1280,
          display: 'flex', flexDirection: 'column', gap: 36,
        }}>

          {/* User prompt — right-aligned warm peach bubble */}
          <div style={{
            display: 'flex', justifyContent: 'flex-end',
            opacity: userBubbleSettle > 0 ? userBubbleSettle : (lt > 0.3 ? 1 : 0),
            transform: `translateY(${((1 - Math.max(userBubbleSettle, lt > 0.3 ? 1 : 0)) * 8).toFixed(1)}px)`,
          }}>
            <div style={{
              maxWidth: 920,
              background: `${CLAUDE_ORANGE}1A`,
              border: `1px solid ${CLAUDE_ORANGE}33`,
              borderRadius: '24px 24px 8px 24px',
              padding: '24px 32px',
              fontSize: 26, lineHeight: 1.55, color: '#1a1a1a',
              fontWeight: 450,
              fontFamily: '"Geist", ui-rounded, system-ui, sans-serif',
            }}>
              {displayText}
              {cursorOn && (
                <span style={{
                  display: 'inline-block', width: 3, height: '1em',
                  background: CLAUDE_ORANGE, marginLeft: 2,
                  verticalAlign: 'text-bottom',
                }} />
              )}
            </div>
          </div>

          {/* Claude reply — left-aligned with avatar */}
          {replyIn > 0 && (
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: 18,
              opacity: replyIn,
              transform: `translateY(${((1 - replyIn) * 12).toFixed(1)}px)`,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: Math.round(56 * 0.22),
                background: CLAUDE_ORANGE,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 6px 22px ${CLAUDE_ORANGE}48`,
                flexShrink: 0,
              }}>
                <img src={claudeLogo} alt="Claude" style={{
                  width: 56 * 0.55, height: 56 * 0.55,
                  filter: 'brightness(0) invert(1)',
                }} />
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{
                  fontSize: 24, lineHeight: 1.55, color: '#2a2a2a', fontWeight: 450,
                }}>
                  I'll run them through MCP360's email validator now.
                </div>

                {/* Tool-use card — Claude's signature collapsible tool-call display */}
                {toolIn > 0 && (
                  <div style={{
                    border: '1px solid #E5E0D8',
                    borderRadius: 16,
                    background: '#FFFEFC',
                    overflow: 'hidden',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                    opacity: toolIn,
                    transform: `translateY(${((1 - toolIn) * 8).toFixed(1)}px)`,
                  }}>
                    {/* Tool header */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 14,
                      padding: '18px 24px',
                      borderBottom: '1px solid #F0EBE3',
                      background: '#FBF8F3',
                    }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 9,
                        background: PURPLE_DIM,
                        border: `1px solid ${PURPLE}33`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <img src={mcp360Symbol} alt="MCP360" style={{ width: 22, height: 22 }} />
                      </div>
                      <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ fontSize: 17, fontWeight: 600, color: '#6b6258' }}>
                          Used tool
                        </span>
                        <span style={{
                          fontFamily: '"Geist Mono", monospace',
                          fontSize: 17, fontWeight: 700, color: PURPLE,
                          background: PURPLE_DIM,
                          padding: '3px 11px', borderRadius: 6,
                          border: `1px solid ${PURPLE}22`,
                        }}>
                          bulk_verify_emails
                        </span>
                        <span style={{ fontSize: 16, color: '#9b9389' }}>· MCP360</span>
                      </div>
                      {/* "Done" check */}
                      <div style={{
                        width: 30, height: 30, borderRadius: '50%',
                        background: GREEN_DIM, border: `1.5px solid ${GREEN}55`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        opacity: clamp((lt - JSON_AT - 0.1) / 0.3, 0, 1),
                      }}>
                        <span style={{ fontSize: 16, color: GREEN, fontWeight: 900 }}>✓</span>
                      </div>
                    </div>

                    {/* Tool body — JSON request/response */}
                    <div style={{
                      padding: '20px 26px',
                      fontFamily: '"Geist Mono", ui-monospace, monospace',
                      fontSize: 16, lineHeight: 1.7,
                      color: '#3a3a3a',
                    }}>
                      {/* Request */}
                      <div style={{ marginBottom: 14 }}>
                        <div style={{
                          fontSize: 14, fontWeight: 700, letterSpacing: '0.08em',
                          textTransform: 'uppercase', color: '#9b9389',
                          marginBottom: 6, fontFamily: '"Geist", sans-serif',
                        }}>
                          Request
                        </div>
                        {[
                          { txt: '{ "emails": [',                              col: '#6b6258' },
                          { txt: '    "sarah.johnson@techcorp.io",',           col: '#3a3a3a' },
                          { txt: '    "admin@tyopomain.cm",',                  col: '#3a3a3a' },
                          { txt: '    "test@tempmail.io"',                     col: '#3a3a3a' },
                          { txt: '] }',                                        col: '#6b6258' },
                        ].map(({ txt, col }, i) => {
                          const lineIn = clamp((lt - TOOL_AT - 0.1 - i * 0.04) / 0.2, 0, 1);
                          return (
                            <div key={i} style={{
                              color: col, whiteSpace: 'pre',
                              opacity: lineIn,
                            }}>{txt}</div>
                          );
                        })}
                      </div>

                      {/* Response */}
                      {lt > JSON_AT && (
                        <div>
                          <div style={{
                            fontSize: 14, fontWeight: 700, letterSpacing: '0.08em',
                            textTransform: 'uppercase', color: '#9b9389',
                            marginBottom: 6, marginTop: 12,
                            fontFamily: '"Geist", sans-serif',
                          }}>
                            Response
                          </div>
                          {[
                            { txt: '{ "results": [',                                                                       col: '#6b6258' },
                            { txt: '    { "email": "sarah.johnson@techcorp.io",',                                          col: '#3a3a3a' },
                            { txt: '      "status": "valid",   "quality_score": 96, "risk_flags": [] },',                  col: '#3a3a3a' },
                            { txt: '    { "email": "admin@tyopomain.cm",',                                                 col: '#3a3a3a' },
                            { txt: '      "status": "invalid", "quality_score": 12, "risk_flags": ["typo","no-mx"] },',    col: '#3a3a3a' },
                            { txt: '    { "email": "test@tempmail.io",',                                                   col: '#3a3a3a' },
                            { txt: '      "status": "risky",   "quality_score": 54, "risk_flags": ["disposable"] }',       col: '#3a3a3a' },
                            { txt: '  ],',                                                                                  col: '#6b6258' },
                            { txt: '  "total": 3, "execution_ms": 842 }',                                                  col: '#3a3a3a' },
                          ].map(({ txt, col }, i) => {
                            const lineIn = Easing.easeOutCubic(clamp((lt - JSON_AT - i * 0.05) / 0.22, 0, 1));
                            return (
                              <div key={i} style={{
                                color: col, whiteSpace: 'pre', overflow: 'hidden',
                                opacity: lineIn,
                                transform: `translateX(${((1 - lineIn) * 6).toFixed(1)}px)`,
                              }}>{txt}</div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Continuation text after tool completes */}
                {lt > JSON_AT + 0.8 && (
                  <div style={{
                    fontSize: 24, lineHeight: 1.55, color: '#2a2a2a', fontWeight: 450,
                    opacity: clamp((lt - JSON_AT - 0.8) / 0.4, 0, 1),
                  }}>
                    <span style={{ color: '#1a1a1a', fontWeight: 600 }}>1 valid</span>
                    {' · '}
                    <span style={{ color: '#1a1a1a', fontWeight: 600 }}>1 invalid</span>
                    {' · '}
                    <span style={{ color: '#1a1a1a', fontWeight: 600 }}>1 risky</span>
                    {' — '}
                    classified in 842 ms.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

    </SceneRoot>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 9 — CleanList
// ═══════════════════════════════════════════════════════════════════════════════
const CLASSIFIED_LEADS = [
  { email: 'sarah.johnson@techcorp.io',  status: 'valid',   score: 98, ms: 42, flags: []                   },
  { email: 'mike.chen@startupxyz.com',   status: 'valid',   score: 94, ms: 38, flags: []                   },
  { email: 'j.doe@webinaruser.org',       status: 'valid',   score: 91, ms: 40, flags: []                   },
  { email: 'admin@tyopomain.cm',          status: 'invalid', score: 12, ms: 41, flags: ['typo']             },
  { email: 'user@nodomain.xyz',           status: 'invalid', score:  8, ms: 45, flags: ['no-mx']            },
  { email: 'info@fakeco.net',             status: 'invalid', score:  5, ms: 44, flags: ['no-mx','invalid']  },
  { email: 'test@tempmail.io',            status: 'risky',   score: 54, ms: 39, flags: ['disposable']       },
  { email: 'leads@spamsender.ru',         status: 'risky',   score: 31, ms: 43, flags: ['risky-domain']     },
];

export function Scene_CleanList() {
  const { localTime: lt } = useSprite();
  const counts = {
    valid:   CLASSIFIED_LEADS.filter(r => r.status === 'valid').length,
    invalid: CLASSIFIED_LEADS.filter(r => r.status === 'invalid').length,
    risky:   CLASSIFIED_LEADS.filter(r => r.status === 'risky').length,
  };

  return (
    <FrameTitled eyebrow="Structured Results" title="Your agent parses and classifies every lead" contentTop={268}>
      <div className="flex items-start justify-center gap-6">

        {/* Table */}
        <MacWindow title="validation-results.json" style={{ width: 860, ...up(lt, 0.1, 0.45) }}>
          <div className="grid px-5 py-3" style={{
            gridTemplateColumns: '1fr 90px 56px 58px 160px',
            background: 'hsl(var(--muted) / 0.5)',
            borderBottom: '1px solid hsl(var(--border))',
            fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
            color: 'hsl(var(--muted-foreground))',
          }}>
            <span>Address</span><span>Status</span><span>Score</span><span>Time</span><span>Risk Flags</span>
          </div>
          {CLASSIFIED_LEADS.map((row, i) => {
            const c  = STATUS_COLOR[row.status];
            const bg = STATUS_BG[row.status];
            return (
              <div key={row.email} className="grid items-center px-5" style={{
                gridTemplateColumns: '1fr 90px 56px 58px 160px',
                paddingTop: 10, paddingBottom: 10,
                borderBottom: i < CLASSIFIED_LEADS.length - 1 ? '1px solid hsl(var(--border) / 0.5)' : 'none',
                background: row.status !== 'valid' ? `${c}07` : 'transparent',
                ...up(lt, 0.2 + i * 0.07, 0.34),
              }}>
                <span style={{ fontFamily: '"Geist Mono", monospace', fontSize: 12.5, color: 'hsl(var(--foreground))' }}>
                  {row.email}
                </span>
                <div>
                  <div style={{
                    ...PILL_SQUIRCLE, background: bg, color: c,
                    padding: '2px 9px', fontSize: 12, fontWeight: 700,
                    display: 'inline-flex', alignItems: 'center', gap: 4,
                    border: `1px solid ${c}33`,
                  }}>
                    {STATUS_ICON[row.status]} {row.status}
                  </div>
                </div>
                <span style={{ fontFamily: '"Geist Mono", monospace', fontSize: 14, fontWeight: 700, color: c }}>{row.score}</span>
                <span style={{ fontSize: 12.5, color: 'hsl(var(--muted-foreground))' }}>{row.ms}ms</span>
                <div className="flex gap-1.5 flex-wrap">
                  {row.flags.length > 0 ? row.flags.map(f => (
                    <div key={f} style={{
                      ...PILL_SQUIRCLE, background: RED_DIM, color: RED,
                      padding: '1px 7px', fontSize: 11, fontWeight: 700,
                      border: `1px solid ${RED}22`,
                    }}>{f}</div>
                  )) : (
                    <span style={{ fontSize: 12.5, color: 'hsl(var(--muted-foreground))' }}>—</span>
                  )}
                </div>
              </div>
            );
          })}
        </MacWindow>

        {/* Count sidebar */}
        <div className="flex flex-col gap-3" style={{ width: 148 }}>
          {[
            { label: 'Valid',   count: counts.valid,   color: GREEN },
            { label: 'Invalid', count: counts.invalid, color: RED   },
            { label: 'Risky',   count: counts.risky,   color: AMBER },
          ].map((s, i) => (
            <div key={s.label} style={{
              ...CARD_SHELL, borderRadius: 10,
              padding: '20px 22px', textAlign: 'center',
              ...pop(lt, 0.3 + i * 0.1, 0.45),
            }}>
              <div style={{ fontSize: 44, fontWeight: 900, letterSpacing: '-0.04em', lineHeight: 1, color: s.color }}>
                {s.count}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: C.muted, marginTop: 5 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene 10 — FinalOutcome
// ═══════════════════════════════════════════════════════════════════════════════
const OUTCOME_CARDS = [
  {
    badge: 'Eliminated',
    badgeKind: 'remove',
    title: 'No separate API client',
    sub: 'Claude is the only interface you need',
    stat: '0',
    statLabel: 'SDKs to wire up',
    icon: (c) => (
      <svg width={36} height={36} viewBox="0 0 36 36" fill="none">
        <rect x={4} y={13} width={20} height={14} rx={3.5} stroke={c} strokeWidth={2} />
        <path d="M 9 13 L 9 9 M 17 13 L 17 9" stroke={c} strokeWidth={2.2} strokeLinecap="round" />
        <path d="M 24 20 L 32 20" stroke={c} strokeWidth={2} strokeLinecap="round" />
        <circle cx={32} cy={20} r={2.5} fill={c} />
      </svg>
    ),
  },
  {
    badge: 'Eliminated',
    badgeKind: 'remove',
    title: 'No extra infrastructure',
    sub: 'Zero additional deployment surface',
    stat: '0',
    statLabel: 'Services to host',
    icon: (c) => (
      <svg width={36} height={36} viewBox="0 0 36 36" fill="none">
        <rect x={4} y={5}  width={28} height={9} rx={2.5} stroke={c} strokeWidth={2} />
        <rect x={4} y={16} width={28} height={9} rx={2.5} stroke={c} strokeWidth={2} />
        <circle cx={27} cy={9.5}  r={1.8} fill={c} />
        <circle cx={27} cy={20.5} r={1.8} fill={c} />
      </svg>
    ),
  },
  {
    badge: 'Replaces all',
    badgeKind: 'keep',
    title: 'One MCP server',
    sub: 'One agent, one request, done',
    stat: '1',
    statLabel: 'Connection. That\'s it.',
    icon: (c) => (
      <svg width={36} height={36} viewBox="0 0 36 36" fill="none">
        <path d="M 20 3 L 10 20 L 19 20 L 16 33 L 26 16 L 17 16 Z"
          stroke={c} strokeWidth={2.2} strokeLinejoin="round" fill={`${c}26`} />
      </svg>
    ),
  },
];

export function Scene_FinalOutcome() {
  const { localTime: lt } = useSprite();

  return (
    <FrameTitled eyebrow="MCP360 Email Validator" title="One request. Fully typed responses." contentTop={252}>
      <div style={{ display: 'flex', gap: 22, justifyContent: 'center' }}>
        {OUTCOME_CARDS.map((card, i) => {
          const { opacity, ty, sc } = bubbleEntry(lt, 0.12 + i * 0.16, { from: 32, dur: 0.52 });
          const isKeep = card.badgeKind === 'keep';
          const accent = isKeep ? GREEN : C.muted;
          const accentSoft = isKeep ? GREEN_DIM : 'hsl(var(--muted) / 0.5)';
          const accentBorder = isKeep ? `${GREEN}55` : 'hsl(var(--border))';
          const iconColor = isKeep ? GREEN : PURPLE;
          const iconBg = isKeep ? GREEN_DIM : PURPLE_DIM;
          const iconBorder = isKeep ? `${GREEN}33` : `${PURPLE}33`;

          return (
            <div key={card.title} style={{
              background: C.card,
              border: `1px solid ${C.border}`,
              borderRadius: 18,
              padding: '36px 36px 32px',
              width: 360,
              boxShadow: isKeep
                ? `var(--shadow-lg), var(--rim-light), 0 0 32px ${GREEN}1A`
                : 'var(--shadow-lg), var(--rim-light)',
              opacity, transform: `translateY(${ty}px) scale(${sc})`,
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Status badge */}
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '4px 10px',
                background: accentSoft, border: `1px solid ${accentBorder}`,
                borderRadius: 999,
                fontSize: 11, fontWeight: 800, letterSpacing: '0.08em',
                textTransform: 'uppercase', color: accent,
                marginBottom: 24,
              }}>
                {isKeep
                  ? <span style={{ fontSize: 13, lineHeight: 1 }}>✓</span>
                  : <span style={{
                      width: 12, height: 2, background: accent, display: 'inline-block', borderRadius: 1,
                    }} />
                }
                {card.badge}
              </div>

              {/* Icon */}
              <div style={{
                width: 80, height: 80, borderRadius: 22,
                background: iconBg, border: `1.5px solid ${iconBorder}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                marginBottom: 22,
              }}>
                {card.icon(iconColor)}
              </div>

              {/* Title */}
              <div style={{
                fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em',
                color: C.fg, marginBottom: 8,
                textDecoration: isKeep ? 'none' : 'line-through',
                textDecorationColor: isKeep ? 'transparent' : 'hsl(var(--muted-foreground) / 0.5)',
                textDecorationThickness: 1.5,
              }}>
                {card.title}
              </div>

              {/* Sub */}
              <div style={{
                ...T.micro, color: C.muted, lineHeight: 1.55, marginBottom: 22,
                fontSize: 13,
              }}>
                {card.sub}
              </div>

              {/* Stat block — visual emphasis */}
              <div style={{
                display: 'flex', alignItems: 'baseline', gap: 12,
                paddingTop: 18,
                borderTop: '1px dashed hsl(var(--border))',
              }}>
                <span style={{
                  fontSize: 44, fontWeight: 900, letterSpacing: '-0.05em',
                  color: accent, lineHeight: 1,
                  fontFamily: '"Geist", ui-rounded, system-ui, sans-serif',
                }}>
                  {card.stat}
                </span>
                <span style={{
                  ...T.micro, color: C.muted, fontWeight: 600, letterSpacing: '0.01em',
                  fontSize: 12.5,
                }}>
                  {card.statLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — NoisyData  (25.2s: "Invalid addresses, typos, domains that don't exist…")
// ═══════════════════════════════════════════════════════════════════════════════
const NOISE_TYPES = [
  { icon: '✗', label: 'Typo in domain',         example: 'admin@tyopomain.cm',         color: RED   },
  { icon: '✗', label: 'No MX record',            example: 'user@nodomain.xyz',           color: RED   },
  { icon: '⚠', label: 'Disposable address',      example: 'test@tempmail.io',            color: AMBER },
  { icon: '✗', label: 'Domain not found',         example: 'info@fakeco.net',             color: RED   },
  { icon: '⚠', label: 'Risky sender pattern',    example: 'leads@spamsender.ru',         color: AMBER },
  { icon: '✗', label: 'Malformed domain',         example: 'noreply@baddomain..co',       color: RED   },
];

export function Scene_NoisyData() {
  const { localTime: lt } = useSprite();
  return (
    <FrameTitled eyebrow="The Problem" title="Invalid addresses, typos, risky patterns" contentTop={248}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, maxWidth: 1100, margin: '0 auto' }}>
        {NOISE_TYPES.map((item, i) => {
          const { opacity, ty, sc } = bubbleEntry(lt, 0.08 + i * 0.10, { from: 24, dur: 0.44 });
          const bg = item.color === RED ? RED_DIM : AMBER_DIM;
          return (
            <div key={item.label} style={{
              background: C.card, border: `1px solid ${item.color}33`,
              borderRadius: 14, padding: '24px 28px',
              boxShadow: 'var(--shadow-md), var(--rim-light)',
              opacity, transform: `translateY(${ty}px) scale(${sc})`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8,
                  background: bg, border: `1px solid ${item.color}33`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 16, color: item.color, fontWeight: 800, flexShrink: 0,
                }}>
                  {item.icon}
                </div>
                <span style={{ ...T.label, fontWeight: 700, color: item.color, fontSize: 16 }}>{item.label}</span>
              </div>
              <div style={{
                fontFamily: '"Geist Mono", monospace', fontSize: 13,
                color: C.muted, background: 'hsl(var(--muted) / 0.4)',
                borderRadius: 6, padding: '6px 10px',
              }}>
                {item.example}
              </div>
            </div>
          );
        })}
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — NowImagine  (52.5s: "Now imagine your AI agent could do all of that…")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_NowImagine() {
  const { localTime: lt } = useSprite();
  return (
    <FrameTitled eyebrow="A Better Way" title="All of that. In a single MCP call." contentTop={272}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 52, ...fadeBlurUp(lt, 0.12, 0.52) }}>
        {/* Claude logo tile */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 96, height: 96,
            borderRadius: Math.round(96 * 0.22),
            background: '#D4703C',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 8px 32px #D4703C40',
            margin: '0 auto',
          }}>
            <img src={claudeLogo} alt="Claude" style={{
              width: 96 * 0.55, height: 96 * 0.55,
              filter: 'brightness(0) invert(1)',
            }} />
          </div>
          <div style={{ ...T.micro, color: C.muted, marginTop: 12 }}>Claude</div>
        </div>

        {/* One MCP call arrow */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
          <svg width={148} height={24} viewBox="0 0 148 24" fill="none">
            <path d="M 0 12 L 126 12 M 113 5 L 131 12 L 113 19"
              stroke={PURPLE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div style={{
            ...PILL_SQUIRCLE, background: PURPLE_DIM, color: PURPLE,
            border: `1px solid ${PURPLE}44`,
            padding: '5px 18px', fontSize: 14, fontWeight: 700, letterSpacing: '0.05em',
          }}>
            one MCP call
          </div>
        </div>

        {/* MCP360 symbol tile (no wordmark) */}
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 96, height: 96, borderRadius: 24,
            background: C.card,
            border: '2px solid rgba(131,29,255,0.35)',
            boxShadow: '0 0 48px rgba(131,29,255,0.20)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto',
          }}>
            <img src={mcp360Symbol} alt="MCP360" style={{ width: 60, height: 60 }} />
          </div>
          <div style={{ ...T.micro, color: C.muted, marginTop: 12 }}>MCP360</div>
        </div>
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — Benefits  (118.2s: "Faster validation. Better filtering. Zero extra moving parts.")
// ═══════════════════════════════════════════════════════════════════════════════
const BENEFIT_CARDS = [
  {
    label: 'Faster Validation',
    sub: 'SMTP + MX + risk scoring in one call',
    color: GREEN,
    icon: (c) => (
      <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <path d="M 15 2.5 L 7 15 L 14 15 L 11.5 25.5 L 21 13 L 14 13 Z"
          stroke={c} strokeWidth={2} strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    label: 'Better Filtering',
    sub: 'Every lead classified automatically',
    color: PURPLE,
    icon: (c) => (
      <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <path d="M 3 7 L 25 7 L 17.5 15.5 L 17.5 23.5 L 10.5 20 L 10.5 15.5 Z"
          stroke={c} strokeWidth={2} strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
  {
    label: 'Zero Moving Parts',
    sub: 'One MCP server. One protocol. Done.',
    color: AMBER,
    icon: (c) => (
      <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
        <circle cx={14} cy={14} r={10} stroke={c} strokeWidth={2} />
        <path d="M 9.5 14 L 12.5 17 L 18.5 11" stroke={c} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
];

export function Scene_Benefits() {
  const { localTime: lt } = useSprite();
  return (
    <FrameTitled eyebrow="The Result" title="Faster. Better. Simpler." contentTop={262}>
      <div style={{ display: 'flex', gap: 24, justifyContent: 'center' }}>
        {BENEFIT_CARDS.map((card, i) => {
          const { opacity, ty, sc } = bubbleEntry(lt, 0.10 + i * 0.18, { from: 32, dur: 0.52 });
          return (
            <div key={card.label} style={{
              background: C.card, border: `1px solid ${C.border}`,
              borderRadius: 20, padding: '52px 44px', width: 348, textAlign: 'center',
              boxShadow: 'var(--shadow-lg), var(--rim-light)',
              opacity, transform: `translateY(${ty}px) scale(${sc})`,
            }}>
              <div style={{
                width: 76, height: 76, borderRadius: 24,
                background: `${card.color}18`, border: `1.5px solid ${card.color}33`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 28px',
              }}>
                {card.icon(card.color)}
              </div>
              <div style={{ ...T.label, fontWeight: 800, letterSpacing: '-0.02em', color: C.fg, marginBottom: 10 }}>
                {card.label}
              </div>
              <div style={{ ...T.micro, color: C.muted, lineHeight: 1.65, letterSpacing: '0.02em' }}>
                {card.sub}
              </div>
            </div>
          );
        })}
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — HereIsWhatTeams  (36.0s: "Here is what most teams do.")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_HereIsWhatTeams() {
  const { localTime: lt } = useSprite();
  const items = [
    'Run regex on every address',
    'Pay for a third-party validator',
    'Handle each edge case manually',
    'Write custom glue code',
  ];
  return (
    <FrameTitled eyebrow="The Old Way" title="Here is what most teams do" contentTop={272}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 88 }}>
        {/* Person outline */}
        <div style={{ ...fadeBlurUp(lt, 0.05, 0.5) }}>
          <svg width={200} height={260} viewBox="0 0 200 260" fill="none">
            <circle cx={100} cy={60} r={38} stroke={C.muted} strokeWidth={3} />
            <path d="M 38 240 Q 38 130 100 130 Q 162 130 162 240"
              stroke={C.muted} strokeWidth={3} fill="none" strokeLinecap="round" />
            <path d="M 80 56 Q 92 64 100 64 Q 108 64 120 56"
              stroke={C.muted} strokeWidth={2.5} fill="none" strokeLinecap="round" />
          </svg>
        </div>

        {/* Checklist board */}
        <div style={{
          ...CARD_SHELL, padding: '36px 40px', borderRadius: 16, width: 540,
          ...fadeBlurUp(lt, 0.20, 0.5),
        }}>
          <div style={{
            ...T.micro, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase',
            color: C.muted, marginBottom: 18,
          }}>
            their checklist
          </div>
          {items.map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 16,
              padding: '14px 0',
              borderBottom: i < items.length - 1 ? '1px dashed hsl(var(--border))' : 'none',
              ...up(lt, 0.40 + i * 0.16, 0.38),
            }}>
              <div style={{
                width: 26, height: 26, border: `2.5px solid ${C.muted}`, borderRadius: 5,
                flexShrink: 0, opacity: 0.7,
              }} />
              <span style={{ ...T.body, color: C.fg, fontWeight: 500 }}>{item}</span>
            </div>
          ))}
        </div>
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — SlowClunkyScale  (47.0s: "It is slow, it is clunky, it does not scale.")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_SlowClunkyScale() {
  const { localTime: lt } = useSprite();

  const items = [
    {
      label: 'Slow',
      icon: (
        <svg width={84} height={108} viewBox="0 0 84 108" fill="none">
          <path d="M 14 8 L 70 8 L 70 26 L 46 54 L 70 82 L 70 100 L 14 100 L 14 82 L 38 54 L 14 26 Z"
            stroke={C.fg} strokeWidth={3} fill="none" strokeLinejoin="round" />
          <path d="M 22 16 L 62 16 L 42 40 Z" fill={AMBER} opacity={0.55} />
          <path d="M 22 92 L 62 92 L 42 68 Z" fill={AMBER} opacity={0.55} />
        </svg>
      ),
    },
    {
      label: 'Clunky',
      icon: (
        <svg width={132} height={108} viewBox="0 0 132 108" fill="none">
          <path d="M 6 26 L 54 26 L 54 44 Q 66 44 66 56 Q 66 68 54 68 L 54 86 L 6 86 Z"
            stroke={C.fg} strokeWidth={3} fill="none" strokeLinejoin="round" />
          <path d="M 66 50 Q 78 50 78 38 Q 78 26 90 26 L 126 26 L 126 86 L 90 86 Q 78 86 78 74 Q 78 62 66 62"
            stroke={C.fg} strokeWidth={3} fill="none" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      label: 'Does not scale',
      icon: (
        <svg width={132} height={108} viewBox="0 0 132 108" fill="none">
          <rect x={10}  y={12} width={20} height={84} fill={GREEN} opacity={0.55} stroke={C.fg} strokeWidth={2} />
          <rect x={40}  y={34} width={20} height={62} fill={AMBER} opacity={0.55} stroke={C.fg} strokeWidth={2} />
          <rect x={70}  y={56} width={20} height={40} fill={RED}   opacity={0.55} stroke={C.fg} strokeWidth={2} />
          <rect x={100} y={80} width={20} height={16} fill={RED}   opacity={0.75} stroke={C.fg} strokeWidth={2} />
          <path d="M 4 100 L 128 100" stroke={C.fg} strokeWidth={2.5} strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  return (
    <FrameTitled eyebrow="The Bottom Line" title="It's slow. It's clunky. It doesn't scale." contentTop={272}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 110, justifyContent: 'center' }}>
          {items.map((item, i) => {
            const delay = 0.25 + i * 0.18;
            const t = clamp((lt - delay) / 0.5, 0, 1);
            const eased = Easing.easeOutBack(t);
            const shake = lt > delay + 0.5 && lt < delay + 1.0
              ? Math.sin((lt - delay - 0.5) * 28) * 2.5 * (1 - clamp((lt - delay - 0.5) / 0.5, 0, 1))
              : 0;
            const xPop = clamp((lt - delay - 0.4) / 0.4, 0, 1);
            return (
              <div key={item.label} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20,
                opacity: t,
                transform: `translateY(${((1 - eased) * 30).toFixed(1)}px) translateX(${shake.toFixed(2)}px)`,
              }}>
                {item.icon}
                <div style={{ ...T.label, fontWeight: 700, color: C.fg }}>{item.label}</div>
                <div style={{
                  fontSize: 44, fontWeight: 900, color: RED, lineHeight: 1,
                  opacity: xPop,
                  transform: `scale(${(0.5 + 0.5 * Easing.easeOutBack(xPop)).toFixed(3)})`,
                }}>✗</div>
              </div>
            );
          })}
        </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — TwoTools  (59.1s: "Your agent gets two tools.")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_TwoTools() {
  const { localTime: lt } = useSprite();
  const tools = [
    {
      name: 'verify_email',
      label: 'Verify Email',
      sub: 'Single address',
      icon: (
        <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
          <circle cx={12} cy={12} r={7} stroke={PURPLE} strokeWidth={2} />
          <path d="M 17 17 L 23 23" stroke={PURPLE} strokeWidth={2.4} strokeLinecap="round" />
        </svg>
      ),
    },
    {
      name: 'bulk_verify_emails',
      label: 'Bulk Verify Emails',
      sub: 'Up to 10 at once',
      icon: (
        <svg width={28} height={28} viewBox="0 0 28 28" fill="none">
          <rect x={4}  y={4}  width={9} height={9} rx={1.5} stroke={PURPLE} strokeWidth={2} />
          <rect x={15} y={4}  width={9} height={9} rx={1.5} stroke={PURPLE} strokeWidth={2} />
          <rect x={4}  y={15} width={9} height={9} rx={1.5} stroke={PURPLE} strokeWidth={2} />
          <rect x={15} y={15} width={9} height={9} rx={1.5} stroke={PURPLE} strokeWidth={2} />
        </svg>
      ),
    },
  ];

  // Pulsing MCP360 source — subtle "alive" glow
  const sourcePulse = 0.5 + 0.5 * Math.sin(lt * 2.0);

  return (
    <FrameTitled eyebrow="Your Agent's Toolbox" title="Two tools. One MCP server." contentTop={252}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 72 }}>

        {/* MCP360 source — improved left card */}
        <div style={{
          ...CARD_SHELL, borderRadius: 18, padding: '36px 32px', textAlign: 'center', width: 260,
          border: `2px solid ${PURPLE}55`,
          boxShadow: `var(--shadow-md), var(--rim-light), 0 0 ${(28 + sourcePulse * 28).toFixed(0)}px ${PURPLE}${Math.round((0.10 + sourcePulse * 0.15) * 255).toString(16).padStart(2,'0')}`,
          ...fadeBlurUp(lt, 0.05, 0.5),
        }}>
          {/* Server status row */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginBottom: 18,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: GREEN,
                boxShadow: `0 0 ${(4 + sourcePulse * 6).toFixed(0)}px ${GREEN}`,
              }} />
              <span style={{
                fontSize: 10.5, fontWeight: 700, letterSpacing: '0.10em',
                textTransform: 'uppercase', color: C.muted,
              }}>
                Online
              </span>
            </div>
            <div style={{
              fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em',
              color: C.muted,
              fontFamily: '"Geist Mono", monospace',
            }}>
              MCP v1
            </div>
          </div>

          {/* MCP360 symbol tile */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
            <div style={{
              width: 92, height: 92, borderRadius: 22,
              background: C.card,
              border: '2px solid rgba(131,29,255,0.35)',
              boxShadow: `0 0 ${(36 + sourcePulse * 32).toFixed(0)}px rgba(131,29,255,${(0.18 + sourcePulse * 0.18).toFixed(2)})`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <img src={mcp360Symbol} alt="MCP360" style={{ width: 58, height: 58 }} />
            </div>
          </div>

          {/* Name + tagline */}
          <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', color: C.fg }}>MCP360</div>
          <div style={{ ...T.micro, color: C.muted, marginTop: 5 }}>Email Validator</div>

          {/* Tool count badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            marginTop: 14, padding: '5px 12px',
            background: PURPLE_DIM, border: `1px solid ${PURPLE}33`,
            borderRadius: 999,
            fontSize: 11.5, fontWeight: 700, color: PURPLE,
            letterSpacing: '0.05em',
          }}>
            <span style={{ width: 5, height: 5, borderRadius: '50%', background: PURPLE }} />
            2 TOOLS EXPOSED
          </div>
        </div>

        {/* Branch lines + tool cards (unchanged) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'relative' }}>
          {tools.map((tool, i) => {
            const { opacity, ty, sc } = bubbleEntry(lt, 0.28 + i * 0.16, { from: 18, dur: 0.45 });
            return (
              <div key={tool.name} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Dotted connector */}
                <svg width={64} height={24} viewBox="0 0 64 24" fill="none"
                  style={{ opacity, transform: `translateX(${(1-opacity)*-8}px)` }}>
                  <path d="M 0 12 L 54 12 M 46 7 L 58 12 L 46 17"
                    stroke={PURPLE} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
                    strokeDasharray="3 4" />
                </svg>
                <div style={{
                  ...CARD_SHELL, borderRadius: 12, padding: '18px 24px', width: 320,
                  border: `1px solid ${PURPLE}44`,
                  display: 'flex', alignItems: 'center', gap: 14,
                  opacity, transform: `translateY(${ty}px) scale(${sc})`,
                }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: 10,
                    background: PURPLE_DIM, border: `1px solid ${PURPLE}33`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>
                    {tool.icon}
                  </div>
                  <div>
                    <div style={{
                      fontFamily: '"Geist Mono", monospace', fontSize: 14.5,
                      fontWeight: 700, color: PURPLE, letterSpacing: '-0.01em',
                    }}>
                      {tool.name}
                    </div>
                    <div style={{ ...T.micro, color: C.muted, marginTop: 2 }}>{tool.sub}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — VerifySingle  (65.3s: "Verify email for single addresses…")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_VerifySingle() {
  const { localTime: lt } = useSprite();
  const typed = 'user@example.com';
  const chars = Math.floor(clamp((lt - 0.6) / 1.2, 0, 1) * typed.length);
  const visible = typed.slice(0, chars);
  const cursorOn = Math.floor(lt * 2) % 2 === 0;

  return (
    <FrameTitled eyebrow="One Address" title="verify_email" contentTop={252}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 56 }}>

        <div style={{ textAlign: 'center', ...fadeBlurUp(lt, 0.05, 0.5) }}>
          <div style={{
            width: 88, height: 88,
            borderRadius: Math.round(88 * 0.22),
            background: '#D4703C',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 6px 28px #D4703C40',
            margin: '0 auto',
          }}>
            <img src={claudeLogo} alt="Claude" style={{
              width: 88 * 0.55, height: 88 * 0.55,
              filter: 'brightness(0) invert(1)',
            }} />
          </div>
          <div style={{ ...T.micro, color: C.muted, marginTop: 10 }}>Claude</div>
        </div>

        <svg width={108} height={24} viewBox="0 0 108 24" fill="none" style={fadeBlurUp(lt, 0.18, 0.4)}>
          <path d="M 0 12 L 90 12 M 78 5 L 96 12 L 78 19"
            stroke={PURPLE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>

        <div style={{
          ...CARD_SHELL, borderRadius: 14, padding: '28px 32px', width: 480,
          border: `2px solid ${PURPLE}44`,
          ...fadeBlurUp(lt, 0.25, 0.5),
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18,
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 9,
              background: PURPLE_DIM, border: `1px solid ${PURPLE}33`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width={20} height={20} viewBox="0 0 20 20" fill="none">
                <circle cx={9} cy={9} r={5.5} stroke={PURPLE} strokeWidth={1.8} />
                <path d="M 13 13 L 17.5 17.5" stroke={PURPLE} strokeWidth={2.2} strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <div style={{
                fontFamily: '"Geist Mono", monospace', fontSize: 15, fontWeight: 700, color: PURPLE,
              }}>
                verify_email
              </div>
              <div style={{ ...T.micro, color: C.muted, marginTop: 1 }}>single address input</div>
            </div>
          </div>
          <div style={{
            ...T.micro, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase',
            color: C.muted, marginBottom: 8,
          }}>
            email
          </div>
          <div style={{
            background: 'hsl(var(--muted) / 0.4)',
            border: '1px solid hsl(var(--border))',
            borderRadius: 8, padding: '12px 14px',
            fontFamily: '"Geist Mono", monospace', fontSize: 16,
            color: C.fg, minHeight: 22,
          }}>
            {visible}
            <span style={{
              opacity: cursorOn && chars < typed.length ? 1 : 0,
              borderLeft: `2px solid ${PURPLE}`, marginLeft: 1,
            }}>&nbsp;</span>
          </div>
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — BackendChecks  ("Each result gives you: the address, the validation status,
// the quality score, execution time, and risk flags.")
// Each field reveals on the left with a paired sample value on the right.
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_BackendChecks() {
  const { localTime: lt } = useSprite();

  const fields = [
    {
      key: 'address',
      label: 'Address',
      sub: 'The email being checked',
      value: 'sarah.johnson@techcorp.io',
      valueStyle: { fontFamily: '"Geist Mono", monospace', color: C.fg },
      icon: (c) => (
        <svg width={22} height={22} viewBox="0 0 22 22" fill="none">
          <rect x={2.5} y={5} width={17} height={12} rx={2} stroke={c} strokeWidth={1.8} />
          <path d="M 2.5 7 L 11 13 L 19.5 7" stroke={c} strokeWidth={1.8} strokeLinejoin="round" />
        </svg>
      ),
      color: PURPLE,
    },
    {
      key: 'status',
      label: 'Validation Status',
      sub: 'valid · invalid · risky',
      value: 'valid',
      valueStyle: {
        fontFamily: '"Geist Mono", monospace',
        background: GREEN_DIM, color: GREEN, border: `1px solid ${GREEN}44`,
        padding: '2px 10px', borderRadius: 999, fontSize: 13, fontWeight: 700,
        display: 'inline-flex', alignItems: 'center', gap: 5,
      },
      valuePrefix: '✓ ',
      color: GREEN,
      icon: (c) => (
        <svg width={22} height={22} viewBox="0 0 22 22" fill="none">
          <circle cx={11} cy={11} r={8} stroke={c} strokeWidth={1.8} />
          <path d="M 7.5 11 L 10 13.5 L 15 8.5" stroke={c} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      key: 'quality_score',
      label: 'Quality Score',
      sub: '0–100 deliverability',
      value: '96',
      valueStyle: { fontFamily: '"Geist Mono", monospace', fontSize: 18, fontWeight: 800, color: C.fg, letterSpacing: '-0.02em' },
      color: AMBER,
      icon: (c) => (
        <svg width={22} height={22} viewBox="0 0 22 22" fill="none">
          <path d="M 11 2 L 13.5 8 L 20 8.5 L 15 12.5 L 16.5 19 L 11 15.5 L 5.5 19 L 7 12.5 L 2 8.5 L 8.5 8 Z"
            stroke={c} strokeWidth={1.8} fill="none" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      key: 'execution_ms',
      label: 'Execution Time',
      sub: 'Validation latency in ms',
      value: '842 ms',
      valueStyle: { fontFamily: '"Geist Mono", monospace', fontSize: 15, fontWeight: 700, color: C.fg },
      color: '#4285F4',
      icon: (c) => (
        <svg width={22} height={22} viewBox="0 0 22 22" fill="none">
          <circle cx={11} cy={11} r={8} stroke={c} strokeWidth={1.8} />
          <path d="M 11 6 L 11 11 L 14 13" stroke={c} strokeWidth={2} strokeLinecap="round" />
        </svg>
      ),
    },
    {
      key: 'risk_flags',
      label: 'Risk Flags',
      sub: 'Array of issue identifiers',
      value: '["typo", "no-mx"]',
      valueStyle: {
        fontFamily: '"Geist Mono", monospace',
        background: RED_DIM, color: RED, border: `1px solid ${RED}44`,
        padding: '2px 10px', borderRadius: 6, fontSize: 13, fontWeight: 700,
      },
      color: RED,
      icon: (c) => (
        <svg width={22} height={22} viewBox="0 0 22 22" fill="none">
          <path d="M 5 3 L 5 19 M 5 4 L 17 4 L 14 8 L 17 12 L 5 12"
            stroke={c} strokeWidth={1.8} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      ),
    },
  ];

  return (
    <FrameTitled eyebrow="Structured Output" title="Each result gives you" contentTop={232}>
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 10,
        maxWidth: 880, margin: '0 auto',
      }}>
        {/* Header row */}
        <div style={{
          display: 'grid', gridTemplateColumns: '300px 1fr',
          padding: '0 22px',
          ...T.micro, fontWeight: 700, letterSpacing: '0.12em',
          textTransform: 'uppercase', color: C.muted,
          ...fadeBlurUp(lt, 0.05, 0.4),
        }}>
          <div>Field</div>
          <div>Sample value</div>
        </div>

        {/* Field rows */}
        {fields.map((f, i) => {
          const delay = 0.18 + i * 0.18;
          const t = clamp((lt - delay) / 0.45, 0, 1);
          const e = Easing.easeOutCubic(t);
          const valueT = clamp((lt - delay - 0.18) / 0.35, 0, 1);

          return (
            <div key={f.key} style={{
              ...CARD_SHELL, borderRadius: 12,
              padding: '16px 22px',
              display: 'grid', gridTemplateColumns: '300px 1fr',
              alignItems: 'center', gap: 24,
              opacity: e,
              transform: `translateY(${((1 - e) * 14).toFixed(1)}px)`,
            }}>
              {/* Field info (label + sub) */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 10,
                  background: `${f.color}1A`, border: `1px solid ${f.color}44`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  {f.icon(f.color)}
                </div>
                <div>
                  <div style={{
                    fontFamily: '"Geist Mono", monospace',
                    fontSize: 14.5, fontWeight: 700, color: C.fg, letterSpacing: '-0.005em',
                  }}>
                    {f.key}
                  </div>
                  <div style={{ ...T.micro, color: C.muted, marginTop: 2 }}>{f.sub}</div>
                </div>
              </div>

              {/* Sample value */}
              <div style={{
                opacity: valueT,
                transform: `translateX(${((1 - valueT) * 14).toFixed(1)}px)`,
                fontSize: 15,
                ...f.valueStyle,
                width: 'fit-content',
              }}>
                {f.valuePrefix || ''}{f.value}
              </div>
            </div>
          );
        })}
      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — AgentClassifies  (95.6s: "Your agent parses, classifies every lead—valid, invalid, or risky—and filters accordingly.")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_AgentClassifies() {
  const { localTime: lt } = useSprite();
  const columns = [
    {
      label: 'Valid',
      color: GREEN,
      bg: GREEN_DIM,
      icon: '✓',
      emails: ['sarah.johnson@techcorp.io', 'mike.chen@startupxyz.com', 'j.doe@webinaruser.org'],
    },
    {
      label: 'Risky',
      color: AMBER,
      bg: AMBER_DIM,
      icon: '⚠',
      emails: ['test@tempmail.io', 'leads@spamsender.ru'],
    },
    {
      label: 'Invalid',
      color: RED,
      bg: RED_DIM,
      icon: '✗',
      emails: ['admin@tyopomain.cm', 'user@nodomain.xyz', 'info@fakeco.net'],
    },
  ];

  return (
    <FrameTitled eyebrow="Classification" title="Your agent filters every lead" contentTop={252}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 48, justifyContent: 'center' }}>

        <div style={{ textAlign: 'center', paddingTop: 60, ...fadeBlurUp(lt, 0.05, 0.5) }}>
          <div style={{
            width: 84, height: 84,
            borderRadius: Math.round(84 * 0.22),
            background: '#D4703C',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 6px 28px #D4703C40',
            margin: '0 auto',
          }}>
            <img src={claudeLogo} alt="Claude" style={{
              width: 84 * 0.55, height: 84 * 0.55,
              filter: 'brightness(0) invert(1)',
            }} />
          </div>
          <div style={{ ...T.micro, color: C.muted, marginTop: 10 }}>Claude</div>
          <svg width={48} height={20} viewBox="0 0 48 20" fill="none" style={{ marginTop: 16 }}>
            <path d="M 0 10 L 38 10 M 30 4 L 42 10 L 30 16"
              stroke={C.muted} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        <div style={{ display: 'flex', gap: 16 }}>
          {columns.map((col, i) => {
            const delay = 0.20 + i * 0.16;
            const t = clamp((lt - delay) / 0.45, 0, 1);
            const e = Easing.easeOutCubic(t);
            return (
              <div key={col.label} style={{
                ...CARD_SHELL, borderRadius: 14, width: 260, overflow: 'hidden',
                border: `1.5px solid ${col.color}44`,
                opacity: e, transform: `translateY(${((1-e)*20).toFixed(1)}px) scale(${(0.96 + 0.04*e).toFixed(3)})`,
              }}>
                <div style={{
                  padding: '14px 18px',
                  background: col.bg, borderBottom: `1px solid ${col.color}33`,
                  display: 'flex', alignItems: 'center', gap: 10,
                }}>
                  <span style={{
                    width: 26, height: 26, borderRadius: '50%',
                    background: col.color, color: '#fff', fontWeight: 900, fontSize: 14,
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>{col.icon}</span>
                  <span style={{ ...T.label, fontWeight: 800, color: col.color, fontSize: 18 }}>{col.label}</span>
                  <span style={{ marginLeft: 'auto', ...T.micro, color: col.color, fontWeight: 700 }}>
                    {col.emails.length}
                  </span>
                </div>
                <div style={{ padding: '10px 14px' }}>
                  {col.emails.map((email, j) => (
                    <div key={email} style={{
                      padding: '8px 0',
                      borderBottom: j < col.emails.length - 1 ? '1px solid hsl(var(--border) / 0.5)' : 'none',
                      fontFamily: '"Geist Mono", monospace', fontSize: 11.5, color: C.fg,
                      ...up(lt, 0.55 + i * 0.10 + j * 0.08, 0.32),
                    }}>
                      {email}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </FrameTitled>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// Scene — OldVsNew  (112.3s: "What used to require three different tools and custom glue code now runs inside your agent.")
// ═══════════════════════════════════════════════════════════════════════════════
export function Scene_OldVsNew() {
  const { localTime: lt } = useSprite();
  const oldStack = ['Regex Tool', 'Third-Party API', 'Custom Glue Code'];
  const dissolveT = clamp((lt - 1.4) / 0.8, 0, 1);

  return (
    <FrameTitled eyebrow="The Shift" title="From three tools to one agent" contentTop={252}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 48 }}>

        {/* OLD WAY */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: 320,
          opacity: 1 - dissolveT * 0.55,
          filter: `blur(${(dissolveT * 4).toFixed(1)}px)`,
          ...fadeBlurUp(lt, 0.05, 0.5),
        }}>
          <div style={{
            ...PILL_SQUIRCLE, background: RED_DIM, color: RED,
            border: `1px solid ${RED}33`, padding: '5px 16px',
            fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase',
          }}>
            Old Way
          </div>
          {oldStack.map((item, i) => (
            <div key={item} style={{
              ...CARD_SHELL, borderRadius: 10, padding: '12px 20px', width: '100%',
              display: 'flex', alignItems: 'center', gap: 10,
              ...up(lt, 0.18 + i * 0.12, 0.38),
            }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: RED, flexShrink: 0 }} />
              <span style={{ ...T.body, fontSize: 16, fontWeight: 600, color: C.fg }}>{item}</span>
            </div>
          ))}
          <div style={{
            ...T.micro, fontWeight: 700, color: RED, letterSpacing: '0.08em',
            marginTop: 8, ...up(lt, 0.55, 0.4),
          }}>
            Complex · Slow · Fragile
          </div>
        </div>

        {/* Arrow */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, ...fadeBlurUp(lt, 0.40, 0.5) }}>
          <svg width={88} height={24} viewBox="0 0 88 24" fill="none">
            <path d="M 0 12 L 72 12 M 60 5 L 78 12 L 60 19"
              stroke={PURPLE} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={{
            ...PILL_SQUIRCLE, background: PURPLE_DIM, color: PURPLE,
            border: `1px solid ${PURPLE}33`, padding: '3px 12px',
            fontSize: 11, fontWeight: 700, letterSpacing: '0.06em',
          }}>
            becomes
          </span>
        </div>

        {/* NEW WAY */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, width: 360,
          opacity: clamp(lt - 1.3, 0, 1),
          transform: `translateY(${((1 - clamp(lt - 1.3, 0, 1)) * 16).toFixed(1)}px)`,
        }}>
          <div style={{
            ...PILL_SQUIRCLE, background: GREEN_DIM, color: GREEN,
            border: `1px solid ${GREEN}33`, padding: '5px 16px',
            fontSize: 12, fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase',
          }}>
            New Way
          </div>
          <div style={{
            ...CARD_SHELL, borderRadius: 14, padding: '20px 24px', width: '100%',
            border: `2px solid ${PURPLE}44`,
            display: 'flex', alignItems: 'center', gap: 16,
            boxShadow: `var(--shadow-md), 0 0 24px ${PURPLE}22`,
          }}>
            <div style={{
              width: 56, height: 56,
              borderRadius: Math.round(56 * 0.22),
              background: '#D4703C',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 18px #D4703C40',
              flexShrink: 0,
            }}>
              <img src={claudeLogo} alt="Claude" style={{
                width: 56 * 0.55, height: 56 * 0.55,
                filter: 'brightness(0) invert(1)',
              }} />
            </div>
            <svg width={32} height={18} viewBox="0 0 32 18" fill="none">
              <path d="M 0 9 L 24 9 M 18 3 L 28 9 L 18 15"
                stroke={PURPLE} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: C.card,
              border: '2px solid rgba(131,29,255,0.35)',
              boxShadow: '0 0 24px rgba(131,29,255,0.18)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <img src={mcp360Symbol} alt="MCP360" style={{ width: 36, height: 36 }} />
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span style={{ ...T.body, fontSize: 14, fontWeight: 700, color: C.fg }}>AI Agent</span>
            <span style={{ ...T.micro, color: C.muted }}>+</span>
            <span style={{ ...T.body, fontSize: 14, fontWeight: 700, color: PURPLE }}>MCP360</span>
          </div>
          <div style={{
            ...T.micro, fontWeight: 700, color: GREEN, letterSpacing: '0.08em',
            marginTop: 4,
          }}>
            Simple · Fast · Reliable
          </div>
        </div>

      </div>
    </FrameTitled>
  );
}
