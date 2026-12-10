# Removes per-render bulk (frames, decoded audio, downloaded SFX, plate drafts).
# Keeps: source code, web/assets (used plates + logo), the final MP4 in out/, BRAND.md.
$ErrorActionPreference = "SilentlyContinue"
$base = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $base

$targets = @(
  "frames",
  "prev", "prev2", "prev3",
  "work\flow",
  "work\sprites",
  "work\lines",
  "work\bg_cut",
  "work\sfx_mixkit",
  "work\*.wav",
  "work\chk_*.jpg"
)

$freed = 0
foreach ($t in $targets) {
  Get-ChildItem -Path $t -Force | ForEach-Object {
    $freed += (Get-ChildItem $_.FullName -Recurse -File | Measure-Object Length -Sum).Sum
  }
  Remove-Item -Path $t -Recurse -Force
}
Remove-Item "*.py" -Include "_logo_probe.py","_logo_cut.py","_logo_variants.py" -Force

Write-Host ("[cleanup] freed " + [math]::Round($freed / 1MB, 1) + " MB (music folder kept)")
Get-ChildItem -Recurse -File | Measure-Object Length -Sum | ForEach-Object {
  Write-Host ("[cleanup] episode folder now " + [math]::Round($_.Sum / 1MB, 1) + " MB")
}