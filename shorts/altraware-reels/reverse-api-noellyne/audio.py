"""Pure-tonal zero-noise SFX stem for Altraware "Reverse API Engineering" 84.2s Reel.
ZERO white-noise whooshes or static hiss — only clean glass chimes, soft tonal
pops and warm sub blooms, all cued to the measured beat/sentence timings.
Beat starts (s): hook 0 | network 10.300 | curl 24.633 | mitm 38.533 | bundle 48.667
                 | rules 59.433 | pitch 71.733 | cta 80.600 (frames / 30, 2525 frames total)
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


def eq_tip(buf, b, art, n_terms, chip, faida=None, chk=None):
    pop(buf, b, 2, 560, 760, 0.16)
    pop(buf, b, 20, 480, 620, 0.13, 0.07)
    pop(buf, b, art, 540, 720, 0.12, 0.07)
    for i in range(n_terms):
        f0 = 520 + i * 30
        pop(buf, b, art + 4 + i * 9, f0, f0 + 180, 0.11, 0.055)
    pop(buf, b, chip, 760, 980, 0.13, 0.06)
    if faida is not None:
        pop(buf, b, faida, 600, 800, 0.14)
    if chk is not None:
        at(buf, glass_chime([659.25, 880.0], 0.36, 0.14), b, chk)


def main():
    dur = dur_sec(VOICE) + 0.15
    buf = np.zeros(int(round(dur * SR)), dtype=np.float32)

    # B0 HOOK (0.000-10.300): opener chime, TOVUTI card, API GANI? card, alert, HATUA 5 card, arc, chip switch, 5 circles
    place(buf, glass_chime([659.25, 880.0], 0.30, 0.15), 0.05)
    pop(buf, 0.0, 0, 520, 700, 0.14, 0.08)
    pop(buf, 0.0, 8, 480, 640, 0.10, 0.06)
    pop(buf, 0.0, 26, 480, 300, 0.20, 0.10)
    pop(buf, 0.0, 56, 420, 260, 0.16, 0.10)
    pop(buf, 0.0, 84, 480, 640, 0.10, 0.06)
    pop(buf, 0.0, 102, 520, 700, 0.15, 0.09)
    pop(buf, 0.0, 144, 560, 740, 0.12, 0.06)
    pop(buf, 0.0, 166, 540, 720, 0.12, 0.07)
    at(buf, glass_chime([783.99, 1046.5], 0.42, 0.15), 0.0, 190)
    for i, (f0, f1) in enumerate([(600, 760), (640, 840), (680, 890), (720, 940), (760, 990)]):
        pop(buf, 0.0, 186 + i * 8, f0, f1, 0.13, 0.06)

    # B1 NETWORK — DevTools: Network tab (10.300-24.633)
    tip_intro(buf, 10.300, tip=2, badge=20, art=66, left=68, arrow=100, right=114, check=150,
              faida=214, chk=350, chip=166)

    # B2 CURL — Copy as cURL -> JSON (24.633-38.533)
    tip_intro(buf, 24.633, tip=2, badge=20, art=15, left=17, arrow=62, right=70, check=112,
              faida=160, chk=365, chip=148)

    # B3 MITM — mitmproxy on phone (38.533-48.667)
    tip_intro(buf, 38.533, tip=2, badge=20, art=16, left=18, arrow=66, right=74, check=122,
              faida=166, chk=255, chip=150)

    # B4 BUNDLE — search JS bundle for fetch/api/v1 (48.667-59.433)
    tip_intro(buf, 48.667, tip=2, badge=20, art=12, left=14, arrow=62, right=72, check=112,
              faida=118, chk=275, chip=150)

    # B5 RULES — ToS • Rate limit • Key yako + public-apis (59.433-71.733)
    eq_tip(buf, 59.433, art=64, n_terms=5, chip=285, faida=214, chk=300)

    # B6 PITCH (71.733-80.600): sub bloom + warm Cmaj7, URL pop + URL chime, 3 portrait pops
    b = 71.733
    place(buf, sub_bloom(84.0, 0.34, 0.24), b + 0.03)
    place(buf, glass_chime([523.25, 659.25, 783.99, 1046.5], 0.60, 0.17), b + 0.05)
    pop(buf, b, 58, 640, 880, 0.12, 0.05)
    at(buf, glass_chime([783.99, 1046.5, 1318.5], 0.45, 0.14), b, 64)
    for i, (f0, f1) in enumerate([(700, 950), (740, 990), (780, 1040)]):
        pop(buf, b, 82 + i * 8, f0, f1, 0.12, 0.05)

    # B7 CTA (80.600-84.167): section chime, 3 cast pops, "checklist" pop + closing chime
    b = 80.600
    place(buf, glass_chime([659.25, 880.0, 1318.5], 0.50, 0.16), b + 0.03)
    for i, (f0, f1) in enumerate([(620, 840), (660, 880), (700, 920)]):
        pop(buf, b, 4 + i * 8, f0, f1, 0.11, 0.05)
    pop(buf, b, 39, 700, 980, 0.14, 0.08)   # frame 2457 = 81.900s "nitakutumia checklist..."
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
