/** Quả dẻ gai, hạt dẻ và đồ nghề vườn dẻ. Hình dáng, màu gai lấy theo ảnh thật trong anh-mau/. 1 đơn vị = 1 mét, quả to hơn thật cho rõ. */
import * as THREE from 'three';
import { mulberry32 } from '/thu-vien-cao-bang/src/cb-geo.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam } from '/tap-3-mat-than/src/khoi.mjs';

const V3 = THREE.Vector3, C = (h) => new THREE.Color(h);
export const R_QUA = 0.078; // bán kính lõi quả gai, chưa kể gai
/** Màu gai theo tuổi quả: non xanh vàng → già nâu đỏ. */
export const MAU_GAI = [0xb9c248, 0xc9c052, 0xd8b85a, 0xc99a50, 0xb37a42, 0x9a5f3a].map(C);
const huongCau = (i, n) => { const y = 1 - (2 * (i + 0.5)) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963; return new V3(cos(a) * r, y, sin(a) * r); };

/** Gom tam giác: vị trí, pháp tuyến, màu. */
class Gom {
  constructor() { this.p = []; this.n = []; this.c = []; }
  tam(a, b, c, na, nb, nc, ka, kb, kc) { for (const [v, n, k] of [[a, na, ka], [b, nb, kb], [c, nc, kc]]) { this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(k.r, k.g, k.b); } return this; }
  xong() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return g; }
}
/** Các chùm gai mọc trên mặt cầu bán kính R; loc(d): chỗ nào có gai. Màu đỉnh là hệ số nhân: gốc tối, ngọn sáng. */
function moc(G, { R = R_QUA, chum = 120, moi = 4, dai = [0.026, 0.046], day = 0.0034, xoe = 0.5, seed = 3, loc = () => true, goc = C(0x8a7a50), ngon = C(0xfff2c0), mem = 0.55 }) {
  const r = mulberry32(seed), t1 = new V3(), t2 = new V3(), h = new V3(), o = new V3(), a = new V3(), b = new V3(), c = new V3(), dinh = new V3(), n = new V3();
  for (let i = 0; i < chum; i++) {
    const d = huongCau(i, chum); d.x += (r() - 0.5) * 0.12; d.z += (r() - 0.5) * 0.12; d.normalize(); if (!loc(d)) continue;
    t1.set(0, 1, 0); if (abs(d.y) > 0.9) t1.set(1, 0, 0); t1.cross(d).normalize(); t2.crossVectors(d, t1);
    for (let j = 0; j < moi; j++) {
      const g = ((j + r() * 0.7) / moi) * 2 * PI, k = xoe * (0.35 + 0.65 * r()), L = lerp(...dai, r()); h.copy(d).addScaledVector(t1, cos(g) * k).addScaledVector(t2, sin(g) * k).normalize(); o.copy(d).multiplyScalar(R * 0.95).addScaledVector(t1, cos(g) * day).addScaledVector(t2, sin(g) * day); dinh.copy(o).addScaledVector(h, L);
      const u = new V3().crossVectors(h, d).lengthSq() > 1e-4 ? new V3().crossVectors(h, d).normalize() : t1.clone(), w = new V3().crossVectors(h, u), q = [0, 1, 2].map((z) => new V3().copy(u).multiplyScalar(cos((z / 3) * 2 * PI)).addScaledVector(w, sin((z / 3) * 2 * PI)));
      const N = q.map((e) => new V3().copy(e).multiplyScalar(1 - mem).addScaledVector(d, mem).normalize()), P = q.map((e) => new V3().copy(o).addScaledVector(e, day)); n.copy(d).lerp(h, 0.5).normalize();
      for (let z = 0; z < 3; z++) { const y = (z + 1) % 3; G.tam(P[z], P[y], dinh, N[z], N[y], n.clone(), goc, goc, ngon); }
    }
  }
}
const VL_GAI = () => new THREE.MeshLambertMaterial({ vertexColors: true });
/** Quả gai kín, một lưới duy nhất (dùng lặp nhiều quả được). */
export function hinhQua({ chum = 120, moi = 4, seed = 3, mat = false, dai, tho = false } = {}) {
  const G = new Gom(), loi = new THREE.IcosahedronGeometry(R_QUA * 0.97, tho ? 1 : 2), p = loi.attributes.position, a = [new V3(), new V3(), new V3()], k = C(0x9b8b55);
  for (let i = 0; i < p.count; i += 3) { a.forEach((v, j) => v.fromBufferAttribute(p, i + j)); const n = a.map((v) => v.clone().normalize()); G.tam(a[0], a[1], a[2], n[0], n[1], n[2], k, k, k); }
  const MAT = mat ? HAI_MAT : []; moc(G, { chum, moi, seed, ...(dai ? { dai } : {}), loc: (d) => !MAT.some((m) => d.dot(m) > 0.925) }); return G.xong();
}
/** Hai khe nứt hé hạt, nhìn như đôi mắt nhím. */
const HAI_MAT = [-1, 1].map((s) => new V3(s * 0.36, 0.2, 0.91).normalize());

// ==================== HẠT DẺ ====================
let _hat = null;
/** Hạt dẻ: đáy bạc màu, thân nâu bóng, chóp có túm lông. Cao khoảng 1,9 đơn vị, mặt trước +Z phồng, mặt sau dẹt. */
export function hinhHat() {
  if (_hat) return _hat; const Y = [[0.001, -0.74], [0.34, -0.76], [0.62, -0.69], [0.78, -0.55], [0.9, -0.36], [0.99, -0.06], [0.97, 0.2], [0.86, 0.46], [0.64, 0.7], [0.38, 0.87], [0.19, 0.97], [0.115, 1.05], [0.085, 1.16], [0.001, 1.19]], n = 22;
  const g = new THREE.LatheGeometry(Y.map(([x, y]) => new THREE.Vector2(x, y)), n), p = g.attributes.position, c = new Float32Array(p.count * 3), DAY = C(0xcfa778), VIEN = C(0x3a1a0e), THAN = C(0x6d2f18), TREN = C(0x4a1f12), CHOP = C(0xc9b08c), m = new THREE.Color();
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x), soc = 0.86 + 0.26 * bam(Math.round((a / PI) * 11 + 40), 3); if (y < -0.6) m.copy(DAY); else if (y < -0.5) m.copy(DAY).lerp(VIEN, 0.75); else if (y > 0.93) m.copy(CHOP); else m.copy(THAN).lerp(TREN, ss(0.1, 0.8, y)).multiplyScalar(soc); m.toArray(c, i * 3); p.setXYZ(i, x * 1.02, y, z * (z < 0 ? 0.5 : 0.86)); }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.computeVertexNormals(); return (_hat = g);
}
export const VL_HAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 0 });
/** Một hạt dẻ bán kính r. */
export function hat(r = 0.03) { const m = new THREE.Mesh(hinhHat(), VL_HAT); m.scale.setScalar(r); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); return g; }
/** Nhân dẻ rang bóc vỏ: vàng ươm, còn sót miếng vỏ. can: đã cắn một nửa. */
export function nhanDe(r = 0.03, can = false) {
  const g = new THREE.Group(), geo = new THREE.IcosahedronGeometry(r, 3), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.05 * sin(Math.atan2(z, x) * 7) * (1 - abs(y / r)); x *= k; z *= k * 0.86; if (can && y > r * 0.12) { y = r * (0.12 + 0.1 * sin(x * 260) * cos(z * 230)); } p.setXYZ(i, x, y * 1.02, z); } geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xf0b445, roughness: 0.5, emissive: 0x7a4a08, emissiveIntensity: 0.28 })); m.castShadow = true; g.add(m);
  const vo = new THREE.Mesh(new THREE.SphereGeometry(r * 1.07, 18, 10, 0, 2 * PI, PI * 0.56, PI * 0.44), new THREE.MeshStandardMaterial({ color: 0x5a2814, roughness: 0.3, side: THREE.DoubleSide })); vo.scale.z = 0.88; vo.castShadow = true; g.add(vo); return g;
}

// ==================== QUẢ "NHÍM" CHÍNH ====================
/** Quả gai có hai khe hé hạt như đôi mắt; gốc ở tâm quả, mặt quay về +Z. */
export function quaNhim(mau = MAU_GAI[2]) {
  const g = new THREE.Group(), vl = VL_GAI(); vl.color.copy(mau); const m = new THREE.Mesh(hinhQua({ chum: 190, moi: 5, seed: 8, mat: true }), vl); m.castShadow = m.receiveShadow = true; g.add(m);
  g.userData.mat = doiMat(g);
  return g;
}
const VL_HAT_TRON = new THREE.MeshStandardMaterial({ color: 0x4a1f12, roughness: 0.16 });

/** Hai khe hé hạt như đôi mắt, gắn vào mặt +Z của quả. */
function doiMat(g) {
  const kem = new THREE.MeshLambertMaterial({ color: 0xc79a58 }); return HAI_MAT.map((d, i) => {
    const o = new THREE.Group(); o.position.copy(d).multiplyScalar(R_QUA * 0.9); o.quaternion.setFromUnitVectors(new V3(0, 0, 1), d); const v = new THREE.Mesh(new THREE.TorusGeometry(0.0232, 0.0042, 6, 11), kem); v.position.z = 0.0075; v.rotation.z = i * 1.3; v.scale.set(1.05, 0.97, 1.5); v.castShadow = true;
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.0236, 22, 16), VL_HAT_TRON); h.scale.set(1, 1, 0.84); h.castShadow = true; const s = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff })); s.position.set(0.0075, 0.0095, 0.0172); o.add(v, h, s); g.add(o); return o; });
}
// ==================== QUẢ NỨT ĐẺ BA ====================
/** Quả gai tách bốn cánh, trong có ba hạt. Gốc ở tâm quả. nut(k): 0 kín, 1 nở bung; troi(i, k): hạt i nhô lên. */
export function quaNo(mau = MAU_GAI[3]) {
  const g = new THREE.Group(), R = R_QUA, y0 = -R * 0.8, vl = VL_GAI(); vl.color.copy(mau); const vlTrong = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
  const vo = new THREE.Group(); vo.rotation.y = PI / 4; g.add(vo); const MATV = HAI_MAT.map((d) => d.clone().applyAxisAngle(new V3(0, 1, 0), -PI / 4)); const lech = (k, v) => 0.1 * sin(v * 5.2 + k * 2.3) + 0.05 * sin(v * 13 + k * 4.1), bien = (k, v) => (k * PI) / 2 + PI / 4 + lech(((k % 4) + 4) % 4, v), P0 = 0.03, P1 = PI * 0.84, KEM = C(0xe6c88c), KEM2 = C(0xb58648), NAU = C(0x9b8b55), canh = [];
  for (let i = 0; i < 4; i++) {
    const G = new Gom(), T = new Gom(), n = 9, m = 13, diem = (r, u, v) => { const pol = lerp(P0, P1, v), a = lerp(bien(i - 1, v) + 0.03, bien(i, v) - 0.03, u); return new V3(cos(a) * sin(pol), cos(pol), sin(a) * sin(pol)).multiplyScalar(r); }, nn = (p, s = 1) => p.clone().normalize().multiplyScalar(s);
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const q = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([a, b]) => [a / n, b / m]), A = q.map(([u, v]) => diem(R, u, v)), B = q.map(([u, v]) => diem(R * 0.87, u, v)); for (const [a, b, c] of [[0, 2, 1], [0, 3, 2]]) { G.tam(A[a], A[b], A[c], nn(A[a]), nn(A[b]), nn(A[c]), NAU, NAU, NAU); G.tam(A[a], A[c], A[b], nn(A[a]), nn(A[c]), nn(A[b]), NAU, NAU, NAU); const k = q.map(([u, v]) => KEM.clone().lerp(KEM2, 0.35 * abs(sin(u * 9 + v * 4)))); T.tam(B[a], B[c], B[b], nn(B[a], -1), nn(B[c], -1), nn(B[b], -1), k[a], k[c], k[b]); } }
    for (let y = 0; y < m; y++) for (const u of [0, 1]) { const v0 = y / m, v1 = (y + 1) / m, a = diem(R * 1.01, u, v0), b = diem(R * 1.01, u, v1), c = diem(R * 0.86, u, v1), d = diem(R * 0.86, u, v0), t = new V3().crossVectors(new V3().subVectors(b, a), new V3().subVectors(d, a)).normalize(); T.tam(a, b, c, t, t, t, KEM2, KEM2, KEM); T.tam(a, c, d, t, t, t, KEM2, KEM, KEM); }
    const trong = (d) => { const pol = Math.acos(kep(d.y, -1, 1)), v = kep((pol - P0) / (P1 - P0)); let a = Math.atan2(d.z, d.x); const lo = bien(i - 1, v), hi = bien(i, v); while (a < lo) a += 2 * PI; while (a > lo + 2 * PI) a -= 2 * PI; return a < hi && !MATV.some((m) => d.dot(m) > 0.93); };
    moc(G, { chum: 210, moi: 5, seed: 21, loc: trong });
    const goc = (i * PI) / 2, xoay = new THREE.Matrix4().makeRotationY(goc), dich = new THREE.Matrix4().makeTranslation(0, -y0, 0), o = new THREE.Group(), l = new THREE.Group(); o.position.y = y0; o.rotation.y = -goc; o.add(l); // cánh quay quanh bản lề ở đáy
    for (const [gg, mm] of [[G.xong(), vl], [T.xong(), vlTrong]]) { gg.applyMatrix4(dich).applyMatrix4(xoay); const e = new THREE.Mesh(gg, mm); e.castShadow = e.receiveShadow = true; l.add(e); }
    vo.add(o); canh.push(l);
  }
  const day = new THREE.Mesh(new THREE.SphereGeometry(R * 0.78, 18, 9, 0, 2 * PI, PI * 0.52, PI * 0.48), new THREE.MeshLambertMaterial({ color: 0xcfa668, side: THREE.DoubleSide })); day.position.y = -R * 0.2; day.receiveShadow = true; g.add(day);
  const ba = [-1, 0, 1].map((s) => { const h = hat(R * (s ? 0.44 : 0.42)); g.add(h); return h; });
  const mat = doiMat(g); const api = { group: g, ba, canh, vl, mat,
    nut(k) { canh.forEach((l, i) => { l.rotation.z = -k * [0.98, 1.16, 1.06, 1.12][i]; l.position.set(0, 0, 0); }); day.visible = k > 0.02; mat.forEach((m) => { m.visible = k < 0.03; }); },
    /** k: 0 nằm trong vỏ, 1 nhô hẳn lên cho thấy rõ cả hạt. */
    troi(i, k) { const s = i - 1; ba[i].position.set(s * lerp(R * 0.32, R * 0.46, k), lerp(-R * 0.26, R * 0.02, k), s ? 0 : lerp(0, R * 0.16, k)); ba[i].rotation.set(0.05, s * -0.25, -s * lerp(0.06, 0.24, k)); ba[i].visible = true; } };
  api.nut(0); [0, 1, 2].forEach((i) => api.troi(i, 0)); return api;
}

// ==================== ĐỐNG QUẢ ====================
/** Đống quả gai: nảy theo từng nhát gậy. cho: [x, z] tâm; r: bán kính đống; cao. */
export function dongQua(n = 74, { r = 0.56, cao = 0.34, seed = 5, he = [[-0.5, 0.42], [0.1, 0.62], [0.52, 0.3], [-0.08, 0.12]] } = {}) {
  const g = new THREE.Group(), rd = mulberry32(seed), vl = VL_GAI(), kin = [], ho = [];
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, q = Math.sqrt(k) * r, a = i * 2.39996 + 0.4 * rd(), h = cao * (1 - (q / r) ** 1.7), tang = i % 3 === 2 && q < r * 0.8 ? -0.12 : 0, y = max(0.085, h + 0.06 + tang + 0.03 * (rd() - 0.5)); kin.push({ p: [cos(a) * q, y, sin(a) * q], e: [rd() * 6, rd() * 6, rd() * 6], s: 0.88 + 0.34 * rd(), m: MAU_GAI[Math.floor(rd() ** 0.9 * MAU_GAI.length)].clone().multiplyScalar(0.92 + 0.2 * rd()), k: rd(), a }); }
  for (const [x, z] of he) { let b = -1, kc = 9; kin.forEach((q, i) => { const d = Math.hypot(q.p[0] - x * r, q.p[2] - z * r) + (q.p[1] < cao * 0.35 && z < 0.4 ? 0.3 : 0); if (d < kc) { kc = d; b = i; } }); ho.push(kin.splice(b, 1)[0]); }
  const IM = new THREE.InstancedMesh(hinhQua({ chum: 104, moi: 4, seed: 4 }), vl, kin.length); IM.castShadow = IM.receiveShadow = true; IM.frustumCulled = false; kin.forEach((q, i) => IM.setColorAt(i, q.m)); g.add(IM);
  const mat = ho.map((q) => { const o = quaNhim(q.m); g.add(o); return o; }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new V3(), S = new V3();
  /** nhat: các nhát đập [giây, x, z, lực] tính theo toạ độ của đống. */
  g.userData.dap = (t, nhat = []) => {
    const tinh = (q, i) => { let y = 0, d = 0, xo = 0, x = q.p[0], z = q.p[2]; for (const [t0, hx, hz, luc = 1] of nhat) { const s = t - t0; if (s < 0 || s > 0.62) continue; const kc = Math.hypot(q.p[0] - hx, q.p[2] - hz), w = luc * Math.exp(-(kc * kc) / 0.13), T = 0.26 + 0.24 * q.k; if (s < T) y += w * (0.1 + 0.2 * q.k) * 4 * (s / T) * (1 - s / T); else { const s2 = s - T, T2 = T * 0.5; if (s2 < T2) y += w * (0.1 + 0.2 * q.k) * 0.9 * (s2 / T2) * (1 - s2 / T2); } const l = w * 0.05 * sin(PI * min(1, s / 0.62)); d += l; xo += w * (q.k - 0.5) * 3.4 * ss(0, 0.5, s) * (1 - ss(0.5, 0.62, s)); } return [x + cos(q.a) * d, q.p[1] + y, z + sin(q.a) * d, xo]; };
    kin.forEach((q, i) => { const [x, y, z, xo] = tinh(q, i); IM.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromEuler(E.set(q.e[0] + xo, q.e[1], q.e[2] + xo * 0.6)), S.setScalar(q.s))); }); IM.instanceMatrix.needsUpdate = true;
    ho.forEach((q, i) => { const [x, y, z, xo] = tinh(q, i), o = mat[i]; o.position.set(x, y, z); o.rotation.set(-0.35 + 0.25 * (q.k - 0.5) + xo * 0.5, (q.e[1] / 6 - 0.5) * 1.5, (q.e[2] / 6 - 0.5) * 0.9 + xo * 0.5); o.scale.setScalar(q.s); });
  };
  g.userData.dap(0); return g;
}
/** Quỹ đạo nảy rồi lăn: trả [x, y, z, góc lăn]. v: [ngang x, lên, ngang z]. */
export function nayLan(s, p, v, { g = 9.8, no = 0.52, san = 0.085, ma = 0.78, lan = 0.9 } = {}) {
  let x = p[0], y = p[1], z = p[2], vx = v[0], vy = v[1], vz = v[2], con = max(0, s), goc = 0; const R = 0.1;
  for (let i = 0; i < 7; i++) { const T = (vy + Math.sqrt(max(0, vy * vy + 2 * g * (y - san)))) / g; if (con <= T) { return [x + vx * con, max(san, y + vy * con - (g * con * con) / 2), z + vz * con, goc + (Math.hypot(vx, vz) * con) / R]; } x += vx * T; z += vz * T; goc += (Math.hypot(vx, vz) * T) / R; con -= T; y = san; vy = (g * T - vy) * no; vx *= ma; vz *= ma; if (vy < 0.35) break; }
  const L = (1 - Math.exp(-con / lan)) * lan; return [x + vx * L, san, z + vz * L, goc + (Math.hypot(vx, vz) * L) / R];
}

// ==================== ĐỒ NGHỀ ====================
export function taoDoNghe(dc) {
  const { M, them } = dc, G = () => new THREE.Group(), v2 = (a) => a.map(([x, y]) => new THREE.Vector2(x, y)), D = { side: THREE.DoubleSide };
  const tre = M(0xcfae68), tre2 = M(0xa98444), go = M(0x7a5638), goSang = M(0xc79a62);
  /** Gậy tre dài L: gốc ở chuôi, chạy theo +Y. */
  function gay(L = 1.35) { const g = G(), n = 5; for (let i = 0; i < n; i++) { const y0 = (i / n) * L, r0 = lerp(0.0205, 0.0155, i / n); them(g, new THREE.CylinderGeometry(r0 * 0.96, r0, L / n, 9), i % 2 ? tre : M(0xc4a058), [0, y0 + L / n / 2, 0]); if (i) them(g, new THREE.TorusGeometry(r0 * 1.04, 0.0036, 5, 12), tre2, [0, y0, 0], [PI / 2, 0, 0]); } them(g, new THREE.CylinderGeometry(0.0125, 0.0155, 0.02, 9), tre2, [0, L + 0.008, 0]); return g; }
  /** Giỏ tre đan có quai cao. day: 'gai' | 'hat' | null là thứ đựng bên trong. */
  function gio(day = 'gai', { r = 0.23, h = 0.22, quai = true, seed = 3, mau = 0xc9a468 } = {}) {
    const g = G(), rd = mulberry32(seed), c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#8f6c3c'; x.fillRect(0, 0, 512, 128); for (let j = 0; j < 14; j++) for (let i = 0; i < 26; i++) { const s = (i + j) % 2, h2 = 128 / 14, w2 = 512 / 26; x.fillStyle = s ? '#dcbd83' : '#b88f52'; x.beginPath(); x.roundRect(i * w2 + (s ? 0 : 3), j * h2 + 0.8, s ? w2 : w2 - 6, h2 - 1.6, 3); x.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, color: mau === 0xc9a468 ? 0xffffff : mau, ...D });
    them(g, new THREE.LatheGeometry(v2([[r * 0.78, 0], [r * 0.9, h * 0.25], [r, h * 0.62], [r * 0.98, h]]), 28), m); them(g, new THREE.CircleGeometry(r * 0.78, 20), tre2, [0, 0.004, 0], [-PI / 2, 0, 0]); for (const [q, y, w] of [[r * 0.985, h, 0.012], [r * 0.8, 0.008, 0.009]]) them(g, new THREE.TorusGeometry(q, w, 7, 34), tre, [0, y, 0], [PI / 2, 0, 0]);
    if (quai) { const p = Array.from({ length: 13 }, (_, i) => { const u = (i / 12) * 2 - 1, e = Math.sign(u) * abs(u) ** 0.8; return new V3(e * r * 0.97, h + (h * 1.75) * (1 - abs(u) ** 3.4), 0); }); them(g, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 30, 0.0095, 7), tre2); }
    if (day === 'gai') { const n = 15, I = new THREE.InstancedMesh(hinhQua({ chum: 80, moi: 4, seed: 6 }), VL_GAI(), n), mt = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const k = (i + 0.5) / n, q = Math.sqrt(k) * r * 0.78, a = i * 2.4; mt.compose(new V3(cos(a) * q, h * (1.06 + 0.42 * (1 - k)), sin(a) * q), new THREE.Quaternion().setFromEuler(new THREE.Euler(rd() * 6, rd() * 6, 0)), new V3(1, 1, 1).multiplyScalar(0.8 + 0.18 * rd())); I.setMatrixAt(i, mt); I.setColorAt(i, MAU_GAI[Math.floor(rd() * 6)]); } I.castShadow = I.receiveShadow = true; g.add(I); }
    if (day === 'hat') g.add(damHat(46, r * 0.82, h * 0.86, 0.06, seed)); return g;
  }
  /** Đám hạt dẻ xếp thành ụ tròn: n hạt, bán kính r, đáy y, vồng cao. */
  function damHat(n, r, y, vong = 0.05, seed = 2, co = 0.03) { const I = new THREE.InstancedMesh(hinhHat(), VL_HAT, n), rd = mulberry32(seed), mt = new THREE.Matrix4(), k = new THREE.Color(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, q = Math.sqrt(u) * r, a = i * 2.4 + rd() * 0.3; mt.compose(new V3(cos(a) * q, y + vong * (1 - u) + 0.008 * rd(), sin(a) * q), new THREE.Quaternion().setFromEuler(new THREE.Euler((rd() - 0.5) * 2.4 + (rd() < 0.5 ? PI / 2 : 0), rd() * 6, (rd() - 0.5) * 2)), new V3(1, 1, 1).multiplyScalar(co * (0.86 + 0.3 * rd()))); I.setMatrixAt(i, mt); I.setColorAt(i, k.setScalar(0.85 + 0.35 * rd())); } I.castShadow = I.receiveShadow = true; I.frustumCulled = false; return I; }
  /** Nia tre tròn, viền khâu chỉ đỏ như trong ảnh. */
  function nia(r = 0.42) { const g = G(), c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#d9b878'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 40; j++) for (let i = 0; i < 40; i++) { x.fillStyle = (i + j) % 2 ? '#e8cf9a' : '#c7a262'; x.fillRect(i * 12.8 + 1, j * 12.8 + 1, 11, 11); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; them(g, new THREE.CircleGeometry(r, 40), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), [0, 0.012, 0], [-PI / 2, 0, 0]); them(g, new THREE.CylinderGeometry(r * 1.03, r, 0.05, 40, 1, true), M(0xc49a55, D), [0, 0.03, 0]); them(g, new THREE.TorusGeometry(r * 1.03, 0.012, 7, 44), tre, [0, 0.055, 0], [PI / 2, 0, 0]);
    const chi = new THREE.InstancedMesh(new THREE.BoxGeometry(0.03, 0.004, 0.007), M(0xc23a3a), 56), mt = new THREE.Matrix4(); for (let i = 0; i < 56; i++) { const a = (i / 56) * 2 * PI; mt.compose(new V3(cos(a) * r * 0.97, 0.034, sin(a) * r * 0.97), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -a + 0.7, 0)), new V3(1, 1, 1)); chi.setMatrixAt(i, mt); } g.add(chi); return g; }
  /** Khúc gỗ kê: gốc ở chân. */
  function thot(r = 0.19, h = 0.2) { const g = G(), c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#d2a871'; x.fillRect(0, 0, 256, 256); for (let i = 11; i > 0; i--) { x.strokeStyle = i % 2 ? '#a97a45' : '#bd9058'; x.lineWidth = 4; x.beginPath(); x.ellipse(128 + i, 128 - i * 0.6, i * 11, i * 10.4, 0.3, 0, 7); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; them(g, new THREE.CylinderGeometry(r, r * 1.08, h, 13), M(0x6d5138, { flatShading: true }), [0, h / 2, 0]); them(g, new THREE.CircleGeometry(r * 0.985, 13), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }), [0, h + 0.002, 0], [-PI / 2, 0, 0]); return g; }
  /** Bếp củi ba hòn đá, chảo gang đầy hạt. userData.chay(t): lửa bập bùng, hạt nhảy. */
  function bep() {
    const g = G(), chao = G(); for (let i = 0; i < 3; i++) { const a = (i / 3) * 2 * PI + 0.5; them(g, new THREE.IcosahedronGeometry(0.095, 1), M([0x8d8a80, 0x77756c, 0x9a958a][i], { flatShading: true }), [cos(a) * 0.2, 0.075, sin(a) * 0.2]).scale.set(1, 1.15, 0.9); }
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.2; them(g, new THREE.CylinderGeometry(0.019, 0.023, 0.42, 7), M(i % 2 ? 0x5a3d28 : 0x3b2a20), [cos(a) * 0.2, 0.045, sin(a) * 0.2], [0, -a, PI / 2 - 0.14]); }
    const lua = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.19, 6), new THREE.MeshBasicMaterial({ color: [0xffb52e, 0xff7a1a, 0xffe27a][i % 3], transparent: true, opacity: 0.92 })); g.add(m); return m; });
    them(chao, new THREE.LatheGeometry(v2([[0, 0], [0.12, 0.006], [0.2, 0.034], [0.262, 0.088], [0.27, 0.088], [0.205, 0.024], [0.12, -0.008], [0, -0.014]]), 30), M(0x26272b, { roughness: 0.42, metalness: 0.35, ...D })); for (const s of [-1, 1]) them(chao, new THREE.TorusGeometry(0.042, 0.009, 6, 16, PI), M(0x26272b, { roughness: 0.5 }), [s * 0.268, 0.088, 0], [PI / 2, 0, s > 0 ? -PI / 2 : PI / 2]); chao.position.y = 0.165; g.add(chao);
    const N = 34, ds = Array.from({ length: N }, (_, i) => { const u = (i + 0.5) / N, h = hat(0.031 * (0.9 + 0.24 * bam(i, 4))), q = Math.sqrt(u) * 0.2, a = i * 2.4; chao.add(h); return { h, x: cos(a) * q, z: sin(a) * q, y: 0.034 + 0.3 * q * q + 0.03 * (1 - u), r: [bam(i, 1) * 6, bam(i, 2) * 6, bam(i, 3) * 6], p: bam(i, 6), T: 0.55 + 0.5 * bam(i, 7) }; });
    g.userData.chao = chao; g.userData.chay = (t, nhay = 1, xoc = 0) => { lua.forEach((m, i) => { const a = i * 2.4, k = 0.75 + 0.45 * sin(t * (11 + i) + i * 1.9); m.position.set(cos(a) * 0.085, 0.06 + 0.05 * k, sin(a) * 0.085); m.scale.set(0.9 + 0.2 * k, k + 0.35, 0.9 + 0.2 * k); m.rotation.set(0.14 * sin(t * 9 + i), 0, 0.14 * cos(t * 8 + i)); }); const dx = xoc * 0.02 * sin(t * 17); chao.position.x = dx; ds.forEach((d, i) => { const s = (((t / d.T + d.p) % 1) + 1) % 1, nh = d.p > 0.42 ? nhay * 0.16 * (0.4 + d.p) * 4 * s * (1 - s) : 0; d.h.position.set(d.x - dx * 0.7, d.y + nh, d.z); d.h.rotation.set(d.r[0] + (nh ? s * 6 : 0), d.r[1] + t * 0.6 * xoc, d.r[2]); }); }; g.userData.chay(0); return g;
  }
  /** Xẻng gỗ đảo hạt: gốc ở chuôi, lưỡi ở +Y. */
  function xeng() { const g = G(); them(g, new THREE.CylinderGeometry(0.0115, 0.0135, 0.42, 8), goSang, [0, 0.21, 0]); them(g, new THREE.BoxGeometry(0.09, 0.12, 0.012), goSang, [0, 0.46, 0]); return g; }
  /** Kẹp tre: hai thanh chụm ở chuôi, mở ở ngọn; userData.kep(k). */
  function kepTre() { const g = G(), a = G(), b = G(); for (const [o, s] of [[a, 1], [b, -1]]) { them(o, new THREE.BoxGeometry(0.018, 0.3, 0.008), s > 0 ? tre : M(0xbd9850), [0, 0.15, 0]); g.add(o); o.position.z = s * 0.006; } g.userData.kep = (k) => { a.rotation.x = k; b.rotation.x = -k; }; g.userData.kep(0.12); return g; }
  /** Bàn tre thấp, ấm chè và ba chén. */
  function boTra() {
    const g = G(); them(g, new THREE.CylinderGeometry(0.3, 0.3, 0.025, 24), M(0xb98a52), [0, 0.34, 0]); for (let i = 0; i < 4; i++) { const a = (i / 4) * 2 * PI + 0.7; them(g, new THREE.CylinderGeometry(0.014, 0.017, 0.35, 7), tre2, [cos(a) * 0.2, 0.17, sin(a) * 0.2], [sin(a) * 0.14, 0, -cos(a) * 0.14]); }
    const su = M(0xf1efe6, { roughness: 0.25, ...D }), xanh = M(0x3566a8, { roughness: 0.35 }), am = G(); them(am, new THREE.LatheGeometry(v2([[0, 0], [0.045, 0], [0.074, 0.03], [0.078, 0.065], [0.05, 0.105], [0.03, 0.112]]), 22), su); them(am, new THREE.TorusGeometry(0.0765, 0.0042, 6, 28), xanh, [0, 0.05, 0], [PI / 2, 0, 0]); them(am, new THREE.SphereGeometry(0.034, 14, 7, 0, 2 * PI, 0, PI / 2), su, [0, 0.11, 0]); them(am, new THREE.SphereGeometry(0.009, 10, 8), xanh, [0, 0.148, 0]); them(am, new THREE.CylinderGeometry(0.008, 0.015, 0.075, 9), su, [0.098, 0.075, 0], [0, 0, -0.9]); them(am, new THREE.TorusGeometry(0.036, 0.006, 7, 18, PI * 1.2), su, [-0.082, 0.06, 0], [0, 0, PI * 0.42]); am.position.set(-0.05, 0.353, 0); g.add(am);
    for (const [x, z] of [[0.15, 0.08]]) { const c = chen(); c.position.set(x, 0.353, z); g.add(c); } return g;
  }
  function chen() { const g = G(), su = M(0x8fb9a0, { roughness: 0.25, ...D }); them(g, new THREE.LatheGeometry(v2([[0, 0.004], [0.02, 0], [0.034, 0.016], [0.041, 0.05], [0.038, 0.05], [0.03, 0.018], [0, 0.01]]), 18), su); them(g, new THREE.TorusGeometry(0.0385, 0.0024, 5, 20), M(0x2f5d50), [0, 0.034, 0], [PI / 2, 0, 0]); them(g, new THREE.CircleGeometry(0.035, 16), M(0xb9812c, { roughness: 0.15, transparent: true, opacity: 0.82 }), [0, 0.04, 0], [-PI / 2, 0, 0]); return g; }
  return { gay, gio, damHat, nia, thot, bep, xeng, kepTre, boTra, chen };
}
