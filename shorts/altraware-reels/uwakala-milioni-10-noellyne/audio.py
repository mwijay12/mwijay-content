"""SFX stem for the 75 s business-tip reel (48 kHz, mono)."""
import numpy as np, soundfile as sf
SR = 48000; DUR = 75.0; N = int(SR * DUR)
rng = np.random.default_rng(7)

def add_at(buf, seg, sec, gain=1.0):
 i0 = int(sec * SR)
 if i0 >= len(buf) or i0 < 0: return
 i1 = min(len(buf), i0 + len(seg)); buf[i0:i1] += seg[: i1 - i0] * gain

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

def click(dur=0.05):
 n = int(SR * dur); tt = np.arange(n, dtype=np.float32) / SR
 return (np.sin(2 * np.pi * 2100 * tt) * np.exp(-tt * 90) * 0.5).astype(np.float32)

sfx = np.zeros(N, dtype=np.float32)
# beat pivots (frames / 30)
add_at(sfx, whoosh(0.34, 260, 1200), 9.30, 0.55)    # shop_tip
add_at(sfx, pop(760), 9.44, 0.34)
add_at(sfx, whoosh(0.30, 280, 1300), 17.10, 0.52)   # MAUZO
add_at(sfx, chime(980, 1460, 0.34), 17.30, 0.34)
add_at(sfx, whoosh(0.30, 240, 1150), 24.25, 0.52)   # GHARAMA
add_at(sfx, click(), 24.36, 0.6); add_at(sfx, click(), 24.52, 0.5); add_at(sfx, click(), 24.68, 0.4)
add_at(sfx, whoosh(0.46, 220, 1560), 33.40, 0.85)   # FAIDA hero reveal
add_at(sfx, bass_drop(0.62), 33.50, 0.78)
add_at(sfx, chime(880, 1320, 0.50), 33.54, 0.60)
add_at(sfx, whoosh(0.34, 300, 1180), 42.10, 0.58)   # risk
add_at(sfx, pop(560), 42.20, 0.42)
add_at(sfx, whoosh(0.34, 300, 1240), 51.80, 0.56)   # map
add_at(sfx, chime(1046, 1568, 0.44), 52.00, 0.44)
add_at(sfx, whoosh(0.36, 260, 1300), 59.10, 0.60)   # anza leo
add_at(sfx, pop(700), 59.24, 0.40)
add_at(sfx, whoosh(0.42, 240, 1450), 66.20, 0.68)   # CTA
add_at(sfx, chime(1046, 1568, 0.55), 66.34, 0.60)
add_at(sfx, chime(1174, 1760, 0.60), 70.30, 0.34)

sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.85
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] sfx.wav", round(len(sfx) / SR, 2), "s")
