/**
 * Scene 06 — Chợ Phiên Vùng Cao Cao Bằng (Tái sử dụng: Cảnh Chợ cho "Anh Bán Mắm")
 *
 * Pure zero-texture flat-shaded / vertex-colored PBR low-poly 3D scene (`images === 0, textures === 0`).
 * Built faithfully from reference photography (`19-cho-phien-vung-cao-anh-truong-hoai-nam.jpg`):
 *   - Tightly packed, warm, bustling highland market lane (`MarketLane`)
 *   - Long vivid royal-blue ground tarps & woven bamboo mats piled overflowing with electric magenta,
 *     scarlet red, golden yellow, lime green & white embroidery yarn skeins, neatly stacked rolled bolts
 *     of black indigo cloth (`xấp vải chàm`), woven bamboo trays (`mẹt tre`), and glazed terracotta mắm jars
 *     (`hũ mắm` — stage ready for "Anh Bán Mắm"!) (`GroundMatsAndGoods`)
 *   - 30 tightly packed varied Tày/Nùng/Dao market villagers (standing, browsing, chatting & squatting around
 *     ground goods!) in near-black indigo attire w/ crisp red/green/white trim, rounded wrapped black headscarves
 *     (`khăn vấn`), silver torques & colorful ribbon strands (`IndigoCrowd`)
 *   - Iconic crimson-and-white striped highland market umbrellas & overhead canvas tarps (`MarketUmbrellas`)
 *   - Warm sunlit rustic highland shopfronts stocked with hanging indigo clothes & market goods (`VillageBackdrop`)
 *   - Unobstructed misty rounded Cao Bằng karst dome skyline rising behind the market town (`FarKarsts`)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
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
  buildKarstRange,
  buildTree,
  buildShrubCluster,
  buildBambooPole,
  buildYinYangRoof,
  buildIndigoVillager,
} from '../cb-geo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PHOTOS_ROOT = path.resolve(__dirname, '../../../dulichcaobang-assets/photos');

export const meta = {
  id: '06-cho-phien',
  title: 'Chợ Phiên Vùng Cao Cao Bằng',
  refPhoto: path.join(PHOTOS_ROOT, '03-album-xu-so-than-tien', '19-cho-phien-vung-cao-anh-truong-hoai-nam.jpg'),
  refFit: 'cover',
  aspect: [1024, 680],
  camera: {
    pos: [0.32, 2.38, 6.25],
    target: [-0.22, 0.90, -2.65],
    fov: 45,
    near: 0.2,
    far: 300,
  },
  lighting: {
    skyTop: '#5690c9',
    skyHorizon: '#d9e8f5',
    skyBottom: '#8f988c',
    fogColor: '#cfe0ee',
    fogNear: 34,
    fogFar: 138,
    sunPos: [18, 36, 24],
    sunColor: '#fff6e4',
    sunIntensity: 2.05,
    fillPos: [-22, 22, 18],
    fillColor: '#d0e2f7',
    fillIntensity: 1.15,
    hemiSky: '#e0efff',
    hemiGround: '#78736a',
    hemiIntensity: 1.32,
    exposure: 1.14,
    shadowExtent: 28,
  },
};

/**
 * Local visual enhancer for `buildIndigoVillager` (without touching `cb-geo.mjs`!):
 * Softens the woman's headscarf silhouette into an authentic rounded Cao Bằng folded cloth turban
 * w/ crimson/white accent fold & subtle sculpted hair bun/eyes so foreground figures feel warm & handcrafted!
 */
function buildMarketVillager(THREE, opts) {
  const fig = buildIndigoVillager(THREE, opts);
  const { gender = 'woman', hatType = null, pose = 'standing', blueAccent = false, seed = 6300 } = opts;
  const isSquat = pose === 'squatting';
  const headY = (isSquat ? 0.44 : 0.78) + 0.62;

  const indigoMat = makeMat(THREE, CB_PALETTE.indigoCloth, { roughness: 0.84 });
  const indigoFold = makeMat(THREE, 0x222938, { roughness: 0.80 });
  const redMat = makeMat(THREE, opts.trimColor || CB_PALETTE.trimRed, { roughness: 0.68 });
  const silverMat = makeMat(THREE, CB_PALETTE.silverMetal, { roughness: 0.28, metalness: 0.78 });

  // Soften boxy top `wrapCrown` on women's khanVan into a plump rounded wrapped headscarf (`khăn vấn tròn mềm`)!
  const resolvedHat = hatType || (gender === 'woman' ? 'khanVan' : 'beret');
  if (resolvedHat === 'khanVan') {
    fig.traverse((obj) => {
      if (obj.isMesh && obj.geometry?.type === 'BoxGeometry') {
        const p = obj.geometry.parameters;
        if (p && Math.abs(p.width - 0.34) < 0.02 && Math.abs(p.height - 0.105) < 0.02) {
          obj.visible = false; // Hide square box crown; replace with organic folded scarf cushion below!
        }
      }
    });
    const scarfGroup = new THREE.Group();
    scarfGroup.position.set(0, headY + 0.095, isSquat ? 0.22 : 0.02);
    scarfGroup.rotation.x = isSquat ? 0.14 : -0.06;

    const plumpCrown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.165, 1), indigoFold);
    plumpCrown.scale.set(1.08, 0.68, 1.05);
    plumpCrown.position.set(0, 0.03, -0.02);
    scarfGroup.add(plumpCrown);

    const wrapRoll = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.042, 6, 12), indigoMat);
    wrapRoll.rotation.x = Math.PI * 0.46;
    wrapRoll.position.set(0, -0.01, -0.01);
    scarfGroup.add(wrapRoll);

    // Subtle vivid crimson folded scarf knot/tail at rear-side (iconic Dao/Nùng detail from 19-cho-phien!)
    const knot = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), redMat);
    knot.scale.set(1.2, 0.72, 0.85);
    knot.position.set(seed % 2 === 0 ? 0.11 : -0.11, 0.01, -0.10);
    scarfGroup.add(knot);

    // Optional delicate silver beaded crown band (`vòng bạc đội đầu` seen on midground-right women in 19-cho-phien!)
    if (seed % 3 === 0) {
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 5, 14), silverMat);
      band.rotation.x = Math.PI * 0.48;
      band.position.set(0, 0.018, -0.01);
      scarfGroup.add(band);
    }
    fig.add(scarfGroup);
  }

  // Optional authentic cobalt-blue highland vendor jacket pop (seen in center-midground of 19-cho-phien!)
  if (blueAccent) {
    const jacketMat = makeMat(THREE, 0x1e60b8, { roughness: 0.78 });
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.166, 0.196, 0.44, 8), jacketMat);
    vest.position.set(0, (isSquat ? 0.44 : 0.78) + 0.24, isSquat ? 0.08 : 0.0);
    vest.rotation.x = isSquat ? 0.34 : 0.02;
    fig.add(vest);
  }
  return fig;
}

/**
 * Helper: colorful highland market parasol (`ô chợ đỏ-trắng` / crimson-striped umbrella)
 */
function buildMarketUmbrella(THREE, opts = {}) {
  const {
    radius = 1.68,
    poleHeight = 2.75,
    primaryColor = 0xd9262e,
    secondaryColor = 0xf4eee4,
    striped = true,
    tiltX = 0.08,
    tiltZ = -0.10,
    seed = 6101,
  } = opts;

  const g = new THREE.Group();
  const poleMat = makeMat(THREE, 0x707780, { roughness: 0.55, metalness: 0.35 });
  const matA = makeMat(THREE, primaryColor, { roughness: 0.72, side: THREE.DoubleSide });
  const matB = makeMat(THREE, striped ? secondaryColor : primaryColor, { roughness: 0.74, side: THREE.DoubleSide });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, poleHeight, 7), poleMat);
  pole.position.y = poleHeight * 0.5;
  pole.castShadow = true;
  g.add(pole);

  const canopy = new THREE.Group();
  canopy.position.y = poleHeight;
  canopy.rotation.set(tiltX, (seed % 7) * 0.45, tiltZ);
  g.add(canopy);

  const segs = 10;
  const domeH = radius * 0.30;
  for (let i = 0; i < segs; i++) {
    const a0 = (i / segs) * Math.PI * 2;
    const a1 = ((i + 1) / segs) * Math.PI * 2;
    const verts = new Float32Array([
      0, domeH, 0,
      Math.cos(a0) * radius, 0, Math.sin(a0) * radius,
      Math.cos(a1) * radius, 0, Math.sin(a1) * radius,
    ]);
    const triGeo = new THREE.BufferGeometry();
    triGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    triGeo.computeVertexNormals();
    const panel = new THREE.Mesh(triGeo, i % 2 === 0 ? matA : matB);
    panel.castShadow = true;
    canopy.add(panel);

    const midA = (a0 + a1) * 0.5;
    const flapW = 2 * radius * Math.sin(Math.PI / segs) * 0.98;
    const flap = new THREE.Mesh(new THREE.BoxGeometry(flapW, 0.17, 0.024), i % 2 === 0 ? matA : matB);
    flap.position.set(Math.cos(midA) * radius * 0.92, -0.075, Math.sin(midA) * radius * 0.92);
    flap.rotation.y = -midA + Math.PI / 2;
    canopy.add(flap);
  }

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.052, 0.09, 7), matA);
  finial.position.y = domeH + 0.04;
  canopy.add(finial);
  return g;
}

/**
 * Helper: shallow woven bamboo market tray (`mẹt tre`) holding yarn coils, spices, produce, or mắm jars!
 */
function buildMarketTray(THREE, opts = {}) {
  const { radius = 0.45, type = 'threads', seed = 6201 } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();

  const bambooMat = makeMat(THREE, CB_PALETTE.bambooDry, { roughness: 0.84 });
  const rimMat = makeMat(THREE, 0x8e723d, { roughness: 0.86 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 0.88, 0.045, 11), bambooMat);
  base.position.y = 0.024;
  base.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.026, 6, 14), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.055;
  g.add(base, rim);

  if (type === 'threads') {
    const yarnCols = [0xe81d7a, 0xe82828, 0xf6c41a, 0x35d44b, 0xf2f0ea, 0xee5428];
    for (let k = 0; k < 9; k++) {
      const ang = (k / 9) * Math.PI * 2 + rand() * 0.4;
      const dist = k === 0 ? 0 : radius * (0.28 + rand() * 0.44);
      const col = yarnCols[(k + seed) % yarnCols.length];
      const skein = new THREE.Mesh(
        new THREE.TorusGeometry(0.088 + rand() * 0.025, 0.038, 6, 10),
        makeMat(THREE, col, { roughness: 0.70 })
      );
      skein.position.set(Math.cos(ang) * dist, 0.09 + (k % 2) * 0.038, Math.sin(ang) * dist);
      skein.rotation.set(Math.PI * 0.42 + (rand() - 0.5) * 0.4, rand() * Math.PI, (rand() - 0.5) * 0.4);
      g.add(skein);
    }
  } else if (type === 'mamJars') {
    const jarMat = makeMat(THREE, 0x703c22, { roughness: 0.46, metalness: 0.08 });
    const lidMat = makeMat(THREE, CB_PALETTE.trimRed, { roughness: 0.74 });
    const tieMat = makeMat(THREE, CB_PALETTE.bambooDry, { roughness: 0.82 });
    for (const [jx, jz, sc] of [[-0.17, -0.10, 1.02], [0.17, -0.08, 0.96], [0.0, 0.16, 1.08]]) {
      const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.086 * sc, 0.096 * sc, 0.25 * sc, 9), jarMat);
      jar.position.set(jx, 0.04 + 0.125 * sc, jz);
      jar.castShadow = true;
      const belly = new THREE.Mesh(new THREE.DodecahedronGeometry(0.118 * sc, 0), jarMat);
      belly.position.set(jx, 0.04 + 0.125 * sc, jz);
      belly.scale.set(1.0, 0.88, 1.0);
      const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.092 * sc, 0.100 * sc, 0.056 * sc, 9), lidMat);
      lid.position.set(jx, 0.04 + 0.25 * sc, jz);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.090 * sc, 0.011, 5, 10), tieMat);
      tie.rotation.x = Math.PI / 2;
      tie.position.set(jx, 0.04 + 0.225 * sc, jz);
      g.add(jar, belly, lid, tie);
    }
  } else {
    const prodCols = type === 'chilies'
      ? [0xd92424, 0xe83b22, 0xc21e1e]
      : [0x3d9434, 0x5ab23d, 0xd8a828, 0x8cc23c];
    for (let k = 0; k < 10; k++) {
      const ang = rand() * Math.PI * 2;
      const dist = rand() * radius * 0.68;
      const item = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.072 + rand() * 0.032, 0),
        makeMat(THREE, prodCols[k % prodCols.length], { roughness: 0.78 })
      );
      item.position.set(Math.cos(ang) * dist, 0.088 + rand() * 0.03, Math.sin(ang) * dist);
      item.scale.set(1.2, 0.74, 1.0);
      g.add(item);
    }
  }
  return g;
}

/**
 * Helper: lively warm Cao Bằng highland market shopfront stocked with rustic shelves,
 * hanging indigo cloth & colorful brocade banners (ZERO empty black-hole doorways!)
 */
function buildMarketShopfront(THREE, opts = {}) {
  const { width = 5.6, depth = 4.4, height = 4.2, wallHex = 0xd6cfc2, awningHex = 0x3b6ca8, seed = 6401 } = opts;
  const g = new THREE.Group();
  const wallMat = makeMat(THREE, wallHex, { roughness: 0.88 });
  const timberMat = makeMat(THREE, CB_PALETTE.timberMid, { roughness: 0.84 });
  const darkTimber = makeMat(THREE, CB_PALETTE.timberDark, { roughness: 0.88 });
  const interiorWarm = makeMat(THREE, 0x5c4e40, { roughness: 0.92 });
  const awningMat = makeMat(THREE, awningHex, { roughness: 0.76 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), wallMat);
  body.position.y = height * 0.5;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Warm timber-framed shop opening w/ wooden display counter & colorful hanging textiles!
  const shopBack = new THREE.Mesh(new THREE.BoxGeometry(width * 0.68, 2.25, 0.14), interiorWarm);
  shopBack.position.set(0, 1.12, depth * 0.5 + 0.02);
  g.add(shopBack);

  const counter = new THREE.Mesh(new THREE.BoxGeometry(width * 0.66, 0.78, 0.62), timberMat);
  counter.position.set(0, 0.39, depth * 0.5 + 0.32);
  counter.castShadow = true;
  g.add(counter);

  // Stacked colorful bolts & baskets on the shop counter + hanging indigo/red market banners!
  const stallCols = [0x171b24, 0xd92630, 0xe81c7a, 0x2268b8, 0xf2bf24];
  for (let i = 0; i < 5; i++) {
    const gx = lerp(-width * 0.25, width * 0.25, i / 4);
    const stack = new THREE.Mesh(
      new THREE.BoxGeometry(0.52, 0.34, 0.42),
      makeMat(THREE, stallCols[(i + seed) % stallCols.length], { roughness: 0.78 })
    );
    stack.position.set(gx, 0.96, depth * 0.5 + 0.32);
    g.add(stack);

    if (i % 2 === 0) {
      const hang = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.78, 0.06),
        makeMat(THREE, stallCols[(i + 1 + seed) % stallCols.length], { roughness: 0.76 })
      );
      hang.position.set(gx, 1.88, depth * 0.5 + 0.18);
      g.add(hang);
    }
  }

  for (const wx of [-width * 0.26, width * 0.26]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.02, 0.12), darkTimber);
    win.position.set(wx, height * 0.76, depth * 0.5 + 0.03);
    g.add(win);
  }

  // Sloped corrugated market shop awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.08, 1.55), awningMat);
  awning.position.set(0, 2.55, depth * 0.5 + 0.72);
  awning.rotation.x = 0.22;
  awning.castShadow = true;
  g.add(awning);

  const roof = buildYinYangRoof(THREE, width + 0.2, depth + 0.2, 1.40, {
    eaveOverhang: 0.40,
    eaveFlare: 0.14,
    ribSpacing: 0.30,
    includeGables: true,
    gableColor: wallHex,
    weathered: 0.55,
    seed,
  });
  roof.position.y = height - 0.02;
  g.add(roof);
  return g;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = 'Scene06_ChoPhienCaoBang';

  // ==================== 1. BUSTLING MARKET LANE (`MarketLane`) ====================
  const laneGroup = new THREE.Group();
  laneGroup.name = 'MarketLane';

  const groundRaw = new THREE.PlaneGeometry(46, 56, 34, 42);
  groundRaw.rotateX(-Math.PI / 2);
  const cPaveWarm = new THREE.Color(0xb6b0a4);
  const cPaveCool = new THREE.Color(0x9da0a4);
  const cEdgeEarth = new THREE.Color(0x7c7462);
  const cGrassEdge = new THREE.Color(0x466d34);

  const groundGeo = colorGeometryFaces(THREE, groundRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.45 + 2.1, cz * 0.45 - 1.3, 6001);
    const dLane = Math.abs(cx);
    if (dLane < 4.5) {
      outCol.copy(cPaveWarm).lerp(cPaveCool, n * 0.65);
    } else if (dLane < 6.4) {
      outCol.copy(cEdgeEarth).lerp(cPaveCool, smoothstep(6.4, 4.5, dLane) * 0.5);
    } else {
      outCol.copy(cGrassEdge).lerp(cEdgeEarth, n * 0.35);
    }
  });
  const groundMesh = new THREE.Mesh(groundGeo, makeVertexColorMat(THREE, { roughness: 0.92 }));
  groundMesh.position.set(0, 0, -8);
  groundMesh.receiveShadow = true;
  laneGroup.add(groundMesh);

  const curbMat = makeMat(THREE, 0x8d908f, { roughness: 0.90 });
  for (const sx of [-4.25, 4.25]) {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 36), curbMat);
    curb.position.set(sx, 0.08, -6);
    curb.receiveShadow = true;
    laneGroup.add(curb);
  }
  const fgLeftBush = buildShrubCluster(THREE, {
    count: 5, radius: 0.62, scale: 0.92, seed: 6044,
    colors: [0x3d7d28, 0x529932, 0x67ad3b],
  });
  fgLeftBush.position.set(-2.35, 0, 3.65);
  laneGroup.add(fgLeftBush);
  root.add(laneGroup);

  // ==================== 2. GROUND MATS & OVERFLOWING HIGHLAND GOODS (`GroundMatsAndGoods`) ====================
  const goodsGroup = new THREE.Group();
  goodsGroup.name = 'GroundMatsAndGoods';

  const blueTarpMat = makeMat(THREE, 0x1e60d8, { roughness: 0.72 });
  const blueTarpDark = makeMat(THREE, 0x154ab0, { roughness: 0.76 });
  const wovenMat = makeMat(THREE, 0xcab37e, { roughness: 0.88 });
  const redMat = makeMat(THREE, 0xc8322c, { roughness: 0.82 });

  // Center-left iconic royal-blue ground tarp (`bạt xanh trải đất`) + flanking woven mats filling lane margins!
  const mainBlueTarp = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.025, 9.8), blueTarpMat);
  mainBlueTarp.position.set(-0.32, 0.014, -0.25);
  mainBlueTarp.receiveShadow = true;
  goodsGroup.add(mainBlueTarp);

  const farBlueTarp = new THREE.Mesh(new THREE.BoxGeometry(1.90, 0.025, 6.8), blueTarpDark);
  farBlueTarp.position.set(-0.65, 0.014, -8.8);
  farBlueTarp.receiveShadow = true;
  goodsGroup.add(farBlueTarp);

  // Right-flank woven market mats (carrying produce & terracotta mắm jars for "Anh Bán Mắm"!)
  const rightMat = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.024, 7.6), wovenMat);
  rightMat.position.set(2.45, 0.014, -2.6);
  rightMat.receiveShadow = true;
  goodsGroup.add(rightMat);

  // Left-flank secondary market mat
  const leftFlankMat = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.024, 6.8), redMat);
  leftFlankMat.position.set(-2.65, 0.014, -3.4);
  leftFlankMat.receiveShadow = true;
  goodsGroup.add(leftFlankMat);

  // --- A. FOREGROUND OVERFLOWING PILE OF ELECTRIC MAGENTA / SCARLET / YELLOW / LIME EMBROIDERY SKEINS ---
  const yarnRand = mulberry32(6101);
  const vibrantCols = [
    0xe81c7a, // electric magenta
    0xd91b6c, // deep fuschia
    0xe82626, // vivid scarlet red
    0xf5c518, // golden yellow
    0x35d448, // bright lime green
    0xf4f1ea, // crisp white cotton
    0xff5a22, // warm tangerine
  ];

  for (let i = 0; i < 88; i++) {
    const z = lerp(4.45, 1.55, i / 87) + (yarnRand() - 0.5) * 0.24;
    const x = -0.26 + (yarnRand() - 0.5) * 1.38;
    const layerY = 0.045 + (i % 4) * 0.048 + yarnRand() * 0.035;
    const colIdx = i % 5 === 0 ? 0 : i % 5 === 1 ? 2 : i % 5 === 2 ? 1 : (i % vibrantCols.length);
    const mat = makeMat(THREE, vibrantCols[colIdx], { roughness: 0.66 });

    if (i % 2 === 0) {
      const skein = new THREE.Mesh(new THREE.TorusGeometry(0.115 + yarnRand() * 0.04, 0.048, 6, 10), mat);
      skein.position.set(x, layerY, z);
      skein.rotation.set(Math.PI * 0.45 + (yarnRand() - 0.5) * 0.5, yarnRand() * Math.PI, (yarnRand() - 0.5) * 0.4);
      skein.scale.set(1.18, 0.85, 1.0);
      skein.castShadow = true;
      goodsGroup.add(skein);
    } else {
      const ball = new THREE.Mesh(new THREE.DodecahedronGeometry(0.098 + yarnRand() * 0.042, 0), mat);
      ball.position.set(x, layerY + 0.02, z);
      ball.scale.set(1.24, 0.74, 1.06);
      ball.rotation.set(yarnRand(), yarnRand() * Math.PI, yarnRand());
      ball.castShadow = true;
      goodsGroup.add(ball);
    }
  }

  // --- B. SIGNATURE NEATLY STACKED BOLTS OF BLACK INDIGO CLOTH (`xấp vải chàm đen viền đỏ`, `z = -2.2..+1.5`) ---
  const indigoBoltMat = makeMat(THREE, 0x151923, { roughness: 0.84 });
  const indigoBoltEdge = makeMat(THREE, 0x222838, { roughness: 0.78 });
  const boltTieRed = makeMat(THREE, CB_PALETTE.trimRed, { roughness: 0.70 });
  const boltTieWhite = makeMat(THREE, CB_PALETTE.trimWhite, { roughness: 0.76 });

  for (let b = 0; b < 18; b++) {
    const bz = lerp(1.42, -2.18, b / 17);
    const tier = b % 3 === 2 ? 1 : 0;
    const bx = -0.44 + (b % 2) * 0.14;
    const by = 0.095 + tier * 0.145;
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.090, 0.090, 0.86, 8), b % 2 === 0 ? indigoBoltMat : indigoBoltEdge);
    bolt.rotation.z = Math.PI / 2;
    bolt.rotation.y = ((b % 3) - 1) * 0.05;
    bolt.position.set(bx, by, bz);
    bolt.castShadow = true;
    goodsGroup.add(bolt);

    const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.068, 8), b % 4 === 0 ? boltTieWhite : boltTieRed);
    tie.rotation.z = Math.PI / 2;
    tie.position.set(bx + (b % 2 === 0 ? 0.18 : -0.18), by, bz);
    goodsGroup.add(tie);
  }

  // Glowing scarlet folded cloth bundle right at the transition from yarn piles to indigo bolts
  const redBundle = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.30, 0.44), makeMat(THREE, 0xe82424, { roughness: 0.72 }));
  redBundle.position.set(-0.24, 0.17, 1.78);
  redBundle.rotation.y = 0.16;
  redBundle.castShadow = true;
  goodsGroup.add(redBundle);

  // --- C. WOVEN BAMBOO TRAYS (`mẹt tre`), BASKETS (`gùi`) & TERRACOTTA MẮM JARS (`hũ mắm`) ---
  const traySpecs = [
    [-0.42, -3.05, 0.48, 'threads', 6201],
    [-0.50, -4.25, 0.46, 'chilies', 6211],
    [2.32, -0.85, 0.48, 'mamJars', 6221],
    [2.45, -2.05, 0.50, 'mamJars', 6231],
    [2.38, -3.35, 0.48, 'produce', 6241],
    [2.42, -4.65, 0.48, 'chilies', 6246],
    [-2.55, -1.65, 0.48, 'produce', 6248],
    [-2.62, -3.15, 0.48, 'threads', 6250],
    [-0.75, -6.50, 0.48, 'threads', 6251],
    [-0.68, -7.85, 0.48, 'produce', 6261],
    [1.65, -7.20, 0.48, 'chilies', 6271],
  ];
  for (const [tx, tz, r, type, seed] of traySpecs) {
    const tr = buildMarketTray(THREE, { radius: r, type, seed });
    tr.position.set(tx, 0.02, tz);
    goodsGroup.add(tr);
  }

  // Woven rattan baskets (`gùi`) scattered naturally along both sides of the market
  const guiMat = makeMat(THREE, CB_PALETTE.bambooDry, { roughness: 0.84 });
  for (const [gx, gz, sc] of [
    [-2.05, 1.25, 1.02], [2.95, 0.45, 0.96], [-2.95, -0.45, 1.05],
    [2.95, -3.85, 1.0], [-2.15, -5.25, 1.04], [2.45, -6.15, 1.0],
  ]) {
    const gui = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.15 * sc, 0.46 * sc, 9), guiMat);
    gui.position.set(gx, 0.23 * sc, gz);
    gui.castShadow = true;
    goodsGroup.add(gui);
  }

  // Iconic long vibrant lime & magenta woven brocade ribbons held up between foreground shoppers!
  const strandLime = makeMat(THREE, 0x45df4c, { roughness: 0.62 });
  const strandMag = makeMat(THREE, 0xee2484, { roughness: 0.62 });
  const strandYel = makeMat(THREE, 0xf6c41a, { roughness: 0.62 });
  for (const [p0, p1, mat] of [
    [[0.44, 0.84, 3.22], [0.88, 1.20, 2.52], strandLime],
    [[0.50, 0.82, 3.25], [0.94, 1.16, 2.48], strandMag],
    [[-0.86, 1.14, 2.38], [-0.52, 0.38, 2.58], strandLime],
    [[-0.82, 1.12, 2.42], [-0.46, 0.40, 2.54], strandYel],
  ]) {
    const a = new THREE.Vector3(...p0);
    const b = new THREE.Vector3(...p1);
    const mid = a.clone().add(b).multiplyScalar(0.5);
    const len = a.distanceTo(b);
    const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.028, len, 0.014), mat);
    ribbon.position.copy(mid);
    ribbon.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
    goodsGroup.add(ribbon);
  }
  root.add(goodsGroup);

  // ==================== 3. PACKED BUSTLING INDIGO MARKET CROWD (`IndigoCrowd` — 32 VARIED VILLAGERS!) ====================
  const crowdGroup = new THREE.Group();
  crowdGroup.name = 'IndigoCrowd';

  const villagerSpecs = [
    // --- FOREGROUND HERO CLUSTER (tight, warm, enveloping both sides of the vivid yarn tarp!) ---
    { x: -1.45, z: 3.52, yaw: 0.72, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xd9242c, accentColor: 0x22a64c, scale: 1.04, seed: 6301 },
    { x: -0.92, z: 3.35, yaw: 0.94, pose: 'squatting', gender: 'woman', prop: 'threadSpools', trimColor: 0xe62b36, accentColor: 0x27b055, scale: 0.98, seed: 6307 },
    { x: -1.24, z: 2.15, yaw: 1.26, pose: 'standing', gender: 'woman', prop: 'threadSpools', trimColor: 0xd6242c, accentColor: 0x249c48, scale: 1.01, seed: 6313 },
    { x: 0.56, z: 3.28, yaw: -1.16, pose: 'squatting', gender: 'woman', prop: 'threadSpools', trimColor: 0xe2262e, accentColor: 0x2ca850, scale: 0.97, seed: 6319 },
    { x: 1.54, z: 3.22, yaw: -1.34, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 1.04, seed: 6325 },
    { x: 1.04, z: 2.10, yaw: -1.12, pose: 'standing', gender: 'woman', prop: 'threadSpools', trimColor: 0xe62e35, accentColor: 0x28a44d, scale: 1.00, seed: 6331 },
    { x: 2.08, z: 2.38, yaw: -1.52, pose: 'standing', gender: 'woman', prop: 'backBasket', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 0.99, seed: 6333 },

    // --- MIDGROUND CROWD (packed shoulder-to-shoulder along BOTH sides of the market lane!) ---
    { x: -1.46, z: 0.72, yaw: 1.38, pose: 'squatting', gender: 'woman', prop: 'basket', trimColor: 0xd6242c, accentColor: 0x1e8f44, scale: 0.98, seed: 6337 },
    { x: -2.42, z: 1.65, yaw: 0.85, pose: 'standing', gender: 'woman', prop: 'backBasket', trimColor: 0xe02830, accentColor: 0x22994a, scale: 0.99, seed: 6339 },
    { x: -2.68, z: 0.25, yaw: 0.55, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xd9242c, accentColor: 0x28a44d, scale: 1.01, seed: 6341 },
    { x: 0.90, z: 0.76, yaw: -1.24, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 1.00, seed: 6343 },
    { x: 1.78, z: 0.32, yaw: -1.58, pose: 'standing', gender: 'woman', prop: 'backBasket', trimColor: 0xd6242c, accentColor: 0x25a04a, scale: 0.98, seed: 6349 },
    { x: 2.85, z: 0.88, yaw: -1.95, pose: 'standing', gender: 'man', hatType: 'beret', prop: 'none', scale: 1.02, seed: 6351 },
    { x: -1.32, z: -0.92, yaw: 1.15, pose: 'squatting', gender: 'woman', prop: 'none', blueAccent: true, trimColor: 0xe02830, accentColor: 0x208844, scale: 0.96, seed: 6355 },
    { x: -2.35, z: -1.15, yaw: 1.10, pose: 'standing', gender: 'woman', prop: 'basket', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 0.98, seed: 6357 },
    { x: 0.62, z: -0.88, yaw: -0.98, pose: 'standing', gender: 'woman', prop: 'threadSpools', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 1.01, seed: 6361 },
    { x: 1.52, z: -1.45, yaw: -0.85, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xe62b34, accentColor: 0x22994a, scale: 0.99, seed: 6363 },
    { x: -1.62, z: -2.38, yaw: 1.12, pose: 'standing', gender: 'woman', prop: 'backBasket', trimColor: 0xe2262e, accentColor: 0x28a44e, scale: 0.98, seed: 6367 },
    { x: -2.92, z: -2.55, yaw: 0.72, pose: 'standing', gender: 'man', hatType: 'beret', prop: 'none', scale: 1.03, seed: 6369 },
    { x: 2.95, z: -1.85, yaw: -1.65, pose: 'squatting', gender: 'man', hatType: 'beret', prop: 'none', scale: 1.02, seed: 6373 },
    { x: 0.45, z: -2.85, yaw: -0.55, pose: 'walking', gender: 'woman', prop: 'basket', trimColor: 0xd6242c, accentColor: 0x22994a, scale: 0.99, seed: 6379 },
    { x: 1.58, z: -3.25, yaw: -1.18, pose: 'standing', gender: 'woman', prop: 'backBasket', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 0.97, seed: 6381 },

    // --- RECEDING LIVELY MARKET DEPTH (`z = -4.0..-12.5`) ---
    { x: -1.68, z: -4.25, yaw: 0.88, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xe62b34, accentColor: 0x22994a, scale: 1.00, seed: 6385 },
    { x: -2.75, z: -4.85, yaw: 1.25, pose: 'standing', gender: 'woman', prop: 'basket', trimColor: 0xd6242c, accentColor: 0x28a44d, scale: 0.98, seed: 6387 },
    { x: 1.12, z: -4.75, yaw: -0.82, pose: 'standing', gender: 'man', hatType: 'beret', prop: 'none', scale: 1.04, seed: 6391 },
    { x: 2.85, z: -5.25, yaw: -1.32, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 0.99, seed: 6393 },
    { x: -0.32, z: -5.55, yaw: 0.25, pose: 'walking', gender: 'woman', prop: 'backBasket', trimColor: 0xd9242c, accentColor: 0x28a44d, scale: 0.97, seed: 6397 },
    { x: -1.88, z: -6.75, yaw: 1.15, pose: 'standing', gender: 'woman', prop: 'basket', trimColor: 0xd6242c, accentColor: 0x22994a, scale: 0.98, seed: 6403 },
    { x: 0.82, z: -7.25, yaw: -1.05, pose: 'standing', gender: 'woman', prop: 'none', blueAccent: true, trimColor: 0xe02830, accentColor: 0x22994a, scale: 1.00, seed: 6409 },
    { x: 2.15, z: -8.35, yaw: -0.78, pose: 'standing', gender: 'woman', prop: 'backBasket', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 0.99, seed: 6411 },
    { x: -0.62, z: -9.15, yaw: 0.42, pose: 'walking', gender: 'woman', hatType: 'nonLa', prop: 'shoulderPole', trimColor: 0xd6242c, accentColor: 0x22994a, scale: 0.99, seed: 6415 },
    { x: -1.95, z: -10.8, yaw: 0.65, pose: 'standing', gender: 'woman', prop: 'none', trimColor: 0xd9242c, accentColor: 0x22994a, scale: 0.98, seed: 6421 },
  ];

  for (let i = 0; i < villagerSpecs.length; i++) {
    const v = villagerSpecs[i];
    const fig = buildMarketVillager(THREE, {
      ...v,
      name: `Villager_${String(i + 1).padStart(2, '0')}`,
    });
    fig.position.set(v.x, 0, v.z);
    crowdGroup.add(fig);
  }
  root.add(crowdGroup);

  // ==================== 4. COLORFUL MARKET UMBRELLAS & TARPS (`MarketUmbrellas`) ====================
  const umbrellasGroup = new THREE.Group();
  umbrellasGroup.name = 'MarketUmbrellas';

  // Prominent vivid crimson-and-white striped market umbrella upper-right (iconic anchor matching 19-cho-phien!)
  const heroUmbrella = buildMarketUmbrella(THREE, {
    radius: 1.78, poleHeight: 2.82, primaryColor: 0xd92630, secondaryColor: 0xf4eee4,
    striped: true, tiltX: 0.14, tiltZ: 0.15, seed: 6501,
  });
  heroUmbrella.position.set(1.92, 0, -2.35);
  umbrellasGroup.add(heroUmbrella);

  const umbrellaSpecs = [
    [-2.42, -3.45, 1.62, 2.68, 0xc9222e, 0xf2ece2, true, 0.06, -0.14, 6511],
    [2.45, -6.75, 1.68, 2.72, 0x2262c8, 0xf2ece2, true, 0.08, 0.10, 6521],
    [-2.52, -7.95, 1.65, 2.68, 0xd82a32, 0x1c4da8, true, -0.05, -0.10, 6531],
    [1.62, -11.2, 1.70, 2.78, 0xd92630, 0xf4eee4, true, 0.06, 0.08, 6541],
    [-1.82, -12.4, 1.58, 2.64, 0x287846, 0xf4eee4, true, 0.04, -0.08, 6551],
  ];
  for (const [ux, uz, r, h, c1, c2, st, tx, tz, seed] of umbrellaSpecs) {
    const u = buildMarketUmbrella(THREE, {
      radius: r, poleHeight: h, primaryColor: c1, secondaryColor: c2,
      striped: st, tiltX: tx, tiltZ: tz, seed,
    });
    u.position.set(ux, 0, uz);
    umbrellasGroup.add(u);
  }

  // Overhead canvas awning shading upper-left foreground market edge
  const tarpFrame = new THREE.Group();
  tarpFrame.position.set(-3.35, 0, 1.45);
  for (const pz of [-1.45, 1.45]) {
    const p = buildBambooPole(THREE, { height: 2.75, radius: 0.036, dry: true, seed: 6560 + Math.round(pz * 10) });
    p.position.set(0.75, 0, pz);
    tarpFrame.add(p);
  }
  const tarpSheet = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.04, 3.3),
    makeMat(THREE, 0x254d8a, { roughness: 0.80 })
  );
  tarpSheet.position.set(-0.10, 2.74, 0);
  tarpSheet.rotation.z = -0.15;
  tarpSheet.castShadow = true;
  tarpFrame.add(tarpSheet);
  umbrellasGroup.add(tarpFrame);
  root.add(umbrellasGroup);

  // ==================== 5. WARM STOCKED HIGHLAND MARKET SHOPFRONTS (`VillageBackdrop`) ====================
  const villageGroup = new THREE.Group();
  villageGroup.name = 'VillageBackdrop';

  const shopSpecs = [
    { x: -6.75, z: -2.2, yaw: Math.PI / 2, w: 6.2, d: 4.4, h: 4.0, wallHex: 0xd8d1c4, awningHex: 0x3b6ca8, seed: 6601 },
    { x: -6.85, z: -9.6, yaw: Math.PI / 2, w: 6.6, d: 4.4, h: 4.2, wallHex: 0xcbc4b6, awningHex: 0x9e3630, seed: 6611 },
    { x: 6.75, z: -2.6, yaw: -Math.PI / 2, w: 6.0, d: 4.4, h: 4.1, wallHex: 0xddd6c9, awningHex: 0x2e648e, seed: 6621 },
    { x: 6.85, z: -10.0, yaw: -Math.PI / 2, w: 6.6, d: 4.4, h: 4.0, wallHex: 0xd1c9ba, awningHex: 0x456e48, seed: 6631 },
    { x: -6.75, z: -17.0, yaw: Math.PI / 2, w: 6.2, d: 4.4, h: 3.8, wallHex: 0xd0c9bc, awningHex: 0x5c6d7e, seed: 6641 },
    { x: 6.75, z: -17.5, yaw: -Math.PI / 2, w: 6.4, d: 4.4, h: 3.8, wallHex: 0xd4cdc0, awningHex: 0x8f4438, seed: 6651 },
  ];
  for (const s of shopSpecs) {
    const shop = buildMarketShopfront(THREE, {
      width: s.w, depth: s.d, height: s.h, wallHex: s.wallHex, awningHex: s.awningHex, seed: s.seed,
    });
    shop.position.set(s.x, 0, s.z);
    shop.rotation.y = s.yaw;
    villageGroup.add(shop);
  }

  // Tuck flanking village trees cleanly off-center so the iconic Cao Bằng karst domes shine right down the market lane!
  for (const [tx, tz, sc, seed] of [
    [-7.8, -14.8, 1.9, 6671],
    [7.8, -15.2, 1.85, 6677],
    [-6.6, -22.5, 2.0, 6683],
    [6.8, -22.8, 1.95, 6689],
  ]) {
    const tr = buildTree(THREE, { scale: sc, trunkHeight: 1.8, crownSpread: 1.1, seed });
    tr.position.set(tx, 0, tz);
    villageGroup.add(tr);
  }
  root.add(villageGroup);

  // ==================== 6. UNOBSTRUCTED CAO BẰNG KARST SKYLINE (`FarKarsts`) ====================
  const farKarsts = buildKarstRange(
    THREE,
    [
      { x: -20, y: -0.5, z: -44, radiusX: 16, radiusZ: 13, height: 22, bellExponent: 1.38, cliffExposure: 0.28, hazeAmount: 0.30, canopyTufts: false, seed: 6701 },
      { x: -4.5, y: -0.5, z: -46, radiusX: 14, radiusZ: 12, height: 20, bellExponent: 1.36, cliffExposure: 0.32, hazeAmount: 0.34, canopyTufts: false, seed: 6719 },
      { x: 10.5, y: -0.5, z: -45, radiusX: 15, radiusZ: 12, height: 19, bellExponent: 1.40, cliffExposure: 0.28, hazeAmount: 0.32, canopyTufts: false, seed: 6737 },
      { x: 26, y: -0.5, z: -48, radiusX: 18, radiusZ: 14, height: 22, bellExponent: 1.40, cliffExposure: 0.26, hazeAmount: 0.38, canopyTufts: false, seed: 6755 },
      { x: 2.5, y: -0.5, z: -64, radiusX: 22, radiusZ: 16, height: 27, bellExponent: 1.42, cliffExposure: 0.24, hazeAmount: 0.48, canopyTufts: false, seed: 6773 },
    ],
    { name: 'FarKarsts', hazeColor: CB_PALETTE.mistBlue }
  );
  root.add(farKarsts);

  return root;
}
