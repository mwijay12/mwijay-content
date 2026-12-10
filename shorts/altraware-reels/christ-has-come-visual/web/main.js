import * as THREE from './lib/three.module.js';

const W = 1080, H = 1920, FPS = 30, SECS = 75, TOTAL = SECS * FPS;

/* ---------------- math ---------------- */
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (t, a0, a1, b0, b1) => smooth(a0, a1, t) * (1 - smooth(b0, b1, t));
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const c = document.getElementById('c');
const ctx = c.getContext('2d');
const glc = document.getElementById('gl3d');
let ENV = null;
const env = (f, k) => (ENV ? ENV[k][clamp(f | 0, 0, ENV.frames - 1)] : 0);

/* ---------------- renderer ---------------- */
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.setClearColor(0x05060a, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 400);
camera.position.set(0, 0.3, 8.6);

/* ---------------- stars ---------------- */
const STAR_VS = 'attribute float aSize; attribute float aPhase; attribute float aBright; uniform float uTime; uniform float uAmp; uniform float uWave; varying float vB;' +
  'void main(){ float d = length(position.xy) * 0.11; float ig = smoothstep(uWave - 1.4, uWave, d);' +
  ' vB = aBright * (0.62 + 0.38 * sin(uTime * 1.7 + aPhase * 6.2831)) * ig;' +
  ' gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);' +
  ' gl_PointSize = aSize * (0.72 + 0.55 * uAmp); }';
const STAR_FS = 'varying float vB; void main(){ vec2 p = gl_PointCoord * 2.0 - 1.0; float d = dot(p, p); if (d > 1.0) discard;' +
  ' float a = pow(1.0 - d, 1.9); gl_FragColor = vec4(vec3(1.0, 0.95, 0.86) * a * vB * 1.7, a * vB); }';
const starMat = new THREE.ShaderMaterial({
  uniforms: { uTime: { value: 0 }, uAmp: { value: 0.5 }, uWave: { value: 0 } },
  vertexShader: STAR_VS, fragmentShader: STAR_FS,
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
});
const starGeo = new THREE.BufferGeometry();
{
  const N = 1500;
  const pos = new Float32Array(N * 3), sz = new Float32Array(N), ph = new Float32Array(N), br = new Float32Array(N);
  const rnd = mulberry32(11);
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (rnd() - 0.5) * 64;
    pos[i * 3 + 1] = (rnd() - 0.40) * 46 + 4;
    pos[i * 3 + 2] = -8 - Math.pow(rnd(), 1.25) * 60;
    sz[i] = 1.1 + Math.pow(rnd(), 3.0) * 5.0;
    ph[i] = rnd();
    br[i] = 0.30 + Math.pow(rnd(), 1.9) * 1.05;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(sz, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(ph, 1));
  starGeo.setAttribute('aBright', new THREE.BufferAttribute(br, 1));
}
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

/* ---------------- orb ---------------- */
const ORB_VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
const orbMat = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(0xffd39a) }, uI: { value: 1 }, uCore: { value: 0.16 } },
  vertexShader: ORB_VS,
  fragmentShader: 'varying vec2 vUv; uniform vec3 uColor; uniform float uI; uniform float uCore;' +
    'void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p);' +
    ' float core = smoothstep(1.0, uCore, d); float halo = pow(max(0.0, 1.0 - d), 3.0);' +
    ' float a = core * 0.95 + halo * 0.55; gl_FragColor = vec4(uColor * (1.05 + 0.45 * core), a * uI); }',
  transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const orb = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), orbMat);
orb.scale.set(3.9, 3.9, 1);
scene.add(orb);

const haloMat = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(0xffb673) }, uI: { value: 0.6 } },
  vertexShader: ORB_VS,
  fragmentShader: 'varying vec2 vUv; uniform vec3 uColor; uniform float uI;' +
    'void main(){ vec2 p = vUv * 2.0 - 1.0; float d = length(p); float a = pow(max(0.0, 1.0 - d), 2.0);' +
    ' gl_FragColor = vec4(uColor, a * uI * 0.5); }',
  transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), haloMat);
halo.scale.set(21, 21, 1);
scene.add(halo);

/* horizon glow bar */
const hgMat = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(0xff9c55) }, uI: { value: 0.4 } },
  vertexShader: ORB_VS,
  fragmentShader: 'varying vec2 vUv; uniform vec3 uColor; uniform float uI;' +
    'void main(){ vec2 p = vUv * 2.0 - 1.0;' +
    ' float a = pow(max(0.0, 1.0 - abs(p.y)), 3.2) * pow(max(0.0, 1.0 - abs(p.x) * 0.92), 0.85);' +
    ' gl_FragColor = vec4(uColor, a * uI); }',
  transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending
});
const horizon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), hgMat);
horizon.scale.set(34, 5.4, 1);
scene.add(horizon);

/* ---------------- light shafts ---------------- */
function shaftTexture() {
  const Wt = 128, Ht = 512;
  const g = document.createElement('canvas'); g.width = Wt; g.height = Ht;
  const gx = g.getContext('2d');
  const img = gx.createImageData(Wt, Ht);
  for (let y = 0; y < Ht; y++) {
    const v = y / (Ht - 1);
    const along = Math.pow(1.0 - v, 1.7) * smooth(0, 0.10, v);
    for (let x = 0; x < Wt; x++) {
      const u = x / (Wt - 1);
      const across = Math.pow(Math.sin(Math.PI * u), 1.5);
      const a = along * across;
      const i = (y * Wt + x) * 4;
      img.data[i] = 255; img.data[i + 1] = 224; img.data[i + 2] = 184; img.data[i + 3] = Math.round(a * 255);
    }
  }
  gx.putImageData(img, 0, 0);
  gx.putImageData(img, 0, 0);
 const t = new THREE.CanvasTexture(g);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}
const shaftTex = shaftTexture();
const shafts = new THREE.Group();
const beamGeo = new THREE.PlaneGeometry(1, 1);
beamGeo.translate(0, 0.5, 0);
{
  const rnd = mulberry32(77);
  for (let i = 0; i < 22; i++) {
    const m = new THREE.MeshBasicMaterial({
      map: shaftTex, transparent: true, depthWrite: false, depthTest: true,
      blending: THREE.AdditiveBlending, opacity: 0.1, side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(beamGeo, m);
    mesh.userData.ang = (i / 22) * Math.PI * 2 + (rnd() - 0.5) * 0.5;
    mesh.userData.w = 1.6 + rnd() * 2.8;
    mesh.userData.len = 9 + rnd() * 11;
    mesh.userData.k = 0.45 + rnd() * 0.75;
    mesh.userData.ph = rnd() * 6.283;
    shafts.add(mesh);
  }
}
scene.add(shafts);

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
    const g = Math.exp(-Math.pow((u - 0.5) / 0.085, 2));
    const notch = (dip || 0) * amp * g;
    const grit = Math.sin(u * 6.283 * freq * 61.7 + ph[3]) * 0.012 * rough;
    pts.push([lerp(xMin, xMax, u), baseY + amp * (0.18 + 0.82 * peak) - notch + grit]);
  }
  return pts;
}
function ridgeMesh(pts, color, z) {
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], -16);
  for (const p of pts) shape.lineTo(p[0], p[1]);
  shape.lineTo(pts[pts.length - 1][0], -16);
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
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
    vertexColors: true, color: color, transparent: true, opacity: 0.4,
    blending: THREE.AdditiveBlending, depthWrite: false
  }));
  m.position.z = z + 0.02;
  return m;
}
const ridges = [];
{
  const defs = [
    { seed: 5, xMin: -40, xMax: 40, n: 340, baseY: -3.30, amp: 2.10, freq: 2.05, z: -30, color: 0x252c42, rim: 0x86683f, thick: 0.18, rough: 1.9, dip: 0.16, name: 'far' },
    { seed: 9, xMin: -30, xMax: 30, n: 320, baseY: -4.75, amp: 1.75, freq: 2.6, z: -18, color: 0x131828, rim: 0x9d7743, thick: 0.14, rough: 1.5, dip: 0.10, name: 'mid' },
    { seed: 17, xMin: -24, xMax: 24, n: 280, baseY: -6.20, amp: 1.70, freq: 2.9, z: -10, color: 0x05060b, rim: 0xdca45a, thick: 0.10, rough: 0.7, dip: 0.05, name: 'near' }
  ];
  for (const d of defs) {
    const pts = ridgePts(d.seed, d.xMin, d.xMax, d.n, d.baseY, d.amp, d.freq, d.rough, d.dip);
    const body = ridgeMesh(pts, d.color, d.z);
    const rim = rimMesh(pts, new THREE.Color(d.rim), d.z, d.thick);
    scene.add(body); scene.add(rim);
    ridges.push({ body: body, rim: rim, mat: rim.material, name: d.name });
  }
}

/* ---------------- veils ---------------- */
function cloudTexture(seed) {
  const S = 512;
  const g = document.createElement('canvas'); g.width = S; g.height = S;
  const gx = g.getContext('2d');
  gx.fillStyle = '#000'; gx.fillRect(0, 0, S, S);
  const rnd = mulberry32(seed);
  for (let i = 0; i < 90; i++) {
    const x = rnd() * S, y = rnd() * S, r = 40 + rnd() * 190;
    const grd = gx.createRadialGradient(x, y, 0, x, y, r);
    const a = 0.05 + rnd() * 0.13;
    grd.addColorStop(0, 'rgba(255,232,200,' + a.toFixed(3) + ')');
    grd.addColorStop(1, 'rgba(255,232,200,0)');
    gx.fillStyle = grd;
    gx.beginPath(); gx.arc(x, y, r, 0, 6.2832); gx.fill();
  }
 const im2 = gx.getImageData(0, 0, S, S);
 for (let y = 0; y < S; y++) {
 for (let x = 0; x < S; x++) {
 const u = x / (S - 1) - 0.5, v = y / (S - 1) - 0.5;
 const rr = Math.sqrt(u * u + v * v) * 2.0;
 const mm = Math.pow(Math.max(0, 1 - rr), 1.6);
 const ii = (y * S + x) * 4 + 3;
 im2.data[ii] = im2.data[ii] * mm;
 }
 }
 gx.putImageData(im2, 0, 0);
  const t = new THREE.CanvasTexture(g);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const veils = [];
{
  const tex = cloudTexture(3);
  const defs = [{ z: -34, y: 3.0, s: 76, o: 0.10 }, { z: -22, y: 0.2, s: 56, o: 0.07 }, { z: -13, y: 3.4, s: 42, o: 0.05 }];
  for (const d of defs) {
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: d.o, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(d.s, d.s), m);
    mesh.position.set(0, d.y, d.z);
    mesh.userData.o = d.o;
    veils.push(mesh);
    scene.add(mesh);
  }
}

/* ---------------- dust ---------------- */
const dustCount = 420;
const dustPos = new Float32Array(dustCount * 3);
const dustSeed = new Float32Array(dustCount * 3);
{
  const rnd = mulberry32(41);
  for (let i = 0; i < dustCount; i++) {
    dustSeed[i * 3] = (rnd() - 0.5) * 9;
    dustSeed[i * 3 + 1] = rnd() * 9;
    dustSeed[i * 3 + 2] = -1 - rnd() * 7;
  }
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
function dustTexture() {
  const S = 64;
  const g = document.createElement('canvas'); g.width = g.height = S;
  const gx = g.getContext('2d');
  const grd = gx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  grd.addColorStop(0, 'rgba(255,236,205,1)');
  grd.addColorStop(0.45, 'rgba(255,214,160,0.5)');
  grd.addColorStop(1, 'rgba(255,200,140,0)');
  gx.fillStyle = grd; gx.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(g);
}
const dustMat = new THREE.PointsMaterial({
  size: 0.06, map: dustTexture(), transparent: true, depthWrite: false,
  blending: THREE.AdditiveBlending, opacity: 0.55, color: 0xffe0b5
});
const dust = new THREE.Points(dustGeo, dustMat);
scene.add(dust);

/* ---------------- birds ---------------- */
const birds = [];
{
  const S = 128;
  const g = document.createElement('canvas'); g.width = g.height = S;
  const gx = g.getContext('2d');
  gx.strokeStyle = 'rgba(8,8,12,1)';
  gx.lineWidth = 11; gx.lineCap = 'round';
  gx.beginPath(); gx.moveTo(16, 50); gx.quadraticCurveTo(44, 80, 64, 60); gx.quadraticCurveTo(84, 80, 112, 50); gx.stroke();
  const tex = new THREE.CanvasTexture(g);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false });
    const s = new THREE.Sprite(m);
    s.userData = { i: i, ox: (i % 3) * 0.42, oy: i * 0.17, sp: 0.7 + (i % 4) * 0.12 };
    s.scale.set(0.42, 0.30, 1);
    scene.add(s);
    birds.push(s);
  }
}

/* ---------------- type ---------------- */
const LINES = [
  { a: 0.75, b: 5.9, text: 'Christ has come.', size: 88, y: 0.352 },
  { a: 12.6, b: 18.4, text: 'Into the dark.', size: 80, y: 0.340 },
  { a: 20.6, b: 26.4, text: 'Into the dust.', size: 80, y: 0.340 },
  { a: 29.4, b: 34.9, text: 'Mercy, with a name.', size: 74, y: 0.330 },
  { a: 43.8, b: 50.2, text: 'Hope, with a face.', size: 78, y: 0.322 },
  { a: 55.4, b: 59.3, text: 'Forever, near.', size: 70, y: 0.352 },
  { a: 60.5, b: 62.9, text: 'The night gave way.', size: 54, y: 0.400 }
];
function scrim(y, alpha) {
  const g = ctx.createRadialGradient(W / 2, y, 0, W / 2, y, 640);
  g.addColorStop(0, 'rgba(3,4,9,' + (0.52 * alpha).toFixed(3) + ')');
  g.addColorStop(0.55, 'rgba(3,4,9,' + (0.30 * alpha).toFixed(3) + ')');
  g.addColorStop(1, 'rgba(3,4,9,0)');
  ctx.fillStyle = g;
  ctx.save();
  ctx.translate(W / 2, y);
  ctx.scale(1, 0.42);
  ctx.beginPath(); ctx.arc(0, 0, 640, 0, 6.2832); ctx.fill();
  ctx.restore();
}
function drawLines(t) {
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const L of LINES) {
    if (t < L.a - 0.02 || t > L.b + 0.05) continue;
    const lt = t - L.a, d = L.b - L.a;
    const inA = smooth(0, 0.75, lt);
    const outA = 1 - smooth(d - 0.85, d, lt);
    const al = inA * outA;
    if (al <= 0.002) continue;
    const yy = H * L.y + (1 - inA) * 14;
    ctx.save();
    ctx.globalAlpha = 1;
    scrim(yy, al * 0.9);
    ctx.globalAlpha = al;
    ctx.translate(W / 2, yy);
    ctx.font = 'italic 400 ' + L.size + 'px AltraSerif, serif';
    ctx.shadowColor = 'rgba(255,196,120,0.34)';
    ctx.shadowBlur = 26;
    ctx.fillStyle = '#fffdf7';
    ctx.fillText(L.text, 0, 0);
    ctx.restore();
  }
}
function drawTitleCard(t) {
  const a0 = 65.1;
  if (t < a0) return;
  const lt = t - a0;
  const up = smooth(0, 1.4, lt);
  const cardA = up * (1 - smooth(73.8, 74.85, t));
  if (cardA <= 0.002) return;
  const cy = H * 0.330 + (1 - up) * 24;

  ctx.save();
  ctx.globalAlpha = 1;
  const sg = ctx.createRadialGradient(W / 2, cy + 30, 0, W / 2, cy + 30, 560);
  sg.addColorStop(0, 'rgba(3,4,9,0.62)');
  sg.addColorStop(0.6, 'rgba(3,4,9,0.40)');
  sg.addColorStop(1, 'rgba(3,4,9,0)');
  ctx.fillStyle = sg;
  ctx.save();
  ctx.translate(W / 2, cy + 30); ctx.scale(1, 0.62);
  ctx.beginPath(); ctx.arc(0, 0, 560, 0, 6.2832); ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.globalAlpha = cardA * smooth(0.55, 1.7, lt) * 0.95;
  ctx.font = '500 24px AltraMono, monospace';
  ctx.fillStyle = 'rgba(244,220,178,0.92)';
  ctx.fillText('M E R C Y   ·   T R E B L O', W / 2, cy - 112);

  ctx.globalAlpha = cardA;
  ctx.font = '400 92px AltraSerif, serif';
  ctx.shadowColor = 'rgba(255,198,124,0.42)';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#fffdf7';
  ctx.fillText('Christ has come', W / 2, cy + 4);
  ctx.shadowBlur = 0;

  const rw = 300 * smooth(0.35, 2.0, lt);
  if (rw > 1) {
    ctx.globalAlpha = cardA * 0.8;
    ctx.strokeStyle = 'rgba(240,196,132,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W / 2 - rw / 2, cy + 90); ctx.lineTo(W / 2 + rw / 2, cy + 90); ctx.stroke();
  }

  ctx.globalAlpha = cardA * smooth(1.0, 2.4, lt) * 0.9;
  ctx.font = '400 26px AltraSans, sans-serif';
  ctx.fillStyle = 'rgba(250,243,230,0.9)';
  ctx.fillText('the single, sung like a promise', W / 2, cy + 144);

  ctx.globalAlpha = cardA * smooth(2.2, 3.4, lt) * 0.42;
  ctx.font = '500 15px AltraMono, monospace';
  ctx.fillStyle = 'rgba(232,220,198,0.95)';
  ctx.fillText('A L T R A W A R E', W / 2, H * 0.915);
  ctx.restore();
}

/* ---------------- grain ---------------- */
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
  return g;
}
const grains = [grainTile(101, 192), grainTile(202, 192), grainTile(303, 192), grainTile(404, 192)];

function drawGrade(f) {
  const g = grains[f % grains.length];
  ctx.save();
  ctx.globalCompositeOperation = 'overlay';
  ctx.globalAlpha = 0.17;
  const sc = 6.2;
  const ox = ((f * 37) % 100) - 50, oy = ((f * 61) % 100) - 50;
  for (let y = -1; y < H / (192 * sc) + 1; y++) {
    for (let x = -1; x < W / (192 * sc) + 1; x++) {
      ctx.drawImage(g, x * 192 * sc + ox, y * 192 * sc + oy, 192 * sc, 192 * sc);
    }
  }
  ctx.restore();

  const vg = ctx.createRadialGradient(W / 2, H * 0.44, H * 0.16, W / 2, H * 0.46, H * 0.72);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(0.62, 'rgba(0,0,0,0.24)');
  vg.addColorStop(1, 'rgba(0,0,0,0.74)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);

  const tg = ctx.createLinearGradient(0, 0, 0, H * 0.30);
  tg.addColorStop(0, 'rgba(0,0,0,0.58)');
  tg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = tg;
  ctx.fillRect(0, 0, W, H * 0.30);
}

/* ---------------- frame ---------------- */
function renderFrame(f) {
  f = clamp(f, 0, TOTAL - 1) | 0;
  const t = f / FPS;
  const amp = env(f, 'amp');
  const pulse = env(f, 'pulse');

  const intro = smooth(0.0, 1.15, t);
  const starsOn = smooth(1.9, 7.4, t);
  const dipA = 1 - 0.45 * bump(t, 33.9, 34.6, 35.0, 35.9);
  const dipB = 1 - 0.36 * bump(t, 59.7, 60.2, 61.3, 62.2);
  const bloom = smooth(61.9, 65.0, t);
  const endFade = 1 - smooth(74.45, 74.98, t);
  const level = intro * dipA * dipB * endFade;

  const bob = Math.sin(t * 0.31) * 0.03;
  const camZ = lerp(9.0, 7.05, smooth(0.6, 72.0, t)) - bloom * 0.25;
  camera.position.set(0.16 * Math.sin(t * 0.21), 0.32 + bob, camZ);
  camera.lookAt(0.03 * Math.sin(t * 0.14), 0.72 + 0.04 * Math.sin(t * 0.17), -8);

  const orbY = lerp(4.15, 5.55, smooth(0, 74, t)) + bloom * 0.25 + 0.05 * Math.sin(t * 0.7);
  const orbX = 0.10 * Math.sin(t * 0.16);
  orb.position.set(orbX, orbY, -34);
  halo.position.set(orbX, orbY - 0.2, -34.5);
  horizon.position.set(orbX, orbY - 1.2, -33.9);
  const titleDim = 1 - 0.55 * smooth(64.6, 66.4, t);
  orbMat.uniforms.uI.value = level * (0.45 + 0.55 * amp + 0.7 * bloom) * titleDim;
  haloMat.uniforms.uI.value = level * (0.34 + 0.42 * amp + 0.85 * bloom) * titleDim;
  hgMat.uniforms.uI.value = level * (0.16 + 0.20 * amp + 0.5 * bloom) * titleDim;

  shafts.position.set(orbX, orbY, -33.9);
  shafts.children.forEach((m, i) => {
    const d = m.userData;
    m.rotation.z = d.ang - Math.PI / 2 + t * 0.010 * d.k;
    const len = d.len * (0.85 + 0.28 * bloom) * (0.95 + 0.1 * Math.sin(t * 0.5 + d.ph));
    m.scale.set(d.w * (0.8 + 0.55 * bloom), len, 1);
    m.material.opacity = level * d.k * (0.012 + 0.055 * pulse + 0.05 * bloom);
  });

  starMat.uniforms.uTime.value = t;
  starMat.uniforms.uAmp.value = amp;
  starMat.uniforms.uWave.value = lerp(0.0, 9.0, smooth(2.0, 7.2, t));
  stars.rotation.z = Math.sin(t * 0.02) * 0.02;
  stars.position.x = -Math.sin(t * 0.05) * 0.6;
  starMat.opacity = level * (0.12 + 0.88 * starsOn);

  for (let i = 0; i < veils.length; i++) {
    const v = veils[i];
    v.material.map.offset.x = 0.005 * t * (0.6 + i * 0.4);
    v.material.map.offset.y = 0.0018 * t;
    v.material.opacity = v.userData.o * level * (0.35 + 0.85 * amp) * (0.65 + 0.55 * bloom);
    v.rotation.z = Math.sin(t * 0.03 + i) * 0.02;
  }

  for (let i = 0; i < ridges.length; i++) {
    const L = ridges[i];
    const depth = 0.45 + i * 0.32;
    L.mat.opacity = level * (0.10 + 0.50 * pulse * depth + 0.55 * bloom * depth);
  }

  for (let i = 0; i < dustCount; i++) {
    const sx = dustSeed[i * 3], sy = dustSeed[i * 3 + 1], sz = dustSeed[i * 3 + 2];
    const rise = (t * (0.14 + 0.10 * (i % 7) / 7) + sy) % 9;
    dustPos[i * 3] = sx + 0.22 * Math.sin(t * 0.5 + i) + 0.05 * Math.sin(t * 1.7 + i * 2.1);
    dustPos[i * 3 + 1] = -1.2 + rise;
    dustPos[i * 3 + 2] = sz;
  }
  dustGeo.attributes.position.needsUpdate = true;
  dustMat.opacity = level * (0.16 + 0.5 * amp) * (0.6 + 0.6 * bloom);

  const bp = clamp((t - 23.6) / 9.8, -0.2, 1.2);
  for (let i = 0; i < birds.length; i++) {
    const b = birds[i];
    const d = b.userData;
    const x = lerp(-4.6, 4.6, bp) - d.ox;
    const y = 1.95 + d.oy + 0.10 * Math.sin(t * 1.4 + i);
    b.position.set(x, y, -14 - i * 0.22);
    const edge = smooth(0, 0.12, bp) * (1 - smooth(0.86, 1.05, bp));
    b.material.opacity = level * edge * 0.9;
    const flap = 0.55 + 0.45 * Math.sin(t * 7.5 + i * 1.3);
    b.scale.set(0.42 * (0.85 + 0.25 * flap), 0.30 * flap, 1);
  }

  renderer.render(scene, camera);

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, W, H);
  ctx.drawImage(glc, 0, 0, W, H);

  drawGrade(f);
  drawLines(t);
  drawTitleCard(t);

  if (level < 0.999) {
    ctx.fillStyle = 'rgba(3,3,6,' + (1 - level).toFixed(4) + ')';
    ctx.fillRect(0, 0, W, H);
  }
}

async function init() {
  const res = await fetch('./env.json');
  ENV = await res.json();
  await document.fonts.ready;
  await Promise.all([
    document.fonts.load('italic 400 88px AltraSerif'),
    document.fonts.load('400 92px AltraSerif'),
    document.fonts.load('400 26px AltraSans'),
    document.fonts.load('500 24px AltraMono')
  ]);
  renderFrame(0);
  window.renderFrame = renderFrame;
  window.TOTAL = TOTAL;
 window.ready = true;
}
init().catch((e) => { window.err = String(e); });
