---
name: create-design-system
description: Build a comprehensive design system for a brand or product — covers colors, typography, spacing, assets, brand guidelines, UI kit components, and slide templates. Use when the user wants to document or scaffold a full design system from a codebase, Figma, or brand materials.
user-invocable: true
---

Design systems are folders on the file system containing typography guidelines, colors, assets, brand style and tone guides, CSS styles, and React recreations of UIs, decks, etc. They give design agents the ability to create designs against a company's existing products, and create assets using that company's brand. Design systems should contain real visual assets (logos, brand illustrations, etc), low-level visual foundations (e.g. typography specifics; color system, shadow, border, spacing systems) and also high-level visual ELEMENTS (buttons, full screens) within UI kits.

## Steps

Create a todo list with the tasks below, then follow it:

1. **Explore** provided assets and materials for high-level context: products represented, codebase, Figma, etc. Read each asset and see what they do. Find product copy; examine core screens; find any design system definitions.
2. **README.md** — write high-level understanding of the company/product context. Mention sources (full Figma links, codebase paths). Do not assume the reader has access.
3. **set_project_title** with a short name derived from the brand/product (e.g. "Acme Design System").
4. **Slide decks** (if attached) — use repl tool to extract key assets + text, write to disk.
5. **colors_and_type.css** — CSS vars for base type + color styles (fg1, fg2, serif-display, etc) and semantic CSS vars (h1, h2, code, p). Copy any webfonts or TTFs into `fonts/`.
6. **CONTENT FUNDAMENTALS** section in README.md — tone, casing, I vs you, emoji use, vibe, specific examples.
7. **VISUAL FOUNDATIONS** section in README.md — colors, type, spacing, backgrounds, animation (easing, fades, bounces?), hover states, press states, borders, shadows, transparency/blur, imagery color vibe, corner radii, card styles, etc. Answer ALL these questions.
8. **Missing fonts** — find nearest match on Google Fonts, flag substitution to user, ask for updated font files.
9. **Preview cards** in `preview/` — target ~700×150px each (400px max). Split at sub-concept level: separate cards for primary/neutral/semantic colors; display/body/mono type; spacing tokens; one card per component state cluster. Typical system: 12–20+ cards. Skip titles inside the card — asset name renders outside. Register each batch via `register_assets` with `viewport {width: 700, height: <estimate>}`, a one-line subtitle, and a `group` tag. Groups: "Type", "Colors", "Spacing", "Components", "Brand".
10. **Assets** — copy logos, icons, visual assets into `assets/`. Update README.md with ICONOGRAPHY section. Copy icon font/sprite/SVGs from codebase first; otherwise use CDN; otherwise flag substitution. Never draw your own SVGs or generate images.
11. **UI Kits** in `ui_kits/<product>/{README.md, index.html, Component1.jsx, …}`:
    - 3–5 core screens per product as click-thru prototypes
    - Pixel-perfect recreations from codebase/Figma — not inventions
    - Interactive index.html showing typical product flow
    - Register each kit's index.html via `register_assets` with `viewport {width: <kit design width>, height: <above-fold height>}`
12. **Slides** (if slide template given) — create in `slides/{index.html, TitleSlide.jsx, ComparisonSlide.jsx, BigQuoteSlide.jsx, …}`. Register each HTML via `register_assets` with `viewport {width: 1280, height: 720}`.
13. **README.md index** — short manifest pointing to all other files and UI kits.
14. **SKILL.md** — see below.

## SKILL.md format

```
---
name: {brand}-design
description: Use this skill to generate well-branded interfaces and assets for {brand}, either for production or throwaway prototypes/mocks/etc. Contains essential design guidelines, colors, type, fonts, assets, and UI kit components for prototyping.
user-invocable: true
---

Read the README.md file within this skill, and explore the other available files.
If creating visual artifacts (slides, mocks, throwaway prototypes, etc), copy assets out and create static HTML files for the user to view. If working on production code, you can copy assets and read the rules here to become an expert in designing with this brand.
If the user invokes this skill without any other guidance, ask them what they want to build or design, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.
```

## Guidance
- Run independently without stopping unless there's a crucial blocker (e.g. lack of Figma access; missing codebase).
- CRITICAL: Do not recreate UIs from screenshots alone — use the codebase or Figma as source of truth.
- Avoid these visual motifs unless confirmed in codebase/Figma: bluish-purple gradients, emoji cards, cards with colored left-border only.
- Avoid reading SVGs — just copy them and reference them.
- When using Figma, use get-design-context to understand the design system. Make sure to expand variables and child components.
- Create files in the ROOT of the project unless asked otherwise.
- Stop if key resources are inaccessible — never complete a design system without access to all provided resources.
- Remind the user to set File type to "Design System" in the Share menu so others in their org can view it.
