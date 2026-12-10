"""
Clean Studio SFX-Only Stem Generator for "Why Every Airplane Window Has a Tiny Hole" (40.39s, 1212 frames @ 30fps).
NO synthesized background music — pairs cleanly with --no-music OR real CC-BY tracks from studio/music/.
"""
import numpy as np
import soundfile as sf

SR = 48000
DUR = 40.42
N = int(SR * DUR)
rng = np.random.default_rng(77)


def add_at(buf, seg, sec, gain=1.0):
    i0 = int(sec * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(seg))
    buf[i0:i1] += seg[: i1 - i0] * gain


def whoosh(dur=0.45, f0=180, f1=1400):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    noise = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(16) / 16, mode="same")
    env = np.sin(np.pi * tt / dur) ** 1.6
    sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR)
    return ((noise * 0.78 + sweep * 0.22) * env).astype(np.float32)


def ping(freq=1240, dur=0.50):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return ((np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * freq * 1.5 * tt)) * np.exp(-tt * 7.0) * (1 - np.exp(-tt * 400))).astype(np.float32)


def pop(freq0=650, dur=0.09):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    freq = freq0 * np.exp(-tt * 42) + 210
    return (np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * 45)).astype(np.float32)


def thunk(dur=0.22):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    freq = 155 * np.exp(-tt * 28) + 40
    return (np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SR) * 2.1) * np.exp(-tt * 15)).astype(np.float32)


def sub_sting(dur=0.95):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    freq = 95 * np.exp(-tt * 3.5) + 36
    return (np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SR) * 1.9) * np.exp(-tt * 3.0) * (1 - np.exp(-tt * 200))).astype(np.float32)


def glass_shatter(dur=0.75):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    out = rng.standard_normal(n).astype(np.float32) * np.exp(-tt * 18.0) * 0.55
    for _ in range(20):
        d = int(rng.uniform(0.0, 0.28) * SR)
        m = n - d
        if m > 0:
            t2 = np.arange(m, dtype=np.float32) / SR
            out[d:] += np.sin(2 * np.pi * float(rng.uniform(2200, 6800)) * t2) * np.exp(-t2 * float(rng.uniform(14, 34))) * float(rng.uniform(0.06, 0.16))
    return out


sfx = np.zeros(N, dtype=np.float32)

# Subtle airplane cabin hum during cabin scenes (0-11.3s)
hum = np.convolve(rng.standard_normal(int(SR * 11.3)).astype(np.float32), np.ones(48) / 48, mode="same") * 0.10
add_at(sfx, hum, 0.0, 0.35)

# f75 (2.50s): Bleed hole UI pop
add_at(sfx, pop(720), 2.50, 0.45)

# f211 (7.03s): Twilight danger tease low pulse
add_at(sfx, sub_sting(0.55), 7.05, 0.42)

# f341 (11.37s): Whoosh + Blueprint X-Ray sonar ping!
add_at(sfx, whoosh(0.45, 200, 1550), 11.25, 0.78)
add_at(sfx, ping(1260, 0.55), 11.40, 0.50)

# f458 (15.27s): 3 acrylic panes explode apart!
add_at(sfx, whoosh(0.38, 300, 1100), 15.20, 0.65)
add_at(sfx, pop(620), 15.32, 0.55)

# f537 (17.90s): Inner pane callout pop
add_at(sfx, pop(760), 17.88, 0.45)

# f618 (20.60s): Sweep across to outer structural pane
add_at(sfx, whoosh(0.45, 250, 950), 20.55, 0.52)

# f735 (24.50s): Middle bleed valve ping + airflow whoosh
add_at(sfx, ping(1480, 0.45), 24.48, 0.46)
add_at(sfx, whoosh(0.55, 350, 880), 28.55, 0.35)

# f1031 (34.37s): Red plug SLAMS into bleed hole (in DEAD SILENCE!)
add_at(sfx, thunk(0.24), 34.34, 0.95)
add_at(sfx, sub_sting(0.45), 34.36, 0.60)

# f1078 (35.93s): First sharp acrylic stress crack!
add_at(sfx, glass_shatter(0.24), 35.90, 0.50)

# f1172 (39.07s): MASSIVE GLASS SHATTER + SUB-BASS STING!
add_at(sfx, sub_sting(0.90), 39.02, 0.95)
add_at(sfx, glass_shatter(0.75), 39.05, 1.0)

sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.85
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] Wrote clean SFX-only sfx.wav (40.42s @ 48kHz)")
