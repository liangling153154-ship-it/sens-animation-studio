/** Mặt bằng đồi cỏ Ba Quáng. 1 đơn vị = 1 m. Gốc = giữa bãi ngắm trên đỉnh đồi.
 *  -Z nhìn về đỉnh nón, +X về phía nhà mái đỏ, -X là thung lũng ruộng. y = 0 là đáy thung lũng, bãi ngắm cao khoảng 92. */
import { fbm2D, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
export const nh = (x, z, k) => fbm2D(x + 900, z + 900, k) - 0.5;
/** Chia đường gãy [x, z, y] thành đường cong mềm, bước b mét. */
export const cong = (P, b = 8) => { const kq = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], c = P[i], d = P[i + 1], e = P[min(P.length - 1, i + 2)], n = max(1, Math.round(Math.hypot(d[0] - c[0], d[1] - c[1]) / b)); for (let k = 0; k < n + (i === P.length - 2 ? 1 : 0); k++) { const t = k / n; kq.push(c.map((_, q) => 0.5 * (2 * c[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * c[q] + 4 * d[q] - e[q]) * t * t + (3 * c[q] - a[q] - 3 * d[q] + e[q]) * t ** 3))); } } return kq; };

// ==================== SỐNG ĐỒI ====================
// Mỗi quả đồi là một sống [x, z, y], dốc s hai bên, đỉnh bo tròn bán kính r. xu: độ gồ ghề. k: độ mềm chỗ hai đồi gặp nhau.
const YEN = [126, 106, 67]; // yên ngựa, nơi các lối mòn gặp nhau
export const NHA = { x: 262, z: 60, y: 60, yaw: -1.96 }, MOM = { x: 192, z: 188, y: 84 }, DINH = { x: 95, z: -400, y: 226 }, BAI = { x: 0, z: 0, y: 92 }, DOI_MON = { x: 66, z: 226, y: 113 };
const SONG = [
  { ten: 'ngam', s: 0.6, r: 25, xu: 0.7, k: 16, P: [[-235, 118, 20], [-160, 66, 56], [-95, 28, 78], [-42, 6, 89], [0, 0, 92], [40, 8, 91], [82, 32, 84], [112, 68, 74], YEN] },
  { ten: 'mon', s: 0.72, r: 17, xu: 0.7, k: 15, P: [YEN, [112, 134, 70], [94, 172, 88], [74, 208, 109], [66, 226, 113], [60, 262, 105], [52, 316, 78], [40, 380, 40]] },
  { ten: 'mom', s: 0.62, r: 26, xu: 0.8, k: 16, P: [YEN, [158, 146, 74], [192, 188, 84], [236, 232, 74], [280, 290, 44]] },
  { ten: 'nha', s: 0.55, r: 23, xu: 0.7, k: 15, P: [YEN, [170, 98, 62], [220, 78, 59], [262, 60, 60], [300, 24, 59], [330, -18, 53], [352, -66, 38], [366, -112, 20]] },
  { ten: 'vach', s: 1.18, r: 15, xu: 1.7, k: 9, P: [[232, 150, 84], [268, 128, 108], [312, 116, 124], [362, 98, 121], [412, 74, 108], [466, 40, 90], [520, -10, 66]] },
  // đỉnh nón và các nhánh
  { ten: 'nonTrai', s: 0.86, r: 11, xu: 1.2, k: 12, P: [[95, -400, 211], [70, -392, 196], [44, -380, 172], [16, -366, 154], [-22, -346, 126], [-66, -322, 96], [-112, -298, 66], [-160, -270, 34]] },
  { ten: 'nonTruoc', s: 0.74, r: 13, xu: 0.8, k: 15, P: [[95, -400, 210], [88, -366, 176], [74, -326, 132], [48, -284, 98], [10, -252, 80], [-34, -230, 72], [-76, -220, 52], [-124, -206, 24]] },
  { ten: 'nonPhai', s: 1.22, r: 24, xu: 2, k: 10, P: [[95, -400, 208], [122, -404, 208], [152, -402, 202], [180, -396, 184], [202, -388, 142], [228, -374, 92], [250, -360, 50]] },
  { ten: 'chom', s: 1.75, r: 11, xu: 0.8, k: 7, P: [[97, -401, 236], [91, -400, 235]] },
  { ten: 'rang', s: 1.45, r: 7, xu: 1.2, k: 7, P: [[8, -360, 180], [1, -357, 177]] },
  // răng đá và sườn nâu bên phải
  { ten: 'rangPhai', s: 1.12, r: 7, xu: 1.6, k: 9, P: [[262, -330, 142], [272, -326, 136], [300, -318, 118]] },
  { ten: 'suon', s: 0.64, r: 20, xu: 0.9, k: 16, P: [[88, -96, 34], [140, -112, 62], [206, -142, 92], [280, -180, 122], [350, -206, 146], [420, -214, 158], [500, -200, 140], [580, -170, 100]] },
  { ten: 'suonXa', s: 0.9, r: 12, xu: 1.2, k: 12, P: [[350, -206, 140], [360, -262, 150], [372, -318, 168], [400, -372, 146], [420, -430, 96]] },
].map((o) => { const Q = cong(o.P); return { ...o, Q, x0: min(...Q.map((p) => p[0])), x1: max(...Q.map((p) => p[0])), z0: min(...Q.map((p) => p[1])), z1: max(...Q.map((p) => p[1])), cao: max(...Q.map((p) => p[2])) }; });
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
/** Độ cao một sống tại (x, z), -99 nếu quá xa. */
const songCao = (o, x, z, san) => { const bx = max(o.x0 - x, 0, x - o.x1), bz = max(o.z0 - z, 0, z - o.z1); if (o.cao - o.s * (Math.hypot(bx, bz) - o.r) < san - 20) return -99; let y = -99; const Q = o.Q; for (let i = 0; i < Q.length - 1; i++) { const a = Q[i], b = Q[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = kep(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), px = x - a[0] - dx * t, pz = z - a[1] - dz * t, h = a[2] + (b[2] - a[2]) * t - o.s * (Math.sqrt(px * px + pz * pz + o.r * o.r) - o.r); if (h > y) y = h; }
  return y; };

// ==================== NÚI XA ====================
// [x, z, nửa rộng x, nửa rộng z, cao, tròn (1) hay nhọn (0), rừng phủ tới đâu (0 đến 1)]
export const NUI = [[-415, -575, 165, 150, 212, 0, 0.45], [-312, -492, 82, 80, 126, 0, 0.12], [-590, -440, 160, 150, 196, 1, 0.55], [-455, -400, 70, 70, 92, 1, 0.5], [-95, -790, 170, 150, 190, 1, 0.62], [70, -720, 130, 120, 168, 0, 0.8], [236, -720, 160, 150, 214, 1, 0.9], [430, -620, 150, 150, 206, 0, 0.75], [600, -470, 160, 160, 212, 1, 0.8], [-720, -200, 150, 170, 172, 1, 0.7], [-690, 90, 160, 160, 190, 0, 0.6], [-520, 330, 160, 150, 168, 1, 0.6],
  [-170, 560, 190, 130, 150, 1, 0.35], [70, 620, 160, 140, 132, 1, 0.5], [310, 560, 170, 150, 156, 0, 0.4], [520, 430, 170, 150, 170, 1, 0.5], [690, 210, 160, 170, 178, 0, 0.6], [740, -80, 150, 160, 196, 1, 0.7], [-330, 210, 80, 74, 62, 1, 0.3]];
{ const r = mulberry32(73); for (let i = 0; i < 118; i++) { const a = (i / 118) * 2 * PI + 0.1 * r(), d = 960 + 2700 * r() ** 1.2, k = lerp(0.95, 1.9, ss(900, 3400, d)), R = (100 + 85 * r()) * k; NUI.push([cos(a) * d, sin(a) * d, R, R * (0.8 + 0.4 * r()), (125 + 110 * r()) * k, r() < 0.55 ? 0 : 1, 1]); } }
/** [cao so với nền, chỉ số núi, tỉ lệ độ cao]. */
export const nuiXa = (x, z) => { let y = 0, k = -1, h0 = 1; for (let i = 0; i < NUI.length; i++) { const [a, b, rx, rz, h, t] = NUI[i], u = (x - a) / rx, v = (z - b) / rz, q0 = u * u + v * v; if (q0 > 1.6) continue; const q = Math.sqrt(q0) * (1 + 0.24 * nh(x / 46, z / 46, 11)); if (q >= 1) continue; const c = h * (t ? (1 - q ** 2.2) ** 0.8 : (1 - q ** 1.22) ** 1.1); if (c > y) { y = c; k = i; h0 = h; } } return [y, k, y / h0]; };

// ==================== THUNG LŨNG ====================
const GO = [[-196, -372, 48, 24], [-256, -318, 40, 18], [-150, -430, 34, 15], [-300, -240, 46, 16]]; // gò bậc thang
const nen = (x, z) => { let y = 5 + 7 * nh(x / 150, z / 150, 7); for (const [a, b, R, h] of GO) { const d = Math.hypot(x - a, (z - b) * 1.15) / R; if (d < 1) { const c = h * (1 - d ** 1.6); y += Math.floor(c / 2.4) * 2.4 + 2.4 * ss(0.72, 1, (c / 2.4) % 1); } } return y; };
export const DUONG_XA = [cong([[-760, -20], [-600, -120], [-500, -236], [-392, -306], [-300, -390], [-232, -470], [-206, -560], [-196, -640], [-228, -720], [-262, -860]], 7), cong([[-60, 470], [60, 440], [190, 420], [300, 396], [380, 330], [470, 270], [600, 330], [720, 420]], 7), cong([[400, -60], [432, -110], [480, -80], [560, 20], [590, 120], [520, 230], [470, 270]], 7)];

/** Hõm khoét vào sườn [x, z, bán kính, sâu]: mặt trước vai phải đỉnh nón, nơi đá lộ và bụi mọc dày. */
const HOM = [[136, -352, 40, 19], [168, -340, 34, 12], [58, -352, 20, 9], [38, -338, 18, 7]];
/** Nền san phẳng [x, z, cao, bán kính, viền]. */
const PHANG = [[NHA.x, NHA.z, NHA.y, 10, 9]];
/** Độ cao mặt đất. */
export function dat(x, z) {
  let y = nen(x, z); const [n] = nuiXa(x, z); y += n; if (x < -420 || x > 720 || z < -620 || z > 520) return y;
  for (const o of SONG) { let h = songCao(o, x, z, y); if (h < -50) continue; const sau = kep((o.cao - h) / 40); h += o.xu * (5.5 * nh(x / 34, z / 34, 3) + 3 * nh(x / 13, z / 13, 5)) * ss(0.1, 0.9, sau); y = smax(y, h, o.k); }
  for (const [a, b, R, s] of HOM) { const q = Math.hypot(x - a, z - b) / R; if (q < 1) y -= s * (1 - q * q) ** 2; } for (const [a, b, c, R, v] of PHANG) { const q = Math.hypot(x - a, z - b); if (q < R + v) y = lerp(c, y, ss(R, R + v, q)); }
  return y;
}
export const matBuoc = dat;
/** Lõm (dương) hay lồi (âm): khe đồi thì mọc bụi, sống đồi thì cỏ cháy trước. */
export const lom = (x, z, y = dat(x, z), b = 11) => (dat(x + b, z) + dat(x - b, z) + dat(x, z + b) + dat(x, z - b)) / 4 - y;

// ==================== LỐI MÒN ====================
/** [nửa rộng, điểm [x, z]...]: đất trắng lộ ra giữa cỏ. */
export const LOI = [
  [0.95, cong([[-150, 58], [-94, 29], [-60, 12], [-38, 9], [-14, 8.5], [10, 9.5], [38, 13], [80, 35], [108, 68], [124, 104]], 3)],
  [0.8, cong([[124, 104], [116, 126], [108, 146], [99, 160], [97, 176], [86, 190], [82, 205], [71, 217], [66, 226]], 2.5)],
  [0.7, cong([[124, 104], [140, 124], [156, 142], [168, 162]], 3)],
  [0.75, cong([[124, 104], [146, 107], [172, 99], [196, 91], [220, 80], [238, 70.5], [248, 64.5], [251, 61], [253.3, 59.1]], 3)],
  [0.7, cong([[253, 58], [255.6, 53], [259.8, 48.3], [268, 45], [283, 38], [300, 26], [318, 2], [331, -22]], 3)],
  [0.5, cong([[262, 78], [300, 84], [350, 66], [400, 40], [440, -10], [434, -80]], 3)],
];
/** Bãi cỏ bị giẫm: [x, z, bán kính x, bán kính z, đất trọc 0 đến 1]. */
export const GIAM = [[0, 5, 21, 8.5, 0.55], [-32, 8, 13, 6, 0.25], [28, 10, 14, 5, 0.3], [124, 104, 7, 6, 0.9], [66, 226, 7, 7, 0.6], [251, 58, 13, 9, 0.7], [262, 60, 9.5, 9.5, 1], [292, 30, 15, 7, 0.2], [320, -4, 10, 9, 0.2]];
const cachLoi = (x, z) => { let d = 99; for (const [w, P] of LOI) for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (abs(a[0] - x) > 14 || abs(a[1] - z) > 14) continue; const dx = b[0] - a[0], dz = b[1] - a[1], t = kep(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)); d = min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - w); } return d; };
/** Cỏ bị giẫm tới mức nào (0 cỏ cao, 1 trơ đất). */
export const bigiam = (x, z) => { let k = ss(1.3, 0, cachLoi(x, z)); for (const [a, b, rx, rz] of GIAM) { const q = Math.hypot((x - a) / rx, (z - b) / rz) + 0.5 * nh(x / 4, z / 4, 51); k = max(k, ss(1.05, 0.72, q)); } return k; };
export const SAN_TRON = { x: -60, z: 13.4, R: 4.1 };
