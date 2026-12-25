/** Ảnh xem trước hồ Thang Hen. */
import * as THREE from 'three';
import { taoPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs'; import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; import { taoDienVien } from '/tap-4-dap-nhim/src/dien-vien.mjs';
import { sanKhauThangHen, thangHen, MOC, dat, matBuoc, trenBe, yaw } from './thang-hen.mjs'; import { huongDo, ganDuong } from './ban-do.mjs';
await napPhong(); const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
const SK = sanKhauThangHen(), { S, gan, xa } = SK, TH = thangHen(S, r), { N, xe, xeK, trau } = taoDienVien(S, taoPhanChieu(THREE, r)), nam = N.nam, AN = [N.ong.group, N.ba.group, N.khach.group, xe.group, xeK.group, trau.group, nam.group];
const L = SK.nang, cam = new THREE.PerspectiveCamera(50, 1, 0.3, 9000), PI = Math.PI;
export const den = (d, p, R, xa_) => { d.target.position.set(...p); d.position.copy(d.target.position).addScaledVector(L, xa_); Object.assign(d.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: xa_ * 2.2 }); d.shadow.camera.updateProjectionMatrix(); d.target.updateMatrixWorld(); d.updateMatrixWorld(); d.shadow.needsUpdate = true; };
/** Điểm cách c một đoạn d theo hướng la bàn b, ngẩng e độ. */
const huong = (c, b, e, d = 100) => { const [x, z] = huongDo(b); return [c[0] + d * x, c[1] + d * Math.tan((e * PI) / 180), c[2] + d * z]; };
const hien = (...ds) => ds.forEach((o) => { o.visible = true; });
const HO = [-60, 0, -120, 460];
export const GOC = {
  be: () => { hien(nam.group); const [x, z] = trenBe(6.4, -0.5); nam.mu(false); nam.dat(matBuoc, x, z, yaw(316)); nam.dung({ t: 1, expression: 'happy', hands: { left: [0.1, 1.72, -0.55], right: [0.1, 1.78, 0.55] }, elbows: { left: [-0.2, -0.4, -0.9], right: [-0.2, -0.4, 0.9] } }); const [a, b] = trenBe(1.6, 0.35), c = [a, 2.25, b]; return { cam: c, nhin: huong(c, 313, 3.5), fov: 63, b: [x, 1, z, 12], x: HO }; },
  thu1: () => { const c = [mx(8), 2.1, mz(8)]; return { cam: c, nhin: huong(c, 314, 5), fov: 60, b: [c[0], 0, c[2], 14], x: HO }; },
  cua: () => { hien(nam.group, xe.group); const K = MOC.khucCua, [dd, y] = ganDuong(K.x, K.z), hx = -0.08, hz = 0.997; xe.group.position.set(K.x + 0.3, y + 0.03, K.z + 0.75); xe.group.rotation.set(0, Math.atan2(hx, hz) + 0.25, 0); nam.mu(true); nam.dat(matBuoc, K.x - 1.2, K.z - 0.3, yaw(312)); nam.dung({ t: 1, expression: 'happy', hands: { left: [0.02, 1.0, -0.25], right: [0.02, 1.0, 0.25] }, elbows: { left: [-0.4, 0, -0.9], right: [-0.4, 0, 0.9] } }); const c = [K.x + 2.5, y + 2.35, K.z + 4.6]; return { cam: c, nhin: huong(c, 314.5, -3.5), fov: 60, b: [K.x, y, K.z, 13], x: HO }; },
  baico: () => { hien(nam.group); const X = MOC.xichDu, [fx, fz] = huongDo(X.huong), g = (dat(X.x, X.z)); nam.mu(false); nam.dat(() => g, X.x + fx * 0.06, X.z + fz * 0.06, X.yaw); nam.dang({ t: 1, expression: 'happy', pelvis: [-0.02, 0.625, 0], lean: 0.1, headYaw: -0.15, hands: { left: [0.02, 0.95, -0.7], right: [0.02, 0.95, 0.7] }, elbows: { left: [-0.6, -0.5, -0.6], right: [-0.6, -0.5, 0.6] }, feet: { left: [0.52, 0.02, -0.13, 0.1, 0.1], right: [0.44, 0.02, 0.13, 0.05, 0.1] }, knees: { left: [0.7, 0.7, -0.1], right: [0.7, 0.7, 0.1] } }); const [cx, cz] = huongDo(302).map((v) => v * 5.6), c = [X.x - cx, g + 2.6, X.z - cz]; return { cam: c, nhin: huong(c, 308, -2.5), fov: 60, b: [X.x, g, X.z, 13], x: HO }; },
  vom: () => { hien(nam.group); const [x, z] = [79.3, -32.6]; nam.mu(false); nam.dat(matBuoc, x, z, yaw(150)); nam.dung({ t: 1, expression: 'happy', headYaw: 0.05, hands: { left: [0.05, 1.0, -0.26], right: [0.16, 1.78, 0.5] }, elbows: { left: [-0.4, 0, -0.9], right: [-0.1, -0.4, 0.9] } }); const c = [82.6, matBuoc(82.6, -28) + 1.7, -28.2]; return { cam: c, nhin: huong(c, 317, 6), fov: 60, b: [79, dat(79, -33), -33, 12], x: HO }; },
  bechieu: () => ({ ...GOC.be(), troi: 'chieu' }),
  hhbe: () => { const g = GOC.be(); nam.dat(matBuoc, ...trenBe(6.4, 0.5), yaw(306)); nam.dung(nam.spec); return { ...g, troi: 'hoanghon', nhin: huong(g.cam, 310, 4) }; },
  hhdu: () => ({ ...GOC.baico(), troi: 'hoanghon' }),
  hhthuyen: () => ({ ...GOC.thuyen(), troi: 'hoanghon' }),
  hhmat: () => ({ ...GOC.matcuoi(), troi: 'hoanghon' }),
  hhcua: () => ({ ...GOC.cua(), troi: 'hoanghon' }),
  hhtoan: () => ({ ...GOC.toancanh(), troi: 'hoanghon', nhin: [-160, 30, -110] }),
  chu: () => { const c = [mx(5), 2.4, mz(5)]; return { cam: c, nhin: huong(c, 285, 5), fov: 40, b: [c[0], 0, c[2], 14], x: HO }; },
  matcuoi: () => { hien(nam.group); const [x, z] = trenBe(7, 0); nam.mu(false); nam.dat(matBuoc, x, z, yaw(300)); nam.dung({ t: 1, expression: 'laugh', headYaw: 0.1, thumb: 'right', hands: { right: [0.4, 1.28, 0.22] } }); const [a, b] = trenBe(9.6, -1.3), c = [a - 0.6, 1.75, b - 0.4]; return { cam: c, nhin: [x + 0.5, 1.55, z + 0.2], fov: 56, b: [x, 1, z, 12], x: [60, 0, -40, 300] }; },
  thuyen: () => { hien(nam.group); TH.thuyen.dat(-62, -48, 150); const [fx, fz] = huongDo(150), x = -62 + fx * 0.75, z = -48 + fz * 0.75; nam.mu(false); nam.dat(() => 0.13, x, z, yaw(150)); nam.dang({ t: 1, expression: 'happy', pelvis: [0, 0.42, 0], lean: 0.02, headYaw: 0.12, hands: { left: [0.3, 1.25, -0.42], right: [0.34, 0.5, 0.2] }, feet: { left: [0.46, 0, -0.13, 0, 0.1], right: [0.4, 0, 0.13, 0, 0.1] }, knees: { left: [0.7, 0.7, -0.1], right: [0.7, 0.7, 0.1] } }); const c = [x + fx * 5.4 + 1.6, 1.5, z + fz * 5.4 + 0.6]; return { cam: c, nhin: huong(c, 323, 7), fov: 58, b: [x, 1, z, 12], x: HO }; },
  toancanh: () => ({ can: 2, cam: [250, 190, 300], nhin: [-90, 10, -110], fov: 56, b: [60, 5, -20, 60], x: [-60, 0, -60, 620] }),
  cao: () => ({ can: 5, cam: [-60, 900, 130], nhin: [-61, 0, 0], fov: 60, b: [60, 5, -20, 60], x: [-60, 0, -60, 620] }),
};
const mx = (d) => trenBe(d)[0], mz = (d) => trenBe(d)[1];
window.chup = (ten, w, h, chat = 0.94, tuy = null, net = 1) => { AN.forEach((o) => { o.visible = false; }); TH.thuyen.dat(); const g = { ...(GOC[ten] ?? GOC.be)(), ...(tuy ?? {}) }; SK.doi(g.troi ?? 'sang'); r.toneMappingExposure = SK.phoi; cam.near = g.can ?? 0.3; r.setSize(w * net, h * net, false); cam.aspect = w / h; cam.fov = h > w ? g.fov * 1.12 : g.fov * 0.86; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  den(gan, g.b.slice(0, 3), g.b[3], 60 + g.b[3] * 3); gan.shadow.normalBias = g.b[3] / 1500; den(xa, g.x.slice(0, 3), g.x[3], 1500); xa.shadow.normalBias = g.x[3] / 500; { const v = cam.getWorldDirection(new THREE.Vector3()); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); }
  TH.truocVe(r, cam, g.t ?? 3, g.du ?? 0); r.render(S, cam); return r.domElement.toDataURL('image/jpeg', chat); };
window.SOI = { AN, xa, gan, S, TH, cam, r, SK, nam, dat, xe, matBuoc, trenBe, yaw, ganDuong }; window.thongTin = () => ({ tam: r.info.render.triangles, ...TH.thongTin }); window.ready = true;
