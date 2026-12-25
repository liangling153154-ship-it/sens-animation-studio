/** Mặt bằng hồ Thang Hen, tháng 9 nước đầy. 1 đơn vị = 1 mét, +X đông, -Z bắc, y = 0 là mặt nước.
 *  Gốc toạ độ: 22.7589553, 106.2945095. Đường bờ và vị trí núi đo trên ảnh vệ tinh; dáng núi làm tròn cho hợp phim. */
import { fbm2D, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
export const nh = (x, z, k) => fbm2D(x + 900, z + 900, k) - 0.5;
export const huongDo = (b) => [sin((b * PI) / 180), -cos((b * PI) / 180)]; // độ la bàn → [x, z]
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);

// ==================== HỒ ====================
const MOC_BO = [[-690, -400], [-540, -380], [-440, -380], [-335, -285], [-305, -225], [-220, -185], [-140, -210], [-45, -190], [25, -190], [45, -115], [65, -25], [95, 15], [145, 75], [145, 150], [135, 205], [175, 255], [235, 315], [265, 365], [225, 385], [175, 340], [125, 280], [80, 235], [-5, 200], [-55, 135], [-130, 55], [-175, -25], [-230, -110], [-300, -185], [-385, -210], [-475, -235], [-595, -285], [-675, -345]];
/** Đường bờ đã làm mượt, các điểm cách nhau chừng 7 m. */
export const BO = MOC_BO.flatMap((_, i) => { const n = MOC_BO.length, P = (k) => MOC_BO[(i + k + n) % n], N = max(3, Math.round(Math.hypot(P(1)[0] - P(0)[0], P(1)[1] - P(0)[1]) / 7)); return Array.from({ length: N }, (_, k) => [0, 1].map((e) => cat(P(-1)[e], P(0)[e], P(1)[e], P(2)[e], k / N))).map(([x, z]) => [x + 5 * nh(x / 16, z / 16, 3), z + 5 * nh(x / 16 + 9, z / 16, 4)]); });
const thoHo = (x, z) => { let m = 1e9, trong = false; for (let i = 0, n = BO.length; i < n; i++) { const [a, b] = BO[i], [c, d] = BO[(i + 1) % n], u = c - a, v = d - b, t = kep(((x - a) * u + (z - b) * v) / (u * u + v * v)), p = x - a - t * u, q = z - b - t * v; m = min(m, p * p + q * q); if (b > z !== d > z && x < (u * (z - b)) / v + a) trong = !trong; } return Math.sqrt(m) * (trong ? -1 : 1); };
const OX = -920, OZ = -620, OB = 5, NX = 280, NZ = 240, LUOI = new Float32Array(NX * NZ); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) LUOI[j * NX + i] = thoHo(OX + i * OB, OZ + j * OB);
/** Khoảng cách tới bờ hồ: dương trên cạn, âm dưới nước. */
export function cachHo(x, z) { const x1 = kep(x, OX, OX + (NX - 1.01) * OB), z1 = kep(z, OZ, OZ + (NZ - 1.01) * OB), u = (x1 - OX) / OB, v = (z1 - OZ) / OB, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = (a, b) => LUOI[b * NX + a]; return lerp(lerp(o(i, j), o(i + 1, j), f), lerp(o(i, j + 1), o(i + 1, j + 1), f), g) + Math.hypot(x - x1, z - z1); }
/** 1 ở bờ đông (bãi cỏ, khu nhà), 0 ở bờ tây và chân tháp đá. */
const GIUA = [[-900, 200], [-190, 60], [-150, -20], [0, -50], [100, 0], [200, 60], [300, 170], [365, 250], [600, 330]]; const giuaHo = (z) => { let i = 0; while (i < GIUA.length - 2 && z > GIUA[i + 1][0]) i++; const [a, b] = GIUA[i], [c, d] = GIUA[i + 1]; return lerp(b, d, kep((z - a) / (c - a))); };
export const boDong = (x, z) => ss(0, 26, x - giuaHo(z)) * ss(-205, -165, z) * ss(420, 340, z);

// ==================== NÚI ====================
/** Tháp đá vách trắng: tâm, chiều cao. Dựng riêng ở nui.mjs, ở đây chỉ có phần chân. */
export const THAP = { x: -165, z: -292, cao: 166 };
/** Các quả núi: [x, z, cao, bán kính chân, độ bầu]. */
export const NUI = [
  [THAP.x - 6, THAP.z - 8, 74, 190, 1.7], [66, -345, 134, 205, 2], [262, -330, 186, 230, 2], [110, -690, 190, 260, 2], [-60, -520, 120, 190, 2], // bắc
  [-372, 6, 176, 208, 2.2], [-300, 150, 150, 190, 2.1], [-545, -60, 214, 230, 2], [-590, 280, 196, 260, 2], [-810, 90, 270, 300, 2], [-395, -80, 104, 130, 2], // sống núi bờ tây
  [-812, -322, 204, 172, 2.3], [-985, -500, 176, 190, 2.3], [-1210, -640, 262, 230, 2.4], [-430, -570, 150, 210, 2], [-777, -498, 172, 158, 1.75], [-1169, -905, 205, 200, 1.75], [-1420, -900, 250, 260, 2.3], // khe chữ V và thuỳ tây bắc
  [-20, 372, 142, 190, 2], [140, 560, 168, 210, 2], [410, 176, 152, 196, 2.2], [470, 560, 190, 230, 2.2], [640, 330, 176, 210, 2], [300, 760, 210, 260, 2], // nam, đông nam
  [620, -210, 158, 210, 2.2], [780, 40, 170, 200, 2], [560, -560, 200, 260, 2], [980, -260, 210, 260, 2.2], [960, 260, 200, 260, 2],
];
{ let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 118; i++) { const a = (i / 118) * 2 * PI * 5 + r(), d = lerp(1250, 3300, r()); NUI.push([-100 + cos(a) * d, sin(a) * d, lerp(170, 330, r()) * lerp(1, 1.35, ss(1500, 3300, d)), lerp(170, 290, r()), 2.2]); } }
const O = 240, H = new Map(); NUI.forEach((n) => { const R = n[3] * 1.25; for (let a = Math.floor((n[0] - R) / O); a <= Math.floor((n[0] + R) / O); a++) for (let b = Math.floor((n[1] - R) / O); b <= Math.floor((n[1] + R) / O); b++) { const k = `${a},${b}`; (H.get(k) ?? H.set(k, []).get(k)).push(n); } });
const nuiTai = (x, z) => { let m = 0; for (const [a, b, h, R, p] of H.get(`${Math.floor(x / O)},${Math.floor(z / O)}`) ?? []) { const dx = x - a, dz = z - b, d = Math.hypot(dx, dz) || 1, q = d / (R * (1 + 0.42 * nh((dx / d) * 1.3 + a, (dz / d) * 1.3 + b, 5))); if (q >= 1) continue; const c = h * (1 - q ** p) ** 1.12 * (1 + 0.24 * nh(x / 62, z / 62, 6) * q); m = c > m ? c + 0.12 * m * (1 - m / (c + 1e-3)) : m + 0.12 * c * (1 - c / (m + 1e-3)); } return m; };

// ==================== ĐƯỜNG BÊ TÔNG ====================
const MOC_DUONG = [[372, 22, 29], [330, 26, 28], [289, 22, 26.5], [250, 34, 24], [214, 62, 20], [189, 102, 15.5], [178, 150, 12.4], [191, 206, 10.6], [234, 264, 10], [290, 330, 11.5], [360, 356, 15], [430, 370, 18]];
/** Tim đường, mỗi 2 m một điểm: { x, y, z, hx, hz }. */
export const DUONG = []; { for (let i = 0; i < MOC_DUONG.length - 1; i++) { const P = (k) => MOC_DUONG[kep(i + k, 0, MOC_DUONG.length - 1)], n = Math.round(Math.hypot(P(1)[0] - P(0)[0], P(1)[1] - P(0)[1]) / 2); for (let k = 0; k < n; k++) { const [x, z, y] = [0, 1, 2].map((e) => cat(P(-1)[e], P(0)[e], P(1)[e], P(2)[e], k / n)); DUONG.push({ x, y, z }); } } DUONG.forEach((p, i) => { const a = DUONG[max(0, i - 1)], b = DUONG[min(DUONG.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z); p.hx = (b.x - a.x) / L; p.hz = (b.z - a.z) / L; }); }
/** [cách tim đường, cao mặt đường] */
export function ganDuong(x, z) { if (x < 140 || x > 470 || z < -30 || z > 410) return [99, 0]; let m = 1e9, k = 0; for (let i = 0; i < DUONG.length; i += 1) { const p = DUONG[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; k = i; } } const p = DUONG[k], t = (x - p.x) * p.hx + (z - p.z) * p.hz, q = DUONG[kep(k + Math.sign(t), 0, DUONG.length - 1)]; return [abs((x - p.x) * p.hz - (z - p.z) * p.hx), lerp(p.y, q.y, min(1, abs(t) / 2))]; }

// ==================== CAO ĐỘ ====================
function nen(x, z) {
  const s = cachHo(x, z); if (s < 0) return max(-5, s * 0.42 - 0.12);
  const d = boDong(x, z), dong = 0.32 + 0.15 * min(s, 80) + 9.5 * ss(12, 62, s) + 0.02 * max(0, s - 80), tay = 0.3 + 0.1 * min(s, 60) + 0.03 * max(0, s - 60), n = nuiTai(x, z) * ss(1, lerp(24, 60, d), s);
  let y = lerp(tay, dong, d); y = max(y, n) + 0.35 * min(y, n) * (1 - abs(y - n) / (y + n + 1e-3)); y += (0.5 * nh(x / 9, z / 9, 8) + 1.6 * nh(x / 34, z / 34, 9)) * ss(2, 16, s);
  const [k, h] = ganDuong(x, z); if (k < 20) y = lerp(h - 0.1, y, ss(3.1, 19, k)); return y;
}
/** Cao độ mặt đất. Hai bên lối bậc đá được san phẳng theo chiều ngang. */
export function dat(x, z) { const y = nen(x, z), [d, a, b] = ganLoi(x, z); return d < 4.6 ? lerp(nen(a, b), y, ss(1.5, 4.6, d)) : y; }
/** 1 ở chỗ là bãi cỏ thoáng (không trồng rừng). */
export function baiCo(x, z) { const s = cachHo(x, z), d = boDong(x, z); return d * ss(96, 78, s + 26 * nh(x / 40, z / 40, 10)) * ss(-150, -118, z) * ss(150, 112, z); }

// ==================== CHỖ DIỄN ====================
const [bx, bz] = huongDo(314);
/** Cầu bè tre: đoạn cầu từ bờ ra, rồi sàn rộng quay mặt về tháp đá. dai, rong: cỡ sàn. */
export const BE = { bo: { x: 71, z: -17 }, noi: { x: 40, z: -6 }, dai: 9.5, rong: 4.4, y: 0.46, hx: bx, hz: bz };
/** Điểm trên sàn bè: d mét kể từ mép trong, l mét lệch sang phải. */
export const trenBe = (d, l = 0) => [BE.noi.x + bx * d - bz * l, BE.noi.z + bz * d + bx * l];
export const XICH_DU = { x: 99, z: -40, huong: 298 }, CUA = { x: 178, z: 150 }, VOM = { x: 78.5, z: -34, huong: 322 }, CHU = { x: -199, z: -61 };
/** Nhà sàn trên bờ đông: [x, z, hướng cửa (độ), rộng, sâu]. */
export const NHA = [[152, -46, 285, 11, 7], [160, -14, 280, 9, 6.5], [150, 16, 285, 8, 6], [176, 36, 300, 10, 7], [186, -30, 270, 12, 8], [184, 4, 275, 9, 6.5], [172, -78, 262, 9, 6.5], [216, 10, 290, 10, 7], [222, -34, 270, 9, 6.5]];
export const LEU = [[121, -70, 292], [133, -84, 285], [128, -52, 295]];
/** Lối bậc đá từ khu nhà xuống cầu bè. */
export const LOI = [[72, -17.5], [80, -21], [91, -22], [102, -29], [116, -32], [130, -28], [142, -30]];
/** Nhánh lối đi men bờ hồ, chui qua vòm cành lá. */
export const NHANH = [[84, -21.3], [83, -28], [78.5, -34], [74, -42], [70, -54], [69, -70]];
/** Chỗ xếp chữ trắng trên sườn núi (thêm m mét viền). */
export const oChu = (x, z, m = 0) => { const p = x - CHU.x, q = z - CHU.z; return abs(p * -0.42 + q * -0.907) < 26 + m && abs(p * -0.907 + q * 0.42) < 10 + m; };
/** Khoảng cách tới tim lối bậc đá. */
const canhLoi = (L, x, z, m0) => L.reduce((m, [c, d], i) => { if (!i) return m; const [a, b] = L[i - 1], u = c - a, v = d - b, t = kep(((x - a) * u + (z - b) * v) / (u * u + v * v)); const p = a + t * u, q = b + t * v, e = Math.hypot(x - p, z - q); return e < m[0] ? [e, p, q] : m; }, m0);
function ganLoi(x, z) { return x < 60 || x > 150 || z < -80 || z > -10 ? [99] : canhLoi(NHANH, x, z, canhLoi(LOI, x, z, [99])); }
export const loiDa = (x, z) => ganLoi(x, z)[0];
/** Cao độ đặt bàn chân: sàn bè, cầu, hoặc mặt đất. */
export function matBuoc(x, z) { const p = x - BE.noi.x, q = z - BE.noi.z, d = p * bx + q * bz, l = p * -bz + q * bx; if (d > -1 && d < BE.dai && abs(l) < BE.rong / 2) return BE.y; const u = BE.bo.x - BE.noi.x, v = BE.bo.z - BE.noi.z, L = Math.hypot(u, v), t = (p * u + q * v) / L, e = abs((p * v - q * u) / L); if (t > -1 && t < L && e < 0.95) return max(BE.y, dat(x, z) + 0.06); const [k, h] = ganDuong(x, z); if (k < 1.75) return h + 0.03; return dat(x, z) + (loiDa(x, z) < 0.85 ? 0.14 : 0); }
