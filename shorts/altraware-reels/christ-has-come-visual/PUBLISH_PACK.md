# Christ Has Come — Mercy · Treblo (75s visual reel)

**Format:** 1080×1920 · 30 fps · 75.0 s · H.264 CRF 17 · AAC 192k · −14 LUFS / −1.5 dBTP
**Style:** pure creative music visual (no host, no lip-sync) — dawn breaking over a mountain pass.
**Audio bed:** *Christ Has Come* by Mercy · Treblo — segment 127.0 s → 202.0 s of the master (the outro chorus into the final resolve).

## What happens on screen
| time | beat | visual |
|---|---|---|
| 0.0–2.0 | cold open | near-black, stars begin to ignite in a radial wave from the centre |
| 0.8–5.9 | first line | *Christ has come.* — serif italic, low in frame |
| 2.0–7.4 | light arrives | sun disc lifts out of the pass, god-rays bloom, dust motes rise |
| 12.6–18.4 | verse | *Into the dark.* |
| 20.6–26.4 | verse | *Into the dust.* |
| 23.6–33.4 | breath | birds cross the sky in silence |
| 29.4–34.9 | lift | *Mercy, with a name.* |
| 33.9–36.0 | musical dip | scene exhales, glow pulls back |
| 43.8–50.2 | chorus | *Hope, with a face.* |
| 55.4–59.3 | pre-lift | *Forever, near.* |
| 59.7–62.2 | **the break** | everything dims to a deep dusk — a held breath, sun still faintly there |
| 60.5–62.9 | whisper | *The night gave way.* |
| 62.0–65.0 | bloom | final section: sun swells, rays widen, ridges light up |
| 65.1–75.0 | end card | MERCY · TREBLO / **Christ has come** / *the single, sung like a promise* / ALTRAWARE |

## Caption (copy-ready)
Some mornings arrive like a song. 🌄
“Christ Has Come” — Mercy · Treblo.

75 seconds of light coming back.

## Hashtags
#ChristHasCome #MercyTreblo #GospelMusic #WorshipReel #Altraware #ChristianReels #SunriseWorship #FaithReels #GospelReels

## Files
- `out/Christ-Has-Come---Mercy-Treblo.mp4` — master (24.3 MB)
- `out/qa_sheet.jpg` — contact sheet (freeze / black-frame QA)
- `frames/f0000.jpg … f2249.jpg` — 2250 source frames
- `web/` — Three.js scene (`main.js`), `env.json` audio envelope
- `song.wav` (75.0 s segment) · `episode.json` · `script.txt`

## Production notes
- Song is the master clock: per-frame `rms / amp / pulse / low` envelope from `build_audio.py` drives every glow, ray and ridge rim.
- Deterministic: seeded `mulberry32`, no randomness at render time — the same frame always renders identically.
- Type is original copy only (title + three short lines); no lyric transcription.
- QA pass: 75.000 s · −14.0 LUFS · 1080×1920 · 30 fps. The only blackdetect hits are the intentional 0.57 s cold-open fade and the 0.4 s closing fade.
- Rebuild: `python render_py.py frames "0-2249" 1 0.95` then `python finish_video.py "Christ Has Come - Mercy Treblo" --frames frames --mix song.wav`.
