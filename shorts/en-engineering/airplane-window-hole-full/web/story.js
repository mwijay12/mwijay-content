// COMPLETE 40.39s Viral Short: "Why Every Airplane Window Has a Tiny Hole"
// Timed strictly to Voicebox am_michael voice.mp3 (40.394s, 30 fps = 1212 frames).
// 0.00-4.31s  (f0-f129):     "Look closely at the bottom of any airplane window, and you will spot a tiny hole."
// 4.87-6.67s  (f146-f200):   "Most passengers think it is a flaw."
// 7.18-10.74s (f215-f322):   "It is actually keeping the window from exploding at thirty thousand feet."
// 11.38-14.83s (f341-f445):  "You see, an airplane window is not one piece of glass."
// 15.26-17.46s (f458-f524):  "It is three separate acrylic panes."
// 17.91-20.09s (f537-f603):  "The inner pane is just a scratch guard."
// 20.59-23.47s (f618-f704):  "The outer pane takes all the crushing cabin pressure."
// 24.51-33.29s (f735-f999):  "And that tiny hole in the middle pane acts as a bleed valve, letting cabin air equalize the pressure while stopping frost from fogging your view."
// 34.06-34.45s (f1022-f1033): "Plug it," (HARD MUSIC DROP TO DEAD SILENCE!)
// 34.95-40.39s (f1049-f1211): "and stress builds where it was never meant to go—turning your window into a ticking pressure bomb."
import { M, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';

export const FPS = 30, TOTAL = 1212;
export const SHOTS = [
  { id: 'hook_cabin', a: 0, b: 210, light: 'sunset_cabin' },
  { id: 'danger_tease', a: 211, b: 340, light: 'twilight_cabin' },
  { id: 'xray_three_panes', a: 341, b: 534, light: 'blueprint' },
  { id: 'pane_roles', a: 535, b: 728, light: 'blueprint' },
  { id: 'bleed_flow_frost', a: 729, b: 1014, light: 'blueprint_gold' },
  { id: 'plug_stress', a: 1015, b: 1145, light: 'red_alert' },
  { id: 'shatter_payoff', a: 1146, b: 1211, light: 'red_alert' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 4-mood dynamic lighting arc ----------
export const LIGHTS = {
  sunset_cabin: {
    az: 195, el: 18,
    sky: '#ffd9b3', ground: '#3b4a66', hemi: 1.25,
    sun: '#ffbc75', sunI: 2.6,
    fog: '#f7b279', fogNear: 90, fogFar: 650,
    skyTop: '#2b589c', skyHor: '#ffb870', sunDisc: '#fff3d1', sunSize: 0.006,
    sat: 1.15, gain: '#fff6eb', lift: '#050308', ink: '#12101c', vig: 0.20, shadowExt: 10,
  },
  twilight_cabin: {
    az: 205, el: 10,
    sky: '#a78bfa', ground: '#24223b', hemi: 1.12,
    sun: '#fb923c', sunI: 2.5,
    fog: '#5b3a6e', fogNear: 80, fogFar: 600,
    skyTop: '#17153b', skyHor: '#9d4edd', sunDisc: '#ff8a5b', sunSize: 0.005,
    sat: 1.18, gain: '#f8eeff', lift: '#060312', ink: '#110a1e', vig: 0.28, shadowExt: 10,
  },
  blueprint: {
    az: 42, el: 38,
    sky: '#7dd3fc', ground: '#0a1d3a', hemi: 1.25,
    sun: '#e0f2fe', sunI: 2.3,
    fog: '#071730', fogNear: 12, fogFar: 46,
    skyTop: '#040d1e', skyHor: '#0c2752', sunDisc: '#000000', sunSize: 0,
    sat: 1.18, gain: '#f4fbff', lift: '#020816', ink: '#030b1a', vig: 0.26, shadowExt: 10,
  },
  blueprint_gold: {
    az: 52, el: 44,
    sky: '#bae6fd', ground: '#102642', hemi: 1.32,
    sun: '#fef08a', sunI: 2.4,
    fog: '#081c38', fogNear: 12, fogFar: 48,
    skyTop: '#051226', skyHor: '#103563', sunDisc: '#000000', sunSize: 0,
    sat: 1.20, gain: '#fffdf2', lift: '#020a18', ink: '#040d1c', vig: 0.25, shadowExt: 10,
  },
  red_alert: {
    az: 30, el: 32,
    sky: '#fca5a5', ground: '#2a0812', hemi: 1.15,
    sun: '#ff7084', sunI: 2.7,
    fog: '#1c060e', fogNear: 12, fogFar: 42,
    skyTop: '#16030a', skyHor: '#3a0a18', sunDisc: '#000000', sunSize: 0,
    sat: 1.22, gain: '#fff0f2', lift: '#0b0105', ink: '#120308', vig: 0.34, shadowExt: 10,
  },
};

export const lightFor = (S, f) => {
  if (S.id === 'plug_stress' && f < 1030) return { ...LIGHTS.blueprint_gold };
  return { ...LIGHTS[S.light] };
};

// ---------- shot-director cameras ----------
const CAMS = {
  hook_cabin: [
    { f: 0, pos: [2.28, 1.88, 2.08], look: [-1.05, 1.62, 0.05], fov: 40, roll: 0 },
    { f: 85, pos: [1.85, 1.80, 1.75], look: [-1.18, 1.56, 0.02], fov: 38, roll: -1.0 },
    { f: 165, pos: [0.80, 1.64, 0.96], look: [-1.64, 1.66, 0.0], fov: 35, roll: 1.0, ease: 'easeOut' },
    { f: 210, pos: [0.65, 1.62, 0.85], look: [-1.64, 1.64, 0.0], fov: 34, roll: 1.5 },
  ],
  danger_tease: [
    { f: 211, pos: [2.15, 1.84, 1.95], look: [-1.10, 1.62, 0.04], fov: 39, roll: -1.5 },
    { f: 280, pos: [1.65, 1.78, 1.62], look: [-1.25, 1.60, 0.02], fov: 36, roll: -2.8 },
    { f: 340, pos: [0.58, 1.58, 0.78], look: [-1.64, 1.62, 0.0], fov: 32, roll: 2.0, ease: 'easeOut' },
  ],
  xray_three_panes: [
    // Start tight on stacked "1 pane" assembly, then pull wide as the 3 panes EXPLODE apart at f458!
    { f: 341, pos: [1.85, 0.95, 5.65], look: [0.0, 0.65, 0.0], fov: 40, roll: -1.5 },
    { f: 450, pos: [2.35, 1.05, 6.25], look: [0.0, 0.65, 0.0], fov: 41, roll: 0.0 },
    { f: 505, pos: [2.95, 1.18, 7.15], look: [0.0, 0.65, 0.0], fov: 42, roll: 1.2, ease: 'easeOut' },
    { f: 534, pos: [3.15, 1.20, 7.05], look: [0.0, 0.65, 0.0], fov: 42, roll: 0.8 },
  ],
  pane_roles: [
    // Focus on Inner Pane (right, +X) f535-614, then sweep across to Outer Pane (left, -X) f615-728!
    { f: 535, pos: [3.25, 1.05, 5.85], look: [0.65, 0.55, 0.0], fov: 39, roll: 0.8 },
    { f: 610, pos: [2.85, 0.98, 5.45], look: [0.85, 0.55, 0.0], fov: 38, roll: -0.5 },
    { f: 665, pos: [-1.35, 1.05, 6.15], look: [-0.75, 0.58, 0.0], fov: 40, roll: -1.6, path: [[0.95, 1.25, 6.45]] },
    { f: 728, pos: [-1.15, 1.10, 6.35], look: [-0.65, 0.62, 0.0], fov: 40, roll: -1.0 },
  ],
  bleed_flow_frost: [
    // Smooth hero orbit highlighting the Golden Middle Bleed Pane + live PSI gauge + airflow!
    { f: 729, pos: [2.35, 1.18, 6.85], look: [0.0, 0.65, 0.0], fov: 42, roll: 0.5 },
    { f: 845, pos: [1.85, 0.45, 5.25], look: [0.0, 0.15, 0.0], fov: 38, roll: -1.2, ease: 'easeOut' },
    { f: 935, pos: [2.65, 1.38, 6.75], look: [0.0, 0.68, 0.0], fov: 41, roll: 1.2, path: [[2.55, 0.95, 6.10]] },
    { f: 1014, pos: [2.15, 1.15, 6.35], look: [0.0, 0.55, 0.0], fov: 40, roll: 0.4 },
  ],
  plug_stress: [
    // Tight dramatic close-up as red plug rockets into middle bleed hole at f1022 -> slams at f1032!
    { f: 1015, pos: [2.15, 0.25, 4.55], look: [0.10, -0.20, 0.0], fov: 38, roll: 0 },
    { f: 1036, pos: [1.85, 0.32, 4.25], look: [0.0, -0.10, 0.0], fov: 36, roll: -2.5, ease: 'easeOut' },
    // Pull back to show PSI gauge spiking red + outer glass cracking violently!
    { f: 1105, pos: [1.95, 1.05, 6.55], look: [-0.15, 0.65, 0.0], fov: 42, roll: -3.4 },
    { f: 1145, pos: [1.75, 0.98, 6.25], look: [-0.15, 0.60, 0.0], fov: 41, roll: -3.8 },
  ],
  shatter_payoff: [
    // Punch in right before "pressure bomb" (f1172), then explosive shatter + 4.5deg Dutch roll!
    { f: 1146, pos: [1.65, 0.95, 6.10], look: [-0.18, 0.58, 0.0], fov: 40, roll: -3.5 },
    { f: 1171, pos: [1.30, 0.88, 5.65], look: [-0.20, 0.55, 0.0], fov: 38, roll: -4.2 },
    { f: 1211, pos: [1.98, 0.92, 6.65], look: [0.05, 0.45, 0.0], fov: 44, roll: 4.5, ease: 'easeOut' },
  ],
};

// Impact flip-shakes: f458 = 3-pane burst, f1031 = plug slam, f1075 = crack snap, f1172 = GLASS SHATTERS!
const KICKS = [
  { f: 245, a: 0.025 },
  { f: 458, a: 0.032 },
  { f: 1031, a: 0.05 },
  { f: 1078, a: 0.035 },
  { f: 1172, a: 0.075 },
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0008, kicks: KICKS });
  c.flash =
    f >= 341 && f < 347 ? (1 - (f - 341) / 6) * 0.88 :
    f >= 1172 && f < 1176 ? (1 - (f - 1172) / 4) * 0.60 : 0;
  c.shadowAt = (S.id === 'hook_cabin' || S.id === 'danger_tease') ? [-1.0, 1.5, 0] : [0, 0.5, 0];
  return c;
};

// ---------- lens DOF ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'hook_cabin' || S.id === 'danger_tease') {
    const focusPt = f < 110 ? [-0.52, 1.65, 0.10] : [-1.64, 1.50, 0];
    return { focus: dist(C.pos, focusPt), cinf: 5.5, near: 0.6 };
  }
  return { focus: dist(C.pos, [0, 0.45, 0]), cinf: 3.8, near: 0.4 };
};

// ---------- world animation state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'hook_cabin' || S.id === 'danger_tease') return { mode: 'cabin' };

  // Stay stacked as "1 pane" until f456 ("three separate acrylic panes"), then explode apart!
  const explode = f < 456 ? 0.02 : M.back(ramp(f, 456, 492), 1.35);
  const yaw =
    S.id === 'xray_three_panes' ? lerp(-0.24, 0.18, M.smooth(ramp(f, 341, 534))) :
    S.id === 'pane_roles' ? lerp(0.18, -0.22, M.smooth(ramp(f, 535, 728))) :
    S.id === 'bleed_flow_frost' ? lerp(-0.22, 0.24, M.smooth(ramp(f, 729, 1014))) :
    S.id === 'plug_stress' ? lerp(0.24, 0.34, M.smooth(ramp(f, 1015, 1145))) :
    lerp(0.34, 0.18, M.smooth(ramp(f, 1146, 1211)));

  const plug = f < 1020 ? 0 : M.back(ramp(f, 1020, 1032), 1.2);
  const stress = f < 1032 ? 0 : M.easeOut(ramp(f, 1032, 1135));
  const psi = f < 1032
    ? 0.28 + 0.05 * Math.sin(f * 0.12)
    : lerp(0.28, 0.99, M.easeOut(ramp(f, 1032, 1095)));
  const crack = f < 1068 ? 0 : M.easeOut(ramp(f, 1068, 1170));
  const shatter = f < 1172 ? 0 : M.easeOut(ramp(f, 1172, 1211)) * 1.10;

  return {
    mode: 'xray',
    explode: clamp(explode, 0, 1.15),
    yaw,
    plug: clamp(plug, 0, 1.05),
    stress,
    psi,
    crack,
    shatter,
    gauge: f >= 595,
  };
};

// ---------- 2D expressive cast ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idl = idle(f, 3);
  const bl = blinkAt(f, 3);

  if (S.id === 'hook_cabin' || S.id === 'danger_tease') {
    const headBob = Math.sin(f * 0.38) * 1.5;
    const expr = S.id === 'danger_tease' ? 'shock' : (f < 80 ? 'neutral' : 'squint');
    const L = S.id === 'danger_tease' ? 'up' : 'point';
    const R = S.id === 'danger_tease' ? 'cheek' : 'hip';
    const key = `trav_${expr}_${L}_${q(bl, 1)}_${q(idl.bob, 3)}_${q(idl.tilt, 1)}_${q(headBob, 1)}`;
    return [{
      key,
      x: -0.52,
      y: 0.28 + idl.bob,
      z: 0.10,
      s: 0.88,
      blob: false,
      shadow: true,
      draw: (p) => T.romanFront(p, 'traveler', {
        expr,
        blink: bl,
        look: -0.45,
        facing: -0.35,
        seed: 7,
        L,
        R,
        tilt: (S.id === 'danger_tease' ? 3 : -4) + idl.tilt,
        headTilt: idl.headTilt + headBob,
      }),
    }];
  }

  if (S.id === 'shatter_payoff' && f >= 1172) {
    const pop = M.back(ramp(f, 1172, 1182), 1.8);
    const key = `trav_shock_${q(idl.bob, 3)}_${q(pop, 2)}`;
    return [{
      key,
      x: 0.62,
      y: lerp(-2.7, -1.65, pop) + idl.bob,
      z: 2.15,
      s: 0.78,
      blob: false,
      shadow: false,
      order: 6,
      draw: (p) => T.romanFront(p, 'traveler', {
        expr: 'shock',
        blink: 0,
        look: -0.35,
        facing: -0.25,
        seed: 7,
        L: 'up',
        R: 'cheek',
        tilt: 5 + idl.tilt,
        headTilt: -6,
      }),
    }];
  }

  return [];
};

// ---------- diegetic HUD callouts & animated FX cards ----------
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const out = [];

  if (S.id === 'hook_cabin' || S.id === 'danger_tease') {
    const ph = q((f * 0.04) % 1, 2);
    out.push({
      key: `ring_${ph}_${S.id}`,
      x: -1.56,
      y: 1.05,
      z: 0.02,
      s: 0.30,
      shadow: false,
      order: 5,
      draw: (p) => T.fxPulseRing(p, ph, S.id === 'danger_tease' ? '#ff4d5a' : '#fbbf24'),
    });
    if (f >= 75) {
      const a = M.easeOut(ramp(f, 75, 90));
      const isDanger = S.id === 'danger_tease';
      out.push({
        key: isDanger ? 'tag_30k_cabin' : 'tag_bleed_cabin',
        x: -1.52,
        y: 1.72,
        z: -0.22,
        s: 0.34,
        alpha: a,
        shadow: false,
        order: 6,
        draw: (p) => T.fxBlueprintTag(
          p,
          isDanger ? '30,000 FT' : 'BLEED HOLE',
          isDanger ? 'EXPLOSIVE FORCE' : '1.2 MM VENT',
          isDanger ? '#ff4d5a' : '#fbbf24',
          isDanger
        ),
      });
    }
  }

  if (S.id === 'xray_three_panes' && f >= 360) {
    const split = f >= 458;
    out.push({
      key: split ? 'tag_3panes' : 'tag_not1',
      x: -0.15,
      y: -1.95,
      z: 0.45,
      s: 0.86,
      shadow: false,
      order: 5,
      draw: (p) => T.fxBlueprintTag(
        p,
        split ? '3 ACRYLIC PANES' : 'NOT 1 GLASS',
        split ? 'TRIPLE-LAYER DESIGN' : 'HIDDEN STRUCTURE',
        split ? '#fbbf24' : '#38bdf8',
        false
      ),
    });
  }

  if (S.id === 'pane_roles') {
    const isOuter = f >= 618;
    out.push({
      key: isOuter ? 'tag_outer' : 'tag_inner',
      x: isOuter ? -0.45 : 0.45,
      y: -1.85,
      z: 0.45,
      s: 0.84,
      shadow: false,
      order: 5,
      draw: (p) => T.fxBlueprintTag(
        p,
        isOuter ? 'OUTER PANE' : 'INNER PANE',
        isOuter ? 'TAKES 100% PRESSURE' : 'SCRATCH GUARD ONLY',
        isOuter ? '#3b82f6' : '#38bdf8',
        false
      ),
    });
  }

  if (S.id === 'bleed_flow_frost') {
    const isFrost = f >= 895;
    out.push({
      key: isFrost ? 'tag_frost' : 'tag_middle',
      x: -0.15,
      y: -1.95,
      z: 0.45,
      s: 0.86,
      shadow: false,
      order: 5,
      draw: (p) => T.fxBlueprintTag(
        p,
        isFrost ? 'ANTI-FROST VENT' : 'MIDDLE BLEED HOLE',
        isFrost ? 'STOPS WINDOW FOG' : 'EQUALIZES 11 -> 4 PSI',
        '#fbbf24',
        false
      ),
    });
  }

  if ((S.id === 'plug_stress' && f >= 1032) || S.id === 'shatter_payoff') {
    const blink = (f % 8) < 5 ? 1 : 0.65;
    const isShatter = f >= 1172;
    out.push({
      key: `tag_danger_${isShatter ? 'shatter' : 'over'}`,
      x: isShatter ? -0.08 : -0.22,
      y: isShatter ? 0.58 : -1.95,
      z: isShatter ? 1.85 : 0.45,
      s: isShatter ? 0.78 : 0.88,
      alpha: blink,
      shadow: false,
      order: 6,
      draw: (p) => T.fxBlueprintTag(
        p,
        isShatter ? 'PRESSURE BOMB!' : 'VENT BLOCKED!',
        isShatter ? 'STRUCTURAL FAIL' : 'CRITICAL PSI SPIKE',
        '#ff4d5a',
        true
      ),
    });
  }

  if (S.id === 'shatter_payoff' && f >= 1172) {
    out.push({
      key: `burst_${f % 4}`,
      x: 0.58,
      y: -0.68,
      z: 2.05,
      s: 0.85,
      shadow: false,
      order: 5,
      draw: (p) => T.fxShockBurst(p, (f - 1172) * 0.25),
    });
  }

  return out;
};
