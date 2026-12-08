---
name: cinematic-scroll-sites
description: Build "websites in 2027"-style cinematic scroll sites, where one continuous camera journey (AI-generated video, a procedural canvas scene, or the user's own footage) scrubs frame by frame as you scroll, with pinned chapters, huge display type, blur and mask reveals, HUD readouts, a progress rail, a hover showroom and a spec sheet. Use when the user asks for a cinematic, scroll-driven, scrollytelling, Apple-style, award-style, "Awwwards", luxury, product-reveal or "scroll-scrubbed video" website, landing page or portfolio, or wants a site like the car / energy-drink / watch / logistics / "Pear" reels. Works in plain HTML, Next.js/React, Astro and Vue. Do NOT use for dashboards or app UIs.
---

# Cinematic Scroll Sites

The sites in the "Websites in 2027" reels all use one trick, and it isn't WebGL wizardry.
**One subject travels through one continuous camera move, exported as a frame sequence and drawn
to a `<canvas>` at the frame that matches scroll position.** Everything else (giant type,
blurred statements, small counters, a progress rail) is HTML laid over it and driven by the same
scroll value. This skill packages the engine (5 KB minified, zero dependencies), the footage pipeline, the
design system and the story method.

What makes these sites look expensive, in order of impact:
1. **One continuous journey.** Each chapter is a different place *on the same camera path*, not a slideshow.
2. **Photographic, dark, high-contrast footage** with negative space for the type.
3. **Scale contrast.** 12rem display caps next to 11px mono labels.
4. **Restraint.** One accent colour, two font families, one effect per chapter.

## Step 0 — ask the footage route (always, before anything else)

Use `AskUserQuestion` (or plain questions where that tool doesn't exist). Explain each option in
one line and recommend A when the user wants the reel look:

| Route | What it is | Cost | Best for |
|---|---|---|---|
| **A · AI video** | You write a continuous shot list plus prompts. The user generates the clips in Veo / Gemini / Kling / Runway / Seedance / Sora, **or** you call the Gemini API with their key under a strict attempt budget. | Their credits | The photoreal reel look |
| **B · Procedural** | A canvas scene drawn from scroll progress (`registerScene`). No assets. | Free | Abstract or tech brands, prototypes, "make it work today" |
| **C · Own footage** | The user's drone, product or 3D renders, cleaned and stabilised with ffmpeg. | Free | Real products, real places, existing brand video |

Also ask, in the same question set if possible: the subject, the one CTA, and 4–6 things the
site must say. If answers are missing, pick sensible defaults and say what you picked. Don't stall.

**Money rule (route A):** never generate more clips than the user approved. Say the number
before starting, use `scripts/generate-video.py` (one attempt per clip, enforced by lock files),
and never retry without a fresh yes.

## Step 1 — the story (write it before any code)

Write a **journey table**: seconds of footage → place on the camera path → chapter → copy.
Templates by industry, plus the prompt formula, are in `references/story-and-prompts.md`.

```
0–10s   high aerial, city at night        HERO       "Drive the Dubai night."
10–20s  descend to street, follow car     PROOF      "At your door in sixty minutes."
20–24s  (hold, dim)                       STATEMENT  "We don't rent cars. We hand you the city."
24–34s  into the showroom, hero product   SHOWROOM   (switch to HTML showroom section)
34–44s  pull back to dawn                 FINALE     CTA
```

Rules: 4–6 chapters · 40–60 s total footage · each chapter ≤ 2 lines of display type plus ≤ 2 short
paragraphs · numbers beat adjectives ("1,000+ calls a day" not "scalable") · one statement beat
in the middle using `fx-blur`.

## Step 2 — footage → frames

Route A: `references/route-a-ai-video.md` · Route B: `references/route-b-procedural.md` ·
Route C: `references/route-c-own-footage.md`. Then, for A and C:

```bash
scripts/last-frame.sh clip3.mp4 clip3-last.jpg            # start image for the next clip (seamless chain)
scripts/join-clips.sh a.mp4 clip1.mp4 clip2.mp4           # continuous clips: hard cut
scripts/join-clips.sh journey.mp4 --fade 1.2 a.mp4 clip3.mp4  # scene change: crossfade
scripts/upscale.sh journey.mp4 journey-2x.mp4               # 720p AI video → 2560 px, local Real-ESRGAN, ~2 min
scripts/extract-frames.sh journey-2x.mp4 public/frames 12 2560 1280  # → d/ m/ poster manifest.json
```

Always upscale AI footage (it is 720p): scrubbed frames are seen as stills, so softness shows. If
Real-ESRGAN can't be installed, skip it and use the default widths; say so to the user.

Then **look at the footage** before writing copy: make a contact sheet
(`ffmpeg -i journey.mp4 -vf "fps=0.5,scale=320:-1,tile=5x5" -frames:v 1 sheet.jpg`) and map
seconds to scroll progress: `p = second / total`. Chapter `data-from`/`data-to` come from this map.

## Step 3 — build

Copy `assets/template/` into the project. It is a complete, working page: the engine, CSS,
`site.css` design system, `index.html` with every section type, and `scenes/descent.js`.
It runs as-is with route B (`python3 -m http.server` in that folder).

- **Engine contract** (markup, data attributes, CSS vars, React/Next/Astro/Vue mounting):
  `references/engine.md`.
- **Design system** (type pairings, palettes per mood, chapter layouts, effect classes, HUD,
  showroom, spec sheet, copy rules): `references/design-system.md`.
- **What each reference site does and which pattern to borrow**: `references/reference-sites.md`.

Section order that works: **Stage** (3–5 chapters) → **Showroom** (hover list + featured panel) →
**Spec sheet** (hairline rows) → **Finale stage** (a second short stage on the journey's last shot,
using `data-start`) with the CTA.

In an existing framework app, mount it as its own route and leave the rest of the site alone
(see `references/engine.md#nextjs`). If the user wants both designs, add a two-option
"Classic / Cinematic" toggle that links between them.

## Step 4 — verify (don't skip; this is where it goes from "works" to "looks like the reel")

```bash
node scripts/shoot.mjs http://localhost:3000/ shots/desk 1440 900
node scripts/shoot.mjs http://localhost:3000/ shots/phone 390 844
node scripts/shoot.mjs http://localhost:3000/ shots/rm 1440 900 --reduce
node scripts/record.mjs http://localhost:3000/ demo.mp4 30   # optional: smooth 1080p scroll-through to share
```

Open the screenshots and check every one: type legible over footage (add or move the
`.cs-veil`), no copy over the subject, HUD not colliding with fixed widgets, one chapter visible
at a time in reduced motion, no horizontal overflow, zero console errors. Fix, then shoot again.
The checklist is in `references/performance-a11y.md`.

## Non-negotiables

- Real text in the DOM, never text baked into footage. Footage prompts always say "no text".
- `prefers-reduced-motion`: the engine cuts between chapter poster frames instead of scrubbing. Keep it.
- Keyboard: links in chapters stay focusable; the engine scrolls the story to the focused chapter.
- Frame budget: ≤ 700 frames, desktop ≤ 30 MB, mobile set ≤ 15 MB, loaded coarse to fine.
- Procedural scenes are pure functions of `p`: same scroll position, same picture.
- Don't copy a reference site's brand, name or footage. Borrow the structure and craft.
