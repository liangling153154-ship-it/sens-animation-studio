/** Clip nháp 15 giây: bè lướt tới thác, chỉ lối lên ngay sau cột mốc, hăm hở leo đoạn bậc đầu, đuối ở đoạn dốc nhất, qua hồ nhỏ, chạy ra tầng 2, thác mở ra. window.khung(t, w, h, chất, nét). */
import * as THREE from 'three'; import { den, huong } from './phim.mjs'; import { MOC, matBuoc, yaw, aoPhao, taiLen, yBac, yDoc, RONG_LEN, HO_NHO } from './ban-gioc.mjs'; import { huongDo, xzMoc, MOC836 } from './ban-do.mjs';
const { AN, S, BG, cam, r, SK, nam, gan, xa } = window.SOI, { sin, cos, PI, min, max, abs } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); }, raDan = (k) => 1 - (1 - kep(k)) ** 3;
export const CAT = [0, 2, 4.4, 6.4, 9.2, 10.6, 12, 15], DAI = 15;
const AP = aoPhao(nam), THAC = [-100, 5, -130, 260];
const tron = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? 0, k)) : typeof a === 'number' ? lerp(a, b, k) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((q) => [q, tron(a[q], b[q] ?? a[q], k)])) : k < 0.5 ? a : b);

// ==================== ĐI TRÊN BẬC ====================
/** Đặt Nam tại s mét dọc lối, lệch phải t: thân đi êm theo dốc, bàn chân đặt đúng giữa từng mặt bậc. */
function dungLen(s, t = 0) { const p = taiLen(s, t), y0 = yDoc(s), Y = Math.atan2(p.hx, p.hz); nam.dat((a, b) => (a === p.x && b === p.z ? y0 : matBuoc(a, b)), p.x, p.z, Y); return { ...p, y: y0, g: (lx, lz) => matBuoc(p.x + p.hx * lx - p.hz * lz, p.z + p.hz * lx + p.hx * lz) - y0 }; }
/** Bàn chân bên sg khi thân ở s: mỗi chân bước hai bậc một nhịp, chân chống không trượt. */
function chanBac(s, sg, D, { cao = 0.13, xoe = 0.1 } = {}) {
  const goc = 0.2 + (sg > 0 ? 0.4 : 0), n = Math.floor((s - goc + 0.2) / 0.8), F = goc + 0.8 * n, q = (s - F + 0.2) / 0.8, dung = 0.56, z = sg * xoe; let x, y, th = 0;
  if (q < dung) { x = F - s; y = yBac(F) - D.y; const g = ss(dung - 0.14, dung, q); th = -0.35 * g; y += 0.05 * g; } else { const u = (q - dung) / (1 - dung), e = u * u * (3 - 2 * u); x = lerp(F, F + 0.8, e) - s; y = lerp(yBac(F), yBac(F + 0.8), ss(0, 0.62, u)) - D.y + cao * sin(PI * u) + 0.05 * (1 - u); th = -0.45 * sin(PI * min(1, u * 1.5)) - 0.35 * (1 - u) ** 2; }
  return [x, max(0, y - D.g(x, z)), z, th];
}
/** Vị trí đầu gối (toạ độ Nam) khi hông cao y, bàn chân ở f, để đặt tay chống lên. */
function goi(y, f, g) { const a = [0, y - 0.024], b = [f[0], g(f[0], f[2]) + f[1] + 0.084], dx = b[0] - a[0], dy = b[1] - a[1], d = min(Math.hypot(dx, dy), 0.786), k = (0.16 - 0.1521 + d * d) / (2 * d), h = Math.sqrt(max(0, 0.16 - k * k)); return [a[0] + (dx * k - dy * h) / d, a[1] + (dy * k + dx * h) / d]; }
const nhip = (s) => ((s - 0.2) / 0.8) * 2 * PI;

// ==================== CẢNH ====================
function canh1(t) { // bè lướt thẳng tới màn nước, Nam đứng mũi bè nhảy cẫng
  const H = 317, [fx, fz] = huongDo(H), di = lerp(-3.4, 0.9, t / 2), X = -60 + fx * di, Z = -94 + fz * di; BG.datBe(0, X, Z, H); const [x, z] = BG.tren(0, 0.08, 3.7), nhay = 0.16 * max(0, sin((t - 0.15) * 9)) * ss(0.12, 0.2, t) * (1 - ss(1.75, 1.85, t)), lac = sin(t * 9 + 1);
  AP.mac(true); nam.dat(() => BG.sanBe, x, z, yaw(H + 2)); nam.dung({ t, expression: 'happy', lean: 0.05, roll: 0.04 * lac, hands: { left: [0.07, 1.68 + 0.08 * lac, -0.55], right: [0.07, 1.68 - 0.08 * lac, 0.55] }, elbows: { left: [-0.2, -0.3, -1], right: [-0.2, -0.3, 1] }, ban: { left: 'xoe', right: 'xoe' } }); nam.group.position.y += nhay;
  const [a, b] = BG.tren(0, 0.32, lerp(0.25, 0.75, ss(0, 2, t))), c = [a, lerp(2.05, 2.0, t / 2), b]; return { cam: c, nhin: huong(c, lerp(319, 318, t / 2), lerp(5, 7, t / 2)), fov: 60, bong: [x, 1, z, 11] };
}
function canhMoc(t) { // cạnh bệ cột mốc: ngoái tay chỉ bậc đá ngay sau lưng, rồi chạy vòng ra chân bậc
  const quay = ss(0.95, 1.25, t), s = max(0, t - 1.05) * 5.4, DI = [[-5.35, 5.4], [-6.0, 1.5], [-5.4, -4.5]], k = kep(s / 10), u = k < 0.4 ? lerp(DI[0][0], DI[1][0], k / 0.4) : lerp(DI[1][0], DI[2][0], (k - 0.4) / 0.6), w = k < 0.4 ? lerp(DI[0][1], DI[1][1], k / 0.4) : lerp(DI[1][1], DI[2][1], (k - 0.4) / 0.6), [x, z] = xzMoc(u, w), chi = ss(0.12, 0.34, t), nhac = 0.05 * sin(t * 15) * chi;
  nam.dat(matBuoc, x, z, yaw(152 + 172 * quay));
  const dung = { pelvis: [0, 0.885 + 0.012 * abs(sin(t * 7.5)), 0], lean: 0.03, roll: 0.03 * sin(t * 7.5), headPitch: 0.06, headRoll: 0.09 * chi, headYaw: 0, hands: { left: tron([0.1, 0.95, -0.3], [-0.22, 1.62 + nhac, -0.62], chi), right: [0.04, 1.0, 0.27] }, elbows: { left: [-0.2, -0.6, -0.9], right: [-0.4, 0, 0.9] } };
  if (quay < 0.45) nam.dung({ t, ...dung, expression: 'happy', ban: { left: { F: [-0.75, 0.45, -0.5], P: [0.3, -0.8, 0.3] }, right: 'chong' } }); else nam.dang(chay(t, t * 2 * PI * 2.6, { hands: { left: [0.3 * sin(t * 2 * PI * 2.6) + 0.12, 1.1, -0.26], right: [-0.3 * sin(t * 2 * PI * 2.6) + 0.12, 1.1, 0.26] }, elbows: { left: [-0.8, -0.3, -0.5], right: [-0.8, -0.3, 0.5] }, ban: {} }));
  const q = ss(0, 2.4, t), c = xzMoc(lerp(-5.75, -5.95, q), lerp(10.6, 10.0, q)), n = xzMoc(lerp(-0.75, -0.7, q), -9.5); return { cam: [c[0], lerp(4.45, 4.7, q), c[1]], nhin: [n[0], lerp(3.7, 4.1, q), n[1]], fov: 63, bong: [x - 1, MOC836.nen, z, 17] };
}
function canh2(t) { // đoạn bậc đầu: phăm phăm, giơ ngón cái
  const v = 1.55, s0 = 10.4, s = s0 + v * t, D = dungLen(s, 0.05), ph = nhip(s), sw = cos(ph), like = ss(0.55, 0.75, t) * (1 - ss(1.6, 1.8, t));
  nam.dang({ t, chop: 0, expression: 'happy', pelvis: [0.02, 0.8 + 0.03 * abs(sin(ph)), 0], lean: -0.14, twist: 0.12 * sw, roll: 0.03 * sin(ph), headPitch: 0.1, headRoll: 0.06 * sin(ph), thumb: like > 0.45 ? 'right' : null, feet: { left: chanBac(s, -1, D), right: chanBac(s, 1, D) }, hands: { left: [0.1 + 0.34 * sw, 0.84 + 0.28 * max(0, sw), -0.28], right: tron([0.1 - 0.34 * sw, 0.84 + 0.28 * max(0, -sw), 0.28], [0.36, 1.3 + 0.02 * sin(t * 18), 0.26], like) }, elbows: { left: [-0.7, -0.3, -0.75], right: [-0.7, -0.3, 0.75] } });
  const k = t / 2, S = lerp(s0 + 3.5, s0 + 3.5 + v * 1.86, k), c = taiLen(S, 0.42), n = taiLen(lerp(s0, s0 + v * 1.9, k) + 0.2, 0.0); return { cam: [c.x, yDoc(S) + 1.2, c.z], nhin: [n.x, yDoc(lerp(s0, s0 + v * 1.9, k)) + 0.98, n.z], fov: 56, bong: [D.x, D.y, D.z, 13] };
}
function canh3(t) { // đoạn dốc nhất: bám lan can lê từng bậc, đứng thở, ngẩng lên thấy còn dài
  const nghi = 1.55, v = 0.62, s0 = 50.75, s = s0 + v * min(t, nghi) + 0.0, len = ss(1.85, 2.1, t), tho = sin(t * 13), D = dungLen(s, -0.62), ph = nhip(s), dung = ss(nghi - 0.15, nghi + 0.1, t), run = 0.012 * sin(t * 47);
  const L = chanBac(s, -1, D, { cao: 0.09 }), R = chanBac(s, 1, D, { cao: 0.09 }), y = 0.73 + 0.025 * abs(sin(ph)) * (1 - dung) + 0.012 * tho * dung;
  const G = goi(y, R, D.g); nam.dang({ t, chop: 0, expression: len > 0.5 ? 'panicked' : 'wince', mieng: 'o', ha: 0.55 + 0.3 * tho, pelvis: [-0.03 + run, y, 0.02 * sin(ph)], lean: lerp(-0.62, -0.34, len) - 0.05 * tho, twist: 0.08 * cos(ph) * (1 - dung), roll: 0.09 * sin(ph) * (1 - dung) + run, headPitch: lerp(0.34, 0.62, len) + 0.05 * tho * (1 - len), headRoll: lerp(0.12 * sin(ph), 0.1, dung), headYaw: 0.05, feet: { left: L, right: R }, hands: { left: [0.36, 1.2, -0.68], right: [G[0] + 0.02, G[1] + 0.2, 0.15] }, elbows: { left: [-0.5, -0.5, -0.7], right: [-0.3, 0.2, 0.95] }, ban: { left: { F: [0.9, 0.2, 0.3], P: [0, -1, 0] }, right: { F: [0.75, -0.6, 0.1], P: [-0.6, -0.8, 0] } } });
  const k = t / 2.8, S = lerp(54.05, 53.75, k), c = taiLen(S, 0.35), n = taiLen(lerp(s0 + 0.2, s0 + 0.95, k), -0.42); return { cam: [c.x, yDoc(S) + 1.4, c.z], nhin: [n.x, yDoc(s0 + 0.5) + 0.98, n.z], fov: 56, bong: [D.x, D.y, D.z, 13], moHoi: 1 };
}
function canh4(t) { // xuống dốc, đi ngang hồ nước nhỏ, chỉ xuống hồ rồi quay ra khoe
  const v = 1.2, s = 75.7 + v * t, D = dungLen(s, -0.4), ph = nhip(s), sw = cos(ph), chi = ss(0.2, 0.42, t), khoe = ss(0.55, 0.8, t);
  nam.dang({ t, chop: 0, expression: khoe > 0.5 ? 'happy' : 'surprised', pelvis: [0, 0.84 + 0.022 * abs(sin(ph)), 0], lean: -0.05, twist: 0.1 * sw, headYaw: lerp(0.35 * chi, -0.95, khoe), headPitch: 0.04, headRoll: 0.08 * khoe, feet: { left: chanBac(s, -1, D, { cao: 0.08 }), right: chanBac(s, 1, D, { cao: 0.08 }) }, hands: { left: tron([0.06 + 0.2 * sw, 0.83, -0.24], [0.5, 1.42, -0.42], chi), right: [0.06 - 0.2 * sw, 0.83 + 0.1 * max(0, -sw), 0.24] }, elbows: { left: [-0.4, -0.5, -0.7], right: [-0.7, -0.3, 0.75] }, ban: chi > 0.5 ? { left: 'xoe' } : {} });
  const c = taiLen(76.9, 2.15), k = t / 1.4; return { cam: [c.x, yDoc(77) + 1.95, c.z], nhin: [HO_NHO.x - 3, HO_NHO.y + 1.55, lerp(-77.4, -79.3, k)], fov: 62, bong: [D.x, D.y, D.z, 12] };
}
/** Chạy: quãng đường s, hai tay giơ. */
function chay(t, ph, o = {}) { const sw = sin(ph), chan = (sg) => { const p = (((ph + (sg > 0 ? PI : 0)) % (2 * PI)) + 2 * PI) % (2 * PI); if (p < PI) return [0.34 * (1 - (2 * p) / PI), 0, sg * 0.1, 0]; const u = p - PI; return [-0.34 * cos(u) - 0.1 * sin(u), 0.34 * sin(u) ** 0.8, sg * 0.1, -0.9 * sin(u) * (u < 1.9 ? 1 : -0.3)]; };
  return { t, expression: 'happy', pelvis: [0, 0.83 + 0.07 * abs(cos(ph)), 0], lean: -0.17, twist: 0.12 * cos(ph), roll: 0.08 * sw, headRoll: -0.08 * sw, feet: { left: chan(-1), right: chan(1) }, hands: { left: [0.1, 1.7 + 0.07 * sw, -0.5], right: [0.1, 1.7 - 0.07 * sw, 0.5] }, elbows: { left: [-0.2, -0.3, -1], right: [-0.2, -0.3, 1] }, ban: { left: 'xoe', right: 'xoe' }, ...o }; }
function canh5(t) { // đường lát đá phẳng: nghe tiếng thác, chạy ào ra
  const v = 4.3, s0 = 91.2, s = s0 + v * t, D = dungLen(s, 0.12); nam.dang(chay(t, t * 2 * PI * 2.5)); const S = lerp(s0 - 2.9, s0 + v * 1.4 - 3.5, t / 1.4), c = taiLen(S, -0.2), n = taiLen(S + 7, 0.0); return { cam: [c.x, yDoc(S) + 1.62, c.z], nhin: [n.x, yDoc(S + 7) + lerp(1.45, 1.75, t / 1.4), n.z], fov: 58, bong: [D.x, D.y, D.z, 14] };
}
function canh6(t) { // tới lan can, máy nhấc lên, cả thác mở ra
  const m = MOC.ngam, den_ = raDan(t / 0.42), x = m.x - 0.3, z = lerp(m.z + 1.9, m.z - 0.55, den_), gio = ss(0.55, 0.9, t), nhun = 0.16 * max(0, sin((t - 0.85) * 8.6)) * ss(0.85, 0.9, t) * (1 - ss(2.28, 2.36, t)), lac = 0.06 * sin(t * 9) * gio, Yw = yaw(343); nam.dat(matBuoc, x, z, Yw);
  if (t < 0.36) nam.dang(chay(t, (1.4 + t) * 2 * PI * 2.5, { lean: lerp(-0.17, 0.05, t / 0.36) })); else { const vin = { pelvis: [0, 0.885, 0], lean: -0.12, headPitch: 0.12, hands: { left: [0.36, 1.12, -0.3], right: [0.36, 1.12, 0.3] }, elbows: { left: [-0.5, -0.2, -0.8], right: [-0.5, -0.2, 0.8] } }, vui = { pelvis: [0, 0.892, 0], lean: 0.08, headPitch: 0.12, hands: { left: [0.05, 1.78 + lac, -0.5 - lac], right: [0.05, 1.78 - lac, 0.5 - lac] }, elbows: { left: [-0.2, -0.2, -1], right: [-0.2, -0.2, 1] } }; nam.dung({ t, ...tron(vin, vui, gio), expression: 'happy' }); nam.group.position.y += nhun; }
  const k = ss(0, 2.6, t), c = [lerp(m.x + 0.25, m.x + 0.1, k), lerp(21.25, 23.7, k), lerp(m.z + 3.9, m.z + 5.6, k)]; return { cam: c, nhin: huong(c, lerp(349, 347, k), lerp(0.5, -3.5, k)), fov: lerp(60, 66, k), bong: [x, 19.7, z, 12] };
}
// mồ hôi văng quanh đầu
const GIOT = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.017, 1), new THREE.MeshStandardMaterial({ color: 0x6cc4ff, emissive: 0x1f7fd0, emissiveIntensity: 0.45, roughness: 0.25 })); m.visible = false; S.add(m); return m; });
function moHoi(on, t) { if (!on) return GIOT.forEach((m) => { m.visible = false; }); const c = nam.tamMat(), R = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), U = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); GIOT.forEach((m, i) => { const w = t * 1.7 + i / 6, q = w % 1, b = i % 2 ? 1 : -1, v = 0.75 + 0.5 * (((i * 5 + Math.floor(w) * 3) % 7) / 7), x = b * (0.2 + 0.4 * v * q), y = 0.12 + 0.5 * v * q - 0.75 * q * q; m.visible = true; m.position.copy(c).addScaledVector(R, x).addScaledVector(U, y); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), R.clone().multiplyScalar(b * 0.4 * v).addScaledVector(U, 0.5 * v - 1.5 * q).normalize()); const k = 1.15 * min(1, q * 8, (1 - q) * 5); m.scale.set(k * 0.8, k * 1.7, k * 0.8); }); }
const CANH = [canh1, canhMoc, canh2, canh3, canh4, canh5, canh6], TO = document.createElement('canvas'), B = TO.getContext('2d'); let cu = -1;
window.khung = (t, w, h, chat = 0.95, net = 1.5) => {
  let i = 0; while (i < CANH.length - 1 && t >= CAT[i + 1] - 1e-6) i++; AN.forEach((o) => { o.visible = false; }); nam.group.visible = true; nam.mu(false); AP.mac(false); BG.datLai(); const g = CANH[i](t - CAT[i]);
  SK.doi('sang'); r.toneMappingExposure = SK.phoi; r.setSize(Math.round(w * net), Math.round(h * net), false); cam.near = g.gan ?? 0.2; cam.aspect = w / h; cam.fov = g.fov * 1.12; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); moHoi(g.moHoi, t);
  const b = g.bong; den(gan, b.slice(0, 3), b[3], 60 + b[3] * 3); gan.shadow.normalBias = b[3] / 1500; if (cu !== i) { cu = i; den(xa, THAC.slice(0, 3), THAC[3], 900); xa.shadow.normalBias = THAC[3] / 500; } { const v = cam.getWorldDirection(new THREE.Vector3()); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); }
  BG.truocVe(r, cam, 20 + t); r.render(S, cam); TO.width = w; TO.height = h; B.imageSmoothingQuality = 'high'; B.drawImage(r.domElement, 0, 0, w, h); return TO.toDataURL('image/jpeg', chat); };
