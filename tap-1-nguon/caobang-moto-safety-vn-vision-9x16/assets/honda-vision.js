/**
 * Honda Vision 110cc Automatic Scooter + Smart Key System (Three.js r186)
 * Authentic Vietnamese rental scooter model for "Mẹo Đi Xe Máy An Toàn Cao Bằng — Sen's Homestay"
 *
 * Coordinate System (1:1 meters):
 *   +X = Forward, +Y = Up (tires flush at y = 0.000), +Z = Right, -Z = Left
 *
 * Authentic Honda Vision 110cc Features:
 *   - Sleek Pearl White clearcoat bodywork + matte-black inner apron, flat step-through footboard,
 *     contoured black scooter seat, black CVT case + eSP airbox (left), upswept black muffler (right),
 *     pearl-white rear grab rail, and crisp metallic "VISION" side badges.
 *   - 14-inch 5-split-spoke (10 Y-spoke) silver alloy wheels.
 *   - Perforated stainless front disc brake rotor + gold-bronze hydraulic caliper (left fork leg)
 *     with thermal cherry-orange-red overheat glow (`brakeHeat: 0..1`).
 *   - BOTH brake levers on handlebars (right = front disc brake, left = rear drum brake),
 *     ZERO gear pedal, ZERO foot brake pedal, ZERO N-1-2-3-4 gear indicator lights.
 *   - Authentic Honda Smart Key rotary knob panel (`I` ON at ~8:15 o'clock, `O` OFF at 6 o'clock,
 *     `PUSH` + padlock bottom-right, power icon top-right, vertical `SEAT` rocker on right,
 *     crisp white pointer indicator line on black rotary knob, glowing blue LED halo when ON).
 *   - Vietnamese handlebar smartphone GPS (`ĐƯỜNG NHỰA CHÍNH` / `LỐI TẮT ĐẤT` / `BẢN ĐỒ OFFLINE`).
 *   - Blazing 2.2 Hz deterministic amber turn-signal halos (front & rear) + dashboard indicator arrows.
 *
 * 100% deterministic — zero randomness, zero timers, zero RAF.
 */

export const BODY_PRESETS = {
  pearlWhite: { body: 0xf4f6f9, accent: 0x1b1e24, label: 'Trắng Ngọc Trai' },
  matteBronze: { body: 0x7b6b5c, accent: 0x1d1a18, label: 'Nâu Nhám' },
  obsidianBlack: { body: 0x1e222a, accent: 0x14171d, label: 'Đen Nhám' },
};

// ==================== PROCEDURAL GEOMETRY HELPERS ====================

function buildClosedLoft(THREE, rings) {
  const numRings = rings.length;
  const segs = rings[0].length;
  const positions = [];
  const indices = [];

  for (let i = 0; i < numRings; i++) {
    for (let j = 0; j < segs; j++) {
      const p = rings[i][j];
      positions.push(p.x, p.y, p.z);
    }
  }
  for (let i = 0; i < numRings - 1; i++) {
    for (let j = 0; j < segs; j++) {
      const jNext = (j + 1) % segs;
      const a = i * segs + j;
      const b = (i + 1) * segs + j;
      const c = (i + 1) * segs + jNext;
      const d = i * segs + jNext;
      indices.push(a, b, d, b, c, d);
    }
  }

  const startCenterIdx = positions.length / 3;
  const c0 = new THREE.Vector3();
  for (let j = 0; j < segs; j++) c0.add(rings[0][j]);
  c0.divideScalar(segs);
  positions.push(c0.x, c0.y, c0.z);
  for (let j = 0; j < segs; j++) {
    indices.push(startCenterIdx, j, (j + 1) % segs);
  }

  const endCenterIdx = positions.length / 3;
  const c1 = new THREE.Vector3();
  const lastBase = (numRings - 1) * segs;
  for (let j = 0; j < segs; j++) c1.add(rings[numRings - 1][j]);
  c1.divideScalar(segs);
  positions.push(c1.x, c1.y, c1.z);
  for (let j = 0; j < segs; j++) {
    indices.push(endCenterIdx, lastBase + ((j + 1) % segs), lastBase + j);
  }

  // Auto-guarantee strictly outward-facing triangle winding (signed volume >= 0)!
  let signedVol = 0;
  for (let k = 0; k < indices.length; k += 3) {
    const i0 = indices[k] * 3;
    const i1 = indices[k + 1] * 3;
    const i2 = indices[k + 2] * 3;
    const x0 = positions[i0], y0 = positions[i0 + 1], z0 = positions[i0 + 2];
    const x1 = positions[i1], y1 = positions[i1 + 1], z1 = positions[i1 + 2];
    const x2 = positions[i2], y2 = positions[i2 + 1], z2 = positions[i2 + 2];
    signedVol += x0 * (y1 * z2 - z1 * y2) + y0 * (z1 * x2 - x1 * z2) + z0 * (x1 * y2 - y1 * x2);
  }
  if (signedVol < 0) {
    for (let k = 0; k < indices.length; k += 3) {
      const tmp = indices[k + 1];
      indices[k + 1] = indices[k + 2];
      indices[k + 2] = tmp;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildThickSheet(THREE, grid, thickness = 0.012) {
  const rows = grid.length;
  const cols = grid[0].length;
  const normals = [];
  const tU = new THREE.Vector3();
  const tV = new THREE.Vector3();

  for (let i = 0; i < rows; i++) {
    const rowN = [];
    for (let j = 0; j < cols; j++) {
      const pPrevI = grid[Math.max(0, i - 1)][j];
      const pNextI = grid[Math.min(rows - 1, i + 1)][j];
      const pPrevJ = grid[i][Math.max(0, j - 1)];
      const pNextJ = grid[i][Math.min(cols - 1, j + 1)];
      tU.subVectors(pNextI, pPrevI);
      tV.subVectors(pNextJ, pPrevJ);
      const n = new THREE.Vector3().crossVectors(tU, tV);
      if (n.lengthSq() < 1e-10) n.set(0, 1, 0);
      else n.normalize();
      rowN.push(n);
    }
    normals.push(rowN);
  }

  const positions = [];
  const uvs = [];
  const halfT = thickness * 0.5;
  const tmp = new THREE.Vector3();

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      tmp.copy(grid[i][j]).addScaledVector(normals[i][j], halfT);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(i / (rows - 1), j / (cols - 1));
    }
  }
  const backOffset = rows * cols;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      tmp.copy(grid[i][j]).addScaledVector(normals[i][j], -halfT);
      positions.push(tmp.x, tmp.y, tmp.z);
      uvs.push(i / (rows - 1), j / (cols - 1));
    }
  }

  const indices = [];
  const idxF = (i, j) => i * cols + j;
  const idxB = (i, j) => backOffset + i * cols + j;

  for (let i = 0; i < rows - 1; i++) {
    for (let j = 0; j < cols - 1; j++) {
      indices.push(idxF(i, j), idxF(i + 1, j), idxF(i + 1, j + 1));
      indices.push(idxF(i, j), idxF(i + 1, j + 1), idxF(i, j + 1));
      indices.push(idxB(i, j), idxB(i + 1, j + 1), idxB(i + 1, j));
      indices.push(idxB(i, j), idxB(i, j + 1), idxB(i + 1, j + 1));
    }
  }
  for (let j = 0; j < cols - 1; j++) {
    indices.push(idxF(0, j), idxF(0, j + 1), idxB(0, j + 1), idxF(0, j), idxB(0, j + 1), idxB(0, j));
    indices.push(
      idxF(rows - 1, j),
      idxB(rows - 1, j + 1),
      idxF(rows - 1, j + 1),
      idxF(rows - 1, j),
      idxB(rows - 1, j),
      idxB(rows - 1, j + 1)
    );
  }
  for (let i = 0; i < rows - 1; i++) {
    indices.push(idxF(i, 0), idxB(i + 1, 0), idxF(i + 1, 0), idxF(i, 0), idxB(i, 0), idxB(i + 1, 0));
    indices.push(
      idxF(i, cols - 1),
      idxF(i + 1, cols - 1),
      idxB(i + 1, cols - 1),
      idxF(i, cols - 1),
      idxB(i + 1, cols - 1),
      idxB(i, cols - 1)
    );
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function makeStrut(THREE, pA, pB, rA, rB, material, radialSegs = 12) {
  const dir = new THREE.Vector3().subVectors(pB, pA);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(rB, rA, len, radialSegs);
  const mesh = new THREE.Mesh(geo, material);
  mesh.position.addVectors(pA, pB).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function makeHelixSpring(THREE, pA, pB, radius, wireRadius, turns, material) {
  const dir = new THREE.Vector3().subVectors(pB, pA);
  const len = dir.length();
  const up = dir.clone().normalize();
  const ref = Math.abs(up.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const uAxis = new THREE.Vector3().crossVectors(up, ref).normalize();
  const vAxis = new THREE.Vector3().crossVectors(up, uAxis).normalize();

  const pts = [];
  const totalSteps = turns * 14;
  for (let i = 0; i <= totalSteps; i++) {
    const u = i / totalSteps;
    const ang = u * turns * Math.PI * 2;
    const p = pA
      .clone()
      .addScaledVector(up, u * len)
      .addScaledVector(uAxis, Math.cos(ang) * radius)
      .addScaledVector(vAxis, Math.sin(ang) * radius);
    pts.push(p);
  }
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), totalSteps, wireRadius, 6, false), material);
  mesh.castShadow = true;
  return mesh;
}

function createRadialGlowTexture(THREE, innerColor, midColor, outerColor) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0.0, innerColor);
  g.addColorStop(0.45, midColor);
  g.addColorStop(1.0, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHighlightHalo(THREE, radius = 0.075, tube = 0.0045, colorHex = 0x38e8ff) {
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 32), mat);
  mesh.visible = false;
  return { mesh, mat };
}

// ==================== PROCEDURAL CANVAS TEXTURES ====================

/**
 * Authentic Honda Vision 110 Smart Key Ignition Faceplate CanvasTexture
 * Matching reference:
 *   - Left (~8:15 o'clock): crisp white "I" (ON) + small "SEAT" below
 *   - Bottom (6:00 o'clock): crisp white "O" (OFF) + dot
 *   - Bottom-right (~4:30 o'clock): curved arrow + "PUSH" + padlock icon
 *   - Top-right (~1:30 o'clock): power icon
 */
function createSmartKeyFaceplateTexture(THREE) {
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Matte textured dark charcoal panel background
  ctx.fillStyle = '#15181e';
  ctx.fillRect(0, 0, W, H);

  // Subtle recessed border frame around knob plate
  ctx.strokeStyle = '#313742';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(14, 14, W - 28, H - 28, 48);
  ctx.stroke();

  // Inner dial ring guide around smaller knob well (leaves generous clean margin for ALL markings!)
  const cx = 248;
  const cy = 236;
  ctx.strokeStyle = '#2d3440';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 134, 0, Math.PI * 2);
  ctx.stroke();

  // 1. "I" (ON) marking on LEFT (exact 9:00 o'clock aligned with knob center cy=236!)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(46, 205, 16, 62);
  ctx.beginPath();
  ctx.arc(82, 236, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // 2. Small "SEAT" notch label at ~7:30 o'clock (clear of both 9:00 "I" and 6:00 "O"!)
  ctx.fillStyle = '#dce4ee';
  ctx.font = '800 26px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEAT', 112, 396);
  ctx.beginPath();
  ctx.moveTo(124, 356);
  ctx.lineTo(135, 372);
  ctx.lineTo(114, 372);
  ctx.closePath();
  ctx.fill();

  // 3. "O" (OFF) marking at BOTTOM (6:00 o'clock — 100% unobstructed below white knob pointer!)
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, 412, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.arc(cx, 456, 22, 0, Math.PI * 2);
  ctx.stroke();

  // 4. Curved arrow + "PUSH" + padlock icon at BOTTOM-RIGHT (~4:30 o'clock)
  ctx.strokeStyle = '#eef4fa';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, 174, 0.44, 0.96);
  ctx.stroke();
  ctx.fillStyle = '#eef4fa';
  ctx.beginPath();
  ctx.moveTo(cx + Math.cos(0.38) * 174, cy + Math.sin(0.38) * 174);
  ctx.lineTo(cx + Math.cos(0.51) * 161, cy + Math.sin(0.51) * 161);
  ctx.lineTo(cx + Math.cos(0.51) * 187, cy + Math.sin(0.51) * 187);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(376, 418);
  ctx.rotate(-0.46);
  ctx.fillStyle = '#eef4fa';
  ctx.font = '800 26px "Segoe UI", Arial, sans-serif';
  ctx.fillText('PUSH', 0, 0);
  ctx.restore();

  // Crisp white Padlock icon at ~4 o'clock
  const lx = 442;
  const ly = 336;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(lx, ly - 16, 13, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(lx - 18, ly - 14, 36, 32, 6);
  ctx.fill();
  ctx.fillStyle = '#15181e';
  ctx.beginPath();
  ctx.arc(lx, ly + 1, 5, 0, Math.PI * 2);
  ctx.fill();

  // 5. Power icon (⏻) at TOP-RIGHT (~1:30 o'clock)
  const px = 428;
  const py = 78;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(px, py, 24, -Math.PI * 0.25, Math.PI * 1.25);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(px, py - 30);
  ctx.lineTo(px, py - 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSeatButtonTexture(THREE) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1b1f26';
  ctx.fillRect(0, 0, 128, 256);
  ctx.strokeStyle = '#2d333d';
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 116, 244);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 34px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SEAT', 64, 178);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Perforated Stainless Front Disc Brake Rotor Texture (Honda Vision 110cc!)
 */
function createDiscRotorTexture(THREE) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S;
  c.height = S;
  const ctx = c.getContext('2d');
  const cx = S * 0.5;
  const cy = S * 0.5;

  ctx.clearRect(0, 0, S, S);

  // Outer stainless braking surface ring
  const grad = ctx.createRadialGradient(cx, cy, 115, cx, cy, 248);
  grad.addColorStop(0.0, '#78808c');
  grad.addColorStop(0.24, '#c4ccd6');
  grad.addColorStop(0.55, '#dfe6ef');
  grad.addColorStop(0.85, '#bac3ce');
  grad.addColorStop(1.0, '#8d96a3');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 246, 0, Math.PI * 2);
  ctx.arc(cx, cy, 126, 0, Math.PI * 2, true);
  ctx.fill();

  // Concentric brushed machining grooves
  ctx.strokeStyle = 'rgba(70, 78, 90, 0.28)';
  ctx.lineWidth = 2;
  for (let r = 140; r <= 236; r += 8) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Dark cooling ventilation holes arranged in classic Honda 3-hole radial arcs
  ctx.fillStyle = '#181c22';
  for (let i = 0; i < 12; i++) {
    const baseA = (i / 12) * Math.PI * 2;
    for (let k = 0; k < 3; k++) {
      const a = baseA + k * 0.085;
      const r = 158 + k * 30;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 7.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Inner carrier ring + 4 mounting bolts
  ctx.fillStyle = '#4f5763';
  ctx.beginPath();
  ctx.arc(cx, cy, 128, 0, Math.PI * 2);
  ctx.arc(cx, cy, 74, 0, Math.PI * 2, true);
  ctx.fill();

  for (let b = 0; b < 4; b++) {
    const a = (b / 4) * Math.PI * 2 + Math.PI * 0.25;
    ctx.fillStyle = '#cfd7e2';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d333c';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 100, cy + Math.sin(a) * 100, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Clean Honda Vision 110cc Automatic Scooter Dashboard (ZERO gear lights, clean CVT layout!)
 */
function createVisionDashboardRenderer(THREE) {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  function draw({
    speed = 0,
    fuelLevel = 0.85,
    lowFuelBlinkOn = false,
    batteryLow = 0,
    powerFactor = 1.0,
    leftBlinker = false,
    rightBlinker = false,
    headlight = false,
    ignitionOn = true,
  } = {}) {
    const fuelB = Math.round(THREE.MathUtils.clamp(fuelLevel, 0, 1) * 50);
    const batB = Math.round(THREE.MathUtils.clamp(batteryLow, 0, 1) * 20);
    const powB = Math.round(THREE.MathUtils.clamp(powerFactor, 0, 1) * 20);
    const key = `${Math.round(speed * 2)}|${fuelB}|${lowFuelBlinkOn ? 1 : 0}|${batB}|${powB}|${leftBlinker ? 1 : 0}|${rightBlinker ? 1 : 0}|${headlight ? 1 : 0}|${ignitionOn ? 1 : 0}`;
    if (key === lastKey) return;
    lastKey = key;

    const pf = ignitionOn ? THREE.MathUtils.clamp(powerFactor, 0, 1) : 0;

    // Sculpted dark instrument face
    ctx.fillStyle = '#0c1016';
    ctx.fillRect(0, 0, W, H);

    // Metallic brushed silver bezel surround
    ctx.strokeStyle = '#333b47';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(18, 18, W - 36, H - 36, 90);
    ctx.stroke();

    // Left / Right Green Turn Signal Arrows
    const drawArrow = (x, y, dir, active) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.moveTo(dir * 32, 0);
      ctx.lineTo(dir * 2, -22);
      ctx.lineTo(dir * 2, -10);
      ctx.lineTo(-dir * 28, -10);
      ctx.lineTo(-dir * 28, 10);
      ctx.lineTo(dir * 2, 10);
      ctx.lineTo(dir * 2, 22);
      ctx.closePath();
      ctx.fillStyle = active && pf > 0.15 ? '#22ff6a' : '#1b2a22';
      ctx.fill();
      ctx.restore();
    };
    drawArrow(165, 96, -1, leftBlinker);
    drawArrow(859, 96, 1, rightBlinker);

    // Smart Key Amber Icon (top-left) & High-beam Blue Icon (top-right)
    ctx.fillStyle = pf > 0.2 ? `rgba(255, 194, 48, ${0.4 + 0.6 * pf})` : '#262116';
    ctx.font = '800 26px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KEY', 252, 96);

    ctx.fillStyle = headlight && pf > 0.2 ? `rgba(74, 178, 255, ${0.4 + 0.6 * pf})` : '#172330';
    ctx.beginPath();
    ctx.arc(772, 96, 15, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fill();

    // Center Analog Speedometer Arc (0 - 140 km/h)
    const cx = 512;
    const cy = 284;
    const R = 198;
    const startA = Math.PI * 0.86;
    const endA = Math.PI * 2.14;

    ctx.strokeStyle = pf > 0.15 ? `rgba(220, 234, 248, ${0.28 + 0.52 * pf})` : '#242b36';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, R, startA, endA);
    ctx.stroke();

    // Speed ticks & numbers
    for (let v = 0; v <= 140; v += 10) {
      const u = v / 140;
      const a = startA + u * (endA - startA);
      const major = v % 20 === 0;
      const rIn = major ? R - 26 : R - 14;
      ctx.strokeStyle =
        v >= 80
          ? pf > 0.15
            ? `rgba(255, 96, 72, ${0.35 + 0.65 * pf})`
            : '#3d1c1c'
          : pf > 0.15
            ? `rgba(242, 248, 255, ${0.3 + 0.7 * pf})`
            : '#2c3440';
      ctx.lineWidth = major ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * rIn, cy + Math.sin(a) * rIn);
      ctx.lineTo(cx + Math.cos(a) * (R - 2), cy + Math.sin(a) * (R - 2));
      ctx.stroke();

      if (major) {
        ctx.fillStyle = pf > 0.15 ? `rgba(245, 250, 255, ${0.3 + 0.7 * pf})` : '#313a46';
        ctx.font = '800 32px "Segoe UI", Arial, sans-serif';
        ctx.fillText(String(v), cx + Math.cos(a) * (R - 56), cy + Math.sin(a) * (R - 56));
      }
    }

    // "km/h" label
    ctx.fillStyle = pf > 0.15 ? `rgba(170, 192, 218, ${0.35 + 0.65 * pf})` : '#2a323e';
    ctx.font = '700 26px "Segoe UI", Arial, sans-serif';
    ctx.fillText('km/h', cx, cy - 52);

    // Lower Digital LCD Panel (Fuel bar E -> F + ODO + Low Battery Warning — ZERO gear numbers!)
    const lcdX = 368;
    const lcdY = 338;
    const lcdW = 288;
    const lcdH = 112;
    ctx.fillStyle = pf > 0.08 ? `rgba(48, 128, 185, ${0.22 + 0.72 * pf})` : '#121820';
    ctx.beginPath();
    ctx.roundRect(lcdX, lcdY, lcdW, lcdH, 16);
    ctx.fill();
    ctx.strokeStyle = '#384658';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (pf > 0.08) {
      const f = THREE.MathUtils.clamp(fuelLevel, 0, 1);
      const isLowFuel = f < 0.16;
      const segs = 6;
      const litSegs = Math.max(isLowFuel ? (lowFuelBlinkOn ? 1 : 0) : 1, Math.round(f * segs));

      // E ... F Fuel Bar Segments
      ctx.fillStyle = isLowFuel && lowFuelBlinkOn ? '#ff3b3b' : '#0b1824';
      ctx.font = '900 24px "Segoe UI", Arial, sans-serif';
      ctx.fillText('E', lcdX + 26, lcdY + 34);
      ctx.fillStyle = '#0b1824';
      ctx.fillText('F', lcdX + lcdW - 26, lcdY + 34);

      for (let i = 0; i < segs; i++) {
        const sx = lcdX + 48 + i * 32;
        const on = i < litSegs;
        ctx.fillStyle = on
          ? i === 0 && isLowFuel
            ? '#ff3b3b'
            : '#0a1c2e'
          : 'rgba(10, 28, 46, 0.20)';
        ctx.fillRect(sx, lcdY + 18, 25, 28);
      }

      // Odometer readout
      ctx.fillStyle = '#0a1c2e';
      ctx.font = '800 30px "Consolas", monospace';
      ctx.fillText('01284 km', cx, lcdY + 82);
    }

    // Glowing Red Speedometer Needle
    const clampedSpeed = THREE.MathUtils.clamp(speed, 0, 140);
    const nAng = startA + (clampedSpeed / 140) * (endA - startA);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(nAng);
    ctx.fillStyle = pf > 0.15 ? '#ff3828' : '#7a2520';
    ctx.beginPath();
    ctx.moveTo(-24, -7);
    ctx.lineTo(R - 32, -3);
    ctx.lineTo(R - 20, 0);
    ctx.lineTo(R - 32, 3);
    ctx.lineTo(-24, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Center needle hub cap
    ctx.fillStyle = '#262d38';
    ctx.beginPath();
    ctx.arc(cx, cy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5c6675';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Dimming battery drain overlay
    if (pf < 0.99) {
      ctx.fillStyle = `rgba(6, 9, 14, ${(1 - pf) * 0.78})`;
      ctx.fillRect(0, 0, W, H);
    }

    texture.needsUpdate = true;
  }

  draw({ speed: 0, fuelLevel: 0.85, ignitionOn: true });
  return { texture, update: draw };
}

/**
 * Vietnamese Handlebar Smartphone GPS Screen Renderer (`route` | `shortcut` | `offline` | `photo` | `off`)
 */
function createVnPhoneScreenRenderer(THREE) {
  const W = 256;
  const H = 480;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';

  function draw({ mode = 'route', progress = 0 } = {}) {
    const pBucket = Math.round(THREE.MathUtils.clamp(progress, 0, 1) * 16);
    const key = `${mode}|${pBucket}`;
    if (key === lastKey) return;
    lastKey = key;

    ctx.fillStyle = '#0c1118';
    ctx.fillRect(0, 0, W, H);

    if (mode === 'off') {
      texture.needsUpdate = true;
      return;
    }

    if (mode === 'photo') {
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#ff8e53');
      sky.addColorStop(0.5, '#ffca7a');
      sky.addColorStop(1, '#2a4a38');
      ctx.fillStyle = sky;
      ctx.fillRect(10, 42, W - 20, H - 120);
      ctx.fillStyle = '#1f362d';
      ctx.beginPath();
      ctx.moveTo(10, 310);
      ctx.lineTo(74, 175);
      ctx.lineTo(132, 255);
      ctx.lineTo(192, 148);
      ctx.lineTo(246, 310);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(W * 0.5, H - 40, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(W * 0.5, H - 40, 16, 0, Math.PI * 2);
      ctx.fill();
      texture.needsUpdate = true;
      return;
    }

    const isShortcut = mode === 'shortcut';
    const isOffline = mode === 'offline';

    // Map canvas background
    ctx.fillStyle = '#dfe8dc';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c8dcc0';
    ctx.fillRect(0, 0, W, 160);
    ctx.fillRect(148, 170, 108, 185);

    // Main paved highway (blue route)
    ctx.strokeStyle = isShortcut ? '#8a99ad' : '#1b76ff';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(86, H - 30);
    ctx.quadraticCurveTo(82, 260, 114, 155);
    ctx.quadraticCurveTo(134, 96, 128, 36);
    ctx.stroke();

    // Red dirt shortcut branch to right when in shortcut mode
    if (isShortcut) {
      ctx.strokeStyle = '#e63228';
      ctx.lineWidth = 18;
      ctx.setLineDash([16, 10]);
      ctx.beginPath();
      ctx.moveTo(92, 310);
      ctx.quadraticCurveTo(165, 285, 224, 192);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Rider navigation chevron
    ctx.fillStyle = '#1462e8';
    ctx.beginPath();
    ctx.arc(90, 340, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Top Navigation Banner (100% Vietnamese!)
    ctx.fillStyle = isShortcut ? '#c91e1e' : isOffline ? '#0c7a56' : '#135bd4';
    ctx.fillRect(0, 0, W, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 22px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isShortcut ? 'LỐI TẮT ĐẤT' : isOffline ? 'BẢN ĐỒ OFFLINE' : 'ĐƯỜNG NHỰA CHÍNH', W * 0.5, 42);

    // Bottom Status Strip (100% Vietnamese!)
    ctx.fillStyle = '#111824';
    ctx.fillRect(0, H - 92, W, 92);
    ctx.fillStyle = isShortcut ? '#ff5959' : '#2be890';
    ctx.font = '900 22px "Segoe UI", Arial, sans-serif';
    ctx.fillText(isShortcut ? 'SAI ĐƯỜNG ✕' : isOffline ? 'KHÔNG CẦN SÓNG' : 'ĐÚNG TUYẾN ✓', W * 0.5, H - 46);

    texture.needsUpdate = true;
  }

  draw({ mode: 'route', progress: 0 });
  return { texture, update: draw };
}

/**
 * Crisp Metallic "VISION" Side Emblem Texture (mounted on Pearl White rear quarter panels)
 */
function createVisionBadgeTexture(THREE) {
  const W = 512;
  const H = 128;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // Sleek italic metallic silver-chrome "VISION" script
  ctx.save();
  ctx.translate(W * 0.5, H * 0.54);
  ctx.transform(1, 0, -0.22, 1, 0, 0);
  const grad = ctx.createLinearGradient(0, -34, 0, 34);
  grad.addColorStop(0.0, '#6e7782');
  grad.addColorStop(0.45, '#cfd6df');
  grad.addColorStop(0.55, '#464e59');
  grad.addColorStop(1.0, '#8e97a3');
  ctx.fillStyle = grad;
  ctx.font = '900 72px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('VISION', 0, 0);
  ctx.strokeStyle = 'rgba(20, 24, 30, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeText('VISION', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLicensePlateTexture(THREE, line1 = '11-B1', line2 = '286.88') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#f6f8fa';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = '#181c22';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 240, 176);
  ctx.fillStyle = '#14181e';
  ctx.font = '900 62px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(line1, 128, 62);
  ctx.fillText(line2, 128, 134);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ==================== 14-INCH 5-SPLIT-SPOKE ALLOY WHEEL ====================

function buildVisionAlloyWheel(
  THREE,
  {
    tireRadius = 0.262,
    tireSection = 0.048,
    mats,
    hasDiscBrake = false,
    discMat = null,
    heatAuraMat = null,
  }
) {
  const group = new THREE.Group();
  const rimOuterR = tireRadius - tireSection * 1.15;
  const rimInnerR = rimOuterR - 0.017;

  // 1. Rounded Pneumatic Scooter Tire
  const tireCenterR = tireRadius - tireSection;
  const tireGeo = new THREE.TorusGeometry(tireCenterR, tireSection, 18, 42);
  tireGeo.scale(1, 1, 0.94);
  const tire = new THREE.Mesh(tireGeo, mats.rubber);
  tire.castShadow = true;
  tire.receiveShadow = true;
  group.add(tire);

  // 2. Bright Silver Cast Alloy Rim Barrel
  const rimGeo = new THREE.CylinderGeometry(rimOuterR, rimOuterR, 0.068, 36, 1, true);
  rimGeo.rotateX(Math.PI / 2);
  group.add(new THREE.Mesh(rimGeo, mats.alloySilver));

  const rimInnerGeo = new THREE.CylinderGeometry(rimInnerR, rimInnerR, 0.066, 36, 1, true);
  rimInnerGeo.rotateX(Math.PI / 2);
  group.add(new THREE.Mesh(rimInnerGeo, mats.alloyDark));

  for (const s of [-1, 1]) {
    const lip = new THREE.Mesh(new THREE.TorusGeometry(rimOuterR - 0.004, 0.007, 10, 36), mats.alloySilver);
    lip.position.z = s * 0.032;
    group.add(lip);
  }

  // 3. Central Hub & Iconic 5-Split-Spoke (10 Swept Y-Spokes) Honda Vision Alloy Pattern!
  const hubGeo = new THREE.CylinderGeometry(0.044, 0.044, 0.088, 20);
  hubGeo.rotateX(Math.PI / 2);
  group.add(new THREE.Mesh(hubGeo, mats.alloySilver));

  const spokeLen = rimInnerR - 0.036;
  const spokeGeo = new THREE.BoxGeometry(0.011, spokeLen, 0.015);
  for (let i = 0; i < 5; i++) {
    const baseA = (i / 5) * Math.PI * 2;
    for (const pair of [-1, 1]) {
      const sp = new THREE.Mesh(spokeGeo, mats.alloySilver);
      const a = baseA + pair * 0.13;
      const midR = 0.036 + spokeLen * 0.5;
      sp.position.set(Math.cos(a) * midR, Math.sin(a) * midR, 0);
      sp.rotation.z = a - Math.PI * 0.5 + pair * 0.14;
      sp.castShadow = true;
      group.add(sp);
    }
  }

  // 4. Perforated Stainless Front Disc Brake Rotor (mounted on LEFT -Z side of front wheel!)
  if (hasDiscBrake && discMat) {
    const discR = 0.112;
    const discGeo = new THREE.CylinderGeometry(discR, discR, 0.006, 32);
    discGeo.rotateX(Math.PI / 2);
    const discEdge = new THREE.Mesh(discGeo, discMat);
    discEdge.position.z = -0.056;
    group.add(discEdge);

    // Dual textured faces with crisp radial ventilation holes
    const faceGeo = new THREE.CircleGeometry(discR, 32);
    const faceL = new THREE.Mesh(faceGeo, discMat);
    faceL.position.z = -0.060;
    faceL.rotation.y = Math.PI;
    group.add(faceL);

    const faceR = new THREE.Mesh(faceGeo, discMat);
    faceR.position.z = -0.052;
    group.add(faceR);

    // Thermal cherry-orange-red heat glow aura around overheated front disc!
    if (heatAuraMat) {
      const heatGroup = new THREE.Group();
      heatGroup.visible = false;
      for (const zOff of [-0.068, -0.044]) {
        const aura = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.28), heatAuraMat);
        aura.position.z = zOff;
        heatGroup.add(aura);
      }
      group.add(heatGroup);
      group.userData.heatGlowGroup = heatGroup;
    }
  }

  return group;
}

// ==================== MAIN HONDA VISION 110cc FACTORY ====================

export function createHondaVision(THREE, options = {}) {
  const preset = BODY_PRESETS[options.bodyPreset || 'pearlWhite'] || BODY_PRESETS.pearlWhite;
  const root = new THREE.Group();
  root.name = 'hondaVision110';

  const WHEEL_R = 0.262;
  const WHEEL_Y = WHEEL_R;
  const FRONT_X = 0.625;
  const REAR_X = -0.625;
  const STEER_TOP = new THREE.Vector3(0.312, 0.945, 0);

  const discRotorTex = createDiscRotorTexture(THREE);
  const blinkerGlowTex = createRadialGlowTexture(
    THREE,
    'rgba(255, 232, 130, 0.98)',
    'rgba(255, 152, 18, 0.68)',
    'rgba(255, 110, 0, 0.0)'
  );

  // ==================== SHARED MATERIALS ====================
  const mats = {
    bodyPaint: new THREE.MeshPhysicalMaterial({
      color: preset.body,
      roughness: 0.16,
      metalness: 0.08,
      clearcoat: 0.94,
      clearcoatRoughness: 0.08,
    }),
    frontMaskGloss: new THREE.MeshPhysicalMaterial({
      color: 0x161920,
      roughness: 0.14,
      metalness: 0.12,
      clearcoat: 0.90,
    }),
    blackPlastic: new THREE.MeshStandardMaterial({
      color: 0x1c2026,
      roughness: 0.72,
      metalness: 0.06,
    }),
    footboardRubber: new THREE.MeshStandardMaterial({
      color: 0x181b20,
      roughness: 0.90,
      metalness: 0.02,
    }),
    seatLeather: new THREE.MeshStandardMaterial({
      color: 0x1f2228,
      roughness: 0.78,
      metalness: 0.04,
    }),
    alloySilver: new THREE.MeshStandardMaterial({
      color: 0xcfd6df,
      metalness: 0.80,
      roughness: 0.28,
    }),
    alloyDark: new THREE.MeshStandardMaterial({
      color: 0x454d58,
      metalness: 0.65,
      roughness: 0.42,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe6ecf2,
      metalness: 0.94,
      roughness: 0.14,
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: 0x262b33,
      metalness: 0.58,
      roughness: 0.48,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x15171b,
      roughness: 0.92,
      metalness: 0.02,
    }),
    brakeLeverAlu: new THREE.MeshStandardMaterial({
      color: 0xd4dbe3,
      metalness: 0.86,
      roughness: 0.22,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    }),
    caliperGold: new THREE.MeshStandardMaterial({
      color: 0xb69552,
      metalness: 0.72,
      roughness: 0.34,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    }),
    frontDiscRotor: new THREE.MeshStandardMaterial({
      map: discRotorTex,
      color: 0xd6dde6,
      metalness: 0.82,
      roughness: 0.28,
      transparent: true,
      alphaTest: 0.25,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
    }),
    brakeHeatAura: new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture(
        THREE,
        'rgba(255, 172, 65, 0.96)',
        'rgba(255, 50, 12, 0.62)',
        'rgba(255, 20, 0, 0.0)'
      ),
      color: 0xff5a1f,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    headlightCore: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff4d6,
      emissiveIntensity: 2.4,
      roughness: 0.1,
    }),
    headlightGlass: new THREE.MeshPhysicalMaterial({
      color: 0xf4f9ff,
      roughness: 0.05,
      metalness: 0.04,
      transparent: true,
      opacity: 0.34,
      clearcoat: 1.0,
    }),
    headlightFlare: new THREE.MeshBasicMaterial({
      map: createRadialGlowTexture(
        THREE,
        'rgba(255, 250, 232, 0.95)',
        'rgba(255, 234, 180, 0.42)',
        'rgba(255, 220, 140, 0.0)'
      ),
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    drlStrip: new THREE.MeshStandardMaterial({
      color: 0xf8fbff,
      emissive: 0xdcf0ff,
      emissiveIntensity: 1.4,
      roughness: 0.14,
    }),
    blinkerLeft: new THREE.MeshStandardMaterial({
      color: 0xffaa18,
      emissive: 0xff8c00,
      emissiveIntensity: 0.08,
      roughness: 0.20,
    }),
    blinkerRight: new THREE.MeshStandardMaterial({
      color: 0xffaa18,
      emissive: 0xff8c00,
      emissiveIntensity: 0.08,
      roughness: 0.20,
    }),
    tailLight: new THREE.MeshStandardMaterial({
      color: 0xcc1820,
      emissive: 0xff1820,
      emissiveIntensity: 0.72,
      roughness: 0.18,
    }),
    starterYellow: new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.42 }),
    hornRed: new THREE.MeshStandardMaterial({ color: 0xc92a35, roughness: 0.42 }),
    smartKeyKnob: new THREE.MeshStandardMaterial({
      color: 0x16191f,
      roughness: 0.46,
      metalness: 0.16,
    }),
    smartKeyPointer: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.55,
      roughness: 0.2,
    }),
    smartKeyRing: new THREE.MeshStandardMaterial({
      color: 0x123254,
      emissive: 0x1ea4ff,
      emissiveIntensity: 0.0,
      roughness: 0.22,
    }),
    mountAluminum: new THREE.MeshStandardMaterial({ color: 0x2b313a, metalness: 0.72, roughness: 0.34 }),
    phoneBody: new THREE.MeshStandardMaterial({ color: 0x141820, metalness: 0.52, roughness: 0.28 }),
    visionBadge: new THREE.MeshStandardMaterial({
      map: createVisionBadgeTexture(THREE),
      transparent: true,
      roughness: 0.28,
      metalness: 0.65,
      depthWrite: false,
    }),
  };

  // Blinker additive halos (left & right, front & rear)
  const leftBlinkerHaloMat = new THREE.MeshBasicMaterial({
    map: blinkerGlowTex,
    color: 0xffaa18,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rightBlinkerHaloMat = new THREE.MeshBasicMaterial({
    map: blinkerGlowTex,
    color: 0xffaa18,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const leftBlinkerHalos = [];
  const rightBlinkerHalos = [];
  const addBlinkerHalo = (parent, pos, isLeft, size = 0.20) => {
    const hMat = isLeft ? leftBlinkerHaloMat : rightBlinkerHaloMat;
    const grp = new THREE.Group();
    grp.position.copy(pos);
    grp.visible = false;
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(size, size), hMat);
    p1.rotation.y = Math.PI / 2;
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(size, size), hMat);
    const p3 = new THREE.Mesh(new THREE.PlaneGeometry(size * 0.9, size * 0.9), hMat);
    p3.rotation.x = Math.PI / 2;
    grp.add(p1, p2, p3);
    parent.add(grp);
    (isLeft ? leftBlinkerHalos : rightBlinkerHalos).push(grp);
  };

  // ==================== 1. REAR WHEEL, CVT CASE & UPSWEPT MUFFLER ====================
  const rearWheelSpin = buildVisionAlloyWheel(THREE, {
    tireRadius: WHEEL_R,
    tireSection: 0.050,
    mats,
    hasDiscBrake: false,
  });
  rearWheelSpin.position.set(REAR_X, WHEEL_Y, 0);
  root.add(rearWheelSpin);

  // Left Side (-Z): Iconic Black CVT Belt Drive Case + eSP Air Filter Box + Coil Shock
  {
    const cvtShape = new THREE.Shape();
    cvtShape.moveTo(-0.04, -0.068);
    cvtShape.lineTo(0.42, -0.072);
    cvtShape.quadraticCurveTo(0.49, 0.0, 0.42, 0.078);
    cvtShape.lineTo(-0.02, 0.064);
    cvtShape.quadraticCurveTo(-0.085, 0.0, -0.04, -0.068);
    const cvtGeo = new THREE.ExtrudeGeometry(cvtShape, {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.010,
      bevelSegments: 3,
    });
    const cvtCase = new THREE.Mesh(cvtGeo, mats.blackPlastic);
    cvtCase.position.set(REAR_X, WHEEL_Y, -0.145);
    cvtCase.castShadow = true;
    root.add(cvtCase);

    // Raised eSP air filter box right above CVT on left side
    const airBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.135, 0.105), mats.blackPlastic);
    airBox.position.set(REAR_X + 0.08, WHEEL_Y + 0.17, -0.142);
    airBox.rotation.z = -0.18;
    airBox.castShadow = true;
    root.add(airBox);

    // Rear black coil shock absorber on left side
    const shockTop = new THREE.Vector3(REAR_X + 0.04, 0.62, -0.108);
    const shockBot = new THREE.Vector3(REAR_X - 0.03, WHEEL_Y + 0.03, -0.108);
    root.add(makeStrut(THREE, shockTop, shockBot, 0.011, 0.011, mats.steelDark, 10));
    root.add(makeHelixSpring(THREE, shockTop, shockBot, 0.024, 0.0055, 8, mats.blackPlastic));
  }

  // Right Side (+Z): Iconic Upswept Matte-Black Muffler + Sculpted Heat Shield + Fan Shroud
  {
    const fanShroud = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.088, 0.048, 18), mats.blackPlastic);
    fanShroud.rotation.x = Math.PI / 2;
    fanShroud.position.set(-0.26, 0.28, 0.118);
    root.add(fanShroud);

    const headerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.24, 0.06),
      new THREE.Vector3(-0.32, 0.22, 0.14),
      new THREE.Vector3(-0.44, 0.26, 0.165),
    ]);
    root.add(new THREE.Mesh(new THREE.TubeGeometry(headerCurve, 14, 0.017, 10, false), mats.steelDark));

    const mufflerGroup = new THREE.Group();
    mufflerGroup.position.set(-0.58, 0.34, 0.165);
    mufflerGroup.rotation.z = -0.30; // Sleek upswept angle toward tail!
    root.add(mufflerGroup);

    const muffBody = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.44, 16), mats.blackPlastic);
    muffBody.rotation.z = Math.PI / 2;
    muffBody.scale.set(1.0, 1.0, 0.78);
    muffBody.castShadow = true;
    mufflerGroup.add(muffBody);

    // Sculpted matte-black heat shield plate on outer (+Z) face
    const heatShield = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.095, 0.024), mats.steelDark);
    heatShield.position.set(0.02, 0.005, 0.046);
    mufflerGroup.add(heatShield);

    const muffTip = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.044, 0.065, 14), mats.steelDark);
    muffTip.rotation.z = Math.PI / 2;
    muffTip.position.set(-0.24, 0, 0);
    mufflerGroup.add(muffTip);
  }

  // Folding Left Side Kickstand
  const kickstandGroup = new THREE.Group();
  kickstandGroup.position.set(-0.18, 0.19, -0.175);
  root.add(kickstandGroup);
  const ksLeg = makeStrut(THREE, new THREE.Vector3(0, 0, 0), new THREE.Vector3(-0.04, -0.185, -0.115), 0.010, 0.009, mats.steelDark, 10);
  kickstandGroup.add(ksLeg);
  const ksPad = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.010, 0.036), mats.steelDark);
  ksPad.position.set(-0.04, -0.185, -0.115);
  kickstandGroup.add(ksPad);

  // ==================== 2. STEERING ASSEMBLY, TELESCOPIC FORKS, FRONT DISC & HANDLEBARS ====================
  const steeringPivot = new THREE.Group();
  steeringPivot.position.copy(STEER_TOP);
  root.add(steeringPivot);

  const steeringTurn = new THREE.Group();
  steeringPivot.add(steeringTurn);

  // Fork triple clamp & twin silver telescopic front fork tubes (tucked neatly inside wheel well!)
  const localFrontAxle = new THREE.Vector3(FRONT_X - STEER_TOP.x, WHEEL_Y - STEER_TOP.y, 0);
  const stemMid = new THREE.Vector3(0.165, -0.34, 0);
  steeringTurn.add(makeStrut(THREE, new THREE.Vector3(0, -0.02, 0), stemMid, 0.022, 0.024, mats.steelDark, 12));

  // Sleek Pearl White Steering Neck Collar uniting front apron cleanly to handlebar cowl (ZERO gap!)
  const neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.056, 0.135, 18), mats.bodyPaint);
  neckCollar.position.set(0.032, -0.048, 0);
  neckCollar.rotation.z = -0.22;
  neckCollar.castShadow = true;
  steeringTurn.add(neckCollar);

  const tripleClamp = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.032, 0.185), mats.steelDark);
  tripleClamp.position.copy(stemMid);
  steeringTurn.add(tripleClamp);

  for (const s of [-1, 1]) {
    const fTop = new THREE.Vector3(stemMid.x, stemMid.y, s * 0.080);
    const fMid = new THREE.Vector3().lerpVectors(fTop, new THREE.Vector3(localFrontAxle.x, localFrontAxle.y, s * 0.080), 0.36);
    const fBot = new THREE.Vector3(localFrontAxle.x, localFrontAxle.y, s * 0.080);
    steeringTurn.add(makeStrut(THREE, fTop, fMid, 0.014, 0.014, mats.chrome, 12));
    steeringTurn.add(makeStrut(THREE, fMid, fBot, 0.020, 0.018, mats.alloySilver, 14));
  }

  // Front 14" Alloy Wheel with Perforated Stainless Disc Brake (Left -Z side!)
  const frontWheelSpin = buildVisionAlloyWheel(THREE, {
    tireRadius: WHEEL_R,
    tireSection: 0.046,
    mats,
    hasDiscBrake: true,
    discMat: mats.frontDiscRotor,
    heatAuraMat: mats.brakeHeatAura,
  });
  frontWheelSpin.position.copy(localFrontAxle);
  steeringTurn.add(frontWheelSpin);

  // Gold-Bronze 2-Piston Hydraulic Front Brake Caliper (mounted cleanly on LEFT fork leg hugging disc!)
  const caliperGroup = new THREE.Group();
  caliperGroup.position.set(localFrontAxle.x - 0.082, localFrontAxle.y - 0.028, -0.068);
  caliperGroup.rotation.z = 0.35;
  steeringTurn.add(caliperGroup);
  const caliperBody = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.078, 0.036), mats.caliperGold);
  caliperBody.castShadow = true;
  caliperGroup.add(caliperBody);
  const caliperBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.042, 10), mats.caliperGold);
  caliperBridge.rotation.x = Math.PI / 2;
  caliperBridge.position.set(0.015, 0.020, 0);
  caliperGroup.add(caliperBridge);

  const hlBrakeDisc = createHighlightHalo(THREE, 0.135, 0.008, 0xff5a1f);
  hlBrakeDisc.mesh.position.set(localFrontAxle.x, localFrontAxle.y, -0.078);
  steeringTurn.add(hlBrakeDisc.mesh);

  // Rounded Pearl White Front Fender hugging 14" front wheel
  {
    const fGrid = [];
    const fR = WHEEL_R + 0.036;
    for (let i = 0; i < 12; i++) {
      const a = THREE.MathUtils.lerp(Math.PI * 0.12, Math.PI * 0.72, i / 11);
      const row = [];
      for (let j = 0; j < 9; j++) {
        const v = (j / 8) * 2 - 1;
        const hw = THREE.MathUtils.lerp(0.062, 0.078, Math.sin((i / 11) * Math.PI));
        const rHere = fR - v * v * 0.022;
        row.push(
          new THREE.Vector3(
            localFrontAxle.x + Math.cos(a) * rHere,
            localFrontAxle.y + Math.sin(a) * rHere,
            v * hw
          )
        );
      }
      fGrid.push(row);
    }
    const fender = new THREE.Mesh(buildThickSheet(THREE, fGrid, 0.008), mats.bodyPaint);
    fender.castShadow = true;
    steeringTurn.add(fender);
  }

  // ==================== 2b. HANDLEBAR HEADLIGHT COWL, DASHBOARD, PHONE & DUAL BRAKE LEVERS ====================
  const headUnit = new THREE.Group();
  headUnit.position.set(0.018, 0.018, 0);
  steeringTurn.add(headUnit);

  // Sculpted Pearl White Upper Handlebar Fairing
  {
    const cowlRings = [];
    const sections = [
      { x: 0.115, yC: 0.008, ry: 0.044, rz: 0.092 },
      { x: 0.072, yC: 0.020, ry: 0.070, rz: 0.138 },
      { x: 0.012, yC: 0.032, ry: 0.076, rz: 0.165 },
      { x: -0.056, yC: 0.022, ry: 0.068, rz: 0.150 },
      { x: -0.098, yC: 0.010, ry: 0.042, rz: 0.105 },
    ];
    const N = 22;
    for (const sc of sections) {
      const ring = [];
      for (let j = 0; j < N; j++) {
        const a = (j / N) * Math.PI * 2;
        ring.push(new THREE.Vector3(sc.x, sc.yC + Math.sin(a) * sc.ry, Math.cos(a) * sc.rz));
      }
      cowlRings.push(ring);
    }
    const cowl = new THREE.Mesh(buildClosedLoft(THREE, cowlRings), mats.bodyPaint);
    cowl.castShadow = true;
    headUnit.add(cowl);
  }

  // Iconic Faceted Crystal Vision Headlight (trapezoid/diamond silhouette!)
  const hlGroup = new THREE.Group();
  hlGroup.position.set(0.110, 0.010, 0);
  hlGroup.rotation.z = -0.14;
  headUnit.add(hlGroup);
  {
    const hlShape = new THREE.Shape();
    hlShape.moveTo(-0.076, -0.042);
    hlShape.lineTo(0.076, -0.042);
    hlShape.lineTo(0.096, 0.024);
    hlShape.quadraticCurveTo(0, 0.058, -0.096, 0.024);
    hlShape.closePath();

    const hlBezelGeo = new THREE.ExtrudeGeometry(hlShape, {
      depth: 0.020,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    hlBezelGeo.rotateY(Math.PI / 2);
    hlBezelGeo.translate(-0.01, 0, 0);
    hlGroup.add(new THREE.Mesh(hlBezelGeo, mats.chrome));

    const bulbCore = new THREE.Mesh(new THREE.SphereGeometry(0.028, 18, 14), mats.headlightCore);
    bulbCore.scale.set(0.55, 1.0, 1.35);
    bulbCore.position.set(0.015, 0.002, 0);
    hlGroup.add(bulbCore);

    const hlLensGeo = new THREE.ExtrudeGeometry(hlShape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.003,
      bevelSegments: 2,
    });
    hlLensGeo.rotateY(Math.PI / 2);
    hlLensGeo.translate(0.018, 0, 0);
    hlGroup.add(new THREE.Mesh(hlLensGeo, mats.headlightGlass));
  }
  const hlFlare = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), mats.headlightFlare);
  hlFlare.rotation.y = Math.PI / 2;
  hlFlare.position.set(0.132, 0.010, 0);
  headUnit.add(hlFlare);

  // Vision Automatic Instrument Cluster (ZERO gears!)
  const dashboardRenderer = createVisionDashboardRenderer(THREE);
  const dashGroup = new THREE.Group();
  dashGroup.position.set(-0.028, 0.096, 0);
  dashGroup.rotation.z = 0.50;
  headUnit.add(dashGroup);
  {
    const dashBezel = new THREE.Mesh(new THREE.BoxGeometry(0.104, 0.022, 0.194), mats.blackPlastic);
    dashBezel.position.set(0, -0.006, 0);
    dashGroup.add(dashBezel);

    const dashMat = new THREE.MeshStandardMaterial({
      map: dashboardRenderer.texture,
      emissiveMap: dashboardRenderer.texture,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.85,
      roughness: 0.22,
    });
    const dashPlaneGeo = new THREE.PlaneGeometry(0.180, 0.090);
    dashPlaneGeo.rotateX(-Math.PI / 2);
    dashPlaneGeo.rotateY(-Math.PI / 2);
    const dashFace = new THREE.Mesh(dashPlaneGeo, dashMat);
    dashFace.position.set(0, 0.006, 0);
    dashGroup.add(dashFace);
    dashGroup.userData.dashMat = dashMat;
  }
  const hlDashboard = createHighlightHalo(THREE, 0.092, 0.005, 0x38e8ff);
  hlDashboard.mesh.rotation.x = Math.PI / 2;
  hlDashboard.mesh.position.set(0, 0.012, 0);
  dashGroup.add(hlDashboard.mesh);

  // Vietnamese Handlebar Smartphone Mount (left-center bar)
  const phoneScreenRenderer = createVnPhoneScreenRenderer(THREE);
  const phoneMountGroup = new THREE.Group();
  phoneMountGroup.position.set(-0.022, 0.128, -0.158);
  phoneMountGroup.rotation.set(0.06, 0.24, 0.42);
  headUnit.add(phoneMountGroup);
  phoneMountGroup.add(
    makeStrut(THREE, new THREE.Vector3(0.015, -0.095, 0.018), new THREE.Vector3(0.008, -0.015, 0), 0.008, 0.007, mats.mountAluminum, 10)
  );
  const phoneChassis = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.146, 0.078), mats.phoneBody);
  phoneChassis.position.set(-0.003, 0.006, 0);
  phoneMountGroup.add(phoneChassis);
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    map: phoneScreenRenderer.texture,
    emissiveMap: phoneScreenRenderer.texture,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.94,
    roughness: 0.12,
  });
  const phoneScreenGeo = new THREE.PlaneGeometry(0.070, 0.136);
  phoneScreenGeo.rotateY(-Math.PI / 2);
  const phoneScreen = new THREE.Mesh(phoneScreenGeo, phoneScreenMat);
  phoneScreen.position.set(-0.0082, 0.006, 0);
  phoneMountGroup.add(phoneScreen);
  const hlPhone = createHighlightHalo(THREE, 0.088, 0.005, 0x38e8ff);
  hlPhone.mesh.rotation.y = Math.PI / 2;
  hlPhone.mesh.position.set(-0.012, 0.006, 0);
  phoneMountGroup.add(hlPhone.mesh);

  // Handlebars + BOTH Brake Levers (Left = Rear Brake, Right = Front Disc Brake!)
  const gripGeo = new THREE.CylinderGeometry(0.0165, 0.0165, 0.122, 20);
  gripGeo.rotateX(Math.PI / 2);
  const barEndGeo = new THREE.CylinderGeometry(0.015, 0.016, 0.018, 16);
  barEndGeo.rotateX(Math.PI / 2);

  // Helper to build symmetrical sculpted silver scooter brake lever
  function buildHandlebarLever(side) {
    const pivot = new THREE.Group();
    pivot.position.set(0.036, -0.004, side * 0.048);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, 0.0, 0.0),
      new THREE.Vector3(0.044, -0.002, side * 0.038),
      new THREE.Vector3(0.048, -0.004, side * 0.098),
      new THREE.Vector3(0.030, -0.006, side * 0.148),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.0064, 10, false), mats.brakeLeverAlu);
    mesh.scale.set(1.0, 1.38, 1.0);
    mesh.castShadow = true;
    pivot.add(mesh);
    const ballEnd = new THREE.Mesh(new THREE.SphereGeometry(0.0098, 12, 10), mats.brakeLeverAlu);
    ballEnd.position.set(0.030, -0.006, side * 0.151);
    pivot.add(ballEnd);
    return pivot;
  }

  // Left Handlebar (-Z) — Rear Brake Lever + Horn + Blinker Switch
  const leftBarGroup = new THREE.Group();
  leftBarGroup.position.set(-0.025, 0.015, -0.155);
  leftBarGroup.rotation.y = -0.18;
  headUnit.add(leftBarGroup);

  const leftTube = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.20, 12), mats.steelDark);
  leftTube.rotation.x = Math.PI / 2;
  leftTube.position.z = -0.085;
  leftBarGroup.add(leftTube);

  const leftPod = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.052, 0.044), mats.blackPlastic);
  leftPod.position.set(0.002, 0, -0.042);
  leftBarGroup.add(leftPod);

  const blinkerThumbSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.012, 0.014), mats.steelDark);
  blinkerThumbSwitch.position.set(-0.028, -0.001, -0.042);
  leftBarGroup.add(blinkerThumbSwitch);

  const hornBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0068, 0.0068, 0.011, 14), mats.hornRed);
  hornBtn.rotation.z = Math.PI / 2;
  hornBtn.position.set(-0.028, -0.017, -0.042);
  leftBarGroup.add(hornBtn);

  const leftGrip = new THREE.Mesh(gripGeo, mats.rubber);
  leftGrip.position.z = -0.128;
  leftBarGroup.add(leftGrip);

  const leftBarEnd = new THREE.Mesh(barEndGeo, mats.steelDark);
  leftBarEnd.position.z = -0.195;
  leftBarGroup.add(leftBarEnd);

  // LEFT HANDLEBAR REAR BRAKE LEVER (authentic automatic scooter!)
  const rearBrakePivot = buildHandlebarLever(-1);
  leftBarGroup.add(rearBrakePivot);
  const hlRearBrake = createHighlightHalo(THREE, 0.036, 0.004, 0xff4d6d);
  hlRearBrake.mesh.rotation.x = Math.PI / 2;
  hlRearBrake.mesh.position.set(0.032, -0.006, -0.088);
  rearBrakePivot.add(hlRearBrake.mesh);

  // Right Handlebar (+Z) — Front Disc Brake Lever + Throttle + Starter Button
  const rightBarGroup = new THREE.Group();
  rightBarGroup.position.set(-0.025, 0.015, 0.155);
  rightBarGroup.rotation.y = 0.18;
  headUnit.add(rightBarGroup);

  const rightTube = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.20, 12), mats.steelDark);
  rightTube.rotation.x = Math.PI / 2;
  rightTube.position.z = 0.085;
  rightBarGroup.add(rightTube);

  const rightPod = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.052, 0.044), mats.blackPlastic);
  rightPod.position.set(0.002, 0, 0.042);
  rightBarGroup.add(rightPod);

  const starterBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0078, 0.012, 16), mats.starterYellow);
  starterBtn.rotation.z = Math.PI / 2;
  starterBtn.position.set(-0.028, -0.015, 0.042);
  rightBarGroup.add(starterBtn);

  const hlStarter = createHighlightHalo(THREE, 0.024, 0.0035, 0xffd166);
  hlStarter.mesh.rotation.y = Math.PI / 2;
  hlStarter.mesh.position.set(-0.036, -0.015, 0.042);
  rightBarGroup.add(hlStarter.mesh);

  const throttleGroup = new THREE.Group();
  throttleGroup.position.set(0, 0, 0.128);
  rightBarGroup.add(throttleGroup);
  throttleGroup.add(new THREE.Mesh(gripGeo, mats.rubber));
  for (let r = -5; r <= 5; r++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.0168, 0.0013, 6, 18), mats.blackPlastic);
    rib.position.z = r * 0.0095;
    throttleGroup.add(rib);
  }
  const rightBarEnd = new THREE.Mesh(barEndGeo, mats.steelDark);
  rightBarEnd.position.z = 0.068;
  throttleGroup.add(rightBarEnd);

  // RIGHT HANDLEBAR FRONT DISC BRAKE LEVER
  const frontBrakePivot = buildHandlebarLever(1);
  rightBarGroup.add(frontBrakePivot);
  const hlFrontBrake = createHighlightHalo(THREE, 0.036, 0.004, 0xff4d6d);
  hlFrontBrake.mesh.rotation.x = Math.PI / 2;
  hlFrontBrake.mesh.position.set(0.032, -0.006, 0.088);
  frontBrakePivot.add(hlFrontBrake.mesh);

  // Sleek Angular Black Honda Vision Rearview Mirrors
  for (const s of [-1, 1]) {
    const stalkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.008, 0.056, s * 0.126),
      new THREE.Vector3(-0.014, 0.145, s * 0.155),
      new THREE.Vector3(-0.024, 0.215, s * 0.228),
      new THREE.Vector3(-0.028, 0.232, s * 0.270),
    ]);
    headUnit.add(new THREE.Mesh(new THREE.TubeGeometry(stalkCurve, 16, 0.0048, 8, false), mats.steelDark));

    const mShape = new THREE.Shape();
    mShape.moveTo(-0.065, -0.026);
    mShape.lineTo(0.048, -0.038);
    mShape.quadraticCurveTo(0.072, 0.0, 0.052, 0.040);
    mShape.lineTo(-0.056, 0.028);
    mShape.quadraticCurveTo(-0.075, 0.004, -0.065, -0.026);
    const mGeo = new THREE.ExtrudeGeometry(mShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
    });
    mGeo.rotateY(Math.PI / 2);
    const mirror = new THREE.Mesh(mGeo, mats.blackPlastic);
    mirror.position.set(-0.028, 0.236, s * 0.282);
    mirror.rotation.y = s * -0.22;
    mirror.rotation.z = 0.08;
    mirror.castShadow = true;
    headUnit.add(mirror);
  }

  // ==================== 3. SCULPTED PEARL WHITE VISION BODYWORK & FLAT STEP-THROUGH FOOTBOARD ====================

  // 3a. Sleek Swept Pearl White Front Apron / Nose Shield + Curved Black Inner Shield + Boomerang Turn Pods
  {
    // Outer Pearl White aerodynamic front cowling (sleek swept 24-deg Vision silhouette!)
    const apronSections = [
      { y: 0.895, xF: 0.415, xB: 0.268, hw: 0.152 },
      { y: 0.790, xF: 0.495, xB: 0.276, hw: 0.194 },
      { y: 0.650, xF: 0.568, xB: 0.288, hw: 0.218 },
      { y: 0.525, xF: 0.560, xB: 0.300, hw: 0.212 },
      { y: 0.400, xF: 0.486, xB: 0.308, hw: 0.198 },
      { y: 0.278, xF: 0.395, xB: 0.298, hw: 0.188 },
    ];
    const N = 24;
    const rings = apronSections.map((sc) => {
      const ring = [];
      for (let j = 0; j < N; j++) {
        const a = (j / N) * Math.PI * 2;
        const cx = Math.cos(a);
        const sz = Math.sin(a);
        const midX = sc.xB + 0.055;
        const x =
          cx >= 0
            ? THREE.MathUtils.lerp(midX, sc.xF, Math.pow(cx, 0.72))
            : THREE.MathUtils.lerp(midX, sc.xB, Math.pow(Math.abs(cx), 0.85));
        const z = sz * sc.hw * (cx >= 0 ? 0.96 : 0.90);
        ring.push(new THREE.Vector3(x, sc.y, z));
      }
      return ring;
    });
    const frontApron = new THREE.Mesh(buildClosedLoft(THREE, rings), mats.bodyPaint);
    frontApron.castShadow = true;
    frontApron.receiveShadow = true;
    root.add(frontApron);

    // Sculpted Matte-Black Inner Leg-Shield contoured cleanly INSIDE the Pearl White apron's back curvature!
    const innerSections = [
      { y: 0.865, xF: 0.320, xB: 0.264, hw: 0.148 },
      { y: 0.750, xF: 0.335, xB: 0.268, hw: 0.184 },
      { y: 0.580, xF: 0.348, xB: 0.278, hw: 0.196 },
      { y: 0.415, xF: 0.352, xB: 0.288, hw: 0.186 },
      { y: 0.285, xF: 0.345, xB: 0.285, hw: 0.180 },
    ];
    const innerRings = innerSections.map((sc) => {
      const ring = [];
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const cx = Math.cos(a);
        const sz = Math.sin(a);
        const midX = (sc.xF + sc.xB) * 0.5;
        const x = cx >= 0 ? THREE.MathUtils.lerp(midX, sc.xF, cx) : THREE.MathUtils.lerp(midX, sc.xB, -cx);
        ring.push(new THREE.Vector3(x, sc.y, sz * sc.hw));
      }
      return ring;
    });
    const innerApron = new THREE.Mesh(buildClosedLoft(THREE, innerRings), mats.blackPlastic);
    innerApron.castShadow = true;
    root.add(innerApron);

    // Contrasting Gloss-Black Center V-Mask Panel on upper front nose (signature Honda Vision detail!)
    const maskShape = new THREE.Shape();
    maskShape.moveTo(0, -0.095);
    maskShape.lineTo(0.068, 0.082);
    maskShape.quadraticCurveTo(0, 0.098, -0.068, 0.082);
    maskShape.closePath();
    const maskGeo = new THREE.ExtrudeGeometry(maskShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.004,
      bevelSegments: 2,
    });
    maskGeo.rotateY(Math.PI / 2);
    const vMask = new THREE.Mesh(maskGeo, mats.frontMaskGloss);
    vMask.position.set(0.478, 0.795, 0);
    vMask.rotation.z = 0.52;
    root.add(vMask);

    // Twin Swept Boomerang / Teardrop Crystal Front Turn-Signal + DRL Pods hugging the Pearl White cheeks!
    for (const s of [-1, 1]) {
      const podGrp = new THREE.Group();
      podGrp.position.set(0.514, 0.718, s * 0.138);
      podGrp.rotation.set(s * -0.16, s * 0.46, 0.48);
      podGrp.scale.set(1.0, 1.18, 1.12);
      root.add(podGrp);

      const pShape = new THREE.Shape();
      pShape.moveTo(0, -0.088);
      pShape.quadraticCurveTo(s * 0.036, -0.02, s * 0.028, 0.088);
      pShape.quadraticCurveTo(0, 0.108, s * -0.022, 0.074);
      pShape.quadraticCurveTo(s * -0.028, -0.01, 0, -0.088);
      const pGeo = new THREE.ExtrudeGeometry(pShape, {
        depth: 0.014,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.003,
        bevelSegments: 2,
      });
      pGeo.rotateY(Math.PI / 2);
      podGrp.add(new THREE.Mesh(pGeo, mats.headlightGlass));

      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.148, 0.012), mats.drlStrip);
      drl.position.set(0.006, 0.008, s * -0.012);
      podGrp.add(drl);

      const bLens = new THREE.Mesh(
        new THREE.BoxGeometry(0.012, 0.072, 0.026),
        s < 0 ? mats.blinkerLeft : mats.blinkerRight
      );
      bLens.position.set(0.008, -0.012, s * 0.006);
      podGrp.add(bLens);

      addBlinkerHalo(root, new THREE.Vector3(0.578, 0.702, s * 0.168), s < 0, 0.21);
    }

    // Small open front storage cubby recess on LEFT (-Z) of curved black inner apron (sleek & flush!)
    const cubby = new THREE.Mesh(new THREE.BoxGeometry(0.020, 0.118, 0.098), mats.footboardRubber);
    cubby.position.set(0.268, 0.698, -0.084);
    root.add(cubby);
  }

  // ==================== 3b. HERO SMART KEY ROTARY IGNITION PANEL (1:1 TO REFERENCE PHOTO!) ====================
  const smartKeyPanelGroup = new THREE.Group();
  smartKeyPanelGroup.name = 'smartKeyIgnitionPanel';
  smartKeyPanelGroup.position.set(0.258, 0.732, 0.078);
  smartKeyPanelGroup.rotation.set(0, 0, 0.24);
  root.add(smartKeyPanelGroup);

  const smartKeyFaceTex = createSmartKeyFaceplateTexture(THREE);
  const seatBtnTex = createSeatButtonTexture(THREE);

  const skHousing = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.094, 0.118), mats.blackPlastic);
  skHousing.castShadow = true;
  smartKeyPanelGroup.add(skHousing);

  const skFaceGeo = new THREE.PlaneGeometry(0.076, 0.080);
  skFaceGeo.rotateY(-Math.PI / 2);
  const skFaceMat = new THREE.MeshStandardMaterial({
    map: smartKeyFaceTex,
    emissiveMap: smartKeyFaceTex,
    emissive: new THREE.Color(0xdbe8ff),
    emissiveIntensity: 0.22,
    roughness: 0.42,
  });
  const skFace = new THREE.Mesh(skFaceGeo, skFaceMat);
  skFace.position.set(-0.0128, 0, -0.016);
  smartKeyPanelGroup.add(skFace);

  // Glowing Honda Blue Smart Key LED Ring Halo around circular knob recess (compact so O & I stay 100% clear!)
  const skLedRing = new THREE.Mesh(new THREE.TorusGeometry(0.0215, 0.0022, 10, 32), mats.smartKeyRing);
  skLedRing.rotation.y = Math.PI / 2;
  skLedRing.position.set(-0.0136, 0.003, -0.016);
  smartKeyPanelGroup.add(skLedRing);

  // 3D Sculpted Black Textured Rotary Knob with Crisp WHITE Pointer Line (clears "O" at 6 o'clock completely!)
  const smartKeyKnobPivot = new THREE.Group();
  smartKeyKnobPivot.name = 'smartKeyKnobPivot';
  smartKeyKnobPivot.position.set(-0.015, 0.003, -0.016);
  smartKeyPanelGroup.add(smartKeyKnobPivot);

  const knobDish = new THREE.Mesh(new THREE.CylinderGeometry(0.0185, 0.0195, 0.008, 28), mats.smartKeyKnob);
  knobDish.rotation.z = Math.PI / 2;
  smartKeyKnobPivot.add(knobDish);

  const knobFin = new THREE.Mesh(new THREE.BoxGeometry(0.0115, 0.031, 0.0095), mats.smartKeyKnob);
  knobFin.position.set(-0.0075, 0, 0);
  knobFin.castShadow = true;
  smartKeyKnobPivot.add(knobFin);

  for (const sy of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.0048, 0.0048, 0.0115, 12), mats.smartKeyKnob);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(-0.0075, sy * 0.0155, 0);
    smartKeyKnobPivot.add(cap);
  }

  // CRISP BRIGHT WHITE POINTER INDICATOR LINE (visible straight-on AND from elevated cockpit views!)
  const pointerBar = new THREE.Mesh(new THREE.BoxGeometry(0.0090, 0.0135, 0.0046), mats.smartKeyPointer);
  pointerBar.position.set(-0.0115, -0.0112, 0);
  smartKeyKnobPivot.add(pointerBar);

  // Vertical "SEAT" Rocker Switch Button on RIGHT (+Z) side of the knob
  const seatRocker = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.068, 0.026), mats.smartKeyKnob);
  seatRocker.position.set(-0.011, 0, 0.037);
  smartKeyPanelGroup.add(seatRocker);

  const seatFaceGeo = new THREE.PlaneGeometry(0.023, 0.064);
  seatFaceGeo.rotateY(-Math.PI / 2);
  const seatFace = new THREE.Mesh(
    seatFaceGeo,
    new THREE.MeshStandardMaterial({ map: seatBtnTex, roughness: 0.42 })
  );
  seatFace.position.set(-0.0195, 0, 0.037);
  smartKeyPanelGroup.add(seatFace);

  const hlSmartKey = createHighlightHalo(THREE, 0.048, 0.004, 0x38e8ff);
  hlSmartKey.mesh.rotation.y = Math.PI / 2;
  hlSmartKey.mesh.position.set(-0.024, 0.002, -0.016);
  smartKeyPanelGroup.add(hlSmartKey.mesh);

  // 3c. FLAT STEP-THROUGH FOOTBOARD + FLOWING PEARL WHITE LOWER BODY SKIRTS (ZERO boxy planks!)
  {
    const floorBoard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.39), mats.footboardRubber);
    floorBoard.position.set(0.10, 0.277, 0);
    floorBoard.castShadow = true;
    floorBoard.receiveShadow = true;
    root.add(floorBoard);

    for (let r = -3; r <= 3; r++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.004, 0.011), mats.blackPlastic);
      rib.position.set(0.10, 0.291, r * 0.048);
      root.add(rib);
    }

    // Smoothly lofted Pearl White lower rocker pan sweeping seamlessly from front apron to rear body!
    const rockerSections = [
      { x: 0.39, yB: 0.225, yT: 0.310, hw: 0.194 },
      { x: 0.24, yB: 0.205, yT: 0.285, hw: 0.205 },
      { x: 0.06, yB: 0.200, yT: 0.282, hw: 0.208 },
      { x: -0.10, yB: 0.215, yT: 0.310, hw: 0.202 },
      { x: -0.22, yB: 0.265, yT: 0.385, hw: 0.195 },
    ];
    const rockerRings = rockerSections.map((sc) => {
      const ring = [];
      const h = sc.yT - sc.yB;
      for (let j = 0; j < 20; j++) {
        const a = (j / 20) * Math.PI * 2;
        const cz = Math.cos(a);
        const sy = Math.sin(a);
        const z = Math.sign(cz) * Math.pow(Math.abs(cz), 0.70) * sc.hw;
        const y = sc.yB + h * (0.5 + 0.5 * sy);
        ring.push(new THREE.Vector3(sc.x, y, z));
      }
      return ring;
    });
    const lowerRocker = new THREE.Mesh(buildClosedLoft(THREE, rockerRings), mats.bodyPaint);
    lowerRocker.castShadow = true;
    lowerRocker.receiveShadow = true;
    root.add(lowerRocker);

    // Sculpted Matte-Black Under-Seat Lower Front Shroud tucked seamlessly into rear body & seat!
    const underSeatShroud = new THREE.Mesh(
      new THREE.CylinderGeometry(0.148, 0.172, 0.425, 18, 1, false, -Math.PI * 0.44, Math.PI * 0.88),
      mats.blackPlastic
    );
    underSeatShroud.rotation.y = Math.PI / 2;
    underSeatShroud.rotation.z = -0.14;
    underSeatShroud.position.set(-0.174, 0.492, 0);
    underSeatShroud.castShadow = true;
    root.add(underSeatShroud);
  }

  // 3d. Flowing Sculpted Pearl White Rear Body Quarter Panels + Crisp Non-Mirrored "VISION" Side Badges!
  {
    const rearBodySections = [
      { x: -0.14, yB: 0.275, yT: 0.695, hw: 0.194 },
      { x: -0.26, yB: 0.355, yT: 0.735, hw: 0.214 },
      { x: -0.44, yB: 0.445, yT: 0.760, hw: 0.216 },
      { x: -0.61, yB: 0.530, yT: 0.768, hw: 0.188 },
      { x: -0.76, yB: 0.605, yT: 0.762, hw: 0.130 },
      { x: -0.85, yB: 0.668, yT: 0.744, hw: 0.068 },
    ];
    const N = 24;
    const rings = rearBodySections.map((sc) => {
      const ring = [];
      const h = sc.yT - sc.yB;
      for (let j = 0; j < N; j++) {
        const a = (j / N) * Math.PI * 2;
        const cz = Math.cos(a);
        const sy = Math.sin(a);
        const z = Math.sign(cz) * Math.pow(Math.abs(cz), 0.76) * sc.hw;
        const y = sc.yB + h * (0.5 + 0.5 * sy);
        ring.push(new THREE.Vector3(sc.x, y, z));
      }
      return ring;
    });
    const rearBody = new THREE.Mesh(buildClosedLoft(THREE, rings), mats.bodyPaint);
    rearBody.castShadow = true;
    rearBody.receiveShadow = true;
    root.add(rearBody);

    // Crisp Metallic "VISION" Side Emblems flush outside BOTH left & right Pearl White rear panels!
    const badgeGeo = new THREE.PlaneGeometry(0.185, 0.046);
    for (const s of [-1, 1]) {
      const badge = new THREE.Mesh(badgeGeo, mats.visionBadge);
      badge.position.set(-0.56, 0.678, s * 0.208);
      badge.rotation.y = s > 0 ? 0.22 : Math.PI - 0.22;
      badge.rotation.z = s > 0 ? 0.06 : -0.06;
      root.add(badge);
    }
  }

  // 3e. Plush Contoured Black Scooter Seat + Pearl White Cast Rear Grab Rail
  {
    const seatSections = [
      { x: -0.05, yBase: 0.695, yTop: 0.752, w: 0.125 },
      { x: -0.16, yBase: 0.715, yTop: 0.778, w: 0.152 },
      { x: -0.34, yBase: 0.730, yTop: 0.798, w: 0.160 },
      { x: -0.52, yBase: 0.742, yTop: 0.818, w: 0.156 },
      { x: -0.68, yBase: 0.748, yTop: 0.814, w: 0.132 },
      { x: -0.78, yBase: 0.746, yTop: 0.786, w: 0.088 },
    ];
    const N = 22;
    const rings = seatSections.map((sc) => {
      const ring = [];
      const h = sc.yTop - sc.yBase;
      for (let j = 0; j < N; j++) {
        const a = (j / N) * Math.PI * 2;
        const cz = Math.cos(a);
        const sy = Math.sin(a);
        const z = Math.sign(cz) * Math.pow(Math.abs(cz), 0.72) * sc.w;
        const y = sy >= 0 ? sc.yBase + h * (0.28 + 0.72 * Math.pow(sy, 0.68)) : sc.yBase + h * (0.28 + 0.28 * sy);
        ring.push(new THREE.Vector3(sc.x, y, z));
      }
      return ring;
    });
    const seatMesh = new THREE.Mesh(buildClosedLoft(THREE, rings), mats.seatLeather);
    seatMesh.castShadow = true;
    seatMesh.receiveShadow = true;
    root.add(seatMesh);

    // Sculpted Pearl White Cast Aluminum Rear Grab Rail (hugs cleanly right behind seat at y=0.78..0.81!)
    const railCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.62, 0.762, -0.132),
      new THREE.Vector3(-0.76, 0.786, -0.125),
      new THREE.Vector3(-0.875, 0.802, -0.075),
      new THREE.Vector3(-0.905, 0.808, 0.0),
      new THREE.Vector3(-0.875, 0.802, 0.075),
      new THREE.Vector3(-0.76, 0.786, 0.125),
      new THREE.Vector3(-0.62, 0.762, 0.132),
    ]);
    const grabRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 32, 0.015, 10, false), mats.bodyPaint);
    grabRail.castShadow = true;
    root.add(grabRail);
  }

  // 3f. Rear Taillight Cluster, Blazing Blinker Halos, Rear Mudguard & Cao Bằng License Plate
  {
    const tailHousing = new THREE.Group();
    tailHousing.position.set(-0.835, 0.708, 0);
    tailHousing.rotation.z = 0.24;
    root.add(tailHousing);

    const tBezel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.088, 0.182), mats.blackPlastic);
    tailHousing.add(tBezel);

    const tlMesh = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.068, 0.095), mats.tailLight);
    tlMesh.position.x = -0.016;
    tailHousing.add(tlMesh);

    for (const s of [-1, 1]) {
      const rBlink = new THREE.Mesh(
        new THREE.BoxGeometry(0.018, 0.064, 0.034),
        s < 0 ? mats.blinkerLeft : mats.blinkerRight
      );
      rBlink.position.set(-0.014, 0.0, s * 0.068);
      rBlink.rotation.y = s * -0.22;
      tailHousing.add(rBlink);
      // Prominent rear amber blinker halo (unmistakable in Tip 9 Pass-on-Left rear-chase!)
      addBlinkerHalo(tailHousing, new THREE.Vector3(-0.042, 0.002, s * 0.078), s < 0, 0.25);
    }

    // Black sculpted rear mudguard & Cao Bằng license plate
    const rearFender = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.28, 0.175), mats.blackPlastic);
    rearFender.position.set(-0.845, 0.51, 0);
    rearFender.rotation.z = -0.45;
    rearFender.castShadow = true;
    root.add(rearFender);

    const plateTex = createLicensePlateTexture(THREE, options.plateLine1 || '11-B1', options.plateLine2 || '286.88');
    const plateBack = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.125, 0.165), mats.blackPlastic);
    plateBack.position.set(-0.892, 0.468, 0);
    plateBack.rotation.z = -0.45;
    root.add(plateBack);

    const plateFaceGeo = new THREE.PlaneGeometry(0.158, 0.118);
    plateFaceGeo.rotateY(-Math.PI / 2);
    const plateFace = new THREE.Mesh(
      plateFaceGeo,
      new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.35 })
    );
    plateFace.position.set(-0.005, 0, 0);
    plateBack.add(plateFace);
  }

  // ==================== 4. DETERMINISTIC STATE CONTROLLER ====================
  const state = {
    t: 0,
    speed: 0,
    fuelLevel: 0.85,
    keyState: 'on', // 'on' (pointing to I at ~8:15) | 'off' (pointing straight down to O at 6:00)
    knobProgress: null, // optional 0..1 continuous twist from I (0) -> O (1)
    ignitionOn: true,
    batteryLow: 0,
    brakeHeat: 0, // 0..1 cherry-orange-red front disc rotor glow!
    phoneMode: 'route',
    phoneVisible: true,
    phoneProgress: 0,
    throttle: 0,
    frontBrake: 0, // 0..1 right handlebar lever (front disc)
    rearBrake: 0,  // 0..1 left handlebar lever (rear drum)
    starterPress: 0,
    hornPress: 0,
    steer: 0,
    wheelSpin: 0,
    kickstand: 0,
    headlight: true,
    blinker: 'off',
    blinkerOnPhase: null, // null = deterministic 2.2 Hz auto-flash
    highlight: null,
    highlightPulse: 0.75,
  };

  const _heatCoolColor = new THREE.Color(0xd6dde6);
  const _heatWarmColor = new THREE.Color(0x6b2212);
  const _heatEmissiveLow = new THREE.Color(0xc41400);
  const _heatEmissiveHigh = new THREE.Color(0xff5a0c);
  const _tmpColor = new THREE.Color();

  function applyState() {
    const t = state.t || 0;

    // 1. Steering & 14" Alloy Wheels
    steeringTurn.rotation.y = state.steer;
    frontWheelSpin.rotation.z = -state.wheelSpin;
    rearWheelSpin.rotation.z = -state.wheelSpin;

    // 2. Dual Handlebar Brake Levers & Throttle (ZERO foot pedals!)
    throttleGroup.rotation.z = state.throttle * 0.95;
    frontBrakePivot.rotation.y = -THREE.MathUtils.clamp(state.frontBrake, 0, 1) * 0.30;
    rearBrakePivot.rotation.y = THREE.MathUtils.clamp(state.rearBrake, 0, 1) * 0.30;

    starterBtn.position.x = -0.028 + THREE.MathUtils.clamp(state.starterPress, 0, 1) * 0.0045;
    hornBtn.position.x = -0.028 + THREE.MathUtils.clamp(state.hornPress, 0, 1) * 0.0045;

    // 3. Kickstand
    const ksFold = 1 - THREE.MathUtils.clamp(state.kickstand, 0, 1);
    kickstandGroup.rotation.z = -ksFold * 1.18;
    kickstandGroup.rotation.x = ksFold * 0.62;

    // 4. Honda Smart Key Rotary Knob (I at exact 9:00 o'clock +PI/2 -> O at 6:00 o'clock 0.0!)
    const keyMode = state.keyState || (state.ignitionOn ? 'on' : 'off');
    let knobOffFrac = keyMode === 'on' ? 0.0 : 1.0;
    if (state.knobProgress !== null && state.knobProgress !== undefined) {
      knobOffFrac = THREE.MathUtils.clamp(Number(state.knobProgress), 0, 1);
    }
    const isKeyOn = knobOffFrac < 0.72;
    state.ignitionOn = isKeyOn;
    smartKeyKnobPivot.rotation.x = THREE.MathUtils.lerp(Math.PI * 0.5, 0.0, knobOffFrac);

    // 5. Turn Signal Switch
    blinkerThumbSwitch.position.z =
      -0.042 + (state.blinker === 'left' ? -0.006 : state.blinker === 'right' ? 0.006 : 0);

    // 6. Battery Low Drain & Deterministic Starter Brownout Flicker (Hook & Tip 1 💥)
    const batLow = THREE.MathUtils.clamp(state.batteryLow, 0, 1);
    let powerFactor = isKeyOn ? 1.0 : 0.0;
    if (isKeyOn && batLow > 0.01) {
      const waveA = 0.5 + 0.5 * Math.sin(t * 27.3 + 0.7);
      const waveB = 0.5 + 0.5 * Math.sin(t * 11.9 + 2.1);
      const stutter = waveA * 0.55 + waveB * 0.45;
      const starterAmt = THREE.MathUtils.clamp(state.starterPress, 0, 1);
      if (batLow >= 0.96) {
        powerFactor = starterAmt > 0.1 ? (1 - batLow) * 2.0 * stutter : 0.0;
      } else {
        const smoothDrain = 1.0 - Math.pow(batLow, 1.15) * 0.96;
        const nearDeadFlicker = batLow > 0.65 ? ((batLow - 0.65) / 0.35) * 0.32 * (1 - stutter) : 0;
        const starterDip = starterAmt * (0.28 + 0.45 * batLow) * (0.45 + 0.55 * (1 - stutter));
        powerFactor = THREE.MathUtils.clamp(smoothDrain - nearDeadFlicker - starterDip, 0.0, 1.0);
      }
    }

    // Blue Honda Smart Key LED ring halo glows when ON, dies cleanly when turned to O or battery dead!
    mats.smartKeyRing.emissiveIntensity = isKeyOn ? 2.4 * powerFactor : 0.0;
    skFaceMat.emissiveIntensity = 0.16 + 0.24 * powerFactor;

    // 7. Lights (Headlight, DRL, Blazing 2.2 Hz Blinkers, Taillight)
    const autoBlinkPhase = Math.sin(t * Math.PI * 4.4) > -0.18;
    const effBlinkPhase =
      state.blinkerOnPhase === null || state.blinkerOnPhase === undefined
        ? autoBlinkPhase
        : Boolean(state.blinkerOnPhase);
    const leftLit = isKeyOn && powerFactor > 0.15 && effBlinkPhase && (state.blinker === 'left' || state.blinker === 'hazard');
    const rightLit = isKeyOn && powerFactor > 0.15 && effBlinkPhase && (state.blinker === 'right' || state.blinker === 'hazard');

    const hlPower = isKeyOn && state.headlight ? powerFactor : 0;
    mats.headlightCore.emissiveIntensity = hlPower > 0.02 ? 0.12 + hlPower * 2.55 : 0.04;
    mats.drlStrip.emissiveIntensity = isKeyOn ? 0.15 + 1.45 * powerFactor : 0.04;
    hlFlare.visible = hlPower > 0.05;
    mats.headlightFlare.opacity = hlPower * 0.30;
    hlFlare.scale.setScalar(0.68 + hlPower * 0.32);

    mats.blinkerLeft.emissiveIntensity = leftLit ? 4.8 * powerFactor : 0.08;
    mats.blinkerRight.emissiveIntensity = rightLit ? 4.8 * powerFactor : 0.08;
    leftBlinkerHaloMat.opacity = leftLit ? 0.94 * powerFactor : 0;
    rightBlinkerHaloMat.opacity = rightLit ? 0.94 * powerFactor : 0;
    for (const h of leftBlinkerHalos) h.visible = leftLit;
    for (const h of rightBlinkerHalos) h.visible = rightLit;

    const braking = state.frontBrake > 0.05 || state.rearBrake > 0.05;
    mats.tailLight.emissiveIntensity = !isKeyOn ? 0.05 : (braking ? 3.2 : 0.68) * powerFactor;

    // 8. Front Disc Brake Thermal Overheat Glow (Tip 2 💥 — cherry-orange-red front rotor!)
    const heat = THREE.MathUtils.clamp(state.brakeHeat, 0, 1);
    const heatPulse = 0.90 + 0.10 * Math.sin(t * 14.0);
    _tmpColor.copy(_heatCoolColor).lerp(_heatWarmColor, heat * 0.85);
    mats.frontDiscRotor.color.copy(_tmpColor);
    mats.frontDiscRotor.emissive.copy(_heatEmissiveLow).lerp(_heatEmissiveHigh, Math.pow(heat, 1.25));
    mats.frontDiscRotor.emissiveIntensity = Math.pow(heat, 1.12) * 5.4 * heatPulse;
    mats.caliperGold.emissive.copy(_heatEmissiveLow);
    mats.caliperGold.emissiveIntensity = Math.pow(heat, 1.8) * 1.4 * heatPulse;
    if (frontWheelSpin.userData.heatGlowGroup) {
      frontWheelSpin.userData.heatGlowGroup.visible = heat > 0.16;
    }
    mats.brakeHeatAura.opacity = Math.max(0, (heat - 0.16) / 0.84) * 0.88 * heatPulse;

    // 9. Scooter Dashboard Canvas (ZERO gears!)
    const lowFuelBlinkOn = state.t !== 0 ? Math.floor(t * 3.2) % 2 === 0 : Boolean(effBlinkPhase);
    dashboardRenderer.update({
      speed: state.speed,
      fuelLevel: state.fuelLevel,
      lowFuelBlinkOn,
      batteryLow: batLow,
      powerFactor,
      leftBlinker: leftLit,
      rightBlinker: rightLit,
      headlight: state.headlight,
      ignitionOn: isKeyOn,
    });
    dashGroup.userData.dashMat.emissiveIntensity = isKeyOn ? 0.06 + 0.84 * powerFactor : 0.04;

    // 10. Vietnamese Smartphone GPS Screen
    phoneMountGroup.visible = Boolean(state.phoneVisible);
    if (phoneMountGroup.visible) {
      phoneScreenRenderer.update({
        mode: state.phoneMode || 'off',
        progress: state.phoneProgress,
      });
      phoneScreenMat.emissiveIntensity = state.phoneMode === 'off' ? 0.0 : 0.94;
    }

    // 11. Highlight Halos
    const p = 0.5 + 0.5 * state.highlightPulse;
    const setHalo = (halo, active) => {
      if (!halo) return;
      halo.mesh.visible = active;
      halo.mat.opacity = active ? 0.35 + 0.6 * p : 0;
      halo.mesh.scale.setScalar(active ? 0.96 + 0.08 * p : 1);
    };
    const hl = state.highlight;
    setHalo(hlFrontBrake, hl === 'frontBrake' || hl === 'bothBrakes');
    setHalo(hlRearBrake, hl === 'rearBrake' || hl === 'bothBrakes');
    setHalo(hlSmartKey, hl === 'smartKey' || hl === 'ignition');
    setHalo(hlStarter, hl === 'starter');
    setHalo(hlPhone, hl === 'phone');
    setHalo(hlDashboard, hl === 'dashboard');
    setHalo(hlBrakeDisc, hl === 'brakeDisc' || hl === 'brakeHub');
    mats.brakeLeverAlu.emissive.setHex(hl === 'frontBrake' || hl === 'rearBrake' || hl === 'bothBrakes' ? 0xff4d6d : 0x000000);
    mats.brakeLeverAlu.emissiveIntensity = hl === 'frontBrake' || hl === 'rearBrake' || hl === 'bothBrakes' ? 0.40 * p : 0;
  }

  function setState(patch = {}) {
    const normalized = { ...patch };
    if (normalized.frontBrakePull !== undefined && normalized.frontBrake === undefined) {
      normalized.frontBrake = normalized.frontBrakePull;
    }
    if (normalized.rearBrakePress !== undefined && normalized.rearBrake === undefined) {
      normalized.rearBrake = normalized.rearBrakePress;
    }
    if (normalized.headlightOn !== undefined && normalized.headlight === undefined) {
      normalized.headlight = normalized.headlightOn;
    }
    if (normalized.keyPull !== undefined && normalized.knobProgress === undefined) {
      normalized.knobProgress = normalized.keyPull;
    }
    if (normalized.keyState !== undefined && normalized.ignitionOn === undefined) {
      normalized.ignitionOn = normalized.keyState === 'on';
    } else if (normalized.ignitionOn !== undefined && normalized.keyState === undefined) {
      normalized.keyState = normalized.ignitionOn ? 'on' : 'off';
    }
    Object.assign(state, normalized);
    applyState();
  }

  function setBodyPreset(presetName) {
    const p = BODY_PRESETS[presetName];
    if (!p) return;
    mats.bodyPaint.color.setHex(p.body);
  }

  applyState();

  return {
    root,
    mats,
    state,
    setState,
    setBodyPreset,
    parts: {
      steeringTurn,
      frontWheelSpin,
      rearWheelSpin,
      throttleGroup,
      frontBrakePivot,
      rearBrakePivot,
      kickstandGroup,
      dashGroup,
      phoneMountGroup,
      smartKeyPanelGroup,
      smartKeyKnobPivot,
      frontDiscLocal: new THREE.Vector3(FRONT_X, WHEEL_Y, -0.062),
      smartKeyLocal: new THREE.Vector3(0.252, 0.728, 0.088),
      exhaustTipLocal: new THREE.Vector3(-0.78, 0.42, 0.165),
      hornOriginLocal: new THREE.Vector3(0.42, 0.92, -0.14),
    },
  };
}

export function createStudioEnvironment(THREE, renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x141922);

  const addSoftbox = (w, h, color, intensity, pos, lookAt) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity) });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(...pos);
    mesh.lookAt(...lookAt);
    envScene.add(mesh);
  };

  addSoftbox(7.0, 2.2, 0xfff5e8, 2.4, [0.5, 4.5, 1.4], [0, 0.6, 0]);
  addSoftbox(6.0, 1.8, 0xbcd8ff, 1.9, [-2.5, 3.2, -3.5], [0, 0.5, 0]);
  addSoftbox(4.5, 1.6, 0xffe8d6, 1.2, [4.2, 1.8, 2.6], [0, 0.6, 0]);
  addSoftbox(10, 10, 0x1e2530, 0.6, [0, -2.5, 0], [0, 0, 0]);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  return envRT.texture;
}

export function createContactShadow(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(128, 64, 16, 128, 64, 122);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.34)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.25, 1.05),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(0, 0.0015, 0);
  return mesh;
}
