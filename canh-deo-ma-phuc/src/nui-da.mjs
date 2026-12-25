/** Núi đá vôi nhìn được từ nhiều phía: sườn dựng, cây bụi lởm chởm, những mảng vách lộ đá vàng cam có vệt nước đen chảy dọc. */
import { THREE, C, V3, luoi, fbm2D, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';

const D = PI / 180, fb = (x, y, k) => fbm2D(x + 170, y + 170, k), vong = (a) => a - 2 * PI * Math.round(a / (2 * PI));
export const DA = { vang: 0xdba86e, cam: 0xc67a38, kem: 0xead6b6, nau: 0x935a30, xam: 0xa8a297, toi: 0x40372f, reu: 0x5e7440 };
const MD = Object.fromEntries(Object.entries(DA).map(([k, v]) => [k, C(v)])), VANG = C(0xb9d158), KHO = [0x9a8f48, 0x8f7440, 0xa9a052].map(C);

/** Độ "lộ đá" theo toạ độ riêng của mảng (s ngang, t dọc, -1..1); > 0 là đá trần. Mép lồi lõm, chân mảng loe ra từng vệt. */
const loMang = (s, t, sd) => 1 - (abs(s) ** 2.4 + abs(t) ** 2.6) + 1.2 * (fb(s * 1.6 + sd, t * 1.2 + sd * 0.37, 61) - 0.5) + (t < 0 ? 1.6 : 0.9) * (fb(s * 5 + sd, t * 1.1, 62) - 0.5);
/** Mảng vách đo trên ảnh mẫu, "chiếu" lên sườn núi từ đúng chỗ đứng chụp `tu`: b hướng lệch khỏi đường, e độ cao (độ); w, h: nửa rộng, nửa cao (độ); ng: độ nghiêng của mảng. */
function doLo(mang, p, nx, nz) {
  let L = -1, k = null, tt = 0;
  for (const f of mang) { const dx = p[0] - f.tu[0], dy = p[1] - f.tu[1], dz = p[2] - f.tu[2], d = Math.hypot(dx, dz); if (nx * dx + nz * dz > -0.05 * d) continue;
    const e = Math.atan2(dy, d) / D, t = (e - f.e) / f.h; if (abs(t) > 1.6) continue; const s = (Math.atan2(dx, -dz) / D - f.b - (f.ng ?? 0) * (e - f.e)) / f.w; if (abs(s) > 1.6) continue;
    const l = loMang(s, t, f.sd); if (l > L) { L = l; k = f; tt = t; } }
  return [L, k, tt];
}
/** Màu đá vách: a mét theo chiều ngang, y mét theo chiều cao, t vị trí dọc trong mảng. */
function mauDa(o, a, y, t, xam, sd) {
  const q = fb(a / 10 + sd, y / 34, 65) * 0.6 + fb(a / 2.6 + sd, y / 22, 66) * 0.4; o.copy(MD.vang).lerp(MD.cam, ss(0.43, 0.6, q)).lerp(MD.kem, 0.85 * ss(0.55, 0.7, fb(a / 3.2 + sd * 2, y / 26, 70))).lerp(MD.nau, 0.6 * ss(0.56, 0.72, fb(a / 1.4 + sd, y / 12, 67)));
  o.lerp(MD.xam, max(xam * 0.9, 0.8 * ss(0.53, 0.66, fb(a / 4.4 + sd, y / 34, 71)))); // vệt nước đen chảy từ mép trên xuống, dài ngắn khác nhau
  const vet = max(ss(0.53, 0.62, fb(a / 2.9 + sd * 3, y / 70, 72)), 0.8 * ss(0.56, 0.64, fb(a / 1.1 + sd * 5, y / 50, 74))); o.lerp(MD.toi, 0.84 * vet * ss(-1.1, 0.5, t + 1.9 * (fb(a / 2 + sd, 3, 73) - 0.5) + 0.4 * xam));
}
/** Khóm cây bụi lởm chởm: túm lá to nhỏ chụm quanh một tâm, ngọn sáng gốc tối. */
export function khom(R, [x, y, z], [nx, nz], s, mau, day = 1) {
  const r = R.rand, n = Math.round((18 + 18 * r()) * day), sx = s * (0.75 + 0.6 * r()), sy = s * (0.6 + 0.55 * r()), sz = s * (0.75 + 0.6 * r()), c = new THREE.Color();
  for (let i = 0; i < n; i++) { const h = lerp(-0.5, 1, r()), a = r() * 2 * PI, k = (1 - h * h) ** 0.5, q = 0.45 + 0.62 * r(), dx = cos(a) * k, dz = sin(a) * k; if (dx * nx + dz * nz < -0.5) continue;
    c.copy(mau).multiplyScalar(lerp(0.42, 1.14, ss(-0.5, 0.8, h)) * (0.62 + 0.4 * q) * (0.86 + 0.28 * r())).lerp(VANG, 0.2 * ss(0.3, 1, h) * r()); R.dat([x + dx * sx * q + nx * 0.3 * s, y + 0.35 * s + h * sy * q, z + dz * sz * q + nz * 0.3 * s], [dx + 0.3 * nx, h * 0.8 + 0.45, dz + 0.3 * nz], s * (0.26 + 0.24 * r()), c); }
}

/** c: tâm [x, z]; huong: phía quay ra người xem (độ, 0 là +Z, 90 là +X); cung: phần vòng tròn được dựng; bui: [số khóm, cỡ]; cay: số cây nhô trên sống núi. */
export function karst(G, R, { c, y = 0, rx, rz = rx, h, seed, mu = 2.6, nhon = 0.46, gon = 0.34, song = 0.1, soSong = 3.4, chan = 0.32, huong = 0, cung = 0.55, nu = 130, nv = 72, khe = 0.66, co = 2, day = 1, xanh, bui = [0, 2], cay = 0, trong = null, nen = 0x27491f, toiDay = 0.5, mang = [], khoi = 7 }) {
  const X = xanh.map(C), g0 = huong * D, m = new THREE.Color(), NEN = C(nen), r = R.rand, RT = (rx + rz) / 2, phap = (th) => { const a = sin(th) / rx, b = cos(th) / rz, l = Math.hypot(a, b); return [a / l, b / l]; };
  const than0 = (th, v) => { const dx = sin(th), dz = cos(th), n1 = fb(dx * 1.5 + seed, dz * 1.5 + v * 1.1, seed) - 0.5, g = 1 - abs(2 * fb(dx * soSong + seed, dz * soSong + v * 0.6, seed + 3) - 1), n2 = fb(th * 8, v * 9, seed + 5) - 0.5; return [max(0, 1 - v ** mu) ** nhon * (1 + gon * n1 + song * 2 * (g - 0.6)) + 0.07 * n2 * (1 - 0.6 * v) + chan * max(0, 1 - v / 0.17) ** 1.8 + 0.01, g, n1]; };
  const day0 = (th, v) => { const [q, g, n1] = than0(th, v); return [c[0] + sin(th) * rx * q, y + h * (v + 0.16 * n1 * v * (1 - v)), c[1] + cos(th) * rz * q, g, q]; };
  const kheTai = (th, v) => (khe < 1 ? 3.4 * (fb((th * RT) / 9 + seed, (v * h) / 40, seed + 23) * 0.75 + 0.25 * fb((th * RT) / 3 + seed, (v * h) / 17, seed + 24) - khe) - 1.2 * (1 - ss(0.07, 0.2, v)) - 1.2 * ss(0.88, 0.98, v) : -1), lo = (th, v, p) => [doLo(mang, p, ...phap(th))[0], kheTai(th, v)];
  const goc = (u) => g0 + (u - 0.5) * 2 * PI * cung; let dem = 0;
  nu = Math.round(nu * 0.32); nv = Math.round(nv * 0.3); const M = luoi(nu, nv, (u, v) => { const th = goc(u), p = day0(th, v * 0.998), k = kheTai(th, v); const l = 0.035 * RT * ss(0, 0.3, k) + (mang.length ? 3.6 * ss(-0.05, 0.2, doLo(mang, p, ...phap(th))[0]) : 0); p[0] -= sin(th) * l; p[2] -= cos(th) * l; return p; }, (o, px, py, pz, nx, ny, nz, i) => {
    const th = vong(Math.atan2((px - c[0]) / rx, (pz - c[1]) / rz) - g0) + g0, v = kep((py - y) / h), k = kheTai(th, v), le = 0.86 + 0.28 * ((i * 0.618) % 1);
    if (k > -0.04) { mauDa(o, th * RT, py, 1, 0.92, seed); o.multiplyScalar(0.94 * le); } else o.copy(NEN).lerp(X[1], 0.75 * ss(0.35, 0.7, fb(px * 0.16, pz * 0.16 + py * 0.13, seed + 6))).multiplyScalar(le);
  }); M.castShadow = M.receiveShadow = true; M.name = `nui${seed}`; G.add(M);
  // --- mảng vách: lưới riêng, mắt lưới lệch để mặt đá vỡ thành từng phiến
  const HOP = [];
  for (const f of mang) { let a0 = 9, a1 = -9, v0 = 1, v1 = 0, so = 0; for (let i = 0; i <= 200; i++) for (let j = 1; j < 90; j++) { const th = goc(i / 200), v = j / 90; if (doLo([f], day0(th, v), ...phap(th))[0] < -0.35) continue; so++; a0 = min(a0, th); a1 = max(a1, th); v0 = min(v0, v); v1 = max(v1, v); } if (so < 5) continue;
    HOP.push([f, a0, a1, v0, v1]); const nx = Math.round(kep(((a1 - a0) * RT) / 3.6, 5, 40)), ny = Math.round(kep(((v1 - v0) * h) / 8, 4, 20)), CAO = (th, v) => { const p = day0(th, v), [L] = doLo([f], p, ...phap(th)), a = th * RT, yy = p[1]; return [p, L, L <= 0 ? -4.5 * ss(0, 0.4, -L) : 0.5 + 4.6 * (fb(a / 8.5 + f.sd, yy / 60, 63) - 0.5) + 1.5 * (fb(a / 3.6 + f.sd, yy / 24, 64) - 0.5) + 2.0 * (fb(a / 9, yy / 7.5 + f.sd, 68) - 0.5) + 0.8 * ss(0, 0.5, L)]; };
    const V = luoi(nx, ny, (u, w, i, j) => { const bam = (p, q) => { const s = sin(p * 127.1 + q * 311.7 + f.sd) * 43758.5453; return s - Math.floor(s) - 0.5; }, jx = (0.78 / nx) * bam(i, j), jy = (i % 2 ? 0.5 / ny : 0) + (0.8 / ny) * bam(j + 7, i), th = lerp(a0, a1, u + jx), [p, , d] = CAO(th, kep(lerp(v0, v1, w + jy), 0.004, 0.99)); return [p[0] + sin(th) * d, p[1], p[2] + cos(th) * d]; }, (o, px, py, pz, nx_, ny_, nz_, i) => {
      const th = vong(Math.atan2((px - c[0]) / rx, (pz - c[1]) / rz) - g0) + g0, [L, , t] = doLo([f], [px, py, pz], ...phap(th)); mauDa(o, th * RT, py, t, f.xam ?? 0, f.sd); o.lerp(MD.reu, 0.8 * ss(0.16, -0.05, L)).multiplyScalar((0.9 + 0.2 * ((i * 0.618) % 1)) * lerp(0.72, 1, ss(0.02, 0.3, L)));
    }); V.castShadow = V.receiveShadow = true; V.name = `vach${seed}-${mang.indexOf(f)}`; G.add(V); }
  // --- cây phủ núi: từng khối tròn mập, ít màu, xếp chồng như súp lơ
  const S0 = khoi, N = Math.round((2.6 * 2 * PI * cung * RT * h * 0.8) / (S0 * S0));
  for (let i = 0; i < N; i++) { const th = goc(r()), v = 0.99 * r() ** 0.92; if (r() > 0.3 + 0.9 * max(0, 1 - v ** mu) ** nhon) continue; const p = day0(th, v); if (trong?.(p[0], p[1], p[2])) continue; const [L] = doLo(mang, p, ...phap(th)); if (L > -0.62) continue;
    const s = S0 * (0.62 + 0.62 * r()), k = kep(0.1 + 0.75 * fb(p[0] * 0.03 + p[2] * 0.02, p[1] * 0.03, seed + 9) + 0.3 * v + 0.25 * (r() - 0.5)); m.copy(X[min(X.length - 1, Math.floor(k * X.length))]).multiplyScalar(lerp(0.78, 1.08, ss(0.2, 0.8, p[3])) * (0.94 + 0.12 * r())); R.loi.push([p[0] - sin(th) * 0.3 * s, p[1] + 0.1 * s, p[2] - cos(th) * 0.3 * s, s, s * 0.86, s, m.r, m.g, m.b]); dem++; }
  return { diem: day0, so: dem, ben: (px, py, pz, k = 0.94) => { const v = (py - y) / h; if (v >= 1) return false; const th = Math.atan2((px - c[0]) / rx, (pz - c[1]) / rz); return Math.hypot((px - c[0]) / rx, (pz - c[1]) / rz) < k * than0(th, max(0, v))[0]; } };
}

/** Dãy núi xa: sống núi vẽ theo các mốc [hướng, độ cao] đo trên ảnh mẫu (nhìn từ gốc toạ độ), sườn xoè về phía người xem thành từng khối tháp. bang: vệt đá trắng { b, e, w, h } (độ). */
export function dayNui(G, R, { dinh, gan = 600, xa = 900, y0 = 0, seed, xanh, nen, co = 8, day = 1, bang = [], tu = [0, 0], buoc = 0.9 }) {
  const X = xanh.map(C), NEN = C(nen), m = new THREE.Color(), r = R.rand, b0 = dinh[0][0], b1 = dinh.at(-1)[0], sd = seed * 7.3;
  const do_ = (b) => { let i = 0; while (i < dinh.length - 2 && b > dinh[i + 1][0]) i++; const P = (k) => dinh[max(0, min(dinh.length - 1, k))], [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)], t = kep((b - p1[0]) / (p2[0] - p1[0])), q = (a, b_, c, d) => 0.5 * (2 * b_ + (c - a) * t + (2 * a - 5 * b_ + 4 * c - d) * t * t + (3 * b_ - a - 3 * c + d) * t ** 3); return q(p0[1], p1[1], p2[1], p3[1]) + 0.9 * (fb(b * 0.75 + sd, 2, seed) - 0.5) + 0.5 * (fb(b * 2.2 + sd, 5, seed + 1) - 0.5); };
  const diem = (b, v) => { const H = Math.tan(do_(b) * D) * xa, g = 1 - abs(2 * fb(b / 3.4 + sd, v * 0.7, seed + 2) - 1), n = fb(b / 1.3 + sd, v * 2.4, seed + 3) - 0.5, d = xa - (xa - gan) * (1 - v) ** 1.9 * (0.55 + 0.75 * g) - 46 * n * (1 - v * 0.7) - 60 * (g - 0.5) * sin(PI * min(1, v * 1.1)); return [tu[0] + d * sin(b * D), y0 + (H - y0) * v, tu[1] - d * cos(b * D), g, d]; };
  const doBang = (b, p) => { let L = -1; const e = Math.atan2(p[1], p[4] ?? Math.hypot(p[0] - tu[0], p[2] - tu[1])) / D; for (const [i, f] of bang.entries()) { const s = (b - f.b) / f.w, t = (e - f.e) / f.h; if (abs(s) < 1.6 && abs(t) < 1.6) L = max(L, loMang(s, t, sd + i * 9.1)); } return L; };
  const nu = Math.round((b1 - b0) / buoc), nv = 14, M = luoi(nu, nv, (u, v, i, j) => { const b = lerp(b0, b1, u) + (i && i < nu ? 0.5 * buoc * (fb(i * 1.7, j * 1.3, 83) - 0.5) : 0); const p = diem(b, v), L = doBang(b, p); if (L > 0) { const q = diem(b, 0.55)[4], k = 0.4 * ss(0, 0.4, L), d = lerp(p[4], q + 26 * (fb(b * 1.5 + sd, v * 1.2, 86) - 0.5), k); return [tu[0] + d * sin(b * D), p[1], tu[1] - d * cos(b * D)]; } return p.slice(0, 3); }, (o, px, py, pz, nx, ny, nz, i) => { const b = Math.atan2(px - tu[0], -(pz - tu[1])) / D, le = 0.88 + 0.24 * ((i * 0.618) % 1); if (doBang(b, [px, py, pz]) > 0) o.copy(MD.kem).lerp(MD.xam, 0.8 * ss(0.4, 0.62, fb(b * 3.2 + sd, py / 50, 84))).lerp(MD.toi, 0.5 * ss(0.53, 0.66, fb(b * 4.4 + sd, py / 70, 85))).lerp(X[1], 0.5 * ss(0.14, 0, doBang(b, [px, py, pz]))).multiplyScalar(lerp(1, le, 0.4)); else o.copy(X[0]).multiplyScalar(0.8 * le); }); M.receiveShadow = false; G.add(M);
  const N = Math.round(((b1 - b0) * D * ((gan + xa) / 2) * 260 * 2.4) / (24 * 24));
  for (let i = 0; i < N; i++) { const b = lerp(b0, b1, r()), v = 0.98 * r() ** 0.8, p = diem(b, v); if (doBang(b, p) > -0.35) continue; const s = 24 * (0.6 + 0.6 * r()); m.copy(X[min(X.length - 1, Math.floor(kep(0.1 + 0.8 * fb(b * 0.4 + sd, p[1] / 90, seed + 9) + 0.2 * v) * X.length))]).multiplyScalar(lerp(0.75, 1.05, ss(0.25, 0.85, p[3]))); R.loi.push([p[0], p[1] - 0.2 * s, p[2], s, s * 0.85, s, m.r, m.g, m.b]); }
  return { diem };
}
