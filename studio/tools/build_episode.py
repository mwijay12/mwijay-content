"""
Altraware Viral Video Studio — 1-Command Local Episode Builder (build_episode.py)
Designed for the Hybrid Arena.ai + GitHub + Local Voicebox Workflow:
  1. Arena.ai Agent creates/edits script.txt, episode.json, web/main.js, web/roman.js, web/story.js, audio.py -> pushes to GitHub.
  2. On Windows PC: git pull && python studio/tools/build_episode.py shorts/<niche>/<slug>
     -> Runs local Voicebox TTS + rebuilds cast + 4-worker parallel 3D render + mixes audio (--no-music or CC0 music track) + FFmpeg QA encode!

Usage:
  python studio/tools/build_episode.py shorts/en-engineering/airplane-window-hole-demo --no-music
  python studio/tools/build_episode.py shorts/en-engineering/airplane-window-hole-demo --music studio/music/en_engineering_curious.mp3 --drop-at 7.95
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
TOOLS_DIR = WORKSPACE_ROOT / "studio" / "tools"


def run(cmd: list[str], cwd: Path, env: dict | None = None):
    print(f"\n>>> [{' '.join(str(c) for c in cmd)}] (cwd={cwd.name})")
    subprocess.run([str(c) for c in cmd], cwd=str(cwd), env=env, check=True)


def probe_frames(audio_path: Path, fps: int = 30) -> int:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(audio_path)],
        text=True,
    ).strip()
    return round(float(out) * fps)


def main():
    p = argparse.ArgumentParser(description="1-Command Altraware Episode Builder (Voicebox + Parallel Render + Mix + QA)")
    p.add_argument("episode_dir", help="Path to episode folder (e.g., shorts/en-engineering/airplane-window-hole-demo)")
    p.add_argument("--title", help="Output MP4 title (defaults to episode.json title or folder name)")
    p.add_argument("--regen-voice", action="store_true", help="Force regenerate voice.mp3 via Voicebox even if it exists")
    p.add_argument("--skip-render", action="store_true", help="Skip frame rendering (reuse existing frames/ for fast audio re-mix)")
    p.add_argument("--resume", action="store_true", help="Skip already-rendered frames (RESUME=1)")
    p.add_argument("--workers", type=int, default=4, help="Parallel Playwright workers (default 4)")
    p.add_argument("--no-music", action="store_true", help="Export clean Voicebox + SFX ONLY (no music bed)")
    p.add_argument("--music", help="Override music track path (relative to repo root or episode dir)")
    p.add_argument("--music-db", type=float, default=None, help="Music loudness vs voice gated RMS (default -9.0 dB for real tracks)")
    p.add_argument("--drop-at", type=float, default=None, help="Seconds timestamp to hard-cut music to silence before twist")
    p.add_argument("--kokoro-voice", help="Override Voicebox Kokoro narrator voice (e.g., am_michael, bm_george, am_fenrir)")
    p.add_argument("--profile", help="Override Voicebox profile name (e.g., Mwijat for cloned Swahili voice)")
    p.add_argument("--vb-engine", help="Override Voicebox engine (kokoro, chatterbox)")
    p.add_argument("--tts-engine", help="TTS engine: voicebox (default) or gemini (Gemini 3.8 Flash TTS)")
    p.add_argument("--gemini-voice", help="Gemini 3.8 TTS voice (e.g., Kore, Puck, Aoede)")
    p.add_argument("--lang", help="Language code (en, sw)")
    args = p.parse_args()

    ep_dir = Path(args.episode_dir).resolve()
    if not ep_dir.exists():
        raise FileNotFoundError(f"Episode folder not found: {ep_dir}")

    # Load optional episode.json manifest (written by Arena.ai or scaffold)
    cfg = {}
    cfg_path = ep_dir / "episode.json"
    if cfg_path.exists():
        cfg = json.loads(cfg_path.read_text(encoding="utf-8"))

    # Sync latest studio tools into episode dir cleanly
    for tool_name in ("mix.py", "finish_video.py", "voice_bridge.py", "lip_sync.py", "render_parallel.mjs"):
        src = TOOLS_DIR / tool_name
        if src.exists():
            shutil.copy2(src, ep_dir / tool_name)

    # 1. TTS Narration (Local Voicebox OR Gemini 3.8 Flash TTS)
    voice_path = ep_dir / "voice.mp3"
    script_path = ep_dir / "script.txt"
    if args.regen_voice or not voice_path.exists():
        if not script_path.exists():
            raise FileNotFoundError(f"Missing script.txt in {ep_dir}")
        tts_engine = args.tts_engine or cfg.get("tts_engine", "voicebox")
        if tts_engine == "gemini":
            g_voice = args.gemini_voice or cfg.get("gemini_voice", "Kore")
            g_style = cfg.get("gemini_style", "Speak in warm, energetic, natural Tanzanian Swahili and Swanglish like an engaging studio host.")
            vb_cmd = [
                sys.executable, str(TOOLS_DIR / "voice_bridge.py"),
                "--engine", "gemini",
                "--text-file", str(script_path),
                "--out", str(voice_path),
                "--gemini-voice", g_voice,
                "--gemini-style", g_style,
            ]
        else:
            vb_cmd = [sys.executable, str(TOOLS_DIR / "voice_bridge.py"), "--engine", "voicebox", "--text-file", str(script_path), "--out", str(voice_path)]
            kokoro = args.kokoro_voice or cfg.get("kokoro_voice")
            profile = args.profile or cfg.get("voicebox_profile")
            vb_engine = args.vb_engine or cfg.get("voicebox_engine")
            lang = args.lang or cfg.get("language", "en")
            if kokoro:
                vb_cmd += ["--kokoro-voice", kokoro]
            elif profile:
                vb_cmd += ["--profile", profile]
            else:
                vb_cmd += ["--kokoro-voice", "am_michael"]
            if vb_engine:
                vb_cmd += ["--vb-engine", vb_engine]
            vb_cmd += ["--lang", lang]
        run(vb_cmd, cwd=WORKSPACE_ROOT)
    else:
        print(f"[voice] Reusing existing {voice_path.name} (pass --regen-voice to overwrite)")

    total_frames = probe_frames(voice_path, fps=30)
    print(f"[timing] Audio length = {total_frames} frames @ 30fps")

    # 1b. Auto-generate measured audio-RMS lip-sync when Noellyne host rig is used
    if (ep_dir / "web" / "assets" / "noellyne").exists() and (TOOLS_DIR / "lip_sync.py").exists():
        run([sys.executable, str(TOOLS_DIR / "lip_sync.py"), str(voice_path), "--out", str(ep_dir / "web" / "lipsync.json"), "--fps", "30", "--min-hold", "4"], cwd=WORKSPACE_ROOT)

    # 2. Rebuild web/toon.js if web/toonbase.js + web/roman.js exist
    if (ep_dir / "web" / "toonbase.js").exists() and (ep_dir / "web" / "roman.js").exists():
        run([sys.executable, str(TOOLS_DIR / "new_short.py"), "--rebuild-toon", str(ep_dir)], cwd=WORKSPACE_ROOT)

    # 3. Parallel 3D WebGL Render (Playwright Chromium)
    if not args.skip_render:
        env = os.environ.copy()
        if args.resume:
            env["RESUME"] = "1"
        run(["node", "render_parallel.mjs", "frames", f"0-{total_frames - 1}", str(args.workers), "0.95"], cwd=ep_dir, env=env)
    else:
        print("[render] Skipped (--skip-render), reusing existing frames/")

    # 4. Generate SFX stem (if audio.py exists)
    if (ep_dir / "audio.py").exists():
        run([sys.executable, "audio.py"], cwd=ep_dir)

    # 5. Mix Audio (Clean Voice+SFX OR Real Royalty-Free Music Track locked at -dB with Twist Drop)
    mix_cmd = [sys.executable, "mix.py", "voice.mp3", "--out", "mix_raw.wav"]
    if (ep_dir / "sfx.wav").exists():
        mix_cmd += ["--sfx", "sfx.wav"]

    use_no_music = args.no_music or (cfg.get("no_music", False) and not args.music)
    if use_no_music:
        mix_cmd += ["--no-music"]
    else:
        music_rel = args.music or cfg.get("music_track")
        if music_rel:
            m_path = Path(music_rel)
            if not m_path.is_absolute():
                cand1 = WORKSPACE_ROOT / music_rel
                cand2 = ep_dir / music_rel
                m_path = cand1 if cand1.exists() else cand2
            mix_cmd += ["--music", str(m_path)]
            music_db = args.music_db if args.music_db is not None else cfg.get("music_db", -9.0)
            mix_cmd += ["--music-db", str(music_db)]
            drop_at = args.drop_at if args.drop_at is not None else cfg.get("music_drop_at")
            if drop_at is not None:
                mix_cmd += ["--drop-at", str(drop_at)]
        elif (ep_dir / "music.wav").exists():
            mix_cmd += ["--music", "music.wav", "--music-db", str(args.music_db if args.music_db is not None else -6.0)]
        else:
            mix_cmd += ["--no-music"]

    run(mix_cmd, cwd=ep_dir)

    # 6. Final Loudnorm + H.264 Encode + Automated QA
    title = args.title or cfg.get("title") or ep_dir.name
    run([sys.executable, "finish_video.py", title], cwd=ep_dir)


if __name__ == "__main__":
    main()
