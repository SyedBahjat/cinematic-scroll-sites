# Performance and accessibility checklist

## Budget
| Item | Target |
|---|---|
| Frames per stage set | 300–700 (10–12 fps × 40–60 s) |
| Desktop frames | ≤ 30 MB total, ~40 KB each (WebP q≈72, ≤ 1600px wide) |
| Mobile frames | ≤ 15 MB total, ~25 KB each (WebP q≈60, 828px wide) |
| Engine JS | 5 KB min · 2.5 KB gzip, no dependencies |
| First paint | poster image via `--cs-poster` (and `<link rel=preload>` on plain HTML) |
| Fonts | 2 families, swap |

Frames are fetched six at a time, coarse to fine, and only after the page is interactive, so LCP
is the poster plus the headline. If the total is too big: drop to 10 fps, lower quality to 65,
or cut seconds the story doesn't use.

## Verify (scripts/shoot.mjs)
- [ ] 1440×900, 390×844 and `--reduce` screenshots reviewed one by one
- [ ] Copy legible on every chapter (veil on the copy side; ≥ 4.5:1 for body text over the darkest and lightest frame)
- [ ] HUD and the bottom copy don't collide with fixed widgets
- [ ] No horizontal overflow, zero console errors, zero failed frame requests
- [ ] Classic route unchanged (if the site has one), toggle works both ways

## Accessibility built into the engine
- Chapters stay in the DOM and the accessibility tree (screen readers read the whole story in order).
- Focusing a link inside an off-screen chapter scrolls the story to that chapter.
- `prefers-reduced-motion`: no scrubbing and no transforms or filters; chapters cut between their
  midpoint frames, and only the active chapter is visible.
- Canvas, veil, HUD and rail are `aria-hidden`. The stage has an `aria-label` describing the story.
- Headings: one `h1` in the hero chapter, `h2` per chapter and section.

## Tests to leave behind (Playwright)
1. Scrolling the stage to p=.4 advances `[data-hud=frame]` and activates the right chapter.
2. The canvas has non-black pixels at its centre after scrolling (a frame was drawn).
3. Focusing a link in a later chapter makes that chapter `[data-active]`.
4. Reduced motion: exactly one chapter in the stage has opacity > 0 (use `expect.poll`; the
   engine updates on the next animation frame).
5. If there's a design toggle: it navigates both ways.
