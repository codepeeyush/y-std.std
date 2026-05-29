// Scene components — Browser Extension product overview.
// Motion graphics rewrite: two-world barrier, circular task loop,
// solution reveal with particles, 5-case typed demo, strikethrough NoMore.
import React from "react";
import { useSprite, Easing, clamp } from "@lib/stage";
import { IntroOutro } from "@shared/components/intro-outro";
import yourgptLogoUrl from "@product/browser-extension/assets/yourgpt-logo.svg";
import yourgptIconUrl from "@product/browser-extension/assets/yourgpt-icon.svg";

const FONT = 'Inter, system-ui, sans-serif';
const WIPE_DUR = 0.85;

// ─────────────────────────────────────────────────────────────────────────────
// ExitWipe — top-to-bottom soft-edge mask + motion blur.
// ─────────────────────────────────────────────────────────────────────────────
export function ExitWipe({ children }) {
  const { localTime, duration } = useSprite();
  const wt = clamp((localTime - (duration - WIPE_DUR)) / WIPE_DUR, 0, 1);
  const eased = Easing.easeInOutCubic(wt);
  const soft = 0.12;
  const front = (eased * (1 + soft) - soft) * 100;
  const back = eased * (1 + soft) * 100;
  const blur = Math.sin(eased * Math.PI) * 14;
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        WebkitMaskImage: `linear-gradient(to bottom, transparent ${Math.max(0, front)}%, black ${Math.min(100, back)}%)`,
        maskImage: `linear-gradient(to bottom, transparent ${Math.max(0, front)}%, black ${Math.min(100, back)}%)`,
        filter: blur > 0.5 ? `blur(${blur}px)` : "none",
        willChange: "mask-image, filter",
      }}
    >
      {children}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Scene_Intro — 0 → 5 s
// Audio-synced opener (per myresearch/browser-extension-video/script.md):
//   "Most AI tools are helpful."         (line 1, ~0 → 2.4)
//   "But honestly, they still sit
//    outside your work."                 (line 2, ~2.4 → 5.0)
//
// Phase 1: a centered Generic-AI chat card shows a *helpful but irrelevant*
// answer ("What's a good morning routine?" → friendly reply + "Helpful" tag).
// Phase 2: the chat slides left, a browser window with the user's real work
// slides in from the right — they sit visibly side-by-side, disconnected.
// Captions reveal per-word, opacity-only (per the explainer-video skill).
// ═════════════════════════════════════════════════════════════════════════════
const SI = {
  bg: "#fbfbfd",
  cardBg: "#ffffff",
  cardSoft: "#f6f7fb",
  cardSofter: "#eef0f6",
  border: "rgba(15, 23, 42, 0.08)",
  borderSoft: "rgba(15, 23, 42, 0.05)",
  fg: "#0f172a",
  muted: "#64748b",
  faint: "#94a3b8",
  primary: "#1B5CFF",
  primarySoft: "#eef2ff",
  good: "#16a34a",
  goodSoft: "#dcfce7",
};

// Gmail left-rail icons (compact, single color, Material-like).
function RailIcon({ kind, active }) {
  const color = active ? "#001d35" : "#5f6368";
  const common = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: color, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
  if (kind === "inbox") return (
    <svg {...common}>
      <path d="M3 11l3-7h12l3 7M3 11v8a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8M3 11h5l2 3h4l2-3h5" />
    </svg>
  );
  if (kind === "star") return (
    <svg {...common}>
      <path d="M12 2l3 6.5 7 .9-5 4.8 1.2 7-6.2-3.4-6.3 3.4 1.2-7-5-4.8 7-.9z" />
    </svg>
  );
  if (kind === "sent") return (
    <svg {...common}>
      <path d="M3 11L22 2l-9 19-2-8-8-2z" />
    </svg>
  );
  if (kind === "drafts") return (
    <svg {...common}>
      <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
      <path d="M14 3v6h6" />
    </svg>
  );
  return null;
}

export function Scene_Intro() {
  const { localTime: t, duration } = useSprite();
  const exit = clamp((t - (duration - 0.4)) / 0.4, 0, 1);

  // Chat card entrance: 0 → 0.55 s
  const chatIn = Easing.easeOutQuart(clamp(t / 0.55, 0, 1));

  // Split phase — chat shifts left, browser slides in from right.
  // Starts at 2.30 s so it's mostly settled before the second caption lands.
  const splitT = clamp((t - 2.3) / 0.75, 0, 1);
  const split = Easing.easeInOutCubic(splitT);

  // Chat: centered at rest, shifts left by 260 px in phase 2
  const chatTx = -260 * split;
  const chatScale = 1 - 0.06 * split;

  // Browser: enters from off-right; settles 260 px right of center.
  const browserTx = 260 + (1 - split) * 420;
  const browserOpacity = split;

  // Chat-card message timings
  const m1 = Easing.easeOutCubic(clamp((t - 0.55) / 0.3, 0, 1)); // user q
  const m2 = Easing.easeOutCubic(clamp((t - 1.05) / 0.35, 0, 1)); // bot reply
  const m3 = Easing.easeOutCubic(clamp((t - 1.75) / 0.3, 0, 1)); // helpful tag

  // Caption word stagger driver
  const WordRow = (words, startAt, dimFromT = null) => (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.32em",
        justifyContent: "center",
        fontSize: 64,
        fontWeight: 700,
        letterSpacing: "-0.045em",
        lineHeight: 1.05,
      }}
    >
      {words.map((w, i) => {
        const wT = startAt + i * 0.11;
        const wP = Easing.easeOutExpo(clamp((t - wT) / 0.5, 0, 1));
        const dim = dimFromT == null ? 1 : 1 - 0.55 * Easing.easeOutCubic(clamp((t - dimFromT) / 0.45, 0, 1));
        const item = typeof w === "string" ? { text: w } : w;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: wP * dim,
              color: item.color || SI.fg,
            }}
          >
            {item.text}
          </span>
        );
      })}
    </div>
  );

  return (
    <div
      className="theme"
      data-theme="light"
      style={{
        position: "absolute",
        inset: 0,
        background: SI.bg,
        color: SI.fg,
        fontFamily: FONT,
        opacity: 1 - exit,
        overflow: "hidden",
      }}
    >
      {/* Subtle atmosphere blooms (no animated color) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(55% 45% at 12% 8%, rgba(27,92,255,0.06) 0%, transparent 65%)," + "radial-gradient(45% 55% at 95% 95%, rgba(15,23,42,0.04) 0%, transparent 60%)",
        }}
      />

      {/* ─── Visuals row (chat + browser) ─── */}
      <div style={{ position: "absolute", inset: 0 }}>
        {/* GENERIC AI CHAT CARD */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "42%",
            transform: `translate3d(calc(-50% + ${chatTx}px), -50%, 0) scale(${chatScale})`,
            width: 480,
            height: 360,
            background: SI.cardBg,
            borderRadius: 18,
            border: `1px solid ${SI.border}`,
            boxShadow: "0 24px 80px rgba(15,23,42,0.10), 0 1px 0 rgba(255,255,255,0.7) inset",
            opacity: chatIn,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            willChange: "transform, opacity",
          }}
        >
          {/* Header */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 18px",
              borderBottom: `1px solid ${SI.borderSoft}`,
              background: SI.cardSoft,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 9,
                  background: "#e2e8f0",
                  color: SI.muted,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 12,
                  fontWeight: 800,
                }}
              >
                AI
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>Generic AI</div>
                <div style={{ fontSize: 10, color: SI.faint, marginTop: 1 }}>Chat assistant</div>
              </div>
            </div>
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: SI.good,
              }}
            >
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: SI.good }} />
              Online
            </span>
          </div>

          {/* Messages */}
          <div style={{ flex: 1, padding: "18px 18px 14px", display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "flex", justifyContent: "flex-end", opacity: m1, transform: `translateX(${(1 - m1) * 12}px)` }}>
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: "14px 14px 4px 14px",
                  background: SI.primary,
                  color: "#fff",
                  fontSize: 13,
                  fontFamily: FONT,
                  lineHeight: 1.4,
                  maxWidth: "80%",
                }}
              >
                What's a good morning routine?
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 7, opacity: m2, transform: `translateX(${(1 - m2) * -10}px)` }}>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: "50%",
                  background: "#e2e8f0",
                  color: SI.muted,
                  fontSize: 10,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                AI
              </div>
              <div
                style={{
                  padding: "10px 14px",
                  borderRadius: "4px 14px 14px 14px",
                  background: SI.cardSofter,
                  color: SI.fg,
                  fontSize: 12.5,
                  fontFamily: FONT,
                  lineHeight: 1.5,
                  maxWidth: "80%",
                }}
              >
                Sure! Five evidence-based habits: hydrate within 10 min of waking, get 5 min of sunlight, move for 7 min, journal one line, no screens for 15 min.
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginLeft: 29, opacity: m3 }}>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "4px 10px",
                  borderRadius: 999,
                  background: SI.goodSoft,
                  color: SI.good,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5l5 5L19 7" stroke={SI.good} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Helpful
              </span>
              <span style={{ fontSize: 10, color: SI.faint }}>but not about your work</span>
            </div>
          </div>
        </div>

        {/* BROWSER (user's actual work) — slides in during phase 2 */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "42%",
            transform: `translate3d(calc(-50% + ${browserTx}px), -50%, 0)`,
            width: 560,
            height: 360,
            background: SI.cardBg,
            borderRadius: 14,
            border: `1px solid ${SI.border}`,
            boxShadow: "0 24px 80px rgba(15,23,42,0.10), 0 1px 0 rgba(255,255,255,0.7) inset",
            opacity: browserOpacity,
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
            willChange: "transform, opacity",
          }}
        >
          {/* Title bar with traffic lights */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 7,
              padding: "10px 14px",
              background: "#e9ebf0",
              borderBottom: `1px solid ${SI.border}`,
            }}
          >
            {[
              ["#FF5F57", "#E0443E"],
              ["#FEBC2E", "#DEA12C"],
              ["#28C840", "#1AAD2C"],
            ].map(([fill, stroke]) => (
              <div
                key={fill}
                style={{
                  width: 11,
                  height: 11,
                  borderRadius: "50%",
                  background: fill,
                  boxShadow: `inset 0 0 0 0.5px ${stroke}`,
                }}
              />
            ))}
            <div
              style={{
                flex: 1,
                marginLeft: 10,
                marginRight: 10,
                background: "#fff",
                border: `1px solid ${SI.border}`,
                borderRadius: 14,
                padding: "4px 12px",
                fontSize: 11,
                color: SI.muted,
                display: "flex",
                alignItems: "center",
                gap: 7,
              }}
            >
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
                <rect x="5" y="11" width="14" height="9" rx="2" fill={SI.good} />
                <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={SI.good} strokeWidth="2" fill="none" />
              </svg>
              <span style={{ color: SI.fg, fontWeight: 600 }}>mail.google.com</span>
              <span>/inbox</span>
            </div>
          </div>

          {/* Gmail header bar — logo + search */}
          <div style={{
            display: "flex", alignItems: "center", gap: 10,
            padding: "8px 14px",
            borderBottom: `1px solid ${SI.borderSoft}`,
            background: "#ffffff",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <svg width="22" height="17" viewBox="0 0 54 40" aria-hidden="true" style={{ flexShrink: 0 }}>
                <path d="M4 36 V14 L 27 28 L 50 14 V36 a2 2 0 0 1 -2 2 h-8 V20 L 27 32 L 14 20 V38 H6 a2 2 0 0 1 -2 -2 z" fill="#FBBC05" />
                <path d="M4 14 V8 a2 2 0 0 1 2 -2 h2 L 27 20 L 46 6 h2 a2 2 0 0 1 2 2 V14 L 27 28 z" fill="#EA4335" />
                <path d="M0 8 a4 4 0 0 1 4 -4 h2 v34 H4 a4 4 0 0 1 -4 -4 z" fill="#4285F4" />
                <path d="M54 8 a4 4 0 0 0 -4 -4 h-2 v34 h2 a4 4 0 0 0 4 -4 z" fill="#34A853" />
              </svg>
              <span style={{ fontSize: 14, fontWeight: 500, color: "#5f6368", letterSpacing: "-0.01em" }}>Gmail</span>
            </div>
            <div style={{
              flex: 1, display: "flex", alignItems: "center", gap: 8,
              height: 26, padding: "0 12px",
              background: "#eaf1fb", borderRadius: 8,
              fontSize: 11, color: "#5f6368",
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#5f6368" strokeWidth="2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M21 21l-4.5-4.5" />
              </svg>
              <span>Search mail</span>
            </div>
          </div>

          {/* Body: left rail + inbox */}
          <div style={{ flex: 1, display: "flex", minHeight: 0, background: "#f6f8fc" }}>
            {/* Left rail — Compose + Inbox + Starred + Sent (icons aligned) */}
            <div style={{
              width: 102, flexShrink: 0,
              padding: "12px 0",
              borderRight: `1px solid ${SI.borderSoft}`,
              display: "flex", flexDirection: "column", gap: 4,
            }}>
              {/* Compose — own inset */}
              <div style={{ padding: "0 8px", marginBottom: 6 }}>
                <div style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "8px 12px",
                  borderRadius: 14,
                  background: "#c2e7ff", color: "#001d35",
                  fontSize: 11, fontWeight: 600,
                  boxShadow: "0 1px 2px rgba(60,64,67,0.15)",
                }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="#001d35" aria-hidden="true">
                    <path d="M14.06 9.02l.92.92L5.92 19H5v-.92l9.06-9.06M17.66 3a1 1 0 0 0-.7.29l-1.83 1.83 3.75 3.75 1.83-1.83a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-.71-.29z" />
                  </svg>
                  Compose
                </div>
              </div>
              {/* Folder list — all share padding 14px-left so icons line up.
                  The active Inbox bleeds to the rail's left edge via the rail's
                  zero horizontal padding. */}
              <div style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "6px 12px 6px 14px",
                borderRadius: "0 999px 999px 0",
                background: "#d3e3fd",
                color: "#001d35",
                fontSize: 11, fontWeight: 700,
              }}>
                <RailIcon kind="inbox" active />
                <span style={{ flex: 1 }}>Inbox</span>
                <span style={{ fontSize: 10, fontWeight: 700 }}>4</span>
              </div>
              {["Starred", "Sent"].map((label) => (
                <div key={label} style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "6px 12px 6px 14px",
                  color: "#444746", fontSize: 11, fontWeight: 500,
                }}>
                  <RailIcon kind={label === "Starred" ? "star" : "sent"} active={false} />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            {/* Inbox column */}
            <div style={{ flex: 1, minWidth: 0, background: "#ffffff", display: "flex", flexDirection: "column" }}>
              {/* Category tabs — labels + counts only */}
              <div style={{ display: "flex", borderBottom: `1px solid ${SI.borderSoft}` }}>
                {[
                  { label: "Primary",    count: null,     active: true  },
                  { label: "Promotions", count: "31 new", active: false },
                  { label: "Social",     count: "28 new", active: false },
                ].map((cat) => (
                  <div key={cat.label} style={{
                    flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                    padding: "10px 10px",
                    borderBottom: cat.active ? "3px solid #1a73e8" : "3px solid transparent",
                    color: cat.active ? "#1a73e8" : "#5f6368",
                    fontSize: 11, fontWeight: cat.active ? 700 : 500,
                    background: cat.active ? "rgba(26,115,232,0.04)" : "transparent",
                    marginBottom: -1,
                  }}>
                    <span>{cat.label}</span>
                    {cat.count && (
                      <span style={{
                        fontSize: 9, fontWeight: 700, padding: "1px 5px",
                        borderRadius: 999, background: "#fbbc05", color: "#3c4043",
                      }}>{cat.count}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Email rows */}
              <div style={{ flex: 1, overflow: "hidden" }}>
                {[
                  { name: "Sarah Chen",   subj: "Re: Dashboard locked out — URGENT",    time: "2:43 PM",  unread: true  },
                  { name: "Mike Torres",  subj: "Q3 pricing doc — review by Friday",    time: "1:30 PM",  unread: true  },
                  { name: "Jordan Hayes", subj: "BUG-4291: Login redirect loop opened", time: "12:15 PM", unread: false },
                ].map((row, i) => (
                  <div key={i} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "9px 14px",
                    borderBottom: `1px solid ${SI.borderSoft}`,
                    background: row.unread ? "#ffffff" : "#f6f8fc",
                  }}>
                    <span style={{
                      width: 12, height: 12, borderRadius: 2,
                      border: `1.5px solid #9aa0a6`,
                      background: "#ffffff",
                      flexShrink: 0,
                    }} />
                    <span style={{
                      width: 82, flexShrink: 0,
                      fontSize: 10.5, color: SI.fg,
                      fontWeight: row.unread ? 800 : 500,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>{row.name}</span>
                    <span style={{
                      flex: 1, minWidth: 0,
                      fontSize: 10.5,
                      color: row.unread ? SI.fg : SI.muted,
                      fontWeight: row.unread ? 700 : 500,
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>{row.subj}</span>
                    <span style={{
                      fontSize: 9, color: row.unread ? SI.fg : SI.faint,
                      fontWeight: row.unread ? 700 : 500,
                      flexShrink: 0, fontVariantNumeric: "tabular-nums",
                    }}>{row.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Captions ─── */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 110,
          textAlign: "center",
          padding: "0 100px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
        }}
      >
        {WordRow(
          ["Most", "AI", "tools", "are", "helpful."],
          0.35,
          2.55, // dim once line 2 starts
        )}
        {WordRow(["But", "honestly,", "they", "still", "sit", { text: "outside", color: SI.primary }, { text: "your", color: SI.primary }, { text: "work.", color: SI.primary }], 2.55)}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_ContextGap — 5 → 9 s   Problem teaser to match the VO.
// Audio in this window talks about other browser extensions not knowing the
// page context — so we drop the brand-lockup here and show a typographic
// hook that opens the topic Shot_Problem then expands on.
// ═════════════════════════════════════════════════════════════════════════════
export function Shot_ContextGap() {
  const { localTime, duration } = useSprite();
  const exit = clamp((localTime - (duration - 0.5)) / 0.5, 0, 1);

  // Subtle "blind page" iconography behind the type:
  // a faded browser frame with a strike across, breathing slowly.
  const frameP = Easing.easeOutCubic(clamp(localTime / 0.55, 0, 1));
  const breathe = 0.5 + 0.5 * Math.sin(localTime * 1.6);

  return (
    <div className="theme" style={{ position: "absolute", inset: 0, background: "#ffffff", opacity: 1 - exit }}>
      {/* Faded browser frame backdrop */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: 980,
          height: 560,
          marginLeft: -490,
          marginTop: -280,
          border: "2px solid rgba(15, 23, 42, 0.08)",
          borderRadius: 22,
          background: "rgba(15, 23, 42, 0.025)",
          opacity: frameP * 0.85,
          transform: `scale(${0.96 + 0.04 * frameP})`,
          willChange: "transform, opacity",
        }}
      >
        {/* Title bar dots */}
        <div style={{ display: "flex", gap: 8, padding: "14px 18px" }}>
          {["#FF5F57", "#FEBC2E", "#28C840"].map((c) => (
            <div key={c} style={{ width: 11, height: 11, borderRadius: "50%", background: c, opacity: 0.55 }} />
          ))}
        </div>
        {/* Page content placeholders */}
        <div style={{ padding: "6px 32px 32px", display: "flex", flexDirection: "column", gap: 14 }}>
          {[0.65, 0.85, 0.55, 0.78, 0.42].map((w, i) => (
            <div
              key={i}
              style={{
                height: 14,
                borderRadius: 6,
                width: `${w * 100}%`,
                background: "rgba(15, 23, 42, 0.06)",
              }}
            />
          ))}
        </div>
        {/* Strike-through line indicating the AI can't see it */}
        <svg style={{ position: "absolute", inset: 0, pointerEvents: "none" }} preserveAspectRatio="none" viewBox="0 0 980 560">
          <line x1="40" y1="40" x2={40 + 900 * frameP} y2={40 + 480 * frameP} stroke="#dc2626" strokeWidth="3" strokeLinecap="round" opacity={0.35 + 0.25 * breathe} />
        </svg>
      </div>

      {/* Headline */}
      <IntroOutro variant="intro2" theme="light" align="center" bg="transparent" size={84} title="Other browser extensions" subtitle="don't know your page context." />
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_Problem — 9 → 17.85 s  (local 0 → 8.85)
// Light-theme two-world comparison: a rich "Your Work" surface (multi-tab inbox
// with badges and a live page indicator) vs a "Generic AI" chat that fails
// every request. A dashed barrier with a locked-page badge breathes between
// them. Replaces the empty dark-card version that read as half-built.
// ═════════════════════════════════════════════════════════════════════════════
const PB = {
  bg: "#fbfbfd",
  cardBg: "#ffffff",
  cardSoft: "#f6f7fb",
  cardSofter: "#eef0f6",
  border: "rgba(15, 23, 42, 0.08)",
  borderSoft: "rgba(15, 23, 42, 0.05)",
  fg: "#0f172a",
  muted: "#64748b",
  faint: "#94a3b8",
  primary: "#1B5CFF",
  primarySoft: "#eef2ff",
  danger: "#dc2626",
  dangerSoft: "#fef2f2",
  good: "#16a34a",
  goodSoft: "#dcfce7",
};

const PB_EMAILS = [
  { sender: "Sarah Chen", subject: "Re: Dashboard locked out — URGENT", time: "2h", tag: "Support", tagBg: "#fee2e2", tagFg: "#b91c1c", avatarBg: "#ede9fe", avatarFg: "#7c3aed", unread: true },
  { sender: "Mike Torres", subject: "Q3 pricing doc — review by Friday", time: "4h", tag: "Sales", tagBg: "#fef9c3", tagFg: "#a16207", avatarBg: "#fef9c3", avatarFg: "#ca8a04", unread: true },
  { sender: "Jira Bot", subject: "BUG-4291: Login redirect loop opened", time: "6h", tag: "Eng", tagBg: "#dbeafe", tagFg: "#1d4ed8", avatarBg: "#fee2e2", avatarFg: "#dc2626", unread: false },
  { sender: "Linear", subject: "OPS-218 moved to In Review", time: "7h", tag: "Ops", tagBg: "#dcfce7", tagFg: "#15803d", avatarBg: "#e0f2fe", avatarFg: "#0284c7", unread: false },
];

const PB_AI = [
  { type: "user", text: "Summarize this page", at: 1.0 },
  { type: "bot", text: "I don't have access to your current page. Please paste the content.", at: 2.0, deny: true },
  { type: "user", text: "What does our refund policy say?", at: 3.7 },
  { type: "bot", text: "I don't have your company documents.", at: 4.6, deny: true },
  { type: "user", text: "Debug this page error", at: 6.2 },
  { type: "bot", text: "I can't see what's on your screen.", at: 7.0, deny: true },
];

const PB_TABS = [
  { label: "Inbox · mail.google", favicon: "G", faviconBg: "#ea4335", active: true },
  { label: "OPS-218 — Linear", favicon: "L", faviconBg: "#5e6ad2", active: false },
  { label: "BUG-4291 — Jira", favicon: "J", faviconBg: "#2684ff", active: false },
];

export function Shot_Problem() {
  const { localTime: t, duration } = useSprite();
  const exit = clamp((t - (duration - 0.5)) / 0.5, 0, 1);

  const badgeE = Easing.easeOutCubic(clamp(t / 0.3, 0, 1));
  const headE = Easing.easeOutCubic(clamp((t - 0.22) / 0.42, 0, 1));
  const winE = Easing.easeOutCubic(clamp((t - 0.55) / 0.5, 0, 1));
  const sideE = Easing.easeOutCubic(clamp((t - 0.85) / 0.55, 0, 1));

  // Typing-dots indicator pulse for the last (pending) Generic AI response
  const typingPhase = (t * 2.4) % 1;

  return (
    <div
      className="theme"
      data-theme="light"
      style={{
        position: "absolute",
        inset: 0,
        background: PB.bg,
        color: PB.fg,
        padding: "36px 60px 44px",
        display: "flex",
        flexDirection: "column",
        fontFamily: FONT,
        opacity: 1 - exit,
      }}
    >
      {/* Atmosphere blooms */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(55% 45% at 8% -10%, rgba(27,92,255,0.06) 0%, transparent 60%), radial-gradient(45% 55% at 100% 110%, rgba(220,38,38,0.04) 0%, transparent 60%)",
        }}
      />

      {/* Badge */}
      <div style={{ position: "relative", textAlign: "center", marginBottom: 14 }}>
        <span
          style={{
            display: "inline-block",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: PB.muted,
            opacity: badgeE,
          }}
        >
          The Problem
        </span>
      </div>

      {/* Headline */}
      <h2
        style={{
          position: "relative",
          textAlign: "center",
          margin: "0 0 26px",
          fontFamily: FONT,
          fontSize: 56,
          fontWeight: 800,
          letterSpacing: "-0.035em",
          lineHeight: 1.04,
          color: PB.fg,
          opacity: headE,
          transform: `translateY(${(1 - headE) * 16}px)`,
          willChange: "transform, opacity",
        }}
      >
        Most AI tools still sit <span style={{ color: PB.primary }}>outside your work.</span>
      </h2>

      {/* Browser window */}
      <div
        style={{
          position: "relative",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          background: PB.cardBg,
          borderRadius: 16,
          border: `1px solid ${PB.border}`,
          boxShadow: "0 28px 80px rgba(15,23,42,0.10), 0 2px 0 rgba(255,255,255,0.7) inset",
          overflow: "hidden",
          opacity: winE,
          transform: `scale(${0.98 + 0.02 * winE})`,
          willChange: "transform, opacity",
        }}
      >
        {/* ─── Title bar: traffic lights + tab strip ─── */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            padding: "10px 14px 0",
            background: "#e9ebf0",
            borderBottom: `1px solid ${PB.border}`,
          }}
        >
          {/* Traffic lights */}
          <div style={{ display: "flex", alignItems: "center", gap: 7, marginRight: 14, paddingBottom: 11 }}>
            {[
              ["#FF5F57", "#E0443E"],
              ["#FEBC2E", "#DEA12C"],
              ["#28C840", "#1AAD2C"],
            ].map(([fill, stroke]) => (
              <div
                key={fill}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: fill,
                  boxShadow: `inset 0 0 0 0.5px ${stroke}`,
                }}
              />
            ))}
          </div>
          {/* Tabs */}
          {PB_TABS.map((tab, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 14px",
                maxWidth: 240,
                minWidth: 140,
                background: tab.active ? "#ffffff" : "transparent",
                borderRadius: "10px 10px 0 0",
                border: tab.active ? `1px solid ${PB.border}` : "1px solid transparent",
                borderBottomColor: tab.active ? "#ffffff" : "transparent",
                marginBottom: -1,
                fontSize: 12,
                fontWeight: tab.active ? 700 : 500,
                color: tab.active ? PB.fg : PB.muted,
                position: "relative",
              }}
            >
              <span
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  flexShrink: 0,
                  background: tab.faviconBg,
                  color: "#fff",
                  fontSize: 9,
                  fontWeight: 800,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {tab.favicon}
              </span>
              <span style={{ flex: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{tab.label}</span>
              {tab.active && <span style={{ color: PB.faint, fontSize: 13, marginLeft: 2 }}>×</span>}
            </div>
          ))}
          <div style={{ padding: "6px 12px 0", color: PB.faint, fontSize: 18, marginBottom: 6 }}>+</div>
        </div>

        {/* ─── Address bar ─── */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 14px",
            background: "#f4f5f8",
            borderBottom: `1px solid ${PB.border}`,
          }}
        >
          <div style={{ display: "flex", gap: 6, color: PB.faint, fontSize: 15, marginRight: 4 }}>
            <span>‹</span>
            <span>›</span>
            <span style={{ fontSize: 13 }}>↻</span>
          </div>
          <div
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "#fff",
              border: `1px solid ${PB.border}`,
              borderRadius: 18,
              padding: "6px 14px",
              fontSize: 12,
              color: PB.muted,
            }}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
              <rect x="5" y="11" width="14" height="9" rx="2" fill={PB.good} />
              <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={PB.good} strokeWidth="2" fill="none" />
            </svg>
            <span style={{ color: PB.fg, fontWeight: 600 }}>mail.google.com</span>
            <span>/u/0/#inbox/FMfcgzGq</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 13, color: PB.muted }}>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: 6,
                border: `1px solid ${PB.border}`,
                background: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 800,
                color: PB.muted,
              }}
            >
              AI
            </span>
            <span
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "#cbd5e1",
                color: "#fff",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 10,
                fontWeight: 800,
              }}
            >
              S
            </span>
          </div>
        </div>

        {/* ─── Body: main content + docked side panel ─── */}
        <div style={{ flex: 1, display: "flex", minHeight: 0 }}>
          {/* ── Main: Gmail-style inbox ── */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden", background: "#ffffff" }}>
            {/* Gmail header bar — hamburger + logo + search */}
            <div style={{
              display: "flex", alignItems: "center", gap: 16,
              padding: "10px 18px",
              borderBottom: `1px solid ${PB.borderSoft}`,
              background: "#ffffff",
            }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 3, padding: "4px 4px" }}>
                {[0, 1, 2].map((k) => (
                  <span key={k} style={{ width: 18, height: 2, background: "#5f6368", borderRadius: 1 }} />
                ))}
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <svg width="28" height="22" viewBox="0 0 54 40" aria-hidden="true">
                  <path d="M4 36 V14 L 27 28 L 50 14 V36 a2 2 0 0 1 -2 2 h-8 V20 L 27 32 L 14 20 V38 H6 a2 2 0 0 1 -2 -2 z" fill="#FBBC05" />
                  <path d="M4 14 V8 a2 2 0 0 1 2 -2 h2 L 27 20 L 46 6 h2 a2 2 0 0 1 2 2 V14 L 27 28 z" fill="#EA4335" />
                  <path d="M0 8 a4 4 0 0 1 4 -4 h2 v34 H4 a4 4 0 0 1 -4 -4 z" fill="#4285F4" />
                  <path d="M54 8 a4 4 0 0 0 -4 -4 h-2 v34 h2 a4 4 0 0 0 4 -4 z" fill="#34A853" />
                </svg>
                <span style={{ fontSize: 18, fontWeight: 400, color: "#5f6368", letterSpacing: "-0.01em" }}>Gmail</span>
              </div>
              <div style={{
                flex: 1, maxWidth: 720,
                display: "flex", alignItems: "center", gap: 12,
                height: 36, padding: "0 16px",
                background: "#eaf1fb", borderRadius: 10,
                fontSize: 13, color: "#5f6368",
              }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5f6368" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.5-4.5" />
                </svg>
                <span>Search mail</span>
              </div>
              <div style={{ flex: 1 }} />
            </div>

            {/* Body: left rail + inbox column */}
            <div style={{ flex: 1, display: "flex", minHeight: 0, background: "#f6f8fc" }}>
              {/* Left rail */}
              <div style={{
                width: 196, flexShrink: 0,
                padding: "14px 0",
                borderRight: `1px solid ${PB.borderSoft}`,
                display: "flex", flexDirection: "column", gap: 4,
              }}>
                <div style={{ padding: "0 10px", marginBottom: 8 }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 10,
                    padding: "10px 18px",
                    borderRadius: 16,
                    background: "#c2e7ff", color: "#001d35",
                    fontSize: 13, fontWeight: 600,
                    boxShadow: "0 1px 2px rgba(60,64,67,0.15)",
                  }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="#001d35" aria-hidden="true">
                      <path d="M14.06 9.02l.92.92L5.92 19H5v-.92l9.06-9.06M17.66 3a1 1 0 0 0-.7.29l-1.83 1.83 3.75 3.75 1.83-1.83a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-.71-.29z" />
                    </svg>
                    Compose
                  </div>
                </div>
                {[
                  { label: "Inbox",   count: "4", kind: "inbox",  active: true  },
                  { label: "Starred", count: "",  kind: "star",   active: false },
                  { label: "Sent",    count: "",  kind: "sent",   active: false },
                  { label: "Drafts",  count: "2", kind: "drafts", active: false },
                ].map((item) => (
                  <div key={item.label} style={{
                    display: "flex", alignItems: "center", gap: 14,
                    padding: "7px 14px 7px 22px",
                    borderRadius: "0 999px 999px 0",
                    background: item.active ? "#d3e3fd" : "transparent",
                    color: item.active ? "#001d35" : "#444746",
                    fontSize: 13, fontWeight: item.active ? 700 : 500,
                  }}>
                    <RailIcon kind={item.kind} active={item.active} />
                    <span style={{ flex: 1 }}>{item.label}</span>
                    {item.count && (
                      <span style={{ fontSize: 12, fontWeight: 700 }}>{item.count}</span>
                    )}
                  </div>
                ))}
              </div>

              {/* Inbox column */}
              <div style={{ flex: 1, minWidth: 0, background: "#ffffff", display: "flex", flexDirection: "column" }}>
                {/* Category tabs */}
                <div style={{ display: "flex", borderBottom: `1px solid ${PB.borderSoft}` }}>
                  {[
                    { label: "Primary",    count: null,    active: true  },
                    { label: "Promotions", count: "31 new", active: false },
                    { label: "Social",     count: "28 new", active: false },
                    { label: "Updates",    count: "20 new", active: false },
                  ].map((cat) => (
                    <div key={cat.label} style={{
                      flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                      padding: "14px 12px",
                      borderBottom: cat.active ? "3px solid #1a73e8" : "3px solid transparent",
                      color: cat.active ? "#1a73e8" : "#5f6368",
                      fontSize: 13, fontWeight: cat.active ? 700 : 500,
                      background: cat.active ? "rgba(26,115,232,0.04)" : "transparent",
                      marginBottom: -1,
                    }}>
                      <span>{cat.label}</span>
                      {cat.count && (
                        <span style={{
                          fontSize: 10, fontWeight: 700, padding: "1px 7px",
                          borderRadius: 999, background: "#fbbc05", color: "#3c4043",
                        }}>{cat.count}</span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Email rows */}
                <div style={{ flex: 1, overflow: "hidden" }}>
                  {PB_EMAILS.map((row, i) => {
                    const re = Easing.easeOutCubic(clamp((t - 0.78 - i * 0.16) / 0.34, 0, 1));
                    return (
                      <div key={i} style={{
                        display: "flex", alignItems: "center", gap: 14,
                        padding: "11px 22px",
                        borderBottom: `1px solid ${PB.borderSoft}`,
                        opacity: re,
                        transform: `translateX(${(1 - re) * -18}px)`,
                        willChange: "transform, opacity",
                        background: row.unread ? "#ffffff" : "#f6f8fc",
                      }}>
                        <span style={{
                          width: 14, height: 14, borderRadius: 2,
                          border: `1.5px solid #9aa0a6`, background: "#ffffff",
                          flexShrink: 0,
                        }} />
                        <span style={{
                          width: 150, flexShrink: 0,
                          fontSize: 13, color: PB.fg,
                          fontWeight: row.unread ? 800 : 500,
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>{row.sender}</span>
                        <span style={{
                          flex: 1, minWidth: 0,
                          fontSize: 13,
                          color: row.unread ? PB.fg : PB.muted,
                          fontWeight: row.unread ? 700 : 500,
                          whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                        }}>{row.subject}</span>
                        <span style={{
                          fontSize: 11, color: row.unread ? PB.fg : PB.faint,
                          fontWeight: row.unread ? 700 : 500,
                          flexShrink: 0, fontVariantNumeric: "tabular-nums",
                        }}>{row.time}</span>
                      </div>
                    );
                  })}

                  {/* Ghost skeleton rows to fill the inbox */}
                  {[5, 6, 7, 8].map((i, k) => {
                    const re = Easing.easeOutCubic(clamp((t - 1.5 - k * 0.1) / 0.4, 0, 1));
                    return (
                      <div key={`ghost-${i}`} style={{
                        display: "flex", alignItems: "center", gap: 14,
                        padding: "11px 22px",
                        borderBottom: `1px solid ${PB.borderSoft}`,
                        opacity: re * 0.5,
                      }}>
                        <span style={{ width: 14, height: 14, borderRadius: 2, border: `1.5px solid #9aa0a6`, flexShrink: 0 }} />
                        <div style={{ width: 150, height: 10, background: "#eef0f4", borderRadius: 4, flexShrink: 0 }} />
                        <div style={{ flex: 1, height: 10, background: "#f1f3f7", borderRadius: 4 }} />
                        <div style={{ width: 30, height: 10, background: "#eef0f4", borderRadius: 4, flexShrink: 0 }} />
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* ── Side panel: Generic AI ── */}
          <div
            style={{
              width: 380,
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              borderLeft: `1px solid ${PB.border}`,
              background: PB.cardSoft,
              opacity: sideE,
              transform: `translateX(${(1 - sideE) * 20}px)`,
              willChange: "transform, opacity",
            }}
          >
            {/* Panel header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "12px 14px",
                borderBottom: `1px solid ${PB.borderSoft}`,
                background: "#ffffff",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                {/* Bot mark: gradient circle with sparkle */}
                <div style={{
                  width: 32, height: 32, borderRadius: 10, flexShrink: 0,
                  background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #ec4899 100%)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  boxShadow: "0 6px 14px rgba(99,102,241,0.30), 0 1px 0 rgba(255,255,255,0.4) inset",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                    <path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6zM19 14l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3z" />
                  </svg>
                </div>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: PB.fg, letterSpacing: "-0.005em" }}>Generic AI</div>
                  <div style={{ fontSize: 10, color: PB.faint, marginTop: 1, display: "flex", alignItems: "center", gap: 5 }}>
                    <span>Web assistant</span>
                    <span style={{ width: 2, height: 2, borderRadius: "50%", background: PB.faint }} />
                    <span>v1.0</span>
                  </div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, color: PB.faint }}>
                {/* New chat */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={PB.faint} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                {/* Kebab */}
                <div style={{ display: "flex", flexDirection: "column", gap: 2.5, padding: "0 4px" }}>
                  {[0, 1, 2].map((k) => (
                    <span key={k} style={{ width: 3, height: 3, borderRadius: "50%", background: PB.faint }} />
                  ))}
                </div>
              </div>
            </div>

            {/* "No access" banner — sits below the header */}
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "9px 14px",
              borderBottom: `1px solid ${PB.borderSoft}`,
              background: PB.dangerSoft,
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="9" stroke={PB.danger} strokeWidth="2" />
                <path d="M12 8v4M12 16h0" stroke={PB.danger} strokeWidth="2" strokeLinecap="round" />
              </svg>
              <span style={{
                fontSize: 11, fontWeight: 700, color: "#7f1d1d", letterSpacing: "-0.005em",
              }}>No access to this page</span>
              <span style={{ flex: 1 }} />
              <span style={{
                fontSize: 10, fontWeight: 600, color: PB.danger,
                padding: "2px 7px", borderRadius: 4,
                background: "rgba(220,38,38,0.08)",
              }}>Limited</span>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, padding: "16px 14px 10px", overflow: "hidden" }}>
              {PB_AI.map((msg, i) => {
                if (t < msg.at) return null;
                const me = Easing.easeOutCubic(clamp((t - msg.at) / 0.3, 0, 1));
                const isUser = msg.type === "user";
                return (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: isUser ? "flex-end" : "flex-start",
                      alignItems: "flex-end",
                      gap: 8,
                      marginBottom: 12,
                      opacity: me,
                      transform: `translateY(${(1 - me) * 8}px)`,
                      willChange: "transform, opacity",
                    }}
                  >
                    {!isUser && (
                      <div style={{
                        width: 22, height: 22, borderRadius: 7, flexShrink: 0,
                        background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #ec4899 100%)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: "0 3px 8px rgba(99,102,241,0.25)",
                      }}>
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                          <path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z" />
                        </svg>
                      </div>
                    )}
                    <div
                      style={{
                        maxWidth: "80%",
                        padding: "9px 13px",
                        borderRadius: isUser ? "16px 16px 4px 16px" : "4px 16px 16px 16px",
                        background: isUser ? PB.primary : msg.deny ? PB.dangerSoft : "#ffffff",
                        color: isUser ? "#fff" : msg.deny ? "#7f1d1d" : PB.fg,
                        fontSize: 12, lineHeight: 1.5, fontFamily: FONT,
                        border: msg.deny ? `1px solid ${PB.danger}26` : isUser ? "none" : `1px solid ${PB.borderSoft}`,
                        boxShadow: isUser ? "0 6px 14px rgba(27,92,255,0.22)" : msg.deny ? "0 2px 8px rgba(220,38,38,0.08)" : "0 1px 0 rgba(15,23,42,0.03)",
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 7,
                      }}
                    >
                      {msg.deny && (
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0, marginTop: 2 }}>
                          <circle cx="12" cy="12" r="9" stroke={PB.danger} strokeWidth="2" />
                          <path d="M5.5 5.5l13 13" stroke={PB.danger} strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      )}
                      <span>{msg.text}</span>
                    </div>
                  </div>
                );
              })}

              {/* Typing dots */}
              {t > 7.4 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    opacity: Easing.easeOutCubic(clamp((t - 7.4) / 0.4, 0, 1)),
                  }}
                >
                  <div style={{
                    width: 22, height: 22, borderRadius: 7,
                    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 60%, #ec4899 100%)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 3px 8px rgba(99,102,241,0.25)",
                  }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
                      <path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z" />
                    </svg>
                  </div>
                  <div
                    style={{
                      padding: "10px 13px",
                      borderRadius: "4px 16px 16px 16px",
                      background: "#ffffff",
                      border: `1px solid ${PB.borderSoft}`,
                      display: "flex",
                      alignItems: "center",
                      gap: 5,
                      boxShadow: "0 1px 0 rgba(15,23,42,0.03)",
                    }}
                  >
                    {[0, 1, 2].map((d) => {
                      const phase = (typingPhase + d * 0.18) % 1;
                      const a = 0.3 + 0.7 * Math.max(0, Math.sin(phase * Math.PI));
                      return <span key={d} style={{ width: 5, height: 5, borderRadius: "50%", background: PB.muted, opacity: a }} />;
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Input bar */}
            <div
              style={{
                padding: "10px 12px 14px",
                borderTop: `1px solid ${PB.borderSoft}`,
                background: "#ffffff",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  background: "#f6f8fc",
                  border: `1px solid ${PB.border}`,
                  borderRadius: 22,
                  padding: "6px 6px 6px 12px",
                }}
              >
                {/* Plus / attachment */}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={PB.muted} strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0 }}>
                  <path d="M12 5v14M5 12h14" />
                </svg>
                <span style={{ flex: 1, fontSize: 12, color: PB.faint }}>Ask anything…</span>
                {/* Mic */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={PB.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                  <rect x="9" y="3" width="6" height="12" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
                </svg>
                {/* Send button */}
                <div
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: "50%",
                    background: PB.primary,
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                    boxShadow: "0 4px 12px rgba(27,92,255,0.35)",
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19V5M5 12l7-7 7 7" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_Pain — 17 → 23.85 s  (local 0 → 6.85)
// Editorial-Explainer profile. Split layout: punchy "Switch. Copy. Paste. /
// Repeat." typography + live stat cards on the left; an orbital loop of four
// action cards with a pulse dot circling clockwise on the right. A white
// circular "TODAY · 47 · copy-pastes and counting" badge anchors the centre.
// One signature device — the orbit — recurs across the scene; all entrances
// are opacity + subtle scale, ease-out (per the explainer/editorial profile).
// ═════════════════════════════════════════════════════════════════════════════

const PN = {
  bg:         "#FBFAF7",
  fg:         "#0F172A",
  muted:      "#64748B",
  faint:      "#94A3B8",
  border:     "rgba(15, 23, 42, 0.08)",
  borderSoft: "rgba(15, 23, 42, 0.05)",
  cardBg:     "#FFFFFF",
  cardSoft:   "#F4F4F0",
  primary:    "#1B5CFF",
  primarySoft:"#EEF2FF",
  danger:     "#E0492C",
  dangerSoft: "#FCE9E2",
};

const PAIN_ACTIONS = [
  { num: "01", title: "Switch tab",       sub: "to find the source",     swatch: "#E2A02B", angleDeg: -90 },
  { num: "02", title: "Select & copy",    sub: "⌘A · ⌘C",                swatch: "#5470FF", angleDeg:   0 },
  { num: "03", title: "Switch to AI",     sub: "extension panel",        swatch: "#7C6BE0", angleDeg:  90 },
  { num: "04", title: "Paste the context", sub: "⌘V · then type",        swatch: "#5BA371", angleDeg: 180 },
];

const PAIN_R     = 240;
const PAIN_CX    = 540;
const PAIN_CY    = 540;
const PAIN_CYCLE = 5.0; // seconds per orbit — matches the "cycle = 5s" chip

export function Shot_Pain() {
  const { localTime: t, duration } = useSprite();
  const exit = clamp((t - (duration - 0.4)) / 0.4, 0, 1);

  const eyebrowE = Easing.easeOutCubic(clamp((t - 0.05) / 0.30, 0, 1));
  const orbitE   = Easing.easeOutQuart(clamp((t - 0.55) / 0.65, 0, 1));
  const centerE  = Easing.easeOutQuart(clamp((t - 1.30) / 0.55, 0, 1));
  const statusE  = Easing.easeOutCubic(clamp((t - 1.80) / 0.45, 0, 1));

  const headWords = [
    { text: "Switch.",  t: 0.20 },
    { text: "Copy.",    t: 0.32 },
    { text: "Paste.",   t: 0.44 },
    { text: "Repeat.",  t: 0.58, color: PN.primary },
  ];

  // Pulse orbit (linear, 5s/cycle)
  const orbitT  = Math.max(0, t - 1.15);
  const cyclesDone = orbitT / PAIN_CYCLE;
  const frac    = cyclesDone % 1;
  const angleD  = frac * 360 - 90;
  const angleR  = (angleD * Math.PI) / 180;
  const pulseX  = PAIN_CX + PAIN_R * Math.cos(angleR);
  const pulseY  = PAIN_CY + PAIN_R * Math.sin(angleR);

  // Center counter — ticks up
  const counterValue = 47 + Math.floor(orbitT * 1.6);
  // Pulse on counter tick
  const tickPhase = (orbitT * 1.6) % 1;
  const tickPulse = Math.max(0, 1 - tickPhase / 0.35);

  function passesAt(targetFrac) {
    if (orbitT <= 0) return 0;
    const since = cyclesDone - targetFrac;
    if (since < 0) return 0;
    return Math.floor(since) + 1;
  }
  function arrivalPulse(targetFrac) {
    if (orbitT <= 0) return 0;
    const since = (((cyclesDone - targetFrac) + 1) % 1) * PAIN_CYCLE;
    return Math.max(0, 1 - since / 0.5);
  }

  // Ambient drift dots — slow sine motion, parallax-style
  const AMBIENT_DOTS = [
    { x: 12, y: 28, r: 2.5, op: 0.35, phase: 0.2, color: PN.primary },
    { x: 88, y: 22, r: 2.0, op: 0.30, phase: 1.1, color: PN.primary },
    { x: 8,  y: 72, r: 1.8, op: 0.28, phase: 2.4, color: PN.fg },
    { x: 92, y: 80, r: 2.2, op: 0.25, phase: 0.7, color: PN.primary },
    { x: 22, y: 55, r: 1.6, op: 0.22, phase: 3.0, color: PN.fg },
    { x: 78, y: 50, r: 1.5, op: 0.20, phase: 1.7, color: PN.fg },
    { x: 50, y: 14, r: 1.8, op: 0.28, phase: 2.0, color: PN.primary },
    { x: 50, y: 90, r: 1.6, op: 0.22, phase: 0.4, color: PN.fg },
  ];

  // Long pulse trail (motion-blur stand-in)
  const TRAIL = [0.018, 0.04, 0.07, 0.105, 0.15, 0.20, 0.26, 0.33];

  return (
    <div className="theme" data-theme="light" style={{
      position: "absolute", inset: 0,
      background: PN.bg, color: PN.fg,
      fontFamily: FONT, opacity: 1 - exit,
      overflow: "hidden",
    }}>
      {/* ─── Atmosphere layers ─── */}
      {/* Soft warm-to-cool gradient base */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background:
          "radial-gradient(80% 60% at 50% 55%, #FFFFFF 0%, #FBFAF7 55%, #F1EEE6 100%)",
      }} />
      {/* Fine grid */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        backgroundImage:
          "linear-gradient(rgba(15,23,42,0.03) 1px, transparent 1px)," +
          "linear-gradient(90deg, rgba(15,23,42,0.03) 1px, transparent 1px)",
        backgroundSize: "60px 60px",
        maskImage: "radial-gradient(80% 65% at 50% 55%, #000 30%, transparent 100%)",
        WebkitMaskImage: "radial-gradient(80% 65% at 50% 55%, #000 30%, transparent 100%)",
      }} />
      {/* Primary bloom behind orbit */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background:
          "radial-gradient(42% 42% at 50% 55%, rgba(27,92,255,0.07) 0%, transparent 60%)",
      }} />
      {/* Vignette */}
      <div style={{
        position: "absolute", inset: 0, pointerEvents: "none",
        background:
          "radial-gradient(120% 90% at 50% 55%, transparent 55%, rgba(15,23,42,0.05) 100%)",
      }} />
      {/* Ambient drift dots */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {AMBIENT_DOTS.map((d, i) => {
          const dy = Math.sin(t * 0.6 + d.phase) * 6;
          const dx = Math.cos(t * 0.4 + d.phase) * 4;
          return (
            <div key={i} style={{
              position: "absolute",
              left: `${d.x}%`, top: `${d.y}%`,
              width: d.r * 2, height: d.r * 2,
              borderRadius: "50%",
              background: d.color,
              opacity: d.op * orbitE,
              transform: `translate(${dx}px, ${dy}px)`,
              filter: `blur(${d.r * 0.3}px)`,
              willChange: "transform",
            }} />
          );
        })}
      </div>

      {/* ─── Top — eyebrow + headline ─── */}
      <div style={{
        position: "absolute", left: 0, right: 0, top: 64,
        display: "flex", flexDirection: "column", alignItems: "center", gap: 14,
      }}>
        <span style={{
          fontSize: 12, fontWeight: 700, letterSpacing: "0.24em",
          textTransform: "uppercase", color: PN.muted,
          opacity: eyebrowE,
        }}>The Pain</span>
        <h2 style={{
          margin: 0, fontFamily: FONT,
          fontSize: 58, fontWeight: 800, letterSpacing: "-0.04em",
          lineHeight: 1, textAlign: "center",
        }}>
          {headWords.map((w, i) => {
            const wP = Easing.easeOutExpo(clamp((t - w.t) / 0.45, 0, 1));
            return (
              <span key={i} style={{
                display: "inline-block",
                marginRight: i < headWords.length - 1 ? "0.20em" : 0,
                opacity: wP, color: w.color || PN.fg,
                textShadow: w.color ? `0 8px 28px ${PN.primary}22` : "none",
              }}>{w.text}</span>
            );
          })}
        </h2>
      </div>

      {/* ─── Centered orbital ─── */}
      <div style={{
        position: "absolute",
        left: "50%", top: "50%",
        width: 1080, height: 1080,
        marginLeft: -540, marginTop: -480,
        opacity: orbitE,
      }}>
        <svg viewBox="0 0 1080 1080" style={{
          position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible",
        }}>
          <defs>
            <radialGradient id="pn-pulseHalo" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0"    stopColor={PN.primary} stopOpacity="0.50" />
              <stop offset="0.45" stopColor={PN.primary} stopOpacity="0.18" />
              <stop offset="1"    stopColor={PN.primary} stopOpacity="0" />
            </radialGradient>
            <linearGradient id="pn-ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0"   stopColor="rgba(15,23,42,0.04)" />
              <stop offset="0.5" stopColor="rgba(15,23,42,0.20)" />
              <stop offset="1"   stopColor="rgba(15,23,42,0.04)" />
            </linearGradient>
            <radialGradient id="pn-centerGrad" cx="0.5" cy="0.42" r="0.6">
              <stop offset="0"    stopColor="#FFFFFF" />
              <stop offset="0.85" stopColor="#FFFFFF" />
              <stop offset="1"    stopColor="#F4F2EC" />
            </radialGradient>
          </defs>

          {/* Connection lines: each card to the center, very faint */}
          {PAIN_ACTIONS.map((card, i) => {
            const rad = (card.angleDeg * Math.PI) / 180;
            const cx = PAIN_CX + PAIN_R * Math.cos(rad);
            const cy = PAIN_CY + PAIN_R * Math.sin(rad);
            const targetFrac = (card.angleDeg + 90) / 360;
            const arr = arrivalPulse(targetFrac);
            return (
              <line key={i}
                x1={cx} y1={cy} x2={PAIN_CX} y2={PAIN_CY}
                stroke={arr > 0.1 ? card.swatch : "rgba(15,23,42,0.10)"}
                strokeWidth={arr > 0.1 ? 1.2 : 0.8}
                strokeDasharray="2 6"
                opacity={0.5 + 0.4 * arr}
                style={{ transition: "stroke 200ms ease-out" }}
              />
            );
          })}

          {/* Orbit ring with gradient stroke */}
          <circle
            cx={PAIN_CX} cy={PAIN_CY} r={PAIN_R}
            fill="none"
            stroke="url(#pn-ringGrad)"
            strokeWidth="1.5"
            strokeDasharray="3 9"
          />

          {/* Recent-path arc (brighter trail) */}
          {orbitT > 0 && (() => {
            const sweep = 0.13;
            const a1Deg = (frac - sweep) * 360 - 90;
            const a1 = (a1Deg * Math.PI) / 180;
            const x1 = PAIN_CX + PAIN_R * Math.cos(a1);
            const y1 = PAIN_CY + PAIN_R * Math.sin(a1);
            return (
              <path
                d={`M ${x1} ${y1} A ${PAIN_R} ${PAIN_R} 0 0 1 ${pulseX} ${pulseY}`}
                stroke={PN.primary} strokeWidth="2.5" strokeLinecap="round"
                fill="none" opacity="0.7"
              />
            );
          })()}

          {/* Long fading particle trail behind the comet */}
          {orbitT > 0 && TRAIL.map((lag, i) => {
            const tf = ((frac - lag) + 1) % 1;
            const td = tf * 360 - 90;
            const tr = (td * Math.PI) / 180;
            const r = Math.max(2, 10 - i * 1.1);
            return (
              <circle key={i}
                cx={PAIN_CX + PAIN_R * Math.cos(tr)}
                cy={PAIN_CY + PAIN_R * Math.sin(tr)}
                r={r}
                fill={PN.primary}
                opacity={(0.75 - i * 0.08)}
              />
            );
          })}

          {/* Pulse-comet — 4 layers of glow */}
          {orbitT > 0 && (
            <>
              <circle cx={pulseX} cy={pulseY} r={80} fill="url(#pn-pulseHalo)" />
              <circle cx={pulseX} cy={pulseY} r={28} fill={PN.primary} opacity="0.12" />
              <circle cx={pulseX} cy={pulseY} r={17} fill={PN.primary} opacity="0.25" />
              <circle cx={pulseX} cy={pulseY} r={11} fill={PN.primary} stroke="#fff" strokeWidth="2.5" />
              {/* Tiny inner sparkle */}
              <circle cx={pulseX - 2} cy={pulseY - 2} r={2} fill="#fff" opacity="0.9" />
            </>
          )}
        </svg>

        {/* ─── Action cards ─── */}
        {PAIN_ACTIONS.map((card, i) => {
          const rad = (card.angleDeg * Math.PI) / 180;
          const x = PAIN_CX + PAIN_R * Math.cos(rad);
          const y = PAIN_CY + PAIN_R * Math.sin(rad);
          const cP = Easing.easeOutQuart(clamp((t - 0.80 - i * 0.10) / 0.55, 0, 1));
          const targetFrac = (card.angleDeg + 90) / 360;
          const arr = arrivalPulse(targetFrac);
          const isActive = arr > 0.10;

          const baseCount = [89, 47, 23, 47][i];
          const passes = passesAt(targetFrac);
          const count = baseCount + passes;

          const outX = Math.cos(rad);
          const outY = Math.sin(rad);

          return (
            <React.Fragment key={i}>
              {/* Card */}
              <div style={{
                position: "absolute",
                left: `${(x / 1080) * 100}%`,
                top:  `${(y / 1080) * 100}%`,
                width: 232, marginLeft: -116, marginTop: -56,
                transform: `scale(${0.94 + 0.06 * cP + 0.025 * arr}) translateY(${-arr * 2}px)`,
                opacity: cP,
                willChange: "transform, opacity",
              }}>
                <div style={{
                  position: "relative",
                  background: PN.cardBg,
                  border: `1px solid ${isActive ? card.swatch + "55" : "rgba(15,23,42,0.07)"}`,
                  borderRadius: 18,
                  padding: "18px 20px 16px",
                  boxShadow: isActive
                    ? `0 0 0 5px ${card.swatch}1A, 0 8px 22px ${card.swatch}25, 0 28px 60px rgba(15,23,42,0.10), 0 1px 0 #fff inset`
                    : "0 1px 2px rgba(15,23,42,0.04), 0 14px 38px rgba(15,23,42,0.07), 0 1px 0 rgba(255,255,255,0.7) inset",
                  transition: "border-color 200ms ease-out, box-shadow 200ms ease-out",
                }}>
                  {/* Subtle inner top highlight */}
                  <div style={{
                    position: "absolute", left: 18, right: 18, top: 1, height: 1,
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.8), transparent)",
                    borderRadius: 1,
                  }} />
                  {/* Number tag */}
                  <span style={{
                    position: "absolute", top: 12, right: 16,
                    fontSize: 10, fontWeight: 700, color: PN.faint,
                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                    letterSpacing: "0.05em",
                  }}>{card.num}</span>
                  {/* Swatch with gradient + inner highlight */}
                  <div style={{
                    position: "relative",
                    width: 32, height: 32, borderRadius: 10,
                    background: `linear-gradient(135deg, ${card.swatch} 0%, ${shadeColor(card.swatch, -14)} 100%)`,
                    boxShadow: isActive
                      ? `0 6px 14px ${card.swatch}55, 0 0 0 1px ${card.swatch}40 inset, 0 1px 0 rgba(255,255,255,0.35) inset`
                      : "0 4px 10px rgba(15,23,42,0.10), 0 0 0 1px rgba(0,0,0,0.04) inset, 0 1px 0 rgba(255,255,255,0.30) inset",
                    marginBottom: 14,
                    transition: "box-shadow 220ms ease-out",
                  }}>
                    {/* Specular highlight */}
                    <div style={{
                      position: "absolute", left: 4, top: 4, right: 16, height: 8,
                      background: "linear-gradient(180deg, rgba(255,255,255,0.45), transparent)",
                      borderRadius: 6,
                    }} />
                  </div>
                  <div style={{
                    fontSize: 15, fontWeight: 700, color: PN.fg,
                    letterSpacing: "-0.012em", lineHeight: 1.2,
                  }}>{card.title}</div>
                  <div style={{
                    fontSize: 12, color: PN.muted, marginTop: 4,
                    letterSpacing: "-0.005em",
                  }}>{card.sub}</div>
                </div>
              </div>

              {/* Per-card stat chip */}
              {orbitT > 0 && (
                <div style={{
                  position: "absolute",
                  left: `${((x + outX * 138) / 1080) * 100}%`,
                  top:  `${((y + outY * 92)  / 1080) * 100}%`,
                  transform: "translate(-50%, -50%)",
                  opacity: Easing.easeOutCubic(clamp((t - 1.6 - i * 0.08) / 0.45, 0, 1)),
                  willChange: "transform, opacity",
                }}>
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    padding: "5px 11px 5px 9px", borderRadius: 999,
                    background: "rgba(255,255,255,0.92)",
                    backdropFilter: "blur(6px)",
                    WebkitBackdropFilter: "blur(6px)",
                    border: `1px solid ${isActive ? card.swatch + "40" : "rgba(15,23,42,0.08)"}`,
                    boxShadow: isActive
                      ? `0 8px 18px ${card.swatch}25, 0 1px 0 rgba(255,255,255,0.6) inset`
                      : "0 8px 18px rgba(15,23,42,0.06), 0 1px 0 rgba(255,255,255,0.6) inset",
                    fontSize: 11, fontWeight: 700, color: PN.fg,
                    fontVariantNumeric: "tabular-nums",
                    transform: `scale(${1 + 0.10 * arr})`,
                    transition: "transform 220ms ease-out, border-color 220ms ease-out, box-shadow 220ms ease-out",
                  }}>
                    <span style={{
                      width: 6, height: 6, borderRadius: "50%",
                      background: isActive ? card.swatch : PN.faint,
                      boxShadow: isActive ? `0 0 0 3px ${card.swatch}28` : "none",
                      transition: "background 220ms ease-out, box-shadow 220ms ease-out",
                    }} />
                    × {count}
                    <span style={{
                      color: PN.faint, fontWeight: 500, fontSize: 10,
                      borderLeft: `1px solid rgba(15,23,42,0.08)`,
                      paddingLeft: 7, marginLeft: 1,
                    }}>today</span>
                  </div>
                </div>
              )}

              {/* "+1" floater with subtle sparkle */}
              {arr > 0.01 && (
                <div style={{
                  position: "absolute",
                  left: `${((x + outX * 138) / 1080) * 100}%`,
                  top:  `${((y + outY * 92)  / 1080) * 100}%`,
                  transform: `translate(-50%, calc(-50% - ${arr * 36}px))`,
                  opacity: arr,
                  pointerEvents: "none",
                  willChange: "transform, opacity",
                }}>
                  <span style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    fontSize: 13, fontWeight: 800,
                    color: card.swatch,
                    fontVariantNumeric: "tabular-nums",
                    letterSpacing: "-0.01em",
                    textShadow: `0 4px 14px ${card.swatch}66`,
                  }}>
                    <svg width="9" height="9" viewBox="0 0 24 24" fill={card.swatch} aria-hidden="true">
                      <path d="M12 2l1.6 6.4 6.4 1.6-6.4 1.6L12 18l-1.6-6.4L4 10l6.4-1.6z" />
                    </svg>
                    +1
                  </span>
                </div>
              )}
            </React.Fragment>
          );
        })}

        {/* ─── Centre badge with progress ring ─── */}
        <div style={{
          position: "absolute",
          left: `${(PAIN_CX / 1080) * 100}%`,
          top:  `${(PAIN_CY / 1080) * 100}%`,
          width: 260, height: 260, marginLeft: -130, marginTop: -130,
          opacity: centerE,
          transform: `scale(${0.85 + 0.15 * centerE})`,
          willChange: "transform, opacity",
        }}>
          {/* Progress ring SVG (cycle ring) */}
          <svg viewBox="0 0 260 260" style={{
            position: "absolute", inset: 0, width: "100%", height: "100%",
          }}>
            <circle cx="130" cy="130" r="124" fill="none"
              stroke="rgba(15,23,42,0.06)" strokeWidth="2" />
            <circle cx="130" cy="130" r="124" fill="none"
              stroke={PN.primary} strokeWidth="2" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 124}
              strokeDashoffset={2 * Math.PI * 124 * (1 - frac)}
              transform="rotate(-90 130 130)"
              opacity="0.45"
            />
          </svg>
          {/* Inner badge */}
          <div style={{
            position: "absolute",
            left: 12, top: 12, right: 12, bottom: 12,
            background: "url(#pn-centerGrad), #FFFFFF",
            backgroundImage: "radial-gradient(70% 60% at 50% 35%, #FFFFFF 0%, #FAF8F1 100%)",
            border: "1px solid rgba(15,23,42,0.06)",
            borderRadius: "50%",
            boxShadow: "0 36px 70px rgba(15,23,42,0.10), 0 1px 0 rgba(255,255,255,0.9) inset",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{
              fontSize: 10, fontWeight: 700, letterSpacing: "0.20em",
              textTransform: "uppercase", color: PN.faint,
            }}>Today</span>
            <span style={{
              fontSize: 64, fontWeight: 900, color: PN.primary,
              letterSpacing: "-0.04em", lineHeight: 1,
              fontVariantNumeric: "tabular-nums",
              marginTop: 6,
              transform: `scale(${1 + 0.04 * tickPulse})`,
              transition: "transform 220ms ease-out",
              willChange: "transform",
            }}>{counterValue}</span>
            <span style={{
              fontSize: 11, fontWeight: 600, color: PN.muted,
              marginTop: 10, letterSpacing: "-0.005em",
            }}>copy-pastes</span>
            <span style={{
              fontSize: 10, color: PN.faint, marginTop: 2, letterSpacing: "0.02em",
            }}>and counting</span>
          </div>
        </div>
      </div>

      {/* ─── Bottom status row ─── */}
      <div style={{
        position: "absolute",
        left: 0, right: 0, bottom: 56,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 96px",
        opacity: statusE,
      }}>
        {/* Left: time-wasted card */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 14,
          padding: "11px 18px 11px 14px", borderRadius: 14,
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
          border: `1px solid ${PN.border}`,
          boxShadow: "0 14px 32px rgba(15,23,42,0.07), 0 1px 0 rgba(255,255,255,0.6) inset",
        }}>
          <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 26, height: 26, borderRadius: 7,
            background: "linear-gradient(135deg, #FBBC05 0%, #E0A027 100%)",
            boxShadow: "0 3px 8px rgba(224,160,39,0.30), 0 1px 0 rgba(255,255,255,0.4) inset",
          }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <span style={{
            fontSize: 10, fontWeight: 700, letterSpacing: "0.16em",
            textTransform: "uppercase", color: PN.faint,
          }}>Today</span>
          <span style={{
            fontFamily: '"JetBrains Mono", ui-monospace, monospace',
            fontSize: 20, fontWeight: 800, color: PN.fg,
            fontVariantNumeric: "tabular-nums",
            letterSpacing: "-0.01em",
          }}>{Math.floor((12 * 60 + 34 + orbitT * 2) / 60)}m {String(Math.floor((12 * 60 + 34 + orbitT * 2) % 60)).padStart(2, "0")}s</span>
          <span style={{ fontSize: 12, color: PN.muted }}>spent feeding your AI extension</span>
        </div>

        {/* Right: live status */}
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 12, color: PN.faint }}>Every reply.</span>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            padding: "7px 14px 7px 11px", borderRadius: 999,
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(8px)",
            WebkitBackdropFilter: "blur(8px)",
            border: `1px solid ${PN.border}`,
            boxShadow: "0 8px 20px rgba(15,23,42,0.06), 0 1px 0 rgba(255,255,255,0.6) inset",
            fontSize: 12, fontWeight: 600, color: PN.fg,
          }}>
            <span style={{
              position: "relative",
              width: 8, height: 8, borderRadius: "50%",
              background: PN.primary,
              boxShadow: `0 0 0 ${3 + 2 * Math.abs(Math.sin(t * 2))}px ${PN.primary}22`,
            }} />
            Live · cycle = 5s
          </span>
        </div>
      </div>
    </div>
  );
}

// Utility — shade a hex color by a percentage (positive = lighter, negative = darker).
function shadeColor(hex, percent) {
  const f = parseInt(hex.slice(1), 16);
  const t = percent < 0 ? 0 : 255;
  const p = Math.abs(percent) / 100;
  const R = f >> 16;
  const G = (f >> 8) & 0x00FF;
  const B = f & 0x0000FF;
  return (
    "#" +
    (
      0x1000000 +
      (Math.round((t - R) * p) + R) * 0x10000 +
      (Math.round((t - G) * p) + G) * 0x100 +
      (Math.round((t - B) * p) + B)
    )
      .toString(16)
      .slice(1)
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_SolutionReveal — 23 → 28.85 s  (local 0 → 5.85)
// VO: "YourGPT AI Extension changes that. Open the side panel, choose your
// YourGPT project, and just ask." — text punch, then the browser materialises
// and its side panel slides in showing the project picker + a blinking
// "Ask YourGPT…" input ready for prompts (which arrive in Shot_ExtensionDemo).
// ═════════════════════════════════════════════════════════════════════════════
export function Shot_SolutionReveal() {
  const { localTime: t } = useSprite();

  // Audio-aligned beats — scene starts at global 23s; speech "YourGPT AI
  // Extension changes that." sits at audio 24.14–28.01 (= scene-local
  // 1.14–5.01). Visuals now WAIT for the audio before the text reveals
  // and the browser preview slides in only at the very end.
  //
  //   0.00–1.10   pre-audio hold (eyebrow chip only)
  //   1.10–2.30   "YourGPT AI Extension" line punches in
  //   1.60–2.80   "changes that." (primary blue) lands underneath
  //   2.80–4.60   text holds large on screen while audio plays it
  //   4.60–5.85   text shrinks + lifts; browser preview slides up,
  //                extension icon pulses (priming the next scene)
  const eyebrowE = Easing.easeOutCubic(clamp((t - 0.40) / 0.45, 0, 1));
  const line1E   = Easing.easeOutQuart(clamp((t - 1.10) / 0.60, 0, 1));
  const line2E   = Easing.easeOutQuart(clamp((t - 1.60) / 0.60, 0, 1));
  // Reflow: text scales down + lifts as the browser appears
  const reflowP  = Easing.easeInOutCubic(clamp((t - 4.60) / 0.55, 0, 1));
  const browserE = Easing.easeOutCubic(clamp((t - 4.70) / 0.70, 0, 1));
  const iconPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 2.6);

  // Panel + cursor + click no longer fire here — those moments now live in
  // Shot_ExtensionDemo, where the audio actually says "Open the side panel."
  const panelE = 0, headerE = 0, pickerE = 0, inputE = 0, readyE = 0;
  const caretBlink = 0;
  const cursorX = 0, cursorY = 0, cursorOpacity = 0;
  const cursorEndX = 928, cursorEndY = 21;
  const clickP = 0, clickPress = 0;

  return (
    <div className="theme" data-theme="light" style={{
      position: "absolute", inset: 0,
      background: "radial-gradient(80% 60% at 50% 45%, #FFFFFF 0%, #FBFAF7 55%, #F1EEE6 100%)",
      color: "#0F172A",
      fontFamily: FONT,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      gap: 0, padding: "40px 80px",
    }}>
      {/* Eyebrow chip (small pre-headline label) */}
      <div style={{
        position: "absolute", top: "calc(50% - 200px)", left: "50%",
        transform: `translateX(-50%) translateY(${reflowP * -120}px)`,
        opacity: eyebrowE * (1 - reflowP * 0.6),
        fontSize: 12, fontWeight: 700, letterSpacing: "0.22em",
        textTransform: "uppercase", color: "#64748B",
        willChange: "transform, opacity",
      }}>
        The Solution
      </div>

      {/* Text punch — scales down + lifts when the browser arrives */}
      <div style={{
        textAlign: "center", marginBottom: 36, zIndex: 2, position: "relative",
        transform: `translateY(${reflowP * -160}px) scale(${1 - reflowP * 0.45})`,
        transformOrigin: "50% 50%",
        willChange: "transform",
      }}>
        <div style={{
          fontSize: 68, fontWeight: 900, letterSpacing: "-0.04em",
          lineHeight: 1.04, color: "#0F172A",
          opacity: line1E,
        }}>YourGPT AI Extension</div>
        <div style={{
          fontSize: 68, fontWeight: 900, letterSpacing: "-0.04em",
          lineHeight: 1.04, color: "#1B5CFF",
          opacity: line2E,
          textShadow: "0 8px 28px rgba(27,92,255,0.22)",
        }}>changes that.</div>
      </div>

      {/* Mini browser preview */}
      <div style={{
        position: "relative",
        width: 960, height: 400,
        background: "#FFFFFF",
        borderRadius: 16,
        border: "1px solid rgba(15,23,42,0.08)",
        overflow: "hidden",
        boxShadow: "0 40px 90px rgba(15,23,42,0.14), 0 4px 18px rgba(15,23,42,0.06)",
        opacity: browserE,
        transform: `translateY(${(1 - browserE) * 24}px) scale(${0.97 + 0.03 * browserE})`,
        willChange: "transform, opacity",
      }}>
        {/* Chrome bar */}
        <div style={{
          height: 42, background: "#F0F1F4",
          display: "flex", alignItems: "center", padding: "0 16px", gap: 8,
          borderBottom: "1px solid #E5E7EB",
        }}>
          {[["#FF5F57","#E0443E"],["#FEBC2E","#DEA12C"],["#28C840","#1AAD2C"]].map(([fill, stroke]) => (
            <div key={fill} style={{ width: 11, height: 11, borderRadius: "50%", background: fill, boxShadow: `inset 0 0 0 0.5px ${stroke}` }} />
          ))}
          <div style={{
            marginLeft: 12, flex: 1, maxWidth: 480,
            height: 26, background: "#FFFFFF", borderRadius: 13,
            border: "1px solid #DADCE0",
            display: "flex", alignItems: "center", padding: "0 12px", gap: 8,
            fontSize: 11, color: "#5F6368",
          }}>
            <span style={{ color: "#16A34A" }}>🔒</span>
            support.acme.com/tickets/12847
          </div>
          {/* Extension icon — pulses, then "is clicked" implicitly when panel appears */}
          <div style={{
            marginLeft: "auto",
            width: 30, height: 30, borderRadius: 8,
            background: panelE > 0.05 ? "#1B5CFF" : "rgba(27,92,255,0.18)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: panelE > 0.05
              ? `0 0 0 4px rgba(27,92,255,0.18), 0 0 ${10 + iconPulse * 16}px rgba(27,92,255,${0.30 + iconPulse * 0.20})`
              : `0 0 ${4 + iconPulse * 8}px rgba(27,92,255,${0.20 + iconPulse * 0.30})`,
            transition: "background 220ms ease-out, box-shadow 220ms ease-out",
            flexShrink: 0,
          }}>
            <img src={yourgptIconUrl} alt="" style={{
              width: 18, height: 18,
              filter: panelE > 0.05 ? "brightness(0) invert(1)" : "none",
            }} />
          </div>
        </div>

        {/* Page skeleton (left side) */}
        <div style={{
          position: "absolute", top: 42, left: 0, right: 340, bottom: 0,
          background: "#FFFFFF", padding: "24px 28px",
        }}>
          <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: "#94A3B8", marginBottom: 8 }}>
            Support · Ticket #12847
          </div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#0F172A", marginBottom: 18, letterSpacing: "-0.01em" }}>
            Can&rsquo;t access dashboard after password reset
          </div>
          {[0.92, 0.78, 0.85, 0.65, 0.55, 0.72, 0.48].map((w, i) => (
            <div key={i} style={{
              height: 8, borderRadius: 4, marginBottom: 9,
              width: `${w * 100}%`, background: i === 0 ? "#E2E8F0" : "#EEF0F4",
            }} />
          ))}
        </div>

        {/* Extension panel — feels like the real JoJo Says extension */}
        <div style={{
          position: "absolute", top: 42, right: 0, width: 360, bottom: 0,
          background: "#FFFFFF",
          borderLeft: "1px solid rgba(15,23,42,0.10)",
          boxShadow: "-12px 0 28px rgba(124,58,237,0.06)",
          transform: `translateX(${(1 - panelE) * 360}px)`,
          willChange: "transform",
          display: "flex", flexDirection: "column",
        }}>
          {/* Panel header — bot avatar + project name + dropdown + icons */}
          <div style={{
            padding: "10px 14px",
            borderBottom: "1px solid rgba(15,23,42,0.06)",
            display: "flex", alignItems: "center", gap: 9,
            opacity: headerE,
            background: "#FFFFFF",
          }}>
            <div style={{
              width: 26, height: 26, borderRadius: 7,
              background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
              boxShadow: "0 3px 8px rgba(124,58,237,0.30)",
            }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                <rect x="6" y="9" width="12" height="9" rx="2" />
                <circle cx="10" cy="13" r="1" fill="#7C3AED" />
                <circle cx="14" cy="13" r="1" fill="#7C3AED" />
                <path d="M12 5v4M10 5h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
              </svg>
            </div>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#1F2937", letterSpacing: "-0.005em" }}>Support Assistant</span>
            <span style={{ color: "#9CA3AF", fontSize: 11 }}>▾</span>
            <span style={{ flex: 1 }} />
            {/* Rocket + settings icons */}
            <div style={{
              width: 26, height: 26, borderRadius: 7,
              background: "#F3F4F6",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#6B7280",
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09zM12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
              </svg>
            </div>
            <div style={{
              width: 26, height: 26, borderRadius: 7,
              background: "#F3F4F6",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#6B7280",
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
            </div>
          </div>

          {/* Sub-bar: current conversation + new */}
          <div style={{
            padding: "8px 14px",
            display: "flex", alignItems: "center", gap: 8,
            background: "#FAFAFA",
            borderBottom: "1px solid rgba(15,23,42,0.05)",
            opacity: pickerE,
            transform: `translateY(${(1 - pickerE) * 6}px)`,
            willChange: "transform, opacity",
          }}>
            <div style={{
              flex: 1, display: "flex", alignItems: "center", gap: 8,
              padding: "5px 10px", borderRadius: 8,
              background: "#FFFFFF", border: "1px solid rgba(15,23,42,0.06)",
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
              </svg>
              <span style={{ flex: 1, fontSize: 11, fontWeight: 600, color: "#1F2937" }}>Hi there</span>
              <span style={{ color: "#9CA3AF", fontSize: 10 }}>▾</span>
            </div>
            <div style={{
              width: 28, height: 28, borderRadius: 7,
              background: "#FFFFFF", border: "1px solid rgba(15,23,42,0.10)",
              display: "flex", alignItems: "center", justifyContent: "center",
              color: "#6B7280", fontSize: 16, fontWeight: 500,
            }}>+</div>
          </div>

          {/* Body: welcome bot bubble + reading-page indicator */}
          <div style={{ flex: 1, padding: "14px 14px 8px", overflow: "hidden", display: "flex", flexDirection: "column", gap: 10 }}>
            {/* Reading-this-page indicator */}
            <div style={{
              padding: "8px 12px",
              background: "#F3E8FF",
              borderRadius: 8,
              display: "flex", alignItems: "center", gap: 9,
              opacity: readyE,
              transform: `translateY(${(1 - readyE) * 6}px)`,
              willChange: "transform, opacity",
            }}>
              <span style={{
                width: 6, height: 6, borderRadius: "50%",
                background: "#7C3AED",
                boxShadow: "0 0 0 3px rgba(124,58,237,0.20)",
              }} />
              <span style={{ fontSize: 11, fontWeight: 700, color: "#7C3AED" }}>Reading this page</span>
              <span style={{ flex: 1 }} />
              <span style={{ fontSize: 10, color: "#6B7280", fontFamily: '"JetBrains Mono", ui-monospace, monospace' }}>#12847</span>
            </div>

            {/* Welcome bot bubble */}
            <div style={{
              display: "flex", alignItems: "flex-start", gap: 8,
              opacity: readyE,
              transform: `translateY(${(1 - readyE) * 8}px)`,
              willChange: "transform, opacity",
            }}>
              <div style={{
                width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
                display: "flex", alignItems: "center", justifyContent: "center",
                boxShadow: "0 3px 8px rgba(124,58,237,0.30)",
              }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
                  <rect x="6" y="9" width="12" height="9" rx="2" />
                  <circle cx="10" cy="13" r="1" fill="#7C3AED" />
                  <circle cx="14" cy="13" r="1" fill="#7C3AED" />
                  <path d="M12 5v4M10 5h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
                </svg>
              </div>
              <div style={{
                maxWidth: "84%", padding: "10px 13px",
                borderRadius: "4px 14px 14px 14px",
                background: "#F3F4F6",
                fontFamily: FONT, fontSize: 12, lineHeight: 1.5,
                color: "#1F2937",
              }}>
                Hi! 👋 I&rsquo;m your AI browser assistant — ask me anything about this page.
              </div>
            </div>
          </div>

          {/* Input bar */}
          <div style={{
            padding: "10px 12px 8px",
            opacity: inputE,
            transform: `translateY(${(1 - inputE) * 8}px)`,
            willChange: "transform, opacity",
          }}>
            <div style={{
              display: "flex", alignItems: "center", gap: 8,
              background: "#FFFFFF",
              border: `1.5px solid ${inputE > 0.5 ? "rgba(124,58,237,0.45)" : "rgba(15,23,42,0.10)"}`,
              borderRadius: 14, padding: "9px 12px",
              boxShadow: inputE > 0.5 ? "0 0 0 3px rgba(124,58,237,0.10)" : "none",
              transition: "border-color 240ms ease-out, box-shadow 240ms ease-out",
            }}>
              <span style={{ flex: 1, fontSize: 12, color: "#9CA3AF", display: "flex", alignItems: "center", gap: 1 }}>
                <span style={{
                  display: "inline-block", width: 1.5, height: 14,
                  background: "#7C3AED",
                  opacity: caretBlink,
                  marginRight: 2,
                }} />
                How can I assist you?
              </span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
              </svg>
              <div style={{
                width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                background: "#FEE2E2", color: "#DC2626",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="4" y="4" width="16" height="16" rx="2" />
                </svg>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div style={{
            padding: "0 12px 10px",
            textAlign: "center",
            fontSize: 10, color: "#9CA3AF",
            opacity: inputE,
          }}>
            Powered by <span style={{ color: "#7C3AED", fontWeight: 600 }}>YourGPT.ai</span>
          </div>
        </div>

        {/* Click ripple at the extension-icon spot */}
        {clickP > 0 && clickP < 1 && (
          <div style={{
            position: "absolute",
            left: cursorEndX, top: cursorEndY,
            width: 14 + clickP * 36, height: 14 + clickP * 36,
            marginLeft: -(14 + clickP * 36) / 2,
            marginTop:  -(14 + clickP * 36) / 2,
            borderRadius: "50%",
            border: "2px solid #1B5CFF",
            opacity: 1 - clickP,
            pointerEvents: "none",
            zIndex: 11,
          }} />
        )}

        {/* Cursor */}
        {cursorOpacity > 0.01 && (
          <svg width="22" height="22" viewBox="0 0 24 24" style={{
            position: "absolute",
            left: cursorX, top: cursorY,
            pointerEvents: "none",
            zIndex: 12,
            opacity: cursorOpacity,
            transform: `translate(-2px, -1px) scale(${1 - clickPress * 0.12})`,
            filter: "drop-shadow(0 3px 5px rgba(15,23,42,0.30))",
            willChange: "transform, opacity",
          }}>
            <path d="M5 3l14 10-7 2-3 7-4-19z" fill="#0F172A" stroke="#FFFFFF" strokeWidth="1.5" strokeLinejoin="round" />
          </svg>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_ExtensionDemo — 28 → 45.85 s  (local 0 → 17.85)
// Page-carousel — each VO prompt hard-cuts to a different real-world page
// context (article → email → products → form → error dashboard). The user's
// prompt floats in as a chip; the AI's quick action plays out on the page;
// then a clean cut to the next scene. Finale: four capability tiles stack as
// the VO closes with "right inside the browser."
//
// VO cadence inside the scene:
//   0.0–2.0    setup — empty browser, panel waiting, cursor arrives
//   2.0–3.4    Article  · "Summarize this page."
//   3.4–4.8    Email    · "Draft a reply to this email."
//   4.8–6.2    Products · "Find the right product details."
//   6.2–7.6    Form     · "Fill this form for me."
//   7.6–9.0    Dashboard error · "Why is this page showing an error?"
//   9.0–17.0   Finale — capability tiles + closing brand mark
//   17.0–17.85 hold
// ═════════════════════════════════════════════════════════════════════════════

const ED_CHROME_H = 56;

const ED = {
  bg:         "#FBFAF7",
  cardBg:     "#FFFFFF",
  fg:         "#0F172A",
  muted:      "#64748B",
  faint:      "#94A3B8",
  border:     "rgba(15, 23, 42, 0.10)",
  borderSoft: "rgba(15, 23, 42, 0.06)",
  primary:    "#7C3AED",
  primarySoft:"#F3E8FF",
};

// ─── Browser chrome that adapts URL + favicon per scene ───────────────────────
function EDChrome({ url, faviconColor, accent }) {
  return (
    <div style={{
      position: "absolute", top: 0, left: 0, right: 0, height: ED_CHROME_H,
      background: "#F0F1F4",
      borderBottom: "1px solid #E5E7EB",
      display: "flex", alignItems: "center", padding: "0 18px", gap: 12,
      zIndex: 10,
    }}>
      <div style={{ display: "flex", gap: 7 }}>
        {[["#FF5F57", "#E0443E"], ["#FEBC2E", "#DEA12C"], ["#28C840", "#1AAD2C"]].map(([fill, stroke]) => (
          <div key={fill} style={{ width: 13, height: 13, borderRadius: "50%", background: fill, boxShadow: `inset 0 0 0 0.5px ${stroke}` }} />
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, marginLeft: 6, color: "#5F6368", fontSize: 15 }}>
        <span style={{ opacity: 0.4 }}>‹</span>
        <span style={{ opacity: 0.4 }}>›</span>
        <span>↺</span>
      </div>
      {/* Tab pill with favicon dot */}
      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        padding: "6px 12px",
        background: "#FFFFFF", borderRadius: "8px 8px 0 0",
        border: "1px solid #DADCE0", borderBottom: "none",
        fontSize: 12, color: "#1F2937", fontWeight: 600,
        marginBottom: -1,
      }}>
        <span style={{ width: 10, height: 10, borderRadius: 2, background: faviconColor || "#7C3AED" }} />
        {url.split("/")[0]}
      </div>
      <div style={{
        flex: 1, maxWidth: 760, height: 32,
        background: "#FFFFFF", border: "1px solid #DADCE0", borderRadius: 16,
        display: "flex", alignItems: "center", padding: "0 14px", gap: 8,
      }}>
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none">
          <rect x="5" y="11" width="14" height="9" rx="2" fill="#16A34A" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke="#16A34A" strokeWidth="2" fill="none" />
        </svg>
        <span style={{ fontSize: 13, color: "#1F2937", fontWeight: 600 }}>{url.split("/")[0]}</span>
        <span style={{ fontSize: 13, color: "#5F6368" }}>/{url.split("/").slice(1).join("/")}</span>
      </div>
      <div style={{ marginLeft: "auto" }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8,
          background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: "0 0 0 4px rgba(124,58,237,0.18), 0 6px 14px rgba(124,58,237,0.30)",
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="#FFFFFF">
            <rect x="6" y="9" width="12" height="9" rx="2" />
            <circle cx="10" cy="13" r="1" fill="#7C3AED" />
            <circle cx="14" cy="13" r="1" fill="#7C3AED" />
            <path d="M12 5v4M10 5h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
          </svg>
        </div>
      </div>
    </div>
  );
}

// ─── Floating prompt chip — purple, lands top-right of the page ──────────────
function EDPromptChip({ text, localT, accent = ED.primary }) {
  const inE  = Easing.easeOutBack(clamp(localT / 0.30, 0, 1));
  const outE = Easing.easeInCubic(clamp((localT - 1.20) / 0.20, 0, 1));
  const opacity = inE * (1 - outE);
  return (
    <div style={{
      position: "absolute", top: 24, right: 36,
      display: "flex", alignItems: "center", gap: 10,
      opacity,
      transform: `translate(${(1 - inE) * 14}px, ${(1 - inE) * -4}px)`,
      willChange: "transform, opacity",
      zIndex: 30,
    }}>
      <div style={{
        padding: "10px 16px",
        borderRadius: "18px 18px 4px 18px",
        background: ED.primary, color: "#FFFFFF",
        fontSize: 14, fontWeight: 600, letterSpacing: "-0.01em",
        boxShadow: "0 12px 28px rgba(124,58,237,0.30), 0 1px 0 rgba(255,255,255,0.18) inset",
      }}>"{text}"</div>
      <div style={{
        width: 32, height: 32, borderRadius: 9,
        background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        boxShadow: "0 4px 12px rgba(124,58,237,0.35)",
        flexShrink: 0,
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF">
          <rect x="6" y="9" width="12" height="9" rx="2" />
          <circle cx="10" cy="13" r="1" fill="#7C3AED" />
          <circle cx="14" cy="13" r="1" fill="#7C3AED" />
          <path d="M12 5v4M10 5h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    </div>
  );
}

// ─── Page mocks ──────────────────────────────────────────────────────────────

function EDArticlePage({ localT }) {
  const hlE   = Easing.easeOutCubic(clamp((localT - 0.45) / 0.55, 0, 1));
  const sumE  = Easing.easeOutBack(clamp((localT - 0.70) / 0.45, 0, 1));
  const PARAS = [0.92, 0.86, 0.78, 0.84, 0.66, 0.74, 0.58];
  return (
    <div style={{
      position: "absolute", top: ED_CHROME_H, inset: 0,
      paddingTop: ED_CHROME_H + 56, paddingLeft: 120, paddingRight: 120,
      background: "#FFFFFF", overflow: "hidden",
    }}>
      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: "#F59E0B", marginBottom: 10 }}>
        Tech Magazine · 12 min read
      </div>
      <div style={{ fontSize: 36, fontWeight: 800, color: ED.fg, marginBottom: 12, letterSpacing: "-0.02em", lineHeight: 1.1, maxWidth: 760 }}>
        The State of AI Browser Extensions in 2026
      </div>
      <div style={{ fontSize: 13, color: ED.muted, marginBottom: 28 }}>
        by Claire Chen · 2026‑05‑20
      </div>
      {PARAS.map((w, i) => {
        const isHot = i === 1 || i === 2;
        return (
          <div key={i} style={{ position: "relative", marginBottom: 14, maxWidth: 720 }}>
            <div style={{ height: 10, borderRadius: 4, background: "#EEF0F4", width: `${w * 100}%` }} />
            {isHot && hlE > 0 && (
              <div style={{
                position: "absolute", left: 0, top: -3, height: 16, borderRadius: 4,
                background: "rgba(245,158,11,0.36)",
                width: `${w * 100 * hlE}%`,
                pointerEvents: "none",
              }} />
            )}
          </div>
        );
      })}
      {/* Summary card */}
      {sumE > 0.02 && (
        <div style={{
          position: "absolute", right: 80, top: ED_CHROME_H + 110, width: 340,
          background: "#FFFFFF",
          border: "1px solid rgba(245,158,11,0.45)",
          borderRadius: 16, padding: "14px 18px",
          boxShadow: "0 24px 50px rgba(245,158,11,0.20), 0 1px 0 rgba(255,255,255,0.7) inset",
          opacity: clamp(sumE, 0, 1),
          transform: `translateY(${(1 - clamp(sumE, 0, 1)) * 10}px) scale(${0.94 + 0.06 * clamp(sumE, 0, 1)})`,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#F59E0B", boxShadow: "0 0 0 3px rgba(245,158,11,0.22)" }} />
            <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#D97706" }}>Summary · 3 key points</span>
          </div>
          {[
            "AI extensions removed copy-paste from daily ops.",
            "Context-aware tools outperformed generic chat 4×.",
            "Support teams adopted browser AI fastest in 2025.",
          ].map((b, i) => (
            <div key={i} style={{ display: "flex", gap: 9, marginBottom: 6 }}>
              <span style={{ color: "#F59E0B", fontWeight: 800, fontSize: 14, lineHeight: 1.3 }}>›</span>
              <span style={{ fontSize: 12, color: ED.fg, lineHeight: 1.45 }}>{b}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function EDEmailPage({ localT }) {
  const replyOpenE = Easing.easeOutCubic(clamp((localT - 0.50) / 0.30, 0, 1));
  const typeProg   = clamp((localT - 0.70) / 0.55, 0, 1);
  const reply = "Hi Mike — yes, the Enterprise tier covers SSO/SAML and the 99.9% SLA you asked about. Pricing sheet is attached. Happy to walk through it on a quick call.";
  const typed = reply.slice(0, Math.floor(typeProg * reply.length));
  return (
    <div style={{
      position: "absolute", top: ED_CHROME_H, inset: 0,
      paddingTop: ED_CHROME_H + 32, paddingLeft: 80, paddingRight: 80,
      background: "#FFFFFF", overflow: "hidden",
    }}>
      {/* Email header */}
      <div style={{ borderBottom: `1px solid ${ED.borderSoft}`, paddingBottom: 16, marginBottom: 16 }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: ED.fg, letterSpacing: "-0.015em", marginBottom: 8 }}>
          Q3 pricing — need answer by Friday
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "#FEF3C7", color: "#CA8A04",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 13, fontWeight: 800,
          }}>M</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: ED.fg }}>Mike Torres <span style={{ color: ED.faint, fontWeight: 400 }}>&lt;mike@acme.com&gt;</span></div>
            <div style={{ fontSize: 11, color: ED.faint, marginTop: 2 }}>to me · 2h ago</div>
          </div>
          <div style={{ display: "flex", gap: 10, color: ED.faint, fontSize: 16 }}>
            <span>↩</span><span>↪</span><span>⋯</span>
          </div>
        </div>
      </div>
      {/* Body */}
      <div style={{ maxWidth: 680, fontSize: 14, color: ED.fg, lineHeight: 1.6 }}>
        <p style={{ margin: "0 0 14px" }}>Hey — quick one for you. The team's deciding on tiers for Q3 and I need to confirm a couple things by Friday:</p>
        <ul style={{ margin: "0 0 14px", paddingLeft: 22, color: ED.muted }}>
          <li>Does Enterprise actually include SSO/SAML, or is it an add-on?</li>
          <li>What's the SLA — I keep seeing different numbers.</li>
          <li>Can you send the latest pricing sheet?</li>
        </ul>
        <p style={{ margin: 0 }}>Thanks!</p>
      </div>
      {/* Reply compose box — opens via AI */}
      <div style={{
        position: "absolute", left: 80, right: 80, bottom: 32,
        background: "#FFFFFF",
        border: `1px solid ${replyOpenE > 0.2 ? "rgba(124,58,237,0.55)" : ED.border}`,
        borderRadius: 14,
        boxShadow: replyOpenE > 0.2
          ? "0 18px 36px rgba(124,58,237,0.18), 0 0 0 3px rgba(124,58,237,0.10)"
          : "0 8px 20px rgba(15,23,42,0.06)",
        padding: "14px 16px",
        opacity: replyOpenE,
        transform: `translateY(${(1 - replyOpenE) * 12}px)`,
        willChange: "transform, opacity",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, fontSize: 11, color: ED.muted }}>
          <span style={{ fontWeight: 700, color: ED.fg }}>Reply</span>
          <span style={{ width: 4, height: 4, borderRadius: "50%", background: ED.faint }} />
          <span>to Mike Torres</span>
          <span style={{ flex: 1 }} />
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 5,
            padding: "3px 9px", borderRadius: 999,
            background: "#F3E8FF", color: "#7C3AED",
            fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", textTransform: "uppercase",
          }}>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="#7C3AED"><path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z"/></svg>
            AI draft
          </span>
        </div>
        <div style={{
          minHeight: 110, fontSize: 13.5, color: ED.fg, lineHeight: 1.55,
          fontFamily: FONT,
        }}>
          {typed}
          {typeProg < 1 && (
            <span style={{ display: "inline-block", width: 1.5, height: 14, background: "#7C3AED", marginLeft: 1, verticalAlign: "middle", opacity: Math.sin(localT * 9) > 0 ? 1 : 0.2 }} />
          )}
        </div>
      </div>
    </div>
  );
}

function EDProductsPage({ localT }) {
  const cardsE = Easing.easeOutCubic(clamp((localT - 0.25) / 0.35, 0, 1));
  const matchE = Easing.easeOutBack(clamp((localT - 0.65) / 0.40, 0, 1));
  const PRODUCTS = [
    { name: "Starter",    price: "$29/mo",  color: "#F1F5F9", icon: "#94A3B8" },
    { name: "Team",       price: "$99/mo",  color: "#DBEAFE", icon: "#3B82F6" },
    { name: "Pro",        price: "$199/mo", color: "#FEF3C7", icon: "#D97706" },
    { name: "Enterprise", price: "$499/mo", color: "#DCFCE7", icon: "#16A34A", match: true },
    { name: "Custom",     price: "talk to sales", color: "#FCE7F3", icon: "#DB2777" },
    { name: "Self-host",  price: "from $1.2k/mo", color: "#E0E7FF", icon: "#6366F1" },
  ];
  return (
    <div style={{
      position: "absolute", top: ED_CHROME_H, inset: 0,
      paddingTop: ED_CHROME_H + 40, paddingLeft: 80, paddingRight: 80,
      background: "#FFFFFF", overflow: "hidden",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 24 }}>
        <div style={{ fontSize: 28, fontWeight: 800, color: ED.fg, letterSpacing: "-0.02em" }}>Plans</div>
        <div style={{ flex: 1 }} />
        <div style={{
          padding: "8px 14px", background: "#F4F5F8", borderRadius: 10,
          fontSize: 12, color: ED.muted, display: "flex", alignItems: "center", gap: 8,
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={ED.muted} strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.5-4.5" />
          </svg>
          <span>Filter plans</span>
        </div>
      </div>
      {/* Product grid */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 18,
        opacity: cardsE,
        transform: `translateY(${(1 - cardsE) * 12}px)`,
      }}>
        {PRODUCTS.map((p, i) => (
          <div key={i} style={{
            position: "relative",
            padding: "20px 18px",
            background: ED.cardBg,
            border: p.match && matchE > 0.1 ? `2px solid #16A34A` : `1px solid ${ED.borderSoft}`,
            borderRadius: 16,
            boxShadow: p.match && matchE > 0.1
              ? `0 0 0 5px rgba(22,163,74,0.12), 0 22px 50px rgba(22,163,74,0.25)`
              : "0 6px 16px rgba(15,23,42,0.05)",
            transform: p.match ? `scale(${1 + 0.04 * matchE})` : "scale(1)",
            transition: "border-color 220ms ease-out, box-shadow 220ms ease-out, transform 220ms ease-out",
          }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10,
              background: p.color,
              marginBottom: 14,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <div style={{ width: 16, height: 16, borderRadius: 4, background: p.icon }} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: ED.fg, letterSpacing: "-0.01em", marginBottom: 4 }}>{p.name}</div>
            <div style={{ fontSize: 12, color: ED.muted, marginBottom: 12 }}>{p.price}</div>
            {/* Spec bars */}
            {[0.6, 0.85, 0.5].map((w, j) => (
              <div key={j} style={{ height: 6, borderRadius: 3, background: "#EEF0F4", width: `${w * 100}%`, marginBottom: 5 }} />
            ))}
            {p.match && matchE > 0.2 && (
              <div style={{
                position: "absolute", top: 12, right: 12,
                padding: "4px 9px", borderRadius: 999,
                background: "#16A34A", color: "#FFFFFF",
                fontSize: 10, fontWeight: 800, letterSpacing: "0.04em",
                boxShadow: "0 4px 10px rgba(22,163,74,0.32)",
                opacity: matchE,
              }}>
                98% match
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function EDFormPage({ localT }) {
  const formE = Easing.easeOutCubic(clamp((localT - 0.15) / 0.30, 0, 1));
  const FIELDS = [
    { label: "Full name",        value: "Sarah Chen",                  at: 0.55 },
    { label: "Work email",       value: "sarah@acme.com",              at: 0.70 },
    { label: "Company",          value: "Acme Inc.",                   at: 0.85 },
    { label: "Role",             value: "Customer Support Lead",       at: 1.00 },
    { label: "Primary use case", value: "Customer ticket triage + KB", at: 1.15 },
  ];
  return (
    <div style={{
      position: "absolute", top: ED_CHROME_H, inset: 0,
      paddingTop: ED_CHROME_H + 36, paddingLeft: 200, paddingRight: 200,
      background: "#FFFFFF", overflow: "hidden",
    }}>
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.16em", textTransform: "uppercase", color: ED.primary, marginBottom: 10 }}>
        Step 2 of 3 · Account
      </div>
      <div style={{ fontSize: 28, fontWeight: 800, color: ED.fg, letterSpacing: "-0.02em", marginBottom: 24 }}>
        Tell us about your team
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14, opacity: formE }}>
        {FIELDS.map((f, i) => {
          const filled = Easing.easeOutQuart(clamp((localT - f.at) / 0.25, 0, 1));
          const checked = localT > f.at + 0.18;
          return (
            <div key={i} style={{
              display: "flex", flexDirection: "column", gap: 6,
            }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: ED.muted, letterSpacing: "-0.005em" }}>{f.label}</span>
              <div style={{
                position: "relative",
                padding: "12px 14px",
                background: filled > 0.5 ? "#F3E8FF" : "#F8FAFC",
                border: `1.5px solid ${filled > 0.5 ? "rgba(124,58,237,0.45)" : ED.border}`,
                borderRadius: 10,
                fontSize: 13.5, color: ED.fg, fontWeight: 500,
                minHeight: 18,
                transition: "background 220ms ease-out, border-color 220ms ease-out",
              }}>
                {filled > 0 ? f.value.slice(0, Math.floor(filled * f.value.length)) : <span style={{ color: ED.faint, fontWeight: 400 }}>—</span>}
                {checked && (
                  <span style={{
                    position: "absolute", right: 12, top: 12,
                    width: 18, height: 18, borderRadius: "50%",
                    background: "#16A34A",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: "0 4px 8px rgba(22,163,74,0.25)",
                  }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12.5l5 5L19 7" />
                    </svg>
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EDErrorPage({ localT }) {
  const banE  = Easing.easeOutBack(clamp((localT - 0.10) / 0.30, 0, 1));
  const annE  = Easing.easeOutQuart(clamp((localT - 0.50) / 0.35, 0, 1));
  const fixE  = Easing.easeOutBack(clamp((localT - 0.85) / 0.30, 0, 1));
  return (
    <div style={{
      position: "absolute", top: ED_CHROME_H, inset: 0,
      paddingTop: ED_CHROME_H + 40, paddingLeft: 80, paddingRight: 80,
      background: "#FFFAF9", overflow: "hidden",
    }}>
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: ED.faint, marginBottom: 10 }}>
        Acme · Customer Dashboard
      </div>
      <div style={{ fontSize: 26, fontWeight: 800, color: ED.fg, letterSpacing: "-0.02em", marginBottom: 24 }}>
        Dashboard
      </div>
      {/* Error banner */}
      <div style={{
        background: "#FEE2E2",
        border: "1px solid rgba(220,38,38,0.36)",
        borderRadius: 14, padding: "18px 22px",
        display: "flex", alignItems: "center", gap: 16,
        marginBottom: 24,
        opacity: banE,
        transform: `translateY(${(1 - banE) * 8}px) scale(${0.97 + 0.03 * banE})`,
        boxShadow: "0 14px 30px rgba(220,38,38,0.16)",
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: "#DC2626", color: "#FFFFFF",
          display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
        }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4M12 16h0" />
          </svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: "#991B1B", marginBottom: 4 }}>HTTP 403 · Access Denied</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#7F1D1D" }}>Couldn't load resources.</div>
        </div>
        <span style={{
          padding: "6px 12px", borderRadius: 8,
          background: "#FFFFFF", border: "1px solid rgba(220,38,38,0.30)",
          fontSize: 11, fontWeight: 700, color: "#DC2626",
          fontFamily: '"JetBrains Mono", ui-monospace, monospace',
        }}>code 403</span>
      </div>
      {/* Skeleton widgets below */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{
            padding: 18, background: "#FFFFFF",
            border: `1px solid ${ED.borderSoft}`, borderRadius: 12,
            opacity: 0.5,
          }}>
            {[0.4, 0.7, 0.5].map((w, j) => (
              <div key={j} style={{ height: 8, borderRadius: 4, background: "#EEF0F4", width: `${w * 100}%`, marginBottom: 8 }} />
            ))}
          </div>
        ))}
      </div>
      {/* AI annotation arrow + tooltip */}
      {annE > 0.05 && (
        <div style={{
          position: "absolute",
          left: "50%", top: ED_CHROME_H + 230, marginLeft: -180, width: 360,
          opacity: annE,
          transform: `translateY(${(1 - annE) * 10}px) scale(${0.94 + 0.06 * annE})`,
        }}>
          <svg width="360" height="40" viewBox="0 0 360 40" style={{ position: "absolute", top: -34 }}>
            <path d="M30 36 Q 180 -6 320 24" stroke={ED.primary} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 5" fill="none" />
            <polygon points="320,24 314,20 314,28" fill={ED.primary} />
          </svg>
          <div style={{
            padding: "12px 16px",
            background: "#FFFFFF",
            border: `1px solid rgba(124,58,237,0.40)`,
            borderRadius: 14,
            boxShadow: "0 18px 36px rgba(124,58,237,0.18)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: ED.primary, boxShadow: `0 0 0 3px ${ED.primarySoft}` }} />
              <span style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.10em", textTransform: "uppercase", color: ED.primary }}>AI diagnosis</span>
            </div>
            <div style={{ fontSize: 13, color: ED.fg, lineHeight: 1.45, fontWeight: 500 }}>
              Auth token expired. Found in KB:{" "}
              <span style={{ color: ED.primary, fontWeight: 700 }}>Token Expiry — 403 on Dashboard</span>.
            </div>
            {fixE > 0.05 && (
              <div style={{
                marginTop: 10,
                padding: "7px 12px",
                background: ED.primary, color: "#FFFFFF",
                borderRadius: 10, textAlign: "center",
                fontSize: 12, fontWeight: 700,
                opacity: clamp(fixE, 0, 1),
                transform: `scale(${0.94 + 0.06 * clamp(fixE, 0, 1)})`,
                boxShadow: "0 6px 14px rgba(124,58,237,0.35)",
              }}>Re-authenticate →</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Setup scene (0–2s) ─────────────────────────────────────────────────────
function EDSetupScene({ t }) {
  // Audio-aligned setup story — scene-local time vs voice events:
  //   audio  0.67 – 1.50  "Open the side panel,"            → panel slides in
  //   audio  1.83 – 2.50  "choose your YourGPT project,"    → project picker
  //   audio  3.10 – 4.06  "and just ask."                   → input primes
  const PANEL_W = 360;
  const PAGE = 1.0;
  const iconHi    = clamp((t - 0.10) / 0.40, 0, 1) * (1 - clamp((t - 1.10) / 0.30, 0, 1));
  const iconPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 3.0);
  const panelE    = Easing.easeOutCubic(clamp((t - 0.85) / 0.85, 0, 1));   // during "Open the side panel"
  const headerE   = Easing.easeOutCubic(clamp((t - 1.50) / 0.45, 0, 1));
  const pickerE   = Easing.easeOutCubic(clamp((t - 2.30) / 0.55, 0, 1));   // during "choose your YourGPT project"
  const readyE    = Easing.easeOutCubic(clamp((t - 3.00) / 0.45, 0, 1));
  const inputE    = Easing.easeOutCubic(clamp((t - 3.40) / 0.50, 0, 1));   // during "and just ask"
  const caretBlink = Math.sin(t * 7) > 0 ? 1 : 0;
  return (
    <>
      {/* Page skeleton (visible behind/around the panel) */}
      <div style={{
        position: "absolute", top: ED_CHROME_H, left: 0, right: 0, bottom: 0,
        background: "#FFFFFF", padding: "44px 80px", opacity: PAGE,
        overflow: "hidden",
      }}>
        <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: ED.faint, marginBottom: 14 }}>
          yourgpt.ai · home
        </div>
        <div style={{ fontSize: 32, fontWeight: 800, color: ED.fg, letterSpacing: "-0.02em", marginBottom: 18, maxWidth: 700 }}>
          Your AI, inside every page you work on.
        </div>
        {[0.74, 0.62, 0.86, 0.48, 0.72].map((w, i) => (
          <div key={i} style={{ height: 9, borderRadius: 4, background: "#EEF0F4", width: `${w * 100}%`, marginBottom: 12, maxWidth: 700 }} />
        ))}
        {/* Extension-icon attention pulse — points to the toolbar icon */}
        {iconHi > 0 && (
          <div style={{
            position: "absolute", right: 22, top: -ED_CHROME_H + 12,
            width: 48, height: 48, borderRadius: 14,
            border: `2px solid rgba(124,58,237,${0.60 * iconHi})`,
            boxShadow: `0 0 0 ${4 + iconPulse * 5}px rgba(124,58,237,${0.15 * iconHi})`,
            opacity: iconHi,
            pointerEvents: "none",
          }} />
        )}
      </div>

      {/* Side panel sliding in from right */}
      <div style={{
        position: "absolute", top: ED_CHROME_H, right: 0, width: PANEL_W, bottom: 0,
        background: "#FFFFFF",
        borderLeft: "1px solid rgba(15,23,42,0.10)",
        boxShadow: "-14px 0 36px rgba(124,58,237,0.10)",
        transform: `translateX(${(1 - panelE) * PANEL_W}px)`,
        willChange: "transform",
        display: "flex", flexDirection: "column",
      }}>
        {/* Header */}
        <div style={{
          padding: "12px 14px",
          borderBottom: "1px solid rgba(15,23,42,0.06)",
          background: "#FFFFFF",
          display: "flex", alignItems: "center", gap: 9,
          opacity: headerE,
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: "linear-gradient(135deg, #8B5CF6 0%, #7C3AED 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 10px rgba(124,58,237,0.30)",
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#FFFFFF">
              <rect x="6" y="9" width="12" height="9" rx="2" />
              <circle cx="10" cy="13" r="1" fill="#7C3AED" />
              <circle cx="14" cy="13" r="1" fill="#7C3AED" />
              <path d="M12 5v4M10 5h4" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
            </svg>
          </div>
          <span style={{ flex: 1, fontSize: 11, color: "#64748B", letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 700 }}>AI Extension</span>
          <span style={{ color: "#94A3B8", fontSize: 14 }}>✕</span>
        </div>

        {/* Project picker */}
        <div style={{
          margin: "14px 12px 0", padding: "11px 12px",
          background: "#FFFFFF",
          border: `1px solid ${pickerE > 0.5 ? "rgba(124,58,237,0.45)" : "rgba(15,23,42,0.10)"}`,
          borderRadius: 12,
          boxShadow: pickerE > 0.5
            ? "0 0 0 4px rgba(124,58,237,0.10), 0 6px 16px rgba(15,23,42,0.05)"
            : "0 4px 12px rgba(15,23,42,0.04)",
          display: "flex", alignItems: "center", gap: 11,
          opacity: pickerE,
          transform: `translateY(${(1 - pickerE) * 8}px)`,
          transition: "border-color 220ms ease-out, box-shadow 220ms ease-out",
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: 8,
            background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#FFFFFF" aria-hidden="true">
              <path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2 2-6z" />
            </svg>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#94A3B8", letterSpacing: "0.06em", textTransform: "uppercase" }}>Project</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: ED.fg }}>Support Assistant</div>
          </div>
          <span style={{ color: "#94A3B8", fontSize: 13 }}>▾</span>
        </div>

        {/* Empty welcome state */}
        <div style={{ flex: 1, padding: "16px 14px", display: "flex", alignItems: "center", justifyContent: "center", opacity: readyE }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: ED.fg }}>Just ask.</div>
            <div style={{ fontSize: 11, color: ED.faint, marginTop: 4 }}>Reads, drafts, fills, fixes — anywhere.</div>
          </div>
        </div>

        {/* Input bar with blinking caret */}
        <div style={{
          padding: "10px 12px 14px",
          opacity: inputE,
          transform: `translateY(${(1 - inputE) * 6}px)`,
        }}>
          <div style={{
            display: "flex", alignItems: "center", gap: 8,
            background: "#FFFFFF",
            border: `1.5px solid ${inputE > 0.5 ? "rgba(124,58,237,0.55)" : "rgba(15,23,42,0.10)"}`,
            borderRadius: 14, padding: "9px 12px",
            boxShadow: inputE > 0.5 ? "0 0 0 3px rgba(124,58,237,0.10)" : "none",
            transition: "border-color 220ms ease-out, box-shadow 220ms ease-out",
          }}>
            <span style={{ flex: 1, fontSize: 12, color: "#9CA3AF", display: "inline-flex", alignItems: "center" }}>
              <span style={{
                display: "inline-block", width: 1.5, height: 14,
                background: "#7C3AED",
                marginRight: 4,
                opacity: caretBlink,
              }} />
              Ask anything…
            </span>
            <div style={{
              width: 24, height: 24, borderRadius: 7,
              background: "#7C3AED", color: "#FFFFFF",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 4px 10px rgba(124,58,237,0.35)",
            }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Finale scene (9.0–17.0s) ───────────────────────────────────────────────
const ED_CAPS = [
  { num: "01", title: "Reads the page",           desc: "Full content, no copy-paste.",         color: "#F59E0B", at: 0.20 },
  { num: "02", title: "Understands the context",  desc: "Article, email, form, error — knows.", color: "#3B82F6", at: 1.30 },
  { num: "03", title: "Searches your knowledgebase", desc: "Cites your docs, not Wikipedia.",   color: "#16A34A", at: 2.40 },
  { num: "04", title: "Takes action",             desc: "Drafts, fills, fixes — in the browser.", color: ED.primary, at: 3.50 },
];

function EDFinaleScene({ localT }) {
  const headE = Easing.easeOutQuart(clamp((localT - 0.05) / 0.40, 0, 1));
  const closeE = Easing.easeOutQuart(clamp((localT - 5.20) / 0.50, 0, 1));
  return (
    <div style={{
      position: "absolute", top: ED_CHROME_H, inset: 0,
      paddingTop: ED_CHROME_H + 24,
      background:
        "radial-gradient(80% 60% at 50% 40%, #FFFFFF 0%, #FBFAF7 55%, #F3F2EC 100%)",
      display: "flex", flexDirection: "column", alignItems: "center",
      overflow: "hidden",
    }}>
      <span style={{
        fontSize: 11, fontWeight: 800, letterSpacing: "0.22em",
        textTransform: "uppercase", color: ED.muted,
        opacity: headE, marginBottom: 14,
      }}>YourGPT</span>
      <div style={{
        fontSize: 48, fontWeight: 800, color: ED.fg,
        letterSpacing: "-0.035em", lineHeight: 1.05,
        textAlign: "center", maxWidth: 1040,
        opacity: headE, marginBottom: 36,
      }}>
        Reads. Understands. Searches.{" "}
        <span style={{ color: ED.primary }}>Acts.</span>
      </div>
      {/* Capability tiles */}
      <div style={{
        display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 18,
        maxWidth: 1200, width: "100%",
        padding: "0 60px",
      }}>
        {ED_CAPS.map((c, i) => {
          const e = Easing.easeOutQuart(clamp((localT - c.at) / 0.55, 0, 1));
          return (
            <div key={i} style={{
              padding: "22px 22px 20px",
              background: ED.cardBg,
              border: `1px solid ${ED.border}`,
              borderRadius: 18,
              boxShadow: "0 22px 48px rgba(15,23,42,0.06), 0 1px 0 rgba(255,255,255,0.7) inset",
              opacity: e,
              transform: `translateY(${(1 - e) * 16}px)`,
            }}>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                marginBottom: 16,
              }}>
                <div style={{
                  width: 38, height: 38, borderRadius: 11,
                  background: `linear-gradient(135deg, ${c.color} 0%, ${c.color}CC 100%)`,
                  boxShadow: `0 6px 14px ${c.color}55, 0 0 0 1px ${c.color}40 inset`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>
                  <div style={{ width: 14, height: 14, borderRadius: 4, background: "rgba(255,255,255,0.85)" }} />
                </div>
                <span style={{
                  fontSize: 10, fontWeight: 800,
                  fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                  color: ED.faint, letterSpacing: "0.06em",
                }}>{c.num}</span>
              </div>
              <div style={{
                fontSize: 17, fontWeight: 800, color: ED.fg,
                letterSpacing: "-0.012em", lineHeight: 1.2, marginBottom: 6,
              }}>{c.title}</div>
              <div style={{
                fontSize: 12, color: ED.muted, lineHeight: 1.5,
              }}>{c.desc}</div>
            </div>
          );
        })}
      </div>
      {/* Closing line */}
      <div style={{
        marginTop: 44, fontSize: 16, color: ED.muted, fontWeight: 600,
        letterSpacing: "-0.005em", textAlign: "center",
        opacity: closeE,
        transform: `translateY(${(1 - closeE) * 8}px)`,
      }}>
        — right inside the browser.
      </div>
    </div>
  );
}

// ─── Scene definitions + Shot ────────────────────────────────────────────────
// Audio-aligned timings (this scene starts at global 28s).
// Voice events (in scene-local seconds, derived from silence detection):
//   0.67 – 4.06   "Open the side panel, choose your YourGPT project,
//                  and just ask."          → SETUP
//   4.77 – 7.98   Prompts 1–4 (clustered, with a beat between them)
//   7.98 – 9.07   short silence
//   9.07 – 10.91  Prompt 5 "Why is this page showing an error?"
//   11.70+        "YourGPT reads the page, understands the context …" → FINALE
const ED_SCENES = [
  { start: 0.00, end: 4.60, kind: "setup" },
  { start: 4.60, end: 5.55, kind: "context", prompt: "Summarize this page.",                url: "tech.example/articles/ai-browsers-2026", fav: "#F59E0B", Page: EDArticlePage },
  { start: 5.55, end: 6.50, kind: "context", prompt: "Draft a reply to this email.",        url: "mail.google.com/inbox/MikeTorres",        fav: "#EA4335", Page: EDEmailPage   },
  { start: 6.50, end: 7.40, kind: "context", prompt: "Find the right product details.",     url: "shop.example.com/plans",                  fav: "#16A34A", Page: EDProductsPage },
  { start: 7.40, end: 8.30, kind: "context", prompt: "Fill this form for me.",              url: "example.com/onboard/account",             fav: "#7C3AED", Page: EDFormPage    },
  { start: 8.30, end: 11.10, kind: "context", prompt: "Why is this page showing an error?", url: "app.acme.com/dashboard?err=403",          fav: "#DC2626", Page: EDErrorPage   },
  { start: 11.10, end: 17.85, kind: "finale" },
];

function activeEDScene(t) {
  for (let i = 0; i < ED_SCENES.length; i++) {
    if (t >= ED_SCENES[i].start && t < ED_SCENES[i].end) return ED_SCENES[i];
  }
  return ED_SCENES[ED_SCENES.length - 1];
}

export function Shot_ExtensionDemo() {
  const { localTime: t } = useSprite();
  const scene = activeEDScene(t);
  const localT = t - scene.start;
  const enterE = Easing.easeOutCubic(clamp(t / 0.35, 0, 1));

  return (
    <div className="theme" data-theme="light" style={{
      position: "absolute", inset: 0,
      background: ED.bg,
      fontFamily: FONT,
      padding: "30px 40px",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {/* Browser shell */}
      <div style={{
        position: "relative", width: "100%", height: "100%",
        background: "#FFFFFF",
        borderRadius: 16,
        border: `1px solid ${ED.border}`,
        boxShadow: "0 40px 100px rgba(15,23,42,0.14), 0 4px 20px rgba(15,23,42,0.06)",
        overflow: "hidden",
        opacity: enterE,
        willChange: "opacity",
      }}>
        {scene.kind === "finale" ? (
          <EDFinaleScene localT={localT} />
        ) : (
          <>
            <EDChrome url={scene.url || "yourgpt.ai"} faviconColor={scene.fav} />
            {scene.kind === "setup" && <EDSetupScene t={localT} />}
            {scene.kind === "context" && (
              <>
                <scene.Page localT={localT} />
                <EDPromptChip text={scene.prompt} localT={localT} />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_ValueProp — 45 → 51.85 s  (local 0 → 6.85)
// canvas-atmosphere. Badge → H2 → 3 feature cards with icon pulse.
// ═════════════════════════════════════════════════════════════════════════════
const FEAT_ITEMS = [
  { icon: "📄", label: "Reads the page", sub: "Full context from whatever you're viewing — no copy-paste required." },
  { icon: "🔍", label: "Searches your knowledgebase", sub: "Pulls from your docs, policies, and product info instantly." },
  { icon: "⚡", label: "Takes action in-browser", sub: "Drafts replies, fills forms, and answers questions right here." },
];

export function Shot_ValueProp() {
  const { localTime: t } = useSprite();
  const badgeE = Easing.easeOutCubic(clamp(t / 0.3, 0, 1));
  const headE = Easing.easeOutQuart(clamp((t - 0.22) / 0.42, 0, 1));

  return (
    <div className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center" style={{ padding: "60px 120px", fontFamily: FONT }}>
      <span style={{ display: "block", fontSize: 13, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 22, opacity: badgeE }}>How It Works</span>
      <h2
        style={{
          fontSize: 64,
          fontWeight: 800,
          letterSpacing: "-0.03em",
          lineHeight: 1.08,
          color: "hsl(var(--foreground))",
          maxWidth: 1300,
          marginBottom: 60,
          textAlign: "center",
          opacity: headE,
          transform: `translateY(${(1 - headE) * 14}px)`,
          willChange: "transform, opacity",
        }}
      >
        Read. Search. Act. <span style={{ color: "hsl(var(--primary))" }}>Right inside the browser.</span>
      </h2>
      <div style={{ display: "flex", gap: 32, width: "100%" }}>
        {FEAT_ITEMS.map((feat, i) => {
          const wt = clamp((t - 0.58 - i * 0.24) / 0.46, 0, 1);
          const e = Easing.easeOutCubic(wt);
          const pulse = 0.5 + 0.5 * Math.sin((t - i * 0.4) * Math.PI * 1.8);
          return (
            <div
              key={i}
              style={{
                flex: 1,
                background: "hsl(var(--background))",
                borderRadius: 22,
                padding: "32px 36px",
                boxShadow: "0 20px 60px rgba(41,82,255,0.12), 0 4px 14px rgba(0,0,0,0.05)",
                opacity: e,
                transform: `translateY(${(1 - e) * 34}px)`,
                willChange: "transform, opacity",
              }}
            >
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: "hsl(219 98% 96%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 26,
                  marginBottom: 22,
                  boxShadow: `0 0 ${4 + pulse * 12}px rgba(41,82,255,0.18)`,
                  transform: `scale(${1 + pulse * 0.04})`,
                  willChange: "transform",
                }}
              >
                {feat.icon}
              </div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "hsl(var(--foreground))", letterSpacing: "-0.01em", marginBottom: 10 }}>{feat.label}</div>
              <p style={{ fontSize: 17, fontWeight: 400, color: "hsl(var(--muted-foreground))", lineHeight: 1.55, margin: 0 }}>{feat.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_NoMore — 51 → 56.85 s  (local 0 → 5.85)
// "No extra tabs. No copy-paste. No generic answers." — lines appear then
// a strikethrough sweeps across each one. Positive outro fades in last.
// ═════════════════════════════════════════════════════════════════════════════
const NOMORE_LINES = [
  { text: "No extra tabs.", showAt: 0.18, strikeAt: 1.1, weight: 300 },
  { text: "No copy-paste.", showAt: 0.88, strikeAt: 1.8, weight: 300 },
  { text: "No generic answers.", showAt: 1.58, strikeAt: 2.5, weight: 600 },
];

export function Shot_NoMore() {
  const { localTime: t } = useSprite();
  const badgeE = Easing.easeOutCubic(clamp(t / 0.3, 0, 1));
  const positiveE = Easing.easeOutCubic(clamp((t - 3.3) / 0.48, 0, 1));

  return (
    <div className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center" style={{ fontFamily: FONT, gap: 8, padding: "60px 80px" }}>
      <span style={{ display: "block", fontSize: 13, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 32, opacity: badgeE }}>The Result</span>

      {NOMORE_LINES.map((line, i) => {
        const wt = clamp((t - line.showAt) / 0.38, 0, 1);
        const showE = Easing.easeOutBack(wt);
        const strikeP = clamp((t - line.strikeAt) / 0.42, 0, 1);
        const strikeE = Easing.easeInOutCubic(strikeP);
        return (
          <div
            key={i}
            style={{
              position: "relative",
              display: "inline-block",
              textAlign: "center",
              opacity: clamp(wt * 2.5, 0, 1),
              transform: `scale(${0.72 + 0.28 * showE})`,
              willChange: "transform, opacity",
              lineHeight: 1.12,
            }}
          >
            <span
              style={{
                fontSize: 94,
                fontWeight: line.weight,
                letterSpacing: "-0.04em",
                color: strikeP > 0 ? "hsl(var(--muted-foreground))" : "hsl(var(--foreground))",
                transition: "color 0.3s",
              }}
            >
              {line.text}
            </span>
            {/* Strikethrough bar */}
            <div
              style={{
                position: "absolute",
                left: 0,
                top: "54%",
                height: 7,
                borderRadius: 4,
                width: `${strikeE * 100}%`,
                background: "hsl(0 72% 55%)",
                willChange: "width",
              }}
            />
          </div>
        );
      })}

      {/* Positive line */}
      <div
        style={{
          marginTop: 32,
          textAlign: "center",
          fontSize: 36,
          fontWeight: 500,
          letterSpacing: "-0.02em",
          color: "hsl(var(--foreground))",
          opacity: positiveE,
          transform: `translateY(${(1 - positiveE) * 16}px)`,
          willChange: "transform, opacity",
        }}
      >
        Just your business knowledge, <span style={{ color: "hsl(var(--primary))", fontWeight: 700 }}>available wherever your team works.</span>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Shot_Audiences — 56 → 62.85 s  (local 0 → 6.85)
// canvas-atmosphere. Badge → 4 team lines with icons stagger up.
// ═════════════════════════════════════════════════════════════════════════════
const AUDIENCE_TEAMS = [
  { label: "For support.", icon: "🎧" },
  { label: "For sales.", icon: "📊" },
  { label: "For operations.", icon: "⚙️" },
  { label: "For developers.", icon: "💻" },
];

export function Shot_Audiences() {
  const { localTime: t } = useSprite();
  const badgeE = Easing.easeOutCubic(clamp(t / 0.3, 0, 1));

  return (
    <div className="canvas-atmosphere absolute inset-0 flex flex-col items-center justify-center" style={{ fontFamily: FONT, gap: 6 }}>
      <span style={{ display: "block", fontSize: 13, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "hsl(var(--muted-foreground))", marginBottom: 32, opacity: badgeE }}>Built for Every Team</span>
      {AUDIENCE_TEAMS.map((team, i) => {
        const wt = clamp((t - 0.18 - i * 0.6) / 0.36, 0, 1);
        const e = Easing.easeOutQuart(wt);
        const isLast = i === AUDIENCE_TEAMS.length - 1;
        return (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 24,
              opacity: e,
              transform: `translateY(${(1 - e) * 24}px)`,
              willChange: "transform, opacity",
            }}
          >
            <span style={{ fontSize: 52, lineHeight: 1 }}>{team.icon}</span>
            <span style={{ fontSize: 80, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1.18, color: isLast ? "hsl(var(--primary))" : "hsl(var(--foreground))" }}>{team.label}</span>
          </div>
        );
      })}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// Scene_Outro — 62 → 68 s
// IntroOutro outro-3: smash-impact logo + URL.
// ═════════════════════════════════════════════════════════════════════════════
export function Scene_Outro() {
  return (
    <div className="theme" style={{ position: "absolute", inset: 0 }}>
      <IntroOutro variant="outro3" theme="light" align="center" title="YourGPT" url="yourgpt.ai" />
    </div>
  );
}
