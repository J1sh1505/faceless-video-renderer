---
name: camera-choreography
description: Plan and animate virtual camera moves, parallax, reveals, zooms and layouts for scenes. Use when planning shots, building the camera track of a scene, or when a scene feels static.
---

# Camera choreography

## Shot vocabulary
wide establishing, medium, close-up, tracking (follows the subject), vertical descent, push-in zoom, pan, reveal (pull-back to show scale), parallax drift, comparison (side by side or stacked).

## Rules
- The camera is a keyframed object `{x, y, z, w, h}` with easeInOut interpolation (`camAt(t)` in `tools/styleboard/demo.js`). Never cut with an unmotivated jump.
- Parallax: layers move at different factors (far about 0.3, mid 0.6, subject 1, foreground 1.4). Foreground framing stays near constant size.
- Never leave the presenter parked in the same spot for more than about 3 s. Move the camera, move the presenter, or change the composition.
- Reveal scale with a pull-back (whale arrives, camera widens, buses and presenter appear at true scale).
- Descent: camera tilts down while the depth scale and counter tick in step; lighting darkens and cools with depth.
- Alternate: wide, close, wide. Vary layouts (full-width scene, split comparison, inset panel).
- Keep UI clear of faces and key subjects; leave caption and scale safe areas (see overlap check).
- Shorts (9:16): subject centred, UI stacked top and bottom, keep text inside the safe zone. Long-form (16:9): use the wider frame for side comparisons.

## Output
A shot list with start/end camera keyframes per scene, written before animating. Then render a preview strip and check with `visual-quality-control`.
