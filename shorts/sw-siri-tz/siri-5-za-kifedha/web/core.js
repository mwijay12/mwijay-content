// Siri 5 za Kifedha — kinetic-type finance short (Swahili). Deterministic: pixels depend only on frame.
import { SECTIONS, TOTAL } from './story.js';

export const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
export const out = (t) => 1 - Math.pow(1 - clamp(t), 3);
export const back = (t, s = 1.7) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const fmt = (n) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');

export const C = {
  ink: '#f6f1e6', dim: 'rgba(246,241,230,0.58)', line: 'rgba(246,241,230,0.16)',
  lime: '#c8f45a', limeDeep: '#a4d92f', red: '#ff3b30', cream: '#fff9ec', ember: '#ffb02e',
};

export function mono(t, x, y, size, color, align, weight) {
  ctx.save(); ctx.font = (weight || 700) + ' ' + size + 'px AltraMono, monospace';
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillText(t, x, y); ctx.restore();
}

export function sans(t, x, y, size, color, align, weight, track) {
  ctx.save(); ctx.font = (weight || 900) + ' ' + size + 'px AltraSans, sans-serif';
  ctx.fillStyle = color; ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic';
  if (track) { ctx.letterSpacing = track + 'px'; }
  ctx.fillText(t, x, y); ctx.restore();
}

export function pill(t, x, y, size, fg, bg, align) {
  ctx.save(); ctx.font = '800 ' + size + 'px AltraMono, monospace';
  const w = ctx.measureText(t).width + size * 2.1, h = size * 2.15;
  const px = (align === 'center') ? x - w / 2 : (align === 'right') ? x - w : x;
  ctx.fillStyle = bg; ctx.beginPath(); ctx.roundRect(px, y - h * 0.68, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(t, px + size * 1.05, y + 1); ctx.restore();
  return w;
}

export function fit(specs, maxW, size, minSize) {
  let sz = size;
  while (sz > (minSize || 40)) {
    const ws = specs.map((sp) => { ctx.save(); ctx.font = (sp.w || 900) + ' ' + sz + 'px AltraSans, sans-serif'; if (sp.track) ctx.letterSpacing = sp.track + 'px'; const w = ctx.measureText(sp.t).width; ctx.restore(); return w; });
    if (Math.max.apply(null, ws) <= maxW) break;
    sz -= 2;
  }
  return sz;
}

export function fitLines(lines, cx, y, maxW, size, minSize, lineH, opts) {
  const o = opts || {};
  const sz = fit(lines.map((t) => ({ t: t, track: o.track || 0 })), maxW, size, minSize);
  lines.forEach((t, i) => sans(t, cx, y + i * sz * (lineH || 1.05), sz, o.color || C.ink, o.align || 'center', o.weight || 900, o.track || 0));
  return sz;
}

// drifting dot field — motion on every frame, even during long holds
const dots = document.getElementById('dots');
const dctx = dots ? dots.getContext('2d') : null;
export function dotField(f) {
  if (!dctx) return;
  dctx.clearRect(0, 0, W, H);
  dctx.fillStyle = 'rgba(246,241,230,0.075)';
  const dy = Math.round(f * 0.5);
  for (let y = 120 - (dy % 64); y < H; y += 64) {
    const row = Math.floor((y + (dy % 64) - 120) / 64);
    const dx = (row * 19) % 64;
    for (let x = 60 - dx; x < W; x += 64) dctx.fillRect(x, y, 2, 2);
  }
}

let grain = null;
function makeGrain() {
  const g = document.createElement('canvas'); g.width = g.height = 220;
  const gx = g.getContext('2d'); const im = gx.createImageData(220, 220);
  for (let i = 0; i < 220 * 220; i++) { const v = 128 + (hash(i * 0.37) - 0.5) * 90; im.data[i*4] = im.data[i*4+1] = im.data[i*4+2] = v; im.data[i*4+3] = 16; }
  gx.putImageData(im, 0, 0); return ctx.createPattern(g, 'repeat');
}

export function backdrop(sec, f) {
  const lf = f - sec.a, p = clamp(lf / Math.max(1, sec.b - sec.a));
  const g = ctx.createLinearGradient(0, 0, W * 0.6, H);
  g.addColorStop(0, sec.bg0 || '#07231a'); g.addColorStop(0.55, sec.bg1 || '#0a3427'); g.addColorStop(1, sec.bg2 || '#04140f');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // slow breathing accent glow
  const cx = W * (0.5 + 0.14 * Math.sin(f * 0.006 + sec.ph));
  const cy = H * (0.44 + 0.05 * Math.cos(f * 0.005 + sec.ph));
  const rg = ctx.createRadialGradient(cx, cy, 30, cx, cy, 780);
  rg.addColorStop(0, sec.glow || 'rgba(200,244,90,0.16)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  // light sweep — continuous loop on absolute frame, so holds still breathe
  const sx = ((f * 7.5) % (W + 1100)) - 550;
  const sw = ctx.createLinearGradient(sx - 340, 0, sx + 340, 700);
  sw.addColorStop(0, 'rgba(255,255,255,0)'); sw.addColorStop(0.5, 'rgba(255,255,255,0.07)'); sw.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sw; ctx.fillRect(0, 0, W, H);
  // dot layer is composited separately so it can drift every frame (no frozen plates)
  if (!grain) grain = makeGrain();
  ctx.fillStyle = grain; ctx.fillRect(0, 0, W, H);
  const vg = ctx.createRadialGradient(W/2, H*0.46, W*0.42, W/2, H*0.46, H*0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.5)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

export function wrapWords(t, maxW, size) {
  ctx.save(); ctx.font = '800 ' + size + 'px AltraSans, sans-serif'; ctx.letterSpacing = '0px';
  const words = t.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else { cur = test; }
  }
  if (cur) lines.push(cur); ctx.restore(); return lines;
}

// label of the last real section (used by the bottom bar)
export let LAST_NUM = '';
export function setLastNum(n) { LAST_NUM = n; }

export function chrome(sec, f) {
  mono('SIRI 5 ZA KIFEDHA', 72, 118, 22, C.dim);
  if (sec.num) mono(sec.num, W - 72, 118, 22, C.lime, 'right');
  ctx.fillStyle = C.line; ctx.fillRect(72, 146, W - 144, 2);
  // progress
  const p = clamp(f / (TOTAL - 1));
  ctx.fillStyle = 'rgba(246,241,230,0.14)'; ctx.fillRect(72, 1842, W - 144, 6);
  ctx.fillStyle = C.lime; ctx.fillRect(72, 1842, (W - 144) * p, 6);
  if (!sec.num && LAST_NUM) mono(LAST_NUM, W - 160, 1852, 18, 'rgba(246,241,230,0.30)', 'right');
  mono('ALTRAWARE', 72, 1898, 18, 'rgba(246,241,230,0.36)');
  const secs = Math.floor(f / 30);
  const ts = String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0') + ' / 01:15';
  mono(ts, W - 72, 1898, 18, 'rgba(246,241,230,0.36)', 'right');
}