import {
  W, H, C, F, clamp, lerp, ease, rr, box, text, measure, reveal, kinetic,
  line, dot, ring, eyebrow, sweep, vignette, glow, film, shadow, noShadow, bg, still, cut,
} from './mg.js';

const TOTAL_T = 24.6;

function chrome(c, i, t, dark) {
  const col = dark ? C.white : C.ink;
  cut(c, dark ? 'logo_white' : 'logo', 108, 128, 46, { alpha: dark ? .62 : .88 });
  eyebrow(c, 'Altraware', 150, 128, col, dark ? .55 : .5, 22);
  text(c, String(i).padStart(2, '0') + ' / 06', 996, 128, {
    size: 22, weight: 500, family: F.mono, color: col, alpha: dark ? .42 : .42, align: 'right', spacing: '3px',
  });
  const p = clamp(t / TOTAL_T);
  line(c, 84, 1842, 996, 1842, dark ? 'rgba(255,255,255,.14)' : 'rgba(11,18,32,.12)', 2);
  line(c, 84, 1842, 84 + 912 * p, 1842, dark ? C.lime : C.indigo, 3);
}

function rule(c, x, y, w, color, p) {
  if (p <= 0) return;
  line(c, x, y, x + w * ease.outQ(p), y, color, 3);
}

function topper(c, s, y, color, p) {
  reveal(c, () => eyebrow(c, s, 84, y, color, 1, 24), 76, y - 34, 700, 46, p);
}

/* ---------------- 01 — hook ---------------- */
function s01(c, f, lt, dur) {
  bg(c, C.night, [
    { x: 540, y: 1080, r: 1000, c1: 'rgba(59,72,196,.30)', c2: 'rgba(6,10,22,0)', sp: .25, dx: 60, dy: 40 },
    { x: 240, y: 1560, r: 720, c1: 'rgba(58,224,208,.10)', c2: 'rgba(6,10,22,0)', sp: .18, dx: 40, dy: 30 },
  ], lt);

  still(c, 'studio', { alpha: .62, mode: 'screen', scale: 1.14, dy: -30, blur: 2, sat: .9 });
  film(c, lt, { mode: 'screen', scale: 1.08 + .05 * (lt / dur), alpha: .92, sat: 1.05, dy: -20 });

  c.save();
  c.globalCompositeOperation = 'multiply';
  const wash = c.createLinearGradient(0, 0, 0, H);
  wash.addColorStop(0, 'rgba(120,132,255,.55)');
  wash.addColorStop(.55, 'rgba(255,255,255,1)');
  wash.addColorStop(1, 'rgba(150,120,255,.55)');
  c.fillStyle = wash; c.fillRect(0, 0, W, H);
  c.restore();

  vignette(c, .42);

  // readability scrim behind the headline block
  c.save();
  const scrim = c.createRadialGradient(540, 880, 60, 540, 880, 640);
  scrim.addColorStop(0, 'rgba(4,7,18,.62)');
  scrim.addColorStop(.65, 'rgba(4,7,18,.28)');
  scrim.addColorStop(1, 'rgba(4,7,18,0)');
  c.fillStyle = scrim; c.fillRect(0, 0, W, H);
  c.restore();

  topper(c, '01 — Utangulizi', 470, C.lime, (lt - .1) / .5);

  kinetic(c, [
    { words: [{ t: 'Teknolojia' }] },
    { words: [{ t: 'si kitu' }] },
    { words: [{ t: 'cha' }, { t: 'mbali.', a: true }] },
  ], 540, 790, 132, 156, lt, { delay: .16, stagger: .085, dur: .58, rise: 70 });

  rule(c, 300, 1112, 480, 'rgba(201,242,78,.85)', (lt - 1.05) / .5);

  reveal(c, () => text(c, 'TEKNOLOJIA  ·  BIASHARA  ·  TANZANIA', 540, 1176, {
    size: 24, weight: 500, family: F.mono, color: C.white, alpha: .62, spacing: '4px',
  }), 160, 1140, 760, 56, (lt - 1.15) / .5);

  chrome(c, 1, f / 60, true);
}

/* ---------------- 02 — everyday ---------------- */
function s02(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FAF6EA'); g.addColorStop(.55, '#F7F3E8'); g.addColorStop(1, '#EFE9DA');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  topper(c, '02 — Kila siku', 430, C.indigo, (lt - .05) / .45);

  kinetic(c, [
    { words: [{ t: 'Ni' }, { t: 'kile' }] },
    { words: [{ t: 'unachotumia' }] },
    { words: [{ t: 'kila' }, { t: 'siku.', a: true }] },
  ], 84, 560, 92, 108, lt, {
    delay: .16, stagger: .06, dur: .5, color: C.ink, accent: C.indigo, weight: 700, rise: 58, left: 84,
  });

  reveal(c, () => text(c, 'Simu. Kadi. Mtandao. Vitu vidogo, kila siku.', 84, 872, {
    size: 34, weight: 500, family: F.body, color: '#3A4767', align: 'left', alpha: .9,
  }), 76, 838, 940, 52, (lt - .62) / .5);

  const pp = clamp((lt - .72) / .75);
  if (pp > 0) {
    const e = ease.outBack(pp);
    c.save();
    c.globalAlpha = Math.min(1, pp * 2.2);
    cut(c, 'phone', 726, 1246 + (1 - e) * 90, 780, {
      rot: -0.10, shadow: 'rgba(15,23,50,.34)', blur: 54, sy: 34,
    });
    c.restore();
  }

  const pc = clamp((lt - .96) / .7);
  if (pc > 0) {
    const e = ease.outBack(pc);
    c.save();
    c.globalAlpha = Math.min(1, pc * 2.2);
    cut(c, 'card', 296, 1318 + (1 - e) * 80, 300, {
      rot: -0.20, shadow: 'rgba(15,23,50,.38)', blur: 46, sy: 28,
    });
    c.restore();
  }

  chrome(c, 2, f / 60, false);
}

function drawIcon(c, kind, x, y, s) {
  c.save();
  c.strokeStyle = C.indigo; c.lineWidth = 6; c.lineCap = 'round'; c.lineJoin = 'round';
  if (kind === 'phone') {
    rr(c, x - s * .34, y - s, s * .68, s * 2, 10); c.stroke();
    line(c, x - 10, y - s * .78, x + 10, y - s * .78, C.indigo, 6);
    dot(c, x, y + s * .74, 5, C.indigo);
  } else if (kind === 'card') {
    rr(c, x - s, y - s * .62, s * 2, s * 1.24, 12); c.stroke();
    line(c, x - s, y - s * .2, x + s, y - s * .2, C.indigo, 6);
    line(c, x - s * .66, y + s * .46, x - s * .12, y + s * .46, C.indigo, 6);
  } else {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      c.arc(x, y + s * .5, s * (.34 + k * .3), Math.PI * 1.22, Math.PI * 1.78);
      c.stroke();
    }
    dot(c, x, y + s * .5, 6, C.indigo);
  }
  c.restore();
}

/* ---------------- 03 — systems ---------------- */
function s03(c, f, lt, dur) {
  const g = c.createLinearGradient(0, H, W, 0);
  g.addColorStop(0, '#0E1440'); g.addColorStop(.55, '#1B2374'); g.addColorStop(1, '#2B36A8');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  still(c, 'arch', { alpha: .58, mode: 'screen', scale: 1.16 + lt * .006, dy: 40, blur: 1, sat: .8, dx: -30 });
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgba(22,30,86,.55)'; c.fillRect(0, 0, W, H);
  c.restore();
  film(c, lt, { mode: 'screen', scale: 1.12, alpha: .05, blur: 8, sat: .7 });
  glow(c, 540, 980, 780, 'rgba(58,224,208,ALPHA)', .13);

  topper(c, '03 — Mifumo', 424, C.lime, (lt - .1) / .5);

  kinetic(c, [
    { words: [{ t: 'Tovuti.' }, { t: 'Malipo.' }] },
    { words: [{ t: 'Data.', a: true }] },
  ], 540, 566, 82, 98, lt, { delay: .14, stagger: .07, dur: .52, rise: 56 });

  const cards = [
    { x: 286, y: 900, w: 440, h: 268, t: 'Tovuti', s: 'altra.tanzaniareach.com' },
    { x: 540, y: 1286, w: 500, h: 268, t: 'Data', s: 'Ripoti za wakati' },
  ];
  cards.forEach((cd, i) => {
    const p = clamp((lt - .95 - i * .18) / .62);
    if (p <= 0) return;
    const e = ease.outBack(p);
    c.save();
    c.globalAlpha = Math.min(1, p * 2.4);
    c.translate(cd.x, cd.y + (1 - e) * 44);
    c.scale(.95 + .05 * e, .95 + .05 * e);
    c.shadowColor = 'rgba(3,6,24,.45)'; c.shadowBlur = 50; c.shadowOffsetY = 22;
    box(c, -cd.w / 2, -cd.h / 2, cd.w, cd.h, 28, 'rgba(8,12,38,.52)', null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    box(c, -cd.w / 2, -cd.h / 2, cd.w, cd.h, 28, null, 'rgba(255,255,255,.20)', 2);
    box(c, -cd.w / 2 + 2, -cd.h / 2 + 2, cd.w - 4, 62, 26, 'rgba(255,255,255,.08)', null, 0);
    text(c, cd.t, -cd.w / 2 + 30, -cd.h / 2 + 42, {
      size: 34, weight: 700, family: F.head, color: C.white, align: 'left',
    });
    text(c, cd.s, -cd.w / 2 + 30, -cd.h / 2 + 112, {
      size: cd.s.length > 16 ? 20 : 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.66)', align: 'left',
    });
    for (let k = 0; k < 3; k++) {
      const bw = cd.w * (0.66 - k * 0.13);
      box(c, -cd.w / 2 + 30, -cd.h / 2 + 146 + k * 38, bw, 16, 8, 'rgba(255,255,255,' + (.20 - k * .045) + ')', null, 0);
    }
    dot(c, cd.w / 2 - 28, -cd.h / 2 + 34, 8, C.lime);
    c.restore();
  });

  // Malipo — real photographed card, background removed
  const pcard = clamp((lt - 1.12) / .75);
  if (pcard > 0) {
    const e = ease.outBack(pcard);
    c.save();
    c.globalAlpha = Math.min(1, pcard * 2.2);
    cut(c, 'card', 802, 872 + (1 - e) * 60, 360, {
      rot: -0.16 + Math.sin(lt * .9) * .02,
      shadow: 'rgba(3,6,24,.55)', blur: 46, sy: 26,
    });
    c.restore();
    reveal(c, () => {
      const w = 300, h = 52, x = 802 - w / 2, y = 1064;
      box(c, x, y, w, h, 26, 'rgba(8,12,38,.62)', 'rgba(201,242,78,.55)', 2);
      text(c, 'Malipo · M-Pesa', 802, y + h / 2 + 1, {
        size: 24, weight: 600, family: F.mono, color: C.lime, baseline: 'middle',
      });
    }, 652, 1058, 320, 60, (lt - 1.55) / .55);
  }

  const hub = { x: 540, y: 1092 };
  const pulse = .5 + .5 * Math.sin(lt * 2.6);
  [[286, 1034], [660, 1010], [540, 1132]].forEach(([x, y], i) => {
    const p = clamp((lt - 1.5 - i * .1) / .5);
    if (p <= 0) return;
    c.save();
    c.globalAlpha = p * .85;
    c.setLineDash([10, 12]);
    c.lineDashOffset = -lt * 60;
    c.strokeStyle = 'rgba(201,242,78,.8)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, y); c.lineTo(hub.x, hub.y); c.stroke();
    c.restore();
  });
  ring(c, hub.x, hub.y, 40 + pulse * 6, 'rgba(201,242,78,' + (.35 + pulse * .3) + ')', 3);
  dot(c, hub.x, hub.y, 11, C.lime);

  reveal(c, () => text(c, 'Vinafanya kazi pamoja.', 540, 1600, {
    size: 52, weight: 700, family: F.head, color: C.white,
  }), 140, 1552, 800, 76, (lt - 2.2) / .6);

  chrome(c, 3, f / 60, true);
}

/* ---------------- 04 — growth ---------------- */
function s04(c, f, lt, dur) {
  bg(c, '#070B14', [
    { x: 760, y: 900, r: 900, c1: 'rgba(58,224,208,.13)', c2: 'rgba(7,11,20,0)', sp: .22, dx: 40, dy: 30 },
    { x: 220, y: 1500, r: 700, c1: 'rgba(75,91,245,.22)', c2: 'rgba(7,11,20,0)', sp: .16, dx: 30, dy: 20 },
  ], lt);

  still(c, 'liquid', { alpha: .9, mode: 'screen', scale: 1.32 + lt * .01, dy: 20, blur: 3, sat: 1.1 });
  const scrim = c.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, 'rgba(6,9,20,.94)');
  scrim.addColorStop(.34, 'rgba(6,9,20,.72)');
  scrim.addColorStop(.55, 'rgba(6,9,20,.34)');
  scrim.addColorStop(1, 'rgba(6,9,20,.68)');
  c.fillStyle = scrim; c.fillRect(0, 0, W, H);

  topper(c, '04 — Ukuaji', 430, C.lime, (lt - .1) / .5);

  kinetic(c, [
    { words: [{ t: 'Mifumo' }, { t: 'inayokua' }] },
    { words: [{ t: 'na' }, { t: 'biashara' }, { t: 'yako.' }] },
  ], 84, 590, 76, 94, lt, {
    delay: .14, stagger: .07, dur: .52, color: C.white, accent: C.cyan, weight: 700, rise: 54, left: 84,
  });

  const cx = 84, cy = 830, cw = 912, ch = 520;
  c.save();
  c.globalAlpha = clamp((lt - .55) / .5);
  box(c, cx, cy, cw, ch, 30, 'rgba(4,8,20,.74)', 'rgba(255,255,255,.12)', 2);
  for (let k = 0; k <= 3; k++) {
    const y = cy + 120 + k * 105;
    c.save(); c.setLineDash([6, 12]); c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(cx + 40, y); c.lineTo(cx + cw - 40, y); c.stroke(); c.restore();
  }
  const vals = [.28, .40, .35, .55, .64, .78, .93];
  const bw = 66, gap = (cw - 120 - bw * vals.length) / (vals.length - 1);
  const pts = [];
  vals.forEach((v, i) => {
    const p = clamp((lt - .8 - i * .085) / .55);
    if (p <= 0) return;
    const e = ease.outQ(p);
    const hh = (ch - 210) * v * e;
    const x = cx + 60 + i * (bw + gap);
    const y = cy + ch - 96 - hh;
    const grad = c.createLinearGradient(0, y, 0, cy + ch - 96);
    grad.addColorStop(0, 'rgba(226,255,120,1)');
    grad.addColorStop(.5, 'rgba(160,240,110,.92)');
    grad.addColorStop(1, 'rgba(58,224,208,.34)');
    box(c, x, y, bw, hh, 12, grad, null, 0);
    pts.push([x + bw / 2, y]);
  });
  if (pts.length > 1) {
    const p = clamp((lt - 1.5) / .8);
    if (p > 0) {
      const n = Math.max(2, Math.floor(pts.length * ease.inOut(p)));
      c.save();
      c.strokeStyle = '#E8FF86'; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round';
      c.shadowColor = 'rgba(201,242,78,.55)'; c.shadowBlur = 18;
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < n; i++) c.lineTo(pts[i][0], pts[i][1]);
      c.stroke();
      dot(c, pts[n - 1][0], pts[n - 1][1], 9, C.lime);
      ring(c, pts[n - 1][0], pts[n - 1][1], 20 + 6 * Math.sin(lt * 6), 'rgba(201,242,78,.4)', 2);
      c.restore();
    }
  }
  c.restore();

  reveal(c, () => text(c, 'MFUMO MMOJA  ·  TIMU MOJA  ·  LENGO MOJA', 540, 1442, {
    size: 26, weight: 500, family: F.mono, color: C.white, alpha: .62, spacing: '3px',
  }), 100, 1404, 880, 58, (lt - 1.9) / .6);

  chrome(c, 4, f / 60, true);
}

/* ---------------- 05 — relief ---------------- */
function s05(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FAF6EA'); g.addColorStop(1, '#F2ECDD');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  still(c, 'cream', { alpha: .5, scale: 1.1 + lt * .004, dy: 20, blur: 2 });
  c.save();
  c.fillStyle = 'rgba(250,246,234,.6)';
  c.fillRect(0, 0, W, H);
  c.restore();

  // clutter that gets pushed away
  const junk = [
    [250, 700, 150, 54, -14], [700, 660, 190, 54, 10], [420, 760, 210, 54, -6],
    [820, 800, 150, 54, 16], [300, 860, 180, 54, -18],
  ];
  junk.forEach((j, i) => {
    const p = clamp((lt - .18 - i * .05) / .7);
    const e = ease.inOut(p);
    c.save();
    c.globalAlpha = (1 - e) * .8;
    c.translate(j[0] + e * (j[0] < 540 ? -560 : 560), j[1] - e * 60);
    c.rotate(j[4] * Math.PI / 180);
    box(c, -j[2] / 2, -j[3] / 2, j[2], j[3], 27, '#FFFFFF', 'rgba(11,18,32,.08)', 2);
    box(c, -j[2] / 2 + 18, -8, j[2] * .55, 16, 8, 'rgba(11,18,32,.16)', null, 0);
    c.restore();
  });

  // lime wipe line
  const p = clamp((lt - .25) / .55);
  if (p > 0) {
    const w = 912 * ease.out(p);
    line(c, 540 - w / 2, 760, 540 + w / 2, 760, C.lime, 10);
  }

  topper(c, '05 — Bila kelele', 800, C.indigo, (lt - .3) / .5);

  kinetic(c, [
    { words: [{ t: 'Bila' }, { t: 'kelele.' }] },
    { words: [{ t: 'Bila' }, { t: 'usumbufu.', a: true }] },
  ], 540, 950, 104, 128, lt, {
    delay: .45, stagger: .08, dur: .55, color: C.ink, accent: C.indigo, weight: 800, rise: 72,
  });

  rule(c, 240, 1222, 600, 'rgba(11,18,32,.16)', (lt - 1.35) / .6);
  reveal(c, () => text(c, 'Kila kitu kimoja, mahali pamoja.', 540, 1290, {
    size: 38, weight: 500, family: F.body, color: '#3A4767',
  }), 180, 1250, 720, 62, (lt - 1.45) / .55);

  chrome(c, 5, f / 60, false);
}

/* ---------------- 06 — end card ---------------- */
function s06(c, f, lt, dur) {
  bg(c, C.night, [
    { x: 540, y: 1000, r: 1000, c1: 'rgba(59,72,196,.32)', c2: 'rgba(6,10,22,0)', sp: .2, dx: 40, dy: 30 },
  ], lt);

  still(c, 'mesh', { alpha: .50, mode: 'screen', scale: 1.22 + lt * .004, dy: 150, blur: 2.5, sat: 1.05 });
  still(c, 'liquid', { alpha: .5, mode: 'screen', scale: 1.1 + lt * .006, dy: 260, blur: 1.5, sat: .9 });
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgba(6,10,22,.55)'; c.fillRect(0, 0, W, H);
  c.restore();

  const fin = clamp((lt - .1) / 1.6);
  film(c, lt + .8, { mode: 'screen', scale: 1.04 + .05 * (lt / dur), alpha: .30 * fin, blur: 2 });

  vignette(c, .50);
  glow(c, 540, 820, 620, 'rgba(201,242,78,ALPHA)', .09);

  const lp = clamp((lt - .18) / .6);
  if (lp > 0) {
    const e = ease.outBack(lp);
    c.save();
    c.globalAlpha = Math.min(1, lp * 2);
    cut(c, 'logo_white', 540, 700 + (1 - e) * 26, 132 * (.9 + .1 * e), { alpha: .95 });
    c.restore();
  }

  const word = 'ALTRAWARE';
  const size = 92, track = '10px';
  const full = measure(c, word, { size, weight: 800, family: F.head, spacing: track });
  let x = 540 - full / 2;
  const baseY = 884;
  word.split('').forEach((ch, i) => {
    const w = measure(c, ch, { size, weight: 800, family: F.head });
    const p = clamp((lt - .3 - i * .045) / .5);
    if (p > 0) {
      reveal(c, () => text(c, ch, x + w / 2, baseY, {
        size, weight: 800, family: F.head, color: C.white, align: 'center',
      }), x - 6, baseY - size * 1.04, w + 12, size * 1.3, p);
    }
    x += w + 10;
  });
  const endX = 540 + full / 2 + 14;
  const dp = clamp((lt - .95) / .35);
  if (dp > 0) dot(c, endX, baseY - 12, 9 * ease.outBack(dp), C.lime);

  reveal(c, () => text(c, 'Teknolojia inayofanya kazi.', 540, 998, {
    size: 42, weight: 500, family: F.body, color: 'rgba(255,255,255,.8)',
  }), 160, 958, 760, 60, (lt - .85) / .55);

  const pp = clamp((lt - 1.15) / .6);
  if (pp > 0) {
    const e = ease.outBack(pp);
    const pw = 620, ph = 96, py = 1112;
    c.save();
    c.globalAlpha = Math.min(1, pp * 2);
    c.translate(540, py);
    c.scale(.9 + .1 * e, .9 + .1 * e);
    c.shadowColor = 'rgba(201,242,78,.30)'; c.shadowBlur = 50; c.shadowOffsetY = 18;
    box(c, -pw / 2, -ph / 2, pw, ph, ph / 2, C.lime, null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    text(c, 'altra.tanzaniareach.com', 0, 13, { size: 32, weight: 600, family: F.body, color: C.ink });
    c.restore();
  }

  reveal(c, () => text(c, 'DAR ES SALAAM  ·  TANZANIA', 540, 1290, {
    size: 24, weight: 500, family: F.mono, color: C.white, alpha: .55, spacing: '4px',
  }), 180, 1254, 720, 54, (lt - 1.5) / .55);

  chrome(c, 6, f / 60, true);
}

export const DRAW = { s01, s02, s03, s04, s05, s06 };