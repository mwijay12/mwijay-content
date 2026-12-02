"""Clean, restrained editorial studio SFX stem for Altraware Technology Noellyne Reel v2.
Follows noellyne-character-reels rule: SFX only where something actually changes, never noisy.
"""
import math
import subprocess
import wave
from pathlib import Path
import numpy as np

SR = 48000
VOICE = Path("voice.mp3")
SFX_DIR = Path(__file__).resolve().parents[3] / "studio" / "sfx"


def dur_sec(p: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(p)],
        text=True,
    ).strip()
    return float(out)


def load_wav(p: Path) -> np.ndarray:
    with wave.open(str(p), "rb") as w:
        raw = w.readframes(w.getnframes())
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
        if w.getnchannels() == 2:
            arr = arr.reshape(-1, 2).mean(axis=1)
        return arr


def place(buf: np.ndarray, clip: np.ndarray, t_sec: float, gain: float = 0.5):
    i0 = max(0, int(round(t_sec * SR)))
    n = min(len(clip), len(buf) - i0)
    if n > 0:
        buf[i0 : i0 + n] += clip[:n] * gain


def main():
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)

    whoosh = load_wav(SFX_DIR / "whoosh_transition.wav")
    pop = load_wav(SFX_DIR / "ui_pop.wav")
    ping = load_wav(SFX_DIR / "blueprint_ping.wav")
    impact = load_wav(SFX_DIR / "impact_thunk.wav")

    # Restrained editorial SFX at key visual transitions only!
    place(buf, pop, 0.08, 0.35)       # Opening 3D daftari arrival
    place(buf, whoosh, 4.80, 0.36)    # Shift to M-Pesa & Stoo
    place(buf, impact, 10.12, 0.42)   # Altraware Technology 3D Medallion reveal!
    place(buf, ping, 10.22, 0.38)     # Clean studio shimmer chime
    place(buf, whoosh, 13.02, 0.34)   # Shift to 3D Faida POS Terminal
    place(buf, pop, 13.30, 0.36)      # Offline shield pop
    place(buf, whoosh, 17.38, 0.32)   # 3D Business Systems carousel
    place(buf, pop, 18.92, 0.34)      # 3D Modern Websites laptop + phone
    place(buf, ping, 21.85, 0.38)     # CTA finale arrival
    place(buf, pop, 24.62, 0.40)      # "Comment ALTRAWARE leo!"

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open("sfx.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"[sfx] Wrote sfx.wav ({dur:.2f}s)")


if __name__ == "__main__":
    main()
