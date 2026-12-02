// Altraware Technology Marketing Reel v2 — Official Track B Editorial Studio + Zack D. 3D Product Depth
// Combines authentic Altraware Editorial Design Grammar (Shule Altra / Faida POS / noellyne-character-reels)
// with real Three.js PBR 3D product renders inside the Artifact Band (y: 416..956) and 8-pose animated Noellyne!
import { create3DStage } from './scene3d.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const glCanvas = document.getElementById('gl3d');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// ============================================================================
// 6 EDITORIAL STUDIO BEATS (Distinct lighting/color moods, synced to Gemini 3.8 voice!)
// ============================================================================
const BEATS = [
  {
    id: 'daftari', num: '01 / 06', tag: 'TATIZO LA DUKA', a: 0, b: 145,
    dark: false, bgTop: '#fdfaf4', bgBot: '#eadcc6', accent: '#d97706', accent2: '#b91c1c',
    ink: '#171717', muted: '#57534e', cardBg: 'rgba(255, 255, 255, 0.78)', cardBorder: 'rgba(180, 140, 90, 0.28)',
    deskTop: '#3c2a21', deskFront: '#1e1510', deskLip: '#f59e0b',
    h1: 'Mauzo kwenye daftari,', h2: 'hesabu haieleweki?',
  },
  {
    id: 'mpesa_stoo', num: '02 / 06', tag: 'M-PESA & STOO', a: 146, b: 304,
    dark: true, bgTop: '#16111e', bgBot: '#2d1626', accent: '#f43f5e', accent2: '#fbbf24',
    ink: '#f8fafc', muted: '#cbd5e1', cardBg: 'rgba(22, 16, 32, 0.72)', cardBorder: 'rgba(244, 63, 94, 0.34)',
    deskTop: '#1f172a', deskFront: '#0f0b16', deskLip: '#f43f5e',
    h1: 'Uhakiki wa M-Pesa,', h2: 'na stoo inapotea.',
  },
  {
    id: 'altraware', num: '03 / 06', tag: 'ALTRAWARE TECH', a: 305, b: 391,
    dark: true, bgTop: '#061126', bgBot: '#0f2854', accent: '#38bdf8', accent2: '#fbbf24',
    ink: '#ffffff', muted: '#93c5fd', cardBg: 'rgba(10, 26, 56, 0.68)', cardBorder: 'rgba(56, 189, 248, 0.38)',
    deskTop: '#112240', deskFront: '#071021', deskLip: '#38bdf8',
    h1: 'Altraware Technology', h2: 'tupo hapa.',
  },
  {
    id: 'faida_pos', num: '04 / 06', tag: 'FAIDA POS', a: 392, b: 522,
    dark: false, bgTop: '#f6f9fd', bgBot: '#dce8f8', accent: '#0284c7', accent2: '#059669',
    ink: '#0f172a', muted: '#475569', cardBg: 'rgba(255, 255, 255, 0.86)', cardBorder: 'rgba(2, 132, 199, 0.25)',
    deskTop: '#1e293b', deskFront: '#0f172a', deskLip: '#10b981',
    h1: 'Faida POS ya kisasa,', h2: 'hata bila internet.',
  },
  {
    id: 'systems_web', num: '05 / 06', tag: 'MIFUMO & TOVUTI', a: 523, b: 654,
    dark: true, bgTop: '#0b1120', bgBot: '#1b2645', accent: '#818cf8', accent2: '#38bdf8',
    ink: '#f8fafc', muted: '#cbd5e1', cardBg: 'rgba(15, 23, 42, 0.72)', cardBorder: 'rgba(129, 140, 248, 0.35)',
    deskTop: '#172036', deskFront: '#0a0f1d', deskLip: '#818cf8',
    h1: 'Mifumo ya biashara', h2: 'na tovuti za kisasa.',
  },
  {
    id: 'cta', num: '06 / 06', tag: 'ANZA LEO', a: 655, b: 784,
    dark: true, bgTop: '#051a17', bgBot: '#0d3b32', accent: '#34d399', accent2: '#fbbf24',
    ink: '#ffffff', muted: '#a7f3d0', cardBg: 'rgba(6, 36, 31, 0.70)', cardBorder: 'rgba(52, 211, 153, 0.42)',
    deskTop: '#0c2924', deskFront: '#051512', deskLip: '#34d399',
    h1: 'Biashara imara,', h2: 'Comment ALTRAWARE!',
  },
];

// ============================================================================
// 14-BEAT NOELLYNE POSE CHOREOGRAPHY — SEMANTICALLY MATCHED, ZERO CONSECUTIVE REPEATS!
// ============================================================================
const POSE_BEATS = [
  { f: 0,   pose: 'wave',     style: 'wave',    cx: 560, w: 620 }, // "Bado unaandika..." (warm greeting wave!)
  { f: 46,  pose: 'point',    style: 'aim',     cx: 565, w: 612 }, // "...mauzo ya duka lako kwenye daftari," (points at 3D Daftari!)
  { f: 84,  pose: 'desk',     style: 'none',    cx: 545, w: 618 }, // "halafu jioni hesabu haieleweki?" (puzzled questioning lean!)
  { f: 146, pose: 'phone',    style: 'none',    cx: 555, w: 625 }, // "Mteja anatuma M-Pesa, unahangaika kuhakiki," (holding phone!)
  { f: 244, pose: 'pray',     style: 'none',    cx: 540, w: 620 }, // "na stoo inapotea bila kujua!" (stressed/pleading hands!)
  { f: 305, pose: 'cheer',    style: 'none',    cx: 540, w: 632 }, // "Ndiyo maana Altraware Technology..." (hero reveal!)
  { f: 354, pose: 'wave',     style: 'present', cx: 558, w: 622 }, // "...tupo hapa." (open-palm warm studio welcome!)
  { f: 392, pose: 'point',    style: 'point',   cx: 565, w: 612 }, // "Tunakujengea Faida POS..." (pointing up at 3D POS terminal!)
  { f: 458, pose: 'ok',       style: 'none',    cx: 545, w: 622 }, // "...inayofanya kazi hata bila internet," (confident OK!)
  { f: 523, pose: 'peace',    style: 'none',    cx: 545, w: 618 }, // "mifumo ya biashara," (counting systems!)
  { f: 567, pose: 'point',    style: 'aim',     cx: 565, w: 612 }, // "na tovuti za kisasa..." (pointing at 3D laptop & mobile!)
  { f: 614, pose: 'thumbsup', style: 'none',    cx: 542, w: 625 }, // "...zinazoleta wateja." (customers coming in!)
  { f: 655, pose: 'desk',     style: 'none',    cx: 545, w: 622 }, // "Biashara ya kisasa inahitaji mfumo imara." (anchor authority!)
  { f: 738, pose: 'cheer',    style: 'none',    cx: 540, w: 634 }, // "Comment ALTRAWARE leo!" (joyful CTA finale!)
];

// Synced Swanglish captions from work/phrases.json (exact Gemini 3.8 timing!)
const CAPTIONS = [
  { a: 0,   b: 79,  text: 'Bado unaandika mauzo ya duka lako kwenye daftari,' },
  { a: 82,  b: 141, text: 'halafu jioni hesabu haieleweki?' },
  { a: 150, b: 237, text: 'Mteja anatuma M-Pesa, unahangaika kuhakiki,' },
  { a: 243, b: 298, text: 'na stoo inapotea bila kujua!' },
  { a: 309, b: 390, text: 'Ndiyo maana Altraware Technology tupo hapa.' },
  { a: 393, b: 520, text: 'Tunakujengea Faida POS inayofanya kazi hata bila internet,' },
  { a: 525, b: 566, text: 'mifumo ya biashara,' },
  { a: 568, b: 647, text: 'na tovuti za kisasa zinazoleta wateja.' },
  { a: 659, b: 733, text: 'Biashara ya kisasa inahitaji mfumo imara.' },
  { a: 739, b: 785, text: 'Comment ALTRAWARE leo!' },
];

let RIG = null, LIPSYNC = null, STAGE3D = null, LOGO = null;
const IMGS = {};
const hostCanvas = document.createElement('canvas');
hostCanvas.width = 939; hostCanvas.height = 1136;
const hostCtx = hostCanvas.getContext('2d');

const loadImage = (src) => new Promise((res, rej) => {
  const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error(`Load failed: ${src}`)); i.src = src;
});

async function init() {
  await document.fonts.ready;
  const [rigR, lsR, logoImg] = await Promise.all([
    fetch('./assets/noellyne/host-rig.json').then((r) => r.json()),
    fetch('./lipsync.json').then((r) => r.json()),
    loadImage('./assets/noellyne/altraware.png'),
  ]);
  RIG = rigR;
  LIPSYNC = lsR;
  LOGO = logoImg;

  const usedPoses = ['wave', 'desk', 'phone', 'pray', 'cheer', 'point', 'peace', 'ok', 'thumbsup'];
  const jobs = [];
  for (const p of usedPoses) {
    const pd = RIG.poses[p];
    const files = [pd.base.file, pd.lids.file, pd.ai.closed.file, pd.ai.mid.file, pd.ai.open.file];
    if (pd.hand && pd.hand.file) files.push(pd.hand.file);
    for (const fn of files) {
      if (!IMGS[fn]) jobs.push(loadImage(`./assets/noellyne/${fn}`).then((img) => { IMGS[fn] = img; }));
    }
  }
  await Promise.all(jobs);
  STAGE3D = create3DStage(glCanvas, LOGO);
  window.ready = true;
}

// ============================================================================
// LAYER 1: LIVING EDITORIAL STUDIO SET (parallax ribs, light sweep, dust, key light, vignette)
// ============================================================================
function drawStudioSet(beat, f) {
  const lf = f - beat.a;
  const p = clamp(lf / Math.max(1, beat.b - beat.a));
  const e = p * p * (3 - 2 * p);

  // Base vertical studio gradient
  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, beat.bgTop);
  bg.addColorStop(1, beat.bgBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Soft architectural studio wall ribs with slow parallax drift (never static!)
  ctx.save();
  const px = lerp(-38, 38, e);
  const py = lerp(16, -16, e);
  ctx.translate(px, py);
  const ribAlpha = beat.dark ? 0.045 : 0.040;
  ctx.strokeStyle = beat.dark ? `rgba(255,255,255,${ribAlpha})` : `rgba(15,23,42,${ribAlpha})`;
  ctx.lineWidth = 2;
  for (let x = -120; x <= W + 160; x += 96) {
    ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, H + 40); ctx.stroke();
  }
  // Subtle perspective architectural ceiling/wall glow panels
  const panelGrad = ctx.createRadialGradient(W * 0.52 + px * 0.6, 540, 40, W * 0.52, 540, 620);
  panelGrad.addColorStop(0, beat.accent + (beat.dark ? '2c' : '1c'));
  panelGrad.addColorStop(1, beat.accent + '00');
  ctx.fillStyle = panelGrad;
  ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.restore();

  // Diagonal studio light sweep travelling once per beat
  ctx.save();
  const swX = lerp(-420, W + 420, e);
  const swGrad = ctx.createLinearGradient(swX - 240, 0, swX + 240, 420);
  swGrad.addColorStop(0, 'rgba(255,255,255,0)');
  swGrad.addColorStop(0.5, beat.dark ? 'rgba(255,255,255,0.065)' : 'rgba(255,255,255,0.28)');
  swGrad.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = swGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Soft rising ambient dust motes (deterministic from frame)
  ctx.save();
  for (let i = 0; i < 28; i++) {
    const x0 = hash(i * 19 + 3) * W;
    const sp = 0.7 + hash(i * 31 + 7) * 1.4;
    const y = (H + 80 - ((f * sp * 1.6 + hash(i * 47 + 11) * H) % (H + 160)));
    const x = x0 + Math.sin(f * 0.025 + i) * 18;
    const r = 2 + hash(i * 53 + 2) * 4.5;
    ctx.globalAlpha = (beat.dark ? 0.22 : 0.16) * (0.4 + 0.6 * Math.sin(f * 0.04 + i));
    ctx.fillStyle = i % 3 === 0 ? beat.accent : '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Soft studio vignette so frame has editorial corners
  const vig = ctx.createRadialGradient(W / 2, H * 0.48, W * 0.34, W / 2, H * 0.48, H * 0.76);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, beat.dark ? 'rgba(2,6,23,0.46)' : 'rgba(30,20,10,0.14)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
}

// ============================================================================
// LAYER 2: ALTRAWARE EDITORIAL HEADER + HEADLINE + ARTIFACT BAND FRAME
// ============================================================================
function drawEditorialChrome(beat, f) {
  const lf = f - beat.a;
  const enterH = smooth(0, 14, lf);
  const enterSub = smooth(6, 20, lf);

  // Top Eyebrow Bar (y = 104)
  ctx.save();
  if (LOGO) {
    const lh = 34, lw = LOGO.width * (lh / LOGO.height);
    ctx.drawImage(LOGO, 78, 92, lw, lh);
  }
  ctx.font = '700 22px AltraMono, monospace';
  ctx.fillStyle = beat.muted;
  ctx.textAlign = 'left';
  ctx.fillText('ALTRAWARE TECHNOLOGY', 124, 117);

  // Beat pill on top right
  ctx.textAlign = 'right';
  ctx.fillStyle = beat.accent;
  ctx.font = '700 21px AltraMono, monospace';
  ctx.fillText(`${beat.num}  •  ${beat.tag}`, W - 78, 117);
  ctx.restore();

  // Hairline rule under eyebrow
  ctx.save();
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(78, 144); ctx.lineTo(W - 78, 144); ctx.stroke();
  ctx.restore();

  // Editorial Headline (AltraSans bold + AltraSerif italic accent, exact Shule Altra / Faida POS look!)
  ctx.save();
  ctx.globalAlpha = enterH;
  ctx.font = '800 66px AltraSans, sans-serif';
  ctx.fillStyle = beat.ink;
  ctx.textAlign = 'left';
  ctx.fillText(beat.h1, 78, 240 + (1 - enterH) * 20, W - 156);

  ctx.globalAlpha = enterSub;
  ctx.font = 'italic 700 72px AltraSerif, Georgia, serif';
  ctx.fillStyle = beat.accent;
  ctx.fillText(beat.h2, 78, 326 + (1 - enterSub) * 20, W - 156);
  ctx.restore();

  // Consistent Artifact Band Card (x: 64..1016, y: 388..918) + Technical Corner Brackets
  const bx = 64, by = 388, bw = 952, bh = 530;
  ctx.save();
  // Soft elevated card shadow
  ctx.shadowColor = beat.dark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.12)';
  ctx.shadowBlur = 38;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = beat.cardBg;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 30); ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = beat.cardBorder;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle internal floor gradient inside the 3D stage card
  const stageBg = ctx.createRadialGradient(W / 2, by + bh * 0.52, 40, W / 2, by + bh * 0.52, 470);
  stageBg.addColorStop(0, beat.accent + (beat.dark ? '22' : '12'));
  stageBg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 30); ctx.clip();
  ctx.fillStyle = stageBg;
  ctx.fillRect(bx, by, bw, bh);

  // Composite the real Three.js PBR 3D render right into the band!
  ctx.drawImage(glCanvas, bx - 4, by - 5, bw + 8, bh + 10);
  ctx.restore();

  // Engineering corner brackets & subtle scale ticks (exact noellyne-character-reels signature!)
  ctx.strokeStyle = beat.accent;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const bk = 22;
  // Top-left & top-right & bottom-left & bottom-right corners
  for (const [cx0, cy0, dx, dy] of [
    [bx - 8, by - 8, 1, 1], [bx + bw + 8, by - 8, -1, 1],
    [bx - 8, by + bh + 8, 1, -1], [bx + bw + 8, by + bh + 8, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx0 + dx * bk, cy0); ctx.lineTo(cx0, cy0); ctx.lineTo(cx0, cy0 + dy * bk);
    ctx.stroke();
  }
  // Fine scale tick row along top edge
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.18)' : 'rgba(15,23,42,0.16)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 24; i++) {
    const tx = bx + 44 + (i / 24) * (bw - 88);
    const th = i % 6 === 0 ? 10 : 5;
    ctx.beginPath(); ctx.moveTo(tx, by + 8); ctx.lineTo(tx, by + 8 + th); ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// LAYER 3: 2-PASS STUDIO DESK + RADIAL KEY LIGHT + ENHANCED NOELLYNE ANIMATOR
// ============================================================================
const SURFACE_Y = 1448;

function drawDeskBack(beat, f) {
  // Radial key light behind Noellyne's head & shoulders so dark hoodie separates cleanly!
  ctx.save();
  ctx.globalCompositeOperation = beat.dark ? 'lighter' : 'source-over';
  const kl = ctx.createRadialGradient(540, 1150, 30, 540, 1150, 380);
  kl.addColorStop(0, beat.accent + (beat.dark ? '38' : '22'));
  kl.addColorStop(0.55, beat.accent + (beat.dark ? '12' : '08'));
  kl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = kl;
  ctx.fillRect(100, 760, 880, 720);
  ctx.restore();

  // Back edge of the studio presenter desk console (behind Noellyne's torso)
  ctx.save();
  const topGrad = ctx.createLinearGradient(0, SURFACE_Y - 56, 0, SURFACE_Y + 6);
  topGrad.addColorStop(0, beat.deskTop);
  topGrad.addColorStop(1, beat.deskFront);
  ctx.fillStyle = topGrad;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y - 38);
  ctx.lineTo(W, SURFACE_Y - 38);
  ctx.lineTo(W, SURFACE_Y + 6);
  ctx.lineTo(0, SURFACE_Y + 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderSinglePoseToHostCanvas(poseName, mouth, blink, armDeg) {
  const pd = RIG.poses[poseName] || RIG.poses.desk;
  hostCtx.clearRect(0, 0, 939, 1136);
  hostCtx.drawImage(IMGS[pd.base.file], 0, 0);

  // Real rotating layered arm for 'wave' and 'point'!
  if (pd.hand && pd.hand.file && IMGS[pd.hand.file]) {
    const h = pd.hand;
    const px = h.x + h.pivot[0], py = h.y + h.pivot[1];
    hostCtx.save();
    hostCtx.translate(px, py);
    hostCtx.rotate((armDeg * Math.PI) / 180);
    hostCtx.drawImage(IMGS[h.file], -h.pivot[0], -h.pivot[1]);
    hostCtx.restore();
  }

  // Smooth measured AI mouth patch clipped strictly inside Noellyne's opaque face silhouette!
  const mp = pd.ai[mouth || 'closed'];
  if (mp && IMGS[mp.file]) {
    hostCtx.save();
    hostCtx.globalCompositeOperation = 'source-atop';
    hostCtx.drawImage(IMGS[mp.file], mp.cx - mp.w / 2, mp.cy - mp.h / 2, mp.w, mp.h);
    hostCtx.restore();
  }

  // Natural blink eyelids (clipped inside face silhouette)
  if (blink && IMGS[pd.lids.file]) {
    hostCtx.save();
    hostCtx.globalCompositeOperation = 'source-atop';
    hostCtx.drawImage(IMGS[pd.lids.file], pd.lids.x, pd.lids.y);
    hostCtx.restore();
  }
}

function armAngleFor(style, dt, energy) {
  if (style === 'wave') {
    // 3 warm natural greeting swings, then gentle open-palm settle
    return Math.sin(dt * 0.25) * 14 * Math.exp(-Math.max(0, dt - 36) * 0.05);
  }
  if (style === 'present') {
    // Open-palm presenter reveal sweep ("tupo hapa!")
    return lerp(-14, 6, smooth(0, 22, dt)) + Math.sin(dt * 0.14) * 3.5;
  }
  if (style === 'point') {
    // Upward presentation point + subtle syllable accent
    return -7 + Math.sin(dt * 0.13) * 6.5 + energy * 5;
  }
  if (style === 'aim') {
    // Persuasive rhythmic aiming motion
    return -5 + Math.sin(dt * 0.20) * 8.5 + energy * 4;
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
  const energy = ls.e || 0;
  const blink = (f % 74) >= 68 && (f % 74) <= 71;

  // Fluid physical spring-damped entrance + living breathing, sway, lean & speech micro-lift
  const env = Math.exp(-dt * 0.28) * Math.sin(dt * 0.65);
  const scaleY = 1.0 + env * 0.035 + energy * 0.014;
  const scaleX = 1.0 - env * 0.022 - energy * 0.006;
  const breatheY = Math.sin(f * 0.085) * 6.5 - energy * 8.0;
  const swayX = Math.sin(f * 0.052) * 10.0;
  const leanRad = (Math.sin(f * 0.06) * 1.4 + energy * Math.sin(f * 0.22) * 0.9) * (Math.PI / 180);

  // Position Noellyne cleanly below the Artifact Band (y ~ 890..1580, waist cropped cleanly at SURFACE_Y = 1448!)
  const drawW = cur.w;
  const drawH = drawW * (1136 / 939);
  const baseX = cur.cx + swayX;
  const baseY = 918 + breatheY; // hair overlaps card bottom slightly (~2px), never covers 3D product!

  // Composite Noellyne cleanly (no canvas drop-shadow so alpha edges stay 100% seamless on bright sets!)
  ctx.save();

  // Silky 7-frame crossfade between previous pose and new pose so pose changes NEVER snap abruptly!
  const xfade = prev ? smooth(0, 7, dt) : 1.0;

  if (prev && xfade < 1.0) {
    const prevDt = f - prev.f;
    renderSinglePoseToHostCanvas(prev.pose, ls.m, blink, armAngleFor(prev.style, prevDt, energy));
    ctx.save();
    ctx.globalAlpha = 1.0 - xfade;
    ctx.translate(baseX, baseY + drawH * 0.85);
    ctx.rotate(leanRad * 0.7);
    ctx.drawImage(hostCanvas, -drawW / 2, -drawH * 0.85, drawW, drawH);
    ctx.restore();
  }

  renderSinglePoseToHostCanvas(cur.pose, ls.m, blink, armAngleFor(cur.style, dt, energy));
  ctx.save();
  ctx.globalAlpha = xfade;
  ctx.translate(baseX, baseY + drawH * 0.85);
  ctx.rotate(leanRad);
  ctx.scale(scaleX, scaleY);
  ctx.drawImage(hostCanvas, -drawW / 2, -drawH * 0.85, drawW, drawH);
  ctx.restore();

  ctx.restore();
}

function drawDeskFront(beat, f) {
  const lf = f - beat.a;
  const p = clamp(lf / Math.max(1, beat.b - beat.a));

  ctx.save();
  // Contact shadow gradient right along the desk lip (sells her standing behind the desk!)
  const sh = ctx.createLinearGradient(0, SURFACE_Y - 26, 0, SURFACE_Y + 6);
  sh.addColorStop(0, 'rgba(0,0,0,0)');
  sh.addColorStop(1, 'rgba(0,0,0,0.42)');
  ctx.fillStyle = sh;
  ctx.fillRect(0, SURFACE_Y - 26, W, 32);

  // Front studio console apron (crops her cleanly at the waist — zero "hana legs"!)
  const apron = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  apron.addColorStop(0, beat.deskTop);
  apron.addColorStop(0.14, beat.deskFront);
  apron.addColorStop(1, '#04060c');
  ctx.fillStyle = apron;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Crisp glossy specular lip highlight
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(0, SURFACE_Y, W, 3);

  // Travelling accent light pulse gliding smoothly along the desk lip (exact SKILL.md §4 signature!)
  const pulseX = lerp(-160, W + 160, (p * 1.45) % 1);
  const pulseGrad = ctx.createLinearGradient(pulseX - 180, 0, pulseX + 180, 0);
  pulseGrad.addColorStop(0, beat.deskLip + '00');
  pulseGrad.addColorStop(0.5, beat.deskLip + 'ee');
  pulseGrad.addColorStop(1, beat.deskLip + '00');
  ctx.fillStyle = pulseGrad;
  ctx.fillRect(0, SURFACE_Y - 1, W, 5);

  // Subtle pinned paper-cutout note on far-left desk corner (never near her face!)
  ctx.save();
  ctx.translate(124, SURFACE_Y + 42);
  ctx.rotate(-0.11);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.moveTo(-62, -32); ctx.lineTo(62, -32); ctx.lineTo(62, 34);
  for (let x = 62; x >= -62; x -= 12) ctx.lineTo(x, 34 + (Math.abs(x) % 24 === 0 ? 5 : -2));
  ctx.closePath();
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(100,116,139,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-42, -8); ctx.lineTo(38, -8); ctx.moveTo(-42, 8); ctx.lineTo(26, 8); ctx.stroke();
  ctx.fillStyle = beat.accent;
  ctx.beginPath(); ctx.arc(0, -22, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.restore();
}

// ============================================================================
// LAYER 4: CLEAN DARK SLATE CAPTION PILL (y = 1616, exact Shule Altra / Faida POS style!)
// ============================================================================
function drawCaptionPill(f) {
  const cap = CAPTIONS.find((c) => f >= c.a && f <= c.b);
  if (!cap) return;

  const alpha = smooth(cap.a, cap.a + 5, f) * (1 - smooth(cap.b - 4, cap.b, f) * 0.4);
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.font = '700 34px AltraSans, sans-serif';

  // Wrap cleanly into at most 2 balanced lines inside maxWidth = 820
  const words = cap.text.split(' ');
  const lines = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 820 && cur) {
      lines.push(cur); cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);

  const lineH = 44;
  const maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pillW = Math.min(920, maxW + 76);
  const pillH = lines.length * lineH + 34;
  const px = (W - pillW) / 2;
  const py = 1616 - pillH / 2;

  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.beginPath(); ctx.roundRect(px, py, pillW, pillH, 22); ctx.fill();
  ctx.shadowColor = 'transparent';

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => {
    const ly = py + 17 + lineH * (i + 0.5);
    ctx.fillText(line, W / 2, ly);
  });
  ctx.restore();
}

// ============================================================================
// MASTER DETERMINISTIC FRAME RENDERER (called by render.mjs for every frame f)
// ============================================================================
window.renderFrame = function renderFrame(f) {
  const beat = BEATS.find((b) => f >= b.a && f <= b.b) || BEATS[BEATS.length - 1];
  STAGE3D.render3D(f);
  drawStudioSet(beat, f);
  drawEditorialChrome(beat, f);
  drawDeskBack(beat, f);
  drawNoellyne(f);
  drawDeskFront(beat, f);
  drawCaptionPill(f);
};

init().catch((err) => {
  console.error(err);
  window.err = String(err);
});
