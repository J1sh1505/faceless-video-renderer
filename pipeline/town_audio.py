#!/usr/bin/env python3
"""Synthesized replacements for the town-rule-reels audio files (royalty-free by construction).

    python3 pipeline/town_audio.py <out_dir> [--seconds 50] [--mood calm]

Writes numbers-bgm.wav (stereo music bed), in-this-town-huss.wav and huss-huss-huss.wav (whooshes),
all 48 kHz, with the file names the town-rule-reels mixer expects.
"""
import argparse
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parent))
from fvp.audio import SR, sfx  # noqa: E402
from fvp.music import generate  # noqa: E402


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=50)
    ap.add_argument("--mood", default="calm")
    ap.add_argument("--seed", type=int, default=3)
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    sf.write(out / "numbers-bgm.wav", generate(a.seconds, a.mood, a.seed), SR)
    rng = np.random.default_rng(a.seed)
    w = sfx("whoosh", rng)
    sf.write(out / "in-this-town-huss.wav", np.stack([w, w], 1), SR)
    gap = np.zeros(int(0.08 * SR), np.float32)
    w3 = np.concatenate([w[: int(0.3 * SR)], gap, w[: int(0.3 * SR)], gap, w])
    sf.write(out / "huss-huss-huss.wav", np.stack([w3, w3], 1), SR)
    print("wrote", ", ".join(p.name for p in sorted(out.glob("*.wav"))))


if __name__ == "__main__":
    main()
