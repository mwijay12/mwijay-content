"""Pure-tonal zero-noise SFX stem for Altraware "Website Handoff" 56.4s Reel.
ZERO white-noise whooshes or static hiss — only clean glass chimes, soft tonal
pops and warm sub blooms, all cued to the measured beat/sentence timings.
Beat starts (s): hook 0 | trap 6.100 | walk 14.200 | question 23.900 | scope 32.467
                 | pitch 41.433 | cta 52.800 (frames / 30, 1692 frames total)
Cue map is 1:1 with TIP_CFG in web/scene3d.js and POSE_BEATS in web/main.js.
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


def at(buf, clip, b, lf):
    place(buf, clip, b + lf / 30.0)


def pop(buf, b, lf, f0, f1, amp, dur=0.08):
    at(buf, soft_pop(f0, f1, dur, amp), b, lf)


def tip_intro(buf, b, tip=2, badge=20, art=16, left=18, arrow=66, right=74, check=122,
              faida=166, chk=255, chip=150):
    pop(buf, b, tip, 560, 760, 0.16)
    pop(buf, b, badge, 480, 620, 0.13, 0.07)
    pop(buf, b, art, 540, 720, 0.12, 0.07)
    pop(buf, b, left, 520, 700, 0.13)
    pop(buf, b, arrow, 600, 760, 0.09, 0.09)
    pop(buf, b, right, 640, 820, 0.12)
    at(buf, glass_chime([659.25, 880.0], 0.36, 0.14), b, check)
    pop(buf, b, faida, 600, 800, 0.14)
    at(buf, glass_chime([783.99, 1046.5], 0.32, 0.13), b, chk)
    if chip is not None:
        pop(buf, b, chip, 720, 980, 0.13, 0.06)


def main():
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)

    # B0 HOOK (0.000-6.100): opener chime, TOVUTI card, POLL? card, alert, 3M card, arc, chip switch, 5 circles
    place(buf, glass_chime([659.25, 880.0], 0.30, 0.15), 0.05)
    pop(buf, 0.0, 0, 520, 700, 0.14, 0.08)
    pop(buf, 0.0, 8, 480, 640, 0.10, 0.06)
    pop(buf, 0.0, 26, 480, 300, 0.20, 0.10)
    pop(buf, 0.0, 52, 420, 260, 0.16, 0.10)
    pop(buf, 0.0, 78, 480, 640, 0.10, 0.06)
    pop(buf, 0.0, 96, 520, 700, 0.15, 0.09)
    pop(buf, 0.0, 102, 540, 720, 0.12, 0.07)
    pop(buf, 0.0, 118, 600, 820, 0.12, 0.06)
    pop(buf, 0.0, 124, 560, 740, 0.12, 0.06)
    at(buf, glass_chime([783.99, 1046.5], 0.42, 0.15), 0.0, 146)
    for i, (f0, f1) in enumerate([(600, 760), (640, 840), (680, 890), (720, 940), (760, 990)]):
        pop(buf, 0.0, 138 + i * 7, f0, f1, 0.13, 0.06)

    # B1 TRAP — raw link kavu (6.100-14.200)
    tip_intro(buf, 6.100, tip=2, badge=20, art=16, left=18, arrow=62, right=70, check=112,
              faida=170, chk=190, chip=150)

    # B2 WALKTHROUGH — reviews, headline, mobile booking (14.200-23.900)
    tip_intro(buf, 14.200, tip=2, badge=20, art=14, left=16, arrow=60, right=68, check=110,
              faida=170, chk=250, chip=146)

    # B3 QUESTION — 'Do you like it?' -> 'Trust & enquire?' (23.900-32.467)
    tip_intro(buf, 23.900, tip=2, badge=20, art=14, left=16, arrow=62, right=70, check=106,
              faida=180, chk=220, chip=150)

    # B4 SCOPE — good code + framing value + handoff checklist (32.467-41.433)
    tip_intro(buf, 32.467, tip=2, badge=20, art=14, left=16, arrow=62, right=70, check=118,
              faida=190, chk=240, chip=150)

    # B5 PITCH (41.433-52.800): sub bloom + warm Cmaj7, URL pop + URL chime, 3 portrait pops
    b = 41.433
    place(buf, sub_bloom(84.0, 0.34, 0.24), b + 0.03)
    place(buf, glass_chime([523.25, 659.25, 783.99, 1046.5], 0.60, 0.17), b + 0.05)
    pop(buf, b, 58, 640, 880, 0.12, 0.05)
    at(buf, glass_chime([783.99, 1046.5, 1318.5], 0.45, 0.14), b, 64)
    for i, (f0, f1) in enumerate([(700, 950), (740, 990), (780, 1040)]):
        pop(buf, b, 82 + i * 8, f0, f1, 0.12, 0.05)

    # B6 CTA (52.800-56.417): section chime, 3 cast pops, "checklist" pop + closing chime
    b = 52.800
    place(buf, glass_chime([659.25, 880.0, 1318.5], 0.50, 0.16), b + 0.03)
    for i, (f0, f1) in enumerate([(620, 840), (660, 880), (700, 920)]):
        pop(buf, b, 4 + i * 8, f0, f1, 0.11, 0.05)
    pop(buf, b, 39, 700, 980, 0.14, 0.08)   # frame 1628 = 54.267s "nitakutumia client-demo checklist..."
    at(buf, glass_chime([783.99, 1046.5], 0.42, 0.13), b, 43)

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
