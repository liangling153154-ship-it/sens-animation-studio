/**
 * Co-Actors & Deterministic Dramatic VFX for "Mẹo Đi Xe Máy An Toàn Cao Bằng" (Three.js r186)
 *
 * Coordinate System (matches caobang-world.js & honda-vision.js, 1:1 meters):
 *   +X = Forward travel direction
 *   +Y = Up (asphalt surface flush at y = 0.000)
 *   +Z = Right side (RIGHT driving lane: z = +1.45, right shoulder: z = +3.75)
 *   -Z = Left side  (LEFT oncoming lane: z = -1.45, valley drop-off)
 *
 * Mount `actorsFX.root` directly into `world.slopeGroup` (so all road actors & bike VFX
 * automatically share the road slope plane `y = 0`!).
 *
 * Co-Actors (V3.1 9:16 locked):
 *   1. Water Buffalo Herd (`buffaloes` — 3 sculpted black Vietnamese water buffaloes):
 *      - Seamless tapered curved horns, muscular humped shoulders, articulated neck/head,
 *        enlarged bright-sclera eyes (+39%) with lighter eye-socket rims, separate articulated 3D
 *        upper eyelids, lower eyelids & eyebrows, nostril flare + twin steam snort puffs, and chewing jaw!
 *      - Modes: `'calm'` | `'reaction'`/`'stare'` (5-beat comedic acting `reactionTime: 0..2.80s`:
 *        freeze/ears perk -> 0.25s snap head-turn + overshoot/follow-through -> wide-eyed freeze ->
 *        slow deadpan squint -> 1 slow unimpressed chew -> nasal snort!)
 *               | `'chewing'` (`"3 MINUTES LATER..."` calm grass chewing!)
 *   2. Vietnamese Farmer (`farmer`):
 *      - Friendly rural Cao Bằng farmer in woven conical `nón lá` hat with crimson chin ribbon,
 *        indigo-brown tunic, bamboo herding pole, and warm waving arm (Tip 4 ✅)!
 *   3. Two Distinct Playful Village Dogs (`dogs` — Golden Dog #1 + Smaller Spotted Dog #2):
 *      - Dog #1: Warm golden village dog (`chó vàng`, red collar + gold tag, natural scale `0.78`).
 *      - Dog #2: Visibly smaller white-and-black spotted village puppy (`chó đốm`, teal collar, scale `0.56`).
 *      - Choreographed `elapsed: 0..4.70s` sequence: chasing in circles in sunlit right-side `+Z` yard ->
 *        Dog #1 dashes across `+Z -> -Z` -> Dog #2 sprints out -> pauses 1 beat looking back wagging tail
 *        at Anh Nam (`>= 1` full bike length clear!) -> runs across to `-Z` shoulder!
 *   4. Imposing Oncoming Cargo Truck (`truck`):
 *      - Blue/white Vietnamese hillside cab-over cargo truck with bold chrome grille, striped bumper,
 *        windshield, corrugated cargo bed, spinning dual wheels, bright headlights, and optional
 *        air-horn shockwaves (Tip 3 💥 & ✅)!
 *   5. Vietnamese Traffic Police Officer & Digital Breathalyzer (`police`, `breathalyzer`):
 *      - CSGT mustard-khaki uniform + hi-vis vest + peaked cap with gold star + traffic baton,
 *        plus hero close-up digital breathalyzer with glowing LCD `CanvasTexture` showing `0.00` (Tip 9 ③)!
 *
 * Deterministic Dramatic VFX (`setFX` or via `fx` block in `setState`):
 *   - `brakeSmoke` (0..1): billowing white/grey smoke puffs + hot brake sparks from glowing hubs (Tip 2 💥)
 *   - `rainIntensity` (0..1): 260 crisp slanted rain streaks + glossy rear-tire water spray (Tip 5)
 *   - `hornPulse` (0..1) + `hornStyle` ('safe' | 'harsh'): glowing expanding acoustic waves from left bar (Tip 3 ✅ / Tip 4 ❌)
 *   - `nightGlare` (0..1): oncoming dark car + blinding white-blue LED flares + dual volumetric beams (Tip 8 💥)
 *   - `mothSwarm` (0..1): 56 deterministic 3D dual-wing flapping moths swarming headlight cone & visor (Tip 8 💥)
 *   - `exhaustSputter` (0..1): dark choking exhaust cough puffs from right tailpipe (Tip 7 💥)
 *   - `tireSkid` (0..1): glossy dark wet fishtail skid ribbons + sideways spray behind rear tire (Tip 5 💥)
 *   - `engineBrakeChevrons` (0..1): optional emerald downward engine-braking chevrons (Tip 2 ✅)
 *
 * 100% deterministic — seeded mulberry32 PRNG only, zero randomness, zero timers, zero RAF.
 */

const RIGHT_LANE_Z = 1.45;
const LEFT_LANE_Z = -1.45;

// ==================== DETERMINISTIC HELPERS ====================

function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function modPositive(n, m) {
  return ((n % m) + m) % m;
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(e0, e1, x) {
  const u = clamp((x - e0) / Math.max(1e-6, e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
}

// ==================== PROCEDURAL CANVAS TEXTURES ====================

function createSoftPuffTexture(THREE, r = 240, g = 244, b = 248) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0.0, `rgba(${r}, ${g}, ${b}, 0.92)`);
  grad.addColorStop(0.42, `rgba(${r}, ${g}, ${b}, 0.56)`);
  grad.addColorStop(0.76, `rgba(${r}, ${g}, ${b}, 0.16)`);
  grad.addColorStop(1.0, `rgba(${r}, ${g}, ${b}, 0.0)`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarFlareTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const cx = 128;
  const cy = 128;

  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, 108);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.18, 'rgba(224, 248, 255, 0.88)');
  g.addColorStop(0.46, 'rgba(135, 206, 255, 0.28)');
  g.addColorStop(0.82, 'rgba(100, 180, 255, 0.03)');
  g.addColorStop(1.0, 'rgba(100, 180, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal anamorphic LED glare streak
  const streak = ctx.createLinearGradient(8, cy, 248, cy);
  streak.addColorStop(0.0, 'rgba(180, 232, 255, 0.0)');
  streak.addColorStop(0.30, 'rgba(215, 244, 255, 0.45)');
  streak.addColorStop(0.50, 'rgba(255, 255, 255, 0.96)');
  streak.addColorStop(0.70, 'rgba(215, 244, 255, 0.45)');
  streak.addColorStop(1.0, 'rgba(180, 232, 255, 0.0)');
  ctx.fillStyle = streak;
  ctx.fillRect(8, cy - 6, 240, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBeamConeTexture(THREE, rgb = '215, 242, 255') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, `rgba(${rgb}, 0.56)`);
  g.addColorStop(0.28, `rgba(${rgb}, 0.24)`);
  g.addColorStop(0.74, `rgba(${rgb}, 0.06)`);
  g.addColorStop(1.0, `rgba(${rgb}, 0.0)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSpottedDogTexture(THREE) {
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Clean bright warm-white village dog coat (pops clearly against both tan yard and dark asphalt!)
  ctx.fillStyle = '#f6f3ec';
  ctx.fillRect(0, 0, W, H);

  // Organic dark espresso-black cow/puppy patches (100% deterministic!)
  const patches = [
    [95, 115, 72, 52, 0.28],
    [255, 88, 56, 44, -0.35],
    [405, 140, 78, 58, 0.18],
    [165, 255, 86, 62, -0.22],
    [350, 275, 68, 48, 0.42],
    [72, 375, 62, 46, -0.15],
    [260, 405, 82, 54, 0.25],
    [438, 390, 58, 46, -0.30],
    [32, 225, 44, 34, 0.12],
    [480, 230, 44, 34, 0.12],
  ];
  for (const [cx, cy, rx, ry, rot] of patches) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = '#231d19';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft smaller secondary lobe for natural organic patch edge
    ctx.beginPath();
    ctx.ellipse(rx * 0.42, ry * 0.22, rx * 0.46, ry * 0.42, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSoftShadowTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.52)');
  g.addColorStop(0.58, 'rgba(0, 0, 0, 0.22)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createNonLaTexture(THREE) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e5cf99';
  ctx.fillRect(0, 0, size, size);

  // Horizontal bamboo structural rings + woven palm-leaf fibers
  for (let y = 0; y < size; y += 16) {
    ctx.strokeStyle = 'rgba(154, 122, 66, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  for (let x = 0; x < size; x += 12) {
    ctx.strokeStyle = 'rgba(198, 174, 118, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTruckPlateTexture(THREE, text = '11C-048.29') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 144;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8c928';
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#14181e';
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 128);
  ctx.fillStyle = '#111419';
  ctx.font = '900 76px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 76);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createTruckStripedBumperTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f2f5f8';
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#d62828';
  for (let x = -128; x < 640; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 32, 0);
    ctx.lineTo(x + 8, 128);
    ctx.lineTo(x - 24, 128);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBreathalyzerScreenRenderer(THREE) {
  const W = 512;
  const H = 320;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  let lastKey = '';

  function draw({ reading = '0.00', passGlow = 1.0 }) {
    const gBucket = Math.round(clamp(passGlow, 0, 1) * 10);
    const key = `${reading}|${gBucket}`;
    if (key === lastKey) return;
    lastKey = key;

    // Backlit vibrant emerald-teal digital LCD
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#072c24');
    grad.addColorStop(0.5, '#0b3e33');
    grad.addColorStop(1, '#06241d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle LCD grid frame
    ctx.strokeStyle = 'rgba(52, 245, 180, 0.35)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(12, 12, W - 24, H - 24, 18);
    ctx.stroke();

    // Header bar (100% Vietnamese CSGT breathalyzer!)
    ctx.fillStyle = 'rgba(36, 232, 160, 0.16)';
    ctx.fillRect(20, 20, W - 40, 46);
    ctx.fillStyle = '#7bf5ce';
    ctx.font = '800 24px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('NỒNG ĐỘ CỒN · CSGT', 34, 44);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#38ff9e';
    ctx.fillText('AN TOÀN ✓', W - 34, 44);

    // MASSIVE unmistakable "0.00" digital readout
    ctx.save();
    ctx.shadowColor = '#28ff9b';
    ctx.shadowBlur = 24 * passGlow;
    ctx.fillStyle = '#4bffad';
    ctx.font = '900 156px "Consolas", "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(reading), W * 0.44, 166);
    ctx.restore();

    // Units mg/L
    ctx.fillStyle = '#9cf8d9';
    ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('mg/L', W * 0.77, 206);

    // Bottom green status strip (100% Vietnamese!)
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.roundRect(24, H - 64, W - 48, 42, 10);
    ctx.fill();
    ctx.fillStyle = '#041f16';
    ctx.font = '900 25px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('0.00 mg/L · AN TOÀN', W * 0.5, H - 42);

    texture.needsUpdate = true;
  }

  draw({ reading: '0.00', passGlow: 1.0 });
  return { texture, update: draw };
}

function createMothWingTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);

  // Soft glowing organic moth wing gradient (warm dusty tan near body -> luminous cream rim)
  const g = ctx.createRadialGradient(10, 32, 4, 34, 32, 44);
  g.addColorStop(0.0, 'rgba(130, 102, 68, 0.95)');
  g.addColorStop(0.42, 'rgba(232, 206, 152, 0.92)');
  g.addColorStop(0.78, 'rgba(255, 244, 212, 0.80)');
  g.addColorStop(1.0, 'rgba(255, 240, 200, 0.15)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);

  // Subtle dark eyespot / moth wing banding for organic realism
  ctx.fillStyle = 'rgba(72, 52, 34, 0.45)';
  ctx.beginPath();
  ctx.arc(38, 22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(32, 44, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMothWingGeometry(THREE) {
  // Organic swept forewing + scalloped hindwing hinged at x = 0 (real moth silhouette ~1.8cm half-span!)
  const s = new THREE.Shape();
  s.moveTo(0.0, 0.004);
  s.bezierCurveTo(0.006, 0.011, 0.015, 0.012, 0.019, 0.006); // Swept forewing tip
  s.quadraticCurveTo(0.016, 0.000, 0.012, -0.002); // Wing notch between fore & hind
  s.quadraticCurveTo(0.014, -0.007, 0.008, -0.010); // Rounded hindwing lobe
  s.quadraticCurveTo(0.003, -0.008, 0.0, -0.004);
  s.closePath();

  const geo = new THREE.ShapeGeometry(s, 8);
  // Normalize UVs cleanly to [0, 1] for radial wing texture
  const pos = geo.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    uvs[i * 2] = clamp(x / 0.019, 0, 1);
    uvs[i * 2 + 1] = clamp((y + 0.010) / 0.022, 0, 1);
  }
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geo;
}

function createChevronGeometry(THREE, size = 0.14, thickness = 0.036, depth = 0.018) {
  const s = new THREE.Shape();
  s.moveTo(-size * 0.72, 0);
  s.lineTo(size * 0.36, size * 0.85);
  s.lineTo(size * 0.36 + thickness * 1.15, size * 0.85);
  s.lineTo(-size * 0.72 + thickness * 1.25, 0);
  s.lineTo(size * 0.36 + thickness * 1.15, -size * 0.85);
  s.lineTo(size * 0.36, -size * 0.85);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

/**
 * Build a seamless continuously tapered curved buffalo horn along a CatmullRomCurve3 (zero joint steps!).
 */
function buildTaperedHornGeometry(THREE, curve, tubularSegs = 24, radialSegs = 12, rBase = 0.056, rTip = 0.004) {
  const frames = curve.computeFrenetFrames(tubularSegs, false);
  const positions = [];
  const uvs = [];
  const indices = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();

  for (let i = 0; i <= tubularSegs; i++) {
    const u = i / tubularSegs;
    curve.getPointAt(u, p);
    // Smooth organic taper from thick ridged root to sleek pointed tip
    const r = lerp(rBase, rTip, Math.pow(u, 0.85));
    const N = frames.normals[i];
    const B = frames.binormals[i];
    for (let j = 0; j <= radialSegs; j++) {
      const v = (j / radialSegs) * Math.PI * 2;
      const sin = Math.sin(v);
      const cos = -Math.cos(v);
      n.set(
        cos * N.x + sin * B.x,
        cos * N.y + sin * B.y,
        cos * N.z + sin * B.z
      ).normalize();
      positions.push(p.x + r * n.x, p.y + r * n.y, p.z + r * n.z);
      uvs.push(u, j / radialSegs);
    }
  }

  const stride = radialSegs + 1;
  for (let i = 0; i < tubularSegs; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const a = i * stride + j;
      const b = (i + 1) * stride + j;
      const c = (i + 1) * stride + (j + 1);
      const d = i * stride + (j + 1);
      indices.push(a, b, d, b, c, d);
    }
  }

  // Cap pointed tip
  const tipCenterIdx = positions.length / 3;
  curve.getPointAt(1, p);
  positions.push(p.x, p.y, p.z);
  uvs.push(1, 0.5);
  const lastBase = tubularSegs * stride;
  for (let j = 0; j < radialSegs; j++) {
    indices.push(tipCenterIdx, lastBase + j + 1, lastBase + j);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ==================== 1. SCULPTED VIETNAMESE WATER BUFFALO (TIP 4 GAG!) ====================

/**
 * Build a stylized, richly sculpted Cao Bằng Water Buffalo with sweeping curved horns,
 * big bright expressive eyes (+39% scale) with lighter socket rims, separate articulated 3D
 * upper eyelids, lower eyelids & eyebrows, nostril flare + twin steam snort puffs, and chewing jaw!
 * Local +Z = buffalo forward walking direction.
 */
function buildWaterBuffalo(THREE, mats, scale = 1.0, snortTex = null) {
  const g = new THREE.Group();

  // Heavy muscular barrel torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.43, 0.94, 14, 22), mats.buffaloSkin);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.94, 1.0, 1.10);
  torso.position.set(0, 1.02, 0);
  torso.castShadow = true;
  torso.receiveShadow = true;
  g.add(torso);

  // Broad hindquarters & pronounced muscular shoulder hump
  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.41, 18, 14), mats.buffaloSkin);
  rump.scale.set(0.96, 1.02, 1.04);
  rump.position.set(0, 1.04, -0.44);
  rump.castShadow = true;
  g.add(rump);

  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.36, 18, 14), mats.buffaloSkin);
  hump.scale.set(0.94, 1.08, 1.04);
  hump.position.set(0, 1.15, 0.28);
  hump.castShadow = true;
  g.add(hump);

  // Articulated Neck Pivot (positioned forward with clean anatomical clearance ahead of hump!)
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 1.14, 0.68);
  g.add(neckPivot);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.35, 0.58, 16), mats.buffaloSkin);
  neckMesh.rotation.x = Math.PI * 0.36;
  neckMesh.position.set(0, 0.05, 0.24);
  neckMesh.castShadow = true;
  neckPivot.add(neckMesh);

  // Dewlap fold under neck
  const dewlap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), mats.buffaloSkin);
  dewlap.scale.set(0.65, 1.25, 1.35);
  dewlap.position.set(0, -0.14, 0.26);
  neckPivot.add(dewlap);

  // Articulated Head Pivot at top of neck (extended forward so both horns clear hump completely during stare!)
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.17, 0.52);
  neckPivot.add(headPivot);

  // Sculpted tapered bovine cranium & broad brow
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.245, 20, 16), mats.buffaloSkin);
  cranium.scale.set(0.90, 0.84, 1.25);
  cranium.position.set(0, 0.02, 0.06);
  cranium.castShadow = true;
  headPivot.add(cranium);

  const browRidge = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.09, 0.16), mats.buffaloSkin);
  browRidge.position.set(0, 0.125, 0.05);
  headPivot.add(browRidge);

  // Broad upper muzzle & wet dark nose pad with articulated flaring nostrils (sleek top so BOTH eyes stay 100% unobstructed!)
  const upperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.14, 0.28), mats.buffaloSkin);
  upperSnout.position.set(0, -0.042, 0.28);
  upperSnout.castShadow = true;
  headPivot.add(upperSnout);

  const nosePad = new THREE.Mesh(new THREE.SphereGeometry(0.136, 16, 12), mats.buffaloMuzzle);
  nosePad.scale.set(1.08, 0.70, 0.65);
  nosePad.position.set(0, -0.048, 0.415);
  headPivot.add(nosePad);

  const nostrilPivots = [];
  for (const s of [-1, 1]) {
    const np = new THREE.Group();
    np.position.set(s * 0.064, -0.042, 0.486);
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), mats.darkVoid);
    nostril.scale.set(1.08, 0.85, 0.72);
    np.add(nostril);
    headPivot.add(np);
    nostrilPivots.push({ side: s, pivot: np });
  }

  // Sculpted Articulated Cheek Jowls (puff & vibrate visibly during Tip 4 "GỪ KHÓ CHỊU" growl!)
  const cheekPivots = [];
  for (const s of [-1, 1]) {
    const cp = new THREE.Group();
    cp.position.set(s * 0.116, -0.056, 0.285);
    const cheekMesh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 14, 10), mats.buffaloSkin);
    cheekMesh.scale.set(0.76, 0.88, 1.18);
    cheekMesh.castShadow = true;
    cp.add(cheekMesh);
    headPivot.add(cp);
    cheekPivots.push({ side: s, pivot: cp, baseX: s * 0.116, baseY: -0.056 });
  }

  // Twin Symmetric Soft Steam / Snort Streams (8 puffs/side = 16 total for sustained 1.70s "GỪ KHÓ CHỊU" & short snorts!)
  const snortPuffs = [];
  if (snortTex) {
    const puffGeo = new THREE.PlaneGeometry(0.16, 0.16);
    for (const side of [-1, 1]) {
      for (let k = 0; k < 8; k++) {
        const pMat = new THREE.MeshBasicMaterial({
          map: snortTex,
          color: k % 2 === 0 ? 0xf8fafc : 0xe4e8ee,
          transparent: true,
          opacity: 0,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const pm = new THREE.Mesh(puffGeo, pMat);
        pm.visible = false;
        headPivot.add(pm);
        snortPuffs.push({
          mesh: pm,
          mat: pMat,
          side,
          idx: k,
          delay: (k % 4) * 0.075,
          phaseOffset: (k + (side > 0 ? 0.5 : 0)) / 8,
          spreadX: side * (0.17 + (k % 4) * 0.052),
          spreadY: -0.052 - (k % 3) * 0.028 + (k % 2 === 0 ? 0.018 : -0.012),
          spreadZ: 0.14 + (k % 4) * 0.048,
        });
      }
    }
  }

  // Articulated Lower Jaw Pivot + Green Grass Sprig (chews calmly & shakes with follow-through!)
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.08, 0.14);
  headPivot.add(jawPivot);

  const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 0.28), mats.buffaloSkin);
  lowerJaw.position.set(0, -0.03, 0.14);
  jawPivot.add(lowerJaw);

  // Articulated 3D Compressed Mouth & Lower-Lip Scowl Rig ("miệng mím trễ xuống" for Tip 4 YOOOOO~ PON!)
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0, -0.030, 0.312);
  jawPivot.add(mouthGroup);

  const lowerLipPad = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.105, 8, 14), mats.buffaloLip);
  lowerLipPad.rotation.z = Math.PI / 2;
  lowerLipPad.scale.set(1.0, 0.66, 0.72);
  lowerLipPad.position.set(0, -0.022, -0.008);
  mouthGroup.add(lowerLipPad);

  const mouthCenter = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.072, 6, 10), mats.darkVoid);
  mouthCenter.rotation.z = Math.PI / 2;
  mouthCenter.position.set(0, 0.002, 0.020);
  mouthGroup.add(mouthCenter);

  const mouthCorners = [];
  for (const s of [-1, 1]) {
    const cornerPivot = new THREE.Group();
    cornerPivot.position.set(s * 0.038, 0.002, 0.017);
    const seam = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.044, 6, 10), mats.darkVoid);
    seam.rotation.z = Math.PI / 2;
    seam.rotation.y = -s * 0.55;
    seam.position.set(s * 0.022, 0, -0.011);
    cornerPivot.add(seam);

    const lipRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.038, 6, 10), mats.buffaloLip);
    lipRidge.rotation.z = Math.PI / 2;
    lipRidge.rotation.y = -s * 0.55;
    lipRidge.position.set(s * 0.020, -0.014, -0.015);
    cornerPivot.add(lipRidge);

    mouthGroup.add(cornerPivot);
    mouthCorners.push({ side: s, pivot: cornerPivot });
  }
  const mouthRig = { group: mouthGroup, center: mouthCenter, lowerLip: lowerLipPad, corners: mouthCorners };

  // Iconic green grass stalks sticking playfully out of the buffalo's chewing mouth!
  const grassGroup = new THREE.Group();
  grassGroup.position.set(0.08, -0.01, 0.27);
  jawPivot.add(grassGroup);
  for (const stalk of [
    { rx: 0.22, rz: -0.55, len: 0.30, ox: 0.05 },
    { rx: -0.18, rz: -0.88, len: 0.26, ox: 0.06 },
    { rx: 0.38, rz: -0.30, len: 0.22, ox: 0.03 },
    { rx: 0.08, rz: -1.10, len: 0.24, ox: 0.07 },
  ]) {
    const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, stalk.len, 6), mats.grassGreen);
    blade.position.set(stalk.ox, -0.02, 0.03);
    blade.rotation.set(stalk.rx, 0, stalk.rz);
    grassGroup.add(blade);
  }

  // BIG EXPRESSIVE COMEDIC EYES (+39% larger!), Lighter Eye-Socket Rims, Separate 3D Upper/Lower Lids & Eyebrows!
  const upperLids = [];
  const lowerLids = [];
  const eyebrows = [];
  for (const s of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    // Elevated forward-facing placement so BOTH big bright eyes are 100% visible facing straight into camera!
    eyeGrp.position.set(s * 0.148, 0.086, 0.228);
    eyeGrp.rotation.y = s * 0.07;
    headPivot.add(eyeGrp);

    // Lighter sculpted eye-socket rim brighter than dark charcoal hide so eyes pop immediately!
    const socketRim = new THREE.Mesh(new THREE.TorusGeometry(0.070, 0.017, 10, 22), mats.buffaloEyeRim);
    socketRim.scale.set(0.92, 0.98, 0.72);
    socketRim.position.set(0, 0, -0.004);
    eyeGrp.add(socketRim);

    // Big bright crisp white sclera (0.064 vs old 0.046 => +39% larger!)
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.064, 18, 14), mats.buffaloEyeWhite);
    sclera.scale.set(0.88, 0.96, 0.92);
    eyeGrp.add(sclera);

    // Dark expressive iris + glossy pupil + crisp catchlight sparkle (tucked inside r=0.073 lid shell -> ZERO poke-through!)
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), mats.buffaloIris);
    iris.scale.set(0.95, 0.95, 0.48);
    iris.position.set(0, -0.002, 0.044);
    eyeGrp.add(iris);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.024, 14, 10), mats.darkVoid);
    pupil.scale.set(0.95, 0.95, 0.45);
    pupil.position.set(0, -0.002, 0.052);
    eyeGrp.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 10, 8), mats.eyeSparkle);
    glint.position.set(s * -0.010, 0.008, 0.059);
    eyeGrp.add(glint);

    // Articulated 3D Upper Eyelid shell (r=0.073 clears glint cleanly -> ZERO poke-through when squinting!)
    const upperLidPivot = new THREE.Group();
    eyeGrp.add(upperLidPivot);
    const upperLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.073, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.50),
      mats.buffaloLid
    );
    upperLid.scale.set(0.92, 1.0, 1.02);
    upperLidPivot.add(upperLid);
    // Crisp dark horizontal lash rim along lower edge of upper eyelid for razor-sharp deadpan squint!
    const upperRim = new THREE.Mesh(new THREE.TorusGeometry(0.0725, 0.0055, 6, 20, Math.PI), mats.darkVoid);
    upperRim.rotation.x = Math.PI / 2;
    upperRim.scale.set(0.92, 1.02, 1.0);
    upperRim.position.set(0, -0.001, 0.002);
    upperLidPivot.add(upperRim);
    upperLids.push(upperLidPivot);

    // Articulated 3D Lower Eyelid shell (lifts gently upward to pinch lower edge of eye during slow squint!)
    const lowerLidPivot = new THREE.Group();
    eyeGrp.add(lowerLidPivot);
    const lowerLid = new THREE.Mesh(
      new THREE.SphereGeometry(0.0725, 18, 12, 0, Math.PI * 2, Math.PI * 0.50, Math.PI * 0.50),
      mats.buffaloLid
    );
    lowerLid.scale.set(0.92, 1.0, 1.01);
    lowerLidPivot.add(lowerLid);
    const lowerRim = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.0042, 6, 20, Math.PI), mats.darkVoid);
    lowerRim.rotation.x = Math.PI / 2;
    lowerRim.scale.set(0.92, 1.01, 1.0);
    lowerRim.position.set(0, 0.001, 0.002);
    lowerLidPivot.add(lowerRim);
    lowerLids.push(lowerLidPivot);

    // Articulated 3D Eyebrow ridge (forward z=0.296 clears upper eyelid dome 100% -> ZERO sink-in on PON! snap!)
    const browPivot = new THREE.Group();
    browPivot.position.set(s * 0.146, 0.168, 0.296);
    headPivot.add(browPivot);
    const browBar = new THREE.Mesh(new THREE.CapsuleGeometry(0.023, 0.118, 8, 12), mats.buffaloBrow);
    browBar.rotation.z = Math.PI / 2;
    browBar.scale.set(1.0, 1.0, 0.72);
    browPivot.add(browBar);
    eyebrows.push({ side: s, pivot: browPivot, baseY: 0.168 });
  }

  // Expressive Floppy Ears (perk straight up on freeze, jiggle on snap head-turn!)
  const earPivots = [];
  for (const s of [-1, 1]) {
    const ep = new THREE.Group();
    ep.position.set(s * 0.18, 0.035, -0.04);
    headPivot.add(ep);
    const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.155, 6, 10), mats.buffaloSkin);
    ear.rotation.z = s * Math.PI * 0.42;
    ear.scale.set(1.0, 1.0, 0.46);
    ear.position.set(s * 0.11, -0.02, -0.02);
    ep.add(ear);
    earPivots.push({ side: s, pivot: ep });
  }

  // ICONIC SWEEPING CURVED WATER-BUFFALO HORNS (mounted in hornPivot for crisp inertial follow-through jiggle!)
  const hornPivot = new THREE.Group();
  headPivot.add(hornPivot);
  for (const s of [-1, 1]) {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(s * 0.13, 0.11, 0.01),
      new THREE.Vector3(s * 0.38, 0.15, -0.02),
      new THREE.Vector3(s * 0.62, 0.31, -0.05),
      new THREE.Vector3(s * 0.61, 0.53, -0.02),
      new THREE.Vector3(s * 0.44, 0.68, 0.04),
    ]);
    const hornMesh = new THREE.Mesh(
      buildTaperedHornGeometry(THREE, hornCurve, 24, 12, 0.055, 0.004),
      mats.buffaloHorn
    );
    hornMesh.castShadow = true;
    hornPivot.add(hornMesh);
  }

  // Swishing Tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 1.05, -0.82);
  g.add(tailPivot);
  const tailShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.018, 0.62, 8), mats.buffaloSkin);
  tailShaft.position.set(0, -0.30, -0.06);
  tailShaft.rotation.x = 0.22;
  tailPivot.add(tailShaft);
  const tailTuft = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), mats.buffaloMuzzle);
  tailTuft.scale.set(0.8, 1.6, 0.8);
  tailTuft.position.set(0, -0.62, -0.14);
  tailPivot.add(tailTuft);

  // 4 Articulated Legs with Cloven Hooves
  const legPivots = [];
  const legCoords = [
    [-0.24, 0.78, 0.46],
    [0.24, 0.78, 0.46],
    [-0.24, 0.78, -0.46],
    [0.24, 0.78, -0.46],
  ];
  for (let i = 0; i < legCoords.length; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(...legCoords[i]);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.078, 0.42, 10), mats.buffaloSkin);
    upper.position.y = -0.21;
    upper.castShadow = true;
    pivot.add(upper);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.064, 0.34, 10), mats.buffaloSkin);
    lower.position.y = -0.57;
    lower.castShadow = true;
    pivot.add(lower);

    const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.080, 0.08, 10), mats.buffaloHoof);
    hoof.position.y = -0.74;
    pivot.add(hoof);

    g.add(pivot);
    legPivots.push(pivot);
  }

  g.scale.setScalar(scale);
  return {
    group: g,
    neckPivot,
    headPivot,
    hornPivot,
    jawPivot,
    mouthRig,
    grassGroup,
    nosePad,
    cheekPivots,
    nostrilPivots,
    snortPuffs,
    eyeLids: upperLids,
    upperLids,
    lowerLids,
    eyebrows,
    earPivots,
    tailPivot,
    legPivots,
  };
}

// ==================== 2. VIETNAMESE FARMER IN CONICAL NÓN LÁ (TIP 4 ✅) ====================

function buildVietnameseFarmer(THREE, mats) {
  const g = new THREE.Group();

  // Legs (articulated walk!)
  const legPivots = [];
  for (const s of [-1, 1]) {
    const lp = new THREE.Group();
    lp.position.set(0, 0.80, s * 0.105);
    const pant = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.056, 0.74, 12), mats.farmerPants);
    pant.position.y = -0.37;
    pant.castShadow = true;
    lp.add(pant);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.08, 0.095), mats.farmerBoot);
    boot.position.set(0.03, -0.76, 0);
    boot.castShadow = true;
    lp.add(boot);
    g.add(lp);
    legPivots.push(lp);
  }

  // Rural indigo-brown áo bà ba tunic torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.175, 0.42, 10, 18), mats.farmerShirt);
  torso.scale.set(0.86, 1.0, 1.15);
  torso.position.set(0, 1.06, 0);
  torso.castShadow = true;
  g.add(torso);

  // Subtle folded cloth sash around waist
  const sash = new THREE.Mesh(new THREE.CylinderGeometry(0.182, 0.185, 0.07, 16), mats.farmerPants);
  sash.scale.set(0.88, 1.0, 1.16);
  sash.position.set(0, 0.85, 0);
  g.add(sash);

  // Neck & Kind Smiling Head (+X faces forward)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.09, 12), mats.farmerSkin);
  neck.position.set(0, 1.41, 0);
  g.add(neck);

  const head = new THREE.Group();
  head.position.set(0.01, 1.53, 0);
  g.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.102, 18, 14), mats.farmerSkin);
  skull.scale.set(1.0, 1.08, 0.94);
  skull.castShadow = true;
  head.add(skull);

  // Warm friendly smiling eyes & grin
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), mats.darkVoid);
    eye.position.set(0.094, 0.014, s * 0.034);
    head.add(eye);
  }
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.088, -0.028, -0.026),
    new THREE.Vector3(0.098, -0.040, 0.0),
    new THREE.Vector3(0.088, -0.028, 0.026),
  ]);
  head.add(new THREE.Mesh(new THREE.TubeGeometry(smileCurve, 12, 0.004, 6, false), mats.darkVoid));

  // ICONIC CONICAL VIETNAMESE NÓN LÁ HAT (woven texture + crimson ribbon!)
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.285, 0.21, 28, 1, true), mats.nonLa);
  hat.position.set(-0.01, 0.115, 0);
  hat.rotation.z = 0.08; // Slight casual tilt back showing warm smiling face!
  hat.castShadow = true;
  head.add(hat);

  const hatRim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.008, 8, 28), mats.nonLaRim);
  hatRim.rotation.x = Math.PI / 2;
  hatRim.rotation.y = -0.08;
  hatRim.position.set(-0.018, 0.012, 0);
  head.add(hatRim);

  // Delicate crimson chin ribbon under jaw
  const ribbonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.01, 0.02, -0.105),
    new THREE.Vector3(0.03, -0.075, -0.06),
    new THREE.Vector3(0.045, -0.108, 0.0),
    new THREE.Vector3(0.03, -0.075, 0.06),
    new THREE.Vector3(-0.01, 0.02, 0.105),
  ]);
  head.add(new THREE.Mesh(new THREE.TubeGeometry(ribbonCurve, 18, 0.0045, 6, false), mats.ribbonRed));

  // Left Arm holding Slender Bamboo Herding Pole
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0, 1.32, -0.21);
  g.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.44, 8, 12), mats.farmerShirt);
  leftArm.position.set(0.08, -0.22, -0.02);
  leftArm.rotation.z = 0.35;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), mats.farmerSkin);
  leftHand.position.set(0.18, -0.44, -0.03);
  leftArmPivot.add(leftHand);

  const bambooPole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.015, 1.48, 8), mats.bambooPole);
  bambooPole.position.set(0.32, -0.24, -0.03);
  bambooPole.rotation.z = -0.42;
  bambooPole.castShadow = true;
  leftArmPivot.add(bambooPole);

  // Right Arm (waves warmly at Anh Nam in Tip 4 ✅!)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0, 1.32, 0.21);
  g.add(rightArmPivot);
  const rightUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.24, 8, 12), mats.farmerShirt);
  rightUpper.position.set(0, -0.14, 0.02);
  rightUpper.castShadow = true;
  rightArmPivot.add(rightUpper);

  const rightForePivot = new THREE.Group();
  rightForePivot.position.set(0, -0.28, 0.02);
  rightArmPivot.add(rightForePivot);
  const rightFore = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.22, 8, 12), mats.farmerShirt);
  rightFore.position.set(0, -0.12, 0);
  rightForePivot.add(rightFore);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), mats.farmerSkin);
  rightHand.position.set(0, -0.26, 0);
  rightForePivot.add(rightHand);

  return { group: g, head, legPivots, leftArmPivot, rightArmPivot, rightForePivot };
}

// ==================== 3. TWO PLAYFUL VILLAGE DOGS (GOLDEN + SMALLER SPOTTED, V3 TIP 4 ✅) ====================

/**
 * Build an expressive, friendly stylized Vietnamese Village Dog (`golden` chó vàng OR `spotted` chó đốm)
 * with articulated running/standing legs, happy wagging bushy tail, bouncy ears, colored collar + tag,
 * and cheerful panting smile + pink tongue (playful village dogs, zero aggression!).
 * Local +Z = forward facing direction. Paws rest strictly flush on y = 0.000!
 */
function buildVillageDog(THREE, mats, variant = 'golden', shadowTex = null) {
  const isSpotted = variant === 'spotted';
  const coatMat = isSpotted ? mats.dogSpotted : mats.dogGold;
  const trimMat = isSpotted ? mats.dogWhite : mats.dogCream;
  const pawMat = isSpotted ? mats.dogWhite : mats.dogCream;
  const legMat = isSpotted ? mats.dogWhite : mats.dogGold;
  const collarMat = isSpotted ? mats.dogCollarBlue : mats.dogCollarRed;
  const tagMat = isSpotted ? mats.chrome : mats.policeGold;

  const g = new THREE.Group();
  g.name = isSpotted ? 'spottedDog' : 'goldenDog';

  const dogShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 1.18),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  dogShadow.rotation.x = -Math.PI / 2;
  dogShadow.position.set(0, 0.005, 0.02);
  g.add(dogShadow);

  // --- Articulated Torso Group ---
  const bodyGroup = new THREE.Group();
  bodyGroup.position.set(0, 0.43, 0);
  g.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.158, 0.40, 12, 20), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.scale.set(0.92, 1.0, 1.06);
  torso.castShadow = true;
  torso.receiveShadow = true;
  bodyGroup.add(torso);

  const belly = new THREE.Mesh(new THREE.CapsuleGeometry(0.112, 0.28, 10, 14), trimMat);
  belly.rotation.x = Math.PI / 2;
  belly.position.set(0, -0.062, 0.01);
  bodyGroup.add(belly);

  const chestRuff = new THREE.Mesh(new THREE.SphereGeometry(0.166, 18, 14), trimMat);
  chestRuff.scale.set(0.94, 1.04, 0.86);
  chestRuff.position.set(0, 0.012, 0.252);
  chestRuff.castShadow = true;
  bodyGroup.add(chestRuff);

  const rump = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 14), coatMat);
  rump.scale.set(0.96, 1.0, 1.02);
  rump.position.set(0, -0.005, -0.22);
  rump.castShadow = true;
  bodyGroup.add(rump);

  // Bold 3D saddle patch on spotted dog's back so the black-and-white pattern reads vividly from high rear angle!
  if (isSpotted) {
    const saddleSpot = new THREE.Mesh(new THREE.SphereGeometry(0.142, 14, 12), mats.dogPatchDark);
    saddleSpot.scale.set(0.98, 0.62, 1.24);
    saddleSpot.position.set(0.02, 0.088, -0.03);
    bodyGroup.add(saddleSpot);

    const hipSpot = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), mats.dogPatchDark);
    hipSpot.scale.set(0.92, 0.84, 0.94);
    hipSpot.position.set(-0.048, 0.045, -0.23);
    bodyGroup.add(hipSpot);
  }

  // --- Fluffy Curled Wagging Tail ---
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.075, -0.33);
  bodyGroup.add(tailPivot);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.0, 0.0),
    new THREE.Vector3(0, 0.09, -0.14),
    new THREE.Vector3(0, 0.24, -0.18),
    new THREE.Vector3(0, 0.34, -0.10),
  ]);
  const tailMesh = new THREE.Mesh(
    buildTaperedHornGeometry(THREE, tailCurve, 16, 10, 0.048, 0.018),
    isSpotted ? mats.dogPatchDark : mats.dogGold
  );
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);

  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), trimMat);
  tailTip.position.set(0, 0.34, -0.10);
  tailPivot.add(tailTip);

  // --- Neck, Colored Collar + Tag & Expressive Head ---
  const neckPivot = new THREE.Group();
  neckPivot.position.set(0, 0.09, 0.25);
  bodyGroup.add(neckPivot);

  const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.102, 0.132, 0.20, 14), isSpotted ? mats.dogWhite : mats.dogGold);
  neckMesh.position.set(0, 0.08, 0.04);
  neckMesh.rotation.x = 0.28;
  neckMesh.castShadow = true;
  neckPivot.add(neckMesh);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.118, 0.020, 10, 22), collarMat);
  collar.rotation.x = Math.PI / 2 + 0.32;
  collar.position.set(0, 0.068, 0.045);
  neckPivot.add(collar);

  const collarTag = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 14), tagMat);
  collarTag.rotation.x = Math.PI / 2;
  collarTag.position.set(0, 0.008, 0.168);
  neckPivot.add(collarTag);

  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.21, 0.09);
  neckPivot.add(headPivot);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.135, 20, 16), isSpotted ? mats.dogWhite : mats.dogGold);
  skull.scale.set(0.96, 0.96, 1.06);
  skull.castShadow = true;
  headPivot.add(skull);

  // Cute asymmetric dark puppy eye-patch on spotted Dog #2!
  if (isSpotted) {
    const eyePatch = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), mats.dogPatchDark);
    eyePatch.scale.set(0.88, 0.92, 0.72);
    eyePatch.position.set(-0.068, 0.042, 0.088);
    headPivot.add(eyePatch);
  }

  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), trimMat);
    cheek.scale.set(0.9, 0.85, 0.95);
    cheek.position.set(s * 0.075, -0.028, 0.065);
    headPivot.add(cheek);
  }

  const upperSnout = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.11, 10, 14), trimMat);
  upperSnout.rotation.x = Math.PI / 2;
  upperSnout.scale.set(1.08, 1.0, 0.86);
  upperSnout.position.set(0, -0.018, 0.155);
  upperSnout.castShadow = true;
  headPivot.add(upperSnout);

  const snoutBridge = new THREE.Mesh(new THREE.BoxGeometry(0.078, 0.048, 0.12), isSpotted ? mats.dogWhite : mats.dogGold);
  snoutBridge.position.set(0, 0.014, 0.135);
  snoutBridge.rotation.x = 0.14;
  headPivot.add(snoutBridge);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), mats.dogNose);
  nose.scale.set(1.15, 0.84, 0.88);
  nose.position.set(0, 0.004, 0.232);
  headPivot.add(nose);

  // Articulated Lower Jaw + Happy Playful Pink Tongue (friendly smile, zero aggression!)
  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, -0.055, 0.075);
  headPivot.add(jawPivot);

  const lowerJaw = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.095, 8, 12), trimMat);
  lowerJaw.rotation.x = Math.PI / 2;
  lowerJaw.scale.set(1.0, 1.0, 0.72);
  lowerJaw.position.set(0, -0.012, 0.072);
  jawPivot.add(lowerJaw);

  const tongue = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.058, 8, 10), mats.dogTongue);
  tongue.rotation.x = Math.PI * 0.68;
  tongue.scale.set(1.15, 1.0, 0.42);
  tongue.position.set(0, -0.015, 0.120);
  jawPivot.add(tongue);

  // Expressive Friendly Dog Eyes + Cute Eyebrow Dots
  for (const s of [-1, 1]) {
    const eyeGrp = new THREE.Group();
    eyeGrp.position.set(s * 0.068, 0.042, 0.108);
    eyeGrp.rotation.y = s * 0.32;
    headPivot.add(eyeGrp);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 10), mats.eyeWhite);
    sclera.scale.set(0.86, 1.0, 0.74);
    eyeGrp.add(sclera);

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.021, 12, 10), mats.dogEye);
    pupil.position.set(0, 0, 0.012);
    eyeGrp.add(pupil);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.008, 8, 8), mats.eyeSparkle);
    glint.position.set(s * -0.006, 0.007, 0.029);
    eyeGrp.add(glint);

    const browDot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), trimMat);
    browDot.scale.set(1.25, 0.72, 0.6);
    browDot.position.set(s * 0.062, 0.084, 0.098);
    headPivot.add(browDot);
  }

  // Expressive Semi-Perked Triangle Ears (asymmetric dark+white ears on spotted puppy!)
  const earPivots = [];
  for (const s of [-1, 1]) {
    const ep = new THREE.Group();
    ep.position.set(s * 0.095, 0.098, -0.01);
    headPivot.add(ep);

    const earMat = isSpotted ? (s < 0 ? mats.dogPatchDark : mats.dogWhite) : mats.dogEar;
    const earCone = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.145, 10), earMat);
    earCone.scale.set(1.0, 1.0, 0.48);
    earCone.position.set(s * 0.025, 0.052, 0.015);
    earCone.rotation.z = s * -0.46;
    earCone.rotation.x = 0.22;
    earCone.castShadow = true;
    ep.add(earCone);
    earPivots.push({ side: s, pivot: ep });
  }

  // --- 4 Articulated 2-Segment Legs with Smooth Rounded Joints (paws flush on y = 0.000!) ---
  function makeDogLeg(isFront, side) {
    const hipPivot = new THREE.Group();
    hipPivot.position.set(side * 0.108, isFront ? 0.42 : 0.41, isFront ? 0.19 : -0.21);
    g.add(hipPivot);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(isFront ? 0.050 : 0.060, 10, 8), legMat);
    hipCap.castShadow = true;
    hipPivot.add(hipCap);

    const upperLen = 0.21;
    const upper = new THREE.Mesh(
      new THREE.CylinderGeometry(isFront ? 0.048 : 0.058, 0.036, upperLen, 10),
      legMat
    );
    upper.position.y = -upperLen * 0.5;
    upper.castShadow = true;
    hipPivot.add(upper);

    const kneePivot = new THREE.Group();
    kneePivot.position.y = -upperLen;
    hipPivot.add(kneePivot);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), legMat);
    kneeCap.castShadow = true;
    kneePivot.add(kneeCap);

    const lowerLen = isFront ? 0.175 : 0.165;
    const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, lowerLen, 10), legMat);
    lower.position.y = -lowerLen * 0.5;
    lower.castShadow = true;
    kneePivot.add(lower);

    // Paw bottom reaches local y = -lowerLen - 0.035 => 0.42 - 0.21 - 0.175 - 0.035 = 0.000!
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), pawMat);
    paw.scale.set(1.05, 0.58, 1.38);
    paw.position.set(0, -lowerLen - 0.014, 0.022);
    paw.castShadow = true;
    kneePivot.add(paw);

    return { hipPivot, kneePivot, side, isFront };
  }

  const legs = {
    fl: makeDogLeg(true, -1),
    fr: makeDogLeg(true, 1),
    bl: makeDogLeg(false, -1),
    br: makeDogLeg(false, 1),
  };

  return {
    group: g,
    bodyGroup,
    neckPivot,
    headPivot,
    jawPivot,
    tongue,
    tailPivot,
    earPivots,
    legs,
    dogShadow,
  };
}

// ==================== 4. IMPOSING VIETNAMESE ONCOMING CARGO TRUCK (TIP 3 💥 & ✅) ====================

/**
 * Build a bold blue/white Vietnamese mountain-pass cab-over cargo truck.
 * Front nose faces -X (approaching directly toward Anh Nam along the road!).
 */
function buildCargoTruck(THREE, mats, flareMat) {
  const g = new THREE.Group();

  // --- Cab-over front cabin (Blue metallic, front at x = -2.45) ---
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.98, 2.08), mats.truckBlue);
  cabBody.position.set(-1.55, 1.56, 0);
  cabBody.castShadow = true;
  cabBody.receiveShadow = true;
  g.add(cabBody);

  // Subtle aerodynamic roof fairing
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.24, 1.94), mats.truckWhite);
  cabRoof.position.set(-1.45, 2.66, 0);
  cabRoof.castShadow = true;
  g.add(cabRoof);

  // Amber roof clearance marker lights
  for (const lz of [-0.62, 0, 0.62]) {
    const marker = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.16), mats.truckAmber);
    marker.position.set(-2.22, 2.68, lz);
    g.add(marker);
  }

  // Wide wraparound dark tinted windshield
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 1.88), mats.truckGlass);
  windshield.position.set(-2.43, 1.98, 0);
  windshield.rotation.z = -0.08;
  g.add(windshield);

  // Twin windshield wipers
  for (const wz of [-0.38, 0.34]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.025, 0.56), mats.darkMetal);
    wiper.position.set(-2.47, 1.66, wz);
    wiper.rotation.x = 0.22;
    g.add(wiper);
  }

  // Side cab windows
  for (const s of [-1, 1]) {
    const sideWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.05), mats.truckGlass);
    sideWin.position.set(-1.68, 1.96, s * 1.04);
    g.add(sideWin);

    // Tall vertical side mirrors
    const mStalk = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.55, 8), mats.darkMetal);
    mStalk.position.set(-2.28, 1.98, s * 1.18);
    g.add(mStalk);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.18), mats.darkMetal);
    mirror.position.set(-2.28, 2.02, s * 1.24);
    g.add(mirror);
  }

  // Bold Chrome Horizontal Grille (fills screen impressively in Tip 3 💥!)
  const grilleRecess = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.46, 1.38), mats.darkMetal);
  grilleRecess.position.set(-2.43, 1.18, 0);
  g.add(grilleRecess);

  for (let i = 0; i < 4; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 1.30), mats.chrome);
    slat.position.set(-2.47, 1.02 + i * 0.105, 0);
    g.add(slat);
  }

  // Red & white safety striped steel front bumper + yellow Vietnamese commercial plate!
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 2.16), mats.truckBumper);
  bumper.position.set(-2.44, 0.68, 0);
  bumper.castShadow = true;
  g.add(bumper);

  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.16), mats.truckPlate);
  plate.rotation.y = -Math.PI / 2;
  plate.position.set(-2.57, 0.68, 0);
  g.add(plate);

  // Bright Dual Headlights + Additive Flare Planes
  const headlightFlares = [];
  for (const lz of [-0.78, 0.78]) {
    const hlBox = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.34), mats.truckHeadlight);
    hlBox.position.set(-2.45, 1.06, lz);
    g.add(hlBox);

    const flare = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.6), flareMat);
    flare.rotation.y = -Math.PI / 2;
    flare.position.set(-2.56, 1.06, lz);
    g.add(flare);
    headlightFlares.push(flare);
  }

  // --- Corrugated Steel & Tarp Cargo Box ---
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.28, 1.72), mats.darkMetal);
  chassis.position.set(0.65, 0.72, 0);
  g.add(chassis);

  const cargoBox = new THREE.Mesh(new THREE.BoxGeometry(4.25, 2.05, 2.18), mats.truckWhite);
  cargoBox.position.set(1.52, 1.92, 0);
  cargoBox.castShadow = true;
  cargoBox.receiveShadow = true;
  g.add(cargoBox);

  // Corrugated vertical steel side ribs + green canvas roof cap
  const cargoTop = new THREE.Mesh(new THREE.BoxGeometry(4.28, 0.32, 2.20), mats.truckTarp);
  cargoTop.position.set(1.52, 3.06, 0);
  cargoTop.castShadow = true;
  g.add(cargoTop);

  for (let r = 0; r < 9; r++) {
    const rx = -0.35 + r * 0.46;
    for (const s of [-1, 1]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.92, 0.04), mats.truckRib);
      rib.position.set(rx, 1.92, s * 1.10);
      g.add(rib);
    }
  }

  // Rear tailgate cargo double-doors, lock bars, red taillights & rear plate (Tip 9 Shot 2 overtaking view!)
  const rearSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.98, 0.03), mats.darkMetal);
  rearSeam.position.set(3.65, 1.92, 0);
  g.add(rearSeam);
  for (const lz of [-0.14, 0.14]) {
    const lockBar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.88, 8), mats.chrome);
    lockBar.position.set(3.67, 1.92, lz);
    g.add(lockBar);
  }

  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.24, 2.12), mats.truckBumper);
  rearBumper.position.set(3.64, 0.68, 0);
  g.add(rearBumper);

  const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.16), mats.truckPlate);
  rearPlate.rotation.y = Math.PI / 2;
  rearPlate.position.set(3.75, 0.68, 0);
  g.add(rearPlate);

  for (const lz of [-0.76, 0.76]) {
    const tailLamp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.26), mats.truckTaillight);
    tailLamp.position.set(3.66, 0.94, lz);
    g.add(tailLamp);
    const rearAmber = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.14), mats.truckAmber);
    rearAmber.position.set(3.66, 0.94, lz + Math.sign(lz) * 0.22);
    g.add(rearAmber);
  }

  // --- 4 Wheel Assemblies (Single front, heavy dual rear) ---
  const wheels = [];
  const wheelGeo = new THREE.CylinderGeometry(0.46, 0.46, 0.28, 22);
  wheelGeo.rotateX(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.30, 14);
  rimGeo.rotateX(Math.PI / 2);

  for (const wx of [-1.42, 2.15]) {
    for (const s of [-1, 1]) {
      const wGrp = new THREE.Group();
      wGrp.position.set(wx, 0.46, s * 0.96);
      const tire = new THREE.Mesh(wheelGeo, mats.tire);
      tire.castShadow = true;
      wGrp.add(tire);
      wGrp.add(new THREE.Mesh(rimGeo, mats.chrome));
      if (wx > 0) {
        // Dual rear tire inner wheel
        const innerTire = new THREE.Mesh(wheelGeo, mats.tire);
        innerTire.position.z = -s * 0.26;
        wGrp.add(innerTire);
      }
      g.add(wGrp);
      wheels.push(wGrp);
    }
  }

  // Optional Air-Horn Red Shockwave Rings blasting from front grille in Tip 3 💥!
  const hornRings = [];
  const truckHornGroup = new THREE.Group();
  truckHornGroup.visible = false;
  g.add(truckHornGroup);
  for (let i = 0; i < 3; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0xff4030,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 10, 32), rMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(-2.65, 1.35, 0);
    truckHornGroup.add(ring);
    hornRings.push({ mesh: ring, mat: rMat, index: i });
  }

  return { group: g, wheels, headlightFlares, truckHornGroup, hornRings };
}

// ==================== 5. VIETNAMESE TRAFFIC POLICE OFFICER & BREATHALYZER (TIP 9 ③) ====================

function buildTrafficPoliceOfficer(THREE, mats) {
  const g = new THREE.Group();

  // Legs (Mustard-khaki CSGT trousers + dark polish boots)
  for (const s of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.064, 0.80, 12), mats.policeKhaki);
    leg.position.set(0, 0.44, s * 0.115);
    leg.castShadow = true;
    g.add(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.10), mats.darkMetal);
    boot.position.set(0.03, 0.045, s * 0.115);
    boot.castShadow = true;
    g.add(boot);
  }

  // Uniform Torso + Dark Leather Belt + Hi-Vis Neon Reflective Traffic Vest!
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.185, 0.44, 10, 18), mats.policeKhaki);
  torso.scale.set(0.86, 1.0, 1.15);
  torso.position.set(0, 1.10, 0);
  torso.castShadow = true;
  g.add(torso);

  // Hi-vis lime-yellow traffic vest with silver reflective chest bands
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.194, 0.190, 0.42, 18), mats.policeVest);
  vest.scale.set(0.88, 1.0, 1.18);
  vest.position.set(0, 1.12, 0);
  g.add(vest);

  for (const sy of [1.02, 1.20]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.200, 0.200, 0.042, 18), mats.reflectiveSilver);
    band.scale.set(0.88, 1.0, 1.18);
    band.position.set(0, sy, 0);
    g.add(band);
  }

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.195, 0.065, 16), mats.darkMetal);
  belt.scale.set(0.88, 1.0, 1.16);
  belt.position.set(0, 0.86, 0);
  g.add(belt);

  // Red CSGT collar tabs
  for (const s of [-1, 1]) {
    const tab = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.024, 0.035), mats.policeRed);
    tab.position.set(0.095, 1.38, s * 0.068);
    g.add(tab);
  }

  // Head + Peaked Khaki CSGT Officer Cap with Red Band & Gold Star!
  const head = new THREE.Group();
  head.position.set(0.01, 1.56, 0);
  g.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.104, 18, 14), mats.farmerSkin);
  skull.scale.set(1.0, 1.08, 0.94);
  skull.castShadow = true;
  head.add(skull);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), mats.darkVoid);
    eye.position.set(0.096, 0.016, s * 0.034);
    head.add(eye);
  }
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.008, 0.040), mats.darkVoid);
  mouth.position.set(0.098, -0.032, 0);
  head.add(mouth);

  // Peaked CSGT Cap
  const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.106, 0.088, 20), mats.policeKhaki);
  capCrown.position.set(0, 0.105, 0);
  capCrown.rotation.z = 0.06;
  capCrown.castShadow = true;
  head.add(capCrown);

  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.028, 20), mats.policeRed);
  capBand.position.set(0, 0.062, 0);
  head.add(capBand);

  const capVisor = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.122, 0.012, 18, 1, false, -Math.PI * 0.35, Math.PI * 0.70), mats.darkMetal);
  capVisor.rotation.y = Math.PI / 2;
  capVisor.rotation.z = -0.18;
  capVisor.position.set(0.048, 0.048, 0);
  head.add(capVisor);

  const capStar = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.010, 12), mats.policeGold);
  capStar.rotation.z = Math.PI / 2;
  capStar.position.set(0.110, 0.095, 0);
  head.add(capStar);

  // Left Arm holding Red/White Striped Traffic Baton
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(0, 1.34, -0.22);
  g.add(leftArmPivot);
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.050, 0.42, 8, 12), mats.policeKhaki);
  leftArm.position.set(0.12, -0.18, -0.02);
  leftArm.rotation.z = 0.52;
  leftArmPivot.add(leftArm);

  const baton = new THREE.Group();
  baton.position.set(0.28, -0.30, -0.02);
  baton.rotation.z = -0.65;
  leftArmPivot.add(baton);
  for (let b = 0; b < 5; b++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.08, 10),
      b % 2 === 0 ? mats.policeRed : mats.truckWhite
    );
    seg.position.y = b * 0.08;
    baton.add(seg);
  }

  // Right Arm (raises forward presenting breathalyzer!)
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0, 1.34, 0.22);
  g.add(rightArmPivot);
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.050, 0.44, 8, 12), mats.policeKhaki);
  rightArm.position.set(0.22, -0.06, 0.0);
  rightArm.rotation.z = 1.25;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);
  const rightHand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 8), mats.farmerSkin);
  rightHand.position.set(0.45, -0.10, 0.0);
  rightArmPivot.add(rightHand);

  return { group: g, head, leftArmPivot, rightArmPivot };
}

/**
 * Build Hero Close-Up Digital Police Breathalyzer with glowing `0.00` LCD CanvasTexture!
 * Screen faces -X (toward rider / close-up camera at default rotY = 0).
 */
function buildDigitalBreathalyzer(THREE, mats) {
  const g = new THREE.Group();
  const screenRenderer = createBreathalyzerScreenRenderer(THREE);

  // Sculpted rugged beveled matte-charcoal ergonomic body (clean rounded profile in macro close-up!)
  const bShape = new THREE.Shape();
  const bw = 0.046, bh = 0.100, br = 0.014;
  bShape.moveTo(-bw + br, -bh);
  bShape.lineTo(bw - br, -bh);
  bShape.quadraticCurveTo(bw, -bh, bw, -bh + br);
  bShape.lineTo(bw, bh - br);
  bShape.quadraticCurveTo(bw, bh, bw - br, bh);
  bShape.lineTo(-bw + br, bh);
  bShape.quadraticCurveTo(-bw, bh, -bw, bh - br);
  bShape.lineTo(-bw, -bh + br);
  bShape.quadraticCurveTo(-bw, -bh, -bw + br, -bh);
  const bGeo = new THREE.ExtrudeGeometry(bShape, {
    depth: 0.034,
    bevelEnabled: true,
    bevelThickness: 0.005,
    bevelSize: 0.004,
    bevelSegments: 3,
  });
  bGeo.rotateY(Math.PI / 2);
  bGeo.translate(-0.017, 0, 0);
  const body = new THREE.Mesh(bGeo, mats.breathBody);
  body.castShadow = true;
  g.add(body);

  // Protective side rubber bumpers
  for (const s of [-1, 1]) {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.145, 0.014), mats.tire);
    grip.position.set(0, -0.012, s * 0.048);
    g.add(grip);
  }

  // Translucent disposable white blow mouthpiece tube at top!
  const nozzleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.020, 0.022, 14), mats.chrome);
  nozzleBase.position.set(0, 0.112, 0.022);
  g.add(nozzleBase);

  const mouthpiece = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.078, 14), mats.mouthpieceWhite);
  mouthpiece.position.set(0, 0.155, 0.022);
  g.add(mouthpiece);

  // Glowing emerald PASS LED indicator dome
  const passLedMat = new THREE.MeshStandardMaterial({
    color: 0x22ff88,
    emissive: 0x16ff7a,
    emissiveIntensity: 2.8,
    roughness: 0.2,
  });
  const passLed = new THREE.Mesh(new THREE.SphereGeometry(0.009, 12, 10), passLedMat);
  passLed.position.set(-0.022, 0.082, -0.026);
  g.add(passLed);

  // Tactile buttons below LCD
  for (const bz of [-0.022, 0, 0.022]) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.008, 12), mats.chrome);
    btn.rotation.z = Math.PI / 2;
    btn.position.set(-0.022, -0.068, bz);
    g.add(btn);
  }

  // Large Bright Emissive LCD Screen facing -X (`0.00 mg/L`)!
  const lcdMat = new THREE.MeshStandardMaterial({
    map: screenRenderer.texture,
    emissiveMap: screenRenderer.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 1.05,
    roughness: 0.15,
    metalness: 0.05,
  });
  const lcdGeo = new THREE.PlaneGeometry(0.084, 0.056);
  lcdGeo.rotateY(-Math.PI / 2);
  const lcdMesh = new THREE.Mesh(lcdGeo, lcdMat);
  lcdMesh.position.set(-0.0222, 0.018, 0);
  g.add(lcdMesh);

  return { group: g, screenRenderer, passLedMat, lcdMat };
}

// ==================== MAIN FACTORY ====================

export function createActorsAndFX(THREE) {
  const root = new THREE.Group();
  root.name = 'actorsAndFXRoot';

  // Shared bike-relative FX sub-group (auto-tracked to bikePos / bikeLaneZ!)
  const bikeFXGroup = new THREE.Group();
  bikeFXGroup.name = 'bikeFXGroup';
  bikeFXGroup.position.set(0, 0, RIGHT_LANE_Z);
  root.add(bikeFXGroup);

  // ==================== SHARED MATERIALS ====================
  const flareTex = createStarFlareTexture(THREE);
  const smokeLightTex = createSoftPuffTexture(THREE, 238, 242, 246);
  const smokeDarkTex = createSoftPuffTexture(THREE, 48, 52, 60);
  const sprayTex = createSoftPuffTexture(THREE, 212, 232, 248);

  const mats = {
    buffaloSkin: new THREE.MeshStandardMaterial({ color: 0x333842, roughness: 0.68, metalness: 0.08 }),
    buffaloEyeRim: new THREE.MeshStandardMaterial({
      color: 0x67707d,
      emissive: 0x1a1e24,
      emissiveIntensity: 0.22,
      roughness: 0.58,
      metalness: 0.06,
    }),
    buffaloLid: new THREE.MeshStandardMaterial({ color: 0x525a66, roughness: 0.56, metalness: 0.08 }),
    buffaloBrow: new THREE.MeshStandardMaterial({
      color: 0x5e6775,
      emissive: 0x161a20,
      emissiveIntensity: 0.20,
      roughness: 0.55,
    }),
    buffaloEyeWhite: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0x768292,
      emissiveIntensity: 0.42,
      roughness: 0.14,
    }),
    buffaloIris: new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 0.24 }),
    buffaloMuzzle: new THREE.MeshStandardMaterial({ color: 0x1a1d22, roughness: 0.38, metalness: 0.14 }),
    buffaloLip: new THREE.MeshStandardMaterial({
      color: 0x3f4652,
      emissive: 0x0d1016,
      emissiveIntensity: 0.16,
      roughness: 0.54,
      metalness: 0.06,
    }),
    buffaloHorn: new THREE.MeshStandardMaterial({ color: 0x695e52, roughness: 0.44, metalness: 0.14 }),
    buffaloHornTip: new THREE.MeshStandardMaterial({ color: 0x332c26, roughness: 0.34, metalness: 0.18 }),
    buffaloHoof: new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.85 }),
    grassGreen: new THREE.MeshStandardMaterial({
      color: 0x6ec936,
      emissive: 0x1e4a0c,
      emissiveIntensity: 0.22,
      roughness: 0.68,
    }),
    eyeWhite: new THREE.MeshStandardMaterial({
      color: 0xfbfdff,
      emissive: 0x333c48,
      emissiveIntensity: 0.18,
      roughness: 0.18,
    }),
    eyeSparkle: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    darkVoid: new THREE.MeshStandardMaterial({ color: 0x0c0f14, roughness: 0.3 }),

    farmerSkin: new THREE.MeshStandardMaterial({ color: 0xd8a37c, roughness: 0.62 }),
    farmerShirt: new THREE.MeshStandardMaterial({ color: 0x3b4d63, roughness: 0.84 }),
    farmerPants: new THREE.MeshStandardMaterial({ color: 0x242933, roughness: 0.86 }),
    farmerBoot: new THREE.MeshStandardMaterial({ color: 0x2b241d, roughness: 0.78 }),
    nonLa: new THREE.MeshStandardMaterial({
      map: createNonLaTexture(THREE),
      roughness: 0.82,
      side: THREE.DoubleSide,
    }),
    nonLaRim: new THREE.MeshStandardMaterial({ color: 0x9b7e48, roughness: 0.75 }),
    ribbonRed: new THREE.MeshStandardMaterial({ color: 0xc92a35, roughness: 0.58 }),
    bambooPole: new THREE.MeshStandardMaterial({ color: 0xa69454, roughness: 0.68 }),

    // Two Distinct Playful Village Dogs: Golden (Chó vàng) & Smaller Spotted (Chó đốm) — V3 Tip 4!
    dogGold: new THREE.MeshStandardMaterial({
      color: 0xdca042,
      emissive: 0x3b2205,
      emissiveIntensity: 0.14,
      roughness: 0.74,
      metalness: 0.03,
    }),
    dogEar: new THREE.MeshStandardMaterial({ color: 0xc4862e, roughness: 0.78 }),
    dogCream: new THREE.MeshStandardMaterial({ color: 0xf4d8a2, roughness: 0.76 }),
    dogWhite: new THREE.MeshStandardMaterial({
      color: 0xf6f3ec,
      emissive: 0x262420,
      emissiveIntensity: 0.10,
      roughness: 0.72,
    }),
    dogSpotted: new THREE.MeshStandardMaterial({
      map: createSpottedDogTexture(THREE),
      emissive: 0x1a1815,
      emissiveIntensity: 0.08,
      roughness: 0.72,
    }),
    dogPatchDark: new THREE.MeshStandardMaterial({ color: 0x241e1a, roughness: 0.72 }),
    dogNose: new THREE.MeshStandardMaterial({ color: 0x1c1714, roughness: 0.28, metalness: 0.14 }),
    dogEye: new THREE.MeshStandardMaterial({ color: 0x1a110b, roughness: 0.16 }),
    dogTongue: new THREE.MeshStandardMaterial({ color: 0xe86b78, roughness: 0.42 }),
    dogCollarRed: new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.44 }),
    dogCollarBlue: new THREE.MeshStandardMaterial({ color: 0x1b8ce0, roughness: 0.42 }),

    truckBlue: new THREE.MeshPhysicalMaterial({
      color: 0x1a539c,
      roughness: 0.30,
      metalness: 0.28,
      clearcoat: 0.82,
      clearcoatRoughness: 0.16,
    }),
    truckWhite: new THREE.MeshStandardMaterial({ color: 0xdde3ea, roughness: 0.54, metalness: 0.14 }),
    truckRib: new THREE.MeshStandardMaterial({ color: 0xb9c3ce, roughness: 0.46, metalness: 0.28 }),
    truckTarp: new THREE.MeshStandardMaterial({ color: 0x2f4d3b, roughness: 0.84 }),
    truckGlass: new THREE.MeshPhysicalMaterial({
      color: 0x162436,
      roughness: 0.08,
      metalness: 0.45,
      clearcoat: 1.0,
    }),
    truckBumper: new THREE.MeshStandardMaterial({
      map: createTruckStripedBumperTexture(THREE),
      roughness: 0.45,
      metalness: 0.25,
    }),
    truckPlate: new THREE.MeshStandardMaterial({
      map: createTruckPlateTexture(THREE, '11C-048.29'),
      roughness: 0.35,
    }),
    truckHeadlight: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff0cc,
      emissiveIntensity: 2.2,
      roughness: 0.12,
    }),
    truckAmber: new THREE.MeshStandardMaterial({
      color: 0xffaa18,
      emissive: 0xff8800,
      emissiveIntensity: 1.4,
      roughness: 0.25,
    }),
    truckTaillight: new THREE.MeshStandardMaterial({
      color: 0xcc1820,
      emissive: 0xff1e28,
      emissiveIntensity: 1.8,
      roughness: 0.22,
    }),
    mudClod: new THREE.MeshStandardMaterial({ color: 0x5c3e24, roughness: 0.92 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.90, roughness: 0.22 }),
    darkMetal: new THREE.MeshStandardMaterial({ color: 0x1f242c, metalness: 0.55, roughness: 0.48 }),
    tire: new THREE.MeshStandardMaterial({ color: 0x15181e, roughness: 0.92 }),

    policeKhaki: new THREE.MeshStandardMaterial({ color: 0xd4a442, roughness: 0.72 }),
    policeVest: new THREE.MeshStandardMaterial({
      color: 0xcbe822,
      emissive: 0x5c7508,
      emissiveIntensity: 0.28,
      roughness: 0.48,
    }),
    reflectiveSilver: new THREE.MeshStandardMaterial({
      color: 0xe6edf5,
      emissive: 0x8ea4bc,
      emissiveIntensity: 0.35,
      metalness: 0.72,
      roughness: 0.24,
    }),
    policeRed: new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45 }),
    policeGold: new THREE.MeshStandardMaterial({ color: 0xf4c430, metalness: 0.82, roughness: 0.26 }),

    breathBody: new THREE.MeshStandardMaterial({ color: 0x202733, roughness: 0.42, metalness: 0.32 }),
    mouthpieceWhite: new THREE.MeshPhysicalMaterial({
      color: 0xf0f4f8,
      roughness: 0.22,
      transparent: true,
      opacity: 0.82,
    }),
  };

  // ==================== BUILD CO-ACTORS ====================

  // 1. Water Buffalo Herd (3 sculpted buffaloes)
  const buffaloesGroup = new THREE.Group();
  buffaloesGroup.visible = false;
  root.add(buffaloesGroup);

  const buffaloHerd = [
    buildWaterBuffalo(THREE, mats, 1.08, smokeLightTex), // Lead hero buffalo (snap head-turn, slow squint, snort!)
    buildWaterBuffalo(THREE, mats, 0.96, null),          // Mid herd companion
    buildWaterBuffalo(THREE, mats, 0.82, null),          // Smaller trailing buffalo
  ];
  for (const b of buffaloHerd) buffaloesGroup.add(b.group);

  // 2. Vietnamese Farmer in Nón Lá
  const farmerRig = buildVietnameseFarmer(THREE, mats);
  farmerRig.group.visible = false;
  root.add(farmerRig.group);

  // 3. Two Distinct Playful Village Dogs (Dog #1 Golden + Dog #2 Smaller Spotted — V3 Tip 4 ✅)
  const softShadowTex = createSoftShadowTexture(THREE);
  const dogsGroup = new THREE.Group();
  dogsGroup.name = 'villageDogsGroup';
  dogsGroup.visible = false;
  root.add(dogsGroup);

  const dog1Rig = buildVillageDog(THREE, mats, 'golden', softShadowTex);
  const dog2Rig = buildVillageDog(THREE, mats, 'spotted', softShadowTex);
  dogsGroup.add(dog1Rig.group, dog2Rig.group);

  // 4. Imposing Oncoming Cargo Truck
  const truckFlareMat = new THREE.MeshBasicMaterial({
    map: flareTex,
    color: 0xfff2d6,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const truckRig = buildCargoTruck(THREE, mats, truckFlareMat);
  truckRig.group.visible = false;
  root.add(truckRig.group);

  // 5. Traffic Police Officer & Hero Digital Breathalyzer
  const policeRig = buildTrafficPoliceOfficer(THREE, mats);
  policeRig.group.visible = false;
  root.add(policeRig.group);

  const breathRig = buildDigitalBreathalyzer(THREE, mats);
  breathRig.group.visible = false;
  root.add(breathRig.group);

  // ==================== BUILD DETERMINISTIC VFX ====================

  // A. Moderate Front Disc Brake Smoke Puffs + Hot Sparks (VN Vision Tip 2 💥 — crisp wisps strictly below face height!)
  const brakeSmokeGroup = new THREE.Group();
  brakeSmokeGroup.visible = false;
  bikeFXGroup.add(brakeSmokeGroup);

  const SMOKE_COUNT = 26;
  const smokePuffs = [];
  const smokeRand = mulberry32(1012026);
  const puffSphereGeo = new THREE.IcosahedronGeometry(0.115, 1);
  for (let i = 0; i < SMOKE_COUNT; i++) {
    const isFront = i < 20; // 20 crisp wisps rising from overheated FRONT-LEFT perforated disc + 6 subtle rear wisps!
    const pMat = new THREE.MeshStandardMaterial({
      color: i % 3 === 0 ? 0xf2f5f8 : 0xd6dee8,
      emissive: 0x7a8594,
      emissiveIntensity: 0.30,
      roughness: 0.95,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(puffSphereGeo, pMat);
    brakeSmokeGroup.add(m);
    smokePuffs.push({
      mesh: m,
      mat: pMat,
      isFront,
      phaseOffset: (isFront ? i : i - 20) / (isFront ? 20 : 6),
      // Compact vertical rise (0.22..0.46m -> max y ~ 0.72m) so smoke NEVER rises to block Anh Nam's face!
      driftY: 0.22 + smokeRand() * 0.24,
      driftX: -0.35 - smokeRand() * 0.62,
      driftZ: -0.06 + (smokeRand() - 0.5) * 0.26,
      rotSpeed: (smokeRand() - 0.5) * 2.2,
      baseScale: 0.34 + smokeRand() * 0.42,
    });
  }

  // Hot orange-red sparks flicking off overheated rear drum hub
  const SPARK_COUNT = 14;
  const sparkGeo = new THREE.BoxGeometry(0.055, 0.008, 0.008);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: 0xff8a26,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const sparkInst = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
  sparkInst.frustumCulled = false;
  brakeSmokeGroup.add(sparkInst);
  const sparkSeeds = [];
  const spRand = mulberry32(19988);
  for (let i = 0; i < SPARK_COUNT; i++) {
    sparkSeeds.push({
      ph: spRand(),
      vx: -1.4 - spRand() * 1.4,
      vy: 0.4 + spRand() * 1.1,
      vz: 0.08 + (spRand() - 0.3) * 0.45,
    });
  }
  const fxDummy = new THREE.Object3D();

  // B. Falling Rain Streaks + Glossy Rear-Tire Water Spray (Tip 5)
  const RAIN_COUNT = 260;
  const rainGeo = new THREE.BoxGeometry(0.011, 0.58, 0.011);
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0xc4e2ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const rainMesh = new THREE.InstancedMesh(rainGeo, rainMat, RAIN_COUNT);
  rainMesh.visible = false;
  rainMesh.frustumCulled = false;
  root.add(rainMesh);

  const rainSeeds = [];
  const rRand = mulberry32(44110);
  for (let i = 0; i < RAIN_COUNT; i++) {
    rainSeeds.push({
      x: (rRand() - 0.5) * 18.0,
      y0: rRand() * 8.0,
      z: (rRand() - 0.5) * 12.0 + 0.5,
      speed: 9.0 + rRand() * 4.5,
    });
  }

  // Glossy Rear-Tire Water Spray Mist Plumes
  const sprayGroup = new THREE.Group();
  sprayGroup.visible = false;
  bikeFXGroup.add(sprayGroup);
  const SPRAY_COUNT = 24;
  const sprayPuffs = [];
  const wRand = mulberry32(55210);
  const sprayGeo = new THREE.PlaneGeometry(0.32, 0.32);
  for (let i = 0; i < SPRAY_COUNT; i++) {
    const sm = new THREE.MeshBasicMaterial({
      map: sprayTex,
      color: 0xd4ecff,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const m = new THREE.Mesh(sprayGeo, sm);
    sprayGroup.add(m);
    sprayPuffs.push({
      mesh: m,
      mat: sm,
      ph: i / SPRAY_COUNT,
      arcY: 0.32 + wRand() * 0.48,
      arcX: -0.75 - wRand() * 1.15,
      spreadZ: (wRand() - 0.5) * 0.34,
      sc: 0.45 + wRand() * 0.65,
    });
  }

  // C. Glowing Expanding Acoustic Horn Rings (Tip 3 ✅ cyan/gold vs Tip 4 ❌ harsh red!)
  const hornGroup = new THREE.Group();
  hornGroup.visible = false;
  bikeFXGroup.add(hornGroup);

  const hornArcs = [];
  for (let i = 0; i < 4; i++) {
    const hMat = new THREE.MeshBasicMaterial({
      color: 0x38e8ff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.018, 10, 32, Math.PI * 0.96), hMat);
    arc.rotation.y = Math.PI / 2;
    arc.rotation.z = -Math.PI * 0.48;
    arc.position.set(0.45, 0.92, -0.14);
    hornGroup.add(arc);
    hornArcs.push({ mesh: arc, mat: hMat, index: i });
  }

  // D. Pitch-Black Night Oncoming Blinding LED Glare Car + Volumetric Cones (Tip 8 💥)
  const nightGlareGroup = new THREE.Group();
  nightGlareGroup.visible = false;
  root.add(nightGlareGroup);

  const nightCarGroup = new THREE.Group();
  nightCarGroup.position.set(13.0, 0, LEFT_LANE_Z);
  nightGlareGroup.add(nightCarGroup);

  const darkCarMat = new THREE.MeshStandardMaterial({ color: 0x0b0f17, roughness: 0.38, metalness: 0.62 });
  const ncLower = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.76, 1.80), darkCarMat);
  ncLower.position.set(0, 0.66, 0);
  nightCarGroup.add(ncLower);
  const ncCab = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.64, 1.58), darkCarMat);
  ncCab.position.set(0.25, 1.32, 0);
  nightCarGroup.add(ncCab);

  const ledCoreMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const nightFlareMat = new THREE.MeshBasicMaterial({
    map: flareTex,
    color: 0xe6f8ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const nightBeamMat = new THREE.MeshBasicMaterial({
    map: createBeamConeTexture(THREE, '215, 244, 255'),
    color: 0xdcf4ff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const nightBloomMat = new THREE.MeshBasicMaterial({
    map: flareTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  // Smooth monotonic center-screen wash-out bloom (V4 Tip 8 💥2 — ZERO flashing/strobing!)
  const nightBloomPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 4.6), nightBloomMat);
  nightBloomPlane.position.set(-2.35, 0.86, 0);
  nightBloomPlane.rotation.y = -Math.PI / 2;
  nightCarGroup.add(nightBloomPlane);

  const nightFlarePlanes = [];
  for (const lz of [-0.62, 0.62]) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), ledCoreMat);
    bulb.position.set(-2.08, 0.76, lz);
    nightCarGroup.add(bulb);

    // Massive blinding star-flare quad facing Anh Nam & camera!
    const flare = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6), nightFlareMat);
    flare.position.set(-2.18, 0.76, lz);
    flare.rotation.y = -Math.PI * 0.45;
    nightCarGroup.add(flare);
    nightFlarePlanes.push(flare);

    // Crossed second flare plane so glare stays blazing from any 9:16 angle!
    const flare2 = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.2), nightFlareMat);
    flare2.position.set(-2.16, 0.76, lz);
    flare2.rotation.y = -Math.PI * 0.55;
    nightCarGroup.add(flare2);
    nightFlarePlanes.push(flare2);

    // Volumetric blinding high-beam cone cutting directly toward Anh Nam (-X)!
    const coneLen = 15.5;
    const coneGeo = new THREE.CylinderGeometry(0.12, 2.85, coneLen, 24, 1, true);
    coneGeo.translate(0, -coneLen * 0.5, 0);
    coneGeo.rotateZ(-Math.PI * 0.5 + 0.03);
    const cone = new THREE.Mesh(coneGeo, nightBeamMat);
    cone.position.set(-2.08, 0.76, lz);
    nightCarGroup.add(cone);
  }

  // E. Organic 3D Dual-Wing Fluttering Night Moth Swarm (Tip 8 💥 — delicate moths around headlights, >= 1.45m from POV lens!)
  const mothGroup = new THREE.Group();
  mothGroup.visible = false;
  bikeFXGroup.add(mothGroup);

  const MOTH_COUNT = 64;
  const wingGeo = createMothWingGeometry(THREE);
  const mothWingMat = new THREE.MeshBasicMaterial({
    map: createMothWingTexture(THREE),
    color: 0xfff0c8,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mothBodyGeo = new THREE.CapsuleGeometry(0.0022, 0.0095, 4, 6);
  const mothBodyMat = new THREE.MeshBasicMaterial({
    color: 0x3a2a1c,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const mothWingLeftInst = new THREE.InstancedMesh(wingGeo, mothWingMat, MOTH_COUNT);
  const mothWingRightInst = new THREE.InstancedMesh(wingGeo, mothWingMat, MOTH_COUNT);
  const mothBodyInst = new THREE.InstancedMesh(mothBodyGeo, mothBodyMat, MOTH_COUNT);
  mothWingLeftInst.frustumCulled = false;
  mothWingRightInst.frustumCulled = false;
  mothBodyInst.frustumCulled = false;
  mothGroup.add(mothWingLeftInst);
  mothGroup.add(mothWingRightInst);
  mothGroup.add(mothBodyInst);

  const mothSeeds = [];
  const mRand = mulberry32(77991);
  for (let i = 0; i < MOTH_COUNT; i++) {
    const midBeam = i < 28; // All moths strictly >= 1.50m ahead of POV camera (x=0.06) — ZERO near-lens blobs!
    const ax = 0.14 + mRand() * 0.24;
    mothSeeds.push({
      x0: midBeam ? 1.95 + mRand() * 2.45 : 4.2 + mRand() * 3.4,
      y0: midBeam ? 0.80 + mRand() * 0.92 : 0.62 + mRand() * 1.25,
      z0: midBeam ? -1.45 + mRand() * 2.10 : -2.35 + mRand() * 2.65,
      ax,
      ay: 0.14 + mRand() * 0.26,
      az: 0.16 + mRand() * 0.34,
      fx: 2.8 + mRand() * 4.2,
      fy: 3.2 + mRand() * 4.6,
      flapFreq: 32 + mRand() * 22,
      ph: mRand() * Math.PI * 2,
      sc: midBeam ? 0.72 + mRand() * 0.45 : 0.65 + mRand() * 0.55,
    });
  }
  const mothParent = new THREE.Object3D();
  const mothChild = new THREE.Object3D();
  const mothMat4 = new THREE.Matrix4();

  // E2. LARGE Close-Up Visor-Smacking Moths (Tip 8 💥3 — BIG sculpted moths flying into & bouncing off Anh Nam's clear visor!)
  const visorMothGroup = new THREE.Group();
  visorMothGroup.name = 'visorSmackMoths';
  visorMothGroup.visible = false;
  bikeFXGroup.add(visorMothGroup);

  const VISOR_MOTH_COUNT = 14;
  const visorMothTex = createMothWingTexture(THREE);
  const visorWingMat = new THREE.MeshStandardMaterial({
    map: visorMothTex,
    color: 0xf7e3b2,
    emissive: 0xb88f4c,
    emissiveIntensity: 0.68,
    roughness: 0.62,
    transparent: true,
    opacity: 0.96,
    side: THREE.DoubleSide,
  });
  const visorBodyMat = new THREE.MeshStandardMaterial({
    color: 0x3b2a1c,
    emissive: 0x1e140c,
    emissiveIntensity: 0.35,
    roughness: 0.75,
  });
  const visorSmackDustMat = new THREE.MeshBasicMaterial({
    map: smokeLightTex,
    color: 0xfff2cc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const visorMothActors = [];
  const vmRand = mulberry32(88424);
  const vmAntennaGeo = new THREE.CylinderGeometry(0.0008, 0.0012, 0.022, 5);
  const vmDustGeo = new THREE.PlaneGeometry(0.11, 0.11);
  for (let i = 0; i < VISOR_MOTH_COUNT; i++) {
    const mGrp = new THREE.Group();
    // Large prominent body + feathery antennae + 2 big veined wings (~13–17cm wingspan!)
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.032, 6, 10), visorBodyMat);
    body.rotation.x = Math.PI / 2;
    mGrp.add(body);

    for (const s of [-1, 1]) {
      const ant = new THREE.Mesh(vmAntennaGeo, visorBodyMat);
      ant.position.set(s * 0.006, 0.006, 0.024);
      ant.rotation.set(0.75, 0, s * -0.45);
      mGrp.add(ant);
    }

    const leftWingPivot = new THREE.Group();
    const lw = new THREE.Mesh(wingGeo, visorWingMat);
    lw.scale.setScalar(2.15);
    leftWingPivot.add(lw);
    mGrp.add(leftWingPivot);

    const rightWingPivot = new THREE.Group();
    const rw = new THREE.Mesh(wingGeo, visorWingMat);
    rw.scale.setScalar(2.15);
    rightWingPivot.rotation.y = Math.PI;
    rightWingPivot.add(rw);
    mGrp.add(rightWingPivot);

    const dust = new THREE.Mesh(vmDustGeo, visorSmackDustMat.clone());
    dust.visible = false;
    visorMothGroup.add(dust);

    visorMothGroup.add(mGrp);
    const isDirectHit = i < 9; // 9 large hero moths fly directly into & smack Anh Nam's clear visor!
    visorMothActors.push({
      group: mGrp,
      leftWingPivot,
      rightWingPivot,
      dust,
      isDirectHit,
      phaseOffset: i / VISOR_MOTH_COUNT,
      cycleRate: isDirectHit ? 0.88 + vmRand() * 0.28 : 0.65 + vmRand() * 0.35,
      startX: 0.72 + vmRand() * 0.58,
      startY: (vmRand() - 0.35) * 0.38,
      startZ: (vmRand() - 0.5) * 0.72,
      hitY: isDirectHit ? -0.04 + vmRand() * 0.14 : -0.14 + vmRand() * 0.34,
      hitZ: isDirectHit ? (vmRand() - 0.5) * 0.21 : (vmRand() - 0.5) * 0.52,
      bounceY: -0.22 - vmRand() * 0.22,
      bounceZ: (vmRand() > 0.5 ? 1 : -1) * (0.28 + vmRand() * 0.28),
      scale: isDirectHit ? 1.05 + vmRand() * 0.38 : 0.85 + vmRand() * 0.42,
      flapFreq: 38 + vmRand() * 16,
      ph: vmRand() * Math.PI * 2,
    });
  }

  // F. Volumetric Dark Exhaust Sputter Clouds (Tip 7 💥 — engine starving out of fuel!)
  const exhaustGroup = new THREE.Group();
  exhaustGroup.visible = false;
  bikeFXGroup.add(exhaustGroup);

  const EXHAUST_COUNT = 22;
  const exhaustPuffs = [];
  const eRand = mulberry32(66110);
  const exSphereGeo = new THREE.IcosahedronGeometry(0.11, 1);
  for (let i = 0; i < EXHAUST_COUNT; i++) {
    const em = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? 0x363b45 : 0x525a68,
      roughness: 0.96,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const m = new THREE.Mesh(exSphereGeo, em);
    exhaustGroup.add(m);
    exhaustPuffs.push({
      mesh: m,
      mat: em,
      ph: i / EXHAUST_COUNT,
      driftX: -0.95 - eRand() * 1.10,
      driftY: 0.24 + eRand() * 0.42,
      driftZ: 0.08 + (eRand() - 0.35) * 0.28,
      sc: 0.36 + eRand() * 0.54,
    });
  }

  // G. Wet Tire Fishtail Skid Ribbons (Tip 5 💥)
  const tireSkidGroup = new THREE.Group();
  tireSkidGroup.visible = false;
  bikeFXGroup.add(tireSkidGroup);

  const skidMat = new THREE.MeshBasicMaterial({
    color: 0x0b0e14,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skidStreakGeo = new THREE.PlaneGeometry(3.4, 0.14);
  skidStreakGeo.rotateX(-Math.PI / 2);
  const skidRibbon = new THREE.Mesh(skidStreakGeo, skidMat);
  skidRibbon.position.set(-2.25, 0.014, 0);
  tireSkidGroup.add(skidRibbon);

  const skidFoamMat = new THREE.MeshBasicMaterial({
    color: 0xd4ecff,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const skidFoamGeo = new THREE.PlaneGeometry(2.6, 0.32);
  skidFoamGeo.rotateX(-Math.PI / 2);
  const skidFoam = new THREE.Mesh(skidFoamGeo, skidFoamMat);
  skidFoam.position.set(-1.90, 0.018, 0.06);
  tireSkidGroup.add(skidFoam);

  // H. Optional Emerald Engine-Braking Chevrons (Tip 2 ✅)
  const engineBrakeGroup = new THREE.Group();
  engineBrakeGroup.visible = false;
  bikeFXGroup.add(engineBrakeGroup);

  const chevGeo = createChevronGeometry(THREE, 0.14, 0.036, 0.018);
  const chevronSlots = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const cMat = new THREE.MeshStandardMaterial({
        color: 0x00ffaa,
        emissive: 0x00e69a,
        emissiveIntensity: 2.1,
        roughness: 0.2,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      });
      const m = new THREE.Mesh(chevGeo, cMat);
      m.position.set(0, 0.34, side * 0.30);
      engineBrakeGroup.add(m);
      chevronSlots.push({ mesh: m, mat: cMat, index: i });
    }
  }

  // I. Muddy Dirt Track Splatter Clods (Tip 6 💥 — kicked up by wheels on rocky shortcut!)
  const MUD_COUNT = 24;
  const mudGeo = new THREE.DodecahedronGeometry(0.024, 0);
  const mudInst = new THREE.InstancedMesh(mudGeo, mats.mudClod, MUD_COUNT);
  mudInst.visible = false;
  mudInst.frustumCulled = false;
  bikeFXGroup.add(mudInst);
  const mudSeeds = [];
  const mdRand = mulberry32(60626);
  for (let i = 0; i < MUD_COUNT; i++) {
    mudSeeds.push({
      isFront: i >= 16,
      ph: mdRand(),
      vx: -1.1 - mdRand() * 1.3,
      vy: 0.65 + mdRand() * 1.15,
      vz: (mdRand() - 0.5) * 0.65,
      sc: 0.55 + mdRand() * 1.05,
    });
  }

  // ==================== DETERMINISTIC VFX UPDATE (`setFX`) ====================

  function setFX({
    t = 0,
    bikeX = 0,
    bikeY = 0,
    bikeZ = RIGHT_LANE_Z,
    bikeYaw = 0,
    brakeSmoke = 0,
    rainIntensity = 0,
    hornPulse = 0,
    hornStyle = 'safe', // 'safe' | 'harsh'
    nightGlare = 0,
    nightCarX = null,
    nightCarZ = null,
    mothSwarm = 0,
    visorMoths = 0,
    visorMothCenter = null,
    exhaustSputter = 0,
    tireSkid = 0,
    mudSplash = 0,
    engineBrakeChevrons = 0,
  } = {}) {
    const safeT = Number(t) || 0;
    bikeFXGroup.position.set(bikeX, bikeY, bikeZ);
    bikeFXGroup.rotation.y = bikeYaw;

    // 1. Moderate Front Disc Brake Smoke Puffs + Hot Sparks (VN Vision Tip 2 💥 — never blocks Anh Nam's face!)
    const bs = clamp(brakeSmoke, 0, 1);
    brakeSmokeGroup.visible = bs > 0.02;
    if (brakeSmokeGroup.visible) {
      for (let i = 0; i < SMOKE_COUNT; i++) {
        const p = smokePuffs[i];
        const life = modPositive(safeT * 1.28 + p.phaseOffset, 1);
        const ox = p.isFront ? 0.625 : -0.625;
        const oy = 0.262;
        const oz = p.isFront ? -0.068 : 0.055;

        p.mesh.position.set(
          ox + p.driftX * life,
          oy + p.driftY * Math.pow(life, 0.85),
          oz + p.driftZ * life + Math.sin(life * 5.0 + i) * 0.045
        );
        const sc = p.baseScale * (0.42 + life * 1.35);
        p.mesh.scale.setScalar(sc);
        p.mesh.rotation.set(0.22, (i % 3 - 1) * 0.45, safeT * p.rotSpeed + i);
        p.mat.opacity = bs * Math.sin(life * Math.PI) * (p.isFront ? 0.56 : 0.32);
      }

      // Crisp hot sparks flicking off overheated front disc rotor
      const sparkAmt = clamp((bs - 0.35) / 0.65, 0, 1);
      sparkInst.visible = sparkAmt > 0.02;
      if (sparkInst.visible) {
        sparkMat.opacity = sparkAmt * 0.85;
        for (let i = 0; i < SPARK_COUNT; i++) {
          const s = sparkSeeds[i];
          const u = modPositive(safeT * 2.8 + s.ph, 1);
          fxDummy.position.set(
            0.625 + s.vx * u * 0.75,
            0.25 + s.vy * u * 0.65 - 1.1 * u * u,
            -0.068 + s.vz * u * 0.6
          );
          fxDummy.rotation.set(0, 0, Math.atan2(s.vy * 0.65 - 2.2 * u, s.vx * 0.75));
          fxDummy.scale.setScalar(0.85 - u * 0.5);
          fxDummy.updateMatrix();
          sparkInst.setMatrixAt(i, fxDummy.matrix);
        }
        sparkInst.instanceMatrix.needsUpdate = true;
      }
    }

    // 2. Rain Streaks & Rear-Tire Water Spray (Tip 5)
    const ri = clamp(rainIntensity, 0, 1);
    rainMesh.visible = ri > 0.02;
    if (rainMesh.visible) {
      rainMat.opacity = 0.62 * ri;
      for (let i = 0; i < RAIN_COUNT; i++) {
        const s = rainSeeds[i];
        const y = modPositive(s.y0 - safeT * s.speed, 8.0) - 0.4;
        const x = s.x - (8.0 - y) * 0.16;
        fxDummy.position.set(x, y, s.z);
        fxDummy.rotation.set(0, 0, -0.16);
        fxDummy.scale.set(1, 0.8 + ri * 0.4, 1);
        fxDummy.updateMatrix();
        rainMesh.setMatrixAt(i, fxDummy.matrix);
      }
      rainMesh.instanceMatrix.needsUpdate = true;
    }

    const sprayLevel = Math.max(ri * 0.85, clamp(tireSkid, 0, 1));
    sprayGroup.visible = sprayLevel > 0.04;
    if (sprayGroup.visible) {
      const skidBoost = clamp(tireSkid, 0, 1);
      for (let i = 0; i < SPRAY_COUNT; i++) {
        const sp = sprayPuffs[i];
        const u = modPositive(safeT * (2.4 + skidBoost * 1.4) + sp.ph, 1);
        sp.mesh.position.set(
          -0.66 + sp.arcX * u,
          0.06 + sp.arcY * Math.sin(u * Math.PI * 0.85),
          sp.spreadZ * u * (1 + skidBoost * 2.2) + skidBoost * 0.18 * u
        );
        sp.mesh.scale.setScalar(sp.sc * (0.4 + u * 1.65));
        sp.mesh.rotation.set(0, (i % 2 === 0 ? 0.35 : -0.35), u * 2.2);
        sp.mat.opacity = sprayLevel * Math.sin(u * Math.PI) * 0.58;
      }
    }

    // 3. Acoustic Horn Rings (Tip 3 ✅ cyan/gold vs Tip 4 ❌ harsh crimson!)
    const hp = clamp(hornPulse, 0, 1);
    hornGroup.visible = hp > 0.02;
    if (hornGroup.visible) {
      const isHarsh = hornStyle === 'harsh';
      const waveSpeed = isHarsh ? 3.2 : 2.3;
      const baseColor = isHarsh ? 0xff2e38 : 0x32e8ff;
      for (let i = 0; i < hornArcs.length; i++) {
        const a = hornArcs[i];
        const ph = modPositive(safeT * waveSpeed + i / hornArcs.length, 1);
        a.mesh.position.set(0.46 + ph * (isHarsh ? 2.8 : 2.1), 0.92, -0.14);
        a.mesh.scale.setScalar(0.65 + ph * (isHarsh ? 3.0 : 2.2));
        a.mat.color.setHex(i % 2 === 0 ? baseColor : isHarsh ? 0xff8822 : 0xffd447);
        a.mat.opacity = hp * Math.sin(ph * Math.PI) * 0.92;
      }
    }

    // 4. Night Blinding Oncoming LED Glare (V4 Tip 8 💥2 — SMOOTH MONOTONIC BLOOM ONLY, ZERO STROBING!)
    const ng = clamp(nightGlare, 0, 1);
    nightGlareGroup.visible = ng > 0.02;
    if (nightGlareGroup.visible) {
      const bloomEased = smoothstep(0, 1, ng);
      nightFlareMat.opacity = bloomEased * 0.98;
      nightBeamMat.opacity = bloomEased * 0.82;
      nightBloomMat.opacity = Math.pow(bloomEased, 1.25) * 0.94;
      const flareScale = 0.85 + bloomEased * 1.75;
      for (const fp of nightFlarePlanes) fp.scale.setScalar(flareScale);
      nightBloomPlane.scale.setScalar(0.85 + bloomEased * 2.95);
      const carX =
        nightCarX !== null && nightCarX !== undefined
          ? Number(nightCarX)
          : lerp(15.5, 6.8, bloomEased);
      const carZ =
        nightCarZ !== null && nightCarZ !== undefined
          ? Number(nightCarZ)
          : LEFT_LANE_Z;
      nightCarGroup.position.set(carX, 0, carZ);
    }

    // 5. Organic 3D Dual-Wing Fluttering Night Moth Swarm (Tip 8 💥)
    const ms = clamp(mothSwarm, 0, 1);
    mothGroup.visible = ms > 0.02;
    if (mothGroup.visible) {
      mothWingMat.opacity = 0.88 * ms;
      mothBodyMat.opacity = 0.92 * ms;
      for (let i = 0; i < MOTH_COUNT; i++) {
        const s = mothSeeds[i];
        const x = Math.max(1.55, s.x0 + Math.sin(safeT * s.fx + s.ph) * s.ax);
        const y = s.y0 + Math.cos(safeT * s.fy + s.ph) * s.ay;
        const z = s.z0 + Math.sin(safeT * (s.fx * 0.85) + s.ph * 1.4) * s.az;

        mothParent.position.set(x, y, z);
        mothParent.rotation.set(
          Math.sin(safeT * 4.0 + s.ph) * 0.35,
          Math.cos(safeT * 3.2 + s.ph) * 1.25,
          Math.sin(safeT * 5.0 + s.ph) * 0.30
        );
        mothParent.scale.setScalar(s.sc);
        mothParent.updateMatrix();

        // Dark central moth body
        mothBodyInst.setMatrixAt(i, mothParent.matrix);

        const flap = Math.sin(safeT * s.flapFreq + s.ph) * 0.92;

        // Left organic tapered wing
        mothChild.position.set(0, 0, 0);
        mothChild.rotation.set(0, flap, 0);
        mothChild.scale.set(1, 1, 1);
        mothChild.updateMatrix();
        mothMat4.multiplyMatrices(mothParent.matrix, mothChild.matrix);
        mothWingLeftInst.setMatrixAt(i, mothMat4);

        // Right organic tapered wing (symmetric opposite flap!)
        mothChild.rotation.set(0, Math.PI - flap, 0);
        mothChild.updateMatrix();
        mothMat4.multiplyMatrices(mothParent.matrix, mothChild.matrix);
        mothWingRightInst.setMatrixAt(i, mothMat4);
      }
      mothBodyInst.instanceMatrix.needsUpdate = true;
      mothWingLeftInst.instanceMatrix.needsUpdate = true;
      mothWingRightInst.instanceMatrix.needsUpdate = true;
    }

    // 5b. LARGE Close-Up Visor-Smacking Moths (V4 Tip 8 💥3 — big moths darting in, smacking clear visor & bouncing!)
    const vm = clamp(visorMoths, 0, 1);
    visorMothGroup.visible = vm > 0.02;
    if (visorMothGroup.visible) {
      const cx = visorMothCenter ? Number(visorMothCenter[0]) : 0.025; // Front of Anh Nam's clear helmet visor in bike space!
      const cy = visorMothCenter ? Number(visorMothCenter[1]) : 1.50;
      const cz = visorMothCenter ? Number(visorMothCenter[2]) : 0.0;
      visorWingMat.opacity = 0.96 * vm;

      for (let i = 0; i < visorMothActors.length; i++) {
        const m = visorMothActors[i];
        const ph = modPositive(safeT * m.cycleRate + m.phaseOffset, 1);
        let mx, my, mz, rx, ry, rz, flap;
        let dustOpacity = 0;

        if (m.isDirectHit) {
          if (ph < 0.42) {
            // Approach: dart rapidly straight in toward Anh Nam's clear visor!
            const p = ph / 0.42;
            const pe = Math.pow(p, 1.35);
            mx = cx + lerp(m.startX, 0.015, pe);
            my = cy + lerp(m.startY, m.hitY, pe) + Math.sin(p * Math.PI * 2 + m.ph) * 0.025 * (1 - p);
            mz = cz + lerp(m.startZ, m.hitZ, pe) + Math.cos(p * Math.PI * 2 + m.ph) * 0.025 * (1 - p);
            ry = Math.PI + Math.atan2(m.hitZ - m.startZ, m.startX) * 0.4;
            rx = Math.sin(safeT * 10 + m.ph) * 0.25;
            rz = Math.cos(safeT * 12 + m.ph) * 0.22;
            flap = Math.sin(safeT * m.flapFreq + m.ph) * 0.95;
          } else if (ph < 0.58) {
            // SMACK! Flattened & fluttering briefly right on Anh Nam's clear helmet visor + tiny impact dust burst!
            const sp = (ph - 0.42) / 0.16;
            mx = cx + 0.014 + Math.sin(sp * Math.PI) * 0.012;
            my = cy + m.hitY - sp * 0.018;
            mz = cz + m.hitZ + Math.sin(sp * 24 + m.ph) * 0.008;
            rx = 1.15; // Pressed broad-wing flat against visor plane so viewer sees FULL giant wingspan!
            ry = -Math.PI * 0.5 + (m.hitZ * 1.4);
            rz = Math.sin(sp * 28 + m.ph) * 0.35;
            flap = Math.sin(sp * 36 + m.ph) * 0.32;
            dustOpacity = Math.sin(sp * Math.PI) * 0.55 * vm;
          } else {
            // Recoil bounce-off downward & sideways after visor impact!
            const bp = (ph - 0.58) / 0.42;
            const bpe = smoothstep(0, 1, bp);
            mx = cx + 0.020 + bpe * 0.36;
            my = cy + m.hitY - 0.018 + bpe * m.bounceY;
            mz = cz + m.hitZ + bpe * m.bounceZ;
            rx = 0.85 + bp * 3.6;
            ry = Math.PI * 0.4 + bp * 2.2;
            rz = bp * 4.5;
            flap = Math.sin(safeT * m.flapFreq * 0.8 + m.ph) * 0.85;
          }
        } else {
          // Orbiting foreground chaos moths buzzing right past Anh Nam's helmet cheeks/ears!
          const a = safeT * (2.6 + m.cycleRate) + m.ph;
          mx = cx + 0.16 + Math.sin(a) * 0.24;
          my = cy + m.hitY + Math.cos(a * 1.3) * 0.14;
          mz = cz + m.hitZ + Math.sin(a * 0.9 + 1.2) * 0.18;
          rx = Math.sin(a * 2.0) * 0.35;
          ry = Math.cos(a) * 1.4;
          rz = Math.sin(a * 1.7) * 0.30;
          flap = Math.sin(safeT * m.flapFreq + m.ph) * 0.96;
        }

        m.group.position.set(mx, my, mz);
        m.group.rotation.set(rx, ry, rz);
        m.group.scale.setScalar(m.scale);
        m.leftWingPivot.rotation.y = flap;
        m.rightWingPivot.rotation.y = Math.PI - flap;

        m.dust.visible = dustOpacity > 0.02;
        if (m.dust.visible) {
          m.dust.position.set(cx + 0.022, cy + m.hitY, cz + m.hitZ);
          m.dust.rotation.set(0, Math.PI / 2, m.ph + ph * 3.0);
          m.dust.scale.setScalar(0.55 + (ph - 0.42) * 5.2);
          m.dust.material.opacity = dustOpacity;
        }
      }
    }

    // 6. Dark Choking Exhaust Sputter Puffs (Tip 7 💥)
    const es = clamp(exhaustSputter, 0, 1);
    exhaustGroup.visible = es > 0.02;
    if (exhaustGroup.visible) {
      // Rhythmic choking bursts so exhaust clearly coughs!
      const coughBurst = 0.45 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(safeT * 10.5), 2);
      for (let i = 0; i < EXHAUST_COUNT; i++) {
        const p = exhaustPuffs[i];
        const life = modPositive(safeT * 1.55 + p.ph, 1);
        p.mesh.position.set(
          -0.78 + p.driftX * life,
          0.36 + p.driftY * Math.pow(life, 0.8),
          0.16 + p.driftZ * life
        );
        p.mesh.scale.setScalar(p.sc * (0.4 + life * 2.1));
        p.mesh.rotation.set(0.15, (i % 3 - 1) * 0.4, safeT * 1.8 + i);
        p.mat.opacity = es * coughBurst * Math.sin(life * Math.PI) * 0.72;
      }
    }

    // 7. Wet Tire Fishtail Skid Streaks (Tip 5 💥)
    const ts = clamp(tireSkid, 0, 1);
    tireSkidGroup.visible = ts > 0.02;
    if (tireSkidGroup.visible) {
      const sway = Math.sin(safeT * 11.0) * 0.14 * ts;
      skidRibbon.position.z = sway * 0.45;
      skidRibbon.rotation.y = sway * 0.65;
      skidMat.opacity = ts * 0.58;
      skidFoam.position.z = sway * 0.65 + 0.08;
      skidFoam.rotation.y = sway * 0.75;
      skidFoamMat.opacity = ts * 0.52;
    }

    // 8. Optional Emerald Engine-Braking Chevrons (Tip 2 ✅)
    const eb = clamp(engineBrakeChevrons, 0, 1);
    engineBrakeGroup.visible = eb > 0.02;
    if (engineBrakeGroup.visible) {
      for (let i = 0; i < chevronSlots.length; i++) {
        const slot = chevronSlots[i];
        const ph = modPositive(safeT * 1.65 + slot.index / 4, 1);
        slot.mesh.position.x = lerp(0.12, -0.95, ph);
        const env = Math.sin(ph * Math.PI);
        slot.mesh.scale.setScalar(0.88 + 0.24 * env);
        slot.mat.opacity = eb * env * 0.90;
      }
    }

    // 9. Muddy Dirt Track Wheel Splatter (Tip 6 💥)
    const ms2 = clamp(mudSplash, 0, 1);
    mudInst.visible = ms2 > 0.02;
    if (mudInst.visible) {
      for (let i = 0; i < MUD_COUNT; i++) {
        const s = mudSeeds[i];
        const u = modPositive(safeT * 2.2 + s.ph, 1);
        const ox = s.isFront ? 0.56 : -0.64;
        fxDummy.position.set(
          ox + s.vx * u,
          Math.max(0.02, 0.08 + s.vy * u - 1.9 * u * u),
          s.vz * u
        );
        fxDummy.rotation.set(safeT * 7 + i, safeT * 5 + i, i);
        fxDummy.scale.setScalar(s.sc * ms2 * (1 - u * 0.35));
        fxDummy.updateMatrix();
        mudInst.setMatrixAt(i, fxDummy.matrix);
      }
      mudInst.instanceMatrix.needsUpdate = true;
    }
  }

  // ==================== MASTER CO-ACTORS + VFX STATE CONTROLLER ====================

  function setState({
    t = 0,
    bikeX = 0,
    bikeY = 0,
    bikeZ = RIGHT_LANE_Z,
    bikeLaneZ = undefined,
    bikeYaw = 0,
    buffaloes = null,
    farmer = null,
    dogs = null,
    dog = null,
    truck = null,
    police = null,
    breathalyzer = null,
    fx = null,
    // Also allow passing flat FX keys directly at top level for ergonomics!
    brakeSmoke = undefined,
    rainIntensity = undefined,
    hornPulse = undefined,
    hornStyle = undefined,
    nightGlare = undefined,
    nightCarX = undefined,
    nightCarZ = undefined,
    mothSwarm = undefined,
    visorMoths = undefined,
    visorMothCenter = undefined,
    exhaustSputter = undefined,
    tireSkid = undefined,
    mudSplash = undefined,
    mudBounce = undefined,
    engineBrakeChevrons = undefined,
  } = {}) {
    const safeT = Number(t) || 0;
    const effBikeZ = bikeLaneZ !== undefined ? Number(bikeLaneZ) : Number(bikeZ);

    // --- 1. Water Buffalo Herd (Tip 4: 'calm' | 'reaction' | 'stare' | 'chewing' — ZERO aggression!) ---
    const bCfg = buffaloes && typeof buffaloes === 'object' ? buffaloes : { visible: false };
    buffaloesGroup.visible = Boolean(bCfg.visible);
    if (buffaloesGroup.visible) {
      const mode = bCfg.mode || 'calm';
      const bp = clamp(bCfg.progress !== undefined ? bCfg.progress : 0.42, 0, 1);
      const baseX = bCfg.baseX !== undefined ? Number(bCfg.baseX) : 5.4;

      // Vertical-depth staggered 3-buffalo herd across the 6.4m road (reads super cleanly in 9:16!)
      const specs = [
        { dx: 0.0, z0: -1.6, z1: 2.8, yawBase: 0.08, stridePh: 0.0 },
        { dx: 2.35, z0: -2.9, z1: 1.5, yawBase: 0.14, stridePh: 1.7 },
        { dx: 4.10, z0: -3.4, z1: 0.8, yawBase: 0.04, stridePh: 3.1 },
      ];

      const isYooo = mode === 'yooo';
      const isReaction = mode === 'reaction' || mode === 'stare';
      const isChew = mode === 'chewing';
      const stareP = clamp(bCfg.stareProgress !== undefined ? bCfg.stareProgress : (isReaction || isYooo) ? 1.0 : 0.0, 0, 1);
      // Local acting time u ∈ [0.00, 8.0s] (V4 reaction: 0..3.80s; Tip 4 YOOOOO~ PON!: 0..6.30s)
      const reactU =
        bCfg.reactionTime !== undefined
          ? clamp(Number(bCfg.reactionTime), 0, 8.0)
          : stareP * 2.80;

      // Exact millisecond-locked Tip 4 YOOOOO~ PON! + GỪ KHÓ CHỊU beats relative to T4-B start (t = 41.900s, local 2.800s)
      const yb = bCfg.yoooBeats && typeof bCfg.yoooBeats === 'object' ? bCfg.yoooBeats : {};
      const yDrum1 = yb.drum1 !== undefined ? Number(yb.drum1) : 0.150;         // local 2.95s / abs 42.05s (DRUM ±1f!)
      const ySwell0 = yb.swellStart !== undefined ? Number(yb.swellStart) : 1.100; // local 3.90s / abs 43.00s (YOOOOO~)
      const ySwell1 = yb.swellEnd !== undefined ? Number(yb.swellEnd) : 3.500;     // local 6.30s / abs 45.40s
      const yPon = yb.ponHit !== undefined ? Number(yb.ponHit) : 3.550;         // local 6.35s / abs 45.45s (PON! ±1f!)
      const yGrowl0 = yb.growlStart !== undefined ? Number(yb.growlStart) : 4.200; // local 7.00s / abs 46.10s (GỪ start)
      const yGrowl1 = yb.growlEnd !== undefined ? Number(yb.growlEnd) : 5.900;     // local 8.70s / abs 47.80s (GỪ end)

      for (let i = 0; i < buffaloHerd.length; i++) {
        const b = buffaloHerd[i];
        const sp = specs[i];
        const zPos = i === 0 && bCfg.baseZ !== undefined ? Number(bCfg.baseZ) : lerp(sp.z0, sp.z1, bp);
        b.group.position.set(baseX + sp.dx, 0, zPos);
        b.group.rotation.y = sp.yawBase;

        // Walking stride only when moving (calm or farmer guiding off in chewing)
        const walkAmp = (isReaction || isYooo) ? 0.0 : isChew ? (bCfg.walking ? 0.18 : 0.0) : 0.24;
        const stride = safeT * 3.1 + sp.stridePh;
        b.legPivots[0].rotation.x = Math.sin(stride) * walkAmp;
        b.legPivots[3].rotation.x = Math.sin(stride) * walkAmp;
        b.legPivots[1].rotation.x = -Math.sin(stride) * walkAmp;
        b.legPivots[2].rotation.x = -Math.sin(stride) * walkAmp;

        // Lazy swishing tail (freezes dead during startled & PON freeze!)
        const tailAmp = isYooo ? (reactU < yGrowl0 ? 0.0 : 0.05) : (isReaction && reactU < 0.75 ? 0.04 : 0.22);
        b.tailPivot.rotation.z = Math.sin(safeT * 2.4 + sp.stridePh) * tailAmp;

        // Reset optional reaction, cheek, nose & mouth props cleanly each frame
        b.hornPivot.rotation.set(0, 0, 0);
        b.grassGroup.rotation.set(0, 0, 0);
        if (b.nosePad) {
          b.nosePad.position.set(0, -0.048, 0.415);
          b.nosePad.scale.set(1.08, 0.70, 0.65);
        }
        if (b.cheekPivots) {
          for (const cp of b.cheekPivots) {
            cp.pivot.position.set(cp.baseX, cp.baseY, 0.285);
            cp.pivot.scale.set(1, 1, 1);
          }
        }
        if (b.mouthRig) {
          b.mouthRig.group.position.set(0, -0.030, 0.312);
          b.mouthRig.center.position.set(0, 0.002, 0.020);
          b.mouthRig.center.scale.set(1, 1, 1);
          b.mouthRig.lowerLip.position.set(0, -0.022, -0.008);
          b.mouthRig.lowerLip.scale.set(1.0, 0.66, 0.72);
          for (const mc of b.mouthRig.corners) {
            mc.pivot.position.set(mc.side * 0.038, 0.002, 0.017);
            mc.pivot.rotation.set(0, 0, -mc.side * 0.04);
          }
        }
        for (const np of b.nostrilPivots) np.pivot.scale.set(1, 1, 1);
        for (const spf of b.snortPuffs) {
          spf.mesh.visible = false;
          spf.mat.opacity = 0;
        }

        if (isYooo) {
          // === TIP 4 "YOOOOO~ PON! + GỪ KHÓ CHỊU" FRAME-ACCURATE ACTING (u = t - 41.900s, 0..7.60s) ===
          // 0.00–0.13s (2.80–2.93s): Pre-SFX dead-silence freeze ("đứng khựng"), ears perk straight UP
          // 0.15s (2.95s / 42.05s DRUM ±1f): Crisp startled SNAP head-turn to camera, EYES WIDE OPEN!
          // 0.15–1.10s (2.95–3.90s): DEAD FREEZE ("đứng hình"), eyes WIDE OPEN!
          // 1.10–3.50s (3.90–6.30s "YOOOOO~"): Continuous slow squint + inward/downward brows + compressed downward scowl!
          // 3.55s (6.35s / 45.45s "PON!" ±1f): 3D brows JERK/SNAP DOWN 1 crisp notch + INSTANT TOTAL FREEZE through 4.20s!
          // 4.20–5.90s (7.00–8.70s, 1.70s "GỪ KHÓ CHỊU"): Flared nostrils, vibrating cheeks/muzzle/lips, jittering grass,
          //   twin continuous side-nostril steam streams, unblinking annoyed glare, ZERO teeth / ZERO charging!
          // 5.90–7.60s (8.70–10.40s "GIẢI THÍCH"): Settles cleanly into steady deadpan glare for WHY VO!
          const targetYaw =
            i === 0 && bCfg.stareYaw !== undefined
              ? Number(bCfg.stareYaw)
              : i === 0
                ? -1.58
                : -0.92;
          const targetPitch =
            i === 0 && bCfg.starePitch !== undefined ? Number(bCfg.starePitch) : -0.04;

          // 1. Ultra-crisp startled SNAP head-turn starting right on opening drum hit (yDrum1 = 0.150s, dead-still by 0.36s!)
          let turnFactor = 0;
          if (reactU >= yDrum1) {
            const snapT = reactU - yDrum1;
            if (snapT < 0.105) {
              const p = snapT / 0.105;
              const baseE = 1 - Math.pow(1 - p, 3);
              const over = Math.sin(p * Math.PI) * 0.135;
              turnFactor = baseE + over;
            } else if (snapT < 0.21) {
              const settleP = (snapT - 0.105) / 0.105;
              const damp = Math.pow(1 - settleP, 2);
              turnFactor = 1.0 + damp * Math.cos(settleP * Math.PI * 1.5) * 0.055;
            } else {
              turnFactor = 1.0;
            }
          }
          const effTurn = i === 0 ? turnFactor : smoothstep(yDrum1 + 0.08, yDrum1 + 0.42, reactU);

          // Brief crisp inertial follow-through jiggle right after snap, fading to EXACT 0.0 before 0.42s dead freeze!
          const jiggleT = Math.max(0, reactU - (yDrum1 + 0.08));
          const jiggleFade = 1 - smoothstep(yDrum1 + 0.18, yDrum1 + 0.28, reactU);
          const jiggleEnv = reactU > yDrum1 + 0.06 && reactU < yDrum1 + 0.30
            ? smoothstep(yDrum1 + 0.06, yDrum1 + 0.10, reactU) * jiggleFade
            : 0;
          const jiggleOsc = jiggleEnv * Math.sin(jiggleT * 30.0);

          // 2. Continuous slow squint & scowl ramp across exact "YOOOOO~" swell (1.100 -> 3.500s)
          const rawSwell = clamp((reactU - ySwell0) / Math.max(0.1, ySwell1 - ySwell0), 0, 1);
          const squint = rawSwell * rawSwell * (3 - 2 * rawSwell) * 0.35 + Math.pow(rawSwell, 0.95) * 0.65;

          // 3. "PON!" sharp 1-notch brow jerk & freeze lock RIGHT ON yPon = 3.550s (local 6.35s / abs 45.45s)!
          const ponSnap = smoothstep(yPon - 0.020, yPon + 0.025, reactU);
          const ponPunch =
            reactU >= yPon - 0.015 && reactU <= yPon + 0.075
              ? Math.sin(clamp((reactU - (yPon - 0.015)) / 0.090, 0, 1) * Math.PI)
              : 0;

          // 4. "GỪ KHÓ CHỊU" 1.70s sustained annoyed guttural rumble (u = 4.20–5.90s -> local 7.00–8.70s)!
          const growlDur = Math.max(0.2, yGrowl1 - yGrowl0);
          const gT = reactU - yGrowl0;
          let growlEnv = 0;
          if (i === 0 && gT >= 0 && gT <= growlDur) {
            const attack = smoothstep(0.0, 0.14, gT);
            const release = 1 - smoothstep(growlDur - 0.28, growlDur, gT);
            // Rich guttural breathing pulse modulation (annoyed "Haaaa-grrrr...", never aggressive!)
            const breathPulse = 0.84 + 0.16 * Math.sin((gT / growlDur) * Math.PI * 3.0);
            growlEnv = attack * release * breathPulse;
          }
          // Deterministic rapid cheek/lip/grass vibration oscillators synced to the growl rumble
          const buzzA = growlEnv * (0.68 * Math.sin(gT * 58.0) + 0.32 * Math.sin(gT * 91.0 + 0.8));
          const buzzB = growlEnv * (0.64 * Math.cos(gT * 67.0 + 0.4) + 0.36 * Math.sin(gT * 103.0));
          // Gentle exasperated deep exhale pitch dip (annoyed sigh/growl — ZERO aggressive head-butt!)
          const growlDip = growlEnv * (0.036 + 0.012 * Math.sin(gT * 22.0));

          const earPerk = smoothstep(0.0, 0.10, reactU);

          const headPitch =
            lerp(0.16, targetPitch, clamp(effTurn, 0, 1)) +
            squint * 0.078 +
            ponSnap * 0.022 +
            ponPunch * 0.014 +
            growlDip;
          b.neckPivot.rotation.y = targetYaw * 0.46 * effTurn;
          b.neckPivot.rotation.x = lerp(0.18, headPitch * 0.45, clamp(effTurn, 0, 1));
          b.headPivot.rotation.y = targetYaw * 0.54 * effTurn + buzzB * 0.012;
          b.headPivot.rotation.x = headPitch * 0.55 + buzzA * 0.010;
          b.headPivot.rotation.z = jiggleOsc * -0.052 + buzzB * 0.015;

          if (i === 0) {
            b.hornPivot.rotation.y = jiggleOsc * -0.040 + buzzA * 0.008;
            b.hornPivot.rotation.z = jiggleOsc * 0.030 + buzzB * 0.008;
          }

          for (const ep of b.earPivots) {
            const basePerkZ = lerp(0.0, ep.side * 0.54, earPerk);
            const squintDroopZ = lerp(basePerkZ, ep.side * -0.14, squint) - ep.side * ponSnap * 0.06;
            const growlEarFlutter = ep.side * (growlEnv * -0.08 + buzzA * 0.14);
            ep.pivot.rotation.z = squintDroopZ + ep.side * jiggleOsc * 0.26 + growlEarFlutter;
            ep.pivot.rotation.y = ep.side * lerp(0, -0.22, earPerk) + jiggleOsc * -0.30 + buzzB * 0.08;
          }

          // Eyes: POP WIDE OPEN on drum hit (0.15s) -> FROZEN WIDE OPEN -> SLOW SQUINT -> 1-notch PON lock -> UNBLINKING GLARE through growl & explain!
          const wideOpen = smoothstep(yDrum1 - 0.03, yDrum1 + 0.06, reactU);
          const upperOpenRx = lerp(-0.34, -0.82, wideOpen);
          const lowerOpenRx = lerp(0.42, 0.76, wideOpen);
          const upperRx = lerp(upperOpenRx, -0.09, squint) + ponSnap * 0.045 + ponPunch * 0.025;
          const lowerRx = lerp(lowerOpenRx, 0.30, squint) + ponSnap * 0.065 + ponPunch * 0.025;
          for (const lid of b.upperLids) lid.rotation.x = upperRx;
          for (const lid of b.lowerLids) lid.rotation.x = lowerRx;

          // 3D Eyebrows: stay fiercely locked down & angled inward through PON!, growl & explain (no blink, zero lid sink-in!)
          const browYBase = lerp(lerp(0.0, 0.024, wideOpen), -0.016, squint);
          const browYOffset = browYBase - ponSnap * 0.024 - ponPunch * 0.010;
          const browTiltBase = lerp(lerp(0.0, -0.15, wideOpen), 0.28, squint);
          const browTilt = browTiltBase + ponSnap * 0.22 + ponPunch * 0.08;
          for (const eb of b.eyebrows) {
            eb.pivot.position.y = eb.baseY + browYOffset;
            eb.pivot.rotation.z = eb.side * browTilt;
          }

          // Articulated Cheeks & Nose Pad: PUFF OUT & VIBRATE RAPIDLY during "GỪ KHÓ CHỊU" ("môi và má RUNG theo tiếng")!
          if (b.cheekPivots && growlEnv > 0.001) {
            for (const cp of b.cheekPivots) {
              const sidePhase = cp.side > 0 ? buzzA : buzzB;
              cp.pivot.position.set(
                cp.baseX + cp.side * (growlEnv * 0.028 + sidePhase * 0.018),
                cp.baseY + buzzB * 0.010,
                0.285 + growlEnv * 0.012
              );
              cp.pivot.scale.set(
                1.0 + growlEnv * 0.26 + sidePhase * 0.18,
                1.0 + growlEnv * 0.10 - sidePhase * 0.09,
                1.0 + growlEnv * 0.14
              );
            }
          }
          if (b.nosePad && growlEnv > 0.001) {
            b.nosePad.position.set(buzzB * 0.007, -0.048 + buzzA * 0.006, 0.415 + growlEnv * 0.008);
            b.nosePad.scale.set(
              1.08 + growlEnv * 0.08 + buzzA * 0.045,
              0.70 + growlEnv * 0.03 + buzzB * 0.035,
              0.65 + growlEnv * 0.05
            );
          }

          // Articulated Compressed Mouth & Drooping Scowl ("miệng mím trễ xuống") + rapid closed-lip flutter during growl (ZERO bared teeth!)
          const scowl = squint + ponSnap * 0.16 + ponPunch * 0.06;
          const shockGap = wideOpen * (1 - smoothstep(ySwell0, ySwell0 + 0.25, reactU)) * 0.045;
          b.jawPivot.rotation.x = 0.02 + shockGap * (1 - squint) + buzzA * 0.016;
          b.jawPivot.rotation.y = buzzB * 0.018;
          if (b.mouthRig) {
            b.mouthRig.group.position.set(
              buzzB * 0.012,
              -0.030 + buzzA * 0.010,
              0.312 + growlEnv * 0.016
            );
            b.mouthRig.center.position.set(0, 0.002 + scowl * 0.012 + buzzA * 0.005, 0.020 + scowl * 0.004);
            b.mouthRig.center.scale.set(1.0 + scowl * 0.06 + buzzB * 0.08, 1.0 - scowl * 0.20 + buzzA * 0.14, 1.0);
            b.mouthRig.lowerLip.position.set(
              buzzB * 0.006,
              -0.022 + scowl * 0.011 + buzzA * 0.008,
              -0.008 + scowl * 0.014 + growlEnv * 0.012
            );
            b.mouthRig.lowerLip.scale.set(
              1.0 - scowl * 0.04 + buzzA * 0.10,
              0.66 - scowl * 0.14 + buzzB * 0.12,
              0.72 + scowl * 0.14 + growlEnv * 0.18
            );
            for (const mc of b.mouthRig.corners) {
              mc.pivot.position.set(
                mc.side * (0.038 - scowl * 0.003 + growlEnv * 0.006),
                0.002 + scowl * 0.009 + buzzA * 0.006,
                0.017 + scowl * 0.004
              );
              mc.pivot.rotation.set(0, 0, -mc.side * (0.04 + scowl * 0.36 + buzzB * 0.12));
            }
          }

          // Grass Sprig: freezes during YOOOOO~/PON! -> SHAKES/JITTERS RAPIDLY during "GỪ KHÓ CHỊU" ("cọng cỏ rung bần bật")!
          b.grassGroup.visible = true;
          b.grassGroup.rotation.x = growlEnv * (0.20 * Math.cos(gT * 54.0));
          b.grassGroup.rotation.y =
            jiggleOsc * -0.55 + growlEnv * (0.38 * Math.sin(gT * 66.0) + 0.18 * Math.cos(gT * 98.0));
          b.grassGroup.rotation.z =
            jiggleOsc * 0.30 - scowl * 0.14 + growlEnv * (0.30 * Math.sin(gT * 74.0 + 1.1));

          // Wide Flaring Nostrils ("lỗ mũi nở to") + Twin Continuous Side-Nostril Steam Streams ("hơi phì ra hai bên mũi")!
          if (i === 0 && gT >= -0.02 && gT <= growlDur + 0.25) {
            const nostrilPulse = growlEnv * (0.90 + 0.10 * Math.sin(gT * 36.0));
            for (const np of b.nostrilPivots) {
              np.pivot.scale.set(
                1 + nostrilPulse * 0.64,
                1 + nostrilPulse * 0.56,
                1 + nostrilPulse * 0.38
              );
            }
            // Overlapping continuous misty jets from BOTH left (-X) and right (+X) nostrils across full 1.70s growl!
            const cycleDur = 0.54;
            for (const spf of b.snortPuffs) {
              const emitStart = spf.phaseOffset * cycleDur;
              if (gT < emitStart) continue;
              const age = gT - emitStart;
              const cycleIdx = Math.floor(age / cycleDur);
              const cycleBirth = emitStart + cycleIdx * cycleDur;
              // Do not spawn fresh puffs after growl ends (let in-flight puffs dissipate naturally within 0.25s!)
              if (cycleBirth > growlDur - 0.10) continue;
              const localP = (age % cycleDur) / cycleDur;
              const streamGate = clamp((growlDur + 0.18 - gT) / 0.26, 0, 1);
              const envOp = Math.sin(localP * Math.PI) * 0.78 * streamGate * smoothstep(0.0, 0.08, gT);
              if (envOp > 0.015) {
                spf.mesh.visible = true;
                const easeP = 1 - Math.pow(1 - localP, 1.85);
                spf.mesh.position.set(
                  spf.side * 0.072 + spf.spreadX * easeP,
                  -0.042 + spf.spreadY * easeP,
                  0.502 + spf.spreadZ * easeP
                );
                spf.mesh.rotation.set(0.06, spf.side * 0.12, spf.idx * 0.75 + localP * 1.2);
                spf.mesh.scale.setScalar(0.32 + easeP * 0.88);
                spf.mat.opacity = envOp;
              }
            }
          }
        } else if (isReaction) {
          // === 5-BEAT COMEDIC BUFFALO REACTION (u = 0.00..2.80s, 33.80–36.60s) ===
          // Beat 1 (0.00–0.15s): Freeze + stop chewing + ears perk straight UP
          // Beat 2 (0.15–0.40s): 0.25s startled SNAP head-turn with overshoot & bounce-back + follow-through!
          // Beat 3 (0.40–0.70s): Wide-eyed frozen beat ("đứng hình")
          // Beat 4 (0.70–1.30s): Slow annoyed deadpan SQUINT (upper lids down, lower lids up, brows angled inward)
          // Beat 5 (1.30–2.80s): Hold squint -> EXACTLY ONE slow unimpressed chew (1.40–2.02s) -> SNORT (2.08–2.76s)!
          const targetYaw =
            i === 0 && bCfg.stareYaw !== undefined
              ? Number(bCfg.stareYaw)
              : i === 0
                ? -1.58
                : -0.92;
          const targetPitch =
            i === 0 && bCfg.starePitch !== undefined ? Number(bCfg.starePitch) : -0.04;

          // Snap head-turn curve with crisp overshoot (~1.14x at u=0.33s) & elastic settle to 1.00x!
          let turnFactor = 0;
          if (reactU > 0.15) {
            const snapT = reactU - 0.15;
            if (snapT < 0.25) {
              const p = snapT / 0.25;
              // Fast cubic ease-out + overshoot peak around p=0.76
              const baseE = 1 - Math.pow(1 - p, 3);
              const over = Math.sin(p * Math.PI) * 0.165;
              turnFactor = baseE + over;
            } else {
              // Crisp bounce-back settle from ~1.08 back to exact 1.00!
              const settleT = snapT - 0.25;
              turnFactor = 1.0 + Math.exp(-settleT * 11.0) * Math.cos(settleT * 19.0) * 0.075;
            }
          }
          // Slightly slower secondary turn for background companions
          const effTurn = i === 0 ? turnFactor : smoothstep(0.24, 0.72, reactU);

          // Follow-through jiggle right after head snap stops (u = 0.24..0.90s)
          const jiggleT = Math.max(0, reactU - 0.26);
          const jiggleEnv = reactU > 0.24 && reactU < 0.95 ? Math.exp(-jiggleT * 5.8) * smoothstep(0.24, 0.30, reactU) : 0;
          const jiggleOsc = jiggleEnv * Math.sin(jiggleT * 26.0);

          // Slow squint progression (0.70–1.30s)
          const squint = smoothstep(0.70, 1.30, reactU);
          // Ears perk straight up right on freeze (0.00–0.15s), jiggle on snap, flatten slightly on squint
          const earPerk = smoothstep(0.0, 0.11, reactU);

          // Snort huff head-dip (2.08–2.42s)
          const snortNod =
            i === 0 && reactU >= 2.08 && reactU <= 2.48
              ? Math.sin(((reactU - 2.08) / 0.40) * Math.PI) * 0.085
              : 0;

          const headPitch = lerp(0.16, targetPitch, clamp(effTurn, 0, 1)) + squint * 0.085 + snortNod;
          b.neckPivot.rotation.y = targetYaw * 0.46 * effTurn;
          b.neckPivot.rotation.x = lerp(0.18, headPitch * 0.45, clamp(effTurn, 0, 1));
          b.headPivot.rotation.y = targetYaw * 0.54 * effTurn;
          b.headPivot.rotation.x = headPitch * 0.55;
          b.headPivot.rotation.z = jiggleOsc * -0.055;

          // Subtle elastic follow-through jiggle on horns & grass blades!
          if (i === 0) {
            b.hornPivot.rotation.y = jiggleOsc * -0.042;
            b.hornPivot.rotation.z = jiggleOsc * 0.032;
          }

          // Expressive Ears: perk straight up during freeze -> follow-through flop -> unimpressed flat droop!
          for (const ep of b.earPivots) {
            const basePerkZ = lerp(0.0, ep.side * 0.52, earPerk);
            const squintDroopZ = lerp(basePerkZ, ep.side * -0.10, squint);
            const snortFlick = snortNod > 0.01 ? ep.side * snortNod * 1.4 : 0;
            ep.pivot.rotation.z = squintDroopZ + ep.side * jiggleOsc * 0.28 + snortFlick;
            ep.pivot.rotation.y = ep.side * lerp(0, -0.22, earPerk) + jiggleOsc * -0.34;
          }

          // Eyes: Wide-open freeze (0.40–0.70s) -> SLOW DEADPAN SQUINT (0.70–1.30s -> held 1.30–2.80s)!
          // Upper lid drops cleanly to cover TOP HALF of eye (-0.11), lower lid lifts slightly (+0.34)
          // so bright white sclera + glaring dark pupil shine unmistakably inside the half-lidded slit on phone!
          const wideOpen = smoothstep(0.10, 0.36, reactU);
          const upperOpenRx = lerp(-0.34, -0.78, wideOpen);
          const lowerOpenRx = lerp(0.42, 0.72, wideOpen);
          const upperRx = lerp(upperOpenRx, -0.11, squint);
          const lowerRx = lerp(lowerOpenRx, 0.34, squint);
          for (const lid of b.upperLids) lid.rotation.x = upperRx;
          for (const lid of b.lowerLids) lid.rotation.x = lowerRx;

          // 3D Eyebrows: lift slightly wide-eyed, then angle FIRMLY INWARD & DOWNWARD toward nose bridge (\ /) on slow squint!
          const browYOffset = lerp(lerp(0.0, 0.022, wideOpen), -0.036, squint);
          const browTilt = lerp(lerp(0.0, -0.14, wideOpen), 0.42, squint); // +s*0.42 dips inner bridge end DOWN!
          for (const eb of b.eyebrows) {
            eb.pivot.position.y = eb.baseY + browYOffset;
            eb.pivot.rotation.z = eb.side * browTilt;
          }

          // Jaw & Grass Sprig: FROZEN 0.00–1.40s -> EXACTLY ONE slow unimpressed chew (1.40–2.02s) -> still!
          let jawRx = 0.04;
          let jawRy = 0.0;
          if (i === 0 && reactU >= 1.40 && reactU <= 2.02) {
            const chewP = (reactU - 1.40) / 0.62;
            const bell = Math.sin(chewP * Math.PI);
            jawRx = 0.04 + bell * 0.20;
            jawRy = Math.sin(chewP * Math.PI * 2.0) * 0.14 * bell;
          }
          b.jawPivot.rotation.x = jawRx;
          b.jawPivot.rotation.y = jawRy;
          b.grassGroup.visible = true;
          b.grassGroup.rotation.y = jiggleOsc * -0.62 + jawRy * 0.85;
          b.grassGroup.rotation.z = jiggleOsc * 0.34;

          // Nasal Snort ("phì mũi" at u = 2.08–2.76s -> 35.88–36.56s!): nostril flare + twin distinct steam jets!
          if (i === 0 && reactU >= 2.05) {
            const flareP = clamp((reactU - 2.05) / 0.36, 0, 1);
            const flare = Math.sin(flareP * Math.PI);
            for (const np of b.nostrilPivots) {
              np.pivot.scale.set(1 + flare * 0.52, 1 + flare * 0.45, 1 + flare * 0.32);
            }
            const snortAge = reactU - 2.10;
            for (const spf of b.snortPuffs) {
              const localP = (snortAge - spf.delay) / 0.44;
              if (localP > 0 && localP < 1) {
                spf.mesh.visible = true;
                const easeP = 1 - Math.pow(1 - localP, 2.0);
                spf.mesh.position.set(
                  spf.side * 0.068 + spf.spreadX * easeP,
                  -0.044 + spf.spreadY * easeP,
                  0.495 + spf.spreadZ * easeP
                );
                spf.mesh.rotation.set(0.15, spf.side * 0.22, spf.idx * 0.9 + localP * 1.4);
                spf.mesh.scale.setScalar(0.30 + easeP * 1.05);
                spf.mat.opacity = Math.sin(localP * Math.PI) * 0.72;
              }
            }
          }
        } else if (isChew) {
          // "3 MINUTES LATER..." — Buffalo calmly munching grass, totally unbothered!
          const yawLook = i === 0 && bCfg.stareYaw !== undefined ? Number(bCfg.stareYaw) : -0.65;
          b.neckPivot.rotation.y = yawLook * 0.45;
          b.neckPivot.rotation.x = 0.14 + Math.sin(safeT * 1.4 + i) * 0.04;
          b.headPivot.rotation.y = yawLook * 0.55;
          b.headPivot.rotation.x = 0.10;
          b.headPivot.rotation.z = 0;

          // Rhythmic side-to-side & up-down grass chewing!
          const chew = Math.sin(safeT * 5.6 + sp.stridePh);
          b.jawPivot.rotation.x = 0.06 + Math.max(0, chew) * 0.16;
          b.jawPivot.rotation.y = Math.cos(safeT * 2.8 + sp.stridePh) * 0.14;
          b.grassGroup.visible = true;

          // Lazy slow blink with relaxed brows
          const blinkPhase = modPositive(safeT * 0.45 + i * 0.33, 1);
          const blink = blinkPhase > 0.92 ? Math.sin(((blinkPhase - 0.92) / 0.08) * Math.PI) : 0;
          for (const lid of b.upperLids) lid.rotation.x = -0.02 + blink * 0.76;
          for (const lid of b.lowerLids) lid.rotation.x = 0.22 - blink * 0.32;
          for (const eb of b.eyebrows) {
            eb.pivot.position.y = eb.baseY - 0.004;
            eb.pivot.rotation.z = 0;
          }
          for (const ep of b.earPivots) {
            ep.pivot.rotation.y = 0;
            ep.pivot.rotation.z = Math.sin(safeT * 3.8 + i) * 0.10;
          }
        } else {
          // Calm grazing/walking across road
          b.neckPivot.rotation.set(0.28 + Math.sin(safeT * 1.8 + i) * 0.05, 0, 0);
          b.headPivot.rotation.set(0.18, Math.sin(safeT * 1.2 + i) * 0.08, 0);
          b.jawPivot.rotation.set(0.05 + Math.max(0, Math.sin(safeT * 4.2 + i)) * 0.08, 0, 0);
          b.grassGroup.visible = true;
          for (const lid of b.upperLids) lid.rotation.x = -0.26;
          for (const lid of b.lowerLids) lid.rotation.x = 0.30;
          for (const eb of b.eyebrows) {
            eb.pivot.position.y = eb.baseY;
            eb.pivot.rotation.z = 0;
          }
          for (const ep of b.earPivots) {
            ep.pivot.rotation.set(0, 0, 0);
          }
        }
      }
    }

    // --- 2. Vietnamese Farmer in Nón Lá (Tip 4 ✅) ---
    const fCfg = farmer && typeof farmer === 'object' ? farmer : { visible: false };
    farmerRig.group.visible = Boolean(fCfg.visible);
    if (farmerRig.group.visible) {
      const fp = clamp(fCfg.progress !== undefined ? fCfg.progress : 0.45, 0, 1);
      const fx = fCfg.x !== undefined ? Number(fCfg.x) : 4.2;
      const fz = fCfg.z !== undefined ? Number(fCfg.z) : lerp(-1.8, 2.2, fp);
      const fyaw = fCfg.yaw !== undefined ? Number(fCfg.yaw) : Math.PI * 0.82; // Facing warmly toward Anh Nam (-X, +Z)!
      const waveAmt = clamp(fCfg.wave !== undefined ? fCfg.wave : 0.0, 0, 1);

      farmerRig.group.position.set(fx, 0, fz);
      farmerRig.group.rotation.y = fyaw;

      const stride = safeT * 4.2;
      const walkA = fCfg.walking === false ? 0 : 0.28;
      farmerRig.legPivots[0].rotation.z = Math.sin(stride) * walkA;
      farmerRig.legPivots[1].rotation.z = -Math.sin(stride) * walkA;

      // Warm waving right arm raised cheerfully toward Anh Nam!
      farmerRig.rightArmPivot.rotation.x = lerp(0.0, -2.55, waveAmt);
      farmerRig.rightArmPivot.rotation.z = lerp(0.0, 0.28 + Math.sin(safeT * 7.5) * 0.34, waveAmt);
      farmerRig.rightForePivot.rotation.z = lerp(0.0, Math.sin(safeT * 7.5) * 0.28, waveAmt);

      farmerRig.head.rotation.y = Math.sin(safeT * 2.2) * 0.08;
    }

    // --- 3. Two Distinct Playful Village Dogs Chasing Each Other (V3 Tip 4 ✅, 40.30–45.00s) ---
    // Helper to pose an individual village dog cleanly with flush grounded paws & cheerful motion!
    function poseVillageDog(rig, st, phaseOffset = 0) {
      rig.group.visible = st.visible !== false;
      if (!rig.group.visible) return;

      const scale = st.scale !== undefined ? Number(st.scale) : 0.78;
      const dx = Number(st.x) || 0;
      const dz = Number(st.z) || 0;
      const dyaw = Number(st.yaw) || 0;
      const runSpeed = clamp(Number(st.runSpeed) || 0, 0, 2.0);
      const sitBlend = clamp(Number(st.sitBlend) || 0, 0, 1);
      const lookUp = clamp(Number(st.lookUp) || 0, 0, 1);
      const headYaw = Number(st.headYaw) || 0;
      const headRoll = Number(st.headRoll) || 0;
      const tailWag = clamp(st.tailWag !== undefined ? Number(st.tailWag) : 1.0, 0, 1.4);

      rig.group.scale.setScalar(scale);

      // Auto-match world surface height: asphalt y=0.000 vs sunlit village yard earth pad y=+0.012!
      const baseGroundY =
        st.groundY !== undefined
          ? Number(st.groundY)
          : smoothstep(3.25, 3.60, dz) * 0.012;

      const stridePh = safeT * (11.5 + runSpeed * 5.0) + phaseOffset;
      const runBounce = runSpeed > 0.05 ? Math.abs(Math.sin(stridePh)) * 0.068 * Math.min(1, runSpeed) * (1 - sitBlend) : 0;

      rig.group.position.set(dx, baseGroundY + runBounce, dz);
      rig.group.rotation.y = dyaw;
      rig.dogShadow.position.y = (0.005 - runBounce) / scale;

      rig.bodyGroup.position.set(0, lerp(0.43, 0.342, sitBlend), lerp(0, -0.04, sitBlend));
      rig.bodyGroup.rotation.x = lerp(
        runSpeed > 0.05 ? Math.sin(stridePh) * 0.11 * Math.min(1, runSpeed) : 0,
        -0.58,
        sitBlend
      );

      // Cheerful curious head look & glance back toward Anh Nam!
      const playBob = runSpeed > 0.05 ? Math.sin(stridePh * 2.0) * 0.06 : Math.sin(safeT * 3.4 + phaseOffset) * 0.03;
      rig.neckPivot.rotation.set(lerp(0.05, 0.48, sitBlend), headYaw * 0.44, 0);
      rig.headPivot.rotation.set(
        lerp(0.06 + playBob - 0.20 * lookUp, -0.26 * lookUp + playBob * 0.5, sitBlend),
        headYaw * 0.56,
        headRoll + (lookUp > 0.3 ? Math.sin(safeT * 2.8) * 0.05 : 0)
      );

      for (const ep of rig.earPivots) {
        ep.pivot.rotation.z = ep.side * lerp(Math.sin(stridePh) * 0.22 * Math.min(1, runSpeed), -0.06, sitBlend);
        ep.pivot.rotation.x = lerp(-0.14 * Math.min(1, runSpeed) + lookUp * 0.14, 0.16, sitBlend);
      }

      // Enthusiastic happy tail wagging!
      const wagFreq = tailWag > 1.05 ? 19.0 : 14.5;
      rig.tailPivot.rotation.x = lerp(0.18, 0.42, sitBlend);
      rig.tailPivot.rotation.y = Math.sin(safeT * wagFreq + phaseOffset) * 0.68 * Math.min(1.25, tailWag);
      rig.tailPivot.rotation.z = Math.sin(safeT * wagFreq + phaseOffset) * 0.24 * Math.min(1.25, tailWag);

      // Cheerful happy panting mouth + pink tongue (NO biting, NO aggressive teeth!)
      rig.tongue.visible = true;
      rig.jawPivot.rotation.x = 0.22 + Math.sin(safeT * 11.5 + phaseOffset) * 0.06;

      // 4 Articulated Legs: energetic joyful gallop vs flush planted paws!
      const gallopAmp = Math.min(1, runSpeed) * 0.72 * (1 - sitBlend);
      const flSwing = Math.sin(stridePh) * gallopAmp;
      const frSwing = Math.sin(stridePh + 0.55) * gallopAmp;
      const blSwing = Math.sin(stridePh + Math.PI) * gallopAmp;
      const brSwing = Math.sin(stridePh + Math.PI + 0.55) * gallopAmp;

      for (const fc of [
        { leg: rig.legs.fl, swing: flSwing },
        { leg: rig.legs.fr, swing: frSwing },
      ]) {
        fc.leg.hipPivot.position.set(
          fc.leg.side * lerp(0.108, 0.096, sitBlend),
          lerp(0.42, 0.420, sitBlend),
          lerp(0.19, 0.125, sitBlend)
        );
        fc.leg.hipPivot.rotation.x = lerp(fc.swing, -0.05, sitBlend);
        fc.leg.kneePivot.rotation.x = lerp(Math.max(0, -fc.swing) * 0.65, 0.05, sitBlend);
      }
      for (const bc of [
        { leg: rig.legs.bl, swing: blSwing },
        { leg: rig.legs.br, swing: brSwing },
      ]) {
        const hipDrop = Math.pow(sitBlend, 1.45);
        const legFold = Math.pow(sitBlend, 0.72);
        bc.leg.hipPivot.position.set(
          bc.leg.side * lerp(0.108, 0.145, sitBlend),
          lerp(0.41, 0.194, hipDrop),
          lerp(-0.21, -0.21, sitBlend)
        );
        bc.leg.hipPivot.rotation.x = lerp(bc.swing, -0.82, legFold);
        bc.leg.kneePivot.rotation.x = lerp(Math.max(0, bc.swing) * 0.55, -0.66, legFold);
      }
    }

    const dsCfg =
      dogs && typeof dogs === 'object'
        ? dogs
        : dog && typeof dog === 'object'
          ? { visible: dog.visible, elapsed: dog.elapsed !== undefined ? dog.elapsed : (dog.progress || 0) * 4.7 }
          : { visible: false };
    dogsGroup.visible = Boolean(dsCfg.visible);
    if (dogsGroup.visible) {
      // Exact 4.70s choreography (d = t - 40.30 ∈ [0.00, 4.70s], ALWAYS >= 1 full bike length ahead of Anh Nam!):
      // 0.00–1.40s: Both dogs playfully chase each other in circles inside sunlit RIGHT (+Z) village yard!
      // 1.40–2.40s: Dog #1 (Golden) dashes out RIGHT (+Z) -> LEFT (-Z) across road!
      // 2.40–3.40s: Dog #2 (Smaller Spotted) sprints out onto road chasing Dog #1!
      // 3.40–4.70s: Dog #2 pauses 1 beat, glances back at Anh Nam wagging tail happily, then runs off to LEFT (-Z) shoulder!
      const d = clamp(dsCfg.elapsed !== undefined ? Number(dsCfg.elapsed) : safeT - 40.30, 0, 4.70);
      const yardX = dsCfg.yardX !== undefined ? Number(dsCfg.yardX) : 6.40;
      const yardZ = dsCfg.yardZ !== undefined ? Number(dsCfg.yardZ) : 5.55;
      const crossX = dsCfg.crossX !== undefined ? Number(dsCfg.crossX) : 5.20;
      const leftExitZ = dsCfg.leftExitZ !== undefined ? Number(dsCfg.leftExitZ) : -4.25;
      // Natural village-dog scales: Dog #1 ~0.78 (golden), Dog #2 ~0.56 (~0.72x Dog #1, spotted puppy!)
      const scale1 = dsCfg.dog1Scale !== undefined ? Number(dsCfg.dog1Scale) : 0.78;
      const scale2 = dsCfg.dog2Scale !== undefined ? Number(dsCfg.dog2Scale) : 0.56;

      // Helper for smooth playful circle orbit in right yard (+Z): x ∈ [4.9..7.9], z ∈ [4.45..6.65]
      const rx1 = 1.42, rz1 = 0.96;
      const rx2 = 1.28, rz2 = 0.88;
      const omega = 4.35; // ~0.97 crisp circle loop over 1.40s, finishing right near the yard gateway!
      const theta0 = -Math.PI * 0.5 - 1.40 * omega; // guarantees Dog #1 arrives at front-edge (z = yardZ - rz1) at d = 1.40s!

      function yardPos(theta, rx, rz) {
        const x = yardX + Math.cos(theta) * rx;
        const z = yardZ + Math.sin(theta) * rz;
        const vx = -Math.sin(theta) * rx;
        const vz = Math.cos(theta) * rz;
        return { x, z, yaw: Math.atan2(vx, vz) };
      }

      // --- Dog #1 (Golden Chó vàng) ---
      let d1 = { visible: true, x: yardX, z: yardZ, yaw: -Math.PI, runSpeed: 1.2, headYaw: 0, headRoll: 0, lookUp: 0, tailWag: 1.0, scale: scale1 };
      if (d <= 1.40) {
        const th1 = theta0 + d * omega;
        const yp = yardPos(th1, rx1, rz1);
        d1.x = yp.x;
        d1.z = yp.z;
        d1.yaw = yp.yaw;
        d1.runSpeed = 1.28;
        d1.tailWag = 1.15;
      } else if (d <= 2.40) {
        // Dashes briskly out RIGHT (+Z) -> LEFT (-Z) across the road well ahead of Anh Nam!
        const p = (d - 1.40) / 1.00;
        const startZ = yardZ - rz1; // +4.59
        const x0 = yardX;
        const x1 = crossX + 0.65;
        const nx = lerp(x0, x1, smoothstep(0, 1, p));
        const nz = lerp(startZ, leftExitZ + 0.45, p);
        const vx = (x1 - x0) * 0.9;
        const vz = (leftExitZ + 0.45) - startZ;
        d1.x = nx;
        d1.z = nz;
        d1.yaw = Math.atan2(vx, vz);
        d1.runSpeed = 1.55;
        d1.tailWag = 1.1;
      } else {
        // Trots happily along opposite (-Z) grassy shoulder & looks playfully back for buddy Dog #2!
        const p = clamp((d - 2.40) / 2.30, 0, 1);
        const startX = crossX + 0.65;
        d1.x = lerp(startX, startX + 1.15, smoothstep(0, 0.55, p));
        d1.z = lerp(leftExitZ + 0.45, leftExitZ - 0.15, smoothstep(0, 0.55, p));
        d1.yaw = lerp(-Math.PI * 0.85, Math.PI * 0.18, smoothstep(0.25, 0.72, p));
        d1.runSpeed = (1 - smoothstep(0.45, 0.65, p)) * 0.85;
        d1.tailWag = 1.1;
      }

      // --- Dog #2 (Smaller White-and-Black Spotted Puppy Chó đốm) ---
      let d2 = { visible: true, x: yardX, z: yardZ, yaw: -Math.PI, runSpeed: 1.2, headYaw: 0, headRoll: 0, lookUp: 0, tailWag: 1.0, scale: scale2 };
      const lagAngle = 1.25; // trails joyfully right behind Dog #1 on the yard circle!
      if (d <= 2.40) {
        if (d <= 1.40) {
          // Chasing Dog #1 in joyful circles inside the right yard!
          const th2 = theta0 + d * omega - lagAngle;
          const yp = yardPos(th2, rx2, rz2);
          d2.x = yp.x;
          d2.z = yp.z;
          d2.yaw = yp.yaw;
          d2.runSpeed = 1.38;
          d2.tailWag = 1.2;
        } else {
          // Keeps chasing around the yard arc toward the gateway to follow Dog #1 out!
          const p = (d - 1.40) / 1.00;
          const thStart = theta0 + 1.40 * omega - lagAngle;
          const ypStart = yardPos(thStart, rx2, rz2);
          // Smooth curved approach through yard center -> right gateway mouth (crossX - 0.15, +4.05)
          const midX = yardX + 0.35;
          const midZ = yardZ + 0.25;
          const endX = crossX - 0.10;
          const endZ = 4.05;
          const omp = 1 - p;
          d2.x = omp * omp * ypStart.x + 2 * omp * p * midX + p * p * endX;
          d2.z = omp * omp * ypStart.z + 2 * omp * p * midZ + p * p * endZ;
          const vx = 2 * omp * (midX - ypStart.x) + 2 * p * (endX - midX);
          const vz = 2 * omp * (midZ - ypStart.z) + 2 * p * (endZ - midZ);
          d2.yaw = Math.atan2(vx, vz);
          d2.runSpeed = 1.32;
          d2.tailWag = 1.2;
        }
      } else if (d <= 3.40) {
        // Sprints out onto the asphalt chasing after Dog #1 (keeps >= 1 full bike length clearance from Anh Nam!)
        const p = (d - 2.40) / 1.00;
        const pEase = 1 - Math.pow(1 - p, 1.55); // brisk dash, smooth brake to a neat pause at d = 3.40!
        const pauseX = crossX - 0.45; // e.g. 4.75m (>= 3.7m from bike front tire at 0.96m!)
        const pauseZ = 0.85;
        d2.x = lerp(crossX - 0.10, pauseX, pEase);
        d2.z = lerp(4.05, pauseZ, pEase);
        d2.yaw = lerp(Math.atan2(-0.35, pauseZ - 4.05), -Math.PI * 0.88, smoothstep(0.65, 1.0, p));
        d2.runSpeed = lerp(1.52, 0.0, smoothstep(0.76, 1.0, p));
        d2.tailWag = 1.2;
      } else {
        // 3.40–4.70s: PAUSES 1 BEAT (3.40–4.05s) glancing back at Anh Nam & wagging tail happily -> runs across to LEFT (-Z) shoulder!
        const u2 = d - 3.40; // 0.00..1.30s
        const pauseX = crossX - 0.45;
        const pauseZ = 0.85;
        if (u2 <= 0.65) {
          // Cute 1-beat pause on road looking back at Anh Nam with big happy tail wag!
          const glanceIn = smoothstep(0.0, 0.22, u2);
          const glanceOut = 1 - smoothstep(0.50, 0.65, u2);
          const glance = glanceIn * glanceOut;
          d2.x = pauseX;
          d2.z = pauseZ;
          d2.yaw = -Math.PI * 0.86;
          d2.runSpeed = 0.0;
          // Body faces toward -Z (left shoulder); positive headYaw turns head cleanly back toward -X (Anh Nam!)
          d2.headYaw = 0.96 * glance;
          d2.headRoll = 0.18 * glance;
          d2.lookUp = 0.95 * glance;
          d2.tailWag = 1.35; // super joyful rapid tail wag!
        } else {
          // Continues running happily across to the opposite (-Z) shoulder to rejoin Dog #1!
          const exitP = (u2 - 0.65) / 0.65;
          const moveP = smoothstep(0.0, 1.0, exitP);
          const targetX = crossX + 0.55;
          const targetZ = leftExitZ + 0.15;
          d2.x = lerp(pauseX, targetX, moveP);
          d2.z = lerp(pauseZ, targetZ, moveP);
          d2.yaw = lerp(-Math.PI * 0.86, Math.atan2(targetX - pauseX, targetZ - pauseZ), smoothstep(0, 0.25, exitP));
          d2.runSpeed = lerp(0.4, 1.55, smoothstep(0, 0.25, exitP));
          d2.headYaw = 0;
          d2.headRoll = 0;
          d2.lookUp = 0;
          d2.tailWag = 1.25;
        }
      }

      // Allow optional manual per-dog overrides if caller wants bespoke framing
      if (dsCfg.dog1 && typeof dsCfg.dog1 === 'object') Object.assign(d1, dsCfg.dog1);
      if (dsCfg.dog2 && typeof dsCfg.dog2 === 'object') Object.assign(d2, dsCfg.dog2);

      poseVillageDog(dog1Rig, d1, 0.0);
      poseVillageDog(dog2Rig, d2, 1.85);
    }

    // --- 4. Imposing Oncoming Cargo Truck (Tip 3 💥 & ✅) ---
    const tCfg = truck && typeof truck === 'object' ? truck : { visible: false };
    truckRig.group.visible = Boolean(tCfg.visible);
    if (truckRig.group.visible) {
      const tx = tCfg.x !== undefined ? Number(tCfg.x) : 9.5;
      const tz = tCfg.z !== undefined ? Number(tCfg.z) : LEFT_LANE_Z;
      const tyaw = tCfg.yaw !== undefined ? Number(tCfg.yaw) : 0;
      const hl = clamp(tCfg.headlights !== undefined ? tCfg.headlights : 0.85, 0, 1);
      const hb = clamp(tCfg.hornBlast !== undefined ? tCfg.hornBlast : 0.0, 0, 1);

      truckRig.group.position.set(tx, 0, tz);
      truckRig.group.rotation.y = tyaw;

      const spin = tCfg.wheelSpin !== undefined ? Number(tCfg.wheelSpin) : -tx / 0.46;
      for (const w of truckRig.wheels) w.rotation.z = spin;

      mats.truckHeadlight.emissiveIntensity = 0.4 + hl * 3.4;
      truckFlareMat.opacity = hl * 0.86;
      for (const fl of truckRig.headlightFlares) {
        fl.visible = hl > 0.05;
        fl.scale.setScalar(0.7 + hl * 0.7);
      }

      truckRig.truckHornGroup.visible = hb > 0.02;
      if (truckRig.truckHornGroup.visible) {
        for (const r of truckRig.hornRings) {
          const ph = modPositive(safeT * 3.4 + r.index / 3, 1);
          r.mesh.position.x = -2.65 - ph * 3.6;
          r.mesh.scale.setScalar(0.65 + ph * 2.8);
          r.mat.opacity = hb * Math.sin(ph * Math.PI) * 0.88;
        }
      }
    }

    // --- 5. Vietnamese Traffic Police Officer & Digital Breathalyzer (Tip 9 ③) ---
    const pCfg = police && typeof police === 'object' ? police : { visible: false };
    policeRig.group.visible = Boolean(pCfg.visible);
    if (policeRig.group.visible) {
      const px = pCfg.x !== undefined ? Number(pCfg.x) : 4.2;
      const pz = pCfg.z !== undefined ? Number(pCfg.z) : 2.95;
      const pyaw = pCfg.yaw !== undefined ? Number(pCfg.yaw) : Math.PI * 0.78;
      const armRaise = clamp(pCfg.armRaise !== undefined ? pCfg.armRaise : 0.65, 0, 1);

      policeRig.group.position.set(px, 0, pz);
      policeRig.group.rotation.y = pyaw;
      policeRig.rightArmPivot.rotation.z = lerp(-0.55, 0.12, armRaise);
      policeRig.leftArmPivot.rotation.z = Math.sin(safeT * 2.5) * 0.08;
    }

    const brCfg = breathalyzer && typeof breathalyzer === 'object' ? breathalyzer : { visible: false };
    breathRig.group.visible = Boolean(brCfg.visible);
    if (breathRig.group.visible) {
      breathRig.group.position.set(
        brCfg.x !== undefined ? Number(brCfg.x) : 1.15,
        brCfg.y !== undefined ? Number(brCfg.y) : 1.32,
        brCfg.z !== undefined ? Number(brCfg.z) : effBikeZ + 0.12
      );
      breathRig.group.rotation.set(
        brCfg.rotX !== undefined ? Number(brCfg.rotX) : 0,
        brCfg.rotY !== undefined ? Number(brCfg.rotY) : 0,
        brCfg.rotZ !== undefined ? Number(brCfg.rotZ) : 0
      );
      breathRig.group.scale.setScalar(brCfg.scale !== undefined ? Number(brCfg.scale) : 1.45);
      const glow = clamp(brCfg.passGlow !== undefined ? brCfg.passGlow : 1.0, 0, 1);
      breathRig.screenRenderer.update({
        reading: brCfg.reading !== undefined ? String(brCfg.reading) : '0.00',
        passGlow: glow,
      });
      breathRig.passLedMat.emissiveIntensity = 0.6 + glow * 2.8;
    }

    // --- 6. Deterministic Dramatic VFX ---
    const fxObj = fx && typeof fx === 'object' ? fx : {};
    setFX({
      t: safeT,
      bikeX,
      bikeY,
      bikeZ: effBikeZ,
      bikeYaw,
      brakeSmoke: brakeSmoke !== undefined ? brakeSmoke : fxObj.brakeSmoke || 0,
      rainIntensity: rainIntensity !== undefined ? rainIntensity : fxObj.rainIntensity || 0,
      hornPulse: hornPulse !== undefined ? hornPulse : fxObj.hornPulse || 0,
      hornStyle: hornStyle !== undefined ? hornStyle : fxObj.hornStyle || 'safe',
      nightGlare: nightGlare !== undefined ? nightGlare : fxObj.nightGlare || 0,
      nightCarX: nightCarX !== undefined ? nightCarX : fxObj.nightCarX,
      nightCarZ: nightCarZ !== undefined ? nightCarZ : fxObj.nightCarZ,
      mothSwarm: mothSwarm !== undefined ? mothSwarm : fxObj.mothSwarm || 0,
      visorMoths: visorMoths !== undefined ? visorMoths : fxObj.visorMoths || 0,
      visorMothCenter: visorMothCenter !== undefined ? visorMothCenter : fxObj.visorMothCenter,
      exhaustSputter: exhaustSputter !== undefined ? exhaustSputter : fxObj.exhaustSputter || 0,
      tireSkid: tireSkid !== undefined ? tireSkid : fxObj.tireSkid || 0,
      mudSplash:
        mudSplash !== undefined
          ? mudSplash
          : mudBounce !== undefined
            ? mudBounce
            : fxObj.mudSplash || fxObj.mudBounce || 0,
      engineBrakeChevrons:
        engineBrakeChevrons !== undefined ? engineBrakeChevrons : fxObj.engineBrakeChevrons || 0,
    });
  }

  // Initialize everything cleanly hidden at t=0
  setState({ t: 0 });

  return {
    root,
    bikeFXGroup,
    mats,
    setState,
    setFX,
    parts: {
      buffaloesGroup,
      buffaloHerd,
      farmerRig,
      dogsGroup,
      dog1Rig,
      dog2Rig,
      dogRig: dog1Rig,
      truckRig,
      policeRig,
      breathRig,
      nightGlareGroup,
      nightCarGroup,
    },
  };
}
