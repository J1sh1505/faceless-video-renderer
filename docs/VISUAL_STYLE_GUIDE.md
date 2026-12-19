# VISUAL STYLE GUIDE: educational cartoon channel

**Status: DRAFT v0.1, awaiting Josh's approval. Nothing here is locked until the approval gate in
`docs/VISUAL_APPROVAL_WORKFLOW.md` is passed.** After approval, this file is the single source of truth.

## 0. Authority and how to use this file

Two reference images are the visual authority. They live in `docs/visual-references/`:

| File | Role |
|---|---|
| `ref2-stickman-presenter.jpg` | **Presenter.** Plain stick-man, goggles variant, helmet-and-visor variant. |
| `ref1-environment-creatures.jpg` | **World.** Deep-sea scene: dumbo octopus, anglerfish, grenadier fish, crabs, seabed, tiny labels. |

If this document and a reference image disagree, the image wins and this document gets fixed (with Josh's say-so).
The look is: **a simple 2D stick-man presenter walking through colourful, flat-vector, glowing cartoon worlds.**
Not photoreal, not generic 3D, not slideshow PowerPoint, not preschool.

Note: the older three.js "In this town" blocky 3D look elsewhere in this repo is a different channel. It must not leak into this one.

## 1. The presenter ("the stick-man"), from ref 2

Observed in the reference (measurements are relative so they work at any resolution):

- **Head:** a perfect circle, filled flat peach (`#F4DEC6`), with a black outline.
- **Height ratio:** head diameter is about 40% of total standing height (head ~128 px of ~315 px in the reference).
  Use `H` = head diameter as the unit for everything below.
- **Body:** a single neck-to-hip line (~0.75 H), two straight arms hanging slightly splayed from the neck (~1 H long),
  two straight legs from the hip (~0.7 H long) in a narrow inverted V. **No hands, no feet, no joints drawn.**
  Limbs are plain lines with round caps.
- **Face:** two small black vertical rounded-rectangle eyes (~0.07 H wide, ~0.17 H tall) set slightly above the head's centre,
  ~0.27 H apart; one thin black smile arc (~0.3 H wide) in the lower third. No nose, no eyebrows, no ears, no hair
  in the base design.
- **Line weight:** all body lines are one weight, black (`#0A0A0A`), about 0.06 H thick (outline on the head matches
  limb thickness). Constant thickness, no taper, no brush texture.
- **Colour:** only black line and the peach head. Nothing else on the body, ever.
- **Ground:** in the reference he stands on a thick black ground line over a tan strip (`#C5B5A5`) on an off-white backdrop
  (`#F9FBFA`). That is a studio/turnaround setting, not the episode look; see section 3.

### Accessories (head-mounted, swappable, master character untouched)

Accessories are separate layers placed over the same head circle; the base character never changes.

| Accessory | From reference | Spec |
|---|---|---|
| Swimming goggles (ocean) | middle panel | Rounded-rect lens band across the eyes, pale lime lens (`#B8EC8A`), white/light-grey frame with a soft bevel, black eyes remain visible through the lens, strap implied by the frame wrapping the head. |
| Helmet + visor (space and similar) | right panel | Dark slate-blue shell cap over the top of the head, white visor panel with lime rim, eyes and smile visible on the visor. |
| Future (explorer hat, lab coat, hard hat) | n/a | Same rules: flat fills, same line weight, designed as an overlay, approved before use. |

### Expressions (face-only changes)

Swap eye and mouth shapes only, head circle never changes: neutral/smile, talk (mouth open cycle), surprised
(taller eyes, small "o" mouth), confused (one eye smaller, wavy mouth), laugh, panic, shiver, worried, proud.
Eyes stay black vertical pills; expression is carried by eye height, mouth shape and body pose.

### Pose and animation vocabulary

The 15 required poses (talk, point, surprised, confused, laugh, panic, swim, walk, hold object, explain diagram,
celebrate, look around, shrug, shiver, react to creature) are built by rotating the same limb lines. Squash/stretch is
allowed on the whole figure, never on line thickness. Presenter must interact with the world (point at, hide from,
hold measuring tape next to), not just stand in front of it.

### Hard rules for the presenter

1. No redesign without Josh's explicit permission.
2. No realistic proportions, shading, gradients or 3D rendering on the figure.
3. No added fingers, clothes, hair or shoes in the base design.
4. One master asset (`assets/characters/stickman/master`), read-only. Scenes reference it, never copy-edit it.

## 2. Environments and creatures, from ref 1

What the reference actually does (observed, not assumed):

- **Flat vector shapes.** Solid fills with a few hard-edged secondary tones and highlight shapes. No photoreal texture,
  no soft airbrushing on the creatures themselves. The glow is *around* things (bloom/soft halo), not painted into them.
- **No black outlines on the creatures.** Shape is defined by colour contrast against a dark background, with a lighter or
  darker same-hue rim and crisp white crescent highlights. *(This differs from the presenter's black outline. Josh asked for
  "bold outlines"; see Open Question Q1 below before we lock this.)*
- **Exaggerated proportions:** oversized heads, bulging eyes, big mouths and teeth, stylised fins as fans of simple shapes.
  A pattern of spots/dots on skin (octopus), segmented stripes (fish belly), teeth drawn as simple white triangles.
- **Eyes:** one large round eye with a coloured iris, dark pupil and a tiny white glint. Always readable at phone size.
- **Glow as a character device:** bioluminescent lures, tentacle tips, dashed light trails; cyan and magenta lights on dark.
- **Layered depth:** 3+ layers: dark silhouette shapes in the far background (big seabed forms, ghost-like fish), mid-ground
  creatures at full saturation, foreground particles. Far layers are desaturated and low contrast; near layers are brightest.
- **Scatter:** small bubbles (circles with slightly lighter ring), dots, tiny crabs/shrimp as sparkle-sized detail.
- **Labels:** tiny white rounded geometric sans-serif beside each animal (see section 5).

### Colour palettes (sampled from the references; final hexes to be confirmed at approval)

Global rule: every episode palette = **one dark background family + 3 to 5 saturated accent hues + white highlights.**

**Presenter / paper:** line `#0A0A0A`, skin `#F4DEC6`, paper `#F9FBFA`, ground `#C5B5A5`, goggle lens `#B8EC8A`.

**Deep ocean (from ref 1):**

| Role | Hex (approx.) |
|---|---|
| Water top (indigo) | `#37286B` |
| Water mid | `#241A5E` |
| Water bottom (near black) | `#040015` |
| Seabed/rock blues | `#364294`, `#2A2F7A` |
| Octopus orange / shade / rim | `#F28A17` / `#CA561B` / `#FCC256` |
| Anglerfish magenta / purple / fin pink | `#B21A7E` / `#6C2283` / `#E36BAE` |
| Bioluminescent cyan | `#2DB5E5` |
| Fish pale blue / belly teal | `#9DD6E7` / `#017161` |
| Crab mint | `#9ECEB6` |

**Per-zone shift (ocean episode):** the water gets darker as he descends. Sunlight zone: bright turquoise to aqua
(still the same flat-vector look, lighter base). Twilight: blue to indigo. Midnight, abyssal, hadal: the ref 1 palette,
getting closer to black. Each zone gets one named palette file; only the background and glow hues change, the
creature rules stay the same.

Future subjects (space, prehistoric, earth core) each get their own palette in the same construction
(dark or tonal background family + 3 to 5 saturated accents), added to this file and approved before use.

## 3. Composition: presenter in the world

- The stick-man is drawn on top of illustrated environments. Where it is both on a bright seabed and on a dark ocean
  scene, give him a **soft light rim / shadow-free halo only if needed for legibility** (white or pale-cyan glow ring around
  the black lines). Do not add outlines to him beyond the black he already has, and do not recolour him.
- Scale: the stick-man reads as a person next to creatures; size comparisons (whale vs bus vs Eiffel Tower) use
  true relative scale and are the one place accuracy beats cuteness.
- Underwater: no bubbles from his mouth unless intended; he floats/swims with goggles on in ocean episodes.
- Safe zones: for 9:16 Shorts keep key action in the centre 80% and leave the bottom 20% and top 10% free for platform UI.
  16:9 masters are composed so a centre crop still works.

## 4. Line, shape and rendering rules (global)

| Element | Rule |
|---|---|
| Presenter | Uniform black line, round caps, ~0.06 H. |
| Creatures and scenery | Flat colour shapes, no black outline (pending Q1), same-hue rim light, white highlight crescents, spots as decoration. |
| Gradients | Allowed on backgrounds (vertical depth fade) and glow halos only. |
| Shading | No realistic lighting, no physically based materials, no photo textures. |
| Edges | Crisp, vector-clean. Anti-aliased, never blurry except depth-of-field on far background layers and glow. |
| Shadows | None cast by the presenter. Soft darkening only, to suggest depth. |

## 5. Educational UI components (must look illustrated, same world)

Everything below is drawn in the same flat-vector cartoon language. Never use a corporate dashboard look,
realistic instrument dials, glossy glass or neumorphic panels.

- **Depth scale (left edge):** a vertical ruler built like a hand-drawn tape: chunky tick marks, round-capped lines,
  numerals in the title font. Current-depth marker is a chunky arrow or small bubble-shaped badge. Colours: off-white ticks
  and numerals on translucent dark strip; zone bands tinted in each zone's accent.
- **Depth counter:** big rounded number in the title font with a unit tag ("m"), in a pill or bubble badge that bobs slightly.
- **Pressure gauge:** a cartoon dial: thick circular body with a coloured rim (the zone accent), chunky pointer,
  3 clear colour bands (green, yellow, red), no tiny text. Presenter may hold it.
- **Thermometer:** simple tube with a bulb and a bold mercury fill that changes colour (warm orange to icy cyan).
- **Mini-map:** a little cartoon ocean cross-section with a bobbing dot (or a mini stick-man head) at current depth.
- **Animal labels:** small white label, rounded geometric sans-serif, with an optional hand-drawn leader line. Name first;
  depth range and size in a second line only when the narration talks about it.
- **Size-comparison props:** familiar objects (bus, Eiffel Tower, person) drawn in the same flat-vector style with the
  same palette; true to scale.
- **Source tag:** tiny bottom-corner text (e.g. "NOAA") in the label style; full references go in the description.
- **Icons:** thick-rounded, 2 to 3 flat colours, no outlines unless it is on the presenter's paper-coloured background.
- **Motion:** UI elements ease in with a small overshoot, never snap. No glassmorphism, no drop shadows beyond a faint glow.

## 6. Typography

- **Labels and body text:** a rounded geometric sans-serif, white on dark (the reference labels look like a Nunito/Quicksand
  style face; final font is chosen at approval from free, open-licence faces, e.g. Nunito or Fredoka).
- **Titles, counters, chapter cards:** the same family in a heavier weight; big, rounded, short.
- **Subtitles:** white text with a dark rounded plate or soft stroke for legibility; max 2 lines; synced to narration.
- All text must be spelled and number-checked in QC. No decorative or script fonts. Licence of every font recorded in `docs/SKILLS.md`-style notes.

## 7. Animation principles

- **Style:** limited 2D animation with personality: ease in/out, anticipation before a point or panic, overshoot on arrivals,
  squash and stretch on the presenter as a whole, settle moments.
- **Frame rate:** 30 fps master; animate on ones for camera and UI, on twos (15 fps feel) allowed for character poses to get
  a hand-drawn feel, applied consistently inside a scene.
- **Ambient life:** bubbles, floating particles, swaying plants, slow parallax drift, glow pulses on bioluminescent parts.
  Nothing is ever totally static.
- **Creatures:** bobbing, tail-sway and blink loops; they enter and exit with a clear gesture (anglerfish creeping in,
  octopus puffing past). The presenter reacts to them.
- **Easter eggs** (rubber duck, UFO/USO, lost sock on a cable) get a dedicated clear beat and a presenter reaction.
- **Transitions:** descending dissolves, bubble wipes, a drop through the water column. No cheesy template transitions.

## 7b. Camera and composition

- Layered 2.5D: background, mid-ground, creature layer, foreground particles, UI. Parallax between layers on camera moves.
- Camera moves: slow push-ins, gentle tracks alongside descent, occasional pull-back reveal for scale gags. Max one
  main move per shot. No handheld shake, no fast whip pans, except for a deliberate panic gag.
- Rule of thirds, presenter in a lower third or side third so creatures get room; leave breathing space at the top for labels.
- Every shot has one clear focal subject; background creatures are dimmed to support, not compete.
- Shot length: 2 to 6 seconds on average; a visual change at least every 5 seconds to keep retention.

## 8. What is explicitly out of style (reject on sight)

- Realistic or generic 3D render of anything, including the presenter.
- Stock photography or video, or footage of real animals.
- Corporate infographic or modern dashboard panels, glossy skeuomorphic gauges.
- Cute-baby / preschool styling (huge sparkly eyes, pastel everything, rainbow gradients).
- New characters that look like the presenter but different (no recolouring or redesign).
- Black-outlined creatures if Q1 is answered "keep flat" (and vice versa).
- Copies of other creators' mascots or characters, or any trademarked IP (see CLAUDE.md content rules).

## Open questions (need Josh's decision before lock)

- **Q1: Outlines on creatures.** Ref 1 has no black outlines on the animals; your brief asks for "strong outlines". Default
  here: flat shapes with crisp same-hue rims, as in the image. Alternative: add a thin darker-hue outline on creatures.
- **Q2: Presenter on dark water.** Black line on a dark background is invisible. Default: pale halo behind the
  presenter. Alternative: presenter always sits on a lighter "bubble" backdrop or his lines turn white underwater (this would be a
  redesign, so it needs your permission).
- **Q3: Fonts.** Default proposal: Nunito / Fredoka (SIL OFL). OK?
