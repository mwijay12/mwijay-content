// Altraware Technology — "Siri ya Dakika 5" (17.2s Editorial 3D Reel with Brand-New Noellyne Poses)
// ROCK-STEADY BROADCAST PRESENTER PHYSICS: Zero syllable body-shaking!
// Audio energy drives ONLY her mouth visemes — her torso stays calm & grounded behind the studio desk,
// while showcasing brand-new custom poses (`shrug` and `tablet`) with buttery 7-frame crossfades!
import { create3DStage } from './scene3d.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const glCanvas = document.getElementById('gl3d');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const hash = (n) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

// 4 OFFICIAL LIGHT ALTRAWARE EDITORIAL STUDIO THEMES (matching Shule Altra & Astra-Fable-Sonnet!)
// Airy warm blush-cream -> crisp sky daylight -> ivory-pearl -> sunlit mint cream (ZERO heavy dark backgrounds!)
const BEATS = [
  {
    id: 'dm_delay', num: '01 / 04', tag: 'SIRI YA DAKIKA 5', a: 0, b: 191,
    dark: false, bgTop: '#fffbf7', bgBot: '#f7e5df', accent: '#e11d48',
    ink: '#18181b', muted: '#52525b', cardBg: 'rgba(255, 255, 255, 0.86)', cardBorder: 'rgba(225, 29, 72, 0.22)',
    deskTop: '#e7d7c9', deskFront: '#d6c1b0', deskBot: '#b89f8b', deskLip: '#e11d48',
    h1: 'Kusubiri dakika 5,', h2: '70% wanakimbia!',
  },
  {
    id: 'altraware_auto', num: '02 / 04', tag: 'ALTRAWARE TECH', a: 192, b: 326,
    dark: false, bgTop: '#f5f9ff', bgBot: '#dbeafe', accent: '#1d4ed8',
    ink: '#0f172a', muted: '#475569', cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(29, 78, 216, 0.22)',
    deskTop: '#dce6f4', deskFront: '#c6d5ea', deskBot: '#a9bdd8', deskLip: '#2563eb',
    h1: 'Tovuti na mfumo', h2: 'unaojibu papo hapo.',
  },
  {
    id: 'orders_247', num: '03 / 04', tag: 'BEI & ODA 24/7', a: 327, b: 426,
    dark: false, bgTop: '#fbfcff', bgBot: '#e2ecf8', accent: '#0284c7',
    ink: '#0f172a', muted: '#475569', cardBg: 'rgba(255, 255, 255, 0.90)', cardBorder: 'rgba(2, 132, 199, 0.24)',
    deskTop: '#dde7f0', deskFront: '#c7d6e4', deskBot: '#aabfd2', deskLip: '#0284c7',
    h1: 'Bei wazi na oda', h2: 'masaa 24 kila siku.',
  },
  {
    id: 'cta', num: '04 / 04', tag: 'ANZA LEO', a: 427, b: 515,
    dark: false, bgTop: '#f4fdf9', bgBot: '#d1fae5', accent: '#059669',
    ink: '#064e3b', muted: '#3f6258', cardBg: 'rgba(255, 255, 255, 0.88)', cardBorder: 'rgba(5, 150, 105, 0.26)',
    deskTop: '#d4ece1', deskFront: '#b9dccd', deskBot: '#99c4b2', deskLip: '#059669',
    h1: 'Usipoteze mauzo,', h2: 'Comment ALTRAWARE!',
  },
];

// ============================================================================
// 8 SEMANTICALLY MATCHED POSE BEATS — FEATURING BRAND-NEW `shrug` & `tablet` POSES!
// Zero consecutive repeats, head locked to identical pixel coordinates!
// ============================================================================
const POSE_BEATS = [
  { f: 0,   pose: 'phone',    style: 'none',   cx: 540, w: 620 }, // "Unajua mteja akisubiri jibu WhatsApp..."
  { f: 56,  pose: 'wave',     style: 'accent', cx: 548, w: 618 }, // "...zaidi ya dakika tano,"
  { f: 106, pose: 'shrug',    style: 'none',   cx: 540, w: 620 }, // NEW POSE: "asilimia sabini wanaenda kwa mshindani wako?"
  { f: 192, pose: 'tablet',   style: 'none',   cx: 540, w: 620 }, // NEW POSE: "Altraware Technology tunakujengea tovuti na mfumo..."
  { f: 327, pose: 'point',    style: 'point',  cx: 552, w: 614 }, // "kuonyesha bei, na kupokea oda..."
  { f: 382, pose: 'ok',       style: 'none',   cx: 540, w: 620 }, // "...masaa ishirini na nne!"
  { f: 427, pose: 'thumbsup', style: 'none',   cx: 540, w: 622 }, // "Usipoteze mauzo tena —"
  { f: 469, pose: 'cheer',    style: 'none',   cx: 540, w: 626 }, // "comment ALTRAWARE leo!"
];

// Synced word-for-word to measured silence pauses of voice.mp3 (17.20s / 516 frames)
const CAPTIONS = [
  { a: 0,   b: 101, text: 'Unajua mteja akisubiri jibu WhatsApp zaidi ya dakika tano,' },
  { a: 106, b: 180, text: 'asilimia sabini wanaenda kwa mshindani wako?' },
  { a: 194, b: 322, text: 'Altraware Technology tunakujengea tovuti na mfumo unaojibu wateja,' },
  { a: 329, b: 420, text: 'kuonyesha bei, na kupokea oda masaa ishirini na nne!' },
  { a: 430, b: 468, text: 'Usipoteze mauzo tena —' },
  { a: 469, b: 516, text: 'comment ALTRAWARE leo!' },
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
  RIG = rigR; LIPSYNC = lsR; LOGO = logoImg;

  const usedPoses = ['phone', 'wave', 'shrug', 'tablet', 'point', 'ok', 'thumbsup', 'cheer'];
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
  STAGE3D = await create3DStage(glCanvas, LOGO);
  window.ready = true;
}

function drawStudioSet(beat, f) {
  const lf = f - beat.a;
  const p = clamp(lf / Math.max(1, beat.b - beat.a));
  const e = p * p * (3 - 2 * p);

  const bg = ctx.createLinearGradient(0, 0, W * 0.35, H);
  bg.addColorStop(0, beat.bgTop); bg.addColorStop(1, beat.bgBot);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // Subtle architectural studio ribs with calm parallax drift
  ctx.save();
  const px = lerp(-30, 30, e), py = lerp(12, -12, e);
  ctx.translate(px, py);
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.045)' : 'rgba(15,23,42,0.040)';
  ctx.lineWidth = 2;
  for (let x = -120; x <= W + 160; x += 96) {
    ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, H + 40); ctx.stroke();
  }
  const pg = ctx.createRadialGradient(W * 0.5 + px * 0.5, 540, 40, W * 0.5, 540, 620);
  pg.addColorStop(0, beat.accent + (beat.dark ? '2c' : '1a'));
  pg.addColorStop(1, beat.accent + '00');
  ctx.fillStyle = pg; ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.restore();

  // Soft diagonal light sweep
  ctx.save();
  const swX = lerp(-420, W + 420, e);
  const sw = ctx.createLinearGradient(swX - 240, 0, swX + 240, 420);
  sw.addColorStop(0, 'rgba(255,255,255,0)');
  sw.addColorStop(0.5, beat.dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.26)');
  sw.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sw; ctx.fillRect(0, 0, W, H);
  ctx.restore();

  // Gentle ambient dust motes
  ctx.save();
  for (let i = 0; i < 24; i++) {
    const x0 = hash(i * 19 + 3) * W;
    const sp = 0.6 + hash(i * 31 + 7) * 1.1;
    const y = (H + 80 - ((f * sp * 1.3 + hash(i * 47 + 11) * H) % (H + 160)));
    const x = x0 + Math.sin(f * 0.02 + i) * 14;
    const r = 2 + hash(i * 53 + 2) * 4;
    ctx.globalAlpha = (beat.dark ? 0.20 : 0.14) * (0.4 + 0.6 * Math.sin(f * 0.035 + i));
    ctx.fillStyle = i % 3 === 0 ? beat.accent : '#ffffff';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  // Soft studio vignette
  const vig = ctx.createRadialGradient(W / 2, H * 0.48, W * 0.34, W / 2, H * 0.48, H * 0.76);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, beat.dark ? 'rgba(2,6,23,0.44)' : 'rgba(15,23,42,0.12)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

function drawEditorialChrome(beat, f) {
  const lf = f - beat.a;
  const enterH = smooth(0, 12, lf);
  const enterSub = smooth(5, 18, lf);

  ctx.save();
  if (LOGO) {
    const lh = 34, lw = LOGO.width * (lh / LOGO.height);
    ctx.drawImage(LOGO, 78, 92, lw, lh);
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
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.10)';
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
  ctx.shadowColor = beat.dark ? 'rgba(0,0,0,0.44)' : 'rgba(15,23,42,0.12)';
  ctx.shadowBlur = 36; ctx.shadowOffsetY = 16;
  ctx.fillStyle = beat.cardBg;
  ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 30); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = beat.cardBorder; ctx.lineWidth = 2; ctx.stroke();

  const stageBg = ctx.createRadialGradient(W / 2, by + bh * 0.52, 40, W / 2, by + bh * 0.52, 470);
  stageBg.addColorStop(0, beat.accent + (beat.dark ? '22' : '12'));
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
  ctx.globalCompositeOperation = beat.dark ? 'lighter' : 'source-over';
  const kl = ctx.createRadialGradient(540, 1150, 30, 540, 1150, 380);
  kl.addColorStop(0, beat.accent + (beat.dark ? '34' : '20'));
  kl.addColorStop(0.55, beat.accent + (beat.dark ? '10' : '08'));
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

  // Smooth syllable-articulated mouth clipped strictly inside face silhouette (zero outer edge box!)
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
  // Smooth, steady arm choreography — ZERO noisy syllable jitter!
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

  // ROCK-STEADY BROADCAST PRESENTER POISE:
  // Audio energy drives ONLY her mouth — ZERO body bouncing, ZERO tilt shaking, ZERO sway!
  const calmBreathY = Math.sin(f * 0.032) * 1.8; // gentle 1.8px breath over ~6.5s cycle
  const drawW = cur.w;
  const drawH = drawW * (1136 / 939);
  const baseX = cur.cx;
  const baseY = 896 + calmBreathY;

  // Buttery 7-frame opacity crossfade between poses (head stays glued rock-steady!)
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

  // Subtle pinned paper-cutout note on far-left desk corner (cleanly clear of caption pill)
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
