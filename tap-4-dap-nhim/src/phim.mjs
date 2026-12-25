/** Phim tập 4 "Đập nhím": khung(t) vẽ đúng một khung hình tại giây t. */
import * as THREE from 'three';
import { taoPhanChieu, ganPhanChieu, datXe } from '/tap-3-mat-than/src/nhan-vat.mjs';
import { taoDaoCu } from '/tap-2-mac-kham/src/dao-cu.mjs';
import { vuonDe, DUONG } from './vuon-de.mjs'; import { taoNha } from './nha.mjs'; import { taoDienVien } from './dien-vien.mjs'; import * as HD from './hat-de.mjs';
import { HOI, LOI, DAI, DAI_DIEN, gioDien, DAP, MOC, BAN_B3 } from './loi.mjs'; import * as C from './chu.mjs';
import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; import { BIEU_NGO } from '/tap-2-mac-kham/src/mat.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam, dv, tru, cong, cham, cheo } from '/tap-3-mat-than/src/khoi.mjs';

await napPhong(); BIEU_NGO.chan = { mi: [6, -34], con: 0.95, may: [0.007, 0.4], mieng: 'mep', hong: 0.7 }; // mặt ngán ngẩm: mi sụp, mày chau lên
const BD = await (await fetch('/tap-4-dap-nhim/giong/bien-do.json')).json();
const W = 1080, H = 1920, V3 = THREE.Vector3;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
const env = taoPhanChieu(THREE, r), VUON = vuonDe(), S = VUON.scene, dc = taoDaoCu(THREE), DN = HD.taoDoNghe(dc), { N, xe, xeK, trau } = taoDienVien(S, env), { nam, ong, ba, khach } = N;
const cam = new THREE.PerspectiveCamera(36, W / H, 0.05, 420), g0 = () => 0, trucX = new V3(1, 0, 0), trucY = new V3(0, 1, 0), trucZ = new V3(0, 0, 1), q1 = new THREE.Quaternion();
VUON.sun.shadow.mapSize.set(2048, 2048); VUON.sun.shadow.normalBias = 0.012;

// ==================== ĐẠO CỤ ====================
const DC = {}, moi = (ten, o, cha = S) => { o.visible = false; cha.add(o); return (DC[ten] = o); };
moi('gayOng', DN.gay(1.36), ong.than); moi('gayBa', DN.gay(1.36), ba.than); moi('gayNam', DN.gay(1.36), nam.than);
moi('dong', HD.dongQua()); for (let i = 0; i < 6; i++) moi(`nhim${i}`, HD.quaNhim(HD.MAU_GAI[[2, 3, 1, 4, 2, 3][i]]));
moi('be', HD.quaNhim(HD.MAU_GAI[2])); const NO = HD.quaNo(HD.MAU_GAI[2]); moi('no', NO.group); const NO2 = [0, 1].map((i) => { const q = HD.quaNo(HD.MAU_GAI[2 + i]); moi(`no${i + 2}`, q.group); return q; });
moi('thot', DN.thot()); moi('gio1', DN.gio('gai')); moi('gio2', DN.gio('hat', { seed: 5 })); moi('nia', DN.nia()); DC.nia.add(DN.damHat(34, 0.2, 0.045, 0.05, 8)); moi('bep', DN.bep()); moi('xeng', DN.xeng(), ong.than); moi('queP', DN.gay(0.34), ba.than); moi('queT', DN.gay(0.34), ba.than); moi('boTra', DN.boTra());
moi('chenOng', DN.chen(), ong.than); moi('chenBa', DN.chen(), ba.than); moi('gheOng', dc.ghe(0.34)); moi('gheBa', dc.ghe(0.34)); moi('gheNam', dc.ghe(0.3)); moi('nhanN', HD.nhanDe(0.036), nam.than); moi('nhanC', HD.nhanDe(0.036, true), nam.than); moi('hatOng', HD.hat(0.034), ong.than);
moi('ba3', new THREE.Group(), nam.than); [0, 1, 2].forEach((i) => { const h = HD.hat(0.034); h.position.set(0.012 * (i === 1), 0.03, (i - 1) * 0.056); h.rotation.set(0.2 * (i - 1), i * 0.7, 0.12); DC.ba3.add(h); });
moi('vun', dc.giot(18, dc.M(0xcf9f52), 0.0075)); moi('vun2', dc.giot(18, dc.M(0xb37a42), 0.0075));
const HATBAY = Array.from({ length: 7 }, (_, i) => { const h = HD.hat(0.031); return moi(`hb${i}`, h); });
/** Băng dán ngón tay của Nam. */
const BANG = [nam.banTay.left, nam.banTay.right].map((g, k) => { const o = new THREE.Group(), m = dc.M(0xfbf6ea, { roughness: 0.7 }), h = dc.M(0xe2574c); g.children.filter((c) => c.type === 'Group').slice(0, 5).forEach((c, i) => { if ((i + k) % 2 && i < 4) return; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.0128, 0.0128, 0.021, 10), m); b.rotation.z = PI / 2; b.position.x = 0.019; b.castShadow = true; const d = new THREE.Mesh(new THREE.BoxGeometry(0.009, 0.003, 0.009), h); d.position.set(0.019, 0.0125, 0); const e = new THREE.Group(); e.add(b, d); c.add(e); o.userData[i] = e; (o.userData.ds ??= []).push(e); }); return o; });
const bang = (on) => BANG.forEach((o) => o.userData.ds.forEach((e) => { e.visible = on; })); bang(false);
for (const o of Object.values(DC)) ganPhanChieu(o, env, 0.7);
/** Bụi, khói: các đốm mềm. */
const DOM = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.45, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); return Array.from({ length: 46 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; s.renderOrder = 4; S.add(s); return s; }); })();
let demDom = 0; const dom = (p, co, mo, mau = 0xdcc6a0, xoay = 0) => { if (mo <= 0.004 || demDom >= DOM.length) return; const s = DOM[demDom++]; s.visible = true; s.position.set(...p); s.scale.set(co, co, 1); s.material.opacity = mo; s.material.color.set(mau); s.material.rotation = xoay; };
/** Quầng sáng vàng khi quả nứt. */
const QUANG = new THREE.PointLight(0xffe0ae, 0, 2.2, 1.6); S.add(QUANG);

// ==================== ĐỒ NGHỀ DIỄN ====================
const smooth = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);
/** Nội suy mềm qua các mốc [giây, giá trị]. */
const kf = (t, ...m) => { if (t <= m[0][0]) return m[0][1]; for (let i = 1; i < m.length; i++) if (t <= m[i][0]) return mix(m[i - 1][1], m[i][1], smooth((t - m[i - 1][0]) / (m[i][0] - m[i - 1][0]))); return m[m.length - 1][1]; };
const nay = (t, t0, a = 1, w = 26, k = 7) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * k) * sin((t - t0) * w)), rung = (t, a, w = 50) => a * (sin(t * w) + 0.5 * sin(t * w * 1.7 + 1));
const tieng = (t, ai) => { for (const [id, t0] of LOI) if (ai.includes(id) && t >= t0 && t < t0 + BD[id].d) { const e = BD[id].e, i = (t - t0) * 30, a = Math.floor(i), k = i - a; return max(0.02, lerp(e[a] ?? 0, e[a + 1] ?? 0, k)); } return 0; };
/** Miệng khi đang nói; kieu: 'noi' thường, 'toe' vừa cười vừa nói, 'het' gào. */
const noi = (t, ids, kieu = 'noi') => { const a = tieng(t, ids); if (!a) return {}; return kieu === 'toe' ? { mieng: 'toe', ha: 0.55 + 0.75 * a } : kieu === 'het' ? { mieng: 'het', ha: 0.4 + 0.85 * a } : { mieng: 'noi', ha: 0.95 * a }; };
const nhai = (t) => ({ mieng: 'noi', ha: 0.1 + 0.26 * abs(sin(t * 11)) });
const vao = (n, p) => { n.than.updateWorldMatrix(true, false); return n.than.worldToLocal(new V3(...p)).toArray(); }, raNg = (n, p) => { n.than.updateWorldMatrix(true, false); return n.than.localToWorld(new V3(...p)).toArray(); };
/** Hiện một đạo cụ, đặt chỗ, xoay lần lượt quanh các trục. */
const hien = (ten, p, ...xoay) => { const o = DC[ten]; o.visible = true; if (p) o.position.set(...p); o.quaternion.identity(); for (const [tr, a] of xoay) o.quaternion.premultiply(q1.setFromAxisAngle(tr, a)); return o; };
const dangSau = (n, spec, f) => { n.dung(spec); n.dung({ ...spec, ...f(n.mieng()) }); };
/** Góc cổ để mặt nhìn theo fwd, đỉnh đầu theo up (trong toạ độ người), với thân đang nghiêng như spec. */
const huongDau = (spec, fwd, up = [0, 1, 0]) => { const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, spec.pelvisYaw ?? 0, spec.pelvisLean ?? 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(spec.roll ?? 0, spec.twist ?? 0, spec.lean ?? -0.02))), x = dv(fwd), z = dv(cheo(x, up)), y = cheo(z, x), m = new THREE.Matrix4().makeBasis(new V3(...x), new V3(...y), new V3(...z)), e = new THREE.Euler().setFromQuaternion(q.invert().multiply(new THREE.Quaternion().setFromRotationMatrix(m))); return { headRoll: e.x, headYaw: e.y, headPitch: e.z }; };
/** Mặt hướng về một điểm trong thế giới; k: mức quay (0 giữ nguyên thẳng trước). */
const nhinVe = (n, spec, p, k = 1, up) => { n.dung(spec); n.group.updateWorldMatrix(true, true); const a = n.than.worldToLocal(n.dau.getWorldPosition(new V3())).toArray(), d = dv(tru(vao(n, p), a)); return huongDau(spec, dv(mix([1, 0, 0], d, k)), up); };
/** Cái lắc đầu ngán ngẩm của bà ở giây 19; cuối phim Nam làm lại y hệt. s: giây tính từ lúc bắt đầu lắc. */
const lacDau = (s) => { const k = kf(s, [0, 0], [0.12, 1], [0.8, 0.85], [1.16, 0]); return { headYaw: 0.44 * k * sin(s * 10.4), headPitch: -0.08 * kf(s, [0, 0], [0.2, 1]), headRoll: 0.07 * k * sin(s * 10.4 + 0.7) }; };
/** Miệng nói "à lôi/lối": à há thường, "lô/lố" chúm tròn, rồi khép dần. a, b: giây trong câu lúc vào vần "ô" và lúc hết; to: độ mở. */
const mieng_ = (t, id, a, b, to) => { const u = t - LOI.find((q) => q[0] === id)[1], g = tieng(t, [id]); return !g ? {} : u < a ? { mieng: 'noi', ha: 0.75 * to } : u < b ? { mieng: 'o', ha: (0.6 + 0.35 * g) * to } : { mieng: 'noi', ha: 0.8 * g * to }; };
const OM = (s) => ({ F: [0.25, 0.1, -s], P: [-1, 0, -s * 0.2], kieu: 'xoe' }), NHON = { F: [-0.1, 0.42, -0.9], P: [-0.95, -0.3, 0], kieu: 'cam' };
/** Ngồi ghế cao h. */
const ngoiGhe = (h, o) => ({ pelvis: [0, h + 0.085, 0], lean: -0.05, gapThem: 1, feet: { left: [0.4, 0, -0.13, 0, 0.18], right: [0.44, 0, 0.13, 0, 0.18] }, knees: { left: [0.5, 1, -0.1], right: [0.5, 1, 0.1] }, hands: { left: [0.34, h + 0.2, -0.13], right: [0.34, h + 0.2, 0.13] }, ban: { left: { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' }, right: { F: [1, -0.2, -0.1], P: [0, -1, 0], kieu: 'tha' } }, ...o });
/** Quỳ thẳng trên hai gối; y: độ cao hông (0,47 là quỳ thẳng, 0,3 là ngồi lên gót). */
const quy = (o = {}, y = 0.47) => ({ pelvis: [0, y, 0], lean: -0.04, gapThem: 0.6, feet: { left: [-0.37, 0.0, -0.13, -1.15, 0.1], right: [-0.37, 0.0, 0.13, -1.15, 0.1] }, knees: { left: [0.62, -1, -0.24], right: [0.62, -1, 0.24] }, ...o });
/** Hai tay nắm một cây dài: c giữa hai tay, D hướng cây (trong toạ độ người). */
const namHai = (c, D, { cach = 0.2, tren = 'right', tua = 0.45, vai = [0, 1.3, 0], cho } = {}) => {
  const d = dv(D), ref = dv(tru(c, vai)); let f = cong(ref, d, -cham(ref, d)); if (Math.hypot(...f) < 0.12) f = cong([0.3, 1, 0], d, -cham([0.3, 1, 0], d)); f = dv(f); const F = dv(cong(f, d, tua)), P = cheo(d, f), hands = {}, ban = {}, elbows = {};
  for (const [side, s] of [['left', -1], ['right', 1]]) { hands[side] = cong(c, d, side === tren ? cach / 2 : -cach / 2); ban[side] = { F, P: P.map((v) => v * s), kieu: 'nam', neo: [0.07, 0.024] }; elbows[side] = cho?.[side] ?? [-0.25, -0.75, s * 0.85]; }
  return { hands, ban, elbows, goc: cong(c, d, -cach / 2 - 0.13), d };
};
/** Một tay (s: -1 trái, 1 phải) nắm cây chạy theo hướng D. */
const namMot = (s, D, ref = [1, 0, 0], tua = 0.3) => { const d = dv(D), f = dv(cong(ref, d, -cham(ref, d))); return { F: dv(cong(f, d, tua)), P: cheo(d, f).map((v) => v * s), kieu: 'nam', neo: [0.07, 0.024] }; };
/** Kéo cả thân cho tâm đầu tới điểm den (thế giới). */
const keoDau = (n, spec, den, k = 1) => { n.dung(spec); n.group.updateWorldMatrix(true, true); const a = vao(n, n.dau.getWorldPosition(new V3()).toArray()), d = tru(vao(n, den), a); n.dung({ ...spec, pelvis: cong(spec.pelvis, d, k) }); };
/** Điểm trong thế giới ra toạ độ chữ 1080x1920 của khung vừa vẽ. */
const chieu = (p) => { const v = new V3(...p).project(cam); return [(v.x + 1) * 540, (1 - v.y) * 960]; };
const datGay = (ten, goc, d) => { const o = DC[ten]; o.visible = true; o.position.set(...goc); o.quaternion.setFromUnitVectors(trucY, new V3(...d)); };
const cungHuong = (a, b, k) => { const g = Math.acos(kep(cham(a, b), -1, 1)), s = sin(g); return s < 1e-5 ? a : dv(a.map((v, i) => (v * sin((1 - k) * g) + b[i] * sin(k * g)) / s)); };
/** Nhịp gậy: 0 giơ cao, 1 chạm đất, âm là lấy đà. ds: các giây chạm. */
const nhipDap = (t, ds, giang = 0.135, nhac = 0.27) => { let k = 0; for (const h of ds) { const s = t - h; if (s < -giang - 0.12 || s > nhac) continue; if (s < -giang) k = min(k, -0.16 * sin(((s + giang + 0.12) / 0.12) * PI)); else if (s <= 0) k = max(k, ((s + giang) / giang) ** 1.6); else k = max(k, s < 0.05 ? 1 - 2.2 * s : 0.89 * (1 - smooth((s - 0.05) / (nhac - 0.05)))); } return k; };
/** Một người vung gậy: k nhịp, hit điểm chạm (thế giới), ben: +1 vung bên phải người ấy, -1 bên trái. */
const vung = (n, gay, k, hit, ben, o = {}) => {
  const a = kep(k), h = vao(n, hit), c = cong(mix([0.13, 1.57 + 0.05 * max(0, -k) * 6, ben * 0.27], [0.43, 0.97, ben * 0.03], a), [1, 0, 0], 0.13 * sin(a * PI)), d = cungHuong(dv([-0.42 + 0.5 * min(0, k), 0.84, ben * 0.34]), dv(tru(h, [0.43, 0.97, ben * 0.03])), a);
  const g = namHai(c, d, { tren: ben > 0 ? 'right' : 'left', cho: { left: [lerp(0.25, -0.35, a), -0.6, -0.9], right: [lerp(0.25, -0.35, a), -0.6, 0.9] } }); datGay(gay, g.goc, g.d);
  const { lean = 0, headPitch = 0, headYaw = 0, headRoll = 0, gap = 1, ...rest } = o;
  n.dung({ pelvis: [lerp(-0.02, 0.05, a), 0.892 - 0.07 * a, 0], lean: lerp(0.07, -0.4, a) * gap + lean, twist: lerp(-ben * 0.34, ben * 0.12, a), headPitch: lerp(-0.12, 0.2, a) + headPitch, headYaw: lerp(ben * 0.3, -ben * 0.06, a) + headYaw, headRoll: lerp(ben * 0.05, 0, a) + headRoll, feet: { left: [ben > 0 ? 0.16 : -0.12, 0, -0.17, 0, 0.3], right: [ben > 0 ? -0.12 : 0.16, 0, 0.17, 0, 0.3] }, hands: g.hands, ban: g.ban, elbows: g.elbows, ...rest });
};
/** Giữ gậy khựng trên không, ngọn gậy ở điểm ngon (thế giới). */
const khung_ = (n, gay, ngon, ben, o = {}, c = [0.3, 1.3, ben * 0.14]) => { const g = namHai(c, tru(vao(n, ngon), c), { tren: ben > 0 ? 'right' : 'left' }); datGay(gay, g.goc, g.d); n.dung({ lean: -0.08, hands: g.hands, ban: g.ban, elbows: g.elbows, feet: { left: [ben > 0 ? 0.16 : -0.12, 0, -0.16, 0, 0.3], right: [ben > 0 ? -0.12 : 0.16, 0, 0.16, 0, 0.3] }, ...o }); };
/** Chống gậy xuống đất bằng một tay, đứng xem. */
const chongGay = (n, gay, ben, o = {}) => { const s = ben, T = [0.24, 0.98, s * 0.34], d = dv([0.04, 1, s * 0.03]); datGay(gay, [T[0] - d[0] * 0.98, 0.01, T[2] - d[2] * 0.98], d); const side = s > 0 ? 'right' : 'left'; n.dung({ hands: { [side]: T, ...(o.hands ?? {}) }, ban: { [side]: { F: [1, 0, 0], P: [0, 0, -s], kieu: 'nam', neo: [0.07, 0.024] }, ...(o.ban ?? {}) }, elbows: { [side]: [-0.5, -0.8, s * 0.4], ...(o.elbows ?? {}) }, ...Object.fromEntries(Object.entries(o).filter(([k]) => !['hands', 'ban', 'elbows'].includes(k))) }); };
const trauNet = ({ mi = -0.1, duoi = 0.26, may = 0, ham = null, co = true } = {}) => { const b = trau.rig; for (const l of b.upperLids) l.rotation.x = mi; for (const l of b.lowerLids) l.rotation.x = duoi; b.eyebrows.forEach((e) => { const s = e.side ?? (e.pivot.position.x < 0 ? -1 : 1); e.pivot.rotation.z = s * may; e.pivot.position.y = e.baseY - abs(may) * 0.02; }); if (ham !== null) b.jawPivot.rotation.set(ham, 0, 0); b.grassGroup.visible = co; };
let mayQuay = null; const TAM = (n) => n.tamMat().toArray();
const quayPhim = (t, p, l, fov = 34, { tay = 1, rg = 0 } = {}) => { const a = 0.006 * tay; mayQuay = { p: [p[0] + a * sin(t * 1.9) + rung(t, rg), p[1] + a * sin(t * 2.3 + 1) + rung(t + 9, rg, 61), p[2]], l: [l[0] + a * sin(t * 1.3 + 2) + rung(t + 3, rg, 47) * 0.6, l[1] + a * sin(t * 1.7), l[2]], fov }; };
/** Độ rung máy sau mỗi nhát gậy. */
const rungDap = (t, ds, a = 0.012) => ds.reduce((m, h) => max(m, t >= h && t < h + 0.2 ? a * (1 - (t - h) / 0.2) : 0), 0);
/** Vụn gai và bụi bắn lên ở nhát gần nhất. */
const vunBay = (t, ds, p, ten = 'vun') => { const h = ds.filter((x) => x <= t).pop(); if (h === undefined || t - h > 0.5) return; DC[ten].visible = true; DC[ten].userData.bay(t - h, p, { luc: 1.5, dai: 0.5, cao: 2.4 }); const s = (t - h) / 0.5; for (let i = 0; i < 3; i++) dom([p[0] + (i - 1) * 0.16 * (0.4 + s), p[1] + 0.05 + 0.12 * s, p[2] + 0.12 * (i % 2)], 0.16 + 0.4 * s, 0.3 * (1 - s)); };
/** Một con "nhím" ở chỗ p, mắt nhìn về ống kính (yaw), góc lăn a quanh trục ngang. */
const nhim = (i, p, { yaw = 0, lan = 0, ngua = -0.12, nghieng = 0, co = 1.18 } = {}) => { const o = hien(typeof i === 'number' ? `nhim${i}` : i, p, [trucX, ngua + lan], [trucZ, nghieng], [trucY, yaw]); o.scale.setScalar(co); return o; };
const HD_ONG = [-0.66, -0.4, 0.36], HD_BA = [0.66, -0.4, -0.36], HIT_O = [-0.15, 0.3, 0.86], HIT_B = [0.15, 0.3, 0.86], DONG = [0, 0, 0.92];
const dong = (t, ds, p = DONG) => { hien('dong', p); DC.dong.userData.dap(t, ds); };
const nhat = (ds, hit, luc = 1, p = DONG) => ds.map((h) => [h, hit[0] - p[0], hit[2] - p[2], luc]);
const nang = (tam, rr, huong, o) => VUON.nang(tam, rr, huong, { phu: 1.15, ...o });

/** Khung mở đầu và khung kết, cùng góc máy. ai: người đi xe; s: giây riêng tính từ đầu cảnh. */
function phanhKit(t, s, nguoi, xeDi, id) {
  const v = 7, b0 = 0.2, T = 0.33, x0 = -2.62, x = s < b0 ? x0 + v * s : x0 + v * b0 + v * (min(s, b0 + T) - b0) - (v / (2 * T)) * (min(s, b0 + T) - b0) ** 2, dung = ss(b0 + T - 0.04, b0 + T + 0.12, s), chui = kf(s, [b0, 0], [b0 + 0.12, 0.13], [b0 + T, 0.15], [b0 + T + 0.14, 0]) + nay(s, b0 + T + 0.12, -0.03, 24, 9);
  xeDi.group.visible = nguoi.group.visible = true; datXe(xeDi, g0, x, DUONG.z + 0.25, PI / 2 - 0.16 * ss(b0, b0 + T, s), { pitch: chui, lift: 0.625 * sin(max(0, chui)) }); xeDi.set({ t, steer: 0.22 * ss(b0, b0 + T, s), wheelSpin: x / 0.26, speed: s < b0 ? 45 : 0, frontBrake: s > b0 && s < 1 ? 1 : 0, rearBrake: s > b0 && s < 1 ? 1 : 0, headlight: false });
  const nhin = kf(s, [b0 + T - 0.05, 0], [b0 + T + 0.14, 1]), a = tieng(t, [id]), chi = kf(s, [1.5, 0], [1.66, 1]), giat = rungDap(t, [...DAP.ong1, ...DAP.nam2], 1);
  nguoi.mu(true); nguoi.cuoi(xeDi, { t, chop: 0, expression: nhin > 0.5 ? 'panicked' : 'happy', headYaw: -0.86 * nhin, twist: -0.4 * nhin, eyeLookY: -0.008 * nhin, eyeLookZ: 0.004 * nhin, headPitch: 0.0 - 0.05 * giat * nhin, headRoll: 0.05 * sin(t * 9) * nhin, leanPitch: -0.16 * dung + 0.1 * chui, speed: s < b0 ? 45 : 0, leftFootDown: dung, mieng: a ? 'het' : nhin > 0.5 ? 'o' : null, ha: a ? 0.45 + 0.8 * a : 0.9,
    tayRieng: chi > 0.02 ? { right: { T: mix([0.32, 1.02, 0.36], [0.12, 1.27 + 0.03 * sin(t * 20), 0.6], chi), F: dv([0.25, -0.12, 1]), P: [0, -1, 0.1], kieu: 'tro', cho: [-0.4, -0.8, 0.3] } } : {} });
  for (let i = 0; i < 12; i++) { const e = b0 + i * 0.034, q = s - e; if (q < 0 || q > 0.75 || e > b0 + T + 0.06) continue; const xx = x0 + v * b0 + v * (e - b0) - (v / (2 * T)) * (e - b0) ** 2 - 0.6; dom([xx - 0.25 * q, 0.1 + 0.34 * q, DUONG.z + 0.42 + 0.12 * bam(i)], 0.22 + 0.85 * q, 0.62 * (1 - q / 0.75), 0xe9dcc4, i); }
  const z = kf(s, [0.84, 0], [1.14, 1]), m = TAM(nguoi), p = 0.12 * ss(1.2, 3, s); const A = [[0, 1.06, 4.5], [0, 1.0, 0]], B = [[0.3, 1.598, -2.42 - p], [m[0] + 0.02, m[1] - 0.022, m[2]]]; quayPhim(t, mix(A[0], B[0], z), mix(A[1], B[1], z), lerp(47, 37, z), { tay: 0.6, rg: rungDap(t, id === 'k1' ? DAP.nam2 : [...DAP.ong1, ...DAP.ba1], z > 0.5 ? 0.006 : 0.012) });
  nang(z > 0.5 ? [0, 0.6, DUONG.z + 0.2] : [0, 0.4, 0.2], z > 0.5 ? 2.4 : 2.2);
}

// ==================== CÁC CẢNH ====================
// mỗi cảnh: [bắt đầu, kết thúc, hàm(t, u)] với u là giây tính từ đầu cảnh
const CANH = [
  [0, 3, (t) => { // ông bà đập nhím, Nam phanh kít ngoài đường
    const ko = nhipDap(t, DAP.ong1), kb = nhipDap(t, DAP.ba1); for (const n of [ong, ba]) n.group.visible = true; ong.dat(g0, ...HD_ONG); ba.dat(g0, ...HD_BA);
    vung(ong, 'gayOng', ko, HIT_O, 1, { t, chop: 0, expression: 'focused', ...(ko > 0.5 ? { mieng: 'nhan' } : {}) }); vung(ba, 'gayBa', kb, HIT_B, -1, { t: t + 1, chop: 0, expression: 'focused', ...(kb > 0.5 ? { mieng: 'nhan' } : {}) });
    dong(t, [...nhat(DAP.ong1, HIT_O), ...nhat(DAP.ba1, HIT_B)]); vunBay(t, DAP.ong1, HIT_O); vunBay(t, DAP.ba1, HIT_B, 'vun2');
    [[0, -0.12, [-0.45, 2.5, 0.75]], [1, 4 / 15, [0.5, 2.7, 0.85]], [2, 8 / 15, [-0.75, 2.3, 0.6]], [3, 12 / 15, [0.7, 2.4, 0.5]]].forEach(([i, h, v]) => { if (t < h) return; const [x, y, z, a] = HD.nayLan(t - h, [i % 2 ? 0.16 : -0.16, 0.34, 1.0], v); nhim(i, [x, y, z], { lan: a * 0.5 * (y > 0.12 ? 1 : 0.2), yaw: 0.2 * (i % 2 ? -1 : 1) }); });
    phanhKit(t, t, nam, xe, 'n1');
  }],
  [3, 4.55, (t) => { // cận nhím nảy tung, bà giục ông
    const D_O = DAP.ong2, D_B = DAP.ba2, ko = nhipDap(t, D_O), kb = nhipDap(t, D_B), g = tieng(t, ['b1']); for (const n of [ong, ba]) n.group.visible = true; ong.dat(g0, -0.72, -0.35, 0.42); ba.dat(g0, 0.4, -0.38, -0.26);
    vung(ong, 'gayOng', ko, HIT_O, 1, { t, expression: 'wince' }); vung(ba, 'gayBa', kb, HIT_B, -1, { t, expression: g ? 'surprised' : 'squinting', headYaw: g ? -0.42 : 0, headPitch: 0.06, ...noi(t, ['b1']) });
    dong(t, [...nhat(D_O, HIT_O, 1.25), ...nhat(D_B, HIT_B, 1.25)]); vunBay(t, D_O, HIT_O); vunBay(t, D_B, HIT_B, 'vun2');
    [[0, D_O[0] - 0.05, [-0.18, 0.34, 1.05], [-0.3, 2.9, 0.8]], [1, D_B[0], [0.1, 0.34, 1.05], [-0.1, 2.0, 1.15]], [2, D_O[1], [-0.16, 0.34, 1.05], [-0.42, 3.0, 0.7]], [3, D_B[1], [0.3, 0.34, 1.0], [0.75, 1.9, 0.8]], [4, D_O[2], [-0.16, 0.34, 1.05], [-0.1, 2.5, 1.0]]].forEach(([i, h, p, v]) => { if (t < h) return; const [x, y, z, a] = HD.nayLan(t - h, p, v); nhim(i, [x, y, z], { lan: a * 0.6, yaw: -0.1, co: 1.25 }); });
    nang([0, 0.4, 0.5], 2); quayPhim(t, [-0.02, 0.58, 2.62], [0.14, 0.95, 0], 47, { rg: rungDap(t, [...D_O, ...D_B], 0.018) });
  }],
  [4.55, 7, (t) => { // ông với con nhím cứng đầu, nhát cuối nó nhảy lên mũ ông
    const D = DAP.ong3, k = nhipDap(t, D, 0.16, 0.36), Q = [0.12, 0.092, 1.12], g = tieng(t, ['o1']); ong.group.visible = ba.group.visible = true; ong.dat(g0, -0.36, -0.12, 0.35); const lenMu = kf(t, [D[2], 0], [D[2] + 0.5, 1]), sau = t > D[2] + 0.5;
    const spec = { t, expression: sau ? 'ngan' : t > D[0] && t < D[1] - 0.2 ? 'surprised' : 'squinting', headYaw: -0.05, headRoll: 0.04 * sin(t * 7), eyeLookY: sau ? 0.02 : -0.004, ...noi(t, ['o1']) }; vung(ong, 'gayOng', sau ? 0.35 : k, [Q[0], 0.16, Q[2]], 1, spec);
    ong.group.updateWorldMatrix(true, true); const m = ong.khan.localToWorld(new V3(-0.02, 0.235, 0.012)).toArray(), h = D.filter((x) => x <= t).pop();
    if (t > D[2]) { const u = min(1, (t - D[2]) / 0.5), p = mix(Q, m, u); p[1] += 1.5 * u * (1 - u); nhim('be', p, { lan: (1 - u) * 9, yaw: 0.16, co: 1.2, ngua: -0.05 + 0.02 * nay(t, D[2] + 0.5, 6) }); DC.be.scale.y = 1.2 * (1 - 0.18 * abs(nay(t, D[2] + 0.5, 1, 20, 9))); } else { const u = h === undefined ? 9 : t - h, T = 0.62, y = u < T ? 2.7 * (u / T) * (1 - u / T) : u < T + 0.22 ? 0.22 * ((u - T) / 0.22) * (1 - (u - T) / 0.22) * 4 * 0.5 : 0; nhim('be', [Q[0], Q[1] + y, Q[2]], { lan: u < T ? (u / T) * 4 * PI : 0, yaw: -0.12 + 0.1 * sin(t * 5), nghieng: u > T ? nay(u, T, 0.2, 20, 5) : 0, co: 1.25 }); if (u < 0.09) DC.be.scale.y = 0.72; }
    ba.dat(g0, 1.02, -0.75, -0.5); vung(ba, 'gayBa', nhipDap(t, [4.67, 5.2, 5.73, 6.27, 6.8]), [0.62, 0.3, 0.32], -1, { t, expression: 'focused' }); dong(t, [4.67, 5.2, 5.73, 6.27, 6.8].map((x) => [x, 0, 0, 0.8]), [0.72, 0, 0.35]); vunBay(t, D, [Q[0], 0.1, Q[2]]);
    nang([0, 0.6, 0.5], 2); const z = kf(t, [D[2], 0], [D[2] + 0.42, 1]); quayPhim(t, mix([0.42, 0.52, 3.15], [0.16, 1.12, 2.55], z), mix([-0.06, 0.74, 0.3], [-0.24, 1.42, -0.1], z), lerp(43, 38, z), { rg: rungDap(t, D, 0.02) });
  }],
  [7, 11, (t) => { // Nam quỳ trượt vào che, hai cây gậy khựng giữa trời
    const z = kf(t, [7.0, -1.7], [7.34, 0.16]), dung = ss(7.28, 7.42, t), im = ss(9.05, 9.2, t); for (const n of [nam, ong, ba]) n.group.visible = true; nam.mu(true); ong.dat(g0, -0.74, -0.42, 0.44); ba.dat(g0, 0.74, -0.42, -0.44);
    const run = 0.012 * (1 - 0.5 * im) * dung, ha = kf(t, [7.0, 0.5], [7.3, 0]), liec = kf(t, [9.35, 0], [9.6, 1], [10.15, 1], [10.35, 0]);
    khung_(ong, 'gayOng', [-0.06 + rung(t, run), 1.63 + ha + rung(t + 4, run, 57), 0.24], 1, { t, chop: im, expression: t < 9.05 ? 'surprised' : 'ngan', headYaw: lerp(0.05, 0.55, liec), headPitch: lerp(-0.16, 0.02, liec), headRoll: 0.05 * liec }, [0.3, 1.3, 0.16]);
    khung_(ba, 'gayBa', [0.06 + rung(t + 2, run), 1.7 + ha + rung(t + 6, run, 53), 0.2], -1, { t: t + 0.7, chop: im, expression: t < 9.05 ? 'surprised' : 'tinhBo', headYaw: lerp(-0.05, -0.55, liec), headPitch: lerp(-0.16, 0.06, liec) }, [0.3, 1.38, -0.16]);
    nam.dat(g0, 0, z, 0); const he = tieng(t, ['n2']), mo = ss(9.5, 9.6, t); nam.dung(quy({ t, chop: 0, expression: t < 9.1 ? 'panicked' : mo > 0.5 ? 'wince' : 'dang', eyeLookY: mo * 0.02, lean: lerp(0.3, 0.02, dung) - 0.03 * sin(t * 13) * he, headPitch: 0.05 + 0.04 * sin(t * 9) * he, headYaw: 0.28 * sin((t - 7.3) * 5) * (t < 9.05 ? dung : 0), headRoll: 0.05 * sin(t * 7) * (1 - im), ...noi(t, ['n2'], 'het'), hands: { left: [0.1, 1.02 + 0.03 * sin(t * 19) * (1 - im), -0.64], right: [0.1, 1.02 + 0.03 * cos(t * 19) * (1 - im), 0.64] }, elbows: { left: [-0.4, -0.8, -0.3], right: [-0.4, -0.8, 0.3] }, ban: { left: { F: [0.05, 0.35, -1], P: [1, 0, 0], kieu: 'xoe' }, right: { F: [0.05, 0.35, 1], P: [1, 0, 0], kieu: 'xoe' } } }));
    for (let i = 0; i < 14; i++) { const e = 7.0 + i * 0.03, q = t - e; if (q < 0 || q > 0.8) continue; const zz = kf(e, [7.0, -1.7], [7.34, 0.16]); dom([(i % 2 ? 0.16 : -0.16) + 0.3 * (bam(i) - 0.5) * q, 0.06 + 0.3 * q, zz - 0.2], 0.2 + 0.75 * q, 0.55 * (1 - q / 0.8)); }
    dong(t, []); // con cứng đầu còn trên mũ ông, tới 10,2 giây thì trượt rơi
    ong.group.updateWorldMatrix(true, true); const m = ong.khan.localToWorld(new V3(-0.02, 0.235, 0.012)).toArray(), f = MOC.rotMu, tr = ss(f - 0.45, f, t), a0 = [m[0] + 0.02 + 0.11 * tr, m[1] - 0.03 * tr, m[2] + 0.1 * tr]; if (t < f) nhim('be', a0, { yaw: 0.2, nghieng: -0.5 * tr, co: 1.2 }); else { const [x, y, zz, a] = HD.nayLan(t - f, a0, [0.12, 0.1, 0.55], { no: 0.34 }); nhim('be', [x, y, zz], { lan: a * 0.8, yaw: 0.2, co: 1.2 }); }
    nang([0, 0.6, 0.1], 2.1); quayPhim(t, [0, 1.1, lerp(4.3, 4.05, ss(7.4, 9, t)) - 0.12 * im], [0, 1.0, 0], 44, { tay: im ? 0.2 : 0.8, rg: abs(nay(t, 7.34, 0.03)) + 0.004 * he });
  }],
  [11, 16, (t) => { // ôm một con vào lòng, thương... rồi đau
    const G = MOC.gai, dau = t >= G, nh = kf(t, [12.95, 0], [13.1, 1]), he = tieng(t, ['n4']), nhay = dau ? 0.13 * abs(sin((t - G) * 9.5)) * kf(t, [15.2, 1], [15.5, 0]) : 0, ru = sin((t - 11) * 3.1), tay = kf(t, [14.42, 0], [14.62, 1]), lac = kf(t, [14.62, 0], [14.7, 1], [15.3, 1], [15.42, 0]), roi = t >= MOC.vut, thoi = kf(t, [15.45, 0], [15.62, 1]);
    for (const n of [nam, ong, ba]) n.group.visible = true; nam.mu(true); nam.dat(g0, 0, 0.2, 0); ong.dat(g0, -0.5, -0.72, 0.3); ba.dat(g0, 0.5, -0.66, -0.3); const kinh = dau ? { expression: 'wince', headPitch: 0.02 } : { expression: 'ngan', headPitch: -0.14 };
    chongGay(ong, 'gayOng', 1, { t, headYaw: 0.1, ...kinh, headRoll: 0.08 }); chongGay(ba, 'gayBa', -1, { t: t + 1, headYaw: -0.1, ...kinh, ...(dau ? {} : { expression: 'tinhBo' }), headRoll: -0.08 });
    const E = t < 12.95 ? 'relieved' : t < 13.32 ? 'ngan' : !dau ? 'dang' : 'panicked', c = [0.215, 0.8 + (dau ? nhay : 0), 0], vut = [0.34 + 0.05 * sin(t * 50) * lac, 1.06 + nhay + 0.17 * sin(t * 34) * lac, 0.42 + 0.1 * cos(t * 34) * lac];
    const xoa = 0.05 * sin((t - 11) * 7.4) * (1 - nh), kL = dau ? kf(t, [G, 0], [G + 0.12, 1]) : 0, do_ = mix(cong(c, [0.022, -0.112, 0.01]), [0.2, 0.78 + nhay, -0.13], kL), dau_ = mix(cong(c, [-0.025, Math.sqrt(0.128 ** 2 - xoa * xoa) - 0.004, xoa + 0.01]), [0.21, 0.8 + nhay, 0.13], kL), R = roi ? mix([0.36, 1.1, 0.4], [0.27, 0.9 + 0.012 * sin(t * 30), 0.06], thoi) : mix(dau_, vut, tay), xoe = dau ? kf(t, [G, 0], [G + 0.12, 1], [14.3, 1], [14.45, 0]) : 0, buong = dau ? max(xoe, tay * 0.75) : 0, hL = mix(do_, [0.06, 1.1 + nhay + 0.04 * sin(t * 40), -0.52], buong), hR = mix(R, [0.06, 1.1 + nhay + 0.04 * cos(t * 40), 0.52], xoe);
    const xoay = (F0, P0, F1, P1, k) => ({ F: dv(mix(F0, F1, k)), P: dv(mix(P0, P1, k)) }), kR = tay, neo = kL < 1 ? [lerp(0.078, 0.043, kL), 0.02 * (1 - kL)] : undefined;
    const bL = { ...xoay([0.3, 0.06, 0.95], [-0.1, 1, -0.05], [0.1, 0.8, -0.6], [1, 0, 0.1], kL), kieu: kL > 0.4 ? 'xoe' : 'tha', neo }, bR = kR > 0 ? { ...xoay([0.1, 0.8, 0.6], [1, 0, -0.1], [0.35, 0.8, 0.3], [0.5, -0.1, -0.85], kR), kieu: 'xoe' } : { ...xoay([0.22, -0.05 - xoa * 3, -0.97], [-0.05, -1, 0.05 - xoa * 3], [0.1, 0.8, 0.6], [1, 0, -0.1], kL), kieu: kL > 0.4 ? 'xoe' : 'tha', neo };
    const spec = quy({ t, chop: 0, expression: E, lean: dau ? 0.05 * sin(t * 21) : -0.06 + 0.02 * nh, roll: dau ? 0.07 * sin(t * 17) * (1 - thoi) : 0.07 * ru * (1 - nh), headRoll: dau ? 0.1 * sin(t * 19) * (1 - thoi) : lerp(0.2 + 0.03 * ru, 0, nh) + (t > 13.32 && !dau ? rung(t, 0.022, 60) : 0), headPitch: dau ? (t < 14.3 ? 0.14 : t < 14.62 ? -0.2 : lerp(0.06, -0.2, thoi)) : lerp(-0.2, 0.02, nh), headYaw: dau && t > 14.6 ? -0.32 * (1 - 0.6 * thoi) : 0, ...(t < 12.95 ? noi(t, ['n3']) : {}), ...(dau && t < 15.45 ? { mieng: 'het', ha: 0.5 + 0.8 * he } : {}), ...(thoi > 0.6 ? { mieng: 'o', ha: 0.42 + 0.12 * sin(t * 30), eyeLookY: -0.012 } : {}), hands: { left: hL, right: hR }, elbows: { left: [-0.35, -0.8, -0.6], right: mix([-0.3, -0.45, 0.85], [-0.35, -0.8, 0.6], kL) }, ban: { left: bL, right: roi ? { F: [-0.25, 0.75, -0.55], P: [-0.7, 0, 0.6], kieu: 'xoe' } : bR } }, 0.47 + nhay);
    nam.dung(spec); if (!roi) { nam.group.updateWorldMatrix(true, true); const b = mix(raNg(nam, c), nam.banTay.right.localToWorld(new V3(0.06, -0.1, 0)).toArray(), ss(0.25, 0.8, tay)); nhim('be', b, { yaw: 0.1, ngua: -0.3 + 0.05 * ru, nghieng: tay > 0.5 ? 0.6 * sin(t * 34) : 0.1 * ru, co: 1.15 }); } else { const u = t - MOC.vut; nhim('be', [-0.45 - 3.2 * u, 1.15 + 2.4 * u - 4.9 * u * u, 0.75 + 1.2 * u], { lan: u * 20 }); }
    if (thoi > 0.6) for (let i = 0; i < 3; i++) { const q = ((t * 3 + i / 3) % 1), p = raNg(nam, [0.25 + 0.1 * q, 1.02 - 0.06 * q, 0.02 + 0.04 * q]); dom(p, 0.05 + 0.13 * q, 0.5 * (1 - q), 0xffffff, i); }
    const zm = dau ? kf(t, [G, 0], [G + 0.13, 1], [14.3, 1], [14.6, 0.15]) : 0, za = ss(11, 13.7, t); nang([0, 0.7, 0.2], 1.6); quayPhim(t, mix([0.1, 1.13, 3.0 - 0.45 * za], [0.02, 1.26, 1.85], zm), mix([0, 0.995, 0.2], [0, 1.27, 0.2], zm), lerp(35, 33, zm), { tay: 0.5, rg: dau && t < 15.4 ? 0.006 + 0.012 * he : 0 });
  }],
  [16, 21, (t) => { // áp tai nghe tim, đường thẳng băng; bà nhìn Nam, nhìn ông, lắc đầu ngán ngẩm, nói khẽ "À lôi…"
    const xong = ss(18.85, 19.1, t), T = [0, 0, 1.62], Q = [0, 0.312, 1.62]; for (const n of [nam, ong, ba]) n.group.visible = true; nam.mu(true); hien('thot', T); nhim('be', Q, { yaw: 0.05, co: 1.2 });
    ong.dat(g0, lerp(-0.42, -0.33, xong), -0.1, 0.2); ba.dat(g0, lerp(0.4, 0.34, xong), -0.02, -0.2); const lac = t - MOC.lac, lc = lacDau(lac), qua = kf(t, [19.38, 0], [19.54, 1], [19.74, 1], [19.92, 0]), dap_ = kf(t, [19.46, 0], [19.62, 1], [20.24, 1], [20.46, 0]);
    chongGay(ong, 'gayOng', 1, { t, expression: xong > 0.5 ? 'tinhBo' : 'ngan', headYaw: 0.08 + 0.5 * dap_, eyeLookZ: -0.006 * dap_, headPitch: lerp(-0.24, -0.2, xong) + 0.14 * dap_ - 0.05 * sin((t - 20.46) * 9) * kf(t, [20.46, 0], [20.56, 1], [20.95, 0.4]) });
    chongGay(ba, 'gayBa', -1, { t: t + 1, chop: lac > -0.1 ? 0 : 1, expression: lac > 0 ? 'chan' : 'tinhBo', lean: -0.02 - 0.05 * kf(t, [MOC.lac, 0], [MOC.lac + 0.35, 1]), headYaw: -0.08 - 0.62 * qua + lc.headYaw, eyeLookZ: 0.007 * qua, eyeLookY: -0.007 * xong * (1 - qua) * (lac < 0 ? 1 : 0.4), headPitch: lerp(-0.26, -0.24, xong) + 0.2 * qua + lc.headPitch, headRoll: lc.headRoll, ...mieng_(t, 'b2', 0.36, 0.7, 0.62) });
    const khoc = tieng(t, ['n5a']), ngang = kf(t, [17.3, 0], [17.52, 1], [18.78, 1], [19.0, 0]); // nằm áp tai, rồi ngẩng lên báo tin
    nam.dat(g0, 0, 0.84, 0); const sp = quy({ t, chop: 0, expression: ngang < 0.5 ? 'buon' : 'panicked', lean: lerp(-1.12, -0.5, ngang) + 0.03 * sin(t * 22) * khoc, pelvis: [0, 0.4, 0] }, 0.4), hd = huongDau(sp, dv([1, lerp(0.05, 0.1, ngang), 0]), mix([0, 0.22, -1], [0, 1, 0.12 * sin(t * 10)], ngang));
    keoDau(nam, { ...sp, pelvis: [0, 0.4, 0], ...hd, ...noi(t, ['n5a', 'n5'], t > 17.35 ? 'het' : 'noi'), hands: { left: mix([0.62, 0.27, -0.2], [0.66, 0.42 + 0.03 * sin(t * 17), -0.4], ngang), right: mix([0.62, 0.27, 0.2], [0.66, 0.42 + 0.03 * cos(t * 17), 0.4], ngang) }, elbows: { left: [-0.4, 0.3, -1], right: [-0.4, 0.3, 1] }, ban: { left: ngang > 0.5 ? { F: [0.9, 0.3, -0.3], P: [0, 1, 0], kieu: 'xoe' } : { F: [0.9, 0, 0.5], P: [0, -0.2, 1], kieu: 'xoe' }, right: ngang > 0.5 ? { F: [0.9, 0.3, 0.3], P: [0, 1, 0], kieu: 'xoe' } : { F: [0.9, 0, -0.5], P: [0, -0.2, -1], kieu: 'xoe' } } }, mix([0, 0.625 + 0.012 * sin(t * 22) * khoc, 1.6], [0, 0.98, 1.24], ngang));
    nang([0, 0.6, 0.8], 2); quayPhim(t, mix([0.02, 0.92, 4.1 - 0.05 * (t - 16)], [0.05, 1.34, 2.95 - 0.06 * (t - 19)], xong), mix([0, 0.94, 0.9], [0.01, 1.33, 0], xong), lerp(39, 38, xong), { tay: 0.5 });
  }],
  [21, MOC.nin, (t) => { // quả nứt, đẻ ba
    const T = [0, 0, 1.62], Q = [0, 0.3, 1.62], n1 = MOC.nut, mo = kf(t, [n1, 0], [n1 + 0.1, 0.42], [n1 + 0.2, 0.36], [22.95, 0.5], [23.4, 0.95]), lac = MOC.rung.reduce((a, h, i) => a + nay(t, h, 0.1 + 0.07 * i, 46, 9), 0), g = tieng(t, ['n6']), ho = ss(23.0, 23.35, t); for (const n of [nam]) n.group.visible = true; nam.mu(true); hien('thot', T);
    hien('no', [Q[0] + 0.03 * lac, Q[1] + 0.05 * abs(lac), Q[2]], [trucZ, lac], [trucY, 0.05]).scale.setScalar(1.3); NO.nut(mo); [0, 1, 2].forEach((i) => { const k = kf(t, [MOC.poc[i], 0], [MOC.poc[i] + 0.07, 1.25], [MOC.poc[i] + 0.16, 0.9], [MOC.poc[i] + 0.24, 1]); NO.troi(i, k); NO.ba[i].position.y += 0.05 * max(0, sin(kep((t - MOC.poc[i]) / 0.22) * PI)); NO.ba[i].visible = t > n1; });
    QUANG.position.set(Q[0], Q[1] + 0.3, Q[2] - 0.12); QUANG.intensity = 0.8 * kf(t, [n1 - 0.05, 0], [n1 + 0.1, 1], [23.3, 0.75], [25, 0.25]);
    if (t > n1) for (let i = 0; i < 7; i++) { const q = ((t * 0.9 + i / 7) % 1); dom([Q[0] + 0.2 * sin(i * 2.4 + t), Q[1] + 0.1 + 0.4 * q, Q[2] - 0.05], 0.05 + 0.05 * bam(i), 0.8 * sin(q * PI) * kf(t, [n1, 0], [n1 + 0.2, 1], [25.5, 0.4]), 0xffe08a, i); }
    nam.dat(g0, 0, 0.7, 0); const giat = nay(t, n1, 0.08, 20, 6), lui = kf(t, [n1, 0], [n1 + 0.13, 1]), cui = lerp(lerp(-1.12, -0.74, lui), -0.16, ho), nhun = 0.055 * abs(sin((t - 23.1) * 8)) * ho, sp = quy({ t, chop: t < 21.3 ? 1 : 0, expression: t < 21.35 ? 'buon' : t < n1 ? 'ngan' : ho > 0.5 ? 'sung' : 'panicked', lean: cui + giat * 0.5, pelvis: [0, lerp(0.42, 0.33, ho) + nhun, 0] }, 0.42), hd = huongDau(sp, dv([1, lerp(lerp(-0.34, -0.26, lui), -0.08, ho), 0]), [0, 1, 0.1 * sin(t * 9) * ho]);
    const om = kf(t, [n1, 0], [n1 + 0.14, 1]), R = (s) => mix(mix([0.84, 0.27, s * 0.23], [0.5, 0.8, s * 0.36], om), [0.18, 1.29 + 0.055 * sin(t * 16 + s), s * (0.35 + 0.03 * sin(t * 16))], ho);
    keoDau(nam, { ...sp, ...hd, sao: ho > 0.5 ? 1 : 0, ...(g ? { mieng: 'toe', ha: 0.5 + 0.85 * g } : t > n1 && ho < 0.5 ? { mieng: 'o', ha: 1 } : {}), hands: { left: R(-1), right: R(1) }, elbows: { left: [-0.3, -0.6, -1], right: [-0.3, -0.6, 1] }, ban: om < 0.35 ? { left: { F: [0.9, -0.1, 0.4], P: [0, -0.5, 0.85], kieu: 'xoe' }, right: { F: [0.9, -0.1, -0.4], P: [0, -0.5, -0.85], kieu: 'xoe' } } : { left: { F: [0.25, 0.95, -0.15], P: [0.7, 0, 0.6], kieu: 'xoe' }, right: { F: [0.25, 0.95, 0.15], P: [0.7, 0, -0.6], kieu: 'xoe' } } }, mix([0, 0.75 + 0.01 * sin(t * 3), 1.2], [0, 0.87, 1.04], lui), 1 - ho);
    for (const n of [ong, ba]) n.group.visible = ho > 0.02; ong.dat(g0, -0.8, -0.75, 0.3); ba.dat(g0, 0.8, -0.7, -0.3); chongGay(ong, 'gayOng', 1, { t, expression: 'ngan', headPitch: -0.12 }); chongGay(ba, 'gayBa', -1, { t: t + 1, expression: 'tinhBo', headPitch: -0.12 }); if (ho <= 0.02) DC.gayOng.visible = DC.gayBa.visible = false;
    nang([0, 0.5, 1.2], 1.7); quayPhim(t, mix([0.05, 0.56, 3.42 - 0.14 * ss(21, 22, t)], [0.08, 0.7, 3.85 - 0.06 * (t - 23)], ho), mix([0, 0.5, 1.5], [0, 0.585, 1.2], ho), lerp(35, 40, ho), { tay: 0.4, rg: abs(nay(t, n1, 0.012)) });
  }],
  [MOC.nin, MOC.que, (t) => { // ông, bà, trâu cùng nhìn, lặng; bà vỗ trán "À LỐI NỎ!", nghỉ một nhịp, rồi tỉnh queo "Hạt dẻ đấy!"
    const V = MOC.bop, H = MOC.hat, B = LOI.find((q) => q[0] === 'b3a')[1], u = t - B, g = tieng(t, ['b3a', 'b3b']), e = kf(t, [26.14, 0], [26.28, 1], [26.46, 1], [26.6, 0]);
    const len = kf(t, [V - 0.28, 0], [V - 0.1, 1]), vo = kf(t, [V - 0.1, 0], [V - 0.005, 1]), chi = kf(t, [H - 0.17, 0], [H + 0.06, 1]), giat = nay(t, V, 0.12, 22, 8), gat = t > H + 0.6 ? 0.1 * sin((t - H - 0.6) * 13) * Math.exp(-(t - H - 0.6) * 3) : 0, nhin = kf(t, [V, 0], [V + 0.2, 1], [H + 0.1, 1], [H + 0.4, 0]), tho = kf(t, [B + 1.0, 0], [B + 1.2, 1], [H - 0.1, 1], [H, 0]);
    for (const n of [ong, ba]) n.group.visible = true; trau.group.visible = true; trau.group.position.set(0.0, 0, -1.55); trau.group.rotation.y = 0; trau.dang({ t, mode: 'nhin', yaw: 0.34 * nhin, pitch: 0.03 + 0.05 * nhin }); trauNet({ mi: (t > 26.2 && t < 26.34) || (t >= V - 1e-3 && t < V + 0.12) || (t > 28.1 && t < 28.24) ? 0.5 : lerp(-0.16, -0.42, nhin), duoi: lerp(0.24, 0.36, nhin), may: 0, ham: 0.03 + 0.1 * max(0, sin((t - 26) * 4.5)) * (1 - nhin), co: true });
    ong.dat(g0, -0.52, 0.1, 0.1); ba.dat(g0, 0.5, 0.12, -0.1); chongGay(ong, 'gayOng', 1, { t, chop: t < 26.8 ? 0 : 1, expression: nhin > 0.3 ? 'ngan' : 'tinhBo', headYaw: -0.1 + 0.62 * e + 0.6 * nhin, headPitch: -0.03 });
    const E = t < V - 0.03 ? 'tinhBo' : t < V + 0.13 ? 'relieved' : u < 1.0 ? 'ngan' : t < H - 0.12 ? 'relieved' : t < H + 0.8 ? 'tinhBo' : 'smiling', [uA, uO, uI, uN] = BAN_B3, nhan = nay(t, B + uA, 0.13, 13, 5), mieng = u < 0 ? { mieng: 'mong' } : u < uA + 0.03 ? { mieng: 'noi', ha: 0.7 } : u < uO ? { mieng: 'o', ha: 0.85 + 0.35 * g } : u < uI ? { mieng: 'noi', ha: 0.5 } : u < uN ? { mieng: 'o', ha: 0.5 + 0.3 * g } : t < H - 0.03 ? { mieng: 'mong' } : g ? noi(t, ['b3b']) : {}; // à LỐI nỏ: chúi đầu, há to ở chữ "lối"
    const sp = { t: t + 1, chop: t < H ? 0 : 1, expression: E, eyeLookY: u > 0.05 && u < 1 ? 0.007 : 0, lean: -0.02 + 0.04 * len * (1 - vo) + 0.07 * giat + nhan - 0.05 * tho - 0.1 * chi, headYaw: 0.1 - 0.62 * e + 0.06 * vo * (1 - chi), headPitch: 0.1 * len * (1 - vo) - 0.13 * vo * (1 - chi) - 0.12 * tho + giat + nhan + gat, headRoll: 0.09 * vo * (1 - chi), ...mieng };
    chongGay(ba, 'gayBa', -1, sp); const m = ba.mieng(), nghi = [0.05, 0.62, 0.3], gio = [m[0] + 0.2, m[1] + 0.02, m[2] + 0.2], tran = [m[0] + 0.062, m[1] + 0.158 - 0.03 * tho, m[2] + 0.112], dua = [0.44, 1.14 + 0.02 * sin(t * 9), 0.14], p = mix(mix(mix(nghi, gio, len), tran, vo), dua, chi);
    const F = dv(mix(mix(mix([0.1, -1, 0.05], [0.25, 1, 0.1], len), [-0.1, 0.42, -0.9], vo), [0.95, 0.12, -0.1], chi)), P = dv(mix(mix(mix([0, 0, -1], [-0.9, 0.1, -0.5], len), [-1, -0.1, 0.05], vo), [-0.1, 1, 0], chi));
    chongGay(ba, 'gayBa', -1, { ...sp, hands: { right: p }, ban: { right: { F, P, kieu: len > 0.35 ? 'xoe' : 'tha' } }, elbows: { right: [-0.2, -0.9, 0.55] } });
    const zm = kf(t, [V - 0.12, 0], [V + 0.27, 1]); nang([0, 0.7, 0], 2.2); quayPhim(t, mix([0, 1.28, 4.15 - 0.1 * (t - 26)], [0.31, 1.3, 2.62 - 0.08 * (t - 27.5)], zm), mix([0, 1.1, 0], [0.33, 1.17, 0], zm), 39, { tay: 0.25, rg: abs(nay(t, V, 0.012)) });
  }],
  [MOC.que, 30.4, (t) => { // Nam chết đứng, quê
    nam.group.visible = true; nam.mu(true); nam.dat(g0, 0, 0.8, 0); const k = ss(29.9, 30.04, t), sp = quy({ t, chop: 0 }, 0.44); nam.dung({ ...sp, expression: k > 0.5 ? 'sheepish' : 'ngan', headRoll: 0.16 * k, headPitch: -0.04, roll: 0.03 * k, hands: { left: [0.36, 0.9, -0.07], right: [0.36, 0.9, 0.07] }, ban: { left: { F: [0.9, 0.2, 0.25], P: [0, 1, 0], kieu: 'moi' }, right: { F: [0.9, 0.2, -0.25], P: [0, 1, 0], kieu: 'moi' } }, elbows: { left: [-0.4, -0.8, -0.4], right: [-0.4, -0.8, 0.4] } }); hien('ba3', [0.38, 0.93, 0]);
    nang([0, 0.6, 0.8], 1.6); quayPhim(t, [0.05, 1.2, 2.95 - 0.35 * ss(MOC.que, 30.36, t)], [0, 1.1, 0.8], 34, { tay: 0.3 });
  }],
  [30.4, 31.5, (t) => { // bà tách vỏ trên nia
    ba.group.visible = true; ba.dat(g0, 0.05, 0.35, 0); hien('gheBa', [0.05, 0, 0.33]); hien('nia', [0.0, 0.16, 1.02]); hien('gio1', [-0.62, 0, 0.72], [trucY, 0.5]); hien('gio2', [0.66, 0, 0.78], [trucY, -0.4]); const i = t < 30.9 ? 0 : 1, h = MOC.tach[i], k = kf(t, [h - 0.12, 0], [h, 1]), q = NO2[i], P = [0.0, 0.31, 1.06];
    hien(`no${i + 2}`, [P[0], P[1] + 0.03 * nay(t, h, 1), P[2]], [trucY, 0.3 + i]).scale.setScalar(1.15); q.nut(kf(t, [h - 0.02, 0.1], [h + 0.07, 0.95], [h + 0.14, 0.86])); [0, 1, 2].forEach((j) => { q.troi(j, k); if (t > h + 0.12) { const s = t - h - 0.12 - j * 0.05; if (s > 0) { q.ba[j].position.y += 1.1 * s - 3.6 * s * s; q.ba[j].position.x += (j - 1) * 0.5 * s; q.ba[j].position.z += 0.3 * s; } } });
    const mo = 0.085 * k, den = (sx) => vao(ba, [P[0] + sx * (0.02 + 0.6 * mo), P[1] + 0.06 - 0.03 * k, P[2] + 0.03]), tay_ = (sx) => vao(ba, [P[0] + sx * (0.17 + mo), P[1] + 0.27, P[2] - 0.1]), L = tay_(-1), R = tay_(1), dL = dv(tru(den(-1), L)), dR = dv(tru(den(1), R)); datGay('queP', cong(L, dL, -0.09), dL); datGay('queT', cong(R, dR, -0.09), dR); DC.queP.scale.set(0.62, 1.12, 0.62); DC.queT.scale.set(0.62, 1.12, 0.62); ba.dung(ngoiGhe(0.34, { t, lean: -0.42, expression: k > 0.5 ? 'smiling' : 'focused', headPitch: 0.1 - 0.06 * k, hands: { right: L, left: R }, elbows: { left: [-0.3, -0.3, -1], right: [-0.3, -0.3, 1] }, ban: { right: namMot(1, dL, [1, -0.1, 0]), left: namMot(-1, dR, [1, -0.1, 0]) }, feet: { left: [0.3, 0, -0.3, 0, 0.35], right: [0.3, 0, 0.3, 0, 0.35] }, knees: { left: [0.5, 0.8, -0.7], right: [0.5, 0.8, 0.7] } }));
    nang([0, 0.4, 0.8], 1.5); quayPhim(t, [0.12, 1.0, 2.75 - 0.12 * (t - 30.4)], [0.0, 0.62, 0.8], 38, { tay: 0.4, rg: abs(nay(t, h, 0.008)) });
  }],
  [31.5, 36, (t) => { // ông rang, hạt nổ lách tách; Nam né
    ong.group.visible = nam.group.visible = true; nam.mu(true); ong.dat(g0, -0.37, 0.1, 0.22); hien('gheOng', [-0.37, 0, 0.08], [trucY, 0.22]); const B = [-0.13, 0, 0.92]; hien('bep', B); DC.bep.userData.chay(t, 1, 1); hien('gio2', [0.42, 0, 1.0], [trucY, 0.3]);
    const g = tieng(t, ['o2', 'o3']), khoe = kf(t, [33.6, 0], [33.9, 1]), nhay = MOC.no.reduce((a, h) => max(a, t >= h && t < h + 0.3 ? 1 - (t - h) / 0.3 : 0), 0); const H_ = vao(ong, [B[0] + 0.03 * sin(t * 6), 0.52, B[2] - 0.1]), g2 = [H_[0] - 0.12, H_[1] + 0.18, 0.06 + 0.04 * sin(t * 6)], ng = vao(ong, [B[0] + 0.07 * sin(t * 6), 0.24, B[2] + 0.02]), dx = dv(tru(ng, g2)), nut = [0.34, 1.0 + 0.012 * sin(t * 8), 0.2];
    DC.xeng.visible = true; DC.xeng.position.set(...cong(g2, dx, -0.1)); DC.xeng.quaternion.setFromUnitVectors(trucY, new V3(...dx)); hien('hatOng', [nut[0] + 0.02, nut[1] + 0.09, nut[2] - 0.035], [trucY, t * 1.4]).visible = khoe > 0.4; DC.hatOng.scale.setScalar(1.25);
    ong.dung(ngoiGhe(0.34, { t, lean: lerp(-0.2, -0.04, khoe), expression: g ? 'happy' : khoe > 0.5 ? 'smiling' : 'relieved', headPitch: lerp(-0.06, 0.05, khoe) + 0.04 * sin(t * 7) * (g ? 1 : 0), headYaw: lerp(0.0, -0.12, khoe), headRoll: 0.07 * khoe, ...noi(t, ['o2', 'o3']), hands: { left: g2, right: mix([0.33, 0.6, 0.17], nut, khoe) }, elbows: { left: [-0.4, -0.5, -0.9], right: [-0.3, -0.9, 0.4] }, ban: { left: { F: dv(cong([0.6, -0.4, 0.4], dx, 0.2)), P: [0, -0.4, 0.9], kieu: 'nam', neo: [0.07, 0.024] }, right: khoe > 0.4 ? { F: [0.2, 0.95, -0.2], P: [0.75, 0, -0.65], kieu: 'cam' } : { F: [1, -0.2, -0.1], P: [0, -1, 0], kieu: 'tha' } }, feet: { left: [0.3, 0, -0.26, 0, 0.35], right: [0.34, 0, 0.26, 0, 0.35] }, knees: { left: [0.5, 0.9, -0.6], right: [0.5, 0.9, 0.6] } }));
    const coc = t > MOC.coc && t < MOC.coc + 0.5, ne = max(nhay * 0.8, coc ? 1 : 0); nam.dat(g0, 0.4, 0.18, -0.38); nam.dung(quy({ t, chop: 0, expression: ne > 0.45 ? 'dang' : t > 34.2 ? 'surprised' : 'ngan', lean: -0.14 + 0.3 * ne, headYaw: 0.16, headPitch: -0.08 + 0.1 * ne, headRoll: -0.12 * ne + 0.03 * sin(t * 5), hands: { left: mix([0.26, 0.72, -0.1], [0.24, 1.1, -0.14], ne), right: mix([0.26, 0.72, 0.1], [0.24, 1.12, 0.14], ne) }, elbows: { left: [-0.3, -0.7, -0.7], right: [-0.3, -0.7, 0.7] }, ban: { left: { F: [0.2, 0.95, 0.1], P: [1, 0, 0.1], kieu: 'xoe' }, right: { F: [0.2, 0.95, -0.1], P: [1, 0, -0.1], kieu: 'xoe' } } }, 0.4)); if (t < 34.2) bang(false);
    MOC.no.forEach((h, i) => { const s = t - h; if (s < 0 || s > 0.9) return; const o = HATBAY[i]; o.visible = true; const den = h === MOC.coc ? TAM(nam) : null; let p; if (den && s < 0.2) p = mix([B[0], 0.3, B[2]], [den[0] - 0.02, den[1] + 0.27, den[2] + 0.1], s / 0.2); else if (den) { const q = s - 0.2; p = [den[0] - 0.02 + 0.5 * q, den[1] + 0.27 + 1.6 * q - 4.9 * q * q, den[2] + 0.1 + 0.8 * q]; } else p = [B[0] + (bam(i, 2) - 0.45) * 1.1 * s, 0.3 + 2.9 * s - 4.9 * s * s, B[2] + (bam(i, 3) - 0.2) * 0.7 * s]; o.position.set(...p); o.rotation.set(s * 13, s * 9, i); });
    for (let i = 0; i < 12; i++) { const q = ((t * 0.42 + i / 12) % 1); dom([B[0] + 0.1 * sin(i * 2.1 + t * 0.8) + 0.12 * q, 0.4 + 1.25 * q, B[2] - 0.1 - 0.16 * q], 0.16 + 0.5 * q, 0.2 * sin(q * PI), 0xf4f0ea, i + t * 0.3); }
    const z = kf(t, [33.5, 0], [34.0, 1]); nang([0, 0.6, 0.5], 1.7); quayPhim(t, mix([0.03, 1.04, 3.72 - 0.04 * (t - 31.5)], [0.0, 1.1, 3.3], z), mix([0.0, 0.76, 0.4], [-0.01, 0.86, 0.3], z), 38, { tay: 0.5, rg: 0.004 * nhay });
  }],
  [36, 41, (t) => { // Nam ăn thử: bùi!
    nam.group.visible = true; nam.mu(false); bang(true); nam.dat(g0, 0, 0.6, 0); hien('gheNam', [0, 0, 0.58]); const can = MOC.can, g = tieng(t, ['n7']), sang = t > 37.62, khoe = kf(t, [39.72, 0], [39.95, 1], [40.7, 1], [40.9, 0.7]), u = kf(t, [36.0, 0.15], [36.5, 1], [36.78, 1], [37.15, 0.1]);
    const E = t < can ? 'surprised' : t < 37.3 ? 'relieved' : !sang ? 'ngan' : khoe > 0.5 ? 'cuoiTit' : 'sung', sp = ngoiGhe(0.3, { t, chop: 0, lean: -0.1, expression: E, headPitch: t < can ? 0.02 : sang ? 0.06 + 0.03 * sin(t * 11) : 0, headRoll: sang ? 0.08 * sin(t * 6) : 0.04 * sin(t * 9), sao: sang && khoe < 0.5 ? 1 + 0.15 * sin(t * 12) : 0, ...(t < can ? { mieng: 'noi', ha: kf(t, [36.2, 0.1], [36.55, 1]) } : t < 37.28 ? nhai(t) : g ? noi(t, ['n7'], sang ? 'toe' : 'noi') : {}) });
    dangSau(nam, sp, (m) => { const p = mix([0.36, m[1] - 0.4, 0.15], [m[0] + 0.035, m[1] + 0.004, 0], u), ten = t < can ? 'nhanN' : 'nhanC'; if (khoe < 0.5) hien(ten, p, [trucZ, 0.3]).scale.setScalar(1.25); const giu = [p[0] + 0.02, p[1] - 0.036, p[2] + 0.062], R = [0.3, m[1] - 0.14 + 0.025 * sin(t * 26), 0.27], Lf = [0.3, m[1] - 0.14 + 0.025 * cos(t * 26), -0.27];
      return { hands: { right: mix(giu, R, khoe), left: mix([0.32, 0.66, -0.13], Lf, khoe) }, elbows: { right: [-0.1, -0.85, 0.5], left: [-0.1, -0.85, -0.5] }, ban: { right: khoe > 0.4 ? { F: [0.1, 1, 0.12], P: [1, 0, 0], kieu: 'xoe' } : NHON, left: khoe > 0.4 ? { F: [0.1, 1, -0.12], P: [1, 0, 0], kieu: 'xoe' } : { F: [1, -0.2, 0.1], P: [0, -1, 0], kieu: 'tha' } } }; });
    nang([0, 0.7, 0.6], 1.5); quayPhim(t, [0.1, 1.12, kf(t, [36, 2.75], [37.5, 2.75], [37.72, 2.5], [39.6, 2.5], [39.95, 2.8])], [0, kf(t, [36, 1.02], [39.6, 1.02], [39.95, 0.98]), 0.6], 33, { tay: 0.5, rg: abs(nay(t, 37.62, 0.008)) });
  }],
  [41, 46, (t) => { // Nam vung gậy hăng nhất, ông bà ngồi uống trà
    namDap(t, DAP.nam1, 'n8', true); ongBaTra(t); trau.group.visible = true; trau.group.position.set(-0.36, 0, -2.75); trau.group.rotation.y = 0.24; trau.dang({ t, mode: 'nhai', yaw: 0.3 });
    nang([0, 0.6, 0.2], 2.2); quayPhim(t, [0.12, 0.98, 4.3 - 0.05 * (t - 41)], [0.06, 1.1, 0], 44, { tay: 0.6, rg: rungDap(t, DAP.nam1, 0.01) });
  }],
  [46, MOC.cuoi, (t, u) => { // khách phanh kít, nhận nhầm y như Nam; máy lùi về chỗ Nam: chống gậy, lắc đầu y như bà ở giây 19, "À lối nỏ!"
    const Z = MOC.lui; if (t < Z - 0.15) namDap(t, DAP.nam2, '', false); else namNgan(t); ongBaTra(t); phanhKit(t, u, khach, xeK, 'k1');
    const x = kf(t, [Z, 0], [Z + 0.42, 1]); if (x > 0) { const c = mayQuay, K = CUOI(t); quayPhim(t, cong(mix(c.p, K.p, x), [1, 0, 0], 0.22 * sin(x * PI)), mix(c.l, K.l, x), lerp(c.fov, K.fov, x), { tay: 0.6 }); if (x > 0.45) nang([-0.4, 0.9, -0.5], 1.9); }
  }],
  [MOC.cuoi, MOC.nha, (t) => { // ông bà uống trà nghe Nam nói, nhìn nhau một nhịp rồi cười phá lên; trâu tỉnh bơ nhai cỏ
    ongBaCuoi(t); trau.group.visible = true; trau.group.position.set(0.03, 0, -2.42); trau.group.rotation.y = 0; trau.dang({ t, mode: 'nhai', yaw: 0 }); trauNet({ mi: kf(t, [52.48, -0.13], [52.56, 0.5], [52.6, 0.5], [52.7, -0.13]), duoi: 0.26, may: 0.05 });
    const z = kf(t, [CUOI1, 0], [CUOI1 + 0.18, 1]); nang([0, 0.9, -0.4], 1.9, undefined, { phu: 1.75 }); quayPhim(t, mix([0, 1.12, 2.86], [0, 1.1, 2.62 - 0.05 * (t - CUOI1)], z), mix([0, 1.04, -0.5], [0, 1.02, -0.5], z), 40, { tay: 0.6, rg: rungDap(t, VO, 0.007) });
  }],
  [MOC.nha, HOI.vao, (t) => { // về tới Sen's Homestay: máy tiến chậm vào mặt tiền, "tinh" một tiếng, đèn và biển hiệu bật sáng
    NHA ??= taoNha(THREE, r); SK = NHA.scene; const k = kf(t, [MOC.den - 0.05, 0], [MOC.den + 0.03, 1]), u = ss(MOC.nha, HOI.vao, t); NHA.dat(t, k * (1 - 0.35 * nay(t, MOC.den + 0.03, 1, 30, 14)), 0.42);
    mayQuay = { p: mix([26.4, 4.0, 1.6], [20.6, 4.3, 0.95], u), l: mix([-3.2, 6.35, 0.1], [-3.2, 6.1, 0.04], u), fov: 48 };
  }],
  [HOI.vao, DAI_DIEN + 0.01, (t, u) => { // người dẫn chuyện hỏi khán giả: nia hạt dẻ cận cảnh, quả dẻ nứt bung; không ai nói trong hình, máy trượt êm
    hien('nia', [0, 0.06, 0.95]).scale.setScalar(1.25); hien('gio2', [0.52, 0, 0.35], [trucY, -0.4]); hien('gio1', [-0.55, 0, 0.3], [trucY, 0.5]);
    const h = HOI.de + 0.32, k = kf(t, [h - 0.1, 0], [h, 1]), q = NO2[0], P = [0, 0.27, 0.98], bat = kf(t, [HOI.hoi + 0.62, 0], [HOI.hoi + 0.75, 1], [HOI.hoi + 0.95, 0]);
    hien('no2', [P[0], P[1] + 0.035 * nay(t, h, 1), P[2]], [trucX, 0.35], [trucY, 0.25 + 0.12 * u]).scale.setScalar(1.6); q.nut(kf(t, [h - 0.04, 0.08], [h + 0.07, 1], [h + 0.16, 0.9])); [0, 1, 2].forEach((j) => q.troi(j, k * (1 + 0.35 * bat)));
    nhim(0, [-0.285, 0.16 + 0.13 * bat, 0.93], { co: 0.98, yaw: 0.2, nghieng: 0.1 * sin(t * 6) }); nhim(1, [0.285, 0.16 + 0.13 * kf(t, [HOI.hoi + 0.7, 0], [HOI.hoi + 0.83, 1], [HOI.hoi + 1.03, 0]), 0.93], { co: 0.98, yaw: -0.2, nghieng: -0.1 * sin(t * 6 + 1) });
    nang([0, 0.3, 0.9], 1.4); const z = u / 4; quayPhim(t, [0.04, lerp(1.04, 0.98, z), lerp(3.02, 2.84, z)], [0, 0.32, 0.9], 38, { tay: 0 });
  }],
];
/** Ông bà cười: giây mỗi người bật cười (theo tiếng), giây bà vỗ đùi. */
const [CG, CB] = ['cg', 'cb'].map((id) => LOI.find((q) => q[0] === id)[1]), CUOI1 = min(CG, CB), VO = MOC.vo;
/** Tay bà vỗ đùi: 1 = chạm đùi, 0 = giơ cao; ba cái sát nhau nên không lấy đà ngược như vung gậy, tay lên xuống liền một mạch. */
const voDui = (t) => max(0, ...VO.map((h) => { const s = t - h; return s < -0.1 || s > 0.17 ? 0 : s <= 0 ? ((s + 0.1) / 0.1) ** 1.6 : 1 - smooth(kep((s - 0.045) / 0.125)); }));
function ongBaCuoi(t) {
  const DO = [-0.33, 1.2, -0.5], DB = [0.35, 1.12, -0.44], ngo = kf(t, [51.0, 0], [51.13, 1]); for (const n of [ong, ba]) n.group.visible = true;
  ong.dat(g0, -0.34, -0.62, 0.36); ba.dat(g0, 0.35, -0.55, -0.4); hien('gheOng', [-0.34, 0, -0.64], [trucY, 0.36]); hien('gheBa', [0.35, 0, -0.57], [trucY, -0.4]); hien('boTra', [0.0, 0, 0.14]).scale.setScalar(0.8);
  { // ông: tay phải chén trà, tay trái ôm bụng, ngửa cổ cười rung râu
    const c = kf(t, [CG - 0.03, 0], [CG + 0.12, 1]), a = tieng(t, ['cg']), r1 = c * sin((t - CG) * 33), sp = ngoiGhe(0.34, { t, chop: 0, expression: c > 0.5 ? 'cuoiTit' : 'ngan', lean: -0.05 + 0.2 * c + 0.035 * a * c + 0.012 * r1, roll: 0.03 * c * sin((t - CG) * 9), ...(c > 0.5 ? { mieng: 'toe', ha: 0.85 + 0.6 * a } : { mieng: 'mong' }) }); sp.pelvis = cong(sp.pelvis, [0, 1, 0], 0.014 * a * c);
    const g = nhinVe(ong, sp, DB, lerp(0.8 * ngo, 0.42, c)); sp.headYaw = g.headYaw; sp.headRoll = g.headRoll + 0.05 * r1; sp.headPitch = lerp(g.headPitch, 0.24, c) + 0.05 * a * c; ong.rau.rotation.set(0.3 * c * sin((t - CG) * 41), 0, 0.12 * c + 0.3 * c * a * sin((t - CG) * 47));
    dangSau(ong, sp, (m) => { const p = [0.33, 0.76 + 0.02 * r1, 0.13]; hien('chenOng', p, [trucX, 0.22 * r1], [trucZ, 0.1 * r1]).scale.setScalar(1.45); return { hands: { right: [p[0] + 0.012, p[1] - 0.016, p[2] + 0.03], left: mix([0.32, 0.6, -0.13], [0.17, 0.72 + 0.015 * r1, -0.05], c) }, elbows: { right: [0.1, -0.8, 0.7], left: [-0.3, -0.5, -0.9] }, ban: { right: { F: [0.35, 0.12, -1], P: [0, 1, 0], kieu: 'moi' }, left: c > 0.5 ? { F: [0.1, 0.1, 1], P: [-1, 0, 0], kieu: 'tha' } : { F: [1, -0.2, -0.1], P: [0, -1, 0], kieu: 'tha' } } }; });
  }
  { // bà: tay trái chén trà, tay phải vỗ đùi đen đét, gập người cười
    const c = kf(t, [CB - 0.03, 0], [CB + 0.12, 1]), a = tieng(t, ['cb']), r2 = c * sin((t - CB) * 31 + 1), v = voDui(t), sp = ngoiGhe(0.34, { t, chop: 0, expression: c > 0.5 ? 'cuoiTit' : 'ngan', lean: -0.05 - 0.16 * c - 0.05 * max(0, v) * c + 0.012 * r2, roll: -0.03 * c * sin((t - CB) * 8), ...(c > 0.5 ? { mieng: 'toe', ha: 0.85 + 0.6 * a } : { mieng: 'mong' }) }); sp.pelvis = cong(sp.pelvis, [0, 1, 0], 0.012 * a * c);
    const g = nhinVe(ba, sp, DO, lerp(0.8 * ngo, 0.4, c)); sp.headYaw = g.headYaw; sp.headRoll = g.headRoll + 0.045 * r2; sp.headPitch = lerp(g.headPitch, 0.2, c) + 0.05 * a * c;
    dangSau(ba, sp, () => { const p = [0.33, 0.74 + 0.02 * r2, -0.14], dui = [0.3, 0.54, 0.115], cao = [0.25, 0.92, 0.24], R = c > 0 ? mix(cao, dui, kep(v)) : [0.32, 0.6, 0.13]; hien('chenBa', p, [trucX, 0.22 * r2]).scale.setScalar(1.45); return { hands: { left: [p[0] + 0.012, p[1] - 0.016, p[2] - 0.03], right: mix([0.32, 0.6, 0.13], R, c) }, elbows: { left: [0.1, -0.8, -0.7], right: [-0.4, -0.3, 0.9] }, ban: { left: { F: [0.35, 0.12, 1], P: [0, 1, 0], kieu: 'moi' }, right: { F: [1, lerp(0.35, -0.1, kep(v)), -0.1], P: [0, -1, 0], kieu: 'xoe' } } }; });
  }
}
let NHA = null, SK = S; // nhà Sen's Homestay chỉ dựng khi tới cảnh kết; SK: sân khấu đang quay
/** Góc máy kết: cận Nam, vị khách vẫn chỉ trỏ phía sau. */
const CUOI = (t) => ({ p: [-0.38, 1.45, 1.86 - 0.12 * (t - 50)], l: [-0.42, 1.6, -0.44], fov: 38 });
/** Nam giờ đã là người trong vườn: chống gậy nghe khách kêu, quay ra máy, lắc đầu đúng dáng, đúng nhịp của bà. */
function namNgan(t) {
  const lac = t - MOC.lac2, lc = lacDau(lac), ngo = kf(t, [49.68, 1], [49.88, 0]); nam.group.visible = true; nam.mu(false); bang(true); nam.dat(g0, -0.56, -0.44, 0.06); dong(t, nhat(DAP.nam2, [-0.02, 0, 0.9], 1.1));
  chongGay(nam, 'gayNam', -1, { t, chop: 0, expression: lac > 0 ? 'chan' : 'tinhBo', lean: -0.02 - 0.05 * kf(t, [MOC.lac2, 0], [MOC.lac2 + 0.35, 1]), twist: 0.3 * ngo, headYaw: 0.85 * ngo + lc.headYaw, eyeLookZ: -0.008 * ngo, headPitch: -0.04 + 0.4 * lc.headPitch, headRoll: lc.headRoll, ...mieng_(t, 'n9', 0.12, 0.42, 1) });
}
/** Nam ở chỗ của ông, đập như điên. */
function namDap(t, ds, id, to) {
  const k = nhipDap(t, ds, 0.1, 0.16), g = id ? tieng(t, [id]) : 0; nam.group.visible = true; nam.mu(false); bang(true); nam.dat(g0, -0.56, -0.44, 0.34); vung(nam, 'gayNam', k, HIT_O, 1, { t, chop: 0, gap: 0.45, expression: g ? 'wince' : k > 0.5 ? 'squinting' : 'sung', ...(g ? noi(t, [id], 'het') : k > 0.5 ? { mieng: 'nhan' } : {}) });
  dong(t, nhat(ds, [-0.02, 0, 0.9], to ? 1.35 : 1.1)); vunBay(t, ds, HIT_O); ds.forEach((h, i) => { const s = t - h; if (s < 0 || s > 1.05) return; const v = [(bam(i, 3) - 0.55) * 1.9, 2.4 + 1.1 * bam(i, 4), 0.35 + 0.9 * bam(i, 5)], [x, y, z, a] = HD.nayLan(s, [-0.1, 0.34, 1.0], v); nhim(i % 6, [x, y, z], { lan: a * 0.6, yaw: 0.1 }); });
}
/** Ông bà ngồi ghế bên bàn trà ở phía phải khung, vừa uống vừa ngó. */
function ongBaTra(t) {
  for (const n of [ong, ba]) n.group.visible = true; ong.dat(g0, 0.42, -0.72, -0.12); ba.dat(g0, 0.8, -0.1, -0.4); hien('gheOng', [0.42, 0, -0.74], [trucY, -0.12]); hien('gheBa', [0.8, 0, -0.12], [trucY, -0.4]); hien('boTra', [0.38, 0, -0.06]).scale.setScalar(0.8);
  const hop = (n, ten, u, ben, o) => dangSau(n, ngoiGhe(0.34, { t, ...o, ...(u > 0.9 ? { mieng: 'chum' } : {}) }), (m) => { const p = mix([0.3, m[1] - 0.38, ben * 0.05], [m[0] + 0.058, m[1] - 0.052, ben * 0.012], u); hien(ten, p, [trucZ, 0.62 * ss(0.75, 1, u)]).scale.setScalar(1.45); const s = ben; return { hands: { [s > 0 ? 'right' : 'left']: [p[0] + 0.012, p[1] - 0.016, p[2] + s * 0.03], [s > 0 ? 'left' : 'right']: [0.32, 0.6, -s * 0.13] }, elbows: { [s > 0 ? 'right' : 'left']: [0.1, -0.8, s * 0.7], [s > 0 ? 'left' : 'right']: [-0.9, -0.2, -s * 0.3] }, ban: { [s > 0 ? 'right' : 'left']: { F: [0.35, 0.12, -s], P: [0, 1, 0], kieu: 'moi' }, [s > 0 ? 'left' : 'right']: { F: [1, -0.2, s * 0.1], P: [0, -1, 0], kieu: 'tha' } } }; });
  const uo = kf((t + 0.2) % 2.6, [0.2, 0], [0.6, 1], [1.3, 1], [1.7, 0]), ub = kf((t + 1.5) % 2.6, [0.2, 0], [0.6, 1], [1.3, 1], [1.7, 0]);
  hop(ong, 'chenOng', uo, 1, { expression: uo > 0.8 ? 'relieved' : 'smiling', headYaw: -0.2 - 0.2 * (1 - uo), headPitch: 0.1 * uo, headRoll: 0.03 * sin(t * 2) }); hop(ba, 'chenBa', ub, -1, { expression: ub > 0.8 ? 'relieved' : 'tinhBo', headYaw: -0.25 * (1 - ub), headPitch: 0.1 * ub });
}
const catCanh = (t) => { for (let i = CANH.length - 1; i >= 0; i--) if (t >= CANH[i][0] - 1e-6) return CANH[i]; return CANH[0]; };
const anHet = () => { for (const n of Object.values(N)) n.group.visible = false; for (const o of Object.values(DC)) { o.visible = false; o.scale.setScalar(1); } for (const s of DOM) s.visible = false; demDom = 0; xe.group.visible = xeK.group.visible = trau.group.visible = false; QUANG.intensity = 0; bang(false); SK = S; r.toneMappingExposure = 1.05; ong.rau.rotation.set(0, 0, 0); };
const datCam = (asp) => { const { p, l, fov } = mayQuay; cam.aspect = asp; cam.fov = fov; cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...l); cam.updateProjectionMatrix(); };

// ==================== LỚP CHỮ ====================
function chu(x, t) {
  if (t < 3) { const nho = kf(t, [0.84, 0], [1.12, 1]); C.moDau(x, { nho, nhip: lerp(1, 0.4, nho) * [...DAP.ong1, ...DAP.ba1].reduce((m, h) => (t >= h - 1e-3 ? max(m, Math.exp(-(t - h) * 13)) : m), 0) }); }
  if (t >= 16.1 && t < 18.85) C.dienTim(x, t, { tim: MOC.tim, phang: MOC.phang, u: t - 16.1, ra: 18.85 - t });
  if (t > 22 && t < 25.9) MOC.poc.forEach((h, i) => C.no(x, String(i + 1), { cx: chieu([0, 0.42, 1.62])[0] + (i - 1) * 215, cy: chieu([0, 0.42, 1.62])[1] - (i === 1 ? 190 : 120), co: 150, u: t - h, ra: 23.35 - t, goc: (i - 1) * 0.12 }));
  if (t > 38.5 && t < 41) { C.dau(x, 'BÙI', '10/10', { cx: 225, cy: 400, goc: -0.14, mau: '#b4690e', u: t - MOC.dau[0], k: 0.98 }); C.dau(x, 'THƠM', '10/10', { cx: 800, cy: 400, goc: 0.12, mau: '#2f7d32', u: t - MOC.dau[1], k: 0.98 }); C.dau(x, 'ĐAU TAY', '100/10', { cx: 505, cy: 1190, goc: -0.05, mau: '#d62828', u: t - MOC.dau[2], k: 1.12 }); }
  if (t > 41.25 && t < 46) C.chuKy(x, t - 41.25);
  if (t >= HOI.vao) C.hoiKhach(x, t, HOI);
  if (t < MOC.cuoi) C.ketSen(x, t - MOC.sen2); else C.ketSen(x, t - MOC.den + 0.04, 0.5); // ẩn lúc ông bà cười, hiện lại cùng lúc đèn nhà bật sáng
}
const MOC_CAT = CANH.map((c) => c[0]);
function phuDeLoi(x, t) {
  for (const [id, t0, s] of LOI) {
    if (!s) continue; const d = BD[id].d, to = ['b3a', 'n9'].includes(id), sau = LOI.find((q) => q[1] > t0 && q[2])?.[1] ?? 99, het = min(to ? 99 : max(t0 + d + 0.12, t0 + 0.8), sau, MOC_CAT.find((q) => q > t0 + d - 0.08) ?? 99); if (t < t0 || t > het) continue;
    if (to) { C.phuDeTo(x, s, { u: t - t0, ra: het - t, mau: id === 'n9' ? '#fff' : '#ffe08a' }); continue; } // câu cửa miệng: to, một mình, giữ tới câu sau
    C.phuDe(x, s, { u: t - t0, ra: het - t, mau: id[0] === 'n' || id[0] === 'k' ? '#fff' : '#ffe08a', co: ['n4', 'n7'].includes(id) ? 100 : 76, y: { n3: 1478, n6: 1482 }[id] ?? 1424 });
  }
}
const cv = document.createElement('canvas'), k2 = cv.getContext('2d'), CV2 = document.createElement('canvas'), k3 = CV2.getContext('2d');
/** Số lát chồng để có vệt nhoè chuyển động: chỉ ở những đoạn vung gậy, phanh, lia máy. */
const LAO = (t) => (t >= 0.8 && t < 1.16) || (t >= 6.2 && t < 6.75) || (t >= 13.75 && t < 13.95) || (t >= 46.8 && t < 47.16) || (t >= MOC.lui && t < MOC.lui + 0.42); // máy lao, máy lùi: nhiều lát cho vệt mịn
const soLat = (t) => (LAO(t) ? 14 : t < 1.25 || (t >= 3 && t < 7.45) || (t >= 13.75 && t < 15.75) || (t >= 26.6 && t < 27.2) || (t >= 28.35 && t < 28.7) || t >= 41 ? (t < MOC.nha ? 5 : 3) : 1);
const ve = (t, w, h) => { anHet(); VUON.chay(t); const [a, , f] = catCanh(t); f(t, t - a); datCam(w / h); r.render(SK, cam); };
/** Vẽ khung tại giây Tp của phim, trả JPEG; T là giờ diễn tương ứng. man: thời gian mở màn trập (giây). */
window.khung = (Tp, w = W, h = H, chat = 0.93, man_) => {
  const T = gioDien(Tp), man = man_ ?? (LAO(T) ? 1 / 48 : (T >= 13 && T < 16) || (T >= 41 && T < 46) ? 1 / 80 : T >= MOC.cuoi ? 1 / 110 : 1 / 36);
  if (r.domElement.width !== w) r.setSize(w, h, false); cv.width = w; cv.height = h; const n = soLat(T), [a, b] = catCanh(T); let i1 = 0;
  for (let i = 0; i < n; i++) { const t = n > 1 ? T + man * (i / (n - 1)) : T; if (t >= b || t < a) continue; ve(t, w, h); k2.globalAlpha = 1 / ++i1; k2.drawImage(r.domElement, 0, 0, w, h); } k2.globalAlpha = 1;
  k2.save(); k2.scale(w / W, h / H); if (T >= MOC.gai && T < 14.3) C.tiaToc(k2, T, kf(T, [MOC.gai, 1], [14.3, 0.5])); chu(k2, T); phuDeLoi(k2, T); k2.restore(); return cv.toDataURL('image/jpeg', chat);
};
window.DAI = DAI; window.thongTin = () => ({ tam: r.info.render.triangles, geo: r.info.memory.geometries, tex: r.info.memory.textures }); window.ready = true;
