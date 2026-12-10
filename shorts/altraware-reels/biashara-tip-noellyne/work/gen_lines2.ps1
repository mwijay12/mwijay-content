$d = "C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne"
$line = Get-Content "C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env" | Where-Object { $_ -match '^GEMINI_API_KEY=' } | Select-Object -First 1
$env:GEMINI_API_KEY = ($line -split '=',2)[1].Trim().Trim('"')
Set-Location $d
if (Test-Path ("work\lines\L{0:d2}.mp3" -f 6)) { Remove-Item ("work\lines\L{0:d2}.mp3" -f 6) -Force }
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Ukiona faida inashuka wiki mbili mfululizo, usisubiri mwezi. Angalia stoo, bei, na wateja wanaorudi." --out ("work\lines\L{0:d2}.mp3" -f 6) 2>&1 | Select-Object -Last 1
Start-Sleep -Seconds 24
if (Test-Path ("work\lines\L{0:d2}.mp3" -f 7)) { Remove-Item ("work\lines\L{0:d2}.mp3" -f 7) -Force }
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Namba hizi tatu ndizo ramani yako. Bila ramani, unatembea gizini." --out ("work\lines\L{0:d2}.mp3" -f 7) 2>&1 | Select-Object -Last 1
Start-Sleep -Seconds 24
if (Test-Path ("work\lines\L{0:d2}.mp3" -f 8)) { Remove-Item ("work\lines\L{0:d2}.mp3" -f 8) -Force }
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Anza leo. Kalamu, karatasi, dakika tano. Ndiyo hivyo." --out ("work\lines\L{0:d2}.mp3" -f 8) 2>&1 | Select-Object -Last 1
Start-Sleep -Seconds 24
if (Test-Path ("work\lines\L{0:d2}.mp3" -f 9)) { Remove-Item ("work\lines\L{0:d2}.mp3" -f 9) -Force }
python voice_bridge.py --engine gemini --lang sw --voice Kore --text "Ukihitaji mfumo unaokupatia namba hizi kila siku, comment ALTRAWARE." --out ("work\lines\L{0:d2}.mp3" -f 9) 2>&1 | Select-Object -Last 1
Start-Sleep -Seconds 24
foreach ($f in Get-ChildItem work\lines\*.mp3 | Sort-Object Name) { $du = ffprobe -v error -show_entries format=duration -of csv=p=0 $f.FullName; Write-Output "$($f.Name) $du" }
