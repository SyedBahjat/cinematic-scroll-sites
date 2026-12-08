# The five reference sites, decoded

Source: five "Websites in 2027" screen recordings. All of them share the same skeleton: a pinned
full-viewport canvas scrubbing one continuous shot, chapters of oversized type over it, small
technical readouts, and one or two HTML sections after the footage (showroom, spec sheet, FAQ).

## 1 · Luxury car rental, Dubai (dark luxury)
**Journey:** high above the Burj at night → dive along a light-streaked highway → street level
behind a supercar → into the passenger seat (driver's hand on the wheel) → a dark showroom with
cars under ceiling light strips.
**Patterns**
- Hero: 3-line condensed-wide display caps centred ("DRIVE THE DUBAI NIGHT"), tiny right-column
  copy, bottom-left kicker "FROM AIRPORT TO…".
- **HUD counter bottom-left** that changes with scroll (824 → 625 → 367 → 132 → 123). It's
  altitude, then speed in km/h. Use `data-hud="map"`.
- Copy chapters bottom-left: ghost outline headline behind a solid one ("FORTY CARS. ONE SKYLINE.").
- **Statement beat:** "We don't rent cars. We hand you the city." blurred into focus, centred, footage dimmed → `fx-blur` + `.cine-ch--center`.
- **Showroom:** list of models on the left (Chiron, Continental GT, 911 GT3 RS, SF90, Cullinan),
  hovering swaps the car on the right, which sits in a smoky studio under an overhead light strip.
  Price per day under each name → `[data-showroom]`.

## 2 · Energy drink, "CIAO" (product hero)
**Journey:** a ring carousel of cans on a turntable → one can lifts off and rotates against an
orange-to-yellow glow, label turning to reveal ingredients → "ZERO BULLSHIT" type behind the can →
the full colour lineup on a reflective floor.
**Patterns**
- The product stays centre frame the whole time; **copy alternates left and right** of it.
- Right-edge **vertical icon rail** marks the current flavour or benefit (progress rail variant).
- Huge type **behind** the product (z-index under the footage cut-out, or a footage frame with
  the product isolated): `fx-zoom` on a display line placed before the canvas layer.
- Background colour shifts per chapter: let the footage carry the colour, keep UI neutral.

## 3 · Watch "FS-60P" (light luxury, editorial)
**Journey:** watch rotates on warm grey → exploded view of layers → the movement alone →
dark background with particle water → back to light for contours, slim profile and bracelet macro.
**Patterns**
- **Light theme done right:** warm off-white (#ece8e2), charcoal type, no accent colour at all.
- Giant thin-weight display type that **drifts sideways** through a chapter ("FS—60P",
  "MODEL 146GR") → `fx-drift`.
- Vertical type ("FS —60P" rotated) as a graphic device.
- One **inverted chapter** (dark) in the middle for drama ("MECHANICAL HEART", "PRECISE
  AUTOMATIC MOVEMENT"), with a single numeric stat ("28'").
- Centred section titles with a one-line subtitle ("ELEGANT CONTOURS", "SLIM PROFILE", "BRACELET").

## 4 · Logistics (Swiss / brutal)
**Journey:** a reach stacker lifts a container → sets it on a truck → the truck drives off →
top-down road map with the truck turning → split panels → aerial of a container ship at sea →
clouds.
**Patterns**
- Off-white canvas with product cut-outs, then a **hard cut to a black band** carrying the services
  grid ("EVERYTHING YOUR FREIGHT NEEDS UNDER ONE ROOF"), with giant ghost type ("OUR SERVICES")
  sliding behind.
- **Split-screen chapter:** two white panels part to reveal the truck driving between them.
- Electric-blue accent (#2d39ff) on a single badge rail.
- Ends on full-bleed aerial footage: the "zoom out to the world" finale.

## 5 · "Pear" (Renaissance surrealism, agency/fund)
**Journey:** a statue on a column holding a golden pear → hands grafting a branch → a pear tree →
a pear sliced open → blue sky with halftone clouds → a giant golden pear being painted by a figure
on scaffolding → a fresco of builders → "No fees. A share of the upside." → FAQ framed by a pear tree.
**Patterns**
- **Art direction is the brand:** classical-painting AI imagery plus halftone and grain textures, and a
  serif display with a script italic accent ("Asked before *signing*").
- Ultramarine (#0a4cff) plus gold. Elegant serif body, mono micro-labels, thin grid hairlines with
  `+` crosshair markers in the corners.
- Chapters are **stills with motion between them** (cross-dissolves, push-ins). Route A works with
  image-to-video between consecutive stills, or route C with Ken Burns moves.
- FAQ as scattered questions on the sky, connected by thin lines to the answers.

## Pattern → implementation map

| Pattern | Implementation |
|---|---|
| Scroll-scrubbed footage | `.cs-stage[data-cinematic][data-frames]` |
| Pinned chapters fading by scroll | `.cs-chapter[data-from][data-to]` |
| Number that counts with scroll | `[data-hud="map"][data-map="824,123"][data-range="0,.6"]` |
| Frame counter | `[data-hud="frame"]` |
| Blur-in statement | `.cine-ch--center` + `.fx-blur` |
| Line wipes in | `.fx-mask` |
| Giant type drifting | `.fx-drift` (tune `--drift`) |
| Ghost outline type | `.fx-ghost` behind a solid line |
| Copy left/right alternation | `.cine-ch` / `.cine-ch--right` |
| Progress rail | `.cs-rail` (reads `--p`) |
| Hover showroom | `[data-showroom]` + `[data-show]` + `[data-panel]` |
| Spec sheet | `.cine-spec__row` grid |
| Second footage act after HTML sections | a second `.cs-stage` with `data-start` |
