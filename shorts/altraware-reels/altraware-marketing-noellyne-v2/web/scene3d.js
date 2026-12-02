// Zack D. Films / Apple-Keynote PBR 3D Hero Artifact Stage for Altraware Noellyne Reel
// Renders genuine lit 3D models onto #gl3d (960x540, transparent alpha) for clean compositing
// inside the exact Altraware Editorial Artifact Band (y: 396..926).
import * as THREE from './lib/three.module.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const easeOutBack = (t, s = 1.35) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
const lerp = (a, b, t) => a + (b - a) * t;

function makeCanvasTex(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  drawFn(g, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function create3DStage(glCanvas, logoImg) {
  const W = glCanvas.width, H = glCanvas.height;
  const renderer = new THREE.WebGLRenderer({
    canvas: glCanvas,
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 60);
  camera.position.set(0, 0.35, 6.2);

  // Studio 3-point PBR lighting (key + cool rim + warm fill + hemisphere)
  const hemi = new THREE.HemisphereLight('#f8fafc', '#1e293b', 1.15);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.4);
  keyLight.position.set(3.8, 5.2, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight('#38bdf8', 1.7);
  rimLight.position.set(-4.5, 2.8, -3.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight('#fbbf24', 1.1, 18);
  fillLight.position.set(-3.2, -1.6, 3.8);
  scene.add(fillLight);

  // Soft studio shadow catcher disc
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.20 });
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), shadowMat);
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -1.35;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Helper to build beveled rounded box-like parts
  const matMetalDark = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.72, roughness: 0.24 });
  const matMetalSilver = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.82, roughness: 0.20 });
  const matCobalt = new THREE.MeshStandardMaterial({ color: '#1d4ed8', metalness: 0.55, roughness: 0.22, emissive: '#0c2766', emissiveIntensity: 0.35 });
  const matEmerald = new THREE.MeshStandardMaterial({ color: '#10b981', metalness: 0.35, roughness: 0.22, emissive: '#065f46', emissiveIntensity: 0.40 });
  const matCrimson = new THREE.MeshStandardMaterial({ color: '#ef4444', metalness: 0.25, roughness: 0.28, emissive: '#7f1d1d', emissiveIntensity: 0.45 });
  const matGold = new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.78, roughness: 0.22, emissive: '#78350f', emissiveIntensity: 0.22 });

  // ==========================================================================
  // BEAT 0: 3D OPEN DAFTARI LEDGER + FLOATING LOSS BARS + 3D CALCULATOR
  // ==========================================================================
  const gDaftari = new THREE.Group();
  scene.add(gDaftari);
  {
    const book = new THREE.Group();
    gDaftari.add(book);
    // Hardcover burgundy spine & boards
    const coverMat = new THREE.MeshStandardMaterial({ color: '#881337', roughness: 0.52, metalness: 0.12 });
    const covL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 2.25), coverMat);
    covL.position.set(-0.88, -0.06, 0); covL.rotation.z = 0.07; covL.castShadow = true; book.add(covL);
    const covR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 2.25), coverMat);
    covR.position.set(0.88, -0.06, 0); covR.rotation.z = -0.07; covR.castShadow = true; book.add(covR);
    const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.26, 20), coverMat);
    spine.rotation.x = Math.PI / 2; spine.position.set(0, -0.10, 0); book.add(spine);

    const leftPageTex = makeCanvasTex(512, 640, (g, w, h) => {
      g.fillStyle = '#fffbeb'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 2;
      for (let y = 96; y < h - 30; y += 44) { g.beginPath(); g.moveTo(28, y); g.lineTo(w - 24, y); g.stroke(); }
      g.strokeStyle = '#fda4af'; g.lineWidth = 3; g.beginPath(); g.moveTo(74, 24); g.lineTo(74, h - 24); g.stroke();
      g.fillStyle = '#1e293b'; g.font = '800 32px sans-serif'; g.fillText('DAFTARI LA MAUZO', 92, 68);
      g.fillStyle = '#334155'; g.font = '600 25px monospace';
      g.fillText('01. Sukari 2kg .... 6,000', 92, 132);
      g.fillText('02. Mafuta 1L ..... 7,500', 92, 176);
      g.fillStyle = '#dc2626';
      g.fillText('03. Mkopo Juma .... ????', 92, 220);
      g.fillText('04. M-Pesa ........ ?????', 92, 264);
      g.fillText('05. Chenji ........ -3,500', 92, 308);
      // Red messy strikethrough & circle
      g.strokeStyle = '#ef4444'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(84, 212); g.lineTo(445, 224); g.stroke();
      g.beginPath(); g.ellipse(315, 256, 130, 32, -0.05, 0, Math.PI * 2); g.stroke();
      g.fillStyle = '#b91c1c'; g.font = '900 36px sans-serif';
      g.fillText('JUMLA: HAIELEWEKI!', 88, 438);
      g.fillStyle = '#fee2e2'; g.fillRect(88, 468, 360, 108);
      g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.strokeRect(88, 468, 360, 108);
      g.fillStyle = '#991b1b'; g.font = '800 30px monospace';
      g.fillText('TOFAUTI: -42,500/=', 106, 532);
    });
    const rightPageTex = makeCanvasTex(512, 640, (g, w, h) => {
      g.fillStyle = '#fefce8'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#cbd5e1'; g.lineWidth = 2;
      for (let y = 96; y < h - 30; y += 44) { g.beginPath(); g.moveTo(24, y); g.lineTo(w - 28, y); g.stroke(); }
      g.fillStyle = '#0f172a'; g.font = '800 32px sans-serif'; g.fillText('HESABU YA JIONI', 42, 68);
      g.fillStyle = '#64748b'; g.font = '600 24px monospace';
      g.fillText('Cash Mkononi :  184,000', 42, 132);
      g.fillText('Daftari      :  226,500', 42, 176);
      g.fillStyle = '#dc2626'; g.font = '900 30px monospace';
      g.fillText('UPUNGUFU     :  -42,500', 42, 232);
      g.fillStyle = '#ef4444'; g.font = '900 130px sans-serif'; g.textAlign = 'center';
      g.fillText('?', w / 2, 465);
    });

    const pageL = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.14, 2.10),
      [new THREE.MeshStandardMaterial({ color: '#e2e8f0' }), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }),
       new THREE.MeshStandardMaterial({ map: leftPageTex, roughness: 0.72 }), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }),
       new THREE.MeshStandardMaterial({ color: '#e2e8f0' }), new THREE.MeshStandardMaterial({ color: '#e2e8f0' })]
    );
    pageL.position.set(-0.84, 0.04, 0); pageL.rotation.z = 0.07; pageL.castShadow = true; book.add(pageL);

    const pageR = new THREE.Mesh(
      new THREE.BoxGeometry(1.62, 0.14, 2.10),
      [new THREE.MeshStandardMaterial({ color: '#e2e8f0' }), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }),
       new THREE.MeshStandardMaterial({ map: rightPageTex, roughness: 0.72 }), new THREE.MeshStandardMaterial({ color: '#e2e8f0' }),
       new THREE.MeshStandardMaterial({ color: '#e2e8f0' }), new THREE.MeshStandardMaterial({ color: '#e2e8f0' })]
    );
    pageR.position.set(0.84, 0.04, 0); pageR.rotation.z = -0.07; pageR.castShadow = true; book.add(pageR);

    // 3D floating red loss bars popping out of right page on "hesabu haieleweki?"
    const lossBars = new THREE.Group();
    lossBars.position.set(0.86, 0.12, 0.05);
    book.add(lossBars);
    const barHeights = [0.42, 0.72, 1.05, 0.58];
    const barMeshes = barHeights.map((bh, idx) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.22, bh, 0.22), idx === 2 ? matCrimson : matGold);
      m.position.set((idx - 1.5) * 0.30, bh / 2, 0);
      m.castShadow = true;
      lossBars.add(m);
      return m;
    });

    // Sleek 3D pen floating beside book
    const pen = new THREE.Group();
    const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.55, 18), matCobalt);
    const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 18), matMetalSilver);
    penTip.position.y = -0.88; penTip.rotation.x = Math.PI;
    pen.add(penBody, penTip);
    pen.position.set(-2.05, 0.35, 0.45);
    pen.rotation.set(0.4, 0.2, -0.55);
    gDaftari.add(pen);

    gDaftari.userData = { book, lossBars, barMeshes, pen };
  }

  // ==========================================================================
  // BEAT 1: 3D GLASS M-PESA SMARTPHONE + DISSOLVING 3D WAREHOUSE STOCK BOXES
  // ==========================================================================
  const gMpesa = new THREE.Group();
  scene.add(gMpesa);
  {
    const phone = new THREE.Group();
    phone.position.set(-0.95, 0.08, 0.25);
    gMpesa.add(phone);

    const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.52, 0.14), matMetalDark);
    pBody.castShadow = true; phone.add(pBody);
    const pBezel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.56, 0.10), matMetalSilver);
    phone.add(pBezel);

    const smsTex = makeCanvasTex(480, 880, (g, w, h) => {
      g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
      // Top notch & status bar
      g.fillStyle = '#1e293b'; g.fillRect(0, 0, w, 92);
      g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(26, 24, 150, 44, 12); g.fill();
      g.fillStyle = '#ffffff'; g.font = '900 24px sans-serif'; g.fillText('M-PESA', 48, 54);
      g.fillStyle = '#94a3b8'; g.font = '700 22px monospace'; g.fillText('18:42', 380, 54);
      // Incoming SMS card 1
      g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(24, 124, w - 48, 210, 22); g.fill();
      g.strokeStyle = '#f59e0b'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#fbbf24'; g.font = '800 24px monospace'; g.fillText('UHAKIKI UNAHITAJIKA?', 46, 170);
      g.fillStyle = '#ffffff'; g.font = '900 44px sans-serif'; g.fillText('TSh 45,000', 46, 232);
      g.fillStyle = '#cbd5e1'; g.font = '600 22px sans-serif'; g.fillText('Mteja: +255 7XX XXX 419', 46, 282);
      g.fillText('Risiti haijaunganishwa...', 46, 314);
      // Warning banner
      g.fillStyle = '#450a0a'; g.beginPath(); g.roundRect(24, 370, w - 48, 175, 22); g.fill();
      g.strokeStyle = '#ef4444'; g.lineWidth = 4; g.stroke();
      g.fillStyle = '#fca5a5'; g.font = '800 24px monospace'; g.fillText('TAHADHARI YA STOO', 46, 418);
      g.fillStyle = '#ffffff'; g.font = '900 34px sans-serif'; g.fillText('Bidhaa 12 hazipo!', 46, 474);
      g.fillStyle = '#f87171'; g.font = '700 22px sans-serif'; g.fillText('Hakuna kumbukumbu ya mauzo', 46, 518);
      // Bottom blurred log rows
      for (let i = 0; i < 3; i++) {
        g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(24, 580 + i * 84, w - 48, 66, 16); g.fill();
        g.fillStyle = '#475569'; g.fillRect(46, 604 + i * 84, 210, 18);
        g.fillStyle = '#ef4444'; g.fillRect(w - 130, 604 + i * 84, 78, 18);
      }
    });
    const pScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 2.38), new THREE.MeshBasicMaterial({ map: smsTex }));
    pScreen.position.z = 0.075; phone.add(pScreen);

    // 3D Stack of translucent inventory stock boxes on the right (top boxes vanish/turn red!)
    const boxesGroup = new THREE.Group();
    boxesGroup.position.set(1.15, -0.35, 0.0);
    gMpesa.add(boxesGroup);
    const boxDefs = [
      [-0.45, 0.0, 0.0], [0.45, 0.0, 0.0], [0.0, 0.0, -0.55],
      [-0.38, 0.72, 0.05], [0.42, 0.72, -0.05], [0.05, 1.44, 0.0],
    ];
    const stockBoxes = boxDefs.map(([bx, by, bz], idx) => {
      const m = new THREE.MeshStandardMaterial({
        color: idx >= 3 ? '#f59e0b' : '#38bdf8',
        roughness: 0.35, metalness: 0.18,
        transparent: true, opacity: 0.96,
      });
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.64, 0.66), m);
      cube.position.set(bx, by, bz);
      cube.castShadow = true;
      boxesGroup.add(cube);
      return { cube, mat: m, baseY: by, vanish: idx >= 3, idx };
    });

    gMpesa.userData = { phone, boxesGroup, stockBoxes };
  }

  // ==========================================================================
  // BEAT 2: HERO 3D ALTRAWARE BRAND MEDALLION & ORBITAL GLASS RINGS
  // ==========================================================================
  const gReveal = new THREE.Group();
  scene.add(gReveal);
  {
    const coinGroup = new THREE.Group();
    gReveal.add(coinGroup);

    const discBody = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.24, 48), matMetalDark);
    discBody.rotation.x = Math.PI / 2; discBody.castShadow = true; coinGroup.add(discBody);
    const discRim = new THREE.Mesh(new THREE.TorusGeometry(1.19, 0.07, 20, 64), matCobalt);
    coinGroup.add(discRim);

    const emblemTex = makeCanvasTex(512, 512, (g, w, h) => {
      const grad = g.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
      grad.addColorStop(0, '#1e3a8a'); grad.addColorStop(0.7, '#0f172a'); grad.addColorStop(1, '#020617');
      g.fillStyle = grad; g.fillRect(0, 0, w, h);
      if (logoImg) {
        const s = 260;
        const ar = logoImg.width / Math.max(1, logoImg.height);
        const lw = ar >= 1 ? s : s * ar;
        const lh = ar >= 1 ? s / ar : s;
        g.drawImage(logoImg, (w - lw) / 2, (h - lh) / 2 - 22, lw, lh);
      }
      g.fillStyle = '#38bdf8'; g.font = '800 30px monospace'; g.textAlign = 'center';
      g.fillText('ALTRAWARE', w / 2, 412);
    });
    const faceMat = new THREE.MeshStandardMaterial({ map: emblemTex, roughness: 0.22, metalness: 0.35 });
    const faceFront = new THREE.Mesh(new THREE.CircleGeometry(1.12, 48), faceMat);
    faceFront.position.z = 0.125; coinGroup.add(faceFront);
    const faceBack = new THREE.Mesh(new THREE.CircleGeometry(1.12, 48), faceMat);
    faceBack.position.z = -0.125; faceBack.rotation.y = Math.PI; coinGroup.add(faceBack);

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.032, 16, 72), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9, roughness: 0.15 }));
    ring1.rotation.set(0.65, 0.35, 0); gReveal.add(ring1);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.88, 0.025, 16, 72), matGold);
    ring2.rotation.set(-0.55, -0.45, 0.4); gReveal.add(ring2);

    // 4 floating metallic nodes around emblem
    const nodes = [];
    for (let i = 0; i < 4; i++) {
      const n = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), i % 2 === 0 ? matEmerald : matGold);
      gReveal.add(n);
      nodes.push(n);
    }
    gReveal.userData = { coinGroup, ring1, ring2, nodes };
  }

  // ==========================================================================
  // BEAT 3: REAL 3D FAIDA POS COUNTERTOP TERMINAL + SLIDING 3D RECEIPT + SHIELD
  // ==========================================================================
  const gFaida = new THREE.Group();
  scene.add(gFaida);
  {
    const terminal = new THREE.Group();
    terminal.position.set(-0.22, -0.15, 0);
    gFaida.add(terminal);

    // Sleek metallic stand base + curved neck
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 1.25), matMetalDark);
    base.position.set(0, -1.02, 0.05); base.castShadow = true; terminal.add(base);
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.85, 0.24), matMetalSilver);
    neck.position.set(0, -0.58, -0.18); neck.rotation.x = 0.24; neck.castShadow = true; terminal.add(neck);

    // Tilted 3D POS Display Housing
    const head = new THREE.Group();
    head.position.set(0, 0.25, 0.02);
    head.rotation.x = -0.18;
    terminal.add(head);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.88, 0.16), matMetalDark);
    chassis.castShadow = true; head.add(chassis);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(2.91, 1.94, 0.11), matCobalt);
    head.add(trim);

    const posTex = makeCanvasTex(768, 512, (g, w, h) => {
      g.fillStyle = '#0b1526'; g.fillRect(0, 0, w, h);
      // Header bar
      g.fillStyle = '#112240'; g.fillRect(0, 0, w, 74);
      g.fillStyle = '#38bdf8'; g.font = '900 32px sans-serif'; g.fillText('FAIDA POS', 28, 48);
      g.fillStyle = '#065f46'; g.beginPath(); g.roundRect(w - 270, 16, 242, 42, 21); g.fill();
      g.fillStyle = '#6ee7b7'; g.font = '800 20px monospace'; g.fillText('● OFFLINE READY', w - 246, 44);
      // Left metric card
      g.fillStyle = '#16243d'; g.beginPath(); g.roundRect(28, 98, 355, 250, 22); g.fill();
      g.strokeStyle = '#1e3a5f'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#94a3b8'; g.font = '700 22px sans-serif'; g.fillText('MAUZO YA LEO', 52, 144);
      g.fillStyle = '#fbbf24'; g.font = '900 50px sans-serif'; g.fillText('TSh 1.45M', 52, 218);
      g.fillStyle = '#34d399'; g.font = '800 24px monospace'; g.fillText('▲ +24% vs Jana', 52, 268);
      g.fillStyle = '#cbd5e1'; g.font = '600 20px sans-serif'; g.fillText('Risiti 68 • M-Pesa Auto', 52, 316);
      // Right checklist card
      g.fillStyle = '#16243d'; g.beginPath(); g.roundRect(405, 98, 335, 250, 22); g.fill();
      const rows = [
        ['✓ M-Pesa Auto-Check', '#38bdf8'],
        ['✓ Stoo Inajisasisha', '#34d399'],
        ['✓ Ripoti ya WhatsApp', '#a78bfa'],
        ['✓ Hakuna Mtandao OK', '#fbbf24'],
      ];
      rows.forEach(([txt, col], i) => {
        g.fillStyle = col; g.font = '700 23px sans-serif';
        g.fillText(txt, 428, 152 + i * 52);
      });
      // Bottom action bar
      g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(28, 376, w - 56, 98, 20); g.fill();
      g.fillStyle = '#022c22'; g.font = '900 31px sans-serif'; g.textAlign = 'center';
      g.fillText('INAFANYA KAZI HATA BILA INTERNET!', w / 2, 436, w - 96);
    });
    const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.70, 1.74), new THREE.MeshBasicMaterial({ map: posTex }));
    screenMesh.position.z = 0.086; head.add(screenMesh);

    // Animated 3D thermal receipt sliding upward from top printer slot
    const rcptTex = makeCanvasTex(256, 360, (g, w, h) => {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#0f172a'; g.font = '900 24px monospace'; g.textAlign = 'center'; g.fillText('FAIDA POS', w / 2, 42);
      g.fillStyle = '#64748b'; g.font = '700 16px monospace'; g.fillText('RISITI #00482', w / 2, 70);
      g.textAlign = 'left'; g.fillStyle = '#1e293b'; g.font = '700 18px monospace';
      g.fillText('Chai x2     3,000', 18, 122);
      g.fillText('Mandazi x4  2,000', 18, 158);
      g.fillText('M-Pesa OK   5,000', 18, 196);
      g.fillStyle = '#10b981'; g.font = '900 22px monospace'; g.fillText('PAID ✓', 18, 252);
      // Barcode stripes
      g.fillStyle = '#0f172a';
      for (let i = 0; i < 24; i++) g.fillRect(22 + i * 9, 282, (i % 3 === 0) ? 5 : 2, 46);
    });
    const receipt = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.02), new THREE.MeshStandardMaterial({ map: rcptTex, roughness: 0.6 }));
    receipt.position.set(1.08, 0.72, -0.05);
    head.add(receipt);

    // Floating 3D Emerald Offline Badge hovering on right front
    const badgeGroup = new THREE.Group();
    badgeGroup.position.set(1.78, -0.18, 0.65);
    gFaida.add(badgeGroup);
    const bDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 36), matEmerald);
    bDisc.rotation.x = Math.PI / 2; bDisc.castShadow = true; badgeGroup.add(bDisc);
    const bTex = makeCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#059669'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = '900 54px sans-serif'; g.textAlign = 'center'; g.fillText('100%', w / 2, 118);
      g.font = '800 28px monospace'; g.fillStyle = '#d1fae5'; g.fillText('OFFLINE', w / 2, 168);
    });
    const bFace = new THREE.Mesh(new THREE.CircleGeometry(0.51, 36), new THREE.MeshBasicMaterial({ map: bTex }));
    bFace.position.z = 0.075; badgeGroup.add(bFace);

    gFaida.userData = { terminal, receipt, badgeGroup };
  }

  // ==========================================================================
  // BEAT 4A: 3D FANNED BUSINESS SYSTEMS ECOSYSTEM (f523..f566)
  // ==========================================================================
  const gSystems = new THREE.Group();
  scene.add(gSystems);
  {
    const defs = [
      { title: 'CARETRACK', sub: 'Kliniki & Afya', tag: 'OFFLINE CLINIC', col: '#38bdf8', x: -1.68, rotY: 0.34, z: -0.25 },
      { title: 'FAIDA POS', sub: 'Mauzo & Stoo', tag: 'RETAIL + M-PESA', col: '#10b981', x: 0.0, rotY: 0.0, z: 0.35 },
      { title: 'AUTOMATION', sub: 'AI + WhatsApp', tag: '24/7 REPORTS', col: '#a78bfa', x: 1.68, rotY: -0.34, z: -0.25 },
    ];
    const panels = defs.map((d) => {
      const grp = new THREE.Group();
      grp.position.set(d.x, 0.05, d.z);
      grp.rotation.y = d.rotY;
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.98, 0.12), matMetalDark);
      body.castShadow = true; grp.add(body);
      const tex = makeCanvasTex(384, 512, (g, w, h) => {
        g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
        g.fillStyle = d.col; g.fillRect(0, 0, w, 16);
        g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(26, 48, w - 52, 48, 12); g.fill();
        g.fillStyle = d.col; g.font = '800 22px monospace'; g.textAlign = 'center'; g.fillText(d.tag, w / 2, 80);
        g.fillStyle = '#ffffff'; g.font = '900 42px sans-serif'; g.fillText(d.title, w / 2, 220);
        g.fillStyle = '#cbd5e1'; g.font = '700 30px sans-serif'; g.fillText(d.sub, w / 2, 276);
        g.fillStyle = d.col; g.beginPath(); g.roundRect(54, 368, w - 108, 68, 18); g.fill();
        g.fillStyle = '#020617'; g.font = '900 26px sans-serif'; g.fillText('LIVE SYSTEM ✓', w / 2, 412);
      });
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.88), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.z = 0.066; grp.add(face);
      gSystems.add(grp);
      return grp;
    });
    gSystems.userData = { panels };
  }

  // ==========================================================================
  // BEAT 4B: 3D ULTRABOOK LAPTOP + 3D MOBILE PHONE WEBSITE SHOWCASE (f567..f654)
  // ==========================================================================
  const gWeb = new THREE.Group();
  scene.add(gWeb);
  {
    const laptop = new THREE.Group();
    laptop.position.set(-0.48, -0.15, 0.0);
    gWeb.add(laptop);

    const lBase = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.10, 1.62), matMetalSilver);
    lBase.position.set(0, -0.78, 0.42); lBase.castShadow = true; laptop.add(lBase);
    const lLid = new THREE.Mesh(new THREE.BoxGeometry(2.52, 1.62, 0.08), matMetalDark);
    lLid.position.set(0, 0.05, -0.35); lLid.rotation.x = -0.14; lLid.castShadow = true; laptop.add(lLid);

    const webTex = makeCanvasTex(720, 460, (g, w, h) => {
      g.fillStyle = '#071124'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#0f213d'; g.fillRect(0, 0, w, 58);
      g.fillStyle = '#ef4444'; g.beginPath(); g.arc(28, 29, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(54, 29, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#10b981'; g.beginPath(); g.arc(80, 29, 8, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#1e3a5f'; g.beginPath(); g.roundRect(120, 12, 460, 34, 17); g.fill();
      g.fillStyle = '#7dd3fc'; g.font = '700 20px monospace'; g.fillText('https://altra.tanzaniareach.com', 148, 36);
      g.fillStyle = '#ffffff'; g.font = '900 50px sans-serif'; g.fillText('TOVUTI ZA KISASA', 44, 152);
      g.fillStyle = '#38bdf8'; g.font = '700 28px sans-serif'; g.fillText('Haraka kwenye simu • Zinaleta wateja.', 44, 204);
      g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(44, 248, 310, 68, 16); g.fill();
      g.fillStyle = '#022c22'; g.font = '900 26px sans-serif'; g.fillText('PATA DEMO LEO ->', 76, 291);
      // Right mini metric card
      g.fillStyle = '#112240'; g.beginPath(); g.roundRect(420, 232, 256, 170, 18); g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#34d399'; g.font = '900 46px sans-serif'; g.fillText('+3.4x', 450, 306);
      g.fillStyle = '#cbd5e1'; g.font = '700 22px sans-serif'; g.fillText('Wateja Mtandaoni', 450, 354);
    });
    const lScreen = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 1.48), new THREE.MeshBasicMaterial({ map: webTex }));
    lScreen.position.set(0, 0.05, -0.305); lScreen.rotation.x = -0.14; laptop.add(lScreen);

    // Floating 3D Mobile Phone on the right
    const mob = new THREE.Group();
    mob.position.set(1.52, -0.05, 0.55);
    mob.rotation.y = -0.32;
    gWeb.add(mob);
    const mBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.72, 0.10), matMetalDark);
    mBody.castShadow = true; mob.add(mBody);
    const mTex = makeCanvasTex(320, 600, (g, w, h) => {
      g.fillStyle = '#0b1526'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(22, 54, w - 44, 118, 22); g.fill();
      g.textAlign = 'center';
      g.fillStyle = '#022c22'; g.font = '900 26px sans-serif'; g.fillText('+1 MTEJA MPYA!', w / 2, 108, w - 68);
      g.font = '700 19px monospace'; g.fillText('WhatsApp Order ✓', w / 2, 146, w - 68);
      g.textAlign = 'left';
      g.fillStyle = '#1e293b'; g.beginPath(); g.roundRect(22, 206, w - 44, 150, 20); g.fill();
      g.fillStyle = '#38bdf8'; g.font = '800 24px sans-serif'; g.fillText('Mobile-First UX', 40, 264, w - 80);
      g.fillStyle = '#e2e8f0'; g.font = '600 20px sans-serif'; g.fillText('Inafunguka kwa', 40, 304);
      g.fillText('sekunde 1 tu!', 40, 334);
      g.fillStyle = '#fbbf24'; g.beginPath(); g.roundRect(22, 400, w - 44, 96, 20); g.fill();
      g.textAlign = 'center';
      g.fillStyle = '#451a03'; g.font = '900 25px sans-serif'; g.fillText('SEO + GOOGLE ✓', w / 2, 458, w - 68);
    });
    const mScr = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 1.62), new THREE.MeshBasicMaterial({ map: mTex }));
    mScr.position.z = 0.056; mob.add(mScr);

    gWeb.userData = { laptop, mob };
  }

  // ==========================================================================
  // BEAT 5: 3D FLOATING EMERALD-GLASS CTA PILL & SPINNING BRAND EMBLEM (f655..784)
  // ==========================================================================
  const gCta = new THREE.Group();
  scene.add(gCta);
  {
    const ctaCard = new THREE.Group();
    gCta.add(ctaCard);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.85, 1.48, 0.16), matMetalDark);
    body.castShadow = true; ctaCard.add(body);
    const rim = new THREE.Mesh(new THREE.BoxGeometry(3.93, 1.56, 0.11), matEmerald);
    ctaCard.add(rim);

    const ctaTex = makeCanvasTex(840, 320, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h);
      gr.addColorStop(0, '#042f2e'); gr.addColorStop(1, '#0b1526');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#34d399'; g.font = '800 26px monospace'; g.textAlign = 'center';
      g.fillText('PATA DEMO YA BURE LEO', w / 2, 74);
      g.fillStyle = '#ffffff'; g.font = '900 60px sans-serif';
      g.fillText('COMMENT "ALTRAWARE"', w / 2, 166);
      g.fillStyle = '#fbbf24'; g.font = '800 32px monospace';
      g.fillText('altra.tanzaniareach.com', w / 2, 246);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.74, 1.38), new THREE.MeshBasicMaterial({ map: ctaTex }));
    face.position.z = 0.086; ctaCard.add(face);
    gCta.userData = { ctaCard };
  }

  const allGroups = [gDaftari, gMpesa, gReveal, gFaida, gSystems, gWeb, gCta];

  function render3D(f) {
    allGroups.forEach((g) => { g.visible = false; });

    // Determine active 3D diorama & local beat frame
    if (f < 146) {
      gDaftari.visible = true;
      const t = f / 30;
      const enter = easeOutBack(smooth(0, 22, f), 1.2);
      const { book, lossBars, barMeshes, pen } = gDaftari.userData;
      book.scale.setScalar(enter);
      // Tilt book naturally toward viewer + shake slightly on "hesabu haieleweki?" (f >= 82)
      const stress = smooth(82, 100, f);
      const shake = stress * Math.sin(f * 1.1) * 0.04;
      book.rotation.set(0.62 + Math.sin(t * 1.2) * 0.06, -0.22 + Math.sin(t * 0.7) * 0.18 + shake, 0.04);
      book.position.set(0.05, Math.sin(t * 1.8) * 0.07, 0);
      lossBars.visible = f >= 78;
      barMeshes.forEach((m, idx) => {
        const k = easeOutBack(smooth(78 + idx * 5, 96 + idx * 5, f), 1.5);
        m.scale.set(1, Math.max(0.01, k), 1);
      });
      pen.position.y = 0.35 + Math.sin(t * 2.2) * 0.14;
      pen.rotation.z = -0.55 + Math.sin(t * 1.4) * 0.12;
      camera.position.set(Math.sin(t * 0.5) * 0.35, 0.55, 5.75 - t * 0.08);
      camera.lookAt(0, 0.05, 0);
      rimLight.color.set('#f59e0b');
    } else if (f < 305) {
      gMpesa.visible = true;
      const lf = f - 146, t = lf / 30;
      const enter = easeOutBack(smooth(0, 20, lf), 1.25);
      const { phone, boxesGroup, stockBoxes } = gMpesa.userData;
      gMpesa.scale.setScalar(enter);
      phone.rotation.set(0.06, 0.28 + Math.sin(t * 1.1) * 0.22, -0.04);
      phone.position.y = 0.08 + Math.sin(t * 2.0) * 0.08;
      boxesGroup.rotation.y = -0.35 + t * 0.22;
      // Boxes vanish & flash red on "na stoo inapotea bila kujua!" (f >= 242 -> lf >= 96)
      stockBoxes.forEach((sb) => {
        if (sb.vanish) {
          const drop = smooth(92 + (sb.idx - 3) * 10, 128 + (sb.idx - 3) * 10, lf);
          sb.cube.position.y = sb.baseY + drop * 0.95;
          sb.mat.opacity = clamp(0.96 - drop * 0.85, 0.10, 0.96);
          sb.mat.color.set(drop > 0.15 ? '#ef4444' : '#f59e0b');
        }
      });
      camera.position.set(-0.15 + t * 0.06, 0.22, 5.85 - t * 0.06);
      camera.lookAt(0, 0.05, 0);
      rimLight.color.set('#ef4444');
    } else if (f < 392) {
      gReveal.visible = true;
      const lf = f - 305, t = lf / 30;
      const enter = easeOutBack(smooth(0, 22, lf), 1.45);
      const { coinGroup, ring1, ring2, nodes } = gReveal.userData;
      gReveal.scale.setScalar(enter);
      coinGroup.rotation.y = Math.sin(t * 1.6) * 0.42 + (1 - smooth(0, 28, lf)) * Math.PI;
      coinGroup.rotation.x = Math.sin(t * 1.1) * 0.10;
      coinGroup.position.y = Math.sin(t * 2.1) * 0.08;
      ring1.rotation.z = t * 1.1;
      ring2.rotation.z = -t * 0.85;
      nodes.forEach((n, i) => {
        const a = t * 1.3 + (i * Math.PI) / 2;
        n.position.set(Math.cos(a) * 1.92, Math.sin(a * 1.2) * 0.72, Math.sin(a) * 0.95);
        n.rotation.set(t * 2, t * 1.5, 0);
      });
      camera.position.set(0, 0.15, 5.65 - t * 0.12);
      camera.lookAt(0, 0, 0);
      rimLight.color.set('#38bdf8');
    } else if (f < 523) {
      gFaida.visible = true;
      const lf = f - 392, t = lf / 30;
      const enter = easeOutBack(smooth(0, 20, lf), 1.3);
      const { terminal, receipt, badgeGroup } = gFaida.userData;
      gFaida.scale.setScalar(enter);
      terminal.rotation.y = -0.24 + Math.sin(t * 0.9) * 0.22;
      terminal.position.y = -0.15 + Math.sin(t * 1.8) * 0.05;
      // Receipt slides smoothly out of printer slot!
      const pr = smooth(18, 86, lf);
      receipt.position.y = lerp(0.42, 1.05, pr);
      badgeGroup.position.y = -0.15 + Math.sin(t * 2.6) * 0.12;
      badgeGroup.rotation.y = -0.25 + Math.sin(t * 1.7) * 0.26;
      camera.position.set(0.25 - t * 0.08, 0.25, 5.65 - t * 0.06);
      camera.lookAt(0.08, 0.05, 0);
      rimLight.color.set('#10b981');
    } else if (f < 567) {
      gSystems.visible = true;
      const lf = f - 523, t = lf / 30;
      const enter = easeOutBack(smooth(0, 16, lf), 1.35);
      const { panels } = gSystems.userData;
      gSystems.scale.setScalar(enter);
      gSystems.rotation.y = -0.18 + t * 0.24;
      panels.forEach((p, i) => {
        p.position.y = 0.05 + Math.sin(t * 3.0 + i * 1.4) * 0.09;
      });
      camera.position.set(0, 0.18, 5.75);
      camera.lookAt(0, 0, 0);
      rimLight.color.set('#a78bfa');
    } else if (f < 655) {
      gWeb.visible = true;
      const lf = f - 567, t = lf / 30;
      const enter = easeOutBack(smooth(0, 20, lf), 1.3);
      const { laptop, mob } = gWeb.userData;
      gWeb.scale.setScalar(enter);
      laptop.rotation.y = 0.22 + Math.sin(t * 1.0) * 0.16;
      laptop.position.y = -0.15 + Math.sin(t * 1.9) * 0.05;
      mob.position.y = -0.02 + Math.sin(t * 2.4 + 1.0) * 0.10;
      mob.rotation.y = -0.34 + Math.sin(t * 1.3) * 0.18;
      camera.position.set(-0.20 + t * 0.10, 0.24, 5.72 - t * 0.06);
      camera.lookAt(0.05, 0.02, 0);
      rimLight.color.set('#38bdf8');
    } else {
      gCta.visible = true;
      const lf = f - 655, t = lf / 30;
      const enter = easeOutBack(smooth(0, 20, lf), 1.35);
      const { ctaCard } = gCta.userData;
      ctaCard.scale.setScalar(enter);
      ctaCard.rotation.y = Math.sin(t * 1.4) * 0.16;
      ctaCard.rotation.x = Math.sin(t * 1.1) * 0.06;
      ctaCard.position.y = Math.sin(t * 2.2) * 0.08;
      camera.position.set(0, 0.10, 5.65 - t * 0.08);
      camera.lookAt(0, 0, 0);
      rimLight.color.set('#10b981');
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
