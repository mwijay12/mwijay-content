"""Playwright frame renderer (python port of studio/kit/tools/render.mjs).
Usage: python render_py.py <outdir> <spec "0-1294"|"1,2,3"> [step] [quality] [workers-note]"""
import functools, http.server, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

WEB = Path("web").resolve()
MIME = {".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg",
        ".ttf": "font/ttf", ".woff2": "font/woff2", ".css": "text/css", ".html": "text/html",
        ".hdr": "application/octet-stream", ".glb": "model/gltf-binary"}

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=str(WEB), **k)
    def guess_type(self, path):
        return MIME.get(Path(path).suffix.lower(), "application/octet-stream")
    def log_message(self, *a):
        pass

def find_chrome():
    """Use whichever Playwright chromium build is actually on disk."""
    import os
    root = Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright"
    for pat in ("chromium-*/chrome-win64/chrome.exe", "chromium-*/chrome-win/chrome.exe"):
        hits = sorted(root.glob(pat), reverse=True)
        if hits:
            return str(hits[0])
    return None


def main():
    outdir = Path(sys.argv[1]); spec = sys.argv[2]
    step = int(sys.argv[3]) if len(sys.argv) > 3 else 1
    qual = float(sys.argv[4]) if len(sys.argv) > 4 else 0.95
    outdir.mkdir(parents=True, exist_ok=True)
    frames = []
    for part in spec.split(","):
        if "-" in part:
            a, b = part.split("-"); frames += list(range(int(a), int(b) + 1, step))
        else:
            frames.append(int(part))

    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Handler))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{srv.server_address[1]}/index.html"

    exe = find_chrome()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=exe, args=["--use-angle=swiftshader",
                                                               "--enable-unsafe-swiftshader",
                                                               "--ignore-gpu-blocklist"])
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        page.on("console", lambda m: print("PAGE", m.text))
        page.on("pageerror", lambda e: print("ERR", e.message))
        page.goto(url)
        page.wait_for_function("window.ready || window.err", timeout=180000)
        if page.evaluate("window.err"):
            print("page error"); sys.exit(1)
        for i, f in enumerate(frames):
            dst = outdir / f"f{f:04d}.jpg"
            if dst.exists():
                continue
            data = page.evaluate("([f,q]) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', q); }", [f, qual])
            dst.write_bytes(__import__("base64").b64decode(data.split(",")[1]))
            if i % 50 == 0:
                print(f"[render] {f} ({i+1}/{len(frames)})", flush=True)
        browser.close()
    srv.shutdown()
    print(f"[render] done {len(frames)} frames -> {outdir}", flush=True)

if __name__ == "__main__":
    main()
