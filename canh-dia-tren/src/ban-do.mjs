/** Mặt bằng làng giấy bản Dìa Trên. 1 đơn vị = 1 m. Gốc = giữa sân xưởng giấy.
 *  +X chạy dọc dải nhà về phía đông đông bắc (độ la bàn 68), -Z là phía núi sau lưng làng (338), +Z là phía ruộng (158). */
import { fbm2D, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
export const nh = (x, z, k) => fbm2D(x + 900, z + 900, k) - 0.5, LECH = 338;
/** Độ la bàn thật → [x, z] trong cảnh. */
export const huongDo = (b) => { const a = ((b - LECH) * PI) / 180; return [sin(a), -cos(a)]; };

// ==================== NÚI ====================
// [x, z, nửa rộng x, nửa rộng z, cao, tròn (1) hay nhọn (0)]
export const NUI = [[-222, -196, 120, 112, 118, 1], [-92, -212, 114, 122, 146, 1], [36, -204, 104, 110, 78, 1], [128, -236, 62, 92, 66, 1], [-345, -140, 104, 108, 92, 1], [292, -150, 88, 98, 112, 1], [340, 20, 98, 120, 98, 1], [330, 235, 104, 100, 118, 1],
  [-205, 392, 126, 112, 108, 1], [-52, 412, 136, 124, 138, 1], [98, 402, 114, 114, 106, 1], [-500, -40, 118, 120, 126, 1], [-480, 372, 128, 120, 122, 1], [210, 440, 90, 120, 128, 1]];
{ const r = mulberry32(61); for (let i = 0; i < 96; i++) { const a = (i / 96) * 2 * PI + 0.1 * r(), d = 640 + 2500 * r() ** 1.25, k = lerp(0.9, 1.9, ss(600, 3000, d)), R = (105 + 80 * r()) * k; NUI.push([cos(a) * d, sin(a) * d, R, R * (0.8 + 0.4 * r()), (105 + 105 * r()) * k, r() < 0.45 ? 0 : 1]); } }
for (const [b, d, R, h] of [[245, 1150, 165, 230], [252, 1500, 210, 280], [236, 1700, 240, 270], [35, 1050, 150, 215], [48, 1420, 200, 275], [26, 1600, 230, 260]]) { const [x, z] = huongDo(b); NUI.push([x * d, z * d, R, R, h, 0]); }
/** Nền làng: ruộng phẳng, sân cao hơn ruộng chút ít, dốc nhẹ lên chân núi. */
export const nen = (x, z) => 0.7 * ss(40, 25, z) - 1.2 * ss(60, 250, z) + 4.6 * ss(-15, -86, z);
const nui = (x, z) => { let y = -9; for (const [a, b, rx, rz, h, t] of NUI) { const u = (x - a) / rx, v = (z - b) / rz, q0 = Math.hypot(u, v); if (q0 > 1.25) continue; const q = q0 * (1 + 0.26 * nh(x / 46, z / 46, 11)); if (q >= 1) continue; y = max(y, h * (t ? (1 - q ** 2.3) ** 0.74 : (1 - q ** 1.25) ** 1.12)); } return y; };
export const dat = (x, z) => { const n = nui(x, z), b = nen(x, z); return n < 0 ? b : b + n; };
export const chanNui = (x, z) => nui(x, z) > 0;

// ==================== ĐƯỜNG ====================
const cong = (P, b = 2.2) => { const kq = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], c = P[i], d = P[i + 1], e = P[min(P.length - 1, i + 2)], n = max(1, Math.round(Math.hypot(d[0] - c[0], d[1] - c[1]) / b)); for (let k = 0; k < n + (i === P.length - 2 ? 1 : 0); k++) { const t = k / n, f = (q) => 0.5 * (2 * c[q] + (d[q] - a[q]) * t + (2 * a[q] - 5 * c[q] + 4 * d[q] - e[q]) * t * t + (3 * c[q] - a[q] - 3 * d[q] + e[q]) * t ** 3); kq.push({ x: f(0), z: f(1) }); } } kq.forEach((p, i) => { const a = kq[max(0, i - 1)], b2 = kq[min(kq.length - 1, i + 1)], L = Math.hypot(b2.x - a.x, b2.z - a.z) || 1; p.hx = (b2.x - a.x) / L; p.hz = (b2.z - a.z) / L; }); return kq; };
export const DUONG = {
  tay: { w: 1.9, P: cong([[-470, 262], [-373, 155], [-300, 134], [-244, 113], [-215, 66], [-196, 34], [-160, 20]]) },
  truoc: { w: 1.9, P: cong([[-160, 20], [-100, 21.5], [-40, 20.5], [0, 20.5], [42, 20], [72, 15], [104, 0], [142, -26], [190, -72], [204, -120], [198, -172], [150, -341], [90, -470]]) },
  ruong: { w: 1.5, P: cong([[74, 15], [98, 58], [128, 108], [156, 204], [196, 281], [240, 420]]) },
  ngo: { w: 1.45, P: cong([[28, 20], [28, 0], [28.3, -20], [30.5, -40], [35, -62]]) },
  ngo2: { w: 1.1, P: cong([[-62, 20], [-62, -10], [-64, -44]]) }, ngo3: { w: 1.1, P: cong([[-128, 20], [-128, -8], [-126, -44]]) },
  sau: { w: 1.1, P: cong([[-236, -8], [-190, -24], [-126, -25], [-64, -26], [-28, -25.5]]) },
};
const MAU = Object.values(DUONG).flatMap((d) => d.P.map((p) => [p.x, p.z, d.w])), O = 12, LUOI = new Map(); for (const m of MAU) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const k = `${Math.floor(m[0] / O) + i},${Math.floor(m[1] / O) + j}`; (LUOI.get(k) ?? LUOI.set(k, []).get(k)).push(m); }
/** Cách mép đường bao xa (âm là đang ở trên đường); quá 12 m thì trả 12. */
export const cachDuong = (x, z) => { let d = 12; for (const [a, b, w] of LUOI.get(`${Math.floor(x / O)},${Math.floor(z / O)}`) ?? []) d = min(d, Math.hypot(a - x, b - z) - w); return d; };

// ==================== SÂN XƯỞNG ====================
/** Sân xi măng [x0, x1, z0, z1] và các mốc trong sân. */
export const SAN = [-24, 26, -11, 17.2], CAO_SAN = 0.82;
export const trongSan = (x, z, m = 0) => x > SAN[0] - m && x < SAN[1] + m && z > SAN[2] - m && z < SAN[3] + m;
export const LAN = { x: -8.6, z: 2.4, w: 10.4, d: 7.4 }, MANG = { x: -8.6, z: 2.3, dai: 3.1 }, THOT = { x: 11.4, z: 3.2 }, EP = { x: -5.55, z: 1.9 }, TUONG = { x0: 1.5, x1: 25.6, z: -10, cao: 3.15 };
export const CONG = (() => { const P = DUONG.tay.P; let k = 0; P.forEach((p, i) => { if (Math.hypot(p.x + 215, p.z - 66) < Math.hypot(P[k].x + 215, P[k].z - 66)) k = i; }); return P[k]; })();
/** Mặt đứng được: nền, đường, sân. */
export const matBuoc = (x, z) => (trongSan(x, z) ? CAO_SAN : dat(x, z) + (cachDuong(x, z) < 0 ? 0.09 : 0));

// ==================== NHÀ ====================
// [x, z, quay mặt (radian, 0 = nhìn ra ruộng), rộng, sâu, kiểu]; kiểu: 'go' gác gỗ, 'voi' quét vôi, 'da' đá xám
export const NHA = [[-11, -17.6, 0, 19, 9.4, 'go', 1], [14.5, -20, 0, 14, 8, 'voi', 2]];
{ const r = mulberry32(88), hop = (x, z, w, d, g) => { const c = abs(cos(g)), s = abs(sin(g)); return [(w * c + d * s) / 2, (w * s + d * c) / 2]; }, dung = (x, z, g, w, d) => { const [a, b] = hop(x, z, w, d, g); if (trongSan(x, z, max(a, b) + 0.5) || (x > 22 && x < 52 && z > -64 && z < 24)) return false; if (x > -34 && x < 30 && z > -40 && z < 20) return false; for (const [p, q, , , , , , A, B] of NHA) if (abs(p - x) < a + (A ?? 9) + 1.6 && abs(q - z) < b + (B ?? 5) + 2.2) return false; for (let i = -1; i <= 1; i += 0.5) for (let j = -1; j <= 1; j += 0.5) if (cachDuong(x + a * i, z + b * j) < 1.1 || chanNui(x + a * i, z + b * j)) return false; return true; };
  NHA.forEach((n) => n.push(...hop(...n.slice(0, 2), n[3], n[4], n[2]))); const them = (x, z, g, w, d) => { if (!dung(x, z, g, w, d)) return; NHA.push([x, z, g, w, d, r() < 0.42 ? 'go' : r() < 0.62 ? 'voi' : 'da', 0, ...hop(x, z, w, d, g)]); };
  const luon = (x) => (x < -150 ? 10 * ss(-150, -250, x) : x > 70 ? -46 * ss(70, 205, x) : 0);
  for (const [z0, dz] of [[5, 5], [-12, 4], [-35, 4]]) for (let x = -262; x < 205; ) { const w = 10.5 + 7.5 * r(), ng = r() < 0.18; let duoc = false; for (let t = 0; t < 9 && !duoc; t++) { const w1 = t > 5 ? 9.5 : ng ? 10 : w, x1 = x + (ng ? 4.6 : w1 / 2), z = z0 + luon(x1) + dz * 2 * (r() - 0.5), n = NHA.length; them(x1, z, ng ? (r() < 0.5 ? PI / 2 : -PI / 2) : 0.09 * (r() - 0.5), w1, 7.6 + 1.6 * r()); duoc = NHA.length > n; } x += duoc ? (ng ? 9.2 : w) + 2 + 1.5 * r() : 3; }
  for (const [x, z, g] of [[-182, 52, 0.2], [58, 38, 0.15], [-98, 38, 0], [-292, 108, 0.6], [-322, 172, 0.4], [-306, 86, 0.3], [150, 26, -0.6], [118, 28, -0.4], [176, 128, -0.8]]) them(x, z, g, 11 + 3 * r(), 8); }
const OL = 14, NL = new Map(); for (const n of NHA) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = `${Math.floor(n[0] / OL) + i},${Math.floor(n[1] / OL) + j}`; (NL.get(k) ?? NL.set(k, []).get(k)).push(n); }
export const trongNha = (x, z, m = 0) => (NL.get(`${Math.floor(x / OL)},${Math.floor(z / OL)}`) ?? []).some(([a, b, , , , , , A, B]) => abs(a - x) < A + m && abs(b - z) < B + m);
/** Vườn chuối: dải dày sau làng và mảnh nhỏ giữa các nhà. */
export const vuonChuoi = (x, z) => x > -285 && x < 215 && z < 30 && !chanNui(x, z) && (z < -36 + (x > 70 ? -46 * ss(70, 205, x) : 0) ? nh(x / 30, z / 30, 21) > -0.26 : nh(x / 19, z / 19, 22) > -0.03);
