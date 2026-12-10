import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SRC = Path(sys.argv[1]); START = float(sys.argv[2]); END = float(sys.argv[3])
SEG = END - START; FPS = 30
OUT = Path('.').resolve()

tmp = Path(tempfile.mkdtemp())/'full.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',str(SRC),'-ar','48000','-ac','2','-c:a','pcm_s24le',str(tmp)], check=True)
x, sr = sf.read(str(tmp), dtype='float32', always_2d=True)
a, b = int(round(START*sr)), int(round(END*sr))
seg = x[a:b]
if len(seg) < int(SEG*sr): seg = np.pad(seg, ((0, int(SEG*sr)-len(seg)), (0,0)))
sf.write(str(OUT/'song.wav'), seg, sr, subtype='PCM_24')
print('segment', START, '->', END, '=', len(seg)/sr)

m = seg.mean(axis=1)
hop = sr//FPS; n = int(SEG*FPS)
rms = np.zeros(n); low = np.zeros(n); hi = np.zeros(n)
for i in range(n):
    s = m[i*hop:(i+1)*hop]
    rms[i] = 20*np.log10(max(1e-9, float(np.sqrt(np.mean(s**2)))))
    S = np.abs(np.fft.rfft(s*np.hanning(len(s))))
    f = np.fft.rfftfreq(len(s), 1/sr)
    low[i] = float(S[f<250].sum()); hi[i] = float(S[f>=2500].sum())

def smooth(v, k):
    ker = np.ones(k)/k
    return np.convolve(np.pad(v, (k//2, k//2), mode='edge'), ker, mode='valid')[:len(v)]

slow = smooth(np.clip((rms+42)/32, 0, 1), 15)
fast = smooth(np.clip((rms+30)/22, 0, 1), 4)
lowN = smooth(low/np.maximum(low+hi, 1e-9), 9)
lo = low/np.maximum(low.max(), 1e-9); lo = smooth(lo, 9)
json.dump({'fps':FPS,'seconds':SEG,'frames':n,
 'amp':[round(float(v),4) for v in slow],
 'pulse':[round(float(v),4) for v in fast],
 'low':[round(float(v),4) for v in lo]}, open('web/env.json','w'))
print('env frames', n)
