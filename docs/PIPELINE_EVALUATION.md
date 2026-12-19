# Pipeline evaluation: Python, Remotion or Blender (19 Dec 2026)

Inputs: the ChatGPT 20 s prototype (Python, Pillow, NumPy, FFmpeg, two generated background plates) and our
renderers (Node + Playwright SVG layers, Remotion + three.js, Kokoro and numpy audio).

## What the prototype does well
- **Illustrated plates** (`surface.png`, `reef.png`) give instant richness; characters and creatures are procedural and animated on top.
- **Pace**: hook 0-2.4 s, swim 2.4-6.6, whale reveal 6.6-11.4, comparison 11.4-17, descent 17-20. A change every few seconds.
- **Camera**: tracking, pull-back reveal, scale comparison, descent. Short flash wipe on the first cut.
- **UI**: flat, minimal, readable depth gauge, captions synced to narration. Placeholder flite voice.
- Weak points: Pillow is CPU raster only, per-frame redraw is slow, no reusable layer or camera system, one big script.

## Options
| Option | Verdict |
|---|---|
| Keep Python only (Pillow) | Fine for a 20 s study. Slow, hard to reuse, weak text and UI. Keep Python for voice and audio only. |
| Remotion (React) | Best fit for plates as PNG layers, parallax, captions, UI and Shorts/long-form from one codebase. Free for up to 3 people. Add it for scene composition. |
| Existing Node + Playwright SVG renderer | Works and has the camera, parallax, UI kit and overlap checker. Keep it; migrate its scene logic (`camAt`, `layer`, UI kit) into Remotion components over time rather than rewriting now. |
| Blender | Not adopted. Second toolchain, 3D look conflicts with the illustrated style. Reconsider only for a true 3D scene (Earth core cutaway). |

## Recommendation
Hybrid, minimal rebuild:
1. **Art**: approved illustrated plates and separable creature parts (generated, shown to Josh first).
2. **Motion and UI**: keep the layered camera renderer; move to Remotion components as plates arrive.
3. **Audio and voice**: Python (Kokoro, numpy SFX), unchanged.
4. **Gate**: preview stills and a 20-30 s demo, overlap check, reference comparison, Josh's approval, then the full chapter.
