"""Generate VO lines (Gemini TTS, Kore sw) one per script line, spaced for the 3 rpm free tier."""
import os, subprocess, sys, time
from pathlib import Path

ROOT = Path(r"C:\Users\MWIJAY TECH\Desktop\AltrawareVoice")
envf = ROOT / ".env"
if envf.exists():
    for ln in envf.read_text(encoding="utf-8", errors="ignore").splitlines():
        ln = ln.strip()
        if ln.startswith("#") or "=" not in ln:
            continue
        k, v = ln.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

lines = [l.strip() for l in Path("script.txt").read_text(encoding="utf-8").splitlines() if l.strip()]
outdir = Path("work/lines"); outdir.mkdir(parents=True, exist_ok=True)

for i, text in enumerate(lines, 1):
    out = outdir / f"L{i:02d}.mp3"
    if out.exists() and out.stat().st_size > 2000:
        print(f"[skip] {out.name}", flush=True)
        continue
    for attempt in range(1, 6):
        r = subprocess.run([
            sys.executable, "voice_bridge.py", "--engine", "gemini",
            "--lang", "sw", "--gemini-voice", "Kore",
            "--gemini-model", "gemini-3.8-flash-tts",
            "--text", text, "--out", str(out),
        ], capture_output=True, text=True)
        if r.returncode == 0 and out.exists() and out.stat().st_size > 2000:
            print(f"[ok] {out.name} {out.stat().st_size//1024} KB", flush=True)
            break
        msg = (r.stderr or r.stdout).strip().splitlines()[-1:]
        print(f"[retry {attempt}] {out.name} {msg}", flush=True)
        time.sleep(35 if attempt < 3 else 60)
    else:
        raise SystemExit(f"failed {text[:40]}")
    time.sleep(22)
print("[done]", len(lines), "lines", flush=True)
