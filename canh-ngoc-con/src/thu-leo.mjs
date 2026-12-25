/** Clip nháp 10 giây: leo 15 phút gói trong ba chặng (phút 1 hăng hái, phút 8 chống gối và trượt chân, phút 15 bò), ngẩng lên thì bình minh mở ra. window.khung(t, w, h, chất, nét). */
import * as THREE from 'three'; import { den, D, huong } from './phim.mjs'; import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; import { duongLeo, matBuoc, MOC, DAI_LEO, TROI } from './ngoc-con.mjs';
const { S, NC, cam, r, SK, nam } = window.SOI, { sin, cos, PI, min, max, abs } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); }, raDan = (k) => 1 - (1 - kep(k)) ** 3;
export const DAI = 10, CAT = [0, 1.6, 4.1, 5.9, 7.1, 10];
const F = 'Be Vietnam Pro'; await napPhong();

// ==================== TRỜI CHUYỂN DẦN ====================
const TOI = { ...TROI.binhminh, cao: 2.2, nang: 0xffb98a, manh: 0.3, xaNang: 0x9db2dd, gan: 0xffc9a6, dinh: 0x42609f, lam: 0x55739f, suong: 0xb9c8e4, dac: 0.0062, quang: 0.35, hTren: 0x9db4f0, hDuoi: 0x4c6276, hManh: 2.0, bu: 0xcfdcff, buManh: 1.1, mayMau: 0xc9b4d0, mayBong: 0x8f9fcc, phoi: 0.94 };
const RUC = { ...TROI.binhminh, cao: 7, nang: 0xffb466, manh: 4.6, hTren: 0xe6d2da, hDuoi: 0x7d8a52, hManh: 2.25, buManh: 1.05, phoi: 1.12 }, MAU = ['nang', 'xaNang', 'gan', 'dinh', 'lam', 'suong', 'hTren', 'hDuoi', 'bu', 'mayMau', 'mayBong'], pha = (a, b, k) => [16, 8, 0].reduce((s, n) => s | (Math.round(lerp((a >> n) & 255, (b >> n) & 255, k)) << n), 0);
const tron = (k, o = {}) => { const q = {}; for (const c in RUC) q[c] = MAU.includes(c) ? pha(TOI[c], RUC[c], k) : lerp(TOI[c], RUC[c], k); return { ...q, ...o }; };

// ==================== DÁNG LEO DỐC ====================
const A = 0.23, chan = (s, sg) => { const p = ((((s / (4 * A)) * 2 * PI + (sg > 0 ? PI : 0)) % (2 * PI)) + 2 * PI) % (2 * PI); if (p < PI) return [A * (1 - (2 * p) / PI), 0, sg * 0.105, 0]; const u = p - PI; return [-A * cos(u), sin(u) * 0.17, sg * 0.105, -0.42 * sin(u) * (u < 1.6 ? 1 : -0.4)]; };
/** Đường leo đã làm mượt: trung bình 1,6 m quanh s. Không dùng dat() cho máy quay hay thân người vì cao độ ở đó nhảy theo từng mốc đường. */
const TBD = (s) => { const o = { x: 0, y: 0, z: 0 }; for (let k = -8; k <= 8; k++) { const p = duongLeo((s + k * 0.1) / DAI_LEO); o.x += p.x / 17; o.y += p.y / 17; o.z += p.z / 17; } return o; };
const duong = (s) => { const o = TBD(s), a = TBD(s - 0.8), b = TBD(s + 0.8), L = Math.hypot(b.x - a.x, b.z - a.z), hx = (b.x - a.x) / L, hz = (b.z - a.z) / L; return { ...o, y: o.y - 0.03, hx, hz, yaw: Math.atan2(hx, hz) }; };
/** Điểm chạy thẳng đều từ a tới b. */
const thang2 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
/** Đứng tại quãng đường s (mét): thân đi êm theo mặt dốc, chỉ bàn chân nhấp nhô theo đá. */
const taiDay = (s) => { const p = duong(s), y0 = p.y, g = (lx, lz) => matBuoc(p.x + p.hx * lx - p.hz * lz, p.z + p.hz * lx + p.hx * lz) - y0; return { p, y0, g }; };
const thapNhat = (s) => { const { g } = taiDay(s); return min(...[-1, 1].map((k) => { const f = chan(s, k); return g(f[0], f[2]) + f[1]; })); };
function leo(s, { lean = -0.3, hai = 0, ...o } = {}) { // hai: 1 là chống hai tay lên đá phía trước
  const { p, y0 } = taiDay(s); nam.dat((a, b) => (a === p.x && b === p.z ? y0 : matBuoc(a, b)), p.x, p.z, p.yaw); let lo = 0; for (let k = -4; k <= 4; k++) lo += thapNhat(s + k * 0.1) / 9; const ph = (s / (4 * A)) * 2 * PI, sw = cos(ph), y = 0.835 + lo + 0.03 * abs(sin(ph));
  const tay = (sg) => { const q = sg < 0 ? sw : -sw; return [0.2 + 0.24 * q + lerp(0, 0.18, hai), y + 0.02 + 0.2 * max(0, q) - 0.1 * hai, sg * 0.25]; };
  return { pelvis: [0, y, 0], lean, twist: 0.13 * sw, roll: 0.035 * sin(ph), headPitch: 0.24, headYaw: 0, headRoll: 0.05 * sin(ph), feet: { left: chan(s, -1), right: chan(s, 1) }, hands: { left: tay(-1), right: tay(1) }, elbows: { left: [-0.7, -0.3, -0.75], right: [-0.7, -0.3, 0.75] }, ...o };
}
const tr = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i] ?? 0, k)) : typeof a === 'number' ? lerp(a, b, k) : a && typeof a === 'object' ? Object.fromEntries(Object.keys(a).map((q) => [q, tr(a[q], b[q] ?? a[q], k)])) : k < 0.5 ? a : b);

// ==================== CẢNH ====================
const V = (a) => new THREE.Vector3(...a), DG = MOC.dungDa, YD = matBuoc(DG.x, DG.z), HU = (108 * PI) / 180, YAW = PI - HU;
const HONG = 0.088, DUI = 0.4, CANG = 0.39;
/** Vị trí đầu gối (toạ độ Nam) khi bàn chân ở f, để đặt tay chống lên. */
function goi(y, f, g) { const a = [0, y - 0.024], b = [f[0], g(f[0], f[2]) + f[1] + 0.084], dx = b[0] - a[0], dy = b[1] - a[1], d = min(Math.hypot(dx, dy), DUI + CANG - 0.004), k = (DUI * DUI - CANG * CANG + d * d) / (2 * d), h = Math.sqrt(max(0, DUI * DUI - k * k)); return [a[0] + (dx * k - dy * h) / d, a[1] + (dy * k + dx * h) / d]; }
/** Khung máy đi trước mặt Nam: xa mét phía trên dốc, lệch sang bên, cao so với mặt đường. */
const truocMat = (q, xa, lech, cao, nhin, len) => { const p = duong(q), m = duong(q + xa); return [[m.x - m.hz * lech, m.y + cao, m.z + m.hx * lech], [p.x + p.hx * nhin, p.y + len, p.z + p.hz * nhin]]; };
const lia = (o, a, b, k) => { const A1 = o(a), B1 = o(b); return { cam: thang2(A1[0], B1[0], k), nhin: thang2(A1[1], B1[1], k) }; };
function canh1(t) { // PHÚT 1: hăng hái, bước phăm phăm, giơ ngón cái với khán giả
  const s0 = (window.U1 ?? 0.14) * DAI_LEO, v = 1.35, s = s0 + v * t, T = 1.6, a = leo(s, { lean: -0.13, headPitch: 0.06 }), y = a.pelvis[1], k = ss(0.4, 0.58, t) * (1 - ss(1.25, 1.42, t)), sw = cos((s / (4 * A)) * 2 * PI);
  a.hands = { left: [0.12 + 0.34 * sw, y + 0.06 + 0.3 * max(0, sw), -0.27], right: tr([0.12 - 0.34 * sw, y + 0.06 + 0.3 * max(0, -sw), 0.27], [0.34, y + 0.4 + 0.02 * sin(t * 20), 0.3], k) }; a.pelvis[1] += 0.025 * abs(sin((s / (4 * A)) * 2 * PI));
  nam.dang({ t, ...a, headRoll: 0.07 * sin((s / (4 * A)) * 2 * PI), expression: k > 0.4 ? 'happy' : 'smiling', thumb: k > 0.45 ? 'right' : null }); const p = duong(s);
  return { ...lia((q) => truocMat(q, 3.0, 0.45, 0.95, 0.2, 1.36), s0, s0 + v * T * 0.92, t / T), fov: 50, bong: [p.x, p.y, p.z, 14], troi: tron(0), phut: 1, u: t };
}
function canh2(t) { // PHÚT 8: chống tay lên gối mà bước, trượt chân, mồ hôi văng
  const s0 = (window.U2 ?? 0.58) * DAI_LEO, v = 0.5, T = 2.5, tr1 = ss(0.72, 0.92, t), tr2 = ss(1.32, 1.66, t), truot = tr1 * (1 - tr2), di = (q) => s0 + v * min(q, 0.72) + v * max(0, q - 1.6) - 0.3 * ss(0.72, 0.92, q), s = di(t), a = leo(s, { lean: -0.66 + 0.035 * sin(t * 10), headPitch: 0.5 }), { g } = taiDay(s);
  a.pelvis[1] -= 0.07; const y = a.pelvis[1], G = { left: goi(y, a.feet.left, g), right: goi(y, a.feet.right, g) }; a.hands = { left: [G.left[0] + 0.08, G.left[1] + 0.085, -0.135], right: [G.right[0] + 0.08, G.right[1] + 0.085, 0.135] }; a.elbows = { left: [-0.3, 0.1, -0.95], right: [-0.3, 0.1, 0.95] }; a.roll = 0.09 * sin((s / (4 * A)) * 2 * PI);
  const q = t * 21, nga = { ...a, pelvis: [-0.05, y - 0.1, 0.02], lean: -0.62, twist: 0.12, roll: 0.16 * sin(q * 0.5), headPitch: 0.62, headRoll: 0.16, feet: { left: [0.28, 0, -0.13, 0], right: [-0.42, 0.02, 0.16, -0.5] }, hands: { left: [0.42 + 0.12 * cos(q), y + 0.5 + 0.2 * sin(q), -0.5], right: [0.3 + 0.12 * cos(q + 2.4), y + 0.58 + 0.2 * sin(q + 2.4), 0.52] }, elbows: { left: [-0.7, -0.3, -0.75], right: [-0.7, -0.3, 0.75] } };
  nam.dang({ t, ...tr(a, nga, truot), expression: t < 0.74 ? 'wince' : t < 1.46 ? 'panicked' : t < 2.0 ? 'sheepish' : 'wince', ban: truot > 0.4 ? { left: 'xoe', right: 'xoe' } : { left: { F: [0.75, -0.6, -0.1], P: [-0.6, -0.8, 0] }, right: { F: [0.75, -0.6, 0.1], P: [-0.6, -0.8, 0] } } }); const p = duong(s);
  return { ...lia((k) => truocMat(k, 2.85, 0.4, 1.05, 0.3, 1.24), s0, s0 + 0.45, t / T), fov: 48, bong: [p.x, p.y, p.z, 14], troi: tron(lerp(0.1, 0.2, t / T)), phut: 8, u: t, moHoi: 1 };
}
/** Bò bốn chi trên mặt dốc tại (g: cao độ quanh Nam, th: góc dốc). ph: pha bò; len: 1 là ngẩng mặt. */
function boDang(g, th, ph, { len = 0, ha = 0 } = {}) {
  const cx = cos(th), dat1 = (x, z) => max(...[-0.06, 0, 0.06].map((a) => g(x + a, z)));
  const buoc = (sg, lech) => { const p = (((ph + (sg > 0 ? PI : 0) + lech) % (2 * PI)) + 2 * PI) % (2 * PI); return p < PI ? [1 - (2 * p) / PI, 0] : [-cos(p - PI), sin(p - PI)]; }; let nen = 0; for (const x of [-0.45, -0.25, -0.05, 0.15]) nen += (g(x, 0) - Math.tan(th) * x) / 4;
  const y = nen + 0.55 - 0.1 * ha - 0.12 * sin(th), lean = -(PI / 2 - th - 0.2) - 0.1 * ha; const tay = (sg) => { const [k, l] = buoc(sg, PI), x = (0.56 + 0.12 * k) * cx + 0.02, z = sg * 0.23; return [x, dat1(x, z) + 0.035 + 0.16 * l, z]; }, chanB = (sg) => { const [k, l] = buoc(sg, 0), x = (-0.42 + 0.12 * k) * cx, z = sg * 0.15; return [x, 0.12 * l, z, -0.5, 0.2]; };
  const b = { F: [0.86 * cx, 0.5 * sin(th) + 0.1, 0], P: [sin(th) * 0.6, -1, 0], kieu: 'xoe' }; return { pelvis: [-0.16 * cx, y + 0.015 * sin(ph * 2), 0], lean, roll: 0.09 * sin(ph), twist: 0.06 * cos(ph), headPitch: lerp(-0.35, -lean + 0.12, len), headRoll: 0.07 * sin(ph) * (1 - len), feet: { left: chanB(-1), right: chanB(1) }, knees: { left: [0.8, 0.1, -0.55], right: [0.8, 0.1, 0.55] }, hands: { left: tay(-1), right: tay(1) }, elbows: { left: [-0.55, 0.1, -0.8], right: [-0.55, 0.1, 0.8] }, ban: { left: b, right: b } };
}
function canh3(t) { // PHÚT 15: bò bằng cả hai tay hai chân
  const s0 = (window.U3 ?? 0.74) * DAI_LEO, v = 0.42, T = 1.8, s = s0 + v * t, { p, y0, g } = taiDay(s), a = duong(s - 0.5), b = duong(s + 0.6), th = Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)); nam.dat((x, z) => (x === p.x && z === p.z ? y0 : matBuoc(x, z)), p.x, p.z, p.yaw);
  nam.dang({ t, ...boDang(g, th, t * 8.4, { len: 1.12 + 0.1 * sin(t * 6), ha: 0.3 }), expression: 'wince' }); return { ...lia((k) => truocMat(k, 1.95, 0.25, 1.35, 0.25, 0.9), s0, s0 + v * T * 0.8, t / T), fov: 50, bong: [p.x, p.y, p.z, 12], troi: tron(lerp(0.24, 0.32, t / T)), phut: 15, u: t, moHoi: 1 };
}
const dungDa = (o) => { nam.dat(matBuoc, DG.x, DG.z, YAW); nam.dung(o); };
function canhDinh(t) { // lên tới đỉnh: gục đầu thở, ngẩng lên thì nắng hắt vào mặt
  const len = ss(0.42, 0.72, t), y0 = YD, sy = sin(YAW), cy = cos(YAW), g = (lx, lz) => matBuoc(DG.x + sy * lx - cy * lz, DG.z + cy * lx + sy * lz) - y0; nam.dat(matBuoc, DG.x, DG.z, YAW); const a = boDang(g, 0, 0.6, { len, ha: 0.55 + 0.12 * sin(t * 11) * (1 - len) });
  nam.dang({ t, ...a, expression: t < 0.56 ? 'wince' : 'surprised' }); const b = HU - 0.3, xa = lerp(2.0, 1.55, raDan(t / 1.2)), c = [DG.x + sin(b) * xa, YD + 0.72, DG.z - cos(b) * xa];
  return { cam: c, nhin: [DG.x + sin(HU) * 0.3, YD + lerp(0.6, 0.72, len), DG.z - cos(HU) * 0.3], fov: 46, bong: [DG.x, YD, DG.z, 8], troi: tron(lerp(0.3, 0.85, ss(0.35, 0.95, t)), { cao: 9, quang: 0.35, manh: lerp(0.4, 4.4, ss(0.4, 0.9, t)) }) };
}
function canh4(t) { // sau lưng Nam, máy lùi và nhấc lên, mặt trời nhô khỏi tháp đá
  const k = raDan(t / 2.5), gio = ss(0.95, 1.4, t), nhun = 0.17 * max(0, sin((t - 1.2) * 8.4)) * ss(1.18, 1.22, t) * (1 - ss(2.3, 2.35, t)), lac = 0.05 * sin(t * 9) * gio, buong = { pelvis: [0, 0.892, 0], lean: 0.02, headPitch: 0.05, hands: { left: [0.07, 0.8, -0.28], right: [0.07, 0.8, 0.28] }, elbows: { left: [-0.7, -0.2, -0.6], right: [-0.7, -0.2, 0.6] } }, vui = { pelvis: [0, 0.892, 0], lean: 0.08, headPitch: 0.16, hands: { left: [0.05, 1.78 + lac, -0.5 - lac], right: [0.05, 1.78 - lac, 0.5 - lac] }, elbows: { left: [-0.2, -0.2, -1], right: [-0.2, -0.2, 1] } };
  dungDa({ t, ...tr(buong, vui, gio), expression: 'happy' }); if (nhun > 0.002) { nam.group.position.y += nhun; } const lui = lerp(2.3, 4.1, k), c = [DG.x - lui, YD + lerp(1.42, 1.22, k), DG.z - lerp(0.2, 0.6, k)], n = huong(c, lerp(103.5, 104.5, k), lerp(-1.5, 0.2, k)), moc = ss(0, 2.3, t);
  return { cam: c, nhin: n, fov: lerp(46, 50, k), bong: [D.x, D.y, D.z, 12], troi: tron(lerp(0.3, 1, ss(0.1, 1.7, t)), { cao: lerp(3.6, 6.9, raDan(t / 2.4)), quang: lerp(0.9, 1, moc) }), loe: ss(0.25, 1.6, t) };
}
// mồ hôi văng quanh đầu
const GIOT = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.017, 1), new THREE.MeshStandardMaterial({ color: 0x6cc4ff, emissive: 0x1f7fd0, emissiveIntensity: 0.45, roughness: 0.25 })); m.visible = false; S.add(m); return m; });
function moHoi(on, t) { if (!on) return GIOT.forEach((m) => { m.visible = false; }); const c = nam.tamMat(), R = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion), U = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion); GIOT.forEach((m, i) => { const w = t * 1.7 + i / 6, q = w % 1, b = i % 2 ? 1 : -1, v = 0.75 + 0.5 * (((i * 5 + Math.floor(w) * 3) % 7) / 7), x = b * (0.2 + 0.4 * v * q), y = 0.12 + 0.5 * v * q - 0.75 * q * q; m.visible = true; m.position.copy(c).addScaledVector(R, x).addScaledVector(U, y); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), R.clone().multiplyScalar(b * 0.4 * v).addScaledVector(U, 0.5 * v - 1.5 * q).normalize()); const k = 1.15 * min(1, q * 8, (1 - q) * 5); m.scale.set(k * 0.8, k * 1.7, k * 0.8); }); }
/** Nhãn "PHÚT n": đồng hồ quét tới đúng số phút. x 60..950, y 220..1520. */
function nhan(phut, u, w, h) {
  const k = w / 1080, truoc = { 1: 1, 8: 1, 15: 8 }[phut], n = lerp(truoc, phut, raDan(u / 0.4)), nay = phut === 1 ? 1 : 1 + 0.16 * sin(PI * kep(u / 0.24)), chu = `PHÚT ${Math.round(n)}`; B.save(); B.scale(k, k); B.translate(505, 300); B.scale(nay, nay); B.rotate(-0.02); B.font = `800 86px '${F}', sans-serif`; B.textBaseline = 'middle'; B.textAlign = 'left';
  const cw = B.measureText(`PHÚT ${phut}`).width, W = cw + 212, H = 140; B.shadowColor = 'rgba(0,0,0,.35)'; B.shadowBlur = 24; B.shadowOffsetY = 8; B.beginPath(); B.roundRect(-W / 2, -H / 2, W, H, 34); B.fillStyle = '#fde047'; B.fill(); B.shadowColor = 'transparent'; B.lineWidth = 9; B.strokeStyle = '#0b0f17'; B.stroke();
  const x = -W / 2 + 84, g = (n / 60) * 2 * PI - PI / 2; B.beginPath(); B.arc(x, 0, 42, 0, 2 * PI); B.fillStyle = '#fff'; B.fill(); B.beginPath(); B.moveTo(x, 0); B.arc(x, 0, 38, -PI / 2, g); B.closePath(); B.fillStyle = '#ff6b3d'; B.fill(); B.beginPath(); B.arc(x, 0, 42, 0, 2 * PI); B.lineWidth = 8; B.stroke(); B.lineCap = 'round'; B.lineWidth = 8; B.beginPath(); B.moveTo(x, -26); B.lineTo(x, 0); B.lineTo(x + 30 * cos(g), 30 * sin(g)); B.stroke();
  B.fillStyle = '#0b0f17'; B.fillText(chu, x + 66, 6); B.restore();
}
const CANH = [canh1, canh2, canh3, canhDinh, canh4], TO = document.createElement('canvas'), B = TO.getContext('2d'); let cuXa = '';
window.khung = (t, w, h, chat = 0.95, net = 1.5) => {
  let i = 0; while (i < 4 && t >= CAT[i + 1] - 1e-6) i++; nam.group.visible = true; nam.mu(false); nam.lamLem(i >= 2); const g = CANH[i](t - CAT[i]); SK.doi(g.troi); r.toneMappingExposure = SK.phoi; r.setSize(Math.round(w * net), Math.round(h * net), false); cam.near = i === 4 ? 0.6 : 0.12;  cam.aspect = w / h; cam.fov = g.fov * 1.12; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); moHoi(g.moHoi, t);
  const b = g.bong; den(SK.gan, b.slice(0, 3), b[3], 60 + b[3] * 3); SK.gan.shadow.normalBias = b[3] / 1500; const kx = `${i}|${SK.nang.y.toFixed(3)}`; if (kx !== cuXa) { cuXa = kx; den(SK.xa, [900, 0, 300], 1100, 1500); SK.xa.shadow.normalBias = 2.2; } const v = cam.getWorldDirection(new THREE.Vector3()); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3);
  NC.truocVe(r, cam, 40 + t); r.render(S, cam); TO.width = w; TO.height = h; B.imageSmoothingQuality = 'high'; B.drawImage(r.domElement, 0, 0, w, h);
  if (g.loe) { const q = cam.position.clone().addScaledVector(SK.nang, 900).project(cam), x = (q.x + 1) * w / 2, y = (1 - q.y) * h / 2; B.globalCompositeOperation = 'screen'; for (const [R, a, m] of [[1.0, 0.22, '255,176,84'], [0.4, 0.34, '255,214,140'], [0.13, 0.5, '255,244,214']]) { const G = B.createRadialGradient(x, y, 0, x, y, R * w); G.addColorStop(0, `rgba(${m},${a * g.loe})`); G.addColorStop(0.35, `rgba(${m},${a * g.loe * 0.4})`); G.addColorStop(1, `rgba(${m},0)`); B.fillStyle = G; B.fillRect(0, 0, w, h); } B.globalCompositeOperation = 'source-over'; }
  if (g.phut) nhan(g.phut, g.u, w, h);
  return TO.toDataURL('image/jpeg', chat); };
