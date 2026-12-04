"""Story mix: VO + royalty-free bed + timed SFX hits from beats.json."""
import json, subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000

def load(p):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: tp = Path(tmp.name)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(p),'-ar',str(SR),'-ac','1','-c:a','pcm_f32le',str(tp)], check=True)
    x, _ = sf.read(str(tp), dtype='float32'); tp.unlink(missing_ok=True)
    return np.asarray(x, dtype=np.float32)

def grms(x, frame_ms=50, gate_db=-35.0):
    n = int(SR*frame_ms/1000); k = len(x)//n
    if k == 0: return float(np.sqrt(np.mean(x**2))+1e-12)
    b = x[:k*n].reshape(k,n); r = np.sqrt(np.mean(b**2,axis=1)+1e-12)
    a = r[r >= r.max()*10**(gate_db/20)]
    return float(np.sqrt(np.mean((a if len(a) else r)**2)))

voice = load('work/voice.wav')
n = len(voice); V = grms(voice)
mix = voice.copy()
beats = json.loads(Path('work/beats.json').read_text(encoding='utf-8'))
starts = [s['start'] for s in beats['lines']]

# music bed
MUS = Path('../../../studio/music/en_engineering_investigate.mp3')
m = load(MUS)[int(8*SR):]
reps = int(np.ceil(n/len(m))); m = np.tile(m, reps)[:n]
m *= (10**(-20/20)*V)/grms(m)
fi = int(0.9*SR); m[:fi] *= np.linspace(0,1,fi)**2
def duck(t0, t1):
    a, b = int(t0*SR), min(int(t1*SR), n); L = int(0.18*SR)
    m[max(0,a-L):a] *= np.linspace(1,0,min(L,a)); m[a:b] = 0
    m[b:b+L] *= np.linspace(0,1,min(L,n-b))
duck(starts[11], starts[12])
mix += m

# sfx hits
SFX = Path('../../../studio/sfx')
PLAN = [
  (0, 'impact_thunk.wav', -12.5),
  (1, 'ui_pop.wav', -15.5),
  (2, 'whoosh_transition.wav', -16.5),
  (3, 'whoosh_transition.wav', -16.5),
  (4, 'twist_bass_sting.wav', -16.0),
  (5, 'whoosh_transition.wav', -16.5),
  (6, 'whoosh_transition.wav', -16.5),
  (7, 'blueprint_ping.wav', -16.0),
  (8, 'twist_bass_sting.wav', -16.0),
  (9, 'whoosh_transition.wav', -16.5),
  (10, 'ui_pop.wav', -15.5),
  (11, 'impact_thunk.wav', -12.0),
  (12, 'blueprint_ping.wav', -14.5),
  (13, 'whoosh_transition.wav', -16.0),
  (14, 'twist_bass_sting.wav', -15.5),
  (15, 'ui_pop.wav', -14.5),
]
for idx, name, dB in PLAN:
    p = SFX/name
    if not p.exists(): continue
    s = load(p); s *= (10**(dB/20)*V)/grms(s)
    i = int(starts[idx]*SR); j = min(i+len(s), n)
    mix[i:j] += s[:j-i]

pk = float(np.max(np.abs(mix)))
if pk > 0.97: mix *= 0.97/pk
sf.write('work/mix_raw.wav', mix, SR, subtype='PCM_24')
print(f'[story-mix] {len(mix)/SR:.2f}s | voice {20*np.log10(V):.1f} dBFS | music -20 dB | sfx x16')