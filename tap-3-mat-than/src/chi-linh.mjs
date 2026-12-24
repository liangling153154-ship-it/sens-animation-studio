/**
 * Chị Linh, lễ tân Sen's Homestay. Cùng kiểu dựng với Nam: đầu to, mắt lồi có mí, tay có ngón, chân tay liền khớp.
 * Tóc đen búi cao, mái bay ôm mặt, môi đỏ, dây chuyền mảnh; mặc đồ thường ngày: áo hồng nhạt thêu hoa sen, quần jean sáng, giày thể thao trắng.
 * Hệ toạ độ trong: +X trước, +Y lên, +Z phải. Lớp bọc ngoài: +Z trước, -X phải (như Nam).
 */
import { khop2, banChan } from './nhan-vat.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam, mu, cong, tru, cham, cheo, dv, tra, muot, luoi, raNgoai, hinh, them, bauDuc, khoiNgang, dai3, taoOng } from './khoi.mjs';
import { taoMatLinh, BIEU_LINH, VUNG } from './mat-linh.mjs';

const CO_DAU = 1.22, P_DAU = 0.86, Y_DAU = 0.181, CAO = 0.94;
// Đầu trần: [y, mép trước, mép sau, nửa ngang]; cằm thon
const DAU = [
  [-0.156, 0.084, 0.04, 0.017], [-0.149, 0.1, 0.008, 0.037], [-0.13, 0.109, -0.032, 0.059], [-0.105, 0.1125, -0.062, 0.079], [-0.072, 0.1145, -0.088, 0.0975], [-0.035, 0.1155, -0.107, 0.11],
  [0.012, 0.117, -0.12, 0.1175], [0.058, 0.1155, -0.126, 0.1175], [0.098, 0.105, -0.119, 0.107], [0.13, 0.076, -0.092, 0.079], [0.148, 0.032, -0.048, 0.038],
];
const huong = (td, fd) => { const t = (td * PI) / 180, f = (fd * PI) / 180; return [cos(f) * cos(t), sin(f), cos(f) * sin(t)]; };
const cungCau = (a, b, k) => { const g = Math.acos(kep(cham(a, b), -1, 1)), s = sin(g); return s < 1e-6 ? a : a.map((v, i) => (v * sin((1 - k) * g) + b[i] * sin(k * g)) / s); };
function tia(d) { // bán kính đầu theo hướng d
  let a = 0, b = 0.3;
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2, x = d[0] * m, y = d[1] * m, z = d[2] * m;
    let trong = false;
    if (y > DAU[0][0] && y < DAU[DAU.length - 1][0]) { const [, f, r, w] = tra(DAU, y), c = (f + r) / 2; trong = (abs(x - c) / ((f - r) / 2)) ** (2 / P_DAU) + (abs(z) / w) ** (2 / P_DAU) < 1; }
    if (trong) a = m; else b = m;
  }
  return a;
}
const doiXung = (ds) => [...ds, ...ds.slice(1, -1).reverse().map(([t, ...r]) => [-t, ...r])];
const VIEN_TOC = doiXung([[0, 45], [12, 44], [25, 39], [38, 32], [50, 21], [60, 10], [69, 0], [77, -5], [84, 2], [92, 11], [101, 8], [111, -8], [123, -24], [137, -33], [152, -38], [166, -41], [180, -42]]);

// Thân: [y, tâm x, bán kính trước-sau, bán kính ngang]
const THAN = [
  [-0.135, 0, 0.12, 0.158], [-0.131, 0, 0.124, 0.162], [-0.08, 0, 0.118, 0.155], [-0.03, 0, 0.107, 0.139], [0.02, 0, 0.097, 0.124], [0.075, 0.001, 0.0925, 0.116], [0.13, 0.004, 0.0935, 0.117], [0.2, 0.008, 0.1, 0.126], [0.265, 0.013, 0.109, 0.137],
  [0.33, 0.009, 0.102, 0.143], [0.385, 0.004, 0.089, 0.14], [0.42, 0.001, 0.077, 0.118], [0.45, 0, 0.061, 0.079], [0.47, 0.0005, 0.05, 0.057], [0.488, 0.001, 0.0405, 0.043],
];
const P_AO = 0.9;
const diem = (a, y, off = 0) => { const [, cx, rx, rz] = tra(THAN, y); return [cx + mu(cos(a), P_AO) * (rx + off), y, mu(sin(a), P_AO) * (rz + off)]; };
const CT = 0.27, CG = 0.238, LONG = 0.054, DUI = 0.4, CANG = 0.39, VAI = [0.002, 0.385, 0.142], HONG = [0, -0.024, 0.076], CO_TAY = 1.1;
// Ngón tay: gập gốc, gập đầu; x: độ xoè; cai: hướng hai đốt ngón cái
const KIEU = {
  tha: { g: [0.26, 0.36], x: 0.015, cai: [[0.84, -0.25, -0.48], [0.93, -0.3, -0.2]] },
  nam: { g: [1.35, 1.52], x: 0, cai: [[0.62, -0.62, -0.48], [0.42, -0.5, 0.76]] },
  xoe: { g: [0.05, 0.08], x: 0.12, cai: [[0.6, -0.06, -0.8], [0.72, -0.06, -0.69]] },
  moi: { g: [0.1, 0.16], x: 0.03, cai: [[0.72, 0.06, -0.69], [0.86, 0.06, -0.5]] },
  cam: { g: [0.62, 0.78], x: 0.02, cai: [[0.74, -0.52, -0.42], [0.9, -0.34, -0.26]] },
};

export function taoChiLinh(THREE) {
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o }), D = { side: THREE.DoubleSide };
  const DA = '#f8cfb8';
  const mat = {
    da: M(DA, { roughness: 0.7 }), daToi: M(0xd99a7c, { roughness: 0.8 }), mi: M(0xe6ab90, { roughness: 0.75, ...D }), toc: M(0x201819, { roughness: 0.55 }), toc2: M(0x2d2222, { roughness: 0.52 }), may: M(0x4a342d),
    ao: M(0xf0b3ae, D), aoVien: M(0xe39c98, D), theu: M(0xfff6ee), quan: M(0x86a8cf), gau: M(0xb9cfe6, D), giay: M(0xf8f6f0, { roughness: 0.55, ...D }), de: M(0xe9e3d6), nhan: M(0xf0b3ae), day: M(0xffffff),
    vang: M(0xd9a441, { roughness: 0.32, metalness: 0.45 }), ngoc: M(0xfaf5ea, { roughness: 0.25 }), dtMay: M(0x20242b, { roughness: 0.35 }), manHinh: new THREE.MeshBasicMaterial({ color: 0xa9dcf0 }),
  };
  const T = (cha, L, m, k) => them(THREE, cha, L, m, k);
  const nhom = (cha, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); cha.add(g); return g; };
  const group = new THREE.Group(); group.name = 'ChiLinh'; group.rotation.order = 'YXZ';
  const inner = nhom(group), than = nhom(inner); inner.rotation.y = -PI / 2; inner.scale.setScalar(CAO);
  const pelvisGroup = nhom(than), torsoPivot = nhom(pelvisGroup, [0, 0.032, 0]), headPivot = nhom(torsoPivot, [0.01, 0.537, 0]), dau = nhom(headPivot, [0.012, Y_DAU, 0]);
  dau.scale.setScalar(CO_DAU);
  const cau = (cha, r, m, p, s = [1, 1, 1], n = 16) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, n, Math.round(n * 0.7)), m); o.position.set(...p); o.scale.set(...s); o.castShadow = o.receiveShadow = true; cha.add(o); return o; };

  // ==================== ĐẦU ====================
  const matVe = taoMatLinh(THREE, DA), daMat = M(0xffffff, { roughness: 0.7, map: matVe.tex });
  {
    const g = hinh(THREE, raNgoai(luoi(DAU.map(([y, f, b, w]) => bauDuc(y, (f + b) / 2, (f - b) / 2, w, P_DAU, 18, 0.5)), { dau: true, cuoi: true })), 0.22);
    const P = g.attributes.position.array, N = g.attributes.normal.array, nua = [[], []];
    for (let i = 0; i < P.length; i += 9) nua[(P[i] + P[i + 3] + P[i + 6]) / 3 > 0.03 ? 0 : 1].push(i);
    nua.forEach((ds, k) => {
      const h = new THREE.BufferGeometry(), p = new Float32Array(ds.length * 9), n = new Float32Array(ds.length * 9), u = new Float32Array(ds.length * 6);
      ds.forEach((i, q) => { for (let e = 0; e < 9; e++) { p[q * 9 + e] = P[i + e]; n[q * 9 + e] = N[i + e]; } for (let e = 0; e < 3; e++) { u[q * 6 + e * 2] = (VUNG.x - P[i + e * 3 + 2]) / (VUNG.x * 2); u[q * 6 + e * 2 + 1] = (P[i + e * 3 + 1] - VUNG.y0) / (VUNG.y1 - VUNG.y0); } });
      h.setAttribute('position', new THREE.BufferAttribute(p, 3)); h.setAttribute('normal', new THREE.BufferAttribute(n, 3)); h.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      T(dau, h, k ? mat.da : daMat);
    });
    cau(dau, 0.012, M(0xf2bd9f, { roughness: 0.65 }), [0.1165, -0.0545, 0], [0.95, 0.76, 1.1]); // mũi nhỏ
    for (const s of [-1, 1]) {
      const v = [[0.012, 0.02], [-0.004, 0.031], [-0.022, 0.025], [-0.028, 0.006], [-0.018, -0.016], [-0.004, -0.031], [0.009, -0.024]];
      const vong = (k, z, d) => v.map(([x, y]) => [-0.012 + x * k * 0.92, -0.02 + y * k * 0.92, s * (0.111 + z - x * d)]);
      T(dau, raNgoai(luoi([vong(0.9, 0, 0), vong(1, 0.013, 0.42), vong(0.7, 0.0145, 0.42)], { cuoi: true })), mat.da, 0.4);
      T(dau, raNgoai(luoi([vong(0.62, 0.0152, 0.42), vong(0.3, 0.0155, 0.42)], { cuoi: true })), mat.daToi, 0.5);
      cau(dau, 0.0056, mat.ngoc, [-0.013, -0.052, s * 0.128], [1, 1, 1], 10); // bông tai ngọc trai
    }
  }
  // mắt lồi nhẹ, mí có viền và đuôi mi hất lên
  const miDuoi = M(DA, { roughness: 0.7, ...D }), R = 0.034, trang = M(0xfdfcf8, { roughness: 0.22 }), nau = M(0x4a2918, { roughness: 0.25 }), den = M(0x130b0a, { roughness: 0.2 }), sang = new THREE.MeshBasicMaterial({ color: 0xffffff }), vien = M(0x21130f, { roughness: 0.8 });
  const chom = (r, goc, m) => new THREE.Mesh(new THREE.SphereGeometry(r, 26, 12, 0, PI * 2, 0, goc), m), nhoCon = new Map();
  const con = (k, goc, r) => { const id = `${k}_${goc}`; if (!nhoCon.has(id)) nhoCon.set(id, new THREE.SphereGeometry(R * r, 26, 12, 0, PI * 2, 0, goc * k)); return nhoCon.get(id); };
  const doiMat = [-1, 1].map((s) => {
    const g = nhom(dau, [0.0885, -0.0145, s * 0.042]), nhin = nhom(g), tr = new THREE.Mesh(con(1, 0.7, 1.01), nau), dg = new THREE.Mesh(con(1, 0.43, 1.02), den), h1 = chom(R * 1.032, 0.17, sang), h2 = chom(R * 1.032, 0.08, sang);
    cau(g, R, trang, [0, 0, 0], [1, 1, 1], 26).castShadow = false;
    tr.rotation.z = dg.rotation.z = -PI / 2;
    const len = new THREE.Vector3(0, 1, 0);
    h1.quaternion.setFromUnitVectors(len, new THREE.Vector3(...dv([1, 0.27, 0.24]))); h2.quaternion.setFromUnitVectors(len, new THREE.Vector3(...dv([1, -0.26, -0.2]))); nhin.add(tr, dg, h1, h2);
    const tren = nhom(g), duoi = nhom(g);
    for (const [n, k] of [[tren, 1], [duoi, -1]]) {
      const v = chom(R * 1.07, PI / 2, k > 0 ? mat.mi : miDuoi); v.scale.y = k; n.add(v);
      const bo = new THREE.Mesh(new THREE.TorusGeometry(R * 1.07, k > 0 ? 0.0027 : 0.0006, 6, 44), k > 0 ? vien : miDuoi); bo.rotation.x = PI / 2; n.add(bo);
    }
    for (const [a0, l, len2] of [[50, 0.006, 0.0036], [63, 0.0095, 0.006], [75, 0.0125, 0.0082]]) { // mi cong ở đuôi mắt
      const a = (a0 * PI) / 180, p = [cos(a) * R * 1.07, 0, s * sin(a) * R * 1.07], n = [cos(a), 0, s * sin(a)];
      T(tren, dai3([p, cong(cong(p, n, l * 0.6), [0, 1, 0], len2 * 0.35), cong(cong(p, n, l), [0, 1, 0], len2)], () => [0, 1, 0], (u) => lerp(0.0026, 0.0004, u), 0.0013), vien, 0.6);
    }
    // mày cong mảnh, đuôi nhọn
    const may = nhom(dau, [0.1175, 0.0345, s * 0.0435]), q = [[-0.02, 0.0004], [-0.009, 0.0022], [0.003, 0.0036], [0.014, 0.003], [0.024, -0.0012]].map(([z, y], i) => [-0.00055 * i * i, y, s * z]);
    T(may, dai3(q, () => [1, 0, 0], (u) => 0.0036 * min(1, 0.45 + u * 3.2) * lerp(1, 0.25, u * u), 0.0022), mat.may, 0.4);
    return { s, g, nhin, tr, dg, tren, duoi, may };
  });

  // ==================== TÓC ====================
  /** Lọn tóc bám theo đầu: các mốc [góc ngang, góc cao, độ nhô, nửa rộng]. */
  const lon = (m, moc, day = 0.45, n = 9) => {
    const H = moc.map(([t, f, l, w]) => [...huong(t, f), l, w]);
    const q = Array.from({ length: n + 1 }, (_, i) => { const [a, b, c, l, w] = muot(H, i / n), d = dv([a, b, c]); return { P: d.map((v) => v * (tia(d) + l)), d, w: max(0.0007, w) }; });
    return T(dau, raNgoai(luoi(q.map(({ P, d, w }, i) => { const t = dv(tru(q[min(n, i + 1)].P, q[max(0, i - 1)].P)), B = dv(cheo(t, d)), N = cheo(B, t), h = w * day; return [cong(P, B, w), cong(cong(P, N, h), B, w * 0.3), cong(cong(P, N, h), B, -w * 0.3), cong(P, B, -w), cong(P, N, -h * 0.7)]; }), { dau: true, cuoi: true })), m, 0.42);
  };
  {
    const cuc = huong(180, 58), nang = (d) => lerp(0.008, 0.019, ss(-0.1, 0.9, d[1]));
    T(dau, raNgoai(luoi([0, 0.08, 0.25, 0.45, 0.66, 0.86].map((s, i) => VIEN_TOC.map(([t, f], j) => { const d = cungCau(huong(t, f), cuc, s); return d.map((v) => v * (tia(d) + (i ? nang(d) + (bam(i, j) - 0.5) * 0.004 : 0.0015))); })), { cuoi: true })), mat.toc, 0.45);
    // các lọn chải ngược từ chân tóc lên búi
    const veBui = (t0, f0, w, m, n = 0.016) => { const a = huong(t0, f0), b = huong(180, 60), g = (k) => { const d = cungCau(a, b, k); return [(Math.atan2(d[2], d[0]) * 180) / PI, (Math.asin(d[1]) * 180) / PI]; }; lon(m, [[...g(0), 0.003, w * 0.7], [...g(0.12), n * 0.75, w], [...g(0.45), n + 0.005, w], [...g(0.8), n + 0.006, w * 0.8], [...g(0.97), n, w * 0.4]], 0.3, 7); };
    [[36, 33, 0.024], [54, 19, 0.022], [70, 3, 0.02], [90, 13, 0.022], [108, 0, 0.022], [126, -25, 0.024], [148, -36, 0.026], [171, -40, 0.026]].forEach(([t, f, w], i) => { for (const s of [-1, 1]) veBui(s * t, f, w, (i + (s > 0 ? 1 : 0)) % 2 ? mat.toc : mat.toc2); });
    // mái bay rẽ giữa, ôm hai bên má
    for (const s of [-1, 1]) {
      lon(mat.toc, [[s * 2, 66, 0.02, 0.008], [s * 17, 53, 0.031, 0.021], [s * 39, 36, 0.032, 0.025], [s * 56, 14, 0.027, 0.02], [s * 64, -10, 0.024, 0.0145], [s * 64, -31, 0.022, 0.0085], [s * 57, -47, 0.021, 0.0008]], 0.42, 14);
      lon(mat.toc2, [[s * 5, 70, 0.022, 0.008], [s * 32, 57, 0.031, 0.022], [s * 58, 36, 0.03, 0.023], [s * 73, 10, 0.022, 0.018], [s * 78, -14, 0.02, 0.012], [s * 78, -34, 0.024, 0.006], [s * 74, -45, 0.028, 0.0006]], 0.42, 14);
      lon(mat.toc, [[s * 1, 60, 0.02, 0.005], [s * 13, 47, 0.029, 0.01], [s * 31, 29, 0.03, 0.0095], [s * 46, 8, 0.027, 0.0065], [s * 53, -8, 0.025, 0.0035], [s * (s > 0 ? 53 : 50), s > 0 ? -22 : -15, 0.024, 0.0005]], 0.45, 12);
      lon(mat.toc2, [[s * 96, 10, 0.008, 0.006], [s * 99, -8, 0.009, 0.005], [s * 97, -28, 0.013, 0.003], [s * 92, -40, 0.017, 0.0004]], 0.45, 7); // tóc con trước tai
    }
    // búi cao hơi rối
    const C = [-0.082, 0.182, 0], bui = nhom(dau, C); bui.rotation.z = 0.42;
    T(bui, khoiNgang([[-0.045, 0, 0.034, 0.036], [-0.026, 0, 0.055, 0.058], [0, 0, 0.061, 0.065], [0.026, 0, 0.051, 0.054], [0.043, 0, 0.026, 0.028]], 1, 12), mat.toc, 0.6);
    [[0.0, 0.5, 0.3, 0.059, 0], [1.9, 0.62, -0.35, 0.056, 1], [3.7, -0.5, 0.42, 0.054, 0], [5.1, 0.15, 0.85, 0.046, 1]].forEach(([p, nx, nz, r, k]) => {
      const e = new THREE.Euler(nx, 0, nz), q = Array.from({ length: 17 }, (_, i) => { const a = p + (i / 16) * 5.3, v = new THREE.Vector3(cos(a) * r, sin(a * 1.5 + p) * 0.012 + 0.008, sin(a) * r * 1.05).applyEuler(e); return v.toArray(); });
      T(bui, dai3(q, (i) => dv(q[i]), (u) => 0.019 * max(0.06, sin(PI * kep(u * 0.94 + 0.03)) ** 0.5), 0.012), k ? mat.toc2 : mat.toc, 0.6);
    });
    for (const [a, h, l, x] of [[0.7, 0.024, 0.034, -0.5], [2.4, 0.03, 0.032, -0.7], [4.0, 0.022, 0.036, -0.45], [5.4, -0.004, 0.03, -0.9]]) { // đuôi tóc xổ ra
      const d = [cos(a), 0, sin(a)], p = cong([0, h, 0], d, 0.038), q = [p, cong(cong(p, d, l * 0.55), [0, 1, 0], l * 0.3), cong(cong(p, d, l), [0, 1, 0], l * (0.45 + x))];
      T(bui, dai3(q, () => [-d[2], 0.2, d[0]], (u) => lerp(0.012, 0.0008, u * u), 0.005), mat.toc, 0.6);
    }
    const day = Array.from({ length: 21 }, (_, i) => { const a = (i / 20) * PI * 2; return [cos(a) * 0.043, -0.042, sin(a) * 0.045]; }); // dây buộc màu xanh
    T(bui, dai3(day, (i) => dv([day[i][0], 0, day[i][2]]), 0.0095, 0.009), mat.ao, 0.5);
  }

  // ==================== THÂN ====================
  T(pelvisGroup, khoiNgang([[-0.138, 0, 0.045, 0.062], [-0.105, 0, 0.086, 0.12], [-0.06, 0, 0.103, 0.141], [-0.01, 0, 0.1, 0.135], [0.035, 0, 0.0925, 0.12], [0.07, 0, 0.0905, 0.1145]], 0.9, 20, 0.5), mat.quan, 0.55); // quần jean lưng cao
  T(torsoPivot, khoiNgang([[0.39, -0.003, 0.044, 0.048], [0.45, -0.003, 0.042, 0.044], [0.5, 0.001, 0.037, 0.038], [0.545, 0.006, 0.035, 0.0355], [0.61, 0.012, 0.034, 0.034]], 1, 12), mat.da, 0.35);
  T(torsoPivot, raNgoai(luoi(THAN.map(([y, cx, rx, rz]) => bauDuc(y, cx, rx, rz, P_AO, 22, 0.5)), { dau: true, cuoi: true })), mat.ao, 0.5); // áo hồng nhạt, thả ngoài quần
  const Y_CO = 0.4, nuaV = (y) => 0.95 * Math.sqrt(kep((y - Y_CO) / 0.084)); // cổ tròn
  const HC = [0, 0.004, 0.012, 0.024, 0.038, 0.052, 0.068, 0.084].map((d) => Y_CO + d);
  T(torsoPivot, luoi(HC.map((y) => [-1, -0.66, -0.33, 0, 0.33, 0.66, 1].map((k) => diem(k * nuaV(y), y, 0.0035))), { kin: false }), M(DA, { roughness: 0.7, ...D }), 0.35);
  { // viền cổ áo, vòng ra sau gáy
    const nua = [0.0005, 0.004, 0.012, 0.024, 0.038, 0.052, 0.066, 0.077].map((d) => diem(nuaV(Y_CO + d), Y_CO + d, 0.0045)), sau = [1.2, 1.65, 2.2, 2.7, PI].map((a) => diem(a, 0.481, 0.0035)), g = [...nua, ...sau];
    const q = [...g.slice().reverse().map(([x, y, z]) => [x, y, -z]), ...g], n = 48, m = Array.from({ length: n + 1 }, (_, i) => muot(q, i / n));
    T(torsoPivot, dai3(m, (i) => dv([m[i][0], lerp(0.02, 0.045, ss(0.44, 0.475, m[i][1])), m[i][2]]), 0.0042, 0.003), mat.aoVien, 0.35);
  }
  { // dây chuyền mảnh, mặt tròn
    const q = Array.from({ length: 21 }, (_, i) => { const k = (i / 20) * 2 - 1, y = 0.414 + 0.071 * abs(k) ** 1.8; return diem(k * 0.86, y, lerp(0.0062, 0.0045, abs(k))); });
    T(torsoPivot, dai3(q, (i) => dv([q[i][0], 0, q[i][2]]), 0.0013, 0.0013), mat.vang, 0.3);
    cau(torsoPivot, 0.0055, mat.vang, diem(0, 0.4085, 0.0085), [0.5, 1, 1], 12);
  }
  /** Đặt vật lên mặt áo ở góc a, cao y; trục X quay ra ngoài. */
  const gan = (o, a, y, off) => { const p = diem(a, y, off), q = tru(diem(a + 0.08, y, off), diem(a - 0.08, y, off)), n = dv([q[2], 0, -q[0]]), z = dv(cheo(n, [0, 1, 0])); o.position.set(...p); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...n), new THREE.Vector3(0, 1, 0), new THREE.Vector3(...z))); };
  { // hoa sen trắng thêu nhỏ bên ngực trái
    const sen = nhom(torsoPivot);
    for (const [g, l] of [[-74, 0.014], [-38, 0.0175], [0, 0.02], [38, 0.0175], [74, 0.014]]) { const a = (g * PI) / 180, d = [0, cos(a), sin(a)], q = [0, 0.35, 0.7, 1].map((k) => cong([0.0005 - abs(g) * 0.00001, 0, 0], d, l * k)); T(sen, dai3(q, () => [1, 0, 0], (u) => 0.0043 * sin(PI * kep(u * 0.86 + 0.1)) + 0.0003, 0.0012), mat.theu, 0.4).castShadow = false; }
    sen.scale.setScalar(1.5); gan(sen, -0.6, 0.285, 0.004);
  }

  // ==================== TAY, CHÂN ====================
  function dungBanTay(s) {
    const g = nhom(than), xt = (x, y, z) => [x, y, s * z]; g.scale.setScalar(CO_TAY);
    const cat = (x, w, h) => [[1, 0.35], [0.72, 1], [-0.72, 1], [-1, 0.35], [-1, -0.45], [-0.7, -1], [0.7, -1], [1, -0.45]].map(([a, b]) => xt(x, b * h, a * w));
    T(g, raNgoai(luoi([cat(-0.018, 0.0175, 0.0145), cat(0.01, 0.0195, 0.0145), cat(0.034, 0.0275, 0.0142), cat(0.06, 0.032, 0.0128), cat(0.08, 0.031, 0.01)], { dau: true, cuoi: true })), mat.da, 0.4);
    const mong = M(0xd9777c, { roughness: 0.3 });
    const dot = (cha, l, r0, r1, m = mat.da) => T(cha, raNgoai(luoi([[-0.35 * r0, 0.72 * r0], [0, r0], [l, r1], [l + r1 * 0.75, r1 * 0.55]].map(([x, r]) => Array.from({ length: 7 }, (_, j) => { const a = (j / 7) * PI * 2; return [x, cos(a) * r, sin(a) * r * 1.1]; })), { dau: true, cuoi: true })), m, 0.4);
    const sonMong = (cha, l, r) => cau(cha, r * 0.82, mong, [l + r * 0.35, r * 0.55, 0], [1.15, 0.5, 0.85], 8);
    const ngon = [[-0.0235, 0.034, 0.031, 0.0082], [-0.0078, 0.038, 0.034, 0.0085], [0.0078, 0.035, 0.032, 0.0082], [0.0228, 0.028, 0.026, 0.0074]].map(([z, a, b, r], i) => { const p = nhom(g, xt(0.079, 0.0006, z)); dot(p, a, r, r * 0.92); const q = nhom(p, [a, 0, 0]); dot(q, b, r * 0.92, r * 0.72); sonMong(q, b, r * 0.72); return { p, q, i }; });
    const c1 = nhom(g, xt(0.021, -0.003, -0.0195)), c2 = nhom(c1, [0.034, 0, 0]); dot(c1, 0.034, 0.0106, 0.0095); dot(c2, 0.028, 0.0095, 0.0074); sonMong(c2, 0.028, 0.0074);
    const X = new THREE.Vector3(1, 0, 0), q1 = new THREE.Quaternion();
    return { g, dat(kieu) {
      const k = KIEU[kieu];
      for (const { p, q, i } of ngon) { p.rotation.set(0, -s * (i - 1.5) * k.x, -k.g[0] * (1 + (i - 1) * 0.06)); q.rotation.z = -k.g[1]; }
      const [a, b] = k.cai.map((v) => new THREE.Vector3(v[0], v[1], v[2] * s).normalize());
      c1.quaternion.setFromUnitVectors(X, a); q1.setFromUnitVectors(X, b); c2.quaternion.copy(c1.quaternion).invert().multiply(q1);
    } };
  }
  function dungGiay(s) { // giày thể thao trắng, nhấn hồng
    const g = nhom(than); g.scale.set(0.93, 1, 0.9);
    const de = [[0.172, 0.004], [0.156, 0.03], [0.122, 0.045], [0.076, 0.045], [0.022, 0.038], [-0.032, 0.036], [-0.066, 0.026], [-0.078, 0], [-0.066, -0.026], [-0.032, -0.034], [0.022, -0.034], [0.076, -0.038], [0.122, -0.041], [0.156, -0.028]];
    const v = (f, fz, y) => de.map(([x, z]) => [-0.012 + (x + 0.012) * f, y(-0.012 + (x + 0.012) * f), z * fz * s]), mui = (x) => ss(0.1, 0.18, x) * 0.012;
    T(g, raNgoai(luoi([v(0.96, 0.95, (x) => -0.084 + mui(x)), v(1.01, 1.02, (x) => -0.076 + mui(x) * 0.8), v(1.0, 1.0, () => -0.054), v(0.96, 0.95, () => -0.051)], { dau: true, cuoi: true })), mat.de, 0.6);
    const than2 = (a, b, fz, ya, yb) => de.map(([x, z]) => { const k = (x + 0.078) / 0.25; return [lerp(a, b, k), lerp(ya, yb, ss(0.25, 0.8, k)), z * fz * s]; });
    T(g, raNgoai(luoi([than2(-0.075, 0.164, 0.97, -0.054, -0.054), than2(-0.076, 0.158, 0.97, -0.028, -0.038), than2(-0.072, 0.118, 0.88, -0.006, -0.02), than2(-0.064, 0.06, 0.9, 0.008, 0.002), than2(-0.048, 0.046, 0.72, 0.009, 0.006)], { dau: true, cuoi: true })), mat.giay, 0.55);
    T(g, khoiNgang([[-0.035, -0.0765, 0.005, 0.013], [0.0, -0.074, 0.005, 0.0125]], 0.6, 8), mat.nhan, 0.6);
    for (const b of [-1, 1]) T(g, dai3([[0.08, -0.047, b * 0.0425], [0.046, -0.034, b * 0.041], [0.012, -0.024, b * 0.0365]], () => [0, 0.25, b], 0.006, 0.003), mat.nhan, 0.6);
    for (const [x, y] of [[0.071, -0.0005], [0.088, -0.0095], [0.105, -0.0185]]) { const m = T(g, khoiNgang([[-0.0022, 0, 0.004, 0.019], [0.0022, 0, 0.004, 0.019]], 0.5, 8), mat.day, 0.6); m.position.set(x, y, 0); m.rotation.z = -0.5; }
    return g;
  }
  const chi = (s) => ({
    tay: taoOng(THREE, than, mat.da, [[0.35, 0.033], [0.5, 0.0325], [0.8, 0.0318], [1, 0.0312], [1.14, 0.032], [1.36, 0.0298], [1.66, 0.0245, 0.0258], [1.88, 0.0192, 0.0222], [2.0, 0.0172, 0.0205]], { n: 10, k: 0.35 }),
    ao: taoOng(THREE, than, mat.ao, [[-0.2, 0.014], [-0.15, 0.033], [-0.06, 0.047], [0.06, 0.056], [0.26, 0.0605], [0.46, 0.061], [0.62, 0.055]], { n: 10, k: 0.62, cuoi: false }),
    gau: taoOng(THREE, than, mat.aoVien, [[0.585, 0.048], [0.59, 0.0545], [0.665, 0.0535], [0.67, 0.051], [0.665, 0.03]], { n: 10, k: 0.6, dau: false }),
    quan: taoOng(THREE, than, mat.quan, [[-0.225, 0.028, 0.028], [-0.17, 0.046, 0.042], [-0.07, 0.071, 0.06], [0.12, 0.0855, 0.0735], [0.36, 0.0775, 0.071], [0.64, 0.066, 0.0625], [0.86, 0.0575, 0.0555], [1, 0.0555, 0.0535], [1.14, 0.0555, 0.053], [1.4, 0.0575, 0.054], [1.66, 0.057, 0.0545], [1.76, 0.057, 0.0545]], { n: 12, k: 0.55, cuoi: false }),
    lai: taoOng(THREE, than, mat.gau, [[1.69, 0.0555, 0.053], [1.695, 0.061, 0.0585], [1.79, 0.062, 0.0595], [1.795, 0.058, 0.0555], [1.78, 0.03]], { n: 12, k: 0.55, dau: false }),
    coChan: taoOng(THREE, than, mat.da, [[1.7, 0.032], [1.85, 0.0285], [2.02, 0.03]], { n: 10, k: 0.35 }),
    ban: dungBanTay(s), giay: dungGiay(s),
  });
  const L = { left: chi(-1), right: chi(1) };
  const vongTay = taoOng(THREE, than, mat.vang, [[1.875, 0.0205, 0.0235], [1.878, 0.0222, 0.0252], [1.895, 0.0222, 0.0252], [1.898, 0.0205, 0.0235]], { n: 12, k: 0.3 });
  const phone = nhom(than);
  T(phone, khoiNgang([[-0.0048, 0, 0.079, 0.0385], [0.0048, 0, 0.079, 0.0385]], 0.32, 16, 0.5), mat.dtMay, 0.7);
  T(phone, khoiNgang([[-0.0056, 0, 0.0745, 0.0345], [-0.005, 0, 0.0745, 0.0345]], 0.3, 16, 0.5), mat.manHinh, 0.9);

  // ==================== DÁNG ====================
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]), X4 = new THREE.Matrix4(), MT = new THREE.Matrix4(), MD = new THREE.Matrix4();
  const quay = (q, F, P) => { const x = dv(F), y0 = tru([0, 0, 0], P), y = dv(cong(y0, x, -cham(y0, x))), z = cheo(x, y); q.setFromRotationMatrix(X4.makeBasis(v3(x), v3(y), v3(z))); };
  let ground = () => 0, haK = 1;
  const chopMat = (t) => { const u = (((t + 1.7) % 3.7) + 3.7) % 3.7; return u < 0.16 ? sin((u / 0.16) * PI) : 0; };
  function datMat({ t, expression, eyeLookY, eyeLookZ }) {
    const b = BIEU_LINH[expression] ?? BIEU_LINH.mim, chop = expression === 'ngac' ? 0 : chopMat(t), z = kep(eyeLookZ * 1.6, -0.014, 0.014) / R, y = kep(eyeLookY * 1.6, -0.012, 0.012) / R;
    matVe.ve({ expression, ha: haK });
    for (const m of doiMat) {
      { const k = (b.to ?? 1) * 0.97; m.g.scale.set(k, k * 0.96, k * 1.1); } m.nhin.rotation.set(0, -z, y); m.tr.geometry = con(b.con, 0.7, 1.01); m.dg.geometry = con(b.con, 0.43, 1.02);
      m.tren.rotation.z = (lerp(b.mi[0], b.mi[1] + 3, chop) * PI) / 180; m.duoi.rotation.z = (b.mi[1] * PI) / 180;
      m.may.position.y = 0.0345 + b.may[0]; m.may.rotation.x = m.s * b.may[1];
    }
  }
  /** Dáng tự do, cùng tham số chính với Nam; ban: {left|right: tên kiểu tay hoặc {F, P, kieu, neo}}; phone: 'tai' = áp máy vào tai phải. */
  function dang({
    t = 0, expression = 'mim', headYaw = 0, headPitch = 0, headRoll = 0, nod = 0, eyeLookY = 0, eyeLookZ = 0, pelvis = [0, 0.892, 0], pelvisLean = 0, pelvisYaw = 0, lean = 0, twist = 0, roll = 0,
    hands = {}, elbows = {}, feet = {}, knees = {}, phone: dt = null, gioiHan = 9, ban = {},
  } = {}) {
    const dat = (o, f) => ({ left: o.left ?? f(-1), right: o.right ?? f(1) }), kh = (y) => kep(y, -gioiHan, gioiHan);
    hands = dat(hands, (s) => [0.03 + pelvis[0], pelvis[1] - 0.12, s * 0.205]); elbows = dat(elbows, (s) => [-0.9, -0.2, s * 0.3]); knees = dat(knees, (s) => [0.95, 0.12, s * 0.12]); feet = dat(feet, (s) => [s > 0 ? 0.02 : -0.015, 0, s * 0.082, 0, 0.14]);
    api.spec = { t, expression, headYaw, headPitch, headRoll, nod, eyeLookY, eyeLookZ, pelvis, pelvisLean, pelvisYaw, lean, twist, roll, hands, elbows, feet, knees, phone: dt, gioiHan, ban };
    pelvisGroup.position.set(...pelvis); pelvisGroup.rotation.set(0, pelvisYaw, pelvisLean); torsoPivot.rotation.set(roll, twist, lean);
    headPivot.rotation.set(headRoll, headYaw, headPitch - (nod ? abs(sin(t * 6.5)) * 0.18 * nod : 0)); phone.visible = Boolean(dt);
    pelvisGroup.updateMatrix(); torsoPivot.updateMatrix(); headPivot.updateMatrix(); MT.multiplyMatrices(pelvisGroup.matrix, torsoPivot.matrix); MD.multiplyMatrices(MT, headPivot.matrix);
    const trongNguc = (p) => v3(p).applyMatrix4(MT).toArray(), huongNguc = (d) => v3(d).transformDirection(MT).toArray(), trongDau = (p) => v3(p).applyMatrix4(MD).toArray(), huongDau = (d) => v3(d).transformDirection(MD).toArray();
    for (const side of ['left', 'right']) {
      const s = side === 'left' ? -1 : 1, l = L[side], q = feet[side], [fy, fa] = banChan((d) => kh(ground(q[0] + d, q[2])), 0.06, 0.15), an = [q[0], 0.084 + q[1] + fy, q[2]];
      const A = v3([HONG[0], HONG[1], s * HONG[2]]).applyMatrix4(pelvisGroup.matrix), E = khop2(THREE, A, v3(an), DUI, CANG, v3(knees[side]).normalize()).toArray(), a0 = A.toArray(), tr = dv(tru(an, a0));
      for (const o of ['quan', 'lai', 'coChan']) l[o].userData.dat(a0, E, an, dv(cong(tru(E, a0), tr, -cham(tru(E, a0), tr))));
      l.giay.position.set(...an); l.giay.rotation.set(0, -s * (q[4] ?? 0.1), (q[3] ?? 0) + fa * max(0, 1 - q[1] * 12));
      // tay
      const vao = huongNguc([0, 0, -s]), k = ban[side], H = hands[side];
      let td = { T: H, P: cong(vao, [-1, 0, 0], 0.25), kieu: 'tha', cho: elbows[side] };
      if (dt === 'tai' && s > 0) { const C = trongDau([0.03, Y_DAU - 0.05, 0.197]), F = huongDau([-0.2, 0.97, 0]), P = huongDau([0.05, 0.1, -1]); phone.position.set(...C); quay(phone.quaternion, F, P); td = { T: C, F, P, kieu: 'cam', neo: [0.078, 0.025], cho: [0.42, -0.86, 0.34] }; }
      else if (k && typeof k === 'object') td = { ...td, P: vao, ...k };
      else if (k === 'xoe' || (!k && H[1] > trongNguc(VAI)[1] + 0.12)) td = { ...td, P: huongNguc([1, 0, 0]), kieu: 'xoe' };
      else if (k) td.kieu = k;
      const sh = v3([VAI[0], VAI[1], s * VAI[2]]).applyMatrix4(MT), pole = v3(td.cho).normalize();
      let F = td.F; if (!F) F = dv(tru(td.T, khop2(THREE, sh, v3(td.T), CT, CG + LONG, pole).toArray()));
      const neo = td.neo ?? [LONG / CO_TAY, 0], Pn = dv(cong(td.P, dv(F), -cham(td.P, dv(F))));
      let W = v3(cong(cong(td.T, dv(F), -neo[0] * CO_TAY), Pn, -neo[1] * CO_TAY)); const voi = W.clone().sub(sh), xa = CT + CG - 0.004;
      if (voi.length() > xa) W = sh.clone().addScaledVector(voi.normalize(), xa);
      const e = khop2(THREE, sh, W, CT, CG, pole).toArray(), a = sh.toArray(), b = W.toArray(), tt = dv(tru(b, a)), u2 = dv(cong(tru(e, a), tt, -cham(tru(e, a), tt)));
      for (const o of ['tay', 'ao', 'gau']) l[o].userData.dat(a, e, b, u2);
      if (s < 0) vongTay.userData.dat(a, e, b, u2);
      l.ban.g.position.copy(W); quay(l.ban.g.quaternion, F, td.P); l.ban.dat(td.kieu);
    }
    datMat({ t, expression, eyeLookY, eyeLookZ });
  }
  const dy = (x, z) => ground(x, z), nhip = (t) => sin(t * 1.9) * 0.0035; // nhịp thở
  const api = {
    group, dang, rig: { parts: { pelvisGroup, torsoPivot, headPivot, handPhone: phone } },
    haMieng(k) { haK = k; },
    tamMat() { group.updateWorldMatrix(true, true); return dau.localToWorld(new THREE.Vector3(0.02, -0.01, 0)); },
    dat(gy, x, z, yaw) {
      const y0 = gy(x, z), s = sin(yaw), c = cos(yaw); group.position.set(x, y0, z); group.rotation.set(0, yaw, 0);
      ground = (lx, lz) => (gy(x + (s * lx - c * lz) * CAO, z + (c * lx + s * lz) * CAO) - y0) / CAO;
    },
    /** Đứng, hai tay buông. */
    dung(o = {}) { const lo = min(0, dy(0.02, 0.082), dy(-0.015, -0.082)); dang({ pelvis: [0, 0.892 + lo + nhip(o.t ?? 0), 0], ...o }); },
    /** Đứng đón khách: hai tay đan nhẹ trước bụng. */
    don(o = {}) { api.dung({ hands: { left: [0.178, 0.985, -0.012], right: [0.158, 0.962, 0.02] }, elbows: { left: [-0.55, -0.45, -0.72], right: [-0.55, -0.45, 0.72] }, ban: { left: { F: [0.18, -0.42, 0.88], P: [-1, -0.1, 0] }, right: { F: [0.18, -0.42, -0.88], P: [-1, -0.1, 0] } }, ...o }); },
    /** Vẫy tay chào. */
    chao(o = {}) { const w = sin((o.t ?? 0) * 8) * 0.045; api.dung({ expression: 'cuoi', headRoll: 0.05, hands: { right: [0.17, 1.47, 0.335 + w] }, elbows: { right: [-0.2, -0.85, 0.55] }, ban: { right: 'xoe' }, ...o }); },
    /** Đưa tay mời vào. */
    moi(o = {}) { api.dung({ expression: 'cuoi', headYaw: -0.16, twist: -0.08, hands: { right: [0.2, 1.1, 0.42], left: [0.17, 0.99, -0.02] }, elbows: { right: [-0.5, -0.8, 0.2], left: [-0.55, -0.45, -0.72] }, ban: { right: { F: [0.5, 0.16, 0.84], P: [-0.25, 0.95, -0.1], kieu: 'moi' }, left: { F: [0.2, -0.3, 0.9], P: [-1, -0.1, 0] } }, ...o }); },
    /** Nghe điện thoại. */
    goi(o = {}) { api.dung({ phone: 'tai', expression: 'noi', headRoll: 0.06, hands: { left: [0.165, 1.0, 0.0] }, elbows: { left: [-0.55, -0.45, -0.72] }, ban: { left: { F: [0.2, -0.2, 0.9], P: [-1, -0.1, 0] } }, ...o }); },
    /** Đi bộ: s là quãng đường đã đi (m). */
    di(s, { A = 0.2, arm = 1, hands = {}, lean = -0.05, ...o } = {}) {
      const ph = (s / CAO / (4 * A)) * PI * 2, foot = (sg) => { const p = (((ph + (sg > 0 ? PI : 0)) % (2 * PI)) + 2 * PI) % (2 * PI); if (p < PI) return [A * (1 - (2 * p) / PI), 0, sg * 0.06, 0, 0.06]; const u = p - PI; return [-A * cos(u), sin(u) * 0.08, sg * 0.06, -0.34 * sin(u) * (u < 1.6 ? 1 : -0.5), 0.06]; };
      const f = { left: foot(-1), right: foot(1) }, lo = min(dy(f.left[0], f.left[2]) + f.left[1], dy(f.right[0], f.right[2]) + f.right[1]), sw = cos(ph) * 0.16 * arm;
      dang({ pelvis: [0, 0.866 + lo + abs(sin(ph)) * 0.016, 0], lean, twist: cos(ph) * 0.08 * arm, feet: f, hands: { left: hands.left ?? [0.05 - sw, 0.82 + lo + max(0, -sw) * 0.4, -0.205], right: hands.right ?? [0.05 + sw, 0.82 + lo + max(0, sw) * 0.4, 0.205] }, ...o });
    },
  };
  api.don();
  return api;
}
