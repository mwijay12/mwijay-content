export const W = 1080, H = 1920;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const easeOutBack = (t, s = 1.7) => { t = clamp(t); const c3 = s + 1; return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2); };
export const easeInOut = (t) => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

export const C = {
  paper: '#F4F0E6', paper2: '#EDE7D8', card: '#FFFDF8', ink: '#0B1220', ink2: '#1E293B',
  muted: '#5B6474', faint: '#9AA3B2', line: 'rgba(11,18,32,0.10)', lime: '#C9F24E', limeDeep: '#9CCB22',
  indigo: '#4B5BF5', indigoBg: '#E4E7FE', green: '#16A34A', greenBg: '#DCFCE7', greenInk: '#15803D',
  red: '#E23D3D', redBg: '#FEE2E2', redInk: '#B91C1C', amber: '#F59E0B', amberBg: '#FEF3C7', amberInk: '#92400E',
  night: '#0B1220', night2: '#141D31', cream: '#F7F3E8', violet: '#7C3AED', violetBg: '#EDE9FE', cyan: '#0EA5E9', cyanBg: '#E0F2FE',
};

export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export function card(g, x, y, w, h, o = {}) {
  const r = o.r ?? 28;
  g.save();
  if (o.shadow !== false) {
    g.shadowColor = o.shadowCol || 'rgba(11,18,32,0.16)';
    g.shadowBlur = o.blur ?? 34; g.shadowOffsetY = o.sy ?? 14; g.shadowOffsetX = 0;
  }
  g.fillStyle = o.fill || C.card; rr(g, x, y, w, h, r); g.fill();
  g.restore();
  if (o.stroke !== false) { g.strokeStyle = o.stroke || C.line; g.lineWidth = o.lw ?? 2.5; rr(g, x, y, w, h, r); g.stroke(); }
}

export function T(g, s, x, y, font, col, align = 'left', maxW = 0, ls = 0) {
  g.save(); g.font = font; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (ls) { try { g.letterSpacing = ls + 'px'; } catch (e) { /* older engines */ } }
  if (maxW > 0) g.fillText(s, x, y, maxW); else g.fillText(s, x, y);
  g.restore();
}

export function measurePill(g, label, o = {}) {
  g.save(); g.font = o.font || '700 22px "Inter", sans-serif';
  const w = g.measureText(label).width + (o.padX ?? 22) * 2 + (o.dot ? 24 : 0);
  g.restore(); return w;
}

export function pill(g, label, x, y, o = {}) {
  const font = o.font || '700 22px "Inter", sans-serif';
  g.save(); g.font = font;
  const padX = o.padX ?? 22, h = o.h ?? 50;
  const w = o.w ?? measurePill(g, label, o);
  const r = o.r ?? h / 2;
  g.fillStyle = o.bg ?? C.lime; rr(g, x, y, w, h, r); g.fill();
  if (o.stroke) { g.strokeStyle = o.stroke; g.lineWidth = o.lw ?? 2.5; rr(g, x, y, w, h, r); g.stroke(); }
  g.fillStyle = o.fg ?? C.ink; g.textBaseline = 'middle'; g.textAlign = 'left';
  let tx = x + padX;
  if (o.dot) { g.beginPath(); g.arc(x + padX + 5, y + h / 2, 5.5, 0, Math.PI * 2); g.fill(); tx += 24; }
  g.fillText(label, tx, y + h / 2 + 1.5);
  g.restore();
  return w;
}

export function pillC(g, label, cx, y, o = {}) {
  const w = o.w ?? measurePill(g, label, o);
  return pill(g, label, cx - w / 2, y, { ...o, w });
}

export function line(g, x1, y1, x2, y2, col, lw = 3, cap = 'round') {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = cap;
  g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); g.restore();
}

export function iconTile(g, cx, cy, s, bg, drawFn) {
  g.save(); g.fillStyle = bg; rr(g, cx - s / 2, cy - s / 2, s, s, s * 0.28); g.fill();
  g.restore();
  drawFn(g, cx, cy, s * 0.52);
}

export function iconGlobe(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy, s * 0.46, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.ellipse(cx, cy, s * 0.20, s * 0.46, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.46, cy); g.lineTo(cx + s * 0.46, cy); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.36, cy - s * 0.24); g.lineTo(cx + s * 0.36, cy - s * 0.24); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.36, cy + s * 0.24); g.lineTo(cx + s * 0.36, cy + s * 0.24); g.stroke();
  g.restore();
}

export function iconKey(g, cx, cy, s, col, lw = 3.4) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.arc(cx - s * 0.16, cy - s * 0.08, s * 0.22, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.03, cy + s * 0.07); g.lineTo(cx + s * 0.42, cy + s * 0.42); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.24, cy + s * 0.26); g.lineTo(cx + s * 0.36, cy + s * 0.14); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.34, cy + s * 0.36); g.lineTo(cx + s * 0.45, cy + s * 0.25); g.stroke();
  g.restore();
}

export function iconDb(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round';
  const rx = s * 0.38, ry = s * 0.14;
  g.beginPath(); g.ellipse(cx, cy - s * 0.28, rx, ry, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx - rx, cy - s * 0.28); g.lineTo(cx - rx, cy + s * 0.28); g.stroke();
  g.beginPath(); g.moveTo(cx + rx, cy - s * 0.28); g.lineTo(cx + rx, cy + s * 0.28); g.stroke();
  g.beginPath(); g.ellipse(cx, cy + s * 0.28, rx, ry, 0, 0, Math.PI); g.stroke();
  g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); g.stroke();
  g.restore();
}

export function iconPay(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round';
  rr(g, cx - s * 0.46, cy - s * 0.30, s * 0.92, s * 0.60, s * 0.12); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.46, cy - s * 0.08); g.lineTo(cx + s * 0.46, cy - s * 0.08); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.24, cy + s * 0.12); g.lineTo(cx + s * 0.02, cy + s * 0.12); g.stroke();
  g.restore();
}

export function iconLockOpen(g, cx, cy, s, col, lw = 3.4) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  rr(g, cx - s * 0.34, cy - s * 0.06, s * 0.68, s * 0.52, s * 0.10); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.18, cy - s * 0.06); g.lineTo(cx - s * 0.18, cy - s * 0.28); g.arc(cx + s * 0.02, cy - s * 0.28, s * 0.20, Math.PI, 0); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy + s * 0.18, s * 0.065, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function iconChat(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
  rr(g, cx - s * 0.44, cy - s * 0.38, s * 0.88, s * 0.62, s * 0.16); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.20, cy + s * 0.24); g.lineTo(cx - s * 0.26, cy + s * 0.46); g.lineTo(cx + s * 0.02, cy + s * 0.24); g.stroke();
  g.fillStyle = col;
  for (const dx of [-0.20, 0, 0.20]) { g.beginPath(); g.arc(cx + dx * s, cy - s * 0.07, s * 0.055, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

export function iconStar(g, cx, cy, r, fill, stroke, lw = 4) {
  g.save();
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5;
    const rad = i % 2 === 0 ? r : r * 0.46;
    const x = cx + Math.cos(a) * rad, y = cy + Math.sin(a) * rad;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke(); }
  g.restore();
}

export function iconBookmark(g, cx, cy, s, fill, stroke, lw = 4, filled = true) {
  g.save();
  g.beginPath();
  g.moveTo(cx - s * 0.32, cy - s * 0.44);
  g.lineTo(cx + s * 0.32, cy - s * 0.44);
  g.quadraticCurveTo(cx + s * 0.40, cy - s * 0.44, cx + s * 0.40, cy - s * 0.34);
  g.lineTo(cx + s * 0.40, cy + s * 0.44);
  g.lineTo(cx, cy + s * 0.18);
  g.lineTo(cx - s * 0.40, cy + s * 0.44);
  g.lineTo(cx - s * 0.40, cy - s * 0.34);
  g.quadraticCurveTo(cx - s * 0.40, cy - s * 0.44, cx - s * 0.32, cy - s * 0.44);
  g.closePath();
  if (filled) { g.fillStyle = fill; g.fill(); }
  g.strokeStyle = stroke; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke();
  g.restore();
}

export function iconPlay(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col; g.beginPath();
  g.moveTo(cx - s * 0.26, cy - s * 0.36); g.lineTo(cx + s * 0.38, cy); g.lineTo(cx - s * 0.26, cy + s * 0.36);
  g.closePath(); g.fill(); g.restore();
}

export function iconPin(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round';
  g.beginPath(); g.arc(cx, cy - s * 0.12, s * 0.28, Math.PI * 0.85, Math.PI * 0.15, false);
  g.lineTo(cx, cy + s * 0.46); g.closePath(); g.stroke();
  g.beginPath(); g.arc(cx, cy - s * 0.12, s * 0.09, 0, Math.PI * 2); g.stroke();
  g.restore();
}

export function iconAlert(g, cx, cy, s, col, lw = 3.4) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx, cy - s * 0.44); g.lineTo(cx + s * 0.48, cy + s * 0.38); g.lineTo(cx - s * 0.48, cy + s * 0.38); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(cx, cy - s * 0.14); g.lineTo(cx, cy + s * 0.10); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy + s * 0.24, s * 0.045, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function iconCheck(g, cx, cy, s, col, lw = 4.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.32, cy + s * 0.02); g.lineTo(cx - s * 0.08, cy + s * 0.26); g.lineTo(cx + s * 0.36, cy - s * 0.26); g.stroke();
  g.restore();
}

export function iconCross(g, cx, cy, s, col, lw = 4.5) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.3, cy - s * 0.3); g.lineTo(cx + s * 0.3, cy + s * 0.3);
  g.moveTo(cx + s * 0.3, cy - s * 0.3); g.lineTo(cx - s * 0.3, cy + s * 0.3); g.stroke();
  g.restore();
}

const GH_PATH = new Path2D("M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z");

export function ghMark(g, cx, cy, s, col) {
  g.save(); g.translate(cx - s / 2, cy - s / 2); g.scale(s / 16, s / 16);
  g.fillStyle = col; g.fill(GH_PATH); g.restore();
}

export function caret(g, x, y, s, col) {
  g.save(); g.fillStyle = col; g.strokeStyle = C.card; g.lineWidth = 4; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(x, y); g.lineTo(x + s, y + s * 0.34); g.lineTo(x + s * 0.32, y + s * 0.46); g.lineTo(x + s * 0.12, y + s * 0.86);
  g.closePath(); g.stroke(); g.fill(); g.restore();
}

export function partsText(g, parts, x, y, font, col, opts = {}) {
  g.save(); g.font = font; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  let cx = x;
  for (const p of parts) {
    const w = g.measureText(p.t).width;
    if (p.hl) {
      const hp = opts.hlP ?? 1;
      if (hp > 0) {
        g.save(); g.fillStyle = p.hl;
        const padX = opts.padX ?? 12, hh = opts.hlH ?? 78;
        rr(g, cx - padX, y - hh, (w + padX * 2) * hp, hh, opts.hlR ?? 16); g.fill();
        g.restore();
      }
    }
    g.fillStyle = p.col || col;
    g.fillText(p.t, cx, y);
    if (p.strike) {
      g.save(); g.strokeStyle = p.strike; g.lineWidth = opts.strikeLw ?? 7; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx - 4, y - 26); g.lineTo(cx - 4 + (w + 8) * (opts.strikeP ?? 1), y - 26); g.stroke(); g.restore();
    }
    cx += w;
  }
  g.restore();
  return cx;
}

export function partsWidth(g, parts, font) {
  g.save(); g.font = font; let w = 0;
  for (const p of parts) w += g.measureText(p.t).width;
  g.restore(); return w;
}

export function popAt(g, p, cx, cy, fn, s = 1.8, dy = 0) {
  if (p <= 0) return;
  const k = Math.max(0.001, easeOutBack(p, s));
  g.save(); g.globalAlpha *= clamp(p * 3.2);
  g.translate(cx, cy + dy * (1 - clamp(p))); g.scale(k, k); g.translate(-cx, -cy);
  fn(); g.restore();
}

export function eyebrow(g, label, y, o = {}) {
  const x = o.x ?? 64;
  return pill(g, label, x, y, { bg: o.bg ?? C.ink, fg: o.fg ?? C.lime, dot: o.dot ?? true, dotCol: o.dotCol, font: '700 21px "JetBrains Mono", monospace', padX: 24, h: 50, r: 25, stroke: o.stroke, lw: 2.5 });
}

export function iconShare(g, cx, cy, s, col, lw = 3.4) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx, cy + s * 0.10); g.lineTo(cx, cy - s * 0.44); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.24, cy - s * 0.18); g.lineTo(cx, cy - s * 0.44); g.lineTo(cx + s * 0.24, cy - s * 0.18); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.42, cy + s * 0.02); g.lineTo(cx - s * 0.42, cy + s * 0.40); g.lineTo(cx + s * 0.42, cy + s * 0.40); g.lineTo(cx + s * 0.42, cy + s * 0.02); g.stroke();
  g.restore();
}

export function iconCamera(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
  rr(g, cx - s * 0.44, cy - s * 0.26, s * 0.88, s * 0.60, s * 0.14); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.20, cy - s * 0.26); g.lineTo(cx - s * 0.14, cy - s * 0.42); g.lineTo(cx + s * 0.14, cy - s * 0.42); g.lineTo(cx + s * 0.20, cy - s * 0.26); g.stroke();
  g.beginPath(); g.arc(cx, cy + s * 0.05, s * 0.16, 0, Math.PI * 2); g.stroke();
  g.restore();
}

export function iconMusicNote(g, cx, cy, s, col) {
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = 3.4; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.12, cy + s * 0.28); g.lineTo(cx - s * 0.12, cy - s * 0.38); g.lineTo(cx + s * 0.34, cy - s * 0.46); g.lineTo(cx + s * 0.34, cy + s * 0.16); g.stroke();
  g.beginPath(); g.ellipse(cx - s * 0.26, cy + s * 0.30, s * 0.15, s * 0.11, -0.35, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(cx + s * 0.20, cy + s * 0.18, s * 0.15, s * 0.11, -0.35, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function iconHeart(g, cx, cy, s, col, lw = 2.6) {
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
  const t = s * 0.42, sy = cy + s * 0.06;
  g.beginPath();
  g.moveTo(cx, sy + t * 0.72);
  g.bezierCurveTo(cx - t * 1.35, cy - t * 0.25, cx - t * 0.62, cy - t * 1.05, cx, cy - t * 0.34);
  g.bezierCurveTo(cx + t * 0.62, cy - t * 1.05, cx + t * 1.35, cy - t * 0.25, cx, sy + t * 0.72);
  g.closePath(); g.fill();
  g.restore();
}

export function iconLock(g, cx, cy, s, col, lw = 3.3) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  rr(g, cx - s * 0.34, cy - s * 0.04, s * 0.68, s * 0.48, s * 0.10); g.stroke();
  g.beginPath(); g.arc(cx, cy - s * 0.08, s * 0.21, Math.PI, 0); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy + s * 0.18, s * 0.065, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function iconArrowsRotate(g, cx, cy, s, col, lw = 3.4) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  const r = s * 0.34;
  g.beginPath(); g.arc(cx, cy, r, -Math.PI * 0.72, Math.PI * 0.22); g.stroke();
  g.beginPath(); g.moveTo(cx + r * 0.96, cy - r * 0.42); g.lineTo(cx + r * 0.78, cy - r * 0.02); g.lineTo(cx + r * 0.34, cy - r * 0.24); g.stroke();
  g.beginPath(); g.arc(cx, cy, r, Math.PI * 0.28, Math.PI * 1.22); g.stroke();
  g.beginPath(); g.moveTo(cx - r * 0.96, cy + r * 0.42); g.lineTo(cx - r * 0.78, cy + r * 0.02); g.lineTo(cx - r * 0.34, cy + r * 0.24); g.stroke();
  g.restore();
}

export function iconPhone(g, cx, cy, s, col, lw = 3.2) {
  g.save(); g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = 'round'; g.lineCap = 'round';
  rr(g, cx - s * 0.26, cy - s * 0.46, s * 0.52, s * 0.92, s * 0.12); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy + s * 0.32, s * 0.05, 0, Math.PI * 2); g.fill();
  g.restore();
}
