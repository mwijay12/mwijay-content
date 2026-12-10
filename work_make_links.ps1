$dir = 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\FINAL VIDEOS'
New-Item -ItemType Directory -Force -Path $dir | Out-Null
$ws = New-Object -ComObject WScript.Shell
$items = @(
  @('01 - Biashara Tip Noellyne (NEW 75s)', 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\out\Biashara-Tip-Noellyne.mp4'),
  @('02 - Safari ya Mwanga (engineering 75s)', 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\en-engineering\mwanga-wa-asubuhi-sw\out\Safari-ya-mwanga.mp4'),
  @('03 - Christ Has Come - Mercy Treblo', 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\christ-has-come-visual\out\Christ-Has-Come---Mercy-Treblo.mp4'),
  @('04 - The Footnote Noellyne', 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\tech-claim-audit\out\The-Footnote-Noellyne.mp4'),
  @('05 - The Bags They Burn Noellyne', 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\burn-bags-noellyne\out\The-Bags-They-Burn-Noellyne.mp4'),
  @('06 - Altraware Siri ya Dakika 5', 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\altraware-whatsapp-5min-15s\out\Altraware-Siri-Ya-Dakika-5-Light-HDRI-RealMusic.mp4')
)
foreach ($it in $items) { if (Test-Path $it[1]) { $lnk = $ws.CreateShortcut((Join-Path $dir ($it[0] + '.lnk'))); $lnk.TargetPath = $it[1]; $lnk.WorkingDirectory = (Split-Path $it[1]); $lnk.Save() } }
Get-ChildItem $dir -Filter *.lnk | ForEach-Object { $_.Name }