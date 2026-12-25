/** Ba bậc thác Bản Giốc: vách đá vôi phủ rêu, màn nước đổ, mặt nước xoáy bọt ở hai hồ bậc, sông ngọc bên dưới, bọt và hơi nước. */
import { THREE, C, luoi, hoiNuoc, mulberry32, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
import { KHI, GLSL_KHI } from '/canh-ngoc-con/src/khi-troi.mjs'; import { guong } from '/canh-ngoc-con/src/nuoc.mjs';
import { LIP1, LIP2, LIP3, LIP4, AO_PHU, Y1, Y2, cao3, muotDuong, nh, c1, c2, c3, cSong, dat, dongSong, HO_NHO, xaHoNho } from './ban-do.mjs';
const FOG = () => ({ fogColor: { value: new THREE.Color() }, fogNear: { value: 1 }, fogFar: { value: 2 }, uKhi: { value: KHI } });

// ==================== SƯƠNG ====================
/** Làn sương rất nhẹ: nhiều tấm mờ quay mặt về máy, vân sương trôi chậm. ds: [x, y, z, rộng, cao, đậm]. Trả về vật liệu; uniform muc chỉnh đậm nhạt chung, 0 là tắt. */
function lanSuong(G, ds) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1); g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv); g.instanceCount = ds.length;
  g.setAttribute('cho', new THREE.InstancedBufferAttribute(new Float32Array(ds.flatMap(([x, y, z, , , k]) => [x, y, z, k])), 4)); g.setAttribute('co', new THREE.InstancedBufferAttribute(new Float32Array(ds.flatMap(([, , , w, h], i) => [w, h, (i * 1.618) % 6.28])), 3));
  const vl = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, uniforms: { uKhi: { value: KHI }, t: { value: 0 }, muc: { value: 1 } }, vertexShader: `attribute vec4 cho; attribute vec3 co; uniform float t; varying vec2 vU, vQ; varying float vK;
void main(){ vU = uv * 2. - 1.; vec3 c = cho.xyz + vec3(.9 * sin(t * .22 + co.z), .5 * sin(t * .31 + co.z * 2.), 0.); vec4 v = viewMatrix * vec4(c, 1.); float d = -v.z; v.xy += position.xy * co.xy; vQ = vec2(position.x * co.x, position.y * co.y) + cho.xz * vec2(.7, .4) + co.z * 3.; vK = cho.w * smoothstep(5., 26., d); gl_Position = projectionMatrix * v; }`,
    fragmentShader: `${GLSL_KHI}uniform float t, muc; varying vec2 vU, vQ; varying float vK;
void main(){ float r = dot(vU, vU); if (r > 1.) discard; float n = kF(vQ * vec2(.055, .085) + vec2(t * .035, -t * .05)), a = vK * muc * pow(1. - r, 1.6) * smoothstep(.22, .74, n); gl_FragColor = vec4(.955, .98, 1., a); }` });
  const m = new THREE.Mesh(g, vl); m.frustumCulled = false; m.renderOrder = 6; m.name = 'lan-suong'; G.add(m); return vl;
}

// ==================== MÀN NƯỚC ====================
/** Nước đổ: dải trắng chảy xuống, kẽ dải màu ngọc nhạt, chỗ mỏng thấy đá. nhanh: m/giây. */
const vlThac = ({ toi = 0x7cc4cc, dinh = 0x3fa79f, nhanh = 7, to = 1 } = {}) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, uniforms: { ...FOG(), t: { value: 0 }, toi: { value: C(toi) }, mauDinh: { value: C(dinh) }, nhanh: { value: nhanh }, to: { value: to } },
  vertexShader: `attribute float day, doan; varying vec2 vU; varying float vD, vS; varying vec3 vN;
#include <fog_pars_vertex>
void main(){ vU = uv; vD = day; vS = doan; vN = normalize(mat3(modelMatrix) * normal); vec4 mvPosition = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform float t, nhanh, to; uniform vec3 toi, mauDinh; varying vec2 vU; varying float vD, vS; varying vec3 vN;
#include <common>
#include <fog_pars_fragment>
void main(){ float u = vU.x * to, y = vU.y * to, r = t * nhanh * to, px = fwidth(u);
  float n1 = kV(vec2(u * .42, y * .06 - r * .06)), n2 = kV(vec2(u * 1.25 + n1 * 1.3, y * .11 - r * .11)), n3 = mix(kV(vec2(u * 3.3 + n2, y * .24 - r * .24)), .5, smoothstep(.10, .34, px * 1.7)), n4 = mix(kV(vec2(u * 8., y * .6 - r * .6)), .5, smoothstep(.10, .34, px * 4.));
  float m = n1 * .26 + n2 * .36 + n3 * .24 + n4 * .14, chan = smoothstep(.70, 1., vS), dau = 1. - smoothstep(.0, .22, vS);
  float a = smoothstep(.03, .24, m - (1. - vD) * .92 + chan * .16 * step(.05, vD) + dau * .10 * vD);
  vec3 N = normalize(vN); if (dot(N, cameraPosition) < -1e8) N = -N; float nang = max(dot(N, uKhi[2].xyz), 0.), soi = n2 * .42 + n3 * .36 + n4 * .22, k = smoothstep(.26, .66, soi * .74 + n1 * .26 + chan * .10);
  vec3 c = mix(toi, vec3(1.), k) * mix(.66, 1.42, k) * (.70 + .42 * nang); c = mix(c, mauDinh * (.7 + .5 * nang), dau * .85 * (1. - smoothstep(.48, .74, soi)));
  gl_FragColor = vec4(c, a * mix(.88, 1., vD));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });

/** Dựng một bậc: vách đá và màn nước bám theo đường mép L (nước đổ về bên phải chiều đi).
 *  yT(x, z, u), yD(x, z, u): cao mép, cao chân; uot(x, z, u): độ dày nước 0..1; ra: chân vách nhô ra bao nhiêu mét; tron: bán kính gờ. */
function bac(G, vl, { L, b = 0.8, yT, yD, uot, ra = 2.4, tron = 1.5, lui = 6, R = 26, seed = 1, go = 1, ten }) {
  const P = muotDuong(L, b), n = P.length - 1, W = 5, N = P.map((_, i) => { const a = P[max(0, i - W)], c = P[min(n, i + W)], u = c[0] - a[0], v = c[1] - a[1], l = Math.hypot(u, v) || 1; return [-v / l, u / l]; }), S = [0]; for (let i = 1; i <= n; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const D = P.map(([x, z], i) => uot(x, z, i / n)), YT = P.map(([x, z], i) => yT(x, z, i / n)), YD = P.map(([x, z], i) => yD(x, z, i / n));
  // mặt cắt: t 0..0.2 nằm ngang phía sau mép, 0.2..0.4 lượn qua gờ, sau đó rơi xuống
  const phong = (i, k) => { const s = S[i], y = k * 9; return 1.5 * go * nh(s / 5.2, y / 6 + seed, 60 + seed) * 2 + 0.7 * go * nh(s / 1.9, y / 3 + seed, 61 + seed) * 2; };
  const cat = (i, t) => { const r = tron, y0 = YT[i], y1 = YD[i] - 0.6; if (t < 0.2) return [lerp(-lui, -r, t / 0.2), y0]; if (t < 0.4) { const a = ((t - 0.2) / 0.2) * PI * 0.5; return [-r + r * sin(a), y0 - r * (1 - cos(a))]; } const k = (t - 0.4) / 0.6; return [ra * k ** 1.25, lerp(y0 - r, y1, k)]; };
  const khoiK = (t) => kep((t - 0.3) / 0.7), da = (i, t) => { const [o, y] = cat(i, t), k = khoiK(t); return [o + ss(0.0, 0.18, k) * (phong(i, k) * (0.35 + 0.65 * (1 - 0.55 * D[i])) - 0.35), y]; };
  const VANG = [0x9a7440, 0x7d5a30, 0xb98f4f, 0x5b4526].map(C), REU = [0x6f8c3a, 0x8da542, 0x567a33, 0xa9a548].map(C), UOT = [0x4c4630, 0x39382a, 0x6a5b38].map(C);
  const vach = luoi(n, R, (u, v, i, j) => { const t = j / R, [o, y] = da(i, t), l = t < 0.2 ? 0.5 : 0; return [P[i][0] + N[i][0] * o, y - 0.16 - l, P[i][1] + N[i][1] * o]; }, (o, x, y, z, nx, ny, nz, q) => { const i = min(n, Math.floor(q / 2) % n), w = D[i], a = nh(x / 3.2 + z / 3.2, y / 3.6, 63 + seed) + 0.5, e = nh(S[i] / 7, y / 5, 64 + seed) + 0.5, le = 0.88 + 0.22 * ((q * 0.618) % 1); o.copy(VANG[1]).lerp(VANG[0], ss(0.3, 0.6, a)).lerp(VANG[2], 0.7 * ss(0.58, 0.8, a)).lerp(VANG[3], 0.6 * ss(0.4, 0.2, e)); o.lerp(REU[q % 3 ? 0 : 2], kep(0.25 + 0.75 * ny + 1.5 * (e - 0.45)) * 0.85).lerp(REU[q % 4 ? 1 : 3], 0.6 * ss(0.35, 0.85, ny)); o.lerp(UOT[q % 3], 0.62 * ss(0.35, 0.8, w)).multiplyScalar(le); }, { lat: true, vl: new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }) }); vach.castShadow = vach.receiveShadow = true; vach.name = `vach-${ten}`; G.add(vach);
  const pos = [], uv = [], day = [], doan = [], I = [];
  for (let i = 0; i <= n; i++) { let xa = -1e9, dl = 0, tr = null; for (let j = 0; j <= R; j++) { const t = j / R, k = khoiK(t); let [o, y] = da(i, t); o += 0.34 + 0.25 * nh(S[i] / 1.7, k * 3, 65 + seed) * 2 * ss(0, 0.2, k); if (t >= 0.4) o = max(o, xa - 0.03); xa = max(xa, o); const p = [P[i][0] + N[i][0] * o, y + (t < 0.4 ? 0.14 * D[i] : 0), P[i][1] + N[i][1] * o]; if (tr) dl += Math.hypot(p[0] - tr[0], p[1] - tr[1], p[2] - tr[2]); tr = p; pos.push(...p); uv.push(S[i], dl); doan.push(k); const rg = min(i, n - i) * b; day.push(kep(D[i] * (0.86 + 0.5 * nh(S[i] / 2.6, k * 1.4 + 3, 66 + seed)) + (D[i] > 0.6 ? 0.08 : 0)) * ss(0, 2.5, rg)); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < R; j++) { if (max(D[i], D[i + 1]) < 0.02) continue; const q = i * (R + 1) + j; I.push(q, q + 1, q + R + 1, q + 1, q + R + 2, q + R + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('day', new THREE.Float32BufferAttribute(day, 1)); g.setAttribute('doan', new THREE.Float32BufferAttribute(doan, 1)); g.setIndex(I); g.computeVertexNormals(); { const a = g.attributes.normal; for (let i = 0; i <= n; i++) { const q = i * (R + 1) + Math.floor(R * 0.7); if (a.getX(q) * N[i][0] + a.getZ(q) * N[i][1] < 0) { for (let j = 0; j <= R; j++) { const e = i * (R + 1) + j; a.setXYZ(e, -a.getX(e), -a.getY(e), -a.getZ(e)); } } } }
  const m = new THREE.Mesh(g, vl); m.renderOrder = 3; m.frustumCulled = false; m.name = `nuoc-${ten}`; G.add(m);
  return { P, N, S, D, YT, YD, chan: (i, them = 0) => { const [o] = da(i, 1); return [P[i][0] + N[i][0] * (o + 0.5 + them), YD[i], P[i][1] + N[i][1] * (o + 0.5 + them)]; } };
}
const cum = (ds) => (x, z) => { let m = 0; for (const [a, b, r, d = 1] of ds) m = max(m, d * ss(r + 1.6, r - 0.6, Math.hypot(x - a, z - b))); return m; };

// ==================== MẶT NƯỚC XOÁY Ở HAI HỒ BẬC ====================
const vlXoay = () => new THREE.ShaderMaterial({ transparent: true, fog: true, uniforms: { ...FOG(), t: { value: 0 }, nong: { value: C(0x55c4a8) }, dam: { value: C(0x0a7a66) } }, vertexShader: `attribute float bot, sau; attribute vec2 dong; varying float vB, vS; varying vec2 vG; varying vec3 vW;
#include <fog_pars_vertex>
void main(){ vB = bot; vS = sau; vG = dong; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`, fragmentShader: `uniform float t; uniform vec3 nong, dam; varying float vB, vS; varying vec2 vG; varying vec3 vW;
#include <common>
#include <fog_pars_fragment>
float song(vec2 q){ return kV(q * .55) * .6 + kV(q * 1.5 + 3.) * .4; }
void main(){ vec2 g0 = normalize(vG + 1e-4); float ph = fract(t * .16), ph2 = fract(t * .16 + .5), k = abs(ph * 2. - 1.); vec2 qa = vW.xz - g0 * ph * 9., qb = vW.xz - g0 * ph2 * 9. + 17.3; float d = distance(cameraPosition, vW);
  float ca = mix(song(qa), song(qb), k), e = .35; vec2 g = vec2(mix(song(qa + vec2(e, 0.)), song(qb + vec2(e, 0.)), k) - ca, mix(song(qa + vec2(0., e)), song(qb + vec2(0., e)), k) - ca) / e; vec3 N = normalize(vec3(-g.x * .5, 1., -g.y * .5)), V = normalize(cameraPosition - vW);
  float F = .05 + .6 * pow(1. - max(dot(N, V), 0.), 3.5); vec3 c = mix(nong, dam, smoothstep(0., 1., vS + (ca - .5) * .7)); c *= .74 + .5 * max(dot(N, uKhi[2].xyz), 0.); c = mix(c, pow(mix(uKhi[0].rgb, uKhi[6].rgb, .35), vec3(2.2)), F * .7);
  float fa = kF(qa * .46 + .9 * vec2(kV(qa * .6), kV(qa * .6 + 9.))), fb_ = kF(qb * .46 + .9 * vec2(kV(qb * .6), kV(qb * .6 + 9.))), f = mix(fa, fb_, k), soi = pow(1. - abs(2. * f - 1.), 11.); float xa = smoothstep(70., 240., d), f2 = mix(mix(kF(qa * 1.1), kF(qb * 1.1), k), mix(kF(qa * .3), kF(qb * .3), k), xa);
  float b = smoothstep(.40, .66, vB + (f2 - .5) * 1.0 * step(.01, vB)); b *= 1. - .3 * xa; b = max(b, soi * smoothstep(.45, .62, f2) * (.35 + vB) * (1. - .85 * xa)); c = mix(c, mix(vec3(.62, .95, .93), vec3(1.4), smoothstep(.36, .62, f2 + (ca - .5) * .5)), clamp(b, 0., 1.) * .92);
  gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
/** Lưới nước ô b mét trên vùng trong(x, z), cao y(x, z). */
function matXoay(vl, [x0, x1, z0, z1], b, trong, y, thuoc, ten) {
  const nx = Math.round((x1 - x0) / b), nz = Math.round((z1 - z0) / b), P = [], A = { bot: [], sau: [], dong: [] }, I = [], so = new Int32Array((nx + 1) * (nz + 1)).fill(-1); let d = 0;
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * b, z = z0 + j * b; if (!trong(x, z)) continue; so[j * (nx + 1) + i] = d++; P.push(x, y(x, z), z); const o = thuoc(x, z); A.bot.push(o.bot); A.sau.push(o.sau ?? 1); if (o.dong) A.dong.push(...o.dong); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const [a, c, e, f] = [0, 1, nx + 1, nx + 2].map((k) => so[j * (nx + 1) + i + k]); if (min(a, c, e, f) < 0) continue; I.push(a, e, c, c, e, f); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('bot', new THREE.Float32BufferAttribute(A.bot, 1)); g.setAttribute('sau', new THREE.Float32BufferAttribute(A.sau, 1)); if (A.dong.length) g.setAttribute('dong', new THREE.Float32BufferAttribute(A.dong, 2)); g.setIndex(I); const m = new THREE.Mesh(g, vl); m.name = ten; m.frustumCulled = false; return m;
}

// ==================== GHÉP CẢ THÁC ====================
/** Chỗ có nước ở bậc trên: [x, z, nửa rộng, độ dày]. */
const UOT3 = [[-184, -134, 5.5, 1], [-201, -149, 6, 1], [-221, -167.5, 4, 0.92], [-238, -192, 2, 0.8], [-241, -228, 5, 1], [-226, -243, 3, 0.85], [-205, -243, 3, 0.85], [-192, -234, 4, 0.95], [-172, -212, 6, 1], [-161, -208, 7, 0.95], [-135.5, -167.5, 4, 0.9], [-127, -163.4, 6, 1], [-118, -163.3, 6, 1], [-109, -165, 5.5, 1], [-90, -181, 5.5, 1], [-82.5, -181, 2.5, 0.9], [-77.5, -191, 4.5, 0.95], [-65, -215, 7, 0.95]];
export function thac(G, renderer) {
  const T = [vlThac({ nhanh: 8.5 }), vlThac({ nhanh: 6, toi: 0x5fbdb8, dinh: 0x2f9c94, to: 1.4 }), vlThac({ nhanh: 7.5, to: 1.1 })], tren = cum(UOT3), r = mulberry32(836);
  const b1 = bac(G, T[0], { ten: 'bac-duoi', L: LIP1, yT: (x, z) => Y1 + 0.12 - 1.2 * ss(-72, -58, x), yD: () => 0, ra: 3.0, tron: 1.6, lui: 5, seed: 1, uot: (x, z, u) => { const kho = max(ss(2.6, 0.6, Math.hypot(x + 109.5, z + 117)), 0.75 * ss(3, 1, Math.hypot(x + 97.5, z + 154.5)), 0.8 * ss(2.4, 0.6, Math.hypot(x + 71, z + 181))), n = nh(x / 5 + z / 5, z / 9, 70); return kep(1.02 - kho - 0.55 * ss(0.12, 0.28, abs(n))) * ss(0.0, 0.05, u) * ss(1, 0.94, u); } });
  const b2 = bac(G, T[1], { ten: 'bac-giua', L: LIP2, yT: () => Y2 + 0.1, yD: () => Y1, ra: 2.2, tron: 1.4, lui: 5, seed: 2, go: 0.8, R: 20, uot: (x, z, u) => kep(1.03 - 0.5 * ss(0.14, 0.3, abs(nh(x / 4 + z / 4, 7, 71)))) * ss(0.02, 0.1, u) });
  const b3 = bac(G, T[2], { ten: 'bac-tren', L: LIP3, yT: (x, z) => cao3(x) + 0.1 + 0.5 * nh(x / 6, z / 6, 72), yD: (x, z) => lerp(Y2, Y1, ss(-138, -131, x)), ra: 3.4, tron: 2.4, lui: 7, R: 30, seed: 3, go: 1.25, uot: (x, z) => tren(x, z) });

  const b4 = bac(G, T[2], { ten: 'thac-phu', L: LIP4, yT: (x, z) => 32 + 0.8 * nh(z / 9, 4, 73), yD: () => AO_PHU.y, ra: 2.2, tron: 2, lui: 6, R: 30, seed: 4, go: 1.3, uot: (x, z) => cum([[-100, 35, 3.6, 1], [-105, 53, 5.2, 1], [-110, 65, 1.6, 0.85]])(x, z) });

  // ---------- mặt nước hai hồ bậc và vệt nước trên gờ bậc trên
  const vX = vlXoay(), uotGan = (B) => { const Q = []; B.P.forEach((_, i) => { if (i % 3 === 0 && B.D[i] > 0.3) Q.push([...B.chan(i), B.D[i]]); }); return (x, z) => { let m = 1e9; for (const [a, , c] of Q) m = min(m, (x - a) ** 2 + (z - c) ** 2); return Math.sqrt(m); }; }, g2 = uotGan(b2), g3 = uotGan(b3), g1 = uotGan(b1);
  const huongRa = (f) => (x, z) => { const e = 3, a = f(x + e, z) - f(x - e, z), b = f(x, z + e) - f(x, z - e), l = Math.hypot(a, b) || 1; return [a / l, b / l]; }, d1 = huongRa(c1), d2 = huongRa(c2);
  const long = matXoay(vX, [-176, -50, -216, -108], 1.5, (x, z) => c1(x, z) < 0.4 && c2(x, z) > -4 && dat(x, z) < Y1 + 0.6, (x, z) => Y1 + 0.02 - 1.2 * ss(-72, -58, x), (x, z) => { const m = min(g2(x, z), g3(x, z)); return { bot: 0.86 * ss(8.5, 0.8, m) + 0.2 * ss(16, 6, m), sau: ss(-2, -12, c1(x, z)) * ss(4, 14, m), dong: d1(x, z) }; }, 'long-chao');
  const ho = matXoay(vX, [-250, -124, -250, -110], 1.5, (x, z) => c2(x, z) < 0.4 && c3(x, z) > -4 && dat(x, z) < Y2 + 0.6, () => Y2 + 0.02, (x, z) => { const m = g3(x, z); return { bot: 0.8 * ss(9, 1, m) + 0.12 * ss(20, 8, m), sau: ss(-1, -10, c2(x, z)) * ss(3, 14, m), dong: d2(x, z) }; }, 'ho-tang-2');
  G.add(long, ho);
  // sông Quây Sơn phía trên: khúc lặng xanh ngọc, tới gần thác thì vỡ thành ghềnh trắng
  const ghenh = (x, z, k) => (k === 1 ? 0.2 + 0.25 * ss(-300, -200, x) : 0.34 * ss(-352, -318, x) * (0.55 + 1.5 * max(0, nh(x / 13, z / 13, 74) + 0.1))), quay = (o, b, ten) => matXoay(vX, o, b, (x, z) => { const q = dongSong(x, z); return q[4] >= 0 && q[4] < 2 && q[0] < b * 1.3 && c3(x, z) < -1.5; }, (x, z) => dongSong(x, z)[1], (x, z) => { const [e, , u, v, k] = dongSong(x, z); return { bot: max(0.02, ghenh(x, z, k)), sau: ss(0, -12, e), dong: [u, v] }; }, ten);
  G.add(quay([-484, -84, -372, -124], 3, 'song-quay-son-tren'), quay([-1470, -481, -690, -110], 8, 'song-quay-son-xa'));
  // hồ nhỏ cạnh lối đi, một dòng nước mảnh đổ xuống
  const b5 = bac(G, T[1], { ten: 'thac-nho', L: [[-133.9, -76.5], [-134.2, -79.5], [-133.9, -82.5]], b: 0.35, yT: (x, z) => HO_NHO.y + 5.6 + 0.8 * nh(z / 2, 3, 76), yD: () => HO_NHO.y, ra: 0.7, tron: 0.5, lui: 2.4, R: 18, seed: 5, go: 0.45, uot: (x, z) => ss(0.95, 0.35, abs(z + 79.6)) }), g5 = uotGan(b5);
  G.add(matXoay(vX, [-137, -124, -86, -73], 0.6, (x, z) => xaHoNho(x, z) < 1.2, () => HO_NHO.y, (x, z) => ({ bot: 0.8 * ss(2.4, 0.4, g5(x, z)), sau: 0.55 * ss(0.4, -2, xaHoNho(x, z)), dong: [0.9, 0.3] }), 'ho-nho'));
  const g4 = uotGan(b4); G.add(matXoay(vX, [-108, -62, 14, 72], 1.5, (x, z) => dat(x, z) < AO_PHU.y + 0.3 && Math.hypot((x - AO_PHU.x) / 17, (z - AO_PHU.z) / 24) < 1.2, () => AO_PHU.y, (x, z) => ({ bot: 0.9 * ss(9, 1.5, g4(x, z)), sau: 0.6, dong: [0.9, 0.2] }), 'vung-thac-phu'));
  const vungTren = (x, z) => c3(x, z) < 0 && c3(x, z) > -17 && tren(x - 0, z - 0) + 0 >= 0; const ganUot = (x, z) => { let m = 1e9; for (const [a, b, w] of UOT3) m = min(m, Math.hypot(x - a, z - b) - w); return m; };
  G.add(matXoay(vX, [-262, -40, -264, -112], 2, (x, z) => vungTren(x, z) && ganUot(x, z) < 11, (x, z) => cao3(x) + 0.08, () => ({ bot: 0.12, sau: 0.4, dong: [0.7, 0.7] }), 'nuoc-tren'));

  // ---------- sông soi gương, có bọt ở chân thác
  const gu = guong(0), U = { uSoi: new THREE.Vector3(0.62, 0.96, 0.84), uS1: new THREE.Vector3(0.012, 0.21, 0.145), uS2: new THREE.Vector3(0.05, 0.4, 0.28) }, thay = (k, a, b) => { if (!gu.vl[k].includes(a)) throw new Error('mặt nước đã đổi, không chèn được bọt'); gu.vl[k] = gu.vl[k].replace(a, b); };
  thay('vertexShader', 'varying vec3 vW;', 'attribute float bot; varying float vB; varying vec3 vW;'); thay('vertexShader', 'void main(){', 'void main(){ vB = bot;'); thay('fragmentShader', 'uniform sampler2D tP;', 'uniform sampler2D tP; varying float vB; uniform vec3 uSoi, uS1, uS2;'); thay('fragmentShader', 'vec3(.035, .20, .17), vec3(.10, .34, .27)', 'uS1, uS2'); thay('fragmentShader', '.34 + .62 * pow', '.10 + .55 * pow'); thay('fragmentShader', 'R /= 5.;', 'R /= 5.; R *= uSoi;'); thay('fragmentShader', '* 1.5 / (1. + d * .0006)', '* 1.4 * (1. - .9 * smoothstep(45., 190., d))');
  thay('fragmentShader', 'gl_FragColor = vec4(pow(clamp(c', `if (vB > .004) { vec2 q = vW.xz - vec2(.82, .57) * t * 1.1; float f = kF(q * .34 + .5 * vec2(kV(q * .5 + t * .1), kV(q * .5 + 9.))), f2 = kF(q * 1.1 - t * .2), soi = pow(1. - abs(2. * f - 1.), 8.), b = smoothstep(.42, .72, vB + (f2 - .5) * .9); b = max(b, soi * smoothstep(.40, .60, f2) * smoothstep(.0, .22, vB) * .8); c = mix(c, vec3(.93, .985, .98), clamp(b, 0., 1.) * .92); c = mix(c, uS2 * 1.5, .35 * smoothstep(.02, .4, vB) * (1. - b)); }\n  gl_FragColor = vec4(pow(clamp(c`);
  for (const k of Object.keys(U)) gu.vl.uniforms[k] = { value: U[k] };
  const song = matXoay(gu.vl, [-128, 357, -240, 262], 2.5, (x, z) => dat(x, z) < 0.35 && min(cSong(x, z), x > 285 ? dongSong(x, z)[0] : 9) < 4 && c1(x, z) > -3, () => 0, (x, z) => ({ bot: x < 10 ? 0.98 * ss(13, 2, g1(x, z)) + 0.30 * ss(46, 8, g1(x, z)) * ss(1.5, 4, abs(1)) + 0.12 * ss(70, 20, g1(x, z)) : 0 }), 'mat-song'), songXa = matXoay(gu.vl, [357, 1557, 180, 1260], 12, (x, z) => { const q = dongSong(x, z); return q[4] === 2 && q[0] < 14; }, () => 0, () => ({ bot: 0 }), 'song-quay-son-duoi'); G.add(song, songXa);

  // ---------- bọt tung ở chân từng bậc: cụm cầu trắng nhấp nhô
  const BT = []; for (const [B, k, s0, c0] of [[b1, 1.5, 0.85, 1], [b2, 1.6, 0.5, 0.6], [b3, 1.6, 0.6, 0.8], [b4, 1.2, 0.6, 0.8]]) B.P.forEach((_, i) => { if (B.D[i] < 0.5 || r() > k * 0.8 / 1.6) return; const p = B.chan(i, 1.4 * (r() - 0.35)), s = s0 * (0.55 + 0.9 * r()); BT.push([p[0], p[1] - 0.15 + 0.12 * r(), p[2], s, c0 * (0.5 + 0.9 * r()), r() * 6.3, 3 + 3 * r()]); });
  const vb = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0xd4ecec, emissiveIntensity: 0.5, transparent: true, opacity: 0.8 }), IB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), vb, BT.length), M = new THREE.Matrix4(); IB.frustumCulled = false; IB.name = 'bot-tung'; IB.renderOrder = 4; G.add(IB);

  // ---------- hơi nước
  const H = []; const them = (B, buoc, w, h, k, cao) => { for (let i = 0; i <= B.P.length - 1; i += buoc) { if (B.D[i] < 0.5) continue; const p = B.chan(i, 2.2); H.push([p[0], p[1] + cao * (0.7 + 0.6 * r()), p[2], w * (0.8 + 0.5 * r()), h * (0.8 + 0.5 * r()), k * (0.75 + 0.5 * r())]); } };
  them(b1, 9, 20, 8, 0.34, 2.2); them(b2, 13, 9, 3.6, 0.26, 1.2); them(b3, 15, 15, 9, 0.34, 3); them(b4, 14, 14, 9, 0.3, 3); for (const [x, y, z, w, h, k] of [[-205, 27, -205, 62, 30, 0.36], [-188, 25, -178, 48, 22, 0.28], [-222, 30, -226, 56, 32, 0.4], [-168, 24, -196, 34, 16, 0.26]]) H.push([x, y, z, w, h, k]);
  const g0 = G.children.length, hoi = hoiNuoc(G, H); G.children.slice(g0).forEach((o) => { o.name = 'hoi-nuoc'; });
  // làn sương nhẹ: dải mờ ở chân thác, sương dâng từ vòng móng ngựa rồi trôi ngang chân núi
  const rs = mulberry32(91), W = [], doc = (B, buoc, xa, w, h, k, cao) => { for (let i = 2; i < B.P.length; i += buoc) { if (B.D[i] < 0.4) continue; const p = B.chan(i, xa * (0.6 + 0.8 * rs())); W.push([p[0], p[1] + cao * (0.7 + 0.6 * rs()), p[2], w * (0.75 + 0.5 * rs()), h * (0.75 + 0.5 * rs()), k * (0.7 + 0.6 * rs())]); } };
  doc(b1, 6, 5, 24, 11, 0.3, 3.2); doc(b2, 8, 3, 15, 8, 0.24, 2.6); doc(b3, 6, 4, 24, 15, 0.32, 5);  doc(b4, 9, 3, 15, 11, 0.24, 4); doc(b1, 7, 11, 26, 6, 0.3, 1.9); doc(b3, 9, 9, 22, 6, 0.22, 2);
  for (let i = 0; i < 26; i++) { const a = rs() * 6.28, d = Math.sqrt(rs()); W.push([-196 + 38 * d * cos(a), lerp(25, 47, rs()), -196 + 32 * d * sin(a), lerp(40, 66, rs()), lerp(18, 30, rs()), 0.27 * (0.7 + 0.6 * rs())]); }
  for (let i = 0; i < 16; i++) { const u = i / 15; W.push([lerp(-190, 30, u) + 12 * (rs() - 0.5), lerp(36, 30, u) + 8 * (rs() - 0.5), lerp(-262, -236, u) + 14 * (rs() - 0.5), lerp(48, 74, rs()), lerp(14, 22, rs()), 0.24 * lerp(1, 0.55, u) * (0.7 + 0.6 * rs())]); }
  const suong = lanSuong(G, W);
  return { suong, bac: [b1, b2, b3, b4], g1, song, vat: { song, long, ho }, uot3: ganUot, tai(t) { suong.uniforms.t.value = t; for (const v of [...T, vX]) v.uniforms.t.value = t; BT.forEach(([x, y, z, s, c, p, w], i) => { const q = 0.5 + 0.5 * sin(t * w + p); IB.setMatrixAt(i, M.makeScale(s * (0.8 + 0.35 * q), s * c * (0.45 + 0.55 * q), s * (0.8 + 0.35 * q)).setPosition(x, y + 0.25 * s * q, z)); }); IB.instanceMatrix.needsUpdate = true; hoi(t); }, ve(rr, S, cam, an = []) { gu.ve(rr, S, cam, [song, songXa, ...an]); } };
}
