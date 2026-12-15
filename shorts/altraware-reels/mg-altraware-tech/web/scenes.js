import {
  W, H, C, F, clamp, lerp, ease, rr, box, text, measure, reveal, kinetic,
  line, dot, eyebrow, vignette, still, cut,
} from './mg.js';
import { DUR, SCENES } from './story.js';

const TOTAL_T = DUR;
const DOMAIN = 'altra.tanzaniareach.com';
const CUT = SCENES.reduce((a, s, i) => (i ? [...a, s.from] : a), []);

/* ---------- shared: photographic plate as the set ---------- */
function plate(c, key, lt, dur, opt = {}) {
  const k = clamp(lt / Math.max(.001, dur));
  const z0 = opt.z0 == null ? 1.06 : opt.z0, z1 = opt.z1 == null ? 1.16 : opt.z1;
  const e = ease.outQ(k);
  still(c, key, {
    scale: z0 + (z1 - z0) * e,
    dx: (opt.dx || 0) + (opt.drift == null ? 26 : opt.drift) * e,
    dy: (opt.dy || 0) + (opt.driftY == null ? -18 : opt.driftY) * e,
    alpha: opt.alpha == null ? .96 : opt.alpha,
    blur: opt.blur, sat: opt.sat == null ? 1.02 : opt.sat, mode: opt.mode,
  });
}

function scrim(c, top = .55, bottom = .82) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(5,8,18,' + top + ')');
  g.addColorStop(.34, 'rgba(5,8,18,.14)');
  g.addColorStop(.62, 'rgba(5,8,18,.20)');
  g.addColorStop(1, 'rgba(5,8,18,' + bottom + ')');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
}

function chrome(c, i, t, dark = true, n = 10) {
  const col = dark ? C.white : C.ink;
  cut(c, dark ? 'logo_white' : 'logo', 108, 128, 46, { alpha: dark ? .68 : .9 });
  eyebrow(c, 'Altraware', 150, 128, col, dark ? .6 : .55, 22);
  text(c, String(i).padStart(2, '0') + ' / ' + n, 996, 128, {
    size: 22, weight: 500, family: F.mono, color: col, alpha: .45, align: 'right', spacing: '3px',
  });
  const p = clamp(t / TOTAL_T);
  line(c, 84, 1842, 996, 1842, dark ? 'rgba(255,255,255,.14)' : 'rgba(11,18,32,.12)', 2);
  line(c, 84, 1842, 84 + 912 * p, 1842, dark ? C.lime : C.indigo, 3);
}

function topper(c, s, y, color, p) {
  reveal(c, () => eyebrow(c, s, 84, y, color, 1, 24), 76, y - 34, 760, 46, p);
}

function glassCard(c, x, y, w, h, p, opt = {}) {
  if (p <= 0) return null;
  const e = ease.outBack(p);
  c.save();
  c.globalAlpha = Math.min(1, p * 2.2);
  c.translate(x + (opt.dx || 0) * (1 - e), y + (opt.dy || 0) * (1 - e));
  c.shadowColor = 'rgba(3,6,24,.55)'; c.shadowBlur = 60; c.shadowOffsetY = 26;
  box(c, -w / 2, -h / 2, w, h, 30, opt.fill || 'rgba(8,12,30,.72)', null, 0);
  c.shadowColor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
  box(c, -w / 2, -h / 2, w, h, 30, null, opt.stroke || 'rgba(255,255,255,.17)', 2);
  if (opt.accent) box(c, -w / 2 + 3, -h / 2 + 3, w - 6, 7, 3.5, opt.accent, null, 0);
  return c;
}

/* ---------------- 01 — everything is split ---------------- */
function s01(c, f, lt, dur) {
  plate(c, 'bg_ribbons', lt, dur, { z0: 1.12, z1: 1.24, dx: -30, dy: -40 });
  scrim(c, .62, .88);
  vignette(c, .46);

  topper(c, '01 — Leo', 470, C.lime, (lt - .05) / .4);

  kinetic(c, [
    { words: [{ t: 'kila' }, { t: 'kitu' }] },
    { words: [{ t: 'kimegawanyika.', a: true }] },
  ], 84, 620, 104, 128, lt, {
    delay: .10, stagger: .07, dur: .46, color: C.white, accent: C.lime, weight: 800, left: 84,
  });

  const pu = clamp((lt - 1.0) / .7);
  if (pu > 0) {
    c.save();
    c.globalAlpha = Math.min(1, pu * 1.6);
    line(c, 88, 918, 88 + 340 * ease.out(pu), 918, C.lime, 5);
    c.restore();
  }

  reveal(c, () => text(c, 'karatasi · excel · whatsapp', 84, 1000, {
    size: 34, weight: 500, family: F.mono, color: 'rgba(255,255,255,.72)', align: 'left', spacing: '1px',
  }), 76, 962, 860, 56, (lt - 1.3) / .6);

  // the split: one frame into three drifting panes
  const ps = clamp((lt - 1.5) / .9);
  if (ps > 0) {
    const e = ease.out(ps);
    for (let i = 0; i < 3; i++) {
      const y = 1130 + i * 44;
      c.save();
      c.globalAlpha = .5 * e;
      box(c, 84 + i * 24, y, 760 - i * 48, 2, 1, 'rgba(255,255,255,.22)', null, 0);
      c.restore();
    }
  }

  chrome(c, 1, f / 60, true);
}

/* ---------------- 02 — three tools ---------------- */
function s02(c, f, lt, dur) {
  plate(c, 'bg_letters', lt, dur, { z0: 1.05, z1: 1.15, dx: -20, dy: 30 });
  scrim(c, .70, .90);
  vignette(c, .40);

  topper(c, '02 — Mwanzo', 440, C.cyan, (lt - .06) / .4);

  kinetic(c, [
    { words: [{ t: 'kazi' }, { t: 'moja.' }] },
    { words: [{ t: 'sehemu' }, { t: 'tatu.', a: true }] },
  ], 84, 560, 96, 116, lt, {
    delay: .12, stagger: .06, dur: .44, color: C.white, accent: C.lime, weight: 800, left: 84,
  });

  const rows = [
    { l: 'Karatasi', s: 'ninunua nini · nimeuza nini', a: C.amber },
    { l: 'Exoel', s: 'sheet 3 · sasisho la jana', a: C.cyan },
    { l: 'WhatsApp', s: '12 makundi · 4 000 ujumbe', a: C.lime },
  ];
  rows.forEach((r, i) => {
    const p = clamp((lt - .55 - i * .26) / .55);
    if (p <= 0) return;
    const e = ease.outQ(p);
    const y = 900 + i * 150;
    c.save();
    c.globalAlpha = Math.min(1, p * 2.2);
    c.translate((1 - e) * -70, 0);
    box(c, 84, y - 62, 912, 124, 26, 'rgba(7,11,26,.62)', 'rgba(255,255,255,.14)', 1.6);
    box(c, 84, y - 62, 8, 124, 4, r.a, null, 0);
    text(c, r.l, 136, y + 6, { size: 46, weight: 700, family: F.head, color: C.white, align: 'left' });
    text(c, r.s, 136, y + 46, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.55)', align: 'left' });
    text(c, '0' + (i + 1), 946, y + 12, { size: 30, weight: 700, family: F.mono, color: r.a, alpha: .8, align: 'right' });
    c.restore();
  });

  // the split line drops through the three rows
  const pv = clamp((lt - 1.75) / .8);
  if (pv > 0) {
    c.save();
    c.globalAlpha = .8;
    line(c, 540, 840, 540, 840 + 450 * ease.out(pv), 'rgba(255,255,255,.18)', 2, [8, 12]);
    c.restore();
  }

  chrome(c, 2, f / 60, true);
}

/* ---------------- 03 — the mess ---------------- */
function s03(c, f, lt, dur) {
  plate(c, 'bg_receipt', lt, dur, { z0: 1.08, z1: 1.18, dx: 12, dy: 10 });
  scrim(c, .58, .86);
  vignette(c, .44);

  // drifting confetti paper (the plate already has paper; this adds air)
  for (let i = 0; i < 7; i++) {
    const ph = i * 1.7;
    const p = clamp((lt - .1 - i * .09) / .8);
    if (p <= 0) continue;
    c.save();
    c.globalAlpha = .10 + .07 * ((i % 3) / 2);
    c.translate(140 + ((i * 173) % 800) + Math.sin(lt * .6 + ph) * 30, 300 + ((i * 233) % 900) - lt * 12);
    c.rotate(-.2 + Math.sin(lt * .4 + ph) * .12);
    box(c, -60, -76, 120, 152, 4, '#F1EAD9', null, 0);
    c.restore();
  }

  topper(c, '03 — Machafuko', 430, C.amber, (lt - .05) / .4);

  const rows = [
    { t: 'hesabu zinapotea', c: C.white },
    { t: 'stoki hailingani', c: C.white },
    { t: 'mteja anasubiri', c: C.amber },
  ];
  rows.forEach((r, i) => {
    const p = clamp((lt - .7 - i * .62) / .42);
    if (p <= 0) return;
    const y = 560 + i * 178;
    reveal(c, () => text(c, r.t, 84, y, {
      size: 72, weight: 800, family: F.head, color: r.c, align: 'left',
    }), 76, y - 82, 900, 110, p);
    // a strike that cuts it
    const ps = clamp((lt - .75 - i * .62) / .3);
    if (ps > 0) {
      const w = measure(c, r.t, { size: 72, weight: 800, family: F.head }) * ease.out(ps);
      line(c, 84, y - 24, 84 + w, y - 24, 'rgba(255,107,94,.85)', 4);
    }
  });

  // the plate already carries the mess; the phone slides in as the hero object
  const pw = clamp((lt - 1.30) / 1.0);
  if (pw > 0) {
    const e = ease.outBack(pw);
    c.save();
    c.globalAlpha = Math.min(1, pw * 2.4);
    cut(c, 'bg_phone_cut', 810 + (1 - e) * 190, 1430 + (1 - e) * 120, 780, {
      rot: .05 - .02 * e, shadow: 'rgba(0,0,0,.62)', blur: 50, sy: 32,
    });
    c.restore();
  }

  chrome(c, 3, f / 60, true);
}

/* ---------------- 04 — one lime line ---------------- */
function s04(c, f, lt, dur) {
  plate(c, 'bg_glass', lt, dur, { z0: 1.02, z1: 1.10, dx: 0, dy: 0, drift: 8, driftY: -8 });
  scrim(c, .55, .84);
  vignette(c, .40);

  topper(c, '04 — Mstari mmoja', 440, C.lime, (lt - .05) / .4);

  // "halafu," — the lime line. then the line draws across the plate
  const pl = clamp((lt - 2.55) / .9);
  if (pl > 0) {
    const e = ease.inOut(pl);
    c.save();
    c.globalAlpha = .95;
    c.shadowCcolor = 'rgba(201,242,78,.55)'; c.shadowBlur = 26;
    line(c, 40, 1046, 40 + 1000 * e, 1046 - 40 * e, C.lime, 6);
    c.restore();
    if (pl > .9) {
      const pu = clamp((pl - .9) / .4);
      c.save(); c.globalAlpha = .5 * pu;
      line(c, 40, 1046, 1040, 1006, 'rgba(201,242,78,.35)', 18);
      c.restore();
    }
  }

  kinetic(c, [
    { words: [{ t: 'simu' }, { t: 'moja.' }] },
  ], 84, 600, 100, 120, lt, { delay: 2.1, stagger: .06, dur: .44, color: C.white, accent: C.lime, weight: 800, left: 84 });

  reveal(c, () => text(c, 'inafanya vyote.', 84, 700, {
    size: 56, weight: 500, family: F.body, color: 'rgba(255,255,255,.86)', align: 'left',
  }), 76, 650, 800, 74, (lt - 2.85) / .55);

  const pp = clamp((lt - 3.2) / 1.0);
  if (pp > 0) {
    const e = ease.outBack(pp);
    c.save();
    c.globalAlpha = Math.min(1, pp * 1.8);
    cut(c, 'bg_phone_cut', 560, 1250 + (1 - e) * 180, 600, {
      rot: -.04, shadow: 'rgba(0,0,0,.6)', blur: 50, sy: 34,
    });
    c.restore();
  }

  chrome(c, 4, f / 60, true);
}

/* ---------------- 05 — pay → money → stock → everyone knows ---------------- */
const STEPS = [
  { l: 'ANALIPA', v: 'M-Pesa · TSh 18 000', col: C.white },
  { l: 'HELA INAONEKANA', v: 'risiti · 008 421', col: C.lime },
  { l: 'STOKI INAPUNGUA', v: 'bidhaa 34 → 31', col: C.cyan },
  { l: 'KILA MTU ANAJUA', v: 'ripoti · saa 19:42', col: C.indigo },
];

function s05(c, f, lt, dur) {
  plate(c, 'bg_phone', lt, dur, { z0: 1.12, z1: 1.24, dx: -60, dy: 10, alpha: .95, blur: 1.2 });
  scrim(c, .70, .84);
  vignette(c, .42);

  topper(c, '05 — Mzunguko', 420, C.cyan, (lt - .05) / .4);

  chrome(c, 5, f / 60, true);

  // the phone is the counter window the beats land on
  const pf = clamp((lt - .2) / .8);
  if (pf > 0) {
    const e = ease.outBack(pf);
    c.save();
    c.globalAlpha = Math.min(1, pf * 1.6);
    cut(c, 'bg_phone_cut', 730, 1180 + (1 - e) * 90, 760, {
      rot: .03, shadow: 'rgba(0,0,0,.55)', blur: 56, sy: 34,
    });
    c.restore();
  }

  // a wipe of lime runs down the beats
  const pw = clamp((lt - .3) / 1.0);
  if (pw > 0) {
    c.save();
    c.globalAlpha = .5;
    line(c, 150, 640, 150, 640 + 880 * ease.out(pw), 'rgba(201,242,78,.34)', 3, [10, 14]);
    c.restore();
  }

  // each beat lands beside the phone
  // Mteja analipa · Hela inaonekana · Stoki inapungua · Kila mtu anajua
  STEPS.forEach((s, i) => {
    const p = clamp((lt - .5 - i * 1.31) / .45);
    if (p <= 0) return;
    const e = ease.outQ(p);
    const y = 700 + i * 176;
    c.save();
    c.globalAlpha = Math.min(1, p * 2.2);
    c.translate((1 - e) * -80, 0);
    box(c, 76, y - 54, 640, 108, 22, 'rgba(6,10,24,.58)', 'rgba(255,255,255,.13)', 1.6);
    dot(c, 114, y - 18, 7, s.col);
    text(c, s.l, 142, y - 8, { size: 21, weight: 600, family: F.mono, color: 'rgba(255,255,255,.62)', align: 'left', spacing: '2px' });
    text(c, s.v, 142, y + 34, { size: 33, weight: 700, family: F.head, color: s.col, align: 'left' });
    c.restore();
  });

  chrome(c, 5, f / 60, true);
}

/* ---------------- 06 — Faida POS + CareTrack ---------------- */
function s06(c, f, lt, dur) {
  plate(c, 'bg_ohaos', lt, dur, { z0: 1.06, z1: 1.16, dx: 0, dy: 0, alpha: .95 });
  scrim(c, .64, .88);
  vignette(c, .40);

  topper(c, '06 — Madukani', 430, C.lime, (lt - .05) / .4);

  kinetic(c, [
    { words: [{ t: 'duka.' }, { t: 'mfumo' }, { t: 'mmoja.', a: true }] },
  ], 84, 530, 88, 106, lt, { delay: .1, stagger: .06, dur: .44, color: C.white, accent: C.lime, weight: 800, left: 84 });

  // Faida POS — "Faida POS kwa maduka"
  const p1 = clamp((lt - .75) / .62);
  if (p1 > 0) {
    glassCard(c, 540, 960, 872, 380, p1, { dy: 70, accent: C.lime });
    const rows = [['Sukari 2kg', '4 800'], ['Mafuta 1L', '3 500'], ['Unga 5kg', '11 200']];
    text(c, 'Faida POS', -398, -108, { size: 54, weight: 800, family: F.head, color: C.white, align: 'left' });
    text(c, 'mauzo · stoki · m-pesa', -398, -60, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.6)', align: 'left' });
    dot(c, 396, -128, 9, C.lime);
    rows.forEach((r, i) => {
      const pp = clamp((lt - 1.05 - i * .12) / .4);
      if (pp <= 0) return;
      c.save(); c.globalAlpha = pp;
      box(c, -396, -14 + i * 62, 792, 48, 12, 'rgba(255,255,255,.05)', null, 0);
      text(c, r[0], -372, 20 + i * 62, { size: 28, weight: 500, family: F.body, color: 'rgba(255,255,255,.85)', align: 'left' });
      text(c, 'TSh ' + r[1], 372, 20 + i * 62, { size: 28, weight: 700, family: F.mono, color: C.white, align: 'right' });
      c.restore();
    });
    const tb = clamp((lt - 1.45) / .45);
    if (tb > 0) {
      c.save(); c.globalAlpha = Math.min(1, tb * 2);
      box(c, -396, 178, 792, 26, 13, 'rgba(255,255,255,.10)', null, 0);
      box(c, -396, 178, 792 * ease.out(tb), 26, 13, C.lime, null, 0);
      text(c, 'JUMLA · TSh 19 500', -396, 168, { size: 24, weight: 700, family: F.mono, color: C.lime, align: 'left' });
      c.restore();
    }
    c.restore();
  }

  // CareTrack — "CareTrack kwa vituo vya watoto"
  const p2 = clamp((lt - 1.95) / .62);
  if (p2 > 0) {
    glassCard(c, 540, 1372, 872, 250, p2, { dy: 60, accent: C.cyan });
    text(c, 'CareTrack', -398, -58, { size: 44, weight: 800, family: F.head, color: C.white, align: 'left' });
    text(c, 'mahudhurio · kumbukumbu · wazazi', -398, -16, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.58)', align: 'left' });
    for (let i = 0; i < 7; i++) {
      const pp = clamp((lt - 2.85 - i * .05) / .35);
      if (pp <= 0) continue;
      const x = -396 + i * 62;
      c.save(); c.globalAlpha = Math.min(1, pp * 1.6);
      box(c, x, 26, 46, 46, 12, 'rgba(58,224,208,' + (.10 + .12 * pp) + ')', 'rgba(58,224,208,.4)', 1.6);
      line(c, x + 14, 50, x + 22, 58, C.cyan, 3.4);
      line(c, x + 22, 58, x + 34, 42, C.cyan, 3.4);
      c.restore();
    }
    text(c, 'mzazi anaona · 18:00', 396, 62, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.6)', align: 'right' });
    c.restore();
  }

  chrome(c, 6, f / 60, true);
}

/* ---------------- 07 — ShuleAltra Pro ---------------- */
function s07(c, f, lt, dur) {
  plate(c, 'bg_ribbons', lt, dur, { z0: 1.18, z1: 1.30, dx: 60, dy: 120, alpha: .85, sat: .8 });
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgba(30,40,120,.45)'; c.fillRect(0, 0, W, H);
  c.restore();
  scrim(c, .62, .9);

  topper(c, '07 — Shule', 430, C.lime, (lt - .05) / .4);

  kinetic(c, [
    { words: [{ t: 'shule.' }, { t: 'mfumo' }, { t: 'mmoja.', a: true }] },
  ], 84, 530, 88, 106, lt, { delay: .1, stagger: .06, dur: .44, color: C.white, accent: C.lime, weight: 800, left: 84 });

  // "shulealtra pro kwa shule" lands the card
  const p = clamp((lt - .55) / .62);
  if (p > 0) {
    glassCard(c, 540, 1050, 872, 560, p, { dy: 70 });
    text(c, 'ShuleAltra Pro', -398, -196, { size: 50, weight: 800, family: F.head, color: C.white, align: 'left' });
    text(c, '＋ ShuleDirect', 396, -200, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.45)', align: 'right' });

    const cols = [
      { t: 'NECTA', s: 'CSEE / FTNA', a: C.lime },
      { t: 'MALIPO', s: 'CliokPesa', a: C.cyan },
      { t: 'SMS', s: 'Beem', a: C.amber },
    ];
    cols.forEach((col, i) => {
      const pp = clamp((lt - 1.1 - i * .17) / .5);
      if (pp <= 0) return;
      const x = -398 + i * 272;
      c.save(); c.globalAlpha = Math.min(1, pp * 1.8);
      box(c, x, -120, 244, 300, 24, 'rgba(255,255,255,.05)', 'rgba(255,255,255,.13)', 1.6);
      text(c, col.t, x + 24, -62, { size: 32, weight: 800, family: F.head, color: col.a, align: 'left' });
      text(c, col.s, x + 24, -24, { size: 20, weight: 500, family: F.mono, color: 'rgba(255,255,255,.55)', align: 'left' });
      for (let k = 0; k < 4; k++) {
        box(c, x + 24, 8 + k * 40, 196 * (.35 + .18 * ((k + i) % 4)), 16, 8, 'rgba(255,255,255,' + (.16 - k * .025) + ')', null, 0);
      }
      c.restore();
    });

    const pv = clamp((lt - 1.9) / .5);
    if (pv > 0) {
      c.save(); c.globalAlpha = Math.min(1, pv * 1.4);
      box(c, -200, 200, 400, 62, 31, 'rgba(201,242,78,.12)', 'rgba(201,242,78,.5)', 2);
      text(c, 'NECTA · CLICKPESA · BEEM', 0, 240, { size: 22, weight: 600, family: F.mono, color: C.lime });
      c.restore();
    }
    c.restore();
  }

  chrome(c, 7, f / 60, true);
}

/* ---------------- 08 — eleven builds + price ---------------- */
const WORK = ['Faida POS', 'CareTrack', 'UAUT Connect', 'AYMI Africa Hub', 'ShuleAltra Pro',
  'Volta Rentals', 'Bongo Foodie', 'Audenio Audio Labs', 'Nike TZ Store', 'Mwijay Studio', 'Mwijay Portfolio'];

function s08(c, f, lt, dur) {
  plate(c, 'bg_letters', lt, dur, { z0: 1.16, z1: 1.28, dx: 60, dy: 60, alpha: .55, sat: .85 });
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgba(7,11,28,.55)'; c.fillRect(0, 0, W, H);
  c.restore();
  scrim(c, .70, .92);

  topper(c, '08 — Kazi', 400, C.lime, (lt - .05) / .4);

  const pc = clamp((lt - .12) / 1.3);
  const n = Math.round(11 * ease.out(pc));
  text(c, String(n).padStart(2, '0'), 84, 620, { size: 190, weight: 800, family: F.head, color: C.white, align: 'left' });
  text(c, 'kazi zinazoendeshwa', 84 + 230, 606, {
    size: 32, weight: 500, family: F.body, color: 'rgba(255,255,255,.7)', align: 'left',
  });

  WORK.forEach((w, i) => {
    const p = clamp((lt - .35 - i * .065) / .4);
    if (p <= 0) return;
    const y = 710 + i * 48;
    c.save(); c.globalAlpha = Math.min(1, p * 2);
    text(c, String(i + 1).padStart(2, '0'), 84, y, { size: 20, weight: 500, family: F.mono, color: C.lime, alpha: .75, align: 'left' });
    text(c, w, 140, y, { size: 27, weight: 600, family: F.body, color: 'rgba(255,255,255,.9)', align: 'left' });
    text(c, 'live', 996, y, { size: 20, weight: 500, family: F.mono, color: 'rgba(255,255,255,.42)', align: 'right' });
    c.restore();
  });

  const pp = clamp((lt - 1.5) / .6);
  if (pp > 0) {
    const e = ease.outBack(pp);
    c.save();
    c.globalAlpha = Math.min(1, pp * 2.2);
    c.translate(0, (1 - e) * 40);
    line(c, 84, 1290, 996, 1290, 'rgba(255,255,255,.16)', 2);
    text(c, 'TOVUTI KUANZIA', 84, 1352, { size: 24, weight: 500, family: F.mono, color: 'rgba(255,255,255,.55)', align: 'left', spacing: '2px' });
    text(c, 'TSh 350,000', 84, 1444, { size: 78, weight: 800, family: F.head, color: C.lime, align: 'left' });
    const pw = 300, ph = 64;
    box(c, 996 - pw, 1310, pw, 52, 26, 'rgba(7,11,26,.5)', 'rgba(255,255,255,.16)', 1.6);
    text(c, 'bei ziko wazi', 996 - pw / 2, 1344, { size: 22, weight: 600, family: F.mono, color: 'rgba(255,255,255,.8)' });
    c.restore();
  }

  chrome(c, 8, f / 60, true);
}

/* ---------------- 09 — five phases ---------------- */
const PHASES = [
  { n: '01', t: 'Disoovery & Soope', s: 'scope + bei' },
  { n: '02', t: 'UI/UX Prototyping', s: 'prototype' },
  { n: '03', t: 'Agile Engineering', s: 'sprints' },
  { n: '04', t: 'Launoh & Training', s: 'handover' },
  { n: '05', t: 'Care & Support', s: 'baada ya launch' },
];

function s09(c, f, lt, dur) {
  plate(c, 'bg_ohaos', lt, dur, { z0: 1.24, z1: 1.36, dx: -60, dy: -220, alpha: .8, sat: .85 });
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgba(8,14,40,.55)'; c.fillRect(0, 0, W, H);
  c.restore();
  scrim(c, .72, .92);

  topper(c, '09 — Njia', 400, C.lime, (lt - .05) / .4);

  kinetic(c, [
    { words: [{ t: 'awamu' }, { t: 'tano.', a: true }] },
  ], 84, 500, 92, 110, lt, { delay: .1, stagger: .06, dur: .44, color: C.white, accent: C.lime, weight: 800, left: 84 });

  PHASES.forEach((ph, i) => {
    const p = clamp((lt - .35 - i * .3) / .5);
    if (p <= 0) return;
    const e = ease.outQ(p);
    const y = 640 + i * 128;
    c.save();
    c.globalAlpha = Math.min(1, p * 2);
    c.translate((1 - e) * -90, 0);
    box(c, 84, y, 72, 72, 20, i === 0 ? 'rgba(201,242,78,.16)' : 'rgba(255,255,255,.06)', i === 0 ? 'rgba(201,242,78,.55)' : 'rgba(255,255,255,.14)', 1.6);
    text(c, ph.n, 120, y + 46, { size: 28, weight: 700, family: F.mono, color: i === 0 ? C.lime : 'rgba(255,255,255,.72)' });
    text(c, ph.t, 182, y + 34, { size: 36, weight: 700, family: F.head, color: C.white, align: 'left' });
    text(c, ph.s, 182, y + 62, { size: 21, weight: 500, family: F.mono, color: 'rgba(255,255,255,.45)', align: 'left' });
    line(c, 84, y + 92, 84 + 912 * e, y + 92, i === 0 ? 'rgba(201,242,78,.5)' : 'rgba(255,255,255,.10)', 2);
    c.restore();
  });

  const pd = clamp((lt - 2.55) / .6);
  if (pd > 0) {
    const e = ease.outBack(pd);
    c.save();
    c.globalAlpha = Math.min(1, pd * 2.2);
    c.translate(540, 1400);
    c.scale(.94 + .06 * e, .94 + .06 * e);
    box(c, -390, -74, 780, 148, 26, 'rgba(201,242,78,.10)', 'rgba(201,242,78,.42)', 2);
    text(c, 'hatuandiki msimbo', 0, -10, { size: 34, weight: 700, family: F.head, color: C.white });
    text(c, 'kabla ya makubaliano · document ya kila awamu', 0, 40, { size: 21, weight: 500, family: F.mono, color: 'rgba(201,242,78,.9)' });
    c.restore();
  }

  chrome(c, 9, f / 60, true);
}

/* ---------------- 10 — morning + end card ---------------- */
function s10(c, f, lt, dur) {
  plate(c, 'bg_phone', lt, dur, { z0: 1.10, z1: 1.22, dy: 40, alpha: .55, blur: 2.2, sat: .8 });
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = 'rgba(8,12,34,.62)'; c.fillRect(0, 0, W, H);
  c.restore();
  plate(c, 'bg_ribbons', lt * .6 + 2, dur, { z0: 1.2, z1: 1.3, dx: 80, dy: 200, alpha: .28, mode: 'screen' });
  vignette(c, .52);

  const a = clamp((lt - .1) / .4);
  const b = clamp((lt - 1.72) / .5);
  const fin = clamp((lt - 3.8) / .8);

  // A — the morning
  if (a > 0 && fin < 1) {
    c.save();
    c.globalAlpha = Math.min(1, a * 2) * (1 - fin);
    topper(c, '10 — Asubuhi', 470, C.lime, (lt - .1) / .4);
    kinetic(c, [
      { words: [{ t: 'jana' }, { t: 'ilikuwa' }, { t: 'aje?', a: true }] },
    ], 84, 600, 90, 110, lt, { delay: .2, stagger: .06, dur: .44, color: C.white, accent: C.lime, weight: 800, left: 84 });
    if (b > 0) {
      reveal(c, () => text(c, 'unabonyeza. unaona.', 84, 720, {
        size: 44, weight: 500, family: F.body, color: 'rgba(255,255,255,.8)', align: 'left',
      }), 76, 676, 820, 62, (lt - 1.84) / .5);
    }
    // a compact dashbcard card
    if (b > .2) {
      const p = clamp((b - .2) / .6);
      const e = ease.outBack(p);
      c.save();
      c.globalAlpha = Math.min(1, p * 2) * (1 - fin);
      c.translate(540, 1180 + (1 - e) * 60);
      box(c, -430, -260, 860, 520, 30, 'rgba(8,12,26,.82)', 'rgba(255,255,255,.14)', 2);
      text(c, 'jana · 12.05', -398, -200, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.45)', align: 'left', spacing: '2px' });
      dot(c, 390, -210, 8, C.lime);
      text(c, 'LIVE', 374, -202, { size: 20, weight: 600, family: F.mono, color: C.lime, align: 'right' });
      [['mauzo', 'TSh 41.2k'], ['bidhaa', '86'], ['wateja', '37']].forEach((k, i) => {
        text(c, k[0], -398 + i * 272, -120, { size: 22, weight: 500, family: F.mono, color: 'rgba(255,255,255,.42)', align: 'left' });
        text(c, k[1], -398 + i * 272, -56, { size: 46, weight: 800, family: F.head, color: i === 0 ? C.lime : C.white, align: 'left' });
      });
      const vals = [.35, .52, .44, .68, .58, .82, .74];
      vals.forEach((v, i) => {
        const pp = clamp((lt - 2.2 - i * .06) / .4);
        if (pp <= 0) return;
        const hh = 170 * v * ease.outQ(pp);
        const x = -398 + i * 122;
        const yy = 200 - hh;
        const grad = c.createLinearGradient(0, yy, 0, 200);
        grad.addColorStop(0, 'rgba(201,242,78,.95)');
        grad.addColorStop(1, 'rgba(58,224,208,.22)');
        box(c, x, yy, 62, hh, 8, grad, null, 0);
      });
      line(c, -398, 200, 398, 200, 'rgba(255,255,255,.14)', 2);
      c.restore();
    }
    c.restore();
  }

  // B — end card
  if (fin > 0) {
    c.save();
    c.globalAlpha = fin;
    const lp = clamp((fin - .1) / .5);
    if (lp > 0) {
      const e = ease.outBack(lp);
      cut(c, 'logo_white', 540, 700 + (1 - e) * 26, 132 * (.9 + .1 * e), { alpha: .95 });
    }
    const word = 'ALTRAWARE';
    const size = 88;
    const full = measure(c, word, { size, weight: 800, family: F.head, spacing: '10px' });
    let x = 540 - full / 2;
    const baseY = 884;
    word.split('').forEach((ch, i) => {
      const w = measure(c, ch, { size, weight: 800, family: F.head });
      const p = clamp((fin - .25 - i * .04) / .45);
      if (p > 0) {
        reveal(c, () => text(c, ch, x + w / 2, baseY, {
          size, weight: 800, family: F.head, color: C.white, align: 'center',
        }), x - 6, baseY - size * 1.04, w + 12, size * 1.3, p);
      }
      x += w + 10;
    });
    const dp = clamp((fin - .8) / .3);
    if (dp > 0) dot(c, 540 + full / 2 + 14, baseY - 12, 9 * ease.outBack(dp), C.lime);

    reveal(c, () => text(c, 'teknolojia inayofanya kazi.', 540, 992, {
      size: 38, weight: 500, family: F.body, color: 'rgba(255,255,255,.82)',
    }), 160, 952, 780, 58, (fin - .7) / .5);

    const pp = clamp((fin - 1.0) / .5);
    if (pp > 0) {
      const e = ease.outBack(pp);
      c.save();
      c.translate(540, 1112);
      c.scale(.9 + .1 * e, .9 + .1 * e);
      c.shadowCcolor = 'rgba(201,242,78,.30)'; c.shadowBlur = 50; c.shadowOffsetY = 18;
      box(c, -330, -48, 660, 96, 48, C.lime, null, 0);
      c.shadowCcolor = 'rgba(0,0,0,0)'; c.shadowBlur = 0; c.shadowOffsetY = 0;
      text(c, DOMAIN, 0, 13, { size: 32, weight: 600, family: F.body, color: C.ink });
      c.restore();
    }

    reveal(c, () => text(c, 'link iko kwenye bio  ·  WhatsApp +255 792 867 427', 540, 1250, {
      size: 23, weight: 500, family: F.mono, color: 'rgba(255,255,255,.58)', spacing: '1.5px',
    }), 120, 1212, 860, 52, (fin - 1.35) / .5);
    c.restore();
  }

  chrome(c, 10, f / 60, true);
}

export const DRAW = { s01, s02, s03, s04, s05, s06, s07, s08, s09, s10 };
