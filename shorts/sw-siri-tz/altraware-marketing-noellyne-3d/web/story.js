// Altraware Technology Marketing Reel — Starring Upgraded Animated Noellyne in 3D!
// Audio: Gemini 3.8 Flash TTS (Kore) natural Tanzanian Swanglish (26.17s, 785 frames @ 30fps)
// 0.00-4.61s  (f0-f138):   "Bado unaandika mauzo ya duka lako kwenye daftari, halafu jioni hesabu haieleweki?"
// 5.08-9.83s  (f152-f295): "Mteja anatuma M-Pesa, unahangaika kuhakiki, na stoo inapotea bila kujua!"
// 10.38-12.94s (f311-f388): "Ndiyo maana Altraware Technology tupo hapa."
// 13.13-17.22s (f394-f517): "Tunakujengea Faida POS inayofanya kazi hata bila internet,"
// 17.58-18.79s (f527-f564): "mifumo ya biashara,"
// 18.98-21.46s (f569-f644): "na tovuti za kisasa zinazoleta wateja."
// 22.06-26.16s (f662-f784): "Biashara ya kisasa inahitaji mfumo imara. Comment ALTRAWARE leo!"
import { M, clamp, lerp, ramp, camFromKeys } from './motion.js';

export const FPS = 30, TOTAL = 785;
export const SHOTS = [
  { id: 'duka_hook', a: 0, b: 145, light: 'duka_warm' },
  { id: 'duka_pain', a: 146, b: 304, light: 'duka_dusk' },
  { id: 'altra_reveal', a: 305, b: 391, light: 'tech_cobalt' },
  { id: 'altra_faida', a: 392, b: 522, light: 'tech_cobalt' },
  { id: 'altra_systems', a: 523, b: 566, light: 'tech_violet' },
  { id: 'altra_web', a: 567, b: 654, light: 'tech_cobalt' },
  { id: 'altra_cta', a: 655, b: 784, light: 'tech_emerald' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
  duka_warm: {
    az: 35, el: 42, sky: '#fff3e0', ground: '#6d4c3d', hemi: 1.28, sun: '#ffd8a8', sunI: 2.3,
    fog: '#f4e7d3', fogNear: 12, fogFar: 60, skyTop: '#f4e7d3', skyHor: '#e8c9a8',
    sat: 1.12, gain: '#fffaf2', lift: '#040202', ink: '#1a1218', vig: 0.18,
  },
  duka_dusk: {
    az: 25, el: 22, sky: '#fca5a5', ground: '#3b1f2b', hemi: 1.15, sun: '#fb923c', sunI: 2.5,
    fog: '#4a2534', fogNear: 10, fogFar: 50, skyTop: '#2a1220', skyHor: '#7c2d42',
    sat: 1.16, gain: '#fff1f2', lift: '#060205', ink: '#180a10', vig: 0.28,
  },
  tech_cobalt: {
    az: 42, el: 38, sky: '#7dd3fc', ground: '#0a1d3a', hemi: 1.32, sun: '#e0f2fe', sunI: 2.3,
    fog: '#06142b', fogNear: 12, fogFar: 48, skyTop: '#030b1c', skyHor: '#0c2a5a',
    sat: 1.16, gain: '#f5fbff', lift: '#020816', ink: '#040c1a', vig: 0.22,
  },
  tech_violet: {
    az: 36, el: 40, sky: '#c4b5fd', ground: '#1b113a', hemi: 1.30, sun: '#ddd6fe', sunI: 2.3,
    fog: '#120b2e', fogNear: 12, fogFar: 48, skyTop: '#0a061c', skyHor: '#261759',
    sat: 1.18, gain: '#f8f5ff', lift: '#040212', ink: '#09061a', vig: 0.22,
  },
  tech_emerald: {
    az: 46, el: 42, sky: '#6ee7b7', ground: '#06261d', hemi: 1.34, sun: '#fef08a', sunI: 2.4,
    fog: '#062019', fogNear: 12, fogFar: 48, skyTop: '#031510', skyHor: '#093f30',
    sat: 1.20, gain: '#f4fff9', lift: '#020c08', ink: '#04140e', vig: 0.22,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// Dynamic shot-director cameras — smooth continuous motion, zero static holds!
const CAMS = {
  duka_hook: [
    { f: 0, pos: [0.22, 2.02, 4.72], look: [-0.05, 1.88, 0.0], fov: 41, roll: 0 },
    { f: 80, pos: [0.05, 1.98, 4.28], look: [-0.08, 1.86, 0.0], fov: 39, roll: -0.9 },
    { f: 145, pos: [-0.18, 1.94, 4.02], look: [-0.12, 1.82, 0.0], fov: 38, roll: 0.6 },
  ],
  duka_pain: [
    { f: 146, pos: [0.35, 1.98, 4.45], look: [0.0, 1.86, 0.0], fov: 40, roll: -1.4 },
    { f: 235, pos: [0.10, 1.94, 3.92], look: [0.05, 1.86, 0.0], fov: 38, roll: -2.2 },
    { f: 304, pos: [-0.12, 1.90, 3.72], look: [0.02, 1.86, 0.0], fov: 37, roll: 1.4 },
  ],
  altra_reveal: [
    { f: 305, pos: [0.0, 1.95, 5.10], look: [0.0, 1.95, 0.0], fov: 42, roll: -1.6 },
    { f: 350, pos: [0.22, 2.00, 4.45], look: [0.0, 1.95, 0.0], fov: 40, roll: 0.5, ease: 'easeOut' },
    { f: 391, pos: [0.15, 2.02, 4.35], look: [0.0, 1.98, 0.0], fov: 40, roll: 0.0 },
  ],
  altra_faida: [
    { f: 392, pos: [0.24, 2.20, 5.72], look: [0.0, 2.24, 0.0], fov: 44, roll: 0.6 },
    { f: 465, pos: [-0.18, 2.22, 5.45], look: [-0.04, 2.25, 0.0], fov: 43, roll: -0.6 },
    { f: 522, pos: [-0.08, 2.20, 5.50], look: [-0.02, 2.24, 0.0], fov: 43, roll: 0.4 },
  ],
  altra_systems: [
    { f: 523, pos: [-0.28, 2.20, 5.65], look: [0.0, 2.24, 0.0], fov: 44, roll: -0.9 },
    { f: 566, pos: [0.12, 2.20, 5.42], look: [0.0, 2.24, 0.0], fov: 43, roll: 0.7 },
  ],
  altra_web: [
    { f: 567, pos: [0.26, 2.20, 5.65], look: [0.0, 2.24, 0.0], fov: 44, roll: 0.7 },
    { f: 654, pos: [-0.15, 2.20, 5.38], look: [-0.03, 2.24, 0.0], fov: 43, roll: -0.6 },
  ],
  altra_cta: [
    { f: 655, pos: [0.0, 1.98, 4.85], look: [0.0, 1.95, 0.0], fov: 41, roll: -1.0 },
    { f: 738, pos: [0.18, 1.96, 4.30], look: [0.0, 1.95, 0.0], fov: 39, roll: 0.6, ease: 'easeOut' },
    { f: 784, pos: [0.0, 1.95, 4.05], look: [0.0, 1.95, 0.0], fov: 38, roll: 0.0 },
  ],
};

const KICKS = [
  { f: 306, a: 0.038 }, // Altraware reveal impact!
  { f: 394, a: 0.025 }, // Faida POS pop!
  { f: 656, a: 0.030 }, // CTA arrival!
];

export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { creep: 0.0006, kicks: KICKS });
  c.flash =
    f >= 305 && f < 311 ? (1 - (f - 305) / 6) * 0.85 :
    f >= 655 && f < 660 ? (1 - (f - 655) / 5) * 0.55 : 0;
  return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  return { focus: dist(C.pos, [0.15, 1.85, -0.35]), cinf: S.id.startsWith('duka') ? 5.8 : 3.2, near: 0.5 };
};

export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'duka_hook' || S.id === 'duka_pain') return { mode: 'duka' };
  if (S.id === 'altra_reveal' || S.id === 'altra_cta') return { mode: 'tech', screen: null };

  // Spring pop-in for each floating 3D Altraware product hologram above/beside Noellyne!
  const beatStart = S.id === 'altra_faida' ? 392 : S.id === 'altra_systems' ? 523 : 567;
  const pop = M.back(ramp(f, beatStart, beatStart + 18), 1.45);
  return {
    mode: 'tech',
    screen: S.id === 'altra_faida' ? 'faida' : S.id === 'altra_systems' ? 'systems' : 'web',
    tabX: 0.0,
    tabY: 3.16,
    tabZ: 0.25,
    tabScale: clamp(pop * 0.90, 0.05, 0.94),
  };
};

// ============================================================================
// UPGRADED NOELLYNE MOTION CHOREOGRAPHY (7 poses + animated arms + spring bounces!)
// ============================================================================
const POSE_BEATS = [
  { f: 0, pose: 'wave', style: 'wave', x: 0.26, y: 0.86, s: 1.08 },      // Real waving arm!
  { f: 84, pose: 'desk', style: 'none', x: 0.24, y: 0.86, s: 1.08 },     // Questioning "hesabu haieleweki?"
  { f: 146, pose: 'phone', style: 'none', x: 0.22, y: 0.86, s: 1.10 },   // Checking M-Pesa on phone!
  { f: 244, pose: 'desk', style: 'none', x: 0.22, y: 0.86, s: 1.08 },    // "stoo inapotea!"
  { f: 305, pose: 'cheer', style: 'none', x: 0.0, y: 0.62, s: 1.12 },    // HERO Altraware Technology reveal!
  { f: 392, pose: 'point', style: 'point', x: 0.14, y: 0.54, s: 0.94 },  // Real pointing arm at Faida POS!
  { f: 523, pose: 'ok', style: 'none', x: 0.08, y: 0.54, s: 0.94 },      // Business systems OK!
  { f: 567, pose: 'point', style: 'aim', x: 0.14, y: 0.54, s: 0.94 },    // Real aiming arm at Modern Websites!
  { f: 655, pose: 'thumbsup', style: 'none', x: 0.0, y: 0.62, s: 1.12 }, // "Biashara ya kisasa..."
  { f: 738, pose: 'cheer', style: 'none', x: 0.0, y: 0.64, s: 1.14 },    // "Comment ALTRAWARE leo!"
];

export const noellyneAt = (f, ls) => {
  let beat = POSE_BEATS[0];
  for (const b of POSE_BEATS) if (f >= b.f) beat = b;
  const dt = f - beat.f;

  // 1. Pixar-style 12-frame spring squash-and-stretch bounce on EVERY pose switch!
  const k = clamp(dt / 12, 0, 1);
  const env = Math.exp(-dt * 0.26) * Math.sin(dt * 0.72);
  const sy = 1.0 + env * 0.075 + (ls.e || 0) * 0.018;
  const sx = 1.0 - env * 0.048 - (ls.e || 0) * 0.008;
  const jumpY = Math.max(0, Math.sin(k * Math.PI)) * 0.065;

  // 2. Smooth speech-driven vertical emphasis + living sway (never rigid!)
  const breathe = Math.sin(f * 0.09) * 0.018 + (ls.e || 0) * 0.022;
  const swayX = Math.sin(f * 0.055) * 0.032;
  const roll = Math.sin(f * 0.062) * 0.026 + (ls.e || 0) * Math.sin(f * 0.22) * 0.012;

  // 3. REAL ANIMATED ARM ROTATION (layered poses 'wave' and 'point'!)
  let armDeg = 0;
  if (beat.style === 'wave') {
    // 3 natural lively wave swings, then gentle open-palm settle
    armDeg = Math.sin(dt * 0.26) * 15 * Math.exp(-Math.max(0, dt - 36) * 0.05);
  } else if (beat.style === 'point') {
    // Energetic upward point + rhythmic emphasis on spoken syllables!
    armDeg = -6 + Math.sin(dt * 0.14) * 7 + (ls.e || 0) * 6;
  } else if (beat.style === 'aim') {
    // Repeated persuasive aiming accent
    armDeg = -4 + Math.sin(dt * 0.22) * 9;
  }

  // 4. Natural blinking (4 frames every ~2.4s)
  const blink = (f % 72) >= 66 && (f % 72) <= 69;

  return {
    visible: true,
    pose: beat.pose,
    mouth: ls.m || 'closed',
    blink,
    armDeg,
    x: beat.x + swayX,
    y: beat.y + breathe + jumpY,
    z: -0.32,
    s: beat.s,
    sx,
    sy,
    roll,
  };
};

// Crisp diegetic Kiswahili / Swanglish editorial callout badges
export const fxAt = (f, T) => {
  const S = shotAt(f);
  const out = [];

  if (S.id === 'duka_hook') {
    const q2 = f >= 84;
    out.push({
      key: q2 ? 'tag_h2' : 'tag_h1',
      x: -0.05, y: 2.02, z: 0.35, s: 0.88,
      draw: (p) => T.fxBlueprintTag(
        p,
        q2 ? 'HESABU HAIELEWEKI?' : 'BADO UNATUMIA DAFTARI?',
        q2 ? 'JIONI MAUZO HAYALINGANI' : 'MAUZO YA DUKA YANAPOTEA',
        '#fbbf24', false
      ),
    });
  } else if (S.id === 'duka_pain') {
    const p2 = f >= 244;
    out.push({
      key: p2 ? 'tag_p2' : 'tag_p1',
      x: -0.05, y: 2.02, z: 0.35, s: 0.88,
      draw: (p) => T.fxBlueprintTag(
        p,
        p2 ? 'STOO INAPOTEA!' : 'M-PESA & UHAKIKI?',
        p2 ? 'BILA TAARIFA ZA KILA SIKU' : 'USIPOTEZE MUDA NA PESA',
        '#ff4d5a', true
      ),
    });
  } else if (S.id === 'altra_reveal') {
    out.push({
      key: 'tag_rev',
      x: 0.0, y: 2.08, z: 0.35, s: 0.92,
      draw: (p) => T.fxBlueprintTag(p, 'ALTRAWARE TECHNOLOGY', 'BUILT IN TANZANIA • FOR REAL GROWTH', '#38bdf8', false),
    });
  } else if (S.id === 'altra_cta') {
    const isComment = f >= 738;
    out.push({
      key: isComment ? 'tag_cta2' : 'tag_cta1',
      x: 0.0, y: 2.08, z: 0.35, s: 0.94,
      draw: (p) => T.fxBlueprintTag(
        p,
        isComment ? 'COMMENT "ALTRAWARE"' : 'MFUMO IMARA WA BIASHARA',
        isComment ? 'altra.tanzaniareach.com' : 'FAIDA POS • CARETRACK • WEBSITES',
        '#10b981', false
      ),
    });
  }

  return out;
};
