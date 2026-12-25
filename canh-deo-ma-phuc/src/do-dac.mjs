/** Nhà mái tôn, cột điện, cột cao thế, cột cây số, cọc tiêu, dây điện. */
import { THREE, C, V3, Khoi, mulberry32, sin, cos, PI, abs, lerp } from '/tap-2-mac-kham/src/do-canh.mjs';

const hop = (w, h, d) => new THREE.BoxGeometry(w, h, d), tru = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n);
/** Nhà một tầng mái tôn hai dốc; mặt trước là +Z rồi xoay theo a. */
export function nhaTon(K, { x, y, z, a = 0, w = 8, d = 5, h = 2.9, mai = 0x9c4a3c, tuong = 0xcfcabd, doc = 0.9, vay = null, cua = 0x3f5a66 }) {
  const M0 = K.goc.clone(); K.goc.multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z)); const L = Math.hypot(d / 2 + 0.5, doc), g = Math.atan2(doc, d / 2 + 0.5);
  K.them(hop(w, h + 0.6, d), tuong, [0, h / 2 - 0.3, 0]); if (vay) K.them(hop(w * 0.34, h, 0.06), vay, [w * 0.31, h / 2, d / 2 + 0.04]);
  for (const s of [-1, 1]) { const hh = new THREE.BufferGeometry(); hh.setAttribute('position', new THREE.Float32BufferAttribute(s > 0 ? [w / 2, h, -d / 2, w / 2, h + doc * 0.86, 0, w / 2, h, d / 2] : [-w / 2, h, d / 2, -w / 2, h + doc * 0.86, 0, -w / 2, h, -d / 2], 3)); K.them(hh, tuong); }
  const n = Math.round(w / 0.62); for (const s of [-1, 1]) for (let i = 0; i < n; i++) K.them(hop((w + 0.7) / n, 0.05, L), C(mai).multiplyScalar(i % 2 ? 0.9 : 1.08).getHex(), [-(w + 0.7) / 2 + ((i + 0.5) * (w + 0.7)) / n, h + doc / 2 + 0.02 + (i % 2) * 0.025, s * (d / 4 + 0.25)], [s * g, 0, 0]);
  K.them(hop(w + 0.75, 0.07, 0.3), C(mai).multiplyScalar(0.8).getHex(), [0, h + doc + 0.03, 0]).them(hop(1.0, 2.05, 0.06), cua, [-w * 0.22, 1.02, d / 2 + 0.03]).them(hop(1.1, 0.95, 0.06), 0x2f3d44, [w * 0.08, 1.5, d / 2 + 0.03]).them(hop(1.24, 0.07, 0.1), 0xeae6da, [w * 0.08, 2.01, d / 2 + 0.05]); 
  const M = C(mai).multiplyScalar(0.92).getHex(), SAM = C(tuong).multiplyScalar(0.72).getHex(), hien = Math.min(1.7, d * 0.36), hx = -w * 0.12, hw = w * 0.72; // nền, chân tường, hiên trước có ba cột
  K.them(hop(w + 0.5, 0.5, d + 0.5), 0xb9b2a2, [0, -0.17, 0]).them(hop(w + 0.05, 0.42, d + 0.05), SAM, [0, 0.27, 0]).them(hop(hw + 0.4, 0.34, hien + 0.3), 0xc6bfae, [hx, -0.1, d / 2 + hien / 2]);
  for (let i = 0; i < 8; i++) K.them(hop(hw / 8 + 0.01, 0.045, Math.hypot(hien + 0.35, 0.42)), C(mai).multiplyScalar(i % 2 ? 0.86 : 1.02).getHex(), [hx - hw / 2 + ((i + 0.5) * hw) / 8, h - 0.42 + (i % 2) * 0.02, d / 2 + hien / 2 + 0.12], [Math.atan2(0.42, hien + 0.35), 0, 0]);
  for (const k of [-0.48, 0, 0.48]) K.them(hop(0.11, h - 0.6, 0.11), 0xe7e0d0, [hx + hw * k, (h - 0.6) / 2, d / 2 + hien + 0.05]);
  for (const s of [-1, 1]) K.them(hop(0.06, 0.95, 1.05), 0x2f3d44, [s * (w / 2 + 0.02), 1.55, 0]).them(hop(0.09, 0.07, 1.2), 0xeae6da, [s * (w / 2 + 0.03), 2.06, 0]).them(hop(0.09, 0.07, 1.2), 0xeae6da, [s * (w / 2 + 0.03), 1.04, 0]).them(hop(0.09, 0.95, 0.06), 0xeae6da, [s * (w / 2 + 0.03), 1.55, 0]);
  K.them(tru(0.52, 0.52, 1.15, 14), 0xc9d3d8, [w / 2 + 0.95, 1.75, -d * 0.2]).them(tru(0.54, 0.54, 0.05, 14), 0x9fabb2, [w / 2 + 0.95, 1.75, -d * 0.2]); for (const [p, q] of [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]]) K.them(hop(0.07, 1.3, 0.07), 0x7d8288, [w / 2 + 0.95 + p, 0.55, -d * 0.2 + q]);
  K.goc.copy(M0);
}
/** Cột bê tông có xà ngang, trả các điểm mắc dây. */
export function cotDien(K, { x, y, z, cao = 8, a = 0, nga = 0 }) { K.them(tru(0.085, 0.14, cao, 7), 0xbdb3a0, [x + nga * cao * 0.5, y + cao / 2, z], [0, 0, -nga]); const t = [x + nga * cao, y + cao - 0.35, z], u = [cos(a), sin(a)], ds = []; K.them(hop(1.5, 0.09, 0.09), 0x7d756a, t, [0, -a, 0]); for (const s of [-0.66, 0, 0.66]) { K.them(tru(0.035, 0.05, 0.16, 6), 0x5e4a3c, [t[0] + u[0] * s, t[1] + 0.12, t[2] + u[1] * s]); ds.push([t[0] + u[0] * s, t[1] + 0.2, t[2] + u[1] * s]); } return ds; }
/** Cột cao thế khung thép; trả các đầu xà. */
export function caoThe(K, { x, y, z, cao = 34, a = 0, mau = 0xaab4bb }) {
  const M0 = K.goc.clone(); K.goc.multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z)); const A = new V3(), B = new V3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), thanh = (p, q, r = 0.075) => { A.set(...p); B.set(...q); const L = A.distanceTo(B); Q.setFromUnitVectors(new V3(0, 1, 0), B.clone().sub(A).normalize()); E.setFromQuaternion(Q); K.them(tru(r, r, L, 4), mau, A.add(B).multiplyScalar(0.5).toArray(), [E.x, E.y, E.z]); };
  const nua = (h) => (h < 0.62 ? lerp(2.9, 0.95, h / 0.62) : lerp(0.95, 0.5, (h - 0.62) / 0.38)), H = [0, 0.13, 0.25, 0.36, 0.46, 0.55, 0.62, 0.7, 0.78, 0.86, 0.94]; const g = (h, i) => { const w = nua(h); return [[w, h * cao, w], [-w, h * cao, w], [-w, h * cao, -w], [w, h * cao, -w]][i % 4]; };
  for (let k = 0; k < H.length - 1; k++) for (let i = 0; i < 4; i++) { thanh(g(H[k], i), g(H[k + 1], i), 0.12); thanh(g(H[k], i), g(H[k + 1], i + 1)); thanh(g(H[k], i + 1), g(H[k + 1], i)); thanh(g(H[k + 1], i), g(H[k + 1], i + 1)); }
  const dau = []; for (const [h, L] of [[0.66, 5.4], [0.79, 4.4], [0.91, 3.4]]) for (const s of [-1, 1]) { const p = [s * L, h * cao, 0], w = nua(h); for (const q of [-1, 1]) { thanh([s * w, h * cao, q * w], p, 0.09); thanh([s * w, (h + 0.06) * cao, q * w], p); } dau.push(new V3(p[0], p[1] - 1.2, 0).applyMatrix4(K.goc).toArray()); K.them(tru(0.07, 0.07, 1.2, 5), 0x6b4a3a, [p[0], p[1] - 0.6, 0]); }
  for (let i = 0; i < 4; i++) thanh(g(0.94, i), [0, cao, 0], 0.1); dau.push(new V3(0, cao, 0).applyMatrix4(K.goc).toArray()); K.goc.copy(M0); return dau;
}
/** Dây võng nối hai điểm. */
export function day(G, ds, mau = 0x2b3136, mo = 0.75) { const P = []; for (const [p, q, vong] of ds) { const n = 22; for (let i = 0; i < n; i++) for (const k of [i / n, (i + 1) / n]) P.push(lerp(p[0], q[0], k), lerp(p[1], q[1], k) - vong * 4 * k * (1 - k), lerp(p[2], q[2], k)); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: mau, transparent: true, opacity: mo })); l.frustumCulled = false; G.add(l); return l; }
/** Cột cây số quốc lộ: thân trắng, chỏm đỏ có chữ QL3. */
export function cotKm(G, { x, y, z, a = 0 }) {
  const g = new THREE.Group(), L = (c) => new THREE.MeshLambertMaterial({ color: c }), than = new THREE.Mesh(hop(0.4, 0.52, 0.2), L(0xf4f1e8)), dau = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 22, 1, false, -PI / 2, PI), L(0xcf3a30)); than.position.y = 0.26; dau.rotation.set(PI / 2, 0, 0); dau.rotation.order = 'YXZ'; dau.position.y = 0.6; const bang = new THREE.Mesh(hop(0.4, 0.09, 0.2), L(0xcf3a30)); bang.position.y = 0.56;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const k = c.getContext('2d'); k.fillStyle = '#fff'; k.font = '800 92px "Be Vietnam Pro", sans-serif'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText('QL3', 128, 68); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const chu = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.16), new THREE.MeshLambertMaterial({ map: t, transparent: true })); chu.position.set(0, 0.62, 0.104); g.add(than, bang, dau, chu); g.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); g.position.set(x, y, z); g.rotation.y = a; g.scale.setScalar(1.25); G.add(g); return g;
}
/** Cọc tiêu trắng đầu đỏ. */
export const cocTieu = (K, x, y, z) => { K.them(hop(0.15, 0.78, 0.15), 0xf2efe6, [x, y + 0.36, z]).them(hop(0.155, 0.16, 0.155), 0xd23b30, [x, y + 0.72, z]); };
