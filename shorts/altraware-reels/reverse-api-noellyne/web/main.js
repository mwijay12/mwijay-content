// Altraware Technology — "Reverse API Engineering" (84.2s Editorial 3D Reel with Noellyne + cast)
// 5 dev tips for finding a hidden API — distinct Flow studio plates per beat (slow push + parallax drift)
// + scrim for legibility, rock-steady broadcast presenter poise behind the desk, 3D artifact band per beat with cast, measured captions.
import { create3DStage } from './scene3d.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const glCanvas = document.getElementById('gl3d');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

const BEATS = [
  {
    id: 'hook', num: '00', tag: 'UTANGULIZI', a: 0, b: 308,
    plate: 'set_hook',
    dark: true, bgTop: '#0a1024', bgBot: '#131c33', accent: '#f59e0b',
    ink: '#f8fafc', muted: '#a3b3cc', scrim: 'rgba(10, 16, 36, 0.90)', scrimSoft: 'rgba(10, 16, 36, 0.55)',
    cardBg: 'rgba(9, 14, 32, 0.74)', cardBorder: 'rgba(245, 158, 11, 0.42)',
    deskTop: '#1e2a47', deskFront: '#141d33', deskBot: '#0a1024', deskLip: '#f59e0b',
    h1: 'Reverse API engineering,', h2: 'hatua tano za API.',
  },
  {
    id: 'network', num: '01 / 05', tag: 'DEVTOOLS', a: 309, b: 738,
    plate: 'set_tip1',
    dark: false, bgTop: '#f3f8ff', bgBot: '#dbe9fb', accent: '#2563eb',
    ink: '#0e1a3a', muted: '#46587e', scrim: 'rgba(245, 249, 255, 0.95)', scrimSoft: 'rgba(245, 249, 255, 0.66)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(37, 99, 235, 0.24)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#2563eb',
    h1: 'Moja: fungua DevTools', h2: 'tab Network → Reload.',
  },
  {
    id: 'curl', num: '02 / 05', tag: 'cURL', a: 739, b: 1155,
    plate: 'set_tip2',
    dark: false, bgTop: '#fdf9f0', bgBot: '#f3e7cd', accent: '#b45309',
    ink: '#3b2208', muted: '#7a5a33', scrim: 'rgba(253, 250, 243, 0.95)', scrimSoft: 'rgba(253, 250, 243, 0.66)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(180, 83, 9, 0.26)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#b45309',
    h1: 'Mbili: Copy as cURL', h2: 'jibu halisi la JSON.',
  },
  {
    id: 'mitm', num: '03 / 05', tag: 'MITMPROXY', a: 1156, b: 1459,
    plate: 'set_tip3',
    dark: false, bgTop: '#f4faf8', bgBot: '#d9efe8', accent: '#0f766e',
    ink: '#0b2b27', muted: '#45635e', scrim: 'rgba(246, 251, 249, 0.95)', scrimSoft: 'rgba(246, 251, 249, 0.66)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(15, 118, 110, 0.24)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#0f766e',
    h1: 'Tatu: ni app ya simu?', h2: 'Tumia mitmproxy.',
  },
  {
    id: 'bundle', num: '04 / 05', tag: 'BUNDLE', a: 1460, b: 1782,
    plate: 'set_tip4',
    dark: false, bgTop: '#f9f7fd', bgBot: '#e6ddf6', accent: '#7c3aed',
    ink: '#22103f', muted: '#5a4a78', scrim: 'rgba(250, 248, 253, 0.95)', scrimSoft: 'rgba(250, 248, 253, 0.66)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(124, 58, 237, 0.24)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#7c3aed',
    h1: 'Nne: tafuta kwenye bundle', h2: 'fetch na api/v1.',
  },
  {
    id: 'rules', num: '05 / 05', tag: 'SHERIA', a: 1783, b: 2151,
    plate: 'set_tip5',
    dark: false, bgTop: '#fdf6f7', bgBot: '#f8dfe3', accent: '#be123c',
    ink: '#3f0d1a', muted: '#7a4a55', scrim: 'rgba(253, 247, 248, 0.95)', scrimSoft: 'rgba(253, 247, 248, 0.66)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(190, 18, 60, 0.24)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#be123c',
    h1: 'Tano: heshimu sheria', h2: 'na mipaka ya API.',
  },
  {
    id: 'pitch', num: '06', tag: 'SULUHISHO', a: 2152, b: 2417,
    plate: 'set_pitch',
    dark: false, bgTop: '#f8f8fb', bgBot: '#e2e6f2', accent: '#1d4ed8',
    ink: '#0f1c3f', muted: '#4d5876', scrim: 'rgba(248, 249, 252, 0.94)', scrimSoft: 'rgba(248, 249, 252, 0.64)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(29, 78, 216, 0.24)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#1d4ed8',
    h1: 'Altraware Technology,', h2: 'API, tovuti na app.',
  },
  {
    id: 'cta', num: '07', tag: 'ANZA SASA', a: 2418, b: 2524,
    plate: 'set_cta',
    dark: false, bgTop: '#f7faf6', bgBot: '#e0f0e6', accent: '#059669',
    ink: '#0b2b20', muted: '#456358', scrim: 'rgba(248, 251, 247, 0.94)', scrimSoft: 'rgba(248, 251, 247, 0.62)',
    cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(5, 150, 105, 0.26)',
    deskTop: '#ece5d8', deskFront: '#dbd2c1', deskBot: '#c2b7a3', deskLip: '#059669',
    h1: 'Comment API chini,', h2: 'checklist ya hatua 5!',
  },
];

// 21 SEMANTICALLY MATCHED POSE BEATS — zero consecutive repeats, head locked to one spot.
const POSE_BEATS = [
  { f: 0,    pose: 'phone',    style: 'none',   cx: 540, w: 620 }, // "Tovuti hii inaita API gani?"
  { f: 82,   pose: 'wave',     style: 'accent', cx: 548, w: 618 }, // "Karibu kwenye reverse API engineering..."
  { f: 309,  pose: 'tablet',   style: 'none',   cx: 540, w: 620 }, // "Moja: fungua DevTools."
  { f: 440,  pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "chagua tab ya Network, kisha bonyeza Reload."
  { f: 640,  pose: 'ok',       style: 'none',   cx: 540, w: 620 }, // "jina, njia, na status code."
  { f: 739,  pose: 'tablet',   style: 'none',   cx: 540, w: 620 }, // "Mbili: chagua request moja..."
  { f: 846,  pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "kisha Copy as cURL."
  { f: 1000, pose: 'thumbsup', style: 'none',   cx: 540, w: 620 }, // "Ibandike kwenye terminal au Postman..."
  { f: 1156, pose: 'tablet',   style: 'none',   cx: 540, w: 620 }, // "Tatu: ni app ya simu?"
  { f: 1230, pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "Tumia mitmproxy. Weka certificate yake kwenye simu..."
  { f: 1370, pose: 'phone',    style: 'none',   cx: 540, w: 620 }, // "kisha fungua app — unaona kila request ya HTTPS..."
  { f: 1460, pose: 'tablet',   style: 'none',   cx: 540, w: 620 }, // "Nne: tafuta kwenye JavaScript."
  { f: 1535, pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "Fungua DevTools, search fetch au api/v1..."
  { f: 1690, pose: 'thumbsup', style: 'none',   cx: 540, w: 620 }, // "endpoints na keys zilizofichwa zinaonekana haraka."
  { f: 1783, pose: 'tablet',   style: 'none',   cx: 540, w: 620 }, // "Tano: heshimu sheria."
  { f: 1855, pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "Soma Terms of Service..."
  { f: 2000, pose: 'ok',       style: 'none',   cx: 540, w: 620 }, // "Kwa mazoezi, tumia API za bure..."
  { f: 2152, pose: 'cheer',    style: 'none',   cx: 540, w: 626 }, // "Altraware Technology tunakujengea API,"
  { f: 2265, pose: 'ok',       style: 'none',   cx: 540, w: 620 }, // "tovuti na app — salama..."
  { f: 2418, pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "Comment API chini —"
  { f: 2475, pose: 'cheer',    style: 'none',   cx: 540, w: 626 }, // "nitakutumia checklist ya hatua tano!"
];

// Synced to measured silence pauses of voice.mp3 (84.16s / 2525 frames)
const CAPTIONS = [
  { a: 0,    b: 60,   text: 'Tovuti hii inaita API gani?' },
  { a: 78,   b: 151,  text: 'Karibu kwenye reverse API engineering —' },
  { a: 156,  b: 292,  text: 'hatua tano za kugundua API iliyofichwa nyuma ya app au tovuti yoyote.' },
  { a: 309,  b: 368,  text: 'Moja: fungua DevTools.' },
  { a: 377,  b: 512,  text: 'Bonyeza F12, chagua tab ya Network, kisha bonyeza Reload.' },
  { a: 517,  b: 647,  text: 'Kila request ambayo tovuti inatuma kwa seva inaonekana hapa —' },
  { a: 651,  b: 718,  text: 'jina, njia, na status code.' },
  { a: 739,  b: 886,  text: 'Mbili: chagua request moja, bonyeza Copy, kisha Copy as cURL.' },
  { a: 893,  b: 1064, text: 'Ibandike kwenye terminal au Postman — unapata jibu halisi la JSON,' },
  { a: 1085, b: 1140, text: 'bila kubashiri.' },
  { a: 1156, b: 1212, text: 'Tatu: ni app ya simu?' },
  { a: 1224, b: 1309, text: 'Tumia mitmproxy. Weka certificate yake kwenye simu,' },
  { a: 1316, b: 1440, text: 'kisha fungua app — unaona kila request ya HTTPS, hata ile iliyofichwa.' },
  { a: 1460, b: 1521, text: 'Nne: tafuta kwenye JavaScript.' },
  { a: 1533, b: 1565, text: 'Fungua DevTools,' },
  { a: 1573, b: 1634, text: 'search fetch au api/v1 kwenye bundle —' },
  { a: 1639, b: 1762, text: 'endpoints na keys zilizofichwa zinaonekana haraka.' },
  { a: 1783, b: 1842, text: 'Tano: heshimu sheria.' },
  { a: 1845, b: 1893, text: 'Soma Terms of Service,' },
  { a: 1895, b: 1983, text: 'usivuke rate limit, na usiibe key ya mtu.' },
  { a: 1993, b: 2129, text: 'Kwa mazoezi, tumia API za bure kwenye repo ya public-apis.' },
  { a: 2152, b: 2234, text: 'Altraware Technology tunakujengea API,' },
  { a: 2240, b: 2282, text: 'tovuti na app — salama,' },
  { a: 2291, b: 2402, text: 'zenye nyaraka kamili, na tayari kwa wateja wako.' },
  { a: 2418, b: 2455, text: 'Comment API chini —' },
  { a: 2457, b: 2524, text: 'nitakutumia checklist ya hatua tano!' },
];

let RIG = null, LIPSYNC = null, STAGE3D = null, LOGO = null;
const IMGS = {};
const PLATES = {};
const PLATE_KEYS = ['set_hook', 'set_tip1', 'set_tip2', 'set_tip3', 'set_tip4', 'set_tip5', 'set_pitch', 'set_cta'];
const PROOFS = {};
const PROOF_KEYS = ['network', 'curl', 'mitm', 'bundle', 'rules'];
const hostCanvas = document.createElement('canvas');
hostCanvas.width = 939; hostCanvas.height = 1136;
const hostCtx = hostCanvas.getContext('2d');

const loadImage = (src) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`Load failed: ${src}`)); i.src = src;
});

async function init() {
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('800 66px AltraSans'),
    document.fonts.load('italic 700 72px AltraSerif'),
    document.fonts.load('700 22px AltraMono'),
  ]).catch(() => {});
  const [rigR, lsR, logoImg, siteHome, siteMobile, castAmina, castJuma, castBaraka] = await Promise.all([
    fetch('./assets/noellyne/host-rig.json').then((r) => r.json()),
    fetch('./lipsync.json').then((r) => r.json()),
    loadImage('./assets/noellyne/altraware.png'),
    loadImage('./assets/img/site_home.png'),
    loadImage('./assets/img/site_mobile.png'),
    loadImage('./assets/img/cast_amina.png'),
    loadImage('./assets/img/cast_juma.png'),
    loadImage('./assets/img/cast_baraka.png'),
  ]);
  RIG = rigR; LIPSYNC = lsR; LOGO = logoImg;

  const usedPoses = [...new Set(POSE_BEATS.map((p) => p.pose))];
  const jobs = [];
  for (const p of usedPoses) {
    const pd = RIG.poses[p];
    const files = [pd.base.file, pd.lids.file, pd.ai.closed.file, pd.ai.mid.file, pd.ai.open.file];
    if (pd.hand && pd.hand.file) files.push(pd.hand.file);
    for (const fn of files) {
      if (fn && !IMGS[fn]) jobs.push(loadImage(`./assets/noellyne/${fn}`).then((img) => { IMGS[fn] = img; }));
    }
  }
  for (const k of PLATE_KEYS) {
    jobs.push(loadImage(`./assets/flow/${k}.jpg`).then((img) => { PLATES[k] = img; }));
  }
  for (const k of PROOF_KEYS) {
    jobs.push(loadImage(`./assets/proof/proof_${k}.jpg`).then((img) => { PROOFS[k] = img; }));
  }
  await Promise.all(jobs);
  STAGE3D = await create3DStage(glCanvas, LOGO, siteHome, siteMobile, { amina: castAmina, juma: castJuma, baraka: castBaraka }, PROOFS);
  window.ready = true;
}

function drawStudioSet(beat, f) {
  const lf = f - beat.a;
  const p = clamp(lf / Math.max(1, beat.b - beat.a));
  const e = p * p * (3 - 2 * p);

  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, beat.bgTop); bg.addColorStop(1, beat.bgBot);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const img = PLATES[beat.plate];
  if (img) {
    // Living editorial studio plate: slow push-in + horizontal parallax drift + gentle breathing
    const zoom = lerp(1.055, 1.125, e);
    const tx = lerp(-24, 24, e) + Math.sin(f * 0.007) * 5;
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
  halo.addColorStop(0, `rgba(255,255,255,${beat.dark ? 0.28 : 0.52})`);
  halo.addColorStop(0.55, `rgba(255,255,255,${beat.dark ? 0.12 : 0.24})`);
  halo.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 560, W, 1120);

  // Soft diagonal light sweep
  ctx.save();
  const swX = lerp(-420, W + 420, e);
  const sw = ctx.createLinearGradient(swX - 240, 0, swX + 240, 420);
  sw.addColorStop(0, 'rgba(255,255,255,0)');
  sw.addColorStop(0.5, beat.dark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.20)');
  sw.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sw; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Gentle ambient dust motes
  ctx.save();
  for (let i = 0; i < 20; i++) {
    const x0 = hash(i * 19 + 3) * W;
    const sp = 0.6 + hash(i * 31 + 7) * 1.1;
    const y = (H + 80 - ((f * sp * 1.3 + hash(i * 47 + 11) * H) % (H + 160)));
    const x = x0 + Math.sin(f * 0.02 + i) * 14;
    const r = 2 + hash(i * 53 + 2) * 4;
    ctx.globalAlpha = 0.13 * (0.4 + 0.6 * Math.sin(f * 0.035 + i));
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

function drawEditorialChrome(beat, f) {
  const lf = f - beat.a;
  const enterH = smooth(0, 12, lf);
  const enterSub = smooth(5, 18, lf);

  ctx.save();
  if (LOGO) {
    const lh = 34, lw = LOGO.width * (lh / LOGO.height);
    if (beat.dark) {
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath(); ctx.roundRect(70, 87, lw + 16, lh + 12, 9); ctx.fill();
    }
    ctx.drawImage(LOGO, 78, 93, lw, lh);
  }
  ctx.font = '700 22px AltraMono, monospace';
  ctx.fillStyle = beat.muted;
  ctx.textAlign = 'left';
  ctx.fillText('ALTRAWARE TECHNOLOGY', 124, 117);
  ctx.textAlign = 'right';
  ctx.fillStyle = beat.accent;
  ctx.font = '700 21px AltraMono, monospace';
  ctx.fillText(`${beat.num}  •  ${beat.tag}`, W - 78, 117);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(78, 144); ctx.lineTo(W - 78, 144); ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = enterH;
  ctx.font = '800 66px AltraSans, sans-serif';
  ctx.fillStyle = beat.ink;
  ctx.textAlign = 'left';
  ctx.fillText(beat.h1, 78, 240 + (1 - enterH) * 18, W - 156);
  ctx.globalAlpha = enterSub;
  ctx.font = 'italic 700 72px AltraSerif, Georgia, serif';
  ctx.fillStyle = beat.accent;
  ctx.fillText(beat.h2, 78, 326 + (1 - enterSub) * 18, W - 156);
  ctx.restore();

  // Consistent Artifact Band (x: 64..1016, y: 388..918)
  const bx = 64, by = 388, bw = 952, bh = 530;
  ctx.save();
  ctx.shadowColor = 'rgba(15,23,42,0.14)';
  ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.fillStyle = beat.cardBg;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 30); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = beat.cardBorder; ctx.lineWidth = 2; ctx.stroke();

  const stageBg = ctx.createRadialGradient(W / 2, by + bh * 0.52, 40, W / 2, by + bh * 0.52, 470);
  stageBg.addColorStop(0, beat.accent + '12');
  stageBg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 30); ctx.clip();
  ctx.fillStyle = stageBg; ctx.fillRect(bx, by, bw, bh);
  ctx.drawImage(glCanvas, bx - 4, by - 5, bw + 8, bh + 10);
  ctx.restore();

  // Engineering corner brackets & subtle scale ticks
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const bk = 22;
  for (const [cx0, cy0, dx, dy] of [
    [bx - 8, by - 8, 1, 1], [bx + bw + 8, by - 8, -1, 1],
    [bx - 8, by + bh + 8, 1, -1], [bx + bw + 8, by + bh + 8, -1, -1],
  ]) {
    ctx.beginPath(); ctx.moveTo(cx0 + dx * bk, cy0); ctx.lineTo(cx0, cy0); ctx.lineTo(cx0, cy0 + dy * bk); ctx.stroke();
  }
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 24; i++) {
    const tx = bx + 44 + (i / 24) * (bw - 88);
    ctx.beginPath(); ctx.moveTo(tx, by + 8); ctx.lineTo(tx, by + 8 + (i % 6 === 0 ? 10 : 5)); ctx.stroke();
  }
  ctx.restore();
}

const SURFACE_Y = 1546;

function drawDeskBack(beat) {
  ctx.save();
  const kl = ctx.createRadialGradient(540, 1150, 30, 540, 1150, 380);
  kl.addColorStop(0, beat.accent + '20');
  kl.addColorStop(0.55, beat.accent + '08');
  kl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = kl; ctx.fillRect(100, 760, 880, 720);
  ctx.restore();

  ctx.save();
  const topGrad = ctx.createLinearGradient(0, SURFACE_Y - 56, 0, SURFACE_Y + 6);
  topGrad.addColorStop(0, beat.deskTop); topGrad.addColorStop(1, beat.deskFront);
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, SURFACE_Y - 38, W, 44);
  ctx.restore();
}

function renderSinglePoseToHostCanvas(poseName, mouth, blink, armDeg) {
  const pd = RIG.poses[poseName] || RIG.poses.desk;
  hostCtx.clearRect(0, 0, 939, 1136);
  hostCtx.drawImage(IMGS[pd.base.file], 0, 0);

  if (pd.hand && pd.hand.file && IMGS[pd.hand.file]) {
    const h = pd.hand;
    const px = h.x + h.pivot[0], py = h.y + h.pivot[1];
    hostCtx.save();
    hostCtx.translate(px, py);
    hostCtx.rotate((armDeg * Math.PI) / 180);
    hostCtx.drawImage(IMGS[h.file], -h.pivot[0], -h.pivot[1]);
    hostCtx.restore();
  }

  const mp = pd.ai[mouth || 'closed'];
  if (mp && IMGS[mp.file]) {
    hostCtx.save();
    hostCtx.globalCompositeOperation = 'source-atop';
    hostCtx.drawImage(IMGS[mp.file], mp.cx - mp.w / 2, mp.cy - mp.h / 2, mp.w, mp.h);
    hostCtx.restore();
  }

  if (blink && IMGS[pd.lids.file]) {
    hostCtx.save();
    hostCtx.globalCompositeOperation = 'source-atop';
    hostCtx.drawImage(IMGS[pd.lids.file], pd.lids.x, pd.lids.y);
    hostCtx.restore();
  }
}

function armAngleFor(style, dt) {
  if (style === 'accent') {
    return -6 + Math.sin(smooth(0, 28, dt) * Math.PI) * 11;
  }
  if (style === 'point') {
    return lerp(-10, -2, smooth(0, 18, dt)) + Math.sin(dt * 0.08) * 3.0;
  }
  return 0;
}

function drawNoellyne(f) {
  let idx = 0;
  for (let i = 0; i < POSE_BEATS.length; i++) if (f >= POSE_BEATS[i].f) idx = i;
  const cur = POSE_BEATS[idx];
  const prev = idx > 0 ? POSE_BEATS[idx - 1] : null;
  const dt = f - cur.f;

  const ls = (LIPSYNC && LIPSYNC.frames && LIPSYNC.frames[Math.min(f, LIPSYNC.frames.length - 1)]) || { m: 'closed', e: 0 };
  const blink = (f % 78) >= 72 && (f % 78) <= 75;

  // ROCK-STEADY BROADCAST PRESENTER POISE — only the mouth moves with speech
  const calmBreathY = Math.sin(f * 0.032) * 1.8;
  const drawW = cur.w;
  const drawH = drawW * (1136 / 939);
  const baseX = cur.cx;
  const baseY = 896 + calmBreathY;

  // Buttery 7-frame opacity crossfade between poses
  const xfade = prev ? smooth(0, 7, dt) : 1.0;

  ctx.save();
  if (prev && xfade < 1.0) {
    const prevW = prev.w, prevH = prevW * (1136 / 939);
    renderSinglePoseToHostCanvas(prev.pose, ls.m, blink, armAngleFor(prev.style, f - prev.f));
    ctx.save();
    ctx.globalAlpha = 1.0 - xfade;
    ctx.drawImage(hostCanvas, prev.cx - prevW / 2, baseY, prevW, prevH);
    ctx.restore();
  }

  renderSinglePoseToHostCanvas(cur.pose, ls.m, blink, armAngleFor(cur.style, dt));
  ctx.save();
  ctx.globalAlpha = xfade;
  ctx.drawImage(hostCanvas, baseX - drawW / 2, baseY, drawW, drawH);
  ctx.restore();
  ctx.restore();
}

function drawDeskFront(beat, f) {
  const lf = f - beat.a;
  const p = clamp(lf / Math.max(1, beat.b - beat.a));

  ctx.save();
  const sh = ctx.createLinearGradient(0, SURFACE_Y - 22, 0, SURFACE_Y + 6);
  sh.addColorStop(0, 'rgba(15,23,42,0)'); sh.addColorStop(1, 'rgba(15,23,42,0.18)');
  ctx.fillStyle = sh; ctx.fillRect(0, SURFACE_Y - 22, W, 28);

  const apron = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  apron.addColorStop(0, beat.deskTop); apron.addColorStop(0.22, beat.deskFront); apron.addColorStop(1, beat.deskBot || '#cbd5e1');
  ctx.fillStyle = apron; ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(0, SURFACE_Y, W, 3);

  const pulseX = lerp(-160, W + 160, (p * 1.35) % 1);
  const pulse = ctx.createLinearGradient(pulseX - 180, 0, pulseX + 180, 0);
  pulse.addColorStop(0, beat.deskLip + '00'); pulse.addColorStop(0.5, beat.deskLip + 'ee'); pulse.addColorStop(1, beat.deskLip + '00');
  ctx.fillStyle = pulse; ctx.fillRect(0, SURFACE_Y - 1, W, 5);

  // Pinned paper-cutout note on far-left desk corner (clear of caption pill)
  ctx.save();
  ctx.translate(92, SURFACE_Y + 24); ctx.rotate(-0.09); ctx.scale(0.76, 0.76);
  ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(-62, -32); ctx.lineTo(62, -32); ctx.lineTo(62, 34);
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
    if (ctx.measureText(test).width > 820 && cur) { lines.push(cur); cur = w; }
    else cur = test;
  }
  if (cur) lines.push(cur);

  const lineH = 44;
  const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pillW = Math.min(920, maxW + 76);
  const pillH = lines.length * lineH + 34;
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
  const beat = BEATS.find((b) => f >= b.a && f <= b.b) || BEATS[BEATS.length - 1];
  STAGE3D.render3D(f);
  drawStudioSet(beat, f);
  drawEditorialChrome(beat, f);
  drawDeskBack(beat);
  drawNoellyne(f);
  drawDeskFront(beat, f);
  drawCaptionPill(f);
};

init().catch((err) => { console.error(err); window.err = String(err); });
