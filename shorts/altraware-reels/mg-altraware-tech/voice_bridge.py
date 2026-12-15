"""
Altraware Video Studio — Unified Voice Bridge (Voicebox + Edge-TTS)
Generates studio-ready narration audio (WAV/MP3) for English and Swahili shorts.

Modes:
  1. Voicebox (local FastAPI server on 127.0.0.1:17493):
     - Fast CPU Kokoro presets for English storytelling (e.g., am_michael, am_adam, bm_george, af_bella)
     - Chatterbox Multilingual zero-shot cloning (supports 23 langs incl. Swahili 'sw')
     - Auto-starts voicebox-server.exe if not already running (when --auto-start is passed)
  2. Edge-TTS (zero-latency Microsoft neural voices):
     - Authentic Tanzanian Swahili: sw-TZ-DaudiNeural (male), sw-TZ-RehemaNeural (female)
     - Kenyan Swahili: sw-KE-RafikiNeural, sw-KE-ZuriNeural
     - English narrators: en-US-AndrewMultilingualNeural, en-US-BrianMultilingualNeural

Usage:
  python studio/tools/voice_bridge.py --list-profiles
  python studio/tools/voice_bridge.py --engine voicebox --profile Noellyne --text "Hello world" --out work/voice.mp3
  python studio/tools/voice_bridge.py --engine voicebox --kokoro-voice am_michael --text-file script.txt --out work/voice.mp3
  python studio/tools/voice_bridge.py --engine edge --voice sw-TZ-DaudiNeural --rate "+5%" --text-file script.txt --out work/voice.mp3
"""

import argparse
import asyncio
import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

VOICEBOX_EXE = Path(r"C:\Users\MWIJAY TECH\AppData\Local\Voicebox\voicebox-server.exe")
VOICEBOX_DATA_DIR = Path(r"C:\Users\MWIJAY TECH\AppData\Roaming\sh.voicebox.app")
DEFAULT_ENV_PATHS = [
    Path(__file__).resolve().parent / ".env",
    Path(__file__).resolve().parents[2] / ".env",
    Path(__file__).resolve().parents[3] / ".env",
    Path(r"C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env"),  # studio root (GEMINI_API_KEY.._14)
]
DEFAULT_VOICEBOX_PORT = 17493


def http_json(url: str, method: str = "GET", payload: dict | None = None, timeout: int = 300):
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if data is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def check_voicebox_health(base_url: str) -> bool:
    try:
        with urllib.request.urlopen(f"{base_url}/health", timeout=2) as resp:
            return resp.status == 200
    except Exception:
        return False


def ensure_voicebox_running(port: int, auto_start: bool = True) -> str:
    # Check both default port and 8000 (CLI default)
    for candidate_port in dict.fromkeys([port, 17493, 8000]):
        base = f"http://127.0.0.1:{candidate_port}"
        if check_voicebox_health(base):
            return base

    if not auto_start:
        raise RuntimeError(f"Voicebox server is not running on port {port}. Start Voicebox app or pass --auto-start.")

    if not VOICEBOX_EXE.exists():
        raise FileNotFoundError(f"voicebox-server.exe not found at {VOICEBOX_EXE}")

    print(f"[voicebox] Starting local server on 127.0.0.1:{port} ...")
    creation_flags = getattr(subprocess, "CREATE_NO_WINDOW", 0) | getattr(subprocess, "DETACHED_PROCESS", 0)
    subprocess.Popen(
        [str(VOICEBOX_EXE), "--host", "127.0.0.1", "--port", str(port), "--data-dir", str(VOICEBOX_DATA_DIR)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        creationflags=creation_flags,
    )
    base = f"http://127.0.0.1:{port}"
    for i in range(90):
        time.sleep(1)
        if check_voicebox_health(base):
            print(f"[voicebox] Ready at {base} ({i+1}s)")
            return base
    raise TimeoutError(f"Voicebox server did not become healthy at {base} within 90s.")


def get_or_create_kokoro_profile(base_url: str, kokoro_voice: str) -> str:
    profiles = http_json(f"{base_url}/profiles")
    target_name = f"Studio_{kokoro_voice}"
    for p in profiles:
        if p.get("preset_engine") == "kokoro" and p.get("preset_voice_id") == kokoro_voice:
            return p["id"]
        if p.get("name") == target_name:
            return p["id"]
    created = http_json(
        f"{base_url}/profiles",
        method="POST",
        payload={
            "name": target_name,
            "description": f"Altraware Studio Kokoro narrator ({kokoro_voice})",
            "language": "en",
            "voice_type": "preset",
            "preset_engine": "kokoro",
            "preset_voice_id": kokoro_voice,
            "default_engine": "kokoro",
        },
    )
    print(f"[voicebox] Created preset profile {target_name} ({created['id']})")
    return created["id"]


def generate_via_voicebox(
    text: str,
    out_path: Path,
    port: int,
    profile_name: str | None,
    kokoro_voice: str | None,
    language: str,
    engine_override: str | None,
    auto_start: bool,
):
    base_url = ensure_voicebox_running(port, auto_start=auto_start)
    profiles = http_json(f"{base_url}/profiles")

    profile_id = None
    selected_profile = None
    if kokoro_voice:
        profile_id = get_or_create_kokoro_profile(base_url, kokoro_voice)
        engine_override = engine_override or "kokoro"
    elif profile_name:
        for p in profiles:
            if p["name"].lower() == profile_name.lower() or p["id"] == profile_name:
                profile_id = p["id"]
                selected_profile = p
                break
        if not profile_id:
            avail = ", ".join(p["name"] for p in profiles)
            raise ValueError(f"Profile '{profile_name}' not found. Available: {avail}")
    else:
        if not profiles:
            profile_id = get_or_create_kokoro_profile(base_url, "am_michael")
            engine_override = engine_override or "kokoro"
        else:
            selected_profile = profiles[0]
            profile_id = selected_profile["id"]

    resolved_engine = (
        engine_override
        or (selected_profile.get("default_engine") if selected_profile else None)
        or (selected_profile.get("preset_engine") if selected_profile else None)
        or "kokoro"
    )

    payload = {
        "profile_id": profile_id,
        "text": text,
        "language": language,
        "engine": resolved_engine,
        "normalize": True,
    }

    print(f"[voicebox] Generating speech (lang={language}, engine={resolved_engine}) ...")
    gen = http_json(f"{base_url}/generate", method="POST", payload=payload, timeout=600)
    gen_id = gen["id"]
    status = gen.get("status", "completed")

    # Poll if async queued / loading model / generating
    while status not in ("completed", "failed", "cancelled", "error"):
        time.sleep(1.5)
        gen = http_json(f"{base_url}/history/{gen_id}")
        status = gen.get("status")

    if status != "completed":
        raise RuntimeError(f"Voicebox generation failed: {gen.get('error') or gen}")

    raw_wav = out_path.with_suffix(".raw.wav")
    raw_wav.parent.mkdir(parents=True, exist_ok=True)
    urllib.request.urlretrieve(f"{base_url}/audio/{gen_id}", raw_wav)
    finalize_audio(raw_wav, out_path)
    raw_wav.unlink(missing_ok=True)
    return gen.get("duration")


async def _edge_tts_save(text: str, voice: str, rate: str, pitch: str, tmp_mp3: Path):
    import edge_tts

    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch)
    await communicate.save(str(tmp_mp3))


def generate_via_edge(text: str, out_path: Path, voice: str, rate: str, pitch: str):
    tmp_mp3 = out_path.with_suffix(".raw.mp3")
    tmp_mp3.parent.mkdir(parents=True, exist_ok=True)
    print(f"[edge-tts] Generating speech (voice={voice}, rate={rate}, pitch={pitch}) ...")
    asyncio.run(_edge_tts_save(text, voice, rate, pitch, tmp_mp3))
    finalize_audio(tmp_mp3, out_path)
    tmp_mp3.unlink(missing_ok=True)


def load_gemini_keys() -> list[str]:
    """Collect GEMINI_API_KEY + GEMINI_API_KEY_1..N from env or parent .env without printing secrets."""
    keys: list[str] = []
    for k, v in os.environ.items():
        if k == "GEMINI_API_KEY" or k.startswith("GEMINI_API_KEY_"):
            if v.strip() and v.strip() not in keys:
                keys.append(v.strip())
    for ep in DEFAULT_ENV_PATHS:
        if not ep.exists():
            continue
        for ln in ep.read_text(encoding="utf-8", errors="ignore").splitlines():
            ln = ln.strip()
            if not ln or ln.startswith("#") or "=" not in ln:
                continue
            k, v = ln.split("=", 1)
            k = k.strip()
            v = v.strip().strip('"').strip("'")
            if (k == "GEMINI_API_KEY" or k.startswith("GEMINI_API_KEY_")) and v and v not in keys:
                keys.append(v)
    return keys


def generate_via_gemini(text: str, out_path: Path, voice: str, model: str, style: str):
    keys = load_gemini_keys()
    if not keys:
        raise RuntimeError("No GEMINI_API_KEY found in environment or parent .env")

    payload = {
        "model": model,
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{
                    "type": "speech_metadata",
                    "style": style,
                }],
            }],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {
            "speech_config": [{"voice": voice}],
        },
    }
    body = json.dumps(payload).encode("utf-8")
    url = "https://generativelanguage.googleapis.com/v1beta/interactions"

    last_err = None
    for idx, key in enumerate(keys):
        req = urllib.request.Request(
            url,
            data=body,
            headers={"x-goog-api-key": key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            print(f"[gemini-tts] Generating speech (model={model}, voice={voice}, key#{idx+1}/{len(keys)}) ...")
            with urllib.request.urlopen(req, timeout=120) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            audio_b64 = None
            for step in data.get("steps", []):
                if step.get("type") == "model_output":
                    for item in step.get("content", []):
                        if item.get("type") == "audio" and item.get("data"):
                            audio_b64 = item["data"]
            if not audio_b64:
                raise RuntimeError(f"Gemini TTS returned no audio block: {str(data)[:300]}")
            raw_wav = out_path.with_suffix(".raw.wav")
            raw_wav.parent.mkdir(parents=True, exist_ok=True)
            raw_wav.write_bytes(base64.b64decode(audio_b64))
            finalize_audio(raw_wav, out_path)
            raw_wav.unlink(missing_ok=True)
            return
        except urllib.error.HTTPError as e:
            err_txt = e.read().decode("utf-8", errors="ignore")[:240]
            last_err = f"HTTP {e.code}: {err_txt}"
            print(f"[gemini-tts] key#{idx+1} failed ({e.code}), trying next key...")
            if e.code in (429, 403, 401, 400):
                continue
            raise
        except Exception as e:
            last_err = str(e)
            continue
    raise RuntimeError(f"All {len(keys)} Gemini API keys failed. Last error: {last_err}")


def finalize_audio(src: Path, dst: Path):
    """Trim leading/trailing dead silence and export clean 48kHz stereo MP3 or WAV."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    af = "silenceremove=start_periods=1:start_silence=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_silence=0.08:start_threshold=-45dB,areverse"
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", af, "-ar", "48000", "-ac", "1"]
    if dst.suffix.lower() == ".mp3":
        cmd += ["-c:a", "libmp3lame", "-b:a", "192k", str(dst)]
    else:
        cmd += ["-c:a", "pcm_s16le", str(dst)]
    subprocess.run(cmd, check=True)


def probe_duration(path: Path) -> float:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)],
        text=True,
    ).strip()
    return float(out)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(line_buffering=True)
    p = argparse.ArgumentParser(description="Altraware Video Studio Voice Bridge")
    p.add_argument("--engine", choices=["voicebox", "gemini", "edge"], default="voicebox")
    p.add_argument("--list-profiles", action="store_true", help="List Voicebox profiles and exit")
    p.add_argument("--port", type=int, default=DEFAULT_VOICEBOX_PORT)
    p.add_argument("--no-auto-start", action="store_true")
    p.add_argument("--profile", help="Voicebox profile name or ID")
    p.add_argument("--kokoro-voice", help="Voicebox Kokoro preset ID (e.g., am_michael, am_adam, bm_george, af_bella)")
    p.add_argument("--vb-engine", help="Voicebox backend engine override (kokoro, chatterbox, qwen, luxtts)")
    p.add_argument("--lang", default="en", help="Language code (en, sw, etc.)")
    p.add_argument("--gemini-model", default="gemini-3.8-flash-tts", help="Gemini TTS model (gemini-3.8-flash-tts or gemini-3.8-flash-lite-tts)")
    p.add_argument("--gemini-voice", default="Kore", help="Gemini TTS voice (e.g., Kore, Aoede, Zephyr, Puck, Charon)")
    p.add_argument("--gemini-style", default="warm, confident, energetic young East African female tech presenter speaking natural Tanzanian Swahili and English clearly", help="Gemini TTS style metadata")
    p.add_argument("--voice", default="sw-TZ-DaudiNeural", help="Edge-TTS voice name")
    p.add_argument("--rate", default="+4%", help="Edge-TTS rate (e.g., +5%%, +0%%)")
    p.add_argument("--pitch", default="+0Hz", help="Edge-TTS pitch")
    p.add_argument("--text", help="Inline narration text")
    p.add_argument("--text-file", help="Path to narration script text file")
    p.add_argument("--out", help="Output audio path (.mp3 or .wav)")
    args = p.parse_args()

    if args.list_profiles:
        base = ensure_voicebox_running(args.port, auto_start=not args.no_auto_start)
        profiles = http_json(f"{base}/profiles")
        print(json.dumps(profiles, indent=2))
        return

    text = args.text
    if args.text_file:
        text = Path(args.text_file).read_text(encoding="utf-8").strip()
    if not text or not args.out:
        p.error("--text or --text-file AND --out are required")

    out_path = Path(args.out).resolve()
    if args.engine == "voicebox":
        generate_via_voicebox(
            text=text,
            out_path=out_path,
            port=args.port,
            profile_name=args.profile,
            kokoro_voice=args.kokoro_voice,
            language=args.lang,
            engine_override=args.vb_engine,
            auto_start=not args.no_auto_start,
        )
    elif args.engine == "gemini":
        generate_via_gemini(
            text=text,
            out_path=out_path,
            voice=args.gemini_voice,
            model=args.gemini_model,
            style=args.gemini_style,
        )
    else:
        generate_via_edge(text=text, out_path=out_path, voice=args.voice, rate=args.rate, pitch=args.pitch)

    dur = probe_duration(out_path)
    frames = round(dur * 30)
    print(f"[ok] Saved: {out_path} | duration={dur:.2f}s | frames@30fps={frames}")


if __name__ == "__main__":
    main()
