/**
 * Scene 05 — Nhà Làng Đá Khuổi Ky (Trùng Khánh, Cao Bằng)
 *
 * Pure zero-texture flat-shaded / vertex-colored PBR low-poly 3D scene (`images === 0, textures === 0`).
 * Built faithfully from reference photography (`lang-da-khuoi-ky-03..06.jpg`, primary 3:2 ref `lang-da-khuoi-ky-04.jpg`):
 *   - Hero ancient Tày 2-story stone stilt house (`HeroStoneHouse`): coursed weathered grey-ochre limestone
 *     masonry strictly clearing all windows/doors, organic aged warm ochre lime-plaster patches, left chunky
 *     stone terrace bastion, warm recessed timber stilt veranda (`sàn gỗ`) w/ 11 hanging golden corn cobs
 *     (`bắp ngô phơi`), barred wooden windows & curved weathered terracotta yin-yang clay tile roof
 *   - Neighboring stone gable house (`NeighborStoneHouse`) clearly framed right-back w/ 2 shuttered windows,
 *     pitched yin-yang tile roof & village drying rail
 *   - Curving tactile foreground dry-stacked limestone rock fence (`StoneFences`)
 *   - Warm sunlit curving weathered flagstone/cobblestone village lane (`FlagstoneLane`)
 *   - Sunlit emerald mid-tree, vibrant banana palms, bamboo grove & lush garden beds (`VillageFoliage`)
 *   - Full-horizon towering deep blue-green forested Cao Bằng karst slope behind both roofs (`RearKarstSlope`)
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
  buildBananaPalm,
  buildBoulder,
  buildStoneWall,
  buildBambooPole,
  buildYinYangRoof,
} from '../cb-geo.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PHOTOS_ROOT = path.resolve(__dirname, '../../../dulichcaobang-assets/photos');

export const meta = {
  id: '05-nha-lang-da-khuoi-ky',
  title: 'Nhà Làng Đá Khuổi Ky',
  refPhoto: path.join(PHOTOS_ROOT, '06-diem-du-lich', 'lang-da-khuoi-ky-04.jpg'),
  refFit: 'cover',
  aspect: [1024, 680],
  camera: {
    pos: [1.85, 2.35, 16.4],
    target: [-0.35, 2.25, -3.4],
    fov: 44,
    near: 0.2,
    far: 320,
  },
  lighting: {
    skyTop: '#2e6eb5',
    skyHorizon: '#9ec4e2',
    skyBottom: '#5a724d',
    fogColor: '#98b8d0',
    fogNear: 38,
    fogFar: 145,
    sunPos: [-26, 32, 26],
    sunColor: '#ffebc2',
    sunIntensity: 2.55,
    fillPos: [22, 16, 20],
    fillColor: '#a2c8eb',
    fillIntensity: 0.88,
    hemiSky: '#c4e0ff',
    hemiGround: '#546241',
    hemiIntensity: 1.08,
    exposure: 1.06,
    shadowExtent: 38,
  },
};

/**
 * Helper: build authentic coursed Khuổi Ky limestone masonry with organic worn ochre plaster patches,
 * STRICTLY excluding rectangular window/doorway cutouts (`exclusions: [{x0,x1,y0,y1}]`) so ZERO stones
 * ever clip into or block windows or doors!
 */
function buildCoursedStoneFacade(THREE, group, opts) {
  const {
    x0, x1, y0, y1, zFace,
    facingSign = 1,
    rows = 11,
    exclusions = [],
    plasterZones = [],
    seed = 5001,
  } = opts;
  const rand = mulberry32(seed);

  const stonePalette = [
    0x666a66,
    0x7c807a,
    0x8e8d84,
    0x9b9585,
    0x585d59,
    0xa59a84,
    0x737671,
  ];
  const plasterPalette = [0xd4c196, 0xc9b280, 0xddcca2, 0xbea470];

  function isExcluded(cx, cy, hw, hh) {
    for (const ex of exclusions) {
      if (cx + hw > ex.x0 && cx - hw < ex.x1 && cy + hh > ex.y0 && cy - hh < ex.y1) {
        return true;
      }
    }
    return false;
  }

  function inPlasterZone(cx, cy) {
    for (const pz of plasterZones) {
      const dx = (cx - pz.cx) / pz.rx;
      const dy = (cy - pz.cy) / pz.ry;
      if (dx * dx + dy * dy < 1.0 + (fbm2D(cx * 1.1, cy * 1.1, seed + 17) - 0.5) * 0.45) {
        return true;
      }
    }
    return false;
  }

  const rowH = (y1 - y0) / rows;
  const blockGeo = new THREE.BoxGeometry(1, 1, 1);

  for (let r = 0; r < rows; r++) {
    const cy = y0 + (r + 0.5) * rowH;
    let curX = x0 + (r % 2 === 0 ? 0.04 : 0.16);
    while (curX < x1 - 0.10) {
      const bw = Math.min(x1 - curX, 0.28 + rand() * 0.30);
      const bh = rowH * (0.82 + rand() * 0.14);
      const cx = curX + bw * 0.5;
      curX += bw + 0.025;

      if (bw < 0.12 || isExcluded(cx, cy, bw * 0.48, bh * 0.48)) continue;

      const plastered = inPlasterZone(cx, cy);
      const depth = plastered ? 0.045 : 0.055 + rand() * 0.048;
      const colHex = plastered
        ? plasterPalette[Math.floor(rand() * plasterPalette.length)]
        : stonePalette[Math.floor(rand() * stonePalette.length)];
      const mat = makeMat(THREE, colHex, { roughness: plastered ? 0.88 : 0.93 });

      const blk = new THREE.Mesh(blockGeo, mat);
      blk.position.set(cx, cy + (rand() - 0.5) * 0.015, zFace + facingSign * (depth * 0.42));
      blk.scale.set(bw * 0.96, bh, depth);
      if (!plastered) {
        blk.rotation.set((rand() - 0.5) * 0.08, (rand() - 0.5) * 0.10, (rand() - 0.5) * 0.05);
      }
      blk.receiveShadow = true;
      group.add(blk);
    }
  }
}

/**
 * Helper: crisp recessed Khuổi Ky wooden window (vertical bars `cửa sổ song gỗ` or woven shutter).
 */
function buildRusticWindow(THREE, width, height, opts = {}) {
  const { shuttered = false, barCount = 5 } = opts;
  const g = new THREE.Group();
  const frameMat = makeMat(THREE, CB_PALETTE.timberDark, { roughness: 0.88 });
  const voidMat = makeMat(THREE, 0x1e1a16, { roughness: 0.95 });
  const slatMat = makeMat(THREE, 0x7a6244, { roughness: 0.86 });

  const back = new THREE.Mesh(new THREE.BoxGeometry(width - 0.10, height - 0.10, 0.06), voidMat);
  back.position.z = 0.01;
  g.add(back);

  const topB = new THREE.Mesh(new THREE.BoxGeometry(width + 0.08, 0.085, 0.15), frameMat);
  topB.position.set(0, height * 0.5, 0.04);
  const botB = topB.clone();
  botB.position.y = -height * 0.5;
  const leftB = new THREE.Mesh(new THREE.BoxGeometry(0.085, height, 0.15), frameMat);
  leftB.position.set(-width * 0.5, 0, 0.04);
  const rightB = leftB.clone();
  rightB.position.x = width * 0.5;
  g.add(topB, botB, leftB, rightB);

  if (shuttered) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, height - 0.14, 0.045), slatMat);
    panel.position.z = 0.045;
    g.add(panel);
    for (let s = 0; s < 8; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.028, height - 0.16, 0.06), frameMat);
      slat.position.set(lerp(-width * 0.40, width * 0.40, s / 7), 0, 0.055);
      g.add(slat);
    }
    for (const hy of [-height * 0.25, height * 0.25]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.14, 0.036, 0.062), frameMat);
      hBar.position.set(0, hy, 0.056);
      g.add(hBar);
    }
  } else {
    for (let b = 0; b < barCount; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, height - 0.12, 5), frameMat);
      bar.position.set(lerp(-width * 0.36, width * 0.36, b / Math.max(1, barCount - 1)), 0, 0.05);
      g.add(bar);
    }
    const midBar = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.042, 0.048), frameMat);
    midBar.position.set(0, 0, 0.055);
    g.add(midBar);
  }
  return g;
}

/**
 * Helper: hanging row of drying golden Cao Bằng corn cobs (`bắp ngô phơi`) under veranda eaves!
 */
function buildHangingCornRow(THREE, width = 3.2, count = 11, seed = 5501) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const poleMat = makeMat(THREE, CB_PALETTE.timberMid, { roughness: 0.86 });
  const cornGold = makeMat(THREE, 0xe8b236, { roughness: 0.70 });
  const cornDeep = makeMat(THREE, 0xcf8e24, { roughness: 0.74 });
  const huskMat = makeMat(THREE, 0xdfd0a0, { roughness: 0.86 });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, width + 0.3, 6), poleMat);
  pole.rotation.z = Math.PI / 2;
  g.add(pole);

  for (let i = 0; i < count; i++) {
    const cx = lerp(-width * 0.46, width * 0.46, i / Math.max(1, count - 1)) + (rand() - 0.5) * 0.05;
    const len = 0.42 + rand() * 0.15;
    const cobGroup = new THREE.Group();
    cobGroup.position.set(cx, -0.02, (rand() - 0.5) * 0.03);
    cobGroup.rotation.z = (rand() - 0.5) * 0.14;

    const husk = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.056, 0.15, 6), huskMat);
    husk.position.y = -0.085;
    const cob = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.026, len, 6), i % 2 === 0 ? cornGold : cornDeep);
    cob.position.y = -0.13 - len * 0.46;
    cob.castShadow = true;
    cobGroup.add(husk, cob);
    g.add(cobGroup);
  }
  return g;
}

/**
 * Helper: tactile curving foreground dry-stacked limestone wall (`hàng rào đá xếp`) along exact XZ spline!
 */
function buildCurvedStoneFence(THREE, pts, opts = {}) {
  const { height = 1.02, thickness = 0.72, courses = 4, seed = 5901 } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();

  const stoneColors = [
    0x656864,
    0x7e827c,
    0x9a9586,
    0xa9a69d,
    0x887d6b,
    0xb58d4d, // warm amber/iron-stained limestone accent (signature detail from 04.jpg!)
    0x555a55,
    0xc2a56e,
  ];
  const mossMat = makeMat(THREE, 0x486b33, { roughness: 0.90 });
  const coreMat = makeMat(THREE, 0x4c504b, { roughness: 0.95 });
  const stoneGeo = new THREE.DodecahedronGeometry(1.0, 0);

  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const totalLen = curve.getLength();
  const coreSteps = Math.max(10, Math.round(totalLen * 1.5));

  for (let i = 0; i < coreSteps; i++) {
    const p0 = curve.getPoint(i / coreSteps);
    const p1 = curve.getPoint((i + 1) / coreSteps);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const segLen = p0.distanceTo(p1);
    const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    const core = new THREE.Mesh(new THREE.BoxGeometry(thickness * 0.62, height * 0.76, segLen * 1.06), coreMat);
    core.position.set(mid.x, height * 0.38, mid.z);
    core.rotation.y = yaw;
    g.add(core);
  }

  const courseH = height / courses;
  for (let row = 0; row < courses; row++) {
    const yBase = (row + 0.46) * courseH;
    const stepLen = lerp(0.40, 0.32, row / Math.max(1, courses - 1));
    const count = Math.max(8, Math.round(totalLen / stepLen));
    for (let i = 0; i <= count; i++) {
      const u = clamp((i + (row % 2) * 0.40) / count, 0, 1);
      const pt = curve.getPoint(u);
      const tan = curve.getTangent(u);
      const yaw = Math.atan2(tan.x, tan.z);

      const rx = thickness * (0.48 + rand() * 0.16) * lerp(1.10, 0.80, row / courses);
      const ry = courseH * (0.60 + rand() * 0.22);
      const rz = stepLen * (0.65 + rand() * 0.24);

      const isMoss = row === courses - 1 && rand() > 0.78;
      const mat = isMoss
        ? mossMat
        : makeMat(THREE, stoneColors[Math.floor(rand() * stoneColors.length)], { roughness: 0.90 });

      const st = new THREE.Mesh(stoneGeo, mat);
      st.position.set(
        pt.x + (rand() - 0.5) * 0.08,
        yBase + (rand() - 0.5) * 0.04,
        pt.z + (rand() - 0.5) * 0.08
      );
      st.scale.set(rx, ry, rz);
      st.rotation.set((rand() - 0.5) * 0.28, yaw + (rand() - 0.5) * 0.48, (rand() - 0.5) * 0.24);
      st.castShadow = true;
      st.receiveShadow = true;
      g.add(st);
    }
  }
  return g;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = 'Scene05_NhaLangDaKhuoiKy';

  // ==================== 1. SUNLIT CURVING FLAGSTONE LANE (`FlagstoneLane`) ====================
  const laneGroup = new THREE.Group();
  laneGroup.name = 'FlagstoneLane';

  function laneCenterX(z) {
    if (z > 0.5) {
      const u = smoothstep(0.5, 16.0, z);
      return lerp(0.45, 3.65, u) + Math.sin(u * Math.PI) * 0.85;
    }
    const u = smoothstep(0.5, -7.5, z);
    return lerp(0.45, 4.85, u);
  }

  const groundRaw = new THREE.PlaneGeometry(60, 56, 54, 48);
  groundRaw.rotateX(-Math.PI / 2);
  const gPos = groundRaw.attributes.position;
  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const z = gPos.getZ(i);
    const lx = laneCenterX(z);
    const distLane = Math.abs(x - lx);
    const rearRise = smoothstep(-7.0, -26.0, z) * 4.5;
    const leftBank = smoothstep(-10.5, -24.0, x) * 1.8;
    const rightTerrace = x > lx + 2.5 && z > -2.0 ? -0.35 * smoothstep(2.5, 6.0, x - lx) : 0;
    const micro = (fbm2D(x * 0.24 + 3.1, z * 0.24 - 1.7, 501) - 0.5) * (distLane < 2.2 ? 0.05 : 0.22);
    gPos.setY(i, rearRise + leftBank + rightTerrace + micro);
  }

  const cRoadSun = new THREE.Color(0xd9b677);
  const cRoadOchre = new THREE.Color(0xc48b48);
  const cRoadStone = new THREE.Color(0x9e9786);
  const cGardenDark = new THREE.Color(0x274d24);
  const cGardenMid = new THREE.Color(0x3e6d2f);
  const cGardenLush = new THREE.Color(0x558a38);

  const groundGeo = colorGeometryFaces(THREE, groundRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const lx = laneCenterX(cz);
    const d = Math.abs(cx - lx);
    const n = fbm2D(cx * 0.34 + 1.4, cz * 0.34 - 2.6, 507);
    const laneHalfW = cz > 3 ? 2.45 : 2.55;
    const isCourtyard = cz > -4.5 && cz < 2.5 && cx > -6.5 && cx < 6.8;

    if (d < laneHalfW || isCourtyard) {
      const edgeMix = isCourtyard ? 0.18 : smoothstep(laneHalfW * 0.68, laneHalfW, d);
      outCol.copy(cRoadSun).lerp(cRoadStone, n * 0.48);
      if (cz > 6.5 && cx > lx - 0.6) outCol.lerp(cRoadOchre, smoothstep(6.5, 14.5, cz) * 0.62);
      outCol.lerp(cGardenMid, edgeMix * 0.32);
    } else {
      outCol.copy(cGardenDark).lerp(cGardenMid, clamp(n * 1.12, 0, 1));
      if (n > 0.58) outCol.lerp(cGardenLush, (n - 0.58) * 1.45);
    }
  });

  const groundMesh = new THREE.Mesh(groundGeo, makeVertexColorMat(THREE, { roughness: 0.92 }));
  groundMesh.receiveShadow = true;
  laneGroup.add(groundMesh);

  // Warm sunlit weathered irregular flagstone paving slabs (`đường lát đá hộc`)
  const slabRand = mulberry32(5111);
  const slabCols = [0xb3a588, 0xc7a875, 0x99958b, 0xc89a5a, 0x87837a];
  const slabGeo = new THREE.CylinderGeometry(1.0, 1.08, 0.08, 6);
  for (let i = 0; i < 82; i++) {
    const z = lerp(15.2, -2.5, i / 81) + (slabRand() - 0.5) * 0.45;
    const lx = laneCenterX(z);
    const ox = (slabRand() - 0.5) * 3.1;
    const sx = 0.30 + slabRand() * 0.38;
    const sz = 0.25 + slabRand() * 0.34;
    const mat = makeMat(THREE, slabCols[Math.floor(slabRand() * slabCols.length)], { roughness: 0.90 });
    const slab = new THREE.Mesh(slabGeo, mat);
    slab.position.set(lx + ox, 0.015 + (slabRand() - 0.5) * 0.02, z);
    slab.scale.set(sx, 1.0, sz);
    slab.rotation.y = slabRand() * Math.PI;
    slab.receiveShadow = true;
    laneGroup.add(slab);
  }
  root.add(laneGroup);

  // ==================== 2. CURVING DRY-STACKED LIMESTONE FENCES (`StoneFences`) ====================
  const fencesGroup = new THREE.Group();
  fencesGroup.name = 'StoneFences';

  // Signature dramatic sweeping foreground-left dry-stone rock wall (focal anchor matching 04.jpg!)
  const fgWall = buildCurvedStoneFence(
    THREE,
    [
      [-6.8, 14.5],
      [-3.5, 12.6],
      [-0.85, 10.6],
      [0.35, 8.2],
      [0.15, 5.4],
      [-0.75, 2.9],
      [-2.55, 1.2],
      [-4.85, 0.7],
    ],
    { height: 1.06, thickness: 0.76, courses: 4, seed: 5201 }
  );
  fencesGroup.add(fgWall);

  // Chunky warm-stained hero limestone boulders hugging the closest foreground bend!
  const fgBoulderSpecs = [
    [-1.45, 0.06, 11.45, 0.52, 0.36, 0.44, 0xba8d44],
    [-0.45, 0.24, 10.65, 0.44, 0.32, 0.38, 0x949690],
    [-2.55, 0.14, 12.15, 0.56, 0.38, 0.46, 0x6f736d],
    [0.25, 0.12, 9.15, 0.44, 0.30, 0.38, 0xb29e7e],
    [-3.75, 0.18, 12.95, 0.58, 0.40, 0.48, 0x5f645f],
    [0.32, 0.08, 6.85, 0.42, 0.28, 0.35, 0x8e897c],
  ];
  for (let i = 0; i < fgBoulderSpecs.length; i++) {
    const [bx, by, bz, rx, ry, rz, col] = fgBoulderSpecs[i];
    const b = buildBoulder(THREE, {
      radiusX: rx, radiusY: ry, radiusZ: rz, detail: 0,
      mossy: i % 3 === 0, baseColor: col, seed: 5250 + i * 17,
    });
    b.position.set(bx, by, bz);
    fencesGroup.add(b);
  }

  // Midground-right curved low limestone wall bordering the lane curve toward NeighborStoneHouse
  const midRightWall = buildCurvedStoneFence(
    THREE,
    [
      [1.85, 0.85],
      [3.65, 0.45],
      [5.55, -0.05],
      [7.45, -0.65],
    ],
    { height: 0.72, thickness: 0.52, courses: 3, seed: 5288 }
  );
  fencesGroup.add(midRightWall);

  // Low right-foreground terraced rock edge
  const rightCurb = buildStoneWall(THREE, {
    length: 7.4, height: 0.46, thickness: 0.44, courses: 2, mossy: true, seed: 5299,
  });
  rightCurb.position.set(6.45, -0.08, 7.6);
  rightCurb.rotation.y = -0.32;
  fencesGroup.add(rightCurb);
  root.add(fencesGroup);

  // ==================== 3. HERO ANCIENT TÀY STONE STILT HOUSE (`HeroStoneHouse`) ====================
  const heroHouse = new THREE.Group();
  heroHouse.name = 'HeroStoneHouse';
  heroHouse.position.set(-3.25, 0.0, -3.65);
  heroHouse.rotation.y = 0.20;
  heroHouse.scale.setScalar(0.90);

  const stoneCoreMat = makeMat(THREE, 0x70746e, { roughness: 0.92 });
  const stoneDarkMat = makeMat(THREE, 0x535854, { roughness: 0.94 });
  const timberDarkMat = makeMat(THREE, CB_PALETTE.timberDark, { roughness: 0.88 });
  const timberMidMat = makeMat(THREE, CB_PALETTE.timberMid, { roughness: 0.84 });
  const porchBackMat = makeMat(THREE, 0x3b332b, { roughness: 0.94 });

  const H_W = 10.6;
  const H_D = 5.2;
  const H_WALL = 4.35;

  const rearWall = new THREE.Mesh(new THREE.BoxGeometry(H_W, H_WALL, 0.55), stoneCoreMat);
  rearWall.position.set(0, H_WALL * 0.5, -H_D * 0.5 + 0.25);
  rearWall.castShadow = true;
  rearWall.receiveShadow = true;
  heroHouse.add(rearWall);

  for (const sx of [-1, 1]) {
    const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.55, H_WALL, H_D), stoneCoreMat);
    sideW.position.set(sx * (H_W * 0.5 - 0.25), H_WALL * 0.5, 0);
    sideW.castShadow = true;
    sideW.receiveShadow = true;
    heroHouse.add(sideW);
  }

  // RIGHT HALF FRONT FACADE (`x = -0.3..+5.3`): Authentic coursed limestone masonry + organic warm aged ochre plaster patches!
  const rightFacade = new THREE.Mesh(new THREE.BoxGeometry(5.6, H_WALL, 0.55), stoneCoreMat);
  rightFacade.position.set(2.5, H_WALL * 0.5, H_D * 0.5 - 0.25);
  rightFacade.castShadow = true;
  rightFacade.receiveShadow = true;
  heroHouse.add(rightFacade);

  // Coursed limestone blocks + weathered cream-ochre plaster patches STRICTLY clearing the door & all 3 windows!
  buildCoursedStoneFacade(THREE, heroHouse, {
    x0: -0.25,
    x1: 5.22,
    y0: 0.05,
    y1: H_WALL - 0.08,
    zFace: H_D * 0.5 + 0.01,
    facingSign: 1,
    rows: 13,
    exclusions: [
      { x0: 1.20, x1: 2.70, y0: 0.0, y1: 2.15 },  // Ground doorway
      { x0: -0.02, x1: 1.74, y0: 2.26, y1: 3.64 }, // Wide upper shuttered window
      { x0: 3.12, x1: 4.18, y0: 2.40, y1: 3.70 },  // Upper right barred window
      { x0: 3.12, x1: 4.18, y0: 0.60, y1: 1.66 },  // Lower right barred window
    ],
    plasterZones: [
      { cx: 0.95, cy: 1.15, rx: 1.05, ry: 0.95 },
      { cx: 2.75, cy: 2.15, rx: 1.15, ry: 1.05 },
      { cx: 4.45, cy: 1.75, rx: 0.95, ry: 1.35 },
      { cx: 4.55, cy: 3.35, rx: 0.80, ry: 0.70 },
    ],
    seed: 5301,
  });

  // Ground-floor double wooden plank doorway + stone surround (`x = 1.95`)
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 2.02, 0.16), stoneDarkMat);
  doorFrame.position.set(1.95, 1.01, H_D * 0.5 + 0.05);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.88, 0.12), timberMidMat);
  doorPanel.position.set(1.95, 0.96, H_D * 0.5 + 0.08);
  const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.88, 0.14), timberDarkMat);
  doorSeam.position.set(1.95, 0.96, H_D * 0.5 + 0.09);
  heroHouse.add(doorFrame, doorPanel, doorSeam);

  // Crisp unobstructed traditional windows!
  const winBigUpper = buildRusticWindow(THREE, 1.62, 1.24, { shuttered: true });
  winBigUpper.position.set(0.86, 2.95, H_D * 0.5 + 0.04);
  const winRightUpper = buildRusticWindow(THREE, 0.92, 1.15, { barCount: 4 });
  winRightUpper.position.set(3.65, 3.05, H_D * 0.5 + 0.04);
  const winRightLower = buildRusticWindow(THREE, 0.92, 0.92, { barCount: 4 });
  winRightLower.position.set(3.65, 1.12, H_D * 0.5 + 0.04);
  heroHouse.add(winBigUpper, winRightUpper, winRightLower);

  // LEFT HALF (`x = -5.3..-0.3`): Warm recessed timber stilt porch (`gầm sàn`) + upper wooden veranda + hanging corn cobs!
  const porchBackWall = new THREE.Mesh(new THREE.BoxGeometry(5.1, H_WALL, 0.35), porchBackMat);
  porchBackWall.position.set(-2.75, H_WALL * 0.5, H_D * 0.5 - 1.55);
  porchBackWall.receiveShadow = true;
  heroHouse.add(porchBackWall);

  // Ground-floor porch stone threshold & rustic timber door
  const porchFloor = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.16, 1.8), stoneCoreMat);
  porchFloor.position.set(-2.75, 0.08, H_D * 0.5 - 0.75);
  const porchDoor = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.85, 0.10), timberMidMat);
  porchDoor.position.set(-2.15, 1.02, H_D * 0.5 - 1.34);
  heroHouse.add(porchFloor, porchDoor);

  // Upper wooden stilt floor slab (`sàn gỗ`)
  const upperDeck = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.22, 1.75), timberMidMat);
  upperDeck.position.set(-2.72, 2.18, H_D * 0.5 - 0.72);
  upperDeck.castShadow = true;
  heroHouse.add(upperDeck);

  // Sturdy lower stone pillars & upper timber veranda posts
  for (const px of [-4.95, -3.25, -1.65, -0.35]) {
    const postLow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.18, 0.28), stoneCoreMat);
    postLow.position.set(px, 1.09, H_D * 0.5 - 0.14);
    postLow.castShadow = true;
    const postHigh = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.11, 2.15, 7), timberMidMat);
    postHigh.position.set(px, 3.28, H_D * 0.5 - 0.12);
    postHigh.castShadow = true;
    heroHouse.add(postLow, postHigh);
  }

  // Upper timber balustrade railing & veranda doorway
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.09, 0.10), makeMat(THREE, CB_PALETTE.timberWarm, { roughness: 0.84 }));
  railTop.position.set(-2.65, 3.02, H_D * 0.5 - 0.08);
  heroHouse.add(railTop);
  for (let b = 0; b < 14; b++) {
    const bal = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.78, 0.055), timberMidMat);
    bal.position.set(lerp(-4.8, -0.5, b / 13), 2.62, H_D * 0.5 - 0.08);
    heroHouse.add(bal);
  }
  const upperDoor = new THREE.Mesh(new THREE.BoxGeometry(1.08, 1.78, 0.10), makeMat(THREE, CB_PALETTE.timberWarm, { roughness: 0.85 }));
  upperDoor.position.set(-2.45, 3.12, H_D * 0.5 - 1.32);
  heroHouse.add(upperDoor);

  // SIGNATURE ROW OF 11 HANGING GOLDEN CORN COBS (`bắp ngô phơi`) under veranda eaves!
  const cornRow = buildHangingCornRow(THREE, 3.35, 11, 5340);
  cornRow.position.set(-2.15, 3.96, H_D * 0.5 + 0.08);
  heroHouse.add(cornRow);

  // LEFT FOREGROUND CHUNKY STONE TERRACE BASTION (`tường đá hộc bậc thềm`, matching left block of 04.jpg!)
  const bastion = new THREE.Group();
  bastion.position.set(-6.05, 0, 1.50);
  const bastBody = new THREE.Mesh(new THREE.BoxGeometry(3.35, 2.38, 3.20), stoneDarkMat);
  bastBody.position.y = 1.19;
  bastBody.castShadow = true;
  bastBody.receiveShadow = true;
  bastion.add(bastBody);
  buildCoursedStoneFacade(THREE, bastion, {
    x0: -1.62, x1: 1.62, y0: 0.08, y1: 2.30, zFace: 1.60,
    facingSign: 1, rows: 8,
    exclusions: [
      { x0: -0.90, x1: -0.60, y0: 1.28, y1: 1.82 },
      { x0: -0.10, x1: 0.20, y0: 1.28, y1: 1.82 },
      { x0: 0.70, x1: 1.00, y0: 1.28, y1: 1.82 },
    ],
    seed: 5360,
  });
  for (const vx of [-0.75, 0.05, 0.85]) {
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.14), porchBackMat);
    slit.position.set(vx, 1.55, 1.60);
    bastion.add(slit);
  }
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.24, 0.28), stoneCoreMat);
  parapet.position.set(0, 2.46, 1.50);
  bastion.add(parapet);
  const bastShrub = buildShrubCluster(THREE, { count: 4, radius: 0.62, scale: 0.88, seed: 5372 });
  bastShrub.position.set(0.95, 2.38, 1.05);
  bastion.add(bastShrub);
  heroHouse.add(bastion);

  // HERO CURVED WEATHERED TERRACOTTA YIN-YANG CLAY TILE ROOF (`buildYinYangRoof`)!
  const heroRoof = buildYinYangRoof(THREE, H_W + 0.5, H_D + 0.35, 2.15, {
    eaveOverhang: 0.72,
    eaveFlare: 0.22,
    ribSpacing: 0.24,
    includeGables: true,
    gableColor: 0x676b66,
    weathered: 0.65,
    seed: 5380,
  });
  heroRoof.position.set(0, H_WALL - 0.05, 0);
  heroHouse.add(heroRoof);
  root.add(heroHouse);

  // ==================== 4. NEIGHBORING STONE HOUSE RIGHT-BACK (`NeighborStoneHouse`) ====================
  // Framed cleanly on the right third of the composition (stone gable + 2 windows + yin-yang roof + red drying clothes!)
  const neighborHouse = new THREE.Group();
  neighborHouse.name = 'NeighborStoneHouse';
  neighborHouse.position.set(6.05, 0.22, -6.55);
  neighborHouse.rotation.y = -0.32;
  neighborHouse.scale.setScalar(0.88);

  const N_W = 5.4; // Front gable width facing camera (+Z)!
  const N_D = 6.8; // Length receding back along -Z
  const N_H = 3.55;
  const nBody = new THREE.Mesh(new THREE.BoxGeometry(N_W, N_H, N_D), stoneCoreMat);
  nBody.position.y = N_H * 0.5;
  nBody.castShadow = true;
  nBody.receiveShadow = true;
  neighborHouse.add(nBody);

  // Front stone gable triangle cleanly facing camera (+Z)!
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-N_W * 0.5, 0);
  gableShape.lineTo(N_W * 0.5, 0);
  gableShape.lineTo(0, 1.65);
  gableShape.closePath();
  const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.36, bevelEnabled: false });
  const nGable = new THREE.Mesh(gableGeo, stoneCoreMat);
  nGable.position.set(0, N_H - 0.02, N_D * 0.5 - 0.36);
  neighborHouse.add(nGable);

  // Coursed limestone blocks on front gable wall clearing both dark wooden windows!
  buildCoursedStoneFacade(THREE, neighborHouse, {
    x0: -N_W * 0.48,
    x1: N_W * 0.48,
    y0: 0.08,
    y1: N_H - 0.08,
    zFace: N_D * 0.5 + 0.01,
    facingSign: 1,
    rows: 10,
    exclusions: [
      { x0: -1.55, x1: -0.45, y0: 1.55, y1: 2.75 },
      { x0: 0.45, x1: 1.55, y0: 1.55, y1: 2.75 },
    ],
    seed: 5401,
  });
  for (const wx of [-1.0, 1.0]) {
    const nw = buildRusticWindow(THREE, 0.86, 1.02, { barCount: 3 });
    nw.position.set(wx, 2.15, N_D * 0.5 + 0.04);
    neighborHouse.add(nw);
  }
  // Vertical central stone/timber gable spine post (authentic detail on neighbor gable in 04.jpg!)
  const gablePost = new THREE.Mesh(new THREE.BoxGeometry(0.18, N_H + 1.55, 0.14), timberDarkMat);
  gablePost.position.set(0, (N_H + 1.55) * 0.5, N_D * 0.5 + 0.06);
  neighborHouse.add(gablePost);

  // Pitched yin-yang roof rotated 90° so gable faces camera (+Z) cleanly!
  const nRoof = buildYinYangRoof(THREE, N_D + 0.4, N_W + 0.3, 1.72, {
    eaveOverhang: 0.54,
    eaveFlare: 0.18,
    ribSpacing: 0.26,
    includeGables: false,
    weathered: 0.72,
    seed: 5420,
  });
  nRoof.rotation.y = Math.PI / 2;
  nRoof.position.set(0, N_H - 0.04, 0);
  neighborHouse.add(nRoof);
  root.add(neighborHouse);

  // Rustic village bamboo drying rail w/ colorful red/indigo/ochre folk cloth swatches right beside the lane!
  const railGroup = new THREE.Group();
  railGroup.position.set(3.45, 0.05, -2.05);
  railGroup.rotation.y = 0.22;
  const railPole = buildBambooPole(THREE, { height: 2.8, radius: 0.028, dry: true, seed: 5441 });
  railPole.rotation.z = Math.PI / 2;
  railPole.position.set(1.4, 1.38, 0);
  railGroup.add(railPole);
  for (const px of [-1.25, 1.25]) {
    const leg = buildBambooPole(THREE, { height: 1.5, radius: 0.026, dry: true, seed: 5444 });
    leg.position.set(px, 0, 0);
    railGroup.add(leg);
  }
  const clothCols = [0x1c2230, 0xd9262c, 0xe83b28, 0xe0a22e];
  for (let c = 0; c < clothCols.length; c++) {
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.54, 0.05),
      makeMat(THREE, clothCols[c], { roughness: 0.78 })
    );
    cloth.position.set(-0.75 + c * 0.52, 1.08, 0);
    cloth.rotation.x = 0.08;
    railGroup.add(cloth);
  }
  root.add(railGroup);

  // ==================== 5. VILLAGE FOLIAGE, BANANA PALMS & BAMBOO (`VillageFoliage`) ====================
  const foliageGroup = new THREE.Group();
  foliageGroup.name = 'VillageFoliage';

  // Iconic bright sunlit emerald tree nestled right between HeroStoneHouse & NeighborStoneHouse!
  const midTree = buildTree(THREE, {
    scale: 1.95, trunkHeight: 1.75, crownSpread: 1.08,
    foliageColors: [0x35782d, 0x4e9634, 0x6cb03e], seed: 5501,
  });
  midTree.position.set(2.05, 0.35, -5.65);
  foliageGroup.add(midTree);

  // Sunlit banana palm (`cây chuối rừng`) & garden shrubs framing foreground/midground-right (exact 04.jpg right anchor!)
  const rightBanana = buildBananaPalm(THREE, { scale: 1.38, height: 2.35, fronds: 8, seed: 5510 });
  rightBanana.position.set(6.85, 0.05, -0.35);
  foliageGroup.add(rightBanana);

  const rightBanana2 = buildBananaPalm(THREE, { scale: 0.98, height: 1.9, fronds: 7, seed: 5516 });
  rightBanana2.position.set(8.45, 0.10, 1.45);
  foliageGroup.add(rightBanana2);

  for (const [sx, sz, sc, seed] of [
    [6.15, 0.85, 1.18, 5521],
    [7.65, 2.85, 1.25, 5526],
    [5.25, -1.65, 0.95, 5531],
    [9.25, -3.55, 1.45, 5536],
  ]) {
    const sh = buildShrubCluster(THREE, { count: 6, radius: 0.85, scale: sc, seed });
    sh.position.set(sx, 0.0, sz);
    foliageGroup.add(sh);
  }

  // Lush low herb/vegetable garden nestled cleanly BEHIND the curving foreground-left stone wall!
  for (const [gx, gz, sc, seed] of [
    [-4.6, 10.6, 0.92, 5541],
    [-2.8, 9.0, 0.84, 5546],
    [-5.4, 7.6, 0.96, 5551],
    [-2.6, 6.2, 0.80, 5556],
    [-4.8, 4.6, 0.92, 5561],
    [-6.6, 8.6, 1.05, 5566],
    [-3.1, 3.8, 0.78, 5568],
  ]) {
    const sh = buildShrubCluster(THREE, {
      count: 6, radius: 0.78, scale: sc, seed,
      colors: [0x265423, 0x38742a, 0x4e8c33, 0x6aa33e],
    });
    sh.position.set(gx, 0.0, gz);
    foliageGroup.add(sh);
  }

  // Far-left shady jungle grove & tall wild banana palms framing left border (matching 04.jpg!)
  const leftBanana = buildBananaPalm(THREE, { scale: 1.65, height: 2.9, fronds: 8, seed: 5571 });
  leftBanana.position.set(-9.6, 0.25, 4.2);
  foliageGroup.add(leftBanana);

  for (const [tx, tz, sc, seed] of [
    [-11.2, 7.2, 2.15, 5580],
    [-12.4, 1.8, 2.35, 5586],
    [-11.0, -4.8, 2.25, 5592],
    [11.4, -4.8, 2.15, 5598],
  ]) {
    const tr = buildTree(THREE, { scale: sc, trunkHeight: 1.9, crownSpread: 1.2, seed });
    tr.position.set(tx, 0.1, tz);
    foliageGroup.add(tr);
  }

  // Warm sunlit yellow-green bamboo crest glowing right above the upper-left roof (signature sunlight pop in 04.jpg!)
  for (let b = 0; b < 7; b++) {
    const pole = buildBambooPole(THREE, {
      height: 6.4 + (b % 3) * 1.0,
      radius: 0.055,
      bend: 0.16 + (b % 2) * 0.06,
      color: 0x6b9e38,
      seed: 5610 + b * 7,
    });
    pole.position.set(-8.0 + b * 0.42, 0.3, -7.8 - (b % 2) * 0.5);
    pole.rotation.y = b * 0.85;
    foliageGroup.add(pole);
  }
  const sunlitCrest = buildTree(THREE, {
    scale: 2.05, trunkHeight: 2.2, crownSpread: 1.30,
    foliageColors: [0x6ca334, 0x8cc23c, 0xa8cf48], seed: 5650,
  });
  sunlitCrest.position.set(-8.6, 0.85, -8.8);
  foliageGroup.add(sunlitCrest);
  root.add(foliageGroup);

  // ==================== 6. FULL-HORIZON TOWERING KARST CLIFF SLOPE (`RearKarstSlope`) ====================
  // Pushed slightly deeper with higher facet detail + misty blue-green cliff strata covering the ENTIRE upper backdrop!
  const rearKarst = buildKarstRange(
    THREE,
    [
      { x: -24.0, y: -0.5, z: -28.0, radiusX: 20, radiusZ: 15, height: 32, radialSegs: 30, ringSegs: 16, bellExponent: 1.32, cliffExposure: 0.34, hazeAmount: 0.24, tuftCount: 18, seed: 5701 },
      { x: -6.5, y: -0.5, z: -30.0, radiusX: 21, radiusZ: 15, height: 35, radialSegs: 32, ringSegs: 16, bellExponent: 1.36, cliffExposure: 0.42, hazeAmount: 0.28, tuftCount: 20, seed: 5719 },
      { x: 11.5, y: -0.5, z: -29.0, radiusX: 20, radiusZ: 15, height: 33, radialSegs: 30, ringSegs: 16, bellExponent: 1.34, cliffExposure: 0.38, hazeAmount: 0.26, tuftCount: 18, seed: 5737 },
      { x: 26.5, y: -0.5, z: -28.0, radiusX: 19, radiusZ: 15, height: 30, radialSegs: 28, ringSegs: 15, bellExponent: 1.35, cliffExposure: 0.32, hazeAmount: 0.25, tuftCount: 16, seed: 5755 },
      // Higher misty blue-green karst summits sealing top sky cleanly behind the valley
      { x: -14.0, y: -0.5, z: -46.0, radiusX: 28, radiusZ: 18, height: 46, bellExponent: 1.40, cliffExposure: 0.30, hazeAmount: 0.42, canopyTufts: false, seed: 5773 },
      { x: 6.5, y: -0.5, z: -48.0, radiusX: 30, radiusZ: 18, height: 48, bellExponent: 1.42, cliffExposure: 0.32, hazeAmount: 0.44, canopyTufts: false, seed: 5791 },
    ],
    { name: 'RearKarstSlope', hazeColor: 0x3b6a94 }
  );
  root.add(rearKarst);

  return root;
}
