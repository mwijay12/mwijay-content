# 08 — Altraware: Teknolojia inayofanya kazi (24.6s, motion graphics)

**File:** `FINAL VIDEOS\08-Altraware-Teknolojia-Inayofanya-Kazi-24s.mp4` · 1080×1920 · 60 fps · 1476 frames · 24.60 s · H.264 CRF17 + AAC 192k · −13.9 LUFS / TP −3.4 dB

## Copy (Kiswahili)
1. Teknolojia si kitu cha mbali.
2. Ni kile unachotumia kila siku.
3. Tovuti, malipo, data — vinaweza kufanya kazi pamoja.
4. Altraware tunajenga mifumo inayokua na biashara yako. / Mfumo mmoja. Timu moja. Lengo moja.
5. Bila kelele. Bila usumbufu.
6. Altraware. Teknolojia inayofanya kazi. → altraware.com

## Beats
| Time | Scene | Motion |
|---|---|---|
| 0.0–3.0 | 01 Hook (dark/indigo) | orbiting system, 3-line kinetic type, lime rule + meta line |
| 3.0–5.9 | 02 Cream | phone / card / Wi-Fi tiles spring in 0.16 s apart |
| 5.9–12.4 | 03 Indigo | Tovuti + Malipo + Data cards fly in, dashed connectors, system dot pulses |
| 12.4–16.6 | 04 Dark | bars grow, lime trend line draws, surfing dot |
| 16.6–19.9 | 05 Cream | clutter cards pushed off, lime strike, 2-line type |
| 19.9–24.6 | 06 End card | ALTRAWARE wordmark + lime dot, tagline, CTA pill `altraware.com` |

## Audio
Gemini TTS (`gemini-3.8-flash-tts`, voice **Kore**, Swahili) · music `studio/music/sw_eastafrica_groove.mp3` at −12 dB vs voice, hard drop at 19.9 s · 15 SFX hits from `studio/sfx`.

## Rebuild
```powershell
& .\work_vo.ps1; python build_voice.py; python work_sfx.py
python mix.py work\voice.wav --music ../../../studio/music/sw_eastafrica_groove.mp3 --music-db -12 --sfx work\sfx.wav --drop-at 19.9 --out work\mix_raw.wav
node render_parallel.mjs frames 0-1475 4
python finish_video.py "Altraware-Teknolojia-Inayofanya-Kazi" --mix work\mix_raw.wav --fps 60
```

## Post caption
Teknolojia si kitu cha mbali — ni kile unachotumia kila siku. Tovuti, malipo, data vinaweza kufanya kazi pamoja. 🔗 altraware.com

#Altraware #TeknolojiaTanzania #BiasharaTanzania #DigitalTanzania #StartupTanzania #Malipo #Tovuti #DataAnalytics
