// Altraware "Reverse API Engineering" — HDRI + PBR Three.js 3D Artifact Band (8 beats + Flow cast standees)
// Real Poly Haven CC0 studio_small_09_1k.hdr IBL + brushed metal / Gorilla Glass PBR maps.
import * as THREE from './lib/three.module.js';
import { applyStudioHDRI, makePBRMaterials } from './engine/pbr_studio.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const easeOutBack = (t, s = 1.25) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };

const CAST_Y = -1.70;
const CTA_Y = -1.74;

function T(g, s, x, y, font, color, align = 'left', maxW) {
  g.font = font; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'alphabetic';
  if (maxW) g.fillText(s, x, y, maxW); else g.fillText(s, x, y);
}

function chip(g, rightX, cy, label, font, fg, bg, stroke) {
  g.font = font;
  const w = Math.ceil(g.measureText(label).width) + 32;
  g.fillStyle = bg; g.beginPath(); g.roundRect(rightX - w, cy - 19, w, 38, 19); g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2.5; g.stroke(); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, rightX - w / 2, cy + 1);
  g.textBaseline = 'alphabetic';
  return w;
}

function chipC(g, cx, cy, label, font, fg, bg, stroke) {
  g.font = font;
  const w = Math.ceil(g.measureText(label).width) + 34;
  g.fillStyle = bg; g.beginPath(); g.roundRect(cx - w / 2, cy - 19, w, 38, 19); g.fill();
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2.5; g.stroke(); }
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, cx, cy + 1);
  g.textBaseline = 'alphabetic';
  return w;
}

function boardBg(g, w, h, tint) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, tint);
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}

function boardHead(g, w, label, col, chipLabel, chipFg, chipBg, chipStroke) {
  T(g, label, 28, 45, '800 22px AltraMono, monospace', col);
  if (chipLabel) chip(g, w - 24, 37, chipLabel, '800 16px AltraMono, monospace', chipFg, chipBg, chipStroke);
  g.fillStyle = 'rgba(15,23,42,0.08)'; g.fillRect(24, 60, w - 48, 2);
}

function checks(g, x, y, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.16); g.lineCap = 'round'; g.lineJoin = 'round';
  for (let i = 0; i < 2; i++) {
    const ox = x + i * s * 0.7;
    g.beginPath(); g.moveTo(ox, y); g.lineTo(ox + s * 0.32, y + s * 0.34); g.lineTo(ox + s * 0.9, y - s * 0.42); g.stroke();
  }
  g.restore();
}

function checkBadge(g, cx, cy, r, p, col) {
  if (p <= 0) {
    g.save();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
    return;
  }
  const k = Math.max(0.001, easeOutBack(p, 2.0));
  g.save();
  g.translate(cx, cy); g.scale(k, k);
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = r * 0.24; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-r * 0.42, 0); g.lineTo(-r * 0.10, r * 0.34); g.lineTo(r * 0.46, -r * 0.32); g.stroke();
  g.restore();
}

function boltIcon(g, cx, cy, s, col) {
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx + s * 0.10, cy - s * 0.50);
  g.lineTo(cx - s * 0.26, cy + s * 0.06);
  g.lineTo(cx - s * 0.02, cy + s * 0.06);
  g.lineTo(cx - s * 0.12, cy + s * 0.50);
  g.lineTo(cx + s * 0.26, cy - s * 0.08);
  g.lineTo(cx + s * 0.02, cy - s * 0.08);
  g.closePath(); g.fill();
}

function ledgerIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.085); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(cx - s * 0.26, cy - s * 0.34, s * 0.54, s * 0.68, s * 0.07); g.stroke();
  g.lineWidth = Math.max(1.8, s * 0.06);
  for (let i = 0; i < 3; i++) {
    const yy = cy - s * 0.14 + i * s * 0.15;
    g.beginPath(); g.moveTo(cx - s * 0.10, yy); g.lineTo(cx + s * 0.17, yy); g.stroke();
  }
  g.fillStyle = col;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx - s * 0.26, cy - s * 0.18 + i * s * 0.18, s * 0.045, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

function lockIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = s * 0.105; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy - s * 0.10, s * 0.215, Math.PI, Math.PI * 2); g.stroke();
  g.fillStyle = col;
  g.beginPath(); g.roundRect(cx - s * 0.32, cy - s * 0.10, s * 0.64, s * 0.50, s * 0.09); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(cx, cy + s * 0.10, s * 0.075, 0, Math.PI * 2); g.fill();
  g.fillRect(cx - s * 0.032, cy + s * 0.10, s * 0.064, s * 0.16);
  g.restore();
}

function cloudIcon(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col;
  g.beginPath(); g.arc(cx - s * 0.30, cy + s * 0.08, s * 0.19, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx - s * 0.05, cy - s * 0.08, s * 0.25, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + s * 0.22, cy - s * 0.02, s * 0.20, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx + s * 0.38, cy + s * 0.12, s * 0.13, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.roundRect(cx - s * 0.45, cy + s * 0.06, s * 0.88, s * 0.21, s * 0.105); g.fill();
  g.restore();
}

function pinIcon(g, cx, cy, s, col, hole) {
  g.save(); g.fillStyle = col;
  g.beginPath(); g.arc(cx, cy - s * 0.14, s * 0.32, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(cx - s * 0.27, cy + s * 0.02);
  g.lineTo(cx, cy + s * 0.50);
  g.lineTo(cx + s * 0.27, cy + s * 0.02);
  g.closePath(); g.fill();
  g.fillStyle = hole || '#ffffff';
  g.beginPath(); g.arc(cx, cy - s * 0.14, s * 0.13, 0, Math.PI * 2); g.fill();
  g.restore();
}

function drawGood(g, kind, x, y, s, col) {
  g.save();
  g.translate(x, y);
  g.fillStyle = col; g.strokeStyle = col;
  g.lineCap = 'round'; g.lineJoin = 'round';
  if (kind === 'bag') {
    g.lineWidth = s * 0.08;
    g.beginPath(); g.moveTo(-s * 0.26, -s * 0.16); g.quadraticCurveTo(-s * 0.22, -s * 0.50, 0, -s * 0.50); g.quadraticCurveTo(s * 0.22, -s * 0.50, s * 0.26, -s * 0.16); g.stroke();
    g.beginPath();
    g.moveTo(-s * 0.30, -s * 0.16); g.lineTo(s * 0.30, -s * 0.16);
    g.lineTo(s * 0.48, s * 0.46); g.lineTo(-s * 0.48, s * 0.46);
    g.closePath(); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.beginPath();
    g.moveTo(-s * 0.30, -s * 0.16); g.lineTo(s * 0.30, -s * 0.16);
    g.lineTo(s * 0.36, s * 0.06); g.lineTo(-s * 0.36, s * 0.06);
    g.closePath(); g.fill();
  } else {
    g.beginPath(); g.roundRect(-s * 0.48, -s * 0.34, s * 0.96, s * 0.76, s * 0.08); g.fill();
    g.fillStyle = 'rgba(0,0,0,0.20)';
    g.fillRect(-s * 0.08, -s * 0.34, s * 0.16, s * 0.76);
    g.fillStyle = 'rgba(0,0,0,0.28)';
    g.fillRect(-s * 0.48, -s * 0.08, s * 0.96, s * 0.05);
    g.fillStyle = 'rgba(0,0,0,0.16)';
    g.beginPath(); g.roundRect(-s * 0.48, -s * 0.34, s * 0.96, s * 0.18, s * 0.06); g.fill();
    g.fillStyle = col;
    g.beginPath(); g.ellipse(-s * 0.12, -s * 0.40, s * 0.13, s * 0.07, -0.55, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.ellipse(s * 0.12, -s * 0.40, s * 0.13, s * 0.07, 0.55, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function bezPt(P, t) {
  const u = 1 - t;
  return [
    u * u * u * P[0][0] + 3 * u * u * t * P[1][0] + 3 * u * t * t * P[2][0] + t * t * t * P[3][0],
    u * u * u * P[0][1] + 3 * u * u * t * P[1][1] + 3 * u * t * t * P[2][1] + t * t * t * P[3][1],
  ];
}

function bezStroke(g, P, p, col, lw) {
  if (p <= 0) return;
  p = clamp(p);
  const N = 56, n = Math.max(1, Math.round(N * p));
  g.save();
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  let pt = bezPt(P, 0); g.moveTo(pt[0], pt[1]);
  for (let i = 1; i <= n; i++) { pt = bezPt(P, (i / n) * p); g.lineTo(pt[0], pt[1]); }
  g.stroke();
  const tip = bezPt(P, p);
  const prev = bezPt(P, Math.max(0, p - 0.02));
  const ang = Math.atan2(tip[1] - prev[1], tip[0] - prev[0]);
  g.translate(tip[0], tip[1]); g.rotate(ang);
  g.fillStyle = col;
  g.beginPath(); g.moveTo(lw * 1.5, 0); g.lineTo(-lw * 2.2, lw * 2.4); g.lineTo(-lw * 2.2, -lw * 2.4); g.closePath(); g.fill();
  g.restore();
}

function arrow(g, x1, y1, x2, y2, p, col, lw) {
  if (p <= 0) return;
  const P = [
    [x1, y1],
    [x1 + (x2 - x1) / 3, y1 + (y2 - y1) / 3],
    [x1 + ((x2 - x1) * 2) / 3, y1 + ((y2 - y1) * 2) / 3],
    [x2, y2],
  ];
  bezStroke(g, P, p, col, lw);
}

function makeCastTexture(img) {
  const pad = 64;
  const c = document.createElement('canvas');
  c.width = img.width + pad * 2;
  c.height = img.height + pad * 2;
  const g = c.getContext('2d');
  g.save();
  g.filter = 'brightness(0) blur(14px)';
  g.globalAlpha = 0.22;
  g.drawImage(img, pad + 14, pad + 22);
  g.restore();
  g.drawImage(img, pad, pad);
  const fadeH = Math.round(c.height * 0.08);
  g.save();
  g.globalCompositeOperation = 'destination-out';
  const gr = g.createLinearGradient(0, c.height - fadeH, 0, c.height);
  gr.addColorStop(0, 'rgba(0,0,0,0)');
  gr.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = gr;
  g.fillRect(0, c.height - fadeH, c.width, fadeH);
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return { tex, aspect: c.width / c.height };
}

function drawUrlBadge(g, w, h) {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#0b1220'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 28); g.fill();
  g.strokeStyle = '#fb923c'; g.lineWidth = 4; g.stroke();
  const gl = g.createRadialGradient(42, 60, 2, 42, 60, 20);
  gl.addColorStop(0, 'rgba(52,211,153,0.55)'); gl.addColorStop(1, 'rgba(52,211,153,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(42, 60, 20, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#34d399'; g.beginPath(); g.arc(42, 60, 8, 0, Math.PI * 2); g.fill();
  T(g, 'altra.tanzaniareach.com', 64, 71, '800 26px AltraMono, monospace', '#ffffff');
}

function drawOrbFace(g, w, h, logoImg) {
  g.fillStyle = '#0b1220'; g.fillRect(0, 0, w, h);
  if (logoImg) {
    const maxW = 128, maxH = 96;
    const sc = Math.min(maxW / logoImg.width, maxH / logoImg.height);
    const dw = logoImg.width * sc, dh = logoImg.height * sc;
    g.drawImage(logoImg, (w - dw) / 2, 44 + (maxH - dh) / 2, dw, dh);
  }
  T(g, 'ALTRAWARE', w / 2, 196, '800 24px AltraMono, monospace', '#fb923c', 'center');
}

function drawCtaCard(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h);
  gr.addColorStop(0, '#043331'); gr.addColorStop(1, '#0b1526');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const gl = g.createRadialGradient(120, 60, 4, 120, 60, 240);
  gl.addColorStop(0, 'rgba(52,211,153,0.22)'); gl.addColorStop(1, 'rgba(52,211,153,0)');
  g.fillStyle = gl; g.fillRect(0, 0, w, h);
  T(g, 'HATUA 5 ZA API', w / 2, 62, '800 22px AltraMono, monospace', '#34d399', 'center');
  T(g, 'COMMENT API CHINI', w / 2, 156, '900 50px AltraSans, sans-serif', '#ffffff', 'center', w - 70);
  g.fillStyle = 'rgba(52,211,153,0.35)'; g.fillRect(w / 2 - 130, 188, 260, 2.5);
  T(g, 'altra.tanzaniareach.com', w / 2, 244, '800 33px AltraMono, monospace', '#fbbf24', 'center');
}

function drawPortraitFace(g, w, h, img, bg) {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (!img) return;
  const s = Math.min(img.width, img.height);
  g.drawImage(img, 0, 0, s, s, 0, 0, w, h);
}

function xBadge(g, cx, cy, r, p, col) {
  if (p <= 0) {
    g.save();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
    return;
  }
  const k = Math.max(0.001, easeOutBack(p, 2.0));
  g.save();
  g.translate(cx, cy); g.scale(k, k);
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = r * 0.26; g.lineCap = 'round';
  g.beginPath();
  g.moveTo(-r * 0.36, -r * 0.36); g.lineTo(r * 0.36, r * 0.36);
  g.moveTo(r * 0.36, -r * 0.36); g.lineTo(-r * 0.36, r * 0.36);
  g.stroke();
  g.restore();
}

function signalBarsIcon(g, x, y, s, p, col) {
  const bw = s * 0.17, gap = s * 0.085;
  for (let i = 0; i < 4; i++) {
    const hMax = s * (0.32 + i * 0.2267);
    const pi = clamp(p * 1.5 - i * 0.16);
    if (pi <= 0) continue;
    const h = hMax * (0.25 + 0.75 * pi);
    g.save();
    g.fillStyle = col;
    g.beginPath(); g.roundRect(x + i * (bw + gap), y - h, bw, h, bw * 0.34); g.fill();
    g.restore();
  }
}

function phoneIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = s * 0.09; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(cx - s * 0.28, cy - s * 0.48, s * 0.56, s * 0.96, s * 0.11); g.stroke();
  g.fillStyle = col;
  g.beginPath(); g.roundRect(cx - s * 0.10, cy - s * 0.40, s * 0.20, s * 0.035, 2); g.fill();
  g.beginPath(); g.arc(cx, cy + s * 0.36, s * 0.045, 0, Math.PI * 2); g.fill();
  g.restore();
}

function userIcon(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col;
  g.beginPath(); g.arc(cx, cy - s * 0.16, s * 0.20, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(cx, cy + s * 0.40, s * 0.34, Math.PI, 0); g.closePath(); g.fill();
  g.restore();
}

function searchIcon(g, cx, cy, s, col) {
  g.save(); g.strokeStyle = col; g.lineWidth = Math.max(2.5, s * 0.14); g.lineCap = 'round';
  g.beginPath(); g.arc(cx - s * 0.08, cy - s * 0.08, s * 0.28, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.13, cy + s * 0.13); g.lineTo(cx + s * 0.42, cy + s * 0.42); g.stroke();
  g.restore();
}

function clockIcon(g, cx, cy, r, col, lw, handAng) {
  g.save();
  g.strokeStyle = col; g.lineWidth = lw || r * 0.16; g.lineCap = 'round';
  g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - r * 0.56); g.stroke();
  const a = handAng ?? 0.9;
  g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r * 0.44, cy + Math.sin(a) * r * 0.44); g.stroke();
  g.restore();
}

function alertBadge(g, cx, cy, r, p, col) {
  if (p <= 0) {
    g.save();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
    return;
  }
  const k = Math.max(0.001, easeOutBack(p, 2.0));
  g.save();
  g.translate(cx, cy); g.scale(k, k);
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(-r * 0.11, -r * 0.44, r * 0.22, r * 0.54, r * 0.11); g.fill();
  g.beginPath(); g.arc(0, r * 0.34, r * 0.12, 0, Math.PI * 2); g.fill();
  g.restore();
}

function chatIcon(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col;
  g.beginPath(); g.roundRect(cx - s * 0.42, cy - s * 0.36, s * 0.84, s * 0.58, s * 0.16); g.fill();
  g.beginPath(); g.moveTo(cx - s * 0.24, cy + s * 0.16); g.lineTo(cx - s * 0.32, cy + s * 0.44); g.lineTo(cx - s * 0.04, cy + s * 0.20); g.closePath(); g.fill();
  g.fillStyle = '#ffffff';
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx - s * 0.20 + i * s * 0.20, cy - s * 0.07, s * 0.065, 0, Math.PI * 2); g.fill(); }
  g.restore();
}

function megaIcon(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx - s * 0.40, cy - s * 0.14); g.lineTo(cx + s * 0.22, cy - s * 0.38); g.lineTo(cx + s * 0.22, cy + s * 0.38); g.lineTo(cx - s * 0.40, cy + s * 0.14); g.closePath(); g.fill();
  g.beginPath(); g.roundRect(cx - s * 0.52, cy - s * 0.20, s * 0.18, s * 0.40, s * 0.06); g.fill();
  g.beginPath(); g.roundRect(cx - s * 0.30, cy + s * 0.14, s * 0.15, s * 0.36, s * 0.06); g.fill();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.075); g.lineCap = 'round';
  g.beginPath(); g.arc(cx + s * 0.30, cy, s * 0.18, -0.75, 0.75); g.stroke();
  g.beginPath(); g.arc(cx + s * 0.30, cy, s * 0.36, -0.75, 0.75); g.stroke();
  g.restore();
}

function shieldIcon(g, cx, cy, s, col) {
  g.save();
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx, cy - s * 0.48);
  g.lineTo(cx + s * 0.38, cy - s * 0.30);
  g.lineTo(cx + s * 0.38, cy + s * 0.05);
  g.quadraticCurveTo(cx + s * 0.38, cy + s * 0.34, cx, cy + s * 0.52);
  g.quadraticCurveTo(cx - s * 0.38, cy + s * 0.34, cx - s * 0.38, cy + s * 0.05);
  g.lineTo(cx - s * 0.38, cy - s * 0.30);
  g.closePath(); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(2, s * 0.11); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.17, cy + s * 0.02); g.lineTo(cx - s * 0.04, cy + s * 0.16); g.lineTo(cx + s * 0.20, cy - s * 0.13); g.stroke();
  g.restore();
}

function bookIcon(g, cx, cy, s, col) {
  g.save();
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx, cy - s * 0.30);
  g.quadraticCurveTo(cx - s * 0.24, cy - s * 0.42, cx - s * 0.44, cy - s * 0.30);
  g.lineTo(cx - s * 0.44, cy + s * 0.28);
  g.quadraticCurveTo(cx - s * 0.24, cy + s * 0.16, cx, cy + s * 0.30);
  g.quadraticCurveTo(cx + s * 0.24, cy + s * 0.16, cx + s * 0.44, cy + s * 0.28);
  g.lineTo(cx + s * 0.44, cy - s * 0.30);
  g.quadraticCurveTo(cx + s * 0.24, cy - s * 0.42, cx, cy - s * 0.30);
  g.closePath(); g.fill();
  g.strokeStyle = '#ffffff'; g.lineWidth = Math.max(1.5, s * 0.045); g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx, cy - s * 0.30); g.lineTo(cx, cy + s * 0.30); g.stroke();
  g.restore();
}

function targetIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.09);
  g.beginPath(); g.arc(cx, cy, s * 0.40, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(cx, cy, s * 0.24, 0, Math.PI * 2); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy, s * 0.09, 0, Math.PI * 2); g.fill();
  g.restore();
}

function routeIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.075); g.lineCap = 'round';
  g.setLineDash([s * 0.10, s * 0.08]);
  g.beginPath();
  g.moveTo(cx - s * 0.38, cy + s * 0.26);
  g.quadraticCurveTo(cx - s * 0.10, cy - s * 0.28, cx + s * 0.10, cy + s * 0.02);
  g.quadraticCurveTo(cx + s * 0.28, cy + s * 0.26, cx + s * 0.40, cy - s * 0.26);
  g.stroke();
  g.setLineDash([]);
  g.fillStyle = col;
  for (const [x, y] of [[-0.38, 0.26], [0.10, 0.02], [0.40, -0.26]]) {
    g.beginPath(); g.arc(cx + x * s, cy + y * s, s * 0.09, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function mirrorIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.085); g.lineCap = 'round';
  g.beginPath(); g.ellipse(cx, cy - s * 0.10, s * 0.30, s * 0.40, 0, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(cx, cy + s * 0.30); g.lineTo(cx, cy + s * 0.48); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.18, cy + s * 0.48); g.lineTo(cx + s * 0.18, cy + s * 0.48); g.stroke();
  g.globalAlpha = 0.55; g.lineWidth = Math.max(1.5, s * 0.05);
  g.beginPath(); g.moveTo(cx - s * 0.12, cy - s * 0.26); g.lineTo(cx + s * 0.08, cy - s * 0.02); g.stroke();
  g.restore();
}

function terminalIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.085); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.roundRect(cx - s * 0.44, cy - s * 0.34, s * 0.88, s * 0.68, s * 0.10); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.24, cy - s * 0.10); g.lineTo(cx - s * 0.06, cy + s * 0.04); g.lineTo(cx - s * 0.24, cy + s * 0.18); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.04, cy + s * 0.20); g.lineTo(cx + s * 0.24, cy + s * 0.20); g.stroke();
  g.restore();
}

function codeIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.09); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.18, cy - s * 0.32); g.lineTo(cx - s * 0.44, cy); g.lineTo(cx - s * 0.18, cy + s * 0.32); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.18, cy - s * 0.32); g.lineTo(cx + s * 0.44, cy); g.lineTo(cx + s * 0.18, cy + s * 0.32); g.stroke();
  g.beginPath(); g.moveTo(cx + s * 0.08, cy - s * 0.38); g.lineTo(cx - s * 0.08, cy + s * 0.38); g.stroke();
  g.restore();
}

function barsIcon(g, cx, cy, s, col) {
  signalBarsIcon(g, cx - s * 0.38, cy + s * 0.32, s * 0.80, 1, col);
}

function coffeeIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.085); g.lineJoin = 'round';
  g.beginPath(); g.roundRect(cx - s * 0.30, cy - s * 0.14, s * 0.52, s * 0.46, s * 0.10); g.stroke();
  g.beginPath(); g.arc(cx + s * 0.26, cy + s * 0.02, s * 0.14, -1.3, 1.3); g.stroke();
  g.lineWidth = Math.max(1.6, s * 0.05);
  for (let i = -1; i <= 1; i++) {
    const x = cx + i * s * 0.14;
    g.beginPath(); g.moveTo(x, cy - s * 0.24); g.quadraticCurveTo(x + s * 0.05, cy - s * 0.34, x, cy - s * 0.44); g.stroke();
  }
  g.restore();
}

function capIcon(g, cx, cy, s, col) {
  g.save(); g.fillStyle = col;
  g.beginPath();
  g.moveTo(cx, cy - s * 0.34);
  g.lineTo(cx + s * 0.46, cy - s * 0.12);
  g.lineTo(cx, cy + s * 0.10);
  g.lineTo(cx - s * 0.46, cy - s * 0.12);
  g.closePath(); g.fill();
  g.beginPath(); g.roundRect(cx - s * 0.22, cy + s * 0.02, s * 0.44, s * 0.22, s * 0.05); g.fill();
  g.strokeStyle = col; g.lineWidth = Math.max(1.6, s * 0.055); g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx + s * 0.40, cy - s * 0.14); g.lineTo(cx + s * 0.40, cy + s * 0.22); g.stroke();
  g.beginPath(); g.arc(cx + s * 0.40, cy + s * 0.28, s * 0.06, 0, Math.PI * 2); g.fill();
  g.restore();
}

function cameraIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.095); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.roundRect(cx - s * 0.44, cy - s * 0.24, s * 0.88, s * 0.58, s * 0.10); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.20, cy - s * 0.24); g.lineTo(cx - s * 0.12, cy - s * 0.40); g.lineTo(cx + s * 0.12, cy - s * 0.40); g.lineTo(cx + s * 0.20, cy - s * 0.24); g.stroke();
  g.beginPath(); g.arc(cx, cy + s * 0.05, s * 0.16, 0, Math.PI * 2); g.stroke();
  g.fillStyle = col; g.beginPath(); g.arc(cx + s * 0.28, cy - s * 0.10, s * 0.045, 0, Math.PI * 2); g.fill();
  g.restore();
}

function photoIcon(g, cx, cy, s, col) {
  g.save();
  g.fillStyle = col;
  g.beginPath(); g.roundRect(cx - s * 0.44, cy - s * 0.36, s * 0.88, s * 0.72, s * 0.10); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.arc(cx + s * 0.20, cy - s * 0.14, s * 0.085, 0, Math.PI * 2); g.fill();
  g.beginPath();
  g.moveTo(cx - s * 0.36, cy + s * 0.28);
  g.lineTo(cx - s * 0.10, cy - s * 0.08);
  g.lineTo(cx + s * 0.08, cy + s * 0.14);
  g.lineTo(cx + s * 0.20, cy + s * 0.02);
  g.lineTo(cx + s * 0.36, cy + s * 0.28);
  g.closePath(); g.fill();
  g.restore();
}

function browserIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.09); g.lineJoin = 'round'; g.lineCap = 'round';
  g.beginPath(); g.roundRect(cx - s * 0.44, cy - s * 0.34, s * 0.88, s * 0.68, s * 0.10); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.44, cy - s * 0.12); g.lineTo(cx + s * 0.44, cy - s * 0.12); g.stroke();
  g.fillStyle = col;
  for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(cx - s * 0.30 + i * s * 0.13, cy - s * 0.23, s * 0.045, 0, Math.PI * 2); g.fill(); }
  g.lineWidth = Math.max(1.8, s * 0.075);
  g.beginPath(); g.moveTo(cx - s * 0.24, cy + s * 0.10); g.lineTo(cx + s * 0.10, cy + s * 0.10); g.stroke();
  g.beginPath(); g.moveTo(cx - s * 0.24, cy + s * 0.24); g.lineTo(cx - s * 0.02, cy + s * 0.24); g.stroke();
  g.restore();
}

function sparkIcon(g, cx, cy, s, col) {
  g.save();
  g.fillStyle = col;
  const star = (x, y, r) => {
    g.beginPath();
    g.moveTo(x, y - r);
    g.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
    g.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
    g.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
    g.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
    g.closePath(); g.fill();
  };
  star(cx - s * 0.06, cy + s * 0.04, s * 0.40);
  star(cx + s * 0.30, cy - s * 0.28, s * 0.15);
  g.restore();
}

function shopIcon(g, cx, cy, s, col) {
  g.save();
  g.fillStyle = col;
  g.beginPath(); g.roundRect(cx - s * 0.36, cy - s * 0.02, s * 0.72, s * 0.42, s * 0.05); g.fill();
  g.beginPath();
  g.moveTo(cx - s * 0.46, cy - s * 0.04);
  g.lineTo(cx - s * 0.34, cy - s * 0.38);
  g.lineTo(cx + s * 0.34, cy - s * 0.38);
  g.lineTo(cx + s * 0.46, cy - s * 0.04);
  g.closePath(); g.fill();
  g.fillStyle = '#ffffff';
  g.beginPath(); g.roundRect(cx - s * 0.11, cy + s * 0.12, s * 0.22, s * 0.28, s * 0.04); g.fill();
  g.fillStyle = col;
  g.beginPath(); g.roundRect(cx - s * 0.44, cy - s * 0.09, s * 0.88, s * 0.08, s * 0.04); g.fill();
  g.restore();
}

function starIcon(g, cx, cy, s, col) {
  g.save();
  g.fillStyle = col;
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? s * 0.46 : s * 0.20;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.closePath(); g.fill();
  g.restore();
}

function coinIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2.5, s * 0.11);
  g.beginPath(); g.arc(cx, cy, s * 0.38, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.arc(cx, cy, s * 0.20, 0, Math.PI * 2); g.stroke();
  g.restore();
}

function chartIcon(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2, s * 0.09); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(cx - s * 0.40, cy + s * 0.30);
  g.lineTo(cx - s * 0.12, cy + s * 0.02);
  g.lineTo(cx + s * 0.08, cy + s * 0.16);
  g.lineTo(cx + s * 0.38, cy - s * 0.28);
  g.stroke();
  g.fillStyle = col;
  g.beginPath(); g.arc(cx + s * 0.38, cy - s * 0.28, s * 0.09, 0, Math.PI * 2); g.fill();
  g.restore();
}

function numBadge(g, cx, cy, r, n, p, col) {
  if (p <= 0) {
    g.save();
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 3.5;
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke();
    g.restore();
    return;
  }
  const k = Math.max(0.001, easeOutBack(p, 2.0));
  g.save();
  g.translate(cx, cy); g.scale(k, k);
  g.fillStyle = col; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  T(g, String(n), 0, 10, '900 27px AltraSans, sans-serif', '#ffffff', 'center');
  g.restore();
}

function drawCardsStrip(g, lf, c) {
  const p = smooth(c.artAt, c.artAt + 12, lf);
  if (p <= 0) return;
  const dy = (1 - p) * 10;
  g.save(); g.globalAlpha = clamp(p * 1.3);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(28, 328 + dy, 704, 112, 16); g.fill();
  g.strokeStyle = 'rgba(15,23,42,0.10)'; g.lineWidth = 2.5; g.stroke();

  const k1 = Math.max(0.001, easeOutBack(smooth(c.leftAt, c.leftAt + 12, lf), 1.8));
  g.save(); g.translate(141, 384 + dy); g.scale(k1, k1); g.translate(-141, -384);
  g.fillStyle = c.tint; g.beginPath(); g.roundRect(52, 342, 178, 84, 12); g.fill();
  g.strokeStyle = c.border; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(82, 386, 20, 0, Math.PI * 2); g.fill();
  c.leftIcon(g, 82, 386, 26, c.accent);
  T(g, c.leftTag, 110, 376, '800 13px AltraMono, monospace', c.accent);
  T(g, c.leftTxt, 110, 400, '800 16px AltraSans, sans-serif', c.ink, 'left', 114);
  g.restore();

  arrow(g, 238, 384 + dy, 266, 384 + dy, smooth(c.arrowAt, c.arrowAt + 12, lf), '#94a3b8', 4.5);

  if (lf >= c.rightAt) {
    const k2 = Math.max(0.001, easeOutBack(smooth(c.rightAt, c.rightAt + 12, lf), 1.8));
    g.save(); g.globalAlpha *= smooth(c.rightAt, c.rightAt + 6, lf);
    g.translate(371, 384 + dy); g.scale(k2, k2); g.translate(-371, -384);
    g.fillStyle = '#f0fdf4'; g.beginPath(); g.roundRect(274, 342, 194, 84, 12); g.fill();
    g.strokeStyle = 'rgba(22,163,74,0.38)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#dcfce7'; g.beginPath(); g.arc(306, 384, 18, 0, Math.PI * 2); g.fill();
    c.rightIcon(g, 306, 384, 24, '#16a34a');
    T(g, c.rightTag, 334, 370, '800 13px AltraMono, monospace', '#15803d');
    T(g, c.rightTxt, 334, 395, '800 16px AltraSans, sans-serif', '#14532d', 'left', 122);
    g.restore();
    checkBadge(g, 448, 352 + dy, 13, smooth(c.checkAt, c.checkAt + 12, lf), '#16a34a');
  }

  if (c.chip && lf >= c.chipAt) {
    const k3 = Math.max(0.001, easeOutBack(smooth(c.chipAt, c.chipAt + 14, lf), 1.7));
    g.save(); g.translate(642, 388 + dy); g.scale(k3, k3);
    chipC(g, 0, 0, c.chip, '800 15px AltraMono, monospace', '#ffffff', c.accent);
    g.restore();
  }
  g.restore();
}

function drawEqStrip(g, lf, c) {
  const eq = c.eq;
  const p = smooth(c.artAt, c.artAt + 12, lf);
  if (p <= 0) return;
  g.save(); g.globalAlpha = clamp(p * 1.3);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(28, 328, 704, 112, 16); g.fill();
  g.strokeStyle = 'rgba(15,23,42,0.10)'; g.lineWidth = 2.5; g.stroke();
  T(g, eq.caption, 380, 356, '700 13px AltraMono, monospace', '#64748b', 'center', 660);

  const widths = eq.terms.map((t) => t.w || 120);
  const total = widths.reduce((a, b) => a + b, 0);
  let x = 380 - total / 2;
  eq.terms.forEach((t, i) => {
    const p2 = smooth(c.artAt + 4 + i * 9, c.artAt + 14 + i * 9, lf);
    if (p2 > 0) {
      const k = Math.max(0.001, easeOutBack(p2, 1.6));
      g.save(); g.globalAlpha *= p2;
      g.translate(x + widths[i] / 2, 410); g.scale(k, k);
      T(g, t.t, 0, 0, '900 29px AltraSans, sans-serif', t.col || '#0f172a', 'center');
      g.restore();
    }
    x += widths[i];
  });

  if (eq.chip) {
    const c0 = (c.chipAt != null) ? c.chipAt : c.artAt + 4 + eq.terms.length * 9;
    const pc = smooth(c0, c0 + 12, lf);
    if (pc > 0) {
      const k = Math.max(0.001, easeOutBack(pc, 1.7));
      g.save(); g.translate(eq.chipX || 650, 386); g.scale(k, k);
      chipC(g, 0, 0, eq.chip, '800 15px AltraMono, monospace', '#ffffff', c.chipCol || c.accent);
      g.restore();
    }
  }
  g.restore();
}

const TIP_CFG = [
  {
    n: 1, accent: '#2563eb', tint: '#eff6ff', ink: '#0e1a3a', border: 'rgba(37,99,235,0.24)',
    chipBg: '#dbeafe', chipStroke: '#93c5fd', head: 'DEVTOOLS: NETWORK',
    tip: 'Fungua DevTools → tab Network', faida: 'Kila request inaonekana hapa',
    tipAt: 2, badgeAt: 20, artAt: 66, leftAt: 68, arrowAt: 100, rightAt: 114, checkAt: 150,
    chipAt: 166, faidaAt: 214, chkAt: 350,
    leftTag: 'DEVTOOLS', leftTxt: 'bonyeza F12', leftIcon: browserIcon,
    rightTag: 'NETWORK', rightTxt: 'request zote', rightIcon: barsIcon, chip: 'RELOAD',
  },
  {
    n: 2, accent: '#b45309', tint: '#fffbeb', ink: '#3b2208', border: 'rgba(180,83,9,0.26)',
    chipBg: '#fef3c7', chipStroke: '#fcd34d', head: 'COPY AS CURL',
    tip: 'Copy request kama cURL', faida: 'Jibu halisi la JSON',
    tipAt: 2, badgeAt: 20, artAt: 15, leftAt: 17, arrowAt: 62, rightAt: 70, checkAt: 112,
    chipAt: 148, faidaAt: 160, chkAt: 365,
    leftTag: 'REQUEST', leftTxt: 'chagua moja', leftIcon: browserIcon,
    rightTag: 'CURL', rightTxt: 'Copy as cURL', rightIcon: terminalIcon, chip: 'JSON',
  },
  {
    n: 3, accent: '#0f766e', tint: '#f0fdfa', ink: '#0b2b27', border: 'rgba(15,118,110,0.24)',
    chipBg: '#ccfbf1', chipStroke: '#5eead4', head: 'SIMU: MITMPROXY',
    tip: 'App ya simu? Tumia mitmproxy', faida: 'Kila HTTPS inaonekana',
    tipAt: 2, badgeAt: 20, artAt: 16, leftAt: 18, arrowAt: 66, rightAt: 74, checkAt: 122,
    faidaAt: 166, chkAt: 255, chipAt: 150,
    leftTag: 'SIMU', leftTxt: 'app ya mteja', leftIcon: phoneIcon,
    rightTag: 'PROXY', rightTxt: 'mitmproxy', rightIcon: mirrorIcon, chip: 'HTTPS',
  },
  {
    n: 4, accent: '#7c3aed', tint: '#f5f3ff', ink: '#22103f', border: 'rgba(124,58,237,0.24)',
    chipBg: '#ede9fe', chipStroke: '#c4b5fd', head: 'BUNDLE: JS SEARCH',
    tip: 'Tafuta fetch kwenye bundle', faida: 'Endpoints na keys zinaonekana',
    tipAt: 2, badgeAt: 20, artAt: 12, leftAt: 14, arrowAt: 62, rightAt: 72, checkAt: 112,
    faidaAt: 118, chkAt: 275, chipAt: 150,
    leftTag: 'BUNDLE', leftTxt: 'main.js', leftIcon: codeIcon,
    rightTag: 'SEARCH', rightTxt: 'fetch, api/v1', rightIcon: searchIcon, chip: 'API/V1',
  },
  {
    n: 5, accent: '#be123c', tint: '#fff1f2', ink: '#3f0d1a', border: 'rgba(190,18,60,0.24)',
    chipBg: '#ffe4e6', chipStroke: '#fda4af', head: 'SHERIA ZA API',
    tip: 'Heshimu sheria na mipaka', faida: 'Tumia API za bure — public-apis',
    tipAt: 2, badgeAt: 20, faidaAt: 214, chkAt: 300, artAt: 64, chipAt: 285,
    eq: {
      caption: 'SHERIA ZA API',
      terms: [{ t: 'ToS', w: 60 }, { t: '•', w: 26, col: '#64748b' }, { t: 'Rate limit', w: 160 }, { t: '•', w: 26, col: '#64748b' }, { t: 'Key yako', w: 140 }],
      chip: 'PUBLIC-APIS', chipX: 650,
    },
  },
];

function drawTipBoard(d, lf, c) {
  const g = d.g, w = d.w;
  boardBg(g, w, 452, c.tint);
  boardHead(g, w, c.head, c.accent, 'TIP ' + c.n, c.accent, c.chipBg, c.chipStroke);

  const pTip = smooth(c.tipAt, c.tipAt + 12, lf);
  if (pTip > 0) {
    const dy = (1 - pTip) * 8;
    g.save(); g.globalAlpha = clamp(pTip * 1.3);
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(28, 76 + dy, 704, 112, 16); g.fill();
    g.strokeStyle = c.border; g.lineWidth = 2.5; g.stroke();
    chip(g, 176, 132 + dy, 'TIP', '800 15px AltraMono, monospace', c.accent, c.chipBg, c.chipStroke);
    T(g, c.tip, 196, 124 + dy, '800 26px AltraSans, sans-serif', c.ink, 'left', 470);
    numBadge(g, 690, 132 + dy, 26, c.n, smooth(c.badgeAt, c.badgeAt + 14, lf), c.accent);
    g.restore();
  }

  const pF = smooth(c.faidaAt, c.faidaAt + 12, lf);
  if (pF > 0) {
    const dy = (1 - pF) * 8;
    g.save(); g.globalAlpha = clamp(pF * 1.3);
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(28, 202 + dy, 704, 112, 16); g.fill();
    g.strokeStyle = 'rgba(22,163,74,0.28)'; g.lineWidth = 2.5; g.stroke();
    chip(g, 176, 258 + dy, 'FAIDA', '800 15px AltraMono, monospace', '#ffffff', '#16a34a', '#15803d');
    T(g, c.faida, 196, 250 + dy, '800 25px AltraSans, sans-serif', '#14532d', 'left', 500);
    checkBadge(g, 690, 258 + dy, 24, smooth(c.chkAt, c.chkAt + 14, lf), '#16a34a');
    g.restore();
  }

  if (c.eq) drawEqStrip(g, lf, c);
  else drawCardsStrip(g, lf, c);
  d.tex.needsUpdate = true;
}

function updateNetworkCanvas(d, lf) { drawTipBoard(d, lf, TIP_CFG[0]); }
function updateCurlCanvas(d, lf) { drawTipBoard(d, lf, TIP_CFG[1]); }
function updateMitmCanvas(d, lf) { drawTipBoard(d, lf, TIP_CFG[2]); }
function updateBundleCanvas(d, lf) { drawTipBoard(d, lf, TIP_CFG[3]); }
function updateRulesCanvas(d, lf) { drawTipBoard(d, lf, TIP_CFG[4]); }

function updateHookCanvas(d, lf) {
  const g = d.g, w = d.w, h = d.h;
  boardBg(g, w, h, '#eef4ff');
  boardHead(g, w, 'REVERSE API ENGINEERING', '#1d4ed8', 'HATUA 5', '#1d4ed8', '#dbeafe', '#93c5fd');

  g.save();
  g.globalAlpha = smooth(0, 8, lf);
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(28, 92, 196, 86, 16); g.fill();
  g.strokeStyle = 'rgba(15,23,42,0.14)'; g.lineWidth = 2.5; g.stroke();
  g.fillStyle = '#dbeafe'; g.beginPath(); g.arc(66, 135, 24, 0, Math.PI * 2); g.fill();
  browserIcon(g, 66, 135, 28, '#1d4ed8');
  T(g, 'TOVUTI', 98, 124, '700 13px AltraMono, monospace', '#475569');
  T(g, 'inaita API', 98, 152, '800 20px AltraSans, sans-serif', '#0f1c3f', 'left', 120);
  g.restore();

  arrow(g, 240, 135, 268, 135, smooth(8, 20, lf), '#94a3b8', 5);

  if (lf >= 26) {
    const k = Math.max(0.001, easeOutBack(smooth(26, 42, lf), 1.6));
    g.save();
    g.globalAlpha = clamp(smooth(26, 32, lf) * 1.3);
    g.translate(381, 135); g.scale(k, k); g.translate(-381, -135);
    g.fillStyle = '#fff7ed'; g.beginPath(); g.roundRect(276, 92, 210, 86, 16); g.fill();
    g.strokeStyle = '#fdba74'; g.lineWidth = 2.5; g.stroke();
    T(g, 'API GANI?', 381, 138, '900 26px AltraSans, sans-serif', '#0f172a', 'center');
    T(g, 'haionekani', 381, 163, '700 16px AltraSans, sans-serif', '#c2410c', 'center');
    g.restore();
    alertBadge(g, 472, 110, 14, smooth(56, 70, lf), '#ea580c');
  }

  arrow(g, 494, 135, 526, 135, smooth(84, 96, lf), '#94a3b8', 5);

  if (lf >= 102) {
    const k = Math.max(0.001, easeOutBack(smooth(102, 118, lf), 1.8));
    g.save();
    g.globalAlpha = clamp(smooth(102, 108, lf) * 1.3);
    g.translate(633, 135); g.scale(k, k); g.translate(-633, -135);
    g.fillStyle = '#dbeafe'; g.beginPath(); g.roundRect(534, 92, 198, 86, 16); g.fill();
    g.strokeStyle = '#60a5fa'; g.lineWidth = 2.5; g.stroke();
    T(g, 'HATUA 5', 633, 137, '900 32px AltraSans, sans-serif', '#1d4ed8', 'center');
    g.save();
    g.globalAlpha *= smooth(144, 156, lf);
    T(g, 'za uchunguzi', 633, 161, '600 16px AltraSans, sans-serif', '#1e40af', 'center');
    g.restore();
    g.restore();
  }

  const arcP = smooth(164, 190, lf);
  const ARc = [[633, 186], [633, 276], [122, 276], [122, 186]];
  if (arcP > 0) {
    const em = lf >= 190;
    if (em) bezStroke(g, ARc, 1, 'rgba(37,99,235,0.16)', 13);
    bezStroke(g, ARc, arcP, em ? '#2563eb' : '#f97316', 4.5);
  }
  if (lf >= 168) {
    const k = Math.max(0.001, easeOutBack(smooth(lf < 190 ? 168 : 190, lf < 190 ? 180 : 204, lf), 1.9));
    g.save(); g.translate(378, 252); g.scale(k, k); g.translate(-378, -252);
    if (lf < 190) chipC(g, 378, 252, 'ZIONA', '800 19px AltraMono, monospace', '#c2410c', '#ffedd5', '#fdba74');
    else chipC(g, 378, 252, 'HATUA 5', '800 19px AltraMono, monospace', '#ffffff', '#2563eb', '#60a5fa');
    g.restore();
  }

  const tp = smooth(166, 178, lf);
  if (tp > 0) {
    g.save(); g.globalAlpha = tp;
    T(g, 'HATUA 5 ZA UCHUNGUZI WA API', 380, 320, '800 19px AltraMono, monospace', '#1d4ed8', 'center');
    g.strokeStyle = 'rgba(37,99,235,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(36, 314); g.lineTo(116, 314); g.moveTo(644, 314); g.lineTo(724, 314); g.stroke();
    g.restore();
  }
  const labels = ['Network', 'cURL', 'mitmproxy', 'Bundle', 'Sheria'];
  const cols = ['#2563eb', '#b45309', '#0f766e', '#7c3aed', '#be123c'];
  for (let i = 0; i < 5; i++) {
    const s0 = 186 + i * 8;
    if (lf < s0) continue;
    const k = Math.max(0.001, easeOutBack(smooth(s0, s0 + 10, lf), 1.8));
    const cx = 112 + i * 134, cy = 374;
    const dy = (1 - clamp(k)) * 10;
    g.save();
    g.translate(cx, cy + dy); g.scale(k, k);
    g.fillStyle = cols[i]; g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill();
    T(g, String(i + 1), 0, 11, '900 28px AltraSans, sans-serif', '#ffffff', 'center');
    g.restore();
    g.save(); g.globalAlpha = smooth(s0, s0 + 8, lf);
    T(g, labels[i], cx, 432, '800 20px AltraSans, sans-serif', '#1f2937', 'center');
    g.restore();
  }
  d.tex.needsUpdate = true;
}

function checkIconSmall(g, cx, cy, s, col) {
  g.save();
  g.strokeStyle = col; g.lineWidth = Math.max(2.5, s * 0.14); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.32, cy); g.lineTo(cx - s * 0.06, cy + s * 0.26); g.lineTo(cx + s * 0.34, cy - s * 0.26); g.stroke();
  g.restore();
}

export async function create3DStage(glCanvas, logoImg, siteHomeImg, siteMobileImg, cast = {}, proofs = {}) {
  const W = glCanvas.width, H = glCanvas.height;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 60);
  camera.position.set(0, 0.30, 5.95);

  await applyStudioHDRI(renderer, scene, './assets/studio_small_09_1k.hdr', 1.15, false);

  const key = new THREE.DirectionalLight('#ffffff', 1.85); key.position.set(3.8, 5.4, 5.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; scene.add(key);
  const rim = new THREE.DirectionalLight('#60a5fa', 1.15); rim.position.set(-4.2, 3.0, -3.2); scene.add(rim);

  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.15 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -1.35; shadowFloor.receiveShadow = true; scene.add(shadowFloor);

  const PBR = makePBRMaterials();
  const matDark = PBR.brushedDark;
  const matSilver = PBR.brushedSilver;
  const matCobalt = PBR.satinCobalt;
  const matEmerald = PBR.satinEmerald;
  const matGold = PBR.satinGold;
  const matGlass = PBR.gorillaGlass;
  const matIndigo = PBR.satinCobalt.clone(); matIndigo.color = new THREE.Color('#6366f1');
  const matViolet = PBR.satinCobalt.clone(); matViolet.color = new THREE.Color('#a855f7');
  const matRose = PBR.satinCobalt.clone(); matRose.color = new THREE.Color('#e11d48');

  function makeCanvasTex(w, h, drawFn) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    drawFn(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }

  function dynTex(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return { g: c.getContext('2d'), w, h, tex };
  }

  function imgTex(img) {
    const t = new THREE.Texture(img);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    t.needsUpdate = true;
    return t;
  }

  function makeScreenBoard(bw, bh, rimMat, dyn, scrW, scrH) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.15), matDark);
    body.castShadow = true; g.add(body);
    const rimM = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.06, bh + 0.06, 0.10), rimMat);
    g.add(rimM);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(scrW, scrH), new THREE.MeshBasicMaterial({ map: dyn.tex, toneMapped: false }));
    scr.position.z = 0.082; g.add(scr);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(scrW + 0.02, scrH + 0.022), matGlass);
    gl.position.z = 0.089; g.add(gl);
    return g;
  }

  function makePortrait(dyn, ringMat) {
    const g = new THREE.Group();
    const r = 0.27;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.14, 44), matDark);
    body.rotation.x = Math.PI / 2; body.castShadow = true; g.add(body);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.035, 0.028, 14, 56), ringMat);
    ring.position.z = 0.02; g.add(ring);
    const face = new THREE.Mesh(new THREE.CircleGeometry(r * 0.93, 44), new THREE.MeshBasicMaterial({ map: dyn.tex, toneMapped: false }));
    face.position.z = 0.072; g.add(face);
    return g;
  }

  const castTex = {};
  for (const k of ['amina', 'juma', 'baraka']) {
    if (cast[k]) castTex[k] = makeCastTexture(cast[k]);
  }

  function makeStandee(name, height) {
    const g = new THREE.Group();
    const cd = castTex[name];
    if (!cd) return g;
    const w = height * cd.aspect;
    const geo = new THREE.PlaneGeometry(w, height);
    geo.translate(0, height / 2, 0);
    const mat = new THREE.MeshBasicMaterial({ map: cd.tex, transparent: true, depthWrite: false, toneMapped: false });
    g.add(new THREE.Mesh(geo, mat));
    return g;
  }

  function addStandee(parent, name, height, x, baseY, z, rotY) {
    const s = makeStandee(name, height);
    s.position.set(x, baseY, z);
    s.rotation.y = rotY;
    s.visible = false;
    parent.add(s);
    return { s, baseY, rotY };
  }

  function poseStandee(o, lf, t, s0, ph) {
    const pop = easeOutBack(smooth(s0, s0 + 15, lf), 1.6);
    o.s.visible = lf >= s0;
    o.s.scale.setScalar(Math.max(0.001, pop));
    o.s.position.y = o.baseY + Math.sin(t * 1.5 + ph) * 0.018 - (1 - clamp(pop)) * 0.22;
    o.s.rotation.y = o.rotY + Math.sin(t * 0.85 + ph) * 0.06;
    o.s.rotation.z = Math.sin(t * 1.1 + ph * 1.6) * 0.012;
  }

  const specs = [
    { id: 'hook', rimMat: matGold, castName: 'amina', dyn: dynTex(760, 452), update: updateHookCanvas },
    { id: 'network', rimMat: matCobalt, castName: 'baraka', dyn: dynTex(760, 452), update: updateNetworkCanvas, proof: 'network' },
    { id: 'curl', rimMat: matGold, castName: 'juma', dyn: dynTex(760, 452), update: updateCurlCanvas, proof: 'curl' },
    { id: 'mitm', rimMat: matEmerald, castName: 'amina', dyn: dynTex(760, 452), update: updateMitmCanvas, proof: 'mitm' },
    { id: 'bundle', rimMat: matViolet, castName: 'juma', dyn: dynTex(760, 452), update: updateBundleCanvas, proof: 'bundle' },
    { id: 'rules', rimMat: matRose, castName: 'baraka', dyn: dynTex(760, 452), update: updateRulesCanvas, proof: 'rules' },
  ];
  const TIP_BOARD_X = -1.52, TIP_BOARD_Y = 0.10, TIP_BOARD_S = 0.90;
  const TIP_CAST_H = 2.50, TIP_CAST_X = 1.86;
  const DEV_X = 0.42, DEV_Y = 0.03, DEV_Z = 0.16, DEV_ROT = -0.13, DEV_S0 = 34;
  const groups = {};
  const boards = {};
  const standees = {};
  specs.forEach((sp) => {
    const grp = new THREE.Group(); scene.add(grp);
    const art = new THREE.Group(); grp.add(art);
    sp.update(sp.dyn, 0);
    const isTip = !!sp.proof;
    const board = makeScreenBoard(2.86, 1.74, sp.rimMat, sp.dyn, 2.70, 1.606);
    const bX = isTip ? TIP_BOARD_X : -0.80, bY = isTip ? TIP_BOARD_Y : 0.04, bS = isTip ? TIP_BOARD_S : 1;
    board.position.set(bX, bY, 0);
    if (isTip) board.scale.setScalar(bS);
    art.add(board);
    const st = addStandee(grp, sp.castName, isTip ? TIP_CAST_H : 2.62, isTip ? TIP_CAST_X : 1.72, CAST_Y, 0.12, -0.08);
    let dev = null;
    if (isTip && proofs[sp.proof]) {
      dev = makeScreenBoard(0.94, 1.98, sp.rimMat, { tex: imgTex(proofs[sp.proof]) }, 0.84, 1.84);
      dev.position.set(DEV_X, DEV_Y, DEV_Z);
      dev.rotation.y = DEV_ROT;
      dev.visible = false;
      grp.add(dev);
    }
    grp.userData = { art, board, dyn: sp.dyn, update: sp.update, st, dev, bY };
    groups[sp.id] = grp;
    boards[sp.id] = board;
    standees[sp.id] = st;
  });

  const gPitch = new THREE.Group(); scene.add(gPitch);
  let pitchArt;
  {
    pitchArt = new THREE.Group(); gPitch.add(pitchArt);
    const laptop = new THREE.Group();
    laptop.position.set(-0.42, -0.04, 0);
    laptop.scale.setScalar(0.9);
    pitchArt.add(laptop);
    const lBase = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.10, 1.66), matSilver);
    lBase.position.set(0, -0.78, 0.42); lBase.castShadow = true; laptop.add(lBase);
    const lLid = new THREE.Mesh(new THREE.BoxGeometry(2.64, 1.66, 0.08), matDark);
    lLid.position.set(0, 0.06, -0.34); lLid.rotation.x = -0.14; lLid.castShadow = true; laptop.add(lLid);
    const lScr = new THREE.Mesh(new THREE.PlaneGeometry(2.48, 1.55), new THREE.MeshBasicMaterial({ map: imgTex(siteHomeImg), toneMapped: false }));
    lScr.position.set(0, 0.06, -0.295); lScr.rotation.x = -0.14; laptop.add(lScr);
    const lGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.51, 1.58), matGlass);
    lGlass.position.set(0, 0.06, -0.286); lGlass.rotation.x = -0.14; laptop.add(lGlass);

    const phone2 = new THREE.Group();
    phone2.position.set(1.76, -0.04, 0.35);
    pitchArt.add(phone2);
    const p2Body = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.72, 0.12), matDark);
    p2Body.castShadow = true; phone2.add(p2Body);
    const p2Rim = new THREE.Mesh(new THREE.BoxGeometry(0.91, 1.77, 0.08), matSilver);
    phone2.add(p2Rim);
    const p2Scr = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.56), new THREE.MeshBasicMaterial({ map: imgTex(siteMobileImg), toneMapped: false }));
    p2Scr.position.z = 0.065; phone2.add(p2Scr);
    const p2Glass = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 1.58), matGlass);
    p2Glass.position.z = 0.072; phone2.add(p2Glass);

    const urlDyn = dynTex(460, 120);
    drawUrlBadge(urlDyn.g, 460, 120);
    urlDyn.tex.needsUpdate = true;
    const urlBadge = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.39), new THREE.MeshBasicMaterial({ map: urlDyn.tex, transparent: true, toneMapped: false }));
    urlBadge.position.set(1.74, -1.12, 0.55);
    urlBadge.visible = false;
    pitchArt.add(urlBadge);

    const orb = new THREE.Group();
    orb.position.set(-2.20, 1.10, 0.45);
    pitchArt.add(orb);
    const oCore = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 40), matDark);
    oCore.rotation.x = Math.PI / 2; oCore.castShadow = true; orb.add(oCore);
    const oRing = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.035, 14, 52), matGold);
    orb.add(oRing);
    const orbDyn = dynTex(256, 256);
    drawOrbFace(orbDyn.g, 256, 256, logoImg);
    orbDyn.tex.needsUpdate = true;
    const oFace = new THREE.Mesh(new THREE.CircleGeometry(0.30, 36), new THREE.MeshBasicMaterial({ map: orbDyn.tex, toneMapped: false }));
    oFace.position.z = 0.073; orb.add(oFace);

    const portraits = [];
    const pSpecs = [
      { img: cast.amina, bg: '#ffedd5', x: -1.78 },
      { img: cast.juma, bg: '#ccfbf1', x: -1.06 },
      { img: cast.baraka, bg: '#dbeafe', x: -0.34 },
    ];
    for (const ps of pSpecs) {
      const pd = dynTex(300, 300);
      drawPortraitFace(pd.g, 300, 300, ps.img, ps.bg);
      pd.tex.needsUpdate = true;
      const med = makePortrait(pd, matEmerald);
      med.position.set(ps.x, -1.30, 0.35);
      med.visible = false;
      pitchArt.add(med);
      portraits.push(med);
    }

    gPitch.userData = { laptop, phone2, urlBadge, orb, oRing, portraits };
  }

  const gCta = new THREE.Group(); scene.add(gCta);
  let ctaCard, ctaCast;
  {
    ctaCard = new THREE.Group();
    ctaCard.position.set(0, 0.62, 0);
    gCta.add(ctaCard);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.50, 1.36, 0.16), matDark);
    body.castShadow = true; ctaCard.add(body);
    const rimM = new THREE.Mesh(new THREE.BoxGeometry(3.58, 1.44, 0.11), matEmerald);
    ctaCard.add(rimM);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.28, 1.24), new THREE.MeshBasicMaterial({ map: makeCanvasTex(820, 310, drawCtaCard), toneMapped: false }));
    face.position.z = 0.086;
    ctaCard.add(face);
    ctaCast = [
      addStandee(gCta, 'amina', 1.60, -1.12, CTA_Y, 0.15, 0.20),
      addStandee(gCta, 'juma', 1.60, 0.00, CTA_Y, 0.15, 0.0),
      addStandee(gCta, 'baraka', 1.60, 1.12, CTA_Y, 0.15, -0.20),
    ];
    gCta.userData = { card: ctaCard };
  }

  const all = [groups.hook, groups.network, groups.curl, groups.mitm, groups.bundle, groups.rules, gPitch, gCta];

  function renderTip(id, lf, delay, phase, rimCol) {
    const grp = groups[id];
    grp.visible = true;
    const t = lf / 30;
    const ud = grp.userData;
    ud.art.scale.setScalar(easeOutBack(smooth(0, 18, lf), 1.2));
    ud.update(ud.dyn, lf);
    ud.board.rotation.y = 0.09 + Math.sin(t * 0.8) * 0.09;
    ud.board.position.y = ud.bY + Math.sin(t * 1.3) * 0.03;
    if (ud.dev) {
      const pop = easeOutBack(smooth(DEV_S0, DEV_S0 + 16, lf), 1.7);
      ud.dev.visible = lf >= DEV_S0;
      ud.dev.scale.setScalar(Math.max(0.001, pop));
      ud.dev.position.set(DEV_X, DEV_Y + Math.sin(t * 1.5 + 0.7) * 0.035 - (1 - clamp(pop)) * 0.18, DEV_Z);
      ud.dev.rotation.y = DEV_ROT + Math.sin(t * 0.85 + 0.5) * 0.07;
      ud.dev.rotation.z = Math.sin(t * 1.1 + 0.3) * 0.012;
      ud.dev.rotation.x = Math.sin(t * 0.9) * 0.02;
    }
    poseStandee(ud.st, lf, t, delay, phase);
    camera.position.set(0, 0.22, 5.85 - t * 0.035);
    camera.lookAt(0.05, 0.02, 0);
    rim.color.set(rimCol);
  }

  function render3D(f) {
    all.forEach((g) => { g.visible = false; });

    if (f < 309) {
      renderTip('hook', f, 8, 0.4, '#60a5fa');
    } else if (f < 739) {
      renderTip('network', f - 309, 6, 1.1, '#3b82f6');
    } else if (f < 1156) {
      renderTip('curl', f - 739, 6, 2.2, '#f59e0b');
    } else if (f < 1460) {
      renderTip('mitm', f - 1156, 6, 3.1, '#34d399');
    } else if (f < 1783) {
      renderTip('bundle', f - 1460, 6, 4.0, '#a78bfa');
    } else if (f < 2152) {
      renderTip('rules', f - 1783, 6, 4.9, '#fb7185');
    } else if (f < 2418) {
      gPitch.visible = true;
      const lf = f - 2152, t = lf / 30;
      pitchArt.scale.setScalar(easeOutBack(smooth(0, 18, lf), 1.2));
      const { laptop, phone2, urlBadge, orb, oRing, portraits } = gPitch.userData;
      laptop.rotation.y = 0.10 + Math.sin(t * 0.8) * 0.10;
      laptop.position.y = -0.04 + Math.sin(t * 1.3) * 0.03;
      phone2.rotation.y = -0.22 + Math.sin(t * 1.0) * 0.16;
      phone2.position.y = -0.04 + Math.sin(t * 1.6) * 0.03;
      orb.position.y = 1.10 + Math.sin(t * 1.9) * 0.06;
      orb.rotation.y = -0.25 + Math.sin(t * 1.3) * 0.30;
      oRing.rotation.z = t * 1.2;
      urlBadge.visible = lf >= 58;
      urlBadge.scale.setScalar(Math.max(0.001, easeOutBack(smooth(58, 72, lf), 1.6)));
      portraits.forEach((p, i) => {
        const s0 = 82 + i * 8;
        p.visible = lf >= s0;
        p.scale.setScalar(Math.max(0.001, easeOutBack(smooth(s0, s0 + 13, lf), 1.8)));
        p.position.y = -1.30 + Math.sin(t * 1.7 + i * 1.1) * 0.025;
        p.rotation.y = Math.sin(t * 1.0 + i * 0.8) * 0.12;
      });
      camera.position.set(0, 0.22, 5.85 - t * 0.035);
      camera.lookAt(0.0, 0.02, 0);
      rim.color.set('#60a5fa');
    } else {
      gCta.visible = true;
      const lf = f - 2418, t = lf / 30;
      ctaCard.scale.setScalar(easeOutBack(smooth(0, 16, lf), 1.3));
      ctaCard.rotation.y = Math.sin(t * 1.2) * 0.14;
      ctaCard.rotation.x = Math.sin(t * 0.9) * 0.05;
      ctaCard.position.y = 0.62 + Math.sin(t * 1.8) * 0.05;
      ctaCast.forEach((o, i) => poseStandee(o, lf, t, 4 + i * 8, i * 1.3));
      camera.position.set(0, 0.12, 5.72 - t * 0.06);
      camera.lookAt(0, 0, 0);
      rim.color.set('#10b981');
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
