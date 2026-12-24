// Quả mắc kham và vịt cỏ, tách từ bản anh-ban-mam-9x16 cũ
function mulberry32(seed = 1337) {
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
  const d = e1 - e0;
  if (Math.abs(d) < 1e-7) return x < e0 ? 0 : 1;
  const u = clamp((x - e0) / d, 0, 1);
  return u * u * (3 - 2 * u);
}

function modPos(v, m) {
  return ((v % m) + m) % m;
}

function makeMat(THREE, hex, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color: hex,
    roughness: opts.roughness !== undefined ? opts.roughness : 0.84,
    metalness: opts.metalness !== undefined ? opts.metalness : 0.02,
    emissive: opts.emissive !== undefined ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity !== undefined ? opts.emissiveIntensity : 0.0,
    flatShading: Boolean(opts.flatShading),
    transparent: Boolean(opts.transparent) || (opts.opacity !== undefined && opts.opacity < 0.999),
    opacity: opts.opacity !== undefined ? opts.opacity : 1.0,
    side: opts.side !== undefined ? opts.side : THREE.FrontSide,
  });
}

function buildSculptedMacKhamGeo(THREE, radius, segsW = 20, segsH = 12, bitten = false) {
  const raw = new THREE.SphereGeometry(radius, segsW, segsH);
  const pos = raw.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const theta = Math.atan2(z, x);
    const phi = Math.acos(clamp(y / Math.max(1e-6, radius), -1, 1));
    // Authentic 6-ribbed Cao Bằng mắc kham lobes (`6 khía mờ`) + slight oblate silhouette
    const lobe = 1.0 + 0.068 * Math.cos(6 * theta) * Math.sin(phi);
    x *= lobe;
    z *= lobe;
    y *= 0.90;

    if (bitten) {
      // Unmistakable curved crescent bite carved out of front-right quadrant (+X, +Z)
      const bx = x - radius * 0.54;
      const by = y - radius * 0.02;
      const bz = z - radius * 0.48;
      const dBite = Math.hypot(bx, by * 1.04, bz);
      const biteR = radius * 0.86;
      if (dBite < biteR) {
        const push = (biteR - dBite) * 0.94;
        const len = Math.max(1e-5, Math.hypot(x, y, z));
        x -= (x / len) * push;
        y -= (y / len) * push * 0.50;
        z -= (z / len) * push;
      }
    }
    pos.setXYZ(i, x, y, z);
  }
  raw.computeVertexNormals();
  return raw;
}

/**
 * Build an authentic thumb-tip sized smooth pale yellow-green Cao Bằng mắc kham fruit (`#b4ca58`)
 * with 6 flush shallow longitudinal ribs (`6 khía mờ`). Default radius `0.024m` (thumb-tip scale!).
 * When `bitten: true`, reveals pale-cream juicy flesh and tan woody seed pit cleanly inside the bite!
 */
export function createMacKhamFruitMesh(THREE, opts = {}) {
  const { radius = 0.024, bitten = false } = opts;
  const g = new THREE.Group();
  g.name = bitten ? 'bittenMacKhamFruit' : 'macKhamFruit';

  const skinMat = makeMat(THREE, 0xb4ca58, { emissive: 0x26320e, emissiveIntensity: 0.14, roughness: 0.58, metalness: 0.02 });
  const ribMat = makeMat(THREE, 0xd6e588, { roughness: 0.62, metalness: 0.0 });
  const fleshMat = makeMat(THREE, 0xf2f0cc, { emissive: 0x383620, emissiveIntensity: 0.16, roughness: 0.68, metalness: 0.0 });
  const pitMat = makeMat(THREE, 0xa27640, { roughness: 0.82, metalness: 0.0 });
  const stemMat = makeMat(THREE, 0x546228, { roughness: 0.84, metalness: 0.0 });

  const raw = buildSculptedMacKhamGeo(THREE, radius, 22, 14, bitten);
  const body = new THREE.Mesh(raw, skinMat);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // 6 delicate flush pale-lime valley rib seams (`6 khía mờ`)
  for (let r = 0; r < 6; r++) {
    const ang = (r / 6) * Math.PI * 2 + Math.PI / 6;
    if (bitten && ang > 0.05 && ang < 1.55) continue;
    const pts = [];
    for (let k = 0; k <= 6; k++) {
      const phi = lerp(0.14 * Math.PI, 0.86 * Math.PI, k / 6);
      const rSurf = radius * (1.0 - 0.060 * Math.sin(phi));
      pts.push(new THREE.Vector3(
        Math.cos(ang) * rSurf * Math.sin(phi),
        Math.cos(phi) * radius * 0.90,
        Math.sin(ang) * rSurf * Math.sin(phi)
      ));
    }
    const ribCurve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 8, radius * 0.022, 5, false), ribMat));
  }

  // Tiny short natural fruit stem at crown
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.06, radius * 0.09, radius * 0.28, 6), stemMat);
  stem.position.set(0, radius * 0.92, 0);
  stem.rotation.z = 0.15;
  g.add(stem);

  if (bitten) {
    // Exposed pale-cream juicy flesh crescent + unmistakable tan ribbed seed pit right at bite surface
    const fleshWedge = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.56, 14, 10), fleshMat);
    fleshWedge.scale.set(0.86, 0.92, 0.86);
    fleshWedge.position.set(radius * 0.24, 0.0, radius * 0.22);
    g.add(fleshWedge);

    const pit = new THREE.Mesh(new THREE.DodecahedronGeometry(radius * 0.23, 0), pitMat);
    pit.scale.set(0.92, 1.18, 0.92);
    pit.position.set(radius * 0.53, 0.0, radius * 0.47);
    pit.rotation.set(0.25, 0.65, 0.18);
    g.add(pit);
  }

  return g;
}

function buildVillageDuck(THREE) {
  const root = new THREE.Group();
  root.name = 'abmDuck';

  const mats = {
    bodyCream: makeMat(THREE, 0xeee4d2, { emissive: 0x262016, emissiveIntensity: 0.12, roughness: 0.82, metalness: 0.0 }),
    speckleBrown: makeMat(THREE, 0x8a613c, { roughness: 0.84, metalness: 0.0 }),
    darkFeather: makeMat(THREE, 0x4c3624, { roughness: 0.84, metalness: 0.0 }),
    headTeal: makeMat(THREE, 0x265446, { roughness: 0.74, metalness: 0.04 }),
    billOrange: makeMat(THREE, 0xe28a24, { emissive: 0x361c04, emissiveIntensity: 0.14, roughness: 0.62, metalness: 0.0 }),
    footOrange: makeMat(THREE, 0xd87a20, { roughness: 0.72, metalness: 0.0 }),
    eyeDark: makeMat(THREE, 0x0b0c10, { roughness: 0.20, metalness: 0.0 }),
    eyeGlint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  };

  const bodyPivot = new THREE.Group();
  bodyPivot.position.set(0, 0.18, 0);
  root.add(bodyPivot);

  // Plump boat-shaped speckled village duck body (`vịt cỏ`)
  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), mats.bodyCream);
  torso.scale.set(0.88, 0.80, 1.38);
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Warm speckled brown mantle patch along back
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.122, 12, 10), mats.speckleBrown);
  mantle.scale.set(0.86, 0.56, 1.18);
  mantle.position.set(0, 0.048, -0.02);
  bodyPivot.add(mantle);

  // Sculpted folded brown-speckled wings
  const wings = [];
  for (const s of [-1, 1]) {
    const wp = new THREE.Group();
    wp.position.set(s * 0.106, 0.012, -0.015);
    const wm = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), mats.speckleBrown);
    wm.scale.set(0.38, 0.68, 1.34);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.056, 8, 6), mats.darkFeather);
    tip.scale.set(0.36, 0.52, 1.10);
    tip.position.set(0, -0.008, -0.068);
    wp.add(wm, tip);
    bodyPivot.add(wp);
    wings.push({ side: s, pivot: wp });
  }

  // Cute upturned duck tail
  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.055, 0.13, 8), mats.darkFeather);
  tail.rotation.x = -0.95;
  tail.position.set(0, 0.045, -0.205);
  bodyPivot.add(tail);

  // Slender S-curved duck neck, rounded head, bright eyes & FLAT ORANGE DUCK BILL (`mỏ vịt dẹt`)!
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.065, 0.135);
  bodyPivot.add(headPivot);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.058, 0.13, 10), mats.bodyCream);
  neck.position.set(0, 0.048, 0.010);
  neck.rotation.x = 0.16;
  headPivot.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.058, 14, 10), mats.bodyCream);
  head.scale.set(0.95, 0.96, 1.08);
  head.position.set(0, 0.122, 0.028);
  headPivot.add(head);

  // Subtle dark-teal highland drake crown cap
  const crownCap = new THREE.Mesh(new THREE.SphereGeometry(0.059, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), mats.headTeal);
  crownCap.scale.set(0.96, 0.96, 1.08);
  crownCap.position.set(0, 0.126, 0.025);
  headPivot.add(crownCap);

  // Flattened flush village duck eyes seated right on ellipsoid tangent surface (V3b: clearly visible & ZERO sticking-out beads!)
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.0488, 0.130, 0.052);
    eg.rotation.y = s * 1.14;
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.0108, 10, 8), mats.eyeDark);
    e.scale.set(0.96, 1.00, 0.36);
    const gl = new THREE.Mesh(new THREE.SphereGeometry(0.0036, 6, 6), mats.eyeGlint);
    gl.scale.set(1.0, 1.0, 0.35);
    gl.position.set(s * -0.0022, 0.0026, 0.0040);
    eg.add(e, gl);
    headPivot.add(eg);
  }

  // Broad flat upper duck bill (`mỏ vịt dẹt`) + articulated lower bill (`quack: 0..1` opens wide for "cạp!"!)
  const upperBill = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 8), mats.billOrange);
  upperBill.scale.set(0.86, 0.30, 1.48);
  upperBill.position.set(0, 0.118, 0.106);
  headPivot.add(upperBill);

  const lowerBillPivot = new THREE.Group();
  lowerBillPivot.position.set(0, 0.108, 0.072);
  const lowerBill = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 8), mats.billOrange);
  lowerBill.scale.set(0.80, 0.24, 1.35);
  lowerBill.position.set(0, -0.002, 0.032);
  lowerBillPivot.add(lowerBill);
  headPivot.add(lowerBillPivot);

  // Waddling orange legs + FLAT WEBBED FEET grounded cleanly at exact y = 0.000m!
  const legs = [];
  for (const s of [-1, 1]) {
    const lp = new THREE.Group();
    lp.position.set(s * 0.058, 0.13, -0.01);
    root.add(lp);
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.010, 0.12, 6), mats.footOrange);
    shin.position.y = -0.060;
    lp.add(shin);
    // Flat triangular webbed duck foot (`y = 0.13 - 0.125 - 0.005 = 0.000m`)
    const web = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.044, 0.010, 3), mats.footOrange);
    web.scale.set(1.05, 1.0, 1.35);
    web.position.set(0, -0.125, 0.026);
    lp.add(web);
    legs.push({ side: s, pivot: lp });
  }

  function setState(cfg = {}) {
    root.visible = Boolean(cfg.visible);
    if (!root.visible) return;
    const t = Number(cfg.t) || 0;
    root.position.set(Number(cfg.x) || 0, Number(cfg.y) || 0, Number(cfg.z) || 0);
    root.rotation.set(0, Number(cfg.yaw) || 0, 0);
    root.scale.setScalar(cfg.scale !== undefined ? Number(cfg.scale) : 1.0);

    const stopAndStare = Boolean(cfg.stopAndStare);
    const walking = !stopAndStare && (cfg.walking !== undefined ? Boolean(cfg.walking) : true);
    const quack = clamp(Number(cfg.quack) || 0, 0, 1);
    const headYaw = Number(cfg.headYaw) || 0;
    const step = walking ? Math.sin(t * 9.5) : 0;

    legs[0].pivot.rotation.x = step * 0.52;
    legs[1].pivot.rotation.x = -step * 0.52;
    bodyPivot.position.y = 0.18 + Math.abs(step) * 0.016;
    // Iconic side-to-side duck waddle!
    bodyPivot.rotation.z = step * 0.13;
    headPivot.position.z = 0.135 + (walking ? Math.sin(t * 9.5 + 0.6) * 0.020 : 0) + quack * 0.024;
    headPivot.rotation.set(
      (walking ? Math.sin(t * 9.5) * 0.08 : 0) - quack * 0.24,
      headYaw + (stopAndStare ? 0.22 : 0),
      stopAndStare ? 0.10 : 0
    );
    lowerBillPivot.rotation.x = quack * 0.64;
    for (const w of wings) w.pivot.rotation.z = w.side * (0.06 + quack * 0.36);
  }

  return { root, mats, setState };
}
export { buildVillageDuck };
