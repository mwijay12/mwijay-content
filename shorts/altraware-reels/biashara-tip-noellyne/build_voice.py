"""Assemble the 9 VO lines onto a 75.0 s timeline (48 kHz, mono+stereo views)."""
import json, subprocess, tempfile
from pathlib import Path
import numpy as np, soundfile as sf

SR = 48000
TOTAL = 75.0
N = int(SR * TOTAL)
lines = sorted(Path("work/lines").glob("L*.mp3"))
assert len(lines) == 9, lines
durs = [float(subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(p)],capture_output=True,text=True).stdout.strip()) for p in lines]

gaps = [2.20, 2.40, 2.60, 2.60, 2.80, 2.40, 2.20, 2.00]
starts = []
t = 0.70
for i, d in enumerate(durs):
    starts.append(t)
    t += d + (gaps[i] if i < len(gaps) else 0)

def load(p):
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tp = Path(tmp.name)
    subprocess.run(["ffmpeg","-v","error","-y","-i",str(p),"-ar",str(SR),"-ac","1","-c:a","pcm_f32le",str(tp)], check=True)
    x, _ = sf.read(str(tp), dtype="float32"); tp.unlink(missing_ok=True)
    return np.asarray(x, dtype=np.float32)

voice = np.zeros(N, dtype=np.float32)
for p, s, d in zip(lines, starts, durs):
    x = load(p)
    # tiny 8 ms de-click ramps at both ends
    r = int(0.008 * SR)
    x[:r] *= np.linspace(0, 1, r, dtype=np.float32); x[-r:] *= np.linspace(1, 0, r, dtype=np.float32)
    i0 = int(round(s * SR)); i1 = min(N, i0 + len(x))
    voice[i0:i1] += x[:i1 - i0]

peak = float(np.max(np.abs(voice))) or 1.0
voice = voice / peak * 0.92
sf.write("work/voice.wav", voice, SR, subtype="PCM_24")
Path("work/voice.mp3")
rooms = [{"line": p.stem, "start": round(s, 3), "dur": round(d, 3), "end": round(s + d, 3)} for p, s, d in zip(lines, starts, durs)]
Path("work/beats.json").write_text(json.dumps({"total": TOTAL, "lead": 0.70, "lines": rooms}, indent=1), encoding="utf-8")
print("voice.wav", round(len(voice) / SR, 3), "s | speech end", round(rooms[-1]["end"], 3))
for r_ in rooms: print(f'  {r_["line"]} {r_["start"]:6.2f} -> {r_["end"]:6.2f}')
