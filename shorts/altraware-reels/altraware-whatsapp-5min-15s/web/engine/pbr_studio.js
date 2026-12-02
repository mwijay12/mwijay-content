// Altraware Studio — Reusable HDRI Lighting + PBR Texture Maps + Rigged GLB Host Module (pbr_studio.js)
// Works 100% offline with Three.js r160 + Playwright SwiftShader (Windows CPU & Arena.ai cloud).
import * as THREE from '../lib/three.module.js';
import { RGBELoader } from '../lib/RGBELoader.js';
import { RoomEnvironment } from '../lib/RoomEnvironment.js';
import { GLTFLoader } from '../lib/GLTFLoader.js';

/**
 * Loads a real Poly Haven CC0 .hdr studio map via RGBELoader + PMREMGenerator,
 * falling back cleanly to RoomEnvironment if no .hdr URL is provided or offline.
 */
export async function applyStudioHDRI(renderer, scene, hdrUrl = null, intensity = 1.0, showBackground = false) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  let envRT = null;

  if (hdrUrl) {
    try {
      const hdrTex = await new Promise((res, rej) => {
        new RGBELoader().load(hdrUrl, res, undefined, rej);
      });
      hdrTex.mapping = THREE.EquirectangularReflectionMapping;
      envRT = pmrem.fromEquirectangular(hdrTex);
      hdrTex.dispose();
    } catch (e) {
      console.warn('[pbr_studio] HDRI load fallback to RoomEnvironment:', e);
    }
  }
  if (!envRT) {
    envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  }

  scene.environment = envRT.texture;
  if ('environmentIntensity' in scene) scene.environmentIntensity = intensity;
  if (showBackground) scene.background = envRT.texture;
  pmrem.dispose();
  return envRT.texture;
}

/**
 * Generates deterministic procedural PBR texture sets (brushed aluminum, micro-grain matte plastic,
 * satin studio oak wood) so 3D hardware & Zack D. cutaways have real tactile specular micro-detail!
 */
export function makeBrushedMetalMaps(tint = '#cbd5e1') {
  const w = 512, h = 512;
  const colC = document.createElement('canvas'); colC.width = w; colC.height = h;
  const roughC = document.createElement('canvas'); roughC.width = w; roughC.height = h;
  const bumpC = document.createElement('canvas'); bumpC.width = w; bumpC.height = h;
  const cg = colC.getContext('2d'), rg = roughC.getContext('2d'), bg = bumpC.getContext('2d');

  cg.fillStyle = tint; cg.fillRect(0, 0, w, h);
  rg.fillStyle = '#484848'; rg.fillRect(0, 0, w, h);
  bg.fillStyle = '#808080'; bg.fillRect(0, 0, w, h);

  // Deterministic horizontal brushed streaks
  for (let y = 0; y < h; y++) {
    const v = Math.sin(y * 12.9898) * 43758.5453;
    const n = v - Math.floor(v);
    const alpha = 0.03 + n * 0.06;
    cg.fillStyle = n > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`;
    cg.fillRect(0, y, w, 1);
    const rVal = Math.floor(52 + n * 48);
    rg.fillStyle = `rgb(${rVal},${rVal},${rVal})`; rg.fillRect(0, y, w, 1);
    const bVal = Math.floor(110 + n * 36);
    bg.fillStyle = `rgb(${bVal},${bVal},${bVal})`; bg.fillRect(0, y, w, 1);
  }
  const map = new THREE.CanvasTexture(colC); map.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(roughC);
  const bumpMap = new THREE.CanvasTexture(bumpC);
  for (const t of [map, roughnessMap, bumpMap]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; }
  return { map, roughnessMap, bumpMap };
}

export function makeMicroGrainMaps() {
  const w = 256, h = 256;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = Math.sin((i + 1) * 78.233) * 43758.5453;
    const n = v - Math.floor(v);
    const val = Math.floor(110 + n * 50);
    img.data[i * 4] = val; img.data[i * 4 + 1] = val; img.data[i * 4 + 2] = val; img.data[i * 4 + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function makePBRMaterials() {
  const silver = makeBrushedMetalMaps('#d8e0ea');
  const darkMetal = makeBrushedMetalMaps('#1e293b');
  const grain = makeMicroGrainMaps();

  return {
    brushedSilver: new THREE.MeshPhysicalMaterial({
      map: silver.map, roughnessMap: silver.roughnessMap, bumpMap: silver.bumpMap, bumpScale: 0.008,
      metalness: 0.90, roughness: 0.26, clearcoat: 0.35, clearcoatRoughness: 0.14, envMapIntensity: 1.35,
    }),
    brushedDark: new THREE.MeshPhysicalMaterial({
      map: darkMetal.map, roughnessMap: darkMetal.roughnessMap, bumpMap: darkMetal.bumpMap, bumpScale: 0.006,
      metalness: 0.78, roughness: 0.30, clearcoat: 0.45, clearcoatRoughness: 0.12, envMapIntensity: 1.30,
    }),
    gorillaGlass: new THREE.MeshPhysicalMaterial({
      color: '#ffffff', transparent: true, opacity: 0.14, roughness: 0.04, metalness: 0.05,
      clearcoat: 1.0, clearcoatRoughness: 0.03, reflectivity: 0.98, envMapIntensity: 1.8, depthWrite: false,
    }),
    satinCobalt: new THREE.MeshPhysicalMaterial({
      color: '#2563eb', bumpMap: grain, bumpScale: 0.004, roughness: 0.28, metalness: 0.35,
      clearcoat: 0.65, clearcoatRoughness: 0.12, envMapIntensity: 1.25,
    }),
    satinEmerald: new THREE.MeshPhysicalMaterial({
      color: '#10b981', bumpMap: grain, bumpScale: 0.004, roughness: 0.26, metalness: 0.28,
      clearcoat: 0.70, clearcoatRoughness: 0.10, envMapIntensity: 1.25,
    }),
    satinCrimson: new THREE.MeshPhysicalMaterial({
      color: '#ef4444', bumpMap: grain, bumpScale: 0.005, roughness: 0.32, metalness: 0.18,
      clearcoat: 0.55, clearcoatRoughness: 0.16, envMapIntensity: 1.15,
    }),
    satinGold: new THREE.MeshPhysicalMaterial({
      map: silver.map, roughnessMap: silver.roughnessMap, bumpMap: silver.bumpMap, bumpScale: 0.006,
      color: '#f59e0b', metalness: 0.88, roughness: 0.22, clearcoat: 0.40, envMapIntensity: 1.45,
    }),
    zackSkinMatte: new THREE.MeshPhysicalMaterial({
      color: '#d9a482', bumpMap: grain, bumpScale: 0.003, roughness: 0.46, metalness: 0.0,
      sheen: 0.35, sheenRoughness: 0.6, clearcoat: 0.08, envMapIntensity: 0.95,
    }),
    zackXrayShell: new THREE.MeshPhysicalMaterial({
      color: '#bae6fd', transparent: true, opacity: 0.24, roughness: 0.12, metalness: 0.05,
      clearcoat: 1.0, clearcoatRoughness: 0.08, envMapIntensity: 1.6, depthWrite: false, side: THREE.DoubleSide,
    }),
  };
}

/**
 * Loads ANY Rigged Human GLB (Xbot, Michelle, or future noellyne.glb) and returns
 * a clean bone dictionary + morph-target lip-sync controller!
 */
export async function loadRiggedHumanGLB(url) {
  const gltf = await new Promise((res, rej) => {
    new GLTFLoader().load(url, res, undefined, rej);
  });
  const root = gltf.scene;
  const bones = {};
  const morphMeshes = [];

  root.traverse((obj) => {
    if (obj.isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.morphTargetDictionary && obj.morphTargetInfluences) {
        morphMeshes.push(obj);
      }
    }
    if (obj.isBone) {
      bones[obj.name] = obj;
      // Store rest pose quaternions for deterministic frame-exact procedural posing!
      obj.userData.restRot = obj.rotation.clone();
    }
  });

  function setMorph(name, value) {
    for (const m of morphMeshes) {
      const idx = m.morphTargetDictionary[name];
      if (idx !== undefined) m.morphTargetInfluences[idx] = value;
    }
  }

  function resetPose() {
    for (const b of Object.values(bones)) {
      if (b.userData.restRot) b.rotation.copy(b.userData.restRot);
    }
  }

  return { root, bones, animations: gltf.animations || [], morphMeshes, setMorph, resetPose };
}
