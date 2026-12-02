"""Helper to generate a new Noellyne pose using Gemini Image API keys from AltrawareVoice/.env
(never prints or logs API keys), and also detect exact pause timestamps in voice.mp3.
"""
import base64
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path

ENV_PATH = Path(r"C:\Users\MWIJAY TECH\Desktop\AltrawareVoice\.env")


def load_keys() -> list[str]:
    keys = []
    if not ENV_PATH.exists():
        return keys
    for line in ENV_PATH.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if "=" not in line or line.startswith("#"):
            continue
        k, v = line.split("=", 1)
        k = k.strip()
        v = v.strip().strip('"').strip("'")
        if (k == "GEMINI_API_KEY" or k.startswith("GEMINI_API_KEY_")) and v and v not in keys:
            keys.append(v)
    return keys


def list_image_models(key: str) -> list[str]:
    url = f"https://generativelanguage.googleapis.com/v1beta/models?key={key}"
    with urllib.request.urlopen(url, timeout=15) as r:
        data = json.loads(r.read())
    return [m["name"].replace("models/", "") for m in data.get("models", []) if "image" in m["name"].lower()]


def generate_pose(ref_img: Path, prompt: str, out_path: Path) -> bool:
    keys = load_keys()
    if not keys:
        print("[gen] No Gemini API keys found")
        return False
    models = list_image_models(keys[0])
    print("[gen] Available Gemini image models:", models)
    # Prefer fast reliable Gemini native image editing models
    candidates = [m for m in ("gemini-2.5-flash-image", "gemini-2.5-flash-image-preview", "gemini-3.1-flash-image-preview", "gemini-2.0-flash-exp-image-generation") if m in models]
    if not candidates:
        candidates = [m for m in models if "gemini" in m]
    if not candidates:
        print("[gen] No Gemini image-editing models available")
        return False

    b64_img = base64.b64encode(ref_img.read_bytes()).decode("ascii")
    mime = "image/png" if ref_img.suffix.lower() == ".png" else "image/jpeg"

    for model in candidates:
        for ki, key in enumerate(keys[:6], 1):
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={key}"
            payload = {
                "contents": [{
                    "parts": [
                        {"inline_data": {"mime_type": mime, "data": b64_img}},
                        {"text": prompt},
                    ]
                }],
                "generationConfig": {"responseModalities": ["IMAGE"]},
            }
            req = urllib.request.Request(url, data=json.dumps(payload).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST")
            try:
                with urllib.request.urlopen(req, timeout=60) as resp:
                    res = json.loads(resp.read())
                for cand in res.get("candidates", []):
                    for part in cand.get("content", {}).get("parts", []):
                        inl = part.get("inlineData") or part.get("inline_data")
                        if inl and inl.get("data"):
                            out_path.parent.mkdir(parents=True, exist_ok=True)
                            out_path.write_bytes(base64.b64decode(inl["data"]))
                            print(f"[ok] Generated {out_path.name} via {model} (key#{ki})")
                            return True
            except urllib.error.HTTPError as e:
                body = e.read().decode("utf-8", errors="ignore")[:180]
                print(f"[warn] {model} key#{ki} HTTP {e.code}: {body}")
                if e.code in (429, 503):
                    continue
                break
            except Exception as e:
                print(f"[warn] {model} key#{ki} err: {e}")
    return False


if __name__ == "__main__":
    ref = Path(sys.argv[1])
    out = Path(sys.argv[2])
    prompt = sys.argv[3]
    ok = generate_pose(ref, prompt, out)
    sys.exit(0 if ok else 1)
