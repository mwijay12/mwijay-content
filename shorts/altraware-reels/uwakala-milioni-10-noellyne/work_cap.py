from pathlib import Path
p = Path('web/panel.js'); s = p.read_text(encoding='utf-8')
add = r'''
const esc = (s) => String(s).replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
const hl = (s) => esc(s).replace(/((?:TZS|TSh)\s?)?(\d[\d,\.]*)\s?(milioni|elfu)?/gi,
  (m, pre, num, unit) => '<b>' + (pre ? pre : '') + num + (unit ? ' ' + unit : '') + '</b>');
function split2(t) {
  const w = t.split(' ');
  if (t.length <= 34) return [t];
  let best = 1, bestD = 1e9;
  for (let i = 1; i < w.length; i++) {
    const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length);
    if (d < bestD) { bestD = d; best = i; }
  }
  return [w.slice(0, best).join(' '), w.slice(best).join(' ')];
}
export function createCaption(el) {
  let shown = null;
  return {
    show(line) {
      if (!line || !line.text) { el.classList.remove('on'); shown = null; return; }
      if (line !== shown) {
        const lines = split2(line.text);
        const longest = Math.max(...lines.map((l) => l.length));
        const size = longest > 30 ? 33 : longest > 24 ? 36 : 40;
        el.style.fontSize = size + 'px';
        el.innerHTML = lines.map(hl).join('<br>');
        shown = line; void el.offsetWidth;
      }
      el.classList.add('on');
    },
    hide() { if (shown) { el.classList.remove('on'); shown = null; } },
  };
}
'''
p.write_text(s + add, encoding='utf-8')
print('ok')