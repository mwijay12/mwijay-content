from pathlib import Path
p = Path('web/panel.js'); s = p.read_text(encoding='utf-8')
old = '''    update(p) {
      const aF = document.getElementById('aF');
      if (aF) aF.style.width = pct(p);
    },'''
new = '''    update(p) {
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.style.width = pct(v); };
      set('aF', p);
      set('aS', 0.02 * p);
      set('bF', 0.4 * p);
      set('bS', 0.6 * p);
    },'''
assert old in s
s = s.replace(old, new)
p.write_text(s, encoding='utf-8')
print('split ok')