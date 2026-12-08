/*
 * Route B example scene — "descent": a camera dives from high above a night city grid down to street
 * level and flies toward a glowing core. Pure canvas 2D, no assets.
 *
 * Rule for every procedural scene: the picture must be a pure function of p (0..1).
 * No Date.now(), no accumulated state, no unseeded Math.random(): scrubbing backwards must
 * reproduce exactly the same frame, like footage does.
 */
import { registerScene } from '../cinematic-scroll.js';

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
// deterministic hash → 0..1 (so "random" lights are identical on every visit and every scrub)
const hash = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const BLOCK = 60; // city block size in world units
const SPAN = 70; // blocks drawn either side of the camera
const DEPTH = 150; // blocks drawn ahead

registerScene('descent', (ctx, p, w, h) => {
  const e = ease(p);
  const camY = lerp(900, 22, e); // altitude
  const camZ = p * BLOCK * 70; // forward travel
  const pitch = lerp(0.5, 0.05, e); // radians: oblique aerial → near the horizon
  const f = Math.min(w, h) * 0.9; // focal length
  const cx = w / 2;
  const cy = h * lerp(0.38, 0.52, e);
  const warm = lerp(0.15, 1, p); // colour temperature drifts cool → amber

  // sky + haze
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#04050a');
  sky.addColorStop(0.55, `rgb(${18 + 30 * warm}, ${14 + 10 * warm}, ${24})`);
  sky.addColorStop(1, '#050506');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const cos = Math.cos(pitch);
  const sin = Math.sin(pitch);
  // world (x, 0, z) → screen; returns null when behind the camera
  const project = (x, z) => {
    const dz = z - camZ;
    const dy = -camY;
    const zc = dz * cos - dy * sin;
    const yc = dz * sin + dy * cos;
    if (zc < 8) return null;
    return [cx + (f * x) / zc, cy - (f * yc) / zc, zc];
  };

  ctx.globalCompositeOperation = 'lighter';

  const z0 = Math.floor(camZ / BLOCK) * BLOCK;
  const far = BLOCK * DEPTH;
  const fadeAt = (zc) => Math.max(0, 1 - zc / (far * 0.9));
  const onScreen = (pt) => pt && pt[0] > -60 && pt[0] < w + 60 && pt[1] > -60 && pt[1] < h + 60;
  const amber = (a) => `rgba(255, ${150 + 50 * (1 - warm)}, ${70 + 110 * (1 - warm)}, ${a})`;

  // segment helper: wide faint pass + thin bright pass = glow without filters
  const road = (ax, az, bx, bz, strength) => {
    const a = project(ax, az);
    const b = project(bx, bz);
    if (!a || !b) return;
    const fd = fadeAt(a[2]);
    if (fd <= 0) return;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    if (strength > 0.3) {
      ctx.strokeStyle = amber(0.07 * fd);
      ctx.lineWidth = Math.max(2, 9 - a[2] / 500);
      ctx.stroke();
    }
    ctx.strokeStyle = amber(strength * fd);
    ctx.lineWidth = Math.max(0.6, 2 - a[2] / 1800);
    ctx.stroke();
  };

  // avenues every 4 blocks glow; side streets are barely there
  for (let gx = -SPAN; gx <= SPAN; gx++) {
    if (gx % 4 !== 0) continue; // only avenues are drawn as lines; side streets read as gaps between lights
    const strength = gx % 16 === 0 ? 0.75 : 0.32;
    for (let k = 0; k < DEPTH; k++) road(gx * BLOCK, z0 + k * BLOCK, gx * BLOCK, z0 + (k + 1) * BLOCK, strength);
  }
  for (let k = 0; k < DEPTH; k++) {
    const z = z0 + k * BLOCK;
    const row = Math.round(z / BLOCK);
    if (row % 4 === 0) road(-SPAN * BLOCK, z, SPAN * BLOCK, z, row % 16 === 0 ? 0.6 : 0.25);
  }

  // city blocks: a deterministic cluster of window lights in every visible block
  for (let gx = -SPAN; gx < SPAN; gx++) {
    for (let k = 0; k < DEPTH; k++) {
      const bz = z0 + k * BLOCK;
      const id = gx * 7919 + Math.round(bz / BLOCK) * 104729;
      const centre = project(gx * BLOCK + BLOCK / 2, bz + BLOCK / 2);
      if (!onScreen(centre)) continue;
      const fd = fadeAt(centre[2]);
      // level of detail: far blocks are one glowing dot, near blocks get individual windows
      const lights = centre[2] > 2600 ? 1 : centre[2] > 1200 ? 2 + Math.floor(hash(id) * 3) : 4 + Math.floor(hash(id) * 10);
      const r = Math.max(0.9, 3 - centre[2] / 900);
      for (let n = 0; n < lights; n++) {
        const pt = project(gx * BLOCK + 8 + hash(id + n * 1.7) * (BLOCK - 16), bz + 8 + hash(id + n * 3.1) * (BLOCK - 16));
        if (!pt) continue;
        const cool = hash(id + n * 5.3) > 0.88;
        ctx.fillStyle = cool ? `rgba(170, 205, 255, ${0.75 * fd})` : `rgba(255, ${190 + 40 * hash(id + n)}, 120, ${0.85 * fd})`;
        ctx.fillRect(pt[0], pt[1], r, r);
      }
    }
  }

  // traffic: light streaks on avenues, positions driven by p (seek-safe)
  for (let n = 0; n < 420; n++) {
    const lane = (Math.floor(hash(n) * (SPAN / 2)) * 4 - SPAN) * BLOCK + (hash(n + 9) > 0.5 ? 6 : -6);
    const speed = 0.6 + hash(n + 3) * 1.4;
    const dir = hash(n + 5) > 0.5 ? 1 : -1;
    const z = z0 + ((hash(n + 7) * far + dir * p * far * speed * 3) % far + far) % far;
    const a = project(lane, z);
    const b = project(lane, z - dir * 30);
    if (!a || !b) continue;
    const fd = fadeAt(a[2]);
    ctx.strokeStyle = dir > 0 ? `rgba(255, 64, 36, ${0.95 * fd})` : `rgba(255, 240, 210, ${0.95 * fd})`;
    ctx.lineWidth = Math.max(0.7, 2.8 - a[2] / 1500);
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  }

  // the core: a glow on the horizon that grows as we arrive
  const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * lerp(0.08, 0.5, e));
  core.addColorStop(0, `rgba(255, 190, 90, ${0.1 + 0.5 * e})`);
  core.addColorStop(1, 'rgba(255, 140, 40, 0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'source-over';
});
