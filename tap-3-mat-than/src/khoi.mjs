/** Đồ nghề dựng hình low-poly: vòng điểm nối thành khối, cạnh gãy mềm, ống tay chân liền khớp. */
export const { sin, cos, PI, abs, min, max, sign } = Math;
export const kep = (x, a = 0, b = 1) => min(b, max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Số lẻ cố định theo thứ tự, để mặt đá/vải không đều mà lần nào vẽ cũng giống nhau. */
export const bam = (i, j = 0) => { const s = sin(i * 127.1 + j * 311.7 + 1.7) * 43758.5453; return s - Math.floor(s); };
export const mu = (v, p) => sign(v) * abs(v) ** p;
export const cong = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const tru = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const cham = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cheo = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dai = (a) => Math.hypot(a[0], a[1], a[2]);
export const dv = (a) => { const l = dai(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Tra bảng [y, a, b, ...] theo y, nội suy thẳng giữa hai hàng. */
export function tra(bang, y) {
  if (y <= bang[0][0]) return bang[0];
  for (let i = 1; i < bang.length; i++) if (y <= bang[i][0]) { const p = bang[i - 1], q = bang[i], k = (y - p[0]) / (q[0] - p[0]); return p.map((v, n) => lerp(v, q[n], k)); }
  return bang[bang.length - 1];
}
/** Đường cong mượt qua các hàng số (Catmull-Rom); u = 0..1. */
export function muot(ds, u) {
  const n = ds.length - 1, x = kep(u) * n, i = min(n - 1, Math.floor(x)), t = x - i, g = (j) => ds[kep(j, 0, n)];
  const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
}

/** Nối các vòng điểm thành lưới. kin: vòng khép kín; dau, cuoi: bịt đầu. */
export function luoi(vong, { kin = true, dau = false, cuoi = false } = {}) {
  const n = vong[0].length, V = [], I = [], m = kin ? n : n - 1;
  for (const v of vong) for (const p of v) V.push(p[0], p[1], p[2]);
  for (let i = 0; i < vong.length - 1; i++) for (let j = 0; j < m; j++) { const a = i * n + j, d = i * n + ((j + 1) % n), b = a + n, c = d + n; I.push(a, d, b, d, c, b); }
  const bit = (i, nguoc) => {
    const id = V.length / 3, t = vong[i].reduce((s, p) => cong(s, p, 1 / n), [0, 0, 0]); V.push(...t);
    for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + ((j + 1) % n); if (nguoc) I.push(id, b, a); else I.push(id, a, b); }
  };
  if (dau) bit(0, true);
  if (cuoi) bit(vong.length - 1, false);
  return { V: new Float32Array(V), I };
}
/** Quay các mặt của một khối lồi ra ngoài. */
export function raNgoai(L) {
  const { V, I } = L, n = V.length / 3, C = [0, 0, 0], p = (i) => [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) C[k] += V[i * 3 + k] / n;
  let s = 0;
  for (let i = 0; i < I.length; i += 3) { const a = p(I[i]); s += cham(cheo(tru(p(I[i + 1]), a), tru(p(I[i + 2]), a)), tru(a, C)); }
  if (s < 0) for (let i = 0; i < I.length; i += 3) [I[i + 1], I[i + 2]] = [I[i + 2], I[i + 1]];
  return L;
}
/** Lưới → hình; k = 0 trơn, 1 gãy cạnh hẳn. Sửa V rồi gọi userData.lam() để cập nhật. */
export function hinh(THREE, { V, I }, k = 0.7, UV = null) {
  const n = I.length, P = new Float32Array(n * 3), N = new Float32Array(n * 3), F = new Float32Array(n), M = new Float32Array(V.length), g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(N, 3));
  if (UV) { const U = new Float32Array(n * 2); for (let i = 0; i < n; i++) { U[i * 2] = UV[I[i] * 2]; U[i * 2 + 1] = UV[I[i] * 2 + 1]; } g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); }
  g.userData.lam = () => {
    M.fill(0);
    for (let i = 0; i < n; i += 3) {
      const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
      const ux = V[b] - V[a], uy = V[b + 1] - V[a + 1], uz = V[b + 2] - V[a + 2], vx = V[c] - V[a], vy = V[c + 1] - V[a + 1], vz = V[c + 2] - V[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      F[i] = x; F[i + 1] = y; F[i + 2] = z;
      for (const q of [a, b, c]) { M[q] += x; M[q + 1] += y; M[q + 2] += z; }
    }
    for (let i = 0; i < M.length; i += 3) { const l = Math.hypot(M[i], M[i + 1], M[i + 2]) || 1; M[i] /= l; M[i + 1] /= l; M[i + 2] /= l; }
    for (let i = 0; i < n; i++) {
      const t = i - (i % 3), l = Math.hypot(F[t], F[t + 1], F[t + 2]) || 1, q = I[i] * 3, o = i * 3;
      const x = lerp(M[q], F[t] / l, k), y = lerp(M[q + 1], F[t + 1] / l, k), z = lerp(M[q + 2], F[t + 2] / l, k), h = Math.hypot(x, y, z) || 1;
      P[o] = V[q]; P[o + 1] = V[q + 1]; P[o + 2] = V[q + 2]; N[o] = x / h; N[o + 1] = y / h; N[o + 2] = z / h;
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  };
  g.userData.lam();
  g.computeBoundingSphere();
  return g;
}
export function them(THREE, cha, L, mat, k = 0.7, UV = null) {
  const m = new THREE.Mesh(L.isBufferGeometry ? L : hinh(THREE, L, k, UV), mat);
  m.castShadow = m.receiveShadow = true;
  cha.add(m);
  return m;
}
/** Vòng bầu dục vuông vức nằm ngang ở độ cao y. */
export const bauDuc = (y, cx, rx, rz, p, n, lech = 0) => Array.from({ length: n }, (_, j) => { const a = ((j + lech) / n) * PI * 2; return [cx + mu(cos(a), p) * rx, y, mu(sin(a), p) * rz]; });
/** Khối có nhiều mặt cắt ngang [y, cx, rx, rz]. */
export const khoiNgang = (cat, p, n, lech = 0, o = { dau: true, cuoi: true }) => raNgoai(luoi(cat.map(([y, cx, rx, rz]) => bauDuc(y, cx, rx, rz, p, n, lech)), o));
/** Dải bẹt chạy theo các điểm; ngoai(i) là hướng mặt ngoài. Mặt cắt hình chữ nhật rộng 2w, dày h. */
export function dai3(diem, ngoai, w, h) {
  const vong = diem.map((p, i) => {
    const T = dv(tru(diem[min(diem.length - 1, i + 1)], diem[max(0, i - 1)])), B = dv(cheo(T, ngoai(i))), N = cheo(B, T), ww = typeof w === 'function' ? w(i / (diem.length - 1)) : w;
    return [cong(cong(p, B, ww), N, h), cong(cong(p, B, -ww), N, h), cong(cong(p, B, -ww), N, -h * 0.2), cong(cong(p, B, ww), N, -h * 0.2)];
  });
  return raNgoai(luoi(vong, { dau: true, cuoi: true }));
}

/**
 * Ống tay chân liền khớp: moc là các vòng [s, bán kính trước-sau, bán kính ngang, lệch ra trước];
 * s = 0 gốc, 1 khớp giữa, 2 đầu kia. Chỗ khớp uốn cong mềm, không lộ quả bóng.
 */
export function taoOng(THREE, cha, mat, moc, { n = 8, k = 0.7, dau = true, cuoi = true, bo = 0.3, xoay = 0 } = {}) {
  const L = luoi(moc.map(() => Array.from({ length: n }, () => [0, 0, 0])), { dau, cuoi }), g = hinh(THREE, L, k), m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  m.frustumCulled = false;
  cha.add(m);
  const { V } = L, tam = moc.length * n;
  m.userData.dat = (A, E, B, uon) => {
    const d1 = tru(E, A), d2 = tru(B, E), t1 = dv(d1), t2 = dv(d2), N = dv(cheo(tru(B, A), uon)), P0 = cong(E, d1, -bo), P2 = cong(E, d2, bo);
    moc.forEach(([s, rx, rz = rx, lx = 0], i) => {
      let p, t;
      if (s <= 1 - bo) { p = cong(A, d1, s); t = t1; } else if (s >= 1 + bo) { p = cong(E, d2, s - 1); t = t2; } else {
        const u = (s - 1 + bo) / (2 * bo), w = 1 - u;
        p = [0, 1, 2].map((q) => P0[q] * w * w + E[q] * 2 * u * w + P2[q] * u * u);
        t = dv(cong(tru(E, P0).map((v) => v * w), tru(P2, E), u));
      }
      const F = cheo(N, t);
      p = cong(p, F, lx);
      for (let j = 0; j < n; j++) { const a = ((j + xoay) / n) * PI * 2, q = cong(cong(p, F, cos(a) * rx), N, sin(a) * rz), o = (i * n + j) * 3; V[o] = q[0]; V[o + 1] = q[1]; V[o + 2] = q[2]; }
      const bit = dau && i === 0 ? tam : cuoi && i === moc.length - 1 ? tam + (dau ? 1 : 0) : -1;
      if (bit >= 0) V.set(p, bit * 3);
    });
    g.userData.lam();
  };
  return m;
}
