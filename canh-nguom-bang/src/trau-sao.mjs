/** Thằng bé cưỡi trâu thổi sáo. */
import * as THREE from 'three'; const { sin, cos, PI, abs } = Math, V = (x, y, z) => new THREE.Vector3(x, y, z);
let sao = null;
const taoSao = () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xd9a650, roughness: 0.6 }), d = new THREE.MeshStandardMaterial({ color: 0x5b3a1c, roughness: 0.8 }), o = (r, l, z, c) => { const q = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 12), c); q.rotation.x = PI / 2; q.position.z = z; q.castShadow = true; g.add(q); }; o(0.017, 0.62, 0.2, m); for (const z of [-0.1, 0.08, 0.3, 0.5]) o(0.0195, 0.022, z, d); return g; };
/** f: hàm mặt đất; x, z, yaw: chỗ trâu đứng; dang: dáng trâu (t, step, yaw, pitch); be: dáng thằng bé đè lên. */
export function trauSao(n, trau, f, x, z, yaw, { t = 0, step = null, yaw: ngo = 0, pitch = 0, thoi = true, xoay = 1.05, ...be } = {}) {
  const y = f(x, z), nh = step === null ? 0 : 0.02 * abs(sin(step * 3.4)); trau.group.visible = true; trau.group.position.set(x, y + nh, z); trau.group.rotation.set(0, yaw, 0); trau.dang({ t, step, yaw: ngo, pitch });
  if (!sao) sao = taoSao(); if (sao.parent !== n.dau) n.dau.add(sao); sao.visible = thoi; sao.position.set(...SAO.o); sao.rotation.set(0.16, xoay, 0, 'YXZ');
  const k = 1 / n.K.cao, B = (a) => a.map((v) => v * k), L = 1.63 + nh; n.group.visible = true; n.dat(() => y, x, z, yaw);
  const o = { t, chop: 0, gioiHan: 0, pelvis: B([-0.12, L, 0]), lean: -0.03, feet: { left: B([0.06, L - 0.42, -0.5]), right: B([0.06, L - 0.42, 0.5]) }, knees: { left: [0.6, 0.35, -1], right: [0.6, 0.35, 1] }, gapThem: 0.3, expression: 'happy', headRoll: 0.07 * sin(t * 3.2), headYaw: 0.08 * sin(t * 1.6), ...be };
  if (!thoi) return n.dang(o);
  n.dang(o); n.group.updateMatrixWorld(true); const diem = (d, z2) => { const p = sao.localToWorld(V(0.0, -0.02 + d, z2)).sub(n.group.position), s = sin(yaw), c = cos(yaw); return B([p.x * s + p.z * c, p.y, -p.x * c + p.z * s]); }, ng = (i) => 0.012 * sin(t * 11 + i * 2);
  n.dang({ ...o, hands: { left: diem(ng(0), 0.13), right: diem(ng(1), 0.36) }, elbows: { left: [0.1, -0.8, -0.7], right: [-0.1, -0.7, 0.8] }, ban: { left: { F: [0.4, 0.5, 0.75], P: [-0.8, 0, 0.5], kieu: 'nam' }, right: { F: [0.5, 0.5, -0.7], P: [0.7, 0, 0.7], kieu: 'nam' } } });
}
export const SAO = { o: [0.19, -0.125, 0] };
