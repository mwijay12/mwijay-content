import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, worldAt, noellyneAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

const grad = (() => {
  const d = new Uint8Array([108, 108, 108, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });

function makeGridTex(bg = '#06142b', line = 'rgba(56,189,248,0.18)', major = 'rgba(56,189,248,0.38)') {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = line; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.strokeStyle = major; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  return tex;
}

function makeLedgerTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#fdf6e3'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#93c5fd'; g.lineWidth = 3;
  for (let y = 55; y < 380; y += 36) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = '#f87171'; g.lineWidth = 4; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 384); g.stroke();
  g.fillStyle = '#1e293b'; g.font = '900 32px sans-serif'; g.fillText('DAFTARI LA MAUZO ???', 82, 42);
  g.fillStyle = '#dc2626'; g.font = '700 26px Consolas, monospace';
  g.fillText('Chai ....... 1500??', 82, 118);
  g.fillText('M-Pesa ..... ?????', 82, 190);
  g.fillText('STOO ....... IMEPOTEA!', 82, 262);
  g.fillText('JUMLA: HAIJULIKANI X', 82, 336);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

function makeProductScreenTex(kind) {
  const c = document.createElement('canvas'); c.width = 640; c.height = 460;
  const g = c.getContext('2d');
  g.fillStyle = '#0b1325'; g.fillRect(0, 0, 640, 460);
  if (kind === 'faida') {
    g.fillStyle = '#14223d'; g.fillRect(0, 0, 640, 74);
    g.fillStyle = '#38bdf8'; g.font = '900 34px Arial Black, sans-serif'; g.fillText('FAIDA POS', 26, 48);
    g.fillStyle = '#10b981'; g.font = '700 22px Consolas, monospace'; g.fillText('OFFLINE-FIRST • M-PESA', 290, 46);
    g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(26, 98, 280, 210, 18); g.fill();
    g.fillStyle = '#f8fafc'; g.font = '700 24px sans-serif';
    g.fillText('Mauzo ya Leo', 48, 144);
    g.fillStyle = '#fbbf24'; g.font = '900 42px Arial Black, sans-serif';
    g.fillText('TSh 1.45M', 48, 206);
    g.fillStyle = '#34d399'; g.font = '700 22px Consolas, monospace';
    g.fillText('+24% vs Jana', 48, 260);
    g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(330, 98, 284, 210, 18); g.fill();
    g.fillStyle = '#94a3b8'; g.font = '700 22px sans-serif'; g.fillText('Stoo & Risiti', 352, 144);
    g.fillStyle = '#38bdf8'; g.font = '700 24px Consolas, monospace';
    g.fillText('• M-Pesa Auto-Check', 350, 194);
    g.fillText('• Stock Alerts', 350, 236);
    g.fillText('• WhatsApp Report', 350, 278);
    g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(26, 336, 588, 92, 20); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 36px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('HATA BILA INTERNET!', 320, 396);
  } else if (kind === 'systems') {
    g.fillStyle = '#1c183b'; g.fillRect(0, 0, 640, 74);
    g.fillStyle = '#a78bfa'; g.font = '900 32px Arial Black, sans-serif'; g.fillText('MIFUMO YA BIASHARA', 26, 48);
    const cards_ = [
      ['CARETRACK', 'Kliniki & Afya', '#38bdf8', 26],
      ['STOO & MAUZO', 'Inventory Live', '#10b981', 226],
      ['AUTOMATION', 'AI + WhatsApp', '#fbbf24', 426],
    ];
    for (const [t1, t2, col, x] of cards_) {
      g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(x, 108, 186, 220, 18); g.fill();
      g.strokeStyle = col; g.lineWidth = 5; g.stroke();
      g.fillStyle = col; g.font = '900 22px Arial Black, sans-serif'; g.fillText(t1, x + 16, 170);
      g.fillStyle = '#e2e8f0'; g.font = '700 21px sans-serif'; g.fillText(t2, x + 16, 232);
    }
    g.fillStyle = '#6366f1'; g.beginPath(); g.roundRect(26, 354, 588, 78, 18); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 32px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('IMARA • SALAMA • HARAKA', 320, 405);
  } else {
    g.fillStyle = '#14253d'; g.fillRect(0, 0, 640, 68);
    g.fillStyle = '#38bdf8'; g.font = '700 24px Consolas, monospace'; g.fillText('https://altra.tanzaniareach.com', 28, 43);
    g.fillStyle = '#ffffff'; g.font = '900 44px Arial Black, sans-serif'; g.fillText('TOVUTI ZA KISASA', 34, 150);
    g.fillStyle = '#fbbf24'; g.font = '700 28px sans-serif'; g.fillText('Zinazobadilisha wageni kuwa wateja.', 34, 202);
    g.fillStyle = '#0f2942'; g.beginPath(); g.roundRect(34, 240, 572, 100, 18); g.fill();
    g.strokeStyle = '#38bdf8'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#e0f2fe'; g.font = '700 25px Consolas, monospace';
    g.fillText('Fast Mobile UX • SEO • WhatsApp CTA', 62, 300);
    g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(34, 362, 360, 68, 16); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 28px Arial Black, sans-serif'; g.fillText('BUILT IN TANZANIA ->', 62, 406);
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}

const M = {
  wallWarm: toon({ color: '#f4e7d3' }),
  wallStripe: toon({ color: '#e07a5f' }),
  woodCounter: toon({ color: '#8d5524' }),
  woodTop: toon({ color: '#c68b59' }),
  shelfWood: toon({ color: '#6b4226' }),
  floorTile: toon({ color: '#2b3a4a' }),
  ledgerCover: toon({ color: '#991b1b' }),
  ledgerPage: new THREE.MeshBasicMaterial({ map: makeLedgerTex() }),
  tabletDark: toon({ color: '#1e293b' }),
  tabletRim: toon({ color: '#38bdf8' }),
  screenFaida: new THREE.MeshBasicMaterial({ map: makeProductScreenTex('faida') }),
  screenSystems: new THREE.MeshBasicMaterial({ map: makeProductScreenTex('systems') }),
  screenWeb: new THREE.MeshBasicMaterial({ map: makeProductScreenTex('web') }),
  studioFloor: new THREE.MeshBasicMaterial({ map: makeGridTex(), fog: true }),
  lampGlow: new THREE.MeshBasicMaterial({ color: '#fef08a' }),
};

// ---------- ink / normal-depth contract ----------
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});

const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = opts.cast ?? true;
  m.receiveShadow = opts.recv ?? true;
  if (opts.ndSkip) m.userData.ndSkip = true;
  parent.add(m);
  return m;
};

// ---------- sky & lights ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 24, 12), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor; varying vec3 vP; void main(){ float h = clamp(vP.y*0.5+0.5, 0., 1.); gl_FragColor = vec4(mix(hor, top, pow(h, .75)), 1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1.25); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 25, 180);

// ============================================================================
// WORLD A: 3D DAR ES SALAAM DUKA WITH MESSY PAPER LEDGER (Problem Beats!)
// ============================================================================
const dukaGroup = new THREE.Group();
scene.add(dukaGroup);
{
  add(new THREE.BoxGeometry(10, 5.2, 0.25), M.wallWarm, 0, 2.6, -2.8, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(10, 1.35, 0.28), M.wallStripe, 0, 0.68, -2.76, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.2, 8), M.wallWarm, -4.4, 2.6, 0.5, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.2, 8), M.wallWarm, 4.4, 2.6, 0.5, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(12, 0.2, 12), M.floorTile, 0, -0.1, 0, dukaGroup, { cast: false });

  const itemCols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f77f00', '#8338ec'];
  const r = P.rng(88);
  for (const sy of [1.55, 2.35, 3.15]) {
    add(new THREE.BoxGeometry(6.2, 0.10, 0.55), M.shelfWood, 0, sy, -2.35, dukaGroup);
    for (let x = -2.6; x <= 2.6; x += 0.52) {
      const h = 0.34 + r() * 0.24, w = 0.22 + r() * 0.14;
      const col = itemCols[Math.floor(r() * itemCols.length)];
      add(r() > 0.45 ? new THREE.BoxGeometry(w, h, 0.24) : new THREE.CylinderGeometry(0.09, 0.09, h, 10), toon({ color: col }), x, sy + 0.05 + h / 2, -2.32, dukaGroup);
    }
  }
  add(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), M.tabletDark, -1.2, 4.1, -0.6, dukaGroup);
  add(new THREE.ConeGeometry(0.36, 0.26, 16), M.wallStripe, -1.2, 3.35, -0.6, dukaGroup);
  add(new THREE.SphereGeometry(0.11, 12, 10), M.lampGlow, -1.2, 3.22, -0.6, dukaGroup, { cast: false, ndSkip: true });

  // Wooden counter + Messy Paper Sales Ledger (DAFTARI LA MAUZO ???) on counter left!
  add(new THREE.BoxGeometry(5.6, 1.05, 0.85), M.woodCounter, 0, 0.52, 0.55, dukaGroup);
  add(new THREE.BoxGeometry(5.85, 0.12, 1.02), M.woodTop, 0, 1.08, 0.55, dukaGroup);

  const ledgerG = new THREE.Group();
  ledgerG.position.set(-0.78, 1.19, 0.62);
  ledgerG.rotation.set(0.28, 0.32, -0.06);
  dukaGroup.add(ledgerG);
  add(new THREE.BoxGeometry(0.84, 0.07, 0.62), M.ledgerCover, 0, 0, 0, ledgerG);
  const pg = add(new THREE.PlaneGeometry(0.76, 0.54), M.ledgerPage, 0, 0.04, 0, ledgerG, { cast: false, ndSkip: true });
  pg.rotation.x = -Math.PI / 2;
  dukaGroup.userData.ledgerG = ledgerG;
}

// ============================================================================
// WORLD B: ALTRAWARE TECHNOLOGY 3D HOLOGRAPHIC STUDIO + FLOATING 3D SCREENS!
// ============================================================================
const techGroup = new THREE.Group();
scene.add(techGroup);
{
  const fl = add(new THREE.PlaneGeometry(80, 80), M.studioFloor, 0, 0.0, 0, techGroup, { cast: false, recv: false, ndSkip: true });
  fl.rotation.x = -Math.PI / 2;
  for (const r_ of [1.8, 3.1, 4.6]) {
    const ring = add(new THREE.RingGeometry(r_ - 0.03, r_, 64), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.40, side: THREE.DoubleSide }), 0, 0.03, 0, techGroup, { cast: false, recv: false, ndSkip: true });
    ring.rotation.x = -Math.PI / 2;
  }
  // Sleek glowing modern presenter podium desk in front of Noellyne
  add(new THREE.BoxGeometry(3.8, 0.95, 0.68), toon({ color: '#0f203d' }), 0, 0.48, 0.58, techGroup);
  add(new THREE.BoxGeometry(3.92, 0.07, 0.78), toon({ color: '#38bdf8' }), 0, 0.98, 0.58, techGroup);
  add(new THREE.BoxGeometry(3.6, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: '#38bdf8' }), 0, 0.72, 0.94, techGroup, { cast: false, ndSkip: true });
}

// Floating 3D Showcase Tablet (swaps cleanly between Faida POS, Business Systems, and Modern Websites!)
const holoTablet = new THREE.Group();
holoTablet.position.set(-0.55, 2.28, 0.35);
techGroup.add(holoTablet);
add(new THREE.BoxGeometry(1.78, 1.28, 0.09), M.tabletDark, 0, 0, 0, holoTablet);
add(new THREE.BoxGeometry(1.85, 1.35, 0.05), M.tabletRim, 0, 0, -0.02, holoTablet);
const holoScreen = add(new THREE.PlaneGeometry(1.66, 1.18), M.screenFaida, 0, 0, 0.055, holoTablet, { cast: false, ndSkip: true });
holoTablet.visible = false;

// ============================================================================
// UPGRADED REAL NOELLYNE 3D HOST (7 POSES + ANIMATED ARMS + SMOOTH LIP SYNC!)
// ============================================================================
const noelCanvas = document.createElement('canvas');
noelCanvas.width = 939; noelCanvas.height = 1136;
const noelCtx = noelCanvas.getContext('2d');
const noelTex = new THREE.CanvasTexture(noelCanvas);
noelTex.colorSpace = THREE.SRGBColorSpace;
noelTex.anisotropy = 4;

const noelGeo = new THREE.PlaneGeometry(1.58, 1.58 * (1136 / 939));
noelGeo.translate(0, (1.58 * (1136 / 939)) / 2, 0);
const noelMat = new THREE.MeshBasicMaterial({ map: noelTex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, fog: false });
const noelMesh = new THREE.Mesh(noelGeo, noelMat);
noelMesh.userData.nd = cardNd(noelTex);
noelMesh.castShadow = true;
noelMesh.renderOrder = 4;
scene.add(noelMesh);

let NOEL_RIG = null;
let LIPSYNC = null;
const NOEL_IMGS = {};
let lastNoelKey = '';

async function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

async function initAssets() {
  const [rigResp, lsResp] = await Promise.all([
    fetch('./assets/noellyne/host-rig.json'),
    fetch('./lipsync.json'),
  ]);
  NOEL_RIG = await rigResp.json();
  LIPSYNC = await lsResp.json();
  window.LIPSYNC = LIPSYNC;

  const poses = ['wave', 'point', 'desk', 'phone', 'ok', 'cheer', 'thumbsup'];
  const jobs = [];
  for (const p of poses) {
    const pd = NOEL_RIG.poses[p];
    const files = [pd.base.file, pd.lids.file, pd.ai.closed.file, pd.ai.mid.file, pd.ai.open.file];
    if (pd.hand && pd.hand.file) files.push(pd.hand.file);
    for (const fn of files) {
      if (!NOEL_IMGS[fn]) {
        jobs.push(loadImage(`./assets/noellyne/${fn}`).then((img) => { NOEL_IMGS[fn] = img; }));
      }
    }
  }
  await Promise.all(jobs);
}

function drawNoellyne(state) {
  if (!state || !state.visible) { noelMesh.visible = false; return; }
  noelMesh.visible = true;
  noelMesh.position.set(state.x, state.y, state.z);
  const sx = (state.sx || 1.0) * (state.s || 1.0);
  const sy = (state.sy || 1.0) * (state.s || 1.0);
  noelMesh.scale.set(sx, sy, state.s || 1.0);
  noelMesh.rotation.set(0, Math.atan2(camera.position.x - state.x, camera.position.z - state.z) + (state.yaw || 0), state.roll || 0);

  const armDeg = Math.round((state.armDeg || 0) * 2) / 2;
  const key = `${state.pose}_${state.mouth}_${state.blink ? 1 : 0}_${armDeg}`;
  if (key === lastNoelKey) return;
  lastNoelKey = key;

  const pd = NOEL_RIG.poses[state.pose] || NOEL_RIG.poses.desk;
  noelCtx.clearRect(0, 0, 939, 1136);
  noelCtx.drawImage(NOEL_IMGS[pd.base.file], 0, 0);

  // REAL ANIMATED ROTATING HAND (for layered poses 'wave' and 'point'!)
  if (pd.hand && pd.hand.file && NOEL_IMGS[pd.hand.file]) {
    const h = pd.hand;
    const px = h.x + h.pivot[0];
    const py = h.y + h.pivot[1];
    noelCtx.save();
    noelCtx.translate(px, py);
    noelCtx.rotate((armDeg * Math.PI) / 180);
    noelCtx.drawImage(NOEL_IMGS[h.file], -h.pivot[0], -h.pivot[1]);
    noelCtx.restore();
  }

  // Real audio-measured lip-sync mouth patch
  const mp = pd.ai[state.mouth || 'closed'];
  if (mp && NOEL_IMGS[mp.file]) {
    noelCtx.drawImage(NOEL_IMGS[mp.file], mp.cx - mp.w / 2, mp.cy - mp.h / 2, mp.w, mp.h);
  }
  // Natural blink overlay
  if (state.blink && NOEL_IMGS[pd.lids.file]) {
    noelCtx.drawImage(NOEL_IMGS[pd.lids.file], pd.lids.x, pd.lids.y);
  }
  noelTex.needsUpdate = true;
}

// ---------- HUD / Editorial Overlay Cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
class Card {
  constructor() {
    this.c = document.createElement('canvas'); this.c.width = CW; this.c.height = CH;
    this.g = this.c.getContext('2d');
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t);
    this.mesh.renderOrder = 6;
    scene.add(this.mesh); this.key = ''; this.mesh.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    this.g.setTransform(1, 0, 0, 1, 0, 0); this.g.clearRect(0, 0, CW, CH); this.g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    fn(new T.Pen(this.g)); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.0 }, inkCol: { value: new THREE.Color('#120e1a') },
  sat: { value: 1.12 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.20 }, flash: { value: 0 },
};
const inkScene = fs(new THREE.ShaderMaterial({
  uniforms: inkU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 inkCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;
      if (card) ds = 1e4;
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9);
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, inkCol, e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), max(0., flash));
    gl_FragColor = vec4(c,1.); }`,
}));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({
  uniforms: dofU,
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<36;i++){ float fi = float(i); float r = sqrt((fi+.5)/36.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }`,
}));
dofScene.children[0].material.toneMapped = false;

const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  inkU.inkCol.value.set(L.ink || '#120e1a');
}

function worldState(W_, f) {
  const isDuka = W_.mode === 'duka';
  dukaGroup.visible = isDuka;
  techGroup.visible = !isDuka;

  if (isDuka) {
    dukaGroup.userData.ledgerG.rotation.z = -0.06 + Math.sin(f * 0.08) * 0.03;
  } else {
    holoTablet.visible = !!W_.screen;
    if (holoTablet.visible) {
      holoScreen.material =
        W_.screen === 'faida' ? M.screenFaida :
        W_.screen === 'systems' ? M.screenSystems : M.screenWeb;
      const bob = Math.sin(f * 0.09) * 0.05;
      holoTablet.position.set(W_.tabX ?? -0.10, (W_.tabY ?? 2.65) + bob, W_.tabZ ?? 0.35);
      holoTablet.rotation.set(0.06, Math.sin(f * 0.05) * 0.14, 0);
      holoTablet.scale.setScalar(W_.tabScale ?? 1.0);
    }
  }
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip || o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0;
      if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();

  const W_ = worldAt(f); worldState(W_, f);
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  sun.position.set(...C.look).addScaledVector(tmpV, 25); sun.target.position.set(...C.look);

  const ls = (LIPSYNC && LIPSYNC.frames && LIPSYNC.frames[Math.min(f, LIPSYNC.frames.length - 1)]) || { m: 'closed', e: 0 };
  drawNoellyne(noellyneAt(f, ls));

  const fxList = fxAt(f, T);
  cards.forEach((c) => { c.mesh.visible = false; });
  fxList.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s, s, s);
    c.mesh.rotation.set(0, Math.atan2(camera.position.x - a.x, camera.position.z - a.z), a.roll || 0);
    c.mat.opacity = a.alpha ?? 1;
  });

  sky.position.copy(camera.position);

  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  const D = dofAt(f);
  inkU.px.value = 2.0; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.20;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};

initAssets()
  .then(() => { window.TOTAL = TOTAL; window.ready = true; })
  .catch((e) => { console.error(e); window.err = String(e); });
