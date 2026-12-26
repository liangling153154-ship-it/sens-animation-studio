/** Phim tập 8 "Phòng tường cam": anh Nam nằm phòng Sen's xem máy chiếu, thật chill. khung(t) vẽ đúng một khung hình tại giây t. */
import * as THREE from 'three';
import { taoPhong, GIUONG } from './phong.mjs'; import { LOI, DAI, CAT, MOC } from './loi.mjs'; import * as C from './chu.mjs';
import { taoNghe } from './nghe.mjs'; import { lamMuot } from './muot.mjs'; import { taoNguoi } from '/tap-4-dap-nhim/src/nguoi.mjs'; import { VAI } from '/tap-2-mac-kham/src/vai.mjs'; import { taoPhanChieu, ganPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs';
import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam } from '/tap-3-mat-than/src/khoi.mjs';

await napPhong();
const BD = await (await fetch('/tap-8-phong-cam/giong/bien-do.json')).json(), W = 1080, H = 1920, V3 = THREE.Vector3;
const nap = (f) => new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = `/tap-8-phong-cam/phim-chieu/${f}.jpg`; });
const bo = (k) => Promise.all(Array.from({ length: 75 }, (_, i) => nap(k + String(i).padStart(2, '0')))), PH = { h: await bo('h'), t: await bo('t') }, BIA = [await nap('bia-banGioc'), await nap('bia-thangHen'), await nap('bia-matThan')];
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.13;
const env = taoPhanChieu(THREE, r), P = taoPhong(), { scene } = P; ganPhanChieu(P.g, env, 0.14);
const cam = new THREE.PerspectiveCamera(45, W / H, 0.05, 60), Y = GIUONG.y;

// ==================== DIỄN VIÊN, ĐỒ VẬT ====================
const nam = taoNguoi(THREE, { ...VAI.nam, balo: false, chanTran: true }); ganPhanChieu(nam.group, env, 0.25); scene.add(nam.group);
const hop = (a, b, c, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.castShadow = o.receiveShadow = true; return o; }, M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const xo = new THREE.Group(); scene.add(xo); { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#fff6e8' : '#d8352c'; x.fillRect(i * 16, 0, 16, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const v = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.095, 0.17, 28, 1, true), M(0xffffff, { map: t, side: THREE.DoubleSide })); v.castShadow = v.receiveShadow = true; const d = new THREE.Mesh(new THREE.CircleGeometry(0.096, 24), M(0xd8352c)); d.rotation.x = PI / 2; d.position.y = -0.084; xo.add(v, d); }
const BAP = M(0xffefc0), NHAN = M(0xc98a3a), HB = (() => { const g = new THREE.SphereGeometry(0.0165, 20, 14), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 150, y = p.getY(i) * 150, z = p.getZ(i) * 150, k = 1 + 0.2 * sin(x * 1.9 + 0.5) * sin(y * 2.1 + 1) + 0.16 * sin(z * 2.3 + x); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); return g; })(), hatBap = () => { const o = new THREE.Group(); for (let q = 0; q < 5; q++) { const m = new THREE.Mesh(HB, q === 4 ? NHAN : BAP); if (q < 4) m.position.set(0.0135 * cos(q * 2.1), q === 3 ? 0.014 : 0.006 * (q % 2), q === 3 ? 0 : 0.0135 * sin(q * 2.1)); else m.position.set(0.004, -0.006, 0.004); m.rotation.set(q * 1.3, q * 2.1, q); m.scale.setScalar(q === 4 ? 0.85 : 0.75 + 0.35 * bam(q, 4)); m.castShadow = true; o.add(m); } return o; };
for (let i = 0; i < 38; i++) { const o = hatBap(), a = i * 2.4, k = 0.105 * Math.sqrt(i / 38); o.position.set(k * cos(a), 0.085 + 0.045 * (1 - (k / 0.105) ** 2) + 0.012 * bam(i, 1), k * sin(a)); o.rotation.set(i, i * 2, 0); xo.add(o); }
const hatTay = hatBap(); scene.add(hatTay);
const dk = new THREE.Group(); { dk.add(hop(0.17, 0.02, 0.045, M(0x1d1f25, { roughness: 0.4 }))); const n = hop(0.016, 0.006, 0.016, M(0xe03a30)); n.position.set(0.055, 0.012, 0); dk.add(n); for (let i = 0; i < 4; i++) { const b = hop(0.012, 0.005, 0.026, M(0xb9bec8)); b.position.set(0.02 - i * 0.024, 0.012, 0); dk.add(b); } scene.add(dk); }
const { goiOm } = P, nghe = taoNghe(THREE, P.vaiKhan); ganPhanChieu(nghe.group, env, 0.2); scene.add(nghe.group);

// ==================== DIỄN XUẤT ====================
const smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);
const kf = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t <= m[i][0]) return mix(m[i - 1][1], m[i][1], smooth((t - m[i - 1][0]) / (m[i][0] - m[i - 1][0]))); return m[m.length - 1][1]; };
const nay = (t, t0, a, w = 17, k = 4.5) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * k) * sin((t - t0) * w));
const tieng = (t, ai) => { for (const [id, t0] of LOI) if (ai.includes(id) && t >= t0 && t < t0 + BD[id].d) { const e = BD[id].e, i = (t - t0) * 30, a = Math.floor(i); return max(0.02, lerp(e[a] ?? 0, e[a + 1] ?? 0, i - a)); } return 0; };
const noi = (a, kieu = 'noi') => (a ? (kieu === 'toe' ? { mieng: 'toe', ha: 0.5 + 0.8 * a } : { mieng: 'noi', ha: 0.95 * a }) : {});
const CHO = [-1.62, 0.8], CHOT = [-1.8, 0.05]; // chỗ Nam, chỗ nghé
/** Nghé ngồi dựa gối bên trái Nam. z: xê dịch về phía Nam; quay: xoay cả người. */
function nghe_(t, { y = 0, z = 0, bep = 0, quay = 0, ...o } = {}) { const g = nghe.group; g.visible = true; g.position.set(CHOT[0], Y + y, CHOT[1] + z); g.rotation.set(0, PI / 2 + quay, 0); g.scale.set(1.12 * (1 + 0.5 * bep), 1.12 * (1 - bep), 1.12 * (1 + 0.5 * bep)); nghe.dang({ t, ...o }); }
/** Tiếng kêu của nghé: độ mở miệng. */
const um = (t) => MOC.um.reduce((s, m) => max(s, ss(m, m + 0.12, t) * (1 - ss(m + 0.5, m + 0.72, t))), 0);
/** Một tay gối sau gáy: s = -1 trái, 1 phải. */
const sauGay = (s) => ({ T: [-0.6, 0.74, s * 0.2], E: [0.05, 0.35, s], ban: { F: [-0.3, 0.1, -s], P: [1, 0, 0], kieu: 'xoe' } });
const tay = (T, E, ban) => ({ T, E, ban });
let muotNam = null; const TREN_XO = [0.17, 0.31, -0.27]; // tay trái Nam đặt trên xô bắp rang
/** Nam ngả lưng vào gối, duỗi chân, bắt chéo, đung đưa bàn chân; l, p: tay trái và tay phải. */
function nam_(t, { y = 0, nga = 0, l = sauGay(-1), p = sauGay(1), dua = 1, ...o } = {}) {
  nam.group.visible = true; nam.mu(false); nam.dat(() => Y + y, CHO[0], CHO[1], PI / 2); const tho = 0.012 * sin(t * 1.9), rung = 0.09 * dua * sin(t * 3.4);
  nam.dang({ t, pelvis: [0, 0.115, 0], lean: 0.82 + nga + tho, headPitch: -0.72 - nga * 0.5, gapThem: 1, expression: 'smiling', feet: { left: [0.76, -0.02, -0.1, 1.25 + 0.3 * rung, 0.15], right: [0.7, 0.125, -0.03, 1.2 - rung, 0.25] }, knees: { left: [0.3, 1, -0.15], right: [0.3, 1, 0.3] }, hands: { left: l.T, right: p.T }, elbows: { left: l.E, right: p.E }, ban: { left: l.ban, right: p.ban }, ...o }); (muotNam ??= lamMuot(THREE, nam.group))();
}
const omGoi = () => { goiOm.position.set(-1.5, Y + 0.3, CHOT[1] + 0.09); goiOm.rotation.set(0, 0, -0.95); }, deGoi = () => { goiOm.position.set(-2.12, Y + 0.33, 0.42); goiOm.rotation.set(0.35, 0.75, -1.1, 'YXZ'); };
const xoO = (p, ng = 0) => { xo.visible = true; xo.position.set(...p); xo.rotation.set(0, 0.4, ng); };
let mayQuay = null; const quayPhim = (t, p, l, fov, { rung = 1, gan = 0.05 } = {}) => { const a = 0.004 * rung; mayQuay = { p: [p[0], p[1] + a * sin(t * 1.5), p[2] + a * sin(t * 1.1)], l: [l[0], l[1] + a * sin(t * 1.0 + 2), l[2] + a * sin(t * 0.8)], fov, gan }; };

// ==================== HÌNH TRÊN TƯỜNG ====================
const TEN = ['THÁC BẢN GIỐC', 'HỒ THANG HEN', 'MẮT THẦN'], F = "'Be Vietnam Pro', sans-serif", di = (n) => { const i = n % 148; return i < 75 ? i : 148 - i; };
function menu(x, t) {
  x.fillStyle = '#14161f'; x.fillRect(0, 0, 1280, 720); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '900 58px ' + F; x.fillText('Tối nay xem gì?', 60, 64); const chon = 1;
  BIA.forEach((b, i) => { const s = i === chon ? 1.06 : 0.96; x.save(); x.translate(240 + i * 400, 400); x.scale(s, s); x.globalAlpha = i === chon ? 1 : 0.6; x.drawImage(b, 0, 60, 400, 500, -176, -250, 352, 440); x.fillStyle = 'rgba(8,10,18,.82)'; x.fillRect(-176, 190, 352, 74); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 38px ' + F; x.fillText(TEN[i], 0, 229); if (i === chon) { x.lineWidth = 10; x.strokeStyle = '#fff'; x.strokeRect(-181, -255, 362, 524); } x.restore(); });
}
const chieuPhim = (x, t) => { if (t < MOC.doi) x.drawImage(PH.h[di(Math.floor((t - MOC.bam) * 15))], 0, 0, 1280, 720); else { const u = t - MOC.doi, k = lerp(0.86, 0.6, ss(0, 7, u)), a = 0.545 - 0.045 * min(1, u / 5); x.drawImage(PH.t[di(Math.floor(u * 15))], 768 * kep(a - k / 2, 0, 1 - k), 432 * (0.97 - k), 768 * k, 432 * k, 0, 0, 1280, 720); } };
const tuong = (t) => P.dat(t, (x) => (t < MOC.bam ? menu(x, t) : chieuPhim(x, t)), ss(MOC.bat, MOC.bat + 0.35, t), ss(MOC.tat, MOC.tat + 0.16, t));

// ==================== CÁC CẢNH ====================
const DIEU = (a) => tay(mix([0.12, 0.34, 0.3], [0.24, 0.74, 0.3], a), [-0.2, -0.9, 0.5], { F: [1, 0.12, 0], P: [0, -1, 0], kieu: 'cam', neo: [0.07, 0.02] });
const CANH = [
  [CAT.mo, (t) => { // tường cam, đèn vàng: Nam thả mình xuống giường
    tuong(t); const a = tieng(t, ['n0', 'n1']), hook = t < 1.1, y = t < MOC.roi ? 0.2 * (1 - (t / MOC.roi) ** 2) : abs(nay(t, MOC.roi, 0.13)), gay = ss(1.25, 1.7, t), v = t - 0.15; deGoi(); goiOm.position.y += abs(nay(t, MOC.roi + 0.03, 0.1));
    const q = (s) => { const g0 = sauGay(s); return tay(mix([0.0, s < 0 ? 0.92 : 0.8, s * (s < 0 ? 0.3 : 0.62)], g0.T, gay), mix([0, 0.1, s], g0.E, gay), gay > 0.6 ? g0.ban : { F: [-0.1, 0.8, s * 0.5], P: [1, 0, 0], kieu: 'xoe' }); };
    nam_(t, { y, l: q(-1), p: q(1), dua: gay, expression: hook ? 'sung' : t > 3.3 ? 'relieved' : 'happy', headRoll: 0.06 * sin(t * 2.4), headYaw: 0.06 * sin(t * 1.7), ...(tieng(t, ['n0']) ? (v < 0.12 ? { mieng: 'noi', ha: 0.75 } : v < 0.42 ? { mieng: 'o', ha: 0.6 + 0.35 * a } : { mieng: 'noi', ha: 0.8 * a }) : a ? noi(a, 'toe') : { mieng: 'toe', ha: 0.5 }) });
    const u = t - MOC.trau; nghe_(t, { y: u < 0 ? 1.5 * (1 - max(0, (t - 0.12) / (MOC.trau - 0.12)) ** 2) : abs(nay(t, MOC.trau, 0.14)), bep: u < 0 ? -0.08 : nay(t, MOC.trau, 0.16, 20, 6), taiGiat: u < 0 ? 1 : nay(t, MOC.trau, 1, 14, 3), ham: u < 0.9 ? 0.8 : 0.35, nham: ss(3.3, 3.45, t), roll: 0.09 * sin(t * 2.4), yaw: -0.12 + 0.1 * sin(t * 1.7), dua: u < 0 ? 3 : 1, tay: u < 0.5 ? { trai: [-0.36, 0.52, 0.12], phai: [0.36, 0.52, 0.12] } : { trai: [-0.12, 0.27, 0.2], phai: [0.12, 0.27, 0.2] } });
    quayPhim(t, [1.8 - 0.075 * t, 1.5, 0.52], [-2.2, 1.45 - 0.02 * t, 0.4], 50); }],
  [CAT.bat, (t, u) => { // tắt đèn, bật máy chiếu: ánh phim hắt lên mặt
    tuong(t); deGoi(); const a = tieng(t, ['n2']), len = ss(4.35, 4.75, t), bam_ = [MOC.tat, MOC.bat, MOC.bam].reduce((s, m) => s + (t > m - 0.1 ? Math.exp(-(((t - m) / 0.07) ** 2)) : 0), 0), p = DIEU(len); p.T = [p.T[0], p.T[1] - 0.03 * bam_, p.T[2]];
    nam_(t, { p, expression: t > MOC.bat + 0.1 ? 'sung' : t > MOC.tat ? 'smiling' : 'happy', ...(a ? noi(a) : t > MOC.bat + 0.1 ? { mieng: 'toe', ha: 0.8 } : {}), headRoll: 0.05 * sin(t * 2), headYaw: 0.04 }); dk.visible = true; dk.position.set(CHO[0] + p.T[0] + 0.07, Y + p.T[1] + 0.012, CHO[1] + p.T[2]); dk.rotation.set(0, 0, 0.12);
    { const k = ss(MOC.bat + 0.05, MOC.bat + 0.3, t); nghe_(t, { yaw: lerp(-0.42, -0.05, ss(5.0, 5.4, t)), nhin: [lerp(-0.25, 0, ss(5.0, 5.4, t)), 0], pitch: -0.06 * k, moMat: t > 5.6, ham: 0.95 * k, taiGiat: k + nay(t, MOC.tat, 0.6), y: abs(nay(t, MOC.bat + 0.1, 0.05)), roll: 0.05 * sin(t * 2), tay: { trai: mix([-0.12, 0.27, 0.2], [-0.2, 0.47, 0.17], k), phai: mix([0.12, 0.27, 0.2], [0.2, 0.47, 0.17], k) } }); }
    quayPhim(t, [0.62 - 0.05 * u, 1.38, 0.62], [-2.1, 1.13, 0.4], 52, { rung: 0.6 }); }],
  [CAT.quet, (t, u) => { // lia từ rèm sáng vàng, sofa, chậu cây tới vách vòm cam
    tuong(t); deGoi(); nam_(t, { expression: 'smiling' }); nghe_(t, { ham: 0.3 }); const k = smooth(kep(u / (CAT.xem - CAT.quet - 0.1))); quayPhim(t, [-1.55 + 0.1 * k, 1.42, 1.32], mix([-0.5, 1.02, -2.5], [2.1, 1.22, -1.5], k), 58, { rung: 0.6 }); }],
  [CAT.xem, (t, u) => { // sau lưng Nam: phim to cả bức tường
    tuong(t); const a = tieng(t, ['n3']), tro = ss(10.15, 10.5, t) * (1 - ss(12.3, 12.7, t)), g0 = sauGay(1); deGoi(); nam_(t, { expression: 'sung', ...noi(a, 'toe'), headRoll: 0.05 * sin(t * 2.4), headYaw: -0.05 + 0.08 * sin(t * 1.4), p: tay(mix(g0.T, [0.26, 0.86, 0.5], tro), mix(g0.E, [-0.1, -0.5, 0.8], tro), tro > 0.4 ? { F: [1, 0.35, -0.1], P: [0, -1, 0], kieu: 'xoe' } : g0.ban) });
    { const m = um(t); nghe_(t, { yaw: 0.06 * sin(t * 1.4), roll: 0.08 * sin(t * 2.4), pitch: -0.12 * m, ham: m, y: 0.04 * m * abs(sin((t - MOC.um[0]) * 12)), taiGiat: 0.5 + 0.5 * sin(t * 5) * m, tay: { trai: mix([-0.12, 0.27, 0.2], [-0.32, 0.62, 0.2], m), phai: mix([0.12, 0.27, 0.2], [0.32, 0.62, 0.2], m) } }); }
    quayPhim(t, [-4.35 + 0.1 * u, 2.02, 0.46], [2.6, 0.98, 0.3], 54, { rung: 0.6 }); P.dau.visible = false; }],
  [CAT.guong, (t, u) => { // gương lượn soi phim trên tường, bình hoa, tạp chí
    tuong(t); deGoi(); nam_(t, { expression: 'smiling' }); nghe_(t, { ham: 0.3 }); const k = smooth(kep(u / 3.3)); quayPhim(t, mix([1.2, 1.44, -0.42], [0.98, 1.42, -0.38], k), mix([1.96, 1.33, -1.55], [2.14, 1.34, -1.5], k), 50, { rung: 0.5 }); }],
  [CAT.bap, (t, u) => { // ăn bắp rang, tin nhắn tới, "Mai tính!"
    tuong(t); deGoi(); const a = tieng(t, ['n4']), an = MOC.an.reduce((s, m) => max(s, ss(m - 0.35, m, t) * (1 - ss(m + 0.12, m + 0.5, t))), 0), nhai = MOC.an.some((m) => t > m + 0.1 && t < min(m + 0.85, 18.35 + (m > 19 ? 9 : 0))), doc = ss(17.05, 17.2, t) * (1 - ss(18.2, 18.4, t)), nhun = ss(18.5, 18.7, t) * (1 - ss(19.3, 19.6, t)), mg = nam.mieng();
    nam_(t, { expression: doc > 0.5 ? 'liec' : t > 19.6 ? 'relieved' : 'tinhBo', ...(a ? noi(a) : nhai ? { mieng: 'noi', ha: 0.16 + 0.16 * sin(t * 17) } : { mieng: 'mong', ha: 0.6 }), headRoll: 0.04 * sin(t * 1.8) + 0.05 * nhun, headYaw: 0.1 * doc, l: tay(mix(TREN_XO, [mg[0] + 0.07, mg[1] - 0.045, mg[2] - 0.045], an), [-0.35, -0.55, -0.9], { F: mix([0.55, -0.35, 0.7], [-0.75, 0.55, 0.35], an), P: mix([0.1, -1, 0], [-0.6, -0.2, 0.2], an), kieu: 'cam' }) });
    xoO([-1.36, Y + 0.105, 0.42], 0.04);
    { const m = um(t), g = (a, b) => ss(a, a + 0.3, t) * (1 - ss(b, b + 0.3, t)), lay = max(g(16.95, 17.3), g(18.5, 18.8), g(19.75, 20.0)), trongXo = [-0.31, 0.24, 0.36], mm = nghe.mieng(), an_ = MOC.anTrau.some((q) => t > q && t < q + 1.0), nhai_ = an_ ? 0.25 + 0.25 * sin(t * 19) : 0; nghe_(t, { yaw: lerp(-0.1, -0.55, max(lay * 0.8, m)), nhin: [lerp(0, -0.22, lay), 0.15 * lay], pitch: 0.18 * lay - 0.1 * m, roll: 0.05 * sin(t * 2), ham: max(nhai_, m), phong: an_ ? 1 : 0, taiGiat: 0.6 * m + 0.25 * nhai_, nham: an_ ? 0.0 : 0, y: 0.03 * m, tay: { trai: mix([mm[0] - 0.02, mm[1] - 0.045, mm[2] + 0.02], trongXo, lay), phai: [0.12, 0.27, 0.2] } }); } if (an > 0.05 && !nhai) { const L = mix(TREN_XO, [mg[0] + 0.07, mg[1] - 0.045, mg[2] - 0.045], an), f = new V3(...mix([0.55, -0.35, 0.7], [-0.75, 0.55, 0.35], an)).normalize().multiplyScalar(0.085); hatTay.visible = true; hatTay.position.set(CHO[0] + L[0] + f.x, Y + L[1] + f.y, CHO[1] + L[2] + f.z); }
    quayPhim(t, [0.62 - 0.05 * u, 1.42, 0.62], [-2.05, 1.08, 0.4], 51, { rung: 0.6 }); }],
  [CAT.ngu, (t, u) => { // cả phòng: Nam ôm gối ngủ quên, phim vẫn chạy
    tuong(t); omGoi(); nam_(t, { nga: 0.07, dua: 0, expression: 'relieved', mieng: 'o', ha: 0.32 + 0.18 * sin(t * 1.9), headRoll: -0.2 + 0.03 * sin(t * 1.9), headYaw: 0.12, l: tay([0.02, 0.46, -0.46], [-0.3, -0.2, -0.95], { F: [0.45, -0.1, -0.85], P: [-0.3, -0.9, 0], kieu: 'tha' }), p: tay([0.1, 0.33, 0.12], [-0.4, 0.1, 0.95], { F: [0.4, 0, -0.8], P: [0, -1, 0], kieu: 'tha' }) });
    nghe_(t, { z: 0.16, lech: 0.16, nga: 0.5, roll: 0.34 + 0.02 * sin(t * 1.9), yaw: -0.05, pitch: 0.12, nham: 1, ham: 0.12 + 0.1 * sin(t * 1.9), dua: 0, tay: { trai: [-0.1, 0.3, 0.33], phai: [0.12, 0.3, 0.33] } });
    xoO([-0.98, Y + 0.105, -0.3]); quayPhim(t, [2.3 - 0.06 * u, 1.8, 0.66 - 0.03 * u], [-2.0, 1.02, 0.2], 54, { rung: 0.4 }); }],
];
const catCanh = (t) => { let i = CANH.length - 1; while (i > 0 && t < CANH[i][0] - 1e-6) i--; return CANH[i]; };
const ngam = (p, l, fov, asp, gan = 0.05) => { cam.aspect = asp; cam.fov = fov; cam.near = gan; cam.position.set(...p); cam.lookAt(...l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); P.soiGuong(r, cam); r.render(scene, cam); };
const veCanh = (t, asp) => { for (const o of [hatTay, dk, xo]) o.visible = false; P.dau.visible = true; const [a, f] = catCanh(t); f(t, t - a); const { p, l, fov, gan } = mayQuay; ngam(p, l, fov, asp, gan); };

// ==================== CHỮ ====================
function chu(x, t) {
  if (t < CAT.bat) C.moDau(x, t, CAT.bat - t); if (t >= MOC.tin && t < 18.35) C.nhanNho(x, "Sen's Homestay: Mai anh đi đâu ạ?", { co: 48, y: 270, u: t - MOC.tin });
  if (t >= CAT.ngu) { const h = nam.tamMat().clone().project(cam); if (t < MOC.nhan + 0.2) C.ngay(x, t - CAT.ngu, (h.x * 0.5 + 0.5) * W, (0.5 - h.y * 0.5) * H); C.ketSen(x, t - MOC.ket); C.moiNhan(x, t - MOC.nhan); }
  MOC.um.forEach((m, i) => { if (t < m || t > m + 0.95 || (m < CAT.ngu && t >= CAT.ngu - 1e-6)) return; const h = nghe.D.getWorldPosition(new V3()).project(cam); C.um(x, i ? 'Ụm bòo!' : 'Ụm bò!', t - m, (h.x * 0.5 + 0.5) * W, (0.5 - h.y * 0.5) * H - 270); });
  LOI.forEach(([id, t0, s], i) => { if (id === 'c2') return; const d = BD[id].d, het = min(t0 + d + 0.25, (LOI[i + 1]?.[1] ?? 99) - 0.02, Object.values(CAT).find((q) => q > t0 + d - 0.05) ?? 99); if (t < t0 || t > het) return; if (id === 'n0') return C.phuDeTo(x, s, { u: t - t0, ra: het - t, mau: '#fff' }); C.phuDe(x, s, { u: t - t0, ra: het - t, mau: '#fff', co: 76, y: 1424 }); });
}
const cv = document.createElement('canvas'), k2 = cv.getContext('2d');
const co = (w, h) => { const a = Math.round(w * NET), b = Math.round(h * NET); if (r.domElement.width !== a || r.domElement.height !== b) r.setSize(a, b, false); cv.width = w; cv.height = h; };
const NET = 1.5, mo = document.createElement('canvas'), k3 = mo.getContext('2d');
/** Chép hình 3D ra khung: thu nhỏ từ bản vẽ to hơn cho nét mịn, thêm quầng sáng mềm và tông vàng ấm. */
const inHinh = (w, h) => {
  k2.imageSmoothingEnabled = true; k2.imageSmoothingQuality = 'high'; k2.drawImage(r.domElement, 0, 0, w, h); mo.width = Math.round(w / 4); mo.height = Math.round(h / 4); k3.filter = `contrast(1.7) brightness(0.72) blur(${w / 4 / 40}px)`; k3.drawImage(cv, 0, 0, mo.width, mo.height);
  k2.save(); k2.globalCompositeOperation = 'screen'; k2.globalAlpha = 0.17; k2.drawImage(mo, 0, 0, w, h); k2.globalAlpha = 1; k2.globalCompositeOperation = 'soft-light'; k2.fillStyle = 'rgba(255,176,84,.2)'; k2.fillRect(0, 0, w, h);
  const v = k2.createRadialGradient(w / 2, h * 0.5, h * 0.3, w / 2, h * 0.5, h * 0.66); v.addColorStop(0, 'rgba(60,25,5,0)'); v.addColorStop(1, 'rgba(60,25,5,.26)'); k2.globalCompositeOperation = 'multiply'; k2.fillStyle = v; k2.fillRect(0, 0, w, h); k2.restore();
};
window.khung = (t, w = W, h = H, chat = 0.93) => { co(w, h); veCanh(t, w / h); inHinh(w, h); k2.save(); k2.scale(w / W, h / H); chu(k2, t); C.watermark(k2); k2.restore(); return cv.toDataURL('image/jpeg', chat); };
/** Soát phòng trống theo đúng góc bốn ảnh thật. */
const GOC = { giuong: [1.5, 0.0, [0.55, 1.42, 1.1], [-2.6, 1.25, 0.12], 44], ke: [2.0, 0.35, [1.86, 1.42, -0.1], [1.8, 1.32, -1.55], 47], toi: [9, 1, [-1.75, 1.42, 1.25], [1.15, 1.18, -1.45], 58], sofa: [1.5, 0.12, [0.15, 1.42, -0.1], [-0.72, 0.52, -2.3], 52] };
window.soi = (ten, w = 960, h = 640) => { co(w, h); const [t, toi, p, l, fov] = GOC[ten]; for (const o of [hatTay, dk, xo, nam.group, nghe.group]) o.visible = false; P.dau.visible = true; deGoi(); goiOm.position.z = 0.2; P.dat(t, (x) => chieuPhim(x, max(t, 7)), toi === 1 ? 1 : 0, toi); ngam(p, l, fov, w / h); inHinh(w, h); return cv.toDataURL('image/jpeg', 0.93); };
window.DAI = DAI; window.thongTin = () => ({ tam: r.info.render.triangles, geo: r.info.memory.geometries, tex: r.info.memory.textures }); window.ready = true;
