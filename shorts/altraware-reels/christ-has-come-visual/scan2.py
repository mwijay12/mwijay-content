
import numpy as np, soundfile as sf, subprocess, tempfile
from pathlib import Path
src = r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\Christ Has Come - Mercy - Treblo.mp3'
tmp = Path(tempfile.mkdtemp())/'f.wav'
subprocess.run(['ffmpeg','-v','error','-y','-i',src,'-ar','48000','-ac','2',str(tmp)], check=True)
x, sr = sf.read(str(tmp), dtype='float32', always_2d=True)
m = x.mean(axis=1)
win = int(0.5*sr); n=len(m)//win
db=np.array([20*np.log10(max(1e-9,float(np.sqrt(np.mean(m[i*win:(i+1)*win]**2))))) for i in range(n)])
# band split per window
mid=[]; hi=[]
for i in range(n):
    s=m[i*win:(i+1)*win]; S=np.abs(np.fft.rfft(s*np.hanning(len(s)))); f=np.fft.rfftfreq(len(s),1/sr)
    mid.append(float(S[(f>300)&(f<3000)].sum())); hi.append(float(S[(f>=3000)].sum()))
mid=np.array(mid); hi=np.array(hi)
mn=(mid+hi)
ratio=mid/np.maximum(mn,1e-9)
rat=np.convolve(np.pad(ratio,(3,3),mode='edge'),np.ones(7)/7,mode='valid')
print('  t    dB   vox')
for i in range(0,min(n,200)):
    print(f'{i*0.5:6.1f} {db[i]:6.1f} {rat[i]:5.3f} '+'#'*int(max(0,(db[i]+45))/1.5))

