import { FPS, TOTAL, SCENES, CAPS } from './story.js';
import { DRAW } from './scenes.js';
const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const cap = document.getElementById('cap');
let lastCap = -1, capEls = [];

function sweep(c, t) {
  const x = ((t * 0.28) % 1.6) * 1080 - 300;
  const g = c.createLinearGradient(x, 0, x + 260, 1920);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,.13)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
}
function vignette(c) {
  const g = c.createRadialGradient(540, 900, 520, 540, 960, 1180);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(10,10,20,.22)');
  c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
}
function setCap(i, f) {
  const c = CAPS[i];
  if (!c) { cap.innerHTML = ''; return; }
  if (i !== lastCap) {
    lastCap = i;
    cap.innerHTML = c.text.split(' ').map(w => '<span>' + w + '</span>').join(' ');
    capEls = Array.from(cap.querySelectorAll('span'));
  }
  const lt = (f - c.a) / FPS;
  const appear = Math.min(1, Math.max(0, lt / 0.22));
  const ease = 1 - Math.pow(1 - appear, 3);
  cap.style.opacity = ease.toFixed(3);
  cap.style.transform = 'translateY(' + (26 * (1 - ease)).toFixed(1) + 'px)';
  const per = 0.045;
  capEls.forEach((el, k) => {
    const a = Math.min(1, Math.max(0, (lt - k * per) / 0.14));
    el.style.opacity = a.toFixed(3);
    el.style.transform = 'translateY(' + (14 * (1 - a)).toFixed(1) + 'px)';
  });
}

window.renderFrame = function (f) {
  f = Math.max(0, Math.min(TOTAL - 1, f | 0));
  const t = f / FPS;
  const sc = SCENES.find(s => f >= s.a && f <= s.b) || SCENES[SCENES.length - 1];
  const dur = (sc.b - sc.a + 1) / FPS;
  const lt = (f - sc.a) / FPS;
  const k = lt / dur;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 1080, 1920);
  ctx.save();
  const zoom = 1.02 + 0.035 * k;
  const dx = 8 * Math.sin(f * 0.02), dy = 6 * Math.cos(f * 0.017);
  ctx.translate(540 + dx, 960 + dy); ctx.scale(zoom, zoom); ctx.translate(-540, -960);
  const draw = DRAW[sc.id];
  if (draw) draw(ctx, f, lt);
  ctx.restore();
  sweep(ctx, t);
  vignette(ctx);
  setCap(CAPS.findIndex(c => f >= c.a && f <= c.b), f);
};

window.TOTAL = TOTAL;
window.ready = true;