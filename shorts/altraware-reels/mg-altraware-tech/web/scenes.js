import { C, F, W, H, clamp, lerp, ease, rr, box, text, measure, bg, grid, ring, dot, line, arrow, kinetic, eyebrow, chip, sweep, vignette, phone, bars } from './mg.js';

// ---------- S1 hook: dark ----------
export function s01(c, f, t) {
  bg(c, C.ink, [
    { x: 300, y: 420, r: 900, c1: 'rgba(75,91,245,.55)', c2: 'rgba(11,18,32,0)', sp: .22, dx: 70, dy: 60 },
    { x: 880, y: 1250, r: 820, c1: 'rgba(58,224,208,.30)', c2: 'rgba(11,18,32,0)', sp: .18, dx: 60, dy: 80 },
  ], t);
  grid(c, .045);
  // orbiting system
  const cx = 540, cy = 610;
  c.save(); c.translate(cx, cy); c.rotate(t * .18);
  ring(c, 0, 0, 300, 'rgba(255,255,255,.10)', 2);
  ring(c, 0, 0, 372, 'rgba(201,242,78,.22)', 2);
  for (let i = 0; i < 10; i++) {
    const a = i / 10 * Math.PI * 2, r = i % 2 ? 300 : 372;
    dot(c, Math.cos(a) * r, Math.sin(a) * r, i % 3 === 0 ? 7 : 4, i % 3 === 0 ? C.lime : 'rgba(255,255,255,.45)');
  }
  c.restore();
  eyebrow(c, 'ALTRAWARE  /  01', 540, 150, 'rgba(255,255,255,.62)');
  kinetic(c, [
    { words: [{ t: 'Teknolojia' }] },
    { words: [{ t: 'si' }, { t: 'kitu' }] },
    { words: [{ t: 'cha' }, { t: 'mbali.', a: 1 }] },
  ], 540, 840, 132, 168, t, { delay: .18, stagger: .08, rise: 54 });
  const up = ease.out(clamp((t - 1.5) / .6));
  if (up > 0) {
    c.save(); c.globalAlpha = Math.min(1, up * 1.4);
    line(c, 540 - 110 * up, 1320, 540 + 110 * up, 1320, C.lime, 6);
    c.restore();
    text(c, 'Tanzania  ·  biashara  ·  teknolojia', 540, 1392, { size: 30, weight: 500, color: 'rgba(255,255,255,.72)', alpha: Math.min(1, up) });
  }
}

// ---------- S2 everyday objects: cream ----------
export function s02(c, f, t) {
  bg(c, C.cream, [
    { x: 880, y: 380, r: 780, c1: 'rgba(255,184,77,.55)', c2: 'rgba(247,243,232,0)', sp: .2, dx: 60, dy: 40 },
    { x: 180, y: 1500, r: 760, c1: 'rgba(75,91,245,.20)', c2: 'rgba(247,243,232,0)', sp: .16, dx: 50, dy: 60 },
  ], t);
  eyebrow(c, 'ALTRAWARE  /  02', 540, 190, 'rgba(11,18,32,.45)');
  kinetic(c, [
    { words: [{ t: 'Ni' }, { t: 'kile' }, { t: 'unachotumia' }] },
    { words: [{ t: 'kila' }, { t: 'siku.', a: 1 }] },
  ], 540, 470, 96, 126, t, { delay: .1, stagger: .07, color: C.ink, accent: C.indigo, rise: 40 });

  const items = [
    { label: 'Simu', x: 238, y: 1230 },
    { label: 'Kadi', x: 540, y: 1250 },
    { label: 'Wi-Fi', x: 842, y: 1230 },
  ];
  items.forEach((it, i) => {
    const p = ease.outBack(clamp((t - .55 - i * .16) / .5));
    if (p <= .01) return;
    const y = it.y + Math.sin(t * 1.6 + i) * 8;
    c.save(); c.translate(it.x, y); c.scale(p, p);
    box(c, -168, -168, 336, 336, 50, C.paper, 'rgba(11,18,32,.10)', 3);
    c.shadowColor = 'rgba(11,18,32,.14)'; c.shadowBlur = 30; c.shadowOffsetY = 16;
    box(c, -168, -168, 336, 336, 50, C.paper, null, 0);
    c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    if (i === 0) { phone(c, 0, -26, 112, 204, C.ink, null); dot(c, 0, 62, 6, 'rgba(255,255,255,.55)'); box(c, -34, -70, 68, 68, 14, 'rgba(255,255,255,.14)', null, 0); }
    if (i === 1) { box(c, -96, -58, 192, 120, 18, C.indigo, null, 0); box(c, -68, -84, 136, 16, 8, C.ink, null, 0); box(c, -74, 6, 74, 12, 6, 'rgba(255,255,255,.62)', null, 0); dot(c, 62, 34, 13, C.lime); }
    if (i === 2) {
      for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(0, 46, 26 + k * 26, Math.PI * 1.22, Math.PI * 1.78); c.strokeStyle = C.ink; c.lineWidth = 13; c.lineCap = 'round'; c.stroke(); }
      dot(c, 0, 46, 10, C.ink);
    }
    text(c, it.label, 0, 232, { size: 38, weight: 700, color: 'rgba(11,18,32,.72)' });
    c.restore();
  });
}

// ---------- S3 tools connect: indigo ----------
export function s03(c, f, t) {
  bg(c, '#1A237E', [
    { x: 540, y: 980, r: 1100, c1: 'rgba(75,91,245,.85)', c2: 'rgba(26,35,126,0)', sp: .14, dx: 40, dy: 50 },
    { x: 120, y: 300, r: 700, c1: 'rgba(58,224,208,.35)', c2: 'rgba(26,35,126,0)', sp: .2, dx: 60, dy: 40 },
  ], t);
  grid(c, .05, 100, '#FFFFFF');
  eyebrow(c, 'ALTRAWARE  /  03', 540, 150, 'rgba(255,255,255,.6)');

  kinetic(c, [{ words: [{ t: 'Tovuti.' }, { t: 'Malipo.' }, { t: 'Data.', a: 1 }] }], 540, 330, 88, 110, t, { delay: .05, stagger: .13 });

  const cx = 540, cy = 900;
  const pull = ease.out(clamp((t - 1.05) / .8));
  const cards = [
    { x: 268, y: 790, w: 418, h: 268, from: [-600, 0] },
    { x: 812, y: 808, w: 418, h: 268, from: [600, 0] },
    { x: 540, y: 1152, w: 486, h: 282, from: [0, 520] },
  ];
  cards.forEach((k, i) => {
    const p = ease.outBack(clamp((t - .35 - i * .14) / .55));
    if (p <= .01) return;
    const fx = cx + (k.x - cx) * lerp(.55, 1, 1 - pull * 0) ;
    const x = lerp(cx + k.from[0], k.x, p), y = lerp(cy + k.from[1], k.y, p) + Math.sin(t * 1.3 + i) * 5;
    c.save();
    c.globalAlpha = Math.min(1, p * 1.6);
    box(c, x - k.w / 2, y - k.h / 2, k.w, k.h, 26, 'rgba(255,255,255,.96)', null, 0);
    box(c, x - k.w / 2, y - k.h / 2, k.w, 52, 26, 'rgba(11,18,32,.06)', null, 0);
    for (let d = 0; d < 3; d++) dot(c, x - k.w / 2 + 30 + d * 22, y - k.h / 2 + 26, 6, 'rgba(11,18,32,.18)');
    if (i === 0) {
      box(c, x - k.w / 2 + 26, y - k.h / 2 + 78, k.w - 52, 34, 8, 'rgba(75,91,245,.22)', null, 0);
      box(c, x - k.w / 2 + 26, y - k.h / 2 + 130, k.w - 140, 20, 10, 'rgba(11,18,32,.16)', null, 0);
      box(c, x - k.w / 2 + 26, y - k.h / 2 + 168, k.w - 200, 20, 10, 'rgba(11,18,32,.10)', null, 0);
    } else if (i === 1) {
      box(c, x - 150, y - 74, 300, 170, 18, C.indigo, null, 0);
      box(c, x - 120, y - 40, 200, 16, 8, 'rgba(255,255,255,.55)', null, 0);
      box(c, x - 120, y - 4, 120, 14, 7, 'rgba(255,255,255,.35)', null, 0);
      dot(c, x + 96, y + 46, 26, C.lime);
      c.strokeStyle = C.ink; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x + 84, y + 46); c.lineTo(x + 94, y + 58); c.lineTo(x + 112, y + 34); c.stroke();
    } else {
      bars(c, x - 170, y - 60, 320, 150, [.34, .5, .63, .82, .97], 'rgba(75,91,245,.35)', t - 1.4, C.lime);
      line(c, x - 170, y + 106, x + 170, y + 106, 'rgba(11,18,32,.16)', 3);
    }
    text(c, ['Tovuti', 'Malipo', 'Data'][i], x, y + k.h / 2 + 44, { size: 30, weight: 700, color: 'rgba(255,255,255,.75)' });
    c.restore();
  });

  // connectors
  const cp = clamp((t - 1.15) / .6);
  if (cp > 0) {
    c.save(); c.globalAlpha = cp;
    [[270, 760], [810, 780], [540, 1120]].forEach(([x, y]) => {
      line(c, cx, cy, lerp(cx, x, cp), lerp(cy, y, cp), 'rgba(201,242,78,.55)', 4, [12, 14]);
    });
    ring(c, cx, cy, 34 + 6 * Math.sin(t * 4), 'rgba(201,242,78,.9)', 4);
    dot(c, cx, cy, 16, C.lime);
    c.restore();
  }
  const bp = ease.out(clamp((t - 1.9) / .5));
  if (bp > 0) text(c, 'Vinafanya kazi pamoja.', 540, 1490, { size: 60, weight: 700, color: 'rgba(255,255,255,' + (.35 + .65 * bp) + ')', alpha: bp });
}

// ---------- S4 growth: dark ----------
export function s04(c, f, t) {
  bg(c, '#080D18', [
    { x: 860, y: 500, r: 900, c1: 'rgba(58,224,208,.26)', c2: 'rgba(8,13,24,0)', sp: .2, dx: 60, dy: 50 },
    { x: 200, y: 1300, r: 860, c1: 'rgba(201,242,78,.18)', c2: 'rgba(8,13,24,0)', sp: .16, dx: 50, dy: 60 },
  ], t);
  eyebrow(c, 'ALTRAWARE  /  04', 540, 160, 'rgba(255,255,255,.6)');
  kinetic(c, [
    { words: [{ t: 'Mifumo' }, { t: 'inayokua', a: 1 }] },
    { words: [{ t: 'na' }, { t: 'biashara' }, { t: 'yako.' }] },
  ], 540, 380, 96, 124, t, { delay: .1, stagger: .08 });

  const px = 120, py = 760, pw = 840, ph = 620;
  box(c, px, py, pw, ph, 34, 'rgba(255,255,255,.06)', 'rgba(255,255,255,.12)', 2);
  grid(c, .03, 70);
  bars(c, px + 90, py + 120, pw - 180, ph - 250, [.26, .38, .47, .62, .76, .95], 'rgba(75,91,245,.65)', t - .3, C.lime);
  const lp = clamp((t - .75) / .9);
  if (lp > 0) {
    c.save(); c.beginPath(); c.rect(px, py, pw, ph); c.clip();
    const pts = [];
    for (let i = 0; i <= 40; i++) {
      const u = i / 40 * lp;
      pts.push([px + 130 + u * (pw - 260), py + ph - 230 - u * 300]);
    }
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    pts.forEach(p => c.lineTo(p[0], p[1]));
    c.strokeStyle = C.cyan; c.lineWidth = 8; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke();
    c.restore();
    const last = pts[pts.length - 1];
    dot(c, last[0], last[1], 14, C.cyan);
    ring(c, last[0], last[1], 26 + 8 * Math.sin(t * 5), 'rgba(58,224,208,.5)', 3);
  }
  const ap = ease.out(clamp((t - 1.65) / .5));
  if (ap > 0) text(c, 'Mfumo mmoja. Timu moja. Lengo moja.', 540, 1450, { size: 38, weight: 600, color: 'rgba(255,255,255,' + (.4 + .45 * ap) + ')', alpha: ap });
}

// ---------- S5 clear: cream ----------
export function s05(c, f, t) {
  bg(c, C.cream, [
    { x: 540, y: 1500, r: 900, c1: 'rgba(75,91,245,.18)', c2: 'rgba(247,243,232,0)', sp: .16, dx: 40, dy: 40 },
  ], t);
  // clutter pushed off
  const push = ease.inOut(clamp((t - .9) / .55));
  [[180, 620], [400, 560], [640, 600], [860, 650]].forEach(([x, y], i) => {
    c.save(); c.globalAlpha = .55 * (1 - push);
    c.translate(x - push * 900, y + Math.sin(t * 2 + i) * 6);
    box(c, -80, -56, 160, 112, 16, 'rgba(11,18,32,.10)', null, 0);
    box(c, -56, -30, 112, 12, 6, 'rgba(11,18,32,.18)', null, 0);
    box(c, -56, -4, 76, 12, 6, 'rgba(11,18,32,.14)', null, 0);
    c.restore();
  });
  const bar = ease.out(clamp((t - .9) / .5));
  if (bar > 0) {
    c.save(); c.globalAlpha = .9 * (1 - clamp((t - 1.5) / .55));
    line(c, 130, 680, 130 + 820 * bar, 680, C.lime, 10);
    c.restore();
  }
  kinetic(c, [
    { words: [{ t: 'Bila' }, { t: 'kelele.' }] },
    { words: [{ t: 'Bila' }, { t: 'usumbufu.', a: 1 }] },
  ], 540, 850, 124, 168, t, { delay: .12, stagger: .13, color: C.ink, accent: C.indigo, rise: 56 });
  const pp = ease.out(clamp((t - 1.75) / .5));
  if (pp > 0) {
    text(c, 'Mifumo iliyo wazi. Bila mikanganyiko.', 540, 1235, { size: 40, weight: 600, color: 'rgba(11,18,32,.6)', alpha: pp });
    line(c, 540 - 120 * pp, 1287, 540 + 120 * pp, 1287, C.lime, 7);
  }
}

// ---------- S6 end card ----------
export function s06(c, f, t) {
  bg(c, '#070B14', [
    { x: 540, y: 820, r: 900, c1: 'rgba(75,91,245,.42)', c2: 'rgba(7,11,20,0)', sp: .14, dx: 30, dy: 40 },
    { x: 540, y: 1500, r: 700, c1: 'rgba(201,242,78,.18)', c2: 'rgba(7,11,20,0)', sp: .18, dx: 40, dy: 30 },
  ], t);
  const cx = 540, cy = 815;
  for (let i = 0; i < 3; i++) {
    const rp = clamp((t - .1 - i * .22) / 1.2);
    if (rp > 0) ring(c, cx, cy, 220 + rp * 300, 'rgba(255,255,255,' + (.12 * (1 - rp)) + ')', 2);
  }
  const wp = ease.outBack(clamp(t / .7));
  if (wp > 0) {
    c.save(); c.translate(540, cy - 40); c.scale(.94 + .06 * wp, .94 + .06 * wp); c.globalAlpha = Math.min(1, wp * 1.6);
    const label = 'ALTRAWARE';
    text(c, label, 0, 0, { size: 116, weight: 800, color: C.white, spacing: '12px' });
    const w = measure(c, label, { size: 116, weight: 800, spacing: '12px' });
    dot(c, w / 2 + 34, -20, 12, C.lime);
    c.restore();
  }
  const tp = ease.out(clamp((t - .55) / .6));
  if (tp > 0) {
    text(c, 'Teknolojia inayofanya kazi.', 540, cy + 120, { size: 54, weight: 600, color: 'rgba(255,255,255,.86)', alpha: tp });
    box(c, 540 - 240, cy + 210, 480, 108, 54, C.lime, null, 0);
    text(c, 'altraware.com', 540, cy + 277, { size: 42, weight: 800, color: C.ink });
    text(c, 'Dar es Salaam  ·  Tanzania', 540, cy + 400, { size: 28, weight: 500, family: F.mono, color: 'rgba(255,255,255,.45)' });
  }
}

export const DRAW = { s01, s02, s03, s04, s05, s06 };
