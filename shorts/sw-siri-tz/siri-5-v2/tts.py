"""Gemini Live TTS (female, sw-TZ) -> one wav per script segment."""
import asyncio, base64, json, pathlib, sys, wave

import websockets

EP = pathlib.Path(__file__).resolve().parent
ENV = pathlib.Path(r"C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env")
CFG = json.loads((EP / "voice" / "segments.json").read_text(encoding="utf-8"))
OUT = EP / "voice"
FPS = 30


def keys():
    return [l.split("=", 1)[1].strip().strip('"')
            for l in ENV.read_text(encoding="utf-8").splitlines()
            if l.startswith("GEMINI_API_KEY") and "=" in l]


async def synth(key, model, voice, lang, text):
    url = ("wss://generativelanguage.googleapis.com/ws/"
           f"google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key={key}")
    pcm = bytearray()
    async with websockets.connect(url, max_size=None) as ws:
        await ws.send(json.dumps({"setup": {"model": model, "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"languageCode": lang,
                             "voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}}))
        hello = json.loads(await ws.recv())
        if "setupComplete" not in hello:
            raise RuntimeError(json.dumps(hello)[:300])
        await ws.send(json.dumps({"clientContent": {
            "turns": [{"role": "user", "parts": [{"text": text}]}], "turnComplete": True}}))
        while True:
            raw = await ws.recv()
            msg = json.loads(raw.decode() if isinstance(raw, bytes) else raw)
            sc = msg.get("serverContent") or {}
            for p in (sc.get("modelTurn") or {}).get("parts", []):
                if "inlineData" in p:
                    pcm += base64.b64decode(p["inlineData"]["data"])
            if sc.get("turnComplete"):
                break
    return bytes(pcm)


def save(path, pcm, rate=24000):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)


def main():
    ks = keys()
    todo = [s for s in CFG["segments"]]
    starts, total = [], 0
    for i, seg in enumerate(todo):
        dest = OUT / f"seg{seg['id']}.wav"
        if not dest.exists():
            last = None
            for attempt in range(6):
                try:
                    pcm = asyncio.run(synth(ks[(i + attempt) % len(ks)], CFG["model"],
                                            CFG["voice"], CFG["lang"], seg["text"]))
                    save(dest, pcm)
                    break
                except Exception as e:  # noqa: BLE001
                    last = e
                    print(f"  retry {seg['id']} {attempt}: {str(e)[:90]}")
            else:
                raise SystemExit(f"TTS failed for {seg['id']}: {last}")
        with wave.open(str(dest), "rb") as w:
            dur = w.getnframes() / w.getframerate()
        print(f"{seg['id']:6s} {dur:6.2f}s -> {int(round(dur * FPS))} frames")
        starts.append(total)
        total += int(round(dur * FPS))
    (EP / "timing_raw.json").write_text(json.dumps(
        {"starts": starts, "total": total, "fps": FPS}, indent=1), encoding="utf-8")
    print("RAW TOTAL FRAMES", total, "=", round(total / FPS, 2), "s")


if __name__ == "__main__":
    main()
