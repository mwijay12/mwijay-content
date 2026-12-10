from pathlib import Path
p = Path('make_story.py'); s = p.read_text(encoding='utf-8')
addition = '''
texts = [l.strip() for l in Path('script.txt').read_text(encoding='utf-8').splitlines() if l.strip()]
assert len(texts) == 16, len(texts)
o.append('// VO captions - one line per spoken beat (silent number beat has no caption)')
o.append('export const LINES = [')
for i, b in enumerate(B):
    if lines[i].get('silent'):
        o.append(f" {{ a: {cuts[i]}, b: {cuts[i+1]}, text: null }},")
    else:
        o.append(f" {{ a: {cuts[i]}, b: {cuts[i+1]}, text: {j(texts[i])} }},")
o.append('];')
o.append('export const lineAt = (f) => LINES.find((l) => f >= l.a && f <= l.b) || null;')
o.append('')
Path('web/story.js').write_text(chr(10).join(o) + chr(10), encoding='utf-8')
'''
marker = 'Path("web/story.js").write_text("\\n".join(o) + "\\n", encoding="utf-8")'
assert marker in s
s = s.replace(marker, addition.strip(chr(10)))
p.write_text(s, encoding='utf-8')
print('ok')