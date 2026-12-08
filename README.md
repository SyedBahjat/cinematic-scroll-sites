# cinematic-scroll-sites

**A Claude Code skill that builds Apple-style cinematic scroll websites: one continuous camera
journey scrubs frame by frame as you scroll.** Scroll-driven video, scrollytelling chapters with huge
display type, blur and mask reveals, HUD readouts, a hover showroom and a spec sheet, the
"websites in 2027" look from the viral reels. The footage comes from AI video (Veo, Gemini, Kling,
Runway), a procedural canvas scene, or your own clips. The engine is 5 KB with zero dependencies,
for plain HTML, Next.js, React, Astro or Vue.

[![Claude Code skill](https://img.shields.io/badge/Claude_Code-skill-d97757)](#install)
[![Agent Skills SKILL.md](https://img.shields.io/badge/Agent_Skills-SKILL.md-555)](SKILL.md)
[![Zero dependencies](https://img.shields.io/badge/engine-5_KB,_0_deps-2ea44f)](assets/template/cinematic-scroll.js)
[![MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

[![Scrolling through a site built with this skill: a night aerial of Lahore dives into a server hall, a glowing chip and a floating phone, while huge chapter titles fade in](docs/demo.webp)](https://github.com/SyedBahjat/cinematic-scroll-sites/releases/download/v1.0.0/cinematic-scroll-demo-1080p.mp4)

<p align="center"><b><a href="https://github.com/SyedBahjat/cinematic-scroll-sites/releases/download/v1.0.0/cinematic-scroll-demo-1080p.mp4">▶ Watch the full 30 s demo in 1080p</a></b> · live: <a href="https://muhammadbahjat.com/cinematic">muhammadbahjat.com/cinematic</a><br>
<sub>If it saves you a week of scroll-animation work, a ⭐ helps other people find it.</sub></p>

| | |
|---|---|
| ![Voice AI chapter over a server hall](docs/demo-voice.jpg) | ![Statement beat blurring into focus](docs/demo-statement.jpg) |
| ![Shipped chapter: a phone floating in a dark showroom](docs/demo-shipped.jpg) | ![HTML showroom: hover a project, the panel swaps](docs/demo-showroom.jpg) |

<sub>The demo is a real portfolio built with this skill. The footage (night city → server hall →
chip → phone showroom → dawn) is 50 s of AI video, generated from the prompts the skill writes, then
scrubbed as 586 WebP frames.</sub>

## What Claude does with it

1. **Asks how you want the footage made**, then goes all the way with your choice:
   - **A · AI video.** Claude writes a continuous shot list and one prompt per clip (Veo, Gemini,
     Kling, Runway, Seedance, Sora). You generate the clips, or Claude calls the Gemini API with
     your key under a hard attempt budget (one paid call per clip, enforced by lock files).
   - **B · Procedural.** No footage, no cost. A canvas scene is drawn from scroll position
     (a night-city flyover is included).
   - **C · Your own footage.** Drone, product turntable or 3D renders, cleaned up with ffmpeg recipes.
2. **Writes the story first**: a journey table mapping seconds of footage to chapters and copy.
3. **Builds the site** from a complete template (plain HTML, or mounted as a route in
   Next.js / React / Astro / Vue).
4. **Verifies it like a designer would**: screenshots at desktop, phone and reduced-motion sizes,
   reviewed and fixed until the type, HUD and footage sit right.

## Install

**Claude Code** (personal skill, available in every project):
```bash
git clone https://github.com/SyedBahjat/cinematic-scroll-sites ~/.claude/skills/cinematic-scroll-sites
```
Or per project: clone into `.claude/skills/cinematic-scroll-sites` inside the repo.

**Claude.ai / Claude Desktop:** download this repo as a ZIP and upload it under
*Settings → Capabilities → Skills*.

**Other agents** (Codex, Cursor, Gemini CLI…): point the agent at `SKILL.md`, e.g. add
"For cinematic or scroll-driven sites, follow `path/to/cinematic-scroll-sites/SKILL.md`" to your
`AGENTS.md`.

Then ask for it in plain words:
> Build me a cinematic scroll website for my coffee roastery, like those "websites in 2027" reels.

> Turn my portfolio into a scroll-scrubbed cinematic page and keep the old design behind a toggle.

> Make a product reveal page for our headphones where the camera flies inside them as you scroll.

## Requirements
- `ffmpeg` (frames). If your ffmpeg has no WebP encoder, `cwebp` is used, and JPEG as a last resort.
- Node + Playwright for the verification screenshots (`npm i -D playwright && npx playwright install chromium`).
- Route A via API: a Gemini API key with access to a video model (`gemini-omni-*` or Veo).

## What's inside
```
SKILL.md                          the workflow Claude follows
references/
  reference-sites.md              the five reference sites decoded, pattern → implementation map
  story-and-prompts.md            journey method, prompt formula, prompt sets by industry
  route-a-ai-video.md             generating footage, budget rules, fixing clips
  route-b-procedural.md           writing scroll-driven canvas scenes
  route-c-own-footage.md          trimming, stabilising, grading, Ken Burns stills
  engine.md                       markup contract, JS API, Next.js/React/Astro/Vue mounting
  design-system.md                palettes per mood, type scale, layouts, HUD, showroom, states
  performance-a11y.md             budgets, verification checklist, tests to leave behind
scripts/
  generate-video.py               one guarded Gemini video generation (never spends twice)
  last-frame.sh                   last frame of a clip → start image of the next (seamless chain)
  join-clips.sh                   join clips: hard cut or crossfade
  upscale.sh                      2x AI upscale (Real-ESRGAN, local) so 720p AI video stays crisp
  extract-frames.sh               video → desktop and mobile WebP frame sets + manifest
  shoot.mjs                       Playwright screenshots through every stage and section
  record.mjs                      smooth 1080p scroll-through video of the finished site
assets/template/                  complete working page: engine, CSS, design system, route B scene
```

Try the template right now (route B, no footage needed):
```bash
cd assets/template && python3 -m http.server 8000   # open http://localhost:8000
```

![Template running route B: a procedural night-city flyover](docs/template-route-b.jpg)

## How the engine works
A tall `<section>` holds a sticky full-viewport `<canvas>`. Scroll position becomes progress
`p ∈ [0,1]`, which is smoothed with a little inertia and mapped to a frame index. Frames load
coarse to fine (every 32nd frame first), so scrubbing works almost immediately. Chapters are absolutely
stacked `<article>`s that receive `--cp`, `--in` and `--out` CSS variables, and all motion is CSS
(`transform`, `opacity`, `filter`, `clip-path`). Reduced motion cuts between chapter stills instead of
scrubbing, and keyboard focus scrolls the story to the focused chapter.

## FAQ

**How do I make an Apple-style scroll video website?** Install the skill and ask Claude for one.
It plans the camera journey, gets the footage (AI video, procedural or yours), upscales it, turns it
into a WebP image sequence and builds the page with a scroll-scrubbed canvas, the same technique
Apple product pages use.

**Is this GSAP ScrollTrigger?** No. It replaces the usual GSAP ScrollTrigger image-sequence setup
with a 5 KB dependency-free engine: coarse-to-fine frame loading, inertia, pinned chapters driven by
CSS variables, mobile frame sets and reduced-motion support built in. GSAP still works alongside it.

**Do I need to pay for AI video?** No. Route B draws the journey procedurally on a canvas, and
route C uses your own footage. With route A, Claude writes the prompts and you choose whether it
calls the API (one paid attempt per clip, never retried automatically).

**Does it work with Cursor, Codex or Gemini CLI?** Yes. It's a standard `SKILL.md`; see
[Install](#install).

**Is it accessible and fast?** Reduced motion swaps scrubbing for cuts between key frames, keyboard
focus jumps to the right chapter, frames load coarse-to-fine with a separate phone set, and the
verification step fails on horizontal overflow, console errors or missing frames.

## Credits
Inspired by the "Websites in 2027" reel series (Instagram, itsbrandonwebdev). This repo borrows the
*structure and craft*: no brands, footage or code from those sites are included.

MIT licensed.
