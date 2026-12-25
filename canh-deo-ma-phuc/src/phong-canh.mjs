/** Phong cảnh chân đèo Mã Phục: mặt đất, đường, ruộng, vách đá, núi, cây, nhà, cột điện. Góc và độ cao của núi lấy theo ảnh mẫu, tính từ gốc toạ độ (chỗ xe Google đứng). */
import { THREE, C, V3, luoi, Khoi, Rung, VL_DAT, VL_LA, cumLa, than, fbm2D, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
import { dat, yDuong, thuaTai, THUA, RONG, nv } from './dia-hinh.mjs'; import { karst, dayNui, khom } from './nui-da.mjs'; import { GLSL_TROI, U_TROI } from './troi.mjs'; import * as CR from './cay-ruong.mjs'; import * as DD from './do-dac.mjs';

const D = PI / 180, fb = (x, y, k) => fbm2D(x + 90, y + 90, k), bong = (o, do_ = true, nhan = true) => { o.traverse((q) => { if (q.isMesh) { q.castShadow = do_; q.receiveShadow = nhan; } }); return o; };
/** Đổi (hướng lệch khỏi đường, khoảng cách) ra toạ độ [x, z]. */
export const cho = (b, d) => [d * sin(b * D), -d * cos(b * D)];
const XANH = [0x4a7b3c, 0x5b8c44, 0x6f9e4c, 0x86b056, 0x9fbf62], XANH_XA = [0x4f8560, 0x5c936a, 0x6ca274, 0x7dae7c, 0x92bd86];
const MAU = { co: [0x7ea83a, 0x93b845, 0x6c9834, 0xa9bd55], co_vang: [0xb7b45a, 0xc2ab5b], bo: C(0x86a045), bo2: C(0xb49a5c), soi: C(0xb7a68a), dat: C(0xb98a54), cam: C(0xb87a42), ma: C(0x7da83a), ngo: C(0xba9660), rieng: C(0x5d6b34), bun: C(0x8f6f4e), rau: C(0x77923f) };

export function phongCanh(S) {
  const G = new THREE.Group(); S.add(G); const r = mulberry32(77), m = new THREE.Color(), chon = (ds) => ds[Math.floor(r() * ds.length)];
  // ==================== MẶT ĐẤT ====================
  const mauDat = (o, x, y, z, nx, ny, nz, i) => {
    const le = 0.9 + 0.2 * ((i * 0.618) % 1), a = abs(x), t = a > 6 ? thuaTai(x, z) : null, n = fb(x * 0.16, z * 0.16, 5), n2 = fb(x * 0.9, z * 0.9, 6);
    if (t) { o.copy(MAU[t[0]]).lerp(MAU.bo2, 0.3 * ss(0.45, 0.75, n2)); if (t[2] < 0.5) o.lerp(MAU.bo, 0.8); }
    else o.copy(MAU.bo).lerp(MAU.bo2, 0.85 * ss(0.42, 0.72, n)).lerp(MAU.dat, 0.5 * ss(0.62, 0.8, n2));
    if (a < 4.6) o.lerp(MAU.soi, 0.85 * ss(4.6, 3.7, a + 0.9 * (n2 - 0.5))); if (ny < 0.86 && a > 8) o.lerp(MAU.cam, 0.75 * ss(0.86, 0.6, ny)); o.multiplyScalar(le);
  };
  const BR = 84, X0 = [3.45, 3.75, 4.1, 4.5, 4.9, 5.35, 5.8, 6.3, 6.9]; while (X0.at(-1) < BR) X0.push(min(BR, X0.at(-1) + lerp(0.75, 1.7, ss(7, 50, X0.at(-1))))); const Z1 = 150, Z0 = -72, nz = 210, zz = (j) => lerp(Z1, Z0, j / nz);
  for (const s of [-1, 1]) { const xs = s > 0 ? X0 : X0.map((x) => -x).reverse(), M = luoi(xs.length - 1, nz, (u, v, i, j) => { const jx = 0.24 * nv(xs[i] * 0.9, zz(j) * 0.9, 31) * ss(7, 9, abs(xs[i])), x = xs[i] + (abs(xs[i]) > 7 && abs(xs[i]) < BR - 0.1 ? jx : 0), z = zz(j) + (j && j < nz ? 0.5 * nv(xs[i] * 0.8, zz(j) * 0.8, 32) : 0); return [x, dat(x, z), z]; }, mauDat); M.receiveShadow = true; G.add(M); }
  { // phần xa: ô to dần, chìm xuống dưới phần gần
    const xs = [], zs = []; for (const x of [6, 10, 14, 19, 24, 29, 34, 39, 44, 49, 54, 59, 64, 69, 74, 79, 84, 90, 96, 103, 110, 126, 145, 170, 205, 250, 310, 390, 500, 660]) xs.push(x, -x); xs.push(0); xs.sort((a, b) => a - b); for (let z = 150; z > -72; z -= 18.5) zs.push(z); for (let z = -72; z > -250; z -= 4.5) zs.push(z); for (const z of [-252, -266, -288, -311, -335, -360, -390, -425, -470, -530, -610, -720, -860]) zs.push(z); zs.unshift(190, 240, 320, 450);
    const M = luoi(xs.length - 1, zs.length - 1, (u, v, i, j) => { const tron = i && i < xs.length - 1 && j && j < zs.length - 1 && zs[j] < -73 && zs[j] > -245 && abs(xs[i]) > 7 && abs(xs[i]) < 100, x = xs[i] + (tron ? 3.4 * nv(xs[i] * 0.4, zs[j] * 0.4, 33) : 0), z = zs[j] + (tron ? 3 * nv(xs[i] * 0.4, zs[j] * 0.4, 34) : 0), trong_ = abs(x) < BR - 0.1 && z > -71.9 && z < 149.9, tim = abs(x) < 5.9; return [x, tim ? yDuong(z) - 1.2 : dat(x, z) - (trong_ ? 1.6 : 0), z]; }, mauDat); M.receiveShadow = true; G.add(M);
  }
  // ==================== ĐƯỜNG ====================
  { const zs = []; for (let z = 170; z > -40; z -= 0.42) zs.push(z); for (let z = -40; z > -470; z -= 2.5) zs.push(z); const nh = zs.length - 1, Z = (v) => zs[Math.round(v * nh)], xs = [-3.5, -3.1, -2.7, -2.3, -1.9, -1.5, -1.1, -0.7, -0.35, 0, 0.35, 0.7, 1.1, 1.5, 1.9, 2.3, 2.7, 3.1, 3.5];
    const NHUA = C(0x8d8d8d), NH2 = C(0x7d7d7e), BUI = C(0xb3a58c), M = luoi(xs.length - 1, nh, (u, v, i, j) => { const z0 = Z(v), z = z0 + (j && j < nh && z0 > -38 ? 0.3 * nv(xs[i] * 3, z0 * 3, 44) : 0), x = xs[i] + (i === 0 || i === xs.length - 1 ? 0.22 : 0.26) * nv(z0 * 0.7 + i * 3, i, 41); return [x, dat(x, z) + 0.004, z]; }, (o, x, y, z, nx, ny, nz_, i) => { const banh = Math.exp(-(((abs(abs(x) - 1.35) - 0.72) / 0.28) ** 2)); o.copy(NHUA).lerp(NH2, 0.4 * banh + 0.6 * ss(0.56, 0.76, fb(x * 0.7, z * 0.22, 42))).lerp(BUI, 0.8 * ss(2.8, 3.35, abs(x)) + 0.14 * fb(x, z * 0.3, 43)).multiplyScalar(0.98 + 0.04 * ((i * 0.618) % 1)); }); M.receiveShadow = true; G.add(M);
    // vạch sơn: mép trắng liền, giữa đứt đoạn xen vàng và trắng
    const P = [], K = [], tg = (x0, x1, za, zb, c) => { const y = (x, z) => dat(x, z) + 0.02, q = [[x0, y(x0, za), za], [x1, y(x1, za), za], [x1, y(x1, zb), zb], [x0, y(x0, zb), zb]]; for (const k of [0, 1, 2, 0, 2, 3]) { P.push(...q[k]); K.push(c.r, c.g, c.b); } }, TR = C(0xf1eee4), VG = C(0xe9b54b);
    for (let z = 168; z > -420; z -= 1.5) for (const s of [-1, 1]) { const c = m.copy(TR).multiplyScalar(0.9 + 0.12 * r()); tg(s * RONG.vach - 0.085, s * RONG.vach + 0.085, z, z - 1.5, c); }
    for (let i = 0, z = 167; z > -420; z -= 3.3, i++) { const c = m.copy(i % 2 ? TR : VG).multiplyScalar(0.92 + 0.1 * r()); tg(-0.065, 0.065, z, z - 1.25, c); }
    // vết vá nhựa sẫm và vết nứt chạy dọc, trám nhựa đen
    const VA = [C(0x7b7b7c), C(0x828283), C(0x757576)], manh = (q, c) => { for (const k of [0, 1, 2, 0, 2, 3]) { P.push(q[k][0], dat(q[k][0], q[k][1]) + 0.012, q[k][1]); K.push(c.r, c.g, c.b); } };
    for (let i = 0; i < 26; i++) { const z = 99 - 150 * r(), x = (r() - 0.5) * 4.2, w = 0.35 + 0.8 * r(), d = 0.7 + 2.2 * r() ** 1.5, n = Math.max(1, Math.round(d / 0.8)), l = () => 0.09 * (r() - 0.5), c = chon(VA); let a = [x - w / 2 + l(), x + w / 2 + l()]; for (let k = 0; k < n; k++) { const b = [x - w / 2 + l(), x + w / 2 + l()], za = z - (k * d) / n, zb = z - ((k + 1) * d) / n; manh([[a[0], za], [a[1], za], [b[1], zb], [b[0], zb]], m.copy(c).multiplyScalar(0.97 + 0.06 * r())); a = b; } }
    for (let i = 0; i < 0; i++) { let x = (r() - 0.5) * 4.6, z = 152 - 170 * r(), a = x, w = 0.012 + 0.02 * r(); const n = 5 + Math.floor(12 * r()); for (let k = 0; k < n; k++) { const z2 = z - 0.18 - 0.3 * r(), b = a + 0.13 * (r() - 0.5), w2 = k === n - 1 ? 0.003 : 0.01 + 0.022 * r(); manh([[a - w, z], [a + w, z], [b + w2, z2], [b - w2, z2]], m.set(0x66645f)); a = b; z = z2; w = w2; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.computeVertexNormals(); const v = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); v.receiveShadow = true; G.add(v);
  }
  // ==================== RUỘNG ====================
  const o_ = { ma: [], ngo: [[], []], rieng: [[], [], []], hoa: [] }, RX = new Rung(5), GAN = (x, z) => abs(x) < 24 && z > -40;
  const MA = [0x9bdc45, 0x86cc3a, 0xb0e35a, 0x78bd36].map(C), NGO = [0xdcb878, 0xcaa05e, 0xe6c98f, 0xb98a50, 0xa9a45a].map(C), RI = [0x4f9a3a, 0x3f8733, 0x69b045, 0x86c450, 0x58a03c].map(C), RAU = [0x7fae3f, 0x95bf4a, 0x689a38].map(C);
  THUA.forEach(([l, x0, x1, z0, z1], k) => {
    const rai = (bx, bz, f) => { for (let x = x0 + 0.35; x < x1 - 0.3; x += bx) for (let z = z0 + 0.35; z < z1 - 0.3; z += bz) { const a = x + (r() - 0.5) * bx * 0.7, b = z + (r() - 0.5) * bz * 0.7, t = thuaTai(a, b); if (!t || t[1] !== k || t[2] < 0.25) continue; if (NHA.some(([hx, hz, R]) => Math.hypot(a - hx, b - hz) < R)) continue; f(a, dat(a, b), b); } };
    if (l === 'ma') rai(0.215, 0.23, (x, y, z) => o_.ma.push([x, y - 0.02, z, 0.31 * (0.8 + 0.4 * r()), m.clone().copy(chon(MA)).multiplyScalar(0.86 + 0.26 * fb(x * 0.4, z * 0.4, 8)), r() * 6.3]));
    if (l === 'ngo') rai(GAN((x0 + x1) / 2, (z0 + z1) / 2) ? 0.62 : 0.72, 0.6, (x, y, z) => o_.ngo[r() < 0.5 ? 0 : 1].push([x, y, z, 0.82 + 0.34 * r(), m.clone().copy(chon(NGO)).multiplyScalar(0.85 + 0.3 * r()), r() * 6.3]));
    if (l === 'rieng') rai(0.7, 0.68, (x, y, z) => { if (abs(x) > 30 && r() < 0.35) return; m.copy(chon(RI)).multiplyScalar(0.85 + 0.4 * fb(x * 0.2, z * 0.2, 9)); const k = 0.8 + 0.24 * r(); o_.rieng[Math.floor(r() * 3)].push([x, y, z, k, m.clone(), r() * 6.3]); if (r() < 0.015 + 0.06 * ss(0.45, 0.68, fb(x * 0.13, z * 0.1, 12))) o_.hoa.push([x + 0.1, y, z, k * (0.86 + 0.14 * r()), new THREE.Color().setScalar(0.85 + 0.35 * r()), r() * 6.3]); });
    if (l === 'rau') rai(0.7, 1.0, (x, y, z) => { m.copy(chon(RAU)).multiplyScalar(0.85 + 0.3 * r()); RX.dat([x, y + 0.12, z], [0, 1, 0], 0.5 + 0.2 * r(), m); });
  });
  bongNhan(CR.raiHinh(G, CR.hinhMa(9), o_.ma, { bong: false })); o_.ngo.forEach((ds, i) => CR.raiHinh(G, CR.hinhNgo(3 + i * 4), ds)); o_.rieng.forEach((ds, i) => CR.raiHinh(G, CR.hinhRiengTo(2 + i * 5, 7 + (i % 2)), ds));
  CR.raiHinh(G, CR.hinhHoaRieng(4), o_.hoa);
  // ==================== NÚI ====================
  const RN = khoiTron(new Rung(21)), RF = khoiTron(new Rung(33)), GN = new THREE.Group(), GF = new THREE.Group(); G.add(GN, GF); const nen = 0x24421d, O = [0, 2.4, 0], CG = [0, 1.6, 110]; // O: chỗ xe Google đứng, CG: chỗ đứng chụp ảnh cô gái
  const MANG = [{ tu: CG, b: -12.9, e: 17.4, w: 3.4, h: 7.2, ng: -0.42 }, { tu: O, b: -48, e: 25, w: 5.6, h: 8.2 }, { tu: O, b: -41.4, e: 16.2, w: 2.3, h: 3.4 }, { tu: O, b: -35.4, e: 15, w: 2.7, h: 4.6, ng: -0.15 }, { tu: O, b: -30.4, e: 12.6, w: 2.1, h: 3.6, ng: -0.2 }, { tu: O, b: -78, e: 19, w: 5.6, h: 6.8 }, { tu: O, b: -92, e: 17, w: 2.9, h: 3.2 }, { tu: O, b: -56, e: 13, w: 2.6, h: 3.4, xam: 1 }].map((f, i) => ({ ...f, sd: 3.1 + i * 11.3 }));
  // vách đá lớn bên trái: đỉnh chính, sống nối, vai phải, chân thoải về phía đèo
  const chung = { xanh: XANH, nen, y: 1, co: 1.7, day: 1.35, gon: 0.42, song: 0.13, khe: 0.56 }, vach = { ...chung, mang: MANG };
  const A = karst(GN, RN, { ...vach, c: cho(-44, 154), rx: 58, rz: 60, h: 148, seed: 3, mu: 2.1, nhon: 0.72, huong: 46, nu: 180, nv: 104, bui: [2600, 2.5], cay: 70 });
  const AB = karst(GN, RN, { ...vach, c: [-88, -134], rx: 41, rz: 52, h: 136, seed: 14, mu: 2.0, nhon: 0.8, huong: 50, nu: 160, nv: 96, bui: [1900, 2.5], cay: 40, trong: A.ben });
  const tr = (x, y, z) => A.ben(x, y, z) || AB.ben(x, y, z), B = karst(GN, RN, { ...vach, c: [-65, -158], rx: 32, rz: 54, h: 121, seed: 25, mu: 1.75, nhon: 0.95, gon: 0.3, huong: 48, nu: 150, nv: 96, bui: [1700, 2.4], cay: 50, trong: tr });
  karst(GN, RN, { ...chung, c: [-50, -214], rx: 27, rz: 40, h: 60, seed: 29, mu: 1.6, nhon: 1.0, gon: 0.3, huong: 48, nu: 90, nv: 50, bui: [700, 2.6], cay: 14, khe: 0.66, trong: (x, y, z) => tr(x, y, z) || B.ben(x, y, z) });
  // các chóp thấp dần về phía tây
  for (const [b, d, e, rx, seed] of [[-73, 142, 39, 40, 41], [-89, 176, 27.5, 44, 52], [-101, 205, 23, 46, 63], [-121, 230, 24, 62, 74]]) karst(GN, RN, { ...vach, c: cho(b, d), y: 3, rx, rz: rx * 1.05, h: d * Math.tan(e * D), seed, mu: 1.9, nhon: 0.8, huong: -b, nu: 110, nv: 64, co: 1.6, day: 1.35, bui: [650, 2.8], cay: 24, khe: 0.6 });
  // bên phải: sườn đồi rừng, rồi dãy răng cưa
  for (const [b, d, e, rx, rz, seed] of [[52, 196, 25, 92, 74, 81], [38, 262, 15.5, 84, 70, 82], [63, 262, 21.5, 80, 70, 83], [77, 560, 14.5, 120, 110, 84], [90, 360, 17, 76, 76, 85], [101, 380, 16, 74, 74, 86], [111, 400, 15, 80, 80, 87]]) karst(d < 300 ? GN : GF, d < 300 ? RN : RF, { ...chung, c: cho(b, d), y: 4, rx, rz, h: d * Math.tan(e * D), seed, ...(d < 300 ? { mu: 1.45, nhon: 1.25, khe: 1 } : { mu: 1.7, nhon: 0.9, khe: 1 }), gon: 0.3, huong: -b, nu: 100, nv: 54, co: d < 300 ? 1.9 : 5, day: 1.3, bui: d < 300 ? [1000, 3.1] : [120, 7], cay: d < 300 ? 40 : 14 });
  // cuối đường: dãy núi xa xanh lam, sống núi theo ảnh mẫu, có vệt đá trắng
  dayNui(GF, RF, { dinh: [[-34, 8], [-27, 10.5], [-21, 9], [-16, 9.6], [-12.5, 12], [-9.8, 13], [-7.4, 14], [-5.4, 14.9], [-3.2, 14], [-1.1, 14.4], [1.6, 13.9], [3.6, 12.3], [5.6, 11], [7.8, 11], [9.6, 12], [11.6, 13.1], [14.4, 12.3], [17.4, 10.2], [20.4, 10.7], [24.2, 8.6], [30, 10], [37, 8]], gan: 560, xa: 900, y0: 4, seed: 91, xanh: XANH_XA, nen: 0x2f5a47, co: 6.2, day: 0.95, bang: [{ b: -6.6, e: 10.6, w: 2.7, h: 1.9 }, { b: -3.1, e: 9.7, w: 1.9, h: 1.2 }, { b: 1.3, e: 8.5, w: 2.4, h: 0.85 }, { b: 4.3, e: 8.1, w: 1.3, h: 0.6 }, { b: 12.7, e: 9.2, w: 1.2, h: 0.55 }] });
  // sau lưng (Tây Nam): quả núi tròn đứng riêng có mảng đá cam, đồi thấp hai bên
  { const T = [0, 2, 20]; karst(GN, RN, { ...chung, c: [-34, 330], rx: 62, rz: 58, h: 96, seed: 111, mu: 1.9, nhon: 0.8, huong: 180, khe: 1, nu: 120, nv: 70, khoi: 9, mang: [{ tu: T, b: -173.5, e: 11, w: 3.2, h: 4, sd: 7.7 }] }); for (const [x, z, rx, h, seed] of [[95, 400, 80, 72, 112], [-150, 390, 80, 80, 113], [175, 330, 70, 52, 114], [30, 520, 90, 74, 115]]) karst(GN, RN, { ...chung, c: [x, z], rx, h, seed, mu: 1.7, nhon: 0.9, huong: 180, khe: 1, nu: 90, nv: 50, khoi: 12 }); }
  // gò đồi thấp trước dãy núi xa
  for (const [x, z, rx, h, seed] of [[64, -330, 56, 27, 101], [118, -390, 70, 36, 102], [-70, -340, 46, 26, 103], [22, -480, 60, 18, 104], [-34, -470, 60, 20, 105]]) karst(GN, RN, { ...chung, c: [x, z], y: dat(x, z) - 3, rx, rz: rx * 0.9, h, seed, mu: 1.5, nhon: 1.1, gon: 0.3, huong: 0, cung: 0.6, nu: 60, nv: 24, co: 2.8, day: 0.8, bui: [260, 3.4], cay: 8, khe: 1 });
  // ==================== CÂY ====================
  const RC = khoiTron(new Rung(45)), GC = new THREE.Group(), KT = new Khoi(), LA = []; G.add(GC); const CX = [0x3f6f2c, 0x4d8034, 0x5f9340, 0x39632b].map(C), CV = [0x7fa843, 0x93b84e, 0x6b973c].map(C);
  const bui = (x, z, s, ds = CX, o = {}) => RC.tan([x, dat(x, z) + 0.42 * s, z], [s, s * 0.78, s], m.clone().copy(chon(ds)).multiplyScalar(0.85 + 0.3 * r()), { co: min(0.9, 0.34 * s + 0.1), day: 0.8, sau: -2, ...o }), cay = (x, z, cao, ds = CX, o = {}) => RC.cay(x, dat(x, z) - 0.2, z, cao, m.clone().copy(chon(ds)).multiplyScalar(0.88 + 0.26 * r()), { co: 0.12 * cao ** 0.75, day: 0.85, sau: -2, ...o });
  /** Cây to tán rậm từ thấp lên cao. */
  const cayTo = (x, z, cao, ds = [CX[0], CX[3]], ro = 0.33) => { const y = dat(x, z) - 0.3, R = cao * ro, mm = m.clone().copy(chon(ds)).multiplyScalar(0.86 + 0.26 * r()), a0 = r() * 6; RC.than.them(new THREE.CylinderGeometry(cao * 0.016, cao * 0.03, cao * 0.5, 7), 0x5e4d3c, [x, y + cao * 0.24, z]); for (let i = 0; i < 9; i++) { const u = i / 8, a = a0 + i * 2.4, q = R * lerp(0.72, 0, u ** 1.4), s = R * lerp(0.6, 0.5, u) * (0.85 + 0.3 * r()); RC.tan([x + cos(a) * q, y + cao * lerp(0.24, 0.87, u), z + sin(a) * q], [s, s * 0.82, s], mm, { co: 0.085 * cao ** 0.8, day: 0.85, sau: -2, duoi: -0.7, xu: 0.35 }); } };
  for (const [x, z, h] of [[15.5, -156, 27], [23.5, -164, 25], [9.8, -172, 19], [30.5, -158, 18], [19, -178, 26]]) cayTo(x, z, h); // cụm cây to lệch phải ở cuối đường
  cay(38, -146, 23, [C(0x7f9a55), C(0x90a565)], { rong: 0.26, tan: 5, day: 0.5, than: 0x8a7a62 }); cayTo(46, -160, 16); cayTo(56, -150, 14); cayTo(9, -200, 15); cayTo(-9.8, -205, 14); cayTo(-12.5, -188, 13); cay(-8.6, -150, 12, CV, { rong: 0.2 }); cay(-10.5, -168, 13, [C(0x9a9a62)], { rong: 0.18, day: 0.4 });
  for (let i = 0; i < 46; i++) { const z = lerp(-215, -430, r()), s = r() < 0.5 ? -1 : 1, x = s * (8 + 34 * r() ** 1.4); r() < 0.6 ? cayTo(x, z, 8 + 9 * r(), CX) : cay(x, z, 7 + 9 * r()); }
  for (let i = 0; i < 120; i++) { const z = lerp(60, -210, i / 119) + 3 * r(), x = -lerp(62, 27, ss(20, -210, z)) - 9 * r(); r() < 0.3 ? cay(x, z, 6 + 6 * r()) : bui(x, z, 1.6 + 2.6 * r()); } // hàng cây bụi dưới chân vách
  for (let i = 0; i < 60; i++) { const z = lerp(20, -200, r()), x = 44 + 34 * r() + (z < -90 ? -12 : 0); r() < 0.4 ? cay(x, z, 6 + 7 * r()) : bui(x, z, 1.5 + 2.2 * r()); }
  for (let i = 0; i < 130; i++) { const s = r() < 0.72 ? -1 : 1, z = lerp(120, -120, r()), x = s * (36 + 42 * r()); if (thuaTai(x, z)?.[2] > 0.8 || NHA.some(([hx, hz, R]) => Math.hypot(x - hx, z - hz) < R)) continue; r() < 0.22 ? cay(x, z, 5 + 5 * r(), r() < 0.5 ? CX : CV) : bui(x, z, 0.8 + 1.5 * r(), r() < 0.5 ? CX : CV); } // bụi trên bờ ruộng bậc thang
  for (let i = 0; i < 26; i++) { const z = lerp(-22, -120, r()); bui(-(5.0 + 2.4 * r()), z, 0.8 + 1.1 * r(), r() < 0.5 ? CX : CV); } for (let i = 0; i < 22; i++) { const z = lerp(-60, -150, r()); bui(5.2 + 3 * r(), z, 0.8 + 1.3 * r(), CV); }
  for (let i = 0; i < 520; i++) { const s = r() < 0.5 ? -1 : 1, z = lerp(-74, -225, r()), x = s * (6.5 + 62 * r()); if (thuaTai(x, z)?.[2] > 0.6) continue; r() < 0.1 ? cay(x, z, 5 + 6 * r(), r() < 0.5 ? CX : CV) : bui(x, z, 0.6 + 1.3 * r() ** 1.6, r() < 0.45 ? CX : CV); } // bụi rải rác trên bãi phía xa
  for (let i = 0; i < 150; i++) { const z = lerp(110, -190, r()), x = 84 + 70 * r(); r() < 0.35 ? cay(x, z, 6 + 7 * r()) : bui(x, z, 1.2 + 2 * r(), r() < 0.6 ? CX : CV); }
  for (const [x, z, s] of [[-5.4, 61, 0.7], [-5.6, 34.8, 0.9], [5.6, 62.6, 0.75], [5.5, 20, 0.8], [-15, 100.8, 0.55], [-5.6, 4, 0.8], [5.8, -9.6, 0.9], [34, 98, 1.3], [-25, 77, 1.2], [-25.2, 112, 1.4]]) bui(x, z, s, CV);
  for (const c of [{ x: 6.9, z: -10.3, cao: 11, seed: 3 }, { x: -5.9, z: -19, cao: 9.5, seed: 8 }, { x: 6.8, z: 91, cao: 10.6, seed: 5, nga: [0.03, 0] }, { x: 6.6, z: 22, cao: 6.2, seed: 12 }, { x: -6.0, z: -62, cao: 9, seed: 15 }, { x: 6.9, z: -52, cao: 10, seed: 19 }, { x: 7.1, z: 57, cao: 8.6, seed: 23 }, { x: 6.7, z: 117.2, cao: 9.2, seed: 31, nga: [0.02, 0] }]) CR.cayLaKep(KT, LA, { ...c, y: dat(c.x, c.z) - 0.1 });
  CR.raiLaKep(GC, LA);
  // cỏ và cây dại hai bên lề
  { const CO = MAU.co.map(C), CV2 = MAU.co_vang.map(C), so = [[118, 150, 6], [40, 118, 26], [-60, 40, 13], [-330, -60, 3]]; for (const [za, zb, day] of so) for (let i = 0; i < day * (zb - za) * 2.6; i++) { const s = r() < 0.5 ? -1 : 1, a = 3.32 + 3.0 * r() ** 0.85, z = lerp(za, zb, r()), x = s * a, n = fb(x * 0.5, z * 0.35, 61); if (n < 0.36 + 0.24 * ss(4.4, 3.3, a)) continue; m.copy(n > 0.66 && r() < 0.5 ? chon(CV2) : chon(CO)).multiplyScalar(0.82 + 0.34 * r()); const k = za < -60 ? 2.2 : 1; r() < 0.72 ? RC.dat([x, dat(x, z) - 0.02, z], [0.25 * (r() - 0.5), 1, 0.25 * (r() - 0.5)], k * (0.2 + 0.3 * r()), m, 'co') : RC.dat([x, dat(x, z) + 0.06, z], [0, 1, 0], k * (0.2 + 0.28 * r()), m); } }
  // ==================== NHÀ, CỘT ĐIỆN ====================
  const KN = new Khoi(); for (const [x, z, , a, o] of NHA) DD.nhaTon(KN, { x, y: dat(x, z) + 0.02, z, a, ...o });
  { // quanh nhà: vài bụi chuối, bụi cây sau hè
    const CH = [], MC = [0x8fbf45, 0x79ab3a, 0xa3cc55].map(C); for (const [x, z, R, a, o] of NHA) for (let i = 0; i < 9; i++) { const g = a + PI * (0.62 + 0.86 * (i / 8)) + 0.2 * r(), q = R * (0.78 + 0.25 * r()), px = x + sin(g) * q, pz = z + cos(g) * q; if (i % 3 === 1) for (let k = 0; k < 3; k++) CH.push([px + 0.9 * (r() - 0.5), dat(px, pz) - 0.1, pz + 0.9 * (r() - 0.5), 1.25 + 0.6 * r(), m.clone().copy(chon(MC)).multiplyScalar(0.85 + 0.3 * r()), r() * 6.3]); else bui(px, pz, 0.8 + 0.8 * r(), r() < 0.5 ? CX : CV); }
    CR.raiHinh(G, CR.hinhChuoi(4), CH);
  }
  for (let z = -196; z > -330; z -= 6) for (const s of [-1, 1]) DD.cocTieu(KN, s * 3.42, yDuong(z), z); DD.cotKm(G, { x: 4.35, y: dat(4.35, 63) - 0.05, z: 63, a: 0.12 });
  bong(KN.xong()); G.add(bong(KN.xong()), bong(KT.xong()));
  RX.xong(GC); RC.xong(GC); RN.xong(GN); RF.xong(GF); bong(GC); bong(GN); bong(GF, false, false);
  // phóng đại: núi cao thêm, vách ngả ra ôm lấy đường
  GN.matrixAutoUpdate = false; GN.matrix.set(1, 0.13, 0, 0, 0, 1.3, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); GF.scale.set(1, 1.35, 1);
  return { G, dat, thongTin: { la: RN.la.length + RF.la.length + RC.la.length + RX.la.length, co: RC.co.length, laKep: LA.length, ngo: o_.ngo[0].length + o_.ngo[1].length, rieng: o_.rieng.reduce((a, b) => a + b.length, 0), ma: o_.ma.length } };
}
const bongNhan = (I) => I;
/** Tán cây chỉ còn một khối tròn, không rắc lá. */
function khoiTron(R) { R.tan = function ([x, y, z], [rx, ry, rz], c) { this.loi.push([x, y, z, rx, ry, rz, c.r, c.g, c.b]); }; return R; }
/** Nhà: x, z, bán kính chừa trống, góc xoay, kiểu. */
const NHA = [];
