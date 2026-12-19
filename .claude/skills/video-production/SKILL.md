---
name: video-production
description: End-to-end production workflow and tooling for the educational channel, from script, voice, layers, render, audio mix and export, plus which tool to use (Python, Remotion, Playwright/SVG renderer). Use when building, rendering or exporting any demo, part, Short or compilation.
---

# Video production

## Pipeline (reuse, do not rebuild)
1. Script and fact table (`educational-storytelling`), private in `stories/`.
2. Voice: local Kokoro (`pipeline/`, `part1_voice.py`), timeline JSON with line start/end times.
3. Art: approved plates and rigs (`cartoon-art-direction`). Images only enter after Josh's approval.
4. Scene render: the layered renderer in `tools/styleboard/` (`demo.js`: SVG layers with a keyframed camera, Playwright screenshots) for educational parts; Remotion in `video/` for the story channels and for captions and composition when plates are PNG layers.
5. Audio: synthesized music pad, ambience and SFX cues mixed under the voice (`demo_audio.py`), loudnorm I=-16.
6. Encode with ffmpeg (libx264, yuv420p, aac). Shorts 1080x1920, long-form 1920x1080. Use the `ffmpeg-skill`.
7. Quality gate (`visual-quality-control`), then deliver to `/mnt/project-files/videos/`.

## Tooling decision (see `docs/PIPELINE_EVALUATION.md`)
- Keep Python for audio and voice. Keep the Node/Playwright layered renderer for what exists. Adopt Remotion for compositions that are mostly PNG plates, captions and UI, using the `remotion-best-practices` skill. Do not adopt Blender: it is a second 3D toolchain and the look is 2D illustration.

## Rules
- Preview first: render stills at key beats and a 20-30 s demo, inspect, compare with references, fix, ask Josh, only then render a full chapter.
- Never add paid video or voice generation without asking. Do not set up posting to social accounts.
- Music only synthesized or properly licensed. Generated files go to git-ignored `out/`; only code and docs are committed.
- Develop on the session branch in both repos and mirror the tools.
