$root = 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice'
Get-Content "$root\.env" | ForEach-Object { if ($_ -match '^(GEMINI_API_KEY[0-9_]*)=(.+)$') { [Environment]::SetEnvironmentVariable($matches[1], $matches[2].Trim(), 'Process') } }
$ep = 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\mg-altraware-tech'
$lines = Get-Content "$ep\script.txt"
for ($i = 1; $i -le $lines.Count; $i++) {
  $id = '{0:D2}' -f $i
  $out = "$ep\work\lines\L$id.mp3"
  if ((Test-Path $out) -and (Get-Item $out).Length -gt 20000) { Write-Output "skip L$id"; continue }
  Write-Output "gen L$id ..."
  python "$ep\voice_bridge.py" --engine gemini --gemini-model gemini-3.8-flash-tts --gemini-voice Kore --text $lines[$i-1] --out $out
  if ($LASTEXITCODE -ne 0) { Write-Output "FAIL L$id" }
}
Get-ChildItem "$ep\work\lines" | ForEach-Object { $_.Name + ' ' + [math]::Round($_.Length/1KB) + 'KB' }