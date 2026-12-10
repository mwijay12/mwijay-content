from pathlib import Path
p = Path('web/panel.js'); s = p.read_text(encoding='utf-8')
s = s.replace("el.style.fontSize = size + 'px';", "el.style.fontSize = size + 'px';\n        el.style.borderColor = 'rgba(251,191,36,.42)';\n        el.style.background = 'linear-gradient(180deg,rgba(255,248,235,.97),rgba(253,240,219,.97))';\n        el.style.color = '#1d1a17';\n        el.style.boxShadow = '0 22px 60px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.06)';\n        el.style.textShadow = 'none';", 1) if False else s
p.write_text(s, encoding='utf-8')
h = Path('web/index.html'); t = h.read_text(encoding='utf-8')
t = t.replace(" padding:20px 30px;border-radius:24px;background:rgba(5,12,24,.92);\n border:2px solid rgba(148,163,184,.30);box-shadow:0 20px 55px rgba(0,0,0,.5);\n font:900 40px/1.20 'Arial Black','Segoe UI',sans-serif;color:#f8fafc;text-align:center;",
              " padding:20px 30px;border-radius:24px;\n background:linear-gradient(180deg,rgba(252,247,238,.98),rgba(247,236,218,.98));\n border:3px solid #e07a5f;box-shadow:0 24px 60px rgba(0,0,0,.48),0 6px 0 rgba(0,0,0,.10);\n font:900 40px/1.20 'Arial Black','Segoe UI',sans-serif;color:#1c1917;text-align:center;")
t = t.replace('#cap b{color:#fbbf24}', '#cap b{color:#b4530a}')
h.write_text(t, encoding='utf-8')
print('cap style ok' if '#e07a5f' in t else 'MISS')