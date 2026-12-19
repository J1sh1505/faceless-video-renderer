import json,os,subprocess,wave,sys
import numpy as np
from PIL import Image
O=12; FPS=30; sr=44100
out='/tmp/full'; os.makedirs(out+'/frames',exist_ok=True)
Ns=[len(os.listdir(f'/tmp/m{n}/frames')) for n in range(1,6)]; print(Ns)
idx=0
def put_link(src):
    global idx
    dst=f'{out}/frames/{idx:05d}.jpg'
    if os.path.lexists(dst): os.remove(dst)
    os.symlink(src,dst); idx+=1
offs=[];F=0
for n in range(1,6):
    offs.append(F); N=Ns[n-1]; F+=N-O
for n in range(1,6):
    N=Ns[n-1]; a=O if n>1 else 0; b=N-O if n<5 else N
    for i in range(a,b): put_link(f'/tmp/m{n}/frames/{i:05d}.jpg')
    if n<5:
        for j in range(O):
            A=Image.open(f'/tmp/m{n}/frames/{N-O+j:05d}.jpg').convert('RGB'); B=Image.open(f'/tmp/m{n+1}/frames/{j:05d}.jpg').convert('RGB')
            al=(j+1)/(O+1); im=Image.blend(A,B,al); dst=f'{out}/frames/{idx:05d}.jpg'
            if os.path.lexists(dst): os.remove(dst)
            im.save(dst,quality=92); idx+=1
print('frames',idx, idx/FPS)
# audio
total=int(idx/FPS*sr)+sr; mix=np.zeros(total,np.float32); cues=[]
for n in range(1,6):
    w=wave.open(f'/tmp/m{n}/voice.wav'); d=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float32)/32768
    if w.getnchannels()==2: d=d[::2]
    o=int(offs[n-1]/FPS*sr); mix[o:o+len(d)]+=d[:max(0,total-o)]
    for c in json.load(open(f'/tmp/m{n}/cues.json')): c=dict(c); c['t']=round(c['t']+offs[n-1]/FPS,3); cues.append(c)
cues.sort(key=lambda c:c['t']); json.dump(cues,open(out+'/cues.json','w'))
o=wave.open(out+'/voice.wav','wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes()); o.close()
json.dump({'offsets':offs,'frames':idx},open(out+'/info.json','w'))
