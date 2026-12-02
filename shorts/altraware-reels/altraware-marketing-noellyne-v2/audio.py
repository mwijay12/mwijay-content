"""Pure-tonal editorial SFX stem for Altraware Technology Noellyne Reel v3.
ZERO white-noise / TV-static 'shaa' whooshes! Only clean Apple/Keynote-style
crystalline chimes, soft marimba UI plucks, and a warm deep reveal chord.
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


def soft_pop(freq_start: float = 420.0, freq_end: float = 760.0, dur: float = 0.085, amp: float = 0.24) -> np.ndarray:
    """Clean, silky iOS-style upward marimba/bubble pop — zero noise."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    # Exponential frequency glide
    f = freq_start * (freq_end / freq_start) ** (t / dur)
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.012)) * np.exp(-t * 36.0)
    sig = (np.sin(phase) + 0.22 * np.sin(2.0 * phase)) * env
    return (sig * amp).astype(np.float32)


def glass_chime(freqs: list[float], dur: float = 0.55, amp: float = 0.16) -> np.ndarray:
    """Pure resonant studio glass chord chime — warm, crisp, zero static."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    sig = np.zeros(n, dtype=np.float64)
    for idx, f0 in enumerate(freqs):
        delay = idx * 0.028
        tt = np.maximum(0.0, t - delay)
        active = (t >= delay).astype(np.float64)
        atk = np.minimum(1.0, tt / 0.014)
        dec = np.exp(-tt * (6.5 + idx * 1.2))
        tone = np.sin(2.0 * np.pi * f0 * tt) + 0.18 * np.sin(4.0 * np.pi * f0 * tt) * np.exp(-tt * 14.0)
        sig += active * atk * dec * tone / len(freqs)
    return (sig * amp).astype(np.float32)


def soft_sub_bloom(freq: float = 82.0, dur: float = 0.34, amp: float = 0.28) -> np.ndarray:
    """Warm clean sub-bass swell (no distortion, no noise) for hero reveal."""
    n = int(SR * dur)
    t = np.linspace(0.0, dur, n, endpoint=False)
    f = freq * (1.0 - 0.28 * (t / dur))
    phase = 2.0 * np.pi * np.cumsum(f) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 0.035)) * np.exp(-t * 9.5)
    sig = np.sin(phase) * env
    return (sig * amp).astype(np.float32)


def place(buf: np.ndarray, clip: np.ndarray, t_sec: float, gain: float = 1.0):
    i0 = max(0, int(round(t_sec * SR)))
    n = min(len(clip), len(buf) - i0)
    if n > 0:
        buf[i0 : i0 + n] += clip[:n] * gain


def main():
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)

    # Pure tonal studio accents ONLY at real visual moments — zero static whooshes!
    place(buf, soft_pop(380, 660, 0.08, 0.22), 0.06)                         # 3D Daftari arrival
    place(buf, soft_pop(520, 390, 0.09, 0.18), 2.75)                         # Red loss bars pop up
    place(buf, soft_pop(440, 680, 0.08, 0.20), 4.90)                         # M-Pesa phone reveal
    place(buf, soft_sub_bloom(86.0, 0.36, 0.26), 10.12)                      # Altraware reveal sub bloom
    place(buf, glass_chime([523.25, 659.25, 783.99, 1046.5], 0.65, 0.20), 10.18)  # Warm Cmaj7 brand chime!
    place(buf, soft_pop(480, 820, 0.085, 0.22), 13.06)                       # 3D Faida POS terminal pop
    place(buf, glass_chime([587.33, 880.0], 0.32, 0.14), 15.25)              # "hata bila internet!" sparkle
    place(buf, soft_pop(460, 740, 0.08, 0.18), 17.42)                        # Business systems carousel
    place(buf, soft_pop(520, 860, 0.08, 0.20), 18.92)                        # 3D Website + Mobile
    place(buf, glass_chime([523.25, 659.25, 783.99], 0.55, 0.18), 21.85)     # CTA finale chord
    place(buf, soft_pop(560, 960, 0.09, 0.24), 24.64)                        # "Comment ALTRAWARE leo!"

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
