/** Ảnh xem trước địa hình hang Ngườm Bang. */
import * as THREE from 'three'; import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs';
import { sanKhauNguomBang, nguomBang, matBuoc } from './nguom-bang.mjs'; import { KHI } from '/canh-ngoc-con/src/khi-troi.mjs';
import { taoPhanChieu, datXe } from '/tap-3-mat-than/src/nhan-vat.mjs'; import { taoDienVien } from '/tap-4-dap-nhim/src/dien-vien.mjs';
await napPhong(); const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping;
const SK = sanKhauNguomBang(), { S, gan, xa, nang: L } = SK, NB = nguomBang(S), cam = new THREE.PerspectiveCamera(50, 1, 0.3, 9000);
export const den = (d, p, R, xa_) => { d.target.position.set(...p); d.position.copy(d.target.position).addScaledVector(L, xa_); Object.assign(d.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: xa_ * 2.2 }); d.shadow.camera.updateProjectionMatrix(); d.target.updateMatrixWorld(); d.updateMatrixWorld(); d.shadow.needsUpdate = true; };
const { N, xe, xeK, trau } = taoDienVien(S, taoPhanChieu(THREE, r)), AN = [N.nam.group, N.ong.group, N.ba.group, N.khach.group, xe.group, xeK.group, trau.group];
/** Nam đi xe máy ở (x, z), chỉ để lấy tỉ lệ. */
const lai = ([x, z, yaw], t = 1.2) => { xe.group.visible = N.nam.group.visible = true; datXe(xe, matBuoc, x, z, yaw); xe.set({ t, steer: 0, wheelSpin: 3, speed: 30, frontBrake: 0 }); N.nam.mu(true); N.nam.cuoi(xe, { t, chop: 0, expression: 'happy' }); };
window.SOI = { S, SK, NB, cam, r, N, xe, AN, gan, xa, trau };
export const GOC = {
  xadong: () => ({ cam: [168, 1.9, 1.6], nhin: [57, 21, 0], fov: 58, b: [120, 6, 0, 44], x: [70, 20, 0, 260], den: 0.3 }), // đường thẳng vào cửa có biển chữ
  dong: () => ({ cam: [92, 1.8, 1.4], nhin: [57, 11.5, 0], fov: 60, b: [70, 10, 0, 32], x: [70, 20, 0, 260], den: 0.35 }),
  long: () => ({ cam: [44, 1.9, 1.3], nhin: [-57, 5.4, 0], fov: 62, b: [0, 0, 0, 20], x: [-80, 10, 0, 260] }), // trong hang nhìn ra cửa tây
  ratay: () => ({ cam: [-38, 1.8, 1.2], nhin: [-90, 6.4, -4], fov: 62, b: [-90, 4, 0, 34], x: [-140, 10, 0, 300], troi: 'chieu' }),
  tay: () => ({ cam: [-92, 2.6, 7.2], nhin: [-57, 8.4, 1.6], fov: 62, b: [-72, 8, 4, 30], x: [-80, 20, 0, 260], troi: 'chieu', den: 0.35 }),
  sanh: () => ({ cam: [-14, 1.9, -1.5], nhin: [-36, 3.6, -13], fov: 60, b: [0, 0, 0, 20], x: [-80, 10, 0, 260] }),
  radong: () => ({ cam: [34, 1.8, -1.2], nhin: [90, 5.2, 2], fov: 62, b: [95, 4, 0, 40], x: [150, 10, 0, 300] }), // ra Bản Bang
  tren: () => ({ can: 3, cam: [246, 66, 40], nhin: [62, 17, -4], fov: 54, b: [130, 0, 0, 90], x: [80, 30, 0, 420] }), // flycam phía Bản Bang
  trentay: () => ({ can: 3, cam: [-214, 60, 5], nhin: [-62, 10, 3], fov: 54, b: [-120, 0, 0, 90], x: [-80, 30, 0, 420], troi: 'chieu' }),
  namdong: () => ({ ...GOC.dong(), cam: [97, 1.7, 1.2], nhin: [57, 10.6, -0.6], nam: [86.5, -1.6, -Math.PI / 2] }),
  longxua: () => ({ cam: [40, 1.7, 0.2], nhin: [-20, 1.5, 0], fov: 62, b: [0, 0, 0, 20], x: [-80, 10, 0, 260], phoi: 1.5 }),
  raxua: () => ({ cam: [42, 1.6, -0.2], nhin: [90, 2.1, 0.2], fov: 56, b: [130, 4, 0, 80], x: [230, 10, 0, 300], troi: 'tho', t: 6 }), // từ khe hẹp nhìn ra Bản Bang thời xưa
  banxua: () => ({ cam: [49.5, 1.75, 0.1], nhin: [130, 4.6, -3.5], fov: 60, b: [150, 4, 0, 90], x: [230, 10, 0, 300], troi: 'tho', t: 6 }), // vừa tới miệng khe, bản Bang hiện ra
  banbang: () => ({ cam: [86, 5.2, 7.5], nhin: [178, 9.5, -8], fov: 52, b: [165, 4, 0, 90], x: [230, 10, 0, 300], troi: 'tho', t: 6 }),
  bantren: () => ({ can: 2, cam: [96, 27, 17], nhin: [215, 5, -4], fov: 52, b: [190, 4, 0, 110], x: [230, 10, 0, 300], troi: 'tho', t: 6 }),
  bando: () => ({ dac: 0.00012, can: 40, cam: [0, 900, 1], nhin: [0, 0, 0], fov: 50, b: [0, 0, 0, 200], x: [0, 30, 0, 600] }),
};
window.chup = (ten, w, h, chat = 0.94, tuy = null, net = 1) => { const [t0, xua] = ten.split('+'), g = { ...(GOC[t0] ?? GOC.tren)(), ...(tuy ?? {}) }; for (const a of AN) a.visible = false; if (g.nam) lai(g.nam); NB.den(g.den ?? 1); NB.thoi(xua ? 'xua' : 'nay'); SK.doi(g.troi ?? 'sang'); r.toneMappingExposure = SK.phoi * (g.phoi ?? 1); cam.near = g.can ?? 0.2; r.setSize(w * net, h * net, false); cam.aspect = w / h; cam.fov = h > w ? g.fov * 1.12 : g.fov * 0.86; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  den(gan, g.b.slice(0, 3), g.b[3], 60 + g.b[3] * 3); gan.shadow.normalBias = g.b[3] / 700; den(xa, g.x.slice(0, 3), g.x[3], 900); xa.shadow.normalBias = g.x[3] / 500; { const v = cam.getWorldDirection(new THREE.Vector3()); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); }
  NB.truocVe(g.t ?? 3, cam); if (g.dac != null) KHI[11] = g.dac; r.render(S, cam); return r.domElement.toDataURL('image/jpeg', chat); };
window.thongTin = () => ({ tam: r.info.render.triangles, ...NB.thongTin }); window.ready = true;
