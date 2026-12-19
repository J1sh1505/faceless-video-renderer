---
name: visual-quality-control
description: Inspect rendered frames and videos against the style guide and references and fix defects before anything is shown or shipped. Use after every render, before showing Josh a preview, and when modifying an approved asset.
---

# Visual quality control

Run on every preview and every final. Do not call something done until each check has been looked at, not assumed.

## Checks
1. **Reference match**: put a contact sheet of frames beside `docs/visual-references/` and list inconsistencies (palette, outlines, creature style, UI style, fonts). Fix them.
2. **Overlap**: no UI over the presenter, caption or other UI on any frame. Run the overlap checker and read `overlap-report.json`.
3. **Artefacts**: no black gaps, ghost shapes, shapes above the water line, seams in layers, popping parts, blank frames.
4. **Readability**: numbers and labels legible at phone size (check a Shorts crop). Captions inside safe zones.
5. **Motion**: something changes every 2-4 s, a new composition every 5-8 s, no idle presenter beyond about 3 s.
6. **Facts**: every number on screen matches the fact table and its source; examples labelled as examples; scales labelled when compressed.
7. **Audio**: voice clear over music, SFX synced to the visual hit, no clipping, loudness about -16 LUFS, captions in sync with the voice.
8. **Drift**: when an approved asset is modified, render it against the approved version and fix any drift first.
9. **Generated images**: shown to Josh in a contact sheet and approved before use.

## Method
Extract frames at key beats (`ffmpeg -ss T -i file -frames:v 1`), build a contact sheet, view it, write the defect list, fix, re-render only the affected frames, then encode once. Report honestly what failed and what is fixed.
