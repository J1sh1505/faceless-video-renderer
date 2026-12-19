"""Generate the voice track and timeline for a part from stories/<part>/script.json using local Kokoro.
Usage: python3 part1_voice.py <script.json> <outDir>     (needs models/ from pipeline/setup_models.sh)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'pipeline'))
from fvp.audio import Voice  # noqa: E402
script = json.load(open(sys.argv[1])); out = Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
SR = 24000; GAP = script.get('gap', 0.28); FPS = 30
v = Voice()
chunks, timeline, marks = [], [], {}
t = script.get('lead', 0.6); chunks.append(np.zeros(int(t * SR), np.float32))
for it in script['items']:
    if 'mark' in it: marks[it['mark']] = t; continue
    if 'pause' in it:
        chunks.append(np.zeros(int(it['pause'] * SR), np.float32)); 
        if it.get('tag'): timeline.append({'id': it['tag'], 'start': t, 'end': t + it['pause'], 'pause': True})
        t += it['pause']; continue
    if 'pad_since' in it:
        need = marks[it['pad_since']] + it['seconds'] - t
        if need > 0: chunks.append(np.zeros(int(need * SR), np.float32)); t += need
        continue
    a = v.say(it['text'], script.get('voice', 'am_michael'), script.get('speed', 1.0)); d = len(a) / SR
    timeline.append({'id': it['id'], 'scene': it['scene'], 'text': it['text'], 'start': round(t, 3), 'end': round(t + d, 3)})
    chunks.append(a); t += d
    chunks.append(np.zeros(int(GAP * SR), np.float32)); t += GAP
tail = script.get('tail', 1.5); chunks.append(np.zeros(int(tail * SR), np.float32)); t += tail
voice = np.concatenate(chunks)
sf.write(out / 'voice24k.wav', voice, SR)
# channel voice post chain (Kokoro af_heart, speed 1.0): trim rumble, gentle compression, a little presence. Loudness is normalised on the final mix.
VOICE_POST = 'highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=5:release=120,equalizer=f=3200:t=q:w=1:g=2'
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(out / 'voice24k.wav'), '-af', VOICE_POST, '-ar', '44100', str(out / 'voice.wav')], check=True)
# lip-flap envelope: speech energy per video frame
n = int(SR / FPS); env = [float(np.sqrt(np.mean(voice[i:i + n] ** 2))) for i in range(0, len(voice), n)]
mx = max(env) or 1; env = [round(e / mx, 3) for e in env]
json.dump({'lines': timeline, 'marks': marks, 'total': round(t, 3), 'fps': FPS, 'env': env}, open(out / 'timeline.json', 'w'))
print('total', round(t, 1), 's;', len(timeline), 'timed items; hold window', round(marks.get('hold_start', 0), 1), '->', [round(x['start'], 1) for x in timeline if x['id'] == 'H6'])
