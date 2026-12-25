/** Đất, rừng tròn, dãy núi đá vôi phía sau và mây của thác Bản Giốc. */
import { THREE, C, Khoi, Rung, luoi, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
import { VL_MAY } from '/canh-ngoc-con/src/khi-troi.mjs'; import { nhinHoNho, xaHoNho, HO_NHO, dat, nh, loai, cSong, c1, c2, c3, cDoi, ganLen, baiSoi, NGAM, MOC836, cSan, CHAN_DOI, huongDo, benKia, LEN, dongSong } from './ban-do.mjs';
const XANH = [0x2c6e3e, 0x3a8242, 0x4e9843, 0x6ab049, 0x90c656].map(C), VANG = [0xc7a94e, 0xb99a62, 0xa9a84c].map(C), CO = [0x6fb53c, 0x86c546, 0x5ea338].map(C), SOI = [0xd6bf8e, 0xc6aa76, 0xe3d2a8].map(C), DAT = [0xb98a5c, 0xcda274, 0x97693f].map(C), RUNG = C(0x2d6637), TUFA = [0x9a7440, 0x7f8a3e, 0x6b5230].map(C), DA = [0xd8d2c2, 0xb5b0a4, 0x8d8a82].map(C), D = PI / 180;
/** Vách đá lộ trên dãy núi phía bắc: dương là đá trần. */
const VACH = [[-348, 214, 36, 40], [-268, 246, 30, 50], [-200, 276, 30, 44], [-122, 236, 46, 34], [-44, 268, 34, 46], [42, 228, 42, 34], [116, 256, 34, 42], [206, 224, 38, 36], [288, 236, 40, 46], [400, 210, 46, 40], [-150, 178, 30, 24], [80, 176, 36, 22]];
export const loVach = (x, y, z, ny) => (z > -860 && z < -420 && abs(x) < 460 ? max(...VACH.map(([a, b, w, h]) => 1 - ((x - a) / w) ** 2 - ((y - b) / h) ** 2)) + 1.5 * nh(x / 26, y / 30, 24) * 2 * 0.5 - 0.12 : y < 95 || z > -420 ? -1 : 2.6 * nh(x / 92, z / 92 + y / 210, 24) * 2 + 0.9 * nh(x / 30, y / 26, 25) * 2 + 0.5 * ss(0.86, 0.6, ny) + 0.75 * ss(150, 300, y) - 0.45 * ss(395, 450, y) - 1.95 - (z < -900 || x < -900 ? 1.2 : 0));

// ==================== MẶT ĐẤT ====================
const mauDat = (o, x, y, z, nx, ny, nz, i) => {
  const L = loai(x, z), n = nh(x / 17, z / 17, 33) + 0.5, a = nh(x / 5, z / 5, 34) + 0.5, le = 0.93 + 0.14 * ((i * 0.618) % 1);
  if (max(abs(x + 40), abs(z + 60)) > 420 || (L === 'kia' && cSong(x, z) > 60)) { const v = loVach(x, y, z, ny); if (v > 0) o.copy(DA[0]).lerp(DA[1], ss(0.35, 0.65, nh(x / 24, y / 30, 26) + 0.5)).lerp(DA[2], 0.5 * ss(0.5, 0.75, nh(x / 11, y / 50, 27) + 0.5)); else o.copy(RUNG).lerp(XANH[2], 0.5 + 0.4 * n); return o.multiplyScalar(le); }
  if (L === 'quay') return o.copy(SOI[1]).lerp(C(0x3f7f68), 0.6).multiplyScalar(le);
  if (L === 'song') return o.copy(SOI[1]).lerp(C(0x4f8f78), ss(-0.2, -1.6, y)).multiplyScalar(le);
  { const [e, , , , k] = dongSong(x, z); if (e < 26 && (k === 2 ? x > 300 : L === 'tren' || L === 'doi') && (k === 2 || c3(x, z) < -6)) return o.copy(CO[0]).lerp(CO[1], ss(0.35, 0.7, n)).lerp(CO[2], ss(0.45, 0.2, n)).lerp(SOI[1], ss(4.5, 1, e)).lerp(RUNG, 0.5 * ss(12, 26, e)).multiplyScalar(le); }
  if (L === 'long' || L === 'ho') return o.copy(TUFA[0]).lerp(TUFA[1], ss(0.35, 0.6, a)).lerp(TUFA[2], 0.5 * ss(0.6, 0.35, n)).multiplyScalar(le);
  if (L === 'tren') return o.copy(TUFA[1]).lerp(XANH[2], ss(5, 16, -c3(x, z))).multiplyScalar(le);
  const s = cSong(x, z), b = baiSoi(x, z); if (L === 'bo') { o.copy(CO[0]).lerp(CO[1], ss(0.4, 0.75, n)).lerp(CO[2], ss(0.45, 0.2, n)); o.lerp(SOI[a > 0.55 ? 0 : 1], kep(b * 1.25 - 0.55 * ss(0.62, 0.85, a) * ss(9, 20, s) + ss(4, 0.5, s))); } else if (L === 'kia') { o.copy(RUNG).lerp(CO[0], 0.55 * n); o.lerp(SOI[1], ss(3, 0.5, s)); } else o.copy(RUNG).lerp(XANH[2], 0.5 * n);
  const [k] = ganLen(x, z); if (k < 4) o.lerp(DAT[a > 0.5 ? 0 : 1], ss(1.9, 0.9, k + 0.8 * (a - 0.5))); const q = Math.hypot((x - NGAM.x) / NGAM.rx, (z - NGAM.z) / NGAM.rz); if (q < 1.6) o.lerp(CO[a > 0.5 ? 0 : 2], ss(1.6, 1.1, q)).lerp(DAT[1], 0.9 * ss(0.95, 0.5, q + 0.5 * (a - 0.5)));
  return o.multiplyScalar(le);
};
const GAN = [-270, 210, -270, 132];
function matDat(G) {
  const o = (x0, x1, z0, z1, b, ha, ten, xe = 0.7) => { const nx = Math.round((x1 - x0) / b), nz = Math.round((z1 - z0) / b), M = luoi(nx, nz, (u, v, i, j) => { const bien = !i || !j || i === nx || j === nz, x = lerp(x0, x1, u) + (bien ? 0 : xe * b * nh(i * 1.7, j * 2.3, 35)), z = lerp(z1, z0, v) + (bien ? 0 : xe * b * nh(i * 2.1 + 9, j * 1.3, 36)); return [x, dat(x, z) - ha(x, z), z]; }, mauDat); M.receiveShadow = true; M.castShadow = b < 40; M.name = ten; G.add(M); return M; };
  const trong = (x, z, m) => x > GAN[0] + m && x < GAN[1] - m && z > GAN[2] + m && z < GAN[3] - m, O1 = [-137, -73, -123, -25];
  o(...GAN, 2.4, (x, z) => (x > O1[0] + 2.4 && x < O1[1] - 2.4 && z > O1[2] + 2.4 && z < O1[3] - 2.4 ? 3 : 0), 'dat-gan'); o(...O1, 0.8, () => 0, 'dat-loi-len'); // ô mịn ôm lối lên và chỗ ngắm
  o(-1150, 1050, -1300, 900, 13, (x, z) => (trong(x, z, 9) ? 12 : 0), 'dat-vua'); o(-4100, 4100, -4100, 4100, 82, (x, z) => (x > -1080 && x < 980 && z > -1230 && z < 830 ? 700 : 0), 'dat-xa');
}

// ==================== CÂY ====================
/** Khoảng cách tới các chỗ đặt máy, để biết cây nào cần mịn. */
const xaMay = (x, z) => min(Math.hypot(x + 118, z + 104), Math.hypot(x + 20, z + 40) * 0.9, Math.hypot(x + 76, z + 52));
/** Vùng phải thoáng: trước chỗ ngắm, trên bãi, quanh sân mốc, trên lối. */
function thoang(x, z, s, y) {
  if (ganLen(x, z)[0] < s * 0.9 + 1.7 || nhinHoNho(x, z)) return true; if (cSan(x, z) < s * 0.9 + 0.3) return true;
  const dx = x - NGAM.x, dz = z - NGAM.z, d = Math.hypot(dx, dz), b = (Math.atan2(dx, -dz) / D + 360) % 360; if (d < 8.5 + s || (d < 40 && (b > 296 || b < 62) && y + s > 18.8)) return true;
  if (x > -84 && x < -60 && z < -50 && z > -74) return true; return baiSoi(x, z) > 0.02;
}
function rung(BUI, r) {
  const o = new THREE.Color(), them = (x, z, s, ep = 0.88, them_ = 0) => { const y = dat(x, z), L = loai(x, z); if (L === 'song' || L === 'long' || L === 'ho' || L === 'quay') return; { const e = dongSong(x, z)[0]; if (e < s * 0.8 + 1) return; if (e < 46 && x < -240 && nh(x / 24, z / 24, 43) > -0.11) return; } if (L === 'tren' && c3(x, z) > -(s + 3.5)) return; if (L === 'doi' && (c2(x, z) < 0 || c1(x, z) < 0) && cDoi(x, z) > -(s * 0.7 + 1)) return; if ((L === 'bo' || L === 'kia') && cSong(x, z) < s * 0.55 + (L === 'bo' ? 3 : 0.5)) return; if (c1(x, z) > 0 && c1(x, z) < s + 1.5) return; if (thoang(x, z, s, y)) return; if (loVach(x, y, z, 0.8) > 0.02) return;
    const k = kep(0.12 + 0.62 * (nh(x / 75, z / 75, 37) + 0.5) + 0.22 * ss(20, 190, y) + 0.34 * (r() - 0.5)); o.copy(XANH[min(4, Math.floor(k * 5))]); const vg = L === 'tren' ? 0.5 * ss(60, 12, abs(x + 86)) * ss(-270, -200, z) : L === 'kia' ? 0.38 * ss(90, 20, Math.hypot(x + 40, z + 225)) : 0.02; if (s < 4.4 && r() < vg * 1.3) o.lerp(VANG[Math.floor(r() * 3)], 0.75); BUI.push([x, y + s * 0.24 + them_, z, s, ep, o.getHex()]); };
  // rừng quanh thác
  for (let i = 0; i < 21000; i++) { const x = lerp(-420, 420, r()), z = lerp(-440, 380, r()), L = loai(x, z); if (L === 'bo' && nh(x / 34, z / 34, 42) < (cSong(x, z) < 30 ? 0.05 : -0.02)) continue; const doi = L === 'doi' && x > -190; if (L === 'tren' && c3(x, z) > -36) { for (let k = 0; k < 4; k++) them(x + 7 * (r() - 0.5), z + 7 * (r() - 0.5), 1.7 + 1.7 * r(), 0.86); continue; } if (doi && ganLen(x, z)[0] < 26) { for (let k = 0; k < 4; k++) them(x + 8 * (r() - 0.5), z + 8 * (r() - 0.5), 1.5 + 1.5 * r(), 0.88, 0.5 * r()); continue; } them(x, z, (doi ? 3.6 + 2.8 * r() : 4.2 + 3.6 * r()) * (L === 'bo' ? 0.62 : 1), 0.9, doi ? 1.4 * r() : 0); }
  // gò cây và đá giữa ghềnh, hàng cây ven khúc sông trên
  for (const [x, z, n] of [[-262, -206, 5], [-284, -172, 7], [-296, -208, 6], [-306, -186, 4], [-322, -166, 7], [-334, -206, 8], [-352, -178, 5], [-268, -178, 3], [-398, -236, 9], [-420, -188, 4], [-455, -226, 6]]) for (let i = 0; i < n; i++) { const s = 1.5 + 1.8 * r(), a = r() * 6.3, d = 5.5 * r(), px = x + cos(a) * d * 1.5, pz = z + sin(a) * d; o.copy(r() < 0.22 ? VANG[2] : XANH[1 + Math.floor(3 * r())]); BUI.push([px, dongSong(px, pz)[1] + 0.35 * s, pz, s, 0.9, o.getHex()]); }
  // sườn núi và núi xa
  for (let i = 0; i < 52000; i++) { const g = i < 33000, x = g ? lerp(-980, 760, r()) : lerp(-1150, 1050, r()), z = g ? lerp(-1080, -300, r()) : lerp(-1300, 900, r()); if (x > -420 && x < 420 && z > -440 && z < 380) continue; them(x, z, 8 + 5.4 * r(), 0.85); }
  for (let i = 0; i < 38000; i++) { const g = i < 23000, a = g ? lerp(-3.05, -0.5, r()) : r() * 2 * PI, d = g ? lerp(1100, 2500, r() ** 0.8) : lerp(900, 3600, r() ** 0.75), x = cos(a) * d, z = sin(a) * d; if (x > -1150 && x < 1050 && z > -1300 && z < 900) continue; them(x, z, lerp(15, 26, ss(900, 3200, d)) * (0.7 + 0.6 * r()), 0.8); }
  // tán cây rủ kín bờ phải nhánh thác phía nam và vách bờ dưới đồi
  for (let i = 0; i < 260; i++) { const t = r(), u = 2 + t * (CHAN_DOI.length - 3.001), q = Math.floor(u), x = lerp(CHAN_DOI[q][0], CHAN_DOI[q + 1][0], u - q) + 3 * (r() - 0.5), z = lerp(CHAN_DOI[q][1], CHAN_DOI[q + 1][1], u - q) + 2.5 * (r() - 0.5), y = lerp(0.8, lerp(9, 15.5, ss(0.35, 0.9, t)), r()), s = 1.5 + 1.7 * r(), vao = 0.42 * y; if (cSan(x, z) < s + 0.6 || ganLen(x - vao, z)[0] < s + 1.8) continue; o.copy(XANH[Math.floor(4 * r())]); BUI.push([x - vao, y, z + 0.2 * vao, s, 0.88, o.getHex()]); }
  // che đầu vách của nhánh thác phía nam, nhìn từ sân mốc
  { const B = BACTHAC[0], n = B.P.length, k = Math.hypot(B.P[0][0] + 98, B.P[0][1] + 88) < Math.hypot(B.P[n - 1][0] + 98, B.P[n - 1][1] + 88) ? 0 : n - 1, [ex, ez] = B.P[k], [nx, nz] = B.N[k], h = k ? 1 : -1; for (let i = 0; i < 70; i++) { const y = lerp(0.6, B.YT[k] + 0.6, r()), s = 0.9 + 1.1 * r(), u = 0.9 + 1.4 * r(), v = lerp(-3.5, 1.3, r()); o.copy(XANH[Math.floor(4 * r())]); BUI.push([ex + nx * v - nz * u * h, y, ez + nz * v + nx * u * h, s, 0.88, o.getHex()]); } }
  // bụi thấp ven nước, trên khối đá bậc trên
  for (let i = 0; i < 9000; i++) { const x = lerp(-262, 200, r()), z = lerp(-262, 70, r()), L = loai(x, z), s = 0.9 + 1.7 * r(); if (L === 'song' || L === 'long' || L === 'ho') continue; const y = dat(x, z); if (L === 'tren' ? c3(x, z) > -(s + 1.4) || c3(x, z) < -22 || UOT(x, z) < s + 0.5 : cSong(x, z) > 16 || cSong(x, z) < s * 0.5 || L === 'doi') continue; if (thoang(x, z, s, y) || (L === 'bo' && x > -50 && x < 95)) continue; BUI.push([x, y + 0.3 * s, z, s, 0.85, (L === 'tren' && r() < 0.42 ? VANG[Math.floor(r() * 3)] : XANH[1 + Math.floor(r() * 4)]).getHex()]); }
}
let UOT = () => 99;
/** Bụi rêu và cỏ bám các chỗ khô trên mép và mặt vách thác. */
function reuMep(BUI, bac, r) {
  const M = [0x8d9c3e, 0x6f9440, 0xb0a24a, 0x5a8a3c, 0xa3b04e]; for (const [q, B] of bac.entries()) B.P.forEach(([x, z], i) => { const [nx, nz] = B.N[i], w = B.D[i], n = w < 0.45 ? 3 : 0; for (let k = 0; k < n; k++) { const s = (w < 0.45 ? 0.55 + 0.75 * r() : 0.3 + 0.35 * r()) * (q === 1 ? 0.6 : 1), o = w < 0.45 ? lerp(-2, 2.2, r()) : -0.6 + 1.1 * r(), y = o < 0 ? B.YT[i] + 0.1 : lerp(B.YT[i] - 0.8, B.YD[i] + 1.5, r() ** 1.6); if (thoang(x, z, 0.2, 0) && q !== 0) continue; BUI.push([x + nx * o, y, z + nz * o, s, 0.8, M[Math.floor(r() * 5)]]); } });
}
const G3 = [2, 1, 0].map((n) => new THREE.IcosahedronGeometry(1, n)); for (const w of G3.slice(0, 2)) { const p = w.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.34 * nh(x * 1.6, z * 1.6 + y * 2.1, 38) + (w === G3[0] ? 0.3 * nh(x * 3.4 + y * 2, z * 3.4 - y * 3, 39) : 0); p.setXYZ(i, x * k, y * k, z * k); } w.computeVertexNormals(); }
/** Vẽ mọi khối cây tròn: gần mịn, xa thô. BUI: [x, y, z, cỡ, độ bẹt, màu]. */
export function veBui(G, BUI) {
  const chia = [[], [], []]; for (const b of BUI) { const d = xaMay(b[0], b[2]); chia[d < 105 && b[3] > 0.8 ? 0 : d / b[3] < 80 ? 1 : 2].push(b); } const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), r = mulberry32(5);
  chia.forEach((ds, k) => { if (!ds.length) return; const I = new THREE.InstancedMesh(G3[k], new THREE.MeshLambertMaterial({ flatShading: true }), ds.length); ds.forEach(([x, y, z, s, b, m], i) => { I.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(U, r() * 6.3), S.set(s * (0.85 + 0.3 * r()), s * b, s * (0.85 + 0.3 * r())))); I.setColorAt(i, c.set(m).multiplyScalar(0.9 + 0.2 * r())); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.name = ['cay-gan', 'cay-vua', 'cay-xa'][k]; G.add(I); }); return chia.map((d) => d.length);
}
/** Cây có thân: dọc lối lên, trên bờ, mỏm móng ngựa. [x, z, cao, cỡ tán] */
function cayThan(G, BUI, r) {
  const LA = new Rung(77), XL = [0x4f9a3a, 0x63ad40, 0x3f8536, 0x7cbb48].map(C);
  const K = new Khoi(), trong = (x, z, h, s, la = false) => { const y = dat(x, z) - 0.3, ng = 0.12 * (r() - 0.5) * h, ng2 = 0.12 * (r() - 0.5) * h, m = [0x8a6d4e, 0x75583c, 0x9a8263][Math.floor(r() * 3)], R = 0.022 * h + 0.05; for (let i = 0; i < 4; i++) { const a = i / 4, b = (i + 1) / 4, p = [x + ng * a * a, y + h * a, z + ng2 * a * a], q = [x + ng * b * b, y + h * b, z + ng2 * b * b], d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); K.them(new THREE.CylinderGeometry(R * (1 - 0.5 * b), R * (1 - 0.5 * a), L * 1.03, 7), m, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], [e.x, e.y, e.z]); }
      const k0 = Math.floor(r() * 3), t = [x + ng, y + h, z + ng2]; for (const [a, b, c, f] of [[0, 0.35, 0, 1], [0.75, 0, 0.2, 0.74], [-0.6, 0.05, 0.5, 0.78], [0.05, -0.1, -0.75, 0.7], [-0.45, 0.45, -0.35, 0.66]]) if (la) LA.tan([t[0] + a * s, t[1] + b * s, t[2] + c * s], [s * f, s * f * 0.72, s * f], XL[(k0 + Math.floor(2 * r())) % 4], { co: 0.62, day: 0.72, duoi: -0.7, sau: -1.1, loi: 0.8, loiR: 0.9 }); else BUI.push([t[0] + a * s, t[1] + b * s, t[2] + c * s, s * f, 0.82, XANH[min(4, k0 + (f === 1 ? 1 : 0) + (r() < 0.3 ? 1 : 0))].getHex()]); };
  let n = 0; for (let i = 0; i < 1500 && n < 62; i++) { const p = LEN[Math.floor(r() * LEN.length)], l = (r() < 0.5 ? -1 : 1) * (3 + 7 * r()), x = p.x - p.hz * l, z = p.z + p.hx * l, h = 6.5 + 4 * r(); if (ganLen(x, z)[0] < 2.9 || nhinHoNho(x, z) || loai(x, z) !== 'doi' || cDoi(x, z) > -2 || Math.hypot(x - NGAM.x, z - NGAM.z) < 14 || CAY.some(([a, b]) => Math.hypot(a - x, b - z) < 2.7) || (x > -100 && z > -40 && z < -26)) continue; CAY.push([x, z]); n++; trong(x, z, h, 2.0 + 1.0 * r(), true); }
  for (const [x, z, h, s] of [[-176, -118, 13, 4.2], [-188, -126, 15, 4.6], [-200, -137, 13, 4.2], [-168, -111, 10, 3.4], [-214, -149, 14, 4.4], [-56, -22, 8, 3], [-46, -6, 9, 3.6], [-66, -14, 9, 3.4], [-22, 4, 8.5, 3.4], [6, 8, 9, 3.6], [34, 12, 8, 3.2], [62, 16, 9, 3.4], [-84, -22, 9, 3], [-150, -205, 7, 2.6], [-228, -252, 9, 3.6], [-206, -256, 10, 3.8], [-182, -250, 9, 3.4]]) trong(x, z, h, s);
  const m = K.xong(); m.castShadow = m.receiveShadow = true; m.name = 'than-cay'; G.add(m); const g0 = G.children.length; LA.xong(G); for (const q of G.children.slice(g0)) { q.castShadow = q.receiveShadow = true; q.name ||= 'la-loi-len'; }
}
const CAY = [];
/** Mây súp lơ trắng đáy phẳng quanh chân trời. */
function may(G) { const r = mulberry32(12), L = []; for (const [b, d, y, s] of [[300, 5000, 2050, 380], [322, 5200, 2700, 320], [341, 5400, 3300, 400], [2, 5200, 2850, 330], [22, 5000, 2500, 360], [286, 5200, 1450, 330], [262, 5200, 1700, 360], [235, 5000, 1450, 320], [205, 5200, 1800, 360], [172, 5000, 1350, 330], [146, 5400, 1750, 380], [118, 5000, 1300, 320], [90, 5200, 1700, 360], [58, 5000, 2200, 330]]) { const [x, z] = huongDo(b).map((v) => v * d), [cx, sx] = [cos(b * D), sin(b * D)], n = 9 + Math.floor(5 * r()); for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 - 1, k = s * (0.34 + 0.5 * (1 - t * t) * (0.6 + 0.6 * r())); L.push([x + cx * t * s * 1.75, y + k * 0.42 + 30 * r(), z + sx * t * s * 1.75 + s * 0.4 * (r() - 0.5), k]); } }
  const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.35) p.setY(i, -0.35 + 0.12 * (p.getY(i) + 0.35)); g.computeVertexNormals(); const I = new THREE.InstancedMesh(g, VL_MAY, L.length), M = new THREE.Matrix4(); L.forEach(([x, y, z, k], i) => I.setMatrixAt(i, M.makeScale(k * 1.15, k * 0.78, k).setPosition(x, y, z))); I.frustumCulled = false; I.name = 'may'; G.add(I); }

/** Bụi sát lối lên: thay khối tròn trơn bằng tán lá xoè. */
function laLoi(G, BUI) {
  const LA = new Rung(78), r = mulberry32(43), XL = [0x4f9a3a, 0x63ad40, 0x3f8536, 0x7cbb48].map(C);
  for (let i = BUI.length - 1; i >= 0; i--) { const [x, y, z, s] = BUI[i]; if (Math.hypot(x - MOC836.x, z - MOC836.z) > 19 && (x < -145 || x > -68 || z < -125 || z > -15 || ganLen(x, z)[0] > 11) && xaHoNho(x, z) > 10) continue; BUI.splice(i, 1); LA.tan([x, y, z], [s * 0.8, s * 0.72, s * 0.8], XL[Math.floor(4 * r())], { co: 0.5, day: 0.7, duoi: -0.6, sau: -1.1, loi: 0.8, loiR: 0.9 }); }
  // dương xỉ, dây leo phủ vách quanh hồ nhỏ, chừa chỗ dòng nước
  for (let i = 0; i < 210; i++) { const a = lerp(PI * 0.42, PI * 1.58, r()), d = HO_NHO.r + 0.2 + 3.4 * r(), x = HO_NHO.x + cos(a) * d, z = HO_NHO.z + sin(a) * d, s = 0.35 + 0.6 * r(); if (abs(z + 79.6) < 0.75 + s * 0.8 && d < HO_NHO.r + 2.6) continue; if (ganLen(x, z)[0] < 1.7 + s) continue; LA.tan([x, dat(x, z) + 0.2 * s, z], [s, s * 0.9, s], XL[Math.floor(4 * r())], { co: 0.34, day: 0.7, duoi: -0.6, sau: -1.1, loi: 0.8, loiR: 0.9 }); }
  for (let i = 0; i < 95; i++) { const z = lerp(-83.4, -75.6, r()), h = 0.2 + 5.6 * r(), s = 0.3 + 0.42 * r(); if (abs(z + 79.6) < 0.62 + s * 0.7) continue; LA.tan([-133.75 + 0.25 * r(), HO_NHO.y + h, z], [s * 0.7, s, s], XL[Math.floor(4 * r())], { co: 0.3, day: 0.7, duoi: -0.8, sau: -1.1, loi: 0.8, loiR: 0.9 }); }
  const g0 = G.children.length; LA.xong(G); for (const q of G.children.slice(g0)) { q.castShadow = q.receiveShadow = true; q.name ||= 'la-bui-loi'; }
}
/** bac: ba bậc thác (để phủ rêu); uot3(x, z): cách chỗ có nước ở bậc trên bao xa. */
let BACTHAC = [];
export function nuiRung(G, bac, uot3) { BACTHAC = bac; const BUI = [], r = mulberry32(41); UOT = uot3; matDat(G); cayThan(G, BUI, r); rung(BUI, r); laLoi(G, BUI); reuMep(BUI, bac, r); may(G); return veBui(G, BUI); }
