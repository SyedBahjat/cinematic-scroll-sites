/*!
 * cinematic-scroll.js — scroll-scrubbed footage + pinned chapters. Zero dependencies, ~5 KB min, 2.5 KB gzip.
 *
 * Markup contract (see SKILL.md / references/engine.md):
 *   <section class="cs-stage" data-cinematic
 *            data-frames="/frames/d/f_{i}.webp" data-frames-mobile="/frames/m/f_{i}.webp"
 *            data-count="480" data-pad="4"          (or data-scene="name" for a procedural scene)
 *            data-start="1"                         (first file number; lets several stages share one sequence)
 *            style="--cs-length: 8">                 (stage height in viewports = scroll distance)
 *     <div class="cs-sticky">
 *       <canvas class="cs-canvas" aria-hidden="true"></canvas>
 *       <article class="cs-chapter" data-from="0" data-to=".2"> … </article>
 *       <span data-hud="frame"></span>
 *       <span data-hud="map" data-map="1200,40" data-range="0,.3" data-decimals="0"></span>
 *     </div>
 *   </section>
 *
 * Each chapter gets CSS vars:  --cp (0→1 through the chapter), --in (fade-in 0→1), --out (1→0 at the end)
 * and [data-active] while on screen. The stage gets --p (0→1 overall). All motion is driven from CSS.
 */

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const scenes = new Map();

/** Register a procedural scene: draw(ctx, p, width, height) is called with p in 0..1. */
export const registerScene = (name, draw) => scenes.set(name, draw);

const PASSES = [32, 16, 8, 4, 2, 1]; // coarse-to-fine load order: scrubbing works after ~3% of frames
const CONCURRENCY = 6;
const SMOOTHING = 0.14; // lerp factor per frame; higher = snappier, lower = more inertia

function frameLoader(pattern, count, pad, start, onLoad) {
  const frames = new Array(count);
  const order = [];
  const seen = new Set();
  for (const step of PASSES) {
    for (let i = 0; i < count; i += step) {
      if (seen.has(i)) continue;
      seen.add(i);
      order.push(i);
    }
  }
  if (!seen.has(count - 1)) order.push(count - 1);

  let cursor = 0;
  let alive = true;
  const next = () => {
    if (!alive || cursor >= order.length) return;
    const i = order[cursor++];
    const img = new Image();
    img.decoding = 'async';
    img.src = pattern.replace('{i}', String(i + start).padStart(pad, '0'));
    img
      .decode()
      .then(() => {
        if (!alive) return; // stage was destroyed while this frame decoded
        frames[i] = img;
        onLoad(i);
      })
      .catch(() => {}) // a missing frame just falls back to its nearest loaded neighbour
      .finally(next);
  };
  for (let k = 0; k < CONCURRENCY; k++) next();

  return {
    nearest(i) {
      for (let d = 0; d < 64; d++) {
        if (frames[i - d]) return frames[i - d];
        if (frames[i + d]) return frames[i + d];
      }
      return null;
    },
    stop: () => { alive = false; },
  };
}

function drawCover(ctx, img, w, h) {
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * s;
  const dh = img.naturalHeight * s;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

/**
 * @param {HTMLElement} stage element with [data-cinematic]
 * @returns {() => void} destroy
 */
export function mountCinematic(stage) {
  const ds = stage.dataset;
  const canvas = stage.querySelector('.cs-canvas');
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const chapters = [...stage.querySelectorAll('[data-from]')].map((el) => ({
    el,
    from: +el.dataset.from,
    to: +el.dataset.to,
    fade: +(el.dataset.fade || 0.2),
  }));
  const huds = [...stage.querySelectorAll('[data-hud]')];
  const scene = ds.scene ? scenes.get(ds.scene) : null;
  if (ds.scene && !scene) {
    console.warn(`cinematic-scroll: no scene registered as "${ds.scene}". Import the scene module before mountAll().`);
  }
  const count = +ds.count || 0;
  const mobile = ds.framesMobile && matchMedia('(max-width: 768px)').matches;

  let target = 0;
  let current = 0;
  let raf = 0;
  let w = 0;
  let h = 0;
  let lastDrawn = -1;

  const loader = !scene && count
    ? frameLoader(mobile ? ds.framesMobile : ds.frames, count, +ds.pad || 4, +ds.start || 1, (i) => {
        // repaint when a frame near the playhead arrives
        if (Math.abs(i - frameAt(current)) >= 64) return;
        lastDrawn = -1;
        kick();
      })
    : null;

  // procedural scenes have no files; data-count (default 1000) gives the HUD a virtual frame count
  const span = (count || 1000) - 1;
  function frameAt(p) { return Math.round(p * span); }

  function measure() {
    const r = stage.getBoundingClientRect();
    const span = r.height - innerHeight;
    target = span > 0 ? clamp(-r.top / span) : 0;
    if (reduce) {
      // no scrubbing: hold the poster frame of whichever chapter is on screen
      // in a gap between chapters, hold the chapter we just passed (not the last one on the page)
      const c =
        chapters.find((c) => target >= c.from && target < c.to) ||
        chapters.filter((c) => c.from <= target).at(-1) ||
        chapters[0];
      target = c ? (c.from + c.to) / 2 : target;
      current = target;
    }
  }

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastDrawn = -1;
    kick();
  }

  function paint(p) {
    if (scene) return scene(ctx, p, w, h);
    if (!loader) return; // no frames and no scene: nothing to draw (poster stays visible)
    const i = frameAt(p);
    if (i === lastDrawn) return;
    const img = loader.nearest(i);
    if (!img) return;
    drawCover(ctx, img, w, h);
    lastDrawn = i;
  }

  function update(p) {
    stage.style.setProperty('--p', p.toFixed(4));
    for (const c of chapters) {
      const cp = clamp((p - c.from) / (c.to - c.from));
      // the first chapter is fully visible at p=0, the last stays at p=1
      const fadeIn = c.from <= 0 ? 1 : clamp(cp / c.fade);
      const fadeOut = c.to >= 1 ? 1 : clamp((1 - cp) / c.fade);
      const active = p >= c.from && (p < c.to || c.to >= 1);
      const s = c.el.style;
      s.setProperty('--cp', cp.toFixed(4));
      // reduced motion: chapters cut (fully on / fully off) instead of fading
      s.setProperty('--in', (reduce ? +active : fadeIn).toFixed(4));
      s.setProperty('--out', (reduce ? +active : fadeOut).toFixed(4));
      c.el.toggleAttribute('data-active', active);
    }
    for (const el of huds) {
      if (el.dataset.hud === 'frame') {
        el.textContent = String(frameAt(p) + 1).padStart(+(el.dataset.pad || 3), '0');
        continue;
      }
      const [a, b] = (el.dataset.map || '0,100').split(',').map(Number);
      const [r0, r1] = (el.dataset.range || '0,1').split(',').map(Number);
      const v = a + (b - a) * clamp((p - r0) / (r1 - r0));
      el.textContent = v.toFixed(+(el.dataset.decimals || 0));
    }
  }

  function tick() {
    raf = 0;
    const d = target - current;
    current = Math.abs(d) < 1e-4 ? target : current + d * SMOOTHING;
    paint(current);
    update(current);
    if (current !== target) kick();
  }

  function kick() { if (!raf) raf = requestAnimationFrame(tick); }
  const onScroll = () => { measure(); kick(); };

  // Keyboard users: tabbing into a chapter that isn't on screen scrolls the story to it.
  const onFocus = (e) => {
    const c = chapters.find((c) => c.el.contains(e.target));
    if (!c || c.el.hasAttribute('data-active')) return;
    const r = stage.getBoundingClientRect();
    const top = scrollY + r.top + (r.height - innerHeight) * ((c.from + c.to) / 2);
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  };
  stage.addEventListener('focusin', onFocus);

  const ro = new ResizeObserver(() => { resize(); onScroll(); });
  ro.observe(canvas);
  addEventListener('scroll', onScroll, { passive: true });
  stage.classList.toggle('cs-reduced', reduce);
  measure();
  current = target;
  kick();

  return function destroy() {
    removeEventListener('scroll', onScroll);
    stage.removeEventListener('focusin', onFocus);
    ro.disconnect();
    cancelAnimationFrame(raf);
    loader?.stop();
  };
}

/**
 * Showroom: a list of items where hover / focus / click swaps the featured panel
 * (the "Chiron / Continental GT / 911" pattern). Markup: [data-showroom] containing
 * buttons [data-show="key"] and panels [data-panel="key"].
 */
/** @param {HTMLElement} root  @returns {() => void} */
export function mountShowroom(root) {
  const buttons = [...root.querySelectorAll('[data-show]')];
  const panels = [...root.querySelectorAll('[data-panel]')];
  const select = (key) => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.show === key));
    for (const p of panels) p.toggleAttribute('data-active', p.dataset.panel === key);
  };
  for (const b of buttons) {
    const go = () => select(b.dataset.show);
    b.addEventListener('pointerenter', go);
    b.addEventListener('focus', go);
    b.addEventListener('click', go);
  }
  if (buttons[0]) select(buttons[0].dataset.show);
  return () => {}; // listeners die with the nodes
}

/**
 * Mount everything on the page. Returns a cleanup function (useful in React effects).
 * @param {ParentNode} [root=document]
 * @returns {() => void}
 */
export function mountAll(root = document) {
  const cleanups = [
    ...[...root.querySelectorAll('[data-cinematic]')].map(mountCinematic),
    ...[...root.querySelectorAll('[data-showroom]')].map(mountShowroom),
  ];
  return () => cleanups.forEach((fn) => fn());
}
