---
name: series-pipeline
description: Write, build and render multi-part faceless story series with this repo (three.js scenes in Remotion, local Kokoro voice, synthesized music), and compile a finished series into one 10-20 minute video with chapters. Use for "write part N", "render part N", "new series", "make the full video / compilation", or any change to the video pipeline.
---

# Series pipeline (this repo)

Code-only: no video-generation credits, no paid voice. Everything renders on the machine.

## Layout
- `series/<slug>/series.json`: the whole series: style, voice, music mood, every part's lines, the compilation plan.
- `pipeline/build_part.py`: one part -> `out/<slug>/partNN/partNN.mp4` (9:16) + `upload.md`.
- `pipeline/compile_series.py`: built parts -> `out/<slug>/compilation-<format>/` (16:9 or 9:16) + `chapters.txt`.
- `video/src/worlds/rank/`: the three.js world and its shot library (`shots.ts`). `video/src/components/`: captions, overlays.
- `pipeline/fvp/`: Kokoro voice, word timing, synthesized SFX, procedural music, mixing to -14 LUFS.

## Writing a part
1. Read the niche plan rules: original story, no real people, no copied scripts. Use `yt-script` to score
   the first line (the hook) and `ig-human` to strip AI-sounding phrases.
2. One sentence per line in `series.json`. Each line picks a `shot` from `video/src/worlds/rank/shots.ts`
   (`SHOTS`), optional params `p`, optional `sfx` (`whoosh`, `boom`, `glitch`, `shimmer`, `tick`, `riser`,
   `crowd`, with `@seconds` offsets), optional `pause`.
3. Part 1: 60-90 s (TikTok pays only on videos over 1 minute). Later parts up to ~2.5 min (Shorts and Reels
   cap at 3 minutes). Parts 2+ open with one `"role": "recap"` line. Every part ends on a cliffhanger line
   followed by a `"role": "cta"` line with `"shot": "end_card"`.
4. Write numbers as words ("seventy-two") so the voice reads them right.
5. A new shot type needs: a camera in `shots.ts`, what is visible in `RankWorld.tsx`, any 2D layer in `Overlays.tsx`.

## Building
```bash
python3 pipeline/build_part.py series/<slug> --part N --stills   # ~1 min: voice, mix, contact sheet
# look at out/<slug>/partNN/sheet.jpg: faces turned away, camera inside objects, unreadable captions
python3 pipeline/build_part.py series/<slug> --part N --reuse-audio   # full render (~5 min per minute of video on 4 cores)
```
Check the finished file with the `ffmpeg-skill` delivery check before posting.

## Compiling (only for series people are engaged with)
Rule of thumb: the last part still gets at least half of part 1's views and comments ask for more.
```bash
python3 pipeline/compile_series.py series/<slug> --stills          # QA
python3 pipeline/compile_series.py series/<slug>                   # 16:9 (default) or --format vertical
```
It cuts recaps and CTAs, adds the cold open, a new narrated intro and epilogue (both written in
`series.json` -> `compilation`), chapter cards, a progress bar and a new music bed. Paste `chapters.txt`
into the description. Use `yt-package` for the title and thumbnail.

## Rules
- Music must be synthesized (default) or a royalty-free file listed in `music/README.md`. Never trending songs.
- Original characters only. No Roblox, Minecraft or anime characters, logos or names.
- Studying a viral video: use `rea-video` for structure and pacing, then write our own story. Never reuse its script or footage.
- Do not post anywhere automatically; uploading is manual for now.
