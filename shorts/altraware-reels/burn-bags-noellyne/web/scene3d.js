// HDRI + PBR Three.js 3D Product Stage for "Siri ya Dakika 5" (Light Editorial Edition)
// Uses real Poly Haven CC0 studio_small_09_1k.hdr IBL + brushed aluminum / Gorilla Glass clearcoat PBR maps!
import * as THREE from './lib/three.module.js';
import { applyStudioHDRI, makePBRMaterials } from './engine/pbr_studio.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / Math.max(1e-5, b - a)); return t * t * (3 - 2 * t); };
const easeOutBack = (t, s = 1.25) => { const u = clamp(t) - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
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

export async function create3DStage(glCanvas, logoImg) {
  const W = glCanvas.width, H = glCanvas.height;
  const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setSize(W, H, false);
  renderer.setPixelRatio(1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 60);
  camera.position.set(0, 0.30, 5.95);

  // REAL POLY HAVEN CC0 STUDIO HDRI ENVIRONMENT LIGHTING (softbox reflections on all metals & glass!)
  await applyStudioHDRI(renderer, scene, './assets/studio_small_09_1k.hdr', 1.15, false);

  const key = new THREE.DirectionalLight('#ffffff', 1.85); key.position.set(3.8, 5.4, 5.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; scene.add(key);
  const rim = new THREE.DirectionalLight('#60a5fa', 1.15); rim.position.set(-4.2, 3.0, -3.2); scene.add(rim);

  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.ShadowMaterial({ opacity: 0.15 }));
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -1.35; shadowFloor.receiveShadow = true; scene.add(shadowFloor);

  // TRUE PBR TEXTURED MATERIALS (brushed aluminum, anodized dark metal, micro-grain satin, clearcoat Gorilla Glass!)
  const PBR = makePBRMaterials();
  const matDark = PBR.brushedDark;
  const matSilver = PBR.brushedSilver;
  const matCobalt = PBR.satinCobalt;
  const matEmerald = PBR.satinEmerald;
  const matCrimson = PBR.satinCrimson;
  const matGold = PBR.satinGold;
  const matGlass = PBR.gorillaGlass;

  // ==========================================================================
  // BEAT 0 (f0..f191): 3D WHATSAPP SMARTPHONE (5-MIN DELAY) + 3D 70% CUSTOMER DROP GAUGE
  // ==========================================================================
  const gHook = new THREE.Group(); scene.add(gHook);
  {
    const phone = new THREE.Group();
    phone.position.set(-0.92, 0.06, 0.20);
    gHook.add(phone);
    const pBody = new THREE.Mesh(new THREE.BoxGeometry(1.42, 2.54, 0.14), matDark); pBody.castShadow = true; phone.add(pBody);
    const pRim = new THREE.Mesh(new THREE.BoxGeometry(1.46, 2.58, 0.10), matSilver); phone.add(pRim);

    // Dynamic WhatsApp screen canvas updated cleanly per frame (live ticking timer 00:05 -> 05:12!)
    const waCanvas = document.createElement('canvas'); waCanvas.width = 480; waCanvas.height = 860;
    const waCtx = waCanvas.getContext('2d');
    const waTex = new THREE.CanvasTexture(waCanvas); waTex.colorSpace = THREE.SRGBColorSpace;
    const pScr = new THREE.Mesh(new THREE.PlaneGeometry(1.30, 2.40), new THREE.MeshBasicMaterial({ map: waTex }));
    pScr.position.z = 0.076; phone.add(pScr);
    const pGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 2.42), matGlass);
    pGlass.position.z = 0.083; phone.add(pGlass);

    // Right side: 3D Vertical Customer Retention Column (10 stacked 3D customer blocks -> 7 fly away red!)
    const gauge = new THREE.Group();
    gauge.position.set(1.18, -0.82, 0.05);
    gHook.add(gauge);
    const basePad = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.12, 0.95), matDark);
    basePad.position.y = -0.10; basePad.castShadow = true; gauge.add(basePad);

    const blocks = [];
    for (let i = 0; i < 10; i++) {
      const m = new THREE.MeshStandardMaterial({
        color: i < 3 ? '#10b981' : '#f59e0b',
        roughness: 0.28, metalness: 0.25, transparent: true, opacity: 1.0,
      });
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.17, 0.56), m);
      b.position.set(0, i * 0.21 + 0.08, 0);
      b.castShadow = true;
      gauge.add(b);
      blocks.push({ mesh: b, mat: m, baseY: i * 0.21 + 0.08, leaves: i >= 3, idx: i });
    }

    // Floating 3D "-70%" badge hovering above gauge once drop begins
    const dropTex = makeCanvasTex(320, 140, (g, w, h) => {
      g.fillStyle = '#dc2626'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 26); g.fill();
      g.strokeStyle = '#fca5a5'; g.lineWidth = 6; g.stroke();
      g.fillStyle = '#ffffff'; g.font = '900 44px sans-serif'; g.textAlign = 'center'; g.fillText('-70% LOST', w / 2, 88, w - 48);
    });
    const dropTag = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.62), new THREE.MeshBasicMaterial({ map: dropTex, transparent: true }));
    dropTag.position.set(1.18, 1.05, 0.55);
    gHook.add(dropTag);

    gHook.userData = { phone, waCtx, waTex, gauge, blocks, dropTag };
  }

  // ==========================================================================
  // BEAT 1 (f192..f326): 3D ALTRAWARE AUTOMATED STOREFRONT + INSTANT REPLY BOT
  // ==========================================================================
  const gAuto = new THREE.Group(); scene.add(gAuto);
  {
    const laptop = new THREE.Group();
    laptop.position.set(-0.36, -0.14, 0.0);
    gAuto.add(laptop);
    const lBase = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.10, 1.66), matSilver);
    lBase.position.set(0, -0.78, 0.42); lBase.castShadow = true; laptop.add(lBase);
    const lLid = new THREE.Mesh(new THREE.BoxGeometry(2.64, 1.66, 0.08), matDark);
    lLid.position.set(0, 0.06, -0.34); lLid.rotation.x = -0.14; lLid.castShadow = true; laptop.add(lLid);

    const webTex = makeCanvasTex(760, 480, (g, w, h) => {
      g.fillStyle = '#061124'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#0f2140'; g.fillRect(0, 0, w, 62);
      g.fillStyle = '#38bdf8'; g.font = '900 26px sans-serif'; g.fillText('ALTRAWARE SMART STORE', 28, 40);
      g.fillStyle = '#065f46'; g.beginPath(); g.roundRect(w - 235, 14, 210, 34, 17); g.fill();
      g.fillStyle = '#6ee7b7'; g.font = '800 18px monospace'; g.fillText('● AUTO-REPLY 0.8s', w - 216, 37);
      // Instant customer chat card
      g.fillStyle = '#112240'; g.beginPath(); g.roundRect(28, 92, 415, 236, 20); g.fill();
      g.strokeStyle = '#38bdf8'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#94a3b8'; g.font = '700 20px monospace'; g.fillText('MTEJA (WHATSAPP):', 52, 134);
      g.fillStyle = '#ffffff'; g.font = '700 26px sans-serif'; g.fillText('"Naomba bei ya kifurushi?"', 52, 176);
      g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(52, 202, 365, 102, 14); g.fill();
      g.fillStyle = '#022c22'; g.font = '900 22px monospace'; g.fillText('AI REPLY (0.8 SEC) ✓', 72, 238);
      g.font = '700 20px sans-serif'; g.fillText('"Bei: TSh 45,000 — Bonyeza hapa!"', 72, 278, 332);
      // Right stats
      g.fillStyle = '#112240'; g.beginPath(); g.roundRect(465, 92, 267, 236, 20); g.fill();
      g.fillStyle = '#fbbf24'; g.font = '900 56px sans-serif'; g.fillText('0.8s', 494, 184);
      g.fillStyle = '#e2e8f0'; g.font = '700 24px sans-serif'; g.fillText('Muda wa Kujibu', 494, 234);
      g.fillStyle = '#34d399'; g.font = '800 22px monospace'; g.fillText('✓ Zero Lost Leads', 494, 286);
      // Bottom bar
      g.fillStyle = '#2563eb'; g.beginPath(); g.roundRect(28, 354, w - 56, 94, 18); g.fill();
      g.fillStyle = '#ffffff'; g.font = '900 32px sans-serif'; g.textAlign = 'center';
      g.fillText('TOVUTI + MFUMO UNAOJIBU WATEJA', w / 2, 412, w - 88);
    });
    const lScr = new THREE.Mesh(new THREE.PlaneGeometry(2.50, 1.54), new THREE.MeshBasicMaterial({ map: webTex }));
    lScr.position.set(0, 0.06, -0.295); lScr.rotation.x = -0.14; laptop.add(lScr);
    const lGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.52, 1.56), matGlass);
    lGlass.position.set(0, 0.06, -0.287); lGlass.rotation.x = -0.14; laptop.add(lGlass);

    // Floating 3D Altraware orbital medallion on the right
    const orb = new THREE.Group();
    orb.position.set(1.62, 0.12, 0.55);
    gAuto.add(orb);
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.60, 0.60, 0.16, 40), matDark);
    core.rotation.x = Math.PI / 2; core.castShadow = true; orb.add(core);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.03, 14, 48), matCobalt);
    orb.add(ring);
    const oTex = makeCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h);
      if (logoImg) {
        const s = 148, ar = logoImg.width / Math.max(1, logoImg.height);
        g.drawImage(logoImg, (w - s) / 2, (h - s / ar) / 2 - 12, s, s / ar);
      }
      g.fillStyle = '#38bdf8'; g.font = '800 22px monospace'; g.textAlign = 'center'; g.fillText('AUTO AI', w / 2, 212);
    });
    const oFace = new THREE.Mesh(new THREE.CircleGeometry(0.55, 36), new THREE.MeshBasicMaterial({ map: oTex }));
    oFace.position.z = 0.085; orb.add(oFace);

    gAuto.userData = { laptop, orb, ring };
  }

  // ==========================================================================
  // BEAT 2 (f327..f426): 3D CATALOG + LIVE 24/7 ORDER TERMINAL + SPINNING 24/7 COIN
  // ==========================================================================
  const gOrders = new THREE.Group(); scene.add(gOrders);
  {
    const board = new THREE.Group();
    board.position.set(-0.34, 0.02, 0.0);
    gOrders.add(board);
    const bBody = new THREE.Mesh(new THREE.BoxGeometry(2.74, 1.92, 0.15), matDark); bBody.castShadow = true; board.add(bBody);
    const bRim = new THREE.Mesh(new THREE.BoxGeometry(2.80, 1.98, 0.10), matEmerald); board.add(bRim);

    const ordTex = makeCanvasTex(760, 530, (g, w, h) => {
      g.fillStyle = '#0b1526'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#112240'; g.fillRect(0, 0, w, 74);
      g.fillStyle = '#34d399'; g.font = '900 30px sans-serif'; g.fillText('BEI WAZI & ODA LIVE 24/7', 28, 48);
      const items = [
        ['Oda #104 • Amina K.', 'TSh 85,000', 'IMELIPWA ✓', '#10b981'],
        ['Oda #105 • Kelvin M.', 'TSh 120,000', 'M-PESA OK ✓', '#38bdf8'],
        ['Oda #106 • Neema S.', 'TSh 45,000', '02:14 AM ✓', '#fbbf24'],
      ];
      items.forEach(([name, price, tag, col], i) => {
        const y = 104 + i * 116;
        g.fillStyle = '#16243d'; g.beginPath(); g.roundRect(28, y, w - 56, 96, 18); g.fill();
        g.strokeStyle = col; g.lineWidth = 3; g.stroke();
        g.fillStyle = '#ffffff'; g.font = '800 28px sans-serif'; g.fillText(name, 52, y + 44);
        g.fillStyle = col; g.font = '800 22px monospace'; g.fillText(tag, 52, y + 78);
        g.fillStyle = '#fbbf24'; g.font = '900 34px sans-serif'; g.textAlign = 'right';
        g.fillText(price, w - 52, y + 60);
        g.textAlign = 'left';
      });
      g.fillStyle = '#10b981'; g.beginPath(); g.roundRect(28, 456, w - 56, 54, 14); g.fill();
      g.fillStyle = '#022c22'; g.font = '900 24px monospace'; g.textAlign = 'center';
      g.fillText('MAUZO YANAINGIA HATA UKIWA UMELALA ✓', w / 2, 491, w - 84);
    });
    const bScr = new THREE.Mesh(new THREE.PlaneGeometry(2.62, 1.80), new THREE.MeshBasicMaterial({ map: ordTex }));
    bScr.position.z = 0.082; board.add(bScr);

    // Spinning 3D Emerald 24/7 Coin on the right
    const coin = new THREE.Group();
    coin.position.set(1.66, 0.0, 0.52);
    gOrders.add(coin);
    const cBody = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.16, 40), matEmerald);
    cBody.rotation.x = Math.PI / 2; cBody.castShadow = true; coin.add(cBody);
    const cRing = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.04, 16, 48), matGold);
    coin.add(cRing);
    const cTex = makeCanvasTex(256, 256, (g, w, h) => {
      g.fillStyle = '#059669'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = '900 72px sans-serif'; g.textAlign = 'center'; g.fillText('24/7', w / 2, 134);
      g.fillStyle = '#fef08a'; g.font = '800 26px monospace'; g.fillText('LIVE ODA', w / 2, 184);
    });
    const cFaceMat = new THREE.MeshBasicMaterial({ map: cTex });
    const cFace = new THREE.Mesh(new THREE.CircleGeometry(0.56, 36), cFaceMat);
    cFace.position.z = 0.086; coin.add(cFace);
    const cFaceBack = new THREE.Mesh(new THREE.CircleGeometry(0.56, 36), cFaceMat);
    cFaceBack.position.z = -0.086; cFaceBack.rotation.y = Math.PI; coin.add(cFaceBack);

    gOrders.userData = { board, coin };
  }

  // ==========================================================================
  // BEAT 3 (f427..f515): 3D EMERALD GLASS CTA PLAQUE
  // ==========================================================================
  const gCta = new THREE.Group(); scene.add(gCta);
  {
    const card = new THREE.Group(); gCta.add(card);
    const body = new THREE.Mesh(new THREE.BoxGeometry(3.86, 1.50, 0.16), matDark); body.castShadow = true; card.add(body);
    const rimM = new THREE.Mesh(new THREE.BoxGeometry(3.94, 1.58, 0.11), matEmerald); card.add(rimM);
    const ctaTex = makeCanvasTex(840, 320, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#042f2e'); gr.addColorStop(1, '#0b1526');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = '#34d399'; g.font = '800 26px monospace'; g.textAlign = 'center'; g.fillText('USIPOTEZE MAUZO TENA', w / 2, 74);
      g.fillStyle = '#ffffff'; g.font = '900 60px sans-serif'; g.fillText('COMMENT "ALTRAWARE"', w / 2, 166, w - 64);
      g.fillStyle = '#fbbf24'; g.font = '800 32px monospace'; g.fillText('altra.tanzaniareach.com', w / 2, 246);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(3.74, 1.38), new THREE.MeshBasicMaterial({ map: ctaTex }));
    face.position.z = 0.086; card.add(face);
    gCta.userData = { card };
  }

  function updateWhatsAppCanvas(waCtx, waTex, f) {
    const w = 480, h = 860;
    const secs = Math.floor(lerp(5, 318, smooth(0, 115, f)));
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    const late = f >= 96;

    waCtx.fillStyle = '#0b141a'; waCtx.fillRect(0, 0, w, h);
    waCtx.fillStyle = '#1f2c34'; waCtx.fillRect(0, 0, w, 96);
    waCtx.fillStyle = '#25d366'; waCtx.beginPath(); waCtx.arc(54, 48, 24, 0, Math.PI * 2); waCtx.fill();
    waCtx.fillStyle = '#ffffff'; waCtx.font = '800 26px sans-serif'; waCtx.fillText('Mteja Mpya (DM)', 96, 46);
    waCtx.fillStyle = late ? '#f87171' : '#8696a0'; waCtx.font = '700 20px monospace';
    waCtx.fillText(late ? 'ameondoka • offline' : 'anasubiri jibu...', 96, 76);

    // Incoming customer message bubble
    waCtx.fillStyle = '#202c33'; waCtx.beginPath(); waCtx.roundRect(24, 134, 370, 140, 22); waCtx.fill();
    waCtx.fillStyle = '#ffffff'; waCtx.font = '700 28px sans-serif';
    waCtx.fillText('Habari! Bei ya hiki', 46, 186);
    waCtx.fillText('kifurushi ni shingapi?', 46, 226);
    waCtx.fillStyle = '#8696a0'; waCtx.font = '600 18px monospace'; waCtx.fillText('14:00', 320, 256);

    // Ticking delay timer card
    waCtx.fillStyle = late ? '#450a0a' : '#1e293b';
    waCtx.beginPath(); waCtx.roundRect(24, 314, w - 48, 200, 24); waCtx.fill();
    waCtx.strokeStyle = late ? '#ef4444' : '#f59e0b'; waCtx.lineWidth = 5; waCtx.stroke();
    waCtx.fillStyle = late ? '#fca5a5' : '#fbbf24'; waCtx.font = '800 24px monospace'; waCtx.textAlign = 'center';
    waCtx.fillText('MUDA WA KUSUBIRI', w / 2, 366);
    waCtx.fillStyle = '#ffffff'; waCtx.font = '900 78px monospace';
    waCtx.fillText(`${mm}:${ss}`, w / 2, 456);
    waCtx.font = '700 22px sans-serif'; waCtx.fillStyle = late ? '#f87171' : '#cbd5e1';
    waCtx.fillText(late ? 'HAKUNA JIBU — AMEENDA!' : 'Bado hakuna jibu...', w / 2, 496);

    // Bottom alert when f >= 106
    if (f >= 104) {
      waCtx.fillStyle = '#dc2626'; waCtx.beginPath(); waCtx.roundRect(24, 558, w - 48, 134, 22); waCtx.fill();
      waCtx.fillStyle = '#ffffff'; waCtx.font = '900 32px sans-serif';
      waCtx.fillText('70% WANAKIMBIA', w / 2, 616);
      waCtx.font = '700 24px sans-serif'; waCtx.fillStyle = '#fee2e2';
      waCtx.fillText('KWA MSHINDANI WAKO!', w / 2, 658);
    }
    waCtx.textAlign = 'left';
    waTex.needsUpdate = true;
  }

  const all = [gHook, gAuto, gOrders, gCta];

  function render3D(f) {
    all.forEach((g) => { g.visible = false; });

    if (f < 192) {
      gHook.visible = true;
      const t = f / 30;
      const enter = easeOutBack(smooth(0, 18, f), 1.2);
      const { phone, waCtx, waTex, gauge, blocks, dropTag } = gHook.userData;
      gHook.scale.setScalar(enter);
      updateWhatsAppCanvas(waCtx, waTex, f);
      phone.rotation.set(0.05, 0.24 + Math.sin(t * 0.9) * 0.14, -0.02);
      phone.position.y = 0.06 + Math.sin(t * 1.4) * 0.05;
      gauge.rotation.y = -0.26 + Math.sin(t * 0.7) * 0.12;
      // Top 7 blocks turn red and peel away smoothly during "asilimia sabini wanaenda..." (f >= 106)
      blocks.forEach((b) => {
        if (b.leaves) {
          const order = 9 - b.idx;
          const drop = smooth(104 + order * 6, 134 + order * 6, f);
          b.mesh.position.x = drop * 1.35;
          b.mesh.position.y = b.baseY + drop * 0.35;
          b.mesh.rotation.z = -drop * 0.6;
          b.mat.opacity = clamp(1.0 - drop * 0.88, 0.08, 1.0);
          b.mat.color.set(drop > 0.08 ? '#ef4444' : '#f59e0b');
        }
      });
      const tagK = easeOutBack(smooth(108, 126, f), 1.3);
      dropTag.visible = f >= 108;
      dropTag.scale.setScalar(Math.max(0.01, tagK));
      camera.position.set(0, 0.22, 5.85 - t * 0.04);
      camera.lookAt(0, 0.05, 0);
      rim.color.set(f >= 106 ? '#ef4444' : '#f59e0b');
    } else if (f < 327) {
      gAuto.visible = true;
      const lf = f - 192, t = lf / 30;
      const enter = easeOutBack(smooth(0, 18, lf), 1.25);
      const { laptop, orb, ring } = gAuto.userData;
      gAuto.scale.setScalar(enter);
      laptop.rotation.y = 0.18 + Math.sin(t * 0.9) * 0.14;
      laptop.position.y = -0.14 + Math.sin(t * 1.5) * 0.04;
      orb.position.y = 0.12 + Math.sin(t * 2.0) * 0.08;
      orb.rotation.y = -0.25 + Math.sin(t * 1.4) * 0.25;
      ring.rotation.z = t * 1.2;
      camera.position.set(0, 0.22, 5.75 - t * 0.05);
      camera.lookAt(0.04, 0.02, 0);
      rim.color.set('#38bdf8');
    } else if (f < 427) {
      gOrders.visible = true;
      const lf = f - 327, t = lf / 30;
      const enter = easeOutBack(smooth(0, 18, lf), 1.25);
      const { board, coin } = gOrders.userData;
      gOrders.scale.setScalar(enter);
      board.rotation.y = -0.16 + Math.sin(t * 0.9) * 0.14;
      board.position.y = 0.02 + Math.sin(t * 1.4) * 0.04;
      coin.rotation.y = -0.20 + Math.sin(t * 1.5) * 0.34;
      coin.position.y = Math.sin(t * 2.0) * 0.08;
      camera.position.set(0, 0.20, 5.75 - t * 0.05);
      camera.lookAt(0.05, 0.0, 0);
      rim.color.set('#10b981');
    } else {
      gCta.visible = true;
      const lf = f - 427, t = lf / 30;
      const enter = easeOutBack(smooth(0, 18, lf), 1.3);
      const { card } = gCta.userData;
      card.scale.setScalar(enter);
      card.rotation.y = Math.sin(t * 1.2) * 0.14;
      card.rotation.x = Math.sin(t * 0.9) * 0.05;
      card.position.y = Math.sin(t * 1.8) * 0.06;
      camera.position.set(0, 0.12, 5.65 - t * 0.06);
      camera.lookAt(0, 0, 0);
      rim.color.set('#10b981');
    }

    renderer.render(scene, camera);
  }

  return { render3D };
}
