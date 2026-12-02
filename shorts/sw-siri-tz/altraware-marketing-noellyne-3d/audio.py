"""
Clean Studio SFX-Only Stem Generator for "Altraware Technology Marketing — Noellyne 3D" (26.17s, 785 frames).
"""
import numpy as np
import soundfile as sf

SR = 48000
DUR = 26.20
N = int(SR * DUR)
rng = np.random.default_rng(91)


def add_at(buf, seg, sec, gain=1.0):
    i0 = int(sec * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(seg))
    buf[i0:i1] += seg[: i1 - i0] * gain


def whoosh(dur=0.42, f0=200, f1=1450):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    noise = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(16) / 16, mode="same")
    env = np.sin(np.pi * tt / dur) ** 1.6
    sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR)
    return ((noise * 0.75 + sweep * 0.25) * env).astype(np.float32)


def chime(f1=880, f2=1320, dur=0.45):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return (np.sin(2 * np.pi * f1 * tt) * np.exp(-tt * 8) + 0.65 * np.sin(2 * np.pi * f2 * tt) * np.exp(-np.maximum(0, tt - 0.08) * 8) * (tt >= 0.08)).astype(np.float32)


def pop(freq0=680, dur=0.09):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    freq = freq0 * np.exp(-tt * 42) + 210
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * 44)).astype(np.float32)


def bass_drop(dur=0.65):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    freq = 110 * np.exp(-tt * 4.5) + 38
    return (np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SR) * 2.0) * np.exp(-tt * 4.0) * (1 - np.exp(-tt * 200))).astype(np.float32)


sfx = np.zeros(N, dtype=np.float32)
add_at(sfx, pop(720), 2.80, 0.48)                        # f84: "hesabu haieleweki?"
add_at(sfx, chime(980, 1420, 0.35), 4.95, 0.45)          # f148: M-Pesa phone check
add_at(sfx, pop(580), 8.15, 0.52)                        # f244: "stoo inapotea!"
add_at(sfx, whoosh(0.45, 220, 1550), 10.08, 0.85)        # f305: HERO Altraware Studio Reveal!
add_at(sfx, bass_drop(0.65), 10.18, 0.80)
add_at(sfx, chime(880, 1320, 0.50), 10.22, 0.65)
add_at(sfx, whoosh(0.35, 300, 1200), 13.02, 0.62)        # f392: Faida POS hologram pop!
add_at(sfx, pop(780), 13.10, 0.58)
add_at(sfx, whoosh(0.32, 280, 1150), 17.40, 0.58)        # f523: Business systems pop!
add_at(sfx, whoosh(0.32, 320, 1280), 18.88, 0.58)        # f567: Websites showcase pop!
add_at(sfx, whoosh(0.42, 240, 1450), 21.80, 0.72)        # f655: CTA Emerald reveal!
add_at(sfx, chime(1046, 1568, 0.55), 24.60, 0.78)        # f738: "Comment ALTRAWARE leo!"

sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.85
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] Wrote clean SFX-only sfx.wav (26.20s @ 48kHz)")
