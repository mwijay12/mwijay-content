import { C, mono, sans, pill, clamp, lerp, smooth, out, back, fmt, fit, fitLines, W, H } from './core.js';
const ctx = document.getElementById('c').getContext('2d');

function label(t, x, y, color) {
  ctx.save(); ctx.font = '800 26px AltraMono, monospace'; ctx.fillStyle = color || C.dim;
  ctx.letterSpacing = '6px'; ctx.fillText(t, x, y); ctx.restore();
}

function rule(y, color, w) { ctx.fillStyle = color || C.line; ctx.fillRect(72, y, w || W - 144, 2); }

function centerText(t, y, size, color, weight, track) {
  sans(t, W / 2, y, size, color || C.ink, 'center', weight || 900, track || 0);
}

// ---------- 0 · HOOK ----------
export function hook(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  const a1 = out(clamp(lf / 12)), a2 = out(clamp((lf - 14) / 14));
  const s5 = back(clamp((lf - 58) / 18), 1.9);
  const s5o = clamp((lf - 58) / 12);
  const stamp = back(clamp((lf - Math.round(d * 0.52)) / 14), 2.2);

  const rise = 120 * (1 - a1);
  ctx.save(); ctx.globalAlpha = a1;
  sans('ACHA', W / 2, 500 + rise, 84, C.dim, 'center', 900, 10);
  ctx.restore();

  ctx.save(); ctx.globalAlpha = a2; const r2 = 90 * (1 - a2);
  fitLines(['KUPOTEZA', 'PESA ZAKO'], W / 2, 600 + r2, W - 160, 126, 80, 1.02, { color: C.ink, track: -2 });
  ctx.restore();

  if (lf > 40) {
    const p = out(clamp((lf - 40) / 18));
    ctx.save(); ctx.globalAlpha = p * (1 - s5o * 0.0);
    ctx.fillStyle = 'rgba(200,244,90,0.12)'; ctx.fillRect(72, 800 + 20 * (1 - p), W - 144, 6);
    ctx.restore();
  }

  if (s5o > 0) {
    ctx.save(); ctx.globalAlpha = s5o;
    const sc = 0.86 + 0.14 * s5;
    ctx.translate(W / 2, 1150); ctx.scale(sc, sc); ctx.translate(-W / 2, -1150);
    sans('SIRI', W / 2, 1050, 210, C.cream, 'center', 900, -4);
    sans('5', W / 2, 1340, 330, C.lime, 'center', 900, -10);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = s5o;
    centerText('ZA KIFEDHA', 1435, 64, C.ink, 800, 10);
    ctx.restore();
  }

  if (stamp > 0) {
    ctx.save();
    ctx.translate(W / 2, 1540); ctx.rotate(-0.055); ctx.scale(stamp, stamp);
    ctx.globalAlpha = clamp(stamp);
    ctx.fillStyle = C.red; ctx.beginPath(); ctx.roundRect(-360, -52, 720, 104, 8); ctx.fill();
    sans('YA TANO ITAKUSHANGAZA', 0, 18, 44, '#fff', 'center', 900, 1);
    ctx.restore();
  }
}

// ---------- 1 · CREDIT ----------
export function credit(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  const p = out(clamp(lf / (d * 0.45)));
  const val = lerp(300, 601, p);
  const cx = W / 2, cy = 1010, r = 300;
  const A0 = Math.PI * 0.78, A1 = Math.PI * 2.22;

  label('01 / ALAMA ZA MKOPO', 72, 300, C.lime);
  sans('KILA MALIPO', 72, 420, 96, C.ink, 'left', 900, -1);
  sans('YANAONEKANA', 72, 526, 96, C.dim, 'left', 900, -1);

  ctx.save();
  ctx.lineWidth = 34; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(246,241,230,0.10)';
  ctx.beginPath(); ctx.arc(cx, cy, r, A0, A1); ctx.stroke();
  const grd = ctx.createLinearGradient(cx - r, cy + r, cx + r, cy - r);
  grd.addColorStop(0, C.limeDeep); grd.addColorStop(1, C.lime);
  ctx.strokeStyle = grd;
  ctx.beginPath(); ctx.arc(cx, cy, r, A0, lerp(A0, A1, p)); ctx.stroke();
  ctx.restore();

  // ticks
  for (let i = 0; i <= 10; i++) {
    const ang = lerp(A0, A1, i / 10);
    const r0 = r - 62, r1 = r - 44;
    const on = i / 10 <= p + 0.001;
    ctx.strokeStyle = on ? 'rgba(246,241,230,0.55)' : 'rgba(246,241,230,0.13)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
    ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1); ctx.stroke();
  }

  sans(fmt(val), cx, cy + 84, 240, C.cream, 'center', 900, -6);
  mono('300', cx - r + 14, cy + r * 0.62, 26, 'rgba(246,241,230,0.4)', 'center');
  mono('850', cx + r - 14, cy + r * 0.62, 26, 'rgba(246,241,230,0.4)', 'center');
  mono('+301', cx, cy + 160, 34, C.lime, 'center');

  const chip = smooth(d * 0.55, d * 0.66, lf);
  if (chip > 0) {
    ctx.save(); ctx.globalAlpha = chip; ctx.translate(0, 18 * (1 - chip));
    pill('KODI YA NYUMBA KWA WAKATI', W / 2, 1500, 30, '#0a2419', C.lime, 'center');
    centerText('IKIRIPOTIWA', 1580, 34, C.dim, 700, 6);
    ctx.restore();
  }
}

// ---------- 2 · APR ----------
export function rate(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  const p = out(clamp((lf - d * 0.12) / (d * 0.5)));
  label('02 / RIBA YA KADI', 72, 300, C.lime);
  sans('SIMU MOJA.', 72, 430, 104, C.ink, 'left', 900, -1);
  sans('RIBA INAPUNGUA.', 72, 540, 72, C.dim, 'left', 800, -1);

  const bx = 150, bw = 780;
  // before bar
  mono('SASA', bx, 760, 28, C.dim);
  mono('24%', W - 150, 760, 64, C.cream, 'right');
  ctx.fillStyle = 'rgba(246,241,230,0.16)'; ctx.beginPath(); ctx.roundRect(bx, 790, bw, 84, 12); ctx.fill();

  // after bar
  const afterW = lerp(bw, bw * 0.875, p);
  mono('BAADA', bx, 990, 28, C.dim);
  mono(lerp(24, 21, p).toFixed(1) + '%', W - 150, 990, 64, C.lime, 'right');
  ctx.fillStyle = 'rgba(246,241,230,0.10)'; ctx.beginPath(); ctx.roundRect(bx, 1020, bw, 84, 12); ctx.fill();
  const g2 = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  g2.addColorStop(0, C.limeDeep); g2.addColorStop(1, C.lime);
  ctx.fillStyle = g2; ctx.beginPath(); ctx.roundRect(bx, 1020, afterW, 84, 12); ctx.fill();
  // removed sliver
  if (p > 0.02) {
    ctx.fillStyle = C.red; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.roundRect(bx + afterW, 1020, Math.max(2, bw - afterW), 84, 12); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // saving callout
  const sp = smooth(d * 0.5, d * 0.62, lf);
  if (sp > 0) {
    ctx.save(); ctx.globalAlpha = sp; ctx.translate(0, 20 * (1 - sp));
    mono('RIBA INAWEZA KUPUNGUA', 150, 1250, 26, C.dim);
    sans('1% – 3%', 150, 1400, 132, C.lime, 'left', 900, -2);
    centerText('KWA MWAKA · BILA KUBADILISHA MKOPO', 1490, 28, C.dim, 700, 2);
    ctx.restore();
  }
}

// ---------- 3 · SHIELD ----------
export function shield(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  const p = out(clamp(lf / (d * 0.55)));
  const val = lerp(0, 2000, p);
  label('03 / AKIBA YA DHARURA', 72, 300, C.lime);
  sans('NGAO YAKO.', 72, 420, 104, C.ink, 'left', 900);

  const cx = W / 2, cy = 1010, sw = 250, sh = 300;
  const shieldPath = (inset) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 300 + inset);
    ctx.lineTo(cx + 250 - inset, cy - 190 + inset);
    ctx.lineTo(cx + 250 - inset, cy + 20);
    ctx.quadraticCurveTo(cx + 250 - inset, cy + 240, cx, cy + 320 - inset);
    ctx.quadraticCurveTo(cx - 250 + inset, cy + 240, cx - 250 + inset, cy + 20);
    ctx.lineTo(cx - 250 + inset, cy - 190 + inset);
    ctx.closePath();
  };
  ctx.save(); shieldPath(0);
  ctx.fillStyle = 'rgba(200,244,90,0.07)'; ctx.fill();
  ctx.strokeStyle = 'rgba(200,244,90,0.45)'; ctx.lineWidth = 6; ctx.stroke();
  ctx.clip();
  const fillH = 640 * p, fy = cy + 330 - fillH;
  const gg = ctx.createLinearGradient(0, fy, 0, cy + 330);
  gg.addColorStop(0, 'rgba(200,244,90,0.85)'); gg.addColorStop(1, 'rgba(164,217,47,0.55)');
  ctx.fillStyle = gg; ctx.fillRect(cx - 260, fy, 520, fillH);
  ctx.restore();

  sans('$' + fmt(val), cx, cy + 40, 128, '#0a2419', 'center', 900, -3);
  mono('AKIBA YA DHARURA', cx, cy + 96, 24, 'rgba(10,36,25,0.65)', 'center');

  // incoming debt arrows
  const shots = [[0.30, -1], [0.46, 1], [0.62, -1]];
  for (const [at, dir] of shots) {
    const t0 = Math.floor(d * at), lt = lf - t0;
    if (lt < 0 || lt > 26) continue;
    const k = clamp(lt / 18);
    const y = cy - 120 + (dir > 0 ? 160 : 0);
    const x0 = dir > 0 ? W + 80 : -80, x1 = dir > 0 ? cx + 330 : cx - 330;
    const x = lerp(x0, x1, out(k));
    ctx.save(); ctx.globalAlpha = 1 - smooth(0.7, 1, k);
    ctx.fillStyle = C.red;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - dir * 60, y - 26); ctx.lineTo(x - dir * 60, y + 26); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - dir * 150, y - 5, 92, 10);
    ctx.restore();
  }
  const sp = smooth(d * 0.62, d * 0.72, lf);
  if (sp > 0) {
    ctx.save(); ctx.globalAlpha = sp;
    centerText('DENI LA DHARURA HALIKUINGII', 1520, 34, C.ink, 800, 1);
    ctx.restore();
  }
}

// ---------- 4 · QUOTES ----------
export function quotes(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  label('04 / LINGANISHA MAKADIRIO', 72, 300, C.lime);
  sans('WAKOPESHAJI 4+', 72, 420, 104, C.ink, 'left', 900);
  const cards = [['BENKI A', '9.2%'], ['BENKI B', '8.4%'], ['BENKI C', '7.9%'], ['BENKI D', '7.1%']];
  const cw = 420, ch = 190, gx = 60, gy = 54;
  for (let i = 0; i < 4; i++) {
    const t0 = 6 + i * 7, k = clamp((lf - t0) / 16);
    if (k <= 0) continue;
    const e = back(k, 1.6);
    const col = i % 2, row = Math.floor(i / 2);
    const x = 78 + col * (cw + gx), y = 540 + row * (ch + gy);
    ctx.save(); ctx.globalAlpha = clamp(k * 1.4);
    ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(0.9 + 0.1 * e, 0.9 + 0.1 * e); ctx.translate(-(x + cw / 2), -(y + ch / 2));
    ctx.fillStyle = i === 3 ? 'rgba(200,244,90,0.14)' : 'rgba(246,241,230,0.06)';
    ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 20); ctx.fill();
    ctx.strokeStyle = i === 3 ? C.lime : 'rgba(246,241,230,0.14)'; ctx.lineWidth = i === 3 ? 4 : 2; ctx.stroke();
    mono(cards[i][0], x + 32, y + 58, 24, C.dim);
    sans(cards[i][1], x + 32, y + 148, 76, i === 3 ? C.lime : C.ink, 'left', 900);
    ctx.restore();
  }
  const sp = smooth(d * 0.56, d * 0.66, lf);
  if (sp > 0) {
    ctx.save(); ctx.globalAlpha = sp; ctx.translate(0, 22 * (1 - sp));
    mono('TOFAUTI YA MAKADIRIO', W / 2, 1110, 26, C.dim, 'center');
    sans('$1,200', W / 2, 1250, 150, C.lime, 'center', 900, -2);
    centerText('KILA MWAKA · MIKOPO YA MIAKA 30', 1318, 28, C.dim, 700, 1);
    ctx.restore();
  }
}

// ---------- 5 · TERM ----------
export function term(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  const p = out(clamp(lf / (d * 0.5)));
  label('05 / MIAKA 50 DHIDI YA 30', 72, 300, C.lime);
  sans('UNAKODI NYUMBA', 72, 410, 84, C.ink, 'left', 900);
  sans('YAKO.', 72, 496, 84, C.ink, 'left', 900);

  const base = 1380, bw = 240, x1 = 250, x2 = 590;
  const h1 = 250 * p, h2 = 450 * p;
  // bars
  ctx.fillStyle = 'rgba(246,241,230,0.22)'; ctx.beginPath(); ctx.roundRect(x1, base - h1, bw, h1, 14); ctx.fill();
  const g = ctx.createLinearGradient(0, base - h2, 0, base);
  g.addColorStop(0, C.red); g.addColorStop(1, 'rgba(255,59,48,0.55)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(x2, base - h2, bw, h2, 14); ctx.fill();
  mono('30 MIAKA', x1 + bw / 2, base + 52, 24, C.dim, 'center');
  mono('50 MIAKA', x2 + bw / 2, base + 52, 24, C.dim, 'center');
  sans('$700K', x1, base - h1 - 26, 66, C.ink, 'left', 900);
  sans('$1.3M', x2, base - h2 - 26, 66, C.red, 'left', 900);
  mono('JUMLA YA RIBA UNAYOLIPA', 72, 620, 24, C.dim);

  const sp = smooth(d * 0.58, d * 0.68, lf);
  if (sp > 0) {
    ctx.save(); ctx.globalAlpha = sp; ctx.translate(0, 20 * (1 - sp));
    ctx.fillStyle = 'rgba(255,59,48,0.16)'; ctx.beginPath(); ctx.roundRect(72, 1490, W - 144, 118, 16); ctx.fill();
    mono('MKOPO WA $500,000', 112, 1534, 24, C.dim);
    sans('+90%', 112, 1588, 46, C.red, 'left', 900);
    mono('ZAIDI YA RIBA', 300, 1588, 34, C.ink);
    ctx.restore();
  }
}

// ---------- 6 · OUTRO ----------
export function outro(sec, f) {
  const lf = f - sec.a, d = sec.b - sec.a;
  const a = out(clamp(lf / 14));
  ctx.save(); ctx.globalAlpha = a;
  const halo = 0.5 + 0.5 * Math.sin(f * 0.09);
  ctx.save(); ctx.globalAlpha = 0.10 + 0.10 * halo;
  const hg = ctx.createRadialGradient(W / 2, 700, 60, W / 2, 700, 520);
  hg.addColorStop(0, 'rgba(200,244,90,0.9)'); hg.addColorStop(1, 'rgba(200,244,90,0)');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(W / 2, 700, 520, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  label('SWALI LA MWISHO', 72, 380, C.lime);
  fitLines(['UKWELI UPI'], W / 2, 620, W - 160, 140, 90, 1.0, { color: C.ink, track: -2 });
  fitLines(['UMEGUSA?'], W / 2, 770, W - 160, 140, 90, 1.0, { color: C.lime, track: -2 });
  ctx.restore();

  const chips = ['1', '2', '3', '4', '5'];
  for (let i = 0; i < 5; i++) {
    const k = out(clamp((lf - 30 - i * 5) / 12));
    if (k <= 0) continue;
    ctx.save(); ctx.globalAlpha = k;
    const x = 190 + i * 150, y = 980;
    ctx.strokeStyle = i === 4 ? C.red : 'rgba(246,241,230,0.3)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 46, 0, Math.PI * 2); ctx.stroke();
    sans(chips[i], x, y + 18, 46, i === 4 ? C.red : C.ink, 'center', 900);
    ctx.restore();
  }

  const sp = smooth(d * 0.5, d * 0.62, lf);
  if (sp > 0) {
    ctx.save(); ctx.globalAlpha = sp; ctx.translate(0, 22 * (1 - sp));
    pill('1 – 5? ANDIKA KWENYE COMMENTS', W / 2, 1150, 30, '#0a2419', C.lime, 'center');
    ctx.restore();
    const sp2 = smooth(d * 0.66, d * 0.76, lf);
    if (sp2 > 0) {
      ctx.save(); ctx.globalAlpha = sp2;
      pill('FOLLOW KWA MBINU ZAIDI', W / 2, 1272, 30, C.ink, 'rgba(255,59,48,0.92)', 'center');
      ctx.restore();
    }
  }
}

export const SCENES = { hook, credit, rate, shield, quotes, term, outro };