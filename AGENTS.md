# Altraware Viral Video Studio — Workspace & Agent Guide

This repository (`mwijay12/mwijay-content`) is a self-contained, code-driven 3D/2.5D viral video production studio built for **Google Antigravity, Arena.ai Agent Mode, OpenCode, Codex, and Claude Code** — powered by **Three.js + Playwright + FFmpeg + local Voicebox**.

## Two Strict Production Tracks (NEVER Mix These Styles!)
1. **Track A — Viral 3D/2.5D Story Niches (`altraware-viral-studio` + `studio/kit/`):**
   - Cel-shaded Three.js worlds + 2D expressive cartoon cast + 3D blueprint cutaways.
   - Used for Niche 1 (`en-engineering`), Niche 2 (`en-economics`), and animated story explainers (`sw-siri-tz`).
   - Reference Pilot: `shorts/en-engineering/airplane-window-hole-full/`.
2. **Track B — Noellyne Altraware Business Reels (`noellyne-character-reels` + `tech-video-motion-graphics`):**
   - **NEVER put Noellyne inside a Three.js cartoon box room!**
   - Follow the exact editorial design grammar from `.agents/skills/noellyne-character-reels/SKILL.md` and `mwijaydavie/mwijay__davie` (`Shule Altra`, `Faida POS`, `Astra-Fable-Sonnet`): living studio photo/gradient sets with parallax + light sweep, Altraware eyebrow header, editorial serif + sans typography, one consistent UI/proof artifact band (`y 452..900`), Noellyne behind a 2-pass studio desk apron, measured audio-RMS lip-sync (`studio/tools/lip_sync.py`), dark caption pill (`y 1616`), 60fps HTML5 Canvas/Playwright renderer.

## Start Here (For Any Agent)
- **Arena.ai / Cloud Agent Instructions:** Read `ARENA_WORKFLOW.md` first!
- **3-Niche Tanzania Monetization Strategy:** Read `STRATEGY_3_NICHES.md`.
- **Reference Pilot Episode:** Inspect `shorts/en-engineering/airplane-window-hole-demo/` (`script.txt`, `episode.json`, `web/main.js`, `web/roman.js`, `web/story.js`, `audio.py`).

## Installed Skills (`.agents/skills/`)
- **`altraware-viral-studio`**: Master signature workflow (5-layer visual DNA, 3-niche Tanzania strategy, Voicebox + clean audio mix, critique-agent QA).
- **`cartoon-audio-short`**: Cel-shaded 3D world + 2D expressive bean-head card engine (`studio/kit/`).
- **`threejs-*` (13 skills)**: Modern Three.js geometry, lighting, materials, shaders, postprocessing, animation, loaders, textures, performance.
- **`shot-director` & `still-to-film`**: Professional camera language, blocking, shot planning, and parallax film direction.
- **`watch` & `rea-video`**: Reference video frame/transcript study and shot-by-shot reverse-engineering (`VIDEO.md`).
- **`webapp-testing`**: Automated Playwright visual verification of our HTML/WebGL renders.

## Studio Engine, Tools & Audio Assets
- `studio/kit/`: Vendored Three.js r160, `toon.ts`, `engine/`, and `tools/` (`render.mjs`, `timing.py`, `sheet.py`).
- `studio/tools/new_short.py`: Scaffolds new episode folders under `shorts/<niche>/<slug>/`.
- `studio/tools/build_episode.py`: **1-command local runner** (Voicebox TTS → cast rebuild → 4-worker parallel render → mix → FFmpeg QA).
- `studio/tools/voice_bridge.py`: Unified CLI for local **Voicebox** (`kokoro` EN, `chatterbox` multilingual SW voice cloning).
- `studio/tools/mix.py`: Gated-RMS audio mixer supporting **`--no-music` (Voice + SFX only)** OR **`--music studio/music/<track>.mp3 --drop-at <sec>`**.
- `studio/tools/finish_video.py`: Loudness normalization (`-14 LUFS`), H.264 CRF 17 `1080×1920` 30fps encode, freeze/black QA, and `out/qa_sheet.jpg`.
- `studio/music/`: Curated real royalty-free music tracks mapped to our 3 niches (`studio/music/README.md`).
- `studio/sfx/`: Reusable 48kHz studio SFX primitives (`whoosh`, `blueprint_ping`, `impact_thunk`, `twist_bass_sting`, `glass_shatter`, `ui_pop`).

## Altraware brand facts (read before any Altraware piece)
- Official domain: **altra.tanzaniareach.com** — never `altraware.com`, we do not own it.
- Logo: `shorts/altraware-reels/mg-altraware-tech/web/assets/img/logo.png` (+ `logo_white`, `logo_lime`);
  mark in the header, big mark above the end-card wordmark.
- Full notes: `shorts/altraware-reels/mg-altraware-tech/BRAND.md`.

## Storage policy (important)
Keep **only final MP4s + source code**. After every render run the episode's `cleanup.ps1`
(frames, decoded TTS wavs, downloaded SFX, plate drafts, preview folders) — a 24 s short
costs ~340 MB of intermediates and ~13 MB of finished file. Deliveries go to
`C:\Users\MWIJAY TECH\Desktop\ALTRAWARE-VIDEOS\NN-<title>.mp4` with a `NN-QA-sheet.jpg`.
