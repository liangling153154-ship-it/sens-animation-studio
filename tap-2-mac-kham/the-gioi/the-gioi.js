/**
 * "Anh Bán Mắm và Suối Tiên" V2 — 100% HISTORICAL CAO BẰNG 3D LOW-POLY WORLD ENGINE (`abm-world.js`)
 *
 * BỐI CẢNH THỜI XƯA ("VÀI TRĂM NĂM TRƯỚC") — ZERO MODERN OBJECTS ANYWHERE!
 *   - NO asphalt, NO concrete, NO lane markings, NO guardrails, NO utility poles, NO modern houses,
 *     NO striped umbrellas, NO blue plastic tarps, NO glass windows/cups, NO electric lights,
 *     NO written shop signs, NO legacy modern market GLB, NO modern Homestay building!
 *   - Earthy natural matte PBR palette (`roughness >= 0.76` everywhere except translucent stream water & glossy amber sauce).
 *   - ZERO photo textures, ZERO CanvasTexture signs, ZERO cyan/green upward bounce light!
 *   - Constant Permanent Light Rig (`1 Hemi + 3 Dir + 2 Point`) + GLSL Sky Dome -> ZERO shader recompile stalls!
 *
 * 5 Pure Historical Modes (+ `streamMood: 'day' | 'sunset'` for the 64–70s buffalo-by-stream ending!):
 *   1. `mode: 'roadside'` (0–5s, 31–33s): Sunlit red-earth mountain valley bank set clearly back from water
 *      (ZERO stream visible!) + smooth continuous parabolic glossy liquid tube (`TubeGeometry`-style deformable mesh)
 *      with animated froth bubbles & dry-earth soaked puddle (cleanly reversible for `2A` rewind!).
 *   2. `mode: 'pass'`     (6–12s): Mounts ONLY the rounded karst mountains & forested slopes of `03-deo-ma-phuc.glb`
 *      (`PassRoad`, `RoadMarkings`, `PassBuildings` HIDDEN!) + sculpted winding red-earth dirt mountain trail
 *      (`đường mòn đất đỏ`), weathered stone steps (`bậc đá`), center grass tufts (`cỏ mọc giữa lối`),
 *      dense roadside bushes, and drifting sunlit trail dust (`bụi đường`).
 *   3. `mode: 'tree'`     (12–21s): Roadside Mắc Kham tree (`cây mắc kham`) with gnarled matte bark, 48 feathery
 *      2-row pinnate leaf sprays (`lá nhỏ xếp hai hàng`), authentic thumb-tip sized (`r=0.024m`) 6-ribbed pale
 *      yellow-green fruits (`pluckFruitVisible`), golden sunbeams (`treeSunbeams`) & pollen.
 *   4. `mode: 'stream'`   (21–35s `streamMood:'day'`, AND 64–70s NEW ENDING `streamMood:'sunset'`!):
 *      Unified natural Cao Bằng clear rocky pebble stream (`185` wet/dry river stones visible through natural
 *      translucent river water w/ organic lacy caustics), arching bamboo clumps (`bụi tre`), AT MOST ONE distant
 *      muted bamboo waterwheel (`WaterWheel_05` only, `WaterWheel_01..04` + `WheelFrames` + `BambooAqueduct` HIDDEN!),
 *      solid grounded bank boulder (`kneelRockAnchor`) so Anh never floats over water, flat dry `clueRockAnchor`
 *      for half-bitten fruit (`4D`), dry red-earth bank pour spot (`dryBankPourSpot`), natural opposite shore for
 *      buffalo drinking (`buffaloBankPos`), and wide open sunset sky above distant rounded Cao Bằng karst domes!
 *   5. `mode: 'market'`   (35–62s): 100% custom ancient Cao Bằng village market clearing (`CHỢ PHIÊN THỜI XƯA`):
 *      packed red-brown dirt ground, 3 massive spreading ancient banyan trees (`cây cổ thụ`) w/ aerial roots,
 *      drifting hearth woodsmoke wisps (`khói bếp`), 3 wooden stilt houses (`nhà sàn gỗ vách nứa`, thatch/yin-yang roofs),
 *      dry-stacked stone fences (`hàng rào đá xếp`), rounded karst domes, 4 bamboo-pole leaf-thatched stalls
 *      (`lều cột tre lợp lá`) incl. Bà cụ's stall, goods on banana leaves (`lá chuối`), sedge mats (`chiếu`) &
 *      bamboo trays (`mẹt tre`): indigo cloth racks (`vải chàm phơi`), woven `gùi` baskets, earthenware `chum vại`,
 *      live poultry inside woven bamboo cages (`lồng tre`), dried cardamom (`thảo quả`), leaf-wrapped salt (`muối gói lá`),
 *      wooden beam balance scale (`cân đòn gỗ`), and a stylized low-poly highland pack horse (`ngựa thồ`)!
 *   6. `mode: 'sunset'`   (62–64s): Mounts `07-cay-rom-nha-san.glb` (6 elevated stilt haystacks, matte-clamped)
 *      with warm red-earth grassy footpath (`getSunsetLanePoint(u)`) in blazing golden sunset!
 *   + Interactive Paper-Cut Thought Bubble (`thoughtBubble: 0..1`, `5B`): matte ivory cardstock cloud w/ Anh in
 *     red-gold brocade (`áo gấm`) atop gleaming square-holed ancient gold coins (`đống tiền xu`).
 *
 * Unified Coordinate System: +Z toward front camera, -Z into depth, -X left, +X right, +Y up.
 * 100% deterministic — seeded PRNG only, pure seek-driven evaluation, ZERO RAF/timers/unseeded RNG.
 */

import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

export const ABM_ANCHORS = Object.freeze({
  roadside: {
    stageY: 0.0,
    sellerPos: { x: 0.0, y: 0.0, z: 0.0 },
    buffaloPos: { x: -1.78, y: 0.0, z: -0.72 },
    puddlePos: { x: 0.56, y: 0.006, z: 0.30 },
  },
  pass: {
    hairpin1: { x: -6.4, y: 3.16, z: 12.2 },
    midClimb: { x: 18.2, y: 9.06, z: 15.0 },
    upperTraverse: { x: 8.0, y: 11.36, z: 1.2 },
    overviewCam: { pos: [-1.2, 36.5, 61.5], target: [1.5, 8.2, -9.5] },
  },
  tree: {
    stageY: 0.0,
    treeBase: { x: -0.45, y: 0.0, z: -0.58 },
    sellerPos: { x: 0.42, y: 0.0, z: 0.34 },
    buffaloPos: { x: -1.85, y: 0.0, z: 0.65 },
    // Clean flat sunlit meadow perch ~4m behind & slightly right of Anh for 21.2s silent pause!
    buffaloBehindPos: { x: 1.65, y: 0.0, z: -3.45 },
    pluckFruit: { x: 0.46, y: 1.72, z: 0.16 },
  },
  stream: {
    stageY: 0.0,
    waterY: -0.02,
    shorePos: { x: 0.88, y: 0.02, z: 1.38 },
    // Solid flat bank boulder right on the riverbank so Anh's knees rest solidly on stone (NEVER over water!)
    kneelRockAnchor: { x: 0.34, y: 0.14, z: 0.74 },
    kneelPos: { x: 0.34, y: 0.14, z: 0.74 },
    clueRockAnchor: { x: 0.86, y: 0.24, z: 1.06 },
    // Grounded 2-jar carrying rig spot right on the dry riverbank beside Anh (`22–34s`)
    groundedCarryPos: { x: 1.38, y: 0.02, z: 1.32 },
    // Dry red-earth ground spot set clearly BACK from water's edge on the same bank (`5C` pour option!)
    dryBankPourSpot: { x: 2.35, y: 0.02, z: 2.05 },
    // Gentle sandy/pebbly opposite natural stream bank for Buffalo drinking & sunset pullback ending (`64–70s`!)
    buffaloPos: { x: -1.85, y: 0.02, z: 1.25 },
    buffaloBankPos: { x: -1.55, y: 0.02, z: 0.96 },
    buffaloWaterEdge: { x: -0.72, y: -0.02, z: 0.78 },
    sunsetHeroCam: { pos: [-1.15, 1.55, 6.45], target: [-0.95, 1.55, -2.2] },
    glbOffset: { x: -4.2, y: -0.18, z: -15.5 },
  },
  market: {
    stageY: 0.0,
    stallPos: { x: -1.85, y: 0.0, z: -1.45 },
    grandmaPos: { x: -0.92, y: 0.0, z: -0.35 },
    sellerPos: { x: 0.78, y: 0.0, z: 0.32 },
    groundedCarryPos: { x: 1.52, y: 0.0, z: 0.42 },
    scalePos: { x: -0.45, y: 0.0, z: -2.45 },
    horsePos: { x: 3.55, y: 0.0, z: -2.25 },
    duckStart: { x: -2.45, y: 0.0, z: 1.65 },
    duckEnd: { x: 2.65, y: 0.0, z: 1.65 },
    // Backward-friendly alias for duck crossing
    chickenStart: { x: -2.45, y: 0.0, z: 1.65 },
    chickenEnd: { x: 2.65, y: 0.0, z: 1.65 },
    crowdArcCenter: { x: 0.15, y: 0.0, z: 1.90 },
    // 4 spacious working group zones inside the open packed-dirt clearing
    workGroups: {
      bargain: { x: -3.2, y: 0.0, z: 0.85 },
      sortGreens: { x: -1.4, y: 0.0, z: 2.35 },
      weighScale: { x: 2.4, y: 0.0, z: 1.85 },
      motherBaby: { x: 2.6, y: 0.0, z: -0.55 },
    },
  },
  sunset: {
    stageY: 0.0,
    laneStart: { x: 6.2, y: 0.015, z: 5.93 },
    laneEnd: { x: -2.6, y: 0.015, z: 2.06 },
    buffaloPos: { x: 0.9, y: 0.015, z: 4.55 },
    heroCam: { pos: [10.2, 2.55, 17.8], target: [-2.8, 3.35, -0.8] },
  },
});

// ==================== DETERMINISTIC PRNG & MATH ====================

function mulberry32(seed) {
  let a = (Number(seed) || 1337) >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  const denom = e1 - e0;
  if (Math.abs(denom) < 1e-7) return x < e0 ? 0 : 1;
  const u = clamp((x - e0) / denom, 0, 1);
  return u * u * (3 - 2 * u);
}

function hashInt3(ix, iy, iz, seed) {
  let n =
    Math.imul(ix, 374761393) +
    Math.imul(iy, 668265263) +
    Math.imul(iz, 2147483647) +
    Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise2D(x, y, seed = 1337) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  return lerp(
    lerp(hashInt3(xi, yi, 0, seed), hashInt3(xi + 1, yi, 0, seed), u),
    lerp(hashInt3(xi, yi + 1, 0, seed), hashInt3(xi + 1, yi + 1, 0, seed), u),
    v
  );
}

function fbm2D(x, y, seed = 1337) {
  return (
    valueNoise2D(x, y, seed) * 0.56 +
    valueNoise2D(x * 2.03 + 11.7, y * 2.03 - 7.3, seed + 19) * 0.29 +
    valueNoise2D(x * 4.07 - 5.1, y * 4.07 + 13.9, seed + 47) * 0.15
  );
}

function colorGeometryFaces(rawGeo, faceColorFn) {
  const geo = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
  geo.computeVertexNormals();
  const pos = geo.attributes.position;
  const count = pos.count;
  const colors = new Float32Array(count * 3);
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const nrm = new THREE.Vector3();
  const col = new THREE.Color();

  for (let i = 0; i < count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    nrm.crossVectors(ab, ac);
    const len = nrm.length();
    if (len > 1e-8) nrm.divideScalar(len);
    else nrm.set(0, 1, 0);

    const cx = (a.x + b.x + c.x) / 3;
    const cy = (a.y + b.y + c.y) / 3;
    const cz = (a.z + b.z + c.z) / 3;
    col.setHex(0xffffff);
    faceColorFn(cx, cy, cz, nrm.x, nrm.y, nrm.z, i / 3, col);
    for (let k = 0; k < 3; k++) {
      const idx = (i + k) * 3;
      colors[idx] = col.r;
      colors[idx + 1] = col.g;
      colors[idx + 2] = col.b;
    }
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

// ==================== SHARED EARTHY MATTE BUILDERS (ZERO PHOTO TEXTURES!) ====================

function makeMat(hex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: opts.vertexColors ? 0xffffff : hex,
    roughness: opts.roughness ?? 0.88,
    metalness: opts.metalness ?? 0.01,
    flatShading: opts.flatShading ?? true,
    vertexColors: !!opts.vertexColors,
    transparent: opts.transparent ?? (opts.opacity !== undefined && opts.opacity < 0.999),
    opacity: opts.opacity ?? 1.0,
    side: opts.side ?? THREE.FrontSide,
    emissive: new THREE.Color(opts.emissive ?? 0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0.0,
  });
}

function enforceMatteEarthyMaterials(model, skipNameRegex = /water/i) {
  model.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    if (skipNameRegex && skipNameRegex.test(obj.name || '')) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const mat of mats) {
      if (!mat) continue;
      if (typeof mat.roughness === 'number') {
        mat.roughness = Math.max(0.78, mat.roughness);
      }
      if (typeof mat.metalness === 'number') {
        mat.metalness = Math.min(0.03, mat.metalness);
      }
    }
  });
}

function buildRoundedKarstDome(opts = {}) {
  const {
    radiusX = 12,
    radiusZ = 10,
    height = 14,
    bellExponent = 1.38,
    cliffExposure = 0.24,
    hazeAmount = 0.0,
    hazeColor = 0x9cb8b6,
    seed = 101,
  } = opts;
  const rand = mulberry32(seed);
  const segs = 20;
  const rings = 10;
  const verts = [];
  const indices = [];
  const pA = rand() * Math.PI * 2;
  const pB = rand() * Math.PI * 2;

  verts.push(0, height, 0);
  for (let ri = 1; ri <= rings; ri++) {
    const rNorm = ri / rings;
    for (let si = 0; si < segs; si++) {
      const th = (si / segs) * Math.PI * 2;
      const lobe = 1.0 + Math.sin(th * 3 + pA) * 0.14 + Math.cos(th * 5 + pB) * 0.08;
      const r = rNorm * lerp(0.86, lobe, smoothstep(0.1, 0.85, rNorm));
      const x = Math.cos(th) * r * radiusX;
      const z = Math.sin(th) * r * radiusZ;
      const bell = Math.pow(Math.max(0, Math.cos(rNorm * Math.PI * 0.5)), bellExponent);
      const n = (fbm2D(x * 0.14 + 3.1, z * 0.14 - 2.2, seed + 17) - 0.5) * height * 0.14;
      const y =
        rNorm >= 0.999
          ? -0.4
          : Math.max(-0.4, bell * height + n * smoothstep(0.05, 0.35, rNorm) * smoothstep(1.0, 0.85, rNorm));
      verts.push(x, y, z);
    }
  }
  for (let si = 0; si < segs; si++) {
    indices.push(0, 1 + ((si + 1) % segs), 1 + si);
  }
  for (let ri = 1; ri < rings; ri++) {
    const rA = 1 + (ri - 1) * segs;
    const rB = 1 + ri * segs;
    for (let si = 0; si < segs; si++) {
      const sn = (si + 1) % segs;
      indices.push(rA + si, rA + sn, rB + sn);
      indices.push(rA + si, rB + sn, rB + si);
    }
  }
  const raw = new THREE.BufferGeometry();
  raw.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  raw.setIndex(indices);

  // Soft earthy Cao Bằng subtropical karst forest greens (muted & natural, zero neon!)
  const cDeep = new THREE.Color(0x284d2c);
  const cMid = new THREE.Color(0x3a6436);
  const cBright = new THREE.Color(0x527a40);
  const cCliff = new THREE.Color(0x8a877d);
  const cHaze = new THREE.Color(hazeColor);
  const geo = colorGeometryFaces(raw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const hNorm = clamp(cy / Math.max(0.1, height), 0, 1);
    const n = fbm2D(cx * 0.18 + seed, cz * 0.18, seed + 51);
    outCol.copy(cDeep).lerp(cMid, clamp(n * 1.4, 0, 1));
    if (n > 0.52) outCol.lerp(cBright, (n - 0.52) * 1.35);
    const steep = 1.0 - clamp(ny, 0, 1);
    if (cliffExposure > 0.05 && steep > 0.52 && n > 0.54 && hNorm > 0.22 && hNorm < 0.86) {
      outCol.lerp(cCliff, clamp((steep - 0.52) * 2.1 * cliffExposure, 0, 0.78));
    }
    if (hazeAmount > 0.001) outCol.lerp(cHaze, clamp(hazeAmount * lerp(1.12, 0.82, hNorm), 0, 0.88));
  });
  const m = new THREE.Mesh(geo, makeMat(0xffffff, { vertexColors: true, roughness: 0.94 }));
  m.receiveShadow = true;
  m.castShadow = hazeAmount < 0.35;
  return m;
}

/**
 * Authentic thumb-tip sized smooth pale yellow-green 6-ribbed Mắc Kham fruit (`quả mắc kham 6 khía mờ`, r=0.024m).
 */
function buildMacKhamFruitGeo(radius = 0.024) {
  const geo = new THREE.SphereGeometry(radius, 12, 8);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const ang = Math.atan2(z, x);
    const lat = Math.abs(y / Math.max(1e-5, radius));
    const rib = 1.0 + Math.cos(ang * 6.0) * 0.075 * (1.0 - lat * lat);
    pos.setXYZ(i, x * rib, y * 0.92, z * rib);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildLowPolyTree(trunkMat, leafDarkMat, leafMidMat, seed, scale = 1.0) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 1.5, 6), trunkMat);
  trunk.position.y = 0.75;
  trunk.castShadow = true;
  g.add(trunk);
  const geo = new THREE.DodecahedronGeometry(1.0, 0);
  const puffs = [
    [0, 1.95, 0, 0.86, 0.68, 0.86],
    [-0.45, 1.65, 0.22, 0.62, 0.50, 0.62],
    [0.46, 1.68, -0.18, 0.64, 0.52, 0.60],
    [0.08, 2.35, -0.06, 0.52, 0.44, 0.52],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [px, py, pz, sx, sy, sz] = puffs[i];
    const m = new THREE.Mesh(geo, i % 2 === 0 ? leafMidMat : leafDarkMat);
    m.position.set(px, py, pz);
    m.scale.set(sx * (0.9 + rand() * 0.2), sy * (0.9 + rand() * 0.2), sz * (0.9 + rand() * 0.2));
    m.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.4);
    m.castShadow = true;
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

function buildShrub(leafDarkMat, leafMidMat, seed, scale = 1.0) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const geo = new THREE.DodecahedronGeometry(0.55, 0);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(geo, i % 2 === 0 ? leafMidMat : leafDarkMat);
    m.position.set((rand() - 0.5) * 0.65, 0.22 + rand() * 0.24, (rand() - 0.5) * 0.65);
    m.scale.set(0.8 + rand() * 0.55, 0.6 + rand() * 0.4, 0.8 + rand() * 0.55);
    m.rotation.set(rand(), rand() * Math.PI, rand());
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

function buildGrassTuft(grassMatA, grassMatB, seed, scale = 1.0) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(0.032, 0.24, 0.014);
  bladeGeo.translate(0, 0.12, 0);
  for (let i = 0; i < 5; i++) {
    const b = new THREE.Mesh(bladeGeo, i % 2 === 0 ? grassMatA : grassMatB);
    const ang = (i / 5) * Math.PI * 2 + rand() * 0.5;
    b.position.set(Math.cos(ang) * 0.04, 0, Math.sin(ang) * 0.04);
    b.rotation.set((rand() - 0.5) * 0.45, ang, 0.18 + rand() * 0.32);
    b.scale.set(0.85 + rand() * 0.45, 0.72 + rand() * 0.65, 1.0);
    g.add(b);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Graceful Cao Bằng riverbank bamboo clump (`bụi tre xanh rủ bóng bên suối`).
 */
function buildBambooClump(culmMatA, culmMatB, leafDarkMat, leafLightMat, seed, scale = 1.0) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const stalkCount = 7;
  const leafGeo = new THREE.BoxGeometry(0.24, 0.018, 0.065);
  leafGeo.translate(0.12, 0, 0);
  for (let s = 0; s < stalkCount; s++) {
    const ang = (s / stalkCount) * Math.PI * 2 + rand() * 0.4;
    const rad = 0.08 + rand() * 0.22;
    const h = 3.2 + rand() * 1.9;
    const tilt = 0.10 + rand() * 0.22;
    const sg = new THREE.Group();
    sg.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
    sg.rotation.y = ang;

    // 4 segmented arching bamboo culm sections
    let cy = 0;
    let cx = 0;
    const segH = h / 4;
    for (let k = 0; k < 4; k++) {
      const kTilt = tilt * (0.4 + k * 0.42);
      const rBot = lerp(0.052, 0.024, k / 4);
      const rTop = lerp(0.046, 0.016, k / 4);
      const seg = new THREE.Mesh(
        new THREE.CylinderGeometry(rTop, rBot, segH + 0.03, 6),
        (s + k) % 2 === 0 ? culmMatA : culmMatB
      );
      seg.position.set(cx + Math.sin(kTilt) * segH * 0.5, cy + Math.cos(kTilt) * segH * 0.5, 0);
      seg.rotation.z = -kTilt;
      seg.castShadow = true;
      sg.add(seg);

      // Feathery bamboo leaf sprays from upper joints
      if (k >= 1) {
        const nodeX = cx + Math.sin(kTilt) * segH;
        const nodeY = cy + Math.cos(kTilt) * segH;
        for (let l = 0; l < 4; l++) {
          const lf = new THREE.Mesh(leafGeo, (l + k) % 2 === 0 ? leafLightMat : leafDarkMat);
          lf.position.set(nodeX, nodeY, 0);
          lf.rotation.set((rand() - 0.5) * 0.5, (l / 4) * Math.PI * 2 + rand() * 0.6, -0.32 - rand() * 0.45);
          lf.scale.setScalar(0.85 + rand() * 0.6);
          sg.add(lf);
        }
      }
      cx += Math.sin(kTilt) * segH;
      cy += Math.cos(kTilt) * segH;
    }
    g.add(sg);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Monumental ancient banyan / village market shade tree (`cây đa cổ thụ tán rộng, rễ buông`).
 */
function buildAncientBanyanTree(barkMat, barkDarkMat, leafDeepMat, leafMidMat, leafWarmMat, seed, scale = 1.0) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();

  // Wide buttressed gnarled trunk
  const mainTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.78, 3.2, 8), barkMat);
  mainTrunk.position.y = 1.55;
  mainTrunk.castShadow = true;
  mainTrunk.receiveShadow = true;
  g.add(mainTrunk);

  for (let b = 0; b < 5; b++) {
    const a = (b / 5) * Math.PI * 2 + rand() * 0.35;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.45, 0.85), barkDarkMat);
    buttress.position.set(Math.cos(a) * 0.58, 0.62, Math.sin(a) * 0.58);
    buttress.rotation.y = -a + Math.PI * 0.5;
    buttress.rotation.x = 0.32;
    buttress.castShadow = true;
    g.add(buttress);
  }

  // 5 massive spreading primary limbs + lush layered broad dome canopy + hanging aerial roots (`rễ đa`)
  const puffGeo = new THREE.DodecahedronGeometry(1.0, 1);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rand() * 0.4;
    const len = 2.6 + rand() * 1.1;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, len, 6), barkMat);
    limb.position.set(Math.cos(a) * len * 0.42, 3.05 + len * 0.24, Math.sin(a) * len * 0.42);
    limb.rotation.y = -a;
    limb.rotation.z = -0.92;
    limb.castShadow = true;
    g.add(limb);

    // 2 canopy clusters per limb
    for (let c = 0; c < 2; c++) {
      const dist = len * (0.65 + c * 0.38);
      const pf = new THREE.Mesh(puffGeo, c === 0 ? leafDeepMat : i % 2 === 0 ? leafMidMat : leafWarmMat);
      pf.position.set(
        Math.cos(a + (c - 0.5) * 0.35) * dist,
        4.15 + c * 0.55 + rand() * 0.45,
        Math.sin(a + (c - 0.5) * 0.35) * dist
      );
      pf.scale.set(1.65 + rand() * 0.65, 1.05 + rand() * 0.35, 1.55 + rand() * 0.65);
      pf.rotation.set(rand() * 0.3, rand() * Math.PI, rand() * 0.3);
      pf.castShadow = true;
      pf.receiveShadow = true;
      g.add(pf);
    }

    // Hanging aerial banyan roots (`rễ phụ buông xuống`)
    for (let r = 0; r < 2; r++) {
      const rDist = len * (0.48 + r * 0.28);
      const rLen = 1.6 + rand() * 1.4;
      const rootStr = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.018, rLen, 5), barkDarkMat);
      rootStr.position.set(
        Math.cos(a + (r - 0.5) * 0.2) * rDist,
        3.5 - rLen * 0.5,
        Math.sin(a + (r - 0.5) * 0.2) * rDist
      );
      g.add(rootStr);
    }
  }

  // Broad crown cap
  const crown = new THREE.Mesh(puffGeo, leafMidMat);
  crown.position.set(0, 5.15, 0);
  crown.scale.set(2.55, 1.32, 2.35);
  crown.castShadow = true;
  g.add(crown);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Traditional Cao Bằng wooden stilt house (`nhà sàn gỗ vách nứa`, thatch or yin-yang roof — ZERO glass/modern!).
 */
function buildAncientStiltHouse(opts = {}) {
  const {
    width = 6.2,
    depth = 4.2,
    useYinYangRoof = false,
    seed = 701,
    woodMat,
    woodDarkMat,
    wattleMat,
    thatchMat,
    yinYangMat,
  } = opts;
  const rand = mulberry32(seed);
  const g = new THREE.Group();

  const stiltH = 1.65;
  const wallH = 2.05;
  const colsX = [-width * 0.44, -width * 0.15, width * 0.15, width * 0.44];
  const colsZ = [-depth * 0.42, depth * 0.04, depth * 0.42];

  // Solid timber stilt posts (`cột gỗ nhà sàn`) + horizontal floor beams
  for (const cx of colsX) {
    for (const cz of colsZ) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, stiltH + wallH, 6), woodDarkMat);
      post.position.set(cx, (stiltH + wallH) * 0.5, cz);
      post.castShadow = true;
      post.receiveShadow = true;
      g.add(post);
    }
  }
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(width + 0.5, 0.16, depth + 0.9), woodMat);
  floorDeck.position.set(0, stiltH, 0.25);
  floorDeck.castShadow = true;
  floorDeck.receiveShadow = true;
  g.add(floorDeck);

  // Woven split-bamboo wattle walls (`vách nứa đan`) + rustic open shuttered timber openings (NO glass!)
  const body = new THREE.Mesh(new THREE.BoxGeometry(width - 0.18, wallH, depth - 0.35), wattleMat);
  body.position.set(0, stiltH + wallH * 0.5 + 0.05, -0.10);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Dark recessed traditional wooden doorway & propped woven shutters (pure timber shadow recess, ZERO glass!)
  const recessMat = makeMat(0x201812, { roughness: 0.96 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.52, 0.12), recessMat);
  door.position.set(-0.65, stiltH + 0.84, depth * 0.42 - 0.22);
  g.add(door);
  for (const wx of [1.15, -2.05]) {
    const winHole = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.58, 0.10), recessMat);
    winHole.position.set(wx, stiltH + 1.15, depth * 0.42 - 0.22);
    const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.52, 0.05), woodMat);
    shutter.position.set(wx, stiltH + 1.52, depth * 0.42 + 0.02);
    shutter.rotation.x = -0.82;
    g.add(winHole, shutter);
  }

  // Front wooden veranda railing & rustic bamboo stilt ladder (`cầu thang gỗ`)
  const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.07, 0.07), woodMat);
  rail.position.set(0, stiltH + 0.72, depth * 0.5 + 0.60);
  g.add(rail);
  const ladder = new THREE.Group();
  ladder.position.set(-0.65, 0, depth * 0.5 + 0.98);
  ladder.rotation.x = -0.42;
  for (const sx of [-0.26, 0.26]) {
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 2.05, 6), woodDarkMat);
    st.position.set(sx, 0.98, 0);
    ladder.add(st);
  }
  for (let r = 0; r < 5; r++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.54, 5), woodMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, 0.30 + r * 0.34, 0);
    ladder.add(rung);
  }
  g.add(ladder);

  // Steep pitched traditional four-slope hip roof (`mái tranh dày` or `ngói âm dương xám nâu`)
  const roofMat = useYinYangRoof ? yinYangMat : thatchMat;
  const roofH = useYinYangRoof ? 1.85 : 2.15;
  const roofY = stiltH + wallH + 0.05;
  const roofGeo = new THREE.CylinderGeometry(0.18, 1.0, roofH, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.set(0, roofY + roofH * 0.46, 0.12);
  roof.scale.set((width + 1.75) * 0.72, 1.0, (depth + 2.15) * 0.72);
  roof.castShadow = true;
  roof.receiveShadow = true;
  g.add(roof);

  // Ridge beam + subtle yin-yang rib strips or thatch overhang lip
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(width * 0.52, 0.16, 0.22), woodDarkMat);
  ridge.position.set(0, roofY + roofH * 0.94, 0.12);
  g.add(ridge);

  // Stacked firewood neatly under the stilts (classic Cao Bằng stilt house detail!)
  for (let f = 0; f < 6; f++) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.92, 6), woodMat);
    log.rotation.z = Math.PI / 2;
    log.position.set(1.25 + (f % 3) * 0.16, 0.14 + Math.floor(f / 3) * 0.14, 0.15 + (rand() - 0.5) * 0.08);
    g.add(log);
  }

  return g;
}

/**
 * Dry-stacked Cao Bằng limestone stone fence (`hàng rào đá xếp thủ công`).
 */
function buildDryStoneFence(x0, z0, x1, z1, seed) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const len = Math.hypot(x1 - x0, z1 - z0);
  const ang = Math.atan2(z1 - z0, x1 - x0);
  const stoneMats = [
    makeMat(0x7c7970, { roughness: 0.94 }),
    makeMat(0x8e897d, { roughness: 0.93 }),
    makeMat(0x6b6a63, { roughness: 0.95 }),
    makeMat(0x9a9181, { roughness: 0.92 }),
  ];
  const stoneGeo = new THREE.DodecahedronGeometry(0.24, 0);
  const steps = Math.max(4, Math.floor(len / 0.42));
  for (let row = 0; row < 3; row++) {
    const rowY = 0.16 + row * 0.25;
    for (let i = 0; i < steps; i++) {
      const u = (i + (row % 2) * 0.45) / steps;
      if (u > 1.0) continue;
      const d = u * len;
      const sx = x0 + Math.cos(ang) * d + (rand() - 0.5) * 0.07;
      const sz = z0 + Math.sin(ang) * d + (rand() - 0.5) * 0.07;
      const st = new THREE.Mesh(stoneGeo, stoneMats[(i + row * 3) % stoneMats.length]);
      st.position.set(sx, rowY + (rand() - 0.5) * 0.03, sz);
      st.scale.set(1.15 + rand() * 0.45, 0.58 + rand() * 0.22, 0.85 + rand() * 0.35);
      st.rotation.set((rand() - 0.5) * 0.22, -ang + (rand() - 0.5) * 0.35, (rand() - 0.5) * 0.18);
      st.castShadow = true;
      st.receiveShadow = true;
      g.add(st);
    }
  }
  return g;
}

/**
 * Stylized low-poly Cao Bằng highland pack horse (`ngựa thồ miền núi`) carrying twin woven rattan baskets.
 */
function buildHighlandPackHorse(seed = 812) {
  const g = new THREE.Group();
  const coatMat = makeMat(0x7c4a28, { roughness: 0.88 });
  const coatDarkMat = makeMat(0x4c2c18, { roughness: 0.90 });
  const maneMat = makeMat(0x241912, { roughness: 0.92 });
  const hoofMat = makeMat(0x28231e, { roughness: 0.90 });
  const rattanMat = makeMat(0xb08a4c, { roughness: 0.88 });
  const leafMat = makeMat(0x3f6e30, { roughness: 0.84 });

  // Stocky mountain pony torso
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.54, 1.18), coatMat);
  body.position.set(0, 0.96, 0);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 4 legs + hooves
  for (const [lx, lz] of [[-0.20, 0.42], [0.20, 0.42], [-0.20, -0.42], [0.20, -0.42]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.044, 0.78, 6), coatDarkMat);
    leg.position.set(lx, 0.41, lz);
    leg.castShadow = true;
    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.10, 6), hoofMat);
    hoof.position.set(lx, 0.05, lz);
    g.add(leg, hoof);
  }

  // Animated neck & head pivot
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.16, 0.48);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.30), coatMat);
  neck.position.set(0, 0.22, 0.14);
  neck.rotation.x = 0.45;
  const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.12), maneMat);
  mane.position.set(0, 0.28, 0.02);
  mane.rotation.x = 0.45;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.48), coatMat);
  head.position.set(0, 0.42, 0.38);
  head.rotation.x = 0.42;
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.16, 0.18), coatDarkMat);
  muzzle.position.set(0, 0.33, 0.56);
  muzzle.rotation.x = 0.42;
  for (const ex of [-0.07, 0.07]) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.13, 0.05), coatDarkMat);
    ear.position.set(ex, 0.58, 0.28);
    ear.rotation.z = ex > 0 ? -0.18 : 0.18;
    headPivot.add(ear);
  }
  headPivot.add(neck, mane, head, muzzle);
  g.add(headPivot);

  // Animated tail pivot
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.12, -0.58);
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.075, 0.62, 6), maneMat);
  tail.position.set(0, -0.28, -0.06);
  tail.rotation.x = -0.18;
  tailPivot.add(tail);
  g.add(tailPivot);

  // Woven cloth saddle blanket + twin side pack baskets (`sọt thồ hàng`) filled with mountain greens/bundles
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.62), makeMat(0x283652, { roughness: 0.90 }));
  blanket.position.set(0, 1.22, -0.02);
  g.add(blanket);
  for (const side of [-1, 1]) {
    const pannier = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.46, 8), rattanMat);
    pannier.position.set(side * 0.42, 0.98, -0.04);
    pannier.rotation.z = -side * 0.14;
    pannier.castShadow = true;
    const load = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), leafMat);
    load.position.set(side * 0.44, 1.22, -0.04);
    load.scale.set(1.1, 0.72, 1.0);
    g.add(pannier, load);
  }

  // Hitching bamboo post + hemp rope
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.25, 6), makeMat(0x7c6842, { roughness: 0.88 }));
  post.position.set(0.32, 0.62, 1.15);
  post.castShadow = true;
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 5), makeMat(0x9a845c, { roughness: 0.94 }));
  rope.position.set(0.16, 1.15, 0.94);
  rope.rotation.set(1.15, 0, -0.35);
  g.add(post, rope);

  return { group: g, headPivot, tailPivot, seed };
}

/**
 * Domed woven bamboo poultry cage (`lồng tre đan nhốt gà vịt`) with tiny low-poly village poultry peeking inside!
 */
function buildWovenPoultryCage(bambooMat, seed) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();
  const baseRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.022, 6, 14), bambooMat);
  baseRim.rotation.x = Math.PI / 2;
  baseRim.position.y = 0.025;
  const midRim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 5, 14), bambooMat);
  midRim.rotation.x = Math.PI / 2;
  midRim.position.y = 0.24;
  const topRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.018, 5, 12), bambooMat);
  topRim.rotation.x = Math.PI / 2;
  topRim.position.y = 0.44;
  g.add(baseRim, midRim, topRim);

  // Curved split-bamboo vertical ribs
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.010, 0.012, 0.48, 4), bambooMat);
    rib.position.set(Math.cos(a) * 0.24, 0.24, Math.sin(a) * 0.24);
    rib.rotation.y = -a;
    rib.rotation.z = 0.40;
    g.add(rib);
  }

  // 2 cute tiny speckled chickens/ducks huddled inside the woven cage!
  const birdMats = [makeMat(0xc8a472, { roughness: 0.88 }), makeMat(0xdcd4c0, { roughness: 0.88 })];
  const beakMat = makeMat(0xc8782a, { roughness: 0.82 });
  for (let b = 0; b < 2; b++) {
    const bg = new THREE.Group();
    bg.position.set((b === 0 ? -0.10 : 0.11), 0.11, (b === 0 ? 0.06 : -0.08));
    bg.rotation.y = rand() * Math.PI * 2;
    const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(0.10, 0), birdMats[b]);
    torso.scale.set(1.25, 0.88, 0.9);
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), birdMats[b]);
    head.position.set(0.09, 0.08, 0);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.022, 0.026), beakMat);
    beak.position.set(0.14, 0.075, 0);
    bg.add(torso, head, beak);
    g.add(bg);
  }
  return g;
}

/**
 * Traditional wooden beam balance scale (`cân đòn gỗ treo trên giá tre`).
 */
function buildWoodenBeamScale(woodMat, bambooMat, rattanMat) {
  const g = new THREE.Group();
  // Rustic bamboo tripod stand
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + 0.3;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 1.55, 5), bambooMat);
    pole.position.set(Math.cos(a) * 0.24, 0.72, Math.sin(a) * 0.24);
    pole.rotation.y = -a;
    pole.rotation.z = 0.28;
    pole.castShadow = true;
    g.add(pole);
  }

  // Hanging beam pivot
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, 1.32, 0);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 4), makeMat(0x887450, { roughness: 0.94 }));
  cord.position.y = 0.06;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.020, 0.92, 6), woodMat);
  beam.rotation.z = Math.PI / 2;
  beam.position.x = 0.10;
  // Woven hanging pan on left end
  for (const off of [-0.08, 0.08]) {
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.42, 4), makeMat(0x887450, { roughness: 0.94 }));
    str.position.set(-0.32 + off * 0.4, -0.22, off);
    beamGroup.add(str);
  }
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.04, 10), rattanMat);
  pan.position.set(-0.32, -0.44, 0);
  // Hanging carved stone counterweight (`quả cân đá`) on right arm
  const wtStr = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.32, 4), makeMat(0x887450, { roughness: 0.94 }));
  wtStr.position.set(0.38, -0.17, 0);
  const weight = new THREE.Mesh(new THREE.DodecahedronGeometry(0.065, 0), makeMat(0x4c4a46, { roughness: 0.90 }));
  weight.position.set(0.38, -0.34, 0);
  beamGroup.add(cord, beam, pan, wtStr, weight);
  g.add(beamGroup);
  return { group: g, beamGroup };
}

/**
 * Continuous deformable parabolic liquid pour mesh (single smooth zero-GC tubular mesh!).
 * Replaces stacked cylinders with ONE continuous curved glossy amber liquid stream!
 */
function createDeformableLiquidTube(material, segs = 26, radSegs = 10) {
  const ringCount = segs + 1;
  const vertCount = ringCount * radSegs;
  const positions = new Float32Array(vertCount * 3);
  const indices = [];
  for (let i = 0; i < segs; i++) {
    const r0 = i * radSegs;
    const r1 = (i + 1) * radSegs;
    for (let j = 0; j < radSegs; j++) {
      const jn = (j + 1) % radSegs;
      indices.push(r0 + j, r1 + j, r1 + jn);
      indices.push(r0 + j, r1 + jn, r0 + jn);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;
  mesh.visible = false;

  const p0 = new THREE.Vector3();
  const p1 = new THREE.Vector3();
  const tang = new THREE.Vector3();
  const sideA = new THREE.Vector3();
  const sideB = new THREE.Vector3();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const altAxis = new THREE.Vector3(1, 0, 0);

  function updateCurve(ox, oy, oz, gx, gy, gz, uStart, uEnd, safeT, dirSign) {
    const span = uEnd - uStart;
    if (span < 0.015) {
      mesh.visible = false;
      return;
    }
    mesh.visible = true;
    const evalPt = (u, out) => {
      const w = Math.sin(u * Math.PI);
      const swayX = Math.sin(safeT * 10.5 * dirSign - u * 9.5) * 0.008 * w;
      const swayZ = Math.cos(safeT * 8.2 * dirSign - u * 8.0) * 0.006 * w;
      // Smooth gravity parabola curving outward from jar lip down into earth puddle
      const px = lerp(ox, gx, Math.pow(u, 0.88)) + swayX;
      const pz = lerp(oz, gz, Math.pow(u, 0.88)) + swayZ;
      const py = lerp(oy, gy, u * u * 0.72 + u * 0.28);
      return out.set(px, py, pz);
    };

    const posAttr = geo.attributes.position;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const u = lerp(uStart, uEnd, f);
      evalPt(u, p0);
      evalPt(Math.min(1.0, u + 0.018), p1);
      if (u > 0.98) {
        evalPt(Math.max(0.0, u - 0.018), p1);
        tang.subVectors(p0, p1);
      } else {
        tang.subVectors(p1, p0);
      }
      if (tang.lengthSq() < 1e-8) tang.set(0, -1, 0);
      else tang.normalize();

      const ref = Math.abs(tang.dot(worldUp)) > 0.92 ? altAxis : worldUp;
      sideA.crossVectors(tang, ref).normalize();
      sideB.crossVectors(tang, sideA).normalize();

      // Organic tapering neck + gentle traveling liquid pulse + softly pinched ends
      const endTaper = smoothstep(0.0, 0.06, f) * smoothstep(1.0, 0.94, f);
      const neck = lerp(0.024, 0.017, Math.sin(u * Math.PI * 0.85)) + smoothstep(0.75, 1.0, u) * 0.011;
      const ripple = 1.0 + 0.12 * Math.sin(u * 22.0 - safeT * 16.0 * dirSign);
      const radius = Math.max(0.002, neck * ripple * (0.28 + 0.72 * endTaper));

      for (let j = 0; j < radSegs; j++) {
        const th = (j / radSegs) * Math.PI * 2;
        const c = Math.cos(th) * radius;
        const s = Math.sin(th) * radius;
        posAttr.setXYZ(
          i * radSegs + j,
          p0.x + sideA.x * c + sideB.x * s,
          p0.y + sideA.y * c + sideB.y * s,
          p0.z + sideA.z * c + sideB.z * s
        );
      }
    }
    posAttr.needsUpdate = true;
    geo.computeVertexNormals();
  }

  return { mesh, updateCurve };
}

// ==================== EXACT HISTORICAL ĐÈO MÃ PHỤC MOUNTAIN TRAIL SPLINE ====================

function createPassRoadCurve() {
  const pts = [
    new THREE.Vector3(-10.5, 0.4, 44.0),
    new THREE.Vector3(-10.2, 1.3, 30.5),
    new THREE.Vector3(-9.6, 2.2, 19.8),
    new THREE.Vector3(-6.4, 3.0, 12.2),
    new THREE.Vector3(-1.4, 3.8, 11.8),
    new THREE.Vector3(1.8, 4.6, 17.5),
    new THREE.Vector3(4.2, 5.4, 23.6),
    new THREE.Vector3(11.4, 6.2, 27.2),
    new THREE.Vector3(18.6, 7.0, 27.2),
    new THREE.Vector3(21.5, 7.9, 21.8),
    new THREE.Vector3(18.2, 8.9, 15.0),
    new THREE.Vector3(11.8, 10.0, 9.2),
    new THREE.Vector3(8.0, 11.2, 1.2),
    new THREE.Vector3(6.8, 12.4, -7.2),
    new THREE.Vector3(8.5, 13.7, -15.0),
    new THREE.Vector3(5.6, 15.0, -22.2),
    new THREE.Vector3(1.6, 16.3, -29.2),
    new THREE.Vector3(-0.6, 17.5, -37.2),
    new THREE.Vector3(-3.4, 18.4, -45.5),
    new THREE.Vector3(-7.6, 19.0, -53.5),
  ];
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.48);
}

/**
 * Build sculpted historical red-earth dirt mountain trail (`đường mòn đất đỏ`),
 * weathered limestone stone steps (`bậc đá`), center grass tufts (`cỏ mọc giữa lối`),
 * and dense forest roadside shrubs directly over `03-deo-ma-phuc.glb`'s conformal mountain shelf!
 */
function buildAncientMountainTrail(curve, leafDarkMat, leafMidMat, grassMatA, grassMatB) {
  const trailGroup = new THREE.Group();
  trailGroup.name = 'AncientRedEarthMountainTrail';

  const steps = 190;
  const samples = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const p = curve.getPoint(u);
    const t = curve.getTangent(u);
    const lenXZ = Math.hypot(t.x, t.z) || 1;
    const tx = t.x / lenXZ;
    const tz = t.z / lenXZ;
    const rx = -tz;
    const rz = tx;
    samples.push({ u, x: p.x, y: p.y, z: p.z, tx, ty: t.y, tz, rx, rz });
  }

  // 7-profile cross-section ribbon: outer grassy-earth skirts seamlessly covering the shelf -> warm worn red-earth center
  const profileOffsets = [-2.85, -1.75, -1.05, 0.0, 1.05, 1.75, 2.85];
  const profileDrops = [-0.44, 0.02, 0.13, 0.17, 0.13, 0.02, -0.44];
  const cols = profileOffsets.length;
  const verts = [];
  const indices = [];

  for (let i = 0; i <= steps; i++) {
    const s = samples[i];
    for (let j = 0; j < cols; j++) {
      const off = profileOffsets[j];
      const wobble = (fbm2D(s.x * 0.35 + j * 1.7, s.z * 0.35 - 2.3, 911) - 0.5) * 0.24 * (Math.abs(off) > 0.6 ? 1.0 : 0.25);
      const px = s.x + s.rx * (off + wobble);
      const pz = s.z + s.rz * (off + wobble);
      const py = s.y + profileDrops[j] + (fbm2D(px * 0.4, pz * 0.4, 917) - 0.5) * 0.05;
      verts.push(px, py, pz);
    }
  }
  for (let i = 0; i < steps; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      // Verified upward-facing (+Y) winding: (b - a) x (c - a) = (+X) x (-Z) = +Y!
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const rawRibbon = new THREE.BufferGeometry();
  rawRibbon.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  rawRibbon.setIndex(indices);

  // Warm Cao Bằng laterite red-earth trail center + mossy earthy-green embankments (100% matte!)
  const cRedEarth = new THREE.Color(0x9e5e38);
  const cOchreDust = new THREE.Color(0xb67b4c);
  const cVergeMoss = new THREE.Color(0x4b6e34);
  const cBankGrass = new THREE.Color(0x3a5c2c);
  const ribbonGeo = colorGeometryFaces(rawRibbon, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const quadIdx = Math.floor(fIdx / 2);
    const colIdx = quadIdx % (cols - 1);
    const n = fbm2D(cx * 0.45 + 3.1, cz * 0.45 - 1.9, 923);
    if (colIdx === 2 || colIdx === 3) {
      // Worn red-earth dirt trail bed with subtle mossy center strip!
      outCol.copy(cRedEarth).lerp(cOchreDust, clamp(n * 1.25, 0, 1));
      if (n > 0.66) outCol.lerp(cVergeMoss, 0.28);
    } else if (colIdx === 1 || colIdx === 4) {
      outCol.copy(cRedEarth).lerp(cVergeMoss, 0.58 + n * 0.30);
    } else {
      outCol.copy(cBankGrass).lerp(cVergeMoss, clamp(n * 1.1, 0, 1));
    }
  });
  const ribbonMesh = new THREE.Mesh(ribbonGeo, makeMat(0xffffff, { vertexColors: true, roughness: 0.95 }));
  ribbonMesh.receiveShadow = true;
  trailGroup.add(ribbonMesh);

  // Rough weathered limestone stone steps (`bậc đá xếp`) embedded into climbing stretches!
  const rand = mulberry32(937);
  const stepMats = [
    makeMat(0x888174, { roughness: 0.94 }),
    makeMat(0x988e7d, { roughness: 0.93 }),
    makeMat(0x756f64, { roughness: 0.95 }),
  ];
  const stepGeo = new THREE.BoxGeometry(1.0, 0.14, 0.44);
  for (let i = 4; i < steps - 4; i += 2) {
    // Cluster stone steps naturally along steeper sections while leaving bare red-earth stretches too
    if (fbm2D(i * 0.18, 2.5, 941) < 0.34) continue;
    const s = samples[i];
    const slab = new THREE.Mesh(stepGeo, stepMats[i % stepMats.length]);
    const latShift = (rand() - 0.5) * 0.36;
    slab.position.set(s.x + s.rx * latShift, s.y + 0.14, s.z + s.rz * latShift);
    slab.rotation.y = Math.atan2(s.tx, s.tz) + (rand() - 0.5) * 0.14;
    slab.rotation.x = -Math.atan2(s.ty, 1) * 0.35;
    slab.scale.set(0.95 + rand() * 0.60, 0.85 + rand() * 0.3, 0.85 + rand() * 0.42);
    slab.receiveShadow = true;
    slab.castShadow = true;
    trailGroup.add(slab);
  }

  // Wild tufts of green grass growing RIGHT DOWN THE CENTER (`cỏ mọc giữa lối`) & trail verges!
  for (let i = 2; i < steps - 2; i++) {
    const s = samples[i];
    if (i % 2 === 0 && rand() > 0.25) {
      const centerOff = (rand() - 0.5) * 0.38;
      const tuft = buildGrassTuft(grassMatA, grassMatB, 950 + i, 1.10 + rand() * 0.75);
      tuft.position.set(s.x + s.rx * centerOff, s.y + 0.16, s.z + s.rz * centerOff);
      trailGroup.add(tuft);
    }
    for (const side of [-1, 1]) {
      if (rand() > 0.42) {
        const edgeOff = side * (1.28 + rand() * 0.65);
        const tuft = buildGrassTuft(grassMatA, grassMatB, 1400 + i * 2 + (side > 0 ? 1 : 0), 1.3 + rand() * 0.9);
        tuft.position.set(s.x + s.rx * edgeOff, s.y + 0.05, s.z + s.rz * edgeOff);
        trailGroup.add(tuft);
      }
    }
    // Dense forest bushes lining both edges of the ancient pass trail
    if (i % 4 === 0) {
      for (const side of [-1, 1]) {
        if (rand() > 0.26) {
          const bOff = side * (2.05 + rand() * 1.15);
          const bush = buildShrub(leafDarkMat, leafMidMat, 1900 + i * 3 + (side > 0 ? 1 : 0), 1.25 + rand() * 1.1);
          bush.position.set(s.x + s.rx * bOff, s.y - 0.24, s.z + s.rz * bOff);
          trailGroup.add(bush);
        }
      }
    }
  }

  // Subtle drifting sunlit trail dust particles (`bụi đường nắng`)
  const trailDust = [];
  const dustGeo = new THREE.DodecahedronGeometry(0.055, 0);
  const dustMat = new THREE.MeshBasicMaterial({
    color: 0xe6c896,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  for (let i = 0; i < 46; i++) {
    const u = lerp(0.08, 0.86, i / 45);
    const p = curve.getPoint(u);
    const m = new THREE.Mesh(dustGeo, dustMat);
    const bx = p.x + (rand() - 0.5) * 2.2;
    const by = p.y + 0.35 + rand() * 1.6;
    const bz = p.z + (rand() - 0.5) * 2.2;
    m.position.set(bx, by, bz);
    trailGroup.add(m);
    trailDust.push({ mesh: m, bx, by, bz, ph: rand() * 6.28, spd: 0.35 + rand() * 0.45, sc: 0.65 + rand() * 0.95 });
  }

  return { group: trailGroup, trailDust };
}

// ==================== MAIN ASYNC V2 HISTORICAL WORLD FACTORY ====================

export async function createAbmWorld(sceneArg = null, rendererArg = null) {
  const hasExternalScene = sceneArg && sceneArg.isScene;
  const scene = hasExternalScene ? sceneArg : new THREE.Scene();
  const renderer = rendererArg || (!hasExternalScene && sceneArg && sceneArg.capabilities ? sceneArg : null);

  const root = new THREE.Group();
  root.name = 'abmWorldRoot';
  scene.add(root);

  // --- Procedural Zero-Texture GLSL Sky Dome (Instant Mood Transitions, 0 Textures!) ---
  const skyUniforms = {
    uTop: { value: new THREE.Color('#4a86c0') },
    uHorizon: { value: new THREE.Color('#d8e8f2') },
    uBottom: { value: new THREE.Color('#74865a') },
    uSunDir: { value: new THREE.Vector3(0.4, 0.75, 0.5).normalize() },
    uSunColor: { value: new THREE.Color('#ffefc4') },
    uSunGlow: { value: 0.38 },
  };
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(320, 28, 18),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uHorizon;
        uniform vec3 uBottom;
        uniform vec3 uSunDir;
        uniform vec3 uSunColor;
        uniform float uSunGlow;
        varying vec3 vPos;
        void main() {
          vec3 d = normalize(vPos);
          vec3 col = d.y >= 0.0
            ? mix(uHorizon, uTop, pow(clamp(d.y, 0.0, 1.0), 0.56))
            : mix(uHorizon, uBottom, clamp(-d.y * 2.4, 0.0, 1.0));
          float sd = max(dot(d, normalize(uSunDir)), 0.0);
          col += uSunColor * pow(sd, 9.0) * 0.34 * uSunGlow;
          col += uSunColor * pow(sd, 110.0) * 0.90 * uSunGlow;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    })
  );
  skyDome.name = 'abmSkyDome';
  root.add(skyDome);

  if (!scene.fog) scene.fog = new THREE.Fog(0xd4e2ea, 48, 220);
  scene.background = new THREE.Color(0xd8e8f2);

  // --- Constant Permanent Light Rig (1 Hemi + 3 Dir + 2 Point -> ZERO Shader Recompile Stalls!) ---
  const hemiLight = new THREE.HemisphereLight(0xdcebf6, 0x6f624a, 1.18);
  const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.18);
  keyLight.position.set(16, 26, 18);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 160;
  keyLight.shadow.camera.left = -28;
  keyLight.shadow.camera.right = 28;
  keyLight.shadow.camera.top = 28;
  keyLight.shadow.camera.bottom = -28;
  keyLight.shadow.bias = -0.0005;

  const fillLight = new THREE.DirectionalLight(0xb8d4eb, 0.78);
  fillLight.position.set(-18, 14, 14);

  const rimLight = new THREE.DirectionalLight(0xffe4b6, 0.58);
  rimLight.position.set(-6, 14, -18);

  const accentLightA = new THREE.PointLight(0xffe6bd, 0, 18, 1.65);
  accentLightA.position.set(0, 2.4, 0);

  const accentLightB = new THREE.PointLight(0xffb45c, 0, 18, 1.75);
  accentLightB.position.set(-3, 2.4, 3);

  scene.add(hemiLight, keyLight, fillLight, rimLight, accentLightA, accentLightB);

  // Earthy natural matte shared materials (roughness >= 0.78!)
  const trunkMat = makeMat(0x5a402a, { roughness: 0.92 });
  const trunkDarkMat = makeMat(0x422e1e, { roughness: 0.94 });
  const leafDarkMat = makeMat(0x2c4e29, { roughness: 0.86 });
  const leafMidMat = makeMat(0x416b33, { roughness: 0.84 });
  const leafLightMat = makeMat(0x59823c, { roughness: 0.82 });
  const grassMatA = makeMat(0x4d7334, { roughness: 0.88 });
  const grassMatB = makeMat(0x67883f, { roughness: 0.86 });
  const macKhamFruitMat = makeMat(0xb6ca5c, { roughness: 0.62, metalness: 0.02, flatShading: false });
  const macKhamFruitGeo = buildMacKhamFruitGeo(0.024);

  // =========================================================================
  // PRELOAD ONLY THE 3 HISTORICAL CAO BẰNG `.glb` MODELS (MODERN MARKET GLB DROPPED!)
  // =========================================================================
  const loader = new GLTFLoader();
  const modelUrls = {
    pass: '/thu-vien-cao-bang/glb/03-deo-ma-phuc.glb',
    stream: '/thu-vien-cao-bang/glb/04-suoi-con-nuoc.glb',
    sunset: '/thu-vien-cao-bang/glb/07-cay-rom-nha-san.glb',
  };

  async function safeLoadGlb(key, url) {
    const gltf = await loader.loadAsync(url);
    const model = gltf.scene;
    model.name = `glb_${key}`;
    enforceMatteEarthyMaterials(model, /water|stream/i);
    return model;
  }

  const [passGlb, streamGlb, sunsetGlb] = await Promise.all([
    safeLoadGlb('pass', modelUrls.pass),
    safeLoadGlb('stream', modelUrls.stream),
    safeLoadGlb('sunset', modelUrls.sunset),
  ]);

  // =========================================================================
  // SHARED CONTINUOUS FISH-SAUCE POUR FX (Single Deformable Liquid Tube + Froth Bubbles!)
  // Works seamlessly in BOTH `roadside` (`1A`, `2A`, `5C`) AND `stream` (`dryBankPourSpot`)!
  // =========================================================================
  const sauceFxGroup = new THREE.Group();
  sauceFxGroup.name = 'fishSaucePourFx';
  sauceFxGroup.visible = false;
  root.add(sauceFxGroup);

  const sauceMat = makeMat(0x582106, {
    roughness: 0.15,
    metalness: 0.06,
    flatShading: false,
    transparent: true,
    opacity: 0.90,
    emissive: 0x300e02,
    emissiveIntensity: 0.18,
  });
  const sauceSoakMat = makeMat(0x633b1d, { roughness: 0.88, transparent: true, opacity: 0.74 });
  const frothMat = makeMat(0xdfb274, {
    roughness: 0.28,
    metalness: 0.02,
    flatShading: false,
    transparent: true,
    opacity: 0.76,
  });

  // C13: ONE smooth continuous curved glossy parabolic liquid stream!
  const liquidTube = createDeformableLiquidTube(sauceMat, 26, 10);
  sauceFxGroup.add(liquidTube.mesh);

  // Delicate animated froth/foam bubbles right at the dry-earth impact ring!
  const sauceFroth = [];
  const fRand = mulberry32(361);
  const frothGeo = new THREE.SphereGeometry(0.017, 7, 6);
  for (let i = 0; i < 22; i++) {
    const m = new THREE.Mesh(frothGeo, frothMat);
    m.visible = false;
    sauceFxGroup.add(m);
    const ang = (i / 22) * Math.PI * 2 + fRand() * 0.35;
    sauceFroth.push({
      mesh: m,
      ang,
      minR: 0.03 + fRand() * 0.05,
      maxR: 0.14 + fRand() * 0.19,
      phase: fRand(),
      sc: 0.55 + fRand() * 0.85,
    });
  }

  // 16 animated glossy amber splash droplets bouncing cleanly off the dry earth impact point
  const sauceDrops = [];
  const sRand = mulberry32(369);
  const sDropGeo = new THREE.SphereGeometry(0.019, 6, 5);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(sDropGeo, sauceMat);
    m.visible = false;
    sauceFxGroup.add(m);
    const ang = (i / 16) * Math.PI * 2 + sRand() * 0.4;
    sauceDrops.push({
      mesh: m,
      vx: Math.cos(ang) * (0.24 + sRand() * 0.38),
      vy: 0.38 + sRand() * 0.42,
      vz: Math.sin(ang) * (0.24 + sRand() * 0.38),
      phase: sRand(),
      sc: 0.62 + sRand() * 0.80,
    });
  }

  // Expanding glossy amber puddle + soaked damp-earth rim strictly on DRY RED EARTH!
  const puddleSoak = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.006, 20), sauceSoakMat);
  puddleSoak.scale.set(0.001, 1, 0.001);
  puddleSoak.visible = false;
  const puddleCore = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.52, 0.010, 20), sauceMat);
  puddleCore.scale.set(0.001, 1, 0.001);
  puddleCore.visible = false;
  sauceFxGroup.add(puddleSoak, puddleCore);

  // =========================================================================
  // MODE 1: ROADSIDE DRY RED-EARTH BANK (1A–1C, 2A, 5C — ZERO STREAM!)
  // =========================================================================
  const roadsideGroup = new THREE.Group();
  roadsideGroup.name = 'envRoadsideDryEarth';
  roadsideGroup.visible = false;
  root.add(roadsideGroup);

  // Sculpted earthy red-ochre highland dirt bank + grassy wild verge (STRICTLY DRY EARTH!)
  const rsRaw = new THREE.PlaneGeometry(34, 28, 30, 24);
  rsRaw.rotateX(-Math.PI / 2);
  const rsPos = rsRaw.attributes.position;
  for (let i = 0; i < rsPos.count; i++) {
    const x = rsPos.getX(i);
    const z = rsPos.getZ(i);
    const flatCenter = 1.0 - smoothstep(2.4, 6.8, Math.hypot(x * 0.7, z));
    const bankSlope = smoothstep(-3.2, -10.5, z) * 1.45;
    const bump = (fbm2D(x * 0.35 + 2.1, z * 0.35 - 1.4, 301) - 0.5) * 0.24 * (1 - flatCenter);
    rsPos.setY(i, (bankSlope + bump) * (1 - flatCenter * 0.96));
  }
  const cDirtDry = new THREE.Color(0xb68b5c);
  const cDirtRed = new THREE.Color(0x9a643d);
  const cVergeGrass = new THREE.Color(0x496d33);
  const rsGeo = colorGeometryFaces(rsRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.45 + 1.1, cz * 0.45, 309);
    const grassEdge = smoothstep(-2.4, -4.6, cz) + smoothstep(4.2, 7.4, Math.abs(cx));
    outCol.copy(cDirtRed).lerp(cDirtDry, clamp(n * 1.15, 0, 1));
    outCol.lerp(cVergeGrass, clamp(grassEdge * 0.88, 0, 0.92));
  });
  const rsGround = new THREE.Mesh(rsGeo, makeMat(0xffffff, { vertexColors: true, roughness: 0.96 }));
  rsGround.receiveShadow = true;
  roadsideGroup.add(rsGround);

  // Weathered roadside limestone boulders, grass tufts, & bamboo clumps framing the dry bank
  const rsRand = mulberry32(321);
  for (let i = 0; i < 12; i++) {
    const bx = lerp(-5.8, 5.8, i / 11) + (rsRand() - 0.5) * 0.6;
    const bz = -3.4 - rsRand() * 1.6;
    const rk = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.32 + rsRand() * 0.32, 0),
      makeMat(i % 2 === 0 ? 0x7e7d74 : 0x8f8778, { roughness: 0.94 })
    );
    rk.position.set(bx, 0.18, bz);
    rk.scale.set(1.2, 0.72, 1.0);
    rk.rotation.set(rsRand(), rsRand(), rsRand());
    rk.castShadow = true;
    roadsideGroup.add(rk);
  }
  for (let i = 0; i < 18; i++) {
    const gx = (rsRand() - 0.5) * 11.0;
    const gz = -2.2 - rsRand() * 3.4;
    const t = buildGrassTuft(grassMatA, grassMatB, 330 + i, 1.1 + rsRand() * 0.7);
    t.position.set(gx, 0.02, gz);
    roadsideGroup.add(t);
  }
  const bamCulmA = makeMat(0x637e3c, { roughness: 0.82 });
  const bamCulmB = makeMat(0x7d8f46, { roughness: 0.84 });
  for (const [bx, bz, sc, sd] of [[-5.6, -4.4, 1.1, 341], [5.8, -4.6, 1.15, 342]]) {
    const bm = buildBambooClump(bamCulmA, bamCulmB, leafDarkMat, leafLightMat, sd, sc);
    bm.position.set(bx, 0.08, bz);
    roadsideGroup.add(bm);
  }
  for (const [tx, tz, tsc, sd] of [[-8.2, -3.2, 1.35, 343], [8.2, -2.8, 1.3, 344]]) {
    const t = buildLowPolyTree(trunkMat, leafDarkMat, leafMidMat, sd, tsc);
    t.position.set(tx, 0.15, tz);
    roadsideGroup.add(t);
  }
  // Rounded Cao Bằng forested karst domes rising serenely behind the dry valley bank
  for (const [kx, kz, rx, rz, kh, hz, sd] of [
    [-16, -24, 12, 10, 14, 0.10, 351],
    [0, -29, 14, 11, 16.5, 0.16, 352],
    [16, -23, 12, 10, 14.5, 0.10, 353],
    [-9, -46, 15, 12, 19, 0.36, 354],
    [12, -48, 16, 12, 20, 0.40, 355],
  ]) {
    const d = buildRoundedKarstDome({ radiusX: rx, radiusZ: rz, height: kh, hazeAmount: hz, seed: sd });
    d.position.set(kx, -0.4, kz);
    roadsideGroup.add(d);
  }

  // =========================================================================
  // MODE 2: HISTORICAL CAO BẰNG MOUNTAIN TRAIL (`pass`, 6–12s — ZERO ASPHALT/MODERN!)
  // =========================================================================
  const passGroup = new THREE.Group();
  passGroup.name = 'envHistoricalMountainTrail';
  passGroup.visible = false;

  // STRICTLY HIDE modern asphalt, lane markings, and modern roadside buildings inside 03-deo-ma-phuc.glb!
  passGlb.traverse((obj) => {
    if (obj.name === 'PassRoad' || obj.name === 'RoadMarkings' || obj.name === 'PassBuildings') {
      obj.visible = false;
    }
  });
  passGroup.add(passGlb);

  const passRoadCurve = createPassRoadCurve();
  const ancientTrail = buildAncientMountainTrail(passRoadCurve, leafDarkMat, leafMidMat, grassMatA, grassMatB);
  passGroup.add(ancientTrail.group);
  root.add(passGroup);

  function getPassRoadPoint(u, outPos = new THREE.Vector3(), outTan = null) {
    const cu = clamp(Number(u) || 0, 0, 1);
    passRoadCurve.getPointAt(cu, outPos);
    // Sit flush atop the sculpted red-earth trail crown (+0.16m)
    outPos.y += 0.16;
    if (outTan) passRoadCurve.getTangentAt(cu, outTan);
    return outPos;
  }

  // =========================================================================
  // MODE 3: ROADSIDE MẮC KHAM TREE (12–21s — 2-Row Feathery Leaves + Thumb-Tip 6-Ribbed Fruits!)
  // =========================================================================
  const treeGroup = new THREE.Group();
  treeGroup.name = 'envMacKhamTree';
  treeGroup.visible = false;
  root.add(treeGroup);

  const trGndRaw = new THREE.PlaneGeometry(36, 30, 28, 24);
  trGndRaw.rotateX(-Math.PI / 2);
  const trGndGeo = colorGeometryFaces(trGndRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.35 + 4.1, cz * 0.35, 411);
    const pathMask = smoothstep(2.4, 0.4, Math.abs(cx - 0.55));
    outCol.setHex(0x426a2f).lerp(new THREE.Color(0x5b823c), clamp(n * 1.15, 0, 1));
    outCol.lerp(new THREE.Color(0xa67449), pathMask * 0.72);
  });
  const trGround = new THREE.Mesh(trGndGeo, makeMat(0xffffff, { vertexColors: true, roughness: 0.95 }));
  trGround.receiveShadow = true;
  treeGroup.add(trGround);

  for (const [kx, kz, rx, rz, kh, hz, sd] of [
    [-14, -22, 11, 9, 13.5, 0.12, 421],
    [4, -28, 13, 10, 15.5, 0.22, 422],
    [18, -22, 11, 9, 14.0, 0.14, 423],
  ]) {
    const kd = buildRoundedKarstDome({ radiusX: rx, radiusZ: rz, height: kh, hazeAmount: hz, seed: sd });
    kd.position.set(kx, -0.4, kz);
    treeGroup.add(kd);
  }
  // Frame left & far meadow flanks while keeping a clean flat sunlit grazing pocket around `buffaloBehindPos (1.65, 0, -3.45)`!
  for (const [bx, bz, sc, sd] of [[-4.4, -4.6, 1.32, 431], [5.8, -4.4, 1.38, 432], [-1.8, -7.8, 1.48, 433], [4.2, -7.6, 1.35, 434]]) {
    const bsh = buildLowPolyTree(trunkMat, leafDarkMat, leafMidMat, sd, sc * 0.72);
    bsh.position.set(bx, -0.35, bz);
    treeGroup.add(bsh);
  }
  // Low grazing grass tufts around the buffalo background meadow perch (`buffaloBehindPos`)
  const trGrassRand = mulberry32(439);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rad = 0.55 + trGrassRand() * 1.15;
    const gt = buildGrassTuft(grassMatA, grassMatB, 450 + i, 0.85 + trGrassRand() * 0.45);
    gt.position.set(
      ABM_ANCHORS.tree.buffaloBehindPos.x + Math.cos(ang) * rad,
      0.0,
      ABM_ANCHORS.tree.buffaloBehindPos.z + Math.sin(ang) * rad
    );
    treeGroup.add(gt);
  }

  // --- HERO SCULPTED MẮC KHAM TREE (`cây mắc kham`, Phyllanthus emblica / Me Rừng!) ---
  const mkTree = new THREE.Group();
  mkTree.position.set(ABM_ANCHORS.tree.treeBase.x, 0, ABM_ANCHORS.tree.treeBase.z);
  treeGroup.add(mkTree);

  const mkBarkMat = makeMat(0x6e533b, { roughness: 0.93 });
  const mkTwigMat = makeMat(0x52452b, { roughness: 0.88 });
  const mkLeafletMatA = makeMat(0x41742c, { roughness: 0.82, side: THREE.DoubleSide });
  const mkLeafletMatB = makeMat(0x5a8c38, { roughness: 0.80, side: THREE.DoubleSide });

  const lowerTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 1.55, 8), mkBarkMat);
  lowerTrunk.position.set(0, 0.76, 0);
  lowerTrunk.rotation.z = -0.07;
  lowerTrunk.castShadow = true;
  const upperTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.14, 1.15, 7), mkBarkMat);
  upperTrunk.position.set(0.08, 1.98, 0.03);
  upperTrunk.rotation.z = -0.12;
  upperTrunk.castShadow = true;
  mkTree.add(lowerTrunk, upperTrunk);

  const leafletGeo = new THREE.BoxGeometry(0.092, 0.011, 0.032);
  leafletGeo.translate(0.046, 0, 0);

  function buildPinnateSpray(length, pairs, fruitCount, seed) {
    const sRand = mulberry32(seed);
    const sg = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.010, length, 5), mkTwigMat);
    stem.rotation.z = -Math.PI / 2;
    stem.position.x = length * 0.5;
    sg.add(stem);

    for (let p = 0; p < pairs; p++) {
      const u = (p + 0.5) / pairs;
      const lx = u * length;
      const taper = 0.58 + 0.52 * Math.sin(u * Math.PI);
      for (const side of [-1, 1]) {
        const lf = new THREE.Mesh(leafletGeo, (p + (side > 0 ? 1 : 0)) % 2 === 0 ? mkLeafletMatA : mkLeafletMatB);
        lf.position.set(lx, 0, side * 0.011);
        lf.rotation.y = side > 0 ? -Math.PI * 0.42 : Math.PI * 0.42;
        lf.rotation.x = side * 0.14;
        lf.scale.set(taper, 1.0, taper);
        sg.add(lf);
      }
    }

    // Authentic thumb-tip sized (`r=0.024m`) 6-ribbed pale yellow-green Mắc Kham fruits nestled beneath the twig!
    for (let f = 0; f < fruitCount; f++) {
      const fx = lerp(0.16, length * 0.86, (f + 0.5) / Math.max(1, fruitCount)) + (sRand() - 0.5) * 0.05;
      const fr = new THREE.Mesh(macKhamFruitGeo, macKhamFruitMat);
      fr.position.set(fx, -0.028 - sRand() * 0.010, (sRand() - 0.5) * 0.032);
      fr.scale.setScalar(0.90 + sRand() * 0.22);
      fr.castShadow = true;
      sg.add(fr);
    }
    return sg;
  }

  const boughDefs = [
    { pos: [0.10, 2.02, 0.10], rot: [0.22, -0.25, -0.30], len: 1.55, sprays: 9, fruitsEach: 2, sd: 441 },
    { pos: [0.10, 2.32, 0.06], rot: [0.10, 0.32, -0.14], len: 1.65, sprays: 8, fruitsEach: 2, sd: 442 },
    { pos: [0.06, 2.44, -0.06], rot: [-0.22, 1.08, -0.16], len: 1.55, sprays: 7, fruitsEach: 2, sd: 443 },
    { pos: [-0.04, 2.18, 0.06], rot: [0.18, 2.48, -0.26], len: 1.48, sprays: 7, fruitsEach: 2, sd: 444 },
    { pos: [-0.02, 2.48, -0.10], rot: [-0.14, -1.92, -0.14], len: 1.45, sprays: 6, fruitsEach: 1, sd: 445 },
    { pos: [0.06, 2.62, 0.02], rot: [0.06, -0.82, 0.16], len: 1.30, sprays: 6, fruitsEach: 2, sd: 446 },
    { pos: [0.02, 2.68, 0.00], rot: [0.12, 0.72, 0.32], len: 1.15, sprays: 5, fruitsEach: 1, sd: 447 },
  ];
  for (const bd of boughDefs) {
    const bg = new THREE.Group();
    bg.position.set(...bd.pos);
    bg.rotation.set(...bd.rot);
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.052, bd.len, 6), mkBarkMat);
    limb.rotation.z = -Math.PI / 2;
    limb.position.x = bd.len * 0.5;
    limb.castShadow = true;
    bg.add(limb);

    const bRand = mulberry32(bd.sd);
    for (let s = 0; s < bd.sprays; s++) {
      const su = (s + 0.35) / bd.sprays;
      const spray = buildPinnateSpray(0.56 + bRand() * 0.26, 9, bd.fruitsEach, bd.sd * 10 + s);
      spray.position.set(su * bd.len, (bRand() - 0.3) * 0.08, (bRand() - 0.5) * 0.10);
      spray.rotation.set(
        (bRand() - 0.5) * 0.36,
        (s % 2 === 0 ? 1 : -1) * (0.42 + bRand() * 0.52),
        -0.18 - bRand() * 0.32
      );
      bg.add(spray);
    }
    mkTree.add(bg);
  }

  // Hero reachable thumb-tip Mắc Kham fruit at ABM_ANCHORS.tree.pluckFruit (matches @actors-3d 0.024m scale!)
  const heroPluckFruit = new THREE.Mesh(macKhamFruitGeo, macKhamFruitMat);
  heroPluckFruit.position.set(
    ABM_ANCHORS.tree.pluckFruit.x,
    ABM_ANCHORS.tree.pluckFruit.y,
    ABM_ANCHORS.tree.pluckFruit.z
  );
  heroPluckFruit.scale.setScalar(1.08);
  heroPluckFruit.castShadow = true;
  treeGroup.add(heroPluckFruit);

  // Warm Golden Sunbeams piercing diagonally through feathery Mắc Kham leaves (`nắng xuyên lá`)
  const treeSunbeamGroup = new THREE.Group();
  treeGroup.add(treeSunbeamGroup);
  const treeSunUniforms = { uOpacity: { value: 0.24 }, uTime: { value: 0 } };
  const treeSunMat = new THREE.ShaderMaterial({
    uniforms: treeSunUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float across = pow(sin(vUv.x * 3.14159265), 1.6);
        float along = smoothstep(0.0, 0.22, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
        float shimmer = 0.78 + 0.22 * sin(vUv.x * 18.0 + uTime * 0.7);
        gl_FragColor = vec4(1.0, 0.92, 0.70, across * along * shimmer * uOpacity);
      }
    `,
  });
  for (let b = 0; b < 4; b++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 3.8), treeSunMat);
    beam.position.set(-0.35 + b * 0.42, 1.85, -0.35 + (b % 2) * 0.35);
    beam.rotation.set(0.32, b % 2 === 0 ? 0.25 : -0.30, -0.44);
    treeSunbeamGroup.add(beam);
  }
  const treePollen = [];
  const tpGeo = new THREE.SphereGeometry(0.012, 5, 5);
  const tpMat = new THREE.MeshBasicMaterial({
    color: 0xfff2c2,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const tpRand = mulberry32(488);
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(tpGeo, tpMat);
    const bx = -1.2 + tpRand() * 2.8;
    const by = 0.5 + tpRand() * 2.4;
    const bz = -1.2 + tpRand() * 2.2;
    treeSunbeamGroup.add(m);
    treePollen.push({ mesh: m, bx, by, bz, ph: tpRand() * 6.28, spd: 0.45 + tpRand() * 0.55 });
  }

  // =========================================================================
  // MODE 4: UNIFIED NATURAL PEBBLE STREAM & DRY BANK (`stream`, 21–35s day & 64–70s sunset!)
  // =========================================================================
  const streamGroup = new THREE.Group();
  streamGroup.name = 'envNaturalPebbleStream';
  streamGroup.visible = false;
  root.add(streamGroup);

  // Mount `04-suoi-con-nuoc.glb` softly in the distance, HIDING WaterWheel_01..04 + WheelFrames + BambooAqueduct!
  // ONLY ONE distant muted bamboo wheel (`WaterWheel_05`) turns quietly far upstream — ZERO tangled wire behind faces!
  streamGlb.position.set(
    ABM_ANCHORS.stream.glbOffset.x,
    ABM_ANCHORS.stream.glbOffset.y,
    ABM_ANCHORS.stream.glbOffset.z
  );
  const mutedWheelMat = makeMat(0x7c745c, { roughness: 0.90 });
  const waterWheels = [];
  streamGlb.traverse((obj) => {
    if (
      obj.name === 'WaterWheel_01' ||
      obj.name === 'WaterWheel_02' ||
      obj.name === 'WaterWheel_03' ||
      obj.name === 'WaterWheel_04' ||
      obj.name === 'WheelFrames' ||
      obj.name === 'BambooAqueduct'
    ) {
      obj.visible = false;
    } else if (obj.name === 'WaterWheel_05') {
      waterWheels.push({ node: obj, baseRotZ: obj.rotation.z || 0, idx: 0 });
      obj.traverse((ch) => {
        if (ch.isMesh) {
          ch.material = mutedWheelMat;
          ch.castShadow = false;
        }
      });
    }
  });
  streamGroup.add(streamGlb);

  // Simple rustic wooden A-frame cradle supporting the ONE distant `WaterWheel_05` at world (~7.4, 2.18, -21.8)
  const wheel5Support = new THREE.Group();
  wheel5Support.position.set(10.6 + ABM_ANCHORS.stream.glbOffset.x, ABM_ANCHORS.stream.glbOffset.y, -6.3 + ABM_ANCHORS.stream.glbOffset.z);
  for (const sx of [-0.55, 0.55]) {
    for (const sz of [-0.65, 0.65]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.9, 5), mutedWheelMat);
      leg.position.set(sx, 1.25, sz * 0.45);
      leg.rotation.x = sz > 0 ? -0.22 : 0.22;
      wheel5Support.add(leg);
    }
  }
  streamGroup.add(wheel5Support);

  // Unified sculpted natural riverbed + dry red-earth/grassy riverbanks on BOTH sides!
  // Center clear pebble channel (`x ≈ -1.1..+0.45`); right bank (`x > 0.6`) has kneel rock + dry red-earth pour spot (`x ~ 2.35`);
  // left bank (`x < -1.15`) slopes gently to water's edge for buffalo drinking (`64–70s`)!
  const sbRaw = new THREE.PlaneGeometry(24, 22, 42, 34);
  sbRaw.rotateX(-Math.PI / 2);
  const sbPos = sbRaw.attributes.position;
  for (let i = 0; i < sbPos.count; i++) {
    const x = sbPos.getX(i);
    const z = sbPos.getZ(i) + 0.6;
    const channelCenter = -0.32 + Math.sin(z * 0.22) * 0.35;
    const distCh = Math.abs(x - channelCenter);
    const rightDry = smoothstep(0.42, 1.35, x - channelCenter);
    const leftDry = smoothstep(0.68, 1.58, channelCenter - x);
    const frontDry = smoothstep(2.15, 3.65, z);
    const dryMask = clamp(Math.max(rightDry, leftDry, frontDry), 0, 1);
    const bedY = lerp(-0.28, 0.02, dryMask);
    const outerRise = smoothstep(3.8, 9.5, distCh) * 0.72;
    const micro = (fbm2D(x * 0.9, z * 0.9, 505) - 0.5) * 0.045 * (1 - dryMask * 0.7);
    sbPos.setXYZ(i, x, bedY + outerRise + micro, z);
  }
  const cStreamBedSand = new THREE.Color(0x968566);
  const cStreamBedPeb = new THREE.Color(0xb4a482);
  const cBankGrass = new THREE.Color(0x4b7034);
  const cBankEarth = new THREE.Color(0xa67449);
  const sbGeo = colorGeometryFaces(sbRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.8 + 2.3, cz * 0.8, 509);
    if (cy > -0.025) {
      // Dry bank: lush riverside grass + clear red-earth dry patch on right bank (`x > 1.55, z > 0.9`) for `5C`!
      const redPatch = smoothstep(1.35, 2.25, cx) * smoothstep(0.6, 1.75, cz);
      const buffaloSand = smoothstep(-0.7, -1.5, cx) * smoothstep(-2.4, -1.7, cx) * smoothstep(2.2, 0.5, Math.abs(cz - 1.0));
      outCol.copy(cBankGrass).lerp(new THREE.Color(0x62853e), clamp(n * 1.1, 0, 1));
      outCol.lerp(cBankEarth, clamp(redPatch * 0.88 + buffaloSand * 0.55, 0, 0.92));
    } else {
      outCol.copy(cStreamBedSand).lerp(cStreamBedPeb, clamp(n * 1.15, 0, 1));
    }
  });
  const streamBedMesh = new THREE.Mesh(sbGeo, makeMat(0xffffff, { vertexColors: true, roughness: 0.94 }));
  streamBedMesh.receiveShadow = true;
  streamGroup.add(streamBedMesh);

  // 185 Smooth Multicolored Natural River Pebbles (`đá cuội tròn thấy đáy` clearly visible through clear water!)
  const pebbleCols = [0xc6bca6, 0x9f937c, 0x767a74, 0x8f7454, 0x677256, 0xb8ae98];
  const pebbleMats = pebbleCols.map((hex) => makeMat(hex, { roughness: 0.78, flatShading: false }));
  const pebGeo = new THREE.IcosahedronGeometry(1.0, 1);
  const pRand = mulberry32(525);
  for (let i = 0; i < 185; i++) {
    const pz = lerp(-6.5, 2.3, pRand());
    const chC = -0.32 + Math.sin(pz * 0.22) * 0.35;
    const px = chC + lerp(-1.55, 1.55, pRand());
    const r = 0.042 + pRand() * 0.085;
    const nearEdge = Math.abs(px - chC) > 0.72;
    const py = nearEdge ? -0.06 + pRand() * 0.07 : -0.24 + pRand() * 0.06;
    const pb = new THREE.Mesh(pebGeo, pebbleMats[i % pebbleMats.length]);
    pb.position.set(px, py, pz);
    pb.scale.set(r * (1.0 + pRand() * 0.52), r * (0.40 + pRand() * 0.20), r * (0.9 + pRand() * 0.48));
    pb.rotation.y = pRand() * Math.PI;
    pb.receiveShadow = true;
    streamGroup.add(pb);
  }

  // GROUNDED BANK BOULDER (`kneelRockAnchor: (0.34, 0.14, 0.74)`) — broad flat natural stone solidly embedded on bank!
  // Anh kneels squarely on this flat bank stone (NEVER floating over water!).
  const kneelBoulder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.68, 0.28, 12),
    makeMat(0x8e897c, { roughness: 0.90 })
  );
  kneelBoulder.position.set(ABM_ANCHORS.stream.kneelRockAnchor.x, 0.0, ABM_ANCHORS.stream.kneelRockAnchor.z);
  kneelBoulder.scale.set(1.12, 1.0, 1.06);
  kneelBoulder.receiveShadow = true;
  kneelBoulder.castShadow = true;
  streamGroup.add(kneelBoulder);

  // Flat Foreground Clue Rock (`clueRockAnchor: (0.86, 0.24, 1.06)`) right beside kneelBoulder for half-bitten fruit (4D)!
  const clueRock = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.44, 0.34, 10),
    makeMat(0x9d9788, { roughness: 0.88 })
  );
  clueRock.position.set(ABM_ANCHORS.stream.clueRockAnchor.x, 0.07, ABM_ANCHORS.stream.clueRockAnchor.z);
  clueRock.scale.set(1.18, 1.0, 0.92);
  clueRock.receiveShadow = true;
  clueRock.castShadow = true;
  streamGroup.add(clueRock);

  // Natural mossy bank boulders & graceful bamboo clumps (`bụi tre xanh rủ bóng`) bordering BOTH sides of the stream!
  for (const [rx, rz, rs, sd] of [
    [-2.4, -2.2, 0.58, 531],
    [-2.8, 0.2, 0.48, 532],
    [1.85, -1.8, 0.55, 533],
    [2.65, -4.4, 0.68, 534],
    [-3.1, -5.6, 0.64, 535],
  ]) {
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), makeMat(0x807d73, { roughness: 0.92 }));
    rk.position.set(rx, rs * 0.42, rz);
    rk.scale.set(1.3, 0.68, 1.05);
    rk.rotation.y = sd;
    rk.castShadow = true;
    rk.receiveShadow = true;
    streamGroup.add(rk);
  }
  for (const [bx, bz, sc, sd] of [
    [-3.6, -3.6, 1.02, 541],
    [-4.6, -8.2, 1.18, 542],
    [3.2, -3.8, 1.08, 543],
    [4.4, -8.4, 1.22, 544],
    [-4.8, 1.9, 0.74, 545],
  ]) {
    const bm = buildBambooClump(bamCulmA, bamCulmB, leafDarkMat, leafLightMat, sd, sc);
    bm.position.set(bx, 0.02, bz);
    streamGroup.add(bm);
  }
  for (let i = 0; i < 24; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const gz = lerp(-6.5, 2.2, i / 23);
    const gx = side * (1.65 + pRand() * 2.2);
    const gt = buildGrassTuft(grassMatA, grassMatB, 550 + i, 1.1 + pRand() * 0.7);
    gt.position.set(gx, 0.02, gz);
    streamGroup.add(gt);
  }

  // Gentle low rounded Cao Bằng karst peaks on far horizon (keeps TOP ~38% sky WIDE OPEN for 67–70s sunset end text!)
  for (const [kx, kz, rx, rz, kh, hz, sd] of [
    [-22, -46, 15, 11, 13.5, 0.28, 571],
    [-4, -54, 17, 12, 14.5, 0.36, 572],
    [16, -48, 15, 11, 13.2, 0.30, 573],
    [34, -42, 14, 10, 12.2, 0.24, 574],
  ]) {
    const kd = buildRoundedKarstDome({ radiusX: rx, radiusZ: rz, height: kh, hazeAmount: hz, hazeColor: 0x9cb8be, seed: sd });
    kd.position.set(kx, -0.5, kz);
    streamGroup.add(kd);
  }

  // Natural Crystal-Clear Stream Water Shader (soft earthy mountain jade in day / warm amber-gold reflection at sunset!)
  // Translucent alpha `0.30..0.54` so pebbles on streambed stay crystal clear!
  const crystalWaterUniforms = {
    uTime: { value: 0 },
    uTintA: { value: new THREE.Color(0x3a7a6c) },
    uTintB: { value: new THREE.Color(0x74a896) },
    uGlintCol: { value: new THREE.Color(0xf6f6e8) },
  };
  const crystalWaterMat = new THREE.ShaderMaterial({
    uniforms: crystalWaterUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    vertexShader: `
      uniform float uTime;
      varying vec3 vWp;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        wp.y += sin(wp.x * 3.6 + wp.z * 2.1 - uTime * 2.9) * 0.007;
        vWp = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uTintA;
      uniform vec3 uTintB;
      uniform vec3 uGlintCol;
      varying vec3 vWp;
      void main() {
        vec2 p = vWp.xz;
        float w1 = sin(p.x * 3.1 + sin(p.y * 2.3 - uTime * 2.0) + uTime * 2.2);
        float w2 = cos(p.y * 3.6 + cos(p.x * 2.6 + uTime * 1.8) - uTime * 1.9);
        float caustic = pow(clamp(0.5 + 0.5 * w1 * w2, 0.0, 1.0), 3.6);
        float glint = pow(clamp(0.5 + 0.5 * sin(p.x * 6.2 + cos(p.y * 5.0 - uTime * 2.7) + uTime * 2.5), 0.0, 1.0), 7.5);
        vec3 baseCol = mix(uTintA, uTintB, caustic * 0.58);
        baseCol += uGlintCol * glint * 0.28;
        float alpha = clamp(0.30 + caustic * 0.14 + glint * 0.18, 0.28, 0.56);
        gl_FragColor = vec4(baseCol, alpha);
      }
    `,
  });
  const crystalWaterMesh = new THREE.Mesh(new THREE.PlaneGeometry(14, 16, 32, 32), crystalWaterMat);
  crystalWaterMesh.rotation.x = -Math.PI / 2;
  crystalWaterMesh.position.set(-0.35, ABM_ANCHORS.stream.waterY, -2.5);
  streamGroup.add(crystalWaterMesh);

  // Sunlit Magic Sparkles (`sunSparkles: 0..1` for 4D, 5A–5B "Ngọt thật! Suối tiên!" & 66s buffalo sparkle!)
  const streamSparkles = [];
  const spGeo = new THREE.OctahedronGeometry(0.034, 0);
  const spMat = new THREE.MeshBasicMaterial({
    color: 0xfff4c2,
    transparent: true,
    opacity: 0.90,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const spRand = mulberry32(560);
  for (let i = 0; i < 44; i++) {
    const m = new THREE.Mesh(spGeo, spMat);
    m.visible = false;
    streamGroup.add(m);
    streamSparkles.push({
      mesh: m,
      bx: -2.4 + spRand() * 4.4,
      by: 0.08 + spRand() * 1.45,
      bz: -3.2 + spRand() * 4.8,
      ph: spRand() * Math.PI * 2,
      spd: 1.3 + spRand() * 1.7,
      sc: 0.52 + spRand() * 0.98,
    });
  }

  // =========================================================================
  // MODE 5: 100% ANCIENT HISTORICAL CAO BẰNG VILLAGE MARKET (`market`, 35–62s)
  // 100% BESPOKE ANCIENT VILLAGE — ZERO CONCRETE, ZERO PLASTIC, ZERO SIGNS!
  // =========================================================================
  const marketGroup = new THREE.Group();
  marketGroup.name = 'envAncientHighlandMarket';
  marketGroup.visible = false;
  root.add(marketGroup);

  // Packed red-brown earthy dirt market clearing (`sân đất đỏ nâu nện chặt`) + grassy forest fringe
  const mkGndRaw = new THREE.PlaneGeometry(48, 44, 38, 34);
  mkGndRaw.rotateX(-Math.PI / 2);
  const mkPos = mkGndRaw.attributes.position;
  for (let i = 0; i < mkPos.count; i++) {
    const x = mkPos.getX(i);
    const z = mkPos.getZ(i);
    // Keep central clearing (`x: -7..+7, z: -6..+7`) dead flat `y = 0` so every character & stall grounds cleanly!
    const clearingDist = Math.hypot(x / 8.5, (z + 0.5) / 7.2);
    const rise = smoothstep(0.95, 2.2, clearingDist) * 1.65;
    const bump = (fbm2D(x * 0.25 + 1.4, z * 0.25 - 2.2, 601) - 0.5) * 0.35 * smoothstep(0.85, 1.5, clearingDist);
    mkPos.setY(i, rise + bump);
  }
  const cMkEarthA = new THREE.Color(0x9e714c);
  const cMkEarthB = new THREE.Color(0xb48960);
  const cMkPath = new THREE.Color(0x8c603e);
  const cMkGrass = new THREE.Color(0x476832);
  const mkGndGeo = colorGeometryFaces(mkGndRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.38 + 3.1, cz * 0.38 - 1.4, 608);
    const clearingDist = Math.hypot(cx / 8.4, (cz + 0.8) / 7.4);
    outCol.copy(cMkEarthA).lerp(cMkEarthB, clamp(n * 1.15, 0, 1));
    // Worn slightly darker foot-beaten center paths
    if (clearingDist < 0.72 && n < 0.44) outCol.lerp(cMkPath, 0.32);
    // Outer grassy mountain meadow rim
    const grassEdge = smoothstep(0.76, 1.18, clearingDist);
    outCol.lerp(cMkGrass, clamp(grassEdge * 0.92, 0, 0.95));
  });
  const mkGnd = new THREE.Mesh(mkGndGeo, makeMat(0xffffff, { vertexColors: true, roughness: 0.96 }));
  mkGnd.receiveShadow = true;
  marketGroup.add(mkGnd);

  // Market earthy sunlit matte material palette (lifted warm translucent foliage & thatch undersides -> ZERO black roofs/canopies!)
  const stBamMat = makeMat(0x9e8854, { roughness: 0.86, emissive: 0x261e0e, emissiveIntensity: 0.22 });
  const stWoodMat = makeMat(0x7c5838, { roughness: 0.88, emissive: 0x22160c, emissiveIntensity: 0.20 });
  const stWoodDarkMat = makeMat(0x5e422a, { roughness: 0.90, emissive: 0x1a1008, emissiveIntensity: 0.18 });
  const wattleMat = makeMat(0xb2986a, { roughness: 0.90, emissive: 0x282012, emissiveIntensity: 0.18 });
  const thatchMat = makeMat(0xc4a260, { roughness: 0.92, emissive: 0x423216, emissiveIntensity: 0.34 });
  const thatchDarkMat = makeMat(0xa6854a, { roughness: 0.92, emissive: 0x362812, emissiveIntensity: 0.32 });
  const palmRoofMat = makeMat(0x8e8c4c, { roughness: 0.92, emissive: 0x2e3014, emissiveIntensity: 0.32 });
  const yinYangMat = makeMat(0x6e6760, { roughness: 0.90, emissive: 0x24201c, emissiveIntensity: 0.24 });
  const mkBanyanDeepMat = makeMat(0x467234, { roughness: 0.84, emissive: 0x283e16, emissiveIntensity: 0.36 });
  const mkBanyanMidMat = makeMat(0x5e8d3e, { roughness: 0.82, emissive: 0x364d1a, emissiveIntensity: 0.38 });
  const mkBanyanSunMat = makeMat(0x7ca64b, { roughness: 0.80, emissive: 0x465c20, emissiveIntensity: 0.42 });
  const trayMat = makeMat(0xc2a062, { roughness: 0.86 });
  const sedgeMat = makeMat(0xcbb47a, { roughness: 0.90 });
  const bananaLeafMat = makeMat(0x487d32, { roughness: 0.78, side: THREE.DoubleSide });
  const clayJarMat = makeMat(0x784c2e, { roughness: 0.82 });
  const indigoDarkMat = makeMat(0x1f2533, { roughness: 0.88, side: THREE.DoubleSide });
  const indigoBlueMat = makeMat(0x2e466a, { roughness: 0.88, side: THREE.DoubleSide });
  const crimsonTrimMat = makeMat(0xa62c28, { roughness: 0.84 });
  const cardamomMat = makeMat(0x663a24, { roughness: 0.92 });
  const saltLeafMat = makeMat(0x5e7d3e, { roughness: 0.86 });

  // 1. Rounded forested Cao Bằng karst mountain domes framing the ancient valley market
  for (const [kx, kz, rx, rz, kh, hz, sd] of [
    [-24, -34, 15, 11, 17.5, 0.20, 611],
    [-6, -42, 17, 13, 20.5, 0.28, 612],
    [13, -38, 16, 12, 18.8, 0.24, 613],
    [28, -32, 14, 11, 16.5, 0.20, 614],
  ]) {
    const kd = buildRoundedKarstDome({ radiusX: rx, radiusZ: rz, height: kh, hazeAmount: hz, hazeColor: 0xaabec4, seed: sd });
    kd.position.set(kx, -0.5, kz);
    marketGroup.add(kd);
  }

  // 2. Three Rustic Wooden Stilt Houses (`nhà sàn gỗ vách nứa`, thatch & yin-yang tile roofs — ZERO glass/modern!)
  for (const cfg of [
    { x: -8.6, z: -11.4, ry: 0.42, w: 6.2, d: 4.2, yy: false, sd: 621 },
    { x: 0.6, z: -14.8, ry: -0.06, w: 6.8, d: 4.4, yy: true, sd: 622 },
    { x: 9.2, z: -10.6, ry: -0.46, w: 5.8, d: 4.0, yy: false, sd: 623 },
  ]) {
    const house = buildAncientStiltHouse({
      width: cfg.w,
      depth: cfg.d,
      useYinYangRoof: cfg.yy,
      seed: cfg.sd,
      woodMat: stWoodMat,
      woodDarkMat: stWoodDarkMat,
      wattleMat,
      thatchMat,
      yinYangMat,
    });
    house.position.set(cfg.x, 0.05, cfg.z);
    house.rotation.y = cfg.ry;
    marketGroup.add(house);
  }

  // 3. Iconic Cao Bằng Dry-Stacked Stone Fences (`hàng rào đá xếp`) lining the village clearing!
  marketGroup.add(
    buildDryStoneFence(-11.5, -6.4, -5.2, -7.8, 631),
    buildDryStoneFence(-4.2, -8.8, 4.4, -9.2, 632),
    buildDryStoneFence(5.4, -8.2, 11.2, -5.8, 633)
  );

  // 4. Three Spreading Sunlit Ancient Banyan Trees (`cây cổ thụ`) spaced cleanly so warm sunlight streams through!
  for (const [tx, tz, sc, sd] of [
    [-8.9, -6.2, 1.24, 641],
    [9.1, -6.4, 1.22, 642],
    [-3.8, -13.8, 1.22, 643],
  ]) {
    const banyan = buildAncientBanyanTree(stWoodMat, stWoodDarkMat, mkBanyanDeepMat, mkBanyanMidMat, mkBanyanSunMat, sd, sc);
    banyan.position.set(tx, 0, tz);
    banyan.traverse((ch) => {
      if (ch.isMesh) ch.receiveShadow = false;
    });
    marketGroup.add(banyan);
  }
  for (const [bx, bz, sc, sd] of [[-10.4, -2.0, 1.1, 644], [10.6, -1.8, 1.08, 645], [-5.4, -9.6, 1.12, 646]]) {
    const bm = buildBambooClump(bamCulmA, bamCulmB, mkBanyanDeepMat, mkBanyanSunMat, sd, sc);
    bm.position.set(bx, 0, bz);
    marketGroup.add(bm);
  }

  // 4b. Warm Golden Dappled Sunlight Shafts (`nắng lọt qua tán cây và mái lều`) + sunlit motes in Market!
  const mkSunUniforms = { uOpacity: { value: 0.16 }, uTime: { value: 0 } };
  const mkSunMat = new THREE.ShaderMaterial({
    uniforms: mkSunUniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `
      uniform float uOpacity;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float across = pow(sin(vUv.x * 3.14159265), 1.5);
        float along = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.12, vUv.y);
        float shimmer = 0.82 + 0.18 * sin(vUv.x * 14.0 + uTime * 0.55);
        gl_FragColor = vec4(1.0, 0.93, 0.72, across * along * shimmer * uOpacity);
      }
    `,
  });
  for (const [rx, ry, rz, rw, rh, ryaw] of [
    [-4.8, 3.6, -3.4, 2.2, 6.4, 0.22],
    [-1.4, 3.5, -2.6, 2.0, 6.2, -0.14],
    [2.2, 3.7, -3.2, 2.3, 6.6, 0.18],
    [5.2, 3.6, -4.0, 2.1, 6.2, -0.25],
    [-0.2, 4.1, -6.4, 2.8, 7.2, 0.08],
  ]) {
    const ray = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), mkSunMat);
    ray.position.set(rx, ry, rz);
    ray.rotation.set(0.24, ryaw, -0.36);
    marketGroup.add(ray);
  }
  const mkSunMotes = [];
  const mkMoteGeo = new THREE.SphereGeometry(0.016, 5, 5);
  const mkMoteMat = new THREE.MeshBasicMaterial({
    color: 0xfff3c8,
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const mkMoteRand = mulberry32(649);
  for (let i = 0; i < 24; i++) {
    const m = new THREE.Mesh(mkMoteGeo, mkMoteMat);
    const bx = -4.5 + mkMoteRand() * 9.0;
    const by = 0.8 + mkMoteRand() * 3.2;
    const bz = -5.2 + mkMoteRand() * 6.5;
    marketGroup.add(m);
    mkSunMotes.push({ mesh: m, bx, by, bz, ph: mkMoteRand() * 6.28, spd: 0.35 + mkMoteRand() * 0.45 });
  }

  // 5. Subtle Drifting Woodsmoke Wisps (`khói bếp` rising softly behind the stilt houses!)
  const woodsmokePuffs = [];
  const smokeGeo = new THREE.DodecahedronGeometry(0.45, 1);
  const smokeMat = new THREE.MeshBasicMaterial({
    color: 0xe6e0d6,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
  });
  const smRand = mulberry32(651);
  const smokeOrigins = [
    [-7.6, 4.8, -11.8],
    [1.8, 5.2, -15.0],
    [8.4, 4.6, -10.8],
  ];
  for (let i = 0; i < 21; i++) {
    const orig = smokeOrigins[i % smokeOrigins.length];
    const m = new THREE.Mesh(smokeGeo, smokeMat.clone());
    marketGroup.add(m);
    woodsmokePuffs.push({
      mesh: m,
      ox: orig[0] + (smRand() - 0.5) * 0.4,
      oy: orig[1],
      oz: orig[2] + (smRand() - 0.5) * 0.4,
      ph: (i / 21) + smRand() * 0.15,
      driftX: 0.55 + smRand() * 0.45,
      sc: 0.65 + smRand() * 0.65,
    });
  }

  // Helper: Rustic Bamboo-Pole Leaf-Thatched Market Stall (`lều cột tre lợp lá`, ZERO plastic/umbrellas!)
  function buildBambooLeafStall(w = 2.5, d = 1.65, usePalm = false) {
    const sg = new THREE.Group();
    const hBack = 2.02;
    const hFront = 2.38;
    for (const [px, pz, ph] of [
      [-w * 0.44, -d * 0.40, hBack],
      [w * 0.44, -d * 0.40, hBack],
      [-w * 0.44, d * 0.40, hFront],
      [w * 0.44, d * 0.40, hFront],
    ]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.050, ph, 6), stBamMat);
      post.position.set(px, ph * 0.5, pz);
      post.castShadow = true;
      sg.add(post);
    }
    // Bamboo crossbeams
    for (const [by, bz] of [[hBack - 0.06, -d * 0.40], [hFront - 0.06, d * 0.40]]) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.032, w + 0.15, 6), stBamMat);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, by, bz);
      sg.add(bar);
    }
    // Layered pitched natural leaf/thatch roof with rustic thatched eaves (`mái lá cọ / mái tranh rủ` — warm sunlit underside!)
    const rMatA = usePalm ? palmRoofMat : thatchDarkMat;
    const rMatB = usePalm ? thatchMat : thatchMat;
    const roofPivot = new THREE.Group();
    roofPivot.position.set(0, 2.24, 0.02);
    roofPivot.rotation.x = -0.24;
    const rBase = new THREE.Mesh(new THREE.BoxGeometry(w + 0.56, 0.14, d + 0.66), rMatA);
    rBase.castShadow = false;
    rBase.receiveShadow = false;
    const rTop = new THREE.Mesh(new THREE.BoxGeometry(w + 0.48, 0.13, d + 0.44), rMatB);
    rTop.position.set(0, 0.11, -0.05);
    rTop.receiveShadow = false;
    roofPivot.add(rBase, rTop);
    // Overlapping rustic palm-leaf/thatch ridge ribs & fringed front eaves so roof reads unmistakably as hand-thatched!
    const tuftCount = Math.max(6, Math.round(w * 3.2));
    for (let t = 0; t < tuftCount; t++) {
      const tx = lerp(-w * 0.5 - 0.18, w * 0.5 + 0.18, t / (tuftCount - 1));
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, d + 0.78), t % 2 === 0 ? rMatB : rMatA);
      rib.position.set(tx, 0.06, 0.04);
      rib.rotation.z = (t % 2 === 0 ? 1 : -1) * 0.05;
      rib.receiveShadow = false;
      const eave = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.16), t % 2 === 0 ? rMatA : rMatB);
      eave.position.set(tx, -0.06, (d + 0.66) * 0.5);
      eave.rotation.x = 0.25;
      eave.receiveShadow = false;
      roofPivot.add(rib, eave);
    }
    sg.add(roofPivot);
    return sg;
  }

  // Helper: Large broad curved green banana leaf mat (`lá chuối trải hàng`)
  function buildBananaLeafPad(x, z, ry, sc = 1.0) {
    const lf = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.014, 0.44), bananaLeafMat);
    lf.position.set(x, 0.012, z);
    lf.rotation.y = ry;
    lf.scale.setScalar(sc);
    lf.receiveShadow = true;
    return lf;
  }

  // 6. HERO BÀ CỤ'S BAMBOO-POLE LEAF-THATCHED STALL (`lều cột tre lợp lá`) at `stallPos`!
  const baCuStall = buildBambooLeafStall(2.45, 1.55, false);
  baCuStall.name = 'BaCuAncientStall';
  baCuStall.position.set(ABM_ANCHORS.market.stallPos.x, 0, ABM_ANCHORS.market.stallPos.z);
  baCuStall.rotation.y = 0.34;
  marketGroup.add(baCuStall);

  // Slatted low bamboo display bench (`y = 0.68m`) + sedge mat & banana leaves right beside Bà cụ's stall
  const bcCounter = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.07, 0.82), stBamMat);
  bcCounter.position.set(0, 0.68, 0.16);
  bcCounter.castShadow = true;
  bcCounter.receiveShadow = true;
  baCuStall.add(bcCounter);
  for (const [lx, lz] of [[-0.92, -0.18], [0.92, -0.18], [-0.92, 0.48], [0.92, 0.48]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.038, 0.68, 6), stWoodMat);
    leg.position.set(lx, 0.34, lz);
    baCuStall.add(leg);
  }
  // Indigo cloth rolls w/ subtle red border on left of counter
  for (let i = 0; i < 3; i++) {
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.082, 0.48, 9),
      i === 1 ? indigoBlueMat : indigoDarkMat
    );
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(-0.62, 0.79 + (i === 2 ? 0.13 : 0), i === 1 ? 0.28 : 0.10);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 9), crimsonTrimMat);
    band.rotation.z = Math.PI / 2;
    band.position.copy(bolt.position);
    baCuStall.add(bolt, band);
  }
  // Round bamboo tray (`mẹt tre`) holding mountain greens + dried cardamom (`thảo quả`) on Bà cụ's bench
  const bcTray = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.27, 0.055, 12), trayMat);
  bcTray.position.set(0.12, 0.75, 0.18);
  baCuStall.add(bcTray);
  for (let v = 0; v < 7; v++) {
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.075, 0), v % 2 === 0 ? leafMidMat : leafLightMat);
    lf.position.set(0.12 + Math.cos(v * 1.1) * 0.14, 0.81, 0.18 + Math.sin(v * 1.1) * 0.12);
    lf.scale.set(1.2, 0.52, 0.9);
    baCuStall.add(lf);
  }
  // Woven `gùi` baskets + low wooden stool
  const bcGui = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.56, 10), trayMat);
  bcGui.position.set(-1.18, 0.28, 0.42);
  const bcGui2 = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.12, 0.46, 10), stBamMat);
  bcGui2.position.set(0.76, 0.94, 0.15);
  const bcStool = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.38, 0.30), stWoodMat);
  bcStool.position.set(0.25, 0.19, -0.45);
  baCuStall.add(bcGui, bcGui2, bcStool);

  // 7. Three Flanking Ancient Bamboo-Leaf Stalls (Left, Back-Center, Right)
  const stallLeft = buildBambooLeafStall(2.8, 1.75, true);
  stallLeft.position.set(-5.2, 0, -2.9);
  stallLeft.rotation.y = 0.62;
  marketGroup.add(stallLeft);

  const stallBack = buildBambooLeafStall(3.1, 1.80, false);
  stallBack.position.set(0.6, 0, -5.6);
  stallBack.rotation.y = -0.05;
  marketGroup.add(stallBack);

  const stallRight = buildBambooLeafStall(2.7, 1.70, true);
  stallRight.position.set(5.2, 0, -3.6);
  stallRight.rotation.y = -0.58;
  marketGroup.add(stallRight);

  // 8. Authentic Historical Market Goods on Sedge Mats (`chiếu`), Banana Leaves (`lá chuối`), & Bamboo Trays (`mẹt tre`)!
  // --- A) Hanging Indigo Cloth Drying/Display Rack (`giàn phơi vải chàm`) left-back ---
  const indigoRack = new THREE.Group();
  indigoRack.position.set(-3.45, 0, -4.15);
  indigoRack.rotation.y = 0.42;
  for (const sx of [-1.15, 1.15]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 2.05, 6), stBamMat);
    p.position.set(sx, 1.02, 0);
    p.castShadow = true;
    indigoRack.add(p);
  }
  const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, 2.55, 6), stBamMat);
  rackBar.rotation.z = Math.PI / 2;
  rackBar.position.set(0, 1.96, 0);
  indigoRack.add(rackBar);
  const hangingCloths = [];
  for (let c = 0; c < 4; c++) {
    const cl = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 1.28, 0.024),
      c % 2 === 0 ? indigoDarkMat : indigoBlueMat
    );
    cl.position.set(-0.82 + c * 0.55, 1.30, 0);
    cl.castShadow = true;
    indigoRack.add(cl);
    hangingCloths.push({ mesh: cl, ph: c * 1.1 });
  }
  marketGroup.add(indigoRack);

  // --- B) Woven Sedge Mat (`chiếu cói`) + Dried Cardamom (`thảo quả`) + Leaf-Wrapped Salt (`muối gói lá`) under Back Stall ---
  const backMat = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.022, 1.35), sedgeMat);
  backMat.position.set(0.55, 0.011, -4.35);
  backMat.receiveShadow = true;
  marketGroup.add(backMat);
  // 2 round bamboo trays heaped with dark reddish-brown dried cardamom (`thảo quả khô`)
  for (const [tx, tz] of [[-0.15, -4.25], [0.58, -4.45]]) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.32, 0.055, 12), trayMat);
    tr.position.set(tx, 0.045, tz);
    const mound = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 1), cardamomMat);
    mound.position.set(tx, 0.11, tz);
    mound.scale.set(1.22, 0.52, 1.18);
    marketGroup.add(tr, mound);
  }
  // Stacked triangular/parcel leaf-wrapped highland salt bundles (`muối gói lá dong buộc lạt tre`)
  for (let s = 0; s < 6; s++) {
    const row = Math.floor(s / 3);
    const col = s % 3;
    const bundle = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.14, 0.18), saltLeafMat);
    bundle.position.set(1.18 + col * 0.22 - row * 0.10, 0.09 + row * 0.13, -4.22 + (col % 2) * 0.06);
    bundle.rotation.y = 0.2 * col;
    const tie = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.025, 0.03), trayMat);
    tie.position.copy(bundle.position);
    marketGroup.add(bundle, tie);
  }

  // --- C) Banana-Leaf Fresh Greens Spread (`rau rừng trải trên lá chuối`) Tucked Cleanly Beside Side Stalls ---
  // Central dirt clearing (`x: -3.0..+3.0, z: -0.6..+4.2`) kept 100% CLEAN packed earth — ZERO green lumps under Anh's bare ankles!
  marketGroup.add(
    buildBananaLeafPad(-4.05, -2.05, 0.28, 1.12),
    buildBananaLeafPad(-3.85, -1.25, -0.18, 1.05),
    buildBananaLeafPad(2.65, -3.55, -0.25, 1.05)
  );
  const mkRand = mulberry32(677);
  for (const [gx, gz] of [[-4.05, -2.05], [-3.85, -1.25], [2.65, -3.55]]) {
    for (let v = 0; v < 5; v++) {
      const veg = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), v % 2 === 0 ? leafMidMat : leafLightMat);
      veg.position.set(gx + (mkRand() - 0.5) * 0.52, 0.075, gz + (mkRand() - 0.5) * 0.26);
      veg.scale.set(1.3, 0.55, 0.95);
      marketGroup.add(veg);
    }
  }

  // --- D) Earthenware `chum vại` Jars & Woven `gùi` Baskets Cluster (Right Stall & Back) ---
  for (const [jx, jz, jr, jh] of [
    [3.85, -3.25, 0.22, 0.56],
    [4.35, -3.55, 0.26, 0.64],
    [4.65, -2.95, 0.19, 0.48],
    [-4.45, -2.35, 0.23, 0.58],
    [2.15, -4.65, 0.24, 0.60],
  ]) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(jr * 0.72, jr * 0.64, jh, 10), clayJarMat);
    jar.position.set(jx, jh * 0.5, jz);
    jar.castShadow = true;
    const belly = new THREE.Mesh(new THREE.SphereGeometry(jr, 10, 7), clayJarMat);
    belly.position.set(jx, jh * 0.54, jz);
    belly.scale.set(1.0, 0.88, 1.0);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(jr * 0.68, 0.028, 6, 12), clayJarMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.set(jx, jh, jz);
    marketGroup.add(jar, belly, lip);
  }
  for (const [gx, gz, sc] of [[2.85, -4.25, 1.05], [3.35, -3.95, 0.92], [-4.85, -1.65, 1.0], [-2.95, -4.55, 0.95]]) {
    const gui = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * sc, 0.14 * sc, 0.58 * sc, 10), trayMat);
    gui.position.set(gx, 0.29 * sc, gz);
    gui.castShadow = true;
    marketGroup.add(gui);
  }

  // --- E) Live Poultry in Woven Bamboo Cages (`lồng tre nhốt gà vịt`) ---
  const cage1 = buildWovenPoultryCage(stBamMat, 681);
  cage1.position.set(2.35, 0, -2.85);
  const cage2 = buildWovenPoultryCage(stBamMat, 682);
  cage2.position.set(2.98, 0, -2.42);
  const cage3 = buildWovenPoultryCage(stBamMat, 683);
  cage3.position.set(-3.95, 0, 0.35);
  marketGroup.add(cage1, cage2, cage3);

  // --- F) Traditional Wooden Beam Balance Scale (`cân đòn gỗ`) ---
  const beamScale = buildWoodenBeamScale(stWoodDarkMat, stBamMat, trayMat);
  beamScale.group.position.set(ABM_ANCHORS.market.scalePos.x, 0, ABM_ANCHORS.market.scalePos.z);
  beamScale.group.rotation.y = 0.28;
  marketGroup.add(beamScale.group);

  // --- G) Stylized Highland Pack Horse (`ngựa thồ Cao Bằng`) tethered at right edge! ---
  const packHorse = buildHighlandPackHorse(689);
  packHorse.group.position.set(ABM_ANCHORS.market.horsePos.x, 0, ABM_ANCHORS.market.horsePos.z);
  packHorse.group.rotation.y = -0.98;
  marketGroup.add(packHorse.group);

  // Scattered wild grass tufts around the outer dirt perimeter
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2;
    const rad = 5.8 + mkRand() * 3.8;
    const gt = buildGrassTuft(grassMatA, grassMatB, 690 + i, 1.15 + mkRand() * 0.75);
    gt.position.set(Math.cos(ang) * rad, 0.0, Math.sin(ang) * rad - 1.2);
    marketGroup.add(gt);
  }

  // =========================================================================
  // MODE 6: HOÀNG HÔN BỒNG SƠN STILT HAYSTACKS (62–64s — mounts 07-cay-rom-nha-san.glb!)
  // =========================================================================
  const sunsetGroup = new THREE.Group();
  sunsetGroup.name = 'envBongSonSunset';
  sunsetGroup.visible = false;
  sunsetGroup.add(sunsetGlb);

  // Warm sculpted red-earth dirt walking trail along the stilt haystacks (`getSunsetLanePoint(u)`)
  const ssLen = Math.hypot(
    ABM_ANCHORS.sunset.laneEnd.x - ABM_ANCHORS.sunset.laneStart.x,
    ABM_ANCHORS.sunset.laneEnd.z - ABM_ANCHORS.sunset.laneStart.z
  );
  const ssAng = Math.atan2(
    ABM_ANCHORS.sunset.laneEnd.z - ABM_ANCHORS.sunset.laneStart.z,
    ABM_ANCHORS.sunset.laneEnd.x - ABM_ANCHORS.sunset.laneStart.x
  );
  const ssPathRaw = new THREE.PlaneGeometry(ssLen + 4.5, 1.95, 22, 4);
  ssPathRaw.rotateX(-Math.PI / 2);
  const ssPathGeo = colorGeometryFaces(ssPathRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.6 + 2.1, cz * 0.8, 741);
    const edge = smoothstep(0.42, 0.94, Math.abs(cz));
    outCol.setHex(0x9a643c).lerp(new THREE.Color(0xb88450), clamp(n * 1.15, 0, 1));
    outCol.lerp(new THREE.Color(0x5b6c30), edge * 0.78);
  });
  const ssPath = new THREE.Mesh(ssPathGeo, makeMat(0xffffff, { vertexColors: true, roughness: 0.95 }));
  ssPath.position.set(
    (ABM_ANCHORS.sunset.laneStart.x + ABM_ANCHORS.sunset.laneEnd.x) * 0.5,
    0.016,
    (ABM_ANCHORS.sunset.laneStart.z + ABM_ANCHORS.sunset.laneEnd.z) * 0.5
  );
  ssPath.rotation.y = -ssAng;
  ssPath.receiveShadow = true;
  sunsetGroup.add(ssPath);
  root.add(sunsetGroup);

  function getSunsetLanePoint(u, outPos = new THREE.Vector3()) {
    const cu = clamp(Number(u) || 0, 0, 1);
    const x = lerp(ABM_ANCHORS.sunset.laneStart.x, ABM_ANCHORS.sunset.laneEnd.x, cu);
    const z = 3.2 + 0.44 * x;
    outPos.set(x, 0.015, z);
    return outPos;
  }

  // =========================================================================
  // INTERACTIVE PAPER-CUT THOUGHT BUBBLE (`5B` — Matte Ivory Cardstock + Red-Gold Brocade + Gold Coins!)
  // =========================================================================
  const thoughtBubbleGroup = new THREE.Group();
  thoughtBubbleGroup.name = 'paperCutThoughtBubble5B';
  thoughtBubbleGroup.visible = false;
  root.add(thoughtBubbleGroup);

  const paperWhiteMat = makeMat(0xf4efe2, { roughness: 0.92, emissive: 0x26221c, emissiveIntensity: 0.16 });
  const paperShadowMat = makeMat(0xdcd3bf, { roughness: 0.94 });
  const coinGoldMat = makeMat(0xdfab28, { roughness: 0.44, metalness: 0.32, emissive: 0x4a2f04, emissiveIntensity: 0.20 });
  const coinEdgeMat = makeMat(0xb68216, { roughness: 0.56, metalness: 0.24 });
  const robeRedMat = makeMat(0xb82822, { roughness: 0.84, emissive: 0x2a0605, emissiveIntensity: 0.12 });
  const robeGoldMat = makeMat(0xe0b23c, { roughness: 0.60, metalness: 0.18 });
  const pcSkinMat = makeMat(0xe8c49a, { roughness: 0.86 });
  const pcDarkMat = makeMat(0x221d1a, { roughness: 0.88 });

  const cloudPuffs = [
    [0.0, 0.06, 0.0, 0.48],
    [-0.36, 0.02, 0.0, 0.34],
    [0.36, 0.02, 0.0, 0.34],
    [-0.22, 0.28, 0.0, 0.30],
    [0.22, 0.28, 0.0, 0.30],
    [0.0, 0.36, 0.0, 0.32],
    [-0.24, -0.18, 0.0, 0.28],
    [0.24, -0.18, 0.0, 0.28],
    [0.0, -0.22, 0.0, 0.32],
  ];
  for (const [cx, cy, cz, cr] of cloudPuffs) {
    const back = new THREE.Mesh(new THREE.CylinderGeometry(cr, cr, 0.032, 16), paperShadowMat);
    back.rotation.x = Math.PI / 2;
    back.position.set(cx + 0.02, cy - 0.02, cz - 0.025);
    const front = new THREE.Mesh(new THREE.CylinderGeometry(cr * 0.96, cr * 0.96, 0.030, 16), paperWhiteMat);
    front.rotation.x = Math.PI / 2;
    front.position.set(cx, cy, cz);
    thoughtBubbleGroup.add(back, front);
  }
  for (const [tx, ty, tr] of [[-0.34, -0.44, 0.095], [-0.46, -0.58, 0.060]]) {
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(tr, tr, 0.028, 12), paperWhiteMat);
    dot.rotation.x = Math.PI / 2;
    dot.position.set(tx, ty, 0.0);
    thoughtBubbleGroup.add(dot);
  }

  // Gleaming pile of ancient square-holed gold coins (`đống tiền xu vuông lỗ`)
  function buildPaperCutCoin(x, y, z, r = 0.092) {
    const cg = new THREE.Group();
    cg.position.set(x, y, z);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.022, 14), coinGoldMat);
    disc.rotation.x = Math.PI / 2;
    const hole = new THREE.Mesh(new THREE.BoxGeometry(r * 0.56, r * 0.56, 0.028), paperWhiteMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, 0.010, 6, 14), coinEdgeMat);
    cg.add(disc, hole, rim);
    return cg;
  }
  const coinCoords = [
    [-0.28, -0.21, 0.026, 0.095],
    [-0.14, -0.22, 0.032, 0.100],
    [0.00, -0.21, 0.028, 0.102],
    [0.14, -0.22, 0.032, 0.100],
    [0.28, -0.21, 0.026, 0.095],
    [-0.20, -0.10, 0.036, 0.092],
    [-0.06, -0.09, 0.040, 0.094],
    [0.08, -0.09, 0.038, 0.094],
    [0.21, -0.10, 0.036, 0.092],
  ];
  for (const [cx, cy, cz, cr] of coinCoords) {
    thoughtBubbleGroup.add(buildPaperCutCoin(cx, cy, cz, cr));
  }

  // Miniature paper-cut Anh in rich red-gold brocade (`áo gấm đỏ thêu vàng`) raising arms in joy!
  const pcAnh = new THREE.Group();
  pcAnh.position.set(0, 0.06, 0.044);
  const pcRobe = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.19, 0.25, 4), robeRedMat);
  pcRobe.rotation.y = Math.PI / 4;
  pcRobe.scale.set(1.15, 1.0, 0.18);
  pcRobe.position.set(0, 0.02, 0);
  const pcGoldTrim = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.026), robeGoldMat);
  pcGoldTrim.position.set(0, 0.02, 0.014);
  const pcBelt = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.042, 0.028), robeGoldMat);
  pcBelt.position.set(0, -0.02, 0.015);
  const pcHead = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.028, 14), pcSkinMat);
  pcHead.rotation.x = Math.PI / 2;
  pcHead.position.set(0, 0.22, 0.010);
  const pcCap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.075, 0.032), pcDarkMat);
  pcCap.position.set(0, 0.30, 0.012);
  const pcCapGold = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.018, 0.036), robeGoldMat);
  pcCapGold.position.set(0, 0.275, 0.014);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.055, 0.022), robeRedMat);
    arm.position.set(side * 0.17, 0.11, 0.010);
    arm.rotation.z = side * 0.58;
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.012, 0.004), pcDarkMat);
    eye.position.set(side * 0.036, 0.235, 0.025);
    pcAnh.add(arm, eye);
  }
  const pcSmile = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.005, 5, 10, Math.PI), robeRedMat);
  pcSmile.rotation.z = Math.PI;
  pcSmile.position.set(0, 0.195, 0.025);
  pcAnh.add(pcRobe, pcGoldTrim, pcBelt, pcHead, pcCap, pcCapGold, pcSmile);
  thoughtBubbleGroup.add(pcAnh);

  // ==================== DETERMINISTIC STATE EVALUATION ====================

  function setState({
    t = 0,
    mode = 'roadside',
    // Stream lighting mood: `'day'` (21–35s) or `'sunset'` (64–70s historical buffalo-by-stream ending!)
    streamMood = 'day',
    // Continuous fish-sauce pour FX (`1A–1C`, `2A`, `5C` — works in `'roadside'` OR `'stream'` dryBankPourSpot!)
    saucePour = 0,
    saucePuddle = 0,
    sauceRewind = 0,
    sauceOrigin = [0.42, 0.78, 0.26],
    sauceTarget = null,
    // Tree FX (`3A–3C`)
    pluckFruitVisible = true,
    treeSunbeams = 0.85,
    // Stream FX (`4A–5B`, `5D`, `64–70s`)
    sunSparkles = 0,
    wheelSpeed = 0.32,
    // Thought bubble (`5B`)
    thoughtBubble = 0,
    thoughtBubblePos = [0.55, 2.05, 0.35],
    thoughtBubbleYaw = 0,
  } = {}) {
    const safeT = Number(t) || 0;
    const rawM = String(mode || 'roadside').toLowerCase();
    // Strictly historical: gracefully remap any legacy `'sens'` call to golden sunset natural stream!
    const m = rawM === 'sens' ? 'stream' : rawM;
    const effectiveStreamMood = rawM === 'sens' ? 'sunset' : String(streamMood || 'day').toLowerCase();

    roadsideGroup.visible = m === 'roadside';
    passGroup.visible = m === 'pass';
    treeGroup.visible = m === 'tree';
    streamGroup.visible = m === 'stream';
    marketGroup.visible = m === 'market';
    sunsetGroup.visible = m === 'sunset';

    // --- 1. Continuous Glossy Fish-Sauce Liquid Tube, Froth Bubbles & Dry-Earth Puddle ---
    const pour = clamp(Number(saucePour) || 0, 0, 1);
    const pud = clamp(Number(saucePuddle) || 0, 0, 1);
    const rev = clamp(Number(sauceRewind) || 0, 0, 1);
    const showSauce = (m === 'roadside' || m === 'stream') && (pour > 0.02 || pud > 0.02 || rev > 0.02);
    sauceFxGroup.visible = showSauce;

    if (showSauce) {
      const ox = Number(sauceOrigin[0] ?? 0.42);
      const oy = Number(sauceOrigin[1] ?? 0.78);
      const oz = Number(sauceOrigin[2] ?? 0.26);
      const defTgt = m === 'stream' ? ABM_ANCHORS.stream.dryBankPourSpot : ABM_ANCHORS.roadside.puddlePos;
      const gx = Number(sauceTarget ? (sauceTarget[0] ?? defTgt.x) : defTgt.x);
      const gy = Number(sauceTarget ? (sauceTarget[1] ?? defTgt.y) : defTgt.y);
      const gz = Number(sauceTarget ? (sauceTarget[2] ?? defTgt.z) : defTgt.z);

      const dirSign = rev > 0.02 ? -1 : 1;
      const uStart = 0.0;
      const uEnd = rev > 0.02 ? clamp(1.0 - rev * 0.94, 0, 1) : pour;
      liquidTube.updateCurve(ox, oy, oz, gx, gy + 0.012, gz, uStart, uEnd, safeT, dirSign);

      const impactStr = Math.max(pour * smoothstep(0.45, 0.90, pour), rev * (1 - rev) * 2.1);
      // Animated froth/foam ring right around dry-earth impact point!
      for (let i = 0; i < sauceFroth.length; i++) {
        const fr = sauceFroth[i];
        fr.mesh.visible = impactStr > 0.04;
        if (fr.mesh.visible) {
          const cyc = ((safeT * 1.65 * dirSign + fr.phase) % 1.0 + 1.0) % 1.0;
          const r = lerp(fr.minR, fr.maxR, cyc);
          fr.mesh.position.set(gx + Math.cos(fr.ang) * r, gy + 0.014 + Math.sin(cyc * Math.PI) * 0.012, gz + Math.sin(fr.ang) * r);
          const sc = fr.sc * Math.sin(cyc * Math.PI) * impactStr;
          fr.mesh.scale.set(sc * 1.15, sc * 0.65, sc * 1.15);
        }
      }
      // Glossy amber splash droplets arcing off dry earth
      for (let i = 0; i < sauceDrops.length; i++) {
        const dr = sauceDrops[i];
        dr.mesh.visible = impactStr > 0.04;
        if (dr.mesh.visible) {
          const cyc = ((safeT * 2.1 * dirSign + dr.phase) % 1.0 + 1.0) % 1.0;
          dr.mesh.position.set(
            gx + dr.vx * cyc,
            gy + Math.max(0.015, dr.vy * cyc - 1.45 * cyc * cyc),
            gz + dr.vz * cyc
          );
          dr.mesh.scale.setScalar(dr.sc * Math.sin(cyc * Math.PI) * impactStr);
        }
      }

      const effPud = clamp(pud * (1.0 - rev * 0.95), 0, 1);
      puddleCore.visible = effPud > 0.02;
      puddleSoak.visible = effPud > 0.02;
      if (effPud > 0.02) {
        const sc = smoothstep(0, 1, effPud);
        puddleCore.position.set(gx, gy + 0.008, gz);
        puddleSoak.position.set(gx, gy + 0.004, gz);
        puddleCore.scale.set(sc * (0.97 + 0.03 * Math.sin(safeT * 5.0)), 1, sc * 0.88);
        puddleSoak.scale.set(sc * 1.16, 1, sc * 1.04);
      }
    }

    // --- 2. Historical Mountain Pass Drifting Sunlit Trail Dust ---
    if (passGroup.visible) {
      for (let i = 0; i < ancientTrail.trailDust.length; i++) {
        const td = ancientTrail.trailDust[i];
        const cyc = (safeT * 0.25 * td.spd + td.ph) % 1.0;
        td.mesh.position.set(
          td.bx + Math.sin(safeT * td.spd + td.ph) * 0.42,
          td.by + cyc * 0.65,
          td.bz + Math.cos(safeT * td.spd * 0.8 + td.ph) * 0.38
        );
        td.mesh.scale.setScalar(td.sc * Math.sin(cyc * Math.PI));
      }
    }

    // --- 3. Roadside Mắc Kham Tree Sunbeams & Reachable Thumb-Tip Fruit ---
    if (treeGroup.visible) {
      heroPluckFruit.visible = !!pluckFruitVisible;
      const sb = clamp(Number(treeSunbeams) || 0, 0, 1);
      treeSunbeamGroup.visible = sb > 0.02;
      treeSunUniforms.uOpacity.value = sb * 0.26;
      treeSunUniforms.uTime.value = safeT;
      tpMat.opacity = sb * 0.72;
      for (let i = 0; i < treePollen.length; i++) {
        const tp = treePollen[i];
        tp.mesh.position.set(
          tp.bx + Math.sin(safeT * tp.spd + tp.ph) * 0.14,
          tp.by + Math.cos(safeT * tp.spd * 0.7 + tp.ph) * 0.10,
          tp.bz + Math.sin(safeT * tp.spd * 0.5 - tp.ph) * 0.12
        );
      }
    }

    // --- 4. Natural Pebble Stream (1 Distant Muted Bamboo Wheel + Sparkles) ---
    if (streamGroup.visible) {
      crystalWaterUniforms.uTime.value = safeT;
      const spd = Number(wheelSpeed) || 0.32;
      for (let i = 0; i < waterWheels.length; i++) {
        const ww = waterWheels[i];
        ww.node.rotation.z = ww.baseRotZ - safeT * spd;
      }
      const sp = clamp(Number(sunSparkles) || 0, 0, 1);
      for (let i = 0; i < streamSparkles.length; i++) {
        const sk = streamSparkles[i];
        sk.mesh.visible = sp > 0.02;
        if (sk.mesh.visible) {
          const cyc = (safeT * 0.55 + sk.ph) % 1.0;
          const twinkle = Math.sin(cyc * Math.PI) * (0.65 + 0.35 * Math.sin(safeT * 7.5 + sk.ph));
          sk.mesh.position.set(
            sk.bx + Math.sin(safeT * sk.spd + sk.ph) * 0.12,
            sk.by + cyc * 0.45,
            sk.bz + Math.cos(safeT * sk.spd + sk.ph) * 0.10
          );
          sk.mesh.rotation.y = safeT * 2.4 + sk.ph;
          sk.mesh.scale.setScalar(Math.max(0.001, sk.sc * twinkle * sp));
        }
      }
    }

    // --- 5. Ancient Highland Market Living Details (Woodsmoke, Dappled Sun Rays, Indigo Cloth, Scale, Pack Horse!) ---
    if (marketGroup.visible) {
      mkSunUniforms.uTime.value = safeT;
      for (let i = 0; i < mkSunMotes.length; i++) {
        const mt = mkSunMotes[i];
        mt.mesh.position.set(
          mt.bx + Math.sin(safeT * mt.spd + mt.ph) * 0.18,
          mt.by + Math.cos(safeT * mt.spd * 0.7 + mt.ph) * 0.14,
          mt.bz + Math.sin(safeT * mt.spd * 0.5 - mt.ph) * 0.16
        );
      }
      for (let i = 0; i < woodsmokePuffs.length; i++) {
        const sm = woodsmokePuffs[i];
        const cyc = (safeT * 0.11 + sm.ph) % 1.0;
        sm.mesh.position.set(
          sm.ox + cyc * sm.driftX * 1.8 + Math.sin(safeT * 0.9 + sm.ph * 6.0) * 0.22,
          sm.oy + cyc * 5.2,
          sm.oz - cyc * 0.6
        );
        sm.mesh.scale.setScalar(sm.sc * lerp(0.55, 2.25, cyc));
        sm.mesh.material.opacity = Math.sin(cyc * Math.PI) * 0.22;
      }
      for (let i = 0; i < hangingCloths.length; i++) {
        const hc = hangingCloths[i];
        hc.mesh.rotation.x = Math.sin(safeT * 1.45 + hc.ph) * 0.07;
      }
      beamScale.beamGroup.rotation.z = Math.sin(safeT * 1.2) * 0.05;
      packHorse.headPivot.rotation.x = Math.sin(safeT * 0.85) * 0.14;
      packHorse.headPivot.rotation.y = Math.sin(safeT * 0.52 + 1.1) * 0.12;
      packHorse.tailPivot.rotation.z = Math.sin(safeT * 2.6) * 0.22;
    }

    // --- 6. Paper-Cut Thought Bubble (`5B`) ---
    const tb = clamp(Number(thoughtBubble) || 0, 0, 1);
    thoughtBubbleGroup.visible = tb > 0.02;
    if (thoughtBubbleGroup.visible) {
      const pop = smoothstep(0, 1, tb);
      const bob = Math.sin(safeT * 3.4) * 0.04;
      thoughtBubbleGroup.position.set(
        Number(thoughtBubblePos[0] ?? 0.55),
        Number(thoughtBubblePos[1] ?? 2.05) + bob,
        Number(thoughtBubblePos[2] ?? 0.35)
      );
      thoughtBubbleGroup.rotation.y = Number(thoughtBubbleYaw ?? 0);
      thoughtBubbleGroup.scale.setScalar(Math.max(0.01, pop * (0.96 + 0.04 * Math.sin(safeT * 5.2))));
      pcAnh.position.y = 0.06 + Math.abs(Math.sin(safeT * 4.5)) * 0.035;
    }

    // --- 7. Unified Natural Earthy Lighting & Sky Moods (ZERO Cyan Bounce, Constant Light Rig!) ---
    if (m === 'roadside' || m === 'tree') {
      skyUniforms.uTop.value.set('#4482bf');
      skyUniforms.uHorizon.value.set('#dceaf2');
      skyUniforms.uBottom.value.set('#6e8252');
      skyUniforms.uSunDir.value.set(16, 26, 18).normalize();
      skyUniforms.uSunColor.value.set('#fff0c6');
      skyUniforms.uSunGlow.value = m === 'tree' ? 0.62 : 0.38;
      scene.fog.color.setHex(0xd6e4ec);
      scene.fog.near = 38;
      scene.fog.far = 165;
      if (renderer) renderer.toneMappingExposure = 1.05;

      hemiLight.color.setHex(0xdcebf6);
      hemiLight.groundColor.setHex(0x75644a);
      hemiLight.intensity = 1.22;
      keyLight.color.setHex(0xffefd0);
      keyLight.intensity = 2.18;
      keyLight.position.set(14, 24, 16);
      fillLight.color.setHex(0xb8d4eb);
      fillLight.intensity = 0.80;
      rimLight.color.setHex(0xffe0a8);
      rimLight.intensity = 0.62;
      accentLightA.intensity = 0;
      accentLightB.intensity = 0;
    } else if (m === 'pass') {
      // Warm hot midday sunlight over the historical red-earth mountain trail (6–12s)
      skyUniforms.uTop.value.set('#4c88c4');
      skyUniforms.uHorizon.value.set('#ebeae0');
      skyUniforms.uBottom.value.set('#6f7e50');
      skyUniforms.uSunDir.value.set(16, 68, 52).normalize();
      skyUniforms.uSunColor.value.set('#fff2cc');
      skyUniforms.uSunGlow.value = 0.72;
      scene.fog.color.setHex(0xe2e6e4);
      scene.fog.near = 84;
      scene.fog.far = 285;
      if (renderer) renderer.toneMappingExposure = 1.07;

      hemiLight.color.setHex(0xe6eef4);
      hemiLight.groundColor.setHex(0x6c6044);
      hemiLight.intensity = 1.32;
      keyLight.color.setHex(0xfff1d2);
      keyLight.intensity = 2.40;
      keyLight.position.set(16, 68, 52);
      fillLight.color.setHex(0xd0e2f0);
      fillLight.intensity = 0.94;
      rimLight.color.setHex(0xffe4b2);
      rimLight.intensity = 0.54;
      accentLightA.intensity = 0;
      accentLightB.intensity = 0;
    } else if (m === 'stream') {
      if (effectiveStreamMood === 'sunset') {
        // NEW HISTORICAL ENDING (64–70s): Warm golden Cao Bằng sunset by the natural stream + open dusk-gold sky!
        skyUniforms.uTop.value.set('#385c94');
        skyUniforms.uHorizon.value.set('#f0bd7a');
        skyUniforms.uBottom.value.set('#7a5b3a');
        skyUniforms.uSunDir.value.set(-34, 14, -46).normalize();
        skyUniforms.uSunColor.value.set('#ffd27a');
        skyUniforms.uSunGlow.value = 0.92;
        scene.fog.color.setHex(0xdcb88e);
        scene.fog.near = 36;
        scene.fog.far = 155;
        if (renderer) renderer.toneMappingExposure = 1.05;

        crystalWaterUniforms.uTintA.value.setHex(0x4a6c5e);
        crystalWaterUniforms.uTintB.value.setHex(0xc49c6e);
        crystalWaterUniforms.uGlintCol.value.setHex(0xffe09c);

        hemiLight.color.setHex(0xd2c0d8);
        hemiLight.groundColor.setHex(0x8c623c);
        hemiLight.intensity = 1.12;
        keyLight.color.setHex(0xffbe64);
        keyLight.intensity = 2.55;
        keyLight.position.set(-28, 16, 18);
        fillLight.color.setHex(0x9cb4d6);
        fillLight.intensity = 0.78;
        rimLight.color.setHex(0xffd282);
        rimLight.intensity = 0.88;
        // STRICTLY ZERO cyan/green upward bounce light!
        accentLightA.intensity = 0;
        accentLightB.intensity = 0;
      } else {
        // Natural sunlit daytime mountain pebble stream (21–35s) — ZERO cyan/green upward bounce!
        skyUniforms.uTop.value.set('#4c8bc4');
        skyUniforms.uHorizon.value.set('#e2eef2');
        skyUniforms.uBottom.value.set('#647a4e');
        skyUniforms.uSunDir.value.set(22, 42, 32).normalize();
        skyUniforms.uSunColor.value.set('#fff3d4');
        skyUniforms.uSunGlow.value = 0.48;
        scene.fog.color.setHex(0xdce8ec);
        scene.fog.near = 40;
        scene.fog.far = 165;
        if (renderer) renderer.toneMappingExposure = 1.06;

        crystalWaterUniforms.uTintA.value.setHex(0x3a7a6c);
        crystalWaterUniforms.uTintB.value.setHex(0x74a896);
        crystalWaterUniforms.uGlintCol.value.setHex(0xf8f6e8);

        hemiLight.color.setHex(0xdcecf6);
        hemiLight.groundColor.setHex(0x6f624a);
        hemiLight.intensity = 1.24;
        keyLight.color.setHex(0xfff1d4);
        keyLight.intensity = 2.22;
        keyLight.position.set(22, 42, 32);
        fillLight.color.setHex(0xc2dcf0);
        fillLight.intensity = 0.86;
        rimLight.color.setHex(0xffe8c2);
        rimLight.intensity = 0.56;
        // STRICTLY OFF (`A4`): ZERO cyan upward glow on Anh's pants, face, or tunic hem!
        accentLightA.intensity = 0;
        accentLightB.intensity = 0;
      }
    } else if (m === 'market') {
      // Warm sunlit highland village market (bright golden ground bounce -> thatch undersides & banyan canopies glow!)
      skyUniforms.uTop.value.set('#5a94c8');
      skyUniforms.uHorizon.value.set('#eceae0');
      skyUniforms.uBottom.value.set('#9e8868');
      skyUniforms.uSunDir.value.set(18, 34, 26).normalize();
      skyUniforms.uSunColor.value.set('#fff3d4');
      skyUniforms.uSunGlow.value = 0.48;
      scene.fog.color.setHex(0xdfe6e4);
      scene.fog.near = 38;
      scene.fog.far = 152;
      if (renderer) renderer.toneMappingExposure = 1.12;

      hemiLight.color.setHex(0xeef5fc);
      hemiLight.groundColor.setHex(0xc8a478);
      hemiLight.intensity = 1.58;
      keyLight.color.setHex(0xfff2d2);
      keyLight.intensity = 2.22;
      keyLight.position.set(18, 34, 26);
      fillLight.color.setHex(0xdce8f4);
      fillLight.intensity = 1.24;
      rimLight.color.setHex(0xffe8b8);
      rimLight.intensity = 0.88;
      // Warm front-fill + warm upward earth-bounce illuminating thatch undersides & banyan canopy cleanly!
      accentLightA.color.setHex(0xffebc8);
      accentLightA.position.set(0.2, 2.2, 3.6);
      accentLightA.intensity = 5.4;
      accentLightB.color.setHex(0xffe0a4);
      accentLightB.position.set(-0.6, 1.35, -2.4);
      accentLightB.intensity = 10.5;
    } else if (m === 'sunset') {
      // Blazing golden-hour Cao Bằng stilt haystacks & red-earth trail (62–64s!)
      skyUniforms.uTop.value.set('#2c66b2');
      skyUniforms.uHorizon.value.set('#f2c07a');
      skyUniforms.uBottom.value.set('#845a30');
      skyUniforms.uSunDir.value.set(-62, 16, 18).normalize();
      skyUniforms.uSunColor.value.set('#ffd06e');
      skyUniforms.uSunGlow.value = 0.96;
      scene.fog.color.setHex(0xdcb88c);
      scene.fog.near = 60;
      scene.fog.far = 235;
      if (renderer) renderer.toneMappingExposure = 1.05;

      hemiLight.color.setHex(0xa8c2e2);
      hemiLight.groundColor.setHex(0xa26c32);
      hemiLight.intensity = 1.08;
      keyLight.color.setHex(0xffb84e);
      keyLight.intensity = 2.85;
      keyLight.position.set(-62, 16, 18);
      fillLight.color.setHex(0x88acd8);
      fillLight.intensity = 0.80;
      rimLight.color.setHex(0xffcf78);
      rimLight.intensity = 0.95;
      accentLightA.intensity = 0;
      accentLightB.intensity = 0;
    }
  }

  setState({ t: 0, mode: 'roadside' });

  return {
    scene,
    root,
    anchors: ABM_ANCHORS,
    groups: {
      roadside: roadsideGroup,
      pass: passGroup,
      tree: treeGroup,
      stream: streamGroup,
      market: marketGroup,
      sunset: sunsetGroup,
      thoughtBubble: thoughtBubbleGroup,
      sauceFx: sauceFxGroup,
    },
    lights: {
      hemi: hemiLight,
      key: keyLight,
      fill: fillLight,
      rim: rimLight,
      accentA: accentLightA,
      accentB: accentLightB,
    },
    waterWheels,
    getPassRoadPoint,
    getSunsetLanePoint,
    ready: Promise.resolve(),
    setState,
  };
}
