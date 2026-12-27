/** Mặt bằng hang Ngườm Bang. 1 đơn vị = 1 m. Gốc = giữa lòng hang, y = 0 là mặt đường.
 *  +X ra cửa Bản Bang (đông, có biển chữ), -X ra cửa Bản Thuộc (tây, có vũng suối), +Z là phía nam (có suối).
 *  Đường, suối, chân núi đo trên ảnh vệ tinh; độ cao núi và hình lòng hang ước theo clip. */
import { fbm2D, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
export const nh = (x, z, k) => fbm2D(x + 900, z + 900, k) - 0.5;
/** Nhiễu theo ba chiều cho vách đá. */
export const n3 = (x, y, z, s, k) => 0.5 * (nh((x + 0.6 * y) / s, (z + 0.8 * y) / s, k) + nh((x - 0.7 * y) / s + 31, (z - 0.5 * y) / s + 17, k + 1));
/** Đường gãy thành đường cong mềm, bước b mét. */
export const cong = (P, b = 4) => { const kq = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], c = P[i], d = P[i + 1], e = P[min(P.length - 1, i + 2)], n = max(1, Math.round(Math.hypot(d[0] - c[0], d[1] - c[1]) / b)); for (let k = 0; k < n + (i === P.length - 2 ? 1 : 0); k++) { const t = k / n; kq.push(c.map((_, q) => 0.5 * (2 * c[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * c[q] + 4 * d[q] - e[q]) * t * t + (3 * c[q] - a[q] - 3 * d[q] + e[q]) * t ** 3))); } } return kq; };
export const CUA = 57, NUOC = -2.35, RONG = 3.7; // cửa hang cách tâm, mặt suối, nửa mặt đường

// ==================== ĐƯỜNG, SUỐI ====================
export const DUONG = cong([[-1397, 101], [-1240, 66], [-1094, 37], [-1003, 37], [-927, 58], [-870, 51], [-795, 2], [-736, -19], [-631, -12], [-543, -21], [-421, -46], [-361, -65], [-333, -68], [-313, -66], [-295, -59], [-281, -45], [-267, -32], [-251, -22], [-234, -17], [-215, -18], [-191, -24], [-172, -26], [-152, -24], [-130, -17], [-109, -8], [-88, -1], [-70, 0], [-57, 0], [0, 0], [57, 0], [91, 0], [128, 1], [160, 1], [193, 3], [225, 1], [245, 3], [267, 12], [289, 22], [312, 31], [333, 38], [378, 43], [433, 49], [552, 34], [624, -4], [699, -53], [752, -48], [817, -29], [961, -81], [1080, -115], [1164, -179], [1225, -232]], 4);
export const NHANH = [cong([[-393, -59], [-434, -85], [-534, -158], [-605, -265], [-552, -385], [-551, -483], [-648, -575], [-682, -694]], 8), cong([[624, -4], [600, 60], [640, 130], [700, 200], [690, 300], [760, 420], [900, 520], [1050, 640]], 8)];
export const SUOI = cong([[-420, -36], [-380, -58], [-340, -56], [-321, -50], [-294, -30], [-267, -9], [-247, 3], [-230, 7], [-208, 2], [-193, -8], [-173, -10], [-151, -8], [-129, 1], [-108, 9], [-88, 13.5], [-72, 12], [-57, 8.6], [-30, 8], [0, 8], [30, 8], [57, 8.6], [80, 9.6], [100, 11], [122, 13], [151, 15], [177, 15], [196, 13], [216, 15], [250, 22], [274, 28], [286, 32], [302, 43], [326, 59], [349, 68], [373, 62], [430, 78], [520, 120], [640, 330], [800, 520], [1000, 700]], 3);
export const NHANH_SUOI = cong([[191, 89], [203, 78], [210, 59], [206, 40], [220, 28], [250, 21]], 3), CAU = { x: 277, z: 31, hx: -0.34, hz: 0.94 };
const cach = (P, x, z, xa = 60) => { let m = 1e9, k = 0; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; if (abs(a[0] - x) > xa || abs(a[1] - z) > xa) continue; const dx = b[0] - a[0], dz = b[1] - a[1], t = kep(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2; if (d < m) { m = d; k = i; } } return [Math.sqrt(m), k]; };
export const cDuong = (x, z) => cach(DUONG, x, z)[0], cNhanh = (x, z) => min(...NHANH.map((P) => cach(P, x, z)[0]));
/** Khoảng cách tới mép suối; vũng nước trước cửa Bản Thuộc loe rộng. */
export const rongSuoi = (x, z) => 1.7 + 4.4 * Math.exp(-(((x + 84) / 15) ** 2)) + 0.8 * ss(150, 300, x);
export const cSuoi = (x, z) => min(cach(SUOI, x, z)[0] - rongSuoi(x, z), cach(NHANH_SUOI, x, z)[0] - 1.1, Math.hypot((x - 190) / 1.3, z - 91) - 6);

/** Nhà của bản Bang thời xưa: [x, z, hướng mặt tiền, rộng, sâu, mái, có khói bếp]. */
export const BAN = [[141, -20, -0.5, 10, 6.5, 'tranh', 1], [178, -36, -0.3, 11, 7, 'ngoi', 0], [193, -13, -0.6, 10, 6.5, 'tranh', 1], [250, -20, -0.5, 10, 6.5, 'tranh', 1], [303, 0, -0.95, 11, 7, 'ngoi', 1], [199, 31, 3.6, 10, 6.5, 'tranh', 1], [268, 46, 3.6, 10, 6.5, 'tranh', 0]]; // thưa nhà theo ý người dùng
export const ganBan = (x, z) => BAN.some(([a, b, , w]) => Math.hypot(a - x, b - z) < w + 2.5);

// ==================== THUNG LŨNG VÀ NÚI ====================
const DONG = [[57, -9.5], [80, -10], [102, -12], [114, -21], [138, -30], [170, -52], [207, -57], [270, -45], [334, -23], [439, -17], [562, -36], [675, -89], [728, -170], [750, -267], [861, -327], [995, -394], [1052, -501], [1240, -700], [1900, -900], [3000, -700], [3000, 1400], [1984, 1100], [1233, 889], [993, 782], [863, 693], [712, 622], [585, 545], [431, 463], [300, 374], [185, 293], [113, 225], [126, 143], [169, 136], [180, 107], [181, 80], [187, 66], [177, 43], [155, 29], [118, 18], [85, 15], [57, 13]];
const TAY = [[-57, 13], [-70, 21], [-96, 24], [-127, 22], [-170, 24], [-184, 40], [-190, 64], [-223, 81], [-247, 103], [-345, 120], [-538, 166], [-582, 231], [-643, 327], [-765, 352], [-873, 294], [-914, 203], [-1037, 138], [-1177, 103], [-1407, 161], [-1900, 300], [-2600, 260], [-2600, 60], [-1747, 40], [-1447, 31], [-1380, -54], [-1275, -48], [-1197, -7], [-1061, 16], [-941, 31], [-837, -52], [-784, -133], [-840, -232], [-962, -376], [-936, -461], [-1050, -581], [-1141, -708], [-1000, -1100], [-720, -1100], [-648, -575], [-541, -478], [-560, -370], [-597, -281], [-530, -146], [-407, -84], [-330, -80], [-302, -74], [-262, -44], [-215, -27], [-170, -34], [-130, -25], [-100, -13], [-80, -7.5], [-57, -7]];
/** Khoảng cách có dấu tới chân núi: âm là đất bằng trong thung lũng. */
const dauDa = (P, x, z) => { let m = 1e9, tr = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j], dx = b[0] - a[0], dz = b[1] - a[1], t = kep(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), d = (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2; if (d < m) m = d; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) tr = !tr; } return tr ? -Math.sqrt(m) : Math.sqrt(m); };
export const chan = (x, z) => dauDa(x > 0 ? DONG : TAY, x, z) + 5 * nh(x / 24, z / 24, 5) * ss(70, 130, abs(x));
/** Núi tròn [x, z, bán kính, cao]. Mấy quả đầu đặt tay theo clip, còn lại rải đều. */
export const NUI = [[-8, -104, 104, 150], [28, 122, 116, 168], [96, -78, 62, 92], [92, 70, 58, 88], [150, -140, 95, 140], [-104, -96, 78, 118], [-190, -130, 95, 132], [-92, 100, 80, 122], [-150, 118, 88, 128], [120, 190, 100, 150], [-250, 210, 110, 140], [-1000, -170, 205, 232], [-420, 270, 130, 170], [-300, -210, 120, 158], [300, -150, 120, 150], [440, -140, 110, 138], [560, -160, 110, 160], [40, -240, 120, 165], [0, 260, 120, 172], [-130, 270, 100, 150], [-10, 45, 80, 134]]; // quả cuối: núi trên nóc hang, người dùng vẽ tay đường đỉnh: cao bên nam, thoải xuống khe bên bắc
{ const r = mulberry32(73); for (const [buoc, tu, den, to] of [[165, 0, 1500, 1], [330, 1500, 3400, 1.9]]) for (let gx = -den; gx <= den; gx += buoc) for (let gz = -den; gz <= den; gz += buoc) { const x = gx + buoc * 0.7 * (r() - 0.5), z = gz + buoc * 0.7 * (r() - 0.5), R = (88 + 52 * r()) * to, h = (95 + 105 * r()) * (to > 1 ? 1.35 : 1); if (max(abs(gx), abs(gz)) < tu || dauDa(x > 0 ? DONG : TAY, x, z) < R * 0.42 || NUI.slice(0, 21).some(([a, b, q]) => Math.hypot(a - x, b - z) < q * 0.85)) continue; NUI.push([x, z, R, h]); } }
// chia ô 200 m để mỗi điểm chỉ xét núi ở gần
const O = 200, BANG = new Map(), khoa = (i, j) => i * 10000 + j; for (const n of NUI) { const [x, z, R] = n, q = R * 1.25; for (let i = Math.floor((x - q) / O); i <= Math.floor((x + q) / O); i++) for (let j = Math.floor((z - q) / O); j <= Math.floor((z + q) / O); j++) { const k = khoa(i, j); BANG.has(k) ? BANG.get(k).push(n) : BANG.set(k, [n]); } }
const smax = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return max(a, b) + h * h * k * 0.25; };
/** Mặt đất thung lũng khi chưa có đường và suối. */
export const nen = (x, z) => -1.15 + 1.5 * nh(x / 85, z / 85, 7) + 5 * ss(300, 900, Math.hypot(x, z)) * nh(x / 260, z / 260, 8);
/** Độ cao mặt đất. Trên nóc hang là mặt núi. */
export function dat(x, z) {
  const d = chan(x, z); let y = nen(x, z);
  if (d > 0) { const gan = ss(70, 190, Math.hypot(max(0, abs(x) - CUA), z)), k = lerp(11, 40, gan); let m = 30 + 30 * ss(0, 70, d); for (const [a, b, R, h] of BANG.get(khoa(Math.floor(x / O), Math.floor(z / O))) ?? []) { const u = x - a, v = z - b, q0 = (u * u + v * v) / (R * R); if (q0 > 1.5) continue; const q = Math.sqrt(q0) * (1 + 0.34 * nh(x / 42, z / 42, 11)); if (q < 1) m = smax(m, h * (1 - q ** 2.3) ** 0.72, 14); } y += m * ss(0, k, d) ** 0.85 + 9 * nh(x / 21, z / 21, 9) * ss(4, 26, d); }
  const cd = cDuong(x, z), cs = cSuoi(x, z); if (d < 6 && cd < 11) y = lerp(-0.12, y, ss(RONG + 0.7, 10, cd)); if (d < 8 && cs < 3.5) y = min(y, lerp(NUOC - 1.1, max(y, -0.6), ss(-1.2, 2.6, cs))); return y;
}
export const matBuoc = (x, z) => (abs(x) < CUA + 4 && abs(z) < RONG ? 0.02 : cDuong(x, z) < RONG ? 0.02 : dat(x, z));

// ==================== LÒNG HANG ====================
// [x, rộng bắc, rộng nam, cao, độ bẹt của vòm]: cửa đông thấp dẹt, sảnh nhũ phía bắc ở đầu tây, cửa tây cao nhọn
const LONG = [[-57, 6.9, 10.6, 12.6, 1.75], [-50, 7.6, 10.6, 11.4, 1.9], [-43, 13, 10.8, 9.2, 2.5], [-34, 21, 10.8, 8.4, 3], [-22, 18.5, 10.8, 8.8, 2.8], [-10, 10, 10.8, 10, 2.2], [8, 8.4, 10.8, 10.8, 1.9], [30, 8.8, 11, 10.2, 2], [46, 10.2, 11.6, 8.2, 2.5], [57, 11.6, 12.4, 7, 2.9]];
export const longHang = (x) => { let i = 0; while (i < LONG.length - 2 && x > LONG[i + 1][0]) i++; const a = LONG[i], b = LONG[i + 1], t = ss(0, 1, kep((x - a[0]) / (b[0] - a[0]))); return a.map((v, q) => lerp(v, b[q], t)); };
/** Điểm trên vòm hang: t từ -1 (chân bắc) qua 0 (đỉnh) tới 1 (chân nam). */
export function vom(x, t, xu = 1) { const [, wn, wd, H, p] = longHang(x), a = abs(t), z = t * (t < 0 ? wn : wd), y = -2.9 + (H + 2.9) * (1 - a ** p) ** 0.62, k = xu * (8 * n3(x, y, z, 15, 21) + 4.6 * n3(x * 0.8, y, z, 5.5, 23) + 1.5 * n3(x, y, z, 1.9, 25)), L = Math.hypot(z, y + 1 - H * 0.35) || 1; return [x, max(y + ((y + 1 - H * 0.35) / L) * k, y > 4 ? 4.6 : -3.2), z + (z / L) * k]; }
/** Mặt vách ngoài cửa: ben 1 là cửa đông, -1 là cửa tây; r là khoảng cách ra xa vòm. */
export function vach(ben, t, r) {
  const [, y0, z0] = vom(ben * CUA, t), L = Math.hypot(z0, y0 - 1.2) || 1, z = z0 + (z0 / L) * r, y = y0 + ((y0 - 1.2) / L) * r * 1.12, m = ss(0, 2.6, r), g = (a, b, u, v) => Math.exp(-(((z - a) / u) ** 2) - ((y - b) / v) ** 2);
  let k = m * (8.5 * nh(z / 13, y / 19, 31 + ben) + 4.6 * nh(z / 4.6, y / 12, 33 + ben) + 2.1 * nh(z / 1.7, y / 4.6, 35 + ben)) + 0.16 * max(0, abs(z) - 15);
  k += ben > 0 ? m * (3.3 * (1 - ss(5, 11, y - 7)) - 3.6 * g(5.5, 15.5, 4.6, 3.6) - 2.6 * g(-3, 12.5, 2.4, 2.2) + 2 * g(1, 25, 14, 5)) : m * (2.2 * (1 - ss(4, 12, y - 12)) + 2.6 * g(8, 15, 4, 6) - 2.4 * g(-5, 20, 4, 4));
  return [ben * (CUA + k - 0.62 * max(0, y - 33)), y, z];
}
