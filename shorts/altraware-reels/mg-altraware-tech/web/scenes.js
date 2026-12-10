import {
  W, H, C, F, clamp, lerp, ease, rr, box, text, measure, reveal, kinetic,
  line, dot, ring, eyebrow, sweep, vignette, glow, film, shadow, noShadow, bg, still, cut,
} from './mg.js';
import { DUR, SCENES } from './story.js';

const TOTAL_T = DUR;
const DOMAIN = 'altra.tanzaniareach.com';
// scene cut sits 0.12s after the voice line ends (see story.js)
const CUT = SCENES.reduce((a, s, i) => (i ? [...a, s.from] : a), []);

function chrome(c, i, t, dark) {
  const col = dark ? C.white : C.ink;
  cut(c, dark ? 'logo_white' : 'logo', 108, 128, 46, { alpha: dark ? .62 : .88 });
  eyebrow(c, 'Altraware', 150, 128, col, dark ? .55 : .5, 22);
  text(c, String(i).padStart(2, '0') + ' / 11', 996, 128, {
    size: 22, weight: 500, family: F.mono, color: col, alpha: .42, align: 'right', spacing: '3px',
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

  // the address is the hook
  topper(c, '01 — Tovuti', 664, C.lime, (lt - .08) / .42);

  const p = clamp((lt - .14) / .5);
  if (p > 0) {
    const e = ease.outQ(p);
    c.save();
    c.globalAlpha = Math.min(1, p * 2.4);
    c.translate(0, (1 - e) * 60);
    const size = 66;
    const wid = measure(c, DOMAIN, { size, weight: 700, family: F.head });
    c.save();
    c.shadowColor = 'rgba(201,242,78,.20)'; c.shadowBlur = 46;
    box(c, 540 - wid / 2 - 46, 700, wid + 92, 132, 34, 'rgba(201,242,78,.10)', 'rgba(201,242,78,.45)', 2);
    c.restore();
    text(c, DOMAIN, 540, 700 + 66 + 2, { size, weight: 700, family: F.head, color: C.white, baseline: 'middle' });
    c.restore();
  }

  rule(c, 300, 892, 480, 'rgba(255,255,255,.28)', (lt - .72) / .5);

  reveal(c, () => text(c, 'MEI 2026  ·  DAR ES SALAAM', 540, 960, {
    size: 24, weight: 500, family: F.mono, color: C.white, alpha: .62, spacing: '4px',
  }), 180, 922, 720, 56, (lt - .8) / .5);

  chrome(c, 1, f / 60, true);
}

/* ---------------- 02 — three tools ---------------- */
function toolPill(c, x, y, w, label, sub, p, accent) {
  if (p <= 0) return;
  const e = ease.outBack(p);
  c.save();
  c.globalAlpha = Math.min(1, p * 2.4);
  c.translate(x, y + (1 - e) * 70);
  c.scale(.96 + .04 * e, .96 + .04 * e);
  c.shadowColor = 'rgba(15,23,50,.22)'; c.shadowBlur = 40; c.shadowOffsetY = 22;
  box(c, -w / 2, -64, w, 128, 30, '#FFFFFF', null, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  box(c, -w / 2, -64, w, 128, 30, null, 'rgba(11,18,32,.09)', 2);
  box(c, -w / 2 + 22, -8, 58, 58, 16, accent, null, 0);
  text(c, label, -w / 2 + 100, 4, { size: 40, weight: 700, family: F.head, color: C.ink, align: 'left' });
  text(c, sub, -w / 2 + 100, 40, { size: 22, weight: 500, family: F.mono, color: '#6A7590', align: 'left' });
  c.restore();
}

function s02(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FAF6EA'); g.addColorStop(.55, '#F7F3E8'); g.addColorStop(1, '#EFE9DA');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  still(c, 'cream', { alpha: .5, scale: 1.08, dy: 20, blur: 2 });

  topper(c, '02 — Mwanzo', 470, C.indigo, (lt - .05) / .4);

  kinetic(c, [
    { words: [{ t: 'Kazi' }, { t: 'moja.' }] },
    { words: [{ t: 'Vitu' }, { t: 'vitatu.', a: true }] },
  ], 84, 556, 92, 112, lt, {
    delay: .12, stagger: .06, dur: .5, color: C.ink, accent: C.indigo, weight: 800, left: 84,
  });

  const pills = [
    { y: 830, w: 700, l: 'Karatasi', s: 'Ninunua nini? Nimeuza nini?', a: '#E8E1CF' },
    { y: 990, w: 780, l: 'Excel', s: 'Sheet 3 · sasisho la jana', a: '#D5DCF2' },
    { y: 1150, w: 760, l: 'WhatsApp', s: '12 makundi · 4 000 ujumbe', a: '#CFE7C9' },
  ];
  pills.forEach((p, i) => toolPill(c, 540, p.y, p.w, p.l, p.s, (lt - .62 - i * .2) / .6, p.a));

  // the split
  const ps = clamp((lt - 1.42) / .55);
  if (ps > 0) {
    const k = ease.out(ps);
    for (let i = 0; i < 10; i++) {
      const y = 618 + i * 96, gap = 1 - k;
      line(c, 84, y, 84 + 912 * k * (.34 + .5 * ((i * 7) % 5) / 5), y, 'rgba(11,18,32,.10)', 2);
    }
    c.save();
    c.globalAlpha = k * .9;
    line(c, 540, 620, 540, 1290, C.indigo, 3);
    c.restore();
  }

  reveal(c, () => text(c, 'sehemu tatu. hakuna sehemu moja.', 84, 1400, {
    size: 34, weight: 500, family: F.body, color: '#3A4767', align: 'left',
  }), 76, 1362, 940, 56, (lt - 1.62) / .5);

  chrome(c, 2, f / 60, false);
}

/* ---------------- 03 — the mess ---------------- */
function s03(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#0A1020'); g.addColorStop(.6, '#111B33'); g.addColorStop(1, '#1B2233');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  // the photographed desk, pushed into shadow at the edges
  const t = lt + dur * 0;
  still(c, 'disorder', { alpha: .92, scale: 1.26 + lt * .006, dx: -140 - lt * 1.8, dy: -120 + (1 - clamp(lt / dur)) * 20, blur: 1.6, sat: .92 });
  const scrim = c.createRadialGradient(540, 1000, 200, 540, 980, 1080);
  scrim.addColorStop(0, 'rgba(6,9,18,.18)');
  scrim.addColorStop(.55, 'rgba(6,9,18,.62)');
  scrim.addColorStop(1, 'rgba(6,9,18,.94)');
  c.fillStyle = scrim; c.fillRect(0, 0, W, H);

  // flying paper mess
  const papers = [];
  for (let i = 0; i < 9; i++) {
    const ph = i * 2.1;
    papers.push({
      x: 120 + ((i * 137) % 840),
      y: 380 + ((i * 211) % 1180),
      r: ((i * 37) % 40 - 20) * Math.PI / 180,
      w: 150 + ((i * 73) % 110),
      h: 190 + ((i * 53) % 120),
    });
  }
  const fly = clamp(lt / (dur * .8));
  papers.forEach((p, i) => {
    c.save();
    const e = clamp((lt + .3 - i * .12) / .8);
    c.globalAlpha = (1 - fly * .25) * (.16 + .18 * ((i % 3) / 2));
    c.translate(p.x + Math.sin(lt * .7 + i) * 24, p.y - lt * 16 + Math.cos(lt * .55 + i) * 18);
    c.rotate(p.r + Math.sin(lt * .4 + i) * .05);
    box(c, -p.w / 2, -p.h / 2, p.w, p.h, 6, '#F3EEE1', null, 0);
    for (let k = 0; k < 5; k++) {
      box(c, -p.w / 2 + 18, -p.h / 2 + 34 + k * 26, p.w * (.7 - k * .09), 6, 3, 'rgba(11,18,32,.18)', null, 0);
    }
    c.restore();
  });

  // real cut-outs of the mess, drifting apart
  const drifts = [
    { k: 's_papers', x: 300, y: 900, h: 340, r: -.10, d: [-90, -40] },
    { k: 's_calc', x: 760, y: 1010, h: 380, r: .14, d: [80, 30] },
    { k: 's_book', x: 330, y: 1300, h: 320, r: -.16, d: [-70, 60] },
    { k: 's_pencil', x: 800, y: 1330, h: 260, r: .34, d: [70, -50] },
  ];
  drifts.forEach((d, i) => {
    const p = clamp((lt - .12 - i * .1) / .65);
    if (p <= 0) return;
    const e = ease.outBack(p);
    const sc = 1 + lt * .012;
    cut(c, d.k, d.x + (1 - e) * d.d[0] * 2.4, d.y + (1 - e) * d.d[1] * 2.4, d.h * (.9 + .1 * e) * sc, {
      rot: d.r + Math.sin(lt * .8 + i) * .03,
      shadow: 'rgba(0,0,0,.6)', blur: 40, sy: 26,
    });
  });

  topper(c, '03 — Machafuko', 400, C.amber, (lt - .3) / .5);

  const words = ['Ramani.', 'Hesabu.', 'Stoki.', 'Majalada.'];
  words.forEach((w, i) => {
    const p = clamp((lt - .55 - i * .3) / .55);
    if (p <= 0) return;
    const e = ease.outBack(p);
    const y = 600 + i * 118 + Math.sin(i * 1.7) * 24;
    const wd = measure(c, w, { size: 86, weight: 800, family: F.head });
    c.save();
    c.globalAlpha = Math.min(1, p * 2);
    c.translate(540 + Math.sin(i * 2.3) * 90, y);
    c.rotate((i % 2 ? 1 : -1) * .012 * (1 - e));
    c.save();
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 40; c.shadowOffsetY = 20;
    box(c, -wd / 2 - 34, -62, wd + 68, 112, 22, 'rgba(8,12,24,.62)', null, 0);
    c.restore();
    box(c, -wd / 2 - 34, -62, wd + 68, 112, 22, null, 'rgba(255,184,77,.35)', 2);
    text(c, w, 0, 22, { size: 86, weight: 800, family: F.head, color: i === 2 ? C.amber : C.white });
    c.restore();
  });

  reveal(c, () => text(c, 'Majalada. Faili. Ujumbe wa sauti. Tarehe zilizopita.', 540, 1560, {
    size: 32, weight: 500, family: F.body, color: 'rgba(255,255,255,.66)',
  }), 120, 1520, 840, 56, (lt - 2.1) / .6);

  chrome(c, 3, f / 60, true);
}

/* ---------------- 04 — one phone ---------------- */
function s04(c, f, lt, dur) {
  const g = c.createLinearGradient(0, H, W, 0);
  g.addColorStop(0, '#05070E'); g.addColorStop(.5, '#0D1A2A'); g.addColorStop(1, '#12303A');
  c.fillStyle = g; c.fillRect(0, 0, W, H);

  still(c, 'phone_crack', { alpha: .34, scale: 1.3 + lt * .008, dx: 90, dy: -40, blur: 4, sat: .7, mode: 'screen' });
  glow(c, 540, 980, 820, 'rgba(58,224,208,ALPHA)', .1);

  topper(c, '04 — Simu moja', 424, C.cyan, (lt - .06) / .45);

  kinetic(c, [
    { words: [{ t: 'Kama' }, { t: 'simu' }, { t: 'moja' }] },
    { words: [{ t: 'ilifanya' }, { t: 'vyote?', a: true }] },
  ], 540, 566, 88, 104, lt, { delay: .14, stagger: .07, dur: .5, rise: 56 });

  // the flow: pay → money appears → stock drops → every person knows
  const steps = [
    { y: 862, l: 'ANALIPA', v: 'M-Pesa · TSh 18 000', col: C.white },
    { y: 1012, l: 'HELA INAONEKANA', v: 'risiti · 008 421', col: C.lime },
    { y: 1162, l: 'STOKI INAPUNGUA', v: 'bidhaa 34 → 31', col: C.cyan },
    { y: 1312, l: 'KILA MTU ANAJUA', v: 'ripoti · saa 19:42', col: C.indigo },
  ];
  steps.forEach((s, i) => {
    const p = clamp((lt - .85 - i * .28) / .5);
    if (p <= 0) return;
    const e = ease.outQ(p);
    c.save();
    c.globalAlpha = Math.min(1, p * 2.2);
    c.translate((1 - e) * 120, 0);
    box(c, 96, s.y, 62, 62, 18, 'rgba(255,255,255,.07)', 'rgba(255,255,255,.16)', 1.5);
    text(c, String(i + 1), 127, s.y + 42, { size: 30, weight: 700, family: F.mono, color: s.col });
    text(c, s.l, 196, s.y + 26, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.55)', align: 'left', spacing: '2px' });
    text(c, s.v, 196, s.y + 44, { size: 44, weight: 700, family: F.head, color: s.col, align: 'left' });
    c.restore();
  });

  // connector
  const pc = clamp((lt - .95) / 1.1);
  if (pc > 0) {
    c.save();
    c.globalAlpha = .55;
    line(c, 127, 924, 127, 924 + 450 * ease.inOut(pc), 'rgba(255,255,255,.22)', 3, [7, 10]);
    c.restore();
  }

  reveal(c, () => text(c, 'Mtu mmoja hasemi. Mfumo unasema.', 540, 1560, {
    size: 38, weight: 700, family: F.head, color: C.white,
  }), 130, 1518, 820, 62, (lt - 2.2) / .55);

  chrome(c, 4, f / 60, true);
}

/* ---------------- 05 — Faida POS + CareTrack ---------------- */
function platformCard(c, x, y, w, h, name, line1, line2, chips, p, accent) {
  if (p <= 0) return;
  const e = ease.outBack(p);
  c.save();
  c.globalAlpha = Math.min(1, p * 2.4);
  c.translate(x, y + (1 - e) * 50);
  c.scale(.96 + .04 * e, .96 + .04 * e);
  c.shadowColor = 'rgba(3,6,24,.5)'; c.shadowBlur = 54; c.shadowOffsetY = 24;
  box(c, -w / 2, -h / 2, w, h, 30, 'rgba(9,14,32,.66)', null, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  box(c, -w / 2, -h / 2, w, h, 30, null, 'rgba(255,255,255,.16)', 2);
  box(c, -w / 2 + 2, -h / 2 + 2, w - 4, 8, 4, accent, null, 0);
  text(c, name, -w / 2 + 34, -h / 2 + 72, { size: 44, weight: 800, family: F.head, color: C.white, align: 'left' });
  text(c, line1, -w / 2 + 34, -h / 2 + 116, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.6)', align: 'left' });
  text(c, line2, -w / 2 + 34, -h / 2 + 158, { size: 30, weight: 500, family: F.body, color: accent, align: 'left' });
  chips.forEach((ch, i) => {
    const cw = measure(c, ch, { size: 22, weight: 500, family: F.mono }) + 44;
    const cx = -w / 2 + 34 + i * 0; // stacked below
    box(c, -w / 2 + 34, h / 2 - 108 + i * 0, cw, 42, 21, 'rgba(255,255,255,.09)', 'rgba(255,255,255,.16)', 1.5);
    text(c, ch, -w / 2 + 34 + cw / 2, h / 2 - 108 + 27, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.8)' });
  });
  c.restore();
}

function s05(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, '#08101F'); g.addColorStop(.6, '#101A38'); g.addColorStop(1, '#1A2144');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  still(c, 'mesh', { alpha: .40, mode: 'screen', scale: 1.3 + lt * .01, dy: 80, blur: 3, sat: 1.05 });
  film(c, lt, { mode: 'screen', scale: 1.12, alpha: .28, blur: 2, sat: .9 });

  topper(c, '05 — Madukani', 424, C.lime, (lt - .05) / .45);

  kinetic(c, [
    { words: [{ t: 'Duka' }, { t: 'linadai' }] },
    { words: [{ t: 'mfumo.', a: true }] },
  ], 540, 566, 84, 100, lt, { delay: .12, stagger: .06, dur: .5, rise: 54 });

  // Faida POS
  const p1 = clamp((lt - .72) / .6);
  if (p1 > 0) {
    const e = ease.outBack(p1);
    c.save();
    c.globalAlpha = Math.min(1, p1 * 2.4);
    c.translate(540, 900 + (1 - e) * 60);
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 56; c.shadowOffsetY = 28;
    box(c, -430, -190, 860, 380, 32, 'rgba(9,14,32,.72)', null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    box(c, -430, -190, 860, 380, 32, null, 'rgba(255,255,255,.16)', 2);
    text(c, 'Faida POS', -396, -108, { size: 52, weight: 800, family: F.head, color: C.white, align: 'left' });
    text(c, 'Mauzo · Stoki · M-Pesa', -396, -62, { size: 26, weight: 500, family: F.mono, color: 'rgba(255,255,255,.62)', align: 'left' });
    dot(c, 386, -130, 9, C.lime);
    // tiny till mock
    const rows = [['Sukari 2kg', '4 800'], ['Mafuta 1L', '3 500'], ['Unga 5kg', '11 200']];
    rows.forEach((r, i) => {
      const pp = clamp((lt - 1.0 - i * .14) / .4);
      if (pp <= 0) return;
      c.save();
      c.globalAlpha = pp;
      box(c, -396, -22 + i * 60, 560, 46, 12, 'rgba(255,255,255,.05)', null, 0);
      text(c, r[0], -376, 11 + i * 60, { size: 26, weight: 500, family: F.body, color: 'rgba(255,255,255,.82)', align: 'left' });
      text(c, 'TSh ' + r[1], 130, 11 + i * 60, { size: 26, weight: 700, family: F.mono, color: C.white, align: 'right' });
      c.restore();
    });
    const tb = clamp((lt - 1.5) / .4);
    if (tb > 0) {
      c.save(); c.globalAlpha = Math.min(1, tb * 2);
      box(c, -396, 148, 792, 30, 15, 'rgba(255,255,255,.10)', null, 0);
      box(c, -396, 148, 792 * ease.out(tb), 30, 15, C.lime, null, 0);
      text(c, 'JUMLA · TSh 19 500', -396, 140, { size: 24, weight: 700, family: F.mono, color: C.lime, align: 'left' });
      c.restore();
    }
    c.restore();
  }

  // CareTrack
  const p2 = clamp((lt - 1.18) / .6);
  if (p2 > 0) {
    const e = ease.outBack(p2);
    c.save();
    c.globalAlpha = Math.min(1, p2 * 2.4);
    c.translate(540, 1350 + (1 - e) * 60);
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 48; c.shadowOffsetY = 24;
    box(c, -430, -140, 860, 280, 30, 'rgba(10,14,30,.74)', null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    box(c, -430, -140, 860, 280, 30, null, 'rgba(255,255,255,.16)', 2);
    text(c, 'CareTrack', -396, -64, { size: 46, weight: 800, family: F.head, color: C.white, align: 'left' });
    text(c, 'Mahudhurio · Kumbukumbu · Wazazi', -396, -22, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.6)', align: 'left' });
    // register ticks
    const kids = 7;
    for (let i = 0; i < kids; i++) {
      const pp = clamp((lt - 1.5 - i * .06) / .35);
      if (pp <= 0) continue;
      const x = -396 + i * 62;
      c.save(); c.globalAlpha = Math.min(1, pp * 1.6);
      box(c, x, 14, 46, 46, 12, 'rgba(58,224,208,' + (.10 + .12 * pp) + ')', 'rgba(58,224,208,.4)', 1.972);
      line(c, x + 14, 38, x + 22, 46, C.cyan, 3.4);
      line(c, x + 22, 46, x + 34, 30, C.cyan, 3.4);
      c.restore();
    }
    text(c, 'Mzazi anaona masaa 18:00', 464, 44, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.62)', align: 'right' });
    c.restore();
  }

  chrome(c, 5, f / 60, true);
}

/* ---------------- 06 — shule ---------------- */
function s06(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0B1428'); g.addColorStop(.5, '#152449'); g.addColorStop(1, '#0A1020');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  still(c, 'arch', { alpha: .42, mode: 'screen', scale: 1.18 + lt * .008, dy: 60, blur: 2, sat: .8 });
  glow(c, 540, 900, 760, 'rgba(120,140,255,ALPHA)', .12);

  topper(c, '06 — Shule', 424, C.lime, (lt - .05) / .45);

  kinetic(c, [
    { words: [{ t: 'Shule.' }, { t: 'Mfumo' }, { t: 'mmoja.' }] },
  ], 84, 520, 84, 100, lt, { delay: .12, stagger: .06, dur: .5, color: C.white, accent: C.lime, weight: 800, left: 84 });

  // ShuleAltra Pro card with three columns
  const p = clamp((lt - .58) / .65);
  if (p > 0) {
    const e = ease.outBack(p);
    c.save();
    c.globalAlpha = Math.min(1, p * 2.4);
    c.translate(540, 1010 + (1 - e) * 70);
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 56; c.shadowOffsetY = 28;
    box(c, -434, -300, 868, 600, 32, 'rgba(8,12,28,.78)', null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    box(c, -434, -300, 868, 600, 32, null, 'rgba(255,255,255,.15)', 2);
    text(c, 'ShuleAltra Pro', -398, -212, { size: 48, weight: 800, family: F.head, color: C.white, align: 'left' });
    text(c, 'plus ShuleDirect', 400, -216, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.42)', align: 'right' });

    const cols = [
      { t: 'NECTA', s: 'CSEE / FTNA', v: 'matrices' },
      { t: 'MALIPO', s: 'ClickPesa', v: 'miamala' },
      { t: 'SMS', s: 'Beem', v: 'wazazi' },
    ];
    cols.forEach((col, i) => {
      const pp = clamp((lt - .86 - i * .16) / .5);
      const x = -398 + i * 272;
      c.save(); c.globalAlpha = Math.min(1, pp * 1.8);
      box(c, x, -112, 244, 300, 24, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.13)', 1.6);
      text(c, col.t, x + 24, -58, { size: 30, weight: 800, family: F.head, color: i === 0 ? C.lime : i === 1 ? C.cyan : C.amber, align: 'left' });
      text(c, col.s, x + 24, -22, { size: 20, weight: 500, family: F.mono, color: 'rgba(255,255,255,.55)', align: 'left' });
      // little data bars
      for (let k = 0; k < 4; k++) {
        box(c, x + 24, 8 + k * 40, 196 * (.35 + .18 * ((k + i) % 4)), 16, 8, 'rgba(255,255,255,' + (.16 - k * .025) + ')', null, 0);
      }
      text(c, col.v, x + 24, 176, { size: 20, weight: 500, family: F.mono, color: 'rgba(255,255,255,.42)', align: 'left' });
      c.restore();
    });

    const pv = clamp((lt - 1.28) / .5);
    if (pv > 0) {
      c.save(); c.globalAlpha = Math.min(1, pv * 1.2);
      const cw = 380;
      box(c, -cw / 2, 216, cw, 62, 31, 'rgba(201,242,78,.12)', 'rgba(201,242,78,.5)', 2);
      text(c, 'NECTA  ·  CLICKPESA  ·  BEEM', 0, 256, { size: 22, weight: 600, family: F.mono, color: C.lime });
      c.restore();
    }
    c.restore();
  }

  reveal(c, () => text(c, 'mifumo itatu. jukwaa moja.', 540, 1462, {
    size: 34, weight: 500, family: F.body, color: 'rgba(255,255,255,.66)',
  }), 160, 1422, 760, 56, (lt - 1.75) / .5);

  chrome(c, 6, f / 60, true);
}

/* ---------------- 07 — eleven builds ---------------- */
const WORK = ['Faida POS', 'CareTrack', 'UAUT Connect', 'AYMI Africa Hub', 'ShuleAltra Pro',
  'Volta Rentals', 'Bongo Foodie', 'Audenic Audio Labs', 'Nike TZ Store', 'Mwijay Portfolio', 'Nike TZ Store II'];

function s07(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#FAF6EA'); g.addColorStop(.6, '#F7F3E8'); g.addColorStop(1, '#EDE6D6');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  still(c, 'cream', { alpha: .42, scale: 1.1, dy: 10, blur: 2.5 });

  topper(c, '07 — Kazi', 404, C.indigo, (lt - .05) / .45);

  // counter
  const pc = clamp((lt - .16) / 1.5);
  const n = Math.round(11 * ease.out(pc));
  text(c, String(n).padStart(2, '0'), 84, 640, { size: 210, weight: 800, family: F.head, color: C.ink, align: 'left' });
  text(c, 'kazi zinazoendeshwa', 84 + measure(c, '11', { size: 210, weight: 800, family: F.head }) + 24, 632, {
    size: 34, weight: 500, family: F.body, color: '#6A7590', align: 'left',
  });

  // list of real builds
  WORK.slice(0, 10).forEach((w, i) => {
    const p = clamp((lt - .38 - i * .085) / .45);
    if (p <= 0) return;
    const y = 760 + i * 56;
    reveal(c, () => {
      text(c, String(i + 1).padStart(2, '0'), 84, y, { size: 24, weight: 500, family: F.mono, color: C.indigo, alpha: .8, align: 'left' });
      text(c, w, 150, y, { size: 30, weight: 600, family: F.body, color: C.ink, align: 'left' });
      text(c, 'live', 996, y, { size: 22, weight: 500, family: F.mono, color: '#8E98AE', align: 'right' });
    }, 76, y - 34, 940, 46, p);
  });

  // price
  const pp = clamp((lt - 1.62) / .6);
  if (pp > 0) {
    const e = ease.outBack(pp);
    c.save();
    c.globalAlpha = Math.min(1, pp * 2.2);
    c.translate(0, (1 - e) * 40);
    rule(c, 84, 1424, 912, 'rgba(11,18,32,.14)', 1);
    text(c, 'TOVUTI KUANZIA', 84, 1500, { size: 26, weight: 500, family: F.mono, color: '#6A7590', align: 'left', spacing: '2px' });
    text(c, 'TSh 350,000', 84, 1596, { size: 86, weight: 800, family: F.head, color: C.ink, align: 'left' });
    const pw = 330, ph = 74;
    box(c, 996 - pw, 1528, pw, ph, ph / 2, C.indigo, null, 0);
    text(c, 'bei ziko wazi', 996 - pw / 2, 1576, { size: 28, weight: 600, family: F.body, color: C.white });
    c.restore();
  }

  chrome(c, 7, f / 60, false);
}

/* ---------------- 08 — five phases ---------------- */
const PHASES = [
  { n: '01', t: 'Discovery & Scope', s: 'scope + bei' },
  { n: '02', t: 'UI/UX Prototyping', s: 'prototype' },
  { n: '03', t: 'Agile Engineering', s: 'sprints' },
  { n: '04', t: 'Launch & Training', s: 'handover' },
  { n: '05', t: 'Care & Support', s: 'baada ya launch' },
];

function s08(c, f, lt, dur) {
  bg(c, '#070B16', [
    { x: 300, y: 700, r: 900, c1: 'rgba(75,91,245,.22)', c2: 'rgba(7,11,22,0)', sp: .2, dx: 40, dy: 30 },
    { x: 800, y: 1400, r: 800, c1: 'rgba(58,224,208,.10)', c2: 'rgba(7,11,22,0)', sp: .16, dx: 30, dy: 24 },
  ], lt);
  still(c, 'liquid', { alpha: .40, mode: 'screen', scale: 1.35 + lt * .01, dy: 120, blur: 4, sat: .9 });
  glow(c, 540, 1000, 780, 'rgba(255,184,77,ALPHA)', .06);

  topper(c, '08 — Njia', 404, C.lime, (lt - .05) / .45);

  kinetic(c, [
    { words: [{ t: 'Hakuna' }, { t: 'siri.' }] },
  ], 84, 520, 84, 100, lt, { delay: .12, stagger: .06, dur: .5, color: C.white, accent: C.amber, weight: 800, left: 84 });

  // five phases
  PHASES.forEach((ph, i) => {
    const p = clamp((lt - .42 - i * .3) / .5);
    if (p <= 0) return;
    const e = ease.outQ(p);
    const y = 700 + i * 118;
    c.save();
    c.globalAlpha = Math.min(1, p * 2);
    c.translate((1 - e) * -90, 0);
    box(c, 84, y, 78, 78, 22, i === 0 ? 'rgba(201,242,78,.16)' : 'rgba(255,255,255,.06)', i === 0 ? 'rgba(201,242,78,.55)' : 'rgba(255,255,255,.14)', 1.6);
    text(c, ph.n, 123, y + 50, { size: 30, weight: 700, family: F.mono, color: i === 0 ? C.lime : 'rgba(255,255,255,.72)' });
    text(c, ph.t, 186, y + 36, { size: 38, weight: 700, family: F.head, color: C.white, align: 'left' });
    text(c, ph.s, 186, y + 68, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.45)', align: 'left' });
    box(c, 84, y + 96, 912 * e, 2, 1, i === 0 ? 'rgba(201,242,78,.5)' : 'rgba(255,255,255,.10)', null, 0);
    c.restore();
  });

  // signed before coding
  const pd = clamp((lt - 2.0) / .6);
  if (pd > 0) {
    const e = ease.outBack(pd);
    c.save();
    c.globalAlpha = Math.min(1, pd * 2.2);
    c.translate(540, 1380);
    c.scale(.94 + .06 * e, .94 + .06 * e);
    box(c, -380, -80, 760, 160, 26, 'rgba(201,242,78,.10)', 'rgba(201,242,78,.42)', 2);
    text(c, 'hatuanzi kuandika msimbo', 0, -12, { size: 34, weight: 700, family: F.head, color: C.white });
    text(c, 'kabla ya makubaliano · document ya kila awamu', 0, 46, { size: 22, weight: 500, family: F.mono, color: 'rgba(201,242,78,.9)' });
    c.restore();
  }

  chrome(c, 8, f / 60, true);
}

/* ---------------- 09 — morning dashboard ---------------- */
function s09(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#060A14'); g.addColorStop(.6, '#0B1120'); g.addColorStop(1, '#070A12');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  still(c, 'glass', { alpha: .30, mode: 'screen', scale: 1.3 + lt * .008, dy: 120, blur: 3, sat: .9 });

  topper(c, '09 — Asubuhi', 404, C.lime, (lt - .05) / .45);

  kinetic(c, [
    { words: [{ t: 'Jana' }, { t: 'ilikuwa' }, { t: 'aje?', a: true }] },
  ], 84, 520, 84, 100, lt, { delay: .12, stagger: .06, dur: .5, color: C.white, accent: C.lime, weight: 800, left: 84 });

  const p = clamp((lt - .6) / .7);
  if (p > 0) {
    const e = ease.outBack(p);
    c.save();
    c.globalAlpha = Math.min(1, p * 2.2);
    c.translate(540, 1010 + (1 - e) * 60);
    c.shadowColor = 'rgba(0,0,0,.60)'; c.shadowBlur = 60; c.shadowOffsetY = 30;
    box(c, -434, -280, 868, 560, 30, 'rgba(8,12,26,.84)', null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    box(c, -434, -280, 868, 560, 30, null, 'rgba(255,255,255,.14)', 2);
    // header row
    text(c, 'jana · 12.05', -398, -218, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.45)', align: 'left', spacing: '2px' });
    dot(c, 380, -228, 8, C.lime);
    text(c, 'LIVE', 366, -220, { size: 20, weight: 600, family: F.mono, color: C.lime, align: 'right' });

    const kpis = [
      { t: 'mauzo', v: 4120, f: 'TSh', fmt: 1 },
      { t: 'bidhaa', v: 86, f: '', fmt: 0 },
      { t: 'wateja', v: 37, f: '', fmt: 0 },
    ];
    kpis.forEach((k, i) => {
      const val = Math.round(k.v * ease.out(clamp((lt - .9 - i * .2) / .9)) * (k.fmt ? 1 : 1));
      text(c, k.t, -398 + i * 272, -140, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.42)', align: 'left' });
      text(c, (k.fmt ? (val / 1000).toFixed(1) + 'k' : String(val)), -398 + i * 272, -70, {
        size: 52, weight: 800, family: F.head, color: i === 0 ? C.lime : C.white, align: 'left',
      });
    });

    // chart
    const vals = [.35, .52, .44, .68, .58, .82, .74];
    const cx = -398, cy = 60, cw = 796, chh = 190;
    const bw = 54, gap = (cw - bw * vals.length) / (vals.length - 1);
    vals.forEach((v, i) => {
      const pp = clamp((lt - 1.15 - i * .07) / .5);
      if (pp <= 0) return;
      const hh = chh * v * ease.outQ(pp);
      const x = cx + i * (bw + gap);
      const yy = cy + chh - hh;
      const grad = c.createLinearGradient(0, yy, 0, cy + chh);
      grad.addColorStop(0, 'rgba(201,242,78,.95)');
      grad.addColorStop(1, 'rgba(58,224,208,.22)');
      box(c, x, yy, bw, hh, 8, grad, null, 0);
    });
    box(c, cx, cy + chh, cw, 2, 1, 'rgba(255,255,255,.14)', null, 0);
    text(c, 'saa 07 → 19', cx, cy + chh + 40, { size: 20, weight: 500, family: F.mono, color: 'rgba(255,255,255,.36)', align: 'left' });
    c.restore();
  }

  reveal(c, () => text(c, 'unajua mahali gani ni gani.', 540, 1520, {
    size: 36, weight: 500, family: F.body, color: 'rgba(255,255,255,.72)',
  }), 160, 1480, 760, 56, (lt - 1.95) / .5);

  chrome(c, 9, f / 60, true);
}

/* ---------------- 10 — talk to us ---------------- */
function s10(c, f, lt, dur) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#0B1020'); g.addColorStop(.5, '#1A2350'); g.addColorStop(1, '#0A0F1E');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  still(c, 'studio', { alpha: .6, mode: 'screen', scale: 1.16 + lt * .01, dy: -20, blur: 2, sat: .95 });
  film(c, lt, { mode: 'screen', scale: 1.08, alpha: .5, sat: 1, dy: -10 });

  const scrim = c.createLinearGradient(0, 0, 0, H);
  scrim.addColorStop(0, 'rgba(6,9,20,.86)');
  scrim.addColorStop(.5, 'rgba(6,9,20,.48)');
  scrim.addColorStop(1, 'rgba(6,9,20,.90)');
  c.fillStyle = scrim; c.fillRect(0, 0, W, H);

  topper(c, '10 — Kuanza', 664, C.lime, (lt - .06) / .45);

  kinetic(c, [
    { words: [{ t: 'Mwanzo' }, { t: 'wa' }] },
    { words: [{ t: 'kuzungumza.', a: true }] },
  ], 540, 762, 84, 100, lt, { delay: .14, stagger: .07, dur: .5, rise: 54 });

  const pp = clamp((lt - .62) / .6);
  if (pp > 0) {
    const e = ease.outBack(pp);
    const pw = 700, ph = 104, py = 1030;
    c.save();
    c.globalAlpha = Math.min(1, pp * 2);
    c.translate(540, py);
    c.scale(.92 + .08 * e, .92 + .08 * e);
    c.shadowColor = 'rgba(201,242,78,.28)'; c.shadowBlur = 54; c.shadowOffsetY = 20;
    box(c, -pw / 2, -ph / 2, pw, ph, ph / 2, C.lime, null, 0);
    c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
    text(c, DOMAIN, 0, 14, { size: 40, weight: 700, family: F.head, color: C.ink });
    c.restore();
  }

  reveal(c, () => text(c, 'link iko kwenye bio  ·  WhatsApp ikupe telegramu', 540, 1160, {
    size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.6)', spacing: '2px',
  }), 140, 1122, 800, 56, (lt - 1.0) / .5);

  chrome(c, 10, f / 60, true);
}

/* ---------------- 11 — end card ---------------- */
function s11(c, f, lt, dur) {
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
    text(c, DOMAIN, 0, 13, { size: 32, weight: 600, family: F.body, color: C.ink });
    c.restore();
  }

  reveal(c, () => text(c, 'DAR ES SALAAM  ·  TANZANIA', 540, 1290, {
    size: 24, weight: 500, family: F.mono, color: C.white, alpha: .55, spacing: '4px',
  }), 180, 1254, 720, 54, (lt - 1.5) / .55);

  chrome(c, 11, f / 60, true);
}

export const DRAW = { s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11 };
