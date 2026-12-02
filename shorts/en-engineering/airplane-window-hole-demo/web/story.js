// Shot plan for "The Tiny Airplane Window Hole" (Altraware Invisible Engineering Demo)
// Timed strictly to Voicebox am_michael voice.mp3 (10.46 s, 30 fps = 314 frames).
// 0.00-3.27s (f 0-106):   "See this tiny hole at the bottom of every airplane window?"
// 3.81-7.77s (f 107-238): "It secretly balances thirty thousand feet of crushing air pressure."
// 8.26-8.67s (f 239-274): "Plug it..."
// 9.21-10.46s (f 275-313): "and the glass shatters."
import { M, clamp, lerp, lerp3, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';

export const FPS = 30, TOTAL = 314;
export const SHOTS = [
  { id: 'hook_cabin', a: 0, b: 106, light: 'sunset_cabin' },
  { id: 'xray_blueprint', a: 107, b: 238, light: 'blueprint' },
  { id: 'plug_danger', a: 239, b: 274, light: 'red_alert' },
  { id: 'shatter_payoff', a: 275, b: 313, light: 'red_alert' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- 3-mood studio lighting arc ----------
export const LIGHTS = {
  sunset_cabin: {
    az: 195, el: 18,
    sky: '#ffd9b3', ground: '#3b4a66', hemi: 1.25,
    sun: '#ffbc75', sunI: 2.6,
    fog: '#f7b279', fogNear: 90, fogFar: 650,
    skyTop: '#2b589c', skyHor: '#ffb870', sunDisc: '#fff3d1', sunSize: 0.006,
    sat: 1.15, gain: '#fff6eb', lift: '#050308', ink: '#12101c', vig: 0.20, shadowExt: 10,
  },
  blueprint: {
    az: 42, el: 38,
    sky: '#7dd3fc', ground: '#0a1d3a', hemi: 1.25,
    sun: '#e0f2fe', sunI: 2.3,
    fog: '#071730', fogNear: 12, fogFar: 46,
    skyTop: '#040d1e', skyHor: '#0c2752', sunDisc: '#000000', sunSize: 0,
    sat: 1.18, gain: '#f4fbff', lift: '#020816', ink: '#030b1a', vig: 0.28, shadowExt: 10,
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
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'plug_danger') {
    // Transition smoothly from blueprint cyan to red alert right as plug slams in at f250!
    const t = M.easeOut(ramp(f, 248, 260));
    if (t < 0.45) return { ...LIGHTS.blueprint };
  }
  return L;
};

// ---------- shot-director cameras ----------
// Cabin window center is at [-1.64, 1.78, 0]; bleed hole is at [-1.64, 1.40, 0].
// Traveler stands/sits beside the window at [-0.65, 0.35, -0.55].
// X-ray triple-pane assembly is centered at [0, 0.45, 0], panes spread along X (-1.14, 0, +1.14).
const CAMS = {
  hook_cabin: [
    // Frame 0: Crisp hero hook — full traveler in front of seat + golden oval window + jet wing outside!
    { f: 0, pos: [2.25, 1.88, 2.05], look: [-1.05, 1.62, 0.05], fov: 40, roll: 0 },
    // Gentle push-in as he points at the tiny hole
    { f: 42, pos: [1.85, 1.80, 1.78], look: [-1.18, 1.56, 0.02], fov: 38, roll: -1.0 },
    // Smooth zoom onto the oval window, glowing bleed hole, and fully readable badge!
    { f: 96, pos: [0.68, 1.62, 0.88], look: [-1.64, 1.68, 0.0], fov: 35, roll: 1.2, ease: 'easeOut' },
    { f: 106, pos: [0.50, 1.60, 0.72], look: [-1.64, 1.65, 0.0], fov: 33, roll: 1.8 },
  ],
  xray_blueprint: [
    // Heroic wide 3D blueprint reveal: ALL 3 panes + full PSI gauge + top/bottom HUD tags cleanly inside 9:16!
    { f: 107, pos: [2.55, 1.05, 7.15], look: [0.0, 0.65, 0.0], fov: 42, roll: -1.8 },
    { f: 155, pos: [3.35, 1.25, 6.45], look: [0.0, 0.68, 0.0], fov: 41, roll: 0.4, ease: 'easeOut' },
    // Curved orbit highlighting the airflow funneling through the golden middle bleed hole + live PSI gauge
    { f: 205, pos: [2.15, 1.48, 6.85], look: [0.0, 0.72, 0.0], fov: 41, roll: 1.2, path: [[3.10, 1.40, 6.75]] },
    { f: 238, pos: [1.75, 1.20, 6.35], look: [0.0, 0.58, 0.0], fov: 40, roll: 0.5 },
  ],
  plug_danger: [
    // Punch in cleanly on the middle bleed hole as the red rubber plug rockets in!
    { f: 239, pos: [2.15, 0.25, 4.55], look: [0.10, -0.20, 0.0], fov: 38, roll: 0 },
    { f: 254, pos: [1.85, 0.35, 4.35], look: [0.0, -0.10, 0.0], fov: 37, roll: -2.2, ease: 'easeOut' },
    // Pull back to reveal the PSI gauge spiking red + outer pane cracking!
    { f: 274, pos: [1.95, 1.05, 6.45], look: [-0.15, 0.65, 0.0], fov: 42, roll: -3.2 },
  ],
  shatter_payoff: [
    // Frame full outer pane + exploding shards + shocked traveler cleanly inside 9:16!
    { f: 275, pos: [1.75, 0.98, 6.25], look: [-0.15, 0.60, 0.0], fov: 41, roll: -2.8 },
    { f: 294, pos: [1.35, 0.90, 5.75], look: [-0.20, 0.58, 0.0], fov: 39, roll: -3.8 },
    { f: 313, pos: [1.95, 0.92, 6.65], look: [0.05, 0.45, 0.0], fov: 44, roll: 4.0, ease: 'easeOut' },
  ],
};

// Impact flip-shakes: f251 = plug slam, f264 = crack snap, f295 = GLASS SHATTERS!
const KICKS = [
  { f: 251, a: 0.045 },
  { f: 266, a: 0.03 },
  { f: 295, a: 0.075 },
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.001, kicks: KICKS });
  // Clean 6-frame transition flash into Blueprint X-Ray (f107) and sharp shatter flash (f295)
  c.flash =
    f >= 107 && f < 113 ? (1 - (f - 107) / 6) * 0.88 :
    f >= 295 && f < 299 ? (1 - (f - 295) / 4) * 0.55 : 0;
  c.shadowAt = S.id === 'hook_cabin' ? [-1.0, 1.5, 0] : [0, 0.5, 0];
  return c;
};

// ---------- lens DOF ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'hook_cabin') {
    const focusPt = f < 55 ? [-0.65, 1.85, -0.55] : [-1.64, 1.45, 0];
    return { focus: dist(C.pos, focusPt), cinf: lerp(7, 5, ramp(f, 0, 106)), near: 0.6 };
  }
  if (S.id === 'xray_blueprint') {
    return { focus: dist(C.pos, [0, 0.45, 0]), cinf: 4.5, near: 0.4 };
  }
  return { focus: dist(C.pos, [-0.4, 0.4, 0]), cinf: 3.5, near: 0.4 };
};

// ---------- world animation state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'hook_cabin') return { mode: 'cabin' };

  const explode = M.back(ramp(f, 110, 146), 1.4);
  const yaw = S.id === 'xray_blueprint'
    ? lerp(-0.28, 0.22, M.smooth(ramp(f, 107, 238)))
    : S.id === 'plug_danger'
      ? lerp(0.22, 0.34, M.smooth(ramp(f, 239, 274)))
      : lerp(0.34, 0.18, M.smooth(ramp(f, 275, 313)));

  const plug = f < 241 ? 0 : M.back(ramp(f, 241, 252), 1.2);
  const stress = f < 252 ? 0 : M.easeOut(ramp(f, 252, 286));
  const psi = f < 252
    ? 0.28 + 0.05 * Math.sin(f * 0.15)
    : lerp(0.28, 0.99, M.easeOut(ramp(f, 252, 276)));
  const crack = f < 262 ? 0 : M.easeOut(ramp(f, 262, 294));
  const shatter = f < 295 ? 0 : M.easeOut(ramp(f, 295, 313)) * 1.15;

  return {
    mode: 'xray',
    explode: clamp(explode, 0, 1.15),
    yaw,
    plug: clamp(plug, 0, 1.05),
    stress,
    psi,
    crack,
    shatter,
    gauge: true,
  };
};

// ---------- 2D expressive cast ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const idl = idle(f, 3);
  const bl = blinkAt(f, 3);

  if (S.id === 'hook_cabin') {
    // Modern traveler seated cleanly IN FRONT of the seat backrest (z = +0.08), pointing at the tiny hole!
    const headBob = Math.sin(f * 0.42) * 1.6;
    const expr = f < 28 ? 'curious' : f < 75 ? 'squint' : 'shock';
    const key = `trav_${expr}_${q(bl, 1)}_${q(idl.bob, 3)}_${q(idl.tilt, 1)}_${q(headBob, 1)}`;
    return [{
      key,
      x: -0.52,
      y: 0.28 + idl.bob,
      z: 0.10,
      s: 0.88,
      blob: false,
      shadow: true,
      draw: (p) => T.romanFront(p, 'traveler', {
        expr: expr === 'curious' ? 'neutral' : expr,
        blink: bl,
        look: -0.45,
        facing: -0.35,
        seed: 7,
        L: 'point',
        R: 'hip',
        tilt: -4 + idl.tilt,
        headTilt: idl.headTilt + headBob,
      }),
    }];
  }

  if (S.id === 'shatter_payoff' && f >= 295) {
    // Traveler pops cleanly into lower-right foreground in jaw-drop shock as shards explode!
    const pop = M.back(ramp(f, 295, 303), 1.8);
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

  if (S.id === 'hook_cabin') {
    // Glowing animated target ring right over the tiny bleed hole on the cabin window
    const ph = q((f * 0.04) % 1, 2);
    out.push({
      key: `ring_${ph}`,
      x: -1.56,
      y: 1.05,
      z: 0.02,
      s: 0.30,
      shadow: false,
      order: 5,
      draw: (p) => T.fxPulseRing(p, ph, '#fbbf24'),
    });
    if (f >= 48) {
      const a = M.easeOut(ramp(f, 48, 60));
      out.push({
        key: 'tag_bleed_cabin',
        x: -1.52,
        y: 1.72,
        z: -0.22,
        s: 0.34,
        alpha: a,
        shadow: false,
        order: 6,
        draw: (p) => T.fxBlueprintTag(p, 'BLEED HOLE', '1.2 MM VENT', '#fbbf24', false),
      });
    }
  }

  if (S.id === 'xray_blueprint' && f >= 120) {
    const a = M.easeOut(ramp(f, 120, 132));
    // Crisp diegetic engineering callout tags cleanly inside the 9:16 safe area!
    out.push({
      key: 'tag_30k',
      x: -0.15,
      y: -1.95,
      z: 0.45,
      s: 0.86,
      alpha: a,
      shadow: false,
      order: 5,
      draw: (p) => T.fxBlueprintTag(p, '30,000 FT', 'CABIN 11 PSI -> 4 PSI', '#38bdf8', false),
    });
  }

  if ((S.id === 'plug_danger' && f >= 253) || S.id === 'shatter_payoff') {
    const blink = (f % 8) < 5 ? 1 : 0.65;
    const isShatter = f >= 295;
    out.push({
      key: `tag_danger_${isShatter ? 'shatter' : 'over'}`,
      x: isShatter ? -0.10 : -0.22,
      y: isShatter ? 1.18 : -1.95,
      z: isShatter ? 1.45 : 0.45,
      s: isShatter ? 0.82 : 0.88,
      alpha: blink,
      shadow: false,
      order: 6,
      draw: (p) => T.fxBlueprintTag(
        p,
        isShatter ? 'GLASS SHATTER!' : 'VENT BLOCKED!',
        isShatter ? 'STRUCTURAL FAIL' : 'CRITICAL PSI SPIKE',
        '#ff4d5a',
        true
      ),
    });
  }

  if (S.id === 'shatter_payoff' && f >= 295) {
    out.push({
      key: `burst_${f % 4}`,
      x: 0.58,
      y: -0.68,
      z: 2.05,
      s: 0.85,
      shadow: false,
      order: 5,
      draw: (p) => T.fxShockBurst(p, (f - 295) * 0.25),
    });
  }

  return out;
};
