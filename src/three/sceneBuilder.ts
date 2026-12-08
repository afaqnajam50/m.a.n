import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createParticleSpriteTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.28, 'rgba(102, 227, 237, 0.85)');
    grad.addColorStop(0.65, 'rgba(50, 130, 246, 0.22)');
    grad.addColorStop(1, 'rgba(4, 8, 18, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export interface StudioSceneHandles {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  heroCoreGroup: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  crystalCore: THREE.Mesh;
  wireLattice: THREE.LineSegments;
  satelliteGroup: THREE.Group;
  floatingAccents: THREE.InstancedMesh;
  particles: THREE.Points;
  dispose: () => void;
}

export function buildStudioScene(
  renderer: THREE.WebGLRenderer,
  particleCount: number,
  isSoftwareGl: boolean
): StudioSceneHandles {
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x040812, 0.032);

  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 0.2, 11.5);

  // Studio PBR environment reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  pmremGenerator.dispose();

  // 3-point studio lighting (warm key, cool hemisphere fill, electric cyan rim)
  const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x07101f, 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1e0, 1.8);
  keyLight.position.set(6, 7, 8);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x22d3ee, 2.4, 30);
  rimLight.position.set(-5, -2, 6);
  scene.add(rimLight);

  // Composite Hero Engineering Core (7 distinct parts across 3 silhouette scales)
  const heroCoreGroup = new THREE.Group();
  heroCoreGroup.position.set(2.9, 0.15, -0.5);

  const brushedMetalMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.9,
    roughness: 0.22,
  });

  const navyAnodizedMat = new THREE.MeshStandardMaterial({
    color: 0x0f2547,
    metalness: 0.72,
    roughness: 0.42,
  });

  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    metalness: 0.15,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    ior: 1.58,
    transparent: true,
    opacity: isSoftwareGl ? 0.52 : 0.78,
    emissive: 0x083344,
    emissiveIntensity: 0.55,
  });

  const wireMat = new THREE.LineBasicMaterial({
    color: 0x66e3ed,
    transparent: true,
    opacity: 0.65,
  });

  const accentCyanMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    metalness: 0.45,
    roughness: 0.28,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.6,
  });

  // 1. Primary outer machined gimbal ring
  const outerRingGeo = new THREE.TorusGeometry(2.1, 0.055, 16, 72);
  const outerRing = new THREE.Mesh(outerRingGeo, brushedMetalMat);
  outerRing.rotation.x = Math.PI * 0.28;
  heroCoreGroup.add(outerRing);

  // 2. Secondary inner anodized gyro ring
  const innerRingGeo = new THREE.TorusGeometry(1.62, 0.045, 14, 60);
  const innerRing = new THREE.Mesh(innerRingGeo, navyAnodizedMat);
  innerRing.rotation.y = Math.PI * 0.35;
  heroCoreGroup.add(innerRing);

  // 3. Stepped calibration collars (LatheGeometry) at top and bottom poles
  const collarPoints = [
    new THREE.Vector2(0.18, 0),
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.46, 0.08),
    new THREE.Vector2(0.28, 0.16),
    new THREE.Vector2(0.18, 0.16),
  ];
  const collarGeo = new THREE.LatheGeometry(collarPoints, 24);
  const topCollar = new THREE.Mesh(collarGeo, navyAnodizedMat);
  topCollar.position.y = 1.25;
  const bottomCollar = new THREE.Mesh(collarGeo, navyAnodizedMat);
  bottomCollar.rotation.x = Math.PI;
  bottomCollar.position.y = -1.25;
  heroCoreGroup.add(topCollar, bottomCollar);

  // 4. Faceted central crystal polyhedron
  const crystalGeo = new THREE.IcosahedronGeometry(0.95, 0);
  const crystalCore = new THREE.Mesh(crystalGeo, crystalMat);
  heroCoreGroup.add(crystalCore);

  // 5. Outer wireframe cage around crystal core
  const cageGeo = new THREE.IcosahedronGeometry(1.22, 1);
  const cageEdges = new THREE.EdgesGeometry(cageGeo, 15);
  const wireLattice = new THREE.LineSegments(cageEdges, wireMat);
  heroCoreGroup.add(wireLattice);

  // 6. Orbital satellite nodes (4 precision octahedrons on equatorial plane)
  const satelliteGroup = new THREE.Group();
  const satGeo = new THREE.OctahedronGeometry(0.14, 0);
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const sat = new THREE.Mesh(satGeo, accentCyanMat);
    sat.position.set(Math.cos(angle) * 2.1, Math.sin(angle) * 0.35, Math.sin(angle) * 2.1);
    satelliteGroup.add(sat);
  }
  heroCoreGroup.add(satelliteGroup);

  scene.add(heroCoreGroup);

  // 7. Instanced floating geometric prism accents across background depth
  const accentCount = 26;
  const accentGeo = new THREE.OctahedronGeometry(0.16, 0);
  const accentInstMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    metalness: 0.7,
    roughness: 0.3,
    transparent: true,
    opacity: 0.65,
  });
  const floatingAccents = new THREE.InstancedMesh(accentGeo, accentInstMat, accentCount);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  for (let i = 0; i < accentCount; i++) {
    const spreadX = ((i % 7) - 3) * 3.4 + (Math.sin(i * 1.9) * 1.2);
    const spreadY = (Math.floor(i / 7) - 1.5) * 3.2 + (Math.cos(i * 2.3) * 1.1);
    const spreadZ = -3.5 - (i % 5) * 2.2;
    dummy.position.set(spreadX, spreadY, spreadZ);
    dummy.rotation.set(i * 0.45, i * 0.7, 0);
    const s = 0.65 + (i % 4) * 0.25;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    floatingAccents.setMatrixAt(i, dummy.matrix);

    color.setHex(i % 3 === 0 ? 0x22d3ee : i % 3 === 1 ? 0x60a5fa : 0xcbd5e1);
    floatingAccents.setColorAt(i, color);
  }
  floatingAccents.instanceMatrix.needsUpdate = true;
  if (floatingAccents.instanceColor) floatingAccents.instanceColor.needsUpdate = true;
  floatingAccents.computeBoundingSphere();
  scene.add(floatingAccents);

  // Interactive 3D Particle Field
  const pGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const c1 = new THREE.Color(0x22d3ee);
  const c2 = new THREE.Color(0x60a5fa);
  const c3 = new THREE.Color(0xe2e8f0);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    // Deterministic pseudo-random distribution for clean reproducible framing
    const seed1 = Math.sin(i * 12.9898) * 43758.5453;
    const seed2 = Math.sin(i * 78.233) * 43758.5453;
    const seed3 = Math.sin(i * 39.425) * 43758.5453;
    const rx = seed1 - Math.floor(seed1);
    const ry = seed2 - Math.floor(seed2);
    const rz = seed3 - Math.floor(seed3);

    positions[i3] = (rx - 0.5) * 24;
    positions[i3 + 1] = (ry - 0.5) * 15;
    positions[i3 + 2] = (rz - 0.5) * 14 - 2;

    const paletteColor = i % 5 === 0 ? c1 : i % 2 === 0 ? c2 : c3;
    colors[i3] = paletteColor.r;
    colors[i3 + 1] = paletteColor.g;
    colors[i3 + 2] = paletteColor.b;
  }

  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const spriteTexture = createParticleSpriteTexture();
  const pMat = new THREE.PointsMaterial({
    size: 0.18,
    map: spriteTexture,
    transparent: true,
    opacity: 0.8,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  const dispose = () => {
    outerRingGeo.dispose();
    innerRingGeo.dispose();
    collarGeo.dispose();
    crystalGeo.dispose();
    cageGeo.dispose();
    cageEdges.dispose();
    satGeo.dispose();
    accentGeo.dispose();
    pGeo.dispose();

    brushedMetalMat.dispose();
    navyAnodizedMat.dispose();
    crystalMat.dispose();
    wireMat.dispose();
    accentCyanMat.dispose();
    accentInstMat.dispose();
    pMat.dispose();

    spriteTexture.dispose();
    envRT.dispose();
  };

  return {
    scene,
    camera,
    heroCoreGroup,
    outerRing,
    innerRing,
    crystalCore,
    wireLattice,
    satelliteGroup,
    floatingAccents,
    particles,
    dispose,
  };
}
