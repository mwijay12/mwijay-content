from pathlib import Path
p = Path('web/main.js'); s = p.read_text(encoding='utf-8')
old = " add(new THREE.BoxGeometry(3.86, 0.012, 0.75), new THREE.MeshBasicMaterial({ color: '#38bdf8' }), 0, 0.995, 0.58, techGroup, { cast: false, ndSkip: true });"
new = " add(new THREE.BoxGeometry(3.86, 0.07, 0.03), new THREE.MeshBasicMaterial({ color: '#38bdf8' }), 0, 0.962, 0.951, techGroup, { cast: false, ndSkip: true });\n add(new THREE.BoxGeometry(3.4, 0.30, 0.03), toon({ color: '#132a49' }), 0, 0.74, 0.932, techGroup, { cast: false });"
assert old in s
s = s.replace(old, new)
p.write_text(s, encoding='utf-8')
print('edge ok')