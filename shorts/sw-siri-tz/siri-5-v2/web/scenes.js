// Scene painters — one idea per beat, drawn deterministically from the global frame index.
import {
  W, H, C, ctx, text, measure, fit, fitLines, roundRect, pill,
  clamp, lerp, smooth, out, back, hash,
} from './core.js';

const sec = (s) => ({ lf: s.lf, d: s.b - s.a });
const rise = (t) => 46 * (1 - out(t));

// ---------------------------------------------------------------- 1 HOOK
export function hook(s, f) {
  const { lf } = sec(s);
  const l1 = smooth(4, 22, lf);
  const l2 = smooth(22, 40, lf);
  const outL = 1 - smooth(96, 116, lf);
  const word = 'KOPA';
  const trackIn = smooth(0, 8, lf);

  if (outL > 0.01) {
    ctx.save();
    ctx.globalAlpha = outL;
    text('KOPA', 72, 470 - 30 * (1 - l1), 250, C.dim, { weight: 900, track: -8, alpha: trackIn });
    const sz = fit('DAKIKA TANO', W - 144, 150, { weight: 900, track: -4 });
    text('DAKIKA TANO', 72, 610 + rise(l1), sz, C.ink, { weight: 900, track: -4 });
    if (l2 > 0) {
      ctx.save();
      ctx.globalAlpha = l2;
      text('DENI LA MIAKA MITANO', 72, 760 + rise(l2), 104, C.red, { weight: 900, track: -3 });
      ctx.restore();
    }
    ctx.restore();
  }

  const big = smooth(112, 140, lf);
  if (big > 0) {
    const sc = 0.9 + 0.1 * back(big);
    ctx.save();
    ctx.globalAlpha = clamp(big * 1.4);
    ctx.translate(W / 2, 900);
    ctx.scale(sc, sc);
    text('SIRI 5', 0, 0, 300, C.ink, { weight: 900, align: 'center', track: -12 });
    text('ZA KIFEDHA', 0, 130, 68, C.lime, { mono: true, weight: 700, align: 'center', track: 10 });
    ctx.restore();
  }

  // red stamp lands on the claim
  const stamp = smooth(176, 188, lf);
  if (stamp > 0) {
    const sc = 0.7 + 0.3 * back(stamp);
    ctx.save();
    ctx.translate(W / 2, 1290);
    ctx.rotate(-0.045);
    ctx.scale(sc, sc);
    const label = 'SI KILA, SI KILA';
    const w = 690, h = 112;
    ctx.globalAlpha = stamp;
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 12);
    ctx.stroke();
    text('HII NDIO TANO', 0, 26, 62, C.red, { weight: 900, align: 'center', track: 2 });
    ctx.restore();
    void label;
  }
}

// ------------------------------------------------------- 2 Riba watcher (clock + ticking interest)
export function interest(s, f) {
  const { lf, d } = sec(s);
  text('01 / 05', 72, 268, 22, C.lime, { mono: true, weight: 700, track: 4 });
  fitLines(['RIBA', 'HAI...?'], 540, 430, W - 200, 150, 0.98, { color: C.ink, weight: 900, track: -6 });

  // clock face
  const cx = 540, cy = 1010, r = 236;
  const grow = out(clamp(lf / 26));
  ctx.save();
  ctx.globalAlpha = 0.9;
  ctx.strokeStyle = 'rgba(247,242,231,0.30)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r * grow, 0, Math.PI * 2);
  ctx.stroke();
  // tick marks
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const on = clamp((lf - 8 - i * 0.35) / 6);
    if (on <= 0) continue;
    const r1 = r - 22, r2 = r - (i % 5 === 0 ? 44 : 32);
    ctx.strokeStyle = i % 5 === 0 ? C.lime : 'rgba(247,242,231,0.35)';
    ctx.lineWidth = i % 5 === 0 ? 5 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }
  // sweep hand completing a full turn = one day of interest
  const hand = clamp((lf - 30) / 150) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = C.red;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hand) * (r - 60), cy + Math.sin(hand) * (r - 60));
  ctx.stroke();
  ctx.fillStyle = C.red;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // counter that keeps climbing while the sentence plays
  const rate = 1.9; // TZS per frame — reads as "it never stops"
  const val = Math.floor(clamp((lf - 34) / 120) * 420000 * rate);
  const shown = 'TZS ' + val.toLocaleString('en-US');
  text(shown, cx, cy + 96, 54, C.ink, { mono: true, weight: 700, align: 'center' });

  const note = smooth(d * 0.55, d * 0.62, lf);
  if (note > 0) {
    ctx.save();
    ctx.globalAlpha = note;
    pill('HAISIMAMI — INAONGEZEKA', 540, 1400, 24, 'rgba(255,59,48,0.16)', C.red);
    ctx.restore();
  }
}

// ------------------------------------------------------- 3 Blacklist card
export function blacklist(s, f) {
  const { lf, d } = sec(s);
  text('02 / 05', 72, 268, 22, C.lime, { mono: true, weight: 700, track: 4 });
  fitLines(['DENI MOJA.', 'JINA MOJA.'], 540, 400, W - 200, 116, 1.02, { color: C.ink, weight: 900, track: -5 });

  const pop = out(clamp((lf - 30) / 22));
  const cardY = 560;
  ctx.save();
  ctx.globalAlpha = clamp((lf - 26) / 12);
  ctx.translate(0, 40 * (1 - pop));
  roundRect(72, cardY, W - 144, 210, 26, 'rgba(8,32,22,0.9)');
  ctx.strokeStyle = 'rgba(201,249,92,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(72, cardY, W - 144, 210, 26);
  ctx.stroke();
  text('ORODHA YA WAKOPAJI', 112, cardY + 52, 24, C.dim, { mono: true, weight: 700, track: 3 });
  text('JINA LAKO', 112, cardY + 132, 74, C.red, { weight: 900, track: -2 });
  text('HAKIKA', 112, cardY + 176, 30, C.amber, { weight: 800, track: 2 });
  ctx.restore();

  // rows of other names slid in behind yours
  const rows = 4;
  for (let i = 0; i < rows; i++) {
    const t = clamp((lf - 58 - i * 8) / 14);
    if (t <= 0) continue;
    const y = 840 + i * 92;
    ctx.save();
    ctx.globalAlpha = 0.5 * out(t);
    roundRect(72 + 20 * (1 - out(t)), y, W - 144 - 40 * (1 - out(t)), 74, 14, 'rgba(247,242,231,0.07)');
    text(`••••• ••••• •${i}`, 112, y + 50, 26, C.dim, { mono: true, weight: 700 });
    ctx.restore();
  }

  const punch = smooth(d * 0.62, d * 0.68, lf);
  if (punch > 0) {
    ctx.save();
    ctx.globalAlpha = punch;
    ctx.translate(540, 1380);
    ctx.scale(0.85 + 0.15 * back(punch), 0.85 + 0.15 * back(punch));
    text('HATA UNA KAZI NZURI', 0, 0, 46, C.ink, { weight: 900, align: 'center', track: -1 });
    ctx.restore();
  }
}

// ------------------------------------------------------- 4 Data permission sheet
export function permissions(s, f) {
  const { lf, d } = sec(s);
  text('03 / 05', 72, 268, 22, C.lime, { mono: true, weight: 700, track: 4 });
  fitLines(['APP INATOSA', 'ULINZI WAKO.'], 540, 400, W - 200, 104, 1.02, { color: C.ink, weight: 900, track: -4 });

  const sheet = out(clamp((lf - 24) / 20));
  const y0 = 560;
  ctx.save();
  ctx.globalAlpha = clamp((lf - 20) / 12);
  ctx.translate(0, 90 * (1 - sheet));
  roundRect(96, y0, W - 192, 660, 32, 'rgba(9,34,24,0.94)');
  ctx.strokeStyle = 'rgba(247,242,231,0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(96, y0, W - 192, 660, 32);
  ctx.stroke();
  text('RUHUSA', 144, y0 + 74, 30, C.dim, { mono: true, weight: 700, track: 6 });

  const items = [
    ['MIAMALA YAKO YOTE', true],
    ['MAWASILIANO YAKO', true],
    ['KAMERA NA PICHA', true],
    ['ENEO LAKO', true],
    ['SARAKA (SI LAZIMA)', false],
  ];
  items.forEach(([label, granted], i) => {
    const t = clamp((lf - 46 - i * 14) / 12);
    if (t <= 0) return;
    const y = y0 + 130 + i * 96;
    ctx.save();
    ctx.globalAlpha = out(t);
    text(label, 144 + 24 * (1 - out(t)), y + 40, 40, C.ink, { weight: 800, track: -1 });
    // toggle
    const tx = W - 216, tw = 92, th = 48;
    const on = granted ? out(clamp((t - 0.15) / 0.6)) : 0;
    roundRect(tx, y + 2, tw, th, th / 2, granted ? `rgba(255,59,48,${0.30 + 0.7 * on})` : 'rgba(247,242,231,0.22)');
    ctx.fillStyle = C.ink;
    ctx.beginPath();
    ctx.arc(lerp(tx + th / 2, tx + tw - th / 2, on), y + 2 + th / 2, th / 2 - 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();

  const punch = smooth(d * 0.6, d * 0.68, lf);
  if (punch > 0) {
    ctx.save();
    ctx.globalAlpha = punch;
    pill('INAPIGA PICHA ZA MAWASILIANO', 540, 1330, 25, 'rgba(255,59,48,0.18)', C.red);
    ctx.restore();
  }
}

// ------------------------------------------------------- 5 Fast money evaporates
export function fastmoney(s, f) {
  const { lf, d } = sec(s);
  text('04 / 05', 72, 268, 22, C.lime, { mono: true, weight: 700, track: 4 });
  fitLines(['HELA YA', 'DAKIKA MOJA.'], 540, 400, W - 200, 120, 1.02, { color: C.ink, weight: 900, track: -5 });

  // coin drops in fast, then dissolves upward
  const drop = out(clamp((lf - 22) / 18));
  const fade = clamp((lf - 84) / 70);
  const cy = 780 + 120 * (1 - drop);
  ctx.save();
  ctx.globalAlpha = clamp((lf - 18) / 10) * (1 - 0.85 * fade);
  const g = ctx.createRadialGradient(540, cy, 10, 540, cy, 150);
  g.addColorStop(0, '#ffe9a8');
  g.addColorStop(0.7, '#e8b53a');
  g.addColorStop(1, '#a97c12');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(540, cy, 140 - 20 * fade, 0, Math.PI * 2);
  ctx.fill();
  text('TZS', 540, cy - 6, 56, 'rgba(60,36,0,0.75)', { weight: 900, align: 'center', track: 2 });
  text('10,000', 540, cy + 46, 40, 'rgba(60,36,0,0.75)', { weight: 900, align: 'center' });
  ctx.restore();

  // particle trail drifting up into the headline
  for (let i = 0; i < 26; i++) {
    const t0 = 70 + i * 1.6;
    const t = clamp((lf - t0) / 90);
    if (t <= 0) continue;
    const px = 380 + hash(i * 3.1) * 320 + Math.sin((f + i * 20) * 0.05) * 26;
    const py = cy - t * 420 - i * 4;
    ctx.save();
    ctx.globalAlpha = (1 - t) * 0.8;
    ctx.fillStyle = i % 3 === 0 ? C.red : '#ffd166';
    ctx.beginPath();
    ctx.arc(px, py, 2 + hash(i) * 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const list = [['POMBE', 0], ['KAMARI', 1], ['VITU VYA KUFURAHISHA', 2]];
  list.forEach(([label, i]) => {
    const t = clamp((lf - (d * 0.56) - i * 12) / 14);
    if (t <= 0) return;
    ctx.save();
    ctx.globalAlpha = out(t);
    text(label, 120 + 40 * (1 - out(t)), 1230 + i * 92, 46, C.ink, { weight: 900, track: -1 });
    const lw = measure(label, 46, { weight: 900, track: -1 });
    ctx.strokeStyle = C.red;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(120, 1216 + i * 92);
    ctx.lineTo(120 + lw * out(clamp(t * 1.6)), 1216 + i * 92);
    ctx.stroke();
    ctx.restore();
  });
}

// ------------------------------------------------------- 6 Character vs capacity
export function capacity(s, f) {
  const { lf, d } = sec(s);
  text('05 / 05', 72, 268, 22, C.lime, { mono: true, weight: 700, track: 4 });
  fitLines(['BENKI INAJALI', 'TABIA, SIO HELA.'], 540, 400, W - 200, 100, 1.02, { color: C.ink, weight: 900, track: -4 });

  const pair = (x, title, big, sub, color, base, start) => {
    const t = out(clamp((lf - start) / 22));
    const h = base * t;
    roundRect(x, 1180 - h, 300, h, 20, color);
    ctx.save();
    ctx.globalAlpha = clamp((lf - start) / 12);
    text(title, x + 150, 1290, 26, C.dim, { mono: true, weight: 700, align: 'center', track: 3 });
    text(big, x + 150, 1180 - h - 34, 62, C.ink, { weight: 900, align: 'center', track: -2 });
    text(sub, x + 150, 1352, 28, color, { weight: 800, align: 'center' });
    ctx.restore();
  };
  pair(96, 'MTU A', 'TZS 3M', 'MADENI', 'rgba(255,59,48,0.75)', 120, 40);
  pair(564, 'MTU B', 'TZS 100K', 'AKIBA', C.lime, 420, 60);

  const punch = smooth(d * 0.6, d * 0.68, lf);
  if (punch > 0) {
    ctx.save();
    ctx.globalAlpha = punch;
    text('AKIBA > KIPATO', 540, 1480, 62, C.lime, { weight: 900, align: 'center', track: -2 });
    ctx.restore();
  }
}

// ------------------------------------------------------- 7 Five-second rule
export function fiverule(s, f) {
  const { lf, d } = sec(s);
  fitLines(['KAZOELEA', 'KUSIMAMA.'], 540, 330, W - 200, 118, 1.02, { color: C.ink, weight: 900, track: -5 });
  text('SECONDE TANO KABLA YA KUBONYEZA', 540, 500, 26, C.dim, { mono: true, weight: 700, align: 'center', track: 3 });

  for (let i = 5; i >= 1; i--) {
    const t = out(clamp((lf - 26 - (5 - i) * 22) / 16));
    if (t <= 0) continue;
    const y = 700 + (5 - i) * 150;
    const sc = 0.9 + 0.1 * t;
    ctx.save();
    ctx.globalAlpha = clamp(t * 1.3);
    ctx.translate(150, y);
    ctx.scale(sc, sc);
    text(String(i), 0, 0, 110, i === 1 ? C.red : C.ink, { weight: 900 });
    ctx.restore();
    text(['SEKONDE MOJA', 'SEKONDE MBILI', 'SEKONDE TATU', 'SEKONDE NNE', 'SEKONDE TANO'][i - 1],
      300, y, 34, i === 1 ? C.red : C.dim, { weight: 800, track: 1, alpha: clamp(t * 1.3) });
  }

  const punch = smooth(d * 0.62, d * 0.7, lf);
  if (punch > 0) {
    ctx.save();
    ctx.globalAlpha = punch;
    text('HIYO SI MKOPO.', 540, 1600, 64, C.ink, { weight: 900, align: 'center', track: -2 });
    ctx.restore();
  }
}

// ------------------------------------------------------- 8 CTA
export function cta(s, f) {
  const { lf } = sec(s);
  const q = smooth(8, 34, lf);
  if (q > 0) {
    ctx.save();
    ctx.globalAlpha = q;
    fitLines(['UMESHAWAHI', 'KUKOPA DHARURA?'], 540, 620 + rise(q), W - 200, 96, 1.04, { color: C.ink, weight: 900, track: -4 });
    ctx.restore();
  }
  const a = smooth(52, 72, lf);
  if (a > 0) {
    ctx.save();
    ctx.globalAlpha = a;
    const pulse = 1 + 0.02 * Math.sin(f * 0.12);
    ctx.translate(540, 1080);
    ctx.scale(pulse, pulse);
    pill('ANDIKA KWENYE MAONI', 0, 0, 30, C.lime, '#08160e');
    ctx.restore();
  }
  const b = smooth(92, 112, lf);
  if (b > 0) {
    ctx.save();
    ctx.globalAlpha = b;
    text('FUATA KWA SIRI ZAIDI', 540, 1220 + rise(b), 34, C.ink, { weight: 800, align: 'center', track: 3 });
    ctx.restore();
  }
  const c = smooth(130, 150, lf);
  if (c > 0) {
    ctx.save();
    ctx.globalAlpha = c;
    text('AL TRAWARE', 540, 1400, 26, C.dim, { mono: true, weight: 700, align: 'center', track: 8 });
    ctx.restore();
  }
}

export const SCENES = { hook, interest, blacklist, permissions, fastmoney, capacity, fiverule, cta };
