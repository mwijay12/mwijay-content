// Zack D. Films-Style Swahili Proof-of-Concept: REAL HDRI + PBR Textures + RIGGED Human GLB!
// Duration: 7.24s (217 frames @ 30fps)
// Uses Three.js AnimationMixer (baked Mixamo 'idle' + 'headShake') + additive bone posing +
// procedural wrinkled 3D anatomical brain & pulsing arteries + Poly Haven CC0 HDRI!
import * as THREE from './lib/three.module.js';
import { applyStudioHDRI, makePBRMaterials, loadRiggedHumanGLB } from './engine/pbr_studio.js';

const W = 1080, H = 1920;
const outCanvas = document.getElementById('c');
const ctx = outCanvas.getContext('2d');
const glCanvas = document.getElementById('gl');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };

const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setPixelRatio(1);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#dbe4ee');
scene.fog = new THREE.Fog('#dbe4ee', 5.5, 16.0);

const camera = new THREE.PerspectiveCamera(36, W / H, 0.05, 50);

const key = new THREE.DirectionalLight('#fffaf2', 2.2);
key.position.set(2.4, 4.2, 3.2);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
key.shadow.bias = -0.0005;
scene.add(key);

const rim = new THREE.DirectionalLight('#38bdf8', 1.6);
rim.position.set(-3.0, 2.6, -2.5);
scene.add(rim);

const brainGlow = new THREE.PointLight('#ef4444', 0.0, 3.5);
scene.add(brainGlow);

const floorMat = new THREE.MeshPhysicalMaterial({
  color: '#cbd5e1', roughness: 0.24, metalness: 0.06, clearcoat: 0.55, clearcoatRoughness: 0.18, envMapIntensity: 1.0,
});
const floor = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 6.5, 0.1, 64), floorMat);
floor.position.y = -0.05;
floor.receiveShadow = true;
scene.add(floor);

let HUMAN = null, MIXER = null, IDLE_ACT = null, SHAKE_ACT = null;
let CUP = null, BRAIN_GROUP = null;
let VESSELS = [], PAIN_RINGS = [], FROST_PARTICLES = [], bodyMats = [];
let PBR = null;
let BONES = {};

function buildIcedCup(pbr) {
  const grp = new THREE.Group();
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: '#e0f2fe', transparent: true, opacity: 0.44, roughness: 0.08, metalness: 0.05,
    clearcoat: 1.0, clearcoatRoughness: 0.04, envMapIntensity: 1.9,
  });
  grp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.038, 0.145, 28), glassMat));
  const liquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.046, 0.034, 0.115, 24),
    new THREE.MeshPhysicalMaterial({ color: '#0284c7', emissive: '#0369a1', emissiveIntensity: 0.60, roughness: 0.14, clearcoat: 0.9 })
  );
  liquid.position.y = -0.008;
  grp.add(liquid);
  const iceMat = new THREE.MeshPhysicalMaterial({ color: '#bae6fd', roughness: 0.08, clearcoat: 1.0, transparent: true, opacity: 0.88 });
  for (let i = 0; i < 3; i++) {
    const ic = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.025), iceMat);
    ic.position.set((i - 1) * 0.014, 0.034 + (i % 2) * 0.012, (i - 1) * 0.01);
    ic.rotation.set(i * 0.7, i * 1.1, 0.4);
    grp.add(ic);
  }
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.20, 12), pbr.satinCrimson);
  straw.position.set(0.01, 0.065, 0);
  straw.rotation.z = -0.18;
  grp.add(straw);
  return grp;
}

/** Procedural smooth-shaded organic cerebral hemisphere with wet PBR gyri/sulci folds! */
function makeBrainBumpTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#909090'; g.fillRect(0, 0, 512, 512);
  g.lineCap = 'round';
  for (let i = 0; i < 42; i++) {
    const y0 = (i / 42) * 512;
    g.strokeStyle = i % 2 === 0 ? '#282828' : '#e6e6e6';
    g.lineWidth = i % 2 === 0 ? 7 : 10;
    g.beginPath();
    for (let x = 0; x <= 512; x += 16) {
      const yy = y0 + Math.sin(x * 0.045 + i * 1.7) * 18 + Math.cos(x * 0.022 - i) * 10;
      if (x === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
    }
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}
const BRAIN_BUMP = makeBrainBumpTex();

function makeWrinkledHemisphere(side) {
  // Indexed SphereGeometry -> 100% silky smooth vertex normals (zero faceted triangles!)
  const geo = new THREE.SphereGeometry(0.064, 52, 40);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    v.x *= 0.74; v.y *= 0.84; v.z *= 1.18;
    const f1 = Math.sin(v.x * 74 + v.z * 36) * Math.cos(v.y * 62 - v.z * 38);
    const f2 = Math.sin(v.z * 86 + v.y * 48) * Math.cos(v.x * 58 + 1.2);
    const ridge = (1.0 - Math.abs(f1)) * 0.0046 + (1.0 - Math.abs(f2)) * 0.0024;
    const dir = v.clone().normalize();
    v.addScaledVector(dir, ridge);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const mat = new THREE.MeshPhysicalMaterial({
    color: '#fb7185', emissive: '#881337', emissiveIntensity: 0.22,
    bumpMap: BRAIN_BUMP, bumpScale: 0.006,
    roughness: 0.24, metalness: 0.02, clearcoat: 0.85, clearcoatRoughness: 0.14, envMapIntensity: 1.4,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(side * 0.036, 0.032, -0.008);
  return mesh;
}

function buildAnatomicalBrainCutaway() {
  const grp = new THREE.Group();
  grp.add(makeWrinkledHemisphere(-1));
  grp.add(makeWrinkledHemisphere(1));

  // Sinuous organic 3D blood vessels traveling from mouth roof (palate) up into both hemispheres!
  const paths = [
    [new THREE.Vector3(0, -0.088, 0.046), new THREE.Vector3(-0.018, -0.048, 0.038), new THREE.Vector3(-0.034, -0.004, 0.028), new THREE.Vector3(-0.044, 0.042, 0.015), new THREE.Vector3(-0.028, 0.074, -0.012)],
    [new THREE.Vector3(0, -0.088, 0.046), new THREE.Vector3(0.018, -0.048, 0.038), new THREE.Vector3(0.034, -0.004, 0.028), new THREE.Vector3(0.044, 0.042, 0.015), new THREE.Vector3(0.028, 0.074, -0.012)],
    [new THREE.Vector3(0, -0.088, 0.046), new THREE.Vector3(0.006, -0.036, 0.046), new THREE.Vector3(-0.005, 0.012, 0.052), new THREE.Vector3(0.0, 0.062, 0.036)],
    [new THREE.Vector3(-0.034, -0.004, 0.028), new THREE.Vector3(-0.062, 0.022, 0.008), new THREE.Vector3(-0.054, 0.054, -0.024)],
    [new THREE.Vector3(0.034, -0.004, 0.028), new THREE.Vector3(0.062, 0.022, 0.008), new THREE.Vector3(0.054, 0.054, -0.024)],
  ];
  VESSELS = paths.map((pts, idx) => {
    const curve = new THREE.CatmullRomCurve3(pts);
    const mat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.95, roughness: 0.18, clearcoat: 0.95,
    });
    const r = idx < 3 ? 0.0062 : 0.0042;
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, r, 10, false), mat);
    grp.add(tube);
    return { mesh: tube, mat };
  });

  // Translucent red pain shockwave rings pulsing around forehead
  PAIN_RINGS = [];
  for (let i = 0; i < 3; i++) {
    const rm = new THREE.MeshBasicMaterial({ color: '#ef4444', transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.105, 0.118, 48), rm);
    ring.position.set(0, 0.032, 0.06);
    grp.add(ring);
    PAIN_RINGS.push({ mesh: ring, mat: rm, idx: i });
  }

  // Rising cold frost spheres along the palate-to-brain pathway
  FROST_PARTICLES = [];
  const fMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.90 });
  for (let i = 0; i < 16; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.0065, 10, 10), fMat);
    grp.add(p);
    FROST_PARTICLES.push({ mesh: p, phase: i / 16, side: (i % 2 === 0 ? -1 : 1) * (0.010 + (i % 3) * 0.007) });
  }

  return grp;
}

async function init() {
  await document.fonts.ready;
  await applyStudioHDRI(renderer, scene, './assets/studio_small_09_1k.hdr', 1.25, false);
  PBR = makePBRMaterials();

  HUMAN = await loadRiggedHumanGLB('./assets/xbot_rigged.glb');
  // Map bones cleanly ignoring any Mixamo prefix / colon variations!
  const findBone = (suffix) => Object.entries(HUMAN.bones).find(([k]) => k.endsWith(suffix))?.[1];
  BONES = {
    head: findBone('Head'),
    neck: findBone('Neck'),
    spine2: findBone('Spine2'),
    rArm: findBone('RightArm'),
    rFore: findBone('RightForeArm'),
    rHand: findBone('RightHand'),
    lArm: findBone('LeftArm'),
    lFore: findBone('LeftForeArm'),
    lHand: findBone('LeftHand'),
  };

  // Setup AnimationMixer with real Mixamo 'idle' + 'headShake' animations (NO T-pose!)
  MIXER = new THREE.AnimationMixer(HUMAN.root);
  const idleClip = HUMAN.animations.find((a) => a.name === 'idle') || HUMAN.animations[0];
  const shakeClip = HUMAN.animations.find((a) => a.name === 'headShake');
  if (idleClip) {
    IDLE_ACT = MIXER.clipAction(idleClip);
    IDLE_ACT.play();
  }
  if (shakeClip) {
    SHAKE_ACT = MIXER.clipAction(shakeClip);
    SHAKE_ACT.setEffectiveWeight(0.0);
    SHAKE_ACT.play();
  }

  bodyMats = [];
  HUMAN.root.traverse((obj) => {
    if (obj.isMesh) {
      const isJoint = obj.name.toLowerCase().includes('joint');
      const m = isJoint
        ? new THREE.MeshPhysicalMaterial({
            color: '#94a3b8', metalness: 0.88, roughness: 0.22, clearcoat: 0.45,
            envMapIntensity: 1.4, transparent: true, opacity: 1.0,
          })
        : new THREE.MeshPhysicalMaterial({
            color: '#d9a482', roughness: 0.42, metalness: 0.02,
            sheen: 0.4, sheenRoughness: 0.55, clearcoat: 0.14, envMapIntensity: 1.0,
            transparent: true, opacity: 1.0,
          });
      obj.material = m;
      bodyMats.push({ mat: m, isJoint });
    }
  });
  scene.add(HUMAN.root);

  CUP = buildIcedCup(PBR);
  scene.add(CUP);

  BRAIN_GROUP = buildAnatomicalBrainCutaway();
  BRAIN_GROUP.visible = false;
  scene.add(BRAIN_GROUP);

  window.ready = true;
}

const CAPTIONS = [
  { a: 0,   b: 78,  text: 'Unajua unapokunywa kinywaji cha baridi sana haraka,' },
  { a: 80,  b: 152, text: 'mishipa ya damu kichwani inabana ghafla' },
  { a: 154, b: 217, text: 'na kukuleta maumivu ya brain freeze?' },
];

function drawOverlay(f) {
  ctx.drawImage(glCanvas, 0, 0);

  ctx.save();
  const isFreeze = f >= 152;
  const isXray = f >= 78 && f < 152;
  const badgeText = isFreeze ? 'BRAIN FREEZE • MAUMIVU YA GHAFLA' : isXray ? 'X-RAY • MISHIPA YA KICHWA INABANA' : 'SIRI YA MWILI • 3D RIGGED GLB + HDRI';
  const badgeCol = isFreeze ? '#dc2626' : isXray ? '#0284c7' : '#0f172a';
  ctx.font = '800 26px AltraSans, sans-serif';
  const tw = ctx.measureText(badgeText).width + 64;
  ctx.fillStyle = badgeCol;
  ctx.beginPath(); ctx.roundRect((W - tw) / 2, 118, tw, 58, 29); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, W / 2, 147);
  ctx.restore();

  const cap = CAPTIONS.find((c) => f >= c.a && f <= c.b);
  if (!cap) return;
  ctx.save();
  ctx.font = '800 38px AltraSans, sans-serif';
  const words = cap.text.split(' ');
  const lines = []; let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > 820 && cur) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  const lh = 48, maxW = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const pw = Math.min(920, maxW + 76), ph = lines.length * lh + 34;
  const px = (W - pw) / 2, py = 1620 - ph / 2;
  ctx.shadowColor = 'rgba(0,0,0,0.42)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 22); ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, W / 2, py + 17 + lh * (i + 0.5)));
  ctx.restore();
}

window.renderFrame = function renderFrame(f) {
  const t = f / 30;
  const drinkK = smooth(4, 34, f) * (1 - smooth(86, 108, f));
  const xrayK = smooth(76, 98, f);
  const painK = smooth(148, 174, f);

  // 1. REAL MIXAMO RIGGED SKELETON ANIMATION (deterministic setTime -> zero T-pose!)
  if (SHAKE_ACT) SHAKE_ACT.setEffectiveWeight(painK * 0.85);
  if (MIXER) MIXER.setTime(t);

  // Additive expressive bone posing layered cleanly ON TOP of the natural Mixamo 'idle' posture!
  if (BONES.spine2) BONES.spine2.rotation.x += lerp(0, -0.16, painK);
  if (BONES.head) BONES.head.rotation.x += lerp(0, -0.10, drinkK) + lerp(0, -0.22, painK);
  // Lift right arm naturally to hold icy cup, then BOTH arms up toward temples on Brain Freeze!
  if (BONES.rArm) {
    BONES.rArm.rotation.x -= drinkK * 1.05 + painK * 1.45;
    BONES.rArm.rotation.z += drinkK * 0.25 + painK * 0.35;
  }
  if (BONES.rFore) {
    BONES.rFore.rotation.z += drinkK * 1.05 + painK * 1.25;
  }
  if (BONES.lArm) {
    BONES.lArm.rotation.x -= painK * 1.45;
    BONES.lArm.rotation.z -= painK * 0.35;
  }
  if (BONES.lFore) {
    BONES.lFore.rotation.z -= painK * 1.25;
  }

  HUMAN.root.updateMatrixWorld(true);

  const headPos = new THREE.Vector3();
  if (BONES.head) BONES.head.getWorldPosition(headPos);
  else headPos.set(0, 1.56, 0);

  // Attach cup cleanly near his right hand lifted toward mouth during Shot 1
  CUP.visible = f < 104;
  if (BONES.rHand) {
    const handPos = new THREE.Vector3();
    BONES.rHand.getWorldPosition(handPos);
    CUP.position.lerpVectors(
      handPos.clone().add(new THREE.Vector3(0.02, 0.04, 0.05)),
      new THREE.Vector3(headPos.x - 0.03, headPos.y - 0.05, headPos.z + 0.16),
      drinkK * 0.72
    );
  } else {
    CUP.position.set(lerp(0.18, 0.02, drinkK), lerp(1.18, headPos.y - 0.06, drinkK), 0.20);
  }
  CUP.rotation.z = lerp(0.05, 0.24, drinkK);

  // 2. ZACK D. X-RAY TRANSLUCENT GLASS SKIN + WRINKLED 3D BRAIN & PULSING ARTERIES!
  const skinOpacity = lerp(1.0, 0.20, xrayK * (1 - painK * 0.35));
  const jointOpacity = lerp(1.0, 0.14, xrayK);
  for (const bm of bodyMats) {
    if (bm.isJoint) {
      bm.mat.opacity = jointOpacity;
    } else {
      bm.mat.opacity = skinOpacity;
      bm.mat.color.set(xrayK > 0.35 ? '#93c5fd' : '#d9a482');
      bm.mat.roughness = lerp(0.42, 0.10, xrayK);
      bm.mat.clearcoat = lerp(0.14, 1.0, xrayK);
    }
  }
  const bgC = new THREE.Color('#e2eaf2').lerp(new THREE.Color('#081529'), xrayK).lerp(new THREE.Color('#1c0d1b'), painK);
  scene.background = bgC;
  scene.fog.color.copy(bgC);

  // Position wrinkled 3D brain snugly inside the upper cranium above the neck joint!
  BRAIN_GROUP.visible = xrayK > 0.05;
  BRAIN_GROUP.position.copy(headPos).add(new THREE.Vector3(0, 0.095, 0.005));
  if (BONES.head) BRAIN_GROUP.quaternion.copy(BONES.head.getWorldQuaternion(new THREE.Quaternion()));

  const constrict = smooth(94, 148, f);
  const pulse = 0.5 + 0.5 * Math.sin(t * 15.0);
  for (const v of VESSELS) {
    const rScale = lerp(1.0, 0.58, constrict) + painK * pulse * 0.32;
    v.mesh.scale.set(rScale, 1.0, rScale);
    v.mat.color.set(constrict > 0.32 ? '#ef4444' : '#38bdf8');
    v.mat.emissive.set(constrict > 0.32 ? '#dc2626' : '#0284c7');
    v.mat.emissiveIntensity = lerp(0.9, 2.4, constrict) + painK * pulse * 1.5;
  }
  brainGlow.position.copy(BRAIN_GROUP.position);
  brainGlow.intensity = xrayK * 1.8 + painK * (1.4 + pulse * 1.6);
  brainGlow.color.set(constrict > 0.32 ? '#ef4444' : '#38bdf8');

  for (const fp of FROST_PARTICLES) {
    const k = (t * 0.95 + fp.phase) % 1;
    fp.mesh.position.set(fp.side * (1 - k * 0.45), lerp(-0.088, 0.072, k), lerp(0.052, 0.015, k));
    fp.mesh.visible = xrayK > 0.1 && f < 178;
  }
  for (const pr of PAIN_RINGS) {
    const k = (t * 1.45 + pr.idx / 3) % 1;
    pr.mesh.scale.setScalar(0.55 + k * 2.1);
    pr.mat.opacity = painK * (1 - k) * 0.78;
  }

  // 3. CINEMATIC ZACK D. 3D CAMERA CHOREOGRAPHY
  if (f < 79) {
    const p = smooth(0, 78, f);
    camera.position.set(lerp(0.62, 0.30, p), lerp(1.48, 1.58, p), lerp(1.88, 1.24, p));
    camera.lookAt(0, lerp(1.38, 1.56, p), 0);
  } else if (f < 155) {
    const p = smooth(79, 154, f);
    const ang = lerp(0.28, -0.56, p);
    const r = lerp(0.76, 0.56, p);
    camera.position.set(Math.sin(ang) * r, headPos.y + 0.11, Math.cos(ang) * r);
    camera.lookAt(headPos.x, headPos.y + 0.09, headPos.z);
  } else {
    const p = smooth(155, 216, f);
    camera.position.set(lerp(-0.34, 0.22, p), lerp(headPos.y + 0.08, 1.52, p), lerp(0.84, 1.58, p));
    camera.lookAt(0, lerp(headPos.y + 0.06, 1.46, p), 0);
  }

  renderer.render(scene, camera);
  drawOverlay(f);
};

init().catch((err) => { console.error(err); window.err = String(err); });
