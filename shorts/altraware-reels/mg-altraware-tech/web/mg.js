// Altraware motion-graphics kit v2 — deterministic canvas primitives.
export const W = 1080, H = 1920;
export const C = {
  ink: '#0B1220', ink2: '#141D33', indigo: '#4B5BF5', indigo2: '#2B36A8',
  cyan: '#3AE0D0', lime: '#C9F24E', amber: '#FFB84D', cream: '#F7F3E8',
  paper: '#FFFDF7', slate: '#7C89A8', white: '#FFFFFF', red: '#FF6B5E',
  night: '#060A16',
};
export const F = { head: 'Sora', body: 'Inter', mono: 'JetBrains Mono' };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  out: t => 1 - Math.pow(1 - clamp(t), 3),
  outQ: t => 1 - Math.pow(1 - clamp(t), 5),
  inOut: t => (t = clamp(t)) < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  outBack: t => { t = clamp(t); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  spring: t => { t = clamp(t); return 1 - Math.exp(-7 * t) * Math.cos(9.5 * t); },
};

export function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r); c.closePath();
}
export function box(c, x, y, w, h, r, fill, stroke, lw = 3) {
  rr(c, x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
export function text(c, s, x, y, o = {}) {
  c.save();
  c.font = (o.weight || 700) + ' ' + (o.size || 40) + 'px "' + (o.family || F.head) + '"';
  c.fillStyle = o.color || C.white;
  c.textAlign = o.align || 'center';
  c.textBaseline = o.baseline || 'alphabetic';
  if (o.alpha != null) c.globalAlpha = o.alpha;
  if (o.spacing) c.letterSpacing = o.spacing;
  c.fillText(s, x, y);
  c.restore();
}
export function measure(c, s, o = {}) {
  c.save();
  c.font = (o.weight || 700) + ' ' + (o.size || 40) + 'px "' + (o.family || F.head) + '"';
  if (o.spacing) c.letterSpacing = o.spacing;
  const w = c.measureText(s).width;
  c.restore();
  return w;
}

export function shadow(c, x, y, blur, color) {
  c.save(); c.shadowColor = color; c.shadowBlur = blur; c.shadowOffsetX = x; c.shadowOffsetY = y;
}
export function noShadow(c) { c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetX = 0; c.shadowOffsetY = 0; }

export function bg(c, base, blobs, t) {
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  blobs.forEach((b, i) => {
    const x = b.x + Math.sin(t * b.sp + i) * b.dx;
    const y = b.y + Math.cos(t * b.sp * .8 + i) * b.dy;
    const g = c.createRadialGradient(x, y, 0, x, y, b.r);
    g.addColorStop(0, b.c1); g.addColorStop(1, b.c2);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
  });
}
export function grid(c, alpha, step = 90, color = '#FFFFFF') {
  c.save(); c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = 1.5;
  for (let x = (step - 20); x < W; x += step) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
  for (let y = step; y < H; y += step) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  c.restore();
}
export function ring(c, x, y, r, color, lw) {
  c.beginPath(); c.arc(x, y, Math.max(r, .1), 0, Math.PI * 2);
  c.strokeStyle = color; c.lineWidth = lw; c.stroke();
}
export function dot(c, x, y, r, color) { c.beginPath(); c.arc(x, y, Math.max(r, .1), 0, 7); c.fillStyle = color; c.fill(); }
export function line(c, x1, y1, x2, y2, color, lw, dash) {
  c.save(); c.strokeStyle = color; c.lineWidth = lw; c.lineCap = 'round';
  if (dash) c.setLineDash(dash);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
}
export function arrow(c, x1, y1, x2, y2, color, lw) {
  line(c, x1, y1, x2, y2, color, lw);
  const a = Math.atan2(y2 - y1, x2 - x1);
  c.save(); c.translate(x2, y2); c.rotate(a); c.fillStyle = color;
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-lw * 3.4, -lw * 2.1); c.lineTo(-lw * 3.4, lw * 2.1); c.closePath(); c.fill(); c.restore();
}

// masked line reveal: clip a band and slide the glyphs up into it
export function reveal(c, draw, x, y, w, h, p) {
  if (p <= 0) return;
  const e = ease.outQ(p);
  c.save();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.globalAlpha = Math.min(1, p * 3);
  c.translate(0, (1 - e) * h * 0.92);
  draw();
  c.restore();
}

// word-by-word kinetic line (mask reveal per word)
export function kinetic(c, lines, cx, top, size, lineH, t, o = {}) {
  const delay = o.delay || 0, stagger = o.stagger == null ? .075 : o.stagger, dur = o.dur || .5;
  const accent = o.accent || C.lime, base = o.color || C.white;
  const weight = o.weight || 800, family = o.family || F.head, track = o.track == null ? -.5 : o.track;
  let idx = 0, y = top;
  lines.forEach((ln) => {
    const words = ln.words;
    const widths = words.map(w => measure(c, w.t, { size, weight, family }));
    const space = measure(c, ' ', { size, weight, family }) * .92;
    const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
    let x = (o.left != null ? o.left : cx - total / 2) + (o.dx || 0);
    words.forEach((w, i) => {
      const p = clamp((t - delay - idx * stagger) / dur);
      if (p > 0) {
        reveal(c, () => text(c, w.t, x + widths[i] / 2, y, {
          size, weight, family, color: w.a ? accent : (w.c || base), align: 'center',
        }), x - 24, y - size * 1.02, widths[i] + 48, size * 1.3, p);
      }
      x += widths[i] + space; idx++;
    });
    y += lineH;
  });
}

export function eyebrow(c, s, x, y, color, alpha = .8, size = 24, align = 'left') {
  text(c, s.toUpperCase(), x, y, { size, weight: 500, family: F.mono, color, alpha, spacing: '3.4px', align });
}

export function chip(c, x, y, w, h, label, fill, fg, size = 30) {
  box(c, x - w / 2, y - h / 2, w, h, h / 2, fill, null, 0);
  text(c, label, x, y + size * .35, { size, weight: 600, family: F.body, color: fg });
}

export function sweep(c, t, color = 'rgba(255,255,255,.14)', sp = .26) {
  const x = ((t * sp) % 1.9) * 1500 - 500;
  const g = c.createLinearGradient(x, 0, x + 280, 1920);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, color); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}

export function glow(c, x, y, r, color, a = .35) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color.replace('ALPHA', String(a)));
  g.addColorStop(1, color.replace('ALPHA', '0'));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}

export function vignette(c, a = .34) {
  const g = c.createRadialGradient(540, 880, 420, 540, 960, 1240);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + a + ')');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

export function grain(c, t, a = .05) {
  const n = Math.sin(t * 91.7) * 10000;
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, 'rgba(255,255,255,' + a + ')');
  g.addColorStop(1, 'rgba(0,0,0,' + a + ')');
  c.save();
  c.globalCompositeOperation = 'overlay';
  c.fillStyle = g;
  c.globalAlpha = .5 + .5 * ((n % 1000) / 1000);
  c.fillRect(0, 0, W, H);
  c.restore();
}

// ---------- footage ----------
export const FILM = { fps: 24, n: 192, imgs: [] };

export function loadFilm(imgs) { FILM.imgs = imgs; FILM.n = imgs.length; }

// draws the silk plate; mode 'screen' melts it into the dark, 'normal' keeps the void
export function film(c, t, o = {}) {
  const n = FILM.n, imgs = FILM.imgs;
  if (!n || !imgs[n - 1]) return false;
  const i = ((Math.floor(t * FILM.fps) % n) + n) % n;
  const img = imgs[i];
  if (!img) return false;
  const sc = o.scale == null ? 1 : o.scale;
  const w = W * sc, h = H * sc;
  const x = (W - w) / 2 + (o.dx || 0), y = (H - h) / 2 + (o.dy || 0);
  c.save();
  if (o.alpha != null) c.globalAlpha = o.alpha;
  if (o.mode) c.globalCompositeOperation = o.mode;
  if (o.blur) c.filter = 'blur(' + o.blur + 'px)' + (o.sat ? ' saturate(' + o.sat + ')' : '');
  else if (o.sat) c.filter = 'saturate(' + o.sat + ')';
  c.drawImage(img, x, y, w, h);
  c.filter = 'none';
  c.restore();
  return true;
}
// ---------- generated stills (Flow / Nano Banana) ----------
export const STILLS = {};
export function loadStills(map) { Object.assign(STILLS, map); }

// draws a still to cover the frame (or a rect) with scale + offset
export function still(c, key, o = {}) {
  const img = STILLS[key];
  if (!img) return false;
  const sc = o.scale == null ? 1 : o.scale;
  const w = W * sc, h = H * sc;
  const x = (W - w) / 2 + (o.dx || 0), y = (H - h) / 2 + (o.dy || 0);
  c.save();
  if (o.alpha != null) c.globalAlpha = o.alpha;
  if (o.mode) c.globalCompositeOperation = o.mode;
  if (o.blur) c.filter = 'blur(' + o.blur + 'px)' + (o.sat ? ' saturate(' + o.sat + ')' : '');
  c.drawImage(img, x, y, w, h);
  c.filter = 'none';
  c.restore();
  return true;
}

// draws a transparent cutout centred at (cx,cy) at pixel height h
export function cut(c, key, cx, cy, h, o = {}) {
  const img = STILLS[key];
  if (!img) return false;
  const w = h * img.width / img.height;
  c.save();
  if (o.alpha != null) c.globalAlpha = o.alpha;
  c.translate(cx, cy);
  if (o.rot) c.rotate(o.rot);
  c.scale(o.flip ? -1 : 1, 1);
  if (o.shadow) {
    c.shadowColor = o.shadow;
    c.shadowBlur = o.blur || 60;
    c.shadowOffsetY = o.sy == null ? 36 : o.sy;
    c.shadowOffsetX = o.sx || 0;
  }
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
  return true;
}
