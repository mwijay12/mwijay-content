"""Build the reel voice take-by-take so every beat and caption lands on a measured
boundary: one TTS pass per script line, silent gaps concatenated deterministically,
then timing.json (beats + captions) is written from the measured sample positions."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
GAP = 0.26          # seconds of silence between script lines
HEAD = 0.22         # lead-in before the first word
TAIL = 0.55         # hold after the last word
ROOT = Path(__file__).resolve().parents[3]
HERE = Path(__file__).resolve().parent
WORK = HERE / "work"
WORK.mkdir(exist_ok=True)
BRIDGE = ROOT / "studio" / "tools" / "voice_bridge.py"
STYLE = ("Warm, sharp, quick-witted Tanzanian tech presenter. Natural Swanglish, confident, "
         "slightly amused, fast but clear. Land the numbers hard.")
VOICE = "Kore"

def decode(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"],
                         check=True, stdout=subprocess.PIPE).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def trim(sig):
    peak = float(np.max(np.abs(sig))) or 1.0
    thr = max(0.006, peak * 0.012)
    idx = np.where(np.abs(sig) > thr)[0]
    if len(idx) == 0:
        return sig
    a = max(0, idx[0] - int(0.02 * SR))
    b = min(len(sig), idx[-1] + int(0.05 * SR))
    return sig[a:b]

def tts(text, out):
    subprocess.run([sys.executable, str(BRIDGE), "--engine", "gemini", "--text-file", str(out.with_suffix(".txt")),
                    "--out", str(out), "--gemini-voice", VOICE, "--gemini-style", STYLE], check=True)
    return decode(out)

def main():
    lines = [l.strip() for l in (HERE / "script.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
    clips = []
    for i, line in enumerate(lines):
        p = WORK / f"line{i+1:02d}.mp3"
        p.with_suffix(".txt").write_text(line, encoding="utf-8")
        if not p.exists():
            print(f"[tts] line {i+1}/{len(lines)}")
            tts(line, p)
        clips.append(trim(decode(p)))
        print(f"[line {i+1}] {len(clips[-1])/SR:.2f}s  {line[:52]}")

    gap = np.zeros(int(GAP * SR), dtype=np.float32)
    head = np.zeros(int(HEAD * SR), dtype=np.float32)
    tail = np.zeros(int(TAIL * SR), dtype=np.float32)
    parts, spans, t = [head], [], HEAD
    for i, c in enumerate(clips):
        parts.append(c)
        spans.append((t, t + len(c) / SR))
        t += len(c) / SR
        if i < len(clips) - 1:
            parts.append(gap); t += GAP
    parts.append(tail)
    voice = np.concatenate(parts)
    sf.write(str(HERE / "voice.wav"), voice, SR, subtype="PCM_24")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(HERE / "voice.wav"),
                    "-codec:a", "libmp3lame", "-b:a", "192k", str(HERE / "voice.mp3")], check=True)

    total = len(voice)
    total_frames = round(total / SR * FPS)
    beats = []
    for i, (s, e) in enumerate(spans):
        a = 0 if i == 0 else round(((spans[i-1][1] + s) / 2) * FPS)
        beats.append({"a": a})
    for i in range(len(beats) - 1):
        beats[i]["b"] = beats[i + 1]["a"] - 1
    beats[-1]["b"] = total_frames - 1

    captions = []
    for i, line in enumerate(lines):
        sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+", line) if s.strip()]
        s0, e0 = spans[i]
        weights = np.array([max(1, len(s)) for s in sents], dtype=float)
        edges = np.concatenate([[0.0], np.cumsum(weights) / weights.sum()])
        for j, s in enumerate(sents):
            a = round((s0 + (e0 - s0) * edges[j]) * FPS)
            b = round((s0 + (e0 - s0) * edges[j + 1]) * FPS) - 1
            captions.append({"a": a, "b": max(a + 8, b), "text": s})

    timing = {"fps": FPS, "total": total_frames, "beats": beats, "captions": captions}
    (HERE / "timing.json").write_text(json.dumps(timing, indent=1), encoding="utf-8")
    (HERE / "web" / "timing.json").write_text(json.dumps(timing), encoding="utf-8")
    print(f"[timing] {total_frames} frames @ {FPS}fps ({total/SR:.2f}s) | {len(beats)} beats | {len(captions)} captions")
    for i, b in enumerate(beats):
        print(f"  beat {i+1}: {b['a']}-{b['b']}  ({b['a']/FPS:.2f}s)")

if __name__ == "__main__":
    main()
