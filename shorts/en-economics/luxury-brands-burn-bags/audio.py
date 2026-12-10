"""
SFX stem for "The Bags They Burn To Keep Expensive" (10.17s, 305 frames @30fps).
Cues are frame-locked to the four beats: boutique hook / blueprint vault / incinerator / ban stamp.
Writes music.wav (placeholder pad) and sfx.wav; mix.py takes the real music track.
"""
import numpy as np
import soundfile as sf
SR = 48000
DUR = 10.47
N = int(SR * DUR)
t = np.arange(N, dtype=np.float32) / SR
rng = np.random.default_rng(7)

def add_at(buf, seg, sec, gain=1.0):
    i0 = int(sec * SR)
    if i0 >= len(buf) or i0 < 0:
        return
    i1 = min(len(buf), i0 + len(seg))
    buf[i0:i1] += seg[: i1 - i0] * gain

def env_ad(n, a=0.004, d=14.0):
    tt = np.arange(n, dtype=np.float32) / SR
    return (np.exp(-tt * d) * (1.0 - np.exp(-tt / max(a, 1e-5)))).astype(np.float32)

def bell(freq=1568.0, dur=1.1, decay=3.2):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    w = (np.sin(2*np.pi*freq*tt) + 0.42*np.sin(2*np.pi*freq*2.76*tt) + 0.2*np.sin(2*np.pi*freq*5.4*tt))
    return (w * np.exp(-tt*decay) * (1.0 - np.exp(-tt*500.0))).astype(np.float32)

def tick(freq=2100.0, dur=0.09, decay=60.0):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    w = rng.standard_normal(n).astype(np.float32) * 0.5 + np.sin(2*np.pi*freq*tt)
    return (w * np.exp(-tt*decay)).astype(np.float32)

def kick(dur=0.20):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    f = 132 * np.exp(-tt*26.0) + 40
    ph = 2*np.pi*np.cumsum(f)/SR
    return (np.sin(ph) * np.exp(-tt*14.0)).astype(np.float32)

def sub_sting(dur=1.0, f0=96, f1=36):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    f = f1 + (f0-f1)*np.exp(-tt*3.6)
    ph = 2*np.pi*np.cumsum(f)/SR
    e = np.exp(-tt*2.9) * (1.0 - np.exp(-tt*200.0))
    return (np.tanh(np.sin(ph)*1.9) * e).astype(np.float32)

def whoosh(dur=0.45, f0=200, f1=1500, lp=14):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    e = np.sin(np.pi*tt/dur) ** 1.7
    noise = rng.standard_normal(n).astype(np.float32)
    sm = np.convolve(noise, np.ones(lp)/lp, mode="same")
    sweep = np.sin(2*np.pi*np.cumsum(np.linspace(f0, f1, n))/SR)
    return ((sm*0.85 + sweep*0.22) * e).astype(np.float32)

def ping(freq=1320.0, dur=0.7):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    e = np.exp(-tt*5.5) * (1.0 - np.exp(-tt*420.0))
    return ((np.sin(2*np.pi*freq*tt) + 0.3*np.sin(2*np.pi*freq*1.5*tt)) * e).astype(np.float32)

def ignition(dur=0.9):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32) / SR
    noise = rng.standard_normal(n).astype(np.float32)
    sm = np.convolve(noise, np.ones(26)/26, mode="same")
    e = (1.0 - np.exp(-tt*9.0)) * np.exp(-tt*1.6)
    rumble = np.sin(2*np.pi*np.cumsum(58 + 26*np.exp(-tt*3.0))/SR) * 0.5
    return ((sm*1.0 + rumble) * e).astype(np.float32)

def crackle(dur=0.9, dens=26):
    n = int(SR * dur)
    out = np.zeros(n, dtype=np.float32)
    for _ in range(dens):
        d = int(rng.uniform(0, dur*0.85)*SR)
        m = n - d
        if m <= 0:
            continue
        t2 = np.arange(m, dtype=np.float32)/SR
        pop = rng.standard_normal(m).astype(np.float32) * np.exp(-t2*rng.uniform(120, 420))
        out[d:] += pop * rng.uniform(0.10, 0.35)
    return out

def stamp_thunk(dur=0.55):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32)/SR
    thump = np.sin(2*np.pi*np.cumsum(88*np.exp(-tt*16)+34)/SR) * np.exp(-tt*11.0)
    slap = np.convolve(rng.standard_normal(n).astype(np.float32), np.ones(9)/9, mode="same") * np.exp(-tt*30.0)
    return (thump*0.9 + slap*0.5).astype(np.float32)

def metal(dur=1.2):
    n = int(SR * dur)
    tt = np.arange(n, dtype=np.float32)/SR
    w = np.zeros(n, dtype=np.float32)
    for f, a, d in ((728, 0.5, 5.0), (1310, 0.32, 6.5), (2170, 0.2, 9.0), (2960, 0.12, 12.0)):
        w += a * np.sin(2*np.pi*f*tt) * np.exp(-tt*d)
    return w.astype(np.float32)

# ---------- MUSIC placeholder (real track comes from studio/music) ----------
music = np.zeros(N, dtype=np.float32)
pad = 0.10*np.sin(2*np.pi*110*t) + 0.07*np.sin(2*np.pi*164.8*t) + 0.05*np.sin(2*np.pi*220*t)
music += (pad * np.clip((t-0.2)/1.2, 0, 1) * np.clip(1.0-(t-8.45)/0.12, 0, 1)).astype(np.float32)

# ---------- SFX ----------
sfx = np.zeros(N, dtype=np.float32)
add_at(sfx, bell(1568.0, 1.2, 3.0), 0.62, 0.20)          # f19  bag reveal shimmer
add_at(sfx, whoosh(0.42, 300, 950), 1.28, 0.26)           # f38  camera push
add_at(sfx, tick(2400, 0.07, 70), 1.92, 0.34)             # f57  "unsold,"
add_at(sfx, whoosh(0.34, 400, 2200, 8), 2.56, 0.32)       # f77  riser into vault
add_at(sfx, whoosh(0.50, 220, 1800), 2.88, 0.80)          # f87  blueprint whoosh
add_at(sfx, ping(1320.0, 0.80), 2.92, 0.42)               # f87  scan ping
add_at(sfx, ping(1760.0, 0.55), 3.38, 0.24)               # f101 spec ring
add_at(sfx, kick(0.26), 4.62, 0.52)                       # f139 cost lands
add_at(sfx, sub_sting(0.45, 74, 34), 4.62, 0.40)
add_at(sfx, ping(990.0, 0.60), 5.12, 0.22)                # f153 unsold = 0
add_at(sfx, whoosh(0.55, 130, 720, 22), 5.86, 0.85)       # f176 whip pan to furnace
add_at(sfx, ignition(0.95), 5.92, 0.72)                   # f178 fire ignites
add_at(sfx, sub_sting(0.55, 70, 32), 5.90, 0.55)
add_at(sfx, kick(0.30), 6.33, 0.72)                       # f190 bag hits the flame
add_at(sfx, crackle(0.55, 14), 6.34, 0.55)
add_at(sfx, crackle(0.60, 18), 7.13, 0.45)                # f214 burn counter
add_at(sfx, crackle(0.50, 12), 7.85, 0.38)
add_at(sfx, whoosh(0.38, 500, 2600, 7), 8.52, 0.40)       # f256 riser to the ban
add_at(sfx, whoosh(0.50, 900, 3200, 6), 8.66, 0.72)       # f260 impact cut
add_at(sfx, sub_sting(1.10, 104, 34), 8.66, 0.92)
add_at(sfx, stamp_thunk(0.65), 8.68, 0.85)                # f260 BANNED stamp
add_at(sfx, metal(1.25), 8.70, 0.30)
add_at(sfx, stamp_thunk(0.55), 9.02, 0.45)                # f271 second slam
add_at(sfx, tick(1500, 0.10, 45), 9.06, 0.22)
add_at(sfx, sub_sting(0.80, 62, 30), 9.42, 0.45)          # tail

bed = np.zeros(N, dtype=np.float32)
n0, n1 = int(5.95*SR), int(8.60*SR)
seg = rng.standard_normal(n1-n0).astype(np.float32)
seg = np.convolve(seg, np.ones(30)/30, mode="same")
bed[n0:n1] = seg * np.minimum((np.arange(n1-n0)/(0.25*SR)), 1.0) * np.minimum(((n1-n0)-np.arange(n1-n0))/(0.35*SR), 1.0)
sfx += bed * 0.16

music = music / max(np.max(np.abs(music)), 1e-6) * 0.5
sfx = sfx / max(np.max(np.abs(sfx)), 1e-6) * 0.85
sf.write("music.wav", music, SR, subtype="PCM_24")
sf.write("sfx.wav", sfx, SR, subtype="PCM_24")
print("[audio] sfx.wav + music.wav written for 10.17s beat map")
