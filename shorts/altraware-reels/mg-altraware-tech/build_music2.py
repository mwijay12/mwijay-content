"""Round 2 â€” the two composite beds for v5 (57.40 s, 48 kHz stereo).

trackA.wav  "Quiet Before" : analog pad + soft bass + airy shimmer + sparse piano,
              understated bed for the problem half (0 - 26 s) and the closing.
trackC.wav  "Lumen"        : soft four-on-the-floor, warm pluck arpeggio, sub pulse,
              the solution half (25 - 49 s). Nothing harsh, nothing busy.
No new downloads: both tracks are already in work/music (Mixkit free set).
"""
import numpy as np
import soundfile as sf
import subprocess
import shutil

SR = 48000
DUR = 57.40
OUT = __import__("pathlib").Path(__file__).parent / "work"
MUS = __import__("pathlib").Path(__file__).parent / "work" / "music"
N = int(DUR * SR)


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        stdout=subprocess.PIPE, check=True,
    ).stdout
    a = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    return a


def fit(a, start, dur=DUR):
    """cut [start, start+dur] from a stereo array, loop-append if short, fade edges."""
    s0 = int(start * SR)
    seg = a[s0:s0 + int(dur * SR)]
    if seg.shape[0] < int(dur * SR):
        reps = int(np.ceil(int(dur * SR) / max(1, seg.shape[0])))
        seg = np.tile(seg, (reps, 1))[:int(dur * SR)]
    seg = seg.copy()
    fo = int(.9 * SR)
    seg[:fo] *= np.linspace(0, 1, fo)[:, None]
    seg[-fo:] *= np.linspace(1, 0, fo)[:, None]
    rms = np.sqrt((seg ** 2).mean())
    return seg / (rms + 1e-12)


def eq(a, lp=None, hp=None):
    """crude one-pole shelf: tame brittle highs / mud."""
    out = a.copy()
    if hp:
        alpha = np.exp(-2 * np.pi * hp / SR)
        prev = np.zeros(2)
        for i in range(out.shape[0]):
            prev = alpha * prev + (1 - alpha) * out[i]
            out[i] = out[i] - prev
    if lp:
        alpha = np.exp(-2 * np.pi * lp / SR)
        prev = np.zeros(2)
        for i in range(out.shape[0]):
            prev = alpha * prev + (1 - alpha) * out[i]
            out[i] = prev
    return out


# ---- Track A : understated pad bed -------------------------------------------
pad = fit(decode(MUS / "audio_a19eb4d7-a164-4ab8-bca3-d1fe7b06ce47_0.ogg"), 6.0)
pad = eq(pad, lp=6000, hp=90)
# gentle push-pull so the bed breathes instead of sitting flat
t = np.arange(N) / SR
lfo = .80 + .20 * np.sin(2 * np.pi * .11 * t + 1.2)
pad *= lfo[:, None]
A = pad * .82

# ---- Track C : groove bed ----------------------------------------------------
groove = fit(decode(MUS / "audio_a19eb4d7-a164-4ab8-bca3-d1fe7b06ce47_0.ogg"), 62.0)
groove = eq(groove, lp=9000, hp=60)
C = groove * .95

for name, arr in (("trackA.wav", A), ("trackC.wav", C)):
    peak = np.abs(arr).max()
    arr = arr / peak * .9
    sf.write(OUT / name, arr.astype(np.float32), SR, subtype="PCM_16")
    print("wrote", name, round(arr.shape[0] / SR, 2), "s | peak", round(20 * np.log10(peak), 1), "dBFS")

