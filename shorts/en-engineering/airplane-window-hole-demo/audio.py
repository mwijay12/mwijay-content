"""
Synthesized music & SFX stems for "The Tiny Airplane Window Hole" (10.46s, 314 frames @ 30fps).
Writes ONLY music.wav and sfx.wav (mixed at exact -6.0 dB gated RMS by mix.py).
Audio cues aligned to exact visual beats:
  - 0.00s - 7.95s: Modern curious pluck/marimba engineering pulse + warm pad
  - 3.55s (f107):  Crisp sci-fi whoosh + sonar ping into X-Ray Blueprint mode
  - 7.95s (f239):  HARD MUSIC DROP TO DEAD SILENCE right before "Plug it..."
  - 8.37s (f251):  Heavy rubber plug THUNK + rising pressurized hiss/creak
  - 8.85s (f266):  Sharp acrylic crack snap
  - 9.83s (f295):  Sub-bass STING + crystalline GLASS SHATTER burst!
"""
import numpy as np
import soundfile as sf

SR = 48000
DUR = 10.47
N = int(SR * DUR)
t = np.arange(N, dtype=np.float32) / SR
rng = np.random.default_rng(42)


def add_at(buf, seg, sec, gain=1.0):
    i0 = int(sec * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(seg))
    buf[i0:i1] += seg[: i1 - i0] * gain


def pluck(freq, dur=0.22):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    env = np.exp(-tt * 14.0) * (1.0 - np.exp(-tt * 300.0))
    wave = np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(2 * np.pi * freq * 2 * tt) + 0.12 * np.sin(2 * np.pi * freq * 3 * tt)
    return (wave * env).astype(np.float32)


def kick(dur=0.14):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    freq = 135 * np.exp(-tt * 28.0) + 42
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-tt * 18.0)
    return (np.sin(phase) * env).astype(np.float32)


def whoosh(dur=0.45, f0=180, f1=1400):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    # Simple resonant swept bandpass via modulated sine + smoothed noise
    env = np.sin(np.pi * tt / dur) ** 1.6
    sweep = np.sin(2 * np.pi * np.cumsum(np.linspace(f0, f1, n)) / SR)
    # Low-pass smooth noise
    k = 18
    smooth = np.convolve(noise, np.ones(k) / k, mode="same")
    return ((smooth * 0.7 + sweep * 0.25) * env).astype(np.float32)


def ping(freq=1180, dur=0.55):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    env = np.exp(-tt * 6.5) * (1.0 - np.exp(-tt * 400.0))
    return ((np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * freq * 1.5 * tt)) * env).astype(np.float32)


def glass_shatter(dur=0.75):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    # Sharp burst + 18 high-frequency tinkling crystalline glass shards
    burst = rng.standard_normal(n).astype(np.float32) * np.exp(-tt * 18.0)
    out += burst * 0.55
    for _ in range(18):
        delay = float(rng.uniform(0.0, 0.28))
        freq = float(rng.uniform(2200, 6800))
        d = int(delay * SR)
        m = n - d
        if m <= 0:
            continue
        t2 = np.arange(m, dtype=np.float32) / SR
        shard = np.sin(2 * np.pi * freq * t2) * np.exp(-t2 * float(rng.uniform(14, 34)))
        out[d:] += shard * float(rng.uniform(0.06, 0.16))
    return out


def sub_sting(dur=0.95):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    freq = 95 * np.exp(-tt * 3.5) + 38
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.exp(-tt * 3.2) * (1.0 - np.exp(-tt * 180.0))
    return (np.tanh(np.sin(phase) * 1.8) * env).astype(np.float32)


# 1. MUSIC STEM (curious modern engineering groove, HARD CUT at 7.95s before "Plug it...")
music = np.zeros(N, dtype=np.float32)
bpm = 122.0
beat = 60.0 / bpm
notes = [293.66, 349.23, 440.0, 392.0, 329.63, 440.0, 523.25, 440.0]  # D minor curious motif
step = beat / 2.0
cur = 0.0
idx = 0
while cur < 7.85:
    add_at(music, pluck(notes[idx % len(notes)], 0.26), cur, gain=0.45)
    if idx % 2 == 0:
        add_at(music, kick(0.14), cur, gain=0.42)
    if idx % 4 == 0:
        add_at(music, pluck(notes[idx % len(notes)] / 2.0, 0.45), cur, gain=0.35)
    cur += step
    idx += 1

# Warm subtle ambient pad (fades hard at 7.90s!)
pad = (0.12 * np.sin(2 * np.pi * 146.83 * t) + 0.09 * np.sin(2 * np.pi * 220.0 * t) + 0.07 * np.sin(2 * np.pi * 261.63 * t))
pad_env = np.clip(1.0 - (t - 7.75) / 0.18, 0.0, 1.0)
music += (pad * pad_env).astype(np.float32)

# Subtle low suspense drone ONLY under the final shatter sting (9.83s+)
add_at(music, sub_sting(0.65), 9.83, gain=0.30)

# 2. SFX STEM (frame-locked to every physical action)
sfx = np.zeros(N, dtype=np.float32)
# Cabin subtle airflow hum (0.0-3.5s)
cabin_hum = rng.standard_normal(int(SR * 3.5)).astype(np.float32)
cabin_hum = np.convolve(cabin_hum, np.ones(40) / 40, mode="same") * 0.14
add_at(sfx, cabin_hum, 0.0, gain=0.35)

# f107 (3.57s): Whoosh + Blueprint X-Ray sonar ping!
add_at(sfx, whoosh(0.42, 220, 1500), 3.48, gain=0.75)
add_at(sfx, ping(1280, 0.55), 3.60, gain=0.48)

# f145 (4.83s): Subtle airflow pressure sweep
add_at(sfx, whoosh(0.55, 400, 900), 4.80, gain=0.32)

# f251 (8.37s): Red plug SLAMS into bleed hole!
add_at(sfx, kick(0.16), 8.35, gain=0.95)
add_at(sfx, sub_sting(0.35), 8.36, gain=0.55)

# f266 (8.87s): First sharp acrylic stress crack!
add_at(sfx, glass_shatter(0.22), 8.85, gain=0.48)

# f295 (9.83s): MASSIVE GLASS SHATTER + SUB-BASS STING!
add_at(sfx, sub_sting(0.65), 9.80, gain=0.90)
add_at(sfx, glass_shatter(0.64), 9.82, gain=0.95)

# Normalize stems conservatively before mix.py locks exact -6 dB gated RMS
music = music / max(np.max(np.abs(music)), 1e-6) * 0.6
sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.7

sf.write("music.wav", music, SR, subtype="PCM_24")
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] Wrote music.wav and sfx.wav (10.47s @ 48kHz)")
