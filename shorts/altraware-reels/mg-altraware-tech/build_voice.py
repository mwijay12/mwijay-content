import json, subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000
FPS = 60
TOTAL = 56.16
LINES = [f'L{i:02d}' for i in range(1, 11)]
STARTS = [0.18, 2.26, 4.58, 10.22, 13.84, 16.52, 20.14, 27.97, 34.86, 40.84]

def load(p):
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp: tp = Path(tmp.name)
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(p),'-ar',str(SR),'-ac','1','-c:a','pcm_f32le',str(tp)], check=True)
    x, _ = sf.read(str(tp), dtype='float32'); tp.unlink(missing_ok=True)
    return np.asarray(x, dtype=np.float32)

def prob(p):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',p], text=True).strip())

segs = []
for name, st in zip(LINES, STARTS):
    p = f'work/lines/{name}.mp3'
    d = prob(p)
    segs.append({'line': name, 'start': round(st,3), 'dur': round(d,3), 'end': round(st+d,3)})
    assert st + d <= TOTAL, f'{name} overruns total'

N = int(SR*TOTAL)
voice = np.zeros(N, dtype=np.float32)
for g in segs:
    x = load(f"work/lines/{g['line']}.mp3")
    r = int(0.006*SR)
    x[:r] *= np.linspace(0,1,r,dtype=np.float32); x[-r:] *= np.linspace(1,0,r,dtype=np.float32)
    i0 = int(round(g['start']*SR)); i1 = min(N, i0+len(x))
    voice[i0:i1] += x[:i1-i0]

pk = float(np.max(np.abs(voice))) or 1.0
voice = voice / pk * 0.92
sf.write('work/voice.wav', voice, SR, subtype='PCM_24')
Path('work/beats.json').write_text(json.dumps({'total': TOTAL, 'fps': FPS, 'lines': segs}, indent=1), encoding='utf-8')
print('TOTAL', TOTAL, 'frames', int(TOTAL*FPS))
for g in segs: print(f" {g['line']} {g['start']:5.2f} -> {g['end']:5.2f}  ({g['dur']:.2f}s)")
