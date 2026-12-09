import { W, H } from './mg.js';
import { FPS, TOTAL, SCENES } from './story.js';
import { DRAW } from './scenes.js';

const cv = document.getElementById('cv');
const c = cv.getContext('2d');

window.TOTAL = TOTAL;
window.FPS = FPS;

window.renderFrame = (f) => {
  const t = f / FPS;
  let sc = SCENES[0];
  for (const s of SCENES) if (t >= s.from) sc = s;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, W, H);
  const lt = t - sc.from;
  const z = 1.012 + .028 * Math.min(1, lt / Math.max(.001, sc.to - sc.from));
  c.save();
  c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2);
  DRAW[sc.draw](c, f, lt, sc.to - sc.from);
  c.restore();
};

window.ready = true;
window.err = null;
