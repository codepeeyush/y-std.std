// VaylensIntro — frame-by-frame remake of the Vaylens / Buff Motion brand
// reel opening (https://youtu.be/Hbj6WMhVByQ — first 10 s).
//
// Three hard-cut shots, total runtime 10 s @ 24 fps. Cut points were
// pulled from ffmpeg scene detection on the source clip:
//   2.60 s  →  cut 1  (blue typewriter → black photo grid)
//   9.03 s  →  cut 2  (photo grid → smash transition)
//   9.50 s  →  cut 3  (transition resolves to final wordmark)
//
// Each shot lives in its own component so the timeline reads end-to-end.
// Default copy mirrors the source ("Managing electric car charging
// stations" → "shouldn't be rocket science." → "complicated" →
// "intimidating") so the motion can be A/B'd against the reference.
// All copy is prop-driven so we can swap to email-themed text later.
//
// Default-export wires straight into a <Sprite> — the parent owns timing.
import React from 'react';
import { useSprite, Easing, clamp } from '@lib/stage';
import { LocalAvatar } from '@shared/components/avatars/LocalAvatar';

const BLUE = '#3742F0';        // sampled royal blue from Vaylens shot 1
const NEAR_BLACK = '#181818';  // sampled background from shot 2/3

// ── Support-email variations ─────────────────────────────────────────────
// Three real-feeling customer support emails. The grid rotates through
// these (with minor "Re:" / timestamp variation) so the wall reads as a
// flooded inbox without 20 unique copy snippets.
const EMAIL_VARIANTS = [
  {
    avatar: 'emma',
    name: 'Emma Wilson',
    email: 'emma.singh@gmail.com',
    subject: 'Where is my order #34829?',
    snippet:
      'Hi team, my package was supposed to arrive yesterday but tracking hasn’t updated in 3 days. Can someone check what’s going on?',
    accent: 'urgent',
  },
  {
    avatar: 'james',
    name: 'James Carter',
    email: 'james.shah@outlook.com',
    subject: 'Refund request — wrong item delivered',
    snippet:
      'I received the wrong size and need a refund processed before Friday. I’ve attached photos of what arrived vs. what I ordered.',
    accent: 'normal',
  },
  {
    avatar: 'sophia',
    name: 'Sophia Brown',
    email: 'sophia.iyer@hey.com',
    subject: 'Can’t log into my account',
    snippet:
      'I’ve tried resetting my password three times but the email never arrives. I checked spam too. Account email is the same as this one.',
    accent: 'normal',
  },
];

// Subtle timestamps so each card reads as a distinct email even when the
// copy repeats. Cycled deterministically by index.
const TIMESTAMPS = ['2:34 PM', '11:08 AM', 'Yesterday', '9:42 AM', 'Tue', '4:17 PM', 'Mon', '8:55 AM'];

// ════════════════════════════════════════════════════════════════════════════
// Shot 1 — Blue field + per-word typewriter sentence (0.00–2.60 s).
//
// Beat sheet (sprite-local time):
//   0.00 → 0.40   Hold blue field, no text (pre-roll)
//   0.40 → 0.55   Word 1 "Managing"  fades + rises (3-frame envelope ≈ 125 ms)
//   0.65 → 0.80   Word 2 "electric"
//   1.00 → 1.15   Word 3 "car"
//   1.30 → 1.45   Word 4 "charging"
//   1.65 → 1.80   Word 5 "stations"
//   1.80 → 2.20   Hold full sentence centered
//   2.20 → 2.60   Exit — sentence translates left while a wipe consumes it
// ════════════════════════════════════════════════════════════════════════════
function Shot1_Typewriter({ t, sentence = 'Replying to support emails all day' }) {
  const words = sentence.split(' ');
  // Snappy per-word reveal — tight step (~0.13s) + short envelope so the
  // sentence reads as a fast cadence, not a slow build-up. 6 words land
  // in ~0.85s instead of ~1.5s.
  const FIRST_WORD_AT = 0.30;
  const WORD_STEP = 0.13;
  const wordStarts = words.map((_, i) => FIRST_WORD_AT + i * WORD_STEP);
  const WORD_DUR = 0.10; // entry envelope per word

  // Exit: 2.20 → 2.60 s. The whole sentence translates left while the
  // last word lags slightly (Vaylens has "stations" trailing right).
  const exitT = clamp((t - 2.20) / 0.40, 0, 1);
  const exitEased = Easing.easeInCubic(exitT);
  const groupTx = -exitEased * 1400;          // sentence flies off left
  const tailDrift = exitEased * 220;           // last word drifts right
  const groupOpacity = 1 - Easing.easeInCubic(clamp((t - 2.40) / 0.20, 0, 1));

  return (
    <div
      style={{
        position: 'absolute',
        // Overshoot by 1px on each side so the gradient covers subpixel
        // rendering gaps at the right/bottom edges of the canvas. The
        // outer canvas has overflow:hidden so the overshoot is clipped.
        top: -1, left: -1, right: -1, bottom: -1,
        background: 'var(--gradient-primary)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',                       /* 9:16: text wraps to multiline */
          justifyContent: 'center',
          alignContent: 'center',
          gap: '0.18em 0.30em',                   /* row gap (line-height) × inline gap */
          maxWidth: 880,                          /* forces wrap inside 1080-wide canvas */
          padding: '0 60px',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 116,                          /* 9:16: bumped 64 → 116 so the line owns the screen */
          fontWeight: 400,                        /* matches TypewriterHeadline weight in scene headings */
          letterSpacing: '-0.025em',
          lineHeight: 1.05,
          color: '#ffffff',
          textAlign: 'center',
          transform: `translateX(${groupTx}px)`,
          opacity: groupOpacity,
          willChange: 'transform, opacity',
        }}
      >
        {words.map((word, i) => {
          const start = wordStarts[i];
          const wt = clamp((t - start) / WORD_DUR, 0, 1);
          const eased = Easing.easeOutCubic(wt);
          const isLast = i === words.length - 1;
          const lagX = isLast ? tailDrift : 0;
          // Snappier ease-out: quart instead of cubic — sharp arrival.
          const snap = Easing.easeOutQuart(wt);
          return (
            <span
              key={i}
              style={{
                opacity: snap,
                transform: `translate(${lagX}px, ${(1 - snap) * 16}px)`,
                display: 'inline-block',
                willChange: 'transform, opacity',
              }}
            >
              {word}
            </span>
          );
        })}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 2 — Black field, photo-card grid + caption (sprite 2.60 → 4.80, 2.20 s).
//
// Compressed pacing: original Vaylens reel ran this shot for 6.4 s. Ours used
// to crunch into 1.8 s and the card-exit felt rushed — extended by 0.4 s and
// slowed the per-card stagger so the cards drift out gracefully instead of
// snapping away mid-glance.
//
// Sub-beats (shot-local time, 0..2.20 s):
//   0.00 → 0.65   Inner cards slide in (per-row belt)
//   0.10 → 0.65   Beat 1 reveals word-by-word: "shouldn't be your full-time job,"
//   0.65 → 0.85   Beat 1 holds at full opacity
//   0.65 → 1.30   Grid zooms out 1.0 → 0.70 (subtle pull)
//   0.85 → 1.15   Beat 1 fades out
//   1.10 → 2.09   Cards exit one-by-one in reading order (0.035 s stagger,
//                 0.32 s fade — calmer than the previous 0.022 / 0.20 pace)
//   2.09 → 2.20   Clean black before cut to shot 3
// ════════════════════════════════════════════════════════════════════════════
function Shot2_GridAndScatter({
  t,
  beat1 = 'shouldn’t be your full-time job,',
  beat2 = 'it should be your AI Agent’s job.',
}) {
  // ── Email card grid ─────────────────────────────────────────────────
  // 9:16 vertical layout. Grid is narrower (2 cols × 4 rows) so that the
  // closeup (scale 1.0) frames cols 0..1 × rows 0..1 — two email cards
  // filling canvas width, two rows with the caption sitting in the gutter.
  // Pullback (scale 0.70) reveals rows -1 and 2 plus a partial col -1
  // and 2 — same "flooded inbox" read, just stacked vertically instead
  // of fanning horizontally.
  const ROWS = [-2, -1, 0, 1, 2, 3];
  const COLS = [0, 1];
  const CARDS = [];
  let cardIdx = 0;
  for (let ri = 0; ri < ROWS.length; ri++) {
    for (let ci = 0; ci < COLS.length; ci++) {
      const row = ROWS[ri];
      const col = COLS[ci];
      const inner = (row === 0 || row === 1) && (col === 0 || col === 1);
      // Cards are NOT on-screen at the cut — they slide in from off-frame
      // right after the cut. Inner cards start sliding immediately;
      // outer cards arrive later as the camera pulls back.
      const enterAt = inner
        ? 0.00
        : 0.40 + ((ri + ci) % 4) * 0.04;
      // Cycle the 3 variants — shift by row so adjacent cards differ.
      const variant = EMAIL_VARIANTS[(cardIdx + ri * 2) % EMAIL_VARIANTS.length];
      const ts = TIMESTAMPS[cardIdx % TIMESTAMPS.length];
      // Mark a few as "Re:" replies and some as unread for variety.
      const isReply = (cardIdx % 4) === 1;
      const unread = (cardIdx % 3) !== 0;
      CARDS.push({ row, col, enterAt, variant, ts, isReply, unread });
      cardIdx++;
    }
  }

  const CARD_W = 480;            // 9:16 — narrower than 16:9 (640) so 2 cards fit canvas
  const CARD_H = 240;            // tighter so 4 rows + caption gutter fit at scale 0.70
  const GAP_X = 20;
  // Asymmetric vertical gaps: BIG gap between rows 0 and 1 (caption sits
  // there), TIGHT gap between adjacent non-caption rows (-1↔0 and 1↔2)
  // so the zoomed-out grid reads as a dense inbox without huge empty bands.
  // GAP_Y_TIGHT is sized so rows -1 and 2 sit just off-canvas at scale 1.0
  // (no peek during the closeup) but converge into the frame at scale 0.5.
  // 9:16 — caption gutter is now LARGE so the bigger 88px caption (2-line
  // wrap, ~200px tall) has clear breathing room above and below. Tight
  // gap between adjacent body rows keeps the "flooded inbox" density.
  const GAP_Y_CAPTION = 420;     // big — caption gutter (rows 0↔1)
  const GAP_Y_TIGHT = 60;        // small — between body rows
  // 2-col grid centred on canvas — c=0 → -CARD/2-GAP/2, c=1 → +CARD/2+GAP/2
  const colX = (c) => (c - 0.5) * (CARD_W + GAP_X);
  const rowY = (r) => {
    if (r === 0)  return -(CARD_H + GAP_Y_CAPTION) / 2;
    if (r === 1)  return  (CARD_H + GAP_Y_CAPTION) / 2;
    const tightStep = CARD_H + GAP_Y_TIGHT;
    if (r === -1) return -(CARD_H + GAP_Y_CAPTION) / 2 - tightStep;
    if (r === -2) return -(CARD_H + GAP_Y_CAPTION) / 2 - tightStep * 2;
    if (r === 2)  return  (CARD_H + GAP_Y_CAPTION) / 2 + tightStep;
    if (r === 3)  return  (CARD_H + GAP_Y_CAPTION) / 2 + tightStep * 2;
    return 0;
  };

  // Grid scale: 1.0 at start, gentle pull-back to 0.70 between 0.65 → 1.30 s.
  // Compressed for the 1.8 s window — same 0.30 scale delta, just a faster
  // pull. Less reveal of outer rows/cols (which never quite enter frame in
  // this short window) but enough motion to feel alive.
  const zoomT = Easing.easeInOutCubic(clamp((t - 0.65) / 0.65, 0, 1));
  const gridScale = 1.0 - 0.30 * zoomT;
  const gridTy = -zoomT * 30;

  // Per-card exit is now staggered (tick-by-tick), so no wrapper-level
  // fade. See the CARDS.map for the per-card exitAt schedule.

  // ── Beat 1 caption opacity ──────────────────────────────────────────
  // Reveals 0.10 → 0.65 (handled per-word inside <CleanCaption/>),
  // holds 0.65 → 0.85, fades out 0.85 → 1.15.
  const beat1Opacity = 1 - Easing.easeInCubic(clamp((t - 0.85) / 0.30, 0, 1));

  // ── Beat 2 caption ──────────────────────────────────────────────────
  // Appears once the cards are gone. Stays held until shot 3 cuts in.
  const beat2Visible = t >= 4.40;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: NEAR_BLACK,
        overflow: 'hidden',
      }}
    >
      {/* ── Photo grid (centered, scales down) ─────────────────────── */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          transform: `translate(-50%, calc(-50% + ${gridTy}px)) scale(${gridScale})`,
          transformOrigin: 'center',
          willChange: 'transform',
        }}
      >
        {CARDS.map((c, i) => {
          const inner = (c.row === 0 || c.row === 1) && (c.col >= 0 && c.col <= 2);
          let dx, opacity, scaleK;
          if (inner) {
            // Inner cards: row-as-belt slide-in. The whole row pans from
            // off-canvas right to its final position, with the column
            // pitch interpolating from WIDE (1000) to FINAL (660) so
            // cards never overlap mid-transit. Per-row delay creates
            // parallax: top row arrives first, bottom trails.
            const COL_PITCH_INITIAL = 1000;          // wider than final 660
            const COL_PITCH_FINAL = CARD_W + GAP_X;  // 660
            const BELT_INITIAL_X = 2400;              // belt offset at slide start
            const rowDelay = c.row * 0.05;            // row 0:0, row 1:0.05
            const dt = clamp((t - rowDelay) / 0.55, 0, 1);
            const eased = Easing.easeOutQuart(dt);

            const pitch = COL_PITCH_INITIAL * (1 - eased) + COL_PITCH_FINAL * eased;
            const beltX = BELT_INITIAL_X * (1 - eased);
            const initialColX = (c.col - 1) * pitch + beltX;
            const finalColX = colX(c.col);
            dx = initialColX - finalColX;
            opacity = eased;
            scaleK = eased;
          } else {
            // Outer cards (rows -1, 2 and cols -1, 3): no slide. They
            // sit at final positions and just fade in as the camera
            // pulls back during the zoom-out (0.65 → 1.10 s). In the
            // compressed 1.8 s window the zoom never pulls back far
            // enough for these to fully enter frame, so they read more
            // as soft peripheral edges than full reveals.
            const dt = clamp((t - 0.65) / 0.45, 0, 1);
            const eased = Easing.easeOutCubic(dt);
            dx = 0;
            opacity = eased;
            scaleK = eased;
          }

          // Per-card exit — cards disappear one by one in reading order
          // (top-left → bottom-right) starting at 1.10 s with a 0.035 s
          // stagger and 0.32 s fade. Slower than the previous 0.022 / 0.20
          // pace so the cards drift out gracefully. Last card gone by
          // ~2.09 s, giving ~0.11 s of clean black before the cut at 2.20.
          const cardOrder = (c.row + 1) * COLS.length + (c.col + 1);  // 0..19
          const exitAt = 1.10 + cardOrder * 0.035;
          const exitDt = clamp((t - exitAt) / 0.32, 0, 1);
          const exitEased = Easing.easeInCubic(exitDt);
          const exitOpacity = 1 - exitEased;
          const exitLiftY = exitEased * -24;
          const exitScale = 1 - exitEased * 0.12;

          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: colX(c.col),
                top: rowY(c.row),
                width: CARD_W,
                height: CARD_H,
                opacity: opacity * exitOpacity,
                transform: `translate(-50%, -50%) translate(${dx}px, ${exitLiftY}px) scale(${(0.96 + 0.04 * scaleK) * exitScale})`,
                transformOrigin: 'center',
                willChange: 'transform, opacity',
              }}
            >
              <EmailCard
                variant={c.variant}
                ts={c.ts}
                isReply={c.isReply}
                unread={c.unread}
              />
            </div>
          );
        })}
      </div>

      {/* ── Beat 1 caption (over closeup grid) ─────────────────────── */}
      <div
        style={{
          position: 'absolute',
          left: 0, right: 0,
          top: '50%',
          transform: 'translateY(-50%)',
          textAlign: 'center',
          fontFamily: 'Inter, system-ui, sans-serif',
          fontSize: 88,                          /* 9:16: bumped 56 → 88 so it owns the gutter */
          fontWeight: 500,
          letterSpacing: '-0.02em',
          lineHeight: 1.08,
          color: '#ffffff',
          padding: '0 60px',
          opacity: beat1Opacity,
        }}
      >
        <CleanCaption t={t} caption={beat1} startAt={0.10} step={0.10} dur={0.14} />
      </div>

      {/* ── Beat 2 caption — DISABLED per request (no longer rendered).
          Shot 3 now cuts in directly after the grid clears.
      {beat2Visible && (
        <div
          style={{
            position: 'absolute',
            left: 0, right: 0,
            top: '50%',
            transform: 'translateY(-50%)',
            textAlign: 'center',
            fontFamily: 'Inter, system-ui, sans-serif',
            fontSize: 80,
            fontWeight: 400,
            letterSpacing: '-0.02em',
            color: '#ffffff',
            padding: '0 80px',
          }}
        >
          <CleanCaption t={t} caption={beat2} startAt={4.40} step={0.12} dur={0.16} />
        </div>
      )}
      */}
    </div>
  );
}

// ── EmailCard ──────────────────────────────────────────────────────────
// Minimal card that reads as an inbox row pulled forward: avatar +
// sender meta + subject + 2-line snippet. Sized to fill the 640×380
// grid slot with comfy padding. White card on dark bg = high contrast,
// reads as "email" instantly.
function EmailCard({ variant, ts, isReply, unread }) {
  const subject = isReply ? `Re: ${variant.subject}` : variant.subject;
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: '#ffffff',
        borderRadius: 16,
        boxShadow: '0 18px 48px rgba(0,0,0,0.55)',
        padding: '28px 32px',
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#111827',
        overflow: 'hidden',
      }}
    >
      {/* Header row: avatar + sender + timestamp */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <LocalAvatar name={variant.avatar} size={56} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 22, fontWeight: 600, letterSpacing: '-0.01em',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {variant.name}
          </div>
          <div style={{
            fontSize: 16, color: '#6b7280', marginTop: 2,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {variant.email}
          </div>
        </div>
        <div style={{ fontSize: 15, color: '#9ca3af', flexShrink: 0 }}>
          {ts}
        </div>
        {unread && (
          <span style={{
            width: 10, height: 10, borderRadius: '50%',
            background: BLUE, marginLeft: 8, flexShrink: 0,
          }} />
        )}
      </div>

      {/* Subject */}
      <div style={{
        fontSize: 26, fontWeight: 700, letterSpacing: '-0.015em',
        lineHeight: 1.2,
        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
      }}>
        {subject}
      </div>

      {/* Snippet — clamped to ~3 lines */}
      <div style={{
        fontSize: 17, color: '#4b5563', lineHeight: 1.5,
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {variant.snippet}
      </div>
    </div>
  );
}

// ── CleanCaption ───────────────────────────────────────────────────────
// Word-by-word fade-in reveal (no scramble, no per-character cipher). Each
// word lifts ~10 px while it fades up. `startAt` is the shot-local time
// of the first word, `step` is the gap between word starts, `dur` is the
// fade-up envelope per word.
function CleanCaption({ t, caption, startAt = 0, step = 0.10, dur = 0.14 }) {
  const tokens = caption.split(' ');
  return (
    // 9:16: wrap freely so multiline captions don't clip on the narrow canvas.
    <span style={{ display: 'inline', whiteSpace: 'normal' }}>
      {tokens.map((tok, i) => {
        const wt = clamp((t - (startAt + i * step)) / dur, 0, 1);
        // Snappy ease-out — sharp arrival, no slow tail-off.
        const eased = Easing.easeOutQuart(wt);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              marginRight: i < tokens.length - 1 ? '0.36em' : 0,
              opacity: eased,
              transform: `translateY(${(1 - eased) * 14}px)`,
              willChange: 'transform, opacity',
            }}
          >
            {tok}
          </span>
        );
      })}
    </span>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Shot 3 — Smash transition + final wordmark (9.00–10.00 s).
//
// Beat sheet (shot-local time, 0..1.00 s):
//   0.00 → 0.04   Outgoing word "complicated" lifts up ~80 px (smash setup)
//   0.04 → 0.50   Incoming word zooms in at 4.5× final size; blue band wipes
//                 from the top, hits ~50% of canvas mid-flash
//   0.50 → 0.67   Word scales DOWN rapidly to final readable size on black
//                 (blue band has already retreated by 0.50 s)
//   0.67 → 1.00   Final word held centered
// ════════════════════════════════════════════════════════════════════════════
function Shot3_Flash({
  t,
  text = 'YourGPT for Email Support.',
}) {
  // ── Wipe-reveal phase (0.00 → 0.85) ───────────────────────────────
  // Top-to-bottom soft-edge wipe with vertical motion blur — modeled
  // on the Replit app-grid → next-scene transition wipe. The reveal
  // uses easeInOutCubic (slow start, fast middle, slow end). A
  // vertical Gaussian blur is applied to the brand text while it is
  // in motion; blur amplitude follows a sin curve that mirrors the
  // easeInOutCubic velocity profile (~0 at start, peaks mid-wipe, ~0
  // at end) so the wordmark feels smashed in with motion blur and
  // lands crisply.
  const WIPE_DUR = 0.85;
  const wipeT = Easing.easeInOutCubic(clamp(t / WIPE_DUR, 0, 1));

  // Soft mask gradient with a wider soft band (18 % of text height)
  // so the wipe edge reads as a blurred band rather than a hard line.
  // Sweeps from above the text (all transparent → hidden) to below
  // the text (all black → fully visible) as wipeT goes 0→1.
  const SOFT = 18;
  const edgeStart = wipeT * (100 + SOFT) - SOFT;
  const edgeEnd = edgeStart + SOFT;
  const maskGradient = `linear-gradient(to bottom, black ${edgeStart}%, transparent ${edgeEnd}%)`;

  // Vertical motion blur — peaks mid-wipe, ~0 at start/end. stdDeviation
  // is in user-space px (primitiveUnits default = userSpaceOnUse).
  const motionVel = Math.sin(wipeT * Math.PI);
  const vBlur = motionVel * 14;

  // ── Hold phase (0.85 → end) ────────────────────────────────────────
  // Wordmark sits dead-center, crisp, while the audience reads it.

  // Shared brand typography — light weight (matches Shot 1 typewriter).
  // 9:16: wraps to multiline so "YourGPT for Email Support." doesn't get
  // clipped on a 1080-wide canvas (was nowrap, fontSize 110 gave ~1170
  // px wide line — overflowed both edges).
  const BRAND_TYPO = {
    fontFamily: 'Inter, system-ui, sans-serif',
    fontSize: 110,
    fontWeight: 400,
    letterSpacing: '-0.02em',
    lineHeight: 1.05,
    color: '#ffffff',
    whiteSpace: 'normal',
    textAlign: 'center',
    maxWidth: 880,
    padding: '0 60px',
  };

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: NEAR_BLACK,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, system-ui, sans-serif',
        color: '#ffffff',
      }}
    >
      {/* Vertical motion-blur SVG filter. Applied to the brand text
          via filter: url(#shot3-vblur) while the wipe is in motion. */}
      <svg
        style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }}
        aria-hidden
      >
        <defs>
          <filter id="shot3-vblur" x="-50%" y="-100%" width="200%" height="300%">
            <feGaussianBlur stdDeviation={`0 ${vBlur.toFixed(2)}`} />
          </filter>
        </defs>
      </svg>

      {/* Brand wordmark — soft top-to-bottom wipe reveal with vertical
          motion blur on the moving edge. */}
      <div
        style={{
          ...BRAND_TYPO,
          position: 'absolute',
          WebkitMaskImage: maskGradient,
          maskImage: maskGradient,
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
          filter: vBlur > 0.1 ? 'url(#shot3-vblur)' : 'none',
          willChange: 'mask-image, filter',
        }}
      >
        {text}
      </div>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════════════
// Default export — VaylensIntro composes the three shots on a single
// timeline. Caller wraps in <Sprite start={0} end={10}>.
//
// Each shot only renders during its own window so we can keep the work
// per-frame cheap; the hard cuts in the source are exact transitions
// between mounted/unmounted shots.
// ════════════════════════════════════════════════════════════════════════════
export default function VaylensIntro({
  shot1Sentence,
  shot2Beat1,
  shot2Beat2,
  shot3Text,
}) {
  const { localTime: t } = useSprite();

  return (
    <>
      {t < 2.60 && <Shot1_Typewriter t={t} sentence={shot1Sentence} />}
      {t >= 2.60 && t < 4.80 && (
        <Shot2_GridAndScatter
          t={t - 2.60}
          beat1={shot2Beat1}
          beat2={shot2Beat2}
        />
      )}
      {t >= 4.80 && (
        <Shot3_Flash
          t={t - 4.80}
          text={shot3Text}
        />
      )}
    </>
  );
}
