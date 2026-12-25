/** Đất, núi phủ cây tròn, tháp đá vách trắng và mây của hồ Thang Hen. */
import { THREE, C, luoi, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
import { VL_MAY } from '/canh-ngoc-con/src/khi-troi.mjs'; import { dat, nh, cachHo, boDong, baiCo, ganDuong, THAP, CUA, CHU, NHA, BE, oChu, huongDo } from './ban-do.mjs';
const XANH = [0x2f7440, 0x3c8543, 0x509a43, 0x6cb249, 0x93c957].map(C), VANG = C(0xb9b24a), CO = [0x6fb53c, 0x86c546, 0x5ea338].map(C), DAT = C(0xc39a68), RUNG = C(0x2d6637), D = PI / 180;

// ==================== THÁP ĐÁ ====================
const DANG = [[0, 116], [0.12, 100], [0.3, 82], [0.5, 72], [0.7, 63], [0.84, 51], [0.93, 35], [0.98, 17], [1, 0]]; // [độ cao, bán kính]
const rong = (v) => { let i = 0; while (i < DANG.length - 2 && v > DANG[i + 1][0]) i++; const [a, b] = DANG[i], [c, d] = DANG[i + 1]; return lerp(b, d, ss(0, 1, (v - a) / (c - a)) * 0.35 + 0.65 * kep((v - a) / (c - a))); };
const SAT = Array.from({ length: 361 }, (_, i) => { let R = 30; while (R < 140 && cachHo(THAP.x + sin(i * D) * R * 1.02, THAP.z + cos(i * D) * R * 0.92) > 4) R += 1; return R; }), toiBo = (th) => { const a = ((((th / D) % 360) + 360) % 360), i = Math.floor(a); return lerp(SAT[i], SAT[i + 1], a - i); };
/** Mặt tháp đá: th 0 là hướng nam (+Z), tăng về phía đông. */
export const matThap = (th, v) => { let R = rong(v) * (1 + 0.26 * nh(sin(th) * 1.2, cos(th) * 1.2 + v * 0.9, 21) + 0.12 * nh(th * 3, v * 5, 22) * (1 - v)); R = min(R, toiBo(th) + 3 * v); return [THAP.x + 9 * v + sin(th) * R * 1.02, v * THAP.cao, THAP.z + cos(th) * R * 0.92]; };
// Mảng vách trắng đo theo góc nhìn từ đầu bè: [hướng, độ cao, nửa rộng, nửa cao] (độ)
const VACH = [[315.2, 17.0, 5.6, 4.7], [323.6, 18.0, 4.7, 5.0]], [mx, mz] = [BE.noi.x + BE.hx * 8, BE.noi.z + BE.hz * 8];
/** Độ lộ đá: dương là đá trần. */
export const loVach = (x, y, z) => { const dx = x - mx, dz = z - mz, d = Math.hypot(dx, dz), b = Math.atan2(dx, -dz) / D + 360, e = Math.atan2(y - 1.8, d) / D; let L = -1; if (z < THAP.z - 6) return -1; for (const [b0, e0, w, h] of VACH) { const s = (b - b0) / w, t = (e - e0) / h; L = max(L, 1 - abs(s) ** 2.4 - abs(t) ** 2.4 + 1.5 * nh(b * 0.3, e * 0.26, 23)); } const s = (b - 319.6 - 1.2 * nh(e * 0.5, 3, 24)) / 1.9, t = kep((e - 15.5) / 7); return min(L, 1.2 * abs(s) - 1.5 * t + 0.55); };
const mauDa = (o, a, y, i) => { o.set(0xf1ebdc).lerp(C(0xd9c49b), 0.75 * ss(0.05, 0.22, nh(a / 13, y / 30, 24))).lerp(C(0xa9a79f), 0.8 * ss(0.08, 0.2, nh(a / 5.5, y / 60, 25))).lerp(C(0x6e6d68), 0.6 * ss(0.17, 0.27, nh(a / 3.4 + 9, y / 80, 26))); o.multiplyScalar(0.93 + 0.14 * ((i * 0.618) % 1)); };

function thap(G, BUI, r) {
  const nu = 104, nv = 34, M = luoi(nu, nv, (u, v, i, j) => { const th = 2 * PI * (u + (i && i < nu && j && j < nv ? (0.55 / nu) * nh(i * 1.7, j * 2.1, 27) * 2 : 0)), w = kep(v + (j && j < nv ? (0.5 / nv) * nh(i * 1.3, j * 1.9, 28) * 2 : 0)), p = matThap(th, w), L = loVach(...p), lui = ss(-0.1, 0.25, L), k = lui * (2.5 + 9 * (nh(th * 4.2, w * 3.2, 29) + 0.2) + 5 * nh(th * 10, w * 9, 30)); return [p[0] - sin(th) * k, p[1], p[2] - cos(th) * k]; },
    (o, x, y, z, nx, ny, nz, i) => { if (loVach(x, y, z) > 0) mauDa(o, x * 0.7 + z * 0.7, y, i); else o.copy(RUNG).lerp(XANH[1], 0.5 * ss(-0.1, 0.2, nh(x / 20, z / 20 + y / 20, 31))).multiplyScalar(0.85 + 0.2 * ((i * 0.618) % 1)); }, { vl: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }) });
  M.castShadow = M.receiveShadow = true; M.name = 'thap-da'; G.add(M); const o = new THREE.Color();
  for (let i = 0; i < 7600; i++) { const th = r() * 2 * PI, v = 0.985 * r() ** 1.1; if (r() > 0.25 + rong(v) / 110) continue; const p = matThap(th, v), s = (5.2 + 4 * r()) * lerp(1, 0.8, v); if (loVach(...p) > -0.16 || cachHo(p[0], p[2]) < 0.5 || p[1] < 2.5) continue; const k = kep(0.2 + 0.5 * (nh(p[0] / 40, p[1] / 40, 32) + 0.5) + 0.25 * v + 0.3 * (r() - 0.5)); BUI.push([p[0] - sin(th) * 0.35 * s, p[1] + 0.1 * s, p[2] - cos(th) * 0.35 * s, s, 0.86, o.copy(XANH[min(4, Math.floor(k * 5))]).getHex()]); }
  // vài bụi bám trên mặt vách cho khỏi trống
  for (let i = 0; i < 900; i++) { const th = r() * 2 * PI, v = 0.35 + 0.6 * r(), p = matThap(th, v), L = loVach(...p); if (L < 0.05 || L > 0.55 || r() > 0.16) continue; BUI.push([p[0] - sin(th) * 4, p[1], p[2] - cos(th) * 4, 2.2 + 1.8 * r(), 0.8, XANH[2].getHex()]); }
}

// ==================== MẶT ĐẤT ====================
const mauDat = (o, x, y, z, nx, ny, nz, i) => { const s = cachHo(x, z), b = baiCo(x, z), n = nh(x / 17, z / 17, 33) + 0.5, [k] = ganDuong(x, z), rung = o.copy(RUNG).lerp(XANH[2], 0.55 * n);
  const bd = boDong(x, z), co = max(b, lerp(0.4, 1, bd) * ss(lerp(7, 20, bd), lerp(3, 9, bd), s + 9 * bd * nh(x / 15, z / 15, 34)), ss(13, 7, k)); if (co > 0) rung.lerp(C(0xffffff).copy(CO[0]).lerp(CO[1], ss(0.4, 0.75, n)).lerp(CO[2], ss(0.45, 0.2, n)), co); if (s > 420) o.lerp(XANH[2], 0.55); o.lerp(DAT, 0.95 * ss(2.1, 0.7, y) * ss(6, 3, s)); if (co < 0.3 && ny < 0.8) o.lerp(RUNG, 0.6); o.multiplyScalar(0.92 + 0.15 * ((i * 0.618) % 1)); };
const GAN = [-6, 296, -152, 300]; // ô lưới mịn: x0, x1, z0, z1
function matDat(G) {
  const o = (x0, x1, z0, z1, b, ha, ten) => { const nx = Math.round((x1 - x0) / b), nz = Math.round((z1 - z0) / b), M = luoi(nx, nz, (u, v, i, j) => { const bien = !i || !j || i === nx || j === nz, x = lerp(x0, x1, u) + (bien ? 0 : 0.7 * b * nh(i * 1.7, j * 2.3, 35)), z = lerp(z1, z0, v) + (bien ? 0 : 0.7 * b * nh(i * 2.1 + 9, j * 1.3, 36)); return [x, dat(x, z) - ha(x, z), z]; }, mauDat); M.receiveShadow = true; M.castShadow = b < 40; M.name = ten; G.add(M); };
  const trong = (x, z, m) => x > GAN[0] + m && x < GAN[1] - m && z > GAN[2] + m && z < GAN[3] - m;
  o(...GAN, 2.4, () => 0, 'dat-gan'); o(-960, 720, -760, 760, 12, (x, z) => (trong(x, z, 8) ? 9 : 0), 'dat-vua'); o(-3700, 3500, -3500, 3500, 70, (x, z) => (x > -900 && x < 660 && z > -700 && z < 700 ? 600 : 0), 'dat-xa');
}

// ==================== CÂY ====================
const xaHo = (x, z) => Math.hypot(x - 70, z + 10);
function rungCay(BUI, r) {
  const o = new THREE.Color(), cay = (x, z, s, ep = 0.88) => { const h = cachHo(x, z); if (h < s * 0.55 + 1.5 || baiCo(x, z) > 0.12 || ganDuong(x, z)[0] < s + 4.5 || Math.hypot(x - CUA.x + 14, z - CUA.z) < 24 || NHA.some(([a, b]) => Math.hypot(a - x, b - z) < 9 + s) || oChu(x, z, 0.75 * s)) return; const y = dat(x, z); if (Math.hypot(x - THAP.x, z - THAP.z) < 74) return;
    const k = kep(0.16 + 0.6 * (nh(x / 75, z / 75, 37) + 0.5) + 0.2 * ss(30, 190, y) + 0.34 * (r() - 0.5)); o.copy(XANH[min(4, Math.floor(k * 5))]); if (r() < 0.025) o.lerp(VANG, 0.5); BUI.push([x, y + s * 0.24, z, s, ep, o.getHex()]); };
  for (let i = 0; i < 30000; i++) { const x = lerp(-960, 720, r()), z = lerp(-760, 760, r()), y = dat(x, z); if (y < 0) continue; cay(x, z, (6.6 + 4.6 * r()) * (y < 6 ? 0.7 : 1)); const doc = Math.hypot(dat(x + 5, z) - y, dat(x, z + 5) - y) / 5; for (let k = 0; k < min(3, doc * 1.6 - 0.5 + r()); k++) cay(x + 9 * (r() - 0.5), z + 9 * (r() - 0.5), 5 + 4 * r()); }
  for (let i = 0; i < 26000; i++) { const a = r() * 2 * PI, d = lerp(600, 3300, r() ** 0.75), x = cos(a) * d - 100, z = sin(a) * d; if (x > -960 && x < 720 && abs(z) < 760) continue; if (dat(x, z) < 12 && r() < 0.6) continue; cay(x, z, lerp(13, 24, ss(700, 3000, d)) * (0.7 + 0.6 * r()), 0.8); }
  for (let i = 0; i < 9000; i++) { const x = lerp(-700, 420, r()), z = lerp(-440, 420, r()), s = 1.6 + 2.6 * r(), h = cachHo(x, z); if (h < 2 + s * 0.4 || h > 26 || oChu(x, z, 1) || baiCo(x, z) > 0.05 || ganDuong(x, z)[0] < 6 || boDong(x, z) > 0.4) continue; BUI.push([x, dat(x, z) + 0.3 * s, z, s, 0.85, XANH[2 + Math.floor(r() * 3)].getHex()]); } // bụi thấp sát mép nước
}
/** Vẽ mọi khối cây tròn: gần mịn, xa thô. BUI: [x, y, z, cỡ, độ bẹt, màu]. */
export function veBui(G, BUI) {
  const g = [new THREE.IcosahedronGeometry(1, 2), new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(1, 0)]; for (const w of g.slice(0, 2)) { const p = w.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.34 * nh(x * 1.6, z * 1.6 + y * 2.1, 38) + (w === g[0] ? 0.3 * nh(x * 3.4 + y * 2, z * 3.4 - y * 3, 39) : 0); p.setXYZ(i, x * k, y * k, z * k); } w.computeVertexNormals(); }
  const chia = [[], [], []]; for (const b of BUI) { const d = xaHo(b[0], b[2]); chia[d < 210 ? 0 : d / b[3] < 78 ? 1 : 2].push(b); } const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), r = mulberry32(5);
  chia.forEach((ds, k) => { if (!ds.length) return; const I = new THREE.InstancedMesh(g[k], new THREE.MeshLambertMaterial({ flatShading: true }), ds.length); ds.forEach(([x, y, z, s, b, m], i) => { I.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(U, r() * 6.3), S.set(s * (0.85 + 0.3 * r()), s * b, s * (0.85 + 0.3 * r())))); I.setColorAt(i, c.set(m).multiplyScalar(0.9 + 0.2 * r())); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.name = ['cay-gan', 'cay-vua', 'cay-xa'][k]; G.add(I); }); return chia.map((d) => d.length);
}
/** Mây súp lơ trắng đáy phẳng, trôi quanh chân trời. */
function may(G) { const r = mulberry32(12), L = []; for (const [b, d, y, s] of [[318, 4600, 1500, 330], [300, 5200, 1250, 380], [338, 5000, 2050, 300], [286, 4800, 1900, 300], [262, 5200, 1350, 360], [235, 5000, 1750, 320], [205, 5200, 1300, 360], [172, 5000, 1650, 330], [146, 5400, 1250, 380], [118, 5000, 1800, 320], [90, 5200, 1350, 360], [60, 5000, 1700, 320], [30, 5200, 1350, 350], [5, 5000, 1500, 320]]) { const [x, z] = huongDo(b).map((v) => v * d), [cx, sx] = [cos(b * D), sin(b * D)], n = 9 + Math.floor(5 * r()); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 - 1, k = s * (0.34 + 0.5 * (1 - t * t) * (0.6 + 0.6 * r())); L.push([x + cx * t * s * 1.75, y + k * 0.42 + 30 * r(), z + sx * t * s * 1.75 + s * 0.4 * (r() - 0.5), k]); } }
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.35) p.setY(i, -0.35 + 0.12 * (p.getY(i) + 0.35)); g.computeVertexNormals(); const I = new THREE.InstancedMesh(g, VL_MAY, L.length), M = new THREE.Matrix4(); L.forEach(([x, y, z, k], i) => I.setMatrixAt(i, M.makeScale(k * 1.15, k * 0.78, k).setPosition(x, y, z))); I.frustumCulled = false; I.name = 'may'; G.add(I); }

export function nuiRung(G) { const BUI = [], r = mulberry32(41); matDat(G); thap(G, BUI, r); rungCay(BUI, r); may(G); return veBui(G, BUI); }
