// Editorial artifacts for the Noellyne economics reel. Deterministic: depends only on (beat, f).
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const back = (t, s = 1.7) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const lerp = (a, b, t) => a + (b - a) * t;

function bag(ctx, x, y, w, h, body, trim, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  ctx.translate(x, y);
  // body
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, w * 0.10); ctx.fill();
  // flap
  ctx.fillStyle = trim;
  ctx.beginPath();
  ctx.moveTo(-w / 2 + w * 0.01, -h / 2 + 4);
  ctx.lineTo(w / 2 - w * 0.01, -h / 2 + 4);
  ctx.lineTo(w / 2 - w * 0.01, -h * 0.06);
  ctx.lineTo(-w / 2 + w * 0.01, h * 0.10);
  ctx.closePath(); ctx.fill();
  // stitch line
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([7, 7]);
  ctx.strokeRect(-w / 2 + 12, -h / 2 + 12, w - 24, h - 24);
  ctx.setLineDash([]);
  // handle
  ctx.strokeStyle = trim; ctx.lineWidth = Math.max(5, w * 0.035); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.arc(0, -h / 2 - 2, w * 0.20, Math.PI, Math.PI * 2); ctx.stroke();
  // clasp
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.roundRect(-w * 0.055, -h * 0.02, w * 0.11, h * 0.10, 4); ctx.fill();
  ctx.restore();
}

function mono(ctx, txt, x, y, size, color, align) {
  ctx.save(); ctx.font = '700 ' + size + 'px AltraMono, monospace'; ctx.fillStyle = color;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(txt, x, y); ctx.restore();
}

export function drawArtifact(ctx, beat, f, box) {
  const BX = box.x, BY = box.y, BW = box.w, BH = box.h;
  const p = clamp((f - beat.a) / Math.max(1, beat.b - beat.a));
  ctx.save();
  ctx.beginPath(); ctx.roundRect(BX + 2, BY + 2, BW - 4, BH - 4, 26); ctx.clip();
  ctx.fillStyle = beat.dark ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.025)';
  ctx.fillRect(BX, BY, BW, BH);
  // faint engineering grid
  ctx.strokeStyle = beat.dark ? 'rgba(255,255,255,0.05)' : 'rgba(15,23,42,0.05)'; ctx.lineWidth = 1;
  for (let gx = BX + 24; gx < BX + BW; gx += 46) { ctx.beginPath(); ctx.moveTo(gx, BY); ctx.lineTo(gx, BY + BH); ctx.stroke(); }
  for (let gy = BY + 24; gy < BY + BH; gy += 46) { ctx.beginPath(); ctx.moveTo(BX, gy); ctx.lineTo(BX + BW, gy); ctx.stroke(); }
  ctx.restore();
  if (beat.id === 'burn_price') drawPrice(ctx, beat, f, BX, BY, BW, BH, p);
  else if (beat.id === 'burn_collapse') drawShelf(ctx, beat, f, BX, BY, BW, BH, p);
  else if (beat.id === 'burn_cost') drawCost(ctx, beat, f, BX, BY, BW, BH, p);
  else drawBan(ctx, beat, f, BX, BY, BW, BH, p);
}

// ---------- beat 1: the price tag ----------
function drawPrice(ctx, beat, f, BX, BY, BW, BH, p) {
  const lf = f - beat.a;
  const cx = BX + BW * 0.66, cy = BY + BH * 0.50;
  bag(ctx, cx, cy + 12, 300, 216, '#efe0c8', '#3a2a1c', 1);
  // swing tag
  const swing = Math.sin(lf * 0.05) * 0.03 + (1 - smooth(0, 14, lf)) * 0.5;
  ctx.save();
  ctx.translate(BX + BW * 0.30, BY + BH * 0.22); ctx.rotate(-0.06 + swing);
  ctx.shadowColor = 'rgba(15,23,42,0.18)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#fffdf8';
  ctx.beginPath(); ctx.roundRect(-186, 0, 372, 168, 10); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#c9a227'; ctx.fillRect(-186, 0, 372, 8);
  mono(ctx, 'RETAIL PRICE', -160, 44, 20, '#8a7250');
  ctx.save(); ctx.font = '900 86px AltraSerif, Georgia, serif'; ctx.fillStyle = '#18181b';
  ctx.fillText('$2,000', -160, 124); ctx.restore();
  ctx.restore();
  // barcode
  ctx.save(); ctx.fillStyle = '#18181b';
  for (let i = 0; i < 34; i++) { const bx0 = BX + BW * 0.30 - 150 + i * 9; const bw0 = i % 3 === 0 ? 5 : 2; ctx.fillRect(bx0, BY + BH * 0.62, bw0, 54); }
  ctx.restore();
  mono(ctx, 'SKU 0041 / UNSOLD STOCK', BX + BW * 0.30 - 150, BY + BH * 0.62 + 82, 17, beat.muted);
  // UNSOLD stamp
  const sIn = smooth(0.42, 0.58, p);
  if (sIn > 0) {
    ctx.save();
    ctx.translate(BX + BW * 0.30, BY + BH * 0.88); ctx.rotate(-0.05);
    const sc = lerp(1.6, 1, sIn); ctx.scale(sc, sc); ctx.globalAlpha = clamp(sIn * 1.4, 0, 1);
    ctx.strokeStyle = beat.accent; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(-150, -34, 300, 66, 8); ctx.stroke();
    ctx.font = '900 42px AltraMono, monospace'; ctx.fillStyle = beat.accent; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('NEVER DISCOUNTED', 0, 0); ctx.restore();
  }
}

// ---------- beat 2: one discount, every price ----------
function drawShelf(ctx, beat, f, BX, BY, BW, BH, p) {
  const cols = 4, gap = 26;
  const cw = (BW - 120 - gap * (cols - 1)) / cols;
  const baseY = BY + BH * 0.66;
  for (let i = 0; i < cols; i++) {
    const x = BX + 60 + i * (cw + gap) + cw / 2;
    const isDisc = i === 0;
    const drop = isDisc ? 0 : smooth(0.35 + i * 0.05, 0.6 + i * 0.05, p) * 26;
    bag(ctx, x, baseY - 52 + drop, cw * 0.78, cw * 0.46, isDisc ? '#efe0c8' : '#d9d2c6', '#3a2a1c', isDisc ? 1 : 0.55 + 0.45 * (1 - drop / 26));
    mono(ctx, isDisc ? '$1,400' : '$1,820', x, baseY + 46, 24, isDisc ? beat.accent : beat.muted, 'center');
    if (!isDisc && drop > 6) {
      ctx.save(); ctx.strokeStyle = 'rgba(120,113,108,0.9)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 52, baseY + 40); ctx.lineTo(x + 52, baseY + 40); ctx.stroke(); ctx.restore();
    }
  }
  // discount flag on the first bag
  const fIn = back(smooth(0.22, 0.42, p));
  ctx.save();
  ctx.translate(BX + 60 + cw / 2, BY + BH * 0.30 - 40);
  ctx.scale(fIn, fIn); ctx.rotate(-0.05);
  ctx.fillStyle = beat.accent;
  ctx.beginPath(); ctx.roundRect(-92, -34, 184, 68, 8); ctx.fill();
  ctx.font = '900 34px AltraSans, sans-serif'; ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('-40%', 0, 1);
  ctx.restore();
  mono(ctx, 'ONE DISCOUNT  ·  EVERY OTHER PRICE FALLS', BX + 60, BY + BH - 62, 18, beat.muted);
  // trend arrow on the right edge
  ctx.save(); ctx.globalAlpha = clamp((p - 0.5) * 3, 0, 1);
  ctx.strokeStyle = beat.accent; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(BX + BW - 120, BY + BH - 110); ctx.lineTo(BX + BW - 120, BY + BH - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(BX + BW - 136, BY + BH - 72); ctx.lineTo(BX + BW - 120, BY + BH - 46); ctx.lineTo(BX + BW - 104, BY + BH - 72); ctx.stroke();
  ctx.restore();
}


// ---------- beat 3: the cost split ----------
function drawCost(ctx, beat, f, BX, BY, BW, BH, p) {
  const lf = f - beat.a;
  const barX = BX + 62, barW = BW - 124, barY = BY + BH * 0.40, barH = 104;
  const fill = smooth(0, 0.34, p);
  ctx.save();
  ctx.fillStyle = 'rgba(15,23,42,0.08)';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 6); ctx.fill();
  const costW = barW * 0.09 * fill;
  const margW = (barW - barW * 0.09) * fill;
  ctx.fillStyle = beat.ink;
  ctx.beginPath(); ctx.roundRect(barX, barY, Math.max(costW, 4), barH, 6); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.roundRect(barX + barW * 0.09, barY, Math.max(margW, 4), barH, 6); ctx.fill();
  ctx.restore();
  mono(ctx, '$180', barX + 4, barY - 22, 26, beat.ink);
  mono(ctx, '$1,820', barX + barW, barY - 22, 26, '#8a6d10', 'right');
  mono(ctx, 'TO MAKE', barX + 4, barY + barH + 34, 18, beat.muted);
  mono(ctx, 'PURE MARGIN', barX + barW, barY + barH + 34, 18, beat.muted, 'right');
  // fire mark
  const fl = 1 + Math.sin(lf * 0.14) * 0.04;
  ctx.save();
  ctx.translate(barX + 96, BY + BH * 0.80); ctx.scale(fl, fl);
  ctx.fillStyle = beat.accent;
  ctx.beginPath();
  ctx.moveTo(0, -44); ctx.bezierCurveTo(30, -18, 34, 6, 24, 22);
  ctx.bezierCurveTo(16, 36, -16, 36, -24, 22);
  ctx.bezierCurveTo(-34, 6, -22, -12, -6, -24);
  ctx.bezierCurveTo(-6, -6, 4, -8, 0, -44);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.save(); ctx.font = 'italic 700 46px AltraSerif, Georgia, serif'; ctx.fillStyle = beat.ink;
  ctx.fillText('burn it, protect the rest', barX + 150, BY + BH * 0.83); ctx.restore();
}

// ---------- beat 4: the ban ----------
function drawBan(ctx, beat, f, BX, BY, BW, BH, p) {
  const cx = BX + BW / 2, cy = BY + BH * 0.46;
  ctx.save();
  ctx.globalAlpha = 0.16;
  mono(ctx, 'LOI 2019-486  ·  ARTICLE 44  ·  DESTRUCTION DES INVENDUS', BX + 40, BY + 44, 15, beat.ink);
  ctx.restore();
  const sIn = back(smooth(0.12, 0.34, p), 2.2);
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(-0.075); ctx.scale(sIn, sIn);
  ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.roundRect(-300, -112, 600, 224, 14); ctx.stroke();
  ctx.font = '900 116px AltraSans, sans-serif'; ctx.fillStyle = '#e11d48';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('BANNED', 0, -8);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = clamp((p - 0.3) * 4, 0, 1);
  ctx.fillStyle = '#18181b';
  ctx.beginPath(); ctx.roundRect(cx - 236, cy + 96, 472, 74, 8); ctx.fill();
  ctx.font = '800 40px AltraMono, monospace'; ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('FRANCE  /  2019', cx, cy + 134);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = clamp((p - 0.55) * 4, 0, 1);
  mono(ctx, 'ALREADY ILLEGAL SINCE 2022 ACROSS THE EU', BX + BW - 44, BY + BH - 34, 17, beat.muted, 'right');
  ctx.restore();
}
