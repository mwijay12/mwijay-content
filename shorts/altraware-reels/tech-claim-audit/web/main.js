// Altraware — Noellyne Reel: "The Footnote" (tech-claim research, 7 beats)
// Deterministic 1080x1920 canvas renderer. Everything derives from `frame`.
// Layout contract: artifact band y 388..918, she starts at y 896 (one composition),
// caption pill at y ~1666, desk crops her at the waist in two passes.

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const back = (t, s = 1.7) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ---------- editorial beats (colour + copy). Timing comes from timing.json ----------
const BEATS = [
  { id: 'claim', num: '01 / 07', tag: 'THE CLAIM',
    bgTop: '#fffdf8', bgBot: '#f4e7d2', accent: '#b45309', ink: '#18181b', muted: '#6b5a44',
    cardBg: 'rgba(255,255,255,0.90)', cardBorder: 'rgba(180,83,9,0.26)',
    deskTop: '#eadcc4', deskFront: '#dcc9ac', deskBot: '#c2a982',
    h1: 'A quarter of Google\u2019s code', h2: 'Everyone quoted half a line.' },
  { id: 'source', num: '02 / 07', tag: 'THE SOURCE',
    bgTop: '#fbfdff', bgBot: '#e2edf5', accent: '#0369a1', ink: '#0f172a', muted: '#4e6172',
    cardBg: 'rgba(255,255,255,0.93)', cardBorder: 'rgba(3,105,161,0.24)',
    deskTop: '#dbe6ee', deskFront: '#c8d6e2', deskBot: '#a9bccb',
    h1: 'The actual sentence', h2: 'Q3 2024, word for word.' },
  { id: 'footnote', num: '03 / 07', tag: 'THE FOOTNOTE',
    bgTop: '#fdfefb', bgBot: '#e6ecdd', accent: '#15803d', ink: '#14211a', muted: '#4f5f52',
    cardBg: 'rgba(255,255,255,0.93)', cardBorder: 'rgba(21,128,61,0.24)',
    deskTop: '#e2e6d5', deskFront: '#d0d6c0', deskBot: '#b2b9a0',
    h1: 'Keep reading', h2: 'The second half changes it all.' },
  { id: 'sample', num: '04 / 07', tag: 'THE SAMPLE',
    bgTop: '#fbfffe', bgBot: '#dff0ec', accent: '#0f766e', ink: '#0c1f1c', muted: '#47645f',
    cardBg: 'rgba(255,255,255,0.93)', cardBorder: 'rgba(15,118,110,0.24)',
    deskTop: '#d9e8e3', deskFront: '#c6d8d2', deskBot: '#a5bdb6',
    h1: 'Now the other side', h2: '49,000 developers answered.' },
  { id: 'trust', num: '05 / 07', tag: 'THE GAP',
    bgTop: '#fffbfc', bgBot: '#f6e2e7', accent: '#be123c', ink: '#1f1116', muted: '#6b4d56',
    cardBg: 'rgba(255,255,255,0.93)', cardBorder: 'rgba(190,18,60,0.24)',
    deskTop: '#f0d9de', deskFront: '#e2c2c9', deskBot: '#c79ba5',
    h1: 'Adoption up. Trust down', h2: 'That gap is the real story.' },
  { id: 'checks', num: '06 / 07', tag: 'THE TEST',
    bgTop: '#fffcfa', bgBot: '#efe6f5', accent: '#7c3aed', ink: '#1b1526', muted: '#5d5372',
    cardBg: 'rgba(255,255,255,0.93)', cardBorder: 'rgba(124,58,237,0.22)',
    deskTop: '#e6dcee', deskFront: '#d6c9e0', deskBot: '#b7a8c5',
    h1: 'Check any claim in 30s', h2: 'Three questions. That\u2019s it.' },
  { id: 'cta', num: '07 / 07', tag: 'YOUR TURN',
    bgTop: '#fafffb', bgBot: '#def2e6', accent: '#047857', ink: '#0b2119', muted: '#3f5f52',
    cardBg: 'rgba(255,255,255,0.94)', cardBorder: 'rgba(4,120,87,0.26)',
    deskTop: '#d7e9df', deskFront: '#c2d9cc', deskBot: '#9fbcac',
    h1: 'Want the sources?', h2: 'Comment RESEARCH below.' },
];

// Pose beats are keyed by beat index; no repeats next to each other, none three in a row.
const POSE_FOR_BEAT = [
  { pose: 'wave', style: 'present', cx: 540, w: 620 },
  { pose: 'point', style: 'point', cx: 546, w: 616 },
  { pose: 'tablet', style: 'none', cx: 540, w: 620 },
  { pose: 'desk', style: 'none', cx: 540, w: 620 },
  { pose: 'shrug', style: 'none', cx: 540, w: 620 },
  { pose: 'point', style: 'aim', cx: 544, w: 616 },
  { pose: 'thumbsup', style: 'none', cx: 540, w: 622 },
];

let RIG = null, LIPSYNC = null, LOGO = null, TIMING = null;
const IMGS = {};
const hostCanvas = document.createElement('canvas');
hostCanvas.width = 939; hostCanvas.height = 1136;
const hostCtx = hostCanvas.getContext('2d');

const loadImage = (src) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Load failed: ' + src)); i.src = src;
});

async function init() {
  await document.fonts.ready;
  const [rigR, lsR, tR, logoImg] = await Promise.all([
    fetch('./assets/noellyne/host-rig.json').then((r) => r.json()),
    fetch('./lipsync.json').then((r) => r.json()),
    fetch('./timing.json').then((r) => r.json()),
    loadImage('./assets/noellyne/altraware.png'),
  ]);
  RIG = rigR; LIPSYNC = lsR; TIMING = tR; LOGO = logoImg;
  const jobs = [];
  for (const p of new Set(POSE_FOR_BEAT.map((p) => p.pose))) {
    const pd = RIG.poses[p];
    const files = [pd.base.file, pd.lids.file, pd.ai.closed.file, pd.ai.mid.file, pd.ai.open.file];
    if (pd.hand && pd.hand.file) files.push(pd.hand.file);
    for (const fn of files) if (!IMGS[fn]) jobs.push(loadImage('./assets/noellyne/' + fn).then((img) => { IMGS[fn] = img; }));
  }
  await Promise.all(jobs);
  window.ready = true;
}

// ============================ studio set ============================
function drawStudioSet(beat, f) {
  const p = clamp((f - beat.a) / Math.max(1, beat.b - beat.a));
  const e = p * p * (3 - 2 * p);

  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, beat.bgTop); bg.addColorStop(1, beat.bgBot);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  ctx.save();
  const px = lerp(-30, 30, e), py = lerp(12, -12, e);
  ctx.translate(px, py);
  ctx.strokeStyle = 'rgba(15,23,42,0.040)'; ctx.lineWidth = 2;
  for (let x = -120; x <= W + 160; x += 96) { ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, H + 40); ctx.stroke(); }
  const pg = ctx.createRadialGradient(W * 0.5 + px * 0.5, 540, 40, W * 0.5, 540, 620);
  pg.addColorStop(0, beat.accent + '1a'); pg.addColorStop(1, beat.accent + '00');
  ctx.fillStyle = pg; ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.restore();

  ctx.save();
  const swX = lerp(-420, W + 420, e);
  const sw = ctx.createLinearGradient(swX - 240, 0, swX + 240, 420);
  sw.addColorStop(0, 'rgba(255,255,255,0)');
  sw.addColorStop(0.5, 'rgba(255,255,255,0.26)');
  sw.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sw; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  ctx.save();
  for (let i = 0; i < 24; i++) {
    const x0 = hash(i * 19 + 3) * W;
    const sp = 0.6 + hash(i * 31 + 7) * 1.1;
    const y = (H + 80 - ((f * sp * 1.3 + hash(i * 47 + 11) * H) % (H + 160)));
    const x = x0 + Math.sin(f * 0.02 + i) * 14;
    const r = 2 + hash(i * 53 + 2) * 4;
    ctx.globalAlpha = 0.14 * (0.4 + 0.6 * Math.sin(f * 0.035 + i));
    ctx.fillStyle = i % 3 === 0 ? beat.accent : '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  const vig = ctx.createRadialGradient(W / 2, H * 0.48, W * 0.34, W / 2, H * 0.48, H * 0.76);
  vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(15,23,42,0.12)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

// ============================ small type kit ============================
function mono(txt, x, y, size, color, align = 'left') {
  ctx.save(); ctx.font = '700 ' + size + 'px AltraMono, monospace'; ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y); ctx.restore();
}
function serif(txt, x, y, size, color, style = 'normal') {
  ctx.save(); ctx.font = style + ' 900 ' + size + 'px AltraSerif, Georgia, serif'; ctx.fillStyle = color;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y); ctx.restore();
}
function sans(txt, x, y, size, color, weight = 600, align = 'left') {
  ctx.save(); ctx.font = weight + ' ' + size + 'px AltraSans, sans-serif'; ctx.fillStyle = color;
  ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y); ctx.restore();
}
function wrap(txt, maxW) {
  const words = txt.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? cur + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}
function chip(x, y, label, color, filled, size = 17) {
  ctx.save(); ctx.font = '700 ' + size + 'px AltraMono, monospace';
  const w = ctx.measureText(label).width + 26, h = size + 20;
  if (filled) { ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill(); }
  else { ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.stroke(); }
  ctx.fillStyle = filled ? '#ffffff' : color; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 13, y + h / 2 + 1);
  ctx.restore();
  return w;
}
function panel(x, y, w, h, beat, alpha = 0.72, r = 18) {
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,' + alpha + ')';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
  ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.restore();
}

// ============================ the artifact band ============================
const BX = 64, BY = 388, BW = 952, BH = 530;
const PX = BX + 30, PY = BY + 92, PW = 540, PH = 410;
const RX = BX + 30 + PW + 34, RW = BW - 60 - PW - 34;

function drawChrome(beat, f) {
  const lf = f - beat.a + 4; // entry motion is already part-way on the first frame
  const enterH = smooth(0, 5, lf), enterSub = smooth(2, 9, lf);
  ctx.save();
  if (LOGO) { const lh = 34, lw = LOGO.width * (lh / LOGO.height); ctx.drawImage(LOGO, 78, 92, lw, lh); }
  mono('ALTRAWARE \u00b7 TECH CONTENT RESEARCH', 124, 117, 20, beat.muted);
  mono(beat.num + ' \u2022 ' + beat.tag, W - 78, 117, 20, beat.accent, 'right');
  ctx.strokeStyle = 'rgba(15,23,42,0.10)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(78, 144); ctx.lineTo(W - 78, 144); ctx.stroke();
  ctx.globalAlpha = enterH;
  sans(beat.h1, 78, 240 + (1 - enterH) * 18, 64, beat.ink, 800);
  ctx.globalAlpha = enterSub;
  ctx.font = 'italic 700 62px AltraSerif, Georgia, serif'; ctx.fillStyle = beat.accent;
  ctx.textAlign = 'left'; ctx.fillText(beat.h2, 78, 322 + (1 - enterSub) * 18);
  ctx.restore();
}

function drawCard(beat, f) {
  ctx.save();
  ctx.shadowColor = 'rgba(15,23,42,0.12)'; ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.fillStyle = beat.cardBg;
  ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 30); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = beat.cardBorder; ctx.lineWidth = 2; ctx.stroke();

  const stageBg = ctx.createRadialGradient(W / 2, BY + BH * 0.52, 40, W / 2, BY + BH * 0.52, 470);
  stageBg.addColorStop(0, beat.accent + '12'); stageBg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save(); ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 30); ctx.clip();
  ctx.fillStyle = stageBg; ctx.fillRect(BX, BY, BW, BH);
  drawArtifact(beat, f);
  ctx.restore();

  ctx.strokeStyle = beat.accent; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const bk = 22;
  for (const [cx0, cy0, dx, dy] of [[BX - 8, BY - 8, 1, 1], [BX + BW + 8, BY - 8, -1, 1], [BX - 8, BY + BH + 8, 1, -1], [BX + BW + 8, BY + BH + 8, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(cx0 + dx * bk, cy0); ctx.lineTo(cx0, cy0); ctx.lineTo(cx0, cy0 + dy * bk); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(15,23,42,0.16)'; ctx.lineWidth = 1.5;
  for (let i = 0; i <= 24; i++) {
    const tx = BX + 44 + (i / 24) * (BW - 88);
    ctx.beginPath(); ctx.moveTo(tx, BY + 8); ctx.lineTo(tx, BY + 8 + (i % 6 === 0 ? 10 : 5)); ctx.stroke();
  }
  ctx.restore();
}

function drawArtifact(beat, f) {
  const lf = f - beat.a + 4;
  panel(PX, PY, PW, PH, beat, 0.78);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.07)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(RX - 17, PY + 6); ctx.lineTo(RX - 17, PY + PH - 6); ctx.stroke(); ctx.restore();
  const map = { claim: artClaim, source: artSource, footnote: artFootnote, sample: artSample, trust: artTrust, checks: artChecks, cta: artCta };
  map[beat.id](beat, lf);
}

// --- beat 1: the claim as everyone posted it ---------------------------------
function artClaim(beat, lf) {
  mono('THE CLAIM, AS POSTED', PX + 26, PY + 40, 17, beat.accent);
  const grow = back(smooth(0, 11, lf));
  ctx.save(); ctx.translate(PX + 24, PY + 166); ctx.scale(grow, grow);
  serif('25%', 0, 0, 132, beat.ink); ctx.restore();
  mono('OF ALL NEW CODE', PX + 30, PY + 202, 19, beat.muted);
  mono('AT GOOGLE', PX + 30, PY + 228, 19, beat.muted);
  const q = smooth(5, 15, lf);
  ctx.save(); ctx.globalAlpha = q;
  ctx.font = 'italic 600 24px AltraSans, sans-serif'; ctx.fillStyle = beat.ink;
  const lines = wrap('More than a quarter of all new code at Google is generated by AI.', PW - 52);
  lines.forEach((l, i) => ctx.fillText(l, PX + 26, PY + 272 + i * 32));
  ctx.restore();
  const s = smooth(16, 26, lf);
  if (s > 0) { ctx.save(); ctx.globalAlpha = s; chip(PX + 26, PY + PH - 62, 'SOURCE: BLOG.GOOGLE', beat.accent, false, 15); ctx.restore(); }

  mono('SPEAKER', RX, PY + 40, 16, beat.muted);
  serif('Sundar Pichai', RX, PY + 92, 40, beat.ink);
  mono('CEO \u00b7 ALPHABET', RX, PY + 120, 16, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 146); ctx.lineTo(RX + RW, PY + 146); ctx.stroke(); ctx.restore();
  mono('WHEN', RX, PY + 180, 16, beat.muted);
  sans('Oct 29, 2024', RX, PY + 212, 27, beat.ink, 700);
  mono('WHERE', RX, PY + 254, 16, beat.muted);
  sans('Q3 earnings call', RX, PY + 286, 27, beat.ink, 700);
  const t = smooth(34, 52, lf);
  if (t > 0) { ctx.save(); ctx.globalAlpha = t; chip(RX, PY + PH - 62, 'ON THE RECORD', beat.accent, true, 15); ctx.restore(); }
}

// --- beat 2: the real sentence, with the URL bar ---------------------------
function artSource(beat, lf) {
  mono('PRIMARY DOCUMENT', PX + 26, PY + 38, 17, beat.accent);
  ctx.save();
  ctx.fillStyle = 'rgba(15,23,42,0.05)';
  ctx.beginPath(); ctx.roundRect(PX + 20, PY + 56, PW - 40, 40, 10); ctx.fill();
  for (let i = 0; i < 3; i++) { ctx.fillStyle = 'rgba(15,23,42,0.22)'; ctx.beginPath(); ctx.arc(PX + 38 + i * 15, PY + 76, 4.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  mono('blog.google \u203a \u2026 \u203a alphabet-earnings-q3-2024', PX + 96, PY + 82, 13, beat.muted);

  const q = smooth(0, 9, lf);
  ctx.save(); ctx.globalAlpha = q;
  ctx.font = '600 31px AltraSans, sans-serif'; ctx.fillStyle = beat.ink;
  const text = '\u201cToday, more than a quarter of all new code at Google is generated by AI \u2026\u201d';
  const lines = wrap(text, PW - 56);
  lines.forEach((l, i) => ctx.fillText(l, PX + 28, PY + 148 + i * 44));
  ctx.restore();

  const h = smooth(11, 22, lf);
  if (h > 0) {
    ctx.save(); ctx.globalAlpha = h * 0.32; ctx.fillStyle = beat.accent;
    ctx.font = '600 31px AltraSans, sans-serif';
    const lw = ctx.measureText(lines[lines.length - 1]).width;
    ctx.fillRect(PX + 20, PY + 196, (lw + 30) * h, 40); ctx.restore();
    ctx.save(); ctx.globalAlpha = h;
    ctx.font = '700 22px AltraMono, monospace'; ctx.fillStyle = beat.accent;
    ctx.fillText('KEY PHRASE', PX + 26, PY + 292); ctx.restore();
  }
  chip(PX + 26, PY + PH - 60, 'WORD FOR WORD', beat.accent, false, 15);

  mono('QUOTE', RX, PY + 38, 16, beat.muted);
  serif('1 of 1', RX, PY + 96, 46, beat.ink);
  mono('NO PARAPHRASE', RX, PY + 128, 16, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 154); ctx.lineTo(RX + RW, PY + 154); ctx.stroke(); ctx.restore();
  mono('TRANSCRIPT', RX, PY + 190, 16, beat.muted);
  sans('Investor call', RX, PY + 222, 27, beat.ink, 700);
  mono('PUBLISHED', RX, PY + 264, 16, beat.muted);
  sans('Oct 29, 2024', RX, PY + 296, 27, beat.ink, 700);
}

// --- beat 3: the sentence most posts cut -----------------------------------
function artFootnote(beat, lf) {
  mono('SAME DOCUMENT, NEXT LINE', PX + 26, PY + 38, 17, beat.accent);
  ctx.save();
  ctx.font = '600 28px AltraSans, sans-serif'; ctx.fillStyle = 'rgba(15,23,42,0.34)';
  const first = wrap('\u201c\u2026 all new code at Google is generated by AI \u2026\u201d', PW - 56);
  first.forEach((l, i) => ctx.fillText(l, PX + 28, PY + 80 + i * 34));
  ctx.restore();

  const cut = smooth(0, 13, lf);
  ctx.save();
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 3; ctx.setLineDash([12, 10]); ctx.lineCap = 'round';
  ctx.globalAlpha = 0.75;
  ctx.beginPath(); ctx.moveTo(PX + 24, PY + 142); ctx.lineTo(PX + 24 + (PW - 56) * cut, PY + 142); ctx.stroke();
  ctx.restore();
  if (cut > 0.6) { ctx.save(); ctx.globalAlpha = smooth(0.6, 1, cut); mono('POSTS STOPPED HERE', PX + 26, PY + 164, 15, beat.accent); ctx.restore(); }

  const r = smooth(9, 21, lf);
  ctx.save(); ctx.globalAlpha = r;
  ctx.fillStyle = beat.accent + '1f';
  ctx.beginPath(); ctx.roundRect(PX + 20, PY + 196, PW - 40, 98, 14); ctx.fill();
  ctx.font = '700 30px AltraSans, sans-serif'; ctx.fillStyle = beat.ink;
  const lines = wrap('\u2026 then reviewed and accepted by engineers.', PW - 76);
  lines.forEach((l, i) => ctx.fillText(l, PX + 34, PY + 234 + i * 38));
  ctx.restore();

  const m = smooth(26, 38, lf);
  if (m > 0) { ctx.save(); ctx.globalAlpha = m; mono('A HUMAN SIGNS EVERY LINE', PX + 26, PY + 322, 17, beat.accent); ctx.restore(); }
  chip(PX + 26, PY + PH - 60, 'SENTENCE 2 OF 2', beat.accent, false, 15);

  mono('WHAT CHANGED', RX, PY + 38, 16, beat.muted);
  serif('Half', RX, PY + 106, 62, beat.accent);
  mono('OF THE QUOTE', RX, PY + 138, 16, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 164); ctx.lineTo(RX + RW, PY + 164); ctx.stroke(); ctx.restore();
  mono('REVIEWED', RX, PY + 200, 16, beat.muted);
  sans('By engineers', RX, PY + 232, 27, beat.ink, 700);
  mono('ACCEPTED', RX, PY + 274, 16, beat.muted);
  sans('Before merge', RX, PY + 306, 27, beat.ink, 700);
}

// --- beat 4: the survey sample ---------------------------------------------
function artSample(beat, lf) {
  mono('THE COUNTER-EVIDENCE', PX + 26, PY + 40, 17, beat.accent);
  const g = back(smooth(0, 12, lf));
  ctx.save(); ctx.translate(PX + 26, PY + 152); ctx.scale(g, g);
  serif('49,000+', 0, 0, 104, beat.ink); ctx.restore();
  mono('RESPONSES \u00b7 177 COUNTRIES', PX + 28, PY + 196, 21, beat.muted);
  const dots = smooth(11, 26, lf);
  for (let i = 0; i < 60; i++) {
    const shown = dots > i / 60;
    if (!shown) continue;
    const cx0 = PX + 36 + (i % 20) * 25, cy0 = PY + 240 + Math.floor(i / 20) * 25;
    ctx.save(); ctx.globalAlpha = 0.22 + 0.55 * hash(i * 7.3);
    ctx.fillStyle = i % 4 === 0 ? beat.accent : beat.ink;
    ctx.beginPath(); ctx.arc(cx0, cy0, 6, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  chip(PX + 26, PY + PH - 60, 'DEVELOPER SURVEY 2025', beat.accent, false, 15);

  mono('SAMPLE', RX, PY + 38, 16, beat.muted);
  serif('Big', RX, PY + 100, 58, beat.ink);
  mono('ENOUGH TO QUOTE', RX, PY + 132, 16, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 158); ctx.lineTo(RX + RW, PY + 158); ctx.stroke(); ctx.restore();
  mono('ADOPTION', RX, PY + 194, 16, beat.muted);
  serif('84%', RX, PY + 246, 44, beat.accent);
  sans('use or plan to use AI', RX, PY + 276, 19, beat.muted, 600);
}

// --- beat 5: usage vs trust -------------------------------------------------
function artTrust(beat, lf) {
  mono('SAME SURVEY, SAME YEAR', PX + 26, PY + 40, 17, beat.accent);
  const rows = [
    { label: 'USE AI AT WORK', v: 84, tag: '84%' },
    { label: 'TRUST ITS ACCURACY', v: 29, tag: '29%' },
    { label: 'ACTIVELY DISTRUST IT', v: 46, tag: '46%' },
  ];
  const barX = PX + 26, barW = PW - 210;
  rows.forEach((r, i) => {
    const yy = PY + 96 + i * 96;
    const gr = smooth(2 + i * 8, 18 + i * 8, lf);
    mono(r.label, barX, yy - 12, 16, beat.muted);
    ctx.save(); ctx.fillStyle = 'rgba(15,23,42,0.08)'; ctx.beginPath(); ctx.roundRect(barX, yy, barW, 26, 13); ctx.fill(); ctx.restore();
    ctx.save();
    ctx.fillStyle = i === 0 ? beat.accent : (i === 1 ? '#9f1239' : '#be123c');
    ctx.beginPath(); ctx.roundRect(barX, yy, Math.max(26, barW * (r.v / 100) * gr), 26, 13); ctx.fill();
    ctx.restore();
    ctx.save(); ctx.globalAlpha = gr;
    serif(r.tag, barX + barW + 22, yy + 26, 34, i === 0 ? beat.accent : '#9f1239'); ctx.restore();
  });
  const n = smooth(30, 42, lf);
  if (n > 0) { ctx.save(); ctx.globalAlpha = n; mono('TRUST WAS 40% IN 2024 \u2193', PX + 26, PY + PH - 66, 16, beat.muted); ctx.restore(); }

  mono('THE GAP', RX, PY + 40, 16, beat.muted);
  serif('55', RX, PY + 132, 96, beat.accent);
  mono('POINTS', RX + 2, PY + 166, 17, beat.muted);
  mono('84 \u2212 29', RX + 128, PY + 166, 16, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 194); ctx.lineTo(RX + RW, PY + 194); ctx.stroke(); ctx.restore();
  mono('MEANING', RX, PY + 230, 16, beat.muted);
  ctx.save(); ctx.font = '700 25px AltraSans, sans-serif'; ctx.fillStyle = beat.ink;
  const lines = wrap('Everyone uses it. Nobody trusts it.', RW + 10);
  lines.forEach((l, i) => ctx.fillText(l, RX, PY + 266 + i * 34)); ctx.restore();
}

// --- beat 6: the three-question test ---------------------------------------
function artChecks(beat, lf) {
  mono('THE 3-QUESTION TEST', PX + 26, PY + 40, 17, beat.accent);
  const items = [
    ['01', 'FIND THE ORIGINAL', 'Not the thread. The document.'],
    ['02', 'READ THE NEXT LINE', 'The cut is always half a sentence.'],
    ['03', 'CHECK THE SAMPLE', '49,000 is data. 3 is a story.'],
  ];
  items.forEach((it, i) => {
    const ap = smooth(1 + i * 9, 13 + i * 9, lf);
    const yy = PY + 76 + i * 96;
    ctx.save(); ctx.globalAlpha = clamp(ap);
    ctx.translate((1 - ap) * 26, 0);
    ctx.fillStyle = beat.accent; ctx.beginPath(); ctx.roundRect(PX + 26, yy, 54, 54, 14); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = '700 21px AltraMono, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(it[0], PX + 53, yy + 28);
    ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    sans(it[1], PX + 96, yy + 26, 25, beat.ink, 700);
    sans(it[2], PX + 96, yy + 50, 19, beat.muted, 500);
    ctx.restore();
  });
  chip(PX + 26, PY + PH - 52, 'TAKES 30 SECONDS', beat.accent, false, 15);

  mono('RESULT', RX, PY + 40, 16, beat.muted);
  serif('No', RX, PY + 108, 60, beat.ink);
  mono('CLAIM SURVIVES ALL 3', RX, PY + 166, 15, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 184); ctx.lineTo(RX + RW, PY + 184); ctx.stroke(); ctx.restore();
  sans('That is the whole job.', RX, PY + 222, 24, beat.ink, 700);
  sans('Not vibes. Receipts.', RX, PY + 256, 24, beat.muted, 600);
}

// --- beat 7: the handoff ----------------------------------------------------
function artCta(beat, lf) {
  mono('FREE IN THE COMMENTS', PX + 26, PY + 40, 17, beat.accent);
  const g = back(smooth(0, 12, lf));
  ctx.save(); ctx.translate(PX + 26, PY + 148); ctx.scale(g, g);
  serif('RESEARCH', 0, 0, 78, beat.ink); ctx.restore();
  mono('TYPE IT, SEND IT', PX + 28, PY + 182, 19, beat.muted);
  const chips = ['blog.google', 'survey.stackoverflow.co', 'arstechnica.com'];
  chips.forEach((c, i) => {
    const ap = smooth(16 + i * 8, 26 + i * 8, lf);
    if (ap <= 0) return;
    ctx.save(); ctx.globalAlpha = ap; chip(PX + 26, PY + 216 + i * 56, c, beat.accent, false, 16); ctx.restore();
  });

  mono('YOU GET', RX, PY + 40, 16, beat.muted);
  serif('3', RX, PY + 122, 88, beat.accent);
  mono('LINKS', RX + 62, PY + 120, 22, beat.muted);
  ctx.save(); ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(RX, PY + 152); ctx.lineTo(RX + RW, PY + 152); ctx.stroke(); ctx.restore();
  ctx.save(); ctx.font = '700 25px AltraSans, sans-serif'; ctx.fillStyle = beat.ink;
  const lines = wrap('Every source on this reel.', RW + 10);
  lines.forEach((l, i) => ctx.fillText(l, RX, PY + 196 + i * 34)); ctx.restore();
  mono('NO SIGN-UP', RX, PY + 296, 16, beat.muted);
}

// ============================ desk + host + captions ============================
const SURFACE_Y = 1546;

function drawDeskBack(beat) {
  ctx.save();
  const kl = ctx.createRadialGradient(540, 1150, 30, 540, 1150, 380);
  kl.addColorStop(0, beat.accent + '20'); kl.addColorStop(0.55, beat.accent + '08'); kl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = kl; ctx.fillRect(100, 760, 880, 720);
  ctx.restore();
  ctx.save();
  const topGrad = ctx.createLinearGradient(0, SURFACE_Y - 56, 0, SURFACE_Y + 6);
  topGrad.addColorStop(0, beat.deskTop); topGrad.addColorStop(1, beat.deskFront);
  ctx.fillStyle = topGrad; ctx.fillRect(0, SURFACE_Y - 38, W, 44);
  ctx.restore();
}

function renderPose(poseName, mouth, blink, armDeg) {
  const pd = RIG.poses[poseName] || RIG.poses.desk;
  hostCtx.clearRect(0, 0, 939, 1136);
  hostCtx.drawImage(IMGS[pd.base.file], 0, 0);
  if (pd.hand && pd.hand.file && IMGS[pd.hand.file]) {
    const h = pd.hand;
    hostCtx.save(); hostCtx.translate(h.x + h.pivot[0], h.y + h.pivot[1]);
    hostCtx.rotate((armDeg * Math.PI) / 180);
    hostCtx.drawImage(IMGS[h.file], -h.pivot[0], -h.pivot[1]);
    hostCtx.restore();
  }
  const mp = pd.ai[mouth || 'closed'];
  if (mp && IMGS[mp.file]) {
    hostCtx.save(); hostCtx.globalCompositeOperation = 'source-atop';
    hostCtx.drawImage(IMGS[mp.file], mp.cx - mp.w / 2, mp.cy - mp.h / 2, mp.w, mp.h);
    hostCtx.restore();
  }
  if (blink && IMGS[pd.lids.file]) {
    hostCtx.save(); hostCtx.globalCompositeOperation = 'source-atop';
    hostCtx.drawImage(IMGS[pd.lids.file], pd.lids.x, pd.lids.y);
    hostCtx.restore();
  }
}

function armAngleFor(style, dt) {
  if (style === 'accent') return -6 + Math.sin(smooth(0, 28, dt) * Math.PI) * 11;
  if (style === 'point') return lerp(-10, -2, smooth(0, 18, dt)) + Math.sin(dt * 0.08) * 3.0;
  if (style === 'present') return lerp(8, 0, smooth(0, 30, dt));
  return 0;
}

function poseBeatAt(f) {
  const bs = TIMING.beats;
  let idx = 0;
  for (let i = 1; i < bs.length; i++) if (f >= bs[i].a) idx = i;
  return idx;
}

function drawNoellyne(f) {
  const idx = poseBeatAt(f);
  const cur = POSE_FOR_BEAT[idx];
  const beatStart = TIMING.beats[idx].a;
  const dt = f - beatStart;
  const prev = idx > 0 ? POSE_FOR_BEAT[idx - 1] : null;

  const ls = (LIPSYNC && LIPSYNC.frames && LIPSYNC.frames[Math.min(f, LIPSYNC.frames.length - 1)]) || { m: 'closed', e: 0 };
  const blink = (f % 78) >= 72 && (f % 78) <= 75;
  const calmBreathY = Math.sin(f * 0.032) * 1.8;
  const drawW = cur.w, drawH = drawW * (1136 / 939);
  const baseY = 896 + calmBreathY;
  const xfade = prev ? smooth(0, 7, dt) : 1;

  ctx.save();
  if (prev && xfade < 1) {
    const pw = prev.w, ph = pw * (1136 / 939);
    renderPose(prev.pose, ls.m, blink, armAngleFor(prev.style, f - TIMING.beats[idx - 1].a));
    ctx.save(); ctx.globalAlpha = 1; // hold the outgoing pose solid so the crossfade never bleeds background
    ctx.drawImage(hostCanvas, prev.cx - pw / 2, baseY, pw, ph); ctx.restore();
  }
  renderPose(cur.pose, ls.m, blink, armAngleFor(cur.style, dt));
  ctx.save(); ctx.globalAlpha = xfade;
  ctx.drawImage(hostCanvas, cur.cx - drawW / 2, baseY, drawW, drawH); ctx.restore();
  ctx.restore();
}

function drawDeskFront(beat, f) {
  const p = clamp((f - beat.a) / Math.max(1, beat.b - beat.a));
  ctx.save();
  const sh = ctx.createLinearGradient(0, SURFACE_Y - 22, 0, SURFACE_Y + 6);
  sh.addColorStop(0, 'rgba(15,23,42,0)'); sh.addColorStop(1, 'rgba(15,23,42,0.18)');
  ctx.fillStyle = sh; ctx.fillRect(0, SURFACE_Y - 22, W, 28);
  const apron = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  apron.addColorStop(0, beat.deskTop); apron.addColorStop(0.22, beat.deskFront); apron.addColorStop(1, beat.deskBot);
  ctx.fillStyle = apron; ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);
  ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(0, SURFACE_Y, W, 3);

  const pulseX = lerp(-160, W + 160, (p * 1.35) % 1);
  const pulse = ctx.createLinearGradient(pulseX - 180, 0, pulseX + 180, 0);
  pulse.addColorStop(0, beat.accent + '00'); pulse.addColorStop(0.5, beat.accent + 'ee'); pulse.addColorStop(1, beat.accent + '00');
  ctx.fillStyle = pulse; ctx.fillRect(0, SURFACE_Y - 1, W, 5);

  ctx.save();
  ctx.translate(92, SURFACE_Y + 24); ctx.rotate(-0.09); ctx.scale(0.76, 0.76);
  ctx.shadowColor = 'rgba(0,0,0,0.30)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath(); ctx.moveTo(-62, -32); ctx.lineTo(62, -32); ctx.lineTo(62, 34);
  for (let x = 62; x >= -62; x -= 12) ctx.lineTo(x, 34 + (Math.abs(x) % 24 === 0 ? 5 : -2));
  ctx.closePath(); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(100,116,139,0.45)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-42, -8); ctx.lineTo(38, -8); ctx.moveTo(-42, 8); ctx.lineTo(26, 8); ctx.stroke();
  ctx.fillStyle = beat.accent; ctx.beginPath(); ctx.arc(0, -22, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.restore();
}

function drawCaptionPill(f) {
  const cap = (TIMING.captions || []).find((c) => f >= c.a && f <= c.b);
  if (!cap) return;
  const alpha = smooth(cap.a, cap.a + 4, f) * (1 - smooth(cap.b - 3, cap.b, f) * 0.35);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.font = '700 34px AltraSans, sans-serif';
  const lines = wrap(cap.text, 820);
  const lineH = 44;
  const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pillW = Math.min(920, maxW + 76), pillH = lines.length * lineH + 34;
  const px = (W - pillW) / 2, py = 1666 - pillH / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath(); ctx.roundRect(px, py, pillW, pillH, 22); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, W / 2, py + 17 + lineH * (i + 0.5)));
  ctx.restore();
}

window.renderFrame = function renderFrame(f) {
  const beats = TIMING.beats;
  let idx = 0;
  for (let i = 1; i < beats.length; i++) if (f >= beats[i].a) idx = i;
  const beat = Object.assign({}, BEATS[idx], beats[idx]);
  drawStudioSet(beat, f);
  drawChrome(beat, f);
  drawCard(beat, f);
  drawDeskBack(beat);
  drawNoellyne(f);
  drawDeskFront(beat, f);
  drawCaptionPill(f);
};

init().catch((err) => { console.error(err); window.err = String(err); });
