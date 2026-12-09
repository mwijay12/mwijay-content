// Altraware motion-graphics kit — flat vector primitives on canvas, deterministic.
export const W = 1080, H = 1920;
export const C = {
  ink: '#0B1220', ink2: '#141D33', indigo: '#4B5BF5', indigo2: '#2B36A8',
  cyan: '#3AE0D0', lime: '#C9F24E', amber: '#FFB84D', cream: '#F7F3E8',
  paper: '#FFFDF7', slate: '#7C89A8', white: '#FFFFFF', red: '#FF6B5E',
};
export const F = { head: 'Segoe UI', mono: 'Consolas' };

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = {
  out: t => 1 - Math.pow(1 - clamp(t), 3),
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
  c.font = (o.weight || 800) + ' ' + (o.size || 40) + 'px "' + (o.family || F.head) + '"';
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
  c.font = (o.weight || 800) + ' ' + (o.size || 40) + 'px "' + (o.family || F.head) + '"';
  if (o.spacing) c.letterSpacing = o.spacing;
  const w = c.measureText(s).width;
  c.restore();
  return w;
}

// soft radial background + drifting blobs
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

// word-by-word kinetic line
export function kinetic(c, lines, cx, top, size, lineH, t, o = {}) {
  const delay = o.delay || 0, stagger = o.stagger == null ? .06 : o.stagger, dur = o.dur || .42;
  const accent = o.accent || C.lime, base = o.color || C.white;
  let idx = 0, y = top;
  lines.forEach((ln) => {
    const words = ln.words;
    const widths = words.map(w => measure(c, w.t, { size, weight: o.weight || 800 }));
    const space = measure(c, ' ', { size, weight: o.weight || 800 }) * (o.track || 1.0);
    const total = widths.reduce((a, b) => a + b, 0) + space * (words.length - 1);
    let x = cx - total / 2;
    words.forEach((w, i) => {
      const p = clamp((t - delay - idx * stagger) / dur);
      const e = o.ease === 'back' ? ease.outBack(p) : ease.out(p);
      if (p > 0) {
        c.save();
        c.globalAlpha = Math.min(1, p * 2.2);
        c.translate(x + widths[i] / 2, y - lineH * .34 + (1 - e) * (o.rise == null ? 46 : o.rise));
        c.scale(.86 + .14 * e, .86 + .14 * e);
        text(c, w.t, 0, 0, { size, weight: o.weight || 800, color: w.a ? accent : base, align: 'center', family: o.family });
        c.restore();
      }
      x += widths[i] + space; idx++;
    });
    y += lineH;
  });
}

// small mono eyebrow
export function eyebrow(c, s, x, y, color, alpha = .8, size = 24) {
  text(c, s, x, y, { size, weight: 600, family: F.mono, color, alpha, spacing: '3px' });
}

export function chip(c, x, y, w, h, label, fill, fg, size = 30) {
  box(c, x - w / 2, y - h / 2, w, h, h / 2, fill, null, 0);
  text(c, label, x, y + size * .35, { size, weight: 700, color: fg });
}

export function sweep(c, t, color = 'rgba(255,255,255,.16)', sp = .32) {
  const x = ((t * sp) % 1.7) * 1500 - 400;
  const g = c.createLinearGradient(x, 0, x + 260, 1920);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, color); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
}

export function vignette(c, a = .30) {
  const g = c.createRadialGradient(540, 860, 480, 540, 960, 1220);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + a + ')');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

export function phone(c, x, y, w, h, fill, stroke) {
  box(c, x - w / 2, y - h / 2, w, h, w * .12, fill, stroke, 4);
  box(c, x - w * .28, y - h / 2 + 12, w * .56, 8, 4, 'rgba(0,0,0,.18)', null, 0);
}
export function bars(c, x, y, w, h, vals, color, t, accent) {
  const bw = w / (vals.length * 1.7);
  vals.forEach((v, i) => {
    const p = clamp((t - .1 - i * .07) / .5);
    const bh = h * v * ease.out(p);
    const bx = x + i * (bw * 1.7);
    box(c, bx, y + h - bh, bw, bh, bw * .28, i === vals.length - 1 ? accent : color, null, 0);
  });
}
