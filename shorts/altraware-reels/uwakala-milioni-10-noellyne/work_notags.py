from pathlib import Path
p = Path('web/main.js'); s = p.read_text(encoding='utf-8')
a = s.index('const fxList = fxAt(f, T);')
b = s.index('sky.position.copy(camera.position);')
new = '''const fxList = fxAt(f, T);\n cards.forEach((c) => { c.mesh.visible = false; });\n // tag cards retired: all on-screen text now lives in the crisp DOM panel\n void fxList;\n\n'''
s = s[:a] + new + s[b:]
p.write_text(s, encoding='utf-8')
print('ok')