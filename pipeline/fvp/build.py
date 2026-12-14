"""Series -> voice, timings, audio mix, Remotion props, render."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
from pathlib import Path

import numpy as np

from . import audio as A
from . import music as M

ROOT = Path(__file__).resolve().parents[2]
VIDEO = ROOT / "video"
FPS = 30
LEAD_IN = 0.15        # seconds of silence before the first line
LINE_GAP = 0.16       # default breath between lines
END_HOLD = 2.0        # seconds the end card stays after the CTA line


def load_series(path: str | Path) -> dict:
    p = Path(path)
    if p.is_dir():
        p = p / "series.json"
    s = json.loads(p.read_text())
    s["_dir"] = str(p.parent)
    return s


def part_of(series: dict, n: int) -> dict:
    for p in series["parts"]:
        if p["part"] == n:
            if p.get("status") == "outline" or not p.get("lines"):
                raise SystemExit(f"Part {n} is still an outline. Write its lines in series.json first.")
            return p
    raise SystemExit(f"Part {n} not found")


def _parse_sfx(spec: str) -> tuple[str, float]:
    name, _, at = spec.partition("@")
    return name, float(at or 0)


def voice_lines(lines: list[dict], series: dict, voice: A.Voice | None = None,
                tail: float = 0.4) -> tuple[np.ndarray, list[dict], list[tuple[float, str]]]:
    """Synthesize each line separately, then lay them on one timeline.

    Returns (voice at 48 kHz mono, timed lines, sfx events)."""
    v = voice or A.Voice()
    vc = series["voice"]
    chunks = [np.zeros(int(LEAD_IN * A.SR), np.float32)]
    t = LEAD_IN
    timed, events = [], []
    for ln in lines:
        speech = A.resample(v.say(ln["text"], vc["name"], ln.get("speed", vc.get("speed", 1.0)),
                                  vc.get("lang", "en-us")), A.VOICE_SR, A.SR)
        dur = len(speech) / A.SR
        gap = ln.get("pause", LINE_GAP)
        words = A.estimate_words(ln["text"], t, t + dur)
        cuts = []
        for c in ln.get("cuts", []):
            at = words[min(c["at"], len(words) - 1)]["start"] if words else t
            cuts.append({"at": at, "shot": c["shot"], "p": c.get("p", {})})
            for spec in c.get("sfx", []):
                name, off = _parse_sfx(spec)
                events.append((at + off, name))
            if c.get("p", {}).get("trans") == "whip":
                events.append((at, "swish"))
        timed.append({**ln, "start": round(t, 3), "end": round(t + dur, 3), "words": words, "cuts": cuts})
        chunks += [speech, np.zeros(int(gap * A.SR), np.float32)]
        t += dur + gap
    chunks.append(np.zeros(int(tail * A.SR), np.float32))
    return np.concatenate(chunks), timed, events


def mix_segment(voice: np.ndarray, events: list[tuple[float, str]], series: dict, out: Path,
                seed_offset: int = 0) -> None:
    mc = series.get("music", {})
    seconds = len(voice) / A.SR
    if mc.get("file"):
        music = _load_music_file(Path(series["_dir"]) / mc["file"], seconds)
    else:
        music = M.generate(seconds + 1, mc.get("mood", "mystery"), mc.get("seed", 1) + seed_offset)
    A.master(voice, music, A.render_sfx(events, len(voice), seed=7 + seed_offset), out,
             music_db=mc.get("db", -17.0))


def _load_music_file(path: Path, seconds: float) -> np.ndarray:
    tmp = path.with_suffix(".48k.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-stream_loop", "-1", "-i", str(path), "-t", str(seconds + 1),
                    "-ac", "2", "-ar", str(A.SR), str(tmp)], check=True)
    import soundfile as sf
    a, _ = sf.read(tmp, dtype="float32")
    tmp.unlink()
    return a


def to_frames(timed: list[dict], offset: float = 0.0) -> list[dict]:
    """Seconds -> frames for Remotion. `offset` shifts everything (used by compilations)."""
    out = []
    for ln in timed:
        f = lambda s: int(round((s + offset) * FPS))
        out.append({
            "text": ln["text"], "shot": ln.get("shot", "wide_crane"), "p": ln.get("p", {}),
            "role": ln.get("role", "story"),
            "from": f(ln["start"]), "to": f(ln["end"]),
            "words": [{"w": w["w"], "from": f(w["start"]), "to": f(w["end"])} for w in ln["words"]],
            "cuts": [{"from": f(c["at"]), "shot": c["shot"], "p": c.get("p", {})} for c in ln.get("cuts", [])],
        })
    # the last shot of each line lasts until the next line starts
    for a, b in zip(out, out[1:]):
        a["shotTo"] = b["from"]
    return out


def public_copy(src: Path, rel: str) -> str:
    dst = VIDEO / "public" / rel
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(src, dst)
    return rel


def render(composition: str, props: dict, out: Path, concurrency: int | None = None,
           frames: str | None = None, scale: float | None = None) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    props_file = out.with_suffix(".props.json")
    props_file.write_text(json.dumps(props))
    cmd = ["npx", "remotion", "render", "src/index.ts", composition, str(out.resolve()),
           f"--props={props_file.resolve()}", "--gl=swangle", "--crf=18",
           f"--concurrency={concurrency or max(1, (os.cpu_count() or 2))}", "--timeout=240000"]
    if frames:
        cmd.append(f"--frames={frames}")
    if scale:
        cmd.append(f"--scale={scale}")
    browser = os.environ.get("REMOTION_BROWSER") or _find_browser()
    if browser:
        cmd.append(f"--browser-executable={browser}")
    print("render:", " ".join(cmd[3:6]))
    subprocess.run(cmd, cwd=VIDEO, check=True)


def still(composition: str, props: dict, out: Path, frame: int) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    props_file = out.with_suffix(".props.json")
    props_file.write_text(json.dumps(props))
    cmd = ["npx", "remotion", "still", "src/index.ts", composition, str(out.resolve()),
           f"--props={props_file.resolve()}", "--gl=swangle", f"--frame={frame}", "--scale=0.5"]
    browser = os.environ.get("REMOTION_BROWSER") or _find_browser()
    if browser:
        cmd.append(f"--browser-executable={browser}")
    subprocess.run(cmd, cwd=VIDEO, check=True, stdout=subprocess.DEVNULL)
    props_file.unlink()


def _find_browser() -> str | None:
    # Remotion downloads its own headless shell when this returns None.
    for p in ("/opt/pw-browsers/chromium_headless_shell",):
        if Path(p).exists():
            return p
    return None
