#!/usr/bin/env node
// Record a smooth, sharp demo video of a cinematic site: scrolls in equal steps, lets the engine
// settle after each step, screenshots, then encodes with ffmpeg. Deterministic, so no dropped frames.
//
// Usage: node record.mjs <url> <out.mp4> [seconds=30] [width=1600] [height=900]
// Time is split: 70% across the [data-cinematic] stages, 30% across the rest of the page.
// Needs Playwright + ffmpeg. Expect ~0.6 s of wall time per output frame.
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, secs = '30', w = '1600', h = '900'] = process.argv.slice(2);
if (!url || !out) {
  console.error('usage: node record.mjs <url> <out.mp4> [seconds] [width] [height]');
  process.exit(1);
}
const FPS = 30;
const SETTLE_RAFS = 40; // lerp 0.14/frame → <0.3% residual after 40 frames
const STAGE_SHARE = 0.7;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1920 / +w });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(4000); // let the full-res frames stream in

const { stageEnd, pageEnd } = await page.evaluate(() => {
  const stages = [...document.querySelectorAll('[data-cinematic]')];
  const first = stages[0].getBoundingClientRect();
  return {
    stageEnd: first.top + scrollY + first.height - innerHeight,
    pageEnd: document.documentElement.scrollHeight - innerHeight,
  };
});
const total = Math.round(+secs * FPS);
const stageFrames = Math.round(total * STAGE_SHARE);
const ease = (t) => t * t * (3 - 2 * t); // smoothstep: gentle start/stop within each segment
const yAt = (i) =>
  i < stageFrames
    ? stageEnd * ease(i / (stageFrames - 1))
    : stageEnd + (pageEnd - stageEnd) * ease((i - stageFrames) / (total - stageFrames - 1));

const dir = mkdtempSync(join(tmpdir(), 'record-'));
try {
  for (let i = 0; i < total; i++) {
    await page.evaluate(
      ([y, n]) =>
        new Promise((res) => {
          scrollTo(0, y);
          let k = 0;
          const tick = () => (++k >= n ? res() : requestAnimationFrame(tick));
          requestAnimationFrame(tick);
        }),
      [yAt(i), SETTLE_RAFS],
    );
    await page.screenshot({ path: join(dir, `s_${String(i).padStart(5, '0')}.png`) });
    if (i % FPS === 0) process.stdout.write(`\r${i}/${total}`);
  }
  console.log(`\rencoding ${total} frames…`);
  execFileSync('ffmpeg', [
    '-v', 'error', '-y', '-framerate', String(FPS), '-i', join(dir, 's_%05d.png'),
    '-vf', 'scale=1920:-2:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out,
  ]);
  console.log(`wrote ${out}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
  await browser.close();
}
