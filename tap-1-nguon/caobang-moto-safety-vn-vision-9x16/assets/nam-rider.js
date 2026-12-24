/**
 * Expressive 3D Main Character "Anh Nam" — Friendly Young Vietnamese Male Traveler
 * Mounted inside `world.bikeMount` on the Pearl White Honda Vision 110cc Automatic Scooter.
 *
 * Coordinate System (matches honda-vision.js, 1:1 meters):
 *   +X = Forward, +Y = Up, +Z = Right, -Z = Left
 *
 * Anh Nam Character & Honda Vision Features:
 *   - Friendly young Vietnamese traveler: jet-black hair (tóc đen), warm Vietnamese skin tone,
 *     warm dark-brown expressive eyes, 9 distinct expressions ('happy' | 'focused' | 'wince' |
 *     'squinting' | 'surprised' | 'panicked' | 'sheepish' | 'relieved' | 'smiling').
 *   - Open-face 3/4 helmet with crystal-clear pivotable visor (`opacity: 0.16`) AND clearly visible
 *     buckled black chinstrap with crimson quick-release clasp under Anh Nam's jaw!
 *   - Scooter riding posture: BOTH sneakers rest flat & parallel on Vision's flat footboard (`y=0.290m`),
 *     ZERO foot pedals/shifting!
 *   - Dual handlebar braking: BOTH right hand (`frontBrake: 0..1`) AND left hand (`rearBrake: 0..1`)
 *     articulate 4 sculpted gloved fingers curling & clamping both silver levers!
 *   - Smart Key rotary knob turn (`rightHandAction: 'knobTurn'` / `'keyOff'`, `knobProgress: 0..1`
 *     rotating right wrist from `I` ON down to `O` OFF — ZERO mechanical key blade!).
 *   - Standing hero pose (`standing: true`): sneaker soles 100% flush on `groundY` (`±0.0000m`).
 *
 * 100% deterministic — zero randomness, zero timers, zero RAF.
 */

function solveTwoBoneIK(THREE, pA, pB, L1, L2, poleDir, outMid) {
  const ab = new THREE.Vector3().subVectors(pB, pA);
  const rawDist = ab.length();
  const minDist = Math.abs(L1 - L2) + 0.008;
  const maxDist = L1 + L2 - 0.008;
  const d = THREE.MathUtils.clamp(rawDist, minDist, maxDist);
  const dir = rawDist > 1e-6 ? ab.multiplyScalar(1 / rawDist) : new THREE.Vector3(1, 0, 0);

  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d);
  const hSq = Math.max(0, L1 * L1 - a * a);
  const h = Math.sqrt(hSq);

  const bend = poleDir.clone().addScaledVector(dir, -poleDir.dot(dir));
  if (bend.lengthSq() < 1e-6) {
    bend.set(0, 1, 0);
  } else {
    bend.normalize();
  }

  outMid.copy(pA).addScaledVector(dir, a).addScaledVector(bend, h);
  return outMid;
}

function createContouredLimb(THREE, r0, rMid, r1, material, padMat = null, radialSegs = 16) {
  const group = new THREE.Group();

  const pts = [
    new THREE.Vector2(0.001, 0.0),
    new THREE.Vector2(r0 * 0.92, 0.03),
    new THREE.Vector2(r0, 0.14),
    new THREE.Vector2(rMid, 0.48),
    new THREE.Vector2((rMid + r1) * 0.52, 0.78),
    new THREE.Vector2(r1, 0.92),
    new THREE.Vector2(r1 * 0.88, 0.985),
    new THREE.Vector2(0.001, 1.0),
  ];
  const geo = new THREE.LatheGeometry(pts, radialSegs);
  const mesh = new THREE.Mesh(geo, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  group.add(mesh);

  const capBot = new THREE.Mesh(new THREE.SphereGeometry(r0 * 0.96, 14, 10), padMat || material);
  capBot.castShadow = true;
  group.add(capBot);

  const capTop = new THREE.Mesh(new THREE.SphereGeometry(r1 * 0.96, 14, 10), material);
  capTop.position.y = 1;
  capTop.castShadow = true;
  group.add(capTop);

  return { group, mesh, capBot, capTop };
}

const _segCache = new Map();

function updateContouredLimb(THREE, seg, pA, pB) {
  let tmp = _segCache.get(THREE);
  if (!tmp) {
    tmp = { dir: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
    _segCache.set(THREE, tmp);
  }
  tmp.dir.subVectors(pB, pA);
  const len = Math.max(1e-4, tmp.dir.length());
  tmp.dir.multiplyScalar(1 / len);

  seg.group.position.copy(pA);
  seg.group.quaternion.setFromUnitVectors(tmp.up, tmp.dir);
  seg.mesh.scale.set(1, len, 1);
  seg.capTop.position.y = len;
}

function buildLoftedBody(THREE, sections, radialSegs = 24, capped = true) {
  const M = sections.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i < M; i++) {
    const s = sections[i];
    const u = i / (M - 1);
    for (let j = 0; j <= radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = s.cx + Math.sign(ca) * Math.pow(Math.abs(ca), s.pX || 0.85) * s.rx;
      const pz = Math.sign(sa) * Math.pow(Math.abs(sa), s.pZ || 0.82) * s.rz;
      positions.push(px, s.y, pz);
      uvs.push(u, j / radialSegs);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < M - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      // Outward CCW winding (angle advances from +X toward +Z; (a,b,d) normal points outward!)
      indices.push(a, b, d, b, c, d);
    }
  }

  if (capped) {
    const addCap = (ringIdx, flip) => {
      const s = sections[ringIdx];
      const centerIdx = positions.length / 3;
      positions.push(s.cx, s.y, 0);
      uvs.push(ringIdx === 0 ? 0 : 1, 0.5);
      const base = ringIdx * stride;
      for (let j = 0; j < radialSegs; j++) {
        if (flip) indices.push(centerIdx, base + j, base + j + 1);
        else indices.push(centerIdx, base + j + 1, base + j);
      }
    };
    addCap(0, true);
    addCap(M - 1, false);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Build Anh Nam's Expressive Friendly Vietnamese Male Head + Open-Face 3/4 Helmet
 * with Jet-Black Hair, Crystal-Clear Pivotable Visor & Buckled Black Chinstrap!
 */
function buildExpressiveHead(THREE, mats) {
  const headGroup = new THREE.Group();

  // --- 1. Sculpted Friendly Head & Jaw ---
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.094, 28, 22), mats.skin);
  skull.scale.set(1.04, 1.12, 0.92);
  skull.position.set(0.012, 0.012, 0);
  skull.castShadow = true;
  headGroup.add(skull);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.064, 20, 16), mats.skin);
  jaw.scale.set(0.92, 0.88, 0.92);
  jaw.position.set(0.032, -0.042, 0);
  headGroup.add(jaw);

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.033, 16, 12), mats.skin);
  chin.scale.set(0.90, 0.86, 0.94);
  chin.position.set(0.062, -0.067, 0);
  headGroup.add(chin);

  // Subtle warm cheek glow for lively approachable look
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), mats.cheekWarm);
    cheek.scale.set(0.45, 0.72, 0.98);
    cheek.position.set(0.088, -0.012, s * 0.046);
    headGroup.add(cheek);
  }

  // Sculpted friendly nose (bridge + soft tip)
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.020, 6, 10), mats.skin);
  noseBridge.rotation.z = -0.32;
  noseBridge.position.set(0.106, -0.001, 0);
  headGroup.add(noseBridge);

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.011, 14, 10), mats.skin);
  noseTip.scale.set(1.05, 0.85, 0.95);
  noseTip.position.set(0.114, -0.011, 0);
  headGroup.add(noseTip);

  // Friendly light-brown hair tufts peeking out under front helmet edge & temples
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.095, 18, 14), mats.hair);
  hairBack.scale.set(0.95, 0.96, 0.93);
  hairBack.position.set(-0.012, 0.004, 0);
  headGroup.add(hairBack);

  // Forehead swept hair fringe (adds instant young backpacker charm!)
  for (const tuft of [
    { pos: [0.072, 0.064, -0.036], rot: [0.15, 0.25, -0.45], scale: [1.1, 0.55, 1.25] },
    { pos: [0.080, 0.066, 0.004], rot: [-0.1, 0.0, -0.52], scale: [1.2, 0.58, 1.35] },
    { pos: [0.070, 0.061, 0.042], rot: [-0.18, -0.25, -0.42], scale: [1.0, 0.52, 1.15] },
  ]) {
    const hairTuft = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), mats.hair);
    hairTuft.position.set(...tuft.pos);
    hairTuft.rotation.set(...tuft.rot);
    hairTuft.scale.set(...tuft.scale);
    headGroup.add(hairTuft);
  }
  for (const s of [-1, 1]) {
    const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.040, 0.012), mats.hair);
    sideburn.position.set(0.038, 0.008, s * 0.080);
    headGroup.add(sideburn);
  }

  // --- 2. Expressive 3D Eyes + Articulated Eyelids + Sparkling Catchlights ---
  const eyes = [];
  for (const s of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(0.098, 0.017, s * 0.032);
    eyeGroup.rotation.y = s * -0.18;
    headGroup.add(eyeGroup);

    // Bright white sclera (proud of skull so full expressive eyes gleam cleanly!)
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.0160, 16, 14), mats.eyeWhite);
    sclera.scale.set(0.72, 1.0, 1.08);
    eyeGroup.add(sclera);

    // Pupil + Iris sub-group (rotatable/scalable for gaze & wide-eyed expressions!)
    const irisGroup = new THREE.Group();
    irisGroup.position.set(0.0106, 0, 0);
    eyeGroup.add(irisGroup);

    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.0088, 0.0088, 0.0036, 16), mats.eyeIris);
    iris.rotation.z = Math.PI / 2;
    irisGroup.add(iris);

    const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.0044, 14), mats.eyePupil);
    pupil.rotation.z = Math.PI / 2;
    pupil.position.x = 0.0006;
    irisGroup.add(pupil);

    // Sparkling specular catchlight dot
    const catchlight = new THREE.Mesh(new THREE.SphereGeometry(0.0028, 8, 8), mats.eyeSparkle);
    catchlight.position.set(0.0028, 0.0035, s * -0.0026);
    irisGroup.add(catchlight);

    // Upper eyelid dome (rotates cleanly up/down without ever burying the iris!)
    const upperLidPivot = new THREE.Group();
    eyeGroup.add(upperLidPivot);
    const upperLidGeo = new THREE.SphereGeometry(0.0174, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.44);
    const upperLid = new THREE.Mesh(upperLidGeo, mats.skin);
    upperLid.scale.set(0.76, 1.02, 1.10);
    upperLidPivot.add(upperLid);

    // Subtle dark upper eyelash rim for crisp readability at distance!
    const lashRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.0166, 0.0017, 6, 16, Math.PI * 0.72),
      mats.browHair
    );
    lashRim.rotation.x = Math.PI / 2;
    lashRim.rotation.z = -Math.PI * 0.36;
    lashRim.position.set(0.001, 0.0012, 0);
    lashRim.scale.set(0.76, 1.10, 1.0);
    upperLidPivot.add(lashRim);

    // Lower eyelid (rises up gently for happy/relieved cheek-smile!)
    const lowerLidPivot = new THREE.Group();
    eyeGroup.add(lowerLidPivot);
    const lowerLidGeo = new THREE.SphereGeometry(0.0170, 14, 8, 0, Math.PI * 2, Math.PI * 0.60, Math.PI * 0.40);
    const lowerLid = new THREE.Mesh(lowerLidGeo, mats.skin);
    lowerLid.scale.set(0.75, 1.0, 1.10);
    lowerLidPivot.add(lowerLid);

    eyes.push({ side: s, eyeGroup, irisGroup, pupil, upperLidPivot, lowerLidPivot });
  }

  // --- 3. Sculpted 3D Articulated Eyebrows ---
  const brows = [];
  for (const s of [-1, 1]) {
    const browPivot = new THREE.Group();
    browPivot.position.set(0.104, 0.041, s * 0.033);
    browPivot.rotation.y = s * -0.18;
    headGroup.add(browPivot);

    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.001, s * -0.016),
      new THREE.Vector3(0.003, 0.0040, 0),
      new THREE.Vector3(-0.002, -0.0015, s * 0.017),
    ]);
    const browMesh = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 12, 0.0046, 8, false), mats.browHair);
    browPivot.add(browMesh);

    brows.push({ side: s, pivot: browPivot });
  }

  // --- 4. Dynamic Expressive 3D Mouth System (proud of jaw surface — 100% readable!) ---
  const mouthAnchor = new THREE.Group();
  mouthAnchor.position.set(0.103, -0.036, 0);
  headGroup.add(mouthAnchor);

  // (a) Warm Friendly Smile / Grin (happy, smiling, relieved)
  const mouthSmileGroup = new THREE.Group();
  mouthAnchor.add(mouthSmileGroup);
  {
    const smileCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.008, 0.007, -0.025),
      new THREE.Vector3(0.004, -0.0045, -0.012),
      new THREE.Vector3(0.007, -0.0075, 0.0),
      new THREE.Vector3(0.004, -0.0045, 0.012),
      new THREE.Vector3(-0.008, 0.007, 0.025),
    ]);
    const smileLine = new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 18, 0.0042, 8, false), mats.mouthDark);
    mouthSmileGroup.add(smileLine);

    // Bright white smiling teeth arc (crisp friendly grin!)
    const teethCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.003, 0.004, -0.018),
      new THREE.Vector3(0.0055, -0.0025, 0.0),
      new THREE.Vector3(-0.003, 0.004, 0.018),
    ]);
    const teethMesh = new THREE.Mesh(new THREE.TubeGeometry(teethCurve, 16, 0.0052, 8, false), mats.teethWhite);
    teethMesh.position.set(0.0015, 0.002, 0);
    mouthSmileGroup.add(teethMesh);
    mouthSmileGroup.userData.teeth = teethMesh;
  }

  // (b) Calm Focused Determined Mouth
  const mouthFocused = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.005, 0.001, -0.017),
        new THREE.Vector3(0.004, 0.0, 0.0),
        new THREE.Vector3(-0.005, 0.001, 0.017),
      ]),
      12,
      0.0028,
      8,
      false
    ),
    mats.lipColor
  );
  mouthAnchor.add(mouthFocused);

  // (c) Mild Natural Wince / Tense Mouth (Tip 1, 2, 4, 5, 6, 7 💥 — grounded reaction!)
  const mouthWinceGroup = new THREE.Group();
  mouthAnchor.add(mouthWinceGroup);
  {
    const winceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.006, -0.003, -0.019),
      new THREE.Vector3(0.003, 0.0025, -0.006),
      new THREE.Vector3(0.004, -0.001, 0.006),
      new THREE.Vector3(-0.006, 0.0025, 0.019),
    ]);
    mouthWinceGroup.add(new THREE.Mesh(new THREE.TubeGeometry(winceCurve, 14, 0.0034, 8, false), mats.mouthDark));
    const gritTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.0055, 0.024), mats.teethWhite);
    gritTeeth.position.set(0.001, 0.0, 0);
    mouthWinceGroup.add(gritTeeth);
  }

  // (d) Sheepish Tight Gulp Mouth (Tip 3 buffalo deadpan stare shrink!)
  const mouthSheepish = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.004, -0.002, -0.013),
        new THREE.Vector3(0.004, 0.0015, 0.0),
        new THREE.Vector3(-0.004, -0.002, 0.013),
      ]),
      12,
      0.0028,
      8,
      false
    ),
    mats.mouthDark
  );
  mouthAnchor.add(mouthSheepish);

  // (e) Open Shocked / Surprised / Panicked Mouth
  const mouthOpenGroup = new THREE.Group();
  mouthAnchor.add(mouthOpenGroup);
  {
    const cavity = new THREE.Mesh(new THREE.SphereGeometry(0.0145, 16, 12), mats.mouthCavity);
    cavity.scale.set(0.55, 1.05, 1.15);
    cavity.position.set(-0.001, -0.002, 0);
    mouthOpenGroup.add(cavity);

    const lipRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0026, 8, 20), mats.lipColor);
    lipRing.rotation.y = Math.PI / 2;
    lipRing.scale.set(1.12, 1.05, 0.75);
    lipRing.position.set(0.002, -0.002, 0);
    mouthOpenGroup.add(lipRing);

    const topTeeth = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.0045, 0.018), mats.teethWhite);
    topTeeth.position.set(0.002, 0.006, 0);
    mouthOpenGroup.add(topTeeth);
  }

  // --- 5. Open-Face 3/4 Pearl-Ivory Jet Helmet Shell ---
  const shellGroup = new THREE.Group();
  shellGroup.position.set(-0.008, 0.016, 0);
  headGroup.add(shellGroup);

  const shellGeo = new THREE.SphereGeometry(0.126, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.80);
  const sPos = shellGeo.attributes.position;
  for (let i = 0; i < sPos.count; i++) {
    let x = sPos.getX(i);
    let y = sPos.getY(i);
    let z = sPos.getZ(i);
    x *= 1.07;
    z *= 0.94;
    // Generous open-face aperture so Anh Nam's friendly face & black hair fringe are 100% open and visible!
    if (x > 0.018 && y < 0.068) {
      const faceMask = THREE.MathUtils.clamp((x - 0.018) / 0.072, 0, 1);
      const sideTaper = 1 - THREE.MathUtils.clamp((Math.abs(z) - 0.056) / 0.054, 0, 1);
      x -= faceMask * sideTaper * 0.088;
    }
    sPos.setXYZ(i, x, y, z);
  }
  shellGeo.computeVertexNormals();
  const shellMesh = new THREE.Mesh(shellGeo, mats.helmetShell);
  shellMesh.castShadow = true;
  shellMesh.receiveShadow = true;
  shellGroup.add(shellMesh);

  const linerMat = mats.helmetTrim.clone();
  linerMat.side = THREE.BackSide;
  const liner = new THREE.Mesh(shellGeo, linerMat);
  liner.scale.setScalar(0.95);
  shellGroup.add(liner);

  // Subtle navy-slate racing center stripe over crown
  const stripeGeo = new THREE.TorusGeometry(0.128, 0.007, 10, 32, Math.PI * 0.94);
  const stripe = new THREE.Mesh(stripeGeo, mats.helmetStripe);
  stripe.rotation.z = 0.24;
  stripe.scale.set(1.07, 1.0, 0.90);
  shellGroup.add(stripe);

  // Lower nape neck-roll pad
  const neckRoll = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.022, 10, 24, Math.PI * 1.15), mats.helmetTrim);
  neckRoll.rotation.x = Math.PI / 2;
  neckRoll.rotation.z = Math.PI * 0.42;
  neckRoll.position.set(-0.022, -0.082, 0);
  shellGroup.add(neckRoll);

  // Chrome side visor pivot buttons
  for (const s of [-1, 1]) {
    const pivotBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 16), mats.metalBright);
    pivotBtn.rotation.x = Math.PI / 2;
    pivotBtn.position.set(0.024, 0.018, s * 0.116);
    shellGroup.add(pivotBtn);
  }

  // --- 6. CLEARLY VISIBLE BUCKLED BLACK CHINSTRAP UNDER JAW ("Rider luôn đội mũ cài quai") ---
  const chinstrapCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.020, -0.034, -0.096),
    new THREE.Vector3(0.048, -0.068, -0.070),
    new THREE.Vector3(0.072, -0.088, -0.030),
    new THREE.Vector3(0.078, -0.092, 0.0),
    new THREE.Vector3(0.072, -0.088, 0.030),
    new THREE.Vector3(0.048, -0.068, 0.070),
    new THREE.Vector3(0.020, -0.034, 0.096),
  ]);
  const chinstrapMesh = new THREE.Mesh(new THREE.TubeGeometry(chinstrapCurve, 28, 0.0092, 10, false), mats.chinstrap);
  chinstrapMesh.scale.set(1.0, 0.80, 1.0);
  chinstrapMesh.castShadow = true;
  shellGroup.add(chinstrapMesh);

  // Distinct quick-release helmet buckle + bright crimson release latch clearly visible under Anh Nam's jaw!
  const buckleBody = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.028), mats.metalDark);
  buckleBody.position.set(0.079, -0.092, 0.018);
  buckleBody.rotation.y = -0.25;
  shellGroup.add(buckleBody);

  const buckleRedTab = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.018, 0.013), mats.buckleRed);
  buckleRedTab.position.set(0.084, -0.092, 0.030);
  buckleRedTab.rotation.y = -0.25;
  shellGroup.add(buckleRedTab);

  // --- 7. Crystal-Clear Pivotable Flip-Up Visor (opacity: 0.16 — ZERO dark mask!) ---
  const visorPivot = new THREE.Group();
  visorPivot.position.set(0.024, 0.018, 0);
  shellGroup.add(visorPivot);

  const visorGeo = new THREE.CylinderGeometry(0.130, 0.133, 0.088, 28, 1, true, -Math.PI * 0.36, Math.PI * 0.72);
  visorGeo.rotateY(Math.PI / 2);
  const visorMesh = new THREE.Mesh(visorGeo, mats.visorClear);
  visorMesh.position.set(-0.016, -0.012, 0);
  visorPivot.add(visorMesh);

  // Thin crisp silver/dark rim along top & bottom of clear visor so its silhouette gleams cleanly
  const visorTopRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.130, 0.0028, 8, 28, Math.PI * 0.70),
    mats.helmetTrim
  );
  visorTopRim.rotation.x = Math.PI / 2;
  visorTopRim.rotation.z = -Math.PI * 0.35;
  visorTopRim.position.set(-0.016, 0.032, 0);
  visorPivot.add(visorTopRim);

  const visorBotRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.133, 0.0018, 8, 28, Math.PI * 0.68),
    mats.metalBright
  );
  visorBotRim.rotation.x = Math.PI / 2;
  visorBotRim.rotation.z = -Math.PI * 0.34;
  visorBotRim.position.set(-0.016, -0.055, 0);
  visorPivot.add(visorBotRim);

  return {
    headGroup,
    eyes,
    brows,
    visorPivot,
    mouths: {
      smile: mouthSmileGroup,
      focused: mouthFocused,
      wince: mouthWinceGroup,
      sheepish: mouthSheepish,
      open: mouthOpenGroup,
    },
  };
}

/**
 * Create a tiny handheld smartphone prop held in Anh Nam's right hand during Tip 1 photo stop!
 */
function buildHandPhone(THREE, mats) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.074, 0.142), mats.phoneBody);
  body.castShadow = true;
  g.add(body);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.132, 0.066), mats.phoneGlow);
  screen.rotation.y = -Math.PI / 2;
  screen.position.x = -0.005;
  g.add(screen);
  g.visible = false;
  return g;
}

/**
 * Create a raised vertical gloved thumb mounted on a hand for clear unmistakable Thumbs-Up gesture!
 */
function buildThumbUp(THREE, mats) {
  const g = new THREE.Group();
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0125, 0.036, 6, 10), mats.glove);
  thumb.position.set(0.004, 0.044, 0);
  thumb.rotation.z = -0.10;
  thumb.castShadow = true;
  g.add(thumb);
  g.visible = false;
  return g;
}

/**
 * Main factory: creates the expressive rigged Vietnamese traveler "Anh Nam".
 */
export function createNamRider(THREE) {
  const root = new THREE.Group();
  root.name = 'namRider';

  const mats = {
    // Warm natural Vietnamese male skin tone + jet-black hair (tóc đen) + warm dark-brown eyes!
    skin: new THREE.MeshStandardMaterial({ color: 0xd9a57e, roughness: 0.56, metalness: 0.02 }),
    cheekWarm: new THREE.MeshStandardMaterial({ color: 0xd0846c, roughness: 0.64, metalness: 0.01 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x16181e, roughness: 0.72, metalness: 0.04 }),
    browHair: new THREE.MeshStandardMaterial({ color: 0x121419, roughness: 0.74, metalness: 0.03 }),
    eyeWhite: new THREE.MeshStandardMaterial({
      color: 0xfbfcff,
      emissive: 0x222830,
      emissiveIntensity: 0.14,
      roughness: 0.18,
    }),
    eyeIris: new THREE.MeshStandardMaterial({ color: 0x2e1c12, roughness: 0.20, metalness: 0.06 }),
    eyePupil: new THREE.MeshStandardMaterial({ color: 0x0b0f16, roughness: 0.15 }),
    eyeSparkle: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouthDark: new THREE.MeshStandardMaterial({ color: 0x6b322c, roughness: 0.65 }),
    mouthCavity: new THREE.MeshStandardMaterial({ color: 0x3a1414, roughness: 0.85 }),
    lipColor: new THREE.MeshStandardMaterial({ color: 0xb96c5a, roughness: 0.60 }),
    teethWhite: new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x282c32,
      emissiveIntensity: 0.12,
      roughness: 0.22,
    }),

    // Pearl-ivory 3/4 open-face helmet
    helmetShell: new THREE.MeshPhysicalMaterial({
      color: 0xf1eee8,
      roughness: 0.14,
      metalness: 0.06,
      clearcoat: 0.96,
      clearcoatRoughness: 0.10,
    }),
    helmetStripe: new THREE.MeshStandardMaterial({ color: 0x1c3148, roughness: 0.30, metalness: 0.22 }),
    helmetTrim: new THREE.MeshStandardMaterial({ color: 0x1a1e26, roughness: 0.78, metalness: 0.06 }),
    chinstrap: new THREE.MeshStandardMaterial({ color: 0x15181f, roughness: 0.85, metalness: 0.04 }),
    buckleRed: new THREE.MeshStandardMaterial({ color: 0xd92632, roughness: 0.38, metalness: 0.12 }),
    metalDark: new THREE.MeshStandardMaterial({ color: 0x2e3542, roughness: 0.34, metalness: 0.72 }),
    metalBright: new THREE.MeshStandardMaterial({ color: 0xcfd7e0, roughness: 0.24, metalness: 0.85 }),

    // CRYSTAL-CLEAR ultra-transparent visor (opacity: 0.16 — NEVER a dark mask!)
    visorClear: new THREE.MeshPhysicalMaterial({
      color: 0xe8f5ff,
      roughness: 0.04,
      metalness: 0.05,
      transparent: true,
      opacity: 0.16,
      clearcoat: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),

    // Modern slate-teal/navy touring jacket + amber reflective trim
    jacket: new THREE.MeshStandardMaterial({ color: 0x213a52, roughness: 0.68, metalness: 0.08 }),
    jacketPanel: new THREE.MeshStandardMaterial({ color: 0x2e4d69, roughness: 0.62, metalness: 0.10 }),
    reflectiveStripe: new THREE.MeshStandardMaterial({
      color: 0xe69c28,
      emissive: 0x824c08,
      emissiveIntensity: 0.25,
      roughness: 0.44,
      metalness: 0.25,
    }),
    armorPad: new THREE.MeshStandardMaterial({ color: 0x1a222d, roughness: 0.56, metalness: 0.15 }),

    // Rounded warm khaki-olive touring adventure daypack
    packBody: new THREE.MeshStandardMaterial({ color: 0x997c54, roughness: 0.74, metalness: 0.06 }),
    packShell: new THREE.MeshStandardMaterial({ color: 0x282f3a, roughness: 0.58, metalness: 0.16 }),

    // Tailored dark indigo riding jeans
    jeans: new THREE.MeshStandardMaterial({ color: 0x23344c, roughness: 0.80, metalness: 0.04 }),

    // Riding gloves & modern sneakers
    glove: new THREE.MeshStandardMaterial({ color: 0x1c212a, roughness: 0.64, metalness: 0.10 }),
    shoeUpper: new THREE.MeshStandardMaterial({ color: 0x454a54, roughness: 0.72, metalness: 0.06 }),
    shoeAccent: new THREE.MeshStandardMaterial({ color: 0xc27b38, roughness: 0.68, metalness: 0.05 }),
    shoeSole: new THREE.MeshStandardMaterial({ color: 0xedeae2, roughness: 0.84, metalness: 0.02 }),

    // Handheld photo smartphone prop
    phoneBody: new THREE.MeshStandardMaterial({ color: 0x161a22, roughness: 0.28, metalness: 0.65 }),
    phoneGlow: new THREE.MeshBasicMaterial({ color: 0x7fd4ff }),
  };

  // ==================== 1. PELVIS & SCULPTED TOURING TORSO ====================
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  const pelvisGroup = new THREE.Group();
  pelvisGroup.position.set(-0.245, 0.848, 0);
  bodyRoot.add(pelvisGroup);

  const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.124, 22, 16), mats.jeans);
  pelvisMesh.scale.set(1.06, 0.74, 1.24);
  pelvisMesh.position.set(0, -0.015, 0);
  pelvisMesh.castShadow = true;
  pelvisGroup.add(pelvisMesh);

  const torsoPivot = new THREE.Group();
  torsoPivot.position.set(0.01, 0.032, 0);
  pelvisGroup.add(torsoPivot);

  const torsoSections = [
    { y: -0.02, cx: -0.006, rx: 0.118, rz: 0.152, pX: 0.82, pZ: 0.82 },
    { y: 0.08, cx: -0.002, rx: 0.108, rz: 0.144, pX: 0.84, pZ: 0.84 },
    { y: 0.21, cx: 0.008, rx: 0.122, rz: 0.168, pX: 0.82, pZ: 0.80 },
    { y: 0.34, cx: 0.014, rx: 0.132, rz: 0.194, pX: 0.80, pZ: 0.78 },
    { y: 0.435, cx: 0.006, rx: 0.112, rz: 0.205, pX: 0.84, pZ: 0.76 },
    { y: 0.485, cx: 0.006, rx: 0.082, rz: 0.112, pX: 0.90, pZ: 0.88 },
  ];
  const torsoMesh = new THREE.Mesh(buildLoftedBody(THREE, torsoSections, 26), mats.jacket);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  torsoPivot.add(torsoMesh);

  for (const s of [-1, 1]) {
    const shCap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), mats.jacketPanel);
    shCap.scale.set(1.05, 0.92, 0.95);
    shCap.position.set(0.006, 0.422, s * 0.186);
    shCap.castShadow = true;
    torsoPivot.add(shCap);
  }

  const stripeSections = [
    { y: 0.31, cx: 0.014, rx: 0.134, rz: 0.197, pX: 0.80, pZ: 0.78 },
    { y: 0.335, cx: 0.014, rx: 0.135, rz: 0.198, pX: 0.80, pZ: 0.78 },
  ];
  torsoPivot.add(new THREE.Mesh(buildLoftedBody(THREE, stripeSections, 26, false), mats.reflectiveStripe));

  // Snug storm collar + warm skin neck
  const stormCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.082, 0.086, 20), mats.jacketPanel);
  stormCollar.position.set(0.010, 0.504, 0);
  torsoPivot.add(stormCollar);

  const innerNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.050, 0.056, 0.066, 16), mats.skin);
  innerNeck.position.set(0.014, 0.556, 0);
  torsoPivot.add(innerNeck);

  // Sleek rounded touring adventure daypack (cleanly seated behind jacket back, zero chest clip!)
  const packGroup = new THREE.Group();
  packGroup.position.set(-0.175, 0.255, 0);
  packGroup.rotation.z = 0.06;
  torsoPivot.add(packGroup);

  const packSections = [
    { y: -0.175, cx: 0.010, rx: 0.048, rz: 0.102, pX: 0.85, pZ: 0.82 },
    { y: -0.11, cx: -0.008, rx: 0.072, rz: 0.132, pX: 0.78, pZ: 0.78 },
    { y: 0.02, cx: -0.012, rx: 0.076, rz: 0.136, pX: 0.76, pZ: 0.76 },
    { y: 0.135, cx: -0.002, rx: 0.064, rz: 0.118, pX: 0.80, pZ: 0.80 },
    { y: 0.195, cx: 0.016, rx: 0.042, rz: 0.082, pX: 0.88, pZ: 0.86 },
  ];
  const packShell = new THREE.Mesh(buildLoftedBody(THREE, packSections, 22), mats.packBody);
  packShell.castShadow = true;
  packShell.receiveShadow = true;
  packGroup.add(packShell);

  const packPanel = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.12, 8, 14), mats.packShell);
  packPanel.scale.set(0.55, 1.0, 1.75);
  packPanel.position.set(-0.068, -0.02, 0);
  packGroup.add(packPanel);

  const packReflector = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.016, 0.135), mats.reflectiveStripe);
  packReflector.position.set(-0.095, 0.02, 0);
  packGroup.add(packReflector);

  for (const s of [-1, 1]) {
    const strapCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.055, 0.165, s * 0.098),
      new THREE.Vector3(0.175, 0.205, s * 0.118),
      new THREE.Vector3(0.280, 0.145, s * 0.124),
      new THREE.Vector3(0.292, 0.020, s * 0.118),
      new THREE.Vector3(0.225, -0.105, s * 0.128),
      new THREE.Vector3(0.065, -0.135, s * 0.115),
    ]);
    const strapMesh = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 20, 0.014, 8, false), mats.packShell);
    strapMesh.scale.set(1.0, 1.0, 1.45);
    packGroup.add(strapMesh);
  }

  // --- Head Pivot ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0.018, 0.618, 0);
  torsoPivot.add(headPivot);

  const headRig = buildExpressiveHead(THREE, mats);
  headPivot.add(headRig.headGroup);

  // ==================== 2. CONTOURED IK ARMS & LEGS ====================
  const limbs = {
    left: {
      upperArm: createContouredLimb(THREE, 0.056, 0.052, 0.044, mats.jacket),
      foreArm: createContouredLimb(THREE, 0.044, 0.042, 0.033, mats.jacketPanel, mats.armorPad),
      hand: new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), mats.glove),
      thigh: createContouredLimb(THREE, 0.082, 0.076, 0.062, mats.jeans),
      shin: createContouredLimb(THREE, 0.060, 0.056, 0.043, mats.jeans, mats.armorPad),
      footGroup: new THREE.Group(),
    },
    right: {
      upperArm: createContouredLimb(THREE, 0.056, 0.052, 0.044, mats.jacket),
      foreArm: createContouredLimb(THREE, 0.044, 0.042, 0.033, mats.jacketPanel, mats.armorPad),
      hand: new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), mats.glove),
      thigh: createContouredLimb(THREE, 0.082, 0.076, 0.062, mats.jeans),
      shin: createContouredLimb(THREE, 0.060, 0.056, 0.043, mats.jeans, mats.armorPad),
      footGroup: new THREE.Group(),
    },
  };

  // Handheld photo phone & thumbs-up attachments (Smart Key fob stays safely in pocket — ZERO mechanical key!)
  const handPhone = buildHandPhone(THREE, mats);
  limbs.right.hand.add(handPhone);
  handPhone.position.set(0.035, 0.036, -0.025);

  const rightThumbUp = buildThumbUp(THREE, mats);
  limbs.right.hand.add(rightThumbUp);

  const leftThumbUp = buildThumbUp(THREE, mats);
  limbs.left.hand.add(leftThumbUp);

  // Articulated 4-Finger Gloved Hand Assemblies (V4 Tip 2 brake squeeze/release + Tip 8 shieldEyes flat palm!)
  function buildGlovedFingers(isRight) {
    const grp = new THREE.Group();
    grp.name = isRight ? 'rightGlovedFingers' : 'leftGlovedFingers';
    // Subtle dark armor knuckle ridge across back of glove
    const knuckleBar = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.010, 0.058), mats.armorPad);
    knuckleBar.position.set(0.024, 0.020, 0);
    grp.add(knuckleBar);

    const fingers = [];
    const zOffsets = [-0.022, -0.007, 0.008, 0.022];
    const lengths = [0.036, 0.040, 0.038, 0.031];
    for (let i = 0; i < 4; i++) {
      const proxPivot = new THREE.Group();
      proxPivot.position.set(0.028, 0.008, zOffsets[i]);
      grp.add(proxPivot);

      const seg1Len = lengths[i] * 0.56;
      const seg1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0068, seg1Len, 4, 8), mats.glove);
      seg1.rotation.z = Math.PI / 2;
      seg1.position.x = seg1Len * 0.5 + 0.004;
      seg1.castShadow = true;
      proxPivot.add(seg1);

      const distPivot = new THREE.Group();
      distPivot.position.set(seg1Len + 0.008, 0, 0);
      proxPivot.add(distPivot);

      const seg2Len = lengths[i] * 0.48;
      const seg2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.0058, seg2Len, 4, 8), mats.glove);
      seg2.rotation.z = Math.PI / 2;
      seg2.position.x = seg2Len * 0.5 + 0.003;
      seg2.castShadow = true;
      distPivot.add(seg2);

      fingers.push({ proxPivot, distPivot, idx: i });
    }

    // Gloved thumb tucked cleanly on inner edge
    const thumbPivot = new THREE.Group();
    thumbPivot.position.set(0.010, -0.008, isRight ? -0.030 : 0.030);
    grp.add(thumbPivot);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.0078, 0.028, 4, 8), mats.glove);
    thumb.rotation.z = Math.PI * 0.42;
    thumb.position.set(0.018, -0.004, 0);
    thumbPivot.add(thumb);

    return { group: grp, fingers, thumbPivot };
  }

  const rightFingers = buildGlovedFingers(true);
  limbs.right.hand.add(rightFingers.group);
  const leftFingers = buildGlovedFingers(false);
  limbs.left.hand.add(leftFingers.group);

  for (const sideKey of ['left', 'right']) {
    const L = limbs[sideKey];
    bodyRoot.add(L.upperArm.group);
    bodyRoot.add(L.foreArm.group);
    L.hand.scale.set(1.18, 0.92, 1.05);
    L.hand.castShadow = true;
    bodyRoot.add(L.hand);

    bodyRoot.add(L.thigh.group);
    bodyRoot.add(L.shin.group);
    bodyRoot.add(L.footGroup);

    // Modern adventure sneakers (with tan accent collar + crisp white rubber sole!)
    const ankleCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.045, 0.056, 14), mats.shoeUpper);
    ankleCollar.position.set(0, -0.015, 0);
    L.footGroup.add(ankleCollar);

    const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.056, 0.084), mats.shoeUpper);
    shoeBody.position.set(0.064, -0.042, 0);
    shoeBody.castShadow = true;
    L.footGroup.add(shoeBody);

    const sideAccent = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.026, 0.088), mats.shoeAccent);
    sideAccent.position.set(0.045, -0.042, 0);
    L.footGroup.add(sideAccent);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 10), mats.shoeUpper);
    toeCap.scale.set(1.15, 0.72, 0.98);
    toeCap.position.set(0.165, -0.048, 0);
    L.footGroup.add(toeCap);

    // Crisp flat white sneaker rubber sole: spans local y = -0.0840 .. -0.0600 (exact bottom at -0.0840!)
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.248, 0.024, 0.090), mats.shoeSole);
    sole.position.set(0.068, -0.072, 0);
    sole.castShadow = true;
    sole.receiveShadow = true;
    L.footGroup.add(sole);
  }

  // Soft grounded contact shadow disc directly beneath Anh Nam's standing sneakers (visible ONLY when standing!)
  const standingShadow = (() => {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 10, 64, 64, 60);
    g.addColorStop(0, 'rgba(0, 0, 0, 0.56)');
    g.addColorStop(0.58, 'rgba(0, 0, 0, 0.24)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.56),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0.06, 0.0025, 0);
    mesh.visible = false;
    bodyRoot.add(mesh);
    return mesh;
  })();

  // ==================== 3. EXPRESSION CONTROLLER ====================
  function applyExpression(expr = 'happy', eyeLookY = 0, eyeLookZ = 0) {
    const e = expr || 'happy';
    const { eyes, brows, mouths } = headRig;

    // Default neutral baseline
    let upperLidRot = -0.34; // Open bright friendly eyes
    let lowerLidRot = 0.0;
    let pupilScale = 1.0;
    let browY = 0.038;
    let browRoll = 0.0; // + = inner up (worried/surprised), - = inner down (focused/stern)

    mouths.smile.visible = false;
    mouths.focused.visible = false;
    mouths.wince.visible = false;
    mouths.sheepish.visible = false;
    mouths.open.visible = false;

    switch (e) {
      case 'smiling':
        upperLidRot = -0.44;
        lowerLidRot = 0.22; // Warm genuine eye-smile!
        browY = 0.044;
        browRoll = 0.08;
        mouths.smile.visible = true;
        mouths.smile.scale.set(1.0, 1.18, 1.16);
        mouths.smile.userData.teeth.visible = true;
        break;

      case 'happy':
        upperLidRot = -0.48;
        lowerLidRot = 0.14;
        browY = 0.043;
        browRoll = 0.06;
        mouths.smile.visible = true;
        mouths.smile.scale.set(1.0, 0.98, 1.02);
        mouths.smile.userData.teeth.visible = true;
        break;

      case 'relieved':
        upperLidRot = -0.22; // Soft calm relaxed eyes
        lowerLidRot = 0.28;
        browY = 0.043;
        browRoll = 0.16;
        mouths.smile.visible = true;
        mouths.smile.scale.set(1.0, 1.08, 1.08);
        mouths.smile.userData.teeth.visible = false;
        break;

      case 'focused':
        upperLidRot = -0.36;
        lowerLidRot = 0.06;
        browY = 0.0385;
        browRoll = -0.14;
        mouths.focused.visible = true;
        break;

      case 'wince':
        // Grounded mild wince / concern (no over-the-top slapstick for non-Tip-4 beats!)
        upperLidRot = -0.18;
        lowerLidRot = 0.26;
        pupilScale = 0.88;
        browY = 0.039;
        browRoll = 0.24;
        mouths.wince.visible = true;
        mouths.wince.scale.set(1.0, 1.0, 1.0);
        break;

      case 'squinting':
        // V4 Tip 8 💥2/💥3: Tightly squinted eyes + furrowed brow + wincing grimace (blinding headlights / visor moths!)
        upperLidRot = 0.16;
        lowerLidRot = 0.44;
        pupilScale = 0.78;
        browY = 0.034;
        browRoll = -0.42;
        mouths.wince.visible = true;
        mouths.wince.scale.set(1.0, 1.15, 1.12);
        break;

      case 'sheepish':
        // Awkward shrinking gulp behind handlebars during Tip 4 buffalo deadpan stare!
        upperLidRot = -0.30;
        lowerLidRot = 0.18;
        pupilScale = 0.80;
        browY = 0.045;
        browRoll = 0.34;
        mouths.sheepish.visible = true;
        break;

      case 'surprised':
        upperLidRot = -0.68;
        lowerLidRot = -0.06;
        pupilScale = 0.72;
        browY = 0.048;
        browRoll = 0.20;
        mouths.open.visible = true;
        mouths.open.scale.set(1.0, 0.88, 0.85);
        break;

      case 'panicked':
        upperLidRot = -0.74;
        lowerLidRot = -0.08;
        pupilScale = 0.64;
        browY = 0.049;
        browRoll = 0.38;
        mouths.open.visible = true;
        mouths.open.scale.set(1.0, 1.24, 1.18);
        break;

      default:
        mouths.smile.visible = true;
        mouths.smile.userData.teeth.visible = true;
        break;
    }

    const isSquint = e === 'squinting';
    for (let i = 0; i < eyes.length; i++) {
      const eye = eyes[i];
      // Positive Z rotation tilts front (+X) of upper lid UP (opening the eye cleanly!)
      eye.upperLidPivot.rotation.z = -upperLidRot;
      // Negative Z rotation tilts front (+X) of lower lid UP (warm smiling cheek squint!)
      eye.lowerLidPivot.rotation.z = lowerLidRot;
      eye.pupil.scale.set(1, pupilScale, pupilScale);
      eye.irisGroup.position.y = THREE.MathUtils.clamp(eyeLookY, -0.004, 0.004);
      eye.irisGroup.position.z = THREE.MathUtils.clamp(eyeLookZ, -0.004, 0.004);
      // Hide bright catchlight dots when eyes are tightly squeezed shut squinting!
      if (eye.irisGroup.children.length >= 3) {
        eye.irisGroup.children[2].visible = !isSquint;
      }
    }

    for (let i = 0; i < brows.length; i++) {
      const b = brows[i];
      b.pivot.position.y = browY;
      b.pivot.rotation.x = b.side * -browRoll; // Symmetrically tilts inner ends up (+) or down (-)
    }
  }

  // ==================== 4. DETERMINISTIC RIG POSE CONTROLLER ====================
  const vShoulder = new THREE.Vector3();
  const vHand = new THREE.Vector3();
  const vElbow = new THREE.Vector3();
  const vArmPole = new THREE.Vector3();
  const vHip = new THREE.Vector3();
  const vAnkle = new THREE.Vector3();
  const vKnee = new THREE.Vector3();
  const vLegPole = new THREE.Vector3();
  const torsoToRoot = new THREE.Matrix4();

  const L_UPPER_ARM = 0.305;
  const L_FORE_ARM = 0.285;
  const L_THIGH = 0.415;
  const L_SHIN = 0.405;
  const STEER_TOP = new THREE.Vector3(0.302, 0.945, 0);

  function setState({
    visible = true,
    t = 0,
    expression = 'happy',
    visorUp = 0.78,
    headYaw = 0,
    headPitch = 0,
    headShake = 0,
    headlightSpill = 0,
    leanPitch = 0,
    leanRoll = 0,
    shrink = 0,
    nod = 0,
    headNod = false,
    eyeLookY = 0,
    eyeLookZ = 0,
    slopeDeg = 0,
    steer = 0,
    throttle = 0,
    frontBrake = 0,
    rearBrake = 0,
    footShift = undefined,
    gearPedal = 0,
    leftFootDown = 0,
    speed = 0,
    rightHandAction = 'grip',
    leftHandAction = 'grip',
    knobProgress = 0,
    keyPullProgress = undefined,
    standing = false,
    standingPos = null,
    standingYaw = 0,
    groundY = undefined,
    parentRoll = undefined,
  } = {}) {
    root.visible = Boolean(visible);
    if (!root.visible) return;

    const effKnobProg =
      knobProgress !== undefined && knobProgress !== 0
        ? THREE.MathUtils.clamp(Number(knobProgress), 0, 1)
        : keyPullProgress !== undefined
          ? THREE.MathUtils.clamp(Number(keyPullProgress), 0, 1)
          : 0;
    const rawShrink =
      shrink > 0 ? shrink : rightHandAction === 'shrink' || leftHandAction === 'shrink' ? 1.0 : 0.0;
    const shrinkAmt = THREE.MathUtils.clamp(rawShrink, 0, 1);
    const nodAmt = THREE.MathUtils.clamp(nod > 0 ? nod : headNod ? 1.0 : 0.0, 0, 1);
    const footDown = THREE.MathUtils.clamp(leftFootDown, 0, 1);
    const effRightAction =
      rightHandAction === 'brake-pump' || rightHandAction === 'brake-soft'
        ? 'brake'
        : rightHandAction === 'keyOff' || rightHandAction === 'smartKeyOff'
          ? 'knobTurn'
          : rightHandAction === 'shrink'
            ? 'grip'
            : rightHandAction;
    const effLeftAction =
      leftHandAction === 'brake-pump' || leftHandAction === 'brake-soft'
        ? 'brake'
        : leftHandAction === 'shrink'
          ? 'grip'
          : leftHandAction;

    // 1. Face Expression, Crystal-Clear Visor Pivot & Optional Oncoming Night Headlight Face Spill (ZERO shader recompile!)
    applyExpression(expression, eyeLookY, eyeLookZ);
    const vu = THREE.MathUtils.clamp(visorUp, 0, 1);
    headRig.visorPivot.rotation.z = THREE.MathUtils.lerp(-0.06, 0.94, vu);

    // Illuminates Anh Nam's squinting face, cheeks, jet-black hair, brow, helmet & raised eye-shielding hand during Tip 8!
    const spill = THREE.MathUtils.clamp(headlightSpill, 0, 1);
    const hasSpill = spill > 0.01;
    mats.skin.emissive.setHex(hasSpill ? 0xd29c76 : 0x000000);
    mats.skin.emissiveIntensity = spill * 0.62;
    mats.cheekWarm.emissive.setHex(hasSpill ? 0xc87d68 : 0x000000);
    mats.cheekWarm.emissiveIntensity = spill * 0.60;
    mats.hair.emissive.setHex(hasSpill ? 0x1a1e28 : 0x000000);
    mats.hair.emissiveIntensity = spill * 0.45;
    mats.browHair.emissive.setHex(hasSpill ? 0x161a24 : 0x000000);
    mats.browHair.emissiveIntensity = spill * 0.42;
    mats.lipColor.emissive.setHex(hasSpill ? 0xa86050 : 0x000000);
    mats.lipColor.emissiveIntensity = spill * 0.54;
    mats.mouthDark.emissive.setHex(hasSpill ? 0x5c2b26 : 0x000000);
    mats.mouthDark.emissiveIntensity = spill * 0.45;
    mats.helmetShell.emissive.setHex(hasSpill ? 0xcce0ff : 0x000000);
    mats.helmetShell.emissiveIntensity = spill * 0.46;
    mats.helmetStripe.emissive.setHex(hasSpill ? 0x263f5c : 0x000000);
    mats.helmetStripe.emissiveIntensity = spill * 0.42;
    mats.buckleRed.emissive.setHex(hasSpill ? 0xb5242e : 0x000000);
    mats.buckleRed.emissiveIntensity = spill * 0.50;
    mats.glove.emissive.setHex(hasSpill ? 0x3b485e : 0x000000);
    mats.glove.emissiveIntensity = spill * 0.52;
    mats.jacket.emissive.setHex(hasSpill ? 0x2a4663 : 0x000000);
    mats.jacket.emissiveIntensity = spill * 0.38;
    mats.jacketPanel.emissive.setHex(hasSpill ? 0x365778 : 0x000000);
    mats.jacketPanel.emissiveIntensity = spill * 0.38;

    // 2. Standing Hero Pose (End Card / Photo Stop) vs Seated Riding Pose
    if (standing) {
      // Auto-cancel parent bikeMount side-stand roll (`rotation.x`) & lock BOTH sneaker soles flush on `groundY`!
      const sp = standingPos || [-0.18, 0.0, -0.62];
      const rx = parentRoll !== undefined ? Number(parentRoll) : root.parent ? root.parent.rotation.x : 0;
      const targetGroundY = groundY !== undefined ? Number(groundY) : Number(sp[1]) || 0.0;
      const targetZ = Number(sp[2]) || 0;
      const cosR = Math.cos(-rx);
      const sinR = Math.sin(-rx);
      // Exact inverse of parent R_x(+rx): R_x(+rx) * (sx, localY, localZ) === (sx, targetGroundY, targetZ)
      const localY = targetGroundY * cosR - targetZ * sinR;
      const localZ = targetGroundY * sinR + targetZ * cosR;

      bodyRoot.position.set(Number(sp[0]) || 0, localY, localZ);
      bodyRoot.rotation.order = 'XYZ';
      bodyRoot.rotation.set(-rx, standingYaw, 0);
      standingShadow.visible = true;

      pelvisGroup.position.set(0, 0.892, 0);
      pelvisGroup.rotation.set(0, 0, 0);
      torsoPivot.position.set(0.0, 0.032, 0);
      torsoPivot.rotation.set(leanRoll * 0.5, 0, -0.02 + leanPitch);

      const nodPulse = nodAmt > 0.01 ? -Math.abs(Math.sin(t * 6.5)) * 0.22 * nodAmt : 0;
      headPivot.position.set(0.018, 0.618, 0);
      headPivot.rotation.set(0, headYaw, headPitch + nodPulse);

      pelvisGroup.updateMatrix();
      torsoPivot.updateMatrix();
      torsoToRoot.multiplyMatrices(pelvisGroup.matrix, torsoPivot.matrix);

      handPhone.visible = effRightAction === 'photo';
      rightThumbUp.visible = effRightAction === 'thumbsUp';
      leftThumbUp.visible = effLeftAction === 'thumbsUp';
      rightFingers.group.visible = false;
      leftFingers.group.visible = false;

      for (const s of [-1, 1]) {
        const sideKey = s < 0 ? 'left' : 'right';
        const L = limbs[sideKey];
        const action = s < 0 ? effLeftAction : effRightAction;

        vShoulder.set(0.006, 0.422, s * 0.190).applyMatrix4(torsoToRoot);

        if (action === 'wave') {
          const sway = Math.sin(t * 7.2) * 0.075;
          vHand.set(0.14, 1.54 + Math.cos(t * 7.2) * 0.02, s * 0.40 + sway);
          vArmPole.set(-0.22, -0.82, s * 0.55).normalize();
        } else if (action === 'thumbsUp') {
          const bob = Math.sin(t * 5.0) * 0.015;
          vHand.set(0.28, 1.24 + bob, s * 0.24);
          vArmPole.set(-0.28, -0.82, s * 0.50).normalize();
        } else if (action === 'pocket') {
          vHand.set(0.02, 0.86, s * 0.20);
          vArmPole.set(-0.55, -0.58, s * 0.60).normalize();
        } else if (action === 'photo' && s > 0) {
          vHand.set(0.34, 1.40, 0.08);
          vArmPole.set(-0.18, -0.85, 0.52).normalize();
        } else {
          // Relaxed natural standing arm at side
          vHand.set(0.04, 0.85, s * 0.245);
          vArmPole.set(-0.55, -0.65, s * 0.52).normalize();
        }

        solveTwoBoneIK(THREE, vShoulder, vHand, L_UPPER_ARM, L_FORE_ARM, vArmPole, vElbow);
        updateContouredLimb(THREE, L.upperArm, vShoulder, vElbow);
        updateContouredLimb(THREE, L.foreArm, vElbow, vHand);
        L.hand.position.copy(vHand);
        L.hand.rotation.set(0, 0, 0);

        // Straight natural standing legs — sole bottom is at local y = -0.0840 -> vAnkle.y = +0.0840 => exact y = 0.0000!
        vHip.set(0.0, 0.868, s * 0.108);
        vAnkle.set(s > 0 ? 0.03 : -0.02, 0.084, s * 0.135);
        vLegPole.set(0.95, 0.12, s * 0.25).normalize();
        solveTwoBoneIK(THREE, vHip, vAnkle, L_THIGH, L_SHIN, vLegPole, vKnee);
        updateContouredLimb(THREE, L.thigh, vHip, vKnee);
        updateContouredLimb(THREE, L.shin, vKnee, vAnkle);
        L.footGroup.position.copy(vAnkle);
        L.footGroup.rotation.set(0, s * -0.10, 0);
      }
      return;
    }

    // ==================== SEATED RIDING POSE ====================
    standingShadow.visible = false;
    bodyRoot.position.set(0, 0, 0);
    bodyRoot.rotation.order = 'XYZ';
    bodyRoot.rotation.set(0, 0, 0);

    // Subtle idle breathing & shrink crouch
    const breathe = Math.sin(t * 2.4) * 0.005;
    pelvisGroup.position.set(-0.245 - shrinkAmt * 0.035, 0.848 - shrinkAmt * 0.045 + breathe, 0);
    pelvisGroup.rotation.set(leanRoll * 0.35, 0, 0);

    const slopeFactor = THREE.MathUtils.clamp(slopeDeg / 12, -1, 1);
    const speedTuck = THREE.MathUtils.clamp(speed / 60, 0, 1) * 0.06;
    const baseLean = -0.16;
    // Note: negative rotation.z leans torso FORWARD (+X); positive leans BACK (-X).
    // shrinkAmt ducks Anh Nam cleanly forward & down behind the handlebars!
    const torsoLean = baseLean - slopeFactor * 0.14 - speedTuck - leanPitch - shrinkAmt * 0.44;
    torsoPivot.position.set(0.01, 0.032 - shrinkAmt * 0.04, 0);
    torsoPivot.rotation.set(leanRoll * 0.55, 0, torsoLean);

    // Head stays level, looks into turns, supports patient nod, shrink peek, & V4 Tip 8 💥3 discomfort headShake!
    const nodPulse = nodAmt > 0.01 ? -Math.abs(Math.sin(t * 6.8)) * 0.24 * nodAmt : 0;
    const hsAmt = THREE.MathUtils.clamp(headShake, 0, 1);
    const shakeYaw = hsAmt > 0.01 ? Math.sin(t * 21.5) * 0.34 * hsAmt : 0;
    const shakeRoll = hsAmt > 0.01 ? Math.sin(t * 21.5 + 1.1) * 0.13 * hsAmt : 0;
    const shakePitch = hsAmt > 0.01 ? -0.05 * hsAmt : 0;

    headPivot.position.set(0.018 + shrinkAmt * 0.012, 0.618 - shrinkAmt * 0.068, 0);
    headPivot.rotation.z =
      -torsoLean * (0.78 + shrinkAmt * 0.14) - THREE.MathUtils.degToRad(slopeDeg) * 0.28 + headPitch + nodPulse + shakePitch;
    headPivot.rotation.y = steer * 0.45 + headYaw + shakeYaw;
    headPivot.rotation.x = -leanRoll * 0.35 + shakeRoll;

    pelvisGroup.updateMatrix();
    torsoPivot.updateMatrix();
    torsoToRoot.multiplyMatrices(pelvisGroup.matrix, torsoPivot.matrix);

    const cosS = Math.cos(steer);
    const sinS = Math.sin(steer);
    const rotSteer = (dx, dy, dz) => {
      const rx = dx * cosS - dz * sinS;
      const rz = dx * sinS + dz * cosS;
      return new THREE.Vector3(STEER_TOP.x - 0.014 + rx, STEER_TOP.y + 0.029 + dy, rz);
    };

    handPhone.visible = effRightAction === 'photo';
    rightThumbUp.visible = effRightAction === 'thumbsUp';
    leftThumbUp.visible = effLeftAction === 'thumbsUp';

    for (const s of [-1, 1]) {
      const sideKey = s < 0 ? 'left' : 'right';
      const L = limbs[sideKey];
      const action = s < 0 ? effLeftAction : effRightAction;

      // Shoulders pull slightly inward during Tip 4 sheepish shrink
      vShoulder.set(0.006, 0.422, s * (0.190 - shrinkAmt * 0.028)).applyMatrix4(torsoToRoot);

      // Hand Target by Action (Honda Vision 110cc: BOTH handlebar brake levers + Smart Key knobTurn!)
      if (s > 0) {
        if (action === 'brake') {
          const bf = THREE.MathUtils.clamp(frontBrake, 0, 1);
          vHand.copy(rotSteer(-0.022 - bf * 0.016, 0.016, 0.276));
          vArmPole.set(-0.38, -0.82, 0.44).normalize();
        } else if (action === 'shieldEyes') {
          vHand.set(0.088, 1.540 - shrinkAmt * 0.05, 0.045);
          vArmPole.set(-0.14, -0.78, 0.60).normalize();
        } else if (action === 'starter') {
          const jab = Math.sin(t * 18.0) * 0.008;
          vHand.copy(rotSteer(-0.042 + jab, 0.005, 0.194));
          vArmPole.set(-0.42, -0.80, 0.44).normalize();
        } else if (action === 'knobTurn') {
          // Reaches cleanly onto Honda Vision Smart Key black rotary knob at (0.252, 0.728, 0.072) and twists I -> O!
          vHand.set(0.196, 0.730 - effKnobProg * 0.008, 0.074 + effKnobProg * 0.010);
          vArmPole.set(-0.38, -0.78, 0.50).normalize();
        } else if (action === 'thumbsUp') {
          const bob = Math.sin(t * 5.2) * 0.016;
          vHand.set(0.14, 1.24 + bob, 0.28);
          vArmPole.set(-0.30, -0.80, 0.52).normalize();
        } else if (action === 'wave') {
          const sway = Math.sin(t * 7.2) * 0.075;
          vHand.set(0.06, 1.48 + Math.cos(t * 7.2) * 0.02, 0.42 + sway);
          vArmPole.set(-0.28, -0.82, 0.52).normalize();
        } else if (action === 'photo') {
          vHand.set(0.28, 1.38, 0.10);
          vArmPole.set(-0.22, -0.86, 0.48).normalize();
        } else {
          const brShift = THREE.MathUtils.clamp(frontBrake, 0, 1) * 0.026;
          vHand.copy(rotSteer(-0.048 + brShift, 0.018, 0.280));
          vArmPole.set(-0.38, -0.82, 0.44).normalize();
        }
      } else {
        if (action === 'brake') {
          // Left hand squeezes LEFT rear-brake lever on Honda Vision (Tip 2 ✅ both-hand pumping!)
          const br = THREE.MathUtils.clamp(rearBrake, 0, 1);
          vHand.copy(rotSteer(-0.022 - br * 0.016, 0.016, -0.276));
          vArmPole.set(-0.38, -0.82, -0.44).normalize();
        } else if (action === 'horn') {
          vHand.copy(rotSteer(-0.040, 0.005, -0.198));
          vArmPole.set(-0.42, -0.80, -0.44).normalize();
        } else if (action === 'shieldEyes') {
          vHand.set(0.088, 1.540 - shrinkAmt * 0.05, -0.045);
          vArmPole.set(-0.14, -0.78, -0.60).normalize();
        } else if (action === 'thumbsUp') {
          const bob = Math.sin(t * 5.2) * 0.016;
          vHand.set(0.14, 1.24 + bob, -0.28);
          vArmPole.set(-0.30, -0.80, -0.52).normalize();
        } else if (action === 'wave') {
          const sway = Math.sin(t * 7.2) * 0.075;
          vHand.set(0.06, 1.48 + Math.cos(t * 7.2) * 0.02, -0.42 + sway);
          vArmPole.set(-0.28, -0.82, -0.52).normalize();
        } else {
          const brShift = THREE.MathUtils.clamp(rearBrake, 0, 1) * 0.026;
          vHand.copy(rotSteer(-0.048 + brShift, 0.018, -0.280));
          vArmPole.set(-0.38, -0.82, -0.44).normalize();
        }
      }

      solveTwoBoneIK(THREE, vShoulder, vHand, L_UPPER_ARM, L_FORE_ARM, vArmPole, vElbow);
      updateContouredLimb(THREE, L.upperArm, vShoulder, vElbow);
      updateContouredLimb(THREE, L.foreArm, vElbow, vHand);
      L.hand.position.copy(vHand);

      // Hand orientation & articulated 4-finger pose (BOTH right & left brake levers + knobTurn + shieldEyes!)
      const fRig = s > 0 ? rightFingers : leftFingers;
      if (action === 'shieldEyes') {
        L.hand.rotation.set(s * 0.20, s * Math.PI * 0.44, 0.14);
        fRig.group.visible = true;
        for (const f of fRig.fingers) {
          f.proxPivot.rotation.z = 0.08;
          f.distPivot.rotation.z = -0.06;
        }
      } else if (s > 0 && action === 'knobTurn') {
        // Pinching & rotating the Smart Key black rotary knob smoothly from "I" (ON) -> "O" (OFF)!
        L.hand.rotation.set(THREE.MathUtils.lerp(0.95, 0.0, effKnobProg), 0.15, -0.20);
        fRig.group.visible = true;
        for (const f of fRig.fingers) {
          f.proxPivot.rotation.z = f.idx < 2 ? -0.18 : -0.68;
          f.distPivot.rotation.z = f.idx < 2 ? -0.45 : -0.95;
        }
      } else if (action === 'brake' || action === 'grip') {
        const leverAmt = s > 0 ? THREE.MathUtils.clamp(frontBrake, 0, 1) : THREE.MathUtils.clamp(rearBrake, 0, 1);
        L.hand.rotation.set(0, s * 0.18 + steer, s > 0 && action === 'grip' ? throttle * 0.65 : -leverAmt * 0.10);
        fRig.group.visible = action === 'brake' || leverAmt > 0.01;
        if (fRig.group.visible) {
          // leverAmt = 0 (RELEASED): 4 gloved fingers visibly extended open above lever!
          // leverAmt = 1 (SQUEEZED): 4 gloved fingers tightly curled clamping lever flush to grip!
          for (const f of fRig.fingers) {
            const flexBias = f.idx * 0.04;
            f.proxPivot.rotation.z = THREE.MathUtils.lerp(0.28, -0.34 - flexBias, leverAmt);
            f.distPivot.rotation.z = THREE.MathUtils.lerp(-0.22, -0.96 - flexBias, leverAmt);
          }
        }
      } else {
        L.hand.rotation.set(0, 0, 0);
        fRig.group.visible = false;
      }

      // Legs & Sneakers — AUTHENTIC HONDA VISION FLAT STEP-THROUGH FOOTBOARD POSTURE (ZERO foot pedals!)
      vHip.set(-0.235, 0.822 - shrinkAmt * 0.03, s * 0.112);

      if (s < 0 && footDown > 0.01) {
        // Blend left sneaker smoothly from flat footboard (y=0.374) down onto asphalt (y=0.084)!
        vAnkle.set(
          THREE.MathUtils.lerp(0.115, -0.06, footDown),
          THREE.MathUtils.lerp(0.374, 0.084, footDown),
          THREE.MathUtils.lerp(-0.132, -0.36, footDown)
        );
        vLegPole.set(0.84, 0.22, -0.46).normalize();
      } else {
        // Both sneakers rest flat, parallel & flush on the Vision's flat rubber footboard (y=0.290 + 0.084 = 0.374)!
        vAnkle.set(0.115, 0.374, s * 0.132);
        vLegPole.set(0.95, 0.24, s * 0.14).normalize();
      }

      solveTwoBoneIK(THREE, vHip, vAnkle, L_THIGH, L_SHIN, vLegPole, vKnee);
      updateContouredLimb(THREE, L.thigh, vHip, vKnee);
      updateContouredLimb(THREE, L.shin, vKnee, vAnkle);

      L.footGroup.position.copy(vAnkle);
      L.footGroup.rotation.set(0, s * -0.05, 0);
    }
  }

  setState({ visible: true, expression: 'happy' });

  return {
    root,
    mats,
    setState,
    parts: {
      pelvisGroup,
      torsoPivot,
      headPivot,
      visorPivot: headRig.visorPivot,
      handPhone,
      rightThumbUp,
      leftThumbUp,
    },
  };
}
