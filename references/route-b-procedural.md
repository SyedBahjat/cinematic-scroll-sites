# Route B — procedural scenes (no footage, no cost)

The stage draws a scene instead of frames: `data-scene="name"` plus a module that calls
`registerScene(name, (ctx, p, w, h) => { … })`. The engine calls it whenever the smoothed
progress `p` changes, on a DPR-scaled canvas (w and h are CSS pixels).

```html
<section class="cs-stage" data-cinematic data-scene="descent" data-count="1000" style="--cs-length: 9"> … </section>
<script type="module">
  import { mountAll } from './cinematic-scroll.js';
  import './scenes/descent.js';   // registers before mountAll runs (imports are hoisted)
  mountAll();
</script>
```
`data-count` is optional here; it only sets the virtual frame count shown by `[data-hud="frame"]`.

## Rules
1. **Pure function of `p`.** Use no `Date.now()`, no state carried between calls, and no
   unseeded random. Use a hash: `const hash = n => { const x = Math.sin(n*127.1+311.7)*43758.5453; return x-Math.floor(x); }`.
   Scrubbing backwards has to reproduce the frame exactly, the way footage does.
2. **Camera path, not effects.** Define `camera(p)` (position, pitch, field of view) with eased
   keyframes and project a world into it. One continuous move, same as route A.
3. **Budget.** Stay under ~8k draw calls a frame. Cull to the screen, use level of detail by
   distance (far blocks become one dot), and avoid `shadowBlur` and `filter` on canvas. For glow,
   draw a wide low-alpha stroke under a thin bright one, with `globalCompositeOperation='lighter'`.
4. **Palette from the brand.** Dark base, one warm light colour, one cool counter-light at around 10%.
5. **Colour or temperature drift across `p`** reads as a journey, even with simple geometry.

## Scene ideas by brand
| Brand | Scene | Path |
|---|---|---|
| Infra / AI / dev tools | `descent` (included): night city grid → horizon core | altitude 900 → 22, pitch 0.5 → 0.05 |
| Fintech | particle field of transactions condensing into a card | scatter → orbit → form |
| Climate / energy | contour-line terrain flyover, sun rising | dolly forward, sky gradient shifts |
| Music / events | audio-bar skyline that the camera weaves through | slalom path |
| Space / deep tech | starfield warp → planet limb → orbit | z-travel with ease-in-out |

## When to go WebGL
Use three.js or OGL only when the scene needs real 3D lighting or a GLB product model
(dynamic `import()`, ≤ 150 KB gzipped). Keep the same contract: render inside
`registerScene(name, (ctx, p) => …)` by drawing your WebGL canvas into `ctx`, or swap the
`.cs-canvas` for your renderer's canvas and call `renderer.render(scene(p))` from the callback.
