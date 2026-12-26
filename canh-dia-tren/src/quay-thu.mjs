/** Clip nháp 8 giây ở ván băm vỏ cây: bà băm đều từ đầu tới cuối, Nam băm thật lực rồi mỏi rã tay. window.khung(t, w, h, chất, nét). */
import * as THREE from 'three'; import { den, NAM, camDui, chuan, ngoiThap, XOI } from './phim.mjs'; import { matBuoc } from './dia-tren.mjs'; import { THOT, CAO_SAN as Y } from './ban-do.mjs'; import { XO } from './nghe.mjs';
const { AN, S, DT, cam, r, SK, nam, ba, gan, xa } = window.SOI, { sin, cos, PI, min, max, abs } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); }, F = 1 / 15, V = (x, y, z) => new THREE.Vector3(x, y, z);
const tron = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? 0, k)) : typeof a === 'number' ? lerp(a, b, k) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((q) => [q, tron(a[q], b[q] ?? a[q], k)])) : k < 0.5 ? a : b), cung = (a, m, b, k) => a.map((v, i) => (1 - k) ** 2 * v + 2 * k * (1 - k) * m[i] + k * k * b[i]);
export const DAI = 8, CAT = [0, 37 * F, 66 * F, 84 * F, 8];
/** Khung hình lúc dùi chạm ván. Bà cách đều 10 khung suốt clip, Nam dồn dần rồi tắt. */
export const NHIP_BA = Array.from({ length: 12 }, (_, i) => 5 + 10 * i), NHIP_NAM = [3, 10, 17, 23, 29, 34, 40, 44, 48, 52, 56, 60, 63], ROI = 81;
const nay = (t, H, tau = 0.07) => { let y = 0; for (const h of H) { const d = t - h * F; if (d > -1e-6 && d < 0.4) y += Math.exp(-d / tau); } return y; };

// ==================== BÀ ====================
function datBa(t) {
  const p = (((t - NHIP_BA[0] * F) / (10 * F)) % 1 + 1) % 1, k = p < 0.12 ? 0 : p < 0.58 ? ss(0.12, 0.58, p) : p < 0.72 ? 1 : 1 - ((p - 0.72) / 0.28) ** 2, liec = ss(98 * F, 103 * F, t), A = chuan(tron([0.5, -0.24, -0.84], [0.34, 0.42, -0.84], k)), T = tron([0.42, 0.43, 0.2], [0.35, 0.56, 0.2], k);
  ba.dat(matBuoc, THOT.x - 0.62, THOT.z - 0.76, 0.1); ba.dung(ngoiThap({ t, expression: 'happy', ha: lerp(0.45, 1.1, liec), lean: -0.36 + 0.04 * k, headPitch: 0.2 + 0.03 * k + 0.1 * liec, headYaw: lerp(0.12, 0.72, liec), headRoll: 0.05, hands: { right: T, left: T.map((v, i) => v + 0.115 * A[i]) }, elbows: { left: [-0.5, -0.2, -0.9], right: [-0.5, -0.2, 0.9] }, ban: { right: NAM(A, [0, -1, 0.2], 1), left: NAM(A, [0, -1, 0.2], -1) } })); ba.group.position.y += 0.022 * nay(t, [...NHIP_NAM, ROI]); camDui(DT.dui[0], ba, 'right', A, 0.05, 0.5);
}
// ==================== NAM ====================
/** Độ giơ dùi: 1 là vung hết cỡ, 0 là chạm ván. */
function gio(t) { let i = -1; while (i < NHIP_NAM.length - 1 && NHIP_NAM[i + 1] * F <= t + 1e-6) i++; if (i === NHIP_NAM.length - 1) return 0; const a = i < 0 ? -9 * F : NHIP_NAM[i] * F, b = NHIP_NAM[i + 1] * F, d = b - a, roi = d > 5.5 * F ? 2 * F : 1.5 * F, len = b - t; return len < roi ? 1 - (1 - len / roi) ** 2 : ss(0.4 * F, d - roi - 0.4 * F, t - a); }
/** Hai tay cầm dùi, k = độ giơ, cao = tỉ lệ vung. */
function vung(k) { const q = 1 - k, A = chuan(cung([-0.42, 0.72, -0.55], [0.7, 0.9, -0.1], [0.9, -0.27, 0.3], q)), R = cung([0.13, 1.1, -0.2], [0.55, 0.95, -0.05], [0.29, 0.385, 0.05], q); return { A, hands: { right: R, left: R.map((v, i) => v + 0.115 * A[i]) }, elbows: { right: [0.1, -0.7, 0.7], left: [-0.2, -0.6, -0.8] }, ban: { right: NAM(A, [0, 0, -1], 1), left: NAM(A, [0, 0, 1], -1) } }; }
const ghe = (o) => ngoiThap({ chop: 0, ...o, feet: { left: [0.36, 0, -0.27, 0, 0.35], right: [0.36, 0, 0.27, 0, 0.35] } });
let buong = null;
function datNam(t, canh) {
  const f = t / F, run = sin(f * 2.6), dui = DT.dui[1]; nam.dat(matBuoc, THOT.x + 0.66, THOT.z - 0.76, -0.1);
  if (canh < 2) { const k = gio(t), v = vung(k), m = canh ? 0.6 : 1; nam.dung(ghe({ t, expression: canh ? 'wince' : 'sung', pelvis: [0, 0.37 + 0.09 * m * k, 0], lean: lerp(-0.4, 0.1, k), twist: 0.3 * k, roll: -0.06 * k, headPitch: lerp(0.2, 0.05, k), headYaw: -0.24 * k, headRoll: 0.09 * k - 0.04, hands: v.hands, elbows: v.elbows, ban: v.ban })); camDui(dui, nam, 'right', v.A, 0.07, 0.8); return; }
  // nhấc không nổi: dùi run bần bật rồi tuột tay
  const nhac = 0.62 * ss(66 * F, 75 * F, t), v = vung(nhac), rung = (x) => x * run * ss(67 * F, 70 * F, t); for (const s of ['left', 'right']) { v.hands[s][1] += rung(0.022); v.hands[s][2] += rung(-0.014); } const Ar = chuan([v.A[0], v.A[1] + rung(0.1), v.A[2] + rung(0.12)]);
  const cam0 = { t, expression: 'wince', pelvis: [0, 0.37 + 0.03 * nhac, 0], lean: lerp(-0.4, -0.1, nhac), twist: 0.12 * nhac + 0.01 * run, roll: 0, headPitch: 0.12, headYaw: 0, headRoll: 0.1 + 0.02 * run, hands: v.hands, elbows: v.elbows };
  const tho = sin(t * 12), ru = { pelvis: [0, 0.37, 0], lean: -0.2 - 0.03 * tho, twist: 0, roll: 0, headPitch: 0.02, headYaw: 0.4, headRoll: 0.03, hands: { left: [0.34, 0.8 + 0.014 * run, -0.2], right: [0.34, 0.8 - 0.014 * run, 0.2] }, elbows: { left: [-0.3, -0.8, -0.5], right: [-0.3, -0.8, 0.5] } };
  const nayBa = nay(t, NHIP_BA, 0.06), xoa = 0.055 * sin(t * 15), bop = { pelvis: [0, 0.37, 0], lean: -0.26 - 0.02 * tho, twist: 0.06, roll: 0.05, headPitch: 0.14, headYaw: 0.46, headRoll: 0.12, hands: { left: [0.3 + xoa, 0.66 - 0.35 * xoa, 0.13], right: [0.5, 0.56 + 0.03 * nayBa + 0.006 * run, 0.27] }, elbows: { left: [0.2, -0.8, -0.6], right: [-0.4, -0.7, 0.6] } };
  const REO = { F: [0.42, -0.9, 0], P: [-0.9, -0.42, 0], kieu: 'tha' }, LA = { F: [0.6, -0.8, 0.05], P: [-0.5, -0.4, -0.4], kieu: 'tha' };
  if (f < 76 - 1e-6) { nam.dung(ghe({ ...cam0, ban: { right: NAM(Ar, [0, 0, -1], 1), left: NAM(Ar, [0, 0, 1], -1) } })); camDui(dui, nam, 'right', Ar, 0.07, 0.8); return; }
  // dùi rơi: từ tay xuống ván, nảy một cái nhỏ
  if (!buong) { datNam(75.99 * F, 2); buong = { p: dui.position.clone(), q: dui.quaternion.clone() }; nam.dat(matBuoc, THOT.x + 0.66, THOT.z - 0.76, -0.1); }
  { const u = kep((f - 76) / (ROI - 76)), n = kep((f - ROI) / 4), D = V(THOT.x + 1.0, Y + 0.225, THOT.z - 0.1), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.22, PI / 2)); dui.position.lerpVectors(buong.p, D, u); dui.position.y = lerp(buong.p.y, D.y, u * u) + 0.07 * 4 * n * (1 - n); dui.quaternion.slerpQuaternions(buong.q, Q, u); dui.rotateZ(0.12 * sin(PI * n)); dui.visible = true; }
  const k1 = ss(80 * F, 85 * F, t), k2 = ss(96 * F, 101 * F, t), o = tron(tron(cam0, { ...cam0, ...ru }, k1), { ...cam0, ...bop }, k2);
  nam.dung(ghe({ ...o, t, expression: f < 81 ? 'ngan' : k2 > 0.5 ? 'wince' : 'chat', mieng: k2 > 0.5 || f < 81 ? null : 'o', ha: 0.75 + 0.35 * tho, eyeLookY: f > 82 && f < 97 ? -0.008 : 0, ban: k2 > 0.4 ? { left: { F: [0.25, -0.2, 0.95], P: [0.1, -0.95, -0.2], kieu: 'nam', neo: [0.05, 0.02] }, right: LA } : k1 > 0.4 ? { left: REO, right: REO } : { left: NAM(Ar, [0, 0, 1], -1), right: NAM(Ar, [0, 0, -1], 1) } }));
}
// ==================== XƠ BẮN, MỒ HÔI ====================
const MANH = 13, XB = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.008, 0.11), new THREE.MeshLambertMaterial(), NHIP_NAM.length * MANH), M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler(), ng = (i, k) => { const x = sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); }; XB.frustumCulled = false; XB.castShadow = true; for (let i = 0; i < XB.count; i++) XB.setColorAt(i, new THREE.Color(XO[i % 4])); S.add(XB);
function xoBan(t) { for (let i = 0; i < XB.count; i++) { const h = Math.floor(i / MANH), d = t - NHIP_NAM[h] * F, song = d >= 0 && d < 0.75, a = ng(i, 1) * 2 * PI, v = 0.35 + 1.0 * ng(i, 2), y = 0.2 + (1.7 + 1.9 * ng(i, 3)) * d - 4.4 * d * d; if (!song || y < 0.02) { M4.makeScale(0, 0, 0); } else { const c = (h < 6 ? 1.05 : 0.7) + 0.8 * ng(i, 5); M4.compose(V(THOT.x + 0.42 + cos(a) * (0.1 + v * d), Y + y, THOT.z + 0.02 + sin(a) * (0.08 + 0.8 * v * d)), Q4.setFromEuler(E4.set(9 * d * ng(i, 6), a + 5 * d, 8 * d * (ng(i, 7) - 0.5))), V(1, 1, c)); } XB.setMatrixAt(i, M4); } XB.instanceMatrix.needsUpdate = true; }
const GIOT = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.014, 1), new THREE.MeshStandardMaterial({ color: 0x6cc4ff, emissive: 0x1f7fd0, emissiveIntensity: 0.45, roughness: 0.25 })); S.add(m); return m; });
function moHoi(n, t) { const c = nam.tamMat(), R = V(1, 0, 0).applyQuaternion(cam.quaternion), U = V(0, 1, 0).applyQuaternion(cam.quaternion); GIOT.forEach((m, i) => { if (!(m.visible = i < n)) return; const w = t * 1.9 + i / n, q = w % 1, b = i % 2 ? 1 : -1, v = 0.7 + 0.5 * (((i * 5 + Math.floor(w) * 3) % 7) / 7), x = b * (0.2 + 0.4 * v * q), y = 0.12 + 0.5 * v * q - 0.75 * q * q; m.position.copy(c).addScaledVector(R, x).addScaledVector(U, y); m.quaternion.setFromUnitVectors(V(0, 1, 0), R.clone().multiplyScalar(b * 0.4 * v).addScaledVector(U, 0.5 * v - 1.5 * q).normalize()); const k = min(1, q * 8, (1 - q) * 5); m.scale.set(k * 0.8, k * 1.7, k * 0.8); }); }
function mocXo(t) { const g = nam.dau, f = nam.tamMat(), q = g.getWorldQuaternion(new THREE.Quaternion()); XOI.visible = true; XOI.position.copy(f); XOI.quaternion.copy(q).multiply(Q4.setFromEuler(E4.set(0, PI / 2, 0))); XOI.rotateZ(0.03 * sin(t * 9)); }

// ==================== GÓC MÁY ====================
const X = THOT.x, Z = THOT.z, MAY = [
  (k) => ({ cam: [X + 0.12, lerp(2.72, 2.66, k), Z + lerp(3.6, 3.42, k)], nhin: [X + 0.1, 1.64, Z - 0.7], fov: 48 }),
  (k) => ({ cam: [X + 0.02, lerp(1.98, 1.94, k), Z + lerp(1.98, 1.84, k)], nhin: [X + 0.6, 1.6, Z - 0.72], fov: 45 }),
  (k) => ({ cam: [X + lerp(0.12, 0.2, k), lerp(2.5, 2.42, k), Z + lerp(3.2, 2.98, k)], nhin: [X + lerp(0.1, 0.14, k), 1.55, Z - 0.7], fov: 45 }),
  (k) => ({ cam: [X + lerp(2.12, 2.04, k), lerp(2.1, 2.06, k), Z + lerp(1.14, 1.06, k)], nhin: [X + 0.12, 1.5, Z - 0.76], fov: 48 }),
], VAN = S.getObjectByName('van-bam'), TO = document.createElement('canvas'), B = TO.getContext('2d'); let cu = -1;
window.khung = (t, w, h, chat = 0.95, net = 1.5) => {
  let i = 0; while (i < 3 && t >= CAT[i + 1] - 1e-6) i++; AN.forEach((o) => { o.visible = false; }); window.anROI(); nam.group.visible = ba.group.visible = true; nam.mu(false); DT.datLai(); VAN.position.y = 0.012 * nay(t, [...NHIP_NAM, ROI], 0.05); datBa(t); datNam(t, i); nam.group.updateMatrixWorld(true); if (i) mocXo(t); xoBan(t);
  const g = MAY[i]((t - CAT[i]) / (CAT[i + 1] - CAT[i])); SK.doi('sang'); r.toneMappingExposure = SK.phoi; r.setSize(Math.round(w * net), Math.round(h * net), false); cam.near = 0.2; cam.aspect = w / h; cam.fov = g.fov * 1.12; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); moHoi([0, 6, 6, t < 97 * F ? 6 : 4][i], t);
  den(gan, [X, 1, Z], 9, 90); gan.shadow.normalBias = 9 / 1500; if (cu !== i) { cu = i; den(xa, [0, 5, 0], 280, 900); xa.shadow.normalBias = 280 / 500; } { const v = cam.getWorldDirection(V(0, 0, 0)); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); }
  DT.truocVe(r, cam, 3 + t); r.render(S, cam); TO.width = w; TO.height = h; B.imageSmoothingQuality = 'high'; B.drawImage(r.domElement, 0, 0, w, h); return TO.toDataURL('image/jpeg', chat); };
