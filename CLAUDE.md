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
