/**
 * Làm mượt nhân vật dựng bằng khoi.mjs mà không đổi tệp gốc: chia mỗi tam giác thành n² mảnh rồi uốn cong theo pháp tuyến (Phong tessellation).
 * lamMuot(THREE, goc) gọi sau khi nhân vật đã vào dáng một lần; trả về hàm cập nhật, gọi lại sau mỗi lần đổi dáng.
 */
export function lamMuot(THREE, goc, { n = 3, cong = 0.7, gocGay = 80 } = {}) {
  const COS = Math.cos((gocGay * Math.PI) / 180), SAC = Math.cos((115 * Math.PI) / 180);
  // các điểm chia trong một tam giác, và chỉ số mảnh
  const DIEM = [], id = {}, MANH = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { id[i + '_' + j] = DIEM.length; DIEM.push([1 - (i + j) / n, i / n, j / n]); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { MANH.push(id[i + '_' + j], id[i + 1 + '_' + j], id[i + '_' + (j + 1)]); if (j < n - i - 1) MANH.push(id[i + 1 + '_' + j], id[i + 1 + '_' + (j + 1)], id[i + '_' + (j + 1)]); }
  const D = DIEM.length, bo = [], nhom = new Map();
  goc.traverse((o) => { const g = o.geometry; if (!o.isMesh || !g || g.index || !g.attributes.normal || g.type !== 'BufferGeometry') return; const k = g.userData.lam ? o : o.parent; if (!nhom.has(k)) nhom.set(k, []); nhom.get(k).push(o); }); // các mảnh tĩnh cùng cha (hai nửa đầu) được hàn chung để không lộ đường ghép
  for (const ms of nhom.values()) {
    const src = ms.map((m) => m.geometry), dau = []; let T = 0; for (const g of src) { dau.push(T); T += g.attributes.position.count; }
    const P = new Float32Array(T * 3), nap = () => src.forEach((g, i) => P.set(g.attributes.position.array, dau[i] * 3)); nap();
    const khoa = new Map(), dinh = new Int32Array(T); for (let i = 0; i < T; i++) { const k = `${Math.round(P[i * 3] * 2e5)},${Math.round(P[i * 3 + 1] * 2e5)},${Math.round(P[i * 3 + 2] * 2e5)}`; if (!khoa.has(k)) khoa.set(k, khoa.size); dinh[i] = khoa.get(k); }
    const nV = khoa.size, F = new Float32Array(T), ke = Array.from({ length: nV }, () => []); for (let i = 0; i < T; i++) ke[dinh[i]].push(i - (i % 3));
    const matF = () => { for (let i = 0; i < T; i += 3) { const a = i * 3, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2]; F[i] = uy * vz - uz * vy; F[i + 1] = uz * vx - ux * vz; F[i + 2] = ux * vy - uy * vx; } }; matF();
    // nhóm trơn cố định theo dáng đầu: mỗi góc chỉ cộng các mặt lệch nhau dưới góc gãy; đỉnh quá sắc thì không phồng
    const cosF = (a, b) => { const l = Math.hypot(F[a], F[a + 1], F[a + 2]) * Math.hypot(F[b], F[b + 1], F[b + 2]); return l < 1e-14 ? 1 : (F[a] * F[b] + F[a + 1] * F[b + 1] + F[a + 2] * F[b + 2]) / l; };
    const gop = Array.from({ length: T }, (_, i) => ke[dinh[i]].filter((f) => cosF(i - (i % 3), f) > COS)), phong = new Float32Array(nV).fill(cong); ke.forEach((ds, v) => { for (let i = 0; i < ds.length; i++) for (let j = i + 1; j < ds.length; j++) if (cosF(ds[i], ds[j]) < SAC) phong[v] = 0; });
    const NG = new Float32Array(T * 3), NV = new Float32Array(nV * 3), ra = src.map((g) => { const c = g.attributes.position.count, s = (c / 3) * D, h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(new Float32Array(s * 3), 3)); h.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(s * 3), 3)); const I = new Uint32Array((c / 3) * MANH.length); for (let f = 0, q = 0; f < c / 3; f++) for (const m of MANH) I[q++] = f * D + m; h.setIndex(new THREE.BufferAttribute(I, 1)); const u = g.attributes.uv; if (u) { const U = new Float32Array(s * 2); for (let f = 0; f < c / 3; f++) DIEM.forEach((b, d) => { for (let e = 0; e < 2; e++) U[(f * D + d) * 2 + e] = b[0] * u.array[f * 6 + e] + b[1] * u.array[f * 6 + 2 + e] + b[2] * u.array[f * 6 + 4 + e]; }); h.setAttribute('uv', new THREE.BufferAttribute(U, 2)); } h.userData = g.userData; return h; });
    const chuan = (A, i) => { const l = Math.hypot(A[i], A[i + 1], A[i + 2]) || 1; A[i] /= l; A[i + 1] /= l; A[i + 2] /= l; };
    const tinh = () => {
      nap(); matF(); NV.fill(0); for (let i = 0; i < T; i++) { const f = i - (i % 3), v = dinh[i] * 3; NV[v] += F[f]; NV[v + 1] += F[f + 1]; NV[v + 2] += F[f + 2]; let x = 0, y = 0, z = 0; for (const q of gop[i]) { x += F[q]; y += F[q + 1]; z += F[q + 2]; } NG[i * 3] = x; NG[i * 3 + 1] = y; NG[i * 3 + 2] = z; chuan(NG, i * 3); } for (let v = 0; v < nV * 3; v += 3) chuan(NV, v);
      src.forEach((g, s) => {
        const p = ra[s].attributes.position.array, m = ra[s].attributes.normal.array, c = g.attributes.position.count; let o = 0;
        for (let f = 0; f < c; f += 3) { const a = (dau[s] + f) * 3; for (const b of DIEM) {
          let x = 0, y = 0, z = 0, nx = 0, ny = 0, nz = 0; for (let e = 0; e < 3; e++) { const q = a + e * 3; x += b[e] * P[q]; y += b[e] * P[q + 1]; z += b[e] * P[q + 2]; nx += b[e] * NG[q]; ny += b[e] * NG[q + 1]; nz += b[e] * NG[q + 2]; }
          let dx = 0, dy = 0, dz = 0; for (let e = 0; e < 3; e++) { if (!b[e]) continue; const q = a + e * 3, v = dinh[dau[s] + f + e], k = phong[v] * b[e] * ((x - P[q]) * NV[v * 3] + (y - P[q + 1]) * NV[v * 3 + 1] + (z - P[q + 2]) * NV[v * 3 + 2]); dx -= k * NV[v * 3]; dy -= k * NV[v * 3 + 1]; dz -= k * NV[v * 3 + 2]; }
          const l = Math.hypot(nx, ny, nz) || 1; p[o] = x + dx; p[o + 1] = y + dy; p[o + 2] = z + dz; m[o] = nx / l; m[o + 1] = ny / l; m[o + 2] = nz / l; o += 3;
        } }
        ra[s].attributes.position.needsUpdate = ra[s].attributes.normal.needsUpdate = true;
      });
    };
    tinh(); ms.forEach((m, i) => { m.geometry = ra[i]; m.frustumCulled = false; }); bo.push({ src, tinh, ver: src.map((g) => g.attributes.position.version) });
  }
  return () => { for (const b of bo) { if (b.src.every((g, i) => g.attributes.position.version === b.ver[i])) continue; b.ver = b.src.map((g) => g.attributes.position.version); b.tinh(); } };
}
