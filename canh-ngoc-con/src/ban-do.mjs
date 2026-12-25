/** Bản đồ thật của khu Ngọc Côn: cao độ, sông, đường, đường mòn. 1 đơn vị = 1 mét.
 *  Trong cảnh: +X là đông, -Z là bắc, y = 0 là mặt ruộng. Gốc toạ độ là điểm ngắm toàn cảnh (22.9242795, 106.5373654). */
import { fbm2D, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
export const BD = await (await fetch('/canh-ngoc-con/du-lieu/ban-do.json')).json();
export const nh = (x, z, k) => fbm2D(x + 700, z + 700, k) - 0.5;

// ==================== CAO ĐỘ THÔ (SRTM) ====================
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
function luoiCao({ x0, n0, b, w, z }) { const h = z.length / w; const o = (i, j) => z[kep(j, 0, h - 1) * w + kep(i, 0, w - 1)];
  return (x, n) => { const u = kep((x - x0) / b, 0, w - 1), v = kep((n - n0) / b, 0, h - 1), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, q = (k) => cat(o(i - 1, k), o(i, k), o(i + 1, k), o(i + 2, k), f); return cat(q(j - 1), q(j), q(j + 1), q(j + 2), g); }; }
const GAN = luoiCao(BD.cao.gan), GIUA = luoiCao(BD.cao.giua), XA = luoiCao(BD.cao.xa);
const mep = (x, n, a, b, c, d, r) => ss(0, r, min(x - a, b - x, n - c, d - n)); // 1 ở trong ô, về 0 ở mép
const tho = (x, n) => { const g = mep(x, n, -360, 240, -210, 390, 70); if (g >= 1) return GAN(x, n); const k = mep(x, n, -1950, 1950, -1950, 1950, 200), m = k > 0 ? lerp(XA(x, n), GIUA(x, n), k) : XA(x, n); return lerp(m, g > 0 ? GAN(x, n) : 0, g); };

// Quả núi sót đứng lẻ giữa đồng (đo trên ảnh mẫu, ảnh vệ tinh không thấy rõ): [x, bắc, bán kính, cao]
// [hướng thật (độ), cách điểm ngắm, nửa bề ngang nhìn thấy, cao]: hai hòn đứng lẻ giữa đồng, rồi các tháp đá phía sau, đo trên video sớm mai
export const NUI_SOT = [[112.6, 1470, 78, 96], [122.6, 1560, 98, 134], [124.6, 1660, 70, 58], [109.6, 2200, 118, 182], [113.9, 2700, 84, 278], [117.0, 2900, 92, 305], [119.6, 3000, 90, 235], [122.1, 2900, 112, 268], [125.0, 3350, 100, 205], [128.9, 4300, 120, 318], [126.7, 4600, 90, 300], [132.0, 4500, 130, 250], [103.0, 2560, 120, 290], [105.2, 3050, 118, 356], [107.6, 3650, 150, 372], [111.0, 3900, 150, 330], [136.5, 3700, 110, 215], [141.0, 4300, 140, 260]].map(([b, d, w, H]) => [d * sin((b * PI) / 180), d * cos((b * PI) / 180), w / 0.6, d > 2000 ? H * 1.2 : H * 1.08]);

// Chóp núi: ảnh vệ tinh làm mòn hết đỉnh nhọn, nên dựng lại từng chóp ngay tại các đỉnh thật trong lưới cao độ
export const CHOP = []; for (const [k, trongR, ngoaiR, nguong] of [['giua', 430, 1960, 62], ['xa', 1960, 6500, 34]]) { const { x0, n0, b, w, z } = BD.cao[k], h = z.length / w; for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const e = z[j * w + i] - 514, x = x0 + i * b, n = n0 + j * b, R = max(abs(x), abs(n)); if (Math.hypot(x, n) < trongR || R < (k === 'xa' ? trongR : 0) || R > ngoaiR || e < nguong) continue; let dinh = true; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) if (z[(j + q) * w + i + p] - 514 > e) dinh = false; if (!dinh) continue; const H = min(345, e * 1.16 + 34), s = Math.sin(i * 12.9 + j * 78.2) * 43758.5, u = s - Math.floor(s); CHOP.push([x + 40 * (u - 0.5), n + 40 * (((u * 7) % 1) - 0.5), 78 + H * (0.36 + 0.16 * u), H]); } }
for (const q of NUI_SOT) CHOP.push(q);
const OC = 200, HC = new Map(); for (const c of CHOP) { const R = c[2] * 1.3; for (let a = Math.floor((c[0] - R) / OC); a <= Math.floor((c[0] + R) / OC); a++) for (let b = Math.floor((c[1] - R) / OC); b <= Math.floor((c[1] + R) / OC); b++) { const k = `${a},${b}`; (HC.get(k) ?? HC.set(k, []).get(k)).push(c); } }

// ==================== ĐƯỜNG LEO ====================
const catMuot = (P, i, t) => [0, 1].map((k) => cat(P[max(0, i - 1)][k], P[i][k], P[min(P.length - 1, i + 1)][k], P[min(P.length - 1, i + 2)][k], t));
/** Lấy mẫu một đường gấp khúc thành các điểm cách đều `buoc` mét, làm mượt `mem` vòng. */
export function duongDeu(P, buoc = 1, mem = 0) {
  let Q = P.map((p) => [...p]); for (let k = 0; k < mem; k++) Q = Q.map((p, i) => (i && i < Q.length - 1 ? [0, 1].map((j) => 0.25 * Q[i - 1][j] + 0.5 * p[j] + 0.25 * Q[i + 1][j]) : p));
  const D = []; for (let i = 0; i < Q.length - 1; i++) for (let k = 0; k < 6; k++) D.push(catMuot(Q, i, k / 6)); D.push(Q.at(-1)); const R = [D[0]]; let con = buoc;
  for (let i = 1; i < D.length; i++) { let a = D[i - 1]; const b = D[i]; let L = Math.hypot(b[0] - a[0], b[1] - a[1]); while (L >= con) { a = [lerp(a[0], b[0], con / L), lerp(a[1], b[1], con / L)]; R.push(a); L -= con; con = buoc; } con -= L; } return R;
}
const gian = (e, x, n) => (e <= 6 ? 0 : e * ss(6, 20, e)); // đáy thung lũng phẳng lì, chân núi dựng lên
// ==================== ĐƯỜNG XE ====================
export const DUONG = { lon: BD.lon.map((g) => duongDeu(g, 9, 1).map(([x, n]) => [x, -n])), nho: BD.nho.map((g) => duongDeu(g, 7, 2).map(([x, n]) => [x, -n])), xom: BD.xom.map((g) => duongDeu(g, 8).map(([x, n]) => [x, -n])) };
const OD = 40, HD = new Map(), oDuong = (x, z) => `${Math.floor(x / OD)},${Math.floor(z / OD)}`; for (const [k, w] of [['lon', 4], ['nho', 2.6]]) for (const g of DUONG[k]) for (const [x, z] of g) { const q = oDuong(x, z); (HD.get(q) ?? HD.set(q, []).get(q)).push([x, z, w]); }
export function cachDuong(x, z) { let d = 99; const a = Math.floor(x / OD), b = Math.floor(z / OD); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [p, q, w] of HD.get(`${a + i},${b + j}`) ?? []) d = min(d, Math.hypot(p - x, q - z) - w); return d; }
// Đường bê tông men chân núi: mặt đường êm, đất hai bên gọt theo (chỉ quanh chân đường leo)
const OB = 12, HB = new Map(), BE = []; for (const g of BD.nho) { const P = duongDeu(g, 1.5, 2).map(([x, n]) => ({ x, z: -n, y: gian(tho(x, n) - 514) })).filter((p) => Math.hypot(p.x, p.z) < 420); if (P.length < 9) continue; for (let k = 0; k < 160; k++) for (let i = 1; i < P.length - 1; i++) P[i].y = (P[i - 1].y + 2 * P[i].y + P[i + 1].y) / 4; for (const p of P) { p.y = max(p.y, 0.7); BE.push(p); } }
BE.forEach((p) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = `${Math.floor(p.x / OB) + a},${Math.floor(p.z / OB) + b}`; (HB.get(k) ?? HB.set(k, []).get(k)).push(p); } });
/** 1 ở trong vùng lưới đất mịn quanh đường leo, về 0 ở mép vùng. */
export const trongGan = (x, z) => ss(0, 22, min(x + 258, 86 - x, z + 258, 86 - z));
export function ganBeTong(x, z) { let d = 9801, y = 0; for (const p of HB.get(`${Math.floor(x / OB)},${Math.floor(z / OB)}`) ?? []) { const q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; y = p.y; } } return [Math.sqrt(d), y]; }

// ---------- tim đường leo
const LEO = duongDeu(BD.leo, 0.5, 2).map(([x, n]) => ({ x, z: -n, y: gian(tho(x, n) - 514, x, n) }));
for (let k = 0; k < 60; k++) for (let i = 1; i < LEO.length - 1; i++) LEO[i].y = (LEO[i - 1].y + LEO[i].y * 2 + LEO[i + 1].y) / 4;
LEO.forEach((p, i) => { const k = ss(24, 0, i * 0.5); if (k > 0) p.y = lerp(p.y, ganBeTong(LEO[0].x, LEO[0].z)[0] < 12 ? ganBeTong(LEO[0].x, LEO[0].z)[1] + 0.1 : p.y, k); }); // dốc đều, không gãy
{ let L = 0; LEO.forEach((p, i) => { if (i) L += Math.hypot(p.x - LEO[i - 1].x, p.y - LEO[i - 1].y, p.z - LEO[i - 1].z); p.s = L; }); }
export const DAI_LEO = LEO.at(-1).s, DIEM_LEO = LEO, DINH = LEO.at(-1), CHAN = LEO[0];
/** Đường leo để đặt nhân vật và máy quay: u từ 0 (chân núi) đến 1 (điểm ngắm) → vị trí và hướng đi. */
export function duongLeo(u) { const s = kep(u) * DAI_LEO; let a = 0, b = LEO.length - 1; while (b - a > 1) { const m = (a + b) >> 1; LEO[m].s <= s ? (a = m) : (b = m); } const p = LEO[a], q = LEO[b], t = (s - p.s) / (q.s - p.s || 1), i = max(0, a - 3), j = min(LEO.length - 1, b + 3), P = LEO[i], Q = LEO[j], L = Math.hypot(Q.x - P.x, Q.z - P.z) || 1;
  return { x: lerp(p.x, q.x, t), y: lerp(p.y, q.y, t), z: lerp(p.z, q.z, t), hx: (Q.x - P.x) / L, hz: (Q.z - P.z) / L, doc: (Q.y - P.y) / L, met: s }; }
const O = 8, HOP = new Map(); LEO.forEach((p, i) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = `${Math.floor(p.x / O) + a},${Math.floor(p.z / O) + b}`; (HOP.get(k) ?? HOP.set(k, []).get(k)).push(i); } });
/** Khoảng cách tới tim đường leo (trong vòng 8 mét, xa hơn trả về 99) và cao độ đường ở đó. */
export function ganLeo(x, z) { let d = 9801, y = 0, i = -1; for (const k of HOP.get(`${Math.floor(x / O)},${Math.floor(z / O)}`) ?? []) { const p = LEO[k], q = (p.x - x) ** 2 + (p.z - z) ** 2; if (q < d) { d = q; y = p.y; i = k; } } return [Math.sqrt(d), y, i]; }

// ==================== CAO ĐỘ MẶT ĐẤT ====================
/** Cao độ mặt đất tại (x, z). Ruộng là 0. */
export function dat(x, z) {
  const n = -z, r = Math.hypot(x, z), e = tho(x, n) - 514; let h = gian(e, x, n); const w = ss(170, 600, r);
  if (h > 0 && w > 0) { const g = 1 - abs(2 * fbm2D(x / 210 + 90, z / 210 + 90, 3) - 1), k = ss(25, 130, h) * w; h = h * lerp(1, 0.74, w) + k * (60 * (g - 0.62) + 40 * nh(x / 120, z / 120, 8)); h = max(h, 0); } // núi xa nhọn hơn thành từng tháp
  for (const [a, b, R, H] of HC.get(`${Math.floor(x / OC)},${Math.floor(n / OC)}`) ?? []) { const d = (Math.hypot(x - a, n - b) / R) * (1 + 0.55 * nh(x / 48 + H, z / 48, 12)); if (d < 1) h = max(h, H * (d < 0.66 ? 0.3 + 0.7 * (1 - (d / 0.66) ** lerp(1.7, 2.7, (H * 0.137) % 1)) ** lerp(1.0, 0.7, (H * 0.137) % 1) : 0.3 * (1 - ss(0.62, 1, d) ** 0.8))); }
  if (r < 420 && h > 0) h += ss(2, 12, h) * (2.4 * nh(x / 15, z / 15, 21) + 0.5 * nh(x / 3.2, z / 3.2, 22)) * (1 - w);
  const kb = trongGan(x, z); if (kb > 0) { const [q, yb] = ganBeTong(x, z); if (q < 11) h = lerp(h, lerp(yb, h, ss(3.6, 11, q)), kb); }
  const [d, y] = ganLeo(x, z); if (d < 7) { const vai = 0.12 * nh(x * 1.3, z * 1.3, 23); h = lerp(y - 0.03 + vai, h, ss(0.85, 6.5, d)); }
  const v = Math.hypot(x - DINH.x - 0.6, z - DINH.z + 0.6); if (v < 7) h = lerp(DINH.y + 0.1 * nh(x, z, 24), h, ss(2.6, 7, v)); // mỏm ngắm bằng phẳng
  return h;
}

// ==================== SÔNG QUÂY SƠN ====================
// [đông, bắc, nửa bề rộng]: khúc gần đo trên ảnh 360 (khớp bản đồ), khúc xa theo OpenStreetMap
const SONG = [[-1480, 1980, 13], [-1405, 1806, 13], [-1410, 1764, 13], [-1463, 1729, 13], [-1330, 1500, 13], [-1120, 1340, 13], [-900, 1170, 13], [-640, 1030, 14], [-447, 976, 15], [-150, 850, 15], [131, 722, 16], [232, 612, 17], [292, 500, 18], [300, 430, 20], [296, 360, 26], [287, 295, 24], [290, 232, 23], [294, 170, 21], [318, 112, 36], [352, 56, 62], [372, -4, 56], [378, -66, 27], [414, -148, 31], [452, -222, 44], [520, -304, 66], [600, -388, 62], [712, -490, 44], [826, -606, 38], [943, -727, 34], [1190, -880, 32], [1470, -997, 32], [1637, -1223, 32], [1900, -1420, 32], [2300, -1640, 34], [2800, -2050, 36], [3300, -2600, 38]];
const NHANH = [[238, -58, 1.5], [262, -44, 4], [292, -58, 5], [318, -86, 5], [338, -124, 6], [360, -158, 7], [420, -196, 9]];
const ruong_ = (S, buoc) => { const T = duongDeu(S.map(([a, b]) => [a, b]), buoc); let k = 0; return T.map(([x, n]) => { let b = 1e9, w = 10; for (let i = max(0, k - 2); i < min(S.length - 1, k + 4); i++) { const [ax, an, aw] = S[i], [bx, bn, bw] = S[i + 1], L = (bx - ax) ** 2 + (bn - an) ** 2, t = kep(((x - ax) * (bx - ax) + (n - an) * (bn - an)) / L), d = Math.hypot(lerp(ax, bx, t) - x, lerp(an, bn, t) - n); if (d < b) { b = d; w = lerp(aw, bw, t); k = i; } } return [x, -n, w]; }); };
export const TIM_SONG = ruong_(SONG, 14), TIM_NHANH = ruong_(NHANH, 6);
/** Đường bao một dòng nước: hai bờ lồi lõm tự nhiên. */
export function boNuoc(T, sd = 0) { const A = [], B = []; T.forEach(([x, z, w], i) => { const p = T[max(0, i - 1)], q = T[min(T.length - 1, i + 1)], L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, nz = (q[0] - p[0]) / L, a = w * (1 + 0.5 * nh(x / 45, z / 45, 31 + sd)), b = w * (1 + 0.5 * nh(x / 45 + 40, z / 45, 32 + sd)); A.push([x + nx * a, z + nz * a]); B.push([x - nx * b, z - nz * b]); }); return [A, B]; }
/** Bãi nổi giữa sông: [đông, bắc, nửa dài, nửa rộng, góc]. */
export const BAI = [[338, 74, 34, 8, 0.35], [372, 40, 22, 6, 0.2], [386, 6, 17, 6, -0.6], [470, -262, 30, 9, -0.7], [548, -330, 46, 13, -0.78], [610, -372, 34, 10, -0.8], [672, -452, 26, 8, -0.8]];
/** Khoảng cách tới mép nước (âm là ở dưới sông). */
export function cachNuoc(x, z) { let d = 1e9; for (const T of [TIM_SONG, TIM_NHANH]) for (const [a, b, w] of T) { const q = Math.hypot(a - x, b - z) - w * 1.12; if (q < d) d = q; } return d; }
