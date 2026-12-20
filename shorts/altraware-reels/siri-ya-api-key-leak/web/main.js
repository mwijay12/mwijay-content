// Altraware Technology - "Siri za Tech TZ #01" (API Key Leak, Noellyne Swahili cut, 34.0s / 60fps)
// Living Flow studio plates (slow push + parallax drift + scrim) + Noellyne behind the desk apron,
// one editorial artifact band per beat (2D painters in artifacts.js), measured lip-sync and captions.
import { ART } from './artifacts.js';
import { C, clamp, lerp, smooth, pillC } from './kit.js';
import { createHost } from './host.js';

const W = 1080, H = 1920;
const BX = 80, BY = 388, BW = 880, BH = 530;      // artifact band: right edge 960 (>=120px right safe margin)
const CAP_BOTTOM = 1722;                           // caption pill bottom anchor (>=180px bottom safe margin)
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const loadImage = (src) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`Load failed: ${src}`)); i.src = src;
});

const BEAT_DEF = [
  {
    id: 'hook', num: '00', tag: 'HATARI', plate: 'set_hook',
    accent: '#dc2626', bgTop: '#fff8f3', bgBot: '#fbdcd0',
    ink: '#2b120c', muted: '#7a4a3d', scrim: 'rgba(255,248,243,0.94)', scrimSoft: 'rgba(255,248,243,0.60)',
    cardBg: 'rgba(255,253,250,0.90)', cardBorder: 'rgba(220,38,38,0.22)',
    deskTop: '#eedbd0', deskFront: '#dfc2b1', deskBot: '#c8a08a', deskLip: '#dc2626',
    h1: 'Ukipost hii kitu moja tu,', h2: 'akaunti yako inaenda leo.',
  },
  {
    id: 'sababu', num: '01', tag: 'SABABU', plate: 'set_sababu',
    accent: '#2563eb', bgTop: '#f5f8fe', bgBot: '#d8e5fb',
    ink: '#0e1a3a', muted: '#46587e', scrim: 'rgba(245,248,254,0.94)', scrimSoft: 'rgba(245,248,254,0.60)',
    cardBg: 'rgba(255,255,255,0.88)', cardBorder: 'rgba(37,99,235,0.22)',
    deskTop: '#dde5f2', deskFront: '#c9d6ea', deskBot: '#adbfda', deskLip: '#2563eb',
    h1: 'API key ni funguo,', h2: 'ya akaunti yako.',
  },
  {
    id: 'vyujo', num: '02', tag: 'VYUJO', plate: 'set_vyujo',
    accent: '#7c3aed', bgTop: '#f8f5fe', bgBot: '#e4dbfb',
    ink: '#1e1145', muted: '#57497e', scrim: 'rgba(248,245,254,0.94)', scrimSoft: 'rgba(248,245,254,0.60)',
    cardBg: 'rgba(255,255,255,0.88)', cardBorder: 'rgba(124,58,237,0.24)',
    deskTop: '#e6e0f2', deskFront: '#d4cbea', deskBot: '#bbb0da', deskLip: '#7c3aed',
    h1: 'Nyingi zinavuja huko,', h2: 'bila wewe kujua.',
  },
  {
    id: 'sheria1', num: '03', tag: 'SHERIA 01', plate: 'set_sheria1',
    accent: '#be123c', bgTop: '#fff5f7', bgBot: '#fbd9e1',
    ink: '#3a0a15', muted: '#7c4a56', scrim: 'rgba(255,245,247,0.94)', scrimSoft: 'rgba(255,245,247,0.60)',
    cardBg: 'rgba(255,255,255,0.88)', cardBorder: 'rgba(190,18,60,0.24)',
    deskTop: '#f2e0e4', deskFront: '#e6cbd1', deskBot: '#cdadb6', deskLip: '#be123c',
    h1: 'Sheria 01: Usipige picha.', h2: 'Ficha kabla ya kupost.',
  },
  {
    id: 'sheria2', num: '04', tag: 'SHERIA 02', plate: 'set_sheria2',
    accent: '#d97706', bgTop: '#fffaf0', bgBot: '#fdebc8',
    ink: '#3b2208', muted: '#7a5a33', scrim: 'rgba(255,250,240,0.94)', scrimSoft: 'rgba(255,250,240,0.60)',
    cardBg: 'rgba(255,255,255,0.88)', cardBorder: 'rgba(217,119,6,0.26)',
    deskTop: '#f3e7d2', deskFront: '#e8d6b8', deskBot: '#d3bb97', deskLip: '#d97706',
    h1: 'Sheria 02: Key kwenye .env tu.', h2: 'Wala usiipush GitHub.',
  },
  {
    id: 'sheria3', num: '05', tag: 'SHERIA 03', plate: 'set_sheria3',
    accent: '#059669', bgTop: '#f3fdf8', bgBot: '#d5f2e4',
    ink: '#0b2b20', muted: '#456358', scrim: 'rgba(243,253,248,0.94)', scrimSoft: 'rgba(243,253,248,0.60)',
    cardBg: 'rgba(255,255,255,0.88)', cardBorder: 'rgba(5,150,105,0.24)',
    deskTop: '#dcece3', deskFront: '#c3dfd0', deskBot: '#a5c9b5', deskLip: '#059669',
    h1: 'Sheria 03: Ikileak, revoke.', h2: 'Badilisha key mpya mara moja.',
  },
  {
    id: 'outro', num: '06', tag: 'SAVE', plate: 'set_outro',
    accent: '#059669', bgTop: '#fbfdf9', bgBot: '#e7f6ee',
    ink: '#132b22', muted: '#4a6b5f', scrim: 'rgba(251,253,249,0.92)', scrimSoft: 'rgba(251,253,249,0.56)',
    cardBg: '#0B1220', cardBorder: 'rgba(201,242,78,0.24)',
    deskTop: '#e6e6d2', deskFront: '#d4d4b8', deskBot: '#bcbc9d', deskLip: '#059669',
    h1: 'Save hii usiisahau!', h2: 'Link na maelezo yapo chini.',
  },
];

let TL = null, RIG = null, LIPSYNC = null, HOST = null;
let FPS = 60, TOTAL = 2040, BEATS = [], POSE_BEATS = [], CAPTIONS = [];
const LMAP = {};
const IMGS = {};
const PLATES = {};
const ASSETS = { mark: null, proof: {}, flow: {} };

const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');

// Absolute voice time (seconds) of a word in a timeline line; 'end' returns the word end.
function wabs(lid, word, end) {
  const L = LMAP[lid];
  if (!L) throw new Error(`No line ${lid}`);
  const n = norm(word);
  const w = L.words.find((x) => norm(x.w) === n);
  if (!w) throw new Error(`Word not found ${lid}:${word}`);
  return end ? w.e : w.s;
}
const wf = (lid, word) => Math.round(wabs(lid, word) * FPS);

// 14 SEMANTICALLY MATCHED POSE BEATS - anchors resolved from measured word timings (zero consecutive repeats).
function buildPoses() {
  const at = {};
  for (const b of BEATS) at[b.id] = b.a;
  return [
    { f: 0, pose: 'phone', style: 'none', cx: 540, w: 620 },                                  // hook opening (mid-post)
    { f: wf('L01', 'hacker'), pose: 'point', style: 'point', cx: 552, w: 614 },               // "...hacker anachukua..."
    { f: at.sababu, pose: 'tablet', style: 'none', cx: 540, w: 620 },                         // what is an API key
    { f: wf('L02', 'akiipata'), pose: 'ok', style: 'none', cx: 540, w: 620 },                 // "Mtu akiipata..."
    { f: at.vyujo, pose: 'shrug', style: 'none', cx: 540, w: 620 },                           // where keys leak
    { f: wf('L03', 'tiktok'), pose: 'point', style: 'point', cx: 552, w: 614 },               // "TikTok ... GitHub"
    { f: at.sheria1, pose: 'desk', style: 'none', cx: 540, w: 620 },                          // rule 1
    { f: wf('L04', 'ficha'), pose: 'thumbsup', style: 'none', cx: 540, w: 620 },              // "Ficha kabla ya kupost"
    { f: at.sheria2, pose: 'point', style: 'point', cx: 552, w: 614 },                        // rule 2
    { f: wf('L05', 'usiipush'), pose: 'ok', style: 'none', cx: 540, w: 620 },                 // "Wala usiipush GitHub"
    { f: at.sheria3, pose: 'tablet', style: 'none', cx: 540, w: 620 },                        // rule 3
    { f: wf('L06', 'badilisha'), pose: 'thumbsup', style: 'none', cx: 540, w: 620 },          // "badilisha key mpya"
    { f: at.outro, pose: 'cheer', style: 'none', cx: 540, w: 626 },                           // outro
    { f: wf('L08', 'tuonane'), pose: 'wave', style: 'accent', cx: 548, w: 618 },              // "tuonane kwenye Siri namba mbili"
  ];
}

async function init() {
  const [tl, rig, ls] = await Promise.all([
    fetch('./timeline.json').then((r) => r.json()),
    fetch('./assets/noellyne/host-rig.json').then((r) => r.json()),
    fetch('./lipsync.json').then((r) => r.json()),
  ]);
  TL = tl; RIG = rig; LIPSYNC = ls;
  FPS = TL.fps || 60;
  TOTAL = TL.total || Math.round(TL.dur * FPS);

  await document.fonts.ready;
  const fams = new Set(['Inter', 'JetBrains Mono', 'Sora', 'AltraSans', 'AltraSerif', 'AltraMono']);
  const fontJobs = [];
  document.fonts.forEach((ff) => {
    const fam = String(ff.family || '').replace(/["']/g, '');
    if (fams.has(fam)) fontJobs.push(ff.load().catch(() => null));
  });
  await Promise.all(fontJobs);

  BEATS = TL.scenes.map((sc, i) => {
    const def = BEAT_DEF.find((d) => d.id === sc.id);
    if (!def) throw new Error(`No beat def for ${sc.id}`);
    const a = Math.round(sc.from * FPS);
    const nxt = TL.scenes[i + 1];
    const b = nxt ? Math.round(nxt.from * FPS) - 1 : TOTAL - 1;
    return { ...def, a, b, from: sc.from, to: sc.to, line: sc.line };
  });
  TL.lines.forEach((l) => { LMAP[l.id] = l; });
  CAPTIONS = TL.lines.map((l, i, arr) => ({ a: Math.round(l.start * FPS) - 3, b: i === arr.length - 1 ? TOTAL + 100 : Math.round(l.end * FPS) + 5, text: l.text }));
  POSE_BEATS = buildPoses();

  const plateKeys = BEATS.map((b) => b.plate);
  const proofKeys = BEATS.map((b) => b.id);
  ASSETS.mark = await loadImage('./assets/noellyne/altraware.png');

  const jobs = [];
  const usedPoses = [...new Set(POSE_BEATS.map((p) => p.pose))];
  for (const p of usedPoses) {
    const pd = RIG.poses[p];
    if (!pd) throw new Error(`Missing pose ${p}`);
    const files = [pd.base.file, pd.lids.file, pd.ai.closed.file, pd.ai.mid.file, pd.ai.open.file];
    if (pd.hand && pd.hand.file) files.push(pd.hand.file);
    for (const fn of files) {
      if (fn && !IMGS[fn]) jobs.push(loadImage(`./assets/noellyne/${fn}`).then((img) => { IMGS[fn] = img; }));
    }
  }
  for (const k of plateKeys) {
    if (!PLATES[k]) jobs.push(loadImage(`./assets/flow/${k}.jpg`).then((img) => { PLATES[k] = img; ASSETS.flow[k] = img; }));
  }
  for (const k of proofKeys) {
    if (!ASSETS.proof[k]) jobs.push(loadImage(`./assets/proof/proof_${k}.jpg`).then((img) => { ASSETS.proof[k] = img; }));
  }
  await Promise.all(jobs);

  HOST = createHost(ctx, RIG, LIPSYNC, IMGS, POSE_BEATS);
  window.ready = true;
}

function drawStudioSet(beat, f) {
  const lf = f - beat.a;
  const p = clamp(lf / Math.max(1, beat.b - beat.a));
  const e = p * p * (3 - 2 * p);
  const ft = f * 0.5;

  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, beat.bgTop); bg.addColorStop(1, beat.bgBot);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const img = PLATES[beat.plate];
  if (img) {
    // Living editorial studio plate: slow push-in + horizontal parallax drift + gentle breathing
    const zoom = lerp(1.055, 1.125, e);
    const tx = lerp(-24, 24, e) + Math.sin(ft * 0.007) * 5;
    const ty = lerp(14, -14, e);
    const sc = Math.max(W / img.width, H / img.height) * zoom;
    const dw = img.width * sc, dh = img.height * sc;
    ctx.save();
    ctx.drawImage(img, (W - dw) / 2 + tx, (H - dh) / 2 + ty, dw, dh);
    ctx.restore();

    // Beat hue wash (soft-light) so each set carries the beat's accent temperature
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = beat.accent + '26';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  } else {
    ctx.save();
    const px = lerp(-30, 30, e), py = lerp(12, -12, e);
    ctx.translate(px, py);
    ctx.strokeStyle = 'rgba(15,23,42,0.040)';
    ctx.lineWidth = 2;
    for (let x = -120; x <= W + 160; x += 96) {
      ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, H + 40); ctx.stroke();
    }
    ctx.restore();
  }

  // Top scrim for header + headline legibility over the photo set
  const sc = ctx.createLinearGradient(0, 0, 0, 580);
  sc.addColorStop(0, beat.scrim);
  sc.addColorStop(0.58, beat.scrimSoft);
  sc.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sc; ctx.fillRect(0, 0, W, 580);

  // Soft halo behind Noellyne so she pops cleanly off the studio plate
  const halo = ctx.createRadialGradient(540, 1130, 60, 540, 1130, 560);
  halo.addColorStop(0, 'rgba(255,255,255,0.52)');
  halo.addColorStop(0.55, 'rgba(255,255,255,0.24)');
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 560, W, 1120);

  // Soft diagonal light sweep
  ctx.save();
  const swX = lerp(-420, W + 420, e);
  const sw = ctx.createLinearGradient(swX - 240, 0, swX + 240, 420);
  sw.addColorStop(0, 'rgba(255,255,255,0)');
  sw.addColorStop(0.5, 'rgba(255,255,255,0.20)');
  sw.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sw; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Gentle ambient dust motes
  ctx.save();
  for (let i = 0; i < 20; i++) {
    const x0 = hash(i * 19 + 3) * W;
    const sp = 0.6 + hash(i * 31 + 7) * 1.1;
    const y = (H + 80 - ((ft * sp * 1.3 + hash(i * 47 + 11) * H) % (H + 160)));
    const x = x0 + Math.sin(ft * 0.02 + i) * 14;
    const r = 2 + hash(i * 53 + 2) * 4;
    ctx.globalAlpha = 0.13 * (0.4 + 0.6 * Math.sin(ft * 0.035 + i));
    ctx.fillStyle = i % 3 === 0 ? beat.accent : '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Soft studio vignette
  const vig = ctx.createRadialGradient(W / 2, H * 0.48, W * 0.36, W / 2, H * 0.48, H * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(15,23,42,0.13)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

function fitSize(text, fontFn, base, min, maxW) {
  let s = base;
  ctx.save();
  while (s > min) { ctx.font = fontFn(s); if (ctx.measureText(text).width <= maxW) break; s -= 2; }
  ctx.restore();
  return s;
}

function drawEditorialChrome(beat, f) {
  const lf = f - beat.a;
  const enterH = smooth(0, 12, lf);
  const enterSub = smooth(5, 18, lf);

  // Header: left mark + wordmark, centered series pill, right beat tag (all inside x <= 960)
  ctx.save();
  if (ASSETS.mark) {
    const lh = 34, lw = ASSETS.mark.width * (lh / ASSETS.mark.height);
    ctx.drawImage(ASSETS.mark, 80, 92, lw, lh);
  }
  ctx.font = '700 20px AltraMono, monospace';
  ctx.fillStyle = beat.muted;
  ctx.textAlign = 'left';
  ctx.fillText('ALTRAWARE TECHNOLOGY', 126, 117);
  ctx.textAlign = 'right';
  ctx.fillStyle = beat.accent;
  ctx.fillText(`${beat.num}  •  ${beat.tag}`, 960, 117);
  ctx.restore();

  ctx.save();
  pillC(ctx, 'SIRI ZA TECH TZ · #01', 540, 91, {
    font: '700 16px "JetBrains Mono", monospace', bg: beat.ink, fg: C.lime, dot: true, h: 40, padX: 20, r: 20,
  });
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(80, 144); ctx.lineTo(960, 144); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.textBaseline = 'alphabetic';
  const h1s = fitSize(beat.h1, (s) => `800 ${s}px AltraSans, sans-serif`, 66, 44, 880);
  const h2s = fitSize(beat.h2, (s) => `italic 700 ${s}px AltraSerif, Georgia, serif`, 72, 44, 880);
  ctx.globalAlpha = enterH;
  ctx.font = `800 ${h1s}px AltraSans, sans-serif`;
  ctx.fillStyle = beat.ink;
  ctx.textAlign = 'left';
  ctx.fillText(beat.h1, 80, 240 + (1 - enterH) * 18);
  ctx.globalAlpha = enterSub;
  ctx.font = `italic 700 ${h2s}px AltraSerif, Georgia, serif`;
  ctx.fillStyle = beat.accent;
  ctx.fillText(beat.h2, 80, 326 + (1 - enterSub) * 18);
  ctx.restore();

  // Consistent Artifact Band (x: 80..960, y: 388..918)
  ctx.save();
  ctx.shadowColor = 'rgba(15,23,42,0.14)';
  ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.fillStyle = beat.cardBg;
  ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 30); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = beat.cardBorder; ctx.lineWidth = 2; ctx.stroke();

  ctx.save();
  ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 30); ctx.clip();
  if (beat.id !== 'outro') {
    const stageBg = ctx.createRadialGradient(540, BY + BH * 0.52, 40, 540, BY + BH * 0.52, 470);
    stageBg.addColorStop(0, beat.accent + '12');
    stageBg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = stageBg; ctx.fillRect(BX, BY, BW, BH);
  }

  const lt = lf / FPS;
  const env = {
    lt, f, beat, assets: ASSETS,
    at: (lid, word, o = {}) => wabs(lid, word, o.end) + (o.off || 0) - beat.from,
  };
  if (ART[beat.id]) ART[beat.id](ctx, env);
  ctx.restore();

  // Engineering corner brackets & subtle scale ticks (right bracket pinned at x=960)
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const bk = 22;
  for (const [cx0, cy0, dx, dy] of [
    [BX - 8, BY - 8, 1, 1], [BX + BW, BY - 8, -1, 1],
    [BX - 8, BY + BH + 8, 1, -1], [BX + BW, BY + BH + 8, -1, -1],
  ]) {
    ctx.beginPath(); ctx.moveTo(cx0 + dx * bk, cy0); ctx.lineTo(cx0, cy0); ctx.lineTo(cx0, cy0 + dy * bk); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(15,23,42,0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 24; i++) {
    const tx = BX + 44 + (i / 24) * (BW - 88);
    ctx.beginPath(); ctx.moveTo(tx, BY + 8); ctx.lineTo(tx, BY + 8 + (i % 6 === 0 ? 10 : 5)); ctx.stroke();
  }
  ctx.restore();
}

function drawCaptionPill(f) {
  const cap = CAPTIONS.find((c) => f >= c.a && f <= c.b);
  if (!cap) return;
  const alpha = smooth(cap.a, cap.a + 4, f) * (1 - smooth(cap.b - 3, cap.b, f) * 0.35);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.font = '700 34px AltraSans, sans-serif';

  const words = cap.text.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 760 && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);

  const lineH = 44;
  const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pillW = Math.min(840, maxW + 76);
  const pillH = lines.length * lineH + 34;
  const px = (W - pillW) / 2, py = CAP_BOTTOM - pillH;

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
  const beat = BEATS.find((b) => f >= b.a && f <= b.b) || BEATS[BEATS.length - 1];
  drawStudioSet(beat, f);
  drawEditorialChrome(beat, f);
  HOST.drawDeskBack(beat);
  HOST.drawNoellyne(f);
  HOST.drawDeskFront(beat, f);
  drawCaptionPill(f);
};

init().catch((err) => { console.error(err); window.err = String(err); });
