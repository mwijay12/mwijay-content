"""
Clean Studio SFX-Only Stem Generator for "Mtego wa Meseji Feki ya M-Pesa" (49.87s, 1496 frames @ 30fps).
NO synthesized background music - pairs cleanly with --no-music OR a real track from studio/music/.
"""
import numpy as np
import soundfile as sf

SR = 48000
DUR = 1496 / 30
N = int(SR * DUR)
rng = np.random.default_rng(2026)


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


def ping(freq=1240, dur=0.50, decay=7.0):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return ((np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(2 * np.pi * freq * 1.5 * tt)) * np.exp(-tt * decay) * (1 - np.exp(-tt * 400))).astype(np.float32)


def chime(freqs=(880, 1320), dur=0.7):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    out = np.zeros(n, dtype=np.float32)
    for i, f in enumerate(freqs):
        d = int(i * 0.06 * SR)
        seg = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 4.5)
        out[d:] += seg[: n - d] * (0.9 - 0.2 * i)
    return (out * (1 - np.exp(-tt * 300))).astype(np.float32)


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


def sms_ping():
    out = []
    for f, d, g in [(1318, 0.11, 1.0), (1046, 0.16, 0.8)]:
        n = int(SR * d); tt = np.arange(n, dtype=np.float32) / SR
        out.append(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18) * (1 - np.exp(-tt * 900)) * g)
        out.append(np.zeros(int(0.02 * SR), dtype=np.float32))
    return np.concatenate(out).astype(np.float32)


def warn_beep(freq=660, dur=0.12):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return (np.sign(np.sin(2 * np.pi * freq * tt)) * 0.35 * np.sin(np.pi * tt / dur) ** 0.5).astype(np.float32)


def alarm(dur=0.9):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    f = 720 + 180 * (np.mod(tt, 0.22) < 0.11)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5
    return (tone * (1 - np.exp(-tt * 30)) * np.exp(-tt * 1.6)).astype(np.float32)


def glitch(dur=0.10):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return (rng.standard_normal(n).astype(np.float32) * np.exp(-tt * 24) * 0.4).astype(np.float32)


def cha_ching():
    parts = []
    for f, d, g in [(2093, 0.30, 1.0), (2637, 0.34, 0.85), (3136, 0.42, 0.7)]:
        n = int(SR * d); tt = np.arange(n, dtype=np.float32) / SR
        parts.append(np.sin(2 * np.pi * f * tt) * np.exp(-tt * 9) * g)
        parts.append(np.zeros(int(0.035 * SR), dtype=np.float32))
    n = int(0.18 * SR); tt = np.arange(n, dtype=np.float32) / SR
    cash = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(24) / 24, mode="same") * np.exp(-tt * 26) * 0.5
    parts.append(cash)
    return np.concatenate(parts).astype(np.float32)


def confetti_pop(dur=0.07):
    n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
    return (rng.standard_normal(n).astype(np.float32) * np.exp(-tt * 55) * 0.55).astype(np.float32)


def room_tone(dur):
    n = int(SR * dur)
    return (np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(96) / 96, mode="same") * 0.10).astype(np.float32)


sfx = np.zeros(N, dtype=np.float32)

# ---- ACT 1: duka hook (0.0 - 6.9s) ----
add_at(sfx, room_tone(6.9), 0.0, 0.35)
add_at(sfx, sms_ping(), 0.30, 0.55)                 # SMS lands
add_at(sfx, pop(720), 40 / 30, 0.45)                # "MESEJI MPYA" tag
add_at(sfx, warn_beep(560, 0.16), 138 / 30, 0.35)   # "SUBIRI" tag

# ---- ACT 2: phone macro (6.9 - 15.7s) ----
add_at(sfx, whoosh(0.45, 200, 1550), 207 / 30, 0.75)
add_at(sfx, pop(620), 300 / 30, 0.50)               # "NAMBA YA KAWAIDA = FEKI" warning tag
add_at(sfx, glitch(0.08), 315 / 30, 0.30)

# ---- ACT 3: blueprint X-ray (15.7 - 20.0s) ----
add_at(sfx, whoosh(0.45, 250, 1100), 472 / 30, 0.70)
add_at(sfx, ping(1260, 0.55), 476 / 30, 0.50)
add_at(sfx, chime((880, 1320), 0.65), 500 / 30, 0.45)   # real M-PESA reveal

# ---- ACT 4: scam reveal (20.0 - 27.9s) ----
add_at(sfx, alarm(0.9), 602 / 30, 0.55)             # red alert slam
add_at(sfx, sub_sting(0.55), 602 / 30, 0.50)
add_at(sfx, glitch(0.09), 640 / 30, 0.32)
add_at(sfx, glitch(0.09), 690 / 30, 0.28)
add_at(sfx, sub_sting(0.90), 740 / 30, 0.85)        # TSh 0 - hasara
add_at(sfx, thunk(0.26), 742 / 30, 0.80)

# ---- ACT 5: emerald verification (27.9 - 44.6s) ----
add_at(sfx, whoosh(0.45, 300, 1200), 838 / 30, 0.65)
add_at(sfx, chime((1046, 1568), 0.55), 842 / 30, 0.40)  # safe world reveal
add_at(sfx, pop(760), 908 / 30, 0.42)               # step 2
add_at(sfx, pop(880), 1006 / 30, 0.46)              # step 3
add_at(sfx, warn_beep(520, 0.14), 1138 / 30, 0.40)  # PIN warning
add_at(sfx, warn_beep(390, 0.14), 1150 / 30, 0.40)
add_at(sfx, sub_sting(0.60), 1239 / 30, 0.55)       # salio: TSh 0
add_at(sfx, thunk(0.30), 1241 / 30, 0.70)
add_at(sfx, ping(196, 0.80, 5.0), 1243 / 30, 0.45)  # hollow empty balance

# ---- ACT 6: Faida POS payoff (44.6 - 49.87s) ----
add_at(sfx, whoosh(0.50, 200, 1500), 1339 / 30, 0.65)
add_at(sfx, cha_ching(), 1346 / 30, 0.55)           # payment verified
add_at(sfx, chime((1046, 1318, 1568), 0.80), 1348 / 30, 0.42)
for k in range(6):
    add_at(sfx, confetti_pop(), (1360 + k * 14) / 30, 0.30)
add_at(sfx, room_tone(DUR - 1339 / 30), 1339 / 30, 0.30)

sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.85
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] Wrote clean SFX-only sfx.wav (%.2fs @ 48kHz)" % (len(sfx) / SR))
