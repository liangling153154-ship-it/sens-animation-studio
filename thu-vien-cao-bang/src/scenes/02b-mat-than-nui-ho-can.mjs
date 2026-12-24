/**
 * Cảnh 02b: MẮT THẦN NÚI, MÙA HỒ CẠN (tháng 12): cỏ hơi khô, hết nước.
 *
 * Giữ nguyên `MatThanPeak` và `FlankingKarsts` bằng cách dựng cảnh 02 gốc rồi lấy lại đúng hai nhóm đó.
 * Bỏ `MountainLake`. Mặt đất mới là MỘT lưới liền, phủ trọn vùng hồ cũ 88 x 44 m nên không hở nền.
 */
import { clamp, lerp, smoothstep, fbm2D, mulberry32, buildBoulder, buildShrubCluster } from '../cb-geo.mjs';
import { GridSurface, range, bakeGroup, buildRibbon } from '../cb-terrain.mjs';
import { buildScene as buildScene02, meta as meta02 } from './02-mat-than-nui.mjs';

/** Khi ghép với cảnh 10, cả cảnh này dời theo z một đoạn: */
export const OFFSET_Z = -38;
/** Mép ghép (toạ độ của 02b). Cảnh 10 phủ phần z lớn hơn. */
export const SEAM_Z = 30;
/** Cột x dùng chung với cảnh 10 để hai lưới khớp đỉnh tại mép ghép. */
export const COLS_X = range(-63, 56, 1.4);

export const meta = {
  id: '02b-mat-than-nui-ho-can',
  title: 'Mắt Thần Núi, mùa hồ cạn (Trà Lĩnh)',
  refPhoto: null,
  camera: { pos: [0.3, 4.5, 36.5], target: [0.0, 5.2, -16.0], fov: 38, near: 0.3, far: 700 },
  lighting: {
    ...meta02.lighting,
    skyTop: '#5d9fdc',
    skyHorizon: '#c3def0',
    skyBottom: '#a9a274',
    fogColor: '#d3e2ea',
    sunColor: '#ffeccb',
    sunIntensity: 2.3,
    hemiGround: '#8c8450',
  },
};

// Các chỗ trũng còn vệt bùn khô: [x, z, bán kính x, bán kính z, sâu]
const BASINS = [
  [-3.5, 4.5, 7.5, 3.6, 0.62],
  [8.5, 11.5, 4.6, 3.0, 0.55],
  [13.0, -1.5, 3.4, 2.2, 0.5],
  [-14.0, 13.5, 3.8, 2.4, 0.48],
];

export function basinAt(x, z) {
  let b = 0;
  for (const [cx, cz, rx, rz, depth] of BASINS) {
    const wob = (fbm2D(x * 0.4, z * 0.4, 2811) - 0.5) * 0.5;
    const r = Math.hypot((x - cx) / rx, (z - cz) / rz) + wob;
    b = Math.max(b, smoothstep(1.0, 0.35, r) * depth);
  }
  return b;
}

/** Độ cao mặt cỏ, toạ độ của 02b. Không thấp hơn chân các núi phụ. */
export function meadowHeight(x, z) {
  const core = smoothstep(26, 14, Math.abs(x)) * smoothstep(-10, -4, z) * smoothstep(25, 17, z);
  const swell = (fbm2D(x * 0.075 + 4.2, z * 0.085 - 1.7, 2801) - 0.42) * lerp(0.75, 1.7, core);
  const ripple = (fbm2D(x * 0.3, z * 0.3, 2803) - 0.5) * 0.24;
  return Math.max(-0.16 - core * 0.3, swell + ripple) - basinAt(x, z);
}

/** Màu cỏ khô, dùng chung với cảnh 10 để mép ghép không lộ vệt. */
export function makeMeadowPaint(THREE) {
  const C = (h) => new THREE.Color(h);
  const cDryA = C(0xb3a65a), cDryB = C(0xa3a052), cGreen = C(0x8a9a4c), cBare = C(0xa08d62), cMud = C(0x9a8260), cCrack = C(0x7d684b);
  return (x, z, q, out) => {
    const n = fbm2D(x * 0.11 + 9, z * 0.11, 2821);
    const n2 = fbm2D(x * 0.45, z * 0.45 + 3, 2823);
    out.copy(cDryB).lerp(cDryA, clamp((n2 - 0.25) * 1.7, 0, 1));
    out.lerp(cGreen, smoothstep(0.56, 0.7, n) * 0.85);
    out.lerp(cBare, smoothstep(0.4, 0.28, n) * 0.9);
    const b = basinAt(x, z);
    if (b > 0.08) out.lerp(cMud, smoothstep(0.04, 0.3, b)).lerp(cCrack, n2 * 0.3 * smoothstep(0.2, 0.45, b));
    return out;
  };
}

export function buildScene(THREE, { clipAtSeam = false } = {}) {
  const root = new THREE.Group();
  root.name = 'Scene02b_MatThanNui_HoCan';

  // 1. Hai nhóm giữ nguyên từ cảnh 02, cùng các cụm mây ở xa
  const src = buildScene02(THREE);
  const keep = src.children.filter((c) => ['MatThanPeak', 'FlankingKarsts'].includes(c.name) || /^mistCloud_/.test(c.name));
  root.add(...keep);

  // 2. Mặt cỏ khô thay cho hồ
  const zEnd = clipAtSeam ? SEAM_Z : 45;
  const zs = [...range(-62, -18, 2.4), ...range(-18, SEAM_Z, 1.2).slice(1), ...(clipAtSeam ? [] : range(SEAM_Z, zEnd, 1.4).slice(1))];
  const surf = new GridSurface({ us: COLS_X, zs, heightFn: (x, z) => meadowHeight(x, z) });
  const paint = makeMeadowPaint(THREE);
  const ground = surf.toMesh(THREE, (x, y, z, nx, ny, nz, q, out) => paint(x, z, q, out), 'DryMeadow_ground');
  const meadow = new THREE.Group();
  meadow.name = 'DryMeadow';
  meadow.add(ground);
  root.add(meadow);
  const groundY = (x, z) => surf.sample(x, z) ?? meadowHeight(x, z);

  // Vết nứt bùn khô: thanh mảnh sẫm màu nằm sát đáy chỗ trũng
  const rand = mulberry32(2831);
  const cracks = new THREE.Group();
  const crackMat = new THREE.MeshStandardMaterial({ color: 0x6d5a40, roughness: 1, flatShading: true });
  for (const [cx, cz, rx, rz] of BASINS) {
    for (let i = 0; i < 22; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 0.55;
      const x = cx + Math.cos(a) * rx * r;
      const z = cz + Math.sin(a) * rz * r;
      if (basinAt(x, z) < 0.25) continue;
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.22 + rand() * 0.3, 0.05, 0.035), crackMat);
      m.position.set(x, groundY(x, z) - 0.014, z);
      m.rotation.y = rand() * Math.PI;
      cracks.add(m);
    }
  }
  root.add(bakeGroup(THREE, cracks, 'DriedMudCracks', { castShadow: false }));

  // 3. Đường mòn đất trắng dẫn mắt về chân núi
  const trails = new THREE.Group();
  trails.name = 'WhiteTrails';
  const lines = [
    { w: 1.6, open: true, pts: [[0.4, SEAM_Z], [0.1, 28], [-0.6, 25], [1.8, 19], [2.6, 13], [1.4, 8], [4.2, 2], [2.4, -4], [0.6, -9.5]] },
    { w: 1.0, pts: [[-0.6, 25], [-5.5, 20.5], [-9.5, 16], [-10.5, 9.5], [-13.5, 3], [-10, -5], [-12.5, -10]] },
    { w: 1.0, pts: [[1.8, 19], [6.5, 16.6], [13.5, 13.5], [16.5, 7], [14.5, 2.5], [17.5, -5], [15.5, -11]] },
    { w: 0.8, pts: [[2.6, 13], [-1.5, 10.2], [-6.5, 9.2], [-10.5, 9.5]] },
  ];
  lines.forEach(({ w, pts, open }, i) => {
    trails.add(buildRibbon(THREE, { pts, width: w, groundY, openStart: !!open, seed: 2840 + i, name: `trail_${i + 1}` }));
  });
  if (!clipAtSeam) trails.add(buildRibbon(THREE, { pts: [[0.6, 44], [1.1, 37], [0.7, 32], [0.4, SEAM_Z]], width: 1.6, groundY, openEnd: true, seed: 2849, name: 'trail_0' }));
  root.add(trails);
  const nearTrail = (x, z) => lines.some(({ pts }) => pts.some((p, i) => {
    if (!i) return false;
    const [ax, az] = pts[i - 1];
    const dx = p[0] - ax, dz = p[1] - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
    return Math.hypot(x - ax - dx * t, z - az - dz * t) < 1.7;
  }));

  // 4. `ShorelineRocks`: nay là các cụm đá tai mèo giữa cỏ, kèm vài bụi cây thưa
  const rocks = new THREE.Group();
  const clusters = [[6.4, 15.6, 6], [10.4, 7.4, 5], [-7.6, 14.8, 5], [-15.5, 8.2, 5], [-5.2, -3.2, 4], [8.2, -5.8, 4], [20.5, 11.5, 5], [-21, 18.5, 5]];
  clusters.forEach(([cx, cz, n], ci) => {
    for (let i = 0; i < n; i++) {
      const x = cx + (rand() - 0.5) * 3.6;
      const z = cz + (rand() - 0.5) * 2.4;
      if (nearTrail(x, z)) continue;
      const r = 0.24 + rand() * 0.4;
      const b = buildBoulder(THREE, { radiusX: r, radiusY: r * (1.1 + rand() * 0.8), radiusZ: r * 0.8, mossy: false, baseColor: 0x8b8d8a, warmColor: 0xa3a297, seed: 2860 + ci * 10 + i });
      b.position.set(x, groundY(x, z) - r * 0.3, z);
      b.rotation.y = rand() * Math.PI;
      rocks.add(b);
    }
  });
  const dryShrub = [0x5f7a3a, 0x72803c, 0x8a8a48, 0x4d6b35];
  for (const [x, z, s] of [[11.5, 17.2, 1.5], [15.8, 15.8, 1.8], [19.8, 9.2, 1.7], [-18.5, 11.5, 1.5], [-24, 6, 1.7], [-9.8, -8.4, 1.2], [9.4, -8.6, 1.2], [-3.6, -9.2, 1.0], [24, 3, 1.8]]) {
    const sh = buildShrubCluster(THREE, { count: 5, scale: s, colors: dryShrub, seed: 2900 + Math.round(x * 3) });
    sh.position.set(x, groundY(x, z) - 0.06, z);
    rocks.add(sh);
  }
  root.add(bakeGroup(THREE, rocks, 'ShorelineRocks'));

  root.userData.groundY = groundY;
  return root;
}
