"""Layered SFX stem for the Altraware site reel (studio primitives + Mixkit free set)."""
import subprocess, wave, pathlib
import numpy as np

SR = 48000
DUR = 56.16
BASE = pathlib.Path(__file__).parent
LIB = BASE / "work" / "sfx_mixkit"
STUDIO = BASE.parent.parent.parent / "studio" / "sfx"
OUT = BASE / "work" / "sfx2.wav"


def load(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        stdout=subprocess.PIPE, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


CACHE = {}


def clip(fid):
    if fid not in CACHE:
        p = LIB / (fid + ".mp3")
        if not p.exists():
            p = STUDIO / fid
        CACHE[fid] = load(p) if p.exists() else np.zeros(1)
    return CACHE[fid]


# (time, file, gain dB, trim-in, max len)
CUES = [
    (0.00, "1486", -14, 0.20, 4.2),     # tunnel reverb under the address
    (0.16, "whoosh_transition.wav", -13, 0.00, 1.2),
    (0.30, "788",  -10, 0.00, 3.4),     # cinematic impact on the hook
    (2.24, "1492", -11, 0.00, 1.3),     # into "kazi moja"
    (2.52, "ui_pop.wav", -14, 0.00, .4),
    (2.72, "ui_pop.wav", -14, 0.00, .4),
    (2.92, "ui_pop.wav", -14, 0.00, .4),
    (4.50, "3120", -13, 0.00, 1.6),     # into the mess
    (4.66, "impact_thunk.wav", -14, 0.00, .8),
    (5.40, "2573", -20, 0.00, 1.5),     # paper rustle bed
    (7.60, "3124", -20, 0.00, .5),
    (8.10, "2573", -24, 0.00, 1.2),
    (10.16, "1490", -12, 0.00, 1.7),    # into "simu moja"
    (10.70, "275", -19, 0.00, .4),
    (11.10, "275", -20, 0.00, .4),
    (11.50, "275", -20, 0.00, .4),
    (11.90, "275", -21, 0.00, .4),
    (13.78, "1492", -12, 0.00, 1.4),    # into Faida POS / CareTrack
    (13.92, "impact_thunk.wav", -15, 0.00, .8),
    (14.30, "3124", -17, 0.00, .5),
    (15.40, "ui_pop.wav", -15, 0.00, .4),
    (15.62, "ui_pop.wav", -15, 0.00, .4),
    (15.84, "ui_pop.wav", -16, 0.00, .4),
    (16.46, "1492", -12, 0.00, 1.4),    # into ShuleAltra Pro
    (16.80, "3124", -17, 0.00, .5),
    (17.40, "blueprint_ping.wav", -16, 0.00, .9),
    (20.02, "1490", -11, 0.00, 1.7),    # into the counter
    (20.60, "3124", -19, 0.00, .5),
    (21.80, "3124", -19, 0.00, .5),
    (23.00, "ui_pop.wav", -16, 0.00, .4),
    (24.20, "788", -16, 0.00, 2.6),     # price lands
    (27.90, "3120", -12, 0.00, 1.6),    # into five phases
    (28.30, "blueprint_ping.wav", -18, 0.00, .8),
    (28.80, "blueprint_ping.wav", -18, 0.00, .8),
    (29.30, "blueprint_ping.wav", -18, 0.00, .8),
    (29.80, "blueprint_ping.wav", -18, 0.00, .8),
    (30.30, "blueprint_ping.wav", -17, 0.00, .8),
    (31.90, "twist_bass_sting.wav", -18, 0.00, 1.6),
    (34.72, "1490", -11, 0.00, 1.7),    # into the morning dashboard
    (35.20, "ui_pop.wav", -16, 0.00, .4),
    (36.10, "ui_pop.wav", -16, 0.00, .4),
    (37.00, "ui_pop.wav", -16, 0.00, .4),
    (37.90, "blueprint_ping.wav", -17, 0.00, .8),
    (40.66, "1492", -12, 0.00, 1.4),    # into "mwanzo wa kuzungumza"
    (41.30, "whoosh_transition.wav", -13, 0.00, 1.1),
    (44.80, "1490", -13, 0.00, 1.6),    # end card
    (44.94, "impact_thunk.wav", -11, 0.00, 1.0),
    (46.10, "twist_bass_sting.wav", -12, 0.00, 2.4),
    (54.60, "1490", -22, 0.00, .9),     # tail whoosh
]

buf = np.zeros(int(DUR * SR) + SR, dtype=np.float64)
for t, fid, gdb, trim, maxlen in CUES:
    src = clip(fid)
    s0 = int(trim * SR)
    seg = src[s0:s0 + int(maxlen * SR)].copy()
    if seg.size <= 1:
        continue
    fi = min(int(.004 * SR), seg.size // 4)
    fo = min(int(.12 * SR), seg.size // 3)
    if fi > 1:
        seg[:fi] *= np.linspace(0, 1, fi)
    if fo > 1:
        seg[-fo:] *= np.linspace(1, 0, fo)
    seg *= 10 ** (gdb / 20.0)
    i0 = int(t * SR)
    i1 = min(buf.size, i0 + seg.size)
    buf[i0:i1] += seg[:i1 - i0]

buf = buf[:int(DUR * SR)]
peak = float(np.max(np.abs(buf))) + 1e-12
buf = buf / peak * 0.72

stereo = np.stack([buf, buf], axis=1)
pcm = np.clip(stereo, -1, 1)
with wave.open(str(OUT), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((pcm * 32767).astype(np.int16).tobytes())

print("wrote", OUT.name, round(len(buf) / SR, 2), "s | cues", len(CUES), "| peak", round(20 * np.log10(peak), 1), "dBFS before norm")
