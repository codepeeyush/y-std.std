// YGPTCreditBar — Overview promo scenes.
//
// Tied 1:1 to research/script.md and research/storyboard.png (18-cell board).
// Brand palette is light/airy with an orange (#FF8A4C) accent and three
// status colors (green / yellow / red). All scenes mount on a soft warm-white
// canvas with a faint orange wash so the orange brand reads as the anchor.
//
// Every scene is a top-level <SceneRoot> that handles its own enter/exit
// envelope. Animation.jsx pipes them through Sprites with no wipe overlap —
// the SceneRoot's first / last 0.5s tween handles the handoff cleanly.

import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import logoUrl from '../../assets/credit-bar-logo.png';

// ── Palette ────────────────────────────────────────────────────────────────
const C = {
  bg:        '#F8FAFC',
  surface:   '#FFFFFF',
  surface2:  '#F1F5F9',
  border:    'rgba(15,23,42,0.08)',
  borderHi:  'rgba(15,23,42,0.14)',
  ink:       '#0F172A',
  ink2:      '#475569',
  ink3:      '#94A3B8',
  orange:    '#FF8A4C',
  orangeDk:  '#E66D2D',
  green:     '#22C55E',
  amber:     '#FACC15',
  red:       '#FF4D4D',
  redDk:     '#E13838',
};

const FONT = '"SF Pro Display","Inter",system-ui,sans-serif';
const FONT_BODY = '"SF Pro Text","Inter",system-ui,sans-serif';
const FONT_MONO = '"SF Mono","JetBrains Mono",ui-monospace,monospace';

// ── Helpers ────────────────────────────────────────────────────────────────
const ease = Easing.easeOutCubic;

function envelope(lt, duration, enterDur = 0.55, exitDur = 0.45) {
  const inP  = ease(clamp(lt / enterDur, 0, 1));
  const outP = ease(clamp((duration - lt) / exitDur, 0, 1));
  const opacity = Math.min(inP, outP);
  const y = (1 - inP) * 14 + (1 - outP) * -8;
  return { opacity, y };
}

function fadeRise(lt, delay = 0, dur = 0.5, dist = 18) {
  const p = ease(clamp((lt - delay) / dur, 0, 1));
  return {
    opacity: p,
    transform: `translateY(${((1 - p) * dist).toFixed(2)}px)`,
    filter:    `blur(${((1 - p) * 6).toFixed(2)}px)`,
  };
}

function SceneRoot({ children, bg = C.bg, atmosphere = true }) {
  const { localTime: lt, duration } = useSprite();
  const env = envelope(lt, duration, 0.5, 0.45);
  return (
    <div
      style={{
        position: 'absolute', inset: 0,
        background: bg,
        overflow: 'hidden',
        opacity: env.opacity,
        fontFamily: FONT,
        WebkitFontSmoothing: 'antialiased',
        color: C.ink,
      }}
    >
      {atmosphere && (
        <div aria-hidden style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `
            radial-gradient(60% 40% at 15% 0%, rgba(255,138,76,0.10) 0%, transparent 60%),
            radial-gradient(60% 60% at 100% 100%, rgba(96,165,250,0.06) 0%, transparent 65%)
          `,
        }} />
      )}
      <div style={{
        position: 'absolute', inset: 0,
        transform: `translateY(${env.y}px)`,
      }}>
        {children}
      </div>
    </div>
  );
}

function Eyebrow({ children, color = C.ink3 }) {
  return (
    <div style={{
      fontFamily: FONT_BODY,
      fontSize: 18,
      fontWeight: 700,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      color,
    }}>{children}</div>
  );
}

// ── Brand logo mark (boxed) ───────────────────────────────────────────────
function LogoMark({ size = 88, glow = false }) {
  const radius = size * 0.22;
  return (
    <div style={{
      width: size, height: size,
      borderRadius: radius,
      // background: '#0F172A',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: glow
        ? `0 24px 60px rgba(255,77,77,0.32), 0 1px 0 rgba(255,255,255,0.06) inset`
        : `0 8px 28px rgba(15,23,42,0.18), 0 1px 0 rgba(255,255,255,0.06) inset`,
      position: 'relative',
      overflow: 'hidden',
    }}>
      <img src={logoUrl} alt="" style={{
        width: '100%', height: '100%', objectFit: 'contain',
        filter: 'drop-shadow(0 1px 0 rgba(0,0,0,0.3))',
      }} />
    </div>
  );
}

// ── macOS menu bar — full-bleed strip ─────────────────────────────────────
// State drives the embedded CreditBar icon's color/pulse.
function MacMenuBar({ width = 1920, status = 'green', pulse = 0, highlight = false, lt = 0, pct, theme = 'light' }) {
  const colors = { green: C.green, amber: C.amber, red: C.red };
  const dotColor = colors[status];
  const dark = theme === 'dark';
  return (
    <div style={{
      width, height: 36,
      background: dark ? 'rgba(28,28,30,0.78)' : 'rgba(245,245,247,0.86)',
      backdropFilter: 'blur(20px) saturate(1.6)',
      WebkitBackdropFilter: 'blur(20px) saturate(1.6)',
      borderBottom: dark ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)',
      display: 'flex', alignItems: 'center',
      padding: '0 16px',
      fontFamily: FONT_BODY,
      fontSize: 14,
      color: dark ? '#fff' : '#1c1c1e',
      gap: 18,
    }}>
      {/* left cluster: apple + app menus */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <span style={{ fontSize: 16, lineHeight: 1 }}>{''}</span>
        <span style={{ fontWeight: 600 }}>Finder</span>
        <span style={{ opacity: 0.86 }}>File</span>
        <span style={{ opacity: 0.86 }}>Edit</span>
        <span style={{ opacity: 0.86 }}>View</span>
        <span style={{ opacity: 0.86 }}>Window</span>
        <span style={{ opacity: 0.86 }}>Help</span>
      </div>

      {/* spacer */}
      <div style={{ flex: 1 }} />

      {/* right cluster: status icons + CreditBar + battery + wifi + clock */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <MiniIcon kind="search" dark={dark} />
        <MiniIcon kind="bt" dark={dark} />
        <MiniIcon kind="vol" dark={dark} />
        <MenuBarCreditIcon status={status} pulse={pulse} highlight={highlight} lt={lt} pct={pct} />
        <MiniIcon kind="battery" dark={dark} />
        <MiniIcon kind="wifi" dark={dark} />
        <span style={{
          fontFamily: FONT_MONO,
          fontSize: 13,
          fontWeight: 500,
          opacity: 0.92,
          letterSpacing: '0.01em',
        }}>Thu 9:41 AM</span>
      </div>
    </div>
  );
}

function MiniIcon({ kind, dark = false }) {
  const stroke = dark ? '#fff' : '#1c1c1e';
  const s = { width: 16, height: 16, opacity: 0.86 };
  if (kind === 'wifi') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <path d="M2 5.5C4 3 6 2 8 2c2 0 4 1 6 3.5" stroke={stroke} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M4 8C5.4 6.5 6.6 6 8 6c1.4 0 2.6 0.5 4 2" stroke={stroke} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M6 10.5c1-1 2-1.3 2-1.3s1 0.3 2 1.3" stroke={stroke} strokeWidth="1.4" strokeLinecap="round"/>
      <circle cx="8" cy="13" r="0.8" fill={stroke} />
    </svg>
  );
  if (kind === 'battery') return (
    <svg viewBox="0 0 22 12" style={{ width: 22, height: 12, opacity: 0.86 }} fill="none">
      <rect x="0.5" y="0.5" width="18" height="11" rx="2.6" stroke={stroke} strokeWidth="1"/>
      <rect x="19.5" y="4" width="2" height="4" rx="0.8" fill={stroke} />
      <rect x="2" y="2" width="11" height="8" rx="1.4" fill={dark ? '#fff' : '#1c1c1e'} />
    </svg>
  );
  if (kind === 'search') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <circle cx="7" cy="7" r="4.5" stroke={stroke} strokeWidth="1.4"/>
      <path d="M10.5 10.5L14 14" stroke={stroke} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
  if (kind === 'bt') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <path d="M5 4l6 8-3 2V2l3 2-6 8" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  );
  if (kind === 'vol') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <path d="M3 6h2l3-3v10L5 10H3V6z" stroke={stroke} strokeWidth="1.3" strokeLinejoin="round"/>
      <path d="M10.5 6.5c1 1 1 2 0 3" stroke={stroke} strokeWidth="1.3" strokeLinecap="round"/>
    </svg>
  );
  return null;
}

// CreditBar icon inside the menu bar — the actual app shows the logo
// glyph + a percentage label (e.g. "100%") in the menu bar.
// Matches research/screenshots/menubar-icon.png.
function MenuBarCreditIcon({ status = 'green', pulse = 0, highlight = false, size = 22, lt = 0, pct }) {
  const colors = { green: C.green, amber: C.amber, red: C.red };
  const labelColor = colors[status];
  const pctText = pct != null ? `${pct}%` : (status === 'red' ? '100%' : status === 'amber' ? '82%' : '46%');
  const pulseScale = 1 + Math.sin(lt * Math.PI * 2) * 0.06 * pulse;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      padding: '0 4px', height: size + 6, borderRadius: 6,
      background: highlight ? 'rgba(255,138,76,0.18)' : 'transparent',
      boxShadow: highlight
        ? `0 0 0 1.5px rgba(255,138,76,0.55), 0 0 18px rgba(255,138,76,0.45)`
        : 'none',
      transition: 'all 180ms',
    }}>
      {/* Logo glyph — same dark mark, just smaller, no rounded box */}
      <img src={logoUrl} alt="" style={{
        width: size, height: size,
        objectFit: 'contain',
        transform: `scale(${pulseScale.toFixed(3)})`,
        filter: `drop-shadow(0 0 ${4 + pulse * 8}px ${labelColor}AA)`,
      }} />
      <span style={{
        fontFamily: FONT_BODY,
        fontSize: 13,
        fontWeight: 600,
        color: labelColor,
        letterSpacing: '-0.005em',
        fontVariantNumeric: 'tabular-nums',
      }}>
        {pctText}
      </span>
    </span>
  );
}

// ── Tiny channel icon set (chat / phone / megaphone / bot) ────────────────
function ChannelIcon({ kind, size = 28, color = C.ink }) {
  const stroke = color;
  const s = { width: size, height: size };
  if (kind === 'chat') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <path d="M4 5h16v11H10l-4 4V5z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round"/>
      <circle cx="9" cy="11" r="1" fill={stroke}/><circle cx="13" cy="11" r="1" fill={stroke}/><circle cx="17" cy="11" r="1" fill={stroke}/>
    </svg>
  );
  if (kind === 'phone') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <path d="M5 4h4l2 4-2 1c1 3 3 5 6 6l1-2 4 2v4c-9 0-15-6-15-15z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round"/>
    </svg>
  );
  if (kind === 'mega') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <path d="M4 10v4l13 5V5L4 10z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M17 7v10" stroke={stroke} strokeWidth="1.6"/>
      <path d="M4 12h-1" stroke={stroke} strokeWidth="1.6"/>
    </svg>
  );
  if (kind === 'bot') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <rect x="4" y="7" width="16" height="12" rx="3" stroke={stroke} strokeWidth="1.6"/>
      <circle cx="9" cy="13" r="1.2" fill={stroke}/><circle cx="15" cy="13" r="1.2" fill={stroke}/>
      <path d="M12 4v3" stroke={stroke} strokeWidth="1.6"/>
      <circle cx="12" cy="3" r="1" fill={stroke}/>
    </svg>
  );
  if (kind === 'doc') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <path d="M6 3h8l4 4v14H6V3z" stroke={stroke} strokeWidth="1.6" strokeLinejoin="round"/>
      <path d="M14 3v4h4" stroke={stroke} strokeWidth="1.6"/>
    </svg>
  );
  if (kind === 'web') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <circle cx="12" cy="12" r="8" stroke={stroke} strokeWidth="1.6"/>
      <path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16" stroke={stroke} strokeWidth="1.4"/>
    </svg>
  );
  if (kind === 'team') return (
    <svg viewBox="0 0 24 24" style={s} fill="none">
      <circle cx="8" cy="9" r="3" stroke={stroke} strokeWidth="1.6"/>
      <circle cx="16" cy="10" r="2.4" stroke={stroke} strokeWidth="1.6"/>
      <path d="M3 19c0-3 2-5 5-5s5 2 5 5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M14 18c0-2 2-3.5 4-3.5s3 1.5 3 3.5" stroke={stroke} strokeWidth="1.6" strokeLinecap="round"/>
    </svg>
  );
  return null;
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 1 — Always Running (0 → 6s, 6s)
// VO: "Your AI business is running every minute."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_AlwaysRunning() {
  const { localTime: lt } = useSprite();

  // ── The Heartbeat ───────────────────────────────────────────────────────
  // A real-time EKG monitor of the business. The line scrolls right-to-left
  // continuously — new heartbeats land at the right edge, older beats slide
  // off to the left. This visualizes the brand tagline ("Your chatbot's
  // heartbeat, in your menu bar") from the opening frame and sets up the
  // through-line for the entire video.
  //
  // The scene has three moments of revelation:
  //   1. The line emerges from a blank canvas (anticipation)
  //   2. The first beat lands (the AI is alive)
  //   3. The headline confirms what the visual is saying

  // Layout — vertically centered composition
  const EYEBROW_Y   = 320;
  const HEADLINE_Y  = 380;          // top of the headline block
  const EKG_Y       = 680;          // baseline of the EKG line
  const COUNTER_Y   = 880;

  // EKG geometry
  const EKG_X1 = 380;
  const EKG_X2 = 1540;
  const EKG_W  = EKG_X2 - EKG_X1;

  // Beat cadence — one heartbeat every BEAT_PERIOD seconds (~43 BPM, calm).
  const BEAT_PERIOD = 1.40;

  // How much time history is visible across the EKG line.
  const HISTORY_S = 5.0;

  // Beat timing
  const EYEBROW_AT  = 0.20;
  const HEADLINE_AT = 0.60;
  const EKG_REVEAL  = 1.40;     // line begins to appear (drawn from middle out)
  const COUNTER_AT  = 2.80;

  // P-QRS-T heartbeat wave at phase (0..1 within one beat).
  // Recognizable cardiac silhouette — the sharp R spike + S dip is what
  // makes it read as a heartbeat. Amplitudes are ~half the original so the
  // spike no longer feels violent; the T-wave companion is smoothed.
  function ekgWave(phase) {
    const p = ((phase % 1) + 1) % 1;

    // Gentle baseline jitter for the calm stretches between beats.
    const baseline = Math.sin(p * Math.PI * 6) * 0.4;

    // ── QRS complex (Q dip → sharp R peak up → S dip down → recovery) ──
    if (p >= 0.46 && p < 0.48) {                    // Q: small dip down
      return baseline + (p - 0.46) / 0.02 * 4;
    }
    if (p >= 0.48 && p < 0.51) {                    // R: sharp rise
      return baseline + 4 - (p - 0.48) / 0.03 * 36;
    }
    if (p >= 0.51 && p < 0.54) {                    // S: sharp dip
      return baseline + -32 + (p - 0.51) / 0.03 * 46;
    }
    if (p >= 0.54 && p < 0.58) {                    // recovery to baseline
      return baseline + 14 * (1 - (p - 0.54) / 0.04);
    }

    // ── T wave: smooth bump after the QRS ──
    if (p >= 0.62 && p < 0.78) {
      return baseline + -7 * Math.sin((p - 0.62) / 0.16 * Math.PI);
    }

    return baseline;
  }

  // Build the EKG polyline based on the current time.
  // The right edge of the line shows the most recent beat ("now");
  // x decreases means time goes back into the past.
  const NUM_POINTS = 280;
  const points = [];
  for (let i = 0; i < NUM_POINTS; i++) {
    const xFrac = i / (NUM_POINTS - 1);
    const x = EKG_X1 + xFrac * EKG_W;
    // Time at this x: most recent beat at right edge (now = lt - EKG_REVEAL)
    const tHere = (lt - EKG_REVEAL) - (1 - xFrac) * HISTORY_S;
    const phase = tHere / BEAT_PERIOD;
    const y = EKG_Y + ekgWave(phase);
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const ekgPolyline = points.join(' ');

  // Reveal — line draws outward from the center over EKG_REVEAL window.
  const revealP = ease(clamp((lt - EKG_REVEAL) / 1.10, 0, 1));
  // Soft mask grows from center, hiding the extremes during the reveal.
  const maskEdge = 50 - revealP * 50;  // 50%..0% from each edge stays hidden
  const ekgMask = `linear-gradient(to right,
    transparent 0%, transparent ${maskEdge}%,
    black ${maskEdge + 4}%, black ${100 - maskEdge - 4}%,
    transparent ${100 - maskEdge}%, transparent 100%)`;

  // Position of the "now" scan dot — always at the right edge of the line.
  const dotX = EKG_X2;
  // Pulse the dot in time with the heartbeat
  const dotPhase = ((lt - EKG_REVEAL) / BEAT_PERIOD) % 1;
  const dotPulse = dotPhase < 0.10 ? 1.0 - dotPhase * 4
                 : dotPhase < 0.50 ? 0.6
                 : 0.6 + 0.4 * Math.abs(Math.sin(dotPhase * Math.PI * 4));
  const dotR = 6 + dotPulse * 4;

  // Counter — requests / minute, ticks gently
  const baseRate = 247;
  const counter = baseRate + Math.floor(Math.sin(lt * 0.6) * 8) + Math.floor(lt * 1.4);

  return (
    <SceneRoot>
      <MacMenuBar status="green" lt={lt} pct={46} />

      {/* Eyebrow */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: EYEBROW_Y,
        textAlign: 'center',
        ...fadeRise(lt, EYEBROW_AT, 0.5),
      }}>
        <Eyebrow color={C.ink3}>Every minute. Every second.</Eyebrow>
      </div>

      {/* Headline */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: HEADLINE_Y,
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 152,
        fontWeight: 600,
        letterSpacing: '-0.05em',
        lineHeight: 1.0,
        color: C.ink,
      }}>
        {/* Word 1: Always */}
        {(() => {
          const p = ease(clamp((lt - HEADLINE_AT) / 0.6, 0, 1));
          return (
            <span style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${((1 - p) * 24).toFixed(1)}px)`,
              filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
            }}>Always</span>
          );
        })()}
        {' '}
        {/* Word 2: running. (orange) */}
        {(() => {
          const p = ease(clamp((lt - HEADLINE_AT - 0.2) / 0.6, 0, 1));
          return (
            <span style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${((1 - p) * 24).toFixed(1)}px)`,
              filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
              color: C.orange,
            }}>running.</span>
          );
        })()}
      </div>

      {/* EKG line — the heartbeat of the business */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
        WebkitMaskImage: ekgMask,
        maskImage: ekgMask,
        pointerEvents: 'none',
      }}>
        <svg
          width="1920" height="1080" viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0 }}
        >
          <defs>
            <linearGradient id="ekg-line" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0%"  stopColor={C.orange} stopOpacity="0.0"/>
              <stop offset="35%" stopColor={C.orange} stopOpacity="0.9"/>
              <stop offset="100%" stopColor={C.orange} stopOpacity="1.0"/>
            </linearGradient>
            <filter id="ekg-glow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="2"/>
            </filter>
          </defs>

          {/* Baseline reference (very faint) */}
          {revealP > 0 && (
            <line
              x1={EKG_X1} y1={EKG_Y} x2={EKG_X2} y2={EKG_Y}
              stroke={C.ink3} strokeWidth="0.6"
              opacity={0.25 * revealP}
              strokeDasharray="4 6"
            />
          )}

          {/* The EKG trace */}
          {revealP > 0 && (
            <>
              {/* Glow underlay */}
              <polyline
                points={ekgPolyline}
                fill="none"
                stroke={C.orange}
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={0.35 * revealP}
                filter="url(#ekg-glow)"
              />
              {/* Crisp line */}
              <polyline
                points={ekgPolyline}
                fill="none"
                stroke="url(#ekg-line)"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity={revealP}
              />
            </>
          )}

          {/* Scan dot at "now" — right edge */}
          {revealP > 0.4 && (
            <>
              <circle
                cx={dotX} cy={EKG_Y}
                r={dotR + 10}
                fill={C.orange}
                opacity={0.18 * revealP}
              />
              <circle
                cx={dotX} cy={EKG_Y}
                r={dotR}
                fill={C.orange}
                opacity={revealP}
                style={{ filter: 'drop-shadow(0 0 8px rgba(255,138,76,0.7))' }}
              />
            </>
          )}
        </svg>
      </div>

      {/* Live activity counter */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: COUNTER_Y,
        textAlign: 'center',
        ...fadeRise(lt, COUNTER_AT, 0.55, 10),
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 12,
          padding: '8px 18px',
          borderRadius: 9999,
          background: C.surface,
          border: `1px solid ${C.border}`,
          boxShadow: '0 8px 20px rgba(15,23,42,0.04)',
          fontFamily: FONT_MONO,
          fontSize: 16,
          color: C.ink2,
          fontVariantNumeric: 'tabular-nums',
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%', background: C.green,
            boxShadow: `0 0 ${6 + Math.sin(lt * 5) * 3}px ${C.green}`,
          }}/>
          <span>{counter.toLocaleString()} requests / min</span>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 2 — Three channels live (6 → 13s, 7s)
// VO: "Chatbots answering customers. Voice agents taking calls.
//      Campaigns using credits in real time."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Channels() {
  const { localTime: lt } = useSprite();
  const items = [
    { icon: 'chat',  label: 'Chatbots',  sub: 'answering customers',  delay: 0.25, count: Math.floor(lt * 7) + 142 },
    { icon: 'phone', label: 'Voice agents', sub: 'taking calls',      delay: 0.55, count: Math.floor(lt * 1.4) + 18 },
    { icon: 'mega',  label: 'Campaigns', sub: 'using credits',        delay: 0.85, count: Math.floor(lt * 13) + 906 },
  ];
  return (
    <SceneRoot>
      <MacMenuBar status="green" lt={lt} />
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 56,
      }}>
        <div style={{ textAlign: 'center', ...fadeRise(lt, 0, 0.5) }}>
          <Eyebrow>Always working</Eyebrow>
          <div style={{
            fontSize: 78, fontWeight: 600, letterSpacing: '-0.04em',
            lineHeight: 1.1, color: C.ink, marginTop: 16,
          }}>
            Every channel is live.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 28 }}>
          {items.map((it, i) => (
            <div key={it.label} style={{
              ...fadeRise(lt, it.delay, 0.55, 28),
              width: 320, padding: '28px 26px',
              background: C.surface, border: `1px solid ${C.border}`,
              borderRadius: 22, boxShadow: '0 18px 40px rgba(15,23,42,0.06)',
              display: 'flex', flexDirection: 'column', gap: 16,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 14,
                background: 'rgba(255,138,76,0.10)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: C.orangeDk,
              }}>
                <ChannelIcon kind={it.icon} size={30} color={C.orangeDk} />
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 600, color: C.ink, letterSpacing: '-0.01em' }}>{it.label}</div>
                <div style={{ fontSize: 16, color: C.ink2, marginTop: 4 }}>{it.sub}</div>
              </div>
              <div style={{
                fontFamily: FONT_MONO, fontVariantNumeric: 'tabular-nums',
                fontSize: 34, fontWeight: 600, color: C.ink,
                display: 'flex', alignItems: 'baseline', gap: 8,
              }}>
                {it.count.toLocaleString()}
                <span style={{ fontSize: 14, color: C.ink3, fontWeight: 500 }}>today</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 3 — You don't know when it stops (13 → 19s, 6s)
// VO: "But there's one problem. You don't know when your credits are about
//      to run out."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Problem() {
  const { localTime: lt } = useSprite();

  // Sparkline that suddenly drops at ~lt=1.6
  const points = [];
  const N = 40;
  for (let i = 0; i < N; i++) {
    const x = (i / (N - 1)) * 480;
    const drop = i / (N - 1) > 0.66 ? (i / (N - 1) - 0.66) * 4 : 0;
    const wobble = Math.sin(i * 0.6) * 8;
    const y = 80 + wobble - 0 + drop * 120;
    points.push(`${x},${Math.min(220, y)}`);
  }
  const dropP = clamp((lt - 1.4) / 0.8, 0, 1);
  const qOpacity = clamp((lt - 2.6) / 0.6, 0, 1);
  const qWobble  = Math.sin(lt * 8) * 4 * qOpacity;

  return (
    <SceneRoot>
      <MacMenuBar status="amber" lt={lt} />
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 72,
      }}>
        {/* Fake browser dashboard panel */}
        <div style={{
          ...fadeRise(lt, 0.1, 0.5, 20),
          width: 720, height: 460, borderRadius: 22,
          background: C.surface, border: `1px solid ${C.border}`,
          boxShadow: '0 30px 60px rgba(15,23,42,0.10)',
          padding: 24, position: 'relative', overflow: 'hidden',
        }}>
          {/* fake browser chrome */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 22 }}>
            {['#FF5F57','#FEBC2E','#28C840'].map(c => (
              <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }}/>
            ))}
            <div style={{
              marginLeft: 18, padding: '6px 14px',
              background: C.surface2, border: `1px solid ${C.border}`,
              borderRadius: 10, fontFamily: FONT_MONO, fontSize: 12, color: C.ink2,
            }}>chatbot.yourgpt.ai/usage</div>
          </div>
          <div style={{ fontSize: 24, fontWeight: 600, color: C.ink, marginBottom: 4 }}>Usage</div>
          <div style={{ fontSize: 14, color: C.ink3, marginBottom: 18 }}>Last 24 hours</div>
          {/* sparkline */}
          <svg viewBox="0 0 480 240" width="100%" height="220" style={{ overflow: 'visible' }}>
            <defs>
              <linearGradient id="grad-fill" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={C.orange} stopOpacity="0.28"/>
                <stop offset="100%" stopColor={C.orange} stopOpacity="0"/>
              </linearGradient>
            </defs>
            <polyline
              points={points.join(' ')}
              fill="none" stroke={C.orange} strokeWidth="3"
              strokeLinecap="round" strokeLinejoin="round"
            />
            <polygon
              points={`0,240 ${points.join(' ')} 480,240`}
              fill="url(#grad-fill)" opacity={1 - dropP * 0.3}
            />
          </svg>
        </div>

        {/* Big floating question mark */}
        <div style={{
          fontSize: 240, fontWeight: 700, color: C.red,
          letterSpacing: '-0.05em', lineHeight: 1,
          opacity: qOpacity,
          transform: `translate(${qWobble}px, ${-qWobble * 0.5}px) scale(${(0.85 + qOpacity * 0.18).toFixed(3)})`,
          textShadow: '0 24px 60px rgba(255,77,77,0.25)',
        }}>?</div>
      </div>

      {/* Lower caption */}
      <div style={{
        position: 'absolute', bottom: 120, left: 0, right: 0,
        textAlign: 'center',
        ...fadeRise(lt, 3.2, 0.55),
      }}>
        <div style={{ fontSize: 44, fontWeight: 600, color: C.ink, letterSpacing: '-0.025em' }}>
          You don't know <span style={{ color: C.red }}>when it stops.</span>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 4 — Dashboard babysitting (19 → 25s, 6s)
// VO: "So you keep opening the dashboard, checking usage, switching
//      organizations, and hoping nothing stops."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Babysitting() {
  const { localTime: lt } = useSprite();

  // ── Editorial Sentence with Looping Arc ─────────────────────────────────
  // A single line of editorial typography: "Open. Check. Switch. Hope. Repeat."
  // After the words land, a slow hand-drawn arc curves from beneath "Repeat."
  // back to beneath "Open." with an arrowhead, visually closing the loop.
  // No UI, no rotating labels, no infographic — just type and one line.

  // Beat timing
  const EYEBROW_AT   = 0.00;
  const FIRST_WORD   = 0.45;
  const PER_WORD     = 0.32;
  const REPEAT_GAP   = 0.45;   // extra pause before "Repeat." lands
  const ARC_DELAY    = 0.55;   // beat after "Repeat." before arc begins
  const ARC_DUR      = 1.30;
  const SUBTITLE_AT  = 4.30;

  const words = [
    { text: 'Open.',   accent: null   },
    { text: 'Check.',  accent: null   },
    { text: 'Switch.', accent: null   },
    { text: 'Hope.',   accent: 'red'  },
    { text: 'Repeat.', accent: 'orange', gap: REPEAT_GAP },
  ];

  // Compute each word's appearance time (so we know when the arc can start)
  const wordTimes = [];
  let cursor = FIRST_WORD;
  for (const w of words) {
    cursor += (w.gap || 0);
    wordTimes.push(cursor);
    cursor += PER_WORD;
  }
  const repeatAt = wordTimes[wordTimes.length - 1];
  const arcStart = repeatAt + ARC_DELAY;
  const arcP = ease(clamp((lt - arcStart) / ARC_DUR, 0, 1));

  // Canvas geometry — we lay the words out in a flex row so we can simply
  // measure later by id. For the arc, hard-code reasonable x positions
  // matching the visible word centers at our 92px font + flex gap.
  // (These numbers were eyeballed for the canvas — see commentary below.)
  // Word centers (canvas X), arc anchors below the baseline.
  const HEADLINE_Y     = 480;
  const HEADLINE_BASEY = HEADLINE_Y + 64;  // ~ below the words
  const REPEAT_CX      = 1430;
  const OPEN_CX        = 460;
  const ARC_START_Y    = HEADLINE_BASEY + 30;
  const ARC_PEAK_Y     = HEADLINE_BASEY + 220;
  const ARC_CTRL_X     = (REPEAT_CX + OPEN_CX) / 2;

  // Path string for the arc — quadratic curve bulging downward
  const arcPath = `M ${REPEAT_CX} ${ARC_START_Y} Q ${ARC_CTRL_X} ${ARC_PEAK_Y} ${OPEN_CX} ${ARC_START_Y}`;
  // Approximate path length for dashoffset reveal
  const arcLen = 1500;
  const arcOffset = (1 - arcP) * arcLen;

  // Arrowhead end point — the path ends at (OPEN_CX, ARC_START_Y) heading
  // upward-left. The arrowhead points UP and slightly LEFT.
  // We render the arrowhead only when the arc is nearly complete.
  const arrowOp = ease(clamp((arcP - 0.85) / 0.15, 0, 1));

  return (
    <SceneRoot>
      {/* Menu bar at top — same anchoring context as the preceding scene */}
      <MacMenuBar status="amber" lt={lt} pct={82} />

      {/* Eyebrow */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: 320,
        textAlign: 'center',
        ...fadeRise(lt, EYEBROW_AT, 0.5),
      }}>
        <Eyebrow color={C.ink3}>Every day. All day.</Eyebrow>
      </div>

      {/* The sentence */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: HEADLINE_Y,
        display: 'flex', justifyContent: 'center', alignItems: 'baseline',
        gap: 28,
        fontFamily: FONT,
        fontSize: 92,
        fontWeight: 600,
        letterSpacing: '-0.04em',
        lineHeight: 1.0,
      }}>
        {words.map((w, i) => {
          const t  = wordTimes[i];
          const p  = ease(clamp((lt - t) / 0.5, 0, 1));
          const blurPx = (1 - p) * 8;
          const color = w.accent === 'red'    ? C.red
                      : w.accent === 'orange' ? C.orange
                      : C.ink;

          // Slow heartbeat pulse on the final "Repeat." once it's landed
          const isRepeat = w.text === 'Repeat.';
          const pulse = isRepeat && lt > t + 0.4
            ? 1 + 0.014 * Math.sin((lt - t - 0.4) * Math.PI * 1.2)
            : 1;

          return (
            <span key={i} style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${((1 - p) * 22).toFixed(1)}px) scale(${pulse.toFixed(3)})`,
              filter: `blur(${blurPx.toFixed(1)}px)`,
              color,
              willChange: 'transform, filter, opacity',
            }}>{w.text}</span>
          );
        })}
      </div>

      {/* The looping arc — drawn slowly with a hand-drawn feel */}
      <svg
        width="1920" height="1080" viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {arcP > 0 && (
          <>
            <path
              d={arcPath}
              fill="none"
              stroke={C.orange}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray={arcLen}
              strokeDashoffset={arcOffset}
              opacity={0.75}
              style={{
                filter: 'drop-shadow(0 0 6px rgba(255,138,76,0.30))',
              }}
            />
            {/* Arrowhead at the path's end (near OPEN_CX, pointing UP-LEFT
                toward the "Open." word) — only appears once the arc reaches
                its terminus. */}
            {arrowOp > 0 && (
              <g
                transform={`translate(${OPEN_CX}, ${ARC_START_Y}) rotate(45)`}
                opacity={arrowOp * 0.85}
              >
                <path
                  d="M 0 0 L 12 6 M 0 0 L 6 -10"
                  fill="none"
                  stroke={C.orange}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
          </>
        )}
      </svg>

      {/* Subtitle */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: HEADLINE_Y + 380,
        textAlign: 'center',
        fontSize: 24,
        color: C.ink2,
        fontWeight: 500,
        letterSpacing: '-0.005em',
        ...fadeRise(lt, SUBTITLE_AT, 0.55, 12),
      }}>
        Until something gives.
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 5 — Everything stops (25 → 32s, 7s)
// VO: "But when credits hit the limit, your chatbot goes silent.
//      Calls stop. Campaigns pause. Customers wait."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Stops() {
  const { localTime: lt } = useSprite();

  // ── The Heartbeat Dies ─────────────────────────────────────────────────
  // Direct visual callback to Scene 1's EKG. Same layout, same wave, same
  // monitor — but the heartbeat now decays into a flatline. The viewer
  // recognizes the screen they saw 20s ago and watches it die. The headline
  // "Everything stops." lands ON the moment the line goes flat.
  //
  // Strength factor multiplies the wave's amplitude; baseline jitter still
  // shows so the line never disappears, only its beats do.

  // Mirror Scene 1's exact layout coordinates
  const EYEBROW_Y  = 320;
  const HEADLINE_Y = 380;
  const EKG_Y      = 680;
  const SUB_Y      = 880;

  const EKG_X1 = 380;
  const EKG_X2 = 1540;
  const EKG_W  = EKG_X2 - EKG_X1;

  const BEAT_PERIOD = 1.40;     // same as Scene 1
  const HISTORY_S   = 5.0;

  // ── Beat timing ─────────────────────────────────────────────────────────
  const FAIL_START   = 1.00;    // beats begin to weaken
  const FAIL_END     = 2.50;    // flatline lands
  const EYEBROW_AT   = 2.10;
  const HEADLINE_AT  = 2.40;    // lands on/just before the flatline
  const SUBTITLE_AT  = 3.40;

  // Strength of the heartbeat — 1.0 = normal, 0 = flat.
  const strength = lt < FAIL_START
    ? 1.0
    : lt < FAIL_END
      ? 1.0 - Easing.easeInQuad((lt - FAIL_START) / (FAIL_END - FAIL_START))
      : 0;

  // Same wave function as Scene 1.
  function ekgWave(phase) {
    const p = ((phase % 1) + 1) % 1;
    const baseline = Math.sin(p * Math.PI * 6) * 0.4;
    if (p >= 0.46 && p < 0.48) return baseline + (p - 0.46) / 0.02 * 4;
    if (p >= 0.48 && p < 0.51) return baseline + 4 - (p - 0.48) / 0.03 * 36;
    if (p >= 0.51 && p < 0.54) return baseline + -32 + (p - 0.51) / 0.03 * 46;
    if (p >= 0.54 && p < 0.58) return baseline + 14 * (1 - (p - 0.54) / 0.04);
    if (p >= 0.62 && p < 0.78) return baseline + -7 * Math.sin((p - 0.62) / 0.16 * Math.PI);
    return baseline;
  }

  // Build the polyline — wave amplitude scaled by strength globally so the
  // entire monitor dies in unison (rather than the failure scrolling along
  // the time axis, which would be a quieter story).
  //
  // Keep a tiny constant baseline jitter (not scaled by strength) so the
  // polyline always has a nonzero vertical extent. Without this, every y
  // value collapses to EKG_Y at flat state, the SVG bounding box has zero
  // height, and the gradient stroke fails to render in some browsers — the
  // line "disappears" once it goes flat.
  const NUM_POINTS = 280;
  const points = [];
  for (let i = 0; i < NUM_POINTS; i++) {
    const xFrac = i / (NUM_POINTS - 1);
    const x = EKG_X1 + xFrac * EKG_W;
    const tHere = lt - (1 - xFrac) * HISTORY_S;
    const phase = tHere / BEAT_PERIOD;
    const monitorNoise = Math.sin(phase * Math.PI * 18 + xFrac * 7) * 0.35;
    const y = EKG_Y + ekgWave(phase) * strength + monitorNoise;
    points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const ekgPolyline = points.join(' ');

  // Mask the line at the canvas edges to keep edges soft.
  const ekgMask = `linear-gradient(to right,
    transparent 0%, transparent 5%,
    black 10%, black 90%,
    transparent 95%, transparent 100%)`;

  // Scan dot — orange when strong, red when dying, small grey when flat.
  const dotX = EKG_X2;
  const dotPhase = (lt / BEAT_PERIOD) % 1;
  const dotPulse = dotPhase < 0.10 ? 1.0 - dotPhase * 4
                 : dotPhase < 0.50 ? 0.6
                 : 0.6 + 0.4 * Math.abs(Math.sin(dotPhase * Math.PI * 4));
  const dotR     = 4 + dotPulse * 4 * strength;
  const dotColor = strength > 0.45 ? C.orange : C.red;  // never grey — line must read as a sustained red alarm

  // Line color also shifts from orange → red as the heartbeat dies.
  const lineColor = strength > 0.45 ? C.orange : C.red;

  return (
    <SceneRoot>
      <MacMenuBar status="red" lt={lt} pulse={1} pct={100} />

      {/* Eyebrow — lands just before the flatline */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: EYEBROW_Y,
        textAlign: 'center',
        ...fadeRise(lt, EYEBROW_AT, 0.5),
      }}>
        <Eyebrow color={C.red}>Credits hit the limit</Eyebrow>
      </div>

      {/* Headline — lands on the flatline moment */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: HEADLINE_Y,
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 152,
        fontWeight: 600,
        letterSpacing: '-0.05em',
        lineHeight: 1.0,
        color: C.ink,
      }}>
        {(() => {
          const p = ease(clamp((lt - HEADLINE_AT) / 0.6, 0, 1));
          return (
            <span style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${((1 - p) * 24).toFixed(1)}px)`,
              filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
            }}>Everything</span>
          );
        })()}
        {' '}
        {(() => {
          const p = ease(clamp((lt - HEADLINE_AT - 0.2) / 0.6, 0, 1));
          return (
            <span style={{
              display: 'inline-block',
              opacity: p,
              transform: `translateY(${((1 - p) * 24).toFixed(1)}px)`,
              filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
              color: C.red,
            }}>stops.</span>
          );
        })()}
      </div>

      {/* The dying EKG */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        WebkitMaskImage: ekgMask,
        maskImage:       ekgMask,
      }}>
        <svg
          width="1920" height="1080" viewBox="0 0 1920 1080"
          style={{ position: 'absolute', inset: 0 }}
        >
          <defs>
            <linearGradient
              id="ekg-stops-line"
              gradientUnits="userSpaceOnUse"
              x1={EKG_X1} y1={EKG_Y}
              x2={EKG_X2} y2={EKG_Y}
            >
              <stop offset="0%"  stopColor={lineColor} stopOpacity="0.0"/>
              {/* Stronger left-side opacity at all states; the flatline must
                  read as a solid, sustained red bar — not fade into the bg. */}
              <stop offset="20%" stopColor={lineColor} stopOpacity={(0.65 + strength * 0.25).toFixed(3)}/>
              <stop offset="100%" stopColor={lineColor} stopOpacity={(0.92 + strength * 0.08).toFixed(3)}/>
            </linearGradient>
            <filter id="ekg-stops-glow" x="-20%" y="-50%" width="140%" height="200%">
              <feGaussianBlur stdDeviation="2"/>
            </filter>
          </defs>

          {/* Baseline reference — only while the wave is alive (so it doesn't
              overlap with the flatline once it lands). */}
          {strength > 0.15 && (
            <line
              x1={EKG_X1} y1={EKG_Y} x2={EKG_X2} y2={EKG_Y}
              stroke={C.ink3} strokeWidth="0.6"
              opacity={0.25 * strength} strokeDasharray="4 6"
            />
          )}

          {/* Glow underlay — keeps a soft red halo around the flatline */}
          <polyline
            points={ekgPolyline}
            fill="none"
            stroke={lineColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={0.32 + strength * 0.10}
            filter="url(#ekg-stops-glow)"
          />

          {/* Crisp line */}
          <polyline
            points={ekgPolyline}
            fill="none"
            stroke="url(#ekg-stops-line)"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Scan dot — stays red and visible throughout the dead phase
              (no grey state), so the line clearly terminates in the dot. */}
          <circle
            cx={dotX} cy={EKG_Y}
            r={dotR + 10}
            fill={dotColor}
            opacity={(0.16 + strength * 0.10).toFixed(3)}
          />
          <circle
            cx={dotX} cy={EKG_Y}
            r={Math.max(4, dotR)}
            fill={dotColor}
            opacity={(0.78 + strength * 0.22).toFixed(3)}
            style={{ filter: `drop-shadow(0 0 ${(7 + strength * 6).toFixed(0)}px ${dotColor})` }}
          />
        </svg>
      </div>

      {/* Subtitle — lands after the flatline */}
      <div style={{
        position: 'absolute', left: 0, right: 0, top: SUB_Y,
        textAlign: 'center',
        ...fadeRise(lt, SUBTITLE_AT, 0.55, 14),
      }}>
        <div style={{
          fontSize: 26, fontWeight: 500, color: C.ink2,
          letterSpacing: '-0.005em',
        }}>
          Customers <span style={{ color: C.red }}>wait.</span>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 6 — Meet YGPTCreditBar (32 → 37s, 5s)
// VO: "YGPTCreditBar fixes that."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Meet() {
  const { localTime: lt } = useSprite();
  const pop = Easing.easeOutBack(clamp(lt / 0.55, 0, 1));
  const halo = clamp((lt - 0.3) / 0.6, 0, 1);
  return (
    <SceneRoot>
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 48,
      }}>
        {/* Halo bloom */}
        <div aria-hidden style={{
          position: 'absolute', top: '38%', left: '50%',
          width: 600, height: 600, transform: 'translate(-50%, -50%)',
          background: `radial-gradient(circle, rgba(255,138,76,${0.18 * halo}) 0%, transparent 60%)`,
          pointerEvents: 'none',
          filter: 'blur(10px)',
        }}/>

        <div style={{
          transform: `scale(${pop.toFixed(3)})`,
          opacity: clamp(lt / 0.3, 0, 1),
        }}>
          <LogoMark size={220} glow />
        </div>

        <div style={{ textAlign: 'center', ...fadeRise(lt, 0.7, 0.55, 22) }}>
          <div style={{
            fontSize: 100, fontWeight: 600,
            letterSpacing: '-0.045em', color: C.ink, lineHeight: 1,
          }}>
            Meet <span style={{ color: C.orange }}>YGPTCreditBar.</span>
          </div>
          <div style={{
            marginTop: 22, fontSize: 28, color: C.ink2, fontWeight: 500,
          }}>
            Your AI platform, always in view.
          </div>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 7 — Lives in your menu bar (37 → 43s, 6s)
// VO: "It lives in your Mac menu bar, always visible."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_LivesInBar() {
  const { localTime: lt } = useSprite();

  // ── Pedestal Lift ───────────────────────────────────────────────────────
  // The icon physically lifts off the menu bar and ascends to center-stage
  // as a hero shot. The menu bar dims behind it as quiet anchoring context.
  // One slow, deliberate motion. One protagonist. Editorial type around it.
  //
  // Choreography:
  //   0.00–0.45 : Wide menu bar establishes the context. Icon glows.
  //   0.45–1.65 : Icon lifts off — translates to center + scales 5x.
  //               Menu bar fades to 0.22 opacity (still visible as context).
  //   1.10–1.80 : Eyebrow fades up below the hero icon.
  //   1.40–2.40 : Headline word-staggers in.
  //   2.10–2.70 : Subtitle fades up.
  //   2.70+     : Hold. Subtle ground glow + icon halo breathe at 0.6 Hz.

  // Lift transform progress.
  const liftP = Easing.easeInOutQuart(clamp((lt - 0.45) / 1.20, 0, 1));

  // Source position of the icon in the menu bar (on 1920×1080 stage).
  // The right cluster sits around x≈1665, y≈18; we anchor on the icon
  // glyph itself rather than its label.
  const ICON_START_X = 1668;
  const ICON_START_Y = 24;
  // Hero rest position — vertical center of the upper composition zone.
  // Headline sits below; subtitle below that.
  const ICON_END_X = 960;
  const ICON_END_Y = 386;

  // Visual size of the icon at start vs end.
  const ICON_START_SIZE = 22;   // matches MenuBarCreditIcon
  const ICON_END_SIZE   = 168;

  const iconX = ICON_START_X + (ICON_END_X - ICON_START_X) * liftP;
  const iconY = ICON_START_Y + (ICON_END_Y - ICON_START_Y) * liftP;
  const iconSize = ICON_START_SIZE + (ICON_END_SIZE - ICON_START_SIZE) * liftP;

  // Percentage label — starts small beside the icon, grows to display size.
  const labelStartSize = 13;
  const labelEndSize   = 88;
  const labelSize      = labelStartSize + (labelEndSize - labelStartSize) * liftP;
  const labelGap       = 8 + 28 * liftP;  // gap between icon and label

  // Menu bar fades to a quiet anchor.
  const barOpacity = 1 - liftP * 0.78;

  // Headline / subtitle reveals.
  const eyebrowOp  = ease(clamp((lt - 1.10) / 0.55, 0, 1));
  const subtitleOp = ease(clamp((lt - 2.10) / 0.55, 0, 1));

  // Headline word-stagger.
  const headlineWords = [
    { text: 'Always',    delay: 1.40 },
    { text: 'visible.',  delay: 1.55 },
    { text: 'Always',    delay: 1.90 },
    { text: 'live.',     delay: 2.05, accent: true },
  ];

  // Icon halo + ground glow breathing — only after the lift completes.
  const breathe = lt > 1.7 ? (0.5 + 0.5 * Math.sin((lt - 1.7) * Math.PI * 0.6)) : 0;
  const haloOp  = ease(clamp((lt - 1.4) / 0.5, 0, 1)) * (0.55 + 0.45 * breathe);

  return (
    <SceneRoot bg="#F4EEE6">
      {/* Ambient warm wash — single-source side-light, like a still-life shot. */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(70% 50% at 50% -10%, rgba(255,138,76,0.18) 0%, transparent 60%),
          radial-gradient(60% 70% at 100% 100%, rgba(255,138,76,0.05) 0%, transparent 65%),
          linear-gradient(180deg, #F8F1E7 0%, #F2EAE0 100%)
        `,
      }}/>

      {/* Faint grain for texture (CSS-only noise) */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        opacity: 0.04,
        backgroundImage: `radial-gradient(rgba(15,23,42,0.6) 1px, transparent 1px)`,
        backgroundSize: '4px 4px',
        pointerEvents: 'none',
      }}/>

      {/* The menu bar — anchored top, dims as the icon lifts off */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0,
        opacity: barOpacity,
        filter: `blur(${(liftP * 0.6).toFixed(2)}px)`,
        transition: 'none',
      }}>
        <MacMenuBar status="green" lt={lt} pct={46} />
      </div>

      {/* Ground glow — a soft horizontal halo where the icon "rests" */}
      <div aria-hidden style={{
        position: 'absolute',
        left: ICON_END_X - 380,
        top:  ICON_END_Y + 80,
        width: 760, height: 220,
        background: `radial-gradient(ellipse at center, rgba(255,138,76,${(0.22 * haloOp).toFixed(3)}) 0%, transparent 65%)`,
        filter: 'blur(20px)',
        opacity: haloOp,
        pointerEvents: 'none',
      }}/>

      {/* Halo behind the hero icon */}
      <div aria-hidden style={{
        position: 'absolute',
        left: iconX - (iconSize * 2.4) / 2,
        top:  iconY - (iconSize * 2.4) / 2,
        width:  iconSize * 2.4,
        height: iconSize * 2.4,
        borderRadius: '50%',
        background: `radial-gradient(circle, rgba(255,77,77,${(0.12 * haloOp).toFixed(3)}) 0%, rgba(255,138,76,${(0.08 * haloOp).toFixed(3)}) 40%, transparent 65%)`,
        filter: 'blur(12px)',
        pointerEvents: 'none',
      }}/>

      {/* Hero icon + percentage — animated from menu bar to center stage */}
      <div style={{
        position: 'absolute',
        left: iconX, top: iconY,
        transform: 'translate(-50%, -50%)',
        display: 'flex', alignItems: 'center',
        gap: labelGap,
        willChange: 'left, top',
        // The internal layout is sized by props — no transform: scale (so
        // the icon stays crisp at every size).
      }}>
        <img src={logoUrl} alt="" style={{
          width: iconSize, height: iconSize,
          objectFit: 'contain',
          filter: `drop-shadow(0 ${(8 + liftP * 16).toFixed(0)}px ${(12 + liftP * 24).toFixed(0)}px rgba(15,23,42,${(0.10 + liftP * 0.20).toFixed(3)}))`,
        }}/>
        <div style={{
          fontFamily: FONT,
          fontSize: labelSize,
          fontWeight: 600,
          color: C.green,
          fontVariantNumeric: 'tabular-nums',
          letterSpacing: '-0.025em',
          lineHeight: 1,
          textShadow: liftP > 0.6
            ? `0 0 ${(20 * (liftP - 0.6) * 2.5).toFixed(0)}px rgba(34,197,94,0.25)`
            : 'none',
        }}>
          46%
        </div>
      </div>

      {/* Eyebrow — appears below the hero icon */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: ICON_END_Y + 160,
        textAlign: 'center',
        opacity: eyebrowOp,
        transform: `translateY(${((1 - eyebrowOp) * 10).toFixed(1)}px)`,
      }}>
        <Eyebrow color={C.orangeDk}>Lives in your menu bar</Eyebrow>
      </div>

      {/* Headline — large editorial type, word-staggered */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: ICON_END_Y + 215,
        textAlign: 'center',
        fontSize: 116,
        fontWeight: 600,
        letterSpacing: '-0.045em',
        lineHeight: 1.05,
        color: C.ink,
        fontFamily: FONT,
        whiteSpace: 'pre-wrap',
      }}>
        <div>
          {headlineWords.slice(0, 2).map((w, i) => {
            const p = ease(clamp((lt - w.delay) / 0.5, 0, 1));
            return (
              <span key={i} style={{
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${((1 - p) * 18).toFixed(1)}px)`,
                filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
                marginRight: i === 0 ? 18 : 0,
                color: w.accent ? C.orange : C.ink,
              }}>{w.text}</span>
            );
          })}
        </div>
        <div>
          {headlineWords.slice(2).map((w, i) => {
            const p = ease(clamp((lt - w.delay) / 0.5, 0, 1));
            return (
              <span key={i} style={{
                display: 'inline-block',
                opacity: p,
                transform: `translateY(${((1 - p) * 18).toFixed(1)}px)`,
                filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
                marginRight: i === 0 ? 18 : 0,
                color: w.accent ? C.orange : C.ink,
              }}>{w.text}</span>
            );
          })}
        </div>
      </div>

      {/* Subtitle */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, top: ICON_END_Y + 460,
        textAlign: 'center',
        fontSize: 22,
        color: C.ink2,
        letterSpacing: '0.01em',
        opacity: subtitleOp,
        transform: `translateY(${((1 - subtitleOp) * 8).toFixed(1)}px)`,
      }}>
        One glance is all it takes.
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 8 — Three status colors (43 → 49s, 6s)
// VO: "Green means everything is fine. Yellow means you're getting close.
//      Red means action is needed now."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_StatusColors() {
  const { localTime: lt } = useSprite();
  const items = [
    { status: 'green', pct: 46,  title: 'Everything good', sub: 'All quotas healthy', delay: 0.2,  color: C.green },
    { status: 'amber', pct: 82,  title: 'Getting close',   sub: 'Approaching limit',  delay: 0.65, color: C.amber },
    { status: 'red',   pct: 100, title: 'Take action',     sub: 'Limits at risk now', delay: 1.10, color: C.red   },
  ];
  return (
    <SceneRoot>
      <MacMenuBar status="green" lt={lt} pct={46} />

      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 64,
      }}>
        <div style={{ textAlign: 'center', ...fadeRise(lt, 0, 0.45) }}>
          <Eyebrow>Three states. Zero guesswork.</Eyebrow>
          <div style={{
            fontSize: 78, fontWeight: 600, letterSpacing: '-0.04em',
            color: C.ink, marginTop: 14, lineHeight: 1.08,
          }}>
            Read the room <span style={{ color: C.orange }}>at a glance.</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 40 }}>
          {items.map((it) => (
            <div key={it.status} style={{
              ...fadeRise(lt, it.delay, 0.5, 20),
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22,
            }}>
              {/* Mini menu bar slice — black bar containing icon + percentage */}
              <div style={{ position: 'relative' }}>
                <div aria-hidden style={{
                  position: 'absolute', inset: -22, borderRadius: 38,
                  background: `radial-gradient(circle, ${it.color}33 0%, transparent 65%)`,
                  filter: 'blur(14px)',
                }}/>
                <div style={{
                  position: 'relative',
                  width: 320, height: 88, borderRadius: 22,
                  // background: 'rgba(28,28,30,0.92)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: 18,
                  // boxShadow: `0 20px 50px ${it.color}24, 0 1px 0 rgba(255,255,255,0.06) inset`,
                }}>
                  <img src={logoUrl} alt="" style={{
                    width: 54, height: 54, objectFit: 'contain',
                    filter: `drop-shadow(0 0 12px ${it.color}88)`,
                  }} />
                  <div style={{
                    fontFamily: FONT_BODY,
                    fontSize: 38,
                    fontWeight: 700,
                    color: it.color,
                    fontVariantNumeric: 'tabular-nums',
                    letterSpacing: '-0.02em',
                  }}>
                    {it.pct}%
                  </div>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 28, fontWeight: 600, color: C.ink, letterSpacing: '-0.02em' }}>{it.title}</div>
                <div style={{ fontSize: 17, color: C.ink2, marginTop: 4 }}>{it.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Popover UI — mirrors research/screenshots/tray.png pixel-for-pixel:
// dark glass surface, "AT LIMIT" hero with red glow bar, OTHER QUOTAS list
// with colored progress bars, SUBSCRIPTION block, and footer actions row.
// Used in scenes 9, 10.
// ════════════════════════════════════════════════════════════════════════════

// Dark palette local to the popover.
const D = {
  bg:       '#1B1B1F',
  bgDeep:   '#141417',
  divider:  'rgba(255,255,255,0.06)',
  rowHover: 'rgba(255,255,255,0.04)',
  textHi:   '#FFFFFF',
  textMid:  'rgba(255,255,255,0.72)',
  textLo:   'rgba(255,255,255,0.42)',
  textCap:  'rgba(255,255,255,0.32)',
  trackBg:  'rgba(255,255,255,0.08)',
  redDeep:  '#E94E3A',
  amberLo:  '#E0B028',
};

// ── AtLimitCard ─────────────────────────────────────────────────────────────
// The hero red-glow card lives both inside the popover (Scene 9, morphP=0)
// and standalone as a macro hero (Scene 10, morphP=1). All of its dimensions
// — padding, radius, font sizes, bar height, spacing — lerp between the two
// states based on morphP, so it can physically morph from one form to the
// other during the Scene 9 → Scene 10 transition.
function AtLimitCard({
  eyebrow = 'AT LIMIT',
  pct = 100,
  label = 'Credits',
  used = '50k used',
  total = 'of 50k',
  morphP = 0,             // 0 = popover-card; 1 = macro hero
  highlightTopRow = false,
  highlightPulse = 0,
  numGlow = 0,            // extra red glow on the number (Scene 10 heartbeat)
  barGlow = 0,            // extra glow on the bar
}) {
  const lerp = (a, b) => a + (b - a) * morphP;

  const eyebrowFs    = lerp(11, 18);
  const eyebrowLs    = lerp(0.14, 0.22);
  const numberFs     = lerp(38, 220);
  const numberLs     = lerp(-0.03, -0.04);
  const labelFs      = lerp(17, 64);
  const usedTotalFs  = lerp(11.5, 22);
  const padTop       = lerp(16, 80);
  const padSide      = lerp(18, 96);
  const radius       = lerp(12, 32);
  const barH         = lerp(6, 14);
  const barRadius    = lerp(4, 8);
  const gapNum       = lerp(10, 28);
  const mtRow        = lerp(4, 12);
  const mtBar        = lerp(12, 56);
  const mtUsed       = lerp(8, 18);
  const shadowGlow   = lerp(0, 140);
  const shadowDrop   = lerp(0, 60);
  const eyebrowAlpha = lerp(0.42, 0.55);
  const labelAlpha   = lerp(0.72, 0.70);
  const usedAlpha    = lerp(0.42, 0.50);
  const borderAlpha  = lerp(0.18, 0.22);

  return (
    <div style={{
      padding: `${padTop}px ${padSide}px ${padTop}px`,
      borderRadius: radius,
      background: `
        radial-gradient(110% 80% at 0% 0%, rgba(255,77,77,0.18) 0%, transparent 65%),
        rgba(255,77,77,0.08)
      `,
      border: `1px solid rgba(255,77,77,${borderAlpha.toFixed(3)})`,
      position: 'relative',
      boxShadow: morphP > 0
        ? `0 ${shadowDrop.toFixed(0)}px ${shadowGlow.toFixed(0)}px rgba(255,77,77,0.20), 0 0 0 1px rgba(255,255,255,0.04) inset, 0 1px 0 rgba(255,255,255,0.08) inset`
        : (highlightTopRow
            ? `0 0 0 ${(1 + highlightPulse * 2).toFixed(1)}px rgba(255,77,77,${(0.25 + highlightPulse * 0.55).toFixed(2)}), 0 0 ${(12 + highlightPulse * 20).toFixed(0)}px rgba(255,77,77,0.4)`
            : 'none'),
      transition: highlightTopRow ? 'box-shadow 180ms' : 'none',
    }}>
      <div style={{
        fontSize: eyebrowFs,
        fontWeight: 700,
        color: `rgba(255,255,255,${eyebrowAlpha.toFixed(3)})`,
        letterSpacing: `${eyebrowLs.toFixed(3)}em`,
      }}>{eyebrow}</div>

      <div style={{
        display: 'flex', alignItems: 'baseline', gap: gapNum, marginTop: mtRow,
      }}>
        <div style={{
          fontSize: numberFs, fontWeight: 700, color: '#fff',
          letterSpacing: `${numberLs.toFixed(3)}em`, lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
          textShadow: numGlow > 0
            ? `0 0 ${(40 * numGlow).toFixed(0)}px rgba(255,77,77,${(0.6 * numGlow).toFixed(3)})`
            : 'none',
        }}>{pct}%</div>
        <div style={{
          fontSize: labelFs, fontWeight: 500,
          color: `rgba(255,255,255,${labelAlpha.toFixed(3)})`,
          letterSpacing: morphP > 0.5 ? '-0.025em' : '0em',
        }}>{label}</div>
      </div>

      <div style={{
        marginTop: mtBar, height: barH, borderRadius: barRadius,
        background: 'rgba(0,0,0,0.45)', overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', width: `${pct}%`,
          background: 'linear-gradient(90deg, #FF6B4A 0%, #E94E3A 100%)',
          borderRadius: barRadius,
          boxShadow: `0 0 ${(12 + barGlow * 20).toFixed(0)}px rgba(255,77,77,0.55)`,
        }}/>
      </div>

      <div style={{
        display: 'flex', justifyContent: 'space-between', marginTop: mtUsed,
        fontSize: usedTotalFs, color: `rgba(255,255,255,${usedAlpha.toFixed(3)})`,
      }}>
        <span>{used}</span>
        <span>{total}</span>
      </div>
    </div>
  );
}

function CreditPopover({
  orgName = 'Northwind Studio',
  plan = 'Professional (Yearly)',
  hero = {
    eyebrow: 'AT LIMIT',
    pct: 100,
    label: 'Credits',
    used: '50k used',
    total: 'of 50k',
    color: '#FF4D4D',
  },
  quotas = [
    { label: 'Voice Credits',    used: '19.6K', total: '/ 25K',  color: '#E0B028', barPct: 78, icon: 'phone' },
    { label: 'Campaign Credits', used:  '8.5K', total: '/ 10K',  color: '#E0B028', barPct: 85, icon: 'mega'  },
    { label: 'Chatbots',         used:   '24',  total: '/ 30',   color: '#E0B028', barPct: 80, icon: 'bot'   },
    { label: 'Team Members',     used:    '7',  total: '/ 10',   color: '#22C55E', barPct: 70, icon: 'team'  },
    { label: 'Documents',        used:  '142',  total: '/ 500',  color: '#22C55E', barPct: 28, icon: 'doc'   },
    { label: 'Webpages',         used:  '920',  total: '/ 5K',   color: '#22C55E', barPct: 18, icon: 'web'   },
  ],
  subscription = {
    plan:   'Professional (Yearly)',
    status: 'Active',
    next:   '12 Mar 2026, 10:30',
  },
  actions = [
    { label: 'Open Dashboard', shortcut: '⌘ R',  icon: 'grid'    },
    { label: 'Manage Billing', shortcut: '',     icon: 'card'    },
    { label: 'Refresh',        shortcut: '⌘ R',  icon: 'refresh' },
    { label: 'Settings…',      shortcut: '⌘ ,',  icon: 'gear'    },
    { label: 'Quit',           shortcut: '⌘ Q',  icon: 'quit',     destructive: true },
  ],
  width = 380,
  showRowsFrom = 0,    // sprite-local time to start staggering rows in
  lt = 0,
  hideHero = false,    // when true, suppress the AT LIMIT card (so it can be
                       // rendered separately for the Scene 9 → Scene 10 morph)
  highlightTopRow = false,
  highlightPulse = 0,
}) {
  return (
    <div style={{
      width,
      background: `
        radial-gradient(120% 80% at 50% -10%, rgba(255,77,77,0.18) 0%, transparent 55%),
        ${D.bg}
      `,
      borderRadius: 14,
      border: '1px solid rgba(255,255,255,0.08)',
      boxShadow:
        '0 30px 70px rgba(0,0,0,0.55), 0 0 0 0.5px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.08) inset',
      overflow: 'hidden',
      position: 'relative',
      fontFamily: FONT_BODY,
      color: D.textHi,
    }}>
      {/* Pointer triangle */}
      {/* <div aria-hidden style={{
        position: 'absolute', top: -7, left: 24, width: 14, height: 14,
        background: D.bg, transform: 'rotate(45deg)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        borderLeft: '1px solid rgba(255,255,255,0.08)',
      }}/> */}

      {/* ── Header — org switcher ───────────────────────────────────────── */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '16px 18px',
      }}>
        <img src={logoUrl} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 15, fontWeight: 600, color: D.textHi,
            letterSpacing: '-0.005em', whiteSpace: 'nowrap', overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>{orgName}</div>
          <div style={{ fontSize: 12, color: D.textLo, marginTop: 1 }}>{plan}</div>
        </div>
        <span style={{ color: D.textLo, fontSize: 12 }}></span>
      </div>

      {/* ── AT LIMIT hero card ──────────────────────────────────────────── */}
      {/* When hideHero is true, we still render the card at opacity 0 so the
          rest of the popover keeps its layout. The morphing card is rendered
          separately by the scene during the Scene 9 → Scene 10 transition. */}
      <div style={{ margin: '0 14px 14px', opacity: hideHero ? 0 : 1 }} aria-hidden={hideHero}>
        <AtLimitCard
          eyebrow={hero.eyebrow}
          pct={hero.pct}
          label={hero.label}
          used={hero.used}
          total={hero.total}
          morphP={0}
          highlightTopRow={highlightTopRow}
          highlightPulse={highlightPulse}
        />
      </div>

      {/* ── OTHER QUOTAS section ────────────────────────────────────────── */}
      <div style={{ padding: '0 18px 4px' }}>
        <div style={{
          fontSize: 10.5, fontWeight: 700, color: D.textLo,
          letterSpacing: '0.14em', marginBottom: 4,
        }}>OTHER QUOTAS</div>
        {quotas.map((q, i) => {
          const delay = showRowsFrom + i * 0.08;
          const rs = fadeRise(lt, delay, 0.42, 8);
          return (
            <div key={q.label} style={{
              padding: '10px 0',
              // borderTop: i === 0 ? 'none' : `1px solid ${D.divider}`,
              ...rs,
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: D.textHi }}>
                  {q.label}
                </div>
                <div style={{
                  fontFamily: FONT_BODY, fontVariantNumeric: 'tabular-nums',
                  fontSize: 13, color: D.textMid,
                }}>
                  <span style={{ color: D.textHi, fontWeight: 600 }}>{q.used}</span>
                  <span style={{ marginLeft: 4 }}>{q.total}</span>
                </div>
              </div>
              {q.barPct > 0 && (
                <div style={{
                  marginTop: 6, height: 2, borderRadius: 2,
                  background: D.trackBg, overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%', width: `${Math.min(100, q.barPct)}%`,
                    background: q.color,
                    boxShadow: `0 0 6px ${q.color}66`,
                    borderRadius: 2,
                    transition: 'width 700ms',
                  }}/>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* ── SUBSCRIPTION section ────────────────────────────────────────── */}
      <div style={{
        padding: '14px 18px 12px',
        borderTop: `1px solid ${D.divider}`,
        marginTop: 10,
      }}>
        <div style={{
          fontSize: 10.5, fontWeight: 700, color: D.textLo,
          letterSpacing: '0.14em', marginBottom: 8,
        }}>SUBSCRIPTION</div>
        {[
          ['Plan', subscription.plan],
          ['Status', subscription.status],
          ['Next payment', subscription.next],
        ].map(([k, v], i) => (
          <div key={k} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            padding: '6px 0',
            fontSize: 13,
          }}>
            <span style={{ color: D.textMid }}>{k}</span>
            <span style={{ color: D.textHi, fontWeight: 500 }}>{v}</span>
          </div>
        ))}
      </div>

      {/* ── Footer actions ──────────────────────────────────────────────── */}
      <div style={{
        borderTop: `1px solid ${D.divider}`,
        background: D.bgDeep,
        padding: '6px 8px 8px',
      }}>
        {actions.map((a, i) => (
          <div key={a.label} style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '8px 10px',
            borderRadius: 6,
            background: i === 0 ? D.rowHover : 'transparent',
            color: a.destructive ? '#FF6B5A' : D.textHi,
          }}>
            <ActionIcon kind={a.icon} color={a.destructive ? '#FF6B5A' : D.textMid} />
            <span style={{ flex: 1, fontSize: 13, fontWeight: 500 }}>{a.label}</span>
            {a.shortcut && (
              <span style={{
                fontSize: 11, color: D.textLo, fontVariantNumeric: 'tabular-nums',
                letterSpacing: '0.04em',
              }}>{a.shortcut}</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ActionIcon({ kind, color = 'currentColor', size = 14 }) {
  const s = { width: size, height: size };
  if (kind === 'grid') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <rect x="2" y="2" width="5" height="5" rx="1" stroke={color} strokeWidth="1.4"/>
      <rect x="9" y="2" width="5" height="5" rx="1" stroke={color} strokeWidth="1.4"/>
      <rect x="2" y="9" width="5" height="5" rx="1" stroke={color} strokeWidth="1.4"/>
      <rect x="9" y="9" width="5" height="5" rx="1" stroke={color} strokeWidth="1.4"/>
    </svg>
  );
  if (kind === 'card') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" stroke={color} strokeWidth="1.4"/>
      <path d="M2 6.5h12" stroke={color} strokeWidth="1.4"/>
    </svg>
  );
  if (kind === 'refresh') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <path d="M13 8a5 5 0 1 1-1.5-3.55" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M13 2v3h-3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
  if (kind === 'gear') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <circle cx="8" cy="8" r="2.2" stroke={color} strokeWidth="1.4"/>
      <path d="M8 1.5v2.4M8 12.1v2.4M14.5 8h-2.4M3.9 8H1.5M12.6 3.4l-1.7 1.7M5.1 10.9l-1.7 1.7M12.6 12.6l-1.7-1.7M5.1 5.1L3.4 3.4"
        stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
    </svg>
  );
  if (kind === 'quit') return (
    <svg viewBox="0 0 16 16" style={s} fill="none">
      <path d="M10 4V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-1" stroke={color} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M14 8H6m8 0l-3-3m3 3l-3 3" stroke={color} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
  return null;
}

// Cursor with click pulse — used to simulate the "one click" moment.
function ClickCursor({ x, y, clickAt = 0.0, appearAt = 0.0, lt = 0 }) {
  const opacity = clamp((lt - appearAt) / 0.3, 0, 1);
  const dt = lt - clickAt;
  const press = dt > 0 && dt < 0.3 ? (dt < 0.1 ? 1 - dt * 2.2 : 0.78 + (dt - 0.1) * 1.1) : 1;
  const ringP = dt > 0 && dt < 0.5 ? clamp(dt / 0.5, 0, 1) : 0;
  return (
    <div style={{
      position: 'absolute', left: x, top: y,
      width: 32, height: 38, opacity,
      pointerEvents: 'none',
      transform: `scale(${press.toFixed(3)})`,
      transformOrigin: 'top left',
    }}>
      {ringP > 0 && (
        <div style={{
          position: 'absolute', left: -20, top: -10,
          width: 60, height: 60, borderRadius: '50%',
          border: `2px solid ${C.orange}`,
          opacity: 1 - ringP,
          transform: `scale(${(0.5 + ringP * 1.0).toFixed(3)})`,
        }}/>
      )}
      <svg viewBox="0 0 24 30" width="24" height="30" style={{ filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }}>
        <path d="M2 1 L2 22 L8 18 L11 26 L15 24 L12 16 L19 16 Z"
          fill="#fff" stroke="#0F172A" strokeWidth="1.4" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 9 — One Click → Full Overview (49 → 58s, 9s)
// VO: "One click shows your full YourGPT usage — credits, voice credits,
//      campaigns, chatbots, documents, webpages, and team limits."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_OneClick() {
  const { localTime: lt } = useSprite();

  // ── Hero Popover, Magazine Spread ───────────────────────────────────────
  // Left half: the popover, scaled to display size, the real protagonist.
  // Right half: editorial typography. A thin orange thread connects them at
  // the top of the frame, implying the menu bar click without a literal cursor.
  //
  // The final 1.5s is a SHARED-ELEMENT TRANSITION into Scene 10: the AT LIMIT
  // card physically lifts out of the popover, scales, and translates to the
  // canvas center, ending in Scene 10's macro state. The Sprite ranges overlap
  // by 0.5s in Animation.jsx so the cross-fade between the two scenes is
  // invisible — the card stays continuously at its macro position.

  // Beat timing
  const TRACE_START      = 0.30;
  const POPOVER_OPEN     = 0.65;
  const HEADLINE_AT      = 1.30;
  const SUBTITLE_AT      = 2.20;
  const TRANSITION_START = 4.90;       // tightened cut — transition starts earlier
  const TRANSITION_DUR   = 1.40;

  const traceP    = ease(clamp((lt - TRACE_START)  / 0.45, 0, 1));
  const popOp     = ease(clamp((lt - POPOVER_OPEN) / 0.35, 0, 1));
  const popScale  = 0.93 + 0.07 * Easing.easeOutCubic(clamp((lt - POPOVER_OPEN) / 0.6, 0, 1));

  // Transition progress
  const morphP    = Easing.easeInOutCubic(clamp((lt - TRANSITION_START) / TRANSITION_DUR, 0, 1));
  // Popover dissolves faster than the card morphs so the card is left
  // standing alone as it grows.
  const dissolveP = ease(clamp((lt - TRANSITION_START) / 0.55, 0, 1));
  const popOpFinal = popOp * (1 - dissolveP);
  const typoOp = 1 - dissolveP;
  const inTransition = lt > TRANSITION_START - 0.02;

  // Popover anchor (left half).
  const POP_X = 540;
  const POP_Y = 110;

  // Morph endpoints — card center + outer width
  // Start: position of AT LIMIT card inside the popover at rest.
  // End:   Scene 10's macro position at canvas center.
  const startCx = POP_X + 420 / 2;        // = 750
  const startCy = POP_Y + 60 + 170 / 2;   // = 245 (header + half hero card height)
  const startW  = 420 - 28;               // = 392 (popover width minus margins)
  const endCx   = 960;                    // canvas center
  const endCy   = 540;                    // canvas vertical center
  const endW    = 1100;                   // macro width

  const cardCx = startCx + (endCx - startCx) * morphP;
  const cardCy = startCy + (endCy - startCy) * morphP;
  const cardW  = startW  + (endW  - startW)  * morphP;

  // Headline words for stagger.
  const hwords1 = ['Everything.'];
  const hwords2 = ['Always', 'at', 'hand.'];

  return (
    <SceneRoot bg="#1A1418" atmosphere={false}>
      {/* Ambient warm-dark backdrop with a soft orange spotlight from above */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(45% 60% at 28% -5%, rgba(255,138,76,0.18) 0%, transparent 65%),
          radial-gradient(50% 60% at 100% 100%, rgba(255,77,77,0.06) 0%, transparent 65%),
          linear-gradient(180deg, #221A1F 0%, #100C12 100%)
        `,
      }}/>

      {/* Faint grain */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        opacity: 0.05,
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)',
        backgroundSize: '3px 3px',
        pointerEvents: 'none',
      }}/>

      {/* Thin orange trace from top of frame down to popover pointer */}
      <svg
        width="1920" height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <linearGradient id="oc-trace" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={C.orange} stopOpacity="0"/>
            <stop offset="100%" stopColor={C.orange} stopOpacity="1"/>
          </linearGradient>
        </defs>
        {traceP > 0 && (
          <line
            x1={POP_X + 24} y1={0}
            x2={POP_X + 24} y2={POP_Y * traceP}
            stroke="url(#oc-trace)"
            strokeWidth="1.6"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 ${(6 * traceP).toFixed(0)}px rgba(255,138,76,0.6))` }}
          />
        )}
      </svg>

      {/* Echo ring at the trace's origin — sells the "click" beat */}
      {(() => {
        const ringP = ease(clamp((lt - TRACE_START - 0.05) / 0.5, 0, 1));
        if (ringP <= 0 || ringP >= 1) return null;
        return (
          <div aria-hidden style={{
            position: 'absolute',
            left: POP_X + 24, top: 6,
            width: 2, height: 2,
            transform: `translate(-50%, -50%) scale(${(ringP * 32).toFixed(0)})`,
            borderRadius: '50%',
            border: `1.5px solid rgba(255,138,76,${(1 - ringP).toFixed(2)})`,
            pointerEvents: 'none',
          }}/>
        );
      })()}

      {/* Popover — anchored left half. Fades + hideHero during transition. */}
      <div style={{
        position: 'absolute',
        left: POP_X, top: POP_Y,
        opacity: popOpFinal,
        transform: `scale(${popScale.toFixed(3)})`,
        transformOrigin: 'top center',
        filter: popOpFinal < 0.95 ? `blur(${((1 - popOpFinal) * 3).toFixed(2)}px)` : 'none',
      }}>
        <CreditPopover
          lt={lt - POPOVER_OPEN}
          showRowsFrom={0.5}
          width={420}
          hideHero={inTransition}
        />
      </div>

      {/* Morphing AT LIMIT card — overlays the popover, lifts out and grows
          into Scene 10's macro state during the transition window. */}
      {inTransition && (
        <div style={{
          position: 'absolute',
          left: cardCx, top: cardCy,
          transform: 'translate(-50%, -50%)',
          width: cardW,
          zIndex: 5,
          willChange: 'left, top, width',
        }}>
          <AtLimitCard
            eyebrow="AT LIMIT"
            pct={100}
            label="Credits"
            used="50k used"
            total="of 50k"
            morphP={morphP}
          />
        </div>
      )}

      {/* Editorial typography — right half. Dissolves during transition. */}
      <div style={{
        position: 'absolute',
        left: 1040, top: 0, bottom: 0, right: 100,
        display: 'flex', flexDirection: 'column',
        justifyContent: 'center',
        gap: 32,
        opacity: typoOp,
      }}>
        {/* Eyebrow */}
        <div style={{ ...fadeRise(lt, 0.85, 0.5) }}>
          <Eyebrow color={C.orange}>One click</Eyebrow>
        </div>

        {/* Two-line editorial headline */}
        <div style={{
          fontSize: 108,
          fontWeight: 600,
          letterSpacing: '-0.045em',
          lineHeight: 1.0,
          color: '#FAF8F5',
          fontFamily: FONT,
        }}>
          {hwords1.map((w, i) => {
            const p = ease(clamp((lt - HEADLINE_AT - i * 0.1) / 0.55, 0, 1));
            return (
              <div key={w} style={{
                opacity: p,
                transform: `translateY(${((1 - p) * 20).toFixed(1)}px)`,
                filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
                color: C.orange,
              }}>{w}</div>
            );
          })}
          <div style={{ display: 'flex', gap: 18 }}>
            {hwords2.map((w, i) => {
              const p = ease(clamp((lt - HEADLINE_AT - 0.4 - i * 0.08) / 0.5, 0, 1));
              return (
                <span key={w} style={{
                  opacity: p,
                  transform: `translateY(${((1 - p) * 20).toFixed(1)}px)`,
                  filter: `blur(${((1 - p) * 8).toFixed(1)}px)`,
                  display: 'inline-block',
                }}>{w}</span>
              );
            })}
          </div>
        </div>

        {/* Quota list */}
        <div style={{
          ...fadeRise(lt, SUBTITLE_AT, 0.55, 14),
          fontSize: 21,
          color: 'rgba(255,255,255,0.62)',
          letterSpacing: '0.005em',
          lineHeight: 1.7,
          maxWidth: 620,
        }}>
          Credits. Voice. Campaigns.<br/>
          Chatbots. Documents.<br/>
          Webpages. Team Members.
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 10 — Highest risk shown first (58 → 63s, 5s)
// VO: "The highest-risk usage is shown first, so you instantly know what
//      needs attention."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_RiskFirst() {
  const { localTime: lt } = useSprite();

  // ── Macro on AT LIMIT ───────────────────────────────────────────────────
  // The AT LIMIT card is already at its macro position when Scene 10 opens —
  // it morphed into place during Scene 9's transition phase. The Sprite
  // ranges overlap by 0.5s in Animation.jsx so the cross-fade between scenes
  // is invisible: viewer sees the card stay continuously at its macro state.
  //
  // What this scene adds beyond Scene 9's handoff: bokeh chips of the
  // surrounding quotas fade in, the bar/number begins its heartbeat, and
  // the caption rises beneath.

  // Beat timing
  const PULSE_IN    = 0.85;   // the red bar begins to throb
  const CAPTION_IN  = 1.40;

  // Slow heartbeat on the percentage + bar.
  const beat = lt > PULSE_IN ? 0.5 + 0.5 * Math.sin((lt - PULSE_IN) * Math.PI * 1.4) : 0;
  const numGlow = 0.4 + 0.6 * beat;
  const barGlow = beat;          // 0..1 added on top of the AtLimitCard's base glow

  // Bokeh fades in over the first 0.5s — chips of the dissolved popover.
  const bokehP = ease(clamp(lt / 0.5, 0, 1));

  return (
    <SceneRoot bg="#160C0E" atmosphere={false}>
      {/* Ambient warm-dark backdrop with a red spotlight from below */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(50% 60% at 50% 110%, rgba(255,77,77,0.22) 0%, transparent 65%),
          radial-gradient(40% 50% at 50% 0%, rgba(255,77,77,0.10) 0%, transparent 65%),
          linear-gradient(180deg, #1F1015 0%, #0E080A 100%)
        `,
      }}/>

      {/* Bokeh — soft blurred chips of the surrounding quota rows */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        opacity: 0.18 * bokehP,
        filter: 'blur(28px)',
      }}>
        {[
          { left: 220, top:  240, w: 360, h: 72, c: 'rgba(255,77,77,0.7)' },
          { left: 1380, top: 280, w: 360, h: 72, c: 'rgba(255,77,77,0.5)' },
          { left: 180, top:  720, w: 320, h: 64, c: 'rgba(255,138,76,0.5)' },
          { left: 1420, top: 760, w: 320, h: 64, c: 'rgba(255,138,76,0.4)' },
          { left: 760, top:  900, w: 400, h: 72, c: 'rgba(34,197,94,0.35)' },
        ].map((b, i) => (
          <div key={i} style={{
            position: 'absolute',
            left: b.left, top: b.top, width: b.w, height: b.h,
            borderRadius: 18, background: b.c,
          }}/>
        ))}
      </div>

      {/* Macro AT LIMIT card — already at macro state from Scene 9 handoff */}
      <div style={{
        position: 'absolute',
        left: 960, top: 540,
        transform: 'translate(-50%, -50%)',
        width: 1100,
      }}>
        <AtLimitCard
          eyebrow="AT LIMIT"
          pct={100}
          label="Credits"
          used="50k used"
          total="of 50k"
          morphP={1}
          numGlow={numGlow}
          barGlow={barGlow}
        />
      </div>

      {/* Subtle caption beneath card */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, bottom: 70,
        textAlign: 'center',
        opacity: ease(clamp((lt - CAPTION_IN) / 0.55, 0, 1)),
        transform: `translateY(${((1 - ease(clamp((lt - CAPTION_IN) / 0.55, 0, 1))) * 8).toFixed(1)}px)`,
      }}>
        <div style={{
          fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,0.78)',
          letterSpacing: '-0.005em',
        }}>
          Highest risk. <span style={{ color: 'rgba(255,255,255,0.4)' }}>Pinned to the top.</span>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 11 — Smart Notifications at 80/95/100 (63 → 71s, 8s)
// VO: "And when something reaches 80%, 95%, or 100%, you get a native macOS
//      notification."
// ════════════════════════════════════════════════════════════════════════════
// Dark macOS notification — matches research/screenshots/notifications.png.
// The actual app fires these natively; title is "Default" (or org name when
// multi-org), body is the alert message, time string sits top-right.
function MacNotification({ title = 'Default', body, time = 'now', lt, delay }) {
  const p = ease(clamp((lt - delay) / 0.55, 0, 1));
  return (
    <div style={{
      width: 380,
      background: 'rgba(36,36,40,0.86)',
      backdropFilter: 'blur(36px) saturate(1.6)',
      WebkitBackdropFilter: 'blur(36px) saturate(1.6)',
      border: '1px solid rgba(255,255,255,0.06)',
      borderRadius: 14,
      boxShadow:
        '0 24px 50px rgba(0,0,0,0.45), 0 0 0 0.5px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.06) inset',
      padding: '12px 14px',
      display: 'flex', alignItems: 'flex-start', gap: 11,
      opacity: p,
      transform: `translateX(${(1 - p) * 90}px)`,
      fontFamily: FONT_BODY,
      color: '#fff',
    }}>
      {/* App icon — same logo glyph as the menubar */}
      <div style={{
        width: 38, height: 38, borderRadius: 9,
        background: '#0F172A',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, position: 'relative',
        boxShadow: '0 2px 6px rgba(0,0,0,0.4), 0 0 0 0.5px rgba(255,255,255,0.06) inset',
      }}>
        <img src={logoUrl} alt="" style={{ width: 28, height: 28, objectFit: 'contain' }} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 }}>
          <div style={{
            fontSize: 13, fontWeight: 700, color: '#fff', letterSpacing: '-0.005em',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>{title}</div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.42)', flexShrink: 0 }}>{time}</div>
        </div>
        <div style={{
          fontSize: 13, color: 'rgba(255,255,255,0.92)',
          marginTop: 3, lineHeight: 1.35, fontWeight: 500,
        }}>{body}</div>
      </div>
    </div>
  );
}

export function Scene_Notifications() {
  const { localTime: lt } = useSprite();

  // ── Threshold Rhythm ────────────────────────────────────────────────────
  // Three rows. Each row pairs a giant typographic percentage (80, 95, 100)
  // with its native macOS notification card on the right. The rows cascade
  // in with vertical rhythm; the final "100%" lands in red, slightly larger
  // than the others, to feel like the critical bell-ring of the sequence.

  const rows = [
    { pct: 80,  color: C.amber, body: 'Voice Credits at 80%. Approaching limit. Upgrade.',           delay: 0.40 },
    { pct: 95,  color: C.red,   body: 'Voice Credits at 95%. 2,500 remaining.',                      delay: 1.10 },
    { pct: 100, color: C.red,   body: 'Chatbots at 100%. Chatbot limit reached. Upgrade to add more.', delay: 1.80 },
  ];

  const ROW_GAP = 200;
  const TOP = 220;

  return (
    <SceneRoot bg="#171318" atmosphere={false}>
      {/* Ambient backdrop — a slow vertical falloff with a warm wash from top */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(60% 50% at 50% -10%, rgba(255,138,76,0.10) 0%, transparent 65%),
          linear-gradient(180deg, #1F1A20 0%, #0F0B12 100%)
        `,
      }}/>

      {/* Faint grain */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        opacity: 0.05,
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.4) 1px, transparent 1px)',
        backgroundSize: '3px 3px',
      }}/>

      {/* Eyebrow at top */}
      <div style={{
        position: 'absolute', top: 100, left: 0, right: 0,
        textAlign: 'center',
        ...fadeRise(lt, 0, 0.5),
      }}>
        <Eyebrow color="rgba(255,255,255,0.5)">Native macOS notifications</Eyebrow>
      </div>

      {/* Three threshold rows */}
      {rows.map((r, i) => {
        const rowP = ease(clamp((lt - r.delay) / 0.55, 0, 1));
        const numP = ease(clamp((lt - r.delay - 0.1) / 0.6, 0, 1));
        const y = TOP + i * ROW_GAP;
        const isCritical = r.pct === 100;
        // Heartbeat on the 100% row.
        const beat = isCritical && lt > r.delay + 0.5
          ? 0.5 + 0.5 * Math.sin((lt - r.delay - 0.5) * Math.PI * 1.6)
          : 0;

        return (
          <div key={r.pct} style={{
            position: 'absolute',
            left: 0, right: 0, top: y, height: 180,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 80,
            opacity: rowP,
            transform: `translateY(${((1 - rowP) * 30).toFixed(1)}px)`,
          }}>
            {/* Giant percentage on left */}
            <div style={{
              width: 500, textAlign: 'right',
              fontFamily: FONT,
              fontSize: isCritical ? 200 : 160,
              fontWeight: 700,
              color: r.color,
              fontVariantNumeric: 'tabular-nums',
              letterSpacing: '-0.04em',
              lineHeight: 1.0,
              opacity: numP,
              filter: `blur(${((1 - numP) * 12).toFixed(1)}px)`,
              textShadow: isCritical
                ? `0 0 ${(30 + beat * 40).toFixed(0)}px rgba(255,77,77,${(0.4 + beat * 0.3).toFixed(3)})`
                : `0 0 ${(20).toFixed(0)}px ${r.color}55`,
              transition: 'text-shadow 200ms',
            }}>
              {r.pct}%
            </div>

            {/* Notification card on right */}
            <div style={{ width: 460 }}>
              <MacNotification
                title="Default"
                body={r.body}
                time="now"
                lt={lt}
                delay={r.delay + 0.25}
              />
            </div>
          </div>
        );
      })}

      {/* Subtle caption at bottom */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, bottom: 60,
        textAlign: 'center',
        ...fadeRise(lt, 3.0, 0.55),    // pulled earlier with the tighter row stagger
      }}>
        <div style={{
          fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,0.72)',
          letterSpacing: '-0.005em',
        }}>
          You hear it <span style={{ color: C.orange }}>before</span> it breaks.
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 12 — Works across apps (71 → 76s, 5s)
// VO: "Even if you're in Figma, on a call, or working in another app."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Anywhere() {
  const { localTime: lt } = useSprite();

  // ── Depth Stack ─────────────────────────────────────────────────────────
  // Abstract: three app surfaces float at different z-depths. The frontmost
  // is sharp, the others fall back into bokeh. The focus PULLS through them
  // (one becomes sharp, then the next). The CreditBar notification persists
  // throughout — top right, sharp on every layer, anchoring the message:
  // wherever you are, it's there.

  // Card style: subtle, abstract glass panels (could be any app).
  // Each card has a different color wash to suggest different contexts.
  const apps = [
    { hue: '#3B5BDB', accent: 'rgba(96,165,250,0.42)' },  // editor blue
    { hue: '#F08C00', accent: 'rgba(255,138,76,0.42)' },  // design orange
    { hue: '#0CA678', accent: 'rgba(34,197,94,0.42)' },   // call green
  ];

  // Focus rotation — switches every ~1.6s.
  const focusCycle = 1.6;
  const focusIndex = (lt < 0.6) ? 0 : Math.min(2, Math.floor((lt - 0.6) / focusCycle));

  // Notification timing
  const NOTIF_IN = 0.55;

  return (
    <SceneRoot bg="#0B0A0E" atmosphere={false}>
      {/* Ambient deep backdrop */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(50% 60% at 20% 0%, rgba(96,165,250,0.10) 0%, transparent 60%),
          radial-gradient(50% 60% at 80% 100%, rgba(255,138,76,0.06) 0%, transparent 60%),
          linear-gradient(180deg, #14121A 0%, #060509 100%)
        `,
      }}/>

      {/* App stack — 3 surfaces in depth */}
      {apps.map((a, i) => {
        const isFocus = i === focusIndex;
        const inP = ease(clamp((lt - i * 0.15) / 0.5, 0, 1));
        // Layout: stack diagonally, each shifted further back
        // and to a side, so they read as separate surfaces.
        const positions = [
          { x: 220,  y: 220, w: 920, h: 580, rot: -2 },
          { x: 540,  y: 280, w: 920, h: 580, rot:  0 },
          { x: 820,  y: 220, w: 920, h: 580, rot:  2 },
        ];
        const pos = positions[i];
        const scale = isFocus ? 1.0 : 0.92;
        const blurPx = isFocus ? 0 : 14;
        const op = isFocus ? 0.98 : 0.55;

        return (
          <div key={i} style={{
            position: 'absolute',
            left: pos.x, top: pos.y, width: pos.w, height: pos.h,
            transform: `rotate(${pos.rot}deg) scale(${scale.toFixed(3)})`,
            transformOrigin: 'center',
            opacity: inP * op,
            filter: `blur(${blurPx}px)`,
            transition: 'all 600ms cubic-bezier(0.4,0,0.2,1)',
            zIndex: isFocus ? 3 : (i === focusIndex - 1 || i === focusIndex + 1 ? 2 : 1),
          }}>
            <div style={{
              width: '100%', height: '100%',
              borderRadius: 24,
              background: `
                radial-gradient(60% 80% at 0% 0%, ${a.accent} 0%, transparent 60%),
                rgba(26,24,30,0.86)
              `,
              border: '1px solid rgba(255,255,255,0.06)',
              boxShadow: '0 40px 80px rgba(0,0,0,0.45), 0 1px 0 rgba(255,255,255,0.04) inset',
              padding: 36,
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Window controls */}
              <div style={{ display: 'flex', gap: 8 }}>
                {['#FF5F57','#FEBC2E','#28C840'].map(c => (
                  <span key={c} style={{ width: 12, height: 12, borderRadius: '50%', background: c }}/>
                ))}
              </div>
              {/* Abstract content shapes */}
              <div style={{
                marginTop: 36,
                display: 'flex', flexDirection: 'column', gap: 16,
              }}>
                <div style={{ width: '40%', height: 14, borderRadius: 4, background: 'rgba(255,255,255,0.10)' }}/>
                <div style={{ width: '70%', height: 10, borderRadius: 4, background: 'rgba(255,255,255,0.07)' }}/>
                <div style={{ width: '55%', height: 10, borderRadius: 4, background: 'rgba(255,255,255,0.07)' }}/>
              </div>
              <div style={{
                marginTop: 40,
                display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16,
              }}>
                {[0,1,2,3,4,5].map(k => (
                  <div key={k} style={{
                    height: 120, borderRadius: 14,
                    background: `linear-gradient(135deg, ${a.hue}22 0%, rgba(255,255,255,0.04) 100%)`,
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}/>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      {/* The notification — sharp on top, sticks around through every focus switch */}
      <div style={{
        position: 'absolute', top: 80, right: 80,
        zIndex: 10,
      }}>
        <MacNotification
          title="Default"
          body="Credits at 100%. Your chatbot can't answer messages."
          time="now"
          lt={lt}
          delay={NOTIF_IN}
        />
      </div>

      {/* Editorial caption at bottom */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, bottom: 80,
        textAlign: 'center',
        ...fadeRise(lt, 1.4, 0.6, 16),
      }}>
        <div style={{
          ...fadeRise(lt, 1.4, 0.55, 16),
        }}>
          <Eyebrow color={C.orange}>Anywhere you are</Eyebrow>
        </div>
        <div style={{
          marginTop: 20,
          fontSize: 78, fontWeight: 600, letterSpacing: '-0.04em',
          lineHeight: 1.0, color: '#FAF8F5',
          ...fadeRise(lt, 1.65, 0.6, 22),
        }}>
          You'll <span style={{ color: C.orange }}>still know.</span>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 13 — Multi-org aware (76 → 82s, 6s)
// VO: "If you manage multiple organizations, every alert includes the org
//      name, so you know exactly which client is affected."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_MultiOrg() {
  const { localTime: lt } = useSprite();

  // ── Roll Call ───────────────────────────────────────────────────────────
  // Three rows. Each pairs a huge editorial-type org name on the left with
  // its native alert chip on the right. The names cascade in like the
  // credits of a film. The visual rhythm sells "every alert names the
  // client" without spelling it out.

  const orgs = [
    {
      name: 'Acme Inc',
      body: 'Credits at 100%. Chatbot disabled.',
      tint: '#FF6B5A',
      delay: 0.40,
    },
    {
      name: 'Globex Corp',
      body: 'Voice Credits at 95%. 2,500 remaining.',
      tint: '#FFB347',
      delay: 1.20,
    },
    {
      name: 'Stark Industries',
      body: 'Campaigns at 80%. Approaching limit.',
      tint: '#FACC15',
      delay: 2.00,
    },
  ];

  const ROW_GAP = 200;
  const TOP = 260;

  return (
    <SceneRoot bg="#191317" atmosphere={false}>
      {/* Ambient warm-dark backdrop */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: `
          radial-gradient(50% 60% at 30% 0%, rgba(255,138,76,0.12) 0%, transparent 65%),
          radial-gradient(50% 60% at 90% 100%, rgba(255,77,77,0.06) 0%, transparent 65%),
          linear-gradient(180deg, #211A1F 0%, #110B11 100%)
        `,
      }}/>

      {/* Eyebrow */}
      <div style={{
        position: 'absolute', top: 100, left: 0, right: 0,
        textAlign: 'center',
        ...fadeRise(lt, 0, 0.5),
      }}>
        <Eyebrow color="rgba(255,255,255,0.5)">Every alert names the client</Eyebrow>
      </div>

      {/* Vertical hairline divider running through the rows */}
      <div aria-hidden style={{
        position: 'absolute', left: 960, top: TOP - 20,
        width: 1, height: ROW_GAP * 3 + 40,
        background: 'linear-gradient(180deg, transparent 0%, rgba(255,138,76,0.20) 15%, rgba(255,138,76,0.20) 85%, transparent 100%)',
        opacity: ease(clamp((lt - 0.2) / 0.6, 0, 1)),
      }}/>

      {/* Three org rows */}
      {orgs.map((o, i) => {
        const p = ease(clamp((lt - o.delay) / 0.55, 0, 1));
        const nameP = ease(clamp((lt - o.delay - 0.05) / 0.6, 0, 1));
        const y = TOP + i * ROW_GAP;

        return (
          <React.Fragment key={o.name}>
            {/* Left: huge org name */}
            <div style={{
              position: 'absolute',
              left: 100, top: y + 20, width: 800,
              textAlign: 'right',
              opacity: nameP,
              transform: `translateX(${((1 - nameP) * -40).toFixed(1)}px)`,
              filter: `blur(${((1 - nameP) * 10).toFixed(1)}px)`,
            }}>
              <div style={{
                fontFamily: FONT,
                fontSize: 76, fontWeight: 600,
                letterSpacing: '-0.035em',
                color: '#FAF8F5',
                lineHeight: 1.0,
              }}>
                {o.name}
              </div>
              {/* Subtle hint row */}
              <div style={{
                marginTop: 12,
                fontSize: 16, fontWeight: 600,
                letterSpacing: '0.16em', textTransform: 'uppercase',
                color: o.tint,
              }}>
                ALERTING
              </div>
            </div>

            {/* Right: notification chip */}
            <div style={{
              position: 'absolute',
              left: 1020, top: y,
              opacity: p,
              transform: `translateX(${((1 - p) * 40).toFixed(1)}px)`,
            }}>
              <MacNotification
                title={o.name}
                body={o.body}
                time="now"
                lt={lt}
                delay={o.delay + 0.15}
              />
            </div>

            {/* Center connector dot */}
            <div style={{
              position: 'absolute', left: 960, top: y + 56,
              width: 10, height: 10, borderRadius: '50%',
              background: o.tint,
              boxShadow: `0 0 14px ${o.tint}`,
              transform: `translate(-50%, -50%) scale(${p.toFixed(3)})`,
              opacity: p,
            }}/>
          </React.Fragment>
        );
      })}

      {/* Subtle bottom caption */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, bottom: 70,
        textAlign: 'center',
        ...fadeRise(lt, 3.0, 0.55),
      }}>
        <div style={{
          fontSize: 26, fontWeight: 500, color: 'rgba(255,255,255,0.74)',
          letterSpacing: '-0.005em',
        }}>
          Multi-org, <span style={{ color: C.orange }}>by default.</span>
        </div>
      </div>
    </SceneRoot>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene 14 — Outro / End Frame (82 → 89s, 7s)
// VO: "YGPTCreditBar keeps your YourGPT usage visible before anything breaks.
//      Your chatbot's heartbeat, in your menu bar."
// ════════════════════════════════════════════════════════════════════════════
export function Scene_Outro() {
  const { localTime: lt } = useSprite();
  const heartScale = 1 + Math.sin(lt * Math.PI * 1.6) * 0.05;

  return (
    <SceneRoot>
      <MacMenuBar status="green" lt={lt} highlight={lt > 1.2} />

      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: 36,
      }}>
        {/* Three "No" promises */}
        <div style={{ display: 'flex', gap: 28, ...fadeRise(lt, 0.1, 0.5, 14) }}>
          {['No babysitting','No surprises','No silent chatbot'].map((t, i) => (
            <div key={t} style={{
              padding: '10px 22px', borderRadius: 9999,
              background: C.surface, border: `1px solid ${C.border}`,
              fontSize: 18, fontWeight: 500, color: C.ink2,
              boxShadow: '0 8px 24px rgba(15,23,42,0.04)',
              ...fadeRise(lt, 0.2 + i * 0.15, 0.4, 10),
            }}>
              <span style={{ color: C.red, marginRight: 8, fontWeight: 700 }}>✕</span>
              {t}
            </div>
          ))}
        </div>

        <div style={{
          transform: `scale(${heartScale.toFixed(3)})`,
          ...fadeRise(lt, 1.0, 0.6, 20),
        }}>
          <LogoMark size={160} glow />
        </div>

        <div style={{ textAlign: 'center', ...fadeRise(lt, 1.4, 0.55, 22) }}>
          <div style={{
            fontSize: 104, fontWeight: 600,
            letterSpacing: '-0.045em', color: C.ink, lineHeight: 1,
          }}>
            <span style={{ color: C.orange }}>YGPTCreditBar.</span>
          </div>
          <div style={{
            marginTop: 24, fontSize: 32, fontWeight: 500, color: C.ink2,
            lineHeight: 1.3,
          }}>
            Your chatbot's heartbeat,
            <br/>in your menu bar.
          </div>
        </div>

        <div style={{
          ...fadeRise(lt, 2.6, 0.5, 10),
          marginTop: 8,
          fontFamily: FONT_MONO, fontSize: 16, color: C.ink3,
          letterSpacing: '0.04em',
        }}>
          chatbot.yourgpt.ai
        </div>
      </div>
    </SceneRoot>
  );
}
