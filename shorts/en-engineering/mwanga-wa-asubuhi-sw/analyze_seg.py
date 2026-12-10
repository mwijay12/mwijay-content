
import numpy as np, soundfile as sf, subprocess, tempfile, json
from pathlib import Path
SRC = r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\Christ Has Come - Mercy - Treblo.mp3'
tmp = Path(tempfile.mkdtemp())/'f.wav'
subprocess.run(['ffmpeg','-v','error','-y','-ss','0','-t','62','-i',SRC,'-ar','48000','-ac','2','-c:a','pcm_f32le',str(tmp)], check=True)
x, sr = sf.read(str(tmp), dtype='float32', always_2d=True)
m = x.mean(axis=1); print('seg dur', round(len(m)/sr,3))
hop = int(0.25*sr); n=len(m)//hop
db=np.zeros(n); vox=np.zeros(n); low=np.zeros(n)
for i in range(n):
    s=m[i*hop:(i+1)*hop]
    db[i]=20*np.log10(max(1e-9,float(np.sqrt(np.mean(s**2)))))
    S=np.abs(np.fft.rfft(s*np.hanning(len(s)))); f=np.fft.rfftfreq(len(s),1/sr)
    vox[i]=S[(f>300)&(f<3200)].sum()/max(1e-9,S.sum())
    low[i]=S[(f<160)].sum()/max(1e-9,S.sum())
db_s=np.convolve(np.pad(db,(2,2),mode='edge'),np.ones(5)/5,mode='valid')[:n]
for i in range(n):
    bar='#'*int(max(0,(db_s[i]+45))/1.2)
    print(f'{i*0.25:6.2f} {db_s[i]:6.1f} vox{vox[i]:0.2f} low{low[i]:0.2f} {bar}')

