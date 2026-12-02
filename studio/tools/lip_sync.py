"""
Altraware Studio — Real Audio-Measured Smoothed Lip-Sync & Motion Curve Generator (lip_sync.py)
Solves fast/jittery mouth flapping by measuring actual smoothed RMS energy of voice.mp3 per frame
with hysteresis + minimum 3-frame hold, outputting web/lipsync.json for Three.js Noellyne!

Output format (web/lipsync.json):
{
  "fps": 30,
  "duration": 18.42,
  "total": 553,
  "frames": [
    {"m": "closed", "e": 0.02},
    {"m": "mid", "e": 0.45},
    {"m": "open", "e": 0.88}
  ]
}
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


def analyze(audio_path: Path, fps: int = 30, min_hold: int = 3):
    sig = load_mono(audio_path)
    dur = len(sig) / SR
    total = round(dur * fps)
    win = int(SR * 0.055)  # 55ms analysis window (smooth syllable envelope)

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
    norm = np.clip(raw_rms / max(ref, 1e-6), 0.0, 1.2)

    # Smooth envelope with natural attack/release (fast open, gentler close)
    env = np.zeros(total, dtype=np.float32)
    cur = 0.0
    for f in range(total):
        target = float(norm[f])
        alpha = 0.55 if target > cur else 0.30
        cur = cur + alpha * (target - cur)
        env[f] = cur

    # Quantize to closed / mid / open with hysteresis & min_hold frames (zero machine-gun jitter!)
    states = []
    state = "closed"
    hold = 0
    for f in range(total):
        e = float(env[f])
        desired = state
        if state == "closed":
            if e >= 0.68:
                desired = "open"
            elif e >= 0.20:
                desired = "mid"
        elif state == "mid":
            if e < 0.14:
                desired = "closed"
            elif e >= 0.72:
                desired = "open"
        elif state == "open":
            if e < 0.15:
                desired = "closed"
            elif e < 0.54:
                desired = "mid"

        if desired != state and (hold >= min_hold or desired == "closed" and e < 0.08):
            state = desired
            hold = 1
        else:
            hold += 1
        states.append({"m": state, "e": round(min(1.0, e), 3)})

    return {"fps": fps, "duration": round(dur, 3), "total": total, "frames": states}


def main():
    p = argparse.ArgumentParser(description="Generate smoothed audio-measured lip sync JSON")
    p.add_argument("audio", help="Input voice audio (.mp3 or .wav)")
    p.add_argument("--out", default="web/lipsync.json", help="Output JSON path")
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--min-hold", type=int, default=3, help="Minimum frames to hold each mouth pose (default 3)")
    args = p.parse_args()

    res = analyze(Path(args.audio), fps=args.fps, min_hold=args.min_hold)
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(res), encoding="utf-8")
    counts = {k: sum(1 for x in res["frames"] if x["m"] == k) for k in ("closed", "mid", "open")}
    print(f"[lipsync] Wrote {out} ({res['total']} frames @ {res['fps']}fps) | distribution={counts}")


if __name__ == "__main__":
    main()
