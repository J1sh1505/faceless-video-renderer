# Visual approval and regression workflow

Applies to the educational cartoon channel. Goal: Josh's three reference images (stick-man, environments and creatures, educational UI) stay the authority, and nothing
scales up until the look is approved.

## Gates

1. **G0, docs (now).** `VISUAL_STYLE_GUIDE.md`, this file, and the CLAUDE.md rules. Q1 to Q3 are answered and recorded in the guide (section 0b).
2. **G1, style board.** One still image sheet: the presenter (plain, goggles, helmet) in 6 expressions and 6 poses, 3 creatures
   (octopus, anglerfish, one fish), one environment per two zones, and every UI component. Rendered, placed next to the
   reference images, and annotated with a pass/fail list against the guide. Josh approves, or sends corrections.
3. **G2, 10 to 15 second animated prototype.** Presenter talks, points, reacts to a creature, with bubbles, parallax,
   depth scale, counter and one gauge. Preview render plus stills. Again compared with the references and annotated.
4. **G3, one full polished scene** with narration and sound effects. Approval locks assets.
5. **LOCK.** Approved assets are tagged and copied to `assets/approved/vN/` (read-only by convention). Only after G3 does
   Claude produce more than the single prototype scene.

Each gate ends with a message to Josh containing: the renders, the side-by-side with the references, a list of differences found,
what was corrected, and one explicit question: approve or revise?

## Side-by-side check (every gate)

Checklist run against `docs/visual-references/`:
- Presenter: head circle, 40% head ratio, black uniform line, eye pills, smile arc, no hands/feet, peach fill only.
- Creatures: flat vector, glow, exaggerated shapes, same palette family as ref 1.
- UI: matches ref 3 (rounded outlined panels, gold numbers, Fredoka/Nunito), adaptive and not covering the action, nothing corporate or realistic.
- Palette: only guide colours; per-zone darkening applied.
- Photoreal/3D/stock leakage: none.

## Visual regression after lock

Whenever an approved character, environment or UI component is touched:
1. Render the approved version and the new version from the same stills list (fixed frames/poses) into `out/regression/`.
2. Make a contact sheet old vs new; check numeric deltas (line width, head ratio, palette hexes) with the script in `tools/`
   once it exists.
3. Any unintended difference is fixed before continuing. Intended changes need Josh's permission and a new approved version
   (`vN+1`); old versions stay.

## Recommended technical route (to be confirmed at G1, nothing built yet)

- Stay in **layered 2D** (vector shapes plus parallax). Candidate engines: Blender Grease Pencil / planes (your suggestion), or our existing
  Remotion setup with SVG layers. Remotion already renders deterministically in code, handles UI overlays,
  captions and Kokoro-timed narration, and avoids a Blender install on the render server. Blender is better if we
  want painterly 2.5D camera depth or heavy glow compositing. The G1 prototype is made in one of them and
  judged against the references; I will recommend one with evidence rather than commit blind.
- Master character as a single rig definition (head, 2 arms, 2 legs, face layers) in a read-only asset file; scenes reference it.
- Scene config as data (JSON) driving pose, environment, depth, UI toggles, so scripts become renders without hand-coding.
- No paid generation or voice services (see CLAUDE.md). AI image generators are not used to draw assets, which keeps style under our control.
