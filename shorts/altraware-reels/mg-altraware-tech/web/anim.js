import { W, H, grain, loadFilm, loadStills, FILM } from './mg.js';
import { FPS, TOTAL, SCENES } from './story.js';
import { DRAW } from './scenes.js';

const cv = document.getElementById('cv');
const c = cv.getContext('2d');

const mk = () => {
  const el = document.createElement('canvas');
  el.width = W; el.height = H;
  return el.getContext('2d');
};
const bufA = mk(), bufB = mk();

window.TOTAL = TOTAL;
window.FPS = FPS;
window.err = null;

const FADE = 0.24; // crossfade seconds

function renderScene(ctx, idx, f, lt, span) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
  const z = 1.004 + .016 * Math.min(1, lt / Math.max(.001, span));
  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  DRAW[SCENES[idx].draw](ctx, f, lt, span);
  ctx.restore();
}

window.renderFrame = (f) => {
  const t = f / FPS;
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].from) i = k;
  const sc = SCENES[i];
  const lt = t - sc.from;
  const span = sc.to - sc.from;

  if (i > 0 && lt < FADE) {
    const prev = SCENES[i - 1];
    const pLt = (prev.to - prev.from) - 0.0001;
    renderScene(bufA, i - 1, Math.round(prev.to * FPS) - 1, pLt, prev.to - prev.from);
    renderScene(bufB, i, f, lt, span);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    c.drawImage(bufA.canvas, 0, 0);
    c.globalAlpha = .12 + .88 * (lt / FADE);
    c.drawImage(bufB.canvas, 0, 0);
    c.globalAlpha = 1;
  } else {
    renderScene(c, i, f, lt, span);
  }
  grain(c, t, .045);
};

// preload footage + wait for webfonts, then flag ready
const imgs = [];
const loads = [];
for (let n = 1; n <= 192; n++) {
  const im = new Image();
  loads.push(new Promise(res => {
    im.onload = () => { imgs[n - 1] = im; res(true); };
    im.onerror = () => res(false);
  }));
  im.src = './assets/silk/f' + String(n).padStart(3, '0') + '.jpg';
}

const stillSrc = { arch: 'arch.jpg', liquid: 'liquid.jpg', phone: 'phone.png', card: 'card.png', logo: 'logo.png', logo_white: 'logo_white.png', logo_lime: 'logo_lime.png',
  cream: 'cream.jpg', studio: 'studio.jpg', mesh: 'mesh.jpg', glass: 'glass.jpg',
  disorder: 'disorder.jpg', phone_crack: 'phone_crack.jpg', ledger: 'ledger.jpg',
  s_papers: 'sprites/s_papers.png', s_calc: 'sprites/s_calc.png', s_book: 'sprites/s_book.png', s_pencil: 'sprites/s_pencil.png' };
const stills = {};
const stillLoads = Object.entries(stillSrc).map(([k, f]) => new Promise(res => {
  const im = new Image();
  im.onload = () => { stills[k] = im; res(true); };
  im.onerror = () => res(false);
  im.src = './assets/img/' + f;
}));

Promise.all([
  Promise.all(loads),
  Promise.all(stillLoads),
  (async () => {
    if (!document.fonts) return;
    await Promise.all([
      document.fonts.load('700 92px Sora'), document.fonts.load('600 40px Sora'),
      document.fonts.load('500 42px Inter'), document.fonts.load('400 28px Inter'),
      document.fonts.load('500 22px "JetBrains Mono"'),
    ]).catch(() => {});
    await document.fonts.ready;
  })(),
]).then(() => {
  loadFilm(imgs);
  loadStills(stills);
  window.ready = true;
  window.assets = { frames: imgs.filter(Boolean).length, fonts: document.fonts ? document.fonts.size : 0 };
}).catch(e => { window.err = String(e); window.ready = true; });