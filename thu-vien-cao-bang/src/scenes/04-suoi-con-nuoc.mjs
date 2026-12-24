/**
 * Scene 04 — SUỐI & CỌN NƯỚC SÔNG QUÂY SƠN (Giant Bamboo Waterwheels — Reusable "Suối" for "Anh Bán Mắm")
 *
 * Pure zero-texture flat-shaded / vertex-colored PBR low-poly 3D scene (`images === 0, textures === 0`).
 * Modeled directly from `06-diem-du-lich/con-nuoc-tren-dong-song-quay-son-01.jpg` (+ `02..05.jpg`):
 *   - Rhythmic receding diagonal row of 5 GIANT open-lattice bamboo waterwheels (`WaterWheel_01`..`05`, 5.4–6.5m tall!)
 *     with each wheel's local origin centered strictly at its axle hub so `"Anh Bán Mắm"` can spin `wheel.rotation.z`!
 *   - Dense gossamer Cao Bằng tangential criss-crossing radial bamboo spokes (`20` pairs/side),
 *     double bamboo outer hoops, woven flat bamboo paddle vanes, angled hollow bamboo scoop tubes (`ống nứa`),
 *     sturdy diagonal A-frame bamboo tripod frames (`WheelFrames`), and elevated split-bamboo aqueduct trough (`BambooAqueduct`)
 *     with sculpted glistening water splash ribbons pouring off the upper scoop tubes!
 *   - Translucent sparkling emerald-jade to sunlit olive-ochre Quây Sơn stream (`QuaySonStream`), layered foreground
 *     pebble shoal, mossy river cobbles & lush riverside bamboo/reeds (`RiverCobbles`), and clean rounded Cao Bằng
 *     karst domes receding into misty sky (`FarKarstBackdrop`)!
 */
import {
  mulberry32,
  clamp,
  lerp,
  smoothstep,
  fbm2D,
  CB_PALETTE,
  makeMat,
  makeVertexColorMat,
  colorGeometryFaces,
  buildKarstDome,
  buildWaterPlane,
  buildBoulder,
  buildBambooPole,
  buildShrubCluster,
  buildTree,
} from '../cb-geo.mjs';

export const meta = {
  id: '04-suoi-con-nuoc',
  title: 'Suối Cọn Nước Sông Quây Sơn',
  refPhoto: 'C:/Users/Admin/Desktop/xuong anivideo/dulichcaobang-assets/photos/06-diem-du-lich/con-nuoc-tren-dong-song-quay-son-01.jpg',
  aspect: [1024, 680],
  camera: {
    pos: [-3.6, 2.05, 13.6],
    target: [1.2, 2.52, -2.6],
    fov: 44,
    near: 0.25,
    far: 320,
  },
  lighting: {
    skyTop: '#8cc2eb',
    skyHorizon: '#edf6fc',
    skyBottom: '#658852',
    fogColor: '#e2eff8',
    fogNear: 46,
    fogFar: 185,
    sunPos: [26, 46, 36],
    sunColor: '#fff6e2',
    sunIntensity: 2.35,
    fillPos: [-32, 22, 20],
    fillColor: '#b8ddf7',
    fillIntensity: 0.85,
    hemiSky: '#d8eefc',
    hemiGround: '#56723e',
    hemiIntensity: 1.22,
    exposure: 1.08,
    shadowExtent: 46,
  },
};

function makePoleBetween(THREE, pA, pB, rA, rB, mat, radialSegs = 5) {
  const dir = new THREE.Vector3().subVectors(pB, pA);
  const len = dir.length();
  if (len < 1e-4) return null;
  const geo = new THREE.CylinderGeometry(Math.max(0.01, rB), Math.max(0.01, rA), len, radialSegs);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pA).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Build ONE hero Cao Bằng giant open-lattice bamboo waterwheel (`cọn nước tre`).
 * Local origin `(0, 0, 0)` sits STRICTLY at the axle hub center (`wheel.rotation.z` spins cleanly!).
 */
function buildBambooWaterwheel(THREE, opts = {}) {
  const {
    name = 'WaterWheel',
    radius = 3.05,
    wheelWidth = 0.78,
    spokeCount = 20,
    seed = 401,
  } = opts;

  const rand = mulberry32(seed);
  const wheel = new THREE.Group();
  wheel.name = name;

  const bambooDarkMat = makeMat(THREE, 0x312c1f, { roughness: 0.86 });
  const bambooWeatheredMat = makeMat(THREE, 0x4f4832, { roughness: 0.80 });
  const bambooOliveMat = makeMat(THREE, 0x475931, { roughness: 0.78 });
  const bambooDryMat = makeMat(THREE, 0xaa9252, { roughness: 0.72 });
  const tubeMat = makeMat(THREE, 0x908049, { roughness: 0.70 });
  const lashingMat = makeMat(THREE, 0x201c15, { roughness: 0.90 });

  const halfW = wheelWidth * 0.5;

  // 1. Sturdy dark weathered wooden axle shaft running along local Z
  const axle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, wheelWidth + 0.88, 7),
    bambooDarkMat
  );
  axle.rotation.x = Math.PI / 2;
  axle.castShadow = true;
  wheel.add(axle);

  for (const sz of [-halfW * 0.76, halfW * 0.76]) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.034, 5, 10), lashingMat);
    collar.position.z = sz;
    wheel.add(collar);
  }

  // 2. Concentric double outer bamboo hoops + mid brace hoop on BOTH wheel faces
  for (const sz of [-halfW, halfW]) {
    const outerHoop = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.042, 5, 28), bambooDarkMat);
    outerHoop.position.z = sz;
    const innerRimHoop = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, 0.032, 5, 24), bambooWeatheredMat);
    innerRimHoop.position.z = sz;
    const midBraceHoop = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.55, 0.022, 5, 20), bambooOliveMat);
    midBraceHoop.position.z = sz * 0.92;
    wheel.add(outerHoop, innerRimHoop, midBraceHoop);
  }

  // 3. Dense tangential criss-crossing radial bamboo spokes (`20` pairs/side -> signature Cao Bằng gossamer web eye!)
  const chordOffsetR = radius * 0.14;
  const pStart = new THREE.Vector3();
  const pEnd = new THREE.Vector3();

  for (let sideIdx = 0; sideIdx < 2; sideIdx++) {
    const zRim = sideIdx === 0 ? -halfW : halfW;
    const zHub = sideIdx === 0 ? -halfW * 0.70 : halfW * 0.70;
    for (let i = 0; i < spokeCount; i++) {
      const ang = (i / spokeCount) * Math.PI * 2 + sideIdx * 0.05;
      const tangentDir = i % 2 === 0 ? 1 : -1;
      const hubAng = ang + tangentDir * 1.24;

      pStart.set(Math.cos(hubAng) * chordOffsetR, Math.sin(hubAng) * chordOffsetR, zHub);
      pEnd.set(Math.cos(ang) * (radius + 0.05), Math.sin(ang) * (radius + 0.05), zRim);

      const sMat = i % 3 === 0 ? bambooOliveMat : i % 2 === 0 ? bambooWeatheredMat : bambooDarkMat;
      const spoke = makePoleBetween(THREE, pStart, pEnd, 0.019, 0.015, sMat, 4);
      if (spoke) wheel.add(spoke);
    }
  }

  // 4. Woven flat bamboo paddle vanes (`cánh quạt`) + angled hollow bamboo scoop tubes (`ống nứa múc nước`)
  const paddleGeo = new THREE.BoxGeometry(0.42, 0.024, wheelWidth + 0.05);
  const paddleRibGeo = new THREE.CylinderGeometry(0.016, 0.016, wheelWidth + 0.12, 4);
  const scoopGeo = new THREE.CylinderGeometry(0.052, 0.058, 0.68, 6);
  const scoopHollowGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.07, 6);
  const darkHollowMat = makeMat(THREE, 0x1b1912, { roughness: 0.94 });

  for (let i = 0; i < spokeCount; i++) {
    const ang = (i / spokeCount) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);

    const pRadius = radius * 0.93;
    const vane = new THREE.Mesh(paddleGeo, i % 2 === 0 ? bambooDryMat : bambooWeatheredMat);
    vane.position.set(cosA * pRadius, sinA * pRadius, 0);
    vane.rotation.z = ang + 0.12;
    vane.castShadow = true;
    wheel.add(vane);

    const rung = new THREE.Mesh(paddleRibGeo, bambooDarkMat);
    rung.rotation.x = Math.PI / 2;
    rung.position.set(cosA * radius, sinA * radius, 0);
    wheel.add(rung);

    const tRadius = radius * 0.96;
    const tubeGroup = new THREE.Group();
    tubeGroup.position.set(cosA * tRadius, sinA * tRadius, (i % 2 === 0 ? 1 : -1) * (halfW + 0.07));
    tubeGroup.rotation.z = ang + Math.PI * 0.5 + 0.56;
    tubeGroup.rotation.x = (i % 2 === 0 ? 1 : -1) * 0.14;
    const tube = new THREE.Mesh(scoopGeo, i % 3 === 0 ? bambooDryMat : tubeMat);
    tube.castShadow = true;
    const mouth = new THREE.Mesh(scoopHollowGeo, darkHollowMat);
    mouth.position.y = 0.32;
    tubeGroup.add(tube, mouth);
    wheel.add(tubeGroup);
  }

  wheel.rotation.z = rand() * Math.PI * 2;
  return wheel;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = '04-suoi-con-nuoc';

  const rand = mulberry32(40404);

  // ==================== 1. FIVE GIANT BAMBOO WATERWHEELS (`WaterWheel_01`..`WaterWheel_05`) ====================
  // Spaced across the full width on a graceful receding riverside line (matching `con-nuoc-01.jpg`'s majestic rhythm!)
  const wheelSpecs = [
    { name: 'WaterWheel_01', x: -7.8, z: 4.4, radius: 3.30, width: 0.80, yaw: 0.28, seed: 4101 },
    { name: 'WaterWheel_02', x: -3.1, z: 1.6, radius: 3.05, width: 0.78, yaw: 0.26, seed: 4102 },
    { name: 'WaterWheel_03', x: 1.5, z: -1.1, radius: 2.92, width: 0.76, yaw: 0.25, seed: 4103 },
    { name: 'WaterWheel_04', x: 6.1, z: -3.7, radius: 2.82, width: 0.75, yaw: 0.24, seed: 4104 },
    { name: 'WaterWheel_05', x: 10.6, z: -6.3, radius: 2.74, width: 0.74, yaw: 0.23, seed: 4105 },
  ];

  const wheelFrames = new THREE.Group();
  wheelFrames.name = 'WheelFrames';

  const aqueductGroup = new THREE.Group();
  aqueductGroup.name = 'BambooAqueduct';

  const frameWoodMat = makeMat(THREE, 0x453b27, { roughness: 0.86 });
  const frameBambooMat = makeMat(THREE, 0x675e3c, { roughness: 0.80 });
  const troughMat = makeMat(THREE, 0x9c8852, { roughness: 0.74 });
  const troughInnerMat = makeMat(THREE, 0x457360, { roughness: 0.40 });
  const splashMat = makeMat(THREE, 0xdff5f0, { roughness: 0.35, transparent: true, opacity: 0.72 });

  const aqueductPosts = [];

  for (let i = 0; i < wheelSpecs.length; i++) {
    const sp = wheelSpecs[i];
    const axleY = sp.radius - 0.38;

    const wheel = buildBambooWaterwheel(THREE, {
      name: sp.name,
      radius: sp.radius,
      wheelWidth: sp.width,
      spokeCount: 20,
      seed: sp.seed,
    });
    wheel.position.set(sp.x, axleY, sp.z);
    wheel.rotation.y = sp.yaw;
    root.add(wheel);

    // Sturdy diagonal A-frame bamboo tripod supports on BOTH front & back of every axle!
    const sinY = Math.sin(sp.yaw);
    const cosY = Math.cos(sp.yaw);
    for (const side of [-1, 1]) {
      const distOut = sp.width * 0.5 + 0.32;
      const topPt = new THREE.Vector3(sp.x + sinY * side * distOut, axleY + 0.26, sp.z + cosY * side * distOut);

      const leg1Foot = new THREE.Vector3(
        topPt.x - cosY * 1.25 + sinY * side * 0.52,
        -0.35,
        topPt.z + sinY * 1.25 + cosY * side * 0.52
      );
      const leg2Foot = new THREE.Vector3(
        topPt.x + cosY * 1.25 + sinY * side * 0.52,
        -0.35,
        topPt.z - sinY * 1.25 + cosY * side * 0.52
      );
      const p1 = makePoleBetween(THREE, leg1Foot, topPt, 0.082, 0.064, frameWoodMat, 6);
      const p2 = makePoleBetween(THREE, leg2Foot, topPt, 0.082, 0.064, frameWoodMat, 6);
      if (p1) wheelFrames.add(p1);
      if (p2) wheelFrames.add(p2);

      if (side === 1) {
        const braceFoot = new THREE.Vector3(
          topPt.x + sinY * 1.75 - cosY * 0.36,
          -0.35,
          topPt.z + cosY * 1.75 + sinY * 0.36
        );
        const brace = makePoleBetween(THREE, braceFoot, topPt, 0.075, 0.056, frameBambooMat, 6);
        if (brace) wheelFrames.add(brace);
      }

      const barL = new THREE.Vector3(topPt.x - cosY * 0.62, axleY - 0.14, topPt.z + sinY * 0.62);
      const barR = new THREE.Vector3(topPt.x + cosY * 0.62, axleY - 0.14, topPt.z - sinY * 0.62);
      const bar = makePoleBetween(THREE, barL, barR, 0.052, 0.052, frameBambooMat, 5);
      if (bar) wheelFrames.add(bar);
    }

    // Horizontal linking bamboo beam tying neighboring wheel frames together along the row
    if (i > 0) {
      const prev = wheelSpecs[i - 1];
      const prevY = prev.radius - 0.38;
      const linkA = new THREE.Vector3(prev.x + Math.sin(prev.yaw) * 0.72, prevY - 0.08, prev.z + Math.cos(prev.yaw) * 0.72);
      const linkB = new THREE.Vector3(sp.x + sinY * 0.72, axleY - 0.08, sp.z + cosY * 0.72);
      const link = makePoleBetween(THREE, linkA, linkB, 0.055, 0.055, frameBambooMat, 5);
      if (link) wheelFrames.add(link);
    }

    // Elevated overhead bamboo aqueduct catch point right near upper back rim of each wheel!
    const aqY = axleY + sp.radius * 0.72;
    const aqPt = new THREE.Vector3(sp.x - sinY * 1.05, aqY, sp.z - cosY * 1.05);
    aqueductPosts.push({ pt: aqPt, sp });

    const stiltFootA = new THREE.Vector3(aqPt.x - 0.42, -0.35, aqPt.z - 0.52);
    const stiltFootB = new THREE.Vector3(aqPt.x + 0.42, -0.35, aqPt.z - 0.24);
    const stA = makePoleBetween(THREE, stiltFootA, aqPt.clone().add(new THREE.Vector3(0, 0.34, 0)), 0.050, 0.036, frameBambooMat, 5);
    const stB = makePoleBetween(THREE, stiltFootB, aqPt.clone().add(new THREE.Vector3(0, 0.34, 0)), 0.050, 0.036, frameBambooMat, 5);
    if (stA) aqueductGroup.add(stA);
    if (stB) aqueductGroup.add(stB);

    const catchTrough = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.16, 0.30), troughMat);
    catchTrough.position.set(sp.x - sinY * 0.68, aqY + 0.05, sp.z - cosY * 0.68);
    catchTrough.rotation.y = sp.yaw;
    aqueductGroup.add(catchTrough);

    // Glistening faceted water jets pouring from upper rim into catch trough + lively bottom paddle splashes!
    const pourJet = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.072, 0.58, 5), splashMat);
    pourJet.position.set(sp.x - sinY * 0.48, aqY + 0.30, sp.z - cosY * 0.48);
    pourJet.rotation.z = 0.22;
    aqueductGroup.add(pourJet);

    for (let f = 0; f < 5; f++) {
      const foam = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14 + (f % 3) * 0.06, 0), splashMat);
      foam.scale.set(1.25, 0.42 + (f === 2 ? 0.55 : 0), 1.1);
      foam.position.set(
        sp.x + (f - 2) * 0.44,
        0.07 + (f === 2 ? 0.10 : 0),
        sp.z + 0.42 + (f % 2) * 0.36
      );
      aqueductGroup.add(foam);
    }
  }

  // Continuous elevated split-bamboo aqueduct trough (`máng tre`) spanning all 5 wheels + extending cleanly right!
  for (let i = 0; i < aqueductPosts.length - 1; i++) {
    const a = aqueductPosts[i].pt;
    const b = aqueductPosts[i + 1].pt;
    const outerPipe = makePoleBetween(THREE, a, b, 0.125, 0.120, troughMat, 6);
    const waterStrip = makePoleBetween(
      THREE,
      a.clone().add(new THREE.Vector3(0, 0.075, 0)),
      b.clone().add(new THREE.Vector3(0, 0.075, 0)),
      0.066,
      0.062,
      troughInnerMat,
      5
    );
    if (outerPipe) aqueductGroup.add(outerPipe);
    if (waterStrip) aqueductGroup.add(waterStrip);
  }
  const lastAq = aqueductPosts[aqueductPosts.length - 1].pt;
  const aqExt = new THREE.Vector3(lastAq.x + 5.8, lastAq.y - 0.35, lastAq.z - 2.6);
  const extPipe = makePoleBetween(THREE, lastAq, aqExt, 0.12, 0.11, troughMat, 6);
  const extStilt = makePoleBetween(THREE, new THREE.Vector3(aqExt.x, -0.35, aqExt.z), aqExt.clone().add(new THREE.Vector3(0, 0.25, 0)), 0.05, 0.038, frameBambooMat, 5);
  if (extPipe) aqueductGroup.add(extPipe);
  if (extStilt) aqueductGroup.add(extStilt);

  // Low rustic woven bamboo stake revetment & catwalk rail hugging the stream bank edge (just like `con-nuoc-01.jpg`!)
  for (let i = 0; i < 44; i++) {
    const u = i / 43;
    const sx = lerp(-10.5, 16.5, u) + (rand() - 0.5) * 0.22;
    const sz = lerp(4.6, -9.2, u) + 1.48 + (rand() - 0.5) * 0.24;
    const stake = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.034, 0.62 + rand() * 0.28, 5),
      i % 2 === 0 ? frameWoodMat : frameBambooMat
    );
    stake.position.set(sx, 0.24, sz);
    stake.rotation.z = (rand() - 0.5) * 0.10;
    wheelFrames.add(stake);
  }
  const railA = new THREE.Vector3(-10.2, 0.44, 6.0);
  const railB = new THREE.Vector3(16.2, 0.44, -7.8);
  const bankRail = makePoleBetween(THREE, railA, railB, 0.045, 0.045, frameBambooMat, 5);
  if (bankRail) wheelFrames.add(bankRail);

  root.add(wheelFrames);
  root.add(aqueductGroup);

  // ==================== 2. SPARKLING EMERALD-OLIVE QUÂY SƠN STREAM (`QuaySonStream`) ====================
  const streamGroup = new THREE.Group();
  streamGroup.name = 'QuaySonStream';

  // Contoured riverbed rising smoothly into lush grassy riverbank behind the wheels AND extending right!
  const bedGeo = new THREE.PlaneGeometry(78, 54, 34, 26);
  bedGeo.rotateX(-Math.PI / 2);
  const bPos = bedGeo.attributes.position;
  for (let i = 0; i < bPos.count; i++) {
    const bx = bPos.getX(i) + 2.0;
    const bz = bPos.getZ(i) - 1.0;
    const ripple = (fbm2D(bx * 0.20, bz * 0.20, 431) - 0.5) * 0.32;
    const lineZ = -bx * 0.56 - 0.2;
    const bankSlope = smoothstep(lineZ + 1.2, lineZ - 6.8, bz) * 1.95;
    bPos.setXYZ(i, bx, -0.44 + ripple + bankSlope, bz);
  }
  const cBedDeep = new THREE.Color(0x234c40);
  const cBedOchre = new THREE.Color(0x787d46);
  const cBankGrass = new THREE.Color(0x417e2b);
  const cBankBright = new THREE.Color(0x6da838);
  const coloredBed = colorGeometryFaces(THREE, bedGeo, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.26 + 1.4, cz * 0.26 - 2.1, 439);
    if (cy > 0.05) {
      outCol.copy(cBankGrass).lerp(cBankBright, clamp(n + smoothstep(0.05, 0.9, cy) * 0.35, 0, 1));
    } else {
      outCol.copy(cBedDeep).lerp(cBedOchre, smoothstep(-9, 14, cx) * 0.68 + n * 0.22);
    }
  });
  const bedMesh = new THREE.Mesh(coloredBed, makeVertexColorMat(THREE, { roughness: 0.94 }));
  bedMesh.receiveShadow = true;
  streamGroup.add(bedMesh);

  // Sparkling faceted sunlit emerald-jade -> olive-amber shallow Quây Sơn stream!
  const waterMesh = buildWaterPlane(THREE, {
    width: 76,
    depth: 50,
    segsX: 60,
    segsZ: 44,
    waveAmp: 0.066,
    roughness: 0.13,
    metalness: 0.14,
    opacity: 0.87,
    seed: 441,
    colorFn: (cx, cz, u, v, outCol) => {
      const cJade = new THREE.Color(0x287c65);
      const cTeal = new THREE.Color(0x469878);
      const cOliveJade = new THREE.Color(0x6d9348);
      const cWarmShallow = new THREE.Color(0x9e9d4c);
      const swirl = (fbm2D(cx * 0.30 + 3.1, cz * 0.30 - 1.4, 447) - 0.5) * 0.34;
      const shallowShoal = smoothstep(4.5, 8.8, cz) * smoothstep(2.0, -6.0, cx) * 0.45;
      const mixX = clamp(smoothstep(-12, 15, cx) + swirl + shallowShoal, 0, 1);
      if (mixX < 0.38) {
        outCol.copy(cJade).lerp(cTeal, mixX / 0.38);
      } else if (mixX < 0.74) {
        outCol.copy(cTeal).lerp(cOliveJade, (mixX - 0.38) / 0.36);
      } else {
        outCol.copy(cOliveJade).lerp(cWarmShallow, (mixX - 0.74) / 0.26);
      }
      // Crisp sunlit shallow riffle sparkles across the stream
      const riffle = smoothstep(0.62, 0.88, fbm2D(cx * 0.62, cz * 1.05, 459));
      if (riffle > 0.04) {
        outCol.lerp(new THREE.Color(0xe6f7ee), riffle * 0.36);
      }
      for (const sp of wheelSpecs) {
        const dW = Math.hypot(cx - sp.x, cz - sp.z);
        if (dW < 1.85) {
          outCol.lerp(new THREE.Color(0xeaf9f4), smoothstep(1.85, 0.45, dW) * 0.52);
        }
      }
    },
  });
  waterMesh.position.set(2.0, 0.02, -1.0);
  streamGroup.add(waterMesh);
  root.add(streamGroup);

  // ==================== 3. LAYERED FOREGROUND PEBBLE SHOAL, RIVER COBBLES & LUSH REED BANK (`RiverCobbles`) ====================
  const cobblesGroup = new THREE.Group();
  cobblesGroup.name = 'RiverCobbles';

  // Emergent sunlit warm-ochre pebble & gravel shoal right in bottom-left foreground (`con-nuoc-01.jpg`!)
  const shoalBase = buildBoulder(THREE, {
    radiusX: 3.1,
    radiusY: 0.26,
    radiusZ: 1.55,
    detail: 2,
    mossy: false,
    baseColor: 0x998862,
    warmColor: 0xbba576,
    seed: 4491,
  });
  shoalBase.position.set(-4.8, -0.14, 7.6);
  cobblesGroup.add(shoalBase);

  const shoalStones = [
    // Rich foreground bottom-left river pebble shoal cluster (clearly visible inside lower-left frame!)
    [-6.6, 7.4, 0.48, 0.20], [-5.9, 7.7, 0.42, 0.18], [-5.2, 7.3, 0.52, 0.22], [-4.5, 7.8, 0.44, 0.18],
    [-3.9, 7.4, 0.46, 0.19], [-3.2, 7.8, 0.38, 0.16], [-2.6, 7.5, 0.34, 0.15], [-5.6, 6.9, 0.36, 0.16],
    [-4.8, 6.8, 0.40, 0.17], [-4.1, 6.9, 0.34, 0.15], [-3.4, 7.1, 0.30, 0.14], [-2.2, 8.0, 0.32, 0.14],
    [-6.2, 8.0, 0.44, 0.19], [-5.4, 8.2, 0.40, 0.17], [-4.6, 8.3, 0.42, 0.18], [-3.7, 8.2, 0.36, 0.15],
    [-2.9, 8.3, 0.30, 0.14], [-1.8, 7.6, 0.26, 0.12], [-5.1, 7.6, 0.28, 0.14], [-4.3, 7.2, 0.25, 0.12],
    [-3.6, 7.6, 0.24, 0.12], [-6.1, 7.1, 0.32, 0.15],
    // Natural mossy river boulders nestled along the wheel bank edge & shallow stream footings!
    [-7.1, 5.7, 0.56, 0.26], [-2.3, 2.7, 0.48, 0.24], [2.4, 0.1, 0.46, 0.24],
    [6.8, -2.5, 0.48, 0.24], [11.4, -5.1, 0.50, 0.24], [-0.4, 6.8, 0.30, 0.14],
    [0.9, 6.3, 0.26, 0.12], [6.4, 1.4, 0.34, 0.16], [10.8, -1.6, 0.38, 0.18],
  ];
  for (let i = 0; i < shoalStones.length; i++) {
    const [bx, bz, rx, ry] = shoalStones[i];
    const b = buildBoulder(THREE, {
      radiusX: rx * (0.92 + rand() * 0.28),
      radiusY: ry * (0.88 + rand() * 0.24),
      radiusZ: rx * (0.76 + rand() * 0.26),
      detail: 1,
      mossy: i >= 22 && rand() > 0.35,
      baseColor: i < 22 ? (i % 3 === 0 ? 0xa89670 : i % 3 === 1 ? 0x8d8268 : 0x767262) : 0x6f7566,
      warmColor: 0xbda778,
      seed: 4500 + i * 23,
    });
    b.position.set(bx, i < 22 ? -0.02 + (i % 3) * 0.03 : -0.06, bz);
    cobblesGroup.add(b);
  }

  // Dense lush dark-to-bright green riverside bushes, sedge grass & thicket hugging the bank RIGHT behind ALL 5 wheels!
  const bankBushColors = [0x265c22, 0x38782b, 0x4f9430, 0x6cb23a, 0x82be40];
  for (let i = 0; i < 64; i++) {
    const u = i / 63;
    const gx = lerp(-12.5, 22.0, u) + (rand() - 0.5) * 1.1;
    const lineZ = -gx * 0.56 - 0.2;
    // Alternate between tight bank-edge reeds right behind wheel bases AND mid-bank dense bushes!
    const depthOffset = i % 2 === 0 ? (0.4 + rand() * 1.8) : (2.2 + rand() * 4.4);
    const gz = lineZ - depthOffset;
    const sh = buildShrubCluster(THREE, {
      count: 4 + (i % 3),
      radius: 1.05 + rand() * 0.65,
      scale: 1.05 + rand() * 0.72,
      colors: bankBushColors,
      seed: 4600 + i * 17,
    });
    sh.position.set(gx, 0.16 + depthOffset * 0.14, gz);
    cobblesGroup.add(sh);
  }

  // Leafy riverside canopy trees & feathery bamboo groves framing the rear bank + right shoreline (no bare lone poles!)
  const groveSpots = [
    [-11.8, 0.8, 4.4, true], [-8.4, -2.6, 4.8, true], [-4.2, -5.2, 4.6, true],
    [1.4, -7.8, 4.6, true], [7.2, -10.2, 4.4, true],
    // Rich green tree & shrub grove framing the right end past WaterWheel_05 cleanly!
    [13.4, -9.8, 4.0, false], [16.2, -9.4, 4.2, false], [19.4, -8.8, 3.8, false],
  ];
  for (let i = 0; i < groveSpots.length; i++) {
    const [bx, bz, bh, withBamboo] = groveSpots[i];
    if (withBamboo) {
      for (let k = 0; k < 3; k++) {
        const pole = buildBambooPole(THREE, {
          height: bh * (0.75 + rand() * 0.28),
          radius: 0.040,
          segments: 6,
          bend: 0.16 + rand() * 0.12,
          dry: false,
          seed: 4700 + i * 31 + k * 7,
        });
        pole.position.set(bx + (rand() - 0.5) * 0.85, 0.15, bz + (rand() - 0.5) * 0.85);
        pole.rotation.y = rand() * Math.PI * 2;
        cobblesGroup.add(pole);
      }
    }
    const tr = buildTree(THREE, {
      scale: 1.12 + rand() * 0.52,
      trunkHeight: 1.25,
      foliageColors: [0x2a6626, 0x3f842f, 0x5da438, 0x76b83e],
      crownSpread: 1.28,
      seed: 4800 + i * 19,
    });
    tr.position.set(bx - 0.6, 0.30, bz - 1.2);
    cobblesGroup.add(tr);
  }

  root.add(cobblesGroup);

  // ==================== 4. CLEAN MISTY ROUNDED CAO BẰNG KARST HORIZON (`FarKarstBackdrop`) ====================
  const farKarst = new THREE.Group();
  farKarst.name = 'FarKarstBackdrop';

  // Clean smooth rounded Cao Bằng karst mogote silhouettes (canopyTufts: false so zero blocky chunks on crest!)
  const karstDefs = [
    // Hero green rounded karst dome rising right behind Wheels 2-3 (`con-nuoc-01.jpg`!)
    { x: -2.2, y: -0.6, z: -42, radiusX: 16.5, radiusZ: 14.0, height: 21.5, bellExponent: 1.42, cliffExposure: 0.20, hazeAmount: 0.28, seed: 4901 },
    // Left flanking forested shoulder
    { x: -21.5, y: -0.6, z: -46, radiusX: 17.0, radiusZ: 14.0, height: 17.5, bellExponent: 1.40, cliffExposure: 0.16, hazeAmount: 0.36, seed: 4902 },
    // Right misty receding blue-grey Cao Bằng karst domes behind Wheels 4-5!
    { x: 16.5, y: -0.6, z: -56, radiusX: 14.0, radiusZ: 12.0, height: 18.5, bellExponent: 1.48, cliffExposure: 0.16, hazeAmount: 0.58, seed: 4903 },
    { x: 27.5, y: -0.6, z: -64, radiusX: 15.5, radiusZ: 13.0, height: 17.0, bellExponent: 1.45, cliffExposure: 0.14, hazeAmount: 0.66, seed: 4904 },
    { x: 40.5, y: -0.6, z: -60, radiusX: 17.5, radiusZ: 14.0, height: 20.0, bellExponent: 1.42, cliffExposure: 0.14, hazeAmount: 0.64, seed: 4905 },
    { x: 56.0, y: -0.6, z: -66, radiusX: 18.0, radiusZ: 14.0, height: 18.0, bellExponent: 1.42, cliffExposure: 0.12, hazeAmount: 0.70, seed: 4906 },
    { x: 8.0, y: -0.6, z: -78, radiusX: 22.0, radiusZ: 14.0, height: 16.5, bellExponent: 1.38, cliffExposure: 0.10, hazeAmount: 0.76, seed: 4907 },
  ];

  for (const d of karstDefs) {
    const dome = buildKarstDome(THREE, {
      ...d,
      canopyTufts: false,
      hazeColor: 0x89bad8,
    });
    dome.position.set(d.x, d.y, d.z);
    farKarst.add(dome);
  }

  root.add(farKarst);

  return root;
}
