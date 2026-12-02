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

// ---------- cel-shaded materials ----------
const grad = (() => {
  const d = new Uint8Array([108, 108, 108, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });

function makeBlueprintGridTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#071730'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(56, 189, 248, 0.16)'; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.strokeStyle = 'rgba(56, 189, 248, 0.36)'; g.lineWidth = 3;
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

function makeSmsScreenTex(isFake) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 1024;
  const g = c.getContext('2d');
  // Phone screen background
  g.fillStyle = isFake ? '#180c12' : '#081b16';
  g.fillRect(0, 0, 512, 1024);

  // Status bar
  g.fillStyle = '#94a3b8'; g.font = '700 24px sans-serif';
  g.fillText('14:32', 36, 48);
  g.textAlign = 'right'; g.fillText('4G  92%', 476, 48); g.textAlign = 'left';

  // Header bar (THE CRITICAL DETAIL: +255 712... vs M-PESA!)
  g.fillStyle = isFake ? '#3d101b' : '#064e3b';
  g.fillRect(0, 74, 512, 148);
  g.strokeStyle = isFake ? '#ff3b4e' : '#10b981';
  g.lineWidth = 6;
  g.strokeRect(18, 88, 476, 120);

  g.fillStyle = isFake ? '#fca5a5' : '#6ee7b7';
  g.font = '700 22px Consolas, monospace';
  g.textAlign = 'center';
  g.fillText(isFake ? 'SENDER: NORMAL NUMBER!' : 'VERIFIED OFFICIAL SENDER', 256, 126);

  g.fillStyle = '#ffffff';
  g.font = '900 44px Arial Black, sans-serif';
  g.fillText(isFake ? '+255 712 884 190' : 'M-PESA', 256, 184);

  // SMS Bubble
  g.textAlign = 'left';
  g.fillStyle = isFake ? '#2b1520' : '#0f2e26';
  g.beginPath(); g.roundRect(34, 275, 444, 340, 26); g.fill();
  g.strokeStyle = isFake ? '#ef4444' : '#34d399'; g.lineWidth = 4; g.stroke();

  g.fillStyle = '#f8fafc'; g.font = '700 28px sans-serif';
  const lines = isFake
    ? ['UB891FAKE Imethibitishwa.', 'Umepokea TSh 150,000', 'kutoka JOHN DOE.', 'Salio jipya ni', 'TSh 480,000.', '(SMS ya kawaida tu!)']
    : ['UB891KLM9 Imethibitishwa.', 'Umepokea TSh 150,000.00', 'kutoka J. MWIJAGE.', 'Salio jipya la M-Pesa', 'ni TSh 480,000.00.', 'Hakiki *150*00#'];
  lines.forEach((ln, i) => g.fillText(ln, 62, 338 + i * 44));

  // Big Verdict Pill at bottom of phone
  g.fillStyle = isFake ? '#ef233c' : '#10b981';
  g.beginPath(); g.roundRect(42, 690, 428, 128, 24); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 46px Arial Black, sans-serif'; g.textAlign = 'center';
  g.fillText(isFake ? 'X  FEKI / SCAM!' : 'OK  HALISI!', 256, 768);

  g.fillStyle = isFake ? '#fda4af' : '#a7f3d0'; g.font = '700 26px Consolas, monospace';
  g.fillText(isFake ? 'USITOE MZIGO!' : 'ANGALIA SALIO LAKO', 256, 875);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFaidaPosTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 384;
  const g = c.getContext('2d');
  g.fillStyle = '#0f172a'; g.fillRect(0, 0, 512, 384);
  g.fillStyle = '#1e293b'; g.fillRect(0, 0, 512, 68);
  g.fillStyle = '#38bdf8'; g.font = '900 30px sans-serif'; g.fillText('FAIDA POS', 26, 44);
  g.fillStyle = '#10b981'; g.font = '700 24px Consolas, monospace'; g.fillText('ONLINE • M-PESA SYNC', 240, 44);
  g.fillStyle = '#f8fafc'; g.font = '700 26px sans-serif';
  g.fillText('Chai + Mandazi x3', 28, 128); g.fillText('TSh 150,000', 330, 128);
  g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(28, 200, 456, 110, 18); g.fill();
  g.fillStyle = '#ffffff'; g.font = '900 38px Arial Black, sans-serif'; g.textAlign = 'center';
  g.fillText('MALIPO YAMEHAKIKIWA', 256, 268);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const M = {
  wallWarm: toon({ color: '#f4e7d3' }),
  wallStripe: toon({ color: '#e07a5f' }),
  woodCounter: toon({ color: '#8d5524' }),
  woodTop: toon({ color: '#c68b59' }),
  shelfWood: toon({ color: '#6b4226' }),
  floorTile: toon({ color: '#2b3a4a' }),
  tabletDark: toon({ color: '#1e293b' }),
  tabletScreen: new THREE.MeshBasicMaterial({ map: makeFaidaPosTex() }),
  phoneBody: toon({ color: '#1e293b' }),
  phoneRimRed: toon({ color: '#ef233c' }),
  phoneRimGreen: toon({ color: '#10b981' }),
  screenFake: new THREE.MeshBasicMaterial({ map: makeSmsScreenTex(true) }),
  screenReal: new THREE.MeshBasicMaterial({ map: makeSmsScreenTex(false) }),
  blueprintFloor: new THREE.MeshBasicMaterial({ map: makeBlueprintGridTex(), fog: true }),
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

const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 25, 180);

// ============================================================================
// WORLD A: REAL 3D CEL-SHADED DAR ES SALAAM DUKA + FAIDA POS COUNTER
// ============================================================================
const dukaGroup = new THREE.Group();
scene.add(dukaGroup);
{
  // Back wall + vibrant coastal terracotta dado stripe + side walls + floor
  add(new THREE.BoxGeometry(10, 5.2, 0.25), M.wallWarm, 0, 2.6, -2.8, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(10, 1.35, 0.28), M.wallStripe, 0, 0.68, -2.76, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.2, 8), M.wallWarm, -4.4, 2.6, 0.5, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.2, 8), M.wallWarm, 4.4, 2.6, 0.5, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(12, 0.2, 12), M.floorTile, 0, -0.1, 0, dukaGroup, { cast: false });

  // 3D Product Shelves behind Noellyne filled with colorful cel-shaded shop goods!
  const itemCols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f77f00', '#8338ec'];
  const r = P.rng(88);
  for (const sy of [1.55, 2.35, 3.15]) {
    add(new THREE.BoxGeometry(6.2, 0.10, 0.55), M.shelfWood, 0, sy, -2.35, dukaGroup);
    for (let x = -2.6; x <= 2.6; x += 0.52) {
      const h = 0.34 + r() * 0.24;
      const w = 0.22 + r() * 0.14;
      const col = itemCols[Math.floor(r() * itemCols.length)];
      if (r() > 0.45) {
        add(new THREE.BoxGeometry(w, h, 0.24), toon({ color: col }), x, sy + 0.05 + h / 2, -2.32, dukaGroup);
      } else {
        add(new THREE.CylinderGeometry(0.09, 0.09, h, 10), toon({ color: col }), x, sy + 0.05 + h / 2, -2.32, dukaGroup);
      }
    }
  }

  // Warm Hanging Duka Pendant Lamp
  add(new THREE.CylinderGeometry(0.025, 0.025, 1.4, 8), M.tabletDark, -1.2, 4.1, -0.6, dukaGroup);
  add(new THREE.ConeGeometry(0.36, 0.26, 16), M.wallStripe, -1.2, 3.35, -0.6, dukaGroup);
  add(new THREE.SphereGeometry(0.11, 12, 10), M.lampGlow, -1.2, 3.22, -0.6, dukaGroup, { cast: false, ndSkip: true });

  // Hero 3D Wooden Duka Counter right in front of Noellyne (Noellyne stands behind z = -0.35!)
  add(new THREE.BoxGeometry(5.6, 1.05, 0.85), M.woodCounter, 0, 0.52, 0.55, dukaGroup);
  add(new THREE.BoxGeometry(5.85, 0.12, 1.02), M.woodTop, 0, 1.08, 0.55, dukaGroup);

  // Sleek 3D Faida POS Tablet on Counter (left side so it frames Noellyne cleanly!)
  const posG = new THREE.Group();
  posG.position.set(-0.78, 1.14, 0.62);
  posG.rotation.y = 0.35;
  dukaGroup.add(posG);
  add(new THREE.BoxGeometry(0.28, 0.05, 0.24), M.tabletDark, 0, 0.025, 0, posG);
  add(new THREE.BoxGeometry(0.07, 0.34, 0.07), M.tabletDark, 0, 0.18, -0.05, posG);
  const tab = new THREE.Group(); tab.position.set(0, 0.38, 0.02); tab.rotation.x = -0.22; posG.add(tab);
  add(new THREE.BoxGeometry(0.76, 0.56, 0.05), M.tabletDark, 0, 0, 0, tab);
  add(new THREE.PlaneGeometry(0.68, 0.48), M.tabletScreen, 0, 0, 0.03, tab, { cast: false, ndSkip: true });
}

// ============================================================================
// WORLD B: SIGNATURE ALTRAWARE 3D FLOATING DUAL-SMARTPHONE M-PESA CUTAWAY!
// ============================================================================
const xrayGroup = new THREE.Group();
scene.add(xrayGroup);
{
  const bp = add(new THREE.PlaneGeometry(80, 80), M.blueprintFloor, 0, -2.2, 0, xrayGroup, { cast: false, recv: false, ndSkip: true });
  bp.rotation.x = -Math.PI / 2;
  for (const r_ of [2.0, 3.4, 5.0]) {
    const ring = add(new THREE.RingGeometry(r_ - 0.025, r_, 64), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.36, side: THREE.DoubleSide }), 0, -2.16, 0, xrayGroup, { cast: false, recv: false, ndSkip: true });
    ring.rotation.x = -Math.PI / 2;
  }
}

function make3DPhone(isFake) {
  const g = new THREE.Group();
  // Phone chassis
  add(new THREE.BoxGeometry(1.18, 2.32, 0.14), M.phoneBody, 0, 0, 0, g);
  // Glowing status accent bezel around phone
  add(new THREE.BoxGeometry(1.25, 2.39, 0.08), isFake ? M.phoneRimRed : M.phoneRimGreen, 0, 0, -0.02, g);
  // Crisp high-DPI SMS CanvasTexture Screen
  add(new THREE.PlaneGeometry(1.06, 2.12), isFake ? M.screenFake : M.screenReal, 0, 0, 0.08, g, { cast: false, ndSkip: true });
  return g;
}

const phoneFake = make3DPhone(true);
const phoneReal = make3DPhone(false);
xrayGroup.add(phoneFake, phoneReal);

// ============================================================================
// REAL NOELLYNE 3D HOST BILLBOARD (Loads exact studio/assets/noellyne/ PNGs!)
// ============================================================================
const noelCanvas = document.createElement('canvas');
noelCanvas.width = 939; noelCanvas.height = 1136;
const noelCtx = noelCanvas.getContext('2d');
const noelTex = new THREE.CanvasTexture(noelCanvas);
noelTex.colorSpace = THREE.SRGBColorSpace;
noelTex.anisotropy = 4;

const noelGeo = new THREE.PlaneGeometry(1.55, 1.55 * (1136 / 939));
noelGeo.translate(0, (1.55 * (1136 / 939)) / 2, 0);
const noelMat = new THREE.MeshBasicMaterial({ map: noelTex, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, fog: false });
const noelMesh = new THREE.Mesh(noelGeo, noelMat);
noelMesh.userData.nd = cardNd(noelTex);
noelMesh.castShadow = true;
noelMesh.renderOrder = 4;
scene.add(noelMesh);

let NOEL_RIG = null;
const NOEL_IMGS = {};
let lastNoelKey = '';

async function loadImage(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = (e) => rej(new Error(`Failed to load ${src}`));
    img.src = src;
  });
}

async function initNoellyneAssets() {
  const resp = await fetch('./assets/noellyne/host-rig.json');
  NOEL_RIG = await resp.json();
  const poses = ['wave', 'point', 'desk', 'phone', 'thumbsup'];
  const jobs = [];
  for (const p of poses) {
    const pd = NOEL_RIG.poses[p];
    const files = [pd.base.file, pd.lids.file, pd.ai.closed.file, pd.ai.mid.file, pd.ai.open.file];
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
  const s = state.s || 1.0;
  noelMesh.scale.set(s, s, s);
  noelMesh.rotation.set(0, Math.atan2(camera.position.x - state.x, camera.position.z - state.z) + (state.yaw || 0), state.roll || 0);

  const key = `${state.pose}_${state.mouth}_${state.blink ? 1 : 0}`;
  if (key === lastNoelKey) return;
  lastNoelKey = key;

  const pd = NOEL_RIG.poses[state.pose] || NOEL_RIG.poses.wave;
  noelCtx.clearRect(0, 0, 939, 1136);
  noelCtx.drawImage(NOEL_IMGS[pd.base.file], 0, 0);
  // Real lip-sync AI mouth patch positioned at exact rig (cx, cy)
  const mp = pd.ai[state.mouth || 'closed'];
  if (mp && NOEL_IMGS[mp.file]) {
    noelCtx.drawImage(NOEL_IMGS[mp.file], mp.cx - mp.w / 2, mp.cy - mp.h / 2, mp.w, mp.h);
  }
  // Real blink eyelid overlay positioned at exact rig (x, y)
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

// ---------- render targets & post (cel ink + grade + DOF) ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.0 }, inkCol: { value: new THREE.Color('#120e1a') },
  sat: { value: 1.12 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 },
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
  xrayGroup.visible = !isDuka;
  if (!isDuka) {
    // Animate the 2 floating 3D smartphones cleanly in blueprint cutaway space!
    const bob = Math.sin(f * 0.08) * 0.05;
    phoneFake.position.set(W_.fakeX ?? -0.78, 0.35 + bob, W_.fakeZ ?? 0);
    phoneFake.rotation.set(0.05, W_.fakeYaw ?? 0.24, W_.fakeRoll ?? 0);
    phoneFake.scale.setScalar(W_.fakeScale ?? 1.0);

    phoneReal.position.set(W_.realX ?? 0.78, 0.35 - bob, W_.realZ ?? 0);
    phoneReal.rotation.set(0.05, W_.realYaw ?? -0.24, 0);
    phoneReal.scale.setScalar(W_.realScale ?? 1.0);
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

  drawNoellyne(noellyneAt(f));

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
  inkU.px.value = 2.0; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};

initNoellyneAssets()
  .then(() => { window.TOTAL = TOTAL; window.ready = true; })
  .catch((e) => { console.error(e); window.err = String(e); });
