// Next-Gen Altraware 3D Reel starring REAL Noellyne Rig inside a 3D Dar es Salaam Duka + 3D Floating Dual-Phone M-Pesa Cutaway!
// Built for Altraware Hybrid Engine v2 (fusing mwijay__davie Noellyne rig + mwijay-content Three.js cel-shaded 3D).
import { M, clamp, lerp, ramp, camFromKeys, q } from './motion.js';

export const FPS = 30, TOTAL = 435;
export const SHOTS = [
  { id: 'duka_hook', a: 0, b: 124, light: 'duka_warm' },
  { id: 'mpesa_xray', a: 125, b: 320, light: 'blueprint' },
  { id: 'duka_cta', a: 321, b: 434, light: 'duka_warm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  duka_warm: {
    az: 35, el: 42,
    sky: '#fff3e0', ground: '#6d4c3d', hemi: 1.28,
    sun: '#ffd8a8', sunI: 2.3,
    fog: '#f4e7d3', fogNear: 12, fogFar: 60,
    skyTop: '#f4e7d3', skyHor: '#e8c9a8',
    sat: 1.12, gain: '#fffaf2', lift: '#040202', ink: '#1a1218', vig: 0.18,
  },
  blueprint: {
    az: 40, el: 38,
    sky: '#7dd3fc', ground: '#0a1d3a', hemi: 1.25,
    sun: '#e0f2fe', sunI: 2.2,
    fog: '#071730', fogNear: 12, fogFar: 46,
    skyTop: '#040d1e', skyHor: '#0c2752',
    sat: 1.16, gain: '#f4fbff', lift: '#020816', ink: '#040b18', vig: 0.25,
  },
  red_alert: {
    az: 28, el: 34,
    sky: '#fca5a5', ground: '#2a0812', hemi: 1.18,
    sun: '#ff758f', sunI: 2.6,
    fog: '#1c060e', fogNear: 12, fogFar: 42,
    skyTop: '#16030a', skyHor: '#3a0a18',
    sat: 1.20, gain: '#fff0f2', lift: '#0b0105', ink: '#120308', vig: 0.32,
  },
  emerald_safe: {
    az: 45, el: 40,
    sky: '#6ee7b7', ground: '#06261d', hemi: 1.26,
    sun: '#a7f3d0', sunI: 2.3,
    fog: '#062019', fogNear: 12, fogFar: 45,
    skyTop: '#031510', skyHor: '#083a2c',
    sat: 1.18, gain: '#f2fff9', lift: '#020c08', ink: '#04140e', vig: 0.24,
  },
};

export const lightFor = (S, f) => {
  if (S.id === 'mpesa_xray') {
    if (f >= 186 && f < 256) return { ...LIGHTS.red_alert };
    if (f >= 256) return { ...LIGHTS.emerald_safe };
  }
  return { ...LIGHTS[S.light] };
};

const CAMS = {
  duka_hook: [
    // Hero 3D Duka medium shot: full Noellyne behind counter + full 3D Faida POS tablet + crisp top header!
    { f: 0, pos: [0.22, 2.02, 4.75], look: [-0.08, 1.88, 0.0], fov: 41, roll: 0 },
    { f: 62, pos: [0.12, 1.98, 4.35], look: [-0.04, 1.88, 0.0], fov: 40, roll: -0.8 },
    { f: 124, pos: [-0.08, 1.94, 3.98], look: [0.02, 1.90, 0.0], fov: 39, roll: 0.6, ease: 'easeOut' },
  ],
  mpesa_xray: [
    // Wide 3D reveal of BOTH floating smartphones cleanly inside 9:16 with glowing bezels!
    { f: 125, pos: [0.0, 0.55, 6.55], look: [0.0, 0.35, 0.0], fov: 43, roll: -1.2 },
    { f: 185, pos: [0.15, 0.50, 6.15], look: [0.0, 0.35, 0.0], fov: 42, roll: 0.4 },
    // Punch in cleanly onto the LEFT FAKE SCAM PHONE (+255 712 884 190) with full red bezel visible!
    { f: 208, pos: [-0.90, 0.55, 4.35], look: [-0.82, 0.38, 0.0], fov: 40, roll: -2.6, ease: 'easeOut' },
    { f: 258, pos: [-0.85, 0.52, 4.18], look: [-0.82, 0.36, 0.0], fov: 39, roll: -3.0 },
    // Smooth curved sweep across to the RIGHT VERIFIED M-PESA PHONE with full emerald bezel visible!
    { f: 288, pos: [0.90, 0.55, 4.35], look: [0.82, 0.38, 0.0], fov: 40, roll: 1.4, path: [[0.0, 0.72, 5.25]] },
    { f: 320, pos: [0.84, 0.52, 4.20], look: [0.82, 0.36, 0.0], fov: 39, roll: 0.8 },
  ],
  duka_cta: [
    // Back in the warm 3D Duka — Noellyne thumbs-up next to Faida POS!
    { f: 321, pos: [-0.22, 2.00, 4.65], look: [-0.08, 1.88, 0.0], fov: 41, roll: 0.8 },
    { f: 434, pos: [0.12, 1.96, 4.20], look: [-0.05, 1.88, 0.0], fov: 39, roll: -0.6 },
  ],
};

const KICKS = [
  { f: 188, a: 0.055 }, // Red-alert scam slam!
  { f: 258, a: 0.025 }, // Green verified pop!
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash =
    f >= 121 && f < 127 ? (1 - (f - 121) / 6) * 0.85 :
    f >= 311 && f < 316 ? (1 - (f - 311) / 5) * 0.65 : 0;
  return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'duka_hook' || S.id === 'duka_cta') {
    return { focus: dist(C.pos, [0.22, 1.85, -0.35]), cinf: 6.5, near: 0.5 };
  }
  return { focus: dist(C.pos, [0, 0.4, 0]), cinf: 3.5, near: 0.4 };
};

export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'duka_hook' || S.id === 'duka_cta') return { mode: 'duka' };

  const enter = M.back(ramp(f, 121, 146), 1.4);
  const isFakeFocus = f >= 186 && f < 256;
  const isRealFocus = f >= 256;
  return {
    mode: 'phone_xray',
    fakeX: lerp(-2.2, -0.82, enter),
    fakeZ: isFakeFocus ? 0.35 : 0.0,
    fakeYaw: isFakeFocus ? 0.12 + Math.sin(f * 0.08) * 0.06 : 0.28,
    fakeRoll: isFakeFocus ? Math.sin(f * 0.35) * 0.025 : 0,
    fakeScale: isFakeFocus ? 1.08 : 0.96,
    realX: lerp(2.2, 0.82, enter),
    realZ: isRealFocus ? 0.35 : 0.0,
    realYaw: isRealFocus ? -0.12 + Math.sin(f * 0.08) * 0.06 : -0.28,
    realScale: isRealFocus ? 1.08 : 0.96,
  };
};

// Real Noellyne 3D Host animation state (pose switches + blinking + lively lip sync!)
export const noellyneAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'mpesa_xray') return { visible: false };

  // Full-figure poses (complete hands, zero missing cuffs!): desk -> phone -> thumbsup!
  const pose = S.id === 'duka_cta' ? 'thumbsup' : (f < 58 ? 'desk' : 'phone');
  // Deterministic lively lip-sync cadence (closed / mid / open) + natural pauses at sentence breaks
  const speaking = !(f >= 52 && f <= 58) && !(f >= 118 && f <= 124) && f < 424;
  const ph = (f * 3 + (f >> 2)) % 9;
  const mouth = !speaking ? 'closed' : (ph < 2 ? 'closed' : ph < 6 ? 'mid' : 'open');
  // Natural 4-frame blink every ~2.1s
  const blink = (f % 64) >= 58 && (f % 64) <= 61;
  // Gentle alive breathing bob
  const bob = Math.sin(f * 0.10) * 0.014;

  return {
    visible: true,
    pose,
    mouth,
    blink,
    x: 0.28,
    y: 0.86 + bob,
    z: -0.35,
    s: 1.08,
    roll: Math.sin(f * 0.05) * 0.012,
  };
};

// Crisp diegetic Kiswahili / Swanglish editorial callout badges
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const out = [];

  if (S.id === 'duka_hook') {
    out.push({
      key: f < 58 ? 'tag_hook1' : 'tag_hook2',
      x: -0.05,
      y: 2.02,
      z: 0.35,
      s: 0.88,
      draw: (p) => T.fxBlueprintTag(
        p,
        f < 58 ? 'MESEJI YA MALIPO?' : 'SUBIRI KWANZA!',
        f < 58 ? 'ANGALIA KABLA YA KUTOA MZIGO' : 'KAGUA JINA LA MTUMAJI',
        '#fbbf24',
        false
      ),
    });
  }

  if (S.id === 'mpesa_xray') {
    if (f < 186) {
      out.push({
        key: 'tag_cmp',
        x: 0.0,
        y: -1.85,
        z: 0.65,
        s: 0.92,
        draw: (p) => T.fxBlueprintTag(p, 'LINGANISHA SMS', 'HEADER YA MTUMAJI', '#38bdf8', false),
      });
    } else if (f < 258) {
      const blink = (f % 8) < 5 ? 1 : 0.68;
      out.push({
        key: 'tag_fake',
        x: -0.82,
        y: -1.78,
        z: 0.65,
        s: 0.78,
        alpha: blink,
        draw: (p) => T.fxBlueprintTag(p, 'MESEJI FEKI!', 'NAMBA YA KAWAIDA (+255)', '#ff4d5a', true),
      });
    } else {
      out.push({
        key: 'tag_real',
        x: 0.82,
        y: -1.78,
        z: 0.65,
        s: 0.78,
        draw: (p) => T.fxBlueprintTag(p, 'M-PESA HALISI', 'THIBITISHA SALIO LAKO', '#10b981', false),
      });
    }
  }

  if (S.id === 'duka_cta') {
    out.push({
      key: 'tag_faida',
      x: -0.05,
      y: 2.02,
      z: 0.35,
      s: 0.90,
      draw: (p) => T.fxBlueprintTag(p, 'FAIDA POS · ALTRAWARE', 'LINDA DUKA LAKO KWA SEKUNDE 3', '#10b981', false),
    });
  }

  return out;
};
