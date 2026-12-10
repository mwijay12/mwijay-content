from pathlib import Path
p = Path('web/panel.js'); s = p.read_text(encoding='utf-8')
s = s.replace("if (k !== kind) { kind = k; el.style.borderColor = d.accent; el.innerHTML = d.html; }",
              "if (k !== kind) { kind = k; el.style.borderColor = d.accent; el.innerHTML = d.html; el.classList.add('on'); void el.offsetWidth; }")
s = s.replace("      if (k !== kind) { kind = k; el.style.borderColor = d.accent; el.innerHTML = d.html; }",
              "      if (k !== kind) { kind = k; el.style.borderColor = d.accent; el.innerHTML = d.html; el.classList.add('on'); void el.offsetWidth; }")
p.write_text(s, encoding='utf-8')
print('pop' if 'void el.offsetWidth' in s else 'MISS')