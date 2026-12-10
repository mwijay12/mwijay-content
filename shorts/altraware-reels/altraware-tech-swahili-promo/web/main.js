const W = 1080, H = 1920, FPS = 30;
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const back = (t, s = 1.6) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const hash = (n) => { const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
const TAU = Math.PI * 2;

const BEATS = [
  { id: 'daftari', num: '01 / 07', tag: 'SHIDA', dark: false,
    h1: 'Daftari tena?', h2: 'Bado unaandika kila mauzo...',
    bgTop: '#fffaf7', bgBot: '#f6dfd5', accent: '#e11d48', ink: '#1a1620', muted: '#7d6a6d',
    cardLabel: 'MAUZO · KARATASI' },
  { id: 'money', num: '02 / 07', tag: 'GHARAMA', dark: false,
    h1: 'Namba moja.', h2: 'Pesa nyingi.',
    bgTop: '#f7fbff', bgBot: '#d9e6f5', accent: '#2563eb', ink: '#101c2e', muted: '#5a6f88',
    cardLabel: 'HESABU · KOSA' },
  { id: 'tools', num: '03 / 07', tag: 'TUNAJENGEA', dark: false,
    h1: 'Altraware Tech', h2: 'Zana rahisi, hapa Tanzania.',
    bgTop: '#f8fffc', bgBot: '#d7f0e5', accent: '#059669', ink: '#0b2119', muted: '#4a6b5d',
    cardLabel: 'MIFUMO · YETU' },
  { id: 'pos', num: '04 / 07', tag: 'FAIDA POS', dark: false,
    h1: 'Kila mauzo.', h2: 'Hata bila internet.',
    bgTop: '#f6fdf6', bgBot: '#d4eed2', accent: '#15803d', ink: '#0d1f13', muted: '#4d6b53',
    cardLabel: 'DEMO · FAIDA POS' },
  { id: 'school', num: '05 / 07', tag: 'SHULE ALTRA', dark: false,
    h1: 'Shule, rahisi.', h2: 'Bila karatasi nyingi.',
    bgTop: '#fbf9ff', bgBot: '#e4dcf5', accent: '#6d28d9', ink: '#1b1528', muted: '#655a78',
    cardLabel: 'DEMO · SHULE ALTRA' },
  { id: 'note', num: '06 / 07', tag: 'MWJAYNOTE', dark: false,
    h1: 'Wazo lisipotee.', h2: 'Likamate, lihifadhi.',
    bgTop: '#fffbf5', bgBot: '#f9dfc6', accent: '#c2410c', ink: '#241408', muted: '#7b5a44',
    cardLabel: 'DEMO · MWJAYNOTE' },
  { id: 'cta', num: '07 / 07', tag: 'ANZA LEO', dark: true,
    h1: 'Biashara yako.', h2: 'Teknolojia yetu.',
    bgTop: '#0b1220', bgBot: '#16213b', accent: '#7dd3fc', ink: '#f8fafc', muted: '#94a3b8',
    cardLabel: 'TANZA · DEMO · LEO' },
];

const BX = 64, BY = 392, BW = 952, BH = 1060;
const AX = BX + 42, AY = BY + 108, AW = BW - 84, AH = BH - 186;
let TIMING = null, LOGO = null;

const GRAIN = [];
function grainTile(seed) {
  const size = 192;
  const g = document.createElement('canvas');
  g.width = size; g.height = size;
  const gc = g.getContext('2d');
  const img = gc.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 118 + hash(i * 3.7 + seed * 71) * 132;
    img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v;
    img.data[i * 4 + 3] = 28 + hash(i * 5.1 + seed * 29) * 90;
  }
  gc.putImageData(img, 0, 0);
  return g;
}
for (let i = 0; i < 16; i++) GRAIN.push(grainTile(i + 1));

function drawGrain(f) {
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.12;
  const tile = GRAIN[f % GRAIN.length];
  const ox = (f * 37) % 192, oy = (f * 61) % 192;
  for (let y = -192; y < H + 192; y += 192) {
    for (let x = -192; x < W + 192; x += 192) ctx.drawImage(tile, x - ox, y - oy, 192, 192);
  }
  ctx.restore();
}

function font(kind, size, weight) {
  if (kind === 'mono') return `${weight || 700} ${size}px AltraMono, monospace`;
  if (kind === 'serif') return `${weight || 700} ${size}px AltraSerif, Georgia, serif`;
  return `${weight || 600} ${size}px AltraSans, sans-serif`;
}
function text(str, x, y, size, color, kind = 'sans', weight = 600, align = 'left') {
  ctx.save();
  ctx.font = font(kind, size, weight);
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
}
function serifItalic(str, x, y, size, color) {
  ctx.save();
  ctx.font = `italic 700 ${size}px AltraSerif, Georgia, serif`;
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
  ctx.restore();
}
function wrapped(str, maxW, kind, size, weight) {
  ctx.save();
  ctx.font = font(kind, size, weight);
  const lines = [];
  let cur = '';
  for (const word of str.split(' ')) {
    const test = cur ? cur + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = word; }
    else cur = test;
  }
  if (cur) lines.push(cur);
  ctx.restore();
  return lines;
}
function roundRect(x, y, w, h, r, fill, stroke, lw = 2) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}
function chip(x, y, label, color, filled = false, size = 19, dark = false) {
  ctx.save();
  ctx.font = font('mono', size, 700);
  const w = ctx.measureText(label).width + 30, h = size + 22;
  roundRect(x, y, w, h, h / 2, filled ? color : (dark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.72)'),
    filled ? color : color, 2);
  text(label, x + 15, y + h / 2 + size * 0.34, size, filled ? (dark ? '#0b1220' : '#ffffff') : color, 'mono', 700);
  ctx.restore();
  return w;
}
function iconCircle(x, y, r, color, glyph, dark = false) {
  ctx.save();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, dark ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.96)');
  g.addColorStop(1, dark ? 'rgba(255,255,255,0.06)' : color + '22');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.strokeStyle = color + '88'; ctx.lineWidth = 2; ctx.stroke();
  text(glyph, x, y + r * 0.33, r * 0.92, color, 'sans', 800, 'center');
  ctx.restore();
}
function glassTile(x, y, w, h, accent, dark = false, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = dark ? 'rgba(0,0,0,0.34)' : accent + '33';
  ctx.shadowBlur = 34; ctx.shadowOffsetY = 14;
  roundRect(x, y, w, h, 26, dark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.88)',
    dark ? 'rgba(255,255,255,0.16)' : accent + '33', 2);
  ctx.restore();
}

function background(beat, f, lf) {
  const p = clamp(lf / 96);
  const e = p * p * (3 - 2 * p);
  const bg = ctx.createLinearGradient(0, 0, W * 0.3, H);
  bg.addColorStop(0, beat.bgTop);
  bg.addColorStop(0.55, beat.bgTop);
  bg.addColorStop(1, beat.bgBot);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const drift = Math.sin(f * 0.007) * 16;
  ctx.save();
  ctx.translate(drift, 0);
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.035)' : 'rgba(15,23,42,0.035)';
  ctx.lineWidth = 1.5;
  for (let x = -160; x <= W + 200; x += 92) {
    ctx.beginPath(); ctx.moveTo(x, -40); ctx.lineTo(x, H + 40); ctx.stroke();
  }
  for (let y = -40; y <= H + 80; y += 92) {
    ctx.beginPath(); ctx.moveTo(-40, y); ctx.lineTo(W + 40, y); ctx.stroke();
  }
  ctx.restore();

  const glow = ctx.createRadialGradient(W / 2 + drift * 0.4, 950, 40, W / 2, 950, 720);
  glow.addColorStop(0, beat.accent + (beat.dark ? '2e' : '18'));
  glow.addColorStop(0.55, beat.accent + '0b');
  glow.addColorStop(1, beat.accent + '00');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);

  const sweepX = lerp(-620, W + 620, ((f / 132) % 1));
  const sweep = ctx.createLinearGradient(sweepX - 260, 0, sweepX + 260, 520);
  sweep.addColorStop(0, 'rgba(255,255,255,0)');
  sweep.addColorStop(0.5, beat.dark ? 'rgba(255,255,255,0.11)' : 'rgba(255,255,255,0.42)');
  sweep.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sweep; ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 30; i++) {
    const x0 = hash(i * 17 + 2) * W;
    const speed = 0.42 + hash(i * 29 + 5) * 1.15;
    const y = H + 60 - ((f * speed + hash(i * 41 + 9) * (H + 160)) % (H + 180));
    const x = x0 + Math.sin(f * 0.018 + i * 1.7) * 18;
    const r = 2 + hash(i * 53 + 11) * 4;
    ctx.save();
    ctx.globalAlpha = (beat.dark ? 0.22 : 0.16) * (0.45 + 0.55 * Math.sin(f * 0.032 + i));
    ctx.fillStyle = i % 3 === 0 ? beat.accent : (beat.dark ? '#ffffff' : '#0f172a');
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const vig = ctx.createRadialGradient(W / 2, H * 0.46, W * 0.32, W / 2, H * 0.46, H * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, beat.dark ? 'rgba(0,0,0,0.34)' : 'rgba(15,23,42,0.10)');
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
}

function chrome(beat, f, lf) {
  ctx.save();
  if (LOGO) {
    const lh = beat.dark ? 40 : 36;
    const lw = LOGO.width * (lh / LOGO.height);
    ctx.drawImage(LOGO, 78, 82, lw, lh);
  }
  text('ALTRAWARE  ·  TECH', 124 + (LOGO ? LOGO.width * (36 / LOGO.height) - 34 : 0), 110, 20,
    beat.dark ? 'rgba(255,255,255,0.62)' : beat.muted, 'mono', 700);
  text(beat.num + '   ' + beat.tag, W - 78, 110, 20, beat.accent, 'mono', 700, 'right');
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.12)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(78, 142); ctx.lineTo(W - 78, 142); ctx.stroke();

  const inH = smooth(0, 9, lf);
  const inS = smooth(3, 14, lf);
  ctx.save();
  ctx.globalAlpha = inH;
  const lines = wrapped(beat.h1, 920, 'sans', 68, 800);
  lines.forEach((line, i) => text(line, 78, 244 + i * 76 + (1 - inH) * 20, 68, beat.ink, 'sans', 800));
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = inS;
  serifItalic(beat.h2, 78, 338 + (lines.length - 1) * 76 + (1 - inS) * 18, 60, beat.accent);
  ctx.restore();
  ctx.restore();
}

function cardShell(beat, f, lf, drawArt) {
  const enter = back(smooth(0, 16, lf));
  ctx.save();
  ctx.translate(W / 2, BY + BH / 2);
  ctx.scale(lerp(0.94, 1, enter), lerp(0.94, 1, enter));
  ctx.translate(-W / 2, -(BY + BH / 2));

  ctx.save();
  ctx.shadowColor = beat.dark ? 'rgba(0,0,0,0.45)' : 'rgba(15,23,42,0.13)';
  ctx.shadowBlur = 46; ctx.shadowOffsetY = 20;
  roundRect(BX, BY, BW, BH, 36, beat.dark ? 'rgba(13,20,36,0.76)' : 'rgba(255,255,255,0.90)',
    beat.dark ? 'rgba(255,255,255,0.14)' : beat.accent + '2e', 2);
  ctx.restore();

  ctx.save();
  ctx.beginPath(); ctx.roundRect(BX, BY, BW, BH, 36); ctx.clip();
  const inner = ctx.createRadialGradient(W / 2, BY + 560, 60, W / 2, BY + 560, 660);
  inner.addColorStop(0, beat.accent + (beat.dark ? '20' : '10'));
  inner.addColorStop(1, beat.accent + '00');
  ctx.fillStyle = inner; ctx.fillRect(BX, BY, BW, BH);
  drawArt(beat, lf, f);
  ctx.restore();

  text(beat.cardLabel, BX + 44, BY + 66, 19, beat.accent, 'mono', 700);
  text('ALTRAWARE · TZ', BX + BW - 44, BY + 66, 19,
    beat.dark ? 'rgba(255,255,255,0.44)' : beat.muted, 'mono', 700, 'right');
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.10)' : 'rgba(15,23,42,0.08)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(BX + 42, BY + 84); ctx.lineTo(BX + BW - 42, BY + 84); ctx.stroke();

  ctx.strokeStyle = beat.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (const [x, y, dx, dy] of [[BX - 6, BY - 6, 1, 1], [BX + BW + 6, BY - 6, -1, 1],
                                 [BX - 6, BY + BH + 6, 1, -1], [BX + BW + 6, BY + BH + 6, -1, -1]]) {
    ctx.beginPath(); ctx.moveTo(x + dx * 26, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * 26); ctx.stroke();
  }
  ctx.restore();
}

function artDaftari(beat, lf, f) {
  const drop = back(smooth(0, 15, lf));
  const px = AX + 74, py = AY + 60, pw = 600, ph = 690;
  ctx.save();
  ctx.globalAlpha = clamp(drop);
  ctx.translate(px + pw / 2, py + ph / 2 + (1 - drop) * 80);
  ctx.rotate(-0.028 + Math.sin(f * 0.012) * 0.006);
  ctx.scale(drop, drop);
  ctx.translate(-pw / 2, -ph / 2);
  ctx.shadowColor = 'rgba(15,23,42,0.22)'; ctx.shadowBlur = 32; ctx.shadowOffsetY = 14;
  roundRect(0, 0, pw, ph, 12, '#fffdf9', 'rgba(15,23,42,0.10)', 2);
  ctx.shadowColor = 'transparent';
  for (let i = 0; i < 8; i++) {
    const yy = 96 + i * 76;
    ctx.strokeStyle = '#d9e5f2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(34, yy); ctx.lineTo(pw - 30, yy); ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.arc(18, 46 + i * 58, 9, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(18, 46 + i * 58, 4, 0, TAU); ctx.fill();
  }
  text('DAFTARI · MAUZO', 42, 62, 20, beat.accent, 'mono', 700);
  const rows = [['Jumanne', '12,000'], ['Jumaane', '8,500'], ['Alhamisi', '15,000'], ['Ijumaa', '14,000']];
  rows.forEach((r, i) => {
    const yy = 150 + i * 76;
    text(r[0], 44, yy, 31, '#27313f', 'sans', 600);
    text('TSh ' + r[1], pw - 44, yy, 31, i === 3 ? beat.accent : '#27313f', 'sans', 700, 'right');
  });
  ctx.restore();

  const slip = smooth(7, 20, lf);
  ctx.save();
  ctx.globalAlpha = clamp(slip);
  ctx.translate(AX + 620 + (1 - slip) * 180, AY + 230 + Math.sin(f * 0.02) * 9);
  ctx.rotate(0.11);
  ctx.shadowColor = 'rgba(15,23,42,0.20)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  roundRect(-150, -120, 300, 250, 14, '#ffffff', 'rgba(15,23,42,0.10)', 2);
  ctx.shadowColor = 'transparent';
  text('RISITI', -122, -84, 20, beat.muted, 'mono', 700);
  text('12,000', -122, -20, 46, '#1f2937', 'serif', 700);
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-120, 20); ctx.lineTo(112, 20); ctx.stroke();
  text('HALIPOTEE?', -122, 76, 22, beat.accent, 'mono', 700);
  ctx.restore();

  const stamp = smooth(14, 26, lf);
  ctx.save();
  ctx.globalAlpha = clamp(stamp);
  ctx.translate(AX + 470, AY + 560 + Math.sin(f * 0.02 + 1) * 6);
  ctx.rotate(-0.22);
  ctx.scale(back(stamp, 2.1), back(stamp, 2.1));
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 78, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-42, -42); ctx.lineTo(42, 42); ctx.moveTo(42, -42); ctx.lineTo(-42, 42); ctx.stroke();
  text('X', 0, 20, 44, beat.accent, 'serif', 800, 'center');
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = smooth(22, 34, lf);
  chip(AX + 30, AY + AH - 96, 'MAUZO YALIPOTEA', beat.accent, true, 21);
  ctx.restore();
}

function artMoney(beat, lf, f) {
  const ap = smooth(0, 14, lf);
  ctx.save();
  ctx.globalAlpha = clamp(ap);
  text('NAMBA MOJA', AX + 30, AY + 84, 21, beat.accent, 'mono', 700);
  const g = back(smooth(2, 17, lf));
  ctx.save();
  ctx.translate(AX + 30, AY + 290);
  ctx.scale(g, g);
  text('12,000', 0, 0, 160, beat.accent, 'serif', 700);
  ctx.restore();
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(AX + 34, AY + 250);
  ctx.lineTo(AX + 34 + (AX + 590 - AX - 34) * smooth(10, 24, lf), AY + 220);
  ctx.stroke();
  text('BADALA YA 1,200', AX + 566, AY + 234, 20, beat.accent, 'mono', 700);
  ctx.restore();

  const cards = [
    { x: AX + 30, y: AY + 410, title: 'HESABU YA LEO', value: 'TSh 1,200', wrong: false },
    { x: AX + 470, y: AY + 410, title: 'ILIYOANDIKWA', value: 'TSh 12,000', wrong: true },
  ];
  cards.forEach((c, i) => {
    const a = smooth(7 + i * 7, 20 + i * 7, lf);
    ctx.save();
    ctx.globalAlpha = clamp(a);
    ctx.translate((1 - a) * (i ? 90 : -90), 0);
    roundRect(c.x, c.y, 380, 210, 22, 'rgba(255,255,255,0.90)', c.wrong ? beat.accent + '77' : 'rgba(15,23,42,0.10)', 2);
    text(c.title, c.x + 28, c.y + 48, 18, beat.muted, 'mono', 700);
    text(c.value, c.x + 28, c.y + 122, 42, c.wrong ? beat.accent : beat.ink, 'serif', 700);
    if (c.wrong) {
      ctx.strokeStyle = beat.accent; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(c.x + 28, c.y + 146); ctx.lineTo(c.x + 210, c.y + 146); ctx.stroke();
    }
    ctx.restore();
  });

  const bars = smooth(18, 34, lf);
  const vals = [0.5, 0.72, 0.62, 0.86, 0.34];
  vals.forEach((v, i) => {
    const a = clamp((bars - i * 0.09) * 4);
    const bh = v * 172 * a;
    const x = AX + 48 + i * 164;
    roundRect(x, AY + 744 - bh, 88, bh, 12, i === 4 ? beat.accent : beat.ink + '22', null);
    text(String(i + 1), x + 44, AY + 786, 18, beat.muted, 'mono', 700, 'center');
  });
  ctx.save();
  ctx.globalAlpha = smooth(28, 40, lf);
  chip(AX + 30, AY + AH - 96, 'GHARAMA YA KOSA', beat.accent, true, 21);
  ctx.restore();
}

function artTools(beat, lf, f) {
  const cx = AX + AW / 2, cy = AY + 420;
  const spin = f * 0.006;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = beat.accent + '55'; ctx.lineWidth = 2; ctx.setLineDash([10, 12]);
  ctx.beginPath(); ctx.arc(0, 0, 246, spin, spin + TAU); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = beat.accent + '2e';
  ctx.beginPath(); ctx.arc(0, 0, 190, -spin * 0.7, -spin * 0.7 + TAU); ctx.stroke();
  ctx.restore();

  const core = back(smooth(0, 16, lf));
  ctx.save();
  ctx.globalAlpha = clamp(core);
  ctx.translate(cx, cy + Math.sin(f * 0.018) * 8);
  ctx.scale(core, core);
  ctx.shadowColor = beat.accent + '66'; ctx.shadowBlur = 48;
  const mg = ctx.createLinearGradient(-120, -120, 120, 120);
  mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#e6f5ee');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(0, 0, 138, 0, TAU); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 4; ctx.stroke();
  if (LOGO) ctx.drawImage(LOGO, -82, -30, 164, 60);
  text('TECH', 0, 52, 20, beat.accent, 'mono', 700, 'center');
  ctx.restore();

  const sats = [
    { x: AX + 36, y: AY + 90, label: 'FAIDA POS', sub: 'MAUZO', glyph: 'F' },
    { x: AX + AW - 316, y: AY + 90, label: 'SHULE ALTRA', sub: 'SHULE', glyph: 'S' },
    { x: AX + AW / 2 - 158, y: AY + 700, label: 'MWJAYNOTE', sub: 'MADOKEZO', glyph: 'M' },
  ];
  sats.forEach((s, i) => {
    const a = back(smooth(5 + i * 6, 19 + i * 6, lf));
    ctx.save();
    ctx.globalAlpha = clamp(a);
    ctx.translate((1 - a) * (i === 2 ? 0 : (i ? 120 : -120)), 0);
    const yy = s.y + Math.sin(f * 0.016 + i * 2) * 10;
    glassTile(s.x, yy, 316, 196, beat.accent, false, 1);
    iconCircle(s.x + 62, yy + 66, 38, beat.accent, s.glyph);
    text(s.label, s.x + 118, yy + 74, 30, beat.ink, 'sans', 800);
    text(s.sub, s.x + 118, yy + 110, 19, beat.muted, 'mono', 700);
    ctx.strokeStyle = beat.accent + '66'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(s.x + 158, yy + 196); ctx.lineTo(cx, cy); ctx.stroke();
    ctx.restore();
  });

  ctx.save();
  ctx.globalAlpha = smooth(24, 36, lf);
  chip(AX + 26, AY + AH - 92, 'ZILIJENGEWA TANZANIA', beat.accent, true, 21);
  ctx.restore();
}

function artPos(beat, lf, f) {
  const phone = back(smooth(0, 17, lf));
  const px = AX + 188, py = AY + 46, pw = 520, ph = 800;
  ctx.save();
  ctx.globalAlpha = clamp(phone);
  ctx.translate(px + pw / 2, py + ph / 2 + (1 - phone) * 90);
  ctx.scale(phone, phone);
  ctx.translate(-pw / 2, -ph / 2);
  ctx.shadowColor = 'rgba(8,26,16,0.40)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
  roundRect(0, 0, pw, ph, 46, '#0c1725', 'rgba(255,255,255,0.18)', 3);
  ctx.shadowColor = 'transparent';
  roundRect(pw / 2 - 66, 14, 132, 22, 11, 'rgba(255,255,255,0.12)', null);
  text('FAIDA POS', 38, 90, 22, '#a7f3d0', 'mono', 700);
  ctx.fillStyle = '#34d399';
  ctx.beginPath(); ctx.arc(pw - 40, 82, 7, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(36, 112); ctx.lineTo(pw - 36, 112); ctx.stroke();
  text('JUMLA LEO', 38, 164, 19, 'rgba(255,255,255,0.52)', 'mono', 700);
  const g = back(smooth(8, 22, lf));
  ctx.save(); ctx.translate(38, 258); ctx.scale(g, g);
  text('TSh 184,500', 0, 0, 58, '#ffffff', 'serif', 700);
  ctx.restore();
  const rows = [['M-PESA', '24,000'], ['KASI', '12,500'], ['DUKA', '8,000']];
  rows.forEach((r, i) => {
    const a = smooth(12 + i * 5, 24 + i * 5, lf);
    ctx.save(); ctx.globalAlpha = clamp(a);
    const yy = 330 + i * 74;
    roundRect(34, yy - 42, pw - 68, 64, 14, 'rgba(255,255,255,0.06)', null);
    text(r[0], 54, yy, 22, 'rgba(255,255,255,0.84)', 'sans', 700);
    text('+ ' + r[1], pw - 54, yy, 22, '#6ee7b7', 'sans', 700, 'right');
    ctx.restore();
  });
  const bars = smooth(16, 34, lf);
  [0.42, 0.66, 0.52, 0.82, 0.7, 0.94].forEach((v, i) => {
    const a = clamp((bars - i * 0.08) * 4);
    const bh = v * 132 * a;
    const x = 38 + i * 76;
    roundRect(x, 648 - bh, 48, bh, 10, i === 5 ? '#34d399' : 'rgba(52,211,153,0.30)', null);
  });
  ctx.save(); ctx.globalAlpha = smooth(24, 36, lf);
  chip(38, 686, 'M-PESA ✓', '#15803d', true, 19);
  chip(214, 686, 'OFFLINE ✓', '#34d399', false, 19, true);
  ctx.restore();
  ctx.restore();

  const receipt = smooth(8, 22, lf);
  ctx.save();
  ctx.globalAlpha = clamp(receipt);
  ctx.translate(AX + 60 + (1 - receipt) * -140, AY + 320 + Math.sin(f * 0.018 + 2) * 10);
  ctx.rotate(-0.10);
  roundRect(-140, -150, 280, 330, 12, '#ffffff', 'rgba(15,23,42,0.10)', 2);
  text('RISITI', -112, -110, 19, beat.muted, 'mono', 700);
  text('TSh 24,000', -112, -48, 32, beat.ink, 'serif', 700);
  ctx.strokeStyle = 'rgba(15,23,42,0.14)'; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-112, -12 + i * 42); ctx.lineTo(112, -12 + i * 42); ctx.stroke(); }
  text('PAID ✓', -112, 148, 22, beat.accent, 'mono', 700);
  ctx.restore();
}

function artSchool(beat, lf, f) {
  const tab = back(smooth(0, 17, lf));
  const px = AX + 100, py = AY + 54, pw = 650, ph = 760;
  ctx.save();
  ctx.globalAlpha = clamp(tab);
  ctx.translate(px + pw / 2, py + ph / 2 + (1 - tab) * 80);
  ctx.scale(tab, tab);
  ctx.translate(-pw / 2, -ph / 2);
  roundRect(0, 0, pw, ph, 36, 'rgba(255,255,255,0.94)', 'rgba(109,40,217,0.24)', 2);
  text('SHULE ALTRA', 40, 74, 26, beat.accent, 'mono', 700);
  text('DARASA 5 · LEO', 40, 112, 19, beat.muted, 'mono', 700);
  ctx.strokeStyle = 'rgba(109,40,217,0.16)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(36, 136); ctx.lineTo(pw - 36, 136); ctx.stroke();
  const names = ['Amina', 'Baraka', 'Neema', 'Zawadi', 'Ibrahim'];
  names.forEach((n, i) => {
    const a = smooth(6 + i * 4, 18 + i * 4, lf);
    ctx.save(); ctx.globalAlpha = clamp(a);
    const yy = 190 + i * 104;
    roundRect(36, yy - 54, pw - 72, 86, 16, i % 2 ? 'rgba(109,40,217,0.045)' : 'rgba(109,40,217,0.025)', null);
    ctx.fillStyle = 'rgba(109,40,217,0.12)';
    ctx.beginPath(); ctx.arc(82, yy - 10, 25, 0, TAU); ctx.fill();
    text(n[0], 82, yy - 2, 22, beat.accent, 'sans', 800, 'center');
    text(n, 128, yy, 29, beat.ink, 'sans', 700);
    text('HUDAHURU', pw - 150, yy, 18, beat.muted, 'mono', 700);
    ctx.fillStyle = beat.accent;
    ctx.beginPath(); ctx.arc(pw - 86, yy - 8, 17, 0, TAU); ctx.fill();
    text('✓', pw - 86, yy, 20, '#ffffff', 'sans', 800, 'center');
    ctx.restore();
  });
  ctx.save(); ctx.globalAlpha = smooth(26, 38, lf);
  chip(40, ph - 86, '24 / 24 WASOMI', beat.accent, true, 19);
  ctx.restore();
  ctx.restore();

  const flying = smooth(8, 22, lf);
  ctx.save();
  ctx.globalAlpha = clamp(flying) * (1 - smooth(28, 42, lf) * 0.85);
  ctx.translate(AX + 660 + (1 - flying) * 160, AY + 260 + Math.sin(f * 0.02 + 3) * 12);
  ctx.rotate(0.10);
  roundRect(-130, -170, 260, 340, 10, 'rgba(255,255,255,0.92)', 'rgba(15,23,42,0.10)', 2);
  text('KARATASI', -104, -126, 17, beat.muted, 'mono', 700);
  ctx.strokeStyle = 'rgba(15,23,42,0.12)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-104, -90 + i * 40); ctx.lineTo(104, -90 + i * 40); ctx.stroke(); }
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(-70, -50); ctx.lineTo(70, 90); ctx.moveTo(70, -50); ctx.lineTo(-70, 90); ctx.stroke();
  ctx.restore();
}

function artNote(beat, lf, f) {
  const pad = back(smooth(0, 16, lf));
  const px = AX + 82, py = AY + 80, pw = 620, ph = 690;
  ctx.save();
  ctx.globalAlpha = clamp(pad);
  ctx.translate(px + pw / 2, py + ph / 2 + (1 - pad) * 70);
  ctx.rotate(-0.012);
  ctx.scale(pad, pad);
  ctx.translate(-pw / 2, -ph / 2);
  roundRect(0, 0, pw, ph, 28, 'rgba(255,255,255,0.94)', 'rgba(194,65,12,0.22)', 2);
  text('MWJAYNOTE', 40, 74, 24, beat.accent, 'mono', 700);
  ctx.fillStyle = '#34d399';
  ctx.beginPath(); ctx.arc(pw - 44, 66, 8, 0, TAU); ctx.fill();
  ctx.strokeStyle = 'rgba(194,65,12,0.14)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(38, 102); ctx.lineTo(pw - 38, 102); ctx.stroke();
  text('WAZO LEO', 40, 158, 19, beat.muted, 'mono', 700);
  const noteLines = ['Bei mpya ya duka', 'DM client kesho', 'Tuma quotation'];
  noteLines.forEach((line, i) => {
    const a = smooth(7 + i * 6, 19 + i * 6, lf);
    ctx.save(); ctx.globalAlpha = clamp(a);
    const yy = 224 + i * 116;
    roundRect(38, yy - 52, pw - 76, 92, 16, '#fff7ed', 'rgba(194,65,12,0.12)', 2);
    ctx.fillStyle = beat.accent;
    ctx.beginPath(); ctx.arc(74, yy - 6, 14, 0, TAU); ctx.fill();
    text(String(i + 1), 74, yy, 18, '#ffffff', 'mono', 700, 'center');
    text(line, 108, yy, 30, beat.ink, 'sans', 700);
    ctx.restore();
  });
  ctx.save();
  ctx.globalAlpha = 0.55 + 0.45 * Math.sin(f * 0.18);
  roundRect(40, 582, 4, 40, 2, beat.accent, null);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = smooth(24, 36, lf);
  chip(40, ph - 86, 'IMEHIFADHIWA ✓', beat.accent, true, 19);
  ctx.restore();
  ctx.restore();

  const sticky = [
    { x: AX + 600, y: AY + 120, rot: 0.13, label: 'DM CLIENT', color: '#fed7aa' },
    { x: AX + 626, y: AY + 400, rot: -0.10, label: 'BEI MPYA', color: '#fecdd3' },
    { x: AX + 610, y: AY + 660, rot: 0.08, label: 'WAZO 21', color: '#fde68a' },
  ];
  sticky.forEach((s, i) => {
    const a = back(smooth(6 + i * 7, 20 + i * 7, lf));
    ctx.save();
    ctx.globalAlpha = clamp(a);
    ctx.translate(s.x + Math.sin(f * 0.02 + i) * 10, s.y + Math.cos(f * 0.017 + i * 2) * 8);
    ctx.rotate(s.rot);
    ctx.scale(a, a);
    ctx.shadowColor = 'rgba(15,23,42,0.20)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 10;
    roundRect(-118, -82, 236, 164, 6, s.color, 'rgba(15,23,42,0.08)', 2);
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = beat.accent;
    ctx.beginPath(); ctx.arc(0, -64, 9, 0, TAU); ctx.fill();
    text(s.label, -92, 12, 24, '#3f2a18', 'mono', 700);
    ctx.restore();
  });
}

function artCta(beat, lf, f) {
  const cx = AX + AW / 2, cy = AY + 400;
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate(f * 0.003 * (i % 2 ? -1 : 1) + i * 0.7);
    ctx.strokeStyle = beat.accent + (i === 0 ? '55' : '2a');
    ctx.lineWidth = 2; ctx.setLineDash([9, 14]);
    ctx.beginPath(); ctx.ellipse(0, 0, 250 + i * 52, 170 + i * 38, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  const mark = back(smooth(0, 16, lf));
  ctx.save();
  ctx.globalAlpha = clamp(mark);
  ctx.translate(cx, cy - 130);
  ctx.scale(mark, mark);
  ctx.shadowColor = beat.accent + '77'; ctx.shadowBlur = 46;
  const mg = ctx.createRadialGradient(-40, -40, 10, 0, 0, 110);
  mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#dbeafe');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(0, 0, 102, 0, TAU); ctx.fill();
  ctx.shadowColor = 'transparent';
  if (LOGO) ctx.drawImage(LOGO, -64, -24, 128, 48);
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = smooth(6, 18, lf);
  text('Altraware Tech', cx, cy + 88, 68, '#ffffff', 'serif', 700, 'center');
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = smooth(10, 22, lf);
  text('Zana za biashara ya Tanzania', cx, cy + 144, 27, 'rgba(226,232,240,0.82)', 'sans', 600, 'center');
  ctx.restore();

  const pill = back(smooth(13, 27, lf));
  ctx.save();
  ctx.globalAlpha = clamp(pill);
  ctx.translate(cx, cy + 268);
  ctx.scale(pill, pill);
  ctx.shadowColor = beat.accent + '88'; ctx.shadowBlur = 36;
  roundRect(-238, -54, 476, 108, 54, beat.accent, null);
  ctx.shadowColor = 'transparent';
  text("DM  'TECH'", 0, 18, 48, '#0b1220', 'sans', 800, 'center');
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = smooth(21, 33, lf);
  text('altra.tanzaniareach.com', cx, cy + 380, 25, '#ffffff', 'mono', 700, 'center');
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = smooth(25, 38, lf);
  const labels = ['FAIDA POS', 'SHULE ALTRA', 'MWJAYNOTE'];
  let totalW = 0;
  ctx.font = font('mono', 18, 700);
  const widths = labels.map((l) => ctx.measureText(l).width + 34);
  totalW = widths.reduce((a, b) => a + b, 0) + 28 * (labels.length - 1);
  let x = cx - totalW / 2;
  labels.forEach((l, i) => {
    const w = chip(x, cy + 430, l, beat.accent, false, 18, true);
    x += w + 28;
  });
  ctx.restore();
}

const ART = { daftari: artDaftari, 'money': artMoney, tools: artTools, pos: artPos, school: artSchool, note: artNote, cta: artCta };

function caption(f) {
  const cap = (TIMING.captions || []).find((c) => f >= c.a && f <= c.b);
  if (!cap) return;
  const alpha = smooth(cap.a, cap.a + 4, f) * (1 - smooth(cap.b - 4, cap.b, f) * 0.45);
  const beat = BEATS[beatIndex(f)];
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.font = font('sans', 34, 700);
  const lines = wrapped(cap.text, 830, 'sans', 34, 700);
  const lineH = 44;
  let maxW = 0;
  ctx.font = font('sans', 34, 700);
  lines.forEach((l) => { maxW = Math.max(maxW, ctx.measureText(l).width); });
  const pw = Math.min(924, maxW + 76), ph = lines.length * lineH + 34;
  const px = (W - pw) / 2, py = 1652 - ph / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.46)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 10;
  roundRect(px, py, pw, ph, 24, beat.dark ? 'rgba(6,11,22,0.95)' : 'rgba(13,20,34,0.94)',
    beat.dark ? beat.accent + '66' : 'rgba(255,255,255,0.16)', 2);
  ctx.shadowColor = 'transparent';
  lines.forEach((line, i) => text(line, W / 2, py + 21 + lineH * (i + 0.5), 34, '#ffffff', 'sans', 700, 'center'));
  ctx.restore();
}

function beatIndex(f) {
  let idx = 0;
  const beats = TIMING ? TIMING.beats : [{ a: 0 }];
  for (let i = 1; i < beats.length; i++) if (f >= beats[i].a) idx = i;
  return idx;
}

function footer(beat, idx, f) {
  const x0 = 78, x1 = W - 78, y = 1818;
  const seg = (x1 - x0) / BEATS.length;
  for (let i = 0; i < BEATS.length; i++) {
    roundRect(x0 + i * seg + 4, y, seg - 10, 7, 4,
      i === idx ? beat.accent : (beat.dark ? 'rgba(255,255,255,0.16)' : 'rgba(15,23,42,0.13)'), null);
  }
  text('ALTRAWARE  ·  TANZANIA', x0, 1866, 18, beat.dark ? 'rgba(255,255,255,0.52)' : beat.muted, 'mono', 700);
  text(`${String(idx + 1).padStart(2, '0')} / 07`, x1, 1866, 18, beat.accent, 'mono', 700, 'right');
}

async function init() {
  await document.fonts.ready;
  const [t, img] = await Promise.all([
    fetch('./timing.json').then((r) => r.json()),
    new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error('logo load failed'));
      i.src = './assets/noellyne/altraware.png';
    }),
  ]);
  TIMING = t; LOGO = img;
  window.renderFrame(0);
  window.ready = true;
}

window.renderFrame = function renderFrame(f) {
  f = Math.max(0, Math.min((TIMING ? TIMING.total : 1057) - 1, f | 0));
  const idx = beatIndex(f);
  const beat = BEATS[idx];
  const lf = f - TIMING.beats[idx].a;
  background(beat, f, lf);
  chrome(beat, f, lf);
  cardShell(beat, f, lf, ART[beat.id]);
  caption(f);
  footer(beat, idx, f);
  drawGrain(f);
  const flash = (1 - smooth(0, 5, lf)) * (beat.dark ? 0.10 : 0.22);
  if (flash > 0.001) {
    ctx.fillStyle = beat.dark ? `rgba(125,211,252,${flash})` : `rgba(255,255,255,${flash})`;
    ctx.fillRect(0, 0, W, H);
  }
};

init().catch((e) => { console.error(e); window.err = String(e); });
