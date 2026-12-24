/**
 * Cảnh 10: DỐC XUỐNG NÚI MẮT THẦN: bãi xe có quán cà phê -> đường men sườn núi -> khúc cua có sàn check-in xanh lá -> đoạn dốc đá -> bãi cỏ.
 *
 * Đơn vị mét, y lên trên, đi về -z là đi xuống. Kích thước là tỉ lệ dàn dựng đã rút ngắn, KHÔNG phải số đo thật.
 * Ghép với cảnh 02b: đặt 02b (dựng với { clipAtSeam: true }) tại z = OFFSET_Z.
 *
 * Không biển báo, không quầy thu tiền, không tên quán.
 */
import {
  clamp, lerp, smoothstep, fbm2D, mulberry32, makeMat,
  buildKarstRange, buildTree, buildShrubCluster, buildBoulder, buildStoneWall, buildBambooPole,
} from '../cb-geo.mjs';
import { GridSurface, makeCurve, range, bakeGroup, buildRibbon } from '../cb-terrain.mjs';
import { buildParkedBike } from '../props/xe-may.mjs';
import { meadowHeight, makeMeadowPaint, OFFSET_Z, SEAM_Z, COLS_X } from './02b-mat-than-nui-ho-can.mjs';

export const SLIP_SPOT = [4.8, 3.2, 12];
export const EMPTY_SLOT = 4; // chỗ trống dành cho xe Nam
const Z_SEAM = SEAM_Z + OFFSET_Z; // -8

const grey = {
  skyTop: '#8fa6b8', skyHorizon: '#dfe5e8', skyBottom: '#9a9a80',
  fogColor: '#d5dde1', fogNear: 95, fogFar: 330,
  sunPos: [-26, 60, 30], sunColor: '#f4f1ea', sunIntensity: 1.35,
  fillPos: [30, 26, -30], fillColor: '#c5d3dd', fillIntensity: 0.55,
  hemiSky: '#e9eff2', hemiGround: '#b3a98a', hemiIntensity: 2.05,
  exposure: 1.0, shadowExtent: 46,
};

export const meta = {
  id: '10-doc-mat-than',
  title: 'Dốc xuống Núi Mắt Thần (bãi xe và quán cà phê, khúc cua, dốc đá)',
  refPhoto: null,
  camera: { pos: [-19, 17.2, 70], target: [-14, 14, 48], fov: 55, near: 0.2, far: 700 },
  lighting: grey, // nửa đầu phim: nhiều mây, hơi xám
  lightingSun: { // nửa sau phim: nắng nhẹ, ấm hơn
    ...grey,
    skyTop: '#6aa5da', skyHorizon: '#e6eef0', skyBottom: '#a9a274', fogColor: '#dbe5e6',
    sunColor: '#ffe6bd', sunIntensity: 2.35, fillIntensity: 0.6,
    hemiSky: '#dcecf7', hemiIntensity: 1.3, exposure: 1.04,
  },
};

// ==================== TUYẾN ĐƯỜNG ====================
/** Tim đường: x và y theo z. */
export const pathX = makeCurve([[-8, 0.4], [-3, 1.0], [2, 2.0], [7, 3.43], [12, 4.86], [18, 6.57], [24, 8.29], [27.5, 9.4], [30, 10], [32.5, 9.4], [36, 5.6], [40, 0.2], [45, -6.8], [50, -12.2], [56, -15.4], [63, -16.8], [76, -17.4]]);
export const pathY = makeCurve([[-8, 0], [-1, 0], [2, 0.12], [7, 1.6], [12, 3.2], [18, 5.14], [24, 7.07], [28, 8.35], [30.5, 9], [36, 9.75], [43, 10.95], [49, 12.35], [54, 14.1], [58, 14.8], [64, 15], [76, 15.2]]);

/** Toạ độ theo đường: d > 0 là bên rừng (phải khi đi xuống), d < 0 là bên ruộng. */
function toPath(x, z) {
  const slope = (pathX(z + 0.4) - pathX(z - 0.4)) / 0.8;
  const c = 1 / Math.sqrt(1 + slope * slope);
  const du = x - pathX(z);
  const zp = z + clamp(du, -9, 9) * slope * c * c;
  return { d: du * c, zp };
}
const lotMask = (z) => smoothstep(47.5, 53, z) * smoothstep(75, 69, z);
const steepMask = (z) => smoothstep(1, 5, z) * smoothstep(30.5, 27, z);
const halfRight = (z) => 2.0 + lotMask(z) * 3.6 + smoothstep(26, 30, z) * smoothstep(36, 31, z) * 0.9;
const halfLeft = (z) => 2.0 + lotMask(z) * 0.6;

// Quán cà phê ở cuối bãi xe, phía vách; mặt quán nhìn ra bãi
const SHOP = { x: -5.9, y: 13.75, z: 51.0, yaw: -0.72 };
const shopPad = (x, z, d) => smoothstep(1.5, 1.0, Math.hypot((x - SHOP.x + 0.5) / 4.2, (z - SHOP.z - 0.4) / 4.0)) * smoothstep(2.1, 3.6, d);

// Rãnh xói dọc dốc: [lệch ngang, rộng, sâu, pha]
const RUTS = [
  [-1.45, 0.2, 0.3, 0.4],
  [-0.62, 0.24, 0.46, 2.1],
  [0.55, 0.22, 0.4, 4.4],
  [1.5, 0.19, 0.28, 5.6],
];
/** Độ xấu của đoạn dốc đá: 1 = như bản đầu; nhỏ hơn = rãnh nông, ít đá, lộ vệt đường mòn. Đặt qua buildScene(THREE, { xau }). */
let XAU = 1;
function rutDepth(d, z) {
  const m = steepMask(z) * lerp(1, 0.45, smoothstep(20, 29, z));
  if (m <= 0) return 0;
  let r = 0;
  for (const [o, w, dep, ph] of RUTS) {
    const cx = o + Math.sin(z * 0.42 + ph) * 0.2 + Math.sin(z * 0.17 + ph * 2) * 0.18;
    r = Math.max(r, dep * Math.exp(-(((d - cx) / w) ** 2)));
  }
  // Rãnh sâu cắt chéo tại SlipSpot
  const t = (z - 12) / 2.6;
  const cut = 0.62 * Math.exp(-(((d - t * 1.5) / 0.3) ** 2)) * smoothstep(1.35, 0.75, Math.abs(t));
  return Math.max(r * m, cut * XAU) * XAU;
}

// ==================== ĐỘ CAO ====================
const CAMP = { x: -12, z: 10, rx: 7.2, rz: 5.4, y: 0.5 };
const TERRACE_STEP = 0.95;
const valleyRaw = makeCurve([[-8, 0], [3, 0.05], [9, 0.5], [16, 1.2], [24, 3.0], [32, 5.0], [42, 6.8], [56, 8.6], [76, 9.6]]);
const terraceMask = (x, z) => smoothstep(1.15, 0.8, Math.hypot((x + 21) / 15, (z - 32) / 14));

function valleyHeight(x, z) {
  const raw = valleyRaw(z) + (fbm2D(x * 0.09, z * 0.09, 3101) - 0.5) * 1.5 * smoothstep(12, 20, z);
  const q = Math.floor(raw / TERRACE_STEP);
  const f = raw / TERRACE_STEP - q;
  const stepped = (q + smoothstep(0.74, 1.0, f)) * TERRACE_STEP;
  let y = lerp(raw, stepped, terraceMask(x, z));
  const campR = Math.hypot((x - CAMP.x) / (CAMP.rx + 1.6), (z - CAMP.z) / (CAMP.rz + 1.6));
  y = lerp(y, CAMP.y, smoothstep(1.35, 0.95, campR));
  return y + smoothstep(-36, -58, x) * 5;
}

/** Độ cao địa hình lý thuyết (chưa trừ rãnh). */
function baseHeight(x, z) {
  const { d, zp } = toPath(x, z);
  const yp = pathY(zp);
  let y = yp;
  const dl = -d - halfLeft(zp);
  const dr = d - halfRight(zp);
  if (dl > 0) {
    const v = valleyHeight(x, z);
    const w = 3.5 + Math.abs(yp - v) * 1.25;
    y = lerp(yp, v, smoothstep(0, w, dl));
  } else if (dr > 0) {
    // Bên rừng: taluy dựng ở phía trên, thoải dần khi xuống thấp để không che Mắt Thần
    const k = lerp(0.2, 1, smoothstep(13, 27, zp));
    const rise = 3.0 * smoothstep(0, 2.6, dr) * k + Math.min(16, Math.max(0, dr - 1.6) * 0.62) * k;
    y = yp + rise + (fbm2D(x * 0.2, z * 0.2, 3103) - 0.5) * 1.5 * smoothstep(1, 5, dr);
  }
  y = lerp(y, SHOP.y, shopPad(x, z, d));
  const g = meadowHeight(x, z - OFFSET_Z);
  return lerp(g, y, smoothstep(-7, 2, z));
}

export function buildScene(THREE, { xau = 1 } = {}) {
  XAU = xau;
  const root = new THREE.Group();
  root.name = 'Scene10_DocMatThan';
  const rand = mulberry32(1010);
  const C = (h) => new THREE.Color(h);
  const cRed = C(0xa8603c), cRedDeep = C(0x854628), cBrown = C(0xb58a5c), cTrail = C(0xd3c3a2), cGrit = C(0xb9a68a);
  const cGrass = C(0xa3a052), cGrass2 = C(0xb3a65a), cField = C(0xa99a78), cField2 = C(0x978761), cForest = C(0x2f5a34), cForest2 = C(0x3f6f3a), cGreen = C(0x7f9447), cStone = C(0xa7a296);

  // ---------- Hai lưới đất: lưới thô toàn cảnh + dải mịn ôm theo đường ----------
  const strip = new GridSurface({
    us: [-8, -7, -5.8, -4.6, -3.6, -2.9, ...range(-2.4, 2.4, 0.16), 2.9, 3.6, 4.6, 5.8, 7, 8, 9.2, 10.4],
    zs: [...range(-3, 1, 1), ...range(1, 31, 0.42).slice(1), ...range(31, 76, 0.9).slice(1)],
    offset: pathX,
    heightFn: (x, z, u) => {
      const { d, zp } = toPath(x, z);
      const edge = Math.max(smoothstep(6.8, 8, -u), smoothstep(9.0, 10.4, u), smoothstep(-1.9, -3, z), smoothstep(75, 76, z));
      const grit = (fbm2D(x * 1.7, z * 1.7, 3107) - 0.5) * 0.12 * XAU * steepMask(zp) * smoothstep(3, 2, Math.abs(d));
      return baseHeight(x, z) - rutDepth(d, zp) + grit - edge * 0.7;
    },
  });
  const coarse = new GridSurface({
    us: COLS_X,
    zs: range(Z_SEAM, 88, 1.5),
    heightFn: (x, z) => {
      const u = x - pathX(z);
      const inside = smoothstep(7.2, 5.2, -u) * smoothstep(9.2, 7.2, u) * smoothstep(-2.4, -0.4, z) * smoothstep(75, 73, z);
      return baseHeight(x, z) - inside * 1.5;
    },
  });
  const groundY = (x, z) => {
    const y = Math.max(coarse.sample(x, z) ?? -99, strip.sample(x, z) ?? -99);
    return y > -99 ? y : meadowHeight(x, z - OFFSET_Z); // ngoài mép ghép là mặt cỏ của 02b
  };

  const paintMeadow = makeMeadowPaint(THREE);
  const cM = new THREE.Color();
  const paintLand = (x, y, z, ny, out, q = 1) => {
    const { d, zp } = toPath(x, z);
    const n = fbm2D(x * 0.16 + 5, z * 0.16, 3111);
    const n2 = fbm2D(x * 0.6, z * 0.6 + 7, 3113);
    if (d > 0) {
      out.copy(cForest).lerp(cForest2, n2);
      out.lerp(cGrass, smoothstep(12, 2, z) * smoothstep(14, 5, d) * 0.75);
      const cut = smoothstep(3.2, 0.4, d - halfRight(zp)) * smoothstep(14, 22, zp);
      out.lerp(n > 0.5 ? cRed : cBrown, cut * 0.75);
    } else {
      out.copy(cGrass).lerp(cGrass2, n2).lerp(cGreen, smoothstep(0.52, 0.68, n) * 0.6);
      const t = terraceMask(x, z);
      out.lerp(ny < 0.86 ? cField2 : cField, t * 0.95);
      out.lerp(cForest2, smoothstep(-38, -50, x) * 0.8);
    }
    out.lerp(cStone, smoothstep(0.35, 0.95, shopPad(x, z, d)));
    // Đất đỏ lộ quanh khúc cua và hai mép dốc
    const redZone = smoothstep(5.5, 2.2, Math.abs(d)) * smoothstep(3, 9, zp) * smoothstep(41, 32, zp);
    out.lerp(cRed, redZone * (0.45 + n2 * 0.5));
    out.lerp(paintMeadow(x, z - OFFSET_Z, q, cM), smoothstep(5, -3, z)); // khớp màu với 02b
  };
  const land = new THREE.Group();
  land.name = 'Terrain';
  land.add(coarse.toMesh(THREE, (x, y, z, nx, ny, nz, q, out) => paintLand(x, y, z, ny, out, q), 'Terrain_ground'));
  root.add(land);

  // Dải đường được tách thành ParkingLot / UpperRoad / Bend / SteepSlope / GrassFoot theo z
  const paintRoad = (x, y, z, nx, ny, nz, f, out) => {
    const { d, zp } = toPath(x, z);
    paintLand(x, y, z, ny, out, f);
    if (z < -1.5) return;
    const n = fbm2D(x * 0.9, z * 0.9, 3121);
    const on = smoothstep(halfRight(zp) + 0.5, halfRight(zp) - 0.15, d) * smoothstep(halfLeft(zp) + 0.5, halfLeft(zp) - 0.15, -d);
    if (on <= 0) return;
    const c = cBrown.clone().lerp(cTrail, clamp(n * 0.9 - 0.1, 0, 0.7));
    const red = smoothstep(0.5, 6, zp) * smoothstep(40, 31, zp);
    c.lerp(cRed, red * 0.86).lerp(cGrit, red * smoothstep(0.5, 0.72, n) * 0.55);
    c.lerp(cStone, lotMask(zp) * smoothstep(-2.2, -0.6, d + 1.2) * 0.8); // nền sỏi xám của bãi, khác màu đường đất
    // Hai vệt bánh xe chỉ lối đi xuống
    const wheel = Math.max(smoothstep(0.42, 0.12, Math.abs(d + 1.35)), smoothstep(0.42, 0.12, Math.abs(d + 0.1)));
    c.lerp(cTrail, wheel * smoothstep(28, 34, zp) * 0.85);
    c.lerp(cBrown, smoothstep(0.5, 0.2, Math.abs(d + 0.72)) * smoothstep(30, 34, zp) * 0.5);
    if (XAU < 1) c.lerp(cTrail, Math.max(smoothstep(0.55, 0.15, Math.abs(d + 1.05)), smoothstep(0.55, 0.15, Math.abs(d - 0.1))) * steepMask(zp) * Math.min(0.6, (1 - XAU) * 1.5));
    c.lerp(cRedDeep, clamp(rutDepth(d, zp) * 2.1, 0, 0.9));
    out.lerp(c, on);
  };
  const stripMesh = strip.toMesh(THREE, paintRoad, 'road');
  const group = {};
  for (const n of ['ParkingLot', 'UpperRoad', 'CoffeeShop', 'Bend', 'CheckInDeck', 'SteepSlope', 'SlipSpot', 'ForestSide', 'CampField', 'Terraces', 'GrassFoot']) {
    group[n] = new THREE.Group();
    group[n].name = n;
    root.add(group[n]);
  }
  {
    const p = stripMesh.geometry.attributes.position;
    const c = stripMesh.geometry.attributes.color;
    const zoneOf = (z) => (z < 1 ? 'GrassFoot' : z < 28 ? 'SteepSlope' : z < 34 ? 'Bend' : z < 51 ? 'UpperRoad' : 'ParkingLot');
    const buf = {};
    for (let i = 0; i < p.count; i += 3) {
      const b = (buf[zoneOf((p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3)] ??= { p: [], c: [] });
      for (let k = i; k < i + 3; k++) {
        b.p.push(p.getX(k), p.getY(k), p.getZ(k));
        b.c.push(c.getX(k), c.getY(k), c.getZ(k));
      }
    }
    for (const [n, b] of Object.entries(buf)) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, stripMesh.material);
      m.name = `${n}_ground`;
      m.receiveShadow = true;
      m.castShadow = true;
      group[n].add(m);
    }
  }

  // ---------- ParkingLot: hàng xe sát vách, chừa một chỗ ----------
  const bikeLooks = [
    { body: 0xb3262e, style: 'scooter', box: true }, { body: 0x23408f, style: 'cub' }, { body: 0x2a2c31, style: 'scooter' },
    { body: 0xc9ccd0, style: 'cub' }, null, { body: 0x8c1f2a, style: 'cub', box: true }, { body: 0x3b6f8f, style: 'scooter' },
    { body: 0x33363c, style: 'cub' }, { body: 0xa89a7c, style: 'scooter' }, { body: 0x1f5a4a, style: 'cub' },
  ];
  const slots = bikeLooks.map((_, i) => {
    const z = 65.0 - i * 1.24;
    const slope = (pathX(z + 0.5) - pathX(z - 0.5));
    const d = Math.max(2.9, halfRight(z) - 1.2);
    const x = pathX(z) + d * Math.sqrt(1 + slope * slope);
    return { x, y: groundY(x, z), z, yaw: Math.PI / 2 - 0.28 };
  });
  bikeLooks.forEach((look, i) => {
    if (!look) return;
    const b = buildParkedBike(THREE, { ...look, name: `parkedBike_${i + 1}` });
    const s = slots[i];
    b.position.set(s.x, s.y, s.z);
    b.rotation.y = s.yaw + (rand() - 0.5) * 0.14;
    group.ParkingLot.add(b);
  });
  root.userData.emptySlot = slots[EMPTY_SLOT];

  // Vách đá vôi sau hàng xe
  const cliff = new THREE.Group();
  for (let i = 0; i < 7; i++) { // khối đá cắm sâu vào sườn, gối lên nhau thành một vách liền
    const z = 69 - i * 1.95;
    const s = (pathX(z + 0.4) - pathX(z - 0.4)) / 0.8;
    const x = pathX(z) + (halfRight(z) + 2.0 + rand() * 0.5) * Math.sqrt(1 + s * s);
    const ry = 3.0 + rand() * 1.2;
    const b = buildBoulder(THREE, { radiusX: 1.9, radiusY: ry, radiusZ: 2.0, mossy: true, baseColor: 0x8b8d8a, warmColor: 0xa79a83, seed: 3200 + i });
    b.position.set(x, pathY(z) - ry * 0.25, z);
    b.rotation.y = rand() * 3;
    cliff.add(b);
  }
  group.ParkingLot.add(bakeGroup(THREE, cliff, 'LimestoneCliff'));

  // ---------- UpperRoad: gờ bê tông thấp bên phía thung lũng (theo ảnh địa hình) ----------
  const curb = new THREE.Group();
  const mCurb = makeMat(THREE, 0xa39a86, { roughness: 0.95 });
  for (let z = 68; z > 35.5; z -= 2.0) {
    const at = (zz) => {
      const s = pathX(zz + 0.4) - pathX(zz - 0.4);
      return pathX(zz) - (halfLeft(zz) - 0.12) * Math.sqrt(1 + (s / 0.8) ** 2);
    };
    const [z0, z1] = [z, z - 1.55];
    const [x0, x1] = [at(z0), at(z1)];
    const [y0, y1] = [groundY(x0, z0), groundY(x1, z1)];
    const len = Math.hypot(x1 - x0, y1 - y0, z1 - z0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.62, len), mCurb);
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2 + 0.12, (z0 + z1) / 2);
    m.lookAt(x1, y1 + 0.12, z1);
    curb.add(m);
  }
  group.UpperRoad.add(bakeGroup(THREE, curb, 'RoadCurb'));

  // ---------- CheckInDeck: sàn check-in xanh lá nhô ra phía ruộng. KHÔNG phải nhà, không mái ----------
  {
    const h = new THREE.Group();
    const green = makeMat(THREE, 0x3fa34d, { roughness: 0.7 }), greenL = makeMat(THREE, 0x55b861, { roughness: 0.7 }), greenD = makeMat(THREE, 0x2c7a3a, { roughness: 0.75 });
    const cx = 2.6, cz = 28.4, deckY = 9.0;
    const box = (w, hh, l, m, x, y, z, rz = 0) => {
      const me = new THREE.Mesh(new THREE.BoxGeometry(w, hh, l), m);
      me.position.set(x, y, z);
      me.rotation.z = rz;
      h.add(me);
    };
    for (let i = 0; i < 9; i++) box(5.6, 0.1, 0.5, i % 2 ? greenL : green, cx, deckY - 0.05, cz - 2.2 + i * 0.55);
    for (const x of [cx - 2.6, cx - 0.2, cx + 2.4]) {
      for (const z of [cz - 2.1, cz + 2.1]) {
        const g0 = groundY(x, z) - 0.35;
        box(0.2, deckY - 0.1 - g0, 0.2, greenD, x, (deckY - 0.1 + g0) / 2, z);
      }
      box(0.16, 0.18, 4.8, greenD, x, deckY - 0.18, cz);
    }
    // Cầu ván nối sàn ra đường
    const rx = pathX(cz) - 2.7, ry = groundY(rx, cz) + 0.05;
    const span = rx - (cx + 2.7), dy = ry - deckY;
    box(Math.hypot(span, dy) + 0.3, 0.1, 1.2, green, cx + 2.7 + span / 2, deckY + dy / 2 - 0.02, cz, Math.atan2(dy, span));
    // Lan can ba phía, chừa lối vào phía đường
    for (const zs of [-2.35, 2.35]) {
      for (let i = 0; i <= 6; i++) box(0.07, 0.95, 0.07, greenD, cx - 2.75 + i * 0.915, deckY + 0.47, cz + zs);
      for (const y of [0.5, 0.95]) box(5.56, 0.07, 0.07, greenL, cx, deckY + y, cz + zs);
    }
    for (let i = 1; i < 5; i++) box(0.07, 0.95, 0.07, greenD, cx - 2.75, deckY + 0.47, cz - 2.35 + i * 0.94);
    for (const y of [0.5, 0.95]) box(0.07, 0.07, 4.7, greenL, cx - 2.75, deckY + y, cz);
    group.CheckInDeck.add(bakeGroup(THREE, h, 'GreenDeck'));
  }

  // ---------- CoffeeShop: quán cà phê ngay bãi đỗ xe. Không tên, không biển ----------
  {
    const h = new THREE.Group();
    const wood = makeMat(THREE, 0x8a6240), woodD = makeMat(THREE, 0x5b4029), plank = makeMat(THREE, 0xb98a56);
    const wall = makeMat(THREE, 0xe0cfa6), roof = makeMat(THREE, 0x9a4b36), rib = makeMat(THREE, 0x7f3b2b), base = makeMat(THREE, 0x9b978c);
    const glass = makeMat(THREE, 0x4a2c1a, { roughness: 0.35 }), cup = makeMat(THREE, 0xf2efe6, { roughness: 0.4 }), stool = makeMat(THREE, 0xc0392f), bulb = makeMat(THREE, 0xffe2a0, { roughness: 0.4 });
    const box = (w, hh, l, m, x, y, z, rx = 0) => {
      const me = new THREE.Mesh(new THREE.BoxGeometry(w, hh, l), m);
      me.position.set(x, y, z);
      me.rotation.x = rx;
      h.add(me);
    };
    const cyl = (rt, rb, hh, seg, m, x, y, z) => {
      const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, hh, seg), m);
      me.position.set(x, y, z);
      h.add(me);
    };
    // Toạ độ riêng: mặt quán nhìn về +Z
    box(5.4, 0.9, 4.0, base, 0, -0.33, 0); // nền xi măng, ăn sâu xuống đất
    box(5.2, 2.5, 0.12, wall, 0, 1.37, -1.85);
    for (const x of [-2.55, 2.55]) box(0.12, 2.5, 2.1, wall, x, 1.37, -0.85);
    box(1.3, 0.8, 0.06, woodD, -1.4, 1.65, -1.77); // kệ sau quầy
    for (let i = 0; i < 5; i++) cyl(0.06, 0.06, 0.2, 6, i % 2 ? cup : glass, -1.85 + i * 0.22, 1.8, -1.68);
    box(3.0, 0.95, 0.55, wood, -0.7, 0.6, -0.45); // quầy pha chế
    box(3.2, 0.08, 0.7, plank, -0.7, 1.11, -0.45);
    for (let i = 0; i < 4; i++) { cyl(0.065, 0.05, 0.16, 6, glass, -1.7 + i * 0.45, 1.23, -0.35); cyl(0.07, 0.07, 0.05, 6, cup, -1.7 + i * 0.45, 1.33, -0.35); }
    for (const x of [-2.5, 0, 2.5]) {
      const p = buildBambooPole(THREE, { height: 2.75, radius: 0.06, segments: 3, bend: 0, dry: true, seed: 3300 + Math.round(x * 10) });
      p.position.set(x, 0, 1.8);
      h.add(p);
    }
    box(6.0, 0.1, 4.9, roof, 0, 2.86, 0.1, 0.09); // mái dốc ra phía trước
    for (let i = 0; i < 13; i++) box(0.1, 0.07, 4.92, rib, -2.88 + i * 0.48, 2.94, 0.1, 0.09);
    box(5.0, 0.03, 0.03, woodD, 0, 2.42, 1.75);
    for (let i = 0; i < 6; i++) cyl(0.055, 0.055, 0.12, 6, bulb, -2.2 + i * 0.88, 2.33, 1.75);
    for (const [tx, tz] of [[1.7, 0.9], [-1.5, 0.95]]) { // bàn thấp, ghế nhựa đỏ
      box(0.75, 0.05, 0.75, plank, tx, 0.62, tz);
      box(0.1, 0.5, 0.1, woodD, tx, 0.37, tz);
      cyl(0.055, 0.045, 0.14, 6, glass, tx + 0.12, 0.72, tz);
      cyl(0.055, 0.045, 0.14, 6, glass, tx - 0.15, 0.72, tz + 0.1);
      for (const sx of [-1, 1]) cyl(0.14, 0.19, 0.34, 6, stool, tx + sx * 0.66, 0.29, tz);
    }
    h.position.set(SHOP.x, SHOP.y, SHOP.z);
    h.rotation.y = SHOP.yaw;
    const wrap = new THREE.Group();
    wrap.add(h);
    group.CoffeeShop.add(bakeGroup(THREE, wrap, 'Cafe'));
  }

  // ---------- SteepSlope: đá dăm, đá cục rải dày ----------
  const pebbleGeo = new THREE.OctahedronGeometry(1, 0);
  const stoneGeo = new THREE.IcosahedronGeometry(1, 0);
  const stoneCols = [0xb9a68a, 0xc8b89c, 0x9d8b72, 0xa3795a, 0x8b8d8a].map(C);
  const dummy = new THREE.Object3D();
  const wallCols = [0x8b8d8a, 0x9b9f9e, 0xb0a793, 0x7e837c].map(C);
  const scatter = (geo, n, name, place, cols = stoneCols) => {
    const im = new THREE.InstancedMesh(geo, makeMat(THREE, 0xffffff, { roughness: 0.93 }), n);
    im.name = name;
    for (let i = 0; i < n; i++) {
      const { x, z, r } = place(i);
      dummy.position.set(x, groundY(x, z) + r * 0.22, z);
      dummy.scale.set(r * (0.85 + rand() * 0.5), r * (0.6 + rand() * 0.35), r * (0.85 + rand() * 0.5));
      dummy.rotation.set(rand() * 0.5, rand() * 6.28, rand() * 0.5);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
      im.setColorAt(i, cols[Math.floor(rand() * cols.length)]);
    }
    im.castShadow = true;
    im.receiveShadow = true;
    return im;
  };
  // Bán kính ~1.5–12,5 cm, tức cỡ đá 3–25 cm
  group.SteepSlope.add(
    scatter(pebbleGeo, 1080, 'Gravel', () => {
      const z = 1.5 + Math.pow(rand(), 0.9) * 28;
      return { x: pathX(z) + (rand() - 0.5) * 4.7, z, r: 0.025 + rand() * 0.045 };
    }),
    scatter(stoneGeo, 290, 'Cobbles', () => {
      const z = 1.5 + rand() * 27;
      return { x: pathX(z) + (rand() - 0.5) * 4.9, z, r: 0.065 + Math.pow(rand(), 1.8) * 0.06 };
    })
  );
  if (xau < 1) for (const m of group.SteepSlope.children) if (m.isInstancedMesh) m.count = Math.round(m.count * xau); // bớt viên, giữ nguyên thứ tự ngẫu nhiên của các vật khác
  group.UpperRoad.add(
    scatter(pebbleGeo, 300, 'RoadGravel', () => {
      const z = 31 + rand() * 38;
      return { x: pathX(z) + (rand() - 0.5) * 4.6, z, r: 0.02 + rand() * 0.035 };
    })
  );

  // ---------- SlipSpot: các viên rời, mỗi viên một mesh để cho lăn khi bánh xe đè lên ----------
  const loose = new THREE.Group();
  loose.name = 'LooseStones';
  for (let i = 0; i < 36; i++) {
    const a = rand() * Math.PI * 2;
    const rr = Math.sqrt(rand());
    const x = SLIP_SPOT[0] + Math.cos(a) * rr * 1.7;
    const z = SLIP_SPOT[2] + Math.sin(a) * rr * 2.4;
    const r = 0.05 + rand() * 0.075;
    const m = new THREE.Mesh(stoneGeo, makeMat(THREE, [0xb9a68a, 0xc8b89c, 0x9d8b72, 0xa3795a][i % 4], { roughness: 0.93 }));
    m.name = `loose_${i + 1}`;
    m.position.set(x, groundY(x, z) + r * 0.5, z);
    m.scale.set(r * 1.1, r * 0.85, r);
    m.rotation.set(rand() * 3, rand() * 3, rand() * 3);
    m.castShadow = true;
    m.userData = { radius: r, rest: m.position.toArray() };
    if (i < 36 * xau) loose.add(m);
  }
  group.SlipSpot.add(loose);
  const anchor = new THREE.Object3D();
  anchor.name = 'SlipSpot_anchor';
  anchor.position.set(SLIP_SPOT[0], groundY(SLIP_SPOT[0], SLIP_SPOT[2]), SLIP_SPOT[2]);
  group.SlipSpot.add(anchor);

  // ---------- ForestSide: rừng và bụi lấn ra đường ----------
  const forest = new THREE.Group();
  const leaf = [[0x2f5a34, 0x3f6f3a, 0x55803d], [0x376638, 0x4a7738, 0x628a42], [0x2f5a34, 0x447239, 0x5b8640]];
  let ti = 0;
  const nearShop = (x, z, r) => Math.hypot(x - SHOP.x, z - SHOP.z) < r;
  const putTree = (x, z, s) => {
    if (nearShop(x, z, 6.6)) return;
    const t = buildTree(THREE, { scale: s, seed: 3400 + ti, foliageColors: leaf[ti % 3], crownSpread: 1.15 });
    t.position.set(x, groundY(x, z) - 0.12 * s, z);
    t.rotation.y = rand() * 6.28;
    forest.add(t);
    ti++;
  };
  for (let i = 0; i < 28; i++) { // sau đường trên và quanh khúc cua
    const z = 20 + (i / 28) * 54 + (rand() - 0.5) * 1.5;
    const s = (pathX(z + 0.4) - pathX(z - 0.4)) / 0.8;
    const row = i % 3;
    const d = halfRight(z) + 3.4 + lotMask(z) * 2.4 + row * 3.6 + rand() * 1.6;
    putTree(pathX(z) + d * Math.min(1.6, Math.sqrt(1 + s * s)), z, 1.9 + rand() * 0.8 + row * 0.25);
  }
  for (let i = 0; i < 12; i++) { // nửa dưới dốc: cây lùi xa để chừa tầm nhìn tới Mắt Thần
    const z = -3 + i * 1.95;
    putTree(pathX(z) + 11.5 + rand() * 6, z, 1.7 + rand() * 0.7);
  }
  for (let i = 0; i < 9; i++) putTree(-37 - rand() * 9, 4 + i * 6.2, 2.0 + rand() * 0.8); // rìa rừng bên trái
  for (const [x, z, s] of [[-8.2, 24.5, 1.5], [-1.5, 18.6, 1.3], [-24.5, 14.5, 1.6]]) putTree(x, z, s);
  const bushCol = [0x2f5a34, 0x3f6f3a, 0x55803d, 0x6d8540];
  for (let i = 0; i < 28; i++) {
    const right = i % 3 !== 0;
    const z = right ? 3 + rand() * 48 : 5 + rand() * 42;
    const s = (pathX(z + 0.4) - pathX(z - 0.4)) / 0.8;
    const k = Math.min(1.7, Math.sqrt(1 + s * s));
    const low = right && z < 25; // nửa dưới: bụi thấp, lùi ra để không che máy và Mắt Thần
    const x = right ? pathX(z) + (halfRight(z) + (low ? 1.3 : 0.35) + rand() * 1.5) * k : pathX(z) - (halfLeft(z) + 1.0 + rand() * 2.2) * k;
    if (!right && z > 24.5 && z < 33) continue; // chừa sàn check-in
    if (nearShop(x, z, 5.4)) continue;
    const b = buildShrubCluster(THREE, { count: 4, scale: low ? 0.8 + rand() * 0.45 : right ? 1.2 + rand() * 0.7 : 0.9 + rand() * 0.5, colors: bushCol, seed: 3500 + i });
    b.position.set(x, groundY(x, z) - 0.08, z);
    forest.add(b);
  }
  group.ForestSide.add(bakeGroup(THREE, forest, 'ForestAndShrubs'));

  // ---------- CampField: lều chóp trắng, tường đá thấp ----------
  {
    const g = new THREE.Group();
    const canvas = makeMat(THREE, 0xeef1ee, { roughness: 0.9 }), canvas2 = makeMat(THREE, 0xdfe3dc, { roughness: 0.9 }), door = makeMat(THREE, 0x6b6656);
    for (const [x, z, s] of [[-16.6, 12.2, 1], [-13.6, 13.4, 1.05], [-10.4, 13.2, 0.95], [-8.2, 11.0, 1], [-15.6, 8.0, 1.05], [-11.0, 7.4, 1]]) {
      const t = new THREE.Group();
      const wall = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.45, 0.5, 9), canvas2);
      wall.position.y = 0.22;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 1.5, 1.55, 9), canvas);
      top.position.y = 1.24;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 5), door);
      pole.position.y = 2.1;
      const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.42, 1.15, 3), door);
      dr.position.set(0, 0.56, 1.3);
      dr.scale.z = 0.5;
      dr.rotation.x = -0.32;
      t.add(wall, top, pole, dr);
      t.position.set(x, groundY(x, z), z);
      t.rotation.y = 0.9 + rand() * 0.5;
      t.scale.setScalar(s);
      g.add(t);
    }
    const n = 11;
    for (let i = 0; i < n; i++) { // tường khép quanh bãi, chừa một lối vào phía dốc
      if (i === 0) continue;
      const a0 = (i / n) * Math.PI * 2 - 0.28, a1 = ((i + 1) / n) * Math.PI * 2 - 0.28;
      const p = [a0, a1].map((a) => [CAMP.x + Math.cos(a) * CAMP.rx, CAMP.z + Math.sin(a) * CAMP.rz]);
      const len = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]);
      const k = 2.0; // đá to hơn, ít viên hơn
      const w = buildStoneWall(THREE, { length: len / k, height: 0.36, thickness: 0.24, courses: 2, seed: 3600 + i });
      const mx = (p[0][0] + p[1][0]) / 2, mz = (p[0][1] + p[1][1]) / 2;
      w.scale.setScalar(k);
      w.position.set(mx, groundY(mx, mz) - 0.1, mz);
      w.rotation.y = -Math.atan2(p[1][1] - p[0][1], p[1][0] - p[0][0]);
      g.add(w);
    }
    group.CampField.add(bakeGroup(THREE, g, 'TentsAndWall'));
  }

  // ---------- Terraces: bờ đá và gốc ngô khô ----------
  {
    const edge = [];
    for (let q = 2; q <= 7; q++) {
      for (let x = -36; x < -8; x += 0.62) {
        // tìm z nơi mặt ruộng bước lên bậc q
        for (let z = 18; z < 47; z += 0.35) {
          if (terraceMask(x, z) < 0.55) continue;
          const a = valleyHeight(x, z), b = valleyHeight(x, z + 0.35);
          if (a < (q - 0.5) * TERRACE_STEP && b >= (q - 0.5) * TERRACE_STEP) { edge.push([x, z]); break; }
        }
      }
    }
    group.Terraces.add(scatter(stoneGeo, Math.min(edge.length, 150), 'TerraceStones', (i) => {
      const [x, z] = edge[Math.floor((i / Math.min(edge.length, 150)) * edge.length)];
      return { x: x + (rand() - 0.5) * 0.4, z: z + (rand() - 0.5) * 0.4, r: 0.26 + rand() * 0.2 };
    }, wallCols));
    const stubGeo = new THREE.CylinderGeometry(0.03, 0.05, 0.42, 3, 1, true);
    const spots = [];
    for (let x = -34; x < -9; x += 1.05) for (let z = 21; z < 45; z += 1.5) if (terraceMask(x, z) > 0.8 && toPath(x, z).d < -9) spots.push([x + (rand() - 0.5) * 0.4, z + (rand() - 0.5) * 0.5]);
    const im = new THREE.InstancedMesh(stubGeo, makeMat(THREE, 0xc6ae78, { side: THREE.DoubleSide }), spots.length);
    im.name = 'CornStubble';
    spots.forEach(([x, z], i) => {
      dummy.position.set(x, groundY(x, z) + 0.15, z);
      dummy.scale.setScalar(0.8 + rand() * 0.7);
      dummy.rotation.set((rand() - 0.5) * 0.7, rand() * 6, (rand() - 0.5) * 0.7);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    });
    group.Terraces.add(im);
  }

  // ---------- GrassFoot: đường mòn toả nhánh, đá tai mèo ----------
  {
    const tr = [
      [1.6, [[1.9, 2.4], [1.3, -1], [0.7, -4.5], [0.7, -6], [0.4, Z_SEAM]], true],
      [0.9, [[1.5, 0.4], [-1.8, -2.6], [-6.5, -4.6], [-12, -5.2]]],
      [0.9, [[1.7, 1.2], [4.8, -2.0], [8.5, -4.8], [11.5, -7.4]]],
      [0.8, [[2.0, 2.6], [-1.8, 3.2], [-4.4, 6.2], [-4.9, 8.8]]],
    ];
    tr.forEach(([w, pts, open], i) => group.GrassFoot.add(buildRibbon(THREE, { pts, width: w, groundY, seed: 3700 + i, openEnd: !!open, name: `footTrail_${i + 1}` })));
    const g = new THREE.Group();
    for (const [cx, cz, n] of [[-3.8, -0.6, 4], [5.6, -0.8, 4], [-8.5, -1.6, 4], [9.8, -2.2, 3], [-15, -3, 4], [-2.6, 5.4, 3]]) {
      for (let i = 0; i < n; i++) {
        const x = cx + (rand() - 0.5) * 2.4, z = cz + (rand() - 0.5) * 1.5, r = 0.2 + rand() * 0.32;
        const b = buildBoulder(THREE, { radiusX: r, radiusY: r * (1.2 + rand() * 0.9), radiusZ: r * 0.75, mossy: false, baseColor: 0x8b8d8a, warmColor: 0xa3a297, seed: 3750 + Math.floor(rand() * 900) });
        b.position.set(x, groundY(x, z) - r * 0.3, z);
        b.rotation.y = rand() * 3;
        g.add(b);
      }
    }
    group.GrassFoot.add(bakeGroup(THREE, g, 'CatEarRocks'));
  }

  // ---------- Núi đá vôi bao quanh: vòm tròn đầu tù ----------
  root.add(
    buildKarstRange(
      THREE,
      [
        { x: -66, z: 30, radiusX: 24, radiusZ: 32, height: 34, cliffExposure: 0.3, hazeAmount: 0.06, seed: 3801 },
        { x: -62, z: -14, radiusX: 19, radiusZ: 20, height: 25, cliffExposure: 0.22, hazeAmount: 0.1, seed: 3802 },
        { x: 47, z: 46, radiusX: 27, radiusZ: 30, height: 40, cliffExposure: 0.36, hazeAmount: 0.02, seed: 3803 },
        { x: 42, z: 8, radiusX: 19, radiusZ: 20, height: 25, cliffExposure: 0.26, hazeAmount: 0.03, seed: 3804 },
        { x: 14, z: 92, radiusX: 30, radiusZ: 20, height: 36, y: 6, cliffExposure: 0.34, hazeAmount: 0.04, seed: 3805 },
        { x: -40, z: 98, radiusX: 26, radiusZ: 20, height: 34, y: 4, cliffExposure: 0.3, hazeAmount: 0.08, seed: 3806 },
      ],
      { name: 'SurroundingKarsts', bellExponent: 1.36, ridgeStrength: 0.2, canopyTufts: false }
    )
  );

  root.userData.groundY = groundY;
  return root;
}
