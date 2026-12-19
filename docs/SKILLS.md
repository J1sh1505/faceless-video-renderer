# Claude skills in this repo: what each one does and why it is here

All skills live in `.claude/skills/`. Claude Code loads them automatically when you open this repo,
so there is nothing to install. Each third-party skill was read file by file before it was added
(checks listed under "How they were vetted" at the bottom). Star counts on GitHub are easy to fake,
so they were not used to decide anything.

## Added (9 sources, 21 skill folders)

### 1. Our own: `series-pipeline`
- **What it does:** tells Claude how to use this repo end to end: write a part in `series.json`, build it
  (`build_part.py`), check stills, render, and later compile a finished series into one long video
  (`compile_series.py`).
- **Why:** it ties every other skill below to the code that actually makes the videos, so a request like
  "write and render part 2 of a series" works without explaining the setup each time.

### 2. `remotion-best-practices` (official, from remotion-dev/skills @ 5aa7ec5, 14 Dec 2026)
- **What it does:** Remotion's own guide for writing videos in React code: compositions, timing,
  sequencing, audio, captions, fonts, transitions, 3D with three.js, rendering. One router skill with
  13 sub-guides inside it.
- **Why:** Remotion is the engine every video here is rendered with. This stops Claude from writing
  Remotion code that is slow, flickers or breaks at render time.
- **Licence:** part of Remotion (Remotion licence: free for individuals and companies of up to 3 people).
- **Left out:** the separate SaaS, Studio-upgrade and licence skills (not needed for rendering our own videos).

### 3. YouTube skills (from Jakeschincariol/youtube-agent-skill @ a2feb21, MIT): `yt-script`, `yt-shorts`, `yt-package`, `yt-chapters`, `yt-retention`, `yt-viral`, `yt-seo`, `yt-plan`, `yt-comment`, `yt-audit`, `yt-edit`
- **What they do:** write scripts from 21 scored hook formulas (`hookscore.py` actually scores them),
  lint a title and thumbnail as one pair, write chapters, read retention graphs to find where people
  leave, rank a niche by "outlier" videos, plan a week, reply to comments.
- **Why:** they make the content better, not just made. Every part's first line should be run through
  `yt-script`'s hook scorer, and `yt-chapters` / `yt-package` are used for the long compilations.
- **Check result:** 6 small Python scripts, standard library only, no network calls, read only the file you give them.
- **Note:** they look for a voice profile at `~/.claude/youtube/voice.md`. A template is in `docs/templates/youtube-voice-template.md`.

### 4. Instagram skills (from Jakeschincariol/instagram-agent-skill @ d03c56b, MIT): `ig-reel`, `ig-caption`, `ig-human`, `ig-repurpose`
- **What they do:** Reel beat sheets and hook scoring, captions, an "AI slop" detector that flags
  generic AI-sounding phrases (`ig-human`), and repurposing one video for each platform.
- **Why:** YouTube now demonetizes generic AI content, and `ig-human` catches the phrases that make a
  script sound machine-made. `ig-repurpose` helps write different captions for TikTok, Reels and Shorts.
- **Left out:** DM, story, carousel, profile and comment skills (for personal accounts, not faceless channels).
- **Check result:** standard library Python only, no network.

### 5. `ffmpeg-skill` (from kajisho5/ffmpeg-skill @ 041d3f3, MIT)
- **What it does:** 41 local FFmpeg tools with a "probe, plan, run, verify" workflow: cut, join, resize
  for each platform, loudness to -14 LUFS, burn subtitles, silence removal, delivery checks per platform.
- **Why:** the final step for every upload: per-platform exports, checking a file meets TikTok / Reels /
  Shorts specs, and fixing anything Remotion did not.
- **Check result:** stdlib Python calling local `ffmpeg`/`ffprobe` only. It refuses URLs as inputs
  (local files only). No `shell=True`, no network.
- **Left out:** its MCP server, demos, benchmarks and website (the skill and scripts are all we need).

### 6. `town-rule-reels` (from playlikemen/roblox-reels-skill @ fd5397d, MIT, renamed)
- **What it does:** a complete "In this town, [strange rule]" reel built in three.js inside Remotion:
  rule-story script shape, Kokoro voice, word-synced shots, toon 3D town, drawn faces, stickers,
  Shorts-safe captions and frame-by-frame QA. Comes with a working template (`templates/hat-town`).
- **Why:** this is the "In this town" format from the niche plan, built the same way as our pipeline
  (three.js, no game engine, no AI video credits). It was the best of the five "In this town" skills checked.
- **Changes made:** renamed so no Roblox name appears in commands; the 3 bundled MP3s were **removed**
  because they have no licence (a Content ID risk); `build.sh` now makes a synthesized music bed and
  whooshes from `pipeline/town_audio.py`; added a brand rule (original blocky characters, never Roblox
  names, logos, avatars or fonts).
- **Check result:** small Python/shell scripts, local only; the optional preview server binds to 127.0.0.1 only.

### 7. `town-rule-guide` (from laSenu/roblox-in-this-town @ b135266, MIT, renamed)
- **What it does:** the know-how behind the format: what the viral ones have in common (measured), story
  and hook shape, places, faces, camera and about 75 solved pitfalls.
- **Why:** knowledge only (no code). Used for the story and direction of rule-story shorts.
- **Changes made:** renamed, and a note at the top to skip its Roblox Studio steps, because we render
  with three.js and must not use the Roblox brand.

### 8. `rea-video` (from JuneYaooo/rea-video @ d209d14, Apache-2.0, the original)
- **What it does:** takes a video file and breaks it down shot by shot: whether each shot is filmed, AI,
  3D or code-rendered, the captions and stickers on top, voice / music / SFX and the edit rhythm, and
  writes a remake plan.
- **Why:** to study viral Shorts you find (with vidIQ or by hand) and copy their **structure and pacing**,
  then build our own scripts and three.js scenes from that. Never copy a video's script, characters or
  footage: that breaks YouTube's reused-content rule and risks copyright strikes.
- **How to use here:** install the CLI once (`pip install "git+https://github.com/JuneYaooo/rea-video@d209d14"`),
  then ask Claude "break down this video with rea-video". It works without any API key (Claude reads the
  frames itself). The skill is written in Chinese but answers in the language you ask in.
- **Check result:** Apache-2.0; no telemetry, no `shell=True`/`eval`. Network use is (a) optional vision
  APIs only if you add a key (Gemini or an OpenAI-compatible one) and (b) one-time model downloads from
  GitHub releases and ModelScope for audio separation, OCR and speech. One audio-separation model comes
  from a third-party GitHub release (`xuankhanh/MediaDownloader`), which is the least trusted link; it is
  only fetched if you ask it to separate music from sound effects.
- **Ignore:** its suggestions to use ChatCut or capsule-cinema (paid / credit-based) for remakes. We remake
  in code with this repo.
- **Copies checked:** freezer71/rea-video is actually a different project ("capy-motion"), not a copy.

### 9. Free voices: Kokoro-82M (not a skill, built into the pipeline)
- **What it does:** a local text-to-speech model, 54 voices, runs on a normal CPU about 3 times faster
  than real time. Used by `pipeline/fvp/audio.py`.
- **Why:** free forever, no account, and the model is Apache-2.0, so it is fine on monetized channels.
- **Compared with town-story-engine's "free voices":** that project's default free voice is **edge-tts**,
  which uses Microsoft's online read-aloud service unofficially. It works, but it is a grey area for
  commercial use and could stop working at any time, so we did not use it. Its offline option is Kokoro,
  the same model we use. ElevenLabs' free tier has no commercial licence; the Starter plan ($6/month) is
  the cheapest legal upgrade if you ever want a premium voice for one flagship channel.

## Image generation (Gemini "Nano Banana"), vetted, not yet in use

| Repo | Commit | Licence |
|---|---|---|
| zhongweili/nanobanana-mcp-server (v0.7.0) | `a7810f903658d9204b2ca87f33145d98c4308440` | MIT |

- **Network:** only Google's Gemini API through the `google-genai` SDK. There are no hard-coded hosts. Optional
  `GEMINI_BASE_URL`, and opt-in https image sources (off by default, SSRF-pinned).
- **Shell / code execution:** none in the server. `subprocess` appears only in `scripts/upload.py` (PyPI publishing),
  which we never run. No `eval`, `exec`, `base64` payloads or `pickle`.
- **Secrets:** reads `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) from the environment only. The key is never committed.
- **Spend guard:** asks for confirmation above $0.50 per call, local daily cap $10, 10 generation calls per minute.
- **Tools:** `generate_image`, `edit_image`, `upscale_image`, `layer_image` (splits an image into a background plus
  transparent layers), `list_images`, `list_models`.
- **Rules for use:** paid, so only with Josh's OK and his key. Quote the cost first. Show every generated image in a
  contact sheet for approval before it goes into a video.
- **Install (needs the key):** `claude mcp add nanobanana -e GEMINI_API_KEY=<key> -- uvx nanobanana-mcp-server@latest`

## Added 19 Dec 2026 for the animation upgrade

| Skill | Source | Commit | Licence |
|---|---|---|---|
| skill-creator | anthropics/skills, `skills/skill-creator` | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 (`LICENSE.txt` in the folder) |
| remotion-best-practices (+ sub-skills) | remotion-dev/skills | `5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a` (already installed, re-verified identical) | Remotion licence, free up to 3 people |

Vetting: skill-creator's scripts shell out only to `claude -p` (`run_eval.py`, `improve_description.py`) for its eval loop and
read no secrets; no other network calls. The Remotion repo has no executable code beyond its own sync scripts; example files
mention map API keys as placeholders (`YOUR_API_KEY`); `remotion-license` describes an optional paid checkout we do not use.
The six project skills (cartoon-art-direction, 2d-character-animation, educational-storytelling, camera-choreography,
video-production, visual-quality-control) are our own, validated with skill-creator's `quick_validate.py`.

## Looked at and not added

| Repo | Why not |
|---|---|
| CocajolaOffical/town-story-engine | Free voice is edge-tts (grey area, above). It also downloads real Roblox avatars and clothing through Roblox's API, which puts Roblox's brand in the video. Its useful ideas are already covered by `town-rule-reels`. |
| vladgermanyuk/in-this-town-3d, Stupi9/snx-style-skills | Use Blender, a second 3D toolchain. We already render 3D in three.js. |
| mromidev/claude-animated-shorts | Ships frames from another creator's channel as "private study material", and its rules are one person's personal settings. Its useful parts (three.js + Remotion method, QA) are already inside `town-rule-reels`. |
| fahniazz/claude-shorts-skills | Minecraft-themed skills (another brand risk). Its caption rules are already inside `town-rule-reels`. |
| Vincentwei1021/anything2explainer | PolyForm **Noncommercial** licence: cannot be used on monetized channels without paying the author. |
| doorlessai/stickman-video-director | MIT and fine, but a 1.1 GB repo for a stickman style we are not using yet. Worth adding if you start a stickman explainer channel. |
| gyoridavid/short-video-maker | Archived on 1 Dec 2026 (no more fixes). Used only as a reference for this pipeline. |
| ScrapeCreators/social-media-research-skills, TubeLabHQ/youtube-research-skills | Need paid API credits. |
| Remotion's SaaS / Studio / licence skills | Not needed to render our own videos. |

## How they were vetted
For each repo: cloned at a fixed commit, read every SKILL.md for hidden instructions, listed every
script, and searched the code for network calls (`urllib`, `requests`, `fetch`, `curl`), shell execution
(`shell=True`, `os.system`, `eval`, `exec`), encoded payloads (`base64`) and reads of secrets or
environment variables. Checked the licence allows commercial use, and checked bundled media (images,
music) for licences. The commit each skill came from is listed above, so an update can be re-checked before
it is pulled in.
