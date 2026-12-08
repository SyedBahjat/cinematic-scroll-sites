# Story and prompts

## The journey rule
Pick **one subject** and **one continuous camera path** that passes through a place for each
thing the site must say. The path is the narrative, and scrolling is the camera move.

Good paths go **macro ↔ micro** (sky → street → interior → object), **outside → inside**
(building → room → device → circuitry), or **whole → parts → whole** (product → exploded view →
detail → lineup). Avoid unrelated scenes stitched together; that's a slideshow.

## Journey table (fill this in before generating anything)

| s | camera / place | chapter | display line (≤ 3 words/line, ≤ 2 lines) | readout |
|---|---|---|---|---|
| 0–10 | … | Hero | … | altitude / speed / count |
| … | … | Proof 1 | … | |
| … | (hold) | Statement | one sentence, contrast "We don't X. We Y." | |
| … | … | Proof 2 | … | |
| … | … | Arrival / showroom handoff | … | |
| last 8–10 | calm wide shot | Finale | CTA | |

## Prompt formula (every clip)

```
[SHOT TYPE + LENS] [SUBJECT + PLACE] [ACTION]. [LIGHT + PALETTE]. [CAMERA MOVE: one move,
slow, constant speed]. [COMPOSITION: where the empty space for type is]. Photorealistic, cinematic,
anamorphic, subtle film grain. One continuous shot, locked steady camera, no cuts, no morphing,
no text, no logos, no people (or: no faces).
```

Settings: 16:9 · 720p or 1080p · 8–10 s per clip · 24 fps. For continuity, generate each clip
**image-to-video from the previous clip's last frame** (`scripts/last-frame.sh`) and open the prompt
with "Continue this exact shot. The camera…". Long single generations (30 s) from Gemini or Veo
work well for the first three chapters.

Things that ruin scrubbing: cuts, speed ramps, handheld shake, morphing objects, on-screen text,
faces close to camera (uncanny when scrubbed backwards), flashing lights.

## Prompt sets by site type

### Personal portfolio (engineer / designer): "from the city into the machine"
1. *Cinematic aerial shot at night, camera slowly descending toward a vast city grid of [CITY]; amber streetlights form glowing arteries, highways streak with long-exposure light trails; thin haze, deep navy sky; slow continuous downward dolly with slight forward tilt; large empty dark area upper left; photorealistic, anamorphic, film grain; no cuts, no text, no people.*
2. *…glide down through a skylight into a dark data center; long aisles of black server racks with tiny blue and amber status lights; pulses of warm light travel along overhead fibre cables; camera moves forward down the centre aisle; reflective floor, volumetric haze…*
3. *Extreme macro, camera pushing into a glowing processor chip; golden circuit traces like an aerial city at night with light pulses racing along them…*
4. (image-to-video from 3's last frame) *Continue this exact shot. The camera pulls straight back out of the circuitry, revealing it is the inside of a smartphone floating at an angle in a dark minimal studio; single warm overhead light strip like a luxury car showroom; haze; glossy black floor with reflection…*
5. *Calm aerial at dawn over the rooftops of [CITY]; camera slowly rises while the sky shifts navy → gold and city lights fade out one by one; large empty sky…*

### Product (drink, cosmetics, gadget): "lineup → hero → inside → lineup"
1. *Studio product shot, a row of [PRODUCT] in [COLOURS] on a slowly rotating turntable, dark gradient background, soft top light, reflective floor; camera slowly dollies right along the row…*
2. *A single [PRODUCT] lifts and rotates slowly 360° in mid-air against a saturated [COLOUR] glow, label sharp; centred; slow constant rotation…*
3. *Macro along the surface of [PRODUCT]: condensation droplets / texture / ingredients floating around it…*
4. *Pull back to reveal the full lineup in a diagonal row on a glossy floor…*

### Luxury object (watch, jewellery, car): "whole → exploded → heart → whole"
1. *[OBJECT] slowly rotating on warm grey seamless background, soft diffused light, centred, plenty of space left and right…*
2. *The [OBJECT] separates into its layers in a precise exploded view, parts floating apart along one axis…*
3. *Macro of the [core part: movement / engine / stone], dark background, particles of light drifting…*
4. *Parts reassemble; camera settles on a three-quarter hero angle…*

### Service / B2B (logistics, energy, finance): "the work, end to end"
1. *Wide shot on white seamless: [machine] lifts [asset]…* (white stages let you lay black type on top)
2. *[asset] travels: truck on road, top-down drone shot, slow…*
3. *Aerial of [the scale moment: container ship / turbine field / data center] at golden hour…*
4. *Rise through clouds into open sky…*

### Hospitality / place (hotel, restaurant, city guide)
1. *Night aerial descending onto [landmark]…* 2. *Glide through the entrance into [interior]…*
3. *Close on [signature detail: a dish, a pool, a bed]…* 4. *Out to the view at sunrise…*

### Art-directed stills (Pear style, route A with stills)
Generate 6–10 stills in one consistent style ("Renaissance oil painting, ultramarine sky, gold
accents, halftone clouds, visible canvas texture"), then make clips between consecutive stills with
first+last-frame image-to-video, or use Ken Burns pushes (route C recipe).

## Copy rules
- The display line is the claim. The paragraph is the proof. The readout is the receipt.
- Concrete nouns and numbers: "1,000+ calls a day", "At your door in sixty minutes", "−61% compute".
- Kickers are `01 — Topic`. Mono, uppercase, accent colour.
- One "We don't X. We Y." statement per site, not more.
