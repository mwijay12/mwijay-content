"""Pure-tonal cinematic Zack D. Swahili SFX (icy crystal shimmer + arterial heartbeat pulse + freeze sting)."""
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
VOICE = Path("voice.mp3")


def dur_sec(p: Path) -> float:
    return float(subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(p)],
        text=True,
    ).strip())


def chime(freqs: list[float], dur: float = 0.45, amp: float = 0.20) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    sig = np.zeros(n, dtype=np.float64)
    for i, f0 in enumerate(freqs):
        tt = np.maximum(0.0, t - i * 0.03)
        sig += (t >= i * 0.03) * np.minimum(1.0, tt / 0.01) * np.exp(-tt * 7.5) * np.sin(2 * np.pi * f0 * tt) / len(freqs)
    return (sig * amp).astype(np.float32)


def sub_thump(f0: float = 75.0, dur: float = 0.26, amp: float = 0.34) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = f0 * (1.0 - 0.38 * (t / dur))
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.minimum(1.0, t / 0.015) * np.exp(-t * 11.0) * amp).astype(np.float32)


def place(buf: np.ndarray, clip: np.ndarray, t_sec: float):
    i0 = max(0, int(round(t_sec * SR)))
    n = min(len(clip), len(buf) - i0)
    if n > 0:
        buf[i0 : i0 + n] += clip[:n]


def main():
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)
    place(buf, chime([1046.5, 1318.5, 1568.0], 0.48, 0.18), 0.35)      # Icy crystalline drink chime
    place(buf, sub_thump(84.0, 0.30, 0.30), 2.60)                       # X-Ray cutaway entry thump
    place(buf, sub_thump(68.0, 0.22, 0.28), 3.30)                       # Arterial pulse 1
    place(buf, sub_thump(68.0, 0.22, 0.30), 3.95)                       # Arterial pulse 2
    place(buf, sub_thump(92.0, 0.38, 0.36), 5.10)                       # Brain Freeze impact!
    place(buf, chime([880.0, 1174.7, 1760.0], 0.42, 0.18), 5.12)        # Sharp icy sting
    buf = np.clip(buf, -0.92, 0.92)
    with wave.open("sfx.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((buf * 32767.0).astype(np.int16).tobytes())
    print(f"[sfx] Wrote pure-tonal Zack D sfx.wav ({dur:.2f}s)")


if __name__ == "__main__":
    main()
