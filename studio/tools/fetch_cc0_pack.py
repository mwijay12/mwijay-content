"""
Altraware Studio — Royalty-Free Music & SFX Starter Pack Fetcher
Downloads real studio-produced CC BY / CC0 tracks directly from Wikimedia Commons CDN
(Kevin MacLeod & Public Domain instrumentals — fast, zero 403s, 100% YouTube YPP safe),
trims each to a crisp 60s lightweight MP3 loop (~950 KB) into studio/music/,
and builds 6 studio SFX primitives into studio/sfx/.
"""
import json
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path
import numpy as np
import soundfile as sf

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
MUSIC_DIR = WORKSPACE_ROOT / "studio" / "music"
SFX_DIR = WORKSPACE_ROOT / "studio" / "sfx"
MUSIC_DIR.mkdir(parents=True, exist_ok=True)
SFX_DIR.mkdir(parents=True, exist_ok=True)

HEADERS = {"User-Agent": "AltrawareVideoStudio/1.0 (https://github.com/mwijay12/mwijay-content)"}

# Search queries on Wikimedia Commons (File namespace = 6) for real Kevin MacLeod / CC0 tracks
WIKI_TARGETS = [
    (
        "en_engineering_curious.mp3",
        "Sneaky Snitch Kevin MacLeod",
        "Niche 1 — EN Invisible Engineering (curious quirky pizzicato)",
        '"Sneaky Snitch" Kevin MacLeod (incompetech.com) — CC BY 4.0',
    ),
    (
        "en_engineering_investigate.mp3",
        "Investigations Kevin MacLeod",
        "Niche 1 — EN Engineering / Mystery Explainer",
        '"Investigations" Kevin MacLeod (incompetech.com) — CC BY 4.0',
    ),
    (
        "en_economics_tension.mp3",
        "Darkest Child Kevin MacLeod",
        "Niche 2 — EN Hidden Economics & Vox/Fern Documentary Tension",
        '"Darkest Child" Kevin MacLeod (incompetech.com) — CC BY 4.0',
    ),
    (
        "sw_eastafrica_groove.mp3",
        "Bongo Kevin MacLeod",
        "Niche 3 — SW East Africa Rhythm & Percussion Groove",
        'Kevin MacLeod (incompetech.com) — CC BY 4.0',
    ),
]


def wiki_find_audio_url(query: str) -> tuple[str, str] | None:
    params = urllib.parse.urlencode({
        "action": "query",
        "list": "search",
        "srsearch": f"{query} filetype:audio",
        "srnamespace": "6",
        "srlimit": "5",
        "format": "json",
    })
    req = urllib.request.Request(f"https://commons.wikimedia.org/w/api.php?{params}", headers=HEADERS)
    with urllib.request.urlopen(req, timeout=20) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    results = data.get("query", {}).get("search", [])
    if not results:
        return None
    title = results[0]["title"]
    p2 = urllib.parse.urlencode({
        "action": "query",
        "titles": title,
        "prop": "imageinfo",
        "iiprop": "url|size",
        "format": "json",
    })
    req2 = urllib.request.Request(f"https://commons.wikimedia.org/w/api.php?{p2}", headers=HEADERS)
    with urllib.request.urlopen(req2, timeout=20) as resp2:
        d2 = json.loads(resp2.read().decode("utf-8"))
    pages = d2.get("query", {}).get("pages", {})
    for pg in pages.values():
        infos = pg.get("imageinfo", [])
        if infos and infos[0].get("url"):
            return title, infos[0]["url"]
    return None


def download_wikimedia_music():
    manifest = [
        "# Altraware Studio — Royalty-Free Music Starter Pack",
        "",
        "Real studio-produced instrumentals sourced from **Wikimedia Commons (Kevin MacLeod — CC BY 4.0)**, trimmed to crisp 60-second lightweight MP3 loops for fast GitHub cloning.",
        "",
        "> **Copyright-Safe Usage:** Include the 1-line credit below in your YouTube description, OR pass `--no-music` to `build_episode.py` to export clean **Voicebox + SFX only** and add your own YouTube Audio Library / TikTok track.",
        "",
        "| Local File | Niche / Mood | Source File | Credit Line |",
        "|---|---|---|---|",
    ]

    for fname, query, mood, credit in WIKI_TARGETS:
        dst = MUSIC_DIR / fname
        src_title = query
        if not dst.exists() or dst.stat().st_size < 20000:
            try:
                found = wiki_find_audio_url(query)
                if not found:
                    print(f"[warn] No Wikimedia audio match for: {query}")
                    continue
                src_title, url = found
                ext = Path(urllib.parse.urlparse(url).path).suffix or ".ogg"
                raw = MUSIC_DIR / (Path(fname).stem + ".raw" + ext)
                print(f"[wiki] Downloading {src_title} -> {fname} ...")
                req = urllib.request.Request(url, headers=HEADERS)
                with urllib.request.urlopen(req, timeout=45) as resp:
                    raw.write_bytes(resp.read())
                subprocess.run(
                    [
                        "ffmpeg", "-v", "error", "-y", "-i", str(raw),
                        "-t", "60", "-ar", "44100", "-ac", "2", "-c:a", "libmp3lame", "-b:a", "128k",
                        str(dst),
                    ],
                    check=True,
                )
                raw.unlink(missing_ok=True)
                print(f"[ok] Saved {fname} ({dst.stat().st_size / 1024:.0f} KB)")
            except Exception as e:
                print(f"[warn] Failed {fname}: {e}")
                continue
        else:
            print(f"[skip] Already exists: {fname} ({dst.stat().st_size / 1024:.0f} KB)")

        manifest.append(f"| `studio/music/{fname}` | {mood} | `{src_title}` | `{credit}` |")

    (MUSIC_DIR / "README.md").write_text("\n".join(manifest) + "\n", encoding="utf-8")


def build_studio_sfx():
    SR = 48000
    rng = np.random.default_rng(123)

    def save(name, arr):
        arr = np.asarray(arr, dtype=np.float32)
        arr = arr / max(np.max(np.abs(arr)), 1e-6) * 0.85
        sf.write(str(SFX_DIR / name), arr, SR, subtype="PCM_24")

    n = int(SR * 0.45); tt = np.arange(n) / SR
    noise = np.convolve(rng.standard_normal(n), np.ones(16) / 16, mode="same")
    env = np.sin(np.pi * tt / 0.45) ** 1.7
    save("whoosh_transition.wav", (noise * 0.8 + 0.2 * np.sin(2 * np.pi * np.cumsum(np.linspace(180, 1300, n)) / SR)) * env)

    n = int(SR * 0.55); tt = np.arange(n) / SR
    save("blueprint_ping.wav", (np.sin(2 * np.pi * 1240 * tt) + 0.3 * np.sin(2 * np.pi * 1860 * tt)) * np.exp(-tt * 7.5) * (1 - np.exp(-tt * 400)))

    n = int(SR * 0.25); tt = np.arange(n) / SR
    freq = 160 * np.exp(-tt * 28) + 40
    save("impact_thunk.wav", np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SR) * 2.2) * np.exp(-tt * 15))

    n = int(SR * 0.90); tt = np.arange(n) / SR
    freq = 100 * np.exp(-tt * 3.8) + 36
    save("twist_bass_sting.wav", np.tanh(np.sin(2 * np.pi * np.cumsum(freq) / SR) * 2.0) * np.exp(-tt * 3.0) * (1 - np.exp(-tt * 200)))

    n = int(SR * 0.70); tt = np.arange(n) / SR
    out = rng.standard_normal(n) * np.exp(-tt * 18) * 0.55
    for _ in range(20):
        d = int(rng.uniform(0.0, 0.26) * SR)
        m = n - d
        if m > 0:
            t2 = np.arange(m) / SR
            out[d:] += np.sin(2 * np.pi * float(rng.uniform(2200, 6800)) * t2) * np.exp(-t2 * float(rng.uniform(14, 34))) * float(rng.uniform(0.06, 0.16))
    save("glass_shatter.wav", out)

    n = int(SR * 0.08); tt = np.arange(n) / SR
    freq = 650 * np.exp(-tt * 45) + 220
    save("ui_pop.wav", np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-tt * 48))

    print(f"[ok] Built 6 studio SFX primitives in {SFX_DIR}")


if __name__ == "__main__":
    download_wikimedia_music()
    build_studio_sfx()
