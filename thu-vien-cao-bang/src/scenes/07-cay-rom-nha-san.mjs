/**
 * Scene 07 — Cây Rơm Nhà Sàn Nhỏ Chóp Nhọn — Hoàng Hôn Bồng Sơn (Cao Bằng)
 * Reusable stage for "Anh Bán Mắm" (Cảnh Hoàng Hôn).
 *
 * 100% pure sculptural flat-shaded / vertex-colored low-poly geometry:
 *   - ZERO images, ZERO bitmaps, ZERO textures (`images === 0, textures === 0`)
 *   - Iconic receding diagonal row of 6 Cao Bằng stilt-platform haystacks (`Haystack_01`..`Haystack_06`)
 *     bathed in warm golden-hour raking side-light alongside a glistening village brook, rustic woven
 *     bamboo fencing, golden backlit trees, and rounded Cao Bằng karst domes!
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
  buildShrubCluster,
  buildBoulder,
  buildYinYangRoof,
} from '../cb-geo.mjs';

export const meta = {
  id: '07-cay-rom-nha-san',
  title: 'Cây Rơm Nhà Sàn Hoàng Hôn Bồng Sơn',
  refPhoto: fileURLToPath(
    new URL('../../../dulichcaobang-assets/photos/03-album-xu-so-than-tien/25-anh-dep-bong-son-ha-cuong-2.jpg', import.meta.url)
  ),
  refFit: 'cover',
  aspect: [1024, 680],
  camera: {
    pos: [10.2, 2.55, 17.8],
    target: [-2.8, 3.35, -0.8],
    fov: 40,
    near: 0.2,
    far: 550,
  },
  lighting: {
    skyTop: '#1163cf',
    skyHorizon: '#a6cceb',
    skyBottom: '#8c6430',
    fogColor: '#d9c6a3',
    fogNear: 64,
    fogFar: 260,
    // Low golden-hour sun raking from far-left-front so EVERY haystack bell, grass lane & tree blazes warm gold!
    sunPos: [-62, 16, 18],
    sunColor: '#ffba52',
    sunIntensity: 3.25,
    fillPos: [30, 24, 22],
    fillColor: '#6ca4eb',
    fillIntensity: 0.76,
    hemiSky: '#8bc0f5',
    hemiGround: '#ab742c',
    hemiIntensity: 1.04,
    exposure: 1.07,
    shadowExtent: 46,
    sunDisc: { color: '#ffd478' },
  },
};

/**
 * Build one iconic Cao Bằng elevated stilt-platform haystack ("cây rơm nhà sàn nhỏ chóp nhọn"):
 *   - 4 slender rustic wooden stilt legs (`~1.76m` tall) + horizontal bearers + overhanging rough stick deck
 *   - Plump bell/teardrop layered golden-amber straw mound with shaggy low-poly ridge ribs
 *   - Exposed slender vertical stick neck rising cleanly into a tied-straw pointed topknot tuft ("chỏm rơm nhọn")
 */
function buildStiltHaystack(THREE, opts = {}) {
  const {
    name = 'Haystack_01',
    legHeight = 1.76,
    moundRadius = 1.62,
    moundHeight = 3.22,
    neckExpose = 0.34,
    finialLen = 1.08,
    scale = 1.0,
    seed = 710,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = name;

  const poleDarkMat = makeMat(THREE, 0x624224, { roughness: 0.90 });
  const poleWarmMat = makeMat(THREE, 0x875c32, { roughness: 0.88 });
  const stickPaleMat = makeMat(THREE, 0xb08248, { roughness: 0.86 });
  const tieMat = makeMat(THREE, 0x3b2a1d, { roughness: 0.94 });
  const capPotMat = makeMat(THREE, 0x4f6b7e, { roughness: 0.74 });

  // 1. 4 slender slightly weathered wooden stilt legs + central vertical pole
  const legSpread = moundRadius * 0.66;
  const legOffsets = [
    [-legSpread, -legSpread * 0.92],
    [legSpread, -legSpread * 0.90],
    [-legSpread * 0.95, legSpread * 0.92],
    [legSpread * 0.96, legSpread * 0.90],
  ];

  for (let i = 0; i < legOffsets.length; i++) {
    const [lx, lz] = legOffsets[i];
    const h = legHeight + 0.12;
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.072, h, 6),
      i % 2 === 0 ? poleWarmMat : poleDarkMat
    );
    leg.position.set(lx, h * 0.5 - 0.06, lz);
    leg.rotation.z = (rand() - 0.5) * 0.065;
    leg.rotation.x = (rand() - 0.5) * 0.065;
    leg.castShadow = true;
    leg.receiveShadow = true;
    g.add(leg);
  }

  // Slender central pole extending from ground cleanly up through the mound apex & exposed neck into topknot!
  const totalPoleH = legHeight + moundHeight + neckExpose + finialLen * 0.96;
  const centerPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.068, totalPoleH, 6),
    poleWarmMat
  );
  centerPole.position.set(0, totalPoleH * 0.5 - 0.06, 0);
  centerPole.rotation.z = (rand() - 0.5) * 0.028;
  centerPole.castShadow = true;
  g.add(centerPole);

  // 2. Rustic overhanging slatted wooden deck ("sàn gỗ nhỏ")
  const deckY = legHeight;
  const deckSpan = moundRadius * 2.38;
  for (const dir of [-1, 1]) {
    const bearer = new THREE.Mesh(
      new THREE.CylinderGeometry(0.052, 0.058, deckSpan * 0.96, 6),
      poleWarmMat
    );
    bearer.rotation.z = Math.PI / 2;
    bearer.position.set(0, deckY - 0.04, dir * legSpread * 0.90);
    bearer.castShadow = true;
    g.add(bearer);
  }

  for (let s = 0; s < 11; s++) {
    const u = s / 10;
    const sx = lerp(-moundRadius * 1.06, moundRadius * 1.06, u);
    const len = deckSpan * (0.90 + rand() * 0.18);
    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.042, len, 5),
      s % 3 === 0 ? stickPaleMat : poleWarmMat
    );
    stick.rotation.x = Math.PI / 2;
    stick.rotation.z = (rand() - 0.5) * 0.055;
    stick.position.set(sx, deckY + 0.035, (rand() - 0.5) * 0.12);
    stick.castShadow = true;
    g.add(stick);
  }
  for (let b = 0; b < 5; b++) {
    const bz = lerp(-moundRadius * 0.85, moundRadius * 0.85, b / 4);
    const twig = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.036, deckSpan * (0.96 + rand() * 0.16), 5),
      stickPaleMat
    );
    twig.rotation.z = Math.PI / 2;
    twig.rotation.y = (rand() - 0.5) * 0.08;
    twig.position.set((rand() - 0.5) * 0.16, deckY + 0.085, bz);
    g.add(twig);
  }

  // 3. Plump bell/teardrop golden-amber layered straw mound (rich sunset contrast!)
  const radSegs = 22;
  const heightSegs = 14;
  const verts = [];
  const idxs = [];

  for (let yi = 0; yi <= heightSegs; yi++) {
    const v = yi / heightSegs;
    let rProfile;
    if (v < 0.14) {
      rProfile = lerp(0.96, 1.05, smoothstep(0, 0.14, v));
    } else if (v < 0.45) {
      rProfile = lerp(1.05, 0.90, smoothstep(0.14, 0.45, v));
    } else {
      const t = (v - 0.45) / 0.55;
      rProfile = lerp(0.90, 0.055, Math.pow(t, 1.22));
    }

    const thatchStep = Math.sin(v * Math.PI * 13) * 0.034 * (1.0 - v * 0.55);
    const y = deckY + 0.06 + v * moundHeight;

    for (let xi = 0; xi < radSegs; xi++) {
      const theta = (xi / radSegs) * Math.PI * 2;
      const ridge = Math.sin(theta * 11 + v * 3.4 + seed) * 0.052 + Math.cos(theta * 16 - seed * 0.5) * 0.028;
      const n3 = (fbm3D(Math.cos(theta) * 2.4, v * 4.2, Math.sin(theta) * 2.4, seed + 41) - 0.5) * 0.14;
      const rr = Math.max(0.05, moundRadius * (rProfile + thatchStep + (ridge + n3) * (1.0 - v * 0.52)));
      verts.push(Math.cos(theta) * rr, y, Math.sin(theta) * rr);
    }
  }

  for (let yi = 0; yi < heightSegs; yi++) {
    const rowA = yi * radSegs;
    const rowB = (yi + 1) * radSegs;
    for (let xi = 0; xi < radSegs; xi++) {
      const next = (xi + 1) % radSegs;
      const a = rowA + xi;
      const b = rowA + next;
      const c = rowB + xi;
      const d = rowB + next;
      idxs.push(a, d, b);
      idxs.push(a, c, d);
    }
  }

  const botCenterIdx = verts.length / 3;
  verts.push(0, deckY + 0.02, 0);
  for (let xi = 0; xi < radSegs; xi++) {
    const next = (xi + 1) % radSegs;
    idxs.push(botCenterIdx, xi, next);
  }

  const rawMound = new THREE.BufferGeometry();
  rawMound.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  rawMound.setIndex(idxs);

  // Rich glowing golden-amber sunset straw palette (sunlight raking from left-front!)
  const cStrawSun = new THREE.Color(0xf6bd4e);
  const cStrawGold = new THREE.Color(0xdc932b);
  const cStrawMid = new THREE.Color(0xb26d1e);
  const cStrawDeep = new THREE.Color(0x7c4816);

  const coloredMound = colorGeometryFaces(THREE, rawMound, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const hNorm = clamp((cy - deckY) / Math.max(0.1, moundHeight), 0, 1);
    const n = fbm3D(cx * 2.4, cy * 3.0, cz * 2.4, seed + 77);
    const sunFace = clamp(-nx * 0.72 + nz * 0.35 + ny * 0.32 + 0.30, 0, 1);

    if (n < 0.32) {
      outCol.copy(cStrawDeep).lerp(cStrawMid, n / 0.32);
    } else if (n < 0.68) {
      outCol.copy(cStrawMid).lerp(cStrawGold, (n - 0.32) / 0.36);
    } else {
      outCol.copy(cStrawGold).lerp(cStrawSun, (n - 0.68) / 0.32);
    }

    // Golden sunset rim glow on sunlit left-front flank + warm toasted shadow on underside
    outCol.lerp(cStrawSun, sunFace * 0.34);
    if (hNorm < 0.12 || ny < -0.25) outCol.lerp(cStrawDeep, 0.44);
    if (hNorm > 0.75) outCol.lerp(cStrawGold, 0.22);
  });

  const moundMesh = new THREE.Mesh(coloredMound, makeVertexColorMat(THREE, { roughness: 0.90 }));
  moundMesh.castShadow = true;
  moundMesh.receiveShadow = true;
  g.add(moundMesh);

  // Shaggy hanging straw skirt tufts along lower overhang edge
  const tuftMatA = makeMat(THREE, 0xdd962e, { roughness: 0.90 });
  const tuftMatB = makeMat(THREE, 0xa8651b, { roughness: 0.92 });
  const tuftGeo = new THREE.CylinderGeometry(0.045, 0.11, 0.34, 5);
  for (let t = 0; t < 16; t++) {
    const ang = (t / 16) * Math.PI * 2 + (rand() - 0.5) * 0.16;
    const rad = moundRadius * (0.95 + rand() * 0.08);
    const tuft = new THREE.Mesh(tuftGeo, t % 2 === 0 ? tuftMatA : tuftMatB);
    tuft.position.set(Math.cos(ang) * rad, deckY + 0.14, Math.sin(ang) * rad);
    tuft.rotation.z = (rand() - 0.5) * 0.24;
    tuft.rotation.x = (rand() - 0.5) * 0.24;
    tuft.scale.set(0.85 + rand() * 0.35, 0.8 + rand() * 0.45, 0.85 + rand() * 0.35);
    g.add(tuft);
  }

  // 4. Signature Exposed Slender Pole Neck + Shaggy Tied-Straw Topknot Finial ("chỏm rơm nhọn")!
  const finialBaseY = deckY + moundHeight + neckExpose;
  const sheafMatBright = makeMat(THREE, 0xe8a436, { roughness: 0.88 });
  const sheafMatMid = makeMat(THREE, 0xba7520, { roughness: 0.92 });

  // Sculpted 3-tier shaggy drooping straw sheaf (organic bundle, NOT a plain cone!)
  const sheafLower = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.23, finialLen * 0.52, 8), sheafMatBright);
  sheafLower.position.set(0, finialBaseY + finialLen * 0.26, 0);
  sheafLower.castShadow = true;
  const sheafUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.13, finialLen * 0.50, 8), sheafMatMid);
  sheafUpper.position.set(0, finialBaseY + finialLen * 0.70, 0);
  sheafUpper.castShadow = true;
  g.add(sheafLower, sheafUpper);

  // 5 projecting straw tuft blades ringing the base of the topknot sheaf
  for (let f = 0; f < 5; f++) {
    const a = (f / 5) * Math.PI * 2 + seed;
    const fr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.075, finialLen * 0.42, 5), f % 2 === 0 ? sheafMatBright : sheafMatMid);
    fr.position.set(Math.cos(a) * 0.12, finialBaseY + finialLen * 0.16, Math.sin(a) * 0.12);
    fr.rotation.z = -Math.cos(a) * 0.22;
    fr.rotation.x = Math.sin(a) * 0.22;
    g.add(fr);
  }

  const cordRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.020, 5, 10), tieMat);
  cordRing.rotation.x = Math.PI / 2;
  cordRing.position.set(0, finialBaseY + finialLen * 0.78, 0);
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.082, 0.14, 7), capPotMat);
  topCap.position.set(0, finialBaseY + finialLen + 0.02, 0);
  g.add(cordRing, topCap);

  // Small tied straw collar at mound apex
  const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.22, 7), tuftMatB);
  neckCollar.position.set(0, deckY + moundHeight + 0.06, 0);
  g.add(neckCollar);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Build rustic woven Cao Bằng bamboo bank fence along [x, z] waypoints.
 */
function buildWovenBambooFence(THREE, points, opts = {}) {
  const { height = 0.85, stakeSpacing = 0.56, seed = 740, name = 'bambooFenceSeg' } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = name;

  const stakeMat = makeMat(THREE, 0x734d25, { roughness: 0.90 });
  const railMat = makeMat(THREE, 0xaa7c3e, { roughness: 0.86 });
  const railDarkMat = makeMat(THREE, 0x845a2a, { roughness: 0.90 });

  for (let i = 0; i < points.length - 1; i++) {
    const [x0, z0] = points[i];
    const [x1, z1] = points[i + 1];
    const dx = x1 - x0;
    const dz = z1 - z0;
    const segLen = Math.hypot(dx, dz);
    if (segLen < 0.05) continue;
    const yaw = Math.atan2(dx, dz);

    const stakes = Math.max(2, Math.round(segLen / stakeSpacing));
    for (let s = 0; s <= stakes; s++) {
      if (i > 0 && s === 0) continue;
      const u = s / stakes;
      const sh = height * (0.84 + rand() * 0.34);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.032, sh, 5), stakeMat);
      st.position.set(lerp(x0, x1, u), sh * 0.5 - 0.10, lerp(z0, z1, u));
      st.rotation.z = (rand() - 0.5) * 0.22;
      st.rotation.x = (rand() - 0.5) * 0.18;
      st.castShadow = true;
      g.add(st);
    }

    for (let r = 0; r < 5; r++) {
      const ry = height * (0.14 + r * 0.18);
      const rail = new THREE.Mesh(
        new THREE.CylinderGeometry(0.017, 0.020, segLen * 1.04, 5),
        r % 2 === 0 ? railMat : railDarkMat
      );
      rail.position.set((x0 + x1) * 0.5, ry + (rand() - 0.5) * 0.035, (z0 + z1) * 0.5);
      rail.rotation.order = 'YXZ';
      rail.rotation.y = yaw;
      rail.rotation.x = Math.PI / 2;
      g.add(rail);
    }
  }
  return g;
}

/**
 * Build slender low-poly golden dry grass blade cluster (replaces clunky boulders on meadow!).
 */
function buildGrassTuft(THREE, opts = {}) {
  const { scale = 1.0, seed = 770, colors = [0xdc982a, 0xbc7c20, 0x8e6b22] } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const bladeGeo = new THREE.CylinderGeometry(0.014, 0.046, 0.44, 4);

  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + rand() * 0.5;
    const h = 0.72 + rand() * 0.65;
    const bl = new THREE.Mesh(bladeGeo, makeMat(THREE, colors[i % colors.length], { roughness: 0.90 }));
    bl.position.set(Math.cos(ang) * 0.08, 0.16 * h, Math.sin(ang) * 0.08);
    bl.scale.set(1.0, h, 0.65);
    bl.rotation.z = -Math.cos(ang) * (0.28 + rand() * 0.24);
    bl.rotation.x = Math.sin(ang) * (0.28 + rand() * 0.24);
    g.add(bl);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Build sculpted lacy low-poly backlit sunset cloud ribbon (wide & wispy, zero round marshmallows!).
 */
function buildSunsetCloudRibbon(THREE, opts = {}) {
  const { width = 46, height = 2.8, depth = 7, color = 0xf8e2ce, seed = 821, opacity = 0.68 } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const mat = makeMat(THREE, color, {
    roughness: 0.98,
    metalness: 0.0,
    transparent: true,
    opacity,
    emissive: color,
    emissiveIntensity: 0.22,
  });
  const geo = new THREE.IcosahedronGeometry(1.0, 1);

  for (let i = 0; i < 12; i++) {
    const u = i / 11;
    const env = Math.sin(u * Math.PI) * 0.75 + 0.25;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(
      lerp(-width * 0.5, width * 0.5, u),
      (rand() - 0.45) * height * 0.45 + u * height * 0.85,
      (rand() - 0.5) * depth * 0.4
    );
    m.scale.set(
      (width / 8.5) * (0.85 + rand() * 0.6) * env,
      height * (0.20 + rand() * 0.16) * env,
      depth * (0.32 + rand() * 0.25) * env
    );
    m.rotation.y = rand() * Math.PI;
    g.add(m);
  }
  return g;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = '07-cay-rom-nha-san';

  // ==================== 1. MEADOW PATH & GOLDEN SUNSET TERRAIN (`MeadowPath`) ====================
  const meadowGroup = new THREE.Group();
  meadowGroup.name = 'MeadowPath';

  // Stream centerline running right along the bottom-left edge of the frame (`x ≈ 2.2, z ≈ 12.8` -> `(-18, 0.5)`!)
  function streamCenterZ(x) {
    return 11.4 + 0.58 * x + Math.sin(x * 0.15) * 0.65;
  }

  const rawGround = new THREE.PlaneGeometry(140, 128, 68, 60);
  rawGround.rotateX(-Math.PI / 2);
  const gPos = rawGround.attributes.position;

  for (let i = 0; i < gPos.count; i++) {
    const x = gPos.getX(i);
    const z = gPos.getZ(i);
    const sz = streamCenterZ(x);
    const dStream = z - sz;

    let y = 0.0;
    if (x < 6.0 && Math.abs(dStream) < 3.1) {
      const trough = smoothstep(3.1, 0.75, Math.abs(dStream));
      y -= trough * 0.60;
    }

    const nGrass = (fbm2D(x * 0.15 + 3.1, z * 0.15 - 1.7, 701) - 0.5) * 0.28;
    y += nGrass * smoothstep(2.0, 4.5, Math.abs(dStream));

    const backRise = smoothstep(-5.5, -20.0, z - x * 0.42) * 1.65;
    y += backRise;

    // Level the golden diagonal haystack & walking lane neatly (`y ≈ 0.0`)
    const laneZ = 3.2 + 0.44 * x;
    const flatten = smoothstep(4.4, 1.5, Math.abs(z - laneZ));
    y = lerp(y, 0.0, flatten * 0.92);

    gPos.setY(i, y);
  }

  const cGrassBright = new THREE.Color(0xdca030);
  const cGrassGold = new THREE.Color(0xbc8224);
  const cGrassOlive = new THREE.Color(0x7c7b24);
  const cGrassDeep = new THREE.Color(0x525d1d);
  const cEarthWarm = new THREE.Color(0x9a6526);
  const cStreamBed = new THREE.Color(0x4b4232);

  const groundGeo = colorGeometryFaces(THREE, rawGround, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const sz = streamCenterZ(cx);
    const dStream = Math.abs(cz - sz);
    const n = fbm2D(cx * 0.22 + 7.2, cz * 0.22 - 4.1, 709);

    if (cx < 6.0 && dStream < 2.0) {
      outCol.copy(cStreamBed).lerp(cEarthWarm, smoothstep(1.1, 2.0, dStream));
      return;
    }

    const laneZ = 3.2 + 0.44 * cx;
    const pathMask = smoothstep(5.8, 1.0, Math.abs(cz - laneZ));

    if (n < 0.32) outCol.copy(cGrassDeep).lerp(cGrassOlive, n / 0.32);
    else if (n < 0.68) outCol.copy(cGrassOlive).lerp(cGrassGold, (n - 0.32) / 0.36);
    else outCol.copy(cGrassGold).lerp(cGrassBright, (n - 0.68) / 0.32);

    outCol.lerp(cGrassBright, pathMask * (0.42 + n * 0.32));
    if (dStream < 3.4 && cx < 6.0) outCol.lerp(cEarthWarm, smoothstep(3.4, 2.0, dStream) * 0.42);
  });

  const groundMesh = new THREE.Mesh(groundGeo, makeVertexColorMat(THREE, { roughness: 0.94 }));
  groundMesh.receiveShadow = true;
  meadowGroup.add(groundMesh);

  // Slender golden dry-grass blade clusters dotting the foreground bank & meadow edges (NO floating boulders!)
  const randGrass = mulberry32(719);
  for (let i = 0; i < 58; i++) {
    const gx = lerp(-16.0, 10.5, randGrass());
    const gz = lerp(-1.5, 13.8, randGrass());
    if (Math.abs(gz - streamCenterZ(gx)) < 2.15) continue;
    // Keep the walking lane right in front of the haystacks cleanly open for "Anh Bán Mắm"
    const walkLaneZ = 4.6 + 0.44 * gx;
    if (Math.abs(gz - walkLaneZ) < 1.25) continue;
    const tuft = buildGrassTuft(THREE, {
      scale: 0.72 + randGrass() * 0.75,
      seed: 720 + i,
    });
    tuft.position.set(gx, -0.02, gz);
    meadowGroup.add(tuft);
  }
  root.add(meadowGroup);

  // ==================== 2. VILLAGE STREAM (BOTTOM-LEFT GLISTENING SUNSET BROOK) ====================
  const streamGroup = new THREE.Group();
  streamGroup.name = 'VillageStream';

  const sSegsL = 36;
  const sSegsW = 6;
  const sVerts = [];
  const sIdxs = [];
  const halfStreamW = 1.95;

  for (let li = 0; li <= sSegsL; li++) {
    const u = li / sSegsL;
    const x = lerp(5.4, -36.0, u);
    const cz = streamCenterZ(x);
    const w = halfStreamW * lerp(1.16, 0.68, u);
    for (let wi = 0; wi <= sSegsW; wi++) {
      const v = wi / sSegsW;
      const z = cz + (v - 0.5) * 2 * w;
      const ripple = (fbm2D(x * 1.1, z * 1.1, 731) - 0.5) * 0.026;
      sVerts.push(x, -0.22 + ripple, z);
    }
  }
  const strideW = sSegsW + 1;
  for (let li = 0; li < sSegsL; li++) {
    for (let wi = 0; wi < sSegsW; wi++) {
      const a = li * strideW + wi;
      const b = a + 1;
      const c = (li + 1) * strideW + wi;
      const d = c + 1;
      sIdxs.push(a, c, b);
      sIdxs.push(b, c, d);
    }
  }

  const rawStream = new THREE.BufferGeometry();
  rawStream.setAttribute('position', new THREE.Float32BufferAttribute(sVerts, 3));
  rawStream.setIndex(sIdxs);

  const cWaterSky = new THREE.Color(0x95b8d2);
  const cWaterSilver = new THREE.Color(0xebd8b8);
  const cWaterGold = new THREE.Color(0xefc074);
  const cWaterShade = new THREE.Color(0x637887);

  const streamGeo = colorGeometryFaces(THREE, rawStream, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const u = clamp((5.4 - cx) / 41.4, 0, 1);
    const glint = fbm2D(cx * 0.48, cz * 0.48, 737);
    outCol.copy(cWaterShade).lerp(cWaterSky, smoothstep(0.18, 0.72, glint));
    if (glint > 0.52) outCol.lerp(cWaterSilver, smoothstep(0.52, 0.88, glint) * 0.65);
    outCol.lerp(cWaterGold, clamp(u * 0.58 + smoothstep(0.62, 0.94, glint) * 0.34, 0, 0.88));
  });

  const streamMesh = new THREE.Mesh(
    streamGeo,
    makeVertexColorMat(THREE, { roughness: 0.12, metalness: 0.28, side: THREE.DoubleSide })
  );
  streamMesh.receiveShadow = true;
  streamGroup.add(streamMesh);

  for (let p = 0; p < 8; p++) {
    const px = lerp(2.2, -16, p / 7);
    const pz = streamCenterZ(px) - 1.85;
    const b = buildBoulder(THREE, {
      radiusX: 0.18 + (p % 3) * 0.06,
      radiusY: 0.10,
      radiusZ: 0.16,
      detail: 0,
      mossy: true,
      seed: 750 + p,
    });
    b.position.set(px, -0.18, pz);
    streamGroup.add(b);
  }
  root.add(streamGroup);

  // ==================== 3. RUSTIC WOVEN BAMBOO BANK FENCING (`BambooFence`) ====================
  const fenceGroup = new THREE.Group();
  fenceGroup.name = 'BambooFence';

  // Left-bank woven bamboo fence clearly visible in bottom-left corner right beside the glistening brook!
  const leftBankPts = [];
  for (let i = 0; i <= 7; i++) {
    const fx = lerp(3.4, -14.0, i / 7);
    leftBankPts.push([fx, streamCenterZ(fx) + 1.48]);
  }
  fenceGroup.add(
    buildWovenBambooFence(THREE, leftBankPts, {
      height: 0.96,
      stakeSpacing: 0.48,
      seed: 741,
      name: 'foregroundStreamFence',
    })
  );

  // Low rustic bamboo garden fence behind the row of haystacks
  const backFencePts = [
    [11.2, 2.2],
    [4.4, -0.3],
    [-2.5, -3.1],
    [-9.8, -6.0],
    [-17.5, -9.0],
  ];
  fenceGroup.add(
    buildWovenBambooFence(THREE, backFencePts, {
      height: 0.72,
      stakeSpacing: 0.80,
      seed: 749,
      name: 'backGardenFence',
    })
  );
  root.add(fenceGroup);

  // ==================== 4. ROW OF 6 STILT-PLATFORM HAYSTACKS (`Haystack_01`..`Haystack_06`) ====================
  const haystackSpecs = [
    { name: 'Haystack_01', x: 5.2, z: 4.8, scale: 1.04, moundRadius: 1.66, moundHeight: 3.16, finialLen: 1.06, seed: 761 },
    { name: 'Haystack_02', x: -0.5, z: 2.3, scale: 0.99, moundRadius: 1.52, moundHeight: 3.12, finialLen: 1.02, seed: 762 },
    { name: 'Haystack_03', x: -5.6, z: 0.0, scale: 0.94, moundRadius: 1.45, moundHeight: 3.06, finialLen: 0.98, seed: 763 },
    { name: 'Haystack_04', x: -9.6, z: -1.8, scale: 0.91, moundRadius: 1.40, moundHeight: 3.00, finialLen: 0.95, seed: 764 },
    { name: 'Haystack_05', x: -13.4, z: -3.5, scale: 0.88, moundRadius: 1.36, moundHeight: 2.92, finialLen: 0.92, seed: 765 },
    { name: 'Haystack_06', x: -17.2, z: -5.2, scale: 0.84, moundRadius: 1.32, moundHeight: 2.84, finialLen: 0.88, seed: 766 },
  ];

  for (const hs of haystackSpecs) {
    const stack = buildStiltHaystack(THREE, hs);
    stack.position.set(hs.x, 0, hs.z);
    stack.rotation.y = (hs.seed % 7) * 0.45;
    root.add(stack);
  }

  // ==================== 5. GOLDEN BACKLIT DECIDUOUS TREES + DISTANT STILT HOUSE (`SunsetTrees`) ====================
  const treesGroup = new THREE.Group();
  treesGroup.name = 'SunsetTrees';

  const sunsetFoliageA = [0xc28a26, 0xdfa234, 0x8d7622, 0x616c22];
  const sunsetFoliageB = [0x9f7420, 0xc98f28, 0x56641e, 0x7a7422];

  const treeSpecs = [
    // Luminous golden deciduous grove framing the exact gap between Haystack_01 and Haystack_02!
    { x: 1.6, y: 0.25, z: -2.9, scale: 2.05, trunkHeight: 2.1, crownSpread: 1.25, foliage: sunsetFoliageA, seed: 781 },
    { x: 3.8, y: 0.20, z: -2.0, scale: 1.85, trunkHeight: 1.9, crownSpread: 1.15, foliage: sunsetFoliageB, seed: 782 },
    { x: -1.4, y: 0.30, z: -4.6, scale: 1.80, trunkHeight: 1.8, crownSpread: 1.12, foliage: sunsetFoliageA, seed: 783 },
    { x: 8.6, y: 0.15, z: -1.2, scale: 1.65, trunkHeight: 1.7, crownSpread: 1.15, foliage: sunsetFoliageB, seed: 784 },
    { x: -12.5, y: 0.25, z: -9.8, scale: 1.40, trunkHeight: 1.5, crownSpread: 1.05, foliage: sunsetFoliageB, seed: 786 },
    { x: -22.5, y: 0.15, z: -9.2, scale: 1.35, trunkHeight: 1.4, crownSpread: 1.05, foliage: sunsetFoliageA, seed: 787 },
    { x: -27.5, y: 0.10, z: -7.5, scale: 1.25, trunkHeight: 1.3, crownSpread: 1.00, foliage: sunsetFoliageB, seed: 788 },
  ];

  for (const t of treeSpecs) {
    const tr = buildTree(THREE, {
      scale: t.scale,
      trunkHeight: t.trunkHeight,
      crownSpread: t.crownSpread,
      foliageColors: t.foliage,
      trunkColor: 0x5c3f22,
      seed: t.seed,
    });
    tr.position.set(t.x, t.y, t.z);
    treesGroup.add(tr);
  }

  for (let s = 0; s < 14; s++) {
    const u = s / 13;
    const sx = lerp(11.5, -24.0, u);
    const sz = lerp(0.5, -10.5, u) - 1.2;
    const sh = buildShrubCluster(THREE, {
      count: 5,
      radius: 1.05,
      scale: 0.88 + (s % 3) * 0.22,
      colors: [0x586620, 0x867c24, 0xb58828, 0x45561c],
      seed: 790 + s,
    });
    sh.position.set(sx, 0.12, sz);
    treesGroup.add(sh);
  }

  // Traditional wooden stilt house tucked quietly in the trees on the far right-back
  const farHouse = new THREE.Group();
  farHouse.name = 'distantStiltHouse';
  const hWall = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 2.2, 3.0),
    makeMat(THREE, 0x735030, { roughness: 0.88 })
  );
  hWall.position.y = 2.0;
  const hRoof = buildYinYangRoof(THREE, 4.6, 3.2, 1.35, { eaveOverhang: 0.45, seed: 799 });
  hRoof.position.y = 3.05;
  farHouse.add(hWall, hRoof);
  farHouse.position.set(9.8, 0.3, -9.8);
  farHouse.rotation.y = -0.45;
  farHouse.scale.setScalar(0.80);
  treesGroup.add(farHouse);

  root.add(treesGroup);

  // ==================== 6. ROUNDED CAO BẰNG KARST HORIZON & WISPY SUNSET CLOUDS (`KarstHorizon`) ====================
  const horizonGroup = new THREE.Group();
  horizonGroup.name = 'KarstHorizon';

  // 1) Bold sunlit rounded karst dome framing cleanly BEHIND THE RIGHT SHOULDER of Haystack_01 (+75% screen right!)
  const peakRight = buildKarstDome(THREE, {
    name: 'karstPeakRight',
    radiusX: 14.5,
    radiusZ: 12.5,
    height: 22.5,
    bellExponent: 1.56,
    ridgeStrength: 0.24,
    cliffExposure: 0.20,
    hazeAmount: 0.08,
    hazeColor: 0x8ea8b0,
    canopyTufts: true,
    tuftCount: 16,
    tuftScale: 0.65,
    seed: 811,
  });
  peakRight.position.set(1.2, -0.5, -26.5);
  horizonGroup.add(peakRight);

  const peakRightFlank = buildKarstDome(THREE, {
    name: 'karstPeakRightFlank',
    radiusX: 16.5,
    radiusZ: 13.0,
    height: 15.5,
    bellExponent: 1.42,
    cliffExposure: 0.16,
    hazeAmount: 0.14,
    hazeColor: 0x99b0b5,
    canopyTufts: true,
    tuftCount: 12,
    tuftScale: 0.58,
    seed: 812,
  });
  peakRightFlank.position.set(11.5, -0.5, -24.5);
  horizonGroup.add(peakRightFlank);

  // 2) Mid-left sunlit rounded karst dome peeking cleanly between Haystack_02 and Haystack_03!
  const peakCenterLeft = buildKarstDome(THREE, {
    name: 'karstPeakMidLeft',
    radiusX: 11.0,
    radiusZ: 10.0,
    height: 16.5,
    bellExponent: 1.56,
    cliffExposure: 0.22,
    hazeAmount: 0.22,
    hazeColor: 0xc2b99b,
    canopyTufts: true,
    tuftCount: 10,
    tuftScale: 0.56,
    seed: 813,
  });
  peakCenterLeft.position.set(-19.5, -0.5, -31.0);
  horizonGroup.add(peakCenterLeft);

  // 3) Low hazy distant Cao Bằng sunset domes on the far-left horizon behind Haystack_06!
  const peakFarLeftA = buildKarstDome(THREE, {
    name: 'karstPeakFarLeftA',
    radiusX: 13.5,
    radiusZ: 11.5,
    height: 11.2,
    bellExponent: 1.44,
    cliffExposure: 0.14,
    hazeAmount: 0.42,
    hazeColor: 0xdcc59e,
    canopyTufts: false,
    seed: 814,
  });
  peakFarLeftA.position.set(-40.0, -0.5, -24.0);

  const peakFarLeftB = buildKarstDome(THREE, {
    name: 'karstPeakFarLeftB',
    radiusX: 16.5,
    radiusZ: 13.0,
    height: 9.2,
    bellExponent: 1.38,
    cliffExposure: 0.12,
    hazeAmount: 0.54,
    hazeColor: 0xe6cfa4,
    canopyTufts: false,
    seed: 815,
  });
  peakFarLeftB.position.set(-50.0, -0.5, -18.0);
  horizonGroup.add(peakFarLeftA, peakFarLeftB);

  // Soft wispy sunlit sunset clouds strictly on the LEFT sky (leaving upper-right cobalt sky pure blue!)
  const cloudA = buildSunsetCloudRibbon(THREE, {
    width: 34,
    height: 2.8,
    depth: 7,
    color: 0xf7e7dc,
    opacity: 0.36,
    seed: 821,
  });
  cloudA.position.set(-34.0, 21.5, -36.0);
  cloudA.rotation.y = 0.55;

  const cloudB = buildSunsetCloudRibbon(THREE, {
    width: 28,
    height: 2.2,
    depth: 6,
    color: 0xfbe2c8,
    opacity: 0.32,
    seed: 822,
  });
  cloudB.position.set(-44.0, 15.5, -28.0);
  cloudB.rotation.y = 0.48;
  horizonGroup.add(cloudA, cloudB);

  root.add(horizonGroup);

  return root;
}
