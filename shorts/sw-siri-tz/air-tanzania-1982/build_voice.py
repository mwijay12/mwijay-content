"""Assemble 15 VO lines + one designed silent number beat onto a fitted timeline."""
import json, subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000
LEAD = 0.90
TAIL = 2.10
# 16 segments (L13 is a silent, sfx-driven number beat)
SEGS = [f"L{i:02d}" for i in range(1, 17)]
GAPS = [0.78,0.72,0.74,0.80,0.72,0.84,0.72,0.78,0.74,0.72,0.82,0.72,0.78,0.86,0.76]
assert len(GAPS) == len(SEGS) - 1

def load(p):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp: tp = Path(tmp.name)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(p),"-ar",str(SR),"-ac","1","-c:a","pcm_f32le",str(tp)], check=True)
    x, _ = sf.read(str(tp), dtype="float32"); tp.unlink(missing_ok=True)
    return np.asarray(x, dtype=np.float32)

def prob(p):
    return float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",p], text=True).strip())

segs, t = [], LEAD
for i, s in enumerate(SEGS):
    if isinstance(s, tuple):
        segs.append({"line": "silent", "start": round(t,3), "dur": s[1], "end": round(t+s[1],3), "silent": True})
        t += s[1]
    else:
        p = f"work/lines/{s}.mp3"
        d = prob(p)
        segs.append({"line": s, "start": round(t,3), "dur": round(d,3), "end": round(t+d,3)})
        t += d
    if i < len(GAPS): t += GAPS[i]
TOTAL = round(t + TAIL, 3)
N = int(SR*TOTAL)

voice = np.zeros(N, dtype=np.float32)
for g in segs:
    if g.get("silent"): continue
    x = load(f"work/lines/{g['line']}.mp3")
    r = int(0.008*SR)
    x[:r] *= np.linspace(0,1,r,dtype=np.float32); x[-r:] *= np.linspace(1,0,r,dtype=np.float32)
    i0 = int(round(g["start"]*SR)); i1 = min(N, i0+len(x))
    voice[i0:i1] += x[:i1-i0]

voice = voice / max(float(np.max(np.abs(voice))), 1e-6) * 0.92
sf.write("work/voice.wav", voice, SR, subtype="PCM_24")
Path("work/beats.json").write_text(json.dumps({"total": TOTAL, "lead": LEAD, "lines": segs}, indent=1), encoding="utf-8")
print("TOTAL", TOTAL, "s | frames", int(round(TOTAL*30)))
for g in segs: print(f" {g['line']:7s} {g['start']:6.2f} -> {g['end']:6.2f}")
