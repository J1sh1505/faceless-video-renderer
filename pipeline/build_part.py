#!/usr/bin/env python3
"""Build one part of a series: voice -> timings -> music/SFX mix -> 9:16 Remotion render.

    python3 pipeline/build_part.py stories/<name> --part 1            # full render
    python3 pipeline/build_part.py stories/<name> --part 1 --stills   # QA contact sheet only (fast)

Output goes to out/<slug>/partNN/: partNN.mp4 (ready to post), mix.wav, voice.wav,
timeline.json (used later by compile_series.py), stills/, and upload.md with per-platform text.
"""
import argparse
import shutil
import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fvp import audio as A  # noqa: E402
from fvp import build as B  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("series")
    ap.add_argument("--part", type=int, required=True)
    ap.add_argument("--stills", action="store_true", help="render QA stills instead of the video")
    ap.add_argument("--reuse-audio", action="store_true", help="skip TTS/mix if already built")
    ap.add_argument("--concurrency", type=int)
    ap.add_argument("--scale", type=float, help="e.g. 1.3333 for a 1440x2560 export")
    ap.add_argument("--world", help="override the series world, e.g. rank2d for the 2D comic version")
    a = ap.parse_args()

    s = B.load_series(a.series)
    part = B.part_of(s, a.part)
    total = len(s["parts"])
    world = a.world or s.get("world", "rank")
    out = B.ROOT / "out" / s["slug"] / f"part{a.part:02d}" if not a.world else B.ROOT / "out" / s["slug"] / f"part{a.part:02d}-{a.world}"
    out.mkdir(parents=True, exist_ok=True)
    if a.world:  # same voice and mix as the default version, so the two compare like for like
        base = B.ROOT / "out" / s["slug"] / f"part{a.part:02d}"
        for f in ("timeline.json", "mix.wav", "voice.wav"):
            if (base / f).exists() and not (out / f).exists():
                shutil.copy(base / f, out / f)
        a.reuse_audio = True

    tl_file = out / "timeline.json"
    if a.reuse_audio and tl_file.exists() and (out / "mix.wav").exists():
        tl = json.loads(tl_file.read_text())
    else:
        print(f"voice: {len(part['lines'])} lines with Kokoro '{s['voice']['name']}'")
        voice, timed, events = B.voice_lines(part["lines"], s, tail=B.END_HOLD)
        A.write_mono(out / "voice.wav", voice)
        print("mix: music + sfx, -14 LUFS")
        B.mix_segment(voice, events, s, out / "mix.wav", seed_offset=a.part)
        tl = {"seconds": round(len(voice) / A.SR, 3), "lines": timed, "events": events}
        tl_file.write_text(json.dumps(tl, indent=1))

    rel_audio = B.public_copy(out / "mix.wav", f"build/{s['slug']}/part{a.part:02d}/mix.wav")
    lines = B.to_frames(tl["lines"])
    duration = int(round(tl["seconds"] * B.FPS))
    if lines:
        lines[-1]["shotTo"] = duration
    props = {
        "width": 1080, "height": 1920, "fps": B.FPS, "durationInFrames": duration,
        "world": world, "style": s["style"],
        "series": {"title": s["title"], "part": a.part, "totalParts": total,
                   "next": a.part + 1 if a.part < total else None},
        "cta": {"youtube": s["cta"]["youtube"],
                "nextPart": s["cta"]["nextPart"].replace("{next}", str(a.part + 1)) if a.part < total else "",
                "channel": s["channel"]["youtube"]},
        "showBadge": s.get("badge", True), "hook": part.get("hook"), "audio": rel_audio, "lines": lines,
    }

    if a.stills:
        sheet(props, out)
        return

    mp4 = out / f"part{a.part:02d}.mp4"
    B.render("SeriesPart", props, mp4, a.concurrency, scale=a.scale)
    (out / "upload.md").write_text(upload_text(s, part, total, tl["seconds"]))
    print(f"done: {mp4} ({tl['seconds']:.1f}s)")


def sheet(props: dict, out: Path) -> None:
    """One still from the middle of every shot (two for long shots), tiled into a contact sheet."""
    d = out / "stills"
    if d.exists():
        for f in d.glob("*.jpg"):
            f.unlink()
    frames = []
    for ln in props["lines"]:
        a, b = ln["from"], ln.get("shotTo", ln["to"])
        frames += [a + (b - a) // 4, a + 3 * (b - a) // 4] if b - a > 78 else [(a + b) // 2]
    props_file = out / "stills.props.json"
    props_file.write_text(json.dumps(props))
    subprocess.run(["node", "scripts/stills.mjs", "SeriesPart", str(props_file.resolve()), str(d.resolve()),
                    ",".join(map(str, frames))], cwd=B.VIDEO, check=True)
    files = sorted(d.glob("*.jpg"))
    cols = 6
    rows = (len(files) + cols - 1) // cols
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-pattern_type", "glob", "-i", str(d / "*.jpg"),
                    "-vf", f"scale=270:-1,tile={cols}x{rows}:padding=6", "-frames:v", "1", "-update", "1",
                    str(out / "sheet.jpg")], check=True)
    print("sheet:", out / "sheet.jpg")


def upload_text(s: dict, part: dict, total: int, seconds: float) -> str:
    n = part["part"]
    hook = part["lines"][0]["text"]
    tags = "#story #anime #manhwa #system #shorts"
    nxt = f"Part {n + 1} drops next. " if n < total else ""
    return f"""# {s['title']}: Part {n} ({seconds:.0f}s)

## YouTube Shorts
Title: {s['title']} (Part {n}) | {part['title']}
Description: {hook} {nxt}Full series playlist on the channel.
Related video: link Part {n + 1} once it is up, then the full compilation.

## TikTok
Caption: Part {n}: {part['title']} | Full story on YouTube {s['channel']['youtube']} {tags}
Add to the "{s['title']}" profile playlist.

## Instagram Reels
Caption: Part {n}: {part['title']}. {nxt}Full story on YouTube, link in bio. {tags}

## Checklist
- Music and SFX are synthesized in code (no Content ID risk). Voice: Kokoro (Apache-2.0).
- Under 3 minutes, 9:16, so it counts as a Short / Reel. Over 60 s, so it is eligible for TikTok Creator Rewards.
"""


if __name__ == "__main__":
    main()
