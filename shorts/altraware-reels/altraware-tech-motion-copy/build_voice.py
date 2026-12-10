"""Assemble the line-by-line Gemini narration into one timed master track.

Each script line is its own TTS take, so every beat boundary is measured from
audio instead of guessed. Writes voice.mp3 and web/timing.json.
"""
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

SR = 48000
FPS = 30
LEAD = 0.25
GAP = 0.50
TAIL = 1.20
ROOT = Path(__file__).resolve().parent
LINES = ROOT / "lines"


def read_mono(path: Path) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        tmp_path = Path(tmp.name)
    try:
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(path), "-ar", str(SR), "-ac", "1",
             "-c:a", "pcm_f32le", str(tmp_path)],
            check=True,
        )
        data, _ = sf.read(str(tmp_path), dtype="float32")
        return np.asarray(data, dtype=np.float32)
    finally:
        tmp_path.unlink(missing_ok=True)


def main() -> None:
    texts = [ln.strip() for ln in (ROOT / "script.txt").read_text(encoding="utf-8").splitlines() if ln.strip()]
    takes = [read_mono(LINES / f"{i + 1:02d}.mp3") for i in range(len(texts))]

    total = LEAD + sum(len(t) / SR for t in takes) + GAP * (len(takes) - 1) + TAIL
    buf = np.zeros(int(round(total * SR)), dtype=np.float32)
    starts, ends = [], []
    cursor = LEAD
    for take in takes:
        i0 = int(round(cursor * SR))
        buf[i0:i0 + len(take)] += take
        starts.append(cursor)
        ends.append(cursor + len(take) / SR)
        cursor += len(take) / SR + GAP

    buf = np.clip(buf, -0.98, 0.98)
    raw = ROOT / "voice_raw.wav"
    sf.write(str(raw), buf, SR, subtype="PCM_16")
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-codec:a", "libmp3lame", "-b:a", "192k",
         str(ROOT / "voice.mp3")],
        check=True,
    )
    raw.unlink()

    beat_starts = [max(0, s - 0.12) for s in starts]
    beats = []
    total_frames = int(round(total * FPS))
    for i, a in enumerate(beat_starts):
        b = (beat_starts[i + 1] - 1) if i + 1 < len(beat_starts) else (total_frames - 1) / FPS
        beats.append({"a": int(round(a * FPS)), "b": int(round(b * FPS))})
    captions = [
        {"a": int(round(max(0, s - 0.06) * FPS)), "b": int(round((e + 0.10) * FPS)), "text": t}
        for s, e, t in zip(starts, ends, texts)
    ]
    timing = {"fps": FPS, "total": total_frames, "beats": beats, "captions": captions}
    timing_path = ROOT / "web" / "timing.json"
    timing_path.unlink(missing_ok=True)
    timing_path.write_text(json.dumps(timing, ensure_ascii=False), encoding="utf-8")

    print(f"[voice] voice.mp3 {total:.2f}s / {timing['total']} frames")
    for i, (s, e) in enumerate(zip(starts, ends), 1):
        print(f"  {i:02d}  {s:6.2f}-{e:6.2f}  f{beats[i-1]['a']:4d}-{beats[i-1]['b']:4d}  {texts[i-1]}")


if __name__ == "__main__":
    main()
