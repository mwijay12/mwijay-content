
import numpy as np, soundfile as sf, subprocess, tempfile
from pathlib import Path
SRC = r'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\Christ Has Come - Mercy - Treblo.mp3'
tmp = Path(tempfile.mkdtemp())/'f.wav'
subprocess.run(['ffmpeg','-v','error','-y','-ss','0','-t','62','-i',SRC,'-ar','48000','-ac','2','-c:a','pcm_f32le',str(tmp)], check=True)
x, sr = sf.read(str(tmp), dtype='float32', always_2d=True); m=x.mean(axis=1)
hop=int(0.5*sr); n=len(m)//hop
db=[]
for i in range(n):
    s=m[i*hop:(i+1)*hop]; db.append(20*np.log10(max(1e-9,float(np.sqrt(np.mean(s**2))))))
db=np.array(db)
# print only transitions / gaps
prev=None
for i in range(n):
    tag='GAP' if db[i]<-24 else ''
    if prev is None or abs(db[i]-prev)>1.6 or tag!=prevtag:
        print(f'{i*0.5:6.1f} {db[i]:6.1f} {tag}')
    prev=db[i]; prevtag=tag

