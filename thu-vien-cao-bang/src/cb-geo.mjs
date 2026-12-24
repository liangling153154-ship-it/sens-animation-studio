/**
 * Cao Bằng Low-Poly 3D Procedural Geometry & Material Kit (`cb-geo.mjs`)
 *
 * Shared zero-texture kit for all 8 scenes in `thu-vien-cao-bang/`:
 *   - 100% pure sculptural flat-shaded / vertex-colored / multi-material PBR geometry
 *   - STRICTLY ZERO images, ZERO bitmaps, ZERO procedural 2D texture maps (`images === 0`, `textures === 0` in `.glb`)
 *   - 100% deterministic (mulberry32 seeded PRNG only)
 *   - 100% NaN-safe (guarded `toNonIndexed()`, flat-tipped CylinderGeometry — zero pointed cones!)
 *   - sRGB-calibrated linear vertex colors for authentic Cao Bằng emerald karst, grey-ochre limestone,
 *     terracotta yin-yang tile roofs, jade-ochre streams, and indigo-crimson highland attire.
 *
 * Every builder takes `THREE` as its first parameter so this module runs identically
 * in Node glTF exporters and browser viewers without import-map coupling.
 */

// ==================== DETERMINISTIC PRNG & MATH ====================

export function mulberry32(seed = 1337) {
  let a = (Number(seed) || 1337) >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function smoothstep(e0, e1, x) {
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

export function valueNoise2D(x, y, seed = 1337) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hashInt3(xi, yi, 0, seed);
  const b = hashInt3(xi + 1, yi, 0, seed);
  const c = hashInt3(xi, yi + 1, 0, seed);
  const d = hashInt3(xi + 1, yi + 1, 0, seed);
  return lerp(lerp(a, b, u), lerp(c, d, u), v);
}

export function fbm2D(x, y, seed = 1337) {
  return (
    valueNoise2D(x, y, seed) * 0.55 +
    valueNoise2D(x * 2.03 + 11.7, y * 2.03 - 7.3, seed + 19) * 0.29 +
    valueNoise2D(x * 4.07 - 5.1, y * 4.07 + 13.9, seed + 47) * 0.16
  );
}

export function valueNoise3D(x, y, z, seed = 1337) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const zi = Math.floor(z);
  const xf = x - xi;
  const yf = y - yi;
  const zf = z - zi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const w = zf * zf * (3 - 2 * zf);

  const c000 = hashInt3(xi, yi, zi, seed);
  const c100 = hashInt3(xi + 1, yi, zi, seed);
  const c010 = hashInt3(xi, yi + 1, zi, seed);
  const c110 = hashInt3(xi + 1, yi + 1, zi, seed);
  const c001 = hashInt3(xi, yi, zi + 1, seed);
  const c101 = hashInt3(xi + 1, yi, zi + 1, seed);
  const c011 = hashInt3(xi, yi + 1, zi + 1, seed);
  const c111 = hashInt3(xi + 1, yi + 1, zi + 1, seed);

  const x00 = lerp(c000, c100, u);
  const x10 = lerp(c010, c110, u);
  const x01 = lerp(c001, c101, u);
  const x11 = lerp(c011, c111, u);
  return lerp(lerp(x00, x10, v), lerp(x01, x11, v), w);
}

export function fbm3D(x, y, z, seed = 1337) {
  return (
    valueNoise3D(x, y, z, seed) * 0.56 +
    valueNoise3D(x * 2.07 + 7.3, y * 2.07 - 4.1, z * 2.07 + 13.1, seed + 29) * 0.29 +
    valueNoise3D(x * 4.13 - 9.2, y * 4.13 + 6.8, z * 4.13 - 3.7, seed + 71) * 0.15
  );
}

// ==================== CAO BẰNG SIGNATURE COLOR PALETTE ====================

export const CB_PALETTE = Object.freeze({
  // Forested limestone karst canopy greens
  jungleDeep: 0x1c4824,
  jungleMid: 0x29612f,
  jungleBright: 0x3b7c34,
  jungleSun: 0x4f913d,
  meadowGreen: 0x6ba644,
  riceGold: 0xd9b842,
  riceGreen: 0x7cb342,

  // Exposed karst limestone & Khuổi Ky stone walls
  cliffDark: 0x62696f,
  cliffGrey: 0x7e858b,
  cliffPale: 0x9b9f9e,
  cliffOchre: 0x998768,
  stoneWallDark: 0x6e716d,
  stoneWallMid: 0x8e9089,
  stoneWallWarm: 0xb0a793,
  stonePlaster: 0xd6c7a4,

  // Yin-yang clay tiles & highland timber
  tileRed: 0x9c4e36,
  tileBrown: 0x7f4230,
  tileWarm: 0xb35f42,
  tileMoss: 0x65553e,
  timberDark: 0x4f3521,
  timberMid: 0x785334,
  timberWarm: 0xa67a4b,
  bambooGreen: 0x6b8343,
  bambooDry: 0xb79b58,
  strawGold: 0xc99640,
  strawDeep: 0x996b2b,

  // Cao Bằng rivers & springs (Quây Sơn, Phong Nậm, Mắt Thần, Mỏ Nước Thần)
  waterDeep: 0x164a56,
  waterJade: 0x2d7f74,
  waterTurquoise: 0x46a29a,
  waterOchre: 0xb39456,

  // Atmospheric mountain mist
  mistBlue: 0x78a5c8,
  mistPale: 0xc2d8e8,
  mistGold: 0xe6c89a,

  // Tày / Nùng / Dao traditional indigo attire & market embroidery
  indigoCloth: 0x171b24,
  indigoFold: 0x222836,
  trimRed: 0xd6242c,
  trimGreen: 0x22994a,
  trimWhite: 0xeae8e0,
  silverMetal: 0xd6dce4,
  brocadeMagenta: 0xd92682,
  brocadeYellow: 0xf0be28,
  skinWarm: 0xe6b692,
});

// ==================== SHARED ZERO-TEXTURE MATERIAL CACHE ====================

const matCacheByThree = new WeakMap();

function getCache(THREE) {
  let map = matCacheByThree.get(THREE);
  if (!map) {
    map = new Map();
    matCacheByThree.set(THREE, map);
  }
  return map;
}

/**
 * Create/reuse a strictly texture-free flat-shaded PBR MeshStandardMaterial.
 * Keeps `.glb` material counts lean and guarantees `images === 0, textures === 0`.
 */
export function makeMat(THREE, hex = 0x888888, opts = {}) {
  const {
    roughness = 0.86,
    metalness = 0.02,
    flatShading = true,
    vertexColors = false,
    transparent = false,
    opacity = 1.0,
    side = THREE.FrontSide,
    emissive = 0x000000,
    emissiveIntensity = 0.0,
    name = '',
  } = opts;

  const key = [
    hex,
    roughness.toFixed(2),
    metalness.toFixed(2),
    flatShading ? 1 : 0,
    vertexColors ? 1 : 0,
    transparent ? 1 : 0,
    opacity.toFixed(2),
    side,
    emissive,
    emissiveIntensity.toFixed(2),
  ].join('|');

  const cache = getCache(THREE);
  if (cache.has(key)) return cache.get(key);

  const mat = new THREE.MeshStandardMaterial({
    color: vertexColors ? 0xffffff : hex,
    roughness,
    metalness,
    flatShading,
    vertexColors,
    transparent: transparent || opacity < 0.999,
    opacity,
    side,
    emissive: new THREE.Color(emissive),
    emissiveIntensity,
  });
  if (name) mat.name = name;
  cache.set(key, mat);
  return mat;
}

export function makeVertexColorMat(THREE, opts = {}) {
  return makeMat(THREE, 0xffffff, {
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true,
    ...opts,
    vertexColors: true,
  });
}

/**
 * Unindex geometry safely (avoiding NaN normals) and paint per-face vertex colors.
 * `faceColorFn(cx, cy, cz, nx, ny, nz, faceIndex, outColor)` receives centroid & face normal.
 */
export function colorGeometryFaces(THREE, rawGeo, faceColorFn) {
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

// ==================== 1. SIGNATURE CAO BẰNG KARST DOME GENERATOR ====================

/**
 * Build an authentic Cao Bằng rounded-dome karst mogote ("núi đá vôi chỏm tròn Cao Bằng").
 *
 * Profile: `h(r) = height * (1 - r^power)^domeCurve` (broad forested bell-dome summit, NEVER a sharp Alps cone!).
 * Automatically paints exposed steep grey/ochre limestone cliff faces where slope is steep or along karst fracture
 * bands, layered tropical jungle greens across upper domes/foothills, and optional distant atmospheric haze tint.
 *
 * @param {object} THREE
 * @param {object} opts
 * @returns {THREE.Group}
 */
export function buildKarstDome(THREE, opts = {}) {
  const {
    radiusX = 12,
    radiusZ = 10,
    height = 18,
    radialSegs = 24,
    ringSegs = 14,
    bellExponent = 1.48, // Authentic Cao Bằng haystack-mogote curve (1.25 = fuller dome, 1.85 = steeper peaked tower)
    ridgeStrength = 0.22,
    cliffSlopeThreshold = 0.56,
    cliffExposure = 0.34, // 0 = 100% lush green forested dome, 0.35 = authentic Cao Bằng mix, 0.85 = sheer exposed limestone cliffs
    hazeAmount = 0.0, // 0 = foreground vivid, 0.35..0.75 = receding misty Cao Bằng ridge
    hazeColor = CB_PALETTE.mistBlue,
    canopyTufts = true,
    tuftCount = 12,
    tuftScale = 0.72,
    seed = 101,
    sinkY = -0.35,
  } = opts;

  const rand = mulberry32(seed);
  const group = new THREE.Group();
  group.name = opts.name || `karstDome_${seed}`;

  const vertices = [];
  const indices = [];
  const rings = Math.max(6, ringSegs);
  const segs = Math.max(12, radialSegs);

  const phaseA = rand() * Math.PI * 2;
  const phaseB = rand() * Math.PI * 2;
  const ridgeFreqA = 2 + Math.floor(rand() * 3);
  const ridgeFreqB = 4 + Math.floor(rand() * 3);
  const asymX = (rand() - 0.5) * 0.16;
  const asymZ = (rand() - 0.5) * 0.16;

  function evalDomeSurface(rNorm, theta) {
    // Organic karst ridge lobes widening gracefully toward foothills
    const lobe =
      1.0 +
      Math.sin(theta * ridgeFreqA + phaseA) * ridgeStrength * 0.62 +
      Math.cos(theta * ridgeFreqB + phaseB) * ridgeStrength * 0.38;
    const baseR = rNorm * lerp(0.84, lobe, smoothstep(0.08, 0.85, rNorm));
    const ux = Math.cos(theta) * baseR;
    const uz = Math.sin(theta) * baseR;

    const px = ux * radiusX + asymX * radiusX * (1.0 - rNorm);
    const pz = uz * radiusZ + asymZ * radiusZ * (1.0 - rNorm);

    // Authentic Cao Bằng haystack/mogote profile: broad rounded dome summit -> steep convex shoulders -> wide flared foothills!
    const bell = Math.pow(Math.max(0, Math.cos(clamp(rNorm, 0, 1) * Math.PI * 0.5)), bellExponent);
    const foothillApron = 0.14 * Math.pow(Math.max(0, 1.0 - rNorm), 2.2) * smoothstep(0.45, 0.92, rNorm);
    const baseH = clamp(bell + foothillApron, 0, 1);

    // Craggy multi-octave karst ridges & occasional sheer rock rib steps
    const n3 = fbm3D(ux * 2.2 + 3.2, baseH * 2.4, uz * 2.2 - 1.9, seed + 17) - 0.5;
    const crag = n3 * height * 0.18 * smoothstep(0.05, 0.32, rNorm) * smoothstep(1.0, 0.82, rNorm);
    const buttress =
      Math.max(0, Math.sin(theta * (ridgeFreqA + 1) + phaseB * 1.3)) *
      smoothstep(0.22, 0.58, rNorm) *
      smoothstep(0.92, 0.62, rNorm) *
      height *
      0.09;

    const py = rNorm >= 0.999 ? sinkY : Math.max(sinkY, baseH * height + crag + buttress);
    return [px, py, pz];
  }

  // Summit center vertex (broad rounded dome crest — NEVER a needle!)
  const summitNoise = (fbm2D(1.3, 2.7, seed + 5) - 0.5) * height * 0.03;
  vertices.push(asymX * radiusX, height + summitNoise, asymZ * radiusZ);

  for (let ri = 1; ri <= rings; ri++) {
    const rNorm = ri / rings;
    for (let si = 0; si < segs; si++) {
      const theta = (si / segs) * Math.PI * 2;
      const [px, py, pz] = evalDomeSurface(rNorm, theta);
      vertices.push(px, py, pz);
    }
  }

  // Summit cap fan
  for (let si = 0; si < segs; si++) {
    const next = (si + 1) % segs;
    indices.push(0, 1 + next, 1 + si);
  }
  // Ring quads
  for (let ri = 1; ri < rings; ri++) {
    const rowA = 1 + (ri - 1) * segs;
    const rowB = 1 + ri * segs;
    for (let si = 0; si < segs; si++) {
      const next = (si + 1) % segs;
      const a = rowA + si;
      const b = rowA + next;
      const c = rowB + si;
      const d = rowB + next;
      indices.push(a, b, d);
      indices.push(a, d, c);
    }
  }

  const baseGeo = new THREE.BufferGeometry();
  baseGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  baseGeo.setIndex(indices);

  // Per-face Cao Bằng lush emerald jungle canopy (75-85%) + vertical grey/ochre karst cliff scars (15-25%) + mist haze!
  const cJungleDeep = new THREE.Color(CB_PALETTE.jungleDeep);
  const cJungleMid = new THREE.Color(CB_PALETTE.jungleMid);
  const cJungleBright = new THREE.Color(CB_PALETTE.jungleBright);
  const cJungleSun = new THREE.Color(CB_PALETTE.jungleSun);
  const cCliffDark = new THREE.Color(CB_PALETTE.cliffDark);
  const cCliffGrey = new THREE.Color(CB_PALETTE.cliffGrey);
  const cCliffPale = new THREE.Color(CB_PALETTE.cliffPale);
  const cCliffOchre = new THREE.Color(CB_PALETTE.cliffOchre);
  const cHaze = new THREE.Color(hazeColor);
  const cTmp = new THREE.Color();

  const coloredGeo = colorGeometryFaces(THREE, baseGeo, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const hNorm = clamp(cy / Math.max(0.1, height), 0, 1);
    const nPatch = fbm3D(cx * 0.16, cy * 0.18, cz * 0.16, seed + 101);
    const nFrac = fbm3D(cx * 0.30 + 5.1, cy * 0.08, cz * 0.30 - 3.3, seed + 211); // vertical rock scar streaks

    // Rich layered Cao Bằng tropical forest greens
    if (nPatch < 0.35) {
      outCol.copy(cJungleDeep).lerp(cJungleMid, nPatch / 0.35);
    } else if (nPatch < 0.72) {
      outCol.copy(cJungleMid).lerp(cJungleBright, (nPatch - 0.35) / 0.37);
    } else {
      outCol.copy(cJungleBright).lerp(cJungleSun, (nPatch - 0.72) / 0.28);
    }
    if (hNorm < 0.20) outCol.lerp(cJungleDeep, (1 - hNorm / 0.20) * 0.24);
    if (hNorm > 0.70 && ny > 0.45) outCol.lerp(cJungleSun, smoothstep(0.70, 0.96, hNorm) * 0.25);

    // Exposed grey/warm-ochre limestone cliff bands appear selectively on steep rocky fracture scars!
    const steepness = 1.0 - clamp(ny, 0, 1);
    const effThresh = lerp(cliffSlopeThreshold + 0.16, cliffSlopeThreshold - 0.16, clamp(cliffExposure, 0, 1));
    const slopeMask = smoothstep(effThresh - 0.08, effThresh + 0.18, steepness);
    // Fracture mask keeps cliffs in organic vertical strata bands rather than painting whole dome grey!
    const fracThresh = lerp(0.72, 0.38, clamp(cliffExposure, 0, 1));
    const fracMask = smoothstep(fracThresh - 0.10, fracThresh + 0.16, nFrac);
    const midBand = smoothstep(0.16, 0.34, hNorm) * smoothstep(0.92, 0.62, hNorm);
    const rockMix = clamp(slopeMask * fracMask * midBand * (0.65 + cliffExposure * 0.55), 0, 0.95);

    if (rockMix > 0.06) {
      if (nFrac > 0.68) {
        cTmp.copy(cCliffPale).lerp(cCliffOchre, smoothstep(0.68, 0.90, nFrac) * 0.55);
      } else if (nPatch > 0.46) {
        cTmp.copy(cCliffGrey).lerp(cCliffPale, (nPatch - 0.46) * 1.3);
      } else {
        cTmp.copy(cCliffDark).lerp(cCliffGrey, nPatch * 1.8);
      }
      outCol.lerp(cTmp, rockMix);
    }

    const jitter = (hashInt3(fIdx, seed, 7, seed + 3) - 0.5) * 0.04;
    outCol.offsetHSL(0, 0, jitter);

    // Atmospheric Cao Bằng blue-green valley haze for distant ridges
    if (hazeAmount > 0.001) {
      const mistWeight = clamp(hazeAmount * lerp(1.14, 0.84, hNorm), 0, 0.92);
      outCol.lerp(cHaze, mistWeight);
    }
  });

  const domeMesh = new THREE.Mesh(coloredGeo, makeVertexColorMat(THREE, { roughness: 0.91 }));
  domeMesh.castShadow = hazeAmount < 0.35;
  domeMesh.receiveShadow = true;
  group.add(domeMesh);

  // Softly embedded low-poly forest crown tufts hugging upper dome crest & forested shoulders (skipped on misty far ridges!)
  if (canopyTufts && tuftCount > 0 && hazeAmount < 0.35) {
    const tuftMatA = makeMat(
      THREE,
      new THREE.Color(CB_PALETTE.jungleMid).lerp(cHaze, hazeAmount * 0.92).getHex(),
      { roughness: 0.90 }
    );
    const tuftMatB = makeMat(
      THREE,
      new THREE.Color(CB_PALETTE.jungleBright).lerp(cHaze, hazeAmount * 0.90).getHex(),
      { roughness: 0.88 }
    );
    const tuftMatC = makeMat(
      THREE,
      new THREE.Color(CB_PALETTE.jungleDeep).lerp(cHaze, hazeAmount * 0.94).getHex(),
      { roughness: 0.92 }
    );
    const tuftMats = [tuftMatA, tuftMatB, tuftMatC];
    const tuftGeo = new THREE.IcosahedronGeometry(1.0, 0);

    for (let i = 0; i < tuftCount; i++) {
      const rT = i < 5 ? 0.05 + rand() * 0.22 : 0.20 + rand() * 0.32;
      const thT = (i / tuftCount) * Math.PI * 2 + (rand() - 0.5) * 0.60;
      const [tx, ty, tz] = evalDomeSurface(rT, thT);
      const baseRad = (0.095 + rand() * 0.065) * Math.min(radiusX, radiusZ) * tuftScale;
      const tuft = new THREE.Mesh(tuftGeo, tuftMats[i % 3]);
      tuft.position.set(tx, ty - baseRad * 0.24, tz);
      tuft.scale.set(baseRad * (1.18 + rand() * 0.38), baseRad * (0.58 + rand() * 0.26), baseRad * (1.18 + rand() * 0.38));
      tuft.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.4);
      group.add(tuft);
    }
  }

  return group;
}

/**
 * Build dense shoulder-to-shoulder overlapping Cao Bằng karst dome ranges (`đứng sát nhau`)
 * with receding atmospheric depth bands.
 *
 * Each entry in `defs`: `{ x, y, z, radiusX, radiusZ, height, yaw, cliffExposure, hazeAmount, hazeColor, canopyTufts, tuftCount, seed, ... }`
 */
export function buildKarstRange(THREE, defs = [], sharedOpts = {}) {
  const group = new THREE.Group();
  group.name = sharedOpts.name || 'karstRange';

  for (let i = 0; i < defs.length; i++) {
    const d = defs[i];
    const dome = buildKarstDome(THREE, {
      seed: 1000 + i * 73,
      ...sharedOpts,
      ...d,
    });
    dome.position.set(d.x || 0, d.y || 0, d.z || 0);
    if (d.yaw) dome.rotation.y = d.yaw;
    group.add(dome);
  }
  return group;
}

// ==================== 2. CAO BẰNG FLORA, ROCKS, STONE WALLS & BAMBOO ====================

/**
 * Clean faceted low-poly Cao Bằng broad-leaf tree (grounded at y = 0).
 */
export function buildTree(THREE, opts = {}) {
  const {
    scale = 1.0,
    seed = 201,
    trunkColor = CB_PALETTE.timberMid,
    foliageColors = [CB_PALETTE.jungleDeep, CB_PALETTE.jungleMid, CB_PALETTE.jungleBright],
    trunkHeight = 1.45,
    crownSpread = 1.0,
    hazeAmount = 0.0,
    hazeColor = CB_PALETTE.mistBlue,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `tree_${seed}`;

  const cHaze = new THREE.Color(hazeColor);
  const tintHex = (hex) => (hazeAmount > 0.001 ? new THREE.Color(hex).lerp(cHaze, hazeAmount).getHex() : hex);

  const trunkMat = makeMat(THREE, tintHex(trunkColor), { roughness: 0.90 });
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.145, trunkHeight, 6),
    trunkMat
  );
  trunk.position.y = trunkHeight * 0.5;
  trunk.rotation.z = (rand() - 0.5) * 0.09;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  // 1-2 short diverging branches
  for (let b = 0; b < 2; b++) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.068, trunkHeight * 0.48, 5), trunkMat);
    const side = b === 0 ? 1 : -1;
    br.position.set(side * 0.16, trunkHeight * 0.78, (rand() - 0.5) * 0.14);
    br.rotation.z = -side * (0.42 + rand() * 0.18);
    br.rotation.x = (rand() - 0.5) * 0.25;
    g.add(br);
  }

  // Layered multi-puffs broad tropical canopy (Icosahedron/Dodecahedron -> zero sharp cones!)
  const puffGeo = new THREE.DodecahedronGeometry(1.0, 0);
  const puffs = [
    [0.0, trunkHeight + 0.52, 0.0, 0.86, 0.68, 0.84],
    [-0.48, trunkHeight + 0.28, 0.24, 0.64, 0.52, 0.62],
    [0.50, trunkHeight + 0.30, -0.18, 0.66, 0.54, 0.60],
    [0.10, trunkHeight + 0.88, -0.06, 0.56, 0.48, 0.55],
    [-0.18, trunkHeight + 0.26, -0.44, 0.54, 0.45, 0.54],
  ];
  for (let i = 0; i < puffs.length; i++) {
    const [px, py, pz, sx, sy, sz] = puffs[i];
    const colHex = tintHex(foliageColors[i % foliageColors.length]);
    const m = new THREE.Mesh(puffGeo, makeMat(THREE, colHex, { roughness: 0.84 }));
    m.position.set(px * crownSpread, py, pz * crownSpread);
    m.scale.set(
      sx * crownSpread * (0.9 + rand() * 0.22),
      sy * (0.9 + rand() * 0.22),
      sz * crownSpread * (0.9 + rand() * 0.22)
    );
    m.rotation.set(rand() * 0.6, rand() * Math.PI, rand() * 0.6);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Low-poly tropical shrub / fern bush cluster (grounded at y = 0).
 */
export function buildShrubCluster(THREE, opts = {}) {
  const {
    count = 5,
    radius = 0.85,
    scale = 1.0,
    seed = 301,
    colors = [CB_PALETTE.jungleDeep, CB_PALETTE.jungleMid, CB_PALETTE.jungleBright, CB_PALETTE.meadowGreen],
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `shrub_${seed}`;
  const geo = new THREE.DodecahedronGeometry(1.0, 0);

  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + rand() * 0.6;
    const dist = i === 0 ? 0 : radius * (0.25 + rand() * 0.65);
    const r = (0.24 + rand() * 0.22) * (i === 0 ? 1.25 : 1.0);
    const m = new THREE.Mesh(geo, makeMat(THREE, colors[i % colors.length], { roughness: 0.84 }));
    m.position.set(Math.cos(ang) * dist, r * 0.56, Math.sin(ang) * dist);
    m.scale.set(r * 1.25, r * 0.78, r * 1.15);
    m.rotation.set(rand() * 0.4, rand() * Math.PI, rand() * 0.4);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Iconic Cao Bằng wild highland banana palm (`cây chuối rừng`) seen beside Khuổi Ky stone houses,
 * streams & mountain passes! Grounded at y = 0.
 */
export function buildBananaPalm(THREE, opts = {}) {
  const {
    scale = 1.0,
    height = 2.1,
    fronds = 7,
    seed = 401,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `bananaPalm_${seed}`;

  const stemMat = makeMat(THREE, 0x5c7538, { roughness: 0.82 });
  const stemBaseMat = makeMat(THREE, 0x4c4832, { roughness: 0.88 });
  const leafLightMat = makeMat(THREE, 0x599436, { roughness: 0.72, side: THREE.DoubleSide });
  const leafDarkMat = makeMat(THREE, 0x3b732b, { roughness: 0.76, side: THREE.DoubleSide });

  // Slightly curving segmented pseudostem
  const baseStem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, height * 0.45, 7), stemBaseMat);
  baseStem.position.y = height * 0.225;
  const upperStem = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, height * 0.58, 7), stemMat);
  upperStem.position.set(0.03, height * 0.71, 0.02);
  upperStem.rotation.z = -0.05;
  baseStem.castShadow = true;
  upperStem.castShadow = true;
  g.add(baseStem, upperStem);

  // Sculpted broad arching banana frond blade (3-segment curved low-poly strip)
  function makeFrondMesh(len, width, mat) {
    const fg = new THREE.Group();
    const segs = 3;
    let curY = 0;
    let curZ = 0;
    for (let s = 0; s < segs; s++) {
      const segLen = len / segs;
      const wScale = s === 0 ? 0.75 : s === 1 ? 1.0 : 0.62;
      const droop = 0.22 + s * 0.34;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(width * wScale, 0.024, segLen * 1.04), mat);
      blade.position.set(0, curY - Math.sin(droop) * segLen * 0.5, curZ + Math.cos(droop) * segLen * 0.5);
      blade.rotation.x = droop;
      blade.castShadow = true;
      fg.add(blade);
      curY -= Math.sin(droop) * segLen;
      curZ += Math.cos(droop) * segLen;
    }
    return fg;
  }

  for (let i = 0; i < fronds; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(0.04, height * lerp(0.86, 1.0, (i % 3) / 2), 0.02);
    pivot.rotation.y = (i / fronds) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    pivot.rotation.x = -0.32 + (i % 3) * 0.24 + (rand() - 0.5) * 0.12;
    const frond = makeFrondMesh(1.15 + rand() * 0.42, 0.32 + rand() * 0.08, i % 2 === 0 ? leafLightMat : leafDarkMat);
    pivot.add(frond);
    g.add(pivot);
  }

  g.scale.setScalar(scale);
  return g;
}

/**
 * Faceted weathered Cao Bằng limestone boulder with natural mossy top & pale grey/ochre sides.
 */
export function buildBoulder(THREE, opts = {}) {
  const {
    radiusX = 0.8,
    radiusY = 0.55,
    radiusZ = 0.7,
    detail = 1,
    mossy = true,
    seed = 501,
    baseColor = CB_PALETTE.stoneWallMid,
    warmColor = CB_PALETTE.stoneWallWarm,
    mossColor = CB_PALETTE.jungleMid,
  } = opts;

  const raw = new THREE.IcosahedronGeometry(1.0, detail);
  const pos = raw.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = fbm3D(x * 1.45 + 2.3, y * 1.45 - 1.1, z * 1.45 + 4.7, seed);
    const disp = 0.78 + n * 0.44;
    // Flatten underside gently so boulder sits naturally grounded
    const yScale = y < 0 ? 0.65 : 1.0;
    pos.setXYZ(i, x * radiusX * disp, y * radiusY * disp * yScale + radiusY * 0.48, z * radiusZ * disp);
  }

  const cBase = new THREE.Color(baseColor);
  const cWarm = new THREE.Color(warmColor);
  const cMoss = new THREE.Color(mossColor);

  const geo = colorGeometryFaces(THREE, raw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm3D(cx * 1.8, cy * 1.8, cz * 1.8, seed + 33);
    outCol.copy(cBase).lerp(cWarm, clamp(n, 0, 1) * 0.65);
    if (mossy && ny > 0.58) {
      outCol.lerp(cMoss, smoothstep(0.58, 0.88, ny) * 0.62);
    }
    const jit = (hashInt3(fIdx, seed, 3, seed + 9) - 0.5) * 0.05;
    outCol.offsetHSL(0, 0, jit);
  });

  const mesh = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.90 }));
  mesh.name = opts.name || `boulder_${seed}`;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Authentic Khuổi Ky dry-stacked irregular limestone wall (`hàng rào đá xếp`, grounded at y = 0).
 * Runs along local +X from `-length/2` to `+length/2` (or follows custom `points` array!).
 */
export function buildStoneWall(THREE, opts = {}) {
  const {
    length = 6.0,
    height = 0.95,
    thickness = 0.52,
    courses = 4,
    seed = 601,
    mossy = true,
    curveArch = 0.0, // subtle bow in Z along length
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `stoneWall_${seed}`;

  // Subtle recessed weathered stone-shadow core so no pinholes peek between irregular stacked stones
  const coreMat = makeMat(THREE, 0x676b65, { roughness: 0.94 });
  const coreSegs = Math.max(4, Math.ceil(length / 1.4));
  for (let s = 0; s < coreSegs; s++) {
    const u0 = s / coreSegs;
    const u1 = (s + 1) / coreSegs;
    const um = (u0 + u1) * 0.5;
    const segLen = length / coreSegs;
    const core = new THREE.Mesh(new THREE.BoxGeometry(segLen * 1.02, height * 0.82, thickness * 0.66), coreMat);
    core.position.set(lerp(-length * 0.5, length * 0.5, um), height * 0.41, Math.sin(um * Math.PI) * curveArch);
    g.add(core);
  }

  const stoneColors = [
    CB_PALETTE.stoneWallDark,
    CB_PALETTE.stoneWallMid,
    CB_PALETTE.stoneWallWarm,
    CB_PALETTE.cliffPale,
    0x7e837c,
  ];
  const mossMat = makeMat(THREE, 0x4c6b39, { roughness: 0.90 });
  const stoneGeo = new THREE.DodecahedronGeometry(1.0, 0);

  const courseH = height / courses;
  for (let row = 0; row < courses; row++) {
    const yCenter = (row + 0.5) * courseH;
    let curX = -length * 0.5 + (row % 2 === 0 ? 0.12 : 0.24);
    while (curX < length * 0.5 - 0.08) {
      const stoneW = 0.24 + rand() * 0.24;
      const stoneH = courseH * (0.58 + rand() * 0.20);
      const stoneD = thickness * (0.54 + rand() * 0.14);
      const u = clamp((curX + length * 0.5) / Math.max(0.1, length), 0, 1);
      const zCurve = Math.sin(u * Math.PI) * curveArch;

      const isMossCap = mossy && row === courses - 1 && rand() > 0.64;
      const mat = isMossCap
        ? mossMat
        : makeMat(THREE, stoneColors[Math.floor(rand() * stoneColors.length)], { roughness: 0.91 });

      const st = new THREE.Mesh(stoneGeo, mat);
      st.position.set(curX, yCenter + (rand() - 0.5) * 0.04, zCurve + (rand() - 0.5) * 0.05);
      st.scale.set(stoneW * 0.68, stoneH, stoneD);
      st.rotation.set((rand() - 0.5) * 0.25, (rand() - 0.5) * 0.45, (rand() - 0.5) * 0.20);
      st.castShadow = true;
      st.receiveShadow = true;
      g.add(st);

      curX += stoneW * 0.82;
    }
  }

  return g;
}

/**
 * Segmented bamboo pole (`cây tre / vầu`) with raised node rings (grounded at y = 0, rising along +Y).
 */
export function buildBambooPole(THREE, opts = {}) {
  const {
    height = 3.2,
    radius = 0.036,
    segments = 6,
    bend = 0.06,
    dry = false,
    color = null,
    nodeColor = null,
    seed = 701,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `bambooPole_${seed}`;

  const bodyHex = color !== null ? color : dry ? CB_PALETTE.bambooDry : CB_PALETTE.bambooGreen;
  const nodeHex = nodeColor !== null ? nodeColor : dry ? 0x7c6838 : 0x455829;
  const bodyMat = makeMat(THREE, bodyHex, { roughness: dry ? 0.72 : 0.62 });
  const nodeMat = makeMat(THREE, nodeHex, { roughness: 0.78 });

  const segH = height / segments;
  let curX = 0;
  let curY = 0;
  for (let i = 0; i < segments; i++) {
    const u = i / segments;
    const rBot = lerp(radius * 1.12, radius * 0.68, u);
    const rTop = lerp(radius * 1.12, radius * 0.68, (i + 1) / segments);
    const tilt = bend * u * (0.85 + rand() * 0.3);

    const seg = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.012, rTop), Math.max(0.012, rBot), segH * 1.02, 7), bodyMat);
    seg.position.set(curX + Math.sin(tilt) * segH * 0.5, curY + Math.cos(tilt) * segH * 0.5, 0);
    seg.rotation.z = -tilt;
    seg.castShadow = true;
    g.add(seg);

    curX += Math.sin(tilt) * segH;
    curY += Math.cos(tilt) * segH;

    if (i < segments - 1) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(Math.max(0.014, rTop * 1.08), Math.max(0.004, radius * 0.16), 5, 10), nodeMat);
      ring.rotation.x = Math.PI / 2;
      ring.rotation.y = -tilt;
      ring.position.set(curX, curY, 0);
      g.add(ring);
    }
  }

  return g;
}

// ==================== 3. AUTHENTIC CAO BẰNG YIN-YANG CLAY TILE ROOF ====================

/**
 * Sculptural 3D Cao Bằng yin-yang clay tile roof (`mái ngói âm dương`).
 *
 * Features double-pitched roof deck with subtle flared eaves, pale ridge beam (`bờ nóc`),
 * modeled parallel concave-convex clay tile ribs with weathered terracotta/brown/moss
 * per-rib color variation, exposed rafter tails, and optional wooden gable triangles.
 * Local origin `(0, 0, 0)` sits at the center of the roof base wall-plate!
 */
export function buildYinYangRoof(THREE, width = 7.4, depth = 4.6, pitchH = 1.85, opts = {}) {
  const {
    eaveOverhang = 0.55,
    eaveFlare = 0.18,
    ribSpacing = 0.24,
    includeGables = true,
    gableColor = CB_PALETTE.timberMid,
    rafterColor = CB_PALETTE.timberDark,
    ridgeColor = 0xc8b99c,
    seed = 801,
    weathered = 0.45,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `yinYangRoof_${seed}`;

  const totalW = width + eaveOverhang * 2;
  const halfD = depth * 0.5 + eaveOverhang;
  const slopeLen = Math.hypot(halfD, pitchH);
  const slopeAng = Math.atan2(pitchH, halfD);

  const deckMat = makeMat(THREE, CB_PALETTE.tileBrown, { roughness: 0.84 });
  const ridgeMat = makeMat(THREE, ridgeColor, { roughness: 0.86 });
  const rafterMat = makeMat(THREE, rafterColor, { roughness: 0.88 });
  const tilePalette = [
    CB_PALETTE.tileRed,
    CB_PALETTE.tileBrown,
    CB_PALETTE.tileWarm,
    weathered > 0.3 ? CB_PALETTE.tileMoss : CB_PALETTE.tileRed,
  ];
  const tileMats = tilePalette.map((hex) => makeMat(THREE, hex, { roughness: 0.80 }));

  // Front (+Z) & Back (-Z) solid structural roof decks + flared lower eave strips
  for (const dir of [1, -1]) {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(totalW, 0.11, slopeLen), deckMat);
    deck.position.set(0, pitchH * 0.5, dir * halfD * 0.5);
    deck.rotation.x = dir * slopeAng;
    deck.castShadow = true;
    deck.receiveShadow = true;
    g.add(deck);

    // Subtle gracefully flared lower eave skirt
    const eaveLen = Math.min(0.68, slopeLen * 0.24);
    const eaveAng = Math.max(0.14, slopeAng - eaveFlare);
    const eave = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.12, 0.085, eaveLen), deckMat);
    eave.position.set(0, 0.03, dir * (halfD + eaveLen * 0.30));
    eave.rotation.x = dir * eaveAng;
    eave.castShadow = true;
    g.add(eave);
  }

  // Sculptural 3D parallel yin-yang clay tile ribs running from ridge down both slopes!
  const ribCount = Math.max(8, Math.round(totalW / ribSpacing));
  const ribGeo = new THREE.CylinderGeometry(0.052, 0.062, slopeLen * 1.03, 5);
  const crossBattenCount = Math.max(4, Math.round(slopeLen / 0.42));

  for (let i = 0; i < ribCount; i++) {
    const u = i / Math.max(1, ribCount - 1);
    const rx = lerp(-totalW * 0.5 + 0.08, totalW * 0.5 - 0.08, u);
    const matIdx = Math.floor(rand() * tileMats.length);
    const ribMat = tileMats[matIdx];

    for (const dir of [1, -1]) {
      const rib = new THREE.Mesh(ribGeo, ribMat);
      rib.position.set(rx, pitchH * 0.5 + 0.055, dir * halfD * 0.5);
      rib.rotation.x = Math.PI / 2 + dir * slopeAng;
      g.add(rib);
    }
  }

  // Subtle horizontal stepped tile course overlaps along slopes (catches raking sunlight cleanly!)
  for (let c = 1; c < crossBattenCount; c++) {
    const cu = c / crossBattenCount;
    const cy = lerp(pitchH - 0.06, 0.08, cu);
    const cz = lerp(0.14, halfD - 0.06, cu);
    const stepMat = tileMats[c % tileMats.length];
    for (const dir of [1, -1]) {
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.02, 0.045, 0.075), stepMat);
      ledge.position.set(0, cy + 0.03, dir * cz);
      ledge.rotation.x = dir * slopeAng;
      g.add(ledge);
    }
  }

  // Prominent weathered ridge beam ("bờ nóc") crowning the roof peak + small gable edge trims
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(totalW + 0.16, 0.18, 0.24), ridgeMat);
  ridge.position.set(0, pitchH + 0.05, 0);
  ridge.castShadow = true;
  g.add(ridge);

  for (const sx of [-1, 1]) {
    const verge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, slopeLen * 1.04), ridgeMat);
    verge.position.set(sx * (totalW * 0.5), pitchH * 0.5 + 0.06, halfD * 0.5);
    verge.rotation.x = slopeAng;
    const vergeBack = verge.clone();
    vergeBack.position.z = -halfD * 0.5;
    vergeBack.rotation.x = -slopeAng;
    g.add(verge, vergeBack);
  }

  // Exposed dark timber rafter tails under eaves
  const rafterCount = Math.max(5, Math.round(width / 0.85));
  for (let r = 0; r < rafterCount; r++) {
    const rx = lerp(-width * 0.46, width * 0.46, r / Math.max(1, rafterCount - 1));
    const raf = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.09, depth + eaveOverhang * 1.7), rafterMat);
    raf.position.set(rx, -0.02, 0);
    g.add(raf);
  }

  // Optional sealed wooden/stone gable triangles closing left & right ends
  if (includeGables) {
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-depth * 0.5, 0);
    gableShape.lineTo(depth * 0.5, 0);
    gableShape.lineTo(0, pitchH);
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.18, bevelEnabled: false });
    gableGeo.rotateY(Math.PI / 2);
    const gableMat = makeMat(THREE, gableColor, { roughness: 0.86 });
    for (const gx of [-width * 0.5, width * 0.5 - 0.18]) {
      const gab = new THREE.Mesh(gableGeo, gableMat);
      gab.position.set(gx, 0, 0);
      g.add(gab);
    }
  }

  return g;
}

// ==================== 4. VERTEX-COLORED FACETED WATER SURFACE ====================

/**
 * Vertex-colored faceted shallow-to-deep water plane (ZERO textures!).
 * Supports emerald-jade → golden-ochre shoreline gradients (Mỏ Nước Thần, Quây Sơn, Mắt Thần, Phong Nậm).
 */
export function buildWaterPlane(THREE, opts = {}) {
  const {
    width = 18,
    depth = 14,
    segsX = 28,
    segsZ = 24,
    deepColor = CB_PALETTE.waterDeep,
    midColor = CB_PALETTE.waterJade,
    shallowColor = CB_PALETTE.waterOchre,
    gradientAxis = 'z', // 'z' | 'x' | 'radial'
    shallowBias = 0.35, // 0 = mostly deep/jade, 1 = broad ochre/turquoise shallows
    waveAmp = 0.035,
    roughness = 0.18,
    metalness = 0.12,
    opacity = 0.90,
    seed = 901,
    colorFn = null, // optional custom (x, z, u, v, outColor)
  } = opts;

  const raw = new THREE.PlaneGeometry(width, depth, segsX, segsZ);
  raw.rotateX(-Math.PI / 2);
  const pos = raw.attributes.position;

  if (waveAmp > 0) {
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const w =
        Math.sin(x * 0.85 + z * 0.55 + seed) * 0.55 +
        (fbm2D(x * 0.38 + 3.1, z * 0.38 - 2.2, seed) - 0.5) * 1.15;
      pos.setY(i, w * waveAmp);
    }
  }

  const cDeep = new THREE.Color(deepColor);
  const cMid = new THREE.Color(midColor);
  const cShallow = new THREE.Color(shallowColor);

  const geo = colorGeometryFaces(THREE, raw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const u = clamp(cx / Math.max(0.01, width) + 0.5, 0, 1);
    const v = clamp(cz / Math.max(0.01, depth) + 0.5, 0, 1);

    if (typeof colorFn === 'function') {
      colorFn(cx, cz, u, v, outCol);
      return;
    }

    const swirl = (fbm2D(cx * 0.25 + 4.2, cz * 0.25 - 1.7, seed + 13) - 0.5) * 0.22;
    let t = v;
    if (gradientAxis === 'x') t = u;
    else if (gradientAxis === 'radial') {
      const rx = (u - 0.5) * 2.0;
      const rz = (v - 0.5) * 2.0;
      t = clamp(Math.hypot(rx, rz), 0, 1);
    }
    const m = clamp(t + swirl, 0, 1);
    const split = clamp(1.0 - shallowBias, 0.25, 0.85);
    if (m < split) {
      outCol.copy(cDeep).lerp(cMid, smoothstep(0.0, split, m));
    } else {
      outCol.copy(cMid).lerp(cShallow, smoothstep(split, 1.0, m));
    }
    // Subtle wave-crest sheen variation across flat facets
    const glint = smoothstep(-waveAmp, waveAmp, cy) * 0.05;
    outCol.offsetHSL(0, 0, glint - 0.02);
  });

  const mat = makeVertexColorMat(THREE, {
    roughness,
    metalness,
    transparent: opacity < 0.999,
    opacity,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.name = opts.name || `waterPlane_${seed}`;
  mesh.receiveShadow = true;
  return mesh;
}

// ==================== 5. SCULPTED LOW-POLY MORNING MIST / SEA OF CLOUDS ====================

/**
 * Pure sculptural zero-texture morning mist pillow band (`biển mây Phong Nậm`, Cao Bằng valleys).
 */
export function buildMistCloud(THREE, opts = {}) {
  const {
    width = 14,
    depth = 5,
    height = 1.8,
    puffs = 9,
    color = 0xf0f6fc,
    opacity = 0.72,
    seed = 951,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `mistCloud_${seed}`;

  const mat = makeMat(THREE, color, {
    roughness: 0.96,
    metalness: 0.0,
    transparent: opacity < 0.999,
    opacity,
    emissive: color,
    emissiveIntensity: 0.14,
  });
  const geo = new THREE.IcosahedronGeometry(1.0, 1);

  for (let i = 0; i < puffs; i++) {
    const u = puffs > 1 ? i / (puffs - 1) : 0.5;
    const taper = Math.sin(u * Math.PI) * 0.65 + 0.35;
    const m = new THREE.Mesh(geo, mat);
    m.position.set(
      lerp(-width * 0.45, width * 0.45, u) + (rand() - 0.5) * (width * 0.12),
      (rand() - 0.3) * height * 0.35,
      (rand() - 0.5) * depth * 0.45
    );
    m.scale.set(
      (width / Math.max(3, puffs)) * (0.95 + rand() * 0.65) * taper,
      height * (0.42 + rand() * 0.40) * taper,
      depth * (0.34 + rand() * 0.34) * taper
    );
    m.rotation.y = rand() * Math.PI;
    g.add(m);
  }
  return g;
}

// ==================== 6. AUTHENTIC CAO BẰNG INDIGO VILLAGER ====================

/**
 * Reusable low-poly Cao Bằng Tày / Nùng / Dao villager (`grounded strictly at y = 0.000m`).
 *
 * Authentic details verified against Cao Bằng reference photography (`19-cho-phien`, `mat-than-nui`, `25-bong-son`):
 *   - Near-black indigo tunic (`#171b24`) with vivid crimson-red & emerald-green collar/cuff trim bands
 *   - Signature large black wrapped headscarf (`khăn vấn đen`) with peeking crimson fold trim (or black beret / conical hat)
 *   - Silver neck torque & draped hip sash/beads
 *   - Supports `pose: 'standing' | 'squatting' | 'walking'` & optional market props (`basket`, `backBasket`, `shoulderPole`, `threadSpools`, `danTinh`)
 */
export function buildIndigoVillager(THREE, opts = {}) {
  const {
    pose = 'standing', // 'standing' | 'squatting' | 'walking'
    gender = 'woman', // 'woman' | 'man'
    scale = 1.0,
    yaw = 0,
    prop = 'none', // 'none' | 'basket' | 'backBasket' | 'shoulderPole' | 'threadSpools' | 'danTinh'
    trimColor = CB_PALETTE.trimRed,
    accentColor = CB_PALETTE.trimGreen,
    hatType = null, // null (auto) | 'khanVan' | 'beret' | 'nonLa'
    seed = 1101,
  } = opts;

  const rand = mulberry32(seed);
  const g = new THREE.Group();
  g.name = opts.name || `indigoVillager_${seed}`;

  const indigoMat = makeMat(THREE, CB_PALETTE.indigoCloth, { roughness: 0.84 });
  const indigoFoldMat = makeMat(THREE, CB_PALETTE.indigoFold, { roughness: 0.80 });
  const trimMat = makeMat(THREE, trimColor, { roughness: 0.68 });
  const accentMat = makeMat(THREE, accentColor, { roughness: 0.70 });
  const whiteTrimMat = makeMat(THREE, CB_PALETTE.trimWhite, { roughness: 0.76 });
  const silverMat = makeMat(THREE, CB_PALETTE.silverMetal, { roughness: 0.28, metalness: 0.75 });
  const skinMat = makeMat(THREE, CB_PALETTE.skinWarm, { roughness: 0.72 });
  const hairMat = makeMat(THREE, 0x131418, { roughness: 0.85 });
  const shoeMat = makeMat(THREE, 0x16171c, { roughness: 0.88 });
  const basketMat = makeMat(THREE, CB_PALETTE.bambooDry, { roughness: 0.82 });

  const isSquat = pose === 'squatting';
  const isWalk = pose === 'walking';
  const hipY = isSquat ? 0.44 : 0.78;
  const torsoLean = isSquat ? 0.34 : isWalk ? 0.08 : 0.02;

  // --- Legs & Cloth Shoes (strictly grounded at y = 0!) ---
  const stride = isWalk ? 0.24 : 0.0;
  for (const side of [-1, 1]) {
    if (isSquat) {
      // Folded kneeling/squatting wide indigo trousers grounded at y = 0
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.055, 0.18), shoeMat);
      foot.position.set(side * 0.11, 0.028, 0.02);
      const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.062, 0.34, 7), indigoFoldMat);
      shin.position.set(side * 0.12, 0.20, 0.08);
      shin.rotation.x = 0.58;
      const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.070, 0.36, 7), indigoMat);
      thigh.position.set(side * 0.12, 0.39, 0.14);
      thigh.rotation.x = -1.18;
      g.add(foot, shin, thigh);
    } else {
      const sSign = side * (isWalk ? 1 : 0);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.062, 0.76, 7), indigoFoldMat);
      leg.position.set(side * 0.095, 0.40, sSign * stride * 0.55);
      leg.rotation.x = -sSign * stride * 0.9;
      leg.castShadow = true;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.055, 0.18), shoeMat);
      shoe.position.set(side * 0.095, 0.028, sSign * stride * 0.95 + 0.03);
      g.add(leg, shoe);
    }
  }

  // --- Torso / Long Cross-Front Indigo Tunic ---
  const upperGroup = new THREE.Group();
  upperGroup.position.set(0, hipY, 0);
  upperGroup.rotation.x = torsoLean;
  g.add(upperGroup);

  const tunicTop = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.185, 0.48, 8), indigoMat);
  tunicTop.position.y = 0.26;
  tunicTop.castShadow = true;
  upperGroup.add(tunicTop);

  // Flared knee-length tunic skirt with iconic Cao Bằng red/green/white front-split trim!
  if (gender === 'woman') {
    const skirtH = isSquat ? 0.30 : 0.46;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.245, skirtH, 9), indigoMat);
    skirt.position.y = -skirtH * 0.46;
    skirt.castShadow = true;
    upperGroup.add(skirt);

    // Vivid crimson & green vertical front trim & hem edge (instantly recognizable from 19-cho-phien!)
    const hemTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.244, 0.249, 0.034, 9), trimMat);
    hemTrim.position.y = -skirtH * 0.90;
    const lapelStripe = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.46, 0.025), trimMat);
    lapelStripe.position.set(0.04, 0.23, 0.165);
    lapelStripe.rotation.z = -0.18;
    const lapelGreen = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.44, 0.024), accentMat);
    lapelGreen.position.set(0.015, 0.23, 0.167);
    lapelGreen.rotation.z = -0.18;
    upperGroup.add(hemTrim, lapelStripe, lapelGreen);

    // Waist sash + silver neck torque + subtle silver hip loop
    const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.188, 0.192, 0.06, 9), whiteTrimMat);
    sash.position.y = 0.03;
    const sashRed = new THREE.Mesh(new THREE.CylinderGeometry(0.193, 0.195, 0.022, 9), trimMat);
    sashRed.position.y = 0.03;
    const torque = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.013, 6, 14), silverMat);
    torque.rotation.x = Math.PI / 2 + 0.18;
    torque.position.set(0, 0.47, 0.03);
    const hipChain = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.008, 5, 14, Math.PI), silverMat);
    hipChain.position.set(0.04, -0.02, 0.12);
    hipChain.rotation.x = 0.35;
    hipChain.rotation.z = Math.PI;
    upperGroup.add(sash, sashRed, torque, hipChain);
  } else {
    // Man's frog-button collar strip & hip band
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.135, 0.055, 8), indigoFoldMat);
    collar.position.y = 0.50;
    upperGroup.add(collar);
    for (let b = 0; b < 4; b++) {
      const btn = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.014, 0.022), indigoFoldMat);
      btn.position.set(0, 0.42 - b * 0.095, 0.165);
      upperGroup.add(btn);
    }
  }

  // --- Arms with Iconic Red/White/Green Folded Cuffs ---
  for (const side of [-1, 1]) {
    const armGroup = new THREE.Group();
    armGroup.position.set(side * 0.19, 0.45, 0);
    if (isSquat || prop === 'threadSpools' || prop === 'basket') {
      armGroup.rotation.set(-0.85, side * -0.18, side * 0.18);
    } else if (prop === 'shoulderPole' && side === 1) {
      armGroup.rotation.set(-0.55, 0, 0.45);
    } else if (prop === 'danTinh') {
      armGroup.rotation.set(-0.82, side * -0.25, side * 0.12);
    } else {
      armGroup.rotation.set(isWalk ? side * 0.25 : -0.12, 0, side * 0.14);
    }
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.42, 7), indigoMat);
    sleeve.position.y = -0.20;
    sleeve.castShadow = true;
    const hand = new THREE.Mesh(new THREE.DodecahedronGeometry(0.045, 0), skinMat);
    hand.position.y = -0.43;
    armGroup.add(sleeve, hand);
    if (gender === 'woman') {
      const cuffRed = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.042, 7), trimMat);
      cuffRed.position.y = -0.37;
      const cuffWhite = new THREE.Mesh(new THREE.CylinderGeometry(0.057, 0.057, 0.016, 7), whiteTrimMat);
      cuffWhite.position.y = -0.34;
      armGroup.add(cuffRed, cuffWhite);
    }
    upperGroup.add(armGroup);
  }

  // --- Head & Authentic Cao Bằng Headwear ---
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.02);
  headGroup.rotation.x = -torsoLean * 0.45;
  headGroup.rotation.y = (rand() - 0.5) * 0.22;
  upperGroup.add(headGroup);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.118, 1), skinMat);
  head.scale.set(0.95, 1.06, 0.96);
  head.castShadow = true;
  const hairBack = new THREE.Mesh(new THREE.IcosahedronGeometry(0.116, 1), hairMat);
  hairBack.position.set(0, 0.015, -0.028);
  headGroup.add(head, hairBack);

  const resolvedHat = hatType || (gender === 'woman' ? 'khanVan' : 'beret');
  if (resolvedHat === 'khanVan') {
    // Signature big black wrapped Cao Bằng headscarf with subtle flared wing-tails & crimson inner fold!
    const wrapMain = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.132, 0.14, 9), indigoMat);
    wrapMain.position.set(0, 0.095, -0.01);
    wrapMain.rotation.x = -0.14;
    const wrapCrown = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.105, 0.19), indigoFoldMat);
    wrapCrown.position.set(0, 0.125, -0.02);
    wrapCrown.rotation.x = -0.12;
    const redFold = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.026, 0.17), trimMat);
    redFold.position.set(0, 0.068, -0.02);
    headGroup.add(wrapMain, wrapCrown, redFold);
  } else if (resolvedHat === 'nonLa') {
    // Sculpted Vietnamese conical hat using flat-tipped CylinderGeometry (zero sharp apex NaN!)
    const hatMat = makeMat(THREE, 0xd8be82, { roughness: 0.78 });
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.28, 0.16, 12), hatMat);
    hat.position.set(0, 0.14, 0);
    headGroup.add(hat);
  } else {
    // Traditional black highland beret ("mũ nồi đen")
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.138, 0.118, 0.075, 10), indigoMat);
    beret.position.set(0, 0.105, -0.005);
    beret.rotation.z = 0.08;
    headGroup.add(beret);
  }

  // --- Optional Iconic Cao Bằng Props ---
  if (prop === 'basket') {
    const bsk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.16, 9), basketMat);
    bsk.position.set(0, 0.16, 0.34);
    const goods = new THREE.Mesh(new THREE.DodecahedronGeometry(0.12, 0), makeMat(THREE, CB_PALETTE.brocadeMagenta, { roughness: 0.72 }));
    goods.position.set(0, 0.24, 0.34);
    goods.scale.set(1.1, 0.55, 1.0);
    upperGroup.add(bsk, goods);
  } else if (prop === 'backBasket') {
    // Traditional woven highland "gùi" carried on back
    const gui = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.11, 0.42, 9), basketMat);
    gui.position.set(0, 0.26, -0.26);
    gui.rotation.x = 0.12;
    upperGroup.add(gui);
  } else if (prop === 'shoulderPole') {
    const poleMat = makeMat(THREE, CB_PALETTE.timberWarm, { roughness: 0.78 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 1.55, 6), poleMat);
    pole.rotation.x = Math.PI / 2;
    pole.position.set(0.20, 0.50, 0.0);
    const hayMat = makeMat(THREE, CB_PALETTE.strawGold, { roughness: 0.88 });
    for (const bz of [-0.66, 0.66]) {
      const bundle = new THREE.Mesh(new THREE.DodecahedronGeometry(0.20, 0), hayMat);
      bundle.position.set(0.20, 0.32, bz);
      bundle.scale.set(0.95, 1.15, 0.95);
      upperGroup.add(bundle);
    }
    upperGroup.add(pole);
  } else if (prop === 'threadSpools') {
    // Vivid Cao Bằng market embroidery yarn coils held in hands
    const spoolCols = [CB_PALETTE.brocadeMagenta, CB_PALETTE.trimRed, CB_PALETTE.brocadeYellow, CB_PALETTE.trimGreen];
    for (let s = 0; s < 3; s++) {
      const sp = new THREE.Mesh(
        new THREE.TorusGeometry(0.065, 0.024, 6, 10),
        makeMat(THREE, spoolCols[(s + seed) % spoolCols.length], { roughness: 0.70 })
      );
      sp.position.set((s - 1) * 0.09, 0.14, 0.32 + (s % 2) * 0.04);
      sp.rotation.x = Math.PI * 0.42;
      upperGroup.add(sp);
    }
  } else if (prop === 'danTinh') {
    // Traditional Cao Bằng Tày/Nùng Đàn Tính lute held diagonally across chest!
    const gourdMat = makeMat(THREE, 0xc27b2c, { roughness: 0.56 });
    const neckMat = makeMat(THREE, CB_PALETTE.timberMid, { roughness: 0.72 });
    const lute = new THREE.Group();
    lute.position.set(0.02, 0.18, 0.24);
    lute.rotation.z = -0.62;
    const gourd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 9, 8), gourdMat);
    gourd.scale.set(1.0, 1.0, 0.62);
    gourd.position.y = -0.14;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.78, 6), neckMat);
    neck.position.y = 0.22;
    const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.032, 0.12, 6), trimMat);
    tassel.position.set(0.02, 0.56, 0);
    lute.add(gourd, neck, tassel);
    upperGroup.add(lute);
  }

  g.rotation.y = yaw;
  g.scale.setScalar(scale);
  return g;
}
