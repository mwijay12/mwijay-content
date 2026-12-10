"""Clean + place the Gemini TTS segments on one timeline -> voice_full.wav + web/timing.js"""
import json, pathlib, subprocess

EP = pathlib.Path(__file__).resolve().parent
VOICE = EP / "voice"
FPS = 30
LEAD = 20          # air before the first word
GAP = 10           # air between segments
TAIL = 44          # outro hold for the CTA
CFG = json.loads((VOICE / "segments.json").read_text(encoding="utf-8"))
CLEAN = "highpass=f=90,lowpass=f=7500,acompressor=threshold=-16dB:ratio=3:attack=8:release=140," \
        "loudnorm=I=-16:TP=-1.5:LRA=9,aresample=48000"


def dur(p):
    return float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
        capture_output=True, text=True).stdout.strip())


def main():
    starts, cur = [], LEAD
    for i, seg in enumerate(CFG["segments"]):
        src = VOICE / f"seg{seg['id']}.wav"
        dst = VOICE / f"clean{seg['id']}.wav"
        if not dst.exists():
            subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(src),
                            "-af", "atrim=0.25,asetpts=PTS-STARTPTS," + CLEAN,
                            "-ac", "1", "-c:a", "pcm_s16le", str(dst)], check=True)
        starts.append(cur)
        cur += int(round(dur(dst) * FPS)) + (GAP if i < len(CFG["segments"]) - 1 else TAIL)
    total = cur

    args = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y"]
    for seg in CFG["segments"]:
        args += ["-i", str(VOICE / f"clean{seg['id']}.wav")]
    parts = []
    for i in range(len(CFG["segments"])):
        parts.append(f"[{i}:a]adelay={int(round(starts[i] / FPS * 1000))}[h{i}]")
    filt = ";".join(parts) + ";" + "".join(f"[h{i}]" for i in range(len(CFG["segments"]))) + \
        f"amix=inputs={len(CFG['segments'])}:normalize=0:duration=longest[a]"
    args += ["-filter_complex", filt, "-map", "[a]", "-t", f"{total / FPS:.3f}",
             "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", str(EP / "voice_full.wav")]
    subprocess.run(args, check=True)

    (EP / "timing.json").write_text(json.dumps(
        {"starts": starts, "total": total, "fps": FPS, "durations": [
            round(dur(VOICE / f"clean{s['id']}.wav"), 3) for s in CFG["segments"]]}, indent=1),
        encoding="utf-8")
    js = ("export const FPS = 30;\nexport const TOTAL = %d;\nexport const SEG_START = %s;\n"
          % (total, json.dumps(starts)))
    (EP / "web" / "timing.js").write_text(js, encoding="utf-8")
    print(json.dumps({"starts": starts, "total": total, "sec": round(total / FPS, 2)}))


if __name__ == "__main__":
    main()
