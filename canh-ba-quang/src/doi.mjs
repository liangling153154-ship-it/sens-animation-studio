/** Mặt đồi cỏ hai mùa (xanh, cháy), lối mòn, bụi khe đồi, rừng núi xa, ruộng, đường, mây. */
import { THREE, C, luoi, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
import { VL_MAY } from '/canh-ngoc-con/src/khi-troi.mjs'; import { nh, dat, lom, nuiXa, NUI, LOI, GIAM, DUONG_XA, MOM, DINH, NHA, SAN_TRON } from './ban-do.mjs';
/** 0 là mùa cỏ xanh, 1 là mùa cỏ cháy; dùng chung cho đất, cỏ, bụi. */
export const MUA = { value: 0 };
const X = [0x86b43c, 0x6da036, 0x9dc648, 0x4d8f38, 0xb7ac58].map(C), K = [0xd8a64a, 0xc18f3c, 0xe9c566, 0x9a8c3e, 0xeed384].map(C), RUNG = [0x2d6638, 0x3a7a3e, 0x4f9142, 0x6aa648, 0x87b850].map(C), RUNGK = [0x35603a, 0x47703c, 0x6a8540, 0x8c9246, 0xb09a4a].map(C), DA = C(0x8f8d7e), RUONG = [0x7fc24a, 0x9fd257, 0x5fa844, 0xd2cf62, 0xc49a6c, 0x6cb84c, 0xe0cf74].map(C), RUONGK = [0xd9b562, 0xc99a52, 0x8fae4e, 0xe2c878, 0xb78a5c, 0xcda85a, 0xe6d290].map(C), BO = C(0x4c8a38), BOK = C(0x94803c);
const bam = (a, b) => { const s = sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
/** Ô ruộng: [chỉ số màu, sát bờ]. */
const oRuong = (x, z) => { const w = 9 * nh(x / 60, z / 60, 61), u = (x * 0.82 + z * 0.57 + w * 3) / 30, v = (-x * 0.57 + z * 0.82 + w * 2) / 12.5, i = Math.floor(u + 0.5 * (Math.floor(v) % 2)), fu = u + 0.5 * (Math.floor(v) % 2) - i, fv = v - Math.floor(v); return [Math.floor(bam(i, Math.floor(v)) * 7), min(fu, 1 - fu) < 0.035 || min(fv, 1 - fv) < 0.08]; };
/** Màu đất lúc cỏ xanh vào o, lúc cỏ cháy vào k. */
function mauDat(o, k, x, y, z, ny, i) {
  const le = 0.95 + 0.1 * ((i * 0.618) % 1), n = nh(x / 30, z / 30, 33) + 0.5, a = nh(x / 11, z / 11, 34) + 0.5, [yn, q, t] = nuiXa(x, z);
  if (q >= 0 && yn > 3) { const [, , , , , , phu] = NUI[q], co = ss(phu - 0.1, phu + 0.14, t + 0.3 * nh(x / 40, z / 40, 36)); o.copy(RUNG[0]).lerp(RUNG[2], 0.6 * n); k.copy(RUNGK[0]).lerp(RUNGK[2], 0.6 * n); if (co > 0) { o.lerp(X[1].clone().lerp(X[2], ss(0.35, 0.8, n)), co); k.lerp(K[1].clone().lerp(K[0], ss(0.35, 0.8, n)), co * 0.92); } o.multiplyScalar(le); k.multiplyScalar(le); return; }
  if (y < 26 && ny > 0.93 && (x < -90 || z < -230 || z > 330 || x > 440)) { const [m, bo] = oRuong(x, z), r = nh(x / 90, z / 90, 62); if (r > 0.13) { o.copy(X[3]).lerp(X[1], n); k.copy(K[3]).lerp(K[0], 0.4 * n); } else if (bo) { o.copy(BO); k.copy(BOK); } else { o.copy(RUONG[m]); k.copy(RUONGK[m]); } o.multiplyScalar(le); k.multiplyScalar(le); return; }
  const l = abs(x) > 700 || abs(z) > 640 ? 0 : lom(x, z, y), khe = ss(0.35, 1.7, l + 0.7 * nh(x / 9, z / 9, 37)), song = ss(0.1, -1.5, l) * ss(30, 70, y);
  o.copy(X[0]).lerp(X[1], ss(0.45, 0.8, n)).lerp(X[2], 0.8 * ss(0.62, 0.84, a)).lerp(X[4], 0.62 * song + 0.25 * ss(0.5, 0.8, nh(x / 60, z / 60, 38) + 0.5)).lerp(X[3], khe * 0.85);
  k.copy(K[0]).lerp(K[1], ss(0.42, 0.75, n)).lerp(K[2], 0.75 * ss(0.58, 0.82, a)).lerp(K[4], 0.45 * song).lerp(K[3], khe * 0.8);
  if (ny < 0.66) { const d = ss(0.66, 0.5, ny); o.lerp(X[3], 0.6 * d); k.lerp(K[3], 0.5 * d); if (a > 0.6 && ny < 0.58) { o.lerp(DA, 0.7); k.lerp(DA, 0.7); } }
  o.multiplyScalar(le); k.multiplyScalar(le);
}
/** Bản vẽ lối mòn nhìn từ trên xuống: đỏ là đất trắng, xanh lá là đất trọc nâu, xanh dương là cỏ ngắn. */
const MAT = { x: -215, z: -255, w: 660, co: 4096 };
function banVe() {
  const c = document.createElement('canvas'); c.width = c.height = MAT.co; const g = c.getContext('2d'), k = MAT.co / MAT.w, P = (x, z) => [(x - MAT.x) * k, (z - MAT.z) * k], r = mulberry32(9); g.fillStyle = '#000'; g.fillRect(0, 0, MAT.co, MAT.co); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
  const dom = (x, z, R, mau) => { const [a, b] = P(x, z); g.fillStyle = mau; g.beginPath(); for (let i = 0; i <= 10; i++) { const t = (i / 10) * 2 * PI, q = R * k * (i % 10 ? 0.7 + 0.5 * r() : 0.9); g[i ? 'lineTo' : 'moveTo'](a + cos(t) * q * 1.3, b + sin(t) * q * 0.8); } g.fill(); };
  for (const [x, z, rx, rz, trong] of GIAM) { for (let i = 0; i < 46; i++) { const t = r() * 2 * PI, q = Math.sqrt(r()) * 0.86; dom(x + cos(t) * q * rx, z + sin(t) * q * rz, 1.6 + 2.6 * r(), 'rgba(0,0,255,.32)'); } for (let i = 0; i < 26 * trong; i++) { const t = r() * 2 * PI, q = r() * 0.8; dom(x + cos(t) * q * rx, z + sin(t) * q * rz, 0.5 + 1.5 * r(), 'rgba(0,200,0,.8)'); } }
  for (const [w, Q] of LOI) { const ve = (rong, mau, lech) => { g.strokeStyle = mau; for (let i = 0; i < Q.length - 1; i++) { g.lineWidth = rong * 2 * w * k * (0.75 + 0.5 * r()); g.beginPath(); const a = P(Q[i][0] + lech * (r() - 0.5), Q[i][1] + lech * (r() - 0.5)), b = P(Q[i + 1][0] + lech * (r() - 0.5), Q[i + 1][1] + lech * (r() - 0.5)); g.moveTo(...a); g.lineTo(...b); g.stroke(); } }; ve(2.1, 'rgba(0,0,255,.7)', 0.8); ve(1.15, 'rgba(0,120,0,.75)', 0.5); ve(0.82, 'rgba(255,0,0,.9)', 0.25); for (let i = 0; i < Q.length * 2; i++) { const p = Q[Math.floor(r() * Q.length)]; dom(p[0] + 2.6 * w * (r() - 0.5), p[1] + 2.6 * w * (r() - 0.5), 0.2 + 0.4 * r(), 'rgba(255,0,0,.6)'); } }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t;
}
const CD = `uniform float uMua; attribute vec3 mauKho;`;
/** Vật liệu hai mùa cho lưới tô màu theo mặt hoặc khối lặp. lap: 'dat' | 'khoi' | 'co'. */
export function vlHaiMua(lap, o = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: lap !== 'khoi', ...o }); const cu = m.onBeforeCompile;
  m.onBeforeCompile = (s) => { cu?.call(m, s); s.uniforms.uMua = MUA; s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${CD}`).replace('#include <color_vertex>', `#include <color_vertex>\n vColor.rgb = mix(vColor.rgb, ${lap === 'co' ? 'color.rgb * mauKho' : 'mauKho'}, uMua);`); };
  m.customProgramCacheKey = () => `haimua-${lap}`; return m;
}
function vlDat() {
  const m = vlHaiMua('dat'), cu = m.onBeforeCompile, U = { uMat: { value: banVe() }, uO: { value: new THREE.Vector3(MAT.x, MAT.z, MAT.w) }, uTrang: { value: C(0xe6d6b8) }, uNau: { value: C(0xa97952) }, uNgan: { value: C(0xa3b257) }, uNganK: { value: C(0xd6b970) } };
  m.onBeforeCompile = (s) => { cu(s); Object.assign(s.uniforms, U); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uMat; uniform vec3 uO, uTrang, uNau, uNgan, uNganK; uniform float uMua;').replace('#include <color_fragment>', `#include <color_fragment>
  { vec2 q = (vKhi.xz - uO.xy) / uO.z; float xa = distance(vKhi, cameraPosition), n = kF(vKhi.xz * .55), n2 = kV(vKhi.xz * 3.1);
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1.) { vec3 b = texture2D(uMat, q).rgb; diffuseColor.rgb = mix(diffuseColor.rgb, mix(uNgan, uNganK, uMua) * (.86 + .3 * n), smoothstep(.12, .75, b.b) * .8); diffuseColor.rgb = mix(diffuseColor.rgb, uNau * (.84 + .3 * n2), smoothstep(.34, .52, b.g + .3 * (n - .5)) * .85); diffuseColor.rgb = mix(diffuseColor.rgb, uTrang * (.86 + .22 * n2), smoothstep(.36, .56, b.r + .28 * (n - .5))); }
    float d = vKhi.y * .36 + 1.1 * kV(vKhi.xz * .045), f = fract(d), vet = smoothstep(0., .16, f) * (1. - smoothstep(.16, .5, f)); diffuseColor.rgb *= 1. - .1 * vet * smoothstep(34., 52., vKhi.y) * smoothstep(8., 40., xa) * (1. - smoothstep(330., 620., xa)); }`); };
  m.customProgramCacheKey = () => 'dat-ba-quang'; return m;
}
const GAN = [-218, 446, -462, 338];
export function matDat(G) {
  const vl = vlDat(), trong = (x, z, m) => x > GAN[0] + m && x < GAN[1] - m && z > GAN[2] + m && z < GAN[3] - m, k = new THREE.Color();
  const o = (x0, x1, z0, z1, b, ha, ten) => { const nx = Math.round((x1 - x0) / b), nz = Math.round((z1 - z0) / b), Q = new Float32Array(nx * nz * 18), M = luoi(nx, nz, (u, v, i, j) => { const bien = !i || !j || i === nx || j === nz, x = lerp(x0, x1, u) + (bien ? 0 : 0.6 * b * nh(i * 1.7, j * 2.3, 35)), z = lerp(z1, z0, v) + (bien ? 0 : 0.6 * b * nh(i * 2.1 + 9, j * 1.3, 36)); return [x, dat(x, z) - ha(x, z), z]; }, (c, x, y, z, nx_, ny, nz_, i) => { mauDat(c, k, x, y, z, ny, i); for (let p = i * 9; p < i * 9 + 9; p += 3) k.toArray(Q, p); }, { vl }); M.geometry.setAttribute('mauKho', new THREE.BufferAttribute(Q, 3)); M.receiveShadow = true; M.castShadow = b < 40; M.name = ten; G.add(M); };
  o(...GAN, 2.5, () => 0, 'dat-gan'); o(-1040, 1040, -1000, 1000, 12.5, (x, z) => (trong(x, z, 9) ? 12 : 0), 'dat-vua'); o(-4300, 4300, -4300, 4300, 86, (x, z) => (abs(x) < 950 && abs(z) < 910 ? 700 : 0), 'dat-xa');
  // đường bê tông trắng dưới thung lũng
  const D = [], W = 2.6; for (const P of DUONG_XA) for (let i = 0; i < P.length - 1; i++) { if (nuiXa(P[i][0], P[i][1])[0] > 5 || nuiXa(P[i + 1][0], P[i + 1][1])[0] > 5 || dat(P[i][0], P[i][1]) > 20) continue; const m = (j) => { const a = P[max(0, j - 1)], b = P[min(P.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hx = (b[0] - a[0]) / L, hz = (b[1] - a[1]) / L, [x, z] = P[j], y = max(dat(x, z), dat(x - hz * W, z + hx * W), dat(x + hz * W, z - hx * W)) + 0.7; return [[x - hz * W, y, z + hx * W], [x + hz * W, y, z - hx * W]]; }, [a, b] = m(i), [c, d] = m(i + 1); D.push(...a, ...b, ...d, ...a, ...d, ...c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(D, 3)); g.computeVertexNormals(); const R = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0xf1ead8, side: THREE.DoubleSide })); R.receiveShadow = true; R.name = 'duong-xa'; G.add(R);
}
// ==================== BỤI, CÂY ====================
const G3 = [2, 1, 0].map((n) => new THREE.IcosahedronGeometry(1, n)); for (const w of G3.slice(0, 2)) { const p = w.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + 0.34 * nh(x * 1.6, z * 1.6 + y * 2.1, 38); p.setXYZ(i, x * k, y * k, z * k); } w.computeVertexNormals(); }
/** Vẽ khối cây tròn: [x, y, z, cỡ, độ bẹt, màu xanh, màu mùa khô]. */
export function veBui(G, BUI) {
  const chia = [[], [], []]; for (const b of BUI) { const d = min(Math.hypot(b[0], b[2] - 10), Math.hypot(b[0] - 80, b[2] - 180), Math.hypot(b[0] - NHA.x, b[2] - NHA.z)); chia[d < 60 ? 0 : d / b[3] < 60 ? 1 : 2].push(b); } const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), U = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), c = new THREE.Color(), r = mulberry32(5);
  chia.forEach((ds, k) => { if (!ds.length) return; const KH = new Float32Array(ds.length * 3), g = G3[k].clone(), I = new THREE.InstancedMesh(g, vlHaiMua('khoi', { flatShading: true }), ds.length); ds.forEach(([x, y, z, s, b, m, m2], i) => { const l = 0.9 + 0.2 * r(); I.setMatrixAt(i, M.compose(P.set(x, y, z), Q.setFromAxisAngle(U, r() * 6.3), S.set(s * (0.85 + 0.3 * r()), s * b, s * (0.85 + 0.3 * r())))); I.setColorAt(i, c.set(m).multiplyScalar(l)); c.set(m2 ?? m).multiplyScalar(l).toArray(KH, i * 3); }); g.setAttribute('mauKho', new THREE.InstancedBufferAttribute(KH, 3)); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; I.name = ['bui-gan', 'cay-vua', 'cay-xa'][k]; G.add(I); }); return chia.map((d) => d.length);
}
export function rung(BUI, r) {
  const o = new THREE.Color(), o2 = new THREE.Color(), mau = (x, z, t) => { const k = min(4, Math.floor(5 * kep(0.08 + 0.6 * (nh(x / 70, z / 70, 37) + 0.5) + 0.2 * t + 0.36 * (r() - 0.5)))); o.copy(RUNG[k]); o2.copy(RUNGK[k]); return [o.getHex(), o2.getHex()]; };
  // rừng trên núi quanh thung lũng: phủ từ chân lên tới mức riêng của từng núi
  const them = (x, z, s, ep) => { const [y0, k, t] = nuiXa(x, z); if (k < 0 || y0 < 1.5) return; if (t + 0.3 * nh(x / 40, z / 40, 36) > NUI[k][6] + 0.04 && r() > 0.05) return; if (x > GAN[0] && x < GAN[1] && z > GAN[2] && z < GAN[3] && dat(x, z) > y0 + 30) return; BUI.push([x, dat(x, z) + s * 0.2, z, s, ep, ...mau(x, z, t)]); };
  for (let i = 0; i < 27000; i++) { const a = r() * 2 * PI, d = lerp(330, 960, Math.sqrt(r())); them(cos(a) * d, sin(a) * d, 5 + 4 * r(), 0.9); }
  for (let i = 0; i < 26000; i++) { const a = r() * 2 * PI, d = lerp(930, 3300, r() ** 0.75); them(cos(a) * d, sin(a) * d, lerp(12, 30, ss(930, 3300, d)) * (0.75 + 0.5 * r()), 0.84); }
  // bụi trong khe đồi và trên vách
  let n = 0; for (let i = 0; i < 90000 && n < 15000; i++) { const x = lerp(-215, 560, r()), z = lerp(-460, 336, r()), y = dat(x, z), non = Math.hypot(x - DINH.x - 28, z - DINH.z - 22) < 150, vach = x > 236 && z > 70 && z < 190; if (y < 12) continue; const l = lom(x, z, y, 10), doc = Math.hypot(dat(x + 3, z) - dat(x - 3, z), dat(x, z + 3) - dat(x, z - 3)) / 6, m = l * 0.7 + (doc > 0.92 ? 0.55 : 0) + (vach && doc > 0.7 ? 0.7 : 0) + (non ? 0.25 : 0) + 2.4 * nh(x / 24, z / 24, 44) - 0.35; if (m < 0.5 || r() > 0.35 + 0.5 * m) continue; if (LOI.some(([, P]) => P.some((p) => abs(p[0] - x) < 5 && abs(p[1] - z) < 5)) || Math.hypot(x - NHA.x, z - NHA.z) < 17) continue; const s = 0.9 + 2.1 * r() * kep(m, 0.4, 1.3); BUI.push([x, y + 0.25 * s, z, s, 0.8, ...mau(x, z, 0.4 + 0.5 * r())]); n++; }
  // chỏm đỉnh nón và răng nhỏ có bụi sẫm
  for (const [x0, z0, R, m] of [[95, -401, 13, 120], [2, -356, 11, 80], [266, -328, 9, 50], [158, -396, 20, 70]]) for (let i = 0; i < m; i++) { const a = r() * 2 * PI, d = R * Math.sqrt(r()), x = x0 + cos(a) * d, z = z0 + sin(a) * d, s = 0.9 + 1.3 * r(); BUI.push([x, dat(x, z) + 0.2 * s, z, s, 0.8, ...mau(x, z, 0.3)]); }
  // cây trong thung lũng, ven đường, quanh bản
  for (let i = 0; i < 1500; i++) { const x = lerp(-700, 700, r()), z = lerp(-700, 600, r()), y = dat(x, z); if (y > 14 || nh(x / 36, z / 36, 46) < 0.1) continue; const s = 2 + 2.6 * r(); BUI.push([x, y + 0.5 * s, z, s, 1, ...mau(x, z, 0.5)]); }
}
/** Mây súp lơ đáy phẳng quanh chân trời. b: 0 là phía đỉnh nón, tăng về bên phải. */
const G_MAY = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -0.35) p.setY(i, -0.35 + 0.12 * (p.getY(i) + 0.35)); g.computeVertexNormals(); return g; })();
/** Biển mây: khe mây tím nhạt, đỉnh mây sáng, xa thì tan vào sương. */
const G_BIEN = (() => { const g = G_MAY.clone(), p = g.attributes.position, K = new Float32Array(p.count * 3), a = C(0xb7a3c6), b = C(0xffffff), c = new THREE.Color(); for (let i = 0; i < p.count; i++) c.copy(a).lerp(b, ss(-0.1, 0.92, p.getY(i))).toArray(K, i * 3); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); return g; })();
const VL_BIEN = VL_MAY.clone(); VL_BIEN.vertexColors = true; VL_BIEN.fog = true; VL_BIEN.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance *= vColor.rgb;'); }; VL_BIEN.customProgramCacheKey = () => 'bien-may';
const veMay = (G, L, ten, bong = 0.78) => { const I = new THREE.InstancedMesh(G_MAY, VL_MAY, L.length), M = new THREE.Matrix4(); L.forEach(([x, y, z, k], i) => I.setMatrixAt(i, M.makeScale(k * 1.15, k * bong, k).setPosition(x, y, z))); I.frustumCulled = false; I.name = ten; G.add(I); return I; };
export function may(G) {
  const r = mulberry32(12), L = [], cum = (x, y, z, ux, uz, s, n) => { for (let i = 0; i < n; i++) { const t = ((i + 0.5) / n) * 2 - 1, k = s * (0.34 + 0.5 * (1 - t * t) * (0.6 + 0.6 * r())); L.push([x - uz * t * s * 1.75, y + k * 0.42 + 0.07 * s * r(), z + ux * t * s * 1.75, k]); } };
  for (const [b, d, y, s] of [[-24, 5000, 1650, 400], [-42, 5200, 1050, 330], [-8, 5200, 1050, 300], [10, 5200, 1750, 380], [27, 5200, 1150, 340], [46, 5000, 1900, 380], [68, 5000, 1100, 340], [90, 5000, 1800, 370], [112, 5200, 1150, 340], [134, 5000, 1850, 390], [156, 5200, 1100, 330], [178, 5000, 1700, 380], [202, 5200, 1150, 340], [206, 5000, 2650, 350], [226, 5000, 1850, 380], [250, 5200, 1150, 330], [272, 5000, 1750, 370], [296, 5200, 1200, 340], [318, 5000, 2100, 360], [2, 5000, 2500, 330], [60, 5200, 2500, 330], [120, 5200, 2500, 330], [240, 5200, 2500, 330]]) { const a = (b * PI) / 180; cum(sin(a) * d, y, -cos(a) * d, sin(a), -cos(a), s, 9 + Math.floor(5 * r())); } veMay(G, L, 'may');
  // biển mây nằm trong thung lũng lúc bình minh
  const T = []; for (let i = 0; i < 5200; i++) { const a = r() * 2 * PI, d = lerp(170, 2300, r() ** 0.8), x = cos(a) * d, z = sin(a) * d, s = lerp(15, 74, ss(140, 1900, d)) * (0.6 + 0.8 * r()), y = 64 + 15 * nh(x / 130, z / 130, 57) + 6 * r(); if (dat(x, z) > y + s * 0.42) continue; T.push([x, y, z, s]); } for (let i = 0; i < 5200; i++) { const a = r() * 2 * PI, d = lerp(80, 480, r() ** 0.6), x = cos(a) * d, z = sin(a) * d, s = lerp(9, 27, ss(75, 330, d)) * (0.55 + 0.9 * r()), y = 63 + 15 * nh(x / 130, z / 130, 57) + 7 * r() * r(); if (dat(x, z) > y + s * 0.35) continue; T.push([x, y, z, s]); }
  const I = veMay(G, T, 'bien-may', 0.68); I.geometry = G_BIEN; I.material = VL_BIEN; I.visible = false; I.onBeforeRender = () => { VL_BIEN.color.copy(VL_MAY.color); VL_BIEN.emissive.copy(VL_MAY.emissive).multiplyScalar(0.92); }; return { bienMay: I };
}
