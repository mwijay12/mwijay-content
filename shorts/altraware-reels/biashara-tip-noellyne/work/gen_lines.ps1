$d = "C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne"
New-Item -ItemType Directory -Force "$d\work\lines" | Out-Null
$line = Get-Content "C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env" | Where-Object { $_ -match '^GEMINI_API_KEY=' } | Select-Object -First 1
$env:GEMINI_API_KEY = ($line -split '=',2)[1].Trim().Trim('"')
Copy-Item "C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\sw-siri-tz\altraware-marketing-noellyne-3d\voice_bridge.py" "$d\voice_bridge.py" -Force
Set-Location $d
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Biashara inafanya kazi, lakini pesa haionekani? Tatizo si mauzo. Ni namba usizoziona." --out ("work\lines\L{0:d2}.mp3" -f 1) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Tip moja tu leo: kila jioni, kaa dakika tano, na uandike namba tatu." --out ("work\lines\L{0:d2}.mp3" -f 2) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Moja: mauzo. Pesa iliyoingia leo, sio ya jana." --out ("work\lines\L{0:d2}.mp3" -f 3) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Mbili: gharama. Kila senti iliyotoka. Malighafi, usafiri, na kodi." --out ("work\lines\L{0:d2}.mp3" -f 4) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Tatu: faida. Mauzo kasoro gharama. Hii ndio mshahara wa biashara yako." --out ("work\lines\L{0:d2}.mp3" -f 5) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Namba hizi tatu ndizo ramani yako. Bila ramani, unatembea gizini." --out ("work\lines\L{0:d2}.mp3" -f 6) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Anza leo. Kalamu, karatasi, dakika tano. Ndiyo hivyo." --out ("work\lines\L{0:d2}.mp3" -f 7) 2>&1 | Select-Object -Last 1
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Ukihitaji mfumo unaokupatia namba hizi kila siku, comment ALTRAWARE." --out ("work\lines\L{0:d2}.mp3" -f 8) 2>&1 | Select-Object -Last 1
foreach ($f in Get-ChildItem work\lines\*.mp3) { $du = ffprobe -v error -show_entries format=duration -of csv=p=0 $f.FullName; Write-Output "$($f.Name) $du" }
