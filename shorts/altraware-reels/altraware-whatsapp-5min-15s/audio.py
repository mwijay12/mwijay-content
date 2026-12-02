"""Pure-tonal zero-noise SFX stem for Altraware "Siri ya Dakika 5" 17.2s Reel.
ZERO white-noise whooshes or static hiss — only clean Apple/Keynote chimes,
soft WhatsApp-inspired notification ping, and warm marimba accents.
"""
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
VOICE = Path("voice.mp3")


def dur_sec(p: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(p)],
        text=True,
    ).strip()
    return float(out)


def soft_pop(f0: float = 440.0, f1: float = 780.0, dur: float = 0.08, amp: float = 0.22) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = f0 * (f1 / f0) ** (t / dur)
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.012)) * np.exp(-t * 36.0)
    return ((np.sin(ph) + 0.20 * np.sin(2.0 * ph)) * env * amp).astype(np.float32)


def glass_chime(freqs: list[float], dur: float = 0.55, amp: float = 0.17) -> np.ndarray:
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


def sub_bloom(freq: float = 84.0, dur: float = 0.32, amp: float = 0.24) -> np.ndarray:
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = freq * (1.0 - 0.26 * (t / dur))
    ph = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.032)) * np.exp(-t * 10.0)
    return (np.sin(ph) * env * amp).astype(np.float32)


def place(buf: np.ndarray, clip: np.ndarray, t_sec: float):
    i0 = max(0, int(round(t_sec * SR)))
    n = min(len(clip), len(buf) - i0)
    if n > 0:
        buf[i0 : i0 + n] += clip[:n]


def main():
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)

    # Pure tonal studio accents ONLY at visual beats — 0% white noise!
    place(buf, glass_chime([659.25, 880.0], 0.26, 0.16), 0.06)                   # Soft incoming DM ping
    place(buf, soft_pop(540, 340, 0.09, 0.20), 3.55)                             # 70% customer blocks drop
    place(buf, sub_bloom(84.0, 0.34, 0.24), 6.38)                                # Altraware solution reveal bloom
    place(buf, glass_chime([523.25, 659.25, 783.99, 1046.5], 0.60, 0.18), 6.42)  # Warm Cmaj7 brand chime!
    place(buf, soft_pop(480, 840, 0.08, 0.20), 10.90)                            # 24/7 Orders terminal arrival
    place(buf, glass_chime([523.25, 659.25, 783.99], 0.48, 0.16), 14.24)         # CTA card arrival
    place(buf, soft_pop(580, 980, 0.085, 0.22), 15.65)                           # "Comment ALTRAWARE leo!"

    buf = np.clip(buf, -0.92, 0.92)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open("sfx.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"[sfx] Wrote clean pure-tonal sfx.wav ({dur:.2f}s, zero noise)")


if __name__ == "__main__":
    main()
