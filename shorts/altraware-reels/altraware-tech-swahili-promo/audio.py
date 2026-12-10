"""Generate the SFX stem; every cue is anchored to web/timing.json."""
import json
import subprocess
import wave
from pathlib import Path

import numpy as np

SR = 48000
FPS = 30
ROOT = Path(__file__).resolve().parent


def duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        text=True,
    )
    return float(out.strip())


def pop(f0=440.0, f1=780.0, dur=0.08, amp=0.16):
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.012)) * np.exp(-t * 36.0)
    return ((np.sin(ph) + 0.20 * np.sin(2 * ph)) * env * amp).astype(np.float32)


def chime(freqs, dur=0.55, amp=0.16):
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    sig = np.zeros(n, dtype=np.float64)
    for i, f0 in enumerate(freqs):
        d = i * 0.025
        tt = np.maximum(0.0, t - d)
        act = (t >= d).astype(np.float64)
        env = np.minimum(1.0, tt / 0.014) * np.exp(-tt * (7.0 + i * 1.1))
        sig += act * env * (np.sin(2 * np.pi * f0 * tt) + 0.16 * np.sin(4 * np.pi * f0 * tt) * np.exp(-tt * 14)) / len(freqs)
    return (sig * amp).astype(np.float32)


def bloom(freq=76.0, dur=0.36, amp=0.24):
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = freq * (1.0 - 0.26 * (t / dur))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.032)) * np.exp(-t * 10.0)
    return (np.sin(ph) * env * amp).astype(np.float32)


def place(buf, clip, t):
    i0 = max(0, int(round(t * SR)))
    n = min(len(clip), len(buf) - i0)
    if n > 0:
        buf[i0:i0 + n] += clip[:n]


def main():
    timing = json.loads((ROOT / "web" / "timing.json").read_text(encoding="utf-8"))
    beats = [b["a"] / FPS for b in timing["beats"]]
    total = duration(ROOT / "voice.mp3") + 0.20
    buf = np.zeros(int(round(total * SR)), dtype=np.float32)

    place(buf, chime([659.25, 880.0], 0.34, 0.15), 0.12)
    place(buf, pop(520, 820, 0.08, 0.13), beats[0] + 1.30)
    place(buf, bloom(70.0, 0.40, 0.25), beats[1] + 0.34)
    place(buf, pop(610, 940, 0.08, 0.15), beats[1] + 1.20)
    place(buf, chime([523.25, 659.25, 783.99], 0.52, 0.16), beats[2] + 0.48)
    for i in range(3):
        place(buf, pop(440 + i * 90, 720 + i * 110, 0.07, 0.12 - i * 0.015), beats[2] + 0.90 + i * 0.70)
    place(buf, pop(480, 880, 0.08, 0.17), beats[3] + 0.62)
    place(buf, chime([392.0, 523.25], 0.34, 0.13), beats[3] + 2.30)
    for i in range(3):
        place(buf, pop(400 + i * 70, 620 + i * 80, 0.06, 0.11), beats[4] + 0.80 + i * 0.70)
    for i in range(3):
        place(buf, pop(520 + i * 60, 780 + i * 90, 0.06, 0.11), beats[5] + 0.70 + i * 0.78)
    place(buf, bloom(84.0, 0.34, 0.22), beats[6] + 0.16)
    place(buf, chime([523.25, 659.25, 783.99], 0.60, 0.17), beats[6] + 0.60)

    pcm = (np.clip(buf, -0.92, 0.92) * 32767.0).astype(np.int16)
    with wave.open(str(ROOT / "sfx.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"[sfx] sfx.wav {total:.2f}s, {len(beats)} cue beats")


if __name__ == "__main__":
    main()
