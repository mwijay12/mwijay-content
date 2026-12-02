"""
Altraware Studio — Syllable-Articulated Audio Lip-Sync Generator (lip_sync.py)
Solves BOTH problems:
  1. Never flutters too fast (--min-hold 2 frames = ~67ms @ 30fps)
  2. Never freezes/sticks open ("inaganda") during steady narration — uses a 32ms
     syllable envelope contrasted against a 300ms local moving average + anti-freeze
     articulation so every Swahili/English syllable naturally cycles closed/mid/open!
"""

import argparse
import json
import subprocess
import tempfile
from pathlib import Path
import numpy as np
import soundfile as sf

SR = 48000


def load_mono(path: Path) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-ar", str(SR), "-ac", "1", "-c:a", "pcm_f32le", str(tmp_path)],
            check=True,
        )
        data, _ = sf.read(str(tmp_path), dtype="float32")
        return np.asarray(data, dtype=np.float32)
    finally:
        tmp_path.unlink(missing_ok=True)


def analyze(audio_path: Path, fps: int = 30, min_hold: int = 2, max_active_hold: int = 6):
    sig = load_mono(audio_path)
    dur = len(sig) / SR
    total = round(dur * fps)
    win = int(SR * 0.032)  # 32ms sharp syllable envelope window

    raw_rms = np.zeros(total, dtype=np.float32)
    for f in range(total):
        c = int((f + 0.5) * SR / fps)
        a = max(0, c - win // 2)
        b = min(len(sig), c + win // 2)
        if b > a:
            raw_rms[f] = float(np.sqrt(np.mean(sig[a:b] ** 2)))

    # Normalize against 92nd percentile active speech energy
    nz = raw_rms[raw_rms > 1e-4]
    ref = float(np.percentile(nz, 92)) if len(nz) > 0 else 1.0
    norm = np.clip(raw_rms / max(ref, 1e-6), 0.0, 1.25)

    # Light smoothing so we keep real syllable peaks & troughs without 1-frame spikes
    env = np.zeros(total, dtype=np.float32)
    cur = 0.0
    for f in range(total):
        target = float(norm[f])
        alpha = 0.72 if target > cur else 0.48
        cur = cur + alpha * (target - cur)
        env[f] = cur

    # Local 300ms moving average to detect vowel peaks vs consonant dips inside steady speech
    rad = max(2, int(round(fps * 0.15)))
    local_avg = np.zeros(total, dtype=np.float32)
    for f in range(total):
        a = max(0, f - rad)
        b = min(total, f + rad + 1)
        local_avg[f] = float(np.mean(env[a:b]))

    states = []
    state = "closed"
    hold = 0
    for f in range(total):
        e = float(env[f])
        avg = max(0.14, float(local_avg[f]))
        ratio = e / avg
        slope = float(env[f] - env[f - 1]) if f > 0 else 0.0

        # Base syllable classification using absolute energy + local syllable contrast
        if e < 0.14:
            desired = "closed"
        elif e < 0.28 and ratio < 0.82:
            desired = "closed"
        elif (ratio >= 1.05 and e >= 0.40) or (e >= 0.86 and slope >= -0.02):
            desired = "open"
        elif e >= 0.20:
            desired = "mid"
        else:
            desired = "closed"

        # Anti-freeze guard: never stick wide-open or half-open for > max_active_hold frames during speech!
        if desired == state and state != "closed" and hold >= max_active_hold:
            if state == "open":
                desired = "mid"
            else:
                desired = "open" if e >= 0.46 else "closed"

        # Enforce min_hold (smooth, never jittery) except instant close on real silence
        if desired != state and (hold >= min_hold or (desired == "closed" and e < 0.09)):
            state = desired
            hold = 1
        else:
            hold += 1

        states.append({"m": state, "e": round(min(1.0, e), 3)})

    return {"fps": fps, "duration": round(dur, 3), "total": total, "frames": states}


def main():
    p = argparse.ArgumentParser(description="Generate syllable-articulated audio lip sync JSON")
    p.add_argument("audio", help="Input voice audio (.mp3 or .wav)")
    p.add_argument("--out", default="web/lipsync.json", help="Output JSON path")
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--min-hold", type=int, default=2, help="Minimum frames to hold each mouth pose (default 2)")
    args = p.parse_args()

    res = analyze(Path(args.audio), fps=args.fps, min_hold=args.min_hold)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(res), encoding="utf-8")
    counts = {k: sum(1 for x in res["frames"] if x["m"] == k) for k in ("closed", "mid", "open")}
    # Compute max consecutive non-closed hold to verify zero freezing
    max_open = cur_run = 0
    for x in res["frames"]:
        if x["m"] == "open":
            cur_run += 1
            max_open = max(max_open, cur_run)
        else:
            cur_run = 0
    print(f"[lipsync] Wrote {out} ({res['total']} frames @ {res['fps']}fps) | distribution={counts} | max_open_run={max_open}f")


if __name__ == "__main__":
    main()
