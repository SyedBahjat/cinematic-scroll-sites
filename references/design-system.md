# Design system

All tokens live on `.cine` in `assets/template/site.css`. To re-brand, edit only those, plus the
display font.

## Pick a mood first (from the footage, not the other way round)

| Mood | Base | Ink | Accent | Display | Body / labels | Seen in |
|---|---|---|---|---|---|---|
| Dark luxury (default) | `#050506` | `#f4f1ea` warm white | amber `#ffb547` | Archivo 125% width, 800 | Inter / IBM Plex Mono | car rental, portfolio demo |
| Product pop | `#0a0a0a` | `#fff` | the product colour, per chapter | Archivo Black / Anton | Inter / Space Mono | energy drink |
| Light luxury | `#ece8e2` | `#141414` | none (black is the accent) | Syne 400 or Unbounded 300, huge and thin | Inter / JetBrains Mono | watch |
| Swiss industrial | `#f3f3f1` + black bands | `#0b0b0b` | electric `#2d39ff` | Archivo Expanded 800 / Monument-like | Inter / IBM Plex Mono | logistics |
| Art-directed classic | ultramarine `#0a4cff` + paper `#f1ece2` | `#fff` / `#1b1b1b` | gold `#d9a63a` | Instrument Serif + an italic script accent | Inter / IBM Plex Mono | Pear |

Two families maximum (display + text). The mono for HUD and kickers counts as the text family's
partner; if you add a mono, make the text family the system stack. Always `font-display: swap`
(next/font does it for you).

## Scale (the contrast is the look)
- Display: `clamp(3.6rem, 1rem + 11vw, 12.5rem)`, line-height .84, letter-spacing −.035em, caps.
- Chapter display: `clamp(2.8rem, 1rem + 6.4vw, 7.5rem)`.
- Kicker and HUD label: 11–12px mono, tracking .14–.16em, caps, accent colour.
- Body: 16–19px, 1.5 line-height, ≤ 34ch over footage, `ink-2` (68% white).
- HUD value: `clamp(1.75rem, 1rem + 2.5vw, 3.5rem)`, tabular numerals.

## Chapter layouts
| Class | Position | Use for |
|---|---|---|
| `.cine-ch` | bottom-left | proof chapters (default) |
| `.cine-ch--right` | bottom-right, right-aligned | every other proof chapter, for rhythm |
| `.cine-ch--center` | centred, with a dim radial behind | the statement beat, the arrival line |
| `.cine-ch--hero` | bottom-left, biggest type | chapter 1 |
| custom: top-left | `justify-content:flex-start` | finale on a bright sky (dawn) |

Keep copy off the subject: place chapters where the footage has empty space (check the
contact sheet). Use a `.cs-veil` gradient on the copy side only, never a flat dark overlay.

## Effects: one per chapter element
- Hero display: `fx-zoom`. Kicker: `fx-rise` or `fx-mask`. Paragraphs: `fx-stagger`.
- Statement: `fx-blur` with `data-fade=".35"`.
- Giant drifting type (watch style): `fx-drift`, with `--drift: 10–20vw`.
- Ghost layer: duplicate the display line with `fx-ghost fx-drift`, absolutely placed behind it.

## HUD (the "technical readout" detail that sells it)
- Bottom-left frame counter (`data-hud="frame"`) on every stage.
- Bottom-right one contextual readout per chapter (altitude, speed, calls, %, °C, km), each fading
  in only within its range: `opacity: clamp(0, min(calc((var(--p) - a) * 25), calc((b - var(--p)) * 25)), 1)`.
- Top bar: wordmark left, coordinates or a status line in mono (hidden on mobile), 3 anchors, one
  pill CTA.
- Right-edge `.cs-rail` progress line in the accent colour.
- Raise `--hud-gap` if the page has fixed corner widgets (chat bubble, cookie button, toggles).

## Showroom
List left (number, name in display font, category in mono), featured panel right. The active
item indents slightly and turns accent and full ink. The panel image tilts back slightly
(`rotateX(4deg)`), has a reflection (`-webkit-box-reflect`) and a **light strip** above it (a 6px
bar with a large amber box-shadow) that echoes the footage's showroom light. Images are 16:10 and
use real product shots or screenshots, never stock.

## Spec sheet
Hairline-ruled rows: mono label (period / metric) · display value (company / number) · muted
subtitle · description. On hover, an accent gradient wash fills the row from the left.

## States
Every link and button gets `:hover` (colour plus underline wipe), `:focus-visible` (2px accent
outline, 4px offset) and `:active` (scale .98). The primary CTA is a solid accent pill whose
shadow grows on hover.
