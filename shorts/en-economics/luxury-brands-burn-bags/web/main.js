// Altraware Niche 2 - "The Bags They Burn To Keep Expensive"
// Vitrine still-life -> exploded value stack -> incinerator -> the 2019 French ban.
import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { TOTAL, shotAt, camAt, dofAt, lightFor, actorsAt, worldAt, fxAt } from './story.js';
import { M as MM } from './motion.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, W / H, 0.08, 1200);
const rx = (a) => a * Math.PI / 180;

const grad = (() => {
  const d = new Uint8Array([96, 96, 96, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });

// ---------------- procedural textures ----------------
function marbleTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#2b2320'; g.fillRect(0, 0, 512, 512);
  const r = P.rng(7);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = i % 3 ? 'rgba(214,186,140,0.10)' : 'rgba(232,206,160,0.20)';
    g.lineWidth = 1 + r() * 3;
    g.beginPath();
    let x = r() * 512, y = r() * 512;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 160; y += (r() - 0.3) * 100; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function floorTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#070a0c'; g.fillRect(0, 0, 512, 512);
  const grd = g.createRadialGradient(256, 256, 20, 256, 256, 250);
  grd.addColorStop(0, 'rgba(96,84,66,0.42)');
  grd.addColorStop(0.55, 'rgba(40,42,44,0.24)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = 'rgba(255,220,170,' + (0.012 + Math.random() * 0.02) + ')';
    g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function blueprintTex() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#04101f'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(56,189,248,0.18)'; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.strokeStyle = 'rgba(56,189,248,0.45)'; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); return t;
}
function fireTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 176, 6, 128, 150, 118);
  grd.addColorStop(0, 'rgba(255,236,190,0.95)');
  grd.addColorStop(0.22, 'rgba(255,186,86,0.92)');
  grd.addColorStop(0.5, 'rgba(248,116,26,0.72)');
  grd.addColorStop(0.78, 'rgba(178,38,10,0.30)');
  grd.addColorStop(1, 'rgba(90,8,0,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function glowTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.35)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

// ---------------- materials ----------------
const M = {
  leather: toon({ color: '#e6d8c0' }),
  leatherDark: toon({ color: '#181a1f' }),
  silk: toon({ color: '#a8324a' }),
  gold: new THREE.MeshStandardMaterial({ color: '#e0b96a', metalness: 0.9, roughness: 0.18 }),
  goldToon: toon({ color: '#dfbc6d', emissive: '#241703' }),
  wall: toon({ color: '#07302b' }),
  wallPanel: toon({ color: '#0a3d35' }),
  velvet: toon({ color: '#1a0f14' }),
  lacquer: toon({ color: '#120d0b' }),
  marble: toon({ map: marbleTex(), color: '#ffffff' }),
  iron: toon({ color: '#22242a' }),
  ironDark: toon({ color: '#121317' }),
  soot: toon({ color: '#08080a' }),
  glow: new THREE.MeshBasicMaterial({ map: glowTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
  fire: new THREE.MeshBasicMaterial({ map: fireTex(), transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
  ember: new THREE.MeshBasicMaterial({ color: '#ffb347' }),
  note: new THREE.MeshBasicMaterial({ color: '#a8d3b4', side: THREE.DoubleSide }),
  smoke: new THREE.MeshBasicMaterial({ color: '#4a3a34', transparent: true, opacity: 0.22, depthWrite: false }),
  bpFloor: new THREE.MeshBasicMaterial({ map: blueprintTex(), transparent: true, opacity: 0.0, depthWrite: false }),
  wire: new THREE.MeshBasicMaterial({ color: '#38bdf8', wireframe: true, transparent: true, opacity: 0.55 }),
};

// ---------------- ink / normal-depth contract ----------------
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

// ---------------- sky ----------------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
void main(){ float h = clamp(vP.y * 0.5 + 0.5, 0., 1.); vec3 c = mix(hor, top, pow(h, .8));
float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.5, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------------- lights ----------------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 0.30); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0007; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
const key = new THREE.SpotLight('#ffd9b0', 15, 20, 0.58, 0.9, 1.3);
key.position.set(1.5, 4.9, 2.0); key.target.position.set(0, 0.95, 0);
key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0012;
scene.add(key); scene.add(key.target);
const rim = new THREE.PointLight('#7dd3fc', 0, 8, 2); rim.position.set(-1.6, 1.9, -1.6); scene.add(rim);
const fill = new THREE.DirectionalLight('#7d95ad', 0.85); fill.position.set(-6, 3.2, 5.5); scene.add(fill);
const fireLight = new THREE.PointLight('#ff7a2f', 0, 7, 2.1);
fireLight.position.set(0, 1.05, -1.35); scene.add(fireLight);
scene.fog = new THREE.Fog('#ffffff', 10, 40);

// ---------------- the boutique stage ----------------
const shopG = new THREE.Group(); scene.add(shopG);
const pedestalG = new THREE.Group(); shopG.add(pedestalG);
const shelfG = new THREE.Group(); shopG.add(shelfG);

// floor
const floor = add(new THREE.CircleGeometry(18, 48), new THREE.MeshBasicMaterial({ map: floorTex() }), 0, 0, 0, scene, { cast: false, ndSkip: true });
floor.rotation.x = -Math.PI / 2;

// deep backdrop + gold display niche
add(new THREE.BoxGeometry(20, 10, 0.4), M.wall, 0, 4.0, -6.4, shopG, { cast: false });
add(new THREE.BoxGeometry(5.2, 7.0, 0.12), M.wallPanel, 0, 3.2, -6.1, shopG, { cast: false });
// the arch that frames the hero bag
for (const x of [-1.36, 1.36]) add(new THREE.BoxGeometry(0.075, 1.0, 0.075), M.goldToon, x, 1.42, -2.45, shopG, { cast: false });
add(new THREE.TorusGeometry(1.36, 0.045, 8, 44, Math.PI), M.goldToon, 0, 1.90, -2.45, shopG, { cast: false });
add(new THREE.TorusGeometry(1.60, 0.022, 8, 44, Math.PI), M.goldToon, 0, 1.90, -2.50, shopG, { cast: false });
// soft light shaft from the ceiling
const shaft = add(new THREE.ConeGeometry(1.55, 4.4, 28, 1, true), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#ffd9a0', transparent: true, opacity: 0.06, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0.1, 3.0, -0.4, shopG, { cast: false, ndSkip: true });
shaft.rotation.x = 0.09;

const wash = add(new THREE.PlaneGeometry(7.5, 6.4), M.glow, 0, 1.7, -6.05, shopG, { cast: false, ndSkip: true });
wash.material = M.glow.clone(); wash.material.color.set('#0f8a6a'); wash.material.opacity = 0.75;

// display plinth
add(new THREE.BoxGeometry(0.92, 0.44, 0.74), M.lacquer, 0, 0.22, 0, pedestalG);
add(new THREE.BoxGeometry(1.00, 0.045, 0.82), M.goldToon, 0, 0.462, 0, pedestalG);
add(new THREE.BoxGeometry(0.88, 0.028, 0.70), M.velvet, 0, 0.488, 0, pedestalG, { cast: false });
add(new THREE.BoxGeometry(0.94, 0.045, 0.76), M.goldToon, 0, 0.02, 0, pedestalG);

// contact shadow under the plinth
const contact = add(new THREE.PlaneGeometry(2.4, 1.9), M.glow, 0, 0.010, -0.10, shopG, { cast: false, ndSkip: true });
contact.rotation.x = -Math.PI / 2;
contact.material = M.glow.clone(); contact.material.color.set('#000000'); contact.material.opacity = 0.6;

// soft pool of light under the niche
const halo = add(new THREE.PlaneGeometry(5.2, 5.2), M.glow, -0.2, 0.012, -1.6, shopG, { cast: false, ndSkip: true });
halo.rotation.x = -Math.PI / 2;
halo.material = M.glow.clone(); halo.material.color.set('#c99a56'); halo.material.opacity = 0.30;

// sister bags in the deep background (bokeh fodder)
function makeBag(o) {
  const g = new THREE.Group();
  const w = o.w, h = o.h, d = o.d, r = Math.min(w, h) * 0.16;
  const shape = new THREE.Shape();
  const x0 = -w / 2, y0 = -h / 2;
  shape.moveTo(x0 + r, y0);
  shape.lineTo(x0 + w - r, y0); shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
  shape.lineTo(x0 + w, y0 + h - r); shape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
  shape.lineTo(x0 + r, y0 + h); shape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
  shape.lineTo(x0, y0 + r); shape.quadraticCurveTo(x0, y0, x0 + r, y0);
  const bodyGeo = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 2, curveSegments: 6 });
  bodyGeo.center();
  const parts = {};
  parts.shell = add(bodyGeo, o.leather, 0, 0, 0, g);
  // top fold band
  parts.top = add(new THREE.BoxGeometry(w * 1.0, h * 0.20, d * 1.02), o.flap, 0, h * 0.40, 0, g);
  // front flap: rounded plate covering the upper half of the body
  const fp = new THREE.Shape();
  const fw = w * 0.88, fh = h * 0.52, fr = Math.min(fw, fh) * 0.22, fx0 = -fw / 2, fy0 = -fh / 2;
  fp.moveTo(fx0 + fr, fy0);
  fp.lineTo(fx0 + fw - fr, fy0); fp.quadraticCurveTo(fx0 + fw, fy0, fx0 + fw, fy0 + fr);
  fp.lineTo(fx0 + fw, fy0 + fh - fr); fp.quadraticCurveTo(fx0 + fw, fy0 + fh, fx0 + fw - fr, fy0 + fh);
  fp.lineTo(fx0 + fr, fy0 + fh); fp.quadraticCurveTo(fx0, fy0 + fh, fx0, fy0 + fh - fr);
  fp.lineTo(fx0, fy0 + fr); fp.quadraticCurveTo(fx0, fy0, fx0 + fr, fy0);
  const flapGeo = new THREE.ExtrudeGeometry(fp, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 6 });
  flapGeo.center();
  const trimGeo = flapGeo.clone(); trimGeo.scale(1.045, 1.07, 0.6);
  parts.flapTrim = add(trimGeo, o.flap, 0, h * 0.07, d * 0.485, g, { cast: false });
  parts.flap = add(flapGeo, o.leather, 0, h * 0.07, d * 0.505, g);
  parts.buckle = add(new THREE.BoxGeometry(w * 0.13, h * 0.10, 0.05), o.gold, 0, h * 0.05, d * 0.53, g);
  parts.claspPin = add(new THREE.BoxGeometry(w * 0.035, h * 0.16, 0.03), o.gold, 0, -h * 0.04, d * 0.52, g, { cast: false });
  parts.handle = add(new THREE.TorusGeometry(w * 0.25, w * 0.030, 10, 26, Math.PI), o.gold, 0, h * 0.50, 0, g);
  parts.lining = add(new THREE.BoxGeometry(w * 0.84, h * 0.66, d * 0.6), o.silk, 0, 0, 0, g);
  parts.lining.castShadow = false;
  parts.plate = add(new THREE.BoxGeometry(w * 0.30, h * 0.055, 0.015), o.gold, 0, -h * 0.30, d * 0.5, g, { cast: false });
  for (let i = 0; i < 22; i++) {
    const t = i / 21, pw = w * 0.88 * 0.5 - 0.030, ph = h * 0.52 * 0.5 - 0.030;
    let sx, sy;
    if (t < 0.36) { sx = -pw + 2 * pw * (t / 0.36); sy = -ph; }
    else if (t < 0.68) { sx = pw; sy = -ph + 2 * ph * ((t - 0.36) / 0.32); }
    else { sx = pw - 2 * pw * ((t - 0.68) / 0.32); sy = ph; }
    add(new THREE.BoxGeometry(0.010, 0.010, 0.006), o.gold, sx, h * 0.07 + sy, d * 0.537, g, { cast: false });
  }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    add(new THREE.CylinderGeometry(w * 0.03, w * 0.03, 0.045, 8), o.gold, sx * w * 0.32, -h * 0.5 - 0.02, sz * d * 0.30, g, { cast: false });
  }
  return { g, parts };
}

for (const [i, x] of [-2.7, -1.6, 1.6, 2.7].entries()) {
  for (const y of [1.15, 1.95]) {
    const b = makeBag({ leather: M.leatherDark, flap: M.leatherDark, silk: M.silk, gold: M.goldToon, w: 0.42, h: 0.30, d: 0.16 });
    b.g.position.set(x, y, -4.55 - (i % 2) * 0.45);
    b.g.rotation.y = x > 0 ? -0.45 : 0.45;
    b.g.scale.setScalar(0.92);
    shelfG.add(b.g);
  }
}
for (const y of [1.05, 1.86]) add(new THREE.BoxGeometry(8.4, 0.05, 0.55), M.lacquer, 0, y, -4.7, shelfG, { cast: false });

// ---------------- hero bag ----------------
const hero = makeBag({ leather: M.leather, flap: M.leatherDark, silk: M.silk, gold: M.gold, w: 0.84, h: 0.70, d: 0.32 });
hero.g.position.set(0, 0.855, 0);
hero.g.rotation.y = 0.52;
shopG.add(hero.g);
hero.parts.lining.visible = false;
// catch-light on the flap edge
add(new THREE.BoxGeometry(0.40, 0.012, 0.012), M.goldToon, 0, 0.175, 0.185, hero.g, { cast: false });

// exploded duplicate for the X-ray shot
const xbag = makeBag({ leather: M.leather, flap: M.leatherDark, silk: M.silk, gold: M.gold, w: 0.84, h: 0.70, d: 0.32 });
xbag.g.position.set(0, 0.855, 0);
shopG.add(xbag.g);
xbag.g.visible = false;
const xbase = new Map();
for (const k of Object.keys(xbag.parts)) xbase.set(k, xbag.parts[k].position.clone());
const xoff = { shell: 0.0, top: 0.0, handle: 0.0, flap: 0.0, buckle: 0.0, lining: 0.0, plate: 0.0 };
// technical scan rings for the blueprint beat
const rings = new THREE.Group(); xbag.g.add(rings);
for (const [r, sc] of [[0.92, 0x38bdf8], [1.16, 0x1d6f9c]]) {
  const ring = add(new THREE.TorusGeometry(r, 0.006, 6, 64), new THREE.MeshBasicMaterial({ color: sc, transparent: true, opacity: 0.9 }), 0, 0.02, 0, rings, { cast: false, ndSkip: true });
  ring.rotation.x = Math.PI / 2;
}
const ringV = add(new THREE.TorusGeometry(0.92, 0.005, 6, 64), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 }), 0, 0.02, 0, rings, { cast: false, ndSkip: true });
ringV.rotation.y = Math.PI / 2;
rings.visible = false;

const rods = new THREE.Group(); xbag.g.add(rods);
for (let i = 0; i < 9; i++) add(new THREE.BoxGeometry(0.010, 0.26, 0.010), M.goldToon, 0, -0.95 + i * 0.34, 0, rods, { cast: false });
rods.visible = false;

// blueprint floor grid + wireframe ghost of the bag
add(new THREE.PlaneGeometry(20, 20), M.bpFloor, 0, 0.006, 0, shopG, { cast: false, recv: false }).rotation.x = -Math.PI / 2;
const ghost = add(new THREE.BoxGeometry(0.84, 0.70, 0.32), M.wire, 0, 0.855, 0, shopG, { cast: false, ndSkip: true });
ghost.visible = false;

// ---------------- the incinerator ----------------
const furnaceG = new THREE.Group(); scene.add(furnaceG);
furnaceG.visible = false;
add(new THREE.BoxGeometry(2.7, 2.3, 1.6), M.iron, 0, 1.15, -2.35, furnaceG);
add(new THREE.BoxGeometry(2.9, 0.15, 1.8), M.ironDark, 0, 2.34, -2.35, furnaceG);
add(new THREE.BoxGeometry(2.9, 0.13, 1.8), M.ironDark, 0, 0.065, -2.35, furnaceG);
// mouth frame
add(new THREE.BoxGeometry(1.56, 1.26, 0.16), M.soot, 0, 1.10, -1.50, furnaceG, { cast: false });
add(new THREE.PlaneGeometry(1.30, 1.02), new THREE.MeshBasicMaterial({ color: '#150604' }), 0, 1.10, -1.415, furnaceG, { cast: false, ndSkip: true });
for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.12, 1.44, 0.14), M.ironDark, s * 0.78, 1.10, -1.46, furnaceG, { cast: false });
add(new THREE.BoxGeometry(1.70, 0.12, 0.14), M.ironDark, 0, 1.83, -1.46, furnaceG, { cast: false });
add(new THREE.BoxGeometry(0.05, 1.30, 0.05), M.goldToon, 0.79, 1.10, -1.37, furnaceG, { cast: false });
// iron grate over the mouth (depth + scale read)
for (let i = -2; i <= 2; i++) add(new THREE.CylinderGeometry(0.020, 0.020, 1.04, 6), M.ironDark, i * 0.25, 1.10, -1.36, furnaceG, { cast: false });
for (const y of [0.78, 1.10, 1.42]) add(new THREE.BoxGeometry(1.32, 0.028, 0.028), M.ironDark, 0, y, -1.34, furnaceG, { cast: false });
// rivets
for (let i = -2; i <= 2; i++) for (const y of [0.28, 2.06]) add(new THREE.CylinderGeometry(0.032, 0.032, 0.03, 8), M.ironDark, i * 0.52, y, -1.49, furnaceG, { cast: false }).rotation.x = Math.PI / 2;
// chimney + feed chute
add(new THREE.CylinderGeometry(0.24, 0.28, 1.3, 16), M.ironDark, 0.85, 3.02, -2.35, furnaceG);
add(new THREE.BoxGeometry(0.54, 0.54, 0.54), M.ironDark, 0.85, 3.72, -2.35, furnaceG);
const chute = add(new THREE.BoxGeometry(0.72, 0.46, 1.4), M.iron, -1.42, 2.02, -2.05, furnaceG);
chute.rotation.z = 0.26;
add(new THREE.BoxGeometry(0.12, 0.38, 0.02), M.goldToon, -1.42, 1.48, -1.47, furnaceG, { cast: false });

// fire sheets inside the mouth
const flames = [];
const fireRand = P.rng(21);
for (let i = 0; i < 10; i++) {
  const m = add(new THREE.PlaneGeometry(0.22 + fireRand() * 0.30, 0.42 + fireRand() * 0.44), M.fire, (fireRand() - 0.5) * 1.05, 0.72 + fireRand() * 0.34, -1.44 + fireRand() * 0.04, furnaceG, { cast: false, ndSkip: true });
  m.userData.ph = fireRand() * 6.28; m.userData.sp = 0.8 + fireRand() * 0.9;
  m.renderOrder = 4;
  flames.push(m);
}
const fireGlow = add(new THREE.PlaneGeometry(2.0, 1.6), M.glow, 0, 1.10, -1.41, furnaceG, { cast: false, ndSkip: true });
fireGlow.material = M.glow.clone(); fireGlow.material.color.set('#ff8a3d'); fireGlow.renderOrder = 3;

// embers
const embers = [];
const emberRand = P.rng(55);
for (let i = 0; i < 30; i++) {
  const m = add(new THREE.IcosahedronGeometry(0.013 + emberRand() * 0.015, 0), M.ember, (emberRand() - 0.5) * 1.3, 0.75, -1.34, furnaceG, { cast: false, ndSkip: true });
  m.userData.ph = emberRand(); m.userData.sp = 0.5 + emberRand() * 0.9; m.userData.dx = (emberRand() - 0.5) * 0.55;
  embers.push(m);
}
// banknotes drifting up out of the firebox
const notes = [];
const noteRand = P.rng(88);
for (let i = 0; i < 8; i++) {
  const m = add(new THREE.PlaneGeometry(0.11, 0.052), M.note, 0, 1.0, -1.32, furnaceG, { cast: false, ndSkip: true });
  m.userData.ph = noteRand(); m.userData.sp = 0.9 + noteRand() * 0.6; m.userData.dx = (noteRand() - 0.5) * 1.1;
  m.userData.rz = (noteRand() - 0.5) * 6;
  notes.push(m);
}
// smoke
const smoke = [];
const smokeRand = P.rng(31);
for (let i = 0; i < 6; i++) {
  const m = add(new THREE.PlaneGeometry(0.9, 0.9), M.smoke, 1.05, 4.5, -2.35, furnaceG, { cast: false, ndSkip: true });
  m.userData.ph = smokeRand(); m.userData.sp = 0.5 + smokeRand() * 0.4;
  smoke.push(m);
}
// three bags tumbling in
const burning = [];
for (let i = 0; i < 3; i++) {
  const b = makeBag({ leather: M.leather, flap: M.leatherDark, silk: M.silk, gold: M.goldToon, w: 0.46, h: 0.30, d: 0.18 });
  b.g.visible = false;
  furnaceG.add(b.g);
  b.g.userData.t0 = 0.04 + i * 0.26;
  b.g.userData.x0 = -0.62 + i * 0.62;
  burning.push(b.g);
}

// ---------------- 2D HUD cards ----------------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = false;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------------- post: cel ink + grade + DOF ----------------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = {
  col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) },
  px: { value: 2.2 }, inkCol: { value: new THREE.Color('#090c14') },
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
c *= vec3(1.0 + flash * 3.0, 1.0 + flash * 2.6, 1.0 + flash * 2.0); c = min(c, vec3(1.0));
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

// ---------------- per-frame ----------------
const tmpV = new THREE.Vector3();
const C_SHOP = new THREE.Color('#e6d8c0'), C_VAULT = new THREE.Color('#9dc2de');
const C_SILK = new THREE.Color('#a8324a'), C_SILK_V = new THREE.Color('#2f6f96');
const C_GOLD = new THREE.Color('#d9b45c'), C_GOLD_V = new THREE.Color('#63b8e8');

function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  inkU.inkCol.value.set(L.ink || '#090c14'); inkU.vig.value = L.vig ?? 0.22;
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 30); sun.target.position.copy(focus);
  const ext = L.shadowExt || 8, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix();
}

function worldState(W_, f) {
  const vault = W_.mode === 'vault';
  const burningShot = W_.mode === 'furnace';
  pedestalG.visible = !burningShot;
  shelfG.visible = !burningShot;
  shopG.visible = !burningShot;
  hero.g.visible = !vault && !burningShot;
  xbag.g.visible = vault;
  ghost.visible = vault;
  furnaceG.visible = burningShot;
  M.bpFloor.opacity = vault ? 0.5 : 0;

  // material mood shift: cream boutique <-> cobalt blueprint
  M.leather.color.copy(vault ? C_VAULT : C_SHOP);
  M.silk.color.copy(vault ? C_SILK_V : C_SILK);
  M.goldToon.color.copy(vault ? C_GOLD_V : C_GOLD);
  key.color.set(vault ? '#8fd3ff' : '#ffdca8');
  rim.intensity = vault ? 12 : 0;

  hero.g.rotation.y = W_.spin;
  hero.g.position.y = 0.855 + Math.sin(f * 0.06) * 0.006;

  if (vault) {
    xbag.g.rotation.y = 0.12 + Math.sin(f * 0.02) * 0.14;
    for (const [k, b] of xbase) {
      const p = xbag.parts[k], o = xoff[k] ?? 0;
      p.position.set(b.x, b.y + W_.explode * o, b.z + Math.abs(W_.explode * o) * 0.04);
    }
    rods.visible = false;
    rings.visible = true;
    rings.rotation.y = f * 0.02;
    rings.position.y = Math.sin(f * 0.03) * 0.02;
    rings.scale.setScalar(0.96 + W_.explode * 0.05);
    ghost.scale.setScalar(1 + W_.explode * 0.06);
    ghost.rotation.y = -0.4 + Math.sin(f * 0.03) * 0.2;
  }

  if (burningShot) {
    const F = Math.max(0.06, W_.fire);
    for (const m of flames) {
      const w = Math.sin(f * 0.22 * m.userData.sp + m.userData.ph);
      m.visible = true;
      m.scale.set(0.85 + 0.18 * w, 0.55 + F * 0.75 + 0.16 * w, 1);
      m.position.x = Math.sin(f * 0.1 + m.userData.ph) * 0.36;
      m.position.y = 0.80 + Math.abs(w) * 0.14 + F * 0.12;
    }
    fireGlow.scale.setScalar(0.9 + 0.12 * Math.sin(f * 0.3));
    fireGlow.material.opacity = 0.16 * F;
    fireLight.intensity = 5.4 * F + 1.1 * Math.sin(f * 0.7);
    for (const e of embers) {
      const u = ((f * 0.006 * e.userData.sp) + e.userData.ph) % 1;
      e.visible = true;
      e.position.set(THREE.MathUtils.lerp(0, e.userData.dx, u), 0.72 + u * 2.2, -1.30 + Math.sin(u * 9) * 0.22);
      e.scale.setScalar(1 - u * 0.55);
      e.material.color.set(u > 0.6 ? '#ff5a1f' : '#ffd48a');
    }
    for (const n of notes) {
      const u = ((f * 0.012 * n.userData.sp) + n.userData.ph) % 1;
      n.visible = u < 0.7;
      n.position.set(n.userData.dx * u * 0.8 + Math.sin(u * 11) * 0.07, 1.0 + u * 1.4, -1.30 + u * 0.55);
      n.rotation.set(u * n.userData.rz, u * 3.1, u * n.userData.rz * 0.5);
    }
    for (const s of smoke) {
      const u = ((f * 0.004 * s.userData.sp) + s.userData.ph) % 1;
      s.position.set(1.05 + u * 0.35, 3.55 + u * 1.5, -2.35);
      s.scale.setScalar(0.5 + u * 1.6);
      s.material.opacity = 0.18 * (1 - u) * (0.4 + F);
    }
    burning.forEach((b) => {
      const t = (W_.drop - b.userData.t0) / 0.3;
      b.visible = t > 0 && t < 1.2;
      if (!b.visible) return;
      const u = Math.min(1, t);
      b.position.set(b.userData.x0 + 0.12 * Math.sin(u * 7), THREE.MathUtils.lerp(3.05, 0.92, MM.easeIn(u)), THREE.MathUtils.lerp(-3.0, -1.50, u));
      b.rotation.set(u * 2.4, b.userData.x0 + u * 1.3, u * 1.0);
      b.scale.setScalar(1 - u * 0.3);
    });
  } else {
    fireLight.intensity = 0;
  }
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.renderOrder = a.order || 3;
    if (a.blob) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? 0) + 0.02, a.z); c.blob.scale.set(0.9 * s, 0.55 * s, 1); }
  });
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
  const S = shotAt(f), L = lightFor(S), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  key.visible = W_.mode === 'shop' || W_.mode === 'vault';
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);

  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);

  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  const D = dofAt(f);
  inkU.px.value = 2.2; inkU.flash.value = C.flash || 0;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);

  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
