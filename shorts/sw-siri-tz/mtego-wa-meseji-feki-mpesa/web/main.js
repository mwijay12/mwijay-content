// "Mtego wa Meseji Feki ya M-Pesa" — Altraware Niche 3 (sw-siri-tz) Track A short.
// 5 worlds: warm Dar duka -> cold SMS macro -> cobalt SMS-header X-ray -> red scammer den
// -> emerald verification lab -> warm Faida POS payoff. 1496 frames @ 30fps.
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
  const d = new Uint8Array([106, 106, 106, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 2, 1);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return t;
})();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeBlueprintGridTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#071730'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(56, 189, 248, 0.15)'; g.lineWidth = 2;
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

function makeEmeraldGridTex() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#04140f'; g.fillRect(0, 0, 512, 512);
  g.strokeStyle = 'rgba(16, 185, 129, 0.16)'; g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke();
    g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke();
  }
  g.strokeStyle = 'rgba(16, 185, 129, 0.38)'; g.lineWidth = 3;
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

function makeScreenTex(real) {
  return canvasTex(1024, 2048, (g) => {
    const accent = real ? '#10b981' : '#ef233c';
    const accentSoft = real ? '#6ee7b7' : '#fca5a5';
    const bg = real ? '#041b14' : '#1a0a10';
    g.fillStyle = bg; g.fillRect(0, 0, 1024, 2048);
    g.fillStyle = real ? '#06271d' : '#2a0d16'; g.fillRect(0, 0, 1024, 210);
    g.fillStyle = '#94a3b8'; g.font = '700 38px Consolas, monospace';
    g.textAlign = 'left'; g.fillText('14:32', 54, 78);
    g.textAlign = 'right'; g.fillText('4G   92%', 970, 78);

    // Sender header block
    g.fillStyle = real ? '#064e3b' : '#3d101b';
    g.fillRect(34, 132, 956, 300);
    g.strokeStyle = accent; g.lineWidth = 12; g.strokeRect(34, 132, 956, 300);
    g.textAlign = 'center';
    g.fillStyle = accentSoft; g.font = '800 34px Consolas, monospace';
    g.fillText(real ? 'MTUMAJI ALIYETHIBITISHWA' : 'MTUMAJI · NAMBA YA KAWAIDA', 512, 206);
    g.fillStyle = '#ffffff'; g.font = '900 96px Arial Black, sans-serif';
    g.fillText(real ? 'M-PESA' : '+255 712 884 190', 512, 316);
    g.fillStyle = accentSoft; g.font = '700 38px Consolas, monospace';
    g.fillText(real ? 'JINA RASMI + NAMBA YA MUAMALA' : 'HAKUNA JINA LA M-PESA', 512, 390);

    // Message bubble
    g.fillStyle = real ? '#0b3a2c' : '#3a1220';
    g.beginPath(); g.roundRect(60, 500, 904, 690, 46); g.fill();
    g.strokeStyle = accent; g.lineWidth = 7; g.stroke();
    g.textAlign = 'left'; g.fillStyle = '#f8fafc';
    const lines = real
      ? ['Umepokea TSh 150,000.00', 'kutoka J. MWIJAGE.', 'Kumbukumbu: UB891KLM9', 'Salio jipya la M-Pesa', 'ni TSh 480,000.00.', 'Asante kwa kutumia M-Pesa.']
      : ['Umepokea TSh 150,000', 'kutoka JOHN DOE.', 'Salio jipya ni', 'TSh 480,000.', 'Meseji hii ni ya kawaida.', 'Hakuna namba ya muamala.'];
    lines.forEach((ln, i) => {
      g.font = i === 0 ? '800 54px Arial, sans-serif' : '600 46px Arial, sans-serif';
      g.fillText(ln, 112, 600 + i * 88);
    });

    // Verdict pill
    g.fillStyle = accent;
    g.beginPath(); g.roundRect(90, 1270, 844, 230, 40); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 128px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText(real ? 'HALISI' : 'FEKI!', 512, 1420);
    g.fillStyle = real ? '#052e22' : '#2a060c'; g.font = '800 44px Consolas, monospace';
    g.fillText(real ? 'MALIPO YAMETHIBITISHWA' : 'USITOE MZIGO', 512, 1478);

    // Bottom warning strip
    g.fillStyle = real ? 'rgba(16,185,129,0.16)' : 'rgba(239,35,60,0.16)';
    g.fillRect(0, 1660, 1024, 388);
    g.fillStyle = accentSoft; g.font = '800 46px Arial, sans-serif'; g.textAlign = 'center';
    g.fillText(real ? 'Hakiki salio kwenye app yako.' : 'Namba ya kawaida si M-Pesa.', 512, 1770);
    g.fillStyle = '#e2e8f0'; g.font = '700 38px Consolas, monospace';
    g.fillText(real ? 'M-PESA HAIKUOMBI PIN YAKO.' : 'MESEJI FEKI HUTENGENEZWA.', 512, 1840);
  });
}

function makeHeaderPlateTex(real) {
  return canvasTex(1024, 384, (g) => {
    const accent = real ? '#10b981' : '#ef233c';
    g.fillStyle = real ? 'rgba(4, 34, 26, 0.96)' : 'rgba(44, 6, 14, 0.96)';
    g.fillRect(0, 0, 1024, 384);
    g.strokeStyle = accent; g.lineWidth = 16; g.strokeRect(16, 16, 992, 352);
    g.fillStyle = accent; g.fillRect(44, 44, 180, 14);
    g.textAlign = 'center';
    g.fillStyle = '#94a3b8'; g.font = '800 34px Consolas, monospace';
    g.fillText(real ? 'SENDER ID' : 'SENDER ID', 512, 110);
    g.fillStyle = '#ffffff'; g.font = '900 86px Arial Black, sans-serif';
    g.fillText(real ? 'M-PESA' : '+255 712 884 190', 512, 214);
    g.fillStyle = accent; g.font = '800 38px Consolas, monospace';
    g.fillText(real ? 'VERIFIED · MUAMALA UB891KLM9' : 'NAMBA YA KAWAIDA · HAKUNA MUAMALA', 512, 302);
  });
}

function makePosTex(paid) {
  return canvasTex(1024, 768, (g) => {
    g.fillStyle = paid ? '#052e22' : '#0f172a'; g.fillRect(0, 0, 1024, 768);
    g.fillStyle = paid ? '#064e3b' : '#1e293b'; g.fillRect(0, 0, 1024, 132);
    g.fillStyle = paid ? '#6ee7b7' : '#38bdf8'; g.font = '900 54px Arial Black, sans-serif'; g.textAlign = 'left';
    g.fillText('FAIDA POS', 42, 88);
    g.fillStyle = paid ? '#10b981' : '#94a3b8'; g.font = '700 30px Consolas, monospace'; g.textAlign = 'right';
    g.fillText(paid ? 'MALIPO YAMETHIBITISHWA' : 'INAKUSUBIRI...', 984, 86);
    g.textAlign = 'left'; g.fillStyle = '#e2e8f0'; g.font = '700 40px Arial, sans-serif';
    g.fillText('Mteja: J. MWIJAGE', 42, 236);
    g.fillText('Kumbukumbu: UB891KLM9', 42, 306);
    g.fillStyle = paid ? '#34d399' : '#64748b'; g.font = '900 86px Arial Black, sans-serif';
    g.fillText('TSh 150,000', 42, 444);
    g.fillStyle = paid ? '#10b981' : '#334155';
    g.beginPath(); g.roundRect(42, 520, 940, 170, 30); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 60px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText(paid ? 'MALIPO YAMETHIBITISHWA' : 'SUBIRI UTHIBITISHE', 512, 628);
  });
}

function makeLaptopTex() {
  return canvasTex(1024, 640, (g) => {
    g.fillStyle = '#120309'; g.fillRect(0, 0, 1024, 640);
    g.strokeStyle = '#ff3b4e'; g.lineWidth = 8; g.strokeRect(12, 12, 1000, 616);
    g.fillStyle = '#ff3b4e'; g.font = '900 48px Arial Black, sans-serif'; g.textAlign = 'left';
    g.fillText('SMS GENERATOR v3', 44, 84);
    g.fillStyle = '#fca5a5'; g.font = '700 26px Consolas, monospace';
    g.fillText('> target: duka la mteja ...', 44, 140);
    const rows = [
      ['+255 712 884 190', 'TSh 150,000', 'SENT'],
      ['+255 755 210 774', 'TSh 80,000', 'SENT'],
      ['+255 684 331 902', 'TSh 320,000', 'SENT'],
      ['+255 713 004 118', 'TSh 45,000', 'SENT'],
      ['+255 786 552 341', 'TSh 210,000', 'SENT'],
    ];
    rows.forEach((r, i) => {
      const y = 210 + i * 76;
      g.fillStyle = i % 2 ? '#2a0a12' : '#1d060d'; g.fillRect(36, y - 44, 952, 64);
      g.fillStyle = '#fecdd3'; g.font = '700 30px Consolas, monospace'; g.fillText(r[0], 58, y);
      g.fillStyle = '#fda4af'; g.fillText(r[1], 470, y);
      g.fillStyle = '#ff3b4e'; g.fillText(r[2], 840, y);
    });
    g.fillStyle = '#ff3b4e'; g.font = '900 36px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('MESEJI FEKI ZINATENGENEZWA KWA PROGRAMU', 512, 590);
  });
}

function makeStreetTex() {
  return canvasTex(512, 512, (g) => {
    const sky = g.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#fbbf24'); sky.addColorStop(0.55, '#fb923c'); sky.addColorStop(1, '#7c2d12');
    g.fillStyle = sky; g.fillRect(0, 0, 512, 512);
    g.fillStyle = '#fef3c7'; g.beginPath(); g.arc(370, 150, 58, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#5b3a2e';
    const bl = [[10, 300, 90, 212], [110, 260, 70, 252], [195, 330, 110, 182], [320, 280, 80, 232], [410, 340, 100, 172]];
    bl.forEach(([x, y, w, h]) => g.fillRect(x, y, w, h));
    g.fillStyle = '#fde68a';
    for (let i = 0; i < 18; i++) g.fillRect(28 + (i % 6) * 76, 330 + Math.floor(i / 6) * 50, 12, 18);
    g.strokeStyle = '#3b1f14'; g.lineWidth = 16; g.lineCap = 'round';
    g.beginPath(); g.moveTo(70, 512); g.lineTo(96, 360); g.stroke();
    g.fillStyle = '#14532d';
    for (let i = 0; i < 6; i++) {
      g.save(); g.translate(96, 360); g.rotate((i - 2.5) * 0.42);
      g.beginPath(); g.ellipse(0, -56, 26, 78, 0, 0, Math.PI * 2); g.fill(); g.restore();
    }
    g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(0, 460, 512, 52);
  });
}

function makeSignTex() {
  return canvasTex(1024, 256, (g) => {
    g.fillStyle = '#0f3d3e'; g.fillRect(0, 0, 1024, 256);
    g.strokeStyle = '#f4a261'; g.lineWidth = 16; g.strokeRect(16, 16, 992, 224);
    g.fillStyle = '#fff7ed'; g.font = '900 92px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('DUKA LA AMANI', 512, 150);
    g.fillStyle = '#fbbf24'; g.font = '700 34px Consolas, monospace';
    g.fillText('MALIPO SALAMA · FAIDA POS', 512, 212);
  });
}

function makeNoteTex() {
  return canvasTex(256, 128, (g) => {
    g.fillStyle = '#15803d'; g.fillRect(0, 0, 256, 128);
    g.strokeStyle = '#86efac'; g.lineWidth = 8; g.strokeRect(8, 8, 240, 112);
    g.fillStyle = '#dcfce7'; g.font = '900 40px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('TSh 10,000', 128, 76);
  });
}

function makeZeroTex() {
  return canvasTex(1024, 384, (g) => {
    g.fillStyle = 'rgba(46, 6, 14, 0.96)'; g.fillRect(0, 0, 1024, 384);
    g.strokeStyle = '#ff3b4e'; g.lineWidth = 16; g.strokeRect(16, 16, 992, 352);
    g.fillStyle = '#ff3b4e'; g.font = '900 120px Arial Black, sans-serif'; g.textAlign = 'center';
    g.fillText('SALIO: TSh 0', 512, 180);
    g.fillStyle = '#fecdd3'; g.font = '800 46px Consolas, monospace';
    g.fillText('HAKUNA MALIPO · MTEJA ASIBIRI', 512, 290);
  });
}

function makeCheckTex() {
  return canvasTex(512, 512, (g) => {
    g.clearRect(0, 0, 512, 512);
    g.strokeStyle = '#ffffff'; g.lineWidth = 52; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(110, 280); g.lineTo(215, 385); g.lineTo(410, 150); g.stroke();
  });
}

function makeNumberTex(n) {
  return canvasTex(256, 256, (g) => {
    g.fillStyle = '#022c22'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#6ee7b7'; g.font = '900 170px Arial Black, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(n), 128, 138);
  });
}

const TEX = {
  blueprint: makeBlueprintGridTex(),
  emerald: makeEmeraldGridTex(),
  screenFake: makeScreenTex(false),
  screenReal: makeScreenTex(true),
  plateFake: makeHeaderPlateTex(false),
  plateReal: makeHeaderPlateTex(true),
  posIdle: makePosTex(false),
  posPaid: makePosTex(true),
  laptop: makeLaptopTex(),
  street: makeStreetTex(),
  sign: makeSignTex(),
  note: makeNoteTex(),
  zero: makeZeroTex(),
  check: makeCheckTex(),
};

const M = {
  wallWarm: toon({ color: '#f1dfc3' }),
  wallStripe: toon({ color: '#d97757' }),
  wallDark: toon({ color: '#2a1520' }),
  woodCounter: toon({ color: '#8d5524' }),
  woodTop: toon({ color: '#c68b59' }),
  shelfWood: toon({ color: '#6b4226' }),
  floorTile: toon({ color: '#2b3a4a' }),
  floorDark: toon({ color: '#120a12' }),
  metal: toon({ color: '#334155' }),
  laptopBody: toon({ color: '#1e293b' }),
  laptopScreen: new THREE.MeshBasicMaterial({ map: TEX.laptop }),
  tabletDark: toon({ color: '#1e293b' }),
  posIdle: new THREE.MeshBasicMaterial({ map: TEX.posIdle }),
  posPaid: new THREE.MeshBasicMaterial({ map: TEX.posPaid }),
  phoneBody: toon({ color: '#1e293b' }),
  rimRed: toon({ color: '#ef233c' }),
  rimGreen: toon({ color: '#10b981' }),
  screenFake: new THREE.MeshBasicMaterial({ map: TEX.screenFake }),
  screenReal: new THREE.MeshBasicMaterial({ map: TEX.screenReal }),
  plateFake: new THREE.MeshBasicMaterial({ map: TEX.plateFake }),
  plateReal: new THREE.MeshBasicMaterial({ map: TEX.plateReal }),
  blueprintFloor: new THREE.MeshBasicMaterial({ map: TEX.blueprint, fog: true }),
  emeraldFloor: new THREE.MeshBasicMaterial({ map: TEX.emerald, fog: true }),
  street: new THREE.MeshBasicMaterial({ map: TEX.street, fog: false }),
  sign: new THREE.MeshBasicMaterial({ map: TEX.sign }),
  note: new THREE.MeshBasicMaterial({ map: TEX.note, transparent: true, side: THREE.DoubleSide }),
  zero: new THREE.MeshBasicMaterial({ map: TEX.zero }),
  check: new THREE.MeshBasicMaterial({ map: TEX.check, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide }),
  redGlow: new THREE.MeshBasicMaterial({ color: '#ff3b4e' }),
  greenGlow: new THREE.MeshBasicMaterial({ color: '#34d399' }),
  goldGlow: new THREE.MeshBasicMaterial({ color: '#fbbf24' }),
  lampGlow: new THREE.MeshBasicMaterial({ color: '#fef08a' }),
  shield: toon({ color: '#059669' }),
  disc: toon({ color: '#064e3b' }),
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
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 24, 12), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y * 0.5 + 0.5, 0., 1.); vec3 c = mix(hor, top, pow(h, .75));
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.5, s) + .4*pow(max(s,0.), 20.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2.3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 25, 180);

const redLight = new THREE.PointLight('#ff2e4c', 0, 9); scene.add(redLight);
const greenLight = new THREE.PointLight('#10b981', 0, 9); scene.add(greenLight);

// ============================================================================
// WORLD A: WARM DAR ES SALAAM DUKA (shots 1 & 7)
// ============================================================================
const dukaGroup = new THREE.Group();
scene.add(dukaGroup);

const dukaPhone = (() => {
  const g = new THREE.Group();
  g.position.set(0.00, 1.18, 0.70);
  g.rotation.set(-0.18, -0.18, 0.06);
  g.scale.setScalar(0.42);
  add(new THREE.BoxGeometry(1.18, 2.32, 0.14), M.phoneBody, 0, 0, 0, g);
  add(new THREE.BoxGeometry(1.25, 2.39, 0.08), M.rimRed, 0, 0, -0.02, g);
  add(new THREE.PlaneGeometry(1.06, 2.12), M.screenFake, 0, 0, 0.08, g, { cast: false, ndSkip: true });
  dukaGroup.add(g);
  return g;
})();

{
  add(new THREE.BoxGeometry(12, 0.2, 12), M.floorTile, 0, -0.1, 0, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(11, 5.4, 0.25), M.wallWarm, 0, 2.7, -3.0, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(11, 1.35, 0.27), M.wallStripe, 0, 0.72, -2.97, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.4, 9), M.wallWarm, -4.6, 2.7, 0.6, dukaGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.4, 9), M.wallWarm, 4.6, 2.7, 0.6, dukaGroup, { cast: false });

  // Shelves + colorful duka stock
  const itemCols = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f77f00', '#8338ec', '#e63946'];
  const r = P.rng(88);
  for (const sy of [1.55, 2.35, 3.15]) {
    add(new THREE.BoxGeometry(4.0, 0.10, 0.55), M.shelfWood, -0.65, sy, -2.35, dukaGroup);
    for (let x = -2.5; x <= 1.2; x += 0.42) {
      const h = 0.30 + r() * 0.26;
      const w = 0.18 + r() * 0.12;
      const col = itemCols[Math.floor(r() * itemCols.length)];
      if (r() > 0.42) {
        add(new THREE.BoxGeometry(w, h, 0.24), toon({ color: col }), x, sy + 0.05 + h / 2, -2.32, dukaGroup);
      } else {
        add(new THREE.CylinderGeometry(0.08, 0.08, h, 10), toon({ color: col }), x, sy + 0.05 + h / 2, -2.32, dukaGroup);
      }
    }
  }

  // Dar street window on the back wall (right side)
  add(new THREE.BoxGeometry(2.55, 1.85, 0.10), M.woodCounter, 2.85, 2.45, -2.84, dukaGroup, { cast: false });
  add(new THREE.PlaneGeometry(2.30, 1.60), M.street, 2.85, 2.45, -2.78, dukaGroup, { cast: false, ndSkip: true });
  for (const [bx, by, bw, bh] of [[2.85, 3.37, 2.55, 0.12], [2.85, 1.53, 2.55, 0.12], [1.60, 2.45, 0.12, 1.85], [4.10, 2.45, 0.12, 1.85]]) {
    add(new THREE.BoxGeometry(bw, bh, 0.14), M.woodCounter, bx, by, -2.80, dukaGroup);
  }

  // Hanging duka sign
  add(new THREE.PlaneGeometry(2.3, 0.58), M.sign, -0.55, 3.62, -2.86, dukaGroup, { cast: false, ndSkip: true });
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), M.metal, -1.55, 3.95, -2.86, dukaGroup);
  add(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), M.metal, 0.45, 3.95, -2.86, dukaGroup);

  // Hero counter
  add(new THREE.BoxGeometry(5.6, 1.05, 0.85), M.woodCounter, 0, 0.52, 0.55, dukaGroup);
  add(new THREE.BoxGeometry(5.85, 0.12, 1.02), M.woodTop, 0, 1.08, 0.55, dukaGroup);

  // Faida POS tablet
  const posG = new THREE.Group();
  posG.position.set(-1.05, 1.14, 0.66);
  posG.rotation.y = 0.36;
  dukaGroup.add(posG);
  add(new THREE.BoxGeometry(0.30, 0.05, 0.26), M.tabletDark, 0, 0.025, 0, posG);
  add(new THREE.BoxGeometry(0.07, 0.36, 0.07), M.tabletDark, 0, 0.19, -0.06, posG);
  const tab = new THREE.Group(); tab.position.set(0, 0.40, 0.02); tab.rotation.x = -0.24; posG.add(tab);
  add(new THREE.BoxGeometry(0.82, 0.60, 0.05), M.tabletDark, 0, 0, 0, tab);
  const posScreen = add(new THREE.PlaneGeometry(0.74, 0.52), M.posIdle, 0, 0, 0.031, tab, { cast: false, ndSkip: true });
  dukaGroup.userData.posScreen = posScreen;

  // Pendant lamps + warm bulbs
  for (const lx of [-1.6, 1.1]) {
    add(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 8), M.metal, lx, 4.35, -0.4, dukaGroup);
    add(new THREE.ConeGeometry(0.32, 0.24, 16), M.wallStripe, lx, 3.72, -0.4, dukaGroup);
    add(new THREE.SphereGeometry(0.10, 12, 10), M.lampGlow, lx, 3.58, -0.4, dukaGroup, { cast: false, ndSkip: true });
  }

  // Hanging sachets (everyday duka texture)
  const packCols = ['#f59e0b', '#ef4444', '#3b82f6', '#10b981', '#ec4899'];
  for (let i = 0; i < 10; i++) {
    const x = -1.9 + i * 0.38;
    add(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), M.metal, x, 3.35, -0.9, dukaGroup);
    add(new THREE.BoxGeometry(0.20, 0.26, 0.06), toon({ color: packCols[i % packCols.length] }), x, 3.02, -0.9, dukaGroup);
  }

  // Counter-front sign
  add(new THREE.PlaneGeometry(1.9, 0.46), M.sign, 0, 0.56, 0.982, dukaGroup, { cast: false, ndSkip: true });

  // Little tea cups / goods on the counter
  add(new THREE.CylinderGeometry(0.09, 0.07, 0.16, 12), toon({ color: '#f8fafc' }), 1.55, 1.18, 0.55, dukaGroup);
  add(new THREE.CylinderGeometry(0.10, 0.10, 0.04, 14), toon({ color: '#f1f5f9' }), 1.55, 1.10, 0.55, dukaGroup);
  add(new THREE.BoxGeometry(0.34, 0.16, 0.26), toon({ color: '#f59e0b' }), 1.95, 1.19, 0.62, dukaGroup);
}

// ============================================================================
// WORLD B: MACRO FAKE-SMS PHONE (shot 2)
// ============================================================================
const macroGroup = new THREE.Group();
scene.add(macroGroup);
let macroRing = null, macroScan = null;
const macroSparks = [];
{
  const phone = new THREE.Group();
  phone.position.set(0, 0.70, 0);
  phone.rotation.set(0.02, 0.05, 0);
  macroGroup.add(phone);
  add(new THREE.BoxGeometry(1.18, 2.32, 0.14), M.phoneBody, 0, 0, 0, phone);
  add(new THREE.BoxGeometry(1.25, 2.39, 0.08), M.rimRed, 0, 0, -0.02, phone);
  add(new THREE.PlaneGeometry(1.06, 2.12), M.screenFake, 0, 0, 0.08, phone, { cast: false, ndSkip: true });

  macroRing = add(new THREE.TorusGeometry(0.26, 0.018, 12, 48), M.redGlow, 0, 1.45, 0.17, macroGroup, { cast: false, ndSkip: true });
  macroScan = add(new THREE.BoxGeometry(1.02, 0.012, 0.012), M.redGlow, 0, 1.0, 0.17, macroGroup, { cast: false, ndSkip: true });
  const r = P.rng(303);
  for (let i = 0; i < 16; i++) {
    const s = add(new THREE.SphereGeometry(0.012 + r() * 0.012, 8, 8), M.redGlow, (r() - 0.5) * 1.2, (r() - 0.5) * 2.2 + 0.7, 0.25 + r() * 0.4, macroGroup, { cast: false, ndSkip: true });
    macroSparks.push({ mesh: s, phase: r(), speed: 0.25 + r() * 0.5 });
  }
}

// ============================================================================
// WORLD C: ALTRAWARE SMS-HEADER X-RAY (shot 3)
// ============================================================================
const xrayGroup = new THREE.Group();
scene.add(xrayGroup);
let xrayFakePhone = null, xrayRealPhone = null, xrayFakePlate = null, xrayRealPlate = null;
{
  const bp = add(new THREE.PlaneGeometry(80, 80), M.blueprintFloor, 0, -2.2, 0, xrayGroup, { cast: false, recv: false, ndSkip: true });
  bp.rotation.x = -Math.PI / 2;
  for (const rad_ of [2.0, 3.4, 5.0]) {
    const ring = add(new THREE.RingGeometry(rad_ - 0.025, rad_, 64), new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.36, side: THREE.DoubleSide }), 0, -2.16, 0, xrayGroup, { cast: false, recv: false, ndSkip: true });
    ring.rotation.x = -Math.PI / 2;
  }

  const makePhone = (screenMat, rimMat) => {
    const g = new THREE.Group();
    add(new THREE.BoxGeometry(1.18, 2.32, 0.14), M.phoneBody, 0, 0, 0, g);
    add(new THREE.BoxGeometry(1.25, 2.39, 0.08), rimMat, 0, 0, -0.02, g);
    add(new THREE.PlaneGeometry(1.06, 2.12), screenMat, 0, 0, 0.08, g, { cast: false, ndSkip: true });
    return g;
  };
  const makePlate = (plateMat, color) => {
    const g = new THREE.Group();
    add(new THREE.BoxGeometry(1.26, 0.50, 0.09), toon({ color }), 0, 0, 0, g);
    add(new THREE.PlaneGeometry(1.16, 0.42), plateMat, 0, 0, 0.051, g, { cast: false, ndSkip: true });
    const ring = add(new THREE.TorusGeometry(0.62, 0.014, 10, 40), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7 }), 0, 0, 0.03, g, { cast: false, ndSkip: true });
    ring.scale.set(1, 0.42, 1);
    return g;
  };

  xrayFakePhone = makePhone(M.screenFake, M.rimRed);
  xrayRealPhone = makePhone(M.screenReal, M.rimGreen);
  xrayFakePlate = makePlate(M.plateFake, '#ef233c');
  xrayRealPlate = makePlate(M.plateReal, '#10b981');
  xrayGroup.add(xrayFakePhone, xrayRealPhone, xrayFakePlate, xrayRealPlate);

  // Connector rails from plates down to the phones
  for (const [x, col] of [[-0.92, '#ef233c'], [0.92, '#10b981']]) {
    const rail = add(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7 }), x, 1.53, 0.10, xrayGroup, { cast: false, ndSkip: true });
    rail.userData.rail = true;
  }
}

// ============================================================================
// WORLD D: SCAMMER SMS-GENERATOR DEN (shot 4)
// ============================================================================
const scamGroup = new THREE.Group();
scene.add(scamGroup);
const scamCards = [], scamNotes = [];
let scamLaptopScreen = null, scamBeacon = null;
{
  add(new THREE.BoxGeometry(12, 0.2, 12), M.floorDark, 0, -0.1, 0, scamGroup, { cast: false });
  add(new THREE.BoxGeometry(11, 5.4, 0.25), M.wallDark, 0, 2.7, -3.0, scamGroup, { cast: false });
  add(new THREE.BoxGeometry(11, 1.1, 0.27), toon({ color: '#3b0a16' }), 0, 0.6, -2.97, scamGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.4, 9), M.wallDark, -4.6, 2.7, 0.6, scamGroup, { cast: false });
  add(new THREE.BoxGeometry(0.25, 5.4, 9), M.wallDark, 4.6, 2.7, 0.6, scamGroup, { cast: false });

  // Desk + laptop
  add(new THREE.BoxGeometry(3.8, 0.12, 1.5), M.woodCounter, 0.35, 0.72, 0.25, scamGroup);
  add(new THREE.BoxGeometry(0.14, 0.72, 0.14), M.metal, -1.3, 0.36, 0.25, scamGroup);
  add(new THREE.BoxGeometry(0.14, 0.72, 0.14), M.metal, 2.0, 0.36, 0.25, scamGroup);
  const lap = new THREE.Group(); lap.position.set(0.35, 0.80, 0.18); scamGroup.add(lap);
  add(new THREE.BoxGeometry(1.5, 0.08, 0.95), M.laptopBody, 0, 0, 0, lap);
  add(new THREE.BoxGeometry(1.44, 0.02, 0.62), M.metal, 0, 0.05, 0.05, lap);
  const lid = new THREE.Group(); lid.position.set(0, 0.04, -0.44); lid.rotation.x = -0.30; lap.add(lid);
  add(new THREE.BoxGeometry(1.5, 0.92, 0.06), M.laptopBody, 0, 0.46, 0, lid);
  scamLaptopScreen = add(new THREE.PlaneGeometry(1.38, 0.80), M.laptopScreen, 0, 0.46, 0.035, lid, { cast: false, ndSkip: true });

  // Red beacon
  scamBeacon = add(new THREE.SphereGeometry(0.14, 14, 12), M.redGlow, -2.7, 3.3, -1.2, scamGroup, { cast: false, ndSkip: true });

  // Floating fake-SMS cards around the laptop
  const r = P.rng(404);
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group();
    const w = 0.34 + r() * 0.08, h = 0.60 + r() * 0.10;
    add(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.04), M.rimRed, 0, 0, -0.02, g);
    add(new THREE.PlaneGeometry(w, h), M.screenFake, 0, 0, 0.015, g, { cast: false, ndSkip: true });
    g.position.set(-0.25 + r() * 2.2, 0.9 + r() * 1.5, 0.3 + r() * 0.6);
    g.rotation.set((r() - 0.5) * 0.5, (r() - 0.5) * 0.8, (r() - 0.5) * 0.5);
    scamGroup.add(g);
    scamCards.push({ mesh: g, base: g.position.clone(), phase: r(), speed: 0.4 + r() * 0.5 });
  }

  // Flying / dissolving TSh notes
  for (let i = 0; i < 14; i++) {
    const n = add(new THREE.PlaneGeometry(0.30, 0.15), M.note, (r() - 0.5) * 3.2, 1.1 + r() * 1.2, 0.1 + r() * 0.7, scamGroup, { cast: false, ndSkip: true });
    n.userData.base = n.position.clone();
    n.userData.phase = r();
    n.userData.spin = (r() - 0.5) * 6;
    scamNotes.push(n);
  }

  // Red network lines (thin glowing cylinders fanning out of the laptop)
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const line = add(new THREE.CylinderGeometry(0.008, 0.008, 2.2, 6), M.redGlow, 0.35 + Math.cos(a) * 1.0, 1.35 + Math.sin(a) * 0.6, 0.25, scamGroup, { cast: false, ndSkip: true });
    line.rotation.z = Math.PI / 2;
    line.rotation.y = -a;
    line.userData.net = true;
  }
}

// ============================================================================
// WORLD E: EMERALD VERIFICATION LAB (shots 5 & 6)
// ============================================================================
const verifyGroup = new THREE.Group();
scene.add(verifyGroup);
const checkDiscs = [];
let verifyPhone = null, verifyShield = null, verifyZero = null;
{
  const bp = add(new THREE.PlaneGeometry(80, 80), M.emeraldFloor, 0, -2.2, 0, verifyGroup, { cast: false, recv: false, ndSkip: true });
  bp.rotation.x = -Math.PI / 2;
  for (const rad_ of [2.0, 3.4, 5.0]) {
    const ring = add(new THREE.RingGeometry(rad_ - 0.025, rad_, 64), new THREE.MeshBasicMaterial({ color: '#10b981', transparent: true, opacity: 0.34, side: THREE.DoubleSide }), 0, -2.16, 0, verifyGroup, { cast: false, recv: false, ndSkip: true });
    ring.rotation.x = -Math.PI / 2;
  }

  // Shield behind the hero phone
  const s = new THREE.Shape();
  s.moveTo(0, 0.62); s.lineTo(0.52, 0.38); s.lineTo(0.44, -0.28); s.lineTo(0, -0.72); s.lineTo(-0.44, -0.28); s.lineTo(-0.52, 0.38); s.closePath();
  const shieldGeo = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 });
  verifyShield = new THREE.Group();
  verifyShield.position.set(0.30, 0.62, -0.55);
  verifyGroup.add(verifyShield);
  add(shieldGeo, M.shield, 0, 0, 0, verifyShield, { cast: false });
  const checkPlane = add(new THREE.PlaneGeometry(0.82, 0.82), M.check, 0, 0, 0.09, verifyShield, { cast: false, ndSkip: true });

  // Hero verified phone
  verifyPhone = new THREE.Group();
  verifyPhone.position.set(0.30, 0.55, 0);
  verifyGroup.add(verifyPhone);
  add(new THREE.BoxGeometry(1.18, 2.32, 0.14), M.phoneBody, 0, 0, 0, verifyPhone);
  add(new THREE.BoxGeometry(1.25, 2.39, 0.08), M.rimGreen, 0, 0, -0.02, verifyPhone);
  add(new THREE.PlaneGeometry(1.06, 2.12), M.screenReal, 0, 0, 0.08, verifyPhone, { cast: false, ndSkip: true });

  // Three verification discs
  for (let i = 0; i < 3; i++) {
    const g = new THREE.Group();
    g.position.set(-0.92, 1.46 - i * 0.72, 0.28);
    verifyGroup.add(g);
    const cyl = add(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 32), M.disc, 0, 0, 0, g, { cast: false });
    cyl.rotation.x = Math.PI / 2;
    const num = new THREE.MeshBasicMaterial({ map: makeNumberTex(i + 1) });
    add(new THREE.PlaneGeometry(0.34, 0.34), num, 0, 0, 0.041, g, { cast: false, ndSkip: true });
    const ring = add(new THREE.TorusGeometry(0.235, 0.018, 10, 40), M.greenGlow, 0, 0, 0.02, g, { cast: false, ndSkip: true });
    checkDiscs.push({ group: g, ring });
  }

  // Red zero-balance plate above the phone (revealed at f1239)
  verifyZero = new THREE.Group();
  verifyZero.position.set(0.26, 1.55, 0.30);
  verifyZero.visible = false;
  verifyGroup.add(verifyZero);
  add(new THREE.BoxGeometry(1.26, 0.56, 0.08), M.rimRed, 0, 0, 0, verifyZero);
  add(new THREE.PlaneGeometry(1.18, 0.48), M.zero, 0, 0, 0.045, verifyZero, { cast: false, ndSkip: true });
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
  px: { value: 2.1 }, inkCol: { value: new THREE.Color('#120e1a') },
  sat: { value: 1.13 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 },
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
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor);
  skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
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
  const mode = W_.mode;
  dukaGroup.visible = mode === 'duka';
  macroGroup.visible = mode === 'macro';
  xrayGroup.visible = mode === 'xray';
  scamGroup.visible = mode === 'scam';
  verifyGroup.visible = mode === 'verify';
  redLight.intensity = 0; greenLight.intensity = 0;

  if (mode === 'duka') {
    const paid = !!W_.payoff;
    dukaGroup.userData.posScreen.material = paid ? M.posPaid : M.posIdle;
    dukaPhone.children[1].material = paid ? M.rimGreen : M.rimRed;
    dukaPhone.children[2].material = paid ? M.screenReal : M.screenFake;
    const pulse = 1 + 0.06 * Math.sin(f * 0.2);
    dukaPhone.scale.setScalar(0.42 * pulse);
    redLight.position.set(0.00, 1.7, 1.4); redLight.intensity = paid ? 0 : 0.35;
    greenLight.position.set(-1.0, 1.7, 1.3); greenLight.intensity = paid ? 0.9 : 0;
  } else if (mode === 'macro') {
    macroGroup.position.y = Math.sin(f * 0.09) * 0.02;
    const p = W_.glow || 0.6;
    macroRing.scale.setScalar(1 + 0.10 * Math.sin(f * 0.35));
    macroRing.material.opacity = 0.55 + 0.35 * p;
    macroScan.position.y = 1.02 + Math.sin(f * 0.18) * 0.55;
    macroScan.scale.x = 0.92 + 0.06 * Math.sin(f * 0.4);
    redLight.position.set(0, 1.2, 0.9); redLight.intensity = 0.7;
    macroSparks.forEach((sp) => {
      const k = ((f * 0.012 * sp.speed) + sp.phase) % 1;
      sp.mesh.position.y = 0.7 + (k - 0.5) * 2.1;
      sp.mesh.position.x = Math.sin(k * 9 + sp.phase * 8) * 0.45;
      sp.mesh.material.opacity = 0.35 + 0.5 * (1 - Math.abs(k - 0.5) * 2);
    });
  } else if (mode === 'xray') {
    const enter = W_.enter ?? 0;
    const bob = Math.sin(f * 0.08) * 0.04;
    const fx = -0.92 * enter, rx_ = 0.92 * enter;
    xrayFakePhone.position.set(fx, 0.52 + bob, 0);
    xrayFakePhone.rotation.set(0.03, 0.22 + Math.sin(f * 0.08) * 0.04, 0);
    xrayFakePhone.scale.setScalar(0.92);
    xrayRealPhone.position.set(rx_, 0.52 - bob, 0);
    xrayRealPhone.rotation.set(0.03, -0.22 - Math.sin(f * 0.08) * 0.04, 0);
    xrayRealPhone.scale.setScalar(0.92);
    xrayFakePlate.position.set(fx, 1.88 + bob * 0.7, 0.10);
    xrayFakePlate.rotation.set(0.02, 0.16, 0.01 * Math.sin(f * 0.1));
    xrayFakePlate.scale.setScalar(0.92);
    xrayRealPlate.position.set(rx_, 1.88 - bob * 0.7, 0.10);
    xrayRealPlate.rotation.set(0.02, -0.16, -0.01 * Math.sin(f * 0.1));
    xrayRealPlate.scale.setScalar(0.92);
    redLight.position.set(fx, 1.0, 1.0); redLight.intensity = W_.real ? 0.15 : 0.7;
    greenLight.position.set(rx_, 1.0, 1.0); greenLight.intensity = W_.real ? 0.8 : 0.15;
  } else if (mode === 'scam') {
    const t = W_.t || 0;
    scamLaptopScreen.material = M.laptopScreen;
    scamBeacon.visible = (f % 18) < 9;
    scamBeacon.scale.setScalar(1 + 0.25 * Math.sin(f * 0.5));
    redLight.position.set(0.35, 1.6, 1.2); redLight.intensity = 1.1;
    scamCards.forEach((c, i) => {
      const k = (t + c.phase) % 1;
      c.mesh.position.set(c.base.x + Math.sin(f * 0.03 + i) * 0.08, c.base.y + Math.sin(f * 0.05 + i) * 0.10, c.base.z + Math.cos(f * 0.04 + i) * 0.10);
      c.mesh.rotation.z = c.base.z * 0.2 + Math.sin(f * 0.04 + i) * 0.12;
    });
    scamNotes.forEach((n, i) => {
      const k = ((f * 0.008) + n.userData.phase) % 1;
      n.position.y = 0.9 + k * 2.1;
      n.position.x = n.userData.base.x + Math.sin(k * 7 + i) * 0.25;
      n.rotation.z = n.userData.spin * k;
      n.material.opacity = 0.9 * (1 - Math.max(0, k - 0.7) / 0.3);
      n.scale.setScalar(1 - 0.3 * k);
    });
  } else if (mode === 'verify') {
    const t = W_.t || 0;
    const bob = Math.sin(f * 0.07) * 0.03;
    verifyPhone.position.y = 0.55 + bob;
    verifyShield.rotation.y = Math.sin(f * 0.04) * 0.06;
    verifyShield.position.y = 0.62 + bob;
    greenLight.position.set(0.30, 1.1, 1.2); greenLight.intensity = 0.95;
    checkDiscs.forEach((d, i) => {
      const active = (W_.step ?? 1) > i;
      d.ring.material = active ? M.greenGlow : new THREE.MeshBasicMaterial({ color: '#1e3a32', transparent: true, opacity: 0.55 });
      d.group.scale.setScalar(active ? 1.06 + 0.04 * Math.sin(f * 0.3 + i) : 0.92);
      d.group.rotation.z = active ? Math.sin(f * 0.05 + i) * 0.05 : 0;
    });
    verifyZero.visible = !!W_.zero;
    if (W_.zero) {
      verifyZero.scale.setScalar(1 + 0.02 * Math.sin(f * 0.4));
      redLight.position.set(0.30, 1.6, 1.0); redLight.intensity = 0.6;
    }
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
  inkU.px.value = 2.1; inkU.flash.value = C.flash || 0; inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);

  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
