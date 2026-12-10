import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SRC = Path(sys.argv[1]); SEG = float(sys.argv[2]); FPS = 30
OUT = Path('.').resolve()
tmp = Path(tempfile.mkdtemp())/'full.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',str(SRC),'-ar','48000','-ac','2','-c:a','pcm_s24le',str(tmp)], check=True)
x, sr = sf.read(str(tmp), dtype='float32', always_2d=True)
mono = x.mean(axis=1)

blk = int(0.02*sr)
nb = len(mono)//blk
r = np.sqrt(np.mean(mono[:nb*blk].reshape(nb, blk)**2, axis=1))
db = 20*np.log10(np.maximum(r, 1e-9))
voiced = np.nonzero(db > -40)[0]
last = (voiced[-1]+1)*0.02
end = last + 0.30
start = end - SEG
print(f'music ends {last:.2f}s | segment {start:.3f} .. {end:.3f} (75.00s)')

a, b = int(round(start*sr)), int(round(end*sr))
seg = x[a:b]
if len(seg) < int(SEG*sr): seg = np.pad(seg, ((0, int(SEG*sr)-len(seg)), (0,0)))
sf.write(str(OUT/'song.wav'), seg, sr, subtype='PCM_24')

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

print('   t    rms  amp  pulse')
for i in range(0, n, 30):
    print(f'{i/FPS:6.2f} {rms[i]:6.1f} {slow[i]:5.2f} {fast[i]:5.2f}  ' + '#'*int(slow[i]*40))
