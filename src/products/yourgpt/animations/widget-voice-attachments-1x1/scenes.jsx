// Widget Voice & Attachments — split-screen Controls + Widget demo.
//
// Layout: left "Controls." panel with three toggles (Allow Attachments,
// Allow Voice Input, Click to hear this message); right side a widget
// chat with a pill composer. As each toggle flips on, its corresponding
// icon appears in the composer and a mini-demo plays in the chat above.
import React from 'react';
import { useSprite, useTimeline, useVideoSourceFps, snapToSourceFrame, Easing, clamp } from '@lib/stage';
import { IntroOutro } from '@shared/components/intro-outro';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';
import { Cursor } from '@shared/components/cursor';
import { CameraRig } from '@shared/components/camera-rig';
import yourgptLogoUrl from '@product/yourgpt/assets/yourgpt-chatbot-symbol-logo.svg';
import voiceShootUrl from './voice-message-shoot.mp4';
import receiptUrl from './receipt.png';
import avatarPriyaUrl from './avatar-emma.jpg';

// ════════════════════════════════════════════════════════════════════════════
// Timing constants — phase boundaries inside the main scene (local seconds
// from MainScene's start). MainScene mounts at stage t=4, runs 50s.
// ════════════════════════════════════════════════════════════════════════════
const PHASE_LAYOUT_IN = 0.0;   // 4.0s stage — layout fades in
const PHASE_T1        = 2.0;   // 6.0s — toggle 1 flips
const PHASE_T1_END    = 18.0;  // 22.0s
const PHASE_T2        = 18.0;  // 22.0s — toggle 2 flips
const PHASE_T2_END    = 34.0;  // 38.0s
const PHASE_T3        = 34.0;  // 38.0s — toggle 3 flips
const PHASE_T3_END    = 50.0;  // 54.0s

// ════════════════════════════════════════════════════════════════════════════
// Tiny easing helpers
// ════════════════════════════════════════════════════════════════════════════
const tween = (t, start, dur, ease = Easing.easeOutCubic) =>
  ease(clamp((t - start) / dur, 0, 1));

// ════════════════════════════════════════════════════════════════════════════
// Inline icons — matches the chatbase aesthetic (mono-line, ~1.6 stroke)
// ════════════════════════════════════════════════════════════════════════════
function Paperclip({ size = 24, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.5 5.5L7.5 12.5C5.84 14.16 5.84 16.84 7.5 18.5C9.16 20.16 11.84 20.16 13.5 18.5L18.5 13.5C20.99 11.01 20.99 6.99 18.5 4.5C16.01 2.01 11.99 2.01 9.5 4.5L5 9C3.34 10.66 3.34 13.34 5 15"
        stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Mic({ size = 22, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="3" width="6" height="12" rx="3" stroke={color} strokeWidth="1.6" />
      <path d="M5 11C5 14.866 8.134 18 12 18C15.866 18 19 14.866 19 11"
        stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M12 18V21M9 21H15"
        stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// Speaker (audio output) — three-bar waveform inside a black disc when active.
function Speaker({ size = 22, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M11 4L6 8H3V16H6L11 20V4Z"
        stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M15.5 8.5C16.5 9.5 17 10.7 17 12C17 13.3 16.5 14.5 15.5 15.5"
        stroke={color} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M18.5 5.5C20.5 7.5 21.5 9.7 21.5 12C21.5 14.3 20.5 16.5 18.5 18.5"
        stroke={color} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

// Up-arrow send button glyph
function ArrowUp({ size = 16, color = '#fff' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5V19M12 5L6 11M12 5L18 11"
        stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Animated soundwave — five vertical bars that breathe with localTime.
function SoundWave({ size = 22, color = '#fff', amplitude = 1, speed = 1, t = 0 }) {
  const bars = [0, 1, 2, 3, 4];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {bars.map((i) => {
        const phase = i * 0.6;
        const wave = (Math.sin(t * speed * 6 + phase) + 1) * 0.5; // 0..1
        const h = (3 + wave * 9) * amplitude;
        const y = 12 - h / 2;
        return (
          <rect
            key={i}
            x={4 + i * 4}
            y={y}
            width="2"
            height={h}
            rx="1"
            fill={color}
          />
        );
      })}
    </svg>
  );
}

// PDF document glyph — red Adobe-style page with "PDF" text.
function PdfDoc({ size = 56 }) {
  const w = size;
  const h = size * 1.2;
  return (
    <svg width={w} height={h} viewBox="0 0 56 68" fill="none" aria-hidden="true">
      <path
        d="M6 4C6 1.79 7.79 0 10 0H38L52 14V62C52 64.21 50.21 66 48 66H10C7.79 66 6 64.21 6 62V4Z"
        fill="#fff" stroke="#E53935" strokeWidth="2.5" />
      <path d="M38 0V14H52" stroke="#E53935" strokeWidth="2.5" strokeLinejoin="round" />
      <path
        d="M16 36 C16 33 17 31 21 31 C25 31 26 32.5 26 35 C26 37.5 25 39 21 39 L19 39 M28 31 V47 H32 C36 47 37 45 37 39 C37 33 36 31 32 31 H28 M40 31 H46 M40 31 V47 M40 39 H44"
        stroke="#E53935" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </svg>
  );
}

// Document chip glyph (small, mono-line) — used inside attachment chip.
function DocGlyph({ size = 26, color = '#888' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z"
        fill="hsl(var(--muted))" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M14 2V8H20" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M8 13H16M8 17H14" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Toggle switch — animated on/off based on `flipAt` (sprite-local seconds).
// ════════════════════════════════════════════════════════════════════════════
function ToggleSwitch({ flipAt, width = 56, height = 32 }) {
  const { localTime } = useSprite();
  const p = Easing.easeOutBack(clamp((localTime - flipAt) / 0.45, 0, 1));
  const knobSize = height - 8;
  const travel = width - knobSize - 8;
  const x = 4 + travel * p;
  const bgOff = 'hsl(240 5% 86%)';
  const bgOn = 'hsl(var(--primary))';
  return (
    <div style={{
      width, height, borderRadius: 999, position: 'relative',
      background: p > 0.5 ? bgOn : bgOff,
      transition: 'background 220ms ease',
      boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.08)',
    }}>
      <div style={{
        position: 'absolute',
        left: x, top: 4,
        width: knobSize, height: knobSize,
        borderRadius: 999,
        background: '#fff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.20), 0 1px 1px rgba(0,0,0,0.06)',
      }} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// ToggleRow — one row in the Controls panel. Card-shell, label + switch.
// ════════════════════════════════════════════════════════════════════════════
function ToggleRow({ label, sublabel, flipAt, highlight = false, fadeIn = 0 }) {
  const { localTime } = useSprite();
  const p = tween(localTime, fadeIn, 0.45, Easing.easeOutCubic);
  const flipped = localTime >= flipAt;
  const glow = highlight && flipped
    ? 1 - clamp((localTime - flipAt) / 1.1, 0, 1) // pulse ring after flip
    : 0;
  return (
    <div style={{
      opacity: p,
      transform: `translateY(${(1 - p) * 12}px)`,
      background: 'hsl(var(--card))',
      border: `1px solid hsl(var(--border))`,
      borderRadius: 18,
      padding: '20px 24px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      gap: 16,
      boxShadow: glow > 0
        ? `0 0 0 ${glow * 4}px hsl(var(--primary) / ${glow * 0.18}), var(--shadow-sm)`
        : 'var(--shadow-xs)',
      willChange: 'box-shadow, transform, opacity',
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <span className="text-body" style={{
          fontWeight: 600,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.01em',
        }}>{label}</span>
        {sublabel && (
          <span className="text-label" style={{
            color: 'hsl(var(--muted-foreground))',
            fontWeight: 500,
          }}>{sublabel}</span>
        )}
      </div>
      <ToggleSwitch flipAt={flipAt} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Composer — pill-shaped input bar at the bottom of the widget. Icons fade
// in at their respective times. Send button is the right-most disc; switches
// from up-arrow → soundwave when voice mode is active.
// ════════════════════════════════════════════════════════════════════════════
function Composer({
  paperclipAt,
  micAt,
  speakerAt,         // not shown inside composer; reserved for header speaker
  placeholder = 'Ask a question...',
  typedText = '',
  attachment = null, // { name, size }
  showSendArrow = false,
  recording = false,
  voiceLevel = 0,
}) {
  const { localTime } = useSprite();

  const clipP = paperclipAt != null ? tween(localTime, paperclipAt, 0.45) : 0;
  const micP  = micAt        != null ? tween(localTime, micAt,        0.45) : 0;

  return (
    <div style={{
      width: '100%',
      background: '#fff',
      border: '1px solid hsl(var(--border))',
      borderRadius: 30,
      boxShadow: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px rgba(0,0,0,0.05)',
      padding: '12px 14px',
      display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      {/* Optional attachment chip pinned above the input row */}
      {attachment && (
        <AttachmentChip {...attachment} />
      )}

      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        minHeight: 36,
      }}>
        {/* Paperclip slot — fades in when attachments toggle is on */}
        <div style={{
          width: 28, height: 28,
          opacity: clipP,
          transform: `scale(${0.7 + clipP * 0.3})`,
          color: 'hsl(var(--muted-foreground))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {clipP > 0 && <Paperclip size={22} />}
        </div>

        {/* Text / placeholder. Typewriter effect when `typedText` provided */}
        <div style={{
          flex: 1,
          minWidth: 0,
          color: typedText ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
          fontSize: 18,
          fontWeight: 450,
          letterSpacing: '-0.005em',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}>
          {typedText || placeholder}
        </div>

        {/* Mic slot — fades in when voice toggle is on */}
        <div style={{
          width: 28, height: 28,
          opacity: micP,
          transform: `scale(${0.7 + micP * 0.3})`,
          color: recording ? 'hsl(var(--destructive))' : 'hsl(var(--muted-foreground))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {micP > 0 && <Mic size={22} />}
        </div>

        {/* Send / waveform disc */}
        <div style={{
          width: 36, height: 36,
          borderRadius: 999,
          background: '#0a0a0a',
          color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 4px rgba(0,0,0,0.18)',
        }}>
          {recording
            ? <SoundWave size={20} color="#fff" amplitude={0.6 + voiceLevel * 0.6} t={localTime} />
            : (showSendArrow ? <ArrowUp size={16} /> : <SoundWave size={20} color="#fff" amplitude={0.5} t={localTime} speed={0.4} />)
          }
        </div>
      </div>
    </div>
  );
}

// AttachmentChip — small file row pinned above composer.
function AttachmentChip({ name, size }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 12,
      padding: '8px 14px 8px 8px',
      background: '#fafafa',
      border: '1px solid hsl(var(--border))',
      borderRadius: 14,
      maxWidth: 340,
      alignSelf: 'flex-start',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 8,
        background: 'hsl(var(--muted))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <DocGlyph size={22} color="#666" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <span style={{
          fontSize: 15, fontWeight: 600, color: 'hsl(var(--foreground))',
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>{name}</span>
        <span style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))' }}>{size}</span>
      </div>
      <div style={{
        marginLeft: 6, color: 'hsl(var(--muted-foreground))',
        cursor: 'default',
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// PdfDropIn — a PDF doc icon that drops from below the composer up into it.
// ════════════════════════════════════════════════════════════════════════════
function PdfDropIn({ appearAt, hideAt, x = 0, y = 0 }) {
  const { localTime } = useSprite();
  if (localTime < appearAt - 0.05 || localTime > hideAt) return null;
  const p = Easing.easeOutCubic(clamp((localTime - appearAt) / 0.5, 0, 1));
  const exit = Easing.easeInQuad(clamp((localTime - (hideAt - 0.4)) / 0.4, 0, 1));
  const ty = (1 - p) * 30 + exit * -40;
  const opacity = p * (1 - exit);
  const rot = (1 - p) * 10 - 8;
  return (
    <div style={{
      position: 'absolute',
      left: x, top: y,
      transform: `translate(-50%, 0) translateY(${ty}px) rotate(${rot}deg)`,
      opacity,
      willChange: 'transform, opacity',
    }}>
      <PdfDoc size={64} />
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Chat row entrance — opacity + slide. `appearAt` / `disappearAt` in sprite
// local seconds.
// ════════════════════════════════════════════════════════════════════════════
function ChatLift({ appearAt, disappearAt, align = 'start', children }) {
  const { localTime } = useSprite();
  const enter = Easing.easeOutBack(clamp((localTime - appearAt) / 0.45, 0, 1));
  const enter01 = clamp(enter, 0, 1);
  const exit = disappearAt != null
    ? Easing.easeInQuad(clamp((localTime - disappearAt) / 0.4, 0, 1))
    : 0;
  if (localTime < appearAt - 0.05) return null;
  if (disappearAt != null && localTime > disappearAt + 0.45) return null;
  const opacity = enter01 * (1 - exit);
  const ty = (1 - enter) * 14 + exit * -8;
  return (
    <div style={{
      opacity,
      transform: `translateY(${ty}px) scale(${0.96 + enter01 * 0.04})`,
      alignSelf: align === 'end' ? 'flex-end' : 'flex-start',
      maxWidth: '88%',
      willChange: 'opacity, transform',
    }}>
      {children}
    </div>
  );
}

// User chat bubble (blue, right-aligned).
function UserMsg({ appearAt, disappearAt, attachment, children }) {
  return (
    <ChatLift appearAt={appearAt} disappearAt={disappearAt} align="end">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'flex-end' }}>
        {attachment && (
          <div style={{
            background: '#fff', border: '1px solid hsl(var(--border))',
            borderRadius: 18, padding: '12px 22px 12px 12px',
            display: 'inline-flex', alignItems: 'center', gap: 16,
            boxShadow: 'var(--shadow-xs)',
          }}>
            <div style={{
              width: 52, height: 52, borderRadius: 12,
              background: 'hsl(var(--muted))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <DocGlyph size={32} color="#666" />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: 19, fontWeight: 600, letterSpacing: '-0.005em' }}>{attachment.name}</span>
              <span style={{ fontSize: 15, color: 'hsl(var(--muted-foreground))' }}>{attachment.size}</span>
            </div>
          </div>
        )}
        <div style={{
          background: 'hsl(var(--primary))',
          color: 'hsl(var(--primary-foreground))',
          padding: '20px 28px',
          borderRadius: 28,
          fontSize: 24,
          fontWeight: 500,
          letterSpacing: '-0.01em',
          lineHeight: 1.4,
          maxWidth: 760,
        }}>
          {children}
        </div>
      </div>
    </ChatLift>
  );
}

// Bot reply — plain text + tiny "AI Agent · Just now" footer (chatbase style).
function BotMsg({ appearAt, disappearAt, children, voicePlayAt }) {
  const { localTime } = useSprite();
  const playing = voicePlayAt != null && localTime >= voicePlayAt && localTime < voicePlayAt + 4;
  return (
    <ChatLift appearAt={appearAt} disappearAt={disappearAt} align="start">
      <div style={{
        display: 'flex', flexDirection: 'column', gap: 10,
        padding: '4px 8px',
      }}>
        <div style={{
          fontSize: 19, lineHeight: 1.55,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.005em',
          maxWidth: 540,
        }}>
          {children}
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 13, color: 'hsl(var(--muted-foreground))',
        }}>
          <span>AI Agent</span>
          <span style={{ opacity: 0.6 }}>•</span>
          <span>Just now</span>
          {voicePlayAt != null && (
            <button
              style={{
                marginLeft: 6,
                width: 26, height: 26, borderRadius: 999,
                background: playing ? '#0a0a0a' : 'hsl(var(--muted))',
                color: playing ? '#fff' : 'hsl(var(--muted-foreground))',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: 'none', cursor: 'default', padding: 0,
                transition: 'background 200ms',
              }}>
              {playing
                ? <SoundWave size={14} color="#fff" amplitude={0.9} t={localTime} speed={1.4} />
                : <Speaker size={14} color="currentColor" />
              }
            </button>
          )}
        </div>
      </div>
    </ChatLift>
  );
}

// Voice message bubble — user side, with waveform + duration.
function UserVoiceMsg({ appearAt, disappearAt, duration = '0:08' }) {
  const { localTime } = useSprite();
  return (
    <ChatLift appearAt={appearAt} disappearAt={disappearAt} align="end">
      <div style={{
        background: 'hsl(var(--primary))',
        color: 'hsl(var(--primary-foreground))',
        padding: '12px 18px',
        borderRadius: 22,
        display: 'flex', alignItems: 'center', gap: 14,
        minWidth: 240,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 999,
          background: 'rgba(255,255,255,0.22)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="#fff">
            <path d="M3 2L10 6L3 10V2Z" />
          </svg>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
          {Array.from({ length: 22 }).map((_, i) => {
            const wave = (Math.sin(localTime * 4 + i * 0.45) + 1) * 0.5;
            const h = 6 + wave * 18;
            return (
              <div key={i} style={{
                width: 3, height: h, borderRadius: 2,
                background: 'rgba(255,255,255,0.85)',
              }} />
            );
          })}
        </div>
        <span style={{ fontSize: 13, fontVariantNumeric: 'tabular-nums', opacity: 0.9 }}>{duration}</span>
      </div>
    </ChatLift>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Typewriter — reveals `text` by character count between `start` and `end`
// (sprite local seconds). Returns the partial string.
// ════════════════════════════════════════════════════════════════════════════
function useTypewriter(text, start, end) {
  const { localTime } = useSprite();
  const dur = end - start;
  const p = clamp((localTime - start) / dur, 0, 1);
  const n = Math.floor(text.length * p);
  return text.slice(0, n);
}

// ════════════════════════════════════════════════════════════════════════════
// MainScene — split-screen Controls + Widget. Drives all three demo phases
// off `localTime` from a single 50s sprite.
// ════════════════════════════════════════════════════════════════════════════
function MainScene() {
  const { localTime } = useSprite();

  // ── Phase 1 (Attachments) timing ──────────────────────────────────────
  const T1 = PHASE_T1;
  const t1Clip = T1 + 0.6;       // paperclip appears
  const t1PdfDrop = T1 + 1.4;    // PDF drops in below composer
  const t1PdfChip = T1 + 2.4;    // chip appears in composer
  const t1Type = T1 + 3.2;       // start typing
  const t1Send = T1 + 6.6;       // send → message lands in chat
  const t1Bot  = T1 + 8.6;       // bot reply
  const t1End  = PHASE_T1_END;   // 18.0
  const t1ResetComposer = T1 + 7.0;

  // ── Phase 2 (Voice input) timing ──────────────────────────────────────
  const T2 = PHASE_T2;
  const t2Mic = T2 + 0.6;        // mic appears
  const t2Record = T2 + 2.0;     // user holds mic, recording
  const t2RecEnd = T2 + 5.5;     // release
  const t2VoiceMsg = T2 + 6.0;   // voice message lands in chat
  const t2Bot = T2 + 8.5;        // bot reply
  const t2End = PHASE_T2_END;    // 34.0

  // ── Phase 3 (Click-to-hear) timing ────────────────────────────────────
  const T3 = PHASE_T3;
  const t3Speaker = T3 + 0.6;    // speaker icon appears
  const t3UserAsk = T3 + 1.6;    // user asks a question
  const t3Bot = T3 + 3.4;        // bot reply lands (with speaker button)
  const t3Play = T3 + 5.2;       // user "clicks" speaker — voice plays
  const t3End = PHASE_T3_END;    // 50.0

  // ── Composer state derived from phases ───────────────────────────────
  let typedText = '';
  let attachment = null;
  let showSendArrow = false;
  let recording = false;
  let voiceLevel = 0;

  // Phase 1 composer state
  if (localTime >= T1 && localTime < t1ResetComposer) {
    if (localTime >= t1PdfChip) {
      attachment = { name: 'invoice_0023.pdf', size: '2 MB' };
      showSendArrow = true;
    }
    if (localTime >= t1Type) {
      typedText = useTypewriterInline(
        "I just purchased the Pro plan but it isn't working. Here's my receipt.",
        t1Type, t1Send - 0.3, localTime,
      );
    }
  }

  // Phase 2 composer state
  if (localTime >= T2 && localTime < t2VoiceMsg) {
    if (localTime >= t2Record && localTime < t2RecEnd) {
      recording = true;
      voiceLevel = (Math.sin(localTime * 6) + 1) * 0.5;
    }
  }

  // Phase 3 composer state — typed user question pre-send
  if (localTime >= t3UserAsk && localTime < t3UserAsk + 1.2) {
    typedText = useTypewriterInline(
      "What hours are you open?",
      t3UserAsk, t3UserAsk + 1.0, localTime,
    );
    showSendArrow = true;
  }

  // ── Static layout fade-in ─────────────────────────────────────────────
  const layoutP = tween(localTime, PHASE_LAYOUT_IN, 0.7, Easing.easeOutCubic);

  return (
    <div
      className="canvas-atmosphere absolute inset-0"
      style={{ padding: '40px 60px' }}
    >
      <div style={{
        opacity: layoutP,
        transform: `translateY(${(1 - layoutP) * 12}px)`,
        height: '100%',
        display: 'grid',
        // 1:1: dropped the 600px left "Controls" column — square canvas
        // doesn't have room for side-by-side. Widget stays as the focal
        // demo, controls panel hidden via the wrapping div.
        gridTemplateColumns: '1fr',
        gap: 0,
      }}>
        {/* ── LEFT: Controls panel — HIDDEN on 1:1 (no room next to widget) ── */}
        <div style={{ display: 'none', flexDirection: 'column', gap: 36, paddingTop: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="text-caption" style={{
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              color: 'hsl(var(--muted-foreground))',
              fontWeight: 700,
              fontSize: 14,
            }}>Settings</span>
            <h2 style={{
              fontSize: 56, fontWeight: 700,
              letterSpacing: '-0.035em',
              color: 'hsl(var(--foreground))',
              margin: 0,
            }}>Controls.</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <ToggleRow
              label="Allow Attachments"
              sublabel="Customers can send PDFs, screenshots, and files"
              flipAt={PHASE_T1}
              fadeIn={PHASE_LAYOUT_IN + 0.1}
              highlight
            />
            <ToggleRow
              label="Allow Voice Messages"
              sublabel="Customers record and send audio in chat"
              flipAt={PHASE_T2}
              fadeIn={PHASE_LAYOUT_IN + 0.2}
              highlight
            />
            <ToggleRow
              label="Click to hear this message"
              sublabel="Bot replies are read aloud on demand"
              flipAt={PHASE_T3}
              fadeIn={PHASE_LAYOUT_IN + 0.3}
              highlight
            />
          </div>
        </div>

        {/* ── RIGHT: Chat bubbles + composer floating on canvas (no chrome) */}
        <div style={{
          display: 'flex', flexDirection: 'column',
          minHeight: 0,
          padding: '20px 0',
          position: 'relative',
        }}>
          {/* Chat history — flex grows; messages stack from top */}
          <div style={{
            flex: 1,
            overflow: 'hidden',
            display: 'flex', flexDirection: 'column',
            gap: 28,
            padding: '0 8px',
            position: 'relative',
          }}>
            {/* Phase 1 — attachment demo */}
            <UserMsg
              appearAt={t1Send}
              disappearAt={t1End - 0.4}
              attachment={{ name: 'invoice_0023.pdf', size: '2 MB' }}
            >
              I just purchased the Pro plan but it isn't working. Here's my receipt.
            </UserMsg>
            <BotMsg appearAt={t1Bot} disappearAt={t1End - 0.4}>
              <BotTyped
                fullText="Thanks, I see you bought the Pro plan on March 24. Can you explain what isn't working for you?"
                start={t1Bot} end={t1Bot + 3.2}
              />
            </BotMsg>

            {/* Phase 2 — voice input demo */}
            <UserVoiceMsg appearAt={t2VoiceMsg} disappearAt={t2End - 0.4} duration="0:08" />
            <BotMsg appearAt={t2Bot} disappearAt={t2End - 0.4}>
              <BotTyped
                fullText="Thanks for the voice note — I caught all of that. I'll get your order looked into right away."
                start={t2Bot} end={t2Bot + 3.0}
              />
            </BotMsg>

            {/* Phase 3 — TTS demo */}
            <UserMsg appearAt={t3UserAsk + 1.6} disappearAt={t3End - 0.2}>
              What hours are you open?
            </UserMsg>
            <BotMsg appearAt={t3Bot} disappearAt={t3End - 0.2} voicePlayAt={t3Play}>
              <BotTyped
                fullText="We're open Mon–Fri, 9am to 6pm PT. Tap the speaker to hear me read this."
                start={t3Bot} end={t3Bot + 2.6}
              />
            </BotMsg>
          </div>

          {/* Composer pinned at bottom */}
          <div style={{ position: 'relative' }}>
            <PdfDropIn
              appearAt={t1PdfDrop}
              hideAt={t1PdfChip + 0.2}
              x={120} y={-60}
            />
            <Composer
              paperclipAt={t1Clip}
              micAt={t2Mic}
              speakerAt={t3Speaker}
              typedText={typedText}
              attachment={attachment}
              showSendArrow={showSendArrow || (typedText.length > 0)}
              recording={recording}
              voiceLevel={voiceLevel}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Bot typewriter — reveals text from `start` to `end` localTime.
// ════════════════════════════════════════════════════════════════════════════
function BotTyped({ fullText, start, end }) {
  const { localTime } = useSprite();
  const dur = Math.max(0.001, end - start);
  const p = clamp((localTime - start) / dur, 0, 1);
  const n = Math.floor(fullText.length * p);
  const visible = fullText.slice(0, n);
  const showCaret = p > 0 && p < 1;
  return (
    <span>
      {visible}
      {showCaret && (
        <span style={{
          display: 'inline-block', width: 2, height: '1em',
          background: 'hsl(var(--foreground))', verticalAlign: '-0.15em',
          marginLeft: 2,
          opacity: (Math.sin(localTime * 8) + 1) * 0.4 + 0.2,
        }} />
      )}
    </span>
  );
}

// Inline typewriter helper — same logic as BotTyped, but returns string for
// composer text.
function useTypewriterInline(text, start, end, localTime) {
  const dur = Math.max(0.001, end - start);
  const p = clamp((localTime - start) / dur, 0, 1);
  const n = Math.floor(text.length * p);
  return text.slice(0, n);
}

// ════════════════════════════════════════════════════════════════════════════
// WidgetHeader — bot avatar + name + presence dot. Sized for full-canvas widget.
// ════════════════════════════════════════════════════════════════════════════
function WidgetHeader() {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 20,
      paddingBottom: 28,
      borderBottom: '1px solid hsl(var(--border))',
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: 999,
        background: 'hsl(var(--primary))',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: 'var(--shadow-primary)',
      }}>
        <img src={yourgptLogoUrl} width="34" height="34"
          style={{ filter: 'brightness(0) invert(1)' }} alt="" />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <span style={{
          fontSize: 26, fontWeight: 700,
          letterSpacing: '-0.015em',
          color: 'hsl(var(--foreground))',
        }}>YourGPT Assistant</span>
        <span style={{
          fontSize: 16, color: 'hsl(var(--muted-foreground))',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <span style={{
            width: 10, height: 10, borderRadius: 999,
            background: 'hsl(var(--success))',
          }} />
          Online
        </span>
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// PhaseBadge — small eyebrow that swaps copy as the active feature changes.
// Sits above the widget; fades on phase change to give the canvas a beat.
// ════════════════════════════════════════════════════════════════════════════
function PhaseBadge({ phase }) {
  if (!phase) return <div style={{ height: 56, marginBottom: 24 }} />;
  return (
    <div
      key={phase.num}
      style={{
        display: 'flex', alignItems: 'baseline', gap: 16,
        marginBottom: 24,
        animation: 'phaseBadgeIn 480ms cubic-bezier(.2,.8,.2,1) both',
      }}
    >
      <span style={{
        fontFamily: 'JetBrains Mono, ui-monospace, SFMono-Regular, monospace',
        fontSize: 18,
        fontWeight: 700,
        color: 'hsl(var(--primary))',
        letterSpacing: '0.04em',
      }}>{phase.num}</span>
      <span style={{
        fontSize: 30,
        fontWeight: 700,
        letterSpacing: '-0.02em',
        color: 'hsl(var(--foreground))',
      }}>{phase.name}</span>
      <style>{`
        @keyframes phaseBadgeIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Public scenes — Animation.jsx mounts these.
// ════════════════════════════════════════════════════════════════════════════
// Closing brand stamp — same smash-impact pattern as the email-chatbot's
// outro: rounded primary-gradient disc (chatbot symbol) pops in at
// center, "YourGPT" wordmark flies in from the right with motion-blur,
// logo squashes on impact + kicks left, yourgpt.ai URL fades in below.
export function Scene_VoiceOutro() {
  const { localTime: t, duration } = useSprite();
  const exit = clamp((t - (duration - 0.5)) / 0.5, 0, 1);

  // Phase 1 — Logo pops in at center (0.0 → 0.5s)
  const popP       = Easing.easeOutBack(clamp(t / 0.50, 0, 1));
  const popOpacity = Easing.easeOutCubic(clamp(t / 0.30, 0, 1));

  // Phase 2 — Wordmark smashes in from the right (0.9 → 1.5s).
  const smashP = Easing.easeOutBack(clamp((t - 0.90) / 0.60, 0, 1));

  // Phase 3 — Squash on impact (1.40 → 1.58s) — scaleY pinch on the
  // INNER chatbot symbol so the disc bezel itself stays a clean circle.
  const squashRaw = clamp((t - 1.40) / 0.18, 0, 1);
  const squashAmt = Math.sin(squashRaw * Math.PI);
  const scaleY    = 1 - 0.14 * squashAmt;
  const scaleX    = 1 + 0.06 * squashAmt;

  // Phase 4 — URL fades in (1.80 → 2.30s)
  const urlT = Easing.easeOutCubic(clamp((t - 1.80) / 0.50, 0, 1));

  // Resting layout
  const REST_SIZE   = 96;
  const ROW_LOGO_X  = 90;
  const logoOffsetX = ROW_LOGO_X * (1 - smashP);    // +90 → 0
  const textOffsetX = (1 - smashP) * 150;            // +150 → 0
  const textBlur    = (1 - smashP) * 6;              // 6 → 0px
  const textScale   = 1 + (1 - smashP) * 0.18;       // 1.18 → 1.00

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        background: 'hsl(var(--background))',
        opacity: 1 - exit,
      }}
    >
      {/* Centered logo + wordmark row */}
      <div style={{
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        pointerEvents: 'none',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          {/* Rounded primary-gradient disc — same DNA as the bot avatar
              used throughout the scene. The squash-on-impact applies to
              the INNER logo only so the disc stays a clean circle. */}
          <div
            style={{
              width: REST_SIZE,
              height: REST_SIZE,
              borderRadius: '50%',
              flexShrink: 0,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
              boxShadow: '0 6px 18px hsl(231 90% 50% / 0.32), inset 0 1px 0 hsl(0 0% 100% / 0.30), inset 0 -2px 6px hsl(231 50% 18% / 0.30)',
              opacity: popOpacity,
              transform: `translateX(${logoOffsetX}px) scale(${popP})`,
              transformOrigin: '50% 50%',
              willChange: 'transform, opacity',
            }}
          >
            <img
              src={yourgptLogoUrl}
              alt="YourGPT"
              style={{
                width: REST_SIZE * 0.58,
                height: REST_SIZE * 0.58,
                display: 'block',
                filter: 'brightness(0) invert(1) drop-shadow(0 1px 1px hsl(231 50% 18% / 0.30))',
                transform: `scale(${scaleX}, ${scaleY})`,
                transformOrigin: 'center',
                willChange: 'transform',
              }}
            />
          </div>

          {/* "YourGPT" wordmark — flies in from right with motion blur */}
          <span style={{
            fontSize: 60,
            fontWeight: 700,
            letterSpacing: '-0.05em',
            color: 'hsl(var(--foreground))',
            lineHeight: 1,
            opacity: clamp(smashP * 1.1, 0, 1),
            transform: `translateX(${textOffsetX}px) scale(${textScale})`,
            filter: `blur(${textBlur}px)`,
            transformOrigin: '0% 50%',
            willChange: 'transform, filter, opacity',
          }}>
            YourGPT
          </span>
        </div>
      </div>

      {/* yourgpt.ai — anchored bottom of canvas */}
      <div style={{
        position: 'absolute',
        left: 0, right: 0, bottom: 80,
        display: 'flex', justifyContent: 'center',
        opacity: urlT,
        transform: `translateY(${(1 - urlT) * 8}px)`,
        willChange: 'transform, opacity',
        pointerEvents: 'none',
      }}>
        <span style={{
          fontSize: 20,
          fontWeight: 500,
          color: 'hsl(var(--muted-foreground))',
          letterSpacing: '0.04em',
        }}>
          yourgpt.ai
        </span>
      </div>
    </div>
  );
}

export function Scene_Intro() {
  const { localTime, duration } = useSprite();
  const inP   = Easing.easeOutCubic(clamp(localTime / 0.55, 0, 1));
  const exit  = Easing.easeInCubic(clamp((localTime - (duration - 0.45)) / 0.45, 0, 1));
  const opacity = inP * (1 - exit);
  const enterY  = (1 - inP) * 18;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        background: 'hsl(var(--background))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span
        style={{
          fontSize: 80,                          /* 1:1 — sized to fit 1080-wide canvas (was text-display ~120) */
          fontWeight: 600,
          letterSpacing: '-0.04em',
          lineHeight: 1.05,
          textAlign: 'center',
          padding: '0 60px',
          color: 'hsl(var(--foreground))',
          opacity,
          transform: `translateY(${enterY}px)`,
          willChange: 'transform, opacity',
        }}
      >
        YourGPT AI Chatbot.
      </span>
    </div>
  );
}

// Tagline card — calm explainer that lands after the wordmark and before
// the tile fly-in. Two-line layout puts "Frictionless" on the top line so
// it lands under its own animated underline (highlighter-style stroke that
// draws in after the text has settled).
export function Scene_Tagline() {
  const { localTime, duration } = useSprite();
  const inP   = Easing.easeOutCubic(clamp(localTime / 0.65, 0, 1));
  const exit  = Easing.easeInCubic(clamp((localTime - (duration - 0.45)) / 0.45, 0, 1));
  const opacity = inP * (1 - exit);
  const enterY  = (1 - inP) * 14;

  // Underline draws left-to-right after the text settles. Starts at 0.95s
  // (gives the read a beat first), fills over 0.6s with easeOutCubic so it
  // lands soft, not snappy.
  const ulP = Easing.easeOutCubic(clamp((localTime - 0.95) / 0.60, 0, 1));

  // Variable-font weight morph synced to the underline. The two key words
  // ("Frictionless" + "Support") sit at wght 500 at rest (matching the rest
  // of the line), then thicken to wght 800 as the underlines draw beneath
  // them — visually like each word is being pressed down into emphasis.
  // Requires Inter Variable (loaded in index.html via Google Fonts
  // wght@100..900 axis).
  const wghtMorph = 500 + 300 * ulP;

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        background: 'hsl(var(--background))',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 120px',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          fontSize: 84,
          fontWeight: 500,
          letterSpacing: '-0.045em',
          lineHeight: 1.08,
          color: 'hsl(var(--foreground))',
          opacity,
          transform: `translateY(${enterY}px)`,
          willChange: 'transform, opacity',
          maxWidth: 1700,
        }}
      >
        <div>
          Deliver{' '}
          <span style={{
            position: 'relative',
            display: 'inline-block',
            fontVariationSettings: `"wght" ${wghtMorph}`,
            willChange: 'font-variation-settings',
          }}>
            Frictionless
            <span
              aria-hidden
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: -2,
                height: 7,
                background: 'hsl(var(--primary))',
                transformOrigin: 'left center',
                transform: `scaleX(${ulP})`,
                borderRadius: 3,
                willChange: 'transform',
              }}
            />
          </span>
        </div>
        <div>
          Customer{' '}
          <span style={{
            position: 'relative',
            display: 'inline-block',
            fontVariationSettings: `"wght" ${wghtMorph}`,
            willChange: 'font-variation-settings',
          }}>
            Support
            <span
              aria-hidden
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                bottom: -2,
                height: 7,
                background: 'hsl(var(--primary))',
                transformOrigin: 'left center',
                transform: `scaleX(${ulP})`,
                borderRadius: 3,
                willChange: 'transform',
              }}
            />
          </span>
          {' '}with AI.
        </div>
      </div>
    </div>
  );
}

export function Scene_Main() {
  return <MainScene />;
}

export function Scene_Outro() {
  return (
    <IntroOutro
      variant="outro1"
      theme="light"
      title="Chat the way your customers already talk."
      url="yourgpt.ai"
      align="center"
    />
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Scene_VoiceMessageMorph — a real-life clip of someone sending a voice
// message plays large in the canvas, then morphs into a giant audio
// message bubble (squash + spring + sparks at the apex), same DOM frame
// throughout. After the morph lands, an animated waveform and a duration
// chip ride inside the bubble; an eyebrow + caption sit beneath it.
// ════════════════════════════════════════════════════════════════════════════

// Stage geometry — pre-morph (the real-life clip plays at scene center)
// and post-morph (the audio message lands at the upper-right chat slot,
// the AI reply springs in below at the lower-left, mirroring the omni-
// channel v2 message morph DNA).
// 1:1 (1080×1080) — constants retuned from the 16:9 sibling. Canvas
// centre moves 960→540, video frame stays roughly the same proportional
// size, chat positions are mirrored across the new centre.
const VM_CENTER_X      = 540;   // canvas center x
const VM_CENTER_Y      = 540;   // canvas center y
const VM_VIDEO_W       = 720;   // pre-morph video frame (fits inside 1080-wide w/ margin)
const VM_VIDEO_H       = 460;
// Chat slot — voice bubble sits upper-right, bot reply lower-left.
const VM_USER_CX       = 770;   // user bubble center x (~230 right of centre)
const VM_USER_CY       = 360;   // user bubble center y (~180 above centre)
const VM_USER_W        = 460;   // user voice bubble final width
const VM_USER_H        = 104;   // user voice bubble final height
const VM_BOT_LEFT      = 240;   // bot reply left edge (avatar starts here, ~300 left of centre)
const VM_BOT_TOP       = 660;   // bot reply top edge (~120 below centre)

// Action-bar geometry — shared by ActionBarIntro (siblings) and MorphFrame
// (the audio tile itself, which IS the morph element). The audio tile
// occupies index 1 in the row (text · audio · attach · dict).
const ACTION_BAR_TILE        = 152;
const ACTION_BAR_GAP         = 36;
const ACTION_BAR_AUDIO_INDEX = 1;
const ACTION_BAR_PEAK_SCALE  = 2.45;                                       // 1 + 1.45 zoom
const ACTION_BAR_PEAK_SIZE   = ACTION_BAR_TILE * ACTION_BAR_PEAK_SCALE;    // ~411
// Initial action-bar row position by slot-from-left (0…3). The four
// tiles start packed in the original compact row (gap = ACTION_BAR_GAP)
// before the widget-fit phase spreads them to the widget destinations.
function actionBarRowCX(slotFromLeft) {
  const COUNT = 4;
  const BAR_WIDTH = ACTION_BAR_TILE * COUNT + ACTION_BAR_GAP * (COUNT - 1);
  const BAR_LEFT  = VM_CENTER_X - BAR_WIDTH / 2;
  return BAR_LEFT + slotFromLeft * (ACTION_BAR_TILE + ACTION_BAR_GAP) + ACTION_BAR_TILE / 2;
}

// Visual order (left → right): attach, text, voice, dict.
// Maps tile index (0=text, 1=audio, 2=attach, 3=dict) → row slot.
const TILE_ROW_SLOT = { 0: 1, 1: 2, 2: 0, 3: 3 };
function tileInitialCX(tileIndex) {
  return actionBarRowCX(TILE_ROW_SLOT[tileIndex]);
}

// Widget action bar — destinations after widget-fit. Layout settles to:
//   [ TEXT INPUT (with attach icon inside, on the left) ] [ VOICE ]
// The dict tile fades out (dictation isn't always available) and the
// voice tile rolls one full rotation while sliding to dict's old slot,
// freeing room for the text box to widen.
const WIDGET_ICON_SIZE       = ACTION_BAR_TILE;        // 168 — same as starting
const WIDGET_INNER_PAD       = 16;
const WIDGET_ICON_GAP        = 12;
const WIDGET_BAR_H           = WIDGET_ICON_SIZE + WIDGET_INNER_PAD * 2; // 200
const WIDGET_BAR_CY          = VM_CENTER_Y;

// Voice's final cx = dict's INITIAL compact-row cx — voice "rolls onto"
// dict's slot, so dict simply fades out as voice slides + spins onto it.
// Text input expands width-wise into the freed-up space.
const WIDGET_VOICE_CX  = actionBarRowCX(3);                 // VM_CENTER_X + 309
const WIDGET_TEXT_W    = 600;
const WIDGET_TEXT_H    = WIDGET_ICON_SIZE;                  // 168 — same as tile
const WIDGET_TEXT_RIGHT = WIDGET_VOICE_CX - WIDGET_ICON_SIZE / 2 - WIDGET_INNER_PAD;
const WIDGET_TEXT_LEFT  = WIDGET_TEXT_RIGHT - WIDGET_TEXT_W;
const WIDGET_TEXT_CX    = (WIDGET_TEXT_LEFT + WIDGET_TEXT_RIGHT) / 2;
const WIDGET_TEXT_CY    = WIDGET_BAR_CY;

// Inside the text card (left → right):
//   [ ATTACH icon (own space) ] [ gap ] [ MUTED PILL with placeholder ]
//
// Attach has its own slot on the white card surface to the left of the
// muted pill. The muted pill (gray) starts only AFTER the attach icon.
// Tightened top/bottom/right paddings; attach icon has slightly extra
// LEFT padding so it doesn't crowd the text card's left edge.
const TEXT_CARD_INNER_PAD   = 18;            // text card edge → muted pill (top/bottom/right)
const TEXT_ATTACH_LEFT_PAD  = 30;            // text card edge → attach icon (slight breathing room)
const TEXT_ATTACH_GAP       = 14;            // gap — icon → muted pill
const TEXT_MUTED_PAD_LEFT   = 22;            // padding inside muted pill before placeholder

// Attach icon center in canvas coords (icon glyph 76).
const ATTACH_INSIDE_TEXT_CX = WIDGET_TEXT_LEFT + TEXT_ATTACH_LEFT_PAD + 38;
// Muted pill left offset in TEXT TILE coords (relative to text card's left).
const MUTED_PILL_LEFT_X     = TEXT_ATTACH_LEFT_PAD + 76 + TEXT_ATTACH_GAP;
// Placeholder text left offset in text tile coords.
const PLACEHOLDER_LEFT      = MUTED_PILL_LEFT_X + TEXT_MUTED_PAD_LEFT;

// Per-tile widget destinations. Tile index → final state.
//   text (0):   expands into a card-bordered input with muted-pill inside
//   voice (1):  rolls 360° while sliding right, lands on dict's old slot
//   attach (2): MERGES INTO the text input — its card bg/border/shadow
//               fade out, the glyph slides into the input's left interior
//   dict (3):   FADES OUT in place (not always available)
function widgetDestForTile(index) {
  if (index === 0) return {                                   // text → input
    cx: WIDGET_TEXT_CX, cy: WIDGET_TEXT_CY,
    w:  WIDGET_TEXT_W,  h:  WIDGET_TEXT_H,
    radius: WIDGET_TEXT_H / 2,
    isInput: true,
  };
  if (index === 1) return {                                   // voice
    cx: WIDGET_VOICE_CX, cy: WIDGET_BAR_CY,
    w: WIDGET_ICON_SIZE, h: WIDGET_ICON_SIZE,
    radius: WIDGET_ICON_SIZE / 2,
    isInput: false,
    rolls: true,                                              // 360° while sliding
  };
  if (index === 2) return {                                   // attach → INSIDE text
    cx: ATTACH_INSIDE_TEXT_CX, cy: WIDGET_BAR_CY,
    w: WIDGET_ICON_SIZE, h: WIDGET_ICON_SIZE,
    radius: WIDGET_ICON_SIZE / 2,
    isInput: false,
    mergedIntoText: true,                                     // hide card bg/border/shadow
  };
  return {                                                    // dict — fades out in place
    cx: actionBarRowCX(3), cy: WIDGET_BAR_CY,
    w: WIDGET_ICON_SIZE, h: WIDGET_ICON_SIZE,
    radius: WIDGET_ICON_SIZE / 2,
    isInput: false,
    fadesOut: true,
  };
}

// Sparks — particles that burst at the morph apex. Pre-randomised so the
// pattern is stable across re-renders / time-scrubbing.
const VM_SPARK_SEEDS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + 0.32;
  const r = 0.7 + ((i * 7) % 10) / 10 * 0.5;            // 0.7 → 1.2
  const sz = 4 + ((i * 11) % 5);                         // 4 → 8
  const dur = 0.55 + ((i * 13) % 7) / 100;               // 0.55 → 0.61
  return { a, r, sz, dur };
});

function VoiceSparks({ apexAt, originX, originY, localTime }) {
  const all = VM_SPARK_SEEDS.map((s, i) => {
    const t = clamp((localTime - apexAt) / s.dur, 0, 1);
    if (t <= 0 || t >= 1) return null;
    const e = Easing.easeOutCubic(t);
    const dist = 180 * s.r * e;                          // outward travel
    const x = Math.cos(s.a) * dist;
    const y = Math.sin(s.a) * dist;
    const opacity = 1 - clamp((t - 0.4) / 0.6, 0, 1);
    const scale = 0.6 + 0.6 * (1 - t);
    return { i, x, y, sz: s.sz, opacity, scale };
  }).filter(Boolean);

  return (
    <>
      {all.map(s => (
        <div
          key={s.i}
          style={{
            position: 'absolute',
            left: originX,
            top: originY,
            width: s.sz, height: s.sz,
            borderRadius: 999,
            background: 'hsl(var(--primary))',
            transform: `translate(-50%, -50%) translate(${s.x}px, ${s.y}px) scale(${s.scale})`,
            opacity: s.opacity,
            boxShadow: '0 0 8px hsl(var(--primary) / 0.55)',
            pointerEvents: 'none',
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </>
  );
}

// Solid-rounded play icon — pulled from the project's nudge-icons set
// (apps/website/public/icons/solid-rounded/play.svg). Inlined as a
// component so we can color it via currentColor and avoid an asset
// dependency from outside the studio.
function NudgePlay({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M13.9405 6.337C15.5735 7.26468 16.8567 7.99369 17.7709 8.66148C18.6913 9.33386 19.3721 10.0366 19.6159 10.9632C19.7947 11.6426 19.7947 12.3574 19.6159 13.0368C19.3721 13.9634 18.6913 14.6661 17.7709 15.3385C16.8567 16.0063 15.5735 16.7353 13.9406 17.663C12.3632 18.5591 11.033 19.3148 10.0232 19.7444C9.0053 20.1773 8.07729 20.3968 7.17536 20.1412C6.51252 19.9533 5.90941 19.5968 5.42356 19.1066C4.76419 18.4414 4.49951 17.5219 4.37429 16.4154C4.24998 15.3169 4.24999 13.879 4.25 12.0501V11.9499C4.24999 10.121 4.24998 8.68309 4.37429 7.58464C4.49951 6.4781 4.76419 5.55861 5.42356 4.89335C5.90941 4.40317 6.51252 4.04666 7.17536 3.85883C8.07729 3.60325 9.0053 3.82269 10.0232 4.25565C11.033 4.68516 12.3632 5.44084 13.9405 6.337Z"
        fill={color}
      />
    </svg>
  );
}

// Nudge solid-rounded action-bar icons — inlined SVG paths so the action
// bar intro doesn't depend on external asset routing. Set per user spec:
//   text → keyboard ; attachment → ai-image ; voice/mic → ai-mic ; dictation → ai-audio
function NudgeText({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M9.45109 6.25H14.5489C16.1512 6.24999 17.4205 6.24998 18.4248 6.36868C19.4557 6.49054 20.3044 6.74638 21.0134 7.3282C21.2539 7.52558 21.4744 7.74612 21.6718 7.98663C22.2536 8.69558 22.5095 9.54428 22.6313 10.5753C22.75 11.5794 22.75 12.8488 22.75 14.451V14.549C22.75 16.1513 22.75 17.4206 22.6313 18.4248C22.5095 19.4557 22.2536 20.3044 21.6718 21.0134C21.4744 21.2539 21.2539 21.4744 21.0134 21.6718C20.3044 22.2536 19.4557 22.5095 18.4248 22.6313C17.4206 22.75 16.1511 22.75 14.5489 22.75H9.45099C7.84877 22.75 6.57944 22.75 5.57525 22.6313C4.54428 22.5095 3.69558 22.2536 2.98663 21.6718C2.74612 21.4744 2.52559 21.2539 2.3282 21.0134C1.74638 20.3044 1.49055 19.4557 1.36868 18.4248C1.24998 17.4205 1.24999 16.1512 1.25 14.5489V14.4511C1.24999 12.8488 1.24998 11.5795 1.36868 10.5753C1.49055 9.54428 1.74638 8.69558 2.3282 7.98663C2.52558 7.74612 2.74612 7.52558 2.98663 7.3282C3.69558 6.74638 4.54428 6.49054 5.57525 6.36868C6.57947 6.24998 7.84883 6.24999 9.45109 6.25ZM6 12C6 11.4477 6.44772 11 7 11H8C8.55228 11 9 11.4477 9 12C9 12.5523 8.55228 13 8 13H7C6.44771 13 6 12.5523 6 12ZM10.5 12C10.5 11.4477 10.9477 11 11.5 11H12.5C13.0523 11 13.5 11.4477 13.5 12C13.5 12.5523 13.0523 13 12.5 13H11.5C10.9477 13 10.5 12.5523 10.5 12ZM16 11C15.4477 11 15 11.4477 15 12C15 12.5523 15.4477 13 16 13H17C17.5523 13 18 12.5523 18 12C18 11.4477 17.5523 11 17 11H16ZM6 17C6 16.4477 6.44772 16 7 16L17 16C17.5523 16 18 16.4477 18 17C18 17.5523 17.5523 18 17 18L7 18C6.44771 18 6 17.5523 6 17Z"
        fill={color}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M15 2C15 1.44772 14.5523 1 14 1C13.4477 1 13 1.44772 13 2V2.9C13 2.95523 12.9552 2.99974 12.9 3.00246C11.8419 3.05455 11 3.92896 11 5V6.25H13V5.1C13 5.04477 13.0448 5.00026 13.1 4.99754C14.1581 4.94545 15 4.07104 15 3V2Z"
        fill={color}
      />
    </svg>
  );
}

function NudgeMic({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4 10.25C4.41421 10.25 4.75 10.5858 4.75 11C4.75 15.0041 7.99593 18.25 12 18.25C16.0041 18.25 19.25 15.0041 19.25 11C19.25 10.5858 19.5858 10.25 20 10.25C20.4142 10.25 20.75 10.5858 20.75 11C20.75 15.5799 17.2314 19.3379 12.75 19.7183V22C12.75 22.4142 12.4142 22.75 12 22.75C11.5858 22.75 11.25 22.4142 11.25 22V19.7183C6.7686 19.3379 3.25 15.5799 3.25 11C3.25 10.5858 3.58579 10.25 4 10.25Z"
        fill={color}
      />
      <path
        d="M13.1936 4.77816C14.8026 4.57792 16.0779 3.30259 16.2782 1.69356C16.3085 1.44998 16.5045 1.25 16.75 1.25C16.9955 1.25 17.1915 1.44998 17.2218 1.69356C17.4221 3.30259 18.6974 4.57792 20.3064 4.77816C20.55 4.80847 20.75 5.00454 20.75 5.25C20.75 5.49546 20.55 5.69153 20.3064 5.72184C18.6974 5.92208 17.4221 7.19741 17.2218 8.80644C17.1915 9.05002 16.9955 9.25 16.75 9.25C16.5045 9.25 16.3085 9.05002 16.2782 8.80644C16.0779 7.19741 14.8026 5.92208 13.1936 5.72184C12.95 5.69153 12.75 5.49546 12.75 5.25C12.75 5.00454 12.95 4.80847 13.1936 4.77816Z"
        fill={color}
      />
      <path
        d="M14.9158 2.04306C14.0609 1.53911 13.0642 1.25 12 1.25C8.82437 1.25 6.25 3.82437 6.25 7V11C6.25 14.1756 8.82436 16.75 12 16.75C15.1756 16.75 17.75 14.1756 17.75 11V10.1761C17.4791 10.3754 17.1408 10.5 16.75 10.5C15.7799 10.5 15.1337 9.7323 15.0377 8.9608C14.9082 7.91975 14.0803 7.09183 13.0392 6.96227C12.2677 6.86627 11.5 6.22007 11.5 5.25C11.5 4.27993 12.2677 3.63373 13.0392 3.53773C13.9055 3.42992 14.6243 2.83848 14.9158 2.04306Z"
        fill={color}
      />
    </svg>
  );
}

function NudgeAttachment({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M11.4273 2.25L11.5015 2.25C12.0184 2.25 12.5078 2.25 12.9691 2.25227C13.5082 2.25493 13.9431 2.69413 13.9405 3.23326C13.9378 3.77239 13.4986 4.20728 12.9595 4.20463C12.5034 4.20238 12.0186 4.20238 11.5 4.20238C9.28655 4.20238 7.72466 4.20446 6.54213 4.36344C5.38769 4.51865 4.74203 4.80713 4.27458 5.27458C3.80713 5.74203 3.51865 6.38769 3.36344 7.54213C3.20446 8.72466 3.20238 10.2865 3.20238 12.5C3.20238 14.7135 3.20446 16.2753 3.36344 17.4579C3.51865 18.6123 3.80713 19.258 4.27458 19.7254C4.74203 20.1929 5.38769 20.4813 6.54213 20.6366C7.72466 20.7955 9.28655 20.7976 11.5 20.7976C13.7135 20.7976 15.2753 20.7955 16.4579 20.6366C17.6123 20.4813 18.258 20.1929 18.7254 19.7254C19.1929 19.258 19.4813 18.6123 19.6366 17.4579C19.7955 16.2753 19.7976 14.7135 19.7976 12.5C19.7976 11.9814 19.7976 11.4966 19.7954 11.0405C19.7927 10.5014 20.2276 10.0622 20.7667 10.0595C21.3059 10.0569 21.7451 10.4918 21.7477 11.0309C21.75 11.4923 21.75 11.9817 21.75 12.4987V12.5727C21.75 14.6968 21.75 16.3903 21.5715 17.718C21.3872 19.089 20.9966 20.2153 20.106 21.106C19.2153 21.9966 18.089 22.3872 16.718 22.5715C15.3903 22.75 13.6968 22.75 11.5727 22.75H11.4273C9.30317 22.75 7.60974 22.75 6.28198 22.5715C4.91104 22.3872 3.7847 21.9966 2.89404 21.106C2.00337 20.2153 1.61279 19.089 1.42847 17.718C1.24996 16.3903 1.24998 14.6968 1.25 12.5727V12.4273C1.24998 10.3032 1.24996 8.60973 1.42847 7.28198C1.61279 5.91104 2.00337 4.78471 2.89404 3.89404C3.78471 3.00337 4.91104 2.61279 6.28198 2.42847C7.60973 2.24996 9.30315 2.24998 11.4273 2.25Z"
        fill={color}
      />
      <path d="M9.5 8.5C9.5 9.60457 8.60457 10.5 7.5 10.5C6.39543 10.5 5.5 9.60457 5.5 8.5C5.5 7.39543 6.39543 6.5 7.5 6.5C8.60457 6.5 9.5 7.39543 9.5 8.5Z" fill={color} />
      <path d="M18.5 1.25C18.8138 1.25 19.0945 1.4454 19.2034 1.73972L19.4613 2.43675C19.8233 3.4151 19.9388 3.68091 20.1289 3.87106C20.3191 4.06121 20.5849 4.17667 21.5633 4.53869L22.2603 4.79661C22.5546 4.90552 22.75 5.18617 22.75 5.5C22.75 5.81383 22.5546 6.09448 22.2603 6.20339L21.5633 6.46131C20.5849 6.82333 20.3191 6.93879 20.1289 7.12894C19.9388 7.31909 19.8233 7.5849 19.4613 8.56325L19.2034 9.26028C19.0945 9.5546 18.8138 9.75 18.5 9.75C18.1862 9.75 17.9055 9.5546 17.7966 9.26028L17.5387 8.56325C17.1767 7.5849 17.0612 7.31909 16.8711 7.12894C16.6809 6.93879 16.4151 6.82333 15.4367 6.46131L14.7397 6.20339C14.4454 6.09448 14.25 5.81383 14.25 5.5C14.25 5.18617 14.4454 4.90552 14.7397 4.79661L15.4367 4.53869C16.4151 4.17667 16.6809 4.06121 16.8711 3.87106C17.0612 3.68091 17.1767 3.4151 17.5387 2.43675L17.7966 1.73972C17.9055 1.4454 18.1862 1.25 18.5 1.25Z" fill={color} />
      <path d="M4.5 21.4999C8.87246 16.275 13.7741 9.384 20.9975 14.0424C20.9975 16.3323 20.9975 17.4772 20.6295 18.3825C20.1215 19.6324 19.13 20.624 17.8801 21.132C16.9747 21.4999 15.8298 21.4999 13.5399 21.4999H4.5Z" fill={color} />
    </svg>
  );
}

// Volume-high speaker — used at the right end of the bot bubble's
// waveform when Auto Dictation is active, with a subtle scale pulse.
function NudgeSpeaker({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M10.9916 3.9756C11.6784 3.44801 12.4957 3.01957 13.367 3.38808C14.2302 3.75318 14.5076 4.63267 14.6274 5.49785C14.7502 6.38459 14.7502 7.60557 14.7502 9.12365V14.8794C14.7502 16.3975 14.7502 17.6185 14.6274 18.5052C14.5076 19.3704 14.2302 20.2499 13.367 20.615C12.4957 20.9835 11.6784 20.5551 10.9916 20.0275C10.2892 19.488 9.3966 18.5765 8.34667 17.5044C7.80717 16.9535 7.44921 16.6873 7.08663 16.5374C6.72221 16.3868 6.27914 16.3229 5.50619 16.3229C4.83768 16.3229 4.23963 16.3229 3.78679 16.2758C3.31184 16.2265 2.87088 16.1191 2.47421 15.8485C1.7184 15.3328 1.42917 14.5777 1.31957 13.8838C1.23785 13.3663 1.24723 12.7981 1.25479 12.3405V11.6626C1.24723 11.205 1.23785 10.6368 1.31957 10.1193C1.42917 9.42536 1.7184 8.67029 2.47421 8.15462C2.87088 7.88398 3.31184 7.77657 3.78679 7.72723C4.23963 7.68019 4.83768 7.68021 5.50619 7.68023C6.27914 7.68023 6.72221 7.61628 7.08663 7.46563C7.44922 7.31574 7.80717 7.04954 8.34663 6.49869C9.39659 5.42655 10.2892 4.51511 10.9916 3.9756Z"
        fill={color}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M16.3935 8.20504C16.8325 7.87003 17.4601 7.95439 17.7951 8.39347C18.5519 9.38539 19.0001 10.6418 19.0001 12.0001C19.0001 13.3583 18.5519 14.6147 17.7951 15.6066C17.4601 16.0457 16.8325 16.1301 16.3935 15.7951C15.9544 15.4601 15.87 14.8325 16.205 14.3935C16.699 13.746 17.0001 12.9149 17.0001 12.0001C17.0001 11.0852 16.699 10.2541 16.205 9.60664C15.87 9.16756 15.9544 8.54004 16.3935 8.20504Z"
        fill={color}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.3247 6.26245C19.7321 5.8895 20.3646 5.91738 20.7376 6.32472C22.1408 7.8573 23 9.83247 23 12C23 14.1675 22.1408 16.1427 20.7376 17.6753C20.3646 18.0826 19.7321 18.1105 19.3247 17.7376C18.9174 17.3646 18.8895 16.7321 19.2625 16.3247C20.3609 15.125 21 13.621 21 12C21 10.379 20.3609 8.87497 19.2625 7.6753C18.8895 7.26796 18.9174 6.63541 19.3247 6.26245Z"
        fill={color}
      />
    </svg>
  );
}

function NudgeWave({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M19.2034 1.73972C19.0945 1.4454 18.8138 1.25 18.5 1.25C18.1862 1.25 17.9055 1.4454 17.7966 1.73972L17.5387 2.43675C17.1767 3.4151 17.0612 3.68091 16.8711 3.87106C16.6809 4.06121 16.4151 4.17667 15.4368 4.53869L14.7397 4.79661C14.4454 4.90552 14.25 5.18617 14.25 5.5C14.25 5.81383 14.4454 6.09448 14.7397 6.20339L15.4368 6.46131C16.4151 6.82333 16.6809 6.93879 16.8711 7.12894C17.0612 7.31909 17.1767 7.5849 17.5387 8.56325L17.7966 9.26028C17.9055 9.5546 18.1862 9.75 18.5 9.75C18.8138 9.75 19.0945 9.5546 19.2034 9.26028L19.4613 8.56325C19.8233 7.5849 19.9388 7.31909 20.1289 7.12894C20.3191 6.93879 20.5849 6.82333 21.5633 6.46131L22.2603 6.20339C22.5546 6.09448 22.75 5.81383 22.75 5.5C22.75 5.18617 22.5546 4.90552 22.2603 4.79661L21.5633 4.53869C20.5849 4.17667 20.3191 4.06121 20.1289 3.87106C19.9388 3.68091 19.8233 3.4151 19.4613 2.43675L19.2034 1.73972ZM13.0154 5.25194C12.553 5.25 12.0656 5.25 11.5517 5.25H11.4511H11.451H11.451C9.25332 5.24999 7.53926 5.24999 6.20359 5.40121C4.84779 5.55471 3.76798 5.87382 2.90814 6.59789C2.02969 7.33764 1.62465 8.29409 1.43329 9.49267C1.24996 10.641 1.24998 12.1045 1.25 13.9344V14.0655V14.0655C1.24998 15.8955 1.24996 17.359 1.43329 18.5073C1.62465 19.7059 2.02969 20.6624 2.90814 21.4021C3.76798 22.1262 4.84779 22.4453 6.20359 22.5988C7.53926 22.75 9.25331 22.75 11.451 22.75H11.5489C13.7466 22.75 15.4608 22.75 16.7964 22.5988C18.1522 22.4453 19.232 22.1262 20.0919 21.4021C20.9703 20.6624 21.3754 19.7059 21.5667 18.5073C21.75 17.359 21.75 15.8955 21.75 14.0655V13.9345C21.75 12.1045 21.75 10.641 21.5667 9.49267C21.4774 8.93347 21.3416 8.42697 21.133 7.9706C21.0893 7.98927 21.0518 8.00584 21.0203 8.02034C20.9463 8.18097 20.8183 8.49803 20.6336 8.99705L20.3757 9.69407C20.0853 10.4789 19.3369 11 18.5 11C17.6631 11 16.9147 10.4789 16.6243 9.69407L16.3664 8.99705C16.1817 8.49803 16.0537 8.18097 15.9797 8.02034C15.819 7.94635 15.502 7.81828 15.003 7.63363L14.3059 7.3757C13.5211 7.08527 13 6.33688 13 5.5C13 5.4163 13.0052 5.3335 13.0154 5.25194ZM12 9.25C11.5858 9.25 11.25 9.58579 11.25 10V18C11.25 18.4142 11.5858 18.75 12 18.75C12.4142 18.75 12.75 18.4142 12.75 18V10C12.75 9.58579 12.4142 9.25 12 9.25ZM8.25 12C8.25 11.5858 8.58579 11.25 9 11.25C9.41422 11.25 9.75 11.5858 9.75 12V16C9.75 16.4142 9.41422 16.75 9 16.75C8.58579 16.75 8.25 16.4142 8.25 16V12ZM6 12.25C5.58579 12.25 5.25 12.5858 5.25 13V15C5.25 15.4142 5.58579 15.75 6 15.75C6.41422 15.75 6.75 15.4142 6.75 15V13C6.75 12.5858 6.41422 12.25 6 12.25ZM15.75 12C15.75 11.5858 15.4142 11.25 15 11.25C14.5858 11.25 14.25 11.5858 14.25 12V16C14.25 16.4142 14.5858 16.75 15 16.75C15.4142 16.75 15.75 16.4142 15.75 16V12ZM18 12.25C18.4142 12.25 18.75 12.5858 18.75 13V15C18.75 15.4142 18.4142 15.75 18 15.75C17.5858 15.75 17.25 15.4142 17.25 15V13C17.25 12.5858 17.5858 12.25 18 12.25Z"
        fill={color}
      />
    </svg>
  );
}

// Action-bar siblings — three non-audio tiles (attach · text · dict)
// that stagger in DIRECTLY at their widget action-bar positions (no
// migration). All keep their full 168px size + native card bg + border +
// shadow throughout — sizes never change. Only the TEXT tile has an
// in-place transformation: its AB icon fades out, the inside fills with
// a muted bg, and "Type a message…" placeholder text fades in.
function ActionBarIntro({ localTime, T }) {
  if (localTime >= T.iconToVideoDone) return null;

  const ICON     = 76;
  const STAGGER  = 0.10;
  const audioIndex = ACTION_BAR_AUDIO_INDEX;

  // Text-input transformation timing — uses the existing widget-fit beats.
  const tInput = clamp((localTime - T.widgetFitFrom) / (T.widgetFitDone - T.widgetFitFrom), 0, 1);
  const eInput = Easing.easeInOutCubic(tInput);

  // After the record zoom kicks in, all siblings fade out so the voice
  // icon takes focus on its way to becoming the video frame.
  const tZoom = clamp((localTime - T.recordZoomFrom) / (T.recordZoomDone - T.recordZoomFrom), 0, 1);
  const eZoom = Easing.easeInOutCubic(tZoom);
  const widgetFadeOut = 1 - eZoom;

  const tiles = [
    { key: 'text',  Icon: NudgeText,       label: '' },           // blank label
    { key: 'audio', Icon: NudgeMic,        label: 'Audio' },      // not rendered — lives in MorphFrame
    { key: 'attach',Icon: NudgeAttachment, label: 'Attachments' },
    { key: 'dict',  Icon: NudgeSpeaker,    label: 'Dictation' },
  ];

  // Labels for ALL FOUR tile positions — fade in with entry stagger,
  // fade out during widget fit. The audio label is rendered separately
  // since the audio tile itself lives in MorphFrame.
  const renderLabel = (i) => {
    const label = tiles[i].label;
    if (!label) return null;
    const cx = tileInitialCX(i);
    const tileEnter = clamp((localTime - (T.introFadeIn + i * STAGGER)) / 0.55, 0, 1);
    const eEnter = Easing.easeOutBack(tileEnter);
    const enterY = (1 - eEnter) * 28;
    const enterOp = clamp(tileEnter * 1.6, 0, 1);
    return (
      <span
        key={`label-${i}`}
        className="font-semibold absolute"
        style={{
          left: cx,
          top: VM_CENTER_Y + ACTION_BAR_TILE / 2 + 22,
          transform: `translate(-50%, ${enterY}px)`,
          fontSize: 18,
          letterSpacing: '0.02em',
          textTransform: 'uppercase',
          color: 'hsl(var(--muted-foreground))',
          opacity: enterOp * (1 - eInput) * widgetFadeOut,
          whiteSpace: 'nowrap',
          pointerEvents: 'none',
        }}
      >
        {label}
      </span>
    );
  };

  return (
    <>
      {tiles.map((tile, i) => {
        if (i === audioIndex) return null;
        const dest = widgetDestForTile(i);

        const startCx = tileInitialCX(i);
        const startW  = ACTION_BAR_TILE;

        const cx = startCx + (dest.cx - startCx) * eInput;
        const cy = dest.cy;
        const w  = startW + (dest.w - startW) * eInput;
        const h  = dest.h;
        const radius = dest.radius;

        // Stagger entry in place at INITIAL (compact-row) position.
        const tileEnter = clamp((localTime - (T.introFadeIn + i * STAGGER)) / 0.55, 0, 1);
        const eEnter = Easing.easeOutBack(tileEnter);
        const enterScale = 0.80 + 0.20 * eEnter;
        const enterY     = (1 - eEnter) * 28;
        const enterOp    = clamp(tileEnter * 1.6, 0, 1);

        // Card surface (bg + border + shadow) fades out for tiles that
        // MERGE INTO the text input (attach). The icon glyph stays.
        const cardSurfaceOp = dest.mergedIntoText ? (1 - eInput) : 1;

        // Dict fades out in place during the widget fit (not always
        // available — voice rolls onto its slot).
        const dictFadeOp = dest.fadesOut ? (1 - clamp((eInput - 0.20) / 0.50, 0, 1)) : 1;

        // Text-input in-place transformation: icon fades out, muted bg
        // fills the inside, placeholder text fades in.
        const eIconSwap     = dest.isInput ? clamp((eInput - 0.30) / 0.50, 0, 1) : 0;
        const iconOp        = dest.isInput ? (1 - eIconSwap) : 1;
        const mutedBgOp     = dest.isInput ? eIconSwap : 0;
        const placeholderOp = dest.isInput ? clamp((eIconSwap - 0.20) / 0.50, 0, 1) : 0;

        return (
          <div
            key={tile.key}
            className="absolute"
            style={{
              left: cx - w / 2,
              top:  cy - h / 2,
              width: w,
              height: h,
              opacity: enterOp * widgetFadeOut * dictFadeOp,
              willChange: 'opacity, transform',
              pointerEvents: 'none',
            }}
          >
            {/* Card surface — bg + border + shadow + muted-bg-overlay.
                Fades out as a unit for tiles that merge into the text
                input (attach). */}
            <div
              className="squircle absolute inset-0"
              style={{
                borderRadius: radius,
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04), 0 14px 32px hsl(231 30% 14% / 0.10)',
                transform: `translateY(${enterY}px) scale(${enterScale})`,
                transformOrigin: 'center',
                cornerShape: 'squircle',
                WebkitCornerShape: 'squircle',
                overflow: 'hidden',
                opacity: cardSurfaceOp,
              }}
            >
              {dest.isInput && mutedBgOp > 0 && (
                <div
                  className="absolute"
                  style={{
                    left: MUTED_PILL_LEFT_X,
                    top: TEXT_CARD_INNER_PAD,
                    right: TEXT_CARD_INNER_PAD,
                    bottom: TEXT_CARD_INNER_PAD,
                    background: 'hsl(var(--muted))',
                    borderRadius: (h - TEXT_CARD_INNER_PAD * 2) / 2,
                    opacity: mutedBgOp,
                  }}
                />
              )}
            </div>

            {/* Icon glyph — sibling of the card surface so its opacity is
                INDEPENDENT (attach's icon stays visible while its card
                surface fades during the merge-into-text). Centered. */}
            {iconOp > 0 && (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  opacity: iconOp,
                  transform: `translateY(${enterY}px) scale(${enterScale})`,
                  transformOrigin: 'center',
                  pointerEvents: 'none',
                }}
              >
                <tile.Icon size={ICON} color="hsl(var(--foreground))" />
              </div>
            )}

            {/* Placeholder text — only the text input. Positioned AFTER
                where the attach icon lands inside the muted pill. */}
            {dest.isInput && placeholderOp > 0 && (
              <span
                className="absolute"
                style={{
                  left: PLACEHOLDER_LEFT,
                  top: '50%',
                  transform: `translateY(calc(-50% + ${enterY}px)) scale(${enterScale})`,
                  transformOrigin: 'left center',
                  fontSize: 38,
                  color: 'hsl(var(--muted-foreground))',
                  letterSpacing: '-0.005em',
                  opacity: placeholderOp,
                  pointerEvents: 'none',
                  whiteSpace: 'nowrap',
                }}
              >
                Type a message…
              </span>
            )}
          </div>
        );
      })}

      {/* Labels under each tile — text label is blank, others show
          their feature names. Fade in with entry, fade out during
          widget fit. */}
      {[0, 1, 2, 3].map(i => renderLabel(i))}
    </>
  );
}

// Animated waveform — matches the reference image 2: ~14 chunky bars,
// pure white, varied heights forming a natural wave silhouette. Bars
// idle-pulse via sine over localTime; `revealAt` ramps them in
// left → right after the morph lands.
function VoiceWaveform({ count = 56, revealAt, localTime, height = 56 }) {
  const reveal = clamp((localTime - revealAt) / 0.45, 0, 1);
  return (
    <div
      className="flex items-center"
      style={{
        flex: 1,
        height,
        justifyContent: 'space-between',
      }}
    >
      {Array.from({ length: count }).map((_, i) => {
        const t = i / (count - 1);
        const localReveal = clamp((reveal - t * 0.5) * 2.5, 0, 1);
        if (localReveal <= 0) {
          // Reserve a slot so space-between keeps even distribution
          // across the full width while the bars stagger in.
          return <div key={i} style={{ width: 4 }} />;
        }
        // Composite shape: large sine envelope × small flutter so the wave
        // has a clear "spoken sentence" silhouette rather than uniform noise.
        const envelope = Math.sin(t * Math.PI);                     // 0 → 1 → 0
        const flutter  = (Math.sin(localTime * 5.4 + i * 0.55) + 1) * 0.5;
        const peak = 0.30 + envelope * 0.55 + flutter * 0.20;       // 0.30 → ~1.05
        const h = Math.max(8, height * Math.min(1, peak) * localReveal);
        return (
          <div
            key={i}
            style={{
              width: 4,
              height: h,
              borderRadius: 999,
              background: '#fff',
            }}
          />
        );
      })}
    </div>
  );
}

// Centerpiece — same DOM div for the entire video → user-bubble morph.
// Pre-morph: large video frame at scene center.
// During morph: drifts up-right toward the chat slot while contracting,
// background crossfades to primary, radius rounds to a chat tail.
// Post-morph: small voice-message bubble at the user-right slot.
function MorphFrame({ localTime, T, videoRef }) {
  // ════════════════════════════════════════════════════════════════════════
  // Single continuous element — flows through every phase as ONE DOM div:
  //   Phase A  (0 → recordZoomFrom)  audio tile in action-bar position
  //   Phase B  (recordZoomFrom → recordZoomDone)  slides + scales to center
  //   Phase C  (iconToVideoFrom → iconToVideoDone)  morphs into video frame
  //   Phase D  (iconToVideoDone → squashFrom)  video frame, video plays
  //   Phase E  (squashFrom → squashDone)  pre-morph squash
  //   Phase F  (morphFrom → morphDone)  drifts/contracts to chat slot
  //   Phase G  (morphDone → fadeOutFrom)  voice bubble at chat slot
  // Inside this single element are layered children (card · gradient ·
  // mic glyph · video · bubble interior) whose opacities are gated by
  // phase. The element's geometry (cx, cy, w, h, radius) is one
  // continuous interpolation — never two separate divs crossfading.
  // ════════════════════════════════════════════════════════════════════════

  const PEAK   = ACTION_BAR_PEAK_SIZE;            // ~411 — post-zoom diameter
  const TILE   = ACTION_BAR_TILE;                 // 168
  const widgetVoice = widgetDestForTile(ACTION_BAR_AUDIO_INDEX);
  const initialAudioCX = tileInitialCX(ACTION_BAR_AUDIO_INDEX);

  // ─── Phase progress ─────────────────────────────────────────────────────
  const tEnter = clamp((localTime - T.introFadeIn) / 0.55, 0, 1);
  const eEnter = Easing.easeOutBack(tEnter);

  const tWidget = clamp((localTime - T.widgetFitFrom) / (T.widgetFitDone - T.widgetFitFrom), 0, 1);
  const eWidget = Easing.easeInOutCubic(tWidget);

  // Voice zoom — split into HOLD → PRESS → ZOOM sub-phases so the
  // press reads as a real button-tap rather than an instant transition.
  //   0.00 → 0.25  HOLD   — voice tile sits at its widget slot
  //   0.25 → 0.45  PRESS  — scale dips down (1 → 0.88) and springs back
  //   0.45 → 1.00  ZOOM   — actual translate + scale-up to canvas center
  const tZoomRaw = clamp((localTime - T.recordZoomFrom) / (T.recordZoomDone - T.recordZoomFrom), 0, 1);
  const ZOOM_HOLD_END  = 0.25;
  const ZOOM_PRESS_END = 0.45;
  const tZoom = tZoomRaw < ZOOM_PRESS_END ? 0 : (tZoomRaw - ZOOM_PRESS_END) / (1 - ZOOM_PRESS_END);
  const eZoom = Easing.easeInOutCubic(tZoom);
  // Press scale on the voice tile — only during the press sub-phase.
  let voicePressScale = 1;
  if (tZoomRaw >= ZOOM_HOLD_END && tZoomRaw < ZOOM_PRESS_END) {
    const pt = (tZoomRaw - ZOOM_HOLD_END) / (ZOOM_PRESS_END - ZOOM_HOLD_END);
    voicePressScale = 1 - 0.12 * Math.sin(pt * Math.PI);   // 1 → 0.88 → 1
  }

  const tIcon  = clamp((localTime - T.iconToVideoFrom) / (T.iconToVideoDone - T.iconToVideoFrom), 0, 1);
  const eIcon  = Easing.easeInOutCubic(tIcon);

  const tSquash = clamp((localTime - T.squashFrom) / (T.squashDone - T.squashFrom), 0, 1);
  const eSquash = Easing.easeInCubic(tSquash);

  const tMorph = clamp((localTime - T.morphFrom) / (T.morphDone - T.morphFrom), 0, 1);
  const eMorph = Easing.easeOutBack(tMorph);
  const eDrift = Easing.easeInOutCubic(tMorph);

  // ─── Pre-video geometry ─────────────────────────────────────────────────
  // Audio tile flow:
  //   initial compact-row slot → widget voice slot (during widget fit)
  //   widget voice slot       → canvas center (during zoom)
  //   peak circle             → video frame (during icon→video morph)
  const widgetCx = initialAudioCX + (widgetVoice.cx - initialAudioCX) * eWidget;
  const widgetCy = VM_CENTER_Y;
  // Tile size doesn't change during widget fit (168 throughout).
  const widgetW   = TILE;
  const widgetH   = TILE;
  const widgetRad = TILE / 2;

  // Zoom: widget voice slot → canvas center (size grows TILE → PEAK).
  const zoomedCx  = widgetCx + (VM_CENTER_X - widgetCx) * eZoom;
  const zoomedCy  = widgetCy + (VM_CENTER_Y - widgetCy) * eZoom;
  const zoomedW   = widgetW + (PEAK - widgetW) * eZoom;
  const zoomedH   = widgetH + (PEAK - widgetH) * eZoom;
  const zoomedRad = widgetRad + (PEAK / 2 - widgetRad) * eZoom;

  // Icon→video morph: peak circle at center → video frame.
  const preCx  = zoomedCx;
  const preCy  = zoomedCy;
  const preW   = tIcon > 0 ? PEAK + (VM_VIDEO_W - PEAK) * eIcon : zoomedW;
  const preH   = tIcon > 0 ? PEAK + (VM_VIDEO_H - PEAK) * eIcon : zoomedH;
  const preRad = tIcon > 0
    ? (PEAK / 2) + (28 - PEAK / 2) * eIcon
    : zoomedRad;

  // ─── Video → bubble morph geometry ──────────────────────────────────────
  const bubbleCx  = VM_CENTER_X + (VM_USER_CX - VM_CENTER_X) * eDrift;
  const bubbleCy  = VM_CENTER_Y + (VM_USER_CY - VM_CENTER_Y) * eDrift;
  const bubbleW   = VM_VIDEO_W + (VM_USER_W - VM_VIDEO_W) * eMorph;
  const bubbleH   = VM_VIDEO_H + (VM_USER_H - VM_VIDEO_H) * eMorph;
  const bubbleRad = 28 + (VM_USER_H / 2 - 28) * clamp(tMorph * 1.5, 0, 1);

  // ─── Final geometry — pick pre-video or bubble pipeline ────────────────
  const inBubblePhase = tMorph > 0;
  const cx       = inBubblePhase ? bubbleCx  : preCx;
  const cy       = inBubblePhase ? bubbleCy  : preCy;
  const w        = inBubblePhase ? bubbleW   : preW;
  const h        = inBubblePhase ? bubbleH   : preH;
  const cornerR  = inBubblePhase ? bubbleRad : preRad;

  // ─── Squash transform — only in pre-bubble phase, decays into morph ─────
  const squashRelax = 1 - tMorph;
  const scaleX = 1 + 0.04 * eSquash * squashRelax;
  const scaleY = 1 - 0.16 * eSquash * squashRelax;

  // ─── Entry spring + landing spring ──────────────────────────────────────
  // Pre-zoom entry: subtle scale-up + Y-drop (only during phase A).
  const entryScale = tZoom > 0 ? 1 : (0.84 + 0.16 * eEnter);
  const entryY     = tZoom > 0 ? 0 : (1 - eEnter) * 22;
  // Landing spring at bubble apex.
  const tLanding = clamp((tMorph - 0.75) / 0.25, 0, 1);
  const landingSpring = 1 + 0.04 * Math.sin(tLanding * Math.PI);
  // Idle hover-pulse on the audio tile before zoom kicks.
  const idleP = (tEnter >= 1 && tZoom < 0.05) ? 1 + 0.04 * Math.sin(localTime * 3.4) : 1;

  // ─── Whole-element opacity (entry fade) ─────────────────────────────────
  const containerOpacity = clamp(tEnter * 1.5, 0, 1);
  if (containerOpacity <= 0.001) return null;

  // ─── Inner-layer opacities ──────────────────────────────────────────────
  // Card bg: visible throughout the entire pre-bubble phase (action-bar
  // tile → widget tile → zoomed tile). Fades only when the icon→video
  // morph reveals the video underneath.
  const cardBgOp = 1 - eIcon;
  // Primary gradient bg: only used for the chat bubble after the video →
  // bubble morph has progressed past 50%.
  const gradientBgOp = clamp((tMorph - 0.5) / 0.2, 0, 1);
  // Mic icon glyph: visible Phase A → B → through zoom, fades during
  // the icon→video morph.
  const micOp = 1 - clamp((tIcon - 0.15) / 0.55, 0, 1);
  // Video element: ramps in during icon morph, fades out during bubble morph.
  const videoEnterOp  = eIcon;
  const videoExitOp   = 1 - clamp((tMorph - 0.10) / 0.40, 0, 1);
  const videoOpacity  = videoEnterOp * videoExitOp;
  // Bubble interior (play + waveform + 12s): fades in during bubble morph.
  const bubbleOpacity = clamp((tMorph - 0.55) / 0.40, 0, 1);

  // ─── Outer shadow + border ──────────────────────────────────────────────
  // Both live on the OUTER container so they don't get clipped by
  // overflow:hidden. Card-style throughout the action-bar / widget-fit /
  // zoom phases (the audio tile stays a button until the video reveals
  // itself). Bubble-style after the bubble morph crosses 50%. The card
  // shadow attenuates with eIcon so it dissolves with the bg.
  const bubbleShadow = '0 14px 34px hsl(231 90% 50% / 0.40), 0 4px 10px hsl(231 90% 50% / 0.22), inset 0 1px 0 hsl(0 0% 100% / 0.22)';
  const inBubbleShape = inBubblePhase && gradientBgOp > 0.5;
  const cardStrength = 1 - eIcon;
  let outerBorder, outerShadow;
  if (inBubbleShape) {
    outerBorder = '1px solid hsl(231 90% 50%)';
    outerShadow = bubbleShadow;
  } else if (cardStrength > 0.05) {
    outerBorder = `1px solid hsl(var(--border) / ${cardStrength})`;
    // Softer, more diffused shadow — single big-blur low-alpha for a
    // gentle ambient drop instead of the hard-edged double layer.
    outerShadow = `0 30px 80px hsl(231 30% 14% / ${0.06 * cardStrength})`;
  } else {
    outerBorder = 'none';
    outerShadow = 'none';
  }

  // The mic icon stays at its full action-bar tile size (76px) all the
  // way through the widget-fit phase since the tile itself doesn't
  // shrink. It only scales up during the record zoom (76 → ~140) and
  // fades during the icon→video morph.
  const micSize = 76 + (140 - 76) * eZoom;

  // Voice tile rolls one full rotation while sliding to dict's old slot
  // during the widget-fit phase. eWidget eases the rotation so it speeds
  // up mid-flight and settles back to 0° (= 360°) at the end.
  const voiceRotation = 360 * eWidget;

  return (
    <div
      className="squircle"
      style={{
        position: 'absolute',
        left: cx,
        top: cy,
        width: w,
        height: h,
        transform: `translate(-50%, -50%) translateY(${entryY}px) rotate(${voiceRotation}deg) scaleX(${scaleX * landingSpring * idleP * entryScale * voicePressScale}) scaleY(${scaleY * landingSpring * idleP * entryScale * voicePressScale})`,
        transformOrigin: 'center',
        borderRadius: cornerR,
        border: outerBorder,
        boxShadow: outerShadow,
        overflow: 'hidden',
        opacity: containerOpacity,
        cornerShape: 'squircle',
        WebkitCornerShape: 'squircle',
        willChange: 'width, height, border-radius, transform, left, top, opacity',
      }}
    >
      {/* Soft white card bg — visible during pre-video phases */}
      <div
        className="absolute inset-0"
        style={{
          background: 'hsl(var(--card))',
          opacity: cardBgOp,
        }}
      />

      {/* Primary gradient bg — only for the chat bubble post-morph */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
          opacity: gradientBgOp,
        }}
      />

      {/* Video layer — fades in during icon→video morph, fades out during
          bubble morph */}
      <video
        ref={videoRef}
        src={voiceShootUrl}
        muted
        playsInline
        loop
        style={{
          position: 'absolute', inset: 0,
          width: '100%', height: '100%',
          objectFit: 'cover',
          opacity: videoOpacity,
          transition: 'none',
        }}
      />

      {/* Mic icon glyph — pre-video phases. Color stays foreground (dark)
          throughout so it reads consistently on the white card and doesn't
          flip mid-zoom. */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: micOp,
          color: 'hsl(var(--foreground))',
          pointerEvents: 'none',
        }}
      >
        <NudgeMic size={micSize} color="currentColor" />
      </div>

      {/* Voice-bubble interior — Apple-style: large play triangle + clean
          white wave + readable duration. Spec from reference image 2. */}
      <div
        className="absolute inset-0 flex items-center"
        style={{
          paddingLeft: 22,
          paddingRight: 22,
          gap: 14,
          opacity: bubbleOpacity,
          color: '#fff',
        }}
      >
        {/* Play triangle — nudge solid-rounded, no disc background. The
            icon itself IS the affordance, like the reference. */}
        <span
          className="inline-flex items-center justify-center shrink-0"
          style={{
            color: '#fff',
            filter: 'drop-shadow(0 2px 4px hsl(231 90% 30% / 0.32))',
          }}
        >
          <NudgePlay size={34} color="#fff" />
        </span>

        <VoiceWaveform
          count={14}
          revealAt={T.morphDone - 0.15}
          localTime={localTime}
          height={48}
        />

        <span
          className="shrink-0"
          style={{
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '-0.01em',
            fontVariantNumeric: 'tabular-nums',
            color: '#fff',
          }}
        >
          12s
        </span>
      </div>
    </div>
  );
}

// Transcribing line — sits between the audio bubble and the bot reply.
// "Transcribing:" label + the user's transcribed sentence, single-line
// (line-clamp 1) with a shimmer sweeping across the body text to sell the
// "AI is converting voice → text in realtime" beat.
function TranscribingLine({ localTime, T, transcript }) {
  const tIn  = clamp((localTime - T.transcribeFrom) / 0.35, 0, 1);
  const tOut = clamp((localTime - T.transcribeOutFrom) / 0.35, 0, 1);
  const opacity = Easing.easeOutCubic(tIn) * (1 - tOut);
  if (opacity <= 0.001) return null;

  // Phase A — "Transcribing..." with shimmer. Phase B — transcript
  // text reveals, replacing the placeholder with a 0.2s crossfade.
  const swapAt    = T.transcribeSwap;
  const tSwap     = clamp((localTime - swapAt) / 0.20, 0, 1);
  const phaseAOp  = 1 - tSwap;
  const phaseBOp  = tSwap;

  const baseStyle = {
    fontSize: 26,
    fontWeight: 400,
    letterSpacing: '-0.005em',
    display: '-webkit-box',
    WebkitLineClamp: 1,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 920,
    whiteSpace: 'nowrap',
  };

  // Align with the bot bubble's left edge (avatar 76 + gap 18 = 94).
  const BUBBLE_OFFSET = 76 + 18;

  return (
    <div
      className="absolute"
      style={{
        left: VM_BOT_LEFT + BUBBLE_OFFSET,
        top: VM_BOT_TOP - 52,
        opacity,
        maxWidth: 700,                          /* 1:1: bubble must fit 1080-wide canvas (was 940) */
        willChange: 'opacity',
        position: 'absolute',
      }}
    >
      {/* Phase A — shimmering "Transcribing..." */}
      {phaseAOp > 0.001 && (
        <span
          className="vm-shimmer"
          style={{
            ...baseStyle,
            position: 'absolute',
            left: 0, top: 0,
            opacity: phaseAOp,
          }}
        >
          Transcribing...
        </span>
      )}

      {/* Phase B — actual transcript, no shimmer. Foreground muted so
          it reads as quoted user speech rather than the bot reply. */}
      {phaseBOp > 0.001 && (
        <span
          style={{
            ...baseStyle,
            position: 'absolute',
            left: 0, top: 0,
            color: 'hsl(var(--foreground) / 0.62)',
            opacity: phaseBOp,
            fontStyle: 'italic',
          }}
        >
          “{transcript}”
        </span>
      )}
    </div>
  );
}

// Bot reply bubble — full pill-rounded, springs in below the user voice
// bubble. Mirrors the gray "Sounds great!" reference: very rounded, big
// readable type, soft muted background. Spring entry uses easeOutBack
// (same DNA as the chat-bubbles Lift atom).
function BotReply({ localTime, T, replyText }) {
  // Spring entry — easeOutBack scale + translateY rise + opacity ramp.
  const tIn = clamp((localTime - T.replyFrom) / (T.replyDone - T.replyFrom), 0, 1);
  const eIn = Easing.easeOutBack(tIn);
  const opacity = clamp(tIn * 1.6, 0, 1);
  const scale = 0.92 + 0.08 * eIn;
  const translateY = (1 - eIn) * 22;

  // Typewriter — chars-per-second reveal of the AI reply text.
  const typeStart = T.replyDone - 0.15;
  const TYPE_CPS  = 36;
  const elapsed   = Math.max(0, localTime - typeStart);
  const charsToShow = Math.min(replyText.length, Math.floor(elapsed * TYPE_CPS));
  const visible   = replyText.slice(0, charsToShow);
  const cursorOn  = charsToShow < replyText.length && Math.floor(localTime * 3) % 2 === 0;

  if (localTime < T.replyFrom - 0.05) return null;

  // Audio-mode crossfade — once Auto Dictation is enabled, the typed
  // reply fades out and a waveform + pulsing speaker fades in.
  const tAudio = clamp((localTime - T.audioModeFrom) / (T.audioModeDone - T.audioModeFrom), 0, 1);
  const eAudio = Easing.easeInOutCubic(tAudio);
  const textOp = 1 - eAudio;
  const audioOp = eAudio;

  // Speaker icon pulse — scale 1 → 1.18 sine pulse to indicate playback.
  const speakerPulse = 1 + 0.18 * (Math.sin(localTime * 4.2) * 0.5 + 0.5);

  // Wave bar count + idle motion. Bars use a sine envelope across the row
  // multiplied by per-bar flutter so it reads as "speech rhythm". Count
  // is high enough that with `justify-content: space-between` the bars
  // distribute across the full available width without leaving a gap.
  const WAVE_BAR_COUNT = 56;
  const WAVE_HEIGHT = 44;

  // ─── Dictation icon — laid out as a flex sibling of the bubble ──────
  // Spring in, tap (bounce + 360° spin + grey→primary color), then slide
  // LEFT via translateX into the bubble (z-index < bubble) and shrink.
  const tDictAppear = clamp((localTime - T.dictIconFrom) / (T.dictIconAppearDone - T.dictIconFrom), 0, 1);
  const eDictAppear = Easing.easeOutBack(tDictAppear);
  const tDictTap    = clamp((localTime - T.dictIconTapFrom) / (T.dictIconTapDone - T.dictIconTapFrom), 0, 1);

  // Dict tap — HOLD → CLICK pattern. The icon settles for ~30% of the
  // tap window, THEN at the click moment EVERYTHING reacts together —
  // press scale dips, rotation kicks in, color flips. So all visual
  // feedback is synced to the cursor's click moment, not running ahead.
  const DICT_TAP_HOLD_END = 0.30;
  const tDictPress = clamp((tDictTap - DICT_TAP_HOLD_END) / (1 - DICT_TAP_HOLD_END), 0, 1);
  const eDictPress = Easing.easeOutCubic(tDictPress);

  // Press scale — only during press window (after hold).
  let dictTapPulse = 1;
  if (tDictTap >= DICT_TAP_HOLD_END && tDictTap < 1) {
    dictTapPulse = 1 - 0.20 * Math.sin(tDictPress * Math.PI);  // 1 → 0.80 → 1
  }
  // Rotation — only during press (kicks in AT click, not before).
  const dictRotation = 360 * eDictPress;
  // Color — flips just after the click moment.
  const dictIsOn     = tDictPress > 0.10;
  // Icon STAYS in place after the press — no slide-behind. It now plays
  // the role of the speaker indicator (since the waveform inside the
  // bubble no longer renders one) and lives on as the active "On"
  // button next to the bubble until the chat exits.
  const dictBaseScale = eDictAppear * dictTapPulse;
  const dictOp       = eDictAppear;
  const dictVisible  = tDictAppear > 0.001;

  const dictBg = dictIsOn
    ? 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)'
    : 'hsl(var(--muted))';
  const dictBorder = dictIsOn ? '1px solid hsl(231 90% 50%)' : '1px solid hsl(var(--border))';
  const dictShadow = dictIsOn
    ? '0 6px 18px hsl(231 90% 50% / 0.32), inset 0 1px 0 hsl(0 0% 100% / 0.22)'
    : '0 1px 2px hsl(0 0% 0% / 0.04), inset 0 1px 0 hsl(0 0% 100% / 0.55)';
  const dictColor  = dictIsOn ? '#ffffff' : 'hsl(var(--foreground))';

  return (
    <div
      className="flex items-end"
      style={{
        position: 'absolute',
        left: VM_BOT_LEFT,
        top: VM_BOT_TOP,
        gap: 18,
        opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        transformOrigin: 'left bottom',
        willChange: 'transform, opacity',
      }}
    >
      {/* Bot avatar disc */}
      <div
        className="flex items-center justify-center shrink-0 rounded-full overflow-hidden"
        style={{
          width: 76, height: 76,
          background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
          boxShadow: '0 4px 14px hsl(231 90% 50% / 0.30), inset 0 1px 0 hsl(0 0% 100% / 0.22)',
        }}
      >
        <img
          src={yourgptLogoUrl}
          alt=""
          aria-hidden
          style={{
            width: '62%',
            height: '62%',
            objectFit: 'contain',
            filter: 'brightness(0) invert(1)',
            display: 'block',
          }}
        />
      </div>

      {/* Reply bubble — squircle rounded-rect (NOT pill) so the corners
          read as iOS-style continuous curve, not fully-rounded ends.
          Size locked by hidden full-text placeholder (CSS grid, both
          children in cell 1/1) so the typewriter can't grow the bubble
          as chars stream in. Per userinterface-wiki
          container-two-div-pattern. */}
      <div
        className="squircle relative"
        style={{
          background: '#ffffff',
          borderRadius: 32,
          padding: '22px 36px',
          maxWidth: 600,                        /* 1:1: trimmed from 760 to fit 1080-wide canvas */
          border: '1px solid hsl(var(--border))',
          boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04), 0 8px 24px hsl(231 30% 14% / 0.06)',
          cornerShape: 'squircle',
          WebkitCornerShape: 'squircle',
          zIndex: 1,
        }}
      >
        {/* Locked text box — hidden full text reserves size; visible
            typewriter substring sits on top in the same grid cell. */}
        <div style={{ display: 'grid' }}>
          {/* (1) Hidden placeholder — final-text size lock. */}
          <span
            aria-hidden
            style={{
              gridArea: '1 / 1',
              color: 'hsl(var(--foreground))',
              letterSpacing: '-0.012em',
              lineHeight: 1.35,
              fontSize: 32,
              fontWeight: 500,
              visibility: 'hidden',
              whiteSpace: 'pre-wrap',
            }}
          >
            {replyText}
          </span>

          {/* (2) Visible typewriter — same typography so wrapping matches. */}
          <span
            style={{
              gridArea: '1 / 1',
              color: 'hsl(var(--foreground))',
              letterSpacing: '-0.012em',
              lineHeight: 1.35,
              fontSize: 32,
              fontWeight: 500,
              opacity: textOp,
              visibility: textOp > 0.001 ? 'visible' : 'hidden',
              whiteSpace: 'pre-wrap',
            }}
          >
            {visible}
            {cursorOn && (
              <span
                style={{
                  display: 'inline-block',
                  width: 10, height: 28,
                  marginLeft: 4,
                  marginBottom: -5,
                  background: 'hsl(var(--primary))',
                  borderRadius: 3,
                  opacity: textOp,
                }}
              />
            )}
          </span>
        </div>

        {/* Audio-mode layer — absolute, overlays the bubble's interior
            without affecting its size. Fades in via opacity. */}
        <div
          className="absolute inset-0 flex items-center"
          style={{
            padding: '22px 36px',
            gap: 18,
            opacity: audioOp,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        >
          <div
            className="flex items-center"
            style={{
              flex: 1,
              height: WAVE_HEIGHT,
              justifyContent: 'space-between',
            }}
          >
            {Array.from({ length: WAVE_BAR_COUNT }).map((_, i) => {
              const t = i / (WAVE_BAR_COUNT - 1);
              const envelope = Math.sin(t * Math.PI);
              const flutter  = (Math.sin(localTime * 6.0 + i * 0.42) + 1) * 0.5;
              const peak     = 0.30 + envelope * 0.50 + flutter * 0.30;
              const h = Math.max(6, WAVE_HEIGHT * Math.min(1, peak));
              return (
                <div
                  key={i}
                  style={{
                    width: 4,
                    height: h,
                    borderRadius: 999,
                    background: 'hsl(var(--primary))',
                  }}
                />
              );
            })}
          </div>

          {/* Speaker icon removed — the dictation button (sibling of
              the bubble) now plays that role visually. */}
        </div>
      </div>

      {/* Dictation icon — flex sibling of the bubble. Springs in (grey),
          taps with a 360° spin + grey→primary color swap, then translates
          LEFT into the bubble while shrinking. zIndex: -1 during slide
          tucks it behind the bubble's stacking context. align-self
          centers it vertically against the bubble (the rest of the row
          is items-end so the avatar bottom-aligns with the bubble). */}
      {dictVisible && (
        <div
          className="rounded-full flex items-center justify-center shrink-0"
          style={{
            width: 96, height: 96,
            background: dictBg,
            border: dictBorder,
            boxShadow: dictShadow,
            transform: `rotate(${dictRotation}deg) scale(${dictBaseScale})`,
            transformOrigin: 'center',
            opacity: dictOp,
            position: 'relative',
            alignSelf: 'center',
            zIndex: 5,
          }}
        >
          <NudgeSpeaker size={56} color={dictColor} />
        </div>
      )}
    </div>
  );
}

// Dictation activation — only renders the "Auto Dictation Enabled" label
// below the bot bubble (the icon itself lives inside BotReply now as a
// flex sibling so it lays out properly without absolute overlap).
function DictationActivation({ localTime, T }) {
  const tLabel = clamp((localTime - T.dictTextFrom) / (T.dictTextDone - T.dictTextFrom), 0, 1);
  const eLabel = Easing.easeOutBack(tLabel);
  const labelOp    = clamp(tLabel * 1.5, 0, 1);
  const labelScale = 0.86 + 0.14 * eLabel;
  const labelY     = (1 - eLabel) * 14;

  const tOut = clamp((localTime - T.fadeOutFrom) / 0.40, 0, 1);
  const containerOp = 1 - tOut;

  if (labelOp <= 0.001) return null;

  return (
    <div
      className="absolute"
      style={{
        left: VM_BOT_LEFT + 460,
        top:  VM_BOT_TOP + 240,
        transform: `translate(-50%, calc(-50% + ${labelY}px)) scale(${labelScale})`,
        transformOrigin: 'center',
        fontSize: 28,
        fontWeight: 500,                                  // medium, not bold
        color: 'hsl(var(--foreground))',                  // foreground, not primary
        letterSpacing: '-0.005em',
        opacity: labelOp * containerOp,
        whiteSpace: 'nowrap',
        pointerEvents: 'none',
      }}
    >
      Auto Dictation Enabled
    </div>
  );
}

// Section titles that label the three capability beats this scene
// demonstrates: LISTEN (voice messages), TALK (auto-dictation),
// SEE & UNDERSTAND (image messages). Same uppercase muted styling as
// the action-bar tile labels, just bumped in size. Quick crossfades.
function PhaseTitle({ localTime, T }) {
  const titles = [
    // Lead-in — sits above the voice-recording video as the prequel to
    // the LISTEN/TALK/UNDERSTAND triad. Exits as the morph completes,
    // letting "Listen" land as the natural sentence-completion.
    { text: 'An AI Chatbot that…',  from: 3.50,                    out: T.morphDone - 0.05 },
    // Listen — kicks in when the user's transcript shimmers; out as
    // the dictation tap begins.
    { text: 'Listen',            from: T.transcribeFrom,        out: T.dictIconFrom - 0.10 },
    // Talk — bot is now reading aloud; out as the chat exits.
    { text: 'Talk',              from: T.dictIconFrom + 0.10,   out: T.chatExitFrom - 0.20 },
    // See & Understand — image-message beat.
    { text: 'See & Understand',  from: T.chatExitDone + 0.05,   out: T.imgChatExitFrom - 0.10 },
    // Closing punchline — own slide AFTER the image chat fades out.
    {
      text: 'Customer Support, beyond just Text.',
      from: T.punchlineFrom,
      out:  T.punchlineOut,
      isPunchline: true,
    },
  ];

  const tOut = clamp((localTime - T.fadeOutFrom) / (T.fadeOutDone - T.fadeOutFrom), 0, 1);
  const sceneOp = 1 - tOut;

  return (
    <>
      {titles.map((title, i) => {
        const fadeIn  = clamp((localTime - title.from) / 0.25, 0, 1);
        const fadeOut = clamp((localTime - title.out)  / 0.25, 0, 1);
        const op = Easing.easeOutCubic(fadeIn) * (1 - fadeOut);
        if (op <= 0.001) return null;
        const enterY = (1 - Easing.easeOutCubic(fadeIn)) * 8;
        // Punchline gets full-canvas vertical centering since it's the
        // sole element on screen at scene end.
        const isPunch = title.isPunchline;
        return (
          <div
            key={i}
            className="absolute"
            style={{
              ...(isPunch
                ? { inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 120px' }
                : { top: 90, left: 0, right: 0 }),
              textAlign: 'center',
              fontSize: 84,
              lineHeight: 1.06,
              fontWeight: 500,
              letterSpacing: '-0.05em',
              color: isPunch ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
              opacity: op * sceneOp,
              transform: `translateY(${enterY}px)`,
              pointerEvents: 'none',
              willChange: 'opacity, transform',
            }}
          >
            <span style={isPunch ? { maxWidth: 1280 } : undefined}>{title.text}</span>
          </div>
        );
      })}
    </>
  );
}

// Image-message beat — flexbox-laid-out chat with two messages: user
// sends a receipt image + caption referencing an order number, bot
// replies with the tracking info. Each message has a slight spring
// entry (easeOutBack scale + Y-drop + opacity ramp). WhatsApp-style:
// bubbles capped at ~70% of container width.
function ImageMessagePhase({ localTime, T }) {
  if (localTime < T.imgMsgFrom - 0.05) return null;

  // User message spring entry
  const tMsg   = clamp((localTime - T.imgMsgFrom) / (T.imgMsgDone - T.imgMsgFrom), 0, 1);
  const eMsg   = Easing.easeOutBack(tMsg);
  const msgOp    = clamp(tMsg * 1.6, 0, 1);
  const msgScale = 0.94 + 0.06 * eMsg;
  const msgY     = (1 - eMsg) * 14;

  // Bot reply spring entry
  const tReply   = clamp((localTime - T.imgBotReplyFrom) / (T.imgBotReplyDone - T.imgBotReplyFrom), 0, 1);
  const eReply   = Easing.easeOutBack(tReply);
  const replyOp    = clamp(tReply * 1.6, 0, 1);
  const replyScale = 0.94 + 0.06 * eReply;
  const replyY     = (1 - eReply) * 14;

  // Image-chat exit — once the bot reply has finished typing, the whole
  // image-message chat fades out (slight slide up too) so the closing
  // punchline can land alone as its own slide.
  const tImgExit = clamp((localTime - T.imgChatExitFrom) / (T.imgChatExitDone - T.imgChatExitFrom), 0, 1);
  const eImgExit = Easing.easeInCubic(tImgExit);
  const imgExitY = -eImgExit * 60;
  const phaseOp = 1 - eImgExit;

  const USER_TEXT = "I'd like to return a few items from this order.";
  const REPLY = "Got it — order #4291: overcoat, boots, scarf. Which to return, and why?";

  // Bot-reply typewriter — chars stream in once the bubble has sprung in.
  const replyTypeStart = T.imgBotReplyDone - 0.10;
  // Bumped from 38 to 55 cps so the longer (~120 char) "I can refund the
  // overcoat and the boots" reply finishes typing well before the chat
  // exits. With imgChatExitFrom at 18.50 (sprite-local) typing now ends
  // ~17.78, leaving ~0.7s of read time before fade-out.
  const TYPE_CPS = 55;
  const replyElapsed = Math.max(0, localTime - replyTypeStart);
  const replyCharsToShow = Math.min(REPLY.length, Math.floor(replyElapsed * TYPE_CPS));
  const replyVisible = REPLY.slice(0, replyCharsToShow);
  const replyCursorOn = replyCharsToShow < REPLY.length && Math.floor(localTime * 3) % 2 === 0;

  return (
    <div
      className="absolute inset-0"
      style={{
        opacity: phaseOp,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 120px',
        transform: `translateY(${imgExitY}px)`,
        willChange: 'opacity, transform',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 36,
          width: '100%',
          maxWidth: 880,
        }}
      >
        {/* ── User message — right-aligned: bubble + user avatar ─────── */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'flex-end',
            gap: 18,
            opacity: msgOp,
            transform: `translateY(${msgY}px) scale(${msgScale})`,
            transformOrigin: 'right bottom',
            willChange: 'transform, opacity',
          }}
        >
          {/* Image + caption bubble — capped at ~70% of container, squircle */}
          <div
            className="squircle"
            style={{
              maxWidth: '70%',
              width: 460,
              borderRadius: 32,
              background: '#ffffff',
              border: '1px solid hsl(var(--border))',
              boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04), 0 12px 30px hsl(231 30% 14% / 0.10)',
              overflow: 'hidden',
              cornerShape: 'squircle',
              WebkitCornerShape: 'squircle',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Image content — real receipt photo the customer sent. */}
            <div
              style={{
                width: '100%',
                height: 300,
                position: 'relative',
                background: '#1a1a1f',
              }}
            >
              <img
                src={receiptUrl}
                alt=""
                aria-hidden
                style={{
                  position: 'absolute', inset: 0,
                  width: '100%', height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </div>

            {/* Caption */}
            <div
              style={{
                padding: '22px 28px 24px',
                fontSize: 26,
                fontWeight: 500,
                color: 'hsl(var(--foreground))',
                letterSpacing: '-0.005em',
                lineHeight: 1.35,
              }}
            >
              {USER_TEXT}
            </div>
          </div>

          {/* User avatar — real photo (randomuser.me portrait) instead
              of the cartoon LocalAvatar sticker. */}
          <div
            className="shrink-0 rounded-full overflow-hidden"
            style={{
              width: 76,
              height: 76,
              boxShadow: '0 1px 2px hsl(0 0% 0% / 0.06), 0 4px 12px hsl(231 30% 14% / 0.12)',
            }}
          >
            <img
              src={avatarPriyaUrl}
              alt=""
              aria-hidden
              style={{
                width: '100%', height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          </div>
        </div>

        {/* ── Bot reply — left-aligned: bot avatar + text bubble ─────── */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-start',
            alignItems: 'flex-end',
            gap: 18,
            opacity: replyOp,
            transform: `translateY(${replyY}px) scale(${replyScale})`,
            transformOrigin: 'left bottom',
            willChange: 'transform, opacity',
          }}
        >
          {/* Bot avatar */}
          <div
            className="flex items-center justify-center shrink-0 rounded-full overflow-hidden"
            style={{
              width: 76, height: 76,
              background: 'linear-gradient(135deg, hsl(231 100% 65%) 0%, hsl(231 90% 50%) 100%)',
              boxShadow: '0 4px 14px hsl(231 90% 50% / 0.30), inset 0 1px 0 hsl(0 0% 100% / 0.22)',
            }}
          >
            <img
              src={yourgptLogoUrl}
              alt=""
              aria-hidden
              style={{
                width: '62%', height: '62%',
                objectFit: 'contain',
                filter: 'brightness(0) invert(1)',
                display: 'block',
              }}
            />
          </div>

          {/* Reply bubble — capped at ~70% of container, squircle. Size
              locked via hidden full-text placeholder so the typewriter
              can't grow it (container-two-div-pattern). */}
          <div
            className="squircle"
            style={{
              background: '#ffffff',
              borderRadius: 32,
              padding: '22px 32px',
              maxWidth: '70%',
              border: '1px solid hsl(var(--border))',
              boxShadow: '0 1px 2px hsl(0 0% 0% / 0.04), 0 8px 24px hsl(231 30% 14% / 0.06)',
              cornerShape: 'squircle',
              WebkitCornerShape: 'squircle',
            }}
          >
            <div style={{ display: 'grid' }}>
              {/* (1) Hidden placeholder — final-text size lock */}
              <span
                aria-hidden
                style={{
                  gridArea: '1 / 1',
                  color: 'hsl(var(--foreground))',
                  letterSpacing: '-0.012em',
                  lineHeight: 1.35,
                  fontSize: 28,
                  fontWeight: 500,
                  visibility: 'hidden',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {REPLY}
              </span>

              {/* (2) Visible typewriter */}
              <span
                style={{
                  gridArea: '1 / 1',
                  color: 'hsl(var(--foreground))',
                  letterSpacing: '-0.012em',
                  lineHeight: 1.35,
                  fontSize: 28,
                  fontWeight: 500,
                  whiteSpace: 'pre-wrap',
                }}
              >
                {replyVisible}
                {replyCursorOn && (
                  <span
                    style={{
                      display: 'inline-block',
                      width: 8, height: 24,
                      marginLeft: 4,
                      marginBottom: -4,
                      background: 'hsl(var(--primary))',
                      borderRadius: 2,
                    }}
                  />
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Scene_VoiceMessageMorph() {
  const { localTime } = useSprite();
  const videoRef = React.useRef(null);

  // Beats — sprite-local seconds (0 → 16).
  //   0.0 → 1.2    four tiles stagger in (with feature labels)
  //   1.2 → 2.2    tiles fit into a widget action bar (text expands,
  //                attach merges into the input, voice rolls onto dict)
  //   2.2 → 2.8    voice icon zooms forward to canvas center
  //   2.8 → 3.5    voice-icon element morphs into the video frame
  //   2.8 → 7.8    real-life "sending a voice message" clip plays
  //   3.70 → 4.15  "Just hold to talk." caption
  //   7.8 → 8.2    pre-morph squash
  //   8.2 → 9.2    video → voice bubble morph
  //   8.9          spark burst at apex
  //   9.35 → 10.30 shimmering "Transcribing..."
  //   10.30 → 10.65 swap to actual transcript
  //   10.65 → 11.35 AI bot reply springs in
  //   11.20 → ~13.0 reply text typewriter
  //   13.10 → 13.60 Auto Dictation popup appears
  //   13.50 → 14.20 ai-audio icon "switch on" animation
  //   14.30 → 15.00 bot reply transitions to audio mode
  //   15.20 → 16.0  whole frame fades out into next sprite
  const T = {
    introFadeIn:       0.00,
    widgetFitFrom:     1.20, widgetFitDone:     2.20,
    recordZoomFrom:    2.20, recordZoomDone:    2.80,
    iconToVideoFrom:   2.80, iconToVideoDone:   3.50,
    videoPlay:    2.80,
    captionIn:    3.70, captionDone:   4.15,
    // Even shorter video-hold; everything after shifted by another -1.0s.
    squashFrom:   5.30, squashDone:    5.70,                 // -2.50s total cut from original
    morphFrom:    5.70, morphDone:     6.40,                 // morph 0.70s
    apexAt:       6.10,
    holdFrom:     6.40,
    transcribeFrom:    6.55, transcribeSwap: 7.50, transcribeOutFrom: 18.20,
    replyFrom:    7.85, replyDone:     8.55,
    dictIconFrom:      10.30, dictIconAppearDone: 10.75,
    dictIconTapFrom:   10.75, dictIconTapDone:    11.05,
    audioModeFrom:     11.05, audioModeDone:      11.70,
    dictIconSlideFrom: 11.05, dictIconSlideDone:  11.60,
    dictTextFrom:      11.60, dictTextDone:       12.20,
    // ── Image-message beat ────────────────────────────────────────────
    // chatExitFrom shifted +1.0s to give the dictation moment a real
    // hold (audio mode + label visible long enough to read) before
    // the chat exits. Everything after also shifts by +1.0s.
    chatExitFrom:        13.50, chatExitDone:       14.00,
    imgMsgFrom:          14.10, imgMsgDone:         14.65,
    imgBotReplyFrom:     15.15, imgBotReplyDone:    15.70,
    imgChatExitFrom:     18.50, imgChatExitDone:    19.00,
    punchlineFrom:       19.20, punchlineOut:       21.50,
    fadeOutFrom:  21.50, fadeOutDone:  22.00,
  };

  const TRANSCRIPT  = "Hi, I'd like to book an appointment for a health check-up.";
  const REPLY_TEXT = "Sure, I can help you with that. What day and time works for you?";

  // Timeline-driven video sync — Stage's localTime is the source of truth
  // for `video.currentTime`. The Stage's `playing` flag selects strategy:
  //   • playing === true   → live preview. Let the video play naturally
  //     (smooth audio/decoded-frame cadence) and only re-seek on large
  //     drift (scrub, missed frames, etc.).
  //   • playing === false  → either timeline-scrub OR a frame-accurate
  //     export (claude-studio's pipe-frame loop steps localTime by 1/fps
  //     and waits for `seeked` before capturePage). PAUSE the video and
  //     ALWAYS set currentTime = target — otherwise the <video>'s own
  //     wall-clock playback advances ~100ms per ~16ms timeline step and
  //     the export comes out 6× too fast.
  //
  // Source-fps snapping: the imported voice-shoot video is 24fps but
  // the export runs at 60fps. Without snapping, an arbitrary `target`
  // can fall mid-source-frame, the browser snaps ±0.02s to the nearest
  // 24fps boundary, and the exporter then mis-corrects onto an adjacent
  // source frame — visible as a one-frame "snap shift" in the export.
  // useVideoSourceFps detects the source rate via rVFC; we snap target
  // to that grid so the browser doesn't have to snap at all.
  const { playing } = useTimeline();
  // voice-message-shoot.mp4 is 24fps (verified via ffprobe). Hardcode the
  // hint so the hook skips its destructive auto-detection — without this
  // the detection played the video for ~50–100ms then seeked back, which
  // raced with the parallel-runner capture pipeline at chunk boundaries
  // (visible as the snap-shift glitch at exactly t=7.0s with 4 runners).
  const sourceFps = useVideoSourceFps(videoRef, { hint: 24 });
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = 0;
  }, []);
  React.useEffect(() => {
    const v = videoRef.current;
    if (!v) return;

    const dur = v.duration && Number.isFinite(v.duration) ? v.duration : 0;
    // Before videoPlay: hold at frame 0. After: map (localTime - videoPlay)
    // onto the video's intrinsic duration with looping. Then SNAP to
    // the source video's frame grid so the browser doesn't have to snap.
    const phase  = Math.max(0, localTime - T.videoPlay);
    const rawTarget = dur > 0 ? (phase % dur) : 0;
    const target = snapToSourceFrame(rawTarget, sourceFps);

    if (!playing) {
      // Scrub / export — exact frame, every time. Stamp the requested
      // mediaTime so the export pipeline can verify; with source-fps
      // snapping the browser's seek lands EXACTLY on `target`, so the
      // exporter's fast path succeeds and no iterative correction runs.
      if (!v.paused) v.pause();
      if (dur > 0) {
        v.dataset.kcDesiredTime = String(target);
        if (Math.abs(v.currentTime - target) > 0.001) {
          try { v.currentTime = target; } catch {}
        }
      }
      return;
    }
    // Live preview — clear the stamp so a later pause-then-export starts fresh.
    if (v.dataset.kcDesiredTime != null) delete v.dataset.kcDesiredTime;

    // Live preview path — let it play, drift-correct lazily.
    if (localTime >= T.videoPlay) {
      if (v.paused) v.play().catch(() => {});
    } else if (!v.paused) {
      v.pause();
    }
    if (dur > 0 && Math.abs(v.currentTime - target) > 0.18) {
      try { v.currentTime = target; } catch {}
    }
  }, [localTime, T.videoPlay, playing, sourceFps]);

  // Caption opacity — eyebrow + sub-caption fade in early, fade out as
  // the morph kicks (don't compete with the bubble landing).
  const tCap = clamp((localTime - T.captionIn) / (T.captionDone - T.captionIn), 0, 1);
  const captionFadeOut = clamp((localTime - (T.morphFrom - 0.2)) / 0.4, 0, 1);
  const captionOpacity = Easing.easeOutCubic(tCap) * (1 - captionFadeOut);

  // Whole-scene fade out
  const sceneOut = clamp((localTime - T.fadeOutFrom) / (T.fadeOutDone - T.fadeOutFrom), 0, 1);
  const sceneOpacity = 1 - sceneOut;

  // Chat exit — once Auto Dictation is settled, the existing chat
  // SLIGHTLY slides up while fading to zero opacity. Quick crossfade,
  // not a full off-canvas slide; the fade does the heavy lifting.
  const tExit  = clamp((localTime - T.chatExitFrom) / (T.chatExitDone - T.chatExitFrom), 0, 1);
  const eExit  = Easing.easeInCubic(tExit);
  const chatY  = -eExit * 80;             // gentle drift up
  const chatOp = 1 - eExit;               // fades to 0

  // Drop-shadow strength — ramps up DURING the dictation zoom (so the
  // chat lifts off the canvas surface as the camera tilts), then ramps
  // back to 0 as the chat exits.
  const tShadowIn  = clamp((localTime - (T.dictIconTapFrom - 0.10)) / 0.40, 0, 1);
  const tShadowOut = clamp((localTime - (T.chatExitFrom - 0.20)) / 0.50, 0, 1);
  const chatShadowStrength = Easing.easeOutCubic(tShadowIn) * (1 - Easing.easeInCubic(tShadowOut));

  return (
    <div
      className="theme canvas-atmosphere absolute inset-0"
      style={{
        background: 'hsl(var(--background))',
        opacity: sceneOpacity,
      }}
    >
      {/* Section titles — Listen → Talk → See & Understand, labeling
          the three capability beats. Quick crossfades, top of canvas. */}
      <PhaseTitle localTime={localTime} T={T} />

      {/* Pre-video action bar — text · audio · attachment · dictation
          tiles stagger in, the audio (record) tile zooms forward, then
          the whole bar fades out as the video frame appears. */}
      <ActionBarIntro localTime={localTime} T={T} />

      {/* Chat history wrapper — wrapped in a CameraRig so the
          dictation moment gets a slight zoom-in for emphasis (1 →
          1.08), held through the audio-mode + "Auto Dictation
          Enabled" label, then zooms back out as the chat exits. */}
      <CameraRig
        perspective={700}
        transition={2.2}
        ease={Easing.easeInOutQuart}
        shots={[
          { at: 0.0,                            scale: 1.00 },
          { at: T.dictIconTapFrom - 0.30,       scale: 1.00 },
          /* Camera from BOTTOM-RIGHT looking up + leftward at the chat,
             slow cinematic glide. rotateX +30° tilts the top edge AWAY
             from camera; rotateY -18° brings the right side closer. */
          { at: T.dictIconTapFrom + 0.20,       scale: 1.22, y: 30, rotateX: 5, rotateY: -3 },
          { at: T.chatExitFrom - 0.20,          scale: 1.22, y: 30, rotateX: 5, rotateY: -3 },
          { at: T.chatExitDone + 0.20,          scale: 1.00, y: 0,  rotateX:  0, rotateY:   0 },
        ]}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: `translateY(${chatY}px)`,
            transformStyle: 'preserve-3d',
            opacity: chatOp,
            willChange: 'transform, opacity',
          }}
        >

          <MorphFrame localTime={localTime} T={T} videoRef={videoRef} />

          <VoiceSparks
            apexAt={T.apexAt}
            originX={VM_CENTER_X + (VM_USER_CX - VM_CENTER_X) * 0.78}
            originY={VM_CENTER_Y + (VM_USER_CY - VM_CENTER_Y) * 0.78}
            localTime={localTime}
          />

          <TranscribingLine localTime={localTime} T={T} transcript={TRANSCRIPT} />

          <BotReply localTime={localTime} T={T} replyText={REPLY_TEXT} />

          <DictationActivation localTime={localTime} T={T} />
        </div>
      </CameraRig>

      {/* Image-message chat — flex-laid-out, centered. User sends a
          receipt image with caption; bot replies. Each message has a
          slight spring entry. Bubbles capped at ~70% of container width. */}
      <ImageMessagePhase localTime={localTime} T={T} />

      <style>{`
        @keyframes vmRecordPulse {
          0%, 100% { transform: scale(1);   opacity: 1; }
          50%      { transform: scale(1.4); opacity: 0.55; }
        }
        @keyframes vmShimmerSweep {
          0%   { background-position: -120% 0; }
          100% { background-position:  220% 0; }
        }
        .vm-shimmer {
          background-image: linear-gradient(
            100deg,
            hsl(var(--foreground) / 0.30) 0%,
            hsl(var(--foreground) / 0.30) 35%,
            hsl(var(--primary) / 0.95) 50%,
            hsl(var(--foreground) / 0.30) 65%,
            hsl(var(--foreground) / 0.30) 100%
          );
          background-size: 220% 100%;
          background-repeat: no-repeat;
          -webkit-background-clip: text;
                  background-clip: text;
          -webkit-text-fill-color: transparent;
                  color: transparent;
          animation: vmShimmerSweep 1.6s linear infinite;
        }
      `}</style>
    </div>
  );
}
