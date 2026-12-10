// "Mtego wa Meseji Feki ya M-Pesa" — 49.87s Niche 3 (sw-siri-tz) story.
// Voice: Gemini 3.8 Flash TTS (Kore), natural Tanzanian Kiswahili. 1496 frames @ 30fps.
// 0.00-3.52  "Meseji inakuja: umepokea shilingi laki moja na nusu."
// 4.02-6.88  "Mteja anasema ameisha lipa, anataka abebe mzigo."
// 7.24-9.04  "Subiri! Usikimbie."
// 9.42-10.72 "Angalia jina la mtumaji."
// 11.08-15.72 "Kama unaona namba ya kawaida inayoanza na sifuri saba, hiyo ni feki."
// 16.66-20.04 "M-Pesa halisi hutumia jina M-PESA na namba ya muamala."
// 20.58-24.04 "Meseji feki hutengenezwa kwa programu, kwa sababu wanajua wewe una haraka."
// 24.68-27.92 "Ukitoa mzigo, pesa haipo, na hasara inabaki kwako."
// 28.71-31.60 "Siri ya usalama ni moja: usiamini SMS."
// 32.20-33.76 "Hakiki kwenye simu yako mwenyewe."
// 34.20-37.42 "Fungua app ya M-Pesa, au piga namba ya kuangalia salio."
// 37.92-40.88 "M-Pesa haitakutumia meseji kukuomba PIN yako."
// 41.30-43.66 "Kama pesa haionekani, mteja asubiri."
// 44.66-49.78 "Faida POS inakusaidia kuthibitisha malipo papo hapo, duka lako likiwa salama."
import { M, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';

export const FPS = 30, TOTAL = 1496;
export const SHOTS = [
  { id: 'duka_hook', a: 0, b: 206, light: 'duka_gold' },
  { id: 'sms_macro', a: 207, b: 471, light: 'sms_cool' },
  { id: 'xray_headers', a: 472, b: 601, light: 'blueprint' },
  { id: 'scam_reveal', a: 602, b: 837, light: 'red_alert' },
  { id: 'verify_steps', a: 838, b: 1122, light: 'emerald_safe' },
  { id: 'verify_wait', a: 1123, b: 1338, light: 'emerald_safe' },
  { id: 'payoff_faida', a: 1339, b: 1495, light: 'duka_safe' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 5-mood lighting arc (warm duka -> cold phone -> cobalt blueprint -> red alert -> emerald safe -> warm payoff) ----------
export const LIGHTS = {
  duka_gold: {
    az: 38, el: 44,
    sky: '#fff3e0', ground: '#6d4c3d', hemi: 1.30,
    sun: '#ffd8a8', sunI: 2.4,
    fog: '#f4e7d3', fogNear: 13, fogFar: 70,
    skyTop: '#f4e7d3', skyHor: '#e8c9a8', sunDisc: '#fff3d1', sunSize: 0.004,
    sat: 1.14, gain: '#fffaf2', lift: '#040202', ink: '#1a1218', vig: 0.19, shadowExt: 10,
  },
  sms_cool: {
    az: 12, el: 30,
    sky: '#a5b4fc', ground: '#111a2e', hemi: 1.12,
    sun: '#c7d2fe', sunI: 2.1,
    fog: '#0b1222', fogNear: 10, fogFar: 40,
    skyTop: '#060b18', skyHor: '#16213d', sunDisc: '#000000', sunSize: 0,
    sat: 1.16, gain: '#f2f6ff', lift: '#02040c', ink: '#070b16', vig: 0.30, shadowExt: 10,
  },
  blueprint: {
    az: 42, el: 38,
    sky: '#7dd3fc', ground: '#0a1d3a', hemi: 1.26,
    sun: '#e0f2fe', sunI: 2.3,
    fog: '#071730', fogNear: 12, fogFar: 46,
    skyTop: '#040d1e', skyHor: '#0c2752', sunDisc: '#000000', sunSize: 0,
    sat: 1.18, gain: '#f4fbff', lift: '#020816', ink: '#030b1a', vig: 0.26, shadowExt: 10,
  },
  red_alert: {
    az: 28, el: 34,
    sky: '#fca5a5', ground: '#2a0812', hemi: 1.16,
    sun: '#ff758f', sunI: 2.7,
    fog: '#1c060e', fogNear: 11, fogFar: 40,
    skyTop: '#16030a', skyHor: '#3a0a18', sunDisc: '#000000', sunSize: 0,
    sat: 1.22, gain: '#fff0f2', lift: '#0b0105', ink: '#120308', vig: 0.34, shadowExt: 10,
  },
  emerald_safe: {
    az: 45, el: 40,
    sky: '#6ee7b7', ground: '#06261d', hemi: 1.26,
    sun: '#a7f3d0', sunI: 2.3,
    fog: '#062019', fogNear: 12, fogFar: 45,
    skyTop: '#031510', skyHor: '#083a2c', sunDisc: '#000000', sunSize: 0,
    sat: 1.18, gain: '#f2fff9', lift: '#020c08', ink: '#04140e', vig: 0.24, shadowExt: 10,
  },
  duka_safe: {
    az: 42, el: 44,
    sky: '#fff7e8', ground: '#5d5140', hemi: 1.32,
    sun: '#ffe3ae', sunI: 2.4,
    fog: '#f3ead8', fogNear: 14, fogFar: 72,
    skyTop: '#f6ecd8', skyHor: '#e7d2ae', sunDisc: '#fff8dc', sunSize: 0.004,
    sat: 1.16, gain: '#fffdf4', lift: '#030403', ink: '#171317', vig: 0.18, shadowExt: 10,
  },
};

export const lightFor = (S, f) => {
  if (S.id === 'verify_wait' && f >= 1239) return { ...LIGHTS.emerald_safe, sun: '#fda4af', sky: '#a7f3d0' };
  return { ...LIGHTS[S.light] };
};

// ---------- shot-director cameras ----------
const CAMS = {
  duka_hook: [
    { f: 0, pos: [0.00, 1.88, 5.35], look: [0.00, 1.55, 0.25], fov: 44, roll: 0 },
    { f: 72, pos: [0.05, 1.83, 4.98], look: [0.02, 1.50, 0.22], fov: 43, roll: -1.0 },
    { f: 140, pos: [0.15, 1.78, 4.60], look: [0.07, 1.47, 0.25], fov: 42, roll: 1.1, ease: 'easeOut' },
    { f: 206, pos: [0.25, 1.72, 4.35], look: [0.10, 1.44, 0.28], fov: 41, roll: 1.5 },
  ],
  sms_macro: [
    { f: 207, pos: [0.00, 0.98, 4.45], look: [0.00, 0.92, 0.00], fov: 40, roll: -1.4 },
    { f: 268, pos: [0.10, 1.00, 4.15], look: [0.00, 0.94, 0.00], fov: 38, roll: 0.5 },
    { f: 330, pos: [-0.02, 1.02, 3.95], look: [0.00, 0.96, 0.00], fov: 36, roll: -2.2, ease: 'easeOut' },
    { f: 400, pos: [-0.12, 1.04, 3.80], look: [0.00, 0.97, 0.00], fov: 35, roll: 2.4 },
    { f: 471, pos: [0.12, 1.02, 3.85], look: [0.00, 0.96, 0.00], fov: 35.5, roll: 0.8 },
  ],
  xray_headers: [
    { f: 472, pos: [0.00, 0.62, 6.85], look: [0.00, 0.52, 0.00], fov: 42, roll: -1.2 },
    { f: 505, pos: [0.18, 0.62, 6.35], look: [0.00, 0.52, 0.00], fov: 41, roll: 0.6 },
    { f: 545, pos: [-0.92, 0.62, 4.55], look: [-0.86, 0.56, 0.00], fov: 38, roll: -2.6, ease: 'easeOut' },
    { f: 575, pos: [-0.18, 0.78, 5.45], look: [0.00, 0.62, 0.00], fov: 39, roll: 1.2, path: [[-0.55, 0.85, 5.15]] },
    { f: 601, pos: [0.92, 0.62, 4.45], look: [0.86, 0.56, 0.00], fov: 37, roll: 1.8 },
  ],
  scam_reveal: [
    { f: 602, pos: [0.02, 1.14, 5.45], look: [-0.16, 0.82, 0.10], fov: 42, roll: -1.6 },
    { f: 668, pos: [0.02, 1.08, 4.92], look: [-0.20, 0.78, 0.06], fov: 40, roll: 0.9 },
    { f: 748, pos: [0.08, 1.00, 4.45], look: [-0.22, 0.72, 0.05], fov: 38, roll: -2.6, ease: 'easeOut' },
    { f: 837, pos: [0.12, 0.94, 4.15], look: [-0.22, 0.66, 0.05], fov: 37, roll: 2.1 },
  ],
  verify_steps: [
    { f: 838, pos: [0.00, 0.78, 6.15], look: [0.00, 0.60, 0.00], fov: 42.5, roll: -1.3 },
    { f: 908, pos: [0.18, 0.76, 5.55], look: [0.00, 0.60, 0.00], fov: 40.5, roll: 0.7 },
    { f: 1006, pos: [-0.18, 0.80, 4.95], look: [0.05, 0.62, 0.00], fov: 38.5, roll: -1.8 },
    { f: 1122, pos: [0.14, 0.76, 4.75], look: [0.06, 0.62, 0.00], fov: 37.5, roll: 1.4 },
  ],
  verify_wait: [
    { f: 1123, pos: [0.30, 0.78, 5.30], look: [0.30, 0.60, 0.00], fov: 40.5, roll: 1.5 },
    { f: 1236, pos: [0.30, 0.80, 4.90], look: [0.30, 0.62, 0.00], fov: 38.5, roll: -1.2 },
    { f: 1338, pos: [0.26, 0.78, 4.62], look: [0.30, 0.62, 0.00], fov: 37.5, roll: 1.8 },
  ],
  payoff_faida: [
    { f: 1339, pos: [0.34, 1.98, 4.85], look: [-0.06, 1.62, 0.18], fov: 41, roll: 0.9 },
    { f: 1420, pos: [0.10, 1.92, 4.42], look: [0.00, 1.60, 0.18], fov: 40, roll: -0.7 },
    { f: 1495, pos: [0.36, 1.88, 4.12], look: [0.06, 1.56, 0.20], fov: 39, roll: 0.9 },
  ],
};

const KICKS = [
  { f: 207, a: 0.030 }, // hard cut into the phone macro
  { f: 472, a: 0.034 }, // blueprint explode
  { f: 500, a: 0.022 }, // real M-PESA reveal
  { f: 602, a: 0.055 }, // red-alert scam slam
  { f: 740, a: 0.040 }, // TSh 0 loss
  { f: 838, a: 0.028 }, // emerald safe reveal
  { f: 1239, a: 0.032 }, // no money -> customer waits
  { f: 1339, a: 0.026 }, // Faida POS payoff
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash =
    f >= 472 && f < 478 ? (1 - (f - 472) / 6) * 0.85 :
    f >= 602 && f < 607 ? (1 - (f - 602) / 5) * 0.55 :
    f >= 838 && f < 843 ? (1 - (f - 838) / 5) * 0.60 : 0;
  return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'duka_hook') return { focus: dist(C.pos, [-0.2, 1.7, 0.2]), cinf: 6.0, near: 0.55 };
  if (S.id === 'payoff_faida') return { focus: dist(C.pos, [-0.1, 1.65, 0.2]), cinf: 6.0, near: 0.55 };
  if (S.id === 'sms_macro') return { focus: dist(C.pos, [0, 0.9, 0]), cinf: 2.8, near: 0.4 };
  if (S.id === 'xray_headers') return { focus: dist(C.pos, [0, 0.55, 0]), cinf: 3.2, near: 0.4 };
  if (S.id === 'scam_reveal') return { focus: dist(C.pos, [0.1, 0.8, 0]), cinf: 3.6, near: 0.4 };
  return { focus: dist(C.pos, [0.35, 0.6, 0]), cinf: 3.2, near: 0.4 };
};

// ---------- world animation state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'duka_hook') return { mode: 'duka', payoff: false };
  if (S.id === 'payoff_faida') return { mode: 'duka', payoff: true };
  if (S.id === 'sms_macro') {
    return { mode: 'macro', t: ramp(f, 207, 471), glow: 0.55 + 0.45 * Math.sin(f * 0.18) };
  }
  if (S.id === 'xray_headers') {
    return {
      mode: 'xray',
      enter: clamp(M.back(ramp(f, 472, 505), 1.35), 0, 1.1),
      real: f >= 500,
      t: ramp(f, 472, 601),
    };
  }
  if (S.id === 'scam_reveal') {
    return {
      mode: 'scam',
      t: ramp(f, 602, 700),
      zero: f >= 740,
      panic: ramp(f, 740, 800),
    };
  }
  return {
    mode: 'verify',
    step: f < 908 ? 1 : f < 1006 ? 2 : 3,
    zero: f >= 1239,
    t: ramp(f, 838, 1338),
  };
};

// ---------- 2D expressive cast ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idl = idle(f, 3);
  const bl = blinkAt(f, 3);

  if (S.id === 'duka_hook') {
    const bobS = Math.sin(f * 0.33) * 1.4;
    const exprS = f < 120 ? 'stern' : (f < 170 ? 'squint' : 'stubborn');
    const exprC = f < 110 ? 'grin' : (f < 175 ? 'nervous' : 'shock');
    const keyS = `shop_${exprS}_${q(bl, 1)}_${q(idl.bob, 3)}_${q(idl.tilt, 1)}_${q(bobS, 1)}`;
    const keyC = `cust_${exprC}_${q(bl, 1)}_${q(idl.bob, 3)}_${q(idl.tilt, 1)}`;
    return [
      {
        key: keyS,
        x: -0.62, y: 0.04 + idl.bob, z: 0.18, s: 1.02,
        blob: false, shadow: true, order: 3,
        draw: (p) => T.romanFront(p, 'shopkeeper', {
          expr: exprS, blink: bl, look: 0.32, facing: -0.18, seed: 11,
          L: 'hip', R: f < 120 ? 'point' : 'cheek',
          tilt: -2 + idl.tilt, headTilt: idl.headTilt + bobS,
        }),
      },
      {
        key: keyC,
        x: 0.62, y: 0.02 + idl.bob * 1.2, z: 1.10, s: 0.96,
        blob: false, shadow: true, order: 4,
        draw: (p) => T.romanFront(p, 'customer', {
          expr: exprC, blink: bl, look: -0.42, facing: -0.55, seed: 23,
          L: 'belly', R: f < 110 ? 'point' : 'cheek',
          tilt: 2 + idl.tilt, headTilt: -idl.headTilt,
        }),
      },
    ];
  }

  if (S.id === 'scam_reveal') {
    const key = `scam_${q(bl, 1)}_${q(idl.bob, 3)}_${f > 740 ? 1 : 0}`;
    return [{
      key,
      x: -0.75, y: 0.0 + idl.bob, z: 0.45, s: 1.06,
      blob: false, shadow: true, order: 3,
      draw: (p) => T.romanFront(p, 'scammer', {
        expr: f < 740 ? 'grin' : 'laugh', blink: bl, look: 0.28, facing: 0.22, seed: 31,
        L: 'reach', R: 'point', tilt: 1.5 + idl.tilt, headTilt: idl.headTilt,
      }),
    }];
  }

  if (S.id === 'payoff_faida') {
    const bobS = Math.sin(f * 0.30) * 1.2;
    const keyS = `shop_ok_${q(bl, 1)}_${q(idl.bob, 3)}_${q(bobS, 1)}`;
    return [
      {
        key: keyS,
        x: -0.58, y: 0.04 + idl.bob, z: 0.18, s: 1.02,
        blob: false, shadow: true, order: 3,
        draw: (p) => T.romanFront(p, 'shopkeeper', {
          expr: 'relief', blink: bl, look: 0.20, facing: -0.1, seed: 11,
          L: 'thumb', R: 'hip', tilt: -2 + idl.tilt, headTilt: idl.headTilt + bobS,
        }),
      },
    ];
  }

  return [];
};

// ---------- diegetic HUD callouts ----------
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const out = [];

  if (S.id === 'duka_hook') {
    if (f >= 40) {
      const second = f >= 138;
      out.push({
        key: second ? 'hook_wait' : 'hook_sms',
        x: 0.00, y: 1.62, z: 0.42, s: 0.78,
        draw: (p) => T.fxBlueprintTag(
          p,
          second ? 'SUBIRI · ANGALIA MTUMAJI' : 'MESEJI MPYA IMEWASILI',
          second ? 'USITOE MZIGO BADO' : 'MALIPO YAMEDAIWA · TSh 150,000',
          second ? '#ff4d5a' : '#fbbf24',
          second
        ),
      });
    }
  }

  if (S.id === 'sms_macro') {
    const warn = f >= 300;
    out.push({
      key: warn ? 'macro_warn' : 'macro_look',
      x: 0.0, y: 1.00, z: 0.55, s: 0.70,
      draw: (p) => T.fxBlueprintTag(
        p,
        warn ? 'NAMBA YA KAWAIDA = FEKI' : 'ANGALIA MTUMAJI',
        warn ? '+255 712 884 190' : 'SI JINA M-PESA',
        warn ? '#ff4d5a' : '#38bdf8',
        warn
      ),
    });
  }

  if (S.id === 'xray_headers') {
    const real = f >= 500;
    out.push({
      key: real ? 'xray_real' : 'xray_fake',
      x: 0.0, y: -1.40, z: 0.60, s: 0.84,
      draw: (p) => T.fxBlueprintTag(
        p,
        real ? 'M-PESA HALISI' : 'NAMBA YA KAWAIDA = FEKI',
        real ? 'JINA M-PESA + NAMBA YA MUAMALA' : 'MTUMAJI: +255 712 884 190',
        real ? '#10b981' : '#ff4d5a',
        !real
      ),
    });
  }

  if (S.id === 'scam_reveal') {
    out.push({
      key: f >= 740 ? 'scam_zero' : 'scam_gen',
      x: 0.0, y: -0.70, z: 1.35, s: 0.78,
      draw: (p) => T.fxBlueprintTag(
        p,
        f >= 740 ? 'MZIGO UMEONDOKA' : 'PROGRAMU ZA KUGHUSHI',
        f >= 740 ? 'PESA HAIPO · HASARA YAKO' : 'SMS FEKI HUTENGENEZWA',
        '#ff4d5a',
        true
      ),
    });
    if (f >= 740) {
      out.push({
        key: 'zero_card',
        x: 0.12, y: -0.25, z: 1.45, s: 0.66,
        draw: (p) => T.fxZeroCard(p),
      });
    }
  }

  if (S.id === 'verify_steps' || S.id === 'verify_wait') {
    const step = f < 908 ? 1 : f < 1006 ? 2 : 3;
    const zero = f >= 1239;
    const titles = ['USIAMINI SMS', 'HAKIKI MWENYEWE', 'ANGALIA SALIO'];
    const subs = ['HATA IKIONEKANA HALISI', 'FUNGUA APP YAKO YA M-PESA', 'PIGA NAMBA YA SALIO'];
    if (!zero) out.push({
      key: `verify_${step}`,
      x: S.id === 'verify_wait' ? 0.30 : 0.0, y: 0.80, z: 0.50, s: 0.76,
      draw: (p) => T.fxBlueprintTag(
        p,
        `${step} · ${titles[step - 1]}`,
        subs[step - 1],
        '#10b981',
        false
      ),
    });
    if (f >= 1138 && f < 1239) {
      out.push({
        key: 'pin_tag',
        x: 0.30, y: -1.10, z: 0.58, s: 0.72,
        draw: (p) => T.fxBlueprintTag(p, 'M-PESA HAIKUOMBI PIN', 'USITUME PIN KWA MTU', '#10b981', false),
      });
    }
  }

  if (S.id === 'payoff_faida') {
    out.push({
      key: 'payoff_tag',
      x: 0.0, y: 1.78, z: 0.42, s: 0.82,
      draw: (p) => T.fxBlueprintTag(p, 'FAIDA POS · ALTRAWARE', 'MALIPO YAMETHIBITISHWA', '#10b981', false),
    });
    if (f >= 1345) {
      out.push({
        key: `confetti_${Math.floor((f - 1345) / 3)}`,
        x: 0.0, y: 0.9, z: 1.2, s: 1.0,
        draw: (p) => T.fxConfetti(p, (f - 1345) / 30),
      });
    }
  }

  return out;
};
