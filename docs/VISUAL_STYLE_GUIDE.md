# VISUAL STYLE GUIDE: educational cartoon channel

**Status: DRAFT v0.2 (Josh's decisions on outlines, glow, fonts and reference 3 incorporated), awaiting approval of the combined direction. Nothing here is locked until the approval gate in
`docs/VISUAL_APPROVAL_WORKFLOW.md` is passed.** After approval, this file is the single source of truth.

## 0. Authority and how to use this file

Three reference images are the visual authority. They live in `docs/visual-references/` (numbered as Josh numbers them):

| File | Role |
|---|---|
| `ref1-stickman-presenter.jpg` | **Reference 1, presenter.** Plain stick-man, goggles variant, helmet-and-visor variant. |
| `ref2-environment-creatures.jpg` | **Reference 2, world.** Deep-sea scene: dumbo octopus, anglerfish, grenadier fish, crabs, seabed, tiny labels. |
| `ref3-educational-ui.jpg` | **Reference 3, educational interface.** Depth scale, depth counter, pressure and temperature gauges, location map, size comparison, fact cards, quick-jump menu. |

If this document and a reference image disagree, the image wins and this document gets fixed (with Josh's say-so).
The look is: **a simple 2D stick-man presenter in colourful, soft-edged, glowing cartoon worlds, explained through a rounded, outlined cartoon interface.**
Not photoreal, not generic 3D, not slideshow PowerPoint, not preschool.

Note: the older three.js "In this town" blocky 3D look elsewhere in this repo is a different channel. It must not leak into this one.

## 0b. Locked decisions from Josh (19 Dec 2026)

1. **Creature outlines:** keep the outline-free illustrated style of reference 2: colourful shapes, shading, soft edges. Subtle darker same-hue
   edges for definition are allowed; **no thick black outlines on creatures.** The stick-man keeps his distinctive black outline.
2. **Presenter on dark water:** a soft pale glow behind him is allowed, subtle, **only when needed for visibility**. It must not look like a
   neon effect and must not change his appearance (his lines stay black, head stays peach).
3. **Fonts:** **Fredoka** for headings, titles and prominent numbers. **Nunito** for smaller labels, descriptions and supporting text.
4. **Reference 3 is the visual design reference for the interface.** It is a style reference, not a requirement to show every component at once.
   The UI adapts to the scene, stays readable and never covers the action.
5. Nothing goes into full production until Josh approves the combined direction (ref 1 + ref 2 + ref 3).

## 1. The presenter ("the stick-man"), from ref 1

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
- **Dark backgrounds:** see section 3 (subtle pale glow, only when needed).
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

## 2. Environments and creatures, from ref 2

What the reference actually does (observed, not assumed):
- **Colourful shaded shapes with soft edges.** Solid fills with secondary tones, simple shading and highlight shapes, as in the reference. No photoreal texture.
  The glow is *around* things (bloom/soft halo), not painted into them.
- **No thick black outlines on the creatures (locked).** Shape is defined by colour contrast against the dark background, soft edges, and an optional
  subtle darker same-hue edge or lighter rim, with crisp white crescent highlights. Black outlines belong only to the presenter and the UI frames (section 5).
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

**Deep ocean (from ref 2):**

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
(still the same flat-vector look, lighter base). Twilight: blue to indigo. Midnight, abyssal, hadal: the ref 2 palette,
getting closer to black. Each zone gets one named palette file; only the background and glow hues change, the
creature rules stay the same.

Future subjects (space, prehistoric, earth core) each get their own palette in the same construction
(dark or tonal background family + 3 to 5 saturated accents), added to this file and approved before use.

## 3. Composition: presenter in the world

- The stick-man is drawn on top of illustrated environments. On dark water he may get a **soft, pale (near-white to pale-cyan) glow behind him,
  low opacity, wide and blurred**, used only when the black lines would otherwise be hard to read. No hard rim, no saturated or coloured neon, no pulsing.
  His lines stay black and his head stays peach; the glow is a background effect, not a change to the character.
- Scale: the stick-man reads as a person next to creatures; size comparisons (whale vs bus vs Eiffel Tower) use
  true relative scale and are the one place accuracy beats cuteness.
- Underwater: no bubbles from his mouth unless intended; he floats/swims with goggles on in ocean episodes.
- Safe zones: for 9:16 Shorts keep key action in the centre 80% and leave the bottom 20% and top 10% free for platform UI.
  16:9 masters are composed so a centre crop still works.

## 4. Line, shape and rendering rules (global)

| Element | Rule |
|---|---|
| Presenter | Uniform black line, round caps, ~0.06 H. |
| Creatures and scenery | Colourful shaded shapes with soft edges, no black outline (locked), subtle darker same-hue edge for definition, same-hue rim light, white highlight crescents, spots as decoration. |
| Gradients | Allowed on backgrounds (vertical depth fade) and glow halos only. |
| Shading | No realistic lighting, no physically based materials, no photo textures. |
| Edges | Crisp, vector-clean. Anti-aliased, never blurry except depth-of-field on far background layers and glow. |
| Shadows | None cast by the presenter. Soft darkening only, to suggest depth. |

## 5. Educational UI components, from reference 3

Reference 3 sets the interface look. Observed:

- **Rounded outlined panels:** every panel is a chunky rounded rectangle with a thick dark-navy outline (`#002A7C`), a slightly lighter inner bevel/edge
  highlight, a mid-blue fill (`#0078E3`, brighter `#0584F9` edge) and a subtle top-down gradient. They look like cartoon sticker cards, not glass.
- **Title tabs:** each panel has a small pill tab overlapping its top edge (e.g. "Pressure", "Size Comparison", "Fun Fact!") with white Fredoka text on bright blue.
- **Big numbers:** gold/yellow (`#F0DA37` to `#FDD100`) Fredoka numerals with a dark outline and a tiny arrow or unit tag ("3,688 m", "10,935 m", "71%").
- **Text:** white, dark-outlined where over art. Titles and numbers in Fredoka, small captions in Nunito.
- **Icon per panel:** a small colour-flat cartoon icon (sun, jellyfish, trophy, lightbulb, star, warning mark, submarine, duck), thick rounded shapes, no realism.
- **Tiny creature icons** beside zone names use the outline-free creature style of ref 2.
- **Accent colours:** gold for numbers and trophies, red for danger (thermometer, "Extreme Pressure!" mark, `#F83134`/`#C4213E`),
  green for land/maps, the zone colour for the depth scale.

### Components (all drawn in this language)

| Component | Spec |
|---|---|
| **Depth scale** (left edge) | Tall rounded bar with chunky tick marks and metre labels (0, 200, 1,000, 4,000, 6,000, 10,935 m). Gradient from cyan (surface) to purple (deepest). Zone name cards hang off it, each with its depth range and a small creature icon. Current depth is a bubble marker on the bar. |
| **Depth counter** | Panel with title tab "Current Depth:" and a big gold number + "m", with a small down arrow while descending. Number counts smoothly. |
| **Pressure gauge** | Round dial in a thick rim, 3 colour bands (cyan to green, yellow, red), chunky needle, one short readout under it (e.g. "~369x surface"). Presenter may hold it. |
| **Temperature gauge** | Thermometer with round red bulb and red mercury (cooling shifts toward icy blue), readout such as "~4°C". |
| **Location indicator** | Small framed world map in flat green on blue with a red pin and a one-word tag ("Ocean", "Mariana Trench"). |
| **Size comparison** | Panel with the animal and familiar objects (bus, person) drawn to true relative scale, each with a speech-bubble style label (name and size). |
| **Fact card** | Panel with icon tab ("Ocean Facts", "Fun Fact!", "Extreme Pressure!", "Deepest Point"), one short line, one big number or picture. One fact per card. |
| **Quick-jump / chapter chips** | Stacked small rounded buttons with an icon (Marine Life, Landmarks, Shipwrecks, More Facts). Optional, mainly for the long-form chapter cards. |
| **Animal label** | Small white Nunito label with optional leader line; name first, depth/size on a second line only when narrated. |
| **Source tag** | Tiny bottom-corner text (e.g. "NOAA") in the label style; full references in the description. |

### Adaptive rules (important)

1. **Not everything at once.** Show only components the narration needs: usually the depth scale and one or two others. A scene with a creature
   close-up may show only the label. Hero moments (Challenger Deep) may take a full card.
2. **Never block the action.** Keep UI in the edge safe zones (left strip, top corners, bottom third), keep the presenter and the focal creature
   clear, and shrink or slide panels away when something important enters the frame.
3. **Integrated, not pasted:** panel fills are tinted toward the current zone palette (brighter blue near the surface, indigo to near-black deep down),
   the navy outline and Fredoka/Nunito text stay constant, so the interface belongs to the world at every depth.
4. **Motion:** panels pop in with a small overshoot and bob slightly; counters tick smoothly; they leave quickly. No snapping, no glassmorphism,
   no corporate dashboards, no realistic instruments.
5. **Readability on phones (v2, from design critique):** body text at least 19 px on a 720 p frame (about 2.6% of frame height), titles and tabs 23 px or more, numbers 50 px or more.
   Panel fills run `#0F73EA` to `#0650BE` so white text keeps at least 4.5:1 contrast (the lighter `#1496F7` top of reference 3 only reaches 3.1:1, so it is not used under text).
   Zone cards under white text use `#1573D8` or darker. At most 3 text lines per panel.
5b. **Panel texture:** each panel carries a glossy top highlight, an inner light rim and a few faint bubble rings, to match reference 3's watery feel.
6. **Facts shown in mockups are placeholders.** Numbers in reference 3 (e.g. "~369x", "5 metres", "1,000 times") illustrate the layout only; every real value on
   screen comes from the verified source list.

## 6. Typography (locked)

- **Fredoka** (rounded, heavy): headings, titles, chapter cards, panel tabs, depth counter and other prominent numbers.
- **Nunito:** smaller labels, descriptions, subtitles and supporting information.
- Both are SIL Open Font Licence, free to use. White text on dark/blue, dark outline or plate when over busy art. Max 2 lines for subtitles.
- No script or decorative fonts. All text spell- and number-checked in QC.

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
- Thick black outlines around creatures.
- Copies of other creators' mascots or characters, or any trademarked IP (see CLAUDE.md content rules).

## Open points before the combined direction is approved

- **Zone tinting of UI panels** (section 5, rule 3) is my reading of how reference 3's bright blue should coexist with reference 2's dark deep sea. The style board will show both so you can confirm.
- Exact hex values are sampled from phone screenshots; they are confirmed or adjusted at the style-board gate.

## 10. Approved production approach (19 Dec 2026, Ocean Depth Part 1)

Josh approved the Part 1 result. These are now the permanent method for future parts and new videos:
- **Plates, not primitives:** backgrounds, creatures and props are illustrated plates (generated by Josh in ChatGPT or the free Gemini app from the paste-ready prompt files, then keyed with `tools/plates/ingest.py`). Never replace them with code-drawn shapes.
- **Rigs:** creatures with moving parts (whale body, tail, flipper) are separate transparent images animated in code. Sprite sheets are sliced into individual fish.
- **Layers and camera:** far / rays / mid strip / creatures / presenter / foreground corners, each with its own parallax factor, driven by a keyframed camera (`tools/styleboard/part1_plates.js`).
- **UI:** the glossy kit in `lib4.js` (capsule depth scale, counter pill, zone chip, tabbed panels), over the art, never overlapping the presenter or captions (overlap checker runs on every frame).
- **Pacing:** hook in 3 s, a visual change every 2-4 s, no filler cards. Part 1 runs 1:23.
- **Gate:** every generated image goes to Josh as a contact sheet before use; previews are checked against the references before a full render.
- **Prompt style:** every image prompt repeats the full style block, names the size, asks for no text and no people, and uses a flat #00FF00 background for cutouts (no green in the artwork or glows).
- Approved Part 1 plates are locked: `/mnt/project-files/plates/ocean-part1/`. Part 2 brief: `/mnt/project-files/reports/ocean-part2-chatgpt-brief-and-images.md`.
- Voice: the Kokoro `am_michael` read is judged too robotic; improving it is an open task.

### Part 2 (Twilight Zone) notes, 19 Dec 2026
- Built with `tools/styleboard/part2_plates.js` (same plate method as Part 1). Plates are in `/mnt/project-files/plates/ocean-part2/` (20 plates, all approved-style); the renderer slices the sprite sheets (`lanternfish_school`, `jellyfish_school`, `glow_particles`) into single sprites.
- Depth counter continues from where Part 1 stops (380 m) to 1,000 m; scale maximum is 1,000 m. Zone chip changes to Midnight Zone at 1,000 m.
- Sourced facts: giant squid up to about 13 m including tentacles and eyes about 27 cm; elephant seals regularly dive past 1,500 m (northern record 1,735 m, southern 2,388 m); vampire squid at 600-900 m in the oxygen minimum zone; pressure at 1,000 m about 101 atm.
- Gags: UFO cameo is labelled "(Not real. Probably.)". The rubber duck, sock and Greenland-shark-only plates are spare (duck and sock unused).

### Part 3 notes (Midnight Zone, 1,000 to 4,000 m)
- Same UI kit, counter, voice and music as Parts 1 and 2. Zone chip is Midnight Zone; depth scale max 4,000 m with pins for the whale record and the wreck.
- The presenter switches to the yellow mini-sub (opaque dome, presenter drawn inside a clipped circle). Sub headlight beam is the `sub_lights` plate at low opacity, drawn under and over the creatures.
- Full-background plates (`midnight_deep`, `vent_field_far`, `deep_floor_ridge`) are cross-faded per scene. Foreground corner plates are dimmed (brightness 0.62) so they do not out-shine the deep scenes.
- Sprite sheets `marine_snow` and `vent_shrimp` are sliced by alpha projection (`ms_r*_c*`, `vs_r*_c*`); the last shrimp row merges and is not used.
- Verified facts used: Cuvier's beaked whale record dive 2,992 m (Schorr et al., PLOS ONE 2014) and 222 min dive (Quick et al., J. Exp. Biol. 2020); vent water over 300 C (NOAA reports up to about 340 C); Titanic wreck about 3,800 m; average ocean depth about 3,700 m. Colossal squid length (about 10 m) is an estimate and is labelled as one. Pressure at 4,000 m is computed as about 1 + depth/10.1 = about 397 atm.
- Not independently sourced, so not claimed on screen: temperature at 1,000 m.

### Part 4 build note (from Josh)
- Whenever the submarine is on screen in Part 4, make it look like it is driving downwards: nose pitched down about 12 to 18 degrees with a slight bob, propeller bubbles trailing up and back, the headlight beam angled down, and the background layers, marine snow and sea floor scrolling upwards (parallax) as the depth counter rises. Ease the pitch level when it stops at a stop-and-look beat (whale fall, wreck).

### Part 4 notes (The Abyss, 4,000 m to the deepest wreck)
- Sub pitches nose-down in proportion to descent speed (up to about 15 degrees), bubbles trail up, headlight beam follows the pitch, marine snow drifts upward and the sea floor rises into view. Pitch levels out at stop beats.
- Zone chip: Abyssal Zone 4,000 to 6,000 m, switching to Hadal Zone 6,000 to 11,000 m at the wreck. Edges vary by source (WHOI lists abyssal 3,000 to 6,500 m); the video follows the common 4,000 to 6,000 m split.
- Verified: deepest shipwreck explored is USS Samuel B. Roberts (DE-413), WWII US Navy destroyer escort, explored June 2022 by the crewed DSV Limiting Factor (Guinness: 6,865 m; other reports about 6,895 m, so the video says nearly 7,000 m and labels it "about 6,900 m"); the wreck is not named on screen and the wreck plate has no name. Whale falls can feed communities for decades and Osedax are mouthless, stomachless bone-eating worms (MBARI). Pressure at 6,000 m computed as about 595 atm. Not independently sourced: "close to freezing" at 4,000 m (the hadal source says just above freezing).
- Part 4 plates: all 16 present and keyed clean after a re-upload (the first zip was truncated). Wreck is a generic unnamed warship; hagfish, nodules, treasure chest and fish school are used as small extras.

### Part 5 notes (The Hadal Zone and the Mariana Trench, series finale)
- Same sub, UI and descent behaviour as Part 4. Counter runs 7,000 to 10,935 m (scale max 11,000); pins for the deepest fish (8,336 m) and the bottom. Hadal Zone chip is 6,000 to 11,000 m throughout.
- Everest check is drawn in world space: Everest plate upright with a surface line and a gold bracket (8,849 m vs 10,935 m leaves about 2,086 m of water). The tall one-person diver plate is rotated 180 degrees so it dives nose-down. `I()` now supports a CSS `mask` option (used to crop the Earth teaser to a circle).
- Verified: Challenger Deep about 10,935 m (Royal Museums Greenwich); first descent Don Walsh and Jacques Piccard, 23 Jan 1960, Trieste; James Cameron solo, 25 Mar 2012; deepest fish filmed 8,336 m, Pseudoliparis snailfish off Japan, depth limit hypothesis about 8,200 to 8,400 m (Natural History Museum); plastic litter reported at the bottom (2019 dive reports; sources disagree on the exact finder and depth, so the video says only that plastic litter has been found); hadal zone 6,000 to 11,000 m (WHOI). Pressure at 10,300 m computed as about 1,020 atm. "Fewer than a hundred people" is a safe bound (about 27 people by 2022 per the Wikipedia list). The Moon comparison was dropped because it is no longer reliable.
- Plates: 13 of 15 usable. `everest_flip` (optional) arrived truncated and `bubble_trail` (optional) is missing; neither is used.
- The ocean series ends here (Parts 1 to 5). The tease points to the next series, Earth's core.

### Channel voice and merged video (permanent)
- Narrator: Kokoro `af_heart`, speed 1.0, gap 0.1 s, with the `VOICE_POST` chain in `tools/styleboard/part1_voice.py`; final mix normalised to -16 LUFS. This replaced the earlier `am_michael` at 1.12x, which sounded robotic.
- Each part has two scripts: `partN_full.json` (standalone, with "Welcome back" and "Up Next") and `partN_merged.json` (continuous, no recap lines). Renderers take `MERGED=1` to drop the Up Next panels.
- The full video joins the merged renders with a 12-frame cross-dissolve at each join and one continuous audio mix (voice and cue tracks offset into one timeline, music and ambience generated once).
