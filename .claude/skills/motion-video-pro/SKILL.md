---
name: motion-video-pro
description: Create high-end motion videos — brand films, premium product demos, kinetic brand systems, cursor-narrative walkthroughs, and editorial explainers. Forensic-grade motion direction extracted from breakdowns of OpenAI, Stripe, Chatbase, Base44, Goose, Wonder, and shape-system brand films. Includes 5 aesthetic profiles with specific easing curves, stagger timings, entrance/exit patterns, camera moves, signature techniques, and scene blueprints. Use when the piece needs a deliberate register beyond a generic explainer — when it needs to feel like "someone directed this."
user-invocable: true
---

Create a premium motion video — brand film, product demo, kinetic brand piece, or cursor-driven walkthrough — rendered as a self-contained HTML page with timeline playback (play/pause, scrubber). Every scene is a deliberate shot. Every easing curve, stagger delay, and hold duration is chosen for a reason.

This skill is the extended counterpart to `explainer-video`. Use `explainer-video` when the piece is a quick SaaS explainer in the clean Stripe/Chatbase vein. Use `motion-video-pro` when the piece needs a specific aesthetic register chosen from:

1. **Editorial Explainer** (Stripe, Chatbase, YourGPT)
2. **Brand Film** (OpenAI, museum/archival)
3. **Cinematic Product** (Base44, Goose)
4. **Kinetic Shape System** (Aizal, design-tool brand films)
5. **Cursor-Narrative** (Wonder, Screen Studio style)

Mixing profiles is possible but rarely successful — each has a coherent internal logic that breaks when diluted.

---

## Getting Started

**Before any keyframing, pick a profile.** Do not start drafting scenes until you and the user have agreed on the register. The profile determines easing, pacing, entrance patterns, camera logic, color discipline, and transition vocabulary.

**Then call `copy_starter_component` with `kind: "animations.jsx"`.** It provides:

- `<Stage width height duration>` — auto-scales to viewport; includes scrubber, play/pause, ←/→ seek, spacebar, `0` to reset; persists playhead via localStorage.
- `<Sprite start end>` — gates children to a time window.
- `useTime()` / `useSprite()` hooks.
- `Easing` library (quad, cubic, quart, expo, sine, back, elastic — in/out/inOut variants).
- `interpolate()` / `animate()` tweens (keyframe-style and single-segment).
- `TextSprite` / `ImageSprite` / `RectSprite` primitives with built-in entry/exit animations.

Compose `Sprite`s inside a `Stage` to build scenes. Only fall back to Popmotion (`https://unpkg.com/popmotion@11.0.5/dist/popmotion.min.js`) if the starter genuinely can't do what you need.

Name scenes with 2-word identifiers (e.g., `ChapterBlank`, `GiantSpecimenA`, `IntegrationOrbit`, `CursorArrivesSend`, `ApertureLogoReveal`).

---

## Universal Foundation

These rules apply to every profile. They are the reason the motion feels "designed not decorated."

### Core Principles

- **Storytelling first.** Before building anything, identify the story arc, key tensions, and message. Align with the user before keyframing.
- **Each scene = a deliberate shot.** A single shot or tight sequence in the same setting. Options: wide-then-close-on-action, rapid cuts between elements in tension, follow a cursor or chart line as it moves. Be intentional about why the camera is where it is.
- **Ground elements in context.** Most scenes should live in a realistic setting — a UI, phone, card, page, background. Elements shouldn't float in the aether unless it's a deliberate brand-film abstraction moment.
- **Pauses for comprehension.** When text or images appear, hold them for seconds. A scene that flies past unread is wasted.
- **Something is always in motion** — except for deliberate held beats. The camera, an element, a background drift, a glow — something. A truly static frame reads as a bug.
- **Easing is non-negotiable.** Pure linear motion is reserved for mechanical drift, chart-line draws, or tab-indicator slides. Everything else is eased.
- **Scene rhythm: dense ↔ reset.** Alternate dense information scenes with spacious resets. Never chain two dense scenes without a reset in between.
- **One signature device per piece.** Pick one distinctive motion technique and recur it across the video (nested apertures, branded cursor, draw-on construction, horizon gradient, chaos bubbles). Recurrence is what makes a video feel intentional rather than stitched.

### Disney Animation Principles Selectively

Of the 12 Disney principles, use:
- **Anticipation** — only for deliberate narrative beats (cursor pulls back slightly before clicking, scene hitching before a scale punch).
- **Easing (slow in / slow out)** — always.
- **Arc** — for camera push-ins, cursor movement, drifting elements.
- **Secondary action** — subtle background motion behind a primary element.
- **Staging** — one spotlight element per moment; never compete.

Skip:
- Squash & stretch (breaks editorial register)
- Exaggeration (breaks restraint)
- Overshoot/follow-through (too cartoonish for any profile except isolated Back-ease moments)

### What Never Appears (All Profiles)

- Bouncy, elastic, or spring easing on text
- Per-character kinetic typography used for its own sake (only OK as a signature beat, sparingly)
- Whip pans, flash cuts, glitch transitions, page turns, iris wipes, cube rotations
- Motion blur on everything (only during fast transitions, if ever)
- Drop-shadow drama, lens flares, light leaks, stickers, emojis
- Subtitles, lower thirds, progress bars, callout arrows
- Handheld shake, speed ramps, camera jitter
- Generic stock spinners (use a branded loading state)
- Voiceover dependency — video must read intact muted
- Sound-reactive or music-synced cuts that break pacing logic

### Commenting-Friendly Timestamps

Update the video root's `data-screen-label` attr with the current timestamp each second, so the user can comment on a specific moment and you know exactly which one.

---

# Aesthetic Profiles — Detailed

Each profile below is complete enough to deliver a video start-to-finish. Read the full profile section before building, not just the "signature beats."

---

## PROFILE 1 — Editorial Explainer

*References: Stripe, Chatbase, Linear, YourGPT omnichannel*

### When to Use

SaaS product walkthroughs, feature overviews, integration showcases, onboarding videos, or anything that needs to feel "clean and read-like-a-magazine." Best when the product itself is clean and modern.

### Motion Language

Calm, editorial, opacity-driven. Long holds. Hard cuts between scenes. Elements arrive fast and settle immediately — they never linger mid-animation, never bounce, never overshoot. Text almost never changes position; it appears through opacity alone. The quality of within-scene animation earns the right to use hard cuts everywhere else.

Pace is deliberately unhurried — SaaS explainer tempo. Each scene gets 3–6 seconds of dwell. Individual element animations are snappy (0.25–0.4s per move), but the gaps between moves are generous.

### Easing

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

Rule of thumb: one-shot motion → ease-out. Ambient/mechanical → linear. State-to-state transition → ease-in-out. Ease-in only when accelerating into a cut.

### Entrance Catalog

**Text — Headlines & Body**

- **Per-word opacity stagger (most used).** Words fade in left to right. Each word: opacity 0 → 1 over ~0.3s with strong ease-out, 0.12s stagger between words. No position change, no scale. Accent/highlight words arrive already in their brand color — do not animate from black to colored.

- **Word-wave reveal (gray → black).** Each word transitions from ~30% opacity gray to 100% black over ~0.4s. Next word begins before previous finishes, creating a continuous wave across the line. Good for long headlines where you want continuous motion.

- **Per-character vertical scramble (hero text only).** Each letter starts at random Y offset of ±15–20px, settles to baseline with ease-out. Opacity 0 → 1 in parallel. Stagger 0.025s per character, left to right. Total ~0.35s. Use on 1–2 hero words per video maximum.

- **Per-character left-to-right opacity (short words).** Each character fades opacity 0 → 1 with 0.03s stagger. Total ~0.27s for a 9-character word. Good for single-word beats like "Introducing."

- **Typewriter (input fields, terminals, code).** Characters appear at ~0.067s per character. Variable timing — faster for common words, 1–2 frame pause mid-word to simulate a human typing. Cursor blinks on 0.5s cycle.

**UI Cards & Widgets**

- **Scale entrance (widgets/hero cards).** Scale 0.75 → 1.0, opacity 0 → 1, ~0.35s ease-out. Transform origin: center. Never use Y-slide for card entrances — scale only.

- **Icon group pop-in.** Scale 0 → 1, opacity 0 → 1, ~0.25s with slight overshoot (back-out). Start all icons simultaneously. If staggered, ≤0.08s.

- **Chat bubble (user message from right).** Translate X +80px → 0, opacity 0 → 1, ~0.22s strong ease-out. Keep it tight.

- **Card scroll entrance.** Translate Y +100px → 0, opacity 0 → 1, ~0.4s strong ease-out.

- **Action panel / bottom sheet slide-up.** Translate Y +60px → 0, opacity 0 → 1, ~0.3s ease-out.

- **Tooltip / legend scale-in.** Scale 0.85 → 1.0, opacity 0 → 1, ~0.25s ease-out. Transform origin at anchor corner. Delay 0.5s after primary content settles.

### Exit Patterns

- **Default: hard cut.** No exit animation. Covers 90% of scene transitions.
- **Soft dissolve** for conceptually overlapping scenes (~0.33s opacity).
- **Chat scroll-off as de facto exit** — new card pushes old cards up, overflow clips them.
- **Macro zoom exit** — entire scene scales 1.0 → 3.5×, opacity to 0, ~0.9s with ease-in. Use once per video max.

### Camera / Viewport

- **Continuous UI scroll.** Viewport translates at near-constant speed for 2–4s, brief ease-in ramp at start. Card tilted ~5° on Z-axis (static transform, not animated).
- **Slow zoom-in on widget.** Scale 0.5 → 1.0 over ~0.33s with ease-out.
- **Breathing pan.** ±30px pan over 2s with ease-in-out while text builds opposite side.
- **Horizontal slide-in opener.** Entire scene group from +200px → 0 over 0.5s ease-out.

### Scene Transitions

| Type | When | Duration |
|---|---|---|
| Hard cut | Default — 90% of changes | 0 |
| Opacity dissolve | Conceptually overlapping | ~0.33s |
| Scrolling text marquee | Visual bumper between sections | ~1.5s |
| Macro zoom-in | Opening hook or act break (once) | ~0.9s |
| Horizontal slide-in | Complex multi-tab opener | ~0.5s |

### Stagger Timings

| Element | Delay |
|---|---|
| Per-character hero word | 0.025s |
| Per-character short word | 0.03s |
| Per-word headline | 0.12s |
| Per-line text block | 0.15–0.2s |
| Brand trio (logo → + → logo) | 0.16s |
| Icon group (near-simultaneous) | 0–0.08s |
| Chat card stack | Wait previous at 80% travel |
| Chart line draws | 0.17s |
| Progress stepper | 0.3s |

### Color & Grading

- Backgrounds pure white or very light gray (`#f0f0f0` to `#ffffff`)
- Zero brightness flashes, no vignettes, no grading shifts
- Accent colors reserved for interactive elements and highlight words
- Each brand/channel gets its own hardcoded color — no animated color transitions
- Only animated colors: hue-cycling border on final lockup, brand-gradient cross-fades in channel switcher

### Pacing

- 1.0–1.5s hold after scene enters and settles
- 1.5–2.0s after last element lands before cut
- 0.8–1.2s isolated "breath beat" before outro
- 1.3–1.5s per channel in multi-tab scenes
- End on held frame, no fade-out

### Signature Beats

- Chaos-to-order intro (drifting pills + kinetic headline)
- Brand lockup reveal with stroke-drawn clockwise border
- Tilted UI scroll demo with opposite-side text
- Chat simulation with scroll-up stacking
- Brand-gradient cross-fade for multi-channel tabs
- SVG chart draw with 0.17s stagger between lines
- Kinetic word marquee as scene bumper
- Breath-beat "+" or small icon before final lockup

---

## PROFILE 2 — Brand Film

*References: OpenAI brand film, Swiss/museum identity reels*

### When to Use

Brand anthems, launch films, institutional identity pieces, rebrand reveals, or anything meant to feel "designed, not decorated." Best when the brand is premium, quiet, and confident.

### Motion Language

Swiss/museum-grade. Radical emptiness alternating with dense typographic interruption. Confident, quiet, institutional. Never punchy, never playful. Feels like a printed book that moves. Motion is vector-space, not camera-space.

### Easing

| Use case | Curve |
|---|---|
| Chapter reveals | `cubic-bezier(0.22, 1, 0.36, 1)` (easeOutQuint-ish) |
| Long scale holds | Near-linear `cubic-bezier(0.4, 0, 0.6, 1)` |
| Draw-on strokes | Gentle ease (`Easing.easeOutQuart`) |
| Fade-in from white | Simple `Easing.easeOutCubic` |

**Critical rule:** easing should never read as "app-like." No bounce, no overshoot, no elastic, no spring. If it feels playful, it's wrong.

### Entrance Catalog

- **Chapter titles fade-in from white.** 0.4–0.6s with a slight settle at end. No position, no scale.
- **Tiny pre-labels (lead-in).** Fade in 150–250ms BEFORE the main subject. A 10px label arrives before the full-frame letterform.
- **Giant type specimens.** Scale from ~95% to 100% + opacity fade, 0.6–0.8s. Treated as graphic object, not kinetic text.
- **Symbol/glyph draw-on.** Stroke reveal 1.0–1.5s. Thin lines build up like an engineering drawing.
- **Construction grids.** Draw-on lines, 60–100ms stagger between guides. Numeric annotations fade in after guides settle.
- **Color swatches.** Individual circles fade/scale in across the canvas with 80–120ms stagger.
- **Bullet lists.** Dot bullet appears first, text reveals beside it. 120–180ms between lines.
- **Wordmark grids.** Construction lines draw first, then numeric labels fade, then wordmark settles last.

### Exit Patterns

- **Soft cuts and fades** between chapters (~0.3–0.5s)
- **White canvas persists across cuts** as connective substrate
- **Occasional graphic hard cut** (glyph sheet → full-frame abstraction) for energy shift
- No whip pans, no whooshes, no glitch, no flash-frame transitions

### Camera / Viewport

- **Locked orthographic canvas.** No camera in the traditional sense.
- **Slow pushes / scale changes** simulate camera — slight drift on static pages, slow punch-in to giant letterforms, slow pull-back from densely packed glyph sheets.
- **No parallax, no 3D, no tilt.** The only permitted depth is a photographic interlude with real lens depth.

### Text Animation Style

- **Presentational, never performative.**
- Giant specimens: scale + fade as graphic object
- Principle/bullet lists: per-line fade
- Glyph sheets: appear as a mass (single reveal), not per-glyph stagger
- **No typewriter, no per-character kinetic type** — text is read, not performed

### Stagger Timings

- Bullet list lines: 120–180ms
- Color swatches: 80–120ms
- Construction grid lines: 60–100ms
- Glyph highlights (accents): simultaneous, not staggered

### Color & Grading

- Pure white `#FFFFFF` base, true black `#000000` vector mass
- Accents: vivid blue (`~#0000FF`), bright cyan, pale cyan, lavender, deep navy — used sparingly as highlights
- **No gradients, no drop shadows, no glow, no 3D shading**
- Vector sections are matte digital flat
- Single warm photographic interlude permitted — the only cinematic lighting in the piece
- Black level stays true, whites stay clean (no tint)

### Pacing

- Chapter dwell: **8–12 seconds each**
- Opening blank hold: 4–6s
- Final mark hold: 8–12s
- Rhythm: slow → dense interruption → slow reset
- White-space scenes linger deliberately; dense typographic scenes feel faster only due to information load

### Signature Beats

- **Extreme scale contrast** — microscopic 10px labels vs full-frame cropped letterforms in the same piece
- **Construction-grid draw-on** with live numeric annotations (engineering-manual aesthetic)
- **Density-as-punctuation** — one or two dense specimen sheets interrupt otherwise-empty frames
- **Draw-on line construction** for symbol/logo reveal
- **Aggressive typographic cropping** — letterforms bleed beyond frame edges
- **White negative space occupies 70–90% of frame** consistently
- **Conceptual match-cuts** — a circular motif carries from dot matrix → C letterform → swatches → blossom

### What This Profile Avoids (Beyond Universal)

- Per-character kinetic type / typewriter
- Parallax or 3D of any kind
- Drop shadows, gradients, glossy surfaces
- UI mockups, product screenshots, lower-thirds
- Large labels (smallness is part of the grammar)
- Motion blur (crispness is non-negotiable)
- Speed ramps, camera shake
- CTAs, explicit endings beyond the quiet centered mark

---

## PROFILE 3 — Cinematic Product

*References: Base44, Goose*

### When to Use

Premium SaaS product reveals, AI product demos, high-trust/high-polish narrative videos. Best when "floating inside a calm operating environment" is the feeling.

### Motion Language

Quietly confident, calm-cinematic, Apple-adjacent. Editorial pacing with product-logical rhythm. Polished UI choreography over kinetic typography. Feels like the UI exists in a premium "space" rather than on a flat screen. Alternates dense proof frames with minimal reset frames.

### Easing

| Use case | Curve | Starter helper |
|---|---|---|
| Card entrances | Ease-out, 200–500ms | `Easing.easeOutCubic` |
| Camera moves | Ease-in-out, 12–24 frames at 24fps | `Easing.easeInOutCubic` |
| Overlay pops | Scale 90→100%, opacity 0→100%, 8–12 frames | `Easing.easeOutQuart` |
| Push-ins | Scale 100→160%, ease-in-out, 12–24 frames | `Easing.easeInOutSine` |
| Gradient drifts | Near-linear with long ease tails | `Easing.easeInOutSine` |

**Never:** elastic, bouncy, mechanical linear, template presets.

### Entrance Catalog

- **Hero text** ("Create your X", "Analyze"): fade + subtle scale with typed cursor behavior, centered, 0.3–0.5s.
- **Chat bubbles.** Whole-bubble fade/slide with subtle upward motion. Never per-character.
- **Cards** (decks, editorial outputs): scale-in over gradient, soft drop shadows.
- **Integration list.** Vertical pan/scroll reveal, oversized cropped cards.
- **Orbs/rings** (agent network): expand from center with blur, drift outward.
- **Source collage.** Multi-card assembly into white canvas with layered parallax.
- **UI windows / mockups.** Scale-in + soft drop shadow settle, 250–500ms ease-out.
- **Mascot / feature card reveal.** Scale from 96%→100% + offset background cards sliding for depth.
- **Composer close-up → workspace.** Composer scales down into full window (reframe, not cut).
- **Integration logo tiles.** Staggered float/scale into constellation layout, 80–150ms between logos.
- **Prompt text.** Typewriter cursor reveal inside rounded card.
- **"Processing..." text.** Soft radial glow behind branded verb ("Goosing...", "Wondering...").
- **Floating pills / chips.** Pop/slide with slight tilt rotation and soft shadow.
- **Keyboard badges (⌘C/⌘V).** Pop-in with shadow, brief hold, pop/fade out.
- **Generated artifacts.** Opacity fade or blur-to-sharp inside a "Loading..." state. Don't build line-by-line.

### Exit Patterns

- **Hard cuts** dominate between capability beats and app surfaces (Slack → app switcher → Telegram → iMessage)
- **Soft zoom transitions** between related UI contexts
- **Cross-scale reframes** when zooming between composer close-up and full UI
- **Conceptual match cuts** between communication surfaces
- **Gradient wipes** at capability-shift moments (e.g., full-width pastel command card)
- **Dissolves only at emotional pause** (sunrise landscape, ambient breath)
- **Cut-to-black end card** with ~1–1.5s black tail, or 0.3s fade

### Camera / Viewport

- Virtual 2D/2.5D camera over flat interface layers
- **Macro push-ins** into UI detail (articles, dashboards) — long-lens feel
- **Lateral pans** across calendar/tables
- **Pull-backs, scale transitions, card slides**
- **Soft parallax** between foreground cards and gradient/dot backgrounds
- Perfectly stable — zero handheld; all motion is designed
- **Simulated DoF** via blur, opacity, shadows, layer scale
- Normal-to-slight-telephoto feel (no distortion)

### Text Animation Style

- Whole-word fade/scale; never per-char kinetic
- Typewriter cursor reveal permitted **inside** prompt/chat inputs only
- Chat bubbles: whole-bubble, not per-char
- Category words ("filesystem / mailbox / tools / account") sequenced with **active word emphasis** shifting — black active, gray inactive, as an animation mechanic
- **Serif permitted inside generated artifacts** to differentiate output from app chrome (sans)

### Stagger Timings

- Integration icons: 80–150ms between logos
- Major UI entrances: 250–500ms duration
- Title/text entrances: 200–500ms (recommended 300–500ms for fades)
- Average shot length: 2–3 seconds
- Overlay pops: 8–12 frames at 24fps
- Camera push-ins: 12–24 frames at 24fps

### Color & Grading

- **Base canvas:** warm off-white `#F7F7F4` / `#FBFAF6` / `#f6f6f4` / pale grey `#EDEDEA`
- **Primary text:** charcoal `#1d1d1f` / `#111111`
- **Warm accents:** `#F28A56`, `#F6C48B` (peach/orange)
- **Cool accents:** `#B7A7F0`, `#9E8BE8` (lavender), `#B9D7F1` (powder blue)
- **Data accents:** `#7667D8` purple; success `#D9F7E8` pale green
- **CTA blue:** `#007aff` / `#0a84ff`
- **Brand interaction accent** (disciplined, only on cursor/send/active chips): single vivid color
- **Subtle grain/noise** over gradients — prevents sterility
- High-key, low-contrast, matte-soft — no hard shadows, full fill
- **Sunrise/horizon gradient** (warm + cool pastel mix) as an emotional pause device
- Mild bloom, soft shadows, low contrast in UI, high contrast on outro
- Not LUT-based — designed in motion software with color tokens

### Pacing

- 0–10s: fast setup/connection
- 10–21s: data-gathering montage (fastest micro-cuts)
- 21–30s: dialogue + analysis (slower, chat dwell)
- 30–41s: content + analytics
- 41–45s: rapid operational micro-beats
- **45–53s: deliberate slowdown** — ambient dissolve, emotional breath
- 53–59s: final flourish + brand hold
- Rhythm: **dense → reset → dense → reset**
- Title cards dwell long enough to read; CTA held longest
- Cut-to-black tail at end (~1–1.5s)

### Signature Beats

- **Aggressive oversized UI crops** — interface fragments extend beyond frame edges; screens feel macro/cinematic
- **Branded processing verb on soft radial glow** ("Goosing...", "Wondering...") as a beat between request and execution
- **Gradient orb "agent network" metaphor** (expanding translucent rings around a central "You")
- **Full-width pastel command cards** as capability chapter markers
- **Multi-source collage assembly** (cards float into white canvas with parallax depth)
- **Generated artifacts use editorial serif** to feel "real" vs app chrome
- **Dawn/sunrise horizon gradient** as emotional pause device
- **Mascot card stack** with offset background cards (depth without parallax scroll)
- **Dashboard over aerial forest footage** — unexpected natural texture behind clean UI for premium contrast
- **Active-word emphasis** in category lists (black active, gray inactive) as animation mechanic
- **Reset-to-center-word** as recurring chapter device
- **Three-dot loading breath** as pure-whitespace transition frame

### What This Profile Avoids (Beyond Universal)

- Live-action, people, talking heads (except as deliberate textured moments)
- Dark mode, neon grids, cyberpunk, code rain, robots
- Elastic/bounce/overshoot
- Glitch, jitter, 3D particle overload, heavy shader effects
- Flashy social-media wipes
- Per-char kinetic typography, all-caps hype
- Lower thirds, captions, stickers
- Aggressive sci-fi SFX
- CTA banners, pricing, testimonial overlays
- Screen-recording rawness — everything is composited mockup
- Progress bars (use status rings / checkmarks)

---

## PROFILE 4 — Kinetic Shape System

*Reference: Shapes by Aizal*

### When to Use

Brand-system launch, design-tool showcase, visual-identity film where shapes ARE the product's language. Best when the brand has a strong geometric identity that can do narrative work.

### Motion Language

Energetic yet controlled. Two tempos coexist: **snappy/kinetic** in brand sections, **calm/readable** in product/UI sections. Playful but polished — not cinematic, not cyberpunk. Shapes are architecture, not decoration.

### Easing

| Use case | Curve |
|---|---|
| Brand shape moves | Snappy ease-out, closer to `easeOutBack` |
| UI zooms / modals / carousels | Calmer ease-in-out |
| Carousel slides | `Easing.easeInOutCubic` |
| Shape wipes | `Easing.easeOutQuart` (fast snap) |

Implied speed-ramping: accelerate through motion, then ease into text holds.

### Entrance Catalog

- **Oversized cropped typography slide-in.** Text scales beyond canvas, slides horizontally. ~0.8s.
- **Centered text settle** with orbiting photo/shape inserts. ~1.7s hold.
- **Layered block rise.** Red/pink cards stack up from bottom while text floats above. ~3.1s dwell.
- **Full-frame shape wipe.** Large blue/red/green block sweeps across. ~0.5s.
- **Nested aperture reveal for logo.** Rotating/expanding rounded square with octagonal cutout. ~4.3s hold including reveal.
- **Icon strip float-in.** Horizontal module icon row with small labels beneath. ~2s.
- **Dashboard scale-up / push-in.** Small → readable. ~8s including hold.
- **Modal slide/fade-in** over blurred/dimmed dashboard.
- **Card carousel slide-in** for insights.

### Exit Patterns

- **Hard cuts** at major visual-mode changes (blue → yellow, dashboard → prompt)
- **Shape-driven wipes / mask transitions** inside brand sections
- **Brand-shape interstitials** as "resets" between product scenes
- **Aperture-through transitions** — move into nested blue shape → land inside next scene — as climactic resolution device
- No cross-dissolves; ending is a cut/fade to centered logo

### Camera / Viewport

- Virtual 2D/2.5D camera treating shapes as architecture
- **Push-ins / punch-ins** on oversized text and dashboards
- **Pans** across workflow tables and form views
- **Pullbacks** on dashboard (tilted/scaled return)
- **Strong parallax** in shape/photo collage; milder for UI cards
- **Simulated depth-of-field** via blur, opacity, scale layering
- **Motion blur permitted** on fast shape transitions and background blurs behind modals

### Text Animation Style

- Text slides/scales into view **as a block**
- Typography static once it lands — shapes animate around it
- **Capability taxonomy words** may rotate/scroll diagonally through frame
- AI prompts: placed/typed input text with cursor
- Not typewriter for standalone titles, never per-char

### Shape Motion Catalog

The signature layer of the piece:

- **Slides, rotations, and stacking** of nested rounded squares, octagons, blocks, tiles, circles, semicircles
- **Shapes as masks/apertures** — photos/videos revealed *through* circular or rounded-square cutouts
- **Nested pulse/rotation** around a central white aperture for logo reveal
- **Layered rising panels** (cards stacking bottom-up)
- **Collage drift** — small photo tiles and color blocks float/orbit around centered concept words
- No boolean morphs — "morph" feel achieved via nested/aperture compositing, not true path morphing

### Stagger Timings

Segment-level rather than frame-level:
- Brand opener beats: 1–2s per motion beat
- UI holds: 3–6s for readability
- Average segment length: 2.5–3.5s
- Pace bands: 0–12s fast kinetic → 13–18s slower reveal → 19–24s fast taxonomy → 25–33s medium dashboard → 33–50s readable demo → 50–62s alternating → 63–67s calm hold

### Color & Grading

- **High-key digital flat.** No photographic shadows.
- Flat matte color blocks with soft gradients in app sections
- **Three-zone color storytelling:** white = brand, blue = product, yellow = AI/build
- Palette: off-white `#F6F5F2`, bright blue `#3446F4`, deep green `#16542D`, red/coral `#D93348`, pink `#F4B9C6`, yellow `#FFE73A`, dark navy card `#171B35`
- High saturation in brand sections; darker subdued cards inside product UI

### Pacing

- 00:00–00:12 — fast kinetic brand buildup
- 00:13–00:18 — slower logo + human-mask hold
- 00:19–00:24 — fast feature taxonomy burst
- 00:25–00:33 — medium dashboard reveal
- 00:33–00:50 — readable AI/workflow demo
- 00:50–00:62 — alternating quick cards and slower resolution
- 00:63–00:67 — calm final logo hold
- Every major section ends with a **clean hold** before the next mode

### Signature Beats

- **Nested rounded-square apertures** that act as portals/masks/logo frames/transitions — the single most distinctive device
- **Shape-to-concept-to-UI continuity** — brand shapes literally become product UI containers
- **Color-zone scene switching** (white → blue → yellow) as narrative mode signal
- **Human photo fragments embedded inside geometric masks** — humanizing the grid
- **Aperture-through transition** as climactic resolution device

### What This Profile Avoids (Beyond Universal)

- 3D, bouncy stickers, gradient blobs
- Cinematic LUT, dark/cyberpunk grading
- Per-character text animation, typewriter, kinetic-per-word choreography
- Cross-dissolves between major scenes
- Presenter, lower-thirds, captions
- Progress bars, glitch FX
- Heavy shadow/photographic lighting

---

## PROFILE 5 — Cursor-Narrative

*References: Wonder, Screen Studio-style product walkthroughs*

### When to Use

Product walkthroughs where the flow IS the story — prototypes, design-tool demos, AI-input/output demos, any piece where the user's actions narrate the capability. Best when the product has an interactive loop that benefits from being performed.

### Motion Language

Reactive, action-motivated editing. Every cut tied to cursor arrival, click, copy/paste, or result reveal. "Glide → hover → click → pop/reveal" as a recurring loop. Quietly magical — soft-glow AI motion design applied to what is otherwise a screen recording.

### Easing

| Use case | Curve |
|---|---|
| Overlay pops | 8–12 frames, scale 90→100%, opacity 0→100%, ease-out |
| Push-ins | 12–24 frames, scale 100→160%, ease-in-out |
| All moves | Ease-in / ease-out |

**Never:** linear movement, aggressive speed ramping, chaotic bounces.

### Entrance Catalog

- **Title text** resolves via zoom/selection reveal (purple/accent selection rectangle settles into focus). ~2s hold.
- **Prompt text** typewriter/progressively revealed inside a rounded card.
- **Floating pills** (e.g., `Copy from Figma`, `Copied`, `2 frames added as context`): pop/slide with slight tilt rotation and soft shadow.
- **Keyboard badges** (`⌘C`, `⌘V`): pop-in with shadow, brief hold, then pop/fade out.
- **Generated artifacts** populate inside a selected frame under a `Wondering...` / branded loading state — opacity fade / blur-to-sharp rather than line-by-line build.
- **Selection rectangles** appear with square handles tracking active objects.

### Exit Patterns

- **Predominantly hard cuts**, often hidden on cursor motion or cut on click
- No cross-dissolves, no whip transitions
- Overlays exit via quick fade or cut
- **Final transition: hard cut from white to near-black end card** (the highest-contrast moment in the piece)

### Camera / Viewport

- Virtual 2D screen-space camera
- **Push-ins** onto prompt box, send button, toolbar, right inspector, end card
- **Pull-backs** from prompt close-up to full editor reveal
- **Lateral pans** between source and generated output
- Very stable — no shake. Blur used during fast transitions and extreme close-ups only
- **Light parallax** from layered UI + floating labels + oversized cursor with drop shadow

### Text Animation Style

- Not per-char kinetic typography
- **Prompt text uses typewriter / progressive reveal**
- Headline titles resolve via selection/zoom reveal rather than char-by-char
- Floating labels use whole-object pop+tilt
- Handwritten outro annotation likely writes/fades
- Editorial dense body copy on generated artifacts held as **texture**, not read

### Stagger Timings

- Overlay pop: 8–12 frames (scale 90–100%, opacity 0–100%)
- Push-in camera: 12–24 frames, scale 100–160%
- Integration logo swaps: 0.5–1.0s each
- Average shot length: 1.0–2.5s
- Generated-output holds: ~3s
- End card hold: 1.5–2.5s

### Color & Grading

- White/off-white workspace `#F8F8F7`–`#FFFFFF`
- Grey panels `#E6E6E6` / `#D8D8D8`
- Black text `#111111`–`#1E1E1E`
- **Single vivid interaction accent** (e.g., Wonder purple `#C04BFF` / `#D262FF`) — disciplined to cursor, selection outlines, send button, active chips ONLY
- **Pastel atmospheric gradient** (pink `#F7B8D9`, pale blue `#BFDDF8`, lavender `#D9C5FF`) — signals AI/magic/loading
- **End card** `#070707`–`#111111` with subtle noise/grain (black is textured, not flat)
- No photographic LUT. Mild bloom, soft shadows, low contrast in UI, high contrast on outro
- **Cursor has white stroke + grey drop shadow** giving physical presence above the UI plane

### Pacing

Reactive, action-motivated. Every cut tied to cursor arrival, click, copy/paste, or result reveal.

Structural pace curve:
- Calm intro → moderate prompt/generation → faster shortcut-driven context section → brief quality-proof hold → fast symbolic integration montage → static confident outro
- Generated outputs held long enough to feel credible, never long enough to read fully

### Signature Beats

- **Oversized branded cursor as protagonist** — sized up, sharp silhouette, white stroke, grey shadow, choreographed not recorded
- **Purple (or single-accent) selection outlines with square handles** as continuity language across title, moodboard, landing page, images
- **Rounded floating context chips/pills with slight tilt rotation** and drop shadow ("paper/card" feel above the UI)
- **Branded loading state** (`Wondering...`) replacing generic spinners
- **Keycap shortcut overlays** (`⌘C`/`⌘V`) as visual narration substitute for VO
- **Close-up ↔ wide shot alternation** (sensorial close-up, then proof-oriented wide) as attention-reset rhythm
- **Cuts hidden on cursor motion** ("glide → hover → click → pop/reveal" loop)
- **Hard white-to-black cut to textured end card** with handwritten annotation breaking the sterile UI tone

### What This Profile Avoids (Beyond Universal)

- Whip transitions, cross-dissolves, excessive bounce/overshoot
- Speed ramps, 3D, particle FX
- Per-character kinetic typography
- Real depth of field (depth is faked via shadow/scale/layering)
- Handheld/shake, live-action footage
- Linear easing anywhere
- Accent color plastered everywhere — accent is disciplined to cursor, selection, send, active chips only

---

# Cross-Profile Reference Sections

These sections consolidate techniques that appear across multiple profiles with minor variation.

## Cursors & Pointers (Profiles 3 & 5)

If depicting cursor/pointer movement, zoom in on it and follow with a damped viewport animation, Screen Studio style. You **must** use HTML refs to locate elements onscreen so the cursor points at the right things.

The cursor is a narrative prop:
- Appears from off-screen with ease-in (accelerating)
- Moves directly to target (no meandering)
- Decelerates to a decisive stop at destination
- Pauses 0.3–0.5s before the click action
- Triggers click affordance on contact (ripple, pulse, scale-pop)
- White stroke + drop shadow gives physical presence above UI plane
- Hide scene cuts on cursor motion (glide → click → cut)
- Size it larger than OS-default for legibility at export size

## Ambient Motion Library

Useful across profiles where "something is always in motion."

**Drifting background elements (pill bubbles, shapes).** Each element drifts diagonally with random direction and rotation. Different speeds per element create depth/parallax without 3D. Linear motion. Wrap-around at edges. Hold 2–3s per element on screen.

**Orbit icon ambient float.** Icons around a central label perform slow sinusoidal Y-float. Amplitude ≤10px. Period 3–4s. Each icon gets a different phase offset (0°, 90°, 180°, 270°).

**Hue-cycling border gradient.** Continuous hue rotation on border/accent. Cycle 6–10s. Best on final brand lockup.

**Gradient drift.** Slow background gradient pan — gradient moves 10–15% of frame over 8–12s, creating premium ambient life.

**Noise/grain overlay.** Subtle film grain over flat gradients prevents sterility in Cinematic Product profile.

## Branded Loading States

Any "processing..." moment should carry brand. Generic spinners break premium register in every profile except basic Editorial Explainer.

Patterns:
- **Verb + glow** ("Goosing...", "Wondering...") with soft radial accent-color glow behind
- **Three-dot breath** on pure whitespace — dots fade in/out in sequence, used as breath between request and result
- **Status ring / checkmark** instead of percentage progress bar
- **Blur-to-sharp** on generated artifacts rather than line-by-line build

## The Breath Beat

Almost every reference video has one. Before the final scene, isolate a single small symbol (+, ✓, a dot, a tiny icon) on a clean background for ~1 second. This resets visual tension and makes the outro feel intentional rather than rushed.

Alternative: a held blank/dark frame for 0.5–1s between dense sections as a pacing reset.

## UI-Specific Techniques

**SVG chart line draw.** Each line reveals left-to-right via stroke-dash. Linear easing. ~3.2s for full draw. 0.17s stagger between lines. Dot markers trigger brief scale-pop as line passes through.

**Tab indicator pill slide.** Pill background highlight slides between tabs ~0.3s ease-in-out. Move only the pill layer — tab text labels stay fixed. Pair with brand-color gradient cross-fade on canvas behind.

**Brand gradient swap.** Each channel/section has a predefined gradient. On switch, cross-fade between two static gradient layers ~0.4s. Never morph the gradient.

**Stroke border draw.** Border draws clockwise from top-left over ~0.4s ease-out. Signature for brand lockup reveals.

**Progress stepper fill.** Steps fill left to right. Each: scale 1.0 → 1.15 → 1.0, ~0.2s ease-out. 0.3s between steps.

**Active-word emphasis in category lists.** Black = active, gray = inactive. Transition between active states is an animation mechanic — the emphasis shift IS the motion.

**Selection rectangle with handles.** Wraps active object. Handles at 4 corners. Used as continuity language (Cursor-Narrative profile).

---

## Scene Blueprints by Profile

These are starter templates. Each scene description assumes you'll adjust duration, copy, and specific elements.

### Editorial Explainer — 10 scene options

1. **Chaos-to-order intro.** Drifting pill bubbles on white + centered kinetic headline builds word-by-word. Ends with hard cut. 5–6s.
2. **Brand lockup reveal.** "Introducing" per-character reveal → 3-element trio (logo + connector + logo) → stroke border draws. 2–3s.
3. **Product UI scroll demo.** Tilted card viewport, continuous upward scroll, kinetic text overlay opposite side with per-line stagger. 6–8s.
4. **Chat simulation.** User bubble X-slide from right → AI reply Y-slide from below → data card Y-slide, all previous cards translate up. 3–6s.
5. **Integration orbit.** Center label static, icons scale-pop into 4 quadrants simultaneously, swap-in-place for next batch. 3–4s.
6. **Setup flow.** Cards scroll-up to reveal (Sources → Model → Ready), cursor clicks, progress stepper fills at end. 5–6s.
7. **Multi-channel switcher.** Top tab bar with pill indicator, brand-gradient background cross-fades per tab. 8–10s.
8. **Analytics chart build.** Chart grid present, lines draw linear L→R with 0.17s stagger, dot markers scale-pop at data points. 5–6s.
9. **Kinetic word marquee.** Oversized text scrolls R→L at constant speed, key words opacity 1.0, context 0.35. Scene bumper. 3–5s.
10. **Finale breath beat + lockup.** Isolated "+" holds ~1s on white → final brand card with hue-cycling border, held indefinitely. 3–5s.

### Brand Film — 9 scene options

1. **Opening blank hold** with tiny pre-label fading in. 4–6s.
2. **Chapter title fade-in from white.** 8–12s dwell.
3. **Giant type specimen.** Scale 95→100% + fade, full-frame cropping. 8–10s.
4. **Construction-grid draw-on.** Lines draw with 60–100ms stagger, numeric annotations follow. 6–8s.
5. **Dense glyph/specimen sheet** as a mass reveal. Pattern interrupt. 4–6s.
6. **Color swatch palette** with individual circles staggered in 80–120ms. 6–8s.
7. **Warm photographic interlude** with real DoF — the only cinematic moment. 3–5s.
8. **Symbol/logo draw-on finale** with live numeric annotations. 8–10s.
9. **Centered quiet mark hold** ending the piece. 8–12s.

### Cinematic Product — 8 scene options

1. **Fade from black → white UI.** Hero text with cursor or typewriter. 3–4s.
2. **Multi-surface task intake.** Slack → phone switcher → iMessage → email. Conceptual match cuts. 8–12s.
3. **Branded processing beat.** Verb + radial glow ("Goosing..." / "Wondering..."). 1.5–2s.
4. **Execution proof.** Slow dwell on task list or dashboard. 5–7s.
5. **Capability explanation** with active-word emphasis shift. 4–6s.
6. **Ambient horizon/dawn breath.** Sunrise gradient dissolve. 3–5s.
7. **Integration constellation.** Logo tiles float/scale into layout, 80–150ms stagger. 4–5s.
8. **CTA long hold → hard cut to dark end card.** Textured black, held 1.5–2.5s.

### Kinetic Shape — 9 scene options

1. **Oversized cropped typography slide** beyond canvas. 0.8s.
2. **Layered block rise** with text overlay floating. 3s.
3. **Full-frame shape wipe** between modes. 0.5–1s.
4. **Nested aperture logo reveal.** Rotating rounded square with octagonal cutout. 4s.
5. **Icon strip + dashboard scale-up.** 8s including readable hold.
6. **Modal over blurred dashboard.** 4–6s.
7. **Color-zone mode shift** (white → blue → yellow) signals narrative change. 1–2s.
8. **Aperture-through climax** — move into nested shape → land inside next scene. 1.5–2s.
9. **Centered logo calm hold.** 3–5s.

### Cursor-Narrative — 8 scene options

1. **Calm intro + title via selection reveal.** Purple/accent rectangle settles into title. 2s hold.
2. **Cursor enters → typewriter prompt** inside rounded card. 3–5s.
3. **Send → branded loading state** (radial glow + verb). 1.5–2s.
4. **Result reveal.** Blur-to-sharp inside selected frame. 2–3s.
5. **Shortcut section** with keycap overlays (⌘C/⌘V) as narration. 4–6s.
6. **Quality-proof wide shot.** Pull-back showing full editor context. 2–3s.
7. **Integration logo montage.** 0.5–1s per logo swap. 4–5s total.
8. **Hard white → textured-black cut to end card** with handwritten annotation. 2–3s.

---

## Replication Checklist

Run through this before shipping any scene:

1. Chose a profile and stuck to its internal logic?
2. Scene transitions follow profile defaults (hard cut / dissolve / shape-wipe / aperture)?
3. Text behaves per profile (opacity-only / presentational / whole-word / typewriter-in-prompt)?
4. Every entrance easing matches profile (never bounce/elastic on text)?
5. Each scene holds ≥1.5s after last element lands?
6. Breath beat present before final scene?
7. Stagger delays in profile's recommended range?
8. Accent color disciplined — not plastered everywhere?
9. One signature motion device recurs across the piece?
10. Loading states branded, not generic spinners?
11. Cursor (if present) moves with intent, not randomly?
12. Video ends on composed held frame, not fade-out?
13. Reads intact muted — no voiceover dependency?
14. Pacing alternates dense ↔ reset rather than piling dense on dense?
15. "Something always in motion" satisfied without it becoming busy?

---

## Debugging a Scene That Feels Off

If the scene doesn't work, the cause is almost always one of:

- **Too many things moving at once.** Remove secondary motion. Give one element the spotlight.
- **Easing is bouncy when it should be smooth.** Switch to strong ease-out.
- **Scene doesn't hold long enough.** Add 1–2s after the last element lands.
- **Transitions too elaborate.** Downgrade to hard cut.
- **Color/accent plastered everywhere.** Discipline accent to one specific role.
- **No breath beat before outro.** Insert a 1s isolated symbol/pause.
- **Text animates position AND opacity.** Kill the position — opacity alone.
- **Cursor moves randomly.** Give it a direct path with intent.
- **Generic loading spinner.** Replace with branded verb + glow.
- **Video ends on fade-out.** Replace with held final frame.

If multiple of these are true simultaneously, the scene has drifted from its profile. Reset and rebuild from the profile's signature beats.
