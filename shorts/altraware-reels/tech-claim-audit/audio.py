"""Pure-tonal SFX stem for the Noellyne tech-claim reel.
Cues are derived from timing.json, so they land on the beat every time the take changes."""
import json, subprocess, wave
from pathlib import Path
import numpy as np

SR = 48000
VOICE = Path("voice.mp3")
FPS = 30

def dur_sec(p):
    out = subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                   "-of", "default=nw=1:nk=1", str(p)], text=True).strip()
    return float(out)

def soft_pop(f0=440.0, f1=780.0, dur=0.08, amp=0.22):
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.012)) * np.exp(-t * 36.0)
    return ((np.sin(ph) + 0.20 * np.sin(2.0 * ph)) * env * amp).astype(np.float32)

def glass_chime(freqs, dur=0.55, amp=0.17):
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    sig = np.zeros(n, dtype=np.float64)
    for idx, f0 in enumerate(freqs):
        d = idx * 0.026
        tt = np.maximum(0.0, t - d)
        act = (t >= d).astype(np.float64)
        atk = np.minimum(1.0, tt / 0.014)
        dec = np.exp(-tt * (6.8 + idx * 1.1))
        sig += act * atk * dec * (np.sin(2.0 * np.pi * f0 * tt) + 0.16 * np.sin(4.0 * np.pi * f0 * tt) * np.exp(-tt * 14.0)) / len(freqs)
    return (sig * amp).astype(np.float32)

def sub_bloom(freq=84.0, dur=0.32, amp=0.24):
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = freq * (1.0 - 0.26 * (t / dur))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.032)) * np.exp(-t * 10.0)
    return (np.sin(ph) * env * amp).astype(np.float32)

def place(buf, clip, t_sec):
    i0 = max(0, int(round(t_sec * SR)))
    n = min(len(clip), len(buf) - i0)
    if n > 0:
        buf[i0:i0 + n] += clip[:n]

def main():
    timing = json.loads(Path("web/timing.json").read_text(encoding="utf-8"))
    b = [x["a"] / FPS for x in timing["beats"]]
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)

    place(buf, glass_chime([659.25, 880.0], 0.30, 0.15), 0.12)                      # hook lands
    place(buf, soft_pop(600, 900, 0.08, 0.15), b[1] + 0.12)                          # the document slides in
    place(buf, soft_pop(520, 760, 0.07, 0.11), b[1] + 1.05)                          # key phrase highlight
    place(buf, sub_bloom(72.0, 0.42, 0.26), b[2] + 0.30)                             # the sentence gets cut
    place(buf, glass_chime([523.25, 659.25, 783.99, 1046.5], 0.60, 0.16), b[2] + 1.45)  # the reveal
    place(buf, soft_pop(480, 880, 0.08, 0.18), b[3] + 0.55)                          # 49,000 counter
    place(buf, soft_pop(430, 620, 0.07, 0.14), b[4] + 1.05)                          # bar 1
    place(buf, soft_pop(400, 560, 0.07, 0.13), b[4] + 1.55)                          # bar 2
    place(buf, glass_chime([392.0, 466.16], 0.30, 0.12), b[4] + 2.05)                # bar 3
    for i in range(3):
        place(buf, soft_pop(392, 523, 0.06, 0.12 - i * 0.015), b[5] + 0.30 + i * 0.55)  # checklist ticks
    place(buf, glass_chime([523.25, 659.25, 783.99], 0.50, 0.15), b[6] + 0.45)       # CTA chime

    buf = np.clip(buf, -0.92, 0.92)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open("sfx.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"[sfx] sfx.wav {dur:.2f}s, {len(b)} cue beats, zero noise")

if __name__ == "__main__":
    main()
