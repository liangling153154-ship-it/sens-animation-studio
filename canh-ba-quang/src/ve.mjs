/** Đồ nghề vẽ khối (chép từ cảnh làng giấy Dìa Trên): khung toạ độ riêng, thanh tròn, mảng tường nhiều ô, mái ngói máng có sống vữa trắng. */
import { THREE, C, Khoi, mulberry32, lerp, sin, cos } from '/tap-2-mac-kham/src/do-canh.mjs';
const V3 = THREE.Vector3, LEN = new V3(0, 1, 0), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), a0 = new V3(), a1 = new V3(), a2 = new V3(), E = new V3(), F = new V3(), k0 = new THREE.Color();
export const HOP = new THREE.BoxGeometry(1, 1, 1), CUC = [0, 1, 2].map((n) => new THREE.IcosahedronGeometry(1, n));
export class Ve extends Khoi {
  /** Đặt khung riêng: gốc (x, y, z), xoay ry quanh trục đứng. */
  khung(x, y, z, ry = 0, s = 1) { this.goc.makeRotationY(ry).scale(new V3(s, s, s)).setPosition(x, y, z); return this; }
  ba(a, b, c, m, k = 1) { a0.set(...a).applyMatrix4(this.goc); a1.set(...b).applyMatrix4(this.goc); a2.set(...c).applyMatrix4(this.goc); E.subVectors(a1, a0).cross(F.subVectors(a2, a0)).normalize(); k0.set(m).multiplyScalar(k); for (const v of [a0, a1, a2]) { this.p.push(v.x, v.y, v.z); this.n.push(E.x, E.y, E.z); this.c.push(k0.r, k0.g, k0.b); } return this; }
  /** Bốn góc theo chiều ngược kim đồng hồ khi nhìn từ mặt ngoài. */
  tu(a, b, c, d, m, k = 1) { return this.ba(a, b, c, m, k).ba(a, c, d, m, k); }
  hop(m, p, s, r = [0, 0, 0]) { return this.them(HOP, m, p, r, s); }
  ong(a, b, r, m, canh = 6, r2 = r) { const d = new V3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); e0.setFromQuaternion(q0.setFromUnitVectors(LEN, d.divideScalar(L))); return this.them(new THREE.CylinderGeometry(r2, r, L, canh), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e0.x, e0.y, e0.z]); }
  /** Chuỗi thanh qua các điểm. */
  day(ds, r, m, canh = 5) { for (let i = 0; i < ds.length - 1; i++) this.ong(ds[i], ds[i + 1], r, m, canh); return this; }
  /** Mảng bốn góc a (trái dưới), b (phải dưới), c (phải trên), d (trái trên) chia nu × nv ô, mỗi ô một màu trong bảng. */
  mang(a, b, c, d, nu, nv, bang, r, { le = 0.07, so = 0, dung = false } = {}) { const P = (u, v) => [0, 1, 2].map((q) => lerp(lerp(a[q], b[q], u), lerp(d[q], c[q], u), v)); for (let i = 0; i < nu; i++) { const cot = Math.floor(r() * bang.length), kc = 1 + le * 2 * (r() - 0.5); for (let j = 0; j < nv; j++) { const lech = so && j % 2 ? 0.5 / nu : 0, u0 = Math.max(0, i / nu - lech), u1 = i === nu - 1 ? 1 : (i + 1) / nu - lech; this.tu(P(u0, j / nv), P(u1, j / nv), P(u1, (j + 1) / nv), P(u0, (j + 1) / nv), bang[dung ? cot : Math.floor(r() * bang.length)], dung ? kc * (1 + 0.02 * (r() - 0.5)) : 1 + le * 2 * (r() - 0.5)); } } return this; }
  /** Một dốc mái ngói máng: a, b là mép diềm (trái, phải), c, d mép trên (phải, trái). */
  doc(a, b, c, d, buoc, bang, r, { cao = 0.075, doan = 2 } = {}) { const n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / buoc)), P = (u, v, h) => { const p = [0, 1, 2].map((q) => lerp(lerp(a[q], b[q], u), lerp(d[q], c[q], u), v)); p[1] += h; return p; }; for (let j = 0; j < doan; j++) for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 0.5) / n, u2 = (i + 1) / n, v0 = j / doan - (j ? 0.04 : 0), v1 = (j + 1) / doan, m = bang[Math.floor(r() * bang.length)], k = 0.93 + 0.14 * r(), h0 = j ? 0.03 : 0; this.tu(P(u0, v0, h0), P(u1, v0, cao + h0), P(u1, v1, cao), P(u0, v1, 0), m, k * 0.94).tu(P(u1, v0, cao + h0), P(u2, v0, h0), P(u2, v1, 0), P(u1, v1, cao), m, k); } return this; }
}
export const NGOI = [[0xa2543c, 0x964b37, 0xae5f45, 0x874234, 0xb56a4c], [0x8a4938, 0x7b4135, 0x97543f, 0x6f3c33, 0x9f5c46], [0xb2684a, 0xa65c43, 0xbd7553, 0x96503a, 0xb56f50]], VUA = 0xf3eee0;
/** Mái bốn dốc hai tầng dốc, hai đầu hồi có mái thấp xoè. Gốc giữa mái ở mặt diềm; W, D nửa rộng nửa sâu, H cao. */
export function mai(K, W, D, H, r, { ngoi = NGOI[0], buoc = 0.62, hoi = 0xefe8d8, cao = 0.075, kin = true, vua = VUA } = {}) {
  const b = 0.4 * H, d1 = 0.5 * D, W1 = Math.max(W * 0.42, W - 0.62 * D), o = { cao };
  K.doc([-W, 0, D], [W, 0, D], [W1, b, d1], [-W1, b, d1], buoc, ngoi, r, o).doc([W, 0, -D], [-W, 0, -D], [-W1, b, -d1], [W1, b, -d1], buoc, ngoi, r, o).doc([W, 0, D], [W, 0, -D], [W1, b, -d1], [W1, b, d1], buoc, ngoi, r, o).doc([-W, 0, -D], [-W, 0, D], [-W1, b, d1], [-W1, b, -d1], buoc, ngoi, r, o);
  const X = W1 + 0.32; K.doc([-X, b - 0.02, d1 + 0.05], [X, b - 0.02, d1 + 0.05], [X, H, 0], [-X, H, 0], buoc, ngoi, r, o).doc([X, b - 0.02, -d1 - 0.05], [-X, b - 0.02, -d1 - 0.05], [-X, H, 0], [X, H, 0], buoc, ngoi, r, o);
  K.ba([W1, b, d1], [W1, b, -d1], [W1, H - 0.05, 0], hoi).ba([-W1, b, -d1], [-W1, b, d1], [-W1, H - 0.05, 0], hoi); // đầu hồi
  if (kin) K.tu([-W, -0.03, D], [-W, -0.03, -D], [W, -0.03, -D], [W, -0.03, D], 0x6b4a34); // mặt dưới mái
  const t = 0.09; for (const s of [-1, 1]) for (const e of [-1, 1]) { K.ong([s * W, 0.09, e * D], [s * W1, b + 0.09, e * d1], t, vua, 5); K.ong([s * X, b + 0.05, e * (d1 + 0.05)], [s * X, H + 0.06, 0], t * 0.85, vua, 5); K.them(CUC[0], vua, [s * W, 0.16, e * D], [0, 0, 0], 0.17); }
  K.hop(vua, [0, H + 0.1, 0], [2 * X + 0.1, 0.26, 0.24]); for (const s of [-1, 1]) K.hop(vua, [s * (X - 0.02), H + 0.27, 0], [0.5, 0.2, 0.22], [0, 0, s * 0.42]);
  return { W1, b };
}
