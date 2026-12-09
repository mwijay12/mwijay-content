"""Build the layered SFX stem for the Altraware film (Mixkit free set)."""
import subprocess, wave, pathlib
import numpy as np

SR = 48000
DUR = 24.6
BASE = pathlib.Path(__file__).parent
LIB = BASE / "work" / "sfx_mixkit"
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
        CACHE[fid] = load(LIB / (fid + ".mp3"))
    return CACHE[fid]


# (time, file, gain dB, trim-in, max len)
CUES = [
    (0.00, "1486", -14, 0.20, 4.2),   # tunnel reverb woosh under the hook
    (0.32, "788",  -9,  0.00, 3.4),   # big cinematic impact
    (2.86, "1492", -11, 0.00, 1.3),   # into scene 2
    (3.38, "3124", -17, 0.00, .5),    # phone lands
    (3.66, "3124", -20, 0.00, .5),    # card lands
    (5.80, "1490", -11, 0.00, 1.7),   # into scene 3
    (6.58, "3124", -16, 0.00, .5),
    (6.86, "3124", -18, 0.00, .5),
    (7.18, "2573", -20, 0.00, 1.5),
    (8.62, "3124", -17, 0.00, .5),    # malipo card
    (12.32, "3120", -12, 0.00, 1.6),  # into scene 4
    (13.20, "275", -20, 0.00, .4),
    (13.45, "275", -21, 0.00, .4),
    (13.70, "275", -21, 0.00, .4),
    (13.95, "275", -22, 0.00, .4),
    (14.20, "275", -22, 0.00, .4),
    (14.45, "275", -22, 0.00, .4),
    (16.58, "488", -14, 0.00, 3.2),   # heartbeat into the calm beat
    (19.82, "2908", -9, 0.00, 3.6),   # end card hit
    (23.86, "1490", -19, 0.00, .9),   # tail whoosh
]

buf = np.zeros(int(DUR * SR) + SR, dtype=np.float64)
for t, fid, gdb, trim, maxlen in CUES:
    src = clip(fid)
    s0 = int(trim * SR)
    seg = src[s0:s0 + int(maxlen * SR)].copy()
    if seg.size == 0:
        continue
    # short fades to keep edits click-free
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
buf = buf / peak * 0.72  # leave headroom; mixer rescales anyway

stereo = np.stack([buf, buf], axis=1)
pcm = np.clip(stereo, -1, 1)
with wave.open(str(OUT), "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((pcm * 32767).astype(np.int16).tobytes())

print("wrote", OUT.name, round(len(buf) / SR, 2), "s | peak", round(20 * np.log10(peak), 1), "dBFS before norm")
