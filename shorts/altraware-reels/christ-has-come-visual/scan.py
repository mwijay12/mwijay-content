
import numpy as np, soundfile as sf, subprocess, sys, tempfile
from pathlib import Path
src = r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\Christ Has Come - Mercy - Treblo.mp3'
tmp = Path(tempfile.mkdtemp())/'f.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-ar','48000','-ac','2',str(tmp)], check=True)
x, sr = sf.read(str(tmp), dtype='float32', always_2d=True)
m = x.mean(axis=1)
print('dur', round(len(m)/sr,2))
win = int(0.5*sr)
n = len(m)//win
db = []
for i in range(n):
    s = m[i*win:(i+1)*win]
    db.append(20*np.log10(max(1e-9, float(np.sqrt(np.mean(s**2))))))
db = np.array(db)
for i in range(0, min(n, 220), 1):
    t = i*0.5
    print(f'{t:6.1f} {db[i]:7.1f} ' + '#'*int(max(0,(db[i]+50))/1.5))

