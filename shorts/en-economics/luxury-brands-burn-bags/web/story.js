// Shot plan for "The Bags They Burn To Keep Expensive" (Altraware Hidden Economics, Niche 2).
// Timed to Voicebox bm_george voice.mp3 (10.16 s, 30 fps = 305 frames).
// 0.00-1.52s (f 0-45):    "$2,000 a bag,"
// 1.92-2.40s (f 57-72):   "unsold,"
// 2.90-5.92s (f 87-177):  "they'd have to be discounted - so fashion houses burn them,"
// 6.34-8.22s (f 190-246): "destroying stock protects the price,"
// 8.68-9.98s (f 260-299): "until France banned it."
import { M, clamp, lerp, ramp, camFromKeys, q } from './motion.js';

export const FPS = 30, TOTAL = 305;
export const SHOTS = [
  { id: 'hook_bag', a: 0, b: 86, light: 'boutique_gold' },
  { id: 'vault_xray', a: 87, b: 177, light: 'vault_cobalt' },
  { id: 'furnace_burn', a: 178, b: 259, light: 'furnace_red' },
  { id: 'ban_stamp', a: 260, b: 304, light: 'ban_red' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 3-mood studio lighting arc ----------
export const LIGHTS = {
  boutique_gold: {
    az: 210, el: 20,
    sky: '#9fb6c8', ground: '#2a1c12', hemi: 0.26,
    sun: '#fff8ee', sunI: 1.7,
    fog: '#120d0a', fogNear: 12, fogFar: 40,
    skyTop: '#1b1108', skyHor: '#7a4a20', sunDisc: '#ffd9a0', sunSize: 0.02,
    sat: 1.12, gain: '#ffffff', lift: '#050a10', ink: '#080c12', vig: 0.40, shadowExt: 8,
  },
  vault_cobalt: {
    az: 42, el: 38,
    sky: '#5aa6d8', ground: '#08172c', hemi: 0.70,
    sun: '#dff2ff', sunI: 1.7,
    fog: '#04101f', fogNear: 9, fogFar: 34,
    skyTop: '#030a18', skyHor: '#0c2752', sunDisc: '#000000', sunSize: 0,
    sat: 1.10, gain: '#f4fbff', lift: '#020816', ink: '#030b1a', vig: 0.30, shadowExt: 8,
  },
  furnace_red: {
    az: 30, el: 26,
    sky: '#fca5a5', ground: '#22060c', hemi: 0.8,
    sun: '#ff8a70', sunI: 2.3,
    fog: '#1a0509', fogNear: 8, fogFar: 30,
    skyTop: '#120207', skyHor: '#43101a', sunDisc: '#000000', sunSize: 0,
    sat: 1.22, gain: '#fff2ef', lift: '#0b0105', ink: '#120308', vig: 0.34, shadowExt: 8,
  },
  ban_red: {
    az: 24, el: 30,
    sky: '#fecaca', ground: '#2a0812', hemi: 0.9,
    sun: '#ff7084', sunI: 2.5,
    fog: '#1c060e', fogNear: 8, fogFar: 30,
    skyTop: '#14030a', skyHor: '#3a0a18', sunDisc: '#000000', sunSize: 0,
    sat: 1.24, gain: '#fff0f2', lift: '#0b0105', ink: '#120308', vig: 0.36, shadowExt: 8,
  },
};
export const lightFor = (S) => LIGHTS[S.light];

// ---------- shot-director cameras ----------
// Hero bag sits on the pedestal at [0, 1.25, 0]; exploded stack spans y 0.75 -> 2.55.
// Furnace mouth is at [0, 1.08, -1.30]; the stamp card floats at [0.05, 1.30, 0.62].
const CAMS = {
  hook_bag: [
    { f: 0, pos: [2.75, 1.62, 6.15], look: [0.0, 1.02, 0.0], fov: 33, roll: -1.4 },
    { f: 42, pos: [1.85, 1.54, 5.70], look: [0.0, 1.00, 0.0], fov: 32, roll: 0.7 },
    { f: 86, pos: [1.10, 1.46, 5.40], look: [0.0, 0.98, 0.0], fov: 31, roll: 1.5 },
  ],
  vault_xray: [
    { f: 87, pos: [2.20, 1.86, 5.55], look: [0.0, 1.42, 0.0], fov: 40, roll: 1.4 },
    { f: 128, pos: [2.60, 1.98, 5.95], look: [0.0, 1.50, 0.0], fov: 41, roll: -0.9 },
    { f: 177, pos: [1.90, 1.84, 5.55], look: [0.0, 1.46, 0.0], fov: 39, roll: 0.7 },
  ],
  furnace_burn: [
    { f: 178, pos: [1.55, 1.78, 4.95], look: [0.0, 1.22, -2.20], fov: 38, roll: 0 },
    { f: 214, pos: [1.05, 1.66, 4.55], look: [0.0, 1.20, -2.24], fov: 36, roll: -2.1 },
    { f: 259, pos: [0.72, 1.58, 4.25], look: [0.02, 1.18, -2.28], fov: 34, roll: 1.7 },
  ],
  ban_stamp: [
    { f: 260, pos: [1.10, 1.62, 4.30], look: [0.0, 1.26, 0.30], fov: 40, roll: -2.0 },
    { f: 272, pos: [0.52, 1.52, 3.75], look: [0.0, 1.30, 0.58], fov: 38, roll: 0.4 },
    { f: 304, pos: [0.26, 1.48, 3.60], look: [0.0, 1.31, 0.62], fov: 37, roll: 1.4 },
  ],
};

// Impact shakes: bags hit the fire, furnace flare, BANNED stamp slam.
const KICKS = [
  { f: 190, a: 0.05 },
  { f: 214, a: 0.038 },
  { f: 266, a: 0.07 },
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0013, kicks: KICKS });
  c.flash = f >= 87 && f < 90 ? (1 - (f - 87) / 3) * 0.26 :
    f >= 178 && f < 181 ? (1 - (f - 178) / 3) * 0.24 :
      f >= 260 && f < 263 ? (1 - (f - 260) / 3) * 0.24 : 0;
  c.shadowAt = S.id === 'furnace_burn' || S.id === 'ban_stamp' ? [0, 1.0, -1.2] : [0, 1.25, 0];
  return c;
};

// ---------- lens DOF ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'hook_bag') return { focus: dist(C.pos, [0, 1.25, 0]), cinf: 5.5, near: 0.6 };
  if (S.id === 'vault_xray') return { focus: dist(C.pos, [0, 1.45, 0]), cinf: 5.0, near: 0.5 };
  if (S.id === 'furnace_burn') return { focus: dist(C.pos, [0, 1.05, -1.25]), cinf: 4.2, near: 0.5 };
  return { focus: dist(C.pos, [0, 1.32, 0.62]), cinf: 9.0, near: 0.5 };
};

// ---------- world animation state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const explode = M.back(ramp(f, 90, 140), 1.3);
  const fire = S.id === 'furnace_burn' ? lerp(0.22, 1.0, M.easeOut(ramp(f, 180, 214)))
    : S.id === 'ban_stamp' ? lerp(1.0, 0.42, M.easeOut(ramp(f, 260, 290))) : 0.0;
  const stamp = f < 264 ? 0 : M.back(ramp(f, 264, 274), 2.0);
  return {
    mode: S.id === 'hook_bag' ? 'shop' : S.id === 'vault_xray' ? 'vault' : 'furnace',
    explode: clamp(explode, 0, 1.08),
    fire,
    drop: ramp(f, 182, 250),
    stamp,
    spin: f * 0.0022 + (S.id === 'hook_bag' ? 0.3 : 0),
    customer: 0,
  };
};

// ---------- diegetic HUD callouts ----------
const tag = (p, title, sub, accent = '#38bdf8', danger = false) => {
  const g = p.g;
  g.save();
  const w = 470, h = 168, x = 300 - w / 2, y = 500 - h / 2;
  g.beginPath(); g.roundRect(x, y, w, h, 22);
  g.fillStyle = danger ? 'rgba(38,6,12,0.94)' : 'rgba(9,20,34,0.93)';
  g.fill();
  g.lineWidth = 8; g.strokeStyle = danger ? '#ff4d5a' : accent; g.stroke();
  g.fillStyle = danger ? '#ff4d5a' : accent;
  g.fillRect(x + 26, y + 16, 78, 7);
  g.textAlign = 'center';
  g.font = '900 46px Arial Black, Impact, sans-serif';
  g.fillStyle = '#ffffff';
  g.fillText(title, 300, y + 86);
  g.font = '700 30px Consolas, monospace';
  g.fillStyle = danger ? '#ff4d5a' : accent;
  g.fillText(sub, 300, y + 132);
  g.restore();
};

// A cream boutique swing tag with a gold string.
const priceTag = (p, amount, label, ink = '#101820') => {
  const g = p.g;
  g.save();
  g.strokeStyle = '#d9b45c'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(300, 120); g.lineTo(300, 300); g.stroke();
  g.beginPath(); g.roundRect(140, 292, 320, 250, 26);
  g.fillStyle = '#f8f3e6'; g.fill();
  g.lineWidth = 11; g.strokeStyle = '#d9b45c'; g.stroke();
  g.fillStyle = ink; g.textAlign = 'center';
  g.font = '900 66px Georgia, "Times New Roman", serif';
  g.fillText(amount, 300, 430);
  g.font = '700 30px Arial, sans-serif';
  g.fillStyle = '#8a6a2f';
  g.fillText(label, 300, 492);
  g.restore();
};

// The BANNED stamp: hard red frame, official weight, tiny legal line.
const banStamp = (p, pop) => {
  const g = p.g;
  g.save();
  g.translate(300, 470);
  g.rotate(-0.10);
  const s = 0.82 + 0.18 * pop;
  g.scale(s, s);
  g.beginPath(); g.roundRect(-232, -150, 464, 286, 14);
  g.fillStyle = 'rgba(12,4,6,0.90)'; g.fill();
  g.lineWidth = 16; g.strokeStyle = '#ff3b4e'; g.stroke();
  g.beginPath(); g.roundRect(-210, -128, 420, 242, 8);
  g.lineWidth = 6; g.strokeStyle = 'rgba(255,59,78,0.55)'; g.stroke();
  g.textAlign = 'center';
  g.fillStyle = '#ff3b4e';
  g.font = '900 104px Arial Black, Impact, sans-serif';
  g.fillText('BANNED', 0, 22);
  g.fillStyle = '#ffffff';
  g.font = '900 44px Arial, sans-serif';
  g.fillText('FRANCE  /  2019', 0, 88);
  g.restore();
  const g2 = p.g;
  g2.save();
  g2.beginPath(); g2.roundRect(74, 690, 452, 104, 52);
  g2.fillStyle = 'rgba(9,10,14,0.94)'; g2.fill();
  g2.lineWidth = 6; g2.strokeStyle = '#d9b45c'; g2.stroke();
  g2.textAlign = 'center';
  g2.fillStyle = '#f6e7c2';
  g2.font = '700 30px Arial, sans-serif';
  g2.fillText('BURNING UNSOLD STOCK', 300, 730);
  g2.fillStyle = '#ff8f9c';
  g2.font = '900 34px Arial Black, sans-serif';
  g2.fillText('MADE ILLEGAL', 300, 772);
  g2.restore();
};

export const actorsAt = () => [];

export const fxAt = (f, T) => {
  const S = shotAt(f);
  const out = [];

  // --- Shot 1: the $2,000 tag, then "COST $180" whisper on the last beat
  if (S.id === 'hook_bag') {
    if (f >= 6) {
      const a = M.easeOut(ramp(f, 6, 18));
      out.push({
        key: 'tag_price_' + q(a, 2),
        x: 0.46, y: 1.80, z: 0.20, s: 0.36, alpha: a, shadow: false, order: 6,
        draw: (p) => priceTag(p, '$2,000', 'RETAIL'),
      });
    }
    if (f >= 58) {
      const a = M.easeOut(ramp(f, 58, 70));
      out.push({
        key: 'tag_cost', x: -0.44, y: 1.22, z: 0.15, s: 0.26, alpha: a, shadow: false, order: 6,
        draw: (p) => tag(p, 'COST  $180', 'LEATHER + HARDWARE', '#d9b45c', false),
      });
    }
  }

  // --- Shot 2: exploded bag value stack
  if (S.id === 'vault_xray') {
    if (f >= 100) {
      out.push({
        key: 'tag_retail', x: -0.50, y: 1.92, z: 0.25, s: 0.34, alpha: M.easeOut(ramp(f, 100, 112)), shadow: false, order: 6,
        draw: (p) => tag(p, '$2,000', 'ON THE SHELF', '#d9b45c', false),
      });
    }
    if (f >= 118) {
      out.push({
        key: 'tag_cost2', x: 0.52, y: 1.16, z: 0.25, s: 0.34, alpha: M.easeOut(ramp(f, 118, 130)), shadow: false, order: 6,
        draw: (p) => tag(p, 'COST  $180', 'TO MAKE ONE BAG', '#38bdf8', false),
      });
    }
    if (f >= 140) {
      out.push({
        key: 'tag_zero', x: 0.0, y: 0.40, z: 0.25, s: 0.34, alpha: M.easeOut(ramp(f, 140, 152)), shadow: false, order: 6,
        draw: (p) => tag(p, 'UNSOLD  =  $0', 'NO DISCOUNT ALLOWED', '#ff4d5a', true),
      });
    }
  }

  // --- Shot 3: live destruction counter
  if (S.id === 'furnace_burn') {
    const n = Math.floor(lerp(0, 1284, M.easeOut(ramp(f, 186, 250))));
    out.push({
      key: 'tag_burn_' + n,
      x: 0.30, y: 1.84, z: 0.55, s: 0.34, alpha: M.easeOut(ramp(f, 184, 194)), shadow: false, order: 6,
      draw: (p) => tag(p, 'DESTROYED', n.toLocaleString('en-US') + ' BAGS TONIGHT', '#ffb347', true),
    });
    if (f >= 226) {
      out.push({
        key: 'tag_price_protected', x: 0.30, y: 0.22, z: 0.55, s: 0.32, alpha: M.easeOut(ramp(f, 226, 236)), shadow: false, order: 6,
        draw: (p) => tag(p, 'PRICE: INTACT', 'SCARCITY IS THE PRODUCT', '#d9b45c', false),
      });
    }
  }

  // --- Shot 4: the law slams down
  if (S.id === 'ban_stamp') {
    const pop = f < 264 ? 0 : M.back(ramp(f, 264, 274), 2.0);
    out.push({
      key: 'stamp_' + q(pop, 2),
      x: 0.05, y: 1.02, z: 0.62, s: 0.74 * (0.75 + 0.25 * pop), alpha: clamp(pop * 1.4, 0, 1), shadow: false, order: 7,
      draw: (p) => banStamp(p, pop),
    });
  }

  return out;
};
