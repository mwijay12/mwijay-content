from pathlib import Path
p = Path('web/main.js'); s = p.read_text(encoding='utf-8')
a = s.index(' // Sleek glowing modern presenter podium desk in front of Noellyne')
b = s.index('}\n\n// Floating 3D Showcase Tablet')
new = ''' // Sleek dark presenter podium: solid body + a single hairline accent trim\n add(new THREE.BoxGeometry(3.8, 0.95, 0.68), toon({ color: '#0b1a30' }), 0, 0.48, 0.58, techGroup);\n add(new THREE.BoxGeometry(3.86, 0.05, 0.74), toon({ color: '#16304f' }), 0, 0.965, 0.58, techGroup);\n add(new THREE.BoxGeometry(3.86, 0.012, 0.75), new THREE.MeshBasicMaterial({ color: '#38bdf8' }), 0, 0.995, 0.58, techGroup, { cast: false, ndSkip: true });\n'''
s = s[:a] + new + s[b:]
p.write_text(s, encoding='utf-8')
print('desk ok')