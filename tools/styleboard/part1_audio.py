"""Mix voice + synthesized ambience/SFX for part 1 (everything generated here, nothing licensed).
Usage: python3 part1_audio.py <dir with voice.wav, timeline.json, cues.json> <out.wav>"""
import json, sys, wave
from pathlib import Path
import numpy as np
d = Path(sys.argv[1]); sr = 44100
tl = json.load(open(d / 'timeline.json')); cues = json.load(open(d / 'cues.json'))
w = wave.open(str(d / 'voice.wav')); n = w.getnframes(); voice = np.frombuffer(w.readframes(n), '<i2').astype(np.float32) / 32768
if w.getnchannels() == 2: voice = voice[::2]
dur = len(voice) / sr; t = np.arange(len(voice)) / sr; rng = np.random.default_rng(5)
depth = np.interp(t, [0, 100, 110, 160, 175, dur], [0, 0, 3, 40, 214, 236])
# --- music: gentle evolving pad (synth only), chord changes every 8 s
roots = [196.0, 174.6, 220.0, 164.8]; pad = np.zeros_like(t)
for i, tt in enumerate(t[::441]):
    pass
seg = 8.0
for k in range(int(dur / seg) + 1):
    r = roots[k % 4] * (1 - 0.18 * (depth[min(len(depth) - 1, int(k * seg * sr))] / 236))
    a, b = int(k * seg * sr), min(len(t), int((k + 1) * seg * sr + sr))
    tt = t[a:b]; env = np.minimum(1, np.minimum((tt - tt[0]) / 1.5, (tt[-1] - tt) / 1.5))
    chord = sum(np.sin(2 * np.pi * r * m * tt + ph) * amp for m, amp, ph in [(1, .5, 0), (1.25, .3, 1), (1.5, .35, 2), (2, .2, .5), (.5, .35, 0)])
    pad[a:b] += chord * env * (0.8 + 0.2 * np.sin(2 * np.pi * 0.17 * tt))
pad /= np.max(np.abs(pad))
# soft marimba-like pluck pattern for the beach, fading as we sink
pluck = np.zeros_like(t); scale = [392, 440, 523.3, 587.3, 659.3]
for i, ts in enumerate(np.arange(0.6, dur - 1, 0.5)):
    if rng.random() < 0.55:
        f = scale[rng.integers(0, 5)]; m = int(.5 * sr); tt = np.arange(m) / sr
        s = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 3 * tt)) * np.exp(-tt * 7) * 0.10
        a = int(ts * sr); pluck[a:a + m] += s[:len(pluck) - a]
pluck *= np.interp(t, [0, 95, 110, dur], [1, 1, .35, .12])
# duck the music under the voice
env = np.convolve(np.abs(voice), np.ones(int(.15 * sr)) / int(.15 * sr), mode='same'); env = np.clip(env / 0.08, 0, 1)
duck = 1 - 0.65 * np.convolve(env, np.ones(int(.3 * sr)) / int(.3 * sr), mode='same')
music = (0.17 * pad + pluck) * duck
# water ambience (filtered noise) gets stronger once submerged
noise = np.convolve(rng.standard_normal(len(t)), np.ones(80) / 80, mode='same')
amb = noise * 0.08 * np.interp(t, [0, 100, 108, dur], [.15, .15, 1, 1]) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.23 * t))
sfx = np.zeros_like(t)
def add(ts, s):
    a = int(ts * sr); sfx[a:a + len(s)] += s[:len(sfx) - a]
def blip(ts, f0=520, f1=1300, amp=.14):
    m = int(.2 * sr); tt = np.arange(m) / sr; add(ts, np.sin(2 * np.pi * (f0 + (f1 - f0) * tt / .2) * tt) * np.exp(-tt * 15) * amp)
for c in cues:
    if c['type'] == 'card': blip(c['t'] + .05)
    if c['type'] == 'splash':
        m = int(1.2 * sr); tt = np.arange(m) / sr; nz = np.convolve(rng.standard_normal(m), np.ones(12) / 12, mode='same'); add(c['t'] - .1, nz * np.exp(-tt * 4) * .5)
        add(c['t'] + .05, np.sin(2 * np.pi * (300 + 700 * np.exp(-tt[:int(.3 * sr)] * 20)) * tt[:int(.3 * sr)]) * np.exp(-tt[:int(.3 * sr)] * 18) * .3)
    if c['type'] == 'glow':
        m = int(1.6 * sr); tt = np.arange(m) / sr; add(c['t'], (np.sin(2 * np.pi * 330 * tt) + np.sin(2 * np.pi * 333 * tt)) * np.exp(-tt * 2) * .07)
    if c['type'] == 'guess':
        for i in range(int(round(c['end'] - c['t']))): blip(c['t'] + i + .02, 880, 880, .10)
hs, he = [c['t'] for c in cues if c['type'] == 'holdstart'][0], [c['t'] for c in cues if c['type'] == 'holdend'][0]
for sec in np.arange(hs, he, 1.0):  # soft tick each second of the breath-hold timer
    m = int(.04 * sr); tt = np.arange(m) / sr; add(sec, np.sin(2 * np.pi * 1500 * tt) * np.exp(-tt * 120) * .05)
for _ in range(50):  # bubble pops after the dive
    ts = rng.uniform(108, dur - 1); f = rng.uniform(500, 1400); m = int(.12 * sr); tt = np.arange(m) / sr
    add(ts, np.sin(2 * np.pi * (f + 3000 * tt) * tt) * np.exp(-tt * 40) * rng.uniform(.03, .07))
mix = voice * 1.0 + music + amb + sfx
fade = np.minimum(1, (dur - t) / 1.5); mix *= fade
st = np.stack([mix, np.roll(mix, 40)], 1); st = st / max(1, np.max(np.abs(st)) / 0.95)
o = wave.open(sys.argv[2], 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes((st * 32767).astype('<i2').tobytes()); o.close()
print('mixed', round(dur, 1), 's')
