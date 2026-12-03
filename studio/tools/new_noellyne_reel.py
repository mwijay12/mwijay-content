"""
Altraware Studio — 1-Command Track B Noellyne Light-Editorial + HDRI 3D Reel Scaffolder
Clones the verified Light Editorial + Poly Haven HDRI + PBR + Rock-Steady 11-Pose template
into shorts/altraware-reels/<slug>/ so OpenCode / DeepAI Code only needs to edit:
  1. script.txt
  2. web/main.js   (BEATS, POSE_BEATS, CAPTIONS)
  3. web/scene3d.js (3D PBR hero props inside the Artifact Band)
  4. audio.py      (pure-tonal zero-noise SFX cue timestamps)

Usage:
  python studio/tools/new_noellyne_reel.py shorts/altraware-reels/faida-pos-offline-demo
"""
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TEMPLATE = ROOT / "shorts" / "altraware-reels" / "altraware-whatsapp-5min-15s"


def main():
    if len(sys.argv) < 2:
        print("Usage: python studio/tools/new_noellyne_reel.py shorts/altraware-reels/<slug>")
        sys.exit(1)

    dst = Path(sys.argv[1])
    if not dst.is_absolute():
        dst = ROOT / dst
    if dst.exists():
        print(f"[err] Folder already exists: {dst}")
        sys.exit(1)

    slug = dst.name
    (dst / "web" / "lib").mkdir(parents=True, exist_ok=True)
    (dst / "web" / "engine").mkdir(parents=True, exist_ok=True)
    (dst / "web" / "assets").mkdir(parents=True, exist_ok=True)
    (dst / "out").mkdir(exist_ok=True)
    (dst / "stills").mkdir(exist_ok=True)

    # Copy verified Light Editorial + HDRI PBR template files
    for rel in ("web/index.html", "web/main.js", "web/scene3d.js", "audio.py", "script.txt"):
        shutil.copy2(TEMPLATE / rel, dst / rel)

    # Copy vendored Three.js r160 + HDRI/PBR/GLB loaders + studio engine
    for fn in ("three.module.js", "GLTFLoader.js", "RGBELoader.js", "RoomEnvironment.js", "BufferGeometryUtils.js"):
        shutil.copy2(ROOT / "studio" / "kit" / "vendor" / fn, dst / "web" / "lib" / fn)
    shutil.copy2(ROOT / "studio" / "kit" / "engine" / "pbr_studio.js", dst / "web" / "engine" / "pbr_studio.js")
    shutil.copy2(ROOT / "studio" / "hdri" / "studio_small_09_1k.hdr", dst / "web" / "assets" / "studio_small_09_1k.hdr")
    shutil.copytree(ROOT / "studio" / "assets" / "noellyne", dst / "web" / "assets" / "noellyne", dirs_exist_ok=True)

    # Copy build/render tools
    shutil.copy2(ROOT / "studio" / "kit" / "tools" / "render.mjs", dst / "render.mjs")
    shutil.copy2(ROOT / "studio" / "kit" / "tools" / "sheet.py", dst / "sheet.py")
    for fn in ("mix.py", "finish_video.py", "lip_sync.py", "render_parallel.mjs", "voice_bridge.py"):
        shutil.copy2(ROOT / "studio" / "tools" / fn, dst / fn)

    # Fresh episode.json manifest
    ep_cfg = {
        "title": f"Altraware-{slug}",
        "track": "altraware-business-reel",
        "language": "sw",
        "tts_engine": "gemini",
        "gemini_voice": "Kore",
        "gemini_style": "Speak in warm, sharp, natural Tanzanian Swahili and Swanglish like an authoritative modern tech host.",
        "no_music": True,
        "music_track": "studio/music/sw_eastafrica_groove.mp3",
        "music_db": -12.0,
        "music_drop_at": 6.0,
    }
    (dst / "episode.json").write_text(json.dumps(ep_cfg, indent=2) + "\n", encoding="utf-8")

    print(f"[ok] Scaffolded Track B Light-Editorial Noellyne Reel: {dst.relative_to(ROOT)}")
    print("Next steps:")
    print(f"  1. Edit {dst.relative_to(ROOT)}/script.txt, web/main.js, web/scene3d.js, audio.py")
    print(f"  2. Generate voice + check pauses:")
    print(f"     python studio/tools/voice_bridge.py --engine gemini --text-file {dst.relative_to(ROOT)}/script.txt --out {dst.relative_to(ROOT)}/voice.mp3 --gemini-voice Kore")
    print(f"     ffmpeg -i {dst.relative_to(ROOT)}/voice.mp3 -af silencedetect=noise=-32dB:d=0.14 -f null -")
    print(f"  3. Look-check stills -> Render full MP4s:")
    print(f"     python studio/tools/build_episode.py {dst.relative_to(ROOT)} --workers 4 --no-music")


if __name__ == "__main__":
    main()
