---
name: video-art-direction
description: Art-direct a complete motion video — both visual identity (typography, color, composition, atmosphere) and motion (easing, pacing, entrances, signature techniques). Combines frontend-design aesthetic direction with motion-video-pro's 5 motion profiles into an integrated workflow. Use when creating a video that needs a deliberate, memorable visual + motion identity — not a generic template. Best for brand films, premium product demos, launch videos, or any piece where "someone clearly directed this."
user-invocable: true
---

Art-direct a complete motion video. This skill sits on top of two others:

- **`frontend-design`** — directs the static aesthetic (typography, color, composition, atmosphere, anti-patterns)
- **`motion-video-pro`** — directs the motion (5 aesthetic profiles with easing, pacing, entrances, signatures)

When neither the visual identity nor the motion language exists yet — and the piece needs to feel deliberate end-to-end — start here. This skill's job is to make the two layers reinforce each other so the piece has one coherent voice, not two.

---

## The Core Problem This Solves

Most motion videos fail at one of three levels:

1. **Flat visual identity** — good motion dressed on generic fonts, default colors, predictable layouts. The animation is fine but the frame itself is boring.
2. **Motion that contradicts the identity** — brutalist typography with bouncy cartoon easing; museum-grade layout with flash-cut transitions. Two voices talking past each other.
3. **Everything correct, nothing memorable** — pretty fonts, correct easing, no distinctive choice anyone will remember.

This skill forces you to make three aligned decisions before keyframing: a **tone**, a **motion profile**, and a **signature device**. The rest of the piece follows from those three.

---

## Workflow

### Stage 1 — Aesthetic Direction (the "look")

Commit to a **bold tone** before any visual choice. Pick an extreme:

- Brutally minimal
- Maximalist chaos
- Retro-futuristic
- Organic/natural
- Luxury/refined
- Playful/toy-like
- Editorial/magazine
- Brutalist/raw
- Art deco/geometric
- Soft/pastel
- Industrial/utilitarian
- Swiss/museum
- Cinematic/atmospheric
- Technical/engineering-manual

Intentionality > intensity. Bold maximalism and refined minimalism both work — the key is committing to one and executing with precision.

**Answer before proceeding:**
- **Purpose** — what problem does this video solve? Who watches it?
- **Tone** — which extreme (from above or your own)?
- **Differentiation** — what's the ONE thing someone will remember 10 seconds after watching?

### Stage 2 — Motion Profile (the "feel")

Pick one of the 5 motion profiles from `motion-video-pro`:

1. **Editorial Explainer** — calm, opacity-driven, hard cuts, long holds. (Stripe/Chatbase)
2. **Brand Film** — museum-grade, scale contrast, draw-on construction. (OpenAI)
3. **Cinematic Product** — macro UI crops, gradient orbs, branded loading. (Base44/Goose)
4. **Kinetic Shape System** — nested apertures, color-zone switching. (Aizal)
5. **Cursor-Narrative** — oversized branded cursor, selection language. (Wonder)

The profile determines easing, transitions, pacing, and signature motion beats. See `motion-video-pro` for full profile specs.

### Stage 3 — Alignment

Not every tone × profile combination works. See the **Alignment Matrix** below before locking. Then make integrated choices:

- Typography that reads well at your motion speeds
- Color palette that survives motion blur, cross-fades, and hue cycles
- Composition that supports your camera logic (parallax, scale push-in, tilt)
- Background atmosphere that can carry ambient motion without competing

---

## Stage 1 Detail — Aesthetic Direction

### Typography

**Avoid:** Inter, Roboto, Arial, Helvetica Neue, Space Grotesk, system fonts. These converge on identical-looking AI slop across generations.

**Pair a distinctive display font with a refined body font.** Examples that work:

- **Editorial tones** → Tiempos Headline + Söhne, GT Sectra + Inter Tight, Financier Display + Untitled Sans
- **Brutalist/raw** → Neue Haas Grotesk + Monument Grotesk, PP Mori + JetBrains Mono
- **Swiss/museum** → Neue Haas Unica + GT America Mono, ABC Diatype + Monument Grotesk
- **Retro/techno** → PP Neue Machina + IBM Plex Mono, Basement Grotesque + Söhne Mono
- **Luxury/refined** → Canela Deck + Söhne, GT Super Display + GT Super Text
- **Playful/toy** → Migra + Duplicate Sans, PP Editorial New + GT Maru
- **Technical/engineering** → Untitled Sans + Berkeley Mono, Neue Haas Unica + JetBrains Mono

If you don't have access to premium fonts, free alternatives with character:
- EB Garamond, Fraunces, Instrument Serif (editorial)
- Bricolage Grotesque, PP Neue Montreal (modern)
- IBM Plex Mono, JetBrains Mono, Geist Mono (technical)
- Redaction, Shadows Into Light (characterful)

**Scale contrast is a weapon.** 10px label next to 200px headline is the brand-film signature. Don't be afraid of extremes.

### Color & Theme

**Dominant + sharp accent > evenly distributed palette.** One color owns 60%+ of the frame; one accent punches 5–10%; everything else is neutral support.

**Avoid:** purple gradient on white (instant AI-slop). Neon on dark (cliched cyberpunk). Every primary at 50% saturation (timid palette).

**Commit to a base register:**

- **High-key matte** — `#f7f7f4`, `#fbfaf6`, `#f6f5f2` with warm undertone. Reads premium, calm.
- **True white** — `#ffffff`, `#f8f8f7`. Reads museum, editorial.
- **Textured dark** — `#070707`, `#111111` with subtle noise/grain. Reads cinematic, confident.
- **Color-zone** — three registers signaling narrative mode (e.g., white=brand, blue=product, yellow=AI).
- **Pastel atmospheric** — soft pinks, lavenders, pale blues as a gradient wash. Signals AI/magic/dream.

**Discipline accent color.** If you're picking purple as the accent, restrict it to exactly ONE role (cursor, send button, selection outline) — not everything that needs emphasis. Plastered accent = no accent.

**CSS variables are non-negotiable.** Token the palette, use semantic names (`--accent-interaction`, `--surface-raised`, `--text-muted`).

### Spatial Composition

**Pick a layout strategy, not just a grid.** Options:

- **Asymmetric left-weighted** — content anchored to left third, negative space right. Editorial magazine feel.
- **Centered + cropped** — subject dead center, edges crop aggressively. Brand-film signature.
- **Grid-breaking overlap** — elements deliberately overlap or extend beyond container edges. Maximalist.
- **4-quadrant symmetry** — icons/elements in NW/NE/SW/SE around central anchor. Square-format brand diagrams.
- **Diagonal flow** — elements cascade diagonally across frame. Kinetic, energetic.
- **Micro-in-macro** — tiny labels or details inside vast negative space. Museum/technical-manual.
- **Stacked layers** — foreground card + offset bg cards + ambient elements, implied depth. Cinematic product.

**Generous negative space OR controlled density.** Never the timid middle. 70–90% negative space for brand film; edge-to-edge density for kinetic shape.

### Backgrounds & Visual Details

**Solid color backgrounds are a last resort.** Create atmosphere and depth:

- **Gradient meshes** — soft multi-color gradients (3–5 stops), slow ambient drift
- **Noise/grain overlay** — 2–5% opacity noise breaks digital sterility, signals premium
- **Geometric patterns** — dot grids, isometric lines, cross-hatches at low opacity
- **Layered transparencies** — 2–3 glass/blur layers with subtle offset
- **Dramatic shadows** — long, soft, directional shadows (not symmetric drop shadows)
- **Decorative borders** — stroke borders with live numeric annotations (engineering aesthetic)
- **Custom cursors** — branded, oversized, with shadow (when Cursor-Narrative profile)
- **Film grain** — subtle texture over gradients (Cinematic Product profile)
- **Construction guides** — visible baseline grids, measurement marks (Brand Film profile)

**One atmospheric device maximum** — don't stack mesh + grain + geometric pattern. Pick one and commit.

### Anti-Patterns (Always Avoid)

- Purple gradient on white background
- Inter, Roboto, Arial, Helvetica, system fonts for display
- Space Grotesk for everything (current AI-slop favorite)
- Symmetric drop shadows under every card
- Neon-on-black "cyberpunk" default
- Every CTA in the same shade of SaaS blue
- Dashed-line container outlines for "layout"
- Generic stock spinners, emojis, sticker decorations
- Three-column feature grid with icon + title + body
- Bento-box layouts without a reason
- Safe color palettes with every primary at the same saturation

---

## Stage 2 Detail — Motion Profile (Summary)

Full specs in `motion-video-pro`. This is the quick-reference for art direction decisions.

### Profile 1 — Editorial Explainer

- **Motion language:** Calm, opacity-driven, hard cuts, long holds
- **Signature:** Chaos bubbles intro, chat simulations, per-word fades, kinetic marquee bumpers
- **Pairs well with:** Editorial/magazine, soft/pastel, high-key matte
- **Pairs poorly with:** Brutalist, maximalist-chaos

### Profile 2 — Brand Film

- **Motion language:** Swiss/museum, scale-contrast, slow drifts, draw-on construction
- **Signature:** 10px labels next to full-frame letterforms, construction grids, density-as-punctuation
- **Pairs well with:** Swiss/museum, technical/engineering, brutalist-minimal, luxury/refined
- **Pairs poorly with:** Playful/toy, retro-futuristic

### Profile 3 — Cinematic Product

- **Motion language:** Quietly premium, macro push-ins, ambient drift, branded loading beats
- **Signature:** Oversized UI crops, gradient orbs, dawn/sunrise gradient, "Goosing..." / "Wondering..."
- **Pairs well with:** Luxury/refined, soft/pastel, cinematic/atmospheric, editorial
- **Pairs poorly with:** Brutalist/raw, art-deco/geometric

### Profile 4 — Kinetic Shape System

- **Motion language:** Energetic, shape-driven, color-zone narrative switching
- **Signature:** Nested apertures, oversized cropped typography, aperture-through transitions
- **Pairs well with:** Art-deco/geometric, playful/toy, retro-futuristic, editorial
- **Pairs poorly with:** Luxury/refined, swiss/museum, organic/natural

### Profile 5 — Cursor-Narrative

- **Motion language:** Reactive, action-motivated, branded cursor as protagonist
- **Signature:** Oversized cursor, selection outlines, keycap overlays, cut-on-click
- **Pairs well with:** Luxury/refined, editorial, soft/pastel, cinematic
- **Pairs poorly with:** Brutalist/raw, maximalist-chaos

---

## Stage 3 — Alignment Matrix

Not every combination works. Check your tone × profile pairing here:

|  | Editorial Explainer | Brand Film | Cinematic Product | Kinetic Shape | Cursor-Narrative |
|---|---|---|---|---|---|
| Brutally minimal | ✓ | ✓✓ | ✓ | — | ✓ |
| Maximalist chaos | ✓ | ✗ | — | ✓✓ | — |
| Retro-futuristic | — | ✗ | ✓ | ✓✓ | ✓ |
| Organic/natural | ✓ | ✓ | ✓✓ | ✗ | ✓ |
| Luxury/refined | ✓ | ✓✓ | ✓✓ | — | ✓✓ |
| Playful/toy | — | ✗ | — | ✓✓ | — |
| Editorial/magazine | ✓✓ | ✓✓ | ✓ | ✓ | ✓ |
| Brutalist/raw | ✓ | ✓ | ✗ | ✓ | ✗ |
| Art deco/geometric | ✓ | ✓ | — | ✓✓ | — |
| Soft/pastel | ✓✓ | — | ✓✓ | ✓ | ✓✓ |
| Industrial/utilitarian | ✓ | ✓✓ | ✓ | ✓ | ✓ |
| Swiss/museum | — | ✓✓ | — | ✓ | — |
| Cinematic/atmospheric | — | ✓ | ✓✓ | ✓ | ✓✓ |
| Technical/engineering | ✓ | ✓✓ | ✓ | — | ✓ |

Legend: ✓✓ strong match, ✓ works, — neutral/risky, ✗ avoid

---

## Integrated Choices — How Visual × Motion Reinforce

The real craft is making visual and motion choices amplify each other. Specific integrations:

### Typography × Motion

- **Per-word opacity fade** reads best with tight, modern sans (Söhne, Untitled Sans, Neue Haas Grotesk). Serif with per-word fade looks sluggish.
- **Per-character scramble** needs a display font with strong vertical stems (Migra, GT Super, Canela Deck). Monospace characters scramble chaotically and unevenly.
- **Scale contrast** (10px next to 200px) needs a font with a wide optical range — pick a family with both text and display cuts (GT Super, Tiempos, Financier).
- **Typewriter reveals** need monospace or mono-adjacent (JetBrains Mono, Berkeley Mono, IBM Plex Mono). Proportional typewriter looks broken.
- **Draw-on construction** (Brand Film) works with geometric sans (Neue Haas Unica, GT America). Humanist sans fight the engineering grid.

### Color × Motion

- **Hue-cycling border** only works on solid accent colors with ≥70% saturation. Pastels wash out during cycle.
- **Brand-gradient cross-fade** (channel switcher) needs 4+ distinct brand gradients pre-defined. If you only have 2 colors, don't build this scene.
- **Dawn/sunrise breath** requires 3+ colors that blend smoothly — pink → lavender → pale blue → warm white. Cold monochrome palettes can't do this scene.
- **Color-zone narrative switching** (white → blue → yellow) needs colors with equivalent visual weight — a pale yellow fights a saturated blue.
- **Textured dark end card** needs grain overlay at 2–4% — pure #000 reads cheap against the rest of the piece.

### Composition × Motion

- **Centered + cropped** layouts support macro push-ins (Cinematic Product) — the centered subject becomes the zoom target.
- **Asymmetric left-weighted** supports breathing pans — text on left, UI card on right, slight card drift left as text builds.
- **4-quadrant symmetry** supports icon orbit + ambient float — each quadrant icon gets a phase offset.
- **Grid-breaking overlap** supports aperture-through transitions — the overlap IS the transition anchor.
- **Stacked layers** support parallax scroll and push-in depth effects.
- **Micro-in-macro** requires the scale contrast motion (Brand Film) — one without the other is confusing.

### Backgrounds × Motion

- **Gradient mesh** supports ambient drift and slow gradient pans. It does NOT support hard cuts well (background discontinuities jar).
- **Noise/grain** survives all motion registers — add it to anything premium.
- **Geometric pattern grid** supports per-element reveals (grid cells light up). Avoid during heavy camera movement (moire patterns).
- **Construction guides** are static — they belong in Brand Film scenes, not Cursor-Narrative.
- **Custom cursors** are a motion-direction choice AND a visual-identity choice — they need to match both layers.

---

## Full Art Direction Brief Template

Fill this out before keyframing. Share with the user for alignment.

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
VIDEO ART DIRECTION BRIEF
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

PROJECT
• Name:
• Duration target:
• Aspect ratio: 16:9 / 9:16 / 1:1
• Distribution: (web autoplay / social / keynote / OOH)

PURPOSE
• Problem the video solves:
• Primary viewer:
• Viewer takeaway in 10 seconds:

AESTHETIC DIRECTION (Stage 1)
• Tone (pick one):
• Reference pieces (links or names):
• Differentiation — the ONE thing remembered:

VISUAL IDENTITY
• Display font:
• Body font:
• Base color:
• Accent color (with its disciplined role):
• Supporting colors:
• Composition strategy:
• Background atmosphere:

MOTION PROFILE (Stage 2)
• Profile chosen:
• Reason (why this profile vs. others):
• Signature motion device (the ONE recurring technique):

ALIGNMENT (Stage 3)
• Tone × profile match from matrix:
• Typography × motion pairing note:
• Color × motion pairing note:
• Composition × motion pairing note:

SCENE LIST (high level)
1.
2.
3.
4.
5.

ANTI-PATTERNS TO AVOID FOR THIS PIECE
•
•
•
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## Combined Replication Checklist

### Aesthetic (before keyframing)

1. Tone locked in and extreme, not safe middle?
2. Typography pair — display + body — avoids Inter/Roboto/Space Grotesk?
3. Color palette has dominant + disciplined accent, not evenly distributed?
4. Composition strategy chosen deliberately, not default three-column?
5. Background has atmospheric device (mesh/grain/pattern), not flat solid?
6. Differentiation answerable in one sentence?

### Motion (during keyframing)

7. Motion profile selected and matches tone (check matrix)?
8. Easing follows profile defaults, never bounce on text?
9. Each scene holds ≥1.5s after last element lands?
10. Breath beat present before final scene?
11. One signature motion device recurs across the piece?
12. Loading states branded, not generic spinners?
13. Video ends on held composed frame, not fade-out?

### Integration (before shipping)

14. Font choice reads well at the motion speeds used?
15. Accent color appears in both static and motion roles consistently?
16. Composition supports the camera logic (not fighting it)?
17. Background atmosphere coexists with ambient motion without competing?
18. Reads intact muted — no voiceover dependency?
19. If a viewer can't name the signature device in one sentence, it's not memorable enough?

---

## When to Skip This Skill

- Quick SaaS explainer with no brand yet → `explainer-video` is enough
- Pure motion tweaking on an existing style → `motion-video-pro` is enough
- Static UI/page design with no motion → `frontend-design` is enough
- Existing brand system governs the look → direct to the brand guidelines, use `motion-video-pro` for motion layer only

Use this skill when **the whole piece needs to be art-directed from scratch** — visual and motion in lockstep.
