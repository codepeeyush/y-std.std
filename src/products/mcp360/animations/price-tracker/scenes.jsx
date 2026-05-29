// Price Tracker — scenes
//
// Color discipline:
//   Cards:  hsl(var(--card)) bg + 1px hsl(var(--border))
//   Text:   hsl(var(--foreground)) / hsl(var(--muted-foreground))
//   Brand:  MCP purple for ONE accent per scene
//   E-commerce platforms: keep their own brand colors (data identity)

import React from 'react';
import { useSprite, Easing, clamp, animate } from '@lib/stage';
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

// E-commerce platform tokens — brand colors kept, white text on badge
const EC = [
  { key: 'amazon',  name: 'Amazon',  color: '#FF9900', short: 'AMZ'  },
  { key: 'walmart', name: 'Walmart', color: '#0071CE', short: 'WMT'  },
  { key: 'ebay',    name: 'eBay',    color: '#E53238', short: 'eBay' },
];

const HEADER_Y    = 80;
const CONTENT_TOP = 188;

// ── Helpers ───────────────────────────────────────────────────────────────────

function fadeBlurUp(lt, delay = 0, dur = 0.55) {
  const t = clamp((lt - delay) / dur, 0, 1);
  const e = Easing.easeOutCubic(t);
  const blurPx = Math.max(0, (1 - e) * 10);
  // Always emit blur() — never 'none' — to keep GPU layer stable.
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
  const { localTime: lt } = useSprite();
  const sceneOp = Math.min(1, Math.max(0, lt / 0.3));
  return (
    <div
      className="theme canvas-atmosphere"
      style={{
        '--mcp-purple': '#831DFF',
        '--mcp-grad-a': '#9B99FE',
        '--mcp-grad-b': '#2BC8B7',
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
        <div style={{ ...T.title1, fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.10, 0.5) }}>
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

// Colored badge representing an e-commerce platform (no external logo needed)
function ECBadge({ platform, size = 96 }) {
  return (
    <div style={{
      width: size, height: size,
      borderRadius: size * 0.22,
      background: platform.color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: `0 6px 28px ${platform.color}44`,
      flexShrink: 0,
    }}>
      <span style={{ color: '#fff', fontWeight: 800, fontSize: size * 0.27, letterSpacing: '-0.02em' }}>
        {platform.short}
      </span>
    </div>
  );
}

function ECPill({ platform, size = 24 }) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '3px 8px 3px 5px', borderRadius: 9999,
      background: platform.color + '18', border: `1px solid ${platform.color}44`,
    }}>
      <span style={{
        width: size, height: size, borderRadius: size * 0.28,
        background: platform.color,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <span style={{ color: '#fff', fontWeight: 800, fontSize: size * 0.34 }}>{platform.short[0]}</span>
      </span>
      <span style={{ ...T.micro, fontWeight: 600, color: C.fg }}>{platform.name}</span>
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ExitWipe — top-to-bottom soft-edge wipe for scene transitions.
// Filter id uses "prc-" prefix (unique from prompt-tracker's "pt-").
// ════════════════════════════════════════════════════════════════════════════
export function ExitWipe({ children }) {
  const { localTime: t, duration } = useSprite();
  const EXIT_DUR  = 0.85;
  const exitT     = clamp((t - (duration - EXIT_DUR)) / EXIT_DUR, 0, 1);
  const inExit    = t >= (duration - EXIT_DUR); // inclusive — prevents 1-frame white flash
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
            <filter id="prc-exit-vblur" x="-50%" y="-100%" width="200%" height="300%">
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
        WebkitMaskSize:   '100% 100%', maskSize:   '100% 100%',
        WebkitMaskRepeat: 'no-repeat',  maskRepeat: 'no-repeat',
        filter:     vBlur > 0.1 ? 'url(#prc-exit-vblur)' : undefined,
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
  const { localTime: lt } = useSprite();
  const words = [
    { text: 'Competitor', delay: 0.20 },
    { text: 'Pricing',    delay: 0.44, gradient: true },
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

  return (
    <SceneRoot>
      <div style={{ textAlign: 'center', opacity: envOut }}>
        <div style={{ ...fadeBlurUp(lt, 0, 0.45), marginBottom: 36, display: 'flex', justifyContent: 'center' }}>
          <img src={mcp360Logo} alt="MCP360" style={{ height: 68, width: 'auto', display: 'block' }} />
        </div>
        <div style={{
          fontFamily: '"Geist", Inter, system-ui, sans-serif',
          fontSize: 132, fontWeight: 600, letterSpacing: '-0.045em', lineHeight: 1.0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.04em',
        }}>
          {words.map(({ text, delay, gradient }) => (
            <span key={text} style={wordStyle(delay, gradient)}>{text}</span>
          ))}
        </div>
        <div style={{ ...fadeBlurUp(lt, 0.80, 0.5), ...T.body, color: C.muted, marginTop: 32 }}>
          Know · Compare · Decide
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_SalesDrop — 4 → 9 s (5 s)
// VO: "You're an online seller, and your sales are starting to drop."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_SalesDrop() {
  const { localTime: lt } = useSprite();

  // Revenue counts down as the scene progresses
  const revenue = Math.round(32840 - Easing.easeInOutCubic(clamp(lt / 3.8, 0, 1)) * 8280);
  const pct = -Math.round(Easing.easeInOutCubic(clamp(lt / 3.8, 0, 1)) * 18);

  // "Why are sales low?" alert bubble bounces in at lt 2.4
  const alertIn = Easing.easeOutBack(clamp((lt - 2.4) / 0.5, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Situation" title="Your sales are starting to drop" />
      <ContentZone>
        <div style={{ ...fadeBlurUp(lt, 0.2, 0.5), position: 'relative' }}>
          {/* Dashboard card */}
          <div style={{
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
            padding: '44px 64px 40px', width: 760,
            boxShadow: '0 8px 48px rgba(0,0,0,0.07)',
          }}>
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
              <span style={{ ...T.label, color: C.muted, fontWeight: 500 }}>Monthly Revenue</span>
              <span style={{
                ...T.micro, padding: '5px 12px', borderRadius: 9999,
                background: '#FEE2E2', color: C.red, fontWeight: 700,
              }}>
                {pct}% vs last month
              </span>
            </div>

            {/* KPI */}
            <div style={{
              ...T.display, fontWeight: 700, color: C.fg, marginBottom: 36,
              fontVariantNumeric: 'tabular-nums',
            }}>
              ${revenue.toLocaleString()}
            </div>

            {/* Sparkline SVG — declining trend, pre-drawn (card fades in as a whole) */}
            <svg width={632} height={88} viewBox="0 0 632 88" style={{ display: 'block', overflow: 'visible' }}>
              <defs>
                <linearGradient id="prc-spark-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={C.red} stopOpacity="0.18" />
                  <stop offset="100%" stopColor={C.red} stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M 0,12 C 80,10 140,22 210,30 C 270,36 320,20 390,44 C 440,56 500,52 580,72 L 632,80"
                stroke={C.red} strokeWidth={2.5} fill="none" strokeLinecap="round"
              />
              <path
                d="M 0,12 C 80,10 140,22 210,30 C 270,36 320,20 390,44 C 440,56 500,52 580,72 L 632,80 L 632,88 L 0,88 Z"
                fill="url(#prc-spark-fill)"
              />
              {/* End dot */}
              <circle cx={612} cy={76} r={5} fill={C.red} />
            </svg>
          </div>

          {/* Alert bubble — pops in at lt 2.4 */}
          <div style={{
            position: 'absolute', top: -32, right: 48,
            display: 'flex', alignItems: 'center', gap: 8,
            background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 12,
            padding: '10px 18px',
            opacity: alertIn,
            transform: `scale(${(0.65 + alertIn * 0.35).toFixed(3)}) translateY(${((1 - alertIn) * -8).toFixed(1)}px)`,
            boxShadow: '0 6px 24px rgba(245,158,11,0.20)',
            pointerEvents: 'none',
          }}>
            <span style={{ fontSize: 17 }}>⚠️</span>
            <span style={{ ...T.label, fontWeight: 600, color: '#92400E' }}>Why are sales low?</span>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_PricingIssue — 9 → 15 s (6 s)
// VO: "your prices may be higher than other sellers"
// ════════════════════════════════════════════════════════════════════════════

const PRICE_ROWS = [
  { product: 'Wireless Earbuds', yours: '$34.99', amz: '$28.99', wmt: '$30.50', ebay: '$29.00', higher: true  },
  { product: 'USB-C Hub',        yours: '$19.99', amz: '$22.99', wmt: '$21.50', ebay: '$24.00', higher: false },
  { product: 'Phone Stand',      yours: '$12.99', amz: '$14.99', wmt: '$13.50', ebay: '$11.99', higher: false },
];

export function Scene_PricingIssue() {
  const { localTime: lt } = useSprite();

  // "Your price higher?" callout sweeps in at lt 2.8
  const calloutIn = Easing.easeOutBack(clamp((lt - 2.8) / 0.5, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Question" title="Maybe your prices are too high" />
      <ContentZone>
        <div style={{ position: 'relative' }}>
          {/* Price comparison table card */}
          <div style={{
            ...fadeBlurUp(lt, 0.15, 0.5),
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
            overflow: 'hidden', width: 960,
            boxShadow: '0 8px 48px rgba(0,0,0,0.07)',
          }}>
            {/* Table header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
              padding: '16px 32px', borderBottom: `1px solid ${C.border}`,
              background: 'hsl(var(--muted) / 0.4)',
            }}>
              {['Product', 'Your Price', 'Amazon', 'Walmart', 'eBay'].map((h, i) => (
                <span key={h} style={{
                  ...T.micro, fontWeight: 700, letterSpacing: '0.10em',
                  textTransform: 'uppercase', color: C.muted,
                  textAlign: i > 0 ? 'center' : 'left',
                }}>{h}</span>
              ))}
            </div>

            {/* Rows — staggered reveal */}
            {PRICE_ROWS.map((row, i) => {
              const rowIn = Easing.easeOutCubic(clamp((lt - 0.5 - i * 0.35) / 0.45, 0, 1));
              return (
                <div key={row.product} style={{
                  display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr',
                  padding: '20px 32px',
                  borderBottom: i < 2 ? `1px solid ${C.border}` : 'none',
                  opacity: rowIn,
                  transform: `translateY(${((1 - rowIn) * 12).toFixed(1)}px)`,
                  filter: `blur(${(Math.max(0, (1 - rowIn) * 4)).toFixed(2)}px)`,
                  // Highlight rows where seller is overpriced
                  background: row.higher ? 'rgba(239,68,68,0.04)' : 'transparent',
                }}>
                  <span style={{ ...T.body, fontWeight: 500, color: C.fg }}>{row.product}</span>
                  <span style={{
                    ...T.body, fontWeight: 700, textAlign: 'center',
                    color: row.higher ? C.red : C.fg,
                  }}>{row.yours}</span>
                  <span style={{ ...T.body, color: C.muted, textAlign: 'center' }}>{row.amz}</span>
                  <span style={{ ...T.body, color: C.muted, textAlign: 'center' }}>{row.wmt}</span>
                  <span style={{ ...T.body, color: C.muted, textAlign: 'center' }}>{row.ebay}</span>
                </div>
              );
            })}
          </div>

          {/* "Your price, higher?" callout badge */}
          <div style={{
            position: 'absolute', top: 56, right: -48,
            opacity: calloutIn,
            transform: `scale(${(0.7 + calloutIn * 0.3).toFixed(3)})`,
            transformOrigin: 'left center',
          }}>
            <div style={{
              background: C.red, color: '#fff', borderRadius: 12,
              padding: '10px 18px', boxShadow: `0 6px 24px ${C.red}44`,
              ...T.label, fontWeight: 700, whiteSpace: 'nowrap',
            }}>
              Your price, higher?
            </div>
            {/* Arrow pointing left */}
            <div style={{
              position: 'absolute', left: -8, top: '50%',
              transform: 'translateY(-50%)',
              width: 0, height: 0,
              borderTop: '7px solid transparent',
              borderBottom: '7px solid transparent',
              borderRight: `8px solid ${C.red}`,
            }} />
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ManualCheck — 15 → 22 s (7 s)
// VO: "You look on Amazon, then Walmart, then eBay, product after product."
// ════════════════════════════════════════════════════════════════════════════

const CARD_W = 280;
const CARD_GAP = 32;
const CARD_CX = [CARD_W / 2, CARD_W + CARD_GAP + CARD_W / 2, (CARD_W + CARD_GAP) * 2 + CARD_W / 2];
// Absolute cursor x within the 3-card container (900px wide)
// Container left-aligns 3 cards + 2 gaps = 280*3 + 32*2 = 904px

function ManualCard({ platform, lt, visitStart, highlight }) {
  const cardIn = Easing.easeOutCubic(clamp((lt - 0.2) / 0.5, 0, 1));
  return (
    <div style={{
      width: CARD_W, flexShrink: 0,
      background: C.card, border: `1px solid ${highlight ? platform.color : C.border}`,
      borderRadius: 16, overflow: 'hidden',
      opacity: cardIn,
      transform: `translateY(${((1 - cardIn) * 16).toFixed(1)}px)`,
      filter: `blur(${(Math.max(0, (1 - cardIn) * 4)).toFixed(2)}px)`,
      boxShadow: highlight ? `0 0 0 2px ${platform.color}44, 0 8px 32px ${platform.color}22` : '0 4px 20px rgba(0,0,0,0.06)',
      transition: 'border-color 0.2s, box-shadow 0.2s',
    }}>
      {/* Platform header bar */}
      <div style={{
        background: platform.color, padding: '12px 16px',
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <span style={{ ...T.label, fontWeight: 800, color: '#fff', letterSpacing: '-0.01em' }}>
          {platform.name}
        </span>
      </div>
      {/* Mock product listing */}
      <div style={{ padding: '16px 16px' }}>
        {[0, 1, 2].map(r => (
          <div key={r} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '8px 0', borderBottom: r < 2 ? `1px solid ${C.border}` : 'none',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 28, height: 28, borderRadius: 6, background: 'hsl(var(--muted))' }} />
              <div>
                <div style={{ width: 90 + r * 14, height: 8, borderRadius: 4, background: 'hsl(var(--muted))', marginBottom: 5 }} />
                <div style={{ width: 50, height: 7, borderRadius: 4, background: 'hsl(var(--muted) / 0.5)' }} />
              </div>
            </div>
            <span style={{ ...T.label, fontWeight: 700, color: C.fg }}>
              ${(24.99 + r * 5 - r * 1.5).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Scene_ManualCheck() {
  const { localTime: lt } = useSprite();

  // Cursor travels: Amazon (0.8–2.2s), to Walmart (2.2–3.2s), Walmart (3.2–4.6s), to eBay (4.6–5.6s), eBay (5.6–7s)
  let cursorPct = 0; // 0 = Amazon, 0.5 = Walmart, 1 = eBay
  if      (lt < 2.2)  cursorPct = 0;
  else if (lt < 3.2)  cursorPct = Easing.easeInOutCubic((lt - 2.2) / 1.0) * 0.5;
  else if (lt < 4.6)  cursorPct = 0.5;
  else if (lt < 5.6)  cursorPct = 0.5 + Easing.easeInOutCubic((lt - 4.6) / 1.0) * 0.5;
  else                cursorPct = 1;

  const totalW = CARD_W * 3 + CARD_GAP * 2;
  const cursorX = CARD_CX[0] + cursorPct * (CARD_CX[2] - CARD_CX[0]);
  const cursorIn = Easing.easeOutCubic(clamp((lt - 0.8) / 0.4, 0, 1));

  // Click pulse when cursor arrives at each card
  const onAmazon  = lt >= 0.8 && lt < 2.2;
  const onWalmart = lt >= 3.2 && lt < 4.6;
  const onEbay    = lt >= 5.6;

  // 8h badge at lt 5.5
  const badgeIn = Easing.easeOutBack(clamp((lt - 5.5) / 0.5, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Old Way" title="So you start checking manually" />
      <ContentZone top={160}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40 }}>
          {/* Three platform cards + animated cursor */}
          <div style={{ position: 'relative', width: totalW }}>
            <div style={{ display: 'flex', gap: CARD_GAP }}>
              {EC.map((p, i) => (
                <ManualCard
                  key={p.key} platform={p} lt={lt}
                  visitStart={0.8 + i * 1.4}
                  highlight={i === 0 ? onAmazon : i === 1 ? onWalmart : onEbay}
                />
              ))}
            </div>

            {/* Animated cursor dot */}
            <div style={{
              position: 'absolute',
              left: cursorX - 9,
              top: 90,
              width: 18, height: 18, borderRadius: '50%',
              background: 'rgba(0,0,0,0.75)',
              border: '2px solid #fff',
              boxShadow: '0 2px 10px rgba(0,0,0,0.35)',
              opacity: cursorIn,
              transform: `scale(${cursorIn.toFixed(3)})`,
              pointerEvents: 'none',
              zIndex: 10,
            }} />
          </div>

          {/* Labels row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
            <div style={{
              ...fadeBlurUp(lt, 1.5, 0.4),
              ...T.body, color: C.muted, fontWeight: 500,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <span>Click.</span>
              <span style={{ color: C.border }}>·</span>
              <span>Copy.</span>
              <span style={{ color: C.border }}>·</span>
              <span>Repeat.</span>
            </div>

            {/* 8h badge */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#FFF7ED', border: '1px solid #FED7AA', borderRadius: 12,
              padding: '10px 20px',
              opacity: badgeIn,
              transform: `scale(${(0.7 + badgeIn * 0.3).toFixed(3)})`,
              transformOrigin: 'left center',
            }}>
              <span style={{ fontSize: 20 }}>⏱</span>
              <span style={{ ...T.title2, fontWeight: 800, color: '#92400E' }}>8h</span>
              <span style={{ ...T.label, color: '#92400E' }}>per check</span>
            </div>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_OutdatedData — 22 → 28 s (6 s)
// VO: "By the time you've done that for your top 20 products, you've spent hours.
//      And some prices may already be outdated."
// ════════════════════════════════════════════════════════════════════════════

const STALE_ROWS = [
  { name: 'Wireless Earbuds',  yours: 34.99, base: 28.99 },
  { name: 'USB-C Hub',         yours: 19.99, base: 22.99 },
  { name: 'Phone Stand',       yours: 12.99, base: 10.99 },
  { name: 'Screen Protector',  yours:  9.99, base: 12.99 },
  { name: 'Charging Cable',    yours: 14.99, base: 13.50 },
];

// Prices flicker between base ± small noise to show they're changing
function flicker(base, seed, tick) {
  const offsets = [0, 0.50, -0.30, 0.80, -0.50, 0.20];
  return (base + offsets[(tick + seed) % offsets.length]).toFixed(2);
}

export function Scene_OutdatedData() {
  const { localTime: lt } = useSprite();
  const tick = Math.floor(lt * 2.5); // ~2.5 flips per second

  // OUTDATED stamp slams in at lt 3.2
  const stampIn = Easing.easeOutBack(clamp((lt - 3.2) / 0.4, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Problem" title="Hours of work — already outdated" />
      <ContentZone>
        <div style={{ position: 'relative' }}>
          {/* Spreadsheet card */}
          <div style={{
            ...fadeBlurUp(lt, 0.2, 0.5),
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
            overflow: 'hidden', width: 900,
            boxShadow: '0 8px 48px rgba(0,0,0,0.07)',
          }}>
            {/* Header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr',
              padding: '14px 28px', borderBottom: `1px solid ${C.border}`,
              background: 'hsl(var(--muted) / 0.4)',
            }}>
              {['Product', 'Your Price', 'Competitor', 'Last Checked'].map((h, i) => (
                <span key={h} style={{
                  ...T.micro, fontWeight: 700, letterSpacing: '0.10em',
                  textTransform: 'uppercase', color: C.muted,
                  textAlign: i > 0 ? 'center' : 'left',
                }}>{h}</span>
              ))}
            </div>

            {STALE_ROWS.map((row, i) => {
              const rowIn = Easing.easeOutCubic(clamp((lt - 0.3 - i * 0.22) / 0.4, 0, 1));
              const competitorPrice = flicker(row.base, i, tick);
              const hoursAgo = 2 + i * 1.5;
              return (
                <div key={row.name} style={{
                  display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr',
                  padding: '18px 28px',
                  borderBottom: i < 4 ? `1px solid ${C.border}` : 'none',
                  opacity: rowIn,
                  transform: `translateY(${((1 - rowIn) * 10).toFixed(1)}px)`,
                  filter: `blur(${(Math.max(0, (1 - rowIn) * 4)).toFixed(2)}px)`,
                }}>
                  <span style={{ ...T.body, fontWeight: 500, color: C.fg }}>{row.name}</span>
                  <span style={{ ...T.body, textAlign: 'center', color: C.fg }}>${row.yours.toFixed(2)}</span>
                  <span style={{
                    ...T.body, textAlign: 'center', fontWeight: 600,
                    color: lt > 3.2 ? C.amber : C.fg,
                    fontVariantNumeric: 'tabular-nums',
                  }}>${competitorPrice}</span>
                  <span style={{ ...T.micro, textAlign: 'center', color: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                    <span>⏱</span>{hoursAgo.toFixed(1)}h ago
                  </span>
                </div>
              );
            })}
          </div>

          {/* OUTDATED stamp — rotated, red */}
          <div style={{
            position: 'absolute', top: '30%', left: '50%',
            transform: `translate(-50%, -50%) rotate(-8deg) scale(${(0.6 + stampIn * 0.4).toFixed(3)})`,
            opacity: stampIn,
            pointerEvents: 'none',
          }}>
            <div style={{
              border: `4px solid ${C.red}`, borderRadius: 8,
              padding: '10px 28px',
              color: C.red, fontWeight: 900,
              fontSize: 52, letterSpacing: '0.12em',
              textTransform: 'uppercase', lineHeight: 1,
              opacity: 0.85,
            }}>
              OUTDATED
            </div>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_AskAI — 28 → 35 s (7 s)
// VO: "That's where MCP360 changes the process. Instead of checking manually,
//      you ask your AI agent: 'Show me competitor pricing...'"
// ════════════════════════════════════════════════════════════════════════════
const PROMPT_TEXT = 'Show me competitor pricing on my top 20 products right now.';

export function Scene_AskAI() {
  const { localTime: lt } = useSprite();

  // Morph from mini pill → full chat card
  const MORPH_START = 1.2;
  const MORPH_DUR   = 1.6;
  const morphP = Easing.easeInOutCubic(clamp((lt - MORPH_START) / MORPH_DUR, 0, 1));

  const MINI_W = 360, MINI_H = 72;
  const FULL_W = 860, FULL_H = 340;
  const W = MINI_W + (FULL_W - MINI_W) * morphP;
  const H = MINI_H + (FULL_H - MINI_H) * morphP;
  const BR = 14 + (20 - 14) * morphP;

  // Header text fades out as card expands
  const headerOp = 1 - morphP;

  // Typing animation — starts once morph is mostly done (lt 3.2)
  const TYPE_START = 3.2;
  const TYPE_DUR   = 2.6;
  const charCount = Math.floor(clamp((lt - TYPE_START) / TYPE_DUR, 0, 1) * PROMPT_TEXT.length);
  const displayText = PROMPT_TEXT.slice(0, charCount);
  const showCursor  = lt > TYPE_START && charCount < PROMPT_TEXT.length;

  // MCP360 logo badge in mini state
  const logoOp = 1 - Easing.easeInOutCubic(clamp((lt - MORPH_START) / 0.6, 0, 1));

  // Send button appears when typing is done
  const sendIn = Easing.easeOutBack(clamp((lt - (TYPE_START + TYPE_DUR + 0.2)) / 0.4, 0, 1));

  return (
    <SceneRoot>
      <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>
        {/* Eyebrow + title — fades as card expands */}
        <div style={{
          textAlign: 'center', marginBottom: 48,
          opacity: headerOp,
          transform: `translateY(${((1 - headerOp) * -10).toFixed(1)}px)`,
          filter: `blur(${((1 - headerOp) * 4).toFixed(2)}px)`,
        }}>
          <div style={{ ...fadeBlurUp(lt, 0, 0.4), marginBottom: 14 }}>
            <Eyebrow>The Better Way</Eyebrow>
          </div>
          <div style={{ ...T.title1, fontWeight: 600, color: C.fg, ...fadeBlurUp(lt, 0.10, 0.5) }}>
            Just ask your AI agent
          </div>
        </div>

        {/* Morphing chat card */}
        <div style={{
          width: W, height: H,
          background: C.card, border: `1px solid ${C.border}`, borderRadius: BR,
          boxShadow: '0 12px 60px rgba(0,0,0,0.10)',
          overflow: 'hidden',
          display: 'flex', flexDirection: 'column',
          position: 'relative',
        }}>
          {/* Mini state: centered logo + placeholder text */}
          {morphP < 0.6 && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 12, padding: '0 24px',
              opacity: 1 - morphP * 1.6,
            }}>
              <img src={mcp360Symbol} alt="MCP360" style={{ width: 36, height: 36 }} />
              <span style={{ ...T.body, color: C.muted }}>Ask MCP360 anything…</span>
            </div>
          )}

          {/* Expanded state: full chat UI */}
          {morphP > 0.3 && (
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              opacity: Easing.easeOutCubic(clamp((morphP - 0.3) / 0.7, 0, 1)),
            }}>
              {/* Chat header */}
              <div style={{
                padding: '16px 24px', borderBottom: `1px solid ${C.border}`,
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <img src={mcp360Symbol} alt="MCP360" style={{ width: 28, height: 28 }} />
                <span style={{ ...T.label, fontWeight: 600, color: C.fg }}>MCP360 Agent</span>
                <span style={{
                  marginLeft: 'auto', ...T.micro, padding: '3px 10px',
                  borderRadius: 9999, background: '#DCFCE7', color: '#15803D', fontWeight: 600,
                }}>● Online</span>
              </div>

              {/* Chat body — the typed prompt appears here */}
              <div style={{ flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
                {lt > TYPE_START - 0.2 && (
                  <div style={{
                    alignSelf: 'flex-end', maxWidth: '80%',
                    background: C.purple, borderRadius: '16px 16px 4px 16px',
                    padding: '14px 18px',
                    ...T.body, color: '#fff', fontWeight: 500, lineHeight: 1.5,
                  }}>
                    {displayText}
                    {showCursor && (
                      <span style={{
                        display: 'inline-block', width: 2, height: '1em',
                        background: 'rgba(255,255,255,0.8)', marginLeft: 2,
                        verticalAlign: 'text-bottom',
                        animation: 'none',
                        opacity: Math.sin(lt * 6) > 0 ? 1 : 0,
                      }} />
                    )}
                  </div>
                )}
              </div>

              {/* Input bar */}
              <div style={{
                padding: '12px 16px', borderTop: `1px solid ${C.border}`,
                display: 'flex', alignItems: 'center', gap: 10,
              }}>
                <div style={{
                  flex: 1, height: 40, borderRadius: 9999,
                  background: 'hsl(var(--muted) / 0.5)',
                  border: `1px solid ${C.border}`,
                }} />
                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  background: sendIn > 0.01 ? C.purple : 'hsl(var(--muted))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: 0.4 + sendIn * 0.6,
                  transform: `scale(${(0.85 + sendIn * 0.15).toFixed(3)})`,
                }}>
                  <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>
                  </svg>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ParallelSearch — 35 → 43 s (8 s)
// VO: "the agent uses MCP360 to search Amazon, Walmart, and eBay simultaneously"
// ════════════════════════════════════════════════════════════════════════════

const SVG_W = 1100, SVG_H = 460;
const HUB   = [SVG_W / 2, SVG_H / 2];          // [550, 230]
const NODES = [
  { ...EC[0], pos: [90,  100], cp1: [300, 230], cp2: [200, 100] },  // Amazon — top-left
  { ...EC[1], pos: [90,  360], cp1: [300, 230], cp2: [200, 360] },  // Walmart — bot-left
  { ...EC[2], pos: [1010, 230], cp1: [750, 230], cp2: [900, 230] },  // eBay — right
];

function PlatformNode({ node, lt, sendTime, receiveTime }) {
  const nodeIn = Easing.easeOutBack(clamp((lt - 0.4) / 0.6, 0, 1));

  // Outgoing packet: hub → platform
  const sendP  = clamp((lt - sendTime) / 1.0, 0, 1);
  const sendPt  = bezierPoint(HUB, node.cp1, node.cp2, node.pos, Easing.easeInOutCubic(sendP));

  // Incoming packet: platform → hub
  const recvP  = clamp((lt - receiveTime) / 1.0, 0, 1);
  const recvPt  = bezierPoint(node.pos, node.cp2, node.cp1, HUB, Easing.easeInOutCubic(recvP));

  const showSend = sendP > 0 && sendP < 1;
  const showRecv = recvP > 0 && recvP < 1;

  // Platform badge glows when results received
  const glow = Easing.easeOutCubic(clamp((lt - (receiveTime + 1.1)) / 0.5, 0, 1));

  return (
    <g>
      {/* Bezier path — faint track */}
      <path
        d={`M ${HUB[0]},${HUB[1]} C ${node.cp1[0]},${node.cp1[1]} ${node.cp2[0]},${node.cp2[1]} ${node.pos[0]},${node.pos[1]}`}
        stroke={node.color} strokeWidth={1.5} strokeDasharray="6 6"
        fill="none" opacity={0.25}
      />

      {/* Outgoing packet (query → platform) */}
      {showSend && (
        <circle cx={sendPt[0]} cy={sendPt[1]} r={6} fill={node.color} opacity={0.9} />
      )}
      {/* Incoming packet (results → hub) */}
      {showRecv && (
        <circle cx={recvPt[0]} cy={recvPt[1]} r={7} fill={node.color} />
      )}

      {/* Platform badge */}
      <g transform={`translate(${node.pos[0]}, ${node.pos[1]})`}
        style={{ opacity: nodeIn, transform: `translate(${node.pos[0]}px, ${node.pos[1]}px) scale(${nodeIn.toFixed(3)})`, transformOrigin: `${node.pos[0]}px ${node.pos[1]}px` }}>
        <rect x={-48} y={-26} width={96} height={52} rx={14}
          fill={node.color}
          filter={glow > 0.1 ? `drop-shadow(0 0 ${(glow * 16).toFixed(1)}px ${node.color})` : undefined}
        />
        <text x={0} y={7} textAnchor="middle" fill="#fff" fontWeight={800} fontSize={16} fontFamily="Geist, Inter, sans-serif">
          {node.short}
        </text>
      </g>

      {/* "Checking…" / "Done ✓" label */}
      {lt > receiveTime + 1.1 && (
        <text
          x={node.pos[0]} y={node.pos[1] + (node.pos[1] < 200 ? -38 : 48)}
          textAnchor="middle" fill="#22C55E" fontSize={13} fontWeight={700} fontFamily="Geist, Inter, sans-serif"
          opacity={Easing.easeOutCubic(clamp((lt - (receiveTime + 1.1)) / 0.4, 0, 1))}
        >
          ✓ Done
        </text>
      )}
    </g>
  );
}

export function Scene_ParallelSearch() {
  const { localTime: lt } = useSprite();

  // Hub pulse ring
  const pulse = (lt * 1.6) % 1;
  const hubIn = Easing.easeOutBack(clamp(lt / 0.6, 0, 1));

  // "in parallel" label at lt 3
  const labelIn = Easing.easeOutCubic(clamp((lt - 3.0) / 0.5, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="MCP360 In Action" title="Searches all platforms at once" />
      <ContentZone>
        <div style={{ ...fadeBlurUp(lt, 0.1, 0.4), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
          <svg width={SVG_W} height={SVG_H} viewBox={`0 0 ${SVG_W} ${SVG_H}`} style={{ overflow: 'visible' }}>
            {/* Pulse ring around hub */}
            <circle
              cx={HUB[0]} cy={HUB[1]} r={42 + pulse * 40}
              fill="none" stroke="var(--mcp-purple)" strokeWidth={2}
              opacity={(1 - pulse) * 0.4 * hubIn}
            />

            {/* Platform spokes + packets */}
            {NODES.map((n, i) => (
              <PlatformNode
                key={n.key} node={n} lt={lt}
                sendTime={0.8 + i * 0.25}
                receiveTime={2.4 + i * 0.30}
              />
            ))}

            {/* Hub — MCP360 logo */}
            <g style={{ opacity: hubIn, transform: `scale(${hubIn.toFixed(3)})`, transformOrigin: `${HUB[0]}px ${HUB[1]}px` }}>
              <rect x={HUB[0] - 52} y={HUB[1] - 52} width={104} height={104} rx={24}
                fill="white" stroke="hsl(var(--border))" strokeWidth={1.5}
                filter="drop-shadow(0 6px 24px rgba(0,0,0,0.10))"
              />
              <image href={mcp360Symbol} x={HUB[0] - 36} y={HUB[1] - 36} width={72} height={72} />
            </g>
          </svg>

          {/* "In parallel" footer */}
          <div style={{
            ...T.body, color: C.muted, fontWeight: 500,
            opacity: labelIn,
            transform: `translateY(${((1 - labelIn) * 10).toFixed(1)}px)`,
            filter: `blur(${(Math.max(0, (1 - labelIn) * 4)).toFixed(2)}px)`,
          }}>
            MCP360 — one gateway, every platform, all at once
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_Results — 43 → 50 s (7 s)
// VO: "you get a full competitor pricing report"
// ════════════════════════════════════════════════════════════════════════════

const RESULT_ROWS = [
  { product: 'Wireless Earbuds',  yours: '$34.99', lowest: '$28.99', platform: EC[0], gap: -6.00, stock: 'Low'      },
  { product: 'USB-C Hub',         yours: '$19.99', lowest: '$22.99', platform: EC[1], gap: +3.00, stock: 'In Stock' },
  { product: 'Phone Stand',       yours: '$12.99', lowest: '$10.99', platform: EC[2], gap: -2.00, stock: 'In Stock' },
  { product: 'Screen Protector',  yours: '$9.99',  lowest: '$12.99', platform: EC[0], gap: +3.00, stock: 'In Stock' },
];

export function Scene_Results() {
  const { localTime: lt } = useSprite();

  // "Completed in 2 min" badge
  const badgeIn = Easing.easeOutBack(clamp((lt - 4.6) / 0.5, 0, 1));
  // AI summary footer
  const summaryIn = Easing.easeOutCubic(clamp((lt - 5.4) / 0.5, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="Results In 2 Minutes" title="Your complete pricing report" />
      <ContentZone top={170}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20, width: 1100 }}>
          {/* Results table */}
          <div style={{
            ...fadeBlurUp(lt, 0.2, 0.4),
            background: C.card, border: `1px solid ${C.border}`, borderRadius: 20,
            overflow: 'hidden', width: '100%',
            boxShadow: '0 8px 48px rgba(0,0,0,0.07)',
          }}>
            {/* Header */}
            <div style={{
              display: 'grid', gridTemplateColumns: '2fr 1fr 1.2fr 1fr 1fr 1fr',
              padding: '14px 28px', borderBottom: `1px solid ${C.border}`,
              background: 'hsl(var(--muted) / 0.4)',
            }}>
              {['Product', 'Your Price', 'Lowest Price', 'Platform', 'Gap', 'Stock'].map((h, i) => (
                <span key={h} style={{
                  ...T.micro, fontWeight: 700, letterSpacing: '0.10em',
                  textTransform: 'uppercase', color: C.muted,
                  textAlign: i > 0 ? 'center' : 'left',
                }}>{h}</span>
              ))}
            </div>

            {RESULT_ROWS.map((row, i) => {
              const rowIn = Easing.easeOutCubic(clamp((lt - 0.6 - i * 0.5) / 0.45, 0, 1));
              const positive = row.gap > 0;
              return (
                <div key={row.product} style={{
                  display: 'grid', gridTemplateColumns: '2fr 1fr 1.2fr 1fr 1fr 1fr',
                  padding: '18px 28px',
                  borderBottom: i < 3 ? `1px solid ${C.border}` : 'none',
                  opacity: rowIn,
                  transform: `translateX(${((1 - rowIn) * -20).toFixed(1)}px)`,
                  filter: `blur(${(Math.max(0, (1 - rowIn) * 4)).toFixed(2)}px)`,
                }}>
                  <span style={{ ...T.body, fontWeight: 500, color: C.fg }}>{row.product}</span>
                  <span style={{ ...T.body, textAlign: 'center', color: C.fg }}>{row.yours}</span>
                  <span style={{ ...T.body, textAlign: 'center', fontWeight: 600, color: C.fg }}>{row.lowest}</span>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <ECPill platform={row.platform} size={20} />
                  </div>
                  <span style={{
                    ...T.body, textAlign: 'center', fontWeight: 700,
                    color: positive ? C.green : C.red,
                  }}>
                    {positive ? '+' : ''}${row.gap.toFixed(2)}
                  </span>
                  <span style={{
                    ...T.micro, textAlign: 'center', fontWeight: 600,
                    color: row.stock === 'Low' ? C.amber : C.green,
                  }}>
                    {row.stock}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Footer row: completed badge + AI summary */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, width: '100%' }}>
            {/* Completed badge */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#DCFCE7', border: '1px solid #86EFAC', borderRadius: 12,
              padding: '10px 18px', flexShrink: 0,
              opacity: badgeIn,
              transform: `scale(${(0.7 + badgeIn * 0.3).toFixed(3)})`,
              transformOrigin: 'left center',
            }}>
              <span style={{ fontSize: 16 }}>✅</span>
              <span style={{ ...T.label, fontWeight: 700, color: '#15803D' }}>Completed in 2 min</span>
            </div>

            {/* AI summary chip */}
            <div style={{
              flex: 1, background: C.card, border: `1px solid ${C.border}`, borderRadius: 12,
              padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 10,
              opacity: summaryIn,
              transform: `translateY(${((1 - summaryIn) * 6).toFixed(1)}px)`,
              filter: `blur(${(Math.max(0, (1 - summaryIn) * 4)).toFixed(2)}px)`,
            }}>
              <img src={mcp360Symbol} alt="" style={{ width: 22, height: 22, flexShrink: 0 }} />
              <span style={{ ...T.label, color: C.muted }}>
                2 of 4 products priced above market — recommend adjusting Wireless Earbuds and Phone Stand.
              </span>
            </div>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_ReviewDecide — 50 → 55 s (5 s)
// VO: "What took 8 hours now takes 2 minutes. Ask once, get answers instantly."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_ReviewDecide() {
  const { localTime: lt } = useSprite();

  // Before card fades in first, then arrow, then After card
  const beforeIn = Easing.easeOutCubic(clamp((lt - 0.3) / 0.55, 0, 1));
  const arrowIn  = Easing.easeOutCubic(clamp((lt - 0.8) / 0.45, 0, 1));
  const afterIn  = Easing.easeOutBack(clamp((lt - 1.1) / 0.6, 0, 1));
  const taglineIn = Easing.easeOutCubic(clamp((lt - 2.0) / 0.5, 0, 1));
  const ctaIn    = Easing.easeOutBack(clamp((lt - 2.6) / 0.5, 0, 1));

  return (
    <SceneRoot>
      <SceneHeader lt={lt} eyebrow="The Outcome" />
      <ContentZone top={140}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 52 }}>
          {/* Before → After row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 40 }}>
            {/* Before card */}
            <div style={{
              background: C.card, border: `1px solid ${C.border}`, borderRadius: 24,
              padding: '44px 60px', textAlign: 'center', width: 340,
              opacity: beforeIn,
              transform: `scale(${(0.85 + beforeIn * 0.15).toFixed(3)}) translateY(${((1 - beforeIn) * 20).toFixed(1)}px)`,
              filter: `blur(${(Math.max(0, (1 - beforeIn) * 8)).toFixed(2)}px)`,
              boxShadow: '0 8px 40px rgba(0,0,0,0.07)',
            }}>
              <div style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.muted, marginBottom: 16 }}>
                Manual Process
              </div>
              <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1, color: C.red, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' }}>
                8h
              </div>
              <div style={{ ...T.label, color: C.muted, marginTop: 12 }}>of collecting data</div>
            </div>

            {/* Arrow */}
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
              opacity: arrowIn,
              transform: `scale(${(0.7 + arrowIn * 0.3).toFixed(3)})`,
            }}>
              <div style={{ fontSize: 44, color: C.purple }}>→</div>
              <span style={{ ...T.micro, color: C.muted, letterSpacing: '0.10em', textTransform: 'uppercase', fontWeight: 600 }}>with MCP360</span>
            </div>

            {/* After card */}
            <div style={{
              background: '#F0FDF4', border: `1px solid #86EFAC`, borderRadius: 24,
              padding: '44px 60px', textAlign: 'center', width: 340,
              opacity: afterIn,
              transform: `scale(${(0.85 + afterIn * 0.15).toFixed(3)}) translateY(${((1 - afterIn) * 20).toFixed(1)}px)`,
              filter: `blur(${(Math.max(0, (1 - afterIn) * 8)).toFixed(2)}px)`,
              boxShadow: `0 8px 40px ${C.green}22`,
            }}>
              <div style={{ ...T.micro, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#15803D', marginBottom: 16 }}>
                With MCP360
              </div>
              <div style={{ fontSize: 80, fontWeight: 800, lineHeight: 1, color: C.green, letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' }}>
                2m
              </div>
              <div style={{ ...T.label, color: '#15803D', marginTop: 12 }}>complete report</div>
            </div>
          </div>

          {/* Tagline */}
          <div style={{
            ...T.title3, fontWeight: 600, color: C.muted, textAlign: 'center',
            opacity: taglineIn,
            transform: `translateY(${((1 - taglineIn) * 12).toFixed(1)}px)`,
            filter: `blur(${(Math.max(0, (1 - taglineIn) * 4)).toFixed(2)}px)`,
          }}>
            Ask once. Get answers instantly.
          </div>

          {/* CTA badge */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            background: C.purple, borderRadius: 14,
            padding: '14px 28px',
            opacity: ctaIn,
            transform: `scale(${(0.75 + ctaIn * 0.25).toFixed(3)})`,
            boxShadow: `0 8px 32px var(--mcp-purple, #831DFF)44`,
          }}>
            <span style={{ ...T.label, fontWeight: 700, color: '#fff', letterSpacing: '0.01em' }}>
              Adjust Pricing — instantly
            </span>
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
            </svg>
          </div>
        </div>
      </ContentZone>
    </SceneRoot>
  );
}
