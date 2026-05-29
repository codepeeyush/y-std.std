---
name: clean-keynote-video
description: Create clean Apple-keynote / OpenAI GPT-5.5-style product videos — huge warm-black sans-serif titles on warm-white, voice-synced typewriter reveals with self-recentering glide, hard cuts, subtle breath drift on held stills, one cinematic push-in per piece, and a ceremonial brand end card. Use when the piece needs to feel "spoken" and editorially restrained — no bounce, no flourishes, discipline as the statement.
user-invocable: true
---

Create a clean keynote-register product video — the OpenAI GPT-5.5 / Apple-keynote visual language. Huge warm-black sans-serif headlines on warm-white, voice-synced character and word reveals, diegetic product captures, and ceremonial pacing. The aesthetic is **discipline as statement** — what it refuses to do is as important as what it does.

This skill derives from forensic frame-by-frame analysis of a 60fps OpenAI-style product demo. Every easing curve, stagger value, and hold duration below is a measurement, not a guess.

---

## The One-Sentence Summary

> Apple-keynote text discipline (massive sans on warm-white, voice-synced per-character reveal with self-recentering glide) combined with Stripe-style diegetic product capture (cinematic slow-pushes on real app UI, hard cuts, zero flourishes) finishing with a ceremonial brand unfold — executed at 60fps so the "stillness between moves" is never actually still.

If your scene doesn't fit this sentence, you're building a different video and should use a different skill (`motion-video-pro` for general motion direction, `explainer-video` for SaaS demos, `video-art-direction` for end-to-end art direction).

---

## Getting Started

**Start by calling `copy_starter_component` with `kind: "animations.jsx"`** for the Stage / Sprite / useTime / Easing toolkit.

**Render at native 60fps.** This is non-negotiable. The subtle breath drift (15 px/s) and 3-frame inter-character gaps require 60fps to read correctly. A 30fps version kills the effect. The `<Stage>` component inherits the page refresh rate — ensure your page is at 60fps and the video export pipeline preserves it.

Aspect: 16:9 at 1280×720 or 1920×1080.

---

## The Signature Technique — Voice-Synced Typewriter with Self-Recentering Glide

This is the single most distinctive mechanic in the style. Every other element exists to support it.

### How it works

Title text builds character-by-character (or word-by-word for longer prompts), but with two simultaneous animations:

1. **Character append is an instantaneous hard-pop** — no fade, no scale, no blur. The glyph just appears.
2. **The entire text group glides leftward** between each character append, keeping the full (growing) string visually centered in the frame.

Effect: the title feels *spoken*. Each glyph lands on a voice-over stress. The text never appears to "type from nothing" — it appears to assemble itself toward the viewer.

### Exact parameters

- **Inter-character gap:** 3–5 frames at 60fps (50–83 ms). **Irregular, voice-synced**, not uniform stagger.
- **Recentering glide duration:** ~0.15–0.18s per character
- **Recentering easing:** `cubic-bezier(0.25, 0.46, 0.45, 0.94)` (gentle ease-out / `power2.out`)
- **Character reveal:** single-frame visibility flip (`opacity: 0 → 1`, no duration)
- **End-card rebuild (signature callback):** tighter 3-frame gap throughout, no voice-sync irregularity — confident recap

### Implementation pattern

```js
// Build the title letter-by-letter with voice-pinned timeline positions
const voiceTimings = [0, 0.08, 0.17, 0.22, 0.30, 0.38, 0.45, 0.50, 0.56]
chars.forEach((char, i) => {
  tl.set(char, { autoAlpha: 1 }, voiceTimings[i])
    .to('.title-group', {
      x: -offsetAfterChar(i),
      duration: 0.18,
      ease: 'power2.out'
    }, voiceTimings[i])
})
```

**Do not use uniform stagger.** The voice-over timing IS the stagger. Line up character appearances with audio transient spikes or spoken syllables.

---

## Typography

### Font

A compact humanist sans — **OpenAI Sans** is the reference. Falls perfectly onto **Söhne Bold** or **Inter Tight Bold** if you don't have OpenAI Sans. Characteristics:

- Two-story geometric `a` with a straight bowl
- Sharp cuts on `5`, `T`, `G`
- Slightly narrow at size — still text-first, not display
- Regular weight around 700 (Bold)

### Sizes (for 1280×720)

- **Narrative titles:** ~80pt, single line, no wrap
- **End lockup:** ~100pt (1.25× narrative titles — deliberately bigger for finale emphasis)

Scale proportionally for 1920×1080 (~120pt / 150pt).

### Composition

- **Intro / narrative titles:** centered in frame, x=screen-center
- **Summary / final title before end-card:** **left-aligned from x≈11% of frame width** — this compositional shift signals "here's the takeaway"
- Vertical position: optical center (slightly above geometric center — ~40% from top, ~45% from bottom)
- Tracking: **default / 0** — no letter-spacing hacks, no condensing
- **Zero drop shadow, zero glow, zero bevel** — pure mathematical type

### Color

- Background: `#FDFDFD` (warm near-white)
- Foreground: `#0A0A0A` (warm near-black)

**Never pure `#FFFFFF` on `#000000`.** Both values pulled slightly warm to kill eye-strain and give the piece its characteristic "paper, not screen" feel.

---

## The Breath Drift (held title motion)

Every title, once fully assembled, slowly drifts upward. This is what makes stills not feel static.

- **Vertical drift rate:** 15 px/s upward, **linear easing**
- **Total drift during hold:** ~15–20 px over 1.0–1.3s
- **Duration of hold:** 1.2–1.8s after build completes (long enough to read twice)

### Why linear (not eased)

The drift is imperceptible if eased — it needs a constant velocity to read as "the camera is walking toward the text." Any easing breaks this illusion.

### Why it matters

Without the breath drift, every held title feels like a JPEG. The drift costs nothing to animate but sells the entire premium-cinematic register. **It is the cheapest upgrade in this style.**

---

## Scene Archetypes

This style uses a narrow vocabulary of scene types. Build your video from these 5:

### 1. Hero Typewriter Title

A single sentence builds via voice-synced character typewriter + recentering glide (see Signature Technique).

**Duration:** 0.5s build + 1.2–1.8s hold + hard cut
**Example:** "Introducing GPT-5.5"

### 2. App Chrome Brighten-Up

The product UI appears as if it was always there, coming into focus.

- **Start state:** Full composition already present, but at 85% alpha / 90% brightness
- **Animation:** Opacity → 1.0 + brightness filter → 1.0 over ~0.5s with `power2.out`
- **No translate, no scale** — the window doesn't slide in, it "wakes up"

```js
gsap.from(chrome, {
  opacity: 0.75,
  filter: 'brightness(0.9)',
  duration: 0.5,
  ease: 'power2.out'
})
```

### 3. Prompt Zoom + Word-by-Word

An input bar becomes the focus, then a prompt types in.

- **Bar scale push:** 1.000 → 1.027 over 10 frames (0.167s), `power1.inOut` — near-subliminal, perceived as "warmth"
- **Word reveal stagger:** 10–15 frames (167–250ms) between words, voice-synced
- **Character-level build on final word** (e.g., "cu-be", "do-ne") — 3-frame cadence

### 4. Diegetic Workspace Scene

The product UI is treated as a live screen recording. Logs stream, files appear, cursor moves, tool calls update. **No motion-graphics flourishes on the UI itself.**

Key behaviors:
- Sequential step-list reveal with **30–45 frame stagger (500–750ms)** between rows
- Rows enter via opacity 0→1 + translateY +6px with `power2.out` over 6–8 frames
- List scroll: **continuous linear translate at ~30–40 px/s** (feels like live-streaming log)
- Header tense-swaps ("Using" → "Used") via **5-frame letter crossfade** — subtle language detail signaling completion
- Card stack: new cards slide up from below + fade, 10 frames, `power2.out`
- Numerical tokens appear instantly (NO count-up animations) but with 2-frame micro-stagger between colored parts

### 5. Closing Blink-Cut + Brand Unfold

The ceremonial ending.

- **Final narrative title** (left-aligned summary, e.g., "A new way to get computer work done") builds word-by-word, holds ~0.5s
- **Blink-cut:** 3-frame pure-white flash (50ms blank frame) between the narrative title and brand lockup
- **Brand name rebuild** (e.g., "GPT-5.5"): same voice-synced typewriter but tighter — **3-frame uniform inter-character gap**, no voice irregularity. Font size 1.25× the narrative titles.
- **3-frame fade-out** of brand wordmark, then white hold
- **Logo unfold:** simplified rotated state → final locked form over ~17 frames (0.28s) with simultaneous rotation (~90°) + scale (0.5 → 1.0), `cubic-bezier(0.65, 0, 0.35, 1)` (ease-in-out cubic). Implement as SVG path morph or Lottie, not rigid transform.

---

## Easing Curves (measured from reference)

| Use case | Curve | Duration |
|---|---|---|
| Character recentering glide | `cubic-bezier(0.25, 0.46, 0.45, 0.94)` / `power2.out` | 0.15–0.18s |
| App chrome brighten | `cubic-bezier(0.33, 1, 0.68, 1)` / `power2.out` | 0.5s |
| Prompt bar micro-push | `power1.inOut` | 0.17s |
| Step row fade-and-lift | `power2.out` | 0.1–0.13s |
| List scroll drift | `linear` | continuous |
| Breath drift on titles | `linear` | 1.0–1.3s |
| Slack modal cinematic push (signature) | `cubic-bezier(0.22, 1, 0.36, 1)` / `expo.out` | **1.33s** |
| Reaction chip pop (reserved bouncy) | `back.out(1.4)` | 0.10s |
| Prompt→workspace handoff | `cubic-bezier(0.65, 0, 0.35, 1)` / `power2.inOut` | 0.25s |
| Slide thumbnail cascade | `power2.out` | 0.1s per item, 67ms stagger |
| Slide scale-up preview | `power2.out` | 0.25s |
| Logo unfold | `cubic-bezier(0.65, 0, 0.35, 1)` | 0.28s |

---

## Transition Vocabulary

Deliberately narrow — **~80% of transitions are 1-frame hard cuts**.

| Type | Frequency | When to use |
|---|---|---|
| Hard cut | ~80% | Default — between all scene changes |
| Scale push within scene | ~15% | Camera push on modal/card without cut |
| 3-frame blink-cut (white flash) | ~5% | ONCE — before the brand end-card only |

**Never use:** dissolves, wipes, slides, whooshes, flashes (except the single blink-cut), transitions longer than 3 frames, cross-fades between scenes.

If you're tempted to add a transition, the answer is hard cut.

---

## The Single Cinematic Push

Every piece in this style gets **exactly one** overt cinematic push-in. It's the motion equivalent of a confidant pause in speech. It tells the viewer "pay attention, this one matters."

**Reference execution (Slack modal):**
- Scale 0.92 → 1.00 over **80 frames (1.33s)** with `expo.out`
- Transform origin: center
- Simultaneous secondary content (message reply, inner tokens) appearing mid-push

**Where to place it:** at the emotional peak — the moment you want to land with weight. Usually around 60–70% through the runtime.

Other camera moves in the piece should be **near-subliminal** (2–3% scale deltas over 10 frames). This is the one that breathes.

---

## The Reserved Bouncy Beat

`back.out(1.4)` is **forbidden everywhere except one moment** — a single celebratory element (reaction emoji, completion checkmark, success indicator).

- **Scale 0.7 → 1.0 over 6 frames (100ms)** with `back.out(1.4)`
- Use on the human/emotional beat (the 🙌 reaction in the reference, or a ✓ at completion)
- Never on titles. Never on UI chrome. Never on transitions.

Why the discipline matters: one bouncy element among 50 restrained ones reads as celebration. Two bouncy elements read as a bouncy video.

---

## Stagger Timing Hierarchy

The piece uses a deliberate scale of staggers. Bigger things stagger slower than smaller things.

| Element scale | Stagger | Example |
|---|---|---|
| Narrative rows (step lists) | 500–750ms | "Using Slack" → "Using GitHub" |
| Slide thumbnails | 67ms | 8-slide PPTX preview cascade |
| Prompt words | 167–250ms | "Use / Browser / to / solve..." |
| End-card characters | 50ms (uniform) | "GPT-5.5" rebuild |
| Hero title characters | 50–83ms (voice-synced, irregular) | "Introducing GPT-5.5" |
| Inner tokens (colors, +N, -N) | 33–67ms | PR card `+69 -24` |

**Rule:** narrative-scale staggers (rows, big UI) are 4–6× slower than detail-scale staggers (characters, tokens). Mixing these ratios incorrectly is the #1 way this style breaks.

---

## Color Palette

- **Background:** `#FDFDFD` (warm near-white) — consistent across all title scenes AND product captures
- **Foreground text:** `#0A0A0A` (warm near-black)
- **Tool pills / brand chips:** authentic brand colors held at native saturation
  - Browser-style pill: `#E8E5FF` bg / `#6B46E0` text (purple)
  - Slack-style pill: `#FCE9F0` bg / `#611F69` text (plum)
- **Dark modals** (e.g., Slack thread): `#1A1D21` bg with `#D1D2D3` body text, platform-authentic accent greens/blues
- **Data viz accents:** dark navy (`#0B1B2C`) + teal (`#14B8A6`) micro-accents

**No color grading on product captures.** Render at source color space. The restraint reads as authentic.

**No flash frames** except the single 3-frame blink-cut before the brand end card.

---

## Title Cleanliness Checklist

What specifically makes the titles feel "clean" — apply all of these:

1. Font is a humanist geometric sans at Bold weight — not light, not display, not condensed
2. Size: 80pt (narrative) / 100pt (end lockup) at 720p height
3. Tracking: default (zero) — no letter-spacing hacks
4. Color: warm off-black (`#0A0A0A`) on warm off-white (`#FDFDFD`) — never pure values
5. Position: optical center (slightly above geometric center)
6. Composition: centered for narrative, left-aligned for summary beat
7. **Zero effects** on characters: no fade, no scale, no rotation, no blur, no drop shadow, no glow
8. Only motion is the recentering glide (during build) and breath drift (during hold)
9. Hold duration: 1.2–1.8s after build — long enough to read twice
10. Whitespace: ~40% above, ~45% below
11. Native metrics kerning — no manual kerning pairs
12. Build mechanic is voice-synced, not uniform-staggered

If you can answer "yes" to all 12, the title reads clean.

---

## 60fps Requirement Detail

This style depends on high-framerate rendering. Specifically:

- **3-frame inter-character gaps** require 60fps to be readable — at 30fps they collapse to 1-2 frames which is indistinguishable from simultaneous.
- **15 px/s linear breath drift** is imperceptible at 30fps (only 0.5 px/frame) — at 60fps it becomes the characteristic "alive stillness."
- **The 80-frame expo.out push** requires 60fps to reveal the curve shape — at 30fps it becomes 40 frames and loses its deceleration character.

Verify your export pipeline preserves 60fps end-to-end. If the final delivery format requires 30fps, redo the timing math — don't just decimate frames.

---

## What NEVER Appears In This Style

- Spring, bounce, or elastic easing on titles (only `back.out(1.4)` ONCE on the reserved celebration beat)
- Fade-in on characters during typewriter build (hard-pop only)
- Cross-fades or dissolves between scenes (hard cuts only)
- Pure `#FFFFFF` backgrounds or pure `#000000` text (warm variants always)
- Drop shadows, glows, bevels on text
- Motion graphics flourishes on the product UI (treat it as a real screen recording)
- Count-up animations on numbers (they appear instantly)
- Scale animation on icons or chips during text flow (they just appear as the next token)
- Uniform stagger on hero title characters (voice-sync only)
- Easing on the breath drift (linear only)
- More than one cinematic push-in per piece
- Multiple "bouncy" moments (exactly one reserved)
- Text that slides into position from offscreen (only the group recenters left)
- Parallax depth, 3D rotation, dolly moves
- Filter effects (blur, hue-shift, etc.) on any element
- Background color changes across scenes
- Patterns, textures, gradients on background

---

## Replication Recipe

### Setup
```
Aspect:          16:9 at 1280×720 or 1920×1080
Framerate:       60fps (NON-NEGOTIABLE)
Font:            OpenAI Sans Bold (fallback: Söhne Bold, Inter Tight Bold)
Narrative size:  80pt (720p) / 120pt (1080p)
Endcard size:    100pt (720p) / 150pt (1080p)
Background:      #FDFDFD
Text:            #0A0A0A
```

### Master timeline skeleton
```js
const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })

// === Title 1: Hero typewriter with self-recentering glide ===
tl.addLabel('hero', 0)
voiceTimings.forEach((time, i) => {
  tl.set(`.char-${i}`, { autoAlpha: 1 }, `hero+=${time}`)
    .to('.title-group', {
      x: -offsetAfterChar(i),
      duration: 0.18,
      ease: 'power2.out'
    }, `hero+=${time}`)
})

// Breath drift during hold
tl.to('.title-group', {
  y: '-=15', duration: 1.8, ease: 'none'
}, 'hero+=0.6')

// === Hard cut to app scene ===
tl.set('.scene-hero', { display: 'none' }, 'hero+=2.0')
tl.set('.scene-app',  { display: 'block' }, 'hero+=2.0')

// === App chrome wake-up ===
tl.from('.app-chrome', {
  autoAlpha: 0.3,
  filter: 'brightness(0.85)',
  duration: 0.5,
  ease: 'power2.out'
}, 'hero+=2.0')

// === Prompt: subliminal bar push + word stagger ===
tl.addLabel('prompt', 'hero+=2.4')
tl.to('.prompt-bar', { scale: 1.027, duration: 0.17, ease: 'power1.inOut' }, 'prompt')
tl.from('.prompt-word', {
  autoAlpha: 0,
  stagger: 0.2,
  duration: 0.1,
  ease: 'power2.out'
}, 'prompt+=0.3')

// === Step list: slow narrative stagger ===
tl.from('.step-row', {
  autoAlpha: 0,
  y: 6,
  stagger: 0.6,  // 600ms between rows
  duration: 0.13,
  ease: 'power2.out'
}, 'steps')

// Live log scroll
tl.to('.step-list-container', {
  y: '-=120',
  duration: 3.0,
  ease: 'none'
}, 'steps+=1.0')

// === The ONE cinematic push (e.g., Slack modal) ===
tl.fromTo('.hero-modal',
  { scale: 0.92 },
  { scale: 1.0, duration: 1.33, ease: 'expo.out' },
  'cinematic'
)

// === Reserved celebration beat (ONCE per video) ===
tl.from('.reaction-chip', {
  scale: 0.7,
  autoAlpha: 0,
  duration: 0.10,
  ease: 'back.out(1.4)'
}, 'celebrate')

// === Blink-cut to end lockup ===
tl.to('.overlay-white', { autoAlpha: 1, duration: 0 }, 'blink')
tl.to('.overlay-white', { autoAlpha: 0, duration: 0 }, 'blink+=0.05') // 3 frames at 60fps

// === End-card rebuild (tighter inter-character gap) ===
'GPT-5.5'.split('').forEach((char, i) => {
  tl.set(`.endcard-char-${i}`, { autoAlpha: 1 }, `endcard+=${i * 0.05}`)
})

// === Logo unfold ===
tl.fromTo('.logo-knot',
  { rotation: -90, scale: 0.5, autoAlpha: 0 },
  { rotation: 0, scale: 1, autoAlpha: 1, duration: 0.28, ease: 'power2.inOut' },
  'logo'
)
```

### Critical numbers to hit exactly
- **3 frames (50ms)** inter-character gap in end-lockup rebuild
- **3–5 frames (50–83ms)** voice-synced character gap in hero title
- **4 frames (67ms)** between slide thumbnails in cascade
- **10–15 frames (167–250ms)** between prompt words
- **30–45 frames (500–750ms)** between step list rows
- **80 frames (1.33s)** for the cinematic push — `expo.out`
- **17 frames (0.28s)** for the logo unfold
- **15 px/s upward** breath drift — linear
- **1.2–1.8s** narrative title hold duration
- **3 frames (50ms)** blink-cut white flash
- **6 frames (100ms)** reserved celebration pop — `back.out(1.4)`

---

## Scene Length Planning

Typical runtime 50–60 seconds. Distribute as:

- Hero title + brand intro: 4–5s
- First capability demo (prompt + result): 8–10s
- Narrative title 2: 2s
- Second capability demo (complex flow): 12–16s
- Cinematic push moment: 2–3s
- Narrative title 3: 2s
- Third capability demo (if needed): 8–10s
- Summary title (left-aligned): 2s
- Blink-cut + end lockup + logo: 3–4s

Each capability demo should contain: prompt zoom → result workspace → hard cut. The rhythm **prompt→result→title→prompt→result→title** is the backbone.

---

## Checklist

Before shipping:

1. Every title uses the voice-synced typewriter with recentering glide (not uniform stagger)?
2. Characters hard-pop (no fade, no scale) during typewriter?
3. All held titles have 15 px/s linear upward breath drift?
4. Colors are `#FDFDFD` background / `#0A0A0A` text (never pure values)?
5. ~80% of scene transitions are 1-frame hard cuts?
6. Exactly ONE cinematic push-in present, with 80-frame expo.out?
7. Exactly ONE `back.out(1.4)` bouncy moment on a celebration beat?
8. End card starts with a 3-frame blink-cut white flash?
9. Final summary title composition shifts from centered to left-aligned?
10. Stagger hierarchy respected — narrative rows (500–750ms) are 4–6× slower than characters (50–83ms)?
11. Logo unfold uses SVG path morph, not rigid transform?
12. Rendered and exported at native 60fps?
13. No drop shadows, glows, bevels, filter effects anywhere?
14. Product UI treated as diegetic screen recording (no motion-graphics flourishes)?
15. Zero cross-fades, wipes, or dissolves between scenes?

If any answer is "no," the scene has drifted from this register.
