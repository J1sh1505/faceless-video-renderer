---
name: 2d-character-animation
description: Animate the stick-man presenter and illustrated creatures with rigs, poses and keyframes. Use when adding or changing any character or creature motion, lip-flap, walking, swimming, jumping, reactions or secondary motion.
---

# 2D character animation

## Principles
- Every character is a rig of independent parts. Nothing slides as one rigid sprite.
- Pose object for the stick-man: `{la, ra, ll, rl, lean, crouch, body, hop}` (angles in degrees, 0 = down). See `tools/styleboard/lib.js` `stickman()`.
- Vocabulary: stand, walk, run, crouch, jump, land, swim (flip + heading), float, point, wave, react (surprise, brace, wow).
- Timing: anticipation (crouch) before a jump, follow-through and overshoot on landings, ease in/out on everything (`kf()` easeInOut). No linear motion except constant drifts.
- Secondary motion on every creature: tail wag, flipper beat, fin flutter, slow drift, blink. Whales are slow and heavy; fish are quick and twitchy; schools move as one with small offsets.
- Faces: chosen from the voice envelope (lip-flap) plus a timed blink. The face states stay inside the approved set.
- Swim fins are an overlay on the feet; goggles and snorkel are head overlays. Master character stays read-only.
- Presenter scale is true to the facts on screen (about 89 px per metre in the demo) so comparisons stay honest.

## Creature rules
- Outline-free, painterly. Animate parts separately (body bob, tail, flipper, eye blink).
- Loop idle cycles so any shot length works. Never freeze a creature mid-shot.
- Species accuracy first (blue whale mottled blue-grey with a small dorsal fin and throat pleats; leatherback or green turtle shell shape; anglerfish lure).

## Checks
- No part detaches, no limb pops between keyframes, feet stay on ground when walking.
- Check overlap of presenter and UI on every frame (`overlap-report.json` in the demo renderer).
- Verify with a contact sheet of frames at the key beats, then `visual-quality-control`.
