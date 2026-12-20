// Altraware Technology - Siri za Tech TZ #01: API Key Leak (Noellyne Swahili cut, 34s / 60fps)
// 2D artifact band painters. Every artifact lives inside the single editorial band card (x 80..960, y 388..918).
// Right safe margin >= 120px (content right edge <= 960), nothing below y=894 inside the band.
import {
  C, clamp, lerp, smooth, easeOut, easeOutBack, easeInOut, rr, card, T, pill, line, iconTile,
  iconGlobe, iconKey, iconBookmark, iconAlert, iconCheck, iconCross, iconChat, iconLockOpen, iconLock,
  ghMark, iconShare, iconCamera, iconMusicNote, iconHeart, iconArrowsRotate, iconPhone,
} from './kit.js';

const tw = (g, s, f) => { g.save(); g.font = f; const w = g.measureText(s).width; g.restore(); return w; };

function rise(g, p, fn, dy = 20) {
  if (p <= 0) return;
  g.save(); g.globalAlpha *= clamp(p * 2.4); g.translate(0, (1 - easeOut(p)) * dy); fn(); g.restore();
}

function popIn(g, p, cx, cy, fn, dy = 24, s = 1.6) {
  if (p <= 0) return;
  const k = clamp(easeOutBack(p, s), 0, 1.14);
  g.save(); g.globalAlpha *= clamp(p * 3.4);
  g.translate(cx, cy + (1 - clamp(easeOut(p))) * dy); g.scale(lerp(0.86, 1, k), lerp(0.86, 1, k)); g.translate(-cx, -cy);
  fn(); g.restore();
}

// Cover-fit an image into a rounded frame (focus point 0..1)
function cover(g, img, x, y, w, h, r = 0, fy = 0.5, fx = 0.5) {
  g.save();
  if (r > 0) { rr(g, x, y, w, h, r); g.clip(); } else { g.beginPath(); g.rect(x, y, w, h); g.clip(); }
  if (img && img.width) {
    const sc = Math.max(w / img.width, h / img.height);
    const dw = img.width * sc, dh = img.height * sc;
    g.drawImage(img, x + (w - dw) * fx, y + (h - dh) * fy, dw, dh);
  } else {
    const gr = g.createLinearGradient(x, y, x + w, y + h);
    gr.addColorStop(0, '#CBD5E1'); gr.addColorStop(1, '#94A3B8');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
  g.restore();
}

// Flow proof photo inside a crisp white frame
function photo(g, img, x, y, w, h, r = 22, fy = 0.45) {
  g.save();
  g.shadowColor = 'rgba(11,18,32,0.20)'; g.shadowBlur = 28; g.shadowOffsetY = 12;
  g.fillStyle = C.card; rr(g, x, y, w, h, r); g.fill();
  g.restore();
  cover(g, img, x + 5, y + 5, w - 10, h - 10, Math.max(4, r - 4), fy);
  g.save(); g.strokeStyle = 'rgba(11,18,32,0.14)'; g.lineWidth = 2; rr(g, x, y, w, h, r); g.stroke(); g.restore();
}

// Rubber stamp box (rotated)
function stampBox(g, label, cx, cy, rot, col, size = 24, bg = null) {
  const F = `800 ${size}px Sora, sans-serif`;
  g.save(); g.translate(cx, cy); g.rotate(rot * Math.PI / 180);
  g.font = F; const w = g.measureText(label).width + size * 1.15;
  const h = size * 1.74;
  if (bg) { g.fillStyle = bg; rr(g, -w / 2, -h / 2, w, h, 9); g.fill(); }
  g.strokeStyle = col; g.lineJoin = 'round';
  g.lineWidth = Math.max(3, size * 0.14); rr(g, -w / 2, -h / 2, w, h, 9); g.stroke();
  g.lineWidth = Math.max(1.5, size * 0.055); rr(g, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, 5); g.stroke();
  g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 0, 2);
  g.restore();
}

// ---------------------------------------------------------------------------------------------
// 00 HOOK - leaked API-key screenshot (already visible, red-crossed at frame 0) + post mockup
// ---------------------------------------------------------------------------------------------
function hook(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.hook;
  const hit = smooth(at('L01', 'anachukua', { off: -0.06 }), at('L01', 'anachukua', { off: 0.14 }), lt);

  // LEFT: leaked .env code card (visible at frame 0)
  {
    const x = 104, y = 412, w = 472, h = 440, r = 24;
    g.save();
    g.shadowColor = 'rgba(11,18,32,0.30)'; g.shadowBlur = 34; g.shadowOffsetY = 14;
    g.fillStyle = C.night; rr(g, x, y, w, h, r); g.fill();
    g.restore();
    g.save(); g.strokeStyle = 'rgba(247,243,232,0.10)'; g.lineWidth = 2; rr(g, x, y, w, h, r); g.stroke(); g.restore();

    for (let i = 0; i < 3; i++) {
      g.fillStyle = ['#F87171', '#FBBF24', '#34D399'][i];
      g.beginPath(); g.arc(x + 28 + i * 22, y + 30, 6.5, 0, Math.PI * 2); g.fill();
    }
    T(g, 'SCREENSHOT · .env', x + 104, y + 36, '700 16px "JetBrains Mono", monospace', 'rgba(247,243,232,0.55)', 'left', 0, 1.1);
    line(g, x, y + 54, x + w, y + 54, 'rgba(247,243,232,0.10)', 1.5, 'butt');

    // line 1
    const F1 = '700 24px "JetBrains Mono", monospace';
    T(g, 'IG_API_KEY', x + 54, y + 98, F1, C.lime);
    T(g, ' =', x + 54 + tw(g, 'IG_API_KEY', F1), y + 98, F1, 'rgba(247,243,232,0.45)');

    // key value chip
    const chX = x + 34, chY = y + 116, chW = w - 68, chH = 64;
    g.save(); g.fillStyle = 'rgba(201,242,78,0.10)'; rr(g, chX, chY, chW, chH, 14); g.fill();
    g.strokeStyle = C.lime; g.lineWidth = 2.5; rr(g, chX, chY, chW, chH, 14); g.stroke(); g.restore();
    iconKey(g, chX + 30, chY + 32, 30, C.lime, 3.2);
    T(g, '"IGQVJ…9xK2_LIVE"', chX + 56, chY + 40, '700 25px "JetBrains Mono", monospace', C.lime);
    if (hit > 0) {
      g.save(); g.strokeStyle = `rgba(255,93,93,${(0.95 * hit).toFixed(3)})`; g.lineWidth = 3.2;
      rr(g, chX, chY, chW, chH, 14); g.stroke(); g.restore();
    }

    // line 2
    T(g, 'FB_APP_SECRET', x + 54, y + 228, '600 20px "JetBrains Mono", monospace', 'rgba(247,243,232,0.62)');
    T(g, '"8f2c…a91d"', x + 54, y + 262, '500 20px "JetBrains Mono", monospace', 'rgba(251,191,36,0.82)');

    // line 3
    T(g, 'STRIPE_KEY', x + 54, y + 320, '600 20px "JetBrains Mono", monospace', 'rgba(247,243,232,0.45)');
    T(g, '"sk_live_…"', x + 54, y + 354, '500 20px "JetBrains Mono", monospace', 'rgba(247,243,232,0.38)');

    // RED X (full at frame 0)
    g.save();
    g.strokeStyle = C.red; g.lineWidth = 15; g.lineCap = 'round';
    g.shadowColor = 'rgba(226,61,61,0.45)'; g.shadowBlur = 14; g.shadowOffsetY = 0;
    g.beginPath();
    g.moveTo(x + 30, y + 76); g.lineTo(x + w - 30, y + 300);
    g.moveTo(x + w - 30, y + 76); g.lineTo(x + 30, y + 300);
    g.stroke();
    g.restore();

    // LEAKED stamp
    stampBox(g, 'LEAKED', x + 368, y + 392, -7, '#FF5D5D', 23, 'rgba(11,18,32,0.72)');
    T(g, 'mteja_dev · repo', x + 34, y + 414, '500 14px "JetBrains Mono", monospace', 'rgba(247,243,232,0.35)');
  }

  // RIGHT: social post mockup with the Flow proof photo
  {
    const x = 602, y = 412, w = 334, h = 352;
    card(g, x, y, w, h, { r: 22, blur: 28, sy: 12 });
    const av = g.createLinearGradient(x + 18, y + 22, x + 52, y + 52);
    av.addColorStop(0, '#FB923C'); av.addColorStop(1, '#DC2626');
    g.fillStyle = av; g.beginPath(); g.arc(x + 34, y + 34, 17, 0, Math.PI * 2); g.fill();
    T(g, 'm', x + 34, y + 40, '800 18px Sora, sans-serif', C.card, 'center');
    T(g, 'mteja_dev', x + 60, y + 33, '700 20px Inter, sans-serif', C.ink);
    T(g, 'Sasa hivi · Post', x + 60, y + 54, '500 14px "JetBrains Mono", monospace', C.muted);

    cover(g, proof, x + 14, y + 68, w - 28, 224, 12, 0.45);
    g.save(); g.strokeStyle = 'rgba(11,18,32,0.12)'; g.lineWidth = 2; rr(g, x + 14, y + 68, w - 28, 224, 12); g.stroke(); g.restore();
    pill(g, 'SCREENSHOT · KEY', x + 26, y + 80, { font: '700 13px "JetBrains Mono", monospace', bg: 'rgba(11,18,32,0.80)', fg: C.lime, dot: true, padX: 12, h: 28, r: 14 });

    const fy = y + 320;
    iconHeart(g, x + 32, fy, 22, C.red, 2.4);
    T(g, '1.2K', x + 48, fy + 6, '600 17px "JetBrains Mono", monospace', C.muted);
    iconChat(g, x + 122, fy, 22, C.muted, 2.6);
    T(g, '84', x + 142, fy + 6, '600 17px "JetBrains Mono", monospace', C.muted);
    iconShare(g, x + 200, fy, 22, C.muted, 2.6);
    T(g, 'Share', x + 218, fy + 6, '600 17px "JetBrains Mono", monospace', C.muted);
  }

  // Red "account stolen" badge
  const tB = at('L01', 'hacker', { off: -0.04 });
  const bp = smooth(tB, tB + 0.26, lt);
  if (bp > 0) {
    popIn(g, bp, 769, 818, () => {
      g.save(); g.shadowColor = 'rgba(226,61,61,0.38)'; g.shadowBlur = 24; g.shadowOffsetY = 10;
      g.fillStyle = C.red; rr(g, 602, 784, 334, 68, 20); g.fill(); g.restore();
      iconAlert(g, 636, 818, 30, C.cream, 3.8);
      T(g, 'AKAUNTI IMEIBIWA', 664, 828, '800 24px Sora, sans-serif', C.cream);
    }, 18, 1.7);
  }
  const lp = smooth(at('L01', 'leo', { off: -0.04 }), at('L01', 'leo', { off: 0.14 }), lt);
  if (lp > 0) {
    rise(g, lp, () => T(g, 'POST → SCREENSHOT → KEY → HACK', 769, 886, '700 14px "JetBrains Mono", monospace', C.redInk, 'center', 0, 1.1), 10);
  }
}

// ---------------------------------------------------------------------------------------------
// 01 SABABU - what an API key is
// ---------------------------------------------------------------------------------------------
function sababu(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.sababu;
  const A = '#2563eb';

  const pp = smooth(0.02, 0.24, lt);
  if (pp > 0) rise(g, pp, () => photo(g, proof, 104, 414, 256, 388, 22, 0.42), 22);

  const kp = smooth(at('L02', 'key', { off: -0.10 }), at('L02', 'key', { off: 0.18 }), lt);
  if (kp > 0) {
    popIn(g, kp, 232, 843, () => {
      g.save(); g.fillStyle = C.night; rr(g, 104, 816, 256, 54, 27); g.fill(); g.restore();
      iconKey(g, 138, 843, 28, C.lime, 3.4);
      T(g, 'API KEY = FUNGUO', 160, 849, '700 17px "JetBrains Mono", monospace', C.lime);
    }, 14, 1.5);
  }

  const cp = smooth(0.04, 0.28, lt);
  if (cp <= 0) return;
  rise(g, cp, () => {
    card(g, 384, 414, 552, 470, { r: 26, blur: 28, sy: 12 });
    T(g, 'JINSI API KEY INAFANYA KAZI', 410, 448, '700 15px "JetBrains Mono", monospace', A, 'left', 0, 1.3);

    const tA = { x: 408, y: 468, w: 150, h: 112 };
    const tB = { x: 700, y: 468, w: 212, h: 112 };
    const smallTile = (t, label, tint, ink, icon) => {
      g.save(); g.fillStyle = tint; rr(g, t.x, t.y, t.w, t.h, 18); g.fill();
      g.strokeStyle = 'rgba(11,18,32,0.08)'; g.lineWidth = 2; rr(g, t.x, t.y, t.w, t.h, 18); g.stroke(); g.restore();
      icon(g, t.x + t.w / 2, t.y + 44);
      T(g, label, t.x + t.w / 2, t.y + 96, '700 19px Inter, sans-serif', C.ink, 'center');
    };

    // dashed link behind tiles
    g.save(); g.setLineDash([8, 7]); g.strokeStyle = 'rgba(37,99,235,0.45)'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(520, 522); g.lineTo(760, 522); g.stroke(); g.restore();

    smallTile(tA, 'App yako', '#EEF2FF', C.indigo, (gg, cx, cy) => iconPhone(gg, cx, cy, 44, C.indigo, 3.2));
    smallTile(tB, 'Akaunti yako', '#FEF3C7', '#B45309', (gg, cx, cy) => iconLockOpen(gg, cx, cy, 44, '#B45309', 3.4));

    const aki = at('L02', 'akiipata', { off: -0.05 });
    if (lt > aki && lt < aki + 0.65) {
      const q = clamp((lt - aki) / 0.65);
      g.save(); g.strokeStyle = `rgba(217,119,6,${((1 - q) * 0.65).toFixed(3)})`; g.lineWidth = 6;
      g.beginPath(); g.arc(624, 522, 40 + q * 30, 0, Math.PI * 2); g.stroke(); g.restore();
    }
    const keyT = at('L02', 'key', { off: -0.08 });
    const ks = clamp(easeOutBack(clamp((lt - keyT) / 0.28), 1.6), 0, 1.14);
    if (ks > 0) {
      g.save(); g.translate(624, 522); g.scale(ks, ks); g.translate(-624, -522);
      g.save(); g.shadowColor = 'rgba(217,119,6,0.35)'; g.shadowBlur = 20;
      g.fillStyle = '#FEF3C7'; g.beginPath(); g.arc(624, 522, 40, 0, Math.PI * 2); g.fill(); g.restore();
      g.strokeStyle = '#D97706'; g.lineWidth = 3; g.beginPath(); g.arc(624, 522, 40, 0, Math.PI * 2); g.stroke();
      iconKey(g, 624, 520, 46, '#B45309', 4.2);
      g.restore();
    }

    if (aki > 0 && lt >= aki) {
      const a = smooth(aki, aki + 0.2, lt) * (0.55 + 0.35 * Math.sin((lt - aki) * 7));
      g.save(); g.strokeStyle = `rgba(217,119,6,${clamp(a).toFixed(3)})`; g.lineWidth = 3.5; rr(g, tB.x, tB.y, tB.w, tB.h, 18); g.stroke(); g.restore();
    }

    // accounts unlocked row
    T(g, 'Inafungua:', 410, 628, '700 16px "JetBrains Mono", monospace', C.muted);
    const igP = smooth(at('L02', 'instagram', { off: -0.10 }), at('L02', 'instagram', { off: 0.16 }), lt);
    if (igP > 0) {
      popIn(g, igP, 600, 622, () => {
        g.save(); g.fillStyle = '#FCE7F3'; rr(g, 516, 598, 168, 48, 14); g.fill();
        g.strokeStyle = 'rgba(219,39,119,0.35)'; g.lineWidth = 2; rr(g, 516, 598, 168, 48, 14); g.stroke(); g.restore();
        iconCamera(g, 542, 622, 26, '#DB2777', 3.0);
        T(g, 'Instagram', 564, 628, '700 18px Inter, sans-serif', '#9D174D');
      }, 14, 1.5);
    }
    const fbP = smooth(at('L02', 'facebook', { off: -0.10 }), at('L02', 'facebook', { off: 0.16 }), lt);
    if (fbP > 0) {
      popIn(g, fbP, 798, 622, () => {
        g.save(); g.fillStyle = '#DBEAFE'; rr(g, 712, 598, 170, 48, 14); g.fill();
        g.strokeStyle = 'rgba(37,99,235,0.35)'; g.lineWidth = 2; rr(g, 712, 598, 170, 48, 14); g.stroke(); g.restore();
        g.fillStyle = '#2563EB'; g.beginPath(); g.arc(738, 622, 12, 0, Math.PI * 2); g.fill();
        T(g, 'f', 738, 629, '800 19px Sora, sans-serif', '#FFFFFF', 'center');
        T(g, 'Facebook', 758, 628, '700 18px Inter, sans-serif', '#1D4ED8');
      }, 14, 1.5);
    }
    if (igP > 0 && fbP > 0) {
      g.save(); g.globalAlpha = clamp(fbP * 2);
      T(g, 'au', 698, 628, '700 14px "JetBrains Mono", monospace', C.ink, 'center');
      g.restore();
    }

    // password panel
    g.save(); g.fillStyle = C.night; rr(g, 408, 662, 504, 202, 20); g.fill();
    g.strokeStyle = 'rgba(247,243,232,0.08)'; g.lineWidth = 2; rr(g, 408, 662, 504, 202, 20); g.stroke(); g.restore();
    T(g, 'PASSWORD', 432, 696, '700 15px "JetBrains Mono", monospace', 'rgba(247,243,232,0.55)', 'left', 0, 1.5);

    const hui = at('L02', 'huingia', { off: -0.05 });
    const hp = smooth(hui, hui + 0.2, lt);
    if (hp > 0) {
      const F = '700 15px "JetBrains Mono", monospace';
      const label = 'BILA PASSWORD';
      const w = tw(g, label, F) + 32;
      popIn(g, hp, 896 - w / 2, 690, () => pill(g, label, 896 - w, 674, { font: F, bg: C.red, fg: C.cream, padX: 16, h: 32, r: 16 }), 10, 1.5);
    }

    g.save(); g.fillStyle = C.night2; rr(g, 432, 714, 310, 60, 14); g.fill();
    g.strokeStyle = 'rgba(247,243,232,0.16)'; g.lineWidth = 2; rr(g, 432, 714, 310, 60, 14); g.stroke(); g.restore();
    T(g, '••••••••', 456, 756, '700 30px "JetBrains Mono", monospace', hp > 0.4 ? 'rgba(247,243,232,0.32)' : 'rgba(247,243,232,0.85)');
    if (hp > 0) {
      const sw = easeOut(clamp((lt - hui) / 0.30));
      g.save(); g.strokeStyle = C.red; g.lineWidth = 5; g.lineCap = 'round'; g.shadowColor = 'rgba(226,61,61,0.5)'; g.shadowBlur = 8;
      g.beginPath(); g.moveTo(450, 745); g.lineTo(450 + 220 * sw, 745); g.stroke(); g.restore();
    }

    // lock state
    g.save();
    if (hp > 0.4) {
      g.fillStyle = 'rgba(226,61,61,0.18)'; g.beginPath(); g.arc(790, 744, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(226,61,61,0.6)'; g.lineWidth = 3; g.beginPath(); g.arc(790, 744, 30, 0, Math.PI * 2); g.stroke();
      iconLockOpen(g, 790, 742, 34, '#F87171', 3.6);
    } else {
      g.fillStyle = 'rgba(247,243,232,0.06)'; g.beginPath(); g.arc(790, 744, 30, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(247,243,232,0.16)'; g.lineWidth = 3; g.beginPath(); g.arc(790, 744, 30, 0, Math.PI * 2); g.stroke();
      iconLock(g, 790, 744, 32, C.amber, 3.4);
    }
    g.restore();

    // status line
    const ak2 = smooth(at('L02', 'akiipata', { off: -0.05 }), at('L02', 'akiipata', { off: 0.2 }), lt);
    if (ak2 > 0 && hp < 0.5) {
      g.save(); g.globalAlpha = clamp(ak2 * 2.2) * (1 - smooth(0.2, 0.5, hp));
      iconAlert(g, 450, 832, 26, '#FBBF24', 3.4);
      T(g, 'MTU AMEIPATA KEY!', 476, 840, '800 24px Sora, sans-serif', '#FCD34D');
      g.restore();
    }
    if (hp > 0) {
      rise(g, hp, () => {
        iconAlert(g, 452, 832, 28, '#F87171', 3.8);
        T(g, 'AMEINGIA BILA PASSWORD', 480, 842, '800 26px Sora, sans-serif', '#FCA5A5');
      }, 12);
    }
  }, 26);
}

// ---------------------------------------------------------------------------------------------
// 02 VYUJO - where the keys actually leak (2x2 channel tiles)
// ---------------------------------------------------------------------------------------------
function vyujo(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.vyujo;
  const V = '#7c3aed';

  const pp = smooth(0.02, 0.24, lt);
  if (pp > 0) rise(g, pp, () => photo(g, proof, 104, 414, 250, 372, 22, 0.42), 22);

  const mutedT = smooth(0.10, 0.34, lt);
  const luj = smooth(at('L03', 'bila', { off: -0.06 }), at('L03', 'bila', { off: 0.22 }), lt);
  if (mutedT > 0 && luj <= 0) {
    g.save(); g.globalAlpha = clamp(mutedT * 2.2);
    T(g, 'MAHALI KEY INAVUJA', 229, 842, '700 15px "JetBrains Mono", monospace', C.muted, 'center', 0, 1.2);
    g.restore();
  }
  if (luj > 0) {
    popIn(g, luj, 229, 835, () => {
      g.save(); g.fillStyle = C.red; rr(g, 104, 808, 250, 54, 27); g.fill(); g.restore();
      iconAlert(g, 138, 835, 26, C.cream, 3.4);
      T(g, 'BILA KUJUA!', 164, 843, '800 24px Sora, sans-serif', C.cream);
    }, 16, 1.6);
  }

  const hp = smooth(0.08, 0.30, lt);
  if (hp > 0) rise(g, hp, () => T(g, '4 MAHALI KEY INAVUJA', 384, 448, '700 15px "JetBrains Mono", monospace', V, 'left', 0, 1.3), 14);

  const tiles = [
    { x: 384, y: 464, key: 'screenshots', title: 'Screenshots', sub: 'picha ya screen', tint: '#E0E7FF', col: C.indigo, icon: (gg, cx, cy, s) => iconCamera(gg, cx, cy, s, C.indigo, 3.4) },
    { x: 668, y: 464, key: 'whatsapp', title: 'WhatsApp', sub: 'groups & status', tint: C.greenBg, col: C.green, icon: (gg, cx, cy, s) => iconChat(gg, cx, cy, s, C.green, 3.4) },
    { x: 384, y: 666, key: 'tiktok', title: 'TikTok', sub: 'video & comments', tint: C.cyanBg, col: '#0E7490', icon: (gg, cx, cy, s) => iconMusicNote(gg, cx, cy, s * 1.35, '#0E7490') },
    { x: 668, y: 666, key: 'repos', title: 'GitHub repos', sub: 'public repos', tint: C.violetBg, col: C.violet, icon: (gg, cx, cy, s) => ghMark(gg, cx, cy, s * 1.65, C.violet) },
  ];
  tiles.forEach((t, i) => {
    const W = 268, H = 186;
    const t0 = 0.42 + i * 0.26;   // fast stagger: all 4 channels land by ~1.2s (no lingering "?" slots)
    const p = smooth(t0, t0 + 0.26, lt);
    if (p <= 0) {
      // ghost placeholder so the grid holds shape before the channel lands
      g.save(); g.fillStyle = 'rgba(255,255,255,0.38)'; rr(g, t.x, t.y, W, H, 22); g.fill();
      g.strokeStyle = 'rgba(124,58,237,0.22)'; g.lineWidth = 2.5; g.setLineDash([9, 8]); rr(g, t.x, t.y, W, H, 22); g.stroke();
      g.setLineDash([]); T(g, '?', t.x + W / 2, t.y + H / 2 + 14, '800 40px Sora, sans-serif', 'rgba(124,58,237,0.28)', 'center');
      g.restore();
      return;
    }
    popIn(g, p, t.x + W / 2, t.y + H / 2, () => {
      card(g, t.x, t.y, W, H, { r: 22, blur: 22, sy: 10, shadowCol: 'rgba(76,29,149,0.20)' });
      iconTile(g, t.x + 54, t.y + 56, 68, t.tint, t.icon);
      T(g, t.title, t.x + 24, t.y + 142, '800 26px Sora, sans-serif', C.ink);
      T(g, t.sub, t.x + 24, t.y + 170, '500 16px "JetBrains Mono", monospace', C.muted);
      const tp = smooth(t0 + 0.16, t0 + 0.36, lt);
      if (tp > 0) {
        const F = '700 13px "JetBrains Mono", monospace';
        const lw = tw(g, 'INAVUJA', F);
        pill(g, 'INAVUJA', t.x + W - 14 - (lw + 48), t.y + 16, { font: F, bg: C.redBg, fg: C.redInk, dot: true, padX: 12, h: 28, r: 14 });
      }
    }, 24, 1.5);
  });
}

// ---------------------------------------------------------------------------------------------
// 03 SHERIA 01 - never screenshot your key; hide it before posting
// ---------------------------------------------------------------------------------------------
function sheria1(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.sheria1;
  const RC = '#be123c';

  const pp = smooth(0.02, 0.24, lt);
  if (pp > 0) {
    rise(g, pp, () => {
      photo(g, proof, 104, 414, 250, 372, 22, 0.42);
      g.save(); g.fillStyle = 'rgba(190,18,60,0.07)'; rr(g, 104, 808, 250, 54, 27); g.fill();
      g.strokeStyle = RC; g.lineWidth = 2.5; rr(g, 104, 808, 250, 54, 27); g.stroke(); g.restore();
      iconCamera(g, 138, 835, 26, RC, 3.2);
      T(g, 'USIPIGE PICHA', 160, 843, '700 17px "JetBrains Mono", monospace', RC);
    }, 22);
  }
  const fichaP = smooth(at('L04', 'ficha', { off: -0.05 }), at('L04', 'ficha', { off: 0.18 }), lt);
  if (fichaP > 0) {
    popIn(g, fichaP, 229, 835, () => {
      g.save(); g.fillStyle = RC; rr(g, 104, 808, 250, 54, 27); g.fill(); g.restore();
      iconBookmark(g, 136, 835, 28, C.lime, C.lime, 3, true);
      T(g, 'FICHA KEY!', 160, 843, '800 23px Sora, sans-serif', C.cream);
    }, 14, 1.6);
  }

  const cp = smooth(0.04, 0.28, lt);
  if (cp <= 0) return;
  rise(g, cp, () => {
    card(g, 384, 414, 552, 470, { r: 26, blur: 28, sy: 12 });

    // screenshot mockup
    const sx = 408, sy = 440, sw = 258, sh = 372;
    g.save(); g.shadowColor = 'rgba(11,18,32,0.16)'; g.shadowBlur = 22; g.shadowOffsetY = 10; g.fillStyle = C.card; rr(g, sx, sy, sw, sh, 20); g.fill(); g.restore();
    g.save(); g.strokeStyle = C.line; g.lineWidth = 2; rr(g, sx, sy, sw, sh, 20); g.stroke(); g.restore();
    g.save(); rr(g, sx + 1, sy + 1, sw - 2, 40, [19, 19, 0, 0]); g.clip(); g.fillStyle = C.paper; g.fillRect(sx, sy, sw, 40); g.restore();
    iconCamera(g, sx + 24, sy + 21, 20, C.muted, 2.8);
    T(g, 'Screenshot', sx + 42, sy + 27, '600 15px "JetBrains Mono", monospace', C.muted);
    g.save(); g.strokeStyle = C.line; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx, sy + 41); g.lineTo(sx + sw, sy + 41); g.stroke(); g.restore();

    // dark screen content
    const scx = sx + 8, scy = sy + 48, scw = sw - 16, sch = sh - 56;
    g.save(); rr(g, scx, scy, scw, sch, 14); g.clip();
    g.fillStyle = C.night; g.fillRect(scx, scy, scw, sch);
    T(g, 'MY_KEYS.txt', scx + 14, scy + 26, '500 12px "JetBrains Mono", monospace', 'rgba(247,243,232,0.45)');
    const bars = [[scx + 14, scy + 42, 118], [scx + 14, scy + 58, 86], [scx + 14, scy + 74, 146]];
    bars.forEach(([bx, by, bw]) => { g.fillStyle = 'rgba(247,243,232,0.16)'; rr(g, bx, by, bw, 8, 4); g.fill(); });
    // highlighted key block
    g.fillStyle = 'rgba(201,242,78,0.10)'; rr(g, scx + 8, scy + 98, scw - 16, 62, 10); g.fill();
    g.strokeStyle = 'rgba(201,242,78,0.55)'; g.lineWidth = 1.8; rr(g, scx + 8, scy + 98, scw - 16, 62, 10); g.stroke();
    T(g, 'IG_API_KEY', scx + 18, scy + 124, '700 15px "JetBrains Mono", monospace', C.lime);
    T(g, '"IGQVJ…9xK2"', scx + 18, scy + 148, '700 16px "JetBrains Mono", monospace', C.cream);
    // lower lines
    T(g, 'FB_SECRET', scx + 14, scy + 196, '600 14px "JetBrains Mono", monospace', 'rgba(251,191,36,0.7)');
    const bars2 = [[scx + 14, scy + 210, 104], [scx + 14, scy + 226, 140], [scx + 14, scy + 242, 74]];
    bars2.forEach(([bx, by, bw]) => { g.fillStyle = 'rgba(247,243,232,0.14)'; rr(g, bx, by, bw, 8, 4); g.fill(); });
    g.restore();

    // red X for "don't screenshot"
    const xp = smooth(at('L04', 'usipige', { off: -0.05 }), at('L04', 'usipige', { off: 0.26 }), lt);
    if (xp > 0) {
      popIn(g, xp, scx + scw / 2, scy + sch / 2, () => {
        g.save(); g.strokeStyle = C.red; g.lineWidth = 17; g.lineCap = 'round'; g.shadowColor = 'rgba(226,61,61,0.45)'; g.shadowBlur = 12;
        g.beginPath();
        g.moveTo(scx + 18, scy + 22); g.lineTo(scx + scw - 18, scy + sch - 22);
        g.moveTo(scx + scw - 18, scy + 22); g.lineTo(scx + 18, scy + sch - 22);
        g.stroke(); g.restore();
      }, 10, 1.7);
    }
    // red ring on the key at "key"
    const kp = smooth(at('L04', 'key', { off: -0.04 }), at('L04', 'key', { off: 0.14 }), lt);
    if (kp > 0) {
      g.save(); g.strokeStyle = `rgba(255,93,93,${(0.9 * kp).toFixed(3)})`; g.lineWidth = 4;
      g.beginPath(); g.ellipse(scx + scw / 2, scy + 129, 108, 38, 0, 0, Math.PI * 2); g.stroke(); g.restore();
    }

    // privacy cover slides down at "Ficha"
    const tF = at('L04', 'ficha', { off: -0.06 });
    if (lt >= tF) {
      const slide = easeOut(clamp((lt - tF) / 0.34));
      const cy = scy + (1 - slide) * -(sch + 20);
      g.save(); g.fillStyle = C.night; rr(g, scx, cy, scw, sch, 14); g.fill();
      g.strokeStyle = C.lime; g.lineWidth = 2.5; rr(g, scx, cy, scw, sch, 14); g.stroke();
      iconBookmark(g, scx + scw / 2, cy + sch / 2 - 58, 68, C.lime, C.lime, 4, true);
      T(g, 'FICHA', scx + scw / 2, cy + sch / 2 + 34, '800 46px Sora, sans-serif', C.lime, 'center');
      T(g, 'key imefichwa', scx + scw / 2, cy + sch / 2 + 68, '500 17px "JetBrains Mono", monospace', 'rgba(247,243,232,0.65)', 'center');
      g.restore();
    }
    const ck = smooth(tF + 0.30, tF + 0.52, lt);
    if (ck > 0) {
      popIn(g, ck, sx + sw - 14, sy + sh - 14, () => {
        g.fillStyle = C.green; g.beginPath(); g.arc(sx + sw - 14, sy + sh - 14, 26, 0, Math.PI * 2); g.fill();
        iconCheck(g, sx + sw - 14, sy + sh - 14, 30, C.cream, 5.2);
      }, 8, 1.8);
    }

    // right column: 3 action cards
    const cards = [
      { y: 446, title: 'USIPIGE', l1: 'picha ya key', l2: '= hatari', bg: C.redBg, border: 'rgba(226,61,61,0.35)' },
      { y: 596, title: 'FICHA', l1: 'weka privacy cover', l2: 'juu ya screenshot', bg: C.paper2, border: 'rgba(11,18,32,0.10)' },
      { y: 746, title: 'UPOST', l1: 'baada ya ficha', l2: 'key iko salama', bg: C.greenBg, border: 'rgba(22,163,74,0.35)' },
    ];
    const cx = 678, cw = 234, chh = 128;
    cards.forEach((c, i) => {
      g.save();
      g.fillStyle = c.bg; rr(g, cx, c.y, cw, chh, 20); g.fill();
      g.strokeStyle = c.border; g.lineWidth = 2.5; rr(g, cx, c.y, cw, chh, 20); g.stroke();
      g.restore();
      const icx = 712, icy = c.y + 34;
      if (i === 0) {
        iconTile(g, icx, icy, 50, '#FFFFFF', (gg, x2, y2, s) => iconCamera(gg, x2, y2, s * 0.95, C.red, 3.2));
        T(g, c.title, 746, c.y + 42, '800 22px Sora, sans-serif', C.redInk);
      } else if (i === 1) {
        const act = smooth(tF, tF + 0.24, lt);
        if (act > 0) {
          g.save(); g.globalAlpha = act; g.fillStyle = C.night; rr(g, cx, c.y, cw, chh, 20); g.fill();
          g.strokeStyle = C.lime; g.lineWidth = 2.5; rr(g, cx, c.y, cw, chh, 20); g.stroke(); g.restore();
        }
        iconTile(g, icx, icy, 50, act > 0.5 ? 'rgba(201,242,78,0.16)' : '#FFFFFF', (gg, x2, y2, s) => iconBookmark(gg, x2, y2, s * 0.98, act > 0.5 ? C.lime : C.ink2, act > 0.5 ? C.lime : C.ink2, 3, true));
        g.save(); g.globalAlpha = 1 - act; T(g, c.title, 746, c.y + 42, '800 22px Sora, sans-serif', C.ink); g.restore();
        g.save(); g.globalAlpha = act; T(g, c.title, 746, c.y + 42, '800 22px Sora, sans-serif', C.lime); g.restore();
      } else {
        iconTile(g, icx, icy, 50, '#FFFFFF', (gg, x2, y2, s) => iconCheck(gg, x2, y2, s, C.green, 4.2));
        T(g, c.title, 746, c.y + 42, '800 22px Sora, sans-serif', C.greenInk);
      }
      T(g, c.l1, 692, c.y + 86, '600 16px Inter, sans-serif', i === 1 && lt >= tF ? 'rgba(247,243,232,0.86)' : C.ink2);
      T(g, c.l2, 692, c.y + 108, '500 15px "JetBrains Mono", monospace', C.muted);
    });

    // active markers
    const usp = smooth(at('L04', 'usipige', { off: -0.05 }), at('L04', 'usipige', { off: 0.16 }), lt);
    if (usp > 0) {
      popIn(g, usp, 892, 470, () => {
        g.fillStyle = C.red; g.beginPath(); g.arc(892, 470, 14, 0, Math.PI * 2); g.fill();
        iconCross(g, 892, 470, 16, C.cream, 3.4);
      }, 8, 1.8);
    }
    const kp2 = smooth(at('L04', 'kupost', { off: -0.06 }), at('L04', 'kupost', { off: 0.16 }), lt);
    if (kp2 > 0) {
      popIn(g, kp2, 892, 770, () => {
        g.fillStyle = C.green; g.beginPath(); g.arc(892, 770, 16, 0, Math.PI * 2); g.fill();
        iconCheck(g, 892, 770, 19, C.cream, 4.0);
      }, 8, 1.8);
      g.save(); g.strokeStyle = `rgba(22,163,74,${(0.8 * kp2).toFixed(3)})`; g.lineWidth = 3.5; rr(g, cx, 746, cw, chh, 20); g.stroke(); g.restore();
    }
  }, 26);
}

// ---------------------------------------------------------------------------------------------
// 04 SHERIA 02 - key in environment variables only; never push to GitHub
// ---------------------------------------------------------------------------------------------
function sheria2(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.sheria2;
  const AC = '#d97706';

  const pp = smooth(0.02, 0.24, lt);
  if (pp > 0) rise(g, pp, () => photo(g, proof, 104, 414, 250, 372, 22, 0.42), 22);

  const wp = smooth(at('L05', 'weka', { off: -0.06 }), at('L05', 'weka', { off: 0.20 }), lt);
  if (wp > 0) {
    popIn(g, wp, 229, 835, () => {
      g.save(); g.fillStyle = AC; rr(g, 104, 808, 250, 54, 27); g.fill(); g.restore();
      iconLock(g, 138, 835, 26, C.cream, 3.2);
      T(g, 'ENV VARS TU', 162, 843, '800 23px Sora, sans-serif', C.cream);
    }, 14, 1.6);
  }

  const cp = smooth(0.04, 0.28, lt);
  if (cp <= 0) return;
  rise(g, cp, () => {
    card(g, 384, 414, 552, 470, { r: 26, blur: 28, sy: 12 });

    // Panel A - .env editor
    {
      const x = 404, y = 434, w = 512, h = 210;
      g.save(); g.fillStyle = C.night; rr(g, x, y, w, h, 18); g.fill(); g.restore();
      const vp = smooth(at('L05', 'variables', { off: -0.05 }), at('L05', 'variables', { off: 0.22 }), lt);
      if (vp > 0) {
        g.save(); g.strokeStyle = `rgba(22,163,74,${(0.5 + 0.4 * vp).toFixed(3)})`; g.lineWidth = 3.5; rr(g, x, y, w, h, 18); g.stroke(); g.restore();
      } else {
        g.save(); g.strokeStyle = 'rgba(247,243,232,0.08)'; g.lineWidth = 2; rr(g, x, y, w, h, 18); g.stroke(); g.restore();
      }
      for (let i = 0; i < 3; i++) { g.fillStyle = ['#F87171', '#FBBF24', '#34D399'][i]; g.beginPath(); g.arc(x + 24 + i * 21, y + 22, 5.5, 0, Math.PI * 2); g.fill(); }
      T(g, '.env', x + 88, y + 28, '700 17px "JetBrains Mono", monospace', C.lime);
      line(g, x, y + 42, x + w, y + 42, 'rgba(247,243,232,0.10)', 1.5, 'butt');

      const envP = smooth(at('L05', 'environment', { off: -0.06 }), at('L05', 'environment', { off: 0.20 }), lt);
      if (envP > 0) {
        const F = '700 15px "JetBrains Mono", monospace';
        const label = 'ENVIRONMENT VARIABLES';
        const pw = tw(g, label, F) + 34;
        popIn(g, envP, x + w - 14 - pw / 2, y + 31, () => {
          pill(g, label, x + w - 14 - pw, y + 12, { font: F, bg: C.green, fg: '#FFFFFF', padX: 17, h: 30, r: 15 });
        }, 8, 1.5);
      }

      const mono = '500 20px "JetBrains Mono", monospace';
      const monoB = '700 20px "JetBrains Mono", monospace';
      const codeRow = (by, k, v, t0) => {
        const p = smooth(t0, t0 + 0.22, lt);
        if (p <= 0) {
          g.save(); g.globalAlpha = 0.14; g.fillStyle = C.cream; rr(g, x + 26, by - 15, 150, 12, 6); g.fill();
          rr(g, x + 196, by - 15, 190, 12, 6); g.fill(); g.restore();
          return;
        }
        g.save(); g.globalAlpha = clamp(p * 2.6); g.translate((1 - easeOut(p)) * -14, 0);
        T(g, k, x + 26, by, monoB, C.lime);
        T(g, '=', x + 26 + tw(g, k, monoB) + 10, by, mono, 'rgba(247,243,232,0.45)');
        T(g, v, x + 26 + tw(g, k, monoB) + 10 + tw(g, '=', mono) + 18, by, mono, 'rgba(247,243,232,0.88)');
        g.restore();
      };
      codeRow(y + 82, 'IG_API_KEY', '"ig_live_9f2c…"', at('L05', 'weka', { off: -0.02 }));
      codeRow(y + 122, 'FB_SECRET', '"8f2c…a91d"', at('L05', 'kwenye', { off: 0.0 }));
      codeRow(y + 162, 'STRIPE_KEY', '"sk_live_…"', at('L05', 'environment', { off: 0.16 }));

      if (vp > 0) {
        popIn(g, vp, x + w - 30, y + h - 26, () => {
          g.fillStyle = C.green; g.beginPath(); g.arc(x + w - 30, y + h - 26, 20, 0, Math.PI * 2); g.fill();
          iconCheck(g, x + w - 30, y + h - 26, 24, C.cream, 4.6);
        }, 8, 1.8);
      }
    }

    // Panel B - GitHub push mockup
    {
      const x = 404, y = 664, w = 512, h = 220;
      const up = smooth(at('L05', 'usiipush', { off: -0.05 }), at('L05', 'usiipush', { off: 0.20 }), lt);
      g.save(); g.fillStyle = C.card; rr(g, x, y, w, h, 18); g.fill();
      if (up > 0) { g.strokeStyle = `rgba(226,61,61,${(0.45 + 0.4 * up).toFixed(3)})`; g.lineWidth = 3.5; rr(g, x, y, w, h, 18); g.stroke(); }
      else { g.strokeStyle = C.line; g.lineWidth = 2.5; rr(g, x, y, w, h, 18); g.stroke(); }
      g.restore();

      ghMark(g, x + 30, y + 34, 30, C.ink);
      T(g, 'repo yako · public', x + 58, y + 42, '700 22px Sora, sans-serif', C.ink);
      {
        const F = '700 13px "JetBrains Mono", monospace';
        const label = 'PUBLIC REPO';
        const pw = tw(g, label, F) + 26;
        pill(g, label, x + w - 18 - pw, y + 20, { font: F, bg: C.paper, fg: C.muted, padX: 13, h: 28, r: 14 });
      }

      // push button
      g.save(); g.fillStyle = C.night; rr(g, x + 24, y + 78, 214, 56, 28); g.fill(); g.restore();
      iconShare(g, x + 50, y + 105, 24, C.lime, 3.2);
      T(g, 'git push', x + 134, y + 112, '700 19px "JetBrains Mono", monospace', C.cream, 'center');

      const walaP = smooth(at('L05', 'wala', { off: -0.04 }), at('L05', 'wala', { off: 0.16 }), lt);
      if (walaP > 0) {
        g.save(); g.globalAlpha = clamp(walaP * 2.4);
        T(g, 'key + .env', x + 262, y + 102, '700 18px Inter, sans-serif', up > 0.3 ? C.redInk : C.muted);
        T(g, '→ hadharani!', x + 262, y + 128, '700 18px Inter, sans-serif', up > 0.3 ? C.redInk : C.muted);
        g.restore();
      }

      if (up > 0) {
        popIn(g, up, x + 24 + 107, y + 106, () => {
          g.save(); g.strokeStyle = C.red; g.lineWidth = 9; g.lineCap = 'round'; g.shadowColor = 'rgba(226,61,61,0.4)'; g.shadowBlur = 8;
          g.beginPath();
          g.moveTo(x + 42, y + 88); g.lineTo(x + 220, y + 124);
          g.moveTo(x + 220, y + 88); g.lineTo(x + 42, y + 124);
          g.stroke(); g.restore();
        }, 8, 1.7);
      }
      const ghP = smooth(at('L05', 'github', { off: -0.05 }), at('L05', 'github', { off: 0.20 }), lt);
      if (ghP > 0) {
        popIn(g, ghP, x + 388, y + 160, () => stampBox(g, 'USIPUSH!', x + 388, y + 160, -5, C.red, 24, C.card), 12, 1.7);
      }
    }
  }, 26);
}

// ---------------------------------------------------------------------------------------------
// 05 SHERIA 03 - if leaked: revoke immediately, then rotate to a new key
// ---------------------------------------------------------------------------------------------
function sheria3(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.sheria3;

  const pp = smooth(0.02, 0.24, lt);
  if (pp > 0) rise(g, pp, () => photo(g, proof, 104, 414, 250, 372, 22, 0.42), 22);

  const rp = smooth(at('L06', 'revoke', { off: -0.05 }), at('L06', 'revoke', { off: 0.20 }), lt);
  if (rp > 0) {
    popIn(g, rp, 229, 835, () => {
      g.save(); g.fillStyle = '#059669'; rr(g, 104, 808, 250, 54, 27); g.fill(); g.restore();
      const F = '800 18px Sora, sans-serif';
      const label = 'REVOKE & ROTATE';
      const lw = tw(g, label, F);
      const total = 26 + 10 + lw;
      const sx = 104 + (250 - total) / 2;
      iconArrowsRotate(g, sx + 13, 835, 26, C.cream, 3.2);
      T(g, label, sx + 36, 842, F, C.cream);
    }, 14, 1.6);
  }

  const cp = smooth(0.04, 0.28, lt);
  if (cp <= 0) return;
  rise(g, cp, () => {
    card(g, 384, 414, 552, 470, { r: 26, blur: 28, sy: 12 });
    T(g, 'HATUA 3 ZA KUREKEBISHA', 406, 448, '700 15px "JetBrains Mono", monospace', '#059669', 'left', 0, 1.2);

    const rows = [
      { y: 462, t0: at('L06', 'ikileak', { off: -0.05 }), title: '1 · Ikileak', sub: 'key iko hadharani', tint: C.redBg, col: C.red, inkCol: C.redInk, bg: C.night, icon: (gg, cx, cy, s) => iconAlert(gg, cx, cy, s * 1.9, C.red, 3.6), chip: 'ALERT!', chipAt: at('L06', 'ikileak', { off: 0.02 }) },
      { y: 600, t0: at('L06', 'revoke', { off: -0.05 }), title: '2 · Revoke', sub: 'futa key iliyoleak', tint: C.amberBg, col: '#B45309', inkCol: C.amberInk, bg: C.night, icon: (gg, cx, cy, s) => iconArrowsRotate(gg, cx, cy, s * 2.0, '#B45309', 3.6), chip: 'REVOKE', chipAt: at('L06', 'revoke', { off: 0.02 }) },
      { y: 738, t0: at('L06', 'badilisha', { off: -0.05 }), title: '3 · Badilisha', sub: 'weka key mpya', tint: C.greenBg, col: C.green, inkCol: C.greenInk, bg: C.night, icon: (gg, cx, cy, s) => iconKey(gg, cx, cy, s * 2.0, '#15803D', 3.8), chip: 'KEY MPYA', chipAt: at('L06', 'key', { off: -0.02 }) },
    ];
    const x = 406, w = 508, h = 124;
    rows.forEach((r) => {
      const ap = smooth(r.t0, r.t0 + 0.22, lt);
      g.save();
      g.fillStyle = 'rgba(11,18,32,0.035)'; rr(g, x, r.y, w, h, 20); g.fill();
      g.strokeStyle = 'rgba(11,18,32,0.08)'; g.lineWidth = 2.5; rr(g, x, r.y, w, h, 20); g.stroke();
      if (ap > 0) {
        g.globalAlpha = ap; g.fillStyle = r.tint; rr(g, x, r.y, w, h, 20); g.fill();
        g.strokeStyle = r.col; g.lineWidth = 3.2; rr(g, x, r.y, w, h, 20); g.stroke();
      }
      g.restore();
      iconTile(g, x + 42, r.y + 62, 64, '#FFFFFF', r.icon);
      T(g, r.title, x + 88, r.y + 54, '800 24px Sora, sans-serif', C.ink);
      T(g, r.sub, x + 88, r.y + 84, '500 17px Inter, sans-serif', C.muted);

      const ckp = smooth(r.chipAt, r.chipAt + 0.22, lt);
      if (ckp > 0) {
        const F = '700 15px "JetBrains Mono", monospace';
        const cw = tw(g, r.chip, F) + 32;
        popIn(g, ckp, x + w - 18 - cw / 2, r.y + 62, () => {
          const bg = r.chip === 'KEY MPYA' ? C.lime : r.col;
          const fg = r.chip === 'KEY MPYA' ? C.ink : C.cream;
          pill(g, r.chip, x + w - 18 - cw, r.y + 42, { font: F, bg, fg, padX: 16, h: 40, r: 20 });
        }, 10, 1.6);
      }
      if (r.chip === 'REVOKE') {
        const mp = smooth(at('L06', 'mara', { off: -0.04 }), at('L06', 'mara', { off: 0.18 }), lt);
        if (mp > 0) rise(g, mp, () => T(g, 'MARA MOJA', x + w - 34, r.y + 110, '700 13px "JetBrains Mono", monospace', C.redInk, 'right', 0, 1.3), 8);
      }
      if (r.chip === 'KEY MPYA') {
        const mp = smooth(at('L06', 'mpya', { off: -0.05 }), at('L06', 'mpya', { off: 0.16 }), lt);
        if (mp > 0) {
          const F = '700 15px "JetBrains Mono", monospace';
          const cw = tw(g, 'KEY MPYA', F) + 32;
          popIn(g, mp, x + w - 18 - cw - 22, r.y + 62, () => {
            g.fillStyle = C.green; g.beginPath(); g.arc(x + w - 18 - cw - 22, r.y + 62, 17, 0, Math.PI * 2); g.fill();
            iconCheck(g, x + w - 18 - cw - 22, r.y + 62, 20, C.cream, 4.2);
          }, 8, 1.8);
        }
      }
    });
  }, 26);
}

// ---------------------------------------------------------------------------------------------
// 06 OUTRO (last 4s only) - dark navy card with proof_outro backdrop + 3 minimal icons + domain + mark
// ---------------------------------------------------------------------------------------------
function outro(g, env) {
  const { lt, at, assets } = env;
  const proof = assets.proof && assets.proof.outro;
  const a = assets.mark;

  // navy plate with proof_outro texture
  g.save(); rr(g, 80, 388, 880, 530, 30); g.clip();
  g.fillStyle = C.night; g.fillRect(80, 388, 880, 530);
  if (proof) {
    g.save(); g.globalAlpha = 0.66; cover(g, proof, 80, 388, 880, 530, 0, 0.5, 0.5); g.restore();
  }
  const gr = g.createLinearGradient(0, 388, 0, 918);
  gr.addColorStop(0, 'rgba(11,18,32,0.74)');
  gr.addColorStop(0.55, 'rgba(11,18,32,0.82)');
  gr.addColorStop(1, 'rgba(11,18,32,0.93)');
  g.fillStyle = gr; g.fillRect(80, 388, 880, 530);
  const rg = g.createRadialGradient(856, 452, 10, 856, 452, 420);
  rg.addColorStop(0, 'rgba(201,242,78,0.16)'); rg.addColorStop(1, 'rgba(201,242,78,0)');
  g.fillStyle = rg; g.fillRect(80, 388, 880, 530);
  g.restore();

  // series eyebrow
  const ep = smooth(0.01, 0.24, lt);
  if (ep > 0) rise(g, ep, () => T(g, 'SIRI ZA TECH TZ · #01', 540, 446, '700 16px "JetBrains Mono", monospace', 'rgba(247,243,232,0.62)', 'center', 0, 3.0), 10);

  // three minimal icon pills: Save · Comment · Share
  const PW = 228, PH = 74, GAP = 16, py = 474;
  const x0 = 540 - (PW * 3 + GAP * 2) / 2;
  const pills = [
    { label: 'Save', bg: C.lime, fg: C.ink, iconCol: C.ink, stroke: null, icon: (gg, cx, cy, s, col) => iconBookmark(gg, cx, cy, s, col, col, 3.4, true) },
    { label: 'Comment', bg: '#141D31', fg: C.cream, iconCol: C.cream, stroke: 'rgba(247,243,232,0.24)', icon: (gg, cx, cy, s, col) => iconChat(gg, cx, cy, s, col, 3.3) },
    { label: 'Share', bg: '#141D31', fg: C.cream, iconCol: C.cream, stroke: 'rgba(247,243,232,0.24)', icon: (gg, cx, cy, s, col) => iconShare(gg, cx, cy, s, col, 3.4) },
  ];
  pills.forEach((p, i) => {
    const t0 = 0.05 + i * 0.08;
    const sp = smooth(t0, t0 + 0.22, lt);
    if (sp <= 0) return;
    const k = clamp(easeOutBack(sp, 1.6), 0, 1.12);
    const x = x0 + i * (PW + GAP);
    g.save(); g.globalAlpha = clamp(sp * 3.2);
    g.translate(x + PW / 2, py + PH / 2); g.scale(lerp(0.82, 1, k), lerp(0.82, 1, k)); g.translate(-(x + PW / 2), -(py + PH / 2));
    g.save(); g.shadowColor = i === 0 ? 'rgba(201,242,78,0.35)' : 'rgba(0,0,0,0.35)'; g.shadowBlur = i === 0 ? 26 : 18; g.shadowOffsetY = 8;
    g.fillStyle = p.bg; rr(g, x, py, PW, PH, PH / 2); g.fill(); g.restore();
    if (p.stroke) { g.strokeStyle = p.stroke; g.lineWidth = 2.2; rr(g, x, py, PW, PH, PH / 2); g.stroke(); }
    const labelW = tw(g, p.label, '800 27px Sora, sans-serif');
    const totalW = 30 + 12 + labelW;
    const sx = x + (PW - totalW) / 2;
    p.icon(g, sx + 15, py + PH / 2, 30, p.iconCol);
    T(g, p.label, sx + 42, py + PH / 2 + 9, '800 27px Sora, sans-serif', p.fg);
    g.restore();
  });
  // pulse ring on Save at "Save"
  const saveT = at('L07', 'save', { off: -0.02 });
  if (lt >= saveT && lt < saveT + 0.6) {
    const q = (lt - saveT) / 0.6;
    g.save(); g.strokeStyle = `rgba(201,242,78,${(0.7 * (1 - q)).toFixed(3)})`; g.lineWidth = 5;
    rr(g, x0 - 8 - q * 14, py - 8 - q * 14, PW + 16 + q * 28, PH + 16 + q * 28, (PH + 16 + q * 28) / 2); g.stroke(); g.restore();
  }

  // domain pill with globe
  const tLink = at('L08', 'Link', { off: -0.06 });
  const dp = smooth(tLink, tLink + 0.26, lt);
  if (dp > 0) {
    const F = '700 27px "JetBrains Mono", monospace';
    const txt = 'altra.tanzaniareach.com';
    const w = 74 + tw(g, txt, F) + 28;
    const x = 540 - w / 2, y = 580, h = 60;
    popIn(g, dp, 540, y + h / 2, () => {
      g.save(); g.fillStyle = 'rgba(247,243,232,0.08)'; rr(g, x, y, w, h, 30); g.fill();
      g.strokeStyle = 'rgba(201,242,78,0.60)'; g.lineWidth = 2.5; rr(g, x, y, w, h, 30); g.stroke(); g.restore();
      iconGlobe(g, x + 38, y + 30, 30, C.lime, 3.0);
      T(g, txt, x + 66, y + 39, F, C.cream);
      const ul = easeOut(smooth(at('L08', 'chini', { off: -0.08 }), at('L08', 'chini', { off: 0.16 }), lt));
      if (ul > 0) { g.save(); g.fillStyle = C.lime; rr(g, x + 66, y + 50, (w - 66 - 24) * ul, 4, 2); g.fill(); g.restore(); }
    }, 18, 1.6);
  }

  // "Tuonane kwenye Siri namba mbili" + Siri #02 chip
  const tT = at('L08', 'tuonane', { off: -0.08 });
  const tp = smooth(tT, tT + 0.26, lt);
  if (tp > 0) {
    const F1 = '600 27px Inter, sans-serif';
    const s = 'Tuonane kwenye Siri namba mbili';
    const w1 = tw(g, s, F1);
    const tS = at('L08', 'Siri', { off: -0.06 });
    const sp = smooth(tS, tS + 0.24, lt);
    const F2 = '800 20px Sora, sans-serif';
    const label = 'Siri #02 →';
    const w2 = sp > 0 ? tw(g, label, F2) + 44 : 0;
    const gap = sp > 0 ? 18 : 0;
    const x0t = 540 - (w1 + gap + w2) / 2;
    const yb = 722;
    g.save(); g.globalAlpha = clamp(tp * 2.6); g.translate(0, (1 - easeOut(tp)) * 18);
    T(g, s, x0t, yb, F1, C.cream);
    if (sp > 0) {
      const k = clamp(easeOutBack(sp, 1.6), 0, 1.12);
      const cx = x0t + w1 + 18 + w2 / 2, cy = yb - 9;
      g.save(); g.globalAlpha *= clamp(sp * 3.2);
      g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy);
      g.fillStyle = C.lime; rr(g, x0t + w1 + 18, cy - 22, w2, 44, 22); g.fill();
      T(g, label, cx, cy + 7, F2, C.ink, 'center');
      g.restore();
    }
    g.restore();
  }

  // bottom lockup: Altraware mark + wordmark
  const lp = smooth(0.24, 0.48, lt);
  if (lp > 0) {
    const Fb = '700 17px "JetBrains Mono", monospace';
    const Fd = '500 16px "JetBrains Mono", monospace';
    const t1 = 'ALTRAWARE TECHNOLOGY', t2 = '· TANZANIA';
    const lh = 32, lw = a ? (a.width / a.height) * lh : 32;
    const w1 = tw(g, t1, Fb), w2 = tw(g, t2, Fd);
    const total = lw + 12 + w1 + 12 + w2;
    const x = 540 - total / 2, yb = 868;
    g.save(); g.globalAlpha = clamp(lp * 2.4); g.translate(0, (1 - easeOut(lp)) * 12);
    if (a) g.drawImage(a, x, yb - lh + 2, lw, lh);
    T(g, t1, x + lw + 12, yb, Fb, C.cream);
    T(g, t2, x + lw + 12 + w1 + 12, yb, Fd, 'rgba(247,243,232,0.55)');
    g.restore();
  }
}

export const ART = { hook, sababu, vyujo, sheria1, sheria2, sheria3, outro };

