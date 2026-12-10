from pathlib import Path
p = Path('web/main.js'); s = p.read_text(encoding='utf-8')
a = s.index(' // Framed shop nameboard above the shelves')
b = s.index('sign.renderOrder = 2;')
b = s.index('\n', b) + 1
if s[b:].startswith(' }'): b += 2
if s[b:].startswith('\n'): b += 1
s = s[:a] + s[b:]
p.write_text(s, encoding='utf-8')
print('removed', b - a)