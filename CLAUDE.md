# Project notes for Claude

- Faceless story channels (YouTube Shorts, TikTok, Reels + long-form compilations). Everything is made in code:
  three.js in Remotion (`video/`), Kokoro voice and synthesized audio (`pipeline/`). Never add paid
  video-generation or paid voice services without asking.
- Use the `series-pipeline` skill for any series, part or compilation work. Skill breakdown: `docs/SKILLS.md`.
- Content rules: original stories and characters only; no Roblox, Minecraft or anime IP, logos or names; no
  AI likeness of real people; never reuse another creator's script or footage (study structure with `rea-video`).
  Music only synthesized or properly licensed (see `music/README.md`).
- Do not set up posting to social accounts.
- Before adding a third-party skill, read its code (network calls, shell execution, secrets) and licence,
  and record it in `docs/SKILLS.md` with the commit it came from.
- `out/`, `models/`, `video/public/build/` are generated and git-ignored.
- Stories, scripts and outlines are private: never commit them. They live in `stories/` (git-ignored) and are
  passed to the renderer by path. `series/example` is the only series data in the repo.

## Educational cartoon channel (stick-man presenter): visual rules

Applies to every visual asset for the educational channel (ocean depth, space, earth core, timelines...).

- Before creating or changing any visual asset, read `docs/VISUAL_STYLE_GUIDE.md`. It is the permanent spec.
- The three images in `docs/visual-references/` (ref 1 stick-man, ref 2 environments and creatures, ref 3 educational UI) are the primary visual authority. Look at them again whenever designing a new element;
  if the guide and the images disagree, the images win.
- Reuse approved character, environment and UI assets. Keep proportions, colours and outlines identical to the guide.
- Do not introduce unrelated styles. Never replace the illustrated cartoon aesthetic with photorealism, stock footage or generic 3D.
- Creatures have no thick black outlines; the stick-man keeps his black outline. Fonts: Fredoka for headings/numbers, Nunito for labels.
- Never redesign the stick-man without Josh's explicit permission. Accessories are overlays; the master character is read-only.
- Educational UI (depth scale, gauges, labels, icons) must be drawn in the same illustrated style, never a corporate dashboard.
- Follow `docs/VISUAL_APPROVAL_WORKFLOW.md`: build a small prototype, render previews, compare with the references, list
  inconsistencies, fix them, then ask Josh for approval before producing more scenes. Approved assets are locked.
- When modifying an approved asset, run the visual regression comparison against the approved version and fix drift before continuing.
- Facts in educational scripts need sources (NOAA, NASA, USGS, journals); drop claims that cannot be verified.

## Project skills for the educational channel (`.claude/skills/`)

Invoke these during production; they hold the permanent rules:
- `cartoon-art-direction`: before creating or ordering any visual asset or image-generation prompt.
- `2d-character-animation`: for any stick-man or creature motion.
- `educational-storytelling`: for every script, caption and fact card (hook in 3 s, change every 2-4 s, sourced facts).
- `camera-choreography`: when planning shots and camera tracks.
- `video-production`: for building, rendering and exporting (tool choice in `docs/PIPELINE_EVALUATION.md`).
- `visual-quality-control`: after every render and before showing a preview.
- Also use `remotion-best-practices` for Remotion code and `skill-creator` when changing these skills.
- Use illustrated plates and separable creature parts rather than code-drawn basic shapes. Every generated image goes to Josh
  in a contact sheet for approval before it enters a video.

## Channel voice (permanent, chosen by Josh)

- Every video uses the same narrator: Kokoro `af_heart` (the warm female voice, sample "D"), speed 1.0 (never sped up), gap 0.1 s between lines.
- Post chain on the voice track (baked into `tools/styleboard/part1_voice.py` as `VOICE_POST`): `highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,equalizer=f=3200:t=q:w=1:g=2`. Loudness is normalised once on the final mix to -16 LUFS (TP -1.5).
- Script JSON for a part sets `"voice": "af_heart", "speed": 1.0`. Do not switch voice or speed without Josh's say-so. Free local voices only; no paid voice services.
- Write for the ear: short sentences, one idea per line, numbers spelled out, and a pause before reveals. Merged-video scripts do not say "Welcome back" or "Up next" (those belong only to the standalone versions).
