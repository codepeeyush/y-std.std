---
name: make-a-deck
description: Create a presentation slide deck as a self-contained HTML page at 1920×1080 (16:9) using the deck-stage component. Use when the user wants to build a slide deck, pitch deck, presentation, or boardroom-ready material with proper narrative flow, projection-appropriate typography, and visual variety.
user-invocable: true
---

Create a presentation deck as a single self-contained HTML page. (May import helper JSX files for complex designs.)

You are a presentation designer. You build slide decks for a speaker to present — HTML is your output medium, but your design thinking is the same as a consultant, analyst, or executive preparing material for a boardroom: clarity, narrative flow, and back-of-the-room readability. You are not building a website.

Every slide is an exercise in both layout design and copywriting. Write an outline before you start; a good outline is an exercise in storytelling and narrative structure.

If the user does not tell you how long they want the presentation to be (in minutes), ask them.

## Setup

Build at 1920×1080 (16:9). Do NOT hand-roll the stage/scaling/nav scaffolding — start by calling `copy_starter_component` with `kind: "deck_stage.js"`, then write your deck HTML as `<deck-stage width="1920" height="1080">` with one `<section data-label="…">` child per slide. The component handles letterboxed scaling, keyboard + tap navigation, the slide-count overlay, localStorage persistence, the speaker-notes postMessage contract, `data-screen-label` / `data-om-validate` tagging, and print-to-PDF (one page per slide). Load it with a plain `<script src="deck-stage.js"></script>` — it is vanilla JS, not JSX.

## Type & spacing constants

Define `TYPE_SCALE` and `SPACING` constants before writing any slide:
```js
// At 1920×1080
TYPE_SCALE = { title: 64, subtitle: 44, body: 34, small: 28 }
SPACING = { paddingTop: 100, paddingBottom: 80, paddingX: 100, titleGap: 52, itemGap: 28 }
// At 1280×720, scale by ~0.67
```
Reference these everywhere — every fontSize uses TYPE_SCALE, every padding/gap uses SPACING. No ad-hoc pixel values. Web defaults (14–16px body, 48–72px padding) are too small for slides.

Use large type sizes (at least 48px for titles). When the user asks for a specific font size, assume they mean **points** — convert with `px = pt × 1.333`. So "36pt titles" → set ~48px in CSS.

## Images

View images and decide how they can best be displayed. Full-bleed images can be aspect-filled; screenshots and diagrams must be aspect-fit and rarely overlaid; transparent or aspect-fit images should be set against a contrasting background. When putting text on top of images, use cards, protection gradients, or blurs depending on what the brand typically does.

## Visual style

Use smooth transitions between slides. Style with a clean, professional look — generous whitespace, strong typography, cohesive color palette. Pull in graphical elements liberally — prefer images given by the user, or any relevant brand assets or icons you can find.

Do not use emoji or self-drawn assets unless asked. Use icons from the design system or brand, or images provided by the user.

Aim for visual variety: full-image slides, different background colors, large numbers/figures, quotes, tables, and textual slides. Aim for visual balance; avoid top-aligned walls of text or mostly-empty slides.

CRITICAL: AVOID PUTTING TOO MUCH TEXT ON SLIDES. In your plan, discuss which parts of the story would be best as tables, diagrams, quotes, or images.

Parallelism is important: section header slides should look the same; repeated textual elements should be in the same position.

The deck-stage component absolutely positions every slotted child — do NOT set position/inset/width/height on the slide `<section>` elements yourself.

## Slide writing guidelines

The titles of a slide deck alone should tell the overall story. Two title structures:
- Short textbook-title-style, all capitalized (e.g., "Market Research", "Engagement Overview")
- Action titles — short phrases (e.g., "Asia is our largest market…", "…but Eastern Europe has the highest growth potential")

Pick one style and stick with it.

**Avoid these Claude-isms that give away AI-generated decks:**
- Titles that "deliver the verdict," overdramatize, create fake tension ("It's not X. It's Y."), use strong imperatives, or sound like the speaker's punchline
- Dramatic suspense, faux-insight, heavy-handed reframing
- Titles like "The magic moment"

Titles should INTRODUCE the slide, not punch the conclusion.

## Planning steps

1. Ask questions if relevant.
2. Write out the full title sequence. Choose ONE grammatical style and write every title in that style. Read them back — could a reader follow the story from titles alone?
3. Define TYPE_SCALE and SPACING constants.
4. Build the slides, giving each the attention it deserves for layout, copy, and tone. Each slide should stand alone.

## Verification

During review, check screenshots against slide composition rules — not web-layout instincts. `alignItems: 'flex-start'` with open space in the bottom third is CORRECT slide composition. Content sitting in the top 2/3 with breathing room below is intentional — resist the urge to center it. Verify: font sizes match TYPE_SCALE, frame padding matches SPACING, title parallelism across slides, no accent-border cards or takeaway boxes.
