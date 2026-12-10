// Altraware Business Tip Reel — Noellyne: "Namba Tatu za Kila Siku"
// 75.0 s @ 30 fps (2250 frames). VO: Gemini 3.8 Flash TTS (Kore, sw) — see work/beats.json
// 0.70-7.68  L01 hook: biashara inafanya kazi, pesa haionekani
// 9.88-15.25 L02 tip: dakika tano kila jioni, namba tatu
// 17.65-22.23 L03 namba 1: MAUZO
// 24.83-31.34 L04 namba 2: GHARAMA
// 33.93-39.86 L05 namba 3: FAIDA
// 42.66-49.92 L06 faida ikishuka wiki mbili
// 52.32-57.45 L07 ramani ya biashara
// 59.65-64.68 L08 anza leo
// 66.68-71.48 L09 CTA: comment ALTRAWARE
import { M, clamp, lerp, ramp, camFromKeys } from './motion.js';

export const FPS = 30, TOTAL = 2250;
export const SHOTS = [
 { id: 'shop_hook',    a: 0,    b: 282,  light: 'shop_warm' },
 { id: 'shop_tip',     a: 283,  b: 515,  light: 'shop_warm' },
 { id: 'shop_mauzo',   a: 516,  b: 730,  light: 'shop_dusk' },
 { id: 'shop_gharama', a: 731,  b: 1003, light: 'shop_warm' },
 { id: 'tech_faida',   a: 1004, b: 1265, light: 'tech_cobalt' },
 { id: 'tech_risk',    a: 1266, b: 1555, light: 'tech_violet' },
 { id: 'tech_map',     a: 1556, b: 1775, light: 'tech_cobalt' },
 { id: 'tech_anza',    a: 1776, b: 1986, light: 'tech_emerald' },
 { id: 'tech_cta',     a: 1987, b: 2249, light: 'tech_emerald' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const LIGHTS = {
 shop_warm: {
  az: 38, el: 45, sky: '#fff3e0', ground: '#6d4c3d', hemi: 1.30, sun: '#ffd8a8', sunI: 2.35,
  fog: '#f4e7d3', fogNear: 12, fogFar: 60, skyTop: '#f4e7d3', skyHor: '#eec9a6',
  sat: 1.12, gain: '#fffaf2', lift: '#040202', ink: '#1a1218', vig: 0.18,
 },
 shop_dusk: {
  az: 27, el: 24, sky: '#fca5a5', ground: '#3b1f2b', hemi: 1.16, sun: '#fb923c', sunI: 2.45,
  fog: '#4a2534', fogNear: 10, fogFar: 50, skyTop: '#2a1220', skyHor: '#7c2d42',
  sat: 1.15, gain: '#fff1f2', lift: '#060205', ink: '#180a10', vig: 0.26,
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

// Slow continuous director cameras — three drift keys per beat (never static).
const CAMS = {
 shop_hook: [
  { f: 0, pos: [0.24, 2.03, 4.98], look: [-0.05, 1.90, 0.0], fov: 41, roll: 0 },
  { f: 150, pos: [0.04, 1.99, 4.74], look: [-0.08, 1.90, 0.0], fov: 39.5, roll: -0.8 },
  { f: 282, pos: [-0.14, 1.96, 4.62], look: [-0.10, 1.89, 0.0], fov: 38.5, roll: 0.5 },
 ],
 shop_tip: [
  { f: 283, pos: [0.30, 1.99, 4.92], look: [0.0, 1.90, 0.0], fov: 40, roll: -1.2 },
  { f: 420, pos: [0.10, 1.97, 4.72], look: [0.04, 1.90, 0.0], fov: 39, roll: -1.8 },
  { f: 515, pos: [-0.08, 1.95, 4.60], look: [0.02, 1.89, 0.0], fov: 38, roll: 1.1 },
 ],
 shop_mauzo: [
  { f: 516, pos: [0.28, 1.97, 4.88], look: [0.02, 1.90, 0.0], fov: 40, roll: 1.0 },
  { f: 630, pos: [0.06, 1.95, 4.70], look: [0.03, 1.90, 0.0], fov: 39, roll: -0.9 },
  { f: 730, pos: [-0.12, 1.94, 4.58], look: [0.0, 1.89, 0.0], fov: 38, roll: 0.6 },
 ],
 shop_gharama: [
  { f: 731, pos: [0.26, 2.00, 4.94], look: [-0.02, 1.90, 0.0], fov: 40.5, roll: -0.7 },
  { f: 880, pos: [0.04, 1.97, 4.74], look: [0.0, 1.90, 0.0], fov: 39, roll: 1.2 },
  { f: 1003, pos: [-0.16, 1.95, 4.62], look: [-0.02, 1.89, 0.0], fov: 38.5, roll: -0.5 },
 ],
 tech_faida: [
  { f: 1004, pos: [0.0, 2.02, 6.30], look: [0.0, 1.98, 0.0], fov: 43, roll: -1.2 },
  { f: 1130, pos: [0.22, 2.04, 5.96], look: [0.0, 1.98, 0.0], fov: 42, roll: 0.6 },
  { f: 1265, pos: [0.14, 2.05, 5.84], look: [0.0, 1.99, 0.0], fov: 41.5, roll: 0.0 },
 ],
 tech_risk: [
  { f: 1266, pos: [-0.24, 2.10, 5.30], look: [-0.02, 1.94, 0.0], fov: 41, roll: -0.9 },
  { f: 1420, pos: [-0.04, 2.08, 5.06], look: [0.0, 1.94, 0.0], fov: 40, roll: 0.8 },
  { f: 1555, pos: [0.16, 2.07, 4.96], look: [0.0, 1.94, 0.0], fov: 39.5, roll: -0.4 },
 ],
 tech_map: [
  { f: 1556, pos: [0.24, 2.02, 6.36], look: [0.0, 1.98, 0.0], fov: 43, roll: 0.7 },
  { f: 1670, pos: [0.02, 2.02, 6.10], look: [-0.02, 1.98, 0.0], fov: 42.5, roll: -0.6 },
  { f: 1775, pos: [-0.16, 2.01, 5.96], look: [0.0, 1.98, 0.0], fov: 42, roll: 0.3 },
 ],
 tech_anza: [
  { f: 1776, pos: [0.0, 2.02, 6.34], look: [0.0, 1.98, 0.0], fov: 43, roll: -0.8 },
  { f: 1890, pos: [0.16, 2.01, 6.02], look: [0.0, 1.98, 0.0], fov: 42, roll: 0.5 },
  { f: 1986, pos: [0.02, 2.00, 5.86], look: [0.0, 1.98, 0.0], fov: 41.5, roll: 0.0 },
 ],
 tech_cta: [
  { f: 1987, pos: [0.0, 1.97, 4.88], look: [0.0, 1.96, 0.0], fov: 41, roll: -1.0 },
  { f: 2110, pos: [0.18, 1.96, 4.34], look: [0.0, 1.96, 0.0], fov: 39.5, roll: 0.6, ease: 'easeOut' },
  { f: 2249, pos: [0.0, 1.95, 4.10], look: [0.0, 1.96, 0.0], fov: 38.5, roll: 0.0 },
 ],
};

const KICKS = [
 { f: 1004, a: 0.036 },
 { f: 1776, a: 0.026 },
 { f: 1987, a: 0.030 },
];

export const camAt = (f) => {
 const S = shotAt(f);
 const c = camFromKeys(CAMS[S.id], f, { creep: 0.0006, kicks: KICKS });
 c.flash =
  f >= 1004 && f < 1010 ? (1 - (f - 1004) / 6) * 0.85 :
  f >= 1987 && f < 1992 ? (1 - (f - 1987) / 5) * 0.55 : 0;
 return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
 const S = shotAt(f), C = camAt(f);
 return { focus: dist(C.pos, [0.15, 1.85, -0.35]), cinf: S.id.startsWith('shop') ? 5.8 : 3.2, near: 0.5 };
};

export const worldAt = (f) => {
 const S = shotAt(f);
 if (S.id.startsWith('shop')) return { mode: 'duka' };

 const beatStart = S.a;
 const pop = M.back(ramp(f, beatStart, beatStart + 18), 1.45);
 const screen = S.id === 'tech_faida' ? 'faida' : S.id === 'tech_map' ? 'web' : 'systems';
 const hidden = S.id === 'tech_cta' || S.id === 'tech_risk';
 return {
  mode: 'tech',
  screen: hidden ? null : screen,
  tabX: 0.0,
  tabY: 3.16,
  tabZ: 0.25,
  tabScale: hidden ? 0.05 : clamp(pop * 0.90, 0.05, 0.94),
 };
};

// ---- Noellyne choreography (never the same pose twice in a row) ----
const POSE_BEATS = [
 { f: 0,    pose: 'wave',     style: 'wave',  x: 0.26, y: 0.86, s: 1.08 },
 { f: 283,  pose: 'desk',     style: 'none',  x: 0.24, y: 0.86, s: 1.08 },
 { f: 516,  pose: 'phone',    style: 'none',  x: 0.22, y: 0.86, s: 1.10 },
 { f: 731,  pose: 'point',    style: 'point', x: 0.10, y: 0.86, s: 1.06 },
 { f: 1004, pose: 'cheer',    style: 'none',  x: 0.0,  y: 0.62, s: 1.12 },
 { f: 1266, pose: 'point',    style: 'aim',   x: 0.16, y: 0.46, s: 1.16 },
 { f: 1556, pose: 'ok',       style: 'none',  x: 0.08, y: 0.54, s: 0.94 },
 { f: 1776, pose: 'thumbsup', style: 'none',  x: 0.0,  y: 0.62, s: 1.12 },
 { f: 1987, pose: 'cheer',    style: 'none',  x: 0.0,  y: 0.64, s: 1.14 },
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
 if (beat.style === 'wave') {
  armDeg = Math.sin(dt * 0.26) * 15 * Math.exp(-Math.max(0, dt - 36) * 0.05);
 } else if (beat.style === 'point') {
  armDeg = -6 + Math.sin(dt * 0.09) * 7 + (ls.e || 0) * 6;
 } else if (beat.style === 'aim') {
  armDeg = -4 + Math.sin(dt * 0.22) * 9;
 }

 const blink = (f % 78) >= 71 && (f % 78) <= 74;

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

// ---- Editorial Kiswahili callout badges, one per beat ----
export const fxAt = (f, T) => {
 const S = shotAt(f);
 const out = [];
 const DUKA = { x: -0.05, y: 2.02, z: 0.35, s: 0.88 };
 const TECH = { x: 0.0, y: 2.08, z: 0.35, s: 0.92 };
 const TECH_LOW = { x: -0.02, y: -0.52, z: 0.35, s: 0.76 };

 if (S.id === 'shop_hook') {
  const q = f >= 150;
  out.push({ ...DUKA, key: q ? 'hook_b' : 'hook_a',
   draw: (p) => T.fxBlueprintTag(p, q ? 'MAUZO IPO, PESA HAIONEKANI' : 'BIASHARA INAFANYA KAZI?',
    q ? 'TATIZO SI MAUZO — NI NAMBA' : 'LAKINI PESA HAIONEKANI', '#fbbf24', false) });
 } else if (S.id === 'shop_tip') {
  out.push({ ...DUKA, key: 'tip',
   draw: (p) => T.fxBlueprintTag(p, 'DAKIKA TANO KILA JIONI', 'ANDIKA NAMBA TATU TU', '#38bdf8', false) });
 } else if (S.id === 'shop_mauzo') {
  const two = f >= 640;
  out.push({ ...DUKA, key: two ? 'mauzo_b' : 'mauzo_a',
   draw: (p) => T.fxBlueprintTag(p, two ? 'SI YA JANA. YA LEO.' : 'NAMBA 1: MAUZO',
    two ? 'PESA ILIYOINGIA LEO' : 'M-PESA • FEDHA MBICHI', '#10b981', false) });
 } else if (S.id === 'shop_gharama') {
  const two = f >= 880;
  out.push({ ...DUKA, key: two ? 'gharama_b' : 'gharama_a',
   draw: (p) => T.fxBlueprintTag(p, two ? 'MALIGHAFI • USAFIRI • KODI' : 'NAMBA 2: GHARAMA',
    two ? 'KILA SENTI ILIYOTOKA' : 'USIACHE IKAPOTEA KWENYE DAFTARI', '#f87171', true) });
 } else if (S.id === 'tech_faida') {
 } else if (S.id === 'tech_risk') {
  const two = f >= 1420;
  out.push({ ...TECH, key: two ? 'risk_b' : 'risk_a',
   draw: (p) => T.fxBlueprintTag(p, two ? 'STOO • BEI • WATEJA' : 'FAIDA IKISHUKA WIKI MBILI',
    two ? 'ANGALIA HIZI KABLA YA MWEZI KUISHA' : 'USISUBIRI MWEZI UISHE', '#fbbf24', true) });
 } else if (S.id === 'tech_map') {
 } else if (S.id === 'tech_cta') {
  const two = f >= 2110;
  out.push({ ...TECH, key: two ? 'cta_b' : 'cta_a',
   draw: (p) => T.fxBlueprintTag(p, two ? 'COMMENT "ALTRAWARE"' : 'TAKA NAMBA ZIKUFUATE?',
    two ? 'altra.tanzaniareach.com' : 'SYSTEM YA KILA SIKU', '#10b981', false) });
 }
 return out;
};
