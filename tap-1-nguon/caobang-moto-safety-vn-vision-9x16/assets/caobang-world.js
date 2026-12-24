/**
 * Cao Bang Motorbike Safety Tips VN Vision 9:16 — Iconic 3D Cao Bằng World & 5-Mood Lighting Engine
 *
 * Coordinate System (meters, real 1:1 scale, shared with Honda Vision 110 & Anh Nam):
 *   +X = Forward travel direction
 *   +Y = Up (asphalt surface sits flush at y = 0.000)
 *   +Z = Right side (RIGHT driving lane: z = +1.45, right shoulder: z = +3.75)
 *   -Z = Left side  (LEFT oncoming lane: z = -1.45, valley drop-off & karst panorama)
 *
 * 100% deterministic — seeded PRNG only, pure seek-driven evaluation.
 */

export const WORLD_CONSTANTS = Object.freeze({
  ROAD_WIDTH: 6.4,
  RIGHT_LANE_Z: 1.45,
  LEFT_LANE_Z: -1.45,
  SHOULDER_RIGHT_Z: 3.75,
  SHOULDER_LEFT_Z: -3.75,
  ROAD_X_MIN: -52,
  ROAD_X_MAX: 112,
});

// ==================== DETERMINISTIC PRNG & MATH HELPERS ====================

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

/**
 * Analytic C2-smooth Mã Phục mountain pass S-bend centerline.
 * Guarantees z(0) = 0 and dz/dx(0) = 0 so bikeMount at x=0 always aligns cleanly with +X.
 * Positive curveAmount curves to +Z (right-hand blind bend); negative curves to -Z.
 */
function evalRoadCurve(x, curveAmount) {
  const c = clamp(curveAmount || 0, -1.5, 1.5);
  if (Math.abs(c) < 1e-5) {
    return {
      x,
      z: 0,
      dzdx: 0,
      yaw: 0,
      tangentX: 1,
      tangentZ: 0,
      normalX: 0,
      normalZ: 1,
    };
  }

  let z = 0;
  let dzdx = 0;

  if (x >= 0) {
    if (x <= 28) {
      const k = Math.PI / 28;
      z = c * 13.8 * (1 - Math.cos(x * k));
      dzdx = c * 13.8 * k * Math.sin(x * k);
    } else if (x <= 72) {
      const u = x - 28;
      const k = Math.PI / 44;
      z = c * (27.6 - 12.6 * (1 - Math.cos(u * k)));
      dzdx = -c * 12.6 * k * Math.sin(u * k);
    } else if (x <= 112) {
      const u = x - 72;
      const k = Math.PI / 40;
      z = c * (2.4 + 8.0 * (1 - Math.cos(u * k)));
      dzdx = c * 8.0 * k * Math.sin(u * k);
    } else {
      z = c * 18.4;
      dzdx = 0;
    }
  } else {
    const ax = -x;
    if (ax <= 44) {
      const k = Math.PI / 44;
      z = -c * 9.5 * (1 - Math.cos(ax * k));
      dzdx = c * 9.5 * k * Math.sin(ax * k);
    } else {
      z = -c * 19.0;
      dzdx = 0;
    }
  }

  const invLen = 1 / Math.hypot(1, dzdx);
  const tangentX = invLen;
  const tangentZ = dzdx * invLen;
  // Right-hand perpendicular in XZ plane (T x +Y = (-tz, 0, +tx) -> +Z when straight)
  const normalX = -tangentZ;
  const normalZ = tangentX;
  // Three.js rotation.y maps (+1, 0, 0) -> (cos(yaw), 0, -sin(yaw))
  const yaw = Math.atan2(-tangentZ, tangentX);

  return { x, z, dzdx, yaw, tangentX, tangentZ, normalX, normalZ };
}

function getRoadPointAt(x, curveAmount, laneOffsetZ = 0) {
  const c = evalRoadCurve(x, curveAmount);
  return {
    x: c.x + c.normalX * laneOffsetZ,
    y: 0,
    z: c.z + c.normalZ * laneOffsetZ,
    yaw: c.yaw,
    tangentX: c.tangentX,
    tangentZ: c.tangentZ,
    normalX: c.normalX,
    normalZ: c.normalZ,
  };
}

// ==================== PROCEDURAL TEXTURES ====================

function createSkyTexture(THREE, mood) {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(
    mood === 'morning'
      ? 1011
      : mood === 'midday'
        ? 2022
        : mood === 'rain'
          ? 3033
          : mood === 'sunset'
            ? 4044
            : 5055
  );

  const grad = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'morning') {
    grad.addColorStop(0.0, '#3f84ce');
    grad.addColorStop(0.24, '#6aa7de');
    grad.addColorStop(0.46, '#7eb6e6');
    grad.addColorStop(0.62, '#c9dfee');
    grad.addColorStop(0.74, '#f5d8a8');
    grad.addColorStop(0.83, '#f7e0b8');
    grad.addColorStop(0.91, '#9ab2a4');
    grad.addColorStop(1.0, '#4c6654');
  } else if (mood === 'midday') {
    grad.addColorStop(0.0, '#1969c4');
    grad.addColorStop(0.25, '#3b92e0');
    grad.addColorStop(0.50, '#7cc0ef');
    grad.addColorStop(0.68, '#cbe5f6');
    grad.addColorStop(0.79, '#e7f3fa');
    grad.addColorStop(0.89, '#88aa82');
    grad.addColorStop(1.0, '#3e623c');
  } else if (mood === 'afternoon') {
    // Bright warm late-afternoon daylight (Tip 8 ✅ "Home before dark" — still daylight before dusk!)
    grad.addColorStop(0.0, '#2372cb');
    grad.addColorStop(0.26, '#4d9ce2');
    grad.addColorStop(0.48, '#8cc5eb');
    grad.addColorStop(0.64, '#dce7ec');
    grad.addColorStop(0.75, '#ffe0a0');
    grad.addColorStop(0.84, '#ffca7a');
    grad.addColorStop(0.92, '#8fa382');
    grad.addColorStop(1.0, '#446342');
  } else if (mood === 'rain') {
    grad.addColorStop(0.0, '#2a3644');
    grad.addColorStop(0.26, '#3c4b5c');
    grad.addColorStop(0.54, '#506173');
    grad.addColorStop(0.74, '#637384');
    grad.addColorStop(0.86, '#4b5a68');
    grad.addColorStop(1.0, '#25303a');
  } else if (mood === 'sunset') {
    grad.addColorStop(0.0, '#162038');
    grad.addColorStop(0.18, '#2d2a50');
    grad.addColorStop(0.36, '#6e4466');
    grad.addColorStop(0.50, '#c06052');
    grad.addColorStop(0.62, '#f49752');
    grad.addColorStop(0.74, '#ffcf7a');
    grad.addColorStop(0.84, '#d98454');
    grad.addColorStop(1.0, '#241e27');
  } else {
    // 'night' — pitch-black unlit Cao Bằng mountain pass
    grad.addColorStop(0.0, '#020307');
    grad.addColorStop(0.48, '#04060b');
    grad.addColorStop(0.76, '#070b14');
    grad.addColorStop(0.88, '#04060b');
    grad.addColorStop(1.0, '#020305');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (mood === 'morning') {
    for (const sx of [W * 0.22, W * 0.72]) {
      const sun = ctx.createRadialGradient(sx, H * 0.72, 6, sx, H * 0.72, 220);
      sun.addColorStop(0.0, 'rgba(255, 252, 232, 0.96)');
      sun.addColorStop(0.24, 'rgba(255, 230, 178, 0.56)');
      sun.addColorStop(0.60, 'rgba(245, 216, 168, 0.20)');
      sun.addColorStop(1.0, 'rgba(245, 216, 168, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);
    }
    for (let i = 0; i < 24; i++) {
      const cx = rand() * W;
      const cy = H * (0.28 + rand() * 0.38);
      const rx = 65 + rand() * 130;
      const ry = 8 + rand() * 16;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255, 250, 238, 0.44)');
      cg.addColorStop(1, 'rgba(255, 245, 230, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mood === 'midday') {
    const sun = ctx.createRadialGradient(W * 0.35, H * 0.34, 8, W * 0.35, H * 0.34, 190);
    sun.addColorStop(0.0, 'rgba(255, 255, 245, 0.95)');
    sun.addColorStop(0.32, 'rgba(255, 252, 232, 0.42)');
    sun.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 32; i++) {
      const cx = rand() * W;
      const cy = H * (0.22 + rand() * 0.42);
      const rx = 50 + rand() * 115;
      const ry = 14 + rand() * 24;
      const cg = ctx.createRadialGradient(cx, cy, 6, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
      cg.addColorStop(0.55, 'rgba(240, 248, 255, 0.24)');
      cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mood === 'afternoon') {
    for (const sx of [W * 0.25, W * 0.75]) {
      const sun = ctx.createRadialGradient(sx, H * 0.68, 10, sx, H * 0.68, 240);
      sun.addColorStop(0.0, 'rgba(255, 252, 228, 0.96)');
      sun.addColorStop(0.24, 'rgba(255, 224, 152, 0.60)');
      sun.addColorStop(0.60, 'rgba(255, 200, 120, 0.22)');
      sun.addColorStop(1.0, 'rgba(255, 200, 120, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);
    }
    for (let i = 0; i < 24; i++) {
      const cx = rand() * W;
      const cy = H * (0.26 + rand() * 0.36);
      const rx = 58 + rand() * 120;
      const ry = 10 + rand() * 20;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, 'rgba(255, 248, 232, 0.50)');
      cg.addColorStop(1, 'rgba(255, 240, 212, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mood === 'rain') {
    // Heavy overcast storm bands + subtle lighter overhead cloud breaks for wet-road reflections
    for (let i = 0; i < 42; i++) {
      const cx = rand() * W;
      const cy = H * (0.12 + rand() * 0.62);
      const rx = 85 + rand() * 170;
      const ry = 14 + rand() * 28;
      const light = rand() > 0.58;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, light ? 'rgba(138, 158, 178, 0.34)' : 'rgba(34, 44, 56, 0.38)');
      cg.addColorStop(1, 'rgba(60, 75, 92, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else if (mood === 'sunset') {
    for (const sx of [W * 0.24, W * 0.76]) {
      const sun = ctx.createRadialGradient(sx, H * 0.66, 12, sx, H * 0.66, 280);
      sun.addColorStop(0.0, 'rgba(255, 248, 212, 0.98)');
      sun.addColorStop(0.20, 'rgba(255, 204, 122, 0.78)');
      sun.addColorStop(0.50, 'rgba(244, 151, 82, 0.36)');
      sun.addColorStop(1.0, 'rgba(244, 151, 82, 0)');
      ctx.fillStyle = sun;
      ctx.fillRect(0, 0, W, H);
    }
    for (let i = 0; i < 30; i++) {
      const cx = rand() * W;
      const cy = H * (0.34 + rand() * 0.38);
      const rx = 70 + rand() * 145;
      const ry = 7 + rand() * 15;
      const isLow = cy > H * 0.56;
      const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cg.addColorStop(0, isLow ? 'rgba(255, 186, 108, 0.54)' : 'rgba(176, 104, 128, 0.42)');
      cg.addColorStop(1, 'rgba(180, 100, 110, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Subtle crisp star pinpricks overhead in unlit mountain night
    for (let i = 0; i < 140; i++) {
      const sx = rand() * W;
      const sy = rand() * H * 0.56;
      const sz = rand() > 0.85 ? 1.8 : 1.0;
      const alpha = 0.25 + rand() * 0.55;
      ctx.fillStyle = `rgba(210, 226, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(sx, sy, sz, sz);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

function createAsphaltTextures(THREE, maxAniso) {
  function makeRoadColorMap(doubleYellow) {
    const W = 1024;
    const H = 512;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const rand = mulberry32(doubleYellow ? 202622 : 202611);

    // Rich charcoal mountain highway asphalt with subtle lane tire-track contrast
    const cross = ctx.createLinearGradient(0, 0, 0, H);
    cross.addColorStop(0.0, '#2a3038');
    cross.addColorStop(0.08, '#383f49');
    cross.addColorStop(0.24, '#323943'); // Left lane tire track
    cross.addColorStop(0.38, '#3d4550');
    cross.addColorStop(0.50, '#3f4752'); // Centerline crown
    cross.addColorStop(0.62, '#3d4550');
    cross.addColorStop(0.76, '#313842'); // Right lane tire track
    cross.addColorStop(0.92, '#383f49');
    cross.addColorStop(1.0, '#2a3038');
    ctx.fillStyle = cross;
    ctx.fillRect(0, 0, W, H);

    // Fine stone aggregate grain
    for (let i = 0; i < 16000; i++) {
      const x = rand() * W;
      const y = rand() * H;
      const bright = rand() > 0.52;
      const alpha = 0.04 + rand() * 0.09;
      const sz = 1 + rand() * 2.0;
      ctx.fillStyle = bright
        ? `rgba(222, 228, 236, ${alpha.toFixed(3)})`
        : `rgba(14, 18, 24, ${(alpha * 1.35).toFixed(3)})`;
      ctx.fillRect(x, y, sz, sz);
    }

    // Subtle longitudinal hairline tar seams
    ctx.fillStyle = 'rgba(20, 24, 30, 0.25)';
    ctx.fillRect(0, Math.round(H * 0.25), W, 2);
    ctx.fillRect(0, Math.round(H * 0.75), W, 2);

    // Crisp solid white shoulder edge lines (positioned at ±2.85m on 6.4m road -> ~5.5% inward from edge)
    const edgeYTop = Math.round(H * 0.055);
    const edgeYBot = Math.round(H * 0.945 - 12);
    ctx.fillStyle = 'rgba(248, 250, 255, 0.96)';
    ctx.fillRect(0, edgeYTop, W, 12);
    ctx.fillRect(0, edgeYBot, W, 12);

    // Bold Vietnamese yellow centerline (crisp wide dashed for straight passing roads, double solid for blind mountain bends!)
    ctx.fillStyle = '#ffca28';
    if (doubleYellow) {
      ctx.fillRect(0, 242, W, 10);
      ctx.fillRect(0, 260, W, 10);
    } else {
      const dashLen = 205;
      const gapLen = 136.33;
      for (let k = 0; k < 3; k++) {
        const x0 = Math.round(k * (dashLen + gapLen) + 22);
        ctx.fillRect(x0, 246, dashLen, 20);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.anisotropy = maxAniso;
    return tex;
  }

  // Scalar roughness map (NoColorSpace!) for realistic shimmering wet puddle sheen in rain
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 512;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d');
  const rRand = mulberry32(88991);
  rCtx.fillStyle = 'rgb(215, 215, 215)';
  rCtx.fillRect(0, 0, 512, 512);

  // Subtle tire-track polish
  rCtx.fillStyle = 'rgba(140, 140, 140, 0.45)';
  rCtx.fillRect(0, 115, 512, 54);
  rCtx.fillRect(0, 343, 512, 54);

  // Glossy wet rain puddle patches (dark pixels = low roughness = mirror reflection!)
  for (let i = 0; i < 38; i++) {
    const px = rRand() * 512;
    const py = 40 + rRand() * 432;
    const rx = 28 + rRand() * 72;
    const ry = 12 + rRand() * 34;
    const g = rCtx.createRadialGradient(px, py, 2, px, py, rx);
    g.addColorStop(0, 'rgba(35, 35, 35, 0.85)');
    g.addColorStop(0.55, 'rgba(95, 95, 95, 0.45)');
    g.addColorStop(1, 'rgba(215, 215, 215, 0)');
    rCtx.save();
    rCtx.translate(px, py);
    rCtx.scale(1, ry / rx);
    rCtx.fillStyle = g;
    rCtx.beginPath();
    rCtx.arc(0, 0, rx, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();
  }
  const roughnessTex = new THREE.CanvasTexture(rCanvas);
  roughnessTex.wrapS = THREE.RepeatWrapping;
  roughnessTex.wrapT = THREE.ClampToEdgeWrapping;
  roughnessTex.anisotropy = maxAniso;

  return {
    dashedMap: makeRoadColorMap(false),
    doubleMap: makeRoadColorMap(true),
    roughnessMap: roughnessTex,
  };
}

function createMistTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(44556);

  for (let i = 0; i < 16; i++) {
    const cx = 64 + rand() * 384;
    const cy = 44 + rand() * 44;
    const rx = 58 + rand() * 88;
    const ry = 18 + rand() * 24;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
    g.addColorStop(0.6, 'rgba(255, 255, 255, 0.08)');
    g.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createHeadlightTextures(THREE) {
  // Cone fade
  const c1 = document.createElement('canvas');
  c1.width = 128;
  c1.height = 256;
  const x1 = c1.getContext('2d');
  const g1 = x1.createLinearGradient(0, 0, 0, 256);
  g1.addColorStop(0.0, 'rgba(255, 245, 214, 0.56)');
  g1.addColorStop(0.32, 'rgba(255, 238, 198, 0.22)');
  g1.addColorStop(0.75, 'rgba(255, 228, 182, 0.06)');
  g1.addColorStop(1.0, 'rgba(255, 220, 170, 0.0)');
  x1.fillStyle = g1;
  x1.fillRect(0, 0, 128, 256);
  const coneTex = new THREE.CanvasTexture(c1);
  coneTex.colorSpace = THREE.SRGBColorSpace;

  // Ground headlight pool
  const c2 = document.createElement('canvas');
  c2.width = 256;
  c2.height = 256;
  const x2 = c2.getContext('2d');
  const g2 = x2.createRadialGradient(128, 128, 8, 128, 128, 122);
  g2.addColorStop(0.0, 'rgba(255, 246, 220, 0.88)');
  g2.addColorStop(0.35, 'rgba(255, 234, 188, 0.36)');
  g2.addColorStop(1.0, 'rgba(255, 220, 165, 0.0)');
  x2.fillStyle = g2;
  x2.fillRect(0, 0, 256, 256);
  const poolTex = new THREE.CanvasTexture(c2);
  poolTex.colorSpace = THREE.SRGBColorSpace;

  return { coneTex, poolTex };
}

function createMudTrackTexture(THREE, maxAniso) {
  const W = 1024;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(55123);

  ctx.fillStyle = '#5c4129';
  ctx.fillRect(0, 0, W, H);

  // Muddy tire ruts running lengthwise
  const rutGrad = ctx.createLinearGradient(0, 0, 0, H);
  rutGrad.addColorStop(0.0, '#4d5d34'); // Grassy mud verge
  rutGrad.addColorStop(0.14, '#6b4c30');
  rutGrad.addColorStop(0.28, '#3f2a19'); // Deep left rut
  rutGrad.addColorStop(0.48, '#7a5939'); // Raised center ridge
  rutGrad.addColorStop(0.72, '#3c2716'); // Deep right rut
  rutGrad.addColorStop(0.88, '#66482e');
  rutGrad.addColorStop(1.0, '#4a5a32');
  ctx.fillStyle = rutGrad;
  ctx.fillRect(0, 0, W, H);

  // Coarse gravel, clay clumps, stones
  for (let i = 0; i < 9000; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const sz = 1.5 + rand() * 5.0;
    const tone = rand();
    if (tone < 0.35) ctx.fillStyle = 'rgba(42, 28, 16, 0.35)';
    else if (tone < 0.7) ctx.fillStyle = 'rgba(138, 108, 76, 0.30)';
    else ctx.fillStyle = 'rgba(165, 160, 152, 0.38)'; // Loose limestone pebbles
    ctx.fillRect(x, y, sz, sz * (0.6 + rand() * 0.7));
  }

  // Dark wet mud patches inside ruts
  for (let i = 0; i < 18; i++) {
    const px = rand() * W;
    const py = i % 2 === 0 ? 120 + rand() * 60 : 320 + rand() * 70;
    const rx = 30 + rand() * 70;
    const ry = 12 + rand() * 26;
    const g = ctx.createRadialGradient(px, py, 3, px, py, rx);
    g.addColorStop(0, 'rgba(32, 22, 14, 0.78)');
    g.addColorStop(1, 'rgba(56, 38, 22, 0)');
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

function createChevronSignTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f8c61c';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#14171c';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = '#14171c';
  ctx.beginPath();
  ctx.moveTo(64, 34);
  ctx.lineTo(146, 34);
  ctx.lineTo(212, 128);
  ctx.lineTo(146, 222);
  ctx.lineTo(64, 222);
  ctx.lineTo(130, 128);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGasFasciaTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Petrolimex-style Vietnamese rural gas station fascia: royal blue + crisp white + bright orange-red band
  ctx.fillStyle = '#0052a5';
  ctx.fillRect(0, 0, 1024, 192);
  ctx.fillStyle = '#e64a19';
  ctx.fillRect(0, 134, 1024, 42);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 124, 1024, 10);
  ctx.fillRect(0, 176, 1024, 16);

  // Bold P emblem box
  ctx.fillStyle = '#e64a19';
  ctx.fillRect(34, 24, 82, 82);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 62px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', 75, 68);

  // Station title (100% Vietnamese)
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 56px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CỬA HÀNG XĂNG DẦU', 142, 68);

  // Fuel grades badge
  ctx.fillStyle = '#ffdf4d';
  ctx.font = '800 30px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('RON 95  ·  E5', 990, 156);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createPumpFaceTexture(THREE, gradeLabel, headerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#eef2f6';
  ctx.fillRect(0, 0, 256, 512);

  // Top fuel grade header
  ctx.fillStyle = headerColor;
  ctx.fillRect(0, 0, 256, 104);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 52px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(gradeLabel, 128, 54);

  // Digital LCD meter bezel
  ctx.fillStyle = '#18202a';
  ctx.fillRect(24, 132, 208, 128);
  ctx.fillStyle = '#25382e';
  ctx.fillRect(36, 146, 184, 46);
  ctx.fillRect(36, 202, 184, 44);

  ctx.fillStyle = '#8affb0';
  ctx.font = '700 30px monospace';
  ctx.textAlign = 'right';
  ctx.fillText('045.000', 210, 171);
  ctx.fillText('02.05 L', 210, 226);

  // Lower blue/red Petrolimex stripe
  ctx.fillStyle = '#0052a5';
  ctx.fillRect(0, 310, 256, 148);
  ctx.fillStyle = '#e64a19';
  ctx.fillRect(0, 458, 256, 54);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 30px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('CÂY XĂNG', 128, 384);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createShutterTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#6f7780';
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal corrugated rolling iron slats
  const slatH = 16;
  for (let y = 0; y < 512; y += slatH) {
    const g = ctx.createLinearGradient(0, y, 0, y + slatH);
    g.addColorStop(0.0, '#969fa8');
    g.addColorStop(0.35, '#7c858f');
    g.addColorStop(0.75, '#525a63');
    g.addColorStop(1.0, '#3a4047');
    ctx.fillStyle = g;
    ctx.fillRect(0, y, 512, slatH);
  }

  // Subtle vertical weathered grime & lock bar at bottom
  const rand = mulberry32(66109);
  for (let i = 0; i < 65; i++) {
    ctx.fillStyle = `rgba(38, 42, 48, ${(0.05 + rand() * 0.1).toFixed(3)})`;
    ctx.fillRect(rand() * 512, 0, 2 + rand() * 6, 512);
  }
  ctx.fillStyle = '#383e46';
  ctx.fillRect(0, 492, 512, 20);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.anisotropy = maxAniso;
  return tex;
}

function createClosedBoardTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');

  // Bold high-contrast crimson & crisp white Vietnamese shutter-down board
  ctx.fillStyle = '#181c24';
  ctx.fillRect(0, 0, 768, 384);
  ctx.fillStyle = '#c81e2b';
  ctx.fillRect(18, 18, 732, 348);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.strokeRect(36, 36, 696, 312);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 124px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ĐÓNG CỬA', 384, 168);

  ctx.fillStyle = '#ffe082';
  ctx.font = '800 44px Arial, sans-serif';
  ctx.fillText('TẠM NGHỈ · HẾT GIỜ', 384, 286);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createFallbackR420Texture(THREE) {
  // Exact 1080x900 (1.2:1) official Vietnamese R.420 blue residential sign fallback until PNG loads
  const canvas = document.createElement('canvas');
  canvas.width = 540;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0047ab';
  ctx.fillRect(0, 0, 540, 450);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 524, 434);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(22, 338);
  ctx.lineTo(22, 260);
  ctx.lineTo(66, 216);
  ctx.lineTo(110, 260);
  ctx.lineTo(110, 296);
  ctx.lineTo(124, 296);
  ctx.lineTo(124, 210);
  ctx.lineTo(132, 194);
  ctx.lineTo(132, 120);
  ctx.lineTo(158, 68);
  ctx.lineTo(184, 120);
  ctx.lineTo(184, 194);
  ctx.lineTo(192, 210);
  ctx.lineTo(192, 246);
  ctx.lineTo(222, 232);
  ctx.lineTo(276, 266);
  ctx.lineTo(276, 316);
  ctx.lineTo(290, 316);
  ctx.lineTo(290, 190);
  ctx.lineTo(298, 190);
  ctx.lineTo(298, 146);
  ctx.lineTo(304, 146);
  ctx.lineTo(304, 90);
  ctx.lineTo(354, 90);
  ctx.lineTo(354, 156);
  ctx.lineTo(360, 156);
  ctx.lineTo(360, 244);
  ctx.lineTo(380, 244);
  ctx.lineTo(380, 294);
  ctx.lineTo(388, 294);
  ctx.lineTo(388, 212);
  ctx.lineTo(424, 180);
  ctx.lineTo(460, 212);
  ctx.lineTo(460, 254);
  ctx.lineTo(492, 226);
  ctx.lineTo(518, 254);
  ctx.lineTo(518, 338);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCheckpointSignTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Official Vietnamese traffic police blue & high-visibility gold-yellow signboard
  ctx.fillStyle = '#0c3b8a';
  ctx.fillRect(0, 0, 768, 512);

  ctx.strokeStyle = '#ffd22e';
  ctx.lineWidth = 22;
  ctx.strokeRect(20, 20, 728, 472);

  // Top yellow header band
  ctx.fillStyle = '#ffd22e';
  ctx.fillRect(30, 30, 708, 136);
  ctx.fillStyle = '#0c234d';
  ctx.font = '900 94px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('CSGT', 384, 102);

  // Main Vietnamese police inspection label
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 74px Arial, sans-serif';
  ctx.fillText('CHỐT KIỂM TRA', 384, 272);

  // Sub-band
  ctx.fillStyle = '#ffd22e';
  ctx.font = '800 38px Arial, sans-serif';
  ctx.fillText('GIẢM TỐC ĐỘ · NỒNG ĐỘ CỒN', 384, 392);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSensLogoSignTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  // Matte obsidian architectural lightbox with subtle gold hairline border
  const bg = ctx.createLinearGradient(0, 0, 0, 320);
  bg.addColorStop(0, '#181a21');
  bg.addColorStop(0.5, '#101218');
  bg.addColorStop(1, '#181a21');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 320);

  ctx.strokeStyle = 'rgba(246, 204, 96, 0.55)';
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, 492, 300);

  // Stylized golden lotus emblem (upper-left beside "Sen's")
  ctx.save();
  ctx.translate(106, 132);
  ctx.strokeStyle = '#ffda6b';
  ctx.fillStyle = 'rgba(255, 214, 92, 0.22)';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  // Center petal
  ctx.beginPath();
  ctx.moveTo(0, -64);
  ctx.quadraticCurveTo(28, -22, 0, 26);
  ctx.quadraticCurveTo(-28, -22, 0, -64);
  ctx.fill();
  ctx.stroke();
  // Inner left & right petals
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 6, 24);
    ctx.quadraticCurveTo(s * 54, -8, s * 46, -50);
    ctx.quadraticCurveTo(s * 14, -22, s * 6, 24);
    ctx.fill();
    ctx.stroke();
    // Outer sweeping petals
    ctx.beginPath();
    ctx.moveTo(s * 10, 26);
    ctx.quadraticCurveTo(s * 72, 16, s * 68, -20);
    ctx.quadraticCurveTo(s * 34, -4, s * 10, 26);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Elegant golden script "Sen's" (ZERO phone numbers or address text)
  ctx.save();
  ctx.shadowColor = 'rgba(255, 212, 92, 0.55)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffe284';
  ctx.font = 'italic 700 116px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText("Sen's", 322, 152);
  ctx.restore();

  // Crisp decorative gold flourish bar below
  const bar = ctx.createLinearGradient(76, 0, 436, 0);
  bar.addColorStop(0, 'rgba(255, 218, 107, 0.0)');
  bar.addColorStop(0.2, 'rgba(255, 218, 107, 0.9)');
  bar.addColorStop(0.8, 'rgba(255, 218, 107, 0.9)');
  bar.addColorStop(1, 'rgba(255, 218, 107, 0.0)');
  ctx.fillStyle = bar;
  ctx.fillRect(76, 232, 360, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createHomestaySignTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  // Deep architectural navy-charcoal fascia panel so crisp white "HOMESTAY" pops in BOTH daylight & dusk
  const bg = ctx.createLinearGradient(0, 0, 0, 320);
  bg.addColorStop(0, '#182235');
  bg.addColorStop(0.5, '#131b2c');
  bg.addColorStop(1, '#1a253a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 320);

  // Subtle brushed-chrome top & bottom border accents
  ctx.fillStyle = 'rgba(210, 224, 245, 0.38)';
  ctx.fillRect(10, 10, 1004, 5);
  ctx.fillRect(10, 305, 1004, 5);

  // Clean softly-backlit white channel letters: HOMESTAY (ZERO phone numbers, ZERO harsh white bloom!)
  ctx.save();
  ctx.shadowColor = 'rgba(186, 214, 244, 0.52)';
  ctx.shadowBlur = 10;
  ctx.fillStyle = '#eceff5';
  ctx.font = '900 152px Arial, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOMESTAY', 512, 166);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGranitePierTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(77111);

  ctx.fillStyle = '#9c7849';
  ctx.fillRect(0, 0, 512, 512);

  // Mottled warm Vietnamese golden-brown granite crystal clusters
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1.2 + rand() * 4.2;
    const p = rand();
    if (p < 0.28) ctx.fillStyle = 'rgba(202, 168, 114, 0.44)';
    else if (p < 0.56) ctx.fillStyle = 'rgba(118, 82, 42, 0.42)';
    else if (p < 0.80) ctx.fillStyle = 'rgba(62, 44, 26, 0.36)';
    else ctx.fillStyle = 'rgba(232, 206, 158, 0.34)';
    ctx.fillRect(x, y, r, r * (0.7 + rand() * 0.8));
  }

  // Subtle horizontal stone cladding joints
  ctx.fillStyle = 'rgba(54, 38, 22, 0.38)';
  for (let j = 1; j < 4; j++) {
    ctx.fillRect(0, j * 128, 512, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2.4);
  tex.anisotropy = maxAniso;
  return tex;
}

function createBrownFacadeTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(77222);

  ctx.fillStyle = '#442216';
  ctx.fillRect(0, 0, 512, 512);

  // Fine architectural deep reddish-brown grooved exterior cladding lines
  for (let y = 0; y < 512; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? 'rgba(24, 10, 6, 0.34)' : 'rgba(92, 50, 34, 0.16)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let i = 0; i < 2400; i++) {
    const shade = rand() < 0.5 ? 'rgba(22, 9, 5, 0.16)' : 'rgba(108, 62, 40, 0.12)';
    ctx.fillStyle = shade;
    ctx.fillRect(rand() * 512, rand() * 512, 2 + rand() * 4, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createPleatedCurtainTexture(THREE, maxAniso, baseRgb, shadowRgb, hiRgb, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(seed);

  ctx.fillStyle = `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`;
  ctx.fillRect(0, 0, 512, 512);

  // Flowing vertical curtain folds
  const folds = 16;
  const fw = 512 / folds;
  for (let i = 0; i < folds; i++) {
    const x0 = i * fw;
    const jitter = (rand() - 0.5) * 4;
    const g = ctx.createLinearGradient(x0 + jitter, 0, x0 + fw + jitter, 0);
    g.addColorStop(0.0, `rgb(${shadowRgb[0]},${shadowRgb[1]},${shadowRgb[2]})`);
    g.addColorStop(0.32, `rgb(${hiRgb[0]},${hiRgb[1]},${hiRgb[2]})`);
    g.addColorStop(0.62, `rgb(${baseRgb[0]},${baseRgb[1]},${baseRgb[2]})`);
    g.addColorStop(1.0, `rgb(${shadowRgb[0]},${shadowRgb[1]},${shadowRgb[2]})`);
    ctx.fillStyle = g;
    ctx.fillRect(x0, 0, fw + 1, 512);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = maxAniso;
  return tex;
}

function createCourtyardTileTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(71717);

  // Warm stone taupe grout lines (keeps tile grid crisp without glare)
  ctx.fillStyle = '#8b8172';
  ctx.fillRect(0, 0, 512, 512);

  // Warm muted cream-travertine stone courtyard tiles (4x4 per repeat — zero white blowout!)
  const n = 4;
  const step = 512 / n;
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const v = 174 + Math.floor(rand() * 14);
      ctx.fillStyle = `rgb(${v}, ${v - 11}, ${v - 26})`;
      ctx.fillRect(c * step + 3, r * step + 3, step - 6, step - 6);
      // Subtle natural travertine mineral variation
      ctx.fillStyle = 'rgba(136, 122, 102, 0.16)';
      ctx.fillRect(c * step + 10, r * step + 14, step * 0.52, step * 0.22);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 3.2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createSidewalkApronTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(71888);

  ctx.fillStyle = '#5a5650';
  ctx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const cols = 6;
  const rh = 512 / rows;
  const cw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const s = 120 + Math.floor(rand() * 20);
      ctx.fillStyle = `rgb(${s + 6}, ${s + 1}, ${s - 8})`;
      ctx.fillRect(c * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.4, 4.2);
  tex.anisotropy = maxAniso;
  return tex;
}

function createWoodSlatsTexture(THREE, maxAniso) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(77333);

  ctx.fillStyle = '#5c341a';
  ctx.fillRect(0, 0, 512, 512);

  const slats = 20;
  const sw = 512 / slats;
  for (let i = 0; i < slats; i++) {
    const x = i * sw;
    const tone = Math.floor(rand() * 22);
    ctx.fillStyle = `rgb(${132 + tone}, ${82 + Math.floor(tone * 0.7)}, ${44 + Math.floor(tone * 0.4)})`;
    ctx.fillRect(x + 2, 0, sw - 4, 512);
    ctx.fillStyle = 'rgba(42, 22, 10, 0.52)';
    ctx.fillRect(x, 0, 2, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createGlowSpriteTexture(THREE, innerColor, midColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);
  const g = ctx.createRadialGradient(128, 128, 6, 128, 128, 124);
  g.addColorStop(0.0, innerColor || 'rgba(255, 238, 178, 0.92)');
  g.addColorStop(0.35, midColor || 'rgba(255, 178, 64, 0.36)');
  g.addColorStop(0.75, 'rgba(255, 150, 38, 0.08)');
  g.addColorStop(1.0, 'rgba(255, 140, 30, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWallSconceConeTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  // Twin warm golden triangular light washes radiating UP and DOWN from sconce center (128, 256)
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(128, 256);
    ctx.lineTo(18, 256 + dir * 246);
    ctx.lineTo(238, 256 + dir * 246);
    ctx.closePath();
    ctx.clip();

    const g = ctx.createRadialGradient(128, 256, 4, 128, 256 + dir * 48, 240);
    g.addColorStop(0.0, 'rgba(255, 244, 198, 0.96)');
    g.addColorStop(0.22, 'rgba(255, 206, 104, 0.72)');
    g.addColorStop(0.58, 'rgba(248, 168, 62, 0.28)');
    g.addColorStop(1.0, 'rgba(248, 148, 42, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, dir < 0 ? 0 : 256, 256, 256);
    ctx.restore();
  }

  // Bright compact center halo right around fixture
  const core = ctx.createRadialGradient(128, 256, 2, 128, 256, 36);
  core.addColorStop(0, 'rgba(255, 252, 224, 0.98)');
  core.addColorStop(0.5, 'rgba(255, 214, 118, 0.45)');
  core.addColorStop(1, 'rgba(255, 192, 82, 0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(88, 216, 80, 80);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGrandfatherClockFaceTexture(THREE) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#3c2414';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#f5ecd4';
  ctx.beginPath();
  ctx.arc(128, 128, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c89b3c';
  ctx.lineWidth = 10;
  ctx.stroke();

  ctx.strokeStyle = '#241810';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 78, 128 + Math.sin(a) * 78);
    ctx.lineTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96);
    ctx.stroke();
  }

  // Clock hands (~5:35 late afternoon)
  ctx.strokeStyle = '#1b1410';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 + 38, 128 + 36);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 - 44, 128 + 58);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createVillageYardTexture(THREE, maxAniso) {
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(41414);

  // Warm sunlit Cao Bằng packed-earth rural home front yard ("sân nhà sàn") with organic soft-feathered edges!
  ctx.clearRect(0, 0, W, H);

  // Soft rounded organic earth courtyard footprint (leaves alpha=0 around outer perimeter for seamless blend!)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(24, 18, W - 48, H - 36, 46);
  ctx.clip();

  ctx.fillStyle = '#c2a472';
  ctx.fillRect(0, 0, W, H);

  // Sunlit packed-earth grain & tiny warm clay/pebble flecks
  for (let i = 0; i < 6500; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const sz = 1.5 + rand() * 3.5;
    const r = rand();
    if (r < 0.45) ctx.fillStyle = 'rgba(154, 120, 76, 0.24)';
    else if (r < 0.85) ctx.fillStyle = 'rgba(222, 198, 154, 0.22)';
    else ctx.fillStyle = 'rgba(125, 118, 106, 0.26)';
    ctx.fillRect(x, y, sz, sz);
  }

  // Subtle flat stepping stones leading from road gateway back toward Tày stilt house stairs
  ctx.fillStyle = 'rgba(148, 144, 134, 0.82)';
  for (let s = 0; s < 5; s++) {
    const sx = 256 + (s % 2 === 0 ? -14 : 16);
    const sy = 96 + s * 78;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 38, 22, (s - 2) * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Feather perimeter smoothly into grass verge using destination-in radial/edge alpha fade
  ctx.globalCompositeOperation = 'destination-in';
  const maskX = ctx.createLinearGradient(0, 0, W, 0);
  maskX.addColorStop(0.0, 'rgba(0,0,0,0)');
  maskX.addColorStop(0.11, 'rgba(0,0,0,1)');
  maskX.addColorStop(0.89, 'rgba(0,0,0,1)');
  maskX.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = maskX;
  ctx.fillRect(0, 0, W, H);

  const maskY = ctx.createLinearGradient(0, 0, 0, H);
  maskY.addColorStop(0.0, 'rgba(0,0,0,0)');
  maskY.addColorStop(0.10, 'rgba(0,0,0,1)');
  maskY.addColorStop(0.90, 'rgba(0,0,0,1)');
  maskY.addColorStop(1.0, 'rgba(0,0,0,0)');
  ctx.fillStyle = maskY;
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createSteepDownhillSignTexture(THREE, maxAniso) {
  // Official Vietnamese W.219 steep downhill triangular warning sign (10% grade!)
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);

  // Outer red warning triangle with rounded vertices
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(256, 26);
  ctx.lineTo(486, 458);
  ctx.lineTo(26, 458);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 46;
  ctx.strokeStyle = '#d91e2a';
  ctx.fillStyle = '#ffd016';
  ctx.stroke();
  ctx.fill();
  ctx.restore();

  // Steep diagonal downhill slope triangle wedge
  ctx.fillStyle = '#14171d';
  ctx.beginPath();
  ctx.moveTo(116, 412);
  ctx.lineTo(116, 286);
  ctx.lineTo(404, 412);
  ctx.closePath();
  ctx.fill();

  // Bold 10% label above slope
  ctx.fillStyle = '#14171d';
  ctx.font = '900 104px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('10%', 278, 258);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

function createPotholeTexture(THREE, maxAniso) {
  // Jagged fractured asphalt pothole ("ổ gà") — pale cracked gravel rim + deep recessed pitch-dark crater!
  const W = 512;
  const H = 512;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const rand = mulberry32(80808);
  ctx.clearRect(0, 0, W, H);

  // Build jagged irregular polygon vertices
  const cx = 256;
  const cy = 256;
  const pts = [];
  const N = 22;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const rad = 148 + Math.sin(a * 3 + 0.7) * 32 + Math.cos(a * 5 - 1.1) * 24 + (rand() - 0.5) * 34;
    pts.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad * 0.82]);
  }

  // Radiating weathered fractured cracks extending outward onto asphalt
  ctx.strokeStyle = 'rgba(116, 124, 134, 0.78)';
  ctx.lineWidth = 4.5;
  for (let i = 0; i < 12; i++) {
    const p = pts[(i * 2) % N];
    const ang = Math.atan2(p[1] - cy, p[0] - cx) + (rand() - 0.5) * 0.35;
    const len = 36 + rand() * 52;
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    ctx.lineTo(p[0] + Math.cos(ang) * len * 0.5 + (rand() - 0.5) * 14, p[1] + Math.sin(ang) * len * 0.5 + (rand() - 0.5) * 14);
    ctx.lineTo(p[0] + Math.cos(ang) * len, p[1] + Math.sin(ang) * len);
    ctx.stroke();
  }

  // Fractured rough asphalt lip around rim (catches dim headlight cleanly without blowing out white!)
  ctx.beginPath();
  pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
  ctx.closePath();
  ctx.lineWidth = 24;
  ctx.strokeStyle = 'rgba(92, 98, 108, 0.88)';
  ctx.stroke();

  // Inner crumbled dirt-grey cliff step
  ctx.fillStyle = '#2d2720';
  ctx.fill();

  // Deep pitch-dark crater core
  ctx.save();
  ctx.beginPath();
  pts.forEach((p, idx) => {
    const ix = lerp(cx, p[0], 0.78);
    const iy = lerp(cy, p[1], 0.78);
    if (idx === 0) ctx.moveTo(ix, iy);
    else ctx.lineTo(ix, iy);
  });
  ctx.closePath();
  const coreGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, 155);
  coreGrad.addColorStop(0.0, '#050608');
  coreGrad.addColorStop(0.65, '#12100e');
  coreGrad.addColorStop(1.0, '#2c251d');
  ctx.fillStyle = coreGrad;
  ctx.fill();
  ctx.restore();

  // Scattered dark-grey & muted limestone crumbs along broken asphalt lip
  for (let i = 0; i < 140; i++) {
    const p = pts[Math.floor(rand() * N)];
    const px = p[0] + (rand() - 0.5) * 28;
    const py = p[1] + (rand() - 0.5) * 26;
    const sz = 2.0 + rand() * 5.0;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(118, 124, 132, 0.75)' : 'rgba(46, 42, 38, 0.82)';
    ctx.fillRect(px, py, sz, sz * 0.75);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  return tex;
}

// ==================== ICONIC CAO BẰNG LIMESTONE KARST GEOMETRY ====================

/**
 * Builds a dramatic multi-spire Cao Bằng limestone karst massif ("núi đá vôi tai mèo dựng đứng"):
 * - Steep near-vertical fluted limestone cliffs + jagged cat-ear serrated crests
 * - Strictly positive top radii (zero degenerate tips, zero NaN normals!)
 * - Baked slope- & elevation-driven vertex colors: pale weathered grey limestone cliffs +
 *   deep emerald tropical jungle skirts & ledges.
 */
function createCaoBangKarstMassifGeometry(THREE, { baseRadius, height, spireCount = 3, seed = 1001 }) {
  const rand = mulberry32(seed);
  const positions = [];
  const colors = [];

  const colorRockLight = new THREE.Color(0xb2b6b0);
  const colorRockMid = new THREE.Color(0x889094);
  const colorRockDark = new THREE.Color(0x555e64);
  const colorJungleDeep = new THREE.Color(0x133e22);
  const colorJungleMid = new THREE.Color(0x225a2e);
  const colorJungleBright = new THREE.Color(0x367439);
  const tmpC1 = new THREE.Color();
  const tmpC2 = new THREE.Color();
  const tmpFinal = new THREE.Color();

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const nrm = new THREE.Vector3();

  function pushTriangle(p0, p1, p2, maxH, spireSeed) {
    vA.set(p0[0], p0[1], p0[2]);
    vB.set(p1[0], p1[1], p1[2]);
    vC.set(p2[0], p2[1], p2[2]);
    e1.subVectors(vB, vA);
    e2.subVectors(vC, vA);
    nrm.crossVectors(e1, e2);
    const len = nrm.length();
    if (len < 1e-6 || !Number.isFinite(len)) return;
    nrm.multiplyScalar(1 / len);

    const avgY = (p0[1] + p1[1] + p2[1]) / 3;
    const hNorm = clamp(avgY / Math.max(1, maxH), 0, 1);
    const ny = clamp(nrm.y, -1, 1);
    const strata = Math.sin(avgY * 0.42 + spireSeed) * 0.5 + 0.5;
    const micro = Math.sin((p0[0] + p1[2]) * 0.31 + spireSeed * 1.7) * 0.5 + 0.5;

    // Sheer vertical limestone cliffs (ny < 0.36) & upper jagged crests expose weathered pale limestone;
    // lush deep emerald Cao Bằng rainforest drapes the slopes, talus skirts, saddles & rocky ledges!
    const sheerFactor = smoothstep(0.46, 0.14, ny);
    const summitRock = smoothstep(0.66, 0.94, hNorm) * 0.62;
    const rockMix = clamp(sheerFactor * 0.85 + summitRock + (strata - 0.5) * 0.24 - (1 - hNorm) * 0.42, 0, 1);

    // Rock color: pale silver-grey limestone with vertical rain streaks
    tmpC1.copy(colorRockDark).lerp(colorRockMid, strata).lerp(colorRockLight, micro * 0.60 + hNorm * 0.22);
    // Jungle color: rich deep jade-emerald forest with sunlit crown variation
    tmpC2.copy(colorJungleDeep).lerp(colorJungleMid, 0.35 + hNorm * 0.45).lerp(colorJungleBright, micro * 0.35);

    tmpFinal.copy(tmpC2).lerp(tmpC1, rockMix);
    // Grounded ambient occlusion toward valley floor
    const ao = 0.64 + 0.36 * smoothstep(0.0, 0.34, hNorm);
    tmpFinal.multiplyScalar(ao);

    positions.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
    for (let k = 0; k < 3; k++) {
      colors.push(tmpFinal.r, tmpFinal.g, tmpFinal.b);
    }
  }

  for (let s = 0; s < spireCount; s++) {
    const isMain = s === 0;
    const spSeed = seed + s * 97.3;
    const rBase = isMain ? baseRadius : baseRadius * (0.52 + rand() * 0.34);
    const hSpire = isMain ? height : height * (0.58 + rand() * 0.34);
    const angleOff = (s / Math.max(1, spireCount - 1)) * Math.PI * 2 + rand() * 0.9;
    const distOff = isMain ? 0 : baseRadius * (0.48 + rand() * 0.32);
    const ox = isMain ? 0 : Math.cos(angleOff) * distOff;
    const oz = isMain ? 0 : Math.sin(angleOff) * distOff * 0.68;

    const radialSegs = isMain ? 14 : 11;
    const heightSegs = isMain ? 11 : 9;
    const k1 = 3 + Math.floor(rand() * 2);
    const k2 = 5 + Math.floor(rand() * 3);
    const k3 = 7 + Math.floor(rand() * 3);
    const p1 = rand() * Math.PI * 2;
    const p2 = rand() * Math.PI * 2;
    const p3 = rand() * Math.PI * 2;
    const leanX = (rand() - 0.5) * rBase * 0.24;
    const leanZ = (rand() - 0.5) * rBase * 0.16;
    const stretchZ = 0.66 + rand() * 0.28;

    // Build vertical rings with steep tower-karst silhouette (broad talus skirt -> near-vertical cliff -> craggy crest)
    const rings = [];
    for (let iy = 0; iy <= heightSegs; iy++) {
      const u = iy / heightSegs;
      const ring = [];

      // Iconic Northern Vietnam Cao Bằng tower-karst silhouette (broad rugged shoulders + sheer cliff walls + serrated cat-ear crest)
      let profileR;
      if (u < 0.28) {
        // Flared emerald jungle talus foot
        profileR = lerp(1.16, 0.84, smoothstep(0, 0.28, u));
      } else if (u < 0.78) {
        // Steep near-vertical fluted limestone tower wall with craggy rock ledges
        const w = (u - 0.28) / 0.50;
        profileR = lerp(0.84, 0.54, Math.pow(w, 1.15)) + Math.sin(w * Math.PI * 3) * 0.055;
      } else {
        // Serrated "tai mèo" upper crag shoulder -> strict non-zero crown >= 0.24
        const w = (u - 0.78) / 0.22;
        profileR = lerp(0.54, 0.24, Math.pow(w, 0.95));
      }

      for (let ir = 0; ir < radialSegs; ir++) {
        const ang = (ir / radialSegs) * Math.PI * 2;
        // Ridged cat-ear limestone fluting (sharp vertical rock spines)
        const ridgeA = 1 - 2 * Math.abs(Math.sin(ang * k1 * 0.5 + p1));
        const ridgeB = Math.cos(ang * k2 + p2 + u * 1.1);
        const ridgeC = Math.sin(ang * k3 + p3);
        const fluteAmp = 0.20 + 0.16 * Math.sin(u * Math.PI);
        const r = Math.max(0.28, rBase * profileR * (1 + fluteAmp * (0.55 * ridgeA + 0.30 * ridgeB + 0.15 * ridgeC)));

        // Jagged serrated crown height modulation near the top ("tai mèo" jagged ridge)
        const crownJagged =
          u > 0.65
            ? smoothstep(0.65, 1.0, u) * hSpire * 0.13 * (0.6 * ridgeA + 0.4 * Math.sin(ang * 2 + p2))
            : 0;
        const y = Math.max(0, u * hSpire + crownJagged);
        const x = ox + Math.cos(ang) * r + leanX * u;
        const z = oz + Math.sin(ang) * r * stretchZ + leanZ * u;
        ring.push([x, y, z]);
      }
      rings.push(ring);
    }

    // Side quads split into crisp faceted triangles
    for (let iy = 0; iy < heightSegs; iy++) {
      const r0 = rings[iy];
      const r1 = rings[iy + 1];
      for (let ir = 0; ir < radialSegs; ir++) {
        const irn = (ir + 1) % radialSegs;
        // Outward CCW winding when viewed from outside (+X -> -Z -> -X -> +Z around +Y)
        pushTriangle(r0[ir], r0[irn], r1[irn], hSpire, spSeed);
        pushTriangle(r0[ir], r1[irn], r1[ir], hSpire, spSeed);
      }
    }

    // Faceted jagged peak ridge cap (strictly offset apex above top ring — zero degenerate triangles!)
    const topRing = rings[heightSegs];
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (let ir = 0; ir < radialSegs; ir++) {
      cx += topRing[ir][0];
      cy += topRing[ir][1];
      cz += topRing[ir][2];
    }
    const apex = [cx / radialSegs, cy / radialSegs + hSpire * 0.085, cz / radialSegs];
    for (let ir = 0; ir < radialSegs; ir++) {
      const irn = (ir + 1) % radialSegs;
      pushTriangle(topRing[ir], topRing[irn], apex, hSpire, spSeed);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Build a craggy jagged boulder (for muddy shortcut track & cliff boulders — zero smooth spheres!).
 */
function createJaggedBoulderGeometry(THREE, radius, seed) {
  const rand = mulberry32(seed);
  const geo = new THREE.DodecahedronGeometry(radius, 1);
  const pos = geo.attributes.position;
  const kx = 1.6 + rand() * 1.4;
  const ky = 1.4 + rand() * 1.3;
  const kz = 1.5 + rand() * 1.4;
  const p = rand() * Math.PI * 2;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const n = 0.78 + 0.28 * Math.sin(x * kx + p) * Math.cos(z * kz - p) + 0.14 * Math.sin(y * ky + p);
    // Flatten underside slightly so boulders sit naturally embedded in mud
    const yScale = y < 0 ? 0.55 : 0.85;
    pos.setXYZ(i, x * n * 1.15, y * n * yScale, z * n);
  }
  const faceted = geo.index ? geo.toNonIndexed() : geo;
  faceted.computeVertexNormals();
  return faceted;
}

// ==================== VALLEY ARCHITECTURE & TROPICAL FOLIAGE ====================

/**
 * Authentic wooden Cao Bằng Tày stilt house ("Nhà sàn người Tày").
 */
function buildTayStiltHouse(THREE, mats, rand) {
  const g = new THREE.Group();
  const w = 3.6 + rand() * 0.9;
  const d = 2.6 + rand() * 0.6;
  const stiltH = 1.35;
  const wallH = 1.48;

  // Raised timber stilts
  const postGeo = new THREE.CylinderGeometry(0.068, 0.082, stiltH, 6);
  for (const sx of [-w * 0.42, -w * 0.14, w * 0.14, w * 0.42]) {
    for (const sz of [-d * 0.40, 0, d * 0.40]) {
      const post = new THREE.Mesh(postGeo, mats.timber);
      post.position.set(sx, stiltH * 0.5, sz);
      g.add(post);
    }
  }

  // Timber veranda deck extending slightly forward
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.12, d + 0.55), mats.timber);
  deck.position.set(0, stiltH, 0.15);
  g.add(deck);

  // Dark plank upper living floor
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), mats.houseWood);
  walls.position.set(0, stiltH + wallH * 0.5, 0);
  g.add(walls);

  // Traditional sloping yin-yang tile roof (extruded pitched gable)
  const roofH = 1.38;
  const rShape = new THREE.Shape();
  rShape.moveTo(-(d * 0.68), 0);
  rShape.lineTo(0, roofH);
  rShape.lineTo(d * 0.68, 0);
  rShape.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(rShape, { depth: w + 0.95, bevelEnabled: false });
  roofGeo.rotateY(Math.PI / 2);
  roofGeo.translate(-(w + 0.95) * 0.5, stiltH + wallH - 0.08, 0);
  const roof = new THREE.Mesh(roofGeo, mats.roofTile);
  g.add(roof);

  // Warm glowing windows on front (+Z facing road) and back
  for (const wx of [-w * 0.28, 0, w * 0.28]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.46), mats.windowGlow);
    win.position.set(wx, stiltH + wallH * 0.54, d * 0.5 + 0.03);
    g.add(win);
  }
  return g;
}

/**
 * Lush Cao Bằng tropical mountain tree & bamboo clump (layered faceted canopies — zero cartoon cones!).
 */
function buildCaoBangFoliageCluster(THREE, mats, rand, includeBamboo = true) {
  const g = new THREE.Group();
  const treeCount = 2 + Math.floor(rand() * 2);
  const crownGeo = new THREE.DodecahedronGeometry(1.0, 1);

  for (let k = 0; k < treeCount; k++) {
    const tGroup = new THREE.Group();
    const s = 0.78 + rand() * 0.55;
    tGroup.position.set((k - (treeCount - 1) * 0.5) * 1.45 + (rand() - 0.5) * 0.4, 0, (rand() - 0.5) * 1.1);

    const trunkH = 1.65 * s;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.13 * s, trunkH, 7), mats.timber);
    trunk.position.y = trunkH * 0.5;
    trunk.rotation.z = (rand() - 0.5) * 0.12;
    tGroup.add(trunk);

    const fMat = k % 2 === 0 ? mats.foliageDeep : mats.foliageMid;
    const puffs = [
      { x: 0, y: trunkH + 0.65 * s, z: 0, sx: 1.05, sy: 0.72, sz: 0.95 },
      { x: 0.55 * s, y: trunkH + 0.35 * s, z: 0.28 * s, sx: 0.75, sy: 0.56, sz: 0.72 },
      { x: -0.52 * s, y: trunkH + 0.42 * s, z: -0.22 * s, sx: 0.72, sy: 0.58, sz: 0.78 },
      { x: 0.1 * s, y: trunkH + 1.12 * s, z: -0.1 * s, sx: 0.68, sy: 0.52, sz: 0.68 },
    ];
    for (const p of puffs) {
      const puff = new THREE.Mesh(crownGeo, fMat);
      puff.position.set(p.x, p.y, p.z);
      puff.scale.set(p.sx * s, p.sy * s, p.sz * s);
      puff.rotation.set(rand() * 1.2, rand() * 3.1, rand() * 0.8);
      tGroup.add(puff);
    }
    g.add(tGroup);
  }

  if (includeBamboo) {
    const bGroup = new THREE.Group();
    bGroup.position.set(1.6, 0, 0.3);
    for (let b = 0; b < 5; b++) {
      const h = 3.2 + rand() * 1.6;
      const culm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, h, 5), mats.bamboo);
      culm.position.set((rand() - 0.5) * 0.55, h * 0.5, (rand() - 0.5) * 0.55);
      culm.rotation.z = (rand() - 0.5) * 0.24;
      culm.rotation.x = (rand() - 0.5) * 0.20;
      bGroup.add(culm);

      const tuft = new THREE.Mesh(crownGeo, mats.foliageBright);
      tuft.position.set(culm.position.x - Math.sin(culm.rotation.z) * h * 0.42, h * 0.88, culm.position.z);
      tuft.scale.set(0.58, 0.30, 0.52);
      bGroup.add(tuft);
    }
    g.add(bGroup);
  }

  return g;
}

/**
 * Potted tropical palm / frond planter for Cao Bằng courtyard landscaping.
 */
function buildCourtyardPalmPlanter(THREE, mats, seed) {
  const rand = mulberry32(seed);
  const g = new THREE.Group();

  // Warm glazed terracotta planter pot
  const potProfile = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.24, 0),
    new THREE.Vector2(0.34, 0.42),
    new THREE.Vector2(0.38, 0.52),
    new THREE.Vector2(0.32, 0.54),
    new THREE.Vector2(0.28, 0.46),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potProfile, 12), mats.terracottaPot);
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.30, 0.08, 12), mats.soil);
  soil.position.y = 0.44;
  g.add(soil);

  // Palm stems & graceful arching fronds
  const frondShape = new THREE.Shape();
  frondShape.moveTo(0, 0);
  frondShape.quadraticCurveTo(0.24, 0.55, 0.04, 1.35);
  frondShape.quadraticCurveTo(-0.20, 0.55, 0, 0);
  const frondGeo = new THREE.ShapeGeometry(frondShape, 8);

  const frondCount = 9;
  for (let i = 0; i < frondCount; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.order = 'YXZ';
    pivot.position.set(0, 0.48 + (i % 3) * 0.08, 0);
    pivot.rotation.y = (i / frondCount) * Math.PI * 2 + rand() * 0.25;
    pivot.rotation.x = 0.42 + (i % 3) * 0.24;

    const frond = new THREE.Mesh(frondGeo, i % 2 === 0 ? mats.palmLight : mats.palmDark);
    const sc = 0.85 + rand() * 0.40;
    frond.scale.set(sc, sc, sc);
    pivot.add(frond);
    g.add(pivot);
  }

  return g;
}

// ==================== CURVED RIBBON HELPER ====================

/**
 * Create a dynamically updateable curved ribbon BufferGeometry along x in [ROAD_X_MIN, ROAD_X_MAX].
 * Supports width perpendicular to curve, optional height thickness, and arc-length UVs.
 */
function createCurveRibbonMesh(THREE, material, segCount, uvTileLen) {
  const vertsPerStation = 2;
  const positions = new Float32Array((segCount + 1) * vertsPerStation * 3);
  const uvs = new Float32Array((segCount + 1) * vertsPerStation * 2);
  const indices = [];

  for (let i = 0; i < segCount; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    // Top face facing +Y: (a=left, b=right, c=nextLeft, d=nextRight)
    // Wait: left is -Z, right is +Z, forward is +X. Cross(forward +X, right +Z) = -Y, so CCW from +Y is (a, b, d) -> check:
    // v_ab = (0,0,+W), v_ad = (+dx,0,+W). v_ab x v_ad = (0,0,+W) x (+dx,0,+W) = (0, +W*dx, 0) = +Y!
    indices.push(a, b, d, a, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;

  function update(stations, zOffsetLeft, zOffsetRight, yLeft, yRight = yLeft) {
    const posAttr = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i <= segCount; i++) {
      const st = stations[i];
      const lx = st.x + st.normalX * zOffsetLeft;
      const lz = st.z + st.normalZ * zOffsetLeft;
      const rx = st.x + st.normalX * zOffsetRight;
      const rz = st.z + st.normalZ * zOffsetRight;

      const idx = i * 2;
      posAttr.setXYZ(idx, lx, yLeft, lz);
      posAttr.setXYZ(idx + 1, rx, yRight, rz);

      const u = st.arcLen / uvTileLen;
      uvAttr.setXY(idx, u, 0);
      uvAttr.setXY(idx + 1, u, 1);
    }
    posAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }

  return { mesh, update };
}

/**
 * Create a vertical curved ribbon (e.g., guardrail beam, curb wall, terrace bund face).
 */
function createVerticalCurveRibbonMesh(THREE, material, segCount) {
  const positions = new Float32Array((segCount + 1) * 2 * 3);
  const uvs = new Float32Array((segCount + 1) * 2 * 2);
  const indices = [];

  for (let i = 0; i < segCount; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, d, a, d, b);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);

  const mesh = new THREE.Mesh(geo, material);
  mesh.frustumCulled = false;

  function update(stations, zOffset, yBottom, yTop) {
    const posAttr = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    for (let i = 0; i <= segCount; i++) {
      const st = stations[i];
      const px = st.x + st.normalX * zOffset;
      const pz = st.z + st.normalZ * zOffset;
      const idx = i * 2;
      posAttr.setXYZ(idx, px, yBottom, pz);
      posAttr.setXYZ(idx + 1, px, yTop, pz);
      uvAttr.setXY(idx, st.arcLen * 0.25, 0);
      uvAttr.setXY(idx + 1, st.arcLen * 0.25, 1);
    }
    posAttr.needsUpdate = true;
    uvAttr.needsUpdate = true;
    geo.computeVertexNormals();
    geo.computeBoundingSphere();
  }

  return { mesh, update };
}

// ==================== MAIN FACTORY ====================

export function createCaoBangWorld(THREE, renderer = null, options = {}) {
  const scene = options.scene || new THREE.Scene();
  const maxAniso =
    renderer && renderer.capabilities && typeof renderer.capabilities.getMaxAnisotropy === 'function'
      ? Math.min(8, renderer.capabilities.getMaxAnisotropy())
      : 4;

  const root = new THREE.Group();
  root.name = 'caoBangWorldRoot';
  scene.add(root);

  const slopeGroup = new THREE.Group();
  slopeGroup.name = 'slopeGroup';
  root.add(slopeGroup);

  const bikeMount = new THREE.Group();
  bikeMount.name = 'bikeMount';
  bikeMount.position.set(0, 0, WORLD_CONSTANTS.RIGHT_LANE_Z);
  slopeGroup.add(bikeMount);

  // ==================== 1. 5-MOOD SKY DOME, FOG & LIGHTING RIG ====================

  const moodSkyTextures = {
    morning: createSkyTexture(THREE, 'morning'),
    midday: createSkyTexture(THREE, 'midday'),
    afternoon: createSkyTexture(THREE, 'afternoon'),
    rain: createSkyTexture(THREE, 'rain'),
    sunset: createSkyTexture(THREE, 'sunset'),
    night: createSkyTexture(THREE, 'night'),
  };

  const MOOD_PRESETS = {
    morning: {
      bg: new THREE.Color('#7eb6e6'),
      fogColor: new THREE.Color('#c5dae8'),
      fogNear: 44,
      fogFar: 195,
      hemiSky: new THREE.Color('#a8d4f5'),
      hemiGround: new THREE.Color('#5a6f4c'),
      hemiIntensity: 1.18,
      sunColor: new THREE.Color('#ffeed0'),
      sunIntensity: 3.45,
      sunPos: [14, 14, -10],
      rimColor: new THREE.Color('#9ad0ff'),
      rimIntensity: 1.45,
      fillColor: new THREE.Color('#ffe8cf'),
      fillIntensity: 0.72,
      envIntensity: 0.85,
      exposure: 1.08,
      karstTintNear: new THREE.Color('#f2f6fa'),
      karstTintMid: new THREE.Color('#c2d9ea'),
      karstTintFar: new THREE.Color('#99b8d4'),
      mistColor: new THREE.Color('#eef5fa'),
      mistOpacity: 0.44,
      windowGlow: 0.15,
      lanternGlow: 0.35,
      lanternLight: 0,
      defaultWetness: 0.0,
      defaultHeadlight: 0.0,
    },
    midday: {
      bg: new THREE.Color('#4ca1e8'),
      fogColor: new THREE.Color('#cde3f2'),
      fogNear: 52,
      fogFar: 215,
      hemiSky: new THREE.Color('#ccebff'),
      hemiGround: new THREE.Color('#5b7c46'),
      hemiIntensity: 1.38,
      sunColor: new THREE.Color('#fffaf0'),
      sunIntensity: 3.95,
      sunPos: [8, 26, 9],
      rimColor: new THREE.Color('#d8f0ff'),
      rimIntensity: 1.15,
      fillColor: new THREE.Color('#e8f4ff'),
      fillIntensity: 0.85,
      envIntensity: 0.95,
      exposure: 1.06,
      karstTintNear: new THREE.Color('#ffffff'),
      karstTintMid: new THREE.Color('#dae9f4'),
      karstTintFar: new THREE.Color('#b0cfe6'),
      mistColor: new THREE.Color('#f2f8fc'),
      mistOpacity: 0.22,
      windowGlow: 0.05,
      lanternGlow: 0.15,
      lanternLight: 0,
      defaultWetness: 0.0,
      defaultHeadlight: 0.0,
    },
    afternoon: {
      bg: new THREE.Color('#5ea7e4'),
      fogColor: new THREE.Color('#dce3e4'),
      fogNear: 46,
      fogFar: 200,
      hemiSky: new THREE.Color('#c6e2fa'),
      hemiGround: new THREE.Color('#66774a'),
      hemiIntensity: 1.28,
      sunColor: new THREE.Color('#ffe5b0'),
      sunIntensity: 3.72,
      sunPos: [16, 14, -10],
      rimColor: new THREE.Color('#ffd48c'),
      rimIntensity: 1.65,
      fillColor: new THREE.Color('#ffeed8'),
      fillIntensity: 0.78,
      envIntensity: 0.92,
      exposure: 1.09,
      karstTintNear: new THREE.Color('#fff5e6'),
      karstTintMid: new THREE.Color('#d8e2e8'),
      karstTintFar: new THREE.Color('#b4c8d8'),
      mistColor: new THREE.Color('#fff0d6'),
      mistOpacity: 0.28,
      windowGlow: 0.55,
      lanternGlow: 1.55,
      lanternLight: 34,
      defaultWetness: 0.0,
      defaultHeadlight: 0.0,
    },
    rain: {
      bg: new THREE.Color('#4c5c6e'),
      fogColor: new THREE.Color('#566778'),
      fogNear: 15,
      fogFar: 86,
      hemiSky: new THREE.Color('#809ab2'),
      hemiGround: new THREE.Color('#2c3742'),
      hemiIntensity: 1.08,
      sunColor: new THREE.Color('#c2d6e8'),
      sunIntensity: 1.65,
      sunPos: [6, 18, -8],
      rimColor: new THREE.Color('#b8daf8'),
      rimIntensity: 1.75,
      fillColor: new THREE.Color('#8ea4b8'),
      fillIntensity: 0.72,
      envIntensity: 1.05, // Boosted for crisp mirror-sheen wet asphalt sky reflections!
      exposure: 1.04,
      karstTintNear: new THREE.Color('#97a9b8'),
      karstTintMid: new THREE.Color('#6f8191'),
      karstTintFar: new THREE.Color('#566778'),
      mistColor: new THREE.Color('#a4b6c6'),
      mistOpacity: 0.58,
      windowGlow: 0.95,
      lanternGlow: 1.25,
      lanternLight: 28,
      defaultWetness: 1.0,
      defaultHeadlight: 0.45,
    },
    sunset: {
      bg: new THREE.Color('#6e4466'),
      fogColor: new THREE.Color('#c47458'),
      fogNear: 26,
      fogFar: 145,
      hemiSky: new THREE.Color('#9e7498'),
      hemiGround: new THREE.Color('#5a3f2f'),
      hemiIntensity: 0.96,
      sunColor: new THREE.Color('#ffaa58'),
      sunIntensity: 3.55,
      sunPos: [20, 7.5, -14], // Low golden sun casting long dramatic shadows!
      rimColor: new THREE.Color('#ffc46e'),
      rimIntensity: 2.25,
      fillColor: new THREE.Color('#c88ca8'),
      fillIntensity: 0.55,
      envIntensity: 0.88,
      exposure: 1.10,
      karstTintNear: new THREE.Color('#ffd0a6'),
      karstTintMid: new THREE.Color('#b87c7e'),
      karstTintFar: new THREE.Color('#69506e'),
      mistColor: new THREE.Color('#ffbd80'),
      mistOpacity: 0.42,
      windowGlow: 2.1,
      lanternGlow: 2.6,
      lanternLight: 65,
      defaultWetness: 0.0,
      defaultHeadlight: 0.42,
    },
    night: {
      bg: new THREE.Color('#04060b'),
      fogColor: new THREE.Color('#04060b'),
      fogNear: 7,
      fogFar: 46,
      hemiSky: new THREE.Color('#0e172a'),
      hemiGround: new THREE.Color('#030408'),
      hemiIntensity: 0.10, // Pitch-dark unlit mountain pass — near-zero ambient!
      sunColor: new THREE.Color('#4a6ea8'),
      sunIntensity: 0.24,
      sunPos: [-8, 16, -12],
      rimColor: new THREE.Color('#3b5d94'),
      rimIntensity: 0.35,
      fillColor: new THREE.Color('#1a2538'),
      fillIntensity: 0.04,
      envIntensity: 0.12,
      exposure: 1.0,
      karstTintNear: new THREE.Color('#131a29'),
      karstTintMid: new THREE.Color('#090d18'),
      karstTintFar: new THREE.Color('#04060b'),
      mistColor: new THREE.Color('#0c1422'),
      mistOpacity: 0.0,
      windowGlow: 1.8,
      lanternGlow: 2.8,
      lanternLight: 80,
      defaultWetness: 0.0,
      defaultHeadlight: 1.0,
    },
  };

  scene.background = MOOD_PRESETS.morning.bg.clone();
  scene.fog = new THREE.Fog(MOOD_PRESETS.morning.fogColor.clone(), 30, 155);
  scene.environment = moodSkyTextures.morning;
  scene.environmentIntensity = 0.85;

  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      uTexA: { value: moodSkyTextures.morning },
      uTexB: { value: moodSkyTextures.morning },
      uMix: { value: 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uTexA;
      uniform sampler2D uTexB;
      uniform float uMix;
      varying vec2 vUv;
      void main() {
        vec4 a = texture2D(uTexA, vUv);
        vec4 b = texture2D(uTexB, vUv);
        gl_FragColor = mix(a, b, uMix);
        #include <colorspace_fragment>
      }
    `,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
    toneMapped: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(220, 40, 24), skyMat);
  skyDome.position.set(0, -10, 0);
  root.add(skyDome);

  // Lights
  const hemiLight = new THREE.HemisphereLight(0xa8d4f5, 0x5a6f4c, 1.18);
  root.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xffeed0, 3.45);
  sunLight.position.set(14, 14, -10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 24;
  sunLight.shadow.camera.top = 18;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.camera.near = 1.0;
  sunLight.shadow.camera.far = 70;
  sunLight.shadow.normalBias = 0.025;
  sunLight.shadow.bias = -0.0002;
  sunLight.shadow.radius = 2.0;
  root.add(sunLight);
  root.add(sunLight.target);

  const rimLight = new THREE.DirectionalLight(0x9ad0ff, 1.45);
  rimLight.position.set(-14, 10, -14);
  root.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffe8cf, 0.72);
  fillLight.position.set(10, 8, 14);
  root.add(fillLight);

  // Bike ground headlight SpotLight + volumetric beam mounted cleanly inside bikeMount
  const bikeSpot = new THREE.SpotLight(0xfff0cc, 0, 36, Math.PI * 0.24, 0.55, 1.5);
  bikeSpot.position.set(0.50, 0.90, 0);
  bikeSpot.target.position.set(11.0, 0.0, 0);
  bikeMount.add(bikeSpot);
  bikeMount.add(bikeSpot.target);

  const { coneTex, poolTex } = createHeadlightTextures(THREE);
  const headlightBeamGroup = new THREE.Group();
  headlightBeamGroup.visible = false;
  bikeMount.add(headlightBeamGroup);

  const beamConeMat = new THREE.MeshBasicMaterial({
    map: coneTex,
    color: 0xffe8bc,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const beamLen = 7.4;
  const beamGeo = new THREE.CylinderGeometry(0.06, 1.45, beamLen, 24, 1, true);
  beamGeo.translate(0, -beamLen * 0.5, 0);
  beamGeo.rotateZ(Math.PI * 0.5 - 0.14);
  const beamCone = new THREE.Mesh(beamGeo, beamConeMat);
  beamCone.position.set(0.46, 0.92, 0);
  headlightBeamGroup.add(beamCone);

  const beamPoolMat = new THREE.MeshBasicMaterial({
    map: poolTex,
    color: 0xffe8be,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const beamPool = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.9), beamPoolMat);
  beamPool.rotation.x = -Math.PI / 2;
  beamPool.position.set(4.6, 0.018, 0);
  headlightBeamGroup.add(beamPool);

  // ==================== 2. ICONIC 360° CAO BẰNG KARST LIMESTONE MOUNTAINS ====================

  const valleyBackdropGroup = new THREE.Group();
  valleyBackdropGroup.name = 'caoBangKarstBackdrop';
  root.add(valleyBackdropGroup);

  const valleyFloorMat = new THREE.MeshStandardMaterial({
    color: 0x3b5c3b,
    roughness: 0.92,
    metalness: 0.02,
  });
  const valleyFloor = new THREE.Mesh(new THREE.PlaneGeometry(420, 420), valleyFloorMat);
  valleyFloor.rotation.x = -Math.PI / 2;
  valleyFloor.position.set(0, -16.5, 0);
  valleyBackdropGroup.add(valleyFloor);

  const karstMats = [
    new THREE.MeshStandardMaterial({ color: 0xf2f6fa, vertexColors: true, roughness: 0.88, metalness: 0.04, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0xc2d9ea, vertexColors: true, roughness: 0.90, metalness: 0.03, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x99b8d4, vertexColors: true, roughness: 0.92, metalness: 0.02, flatShading: true }),
  ];

  // Scrolling karst rings on valley side (-Z) for rich continuous parallax
  const scrollingKarstLayers = [];
  const karstRingSpecs = [
    { matIdx: 0, zMin: -48, zMax: -34, count: 12, span: 230, rMin: 7.5, rMax: 12.5, hMin: 16, hMax: 27, yBase: -15.5, parallax: 0.22, spires: 3, seed: 3101 },
    { matIdx: 1, zMin: -84, zMax: -60, count: 14, span: 300, rMin: 11.5, rMax: 18.5, hMin: 26, hMax: 44, yBase: -16.2, parallax: 0.11, spires: 4, seed: 4202 },
    { matIdx: 2, zMin: -136, zMax: -102, count: 16, span: 370, rMin: 16.0, rMax: 25.0, hMin: 40, hMax: 66, yBase: -17.0, parallax: 0.04, spires: 4, seed: 5303 },
  ];

  for (const spec of karstRingSpecs) {
    const rand = mulberry32(spec.seed);
    const items = [];
    const step = spec.span / spec.count;
    for (let i = 0; i < spec.count; i++) {
      const r = lerp(spec.rMin, spec.rMax, rand());
      const h = lerp(spec.hMin, spec.hMax, rand());
      const geo = createCaoBangKarstMassifGeometry(THREE, {
        baseRadius: r,
        height: h,
        spireCount: spec.spires,
        seed: spec.seed + i * 53,
      });
      const mesh = new THREE.Mesh(geo, karstMats[spec.matIdx]);
      const baseX = i * step + (rand() - 0.5) * step * 0.35;
      mesh.position.set(baseX, spec.yBase, lerp(spec.zMin, spec.zMax, rand()));
      mesh.rotation.y = rand() * Math.PI * 2;
      valleyBackdropGroup.add(mesh);
      items.push({ mesh, baseX });
    }
    scrollingKarstLayers.push({ items, span: spec.span, parallax: spec.parallax });
  }

  // Hero 360° horizon karst peaks (+X forward cathedral for 9:16 vertical depth, -X behind for End Card, +Z far backdrop!)
  const horizonRand = mulberry32(99118);
  const horizonSpecs = [
    // Forward +X dramatic towering karst cathedral rising proudly into upper/middle 9:16 frame!
    { x: 64, z: -34, r: 12.5, h: 36, matIdx: 0 },
    { x: 74, z: 32, r: 13.0, h: 35, matIdx: 0 },
    { x: 92, z: -18, r: 15.5, h: 48, matIdx: 1 },
    { x: 98, z: 20, r: 15.0, h: 45, matIdx: 1 },
    { x: 118, z: -42, r: 19.0, h: 58, matIdx: 1 },
    { x: 122, z: 2, r: 20.5, h: 66, matIdx: 2 },
    { x: 120, z: 44, r: 18.5, h: 55, matIdx: 1 },
    { x: 148, z: -26, r: 24.0, h: 74, matIdx: 2 },
    { x: 150, z: 24, r: 23.0, h: 70, matIdx: 2 },
    // Rear -X dramatic golden-sunset karst spires behind Anh Nam & Sen's Homestay in End Card front-3/4 shots!
    { x: -64, z: -28, r: 13.5, h: 38, matIdx: 0 },
    { x: -70, z: 26, r: 13.5, h: 36, matIdx: 0 },
    { x: -84, z: -6, r: 17.5, h: 52, matIdx: 1 },
    { x: -86, z: 34, r: 16.0, h: 44, matIdx: 1 },
    { x: -116, z: -24, r: 22.0, h: 64, matIdx: 2 },
    { x: -120, z: 14, r: 23.0, h: 68, matIdx: 2 },
    { x: -118, z: 46, r: 21.0, h: 58, matIdx: 2 },
    // Far +Z flank towers (well clear of cameras & roadside setpieces at z >= +44)
    { x: -34, z: 58, r: 14.5, h: 38, matIdx: 1 },
    { x: 12, z: 64, r: 16.5, h: 44, matIdx: 1 },
    { x: 56, z: 58, r: 15.5, h: 40, matIdx: 1 },
    { x: -12, z: 108, r: 22.5, h: 62, matIdx: 2 },
    { x: 46, z: 110, r: 23.5, h: 66, matIdx: 2 },
  ];
  for (let i = 0; i < horizonSpecs.length; i++) {
    const sp = horizonSpecs[i];
    const geo = createCaoBangKarstMassifGeometry(THREE, {
      baseRadius: sp.r,
      height: sp.h,
      spireCount: 4,
      seed: 7500 + i * 61,
    });
    const peak = new THREE.Mesh(geo, karstMats[sp.matIdx]);
    peak.position.set(sp.x, -16.2, sp.z);
    peak.rotation.y = horizonRand() * Math.PI * 2;
    valleyBackdropGroup.add(peak);
  }

  // Drifting translucent valley mist ribbons nestled between karst tiers (both -Z valley & +X forward depth!)
  const mistMat = new THREE.MeshBasicMaterial({
    map: createMistTexture(THREE),
    color: 0xeef5fa,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const mistPlanes = [];
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(68, 14), mistMat);
    const baseX = (i - 2.5) * 44;
    const z = i % 2 === 0 ? -52 : -92;
    const y = i % 2 === 0 ? -3.5 : 1.5;
    m.position.set(baseX, y, z);
    valleyBackdropGroup.add(m);
    mistPlanes.push({ mesh: m, axis: 'x', basePos: baseX, speed: i % 2 === 0 ? 0.55 : 0.30 });
  }
  for (let i = 0; i < 3; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(82, 16), mistMat);
    m.rotation.y = Math.PI / 2;
    const baseZ = (i - 1) * 32;
    m.position.set(78 + i * 24, -1.5 + i * 2.4, baseZ);
    valleyBackdropGroup.add(m);
    mistPlanes.push({ mesh: m, axis: 'z', basePos: baseZ, speed: 0.40 + i * 0.12 });
  }

  // ==================== 3. WINDING MÃ PHỤC MOUNTAIN PASS ROAD & TERRACES ====================

  const roadGroup = new THREE.Group();
  roadGroup.name = 'mountainPassRoadGroup';
  slopeGroup.add(roadGroup);

  const ROAD_SEGMENTS = 160;
  const TILE_LENGTH = 5.4;
  const ROAD_HALF_W = WORLD_CONSTANTS.ROAD_WIDTH * 0.5; // 3.2m

  const { dashedMap, doubleMap, roughnessMap } = createAsphaltTextures(THREE, maxAniso);
  const roadMat = new THREE.MeshPhysicalMaterial({
    map: dashedMap,
    roughnessMap,
    color: new THREE.Color(0xffffff),
    roughness: 0.68,
    metalness: 0.08,
    clearcoat: 0.001, // Always > 0 so USE_CLEARCOAT stays compiled from frame 0 (zero Tip 5 rain shader stall!)
    clearcoatRoughness: 0.90,
  });

  const roadRibbon = createCurveRibbonMesh(THREE, roadMat, ROAD_SEGMENTS, TILE_LENGTH);
  roadRibbon.mesh.receiveShadow = true;
  roadGroup.add(roadRibbon.mesh);

  // Concrete road edge curbs (left -Z & right +Z)
  const curbMat = new THREE.MeshStandardMaterial({ color: 0x454e5a, roughness: 0.80, metalness: 0.08 });
  const leftCurbTop = createCurveRibbonMesh(THREE, curbMat, ROAD_SEGMENTS, 6);
  const rightCurbTop = createCurveRibbonMesh(THREE, curbMat, ROAD_SEGMENTS, 6);
  leftCurbTop.mesh.receiveShadow = true;
  rightCurbTop.mesh.receiveShadow = true;
  roadGroup.add(leftCurbTop.mesh, rightCurbTop.mesh);

  // Right (+Z) lush mountain verge skirt + far emerald hillside embankment (well past z = +13.5 so gas station & cameras stay 100% clear!)
  const rightVergeMat = new THREE.MeshStandardMaterial({ color: 0x486b3e, roughness: 0.90, metalness: 0.02 });
  const rightVergeRibbon = createCurveRibbonMesh(THREE, rightVergeMat, ROAD_SEGMENTS, 10);
  rightVergeRibbon.mesh.receiveShadow = true;
  roadGroup.add(rightVergeRibbon.mesh);

  const rightHillsideMat = new THREE.MeshStandardMaterial({ color: 0x355c34, roughness: 0.88, metalness: 0.03 });
  const rightHillsideRibbon = createCurveRibbonMesh(THREE, rightHillsideMat, ROAD_SEGMENTS, 14);
  rightHillsideRibbon.mesh.receiveShadow = true;
  roadGroup.add(rightHillsideRibbon.mesh);

  // Valley-side (-Z) galvanized W-beam steel guardrail
  const railSteelMat = new THREE.MeshStandardMaterial({ color: 0x8f9ba8, roughness: 0.36, metalness: 0.78, side: THREE.DoubleSide });
  const guardrailUpper = createVerticalCurveRibbonMesh(THREE, railSteelMat, ROAD_SEGMENTS);
  const guardrailLower = createVerticalCurveRibbonMesh(THREE, railSteelMat, ROAD_SEGMENTS);
  roadGroup.add(guardrailUpper.mesh, guardrailLower.mesh);

  // Valley-side (-Z) 4 stepped Cao Bằng terraced rice paddies descending into the gorge!
  const terraceMats = [
    new THREE.MeshStandardMaterial({ color: 0x5d8d3b, roughness: 0.60, metalness: 0.08 }),
    new THREE.MeshStandardMaterial({ color: 0x7da33e, roughness: 0.56, metalness: 0.10 }),
    new THREE.MeshStandardMaterial({ color: 0x4c7c3b, roughness: 0.64, metalness: 0.08 }),
    new THREE.MeshStandardMaterial({ color: 0x3b6636, roughness: 0.68, metalness: 0.06 }),
  ];
  const bundMat = new THREE.MeshStandardMaterial({ color: 0x5c4c38, roughness: 0.92, side: THREE.DoubleSide });

  const terraceConfigs = [
    { zInner: -ROAD_HALF_W - 0.35, zOuter: -ROAD_HALF_W - 5.2, y: -0.28, drop: 1.35, mat: terraceMats[0] },
    { zInner: -ROAD_HALF_W - 5.2, zOuter: -ROAD_HALF_W - 10.6, y: -1.60, drop: 1.75, mat: terraceMats[1] },
    { zInner: -ROAD_HALF_W - 10.6, zOuter: -ROAD_HALF_W - 16.8, y: -3.30, drop: 2.15, mat: terraceMats[2] },
    { zInner: -ROAD_HALF_W - 16.8, zOuter: -ROAD_HALF_W - 25.0, y: -5.40, drop: 3.20, mat: terraceMats[3] },
  ];
  const terraceRibbons = terraceConfigs.map((tc) => {
    const shelf = createCurveRibbonMesh(THREE, tc.mat, ROAD_SEGMENTS, 12);
    shelf.mesh.receiveShadow = true;
    const bund = createVerticalCurveRibbonMesh(THREE, bundMat, ROAD_SEGMENTS);
    roadGroup.add(shelf.mesh, bund.mesh);
    return { tc, shelf, bund };
  });

  // Precomputed longitudinal road stations updated whenever curveAmount changes
  const roadStations = new Array(ROAD_SEGMENTS + 1);
  let lastCurveApplied = NaN;

  // Blind-bend inner limestone cliff wall (V3: continuous gap-free rock-cut cliff face + crowning karst spires
  // starting at x = 6.8 right beside inner curb -> 100% occludes oncoming truck during Tip 3 ❌!)
  const blindCliffGroup = new THREE.Group();
  blindCliffGroup.name = 'blindBendInnerCliff';
  blindCliffGroup.visible = false;
  roadGroup.add(blindCliffGroup);

  const cliffMat = new THREE.MeshStandardMaterial({
    color: 0xf0f4f7,
    vertexColors: true,
    roughness: 0.88,
    metalness: 0.04,
    flatShading: true,
    side: THREE.DoubleSide,
  });

  // Continuous curve-hugging blasted limestone cliff buttress wall (x = 1.5..38.0, y = -0.6..17.5m)
  const CLIFF_SEGS_X = 28;
  const CLIFF_SEGS_Y = 7;
  const CLIFF_X_START = 1.5;
  const CLIFF_X_END = 38.0;
  // Front wall + top jungle canopy ledge + front nose end-cap triangles
  const cliffWallTriCount = CLIFF_SEGS_X * CLIFF_SEGS_Y * 2 + CLIFF_SEGS_X * 2 + CLIFF_SEGS_Y * 2;
  const cliffWallPos = new Float32Array(cliffWallTriCount * 9);
  const cliffWallCol = new Float32Array(cliffWallTriCount * 9);
  const cliffWallGeo = new THREE.BufferGeometry();
  cliffWallGeo.setAttribute('position', new THREE.BufferAttribute(cliffWallPos, 3));
  cliffWallGeo.setAttribute('color', new THREE.BufferAttribute(cliffWallCol, 3));
  const cliffWallMesh = new THREE.Mesh(cliffWallGeo, cliffMat);
  cliffWallMesh.castShadow = true;
  cliffWallMesh.receiveShadow = true;
  cliffWallMesh.frustumCulled = false;
  blindCliffGroup.add(cliffWallMesh);

  // Precomputed deterministic rock facet jitter grid (strictly >= 0 so rock NEVER encroaches on road/curb!)
  const cliffJitter = [];
  const cliffCrestH = [];
  const cwRand = mulberry32(83009);
  for (let ix = 0; ix <= CLIFF_SEGS_X; ix++) {
    const row = [];
    for (let iy = 0; iy <= CLIFF_SEGS_Y; iy++) {
      row.push(cwRand() * 0.85);
    }
    cliffJitter.push(row);
    cliffCrestH.push(14.5 + cwRand() * 3.8);
  }

  function rebuildBlindCliffWall(c, innerSide, cliffBlend) {
    const posArr = cliffWallGeo.attributes.position.array;
    const colArr = cliffWallGeo.attributes.color.array;
    const grid = [];

    for (let ix = 0; ix <= CLIFF_SEGS_X; ix++) {
      const u = ix / CLIFF_SEGS_X;
      const rx = lerp(CLIFF_X_START, CLIFF_X_END, u);
      // Smooth rocky mountain cut entry from x=1.5..5.8 (clear of bike & tracking cameras at x<=0) -> tight sheer rock wall x=5.8..35!
      const noseTaper = u < 0.12 ? lerp(3.0, 0.0, smoothstep(0.0, 0.12, u)) : 0;
      const tailTaper = u > 0.90 ? lerp(0.0, 2.8, smoothstep(0.90, 1.0, u)) : 0;
      const maxH = cliffCrestH[ix] * (0.45 + 0.55 * cliffBlend) * (u < 0.08 ? lerp(0.55, 1.0, u / 0.08) : 1.0);

      const colPts = [];
      for (let iy = 0; iy <= CLIFF_SEGS_Y; iy++) {
        const v = iy / CLIFF_SEGS_Y;
        const y = lerp(-0.6, maxH, v);
        // Sheer near-vertical rock-cut cliff wall hugging inner curb (min +0.45m outside asphalt, zero road encroachment!)
        const slopeBack = Math.pow(v, 1.65) * 1.8;
        const zOff = innerSide * (ROAD_HALF_W + 0.45 + noseTaper + tailTaper + slopeBack + cliffJitter[ix][iy]);
        const pt = getRoadPointAt(rx, c, zOff);
        colPts.push([pt.x, y, pt.z]);
      }
      // Top jungle canopy shelf extending +10.5m back into mountain behind crest
      const backPt = getRoadPointAt(rx, c, innerSide * (ROAD_HALF_W + 12.0));
      colPts.push([backPt.x, maxH + 1.8, backPt.z]);
      grid.push(colPts);
    }

    let ptr = 0;
    const cRockDark = [0.22, 0.25, 0.28];
    const cRockMid = [0.44, 0.47, 0.48];
    const cRockLight = [0.62, 0.63, 0.59];
    const cJungle = [0.12, 0.34, 0.17];
    const cJungleTop = [0.20, 0.46, 0.22];

    function emitTri(a, b, d, isTop, vFrac, strata) {
      let r, g, bl;
      if (isTop) {
        r = lerp(cJungle[0], cJungleTop[0], strata);
        g = lerp(cJungle[1], cJungleTop[1], strata);
        bl = lerp(cJungle[2], cJungleTop[2], strata);
      } else {
        const mossMix = smoothstep(0.58, 0.92, vFrac);
        const rr = lerp(cRockDark[0], lerp(cRockMid[0], cRockLight[0], strata), 0.35 + vFrac * 0.65);
        const rg = lerp(cRockDark[1], lerp(cRockMid[1], cRockLight[1], strata), 0.35 + vFrac * 0.65);
        const rb = lerp(cRockDark[2], lerp(cRockMid[2], cRockLight[2], strata), 0.35 + vFrac * 0.65);
        const ao = 0.72 + 0.28 * smoothstep(0.0, 0.30, vFrac);
        r = lerp(rr, cJungle[0], mossMix) * ao;
        g = lerp(rg, cJungle[1], mossMix) * ao;
        bl = lerp(rb, cJungle[2], mossMix) * ao;
      }
      posArr[ptr] = a[0]; posArr[ptr + 1] = a[1]; posArr[ptr + 2] = a[2];
      posArr[ptr + 3] = b[0]; posArr[ptr + 4] = b[1]; posArr[ptr + 5] = b[2];
      posArr[ptr + 6] = d[0]; posArr[ptr + 7] = d[1]; posArr[ptr + 8] = d[2];
      for (let k = 0; k < 3; k++) {
        colArr[ptr + k * 3] = r;
        colArr[ptr + k * 3 + 1] = g;
        colArr[ptr + k * 3 + 2] = bl;
      }
      ptr += 9;
    }

    for (let ix = 0; ix < CLIFF_SEGS_X; ix++) {
      for (let iy = 0; iy < CLIFF_SEGS_Y; iy++) {
        const p00 = grid[ix][iy];
        const p10 = grid[ix + 1][iy];
        const p11 = grid[ix + 1][iy + 1];
        const p01 = grid[ix][iy + 1];
        const vFrac = (iy + 0.5) / CLIFF_SEGS_Y;
        const strata = 0.5 + 0.5 * Math.sin(ix * 1.15 + iy * 1.7);
        emitTri(p00, p10, p11, false, vFrac, strata);
        emitTri(p00, p11, p01, false, vFrac, 1 - strata * 0.5);
      }
      // Top emerald jungle shoulder shelf
      const t0 = grid[ix][CLIFF_SEGS_Y];
      const t1 = grid[ix + 1][CLIFF_SEGS_Y];
      const b1 = grid[ix + 1][CLIFF_SEGS_Y + 1];
      const b0 = grid[ix][CLIFF_SEGS_Y + 1];
      const st = 0.5 + 0.5 * Math.sin(ix * 0.9);
      emitTri(t0, t1, b1, true, 1.0, st);
      emitTri(t0, b1, b0, true, 1.0, 1 - st);
    }

    // Sculpted rock nose end-cap at x = 6.8 closing the cliff shoulder back into the hillside
    const capBasePt = getRoadPointAt(CLIFF_X_START, c, innerSide * (ROAD_HALF_W + 12.0));
    for (let iy = 0; iy < CLIFF_SEGS_Y; iy++) {
      const v0 = iy / CLIFF_SEGS_Y;
      const v1 = (iy + 1) / CLIFF_SEGS_Y;
      const f0 = grid[0][iy];
      const f1 = grid[0][iy + 1];
      const r0 = [capBasePt.x, f0[1], capBasePt.z];
      const r1 = [capBasePt.x, f1[1], capBasePt.z];
      emitTri(r0, f0, f1, false, (v0 + v1) * 0.5, 0.45);
      emitTri(r0, f1, r1, false, (v0 + v1) * 0.5, 0.65);
    }

    cliffWallGeo.attributes.position.needsUpdate = true;
    cliffWallGeo.attributes.color.needsUpdate = true;
    cliffWallGeo.computeVertexNormals();
    cliffWallGeo.computeBoundingSphere();
  }

  // Crowning limestone karst crags towering directly behind & above the sheer rock-cut wall (h = 18..25m!)
  const cliffCrags = [];
  const cliffCragSpecs = [
    { x: 9.5, zPad: 5.4, r: 4.8, h: 18.5, seed: 8100 },
    { x: 14.0, zPad: 5.6, r: 5.6, h: 22.0, seed: 8101 },
    { x: 19.0, zPad: 5.8, r: 6.2, h: 24.5, seed: 8102 },
    { x: 24.5, zPad: 6.0, r: 6.4, h: 23.5, seed: 8103 },
    { x: 30.0, zPad: 6.2, r: 5.8, h: 21.0, seed: 8104 },
    { x: 35.5, zPad: 6.6, r: 5.4, h: 18.0, seed: 8105 },
  ];
  for (const cs of cliffCragSpecs) {
    const geo = createCaoBangKarstMassifGeometry(THREE, {
      baseRadius: cs.r,
      height: cs.h,
      spireCount: 2,
      seed: cs.seed,
    });
    const m = new THREE.Mesh(geo, cliffMat);
    m.castShadow = true;
    m.receiveShadow = true;
    blindCliffGroup.add(m);
    cliffCrags.push({ mesh: m, spec: cs });
  }

  // Authentic Vietnamese yellow-black chevron curve warning signs along OUTER edge of blind bend!
  const chevronBoardMat = new THREE.MeshStandardMaterial({
    map: createChevronSignTexture(THREE),
    emissive: new THREE.Color(0xffcc22),
    emissiveIntensity: 0.12,
    roughness: 0.35,
    metalness: 0.1,
  });
  const signPoleMat = new THREE.MeshStandardMaterial({ color: 0xb5c0cb, roughness: 0.35, metalness: 0.78 });
  const signBackMat = new THREE.MeshStandardMaterial({ color: 0x2a313b, roughness: 0.55, metalness: 0.45 });
  const chevronSignGroup = new THREE.Group();
  chevronSignGroup.visible = false;
  roadGroup.add(chevronSignGroup);
  const chevronSigns = [];
  for (const cx of [10.0, 15.5, 21.0, 26.5, 32.0]) {
    const sg = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.04, 1.50, 8), signPoleMat);
    pole.position.set(0.060, 0.75, 0);
    sg.add(pole);
    const backing = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.58, 0.58), signBackMat);
    backing.position.set(0, 1.42, 0);
    sg.add(backing);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.56), chevronBoardMat);
    face.rotation.y = -Math.PI / 2;
    face.position.set(-0.018, 1.42, 0);
    sg.add(face);
    chevronSignGroup.add(sg);
    chevronSigns.push({ group: sg, roadX: cx });
  }

  // Scrolling Vietnamese red-white KM mileposts + galvanized guardrail posts + cat-eyes
  const POST_SPACING = 6.0;
  const POST_COUNT = 27;
  const POST_SPAN = POST_SPACING * POST_COUNT;
  const postWhiteMat = new THREE.MeshStandardMaterial({ color: 0xedf1f5, roughness: 0.48 });
  const postRedMat = new THREE.MeshStandardMaterial({ color: 0xe62939, emissive: 0x9c121e, emissiveIntensity: 0.35, roughness: 0.32 });
  const postAmberMat = new THREE.MeshStandardMaterial({ color: 0xffb82e, emissive: 0xc27a00, emissiveIntensity: 0.45, roughness: 0.30 });
  const railPostMat = new THREE.MeshStandardMaterial({ color: 0x62707f, roughness: 0.45, metalness: 0.68 });

  const kmPostGeo = new THREE.BoxGeometry(0.14, 0.62, 0.14);
  const kmCapGeo = new THREE.BoxGeometry(0.146, 0.18, 0.146);
  const railSupportGeo = new THREE.BoxGeometry(0.075, 0.70, 0.075);

  const scrollingPosts = [];
  for (let i = 0; i < POST_COUNT; i++) {
    const baseX = i * POST_SPACING;
    const leftPostGroup = new THREE.Group();
    const rightPostGroup = new THREE.Group();

    // Left valley guardrail steel support + reflective cat-eye + white/red KM post
    const support = new THREE.Mesh(railSupportGeo, railPostMat);
    support.position.set(0, 0.35, -0.04);
    leftPostGroup.add(support);

    const catEye = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.065, 0.03), i % 2 === 0 ? postAmberMat : postRedMat);
    catEye.position.set(0, 0.58, 0.03);
    leftPostGroup.add(catEye);

    if (i % 2 === 0) {
      const kmL = new THREE.Mesh(kmPostGeo, postWhiteMat);
      kmL.position.set(0.55, 0.31, 0.16);
      const kmLCap = new THREE.Mesh(kmCapGeo, postRedMat);
      kmLCap.position.set(0.55, 0.62, 0.16);
      leftPostGroup.add(kmL, kmLCap);

      // Matching right-shoulder Vietnamese red-white KM milepost!
      const kmR = new THREE.Mesh(kmPostGeo, postWhiteMat);
      kmR.position.set(0.55, 0.31, 0);
      const kmRCap = new THREE.Mesh(kmCapGeo, postRedMat);
      kmRCap.position.set(0.55, 0.62, 0);
      rightPostGroup.add(kmR, kmRCap);
    }

    roadGroup.add(leftPostGroup, rightPostGroup);
    scrollingPosts.push({ leftGroup: leftPostGroup, rightGroup: rightPostGroup, baseX });
  }

  // Scrolling Cao Bằng valley village: wooden Tày stilt houses & tropical foliage clusters
  const villageMats = {
    timber: new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.90 }),
    houseWood: new THREE.MeshStandardMaterial({ color: 0x765a42, roughness: 0.88 }),
    roofTile: new THREE.MeshStandardMaterial({ color: 0x3b3f47, roughness: 0.84 }),
    windowGlow: new THREE.MeshStandardMaterial({
      color: 0xffe4a6,
      emissive: new THREE.Color(0xffb444),
      emissiveIntensity: 0.15,
      roughness: 0.28,
    }),
    foliageDeep: new THREE.MeshStandardMaterial({ color: 0x225231, roughness: 0.82, flatShading: true }),
    foliageMid: new THREE.MeshStandardMaterial({ color: 0x336d3b, roughness: 0.80, flatShading: true }),
    foliageBright: new THREE.MeshStandardMaterial({ color: 0x4d8a42, roughness: 0.78, flatShading: true }),
    bamboo: new THREE.MeshStandardMaterial({ color: 0x5b823c, roughness: 0.68 }),
  };

  const VILLAGE_SPAN = 120;
  const scrollingVillage = [];
  const vRand = mulberry32(88321);

  for (let i = 0; i < 6; i++) {
    const baseX = i * (VILLAGE_SPAN / 6) + 4.0;
    const house = buildTayStiltHouse(THREE, villageMats, vRand);
    house.scale.setScalar(0.84);
    const laneZ = -(ROAD_HALF_W + 11.8 + (i % 2) * 3.8);
    const yOff = i % 2 === 0 ? -3.3 : -5.4;
    roadGroup.add(house);
    scrollingVillage.push({ group: house, baseX, laneZ, yOff, yawBias: (vRand() - 0.5) * 0.25 });
  }

  for (let i = 0; i < 10; i++) {
    const baseX = i * (VILLAGE_SPAN / 10) + 1.5;
    const cluster = buildCaoBangFoliageCluster(THREE, villageMats, vRand, i % 2 === 0);
    cluster.scale.setScalar(0.76 + (i % 3) * 0.16);
    const isRightSide = i % 4 === 3;
    const laneZ = isRightSide ? ROAD_HALF_W + 9.2 + (i % 2) * 2.2 : -(ROAD_HALF_W + 6.4 + (i % 3) * 4.2);
    const yOff = isRightSide ? -0.35 : i % 3 === 0 ? -1.6 : -3.3;
    roadGroup.add(cluster);
    scrollingVillage.push({ group: cluster, baseX, laneZ, yOff, yawBias: vRand() * Math.PI * 2 });
  }

  function applyRoadCurve(curveAmount) {
    const c = clamp(curveAmount || 0, -1.5, 1.5);
    if (Math.abs(c - lastCurveApplied) < 1e-4) return;
    lastCurveApplied = c;

    let arcLen = 0;
    for (let i = 0; i <= ROAD_SEGMENTS; i++) {
      const u = i / ROAD_SEGMENTS;
      const x = lerp(WORLD_CONSTANTS.ROAD_X_MIN, WORLD_CONSTANTS.ROAD_X_MAX, u);
      const st = evalRoadCurve(x, c);
      if (i > 0) {
        const prev = roadStations[i - 1];
        arcLen += Math.hypot(st.x - prev.x, st.z - prev.z);
      }
      st.arcLen = arcLen;
      roadStations[i] = st;
    }

    roadRibbon.update(roadStations, -ROAD_HALF_W, ROAD_HALF_W, 0.0, 0.0);
    leftCurbTop.update(roadStations, -ROAD_HALF_W - 0.24, -ROAD_HALF_W, 0.045, 0.045);
    rightCurbTop.update(roadStations, ROAD_HALF_W, ROAD_HALF_W + 0.24, 0.045, 0.045);
    rightVergeRibbon.update(roadStations, ROAD_HALF_W + 0.20, ROAD_HALF_W + 10.6, -0.02, -0.15);
    rightHillsideRibbon.update(roadStations, ROAD_HALF_W + 10.4, ROAD_HALF_W + 26.0, -0.15, 5.8);
    guardrailUpper.update(roadStations, -ROAD_HALF_W - 0.30, 0.48, 0.66);
    guardrailLower.update(roadStations, -ROAD_HALF_W - 0.30, 0.26, 0.34);

    for (let i = 0; i < terraceRibbons.length; i++) {
      const tr = terraceRibbons[i];
      tr.shelf.update(roadStations, tr.tc.zOuter, tr.tc.zInner, tr.tc.y, tr.tc.y);
      tr.bund.update(roadStations, tr.tc.zOuter, tr.tc.y - tr.tc.drop, tr.tc.y + 0.04);
    }

    // Position blind-bend inner rocky limestone cliff wall & outer chevron bend signs!
    const absC = Math.abs(c);
    const cliffBlend = smoothstep(0.14, 0.50, absC);
    blindCliffGroup.visible = cliffBlend > 0.01;
    chevronSignGroup.visible = cliffBlend > 0.01;

    if (blindCliffGroup.visible) {
      const innerSide = c >= 0 ? 1 : -1; // +Z inner wall for right-hand bend, -Z for left-hand bend
      rebuildBlindCliffWall(c, innerSide, cliffBlend);
      for (let i = 0; i < cliffCrags.length; i++) {
        const { mesh, spec } = cliffCrags[i];
        const pt = getRoadPointAt(spec.x, c, innerSide * (ROAD_HALF_W + spec.zPad));
        mesh.position.set(pt.x, -0.8 - (1 - cliffBlend) * 5.0, pt.z);
        mesh.scale.set(1, 0.35 + 0.65 * cliffBlend, 1);
      }

      const outerSide = -innerSide;
      for (let i = 0; i < chevronSigns.length; i++) {
        const cs = chevronSigns[i];
        const pt = getRoadPointAt(cs.roadX, c, outerSide * (ROAD_HALF_W + 0.65));
        cs.group.position.set(pt.x, 0, pt.z);
        cs.group.rotation.y = pt.yaw + (outerSide < 0 ? -0.35 : 0.35);
      }
    }
  }

  applyRoadCurve(0);

  // ==================== 4. DEDICATED INTERACTIVE 3D SETPIECES ====================

  // ---------- SETPIECE 1: MUDDY ROCKY DIRT SHORTCUT TRACK (Tip 5) ----------
  const mudShortcutGroup = new THREE.Group();
  mudShortcutGroup.name = 'setpieceMudShortcut';
  mudShortcutGroup.visible = false;
  slopeGroup.add(mudShortcutGroup);

  const mudTex = createMudTrackTexture(THREE, maxAniso);
  const mudMat = new THREE.MeshStandardMaterial({
    map: mudTex,
    roughness: 0.82,
    metalness: 0.05,
  });
  // Soft feathered muddy-water puddle texture (earthy brown-silt edges fading into wet glossy mud!)
  const puddleCanvas = document.createElement('canvas');
  puddleCanvas.width = 128;
  puddleCanvas.height = 128;
  const pCtx = puddleCanvas.getContext('2d');
  const pGrad = pCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  pGrad.addColorStop(0.0, 'rgba(54, 42, 28, 0.94)');
  pGrad.addColorStop(0.55, 'rgba(66, 50, 32, 0.85)');
  pGrad.addColorStop(0.82, 'rgba(58, 42, 25, 0.42)');
  pGrad.addColorStop(1.0, 'rgba(58, 42, 25, 0.0)');
  pCtx.fillStyle = pGrad;
  pCtx.fillRect(0, 0, 128, 128);
  const puddleTex = new THREE.CanvasTexture(puddleCanvas);
  puddleTex.colorSpace = THREE.SRGBColorSpace;

  const mudPuddleMat = new THREE.MeshPhysicalMaterial({
    map: puddleTex,
    color: 0x5c4a36,
    roughness: 0.24,
    metalness: 0.10,
    clearcoat: 0.45,
    clearcoatRoughness: 0.20,
    transparent: true,
    depthWrite: false,
  });
  const brokenAsphaltMat = new THREE.MeshStandardMaterial({
    color: 0x2d333c,
    roughness: 0.85,
    metalness: 0.06,
    flatShading: true,
  });
  const boulderMat = new THREE.MeshStandardMaterial({
    color: 0x76746c,
    roughness: 0.90,
    metalness: 0.04,
    flatShading: true,
  });
  const boulderMudMat = new THREE.MeshStandardMaterial({
    color: 0x5c4b3a,
    roughness: 0.92,
    metalness: 0.03,
    flatShading: true,
  });

  // Main rutted muddy track covering right-hand turnoff & continuing ahead so asphalt visibly ends!
  const mudTrackSlab = new THREE.Mesh(new THREE.PlaneGeometry(34, 4.6), mudMat);
  mudTrackSlab.rotation.x = -Math.PI / 2;
  mudTrackSlab.position.set(14.5, 0.012, WORLD_CONSTANTS.RIGHT_LANE_Z + 0.35);
  mudTrackSlab.receiveShadow = true;
  mudShortcutGroup.add(mudTrackSlab);

  // Angled right-hand turnoff branch flaring into jungle dirt lane
  const mudBranchSlab = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.6), mudMat);
  mudBranchSlab.rotation.x = -Math.PI / 2;
  mudBranchSlab.rotation.z = -0.34;
  mudBranchSlab.position.set(8.5, 0.010, WORLD_CONSTANTS.RIGHT_LANE_Z + 4.2);
  mudBranchSlab.receiveShadow = true;
  mudShortcutGroup.add(mudBranchSlab);

  // Jagged broken asphalt chunks right at the pavement-ends seam (x ≈ -2.5..+0.4)
  const mudRand = mulberry32(50505);
  for (let i = 0; i < 12; i++) {
    const slabW = 0.55 + mudRand() * 0.75;
    const slabD = 0.45 + mudRand() * 0.70;
    const chunk = new THREE.Mesh(new THREE.BoxGeometry(slabW, 0.045, slabD), brokenAsphaltMat);
    chunk.position.set(-2.4 + (mudRand() - 0.5) * 1.1, 0.016, WORLD_CONSTANTS.RIGHT_LANE_Z - 1.6 + i * 0.36);
    chunk.rotation.y = (mudRand() - 0.5) * 0.65;
    chunk.rotation.z = (mudRand() - 0.5) * 0.08;
    chunk.receiveShadow = true;
    mudShortcutGroup.add(chunk);
  }

  // Glossy wet mud puddles reflecting sky along the ruts
  for (let i = 0; i < 8; i++) {
    const px = 0.8 + i * 3.4 + (mudRand() - 0.5) * 1.1;
    const pz = WORLD_CONSTANTS.RIGHT_LANE_Z + (i % 2 === 0 ? -0.55 : 0.75) + (mudRand() - 0.5) * 0.4;
    const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.52 + mudRand() * 0.42, 12), mudPuddleMat);
    puddle.rotation.x = -Math.PI / 2;
    puddle.scale.set(1.55, 0.72, 1);
    puddle.position.set(px, 0.022, pz);
    puddle.receiveShadow = true;
    mudShortcutGroup.add(puddle);
  }

  // 28 jagged 3D boulders & loose rocks scattered across the muddy track and edges
  for (let i = 0; i < 28; i++) {
    const onTrack = i < 14;
    const r = onTrack ? 0.11 + mudRand() * 0.14 : 0.24 + mudRand() * 0.32;
    const bGeo = createJaggedBoulderGeometry(THREE, r, 5500 + i * 19);
    const rock = new THREE.Mesh(bGeo, i % 3 === 0 ? boulderMudMat : boulderMat);
    const rx = -1.2 + mudRand() * 28.0;
    const rz = onTrack
      ? WORLD_CONSTANTS.RIGHT_LANE_Z + (mudRand() - 0.5) * 3.4
      : WORLD_CONSTANTS.RIGHT_LANE_Z + (i % 2 === 0 ? 2.4 + mudRand() * 2.6 : -2.1 - mudRand() * 0.7);
    rock.position.set(rx, r * 0.34, rz);
    rock.rotation.set(mudRand() * 0.5, mudRand() * Math.PI * 2, mudRand() * 0.5);
    rock.castShadow = true;
    rock.receiveShadow = true;
    mudShortcutGroup.add(rock);
  }

  // Rustic wooden trail post & wild bush clumps flanking the dirt track
  const dirtWoodMat = new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: 0.92 });
  const trailPost = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.068, 1.45, 7), dirtWoodMat);
  trailPost.position.set(-1.6, 0.72, WORLD_CONSTANTS.SHOULDER_RIGHT_Z + 0.65);
  trailPost.rotation.z = 0.09;
  trailPost.castShadow = true;
  mudShortcutGroup.add(trailPost);

  for (let i = 0; i < 4; i++) {
    const scrub = buildCaoBangFoliageCluster(THREE, villageMats, mudRand, true);
    scrub.scale.setScalar(0.55 + mudRand() * 0.25);
    scrub.position.set(3.5 + i * 6.5, 0, WORLD_CONSTANTS.SHOULDER_RIGHT_Z + 2.4 + (i % 2) * 1.4);
    mudShortcutGroup.add(scrub);
  }

  // ---------- SETPIECE 2: RURAL VIETNAMESE PETROL STATION WITH ANIMATABLE SHUTTER (Mẹo 07) ----------
  const gasStationGroup = new THREE.Group();
  gasStationGroup.name = 'setpieceGasStation';
  gasStationGroup.visible = false;
  slopeGroup.add(gasStationGroup);

  const gsForecourtMat = new THREE.MeshStandardMaterial({ color: 0x8a9199, roughness: 0.82, metalness: 0.06 });
  const gsBlueMat = new THREE.MeshStandardMaterial({ color: 0x0052a5, roughness: 0.42, metalness: 0.18 });
  const gsOrangeMat = new THREE.MeshStandardMaterial({ color: 0xe64a19, roughness: 0.44, metalness: 0.14 });
  const gsWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f4f8, roughness: 0.48, metalness: 0.08 });
  const gsDarkMat = new THREE.MeshStandardMaterial({ color: 0x262d36, roughness: 0.65, metalness: 0.25 });
  const gsGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x6ea0c8, roughness: 0.12, metalness: 0.1, clearcoat: 0.9 });
  const gsLampMat = new THREE.MeshStandardMaterial({
    color: 0xfff8e4,
    emissive: new THREE.Color(0xfff0c2),
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  // Spacious concrete forecourt pull-in on RIGHT roadside (+Z from +3.2 to +10.2)
  const gsPad = new THREE.Mesh(new THREE.BoxGeometry(12.4, 0.04, 7.2), gsForecourtMat);
  gsPad.position.set(0, 0.005, ROAD_HALF_W + 3.6);
  gsPad.receiveShadow = true;
  gasStationGroup.add(gsPad);

  // Canopy roof & iconic blue/red/white fascia header
  const canopyZ = ROAD_HALF_W + 3.6;
  const canopyY = 3.85;
  const canopyW = 9.0;
  const canopyD = 4.6;

  const fasciaTex = createGasFasciaTexture(THREE, maxAniso);
  const fasciaFaceMat = new THREE.MeshStandardMaterial({ map: fasciaTex, roughness: 0.36, metalness: 0.10 });
  const canopyBody = new THREE.Mesh(new THREE.BoxGeometry(canopyW, 0.72, canopyD), [
    gsBlueMat,
    gsBlueMat,
    gsWhiteMat,
    gsWhiteMat,
    fasciaFaceMat, // +Z back
    fasciaFaceMat, // -Z facing road!
  ]);
  canopyBody.position.set(0, canopyY, canopyZ);
  canopyBody.castShadow = true;
  gasStationGroup.add(canopyBody);

  // 4 slender steel canopy columns
  for (const cx of [-3.8, 3.8]) {
    for (const cz of [canopyZ - 1.85, canopyZ + 1.85]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.28, canopyY - 0.36, 0.28), gsWhiteMat);
      col.position.set(cx, (canopyY - 0.36) * 0.5, cz);
      col.castShadow = true;
      gasStationGroup.add(col);
      const colBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.85, 0.36), gsBlueMat);
      colBase.position.set(cx, 0.425, cz);
      gasStationGroup.add(colBase);
    }
  }

  // Canopy LED downlight panels + warm station PointLight
  for (const lx of [-2.2, 0, 2.2]) {
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.06, 0.42), gsLampMat);
    lamp.position.set(lx, canopyY - 0.37, canopyZ);
    gasStationGroup.add(lamp);
  }
  // Keep PointLight directly in always-visible slopeGroup (toggled strictly via intensity -> constant NUM_POINT_LIGHTS, zero shader recompile!)
  const gsLight = new THREE.PointLight(0xfff0cc, 0, 16, 1.8);
  gsLight.position.set(6, canopyY - 0.55, canopyZ - 0.5);
  slopeGroup.add(gsLight);

  // Pump island & 2 detailed Vietnamese fuel pumps (A95 & E5)
  const island = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.16, 1.05), gsDarkMat);
  island.position.set(0, 0.08, canopyZ + 0.15);
  island.receiveShadow = true;
  gasStationGroup.add(island);

  const pumpSpecs = [
    { x: -1.45, label: 'A95', color: '#0f8a4c' },
    { x: 1.45, label: 'E5', color: '#e65a1a' },
  ];
  for (const ps of pumpSpecs) {
    const pGroup = new THREE.Group();
    pGroup.position.set(ps.x, 0.16, canopyZ + 0.15);

    const pFaceMat = new THREE.MeshStandardMaterial({
      map: createPumpFaceTexture(THREE, ps.label, ps.color),
      roughness: 0.34,
      metalness: 0.12,
    });
    const pumpBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.62, 0.48), [
      gsBlueMat,
      gsBlueMat,
      gsBlueMat,
      gsDarkMat,
      pFaceMat,
      pFaceMat,
    ]);
    pumpBody.position.y = 0.81;
    pumpBody.castShadow = true;
    pGroup.add(pumpBody);

    // Curved rubber fuel hose
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.38, 1.38, 0),
      new THREE.Vector3(0.58, 0.96, -0.06),
      new THREE.Vector3(0.52, 0.56, 0.02),
      new THREE.Vector3(0.39, 1.02, -0.02),
    ]);
    const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.024, 8, false), gsDarkMat);
    pGroup.add(hose);

    gasStationGroup.add(pGroup);
  }

  // Rural station office kiosk behind canopy
  const kiosk = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.05, 2.3), gsWhiteMat);
  kiosk.position.set(0, 1.525, canopyZ + 3.45);
  kiosk.castShadow = true;
  kiosk.receiveShadow = true;
  gasStationGroup.add(kiosk);

  const kioskRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(7.1, 0.28, 2.55), gsOrangeMat);
  kioskRoofTrim.position.set(0, 3.12, canopyZ + 3.45);
  gasStationGroup.add(kioskRoofTrim);

  const kioskWin = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.25), gsGlassMat);
  kioskWin.rotation.y = Math.PI;
  kioskWin.position.set(-1.3, 1.75, canopyZ + 2.28);
  gasStationGroup.add(kioskWin);

  // Roadside Petrolimex totem sign near entrance
  const totemPost = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.5, 0.26), gsBlueMat);
  totemPost.position.set(-5.2, 1.75, ROAD_HALF_W + 1.05);
  totemPost.castShadow = true;
  gasStationGroup.add(totemPost);
  const totemStripe = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.55, 0.28), gsOrangeMat);
  totemStripe.position.set(-5.2, 2.95, ROAD_HALF_W + 1.05);
  gasStationGroup.add(totemStripe);

  // Animatable corrugated grey iron shutter spanning front bay + bold high-contrast hanging 'ĐÓNG CỬA' board!
  const shutterMat = new THREE.MeshStandardMaterial({
    map: createShutterTexture(THREE, maxAniso),
    roughness: 0.48,
    metalness: 0.66,
    side: THREE.DoubleSide,
  });
  const shutterFullH = canopyY - 0.38; // ~3.47m
  const shutterPivot = new THREE.Group();
  shutterPivot.position.set(0, shutterFullH, canopyZ - 1.78);
  gasStationGroup.add(shutterPivot);

  // Shutter housing box at top lintel
  const shutterBox = new THREE.Mesh(new THREE.BoxGeometry(7.45, 0.34, 0.36), gsDarkMat);
  shutterBox.position.set(0, 0.14, 0);
  shutterPivot.add(shutterBox);

  const shutterCurtainGeo = new THREE.BoxGeometry(7.24, shutterFullH, 0.08);
  shutterCurtainGeo.translate(0, -shutterFullH * 0.5, 0);
  const shutterCurtain = new THREE.Mesh(shutterCurtainGeo, shutterMat);
  shutterCurtain.castShadow = true;
  shutterCurtain.receiveShadow = true;
  shutterPivot.add(shutterCurtain);

  // Bold high-contrast hanging 'ĐÓNG CỬA' signboard on front of shutter (visible on BOTH -Z and +Z faces!)
  const closedBoardTex = createClosedBoardTexture(THREE, maxAniso);
  const closedBoardFaceMat = new THREE.MeshStandardMaterial({
    map: closedBoardTex,
    emissiveMap: closedBoardTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.22,
    roughness: 0.32,
    metalness: 0.06,
  });
  const closedBoardGroup = new THREE.Group();
  closedBoardGroup.position.set(0, 1.85, canopyZ - 1.94);
  closedBoardGroup.visible = false;
  gasStationGroup.add(closedBoardGroup);

  const closedBoardMesh = new THREE.Mesh(new THREE.BoxGeometry(2.55, 1.28, 0.08), [
    gsDarkMat,
    gsDarkMat,
    gsDarkMat,
    gsDarkMat,
    closedBoardFaceMat,
    closedBoardFaceMat,
  ]);
  closedBoardMesh.castShadow = true;
  closedBoardGroup.add(closedBoardMesh);

  // Twin steel hanging chains above 'ĐÓNG CỬA' board
  for (const chX of [-0.95, 0.95]) {
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.25, 6), signPoleMat);
    chain.position.set(chX, 1.24, 0);
    closedBoardGroup.add(chain);
  }

  // ---------- SETPIECE 3: OFFICIAL 3D R.420 ROADSIDE BLUE VILLAGE SIGN (Tip 8 ①) ----------
  const r420SignGroup = new THREE.Group();
  r420SignGroup.name = 'setpieceR420Sign';
  r420SignGroup.visible = false;
  slopeGroup.add(r420SignGroup);

  const fallbackR420Tex = createFallbackR420Texture(THREE);
  const r420FaceMat = new THREE.MeshStandardMaterial({
    map: options.signTexture || fallbackR420Tex,
    emissiveMap: options.signTexture || fallbackR420Tex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.22,
    roughness: 0.28,
    metalness: 0.08,
  });

  // Load the REAL official Vietnamese R.420 blue sign image with SRGBColorSpace!
  const signUrl = options.signUrl || './assets/signs/r420-residential.png';
  let readyPromise;
  if (options.signTexture) {
    options.signTexture.colorSpace = THREE.SRGBColorSpace;
    options.signTexture.anisotropy = maxAniso;
    readyPromise = Promise.resolve();
  } else {
    readyPromise = new THREE.TextureLoader()
      .loadAsync(signUrl)
      .then((tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = maxAniso;
        r420FaceMat.map = tex;
        r420FaceMat.emissiveMap = tex;
        r420FaceMat.needsUpdate = true;
      })
      .catch(() => {
        // Keep crisp fallback texture if run offline without asset server
      });
  }

  // Galvanized roadside pole cleanly behind the signboard backing plate (+0.072m -> zero front-face piercing!)
  const r420Pole = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 2.36, 14), signPoleMat);
  r420Pole.position.set(0.072, 1.18, 0);
  r420Pole.castShadow = true;
  r420SignGroup.add(r420Pole);

  for (let b = 0; b < 4; b++) {
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.047, 0.049, 0.16, 14),
      b % 2 === 0 ? postRedMat : postWhiteMat
    );
    band.position.set(0.072, 0.24 + b * 0.18, 0);
    r420SignGroup.add(band);
  }

  // Exact 1080x900 = 1.20:1 aspect plaque (width 1.08m x height 0.90m)
  const r420Board = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.92, 1.10), signBackMat);
  r420Board.position.set(0, 2.12, 0);
  r420Board.castShadow = true;
  r420SignGroup.add(r420Board);

  // Front face (-X) facing approaching rider!
  const r420FrontGeo = new THREE.PlaneGeometry(1.06, 0.88);
  r420FrontGeo.rotateY(-Math.PI / 2);
  const r420Front = new THREE.Mesh(r420FrontGeo, r420FaceMat);
  r420Front.position.set(-0.021, 2.12, 0);
  r420SignGroup.add(r420Front);

  // ---------- SETPIECE 4: VIETNAMESE TRAFFIC POLICE STATION (Mẹo 09 ③) ----------
  const checkpointGroup = new THREE.Group();
  checkpointGroup.name = 'setpieceCheckpoint';
  checkpointGroup.visible = false;
  slopeGroup.add(checkpointGroup);

  const coneOrangeMat = new THREE.MeshStandardMaterial({ color: 0xff5a14, roughness: 0.42, metalness: 0.04 });
  const coneWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfff4d8),
    emissiveIntensity: 0.20,
    roughness: 0.30,
  });
  const coneBaseMat = new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.85 });

  // Build crisp orange/white striped traffic cones (flat truncated top -> zero NaN!)
  const coneBodyGeo = new THREE.CylinderGeometry(0.048, 0.175, 0.66, 14);
  const coneBand1Geo = new THREE.CylinderGeometry(0.082, 0.105, 0.12, 14);
  const coneBand2Geo = new THREE.CylinderGeometry(0.122, 0.145, 0.11, 14);
  const coneBaseGeo = new THREE.BoxGeometry(0.40, 0.045, 0.40);

  const conePositions = [
    [-4.2, ROAD_HALF_W - 0.15],
    [-2.4, ROAD_HALF_W - 0.38],
    [-0.6, ROAD_HALF_W - 0.48],
    [1.4, ROAD_HALF_W - 0.48],
    [3.4, ROAD_HALF_W - 0.35],
    [5.2, ROAD_HALF_W - 0.10],
  ];
  for (const [cx, cz] of conePositions) {
    const cone = new THREE.Group();
    cone.position.set(cx, 0, cz);
    const base = new THREE.Mesh(coneBaseGeo, coneBaseMat);
    base.position.y = 0.0225;
    base.castShadow = true;
    const body = new THREE.Mesh(coneBodyGeo, coneOrangeMat);
    body.position.y = 0.36;
    body.castShadow = true;
    const b1 = new THREE.Mesh(coneBand1Geo, coneWhiteMat);
    b1.position.y = 0.48;
    const b2 = new THREE.Mesh(coneBand2Geo, coneWhiteMat);
    b2.position.y = 0.27;
    cone.add(base, body, b1, b2);
    checkpointGroup.add(cone);
  }

  // Roadside CSGT Vietnamese inspection tripod signboard
  const cpSignTex = createCheckpointSignTexture(THREE, maxAniso);
  const cpSignFaceMat = new THREE.MeshStandardMaterial({
    map: cpSignTex,
    emissiveMap: cpSignTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.18,
    roughness: 0.32,
  });
  const cpSignGroup = new THREE.Group();
  cpSignGroup.position.set(-2.8, 0, ROAD_HALF_W + 0.95);
  cpSignGroup.rotation.y = 0.24; // Angled slightly toward approaching lane
  checkpointGroup.add(cpSignGroup);

  // Steel A-frame tripod stand positioned cleanly BELOW & BEHIND board (zero bar piercing front text!)
  for (const [lx, lz, rx, rz] of [
    [0.06, -0.44, 0.14, 0.08],
    [0.06, 0.44, -0.14, 0.08],
    [0.34, 0.0, 0.0, -0.26],
  ]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 1.02, 8), signPoleMat);
    leg.position.set(lx, 0.48, lz);
    leg.rotation.set(rx, 0, rz);
    cpSignGroup.add(leg);
  }
  // Rear vertical mounting spine behind board (+X side)
  const cpSpine = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 1.05, 8), signPoleMat);
  cpSpine.position.set(0.055, 1.38, 0);
  cpSignGroup.add(cpSpine);
  const cpBoard = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.96, 1.42), [
    cpSignFaceMat, // +X
    cpSignFaceMat, // -X facing rider!
    signBackMat,
    signBackMat,
    signBackMat,
    signBackMat,
  ]);
  cpBoard.position.set(0, 1.32, 0);
  cpBoard.castShadow = true;
  cpSignGroup.add(cpBoard);

  // Pulsing warning beacon light on checkpoint pole
  const cpBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xffaa1c,
    emissive: new THREE.Color(0xff9900),
    emissiveIntensity: 1.5,
    roughness: 0.2,
  });
  const cpBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.18, 12), cpBeaconMat);
  cpBeacon.position.set(0, 1.92, 0);
  cpSignGroup.add(cpBeacon);

  // Pop-up blue/white police checkpoint canopy & folding inspection table on paved shoulder
  const cpCanopyZ = ROAD_HALF_W + 2.45;
  const cpCanopyMat = new THREE.MeshStandardMaterial({ color: 0x1652a8, roughness: 0.56 });
  const cpTableMat = new THREE.MeshStandardMaterial({ color: 0xd8dee6, roughness: 0.52 });
  const cpPad = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.04, 3.8), gsForecourtMat);
  cpPad.position.set(1.2, 0.005, cpCanopyZ);
  cpPad.receiveShadow = true;
  checkpointGroup.add(cpPad);

  for (const lx of [-0.3, 2.7]) {
    for (const lz of [cpCanopyZ - 1.15, cpCanopyZ + 1.15]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.032, 2.35, 8), signPoleMat);
      leg.position.set(lx, 1.175, lz);
      leg.castShadow = true;
      checkpointGroup.add(leg);
    }
  }
  const cpRoof = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.16, 2.55), cpCanopyMat);
  cpRoof.position.set(1.2, 2.42, cpCanopyZ);
  cpRoof.castShadow = true;
  checkpointGroup.add(cpRoof);
  const cpPeakGeo = new THREE.CylinderGeometry(0.18, 1.85, 0.58, 4);
  cpPeakGeo.rotateY(Math.PI / 4);
  const cpPeak = new THREE.Mesh(cpPeakGeo, cpCanopyMat);
  cpPeak.scale.set(1.18, 1.0, 0.92);
  cpPeak.position.set(1.2, 2.78, cpCanopyZ);
  checkpointGroup.add(cpPeak);

  // Folding inspection table + clipboard
  const cpTableTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.06, 0.72), cpTableMat);
  cpTableTop.position.set(1.2, 0.78, cpCanopyZ - 0.15);
  cpTableTop.castShadow = true;
  checkpointGroup.add(cpTableTop);
  for (const tx of [0.55, 1.85]) {
    for (const tz of [cpCanopyZ - 0.42, cpCanopyZ + 0.12]) {
      const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.76, 6), signPoleMat);
      tLeg.position.set(tx, 0.38, tz);
      checkpointGroup.add(tLeg);
    }
  }
  const clipboard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.36), dirtWoodMat);
  clipboard.position.set(0.95, 0.82, cpCanopyZ - 0.15);
  clipboard.rotation.y = 0.22;
  checkpointGroup.add(clipboard);

  // ---------- SETPIECE 5: REAL 3-STORY SEN'S HOMESTAY BUILDING (Mẹo 08 ✅, Checklist & End Card) ----------
  // Faithfully modeled on the real Cao Bằng 3-story Sen's Homestay townhouse:
  //   - Facade faces +X (viewer at +X looking toward -X sees Viewer LEFT = +Z, Viewer RIGHT = -Z)
  //   - Width Z = 5.80m (-2.90..+2.90), Height Y = 11.50m, Building body X in [-6.80, 0.00]
  //   - Cream porcelain courtyard X in [0.00, +4.45], sidewalk apron X in [+4.45, +6.45] at y = +0.014/+0.010
  //   - Front-left rustic wooden lamp post at (x = +3.55, z = +3.24)
  //   - Supports smooth Day (homestayLights = 0.16) & Lights-On (homestayLights = 1.0) architectural lighting!
  const sensHomestayGroup = new THREE.Group();
  sensHomestayGroup.name = 'setpieceSensHomestay';
  sensHomestayGroup.visible = false;
  slopeGroup.add(sensHomestayGroup);

  const terracottaPotMat = new THREE.MeshStandardMaterial({ color: 0xa64d32, roughness: 0.74 });

  const sensMats = {
    mustard: new THREE.MeshStandardMaterial({ color: 0xa68416, roughness: 0.76, metalness: 0.03 }),
    mustardSide: new THREE.MeshStandardMaterial({ color: 0x907112, roughness: 0.80, metalness: 0.02 }),
    creamTrim: new THREE.MeshStandardMaterial({ color: 0xd4cbb8, roughness: 0.78, metalness: 0.03 }),
    paleWall: new THREE.MeshStandardMaterial({ color: 0xc2ab5b, roughness: 0.82, metalness: 0.02 }),
    brownWall: new THREE.MeshStandardMaterial({
      map: createBrownFacadeTexture(THREE, maxAniso),
      roughness: 0.86,
      metalness: 0.03,
    }),
    granitePier: new THREE.MeshStandardMaterial({
      map: createGranitePierTexture(THREE, maxAniso),
      roughness: 0.56,
      metalness: 0.08,
    }),
    courtyardTile: new THREE.MeshStandardMaterial({
      map: createCourtyardTileTexture(THREE, maxAniso),
      roughness: 0.82,
      metalness: 0.02,
    }),
    sidewalkApron: new THREE.MeshStandardMaterial({
      map: createSidewalkApronTexture(THREE, maxAniso),
      roughness: 0.88,
      metalness: 0.02,
    }),
    frameDark: new THREE.MeshStandardMaterial({ color: 0x222c28, roughness: 0.48, metalness: 0.38 }),
    woodDoorDark: new THREE.MeshStandardMaterial({ color: 0x362218, roughness: 0.62, metalness: 0.08 }),
    chrome: new THREE.MeshStandardMaterial({ color: 0xc8d0da, roughness: 0.28, metalness: 0.82 }),
    clearGlass: new THREE.MeshStandardMaterial({
      color: 0xcfe4f2,
      roughness: 0.12,
      metalness: 0.14,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    balconyGlass: new THREE.MeshStandardMaterial({
      color: 0xbfd4e8,
      roughness: 0.18,
      metalness: 0.16,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    curtainWhite: new THREE.MeshStandardMaterial({
      map: createPleatedCurtainTexture(THREE, maxAniso, [198, 204, 202], [150, 160, 162], [220, 224, 222], 77401),
      emissive: new THREE.Color(0xefe2c2),
      emissiveIntensity: 0.04,
      roughness: 0.90,
      side: THREE.DoubleSide,
    }),
    curtainGold: new THREE.MeshStandardMaterial({
      map: createPleatedCurtainTexture(THREE, maxAniso, [142, 120, 88], [84, 66, 44], [182, 158, 118], 77402),
      emissive: new THREE.Color(0xe6be7a),
      emissiveIntensity: 0.04,
      roughness: 0.88,
      side: THREE.DoubleSide,
    }),
    lobbyWall: new THREE.MeshStandardMaterial({
      color: 0xbcb7ac,
      emissive: new THREE.Color(0xd9ceb8),
      emissiveIntensity: 0.03,
      roughness: 0.88,
    }),
    stairBody: new THREE.MeshStandardMaterial({
      color: 0xb0aaa0,
      roughness: 0.86,
      metalness: 0.02,
    }),
    lobbyFloor: new THREE.MeshStandardMaterial({
      color: 0xafa695,
      emissive: new THREE.Color(0xd2bfa0),
      emissiveIntensity: 0.02,
      roughness: 0.82,
      metalness: 0.03,
    }),
    lobbyCeiling: new THREE.MeshStandardMaterial({
      color: 0xd4cec2,
      emissive: new THREE.Color(0xefe0c2),
      emissiveIntensity: 0.12,
      roughness: 0.82,
    }),
    downlightGlow: new THREE.MeshStandardMaterial({
      color: 0xf6eed8,
      emissive: new THREE.Color(0xffdfa0),
      emissiveIntensity: 0.85,
      roughness: 0.28,
    }),
    sconceBody: new THREE.MeshStandardMaterial({ color: 0x1a1e24, roughness: 0.45, metalness: 0.55 }),
    sconceCone: new THREE.MeshBasicMaterial({
      map: createWallSconceConeTexture(THREE),
      color: 0xf4bd5c,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    receptionWood: new THREE.MeshStandardMaterial({
      map: createWoodSlatsTexture(THREE, maxAniso),
      roughness: 0.68,
      metalness: 0.05,
    }),
    mahogany: new THREE.MeshStandardMaterial({ color: 0x3e2113, roughness: 0.56, metalness: 0.10 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xd9ad46, roughness: 0.32, metalness: 0.74 }),
    nonLa: new THREE.MeshStandardMaterial({
      color: 0xc8a454,
      emissive: new THREE.Color(0xdca648),
      emissiveIntensity: 0.06,
      roughness: 0.82,
      side: THREE.DoubleSide,
    }),
    nonLaRim: new THREE.MeshStandardMaterial({ color: 0x7d5c24, roughness: 0.82 }),
    ceramicVase: new THREE.MeshStandardMaterial({ color: 0x555f55, roughness: 0.44, metalness: 0.10 }),
    pinkLotus: new THREE.MeshStandardMaterial({ color: 0xd96690, roughness: 0.60 }),
    rusticPost: new THREE.MeshStandardMaterial({ color: 0x573921, roughness: 0.88, metalness: 0.04 }),
    lanternGlow: new THREE.MeshStandardMaterial({
      color: 0xe8c98a,
      emissive: new THREE.Color(0xe88b26),
      emissiveIntensity: 0.15,
      roughness: 0.38,
    }),
    lanternHalo: new THREE.MeshBasicMaterial({
      map: createGlowSpriteTexture(THREE, 'rgba(255, 206, 112, 0.78)', 'rgba(245, 148, 38, 0.26)'),
      color: 0xf5b44e,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
    lampShade: new THREE.MeshStandardMaterial({ color: 0x2c241d, roughness: 0.48, metalness: 0.52, side: THREE.DoubleSide }),
    vineDark: new THREE.MeshStandardMaterial({ color: 0x224c22, roughness: 0.78, flatShading: true }),
    vineMid: new THREE.MeshStandardMaterial({ color: 0x356e2d, roughness: 0.74, flatShading: true }),
    ficusGold: new THREE.MeshStandardMaterial({
      color: 0x5e8c36,
      emissive: new THREE.Color(0x7c6822),
      emissiveIntensity: 0.06,
      roughness: 0.70,
      flatShading: true,
    }),
    urnBronze: new THREE.MeshStandardMaterial({ color: 0x6c4c34, roughness: 0.54, metalness: 0.14 }),
    riverStone: new THREE.MeshStandardMaterial({ color: 0x8f887a, roughness: 0.86, flatShading: true }),
    acWhite: new THREE.MeshStandardMaterial({ color: 0xe2e5e8, roughness: 0.52, metalness: 0.18 }),
    papasanCushion: new THREE.MeshStandardMaterial({ color: 0x6f5568, roughness: 0.86 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x352518, roughness: 0.95 }),
    palmLight: new THREE.MeshStandardMaterial({ color: 0x3d823b, roughness: 0.62, side: THREE.DoubleSide }),
    palmDark: new THREE.MeshStandardMaterial({ color: 0x255e2c, roughness: 0.68, side: THREE.DoubleSide }),
    terracottaPot: terracottaPotMat,
  };

  // --- 5.1 Main 3-Story Building Shell & Roof Enclosure (x in [-6.80, -0.05], z in [-2.90, +2.90]) ---
  const bBodyLeftWall = new THREE.Mesh(new THREE.BoxGeometry(6.75, 10.50, 0.28), sensMats.mustardSide);
  bBodyLeftWall.position.set(-3.42, 5.25, 2.76);
  bBodyLeftWall.castShadow = true;
  bBodyLeftWall.receiveShadow = true;
  sensHomestayGroup.add(bBodyLeftWall);

  const bBodyRightWall = new THREE.Mesh(new THREE.BoxGeometry(6.75, 10.50, 0.28), sensMats.mustardSide);
  bBodyRightWall.position.set(-3.42, 5.25, -2.76);
  bBodyRightWall.castShadow = true;
  bBodyRightWall.receiveShadow = true;
  sensHomestayGroup.add(bBodyRightWall);

  const bBodyBackWall = new THREE.Mesh(new THREE.BoxGeometry(0.32, 10.56, 5.80), sensMats.mustardSide);
  bBodyBackWall.position.set(-6.64, 5.28, 0);
  sensHomestayGroup.add(bBodyBackWall);

  const bRoofDeck = new THREE.Mesh(new THREE.BoxGeometry(6.85, 0.24, 5.82), sensMats.creamTrim);
  bRoofDeck.position.set(-3.36, 10.42, 0);
  sensHomestayGroup.add(bRoofDeck);

  // Mid-floor structural slabs closing interiors cleanly
  const floor2Slab = new THREE.Mesh(new THREE.BoxGeometry(6.60, 0.26, 5.56), sensMats.lobbyCeiling);
  floor2Slab.position.set(-3.35, 3.26, 0);
  sensHomestayGroup.add(floor2Slab);
  const floor3Slab = new THREE.Mesh(new THREE.BoxGeometry(6.60, 0.24, 5.56), sensMats.creamTrim);
  floor3Slab.position.set(-3.35, 6.46, 0);
  sensHomestayGroup.add(floor3Slab);

  // --- 5.2 Signature Mustard-Yellow Perimeter Frame, Balcony Boxes & Stepped 3-Stripe Roof Parapet ---
  // Full-height left (+Z) & right (-Z) mustard perimeter columns (y = 3.20..10.10)
  for (const side of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.80, 6.92, 0.54), sensMats.mustard);
    col.position.set(0.26, 6.66, side * 2.63);
    col.castShadow = true;
    col.receiveShadow = true;
    sensHomestayGroup.add(col);
  }

  // Floor 2 main projecting mustard balcony fascia band (y = 3.22..4.08)
  const f2Fascia = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.86, 5.88), sensMats.mustard);
  f2Fascia.position.set(0.36, 3.65, 0);
  f2Fascia.castShadow = true;
  f2Fascia.receiveShadow = true;
  sensHomestayGroup.add(f2Fascia);

  // Crisp subtle horizontal cream reveal groove near bottom of Floor 2 fascia
  const f2Groove = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 5.86), sensMats.creamTrim);
  f2Groove.position.set(0.845, 3.40, 0);
  sensHomestayGroup.add(f2Groove);

  // Cream soffit underside under Floor 2 overhang (above Floor 1 glass lobby) + 2 warm downlights
  const f2Soffit = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.12, 5.76), sensMats.creamTrim);
  f2Soffit.position.set(0.30, 3.16, 0);
  sensHomestayGroup.add(f2Soffit);
  for (const dz of [-1.15, 1.15]) {
    const spot = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 12), sensMats.downlightGlow);
    spot.position.set(0.36, 3.095, dz);
    sensHomestayGroup.add(spot);
  }

  // Floor 3 cantilevered cream underside slab (extends right to meet right mustard column!)
  const f3Soffit = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 3.44), sensMats.creamTrim);
  f3Soffit.position.set(0.34, 6.48, -0.78);
  f3Soffit.castShadow = true;
  sensHomestayGroup.add(f3Soffit);

  // Floor 2 balcony ceiling downlight mounted cleanly on Floor 3 cream soffit underside
  const f2CeilingSpot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 14), sensMats.downlightGlow);
  f2CeilingSpot.position.set(0.34, 6.35, -0.45);
  sensHomestayGroup.add(f2CeilingSpot);

  // Floor 3 projecting mustard-yellow balcony parapet box (z in [-1.86, +0.94], y = 6.60..7.28)
  const f3BalconyBox = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.68, 2.80), sensMats.mustard);
  f3BalconyBox.position.set(0.32, 6.94, -0.46);
  f3BalconyBox.castShadow = true;
  sensHomestayGroup.add(f3BalconyBox);

  // Crisp thin white horizontal architectural stripe across Floor 3 balcony box
  const f3BoxStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.042, 2.78), sensMats.creamTrim);
  f3BoxStripe.position.set(0.745, 7.06, -0.46);
  sensHomestayGroup.add(f3BoxStripe);

  // Floor 3 upper cream cantilevered concrete canopy overhang (y = 9.34..9.60) + central downlight
  const f3UpperCanopy = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.26, 3.68), sensMats.creamTrim);
  f3UpperCanopy.position.set(0.34, 9.47, -0.58);
  f3UpperCanopy.castShadow = true;
  sensHomestayGroup.add(f3UpperCanopy);

  const f3UpperSpot = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.03, 14), sensMats.downlightGlow);
  f3UpperSpot.position.set(0.36, 9.33, -0.42);
  sensHomestayGroup.add(f3UpperSpot);

  // Full-width top mustard roof cornice (y = 10.04..10.54) + cream recessed soffit
  const topCornice = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.50, 5.88), sensMats.mustard);
  topCornice.position.set(0.36, 10.29, 0);
  topCornice.castShadow = true;
  sensHomestayGroup.add(topCornice);

  const topSoffit = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 5.66), sensMats.creamTrim);
  topSoffit.position.set(0.30, 9.98, 0);
  sensHomestayGroup.add(topSoffit);

  // Signature Stepped Right-Side Parapet Penthouse (covers right ~67%: z in [-2.90, +0.98], y = 10.54..11.48)
  const parapetPenthouse = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.94, 3.88), sensMats.mustard);
  parapetPenthouse.position.set(0.16, 11.01, -0.96);
  parapetPenthouse.castShadow = true;
  sensHomestayGroup.add(parapetPenthouse);

  // 3 unmistakable crisp horizontal cream/white stripes across front face of stepped parapet!
  for (const sy of [10.74, 10.99, 11.24]) {
    const pStripe = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.045, 3.86), sensMats.creamTrim);
    pStripe.position.set(0.755, sy, -0.96);
    sensHomestayGroup.add(pStripe);
  }

  // --- 5.3 Floor 3 Recessed Reddish-Brown Facade, 4-Pane Window, White Curtains & Up-Down Sconce ---
  const f3BrownWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.58, 4.92), sensMats.brownWall);
  f3BrownWall.position.set(-0.14, 8.24, 0);
  f3BrownWall.receiveShadow = true;
  sensHomestayGroup.add(f3BrownWall);

  // Slim white vertical conduit & matte-black up-down wall sconce on left brown wall (+Z = viewer's LEFT!)
  const f3Conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 3.45, 8), sensMats.creamTrim);
  f3Conduit.position.set(-0.04, 8.24, 1.66);
  sensHomestayGroup.add(f3Conduit);

  const f3Sconce = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), sensMats.sconceBody);
  f3Sconce.position.set(0.02, 8.54, 1.66);
  sensHomestayGroup.add(f3Sconce);

  // Twin golden up-down wall light-wash plane flush in front of reddish-brown wall
  const sconceConeGeo = new THREE.PlaneGeometry(1.22, 3.24);
  sconceConeGeo.rotateY(Math.PI / 2);
  const sconceConeMesh = new THREE.Mesh(sconceConeGeo, sensMats.sconceCone);
  sconceConeMesh.position.set(-0.015, 8.54, 1.66);
  sensHomestayGroup.add(sconceConeMesh);

  // Floor 3 Window recess (z in [-1.76, +0.92], y in [7.26, 9.32])
  const f3CurtainGeo = new THREE.PlaneGeometry(2.60, 2.00);
  f3CurtainGeo.rotateY(Math.PI / 2);
  const f3Curtain = new THREE.Mesh(f3CurtainGeo, sensMats.curtainWhite);
  f3Curtain.position.set(-0.03, 8.29, -0.42);
  sensHomestayGroup.add(f3Curtain);

  // Subtle green Monstera split-leaf plant peeking inside lower-left window pane!
  const monsteraGroup = new THREE.Group();
  monsteraGroup.position.set(-0.01, 7.42, 0.24);
  for (let l = 0; l < 4; l++) {
    const leaf = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), sensMats.vineDark);
    leaf.scale.set(0.32, 1.25, 0.95);
    leaf.position.set(0, 0.06 + l * 0.06, (l - 1.5) * 0.11);
    leaf.rotation.x = (l - 1.5) * 0.25;
    monsteraGroup.add(leaf);
  }
  sensHomestayGroup.add(monsteraGroup);

  // 4-Pane dark charcoal-green aluminum window frame + lower transom rail + clear glass
  const f3WinZMin = -1.76;
  const f3WinZMax = 0.92;
  const f3WinW = f3WinZMax - f3WinZMin; // 2.68m
  const f3WinZMid = (f3WinZMin + f3WinZMax) * 0.5; // -0.42
  // Outer horizontal rails (top, bottom, lower transom at y=7.76)
  for (const hy of [7.29, 7.76, 9.30]) {
    const hRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.08, f3WinW + 0.08), sensMats.frameDark);
    hRail.position.set(0.02, hy, f3WinZMid);
    sensHomestayGroup.add(hRail);
  }
  // 5 vertical mullions (creating 4 tall crisp panes!)
  for (let m = 0; m <= 4; m++) {
    const mz = f3WinZMin + (m / 4) * f3WinW;
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.08, 0.075), sensMats.frameDark);
    vBar.position.set(0.02, 8.29, mz);
    sensHomestayGroup.add(vBar);
  }
  const f3GlassGeo = new THREE.PlaneGeometry(f3WinW - 0.06, 1.98);
  f3GlassGeo.rotateY(Math.PI / 2);
  const f3Glass = new THREE.Mesh(f3GlassGeo, sensMats.clearGlass);
  f3Glass.position.set(0.055, 8.29, f3WinZMid);
  sensHomestayGroup.add(f3Glass);

  // --- 5.4 Floor 2 Recessed Wall, 4 Doors + Transoms, Vines, AC Unit, Glass Railing, Signboard & Papasan ---
  const f2BrownWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.38, 4.92), sensMats.brownWall);
  f2BrownWall.position.set(-0.14, 5.26, 0);
  f2BrownWall.receiveShadow = true;
  sensHomestayGroup.add(f2BrownWall);

  // Warm champagne-gold pleated curtains behind Floor 2 doors (z in [-2.36, +1.08], y = 4.10..6.36)
  const f2DoorZMin = -2.36;
  const f2DoorZMax = 1.08;
  const f2DoorW = f2DoorZMax - f2DoorZMin; // 3.44m
  const f2DoorZMid = (f2DoorZMin + f2DoorZMax) * 0.5; // -0.64
  const f2CurtainGeo = new THREE.PlaneGeometry(f2DoorW - 0.08, 2.18);
  f2CurtainGeo.rotateY(Math.PI / 2);
  const f2Curtain = new THREE.Mesh(f2CurtainGeo, sensMats.curtainGold);
  f2Curtain.position.set(-0.03, 5.22, f2DoorZMid);
  sensHomestayGroup.add(f2Curtain);

  // 4 dark-espresso wooden balcony doors with bright geometric lattice top transoms
  for (const hy of [4.12, 5.92, 6.34]) {
    const hRail = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, f2DoorW + 0.06), sensMats.woodDoorDark);
    hRail.position.set(0.02, hy, f2DoorZMid);
    sensHomestayGroup.add(hRail);
  }
  for (let d = 0; d <= 4; d++) {
    const dz = f2DoorZMin + (d / 4) * f2DoorW;
    const vStile = new THREE.Mesh(new THREE.BoxGeometry(0.10, 2.28, 0.075), sensMats.woodDoorDark);
    vStile.position.set(0.02, 5.23, dz);
    sensHomestayGroup.add(vStile);
  }
  // Decorative cream-white lattice transom backing strip (y = 5.96..6.30)
  const f2TransomBgGeo = new THREE.PlaneGeometry(f2DoorW - 0.12, 0.34);
  f2TransomBgGeo.rotateY(Math.PI / 2);
  const f2TransomBg = new THREE.Mesh(f2TransomBgGeo, sensMats.lobbyWall);
  f2TransomBg.position.set(-0.015, 6.13, f2DoorZMid);
  sensHomestayGroup.add(f2TransomBg);
  // Subtle lattice muntin bars across transom
  for (let g = 0; g < 12; g++) {
    const gz = f2DoorZMin + 0.16 + (g / 11) * (f2DoorW - 0.32);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.028), sensMats.woodDoorDark);
    bar.position.set(0.02, 6.13, gz);
    sensHomestayGroup.add(bar);
  }
  const f2TransomMid = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.028, f2DoorW - 0.08), sensMats.woodDoorDark);
  f2TransomMid.position.set(0.02, 6.13, f2DoorZMid);
  sensHomestayGroup.add(f2TransomMid);

  // Compact white AC condenser tucked cleanly against left upper wall (+Z = viewer LEFT), veiled by vines
  const acUnit = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.62), sensMats.acWhite);
  acUnit.position.set(0.12, 6.18, 2.08);
  sensHomestayGroup.add(acUnit);
  const acGrille = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 12), sensMats.frameDark);
  acGrille.rotation.z = Math.PI / 2;
  acGrille.position.set(0.285, 6.18, 2.00);
  sensHomestayGroup.add(acGrille);

  // Lush delicate climbing green vines draping organically along left side of Floor 2 balcony!
  const vineRand = mulberry32(77505);
  const vineNodes = [
    [0.54, 5.14, 2.28, 0.15],
    [0.52, 5.18, 2.02, 0.16],
    [0.54, 5.14, 1.74, 0.15],
    [0.52, 5.15, 1.46, 0.14],
    [0.48, 5.20, 1.22, 0.13],
    [0.42, 5.42, 2.18, 0.17],
    [0.46, 5.48, 1.88, 0.18],
    [0.44, 5.46, 1.56, 0.16],
    [0.42, 5.52, 1.24, 0.15],
    [0.36, 5.76, 2.04, 0.18],
    [0.42, 5.82, 1.72, 0.19],
    [0.44, 5.74, 1.38, 0.16],
    [0.38, 5.86, 1.06, 0.14],
    [0.32, 6.08, 1.86, 0.18],
    [0.38, 6.14, 1.54, 0.17],
    [0.34, 6.32, 1.72, 0.16],
    [0.30, 6.46, 1.94, 0.15],
    [0.28, 6.54, 1.56, 0.14],
    [0.36, 6.00, 2.22, 0.15],
    [0.44, 5.66, 2.28, 0.14],
  ];
  // Delicate brown vine branches weaving behind foliage
  for (let br = 0; br < 4; br++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 1.35, 6), sensMats.rusticPost);
    stem.position.set(0.38, 5.75, 1.38 + br * 0.28);
    stem.rotation.x = (br - 1.5) * 0.16;
    sensHomestayGroup.add(stem);
  }
  for (let i = 0; i < vineNodes.length; i++) {
    const [vx, vy, vz, vr] = vineNodes[i];
    const leafGeo = new THREE.DodecahedronGeometry(vr, 0);
    const clump = new THREE.Mesh(leafGeo, i % 3 === 0 ? sensMats.vineMid : sensMats.vineDark);
    clump.position.set(vx, vy, vz);
    clump.scale.set(0.70 + vineRand() * 0.35, 0.80 + vineRand() * 0.35, 1.10 + vineRand() * 0.35);
    clump.rotation.set(vineRand() * 2, vineRand() * 2, vineRand() * 2);
    clump.castShadow = true;
    sensHomestayGroup.add(clump);
  }

  // Frameless Glass & Brushed Chrome Floor 2 Balcony Railing (x = +0.72, y = 4.08..5.08)
  const f2RailTop = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.82, 10), sensMats.chrome);
  f2RailTop.rotation.x = Math.PI / 2;
  f2RailTop.position.set(0.72, 5.08, 0);
  sensHomestayGroup.add(f2RailTop);

  for (const pz of [-2.36, -1.78, 1.08, 2.36]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.00, 0.045), sensMats.chrome);
    post.position.set(0.72, 4.58, pz);
    sensHomestayGroup.add(post);
  }
  const f2BalcGlassGeo = new THREE.PlaneGeometry(4.74, 0.96);
  f2BalcGlassGeo.rotateY(Math.PI / 2);
  const f2BalcGlass = new THREE.Mesh(f2BalcGlassGeo, sensMats.balconyGlass);
  f2BalcGlass.position.set(0.72, 4.56, 0);
  sensHomestayGroup.add(f2BalcGlass);

  // Cozy Woven Rattan Papasan Chair visible behind right balcony glass (-Z = viewer RIGHT!)
  const papasanGroup = new THREE.Group();
  papasanGroup.position.set(0.32, 4.46, -2.06);
  papasanGroup.rotation.y = 0.25;
  const papBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.28, 10), sensMats.mahogany);
  papBase.position.y = -0.22;
  const papBowl = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 16), sensMats.mahogany);
  papBowl.rotation.y = Math.PI / 2;
  papBowl.rotation.z = -0.45;
  const papCushion = new THREE.Mesh(new THREE.SphereGeometry(0.33, 12, 10), sensMats.papasanCushion);
  papCushion.scale.set(0.42, 0.92, 0.96);
  papCushion.rotation.z = -0.45;
  papasanGroup.add(papBase, papBowl, papCushion);
  sensHomestayGroup.add(papasanGroup);

  // ICONIC FLOOR 2 BALCONY SIGNBOARD: Left black "Sen's" + Center-Right white "HOMESTAY" (ZERO phone numbers!)
  const sensLogoTex = createSensLogoSignTexture(THREE, maxAniso);
  const sensLogoMat = new THREE.MeshStandardMaterial({
    map: sensLogoTex,
    emissiveMap: sensLogoTex,
    emissive: new THREE.Color(0xffe6a8),
    emissiveIntensity: 0.40,
    roughness: 0.28,
    metalness: 0.08,
  });

  const homestayTex = createHomestaySignTexture(THREE, maxAniso);
  const homestayMat = new THREE.MeshStandardMaterial({
    map: homestayTex,
    emissiveMap: homestayTex,
    emissive: new THREE.Color(0xeef6ff),
    emissiveIntensity: 0.42,
    roughness: 0.26,
    metalness: 0.08,
  });

  // Left matte-black "Sen's" box (z = +1.76, viewer LEFT)
  const sensSignBox = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.80, 1.30), sensMats.sconceBody);
  sensSignBox.position.set(0.75, 4.58, 1.74);
  sensHomestayGroup.add(sensSignBox);
  const sensSignFaceGeo = new THREE.PlaneGeometry(1.26, 0.76);
  sensSignFaceGeo.rotateY(Math.PI / 2); // Faces +X, u=0 at +Z (viewer LEFT), u=1 at -Z (viewer RIGHT) -> NON-MIRRORED!
  const sensSignFace = new THREE.Mesh(sensSignFaceGeo, sensLogoMat);
  sensSignFace.position.set(0.796, 4.58, 1.74);
  sensHomestayGroup.add(sensSignFace);

  // Center-right illuminated "HOMESTAY" fascia (z = -0.36, viewer CENTER-RIGHT)
  const homestayBox = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.80, 2.84), sensMats.frameDark);
  homestayBox.position.set(0.75, 4.58, -0.36);
  sensHomestayGroup.add(homestayBox);
  const homestayFaceGeo = new THREE.PlaneGeometry(2.80, 0.76);
  homestayFaceGeo.rotateY(Math.PI / 2);
  const homestayFace = new THREE.Mesh(homestayFaceGeo, homestayMat);
  homestayFace.position.set(0.796, 4.58, -0.36);
  sensHomestayGroup.add(homestayFace);

  // --- 5.5 Floor 1 Mottled Granite Piers, Frameless Clear Glass Storefront & Brightly-Lit Lobby Interior ---
  for (const side of [-1, 1]) {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(0.80, 3.20, 0.62), sensMats.granitePier);
    pier.position.set(0.24, 1.60, side * 2.59);
    pier.castShadow = true;
    pier.receiveShadow = true;
    sensHomestayGroup.add(pier);
  }

  // Brightly-lit white lobby floor, interior walls & glowing ceiling (x in [-5.10, 0.00], z in [-2.32, +2.32])
  const lobbyFloor = new THREE.Mesh(new THREE.PlaneGeometry(5.16, 4.72), sensMats.lobbyFloor);
  lobbyFloor.rotation.x = -Math.PI / 2;
  lobbyFloor.position.set(-2.54, 0.026, 0);
  lobbyFloor.receiveShadow = true;
  sensHomestayGroup.add(lobbyFloor);

  const lobbyCeil = new THREE.Mesh(new THREE.PlaneGeometry(5.16, 4.72), sensMats.lobbyCeiling);
  lobbyCeil.rotation.x = Math.PI / 2;
  lobbyCeil.position.set(-2.54, 3.12, 0);
  sensHomestayGroup.add(lobbyCeil);

  // 4 glowing recessed lobby ceiling LED panels
  for (const lx of [-1.15, -3.35]) {
    for (const lz of [-1.05, 1.05]) {
      const led = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 12), sensMats.downlightGlow);
      led.position.set(lx, 3.105, lz);
      sensHomestayGroup.add(led);
    }
  }

  const lobbyBackWall = new THREE.Mesh(new THREE.PlaneGeometry(4.72, 3.14), sensMats.lobbyWall);
  lobbyBackWall.rotation.y = Math.PI / 2;
  lobbyBackWall.position.set(-5.06, 1.58, 0);
  sensHomestayGroup.add(lobbyBackWall);

  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(5.16, 3.14), sensMats.lobbyWall);
    sideWall.rotation.y = side > 0 ? Math.PI : 0;
    sideWall.position.set(-2.54, 1.58, side * 2.30);
    sensHomestayGroup.add(sideWall);
  }

  // Interior back white door with charcoal trim + green botanical framed wall art
  const backDoorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.22, 0.94), sensMats.frameDark);
  backDoorFrame.position.set(-5.01, 1.13, 0.88);
  sensHomestayGroup.add(backDoorFrame);
  const backDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.12, 0.82), sensMats.lobbyWall);
  backDoorPanel.position.set(-5.00, 1.11, 0.88);
  sensHomestayGroup.add(backDoorPanel);
  const wallArtFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.56, 0.44), sensMats.frameDark);
  wallArtFrame.position.set(-5.02, 2.02, -0.14);
  sensHomestayGroup.add(wallArtFrame);
  const wallArtCanvas = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.46, 0.34), sensMats.vineMid);
  wallArtCanvas.position.set(-5.01, 2.02, -0.14);
  sensHomestayGroup.add(wallArtCanvas);

  // Diagonal Warm-Plaster Interior Staircase ascending from Left-Center (+Z) UP toward Right (-Z)!
  const lowerSteps = 10;
  for (let s = 0; s < lowerSteps; s++) {
    const frac = s / (lowerSteps - 1);
    const sz = lerp(0.46, -2.02, frac);
    const sh = 0.19 + s * 0.19;
    const step = new THREE.Mesh(new THREE.BoxGeometry(1.38, sh, 0.30), sensMats.stairBody);
    step.position.set(-3.32, 0.025 + sh * 0.5, sz);
    sensHomestayGroup.add(step);
    const tread = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.032, 0.32), sensMats.mahogany);
    tread.position.set(-3.32, 0.025 + sh + 0.014, sz);
    sensHomestayGroup.add(tread);
  }
  // Upper return flight visible near top of lobby glass!
  for (let u = 0; u < 6; u++) {
    const uz = lerp(-1.85, -0.15, u / 5);
    const uy = 2.04 + u * 0.18;
    const uStep = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.16, 0.34), sensMats.stairBody);
    uStep.position.set(-4.52, uy, uz);
    sensHomestayGroup.add(uStep);
  }

  // Carved dark mahogany stair newel post + diagonal handrail + sleek stainless stair bars
  const newelPost = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.088, 1.12, 10), sensMats.mahogany);
  newelPost.position.set(-2.64, 0.58, 0.62);
  sensHomestayGroup.add(newelPost);
  const newelFinial = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), sensMats.mahogany);
  newelFinial.position.set(-2.64, 1.18, 0.62);
  sensHomestayGroup.add(newelFinial);

  const railLen = 3.25;
  const stairHandrail = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, railLen), sensMats.mahogany);
  stairHandrail.position.set(-2.64, 1.88, -0.76);
  stairHandrail.rotation.x = 0.60; // Ascends smoothly from +Z (low) to -Z (high)!
  sensHomestayGroup.add(stairHandrail);

  for (let b = 0; b < 3; b++) {
    const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, railLen - 0.15), sensMats.chrome);
    railBar.position.set(-2.64, 1.66 - b * 0.18, -0.76);
    railBar.rotation.x = 0.60;
    sensHomestayGroup.add(railBar);
  }

  // 3 Decorative Vietnamese Conical Hats ("nón lá") mounted along stairwell diagonal!
  // Built with flat-tipped CylinderGeometry (topR = 0.018) + woven rim torus -> zero NaN normals!
  const nonLaGeo = new THREE.CylinderGeometry(0.018, 0.27, 0.15, 16, 1, true);
  nonLaGeo.rotateZ(-Math.PI / 2); // Tip points toward +X (toward front glass)
  const nonLaRimGeo = new THREE.TorusGeometry(0.27, 0.014, 6, 18);
  nonLaRimGeo.rotateY(Math.PI / 2);
  const nonLaCoords = [
    [-2.58, 1.18, -0.02],
    [-2.58, 1.62, -0.76],
    [-2.58, 2.02, -1.56],
  ];
  for (const [nx, ny, nz] of nonLaCoords) {
    const hatGroup = new THREE.Group();
    hatGroup.position.set(nx, ny, nz);
    hatGroup.rotation.y = 0.16;
    const hat = new THREE.Mesh(nonLaGeo, sensMats.nonLa);
    const rim = new THREE.Mesh(nonLaRimGeo, sensMats.nonLaRim);
    rim.position.x = -0.072;
    hatGroup.add(hat, rim);
    sensHomestayGroup.add(hatGroup);
  }

  // Carved Dark-Mahogany Grandfather Pendulum Clock ("đồng hồ quả lắc", left rear, z = +1.56)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(-3.82, 0.026, 1.56);
  const ckBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.54), sensMats.mahogany);
  ckBase.position.y = 0.22;
  const ckTrunk = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.02, 0.42), sensMats.mahogany);
  ckTrunk.position.y = 0.95;
  const ckPendulum = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 14), sensMats.brass);
  ckPendulum.rotation.z = Math.PI / 2;
  ckPendulum.position.set(0.185, 0.86, 0);
  const ckHood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.56), sensMats.mahogany);
  ckHood.position.y = 1.72;
  const ckCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.26, 0.16, 8), sensMats.mahogany);
  ckCrown.position.y = 2.08;
  const ckDialGeo = new THREE.PlaneGeometry(0.34, 0.34);
  ckDialGeo.rotateY(Math.PI / 2);
  const ckDialMat = new THREE.MeshStandardMaterial({
    map: createGrandfatherClockFaceTexture(THREE),
    emissive: new THREE.Color(0xfff1d0),
    emissiveIntensity: 0.22,
    roughness: 0.40,
  });
  const ckDial = new THREE.Mesh(ckDialGeo, ckDialMat);
  ckDial.position.set(0.236, 1.72, 0);
  clockGroup.add(ckBase, ckTrunk, ckPendulum, ckHood, ckCrown, ckDial);
  sensHomestayGroup.add(clockGroup);

  // Carved Traditional Wooden Tea Table & 2 Chairs (left foreground, x = -1.82, z = +1.48)
  const teaTable = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.50, 0.52), sensMats.mahogany);
  teaTable.position.set(-1.82, 0.28, 1.38);
  sensHomestayGroup.add(teaTable);
  const teapot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), sensMats.creamTrim);
  teapot.position.set(-1.82, 0.59, 1.38);
  sensHomestayGroup.add(teapot);
  for (const cz of [1.86, 0.88]) {
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.44, 0.46), sensMats.mahogany);
    chairSeat.position.set(-1.82, 0.24, cz);
    const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.48, 0.08), sensMats.mahogany);
    chairBack.position.set(-1.82, 0.66, cz + (cz > 1.38 ? 0.20 : -0.20));
    sensHomestayGroup.add(chairSeat, chairBack);
  }

  // Glazed Ceramic Floor Vase with Pink Lotus Stems (center lobby, x = -2.18, z = -0.32)
  const lotusVase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.14, 0),
        new THREE.Vector2(0.20, 0.18),
        new THREE.Vector2(0.16, 0.38),
        new THREE.Vector2(0.11, 0.46),
        new THREE.Vector2(0.13, 0.48),
      ],
      12
    ),
    sensMats.ceramicVase
  );
  lotusVase.position.set(-2.18, 0.026, -0.32);
  sensHomestayGroup.add(lotusVase);
  for (let f = 0; f < 3; f++) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.36 + f * 0.08, 6), sensMats.vineMid);
    stem.position.set(-2.18 + (f - 1) * 0.05, 0.58 + f * 0.03, -0.32 + (f - 1) * 0.07);
    stem.rotation.x = (f - 1) * 0.22;
    const bloom = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 8), sensMats.pinkLotus);
    bloom.scale.set(0.88, 1.22, 0.88);
    bloom.position.set(-2.18 + (f - 1) * 0.06, 0.78 + f * 0.06, -0.32 + (f - 1) * 0.12);
    sensHomestayGroup.add(stem, bloom);
  }

  // Warm Vertical-Slat Teak Reception Counter (right interior, x = -1.72, z = -1.48)
  const receptionDesk = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.04, 1.38), sensMats.receptionWood);
  receptionDesk.position.set(-1.72, 0.545, -1.48);
  sensHomestayGroup.add(receptionDesk);
  const receptionTop = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 1.44), sensMats.creamTrim);
  receptionTop.position.set(-1.72, 1.09, -1.48);
  sensHomestayGroup.add(receptionTop);

  // Indoor potted plants inside left & right glass edges
  const indoorPlantL = buildCourtyardPalmPlanter(THREE, sensMats, 77601);
  indoorPlantL.scale.setScalar(0.78);
  indoorPlantL.position.set(-1.12, 0.026, 2.02);
  sensHomestayGroup.add(indoorPlantL);
  const indoorPlantR = buildCourtyardPalmPlanter(THREE, sensMats, 77602);
  indoorPlantR.scale.setScalar(0.66);
  indoorPlantR.position.set(-2.08, 0.026, -2.04);
  sensHomestayGroup.add(indoorPlantR);

  // Crystal-Clear Frameless Glass Storefront (x = +0.02, z in [-2.28, +2.28], y = 0.02..3.14)
  const f1GlassGeo = new THREE.PlaneGeometry(4.56, 3.12);
  f1GlassGeo.rotateY(Math.PI / 2);
  const f1Glass = new THREE.Mesh(f1GlassGeo, sensMats.clearGlass);
  f1Glass.position.set(0.02, 1.58, 0);
  sensHomestayGroup.add(f1Glass);

  // Subtle vertical frameless glass panel seams + chrome patch fittings + twin vertical stainless pull handles!
  for (const sz of [-1.14, 0.0, 1.14]) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.016, 3.12, 0.016), sensMats.chrome);
    seam.position.set(0.025, 1.58, sz);
    sensHomestayGroup.add(seam);
  }
  for (const hz of [-1.14, 1.14]) {
    for (const hy of [0.12, 3.04]) {
      const clampPatch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.10, 0.16), sensMats.sconceBody);
      clampPatch.position.set(0.03, hy, hz);
      sensHomestayGroup.add(clampPatch);
    }
  }
  for (const dz of [-0.11, 0.11]) {
    const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.68, 10), sensMats.chrome);
    handleBar.position.set(0.085, 1.18, dz);
    sensHomestayGroup.add(handleBar);
    for (const sy of [0.92, 1.44]) {
      const standoff = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.07, 8), sensMats.chrome);
      standoff.rotation.z = Math.PI / 2;
      standoff.position.set(0.05, sy, dz);
      sensHomestayGroup.add(standoff);
    }
  }

  // --- 5.6 Front Cream Tiled Courtyard, Sidewalk Apron, Low Flanking Walls, Planters & Signature Wooden Lamp Post ---
  // Bright warm cream porcelain tiled courtyard (x in [-0.08, +4.48], z in [-3.22, +3.22], y = +0.014)
  const courtyardTilePad = new THREE.Mesh(new THREE.PlaneGeometry(4.56, 6.44), sensMats.courtyardTile);
  courtyardTilePad.rotation.x = -Math.PI / 2;
  courtyardTilePad.position.set(2.20, 0.014, 0);
  courtyardTilePad.receiveShadow = true;
  sensHomestayGroup.add(courtyardTilePad);

  // Interlocking brick sidewalk apron connecting smoothly to road asphalt (x in [+4.46, +6.52], y = +0.010)
  const sidewalkApronPad = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 7.80), sensMats.sidewalkApron);
  sidewalkApronPad.rotation.x = -Math.PI / 2;
  sidewalkApronPad.position.set(5.50, 0.010, 0);
  sidewalkApronPad.receiveShadow = true;
  sensHomestayGroup.add(sidewalkApronPad);

  // Left (+Z) & Right (-Z) low pale-yellow flanking courtyard walls (x in [+0.14, +3.44], y = 0..1.66)
  for (const side of [-1, 1]) {
    const sideWall = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.64, 0.24), sensMats.paleWall);
    sideWall.position.set(1.78, 0.82, side * 3.16);
    sideWall.castShadow = true;
    sideWall.receiveShadow = true;
    sensHomestayGroup.add(sideWall);

    const wallCap = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.07, 0.30), sensMats.creamTrim);
    wallCap.position.set(1.78, 1.665, side * 3.16);
    sensHomestayGroup.add(wallCap);
  }

  // Left Entrance River-Stone Planter & Lush Symmetrical Tropical Cycad Palm ("cây vạn tuế", x = +1.28, z = +2.64)
  const leftPlanter = new THREE.Group();
  leftPlanter.position.set(1.28, 0.014, 2.64);
  const stoneBed = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.50, 0.24, 12), sensMats.soil);
  stoneBed.position.y = 0.12;
  leftPlanter.add(stoneBed);
  const stRand = mulberry32(77701);
  for (let r = 0; r < 12; r++) {
    const a = (r / 12) * Math.PI * 2;
    const cobble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11 + stRand() * 0.03, 0), sensMats.riverStone);
    cobble.position.set(Math.cos(a) * 0.44, 0.11 + (r % 2) * 0.07, Math.sin(a) * 0.44);
    cobble.scale.set(1.1, 0.82, 1.1);
    leftPlanter.add(cobble);
  }
  const cycadTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.34, 10), sensMats.rusticPost);
  cycadTrunk.position.y = 0.36;
  leftPlanter.add(cycadTrunk);
  // Full 360-degree rosette of 14 graceful arching spiky cycad palm fronds!
  const cycadFrondShape = new THREE.Shape();
  cycadFrondShape.moveTo(0, 0);
  cycadFrondShape.quadraticCurveTo(0.15, 0.36, 0.02, 0.92);
  cycadFrondShape.quadraticCurveTo(-0.14, 0.36, 0, 0);
  const cycadFrondGeo = new THREE.ShapeGeometry(cycadFrondShape, 6);
  for (let f = 0; f < 14; f++) {
    const tier = f < 8 ? 0 : 1;
    const pivot = new THREE.Group();
    pivot.rotation.order = 'YXZ';
    pivot.position.set(0, 0.48 + tier * 0.07, 0);
    pivot.rotation.y = (f / (tier === 0 ? 8 : 6)) * Math.PI * 2 + tier * 0.4;
    pivot.rotation.x = tier === 0 ? 0.85 : 0.45;
    const frond = new THREE.Mesh(cycadFrondGeo, f % 2 === 0 ? sensMats.palmLight : sensMats.palmDark);
    const fsc = tier === 0 ? 0.96 : 0.78;
    frond.scale.set(fsc, fsc, fsc);
    pivot.add(frond);
    leftPlanter.add(pivot);
  }
  const leftUplight = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), sensMats.lanternGlow);
  leftUplight.position.set(0.32, 0.28, -0.18);
  leftPlanter.add(leftUplight);
  sensHomestayGroup.add(leftPlanter);

  // Right Entrance Tall Bronze-Terracotta Urn & Delicate Illuminated Golden-Green Ficus Tree (x = +1.18, z = -2.50)
  const rightUrnGroup = new THREE.Group();
  rightUrnGroup.position.set(1.18, 0.014, -2.50);
  const urnMesh = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.29, 0.26),
        new THREE.Vector2(0.31, 0.56),
        new THREE.Vector2(0.24, 0.72),
        new THREE.Vector2(0.28, 0.76),
      ],
      14
    ),
    sensMats.urnBronze
  );
  urnMesh.castShadow = true;
  rightUrnGroup.add(urnMesh);
  // Slender multi-stem ornamental ficus branches
  for (let b = 0; b < 3; b++) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.038, 1.18, 8), sensMats.rusticPost);
    branch.position.set((b - 1) * 0.04, 1.18, (b - 1) * 0.05);
    branch.rotation.set((b - 1) * 0.14, 0, (1 - b) * 0.10);
    rightUrnGroup.add(branch);
  }
  const fRand = mulberry32(77709);
  for (let c = 0; c < 22; c++) {
    const a = (c / 22) * Math.PI * 2 + fRand() * 0.5;
    const fy = 1.15 + (c / 22) * 1.05 + (fRand() - 0.5) * 0.14;
    const rad = (0.14 + fRand() * 0.24) * (1.15 - (fy - 1.15) * 0.45);
    const crownBlob = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.11 + fRand() * 0.06, 0),
      c % 3 === 0 ? sensMats.vineMid : sensMats.ficusGold
    );
    crownBlob.position.set(Math.cos(a) * rad, fy, Math.sin(a) * rad);
    crownBlob.scale.set(1.0, 0.85 + fRand() * 0.3, 1.0);
    crownBlob.castShadow = true;
    rightUrnGroup.add(crownBlob);
  }
  const rightUplight = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), sensMats.lanternGlow);
  rightUplight.position.set(0.24, 0.78, 0.16);
  rightUrnGroup.add(rightUplight);
  sensHomestayGroup.add(rightUrnGroup);

  // SIGNATURE FRONT-LEFT RUSTIC WOODEN LAMP POST ("cột đèn gỗ", x = +3.55, z = +3.24 -> viewer's FRONT-LEFT!)
  const woodLampPost = new THREE.Group();
  woodLampPost.position.set(3.55, 0, 3.24);
  sensHomestayGroup.add(woodLampPost);

  const postFooting = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.32), sensMats.riverStone);
  postFooting.position.y = 0.08;
  const postTimber = new THREE.Mesh(new THREE.BoxGeometry(0.21, 3.02, 0.21), sensMats.rusticPost);
  postTimber.position.y = 1.51;
  postTimber.castShadow = true;
  postTimber.receiveShadow = true;
  // Horizontal rustic bracket arm extending inward (-Z) over driveway entrance
  const postArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1.18), sensMats.rusticPost);
  postArm.position.set(0, 2.74, -0.46);
  postArm.castShadow = true;
  // Clean 45-degree timber knee brace joining post (z=0, y=2.24) flush to horizontal arm (z=-0.50, y=2.74)
  const postBrace = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.085, 0.66), sensMats.rusticPost);
  postBrace.position.set(0, 2.49, -0.25);
  postBrace.rotation.x = Math.PI / 4;
  woodLampPost.add(postFooting, postTimber, postArm, postBrace);

  // Glowing Warm Rectangular Lantern Box mounted at top of wooden post + soft golden halo!
  const lanternBoxCore = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.56, 0.38), sensMats.lanternGlow);
  lanternBoxCore.position.set(0.04, 2.52, 0.08);
  const lanternTopCap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.46), sensMats.rusticPost);
  lanternTopCap.position.set(0.04, 2.83, 0.08);
  const lanternBotCap = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.05, 0.44), sensMats.rusticPost);
  lanternBotCap.position.set(0.04, 2.22, 0.08);
  const lanternHaloGeo = new THREE.PlaneGeometry(1.75, 1.75);
  lanternHaloGeo.rotateY(Math.PI / 2);
  const lanternHaloMesh = new THREE.Mesh(lanternHaloGeo, sensMats.lanternHalo);
  lanternHaloMesh.position.set(0.28, 2.52, 0.08);
  woodLampPost.add(lanternBoxCore, lanternTopCap, lanternBotCap, lanternHaloMesh);

  // Hanging Vintage Metal Dome Porch Lamp dangling from inner arm tip (z = -0.94)
  const hangingLampGroup = new THREE.Group();
  hangingLampGroup.position.set(0, 2.68, -0.92);
  const hCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.26, 6), sensMats.lampShade);
  hCord.position.y = -0.13;
  const hShade = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.03, 0.14),
        new THREE.Vector2(0.08, 0.11),
        new THREE.Vector2(0.19, 0.0),
        new THREE.Vector2(0.21, -0.02),
      ],
      14
    ),
    sensMats.lampShade
  );
  hShade.position.y = -0.34;
  const hBulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), sensMats.lanternGlow);
  hBulb.position.y = -0.35;
  const hBulbHaloGeo = new THREE.PlaneGeometry(0.92, 0.92);
  hBulbHaloGeo.rotateY(Math.PI / 2);
  const hBulbHalo = new THREE.Mesh(hBulbHaloGeo, sensMats.lanternHalo);
  hBulbHalo.position.set(0.12, -0.36, 0);
  hangingLampGroup.add(hCord, hShade, hBulb, hBulbHalo);
  woodLampPost.add(hangingLampGroup);

  // Small lush shrub beside wooden lamp post base
  const postShrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), sensMats.vineMid);
  postShrub.position.set(3.62, 0.26, 3.74);
  postShrub.scale.set(1.1, 0.9, 1.0);
  sensHomestayGroup.add(postShrub);

  // Lush Deep-Emerald Cao Bằng Garden Trees flanking LEFT (+Z) & clean distant greenery RIGHT (-Z)
  // (Kept cleanly below y = 7.5m so sky above the 11.5m roofline stays 100% crisp & open!)
  const gardenRand = mulberry32(77889);
  const flankTrees = [
    [-0.4, 4.9, 1.18],
    [1.8, 5.4, 0.96],
    [-2.8, 5.6, 1.32],
    [3.4, 6.2, 0.88],
    [-2.6, -5.6, 0.95],
  ];
  for (const [tx, tz, tsc] of flankTrees) {
    const cluster = buildCaoBangFoliageCluster(THREE, villageMats, gardenRand, true);
    cluster.position.set(tx, 0, tz);
    cluster.scale.setScalar(tsc);
    sensHomestayGroup.add(cluster);
  }

  // Keep 2 permanent warm PointLights directly in always-visible slopeGroup (intensity-only toggle -> 0 shader stall!):
  //   gateLights[0]: cozy warm Floor 1 interior lobby light (balanced depth & zero white blowout!)
  //   gateLights[1]: warm amber glow from front-left wooden lamp post (zero courtyard glare hotspot!)
  const gateLights = [];
  const lobbyPointLight = new THREE.PointLight(0xffe6bd, 0, 14, 1.75);
  lobbyPointLight.position.set(4, 2.55, 0);
  lobbyPointLight.userData = { localX: -1.85, localY: 2.55, localZ: 0.0, weight: 0.78 };
  slopeGroup.add(lobbyPointLight);
  gateLights.push(lobbyPointLight);

  const postPointLight = new THREE.PointLight(0xffa43c, 0, 13, 1.85);
  postPointLight.position.set(8, 2.55, 3.0);
  postPointLight.userData = { localX: 3.55, localY: 2.55, localZ: 3.05, weight: 0.85 };
  slopeGroup.add(postPointLight);
  gateLights.push(postPointLight);

  function applyHomestayLights(level) {
    const lv = clamp(Number(level) || 0, 0, 1);
    sensLogoMat.emissiveIntensity = lerp(0.16, 0.82, lv);
    homestayMat.emissiveIntensity = lerp(0.14, 0.78, lv);
    sensMats.lobbyCeiling.emissiveIntensity = lerp(0.06, 0.34, lv);
    sensMats.lobbyWall.emissiveIntensity = lerp(0.02, 0.14, lv);
    sensMats.lobbyFloor.emissiveIntensity = lerp(0.01, 0.09, lv);
    sensMats.downlightGlow.emissiveIntensity = lerp(0.10, 1.35, lv);
    sensMats.sconceCone.opacity = lerp(0.0, 0.72, smoothstep(0.22, 0.95, lv));
    sensMats.curtainWhite.emissiveIntensity = lerp(0.01, 0.22, lv);
    sensMats.curtainGold.emissiveIntensity = lerp(0.01, 0.20, lv);
    sensMats.lanternGlow.emissiveIntensity = lerp(0.04, 1.35, lv);
    sensMats.lanternHalo.opacity = lerp(0.0, 0.42, smoothstep(0.25, 0.95, lv));
    sensMats.ficusGold.emissiveIntensity = lerp(0.01, 0.16, lv);
    sensMats.nonLa.emissiveIntensity = lerp(0.02, 0.12, lv);
  }

  // ---------- SETPIECE 6: CAO BẰNG VILLAGE ROADSIDE + SUNNY RIGHT-SIDE DOG YARD (Tip 4 Animals & Tip 9 ①) ----------
  // Wide open sunlit front yard on RIGHT (+Z) side: x in [+2.2, +14.8], z in [+3.55, +9.60] (y = 0.012)
  // completely flat & unobstructed for the golden dog playing with its bouncing ball before running onto asphalt!
  const villageSetpieceGroup = new THREE.Group();
  villageSetpieceGroup.name = 'setpieceVillageRoadside';
  villageSetpieceGroup.visible = false;
  slopeGroup.add(villageSetpieceGroup);

  const vSetRand = mulberry32(33311);
  const bambooFenceMat = new THREE.MeshStandardMaterial({ color: 0x8b7548, roughness: 0.86 });
  const bambooGatePostMat = new THREE.MeshStandardMaterial({ color: 0x6f5834, roughness: 0.88 });
  const grassTuftMat = new THREE.MeshStandardMaterial({ color: 0x4f8438, roughness: 0.84, flatShading: true });
  const yardEarthMat = new THREE.MeshStandardMaterial({
    map: createVillageYardTexture(THREE, maxAniso),
    roughness: 0.90,
    metalness: 0.02,
    transparent: true,
    depthWrite: false,
  });
  const villageCurveItems = [];

  // Open sunlit packed-earth rural home front yard (13.6m x 6.4m, softly feathered perimeter, centered at roadX = +8.5, roadZ = +6.55)
  const villageYardPad = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 6.4), yardEarthMat);
  villageYardPad.rotation.x = -Math.PI / 2;
  villageYardPad.receiveShadow = true;
  villageSetpieceGroup.add(villageYardPad);
  villageCurveItems.push({ obj: villageYardPad, roadX: 8.5, roadZ: ROAD_HALF_W + 3.35, y: 0.012, yawBias: 0 });

  // Rustic split-bamboo rural fence BEFORE yard (-12.5..+2.2) & AFTER yard (+14.8..+28.0) — WIDE OPEN gateway in between!
  const fenceRuns = [
    { startX: -12.5, count: 7, step: 2.1 }, // ends at +2.2 (left gatepost)
    { startX: 14.8, count: 6, step: 2.1 },  // starts at +14.8 (right gatepost)
  ];
  for (const run of fenceRuns) {
    for (let i = 0; i <= run.count; i++) {
      const fx = run.startX + i * run.step;
      const isGatePost =
        (run.startX < 0 && i === run.count) ||
        (run.startX > 0 && i === 0);
      const seg = new THREE.Group();
      const postH = isGatePost ? 1.32 : 1.05;
      const postR = isGatePost ? 0.072 : 0.048;
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(postR * 0.9, postR, postH, 7),
        isGatePost ? bambooGatePostMat : bambooFenceMat
      );
      post.position.set(0, postH * 0.5, 0);
      post.rotation.z = isGatePost ? 0 : (vSetRand() - 0.5) * 0.07;
      post.castShadow = true;
      seg.add(post);

      if (i < run.count) {
        for (const ry of [0.36, 0.78]) {
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.030, run.step + 0.08, 6), bambooFenceMat);
          rail.rotation.z = Math.PI / 2;
          rail.position.set(run.step * 0.5, ry, -0.02);
          seg.add(rail);
        }
      }
      villageSetpieceGroup.add(seg);
      villageCurveItems.push({ obj: seg, roadX: fx, roadZ: ROAD_HALF_W + 2.2, y: 0, yawBias: 0 });
    }
  }

  // Short bamboo side-wing fences framing left (x=+2.2) and right (x=+14.8) edges of the sunny yard
  for (const wx of [2.2, 14.8]) {
    const wing = new THREE.Group();
    for (const wz of [1.8, 3.6]) {
      const wp = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.052, 1.02, 6), bambooFenceMat);
      wp.position.set(0, 0.51, wz);
      wp.castShadow = true;
      wing.add(wp);
    }
    for (const ry of [0.36, 0.76]) {
      const wr = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 3.7, 6), bambooFenceMat);
      wr.rotation.x = Math.PI / 2;
      wr.position.set(0, ry, 1.85);
      wing.add(wr);
    }
    villageSetpieceGroup.add(wing);
    villageCurveItems.push({ obj: wing, roadX: wx, roadZ: ROAD_HALF_W + 2.2, y: 0, yawBias: 0 });
  }

  // Lush roadside grass tufts strictly OUTSIDE the open dog-yard gateway (keeps x = +2.0..+15.0 100% clear!)
  for (let i = 0; i < 20; i++) {
    const gx = i < 10 ? -11.5 + i * 1.32 + (vSetRand() - 0.5) * 0.35 : 15.6 + (i - 10) * 1.25 + (vSetRand() - 0.5) * 0.35;
    const gz = ROAD_HALF_W + 0.55 + vSetRand() * 1.35;
    const tuft = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24 + vSetRand() * 0.14, 0), grassTuftMat);
    tuft.scale.set(1.25, 0.55, 1.15);
    villageSetpieceGroup.add(tuft);
    villageCurveItems.push({ obj: tuft, roadX: gx, roadZ: gz, y: 0.10, yawBias: vSetRand() * Math.PI });
  }

  // Hero Cao Bằng wooden Tày stilt home directly behind the sunny front yard (x = +9.0, z = +11.6)
  const roadsideTayHouse = buildTayStiltHouse(THREE, villageMats, vSetRand);
  roadsideTayHouse.scale.setScalar(1.06);
  // Warm wooden entrance ladder steps & terracotta water jar tucked cleanly beside the stilt porch (z ~ 9.6)
  const stepLadder = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.10, 1.55), villageMats.timber);
  stepLadder.position.set(0.0, 0.70, 1.65);
  stepLadder.rotation.x = 0.62;
  roadsideTayHouse.add(stepLadder);
  const waterJar = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.32, 0.35),
    new THREE.Vector2(0.24, 0.66),
    new THREE.Vector2(0.27, 0.72),
  ], 10), terracottaPotMat);
  waterJar.position.set(1.45, 0, 1.48);
  waterJar.castShadow = true;
  roadsideTayHouse.add(waterJar);
  villageSetpieceGroup.add(roadsideTayHouse);
  villageCurveItems.push({ obj: roadsideTayHouse, roadX: 9.0, roadZ: ROAD_HALF_W + 7.2, y: 0, yawBias: Math.PI });

  // Second Tày stilt house further down the village lane (reinforces "Slow down near houses!")
  const secondTayHouse = buildTayStiltHouse(THREE, villageMats, vSetRand);
  secondTayHouse.scale.setScalar(0.90);
  villageSetpieceGroup.add(secondTayHouse);
  villageCurveItems.push({ obj: secondTayHouse, roadX: 21.0, roadZ: ROAD_HALF_W + 7.4, y: 0, yawBias: Math.PI - 0.15 });

  // Lush tropical trees & bamboo framing cleanly OUTSIDE the sunny play yard!
  const roadsideTreesNear = buildCaoBangFoliageCluster(THREE, villageMats, vSetRand, true);
  villageSetpieceGroup.add(roadsideTreesNear);
  villageCurveItems.push({ obj: roadsideTreesNear, roadX: -0.6, roadZ: ROAD_HALF_W + 5.8, y: 0, yawBias: 0.4 });

  const roadsideTreesFar = buildCaoBangFoliageCluster(THREE, villageMats, vSetRand, true);
  villageSetpieceGroup.add(roadsideTreesFar);
  villageCurveItems.push({ obj: roadsideTreesFar, roadX: 16.4, roadZ: ROAD_HALF_W + 6.0, y: 0, yawBias: 1.8 });

  // ---------- SETPIECE 7 (V4): STEEP DOWNHILL GRADE CUES (Tip 2 — Plumb-Vertical 10% Signs & Decel Stripes) ----------
  const downhillCuesGroup = new THREE.Group();
  downhillCuesGroup.name = 'setpieceDownhillCues';
  downhillCuesGroup.visible = false;
  slopeGroup.add(downhillCuesGroup);

  const dhSignTex = createSteepDownhillSignTexture(THREE, maxAniso);
  const dhSignFaceMat = new THREE.MeshStandardMaterial({
    map: dhSignTex,
    emissiveMap: dhSignTex,
    emissive: new THREE.Color(0xfff0b8),
    emissiveIntensity: 0.16,
    roughness: 0.32,
    transparent: true,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
  });

  const DOWNHILL_SIGN_SPAN = 72;
  const downhillSigns = [];
  for (let i = 0; i < 3; i++) {
    const sg = new THREE.Group();
    sg.rotation.order = 'ZYX'; // Counter-tilts around slopeGroup Z to stand 100% plumb vertical!
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 2.35, 10), signPoleMat);
    pole.position.set(0.062, 1.175, 0);
    pole.castShadow = true;
    sg.add(pole);
    for (let b = 0; b < 3; b++) {
      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.046, 0.048, 0.16, 10),
        b % 2 === 0 ? postRedMat : postWhiteMat
      );
      band.position.set(0.062, 0.24 + b * 0.18, 0);
      sg.add(band);
    }
    const faceGeo = new THREE.PlaneGeometry(1.12, 1.12);
    faceGeo.rotateY(-Math.PI / 2);
    const face = new THREE.Mesh(faceGeo, dhSignFaceMat);
    face.position.set(0, 2.15, 0);
    sg.add(face);
    downhillCuesGroup.add(sg);
    downhillSigns.push({ group: sg, baseX: 10.0 + i * (DOWNHILL_SIGN_SPAN / 3) });
  }

  // Painted white transverse steep-descent slow-down rumble bars across RIGHT lane
  const rumbleBarMat = new THREE.MeshStandardMaterial({ color: 0xf4f6fa, roughness: 0.55 });
  const downhillRumbleBars = [];
  for (let i = 0; i < 6; i++) {
    const barGroup = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 2.55), rumbleBarMat);
      bar.rotation.x = -Math.PI / 2;
      bar.position.set(k * 0.72, 0.011, 0);
      barGroup.add(bar);
    }
    downhillCuesGroup.add(barGroup);
    downhillRumbleBars.push({ group: barGroup, baseX: 4.0 + i * 12.0 });
  }

  // ---------- SETPIECE 8 (V4): JAGGED DARK NIGHT POTHOLE ("Ổ GÀ", Tip 8 💥1) ----------
  const potholeGroup = new THREE.Group();
  potholeGroup.name = 'setpiecePothole';
  potholeGroup.visible = false;
  slopeGroup.add(potholeGroup);

  const potholeTex = createPotholeTexture(THREE, maxAniso);
  const potholeDecalMat = new THREE.MeshStandardMaterial({
    map: potholeTex,
    roughness: 0.74,
    metalness: 0.06,
    transparent: true,
    depthWrite: false,
  });
  const potholeDecal = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.62), potholeDecalMat);
  potholeDecal.rotation.x = -Math.PI / 2;
  potholeDecal.position.set(0, 0.015, 0);
  potholeDecal.receiveShadow = true;
  potholeGroup.add(potholeDecal);

  // Dark murky rainwater puddle deep inside crater catching subtle cold headlight glint
  const potholeWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x05070a,
    roughness: 0.14,
    metalness: 0.22,
    clearcoat: 0.75,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const potholeWater = new THREE.Mesh(new THREE.CircleGeometry(0.56, 16), potholeWaterMat);
  potholeWater.rotation.x = -Math.PI / 2;
  potholeWater.scale.set(1.25, 0.88, 1);
  potholeWater.position.set(0.04, 0.018, -0.02);
  potholeGroup.add(potholeWater);

  // 14 subtle dark jagged 3D broken asphalt rim chunks hugging the crater lip (never blown-out white!)
  const phRand = mulberry32(81818);
  const phRimChunkMat = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.88, flatShading: true });
  const phGravelMat = new THREE.MeshStandardMaterial({ color: 0x444b54, roughness: 0.86, flatShading: true });
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2 + (phRand() - 0.5) * 0.25;
    const distR = 0.50 + phRand() * 0.18;
    const r = 0.038 + phRand() * 0.036;
    const chunk = new THREE.Mesh(
      createJaggedBoulderGeometry(THREE, r, 8200 + i * 17),
      i % 2 === 0 ? phRimChunkMat : phGravelMat
    );
    chunk.position.set(Math.cos(ang) * distR * 1.18, r * 0.18, Math.sin(ang) * distR * 0.90);
    chunk.scale.set(1.35, 0.28, 1.10);
    chunk.rotation.set(phRand() * 0.2, phRand() * Math.PI * 2, phRand() * 0.2);
    chunk.receiveShadow = true;
    potholeGroup.add(chunk);
  }

  // ==================== 5. MOOD & DETERMINISTIC STATE UPDATE API ====================

  let currentMood = 'morning';
  let currentWetness = 0.0;
  let currentCurve = 0.0;
  let activeLanternLight = 0.0;
  let activeDefaultHeadlight = 0.0;
  let activeDefaultHomestayLights = 0.16;

  function setMood(mood = 'morning', rainWetness = undefined, moodTo = null, moodBlend = 0) {
    const normMood = (m) => (m === 'late-afternoon' || m === 'lateAfternoon' ? 'afternoon' : m);
    const mA = normMood(mood);
    const mB = normMood(moodTo);
    const keyA = MOOD_PRESETS[mA] ? mA : 'morning';
    const keyB = mB && MOOD_PRESETS[mB] ? mB : keyA;
    const blend = keyB !== keyA ? clamp(Number(moodBlend) || 0, 0, 1) : 0;
    const pA = MOOD_PRESETS[keyA];
    const pB = MOOD_PRESETS[keyB];
    currentMood = blend > 0.5 ? keyB : keyA;

    const defaultWet = lerp(pA.defaultWetness, pB.defaultWetness, blend);
    const wet = rainWetness !== undefined && rainWetness !== null
      ? clamp(Number(rainWetness), 0, 1)
      : defaultWet;
    currentWetness = wet;

    // Smooth ShaderMaterial sky crossfade (supports Tip 1 time-lapse sunset!)
    skyMat.uniforms.uTexA.value = moodSkyTextures[keyA];
    skyMat.uniforms.uTexB.value = moodSkyTextures[keyB];
    skyMat.uniforms.uMix.value = blend;

    scene.background.copy(pA.bg).lerp(pB.bg, blend);
    scene.fog.color.copy(pA.fogColor).lerp(pB.fogColor, blend);
    const baseNear = lerp(pA.fogNear, pB.fogNear, blend);
    const baseFar = lerp(pA.fogFar, pB.fogFar, blend);
    scene.fog.near = lerp(baseNear, 14, wet * (currentMood === 'rain' ? 0 : 0.45));
    scene.fog.far = lerp(baseFar, 84, wet * (currentMood === 'rain' ? 0 : 0.45));
    scene.environment = moodSkyTextures[currentMood];
    scene.environmentIntensity =
      lerp(pA.envIntensity, pB.envIntensity, blend) + wet * (currentMood === 'night' ? 0.08 : 0.22);

    if (renderer) {
      renderer.toneMappingExposure = lerp(pA.exposure, pB.exposure, blend);
    }

    // Directional & hemisphere lighting (smoothly interpolated for time-lapse!)
    hemiLight.color.copy(pA.hemiSky).lerp(pB.hemiSky, blend);
    hemiLight.groundColor.copy(pA.hemiGround).lerp(pB.hemiGround, blend);
    hemiLight.intensity = lerp(pA.hemiIntensity, pB.hemiIntensity, blend);

    sunLight.color.copy(pA.sunColor).lerp(pB.sunColor, blend);
    sunLight.intensity = lerp(pA.sunIntensity, pB.sunIntensity, blend);
    sunLight.position.set(
      lerp(pA.sunPos[0], pB.sunPos[0], blend),
      lerp(pA.sunPos[1], pB.sunPos[1], blend),
      lerp(pA.sunPos[2], pB.sunPos[2], blend)
    );

    rimLight.color.copy(pA.rimColor).lerp(pB.rimColor, blend);
    rimLight.intensity = lerp(pA.rimIntensity, pB.rimIntensity, blend);

    fillLight.color.copy(pA.fillColor).lerp(pB.fillColor, blend);
    fillLight.intensity = lerp(pA.fillIntensity, pB.fillIntensity, blend);

    // Karst depth atmospheric tinting + inner cliff matching
    karstMats[0].color.copy(pA.karstTintNear).lerp(pB.karstTintNear, blend);
    karstMats[1].color.copy(pA.karstTintMid).lerp(pB.karstTintMid, blend);
    karstMats[2].color.copy(pA.karstTintFar).lerp(pB.karstTintFar, blend);
    cliffMat.color.copy(karstMats[0].color);

    // Valley mist ribbons
    mistMat.color.copy(pA.mistColor).lerp(pB.mistColor, blend);
    mistMat.opacity = lerp(pA.mistOpacity, pB.mistOpacity, blend);

    // Glossy wet mirror-sheen asphalt response (roughness 0.14 in rain!)
    const dryShadeA = keyA === 'night' ? 0.58 : keyA === 'sunset' ? 0.90 : 1.0;
    const dryShadeB = keyB === 'night' ? 0.58 : keyB === 'sunset' ? 0.90 : 1.0;
    const dryShade = lerp(dryShadeA, dryShadeB, blend);
    const wetShade = lerp(dryShade, 0.54, wet);
    roadMat.color.setRGB(wetShade * (1 - wet * 0.04), wetShade, wetShade * (1 + wet * 0.08));
    roadMat.roughness = lerp(0.70, 0.14, wet);
    roadMat.metalness = lerp(0.06, 0.30, wet);
    roadMat.clearcoat = lerp(0.001, 1.0, wet);
    roadMat.clearcoatRoughness = lerp(0.90, 0.07, wet);

    // Valley house windows & default 3-story Sen's Homestay lighting mood response
    villageMats.windowGlow.emissiveIntensity = lerp(pA.windowGlow, pB.windowGlow, blend);
    const defaultHouseLitA = keyA === 'night' ? 1.0 : keyA === 'sunset' ? 1.0 : keyA === 'rain' ? 0.65 : keyA === 'afternoon' ? 0.45 : 0.16;
    const defaultHouseLitB = keyB === 'night' ? 1.0 : keyB === 'sunset' ? 1.0 : keyB === 'rain' ? 0.65 : keyB === 'afternoon' ? 0.45 : 0.16;
    activeDefaultHomestayLights = lerp(defaultHouseLitA, defaultHouseLitB, blend);
    applyHomestayLights(activeDefaultHomestayLights);
    activeLanternLight = lerp(pA.lanternLight, pB.lanternLight, blend);
    activeDefaultHeadlight = lerp(pA.defaultHeadlight, pB.defaultHeadlight, blend);
    for (let i = 0; i < gateLights.length; i++) {
      gateLights[i].intensity = sensHomestayGroup.visible ? activeLanternLight : 0;
    }
  }

  const SETPIECE_ALIASES = {
    'dirt-shortcut': 'mudShortcut',
    'dirtShortcut': 'mudShortcut',
    'mud-shortcut': 'mudShortcut',
    'mudShortcut': 'mudShortcut',
    'gas-station': 'gasStation',
    'gasStation': 'gasStation',
    'r420-sign': 'r420Sign',
    'r420Sign': 'r420Sign',
    'checkpoint': 'checkpoint',
    'sens-house-day': 'sensHouseDay',
    'sensHouseDay': 'sensHouseDay',
    'sens-house-lit': 'sensHouseLit',
    'sensHouseLit': 'sensHouseLit',
    'sens-house': 'sensHomestay',
    'sensHouse': 'sensHomestay',
    'sens-homestay': 'sensHomestay',
    'sensHomestay': 'sensHomestay',
    'homestay-gate': 'sensHomestay',
    'homestayGate': 'sensHomestay',
    'hotel-gate': 'sensHomestay',
    'hotelGate': 'sensHomestay',
    'village': 'village',
    'blind-bend': 'blindBend',
    'blindBend': 'blindBend',
    'downhill': 'downhill',
    'pothole': 'pothole',
  };

  function hasSetpiece(setpiece, canonicalName) {
    if (!setpiece || setpiece === 'none') return false;
    if (Array.isArray(setpiece)) {
      return setpiece.some((item) => (SETPIECE_ALIASES[item] || item) === canonicalName);
    }
    return (SETPIECE_ALIASES[setpiece] || setpiece) === canonicalName;
  }

  function setState({
    t = 0,
    distance = 0,
    slopeDeg = 0,
    curveAmount = 0,
    doubleYellow = null,
    mood = 'morning',
    moodTo = null,
    moodBlend = 0,
    wetness = undefined,
    bikeLaneZ = undefined,
    headlightBeam = undefined,
    headlightRange = 1.0,
    setpiece = 'none',
    shutterClosed = 0,
    shortcutOffset = 0,
    gasStationOffset = 6,
    signOffset = null,
    checkpointOffset = 5,
    gateOffset = -3.4,
    gateZ = 0,
    gateYaw = 0,
    homestayLights = null,
    villageOffset = 0,
    potholeOffset = null,
    potholeZ = undefined,
  } = {}) {
    const safeT = Number(t) || 0;
    const safeDist = Number(distance) || 0;
    const safeSlope = clamp(Number(slopeDeg) || 0, -22, 18);
    const slopeRad = THREE.MathUtils.degToRad(safeSlope);
    const rawCurve = Number(curveAmount) || 0;
    const safeCurve = clamp(
      Math.abs(rawCurve) < 1e-4 && hasSetpiece(setpiece, 'blindBend') ? 0.85 : rawCurve,
      -1.5,
      1.5
    );
    currentCurve = safeCurve;

    // 1. Pitchable slopeGroup (-22° downhill to +18° uphill) keeping bike wheels flush at y = 0
    slopeGroup.rotation.z = slopeRad;
    // On steep downhill grades, lift distant karst horizon subtly so the road visibly plunges into the valley below!
    valleyBackdropGroup.position.y = safeSlope < -4 ? lerp(0, 4.2, smoothstep(-4, -18, safeSlope)) : 0;
    if (bikeLaneZ !== undefined && bikeLaneZ !== null) {
      bikeMount.position.z = Number(bikeLaneZ);
    }

    // 2. Curved / Straight road mesh + double-yellow no-overtaking centerline on bends
    applyRoadCurve(safeCurve);
    const useDoubleYellow = doubleYellow !== null && doubleYellow !== undefined
      ? Boolean(doubleYellow)
      : Math.abs(safeCurve) > 0.22;
    const desiredMap = useDoubleYellow ? doubleMap : dashedMap;
    if (roadMat.map !== desiredMap) {
      roadMat.map = desiredMap;
    }

    // 3. Apply lighting & weather mood (with optional smooth moodTo/moodBlend time-lapse!)
    setMood(mood, wetness, moodTo, moodBlend);

    // 4. Deterministic continuous road scrolling (asphalt UVs, KM posts, village, karst parallax, mist)
    const uvShift = safeDist / TILE_LENGTH;
    dashedMap.offset.x = uvShift;
    doubleMap.offset.x = uvShift;
    roughnessMap.offset.x = uvShift * 0.45;

    const showMud = hasSetpiece(setpiece, 'mudShortcut');
    const showGas = hasSetpiece(setpiece, 'gasStation');
    const showSign = hasSetpiece(setpiece, 'r420Sign') || (signOffset !== null && signOffset !== undefined);
    const showCP = hasSetpiece(setpiece, 'checkpoint');
    const showHouseDay = hasSetpiece(setpiece, 'sensHouseDay');
    const showHouseLit = hasSetpiece(setpiece, 'sensHouseLit');
    const showGate = showHouseDay || showHouseLit || hasSetpiece(setpiece, 'sensHomestay');
    const showVillage = hasSetpiece(setpiece, 'village');

    const gsXVal = Number.isFinite(Number(gasStationOffset)) ? Number(gasStationOffset) : 6;
    const mudXVal = Number(shortcutOffset) || 0;
    const signXVal = signOffset !== null && signOffset !== undefined ? Number(signOffset) : 8.0;
    const cpXVal = Number.isFinite(Number(checkpointOffset)) ? Number(checkpointOffset) : 5;
    const gateXVal = Number.isFinite(Number(gateOffset)) ? Number(gateOffset) : -3.4;
    const villageXVal = Number(villageOffset) || 0;

    // Keep highway guardrail cleanly hidden around 3-story Sen's Homestay courtyard
    guardrailUpper.mesh.visible = !showGate;
    guardrailLower.mesh.visible = !showGate;

    for (let i = 0; i < scrollingPosts.length; i++) {
      const p = scrollingPosts[i];
      const rx = modPositive(p.baseX - safeDist + 52, POST_SPAN) - 52;
      const ptL = getRoadPointAt(rx, safeCurve, -ROAD_HALF_W - 0.34);
      p.leftGroup.position.set(ptL.x, 0, ptL.z);
      p.leftGroup.rotation.y = ptL.yaw;
      p.leftGroup.visible = !(showGate && rx > gateXVal - 9.0 && rx < gateXVal + 9.0);

      const ptR = getRoadPointAt(rx, safeCurve, ROAD_HALF_W + 0.45);
      p.rightGroup.position.set(ptR.x, 0, ptR.z);
      p.rightGroup.rotation.y = ptR.yaw;
      const blockedRight =
        (showGas && Math.abs(rx - gsXVal) < 7.2) ||
        (showGate && rx > gateXVal - 9.0 && rx < gateXVal + 9.0) ||
        (showCP && Math.abs(rx - cpXVal) < 6.0) ||
        (showMud && rx > mudXVal - 3.0 && rx < mudXVal + 32.0) ||
        (showVillage && rx > villageXVal + 1.5 && rx < villageXVal + 15.5) ||
        (showSign && Math.abs(rx - signXVal) < 1.8);
      p.rightGroup.visible = !blockedRight;
    }

    for (let i = 0; i < scrollingVillage.length; i++) {
      const v = scrollingVillage[i];
      const rx = modPositive(v.baseX - safeDist + 52, VILLAGE_SPAN) - 52;
      const pt = getRoadPointAt(rx, safeCurve, v.laneZ);
      v.group.position.set(pt.x, v.yOff, pt.z);
      // Keep valley stilt houses & trees strictly plumb-vertical in world space so steep downhill pitch reads unmistakably!
      v.group.rotation.order = 'ZYX';
      v.group.rotation.set(0, pt.yaw + v.yawBias, -slopeRad);
    }

    for (let l = 0; l < scrollingKarstLayers.length; l++) {
      const layer = scrollingKarstLayers[l];
      const scroll = safeDist * layer.parallax;
      const half = layer.span * 0.5;
      for (let i = 0; i < layer.items.length; i++) {
        const item = layer.items[i];
        item.mesh.position.x = modPositive(item.baseX - scroll + half, layer.span) - half;
      }
    }

    for (let i = 0; i < mistPlanes.length; i++) {
      const mp = mistPlanes[i];
      if (mp.axis === 'z') {
        mp.mesh.position.z = modPositive(mp.basePos - safeT * mp.speed + 72, 144) - 72;
      } else {
        mp.mesh.position.x = modPositive(mp.basePos - safeT * mp.speed + 130, 260) - 130;
      }
    }

    // 5. Bike headlight beam (supports short dim headlight cone via headlightRange for Tip 8 💥1, ZERO strobing!)
    const hb = clamp(
      headlightBeam !== undefined && headlightBeam !== null ? Number(headlightBeam) : activeDefaultHeadlight,
      0,
      1
    );
    const hRange = clamp(Number(headlightRange) || 1.0, 0.25, 1.3);
    const isDarkBoost = currentMood === 'night' ? 1.0 : currentMood === 'rain' ? 0.55 : currentMood === 'sunset' ? 0.50 : 0.15;
    const beamActive = hb > 0.02 && (currentMood === 'night' || currentMood === 'sunset' || currentMood === 'rain' || hb > 0.6);
    headlightBeamGroup.visible = beamActive;
    bikeSpot.distance = lerp(9.5, 36.0, clamp((hRange - 0.25) / 0.75, 0, 1));
    bikeSpot.target.position.set(lerp(3.2, 11.0, clamp((hRange - 0.25) / 0.75, 0, 1)), 0.0, 0);
    bikeSpot.intensity = beamActive ? 210 * hb * isDarkBoost * lerp(0.55, 1.0, clamp(hRange, 0, 1)) : 0;
    if (beamActive) {
      beamCone.scale.set(hRange, lerp(0.62, 1.0, hRange), lerp(0.62, 1.0, hRange));
      beamPool.position.x = lerp(2.1, 4.6, clamp(hRange, 0, 1));
      beamPool.scale.set(hRange, lerp(0.68, 1.0, hRange), 1);
      beamConeMat.opacity = 0.68 * hb * isDarkBoost;
      beamPoolMat.opacity = 0.82 * hb * isDarkBoost;
    }

    // 6. Toggle & animate the 5+1 dedicated interactive 3D setpieces

    // 6a. Muddy Rocky Dirt Shortcut Track (Tip 6 Maps)
    mudShortcutGroup.visible = showMud;
    if (showMud) {
      const pt = getRoadPointAt(mudXVal, safeCurve, 0);
      mudShortcutGroup.position.set(pt.x, 0, pt.z);
      mudShortcutGroup.rotation.y = pt.yaw;
    }

    // 6b. Rural Vietnamese Gas Station + Animatable Corrugated Shutter + 'ĐÓNG CỬA' Board (Mẹo 07 Fuel)
    gasStationGroup.visible = showGas;
    if (showGas) {
      const pt = getRoadPointAt(gsXVal, safeCurve, 0);
      gasStationGroup.position.set(pt.x, 0, pt.z);
      gasStationGroup.rotation.y = pt.yaw;

      const sc = clamp(Number(shutterClosed) || 0, 0, 1);
      shutterCurtain.scale.y = lerp(0.04, 1.0, sc);
      closedBoardGroup.visible = sc > 0.45;
      if (closedBoardGroup.visible) {
        const dropU = smoothstep(0.45, 0.92, sc);
        closedBoardGroup.position.y = lerp(3.15, 1.82, dropU);
        // Subtle gentle wind sway deterministically driven by t
        closedBoardGroup.rotation.z = Math.sin(safeT * 2.4) * 0.028 * dropU;
      }
      const openLight = 1 - smoothstep(0.35, 0.85, sc);
      gsLampMat.emissiveIntensity = lerp(0.08, 1.85, openLight);
      const gsLocalZ = canopyZ - 0.5;
      const gsSin = Math.sin(pt.yaw);
      const gsCos = Math.cos(pt.yaw);
      gsLight.position.set(pt.x + gsSin * gsLocalZ, canopyY - 0.55, pt.z + gsCos * gsLocalZ);
      gsLight.intensity = (currentMood === 'sunset' || currentMood === 'night' ? 48 : 16) * openLight;
    } else {
      gsLight.intensity = 0;
    }

    // 6c. Official 3D R.420 Roadside Blue Village Sign (Tip 9 ①) — mounted on RIGHT shoulder!
    r420SignGroup.visible = showSign;
    if (showSign) {
      const pt = getRoadPointAt(signXVal, safeCurve, WORLD_CONSTANTS.SHOULDER_RIGHT_Z);
      r420SignGroup.position.set(pt.x, 0, pt.z);
      // Slight inward angle toward approaching rider (-X) & road center
      r420SignGroup.rotation.y = pt.yaw + 0.20;
    }

    // 6d. Vietnamese Traffic Police Station (Mẹo 09 ③)
    checkpointGroup.visible = showCP;
    if (showCP) {
      const pt = getRoadPointAt(cpXVal, safeCurve, 0);
      checkpointGroup.position.set(pt.x, 0, pt.z);
      checkpointGroup.rotation.y = pt.yaw;
      const pulse = 0.5 + 0.5 * Math.sin(safeT * Math.PI * 5.0);
      cpBeaconMat.emissiveIntensity = 0.4 + 2.6 * pulse;
    }

    // 6e. Real 3-Story Sen's Homestay Building (Mẹo 08 ✅, Checklist & End Card)
    sensHomestayGroup.visible = showGate;
    if (showGate) {
      const pt = getRoadPointAt(gateXVal, safeCurve, Number(gateZ) || 0);
      const totalGateYaw = pt.yaw + (Number(gateYaw) || 0);
      sensHomestayGroup.position.set(pt.x, 0, pt.z);
      sensHomestayGroup.rotation.y = totalGateYaw;

      const resolvedLit =
        homestayLights !== null && homestayLights !== undefined
          ? clamp(Number(homestayLights), 0, 1)
          : showHouseLit
            ? 1.0
            : showHouseDay
              ? 0.16
              : activeDefaultHomestayLights;
      applyHomestayLights(resolvedLit);

      // Gentle deterministic wind sway on hanging vintage porch lamp & warm glow breathing
      const glowPulse = 0.94 + 0.06 * Math.sin(safeT * 2.8);
      hangingLampGroup.rotation.x = Math.sin(safeT * 1.7) * 0.032;
      hangingLampGroup.rotation.z = Math.cos(safeT * 1.3) * 0.024;

      const gSin = Math.sin(totalGateYaw);
      const gCos = Math.cos(totalGateYaw);
      const basePtIntensity = lerp(3.0, 24.0, resolvedLit) * glowPulse;
      for (let i = 0; i < gateLights.length; i++) {
        const ud = gateLights[i].userData;
        const lx = ud.localX || 0;
        const ly = ud.localY || 2.6;
        const lz = ud.localZ || 0;
        gateLights[i].position.set(
          pt.x + lx * gCos + lz * gSin,
          ly,
          pt.z - lx * gSin + lz * gCos
        );
        gateLights[i].intensity = basePtIntensity * (ud.weight || 1.0);
      }
    } else {
      for (let i = 0; i < gateLights.length; i++) {
        gateLights[i].intensity = 0;
      }
    }

    // 6f. Cao Bằng Village Roadside + Sunny Dog Yard (Tip 4 Animals & Tip 9 ① Village Entry)
    villageSetpieceGroup.visible = showVillage;
    if (showVillage) {
      for (let i = 0; i < villageCurveItems.length; i++) {
        const item = villageCurveItems[i];
        const pt = getRoadPointAt(item.roadX + villageXVal, safeCurve, item.roadZ);
        item.obj.position.set(pt.x, item.y, pt.z);
        item.obj.rotation.y = pt.yaw + item.yawBias;
      }
    }

    // 6g. Steep Downhill Grade Cues (Tip 2 — auto-enabled on steep downhill slopeDeg <= -5.5° or setpiece 'downhill'!)
    const showDownhill = hasSetpiece(setpiece, 'downhill') || safeSlope <= -5.5;
    downhillCuesGroup.visible = showDownhill;
    if (showDownhill) {
      for (let i = 0; i < downhillSigns.length; i++) {
        const ds = downhillSigns[i];
        const rx = modPositive(ds.baseX - safeDist + 16, DOWNHILL_SIGN_SPAN) - 16;
        const pt = getRoadPointAt(rx, safeCurve, WORLD_CONSTANTS.SHOULDER_RIGHT_Z + 0.10);
        ds.group.position.set(pt.x, 0, pt.z);
        // Strictly plumb vertical in world space -> stark unmistakable contrast against steep plunging road!
        ds.group.rotation.set(0, pt.yaw + 0.18, -slopeRad);
      }
      for (let i = 0; i < downhillRumbleBars.length; i++) {
        const rb = downhillRumbleBars[i];
        const rx = modPositive(rb.baseX - safeDist + 16, DOWNHILL_SIGN_SPAN) - 16;
        const pt = getRoadPointAt(rx, safeCurve, WORLD_CONSTANTS.RIGHT_LANE_Z);
        rb.group.position.set(pt.x, 0, pt.z);
        rb.group.rotation.y = pt.yaw;
      }
    }

    // 6h. 3D Dark Jagged Night Pothole ("ổ gà", Tip 8 💥1)
    const showPothole = hasSetpiece(setpiece, 'pothole') || (potholeOffset !== null && potholeOffset !== undefined);
    potholeGroup.visible = showPothole;
    if (showPothole) {
      const px = potholeOffset !== null && potholeOffset !== undefined ? Number(potholeOffset) : 4.2;
      const pz = potholeZ !== undefined && potholeZ !== null ? Number(potholeZ) : WORLD_CONSTANTS.RIGHT_LANE_Z;
      const pt = getRoadPointAt(px, safeCurve, pz);
      potholeGroup.position.set(pt.x, 0, pt.z);
      potholeGroup.rotation.y = pt.yaw;
    }
  }

  function getRoadPoint(x, laneOffsetZ = 0) {
    return getRoadPointAt(x, currentCurve, laneOffsetZ);
  }

  return {
    scene,
    root,
    slopeGroup,
    slopePivot: slopeGroup,
    bikeMount,
    roadGroup,
    lights: {
      hemi: hemiLight,
      sun: sunLight,
      rim: rimLight,
      fill: fillLight,
      bikeSpot,
      gateLights,
    },
    constants: WORLD_CONSTANTS,
    ready: readyPromise,
    setMood,
    setState,
    getRoadPoint,
  };
}
