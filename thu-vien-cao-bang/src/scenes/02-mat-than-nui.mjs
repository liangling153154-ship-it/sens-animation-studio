/**
 * Scene 02: MẮT THẦN NÚI / NÚI THỦNG — THANG HEN VALLEY (`02-mat-than-nui.glb`)
 *
 * Primary ref (LOOKING ONLY — ZERO embedded images/textures):
 *   dulichcaobang-assets/photos/06-diem-du-lich/mat-than-nui-02.jpg
 * Secondary refs:
 *   mat-than-nui-01.jpg, mat-than-nui-03.jpg, mat-than-nui-04.jpg
 *
 * Iconic Cao Bằng traits:
 *   - Authentic tall rounded-dome bell-shaped Mắt Thần Núi mountain PIERCED CLEANLY ALL THE WAY THROUGH
 *     ("lỗ tròn thông thiên") with a true hollow 3D rock tunnel, pale weathered grey limestone cave-arch brow,
 *     broad rounded forested crown, and naturally flared green foothills sloping seamlessly into the meadow!
 *   - Clustered rounded forest karst domes flanking left & right (ZERO peaks blocking the sky hole!)
 *   - Calm vivid emerald-turquoise mountain lake with iconic flat oval green grassy island in center
 *   - Broad bright-green grassy meadow banks & foreground mossy rocky lakeside promontory with lush bushes
 */
import {
  CB_PALETTE,
  mulberry32,
  clamp,
  lerp,
  smoothstep,
  fbm2D,
  fbm3D,
  makeVertexColorMat,
  colorGeometryFaces,
  buildKarstRange,
  buildShrubCluster,
  buildBoulder,
  buildWaterPlane,
  buildMistCloud,
} from '../cb-geo.mjs';

export const meta = {
  id: '02-mat-than-nui',
  title: 'Mắt Thần Núi (Núi Thủng, Trà Lĩnh)',
  refPhoto: 'C:/Users/Admin/Desktop/xuong anivideo/dulichcaobang-assets/photos/06-diem-du-lich/mat-than-nui-02.jpg',
  camera: {
    pos: [0.3, 4.5, 36.5],
    target: [0.0, 5.2, -16.0],
    fov: 38,
    near: 0.3,
    far: 700,
  },
  lighting: {
    skyTop: '#248ae8',
    skyHorizon: '#c2e8fc',
    skyBottom: '#6f9c5d',
    fogColor: '#c4e6f9',
    fogNear: 82,
    fogFar: 275,
    sunPos: [36, 58, 34],
    sunColor: '#fff6e4',
    sunIntensity: 2.28,
    fillPos: [-32, 26, 26],
    fillColor: '#aad6fb',
    fillIntensity: 0.82,
    hemiSky: '#d4f0ff',
    hemiGround: '#548240',
    hemiIntensity: 1.22,
    exposure: 1.06,
    shadowExtent: 74,
  },
};

/**
 * True Parametric Polar-Ring Hollow 3D Pierced Mắt Thần Núi Mountain (`lỗ tròn thông thiên`)!
 *
 * Carefully matched to `mat-than-nui-02.jpg`:
 *   - Broad rounded bell-dome summit (ZERO pinched tip, ZERO floating hat balls!)
 *   - Gently flared lush forested foothills sweeping smoothly down to y = -0.5m (ZERO dark undercut!)
 *   - Genuine hollow 3D limestone tunnel barrel opening wide in the upper-middle third so bright
 *     blue midday sky shines straight through, crowned by a weathered pale-grey limestone cave-arch brow!
 */
function buildPiercedMatThanPeak(THREE) {
  const group = new THREE.Group();
  group.name = 'MatThanPeak';

  const peakH = 18.6;
  const baseHalfW = 15.2;
  const holeCx = 0.20;
  const holeCy = 9.75;
  const holeRx = 2.45;
  const holeRy = 1.90;

  const segs = 32;
  const faceRings = 9;
  const tunnelRings = 4;

  // Authentic smooth-yet-organic Mắt Thần bell silhouette sampled cleanly around theta in [0, 2*PI):
  //   theta = PI/2  -> broad rounded dome summit (0, peakH)
  //   theta = 0/PI  -> flared convex forested shoulders (~±9.8, 7.5)
  //   theta = -PI/2 -> grounded wide base center (0, -0.5) spreading cleanly across [-baseHalfW, +baseHalfW]!
  function evalOuterPerimeter(theta) {
    // Normalize angle to [-PI, PI]
    let a = theta % (Math.PI * 2);
    if (a > Math.PI) a -= Math.PI * 2;
    if (a < -Math.PI) a += Math.PI * 2;

    // Bottom edge: a in [-PI + 0.30, -0.30] maps linearly across grounded mountain base [-baseHalfW, +baseHalfW]!
    const leftBaseA = -Math.PI + 0.30;
    const rightBaseA = -0.30;
    if (a >= leftBaseA && a <= rightBaseA) {
      const tBase = (a - leftBaseA) / (rightBaseA - leftBaseA); // 0 -> 1
      return [lerp(-baseHalfW, baseHalfW, tBase), -0.5, true];
    }

    // Upper mountain arch: map remaining arc seamlessly from right base (s=0) -> summit dome (s=0.5) -> left base (s=1)!
    let sArc;
    if (a > rightBaseA) {
      sArc = (a - rightBaseA) / (Math.PI - rightBaseA + (Math.PI + leftBaseA));
    } else {
      sArc = (a + Math.PI * 2 - rightBaseA) / (Math.PI - rightBaseA + (Math.PI + leftBaseA));
    }
    // Symmetric normalized distance from summit: d = 0 at summit (sArc=0.5), d = 1 at right/left base feet!
    const side = sArc <= 0.5 ? 1 : -1;
    const d = Math.abs(sArc - 0.5) * 2.0; // 0 = summit crest, 1 = ground base corner

    // Authentic Mắt Thần bell-mogote profile matching mat-than-nui-02.jpg:
    //   - Broad rounded summit dome (d in 0..0.32): circular rounded crown, NEVER a sharp tip!
    //   - Steep forested flanks (d in 0.32..0.72)
    //   - Concave flared foothill apron sweeping smoothly outward to ±baseHalfW at d = 1.0!
    const domeAngle = d * Math.PI * 0.5;
    const yProfile = peakH * Math.pow(Math.max(0, Math.cos(domeAngle)), 1.32) - 0.5 * Math.pow(d, 2.5);
    const xBase = Math.sin(domeAngle) * 7.8 + Math.pow(d, 2.35) * (baseHalfW - 7.8);
    const crag = (fbm2D(side * xBase * 0.14 + 3.2, d * 3.2, 2209) - 0.5) * 1.15 * smoothstep(0.08, 0.35, d) * smoothstep(1.0, 0.85, d);

    return [side * (xBase + crag * 0.7), Math.max(-0.5, yProfile + crag * 0.45), false];
  }

  function evalEyeRim(theta) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    // Authentic cave-arch eye: arched ceiling above (s > 0), slightly flatter rock sill below (s < 0)
    const ryMod = s < 0 ? 0.72 : 1.08;
    const rxMod = 1.0 + 0.06 * Math.cos(theta * 2);
    const jagged = 1.0 + (fbm2D(c * 2.5 + 4.1, s * 2.5 - 1.7, 2203) - 0.5) * 0.12;
    return [holeCx + c * holeRx * rxMod * jagged, holeCy + s * holeRy * ryMod * jagged];
  }

  function evalFacePoint(u, theta, zSign) {
    const [ex, ey] = evalEyeRim(theta);
    const [ox, oy, isBase] = evalOuterPerimeter(theta);

    const pCurve = Math.pow(u, 0.92);
    let x = lerp(ex, ox, pCurve);
    let y = lerp(ey, oy, pCurve);

    const hNorm = clamp(y / peakH, 0, 1);
    const xNorm = clamp(Math.abs(x) / baseHalfW, 0, 1);

    // True natural sloped mountain depth (ZERO dark undercut at base!):
    //   - At eye rim (u = 0): crisp rock arch depth z ~ ±2.55m -> wide bright blue sky shines straight through!
    //   - On upper flanks/summit (isBase = false): smoothly curves to ridge crest z = 0 at u = 1!
    //   - Down to ground foothills (isBase = true, y -> 0): flares WIDE OUTWARD onto the meadow (z ~ ±8.8m at u = 1!)
    const baseFootZ = Math.pow(Math.max(0, 1.0 - xNorm * xNorm), 0.72) * 8.6;
    const ridgeEdgeZ = isBase ? baseFootZ : 0.0;
    const eyeLipZ = lerp(2.55, 1.85, smoothstep(0.45, 0.95, hNorm));
    const midDomeBulge = Math.sin(u * Math.PI) * lerp(5.4, 2.2, Math.pow(hNorm, 0.90)) * (1.0 - 0.35 * xNorm);
    let z = zSign * (lerp(eyeLipZ, ridgeEdgeZ, Math.pow(u, 1.12)) + midDomeBulge);

    // Organic craggy Cao Bằng karst relief outside the clean eye rim
    const holeGuard = smoothstep(0.08, 0.36, u);
    const edgeGuard = isBase ? 1.0 : smoothstep(1.0, 0.85, u);
    const n3 = fbm3D(x * 0.22 + 2.7, y * 0.22 - 1.4, z * 0.22 + 5.1, 2215) - 0.5;
    x += n3 * 0.90 * holeGuard * edgeGuard;
    y += n3 * 0.68 * holeGuard * smoothstep(0.06, 0.24, hNorm);
    z += zSign * n3 * 1.85 * holeGuard * edgeGuard;

    if (y < -0.5) y = -0.5;
    return [x, y, z];
  }

  const vertices = [];
  const indices = [];

  const frontStart = 0;
  for (let ri = 0; ri <= faceRings; ri++) {
    const u = ri / faceRings;
    for (let si = 0; si < segs; si++) {
      const theta = (si / segs) * Math.PI * 2;
      vertices.push(...evalFacePoint(u, theta, 1));
    }
  }

  const backStart = (faceRings + 1) * segs;
  for (let ri = 0; ri <= faceRings; ri++) {
    const u = ri / faceRings;
    for (let si = 0; si < segs; si++) {
      const theta = (si / segs) * Math.PI * 2;
      vertices.push(...evalFacePoint(u, theta, -1));
    }
  }

  const tunnelStart = backStart + (faceRings + 1) * segs;
  for (let ti = 1; ti < tunnelRings; ti++) {
    const tzU = ti / tunnelRings;
    for (let si = 0; si < segs; si++) {
      const theta = (si / segs) * Math.PI * 2;
      const [fx, fy, fz] = evalFacePoint(0, theta, 1);
      const [bx, by, bz] = evalFacePoint(0, theta, -1);
      const rockBump = (fbm3D(fx * 0.65, fy * 0.65, tzU * 4.0, 2231) - 0.5) * 0.22;
      const dx = fx - holeCx;
      const dy = fy - holeCy;
      const dl = Math.max(0.1, Math.hypot(dx, dy));
      vertices.push(
        lerp(fx, bx, tzU) + (dx / dl) * rockBump,
        lerp(fy, by, tzU) + (dy / dl) * rockBump,
        lerp(fz, bz, tzU)
      );
    }
  }

  function pushQuad(a, b, c, d) {
    indices.push(a, b, d);
    indices.push(a, d, c);
  }

  // Track exact triangle index boundary where tunnel starts so ONLY tunnel faces get tunnel shading (ZERO stray teeth!)
  for (let ri = 0; ri < faceRings; ri++) {
    const rA = frontStart + ri * segs;
    const rB = frontStart + (ri + 1) * segs;
    for (let si = 0; si < segs; si++) {
      const sn = (si + 1) % segs;
      pushQuad(rA + si, rB + si, rA + sn, rB + sn);
    }
  }
  for (let ri = 0; ri < faceRings; ri++) {
    const rA = backStart + ri * segs;
    const rB = backStart + (ri + 1) * segs;
    for (let si = 0; si < segs; si++) {
      const sn = (si + 1) % segs;
      pushQuad(rA + si, rA + sn, rB + si, rB + sn);
    }
  }
  const fOuter = frontStart + faceRings * segs;
  const bOuter = backStart + faceRings * segs;
  for (let si = 0; si < segs; si++) {
    const sn = (si + 1) % segs;
    pushQuad(fOuter + si, bOuter + si, fOuter + sn, bOuter + sn);
  }

  const tunnelFaceStart = indices.length / 3;
  const tunnelRingStarts = [frontStart];
  for (let ti = 0; ti < tunnelRings - 1; ti++) {
    tunnelRingStarts.push(tunnelStart + ti * segs);
  }
  tunnelRingStarts.push(backStart);
  for (let ti = 0; ti < tunnelRingStarts.length - 1; ti++) {
    const rA = tunnelRingStarts[ti];
    const rB = tunnelRingStarts[ti + 1];
    for (let si = 0; si < segs; si++) {
      const sn = (si + 1) % segs;
      pushQuad(rA + si, rA + sn, rB + si, rB + sn);
    }
  }

  const rawGeo = new THREE.BufferGeometry();
  rawGeo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  rawGeo.setIndex(indices);

  const cJungleDeep = new THREE.Color(CB_PALETTE.jungleDeep);
  const cJungleMid = new THREE.Color(CB_PALETTE.jungleMid);
  const cJungleBright = new THREE.Color(CB_PALETTE.jungleBright);
  const cJungleSun = new THREE.Color(CB_PALETTE.jungleSun);
  const cRimPale = new THREE.Color(0xa0a8ac);
  const cRimMid = new THREE.Color(0x768188);
  const cTunnelShadow = new THREE.Color(0x3a4954);
  const cTmp = new THREE.Color();

  const coloredGeo = colorGeometryFaces(THREE, rawGeo, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const hNorm = clamp(cy / peakH, 0, 1);
    const dxH = (cx - holeCx) / holeRx;
    const dyH = (cy - holeCy) / holeRy;
    const dHole = Math.hypot(dxH, dyH);
    const nPatch = fbm3D(cx * 0.25, cy * 0.25, cz * 0.25, 2244);

    if (fIdx >= tunnelFaceStart) {
      // Pure hollow limestone tunnel interior barrel!
      const lipProx = smoothstep(0.1, 2.3, Math.abs(cz));
      const ceilShade = ny < -0.2 ? 0.45 : 0.0;
      cTmp.copy(cRimMid).lerp(cRimPale, lipProx * 0.65);
      cTmp.lerp(cTunnelShadow, clamp((1.0 - lipProx) * 0.62 + ceilShade * 0.40, 0, 0.80));
      outCol.copy(cTmp);
      return;
    }

    // Lush Cao Bằng tropical jungle canopy across the whole bell-dome mountain
    if (nPatch < 0.34) outCol.copy(cJungleDeep).lerp(cJungleMid, nPatch / 0.34);
    else if (nPatch < 0.72) outCol.copy(cJungleMid).lerp(cJungleBright, (nPatch - 0.34) / 0.38);
    else outCol.copy(cJungleBright).lerp(cJungleSun, (nPatch - 0.72) / 0.28);
    if (hNorm < 0.22) outCol.lerp(cJungleDeep, (1 - hNorm / 0.22) * 0.22);

    // Iconic weathered pale-grey limestone cave-arch brow arching ABOVE & BESIDE the eye (matches mat-than-nui-02!)
    // Strictly upper & side rim (cy > holeCy - 0.15) so ZERO stray pale teeth appear on the green slope below!
    if (dHole < 2.25 && cy > holeCy - 0.15) {
      const archMask = smoothstep(2.25, 1.05, dHole) * smoothstep(holeCy - 0.15, holeCy + 0.55, cy);
      cTmp.copy(cRimMid).lerp(cRimPale, clamp(0.35 + nPatch * 0.95, 0, 1));
      outCol.lerp(cTmp, clamp(archMask * 1.15, 0, 0.96));
    } else if (hNorm > 0.38 && ny < 0.28 && nPatch > 0.66) {
      outCol.lerp(cRimMid, (nPatch - 0.66) * 1.6);
    }
  });

  const peakMesh = new THREE.Mesh(coloredGeo, makeVertexColorMat(THREE, { roughness: 0.90 }));
  peakMesh.castShadow = true;
  peakMesh.receiveShadow = true;
  group.add(peakMesh);

  group.position.set(0.0, 0.0, -21.0);
  return group;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = 'Scene02_MatThanNui';

  // ==================== 1. HERO PIERCED MẮT THẦN NÚI PEAK ====================
  root.add(buildPiercedMatThanPeak(THREE));

  // ==================== 2. FLANKING CAO BẰNG KARST DOMES (SKY HOLE 100% UNOBSTRUCTED!) ====================
  const flankingKarsts = buildKarstRange(
    THREE,
    [
      // Left mid-range clustered broad green Cao Bằng karst domes (exact skyline cadence of mat-than-nui-02!)
      { x: -19.5, z: -17.0, radiusX: 11.2, radiusZ: 9.8, height: 12.2, cliffExposure: 0.20, hazeAmount: 0.04, seed: 2401 },
      { x: -31.5, z: -20.5, radiusX: 13.8, radiusZ: 11.5, height: 15.2, cliffExposure: 0.26, hazeAmount: 0.12, seed: 2402 },
      { x: -13.5, z: -26.5, radiusX: 10.2, radiusZ: 8.8, height: 11.2, cliffExposure: 0.20, hazeAmount: 0.14, seed: 2403 },
      { x: -42.0, z: -7.5, radiusX: 14.5, radiusZ: 13.0, height: 14.5, cliffExposure: 0.18, hazeAmount: 0.05, seed: 2404 },
      // Soft pale-blue receding domes peeking gently to the LEFT of Mắt Thần!
      { x: -10.8, z: -42.0, radiusX: 10.5, radiusZ: 9.0, height: 14.2, cliffExposure: 0.16, hazeAmount: 0.36, seed: 2405 },
      { x: -20.5, z: -46.0, radiusX: 11.5, radiusZ: 9.5, height: 13.5, cliffExposure: 0.16, hazeAmount: 0.42, seed: 2406 },
      // Iconic solitary smaller distant dome peeking cleanly in the valley gap to the RIGHT of Mắt Thần!
      { x: 14.8, z: -38.0, radiusX: 7.4, radiusZ: 6.5, height: 11.4, cliffExposure: 0.18, hazeAmount: 0.32, seed: 2407 },
      // Right mid dome + towering right-edge green forested mountain flank framing right third!
      { x: 25.5, z: -22.5, radiusX: 13.2, radiusZ: 11.2, height: 14.0, cliffExposure: 0.20, hazeAmount: 0.10, seed: 2408 },
      { x: 35.0, z: -4.5, radiusX: 18.2, radiusZ: 16.5, height: 24.0, cliffExposure: 0.22, hazeAmount: 0.02, seed: 2409 },
      { x: 40.5, z: 13.5, radiusX: 17.0, radiusZ: 16.0, height: 19.5, cliffExposure: 0.18, hazeAmount: 0.0, seed: 2410 },
    ],
    { name: 'FlankingKarsts', bellExponent: 1.34, ridgeStrength: 0.24, hazeColor: 0x86bce0, canopyTufts: false }
  );
  root.add(flankingKarsts);

  // Wispy white midday cumulus clouds floating high in bright blue sky (never blocking the eye hole!)
  for (const [cx, cy, cz, cw, sd] of [
    [-28, 25, -72, 22, 2451],
    [22, 27, -76, 20, 2452],
    [-2, 31, -86, 24, 2453],
  ]) {
    const cl = buildMistCloud(THREE, { width: cw, depth: 6, height: 2.0, puffs: 7, color: 0xf4faff, opacity: 0.68, seed: sd });
    cl.position.set(cx, cy, cz);
    root.add(cl);
  }

  // ==================== 3. VIVID EMERALD-TURQUOISE MOUNTAIN LAKE ====================
  const lakeGroup = new THREE.Group();
  lakeGroup.name = 'MountainLake';
  root.add(lakeGroup);

  const lakeMesh = buildWaterPlane(THREE, {
    width: 88,
    depth: 44,
    segsX: 40,
    segsZ: 24,
    deepColor: 0x227482,
    midColor: 0x38969e,
    shallowColor: 0x56b2a6,
    gradientAxis: 'radial',
    shallowBias: 0.34,
    waveAmp: 0.026,
    roughness: 0.24,
    metalness: 0.04,
    opacity: 0.96,
    seed: 2501,
    colorFn: (cx, cz, u, v, outCol) => {
      const cDeep = new THREE.Color(0x287c8a);
      const cSkyBand = new THREE.Color(0x66bccd);
      const cBankGreen = new THREE.Color(0x3a6f52);
      const n = fbm2D(cx * 0.12 + 2.1, cz * 0.12 - 1.4, 2511);
      const skyRibbon = smoothstep(-2, 10, cx) * smoothstep(16, 4, cz) * smoothstep(-6, 4, cz);
      const edgeProx = smoothstep(12, 25, Math.abs(cx)) * 0.55 + smoothstep(10, 21, Math.abs(cz - 4)) * 0.45;
      outCol.copy(cDeep).lerp(cSkyBand, clamp(n * 0.45 + skyRibbon * 0.62, 0, 1));
      outCol.lerp(cBankGreen, clamp(edgeProx * 0.58, 0, 0.70));
    },
  });
  lakeMesh.position.set(0, 0.0, 5.5);
  lakeGroup.add(lakeMesh);

  // ==================== 4. BROAD SUNLIT GREEN GRASS MEADOWS & ICONIC CENTRAL ISLAND ====================
  const meadowGroup = new THREE.Group();
  meadowGroup.name = 'GrassMeadows';
  root.add(meadowGroup);

  function makeMeadowPad(rx, rz, h, x, z, seed, rotY = 0) {
    const raw = new THREE.CylinderGeometry(1.0, 1.18, h, 22, 2);
    const p = raw.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const lx = p.getX(i);
      const ly = p.getY(i);
      const lz = p.getZ(i);
      const ang = Math.atan2(lz, lx);
      const warp = 1.0 + 0.15 * Math.sin(ang * 3 + seed) + 0.09 * Math.cos(ang * 5 - seed * 0.7);
      const topBump = ly > 0 ? (fbm2D(lx * 1.8 + seed, lz * 1.8, seed + 5) - 0.5) * 0.12 : 0;
      p.setXYZ(i, lx * rx * warp, ly + topBump, lz * rz * warp);
    }
    const cBright = new THREE.Color(0x7cbe44);
    const cMid = new THREE.Color(0x5ea036);
    const cEdge = new THREE.Color(0x9a9c52);
    const geo = colorGeometryFaces(THREE, raw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
      const n = fbm2D(cx * 0.35 + seed, cz * 0.35, seed + 17);
      outCol.copy(cMid).lerp(cBright, clamp(n * 1.15, 0, 1));
      if (ny < 0.55) outCol.lerp(cEdge, 0.55);
    });
    const m = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.92 }));
    m.position.set(x, h * 0.34, z);
    m.rotation.y = rotY;
    m.receiveShadow = true;
    return m;
  }

  // Iconic flat oval green grassy island floating right in the center of the turquoise lake!
  meadowGroup.add(makeMeadowPad(5.4, 1.70, 0.26, -1.8, 5.4, 2601, 0.03));

  // Broad flat lush grass meadows wrapping the far lake shore right beneath Mắt Thần Núi & flanking karsts!
  meadowGroup.add(makeMeadowPad(22.5, 6.4, 0.44, -8.5, -9.5, 2602, -0.04));
  meadowGroup.add(makeMeadowPad(20.5, 6.0, 0.44, 14.5, -9.0, 2603, 0.05));
  meadowGroup.add(makeMeadowPad(14.5, 4.5, 0.38, -22.5, -1.5, 2604, 0.14));

  // Left grassy spit jutting gently into left foreground lake water
  meadowGroup.add(makeMeadowPad(9.8, 4.0, 0.42, -19.8, 11.4, 2605, -0.10));
  meadowGroup.add(makeMeadowPad(11.0, 5.5, 0.52, -21.0, 19.5, 2606, 0.08));

  // Right sandy-green cove bank curving cleanly in from right side
  meadowGroup.add(makeMeadowPad(10.5, 4.8, 0.46, 17.8, 8.2, 2607, -0.18));

  // Foreground bright-green grassy meadow rim framing the bottom edge!
  const fgRaw = new THREE.PlaneGeometry(58, 20, 32, 12);
  fgRaw.rotateX(-Math.PI / 2);
  const fgPos = fgRaw.attributes.position;
  for (let i = 0; i < fgPos.count; i++) {
    const x = fgPos.getX(i);
    const z = fgPos.getZ(i) + 28.0;
    const shoreZ = 22.8 - smoothstep(4, 18, x) * 5.2 - smoothstep(-6, -20, x) * 4.2 + Math.sin(x * 0.24) * 1.1;
    const landMask = smoothstep(shoreZ - 1.8, shoreZ + 2.8, z);
    const hillSlope = smoothstep(24.5, 36.5, z) * 1.65 + (fbm2D(x * 0.14, z * 0.14, 2650) - 0.5) * 0.42;
    fgPos.setXYZ(i, x, lerp(-0.55, 0.36 + hillSlope, landMask), z);
  }
  const fgGeo = colorGeometryFaces(THREE, fgRaw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.22 + 3.1, cz * 0.22, 2655);
    outCol.setHex(0x5b9b34).lerp(new THREE.Color(0x82c448), clamp(n * 1.1, 0, 1));
    if (cy < 0.12) outCol.lerp(new THREE.Color(0x8e8656), 0.55);
  });
  const fgMesh = new THREE.Mesh(fgGeo, makeVertexColorMat(THREE, { roughness: 0.92 }));
  fgMesh.receiveShadow = true;
  meadowGroup.add(fgMesh);

  // ==================== 5. SHORELINE ROCKS, MOSSY BOULDERS & LAKESIDE BUSHES ====================
  const shoreGroup = new THREE.Group();
  shoreGroup.name = 'ShorelineRocks';
  root.add(shoreGroup);

  const rRand = mulberry32(2701);
  // Right-foreground mossy dark-grey boulder promontory + dense lush lakeside bushes (mat-than-nui-02 bottom-right!)
  const rockCoords = [
    [2.8, 0.14, 16.6, 1.25, 0.56, 1.00],
    [4.6, 0.18, 16.0, 1.45, 0.68, 1.15],
    [6.4, 0.24, 15.2, 1.38, 0.64, 1.10],
    [8.2, 0.28, 16.2, 1.65, 0.76, 1.28],
    [10.2, 0.30, 14.8, 1.50, 0.72, 1.18],
    [1.6, 0.06, 17.8, 0.90, 0.38, 0.78],
    [13.4, 0.24, 9.2, 1.12, 0.54, 0.92],
    [-14.5, 0.16, 11.4, 1.02, 0.48, 0.86],
  ];
  for (let i = 0; i < rockCoords.length; i++) {
    const [bx, by, bz, rx, ry, rz] = rockCoords[i];
    const b = buildBoulder(THREE, {
      radiusX: rx,
      radiusY: ry,
      radiusZ: rz,
      mossy: true,
      baseColor: 0x5c605c,
      warmColor: 0x7b786c,
      mossColor: CB_PALETTE.jungleMid,
      seed: 2710 + i,
    });
    b.position.set(bx, by, bz);
    shoreGroup.add(b);
  }

  const bushCoords = [
    [3.8, 0.42, 16.1, 1.25],
    [5.8, 0.48, 15.2, 1.65],
    [8.2, 0.52, 15.4, 1.90],
    [10.8, 0.58, 15.8, 2.05],
    [14.2, 0.64, 16.2, 2.20],
    [17.2, 0.68, 14.0, 2.30],
    [19.8, 0.75, 11.2, 2.15],
    [12.8, 0.68, 21.8, 1.95],
    [8.2, 0.58, 23.2, 1.55],
    [-16.5, 0.35, 10.8, 1.25],
    [-9.5, 0.32, -8.2, 1.25],
    [-3.5, 0.32, -8.6, 1.15],
    [9.2, 0.32, -8.0, 1.25],
  ];
  for (let i = 0; i < bushCoords.length; i++) {
    const [sx, sy, sz, sc] = bushCoords[i];
    const sh = buildShrubCluster(THREE, {
      count: 6,
      radius: 0.95,
      scale: sc * (0.9 + rRand() * 0.25),
      seed: 2750 + i,
    });
    sh.position.set(sx, sy, sz);
    shoreGroup.add(sh);
  }

  return root;
}
