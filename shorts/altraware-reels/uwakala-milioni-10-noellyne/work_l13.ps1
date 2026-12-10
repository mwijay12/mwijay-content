$envFile = 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env'
foreach ($l in Get-Content $envFile) { if ($l -match '^\s*GEMINI_API_KEY\s*=\s*(.+)$') { $env:GEMINI_API_KEY = $Matches[1].Trim().Trim('"').Trim("'") } }
for ($i=1; $i -le 12; $i++) {
  $out = (python voice_bridge.py --engine gemini --lang sw --gemini-voice Kore --gemini-model gemini-3.8-flash-tts --text "Faida yake ya siku, elfu tisini na tano." --out work\lines\L13.mp3 2>&1 | Out-String)
  if ((Test-Path 'work\lines\L13.mp3') -and ((Get-Item 'work\lines\L13.mp3').Length -gt 2000)) { "L13 OK " + (Get-Item 'work\lines\L13.mp3').Length; break }
  if ($out -match 'per day') { "DAILY QUOTA EXHAUSTED"; break }
  "attempt $i failed"; Start-Sleep -Seconds 70 }