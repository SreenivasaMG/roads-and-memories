import * as THREE from 'three';

/**
 * Shared procedural sunlit matte architectural paper-craft diorama builders.
 * - High roughness (0.85–0.95), low metalness (0–0.1), soft PCF shadows
 * - Daylight ("Sunlit Linen") -> #FAF5EA | Evening ("Clocktower Dusk") -> #121A17
 * - Golden clock bloom (#D89B3C / #F0B454) + spire beacon lantern
 * - White Volkswagen Tiguan-inspired SUV with teal/sage world-map side accent
 */

export const THEME_PALETTES = {
  light: {
    bg: new THREE.Color(0xfaf5ea),
    ground: new THREE.Color(0xfaf5ea),
    hillSageA: new THREE.Color(0x6b8e71),
    hillSageB: new THREE.Color(0x9ab398),
    hillSandA: new THREE.Color(0xdfd2b8),
    hillSandB: new THREE.Color(0xefe4ce),
    hemiSky: new THREE.Color(0xfdf9ee),
    hemiGround: new THREE.Color(0xd5c09b),
    hemiIntensity: 1.08,
    keyColor: new THREE.Color(0xfff1d4),
    keyIntensity: 1.42,
    rimColor: new THREE.Color(0xa6bfa9),
    rimIntensity: 0.42,
    windowEmissive: 0.0,
    clockEmissiveColor: new THREE.Color(0xd89b3c),
    clockBaseEmissive: 0.06,
    beaconBaseEmissive: 0.14,
    lanternEmissive: 0.06,
    headlightEmissive: 0.08,
    beamOpacity: 0.0,
    spotIntensity: 0.0,
  },
  dark: {
    bg: new THREE.Color(0x121a17),
    ground: new THREE.Color(0x17211d),
    hillSageA: new THREE.Color(0x283a30),
    hillSageB: new THREE.Color(0x1f2e26),
    hillSandA: new THREE.Color(0x3a362b),
    hillSandB: new THREE.Color(0x282720),
    hemiSky: new THREE.Color(0x759285),
    hemiGround: new THREE.Color(0x1f2621),
    hemiIntensity: 0.88,
    keyColor: new THREE.Color(0xffcc88),
    keyIntensity: 1.56,
    rimColor: new THREE.Color(0x74978b),
    rimIntensity: 0.78,
    windowEmissive: 0.96,
    clockEmissiveColor: new THREE.Color(0xf0b454),
    clockBaseEmissive: 0.55,
    beaconBaseEmissive: 1.15,
    lanternEmissive: 1.45,
    headlightEmissive: 1.55,
    beamOpacity: 0.28,
    spotIntensity: 7.2,
  },
};

export function createResourceRegistry() {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();

  return {
    geo(g) {
      geometries.add(g);
      return g;
    },
    mat(m) {
      materials.add(m);
      return m;
    },
    tex(t) {
      textures.add(t);
      return t;
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      geometries.clear();
      materials.clear();
      textures.clear();
    },
  };
}

export function makePaperMat(reg, color, opts = {}) {
  return reg.mat(
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.91,
      metalness: opts.metalness ?? 0.02,
      flatShading: opts.flatShading ?? false,
      map: opts.map ?? null,
      emissive: opts.emissive ?? 0x000000,
      emissiveMap: opts.emissiveMap ?? null,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1,
      depthWrite: opts.depthWrite ?? true,
      side: opts.side ?? THREE.FrontSide,
    })
  );
}

/** Subtle pressed-linen grain texture for paper-craft cardstock warmth. */
export function createPaperGrainTexture(reg) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#F7F3EA';
  ctx.fillRect(0, 0, size, size);

  // Subtle orthogonal woven threads for tactile cardstock surfaces
  ctx.fillStyle = 'rgba(130, 114, 88, 0.05)';
  for (let i = 0; i < size; i += 6) {
    ctx.fillRect(i, 0, 1, size);
    ctx.fillRect(0, i + 2, size, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return reg.tex(tex);
}

/** Parchment ribbon highway texture with delicate terracotta centreline. */
export function createRoadRibbonTexture(reg) {
  const w = 128;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#E0D1B4';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = '#C9B796';
  ctx.fillRect(0, 0, 12, h);
  ctx.fillRect(w - 12, 0, 12, h);

  ctx.fillStyle = 'rgba(201, 99, 58, 0.78)';
  for (let y = 12; y < h; y += 64) {
    ctx.fillRect(w / 2 - 2.5, y, 5, 30);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 14);
  tex.colorSpace = THREE.SRGBColorSpace;
  return reg.tex(tex);
}

/** Subtle teal/sage expedition world-map side stripe texture for the White VW Tiguan SUV. */
export function createTiguanStripeTexture(reg) {
  const w = 512;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, 'rgba(63, 134, 126, 0)');
  grad.addColorStop(0.1, 'rgba(63, 134, 126, 0.30)');
  grad.addColorStop(0.85, 'rgba(107, 142, 113, 0.32)');
  grad.addColorStop(1, 'rgba(63, 134, 126, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(8, 46, w - 16, 46);

  ctx.fillStyle = 'rgba(42, 116, 112, 0.80)';
  ctx.beginPath();
  ctx.ellipse(98, 48, 22, 27, -0.22, 0, Math.PI * 2);
  ctx.ellipse(122, 84, 14, 20, 0.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(84, 134, 108, 0.82)';
  ctx.beginPath();
  ctx.ellipse(230, 44, 27, 15, 0.08, 0, Math.PI * 2);
  ctx.ellipse(244, 79, 20, 24, -0.08, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(42, 112, 108, 0.80)';
  ctx.beginPath();
  ctx.ellipse(344, 52, 48, 22, -0.05, 0, Math.PI * 2);
  ctx.ellipse(322, 78, 12, 16, 0.1, 0, Math.PI * 2);
  ctx.ellipse(412, 88, 16, 10, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(201, 99, 58, 0.88)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([6, 6]);
  ctx.beginPath();
  ctx.moveTo(322, 72);
  ctx.quadraticCurveTo(274, 24, 218, 36);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return reg.tex(tex);
}

/** Soft feathered golden halo sprite texture for beacon & headlight glow. */
export function createRadialGlowTexture(reg, innerColor = 'rgba(240, 180, 84, 0.95)', outerColor = 'rgba(240, 180, 84, 0)') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.4, innerColor.replace('0.95', '0.35'));
  grad.addColorStop(1, outerColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return reg.tex(tex);
}

export function createLightPoolTexture(reg) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size * 0.12, size * 0.5, 4, size * 0.45, size * 0.5, size * 0.52);
  grad.addColorStop(0, 'rgba(245, 198, 114, 0.95)');
  grad.addColorStop(0.38, 'rgba(240, 180, 84, 0.42)');
  grad.addColorStop(1, 'rgba(240, 180, 84, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return reg.tex(tex);
}

/** Crisp Gothic clock dial texture used for both `map` and `emissiveMap` on Big Ben. */
export function createClockFaceTexture(reg) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#F5E9C8';
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = '#2B2922';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, size - 14, size - 14);

  const cx = size / 2;
  const cy = size / 2;
  const r = 88;

  ctx.strokeStyle = '#9C7A3C';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FFF7DE';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2D2921';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r - 20, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#1E1B16';
    ctx.lineWidth = i % 3 === 0 ? 6 : 3.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * (r - 19), cy + Math.sin(ang) * (r - 19));
    ctx.lineTo(cx + Math.cos(ang) * (r - 4), cy + Math.sin(ang) * (r - 4));
    ctx.stroke();
  }

  ctx.strokeStyle = '#181611';
  ctx.lineCap = 'round';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 32, cy - 28);
  ctx.stroke();

  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 42, cy - 46);
  ctx.stroke();

  ctx.fillStyle = '#8C6A2E';
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return reg.tex(tex);
}

/** Builds a flat matte paper ribbon mesh along a CatmullRomCurve3. */
export function buildRibbonRoad(reg, curve, opts = {}) {
  const segments = opts.segments ?? 120;
  const halfWidth = opts.halfWidth ?? 0.44;
  const thickness = opts.thickness ?? 0.05;
  const roadTex = createRoadRibbonTexture(reg);
  if (opts.repeatY) roadTex.repeat.set(1, opts.repeatY);
  const topMat = makePaperMat(reg, 0xffffff, { roughness: 0.93, map: roadTex });
  const sideMat = makePaperMat(reg, 0xc7b593, { roughness: 0.95 });

  const topPos = [];
  const topUv = [];
  const topIdx = [];
  const sidePos = [];
  const sideIdx = [];

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const p = curve.getPoint(t);
    const tangent = curve.getTangent(t).normalize();
    const right = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const l = p.clone().addScaledVector(right, -halfWidth);
    const r = p.clone().addScaledVector(right, halfWidth);

    topPos.push(l.x, l.y, l.z, r.x, r.y, r.z);
    topUv.push(0, t, 1, t);

    sidePos.push(l.x, l.y, l.z, l.x, l.y - thickness, l.z);
    sidePos.push(r.x, r.y, r.z, r.x, r.y - thickness, r.z);

    if (i < segments) {
      const a = i * 2;
      topIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      const s = i * 4;
      sideIdx.push(s, s + 4, s + 1, s + 1, s + 4, s + 5);
      sideIdx.push(s + 2, s + 3, s + 6, s + 3, s + 7, s + 6);
    }
  }

  const group = new THREE.Group();
  const topGeo = reg.geo(new THREE.BufferGeometry());
  topGeo.setAttribute('position', new THREE.Float32BufferAttribute(topPos, 3));
  topGeo.setAttribute('uv', new THREE.Float32BufferAttribute(topUv, 2));
  topGeo.setIndex(topIdx);
  topGeo.computeVertexNormals();
  const topMesh = new THREE.Mesh(topGeo, topMat);
  topMesh.receiveShadow = true;
  group.add(topMesh);

  const sideGeo = reg.geo(new THREE.BufferGeometry());
  sideGeo.setAttribute('position', new THREE.Float32BufferAttribute(sidePos, 3));
  sideGeo.setIndex(sideIdx);
  sideGeo.computeVertexNormals();
  const sideMesh = new THREE.Mesh(sideGeo, sideMat);
  sideMesh.receiveShadow = true;
  sideMesh.castShadow = true;
  group.add(sideMesh);

  return group;
}

/**
 * Procedural matte White Volkswagen Tiguan-inspired SUV.
 * Forward axis: +X. Half-length at scale 1.0 is ~0.96 units.
 */
export function buildTiguanVehicle(reg) {
  const group = new THREE.Group();

  const bodyWhite = makePaperMat(reg, 0xf6f3eb, { roughness: 0.87, metalness: 0.03 });
  const cladding = makePaperMat(reg, 0x2f3532, { roughness: 0.93, metalness: 0.03 });
  const glassMat = makePaperMat(reg, 0x23302f, { roughness: 0.62, metalness: 0.09 });
  const railMat = makePaperMat(reg, 0x292f2c, { roughness: 0.86, metalness: 0.08 });
  const tireMat = makePaperMat(reg, 0x222522, { roughness: 0.95, metalness: 0.01 });
  const rimMat = makePaperMat(reg, 0xc7c4ba, { roughness: 0.78, metalness: 0.1 });
  const stripeTex = createTiguanStripeTexture(reg);
  const stripeMat = makePaperMat(reg, 0xffffff, {
    roughness: 0.87,
    metalness: 0.02,
    map: stripeTex,
    transparent: true,
    depthWrite: false,
  });

  const headlightMat = makePaperMat(reg, 0xfbf2d8, {
    roughness: 0.65,
    emissive: 0xf0b454,
    emissiveIntensity: 0.08,
  });
  const taillightMat = makePaperMat(reg, 0xc9633a, {
    roughness: 0.8,
    emissive: 0xc9633a,
    emissiveIntensity: 0.12,
  });

  const lowerShape = new THREE.Shape();
  lowerShape.moveTo(-0.88, 0.22);
  lowerShape.lineTo(0.88, 0.22);
  lowerShape.quadraticCurveTo(0.95, 0.24, 0.96, 0.34);
  lowerShape.lineTo(0.94, 0.48);
  lowerShape.quadraticCurveTo(0.91, 0.53, 0.82, 0.54);
  lowerShape.lineTo(0.36, 0.56);
  lowerShape.lineTo(-0.84, 0.56);
  lowerShape.quadraticCurveTo(-0.92, 0.55, -0.94, 0.45);
  lowerShape.quadraticCurveTo(-0.96, 0.28, -0.88, 0.22);

  const lowerGeo = reg.geo(
    new THREE.ExtrudeGeometry(lowerShape, {
      depth: 0.74,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 10,
    })
  );
  lowerGeo.translate(0, 0, -0.37);
  const lowerMesh = new THREE.Mesh(lowerGeo, bodyWhite);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  group.add(lowerMesh);

  const sill = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.82, 0.06, 0.8)), cladding);
  sill.position.set(0, 0.225, 0);
  sill.castShadow = true;
  group.add(sill);

  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-0.80, 0.54);
  cabinShape.lineTo(0.42, 0.54);
  cabinShape.lineTo(0.18, 0.84);
  cabinShape.lineTo(-0.68, 0.84);
  cabinShape.lineTo(-0.80, 0.54);

  const cabinGeo = reg.geo(
    new THREE.ExtrudeGeometry(cabinShape, {
      depth: 0.65,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.015,
      bevelSegments: 2,
    })
  );
  cabinGeo.translate(0, 0, -0.325);
  const cabinMesh = new THREE.Mesh(cabinGeo, glassMat);
  cabinMesh.castShadow = true;
  group.add(cabinMesh);

  const roof = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.95, 0.045, 0.69)), bodyWhite);
  roof.position.set(-0.26, 0.855, 0);
  roof.castShadow = true;
  group.add(roof);

  const spoiler = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.14, 0.04, 0.65)), bodyWhite);
  spoiler.position.set(-0.74, 0.855, 0);
  spoiler.rotation.z = 0.08;
  group.add(spoiler);

  const aPillarGeo = reg.geo(new THREE.BoxGeometry(0.05, 0.36, 0.045));
  const bPillarGeo = reg.geo(new THREE.BoxGeometry(0.045, 0.3, 0.04));
  const cPillarGeo = reg.geo(new THREE.BoxGeometry(0.11, 0.32, 0.048));
  const roofRailGeo = reg.geo(new THREE.BoxGeometry(0.76, 0.025, 0.025));
  const mirrorGeo = reg.geo(new THREE.BoxGeometry(0.09, 0.055, 0.08));

  [-0.335, 0.335].forEach((pz) => {
    const aPillar = new THREE.Mesh(aPillarGeo, bodyWhite);
    aPillar.position.set(0.28, 0.69, pz);
    aPillar.rotation.z = 0.64;
    group.add(aPillar);

    const bPillar = new THREE.Mesh(bPillarGeo, cladding);
    bPillar.position.set(-0.14, 0.69, pz);
    group.add(bPillar);

    const cPillar = new THREE.Mesh(cPillarGeo, bodyWhite);
    cPillar.position.set(-0.69, 0.69, pz);
    cPillar.rotation.z = -0.34;
    group.add(cPillar);

    const rail = new THREE.Mesh(roofRailGeo, railMat);
    rail.position.set(-0.26, 0.895, pz * 0.78);
    group.add(rail);

    const mirror = new THREE.Mesh(mirrorGeo, bodyWhite);
    mirror.position.set(0.26, 0.57, pz > 0 ? pz + 0.08 : pz - 0.08);
    group.add(mirror);
  });

  const stripeGeo = reg.geo(new THREE.PlaneGeometry(1.32, 0.28));
  const rightStripe = new THREE.Mesh(stripeGeo, stripeMat);
  rightStripe.position.set(-0.02, 0.40, 0.398);
  group.add(rightStripe);

  const leftStripe = new THREE.Mesh(stripeGeo, stripeMat);
  leftStripe.position.set(-0.02, 0.40, -0.398);
  leftStripe.rotation.y = Math.PI;
  group.add(leftStripe);

  const grille = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.03, 0.1, 0.44)), cladding);
  grille.position.set(0.955, 0.39, 0);
  group.add(grille);

  const headLampGeo = reg.geo(new THREE.BoxGeometry(0.04, 0.055, 0.16));
  const tailLampGeo = reg.geo(new THREE.BoxGeometry(0.04, 0.055, 0.19));

  [-0.29, 0.29].forEach((lz) => {
    const head = new THREE.Mesh(headLampGeo, headlightMat);
    head.position.set(0.952, 0.42, lz);
    group.add(head);

    const tail = new THREE.Mesh(tailLampGeo, taillightMat);
    tail.position.set(-0.945, 0.44, lz);
    group.add(tail);
  });

  const beamTex = createLightPoolTexture(reg);
  const beamMat = makePaperMat(reg, 0xf0b454, {
    roughness: 1,
    metalness: 0,
    map: beamTex,
    emissive: 0xf0b454,
    emissiveMap: beamTex,
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const pool = new THREE.Mesh(reg.geo(new THREE.PlaneGeometry(2.4, 1.05)), beamMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(2.05, 0.045, 0);
  group.add(pool);

  const headSpot = new THREE.SpotLight(0xf0b454, 0, 7.5, Math.PI / 4.2, 0.65, 1.4);
  headSpot.position.set(0.98, 0.42, 0);
  headSpot.target.position.set(3.8, 0.0, 0);
  group.add(headSpot);
  group.add(headSpot.target);

  const wheelGroups = [];
  const wheelGeo = reg.geo(new THREE.CylinderGeometry(0.185, 0.185, 0.13, 20));
  const rimGeo = reg.geo(new THREE.CylinderGeometry(0.11, 0.11, 0.138, 14));
  const spokeGeo = reg.geo(new THREE.BoxGeometry(0.18, 0.025, 0.145));

  [
    [0.56, 0.185, 0.365],
    [0.56, 0.185, -0.365],
    [-0.56, 0.185, 0.365],
    [-0.56, 0.185, -0.365],
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    const tire = new THREE.Mesh(wheelGeo, tireMat);
    tire.rotation.x = Math.PI / 2;
    tire.castShadow = true;
    wg.add(tire);
    const rim = new THREE.Mesh(rimGeo, rimMat);
    rim.rotation.x = Math.PI / 2;
    wg.add(rim);
    const sp1 = new THREE.Mesh(spokeGeo, cladding);
    const sp2 = new THREE.Mesh(spokeGeo, cladding);
    sp2.rotation.z = Math.PI / 2;
    wg.add(sp1, sp2);
    group.add(wg);
    wheelGroups.push(wg);
  });

  return { group, wheelGroups, headlightMat, taillightMat, beamMat, headSpot, wheelRadius: 0.185 };
}

export function createTreeKit(reg) {
  return {
    trunkMat: makePaperMat(reg, 0x6b5842, { roughness: 0.94 }),
    trunkGeo: reg.geo(new THREE.CylinderGeometry(0.04, 0.055, 0.34, 6)),
    canopyGeo: reg.geo(new THREE.ConeGeometry(0.24, 0.72, 7)),
  };
}

export function addPaperTree(reg, parent, x, y, z, scale, canopyMat, kit = null) {
  const shared = kit || createTreeKit(reg);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(scale);
  const trunk = new THREE.Mesh(shared.trunkGeo, shared.trunkMat);
  trunk.position.y = 0.17;
  trunk.castShadow = true;
  g.add(trunk);
  const canopy = new THREE.Mesh(shared.canopyGeo, canopyMat);
  canopy.position.y = 0.62;
  canopy.castShadow = true;
  canopy.receiveShadow = true;
  g.add(canopy);
  parent.add(g);
}

/** Sunlit Bangalore Palace miniature origin silhouette. */
export function buildBangalorePalaceSilhouette(reg) {
  const group = new THREE.Group();
  const stone = makePaperMat(reg, 0xe7d6b7, { roughness: 0.92 });
  const stoneDark = makePaperMat(reg, 0xd0ba94, { roughness: 0.93 });
  const roofSage = makePaperMat(reg, 0x5f7d64, { roughness: 0.9 });
  const roofTerra = makePaperMat(reg, 0xc9633a, { roughness: 0.9 });
  const winMat = makePaperMat(reg, 0x3b443e, {
    roughness: 0.88,
    emissive: 0xf0b454,
    emissiveIntensity: 0,
  });

  const base = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(3.1, 0.16, 2.0)), stoneDark);
  base.position.y = 0.08;
  group.add(base);

  const hall = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(2.25, 1.0, 1.25)), stone);
  hall.position.y = 0.66;
  hall.castShadow = true;
  hall.receiveShadow = true;
  group.add(hall);

  const portico = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.72, 1.2, 0.34)), stoneDark);
  portico.position.set(0, 0.76, 0.7);
  portico.castShadow = true;
  group.add(portico);

  const winGeo = reg.geo(new THREE.BoxGeometry(0.11, 0.22, 0.03));
  [-0.19, 0, 0.19].forEach((wx) => {
    const w = new THREE.Mesh(winGeo, winMat);
    w.position.set(wx, 0.84, 0.88);
    group.add(w);
    const door = new THREE.Mesh(winGeo, winMat);
    door.position.set(wx, 0.36, 0.88);
    group.add(door);
  });

  const turretShaftGeo = reg.geo(new THREE.CylinderGeometry(0.19, 0.21, 1, 8));
  const turretCapGeo = reg.geo(new THREE.ConeGeometry(0.24, 0.52, 8));

  [
    [-1.12, 0.58, 1.7, roofTerra],
    [1.12, 0.58, 1.7, roofTerra],
    [-1.12, -0.58, 1.88, roofSage],
    [1.12, -0.58, 1.88, roofSage],
  ].forEach(([tx, tz, h, capMat]) => {
    const shaft = new THREE.Mesh(turretShaftGeo, stone);
    shaft.scale.y = h;
    shaft.position.set(tx, 0.16 + h / 2, tz);
    shaft.castShadow = true;
    group.add(shaft);
    const cap = new THREE.Mesh(turretCapGeo, capMat);
    cap.position.set(tx, 0.16 + h + 0.28, tz);
    cap.castShadow = true;
    group.add(cap);
  });

  const tower = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.62, 1.98, 0.62)), stone);
  tower.position.set(0, 1.15, -0.38);
  tower.castShadow = true;
  group.add(tower);

  const spire = new THREE.Mesh(reg.geo(new THREE.ConeGeometry(0.47, 0.64, 4)), roofSage);
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, 2.46, -0.38);
  spire.castShadow = true;
  group.add(spire);

  return { group, winMat };
}

/**
 * Shared sculpted Westminster Bridge + River Thames + Plaza + Elizabeth Tower (Big Ben)
 * + Palace of Westminster complex, with bloomable golden clock faces & spire beacon!
 *
 * Key coordinates (in returned `group` local space):
 * - Bridge deck runs x ∈ [-3.2, +0.4], deck top y = 0.56, road center z = 0.22
 * - Plaza stone platform runs x ∈ [+0.4, +4.4], top surface y = 0.56
 * - Big Ben tower west masonry face sits at x = 1.90 (tower center x = 2.46, z = 0.16)
 * - So an SUV parked at local x = 1.00 (at scale 0.92, half-length 0.88) has its front bumper
 *   kissing x = 1.88 — right beside / touching the plaza base of Big Ben!
 */
export function buildLondonArrivalComplex(reg, grainTex) {
  const group = new THREE.Group();

  const stoneWarm = makePaperMat(reg, 0xe2cba0, { roughness: 0.9, map: grainTex });
  const stoneDeep = makePaperMat(reg, 0xc9b184, { roughness: 0.92, map: grainTex });
  const slateRoof = makePaperMat(reg, 0x2f3b37, { roughness: 0.88 });
  const bridgeGreen = makePaperMat(reg, 0x456352, { roughness: 0.9, map: grainTex });
  const deckMat = makePaperMat(reg, 0xdfd0b2, { roughness: 0.92, map: grainTex });
  const thamesMat = makePaperMat(reg, 0x3b594b, { roughness: 0.85, metalness: 0.04 });
  const goldAccent = makePaperMat(reg, 0xd89b3c, { roughness: 0.65, metalness: 0.1 });

  const clockTex = createClockFaceTexture(reg);
  const clockFaceMat = reg.mat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.85,
      metalness: 0.02,
      map: clockTex,
      emissive: 0xd89b3c,
      emissiveMap: clockTex,
      emissiveIntensity: 0.08,
    })
  );

  const windowMat = makePaperMat(reg, 0x3d433d, {
    roughness: 0.86,
    emissive: 0xf0b454,
    emissiveIntensity: 0,
  });

  const lanternMat = makePaperMat(reg, 0xf7e7c2, {
    roughness: 0.72,
    emissive: 0xf0b454,
    emissiveIntensity: 0.08,
  });

  const beaconMat = makePaperMat(reg, 0xf0b454, {
    roughness: 0.45,
    emissive: 0xf0b454,
    emissiveIntensity: 0.18,
  });

  // Curved muted forest-green Thames ribbon underneath Westminster Bridge
  const riverShape = new THREE.Shape();
  riverShape.moveTo(-3.15, -5.6);
  riverShape.bezierCurveTo(-2.7, -2.6, -3.15, 0.2, -2.7, 2.8);
  riverShape.bezierCurveTo(-2.3, 4.6, -2.65, 5.8, -3.0, 6.8);
  riverShape.lineTo(0.25, 6.8);
  riverShape.bezierCurveTo(0.45, 4.8, 0.1, 2.6, 0.25, 0.6);
  riverShape.bezierCurveTo(0.38, -2.0, 0.0, -4.2, 0.42, -5.6);
  riverShape.closePath();

  const riverGeo = reg.geo(
    new THREE.ExtrudeGeometry(riverShape, { depth: 0.04, bevelEnabled: false, curveSegments: 20 })
  );
  const river = new THREE.Mesh(riverGeo, thamesMat);
  river.rotation.x = Math.PI / 2;
  river.position.set(0.05, 0.05, 0.15);
  river.receiveShadow = true;
  group.add(river);

  // Tapered west bridge approach ramp connecting road (y=0.22 at x=-5.1) up to bridge deck (y=0.56 at x=-3.1)
  const rampShape = new THREE.Shape();
  rampShape.moveTo(-5.35, 0);
  rampShape.lineTo(-3.15, 0);
  rampShape.lineTo(-3.15, 0.52);
  rampShape.lineTo(-5.35, 0.22);
  rampShape.closePath();
  const rampGeo = reg.geo(
    new THREE.ExtrudeGeometry(rampShape, { depth: 1.08, bevelEnabled: false })
  );
  rampGeo.translate(0, 0, -0.54);
  const rampMesh = new THREE.Mesh(rampGeo, deckMat);
  rampMesh.position.set(0, 0, 0.22);
  rampMesh.receiveShadow = true;
  rampMesh.castShadow = true;
  group.add(rampMesh);

  // Multi-arch Westminster Bridge (x ∈ [-3.2, +0.4])
  const bridgeShape = new THREE.Shape();
  bridgeShape.moveTo(-1.85, 0);
  bridgeShape.lineTo(-1.85, 0.50);
  bridgeShape.lineTo(1.85, 0.50);
  bridgeShape.lineTo(1.85, 0);
  [1.1, 0, -1.1].forEach((ax) => {
    bridgeShape.lineTo(ax + 0.42, 0);
    bridgeShape.absarc(ax, 0.03, 0.42, 0, Math.PI, false);
  });
  bridgeShape.lineTo(-1.85, 0);

  const bridgeGeo = reg.geo(
    new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 1.12,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
      curveSegments: 16,
    })
  );
  const bridgeMesh = new THREE.Mesh(bridgeGeo, bridgeGreen);
  bridgeMesh.position.set(-1.35, 0.02, -0.34);
  bridgeMesh.castShadow = true;
  bridgeMesh.receiveShadow = true;
  group.add(bridgeMesh);

  // Bridge road deck (top face y = 0.56)
  const deck = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(3.75, 0.08, 1.24)), deckMat);
  deck.position.set(-1.35, 0.52, 0.22);
  deck.receiveShadow = true;
  deck.castShadow = true;
  group.add(deck);

  // Outer balustrade parapets + heritage globe lamps (reusing shared geometries)
  const parapetGeo = reg.geo(new THREE.BoxGeometry(3.72, 0.12, 0.06));
  [-0.38, 0.82].forEach((pz) => {
    const rail = new THREE.Mesh(parapetGeo, stoneWarm);
    rail.position.set(-1.35, 0.61, pz);
    group.add(rail);
  });

  const lampPostGeo = reg.geo(new THREE.CylinderGeometry(0.018, 0.026, 0.36, 6));
  const lampGlobeGeo = reg.geo(new THREE.SphereGeometry(0.056, 8, 8));
  const bridgeLights = [];
  [-2.85, -1.35, 0.15].forEach((lx) => {
    [-0.38, 0.82].forEach((lz, sideIdx) => {
      const post = new THREE.Mesh(lampPostGeo, slateRoof);
      post.position.set(lx, 0.81, lz);
      group.add(post);
      const globe = new THREE.Mesh(lampGlobeGeo, lanternMat);
      globe.position.set(lx, 1.02, lz);
      group.add(globe);
      if (sideIdx === 1 && lx === -1.35) {
        const pl = new THREE.PointLight(0xf0b454, 0, 4.4, 1.7);
        pl.position.set(lx, 1.06, lz + 0.12);
        group.add(pl);
        bridgeLights.push(pl);
      }
    });
  });

  // Westminster Plaza base platform (top surface flush with bridge deck at y = 0.56!)
  const plazaShape = new THREE.Shape();
  plazaShape.moveTo(0.42, -1.65);
  plazaShape.lineTo(4.25, -1.65);
  plazaShape.quadraticCurveTo(4.65, -1.65, 4.65, -1.25);
  plazaShape.lineTo(4.65, 1.35);
  plazaShape.quadraticCurveTo(4.65, 1.72, 4.25, 1.72);
  plazaShape.lineTo(0.42, 1.72);
  plazaShape.closePath();

  const plazaGeo = reg.geo(
    new THREE.ExtrudeGeometry(plazaShape, {
      depth: 0.52,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.08,
      bevelSegments: 2,
    })
  );
  plazaGeo.rotateX(Math.PI / 2);
  const plaza = new THREE.Mesh(plazaGeo, stoneDeep);
  plaza.position.set(0, 0.52, 0.12);
  plaza.receiveShadow = true;
  plaza.castShadow = true;
  group.add(plaza);

  // Subtle decorative plaza carpet apron leading up to Big Ben base
  const apron = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.75, 0.012, 1.1)), deckMat);
  apron.position.set(1.25, 0.566, 0.22);
  apron.receiveShadow = true;
  group.add(apron);

  // Palace of Westminster Gothic wing behind & right of Big Ben
  const wing = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(2.6, 1.48, 1.25)), stoneWarm);
  wing.position.set(3.45, 0.56 + 0.74, -0.92);
  wing.castShadow = true;
  wing.receiveShadow = true;
  group.add(wing);

  const wingRoof = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(2.5, 0.28, 0.96)), slateRoof);
  wingRoof.position.set(3.45, 0.56 + 1.60, -0.92);
  wingRoof.castShadow = true;
  group.add(wingRoof);

  const wingWinGeo = reg.geo(new THREE.BoxGeometry(0.13, 0.62, 0.04));
  const buttressGeo = reg.geo(new THREE.BoxGeometry(0.08, 1.54, 0.1));
  for (let i = 0; i < 6; i += 1) {
    const wx = 2.42 + i * 0.42;
    const win = new THREE.Mesh(wingWinGeo, windowMat);
    win.position.set(wx, 1.32, -0.28);
    group.add(win);
    const but = new THREE.Mesh(buttressGeo, stoneDeep);
    but.position.set(wx - 0.21, 1.32, -0.29);
    group.add(but);
  }

  // Elizabeth Tower (Big Ben) — west face sits cleanly at x = 1.90
  const tx = 2.46;
  const tz = 0.22;

  // Stepped tower plinth base kissing the plaza apron at x = 1.88
  const basePlinth = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.16, 0.34, 1.16)), stoneDeep);
  basePlinth.position.set(tx, 0.56 + 0.17, tz);
  basePlinth.castShadow = true;
  basePlinth.receiveShadow = true;
  group.add(basePlinth);

  const towerShaft = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.04, 3.25, 1.04)), stoneWarm);
  towerShaft.position.set(tx, 0.56 + 0.34 + 1.625, tz);
  towerShaft.castShadow = true;
  towerShaft.receiveShadow = true;
  group.add(towerShaft);

  // Masonry corner pilasters (shared geometry)
  const pilasterGeo = reg.geo(new THREE.BoxGeometry(0.12, 3.32, 0.12));
  [
    [-0.50, -0.50],
    [0.50, -0.50],
    [-0.50, 0.50],
    [0.50, 0.50],
  ].forEach(([px, pz]) => {
    const pil = new THREE.Mesh(pilasterGeo, stoneDeep);
    pil.position.set(tx + px, 0.90 + 1.625, tz + pz);
    pil.castShadow = true;
    group.add(pil);
  });

  // String courses (shared geometry)
  const bandGeo = reg.geo(new THREE.BoxGeometry(1.12, 0.075, 1.12));
  [1.85, 2.95, 4.02].forEach((sy) => {
    const band = new THREE.Mesh(bandGeo, stoneDeep);
    band.position.set(tx, sy, tz);
    group.add(band);
  });

  // Clock stage + 4 glowing golden dials (#D89B3C / #F0B454)
  const clockY = 4.62;
  const clockStage = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.24, 1.08, 1.24)), stoneDeep);
  clockStage.position.set(tx, clockY, tz);
  clockStage.castShadow = true;
  clockStage.receiveShadow = true;
  group.add(clockStage);

  const dialGeo = reg.geo(new THREE.PlaneGeometry(0.86, 0.86));
  [
    [0, 0, 0.628, 0],
    [0, 0, -0.628, Math.PI],
    [0.628, 0, 0, Math.PI / 2],
    [-0.628, 0, 0, -Math.PI / 2],
  ].forEach(([dx, dy, dz, rotY]) => {
    const dial = new THREE.Mesh(dialGeo, clockFaceMat);
    dial.position.set(tx + dx, clockY + dy, tz + dz);
    dial.rotation.y = rotY;
    group.add(dial);
  });

  const cornice = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(1.32, 0.12, 1.32)), goldAccent);
  cornice.position.set(tx, 5.20, tz);
  group.add(cornice);

  const belfry = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.88, 0.56, 0.88)), stoneWarm);
  belfry.position.set(tx, 5.52, tz);
  belfry.castShadow = true;
  group.add(belfry);

  const lowerSpire = new THREE.Mesh(reg.geo(new THREE.ConeGeometry(0.72, 1.12, 4)), slateRoof);
  lowerSpire.rotation.y = Math.PI / 4;
  lowerSpire.position.set(tx, 6.32, tz);
  lowerSpire.castShadow = true;
  group.add(lowerSpire);

  // Spire beacon lantern housing (blooms golden upon SUV arrival!)
  const lanternTier = new THREE.Mesh(reg.geo(new THREE.BoxGeometry(0.28, 0.36, 0.28)), beaconMat);
  lanternTier.position.set(tx, 6.86, tz);
  group.add(lanternTier);

  const upperSpire = new THREE.Mesh(reg.geo(new THREE.ConeGeometry(0.25, 0.64, 4)), slateRoof);
  upperSpire.rotation.y = Math.PI / 4;
  upperSpire.position.set(tx, 7.32, tz);
  upperSpire.castShadow = true;
  group.add(upperSpire);

  const finial = new THREE.Mesh(reg.geo(new THREE.CylinderGeometry(0.015, 0.032, 0.34, 6)), goldAccent);
  finial.position.set(tx, 7.76, tz);
  group.add(finial);

  // Soft radiating beacon halo sprite at Big Ben's spire lantern
  const glowTex = createRadialGlowTexture(reg);
  const beaconHaloMat = reg.mat(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xf0b454,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const beaconHalo = new THREE.Sprite(beaconHaloMat);
  beaconHalo.position.set(tx, 6.88, tz);
  beaconHalo.scale.set(2.4, 2.4, 1);
  group.add(beaconHalo);

  // Warm golden arrival clock halo sprite
  const clockHaloMat = reg.mat(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xf0b454,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
  );
  const clockHalo = new THREE.Sprite(clockHaloMat);
  clockHalo.position.set(tx, clockY, tz + 0.72);
  clockHalo.scale.set(2.6, 2.6, 1);
  group.add(clockHalo);

  // Warm PointLight near Big Ben clock face that blooms on arrival & in Clocktower Dusk
  const clockGlowLight = new THREE.PointLight(0xf0b454, 0, 8.5, 1.5);
  clockGlowLight.position.set(tx - 0.9, 4.65, tz + 2.0);
  group.add(clockGlowLight);

  return {
    group,
    clockFaceMat,
    windowMat,
    lanternMat,
    beaconMat,
    beaconHaloMat,
    clockHaloMat,
    clockGlowLight,
    bridgeLights,
  };
}
