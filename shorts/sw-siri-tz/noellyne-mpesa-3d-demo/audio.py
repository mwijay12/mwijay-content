"""
Clean Studio SFX-Only Stem Generator for "Altraware Noellyne 3D M-Pesa Check Demo" (14.0s).
"""
import numpy as np
import soundfile as sf

SR = 48000
DUR = 15.0
N = int(SR * DUR)
rng = np.random.default_rng(55)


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


def chime(f1=880, f2=1320, dur=0.40):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return (np.sin(2 * np.pi * f1 * tt) * np.exp(-tt * 9) + 0.6 * np.sin(2 * np.pi * f2 * tt) * np.exp(-np.maximum(0, tt - 0.08) * 9) * (tt >= 0.08)).astype(np.float32)


def alert_slam(dur=0.55):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    freq = 130 * np.exp(-tt * 14) + 42
    bass = np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SR) * 2.2) * np.exp(-tt * 6)
    buzz = np.sin(2 * np.pi * 340 * tt) * np.exp(-tt * 10) * 0.35
    return (bass + buzz).astype(np.float32)


sfx = np.zeros(N, dtype=np.float32)
# SMS notification ping at hook (1.8s)
add_at(sfx, chime(1046, 1568, 0.35), 1.85, 0.55)
# f121 (4.03s): Whoosh into 3D Floating Phones cutaway!
add_at(sfx, whoosh(0.45, 220, 1500), 3.95, 0.78)
# f188 (6.27s): Red-Alert Scam Slam!
add_at(sfx, alert_slam(0.55), 6.22, 0.95)
# f258 (8.60s): Sweep + Emerald Verified Chime!
add_at(sfx, whoosh(0.35, 300, 1100), 8.45, 0.55)
add_at(sfx, chime(880, 1320, 0.45), 8.62, 0.72)
# f311 (10.37s): Clean transition back to 3D Duka + Faida POS!
add_at(sfx, whoosh(0.38, 250, 1200), 10.30, 0.62)

sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.85
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] Wrote clean SFX-only sfx.wav for Noellyne 3D M-Pesa demo")
