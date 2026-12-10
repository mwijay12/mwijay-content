import pathlib, re, urllib.request

BASE = pathlib.Path(__file__).parent
FONTS = BASE / "web" / "assets" / "fonts"
FONTS.mkdir(parents=True, exist_ok=True)

css = (BASE / "work" / "fonts_raw.css").read_text(encoding="utf-8")
urls = sorted(set(re.findall(r"https://fonts\.gstatic\.com/[^)]+", css)))
print("files", len(urls))

UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36"}
for u in urls:
    name = u.rsplit("/", 1)[-1]
    dest = FONTS / name
    if dest.exists():
        continue
    req = urllib.request.Request(u, headers=UA)
    data = urllib.request.urlopen(req, timeout=30).read()
    dest.write_bytes(data)

for u in urls:
    css = css.replace(u, "./" + u.rsplit("/", 1)[-1])

(FONTS / "fonts.css").write_text(css, encoding="utf-8")
print("wrote fonts.css", len(css), "bytes;", len(list(FONTS.glob('*.woff2'))), "woff2")
