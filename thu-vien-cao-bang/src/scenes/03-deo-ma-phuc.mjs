/**
 * Scene 03 — ĐÈO MÃ PHỤC (Multi-Tiered Winding Mountain Pass — Reusable "Dốc" for "Anh Bán Mắm")
 *
 * Pure zero-texture flat-shaded / vertex-colored PBR low-poly 3D scene (`images === 0, textures === 0`).
 * Modeled directly from `06-diem-du-lich/deo-ma-phuc-01.jpg` (+ `02..05.jpg`):
 *   - High overlook down the iconic V-shaped Cao Bằng mountain pass framed by towering lush emerald
 *     jungle mountain walls on the left & bold exposed vertical grey-ochre limestone cliff faces on the upper-right!
 *   - Crisp sunlit pale silver-grey multi-tiered S-curve / hairpin asphalt highway (`PassRoad` + `RoadMarkings`)
 *     sweeping from bottom-left -> Hairpin #1 around earthy-ochre cultivated terraces -> sweeping bottom-right
 *     banked hairpin -> mid-right cliff traverse -> upper pass saddle & roadside houses (`PassBuildings`)!
 *   - Stacked misty rounded Cao Bằng karst towers rising cleanly inside the central V-valley sky gap (`FarKarstSaddle`)!
 */
import {
  mulberry32,
  clamp,
  lerp,
  smoothstep,
  fbm2D,
  fbm3D,
  CB_PALETTE,
  makeMat,
  makeVertexColorMat,
  colorGeometryFaces,
  buildKarstDome,
  buildTree,
  buildShrubCluster,
  buildMistCloud,
} from '../cb-geo.mjs';

export const meta = {
  id: '03-deo-ma-phuc',
  title: 'Đèo Mã Phục',
  refPhoto: 'C:/Users/Admin/Desktop/xuong anivideo/dulichcaobang-assets/photos/06-diem-du-lich/deo-ma-phuc-01.jpg',
  aspect: [1024, 680],
  camera: {
    pos: [-1.2, 36.5, 61.5],
    target: [1.5, 8.2, -9.5],
    fov: 45,
    near: 0.4,
    far: 540,
  },
  lighting: {
    skyTop: '#9ec0e0',
    skyHorizon: '#e9eff4',
    skyBottom: '#6a8d5e',
    fogColor: '#d9e5ee',
    fogNear: 88,
    fogFar: 295,
    sunPos: [16, 72, 52],
    sunColor: '#fff7e6',
    sunIntensity: 2.35,
    fillPos: [-45, 36, 26],
    fillColor: '#cde4fa',
    fillIntensity: 1.05,
    hemiSky: '#dcebfa',
    hemiGround: '#4a6b35',
    hemiIntensity: 1.38,
    exposure: 1.08,
    shadowExtent: 86,
  },
};

function buildPassRoadSpline(THREE) {
  // Multi-tier S-curve / hairpin pass road faithfully tracing `deo-ma-phuc-01.jpg` bottom-to-top:
  //   1. Bottom-left straight entry climbing into Hairpin #1
  //   2. Hairpin #1 looping right around the warm earthy-ochre + green terraced inner hillock
  //   3. Broad lower-right sweeping banked hairpin bend (kept fully inside right frame margin!)
  //   4. Mid-right climbing traverse along the foot of the towering limestone cliff wall
  //   5. Upper S-curve ascending past the pale sky-blue pass-summit rest house into the distant saddle!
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

function sampleRoad(THREE, curve, steps = 220) {
  const samples = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const p = curve.getPoint(u);
    const tang = curve.getTangent(u);
    const lenXZ = Math.hypot(tang.x, tang.z) || 1;
    const tx = tang.x / lenXZ;
    const tz = tang.z / lenXZ;
    // Viewer right perpendicular when travelling toward -Z: (+tz, -tx) ->Wait: if tang=(0, -1), right is (+1, 0) = (-tz, +tx)!
    const rx = -tz;
    const rz = tx;
    samples.push({ u, x: p.x, y: p.y, z: p.z, tx, ty: tang.y, tz, rx, rz });
  }
  return samples;
}

/**
 * Evaluate natural wide-V Mã Phục valley + conformal roadbed shelf (strictly below asphalt!).
 */
function evalValleyHeight(x, z, roadSamples) {
  const uZ = clamp((44 - z) / 98, 0, 1);
  let baseY = lerp(0.0, 18.2, Math.pow(uZ, 1.06));

  // Wide sculptural V-valley walls squeezing gently toward the upper saddle while keeping the top sky notch wide & open!
  const leftEdge = lerp(-17.5, -11.5, smoothstep(0.0, 0.85, uZ));
  const rightEdge = lerp(23.5, 13.5, smoothstep(0.0, 0.85, uZ));
  const leftDist = Math.max(0, leftEdge - x);
  const rightDist = Math.max(0, x - rightEdge);
  baseY += Math.pow(leftDist, 1.24) * 0.72 + Math.pow(rightDist, 1.26) * 0.78;

  // Rounded inner cultivated hillock inside Hairpin #1 (`x ~ -4.5, z ~ 22.5`)
  const dTongue = Math.hypot((x + 4.4) / 7.2, (z - 22.8) / 11.8);
  if (dTongue < 1.25) {
    baseY += Math.pow(Math.max(0, 1 - dTongue / 1.25), 1.55) * 4.2;
  }

  // Lush vegetated ridge spur inside Hairpin #2 (`x ~ 11.5, z ~ 19.5`)
  const dLoop2 = Math.hypot((x - 11.5) / 8.0, (z - 19.2) / 6.8);
  if (dLoop2 < 1.2) {
    baseY += Math.pow(Math.max(0, 1 - dLoop2 / 1.2), 1.5) * 3.6;
  }

  // Stepped bright green terraces climbing the upper-right hillside above the mid-right S-curve!
  const terraceMask = smoothstep(-48, -36, z) * smoothstep(-10, -20, z) * smoothstep(1.0, 6.0, x) * smoothstep(28, 18, x);
  if (terraceMask > 0.01) {
    const rawStep = baseY * 0.85;
    const stepped = Math.floor(rawStep) + smoothstep(0.0, 0.30, rawStep - Math.floor(rawStep));
    baseY = lerp(baseY, stepped / 0.85 + 0.25, terraceMask * 0.72);
  }

  const n = (fbm2D(x * 0.075 + 4.1, z * 0.075 - 2.7, 303) - 0.5) * 2.4;
  baseY += n;

  // Conformal shelf carved directly beneath roadbed (guarantees ZERO floating road & ZERO terrain poking through!)
  let bestD2 = Infinity;
  let bestSample = null;
  for (let i = 0; i < roadSamples.length; i += 2) {
    const s = roadSamples[i];
    const dx = x - s.x;
    const dz = z - s.z;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestSample = s;
    }
  }
  const dist = Math.sqrt(bestD2);
  if (bestSample && dist < 8.6) {
    const roadBlend = 1.0 - smoothstep(2.65, 8.4, dist);
    const targetY = bestSample.y - 0.32;
    baseY = lerp(baseY, targetY, roadBlend);
  }

  return { y: baseY, roadDist: dist, nearestRoad: bestSample };
}

/**
 * Build continuous upward-facing 3D sunlit asphalt highway + gravel shoulders + outer stone retaining walls!
 */
function buildRoadMeshes(THREE, roadSamples) {
  const roadGroup = new THREE.Group();
  roadGroup.name = 'PassRoad';

  const halfW = 1.62;
  const shoulderW = 2.15;
  const skirtDrop = 1.85;

  const roadVerts = [];
  const roadIdx = [];
  const skirtVerts = [];
  const skirtIdx = [];

  for (let i = 0; i < roadSamples.length; i++) {
    const s = roadSamples[i];
    const lx = s.x - s.rx * halfW;
    const lz = s.z - s.rz * halfW;
    const rx = s.x + s.rx * halfW;
    const rz = s.z + s.rz * halfW;
    const slx = s.x - s.rx * shoulderW;
    const slz = s.z - s.rz * shoulderW;
    const srx = s.x + s.rx * shoulderW;
    const srz = s.z + s.rz * shoulderW;

    roadVerts.push(
      slx, s.y - 0.04, slz,
      lx, s.y + 0.08, lz,
      s.x, s.y + 0.13, s.z,
      rx, s.y + 0.08, rz,
      srx, s.y - 0.04, srz
    );

    skirtVerts.push(
      slx, s.y - 0.03, slz,
      slx - s.rx * 0.55, s.y - skirtDrop, slz - s.rz * 0.55,
      srx, s.y - 0.03, srz,
      srx + s.rx * 0.55, s.y - skirtDrop, srz + s.rz * 0.55
    );

    if (i < roadSamples.length - 1) {
      const a = i * 5;
      const b = (i + 1) * 5;
      // Strictly UPWARD (+Y) counter-clockwise winding: (a+k, a+k+1, b+k+1) and (a+k, b+k+1, b+k)!
      for (let k = 0; k < 4; k++) {
        roadIdx.push(a + k, a + k + 1, b + k + 1);
        roadIdx.push(a + k, b + k + 1, b + k);
      }

      const sa = i * 4;
      const sb = (i + 1) * 4;
      skirtIdx.push(sa + 0, sb + 0, sb + 1);
      skirtIdx.push(sa + 0, sb + 1, sa + 1);
      skirtIdx.push(sa + 2, sa + 3, sb + 3);
      skirtIdx.push(sa + 2, sb + 3, sb + 2);
    }
  }

  const rawRoad = new THREE.BufferGeometry();
  rawRoad.setAttribute('position', new THREE.Float32BufferAttribute(roadVerts, 3));
  rawRoad.setIndex(roadIdx);

  // Authentic sunlit mountain-pass charcoal-silver asphalt so crisp white outer lines & yellow dashes pop!
  const cAsphaltBright = new THREE.Color(0x9ea3aa);
  const cAsphaltTrack = new THREE.Color(0x7c828a);
  const cShoulder = new THREE.Color(0xa69b84);
  const roadGeo = colorGeometryFaces(THREE, rawRoad, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const slot = fIdx % 8;
    if (slot < 2 || slot >= 6) {
      outCol.copy(cShoulder);
    } else {
      const wear = (fbm2D(cx * 0.32, cz * 0.32, 319) - 0.5) * 0.16;
      outCol.copy(cAsphaltTrack).lerp(cAsphaltBright, clamp(0.62 + wear, 0, 1));
    }
  });
  const roadMesh = new THREE.Mesh(
    roadGeo,
    makeVertexColorMat(THREE, { roughness: 0.78, side: THREE.DoubleSide })
  );
  roadMesh.receiveShadow = true;
  roadMesh.castShadow = true;
  roadGroup.add(roadMesh);

  const rawSkirt = new THREE.BufferGeometry();
  rawSkirt.setAttribute('position', new THREE.Float32BufferAttribute(skirtVerts, 3));
  rawSkirt.setIndex(skirtIdx);
  const skirtGeo = rawSkirt.toNonIndexed();
  skirtGeo.computeVertexNormals();
  const skirtMesh = new THREE.Mesh(
    skirtGeo,
    makeMat(THREE, 0x7b786d, { roughness: 0.92, side: THREE.DoubleSide })
  );
  skirtMesh.receiveShadow = true;
  roadGroup.add(skirtMesh);

  return roadGroup;
}

/**
 * Crisp painted white edge lines, yellow center dashes, curved concrete guard blocks & white-red km posts.
 */
function buildRoadMarkings(THREE, roadSamples) {
  const markGroup = new THREE.Group();
  markGroup.name = 'RoadMarkings';

  const whiteMat = makeMat(THREE, 0xf6f8fa, { roughness: 0.52, side: THREE.DoubleSide });
  const yellowMat = makeMat(THREE, 0xebc038, { roughness: 0.56 });
  const redMat = makeMat(THREE, 0xd8322c, { roughness: 0.62 });
  const concreteMat = makeMat(THREE, 0xdad7cc, { roughness: 0.82 });

  function makeEdgeStrip(offsetDist) {
    const verts = [];
    const idx = [];
    const halfLine = 0.075;
    for (let i = 0; i < roadSamples.length; i++) {
      const s = roadSamples[i];
      const o1 = offsetDist - halfLine;
      const o2 = offsetDist + halfLine;
      verts.push(
        s.x + s.rx * o1, s.y + 0.13, s.z + s.rz * o1,
        s.x + s.rx * o2, s.y + 0.13, s.z + s.rz * o2
      );
      if (i < roadSamples.length - 1) {
        const a = i * 2;
        const b = (i + 1) * 2;
        idx.push(a, a + 1, b + 1, a, b + 1, b);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    geo.setIndex(idx);
    const nonIdx = geo.toNonIndexed();
    nonIdx.computeVertexNormals();
    return new THREE.Mesh(nonIdx, whiteMat);
  }

  markGroup.add(makeEdgeStrip(-1.42), makeEdgeStrip(1.42));

  const dashGeo = new THREE.BoxGeometry(0.13, 0.04, 1.28);
  const postBaseGeo = new THREE.BoxGeometry(0.20, 0.50, 0.20);
  const postTopGeo = new THREE.BoxGeometry(0.21, 0.20, 0.21);
  const blockGeo = new THREE.BoxGeometry(0.30, 0.46, 1.18);

  for (let i = 2; i < roadSamples.length - 2; i += 4) {
    const s = roadSamples[i];
    const yaw = Math.atan2(s.tx, s.tz);

    const dash = new THREE.Mesh(dashGeo, yellowMat);
    dash.position.set(s.x, s.y + 0.15, s.z);
    dash.rotation.y = yaw;
    markGroup.add(dash);

    const sp = roadSamples[Math.max(0, i - 3)];
    const sn = roadSamples[Math.min(roadSamples.length - 1, i + 3)];
    const crossY = (s.tx - sp.tx) * (sn.tz - s.tz) - (s.tz - sp.tz) * (sn.tx - s.tx);
    const turnMag = Math.hypot(sn.tx - sp.tx, sn.tz - sp.tz);

    if (turnMag > 0.20) {
      const side = crossY >= 0 ? -1 : 1;
      const blk = new THREE.Mesh(blockGeo, concreteMat);
      blk.position.set(s.x + s.rx * side * 1.90, s.y + 0.26, s.z + s.rz * side * 1.90);
      blk.rotation.y = yaw;
      blk.castShadow = true;
      markGroup.add(blk);
    } else if (i % 8 === 2) {
      const side = i % 16 === 2 ? 1 : -1;
      const px = s.x + s.rx * side * 1.85;
      const pz = s.z + s.rz * side * 1.85;
      const pBase = new THREE.Mesh(postBaseGeo, whiteMat);
      pBase.position.set(px, s.y + 0.26, pz);
      const pTop = new THREE.Mesh(postTopGeo, redMat);
      pTop.position.set(px, s.y + 0.58, pz);
      markGroup.add(pBase, pTop);
    }
  }

  return markGroup;
}

/**
 * Organic jagged exposed limestone karst cliff buttress (grey + charcoal streak + warm golden-ochre limestone + mossy ledges!).
 */
function buildCraggyCliffButtress(THREE, rx, ry, rz, seed = 411) {
  const raw = new THREE.IcosahedronGeometry(1.0, 2);
  const pos = raw.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Vertical karst strata fluting + jagged ledges
    const flute = Math.sin(z * 5.2 + x * 3.1 + seed) * 0.14;
    const crag = (fbm3D(x * 1.9 + 2.3, y * 1.1, z * 1.9 - 1.7, seed) - 0.5) * 0.42;
    const steepFront = x < 0 ? 0.72 : 1.12; // Flatter sheer cliff face facing into valley (-X)!
    pos.setXYZ(
      i,
      x * rx * steepFront * (1 + crag + flute),
      y * ry * (1 + crag * 0.55),
      z * rz * (1 + crag + flute)
    );
  }

  const cGreyPale = new THREE.Color(0x9ca09e);
  const cGreyDark = new THREE.Color(0x4b5257);
  const cOchre = new THREE.Color(0xc4a262);
  const cMoss = new THREE.Color(0x3a7a2f);
  const cJungle = new THREE.Color(0x235924);

  const geo = colorGeometryFaces(THREE, raw, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const stripe = fbm3D(cx * 0.28, cy * 0.05, cz * 0.28, seed + 53);
    const patch = fbm3D(cx * 0.16 + 3.1, cy * 0.18, cz * 0.16, seed + 97);
    if (ny > 0.50) {
      outCol.copy(cJungle).lerp(cMoss, patch);
    } else if (nx < -0.25) {
      // Exposed valley-facing sheer vertical limestone strata (grey + charcoal + warm ochre!)
      if (stripe > 0.62) outCol.copy(cOchre).lerp(cGreyPale, (stripe - 0.62) * 0.9);
      else if (stripe > 0.34) outCol.copy(cGreyPale).lerp(cGreyDark, (0.62 - stripe) * 1.8);
      else outCol.copy(cGreyDark).lerp(cJungle, (0.34 - stripe) * 1.3);
      if (patch > 0.74 && ny > 0.18) outCol.lerp(cMoss, 0.65);
    } else {
      outCol.copy(cJungle).lerp(cMoss, clamp(patch + 0.15, 0, 1));
    }
  });

  const mesh = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.92 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = '03-deo-ma-phuc';

  const rand = mulberry32(30303);
  const curve = buildPassRoadSpline(THREE);
  const roadSamples = sampleRoad(THREE, curve, 220);

  // ==================== 1. CONFORMAL VALLEY & TERRACED SLOPES (`TerracedSlopes`) ====================
  const terracedGroup = new THREE.Group();
  terracedGroup.name = 'TerracedSlopes';

  const terrainW = 124;
  const terrainD = 114;
  const rawTerrain = new THREE.PlaneGeometry(terrainW, terrainD, 76, 76);
  rawTerrain.rotateX(-Math.PI / 2);
  const tPos = rawTerrain.attributes.position;

  for (let i = 0; i < tPos.count; i++) {
    const vx = tPos.getX(i);
    const vz = tPos.getZ(i) - 5.0; // z in [-62, +52]
    const ev = evalValleyHeight(vx, vz, roadSamples);
    tPos.setXYZ(i, vx, ev.y, vz);
  }

  const cJungleDeep = new THREE.Color(0x1f5926);
  const cJungleMid = new THREE.Color(0x2f752c);
  const cJungleBright = new THREE.Color(0x479433);
  const cTerraceSun = new THREE.Color(0x76ba3a);
  const cSoilOchre = new THREE.Color(0xad863c);
  const cSoilWarm = new THREE.Color(0xc9a04c);
  const cRockCut = new THREE.Color(0x767062);

  const terrainGeo = colorGeometryFaces(THREE, rawTerrain, (cx, cy, cz, nx, ny, nz, fIdx, outCol) => {
    const n = fbm2D(cx * 0.13 + 3.2, cz * 0.13 - 1.9, 309);
    const fine = fbm2D(cx * 0.34, cz * 0.34, 331);

    if (n < 0.36) outCol.copy(cJungleDeep).lerp(cJungleMid, n / 0.36);
    else if (n < 0.72) outCol.copy(cJungleMid).lerp(cJungleBright, (n - 0.36) / 0.36);
    else outCol.copy(cJungleBright).lerp(cTerraceSun, (n - 0.72) / 0.28);

    // Signature inner Hairpin #1 earthy-ochre cultivated hillside (`deo-ma-phuc-01.jpg` foreground center-left!)
    const tongueDist = Math.hypot((cx + 4.4) / 6.2, (cz - 22.8) / 10.6);
    if (tongueDist < 1.0) {
      const tMask = smoothstep(1.0, 0.30, tongueDist);
      const isSoil = fine > 0.30 && cx < -1.5;
      const patchCol = isSoil
        ? cSoilOchre.clone().lerp(cSoilWarm, fine)
        : cJungleBright.clone().lerp(cTerraceSun, fine);
      outCol.lerp(patchCol, tMask * 0.90);
    }

    // Stepped bright chartreuse-emerald agricultural terraces on upper-right slope (`z in [-46..-16], x in [2..24]`)
    const upperTerr = smoothstep(-48, -36, cz) * smoothstep(-10, -18, cz) * smoothstep(0.5, 4.5, cx) * smoothstep(26, 16, cx);
    if (upperTerr > 0.04) {
      const band = Math.sin(cy * 2.8 + cz * 0.32) * 0.5 + 0.5;
      const tCol = cJungleMid.clone().lerp(cTerraceSun, band);
      outCol.lerp(tCol, upperTerr * 0.85);
    }

    // Small warm ochre-green terrace shelf left of upper curve (`x in [-5..4], z in [-29..-16]`)
    const midTerr = Math.hypot((cx - 0.6) / 5.8, (cz + 22.0) / 6.0);
    if (midTerr < 1.0) {
      outCol.lerp(cSoilOchre.clone().lerp(cTerraceSun, fine * 0.75), smoothstep(1.0, 0.25, midTerr) * 0.72);
    }

    // Steep rocky road-cut on lower-right slope
    if (ny < 0.68 && cx > 12.0 && cz > -6.0) {
      const rMix = smoothstep(0.68, 0.34, ny) * smoothstep(12.0, 22.0, cx);
      outCol.lerp(cRockCut, rMix * 0.72);
    }
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, makeVertexColorMat(THREE, { roughness: 0.90 }));
  terrainMesh.receiveShadow = true;
  terracedGroup.add(terrainMesh);

  // Dense lush Cao Bằng mountain jungle canopy carpet blanketing BOTH valley flanks & hairpin islands!
  const canopyColors = [0x1c5223, 0x2a6c2a, 0x3c8630, 0x549c34, 0x6cb03a];
  for (let i = 0; i < 245; i++) {
    const tx = lerp(-40, 38, rand());
    const tz = lerp(-46, 42, rand());
    const ev = evalValleyHeight(tx, tz, roadSamples);
    if (ev.roadDist < 4.35) continue; // Keep entire narrow pass highway, curbs & hairpin inner corners 100% clear!
    // Keep Hairpin #1 earthy-ochre cultivated hillside clearly visible
    if (Math.hypot((tx + 4.8) / 3.9, (tz - 22.8) / 7.2) < 1.0) continue;
    // Keep pass summit houses & upper-right green terraced fields clear
    if (Math.hypot(tx + 5.2, tz + 36.2) < 5.6) continue;
    if (tx > 3.5 && tx < 18.5 && tz < -17 && tz > -40 && rand() < 0.72) continue;

    if (rand() > 0.36) {
      const sh = buildShrubCluster(THREE, {
        count: 4 + (i % 3),
        radius: 1.35 + rand() * 0.95,
        scale: 1.45 + rand() * 1.35,
        colors: canopyColors,
        seed: 3400 + i * 19,
      });
      sh.position.set(tx, ev.y - 0.16, tz);
      terracedGroup.add(sh);
    } else {
      const tr = buildTree(THREE, {
        scale: 1.15 + rand() * 1.25,
        trunkHeight: 1.0,
        foliageColors: canopyColors,
        crownSpread: 1.32,
        seed: 3100 + i * 17,
      });
      tr.position.set(tx, ev.y - 0.25, tz);
      terracedGroup.add(tr);
    }
  }

  // Sculpted emerald-chartreuse stepped terraced field ridges on upper-right hillside (`deo-ma-phuc-01.jpg`!)
  const terraceStepMat = makeMat(THREE, 0x6eb33a, { roughness: 0.88 });
  const terraceEdgeMat = makeMat(THREE, 0x3b7b2b, { roughness: 0.92 });
  for (let t = 0; t < 6; t++) {
    const tx = 10.5 + t * 1.45;
    const tz = -22.5 - t * 2.4;
    const ev = evalValleyHeight(tx, tz, roadSamples);
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(5.8 - t * 0.35, 0.55, 2.2), terraceStepMat);
    shelf.position.set(tx, ev.y + 0.18, tz);
    shelf.rotation.y = -0.32;
    shelf.receiveShadow = true;
    const berm = new THREE.Mesh(new THREE.BoxGeometry(5.9 - t * 0.35, 0.28, 0.32), terraceEdgeMat);
    berm.position.set(tx - 0.95, ev.y + 0.04, tz + 0.95);
    berm.rotation.y = -0.32;
    terracedGroup.add(shelf, berm);
  }

  // Subtle forested summit knoll behind the top bend so the pass highway disappears naturally over the ridge!
  const summitKnoll = buildShrubCluster(THREE, {
    count: 6,
    radius: 3.4,
    scale: 2.8,
    colors: [0x2a692b, 0x3f8432, 0x579e38],
    seed: 3981,
  });
  summitKnoll.position.set(-10.5, 19.2, -55.0);
  terracedGroup.add(summitKnoll);
  root.add(terracedGroup);

  // ==================== 2. MULTI-TIER PASS ROAD & MARKINGS (`PassRoad`, `RoadMarkings`) ====================
  root.add(buildRoadMeshes(THREE, roadSamples));
  root.add(buildRoadMarkings(THREE, roadSamples));

  // ==================== 3. LEFT TOWERING JUNGLE MOUNTAIN WALL (`LeftMountainWall`) ====================
  // Spaced wide enough to leave the authentic ~38% sky V-notch at top-center (`deo-ma-phuc-01.jpg`!)
  const leftWall = new THREE.Group();
  leftWall.name = 'LeftMountainWall';
  const leftKarstDefs = [
    { x: -42, y: 2.0, z: 22, radiusX: 25, radiusZ: 24, height: 39, bellExponent: 1.44, cliffExposure: 0.16, seed: 3011 },
    { x: -41, y: 5.0, z: -4, radiusX: 25, radiusZ: 23, height: 45, bellExponent: 1.48, cliffExposure: 0.20, seed: 3012 },
    { x: -37, y: 8.0, z: -30, radiusX: 23, radiusZ: 22, height: 46, bellExponent: 1.50, cliffExposure: 0.22, seed: 3013 },
    { x: -31, y: 10.5, z: -56, radiusX: 20, radiusZ: 18, height: 39, bellExponent: 1.52, cliffExposure: 0.20, hazeAmount: 0.18, seed: 3014 },
  ];
  for (const d of leftKarstDefs) {
    const m = buildKarstDome(THREE, { ...d, tuftCount: 14, tuftScale: 0.72 });
    m.position.set(d.x, d.y, d.z);
    leftWall.add(m);
  }
  root.add(leftWall);

  // ==================== 4. RIGHT TOWERING LIMESTONE CLIFF WALL (`RightCliffWall`) ====================
  const rightWall = new THREE.Group();
  rightWall.name = 'RightCliffWall';
  const rightKarstDefs = [
    { x: 46, y: 4.0, z: 18, radiusX: 22, radiusZ: 23, height: 43, bellExponent: 1.48, cliffExposure: 0.56, seed: 3021 },
    { x: 43, y: 7.0, z: -8, radiusX: 24, radiusZ: 23, height: 48, bellExponent: 1.52, cliffExposure: 0.68, seed: 3022 },
    { x: 38, y: 10.0, z: -34, radiusX: 22, radiusZ: 22, height: 46, bellExponent: 1.54, cliffExposure: 0.55, seed: 3023 },
    { x: 33, y: 12.0, z: -58, radiusX: 19, radiusZ: 19, height: 38, bellExponent: 1.48, cliffExposure: 0.36, hazeAmount: 0.18, seed: 3024 },
  ];
  for (const d of rightKarstDefs) {
    const m = buildKarstDome(THREE, { ...d, tuftCount: 12, tuftScale: 0.70 });
    m.position.set(d.x, d.y, d.z);
    rightWall.add(m);
  }

  // Signature organic jagged exposed grey & warm-ochre limestone cliff buttresses on upper-right (`deo-ma-phuc-01.jpg`!)
  const buttressDefs = [
    { pos: [33.5, 29.0, 9.5], scale: [9.5, 16.5, 13.5], yaw: -0.18, seed: 3411 },
    { pos: [30.5, 25.5, -5.5], scale: [8.5, 14.5, 12.0], yaw: -0.25, seed: 3422 },
    { pos: [27.0, 22.0, -19.5], scale: [7.5, 12.0, 10.5], yaw: -0.30, seed: 3433 },
    { pos: [28.0, 15.5, 15.5], scale: [6.8, 8.5, 9.5], yaw: -0.22, seed: 3444 },
  ];
  for (const bd of buttressDefs) {
    const b = buildCraggyCliffButtress(THREE, bd.scale[0], bd.scale[1], bd.scale[2], bd.seed);
    b.position.set(...bd.pos);
    b.rotation.y = bd.yaw;
    rightWall.add(b);

    // Hanging mossy cliff-ledge foliage tufts breaking up the exposed limestone vertical wall (`deo-ma-phuc-01.jpg`!)
    for (let m = 0; m < 4; m++) {
      const ledgeMoss = buildShrubCluster(THREE, {
        count: 3,
        radius: 1.15,
        scale: 1.15 + m * 0.18,
        colors: [0x1f5724, 0x31742b, 0x4c9134],
        seed: bd.seed + 50 + m * 13,
      });
      ledgeMoss.position.set(
        bd.pos[0] - bd.scale[0] * 0.62,
        bd.pos[1] - bd.scale[1] * 0.35 + m * (bd.scale[1] * 0.26),
        bd.pos[2] + (m - 1.5) * (bd.scale[2] * 0.32)
      );
      rightWall.add(ledgeMoss);
    }
  }
  root.add(rightWall);

  // ==================== 5. DISTANT CAO BẰNG KARST PEAKS IN THE WIDE V-GAP (`FarKarstSaddle`) ====================
  const farSaddle = new THREE.Group();
  farSaddle.name = 'FarKarstSaddle';

  const farDefs = [
    // Prominent mid-left forested rounded karst peak framing the left side of the sky notch (`deo-ma-phuc-01.jpg`!)
    { x: -17.5, y: 11.5, z: -88, radiusX: 13.0, radiusZ: 11.5, height: 27.5, bellExponent: 1.56, cliffExposure: 0.22, hazeAmount: 0.30, seed: 3051 },
    // Iconic chain of lower misty Cao Bằng karst spires marching across the airy central sky gap!
    { x: -7.2, y: 11.5, z: -108, radiusX: 8.8, radiusZ: 8.5, height: 16.5, bellExponent: 1.62, cliffExposure: 0.18, hazeAmount: 0.48, seed: 3052 },
    { x: 1.2, y: 11.5, z: -116, radiusX: 9.2, radiusZ: 8.8, height: 15.8, bellExponent: 1.58, cliffExposure: 0.16, hazeAmount: 0.54, seed: 3053 },
    { x: 8.8, y: 11.5, z: -110, radiusX: 8.6, radiusZ: 8.2, height: 20.5, bellExponent: 1.66, cliffExposure: 0.20, hazeAmount: 0.50, seed: 3054 },
    { x: 17.5, y: 11.5, z: -104, radiusX: 9.4, radiusZ: 8.8, height: 19.5, bellExponent: 1.60, cliffExposure: 0.20, hazeAmount: 0.46, seed: 3055 },
    // Pale misty distant horizon silhouettes leaving wide open sky above!
    { x: -11.5, y: 11.0, z: -138, radiusX: 13.5, radiusZ: 11.0, height: 18.0, bellExponent: 1.52, cliffExposure: 0.12, hazeAmount: 0.66, seed: 3056 },
    { x: 5.5, y: 11.0, z: -146, radiusX: 14.5, radiusZ: 11.0, height: 19.2, bellExponent: 1.50, cliffExposure: 0.12, hazeAmount: 0.70, seed: 3057 },
  ];
  for (const d of farDefs) {
    const peak = buildKarstDome(THREE, { ...d, canopyTufts: false, hazeColor: 0x6b95b5 });
    peak.position.set(d.x, d.y, d.z);
    farSaddle.add(peak);
  }

  const saddleMist = buildMistCloud(THREE, {
    width: 38,
    depth: 12,
    height: 2.4,
    puffs: 10,
    color: 0xeaf2f7,
    opacity: 0.36,
    seed: 3091,
  });
  saddleMist.position.set(2, 21.5, -100);
  farSaddle.add(saddleMist);

  root.add(farSaddle);

  // ==================== 6. PASS-SUMMIT REST BUILDINGS (`PassBuildings`) ====================
  const passBuildings = new THREE.Group();
  passBuildings.name = 'PassBuildings';

  const blueWallMat = makeMat(THREE, 0xa2c8e2, { roughness: 0.78 });
  const creamWallMat = makeMat(THREE, 0xe8e2d6, { roughness: 0.82 });
  const redRoofMat = makeMat(THREE, 0xc04632, { roughness: 0.76 });
  const slateRoofMat = makeMat(THREE, 0x3b4d5e, { roughness: 0.74 });
  const winMat = makeMat(THREE, 0x26323e, { roughness: 0.35 });

  const b1 = new THREE.Group();
  b1.position.set(-4.5, 16.5, -35.0);
  b1.rotation.y = 0.24;
  const b1Body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.8, 3.0), blueWallMat);
  b1Body.position.y = 1.4;
  const b1Roof = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.38, 3.4), slateRoofMat);
  b1Roof.position.y = 2.95;
  const b1Win = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.75, 3.06), winMat);
  b1Win.position.y = 1.75;
  b1.add(b1Body, b1Roof, b1Win);
  passBuildings.add(b1);

  const b2 = new THREE.Group();
  b2.position.set(-8.0, 16.3, -36.6);
  b2.rotation.y = 0.14;
  const b2Body = new THREE.Mesh(new THREE.BoxGeometry(3.0, 1.9, 2.4), creamWallMat);
  b2Body.position.y = 0.95;
  const b2Roof = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.55, 2.8), redRoofMat);
  b2Roof.position.y = 2.10;
  b2.add(b2Body, b2Roof);
  passBuildings.add(b2);

  // Small white & crimson summit billboard right beside the upper road bend (`deo-ma-phuc-01.jpg`!)
  const signPost = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 1.8, 5), slateRoofMat);
  signPost.position.set(4.0, 15.8, -25.2);
  const signBoard = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.0, 0.12), creamWallMat);
  signBoard.position.set(4.0, 16.7, -25.2);
  const signBand = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.34, 0.14), redRoofMat);
  signBand.position.set(4.0, 16.96, -25.2);
  passBuildings.add(signPost, signBoard, signBand);

  root.add(passBuildings);

  return root;
}
