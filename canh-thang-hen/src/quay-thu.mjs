/** Clip nháp 8 giây lúc hoàng hôn: phanh xe ở khúc cua, há hốc mồm, chạy ra đầu bè suýt lộn cổ xuống hồ, rồi ngồi thuyền vẫy chào. window.khung(t, w, h, chất, nét). */
import * as THREE from 'three'; import { den } from './phim.mjs'; import { datXe } from '/tap-3-mat-than/src/nhan-vat.mjs'; import { MOC, matBuoc, trenBe, yaw } from './thang-hen.mjs'; import { huongDo, ganDuong } from './ban-do.mjs';
const { AN, S, TH, cam, r, SK, nam, xe, gan, xa } = window.SOI, { sin, cos, PI, min, max, abs } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); }, raDan = (k) => 1 - (1 - kep(k)) ** 3;
export const DAI = 8, CAT = [0, 1.45, 2.6, 5.3, 8];
const tron = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? 0, k)) : typeof a === 'number' ? lerp(a, b, k) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((q) => [q, tron(a[q], b[q] ?? a[q], k)])) : k < 0.5 ? a : b);
const huong = (c, b, e, d = 100) => { const [x, z] = huongDo(b); return [c[0] + d * x, c[1] + d * Math.tan((e * PI) / 180), c[2] + d * z]; }, HO = [-60, 0, -120, 460];

// ==================== ÁO PHAO ====================
const AO = (() => {
  const g = new THREE.Group(), M = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75 }), cam_ = M(0xff6a1f), vang = M(0xffe14a), den_ = M(0x23262e);
  const tam = (w, h, d, vat, p, ry = 0, rz = 0) => { const s = new THREE.Shape(), R = min(w, h) * 0.32, x = w / 2, y = h / 2; s.moveTo(-x + R, -y); s.lineTo(x - R, -y); s.quadraticCurveTo(x, -y, x, -y + R); s.lineTo(x, y - R); s.quadraticCurveTo(x, y, x - R, y); s.lineTo(-x + R, y); s.quadraticCurveTo(-x, y, -x, y - R); s.lineTo(-x, -y + R); s.quadraticCurveTo(-x, -y, -x + R, -y); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 2, curveSegments: 4 }).translate(0, 0, -d / 2), vat); m.position.set(...p); m.rotation.set(0, PI / 2 + ry, 0); m.rotateZ(rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  for (const s of [-1, 1]) { tam(0.125, 0.33, 0.045, cam_, [0.135, 0.2, s * 0.083], s * -0.32); tam(0.13, 0.036, 0.05, vang, [0.139, 0.255, s * 0.084], s * -0.32); tam(0.11, 0.3, 0.04, cam_, [0.02, 0.19, s * 0.185], s * -1.5); tam(0.06, 0.12, 0.05, cam_, [0.085, 0.395, s * 0.085], s * -0.2, 0); }
  for (const y of [0.12, 0.2]) { tam(0.17, 0.018, 0.02, den_, [0.172, y, 0]); tam(0.036, 0.034, 0.03, den_, [0.176, y, 0]); }
  g.visible = false; nam.rig.parts.torsoPivot.add(g); return g;
})();

// ==================== CẢNH ====================
const K = MOC.khucCua, [, YK] = ganDuong(K.x, K.z), DX = K.x - 0.6, DZ = K.z - 0.9, matDuong = (x, z) => ganDuong(x, z)[1] + 0.03;
const YX = PI - 0.05, doc = (z) => (matDuong(DX, z - 0.6) - matDuong(DX, z + 0.6)) / 1.2;
function trenXe(t, nhin, them = {}) { // Nam phanh xe; nhin: 1 là đã quay mặt ra mặt trời
  const v = 8, b0 = 0.04, T = 0.88, q = t < b0 ? v * t : v * b0 + v * (min(t, b0 + T) - b0) - (v / (2 * T)) * (min(t, b0 + T) - b0) ** 2, con = v * b0 + (v * T) / 2 - q, z = DZ + con, dung = ss(b0 + T - 0.1, b0 + T + 0.1, t), nghi = t > b0 + T ? 0.05 * Math.exp(-7 * (t - b0 - T)) * cos(24 * (t - b0 - T)) : 0, chui = 0.075 * ss(b0, b0 + 0.18, t) * (1 - ss(b0 + T, b0 + T + 0.05, t)) - nghi * ss(b0 + T, b0 + T + 0.05, t);
  xe.group.visible = true; datXe(xe, matDuong, DX, z, YX, { pitch: chui - Math.atan(doc(z)), lift: 0.3 * max(0, chui) }); xe.set({ t, steer: 0.12 * dung, wheelSpin: -con / 0.26, speed: dung > 0.5 ? 0 : 30, frontBrake: t > b0 ? 1 : 0, rearBrake: t > b0 ? 1 : 0, headlight: true });
  nam.mu(true); nam.cuoi(xe, { t, expression: 'smiling', headYaw: 0.86 * nhin, twist: 0.3 * nhin, speed: dung > 0.5 ? 0 : 30, leanPitch: 0.16 * chui * 10 * (1 - dung) - 0.12 * dung, leftFootDown: dung, ...them }); return [DX, YK, z];
}
function canh1(t) { // xe lao vào khung, phanh, ngoảnh ra mặt trời
  const p = trenXe(t, ss(1.02, 1.3, t), { headPitch: 0.06 * ss(1.02, 1.3, t) }), k = t / 1.45, c = [K.x + lerp(3.1, 2.9, k), YK + lerp(2.3, 2.2, k), K.z + lerp(4.3, 3.9, k)];
  return { cam: c, nhin: huong(c, 314.5, -3), fov: 60, bong: [DX, YK, p[2], 12], loe: 0.9 };
}
function canh2(t) { // cận mặt: mắt sáng như sao, há hốc mồm
  const mo = ss(0.18, 0.36, t), nay = 1 + 0.35 * sin(PI * kep((t - 0.2) / 0.3)); trenXe(5, 0.58, { t: 5 + t, expression: mo > 0.4 ? 'surprised' : 'smiling', mieng: mo > 0.4 ? 'o' : null, ha: 0.5 + 0.7 * mo * nay, sao: mo * nay * (1 + 0.1 * sin(t * 26)), chop: 0, headPitch: 0.02 + 0.05 * mo, leanPitch: -0.12 - 0.07 * mo });
  const m = nam.tamMat(), xa_ = lerp(1.7, 1.2, raDan(t / 0.8)), [hx, hz] = huongDo(lerp(+(window.HB ?? 358), +(window.HB ?? 358) - 4, t)); return { cam: [m.x + hx * xa_, m.y + 0.06, m.z + hz * xa_], nhin: [m.x + 0.02, m.y - 0.04, m.z], fov: 46, bong: [m.x, YK + 0.8, m.z, 5], gan: 0.08 };
}
function canh3(t) { // chạy ra đầu bè, phanh không kịp, khua tay, hú hồn quay lại cười
  const b = 1.0, d = t < b ? 3.3 + 5 * t : 8.3 + 0.95 * raDan((t - b) / 0.34), L = -0.05, dau = ss(b, b + 0.2, t), cho = ss(b + 0.14, b + 0.3, t) * (1 - ss(1.86, 2.02, t)), quay = ss(2.02, 2.3, t), [x, z] = trenBe(d, L), w = t * 25; nam.mu(false);
  nam.dat(matBuoc, x, z, yaw(lerp(314, 314 - 172, quay)));
  if (t < b) { // chạy ào, giơ hai tay vẫy, gót đá cao
    const ph = t * 2 * PI * 2.55, sw = sin(ph), chan = (sg) => { const p = (((ph + (sg > 0 ? PI : 0)) % (2 * PI)) + 2 * PI) % (2 * PI); if (p < PI) return [0.34 * (1 - (2 * p) / PI), 0, sg * 0.1, 0]; const u = p - PI; return [-0.34 * cos(u) - 0.1 * sin(u), 0.34 * sin(u) ** 0.8, sg * 0.1, -0.9 * sin(u) * (u < 1.9 ? 1 : -0.3)]; };
    nam.dang({ t, expression: 'happy', pelvis: [0, 0.83 + 0.07 * abs(cos(ph)), 0], lean: -0.17, twist: 0.12 * cos(ph), roll: 0.09 * sw, headRoll: -0.1 * sw, feet: { left: chan(-1), right: chan(1) }, hands: { left: [0.1, 1.72 + 0.07 * sw, -0.5 - 0.08 * sw], right: [0.1, 1.72 - 0.07 * sw, 0.5 - 0.08 * sw] }, elbows: { left: [-0.2, -0.3, -1], right: [-0.2, -0.3, 1] }, ban: { left: 'xoe', right: 'xoe' } }); }
  else {
    const tay0 = 1 - ss(b, b + 0.14, t), dung = { pelvis: [0, 0.89, 0], lean: 0.06, roll: 0, headPitch: 0.04, hands: { left: [0.05, lerp(0.84, 1.68, tay0), lerp(-0.32, -0.5, tay0)], right: [0.05, lerp(0.84, 1.68, tay0), lerp(0.32, 0.5, tay0)] }, elbows: { left: [-0.6, -0.2, -0.7], right: [-0.6, -0.2, 0.7] }, feet: { left: [0.02, 0, -0.12, 0], right: [0.02, 0, 0.12, 0] } };
    const lac = sin((t - b) * 11), nga = { pelvis: [0.05 + 0.05 * lac, 0.84, 0], lean: -0.42 - 0.24 * lac, roll: 0.16 * sin(w * 0.5), headPitch: 0.2, hands: { left: [0.28 * cos(w), 1.26 + 0.34 * sin(w), -0.58], right: [0.28 * cos(w + 2.6), 1.26 + 0.34 * sin(w + 2.6), 0.58] }, elbows: { left: [-0.3, -0.2, -1], right: [-0.3, -0.2, 1] }, feet: { left: [0.06, 0, -0.12, -0.12 * max(0, lac)], right: [-0.34 - 0.08 * lac, 0.24 + 0.1 * lac, 0.13, -0.7] } };
    const gai = { ...dung, headRoll: 0.16, headPitch: 0.02, hands: { left: [0.05, 0.84, -0.3], right: [0.0, 1.62 + 0.02 * sin(t * 30), 0.2] }, elbows: { left: [-0.6, -0.2, -0.7], right: [-0.2, 0.1, 1] } }, q = tron(tron(tron(dung, { ...dung, lean: 0.24, pelvis: [-0.08, 0.86, 0] }, dau * (1 - cho)), nga, cho), { headRoll: 0, ...gai }, ss(2.1, 2.4, t));
    nam.dang({ t, headRoll: 0, ...q, expression: t < 2.02 ? 'panicked' : 'sheepish', ban: cho > 0.4 ? { left: 'xoe', right: 'xoe' } : {} });
  }
  const k = ss(0, 2.7, t), [cx, cz] = trenBe(lerp(0.6, 5.7, ss(0, 2.2, t)), lerp(-0.35, -0.6, k)), c = [cx, lerp(2.2, 1.8, k), cz]; return { cam: c, nhin: huong(c, lerp(311, 312, k), 2.5), fov: 60, bong: [x, 1, z, 9], loe: 0.9 };
}
const HU = 303, [FX, FZ] = huongDo(HU), B0 = [6, -27];
function canh4(t) { // thuyền trôi về phía mặt trời, Nam mặc áo phao ngồi vẫy chào, máy lùi dần
  const di = 0.55 * t, X = B0[0] + FX * di, Z = B0[1] + FZ * di, gt = 40 + t, nhun = 0.03 * sin((gt) * 1.5); TH.thuyen.dat(X, Z, HU + 180); nam.mu(false); AO.visible = true;
  const x = X - FX * 0.75, z = Z - FZ * 0.75; nam.dat(() => 0.13 + nhun, x, z, yaw(HU - 180 + 12)); const vay = sin(t * 11), len = ss(0.05, 0.3, t);
  nam.dang({ t, chop: 0, expression: 'happy', pelvis: [0, 0.42, 0], lean: 0.02, roll: 0.04 * vay * len, headRoll: 0.09 * sin(t * 5.5), headYaw: -0.05, hands: { left: [0.36, 0.52, -0.17], right: tron([0.36, 0.52, 0.17], [0.16, 1.36, 0.5 + 0.13 * vay], len) }, elbows: { left: [-0.4, -0.3, -0.6], right: tron([-0.4, -0.3, 0.6], [-0.2, -0.7, 0.7], len) }, feet: { left: [0.46, 0, -0.13, 0, 0.1], right: [0.44, 0, 0.13, 0, 0.1] }, knees: { left: [0.7, 0.7, -0.1], right: [0.7, 0.7, 0.1] } });
  const k = raDan(t / 2.6), xa_ = lerp(4.3, 7.8, k), [bx, bz] = huongDo(lerp(HU - 180 + 17, HU - 180 + 12, k)), c = [x + bx * xa_, lerp(1.35, 2.35, k), z + bz * xa_]; return { cam: c, nhin: huong(c, lerp(308, 311.5, k), lerp(1, 5.5, k)), fov: 60, bong: [x, 1, z, 12], loe: 0.9 };
}
const CANH = [canh1, canh2, canh3, canh4], TO = document.createElement('canvas'), B = TO.getContext('2d'); let cu = -1;
window.khung = (t, w, h, chat = 0.95, net = 1.5) => {
  let i = 0; while (i < CANH.length - 1 && t >= CAT[i + 1] - 1e-6) i++; AN.forEach((o) => { o.visible = false; }); nam.group.visible = true; AO.visible = false; TH.thuyen.dat(); const g = CANH[i](t - CAT[i]);
  SK.doi('hoanghon'); r.toneMappingExposure = SK.phoi; r.setSize(Math.round(w * net), Math.round(h * net), false); cam.near = g.gan ?? 0.25; cam.aspect = w / h; cam.fov = g.fov * 1.12; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const b = g.bong; den(gan, b.slice(0, 3), b[3], 60 + b[3] * 3); gan.shadow.normalBias = b[3] / 1500; if (cu !== i) { cu = i; den(xa, HO.slice(0, 3), HO[3], 1500); xa.shadow.normalBias = HO[3] / 500; } { const v = cam.getWorldDirection(new THREE.Vector3()); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); }
  TH.truocVe(r, cam, 40 + t); r.render(S, cam); TO.width = w; TO.height = h; B.imageSmoothingQuality = 'high'; B.drawImage(r.domElement, 0, 0, w, h);
  if (g.loe) { const q = cam.position.clone().addScaledVector(SK.nang, 900).project(cam), x = ((q.x + 1) * w) / 2, y = ((1 - q.y) * h) / 2; B.globalCompositeOperation = 'screen'; for (const [R, a, m] of [[0.95, 0.2, '255,160,90'], [0.38, 0.28, '255,205,130'], [0.12, 0.4, '255,240,205']]) { const G = B.createRadialGradient(x, y, 0, x, y, R * w); G.addColorStop(0, `rgba(${m},${a * g.loe})`); G.addColorStop(0.35, `rgba(${m},${a * g.loe * 0.4})`); G.addColorStop(1, `rgba(${m},0)`); B.fillStyle = G; B.fillRect(0, 0, w, h); } B.globalCompositeOperation = 'source-over'; }
  return TO.toDataURL('image/jpeg', chat); };
