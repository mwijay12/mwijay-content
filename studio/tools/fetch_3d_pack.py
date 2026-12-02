"""Fetch & vendor official Three.js r160 3D loaders (GLTFLoader, RGBELoader, RoomEnvironment, BufferGeometryUtils),
a real CC0 1K studio HDRI from Poly Haven, and a free rigged human .glb sample with skeleton + facial morph targets!
"""
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
VENDOR = ROOT / "studio" / "kit" / "vendor"
HDRI_DIR = ROOT / "studio" / "hdri"
MODELS_DIR = ROOT / "studio" / "models"

HDRI_DIR.mkdir(parents=True, exist_ok=True)
MODELS_DIR.mkdir(parents=True, exist_ok=True)


def fetch(url: str, dst: Path) -> bool:
    req = urllib.request.Request(url, headers={"User-Agent": "AltrawareStudio/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            data = r.read()
        dst.write_bytes(data)
        print(f"[ok] {dst.relative_to(ROOT)} ({len(data)/1024:.1f} KB)")
        return True
    except Exception as e:
        print(f"[warn] Failed {url}: {e}")
        return False


def main():
    # 1. Detect vendored Three.js revision
    txt = (VENDOR / "three.module.js").read_text(encoding="utf-8", errors="ignore")[:8000]
    m = re.search(r"REVISION\s*=\s*['\"](\d+)['\"]", txt)
    rev = f"r{m.group(1)}" if m else "r160"
    print(f"[three] Detected revision: {rev}")

    # 2. Vendor Three.js addons cleanly pointing to local ./three.module.js
    addons = {
        "GLTFLoader.js": f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/jsm/loaders/GLTFLoader.js",
        "RGBELoader.js": f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/jsm/loaders/RGBELoader.js",
        "RoomEnvironment.js": f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/jsm/environments/RoomEnvironment.js",
        "BufferGeometryUtils.js": f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/jsm/utils/BufferGeometryUtils.js",
    }
    for name, url in addons.items():
        dst = VENDOR / name
        if fetch(url, dst):
            code = dst.read_text(encoding="utf-8")
            code = code.replace("from 'three'", "from './three.module.js'")
            code = code.replace('from "three"', 'from "./three.module.js"')
            code = code.replace("../utils/BufferGeometryUtils.js", "./BufferGeometryUtils.js")
            dst.write_text(code, encoding="utf-8")

    # 3. Download real CC0 1K Studio HDRI from Poly Haven (CC0 Public Domain)
    fetch("https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/1k/studio_small_09_1k.hdr", HDRI_DIR / "studio_small_09_1k.hdr")

    # 4. Download free Rigged Human GLBs for Zack D. Films & Lip-Sync PoC!
    # Try Ready Player Me public demo rigged human with ARKit + Oculus Visemes first,
    # PLUS official Three.js MIT rigged human Michelle.glb & Xbot.glb as guaranteed fallback!
    rpm_urls = [
        "https://models.readyplayer.me/64bfa15f0e72c63d7c3934a6.glb?morphTargets=ARKit,Oculus+Visemes&textureAtlas=1024",
        "https://models.readyplayer.me/6460d95f9ae10f45bffb2864.glb?morphTargets=ARKit,Oculus+Visemes&textureAtlas=1024",
        "https://models.readyplayer.me/638df693d72bffc6fa17943c.glb?morphTargets=ARKit,Oculus+Visemes&textureAtlas=1024",
    ]
    got_rpm = False
    for u in rpm_urls:
        if fetch(u, MODELS_DIR / "human_rigged_arkit.glb"):
            got_rpm = True
            break
    if not got_rpm:
        print("[info] ReadyPlayerMe sample unavailable; fetching Three.js MIT rigged human Xbot.glb + Michelle.glb")
        fetch(f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/models/gltf/Xbot.glb", MODELS_DIR / "xbot_rigged.glb")
        fetch(f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/models/gltf/Michelle.glb", MODELS_DIR / "michelle_rigged.glb")
    else:
        # Also fetch Xbot.glb (classic Zack D. Films clean mannequin style!)
        fetch(f"https://raw.githubusercontent.com/mrdoob/three.js/{rev}/examples/models/gltf/Xbot.glb", MODELS_DIR / "xbot_rigged.glb")


if __name__ == "__main__":
    main()
