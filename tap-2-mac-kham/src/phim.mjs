/** Phim tập 2 "Quả mắc kham" (V5): khung(t) vẽ đúng một khung hình tại giây t. */
import { THREE, taoMay, taoXua, taoSan, taoPhanChieu, ganPhanChieu } from './canh.mjs';
import { taoNguoi } from './nguoi.mjs'; import { VAI } from './vai.mjs'; import { taoDaoCu } from './dao-cu.mjs';
import { LOI, DAI, DOI } from './loi.mjs'; import { taoBaNoi } from './ba-noi.mjs';
import * as C from './chu.mjs';
import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam } from '/tap-3-mat-than/src/khoi.mjs';

await napPhong();
const BD = await (await fetch('/tap-2-mac-kham/giong/bien-do.json')).json();
const W = 1080, H = 1920;
let r = taoMay(undefined, W, H); const env = taoPhanChieu(THREE, r), X = await taoXua(r), S = await taoSan(r, env), dc = taoDaoCu(THREE), NOI = taoBaNoi();
const cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 260);

// ==================== NGƯỜI ====================
const N = {}; const dungNg = (k, v, sc) => { const n = taoNguoi(THREE, v); n.dat(() => 0, 0, 0, 0); ganPhanChieu(n.group, env); sc.add(n.group); n.canh = sc; return (N[k] = n); };
const mam = dungNg('mam', VAI.mam, X.scene), baX = dungNg('baX', VAI.ba, X.scene), nam = dungNg('nam', VAI.nam, S.scene), ba = dungNg('ba', VAI.ba, S.scene);
const khach = ['k1', 'k2', 'k3', 'k4'].map((k) => dungNg(k, VAI[k], X.scene)), trau = S.trau, vit = dc.vit(); X.scene.add(vit.root ?? vit.group);
{ const da = new Set(); trau.group.traverse((o) => { const m = o.material; if (!m?.color || da.has(m)) return; da.add(m); const h = m.color.getHSL({}); if (h.l < 0.22 && h.s < 0.4 && m.roughness > 0.45) { m.color.setHSL(h.h, h.s * 0.8, h.l * 1.7 + 0.03); } }); }

// ==================== ĐẠO CỤ ====================
const DC = {}, moi = (ten, o, cha) => { o.visible = false; cha.add(o); return (DC[ten] = o); };
/** Bọc chum để xoay quanh bụng chum. */
const boc = (o, y = 0.2) => { const g = new THREE.Group(); o.position.y = -y; g.add(o); return g; };
moi('chumMam', boc(dc.chum('MẮM')), mam.than); moi('chumNuoc', boc(dc.chum(null, { trong: dc.mat.nuoc })), mam.than); moi('gaoMam', dc.gao(), mam.than); moi('gaoBa', dc.gao(), baX.than);
moi('quaMam', dc.qua(), mam.than); moi('quaMamCan', dc.qua(true), mam.than); moi('quaBa', dc.qua(), ba.than); moi('quaNam', dc.qua(), nam.than); moi('quaNamCan', dc.qua(true), nam.than); moi('binh', dc.binh(), nam.than);
moi('roBa', dc.ro(), baX.than); khach.forEach((k, i) => { moi(`qk${i}`, dc.qua(), k.than); moi(`qkc${i}`, dc.qua(true), k.than); moi(`gk${i}`, dc.gao(), k.than); });
moi('chumDat', boc(dc.chum('MẮM', { trong: new THREE.MeshBasicMaterial({ color: 0x120a06 }) })), X.scene); moi('chumDat2', dc.chum('MẮM'), X.scene); moi('chumTien', dc.chum('NƯỚC|TIÊN', { nen: '#1f6fa8', mau: '#ffffff', trong: dc.mat.nuoc }), X.scene); moi('chumTien2', dc.chum('NƯỚC|TIÊN', { nen: '#1f6fa8', mau: '#ffffff', trong: dc.mat.nuoc }), X.scene);
moi('gheChum', dc.ghe(0.36), X.scene); moi('dong', dc.dong(), X.scene); moi('vung', dc.vung(), X.scene); moi('giotNuoc', dc.giot(46, dc.mat.nuoc, 0.022), X.scene); moi('giotMam', dc.giot(34, dc.mat.mamMau, 0.011), X.scene); moi('giotQua', dc.giot(16, dc.M(0xc9d86a, { roughness: 0.3 }), 0.008), X.scene); moi('bui', dc.giot(22, dc.M(0xe2c49a, { transparent: true, opacity: 0.55 }), 0.05), X.scene);
moi('dongXanh', dc.dong(dc.mat.nuoc), S.scene); moi('gheBa', dc.ghe(0.34), S.scene); moi('gheNam', dc.ghe(0.34), S.scene); moi('roSan', dc.ro(60), S.scene); moi('co', new THREE.Group(), S.scene); moi('chaiRong', new THREE.Group(), S.scene); moi('nuocMieng', dc.giot(20, dc.mat.nuoc, 0.013), S.scene);
/** Vỏ chai lăn lóc quanh chân ghế: [x, z, xoay, nằm hay đứng]. */
const CHAI = [[-0.42, 3.12, 0.5, 1], [-0.16, 3.42, 1.9, 1], [0.62, 3.2, 2.7, 1], [0.36, 3.5, -0.4, 1], [0.86, 2.82, 0.2, 0], [-0.55, 2.72, 0, 0], [0.12, 3.24, 1.2, 1], [-0.66, 3.4, 2.4, 1], [0.8, 3.52, 1.0, 1], [-0.3, 2.9, 2.2, 1]].map(([x, z, a, nam_]) => { const c = dc.chai(); c.position.set(x, nam_ ? 0.036 : 0.125, z); c.rotation.set(nam_ ? PI / 2 : 0, 0, nam_ ? a : 0); DC.chaiRong.add(c); return c; });
// bụng no nước của Nam: áo phông căng tròn, hở một khoanh da có rốn
const BUNG = new THREE.Group(); { const cau = (rr, p, m, k) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 20), m); o.scale.set(...rr); o.position.set(...p); o.castShadow = o.receiveShadow = true; BUNG.add(o); return o; }; cau([0.148, 0.142, 0.158], [0, 0.018, 0], dc.M(0xf3f1ea, { roughness: 0.85 })); cau([0.142, 0.13, 0.152], [0.004, -0.028, 0], dc.M(0xeab78f, { roughness: 0.7 })); cau([0.006, 0.011, 0.008], [0.1405, -0.062, 0], dc.M(0x8d5238)); nam.rig.parts.torsoPivot.add(BUNG); }
/** k = 0 bụng thường, 1 căng tròn. */
const bung = (k, t = 0) => { BUNG.visible = k > 0.02; const s = lerp(0.62, 1.12, k), g = 1 + 0.018 * sin(t * 15) * k; BUNG.scale.set(s * g, s * (2 - g), s * g); BUNG.position.set(lerp(-0.01, 0.052, k), 0.128, 0); BUNG.rotation.z = -0.08; };
for (let i = 0; i < 12; i++) dc.them(DC.co, new THREE.BoxGeometry(0.012, 0.16 + 0.1 * bam(i), 0.012), dc.M(i % 2 ? 0x8fae3e : 0xa9b84c), [(bam(i, 1) - 0.5) * 0.14, 0, (bam(i, 2) - 0.5) * 0.12], [bam(i, 3) * 3, 0, bam(i, 4) * 3]);
for (const o of Object.values(DC)) ganPhanChieu(o, env);

// ==================== ĐỒ NGHỀ DIỄN ====================
const smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);
/** Nội suy mềm qua các mốc [giây, giá trị]. */
const kf = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t <= m[i][0]) return mix(m[i - 1][1], m[i][1], smooth((t - m[i - 1][0]) / (m[i][0] - m[i - 1][0]))); return m[m.length - 1][1]; };
const nay = (t, t0, a = 1, w = 26, k = 7) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * k) * sin((t - t0) * w)), rung = (t, a, w = 50) => a * (sin(t * w) + 0.5 * sin(t * w * 1.7 + 1));
/** Độ lệch giữa giây truyền vào cảnh và giây của phim: 0 ở đoạn đầu, DOI ở phần chuyện V4. */
let LECH = 0;
const tieng = (t, ai) => { t += LECH; for (const [id, t0] of LOI) if (ai.includes(id) && t >= t0 && t < t0 + BD[id].d) { const e = BD[id].e, i = (t - t0) * 30, a = Math.floor(i), k = i - a; return max(0.02, lerp(e[a] ?? 0, e[a + 1] ?? 0, k)); } return 0; };
/** Miệng khi đang nói; cuoi: vẫn giữ miệng cười toe, chỉ há thêm. */
const noi = (t, ids, cuoi = false) => { const a = tieng(t, ids); if (!a) return {}; return cuoi ? { mieng: 'toe', ha: 0.55 + 0.75 * a } : { mieng: 'noi', ha: 0.95 * a }; };
const nhai = (t) => ({ mieng: 'noi', ha: 0.1 + 0.28 * abs(sin(t * 11)) });
const g0 = () => 0, trucX = new THREE.Vector3(1, 0, 0), trucY = new THREE.Vector3(0, 1, 0), trucZ = new THREE.Vector3(0, 0, 1), q1 = new THREE.Quaternion();
const hien = (ten, p, ...xoay) => { const o = DC[ten]; o.visible = true; if (p) o.position.set(...p); o.quaternion.identity(); for (const [tr, a] of xoay) o.quaternion.premultiply(q1.setFromAxisAngle(tr, a)); return o; };
const dangSau = (n, spec, f) => { n.dung(spec); n.dung({ ...spec, ...f(n.mieng()) }); };
const OM = (s) => ({ F: [0.25, 0.1, -s], P: [-1, 0, -s * 0.2], kieu: 'xoe' });
const HAIBEN = (s) => ({ F: [0.8, 0.55, 0], P: [0, 0, -s], kieu: 'xoe' });
const CAN = { F: [0, 1, 0], P: [-1, 0, 0], kieu: 'nam', neo: [0.07, 0.024] }, NHON = { F: [-0.1, 0.42, -0.9], P: [-0.95, -0.3, 0], kieu: 'cam' };
/** Ngồi ghế cao h. */
const ngoiGhe = (h, o) => ({ pelvis: [0, h + 0.085, 0], lean: -0.05, gapThem: 1, feet: { left: [0.4, 0, -0.13, 0, 0.18], right: [0.44, 0, 0.13, 0, 0.18] }, knees: { left: [0.5, 1, -0.1], right: [0.5, 1, 0.1] }, hands: { left: [0.34, h + 0.2, -0.13], right: [0.34, h + 0.2, 0.13] }, ban: { left: { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' }, right: { F: [1, -0.2, -0.1], P: [0, -1, 0], kieu: 'tha' } }, ...o });
/** Kê gáo lên môi: u = 0 dưới ngực, 1 chạm môi; ng nghiêng khi uống. */
const gaoLenMoi = (ten, m, u, ng = 0.75) => { const p = mix([0.3, m[1] - 0.24, 0.06], [m[0] + 0.082, m[1] + 0.012, 0], u); hien(ten, p, [trucY, PI / 2], [trucZ, ng * ss(0.75, 1, u)]); DC[ten].userData.nuoc.visible = true; return { hands: { right: [p[0], p[1] + 0.01, p[2] + 0.25] }, elbows: { right: [-0.3, -0.8, 0.5] }, ban: { right: CAN } }; };
/** Đưa quả lên miệng. */
const quaLenMoi = (ten, m, u, z = 0) => { const p = mix([0.34, m[1] - 0.3, 0.12], [m[0] + 0.03, m[1] + 0.002, z], u); hien(ten, p, [trucZ, 0.4]).scale.setScalar(1.2); return { hands: { right: [p[0] + 0.022, p[1] - 0.034, p[2] + 0.058] }, elbows: { right: [-0.1, -0.8, 0.6] }, ban: { right: NHON } }; };
const trauNet = ({ mi = -0.1, duoi = 0.26, may = 0, ham = null, co = true, rotCo = 0 } = {}) => { const b = trau.rig; for (const l of b.upperLids) l.rotation.x = mi; for (const l of b.lowerLids) l.rotation.x = duoi; b.eyebrows.forEach((e, i) => { const s = e.side ?? (e.pivot.position.x < 0 ? -1 : 1); e.pivot.rotation.z = s * may; e.pivot.position.y = e.baseY - abs(may) * 0.02; }); if (ham !== null) b.jawPivot.rotation.set(ham, 0, 0); b.grassGroup.visible = co; };
let mayQuay = null;
const quayPhim = (t, p, l, fov = 34, { tay = 1, rg = 0 } = {}) => { const a = 0.006 * tay; mayQuay = { p: [p[0] + a * sin(t * 1.9) + rung(t, rg), p[1] + a * sin(t * 2.3 + 1) + rung(t + 9, rg, 61), p[2]], l: [l[0] + a * sin(t * 1.3 + 2) + rung(t + 3, rg, 47) * 0.6, l[1] + a * sin(t * 1.7), l[2]], fov }; };
const xua = (t, mode, tam, rr, o = {}) => { X.w.setState({ t, mode, treeSunbeams: 0, sunSparkles: 0, pluckFruitVisible: false, ...o }); X.bong(tam, rr); return X.scene; };
/** Chỗ ngồi trong sân: bà trái, Nam phải, trâu thò đầu ở giữa. */
const san = (t, { trauYaw = 0, mode = 'nhai', pitch = 0, net = null } = {}) => {
  if (trau.group.parent !== S.scene) S.scene.add(trau.group, nam.group);
  ba.dat(g0, -0.44, 2.35, 0.42); nam.dat(g0, 0.46, 2.4, -0.5); hien('gheBa', [-0.44, 0, 2.33], [trucY, 0.42]); hien('gheNam', [0.46, 0, 2.38], [trucY, -0.5]); hien('roSan', [-0.98, 0, 2.75]);
  trau.group.position.set(0.02, 0, -0.1); trau.group.rotation.y = 0; trau.dang({ t, mode, yaw: trauYaw, pitch }); if (net) trauNet(net); else trau.rig.grassGroup.visible = true;
  S.key.intensity = 38; S.am.intensity = 5; S.key.position.set(1.0, 3.3, 5.4); S.key.target.position.set(0, 0.9, 2); S.am.position.set(-0.2, 1.5, 3.6); S.trang.target.position.set(0, 0, 2); return S.scene;
};
const NGOI_NAM = (t, o) => ngoiGhe(0.34, { t, lean: -0.24, headYaw: 0.28, eyeLookZ: -0.004, ...o }), NGOI_BA = (t, o) => ngoiGhe(0.4, { t, lean: -0.04, headYaw: 0.1, ...o });

// ==================== CÁC CẢNH ====================
// mỗi cảnh: [bắt đầu, kết thúc, hàm(t, u)] với u là giây tính từ đầu cảnh; hàm trả về cảnh cần vẽ
/** Nam ngồi ghế, uong = 1 đang ngửa cổ tu bình, 0 đã hạ bình xuống. w: nhịp nuốt, liền mạch giữa khung cuối và khung đầu phim. */
const namTu = (t, w, uong, no, o = {}) => {
  nam.dat(g0, 0.12, 2.6, kf(uong, [0, 0.02], [1, 0.62])); hien('gheNam', [0.12, 0, 2.58], [trucY, 0.1]); const nuot = max(0, sin(w * 13)) * uong; bung(no, t);
  dangSau(nam, ngoiGhe(0.34, { t, lean: lerp(0.0, 0.1, uong) + 0.012 * sin(w * 13) * uong, headPitch: lerp(0, 0.24, uong) + 0.03 * nuot, headYaw: 0, ...(uong > 0.75 ? { expression: 'smiling', mieng: 'noi', ha: 0.32 } : {}), ...(uong > 0.75 ? {} : o), feet: { left: [0.34, 0, -0.24, 0, 0.5], right: [0.38, 0, 0.24, 0, 0.5] }, knees: { left: [0.5, 1, -0.5], right: [0.5, 1, 0.5] } }), (m) => {
    const ng = lerp(0.25, 1.95, uong), dir = [-sin(ng), cos(ng), 0], moi_ = [m[0] + 0.012, m[1] + 0.004 * nuot, 0], cc = mix([0.36, m[1] - 0.44, -0.3], [moi_[0] - dir[0] * 0.112, moi_[1] - dir[1] * 0.112, 0], uong); hien('binh', cc, [trucZ, ng]);
    const vo = 0.5 + 0.5 * sin(t * 15); return { hands: { left: [cc[0], cc[1], cc[2] - 0.036], right: mix([0.245 + 0.012 * vo, 0.6, 0.13], [0.21, 0.56, 0.15], uong) }, elbows: { left: [-0.2, -0.85, -0.6], right: [-0.4, -0.5, 0.8] }, ban: { left: { F: [0.9, 0.2, 0.3], P: [0, 0, 1], kieu: 'cam', neo: [0.066, 0.03] }, right: { F: [0.25, 0.25, -0.9], P: [-1, 0, -0.2], kieu: 'xoe' }, ...(o.banPhai && uong < 0.75 ? { right: o.banPhai } : {}) } }; });
  if (uong > 0.75) { const p = nam.group.localToWorld(new THREE.Vector3(0, 0, 0)), mg = nam.dau.localToWorld(new THREE.Vector3(0.136, -0.12, 0)); DC.nuocMieng.userData.bay((((w * 1.7) % 0.42) + 0.42) % 0.42, [mg.x, mg.y, mg.z], { luc: 0.4, dai: 0.42, cao: 0.35 }); }
};
/** Góc máy của cảnh tu nước: z = 0 cận mặt và bụng, 1 lùi ra thấy vỏ chai. */
const mayTu = (t, z, rg = 0) => quayPhim(t, mix([0.24, 1.12, 4.95], [0.2, 1.42, 6.35], z), mix([0.13, 1.135, 2.65], [0.12, 0.98, 2.75], z), 32, { tay: 0.5, rg });
const sanTu = (t, o) => { const sc = san(t, o); nam.group.visible = true; ba.group.visible = DC.gheBa.visible = false; DC.roSan.visible = false; DC.chaiRong.visible = true; trau.group.position.set(-0.62, 0, 0.1); S.key.intensity = 34; S.key.target.position.set(0.1, 0.8, 2.6); return sc; };
/** Nam uống thử ở một nơi: u giây riêng, id câu thoại; trâu uống cạnh bên rồi lắc đầu. */
const thuNuoc = (ten, id, no, { x = 0.4, z = 0.3, tx = -0.62, tz = -1.5, may = [[0.02, 1.3, 4.7], [-0.02, 1.68, 0]], fov = 40, nua = 0.26, mat = 'dang', ty = -0.5 } = {}) => (t, u) => {
  const N0 = NOI[ten], h = N0.scene; if (trau.group.parent !== h) h.add(trau.group, nam.group); N0.chay(t); nam.group.visible = true; const uong = kf(u, [nua - 0.06, 1], [nua + 0.1, 0]), lac = ss(nua, nua + 0.12, u);
  trau.group.position.set(tx, max(ty, N0.dat(tx, tz)), tz); N0.vong?.(tx + 0.3, tz + 0.9, 1); trau.group.rotation.y = 0.22; trau.dang({ t, mode: 'nhin', pitch: lerp(1.15, 0.02, ss(0.06, 0.26, u)), yaw: 0.62 * sin((u - nua) * 21) * lac }); trauNet({ mi: lac > 0.5 ? -0.05 : 0.2, duoi: 0.3, may: 0.28 * lac, ham: 0.05 + 0.12 * lac, co: false });
  nam.dat(N0.dat, x, z, kf(uong, [0, -0.12], [1, 0.8])); bung(no, t);
  dangSau(nam, { t, chop: 0, expression: uong > 0.6 ? 'smiling' : mat, pelvis: [0, 0.892 + min(0, N0.dat(x, z + 0.03)), 0], lean: lerp(0.06, 0.12, uong), headPitch: lerp(-0.02, 0.24, uong), headRoll: 0.09 * sin((u - nua) * 20) * (1 - uong), headYaw: 0.16 * sin((u - nua) * 20) * (1 - uong), ...(uong > 0.6 ? { mieng: 'noi', ha: 0.32 } : tieng(t, [id]) > 0.03 ? noi(t, [id]) : { mieng: 'luoi', ha: 0.8 }) }, (m) => {
    const ng = lerp(0.2, 1.95, uong), dir = [-sin(ng), cos(ng), 0], cc = mix([0.3, m[1] - 0.42, -0.28], [m[0] + 0.012 - dir[0] * 0.112, m[1] - dir[1] * 0.112, 0], uong); hien('binh', cc, [trucZ, ng]);
    return { hands: { left: [cc[0], cc[1], cc[2] - 0.036], right: mix([0.3, m[1] - 0.24 + 0.03 * sin(t * 24), 0.3 + 0.06 * sin(t * 24)], [0.17, 1.0, 0.2], uong) }, elbows: { left: [-0.2, -0.85, -0.6], right: [-0.3, -0.7, 0.7] }, ban: { left: { F: [0.9, 0.2, 0.3], P: [0, 0, 1], kieu: 'cam', neo: [0.066, 0.03] }, right: uong > 0.5 ? { F: [0.25, 0.25, -0.9], P: [-1, 0, -0.2], kieu: 'xoe' } : { F: [0.2, 0.95, 0], P: [1, 0, 0], kieu: 'xoe' } } }; });
  quayPhim(t, [may[0][0], may[0][1], may[0][2] - 0.25 * u], may[1], fov, { tay: 1, rg: abs(nay(u, nua + 0.12, 0.012)) }); return h;
};
/** Bà ngồi cận, dùng cho đoạn ngâm ca dao và giơ quả. */
const baCan = (t, z, o) => { ba.group.visible = true; ba.dat(g0, -0.44, 2.35, 0.1); hien('gheBa', [-0.44, 0, 2.33], [trucY, 0.1]); ba.dung(NGOI_BA(t, o)); S.key.intensity = 27; quayPhim(t, [-0.4, 1.34, z], [-0.46, 1.09, 2.6], 36); };
const nhip = (t) => sin((t - 6.0) * PI * 2 * 0.98);
/** Đoạn đầu của V5, tính theo giây của phim. */
const CANH_DAU = [
  [0, 3.3, (t) => { // Nam tu nước no căng bụng: nhạt toẹt!
    const sc = sanTu(t, { trauYaw: kf(t, [0.5, 0.3], [0.8, 0.45]), mode: 'nhin', net: { mi: -0.2, duoi: 0.3, may: 0.12, ham: 0.03 } }), uong = kf(t, [0.36, 1], [0.54, 0]), xong = t > 3.0;
    namTu(t, t, uong, 1, { expression: t < 1.55 ? 'focused' : xong ? 'chat' : 'dang', headYaw: t < 1.55 ? 0.1 * sin(t * 9) : 0.2 * sin((t - 1.55) * 7.5), headRoll: 0.07 * sin(t * 6), headPitch: t < 1.55 ? 0.05 : -0.04, lean: 0.02 + 0.03 * sin(t * 8), ...(xong ? { mieng: 'luoi', ha: 1 } : noi(t, ['n4', 'n5'])) });
    mayTu(t, kf(t, [0.4, 0], [0.8, 1], [3.3, 0.8]), t < 0.4 ? 0.002 : 0); return sc;
  }],
  [3.3, 4.12, thuNuoc('banGioc', 'n6', 0.55, { x: 0.46, z: 0.5, tx: -0.86, tz: -1.7, ty: -0.74, may: [[0.02, 1.9, 4.7], [0.02, 1.9, 0]], fov: 44 })],
  [4.12, 4.94, thuNuoc('suoi', 'n7', 0.78, { x: 0.49, z: 0.8, tx: -0.92, tz: -1.7, ty: -0.74, may: [[0.02, 2.3, 5.1], [0.02, 1.953, 0]], fov: 46, mat: 'focused' })],
  [4.94, 5.95, thuNuoc('matThan', 'n8', 1, { mat: 'buon' })],
  [5.95, 7.98, (t) => { // bà ngâm nga, cả trâu cũng đung đưa
    const sc = san(t, { trauYaw: -0.25 + 0.22 * nhip(t), mode: 'nhai' }); nam.group.visible = true; nam.dung(NGOI_NAM(t, { expression: 'ngan' })); bung(0.9);
    baCan(t, 3.72 - 0.05 * (t - 5.95), { expression: 'relieved', headRoll: 0.15 * nhip(t), roll: 0.05 * nhip(t), headPitch: 0.06, ...noi(t, ['b10']), hands: { left: [0.32, 0.62 + 0.05 * max(0, nhip(t)), -0.13], right: [0.36, 0.98 + 0.03 * nhip(t), 0.16 + 0.07 * nhip(t)] }, elbows: { right: [-0.3, -0.9, 0.35] }, ban: { left: { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' }, right: { F: [0.5, 0.8, 0], P: [0.2, 0.4, -0.8], kieu: 'xoe' } } }); return sc;
  }],
  [7.98, 10.36, (t) => { // toàn cảnh: ai lên đến đó cũng không muốn về
    const sc = san(t, { trauYaw: 0.4 * nhip(t), mode: 'nhai' }); for (const n of [nam, ba]) n.group.visible = true; bung(0.9, t); const chan_ = ss(9.0, 9.3, t);
    ba.dung(NGOI_BA(t, { expression: 'relieved', headRoll: 0.15 * nhip(t), roll: 0.06 * nhip(t), headYaw: -0.12, ...noi(t, ['b11']), hands: { left: [0.32, 0.62, -0.13], right: [0.36, 0.95, 0.16 + 0.08 * nhip(t)] }, ban: { left: { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' }, right: { F: [0.5, 0.8, 0], P: [0.2, 0.4, -0.8], kieu: 'xoe' } } }));
    nam.dung(NGOI_NAM(t, { expression: chan_ > 0.5 ? 'liec' : 'ngan', eyeLookZ: chan_ > 0.5 ? -0.02 : 0, lean: lerp(-0.2, 0.02, chan_), headYaw: lerp(0.4, 0.1, chan_), headRoll: -0.06 * chan_, hands: { left: [0.26, 0.6, -0.12], right: [0.26, 0.6 + 0.015 * sin(t * 14), 0.12] }, ban: { left: { F: [0.25, 0.25, 0.9], P: [-1, 0, 0.2], kieu: 'xoe' }, right: { F: [0.25, 0.25, -0.9], P: [-1, 0, -0.2], kieu: 'xoe' } } }));
    quayPhim(t, [0.02, 1.42, 6.25 - 0.1 * (t - 7.98)], [0.0, 1.14, 2], 32); return sc;
  }],
  [10.36, 11.95, (t) => { // Nam bắt bẻ: trong thôi, ngọt đâu!
    const sc = san(t, { trauYaw: 0.3, pitch: t > 11.0 ? 0.35 * max(0, sin((t - 11.0) * 11)) : 0, mode: 'nhin', net: { mi: -0.24, duoi: 0.34, may: 0.1, ham: 0.03 } }); nam.group.visible = ba.group.visible = true; bung(0.9, t); ba.dung(NGOI_BA(t, { expression: 'tinhBo', headYaw: -0.25 }));
    const chi = kf(t, [10.4, 0], [10.6, 1]), v = 0.05 * sin(t * 17) * chi; nam.dung(NGOI_NAM(t, { expression: 'surprised', lean: -0.24, headYaw: 0.24, headPitch: 0.04, headRoll: 0.09 * sin(t * 6), ...noi(t, ['n9']), hands: { left: [0.27, 0.62, -0.1], right: mix([0.34, 0.6, 0.16], [0.36, 1.12 + v, 0.22], chi) }, elbows: { right: [-0.2, -0.9, 0.4] }, ban: { left: { F: [0.25, 0.25, 0.9], P: [-1, 0, 0.2], kieu: 'xoe' }, right: { F: [0.3, 0.95, 0], P: [0.1, 0, -1], kieu: 'tro' } } }));
    quayPhim(t, [0.12, 1.36, 5.1 - 0.12 * (t - 10.36)], [0.24, 1.12, 2.2], 31); return sc;
  }],
  [11.95, 13.78, (t) => { // tại cháu chưa ăn quả này
    const sc = san(t, { trauYaw: -0.4, mode: 'nhin' }); nam.group.visible = true; nam.dung(NGOI_NAM(t, { expression: 'surprised' })); bung(0.9); const k = kf(t, [12.3, 0], [12.75, 1]), T = mix([0.3, 0.66, 0.2], [0.42, 1.0, 0.17], k);
    baCan(t, lerp(3.75, 3.5, kf(t, [11.95, 0], [13.2, 1])), { expression: t < 12.35 ? 'liec' : 'tinhBo', headYaw: -0.02, headPitch: 0.03 * sin(t * 5), ...noi(t, ['b12']), hands: { right: T, left: [0.32, 0.62, -0.13] }, elbows: { right: [-0.3, -0.9, 0.35] }, ban: { right: { F: [0.62, 0.3, -0.5], P: [0, 1, 0], kieu: 'moi' }, left: { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' } } });
    hien('quaBa', [T[0] + 0.012, T[1] + 0.058, T[2] - 0.008], [trucY, (t - 11.95) * 1.6], [trucZ, 0.3]); DC.quaBa.scale.setScalar(1.5); return sc;
  }],
  [13.78, 16.1, (t, u) => { // cả Nam lẫn trâu chúi vào nhìn quả
    const chui = kf(u, [0.1, 0], [0.55, 1]), sc = san(t, { trauYaw: lerp(0, -0.5, chui), pitch: 0.42 * chui, mode: 'nhin', net: { mi: -0.42, duoi: 0.45, may: 0, ham: kf(u, [1.4, 0.03], [1.7, 0.3]) } }); for (const n of [nam, ba]) n.group.visible = true; bung(0.9, t);
    ba.dat(g0, -0.44, 2.35, 0.55); hien('gheBa', [-0.44, 0, 2.33], [trucY, 0.55]); const T = [0.44, 1.06 + 0.012 * sin(t * 6), 0.02];
    ba.dung(NGOI_BA(t, { expression: u > 1.2 ? 'smiling' : 'tinhBo', lean: -0.12, headYaw: 0.0, headPitch: 0.04 * sin(t * 6), headRoll: 0.05 * sin(t * 4), ...noi(t, ['b13']), hands: { right: T, left: [0.32, 0.62, -0.13] }, elbows: { right: [-0.3, -0.9, 0.35] }, ban: { right: { F: [0.62, 0.3, -0.5], P: [0, 1, 0], kieu: 'moi' }, left: { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' } } })); hien('quaBa', [T[0] + 0.012, T[1] + 0.058, T[2] - 0.008], [trucY, t * 1.6], [trucZ, 0.3]); DC.quaBa.scale.setScalar(1.7);
    nam.dung(NGOI_NAM(t, { expression: u > 0.5 ? 'ngan' : 'surprised', lean: lerp(-0.2, -0.5, chui), headYaw: lerp(0.3, 0.42, chui), headPitch: lerp(0, 0.16, chui), mieng: u > 1.3 ? 'noi' : undefined, ha: u > 1.3 ? kf(u, [1.3, 0.1], [1.6, 0.9]) : 1, hands: { left: [0.42, 0.6, -0.13], right: [0.42, 0.6, 0.15] } }));
    quayPhim(t, [0.0, 1.4, 5.6 - 0.22 * u], [-0.02, 1.0, 2.1], 31, { tay: 0.6 }); return sc;
  }],
];
/** Phần chuyện giữ từ V4, tính theo giây gốc; giây của phim = giây gốc + DOI. */
const CANH = [
  [7.6, 8.35, (t, u) => { // với tay hái quả
    const sc = xua(t, 'tree', [0.42, 0, 0.34]); mam.group.visible = true; mam.dat(g0, 0.42, 0.34, 0.25); const T = kf(u, [0, [0.12, 1.5, 0.28]], [0.22, [0.13, 1.96, 0.2]], [0.36, [0.13, 1.94, 0.2]], [0.7, [0.32, 1.46, 0.12]]), len = kf(u, [0, 0], [0.2, 0.05], [0.4, 0.05], [0.6, 0]);
    mam.dung({ t, expression: 'smiling', pelvis: [0, 0.892 + len, 0], headPitch: kf(u, [0, 0.35], [0.35, 0.3], [0.7, 0]), headYaw: -0.1, feet: { left: [-0.02, len, -0.11, -0.5 * len * 10, 0.16], right: [0.05, len, 0.11, -0.5 * len * 10, 0.16] }, hands: { right: T, left: [0.0, 1.0, -0.26] }, elbows: { right: [-0.1, -0.6, 0.8], left: [-0.6, 0, -0.9] }, ban: { right: { F: [0.2, 0.95, 0], P: [0.9, -0.2, 0], kieu: 'cam' }, left: 'nam' } });
    hien('quaMam', [T[0] + 0.02, T[1] + 0.045, T[2]]); DC.quaMam.visible = u > 0.24; hien('chumDat2', [1.05, 0, 0.05], [trucY, -0.2]);
    quayPhim(t, [0.95, 1.12, 3.15], [0.45, 1.38, 0.3], 38, { tay: 2 }); return sc;
  }],
  [8.35, 13.1, (t) => { // cắn, gật gù, chua, chát, đắng
    const sc = xua(t, 'tree', [0.42, 0, 0.34], 1.6); mam.group.visible = true; mam.dat(g0, 0.42, 0.34, 0.2); const can = 8.6, E = t < 9.68 ? 'smiling' : t < 10.95 ? 'chua' : t < 12.05 ? 'chat' : 'dang', rg = t < 9.68 ? 0 : t < 12 ? 0.012 : 0.02;
    const u = kf(t, [8.35, 0.35], [8.56, 1], [8.85, 1], [9.15, 0.15]), gat = t > 8.8 && t < 9.6 ? abs(sin((t - 8.8) * 8)) * 0.16 : 0;
    const nd = E === 'smiling' ? (t > 8.62 ? nhai(t) : { mieng: 'noi', ha: kf(t, [8.4, 0.05], [8.55, 1], [8.6, 0.1]) }) : t < 10.75 ? (tieng(t, ['m2']) > 0.35 && t < 10.15 ? noi(t, ['m2']) : {}) : E === 'dang' && tieng(t, ['m4']) > 0.05 ? { mieng: 'mep' } : {};
    const kx = kf(t, [12.05, 0], [12.4, 1]); mam.mauDa(0x9dbb62, kx * 0.85);
    dangSau(mam, { t: E === 'smiling' ? 0.5 : t, expression: E, headPitch: -gat + kf(t, [9.68, 0], [9.8, -0.18], [10.9, -0.1], [11.0, 0.12], [12.0, 0.08], [12.1, -0.06]) , headRoll: E === 'smiling' ? 0.06 * sin(t * 8) : rung(t, rg * 1.6, 44), headYaw: E === 'chua' ? 0.24 * sin(t * 17) * kf(t, [9.75, 0], [9.9, 1], [10.9, 0.3]) : E === 'chat' ? 0.05 * sin(t * 9) : rung(t, 0.02, 38), roll: rung(t, rg, 40), pelvis: [0, 0.892 - kf(t, [9.68, 0], [9.85, 0.05]), 0], lean: kf(t, [9.68, 0], [9.85, -0.1], [10.95, -0.1], [11.1, 0.05], [12.05, 0.05], [12.2, -0.04]), sao: 0, ...nd }, (m) => { const q = quaLenMoi(t < can ? 'quaMam' : 'quaMamCan', m, u); if (t > 9.68) { const s = rung(t, 0.008, 46); return { ...q, hands: { ...q.hands, left: E === 'chat' ? [m[0] + 0.06, m[1] - 0.02, -0.19 + s] : [0.17, m[1] - 0.2, -0.13 + s] }, elbows: { ...q.elbows, left: [-0.2, -0.85, -0.5] }, ban: { ...q.ban, left: E === 'chat' ? { F: [0.2, 0.9, 0.3], P: [0, 0.1, 1], kieu: 'xoe' } : { F: [-0.3, 0.9, 0.3], P: [-1, 0, 0.3], kieu: 'nam' } } }; } return q; });
    const mg = mam.group.localToWorld(new THREE.Vector3()); DC.giotQua.userData.bay(t - can, [mg.x + 0.05, 1.42, mg.z + 0.18], { luc: 0.5, dai: 0.5, cao: 1.2 });
    const z = t < 9.68 ? 0 : t < 10.95 ? 1 : t < 12.05 ? 0.4 : 1.5; quayPhim(t, [0.62 - 0.06 * z, 1.55, 1.78 - 0.14 * z], [0.45, 1.47, 0.36], 37, { rg: (t > 9.68 ? 0.0035 : 0) + abs(nay(t, 9.72, 0.03)) * 0.4 + abs(nay(t, 11, 0.03)) * 0.4 + abs(nay(t, 12.15, 0.04)) * 0.4 }); return sc;
  }],
  [13.1, 13.6, (t, u) => { // co giò chạy
    const s = u * 5.6, x0 = 0.8 - s, sc = xua(t, 'tree', [x0, 0, 1], 2.6); mam.group.visible = true; mam.mauDa(0x9dbb62, 0.85); mam.dat(g0, x0, 1.0, -PI / 2);
    mam.di(s, { A: 0.44, lean: -0.36, t, expression: 'dang', mieng: 'luoi', ha: 1, headYaw: 0.35, hands: { left: [0.3, 1.32 + 0.1 * sin(t * 30), -0.3], right: [0.3, 1.32 + 0.1 * cos(t * 30), 0.3] } }); hien('chumDat2', [1.05, 0, 0.05], [trucY, -0.2]); DC.bui.userData.bay((u * 1.6) % 0.9, [x0 + 0.6, 0.12, 1.05], { luc: 1.3, dai: 0.9, cao: 0.9 });
    quayPhim(t, [0.55 - s * 0.62, 1.2, 5.2], [0.45 - s * 0.62, 0.95, 0.8], 38, { rg: 0.006 }); return sc;
  }],
  [13.6, 14.55, (t, u) => { // cắm đầu xuống suối
    const sc = xua(t, 'stream', [0.34, 0.1, 1.1], 1.8, { sunSparkles: 0.3 }); mam.group.visible = true; mam.mauDa(0x9dbb62, kf(t, [13.6, 0.85], [14.5, 0])); mam.dat(() => 0.06, 0.34, 1.16, 0.25); const k = kf(u, [0, 0.55], [0.14, 1]);
    mam.dang({ t, expression: 'surprised', pelvis: [0, 0.5, 0], pelvisLean: -0.6 * k, lean: -1.95 * k + 0.03 * sin(t * 30), headPitch: -0.2, feet: { left: [-0.42, 0.02, -0.12, -1.1, 0.1], right: [-0.46, 0.02, 0.12, -1.1, 0.1] }, knees: { left: [1, -0.4, -0.2], right: [1, -0.4, 0.2] }, hands: { left: [0.46, 0.03, -0.52], right: [0.48, 0.03, 0.52] }, elbows: { left: [-0.3, 0.8, -0.4], right: [-0.3, 0.8, 0.4] }, ban: { left: { F: [1, 0, 0], P: [0, -1, 0], kieu: 'xoe' }, right: { F: [1, 0, 0], P: [0, -1, 0], kieu: 'xoe' } } });
    DC.giotNuoc.userData.bay(u - 0.06 > 0.5 ? ((u - 0.56) % 0.3) + 0.02 : u - 0.06, [0.44, 0.05, 1.62], u > 0.56 ? { luc: 0.5, dai: 0.32, cao: 1.6 } : { luc: 1.5, dai: 0.8, cao: 2.6 });
    quayPhim(t, [1.3, 0.8, 3.95], [0.4, 0.44, 1.3], 34, { rg: 0.004 + abs(nay(u, 0.1, 0.02)) }); return sc;
  }],
  [14.55, 18.0, (t, u) => { // ngoi lên, im nửa giây, ngọt!
    const sc = xua(t, 'stream', [0.34, 0.1, 1.0], 1.5, { sunSparkles: t > 15.8 ? 1 : 0 }); mam.group.visible = true; mam.dat(() => 0.14, 0.34, 0.8, 0.1); const len = kf(t, [14.55, 0], [14.75, 1]), vui = t > 15.72, giang = kf(t, [16.5, 0], [16.75, 1]);
    const E = t < 15.0 ? 'surprised' : t < 15.72 ? 'ngan' : 'sung', liem = t > 14.95 && t < 15.3 ? { mieng: 'luoi', ha: 0.35 + 0.3 * sin(t * 18) } : {};
    mam.dang({ t: t < 15.72 ? 0.5 : t, chop: t < 15.72 ? 0 : 1, expression: E, ...liem, ...(vui ? noi(t, ['m5', 'm6'], true) : noi(t, ['m5'])), xu: t > 16.55 ? 1 : 0, sao: vui && t <= 16.55 ? ss(15.72, 15.9, t) * (1 + 0.15 * sin(t * 12)) : 0, pelvis: [0, 0.47 + 0.05 * giang * abs(sin(t * 8)), 0], pelvisLean: 0, lean: lerp(-1.2, 0.05 + 0.08 * giang, len) + nay(t, 14.75, 0.05), headPitch: kf(t, [14.55, -0.3], [14.8, 0.12], [15.0, 0], [16.5, 0], [16.8, 0.16]), headRoll: t > 15.0 && t < 15.6 ? 0.1 * ss(15, 15.2, t) : 0.05 * sin(t * 9) * giang,
      feet: { left: [-0.4, 0.02, -0.12, -1.1, 0.1], right: [-0.42, 0.02, 0.12, -1.1, 0.1] }, knees: { left: [1, -0.4, -0.2], right: [1, -0.4, 0.2] }, hands: { left: mix([0.26, 0.72, -0.18], [0.14, 1.46 + 0.05 * sin(t * 16), -0.46], giang), right: mix([0.26, 0.72, 0.18], [0.14, 1.46 + 0.05 * cos(t * 16), 0.46], giang) }, elbows: { left: [-0.4, -0.7, -0.7], right: [-0.4, -0.7, 0.7] }, ban: { left: { F: [0.3, 0.9, 0], P: [0.6, 0.2, 0.5], kieu: 'xoe' }, right: { F: [0.3, 0.9, 0], P: [0.6, 0.2, -0.5], kieu: 'xoe' } } });
    DC.giotNuoc.userData.bay(t < 15.3 ? u : (t * 1.5) % 0.7, [0.36, t < 15.3 ? 1.1 : 1.32, 0.95], t < 15.3 ? { luc: 1.3, dai: 0.75, cao: 2 } : { luc: 0.22, dai: 0.7, cao: 0.1 }); if (t > 15.25) DC.giotNuoc.visible = false;
    const z = kf(t, [15.0, 0], [15.7, 0.7], [16.45, 0.7], [16.7, -1.2]); quayPhim(t, [0.42, 1.16, 2.95 - 0.3 * z], [0.35, 1.1 + 0.03 * z, 0.8], 37, { tay: giang ? 2 : 0.6 }); return sc;
  }],
  [18.0, 19.9, (t, u) => { // đổ hết mắm
    const x0 = 2.35, z0 = 1.85, sc = xua(t, 'stream', [x0, 0, z0], 2, { sunSparkles: 0 }); mam.group.visible = true; const nh = abs(sin(t * 12)) * 0.05; mam.dat(() => 0.02 + nh, x0, z0, 0.15); const a = 2.5 + 0.12 * sin(t * 24), P = [0.4, 1.06 + 0.04 * sin(t * 24), 0];
    mam.dung({ t, expression: 'sung', xu: 1, lean: -0.05, headPitch: -0.05, headRoll: 0.09 * sin(t * 12), mieng: 'toe', ha: 0.9 + 0.3 * sin(t * 24), hands: { left: [P[0], P[1] + 0.05, -0.175], right: [P[0], P[1] + 0.05, 0.175] }, elbows: { left: [-0.4, -0.3, -0.9], right: [-0.4, -0.3, 0.9] }, ban: { left: HAIBEN(-1), right: HAIBEN(1) }, feet: { left: [0.02, 0, -0.17, 0, 0.3], right: [-0.02, 0, 0.17, 0, 0.3] } });
    hien('chumMam', P, [trucZ, -a]); const m = DC.chumMam.localToWorld(new THREE.Vector3(0, 0.22, 0)); DC.dong.visible = true; DC.dong.userData.dat([m.x, m.y + nh, m.z], [m.x + 0.02, 0.03, m.z + 0.12], 1, t, 0.04, 0.026, 0.8); hien('vung', [m.x + 0.05, 0.026, m.z + 0.12]).scale.setScalar(0.25 + 0.28 * u); DC.giotMam.userData.bay((t * 2.2) % 0.5, [m.x, 0.06, m.z + 0.12], { luc: 0.9, dai: 0.5, cao: 1.1 });
    hien('chumDat', [x0 - 0.62, 0.18, z0 + 0.25], [trucZ, -PI / 2], [trucY, 2.6]); quayPhim(t, [x0 + 0.25, 1.5, z0 + 3.5], [x0 + 0.02, 1.36, z0], 38, { tay: 2, rg: 0.003 }); return sc;
  }],
  [19.9, 21.3, (t, u) => { // sân: trâu rơi cả cỏ, Nam há hốc
    const roi = max(0, u - 0.42), sc = san(t, { trauYaw: 0.1, mode: 'nhin', net: { mi: -0.62, duoi: 0.6, may: -0.35, ham: kf(u, [0.05, 0.03], [0.3, 0.5]), co: u < 0.42 } }); for (const n of [nam, ba]) n.group.visible = true; bung(0.7, t);
    nam.dung(NGOI_NAM(t, { chop: 0, expression: 'surprised', lean: -0.08, headYaw: 0.1, headPitch: 0.08, mieng: 'noi', ha: kf(u, [0.1, 0.1], [0.35, 1.25]), hands: { left: [0.33, 0.56, -0.13], right: [0.33, 0.56, 0.13] } })); ba.dung(NGOI_BA(t, { expression: 'tinhBo', headYaw: -0.1 }));
    trau.group.updateWorldMatrix(true, true); const m = trau.rig.grassGroup.getWorldPosition(new THREE.Vector3()); DC.co.visible = u >= 0.42; DC.co.position.set(m.x, max(0.02, m.y - 4.9 * roi * roi), m.z + 0.05); DC.co.rotation.set(roi * 3, roi * 2, 0);
    quayPhim(t, [0.02, 1.5, 6.35 - 0.3 * u], [0.02, 1.24, 2], 32); return sc;
  }],
  [21.3, 22.95, (t) => { // chợ: rao hàng
    const sc = cho(t); hien('gheChum', [-0.16, 0, 0.85]); hien('chumTien', [-0.16, 0.36, 0.85], [trucY, 0.1]); baX.dat(g0, -1.15 + 0.35 * (t - 21.3), 0.5, 1.2); baX.group.visible = true; baX.di((t - 21.3) * 0.41, { A: 0.14, arm: 0.6, t, expression: 'tinhBo', lean: -0.06 });
    mam.dung({ t, expression: 'toe', xu: 0, headPitch: 0.12, headYaw: 0.16 * sin(t * 4), lean: 0.06, ...noi(t, ['m7'], true), hands: { right: [0.2, 1.72 + 0.05 * sin(t * 13), 0.36 + 0.06 * sin(t * 8)], left: [0.18, 1.5, -0.24] }, elbows: { right: [-0.1, -0.6, 0.8], left: [-0.1, -0.9, -0.5] }, ban: { right: { F: [0.6, 0, -0.6], P: [0, 0.2, 1], kieu: 'nam', neo: [0.07, 0.024] }, left: { F: [-0.2, 0.9, 0.4], P: [-0.2, 0, 1], kieu: 'xoe' } } });
    hien('gaoMam', [0.22, 1.98 + 0.05 * sin(t * 13), 0.36 + 0.06 * sin(t * 8)], [trucZ, PI / 2 - 0.15]); quayPhim(t, [0.1, 1.42, 4.9 - 0.12 * (t - 21.3)], [0.14, 1.14, 0.3], 34); return sc;
  }],
  [22.95, 25.8, (t) => { // bà nếm: nước lã mà
    const sc = cho(t); baX.dat(g0, -0.3, 0.72, 0.42); baX.group.visible = true; mam.dat(g0, 0.34, 0.34, -0.42); const u = kf(t, [22.95, 0.3], [23.25, 1], [23.95, 1], [24.35, 0.1]), cho1 = t < 24.5;
    dangSau(baX, { t: t < 24.0 ? 2.8 : t, expression: t < 23.3 ? 'tinhBo' : t < 24.0 ? 'smiling' : 'tinhBo', headPitch: 0.16 * ss(0.8, 1, u), headYaw: kf(t, [24.5, 0], [24.8, -0.3], [25.4, -0.1]), ...(u > 0.9 ? { mieng: 'noi', ha: 0.35 } : t > 24.05 && t < 24.45 ? { mieng: 'chum' } : noi(t, ['b3'])) }, (m) => gaoLenMoi('gaoBa', m, u, 0.8)); DC.gaoBa.userData.nuoc.visible = t < 23.9;
    mam.dung({ t, expression: cho1 ? 'sung' : 'toe', chop: cho1 ? 0 : 1, sao: cho1 ? 1 : 0, lean: cho1 ? -0.22 : -0.1, headYaw: 0.3, headPitch: cho1 ? -0.05 : 0, headRoll: 0.08, mieng: 'toe', ha: t < 25.0 ? 0.9 : kf(t, [25.0, 0.9], [25.6, 0.3]), hands: { left: [0.26, 1.2 + 0.015 * sin(t * 20), -0.04], right: [0.26, 1.2 + 0.015 * sin(t * 20), 0.04] }, elbows: { left: [-0.3, -0.7, -0.7], right: [-0.3, -0.7, 0.7] }, ban: { left: { F: [0.3, 0.9, 0.25], P: [0, 0, 1], kieu: 'xoe' }, right: { F: [0.3, 0.9, -0.25], P: [0, 0, -1], kieu: 'xoe' } } });
    quayPhim(t, [-0.04, 1.42, kf(t, [22.95, 4.15], [24.4, 4.05], [25.6, 3.7])], [0.0, 1.22, 0.5], 32); return sc;
  }],
  [25.8, 26.85, (t, u) => { // vịt nhìn ống kính
    const sc = cho(t); mam.dat(g0, 0.3, 0.1, -0.1); mam.dung({ t: 0.5, expression: 'toe', mieng: 'toe', ha: 0.35, headYaw: 0.05, headPitch: -0.12, eyeLookY: -0.008, hands: { left: [0.05, 0.8, -0.24], right: [0.05, 0.8, 0.24] } });
    vitDat({ t, x: -0.12, y: 0, z: 1.75, yaw: 0.0, scale: 1.25, walking: 0, stopAndStare: 1, quack: u > 0.4 && u < 0.72 ? abs(sin((u - 0.4) * 10)) : 0, headYaw: 0.0 }); quayPhim(t, [-0.02, 0.46, 3.45 - 0.1 * u], [0.03, 0.7, 1], 41, { tay: 0.4 }); return sc;
  }],
  [26.85, 29.8, (t) => { // anh tự nếm: đời hoá đen trắng
    const sc = cho(t); mam.dat(g0, 0.3, 0.42, 0.05); const u = kf(t, [26.85, 0.2], [27.1, 1], [27.65, 1], [28.0, 0.05]), bu = t > 27.8;
    dangSau(mam, { t: bu ? 0.5 + max(0, t - 28.6) : 2.8, chop: t > 28.6 ? 1 : 0, expression: t < 27.8 ? 'toe' : t < 28.2 ? 'ngan' : 'buon', headPitch: u > 0.8 ? 0.17 * ss(0.8, 1, u) : kf(t, [28.2, 0], [28.6, -0.16]), headRoll: kf(t, [28.0, 0], [28.6, 0.12]), lean: kf(t, [28.0, 0], [28.6, -0.12]), pelvis: [0, 0.892 - kf(t, [28.0, 0], [28.7, 0.05]), 0], ...(u > 0.9 ? { mieng: 'noi', ha: 0.35 } : noi(t, ['m8'])) }, (m) => gaoLenMoi('gaoMam', m, u, 0.85)); DC.gaoMam.userData.nuoc.visible = t < 27.6;
    quayPhim(t, [0.36, 1.5, kf(t, [26.85, 2.5], [28.0, 2.5], [29.6, 2.05])], [0.3, 1.36, 0.4], 34, { tay: 0.5 }); return sc;
  }],
  [29.8, 31.3, (t) => { // bà: trước đó cháu ăn gì?
    const sc = cho(t); baX.dat(g0, -0.42, 0.72, 0.28); baX.group.visible = true; mam.dat(g0, 0.2, 0.22, -0.35); khach[3].group.visible = false; mam.dung({ t, expression: 'buon', lean: -0.14, headYaw: 0.3, headPitch: -0.1 });
    baX.dung({ t, expression: 'liec', headYaw: -0.14, headPitch: 0.04, headRoll: 0.09, lean: -0.08, eyeLookZ: 0.008, ...noi(t, ['b4']), hands: { right: [0.2, 1.2 + 0.02 * sin(t * 8), 0.2], left: [-0.12, 0.98, -0.2] }, elbows: { right: [-0.2, -0.9, 0.4], left: [-0.8, 0, -0.9] }, ban: { right: { F: [0.45, 0.85, 0], P: [0.1, 0, -1], kieu: 'tro' }, left: 'nam' } }); quayPhim(t, [-0.12, 1.38, 3.55 - 0.12 * (t - 29.8)], [-0.14, 1.2, 0.7], 32); return sc;
  }],
  [31.3, 32.2, (t, u) => { // quả cắn dở
    const sc = cho(t); mam.dat(g0, 0.3, 0.3, 0.02); const T = kf(u, [0, [0.3, 1.1, 0.2]], [0.22, [0.52, 1.36, 0.13]]); mam.dung({ t, expression: 'buon', headYaw: -0.05, headRoll: 0.1, eyeLookZ: 0.006, hands: { right: T, left: [0.03, 0.8, -0.24] }, elbows: { right: [-0.2, -0.9, 0.4] }, ban: { right: { F: [0.3, 0.9, 0], P: [0.9, -0.3, 0], kieu: 'xoe' } } });
    hien('quaMamCan', [T[0] + 0.055, T[1] + 0.04, T[2]], [trucY, PI / 4], [trucZ, 0.15]); DC.quaMamCan.scale.setScalar(1.55); quayPhim(t, [0.22, 1.5, 1.72], [0.24, 1.42, 0.5], 40); return sc;
  }],
  [32.2, 34.85, (t) => { // bà bê cả rổ: mắc kham!
    const sc = cho(t); baX.dat(g0, -0.3, 0.75, 0.12); baX.group.visible = true; const y = kf(t, [32.2, 0.55], [32.42, 1.02], [32.5, 0.96]), T = [0.34, y, 0]; mam.dat(g0, 0.62, -0.05, -0.35); mam.dung({ t, expression: t < 33.2 ? 'surprised' : 'ngan', headYaw: 0.2 });
    baX.dung({ t, expression: t > 33.1 ? 'smiling' : 'tinhBo', lean: 0.07, headPitch: t > 33.2 ? 0.05 * sin(t * 7) : 0, headRoll: t > 33.2 ? 0.05 : 0, ...noi(t, ['b5', 'b6']), hands: { left: [T[0], y + 0.07, -0.25], right: [T[0], y + 0.07, 0.25] }, elbows: { left: [-0.5, -0.6, -0.7], right: [-0.5, -0.6, 0.7] }, ban: { left: { F: [0.8, -0.2, 0.3], P: [0, 0.5, 1], kieu: 'xoe' }, right: { F: [0.8, -0.2, -0.3], P: [0, 0.5, -1], kieu: 'xoe' } } });
    hien('roBa', T); quayPhim(t, [-0.2, 1.42, 3.05 - 0.12 * (t - 32.2)], [-0.24, 1.13, 0.8], 34, { rg: abs(nay(t, 32.42, 0.02)) }); return sc;
  }],
  [34.85, 35.7, (t, u) => { // mắt hoá đồng tiền
    const sc = cho(t); mam.dat(g0, 0.3, 0.3, 0.05); const k = u > 0.28; mam.dung({ t: k ? t : 0.5, expression: k ? 'sung' : 'ngan', xu: k ? 1 : 0, headPitch: k ? 0.06 + nay(u, 0.28, 0.1) : 0, headRoll: 0.05 * sin(t * 9) * (k ? 1 : 0), mieng: k ? 'toe' : 'mong', ha: k ? 1.1 : 1, hands: { left: [0.24, 1.12, -0.1], right: [0.24, 1.12, 0.1] }, elbows: { left: [-0.3, -0.7, -0.7], right: [-0.3, -0.7, 0.7] }, ban: { left: { F: [0.3, 0.9, 0.3], P: [0, 0, 1], kieu: 'xoe' }, right: { F: [0.3, 0.9, -0.3], P: [0, 0, -1], kieu: 'xoe' } } });
    quayPhim(t, [0.34, 1.5, 1.95 - 0.25 * ss(0.2, 0.4, u)], [0.3, 1.44, 0.4], 34); return sc;
  }],
  [35.7, 39.0, () => null], // chia ba màn, vẽ riêng
  [39.0, 40.65, (t) => { // Nam hỏi thật không
    const sc = san(t, { trauYaw: kf(t, [39, 0.35], [40.2, 0.35], [40.6, -0.5]), mode: 'nhin', net: { mi: -0.3, duoi: 0.36, may: 0.12, ham: 0.03 } }); for (const n of [nam, ba]) n.group.visible = true; const p = kf(t, [39, 0], [40.6, 1]); bung(0.45, t);
    nam.dung(NGOI_NAM(t, { expression: 'surprised', lean: -0.3, headYaw: 0.2, headPitch: 0.06, headRoll: 0.1 * sin(t * 4), ...noi(t, ['n2']), hands: { left: [0.4, 0.82 + 0.03 * sin(t * 9), -0.16], right: [0.4, 0.84 + 0.03 * cos(t * 9), 0.18] }, elbows: { left: [-0.3, -0.8, -0.4], right: [-0.3, -0.8, 0.4] }, ban: { left: { F: [0.8, 0.4, 0], P: [0, 1, 0], kieu: 'moi' }, right: { F: [0.8, 0.4, 0], P: [0, 1, 0], kieu: 'moi' } } })); ba.dung(NGOI_BA(t, { expression: 'tinhBo', headYaw: -0.2 }));
    quayPhim(t, [0.08, 1.36, 5.2 - 0.2 * p], [0.2, 1.14, 2.2], 31); return sc;
  }],
  [40.65, 44.2, (t) => { // trâu lườm bà
    const sc = san(t, { trauYaw: -0.62, mode: 'nhin', pitch: 0.05, net: { mi: kf(t, [40.65, -0.4], [41.1, -0.22]), duoi: 0.3, may: kf(t, [40.65, 0.1], [41.1, 0.42]), ham: 0.03 } }); ba.group.visible = true; nam.group.visible = false; DC.gheNam.visible = false; S.key.intensity = 30; trau.group.position.set(0.24, 0, 0.1);
    const e = kf(t, [41.0, 0], [41.15, 0.013], [41.32, 0.013], [41.42, -0.012], [42.6, -0.012], [42.8, 0.012], [43.1, -0.01]); ba.dat(g0, -0.4, 2.35, 0.15); hien('gheBa', [-0.4, 0, 2.33], [trucY, 0.15]);
    ba.dung(NGOI_BA(t, { expression: t < 41.42 ? 'tinhBo' : 'liec', eyeLookZ: e, headYaw: kf(t, [41.35, 0], [41.7, 0.24], [43.2, 0.2]), headPitch: kf(t, [41.4, 0], [41.7, 0.05]), headRoll: kf(t, [42.5, 0], [43, -0.05]), ...noi(t, ['b8']), hands: { left: [0.3, 0.63, -0.07], right: [0.31, 0.64, 0.07] } }));
    quayPhim(t, [-0.12, 1.4, 5.25 - 0.13 * (t - 40.65)], [-0.12, 1.22, 2.2], 31, { tay: 0.4 }); return sc;
  }],
  [44.2, 47.35, (t) => { // Nam cắn, nhăn, uống, ngọt!
    const sc = san(t, { trauYaw: 0.3, mode: t < 46.6 ? 'nhai' : 'nhin' }); nam.group.visible = ba.group.visible = true; ba.dung(NGOI_BA(t, { expression: 'tinhBo' })); bung(0.3, t); const can = 44.42, uong = t > 45.2, E = t < 44.62 ? 'smiling' : t < 45.02 ? 'chua' : t < 45.4 ? 'dang' : t < 46.12 ? 'smiling' : t < 46.6 ? 'ngan' : 'sung', dungDay = kf(t, [47.35, 0], [47.6, 1]);
    S.key.intensity = 32; nam.dat(g0, 0.46, 2.4 + 0.25 * dungDay, kf(t, [44.95, -0.18], [45.3, 0.85], [46.05, 0.85], [46.35, -0.1])); const spec = { t: E === 'smiling' ? 2.8 : t, expression: E, headPitch: t > 45.4 && t < 46.12 ? 0.22 : kf(t, [44.6, 0], [44.7, -0.14], [45.2, -0.05], [46.2, 0], [47.4, 0.1]), headYaw: E === 'chua' ? 0.2 * sin(t * 18) : 0.02, headRoll: E === 'dang' ? rung(t, 0.03, 44) : 0.06 * sin(t * 8) * dungDay, sao: E === 'sung' ? 1 + 0.15 * sin(t * 12) : 0, ...(t < can ? { mieng: 'noi', ha: kf(t, [44.2, 0.1], [44.38, 1]) } : t > 45.4 && t < 46.12 ? { mieng: 'noi', ha: 0.3 } : noi(t, ['n3'], t > 46.55)) };
    const u = kf(t, [44.2, 0.6], [44.36, 1], [44.6, 1], [44.85, 0.1]), ub = kf(t, [45.05, 0], [45.4, 1], [46.05, 1], [46.4, 0]), giang = kf(t, [47.35, 0], [47.6, 1]);
    const goc = dungDay > 0.02 ? { ...spec, pelvis: [0, lerp(0.425, 0.892 + 0.04 * abs(sin(t * 9)), dungDay), 0], feet: { left: [lerp(0.4, 0, dungDay), 0, -0.14, 0, 0.18], right: [lerp(0.44, 0.03, dungDay), 0, 0.14, 0, 0.18] }, knees: { left: [0.6, 0.8, -0.1], right: [0.6, 0.8, 0.1] } } : NGOI_NAM(t, { ...spec, lean: -0.06 });
    dangSau(nam, goc, (m) => { const o = uong ? {} : quaLenMoi(t < can ? 'quaNam' : 'quaNamCan', m, u); const pb = mix(mix([0.3, m[1] - 0.42, -0.14], [m[0] + 0.012, m[1] + 0.0, 0], ub), [0.12, m[1] + 0.42 + 0.03 * sin(t * 15), -0.27], giang), ng = lerp(lerp(0.1, 1.95, ub), 0.05, giang), dir = [-sin(ng), cos(ng), 0]; // miệng bình chạm môi
      const c = giang > 0 || ub < 0.5 ? pb : [pb[0] - dir[0] * 0.112, pb[1] - dir[1] * 0.112, pb[2]]; const cc = mix(pb, [pb[0] - dir[0] * 0.112, pb[1] - dir[1] * 0.112, pb[2]], ub * (1 - giang)); hien('binh', cc, [trucZ, ng]);
      return { hands: { left: [cc[0], cc[1], cc[2] - 0.036], right: uong ? mix([0.3, m[1] - 0.5, 0.2], [0.16, m[1] + 0.16 + 0.04 * sin(t * 15), 0.29], giang) : o.hands.right }, elbows: { left: [-0.2, -0.85, -0.6], right: [-0.2, -0.85, 0.5] }, ban: { left: { F: [0.9, 0.2, 0.3], P: [0, 0, 1], kieu: 'cam', neo: [0.066, 0.03] }, right: uong ? { F: [0.3, 0.9, 0], P: [0, 0, -1], kieu: 'nam' } : o.ban.right } }; });
    hien('gheNam', [0.46, 0, 2.38], [trucY, -0.18]); const z = kf(t, [44.2, 0], [47.2, 0.2]); const xe = kf(t, [44.95, 0], [45.3, 0.17], [46.05, 0.17], [46.3, 0]); quayPhim(t, [0.34 + xe, lerp(1.2, 1.62, z), lerp(4.15, 5.3, z) + xe * 1.2], [0.44 + xe, lerp(1.12, 1.56, z), 2.4], 31, { rg: t > 44.62 && t < 45.4 ? 0.003 : 0 }); return sc;
  }],
  [47.35, 48.45, (t) => { // bà và trâu cùng một nét mặt
    const sc = san(t, { trauYaw: 0, mode: 'nhin', pitch: 0.05, net: { mi: -0.16, duoi: 0.24, may: 0.0, ham: 0.03 } }); ba.group.visible = true; DC.gheNam.visible = false; S.key.intensity = 30; trau.group.position.set(0.24, 0, 0.1); ba.dat(g0, -0.4, 2.35, 0.1); hien('gheBa', [-0.4, 0, 2.33], [trucY, 0.1]);
    ba.dung(NGOI_BA(t, { expression: 'tinhBo', headYaw: 0, ...noi(t, ['b9']), hands: { left: [0.3, 0.63, -0.07], right: [0.31, 0.64, 0.07] } })); quayPhim(t, [-0.1, 1.42, 5.0], [-0.1, 1.27, 2.2], 31, { tay: 0.3 }); return sc;
  }],
  [48.45, 99, (t, u) => { // Nam ôm bình tu ừng ực, bụng phồng dần, khớp khung đầu phim
    const w = t + DOI - DAI, k = kf(u, [0.1, 0], [1.45, 1]), sc = sanTu(t, { trauYaw: 0.3, mode: 'nhin', net: { mi: -0.2, duoi: 0.3, may: 0.12, ham: 0.03 } }); namTu(t, w, 1, lerp(0.3, 1, k)); DC.chaiRong.children.forEach((c, i) => { c.visible = i < 1 + Math.round(9 * k); });
    mayTu(w, kf(u, [0.55, 1], [1.6, 0]), 0.002); return sc;
  }],
];
const vitDat = (o) => { (vit.root ?? vit.group).visible = true; vit.setState({ visible: true, ...o }); };
/** Phiên chợ xưa: anh mắm, chum nước tiên trên ghế, khách đứng quanh. */
function cho(t) {
  const sc = xua(t, 'market', [0, 0, 0.4], 2.4); mam.group.visible = true; mam.dat(g0, 0.42, 0.3, 0); hien('gheChum', [1.02, 0, 0.55]); hien('chumTien', [1.02, 0.36, 0.55], [trucY, -0.25]); hien('chumTien2', [1.4, 0, 0.75], [trucY, -0.3]);
  [[-0.72, -0.95, 0.5], [1.62, -0.75, -0.6], [-1.35, -0.2, 0.8], [0.1, -1.5, 0.1]].forEach(([x, z, y], i) => { const k = khach[i]; k.group.visible = true; k.dat(g0, x, z, y); k.dung({ t: t + i * 1.3, expression: ['happy', 'smiling', 'surprised', 'happy'][i], headYaw: 0.15 * sin(t * 1.4 + i * 2), headRoll: 0.05 * sin(t * 1.1 + i), roll: 0.02 * sin(t * 1.7 + i) }); });
  return sc;
}
/** Một khách: cắn, nhăn, uống, sáng mắt; s: giây riêng của khách ấy. */
function motKhach(i, s, t) {
  const k = khach[[0, 1, 2][i]], can = 0.32, E = s < can + 0.12 ? 'smiling' : s < 1.05 ? ['chua', 'dang', 'chat'][i] : s < 1.75 ? 'smiling' : 'sung', u = kf(s, [-0.4, 0.4], [0.22, 1], [0.5, 1], [0.8, 0]), ug = kf(s, [0.85, 0], [1.15, 1], [1.65, 1], [1.95, 0]);
  k.group.visible = true; k.dat(g0, [-1.6, 0, 1.6][i], 1.2, 0.06 * (i - 1)); k.mauDa(0x9dbb62, i === 1 ? kf(s, [0.45, 0], [0.6, 0.7], [1.2, 0.7], [1.6, 0]) : 0);
  dangSau(k, { t: E === 'smiling' ? 2.8 : t, expression: E, headYaw: E === 'chua' ? 0.2 * sin(t * 18) : 0, headPitch: ug > 0.8 ? 0.16 : E === 'sung' ? 0.05 + 0.05 * sin(t * 12) : 0, headRoll: E === 'dang' ? rung(t, 0.03) : E === 'sung' ? 0.07 * sin(t * 9) : 0, sao: E === 'sung' ? 1 : 0, ...(s < can ? { mieng: 'noi', ha: kf(s, [-0.2, 0.1], [0.28, 1]) } : ug > 0.9 ? { mieng: 'noi', ha: 0.35 } : {}) }, (m) => (s < 0.85 ? quaLenMoi(`${s < can ? 'qk' : 'qkc'}${i}`, m, u) : gaoLenMoi(`gk${i}`, m, ug, 0.8)));
}
const catCanh = (t, ds) => { for (let i = ds.length - 1; i >= 0; i--) if (t >= ds[i][0] - 1e-6) return ds[i]; return ds[0]; }, MO_CHUYEN = CANH[0][0] + DOI, MOC_CAT = [...CANH_DAU.map((c) => c[0]), ...CANH.map((c) => c[0] + DOI)];
const anHet = () => { for (const n of Object.values(N)) { n.group.visible = false; } for (const o of Object.values(DC)) { o.visible = false; } DC.quaBa.scale.setScalar(1); DC.quaMamCan.scale.setScalar(1); (vit.root ?? vit.group).visible = false; mam.mauDa(0x9dbb62, 0); trau.group.visible = true; DC.chaiRong.children.forEach((c) => { c.visible = true; }); bung(0); };
const datCam = (asp, xa = 260) => { const { p, l, fov } = mayQuay; cam.far = xa; cam.aspect = asp; cam.fov = fov; cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...l); cam.updateProjectionMatrix(); };

// ==================== LỚP CHỮ ====================
/** Chữ của đoạn đầu mới, t là giây của phim. */
function chuDau(x, t) {
  if (t < 3.3) { x.save(); x.translate(0, -1035); C.hook(x, [['NƯỚC CAO BẰNG', 0.1 + t], ['NGỌT LẮM MÀ?', t - 0.3]], {}); x.restore(); }
  for (const [a, b, s] of [[3.3, 4.12, 'Thác Bản Giốc'], [4.12, 4.94, 'Suối Lê-nin'], [4.94, 5.95, 'Núi Mắt Thần']]) if (t >= a && t < b) { C.nhanNho(x, s, { co: 58, u: t - a + 0.1 }); C.dau(x, 'NGỌT', '0/10', { cx: 832, cy: 330, goc: 0.08, mau: '#4a6b86', u: t - a - 0.42, k: 1.08 }); }
  C.nhanNho(x, "Tối hôm đó, ở Sen's Homestay", { co: 48, u: t - 6.0, ra: 7.9 - t });
  if (t > 10.36 && t < 11.95) { C.dau(x, 'TRONG', '10/10', { cx: 250, cy: 420, goc: -0.12, mau: '#1f7fa8', u: t - 10.55 }); C.dau(x, 'NGỌT', '0/10', { cx: 790, cy: 420, goc: 0.1, mau: '#4a6b86', u: t - 11.3 }); }
}
/** Chữ của phần chuyện, t là giây gốc. */
function chu(x, t) {
  C.nhanNho(x, 'Phóng tác từ chuyện dân gian Cao Bằng', { u: t - 7.65, ra: 9.6 - t, co: 38 });
  if (t < 13.1) { C.dau(x, 'CHUA', '10/10', { cx: 235, cy: 420, goc: -0.16, mau: '#c9a200', u: t - 10.05, k: 0.95 }); C.dau(x, 'CHÁT', '10/10', { cx: 800, cy: 400, goc: 0.13, mau: '#8a4b1c', u: t - 11.28, k: 0.95 }); C.dau(x, 'ĐẮNG', '10/10', { cx: 515, cy: 300, goc: -0.05, mau: '#2f7d32', u: t - 12.2, k: 1.12 }); }
  if (t > 15.8 && t < 18) C.dau(x, 'NGỌT', '100/10', { cx: 505, cy: t < 16.5 ? 1130 : 1160, goc: -0.07, mau: '#e0701a', u: t - 15.85, k: 1.25 });
  if (t > 18 && t < 19.9) { const v = Math.round(100 * (1 - kep((t - 18.15) / 1.45))); C.tien(x, 'VỐN', v, { nay: v > 0 ? abs(sin(t * 30)) * 0.4 : nay(t, 19.6, 1), mau: v < 30 ? '#ff6b57' : '#fde047' }); }
  if (t > 32.35 && t < 34.85) C.no(x, 'QUẢ MẮC KHAM', { cy: 330, co: 126, u: t - 32.35, ra: 34.85 - t });
  if (t > 26.2 && t < 26.85) C.no(x, 'Cạp.', { cx: 745, cy: 980, co: 120, u: t - 26.2, ra: 26.85 - t, goc: 0.08, mau: '#fff' });
  if (t > 35.7 && t < 39) { const s = [[36.6, 60], [37.2, 100], [37.6, 180], [38.0, 260], [38.3, 380], [38.6, 500]]; let v = 0, g = 0; for (const [a, b] of s) if (t >= a) { v = b; g = a; } C.tien(x, 'TIỀN', v, { nay: g ? Math.exp(-(t - g) * 9) : 0 }); }
  if (t > 46.3 && t < 47.35) C.dau(x, 'NGỌT', '100/10', { cx: 225, cy: 565, goc: -0.12, mau: '#e0701a', u: t - 46.45, k: 0.95 });
  if (t > 46.6) C.chuKy(x, t - 46.6);
}
/** Phụ đề theo lời, T là giây của phim. */
function phuDeLoi(x, T) {
  for (const [id, t0, s] of LOI) {
    const d = BD[id].d, sau = LOI.find((q) => q[1] > t0)?.[1] ?? 99, het = min(max(t0 + d + 0.12, t0 + 0.75), sau, MOC_CAT.find((q) => q > t0 + d - 0.08) ?? 99); if (T < t0 || T > het) continue;
    const o = { u: T - t0, ra: het - T, mau: id[0] === 'm' ? '#ffe08a' : '#fff' }; if (id === 'n4' || id === 'n5') C.phuDe(x, s, { ...o, y: 1452, co: 70 }); else if (['n6', 'n7', 'n8'].includes(id)) C.phuDe(x, s, { ...o, co: 112 }); else if (id[0] === 'm' && T < 13 + DOI) C.phuDe(x, s, { ...o, co: 92 }); else if (id === 'b7') C.phuDe(x, s, { ...o, y: 1216 }); else if (id === 'b13') C.phuDe(x, s, { ...o, y: 1470 }); else C.phuDe(x, s, o);
  }
}
const cv = document.createElement('canvas'), k2 = cv.getContext('2d');
/** Vẽ khung tại giây t, trả JPEG. */
window.khung = (T, w = W, h = H, chat = 0.93) => {
  const dau = T < MO_CHUYEN - 1e-6, t = dau ? T : T - DOI; LECH = dau ? 0 : DOI;
  if (r.domElement.width !== w) r.setSize(w, h, false); cv.width = w; cv.height = h; anHet(); const [a, , f] = catCanh(t, dau ? CANH_DAU : CANH), sc = f(t, t - a); r.setScissorTest(false); r.setViewport(0, 0, w, h);
  if (sc) { datCam(w / h, sc === NOI.matThan.scene ? 420 : 260); sc.userData.truoc?.(r, cam); r.render(sc, cam); } else {
    const s0 = xua(t, 'market', [0, 0, 1.2], 2.6); r.setScissorTest(true); const e = Math.floor(h / 3);
    for (let i = 0; i < 3; i++) { anHet(); motKhach(i, t - 35.7 - i * 0.42, t); const xx = [-1.6, 0, 1.6][i], cao = khach[i].K.cao; const lx = i ? 0.02 : -0.26, ly = (i ? 1.45 : 1.6) * cao; mayQuay = { p: [xx + lx, ly + 0.03, 3.35], l: [xx + lx, ly, 1.2], fov: 22 }; datCam(w / e); r.setViewport(0, h - (i + 1) * e, w, e); r.setScissor(0, h - (i + 1) * e, w, e); r.render(s0, cam); }
    r.setScissorTest(false); r.setViewport(0, 0, w, h);
  }
  const xam = !dau && t > 27.8 && t < 29.8 ? ss(27.8, 28.05, t) : 0; k2.filter = xam ? `grayscale(${xam}) contrast(${1 + 0.12 * xam}) brightness(${1 - 0.12 * xam})` : 'none'; k2.drawImage(r.domElement, 0, 0, w, h); k2.filter = 'none';
  k2.save(); k2.scale(w / W, h / H); if (!sc) { k2.fillStyle = '#0b0f17'; for (const i of [1, 2]) k2.fillRect(0, 640 * i - 6, 1080, 12); } (dau ? chuDau : chu)(k2, t); phuDeLoi(k2, T); k2.restore(); return cv.toDataURL('image/jpeg', chat);
};
window.DAI = DAI; window.ready = true;
/** Soi mặt trâu: các bộ [mí trên, mí dưới, mày], hàng trên nhìn thẳng, hàng dưới lườm bà. */
window.soiTrau = (ds) => { const c = document.createElement('canvas'); c.width = 330 * ds.length; c.height = 800; const g = c.getContext('2d'); r.setSize(660, 800, false); for (const [j, y] of [0, -0.62].entries()) ds.forEach(([mi, duoi, may], i) => { anHet(); san(1, { trauYaw: y, mode: 'nhin', net: { mi, duoi, may, ham: 0.03 } }); DC.gheBa.visible = DC.gheNam.visible = false; mayQuay = { p: [0, 1.5, 4.6], l: [-0.05, 1.32, 1.6], fov: 24 }; datCam(660 / 800); r.setViewport(0, 0, 660, 800); r.render(S.scene, cam); g.drawImage(r.domElement, i * 330, j * 400, 330, 400); }); return c.toDataURL('image/jpeg', 0.92); };
