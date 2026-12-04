# PUBLISH PACK — Siri ya 1982 (Uteaji wa Ndege ya Air Tanzania)

**File:** `out/Air-Tanzania-1982.mp4` · 1080×1920 · 30 fps · **84.5 s** · H.264 CRF 17 · AAC 192 k · −14.0 LUFS / TP −3.7 dBFS
**Style:** pure-code flat SVG stick animation (Track A story style, no Three.js) · hard cuts · spring pops · slow push-in drift

## Caption ya kutumia (copy-paste)

> SIRI YA 1982 🛫 Ndege moja ya Air Tanzania, watu watano wenye vitambaa vyekundu, na silaha zilizochongwa kwa mbao.
> Siku sita. Nchi nne. Abiria mia moja. Waliofa: sifuri.
> Nyerere alibaki madarakani. Wao wakaenda jela.
> Comment **STORI** kama hukuwahi kusikia hii 👇 Follow **ALTRAWARE** kwa historia kama hii.

## Hashtags
`#Altraware #SiriYa1982 #HistoriaYaTanzania #AirTanzania #StoriZaKwel #Tanzania #AfrikaMashariki #Historia #Shorts`

## Hook (0.0–7.0 s)
"Mwanza, 1982. Ndege ya Air Tanzania ilipaa... Basi, kulikoni?" — skrini: ramani Mwanza → Dar → London, ndege inayozunguka.

## Sutra ya matukio (kwa ajili ya kuandika thread/comment)
| Sek | Tukio |
|----|-------|
| 0–7 | Ndege moja, nchi tatu: Mwanza → Dar → London |
| 7–11 | Silaha? |
| 11–16.5 | Februari 1982, abiria ~100 |
| 16.5–21.7 | Vijana watano, vitambaa vyekundu |
| 21.7–26.1 | Madai: Nyerere ajiuzulu; ndege inapinda |
| 26.1–31.6 | Nairobi → Jeddah → Athens → Stansted (mafuta na maji) |
| 31.6–36.8 | Uingereza, mvua, kutua Stansted |
| 36.8–43.0 | Polisi, saa nane usiku |
| 43.0–48.2 | Jina: Oscar Kambona — "aongee naye" |
| 48.2–54.0 | Makabidhiano saa 8 usiku: bila risasi, bila kifo, bila damu |
| 54.0–57.5 | Gizani, tochi inamulika |
| 57.5–62.1 | Ukaguzi: silaha zote ni mbao! |
| 62.1–66.2 | Baruti? Mishumaa ya keki ya kuzaliwa! |
| 66.2–72.8 | Hesabu: nchi 4, siku 6, abiria 100, waliofa 0 |
| 72.8–76.8 | Nyerere alibaki; wao wakaenda jela |
| 76.8–84.5 | CTA: Follow + Comment STORI |

## Ukaguzi wa ukweli (kabla ya kuchapisha)
- Njia: Mwanza → Dar es Salaam → Nairobi → Jeddah → Athens → Stansted (Uingereza).
- Waiteka: watano; walivaa vitambaa vyekundu; walikuwa na mbao zilizochongwa kama silaha na mishumaa ya keki kama "baruti".
- Madai: Nyerere ajiuzulu / aongee na Oscar Kambona.
- Matokeo: siku 6, nchi 4, abiria ~100, hakuna aliyefariki; waiteka walifungwa; Nyerere alibaki madarakani.
- Hakuna picha/video halisi iliyotumika — picha zote ni alama za kikodi (flat SVG).

## Sauti
- Voiceover: Gemini TTS (Kore) kwa Kiswahili, mistari 16 (`.work/lines/L01..L16.mp3` → `work/voice.wav`).
- Muziki: `studio/music/en_engineering_investigate.mp3` — Kevin MacLeod, CC BY 4.0 (weka credit kwenye caption ya pili au comment pin).
- SFX: `studio/sfx/` (impact_thunk, whoosh_transition, blueprint_ping, twist_bass_sting, ui_pop) — hits 16 kwenye mipaka ya scene.
- Mix: voice −15.4 dBFS gated RMS, music −20 dB chini ya voice, duck kabla ya reveal (57.5 s), loudnorm −14 LUFS.

## QA
- `ffmpeg -f null -` safi · freezedetect/blackdetect: **zero** black frames, zero frozen spans ≥ 0.4 s.
- 4 proof crops @360 px: caption band iko wazi, maneno yanayotamkwa yana rangi ya njano `#FFD23F`.
- Loop seam: mwisho (0:00 arc + Follow card) unarudi kwenye frame 0 (ramani ya Mwanza).

## Faili
- `out/Air-Tanzania-1982.mp4` — final
- `out/qa_sheet.jpg` — contact sheet
- `web/` — `story.js` (auto), `scenes.js` (16 scenes), `kit.js`, `anim.js`
- `script.txt`, `work/beats.json`, `mix_story.py`, `make_story.py`