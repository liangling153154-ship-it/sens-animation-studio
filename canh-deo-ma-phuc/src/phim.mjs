/** Cảnh anh Nam chạy xe máy qua chân đèo Mã Phục. Hiện mới có hai góc ảnh thử: "duong" (giữa đường) và "cao" (trên cao). */
import * as THREE from 'three';
import { taoPhanChieu, datXe } from '/tap-3-mat-than/src/nhan-vat.mjs'; import { taoDienVien } from '/tap-4-dap-nhim/src/dien-vien.mjs'; import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs';
import { sanKhau, NANG } from './troi.mjs'; import { phongCanh } from './phong-canh.mjs'; import { dat, yDuong } from './dia-hinh.mjs';

await napPhong(); const W = 1080, H = 1920, PI = Math.PI;
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
const env = taoPhanChieu(THREE, r), SK = sanKhau(), { S } = SK, PC = phongCanh(S), { N, xe, xeK, trau } = taoDienVien(S, env), nam = N.nam;
for (const o of [N.ong.group, N.ba.group, N.khach.group, xeK.group, trau.group]) o.visible = false;
const cam = new THREE.PerspectiveCamera(60, W / H, 0.25, 2600);
/** Nam chạy trên làn phải về phía đèo (-Z). */
function namChay({ x = 1.35, z = 100, t = 0, lac = 0, ...o } = {}) {
  datXe(xe, (a, b) => yDuong(b) + 0.03, x, z, PI + 0.03 * lac, { roll: 0.05 * lac }); xe.set({ t, steer: 0.04 * lac, wheelSpin: -z / 0.26, speed: 45, frontBrake: 0, rearBrake: 0, headlight: false });
  nam.mu(true); nam.cuoi(xe, { t, chop: 0, expression: 'surprised', headYaw: 1.12, headPitch: 0.26, headRoll: -0.06, twist: 0.28, speed: 45, mieng: 'o', ha: 0.9, ...o });
}
/** Hai góc ảnh thử. */
export const GOC = {
  rieng: { cam: [2.5, 2.5, 113.6], nhin: [-1.6, 4.0, 100], fov: 70, nam: { z: 107.6, x: 0.95 } },
  rieng2: { cam: [0.6, 3.6, 115], nhin: [-1.5, 5.2, 100], fov: 72, nam: { z: 107.4, x: 0.95 } },
  duong: { cam: [-0.2, 1.3, 116], nhin: [-0.85, 4.75, 100], fov: 76, nam: { z: 106.7 } },
  cao: { cam: [2.4, 13.2, 123.5], nhin: [-7.5, 7.6, 60], fov: 80, nam: { z: 101.5 } },
};
const TO = document.createElement('canvas'), BUT = TO.getContext('2d'); // ảnh vẽ to gấp `net` lần rồi thu lại cho mịn
window.chup = (ten, w, h, chat = 0.95, tuy = null, net = 1) => {
  const g = { ...(GOC[ten] ?? GOC.duong), ...(tuy ?? {}) }; r.setSize(w * net, h * net, false); namChay(g.nam);
  cam.aspect = w / h; cam.fov = g.fov; cam.position.set(...g.cam); cam.up.set(0, 1, 0); cam.lookAt(...g.nhin); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); SK.vom.position.copy(cam.position);
  const zn = g.nam?.z ?? 100; SK.ganQuanh([0, 0, zn - 3], g.bong ?? 18); SK.xaQuanh([-20, 20, zn - 150], 225); r.render(S, cam); if (net === 1) return r.domElement.toDataURL('image/jpeg', chat); TO.width = w; TO.height = h; BUT.imageSmoothingQuality = 'high'; BUT.drawImage(r.domElement, 0, 0, w, h); return TO.toDataURL('image/jpeg', chat);
};
// ==================== ĐOẠN MỞ ĐẦU 3 GIÂY, 2 GÓC (ghép vào đầu tập Đập nhím) ====================
// Máy quay chỉ trượt êm một hướng: không nảy, không lia, không lắc.
export const DAI = 3; const CAT = 1.2, V = 10, mem = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); }, tron_ = (a, b, k) => a + (b - a) * k;
/** t: thời gian để xe trôi; tg: thời gian của khung hình (dáng Nam và khung máy đứng yên trong lúc gộp nhòe). */
function dien(t, tg = t) {
  const goc = tg < CAT ? 1 : 2; let z, c, n, fov; SK.bu.position.set(-4, 4, goc === 1 ? -8 : 7); SK.bu.intensity = goc === 1 ? 1.5 : 0.55;
  if (goc === 1) { // cận mặt: Nam đang cười, ngửa cổ lên, há mồm
    const k = mem(0.3, 0.72, tg), d = tg / CAT; z = 92 - V * t; namChay({ x: 1.1, z, t: tg, lac: 0, expression: k > 0.4 ? 'surprised' : 'happy', mieng: k > 0.3 ? 'o' : null, ha: 0.8 + 0.7 * k, headYaw: tron_(0.1, 0.8, k), headPitch: tron_(0, 0.34, k), headRoll: -0.08 * k, twist: 0.2 * k });
    c = [1.1 - tron_(1.72, 1.52, d), 1.14, z - tron_(2.45, 2.1, d)]; n = [1.1, 1.22, z + 0.1]; fov = 50;
  } else { // sau lưng Nam, máy nhấc lên từ từ: vách núi, hai ruộng dong riềng, đường về phía đèo
    const s = t - CAT, k = (tg - CAT) / (DAI - CAT); z = 126 - V * s; namChay({ x: 1.1, z, t: tg, lac: 0, headYaw: tron_(0.95, 0.6, mem(0.5, 1, k)), headPitch: 0.26 });
    c = [tron_(0.6, 1.2, k), tron_(2.1, 4.6, k), z + tron_(6.0, 8.6, k)]; n = [c[0] - tron_(3.2, 4.0, k), c[1] + tron_(1.9, 0.9, k), c[2] - 30]; fov = 72;
  }
  return { goc, z, c, n, fov };
}
let gocCu = 0; const NHOE = document.createElement('canvas'), BN = NHOE.getContext('2d');
/** Một khung phim tại giây T; mỗi khung gộp vài lát thời gian cho chuyển động nhòe mềm. */
window.LOC = 'sepia(0.07) saturate(1.0) brightness(0.985)';
window.khung = (T, w, h, chat = 0.95, net = 1.5) => {
  const lat = net === 1 ? 1 : 8, W2 = Math.round(w * net), H2 = Math.round(h * net); r.setSize(W2, H2, false); NHOE.width = w; NHOE.height = h; BN.imageSmoothingQuality = 'high';
  for (let i = 0; i < lat; i++) { const g = dien(T + (i / lat) * 0.4 / 15, T); cam.aspect = w / h; cam.fov = g.fov; cam.position.set(...g.c); cam.up.set(0, 1, 0); cam.lookAt(...g.n); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); SK.vom.position.copy(cam.position);
    SK.ganQuanh([0, 0, g.z + 0], 18); if (g.goc !== gocCu) { gocCu = g.goc; SK.xaQuanh([-20, 20, -40], 225); } r.render(S, cam); BN.filter = LOC; BN.globalAlpha = 1 / (i + 1); BN.drawImage(r.domElement, 0, 0, w, h); }
  BN.globalAlpha = 1; return NHOE.toDataURL('image/jpeg', chat);
};
window.hoBanh = () => { xe.group.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(xe.group); return b.min.y - dat(1.1, xe.group.position.z); };
window.SOI = { S, PC, cam, r, SK, nam, xe }; window.thongTin = () => ({ tam: r.info.render.triangles, ...PC.thongTin }); window.ready = true;
