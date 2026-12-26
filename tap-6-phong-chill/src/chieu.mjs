/** Phim chiếu trên tường: chính anh Nam chở trâu qua Bản Giốc. chieu(i) trả khung thứ i (16:9); bia(ten) trả hình làm bìa phim. Lệnh: node scripts/dung-chieu.mjs */
import * as THREE from 'three';
import { taoPhanChieu, datXe } from '/tap-3-mat-than/src/nhan-vat.mjs'; import { taoBaNoi } from '/tap-2-mac-kham/src/ba-noi.mjs'; import { taoDienVien } from '/tap-4-dap-nhim/src/dien-vien.mjs';
import { sin, PI } from '/tap-3-mat-than/src/khoi.mjs';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1;
const env = taoPhanChieu(THREE, r), n = taoBaNoi(), P = new THREE.Scene(), { N, xe, xeK, trau } = taoDienVien(P, env), { nam } = N; for (const o of [N.ong, N.ba, N.khach]) o.group.visible = false; xeK.group.visible = false; r.shadowMap.type = THREE.PCFShadowMap;
const mu = nam.muRoi(); mu.scale.multiplyScalar(1.5); mu.rotation.y = -PI / 2; mu.position.set(0, 0.17, 0.02); trau.rig.headPivot.add(mu);
const q1 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), cam = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 420);
function canh(noi, t, x, p, l, fov, w, h, net = 'sung', yaw = 0, z = 0.35) {
  const s = n[noi]; s.chay(t); s.vong?.(0, 30, 0); s.scene.add(nam.group, xe.group, trau.group); datXe(xe, s.dat, x, z, PI / 2 + yaw); xe.set({ t, wheelSpin: x / 0.26, speed: 20, headlight: false }); nam.mu(true); nam.cuoi(xe, { t, expression: net, headYaw: -0.6, headRoll: 0.06 * sin(t * 3), leanPitch: -0.08, mieng: 'toe', ha: 0.8 });
  xe.group.updateMatrix(); trau.group.position.copy(new THREE.Vector3(0, 0.93 + 0.015 * sin(t * 13), -0.66).applyMatrix4(xe.group.matrix)); trau.group.quaternion.copy(xe.group.quaternion).multiply(q1.setFromAxisAngle(X, -1)); trau.group.scale.setScalar(0.45); trau.dang({ t, mode: 'ngu', yaw: 0.35 * sin(t * 2), pitch: 0.2 }); trau.rig.neckPivot.rotation.x += 0.55;
  r.setSize(w, h, false); cam.aspect = w / h; cam.fov = fov; cam.position.set(...p); cam.lookAt(...l); cam.updateProjectionMatrix(); s.scene.userData.truoc?.(r, cam); r.render(s.scene, cam); return r.domElement.toDataURL('image/jpeg', 0.88);
}
window.chieu = (i) => { const t = i / 15, x = -2.0 + 0.62 * t; return canh('banGioc', t, x, [x * 0.7 + 0.5, 1.4, 5.2], [x * 0.7 - 0.25, 1.5, 0], 31, 640, 360); };
const BIA = { banGioc: [[0.3, 1.7, 5.0], [0.15, 1.8, 0], 40], matThan: [[0.2, 1.35, 5.0], [0.1, 1.95, 0], 44], suoi: [[0.2, 2.0, 5.2], [0.1, 1.9, 0], 42] };
window.bia = (k) => canh(k, 1.3, 0.1, ...BIA[k], 400, 560, k === 'suoi' ? 'ngan' : 'sung', -0.45);
window.ready = true;
