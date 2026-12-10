from pathlib import Path
p = Path('web/story.js'); s = p.read_text(encoding='utf-8')
old = " for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 6) c.flash = Math.max(c.flash, (1 - d / 6) * (k.a > 0.026 ? 0.8 : 0.45)); }"
new = " for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 4) c.flash = Math.max(c.flash, (1 - d / 4) * (k.a > 0.026 ? 0.26 : 0.14)); }"
assert old in s
s = s.replace(old, new)
p.write_text(s, encoding='utf-8')
print('flash ok')