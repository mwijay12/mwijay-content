import { camAt, fxAt, actorsAt, shotAt } from '../web/story.js';
const T = new Proxy({}, { get: () => () => {} });
const ASPECT = 1080 / 1920;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a); return [a[0] / l, a[1] / l, a[2] / l]; };
function project(C, p) {
  const f = norm(sub(C.look, C.pos));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const d = sub(p, C.pos);
  const depth = dot(d, f);
  const vf = Math.tan(C.fov * Math.PI / 360);
  let x = dot(d, r) / (vf * ASPECT * depth);
  let y = dot(d, u) / (vf * depth);
  const roll = (C.roll || 0) * Math.PI / 180;
  const xr = x * Math.cos(roll) - y * Math.sin(roll);
  const yr = x * Math.sin(roll) + y * Math.cos(roll);
  return { x: +xr.toFixed(2), y: +yr.toFixed(2) };
}
const frames = [30, 60, 120, 160, 190, 206, 250, 300, 330, 400, 450, 480, 520, 560, 595, 620, 700, 780, 830, 860, 930, 1030, 1110, 1150, 1200, 1250, 1300, 1360, 1430, 1490];
for (const f of frames) {
  const C = camAt(f);
  const items = [...actorsAt(f, T), ...fxAt(f, T)];
  const out = items.map((it) => {
    const s = it.s || 1;
    const head = project(C, [it.x, it.y + 2.194 * s, it.z]);
    const mid = project(C, [it.x, it.y + 1.069 * s, it.z]);
    const feet = project(C, [it.x, it.y - 0.056 * s, it.z]);
    return `${it.key}: head(${head.x},${head.y}) badge(${mid.x},${mid.y}) feet(${feet.x},${feet.y})`;
  });
  console.log(`f${f} [${shotAt(f).id}] cam(${C.pos.map(v => v.toFixed(2))}) fov${C.fov} roll${C.roll}\n  ` + out.join('\n  '));
}
