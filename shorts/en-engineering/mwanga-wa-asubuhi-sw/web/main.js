import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, SECS = 75, TOTAL = SECS * FPS;

const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (a0, a1, b0, b1, t) => smooth(a0, a1, t) * (1 - smooth(b0, b1, t));
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function easeOut(t) { return 1 - Math.pow(1 - clamp(t), 2.2); }

const c = document.getElementById('c');
const ctx = c.getContext('2d');
const glc = document.getElementById('gl3d');
let ENV = null;
const env = (f, k) => (ENV ? ENV[k][clamp(f | 0, 0, ENV.frames - 1)] : 0);

const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x04060d, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 400);
camera.position.set(0, 0.6, 11.2);

const QUAD_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

/* ---------------- stars ---------------- */
const STAR_VS = 'attribute float aSize; attribute float aPhase; attribute float aBright; uniform float uTime; uniform float uAmp; uniform float uWave; varying float vB;' +
 'void main(){ float d = length(position.xy) * 0.11; float ig = smoothstep(uWave - 1.4, uWave, d);' +
 ' vB = aBright * (0.62 + 0.38 * sin(uTime * 1.7 + aPhase * 6.2831)) * ig;' +
 ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);' +
 ' gl_PointSize = aSize * (0.72 + 0.55 * uAmp); }';
const STAR_FS = 'varying float vB; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); if (d > 1.0) discard;' +
 ' float a = pow(1.0 - d, 1.9); gl_FragColor = vec4(vec3(1.0, 0.95, 0.86) * a * vB * 1.7, a * vB); }';
const starMat = new THREE.ShaderMaterial({ uniforms: { uTime: { value: 0 }, uAmp: { value: 0.5 }, uWave: { value: 0 } }, vertexShader: STAR_VS, fragmentShader: STAR_FS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const starGeo = new THREE.BufferGeometry();
{
 const N = 1700;
 const pos = new Float32Array(N * 3), sz = new Float32Array(N), ph = new Float32Array(N), br = new Float32Array(N);
 const rnd = mulberry32(11);
 for (let i = 0; i < N; i++) {
  pos[i * 3] = (rnd() - 0.5) * 74; pos[i * 3 + 1] = (rnd() - 0.42) * 52 + 5; pos[i * 3 + 2] = -8 - Math.pow(rnd(), 1.25) * 62;
  sz[i] = 1.2 + Math.pow(rnd(), 3.0) * 5.0; ph[i] = rnd(); br[i] = 0.28 + Math.pow(rnd(), 1.9) * 1.05;
 }
 starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
 starGeo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
 starGeo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
 starGeo.setAttribute('aBright', new THREE.BufferAttribute(br, 1));
}
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

/* ---------------- sun ---------------- */
const sunMat = new THREE.ShaderMaterial({
 uniforms: { uI: { value: 0 }, uCore: { value: 0.150 }, uColor: { value: new THREE.Color(0xfff6dd) }, uRim: { value: new THREE.Color(0xffc98a) }, uPulse: { value: 0 } },
 vertexShader: QUAD_VS,
 fragmentShader: 'varying vec2 vUv; uniform float uI; uniform float uCore; uniform float uPulse; uniform vec3 uColor; uniform vec3 uRim;' +
 'void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p); if (d > 1.0) discard;' +
 ' float r = uCore * (1.0 + 0.012 * uPulse);' +
 ' float disc = smoothstep(r + 0.006, r - 0.004, d);' +
 ' float limb = smoothstep(r - 0.055, r - 0.004, d) * disc;' +
 ' float glow = pow(max(0.0, 1.0 - (d - r) / (1.0 - r)), 3.6) * (1.0 - disc * 0.0);' +
 ' float wide = pow(max(0.0, 1.0 - d), 2.4);' +
 ' vec3 col = uColor * (1.0 + 0.10 * uPulse) + uRim * limb * 0.55;' +
 ' float a = disc * 1.0 + limb * 0.25 + glow * 0.62 + wide * 0.05;' +
 ' gl_FragColor = vec4(col, a * uI); }',
 transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const sun = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), sunMat);
sun.scale.setScalar(9.2);
sun.position.set(1.62, 0.94, -26);
scene.add(sun);

const coronaMat = new THREE.ShaderMaterial({
 uniforms: { uI: { value: 0 }, uColor: { value: new THREE.Color(0xffb45e) } },
 vertexShader: QUAD_VS,
 fragmentShader: 'varying vec2 vUv; uniform float uI; uniform vec3 uColor;' +
 'void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p); float a = pow(max(0.0, 1.0 - d), 3.6);' +
 ' gl_FragColor = vec4(uColor, a * uI * 0.30); }',
 transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const corona = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), coronaMat);
corona.scale.setScalar(36);
corona.position.copy(sun.position);
scene.add(corona);

/* ---------------- photon beam ---------------- */
const beamMat = new THREE.ShaderMaterial({
 uniforms: { uI: { value: 0 }, uHead: { value: 0 }, uColor: { value: new THREE.Color(0xffe6bd) } },
 vertexShader: QUAD_VS,
 fragmentShader: 'varying vec2 vUv; uniform float uI; uniform float uHead; uniform vec3 uColor;' +
 'void main(){ float u = vUv.x; float v = vUv.y * 2.0 - 1.0;' +
 ' float across = pow(max(0.0, 1.0 - abs(v)), 2.2);' +
 ' float body = smoothstep(0.0, 0.04, u) * (1.0 - smoothstep(max(0.0, uHead - 0.06), uHead, u));' +
 ' float head = exp(-pow((u - uHead) / 0.030, 2.0)) * 1.8;' +
 ' float flow = 0.70 + 0.30 * sin(u * 52.0 - uHead * 30.0);' +
 ' gl_FragColor = vec4(uColor, (body * across * 0.42 * flow + head * across * 1.0) * uI); }',
 transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), beamMat);
{
 const A = new THREE.Vector3(1.44, 0.60, -25.2), B = new THREE.Vector3(-1.58, -4.30, -22.4);
 const dir = B.clone().sub(A);
 const len = dir.length();
 beam.scale.set(len, 2.10, 1);
 beam.position.copy(A.clone().add(B).multiplyScalar(0.5));
 beam.position.z = -23.8;
 beam.rotation.z = Math.atan2(dir.y, dir.x);
}
scene.add(beam);

/* ---------------- ridges ---------------- */
function ridgePts(seed, xMin, xMax, n, baseY, amp, freq, rough, dip) {
 const rnd = mulberry32(seed);
 const ph = [];
 for (let k = 0; k < 6; k++) ph.push(rnd() * 6.283);
 const harm = [1, 2.13, 4.37, 8.9, 17.3, 34.1];
 const wts = harm.map((h) => 1 / Math.pow(h, 0.92));
 const wsum = wts.reduce((a, b) => a + b, 0);
 const pts = [];
 for (let i = 0; i <= n; i++) {
  const u = i / n;
  let h = 0;
  for (let k = 0; k < harm.length; k++) h += Math.sin(u * 6.283 * freq * harm[k] + ph[k]) * wts[k];
  h /= wsum;
  const peak = Math.pow(1 - Math.abs(h), 1.45);
  const g = Math.exp(-Math.pow((u - 0.5) / 0.105, 2));
  const notch = (dip || 0) * amp * g;
  const grit = Math.sin(u * 6.283 * freq * 61.7 + ph[3]) * 0.012 * rough;
  pts.push([lerp(xMin, xMax, u), baseY + amp * (0.18 + 0.82 * peak) - notch + grit]);
 }
 return pts;
}
function ridgeMesh(pts, color, z) {
 const shape = new THREE.Shape();
 shape.moveTo(pts[0][0], -18);
 for (const q of pts) shape.lineTo(q[0], q[1]);
 shape.lineTo(pts[pts.length - 1][0], -18);
 shape.closePath();
 const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({ color: color }));
 mesh.position.z = z;
 return mesh;
}
function rimMesh(pts, color, z, thick) {
 const pos = [], col = [];
 for (let i = 0; i < pts.length - 1; i++) {
  const x0 = pts[i][0], y0 = pts[i][1], x1 = pts[i + 1][0], y1 = pts[i + 1][1];
  pos.push(x0, y0, 0, x0, y0 + thick, 0, x1, y1, 0);
  pos.push(x1, y1, 0, x0, y0 + thick, 0, x1, y1 + thick, 0);
  col.push(1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0);
 }
 const g = new THREE.BufferGeometry();
 g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
 g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
 const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, color: color, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending, depthWrite: false }));
 m.position.z = z + 0.02;
 return m;
}
const ridges = [];
{
 const defs = [
  { seed: 5, xMin: -44, xMax: 44, n: 340, baseY: -3.55, amp: 1.95, freq: 2.05, z: -30, color: 0x161d2c, rim: 0x86683f, thick: 0.14, rough: 1.9, dip: 0.20, k: 0.55 },
  { seed: 9, xMin: -32, xMax: 32, n: 320, baseY: -4.95, amp: 1.70, freq: 2.6, z: -18, color: 0x0c1120, rim: 0x9d7743, thick: 0.12, rough: 1.5, dip: 0.14, k: 0.85 },
  { seed: 17, xMin: -26, xMax: 26, n: 280, baseY: -6.30, amp: 1.65, freq: 2.9, z: -10, color: 0x04050a, rim: 0xdca45a, thick: 0.09, rough: 0.7, dip: 0.06, k: 1.0 }
 ];
 for (const d of defs) {
  const pts = ridgePts(d.seed, d.xMin, d.xMax, d.n, d.baseY, d.amp, d.freq, d.rough, d.dip);
  const body = ridgeMesh(pts, d.color, d.z);
  const rim = rimMesh(pts, new THREE.Color(d.rim), d.z, d.thick);
  scene.add(body); scene.add(rim);
  ridges.push({ body: body, rim: rim, mat: rim.material, k: d.k, pts: pts });
 }
}

/* ---------------- sunrise orb ---------------- */
const orbMat = new THREE.ShaderMaterial({
 uniforms: { uI: { value: 0 }, uColor: { value: new THREE.Color(0xfff0cb) }, uCore: { value: 0.24 }, uEdge: { value: new THREE.Color(0xffb877) } },
 vertexShader: QUAD_VS,
 fragmentShader: 'varying vec2 vUv; uniform vec3 uColor; uniform vec3 uEdge; uniform float uI; uniform float uCore;' +
 'void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p); if (d > 1.0) discard;' +
 ' float disc = smoothstep(uCore + 0.010, uCore - 0.008, d);' +
 ' float limb = smoothstep(uCore - 0.10, uCore, d) * disc;' +
 ' float glow = pow(max(0.0, 1.0 - (d - uCore) / (1.0 - uCore)), 3.2);' +
 ' vec3 col = uColor + uEdge * limb * 0.45;' +
 ' float a = disc + limb * 0.18 + glow * 0.55;' +
 ' gl_FragColor = vec4(col, a * uI); }',
 transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const orb = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), orbMat);
orb.scale.set(3.4, 3.4, 1);
orb.position.set(0, -0.4, -32);
scene.add(orb);
const orbHaloMat = new THREE.ShaderMaterial({
 uniforms: { uI: { value: 0 }, uColor: { value: new THREE.Color(0xffb673) } },
 vertexShader: QUAD_VS,
 fragmentShader: 'varying vec2 vUv; uniform vec3 uColor; uniform float uI;' +
 'void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p); float a = pow(max(0.0, 1.0 - d), 2.6);' +
 ' gl_FragColor = vec4(uColor, a * uI * 0.40); }',
 transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const orbHalo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), orbHaloMat);
orbHalo.scale.set(19, 19, 1);
orbHalo.position.set(0, -0.6, -32.5);
scene.add(orbHalo);

/* ---------------- dust ---------------- */
const dustCount = 420;
const dustPos = new Float32Array(dustCount * 3);
const dustSeed = new Float32Array(dustCount * 3);
{
 const rnd = mulberry32(41);
 for (let i = 0; i < dustCount; i++) {
  dustSeed[i * 3] = (rnd() - 0.5) * 10; dustSeed[i * 3 + 1] = rnd() * 10; dustSeed[i * 3 + 2] = -1 - rnd() * 7;
 }
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
function dustTexture() {
 const S = 64;
 const g = document.createElement('canvas'); g.width = g.height = S;
 const gx = g.getContext('2d');
 const grd = gx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
 grd.addColorStop(0, 'rgba(255,236,205,1)'); grd.addColorStop(0.45, 'rgba(255,214,160,0.5)'); grd.addColorStop(1, 'rgba(255,200,140,0)');
 gx.fillStyle = grd; gx.fillRect(0, 0, S, S);
 return new THREE.CanvasTexture(g);
}
const dustMat = new THREE.PointsMaterial({ size: 0.055, map: dustTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45, color: 0xffe0b5 });
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

/* ---------------- palette ---------------- */
const GOLD = 'rgba(255,201,137,',
      IVORY = 'rgba(247,241,227,',
      CYAN = 'rgba(127,212,255,',
      MUTED = 'rgba(196,206,229,',
      INK = 'rgba(6,9,18,';
const mono = (px) => '500 ' + px + 'px AltraMono, monospace';
const sans = (px) => '400 ' + px + 'px AltraSans, sans-serif';
const serif = (px) => '400 ' + px + 'px AltraSerif, serif';
const serifIt = (px) => 'italic 400 ' + px + 'px AltraSerif, serif';

/* ---------------- 2D: HUD ---------------- */
function rule(x0, y, x1, a, col) {
 ctx.strokeStyle = (col || GOLD) + a.toFixed(3) + ')';
 ctx.lineWidth = 1.6;
 ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
}
function drawHUD(t, amp, pulse) {
 const a = smooth(0.35, 1.5, t) * (1 - smooth(74.2, 74.95, t));
 if (a <= 0.002) return;
 ctx.save();
 ctx.globalAlpha = a;
 ctx.textAlign = 'center';
 ctx.textBaseline = 'middle';
 ctx.font = mono(19);
 ctx.fillStyle = GOLD + '0.82)';
 ctx.fillText('S A Y A N S I   Y A   A S U B U H I', W / 2, 128);
 rule(W / 2 - 176, 164, W / 2 + 176, 0.24);
 ctx.font = mono(15);
 ctx.fillStyle = MUTED + '0.52)';
 ctx.fillText('M W A N G A   W A   A S U B U H I   ·   0 7', W / 2, 196);

 const ta = smooth(4.4, 6.2, t) * (1 - smooth(38.6, 40.8, t));
 if (ta > 0.002) {
  ctx.globalAlpha = a * ta;
  ctx.textAlign = 'left';
  const x = 96;
  const rows = [
   ['UMBALI', '149,600,000 km'],
   ['MWENDO', '299,792 km/s'],
   ['NGAZI', '0 - 100 km']
  ];
  rows.forEach((r, i) => {
   const y = 286 + i * 50;
   ctx.font = mono(13);
   ctx.fillStyle = MUTED + '0.48)';
   ctx.fillText(r[0], x, y);
   ctx.font = mono(18);
   ctx.fillStyle = IVORY + '0.88)';
   ctx.fillText(r[1], x + 118, y);
  });
  rule(x, 286 + 3 * 50 - 18, x + 350, 0.16);
 }

 const ca = bump(8.4, 9.3, 14.9, 15.9, t);
 if (ca > 0.002) {
  const tt = clamp((15.6 - t) / 6.9);
  const secs = tt * 8.33 * 60;
  const mm = Math.floor(secs / 60), ss = Math.floor(secs % 60);
  const label = String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  ctx.globalAlpha = a * ca;
  ctx.textAlign = 'right';
  ctx.font = mono(14);
  ctx.fillStyle = CYAN + '0.60)';
  ctx.fillText('M U D A   G I Z A N I', W - 96, 292);
  ctx.font = mono(64);
  ctx.fillStyle = IVORY + '0.94)';
  ctx.fillText(label, W - 96, 352);
  ctx.font = mono(14);
  ctx.fillStyle = MUTED + '0.48)';
  ctx.fillText('dakika : sekunde', W - 96, 398);
 }
 ctx.restore();
}

/* ---------------- 2D: sky glow ---------------- */
function drawSky(t, pulse) {
 const warm = smooth(40.6, 48.0, t);
 const gold = smooth(50.5, 56.0, t);
 const k = clamp(warm * 0.85 + gold * 0.5);
 if (k <= 0.004) return;
 ctx.save();
 const hz = H * 0.615;
 const g = ctx.createLinearGradient(0, hz - H * 0.42, 0, hz + H * 0.10);
 g.addColorStop(0, 'rgba(255,150,80,0)');
 g.addColorStop(0.55, 'rgba(255,142,74,' + (0.055 * k).toFixed(3) + ')');
 g.addColorStop(0.86, 'rgba(255,176,104,' + (0.20 * k).toFixed(3) + ')');
 g.addColorStop(1, 'rgba(255,206,150,' + (0.26 * k).toFixed(3) + ')');
 ctx.fillStyle = g;
 ctx.fillRect(0, hz - H * 0.42, W, H * 0.52);
 ctx.restore();
}

/* ---------------- 2D: earth limb ---------------- */
function drawLimb(t, pulse) {
 const a = smooth(15.3, 17.1, t) * (1 - smooth(40.6, 44.6, t));
 if (a <= 0.002) return;
 const R = 2760, cy = 1265 + R;
 ctx.save();
 ctx.globalAlpha = a;
 const g = ctx.createRadialGradient(W / 2, cy, R - 420, W / 2, cy, R + 30);
 g.addColorStop(0, 'rgba(40,96,170,0)');
 g.addColorStop(0.55, 'rgba(70,138,208,0.07)');
 g.addColorStop(0.88, 'rgba(132,196,250,0.24)');
 g.addColorStop(0.97, 'rgba(196,232,255,0.44)');
 g.addColorStop(1, 'rgba(220,240,255,0.10)');
 ctx.fillStyle = g;
 ctx.beginPath(); ctx.arc(W / 2, cy, R + 30, 0, 6.2832); ctx.fill();
 ctx.strokeStyle = CYAN + (0.62 + 0.22 * pulse).toFixed(3) + ')';
 ctx.lineWidth = 2.6;
 ctx.shadowColor = 'rgba(140,205,255,0.55)';
 ctx.shadowBlur = 22;
 ctx.beginPath(); ctx.arc(W / 2, cy, R, Math.PI * 1.10, Math.PI * 1.90); ctx.stroke();
 ctx.restore();
}

/* ---------------- 2D: atmosphere cross-section ---------------- */
const LAYERS = [
 { n: 'EKZOSFIA',   alt: '700 km +',  h: 0.14, c: 0.030 },
 { n: 'THERMOSFIA', alt: '80 - 700',  h: 0.20, c: 0.044 },
 { n: 'MESOSFIA',   alt: '50 - 80',   h: 0.18, c: 0.058 },
 { n: 'STRATOSFIA', alt: '12 - 50',   h: 0.22, c: 0.074 },
 { n: 'TROPOSFIA',  alt: '0 - 12',    h: 0.26, c: 0.092 }
];
const PANEL = { x0: 96, x1: 984, y0: 520, y1: 1180 };
function panelFrame(a) {
 ctx.save();
 ctx.globalAlpha = a;
 ctx.fillStyle = INK + '0.62)';
 ctx.fillRect(PANEL.x0, PANEL.y0, PANEL.x1 - PANEL.x0, PANEL.y1 - PANEL.y0);
 ctx.strokeStyle = CYAN + '0.22)';
 ctx.lineWidth = 1.3;
 ctx.strokeRect(PANEL.x0, PANEL.y0, PANEL.x1 - PANEL.x0, PANEL.y1 - PANEL.y0);
 ctx.restore();
}
function drawAtmos(t, pulse) {
 const a = smooth(16.1, 17.7, t) * (1 - smooth(29.6, 31.6, t));
 if (a <= 0.002) return;
 const dim = 1 - 0.86 * smooth(23.2, 24.6, t);
 ctx.save();
 ctx.globalAlpha = a * dim;
 panelFrame(1);

 const x0 = PANEL.x0, x1 = PANEL.x1, yTop = PANEL.y0 + 96, boxH = 470;
 let y = yTop;
 for (let i = 0; i < LAYERS.length; i++) {
  const L2 = LAYERS[i];
  const h = boxH * L2.h;
  ctx.fillStyle = 'rgba(96,168,232,' + L2.c.toFixed(3) + ')';
  ctx.fillRect(x0, y, x1 - x0, h);
  ctx.strokeStyle = CYAN + '0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x0, y + h); ctx.lineTo(x1, y + h); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = mono(21);
  ctx.fillStyle = IVORY + '0.90)';
  ctx.fillText(L2.n, x0 + 28, y + h / 2 - 6);
  ctx.textAlign = 'right';
  ctx.font = mono(15);
  ctx.fillStyle = MUTED + '0.55)';
  ctx.fillText(L2.alt + ' km', x1 - 28, y + h / 2 - 4);
  ctx.textAlign = 'left';
  y += h;
 }
 ctx.strokeStyle = CYAN + '0.26)';
 ctx.lineWidth = 1.2;
 ctx.strokeRect(x0, yTop, x1 - x0, boxH);

 ctx.textAlign = 'left';
 ctx.font = mono(14);
 ctx.fillStyle = CYAN + '0.62)';
 ctx.fillText('K A T A   L A   A N G A', x0, PANEL.y0 + 46);
 ctx.textAlign = 'right';
 ctx.fillStyle = MUTED + '0.42)';
 ctx.fillText('mchoro · si kwa kipimo', x1, PANEL.y0 + 46);
 ctx.restore();
}

/* ---------------- 2D: Rayleigh scattering ---------------- */
function drawScatter(t, pulse) {
 const a = smooth(23.6, 24.8, t) * (1 - smooth(32.4, 34.0, t));
 if (a <= 0.002) return;
 const cx = 560, cy = 872;
 ctx.save();
 ctx.globalAlpha = a;
 panelFrame(1);
 ctx.fillStyle = 'rgba(4,6,12,0.90)';
 ctx.fillRect(PANEL.x0 + 2, PANEL.y0 + 2, PANEL.x1 - PANEL.x0 - 4, PANEL.y1 - PANEL.y0 - 4);
 ctx.beginPath();
 ctx.rect(PANEL.x0 + 2, PANEL.y0 + 2, PANEL.x1 - PANEL.x0 - 4, PANEL.y1 - PANEL.y0 - 4);
 ctx.clip();

 const inp = smooth(23.7, 24.9, t);
 if (inp > 0.01) {
  const x1 = lerp(PANEL.x0, cx - 34, inp);
  const g = ctx.createLinearGradient(PANEL.x0, cy, cx, cy);
  g.addColorStop(0, 'rgba(255,214,160,0.0)');
  g.addColorStop(1, 'rgba(255,226,180,0.95)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(255,196,120,0.75)';
  ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.moveTo(PANEL.x0, cy); ctx.lineTo(x1, cy); ctx.stroke();
  ctx.shadowBlur = 0;
 }

 const m = smooth(24.5, 25.6, t);
 if (m > 0.01) {
  ctx.globalAlpha = a * m;
  ctx.fillStyle = 'rgba(190,230,255,0.95)';
  ctx.beginPath(); ctx.arc(cx, cy, 13, 0, 6.2832); ctx.fill();
  ctx.strokeStyle = CYAN + '0.42)';
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(cx, cy, 40, 0, 6.2832); ctx.stroke();
 }

 const fan = smooth(25.1, 26.5, t);
 if (fan > 0.01) {
  ctx.globalAlpha = a * fan;
  for (let i = 0; i < 13; i++) {
   const ang = -Math.PI * 0.97 + (i / 12) * Math.PI * 0.80;
   const len = 230 + 90 * Math.sin(i * 1.7 + t * 2.4);
   const x2 = cx + Math.cos(ang) * len, y2 = cy + Math.sin(ang) * len;
   const g = ctx.createLinearGradient(cx, cy, x2, y2);
   g.addColorStop(0, 'rgba(150,215,255,0.90)');
   g.addColorStop(0.45, 'rgba(120,195,255,0.34)');
   g.addColorStop(1, 'rgba(110,190,255,0.0)');
   ctx.strokeStyle = g;
   ctx.lineWidth = 2.4;
   ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x2, y2); ctx.stroke();
  }
 }

 const red = smooth(27.2, 28.8, t);
 if (red > 0.01) {
  ctx.globalAlpha = a * red;
  const x2 = cx + 250, y2 = cy + 268;
  const g = ctx.createLinearGradient(cx, cy, x2, y2);
  g.addColorStop(0, 'rgba(255,160,110,0.98)');
  g.addColorStop(1, 'rgba(255,140,96,0.10)');
  ctx.strokeStyle = g;
  ctx.lineWidth = 4.4;
  ctx.shadowColor = 'rgba(255,150,110,0.6)';
  ctx.shadowBlur = 20;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x2, y2); ctx.stroke();
  ctx.shadowBlur = 0;
 }

 const la = smooth(25.9, 27.1, t);
 if (la > 0.01) {
  ctx.globalAlpha = a * la;
  ctx.textAlign = 'left';
  ctx.font = mono(18);
  ctx.fillStyle = CYAN + '0.92)';
  ctx.fillText('450 nm · B U L U U', PANEL.x0 + 30, PANEL.y0 + 62);
  ctx.font = mono(14);
  ctx.fillStyle = MUTED + '0.50)';
  ctx.fillText('hutawanywa pande zote', PANEL.x0 + 30, PANEL.y0 + 92);
  ctx.textAlign = 'right';
  ctx.font = mono(18);
  ctx.fillStyle = 'rgba(255,164,116,0.95)';
  ctx.fillText('700 nm · N Y E K U N D U', PANEL.x1 - 30, PANEL.y1 - 74);
  ctx.font = mono(14);
  ctx.fillStyle = MUTED + '0.50)';
  ctx.fillText('hupita moja kwa moja', PANEL.x1 - 30, PANEL.y1 - 44);
 }
 ctx.restore();
}

/* ---------------- 2D: refraction ---------------- */
function drawRefract(t, pulse) {
 const a = smooth(33.7, 35.3, t) * (1 - smooth(40.2, 42.2, t));
 if (a <= 0.002) return;
 const hy = 1000, hx = 640;
 ctx.save();
 ctx.globalAlpha = a;
 panelFrame(1);
 ctx.beginPath();
 ctx.rect(PANEL.x0 + 2, PANEL.y0 + 2, PANEL.x1 - PANEL.x0 - 4, PANEL.y1 - PANEL.y0 - 4);
 ctx.clip();

 ctx.strokeStyle = CYAN + '0.34)';
 ctx.lineWidth = 1.3;
 ctx.beginPath(); ctx.moveTo(PANEL.x0, hy); ctx.lineTo(PANEL.x1, hy); ctx.stroke();
 ctx.textAlign = 'left';
 ctx.font = mono(13);
 ctx.fillStyle = MUTED + '0.46)';
 ctx.fillText('U P E O   W A   M A C H O', PANEL.x0 + 26, hy + 30);

 const dash = smooth(36.2, 37.8, t);
 if (dash > 0.01) {
  ctx.globalAlpha = a * dash * 0.62;
  ctx.setLineDash([8, 13]);
  ctx.strokeStyle = IVORY + '0.50)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + 62, hy + 100); ctx.stroke();
  ctx.setLineDash([]);
 }

 const prog = easeOut((t - 34.9) / 1.8);
 if (prog > 0.01) {
  ctx.globalAlpha = a;
  ctx.strokeStyle = GOLD + '0.95)';
  ctx.lineWidth = 3.4;
  ctx.shadowColor = 'rgba(255,196,120,0.8)';
  ctx.shadowBlur = 20;
  const sx = PANEL.x0 + 56, sy = PANEL.y0 + 78;
  const ex = lerp(sx, hx, prog), ey = lerp(sy, hy, prog);
  ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
  if (prog > 0.6) {
   const p2 = clamp((prog - 0.6) / 0.4);
   const ax = hx + 200 * p2, ay = hy + 158 * p2;
   ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(ax, ay); ctx.stroke();
   if (p2 > 0.92) {
    const ang = Math.atan2(ay - hy, ax - hx);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 20 * Math.cos(ang - 0.42), ay - 20 * Math.sin(ang - 0.42));
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax - 20 * Math.cos(ang + 0.42), ay - 20 * Math.sin(ang + 0.42));
    ctx.stroke();
   }
  }
  ctx.shadowBlur = 0;
 }

 const arc = smooth(37.0, 38.6, t);
 if (arc > 0.01) {
  ctx.globalAlpha = a * arc;
  ctx.strokeStyle = CYAN + '0.80)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(hx, hy, 108, Math.PI * 1.30, Math.PI * 1.50); ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = mono(44);
  ctx.fillStyle = IVORY + '0.96)';
  ctx.fillText('0.5°', hx + 128, hy - 96);
  ctx.font = mono(14);
  ctx.fillStyle = MUTED + '0.55)';
  ctx.fillText('m w a n g a   h u p i n d a', hx + 128, hy - 58);
 }
 ctx.restore();
}

/* ---------------- 2D: captions ---------------- */
const LINES = [
 { a: 1.4, b: 6.2, text: 'Kila alfajiri, mwanga husafiri.', size: 64 },
 { a: 8.8, b: 14.6, text: 'Dakika nane, sekunde ishirini.', size: 60 },
 { a: 15.2, b: 19.6, text: 'Gizani, hakuna kinachomzuia.', size: 56 },
 { a: 20.4, b: 23.2, text: 'Kisha hukutana na anga letu.', size: 54 },
 { a: 23.9, b: 27.8, text: 'Molekyuli hutawanya buluu.', size: 58 },
 { a: 28.2, b: 32.2, text: 'Nyekundu hupita moja kwa moja.', size: 52 },
 { a: 34.4, b: 39.4, text: 'Hewa hupinda mwanga kwa 0.5°.', size: 56 },
 { a: 42.9, b: 48.8, text: 'Ndiyo maana jua huonekana kabla.', size: 52 },
 { a: 51.6, b: 56.6, text: 'Kila asubuhi, sayansi inakuamkia.', size: 54 }
];
const CAP_Y = H * 0.800;
function scrim(y, alpha) {
 const g = ctx.createRadialGradient(W / 2, y, 0, W / 2, y, 700);
 g.addColorStop(0, 'rgba(3,4,9,' + (0.82 * alpha).toFixed(3) + ')');
 g.addColorStop(0.58, 'rgba(3,4,9,' + (0.52 * alpha).toFixed(3) + ')');
 g.addColorStop(1, 'rgba(3,4,9,0)');
 ctx.fillStyle = g;
 ctx.save(); ctx.translate(W / 2, y); ctx.scale(1, 0.30);
 ctx.beginPath(); ctx.arc(0, 0, 700, 0, 6.2832); ctx.fill();
 ctx.restore();
}
function drawCaptions(t) {
 ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
 for (const L2 of LINES) {
  if (t < L2.a - 0.02 || t > L2.b + 0.05) continue;
  const lt = t - L2.a, d = L2.b - L2.a;
  const inA = smooth(0, 0.6, lt);
  const outA = 1 - smooth(d - 0.75, d, lt);
  const al = inA * outA;
  if (al <= 0.002) continue;
  const yy = CAP_Y + (1 - inA) * 14;
  ctx.save();
  scrim(yy, al);
  ctx.globalAlpha = al;
  ctx.translate(W / 2, yy);
  ctx.font = serifIt(L2.size);
  ctx.shadowColor = 'rgba(255,196,120,0.34)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#fffdf7';
  ctx.fillText(L2.text, 0, 0);
  ctx.restore();
 }
}

/* ---------------- 2D: end card ---------------- */
function drawEndCard(t) {
 const a0 = 68.0;
 if (t < a0) return;
 const lt = t - a0;
 const up = smooth(0, 1.4, lt);
 const cardA = up * (1 - smooth(74.45, 74.97, t));
 if (cardA <= 0.002) return;
 ctx.save();
 ctx.globalAlpha = cardA * 0.46;
 ctx.fillStyle = 'rgba(4,5,10,1)';
 ctx.fillRect(0, 0, W, H);
 ctx.globalAlpha = 1;
 const cy = H * 0.47 + (1 - up) * 18 + 7 * Math.sin(lt * 0.55);
 ctx.save();
 const sg = ctx.createRadialGradient(W / 2, cy, 0, W / 2, cy, 660);
 sg.addColorStop(0, 'rgba(3,4,9,0.86)');
 sg.addColorStop(0.60, 'rgba(3,4,9,0.58)');
 sg.addColorStop(1, 'rgba(3,4,9,0)');
 ctx.fillStyle = sg;
 ctx.save(); ctx.translate(W / 2, cy); ctx.scale(1, 0.72);
 ctx.beginPath(); ctx.arc(0, 0, 660, 0, 6.2832); ctx.fill();
 ctx.restore();
 ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
 ctx.globalAlpha = cardA * smooth(0.3, 1.3, lt) * 0.95;
 ctx.font = mono(19);
 ctx.fillStyle = GOLD + '0.92)';
 ctx.fillText('M W A N G A   W A   A S U B U H I', W / 2, cy - 168);
 ctx.globalAlpha = cardA;
 ctx.font = serif(92);
 ctx.shadowColor = 'rgba(255,198,124,0.45)';
 ctx.shadowBlur = 42;
 ctx.fillStyle = '#fffdf7';
 ctx.fillText('Safari ya mwanga', W / 2, cy - 26);
 const sheen = smooth(1.2, 2.2, lt) * (1 - smooth(3.4, 4.4, lt));
 if (sheen > 0.01) {
  const sx = lerp(W * 0.30, W * 0.72, smooth(1.2, 4.2, lt));
  const gs = ctx.createLinearGradient(sx - 130, cy - 90, sx + 130, cy + 30);
  gs.addColorStop(0, 'rgba(255,214,150,0)');
  gs.addColorStop(0.5, 'rgba(255,224,170,' + (0.30 * sheen).toFixed(3) + ')');
  gs.addColorStop(1, 'rgba(255,214,150,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = gs;
  ctx.fillRect(W * 0.20, cy - 96, W * 0.60, 140);
  ctx.restore();
 }
 ctx.shadowBlur = 0;
 const rw = 340 * smooth(0.35, 1.9, lt);
 if (rw > 1) {
  ctx.globalAlpha = cardA * 0.80;
  ctx.strokeStyle = GOLD + '0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W / 2 - rw / 2, cy + 66); ctx.lineTo(W / 2 + rw / 2, cy + 66); ctx.stroke();
 }
 ctx.globalAlpha = cardA * smooth(0.8, 2.2, lt) * 0.95;
 ctx.font = sans(30);
 ctx.fillStyle = IVORY + '0.94)';
 ctx.fillText('Dakika 8 · Sekunde 20 · 299,792 km/s', W / 2, cy + 134);
 ctx.globalAlpha = cardA * smooth(1.9, 3.1, lt) * 0.50;
 ctx.font = mono(15);
 ctx.fillStyle = MUTED + '0.9)';
 ctx.fillText('A L T R A W A R E', W / 2, H * 0.915);
 ctx.restore();
}

/* ---------------- 2D: grade ---------------- */
function grainTile(seed, size) {
 const g = document.createElement('canvas'); g.width = g.height = size;
 const gx = g.getContext('2d');
 const img = gx.createImageData(size, size);
 const rnd = mulberry32(seed);
 for (let i = 0; i < size * size; i++) {
  const v = 120 + rnd() * 135;
  img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v;
  img.data[i * 4 + 3] = 20 + rnd() * 80;
 }
 gx.putImageData(img, 0, 0);
 return g;
}
const grains = [grainTile(101, 192), grainTile(202, 192), grainTile(303, 192), grainTile(404, 192)];
function drawGrade(f) {
 const g = grains[f % grains.length];
 ctx.save();
 ctx.globalCompositeOperation = 'overlay';
 ctx.globalAlpha = 0.19;
 const sc = 6.2;
 const ox = ((f * 37) % 100) - 50, oy = ((f * 61) % 100) - 50;
 for (let y = -1; y < H / (192 * sc) + 1; y++) {
  for (let x = -1; x < W / (192 * sc) + 1; x++) {
   ctx.drawImage(g, x * 192 * sc + ox, y * 192 * sc + oy, 192 * sc, 192 * sc);
  }
 }
 ctx.restore();
 const vg = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.16, W / 2, H * 0.46, H * 0.74);
 vg.addColorStop(0, 'rgba(0,0,0,0)');
 vg.addColorStop(0.62, 'rgba(0,0,0,0.28)');
 vg.addColorStop(1, 'rgba(0,0,0,0.78)');
 ctx.fillStyle = vg;
 ctx.fillRect(0, 0, W, H);
 const tg = ctx.createLinearGradient(0, 0, 0, H * 0.26);
 tg.addColorStop(0, 'rgba(0,0,0,0.64)');
 tg.addColorStop(1, 'rgba(0,0,0,0)');
 ctx.fillStyle = tg;
 ctx.fillRect(0, 0, W, H * 0.26);
}

/* ---------------- timeline ---------------- */
const CAP = (t, a, b) => clamp((t - a) / Math.max(0.001, b - a));

function renderFrame(f) {
 f = clamp(f, 0, TOTAL - 1) | 0;
 const t = f / FPS;
 const amp = env(f, 'amp');
 const pulse = env(f, 'pulse');
 const low = env(f, 'low');

 renderer.setClearColor(0x04060d, 1);
 renderer.clear();

 /* camera push-in */
 const push = smooth(0, 70, t);
 camera.position.x = 0.055 * Math.sin(t * 0.27);
 camera.position.y = lerp(1.02, 0.62, push) + 0.055 * Math.sin(t * 0.33);
 camera.position.z = lerp(11.20, 6.95, push) + 0.22 * Math.sin(t * 0.21);
 camera.lookAt(0.02, lerp(1.06, 0.86, push), -6);
 camera.updateMatrixWorld();

 /* stars */
 starMat.uniforms.uTime.value = t;
 starMat.uniforms.uAmp.value = 0.35 + 0.65 * amp;
 starMat.uniforms.uWave.value = 5.4 * smooth(0.00, 4.20, t);
 stars.rotation.z = 0.012 * Math.sin(t * 0.18);
 stars.position.y = 0.05 * Math.sin(t * 0.24);

 /* sun + corona */
 const sunIn = smooth(0.85, 2.70, t);
 const sunOut = 1 - smooth(39.6, 45.2, t);
 sunMat.uniforms.uI.value = sunIn * sunOut * (0.82 + 0.30 * pulse);
 sunMat.uniforms.uPulse.value = pulse;
 sunMat.uniforms.uCore.value = 0.30 + 0.06 * amp;
 sun.scale.setScalar(8.4 + 0.5 * pulse + 0.9 * smooth(33.0, 42.0, t));
 coronaMat.uniforms.uI.value = sunIn * sunOut * (0.85 + 0.3 * amp);
 corona.scale.setScalar(31 + 2.4 * pulse);

 /* photon beam */
 const head = smooth(5.05, 13.90, t);
 beamMat.uniforms.uHead.value = head;
 beamMat.uniforms.uI.value = bump(4.6, 5.8, 15.4, 18.4, t);

 /* ridges */
 const reveal = smooth(40.0, 47.2, t);
 const finale = smooth(50.5, 55.0, t);
 for (let i = 0; i < ridges.length; i++) {
  const r = ridges[i];
  const al = (0.06 + 0.50 * reveal + 0.30 * finale) * (0.72 + 0.38 * pulse) * (0.42 + 0.58 * r.k);
  r.mat.opacity = clamp(al, 0, 0.95);
 }

 /* orb + halo */
 const orbIn = smooth(43.2, 47.6, t);
 const rise = smooth(43.2, 50.5, t);
 const lift = smooth(50.5, 68.0, t);
 orb.position.y = lerp(-1.55, 1.10, rise) + 0.80 * lift;
 orb.position.x = 0.06 * Math.sin(t * 0.4);
 orb.scale.setScalar(3.0 + 0.55 * pulse + 0.55 * lift);
 orbMat.uniforms.uI.value = orbIn * (0.88 + 0.22 * pulse) + 0.10 * finale;
 orbMat.uniforms.uCore.value = 0.16 + 0.05 * amp;
 orbHalo.position.y = orb.position.y - 0.10;
 orbHalo.position.x = orb.position.x;
 orbHalo.scale.setScalar(18 + 2.0 * pulse + 4.0 * lift);
 orbHaloMat.uniforms.uI.value = orbIn * (0.72 + 0.35 * pulse) + 0.45 * finale;

 /* dust */
 dustMat.opacity = 0.10 + 0.44 * smooth(42.0, 50.5, t);
 for (let i = 0; i < dustCount; i++) {
  const sx = dustSeed[i * 3], sy = dustSeed[i * 3 + 1], sz = dustSeed[i * 3 + 2];
  const tt = t * (0.10 + 0.05 * (i % 7) / 7);
  dustPos[i * 3] = sx + Math.sin(tt + i) * 0.22;
  dustPos[i * 3 + 1] = ((sy + tt * (0.16 + 0.05 * (i % 5))) % 11) - 5.2;
  dustPos[i * 3 + 2] = sz;
 }
 dustGeo.attributes.position.needsUpdate = true;

 renderer.render(scene, camera);
 ctx.clearRect(0, 0, W, H);
 ctx.drawImage(glc, 0, 0, W, H);

 drawLimb(t, pulse);
 drawAtmos(t, pulse);
 drawScatter(t, pulse);
 drawRefract(t, pulse);
 drawHUD(t, amp, pulse);
 drawCaptions(t);
 drawEndCard(t);
 drawGrade(f);
}

/* ---------------- fonts + boot ---------------- */
async function loadFont(spec) { try { await document.fonts.load(spec); } catch (e) {} }
async function init() {
 try {
  await Promise.all([
   loadFont('400 96px AltraSerif'),
   loadFont('italic 400 96px AltraSerif'),
   loadFont('400 40px AltraSans'),
   loadFont('500 24px AltraMono')
  ]);
  const r = await fetch('env.json', { cache: 'no-store' });
  ENV = await r.json();
  window.TOTAL = TOTAL;
  window.ready = true;
 } catch (e) {
  window.err = String((e && e.stack) || e);
 }
}
window.renderFrame = renderFrame;
init();
