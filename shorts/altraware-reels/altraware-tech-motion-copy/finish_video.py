"""
Altraware Video Studio — Windows-Native Final Encoder & QA (finish_video.py)
Replaces finish.sh: loudnorm (-14 LUFS, -1.5 dBTP), H.264 CRF 17 + AAC 192k,
freeze/black frame detection, loudness check, and qa_sheet.jpg contact sheet.

Usage:
  python finish_video.py "My Short Title" [--frames frames] [--mix mix_raw.wav] [--fps 30]
"""

import argparse
import re
import subprocess
from pathlib import Path


def run(cmd: list[str], capture: bool = False):
    if capture:
        return subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, check=False)
    subprocess.run(cmd, check=True)
    return None


def main():
    p = argparse.ArgumentParser(description="Encode final 1080x1920 MP4 + automated QA")
    p.add_argument("title", nargs="?", default="short", help="Output video title")
    p.add_argument("--frames", default="frames", help="Frames directory (f0000.jpg ...)")
    p.add_argument("--mix", default="mix_raw.wav", help="Raw mixed audio WAV")
    p.add_argument("--fps", type=int, default=30)
    args = p.parse_args()

    slug = re.sub(r"[^a-zA-Z0-9_-]+", "-", args.title.strip()).strip("-") or "short"
    out_dir = Path("out")
    out_dir.mkdir(parents=True, exist_ok=True)
    out_mp4 = out_dir / f"{slug}.mp4"
    mix_norm = Path("mix.wav")

    # 1. Loudness normalize audio to -14 LUFS / -1.5 dBTP
    print("[finish] Normalizing audio (-14 LUFS, -1.5 dBTP) ...")
    run([
        "ffmpeg", "-v", "error", "-y", "-i", args.mix,
        "-af", "loudnorm=I=-14:TP=-1.5:LRA=7",
        "-ar", "48000", "-ac", "2", str(mix_norm),
    ])

    # 2. Encode 1080x1920 H.264 CRF 17 + AAC 192k
    print(f"[finish] Encoding {out_mp4} ...")
    run([
        "ffmpeg", "-v", "error", "-y",
        "-framerate", str(args.fps),
        "-i", f"{args.frames}/f%04d.jpg",
        "-i", str(mix_norm),
        "-map", "0:v:0", "-map", "1:a:0",
        "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
        str(out_mp4),
    ])

    # 3. Probe metadata
    probe = run([
        "ffprobe", "-v", "error",
        "-show_entries", "format=duration",
        "-show_entries", "stream=width,height,r_frame_rate",
        "-of", "compact", str(out_mp4),
    ], capture=True)
    print("[probe]", probe.stdout.strip())

    # 4. QA: Freeze & black frame detection
    qa = run([
        "ffmpeg", "-i", str(out_mp4),
        "-vf", "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05",
        "-an", "-f", "null", "-",
    ], capture=True)
    issues = [ln for ln in qa.stdout.splitlines() if "freeze_start" in ln or "black_start" in ln]
    if issues:
        print("[QA WARNING] Freeze/Black frames detected:")
        for ln in issues:
            print("  ", ln)
    else:
        print("[QA PASS] Zero black frames and zero frozen spans >= 0.4s")

    # 5. Loudness verification
    lufs = run(["ffmpeg", "-i", str(out_mp4), "-af", "ebur128", "-f", "null", "-"], capture=True)
    i_lines = [ln.strip() for ln in lufs.stdout.splitlines() if re.match(r"^\s*I:\s+", ln)]
    if i_lines:
        print(f"[QA LOUDNESS] {i_lines[-1]}")

    # 6. QA contact sheet
    qa_sheet = out_dir / "qa_sheet.jpg"
    run([
        "ffmpeg", "-v", "error", "-y", "-i", str(out_mp4),
        "-vf", "fps=2,scale=180:-1,tile=10x4",
        "-frames:v", "1", str(qa_sheet),
    ])
    print(f"[ok] Final video: {out_mp4} | QA sheet: {qa_sheet}")


if __name__ == "__main__":
    main()
