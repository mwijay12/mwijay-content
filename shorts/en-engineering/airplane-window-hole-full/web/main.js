import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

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
  const d = new Uint8Array([105, 105, 105, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });

// Custom canvas textures for airplane cabin & blueprint grid
function makeBlueprintGridTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#071730'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(56, 189, 248, 0.14)'; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.strokeStyle = 'rgba(56, 189, 248, 0.34)'; g.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  return tex;
}

function makeGaugeDialTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#0c1c36'; g.beginPath(); g.arc(256, 256, 245, 0, Math.PI * 2); g.fill();
  // safe arc (cyan/green)
  g.lineWidth = 28; g.strokeStyle = '#38bdf8';
  g.beginPath(); g.arc(256, 256, 190, Math.PI * 0.78, Math.PI * 1.65); g.stroke();
  // danger arc (red)
  g.strokeStyle = '#ff3b4e';
  g.beginPath(); g.arc(256, 256, 190, Math.PI * 1.65, Math.PI * 2.22); g.stroke();
  // ticks
  g.strokeStyle = '#e2f1ff'; g.lineWidth = 6;
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * 0.78 + (i / 12) * (Math.PI * 1.44);
    g.beginPath();
    g.moveTo(256 + Math.cos(a) * 155, 256 + Math.sin(a) * 155);
    g.lineTo(256 + Math.cos(a) * 206, 256 + Math.sin(a) * 206);
    g.stroke();
  }
  g.fillStyle = '#ffffff'; g.font = '900 54px Arial Black, sans-serif'; g.textAlign = 'center';
  g.fillText('PSI', 256, 365);
  g.fillStyle = '#38bdf8'; g.font = '700 32px Consolas, monospace';
  g.fillText('CABIN DIFF', 256, 408);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCabinPanelTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#efe9dc'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = '#e5ddcd'; g.fillRect(0, 380, 512, 132);
  g.strokeStyle = '#cfc5b2'; g.lineWidth = 4;
  for (let y = 64; y < 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const M = {
  cabinWall: toon({ map: makeCabinPanelTex(), color: '#ffffff' }),
  cabinTrim: toon({ color: '#c7d2de' }),
  cabinAccent: toon({ color: '#1b4965' }),
  seatFabric: toon({ color: '#1e3a5f' }),
  seatPillow: toon({ color: '#e07a5f' }),
  armrest: toon({ color: '#2b3442' }),
  floorCarpet: toon({ color: '#16263b' }),
  windowBezel: toon({ color: '#f7f4ec' }),
  wingSilver: toon({ color: '#dce4ee' }),
  wingletOrange: toon({ color: '#ff6b35' }),
  glassOuter: new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.42, roughness: 0.12, metalness: 0.05, side: THREE.DoubleSide }),
  glassMid: new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.34, roughness: 0.15, side: THREE.DoubleSide }),
  glassInner: new THREE.MeshPhysicalMaterial({ color: '#e0f2fe', transparent: true, opacity: 0.28, roughness: 0.1, side: THREE.DoubleSide }),
  frameSteel: toon({ color: '#3b82f6' }),
  frameRing: toon({ color: '#60a5fa' }),
  holeGold: new THREE.MeshBasicMaterial({ color: '#fbbf24' }),
  plugRed: toon({ color: '#ef233c' }),
  arrowCyan: new THREE.MeshBasicMaterial({ color: '#38bdf8' }),
  arrowRed: new THREE.MeshBasicMaterial({ color: '#ff3352' }),
  crackGlow: new THREE.MeshBasicMaterial({ color: '#fff1f2' }),
  shardGlass: new THREE.MeshBasicMaterial({ color: '#fca5a5', transparent: true, opacity: 0.88, side: THREE.DoubleSide }),
  blueprintFloor: new THREE.MeshBasicMaterial({ map: makeBlueprintGridTex(), fog: true }),
  gaugeFace: new THREE.MeshBasicMaterial({ map: makeGaugeDialTex() }),
  gaugeRim: toon({ color: '#cbd5e1' }),
  needle: new THREE.MeshBasicMaterial({ color: '#ff3b4e' }),
  beaconRed: new THREE.MeshBasicMaterial({ color: '#ff2e4c' }),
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

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y * 0.5 + 0.5, 0., 1.); vec3 c = mix(hor, top, pow(h, .75));
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.5, s) + .4*pow(max(s,0.), 20.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ============================================================================
// WORLD A: STYLIZED 3D AIRPLANE CABIN AT 30,000 FEET (Shots 1 & 4)
// ============================================================================
const cabinGroup = new THREE.Group();
scene.add(cabinGroup);

// Build cabin side wall WITH A TRUE OVAL WINDOW CUTOUT using THREE.Shape + Path!
function makeOvalPath(cx, cy, rx_, ry_) {
  const path = new THREE.Path();
  path.absellipse(cx, cy, rx_, ry_, 0, Math.PI * 2, false, 0);
  return path;
}
function makeRoundedWindowShape(w, h, r) {
  const s = new THREE.Shape();
  const hw = w / 2, hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

{
  // Cabin wall at x = -1.6 facing +X, with 3 real cut-out oval windows!
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-8, 0); wallShape.lineTo(8, 0); wallShape.lineTo(8, 4.2); wallShape.lineTo(-8, 4.2); wallShape.closePath();
  for (const wz of [-2.4, 0, 2.4]) {
    wallShape.holes.push(makeOvalPath(wz, 1.78, 0.36, 0.50));
  }
  const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.22, bevelEnabled: false });
  // Rotate so shape X->Z, Y->Y, extrude along +X
  wallGeo.rotateY(Math.PI / 2);
  add(wallGeo, M.cabinWall, -1.82, 0, 0, cabinGroup);

  // Recessed sculpted oval bezels + subtle cabin window panes + HERO BLEED HOLE at z=0
  for (const wz of [-2.4, 0, 2.4]) {
    const outerS = makeRoundedWindowShape(0.86, 1.14, 0.36);
    outerS.holes.push(makeOvalPath(0, 0, 0.34, 0.48));
    const bezelGeo = new THREE.ExtrudeGeometry(outerS, { depth: 0.14, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
    bezelGeo.rotateY(Math.PI / 2);
    add(bezelGeo, M.windowBezel, -1.68, 1.78, wz, cabinGroup);

    // Subtle recessed window pane
    const paneGeo = new THREE.CircleGeometry(1, 32);
    paneGeo.scale(0.35, 0.49, 1);
    paneGeo.rotateY(Math.PI / 2);
    add(paneGeo, M.glassInner, -1.66, 1.78, wz, cabinGroup, { cast: false, ndSkip: true });
  }

  // HERO TINY BREATHER HOLE at bottom of center window (z=0, y=1.39, x=-1.64)
  const holeDot = add(new THREE.CylinderGeometry(0.022, 0.022, 0.04, 16), new THREE.MeshBasicMaterial({ color: '#0a0f1c' }), -1.64, 1.40, 0, cabinGroup, { cast: false });
  holeDot.rotation.z = Math.PI / 2;
  const holeGlowRing = add(new THREE.TorusGeometry(0.042, 0.011, 10, 24), M.holeGold, -1.62, 1.40, 0, cabinGroup, { cast: false, ndSkip: true });
  holeGlowRing.rotation.y = Math.PI / 2;
  cabinGroup.userData.holeRing = holeGlowRing;

  // Floor, ceiling arch, overhead luggage bin & ambient warm LED strip
  add(new THREE.BoxGeometry(6.5, 0.2, 16), M.floorCarpet, 1.4, -0.1, 0, cabinGroup, { cast: false });
  const overhead = add(new THREE.BoxGeometry(1.5, 0.75, 16), M.cabinTrim, -0.85, 3.35, 0, cabinGroup);
  overhead.rotation.z = -0.18;
  // Warm accent LED strip under overhead bin
  add(new THREE.BoxGeometry(0.08, 0.06, 16), new THREE.MeshBasicMaterial({ color: '#fde68a' }), -1.52, 2.82, 0, cabinGroup, { cast: false, ndSkip: true });
  // Cabin vertical wall ribs
  for (const rz of [-3.6, -1.2, 1.2, 3.6]) {
    add(new THREE.BoxGeometry(0.10, 3.2, 0.14), M.cabinTrim, -1.56, 1.6, rz, cabinGroup);
  }

  // Stylized passenger seats (window row)
  for (const sz of [-2.4, 0, 2.4]) {
    const sg = new THREE.Group(); sg.position.set(-0.65, 0, sz); cabinGroup.add(sg);
    // seat cushion
    add(new THREE.BoxGeometry(1.05, 0.22, 0.95), M.seatFabric, 0, 0.62, 0, sg);
    // backrest tilted slightly back
    const back = add(new THREE.BoxGeometry(1.05, 1.35, 0.22), M.seatFabric, 0, 1.25, -0.44, sg);
    back.rotation.x = -0.14;
    // coral headrest pillow
    const head = add(new THREE.BoxGeometry(0.75, 0.28, 0.14), M.seatPillow, 0, 1.78, -0.35, sg);
    head.rotation.x = -0.14;
    // armrests
    for (const ax of [-0.52, 0.52]) add(new THREE.BoxGeometry(0.11, 0.10, 0.86), M.armrest, ax, 0.92, 0.02, sg);
    // leg pedestals
    add(new THREE.BoxGeometry(0.12, 0.58, 0.55), M.armrest, 0, 0.29, 0, sg);
  }

  // OUTSIDE THE WINDOW: Swept 3D Airplane Wing + Vibrant Orange Winglet + Blinking Beacon!
  const wingG = new THREE.Group();
  wingG.position.set(-4.5, 0.65, -2.5);
  cabinGroup.add(wingG);
  const wingMesh = add(new THREE.BoxGeometry(16, 0.28, 3.6), M.wingSilver, -7.2, 0, -1.4, wingG);
  wingMesh.rotation.y = 0.28; wingMesh.rotation.z = 0.05;
  // Jet engine nacelle slung under wing
  const eng = add(new THREE.CylinderGeometry(0.85, 0.78, 3.2, 20), M.wingSilver, -4.8, -0.55, 0.2, wingG);
  eng.rotation.x = Math.PI / 2;
  const engTip = add(new THREE.TorusGeometry(0.82, 0.08, 10, 24), M.wingletOrange, -4.8, -0.55, 1.8, wingG);
  // Swept orange winglet
  const winglet = add(new THREE.BoxGeometry(0.22, 2.2, 1.6), M.wingletOrange, -14.8, 1.35, -3.5, wingG);
  winglet.rotation.z = 0.32; winglet.rotation.y = 0.28;
  const beacon = add(new THREE.SphereGeometry(0.18, 12, 10), M.beaconRed, -15.0, 2.35, -3.5, wingG, { cast: false, ndSkip: true });
  cabinGroup.userData.wingG = wingG;
  cabinGroup.userData.beacon = beacon;
}

// Painted clouds outside the window (moving past at 30,000 ft!)
const clouds = [];
{
  const r = P.rng(77);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400;
    const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.15); pen.g.translate(-300, -200);
    T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 0.667),
      new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false })
    );
    const z0 = -160 + i * 24 + (r() - 0.5) * 12;
    const x0 = -35 - r() * 95;
    const y0 = -12 + r() * 34;
    m.position.set(x0, y0, z0);
    m.scale.setScalar(26 + r() * 32);
    m.userData.ndSkip = true;
    m.userData.baseZ = z0;
    m.userData.speed = 0.45 + r() * 0.45;
    cabinGroup.add(m);
    clouds.push(m);
  }
}

// ============================================================================
// WORLD B: ALTRAWARE SIGNATURE 3D BLUEPRINT / X-RAY TRIPLE-PANE CUTAWAY
// ============================================================================
const xrayGroup = new THREE.Group();
scene.add(xrayGroup);

// Glowing blueprint floor grid + circular technical reticle
const bpFloor = add(new THREE.PlaneGeometry(80, 80), M.blueprintFloor, 0, -2.2, 0, xrayGroup, { cast: false, recv: false, ndSkip: true });
bpFloor.rotation.x = -Math.PI / 2;

for (const rad_ of [2.2, 3.6, 5.2]) {
  const ring = add(new THREE.RingGeometry(rad_ - 0.025, rad_, 64), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.35, side: THREE.DoubleSide }), 0, -2.16, 0, xrayGroup, { cast: false, recv: false, ndSkip: true });
  ring.rotation.x = -Math.PI / 2;
}

// Helper to build a single stylized oval acrylic window pane with metallic rim (optional bleed hole cutout!)
function makeGlassPane(withHole = false, glassMat = M.glassOuter, rimColor = '#38bdf8') {
  const g = new THREE.Group();
  // Glass body shape
  const s = new THREE.Shape();
  s.absellipse(0, 0, 0.92, 1.28, 0, Math.PI * 2, false, 0);
  if (withHole) {
    const hole = new THREE.Path();
    hole.absellipse(0, -0.78, 0.095, 0.095, 0, Math.PI * 2, true, 0);
    s.holes.push(hole);
  }
  const glassGeo = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
  glassGeo.center();
  // Rotate so pane lies in YZ plane (normal along X: left = outside -X, right = cabin +X)
  glassGeo.rotateY(Math.PI / 2);
  const glassMesh = add(glassGeo, glassMat, 0, 0, 0, g, { cast: false, ndSkip: true });

  // Outer blueprint frame rim (ring shape)
  const rimS = new THREE.Shape();
  rimS.absellipse(0, 0, 1.03, 1.39, 0, Math.PI * 2, false, 0);
  const innerCut = new THREE.Path();
  innerCut.absellipse(0, 0, 0.91, 1.27, 0, Math.PI * 2, true, 0);
  rimS.holes.push(innerCut);
  const rimGeo = new THREE.ExtrudeGeometry(rimS, { depth: 0.13, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 });
  rimGeo.center();
  rimGeo.rotateY(Math.PI / 2);
  const rimMesh = add(rimGeo, toon({ color: rimColor }), 0, 0, 0, g);

  if (withHole) {
    // Glowing golden collar highlighting the tiny bleed hole!
    const collar = add(new THREE.TorusGeometry(0.115, 0.028, 12, 32), M.holeGold, 0, -0.78, 0, g, { cast: false, ndSkip: true });
    collar.rotation.y = Math.PI / 2;
    g.userData.collar = collar;
  }
  g.userData.glassMesh = glassMesh;
  g.userData.rimMesh = rimMesh;
  return g;
}

const assembly = new THREE.Group();
assembly.position.set(0, 0.45, 0);
xrayGroup.add(assembly);

const paneOuter = makeGlassPane(false, M.glassOuter.clone(), '#3b82f6'); // -X (outside sky side, takes 100% pressure!)
const paneMid = makeGlassPane(true, M.glassMid.clone(), '#fbbf24');      // 0  (middle bleed-hole pane!)
const paneInner = makeGlassPane(false, M.glassInner.clone(), '#38bdf8'); // +X (cabin side scratch guard!)
assembly.add(paneOuter, paneMid, paneInner);

// Connecting blueprint guide rails between the 3 exploded panes
const rails = [];
for (const [ry, rz] of [[1.35, 0], [-1.35, 0], [0, 1.0], [0, -1.0]]) {
  const r = add(new THREE.CylinderGeometry(0.012, 0.012, 2.4, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45 }), 0, ry, rz, assembly, { cast: false, ndSkip: true });
  r.rotation.z = Math.PI / 2;
  rails.push(r);
}

// 3D Pressure Flow Spheres + Arrows (flowing from Cabin +X through the middle bleed hole into the gap!)
const flowParticles = [];
for (let i = 0; i < 18; i++) {
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.20, 10), M.arrowCyan);
  cone.rotation.z = Math.PI / 2; // pointing toward -X (from cabin toward outer pane)
  cone.userData.ndSkip = true;
  assembly.add(cone);
  flowParticles.push({ mesh: cone, phase: i / 18, row: i % 3 });
}

// 3D Crimson Rubber Plug (slams into the middle bleed hole on "Plug it...")
const plugGroup = new THREE.Group();
assembly.add(plugGroup);
{
  const body = add(new THREE.CylinderGeometry(0.095, 0.14, 0.46, 16), M.plugRed, 0, 0, 0, plugGroup);
  body.rotation.z = Math.PI / 2;
  const cap = add(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 16), toon({ color: '#b91c1c' }), 0.24, 0, 0, plugGroup);
  cap.rotation.z = Math.PI / 2;
}
plugGroup.position.set(1.6, -0.78, 0);
plugGroup.visible = false;

// 3D Spider-web Crack Lines on the Outer Structural Pane (expand as pressure spikes!)
const crackGroup = new THREE.Group();
paneOuter.add(crackGroup);
crackGroup.position.set(0.06, 0, 0);
const crackLines = [];
{
  const r = P.rng(101);
  for (let i = 0; i < 11; i++) {
    const a = (i / 11) * Math.PI * 2 + (r() - 0.5) * 0.25;
    const len = 0.55 + r() * 0.58;
    const midA = a + (r() - 0.5) * 0.35;
    const seg1 = add(new THREE.BoxGeometry(0.03, len * 0.55, 0.032), M.crackGlow, 0, Math.sin(a) * len * 0.25, Math.cos(a) * len * 0.25, crackGroup, { cast: false, ndSkip: true });
    seg1.rotation.x = Math.atan2(Math.cos(a), Math.sin(a));
    const seg2 = add(new THREE.BoxGeometry(0.025, len * 0.5, 0.024), M.crackGlow, 0, Math.sin(a) * len * 0.62, Math.cos(midA) * len * 0.62, crackGroup, { cast: false, ndSkip: true });
    seg2.rotation.x = Math.atan2(Math.cos(midA), Math.sin(midA));
    crackLines.push(seg1, seg2);
  }
}
crackGroup.visible = false;

// 24 Exploding 3D Cel-Shaded Glass Shards (stay boldly visible across screen during shatter!)
const shards = [];
{
  const r = P.rng(202);
  for (let i = 0; i < 24; i++) {
    const sGeo = new THREE.ConeGeometry(0.24 + r() * 0.24, 0.52 + r() * 0.34, 3);
    sGeo.scale(0.24, 1, 0.9);
    const sh = add(sGeo, M.shardGlass, 0, (r() - 0.5) * 1.6, (r() - 0.5) * 1.2, paneOuter, { cast: false });
    sh.userData.p0 = sh.position.clone();
    // Spread dramatically across center-frame (+X, +Y, +Z toward viewer!)
    sh.userData.vel = new THREE.Vector3(0.4 + (r() - 0.25) * 2.8, (r() - 0.2) * 2.6, 1.2 + r() * 2.4);
    sh.userData.rot = new THREE.Vector3((r() - 0.5) * 12, (r() - 0.5) * 12, (r() - 0.5) * 12);
    sh.visible = false;
    shards.push(sh);
  }
}

// 3D Floating Analog PSI Pressure Gauge (cleanly framed above the triple-pane assembly)
const gaugeG = new THREE.Group();
gaugeG.position.set(0.0, 2.38, 0.45);
gaugeG.scale.setScalar(0.82);
gaugeG.rotation.y = -0.22;
xrayGroup.add(gaugeG);
{
  const rim = add(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 32), M.gaugeRim, 0, 0, 0, gaugeG);
  rim.rotation.x = Math.PI / 2;
  const face = add(new THREE.CircleGeometry(0.50, 32), M.gaugeFace, 0, 0, 0.08, gaugeG, { cast: false, ndSkip: true });
  // Pivot group for rotating needle
  const needlePiv = new THREE.Group();
  needlePiv.position.set(0, 0, 0.10);
  gaugeG.add(needlePiv);
  add(new THREE.BoxGeometry(0.045, 0.38, 0.02), M.needle, 0, 0.16, 0, needlePiv, { cast: false, ndSkip: true });
  add(new THREE.CylinderGeometry(0.06, 0.06, 0.04, 16), M.gaugeRim, 0, 0, 0.01, needlePiv, { cast: false, ndSkip: true }).rotation.x = Math.PI / 2;
  gaugeG.userData.needlePiv = needlePiv;
}

// ---------- 2D character & HUD cards ----------
const CW = 1200, CH = 2000, CM = 2.25;
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.55));
class Card {
  constructor() {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: false });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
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

// ---------- render targets & post (cel ink + grade + DOF) ----------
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

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  inkU.inkCol.value.set(L.ink || '#090c14');
}
function placeSun(L, focus) {
  const az = rx(L.az), el = rx(L.el);
  tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 40); sun.target.position.copy(focus);
  const ext = L.shadowExt || 14, sc = sun.shadow.camera;
  sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 120; sc.updateProjectionMatrix();
}

function worldState(W_, f) {
  const isCabin = W_.mode === 'cabin';
  cabinGroup.visible = isCabin;
  xrayGroup.visible = !isCabin;

  if (isCabin) {
    // Subtle aircraft turbulence + wing flex + streaming clouds + blinking beacon
    cabinGroup.userData.wingG.rotation.z = Math.sin(f * 0.08) * 0.018;
    cabinGroup.userData.beacon.visible = (f % 24) < 7;
    const pulse = 1 + 0.22 * Math.sin(f * 0.28);
    cabinGroup.userData.holeRing.scale.setScalar(pulse);
    for (const c of clouds) {
      let z = c.userData.baseZ + f * c.userData.speed;
      if (z > 180) z -= 360;
      c.position.z = z;
      c.quaternion.copy(camera.quaternion);
    }
  } else {
    // Exploded 3-pane assembly animation!
    const sep = 0.22 + W_.explode * 0.92;
    paneOuter.position.x = -sep;
    paneMid.position.x = 0;
    paneInner.position.x = sep;

    // Gentle engineering showcase hover & slight yaw
    assembly.rotation.y = W_.yaw || 0;
    assembly.position.y = 0.45 + Math.sin(f * 0.08) * 0.04;

    // Pulsing golden bleed-hole collar
    if (paneMid.userData.collar) {
      const sc = 1 + 0.16 * Math.sin(f * 0.32);
      paneMid.userData.collar.scale.setScalar(sc);
    }

    // Stress color shift on Outer Pane as pressure spikes!
    const stress = W_.stress || 0;
    const gMat = paneOuter.userData.glassMesh.material;
    gMat.color.set('#7dd3fc').lerp(new THREE.Color('#ff2b4a'), stress);
    gMat.opacity = 0.42 + stress * 0.35;
    paneOuter.userData.glassMesh.visible = W_.shatter < 0.08;

    // Pressure flow arrows: smooth through bleed hole when open, chaotic crimson when plugged!
    const plugged = W_.plug > 0.7;
    flowParticles.forEach((fp, i) => {
      const m = fp.mesh;
      const u = ((f * (plugged ? 0.035 : 0.018)) + fp.phase) % 1;
      if (!plugged) {
        m.material = M.arrowCyan;
        const x = sep * 1.25 - u * (sep * 2.15);
        // Funnel down toward the bleed hole at y=-0.78 as particles pass x=0!
        const funnel = Math.exp(-Math.pow(x / 0.55, 2));
        const yBase = (fp.row - 1) * 0.65;
        const y = THREE.MathUtils.lerp(yBase, -0.78, funnel * 0.92);
        const z = Math.sin(u * Math.PI * 2 + i) * 0.35 * (1 - funnel * 0.85);
        m.position.set(x, y, z);
        m.scale.setScalar(0.85 + 0.25 * Math.sin(u * Math.PI));
        m.rotation.set(0, 0, Math.PI / 2);
      } else {
        m.material = M.arrowRed;
        // Trapped pressure pounding against the outer pane (-sep)!
        const jitter = Math.sin(f * 0.9 + i * 2.1) * 0.09;
        const x = -sep * 0.55 + Math.cos(f * 0.45 + i) * 0.32;
        const y = -0.7 + (i / 18) * 1.55 + jitter;
        const z = Math.sin(f * 0.5 + i * 1.7) * 0.55;
        m.position.set(x, y, z);
        m.scale.setScalar(1.05 + 0.2 * stress);
      }
      m.visible = W_.shatter < 0.15;
    });

    // Red rubber plug slamming into the middle bleed hole
    plugGroup.visible = W_.plug > 0.01;
    if (plugGroup.visible) {
      plugGroup.position.set(THREE.MathUtils.lerp(1.75, 0.12, W_.plug), -0.78, 0);
      plugGroup.scale.setScalar(0.8 + 0.25 * W_.plug);
    }

    // Spider-web cracks spreading on outer pane
    crackGroup.visible = W_.crack > 0.02 && W_.shatter < 0.08;
    if (crackGroup.visible) {
      crackGroup.scale.setScalar(0.15 + W_.crack * 0.95);
    }

    // 24 Exploding 3D Glass Shards on "shatters!"
    shards.forEach((sh) => {
      sh.visible = W_.shatter >= 0.08;
      if (sh.visible) {
        const t = W_.shatter;
        sh.position.copy(sh.userData.p0)
          .addScaledVector(sh.userData.vel, t)
          .add(new THREE.Vector3(0, -2.4 * t * t, 0));
        sh.rotation.set(sh.userData.rot.x * t, sh.userData.rot.y * t, sh.userData.rot.z * t);
      }
    });

    // PSI Gauge rotation: +2.0 rad (left safe) -> -2.0 rad (right red danger!)
    gaugeG.visible = W_.gauge !== false;
    const pAngle = THREE.MathUtils.lerp(1.55, -2.15, W_.psi || 0.25) + (stress > 0.5 ? Math.sin(f * 2.1) * 0.12 : 0);
    gaugeG.userData.needlePiv.rotation.z = pAngle;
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
    c.mesh.castShadow = a.shadow !== false;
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
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);

  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);

  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;

  const D = dofAt(f);
  inkU.px.value = 2.2; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);

  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
