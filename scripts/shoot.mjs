#!/usr/bin/env node
// Screenshot a cinematic site the way a visitor scrolls it: several points inside every
// [data-cinematic] stage, then the top of every other section with an id. Also reports page errors.
//
// Usage: node shoot.mjs <url> <outPrefix> [width=1440] [height=900] [--reduce]
// Needs Playwright: npm i -D playwright && npx playwright install chromium
// Check at least: 1440x900, 390x844 (phone), and --reduce (prefers-reduced-motion).
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const reduce = args.includes('--reduce');
const [url, out, w = '1440', h = '900'] = args.filter((a) => a !== '--reduce');
if (!url || !out) {
  console.error('usage: node shoot.mjs <url> <outPrefix> [width] [height] [--reduce]');
  process.exit(1);
}

const STAGE_POINTS = [0.02, 0.25, 0.5, 0.75, 0.98];
const SETTLE_MS = 1400; // engine inertia + frame decode

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: +w, height: +h },
  reducedMotion: reduce ? 'reduce' : 'no-preference',
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('requestfailed', (r) => errors.push(`failed: ${r.url()}`));

await page.goto(url, { waitUntil: 'load' }); // not networkidle: the frame loader streams for a while
await page.waitForTimeout(800);
const targets = await page.evaluate((points) => {
  const list = [];
  document.querySelectorAll('[data-cinematic]').forEach((s, k) => {
    const r = s.getBoundingClientRect();
    const top = r.top + scrollY;
    const span = r.height - innerHeight;
    for (const p of points) list.push([`stage${k + 1}-${Math.round(p * 100)}`, top + span * p]);
  });
  document.querySelectorAll('section[id]:not([data-cinematic])').forEach((s) => {
    list.push([s.id, s.getBoundingClientRect().top + scrollY]);
  });
  return list.sort((a, b) => a[1] - b[1]);
}, STAGE_POINTS);

for (const [name, y] of targets) {
  await page.evaluate((y) => scrollTo(0, y), y);
  await page.waitForTimeout(SETTLE_MS);
  await page.screenshot({ path: `${out}-${name}.jpg`, type: 'jpeg', quality: 72 });
}

const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
console.log(`shots: ${targets.length}  horizontal overflow: ${overflow}  errors: ${JSON.stringify(errors)}`);
await browser.close();
process.exit(errors.length || overflow ? 2 : 0);
