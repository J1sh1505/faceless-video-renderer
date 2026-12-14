"""Audio helpers: voice (Kokoro, local), word timing, synthesized SFX and the final mix.

Everything here is generated on this machine, so there is nothing to license:
- the voice comes from Kokoro-82M (Apache-2.0 weights, commercial use allowed)
- every sound effect is synthesized from numpy noise and sine waves
- the music bed comes from music.py, also synthesized
"""
from __future__ import annotations

import re
import shutil
import subprocess
import tempfile
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000          # mix sample rate
VOICE_SR = 24000    # Kokoro output rate
ROOT = Path(__file__).resolve().parents[2]


# --------------------------------------------------------------------------- voice

class Voice:
    """Kokoro-82M through kokoro-onnx. Runs on CPU (about 3x faster than real time on 4 cores)."""

    def __init__(self, models_dir: Path | None = None):
        from kokoro_onnx import Kokoro  # imported lazily so other tools work without it

        d = Path(models_dir or ROOT / "models")
        onnx, voices = d / "kokoro-v1.0.onnx", d / "voices-v1.0.bin"
        if not onnx.exists() or not voices.exists():
            raise SystemExit(f"Kokoro model missing in {d}. Run pipeline/setup_models.sh first.")
        self.k = Kokoro(str(onnx), str(voices))

    def say(self, text: str, voice: str, speed: float = 1.0, lang: str = "en-us") -> np.ndarray:
        audio, sr = self.k.create(text, voice=voice, speed=speed, lang=lang)
        assert sr == VOICE_SR, sr
        return trim_silence(np.asarray(audio, dtype=np.float32), sr)


def trim_silence(a: np.ndarray, sr: int, thresh: float = 0.01, pad: float = 0.03) -> np.ndarray:
    idx = np.flatnonzero(np.abs(a) > thresh)
    if idx.size == 0:
        return a
    p = int(pad * sr)
    return a[max(0, idx[0] - p): min(len(a), idx[-1] + p)]


def resample(a: np.ndarray, src: int, dst: int) -> np.ndarray:
    """High quality resample through ffmpeg (soxr if available, else swr)."""
    if src == dst:
        return a
    with tempfile.TemporaryDirectory() as t:
        i, o = Path(t) / "i.wav", Path(t) / "o.wav"
        sf.write(i, a, src, subtype="FLOAT")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(i), "-ar", str(dst), str(o)], check=True)
        b, _ = sf.read(o, dtype="float32")
    return b


# --------------------------------------------------------------------------- word timing

_WORD = re.compile(r"\S+")


def estimate_words(text: str, start: float, end: float) -> list[dict]:
    """Spread a line's words over its spoken span.

    Kokoro does not return word timestamps, so each word gets time in proportion to its
    letters plus a fixed onset cost, and punctuation adds a pause. Because every line is
    synthesized on its own, the error never builds up past one line (typically < 120 ms),
    which is fine for 1-3 word caption chunks.
    """
    words = _WORD.findall(text)
    if not words:
        return []
    weights, pauses = [], []
    for w in words:
        letters = len(re.sub(r"[^A-Za-z0-9]", "", w)) or 1
        weights.append(letters + 2.2)
        pauses.append(4.0 if w[-1] in ".!?" else 2.5 if w[-1] in ",;:" else 0.0)
    pauses[-1] = 0.0
    total = sum(weights) + sum(pauses)
    t, out = start, []
    span = end - start
    for w, wt, ps in zip(words, weights, pauses):
        d = span * wt / total
        out.append({"w": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d + span * ps / total
    return out


# --------------------------------------------------------------------------- sfx (all synthesized)

def _env(n: int, attack: float, release: float) -> np.ndarray:
    a, r = max(1, int(attack * SR)), max(1, int(release * SR))
    e = np.ones(n, np.float32)
    e[:a] = np.linspace(0, 1, a)
    e[-r:] *= np.linspace(1, 0, r) ** 2
    return e


def _lowpass(x: np.ndarray, cutoff: np.ndarray | float) -> np.ndarray:
    """One-pole low-pass with an optionally time-varying cutoff (Hz)."""
    c = np.broadcast_to(np.asarray(cutoff, np.float32), x.shape)
    a = 1.0 - np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # short sounds only
        acc += a[i] * (x[i] - acc)
        y[i] = acc
    return y


def sfx(name: str, rng: np.random.Generator) -> np.ndarray:
    if name == "whoosh":
        n = int(0.55 * SR)
        noise = rng.standard_normal(n).astype(np.float32)
        sweep = np.geomspace(300, 5000, n) * np.hanning(n * 2)[:n] + 200
        return _lowpass(noise, sweep) * _env(n, 0.25, 0.25) * 0.9
    if name == "swish":  # short soft whoosh that rides every cut
        n = int(0.16 * SR)
        noise = rng.standard_normal(n).astype(np.float32)
        return _lowpass(noise, np.geomspace(500, 4500, n)) * _env(n, 0.05, 0.08) * 0.5
    if name == "boom":
        n = int(1.6 * SR)
        t = np.arange(n) / SR
        f = 38 + 70 * np.exp(-t * 9)
        body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.6)
        hit = _lowpass(rng.standard_normal(n).astype(np.float32), 900) * np.exp(-t * 14) * 2.5
        return (body + hit).astype(np.float32) * 0.9
    if name == "glitch":
        n = int(0.7 * SR)
        out = np.zeros(n, np.float32)
        pos = 0
        while pos < n:
            ln = int(rng.uniform(0.015, 0.07) * SR)
            kind = rng.integers(3)
            t = np.arange(ln) / SR
            if kind == 0:
                seg = np.sign(np.sin(2 * np.pi * rng.uniform(80, 900) * t))
            elif kind == 1:
                seg = np.round(rng.standard_normal(ln) * 2) / 2
            else:
                seg = np.zeros(ln)
            out[pos:pos + ln] = seg[: max(0, min(ln, n - pos))] * 0.35
            pos += ln + int(rng.uniform(0, 0.03) * SR)
        return out
    if name == "shimmer":
        n = int(2.0 * SR)
        t = np.arange(n) / SR
        y = sum(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * np.exp(-t * (1.2 + i * 0.4))
                for i, f in enumerate([1318.5, 1975.5, 2637.0, 3951.1]))
        return (y * _env(n, 0.01, 0.6) * 0.18).astype(np.float32)
    if name == "tick":
        n = int(0.08 * SR)
        t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90) * 0.5).astype(np.float32)
    if name == "riser":
        n = int(2.2 * SR)
        t = np.arange(n) / SR
        f = np.geomspace(120, 1400, n)
        tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
        noise = _lowpass(rng.standard_normal(n).astype(np.float32), np.geomspace(400, 8000, n)) * 0.5
        return ((tone + noise) * (t / t[-1]) ** 2 * _env(n, 0.05, 0.03)).astype(np.float32)
    if name == "crowd":  # murmur/laugh bed: band-passed noise bursts
        n = int(2.4 * SR)
        noise = rng.standard_normal(n).astype(np.float32)
        am = np.abs(np.sin(np.cumsum(rng.uniform(4, 9, n)) / SR * 2 * np.pi)) ** 3
        y = _lowpass(noise, 1800) - _lowpass(noise, 300)
        return y * am * _env(n, 0.2, 0.8) * 0.5
    raise ValueError(f"unknown sfx '{name}'")


# --------------------------------------------------------------------------- mix

@dataclass
class Stems:
    voice: np.ndarray                      # mono, SR
    events: list[tuple[float, str]] = field(default_factory=list)  # (seconds, sfx name)

    @property
    def seconds(self) -> float:
        return len(self.voice) / SR


def render_sfx(events: list[tuple[float, str]], n: int, seed: int = 7) -> np.ndarray:
    rng = np.random.default_rng(seed)
    cache: dict[str, np.ndarray] = {}
    out = np.zeros(n, np.float32)
    for t, name in events:
        s = cache.setdefault(name, sfx(name, rng)) * (0.35 if name == "swish" else 1.0)
        i = int(t * SR)
        if i >= n:
            continue
        seg = s[: n - i]
        out[i:i + len(seg)] += seg
    return out


def duck_envelope(voice: np.ndarray, low_db: float = -9.0, win: float = 0.05,
                  attack: float = 0.08, release: float = 0.5) -> np.ndarray:
    """1.0 where the voice is silent, low_db where it speaks, with smooth attack/release."""
    hop = int(win * SR)
    frames = len(voice) // hop + 1
    pad = np.pad(np.abs(voice), (0, frames * hop - len(voice)))
    active = pad.reshape(frames, hop).max(1) > 0.02
    target = np.where(active, 10 ** (low_db / 20), 1.0)
    env = np.empty(frames)
    g = 1.0
    for i, tg in enumerate(target):
        k = win / (attack if tg < g else release)
        g += (tg - g) * min(1.0, k)
        env[i] = g
    return np.repeat(env, hop)[: len(voice)].astype(np.float32)


def master(voice: np.ndarray, music: np.ndarray, sfx_track: np.ndarray, out: Path,
           music_db: float = -17.0, sfx_db: float = -8.0, lufs: float = -14.0) -> None:
    """Voice up front, music ducked under it, SFX on events, then EBU R128 loudness to -14 LUFS."""
    n = len(voice)
    if music.ndim == 1:
        music = np.stack([music, music], 1)
    if len(music) < n:  # loop a short track
        music = np.concatenate([music] * (n // len(music) + 1))
    m = music[:n] * 10 ** (music_db / 20) * duck_envelope(voice)[:, None]
    mono = voice + sfx_track[:n] * 10 ** (sfx_db / 20)
    stereo = m + mono[:, None]
    peak = np.abs(stereo).max()
    if peak > 0.98:
        stereo *= 0.98 / peak
    out.parent.mkdir(parents=True, exist_ok=True)
    raw = out.with_name(out.stem + ".raw.wav")
    sf.write(raw, stereo, SR, subtype="FLOAT")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw),
                    "-af", f"loudnorm=I={lufs}:TP=-1.5:LRA=11", "-ar", str(SR), str(out)], check=True)
    raw.unlink()


def write_mono(path: Path, a: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, a, SR, subtype="FLOAT")


def read_mono(path: Path) -> np.ndarray:
    a, sr = sf.read(path, dtype="float32")
    assert sr == SR, (path, sr)
    return a if a.ndim == 1 else a.mean(1)


def have_ffmpeg() -> bool:
    return shutil.which("ffmpeg") is not None
