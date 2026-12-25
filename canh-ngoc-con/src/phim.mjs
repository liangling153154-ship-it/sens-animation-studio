/** Ảnh xem trước bối cảnh Ngọc Côn. */
import * as THREE from 'three';
import { taoPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs'; import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; import { taoDienVien } from '/tap-4-dap-nhim/src/dien-vien.mjs';
import { sanKhauNgocCon, ngocCon, duongLeo, dat, matBuoc, MOC, DAI_LEO } from './ngoc-con.mjs';
await napPhong(); const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
const SK = sanKhauNgocCon('som'), { S, gan, xa } = SK, NC = ngocCon(S, r), { N, xe, xeK, trau } = taoDienVien(S, taoPhanChieu(THREE, r)), nam = N.nam; for (const o of [N.ong.group, N.ba.group, N.khach.group, xe.group, xeK.group, trau.group, nam.group]) o.visible = false;
const L = SK.nang, cam = new THREE.PerspectiveCamera(50, 1, 0.3, 9000);
export const den = (d, p, R, xa_) => { d.target.position.set(...p); d.position.copy(d.target.position).addScaledVector(L, xa_); Object.assign(d.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: xa_ * 2.2 }); d.shadow.camera.updateProjectionMatrix(); d.target.updateMatrixWorld(); d.updateMatrixWorld(); d.shadow.needsUpdate = true; };
export const D = MOC.diemNgam, mat = (u, lui, len, lech = 0) => { const p = duongLeo(u); return [p.x - p.hx * lui - p.hz * lech, dat(p.x - p.hx * lui - p.hz * lech, p.z - p.hz * lui + p.hx * lech) + len, p.z - p.hz * lui + p.hx * lech]; }, huong = (c, b, e, d = 100) => { const q = Math.PI / 180; return [c[0] + d * Math.sin(b * q), c[1] + d * Math.tan(e * q), c[2] - d * Math.cos(b * q)]; };
const mD = [D.x + 3.6, D.y + 2.3, D.z - 1.4], di = (u, o = {}) => { const p = duongLeo(u); nam.group.visible = true; nam.mu(false); nam.dat(matBuoc, p.x, p.z, p.yaw); nam.di(u * DAI_LEO, { t: 1, lean: -0.16, ...o }); return p; };
const dungNgam = (o = {}) => { const d = MOC.dungDa; nam.group.visible = true; nam.mu(false); nam.dat(matBuoc, d.x, d.z, Math.PI - (105 * Math.PI) / 180); nam.dung({ t: 1, expression: 'happy', headYaw: 0.12, hands: { left: [0.02, 1.0, -0.25], right: [0.02, 1.0, 0.25] }, elbows: { left: [-0.4, 0, -0.9], right: [-0.4, 0, 0.9] }, ...o }); return d; };
export const GOC = {
  thung: () => { const c = [D.x + 4.5, D.y + 2.6, D.z + 0.6]; return { cam: c, nhin: huong(c, 113, -4.5), fov: 34, can: 0.8, b: [D.x, D.y, D.z, 14], x: [900, 0, 300, 1100] }; },
  dungda: () => { const d = dungNgam(), y = matBuoc(d.x, d.z), c = [d.x - 4.1, y + 1.25, d.z - 0.55]; return { cam: c, nhin: huong(c, 108, -2), fov: 50, b: [D.x, D.y, D.z, 12], x: [900, 0, 300, 1100] }; },
  sang: () => { const c = [D.x + 4.4, D.y + 2.4, D.z + 0.2]; return { cam: c, nhin: huong(c, 109, 1.5), fov: 44, can: 0.8, troi: 'binhminh', b: [D.x, D.y, D.z, 14], x: [900, 0, 300, 1100] }; },
  moc: () => ({ ...GOC.dungda(), troi: 'binhminh' }),
  ngam: () => ({ cam: mD, nhin: huong(mD, 84, -9), fov: 62, can: 0.6, b: [D.x, D.y, D.z, 14], x: [700, 0, 100, 1100] }),
  lung: () => { nam.group.visible = true; nam.mu(false); nam.dat(dat, D.x + 0.9, D.z - 0.7, Math.PI / 2 + 0.05); nam.dung({ t: 1, expression: 'happy', headYaw: 0.15, hands: { left: [0.02, 1.0, -0.25], right: [0.02, 1.0, 0.25] }, elbows: { left: [-0.4, 0, -0.9], right: [-0.4, 0, 0.9] } }); const c = [D.x - 3.1, D.y + 2.15, D.z + 0.5]; return { cam: c, nhin: huong(c, 83, -9), fov: 62, b: [D.x, D.y, D.z, 12], x: [500, 0, -100, 900] }; },
  bay: () => ({ can: 1, cam: [215, 128, -330], nhin: [-75, 42, -40], fov: 50, b: [-90, 40, -80, 130], x: [0, 0, 0, 750] }),
  duong: () => ({ can: 1, cam: [-330, 88, -330], nhin: [-60, 60, 10], fov: 46, b: [-100, 40, -90, 130], x: [0, 0, 0, 750] }),
  chan: () => { const p = di(0.045); return { cam: [CH.x - 1.5, CH.y + 2.3, CH.z - 8], nhin: [p.x + 1, p.y + 3.2, p.z + 6], fov: 60, b: [CH.x, CH.y, CH.z, 24], x: [-100, 0, -100, 400] }; },
  giua: () => { const p = di(0.55); return { cam: mat(0.55, 3.3, 1.75, 0.35), nhin: [p.x + p.hx * 5, p.y + 2.2, p.z + p.hz * 5], fov: 60, b: [p.x, p.y, p.z, 20], x: [-100, 0, -100, 400] }; },
  gan: () => { const p = di(0.93); return { cam: mat(0.93, 3.4, 1.9, -0.4), nhin: [p.x + p.hx * 5, p.y + 1.5, p.z + p.hz * 5], fov: 62, b: [p.x, p.y, p.z, 18], x: [-100, 0, -100, 500] }; },
  da: () => { const p = di(0.62); return { cam: mat(0.62, -3.1, 1.5, 0.5), nhin: [p.x - p.hx * 3, p.y + 0.35, p.z - p.hz * 3], fov: 56, b: [p.x, p.y, p.z, 14], x: [-100, 0, -100, 400] }; },
  bando: () => ({ can: 2, cam: [-420, 620, 620], nhin: [330, 0, -170], fov: 50, b: [0, 60, 0, 60], x: [350, 0, -100, 1100] }),
}; const CH = MOC.chanNui;
const TO = document.createElement('canvas'), BUT = TO.getContext('2d');
window.chup = (ten, w, h, chat = 0.94, tuy = null, net = 1) => { nam.group.visible = false; const g = { ...(GOC[ten] ?? GOC.ngam)(), ...(tuy ?? {}) }; SK.doi(g.troi ?? 'som'); r.toneMappingExposure = SK.phoi; cam.near = g.can ?? 0.3; r.setSize(w * net, h * net, false); cam.aspect = w / h; cam.fov = h > w ? g.fov * 1.12 : g.fov * 0.86; cam.position.set(...g.cam); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); 
  den(gan, g.b.slice(0, 3), g.b[3], 60 + g.b[3] * 3); gan.shadow.normalBias = g.b[3] / 1500; den(xa, g.x.slice(0, 3), g.x[3], 1500); xa.shadow.normalBias = g.x[3] / 500; { const v = cam.getWorldDirection(new THREE.Vector3()); SK.bu.position.set(-v.x * 5 - v.z * 3, 4, -v.z * 5 + v.x * 3); } NC.truocVe(r, cam, g.t ?? 3); r.render(S, cam); if (net === 1) return r.domElement.toDataURL('image/jpeg', chat); TO.width = w; TO.height = h; BUT.imageSmoothingQuality = 'high'; BUT.drawImage(r.domElement, 0, 0, w, h); return TO.toDataURL('image/jpeg', chat); };
window.SOI = { S, NC, cam, r, SK, nam, dat, duongLeo }; window.thongTin = () => ({ tam: r.info.render.triangles, ...NC.thongTin }); window.ready = true;
