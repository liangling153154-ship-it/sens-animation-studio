/**
 * Scene 01: NÚI ĐÁ VÔI CAO BẰNG — THUNG LŨNG PHONG NẬM (`01-nui-da-voi.glb`)
 *
 * Primary ref (LOOKING ONLY — ZERO embedded images/textures):
 *   dulichcaobang-assets/photos/03-album-xu-so-than-tien/08-nang-som-phong-nam-anh-the-vinh.jpg
 * Secondary refs:
 *   21-bien-may-phong-nam-thai-duong-ac.jpg, 06-diem-du-lich/mat-than-nui-01..04.jpg
 *
 * Iconic Cao Bằng traits:
 *   - Endless horizon of broad rounded-dome Cao Bằng karst mogotes across 4 atmospheric depth layers
 *     with clean morning sky occupying the upper ~20% of frame (ZERO Alps needles!)
 *   - Rich deep-emerald jungle canopy with exposed grey/ochre vertical limestone cliff scars
 *   - Wide sunlit Phong Nậm rice valley: vibrant emerald terraces on left + golden ripe paddies center
 *   - Luminous sky-reflecting jade-turquoise winding river with 2 tiny rustic footbridges
 *   - Nestled foothill village clusters & broad sculpted translucent white morning mist ribbons
 */
import {
  CB_PALETTE,
  mulberry32,
  clamp,
  lerp,
  smoothstep,
  fbm2D,
  makeMat,
  makeVertexColorMat,
  colorGeometryFaces,
  buildKarstDome,
  buildKarstRange,
  buildTree,
  buildShrubCluster,
  buildMistCloud,
  buildYinYangRoof,
} from '../cb-geo.mjs';

export const meta = {
  id: '01-nui-da-voi',
  title: 'Núi Đá Vôi & Thung Lũng Phong Nậm',
  refPhoto: 'C:/Users/Admin/Desktop/xuong anivideo/dulichcaobang-assets/photos/03-album-xu-so-than-tien/08-nang-som-phong-nam-anh-the-vinh.jpg',
  camera: {
    pos: [0.5, 34.0, 52.0],
    target: [0.0, 8.2, -32.0],
    fov: 45,
    near: 0.5,
    far: 700,
  },
  lighting: {
    skyTop: '#0ea5f0',
    skyHorizon: '#c2eeff',
    skyBottom: '#6a9668',
    fogColor: '#bfe6f9',
    fogNear: 96,
    fogFar: 295,
    sunPos: [-52, 58, 28],
    sunColor: '#fff5dd',
    sunIntensity: 2.30,
    fillPos: [42, 30, 22],
    fillColor: '#a6d8fb',
    fillIntensity: 0.80,
    hemiSky: '#d0f0ff',
    hemiGround: '#597a44',
    hemiIntensity: 1.20,
    exposure: 1.06,
    shadowExtent: 86,
  },
};

// Authentic Phong Nậm S-curve winding river centerline x(z)
function riverCenterX(z) {
  if (z > 20) {
    // Broad curve sweeping in from bottom-left across lower-center just like 08-nang-som-phong-nam!
    const u = smoothstep(42, 20, z);
    return lerp(-25.0, 4.5, u) + Math.sin(u * Math.PI) * 5.2;
  }
  return (
    5.4 * Math.cos((z - 12) * 0.064) +
    3.4 * Math.sin((z + 6) * 0.11) +
    lerp(2.4, -1.8, smoothstep(20, -48, z))
  );
}

function riverHalfWidth(z) {
  return lerp(3.3, 1.35, smoothstep(38, -48, z)) + Math.sin(z * 0.18) * 0.38;
}

function buildTinyHouse(THREE, rand, roofHex) {
  const g = new THREE.Group();
  const w = 1.15 + rand() * 0.72;
  const d = 0.85 + rand() * 0.45;
  const h = 0.72 + rand() * 0.34;
  const wallMat = makeMat(THREE, rand() > 0.35 ? 0xe8e0cc : 0xb88b5a, { roughness: 0.86 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
  body.position.y = h * 0.5;
  g.add(body);

  const roofMat = makeMat(THREE, roofHex, { roughness: 0.76 });
  const rH = 0.40 + rand() * 0.18;
  const slopeLen = Math.hypot(d * 0.62, rH);
  const ang = Math.atan2(rH, d * 0.62);
  for (const dir of [-1, 1]) {
    const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.08, slopeLen), roofMat);
    rf.position.set(0, h + rH * 0.48, dir * d * 0.30);
    rf.rotation.x = dir * ang;
    g.add(rf);
  }
  return g;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = 'Scene01_NuiDaVoi_PhongNam';

  // ==================== 1. PHONG NẬM GOLDEN-GREEN RICE VALLEY ====================
  const valleyGroup = new THREE.Group();
  valleyGroup.name = 'PhongNamValley';
  root.add(valleyGroup);

  const vWidth = 148;
  const vDepth = 128;
  const vGeoRaw = new THREE.PlaneGeometry(vWidth, vDepth, 72, 66);
  vGeoRaw.rotateX(-Math.PI / 2);
  const vPos = vGeoRaw.attributes.position;

  for (let i = 0; i < vPos.count; i++) {
    const x = vPos.getX(i);
    const z = vPos.getZ(i) - 10; // spans z in [-74, +54]
    const rx = riverCenterX(z);
    const rw = riverHalfWidth(z);
    const dRiv = Math.abs(x - rx);

    const bankSlope = smoothstep(rw * 0.85, rw + 2.4, dRiv);
    // Broad open sunlit green terraced hillside on left (x < -14, z > -4) & gentle slopes on right!
    const leftSlope = smoothstep(-10, -48, x) * smoothstep(-28, 36, z) * 7.8;
    const rightSlope = smoothstep(18, 52, x) * 9.5;
    const rawRise = leftSlope + rightSlope;
    const steppedTerrace = Math.floor((rawRise + fbm2D(x * 0.09, z * 0.09, 101) * 1.1) * 1.45) / 1.45;
    const y = lerp(-0.55, 0.28 + steppedTerrace * 0.62, bankSlope);
    vPos.setXYZ(i, x, y, z);
  }

  const cGoldBright = new THREE.Color(0xf2d048);
  const cGoldRich = new THREE.Color(0xdcb230);
  const cGoldWarm = new THREE.Color(0xc89928);
  const cGreenBright = new THREE.Color(0x74b838);
  const cGreenFresh = new THREE.Color(0x559b32);
  const cGreenLush = new THREE.Color(0x3a782b);
  const cGreenDeep = new THREE.Color(0x265826);
  const cEarthBund = new THREE.Color(0x9a8852);
  const cMudBed = new THREE.Color(0x466d66);

  const valleyGeo = colorGeometryFaces(THREE, vGeoRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const rx = riverCenterX(cz);
    const rw = riverHalfWidth(cz);
    if (Math.abs(cx - rx) < rw * 0.96) {
      outCol.copy(cMudBed);
      return;
    }

    // Authentic curved terraced rice-paddy patchwork
    const wx = cx + (fbm2D(cx * 0.075, cz * 0.075, 111) - 0.5) * 4.8;
    const wz = cz + (fbm2D(cx * 0.075 + 7.1, cz * 0.075 - 3.4, 112) - 0.5) * 4.8;
    const cellX = Math.floor(wx / 4.0);
    const cellZ = Math.floor(wz / 3.4);
    const cellHash = Math.abs(Math.sin(cellX * 127.1 + cellZ * 311.7) * 43758.5453) % 1.0;

    // Golden ripe rice fills the broad valley floor along the left side of the river & curves into center-back!
    const inCenterGold =
      smoothstep(22, 6, Math.abs(cx + 2.5)) *
      smoothstep(38, 12, cz) *
      smoothstep(-52, -24, cz);
    const inLowerLeftGold =
      smoothstep(-2, -16, cx) * smoothstep(-42, -22, cx) * smoothstep(14, 34, cz);
    const goldChance = clamp(
      inCenterGold * 0.92 + inLowerLeftGold * 0.78 - smoothstep(2.4, 5.2, cy) * 0.85,
      0,
      1
    );

    if (cellHash < goldChance) {
      if (cellHash < goldChance * 0.42) outCol.copy(cGoldBright);
      else if (cellHash < goldChance * 0.78) outCol.copy(cGoldRich);
      else outCol.copy(cGoldWarm);
    } else if (cx < -10 && cz > -6 && cy < 4.8) {
      // Iconic sunlit emerald-green terraced plots on left hillside of Phong Nậm!
      outCol.copy(cellHash > 0.55 ? cGreenBright : cellHash > 0.22 ? cGreenFresh : cGreenLush);
    } else if (cy > 3.6 || cx > 18) {
      outCol.copy(cellHash > 0.45 ? cGreenDeep : cGreenLush);
    } else {
      outCol.copy(cellHash > 0.52 ? cGreenFresh : cGreenLush);
    }

    // Crisp paddy bund ridges separating terrace plots
    const fx = Math.abs(wx / 4.0 - Math.round(wx / 4.0));
    const fz = Math.abs(wz / 3.4 - Math.round(wz / 3.4));
    if ((fx < 0.052 || fz < 0.052) && cy < 3.4) {
      outCol.lerp(cEarthBund, 0.46);
    }
  });

  const valleyMesh = new THREE.Mesh(valleyGeo, makeVertexColorMat(THREE, { roughness: 0.90 }));
  valleyMesh.receiveShadow = true;
  valleyGroup.add(valleyMesh);

  // Iconic mid-left forested limestone knoll with pale rock scar rising from Phong Nậm paddies!
  const valleyKnoll = buildKarstDome(THREE, {
    radiusX: 5.8,
    radiusZ: 5.2,
    height: 6.4,
    bellExponent: 1.38,
    cliffExposure: 0.78,
    canopyTufts: false,
    seed: 1042,
    name: 'PhongNamMidKnoll',
  });
  valleyKnoll.position.set(-10.2, 0.35, 11.2);
  valleyGroup.add(valleyKnoll);

  // Lush riverside trees & bamboo hedgerows lining the valley banks
  const treeRand = mulberry32(1088);
  const riversideTreeCoords = [
    [-20, 29], [-12, 28], [-3, 25], [8, 28], [13, 20], [12, 8],
    [-22, 16], [-16, 4], [-26, 8], [18, 26], [8, -2], [-5, 19],
    [2, 31], [-14, 30], [11, 15], [-6, 15], [16, 11], [-15, 19],
    [-28, 22], [-34, 15], [22, 19], [24, 10],
  ];
  for (let i = 0; i < riversideTreeCoords.length; i++) {
    const [tx, tz] = riversideTreeCoords[i];
    const t = buildTree(THREE, {
      scale: 0.65 + treeRand() * 0.45,
      seed: 1200 + i,
      foliageColors: [CB_PALETTE.jungleDeep, CB_PALETTE.jungleMid, CB_PALETTE.jungleBright],
    });
    t.position.set(tx, 0.35, tz);
    valleyGroup.add(t);
  }

  // ==================== 2. LUMINOUS SKY-REFLECTING WINDING RIVER & FOOTBRIDGES ====================
  const riverGroup = new THREE.Group();
  riverGroup.name = 'WindingRiver';
  root.add(riverGroup);

  const rivSegs = 74;
  const rVerts = [];
  const rIdx = [];
  for (let i = 0; i <= rivSegs; i++) {
    const u = i / rivSegs;
    const z = lerp(46, -54, u);
    const cx = riverCenterX(z);
    const hw = riverHalfWidth(z) * 1.18;
    rVerts.push(cx - hw, 0.04, z);
    rVerts.push(cx, 0.06, z);
    rVerts.push(cx + hw, 0.04, z);
  }
  for (let i = 0; i < rivSegs; i++) {
    const r0 = i * 3;
    const r1 = (i + 1) * 3;
    // CCW winding from +Y so river normals point strictly +Y upward into morning sunlight!
    rIdx.push(r0, r0 + 1, r1);
    rIdx.push(r0 + 1, r1 + 1, r1);
    rIdx.push(r0 + 1, r0 + 2, r1 + 1);
    rIdx.push(r0 + 2, r1 + 2, r1 + 1);
  }
  const rivRaw = new THREE.BufferGeometry();
  rivRaw.setAttribute('position', new THREE.Float32BufferAttribute(rVerts, 3));
  rivRaw.setIndex(rIdx);

  // Bright sky-reflecting Phong Nậm jade-teal water (gleaming sky reflection even across mountain shadows!)
  const cRivNear = new THREE.Color(0x58a8a8);
  const cRivMid = new THREE.Color(0x74c6d2);
  const cRivSky = new THREE.Color(0x9ee4f0);
  const rivGeo = colorGeometryFaces(THREE, rivRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const u = smoothstep(40, -48, cz);
    const shimmer = fbm2D(cx * 0.24, cz * 0.24, 1301);
    outCol.copy(cRivNear).lerp(cRivMid, smoothstep(0.0, 0.42, u));
    outCol.lerp(cRivSky, smoothstep(0.24, 0.92, u) * 0.62 + shimmer * 0.16);
  });
  const rivMesh = new THREE.Mesh(
    rivGeo,
    makeVertexColorMat(THREE, {
      roughness: 0.28,
      metalness: 0.04,
      emissive: 0x357c8a,
      emissiveIntensity: 0.16,
    })
  );
  rivMesh.receiveShadow = true;
  riverGroup.add(rivMesh);

  // Two iconic tiny Phong Nậm river footbridges (reddish & pale stone) spanning center river!
  for (const [bz, colHex] of [[11.5, 0xb84c3c], [7.2, 0xc2b8a0]]) {
    const bx = riverCenterX(bz);
    const bw = riverHalfWidth(bz) * 2.40;
    const bridge = new THREE.Mesh(
      new THREE.BoxGeometry(bw, 0.18, 0.54),
      makeMat(THREE, colHex, { roughness: 0.80 })
    );
    bridge.position.set(bx, 0.26, bz);
    riverGroup.add(bridge);
  }

  // ==================== 3. NESTLED CAO BẰNG VILLAGE CLUSTERS ====================
  const villageGroup = new THREE.Group();
  villageGroup.name = 'VillageClusters';
  root.add(villageGroup);

  const vRand = mulberry32(1401);
  const roofColors = [CB_PALETTE.tileRed, CB_PALETTE.tileBrown, 0x3b729c, 0xc94e3c, 0x806a56];
  const villageZones = [
    { cx: -11.5, cz: 22.0, count: 9, spreadX: 4.8, spreadZ: 3.4 },
    { cx: 19.2, cz: 15.8, count: 12, spreadX: 5.8, spreadZ: 5.8 },
    { cx: -17.5, cz: -7.5, count: 8, spreadX: 4.5, spreadZ: 3.2 },
  ];
  for (const vz of villageZones) {
    for (let h = 0; h < vz.count; h++) {
      const hx = vz.cx + (vRand() - 0.5) * vz.spreadX * 2;
      const hz = vz.cz + (vRand() - 0.5) * vz.spreadZ * 2;
      const house = buildTinyHouse(THREE, vRand, roofColors[h % roofColors.length]);
      house.position.set(hx, 0.42, hz);
      house.rotation.y = (vRand() - 0.5) * 0.9;
      villageGroup.add(house);
    }
    const sh = buildShrubCluster(THREE, { count: 6, radius: 2.2, scale: 1.0, seed: Math.round(vz.cz * 10 + 99) });
    sh.position.set(vz.cx, 0.30, vz.cz + 1.2);
    villageGroup.add(sh);
  }

  // Hero miniature stilt house with sculpted yin-yang roof on lower-left village edge
  const heroMini = new THREE.Group();
  const hmWall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 1.4), makeMat(THREE, 0xe4dcc6, { roughness: 0.86 }));
  hmWall.position.y = 0.625;
  const hmRoof = buildYinYangRoof(THREE, 2.3, 1.5, 0.72, { eaveOverhang: 0.22, ribSpacing: 0.26, seed: 1499 });
  hmRoof.position.y = 1.25;
  heroMini.add(hmWall, hmRoof);
  heroMini.position.set(-14.5, 0.48, 23.0);
  heroMini.rotation.y = 0.35;
  villageGroup.add(heroMini);

  // ==================== 4. FOUR RECEDING LAYERS OF BROAD ROUNDED CAO BẰNG KARST MOGOTES ====================
  // Authentic Cao Bằng proportions (broad rounded bell-mogotes width > height, ZERO skinny spikes, clean top sky!)
  const nearLeft = buildKarstRange(
    THREE,
    [
      { x: -46, z: 6, radiusX: 20, radiusZ: 17, height: 14.5, cliffExposure: 0.36, seed: 1501 },
      { x: -42, z: -16, radiusX: 19, radiusZ: 16, height: 18.0, cliffExposure: 0.46, hazeAmount: 0.06, seed: 1502 },
      { x: -29, z: -26, radiusX: 16, radiusZ: 14, height: 16.0, cliffExposure: 0.42, hazeAmount: 0.12, seed: 1503 },
      { x: -54, z: -32, radiusX: 22, radiusZ: 18, height: 21.5, cliffExposure: 0.38, hazeAmount: 0.16, seed: 1504 },
    ],
    { name: 'KarstNearLeft', bellExponent: 1.32, ridgeStrength: 0.26, canopyTufts: false }
  );
  root.add(nearLeft);

  const nearRight = buildKarstRange(
    THREE,
    [
      // Prominent right-center karst headland jutting beside the winding river bend with crisp exposed grey limestone cliff!
      { x: 17.5, z: -21, radiusX: 12.8, radiusZ: 11.2, height: 16.5, cliffExposure: 0.68, hazeAmount: 0.05, seed: 1601 },
      { x: 39.5, z: -4, radiusX: 19.0, radiusZ: 16.5, height: 20.0, cliffExposure: 0.58, hazeAmount: 0.04, seed: 1602 },
      { x: 47.0, z: 18, radiusX: 19.5, radiusZ: 17.5, height: 16.5, cliffExposure: 0.40, seed: 1603 },
      { x: 39.0, z: -28, radiusX: 20.0, radiusZ: 16.5, height: 22.5, cliffExposure: 0.52, hazeAmount: 0.12, seed: 1604 },
      { x: 55.0, z: -14, radiusX: 22.0, radiusZ: 19.0, height: 24.0, cliffExposure: 0.44, hazeAmount: 0.10, seed: 1605 },
    ],
    { name: 'KarstNearRight', bellExponent: 1.34, ridgeStrength: 0.26, canopyTufts: false }
  );
  root.add(nearRight);

  // Layer 2: Dense overlapping shoulder-to-shoulder mid-range Cao Bằng karst domes!
  const midDefs = [
    { x: -72, z: -48, radiusX: 18, radiusZ: 15, height: 19.0, cliffExposure: 0.36, hazeAmount: 0.22 },
    { x: -54, z: -50, radiusX: 17, radiusZ: 14, height: 20.5, cliffExposure: 0.40, hazeAmount: 0.24 },
    { x: -37, z: -48, radiusX: 16, radiusZ: 13, height: 18.5, cliffExposure: 0.42, hazeAmount: 0.22 },
    { x: -20, z: -52, radiusX: 16, radiusZ: 13, height: 19.0, cliffExposure: 0.44, hazeAmount: 0.26 },
    { x: -3, z: -55, radiusX: 16, radiusZ: 13, height: 19.5, cliffExposure: 0.38, hazeAmount: 0.28 },
    { x: 14, z: -52, radiusX: 16.5, radiusZ: 14, height: 19.2, cliffExposure: 0.46, hazeAmount: 0.26 },
    { x: 31, z: -49, radiusX: 17.5, radiusZ: 14, height: 21.0, cliffExposure: 0.40, hazeAmount: 0.24 },
    { x: 49, z: -47, radiusX: 19, radiusZ: 15, height: 23.0, cliffExposure: 0.36, hazeAmount: 0.20 },
    { x: 68, z: -45, radiusX: 20, radiusZ: 16, height: 22.0, cliffExposure: 0.35, hazeAmount: 0.22 },
  ];
  const midRange = buildKarstRange(THREE, midDefs, {
    name: 'KarstMidRange',
    bellExponent: 1.34,
    ridgeStrength: 0.26,
    hazeColor: 0x629ac2,
    canopyTufts: false,
  });
  root.add(midRange);

  // Layer 3 & 4: Endless shoulder-to-shoulder misty blue-green Cao Bằng skyline leaving crisp ~22% morning sky!
  const farDefs = [];
  const farRand = mulberry32(1801);
  for (let i = 0; i < 13; i++) {
    farDefs.push({
      x: lerp(-96, 96, i / 12) + (farRand() - 0.5) * 5.0,
      z: -74 - (i % 2) * 8 + (farRand() - 0.5) * 4,
      radiusX: 16 + farRand() * 6,
      radiusZ: 13 + farRand() * 4,
      height: 18 + farRand() * 6.5,
      bellExponent: 1.30 + farRand() * 0.20,
      ridgeStrength: 0.25,
      cliffExposure: 0.24,
      hazeAmount: 0.46 + farRand() * 0.12,
      hazeColor: 0x7cb4d8,
      canopyTufts: false,
      seed: 1810 + i * 17,
    });
  }
  for (let i = 0; i < 11; i++) {
    farDefs.push({
      x: lerp(-110, 110, i / 10) + (farRand() - 0.5) * 6,
      z: -102 - (i % 2) * 10,
      radiusX: 20 + farRand() * 7,
      radiusZ: 15 + farRand() * 5,
      height: 20 + farRand() * 7.0,
      bellExponent: 1.28 + farRand() * 0.18,
      ridgeStrength: 0.24,
      cliffExposure: 0.16,
      hazeAmount: 0.68 + farRand() * 0.12,
      hazeColor: 0x9dd0ec,
      canopyTufts: false,
      seed: 1910 + i * 19,
    });
  }
  const farHorizon = buildKarstRange(THREE, farDefs, { name: 'KarstFarHorizon' });
  root.add(farHorizon);

  // ==================== 5. BROAD SCULPTED WHITE MORNING MIST RIBBONS ====================
  const mistGroup = new THREE.Group();
  mistGroup.name = 'MistRibbons';
  root.add(mistGroup);

  const mistSpecs = [
    // Sweeping white morning cloud veil draping left mountain flanks & curling toward center valley!
    { x: -30, y: 10.5, z: -8, width: 38, depth: 14, height: 2.3, puffs: 13, opacity: 0.72, seed: 2001 },
    { x: -12, y: 9.8, z: -19, width: 30, depth: 12, height: 2.0, puffs: 11, opacity: 0.68, seed: 2002 },
    { x: -42, y: 12.2, z: -26, width: 34, depth: 12, height: 2.4, puffs: 10, opacity: 0.70, seed: 2003 },
    // Sweeping right-flank white morning cloud curling over the right forested ridge!
    { x: 30, y: 11.4, z: -4, width: 30, depth: 13, height: 2.5, puffs: 11, opacity: 0.72, seed: 2004 },
    { x: 38, y: 13.0, z: -22, width: 28, depth: 11, height: 2.2, puffs: 10, opacity: 0.66, seed: 2005 },
    // Soft valley mist streaks weaving between distant karst peaks!
    { x: -42, y: 12.6, z: -64, width: 42, depth: 10, height: 1.9, puffs: 10, opacity: 0.60, seed: 2006 },
    { x: 22, y: 13.0, z: -68, width: 44, depth: 10, height: 1.9, puffs: 10, opacity: 0.60, seed: 2007 },
  ];
  for (const ms of mistSpecs) {
    const cloud = buildMistCloud(THREE, ms);
    cloud.position.set(ms.x, ms.y, ms.z);
    mistGroup.add(cloud);
  }

  return root;
}
