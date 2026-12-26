/** Clip nháp 8 giây ở đồi cỏ Ba Quáng mùa cỏ cháy: Nam bò bốn chi lên dốc, ngựa trắng thong thả vượt qua, Nam ngồi phịch, rồi lên đỉnh thì mở ra toàn cảnh. window.khung(t, w, h, chất, nét). */
import * as THREE from 'three'; import { den } from './phim.mjs'; import { dat, matBuoc } from './ba-quang.mjs'; import { DINH } from './ban-do.mjs';
const { S, SK, BQ, cam, r, nam, ngua, AN, BALO, gan, xa, M, XA } = window.SOI, { sin, cos, PI, min, max, abs } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); }, F = 1 / 15, V = (x, y, z) => new THREE.Vector3(x, y, z);
const tron = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? 0, k)) : typeof a === 'number' ? lerp(a, b, k) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((q) => [q, tron(a[q], b[q] ?? a[q], k)])) : k < 0.5 ? a : b);
export const DAI = 8, CAT = [0, 33 * F, 54 * F, 8];
// ==================== ĐƯỜNG MÒN LÊN ĐỈNH ĐỒI ====================
const DS = M.reduce((a, p, i) => (a.push(i ? a[i - 1] + Math.hypot(p[0] - M[i - 1][0], p[1] - M[i - 1][1]) : 0), a), []);
const tren = (s) => { let i = 1; while (i < M.length - 1 && DS[i] < s) i++; const k = (s - DS[i - 1]) / (DS[i] - DS[i - 1]); return [lerp(M[i - 1][0], M[i][0], k), lerp(M[i - 1][1], M[i][1], k)]; };
/** Điểm trên đường ở quãng s (mét), đã làm mượt, kèm hướng đi và mặt đất mượt. */
const duong = (s) => { let x = 0, z = 0; for (let k = -6; k <= 6; k++) { const p = tren(s + k * 0.3); x += p[0] / 13; z += p[1] / 13; } const a = tren(s - 1.2), b = tren(s + 1.2), L = Math.hypot(b[0] - a[0], b[1] - a[1]), hx = (b[0] - a[0]) / L, hz = (b[1] - a[1]) / L; let y = 0; for (let k = -4; k <= 4; k++) y += dat(x + hx * k * 0.15, z + hz * k * 0.15) / 9; return { x, z, y, hx, hz, yaw: Math.atan2(hx, hz) }; };
/** Lệch sang trái người đi l mét. */
const lech = (p, l) => [p.x + p.hz * l, p.z - p.hx * l];
/** Bò bốn chi trên dốc th; ph: pha bò, len: 1 là ngẩng mặt, ha: gục xuống. */
function boDang(g, th, ph, { len = 0, ha = 0 } = {}) {
  const cx = cos(th), dat1 = (x, z) => max(...[-0.06, 0, 0.06].map((a) => g(x + a, z))), buoc = (sg, l) => { const p = (((ph + (sg > 0 ? PI : 0) + l) % (2 * PI)) + 2 * PI) % (2 * PI); return p < PI ? [1 - (2 * p) / PI, 0] : [-cos(p - PI), sin(p - PI)]; }; let nen = 0; for (const x of [-0.45, -0.25, -0.05, 0.15]) nen += (g(x, 0) - Math.tan(th) * x) / 4;
  const y = nen + 0.55 - 0.1 * ha - 0.12 * sin(th), lean = -(PI / 2 - th - 0.2) - 0.1 * ha, tay = (sg) => { const [k, l] = buoc(sg, PI), x = (0.56 + 0.12 * k) * cx + 0.02, z = sg * 0.23; return [x, dat1(x, z) + 0.035 + 0.16 * l, z]; }, chan = (sg) => { const [k, l] = buoc(sg, 0); return [(-0.42 + 0.12 * k) * cx, 0.12 * l, sg * 0.15, -0.5, 0.2]; }, b = { F: [0.86 * cx, 0.5 * sin(th) + 0.1, 0], P: [sin(th) * 0.6, -1, 0], kieu: 'xoe' };
  return { pelvis: [-0.16 * cx, y + 0.015 * sin(ph * 2), 0], lean, roll: 0.09 * sin(ph), twist: 0.06 * cos(ph), headPitch: lerp(-0.35, -lean + 0.12, len), headRoll: 0.07 * sin(ph) * (1 - 0.6 * len), feet: { left: chan(-1), right: chan(1) }, knees: { left: [0.8, 0.1, -0.55], right: [0.8, 0.1, 0.55] }, hands: { left: tay(-1), right: tay(1) }, elbows: { left: [-0.55, 0.1, -0.8], right: [-0.55, 0.1, 0.8] }, ban: { left: b, right: b } };
}
/** Ngựa bước: cứ 1,2 m là đủ một vòng bốn chân. */
const nguaDi = (x, z, yaw, d, o) => { ngua.dat(matBuoc, x, z, yaw); ngua.tuThe({ buoc: d === null ? null : d / 1.2, ...o }); if (d !== null) ngua.group.position.y += 0.018 * abs(sin((d / 1.2) * 2 * PI)); };

// ==================== 1. BÒ LÊN DỐC, NGỰA VƯỢT ====================
const S1 = DS[23], VN = 0.5, VNG = 1.32;
function canh1(t) {
  const s = S1 + VN * t, p = duong(s), a = duong(s - 0.5), b = duong(s + 0.6), th = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)), y0 = p.y, g = (lx, lz) => matBuoc(p.x + p.hx * lx - p.hz * lz, p.z + p.hz * lx + p.hx * lz) - y0, liec = ss(1.12, 1.38, t);
  nam.dat((x, z) => (x === p.x && z === p.z ? y0 : matBuoc(x, z)), p.x, p.z, p.yaw); nam.dang({ t, ...boDang(g, th, t * 8.4, { len: 1.05 + 0.08 * sin(t * 6), ha: 0.15 }), headYaw: 0.62 * liec, expression: liec > 0.5 ? 'ngan' : 'wince' });
  const d = VNG * t, q = duong(S1 - 1.75 + d), [nx, nz] = lech(q, 1.08), nhin = ss(0.55, 0.85, t) * (1 - ss(1.75, 2.1, t)); nguaDi(nx, nz, q.yaw, d, { gat: 0.3 * nhin, ngoay: -0.85 * nhin, vay: 0.35 * sin(t * 5) });
  const m = duong(S1 + 4.15 + 0.42 * t), [cx, cz] = lech(m, 0.15), n = duong(S1 + 0.45 + 0.42 * t), [lx, lz] = lech(n, 0.42); return { cam: [cx, m.y + 0.62, cz], nhin: [lx, n.y + 1.2, lz], fov: 48, b: [p.x, p.y + 0.8, p.z, 13], giot: 6 };
}
// ==================== 2. NGỒI PHỊCH, NGỰA NGOÁI LẠI ====================
const n2 = M[24], c2 = M[20], YAW2 = Math.atan2(c2[0] - n2[0], c2[1] - n2[1]), X2 = n2[0] + 0.2, Z2 = n2[1];
function canh2(t) {
  const roi = kep(t / 0.2), nay = t > 0.2 ? 0.07 * Math.exp(-(t - 0.2) * 9) * abs(sin((t - 0.2) * 17)) : 0, cao = 0.42 * (1 - roi * roi) + nay, nga = ss(0.34, 0.62, t), tho = sin(t * 15);
  nam.dat(matBuoc, X2, Z2, YAW2); nam.ngoi({ t, expression: t < 0.3 ? 'panicked' : 'chat', headPitch: lerp(-0.22, 0.2, nga) + 0.03 * tho, headRoll: 0.16 * nga, headYaw: 0.1 * nga, lean: lerp(0.02, 0.22, nga) + 0.02 * tho, ha: 0.9 + 0.2 * tho }); nam.group.position.y += cao;
  const s = min(t, 0.62), d = 1.1 * (s - ss(0.3, 0.62, t) * 0.12), q = duong(DS[26] + 0.9 + d), nhin = ss(0.5, 0.78, t); nguaDi(...lech(q, 0.62), q.yaw - 0.75 * nhin, t < 0.62 ? d : null, { gat: 0.3 * nhin, ngoay: -1.3 * nhin, vay: 0.4 * sin(t * 6) });
  const k = t / (CAT[2] - CAT[1]); buiBay(t - 0.2, X2, Z2); return { cam: [lerp(c2[0], n2[0], 0.05 * k) + 0.3, dat(c2[0], c2[1]) + 1.35 + 0.12 * k, lerp(c2[1], n2[1], 0.05 * k) + 0.8], nhin: [n2[0] + 0.78, dat(n2[0], n2[1]) + 1.12, n2[1] + 0.5], fov: lerp(28, 26.5, k), b: [n2[0], dat(n2[0], n2[1]) + 1, n2[1], 16], giot: t > 0.3 ? 6 : 0 };
}
// ==================== 3. TOÀN CẢNH TỪ ĐỈNH ĐỒI ====================
const X3 = 66, Z3 = 222.5, Y3 = dat(X3, Z3), YAW3 = Math.atan2(DINH.x - X3, DINH.z - Z3);
function canh3(t) {
  const T = CAT[3] - CAT[2], gio = ss(0.35, 0.72, t), nhun = 0.13 * max(0, sin((t - 0.75) * 9)) * ss(0.74, 0.76, t) * (1 - ss(2.0, 2.1, t)), lac = 0.06 * sin(t * 8) * gio;
  const met = { lean: -0.2, headPitch: -0.1, hands: { left: [0.16, 0.74, -0.24], right: [0.16, 0.74, 0.24] }, elbows: { left: [-0.6, -0.2, -0.7], right: [-0.6, -0.2, 0.7] } }, vui = { lean: 0.07, headPitch: 0.14, hands: { left: [0.05, 1.8 + lac, -0.52 - lac], right: [0.05, 1.8 - lac, 0.52 - lac] }, elbows: { left: [-0.2, -0.2, -1], right: [-0.2, -0.2, 1] } };
  nam.dat(matBuoc, X3, Z3, YAW3); nam.dung({ t, ...tron(met, vui, gio), expression: t < 0.3 ? 'chat' : t < 0.62 ? 'surprised' : 'happy', ban: gio > 0.5 ? { left: 'xoe', right: 'xoe' } : {} }); nam.group.position.y += nhun;
  ngua.dat(matBuoc, X3 + 1.75, Z3 - 0.35, YAW3 + 0.12); ngua.tuThe({ gat: -0.05, ngoay: 0.5 * ss(0.5, 0.8, t) * (1 - ss(1.4, 1.8, t)), vay: 0.4 * sin(t * 4) });
  // máy lượn quanh Nam: từ ngang mặt ra sau lưng, vừa lùi vừa bay lên
  const k = ss(0, 1, kep((t - 0.05) / (T - 0.6))) * 0.94 + 0.06 * (t / T), e = lerp(k, k * k, 0.35), H = (lerp(62, 5, k) * PI) / 180, R = 4.3 * (38 / 4.3) ** e, cao = 1.45 + 18.5 * ((R - 4.3) / 33.7) ** 0.95, ngang = lerp(-1.5, -9.5, ss(0.05, 0.75, k)) * PI / 180, xaN = 60, C = [X3 - sin(H) * R, Y3 + cao, Z3 + cos(H) * R], san = dat(C[0], C[2]) + 1.1; C[1] = max(C[1], san);
  return { cam: C, nhin: [C[0] + sin(H) * xaN * cos(ngang), C[1] + xaN * sin(ngang), C[2] - cos(H) * xaN * cos(ngang)], fov: lerp(50, 60, ss(0, 0.6, k)), b: [X3, Y3 + 1, Z3, lerp(12, 22, k)], giot: 0 };
}
// ==================== MỒ HÔI, BỤI ====================
const GIOT = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.017, 1), new THREE.MeshStandardMaterial({ color: 0x6cc4ff, emissive: 0x1f7fd0, emissiveIntensity: 0.45, roughness: 0.25 })); S.add(m); return m; });
function moHoi(n, t) { const c = nam.tamMat(), R = V(1, 0, 0).applyQuaternion(cam.quaternion), U = V(0, 1, 0).applyQuaternion(cam.quaternion); GIOT.forEach((m, i) => { if (!(m.visible = i < n)) return; const w = t * 1.8 + i / 6, q = w % 1, b = i % 2 ? 1 : -1, v = 0.75 + 0.5 * (((i * 5 + Math.floor(w) * 3) % 7) / 7), x = b * (0.2 + 0.4 * v * q), y = 0.12 + 0.5 * v * q - 0.75 * q * q; m.position.copy(c).addScaledVector(R, x).addScaledVector(U, y); m.quaternion.setFromUnitVectors(V(0, 1, 0), R.clone().multiplyScalar(b * 0.4 * v).addScaledVector(U, 0.5 * v - 1.5 * q).normalize()); const k = 1.1 * min(1, q * 8, (1 - q) * 5); m.scale.set(k * 0.8, k * 1.7, k * 0.8); }); }
const BUIB = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: 0xffefd2, emissive: 0x8a7a5c })); m.visible = false; S.add(m); return m; });
function buiBay(t, x, z) { BUIB.forEach((m, i) => { const a = (i / 12) * 2 * PI + 0.3 * (i % 3), k = kep(t / 0.55), d = 0.32 + (0.45 + 0.12 * (i % 4)) * (1 - (1 - k) ** 2), px = x + cos(a) * d, pz = z + sin(a) * d; m.visible = t > 0 && k < 1; m.position.set(px, dat(px, pz) + 0.06 + 0.16 * k, pz); m.scale.setScalar((0.07 + 0.025 * (i % 3)) * sin(PI * min(1, k * 0.8 + 0.2))); }); }

const CANH = [canh1, canh2, canh3], TO = document.createElement('canvas'), B = TO.getContext('2d');
window.khung = (t, w, h, chat = 0.95, net = 1.5) => {
  let i = 0; while (i < 2 && t >= CAT[i + 1] - 1e-6) i++; AN.forEach((o) => { o.visible = false; }); BUIB.forEach((m) => { m.visible = false; }); nam.group.visible = ngua.group.visible = true; nam.mu(false); BALO.visible = true;
  const g = CANH[i](t - CAT[i]); SK.doi('vang'); BQ.mua(1); BQ.bienMay.visible = false; r.toneMappingExposure = SK.phoi; r.setSize(Math.round(w * net), Math.round(h * net), false); cam.near = i === 2 && t - CAT[2] > 1.2 ? 1 : 0.2; cam.aspect = w / h; cam.fov = g.fov * 1.12; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); nam.group.updateMatrixWorld(true); moHoi(g.giot, t);
  den(gan, g.b.slice(0, 3), g.b[3], 60 + g.b[3] * 3); gan.shadow.normalBias = g.b[3] / 1500; den(xa, XA.slice(0, 3), XA[3], 900); xa.shadow.normalBias = XA[3] / 500; { const v = cam.getWorldDirection(V(0, 0, 0)); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); }
  BQ.truocVe(3 + t); r.render(S, cam); TO.width = w; TO.height = h; B.imageSmoothingQuality = 'high'; B.drawImage(r.domElement, 0, 0, w, h); return TO.toDataURL('image/jpeg', chat); };
