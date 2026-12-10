$dst = 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\uwakala-milioni-10-noellyne'
if (Test-Path $dst) { Remove-Item $dst -Recurse -Force }
New-Item -ItemType Directory -Force -Path $dst,"$dst\web","$dst\work","$dst\work\lines","$dst\frames","$dst\out","$dst\stills" | Out-Null
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\web\*' "$dst\web" -Recurse -Force
Remove-Item "$dst\web\lipsync.json" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\audio.py' "$dst\audio.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\mix.py' "$dst\mix.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\render.mjs' "$dst\render.mjs" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\render_parallel.mjs' "$dst\render_parallel.mjs" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\finish_video.py' "$dst\finish_video.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\voice_bridge.py' "$dst\voice_bridge.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\timing.py' "$dst\timing.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\sheet.py' "$dst\sheet.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\build_voice.py' "$dst\build_voice.py" -Force
Copy-Item 'C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\video generation\shorts\altraware-reels\biashara-tip-noellyne\sfx.wav' "$dst\sfx.wav" -Force
(Get-ChildItem $dst -Recurse -File | Measure-Object).Count