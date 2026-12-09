# Altraware — brand facts & production notes

Saved 2026-05 (source of truth for every Altraware piece we cut).

## Identity
- Name: **Altraware Technology** (wordmark always ALL CAPS, letter-spaced).
- Official domain: **altra.tanzaniareach.com** — do NOT use `altraware.com`; that domain is not ours.
- Logo: `web/assets/img/logo.png` (transparent, purple→violet gradient cloud/infinity mark).
  Monochrome variants for dark or tinted layouts: `logo_white.png`, `logo_lime.png`.
  Header use: mark at 46 px + mono "ALTRAWARE" 22 px; end card: mark 130 px above the 92 px wordmark.
- Location line: `DAR ES SALAAM · TANZANIA`.
- Tagline: `Teknolojia inayofanya kazi.`

## Palette / type
- ink #0B1220 · indigo #4B5BF5 · cyan #3AE0D0 · lime #C9F24E · cream #F7F3E8 · night #060A16
- Sora (headings) · Inter (body) · JetBrains Mono (labels, domains)

## Visual system (v3)
- Scene backdrops come from **Nano Banana 2.1 in Flow (image mode)** — 0 credits, free, unlimited.
  Plates are 768×1376; blend with `still(c, key, {mode:'screen', alpha, scale, blur})` plus a scrim
  gradient so type stays above 4.5:1.
- Product objects are **real photographs cut out with rembg** (`isnet-general-use`, alpha matting),
  drawn with `cut(c, key, cx, cy, h, {rot, shadow})` so they cast a contact shadow.
- Current assets, all free Nano Banana 2.1 plates (Flow image mode = 0 credits, generate freely):
  `arch.jpg` glass arches · `liquid.jpg` chrome waves + lime specular · `studio.jpg` navy beam + haze ·
  `mesh.jpg` lime/navy satin ribbon · `cream.jpg` cream studio gradient · `glass.jpg` frosted slab (reserve);
  cutouts `phone.png`, `card.png`; identity `logo*.png`.

## Fonts (offline-safe)
- Self-hosted in `web/assets/fonts/` (Sora 700/800, Inter 400–700, JetBrains Mono 500 + `fonts.css`).
- `anim.js` awaits explicit `document.fonts.load(...)` before `window.ready`. Headless Chromium does
  not fetch fonts lazily for canvas, and a missing face silently falls back to a serif — this bit us once.

## Audio
- Music bed: Treblo "Advertisement" (2:23), 24.6 s cut from 92.0 s (the biggest drop),
  fade in 0.5 s / out 1.2 s, ducked −6 dB during the calm beat, mixed at −12 dB vs voice.
- SFX (Mixkit free set, downloaded to `work/sfx_mixkit` during build, deleted after render):
  1486 tunnel woosh · 788 big impact · 1492/1490 whooshes · 2908 trailer impact ·
  3120 tech transition · 3124 UI select · 2573 interface select · 488 heartbeat swoosh ·
  275 click ticks · 1143 deep whoosh impact.
  Cue list lives in `build_sfx2.py` (rebuild with `python build_sfx2.py`).
- Loudness: −14 LUFS / −1.5 dBTP, AAC 192 k.

## Storage policy
Keep **only the finished MP4 + the code that makes it**. Everything generated per episode is
disposable: TTS wavs, decoded stems, Flow plates beyond the few used in `web/assets/img`,
frame folders, preview folders. Run `cleanup.ps1` after a render; deliveries land in
`Desktop\ALTRAWARE-VIDEOS\NN-<title>.mp4` and nothing else needs to stay hot.