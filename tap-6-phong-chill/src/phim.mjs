/** Phim tập 6 "Phòng Sen's chill": anh Nam và trâu nằm phòng xem máy chiếu. khung(t) vẽ đúng một khung hình tại giây t. */
import * as THREE from 'three';
import { taoPhong, GIUONG } from './phong.mjs'; import { LOI, DAI, CAT, MOC } from './loi.mjs'; import * as C from './chu.mjs';
import { taoNguoi } from '/tap-4-dap-nhim/src/nguoi.mjs'; import { VAI } from '/tap-2-mac-kham/src/vai.mjs'; import { taoTrau, taoPhanChieu, ganPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs';
import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam } from '/tap-3-mat-than/src/khoi.mjs';

await napPhong();
const BD = await (await fetch('/tap-6-phong-chill/giong/bien-do.json')).json(), W = 1080, H = 1920, V3 = THREE.Vector3;
const nap = async (f) => { const i = new Image(); i.src = `/tap-6-phong-chill/phim-chieu/${f}.jpg`; await i.decode(); return i; };
const PHIM = []; for (let i = 0; i < 60; i++) PHIM.push(await nap('k' + String(i).padStart(2, '0'))); const BIA = [await nap('bia-suoi'), await nap('bia-matThan'), await nap('bia-banGioc')];
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08;
const env = taoPhanChieu(THREE, r), P = taoPhong(), { scene } = P; ganPhanChieu(P.g, env, 0.16);
const cam = new THREE.PerspectiveCamera(45, W / H, 0.05, 60), q1 = new THREE.Quaternion(), X = new V3(1, 0, 0), Y = GIUONG.y;

// ==================== DIỄN VIÊN ====================
const nam = taoNguoi(THREE, { ...VAI.nam, balo: false, chanTran: true }); ganPhanChieu(nam.group, env, 0.25); scene.add(nam.group);
const trau = taoTrau(THREE); { const da = new Set(); trau.group.traverse((o) => { const m = o.material; if (!m?.color || da.has(m)) return; da.add(m); const h = m.color.getHSL({}); if (h.l < 0.22 && h.s < 0.4 && m.roughness > 0.45) m.color.setHSL(h.h, h.s * 0.8, h.l * 1.9 + 0.05); }); } ganPhanChieu(trau.group, env, 0.25); scene.add(trau.group);
const hop = (a, b, c, m) => { const o = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m); o.castShadow = o.receiveShadow = true; return o; }, M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
const kinh = new THREE.Group(); { const m = M(0x0d0f14, { roughness: 0.15, metalness: 0.2 }); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.088, 0.03, 26), m); o.rotation.x = PI / 2; o.scale.set(1.12, 1, 0.92); o.position.set(s * 0.13, 0, 0); kinh.add(o); const c = hop(0.014, 0.018, 0.26, m); c.position.set(s * 0.232, 0.01, -0.13); kinh.add(c); } const n = hop(0.07, 0.022, 0.02, m); n.position.y = 0.03; kinh.add(n); kinh.position.set(0, 0.09, 0.325); trau.rig.headPivot.add(kinh); }
/** Hình phim phản chiếu trong kính râm của trâu. */
const soiT = new THREE.CanvasTexture(document.createElement('canvas')); soiT.image.width = 160; soiT.image.height = 90; soiT.colorSpace = THREE.SRGBColorSpace; const soiM = new THREE.MeshBasicMaterial({ map: soiT, transparent: true, opacity: 0.8 }); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(0.115, 0.066), soiM); o.position.set(s * 0.13, 0.008, 0.0165); kinh.add(o); }

// ---- xô bắp rang, điều khiển
const xo = new THREE.Group(); scene.add(xo); { const c = document.createElement('canvas'); c.width = 256; c.height = 32; const x = c.getContext('2d'); for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#fff6e8' : '#d8352c'; x.fillRect(i * 16, 0, 16, 32); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const v = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.095, 0.17, 28, 1, true), M(0xffffff, { map: t, side: THREE.DoubleSide })); v.castShadow = v.receiveShadow = true; const d = new THREE.Mesh(new THREE.CircleGeometry(0.096, 24), M(0xd8352c)); d.rotation.x = PI / 2; d.position.y = -0.084; xo.add(v, d); }
const BAP = M(0xffefc0, { flatShading: true }), HB = new THREE.IcosahedronGeometry(0.021, 0), hatBap = () => { const o = new THREE.Group(); for (let q = 0; q < 3; q++) { const m = new THREE.Mesh(HB, BAP); m.position.set(0.013 * cos(q * 2.1), 0.007 * (q % 2), 0.013 * sin(q * 2.1)); m.scale.setScalar(0.8 + 0.3 * bam(q, 4)); m.castShadow = true; o.add(m); } return o; };
for (let i = 0; i < 38; i++) { const o = hatBap(), a = i * 2.4, k = 0.105 * Math.sqrt(i / 38); o.position.set(k * cos(a), 0.085 + 0.045 * (1 - (k / 0.105) ** 2) + 0.012 * bam(i, 1), k * sin(a)); o.rotation.set(i, i * 2, 0); xo.add(o); }
const BAY = Array.from({ length: 26 }, () => { const o = hatBap(); scene.add(o); return o; }), ROI = Array.from({ length: 12 }, (_, i) => { const o = hatBap(); o.position.set(-1.5 + 0.9 * bam(i, 1), Y + 0.018, -0.75 + 1.5 * bam(i, 2)); o.rotation.set(i, i, 0); scene.add(o); return o; });
const dk = new THREE.Group(); { dk.add(hop(0.17, 0.02, 0.045, M(0x1d1f25, { roughness: 0.4 }))); const n = hop(0.016, 0.006, 0.016, M(0xe03a30)); n.position.set(0.055, 0.012, 0); dk.add(n); for (let i = 0; i < 4; i++) { const b = hop(0.012, 0.005, 0.026, M(0xb9bec8)); b.position.set(0.02 - i * 0.024, 0.012, 0); dk.add(b); } scene.add(dk); }
// ---- chăn đắp ngang bụng trâu và gấp cuối giường
const chanM = M(0x9c7d63, { side: THREE.DoubleSide }), chan = new THREE.Group(); scene.add(chan); { const nx = 30, nz = 22, g = new THREE.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5, d = sin(PI * kep(v * 1.0)) ** 0.55, h = 0.31 * d * (1 - 0.62 * ss(0.25, 1, u)); p.setXYZ(i, -1.62 + 1.0 * u, Y + 0.012 + h + 0.012 * sin(u * 19 + v * 7) * d, -0.84 + 0.86 * v); } const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } g.computeVertexNormals(); const o = new THREE.Mesh(g, chanM); o.castShadow = o.receiveShadow = true; chan.add(o); }

// ==================== DIỄN XUẤT ====================
const smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);
const kf = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t <= m[i][0]) return mix(m[i - 1][1], m[i][1], smooth((t - m[i - 1][0]) / (m[i][0] - m[i - 1][0]))); return m[m.length - 1][1]; };
const nay = (t, t0, a, w = 17, k = 4.5) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * k) * sin((t - t0) * w));
const tieng = (t, ai) => { for (const [id, t0] of LOI) if (ai.includes(id) && t >= t0 && t < t0 + BD[id].d) { const e = BD[id].e, i = (t - t0) * 30, a = Math.floor(i); return max(0.02, lerp(e[a] ?? 0, e[a + 1] ?? 0, i - a)); } return 0; };
const noi = (a, kieu = 'noi') => (a ? (kieu === 'toe' ? { mieng: 'toe', ha: 0.5 + 0.8 * a } : { mieng: 'noi', ha: 0.95 * a }) : {});
const CHO = [-1.6, 0.42]; // chỗ Nam nằm
/** Nam ngả lưng vào gối, duỗi chân, gác chéo; đầu hướng về màn chiếu. */
function nam_(t, { y = 0, ngaHon = 0, ...o } = {}) {
  nam.group.visible = true; nam.mu(false); nam.dat(() => Y + y, CHO[0], CHO[1], PI / 2); const tho = 0.012 * sin(t * 2.1), l = 0.82 + ngaHon, rung = 0.05 * sin(t * 5);
  nam.dang({ t, pelvis: [0, 0.115, 0], lean: l + tho, headPitch: -0.72 - ngaHon * 0.5, gapThem: 1, expression: 'relieved', feet: { left: [0.76, -0.02, -0.1, 1.25 + rung, 0.15], right: [0.7, 0.125, -0.03, 1.2 - rung, 0.25] }, knees: { left: [0.3, 1, -0.15], right: [0.3, 1, 0.3] },
    hands: { left: [-0.6, 0.74, -0.2], right: [0.1, 0.3, 0.3] }, elbows: { left: [0.05, 0.35, -1], right: [-0.5, -0.5, 0.8] }, ban: { left: { F: [-0.3, 0.1, 1], P: [1, 0, 0], kieu: 'xoe' }, right: { F: [1, -0.1, -0.3], P: [0, -1, 0], kieu: 'tha' } }, ...o });
}
/** Trâu ngồi ngả lưng như người, chăn đắp ngang bụng. */
function trau_(t, { y = 0, yaw = 0, pitch = 0.1, ham = 0, co = false, mi = 0.1 } = {}) {
  trau.group.visible = true; trau.group.position.set(-1.62, Y + 0.12 + y, -0.42); trau.group.quaternion.setFromAxisAngle(new V3(0, 1, 0), PI / 2).multiply(q1.setFromAxisAngle(X, -1.02)); trau.group.scale.setScalar(0.52); trau.dang({ t, mode: 'ngu', yaw, pitch }); trau.rig.neckPivot.rotation.x += 0.62;
  const b = trau.rig; for (const l of b.upperLids) l.rotation.x = mi; for (const l of b.lowerLids) l.rotation.x = 0.2; b.jawPivot.rotation.set(ham, 0, 0.5 * ham * cos(t * 9)); b.grassGroup.visible = co;
}
const xoO = (p, ng = 0) => { xo.visible = true; xo.position.set(...p); xo.rotation.set(0, 0.4, ng); };
/** Bắp rang văng: từ p, lúc t0. */
const vang = (t, t0, p, n, luc = 1, goc = 0) => { for (let i = 0; i < n; i++) { const u = t - t0 - 0.02 * (i % 5), o = BAY[(i + goc) % BAY.length]; if (u < 0 || u > 1.1) continue; const a = bam(i, 1 + goc) * 6.28, v = luc * (0.35 + 0.6 * bam(i, 2)), q = [p[0] + v * cos(a) * u, p[1] + luc * (1.5 + 1.0 * bam(i, 3)) * u - 4.9 * u * u, p[2] + v * sin(a) * u * 0.8]; if (q[1] < Y + 0.02) q[1] = Y + 0.018; o.visible = true; o.position.set(...q); o.rotation.set(u * 9 + i, u * 7, i); } };
let mayQuay = null; const quayPhim = (t, p, l, fov, { tay = 1, gan = 0.05 } = {}) => { const a = 0.005 * tay; mayQuay = { p: [p[0], p[1] + a * sin(t * 1.7), p[2] + a * sin(t * 1.3)], l: [l[0], l[1] + a * sin(t * 1.1 + 2), l[2] + a * sin(t * 0.9)], fov, gan }; };

// ==================== HÌNH TRÊN TƯỜNG ====================
const TEN = ['SUỐI LÊ-NIN', 'MẮT THẦN', 'THÁC BẢN GIỐC'], F = "'Be Vietnam Pro', sans-serif";
function menu(x, t) {
  x.fillStyle = '#14161f'; x.fillRect(0, 0, 1280, 720); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = '900 58px ' + F; x.fillText('Phim của anh Nam', 60, 64); let chon = 0; MOC.chon.forEach((m, i) => { if (t >= m) chon = i; });
  BIA.forEach((b, i) => { const s = i === chon ? 1.06 + 0.03 * Math.exp(-max(0, t - MOC.chon[i]) * 9) : 0.96, cx = 240 + i * 400, cy = 400; x.save(); x.translate(cx, cy); x.scale(s, s); x.globalAlpha = i === chon ? 1 : 0.62; x.drawImage(b, 0, 60, 400, 500, -176, -250, 352, 440); x.fillStyle = 'rgba(8,10,18,.82)'; x.fillRect(-176, 190, 352, 74); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '900 40px ' + F; x.fillText(TEN[i], 0, 229); if (i === chon) { x.lineWidth = 10; x.strokeStyle = '#fff'; x.strokeRect(-181, -255, 362, 524); } x.restore(); });
}
const chieuPhim = (x, t) => { const n = Math.floor(max(0, t - MOC.bam) * 15), i = n % 118, k = i < 60 ? i : 118 - i; x.drawImage(PHIM[min(59, k)], 0, 0, 1280, 720); const u = t - MOC.bam; if (u < 1.3) { x.globalAlpha = kep(1.3 - u); x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(640, 360, 92, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(606, 305); x.lineTo(606, 415); x.lineTo(704, 360); x.fill(); x.fillRect(80, 650, 1120 * kep(0.05 + u * 0.03), 12); x.globalAlpha = 1; } };
const tuong = (t, bat = 1, ngu = 0) => { P.dat(t, (x) => (t < MOC.bam ? menu(x, t) : chieuPhim(x, t)), bat, ngu); const c = soiT.image.getContext('2d'); if (t < MOC.bam) menuNho(c, t); else { const n = Math.floor((t - MOC.bam) * 15) % 118; c.drawImage(PHIM[min(59, n < 60 ? n : 118 - n)], 0, 0, 160, 90); } soiT.needsUpdate = true; };
const menuNho = (c) => { c.fillStyle = '#1a1d2a'; c.fillRect(0, 0, 160, 90); BIA.forEach((b, i) => c.drawImage(b, 0, 60, 400, 500, 8 + i * 50, 14, 44, 62)); };

// ==================== CÁC CẢNH ====================
const CANH = [
  [CAT.mo, (t) => { // Nam thả mình xuống giường, rồi tới trâu
    tuong(t); const a = tieng(t, ['n0', 'n1']), y = t < MOC.roi ? 0.16 * (1 - (t / MOC.roi) ** 2) : abs(nay(t, MOC.roi, 0.13)) + nay(t, MOC.trau, 0.03, 20), v = t - 0.15, bay = 1 - ss(0.1, 0.35, t), hook = t < 1.1;
    nam_(t, { y, expression: hook ? 'sung' : 'happy', headYaw: hook ? 0 : 0.1 * sin(t * 2.2), headRoll: 0.06 * sin(t * 3), ...(tieng(t, ['n0']) ? (v < 0.12 ? { mieng: 'noi', ha: 0.75 } : v < 0.42 ? { mieng: 'o', ha: 0.6 + 0.35 * a } : { mieng: 'noi', ha: 0.8 * a }) : a ? noi(a, 'toe') : { mieng: 'toe', ha: 0.6 }), hands: { left: mix([-0.6, 0.74, -0.2], [-0.02, 0.86, -0.52], max(bay, kf(t, [1.1, 0], [1.35, 1], [2.9, 1], [3.3, 0]))), right: mix([0.08, 0.34, 0.24], [-0.02, 0.86, 0.52], max(bay, kf(t, [1.1, 0], [1.35, 1], [2.9, 1], [3.3, 0]))) }, elbows: { left: [0, 0.1, -1], right: [0, 0.1, 1] }, ban: { left: { F: [-0.1, 0.9, -0.3], P: [1, 0, 0], kieu: 'xoe' }, right: { F: [-0.1, 0.9, 0.3], P: [1, 0, 0], kieu: 'xoe' } } });
    trau_(t, { y: t < MOC.trau ? 1.7 * (1 - max(0, (t - 0.1) / (MOC.trau - 0.1)) ** 2) : abs(nay(t, MOC.trau, 0.12)), yaw: 0.2 * sin(t * 1.7), ham: 0.1 }); kinh.visible = true; xoO([-1.18, Y + 0.12 + abs(nay(t, MOC.trau, 0.06)), 0.02]); vang(t, MOC.roi, [-1.18, Y + 0.25, 0.02], 11); vang(t, MOC.trau, [-1.18, Y + 0.25, 0.02], 13, 1.15, 12);
    quayPhim(t, [1.75 - 0.09 * t, 1.66, 0.12], [-2.0, 1.2, -0.06], 47); }],
  [CAT.xem, (t, u) => { // nhìn từ đầu giường: tường chiếu phim
    tuong(t); const a = tieng(t, ['n2']), bam_ = MOC.chon.concat(MOC.bam).reduce((s, m) => s + (t >= m - 0.05 ? Math.exp(-max(0, t - m) * 14) : 0), 0), ha = ss(MOC.bam + 0.3, MOC.bam + 0.7, t), T = mix([0.22, 0.78 + 0.015 * min(1, bam_), 0.36], [0.12, 0.34, 0.3], ha);
    nam_(t, { expression: 'happy', ...noi(a), headRoll: 0.05 * sin(t * 2.4), headYaw: -0.12 + 0.1 * sin(t * 1.4), hands: { left: [-0.6, 0.74, -0.2], right: T }, elbows: { left: [0.05, 0.35, -1], right: [-0.2, -0.9, 0.5] }, ban: { left: { F: [-0.3, 0.1, 1], P: [1, 0, 0], kieu: 'xoe' }, right: { F: [1, 0.12, 0], P: [0, -1, 0], kieu: 'cam', neo: [0.07, 0.02] } } });
    if (ha < 0.6) { dk.visible = true; dk.position.set(CHO[0] + T[0] + 0.07, Y + T[1] + 0.012, CHO[1] + T[2]); dk.rotation.set(0, 0, 0.12); } trau_(t, { yaw: 0.12 * sin(t * 1.3), ham: 0.05 + 0.05 * sin(t * 9) }); kinh.visible = true; xoO([-1.18, Y + 0.1, 0.02]);
    quayPhim(t, [-3.9 + 0.06 * u, 1.95, 1.15], [2.6, 1.22, -0.7], 57, { tay: 0.7 }); P.dau.visible = false; }],
  [CAT.an, (t, u) => { // trâu ăn tranh bắp rang
    tuong(t); const a = tieng(t, ['n3']), nhai = 0.1 + 0.16 * max(0, sin(t * 13)), nhin = kf(u, [0.45, 0], [0.7, 1], [2.9, 1], [3.3, 0]), an = kf(u, [0.25, 0], [0.5, 1], [0.8, 0], [1.4, 0], [1.6, 1], [1.95, 0]);
    nam_(t, { expression: nhin > 0.5 ? 'sheepish' : 'happy', ...(a ? noi(a) : { mieng: 'toe', ha: 0.5 }), headYaw: 0.62 * nhin, headRoll: 0.05 * sin(t * 4), hands: { left: mix([0.2, 0.42, -0.24], [0.12, 0.6 + 0.04 * sin(t * 12), -0.36], nhin), right: [0.12, 0.33, 0.2] }, elbows: { left: [-0.4, -0.5, -0.8], right: [-0.5, -0.5, 0.8] }, ban: { left: { F: [0.4, 0.5, -0.6], P: [0.2, -0.6, -0.6], kieu: 'xoe' }, right: { F: [1, -0.1, -0.4], P: [0, -1, 0], kieu: 'tha' } } });
    trau_(t, { yaw: 0.3 * an, pitch: 0.1 + 0.25 * an, ham: nhai, mi: 0.05 }); kinh.visible = true; xoO([-1.42, Y + 0.36 + 0.02 * an, -0.16], 0.08); vang(t, CAT.an + 0.5, [-1.5, Y + 0.6, -0.25], 9, 0.8); vang(t, CAT.an + 1.6, [-1.5, Y + 0.6, -0.25], 9, 0.8, 9);
    quayPhim(t, [0.6 - 0.05 * u, 1.42, 0.0], [-2.0, 1.06, -0.07], 52, { tay: 0.6 }); }],
  [CAT.goi, (t, u) => { // chị Linh gọi, Nam vỗ giường
    tuong(t); const a = tieng(t, ['n4']), nghe = tieng(t, ['c1']), tra = ss(14.55, 14.75, t), vo = MOC.vo.reduce((s, m) => s + (t > m - 0.12 ? Math.exp(-(((t - m) / 0.07) ** 2)) : 0), 0), dua = ss(15.75, 16.05, t);
    nam_(t, { phone: 'tai', expression: nghe ? 'ngan' : t > 16.0 ? 'happy' : 'tinhBo', ...(a ? noi(a) : { mieng: t > 16.8 ? 'toe' : 'mong', ha: 0.6 }), headYaw: -0.12 + 0.1 * sin(t * 2), headRoll: 0.07 + 0.03 * sin(t * 3), hands: { left: mix([0.1, 0.36, -0.22], [0.16, 0.2 - 0.13 * vo, -0.42], dua) }, elbows: { left: [-0.4, 0.2, -0.9] }, ban: { left: { F: [0.9, 0, -0.35], P: [0, -1, 0], kieu: 'xoe' } } });
    trau_(t, { yaw: nghe ? 0.35 : 0.1 * sin(t), ham: 0.04 + 0.07 * max(0, sin(t * 8)) }); kinh.visible = true; xoO([-1.12, Y + 0.1 + 0.02 * vo, -0.18]);
    quayPhim(t, [0.32 - 0.07 * u, 1.4, 0.72], [-2.0, 1.02, 0.24], 43, { tay: 0.6 }); }],
  [CAT.ngu, (t, u) => { // cả phòng: Nam ngủ quên, trâu vẫn xem
    tuong(t, 1, ss(0, 0.8, u)); nam_(t, { ngaHon: 0.06, expression: 'relieved', mieng: 'o', ha: 0.35 + 0.2 * sin(t * 2.1), headRoll: 0.22 + 0.03 * sin(t * 2.1), headYaw: 0.18, hands: { left: [0.12, 0.33, -0.12], right: [0.1, 0.33, 0.14] }, elbows: { left: [-0.4, 0.1, -0.9], right: [-0.4, 0.1, 0.9] }, ban: { left: { F: [0.4, 0, 0.8], P: [0, -1, 0], kieu: 'tha' }, right: { F: [0.4, 0, -0.8], P: [0, -1, 0], kieu: 'tha' } } });
    trau_(t, { yaw: 0.1 * sin(t * 0.9), ham: 0.05 + 0.08 * max(0, sin(t * 7)) }); kinh.visible = true; xoO([-1.3, Y + 0.3, -0.3], 0.05); quayPhim(t, [2.1 - 0.05 * u, 1.95, 1.75 - 0.03 * u], [-1.6, 1.02, -0.27], 57, { tay: 0.5 }); }],
];
const catCanh = (t) => { let i = CANH.length - 1; while (i > 0 && t < CANH[i][0] - 1e-6) i--; return CANH[i]; };
const veCanh = (t, asp) => { for (const o of [...BAY, dk, xo, kinh]) o.visible = false; P.dau.visible = true; const [a, f] = catCanh(t); f(t, t - a); const { p, l, fov, gan } = mayQuay; cam.aspect = asp; cam.fov = fov; cam.near = gan; cam.position.set(...p); cam.lookAt(...l); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); r.render(scene, cam); };

// ==================== CHỮ ====================
function chu(x, t) {
  if (t < CAT.xem) C.moDau(x, t, CAT.xem - t); if (t >= CAT.goi && t < 14.7) C.nhanNho(x, "Sen's Homestay đang gọi…", { co: 54, y: 260, u: t - CAT.goi - 0.05 });
  if (t >= CAT.ngu) { const h = nam.tamMat().clone().project(cam); if (t < MOC.nhan + 0.2) C.ngay(x, t - CAT.ngu, (h.x * 0.5 + 0.5) * W, (0.5 - h.y * 0.5) * H); C.ketSen(x, t - MOC.ket); C.moiNhan(x, t - MOC.nhan); }
  LOI.forEach(([id, t0, s], i) => { if (id === 'c2') return; const d = BD[id].d, het = min(t0 + d + 0.2, (LOI[i + 1]?.[1] ?? 99) - 0.02, Object.values(CAT).find((q) => q > t0 + d - 0.05) ?? 99); if (t < t0 || t > het) return; if (id === 'n0') return C.phuDeTo(x, s, { u: t - t0, ra: het - t, mau: '#fff' }); C.phuDe(x, s, { u: t - t0, ra: het - t, mau: id[0] === 'n' ? '#fff' : '#ffd3dc', co: 76, y: 1424 }); });
}
const cv = document.createElement('canvas'), k2 = cv.getContext('2d');
window.khung = (t, w = W, h = H, chat = 0.93) => { if (r.domElement.width !== w) r.setSize(w, h, false); cv.width = w; cv.height = h; veCanh(t, w / h); k2.drawImage(r.domElement, 0, 0, w, h); k2.save(); k2.scale(w / W, h / H); chu(k2, t); C.watermark(k2); k2.restore(); return cv.toDataURL('image/jpeg', chat); };
window.DAI = DAI; window.thongTin = () => ({ tam: r.info.render.triangles, geo: r.info.memory.geometries, tex: r.info.memory.textures }); window.ready = true;
