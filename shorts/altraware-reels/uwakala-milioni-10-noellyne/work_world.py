from pathlib import Path
p = Path("web/main.js")
s = p.read_text(encoding="utf-8")

s = s.replace("import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, worldAt, noellyneAt, fxAt } from './story.js';",
"import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, worldAt, noellyneAt, fxAt } from './story.js';\nimport { createPanel } from './panel.js';")

s = s.replace("const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });",
"const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });\nconst PANEL = createPanel(document.getElementById('panel'));")

a = s.index("function worldState(W_, f) {")
b = s.index("const swapForNd = (on) => {")
new = '''function worldState(W_, f) {
 const isDuka = W_.mode === 'duka';
 dukaGroup.visible = isDuka;
 techGroup.visible = !isDuka;

 if (isDuka) {
  dukaGroup.userData.ledgerG.rotation.z = -0.06 + Math.sin(f * 0.08) * 0.03;
  PANEL.hide();
 } else {
  if (W_.screen) PANEL.show(W_.screen, W_.sp ?? 0); else PANEL.hide();
 }
}

'''
s = s[:a] + new + s[b:]
p.write_text(s, encoding="utf-8")
print("patched", len(new))
