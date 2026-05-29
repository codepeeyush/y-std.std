---
name: explainer-video
description: Create SaaS-style product explainer videos — animated HTML pages with timeline playback, Stripe/Chatbase-style motion graphics, per-word text reveals, chat UI simulations, multi-channel showcases, and editorial pacing. Use when building product walkthroughs, feature overviews, integration showcases, or any motion piece in the clean/calm/opacity-driven SaaS aesthetic.
user-invocable: true
---

Create a SaaS-style product explainer video rendered as an HTML page — a timeline-based animation with smooth transitions, frame-by-frame sequences, and playback controls (play/pause, scrubber). Focus on visual storytelling in the clean, editorial motion language used by Stripe, Chatbase, Linear, and similar modern SaaS brands. Export-ready at 16:9, 9:16, or 1:1.

If you need an element's position (to move a cursor/character between elements), use refs to grab it.

---

## Getting Started

**Start by calling `copy_starter_component` with `kind: "animations.jsx"`.** It gives you:

- `<Stage width height duration>` — auto-scales to viewport; includes scrubber, play/pause, ←/→ seek, spacebar, `0` to reset; persists playhead via localStorage.
- `<Sprite start end>` — gates children to a time window.
- `useTime()` / `useSprite()` hooks.
- `Easing` library (quad, cubic, quart, expo, sine, back, elastic — in/out/inOut variants).
- `interpolate()` / `animate()` tweens (keyframe-style and single-segment).
- `TextSprite` / `ImageSprite` / `RectSprite` primitives with built-in entry/exit animations.

Read the file after copying and compose `Sprite`s inside a `Stage` to build scenes. Only fall back to Popmotion (`https://unpkg.com/popmotion@11.0.5/dist/popmotion.min.js`) if the starter genuinely can't do what you need.

---

## Structure

Animations are complex. Make reusable JSX components for each visual element and each scene. Invest in iteratively tweaking the timeline.

Name scenes with 2-word identifiers (e.g., `IntroOrbit`, `ChatPlanUpdate`, `IntegrationGrid`, `ChannelSwitcher`, `HumanHandoff`, `AnalyticsChart`). Each scene = one deliberate shot.

---

## Core Animation Principles

- **Storytelling first.** Before building anything, identify the story arc, key tensions, characters, and the message. Align with the user before keyframing.
- **Apply Disney animation principles** where they fit: anticipation, easing, follow-through. (This style avoids exaggeration and squash/stretch — those belong to playful motion, not editorial.)
- **Scenes need establishing shots** setting the scene, followed by heavy zooms on the action. Use hard cuts, Ken Burns-style zooms, or mouse-follows.
- **Ground elements in context.** Most scenes should live in a realistic setting — a background, a computer UI, a phone, etc. Elements generally shouldn't float in the aether.
- **Each scene = a deliberate shot.** A single shot or sequence of shots in the same setting. Options: start wide then zoom in on the action; rapid cuts between two elements in tension; follow a cursor or a graph line as it moves. Be creative.
- **Something is always in motion** — except for deliberate held beats. The camera, an element, or a transition: slow pans, zooms, subtle scale-ups, drift, builds. A truly static frame reads as a bug.
- **Pauses for comprehension.** When text or images appear, hold them for seconds before moving on.

---

## SaaS Explainer Motion Language

Clean, editorial, calm. Long holds. Opacity-driven. Hard cuts between scenes.
Elements arrive fast and settle immediately — they never linger mid-animation, never overshoot, never bounce.
Text almost never moves its position; it appears through opacity alone.
The quality of within-scene animation earns the right to use hard cuts everywhere else.

The pace is deliberately unhurried — SaaS explainer tempo. Each scene gets 3–6 seconds of dwell time. Individual element animations are snappy (0.25–0.4s per move), but the gaps between them are generous.

---

## Easing Reference

| Use case | Curve | Starter helper |
|---|---|---|
| All entrances (position, scale) | Strong ease-out | `Easing.easeOutExpo` |
| Chat card scroll-up | Strong ease-out | `Easing.easeOutQuart` |
| Icon group pop-in | Slight overshoot | `Easing.easeOutBack` |
| Tab indicator slide | Ease-in-out | `Easing.easeInOutCubic` |
| Scene macro zoom exit | Ease-in | `Easing.easeInCubic` |
| SVG chart line draw | Linear | `Easing.linear` |
| Background gradient cross-fade | Ease-in-out | `Easing.easeInOutSine` |
| Drifting background objects | Linear | `Easing.linear` |
| Ambient icon orbit float | Sine-in-out | `Easing.easeInOutSine` |

**Rule of thumb:** one-shot motion → ease-out. Ambient or mechanical → linear. State-to-state transition → ease-in-out. Reach for ease-in only when accelerating into a cut.

**Never:** spring-bounce on text, elastic overshoot, anticipation-and-follow-through. The style is editorial, not playful.

---

## Entrance Animations

### Text — Headlines & Body

**Per-word opacity stagger (most common)**
Words fade in left to right. Each word: opacity 0 → 1 over ~0.3s with strong ease-out, 0.12s stagger between words. No position change, no scale. Accent/highlight words arrive already in their brand color — do not animate from black to colored. The color is the entrance signal.

**Word-wave reveal (gray → black)**
Each word transitions from ~30% opacity gray to 100% black over ~0.4s. Next word begins before previous finishes, creating a continuous wave across the line.

**Per-character vertical scramble (hero text)**
Each letter starts at random Y offset of ±15–20px, settles to baseline with ease-out. Opacity 0 → 1 in parallel. Stagger 0.025s per character, left to right. Total ~0.35s. Use sparingly — once or twice per video on the most important words.

**Per-character left-to-right opacity (short words)**
Each character fades opacity 0 → 1 with 0.03s stagger. Total ~0.27s for a 9-character word. Good for single-word beats like "Introducing."

**Typewriter (input fields, terminals, code)**
Characters appear at ~0.067s per character. Variable timing — faster for common words, 1–2 frame pause mid-word to simulate a human typing. Cursor blinks on 0.5s cycle.

### UI Cards & Widgets

**Scale entrance for widgets/hero cards**
Scale 0.75 → 1.0, opacity 0 → 1, ~0.35s ease-out. Transform origin: center. Never use Y-slide for card entrances — scale only.

**Icon group pop-in (4+ icons arriving together)**
Scale 0 → 1, opacity 0 → 1, ~0.25s with slight overshoot (back-out). Start simultaneously — near-simultaneous arrival reads as a single event. If staggered, ≤0.08s between icons.

**Chat bubble (user message from right)**
Translate X +80px → 0, opacity 0 → 1, ~0.22s strong ease-out. Keep it tight — longer durations feel sluggish.

**Card scroll entrance (Y-slide from below)**
Translate Y +100px → 0, opacity 0 → 1, ~0.4s strong ease-out. Travel: 80–150px depending on card height.

**Action panel / bottom sheet slide-up**
Translate Y +60px → 0, opacity 0 → 1, ~0.3s ease-out.

**Tooltip / legend scale-in**
Scale 0.85 → 1.0, opacity 0 → 1, ~0.25s ease-out. Transform origin at anchor corner. Delay 0.5s after primary content settles.

---

## Exit Animations

**Default: hard cut.** No exit animation needed. Just change the scene. This covers 90% of scene transitions.

**Soft dissolve** — opacity only, no position change, ~0.33s. Use for conceptually overlapping scenes (e.g., "Introducing" fades out as logo fades in).

**Chat scroll-off as de facto exit** — when a new card enters, existing cards translate upward by one card-height. Overflow clipping handles the visual exit.

**Macro zoom exit** — scale entire scene 1.0 → 3.5×, opacity 1.0 → 0, ~0.9s with ease-in. Anchor zoom center to headline/subject. Use at most once per video.

---

## Camera & Viewport Motion

**Continuous UI scroll (demo a long screen)**
Viewport translates upward at near-constant speed for 2–4s, with a brief ease-in ramp over the first 0.3s. Card may be statically tilted ~5° on Z-axis for dimension. End with hard cut, not a deceleration.

**Slow viewport zoom into widget**
Scale 0.5 → 1.0 over ~0.33s with ease-out. Used to push-in on product UI at scene start.

**Breathing pan**
While text builds on one side, pan the UI element ~30px in the opposite direction over ~2s with ease-in-out. Creates spatial separation.

**Horizontal slide-in (scene opener)**
Entire scene group slides from +200px right to rest over ~0.5s with ease-out.

---

## Scene Transitions

| Type | When to use | Duration |
|---|---|---|
| Hard cut | Default — 90% of scene changes | 0 |
| Opacity dissolve | Conceptually overlapping scenes | ~0.33s |
| Scrolling text marquee | Visual bumper between major sections | ~1.5s pass-through |
| Macro zoom-in | Once only — opening hook or act break | ~0.9s |
| Horizontal slide-in | Complex multi-tab scene opener | ~0.5s |

**Never use:** wipes, page turns, iris, spin-transitions, cube rotations, shape mask reveals. They break the editorial tone.

---

## Stagger Timing Reference

| Element type | Delay between items |
|---|---|
| Per-character (hero word) | 0.025s |
| Per-character (short word) | 0.03s |
| Per-word (headline) | 0.12s |
| Per-line (text block) | 0.15–0.2s |
| Brand element trio (logo → + → logo) | 0.16s |
| Icon group (near-simultaneous) | 0–0.08s |
| Chat card stack | Wait for previous at 80% travel |
| Chart line draws | 0.17s between starts |
| Progress stepper fills | 0.3s between steps |

---

## Ambient & Decorative Motion

**Drifting background elements (pill bubbles, shapes)**
Each element drifts diagonally with random direction and rotation. Different speeds per element create depth/parallax without 3D. Linear motion — no easing. Wrap-around modifier so elements exit one edge and re-enter opposite. Hold per element before fully off-screen: ~2–3s.

**Orbit icon ambient float**
Icons around a central label perform slow sinusoidal Y-float. Amplitude ≤10px. Period 3–4s. Each icon has a different phase offset (0°, 90°, 180°, 270°) so they move asynchronously — composition "breathes."

**Hue-cycling border gradient**
Continuous hue rotation on border/accent. Cycle 6–10s (faster feels flashy). Best on final brand lockup.

---

## UI-Specific Techniques

**SVG chart line draw**
Each line reveals left-to-right via stroke-dash. Use linear easing — data feels more authentic without easing. Each line ~3.2s complete. Stagger 0.17s between lines. Dot markers at data points trigger brief scale-pop as drawing reaches them.

**Tab indicator pill slide**
Pill background highlight slides between active tabs over ~0.3s ease-in-out. Move only the pill layer — tab text labels stay fixed. Pair with brand-color gradient cross-fade on canvas behind.

**Brand gradient swap (multi-channel showcase)**
Each channel has a predefined gradient (green=WhatsApp, pink=Instagram, cyan=Slack, indigo=Messenger, magenta=Website). On switch, cross-fade between two static gradient layers over ~0.4s. Do not morph the gradient — dissolve between two fully-defined gradients.

**Stroke border draw (card/lockup reveal)**
Border draws clockwise from top-left over ~0.4s ease-out. Signature move for brand reveals and final lockups.

**Progress stepper fill**
Steps fill left to right. Each: scale 1.0 → 1.15 → 1.0, ~0.2s ease-out. Delay 0.3s between steps. Creates sense of sequential completion.

**Animated cursor as narrative prop**
Cursor moves along explicit path, not randomly. Ease-in from off-screen (accelerating), ease-out to dead stop at destination. Pause 0.3–0.5s before next action. Speed when active: ~40–60px per frame-equivalent. Use to narrate setup flows (click → enter → confirm) without voiceover.

---

## Cursors & Pointers

If depicting cursor/pointer movement (product walkthroughs, prototypes), zoom in on it and follow it with a damped viewport animation, Screen Studio style. You **must** use HTML refs to locate elements onscreen so the cursor points at the right things.

The cursor is a narrative prop — give it intent. It should:
- Appear from off-screen with ease-in
- Move directly to target (no meandering)
- Slow to a decisive stop at the destination
- Pause 0.3–0.5s before the click action
- Trigger the click affordance (ripple, pulse, icon animation) on contact

---

## Pacing & Timing Rules

| Moment | Hold duration |
|---|---|
| After scene enters and settles | 1.0–1.5s before next action |
| After last element lands | 1.5–2.0s before scene cut |
| Isolated icon/symbol breath beat | 0.8–1.2s |
| Channel tab switch dwell | 1.3–1.5s per channel |
| Final end-card / outro | Hold indefinitely (no fade-out) |
| Chat bubble → reply card | 0.5–0.7s gap |

**Breath beat pattern:** before the final scene, isolate a single small symbol (+, ✓, tiny icon) on a clean background for ~1 second. Resets visual tension and makes the outro feel intentional.

**Scene rhythm:** drop in → hold → scroll/build → cut away. Each beat gets time to be read. Never layer multiple motions at the same moment — each element gets its own spotlight.

---

## Layer Choreography

- **Simultaneous** — icon groups, background gradient transitions, brand element arrivals you want read as a unit.
- **Sequentially staggered** — chat card build-ups, stepper fills, text word reveals. Each element waits for previous to land (or hit 80% travel).
- **Parallel but offset** — chart line draws, icon batch arrivals. All start at different times with overlapping durations, creating a rippling effect.
- **Persistent anchor** — during icon group swaps, the central label stays static. Always keep one element fixed to anchor the viewer's eye.

---

## Color & Background

Backgrounds: pure white or very light gray (`#f0f0f0` to `#ffffff`). Zero brightness flashes, zero vignettes, zero color grading shifts between scenes.

Accent colors reserved for interactive elements, icon fills, and highlight words. Each brand/channel gets its own dedicated color — hard-coded per scene, not animated transitions.

Only animated colors: the hue-cycling border on the final lockup, and brand-gradient cross-fades in multi-channel scenes.

---

## Square Format (1:1) Rules

- Dead-center vertical anchor for primary label/headline
- Top 10–12% reserved for tab bar or nav strip
- Bottom 25–30% as breathing room or brand color-field
- Icons in 4-quadrant symmetry (NW, NE, SW, SE) around central label
- Horizontal slide-ins work better than vertical wipes
- Large background gradients occupy bottom third — function as platform color labels
- Never let elements bleed to all four edges simultaneously — always leave one axis clear

---

## Reference Scene Blueprints

These patterns recur across Stripe/Chatbase-style explainers. Use them as scene templates:

**1. Chaos-to-order intro**
Drifting pill bubbles (user questions) on white. Center kinetic headline builds word-by-word. 5–6s. Ends with hard cut.

**2. Brand lockup reveal**
Centered "Introducing" per-character opacity stagger → cross-fade to 3-element trio (logo + connector + logo) → stroke border draws around card. 2–3s.

**3. Product UI scroll demo**
Tilted card viewport. Continuous upward scroll through settings screen at near-constant speed. Text overlay on opposite side with per-line stagger. 6–8s.

**4. Chat simulation**
User bubble enters X-slide from right → AI reply card Y-slides from below → data card Y-slides from below, all previous cards translate up. Dwell 1.5s. Cross-dissolve out. 3–6s.

**5. Integration orbit**
Center label static. Icons scale-pop into 4 quadrants simultaneously. Hold with ambient float. Swap-in-place for next batch. 3–4s.

**6. Setup flow**
Cards scroll-up to reveal (Sources → Model → Ready). Animated cursor moves along path and clicks. Progress stepper fills at end. 5–6s.

**7. Multi-channel switcher**
Top tab bar with pill indicator. Brand-gradient background. Tab switches trigger pill slide + gradient cross-fade + card content dissolve. 1.3–1.5s per channel. 8–10s total.

**8. Analytics chart build**
Chart grid already present. Lines draw left-to-right with linear ease, 0.17s stagger between lines. Dot markers scale-pop at data points. Tooltip scale-in after 0.5s settle. 5–6s.

**9. Kinetic word marquee**
Oversized text scrolls right-to-left at constant speed. Key words opacity 1.0, context words opacity 0.35. Functions as scene divider/bumper. 3–5s.

**10. Finale breath beat + lockup**
Isolated "+" or icon holds ~1s on white. Hard cut to final brand card with hue-cycling border. No fade-out — video ends on held frame. 3–5s.

---

## What Never Appears in This Style

- Dissolves as the default transition (use hard cuts)
- Y-translate on text (opacity only)
- Bounce, elastic, or spring overshoot on text
- Motion blur
- True 3D perspective animation (only static tilts — no animated Z-rotation)
- Parallax beyond the bubble-drift illusion
- Color animation on text (accent words arrive pre-colored)
- Dedicated exit animations (scroll-off or cut instead)
- Background color changes mid-scene
- Morphs or shape transitions
- Decorative particles, sparkles, glows
- Lens flares, light leaks, film grain
- Sound-reactive or music-synced cuts

---

## Commenting-Friendly Timestamps

Update the video root's `data-screen-label` attr with the current timestamp each second, so the user can comment on a particular timestamp and the agent is told exactly which one.

---

## Replication Checklist

Before shipping a scene, verify:

1. Is my scene transition a hard cut? (Default yes.)
2. Is my text animating with opacity only, no position? (Default yes.)
3. Is every entrance using ease-out? (Default yes.)
4. Are accent words arriving already colored? (Default yes.)
5. Does each scene hold ≥1.5s after last element lands?
6. Is there a 1-second breath beat before the final outro?
7. Are stagger delays in the 0.025–0.2s range per element type?
8. Am I using bounce/spring/elastic easing? (Default no.)
9. Does the video end on a held frame, not a fade-out? (Default yes.)
10. Is the background pure white/light gray, static? (Default yes.)
11. Is there a persistent anchor element during group transitions?
12. Does the cursor (if present) move with intent, not randomly?
