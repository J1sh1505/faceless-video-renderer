"""Synthesized ambience for the 20 s UI demo (no external audio). Usage: python3 clip_audio.py blips.json out.wav"""
import json, sys, wave
import numpy as np
sr, dur = 44100, 20.0
t = np.arange(int(sr * dur)) / sr
rng = np.random.default_rng(3)
depth = np.interp(t, [0, 3, 7, 12, 15.5, 19, 20], [0, 200, 1000, 4000, 6000, 10935, 10935])
# warm pad that gets lower and darker with depth
f0 = 196 - 110 * (depth / 10935)
pad = sum(a * np.sin(2 * np.pi * f0 * m * t + i) for i, (m, a) in enumerate([(1, .5), (1.5, .3), (2, .2), (0.5, .4)]))
pad *= 0.55 + 0.45 * np.sin(2 * np.pi * 0.12 * t)
# soft water noise
noise = np.convolve(rng.standard_normal(len(t)), np.ones(60) / 60, mode='same') * 0.5
lo = 0.5 + 0.5 * np.sin(2 * np.pi * 0.2 * t)
bed = 0.12 * pad + 0.06 * noise * (1 - 0.5 * depth / 10935) * (0.6 + 0.4 * lo)
# bubble pops
for _ in range(36):
    s = rng.uniform(0, dur - .3); f = rng.uniform(500, 1400); n = int(.12 * sr); tt = np.arange(n) / sr
    pop = np.sin(2 * np.pi * (f + 3000 * tt) * tt) * np.exp(-tt * 40) * rng.uniform(.03, .08)
    i = int(s * sr); bed[i:i + n] += pop[:len(bed) - i]
# UI pop-in blips (rising chirp)
for b in json.load(open(sys.argv[1])):
    n = int(.22 * sr); tt = np.arange(n) / sr
    chirp = np.sin(2 * np.pi * (520 + 900 * tt / .22) * tt) * np.exp(-tt * 14) * .16
    i = int(b * sr); bed[i:i + n] += chirp[:len(bed) - i]
# stinger when the anglerfish appears
i = int(7.3 * sr); n = int(1.0 * sr); tt = np.arange(n) / sr
bed[i:i + n] += (np.sin(2 * np.pi * 110 * tt) + np.sin(2 * np.pi * 116 * tt)) * np.exp(-tt * 3) * .12
fade = np.minimum(1, np.minimum(t / .5, (dur - t) / 1.0)); bed *= fade
bed = bed / np.max(np.abs(bed)) * 0.7
st = np.stack([bed, np.roll(bed, 60)], 1)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((st * 32767).astype('<i2').tobytes()); w.close()
