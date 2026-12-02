# Altraware Viral Video Studio (`mwijay-content`)

A code-driven, GPU-free **3D / 2.5D Viral Shorts & Mini-Doc Production Studio** engineered by **David Erick Mwijage (Mwijay Davie)** — combining **Three.js cel-shaded worlds + glowing 3D blueprint cutaways**, **Playwright headless WebGL**, **FFmpeg loudness/QA**, and **local Voicebox TTS**.

Works seamlessly across **Google Antigravity**, **Arena.ai Agent Mode** (cloud GitHub sandbox), **OpenCode**, **Codex**, and **Claude Code**!

---

## Quick Start (Hybrid Arena.ai + Local Voicebox Workflow)

1. **In Arena.ai Agent Mode** (connected to `mwijay12/mwijay-content`):
   - Give Arena.ai a topic from [STRATEGY_3_NICHES.md](STRATEGY_3_NICHES.md) and tell it to follow [ARENA_WORKFLOW.md](ARENA_WORKFLOW.md).
   - Arena.ai scaffolds `shorts/<niche>/<slug>/`, writes `script.txt`, `episode.json`, `web/main.js`, `web/roman.js`, `web/story.js`, and `audio.py`, and pushes a commit/PR to GitHub.
2. **On your Windows PC (1-command build with local Voicebox):**
   ```powershell
   git pull
   # Option A — Clean Voicebox + SFX ONLY (zero music, add your own YT/TikTok audio):
   python studio/tools/build_episode.py shorts/en-engineering/<slug> --no-music

   # Option B — Voicebox + Real Royalty-Free Music Bed from studio/music/ + Twist Drop:
   python studio/tools/build_episode.py shorts/en-engineering/<slug> --music studio/music/en_engineering_curious.mp3 --drop-at 7.95
   ```
3. Your final `1080×1920` 30fps H.264 MP4 + `qa_sheet.jpg` lands in `shorts/<niche>/<slug>/out/`.

---

## Repository Map

| Path | Purpose |
|---|---|
| `.agents/skills/` | **20 AI Agent Skills** (`altraware-viral-studio`, `cartoon-audio-short`, `threejs-*` ×13, `shot-director`, `still-to-film`, `watch`, `rea-video`, `webapp-testing`). |
| `studio/kit/` | Self-contained Three.js r160 cel-shaded 3D + 2D bean-head card engine (`main.js`, `motion.js`, `paint.js`, `roman.js`, `toon.ts`, `render.mjs`, `timing.py`, `sheet.py`). |
| `studio/tools/` | Windows-native CLI tools: `new_short.py`, `voice_bridge.py`, `render_parallel.mjs`, `mix.py`, `finish_video.py`, `build_episode.py`, `fetch_cc0_pack.py`. |
| `studio/music/` | Curated royalty-free real music beds mapped to all 3 niches (see `studio/music/README.md` for credit lines). |
| `studio/sfx/` | Clean 48kHz studio SFX primitives (`whoosh`, `blueprint_ping`, `impact_thunk`, `twist_bass_sting`, `glass_shatter`, `ui_pop`). |
| `shorts/` | Episode projects organized by niche (`en-engineering/`, `en-economics/`, `sw-siri-tz/`). Includes our reference pilot `shorts/en-engineering/airplane-window-hole-demo/`. |
| `ARENA_WORKFLOW.md` | **Step-by-step playbook for Arena.ai Agent** (including copy-paste starter prompts!). |
| `STRATEGY_3_NICHES.md` | Full 3-niche Tanzania monetization strategy (2 Global English + 1 East Africa Swahili) + 9 pilot hooks. |
