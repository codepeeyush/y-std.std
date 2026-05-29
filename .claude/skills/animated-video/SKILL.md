---
name: animated-video
description: Create animated videos and motion design pieces rendered as HTML pages — timeline-based animations with smooth transitions, playback controls (play/pause, scrubber), and visual storytelling. Use when the user wants to build an animated explainer, product walkthrough, motion graphic, or any frame-by-frame animation at a fixed aspect ratio (16:9 or 9:16).
user-invocable: true
---

Create an animated video or motion design piece rendered as an HTML page — a timeline-based animation with smooth transitions, frame-by-frame sequences, and playback controls (play/pause, scrubber). Focus on visual storytelling. Export-ready at a fixed aspect ratio (16:9 or 9:16).

If you need an element's position (to move a cursor/character between elements), use refs to grab it.

## Getting started
**Start by calling `copy_starter_component` with `kind: "animations.jsx"`.** It gives you:

- `<Stage width height duration>` — auto-scales to viewport; includes scrubber, play/pause, ←/→ seek, spacebar, `0` to reset; persists playhead via localStorage.
- `<Sprite start end>` — gates children to a time window.
- `useTime()` / `useSprite()` hooks.
- `Easing` library (quad, cubic, quart, expo, sine, back, elastic — in/out/inOut variants).
- `interpolate()` / `animate()` tweens (keyframe-style and single-segment).
- `TextSprite` / `ImageSprite` / `RectSprite` primitives with built-in entry/exit animations.

Read the file after copying and compose `Sprite`s inside a `Stage` to build scenes. Only fall back to Popmotion (`https://unpkg.com/popmotion@11.0.5/dist/popmotion.min.js`) if the starter genuinely can't do what you need.

## Structure
Animations are complex. Make reusable JSX components for each visual element and each scene. Invest in iteratively tweaking the timeline.

## Animation principles
- **Storytelling first.** Before building anything, identify story arc, key tensions, characters, the message you want to convey. Align with the user.
- **Apply Disney animation principles** — anticipation, easing, follow-through, exaggeration, etc.
- **Scenes need establishing shots** setting the scene (use titles/captions only if necessary; prefer show-not-tell), followed by heavy zooms on the action. Use hard cuts, Ken Burns-style zooms, or mouse-follows.
- **Ground elements in context.** Most scenes should live in a realistic setting — a background, a computer UI, a phone, etc. Elements generally shouldn't float in the aether.
- **Each scene = a deliberate shot.** A single shot or sequence of shots in the same setting. Options: start wide then zoom in on the action; rapid cuts between two elements in tension; follow a cursor or a graph line as it moves. Be creative.
- **Something is always in motion** — except for deliberate held beats. The camera, an element, or a transition: slow pans, zooms, subtle scale-ups, drift, builds. A truly static frame reads as a bug. Images especially: always zoom/pan, with action, with text or graphics appearing or building, or rapid cuts.
- **Pauses for comprehension.** When text or images appear, hold them for seconds before moving on.

## Cursors & pointers
If depicting cursor/pointer movement (product walkthroughs, prototypes), zoom in on it and follow it with a damped viewport animation, Screen Studio style. You **must** use HTML refs to locate elements onscreen so the cursor points at the right things.

## Commenting-friendly timestamps
Update the video root's `data-screen-label` attr with the current timestamp each second, so the user can comment on a particular timestamp and the agent is told exactly which one.
