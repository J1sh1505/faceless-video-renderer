"""Procedural, seeded background music. Generated from sine waves on this machine, so it is
100% original: no licence, no Content ID claims, safe on Shorts over 1 minute.

Moods are tuned for story narration: they sit under a voice and never fight it.
For a hand-picked track, drop a royalty-free file in music/ and set "music": {"file": ...}
in series.json (see music/README.md for safe sources).
"""
from __future__ import annotations

import numpy as np

from .audio import SR

NOTE = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}

MOODS = {
    # chord roots (semitones from key), chord quality, bpm, key
    "mystery": {"key": "D", "prog": [(0, "m"), (8, "M"), (3, "M"), (10, "M")], "bpm": 84, "bell": True},
    "epic":    {"key": "C", "prog": [(0, "m"), (8, "M"), (10, "M"), (7, "M")], "bpm": 96, "bell": True},
    "calm":    {"key": "F", "prog": [(0, "M"), (9, "m"), (5, "M"), (7, "M")], "bpm": 72, "bell": False},
    "tense":   {"key": "E", "prog": [(0, "m"), (1, "M"), (0, "m"), (6, "dim")], "bpm": 100, "bell": False},
}
QUAL = {"m": [0, 3, 7, 12], "M": [0, 4, 7, 12], "dim": [0, 3, 6, 12]}


def hz(midi: float) -> float:
    return 440.0 * 2 ** ((midi - 69) / 12)


def generate(seconds: float, mood: str = "mystery", seed: int = 1, intensity: float = 0.6) -> np.ndarray:
    """Stereo float32 array of `seconds` length."""
    cfg = MOODS[mood]
    rng = np.random.default_rng(seed)
    beat = 60.0 / cfg["bpm"]
    bar = beat * 4
    chord_len = bar * 2
    key = 48 + NOTE[cfg["key"]]  # C3-ish
    n_total = int(seconds * SR) + 1
    out = np.zeros((n_total, 2), np.float32)
    n_chord = int(chord_len * SR)
    t = np.arange(int(n_chord * 1.5)) / SR  # chords overlap by 50% for a smooth pad

    i = 0
    pos = 0
    while pos < n_total:
        root, q = cfg["prog"][i % len(cfg["prog"])]
        notes = [key + root + iv for iv in QUAL[q]]
        seg = np.zeros((len(t), 2), np.float32)
        # pad: three detuned sines per note, slow swell
        swell = np.minimum(t / 1.8, 1.0) * np.clip((t[-1] - t) / 2.2, 0, 1)
        for nm in notes:
            for d, pan in ((-0.07, 0.2), (0.0, 0.5), (0.06, 0.8)):
                f = hz(nm + d)
                ph = rng.uniform(0, 2 * np.pi)
                w = (np.sin(2 * np.pi * f * t + ph) + 0.18 * np.sin(4 * np.pi * f * t + ph)) * swell
                seg[:, 0] += w * (1 - pan) * 0.06
                seg[:, 1] += w * pan * 0.06
        # sub pulse on each beat
        sub_f = hz(key + root - 12)
        for b in range(int(chord_len / beat)):
            s0 = int(b * beat * SR)
            tt = t[: len(t) - s0][: int(beat * SR)]
            k = np.sin(2 * np.pi * sub_f * tt) * np.exp(-tt * 3.5) * 0.22 * intensity
            seg[s0:s0 + len(tt)] += k[:, None]
        # bell arpeggio, sparse
        if cfg["bell"]:
            for b in range(int(chord_len / (beat / 2))):
                if rng.random() > 0.45 * intensity + 0.1:
                    continue
                s0 = int(b * beat / 2 * SR)
                nm = notes[rng.integers(len(notes))] + 24
                tt = t[: int(1.2 * SR)]
                bell = (np.sin(2 * np.pi * hz(nm) * tt) + 0.3 * np.sin(2 * np.pi * hz(nm) * 2.76 * tt)) \
                    * np.exp(-tt * 4.0) * 0.05
                pan = rng.uniform(0.2, 0.8)
                end = min(len(seg), s0 + len(tt))
                seg[s0:end, 0] += bell[: end - s0] * (1 - pan)
                seg[s0:end, 1] += bell[: end - s0] * pan
        end = min(n_total, pos + len(seg))
        out[pos:end] += seg[: end - pos]
        pos += n_chord
        i += 1

    # gentle fade in/out
    fi, fo = int(1.5 * SR), int(3.0 * SR)
    out[:fi] *= np.linspace(0, 1, fi)[:, None]
    out[-fo:] *= np.linspace(1, 0, fo)[:, None]
    peak = np.abs(out).max() or 1.0
    return (out / peak * 0.7).astype(np.float32)
