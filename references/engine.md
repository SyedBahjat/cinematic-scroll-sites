# Engine: `cinematic-scroll.js` + `cinematic-scroll.css`

Zero dependencies, 5 KB minified (2.5 KB gzipped). One passive scroll listener, one `requestAnimationFrame`
loop that runs only while the playhead is moving, and canvas `drawImage` with cover-fit at
DPR ≤ 2. Frames load **coarse to fine** (every 32nd, then 16th, 8th…), so scrubbing works after
about 3% of the files have arrived.

## Markup contract
```html
<section class="cs-stage" data-cinematic
         data-frames="/frames/d/f_{i}.webp"          <!-- {i} = zero-padded file number -->
         data-frames-mobile="/frames/m/f_{i}.webp"   <!-- optional, used at ≤ 768px -->
         data-count="465"                            <!-- frames in this stage -->
         data-start="1"                              <!-- first file number (default 1) -->
         data-pad="4"                                <!-- zero padding (default 4) -->
         data-scene="name"                           <!-- instead of frames: procedural scene -->
         style="--cs-length: 10; --cs-poster: url(/frames/poster.webp)">
  <div class="cs-sticky">
    <canvas class="cs-canvas" aria-hidden="true"></canvas>
    <div class="cs-veil" aria-hidden="true"></div>
    <article class="cs-chapter" data-from=".3" data-to=".52" data-fade=".2"> … </article>
    <span data-hud="frame" data-pad="3"></span>
    <span data-hud="map" data-map="1200,0" data-range="0,.3" data-decimals="0"></span>
    <div class="cs-rail" aria-hidden="true"></div>
  </div>
</section>
```

| Attribute / var | Meaning |
|---|---|
| `--cs-length` | stage height in viewports, i.e. the scroll distance. About frames ÷ 50; 3 for a short finale |
| `--cs-poster` | painted under the canvas until the first frame decodes |
| `data-from` / `data-to` | chapter window in stage progress (0–1). `from=0` starts visible; `to=1` stays to the end |
| `data-fade` | fraction of the chapter used to fade in and out (default .2; .35 for statement beats) |
| `--p` (stage) | overall progress, for rails and HUD visibility |
| `--cp` `--in` `--out` (chapter) | chapter progress, fade-in 0→1, fade-out 1→0 |
| `[data-active]` | set on the chapter(s) on screen |

**Splitting one journey across stages:** extract once, then point two stages at the same
pattern with different `data-start`/`data-count`, e.g. stage A frames 1–465, HTML sections,
then stage B frames 481–586 (skip the crossfade frames).

## Effect classes (on chapter children)
`fx-rise` · `fx-blur` · `fx-mask` · `fx-drift` (set `--drift`) · `fx-zoom` · `fx-ghost` ·
`fx-stagger` (children set `style="--i:0|1|2"`). All of them are transforms, opacity, filter or
clip-path only, and none run in reduced motion.

## JS API
```js
import { mountAll, mountCinematic, mountShowroom, registerScene } from './cinematic-scroll.js';
const destroy = mountAll(rootElement = document); // returns cleanup
registerScene('name', (ctx, p, w, h) => { /* draw */ });
```

## Showroom
```html
<section data-showroom>
  <button data-show="a" aria-controls="p-a">A</button> <button data-show="b" aria-controls="p-b">B</button>
  <figure id="p-a" data-panel="a">…</figure> <figure id="p-b" data-panel="b">…</figure>
</section>
```
Hover, focus or click selects. Buttons get `aria-pressed`, panels get `[data-active]`.

## Plain HTML
`<script type="module">import { mountAll } from './cinematic-scroll.js'; mountAll();</script>`

## Next.js (App Router) {#nextjs}
Copy the engine into `src/components/cinematic/` and add a client mount; keep the markup server-rendered:
```tsx
"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { mountAll } from "./cinematic-scroll.js";   // allowJs: true (Next default)
import "./cinematic-scroll.css";
export function CinematicMount({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? mountAll(ref.current) : undefined), []);
  return <div ref={ref} data-cinematic-page>{children}</div>;
}
```
- Put frames in `public/`. Give `style={{ "--cs-length": 10 } as CSSProperties}` for custom properties.
- Add it as a **new route** (e.g. `/cinematic`) so the existing site is untouched. Hide the global
  nav and footer only there, and only while that route is *visible*:
  `body:has([data-cinematic-page]:not([style*="display"])) :is(header.nav, footer) { display:none }`.
  The `:not([style*="display"])` matters: with `cacheComponents` (Next 16) or any keep-alive router,
  the visited route stays in the DOM with inline `display:none`, and without the guard the classic
  pages lose their nav after a round trip. Add an e2e test: go to the cinematic page, toggle back,
  and assert the nav is visible.
- For a design toggle, a tiny client component using `usePathname()` that links `/` ⇄ `/cinematic`
  and renders only on those two paths.
- CSP: frames are same-origin images, so `img-src 'self'` is enough.

## React (Vite), Astro, Vue, Svelte
Same pattern: render the markup, call `mountAll(el)` after mount, call its return value on unmount.
Astro: `<script>import { mountAll } from '../lib/cinematic-scroll.js'; mountAll();</script>` in the page.
