# Arena.ai Agent Playbook — Altraware Viral Video Studio

> **READ THIS FIRST (For Arena.ai / Cloud Coding Agents):**
> You are working inside the **Altraware Viral Video Studio** repository (`mwijay12/mwijay-content`). Your job is to design, script, code, and visually verify **original, high-retention 3D/2.5D vertical Shorts (`1080×1920`, 30fps)** using **Three.js + 2D expressive cartoon cards + our Altraware Studio visual signature**.

---

## 1. How the Hybrid Arena.ai + Local Voicebox Pipeline Works

Because `arena.ai` runs in a cloud sandbox, **local Voicebox (`127.0.0.1:17493`) runs on the creator's Windows PC**, NOT in the cloud. Therefore:

1. **WHAT ARENA.AI DOES (Cloud Sandbox → Push to GitHub):**
   - Read `STRATEGY_3_NICHES.md`, `.agents/skills/altraware-viral-studio/SKILL.md`, and our reference pilot `shorts/en-engineering/airplane-window-hole-demo/` (`web/main.js`, `web/story.js`, `web/roman.js`, `episode.json`, `audio.py`).
   - Scaffold the new episode:
     ```bash
     python studio/tools/new_short.py shorts/<niche>/<episode-slug>
     ```
     Niche folders:
     - `shorts/en-engineering/<slug>` (Niche 1 — EN Invisible Engineering & Loopholes)
     - `shorts/en-economics/<slug>` (Niche 2 — EN Hidden Economics & Clever Scams)
     - `shorts/sw-siri-tz/<slug>` (Niche 3 — SW Siri za Pesa, Teknolojia & Maisha Halisi)
   - Write these **6 files** cleanly inside `shorts/<niche>/<slug>/`:
     1. **`script.txt`** — Spoken narration ONLY (no stage directions, numbers written as words, natural punctuation). Target **~3.4 words/sec** (10s ≈ 32 words, 35s ≈ 120 words, 45s ≈ 155 words).
     2. **`episode.json`** — Build manifest used by `build_episode.py` on Windows (see schema below).
     3. **`web/roman.js`** — Custom modern/cultural outfits + diegetic HUD/prop cards (never reuse default Roman soldiers unless it is a Roman history story!). Rebuild `web/toon.js` via `python studio/tools/new_short.py --rebuild-toon shorts/<niche>/<slug>`.
     4. **`web/main.js`** — Bespoke 3D cel-shaded world + **at least ONE signature Altraware 3D Blueprint / X-Ray Cutaway / Macro Prop World**. Keep the exact normal+depth ink pass (`ndMat`, `cardNd`), sky, lights, `Card`, DOF pass, and `window.renderFrame(f)` contract.
     5. **`web/story.js`** — Shot plan (`SHOTS`, `TOTAL`, `LIGHTS`, `camAt`, `dofAt`, `worldAt`, `actorsAt`, `fxAt`) timed to estimated duration (`TOTAL = round(est_seconds * 30)`).
     6. **`audio.py`** — Writes **SFX-only** `sfx.wav` timed to exact visual impact frames (whooshes, pings, slams, cracks, shatter, bass sting). **Do NOT synthesize cheesy background music** — real royalty-free tracks live in `studio/music/` or the creator exports `--no-music`!
   - **Optional Cloud Look-Check:** If Playwright + Chromium are available in the sandbox, run:
     ```bash
     cd shorts/<niche>/<slug>
     node render.mjs stills "10,60,120,180,240"
     python sheet.py stills stills/lookcheck.jpg
     ```
     Inspect `stills/lookcheck.jpg` to fix any narrow 9:16 clipping, object intersection, or unreadable text BEFORE pushing!
   - **Commit & Push** to GitHub (never commit `frames/`, `*.mp4`, or `.wav` stems — `.gitignore` protects the repo).

2. **WHAT THE CREATOR DOES ON WINDOWS PC (1 Command):**
   ```powershell
   git pull
   # Clean Voicebox + SFX ONLY (zero music bed):
   python studio/tools/build_episode.py shorts/<niche>/<slug> --no-music

   # OR with a real royalty-free music bed + automatic dead-silence twist drop:
   python studio/tools/build_episode.py shorts/<niche>/<slug> --music studio/music/en_engineering_curious.mp3 --drop-at 7.95
   ```
   > **Note on Timing Sync:** After `build_episode.py` generates the real Voicebox `voice.mp3`, if the real audio duration differs by >1.5s from Arena's estimated `TOTAL`, run `python timing.py voice.mp3 script.txt --out work`, share `work/phrases.json` back to Arena.ai (or adjust `SHOTS` frame numbers in `web/story.js`), and re-run `build_episode.py`!

---

## 2. `episode.json` Manifest Schema

Every episode folder MUST include an `episode.json`:

```json
{
  "title": "The-Tiny-Airplane-Window-Hole-Demo",
  "niche": "en-engineering",
  "language": "en",
  "kokoro_voice": "am_michael",
  "voicebox_profile": null,
  "voicebox_engine": "kokoro",
  "no_music": true,
  "music_track": "studio/music/en_engineering_curious.mp3",
  "music_db": -10.0,
  "music_drop_at": 7.95
}
```

### Recommended TTS Settings by Niche
| Niche | `language` | `tts_engine` / `voicebox_engine` | Voice / Profile | Default `music_track` |
|---|---|---|---|---|
| **1. EN Invisible Engineering** | `"en"` | `"voicebox"` / `"kokoro"` | `kokoro_voice: "am_michael"` or `"am_fenrir"` | `studio/music/en_engineering_curious.mp3` |
| **2. EN Hidden Economics** | `"en"` | `"voicebox"` / `"kokoro"` | `kokoro_voice: "bm_george"` or `"am_adam"` | `studio/music/en_economics_tension.mp3` |
| **3. SW Siri za Pesa & Altraware (Noellyne)** | `"sw"` | `"gemini"` (`gemini-3.8-flash-tts`) *(or local Voicebox `"chatterbox"`)* | `gemini_voice: "Kore"` *(natural TZ Swahili/Swanglish)* or `voicebox_profile: "Mwijat"` | `studio/music/sw_eastafrica_groove.mp3` |

> **Noellyne 3D Host Reels (`shorts/sw-siri-tz/altraware-marketing-noellyne-3d/`):**
> - Approved Noellyne PNG rig + animated arms (`wave-hand.png`, `point-hand.png`) live in `studio/assets/noellyne/` (`host-rig.json`).
> - Always generate smooth measured lip-sync from `voice.mp3` via `python studio/tools/lip_sync.py <ep>/voice.mp3 <ep>/web/lipsync.json --min-hold 4` (built into `build_episode.py` automatically when `assets/noellyne` is present!).
> - Never use synthetic modulo lip-sync (causes jittery fast mouth). Keep `tabY >= 3.15` for floating 3D holograms above Noellyne's head so her afro puffs and sunglasses stay 100% unobstructed.

---

## 3. Mandatory Quality & Originality Rules (Non-Negotiable)

1. **Zero Clones:** Never copy Rick's Clips Roman soldiers or reuse another episode's world verbatim. Every episode gets its own bespoke 3D setting + custom character outfits.
2. **5-Layer Altraware Signature:**
   - At least **3 lighting/color moods** (never monotone).
   - At least **1 signature 3D Blueprint / X-Ray Cutaway or Macro Prop Insert** with crisp diegetic badges (`fxBlueprintTag`).
   - **Zero static holds ≥ 4 frames** — every shot glides, orbits, pushes in, or rolls (`camFromKeys` + `idle()` + `blinkAt()`).
   - **9:16 Safe Framing** — keep hero characters, badges, and 3D gauges cleanly inside horizontal FOV (`hfov ≈ 23°` at `fov=40`!).
   - **Twist Silence Drop** — set `music_drop_at` ~0.2s before the final twist line so the bass sting + payoff SFX hit in dead silence.
3. **Fact-Checked Scripts:** Never state viral myths as fact. Verify engineering/historical claims accurately.

---

## 4. Copy-Paste Starter Prompts for Arena.ai

### Prompt 1 — Build a New Niche 1 (English Invisible Engineering) Episode
> Read `ARENA_WORKFLOW.md`, `STRATEGY_3_NICHES.md`, `.agents/skills/altraware-viral-studio/SKILL.md`, and our reference pilot in `shorts/en-engineering/airplane-window-hole-demo/`.
> Now scaffold and build a brand-new **35-second** Niche 1 episode in `shorts/en-engineering/escalator-brushes/`:
> **Topic:** *"Why Escalators Have Brushes on the Side (The Hidden Psychological Safety Trap)"*.
> Include: (1) golden mall escalator opening with custom modern character, (2) a glowing deep-cobalt 3D cutaway showing the hidden gap between moving steps & skirt panel, (3) crisp `fxBlueprintTag` callouts, (4) `audio.py` SFX-only cues + `episode.json` (`kokoro_voice: "am_michael"`, `no_music: true`, `music_track: "studio/music/en_engineering_curious.mp3"`).
> Check 9:16 framing carefully (no clipping!), rebuild `web/toon.js`, and commit cleanly to GitHub.

### Prompt 2 — Build a New Niche 2 (English Hidden Economics / Vox-Fern) Episode
> Read `ARENA_WORKFLOW.md`, `STRATEGY_3_NICHES.md`, and `shorts/en-engineering/airplane-window-hole-demo/`.
> Build a **40-second** Niche 2 episode in `shorts/en-economics/luxury-brands-burn-bags/`:
> **Topic:** *"Why Luxury Brands Burn Millions of Dollars of Unsold Handbags Every Year"*.
> Visual style: High-contrast editorial 3D boutique → golden-hour warehouse incinerator → glowing 3D scarcity supply/demand curve cutaway + diegetic luxury price tag (`$4,500 -> DESTROYED`). Set `episode.json` with `kokoro_voice: "bm_george"`, `music_track: "studio/music/en_economics_tension.mp3"`, and `no_music: true`.

### Prompt 3 — Build a New Niche 3 (Swahili East Africa) Episode
> Read `ARENA_WORKFLOW.md`, `STRATEGY_3_NICHES.md`, and `shorts/en-engineering/airplane-window-hole-demo/`.
> Build a **35-second** authentic Tanzanian Kiswahili episode in `shorts/sw-siri-tz/mtego-wa-meseji-feki-mpesa/`:
> **Topic:** *"Mtego wa Meseji Feki ya M-Pesa: Sekunde 3 za Kuigundua Dukani"*.
> Visual style: Warm Dar es Salaam duka counter with shelves & expressive East African shopkeeper character → glowing 3D macro phone screen cutaway comparing a real `M-PESA` sender header vs a spoofed phone-number SMS (`+255...`) → red-alert scammer twist! Write crisp natural Kiswahili in `script.txt` (zero robotic translation) and set `episode.json` (`language: "sw"`, `voicebox_engine: "chatterbox"`, `voicebox_profile: "Mwijat"`, `music_track: "studio/music/sw_eastafrica_groove.mp3"`, `no_music: true`).

### Prompt 4 — Build a New Track B Official Noellyne Altraware Business Reel
> Read `AGENTS.md`, `.agents/skills/noellyne-character-reels/SKILL.md`, and our reference Track B reel in `shorts/altraware-reels/altraware-whatsapp-5min-15s/` (`web/main.js`, `web/scene3d.js`, `audio.py`, `episode.json`).
> Build a new **20-second** Altraware Business Reel in `shorts/altraware-reels/<slug>/` starring Noellyne (11 approved poses available in `studio/assets/noellyne/host-rig.json`, including `wave`, `point`, `desk`, `phone`, `cheer`, `ok`, `peace`, `pray`, `thumbsup`, `shrug`, `tablet`).
> **Strict Rules:**
> - **NEVER** put Noellyne inside a flat cartoon Three.js box room. Use the exact Editorial Studio grammar (`AltraSans` + italic `AltraSerif` headline, living parallax studio set, consistent PBR Three.js 3D Artifact Band `y: 388..918`, 2-pass studio desk apron at `SURFACE_Y = 1546`, dark caption pill).
> - **Rock-steady presenter poise:** Audio energy drives ONLY her mouth visemes (`source-atop` clipped) — NEVER hook syllable energy to her `x`, `y`, `scale`, or `rotation` (zero body shaking!). Use calm 7-frame opacity crossfades and zero consecutive pose repeats.
> - **Pure-tonal zero-noise SFX:** Never use white-noise/static `shaa` whooshes — use only clean glass chimes and soft marimba pops like `shorts/altraware-reels/altraware-whatsapp-5min-15s/audio.py`.
> - Set `episode.json` with `"tts_engine": "gemini"`, `"gemini_voice": "Kore"`, `"no_music": true`, `"music_track": "studio/music/sw_eastafrica_groove.mp3"`.
