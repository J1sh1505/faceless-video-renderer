# Faceless video pipeline

Code-only faceless story videos for YouTube Shorts, TikTok and Instagram Reels, plus long-form
compilations for YouTube. **No video-generation credits and no paid voice:** scenes are three.js
rendered through Remotion, the voice is Kokoro running locally, and music and sound effects are
synthesized in code, so they can never get a copyright claim.

Stories and scripts are kept out of this repo. Put each series in `stories/<name>/series.json` (git-ignored); `series/example` shows the format.

## What it does
- **Series parts (9:16, 60 s to ~2.5 min):** word-synced captions in the platform safe zone, a PART N
  label, rank letters, glitches, "System" windows, a cliffhanger and a "Comment PART 2 / Full story on
  YouTube" end card. Over 60 s for TikTok Creator Rewards, under 3 min so it counts as a Short / Reel.
- **Compilations (16:9 or 9:16, 10 to 20 min):** for series people are engaged with. Cuts the recaps and
  calls to action, adds a cold-open teaser, a new narrated intro and epilogue, chapter cards, a progress
  bar and a new music bed, and writes `chapters.txt`. The 3D world is re-rendered in widescreen, so it is a
  new video and not a re-upload of the Shorts.
- **Per-platform text** for each part in `upload.md`. Posting is manual for now.

## Setup (once)
Needs Node 20+, Python 3.10+ and ffmpeg.
```bash
cd video && npm install && cd ..
pip install -r pipeline/requirements.txt
bash pipeline/setup_models.sh        # Kokoro voice model, ~330 MB from GitHub
```

## Make a part
```bash
python3 pipeline/build_part.py stories/<name> --part 1 --stills        # ~1 min: voice, mix, contact sheet
python3 pipeline/build_part.py stories/<name> --part 1 --reuse-audio   # full render -> out/<slug>/part01/part01.mp4
```
On a 4-core CPU with no GPU a 60 s part renders in about 5 minutes.

## Make the full-story video
```bash
python3 pipeline/compile_series.py stories/<name>                    # 16:9
python3 pipeline/compile_series.py stories/<name> --format vertical  # 9:16
```

## Write a new series
Copy `series/example/series.json` to `stories/<name>/series.json`, change the style, voice and lines. Each line is one sentence with a
`shot` from `video/src/worlds/rank/shots.ts`. Claude knows the format: ask it to "write part 2 of my
series" and it will use the `series-pipeline` skill.

Voices: any Kokoro voice, e.g. `am_michael`, `am_onyx`, `am_fenrir`, `bm_george` (British), `af_heart`,
`af_bella`. Music moods: `mystery`, `epic`, `calm`, `tense` (see `music/README.md`).

## Claude skills
21 skill folders in `.claude/skills/`, each one read and checked before it was added. What each does,
why it is here, and what was rejected: [docs/SKILLS.md](docs/SKILLS.md).

## Licences
Our code: see each file. Kokoro-82M model: Apache-2.0. Fonts (Anton, JetBrains Mono): SIL OFL, in
`video/public/fonts`. Remotion: free for individuals and companies of up to 3 people. Vendored skills keep
their own LICENSE files.
