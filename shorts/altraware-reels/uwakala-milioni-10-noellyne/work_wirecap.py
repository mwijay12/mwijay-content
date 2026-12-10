from pathlib import Path
p = Path('web/main.js'); s = p.read_text(encoding='utf-8')
s = s.replace("import { createPanel } from './panel.js';", "import { createPanel, createCaption } from './panel.js';")
s = s.replace("import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, worldAt, noellyneAt, fxAt } from './story.js';",
              "import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, worldAt, noellyneAt, fxAt, lineAt } from './story.js';")
s = s.replace("const PANEL = createPanel(document.getElementById('panel'));",
              "const PANEL = createPanel(document.getElementById('panel'));\nconst CAPTION = createCaption(document.getElementById('cap'));")
s = s.replace("const fxList = fxAt(f, T);", "CAPTION.show(lineAt(f));\n const fxList = fxAt(f, T);")
p.write_text(s, encoding='utf-8')
print('ok' if 'CAPTION.show' in s else 'MISS')