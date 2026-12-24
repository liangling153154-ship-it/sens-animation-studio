/** Đồ nghề dựng cảnh thật: lưới gãy cạnh, tán lá, núi đá vôi, màn nước đổ, mặt nước soi gương, sương, trời. 1 đơn vị = 1 mét. */
import * as THREE from 'three';
import { fbm2D, mulberry32 } from '/thu-vien-cao-bang/src/cb-geo.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-3-mat-than/src/khoi.mjs';

const V3 = THREE.Vector3, LEN = new V3(0, 1, 0);
export const C = (h) => new THREE.Color(h);
export const go = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
export const NANG = new V3(7, 11, 8).normalize();

// ==================== TRỜI VÀ ĐÈN ====================
/** Cảnh ngoài trời: vòm trời chuyển màu, sương xa, nắng có bóng đổ quanh chỗ đứng. */
export function ngoaiTroi({ tren, giua, chan, suong, gan, xa, sang = 2.6, dat = 0x6d8a4a, hemi = 1.3, mayDay = 0.5, mayLech = [0, 0], bong = 0xd8ecff, mayToi = '#a9cae0' }) {
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(suong, gan, xa);
  const vom = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false, uniforms: { a: { value: C(tren) }, b: { value: C(giua) }, c: { value: C(chan) }, day: { value: mayDay }, le: { value: new THREE.Vector2(...mayLech) }, mt: { value: C(mayToi) } }, vertexShader: 'varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `uniform vec3 a, b, c, mt; uniform float day; uniform vec2 le; varying vec3 v;
${NHIEU}
float mayo(vec2 p){ return vn(p) * .5 + vn(p * 2.1 + 3.) * .26 + vn(p * 4.3 + 8.) * .15 + vn(p * 9. + 1.) * .09; }
void main(){ float h = v.y; vec3 m = mix(c, b, smoothstep(0., .22, h)); m = mix(m, a, smoothstep(.18, .62, h));
  vec2 p = vec2(atan(v.x, -v.z) * 5.2, h * 7.4) + le; p += .35 * vec2(vn(p * 1.7 + 4.), vn(p * 1.7 + 9.)); float n = mayo(p), n2 = mayo(p + vec2(.16, .22)), k = smoothstep(.60 - day * .3, .80 - day * .26, n);
  m = mix(m, mix(mt * 1.5, vec3(1.), clamp(.66 + (n - n2) * 3.2, 0., 1.)), k * .95); gl_FragColor = vec4(m, 1.);
#include <colorspace_fragment>
}` })); vom.renderOrder = -10; vom.frustumCulled = false; scene.add(vom);
  const mt = new THREE.DirectionalLight(0xfff0d2, sang); mt.position.copy(NANG).multiplyScalar(16); mt.castShadow = true; mt.shadow.mapSize.set(2048, 2048); mt.shadow.normalBias = 0.02; mt.shadow.bias = -0.0004; Object.assign(mt.shadow.camera, { left: -3.6, right: 3.6, top: 3.6, bottom: -3.6, near: 1, far: 34 });
  const bu = new THREE.DirectionalLight(0xbfdcf5, 0.7); bu.position.set(-9, 6, 9); scene.add(mt, mt.target, bu, new THREE.HemisphereLight(bong, dat, hemi)); return scene;
}
/** Mây cụm gãy cạnh: ds = [x, y, z, cỡ]. */
export function may(scene, ds, seed = 5) {
  const rand = mulberry32(seed), P = []; for (const [x, y, z, s] of ds) { const n = 13; for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1, k = (1 - u * u) ** 0.5; P.push([x + u * s * 1.9, y + s * (0.32 * k + 0.5 * k * rand()), z + (rand() - 0.5) * s, s * (0.22 + 0.42 * k * (0.6 + 0.5 * rand()))]); } }
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xb9cfe0, emissiveIntensity: 0.55, flatShading: true, fog: false }), P.length), M = new THREE.Matrix4(); P.forEach(([x, y, z, r], i) => m.setMatrixAt(i, M.makeScale(r, r * 0.74, r).setPosition(x, y, z))); m.frustumCulled = false; scene.add(m); return m;
}

// ==================== LƯỚI, KHỐI GỘP ====================
export const VL_DAT = () => new THREE.MeshLambertMaterial({ vertexColors: true });
/** Lưới gãy cạnh: f(u, v) → [x, y, z], mau(ra, x, y, z, nx, ny, nz, i). Mặt phải là u × v; lat = true để lật. */
export function luoi(nu, nv, f, mau, { lat = false, vl = VL_DAT() } = {}) {
  const P = new Float32Array((nu + 1) * (nv + 1) * 3); let q = 0, dem = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f(i / nu, j / nv, i, j); P[q++] = p[0]; P[q++] = p[1]; P[q++] = p[2]; }
  const n = nu * nv * 18, pos = new Float32Array(n), nor = new Float32Array(n), col = new Float32Array(n), c = new THREE.Color(), A = new V3(), B = new V3(), D = new V3(), E = new V3(), F = new V3(); q = 0;
  const tam = (a, b, d) => { A.fromArray(P, a * 3); B.fromArray(P, b * 3); D.fromArray(P, d * 3); E.subVectors(B, A).cross(F.subVectors(D, A)).normalize(); mau(c, (A.x + B.x + D.x) / 3, (A.y + B.y + D.y) / 3, (A.z + B.z + D.z) / 3, E.x, E.y, E.z, dem++); for (const p of [A, B, D]) { p.toArray(pos, q); E.toArray(nor, q); c.toArray(col, q); q += 3; } };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, d = a + nu + 1, e = d + 1; for (const [x, y, z] of (i + j) % 2 ? [[a, b, e], [a, e, d]] : [[a, b, d], [b, e, d]]) lat ? tam(x, z, y) : tam(x, y, z); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return new THREE.Mesh(g, vl);
}
/** Gộp nhiều khối nhỏ thành một lưới tô màu theo mặt. */
export class Khoi {
  constructor() { this.p = []; this.n = []; this.c = []; this.goc = new THREE.Matrix4(); }
  them(geo, mau, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
    const g = geo.index ? geo.toNonIndexed() : geo, a = g.attributes.position, M = new THREE.Matrix4().compose(new V3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new V3(...(typeof s === 'number' ? [s, s, s] : s))).premultiply(this.goc), k = C(mau), A = [new V3(), new V3(), new V3()], E = new V3(), F = new V3();
    for (let i = 0; i < a.count; i += 3) { for (let j = 0; j < 3; j++) A[j].fromBufferAttribute(a, i + j).applyMatrix4(M); E.subVectors(A[1], A[0]).cross(F.subVectors(A[2], A[0])).normalize(); for (const v of A) { this.p.push(v.x, v.y, v.z); this.n.push(E.x, E.y, E.z); this.c.push(k.r, k.g, k.b); } } return this;
  }
  xong(vl = new THREE.MeshLambertMaterial({ vertexColors: true })) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); return new THREE.Mesh(g, vl); }
}

// ==================== CÂY LÁ ====================
/** Cụm n lá xoè quanh trục y; pháp tuyến hướng ra ngoài để cả tán bắt nắng mềm như một khối. */
export function cumLa(n, { dai = 1, rong = 0.42, nga = [0.1, 1.0], seed = 1, dung = 0.8 } = {}) {
  const rand = mulberry32(seed), P = [], N = [], K = [], d = new V3(), b = new V3(), giua = new V3(), dau = new V3(), l = new V3(), r = new V3(), nn = new V3(), day = new V3();
  for (let i = 0; i < n; i++) { const a = ((i + 0.8 * rand()) / n) * 2 * PI, ng = lerp(...nga, rand()), L = dai * (0.65 + 0.55 * rand()), w = rong * L * (0.7 + 0.6 * rand()); d.set(cos(a) * cos(ng), sin(ng), sin(a) * cos(ng)); b.set(-sin(a), 0.25 * (rand() - 0.5), cos(a)); day.copy(d).multiplyScalar(0.04 * L); giua.copy(d).multiplyScalar(0.5 * L).addScaledVector(LEN, 0.05 * L); dau.copy(d).multiplyScalar(L).addScaledVector(LEN, -0.14 * L); l.copy(giua).addScaledVector(b, w / 2); r.copy(giua).addScaledVector(b, -w / 2); nn.copy(LEN).multiplyScalar(dung).addScaledVector(d, 1 - dung + 0.12).normalize();
    for (const [v, k] of [[day, 0.6], [l, 0.94], [dau, 1.14], [day, 0.6], [dau, 1.14], [r, 0.86]]) { P.push(v.x, v.y, v.z); N.push(nn.x, nn.y, nn.z); K.push(k, k, k); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return g;
}
/** Vật liệu lá: hai mặt cùng một pháp tuyến, không bị tối khi nhìn từ sau. */
export const VL_LA = (o = {}) => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, ...o }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;'); }; return m; };
/** Nơi gom mọi cụm lá và lõi tán của một cảnh, cuối cùng vẽ bằng vài lưới lặp. */
export class Rung {
  constructor(seed = 1) { this.la = []; this.loi = []; this.co = []; this.than = new Khoi(); this.rand = mulberry32(seed); }
  /** Đặt một cụm lá tại p, hướng n, cỡ s, màu m. */
  dat(p, n, s, m, loai = 'la') { this[loai].push([...p, n[0], n[1], n[2], s, m.r, m.g, m.b]); }
  /** Một tán: lõi tối bên trong, cụm lá phủ ngoài; mau tối ở dưới, sáng ở đỉnh. */
  tan([x, y, z], [rx, ry, rz], mau, { co = 0.5, day = 1, duoi = -0.75, sau = -0.4, sangDinh = 0.42, loi = 0.42, loiR = 0.84, xu = 0 } = {}) {
    const r = this.rand, sd = r() * 90, m = new THREE.Color(), VANG = C(0xb9d158); this.loi.push([x, y, z, rx * loiR, ry * loiR, rz * loiR, mau.r * loi, mau.g * loi * 1.08, mau.b * loi]);
    const n = Math.round((day * 3.4 * (rx * ry + rx * rz * 0.6)) / (co * co * 0.55));
    for (let i = 0; i < n; i++) { const h = lerp(duoi, 1, r()), a = r() * 2 * PI, k = (1 - h * h) ** 0.5, d = [cos(a) * k, h, sin(a) * k]; if (d[2] < sau) continue; const go_ = 0.9 + 0.34 * (fbm2D(d[0] * 2.2 + sd, d[1] * 2.2 + d[2] * 1.7, 7) - 0.4) + (xu ? xu * (r() - 0.35) : 0), s = co * (0.7 + 0.6 * r()); m.copy(mau).multiplyScalar(lerp(0.42, 1.08, ss(-0.5, 0.75, h)) * (0.84 + 0.34 * r())).lerp(VANG, sangDinh * ss(0.35, 1, h) * r()); this.dat([x + d[0] * rx * go_, y + d[1] * ry * go_, z + d[2] * rz * go_], [d[0], d[1] * 0.8 + 0.35, d[2]], s, m); }
  }
  /** Cây rừng: thân và vài tán chồng nhau. */
  cay(x, y, z, cao, mau, o = {}) {
    const r = this.rand, R = cao * (o.rong ?? 0.3), nghieng = (r() - 0.5) * 0.12; this.than.them(new THREE.CylinderGeometry(cao * 0.014, cao * 0.026, cao * 0.75, 6), o.than ?? 0x6d5b45, [x + nghieng * cao * 0.35, y + cao * 0.36, z], [0, 0, -nghieng]);
    const k = o.tan ?? 4; for (let i = 0; i < k; i++) { const a = r() * 2 * PI, t = i / max(1, k - 1), q = i === k - 1 ? 0 : R * 0.62; this.tan([x + nghieng * cao + cos(a) * q, y + cao * lerp(0.55, 0.86, t), z + sin(a) * q * 0.8], [R * lerp(0.82, 0.72, t), R * lerp(0.56, 0.62, t), R * lerp(0.82, 0.72, t)], mau, o); }
  }
  xong(scene, { cumXa = 6, co: khCo } = {}) {
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), p = new V3(), n = new V3(), s = new V3(), m = new THREE.Color(), r = this.rand, tao = (ds, geo, vl) => { if (!ds.length) return; const I = new THREE.InstancedMesh(geo, vl, ds.length); ds.forEach(([x, y, z, a, b, c, k, cr, cg, cb], i) => { Q.setFromUnitVectors(LEN, n.set(a, b, c).normalize()).multiply(Q2.setFromAxisAngle(LEN, r() * 2 * PI)); I.setMatrixAt(i, M.compose(p.set(x, y, z), Q, s.setScalar(k))); I.setColorAt(i, m.setRGB(cr, cg, cb)); }); I.frustumCulled = false; scene.add(I); return I; };
    const chia = [[], [], [], []]; this.la.forEach((d, i) => chia[i % 4].push(d)); chia.forEach((ds, i) => tao(ds, cumLa(cumXa + (i % 2), { seed: 11 + i, rong: 0.5 + 0.08 * i, nga: [-0.15, 1.15] }), VL_LA())); tao(this.co, khCo ?? cumLa(11, { seed: 31, rong: 0.13, nga: [0.7, 1.45], dung: 0.95 }), VL_LA());
    if (this.loi.length) { const g = new THREE.IcosahedronGeometry(1, 1), I = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ flatShading: true }), this.loi.length); this.loi.forEach(([x, y, z, a, b, c, cr, cg, cb], i) => { I.setMatrixAt(i, M.compose(p.set(x, y, z), Q.setFromAxisAngle(LEN, r() * 6), s.set(a, b, c))); I.setColorAt(i, m.setRGB(cr, cg, cb)); }); I.frustumCulled = false; scene.add(I); }
    if (this.than.p.length) scene.add(this.than.xong()); return this.la.length + this.co.length;
  }
}

// ==================== NÚI, ĐÁ ====================
/** Núi đá vôi nhìn từ trước: sườn dốc, đỉnh tròn, rừng phủ kín; lo(x, y) > 0 là chỗ lộ vách đá. */
export function nui(scene, R, { x, z, y = 0, rx, rz, h, seed, mu = 2.2, nhon = 0.62, gon = 0.5, lo = () => 0, day = 1, co = 2, nu = 46, nv = 26, xanh, da = [0xd9d0bd, 0xb0a896, 0x857f70], tuV = 0, cat = () => true, tan = null }) {
  const diem = (a, v) => { const th = lerp(-0.14 * PI, 1.14 * PI, a), n1 = fbm2D(cos(th) * 1.9 + seed + 40, sin(th) * 1.9 + v * 2.2 + 40, seed) - 0.5, n2 = fbm2D(th * 4.6 + seed + 40, v * 5, seed + 7) - 0.5, r = (1 - v ** mu) ** nhon * (1 + gon * n1 + 0.2 * n2 * (1 - v)) + 0.015; return [x - cos(th) * rx * r, y + h * (v + 0.05 * n2 * (1 - v)), z + sin(th) * rz * r]; };
  const XX = xanh.map(C), DD = da.map(C), m = new THREE.Color();
  scene.add(luoi(nu, nv, (u, v) => { const p = diem(u, lerp(tuV, 0.999, v)); return p; }, (o, px, py, pz, nx, ny, nz, i) => { if (lo(px, py) > 0) o.copy(DD[2]).multiplyScalar(0.72).lerp(DD[1], ss(0.3, 0.6, fbm2D(px * 0.8 + 50, py * 0.14, seed + 3))).lerp(DD[0], ss(0.48, 0.7, fbm2D(px * 1.5 + 50, py * 0.22, seed + 4))).multiplyScalar(0.82 + 0.36 * ((i * 0.618) % 1)); else o.copy(XX[0]).lerp(XX[1], fbm2D(px * 0.3 + 50, py * 0.3, seed + 5)).multiplyScalar(0.6); }));
  if (!day) return diem; const r = R.rand; if (tan) for (let i = 0, q = 0; i < tan[0] && q < tan[0] * 12; q++) { const a = r(), v = lerp(tuV, 0.985, r() ** 0.85), p = diem(a, v); if (!cat(p) || lo(p[0], p[1]) > -0.01) continue; i++; const s = tan[1] * (0.6 + 0.7 * r()), k = fbm2D(p[0] * (5 / rx) + 43, p[1] * (5 / h) + 40, seed + 9); m.copy(XX[max(0, min(XX.length - 1, Math.floor((0.05 + k * 0.75 + 0.35 * (r() - 0.5)) * XX.length)))]).multiplyScalar(0.85 + 0.3 * r()); R.tan([p[0], p[1] + 0.2 * s, p[2] + 0.2 * s], [s, s * 0.82, s], m, { co, day: 0.8, sau: -0.2 }); }
  const N = Math.round((day * 2.4 * rx * h * (1 - tuV)) / (co * co));
  for (let i = 0; i < N; i++) { const a = r(), v = lerp(tuV, 0.995, r() ** 0.85), p = diem(a, v); if (!cat(p) || (lo(p[0], p[1]) > 0 && r() < 0.94)) continue; const th = lerp(-0.14 * PI, 1.14 * PI, a), k = fbm2D(p[0] * (5 / rx) + 43, p[1] * (5 / h) + 40, seed + 9), k2 = fbm2D(p[0] / (co * 1.7) + 43, p[1] / (co * 1.7) + 40, seed + 11); m.copy(XX[max(0, min(XX.length - 1, Math.floor((0.1 + k * 0.8 + 0.3 * (r() - 0.5)) * XX.length)))]).multiplyScalar(lerp(0.8, 1.1, v) * lerp(0.55, 1.35, ss(0.3, 0.7, k2)) * (0.88 + 0.24 * r())); R.dat(p, [-cos(th) * 0.8, 0.75 + v * 0.6, sin(th) * 0.8], co * (0.65 + 0.7 * r()), m); }
  return diem;
}
/** Tảng đá vôi nứt nẻ: gờ sắc, khe tối, đỉnh sáng. */
export function tang(K, [x, y, z], [rx, ry, rz], seed, mau = [0xd2ccbc, 0xa9a598, 0x7b7a70], { reu = 0, chi = 3, nhon = 0.55, xoay = 0, khe = 0.45 } = {}) {
  const g = new THREE.IcosahedronGeometry(1, chi), p = g.attributes.position, v = new V3(), D = mau.map(C), REU = C(0x5f8a35), A = [new V3(), new V3(), new V3()], E = new V3(), F = new V3(), m = new THREE.Color(), P = [], S = [], cx = cos(xoay), sx = sin(xoay);
  const go1 = (a, b, k) => 1 - abs(2 * fbm2D(a + 50, b + 50, k) - 1);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = fbm2D(v.x * 1.5 + seed + 40, v.z * 1.5 + v.y * 0.8 + 40, seed) - 0.5, r1 = go1(v.x * 1.5 + v.y * 0.7 + seed, v.z * 1.5 - v.y * 0.5, seed + 3), r2 = go1(v.x * 3.4 - v.y * 1.6, v.z * 3.4 + v.y * 1.9 + seed, seed + 6), k = 1 + 0.5 * n + nhon * (r1 - 0.72) + 0.4 * nhon * (r2 - 0.72), a = v.x * rx * k, b = v.z * rz * k; P.push(x + a * cx + b * sx, y + (v.y > 0 ? v.y ** 0.85 : v.y) * ry * (1 + 0.45 * n + nhon * 0.9 * (r1 - 0.6)), z - a * sx + b * cx); S.push(r1 * 0.6 + r2 * 0.4); }
  for (let i = 0; i < P.length; i += 9) { for (let j = 0; j < 3; j++) A[j].fromArray(P, i + j * 3); E.subVectors(A[1], A[0]).cross(F.subVectors(A[2], A[0])).normalize(); const q = i / 3, r = (S[q] + S[q + 1] + S[q + 2]) / 3, n = fbm2D(A[0].x * 5 + 60, A[0].z * 5 + A[0].y * 3 + 60, seed + 5); m.copy(D[2]).lerp(D[1], kep(n * 0.8 + 0.5 * r)).lerp(D[0], ss(0.2, 0.95, E.y * 0.55 + 0.55 * r)).multiplyScalar(1 - khe * (1 - ss(0.45, 0.72, r))); if (reu) m.lerp(REU, reu * ss(0.3, 0.8, E.y * 0.6 + n * 0.7)); for (const q2 of A) { K.p.push(q2.x, q2.y, q2.z); K.n.push(E.x, E.y, E.z); K.c.push(m.r, m.g, m.b); } }
}

// ==================== NƯỚC ====================
const NHIEU = `float bm(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(bm(i), bm(i + vec2(1, 0)), f.x), mix(bm(i + vec2(0, 1)), bm(i + vec2(1, 1)), f.x), f.y); }
float fb(vec2 p){ return vn(p) * .55 + vn(p * 2.03 + 7.1) * .3 + vn(p * 4.1 + 3.7) * .15; }`;
/** Vật liệu nước đổ: tơ nước trắng chảy xuống, chỗ mỏng nhìn xuyên thấy đá. */
export const VL_THAC = ({ toi = 0x8fb9cc, sang = 0xffffff, nhanh = 6.5, min: mn = 1 } = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: { value: 0 }, toi: { value: C(toi) }, sang: { value: C(sang) }, nhanh: { value: nhanh }, mn: { value: mn } },
  vertexShader: `attribute float day; attribute float doan; varying vec2 vU; varying float vD, vS; varying vec3 vN;
#include <fog_pars_vertex>
void main(){ vU = uv; vD = day; vS = doan; vN = normalize(mat3(modelMatrix) * normal); vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
  fragmentShader: `uniform float t, nhanh, mn; uniform vec3 toi, sang; varying vec2 vU; varying float vD, vS; varying vec3 vN;
#include <common>
#include <fog_pars_fragment>
${NHIEU}
void main(){ float u = vU.x * mn, s = vU.y, r = t * nhanh;
  float n1 = vn(vec2(u * 1.1, s * .2 - r * .2)), n2 = vn(vec2(u * 3.3 + n1 * .7, s * .36 - r * .36)), n3 = vn(vec2(u * 8.2 + n2 * .5, s * .7 - r * .7)), n4 = vn(vec2(u * 19., s * 1.5 - r * 1.5));
  float m = n1 * .24 + n2 * .36 + n3 * .26 + n4 * .14, chan = smoothstep(.72, 1., vS), dinh = 1. - smoothstep(.02, .24, vS);
  float a = smoothstep(.02, .30, m - (1. - vD) * .92 + chan * .14 * step(.05, vD) + dinh * .12 * vD);
  vec3 N = normalize(vN); N *= sign(N.z); float as = smoothstep(.25, 1., dot(N, normalize(vec3(.5, .42, .76)))), soi = n2 * .34 + n3 * .38 + n4 * .28, k = soi + as * .2 + chan * .26;
  vec3 c = mix(toi, sang, smoothstep(.40, .80, k)) * mix(.8, 2.7, smoothstep(.40, .92, k)); c = mix(c, toi * 1.2, dinh * .42 * (1. - smoothstep(.42, .66, soi)));
  gl_FragColor = vec4(c, a * mix(.9, 1., vD));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
/** Mặt vách một tầng thác: lip(x) → [cao, xa], tron: bán kính gờ, phong(x, y): chỗ đá phồng ra. Trả (x, t) → [y, z], t = 0 ở lưng gờ, 1 ở chân. */
export const matVach = ({ lip, yd, tron = 0.6, lui = 2, doc = 1.2, phong = () => 0 }) => (x, t) => { const [yt, zl] = lip(x), r = typeof tron === 'function' ? tron(x) : tron; let y, z; if (t < 0.24) { const a = (t / 0.24) * PI * 0.5; y = yt - r * (1 - cos(a)); z = zl - lui * (1 - sin(a)); } else { const k = (t - 0.24) / 0.76; y = lerp(yt - r, yd, k); z = zl + doc * k ** 1.4; } return [y, z + ss(0.12, 0.34, t) * phong(x, y)]; };
/** Màn nước chảy bám mặt vách, gặp chỗ đá lõm thì rơi tự do. day(x, s): độ dày 0..1; loe: xoè hai bên; xien: xiên. */
export function manNuoc(scene, vl, vach, { a, b, day = () => 1, loe = 0.15, xien = 0, ho = 0.2, tu = 0.03, mem = 0.35, R = 30, seed = 1, mat = 7, cong = 1.5, uv = 9 }) {
  const n = max(4, Math.round((b - a) * mat)), P = [], U = [], K = [], S = [], I = [], xm = (a + b) / 2, truoc = new Float32Array(n + 1).fill(-1e9);
  for (let j = 0; j <= R; j++) for (let i = 0; i <= n; i++) { const x0 = lerp(a, b, i / n), s = j / R, t = lerp(tu, 1, s), f = max(0, (s - 0.16) / 0.84), x = x0 + (x0 - xm) * loe * f ** 0.8 + xien * f ** cong + 0.16 * (fbm2D(x0 * 4 + 50, s * 1.5, seed + 4) - 0.5) * f, [y, zd] = vach(x, t), z = max(zd + ho * (0.7 + 0.6 * fbm2D(x0 * 2.2 + 50, s * 3, seed)), truoc[i] - 0.03 * (s > 0.2 ? 1 : 0)); truoc[i] = z; P.push(x, y, z); U.push(x0, s * uv); S.push(s); const l1 = mem * (0.5 + fbm2D(s * 5 + 50, 1, seed)), l2 = mem * (0.5 + fbm2D(s * 5 + 50, 9, seed)); K.push(kep(day(x0, s) * ss(a, a + l1, x0) * ss(b, b - l2, x0))); }
  for (let j = 0; j < R; j++) for (let i = 0; i < n; i++) { const q = j * (n + 1) + i; I.push(q, q + n + 1, q + 1, q + 1, q + n + 1, q + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('day', new THREE.Float32BufferAttribute(K, 1)); g.setAttribute('doan', new THREE.Float32BufferAttribute(S, 1)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, vl); m.renderOrder = 3; m.frustumCulled = false; scene.add(m); return m;
}
/** Mặt nước soi gương ở cao độ y: gọi ve(r, cam) trước khi vẽ cảnh chính. sau(x, z), bot(x, z): độ sâu và bọt 0..1. */
export function matNuoc(scene, { y, x0, x1, z0, z1, nx = 90, nz = 90, sau = () => 1, bot = () => 0, nong, dam, song = 1, guong = 1, aNong = 0.35, lap = 1, meo = [0.05, 0.16], dai = [0.9, 2.7], anh = [540, 960] }) {
  const rt = new THREE.WebGLRenderTarget(...anh, { type: THREE.HalfFloatType }), vc = new THREE.PerspectiveCamera(), Mp = new THREE.Matrix4(), cat = [new THREE.Plane(new V3(0, 1, 0), -y - 0.01)], h = new V3(), lenV = new V3(), P = [], S = [], B = [], I = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); P.push(x, 0, z); S.push(kep(sau(x, z))); B.push(kep(bot(x, z))); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; I.push(q, q + nx + 1, q + 1, q + 1, q + nx + 1, q + nx + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('sau', new THREE.Float32BufferAttribute(S, 1)); g.setAttribute('bot', new THREE.Float32BufferAttribute(B, 1)); g.setIndex(I);
  const u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), t: { value: 0 }, tP: { value: rt.texture }, Mp: { value: Mp }, nong: { value: C(nong) }, dam: { value: C(dam) }, L: { value: NANG }, song: { value: song }, guong: { value: guong }, aNong: { value: aNong }, lap: { value: lap }, meo: { value: new THREE.Vector2(...meo) }, dai: { value: new THREE.Vector2(...dai) }, vong: { value: new THREE.Vector3(0, 0, 0) } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: u,
    vertexShader: `attribute float sau, bot; uniform mat4 Mp; varying float vS, vB; varying vec3 vW; varying vec4 vR;
#include <fog_pars_vertex>
void main(){ vS = sau; vB = bot; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vR = Mp * w; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
    fragmentShader: `uniform sampler2D tP; uniform float t, song, guong, aNong, lap; uniform vec3 nong, dam, L, vong; uniform vec2 meo, dai; varying float vS, vB; varying vec3 vW; varying vec4 vR;
#include <common>
#include <fog_pars_fragment>
${NHIEU}
float gM = 1.;
float cao(vec2 q){ return vn(q * dai + t * vec2(.22, .75)) * .6 + vn(q * dai * 2.7 - t * vec2(.5, 1.1)) * .28 * gM + vn(q * dai * 6.1 + t * vec2(.9, 1.6)) * .12 * gM * gM; }
void main(){ vec2 q = vW.xz; float d = distance(cameraPosition, vW), e = .03 + d * .004; gM = 1. / (1. + d * .045); float g0 = cao(q); vec2 g = vec2(cao(q + vec2(e, 0.)) - g0, cao(q + vec2(0., e)) - g0) / e * .16 * song;
  if (vong.z > 0.) { vec2 k = q - vong.xy; float r = length(k); g += k / max(r, .01) * sin(r * 13. - t * 11.) * exp(-r * .95) * .26 * vong.z; }
  float xa = 1. / (1. + d * .02); vec3 N = normalize(vec3(-g.x * xa, 1., -g.y * xa)), V = normalize(cameraPosition - vW);
  float F = clamp(.04 + .96 * pow(1. - max(dot(N, V), 0.), 4.3), 0., .94) * guong * mix(.45, 1., smoothstep(0., .5, vS)); vec2 uv = vR.xy / vR.w + N.xz * meo * mix(1., .45, 1. - gM); float nh = mix(.004, .030, 1. - gM); vec3 R = vec3(0.); for (int i = 0; i < 7; i++) { float k = float(i) / 6. - .5, jt = bm(gl_FragCoord.xy) / 7. - .07; R += texture2D(tP, clamp(uv + vec2(k * .0035, (k + jt) * nh), .002, .998)).rgb; } R /= 7.;
  float gon = fb(q * vec2(.35, .8)); vec3 nc = mix(nong, dam, smoothstep(.1, 1., vS + (gon - .5) * .5)); nc *= .86 + .3 * smoothstep(.35, .75, g0);
  float tua = pow(1. - abs(vn(q * 2.6 + t * .5) - vn(q * 2.6 + 4.7 - t * .4)), 9.); nc += tua * .20 * (1. - smoothstep(.1, .75, vS));
  vec3 c = mix(nc, R, F); vec3 Hn = normalize(L + V), N2 = normalize(vec3(-g.x * 2.6, 1., -g.y * 2.6)); c += vec3(1., .96, .86) * pow(max(dot(N2, Hn), 0.), 140.) * 1.6 * lap;
  float b = smoothstep(.46, .72, vB + (fb(q * vec2(1.3, 2.4) + t * vec2(.1, .55)) - .5) * .95 * step(.02, vB)); c = mix(c, vec3(.96, .99, 1.), b * .9);
  gl_FragColor = vec4(c, clamp(mix(aNong, 1., smoothstep(.0, .55, vS)) + F * .7 + b, 0., 1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` })); m.position.y = y; m.renderOrder = 1; m.frustumCulled = false; scene.add(m);
  return { mesh: m, u, ve(r, cam, giau = []) { cam.updateMatrixWorld(); vc.position.set(cam.position.x, 2 * y - cam.position.y, cam.position.z); cam.getWorldDirection(h); h.y *= -1; lenV.set(0, 1, 0).applyQuaternion(cam.quaternion); vc.up.set(lenV.x, -lenV.y, lenV.z); vc.lookAt(h.add(vc.position)); vc.near = cam.near; vc.far = cam.far; vc.projectionMatrix.copy(cam.projectionMatrix); vc.projectionMatrixInverse.copy(cam.projectionMatrixInverse); vc.updateMatrixWorld(); Mp.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
    const an = [m, ...giau].filter((o) => o.visible); an.forEach((o) => { o.visible = false; }); const cu = r.clippingPlanes; r.clippingPlanes = cat; r.setRenderTarget(rt); r.clear(); r.render(scene, vc); r.setRenderTarget(null); r.clippingPlanes = cu; an.forEach((o) => { o.visible = true; }); } };
}

// ==================== THÂN CÂY, LÁ GẦN, CHỮ GẮN ĐÁ ====================
/** Thân hoặc cành cong thuôn dần qua các điểm, vỏ sần. */
export function than(K, ds, r0, r1, mau, { canh = 9, doan = 26, seed = 1, san = 0.16 } = {}) {
  const cong = new THREE.CatmullRomCurve3(ds.map((p) => new V3(...p))), F = cong.computeFrenetFrames(doan, false), V = [], A = [new V3(), new V3(), new V3()], E = new V3(), G = new V3(), D = mau.map(C), m = new THREE.Color();
  for (let i = 0; i <= doan; i++) { const p = cong.getPointAt(i / doan), r = lerp(r0, r1, (i / doan) ** 0.8), h = []; for (let j = 0; j < canh; j++) { const a = (j / canh) * 2 * PI, k = r * (1 + san * 2 * (fbm2D(j * 1.7 + 40, i * 0.6 + seed + 40, seed) - 0.5)); h.push(new V3().copy(p).addScaledVector(F.normals[i], cos(a) * k).addScaledVector(F.binormals[i], sin(a) * k)); } V.push(h); }
  let q = 0; const mat = (a, b, c) => { A[0].copy(a); A[1].copy(b); A[2].copy(c); E.subVectors(b, a).cross(G.subVectors(c, a)).normalize(); m.copy(D[0]).lerp(D[1], fbm2D(a.y * 3 + 50, q * 0.31 + 50, seed)).multiplyScalar(0.86 + 0.28 * ((q++ * 0.618) % 1)); for (const v of A) { K.p.push(v.x, v.y, v.z); K.n.push(E.x, E.y, E.z); K.c.push(m.r, m.g, m.b); } };
  for (let i = 0; i < doan; i++) for (let j = 0; j < canh; j++) { const j2 = (j + 1) % canh; mat(V[i][j], V[i][j2], V[i + 1][j]); mat(V[i][j2], V[i + 1][j2], V[i + 1][j]); }
}
/** Cành lá sát ống kính, nắng xuyên qua lá: canh = [[gốc], [ngọn], số lá, cỡ lá]. */
export function laGan(scene, canh, { seed = 7, mau = [0x9ccf1f, 0x7db81a, 0xb2d428, 0x5f9c18], cuong = 0x6b5a3a } = {}) {
  const r = mulberry32(seed), P = [], K = [], n = 7, w = (u) => 0.21 * sin(PI * u ** 0.82) ** 0.9 * (1 - 0.25 * u); for (const b of [-1, 1]) for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, y = (u) => -0.34 * u * u, T = [[0, y(u0), u0, 1.25], [b * w(u0), y(u0) - 0.05 * (w(u0) > 0.02), u0, 0.86], [b * w(u1), y(u1) - 0.05 * (w(u1) > 0.02), u1, 0.86], [0, y(u1), u1, 1.25]]; for (const j of [0, 1, 2, 0, 2, 3]) { P.push(T[j][0], T[j][1], T[j][2]); const k = T[j][3] * (i % 2 ? 0.95 : 1.04) * (b > 0 ? 1.04 : 0.93); K.push(k, k, k * 0.8); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const D = [], TH = new Khoi(), a = new V3(), b = new V3(), p = new V3(), h = new V3(), up = new V3(), M = new THREE.Matrix4(), X = new V3(), m = new THREE.Color();
  for (const [g0, g1, so, co] of canh) { a.set(...g0); b.set(...g1); const giua = [(a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, (a.z + b.z) / 2]; than(TH, [g0, giua, g1], 0.011, 0.004, [cuong, cuong], { canh: 5, doan: 8 }); const c = new THREE.CatmullRomCurve3([a.clone(), new V3(...giua), b.clone()]);
    for (let i = 0; i < so; i++) { const u = (i + 0.6) / so; c.getPoint(u, p); h.subVectors(b, a).normalize().multiplyScalar(0.55); h.x += (i % 2 ? 1 : -1) * 0.55 + 0.3 * (r() - 0.5); h.y -= 0.55 + 0.5 * r(); h.z += 0.5 * (r() - 0.5); h.normalize(); up.set(0.5 * (r() - 0.5), 0.35 + 0.3 * r(), 1).normalize(); X.crossVectors(up, h).normalize(); up.crossVectors(h, X); const s = co * (0.75 + 0.5 * r()); D.push([new THREE.Matrix4().makeBasis(X.clone().multiplyScalar(s), up.clone().multiplyScalar(s), h.clone().multiplyScalar(s)).setPosition(p), C(mau[Math.floor(r() * mau.length)]).multiplyScalar(0.62 + 0.36 * r())]); } }
  const I = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false }), D.length); D.forEach(([mt, c], i) => { I.setMatrixAt(i, mt); I.setColorAt(i, c); }); I.frustumCulled = false; const G = new THREE.Group(); G.add(I, TH.xong(new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }))); scene.add(G); return G;
}
/** Chữ vàng gắn trên đá: cao là chiều cao chữ hoa, dày bằng nhiều lớp. Tâm chữ ở p, quay mặt về +Z. */
export function chuVang(scene, s, cao, p, { day = 0.09, xoay = 0, gian = 0.02, mau = 0xf7a500, sang = 0.32 } = {}) {
  const F = 300, c = document.createElement('canvas'), x = c.getContext('2d'), f = `800 ${F}px "Be Vietnam Pro"`; x.font = f; x.letterSpacing = `${F * gian}px`; const w = Math.ceil(x.measureText(s).width) + 40, h = Math.ceil(F * 1.5); c.width = w; c.height = h; x.font = f; x.letterSpacing = `${F * gian}px`; x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; x.fillText(s, 20, F * 1.16); x.lineWidth = 7; x.strokeStyle = '#fff'; x.strokeText(s, 20, F * 1.16);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace; const k = cao / (F * 0.7), G = new THREE.Group(), geo = new THREE.PlaneGeometry(w * k, h * k); geo.translate(0, (F * 1.16 - F * 0.35 - h / 2) * k, 0);
  for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, color: i < 5 ? 0x7d4d08 : mau, emissive: i < 5 ? 0x201000 : mau, emissiveMap: t, emissiveIntensity: i < 5 ? 1 : sang })); m.position.z = (i / 5) * day; G.add(m); } G.position.set(...p); G.rotation.y = xoay; scene.add(G); return G;
}

// ==================== SƯƠNG ====================
let _suong = null;
const anhSuong = () => { if (_suong) return _suong; const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = mulberry32(9); for (let i = 0; i < 70; i++) { const a = r() * 7, q = 74 * r() ** 0.7, cx = 128 + cos(a) * q, cy = 128 + sin(a) * q, R = 22 + 34 * r(), g = x.createRadialGradient(cx, cy, 0, cx, cy, R); g.addColorStop(0, 'rgba(255,255,255,.24)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); } return (_suong = new THREE.CanvasTexture(c)); };
/** Hơi nước: ds = [x, y, z, rộng, cao, đậm]. Trả hàm chạy theo giây. */
export function hoiNuoc(scene, ds, mau = 0xffffff) {
  const S = ds.map(([x, y, z, w, h, k], i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: anhSuong(), color: mau, transparent: true, opacity: k, depthWrite: false, toneMapped: false, rotation: i * 1.7 })); s.position.set(x, y, z); s.scale.set(w, h, 1); s.renderOrder = 5; scene.add(s); return s; });
  return (t) => S.forEach((s, i) => { const [x, y, , w, h, k] = ds[i]; s.position.x = x + 0.5 * sin(t * 0.7 + i * 1.3); s.position.y = y + 0.35 * sin(t * 0.9 + i * 2.1); s.material.rotation = i * 1.7 + 0.05 * sin(t * 0.8 + i); s.material.opacity = k * (0.86 + 0.14 * sin(t * 1.7 + i)); s.scale.set(w * (1 + 0.04 * sin(t + i)), h * (1 + 0.05 * cos(t * 1.2 + i)), 1); });
}
export { THREE, fbm2D, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss, V3 };
