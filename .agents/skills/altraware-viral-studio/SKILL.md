---
name: altraware-viral-studio
description: Altraware Viral Video Studio production pipeline (Windows-native). Combines Three.js cel-shaded/3D code animation, Voicebox local TTS + Edge-TTS Swahili narration, shot-director camera grammar, and automated Playwright + FFmpeg QA for 3 viral niches (2 Global English + 1 East Africa Swahili).
---

# Altraware Viral Video Studio — Custom Production Skill

This skill encodes our **unique visual, audio, and retention signature** so our channels stand out from generic AI/stickman clones and stay 100% monetization-safe on YouTube Shorts, YouTube Long-Form, Instagram Reels, and TikTok.

## 1. Signature Differentiation ("Our Unique Touch")
Never ship a bare 1:1 Rick's Clips clone. Every episode MUST include our **5-layer Studio Signature**:
1. **Dynamic Environment & Lighting Arc**: Minimum 3 distinct lighting/mood states per 35-50s short (e.g., Golden Daylight -> Dramatic Dusk/Storm -> Deep Blueprint/Night Reveal). Never monochrome.
2. **Macro Prop / X-Ray / Blueprint Insert Beat**: Every short includes at least ONE signature **technical close-up insert** (a glowing 3D cross-section, blueprint diagram, diegetic newspaper/ledger/phone screen, or scale comparison) — borrowing the clarity of Zack D. Films / Vox inside our stylized 3D world.
3. **Expressive Custom Cast Silhouette (Not Generic Stock Stickmen)**: Custom outfits, hats, props, reactive eyes, posture shifts, and 2-frame anticipation + spring settle (`motion.js`). For Swahili stories, include authentic East African visual details (Dar es Salaam / coastal warmth, boda-boda, duka counters, kanga/kitenge accents, M-Pesa phone alert popups, daladala, savanna/ocean skylines).
4. **Cinematic Camera Language (`shot-director`)**: Zero frozen holds >= 4 frames. Hook frame 0 is already mid-action. Mix crane reveals, low-angle power shots, whip pans, Dutch rolls (3-5 deg) on twists, and 7-frame impact shakes.
5. **Studio Audio Identity (Voicebox + Gated-RMS Mix)**:
   - **English Channels**: Local **Voicebox** (`kokoro` engine: `am_michael`, `am_fenrir`, `bm_george`, or cloned voice) via `studio/tools/voice_bridge.py`.
   - **Swahili Channel**: Authentic Tanzanian Swahili via **Edge-TTS** (`sw-TZ-DaudiNeural` / `sw-TZ-RehemaNeural`) OR **Voicebox Chatterbox Multilingual (`sw`)** zero-shot cloned voice.
   - **Audio Math**: Music bed locked at `-6.0 dB` gated RMS vs voice; SFX capped at `0.7x` voice peak; **hard music mute + sub-bass sting** 0.2s before the final twist line.

## 2. Production Workflow (Windows-Native)

### Step A — Scaffold Episode
```powershell
python studio/tools/new_short.py shorts/<niche>/<episode-slug>
```

### Step B — Generate Voiceover
- **English (Voicebox Kokoro, fast CPU):**
  ```powershell
  python studio/tools/voice_bridge.py --engine voicebox --kokoro-voice am_michael --text-file shorts/<niche>/<slug>/script.txt --out shorts/<niche>/<slug>/voice.mp3
  ```
- **Swahili (Edge-TTS Tanzania, instant):**
  ```powershell
  python studio/tools/voice_bridge.py --engine edge --voice sw-TZ-DaudiNeural --rate "+5%" --text-file shorts/<niche>/<slug>/script.txt --out shorts/<niche>/<slug>/voice.mp3
  ```
- **Swahili / English Cloned Voice (Voicebox Chatterbox Multilingual):**
  ```powershell
  python studio/tools/voice_bridge.py --engine voicebox --profile Mwijat --vb-engine chatterbox --lang sw --text-file shorts/<niche>/<slug>/script.txt --out shorts/<niche>/<slug>/voice.mp3
  ```

### Step C — Word/Phrase Timing (`faster-whisper` local)
```powershell
cd shorts/<niche>/<slug>
python timing.py voice.mp3 script.txt --out work
```

### Step D — Shot Plan + Build Scene (`web/main.js`, `web/roman.js`, `web/story.js`)
- Write `work/PLAN.md` using `shot-director` camera grammar (frame range, exact spoken words, shot size, lighting preset, camera move, actor action, SFX cue).
- After editing `web/roman.js`, rebuild cast bundle:
  ```powershell
  python ../../../studio/tools/new_short.py --rebuild-toon .
  ```

### Step E — Critique-Agent Visual Look Check (Mandatory Before Full Render)
```powershell
node render.mjs stills "5,45,90,150,210,270,330"
python sheet.py stills stills/lookcheck.jpg
```
Inspect `stills/lookcheck.jpg` visually via `read_file`. Check for:
- Narrow 9:16 framing clipping characters or props
- Objects intersecting/clipping through walls, floors, or faces
- Unreadable/mirrored diegetic text
- Flat/monotone lighting
Fix any issues BEFORE rendering all frames!

### Step F — Full Render + Synthesized Sound + Final QA Encode
```powershell
node render.mjs frames "0-<LAST_FRAME>"
python audio.py
python mix.py voice.mp3 music.wav sfx.wav --out mix_raw.wav
python finish_video.py "Episode Title"
```
Confirm `[QA PASS] Zero black frames and zero frozen spans >= 0.4s` and inspect `out/qa_sheet.jpg`.
