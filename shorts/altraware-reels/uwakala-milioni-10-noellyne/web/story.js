// Altraware Business Case Study - Noellyne: "Msinifokoe Nnaumwa" / uwakala wa milioni 10
// 111.31 s @ 30 fps (3339 frames). VO: Gemini 3.8 Flash TTS (Kore, sw) - work/beats.json
import { M, clamp, lerp, ramp, camFromKeys } from './motion.js';

export const FPS = 30, TOTAL = 3339;
export const SHOTS = [
 { id: 'shop_hook', a: 0, b: 169, light: 'shop_warm' },
 { id: 'shop_tozo', a: 169, b: 363, light: 'shop_warm' },
 { id: 'tech_split', a: 363, b: 554, light: 'tech_cobalt' },
 { id: 'tech_float', a: 554, b: 811, light: 'tech_violet' },
 { id: 'tech_dayA', a: 811, b: 986, light: 'tech_violet' },
 { id: 'tech_risk', a: 986, b: 1283, light: 'tech_cobalt' },
 { id: 'tech_yearA', a: 1283, b: 1452, light: 'tech_cobalt' },
 { id: 'tech_mix', a: 1452, b: 1684, light: 'tech_cobalt' },
 { id: 'shop_bidhaa', a: 1684, b: 1900, light: 'shop_warm' },
 { id: 'shop_chambo', a: 1900, b: 2110, light: 'shop_dusk' },
 { id: 'shop_stream', a: 2110, b: 2335, light: 'shop_warm' },
 { id: 'tech_loop', a: 2335, b: 2576, light: 'tech_cobalt' },
 { id: 'tech_dayB', a: 2576, b: 2718, light: 'tech_emerald' },
 { id: 'tech_race', a: 2718, b: 2977, light: 'tech_emerald' },
 { id: 'tech_punch', a: 2977, b: 3174, light: 'tech_violet' },
 { id: 'tech_cta', a: 3174, b: 3338, light: 'tech_emerald' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
 shop_warm: { az: 38, el: 45, sky: '#fff3e0', ground: '#6d4c3d', hemi: 1.3, sun: '#ffd8a8', sunI: 2.35, fog: '#f4e7d3', fogNear: 12, fogFar: 60, skyTop: '#f4e7d3', skyHor: '#eec9a6', sat: 1.12, gain: '#fffaf2', lift: '#040202', ink: '#1a1218', vig: 0.18 },
 shop_dusk: { az: 27, el: 24, sky: '#fca5a5', ground: '#3b1f2b', hemi: 1.16, sun: '#fb923c', sunI: 2.45, fog: '#4a2534', fogNear: 10, fogFar: 50, skyTop: '#2a1220', skyHor: '#7c2d42', sat: 1.15, gain: '#fff1f2', lift: '#060205', ink: '#180a10', vig: 0.26 },
 tech_cobalt: { az: 42, el: 38, sky: '#7dd3fc', ground: '#0a1d3a', hemi: 1.32, sun: '#e0f2fe', sunI: 2.3, fog: '#06142b', fogNear: 12, fogFar: 48, skyTop: '#030b1c', skyHor: '#0c2a5a', sat: 1.16, gain: '#f5fbff', lift: '#020816', ink: '#040c1a', vig: 0.22 },
 tech_violet: { az: 36, el: 40, sky: '#c4b5fd', ground: '#1b113a', hemi: 1.3, sun: '#ddd6fe', sunI: 2.3, fog: '#120b2e', fogNear: 12, fogFar: 48, skyTop: '#0a061c', skyHor: '#261759', sat: 1.18, gain: '#f8f5ff', lift: '#040212', ink: '#09061a', vig: 0.22 },
 tech_emerald: { az: 46, el: 42, sky: '#6ee7b7', ground: '#06261d', hemi: 1.34, sun: '#fef08a', sunI: 2.4, fog: '#062019', fogNear: 12, fogFar: 48, skyTop: '#031510', skyHor: '#093f30', sat: 1.2, gain: '#f4fff9', lift: '#020c08', ink: '#04140e', vig: 0.22 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

const CAMS = {
 shop_hook: [
  { f: 0, pos: [-0.2, 1.96, 4.62], look: [0.0, 1.86, 0.0], fov: 41.5, roll: 0.0 },
  { f: 84, pos: [-0.12, 1.93, 4.46], look: [0.0, 1.86, 0.0], fov: 40.35, roll: -0.8 },
  { f: 169, pos: [-0.04, 1.9, 4.3], look: [0.0, 1.86, 0.0], fov: 39.2, roll: 0.4 },
 ],
 shop_tozo: [
  { f: 169, pos: [0.18, 1.96, 4.62], look: [0.0, 1.86, 0.0], fov: 41.5, roll: 0.0 },
  { f: 266, pos: [0.1, 1.93, 4.46], look: [0.0, 1.86, 0.0], fov: 40.35, roll: 0.7 },
  { f: 363, pos: [0.02, 1.9, 4.3], look: [0.0, 1.86, 0.0], fov: 39.2, roll: -0.5 },
 ],
 tech_split: [
  { f: 363, pos: [-0.14, 1.98, 5.62], look: [-0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 458, pos: [-0.08, 1.97, 5.48], look: [-0.02, 1.86, 0.0], fov: 41.55, roll: -0.8 },
  { f: 554, pos: [-0.02, 1.96, 5.34], look: [-0.02, 1.86, 0.0], fov: 40.6, roll: 0.4 },
 ],
 tech_float: [
  { f: 554, pos: [0.12, 1.98, 5.62], look: [0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 682, pos: [0.06, 1.97, 5.48], look: [0.02, 1.86, 0.0], fov: 41.55, roll: 0.7 },
  { f: 811, pos: [0.0, 1.96, 5.34], look: [0.02, 1.86, 0.0], fov: 40.6, roll: -0.5 },
 ],
 tech_dayA: [
  { f: 811, pos: [-0.14, 1.98, 5.62], look: [-0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 898, pos: [-0.08, 1.97, 5.48], look: [-0.02, 1.86, 0.0], fov: 41.55, roll: -0.8 },
  { f: 986, pos: [-0.02, 1.96, 5.34], look: [-0.02, 1.86, 0.0], fov: 40.6, roll: 0.4 },
 ],
 tech_risk: [
  { f: 986, pos: [0.14, 1.97, 4.95], look: [0.02, 1.86, 0.0], fov: 41.0, roll: 0.0 },
  { f: 1134, pos: [0.07, 1.955, 4.825], look: [0.02, 1.86, 0.0], fov: 39.9, roll: 0.7 },
  { f: 1283, pos: [0.0, 1.94, 4.7], look: [0.02, 1.86, 0.0], fov: 38.8, roll: -0.5 },
 ],
 tech_yearA: [
  { f: 1283, pos: [-0.14, 1.98, 5.62], look: [-0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 1367, pos: [-0.08, 1.97, 5.48], look: [-0.02, 1.86, 0.0], fov: 41.55, roll: -0.8 },
  { f: 1452, pos: [-0.02, 1.96, 5.34], look: [-0.02, 1.86, 0.0], fov: 40.6, roll: 0.4 },
 ],
 tech_mix: [
  { f: 1452, pos: [0.12, 1.98, 5.62], look: [0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 1568, pos: [0.06, 1.97, 5.48], look: [0.02, 1.86, 0.0], fov: 41.55, roll: 0.7 },
  { f: 1684, pos: [0.0, 1.96, 5.34], look: [0.02, 1.86, 0.0], fov: 40.6, roll: -0.5 },
 ],
 shop_bidhaa: [
  { f: 1684, pos: [-0.2, 1.96, 4.62], look: [0.0, 1.86, 0.0], fov: 41.5, roll: 0.0 },
  { f: 1792, pos: [-0.12, 1.93, 4.46], look: [0.0, 1.86, 0.0], fov: 40.35, roll: -0.8 },
  { f: 1900, pos: [-0.04, 1.9, 4.3], look: [0.0, 1.86, 0.0], fov: 39.2, roll: 0.4 },
 ],
 shop_chambo: [
  { f: 1900, pos: [0.18, 1.96, 4.62], look: [0.0, 1.86, 0.0], fov: 41.5, roll: 0.0 },
  { f: 2005, pos: [0.1, 1.93, 4.46], look: [0.0, 1.86, 0.0], fov: 40.35, roll: 0.7 },
  { f: 2110, pos: [0.02, 1.9, 4.3], look: [0.0, 1.86, 0.0], fov: 39.2, roll: -0.5 },
 ],
 shop_stream: [
  { f: 2110, pos: [-0.2, 1.96, 4.62], look: [0.0, 1.86, 0.0], fov: 41.5, roll: 0.0 },
  { f: 2222, pos: [-0.12, 1.93, 4.46], look: [0.0, 1.86, 0.0], fov: 40.35, roll: -0.8 },
  { f: 2335, pos: [-0.04, 1.9, 4.3], look: [0.0, 1.86, 0.0], fov: 39.2, roll: 0.4 },
 ],
 tech_loop: [
  { f: 2335, pos: [0.12, 1.98, 5.62], look: [0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 2455, pos: [0.06, 1.97, 5.48], look: [0.02, 1.86, 0.0], fov: 41.55, roll: 0.7 },
  { f: 2576, pos: [0.0, 1.96, 5.34], look: [0.02, 1.86, 0.0], fov: 40.6, roll: -0.5 },
 ],
 tech_dayB: [
  { f: 2576, pos: [0.16, 2.0, 5.1], look: [0.0, 1.86, 0.0], fov: 41.0, roll: 0.0 },
  { f: 2647, pos: [0.08, 1.98, 4.74], look: [0.0, 1.86, 0.0], fov: 39.8, roll: -1.2 },
  { f: 2718, pos: [0.0, 1.96, 4.42], look: [0.0, 1.86, 0.0], fov: 38.6, roll: 0.5 },
 ],
 tech_race: [
  { f: 2718, pos: [0.12, 1.98, 5.62], look: [0.02, 1.86, 0.0], fov: 42.5, roll: 0.0 },
  { f: 2847, pos: [0.06, 1.97, 5.48], look: [0.02, 1.86, 0.0], fov: 41.55, roll: 0.7 },
  { f: 2977, pos: [0.0, 1.96, 5.34], look: [0.02, 1.86, 0.0], fov: 40.6, roll: -0.5 },
 ],
 tech_punch: [
  { f: 2977, pos: [-0.16, 1.97, 4.95], look: [-0.02, 1.86, 0.0], fov: 41.0, roll: 0.0 },
  { f: 3075, pos: [-0.09, 1.955, 4.825], look: [-0.02, 1.86, 0.0], fov: 39.9, roll: -0.8 },
  { f: 3174, pos: [-0.02, 1.94, 4.7], look: [-0.02, 1.86, 0.0], fov: 38.8, roll: 0.4 },
 ],
 tech_cta: [
  { f: 3174, pos: [0.14, 1.97, 4.95], look: [0.02, 1.86, 0.0], fov: 41.0, roll: 0.0 },
  { f: 3256, pos: [0.07, 1.955, 4.825], look: [0.02, 1.86, 0.0], fov: 39.9, roll: 0.7 },
  { f: 3338, pos: [0.0, 1.94, 4.7], look: [0.02, 1.86, 0.0], fov: 38.8, roll: -0.5 },
 ],
};

const KICKS = [
 { f: 363, a: 0.03 },
 { f: 986, a: 0.032 },
 { f: 1452, a: 0.022 },
 { f: 2335, a: 0.022 },
 { f: 2576, a: 0.052 },
 { f: 2718, a: 0.024 },
 { f: 2977, a: 0.03 },
 { f: 3174, a: 0.024 },
];

export const camAt = (f) => {
 const S = shotAt(f);
 const c = camFromKeys(CAMS[S.id], f, { creep: 0.0006, kicks: KICKS });
 c.flash = 0;
 void KICKS; // hard cuts: no white flash on beat changes
 return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
 const S = shotAt(f), C = camAt(f);
 return { focus: dist(C.pos, [0.15, 1.85, -0.35]), cinf: S.id.startsWith('shop') ? 5.8 : 3.2, near: 0.5 };
};

const SCREEN_AT = {
 'tech_split': { screen: 'split', visible: true },
 'tech_float': { screen: 'floatA', visible: true },
 'tech_dayA': { screen: 'dayA', visible: true },
 'tech_yearA': { screen: 'yearA', visible: true },
 'tech_mix': { screen: 'mixbar', visible: true },
 'tech_loop': { screen: 'loop', visible: true },
 'tech_dayB': { screen: 'dayB', visible: true },
 'tech_race': { screen: 'race', visible: true },
};

export const worldAt = (f) => {
 const S = shotAt(f);
 if (S.mode === 'duka' || S.id.startsWith('shop')) return { mode: 'duka' };
 const conf = SCREEN_AT[S.id];
 const p = clamp((f - S.a) / Math.max(1, S.b - S.a), 0, 1);
 if (!conf) return { mode: 'tech', screen: null };
 const pop = M.back(ramp(f, S.a, S.a + 18), 1.45);
 return { mode: 'tech', screen: conf.screen, sp: p,
 tabX: 0.0, tabY: 3.16 + Math.sin(f * 0.09) * 0.05, tabZ: 0.25,
 tabScale: clamp(pop * 0.90, 0.05, 0.94) };
};

const POSE_BEATS = [
 { f: 0, pose: 'wave', style: 'wave', x: 0.26, y: 0.86, s: 1.08 },
 { f: 169, pose: 'point', style: 'point', x: 0.1, y: 0.86, s: 1.06 },
 { f: 363, pose: 'desk', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 554, pose: 'point', style: 'aim', x: 0.0, y: 0.62, s: 1.12 },
 { f: 811, pose: 'phone', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 986, pose: 'point', style: 'point', x: 0.16, y: 0.56, s: 1.1 },
 { f: 1283, pose: 'cheer', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 1452, pose: 'desk', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 1684, pose: 'point', style: 'point', x: 0.1, y: 0.86, s: 1.06 },
 { f: 1900, pose: 'ok', style: 'none', x: 0.26, y: 0.86, s: 1.08 },
 { f: 2110, pose: 'point', style: 'aim', x: 0.1, y: 0.86, s: 1.06 },
 { f: 2335, pose: 'phone', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 2576, pose: 'thumbsup', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 2718, pose: 'cheer', style: 'none', x: 0.0, y: 0.62, s: 1.12 },
 { f: 2977, pose: 'point', style: 'point', x: 0.16, y: 0.56, s: 1.1 },
 { f: 3174, pose: 'cheer', style: 'none', x: 0.0, y: 0.64, s: 1.14 },
];

export const noellyneAt = (f, ls) => {
 let beat = POSE_BEATS[0];
 for (const b of POSE_BEATS) if (f >= b.f) beat = b;
 const dt = f - beat.f;
 const k = clamp(dt / 12, 0, 1);
 const env = Math.exp(-dt * 0.26) * Math.sin(dt * 0.72);
 const sy = 1.0 + env * 0.075 + (ls.e || 0) * 0.018;
 const sx = 1.0 - env * 0.048 - (ls.e || 0) * 0.008;
 const jumpY = Math.max(0, Math.sin(k * Math.PI)) * 0.065;
 const breathe = Math.sin(f * 0.09) * 0.018 + (ls.e || 0) * 0.022;
 const swayX = Math.sin(f * 0.055) * 0.032;
 const roll = Math.sin(f * 0.062) * 0.026 + (ls.e || 0) * Math.sin(f * 0.22) * 0.012;
 let armDeg = 0;
 if (beat.style === 'wave') armDeg = Math.sin(dt * 0.26) * 15 * Math.exp(-Math.max(0, dt - 36) * 0.05);
 else if (beat.style === 'point') armDeg = -6 + Math.sin(dt * 0.09) * 7 + (ls.e || 0) * 6;
 else if (beat.style === 'aim') armDeg = -4 + Math.sin(dt * 0.22) * 9;
 const blink = (f % 78) >= 71 && (f % 78) <= 74;
 return {
 visible: true, pose: beat.pose, mouth: ls.m || 'closed', blink, armDeg,
 x: beat.x + swayX, y: beat.y + breathe + jumpY, z: -0.32, s: beat.s, sx, sy, roll,
 };
};

export const fxAt = (f, T) => {
 const S = shotAt(f);
 const out = [];
 if (S.id === 'shop_hook') {
  const q = f >= 0 + 10;
  const a = M.back(ramp(f, 0 + 4, 0 + 22), 1.42);
  out.push({ x: -0.05, y: 2.02, z: 0.35, s: 0.88 * a, key: 'shop_hook',
   draw: (p) => T.fxBlueprintTag(p, "UWAKALA SI BIASHARA YA PESA", "NI BIASHARA YA MTIRIRIKO", '#fbbf24', false, q) });
 }
 if (S.id === 'shop_tozo') {
  const q = f >= 169 + 10;
  const a = M.back(ramp(f, 169 + 4, 169 + 22), 1.42);
  out.push({ x: -0.05, y: 2.02, z: 0.35, s: 0.88 * a, key: 'shop_tozo',
   draw: (p) => T.fxBlueprintTag(p, "FAIDA HAIPO KWENYE TOZO", "IPO KWENYE MTAJI UNAOZUNGUKA", '#38bdf8', false, q) });
 }
 if (S.id === 'tech_risk') {
  const q = f >= 986 + 10;
  const a = M.back(ramp(f, 986 + 4, 986 + 22), 1.42);
  out.push({ x: 0.0, y: 2.08, z: 0.35, s: 0.92 * a, key: 'tech_risk',
   draw: (p) => T.fxBlueprintTag(p, "10M ZOTE ZIMEFUNGWA", "BENKI - HOFU - WIZI", '#f87171', true, q) });
 }
 if (S.id === 'shop_bidhaa') {
  const q = f >= 1684 + 10;
  const a = M.back(ramp(f, 1684 + 4, 1684 + 22), 1.42);
  out.push({ x: -0.05, y: 2.02, z: 0.35, s: 0.88 * a, key: 'shop_bidhaa',
   draw: (p) => T.fxBlueprintTag(p, "SODA - VOCHA - UMEME", "TV YA MPIRA + PS", '#34d399', false, q) });
 }
 if (S.id === 'shop_chambo') {
  const q = f >= 1900 + 10;
  const a = M.back(ramp(f, 1900 + 4, 1900 + 22), 1.42);
  out.push({ x: -0.05, y: 2.02, z: 0.35, s: 0.88 * a, key: 'shop_chambo',
   draw: (p) => T.fxBlueprintTag(p, "UWAKALA NI CHAMBO", "BIDHAA NDIZO MVUTO", '#fbbf24', false, q) });
 }
 if (S.id === 'shop_stream') {
  const q = f >= 2110 + 10;
  const a = M.back(ramp(f, 2110 + 4, 2110 + 22), 1.42);
  out.push({ x: -0.05, y: 2.02, z: 0.35, s: 0.88 * a, key: 'shop_stream',
   draw: (p) => T.fxBlueprintTag(p, "LUNINGA - VOCHA - BEI", "BIASHARA NDANI YA BIASHARA", '#a78bfa', false, q) });
 }
 if (S.id === 'tech_punch') {
  const q = f >= 2977 + 10;
  const a = M.back(ramp(f, 2977 + 4, 2977 + 22), 1.42);
  out.push({ x: 0.0, y: 2.08, z: 0.35, s: 0.92 * a, key: 'tech_punch',
   draw: (p) => T.fxBlueprintTag(p, "UNAWATAJIRISHA WENYE MITANDAO", "WEWE NI MLINZI WA HELA ZAO", '#f87171', true, q) });
 }
 if (S.id === 'tech_cta') {
  const q = f >= 3174 + 10;
  const a = M.back(ramp(f, 3174 + 4, 3174 + 22), 1.42);
  out.push({ x: 0.0, y: 1.98, z: 0.35, s: 0.92 * a, key: 'tech_cta',
   draw: (p) => T.fxBlueprintTag(p, "COMMENT \"ALTRAWARE\"", "altra.tanzaniareach.com", '#10b981', false, q) });
 }
 return out;
};
// VO captions - one line per spoken beat (silent number beat has no caption)
export const LINES = [
 { a: 0, b: 169, text: "Watu wengi wanaofungua uwakala, wanafanya biashara ya kujitesa." },
 { a: 169, b: 363, text: "Faida haipo kwenye tozo za buku buku. Ipo kwenye mtaji unaozunguka." },
 { a: 363, b: 554, text: "Fikiria watu wawili. Kila mmoja ana mtaji wa milioni kumi." },
 { a: 554, b: 811, text: "Mtu wa kwanza anaingiza milioni kumi yote kwenye float. Anakaa kibandani, anasubiri wateja." },
 { a: 811, b: 986, text: "Siku moja, anapata faida elfu ishirini na tano." },
 { a: 986, b: 1283, text: "Lakini kumi milioni zote zimefungwa. Akitaka mzigo, anakwenda benki. Akibiwa, ameumia." },
 { a: 1283, b: 1452, text: "Mtu wa kwanza, mwaka mmoja, milioni tisa." },
 { a: 1452, b: 1684, text: "Mtu wa pili anagawa. Milioni nne zinaingia float, milioni sita zinaenda bidhaa za haraka." },
 { a: 1684, b: 1900, text: "Soda, vocha, umeme, na chumba cha mpira chenye luninga kubwa." },
 { a: 1900, b: 2110, text: "Sasa uwakala si biashara. Uwakala ni chambo cha kuwavuta wateja." },
 { a: 2110, b: 2335, text: "Wakati mwingine, anaendesha luninga. Wakati mwingine, anauza vocha kwa bei." },
 { a: 2335, b: 2576, text: "Kwenye dirisha moja, anatumia pesa za wateja kulipia mzigo, bila kufika benki." },
 { a: 2576, b: 2718, text: "Faida yake ya siku, elfu tisini na tano." },
 { a: 2718, b: 2977, text: "Mtu wa pili, mwaka mmoja, zaidi ya milioni arobaini. Mtaji wake umezidi mara nne." },
 { a: 2977, b: 3174, text: "Unawatajirisha wenye mitandao. Wewe unabaki mlinzi wa hela za watu." },
 { a: 3174, b: 3338, text: "Ukipenda hesabu hizi, comment ALTRAWARE." },
];
export const lineAt = (f) => LINES.find((l) => f >= l.a && f <= l.b) || null;

