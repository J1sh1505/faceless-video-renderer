"""Mix voice + synthesized music, ambience and sound effects for the demo (all generated here, nothing licensed).
Usage: python3 demo_audio.py <dir with voice.wav, timeline.json, cues.json> <out.wav>"""
import json, sys, wave
from pathlib import Path
import numpy as np
d = Path(sys.argv[1]); sr = 44100
cues = json.load(open(d / 'cues.json'))
w = wave.open(str(d / 'voice.wav')); n = w.getnframes(); voice = np.frombuffer(w.readframes(n), '<i2').astype(np.float32) / 32768
if w.getnchannels() == 2: voice = voice[::2]
dur = len(voice) / sr; t = np.arange(len(voice)) / sr; rng = np.random.default_rng(3)
land = ([c['t'] for c in cues if c['type'] == 'splash'] or [0.0])[0]
under = np.clip((t - land) / 1.0, 0, 1)
# music: bright marimba plucks on the surface, soft pad that gets lower and darker with depth
scale = [392, 440, 523.3, 587.3, 659.3, 784]; pluck = np.zeros_like(t)
for ts in np.arange(0.3, dur - .5, 0.25):
    if rng.random() < .62:
        f = scale[rng.integers(0, 6)]; m = int(.45 * sr); tt = np.arange(m) / sr
        s = (np.sin(2 * np.pi * f * tt) + .3 * np.sin(2 * np.pi * f * 3 * tt)) * np.exp(-tt * 8) * .11; a = int(ts * sr); pluck[a:a + m] += s[:len(pluck) - a]
pluck *= np.interp(t, [0, land, land + 2, dur], [1, 1, .45, .18])
pad = np.zeros_like(t); roots = [196., 174.6, 220., 164.8]
for k in range(int(dur / 4) + 1):
    r = roots[k % 4] * (1 - .12 * np.clip((k * 4 - land) / (dur - land), 0, 1)); a, b = int(k * 4 * sr), min(len(t), int((k + 1) * 4 * sr + sr)); tt = t[a:b]
    env = np.minimum(1, np.minimum((tt - tt[0]) / 1.2, (tt[-1] - tt) / 1.2)); pad[a:b] += sum(np.sin(2 * np.pi * r * m * tt + ph) * am for m, am, ph in [(1, .5, 0), (1.25, .3, 1), (1.5, .35, 2), (.5, .35, 0)]) * env
pad = pad / np.max(np.abs(pad)) * .15
env = np.convolve(np.abs(voice), np.ones(int(.15 * sr)) / int(.15 * sr), mode='same'); env = np.clip(env / .08, 0, 1)
duck = 1 - .6 * np.convolve(env, np.ones(int(.3 * sr)) / int(.3 * sr), mode='same')
music = (pluck + pad) * duck
amb = np.convolve(rng.standard_normal(len(t)), np.ones(80) / 80, mode='same') * .07 * np.interp(t, [0, land, land + 1, dur], [.2, .2, 1, 1]) * (.6 + .4 * np.sin(2 * np.pi * .23 * t))
sfx = np.zeros_like(t)
def add(ts, s):
    a = int(ts * sr); sfx[a:a + len(s)] += s[:max(0, len(sfx) - a)]
def tone(ts, f0, f1, dur_, amp, dec):
    m = int(dur_ * sr); tt = np.arange(m) / sr; add(ts, np.sin(2 * np.pi * (f0 + (f1 - f0) * tt / dur_) * tt) * np.exp(-tt * dec) * amp)
def noise(ts, dur_, amp, dec, k=12):
    m = int(dur_ * sr); tt = np.arange(m) / sr; add(ts, np.convolve(rng.standard_normal(m), np.ones(k) / k, mode='same') * np.exp(-tt * dec) * amp)
for c in cues:
    ts = c['t']; ty = c['type']
    if ty == 'step': noise(ts, .07, .22, 40, 30)
    elif ty == 'crouch': tone(ts, 300, 200, .18, .12, 10)
    elif ty == 'jump': tone(ts, 250, 900, .35, .18, 5)
    elif ty == 'splash': noise(ts - .08, 1.3, .55, 3.5); tone(ts + .02, 800, 200, .3, .25, 14)
    elif ty == 'whoosh':
        m = int(.7 * sr); tt = np.arange(m) / sr; sh = np.convolve(rng.standard_normal(m), np.ones(40) / 40, mode='same') * np.sin(np.pi * tt / .7) ** 2 * .35; add(ts - .2, sh)
    elif ty == 'reveal':
        m = int(2.6 * sr); tt = np.arange(m) / sr; f = 120 - 45 * tt / 2.6; ph = 2 * np.pi * np.cumsum(f) / sr; add(ts - .3, np.sin(ph + 2 * np.sin(2 * np.pi * 5 * tt)) * np.sin(np.pi * tt / 2.6) ** 1.5 * .16)
    elif ty in ('card', 'pop'): tone(ts, 520, 1250, .16, .15, 16)
    elif ty == 'ding': tone(ts, 1175, 1175, .6, .12, 5); tone(ts + .09, 1568, 1568, .6, .1, 5)
    elif ty == 'bubbles':
        for _ in range(26): tone(ts + rng.uniform(0, 2.2), rng.uniform(500, 1200), rng.uniform(1500, 2800), .09, rng.uniform(.04, .09), 38)
for _ in range(40): tone(rng.uniform(land + .3, dur - .5), rng.uniform(500, 1300), rng.uniform(2000, 3500), .09, rng.uniform(.025, .06), 40)
mix = voice + music + amb + sfx
mix *= np.minimum(1, (dur - t) / 1.0); st = np.stack([mix, np.roll(mix, 40)], 1); st = st / max(1, np.max(np.abs(st)) / .95)
o = wave.open(sys.argv[2], 'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes((st * 32767).astype('<i2').tobytes()); o.close(); print('mixed', round(dur, 1))
