"""
Altraware Video Studio — Windows-Native Short Project Scaffolder
Replaces setup.sh cleanly on Windows without requiring bash symlinks or network downloads.

Usage:
  python studio/tools/new_short.py <project_dir>
Example:
  python studio/tools/new_short.py shorts/en-history/eiffel-tower-scam
"""

import argparse
import shutil
import subprocess
from pathlib import Path

WORKSPACE_ROOT = Path(__file__).resolve().parents[2]
STUDIO_KIT_DIR = WORKSPACE_ROOT / "studio" / "kit"
DRIVE_KIT_ROOT = WORKSPACE_ROOT / "drive-download-20261202T120634Z-1-001"
KIT_DIR = STUDIO_KIT_DIR if (STUDIO_KIT_DIR / "engine").exists() else (DRIVE_KIT_ROOT / "cartoon-short-kit" / "cartoon-short-kit")
STUDIO_TOOLS_DIR = WORKSPACE_ROOT / "studio" / "tools"


def scaffold_short(project_dir: Path):
    project_dir = project_dir.resolve()
    for sub in ["web/lib", "work", "stills", "frames", "out"]:
        (project_dir / sub).mkdir(parents=True, exist_ok=True)

    # 1. Copy engine files
    engine_dir = KIT_DIR / "engine"
    for f in list(engine_dir.glob("*.js")) + list(engine_dir.glob("*.html")):
        shutil.copy2(f, project_dir / "web" / f.name)

    # 2. Copy starter story.js & audio.py (to be customized for each episode)
    starter_story = KIT_DIR / "example" / "soldier" / "story.js"
    starter_audio = KIT_DIR / "example" / "soldier" / "audio.py"
    if starter_story.exists():
        shutil.copy2(starter_story, project_dir / "web" / "story.js")
    if starter_audio.exists():
        shutil.copy2(starter_audio, project_dir / "audio.py")

    # 3. Copy render/timing/sheet tools + Windows-native mix, finish, voice, parallel tools
    for pattern in ("*.mjs", "*.py"):
        for f in (KIT_DIR / "tools").glob(pattern):
            shutil.copy2(f, project_dir / f.name)
    for helper in ("mix.py", "finish_video.py", "voice_bridge.py", "render_parallel.mjs"):
        src = STUDIO_TOOLS_DIR / helper
        if src.exists():
            shutil.copy2(src, project_dir / helper)

    # 4. Copy vendored three.module.js
    three_src = (STUDIO_KIT_DIR / "vendor" / "three.module.js") if (STUDIO_KIT_DIR / "vendor" / "three.module.js").exists() else (DRIVE_KIT_ROOT / "three.module.js")
    shutil.copy2(three_src, project_dir / "web" / "lib" / "three.module.js")

    # 5. Strip types from toon.ts using Node 22.6+/24 built-in module.stripTypeScriptTypes
    toon_ts = (STUDIO_KIT_DIR / "vendor" / "toon.ts") if (STUDIO_KIT_DIR / "vendor" / "toon.ts").exists() else (DRIVE_KIT_ROOT / "toon.ts")
    toonbase_js = project_dir / "web" / "toonbase.js"
    node_code = (
        "const m = require('node:module'), fs = require('fs');"
        f"const src = fs.readFileSync({repr(str(toon_ts))}, 'utf8');"
        f"fs.writeFileSync({repr(str(toonbase_js))}, m.stripTypeScriptTypes(src, {{ mode: 'transform' }}));"
    )
    subprocess.run(["node", "-e", node_code], check=True)

    # 6. Concatenate toonbase.js + roman.js -> web/toon.js
    rebuild_toon(project_dir)

    print(f"[ok] Short project ready: {project_dir}")
    print("     Rebuild cast after editing web/roman.js: python studio/tools/new_short.py --rebuild-toon", project_dir)


def rebuild_toon(project_dir: Path):
    base = (project_dir / "web" / "toonbase.js").read_text(encoding="utf-8")
    cast = (project_dir / "web" / "roman.js").read_text(encoding="utf-8")
    (project_dir / "web" / "toon.js").write_text(base + "\n" + cast, encoding="utf-8")


def main():
    p = argparse.ArgumentParser(description="Scaffold a new Altraware Video Studio short project")
    p.add_argument("project_dir", help="Target directory for the new short")
    p.add_argument("--rebuild-toon", action="store_true", help="Only rebuild web/toon.js from toonbase.js + roman.js")
    args = p.parse_args()

    target = Path(args.project_dir)
    if args.rebuild_toon:
        rebuild_toon(target.resolve())
        print(f"[ok] Rebuilt {target / 'web' / 'toon.js'}")
    else:
        scaffold_short(target)


if __name__ == "__main__":
    main()
