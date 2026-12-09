import subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000; TOTAL = 24.6
SFX = Path('../../../studio/sfx')
CUTS = [
  (0.20, 'whoosh_transition.wav', 0.55),
  (1.10, 'ui_pop.wav', 0.40),
  (3.05, 'whoosh_transition.wav', 0.42),
  (4.05, 'ui_pop.wav', 0.38),
  (4.60, 'ui_pop.wav', 0.38),
  (5.15, 'ui_pop.wav', 0.38),
  (5.90, 'whoosh_transition.wav', 0.50),
  (7.90, 'blueprint_ping.wav', 0.42),
  (12.40, 'whoosh_transition.wav', 0.58),
  (13.35, 'impact_thunk.wav', 0.40),
  (16.60, 'whoosh_transition.wav', 0.42),
  (17.15, 'ui_pop.wav', 0.36),
  (19.90, 'whoosh_transition.wav', 0.55),
  (20.02, 'impact_thunk.wav', 0.52),
  (21.40, 'twist_bass_sting.wav', 0.34),
]

def load(p):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: tp = Path(tmp.name)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(p),'-ar',str(SR),'-ac','1','-c:a','pcm_f32le',str(tp)], check=True)
    x, _ = sf.read(str(tp), dtype='float32'); tp.unlink(missing_ok=True)
    return np.asarray(x, dtype=np.float32)

N = int(SR*TOTAL); out = np.zeros(N, dtype=np.float32)
hits = 0
for at, name, gain in CUTS:
    p = SFX/name
    if not p.exists(): print('missing', p); continue
    x = load(p)*gain
    i0 = int(at*SR); i1 = min(N, i0+len(x))
    out[i0:i1] += x[:i1-i0]; hits += 1

pk = float(np.max(np.abs(out))) or 1.0
out = out/pk*0.9
sf.write('work/sfx.wav', out, SR, subtype='PCM_24')
print('sfx hits', hits, 'peak', round(float(np.max(np.abs(out))),3))
