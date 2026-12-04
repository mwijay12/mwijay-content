import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000; TOTAL = 10.0
SFX = Path('../../../studio/sfx')
CUTS = [
  (0.55, 'ui_pop.wav', 0.55),
  (3.36, 'whoosh_transition.wav', 0.60),
  (6.76, 'whoosh_transition.wav', 0.60),
  (8.86, 'twist_bass_sting.wav', 0.75),
  (9.55, 'impact_thunk.wav', 0.55),
]

def load(p):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: tp = Path(tmp.name)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(p),'-ar',str(SR),'-ac','1','-c:a','pcm_f32le',str(tp)], check=True)
    x, _ = sf.read(str(tp), dtype='float32'); tp.unlink(missing_ok=True)
    return np.asarray(x, dtype=np.float32)

N = int(SR*TOTAL); out = np.zeros(N, dtype=np.float32)
for at, name, gain in CUTS:
    p = SFX/name
    if not p.exists(): print('missing', p); continue
    x = load(p)*gain
    i0 = int(at*SR); i1 = min(N, i0+len(x))
    out[i0:i1] += x[:i1-i0]

pk = float(np.max(np.abs(out))) or 1.0
out = out/pk*0.9
sf.write('work/sfx.wav', out, SR, subtype='PCM_24')
print('sfx hits', len(CUTS), 'peak', round(float(np.max(np.abs(out))),3))