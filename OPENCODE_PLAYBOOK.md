/

# OpenCode & DeepAI Code — Local Windows Playbook (Altraware Video Studio)

Unlike cloud sandboxes (like Arena.ai), **OpenCode / DeepAI Code running locally on this Windows PC** has FULL direct access to:

- **Gemini 3.8 Flash TTS** (`C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env`) for natural Tanzanian Swahili/Swanglish
- **Local Voicebox** (`http://127.0.0.1:17493`) for English Kokoro (`am_michael`, `am_fenrir`, `bm_george`) & Swahili Chatterbox
- **Playwright Chromium + FFmpeg + 1-Command `build_episode.py`** (4 parallel workers, `-14 LUFS`, automated black/freeze QA)
- **All 23 installed agent skills** in `.agents/skills/`

---

## Strict Non-Negotiable Quality Guardrails (READ BEFORE EDITING!)

### Track B — Official Noellyne Altraware Business Reels (`shorts/altraware-reels/<slug>/`)

1. **ALWAYS use the scaffolder:**
   ```powershell
   python studio/tools/new_noellyne_reel.py shorts/altraware-reels/<slug>
   ```

   Reference gold standard: `shorts/altraware-reels/altraware-whatsapp-5min-15s/`.
2. **ALWAYS LIGHT EDITORIAL THEMES (NEVER heavy dark backgrounds!):**
   - Use airy sunlit palettes matching `Shule Altra` & `altraware-whatsapp-5min-15s`:
     - Warm Blush-Cream (`#fffbf7 → #f7e5df`)
     - Sky Studio Daylight (`#f5f9ff → #dbeafe`)
     - Ivory-Pearl Daylight (`#fbfcff → #e2ecf8`)
     - Sunlit Mint-Cream (`#f4fdf9 → #d1fae5`)
   - Keep the studio desk apron light & architectural (`SURFACE_Y = 1546`), with the high-contrast dark slate caption pill at `y = 1666`.
3. **ROCK-STEADY PRESENTER POISE (Zero Shaking!):**
   - **NEVER** hook audio `energy` (`ls.e`) to Noellyne's `x`, `y`, `scale`, or `rotation`! Energy drives **ONLY** her mouth visemes.
   - Keep body motion to calm slow breathing (`Math.sin(f * 0.032) * 1.8`) + buttery 7-frame opacity crossfades between poses.
4. **11 Approved Poses (`studio/assets/noellyne/host-rig.json`):**
   - `wave` (layered arm: `wave`, `present`, `accent`), `point` (layered arm: `point`, `aim`), `desk`, `phone`, `cheer`, `ok`, `peace`, `pray`, `thumbsup`, **`shrug`**, **`tablet`**.
   - **Zero consecutive repeats.** Match every pose semantically to the spoken line. Always keep `globalCompositeOperation = 'source-atop'` on mouth & blink overlays.
5. **PURE-TONAL ZERO-NOISE SFX ONLY:**
   - **NEVER** use `whoosh_transition.wav` or any filtered white-noise `"shaa"` sound on Noellyne reels!
   - Copy the pure-tonal sine/harmonic chime + soft marimba pop pattern from `shorts/altraware-reels/altraware-whatsapp-5min-15s/audio.py`.
6. **HDRI + PBR 3D Artifacts:**
   - Always load `studio_small_09_1k.hdr` via `applyStudioHDRI()` and use `makePBRMaterials()` from `web/engine/pbr_studio.js` (brushed silver/dark aluminum + Gorilla Glass clearcoat) inside the consistent Artifact Band (`y: 388..918`).
7. **Always Verify Look-Check Stills BEFORE Full Render:**
   ```powershell
   Push-Location shorts/altraware-reels/<slug>
   node render.mjs stills "25,120,240,360,460"
   python sheet.py stills stills/lookcheck.jpg
   Pop-Location
   ```

   Inspect `stills/lookcheck.jpg` (and 100% crops of any new screen text) to fix any clipping before running `build_episode.py`!

---

### Track A — Viral 3D Story Niches (`en-engineering`, `en-economics`, `sw-siri-tz`)

- **Proven Winner Style (Ship Immediately):** Cel-shaded 3D world + expressive 2D cast + glowing 3D Blueprint/X-Ray Cutaway (`studio/tools/new_short.py`, gold reference: `shorts/en-engineering/airplane-window-hole-full/`).
- **For True Zack D. Films Realism (Next Evolution):**
  1. Study 2–3 real Zack D. Films shorts FIRST using `.agents/skills/watch/SKILL.md` (frame-by-frame pacing, lighting, environment, camera cuts).
  2. **Do NOT use chrome-jointed `xbot_rigged.glb` for final Zack D. videos** — `xbot_rigged.glb` was only a skeleton/HDRI tech test. Download a clean stylized realistic human `.glb` (from Mixamo / Sketchfab CC0 / Blender / Tripo3D) with real clothes + skin PBR textures and drop it into `studio/models/`.
  3. Build a real 3D room environment around the character (kitchen counter, clinic bed, airplane seat) using `studio/kit/engine/pbr_studio.js` + `studio/hdri/studio_small_09_1k.hdr`, and keep narration tight (30–40s).

---

## Copy-Paste Starter Prompts for OpenCode / DeepAI Code

### 1. New 15–20s Altraware Noellyne Business Reel (Light Theme + HDRI PBR)

> Read `OPENCODE_PLAYBOOK.md` and inspect `shorts/altraware-reels/altraware-whatsapp-5min-15s/` (`web/main.js`, `web/scene3d.js`, `audio.py`, `script.txt`).
> Run `python studio/tools/new_noellyne_reel.py shorts/altraware-reels/<NEW_SLUG>`.
> Write a crisp 15–20 second natural Tanzanian Swanglish marketing script (~40–48 words) in `script.txt` about **<TOPIC — e.g. Faida POS tracking daily profit & M-Pesa offline, or CareTrack for Dar clinics>**.
> Generate `voice.mp3` with Gemini 3.8 TTS (`voice_bridge.py --engine gemini --gemini-voice Kore`), detect exact pause timestamps with `ffmpeg silencedetect`, generate `web/lipsync.json` (`lip_sync.py --min-hold 2`), then update `web/main.js` (100% LIGHT editorial themes, rock-steady zero-shake Noellyne using relevant poses from all 11 poses including `shrug` & `tablet`, exact synced captions), `web/scene3d.js` (custom PBR + HDRI 3D artifacts for this topic), and `audio.py` (pure-tonal zero-noise chimes only).
> Render 5 look-check stills first and fix any text clipping, then run `build_episode.py` for BOTH `--no-music` and `--music studio/music/sw_eastafrica_groove.mp3 --music-db -12.0`!

### 2. New 35–40s Niche 1 (English Global Viral Engineering) Short

> Read `OPENCODE_PLAYBOOK.md`, `STRATEGY_3_NICHES.md`, and our reference pilot `shorts/en-engineering/airplane-window-hole-full/`.
> Scaffold `python studio/tools/new_short.py shorts/en-engineering/escalator-brushes`.
> Write a fact-checked 35-second script (~115 words) on **"Why Escalators Have Brushes on the Side (The Hidden Safety Trap)"**, generate `voice.mp3` via local Voicebox (`--kokoro-voice am_michael`), align shot timings via `ffmpeg silencedetect`, build bespoke 3D escalator + glowing cobalt mechanical cutaway in `web/main.js` & `web/story.js` + custom modern character in `web/roman.js` (rebuild `toon.js`), write pure-tonal + crisp impact SFX in `audio.py`, verify `stills/lookcheck.jpg`, and export both `--no-music` and `--music studio/music/en_engineering_curious.mp3` via `build_episode.py --workers 4`.
