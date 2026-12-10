// Shared drawing primitives for the SIRI 5 v2 kinetic-type engine.
export const W = 1080, H = 1920;
export const cv = document.getElementById('c');
export const ctx = cv.getContext('2d');

export const C = {
  ink: '#f7f2e7',
  dim: 'rgba(247,242,231,0.55)',
  faint: 'rgba(247,242,231,0.24)',
  lime: '#c9f95c',
  red: '#ff3b30',
  amber: '#ffb02e',
  deep: '#04130d',
  panel: 'rgba(6,26,18,0.72)',
};

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a || 1e-6)); return t * t * (3 - 2 * t); };
export const out = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const back = (t) => { const c = 1.70158, u = clamp(t) - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
export const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function text(str, x, y, size, color = C.ink, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 800} ${size}px ${opts.mono ? 'AltraMono' : opts.serif ? 'AltraSerif' : 'AltraSans'}, sans-serif`;
  if (opts.track) ctx.letterSpacing = opts.track + 'px';
  ctx.fillStyle = color;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = 'alphabetic';
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (opts.scale) { ctx.translate(x, y); ctx.scale(opts.scale, opts.scale); ctx.fillText(str, 0, 0); }
  else ctx.fillText(str, x, y);
  ctx.restore();
}

export function measure(str, size, opts = {}) {
  ctx.save();
  ctx.font = `${opts.weight || 800} ${size}px ${opts.mono ? 'AltraMono' : opts.serif ? 'AltraSerif' : 'AltraSans'}, sans-serif`;
  if (opts.track) ctx.letterSpacing = opts.track + 'px';
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

// shrink-to-fit: largest size <= size whose text fits maxW
export function fit(str, maxW, size, opts = {}) {
  let s = size;
  while (s > 28 && measure(str, s, opts) > maxW) s -= 2;
  return s;
}

// two-line headline, both lines share one size (as in the reference comps)
export function fitLines(lines, cx, y, maxW, size, lineH = 1.02, opts = {}) {
  let s = size;
  while (s > 30 && Math.max(...lines.map((l) => measure(l, s, opts))) > maxW) s -= 2;
  lines.forEach((l, i) => text(l, cx, y + i * s * lineH, s, opts.color || C.ink, { ...opts, align: opts.align || 'center' }));
  return s;
}

export function wrap(str, maxW, size, opts = {}) {
  const words = str.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (measure(t, size, opts) > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

export function roundRect(x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function pill(label, cx, cy, size, bg, fg, opts = {}) {
  const w = measure(label, size, { mono: true, weight: 700, track: opts.track ?? 3 }) + size * 2.4;
  const h = size * 2.1;
  roundRect(cx - w / 2, cy - h / 2, w, h, h / 2, bg);
  text(label, cx, cy + size * 0.36, size, fg, { mono: true, weight: 700, align: 'center', track: opts.track ?? 3 });
  return w;
}

// ---------- background ----------
let grain = null;
function makeGrain() {
  const g = document.createElement('canvas');
  g.width = g.height = 200;
  const gx = g.getContext('2d');
  const im = gx.createImageData(200, 200);
  for (let i = 0; i < 200 * 200; i++) {
    const v = 128 + (hash(i * 0.37) - 0.5) * 90;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v;
    im.data[i * 4 + 3] = 14;
  }
  gx.putImageData(im, 0, 0);
  return ctx.createPattern(g, 'repeat');
}

export function backdrop(sec, f, img) {
  const g = ctx.createLinearGradient(0, 0, W * 0.62, H);
  g.addColorStop(0, sec.bg0);
  g.addColorStop(0.55, sec.bg1);
  g.addColorStop(1, sec.bg2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  if (img && img.ok) {
    // slow push-in on the generated plate so stills never look static
    const d = Math.max(1, sec.b - sec.a);
    const t = (f - sec.a) / d;
    const sc = 1.06 + 0.1 * t;
    const w = img.el.naturalWidth, h = img.el.naturalHeight;
    const cover = Math.max(W / w, H / h) * sc;
    const dw = w * cover, dh = h * cover;
    ctx.save();
    ctx.globalAlpha = img.alpha ?? 0.5;
    ctx.drawImage(img.el, (W - dw) / 2, (H - dh) / 2 - (sec.dy || 0) * cover, dw, dh);
    ctx.restore();
    const vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(4,17,12,0.86)');
    vg.addColorStop(0.42, 'rgba(4,17,12,0.55)');
    vg.addColorStop(0.75, 'rgba(4,17,12,0.82)');
    vg.addColorStop(1, 'rgba(4,17,12,0.96)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
  }

  // breathing accent glow
  const cx = W * (0.5 + 0.12 * Math.sin(f * 0.008 + sec.ph));
  const cy = H * (0.42 + 0.05 * Math.cos(f * 0.006 + sec.ph));
  const rg = ctx.createRadialGradient(cx, cy, 40, cx, cy, 760);
  rg.addColorStop(0, sec.glow);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);

  // light sweep every frame keeps long holds alive
  const sx = ((f * 8) % (W + 1200)) - 600;
  const sw = ctx.createLinearGradient(sx - 340, 0, sx + 340, 720);
  sw.addColorStop(0, 'rgba(255,255,255,0)');
  sw.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  sw.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sw;
  ctx.fillRect(0, 0, W, H);

  if (!grain) grain = makeGrain();
  ctx.fillStyle = grain;
  ctx.fillRect(0, 0, W, H);
}

export function chrome(sec, f, total) {
  text('AL TRAWARE', 72, 118, 20, C.dim, { mono: true, weight: 700, track: 6 });
  if (sec.num) text(sec.num, W - 72, 118, 20, C.lime, { mono: true, weight: 700, track: 3, align: 'right' });
  ctx.fillStyle = 'rgba(247,242,231,0.16)';
  ctx.fillRect(72, 152, W - 144, 2);
  ctx.fillStyle = C.lime;
  ctx.fillRect(72, 152, (W - 144) * clamp(f / total), 3);
}

export function caption(lines, f, a, b) {
  if (f < a || f >= b || !lines.length) return;
  const inT = smooth(a, a + 5, f);
  const outT = 1 - smooth(b - 5, b, f);
  const alpha = Math.min(inT, outT);
  if (alpha <= 0.01) return;
  let size = 50;
  const opts = { weight: 800 };
  let ls = lines;
  while (size > 34 && Math.max(...ls.map((l) => measure(l, size, opts))) > W - 220) size -= 2;
  ls = [].concat(...lines.map((l) => (measure(l, size, opts) > W - 220 ? wrap(l, W - 220, size, opts) : [l])));
  const lh = size * 1.24;
  const wide = Math.max(...ls.map((l) => measure(l, size, opts)));
  const padX = 54, padY = 30;
  const bw = wide + padX * 2;
  const bh = ls.length * lh + padY * 2 - (lh - size);
  const bx = (W - bw) / 2;
  const by = 1656 - bh;
  ctx.save();
  ctx.globalAlpha = alpha;
  roundRect(bx, by, bw, bh, 26, 'rgba(3,14,10,0.88)');
  ctx.strokeStyle = 'rgba(201,249,92,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 26);
  ctx.stroke();
  ls.forEach((l, i) => text(l, W / 2, by + padY + size + i * lh, size, C.ink, { ...opts, align: 'center' }));
  ctx.restore();
}
