"""Altraware — Siri za Tech TZ #01 (API Key Leak, Noellyne Swahili cut) SFX stem: pure tonal zero-noise cues, no music.
Writes sfx.wav (48 kHz mono, length matched to work/voice.wav).
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
HERE = Path(__file__).resolve().parent
VOICE = HERE / "work" / "voice.wav"
TL = json.loads((HERE / "web" / "timeline.json").read_text(encoding="utf-8"))
OUT = HERE / "sfx.wav"
SC = {s["id"]: s for s in TL["scenes"]}
N = sf.info(str(VOICE)).frames
DUR = N / SR
buf = np.zeros(N, dtype=np.float32)
cues = 0


def add(t, sig, amp=1.0):
    global cues
    i = int(round(t * SR))
    if i >= N or i < 0:
        return
    j = min(N, i + len(sig))
    buf[i:j] += (sig[: j - i] * amp).astype(np.float32)
    cues += 1


def tone(f, dur, decay=10.0, attack=0.003, f2=None, harm=0.0, vib=0.0, vibf=6.0):
    n = max(1, int(dur * SR))
    t = np.arange(n, dtype=np.float32) / SR
    u = t / max(dur, 1e-6)
    fr = f if f2 is None else f + (f2 - f) * u
    if vib:
        fr = fr * (1.0 + vib * np.sin(2 * np.pi * vibf * t))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    s = np.sin(ph) + harm * np.sin(2 * ph) + 0.35 * harm * np.sin(3 * ph)
    env = (1.0 - np.exp(-t / max(attack, 1e-4))) * np.exp(-decay * t)
    k = min(n, max(1, int(0.012 * SR)))
    env[-k:] *= np.linspace(1.0, 0.0, k, dtype=np.float32)
    return (s * env).astype(np.float32)


def chime(t, notes, dur=0.42, decay=8.0, amp=0.16, harm=0.3):
    for k, f in enumerate(notes):
        add(t + k * 0.045, tone(f, dur, decay=decay, harm=harm), amp * (1.0 - 0.12 * k))


def pluck(t, f, amp=0.16, dur=0.24, decay=15.0):
    add(t, tone(f, dur, decay=decay, harm=0.4), amp)
    add(t, tone(f * 2.0, dur * 0.5, decay=decay * 1.6), amp * 0.22)


def thud(t, amp=0.22, f=150.0, dur=0.18):
    add(t, tone(f, dur, decay=16.0, attack=0.002, f2=f * 0.55), amp)


def tick(t, f=1500.0, amp=0.06, dur=0.035):
    add(t, tone(f, dur, decay=55.0, attack=0.001), amp)


def sweep(t, f1, f2, dur, amp=0.12, decay=4.0, harm=0.2):
    add(t, tone(f1, dur, decay=decay, attack=0.01, f2=f2, harm=harm), amp)


def wtime(lid, word, end=False):
    L = next(l for l in TL["lines"] if l["id"] == lid)
    norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
    n = norm(word)
    for w in L["words"]:
        if norm(w["w"]) == n:
            return w["e"] if end else w["s"]
    raise KeyError((lid, word))


# ---------------- 00 hook (red X already on screen at frame 0) ----------------
H = SC["hook"]["from"]
tAnach = wtime("L01", "anachukua")
tHack = wtime("L01", "hacker")
# opening tonal impact (frame 0) + red X stamp hit at "anachukua"
thud(H + 0.02, 0.26, 96.0, 0.28)
chime(H + 0.04, [233.1, 349.2], dur=0.34, decay=10.0, amp=0.10, harm=0.5)
tick(H + 0.10, 1600.0, 0.05, 0.04)
# "hacker" badge pops
pluck(tHack - 0.04, 392.0, 0.14)
thud(tHack - 0.04, 0.12, 160.0, 0.10)
# "anachukua" red warning hit
chime(tAnach - 0.05, [261.6, 311.1], dur=0.26, decay=13.0, amp=0.22, harm=0.55)
thud(tAnach - 0.03, 0.34, 84.0, 0.26)
tick(tAnach + 0.01, 2050.0, 0.07, 0.04)
# "leo" drop
pluck(wtime("L01", "leo") - 0.03, 220.0, 0.15, 0.34, 10.0)
thud(wtime("L01", "leo"), 0.16, 110.0, 0.20)

# ---------------- 01 sababu ----------------
S = SC["sababu"]["from"]
chime(S + 0.06, [659.3, 987.8], 0.30, 9.0, 0.10)
thud(S + 0.12, 0.16, 150.0, 0.14)
tick(S + 0.12, 1280.0, 0.05)
# key appears
tKey = wtime("L02", "key")
pluck(tKey - 0.06, 1318.5, 0.16)
thud(tKey - 0.06, 0.14, 175.0, 0.10)
# unlocked account chips
pluck(wtime("L02", "instagram") - 0.08, 784.0, 0.12)
thud(wtime("L02", "instagram") - 0.08, 0.08, 170.0, 0.08)
pluck(wtime("L02", "facebook") - 0.08, 880.0, 0.12)
thud(wtime("L02", "facebook") - 0.08, 0.08, 170.0, 0.08)
# key stolen -> pulse ring
tAki = wtime("L02", "akiipata")
chime(tAki - 0.06, [440.0, 523.3], dur=0.26, decay=11.0, amp=0.17, harm=0.45)
tick(tAki - 0.02, 1900.0, 0.06, 0.04)
# lock opens, no password
tHui = wtime("L02", "huingia")
sweep(tHui - 0.55, 760.0, 300.0, 0.42, amp=0.10, decay=4.2)
chime(tHui - 0.05, [311.1, 415.3], dur=0.30, decay=11.0, amp=0.20, harm=0.5)
thud(tHui - 0.05, 0.24, 92.0, 0.24)
tick(tHui + 0.02, 2100.0, 0.06, 0.04)

# ---------------- 02 vyujo ----------------
V = SC["vyujo"]["from"]
chime(V + 0.06, [659.3, 987.8], 0.30, 9.0, 0.10)
thud(V + 0.12, 0.16, 150.0, 0.14)
for i, wk in enumerate(["screenshots", "whatsapp", "tiktok", "repos"]):
    t = wtime("L03", wk) - 0.08
    pluck(t, [523.3, 659.3, 784.0, 1046.5][i], 0.17)
    thud(t, 0.10, 170.0, 0.10)
    tick(t + 0.05, 1500.0 + 140.0 * i, 0.04, 0.03)
tBila = wtime("L03", "bila")
chime(tBila - 0.05, [277.2, 329.6], dur=0.28, decay=12.0, amp=0.20, harm=0.5)
thud(tBila - 0.03, 0.26, 96.0, 0.24)
tick(tBila + 0.01, 2000.0, 0.06, 0.04)

# ---------------- 03 sheria 01 (usipige picha / ficha) ----------------
R1 = SC["sheria1"]["from"]
chime(R1 + 0.06, [659.3, 987.8], 0.30, 9.0, 0.10)
thud(R1 + 0.12, 0.16, 150.0, 0.14)
# red X over screenshot
tUsi = wtime("L04", "usipige")
thud(tUsi - 0.05, 0.28, 88.0, 0.22)
chime(tUsi - 0.05, [246.9, 293.7], dur=0.24, decay=13.0, amp=0.17, harm=0.5)
tick(tUsi + 0.0, 2050.0, 0.07, 0.04)
# red ring on key
tKey4 = wtime("L04", "key")
tick(tKey4 - 0.04, 1700.0, 0.06, 0.035)
# privacy cover slides at "Ficha"
tFicha = wtime("L04", "ficha")
sweep(tFicha - 0.10, 480.0, 1040.0, 0.30, amp=0.10, decay=4.5)
pluck(tFicha, 1046.5, 0.16)
thud(tFicha, 0.18, 140.0, 0.16)
# green check at cover
chime(tFicha + 0.30, [784.0, 1174.7], dur=0.32, decay=9.0, amp=0.13)
pluck(tFicha + 0.30, 1568.0, 0.10)
# "kupost" check
tKu = wtime("L04", "kupost")
pluck(tKu - 0.05, 880.0, 0.15)
thud(tKu - 0.05, 0.12, 170.0, 0.10)
chime(tKu - 0.05, [523.3, 784.0, 1046.5], dur=0.34, decay=8.0, amp=0.10)

# ---------------- 04 sheria 02 (.env tu / usiipush GitHub) ----------------
R2 = SC["sheria2"]["from"]
chime(R2 + 0.06, [659.3, 987.8], 0.30, 9.0, 0.10)
thud(R2 + 0.12, 0.16, 150.0, 0.14)
# env vars pill
tEnv = wtime("L05", "environment")
pluck(tEnv - 0.06, 659.3, 0.14)
thud(tEnv - 0.06, 0.10, 170.0, 0.10)
# variables verified
tVars = wtime("L05", "variables")
chime(tVars - 0.05, [784.0, 1174.7], dur=0.32, decay=9.0, amp=0.14)
pluck(tVars - 0.05, 1568.0, 0.10)
thud(tVars - 0.05, 0.10, 155.0, 0.12)
# note "wala"
pluck(wtime("L05", "wala") - 0.04, 523.3, 0.10)
# red X on git push at "usiipush"
tPush = wtime("L05", "usiipush")
thud(tPush - 0.05, 0.30, 86.0, 0.24)
chime(tPush - 0.05, [246.9, 293.7], dur=0.26, decay=13.0, amp=0.19, harm=0.5)
tick(tPush + 0.01, 2050.0, 0.07, 0.04)
# stamp at "GitHub"
tGh = wtime("L05", "github")
thud(tGh - 0.04, 0.24, 100.0, 0.22)
chime(tGh - 0.04, [329.6, 392.0], dur=0.24, decay=12.0, amp=0.13, harm=0.45)

# ---------------- 05 sheria 03 (ikileak / revoke / badilisha) ----------------
R3 = SC["sheria3"]["from"]
chime(R3 + 0.06, [659.3, 987.8], 0.30, 9.0, 0.10)
thud(R3 + 0.12, 0.16, 150.0, 0.14)
tIki = wtime("L06", "ikileak")
pluck(tIki - 0.05, 523.3, 0.16)
thud(tIki - 0.05, 0.14, 120.0, 0.14)
chime(tIki - 0.05, [440.0, 523.3], dur=0.24, decay=12.0, amp=0.12, harm=0.4)
tick(tIki + 0.04, 1900.0, 0.05, 0.035)
tRev = wtime("L06", "revoke")
pluck(tRev - 0.05, 659.3, 0.17)
thud(tRev - 0.05, 0.18, 140.0, 0.16)
chime(tRev + 0.10, [587.3, 784.0], dur=0.28, decay=10.0, amp=0.11)
tBad = wtime("L06", "badilisha")
pluck(tBad - 0.05, 784.0, 0.17)
thud(tBad - 0.05, 0.14, 150.0, 0.12)
# KEY MPYA chip at "key"
tKey6 = wtime("L06", "key")
chime(tKey6 - 0.04, [880.0, 1318.5], dur=0.34, decay=9.0, amp=0.15)
pluck(tKey6 - 0.04, 1760.0, 0.11)
# green check at "mpya"
tMpya = wtime("L06", "mpya")
pluck(tMpya - 0.04, 1046.5, 0.15)
thud(tMpya - 0.04, 0.12, 170.0, 0.10)
chime(tMpya - 0.04, [523.3, 784.0, 1046.5], dur=0.38, decay=8.0, amp=0.12)

# ---------------- 06 outro (Save hii usiisahau / link chini / Siri #02) ----------------
O = SC["outro"]["from"]
# navbar "Save" is the first word at L07 (absolute time)
tSave = wtime("L07", "save")
chime(tSave - 0.05, [523.3, 659.3, 784.0], dur=0.40, decay=8.0, amp=0.12)
thud(tSave - 0.05, 0.16, 150.0, 0.14)
tick(tSave + 0.0, 1600.0, 0.05, 0.04)
# Comment & Share icons pop shortly after
pluck(tSave + 0.11, 784.0, 0.11)
pluck(tSave + 0.22, 1046.5, 0.11)
# domain pill at "Link"
tLink = wtime("L08", "link")
chime(tLink - 0.05, [659.3, 987.8], dur=0.34, decay=9.0, amp=0.13)
pluck(tLink - 0.05, 1318.5, 0.12)
thud(tLink - 0.05, 0.14, 150.0, 0.12)
# underline sweep at "chini"
tChini = wtime("L08", "chini")
sweep(tChini - 0.06, 520.0, 1040.0, 0.26, amp=0.08, decay=4.5)
# "tuonane kwenye Siri namba mbili" + chip
tTuon = wtime("L08", "tuonane")
pluck(tTuon - 0.06, 659.3, 0.12)
tSiri = wtime("L08", "siri")
chime(tSiri - 0.04, [880.0, 1174.7, 1568.0], dur=0.38, decay=8.5, amp=0.14)
pluck(tSiri - 0.04, 1760.0, 0.12)
thud(tSiri - 0.04, 0.12, 160.0, 0.12)
# lockup + "mbili" resolve
tMbili = wtime("L08", "mbili")
chime(tMbili + 0.12, [523.3, 659.3, 784.0, 1046.5], dur=0.50, decay=6.5, amp=0.11)
chime(tMbili + 0.42, [659.3, 987.8], dur=0.55, decay=6.0, amp=0.085)

peak = float(np.max(np.abs(buf)))
if peak > 0.95:
    buf *= 0.95 / peak
sf.write(str(OUT), buf, SR, subtype="PCM_24")
print(f"[sfx] {cues} cues | peak={peak:.3f} | rms={float(np.sqrt(np.mean(buf ** 2))):.4f} | dur={DUR:.2f}s -> {OUT.name}")
