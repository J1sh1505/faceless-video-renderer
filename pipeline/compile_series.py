#!/usr/bin/env python3
"""Stitch a finished series into one long video with a new cold open, intro, epilogue and chapters.

    python3 pipeline/compile_series.py stories/<name>                      # 16:9, all built parts
    python3 pipeline/compile_series.py stories/<name> --format vertical    # 9:16 long-form
    python3 pipeline/compile_series.py stories/<name> --stills             # QA stills only

Only do this for series where people are clearly engaged (rule of thumb from the plan: the last
part still gets at least half the views of part 1, and comments ask for more).

What makes it a new video, not a re-upload (YouTube's reused-content rule):
- part badges, "comment PART 2" endings and recaps are cut, so it plays as one story
- a cold open teaser, a new narrated intro and a new epilogue that no part contains
- the 3D world is re-rendered at 16:9 (real widescreen shots), with chapter cards and a progress bar
- a new continuous music bed, plus chapters.txt for the description
Run build_part.py for each part first; this reuses their voice tracks and timings.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fvp import audio as A  # noqa: E402
from fvp import build as B  # noqa: E402

GAP = 0.45  # seconds of air between segments


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("series")
    ap.add_argument("--format", choices=["landscape", "vertical"], default="landscape")
    ap.add_argument("--parts", help="comma list, default: every part that has been built")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--frames", help="render only a frame range, e.g. 0-299, for a quick preview")
    ap.add_argument("--concurrency", type=int)
    a = ap.parse_args()

    s = B.load_series(a.series)
    comp = s.get("compilation", {})
    out_root = B.ROOT / "out" / s["slug"]
    built = {}
    wanted = [int(x) for x in a.parts.split(",")] if a.parts else [p["part"] for p in s["parts"]]
    for n in wanted:
        d = out_root / f"part{n:02d}"
        if (d / "timeline.json").exists() and (d / "voice.wav").exists():
            built[n] = (json.loads((d / "timeline.json").read_text()), A.read_mono(d / "voice.wav"))
        else:
            print(f"note: part {n} not built yet, skipping")
    if not built:
        raise SystemExit("No parts built. Run build_part.py first.")
    if len(built) < len(s["parts"]):
        print(f"warning: compiling {len(built)} of {len(s['parts'])} parts (preview). Normally compile a finished series.")

    titles = {p["part"]: p.get("title", f"Part {p['part']}") for p in s["parts"]}
    voice = A.Voice()
    pieces: list[np.ndarray] = []
    segments, events, chapters = [], [], []
    t = 0.0

    def add(kind: str, timed: list[dict], audio: np.ndarray, evs: list, chapter: str | None = None):
        nonlocal t
        dur = len(audio) / A.SR
        lines = B.to_frames(timed)
        frames = int(round(dur * B.FPS))
        if lines:
            lines[-1]["shotTo"] = frames
        seg = {"kind": kind, "from": int(round(t * B.FPS)), "durationInFrames": frames, "lines": lines}
        if chapter:
            seg["chapter"] = chapter
            chapters.append((t, chapter))
        segments.append(seg)
        pieces.append(audio)
        events.extend((t + e, n) for e, n in evs)
        t += dur
        pieces.append(np.zeros(int(GAP * A.SR), np.float32))
        t += GAP

    def cut(tl: dict, v: np.ndarray, idx: list[int]):
        """Voice + lines for the chosen line indices of a built part, re-based to 0."""
        ls = [tl["lines"][i] for i in idx]
        a0, a1 = max(0.0, ls[0]["start"] - 0.08), ls[-1]["end"] + 0.25
        timed = [{**ln, "start": ln["start"] - a0, "end": ln["end"] - a0,
                  "words": [{**w, "start": w["start"] - a0, "end": w["end"] - a0} for w in ln["words"]],
                  "cuts": [{**cc, "at": cc["at"] - a0} for cc in ln.get("cuts", [])]} for ln in ls]
        evs = [(e - a0, n) for e, n in tl["events"] if a0 <= e < a1]
        return timed, v[int(a0 * A.SR):int(a1 * A.SR)], evs

    # 1. cold open: the best moment, as a teaser
    co = comp.get("coldOpen")
    if co and co["part"] in built:
        tl, v = built[co["part"]]
        timed, au, evs = cut(tl, v, co["lines"])
        add("coldOpen", timed, au, evs)

    # 2. new narrated intro
    if comp.get("intro"):
        au, timed, evs = B.voice_lines(comp["intro"], s, voice, tail=0.3)
        add("intro", timed, au, evs)

    # 3. each part, story lines only (no recap, no call to action)
    for n in sorted(built):
        tl, v = built[n]
        idx = [i for i, ln in enumerate(tl["lines"]) if ln.get("role", "story") == "story"]
        timed, au, evs = cut(tl, v, idx)
        add("part", timed, au, evs, chapter=f"Part {n}: {titles[n]}")

    # 4. new epilogue and outro
    if comp.get("epilogue"):
        au, timed, evs = B.voice_lines(comp["epilogue"], s, voice, tail=0.3)
        add("epilogue", timed, au, evs, chapter="Epilogue")
    if comp.get("outro"):
        au, timed, evs = B.voice_lines([comp["outro"]], s, voice, tail=B.END_HOLD)
        add("outro", timed, au, evs)

    if not chapters or chapters[0][0] > 0:  # YouTube needs the first chapter at 0:00
        chapters.insert(0, (0.0, "Intro"))
    full = np.concatenate(pieces)
    d = out_root / f"compilation-{a.format}"
    d.mkdir(parents=True, exist_ok=True)
    print(f"mix: {len(full) / A.SR / 60:.1f} min, new music bed")
    s2 = {**s, "music": {**s.get("music", {}), "seed": s.get("music", {}).get("seed", 1) + 100}}
    B.mix_segment(full, events, s2, d / "mix.wav")
    rel = B.public_copy(d / "mix.wav", f"build/{s['slug']}/compilation-{a.format}/mix.wav")

    w, h = (1920, 1080) if a.format == "landscape" else (1080, 1920)
    props = {"width": w, "height": h, "fps": B.FPS, "durationInFrames": int(round(len(full) / A.SR * B.FPS)),
             "world": s.get("world", "rank"), "style": s["style"], "title": comp.get("title", s["title"]),
             "channel": s["channel"]["youtube"], "audio": rel, "segments": segments}

    (d / "chapters.txt").write_text("\n".join(f"{ts(c[0])} {c[1]}" for c in chapters) + "\n")
    (d / "description.md").write_text(description(s, comp, chapters))
    if a.stills:
        frames = [seg["from"] + seg["durationInFrames"] // 2 for seg in segments] + [segments[0]["from"] + 20]
        pf = d / "stills.props.json"
        pf.write_text(json.dumps(props))
        import subprocess
        subprocess.run(["node", "scripts/stills.mjs", "Compilation", str(pf.resolve()), str((d / "stills").resolve()),
                        ",".join(map(str, sorted(frames)))], cwd=B.VIDEO, check=True)
        return
    mp4 = d / f"{s['slug']}-full-{a.format}.mp4"
    B.render("Compilation", props, mp4, a.concurrency, frames=a.frames)
    print("done:", mp4)
    print(open(d / "chapters.txt").read())


def ts(sec: float) -> str:
    sec = int(sec)
    return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}" if sec >= 3600 else f"{sec // 60}:{sec % 60:02d}"


def description(s: dict, comp: dict, chapters: list) -> str:
    ch = "\n".join(f"{ts(c[0])} {c[1]}" for c in chapters)
    return f"""# {comp.get('title', s['title'])}

{s.get('logline', '')}

Every part of the series in one video, plus an ending that was not in the Shorts.

{ch}

An original story. Characters, script, voice and music are made by {s['channel']['name']}.
"""


if __name__ == "__main__":
    main()
