"""Layered SFX stem for the Altraware site reel (studio primitives + Mixkit free set)."""
import subprocess, wave, pathlib
import numpy as np

SR = 48000
DUR = 57.40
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
CUES = [                       # v5 — every cue sits on a spoken phrase
    (0.10, "1486", -15, 0.20, 4.0),     # tunnel reverb under "leo"
    (0.14, "whoosh_transition.wav", -13, 0.00, 1.2),
    (0.22, "788", -12, 0.00, 3.2),      # impact on the open
    (3.92, "1492", -12, 0.00, 1.3),     # "karatasi. excel. whatsapp."
    (4.06, "ui_pop.wav", -14, 0.00, .4),
    (5.70, "ui_pop.wav", -14, 0.00, .4),
    (6.40, "ui_pop.wav", -14, 0.00, .4),
    (7.30, "3124", -18, 0.00, .5),      # "kazi moja, sehemu tatu"
    (9.72, "3120", -13, 0.00, 1.6),     # into the mess
    (9.86, "impact_thunk.wav", -14, 0.00, .8),
    (10.30, "2573", -21, 0.00, 1.5),    # paper rustle bed
    (11.00, "3124", -20, 0.00, .5),
    (11.55, "2573", -24, 0.00, 1.2),
    (12.45, "3124", -20, 0.00, .5),
    (14.62, "1490", -12, 0.00, 1.7),    # "halafu, mstari mmoja wa kijani"
    (15.50, "whoosh_transition.wav", -15, 0.00, 1.0),
    (17.30, "1492", -12, 0.00, 1.4),    # "simu moja"
    (17.60, "275", -19, 0.00, .4),
    (17.95, "275", -20, 0.00, .4),
    (18.30, "275", -20, 0.00, .4),
    (20.10, "1490", -13, 0.00, 1.6),    # "mteja analipa"
    (20.44, "ui_pop.wav", -16, 0.00, .4),   # analipa
    (21.72, "ui_pop.wav", -15, 0.00, .4),   # hela inaonekana
    (23.03, "ui_pop.wav", -16, 0.00, .4),   # stoki inapungua
    (24.34, "788", -17, 0.00, 2.4),         # kila mtu anajua
    (26.24, "3120", -12, 0.00, 1.6),    # "faida pos kwa maduka"
    (26.60, "3124", -17, 0.00, .5),
    (27.60, "ui_pop.wav", -15, 0.00, .4),
    (28.20, "ui_pop.wav", -15, 0.00, .4),
    (29.05, "1492", -13, 0.00, 1.3),    # "caretrack kwa vituo vya watoto"
    (31.10, "blueprint_ping.wav", -17, 0.00, .9),
    (32.13, "1492", -12, 0.00, 1.4),    # "shulealtra pro kwa shule"
    (32.60, "3124", -17, 0.00, .5),
    (33.40, "ui_pop.wav", -15, 0.00, .4),
    (34.20, "ui_pop.wav", -16, 0.00, .4),
    (35.40, "blueprint_ping.wav", -16, 0.00, .9),
    (37.48, "1490", -11, 0.00, 1.7),    # "kazi kumi na moja"
    (37.80, "3124", -18, 0.00, .5),
    (38.40, "3124", -19, 0.00, .5),
    (39.30, "twist_bass_sting.wav", -17, 0.00, 1.6),
    (40.10, "788", -14, 0.00, 2.6),     # "bei ziko wazi"
    (42.88, "3120", -12, 0.00, 1.6),    # "hatuandiki msimbo"
    (43.20, "blueprint_ping.wav", -18, 0.00, .8),
    (43.70, "blueprint_ping.wav", -18, 0.00, .8),
    (44.20, "blueprint_ping.wav", -18, 0.00, .8),
    (44.70, "blueprint_ping.wav", -18, 0.00, .8),
    (45.20, "blueprint_ping.wav", -17, 0.00, .8),
    (46.40, "twist_bass_sting.wav", -18, 0.00, 1.6),
    (49.62, "1490", -11, 0.00, 1.7),    # "asubuhi unabonyeza"
    (50.00, "ui_pop.wav", -16, 0.00, .4),
    (50.80, "ui_pop.wav", -16, 0.00, .4),
    (51.60, "ui_pop.wav", -16, 0.00, .4),
    (52.40, "blueprint_ping.wav", -17, 0.00, .8),
    (53.44, "1492", -12, 0.00, 1.4),    # "link iko kwenye bio"
    (53.60, "impact_thunk.wav", -13, 0.00, 1.0),
    (54.10, "whoosh_transition.wav", -15, 0.00, 1.1),
    (56.60, "1490", -22, 0.00, .9),     # tail whoosh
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
