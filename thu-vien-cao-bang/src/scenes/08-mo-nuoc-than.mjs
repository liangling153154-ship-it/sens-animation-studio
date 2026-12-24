/**
 * Scene 08 — Mỏ Nước Thần Rằng Phặt (Cao Bằng)
 * Faithful low-poly 3D recreation cross-checked against real photos `mo-nuoc-than-04..06.jpg`.
 *
 * 100% pure sculptural flat-shaded / vertex-colored low-poly geometry:
 *   - ZERO images, ZERO bitmaps, ZERO textures (`images === 0, textures === 0`)
 *   - Rugged dark weathered brown-grey limestone cliff with low wide shadowed cave arch at waterline
 *   - Lush multi-scale rainforest undergrowth & draping hanging vines (zero giant smooth balls!)
 *   - Emerald-jade -> shallow warm golden-ochre spring pool with organic submerged limestone ledges
 *   - Grounded stone-curbed shoreline walkway turning cleanly up a crisp 12-step dry-stone staircase
 *     flanked by the signature reddish-brown hillside dirt footpath + bamboo stick w/ red fabric ribbon!
 */
import { fileURLToPath } from 'node:url';
import {
  mulberry32,
  clamp,
  lerp,
  smoothstep,
  fbm2D,
  fbm3D,
  makeMat,
  makeVertexColorMat,
  colorGeometryFaces,
  buildKarstDome,
  buildTree,
  buildBananaPalm,
  buildBambooPole,
} from '../cb-geo.mjs';

export const meta = {
  id: '08-mo-nuoc-than',
  title: 'Mỏ Nước Thần Rằng Phặt',
  refPhoto: fileURLToPath(
    new URL('../../../dulichcaobang-assets/photos/06-diem-du-lich/mo-nuoc-than-04.jpg', import.meta.url)
  ),
  refFit: 'cover',
  aspect: [1024, 680],
  camera: {
    pos: [-0.25, 2.22, 8.65],
    target: [0.20, 1.25, -1.9],
    fov: 45,
    near: 0.15,
    far: 320,
  },
  lighting: {
    skyTop: '#8ab1d6',
    skyHorizon: '#dde8ef',
    skyBottom: '#657557',
    fogColor: '#d2dfe6',
    fogNear: 40,
    fogFar: 175,
    sunPos: [18, 36, 24],
    sunColor: '#fff6e4',
    sunIntensity: 2.15,
    fillPos: [-22, 18, 16],
    fillColor: '#b5d6ec',
    fillIntensity: 0.82,
    hemiSky: '#cfe2f2',
    hemiGround: '#5d6644',
    hemiIntensity: 1.18,
    exposure: 1.06,
    shadowExtent: 28,
    sunDisc: null,
  },
};

/**
 * Build a rugged weathered dark brown-grey Cao Bằng limestone cliff block with mossy top.
 */
function buildCliffBlock(THREE, opts = {}) {
  const {
    rx = 1.4,
    ry = 1.1,
    rz = 1.2,
    detail = 1,
    mossAmount = 0.45,
    darkness = 0.0,
    seed = 810,
  } = opts;

  const raw = new THREE.IcosahedronGeometry(1.0, detail);
  const pos = raw.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = fbm3D(x * 1.6 + 2.1, y * 2.2 - 1.3, z * 1.6 + 3.4, seed);
    const strata = Math.sin(y * 5.2 + seed) * 0.09;
    const disp = 0.78 + n * 0.42 + strata;
    pos.setXYZ(i, x * rx * disp, y * ry * disp, z * rz * disp);
  }

  const cDark = new THREE.Color(0x3a3730);
  const cMid = new THREE.Color(0x5d574a);
  const cWarm = new THREE.Color(0x7c7058);
  const cMoss = new THREE.Color(0x375529);

  const geo = colorGeometryFaces(THREE, raw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm3D(cx * 1.1, cy * 1.4, cz * 1.1, seed + 19);
    outCol.copy(cDark).lerp(cMid, smoothstep(0.2, 0.65, n));
    if (n > 0.60) outCol.lerp(cWarm, smoothstep(0.60, 0.90, n) * 0.65);
    if (ny > 0.48 && mossAmount > 0) {
      outCol.lerp(cMoss, smoothstep(0.48, 0.88, ny) * mossAmount);
    }
    if (darkness > 0) outCol.lerp(new THREE.Color(0x131c1b), darkness);
  });

  const mesh = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.94 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Fine-grain lush Cao Bằng hillside bush mound (many small varied leaf clusters — zero giant smooth spheres!).
 */
function buildFineBushMound(THREE, opts = {}) {
  const { width = 2.0, height = 1.4, depth = 1.6, puffs = 14, seed = 890, colors } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const palette = colors || [0x1c4520, 0x2a5f28, 0x3b7830, 0x4f8c38, 0x244f23];
  const geo = new THREE.DodecahedronGeometry(1.0, 0);

  for (let i = 0; i < puffs; i++) {
    const ang = rand() * Math.PI * 2;
    const rad = Math.pow(rand(), 0.65);
    const px = Math.cos(ang) * rad * width * 0.52;
    const pz = Math.sin(ang) * rad * depth * 0.52;
    const domeY = Math.sqrt(Math.max(0.05, 1.0 - rad * rad)) * height * (0.55 + rand() * 0.5);
    const r = 0.24 + rand() * 0.34;
    const m = new THREE.Mesh(geo, makeMat(THREE, palette[i % palette.length], { roughness: 0.84 }));
    m.position.set(px, domeY, pz);
    m.scale.set(r * (1.1 + rand() * 0.45), r * (0.78 + rand() * 0.36), r * (1.05 + rand() * 0.4));
    m.rotation.set(rand() * 0.8, rand() * Math.PI, rand() * 0.8);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = '08-mo-nuoc-than';

  // ==================== 1. CAVE CLIFF & LOW WIDE ARCH (`CaveCliffAndArch`) ====================
  const cliffGroup = new THREE.Group();
  cliffGroup.name = 'CaveCliffAndArch';

  // Hollow low wide dark-emerald shadowed cave mouth at waterline (exact position matching mo-nuoc-than-04.jpg!)
  const archCenterX = -1.65;
  const archFrontZ = -2.95;

  // Deep recessed cavern interior tunnel + dark floor + back seal (ZERO green terrain bleed!)
  const interiorMat = makeMat(THREE, 0x111c19, { roughness: 0.98, side: THREE.DoubleSide });
  const interiorVault = new THREE.Mesh(
    new THREE.CylinderGeometry(2.1, 2.3, 5.4, 14, 3, true, 0, Math.PI),
    interiorMat
  );
  interiorVault.rotation.z = Math.PI / 2;
  interiorVault.rotation.y = Math.PI / 2;
  interiorVault.scale.set(1.0, 0.56, 1.0);
  interiorVault.position.set(archCenterX, -0.10, archFrontZ - 2.35);
  cliffGroup.add(interiorVault);

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(6.2, 3.6, 0.8), makeMat(THREE, 0x0d1614, { roughness: 0.98 }));
  rearWall.position.set(archCenterX, 0.85, archFrontZ - 5.0);
  cliffGroup.add(rearWall);

  // Rugged weathered brown-grey limestone cliff face clearly exposed left of & arching over the low cave mouth!
  const cliffDefs = [
    // Left cliff face (prominent weathered brown-grey rock clearly visible above emerald water!)
    { x: -6.2, y: 1.35, z: -1.9, rx: 2.2, ry: 2.0, rz: 1.7, moss: 0.48, dark: 0.05, seed: 801 },
    { x: -4.55, y: 1.25, z: -2.65, rx: 1.65, ry: 1.70, rz: 1.45, moss: 0.42, dark: 0.08, seed: 802 },
    { x: -3.45, y: 0.72, z: -2.85, rx: 0.95, ry: 1.05, rz: 1.15, moss: 0.36, dark: 0.14, seed: 803 },
    { x: -3.75, y: 2.35, z: -3.35, rx: 1.95, ry: 1.55, rz: 1.60, moss: 0.52, dark: 0.04, seed: 804 },
    // Cave arch brow (crisp low wide dark cave opening visible at y = 0..1.10m!)
    { x: -2.55, y: 1.88, z: -2.95, rx: 1.15, ry: 0.86, rz: 1.25, moss: 0.42, dark: 0.12, seed: 805 },
    { x: -1.55, y: 1.76, z: -2.92, rx: 1.35, ry: 0.78, rz: 1.20, moss: 0.38, dark: 0.16, seed: 806 },
    { x: -0.58, y: 1.68, z: -2.88, rx: 1.12, ry: 0.82, rz: 1.22, moss: 0.42, dark: 0.14, seed: 807 },
    // Right cave pillar meeting the earthy bank
    { x: 0.25, y: 0.75, z: -2.82, rx: 0.95, ry: 0.95, rz: 1.18, moss: 0.40, dark: 0.14, seed: 808 },
    { x: 0.65, y: 2.15, z: -3.65, rx: 1.75, ry: 1.55, rz: 1.55, moss: 0.55, dark: 0.04, seed: 809 },
    // Upper cliff backing
    { x: -2.2, y: 3.45, z: -4.4, rx: 3.4, ry: 1.9, rz: 2.1, moss: 0.62, dark: 0.0, seed: 810 },
    { x: -5.6, y: 3.25, z: -4.0, rx: 2.7, ry: 1.8, rz: 2.0, moss: 0.60, dark: 0.0, seed: 811 },
    // Left shoreline low mossy boulders at water's edge (exact detail on far-left of mo-nuoc-than-04.jpg!)
    { x: -5.25, y: 0.22, z: 0.55, rx: 0.85, ry: 0.48, rz: 0.78, moss: 0.62, dark: 0.05, seed: 812 },
    { x: -5.75, y: 0.42, z: -0.60, rx: 1.05, ry: 0.62, rz: 0.90, moss: 0.58, dark: 0.08, seed: 813 },
  ];

  for (const cd of cliffDefs) {
    const blk = buildCliffBlock(THREE, {
      rx: cd.rx,
      ry: cd.ry,
      rz: cd.rz,
      mossAmount: cd.moss,
      darkness: cd.dark,
      seed: cd.seed,
    });
    blk.position.set(cd.x, cd.y, cd.z);
    cliffGroup.add(blk);
  }
  root.add(cliffGroup);

  // ==================== 2. OVERHANGING VINES & HANGING CLIFF DRAPERY (`OverhangingVines`) ====================
  const vinesGroup = new THREE.Group();
  vinesGroup.name = 'OverhangingVines';

  const randV = mulberry32(821);
  const vineStemMat = makeMat(THREE, 0x3d4b23, { roughness: 0.90 });
  const vineLeafMats = [
    makeMat(THREE, 0x245222, { roughness: 0.82 }),
    makeMat(THREE, 0x336b2a, { roughness: 0.80 }),
    makeMat(THREE, 0x4b8432, { roughness: 0.78 }),
    makeMat(THREE, 0x1b3f1d, { roughness: 0.86 }),
  ];
  const leafGeo = new THREE.DodecahedronGeometry(1.0, 0);

  // Fine draping vines hanging across cliff face while leaving the dark low cave mouth clearly readable!
  const drapeZones = [
    { x: -4.9, y: 2.75, z: -1.85, spreadX: 1.7, drop: 1.65, count: 10 },
    { x: -3.2, y: 2.60, z: -2.15, spreadX: 1.4, drop: 1.45, count: 9 },
    { x: -1.5, y: 2.38, z: -2.20, spreadX: 1.9, drop: 0.95, count: 10 }, // stops cleanly above cave arch opening!
    { x: 0.25, y: 2.32, z: -2.15, spreadX: 1.4, drop: 1.35, count: 9 },
  ];

  for (const dz of drapeZones) {
    for (let i = 0; i < dz.count; i++) {
      const vx = dz.x + (randV() - 0.5) * dz.spreadX;
      const vz = dz.z + (randV() - 0.5) * 0.45;
      const len = dz.drop * (0.52 + randV() * 0.52);

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, len, 5), vineStemMat);
      stem.position.set(vx, dz.y - len * 0.45, vz);
      stem.rotation.z = (randV() - 0.5) * 0.16;
      stem.rotation.x = 0.08 + randV() * 0.10;
      vinesGroup.add(stem);

      const clus = 4 + Math.floor(randV() * 3);
      for (let c = 0; c < clus; c++) {
        const cu = c / clus;
        const r = (0.11 + randV() * 0.14) * (1.0 - cu * 0.30);
        const lf = new THREE.Mesh(leafGeo, vineLeafMats[(i + c) % vineLeafMats.length]);
        lf.position.set(
          vx + (randV() - 0.5) * 0.18,
          dz.y - cu * len * 0.88,
          vz + 0.07 + (randV() - 0.5) * 0.12
        );
        lf.scale.set(r * 1.25, r * 0.88, r * 1.05);
        lf.rotation.set(randV() * 0.8, randV() * Math.PI, randV() * 0.8);
        lf.castShadow = true;
        vinesGroup.add(lf);
      }
    }
  }
  root.add(vinesGroup);

  // ==================== 3. SUBMERGED BASIN FLOOR & ORGANIC LIMESTONE LEDGES (`SubmergedSlabs`) ====================
  const slabsGroup = new THREE.Group();
  slabsGroup.name = 'SubmergedSlabs';

  const rawBed = new THREE.PlaneGeometry(18, 16, 28, 24);
  rawBed.rotateX(-Math.PI / 2);
  const bPos = rawBed.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const x = bPos.getX(i);
    const z = bPos.getZ(i);
    const depth = lerp(0.18, 0.92, smoothstep(1.5, -3.8, z)) + (fbm2D(x * 0.4, z * 0.4, 831) - 0.5) * 0.10;
    bPos.setY(i, -depth);
  }
  const cBedSand = new THREE.Color(0xc2a564);
  const cBedSilt = new THREE.Color(0x9b874d);
  const cBedDeep = new THREE.Color(0x183d36);
  const bedGeo = colorGeometryFaces(THREE, rawBed, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const caveDist = Math.hypot(cx - archCenterX, cz - (archFrontZ + 0.5));
    const n = fbm2D(cx * 0.5, cz * 0.5, 833);
    outCol.copy(cBedSilt).lerp(cBedSand, n);
    outCol.lerp(cBedDeep, smoothstep(4.6, 1.1, caveDist));
  });
  const bedMesh = new THREE.Mesh(bedGeo, makeVertexColorMat(THREE, { roughness: 0.96 }));
  bedMesh.position.set(-1.1, 0, 1.1);
  bedMesh.receiveShadow = true;
  slabsGroup.add(bedMesh);

  // Natural weathered flat-topped submerged limestone ledges cleanly UNDERNEATH the translucent ochre water!
  const slabCols = [0xc4ad78, 0xb8a06a, 0xae9764, 0xbea872];
  const slabDefs = [
    { x: 0.80, y: -0.17, z: 1.65, sx: 1.05, sz: 0.82, yaw: 0.32 },
    { x: -0.35, y: -0.18, z: 0.85, sx: 0.95, sz: 0.78, yaw: 0.14 },
    { x: 2.05, y: -0.16, z: 2.75, sx: 1.15, sz: 0.88, yaw: 0.45 },
    { x: -1.25, y: -0.20, z: 0.25, sx: 0.85, sz: 0.70, yaw: -0.15 },
    { x: 0.25, y: -0.19, z: 3.10, sx: 1.25, sz: 0.96, yaw: 0.18 },
    { x: -1.45, y: -0.21, z: 2.35, sx: 1.08, sz: 0.85, yaw: -0.24 },
  ];
  const ledgeGeo = new THREE.IcosahedronGeometry(1.0, 1);
  for (let i = 0; i < slabDefs.length; i++) {
    const s = slabDefs[i];
    const slab = new THREE.Mesh(ledgeGeo, makeMat(THREE, slabCols[i % slabCols.length], { roughness: 0.92 }));
    slab.position.set(s.x, s.y, s.z);
    slab.scale.set(s.sx, 0.11, s.sz);
    slab.rotation.y = s.yaw;
    slab.receiveShadow = true;
    slabsGroup.add(slab);
  }
  root.add(slabsGroup);

  // ==================== 4. TWO-TONE SPRING POOL (`SpringWater`) ====================
  const waterGroup = new THREE.Group();
  waterGroup.name = 'SpringWater';

  const cCaveDeep = new THREE.Color(0x1b4b42);
  const cJadeMid = new THREE.Color(0x4b8773);
  const cJadeOchre = new THREE.Color(0x94a168);
  const cOchreWarm = new THREE.Color(0xc4a766);
  const cOchrePale = new THREE.Color(0xd6c18b);

  const rawWater = new THREE.PlaneGeometry(17.5, 15.5, 38, 34);
  rawWater.rotateX(-Math.PI / 2);
  const wPos = rawWater.attributes.position;
  for (let i = 0; i < wPos.count; i++) {
    const x = wPos.getX(i);
    const z = wPos.getZ(i);
    const rip =
      Math.sin(Math.hypot(x + 2.0, z - 1.1) * 3.4) * 0.007 +
      (fbm2D(x * 0.55 + 2.1, z * 0.55 - 1.4, 841) - 0.5) * 0.016;
    wPos.setY(i, rip);
  }

  const waterGeo = colorGeometryFaces(THREE, rawWater, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const wx = cx - 1.1;
    const wz = cz + 1.1;
    const dCave = Math.hypot((wx - archCenterX) * 0.85, wz - (archFrontZ + 0.55));
    const swirl = (fbm2D(wx * 0.32 + 4.1, wz * 0.32 - 2.3, 845) - 0.5) * 1.10;
    const m = clamp((dCave + swirl - 1.1) / 5.2, 0, 1);

    if (m < 0.25) {
      outCol.copy(cCaveDeep).lerp(cJadeMid, m / 0.25);
    } else if (m < 0.52) {
      outCol.copy(cJadeMid).lerp(cJadeOchre, (m - 0.25) / 0.27);
    } else if (m < 0.80) {
      outCol.copy(cJadeOchre).lerp(cOchreWarm, (m - 0.52) / 0.28);
    } else {
      outCol.copy(cOchreWarm).lerp(cOchrePale, (m - 0.80) / 0.20);
    }

    const sheen = smoothstep(-0.015, 0.015, cy) * 0.032;
    outCol.offsetHSL(0, 0, sheen - 0.015);
  });

  const waterMesh = new THREE.Mesh(
    waterGeo,
    makeVertexColorMat(THREE, {
      roughness: 0.14,
      metalness: 0.08,
      transparent: true,
      opacity: 0.80,
      side: THREE.DoubleSide,
    })
  );
  waterMesh.position.set(-1.1, 0.0, 1.1);
  waterMesh.receiveShadow = true;
  waterGroup.add(waterMesh);
  root.add(waterGroup);

  // ==================== 5. SLENDER BAMBOO MEASURING STICK + RED RIBBON (`BambooStick`) ====================
  const stickGroup = new THREE.Group();
  stickGroup.name = 'BambooStick';

  const stickX = -2.45;
  const stickZ = 0.85;
  const pole = buildBambooPole(THREE, {
    height: 1.65,
    radius: 0.025,
    segments: 5,
    bend: 0.03,
    dry: true,
    color: 0xc2ab68,
    nodeColor: 0x7e6b3a,
    seed: 851,
    name: 'measuringBambooPole',
  });
  pole.position.set(stickX, -0.32, stickZ);
  stickGroup.add(pole);

  const ribbonMat = makeMat(THREE, 0xd92329, { roughness: 0.68, side: THREE.DoubleSide });
  const ribbonKnotY = 0.34;
  const knotBand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.037, 0.08, 8), ribbonMat);
  knotBand.position.set(stickX + 0.01, ribbonKnotY, stickZ);
  const knotBump = new THREE.Mesh(new THREE.DodecahedronGeometry(0.04, 0), ribbonMat);
  knotBump.position.set(stickX + 0.038, ribbonKnotY, stickZ + 0.018);

  for (let t = 0; t < 2; t++) {
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26 + t * 0.06, 0.012), ribbonMat);
    tail.position.set(stickX + 0.09 + t * 0.038, ribbonKnotY - 0.10 - t * 0.02, stickZ + 0.02 - t * 0.03);
    tail.rotation.z = 0.56 + t * 0.16;
    tail.rotation.y = 0.25 - t * 0.35;
    tail.castShadow = true;
    stickGroup.add(tail);
  }
  stickGroup.add(knotBand, knotBump);

  const ringMat = makeMat(THREE, 0xe8dec0, { roughness: 0.35, transparent: true, opacity: 0.44 });
  const ripA = new THREE.Mesh(new THREE.RingGeometry(0.11, 0.14, 16), ringMat);
  ripA.rotation.x = -Math.PI / 2;
  ripA.position.set(stickX, 0.012, stickZ);
  const ripB = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.305, 18), ringMat);
  ripB.rotation.x = -Math.PI / 2;
  ripB.position.set(stickX, 0.011, stickZ);
  stickGroup.add(ripA, ripB);
  root.add(stickGroup);

  // ==================== 6. GROUNDED RIGHT SHORELINE STONE WALKWAY (`StoneWalkway`) ====================
  const walkwayGroup = new THREE.Group();
  walkwayGroup.name = 'StoneWalkway';

  const randW = mulberry32(861);
  const paveCols = [0xd4c7a6, 0xc3b490, 0xb5a684, 0xa29882, 0xcabca0];
  const curbCols = [0x8b836f, 0x797364, 0xa0947b, 0x6a665a];
  const curbMossMat = makeMat(THREE, 0x486332, { roughness: 0.90 });

  // Curved shoreline walkway tightly hugging the earthen hillside bank from bottom-right to cave bank
  const walkPts = [
    [6.6, 3.85],
    [4.4, 2.55],
    [2.65, 1.55],
    [1.10, 0.55],
    [-0.55, -0.55],
  ];

  for (let i = 0; i < walkPts.length - 1; i++) {
    const [x0, z0] = walkPts[i];
    const [x1, z1] = walkPts[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const len = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz);
    // Outward-into-right-bank normal (points +X right & -Z back into the hillside, NEVER forward into water!)
    const nx = -Math.cos(yaw);
    const nz = Math.sin(yaw);

    // Grounded masonry foundation tucked strictly BEHIND the stone curb blocks (zero protrusion into pool!)
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(1.75, 0.72, len * 1.12),
      makeMat(THREE, 0x7b715c, { roughness: 0.95 })
    );
    base.position.set((x0 + x1) * 0.5 + nx * 0.98, -0.20, (z0 + z1) * 0.5 + nz * 0.98);
    base.rotation.y = yaw;
    base.receiveShadow = true;
    walkwayGroup.add(base);

    const curbCount = Math.max(4, Math.round(len / 0.38));
    for (let c = 0; c < curbCount; c++) {
      const u = (c + 0.5) / curbCount;
      const cx = lerp(x0, x1, u);
      const cz = lerp(z0, z1, u);

      // Rough weathered dry-stone curb right at the water edge descending smoothly into the ochre water
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(0.42 + randW() * 0.14, 0.36 + randW() * 0.08, 0.38 + randW() * 0.14),
        makeMat(THREE, curbCols[Math.floor(randW() * curbCols.length)], { roughness: 0.92 })
      );
      block.position.set(cx + (randW() - 0.5) * 0.05, 0.05 + (randW() - 0.5) * 0.02, cz + (randW() - 0.5) * 0.05);
      block.rotation.y = yaw + (randW() - 0.5) * 0.16;
      block.castShadow = true;
      block.receiveShadow = true;
      walkwayGroup.add(block);

      // Flat irregular top limestone paving flags tucked cleanly BEHIND the curb toward the stairs/bank!
      for (let row = 0; row < 3; row++) {
        const off = 0.34 + row * 0.44;
        const flag = new THREE.Mesh(
          new THREE.BoxGeometry(0.42 + randW() * 0.12, 0.085, 0.38 + randW() * 0.12),
          makeMat(THREE, paveCols[Math.floor(randW() * paveCols.length)], { roughness: 0.88 })
        );
        flag.position.set(cx + nx * off, 0.21 + (randW() - 0.5) * 0.015, cz + nz * off);
        flag.rotation.y = yaw + (randW() - 0.5) * 0.16;
        flag.receiveShadow = true;
        walkwayGroup.add(flag);
      }

      if (randW() > 0.55) {
        const ms = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08 + randW() * 0.05, 0), curbMossMat);
        ms.position.set(cx + nx * 0.12, 0.22, cz + nz * 0.12);
        ms.scale.set(1.2, 0.45, 1.1);
        walkwayGroup.add(ms);
      }
    }
  }
  root.add(walkwayGroup);

  // ==================== 7. CRISP 12-STEP WEATHERED DRY-STONE STAIRCASE (`StoneStairs`) ====================
  const stairsGroup = new THREE.Group();
  stairsGroup.name = 'StoneStairs';

  const randS = mulberry32(871);
  // Wide 12-step weathered limestone staircase climbing cleanly up the right hillside (ZERO covering ramp!)
  // Matches mo-nuoc-than-04.jpg right-side broad terraced stairs!
  const stepCount = 12;
  const stairWidth = 2.45;
  const startX = 2.65;
  const startY = 0.26;
  const startZ = 1.05;
  const stepDx = 0.22;
  const stepDy = 0.255;
  const stepDz = -0.36;
  const stairYaw = Math.atan2(stepDx, -stepDz) - 0.06;

  for (let st = 0; st < stepCount; st++) {
    const sx = startX + st * stepDx;
    const sy = startY + st * stepDy;
    const sz = startZ + st * stepDz;
    const wThis = stairWidth * lerp(1.06, 0.92, st / stepCount);

    // Solid shadowed dark-stone backing foundation strictly UNDERNEATH this step's tread (never sticking above!)
    const underFoundation = new THREE.Mesh(
      new THREE.BoxGeometry(wThis * 1.02, sy + 0.35, 0.44),
      makeMat(THREE, 0x5c5546, { roughness: 0.96 })
    );
    underFoundation.position.set(sx, (sy - 0.10) * 0.5 - 0.18, sz - 0.04);
    underFoundation.rotation.y = -stairYaw;
    stairsGroup.add(underFoundation);

    // 5 individual rough-cut pale weathered limestone step blocks forming each crisp stair tread & riser!
    const segs = 5;
    for (let k = 0; k < segs; k++) {
      const u = (k + 0.5) / segs - 0.5;
      const stoneW = (wThis / segs) * (0.94 + randS() * 0.10);
      const stoneH = 0.23 + randS() * 0.035;
      const stoneD = 0.43 + randS() * 0.06;
      const colHex = paveCols[Math.floor(randS() * paveCols.length)];
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(stoneW, stoneH, stoneD),
        makeMat(THREE, colHex, { roughness: 0.89 })
      );
      const offX = Math.cos(stairYaw) * u * wThis;
      const offZ = Math.sin(stairYaw) * u * wThis;
      m.position.set(sx + offX, sy + (randS() - 0.5) * 0.018, sz + offZ);
      m.rotation.y = -stairYaw + (randS() - 0.5) * 0.045;
      m.castShadow = true;
      m.receiveShadow = true;
      stairsGroup.add(m);
    }

    // Subtle dark crevice shadow line right under each step nosing + mossy cheek stones
    for (const side of [-1, 1]) {
      const ch = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.15 + randS() * 0.07, 0),
        side === 1 && randS() > 0.35 ? curbMossMat : makeMat(THREE, curbCols[st % curbCols.length], { roughness: 0.92 })
      );
      const edgeOff = side * (wThis * 0.53);
      ch.position.set(sx + Math.cos(stairYaw) * edgeOff, sy + 0.04, sz + Math.sin(stairYaw) * edgeOff);
      ch.scale.set(1.15, 0.65, 1.05);
      stairsGroup.add(ch);
    }
  }
  root.add(stairsGroup);

  // ==================== 8. HILLSIDE JUNGLE, EARTHEN FOOTPATH & KARST CROWN (`HillsideJungle`) ====================
  const jungleGroup = new THREE.Group();
  jungleGroup.name = 'HillsideJungle';

  // Sloping reddish-brown earthen & mossy hillside strictly on the RIGHT bank (`x >= -0.45`)
  // so it NEVER intrudes behind the dark cave interior on the left!
  const rawBank = new THREE.PlaneGeometry(14.5, 13.5, 28, 24);
  rawBank.rotateX(-Math.PI / 2);
  const bankPos = rawBank.attributes.position;
  for (let i = 0; i < bankPos.count; i++) {
    const lx = bankPos.getX(i);
    const lz = bankPos.getZ(i);
    const wx = lx + 4.8; // world x spans [-2.45 .. +12.05]
    const wz = lz - 1.2; // world z spans [-7.95 .. +5.55]

    // Smooth slope climbing behind the walkway & alongside the stone stairs
    const riseBack = smoothstep(2.2, -5.8, wz) * 4.2;
    const riseRight = smoothstep(0.0, 7.5, wx) * smoothstep(4.2, -3.5, wz) * 1.45;
    const n = (fbm2D(wx * 0.4 + 1.7, wz * 0.4 - 2.3, 881) - 0.5) * 0.36;

    // Tuck cleanly DOWN underneath the spring pool (`wx < 0.2`) AND strictly below the stone stairs!
    const poolCut = smoothstep(0.85, -0.55, wx - wz * 0.58);
    // Keep earthen slope slightly BELOW the stone stair surface along the stairs footprint so ZERO dirt covers steps!
    const stairCenterX = startX + ((startZ - wz) / 0.36) * stepDx;
    const onStairs = smoothstep(1.9, 1.0, Math.abs(wx - stairCenterX)) * smoothstep(1.4, 0.2, wz) * smoothstep(-4.2, -2.5, wz);
    const stairY = startY + clamp((startZ - wz) / 0.36, 0, stepCount) * stepDy - 0.35;

    let y = riseBack + riseRight + n - 0.15;
    if (onStairs > 0.01) y = lerp(y, Math.min(y, stairY), onStairs);
    y = lerp(y, -1.25, poolCut);
    bankPos.setY(i, y);
  }

  const cDirtWarm = new THREE.Color(0x946a49);
  const cDirtDark = new THREE.Color(0x6d4f38);
  const cMossBank = new THREE.Color(0x3a5d29);
  const cGrassBank = new THREE.Color(0x4c7430);

  const bankGeo = colorGeometryFaces(THREE, rawBank, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const wx = cx + 4.8;
    const wz = cz - 1.2;
    // Authentic narrow reddish-brown dirt footpath running right up the left edge of the stone stairs!
    const pathX = 1.05 + (-wz) * 0.28;
    const dPath = Math.abs(wx - pathX);
    const isDirtPath = smoothstep(1.45, 0.35, dPath) * smoothstep(2.0, 0.2, wz) * smoothstep(-4.8, -1.8, wz);

    const n = fbm2D(wx * 0.55, wz * 0.55, 883);
    outCol.copy(cMossBank).lerp(cGrassBank, n);
    outCol.lerp(cDirtDark, smoothstep(0.32, 0.72, 1.0 - ny) * 0.45);
    if (isDirtPath > 0.05) {
      outCol.lerp(n > 0.45 ? cDirtWarm : cDirtDark, isDirtPath * 0.90);
    }
  });
  const bankMesh = new THREE.Mesh(bankGeo, makeVertexColorMat(THREE, { roughness: 0.94 }));
  bankMesh.position.set(4.8, 0, -1.2);
  bankMesh.receiveShadow = true;
  jungleGroup.add(bankMesh);

  // Fine-grain lush tropical hillside shrub mounds (NO giant chunky polygonal spheres!)
  const jungleColsA = [0x1c4520, 0x295d28, 0x3b7730, 0x4e8a36, 0x224c22];
  const jungleColsB = [0x245024, 0x346b2c, 0x4d8835, 0x62993e, 0x2b5927];

  const moundDefs = [
    // Lush upper cliff shrub wall framing top-left & center-top
    { x: -5.4, y: 2.3, z: -2.4, w: 3.2, h: 2.2, d: 2.2, puffs: 18, cols: jungleColsA, seed: 891 },
    { x: -3.1, y: 2.5, z: -2.9, w: 3.4, h: 2.4, d: 2.2, puffs: 20, cols: jungleColsB, seed: 892 },
    { x: -0.6, y: 2.4, z: -3.2, w: 3.4, h: 2.3, d: 2.2, puffs: 18, cols: jungleColsA, seed: 893 },
    { x: 1.4, y: 2.2, z: -3.4, w: 3.0, h: 2.2, d: 2.1, puffs: 16, cols: jungleColsB, seed: 894 },
    // Low bushy foliage bank between cave right cheek & reddish-brown dirt footpath
    { x: 0.25, y: 0.35, z: -1.75, w: 1.9, h: 1.35, d: 1.5, puffs: 14, cols: jungleColsB, seed: 895 },
    { x: -0.35, y: 1.15, z: -2.45, w: 1.8, h: 1.30, d: 1.4, puffs: 12, cols: jungleColsA, seed: 896 },
    // Dense green bushes hugging the left & right flanks of the stone stairs!
    { x: 3.15, y: 2.65, z: -3.55, w: 2.8, h: 2.2, d: 2.0, puffs: 16, cols: jungleColsA, seed: 897 },
    { x: 5.85, y: 2.65, z: -3.45, w: 3.0, h: 2.4, d: 2.2, puffs: 16, cols: jungleColsB, seed: 898 },
    { x: 5.95, y: 1.35, z: -0.65, w: 2.6, h: 2.0, d: 2.0, puffs: 16, cols: jungleColsA, seed: 899 },
    { x: 6.35, y: 0.55, z: 1.55, w: 2.2, h: 1.6, d: 1.8, puffs: 14, cols: jungleColsB, seed: 900 },
    // Upper dense green canopy ridge sealing left-top & center-top cleanly
    { x: -4.2, y: 3.8, z: -4.8, w: 4.4, h: 2.6, d: 2.8, puffs: 20, cols: jungleColsB, seed: 902 },
    { x: -0.6, y: 3.9, z: -5.1, w: 4.6, h: 2.8, d: 2.8, puffs: 20, cols: jungleColsA, seed: 903 },
    { x: 2.5, y: 3.6, z: -5.2, w: 3.8, h: 2.4, d: 2.5, puffs: 16, cols: jungleColsB, seed: 904 },
  ];

  for (const md of moundDefs) {
    const mound = buildFineBushMound(THREE, {
      width: md.w,
      height: md.h,
      depth: md.d,
      puffs: md.puffs,
      colors: md.cols,
      seed: md.seed,
    });
    mound.position.set(md.x, md.y, md.z);
    jungleGroup.add(mound);
  }

  // Slender hill trees rising on top-left & far-right ridge (matching mo-nuoc-than-04.jpg upper-left trunks!)
  const hillTrees = [
    { x: -5.1, y: 2.8, z: -4.1, scale: 1.75, trunkH: 2.35, spread: 1.05, seed: 911 },
    { x: -3.9, y: 3.1, z: -4.8, scale: 1.65, trunkH: 2.15, spread: 1.00, seed: 912 },
    { x: 6.8, y: 2.8, z: -2.8, scale: 1.70, trunkH: 1.90, spread: 1.10, seed: 913 },
  ];
  for (const ht of hillTrees) {
    const tr = buildTree(THREE, {
      scale: ht.scale,
      trunkHeight: ht.trunkH,
      crownSpread: ht.spread,
      foliageColors: jungleColsA,
      seed: ht.seed,
    });
    tr.position.set(ht.x, ht.y, ht.z);
    jungleGroup.add(tr);
  }

  // Wild highland banana palm tucked cleanly on the right edge above the lower stairs
  const bananaA = buildBananaPalm(THREE, { scale: 0.85, height: 1.75, fronds: 7, seed: 918 });
  bananaA.position.set(5.85, 1.35, -1.65);
  jungleGroup.add(bananaA);

  // Distant rounded Cao Bằng karst ridge peeking through upper-right sky gap (matching mo-nuoc-than-04.jpg!)
  const bgKarst = buildKarstDome(THREE, {
    name: 'distantKarstUpperRight',
    radiusX: 16.0,
    radiusZ: 13.0,
    height: 16.5,
    bellExponent: 1.44,
    cliffExposure: 0.25,
    hazeAmount: 0.36,
    hazeColor: 0x99b6cc,
    canopyTufts: true,
    tuftCount: 10,
    tuftScale: 0.65,
    seed: 925,
  });
  bgKarst.position.set(11.5, 0.8, -24.5);
  jungleGroup.add(bgKarst);

  root.add(jungleGroup);

  return root;
}
