/**
 * Người kiểu Mắt Thần, tổng quát từ tap-3-mat-than/src/nam-moi.mjs: đổi được mặt, da, khăn, áo, quần, chân.
 * Hệ toạ độ trong: +X trước, +Y lên, +Z phải. Lớp bọc ngoài: +Z trước, -X phải.
 */
import { khop2, banChan } from '/tap-3-mat-than/src/nhan-vat.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam, mu, cong, tru, cham, cheo, dai, dv, tra, muot, luoi, raNgoai, hinh, them, bauDuc, khoiNgang, dai3, taoOng } from '/tap-3-mat-than/src/khoi.mjs';
import { taoMat, chopMat, BIEU_NGO } from '/tap-2-mac-kham/src/mat.mjs';

const MAC = { ten: 'Nam', da: '#eab78f', daToi: 0xc98c68, mui: 0xe79f7c, coMui: [1, 0.9, 1.08], mi: 0xe2aa82, toc: 0x231d1d, toc2: 0x2f2726, mauMay: null, may: 1, coMat: 1, dau: null, cao: 1,
  ao: 0x86bbe6, vien: 0x669fd2, quan: 0x3b5b8c, gau: 0x87a5cc, dai: null, kieuAo: 'somi', tay: 'coc', quanLung: false, chanTran: false, balo: true, dongHo: true, khan: null, mauKhan: 0x4a3226, mauKhan2: 0x3a261c, ria: null, nhan: 0, hong: 1 };
const P_DAU = 0.8;
// Đầu trần: [y, mép trước, mép sau, nửa ngang]
let DAU;
const DAU_THUONG = [
  [-0.15, 0.092, 0.034, 0.026], [-0.139, 0.107, -0.004, 0.05], [-0.113, 0.1135, -0.046, 0.077], [-0.078, 0.1155, -0.08, 0.099], [-0.035, 0.1165, -0.106, 0.1135],
  [0.012, 0.118, -0.12, 0.12], [0.058, 0.1165, -0.126, 0.1195], [0.098, 0.105, -0.119, 0.107], [0.13, 0.076, -0.092, 0.079], [0.148, 0.032, -0.048, 0.038],
];
// Bản ngố: nửa trên giữ nguyên cho vừa mũ, nửa dưới dài và bầu ra
const DAU_NGO = [[-0.178, 0.076, 0.02, 0.03], [-0.166, 0.099, -0.014, 0.06], [-0.14, 0.1125, -0.05, 0.087], [-0.1, 0.118, -0.08, 0.1075], [-0.05, 0.119, -0.106, 0.119], [0.012, 0.119, -0.12, 0.122], ...DAU_THUONG.slice(6)];
const huong = (td, fd) => { const t = (td * PI) / 180, f = (fd * PI) / 180; return [cos(f) * cos(t), sin(f), cos(f) * sin(t)]; };
const cungCau = (a, b, k) => { const g = Math.acos(kep(cham(a, b), -1, 1)), s = sin(g); return s < 1e-6 ? a : a.map((v, i) => (v * sin((1 - k) * g) + b[i] * sin(k * g)) / s); };
/** Bán kính đầu theo hướng d. */
function tia(d) {
  let a = 0, b = 0.3;
  for (let i = 0; i < 24; i++) {
    const m = (a + b) / 2, x = d[0] * m, y = d[1] * m, z = d[2] * m;
    let trong = false;
    if (y > DAU[0][0] && y < DAU[DAU.length - 1][0]) { const [, f, r, w] = tra(DAU, y), c = (f + r) / 2; trong = (abs(x - c) / ((f - r) / 2)) ** (2 / P_DAU) + (abs(z) / w) ** (2 / P_DAU) < 1; }
    if (trong) a = m; else b = m;
  }
  return a;
}
const doiXung = (ds) => [...ds, ...ds.slice(1, -1).reverse().map(([t, ...r]) => [-t, ...r])]; // vành kín đi một vòng quanh đầu
const VIEN_TOC = doiXung([[0, 38], [15, 36], [31, 35], [45, 30], [56, 20], [63, 6], [69, -8], [75, -17], [83, -12], [90, 4], [98, 12], [107, 6], [114, -10], [122, -25], [131, -25], [140, -36], [149, -31], [159, -41], [169, -35], [180, -44]])
  .map(([t, f]) => [t, f + (t < 0 && t > -56 ? 9 * sin((-t / 56) * PI) : 0)]); // chân tóc nhô cao bên rẽ ngôi
const VIEN_MU = doiXung([[0, 21], [14, 21], [28, 20], [40, 16], [50, 7], [56, -7], [60, -21], [66, -33], [78, -40], [96, -42], [116, -42], [138, -42], [160, -43], [180, -43]]);
const TAM_MU = [-0.008, 0.012, 0], BK_MU = [0.176, 0.18, 0.16];
const trenMu = (d, off = 0) => { const r = 1 / Math.hypot(d[0] / BK_MU[0], d[1] / BK_MU[1], d[2] / BK_MU[2]); return cong(TAM_MU, d, r + off); };

// Áo sơ mi: [y, tâm x, bán kính trước-sau, bán kính ngang, nửa góc hở]
const AO = [
  [-0.15, 0, 0.15, 0.202, 0.66], [-0.11, 0, 0.1457, 0.1956, 0.632], [-0.075, 0, 0.142, 0.19, 0.6], [-0.03, 0, 0.1363, 0.1815, 0.574], [0.02, 0, 0.13, 0.172, 0.545], [0.13, 0.004, 0.123, 0.163, 0.5], [0.24, 0.009, 0.128, 0.175, 0.47],
  [0.335, 0.01, 0.128, 0.188, 0.47], [0.4, 0.007, 0.113, 0.18, 0.52], [0.44, 0.003, 0.093, 0.142, 0.64], [0.472, 0, 0.076, 0.097, 0.85],
];
const THUN = [[-0.07, 0, 0.088, 0.132], [-0.035, 0, 0.096, 0.14], [-0.008, 0, 0.103, 0.145], [0.02, 0.0005, 0.108, 0.146], [0.08, 0.001, 0.107, 0.143], [0.2, 0.005, 0.111, 0.15], [0.31, 0.009, 0.115, 0.164], [0.385, 0.007, 0.104, 0.164], [0.435, 0.002, 0.085, 0.126, 0.012], [0.462, 0, 0.071, 0.09, 0.026], [0.474, 0, 0.063, 0.072, 0.032]];
const trung = (dip, cx, rx) => (p) => [p[0], p[1] - dip * kep(((p[0] - cx) / rx) * 0.5 + 0.5) ** 1.4, p[2]];
const P_AO = 0.86;
// Tay chân: độ dài đốt
const CT = 0.29, CG = 0.25, LONG = 0.056, DUI = 0.4, CANG = 0.39, VAI = [0.002, 0.4, 0.172], HONG = [0, -0.024, 0.088];
// Ngón tay: gập gốc, gập đầu; cai: hướng hai đốt ngón cái (tay phải, +X là hướng ngón, -Y là lòng bàn tay)
const KIEU = {
  tha: { g: [0.34, 0.46], x: 0.02, cai: [[0.8, -0.25, -0.55], [0.9, -0.36, -0.25]] },
  nam: { g: [1.35, 1.52], x: 0, cai: [[0.62, -0.62, -0.48], [0.42, -0.5, 0.76]] },
  like: { g: [1.42, 1.62], x: 0, cai: [[0.12, 0.02, -0.99], [-0.04, 0.08, -0.99]] },
  moi: { g: [0.1, 0.16], x: 0.03, cai: [[0.72, 0.06, -0.69], [0.86, 0.06, -0.5]] },
  tro: { g: [1.35, 1.52], x: 0, tro: 1, cai: [[0.62, -0.62, -0.48], [0.42, -0.5, 0.76]] },
  xoe: { g: [0.05, 0.08], x: 0.13, cai: [[0.6, -0.06, -0.8], [0.72, -0.06, -0.69]] },
  cam: { g: [0.62, 0.78], x: 0.02, cai: [[0.74, -0.52, -0.42], [0.9, -0.34, -0.26]] },
};

/** K: xem MAC. Không truyền gì thì ra đúng Nam bản ngố của tập 3. */
export function taoNguoi(THREE, K = {}) {
  const ngo = true; K = { ...MAC, ...K };
  const CO_DAU = ngo ? 1.3 : 1.08, CO_TAY = ngo ? 1.3 : 1.12, KT = ngo ? 0.84 : 1, Y_DAU = ngo ? 0.217 : 0.15;
  DAU = K.dau ?? DAU_NGO;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.86, metalness: 0, ...o }), D = { side: THREE.DoubleSide };
  const DA = K.da;
  const mat = {
    da: M(DA, { roughness: 0.72 }), daToi: M(K.daToi, { roughness: 0.8 }), toc: M(K.toc, { roughness: 0.6 }), toc2: M(K.toc2, { roughness: 0.56 }),
    ao: M(K.ao, D), vien: M(K.vien, D), dai: M(K.dai ?? K.vien, D), khan: M(K.mauKhan, D), khan2: M(K.mauKhan2, D), bac: M(0xd5d9de, { roughness: 0.35, metalness: 0.5 }), cuc: M(0xfbfaf4, { roughness: 0.4 }), thun: M(0xf7f5ef), coThun: M(0xe3e0d8), quan: M(K.quan, D), gau: M(K.gau, D), tat: M(0xf1efe8),
    giay: M(0xf6f4ee, { roughness: 0.6 }), de: M(0xe2dccd), nhan: M(0x2f62a0), day: M(0xcfd6de), mu: M(0xf5f3ec, { roughness: 0.3 }), soc: M(0x24446e, { roughness: 0.4 }), cao: M(0x23272e), khoa: M(0x8b939c, { roughness: 0.4, metalness: 0.4 }),
    balo: M(0x9a774c), balo2: M(0x735538), quai: M(0x553f2c), cam: M(0xe0892c), may: M(0x20242b, { roughness: 0.35 }), manHinh: new THREE.MeshBasicMaterial({ color: 0xa9dcf0 }),
  };
  const DAT = new THREE.Color(0xb5a07c), BUI = [[mat.quan, 0.2], [mat.gau, 0.3], [mat.ao, 0.12], [mat.vien, 0.12], [mat.thun, 0.22], [mat.giay, 0.45], [mat.de, 0.5], [mat.tat, 0.35]].map(([m, k]) => [m, m.color.clone(), k]);
  const T = (cha, L, m, k, UV) => them(THREE, cha, L, m, k, UV);
  const nhom = (cha, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); cha.add(g); return g; };
  const group = new THREE.Group();
  group.name = K.ten;
  group.rotation.order = 'YXZ';
  const inner = nhom(group), than = nhom(inner);
  inner.rotation.y = -PI / 2; inner.scale.setScalar(K.cao);
  const pelvisGroup = nhom(than), torsoPivot = nhom(pelvisGroup, [0, 0.032, 0]), headPivot = nhom(torsoPivot, [0.012, ngo ? 0.56 : 0.54, 0]), dau = nhom(headPivot, [0.012, Y_DAU, 0]);
  dau.scale.setScalar(CO_DAU);

  // ==================== ĐẦU ====================
  const matVe = taoMat(THREE, DA, K), VUNG = matVe.vung, daMat = M(0xffffff, { roughness: 0.72, map: matVe.tex });
  {
    const g = hinh(THREE, raNgoai(luoi(DAU.map(([y, f, b, w]) => bauDuc(y, (f + b) / 2, (f - b) / 2, w, P_DAU, 16, 0.5)), { dau: true, cuoi: true })), 0.34);
    const P = g.attributes.position.array, N = g.attributes.normal.array, nua = [[], []]; // tách mặt trước (có nét vẽ) và phần còn lại
    for (let i = 0; i < P.length; i += 9) nua[(P[i] + P[i + 3] + P[i + 6]) / 3 > 0.03 ? 0 : 1].push(i);
    nua.forEach((ds, k) => {
      const h = new THREE.BufferGeometry(), p = new Float32Array(ds.length * 9), n = new Float32Array(ds.length * 9), u = new Float32Array(ds.length * 6);
      ds.forEach((i, q) => { for (let e = 0; e < 9; e++) { p[q * 9 + e] = P[i + e]; n[q * 9 + e] = N[i + e]; } for (let e = 0; e < 3; e++) { u[q * 6 + e * 2] = (VUNG.x - P[i + e * 3 + 2]) / (VUNG.x * 2); u[q * 6 + e * 2 + 1] = (P[i + e * 3 + 1] - VUNG.y0) / (VUNG.y1 - VUNG.y0); } });
      h.setAttribute('position', new THREE.BufferAttribute(p, 3)); h.setAttribute('normal', new THREE.BufferAttribute(n, 3)); h.setAttribute('uv', new THREE.BufferAttribute(u, 2));
      T(dau, h, k ? mat.da : daMat);
    });
    // mũi
    if (!ngo) T(dau, raNgoai({ V: new Float32Array([0.115, -0.014, 0, 0.1125, -0.055, 0.0148, 0.1125, -0.055, -0.0148, 0.1345, -0.0468, 0.0042, 0.1345, -0.0468, -0.0042, 0.1125, -0.0582, 0]), I: [0, 3, 1, 0, 4, 3, 0, 2, 4, 3, 5, 1, 4, 5, 3, 4, 2, 5] }), mat.da, 0.45);
  }
  const matNgo = ngo ? dungMatNgo() : null;
  /** Mắt lồi có mí, lông mày rời và mũi củ. */
  function dungMatNgo() {
    const R = 0.0355, bong = (o) => { o.castShadow = o.receiveShadow = true; return o; }, chom = (r, goc, m) => { const g = new THREE.SphereGeometry(r, 24, 12, 0, PI * 2, 0, goc); return new THREE.Mesh(g, m); };
    const trang = M(0xfdfcf7, { roughness: 0.22 }), den = M(0x1d1210, { roughness: 0.2 }), sang = new THREE.MeshBasicMaterial({ color: 0xffffff }), mi = M(K.mi, { roughness: 0.75, side: THREE.DoubleSide }), vien = M(0x3a211b, { roughness: 0.8 }), vangXu = M(0xf2b632, { roughness: 0.3, metalness: 0.35 });
    const mui = bong(new THREE.Mesh(new THREE.SphereGeometry(0.0265, 18, 14), M(K.mui, { roughness: 0.6 })));
    mui.position.set(0.131, -0.062, 0); mui.scale.set(...K.coMui); dau.add(mui);
    const hinhCon = new Map(), con = (k) => { if (!hinhCon.has(k)) hinhCon.set(k, new THREE.SphereGeometry(R * 1.012, 24, 10, 0, PI * 2, 0, 0.5 * k)); return hinhCon.get(k); };
    const mat2 = [-1, 1].map((s) => {
      const g = nhom(dau, [0.104, -0.012, s * 0.0395]), cau = bong(new THREE.Mesh(new THREE.SphereGeometry(R, 26, 18), trang)), nhin = nhom(g), c = new THREE.Mesh(con(1), den), h = chom(R * 1.03, 0.13, sang);
      c.rotation.z = -PI / 2; h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dv([1, 0.2, 0.16]))); nhin.add(c, h); g.add(cau);
      const tren = nhom(g), duoi = nhom(g);
      for (const [n, k] of [[tren, 1], [duoi, -1]]) {
        const v = bong(chom(R * 1.075, PI / 2, mi)); v.scale.y = k; n.add(v);
        const bo = new THREE.Mesh(new THREE.TorusGeometry(R * 1.075, k > 0 ? 0.0022 : 0.0013, 6, 40), k > 0 ? vien : mi); bo.rotation.x = PI / 2; n.add(bo);
      }
      const may = nhom(dau, [0.121, 0.0385, s * 0.0415]), q = [-0.024, -0.012, 0, 0.012, 0.025].map((z, i) => [-0.0012 * i * i * 0.4, [-0.001, 0.0035, 0.005, 0.0035, -0.0015][i], s * z]);
      T(may, dai3(q, () => [1, 0, 0], (u) => lerp(0.0066, 0.0042, u) * K.may, 0.0045 * K.may), K.mauMay ? M(K.mauMay) : mat.toc, 0.6);
      const xu = nhom(nhin), dong = chom(R * 1.05, 0.98, vangXu), lo = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.019, 0.019), den); dong.rotation.z = -PI / 2; lo.position.x = R * 1.035; lo.rotation.x = PI / 4; xu.add(dong, lo);
      const sao = nhom(nhin); for (const [a, b] of [[0.0052, 0.03], [0.03, 0.0052]]) { const q = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 0), sang); q.scale.set(0.005, a, b); q.position.x = R * 1.05; sao.add(q); }
      return { s, g, nhin, c, h, tren, duoi, may, xu, sao };
    });
    return ({ expression, nhinZ, nhinY, chop, xu = 0, sao = 0 }) => {
      const b = BIEU_NGO[expression] ?? BIEU_NGO.happy, D = PI / 180, z = kep((b.nhin ?? 0) + nhinZ, -0.016, 0.016) / R, y = kep(nhinY, -0.014, 0.014) / R;
      for (const m of mat2) {
        m.xu.visible = xu > 0; m.sao.visible = sao > 0; m.sao.scale.set(max(1, sao), max(0.01, sao), max(0.01, sao)); // giữ sao nổi trên con ngươi, chỉ to nhỏ m.sao.rotation.x = (sao - 1) * 0.9; m.c.visible = m.h.visible = !xu;
        m.g.scale.setScalar(K.coMat * (b.to ?? 1) * (m.s < 0 ? 1.06 : 0.97)); // hai mắt hơi lệch cỡ
        m.nhin.rotation.set(0, -z, y); m.c.geometry = con(b.con);
        m.tren.rotation.z = lerp(b.mi[0], b.mi[1] + 3, chop) * D; m.duoi.rotation.z = b.mi[1] * D;
        m.may.position.y = 0.0385 + b.may[0] + ((b.to ?? 1) - 1) * 0.03 + (m.s > 0 ? 0.004 : 0); m.may.rotation.x = m.s * b.may[1];
      }
    };
  }
  const tai = nhom(dau);
  for (const s of [-1, 1]) {
    const v = [[0.012, 0.02], [-0.004, 0.031], [-0.022, 0.025], [-0.028, 0.006], [-0.018, -0.016], [-0.004, -0.031], [0.009, -0.024]];
    const TO = ngo ? 1.3 : 1, vong = (k, z, d) => v.map(([x, y]) => [-0.012 + x * k * TO, -0.02 + y * k * TO, s * (0.114 + z - x * (ngo ? d * 2.1 : d) + (ngo ? 0.004 : 0))]);
    T(tai, raNgoai(luoi([vong(0.9, 0, 0), vong(1, 0.014, 0.42), vong(0.7, 0.0155, 0.42)], { cuoi: true })), mat.da, 0.5);
    T(tai, raNgoai(luoi([vong(0.62, 0.0162, 0.42), vong(0.3, 0.0165, 0.42)], { cuoi: true })), mat.daToi, 0.5);
  }

  // ==================== TÓC ====================
  /** Lọn tóc: các mốc [góc ngang, góc cao, độ nhô, nửa rộng], vuốt nhọn ở cuối. */
  const lon = (cha, m, moc, day = 0.52, n = 7) => {
    const H = moc.map(([t, f, l, w]) => [...huong(t, f), l, w]);
    const q = Array.from({ length: n + 1 }, (_, i) => { const [a, b, c, l, w] = muot(H, i / n), d = dv([a, b, c]); return { P: d.map((v) => v * (tia(d) + l)), d, w: max(0.0008, w) }; });
    return T(cha, raNgoai(luoi(q.map(({ P, d, w }, i) => { const t = dv(tru(q[min(n, i + 1)].P, q[max(0, i - 1)].P)), B = dv(cheo(t, d)), N = cheo(B, t), h = w * day; return [cong(P, B, w), cong(cong(P, N, h), B, w * 0.22), cong(P, B, -w), cong(P, N, -h * 0.8)]; }), { dau: true, cuoi: true })), m, 0.85);
  };
  const tocDai = nhom(dau), tocMu = nhom(dau); // tóc để trần ; phần tóc lộ ra dưới mũ
  {
    const cuc = huong(180, 66), nang = (d) => lerp(0.0095, 0.031, ss(0.2, 0.9, d[1])), muc = [0, 0.1, 0.27, 0.46, 0.66, 0.85];
    T(tocDai, raNgoai(luoi(muc.map((s, i) => VIEN_TOC.map(([t, f], j) => { const d = cungCau(huong(t, f), cuc, s); return d.map((v) => v * (tia(d) + (i ? nang(d) + (bam(i, j) - 0.5) * 0.006 : 0.002))); })), { cuoi: true })), mat.toc, 0.8);
    // mái rẽ 7/3, đuôi mái cong vào như dấu phẩy
    const mai = ngo ? [-50, -32, -14, 4, 22, 40, 57].map((t, i) => { // mái cắt ngắn, lởm chởm
      const e = 27 + [4, -2, 3, -3, 2, -2, 3][i] - (abs(t) > 45 ? 8 : 0);
      return [[t * 0.5, 72, 0.03, 0.02], [t * 0.8, 58, 0.045, 0.026], [t * 0.95, 44, 0.04, 0.026], [t, 34, 0.027, 0.0215], [t + 2, e, 0.015, 0.011]];
    }) : [
      [[-20, 70, 0.03, 0.02], [-15, 57, 0.047, 0.034], [-4, 42, 0.044, 0.036], [9, 29, 0.027, 0.027], [18, 21.5, 0.013, 0.014], [16, 15.5, 0.008, 0.001]],
      [[-6, 72, 0.03, 0.02], [8, 57, 0.047, 0.034], [22, 42, 0.041, 0.036], [36, 28, 0.026, 0.027], [44, 17, 0.014, 0.015], [43, 9, 0.008, 0.001]],
      [[12, 72, 0.03, 0.02], [32, 57, 0.044, 0.034], [46, 41, 0.038, 0.034], [57, 24, 0.024, 0.026], [62, 9, 0.014, 0.014], [62, -1, 0.008, 0.001]],
      [[-24, 70, 0.03, 0.02], [-32, 56, 0.043, 0.032], [-42, 41, 0.037, 0.032], [-51, 26, 0.024, 0.024], [-56, 13, 0.013, 0.013], [-55, 4, 0.007, 0.001]],
      [[-44, 70, 0.029, 0.02], [-56, 54, 0.036, 0.03], [-65, 36, 0.027, 0.028], [-69, 19, 0.018, 0.019], [-70, 4, 0.01, 0.001]],
    ];
    mai.forEach((m, i) => lon(tocDai, i % 2 ? mat.toc2 : mat.toc, m));
    // lớp tóc trên đỉnh, hai bên và sau gáy
    [
      [[180, 72, 0.03, 0.016], [40, 82, 0.046, 0.034], [14, 70, 0.05, 0.034], [4, 58, 0.046, 0.02], [0, 50, 0.04, 0.001]],
      [[180, 72, 0.03, 0.016], [-60, 82, 0.045, 0.032], [-26, 72, 0.049, 0.032], [-18, 60, 0.044, 0.018], [-14, 52, 0.038, 0.001]],
      [[180, 70, 0.03, 0.016], [84, 74, 0.041, 0.036], [80, 56, 0.036, 0.036], [79, 38, 0.024, 0.026], [80, 21, 0.013, 0.001]],
      [[180, 70, 0.03, 0.016], [-84, 74, 0.041, 0.036], [-84, 56, 0.036, 0.036], [-85, 38, 0.024, 0.026], [-86, 21, 0.013, 0.001]],
      [[180, 70, 0.03, 0.016], [124, 60, 0.037, 0.036], [116, 42, 0.031, 0.036], [114, 24, 0.021, 0.026], [115, 6, 0.011, 0.001]],
      [[180, 70, 0.03, 0.016], [-124, 60, 0.037, 0.036], [-116, 42, 0.031, 0.036], [-114, 24, 0.021, 0.026], [-115, 6, 0.011, 0.001]],
      [[180, 72, 0.031, 0.018], [160, 48, 0.038, 0.038], [152, 26, 0.031, 0.038], [150, 4, 0.021, 0.027], [152, -18, 0.01, 0.001]],
      [[180, 72, 0.031, 0.018], [-160, 48, 0.038, 0.038], [-152, 26, 0.031, 0.038], [-150, 4, 0.021, 0.027], [-152, -18, 0.01, 0.001]],
      [[180, 72, 0.031, 0.018], [180, 44, 0.04, 0.036], [180, 18, 0.032, 0.036], [178, -6, 0.021, 0.026], [176, -28, 0.01, 0.001]],
    ].forEach((m, i) => lon(tocDai, i % 2 ? mat.toc : mat.toc2, m, 0.42));
    if (ngo) for (const [t0, k, x] of [[170, 1, 0], [150, 0.8, 0.05], [-165, 0.72, -0.05]]) { // chỏm tóc dựng trên đỉnh
      const q = [[-0.03, 0.17, 0], [-0.045, 0.205, x * 0.3], [-0.036, 0.24, x * 0.7], [-0.004, 0.262, x]].map(([a, b, c]) => [a, 0.17 + (b - 0.17) * k, c + (t0 < 0 ? -0.008 : t0 < 160 ? 0.008 : 0)]);
      T(tocDai, dai3(Array.from({ length: 7 }, (_, i) => muot(q, i / 6)), () => [-1, 0.2, 0], (u) => lerp(0.021, 0.0015, u * u), 0.013), mat.toc, 0.7);
    }
    for (const s of [-1, 1]) lon(tocDai, mat.toc, [[s * 68, 12, 0.009, 0.012], [s * 70, 0, 0.007, 0.011], [s * 73, -12, 0.005, 0.008], [s * 74, -20, 0.003, 0.001]], 0.4, 4); // tóc mai
    // dưới vành mũ
    [
      [[-20, 34, 0.012, 0.02], [-12, 27, 0.017, 0.024], [-2, 19, 0.013, 0.017], [4, 12, 0.007, 0.001]], [[2, 34, 0.012, 0.022], [12, 27, 0.017, 0.026], [24, 18, 0.013, 0.018], [30, 10, 0.007, 0.001]],
      [[24, 34, 0.012, 0.02], [34, 26, 0.016, 0.024], [45, 16, 0.012, 0.016], [50, 6, 0.007, 0.001]], [[-24, 34, 0.012, 0.02], [-34, 26, 0.016, 0.022], [-44, 16, 0.012, 0.015], [-48, 7, 0.007, 0.001]],
    ].forEach((m, i) => lon(tocMu, i % 2 ? mat.toc2 : mat.toc, m, 0.5, 5));
  }

  // ==================== MŨ 3/4 ====================
  function dungMu(cha) {
    const g = nhom(cha), cuc = huong(180, 58), D0 = VIEN_MU.map(([t, f]) => huong(t, f)), vanh = D0.map((d) => trenMu(d));
    T(g, raNgoai(luoi([0, 0.13, 0.3, 0.5, 0.72, 0.9].map((s) => D0.map((d) => trenMu(cungCau(d, cuc, s)))), { cuoi: true })), mat.mu, 0.35);
    const lot = M(0x2b3038, D); // lòng mũ
    T(g, luoi([D0.map((d) => trenMu(d, 0.0005)), D0.map((d) => trenMu(cungCau(d, cuc, 0.05), -0.03)), D0.map((d) => trenMu(cungCau(d, cuc, 0.3), -0.034)), D0.map((d) => trenMu(cungCau(d, cuc, 0.7), -0.034))], { cuoi: true }), lot, 0.4);
    const n = vanh.length, vong = vanh.map((p, i) => { // gờ cao su quanh vành
      const t = dv(tru(vanh[(i + 1) % n], vanh[(i + n - 1) % n])), N = D0[i], B = dv(cheo(t, N));
      return Array.from({ length: 6 }, (_, j) => { const a = (j / 6) * PI * 2; return cong(cong(p, N, cos(a) * 0.0068), B, sin(a) * 0.0082); });
    });
    T(g, luoi([...vong, vong[0]]), M(0x23272e, D), 0.4);
    const soc = (z, w, m) => { const ds = Array.from({ length: 19 }, (_, i) => { const a = ((23 + (i / 18) * 195) * PI) / 180; return dv([cos(a), sin(a), z]); }); T(g, dai3(ds.map((d) => trenMu(d, 0.0012)), (i) => ds[i], w, 0.0022), m, 0.35); };
    soc(0, 0.0165, mat.soc);
    for (const s of [-1, 1]) soc(s * 0.155, 0.0042, mat.soc);
    { // lưỡi trai ngắn
      const td = [-46, -34, -20, -7, 7, 20, 34, 46], tren = [], ngoai = [];
      for (const a of td) { const d = huong(a, 23.5 - (abs(a) > 30 ? 1.5 : 0)), p = trenMu(d, 0.003), k = cos((a * PI) / 104); tren.push(p); ngoai.push(cong(p, [cos((a * PI) / 260), -0.2, sin((a * PI) / 260)], 0.046 * k)); }
      const day = (ds, h) => ds.map((p) => cong(p, [0, 1, 0], h));
      T(g, raNgoai(luoi([day(tren, 0.004), day(ngoai, 0.003), day(ngoai, -0.003), day(tren, -0.004)], { kin: false })), M(0x24446e, { roughness: 0.4, side: THREE.DoubleSide }), 0.5);
    }
    return g;
  }
  const muDoi = dungMu(dau);
  { // quai mũ ôm cằm, khoá xám
    const ds = ngo ? [14, 30, 46, 62, 78, 90].map((a) => { const d = dv([0.2 + a * 0.0012, -sin((a * PI) / 180), cos((a * PI) / 180)]); return d.map((v) => v * (tia(d) + (a < 20 ? 0.014 : 0.006))); }) : [[0.026, -0.05, 0.131], [0.034, -0.088, 0.108], [0.046, -0.124, 0.078], [0.058, -0.147, 0.043], [0.062, -0.157, 0]], q = [...ds, ...ds.slice(0, -1).reverse().map(([x, y, z]) => [x, y, -z])];
    T(muDoi, dai3(q, (i) => dv([0.25, q[i][1] < -0.14 ? -1 : -0.35, q[i][2] * 9]), 0.0072, 0.004), mat.cao, 0.5);
  }

  // ==================== KHĂN, NÓN, RIA ====================
  const khan = nhom(dau);
  if (K.khan) {
    const cuc = huong(180, 66), base = (n, day) => raNgoai(luoi([0, 0.1, 0.27, 0.46, 0.66, 0.85].map((s, i) => VIEN_TOC.map(([t, f], j) => { const d = cungCau(huong(t, f), cuc, s); return d.map((v) => v * (tia(d) + (i ? n + (bam(i, j) - 0.5) * day : 0.002))); })), { cuoi: true }));
    T(khan, base(0.009, 0.004), mat.toc, 0.8);
    const lot = (f, m) => T(khan, raNgoai(luoi([f, f + 12, f + 26, 72, 84].map((g) => Array.from({ length: 20 }, (_, i) => { const d = huong(i * 18, g - 9 * (1 - cos((i * 18 * PI) / 180)) * (g < 60 ? 1 : 0)); return d.map((v) => v * (tia(d) + 0.0195)); })), { cuoi: true })), m, 0.7);
    for (const s of [-1, 1]) T(khan, raNgoai(luoi([[s * 66, 20], [s * 69, 6], [s * 72, -8], [s * 74, -18]].map(([t, f], i) => { const d = huong(t, f), P = d.map((v) => v * (tia(d) + 0.006)), B = dv(cheo([0, 1, 0], d)), w = [0.016, 0.015, 0.011, 0.002][i]; return [cong(P, B, w), cong(P, d, w * 0.5), cong(P, B, -w), cong(P, d, -0.006)]; }), { dau: true, cuoi: true })), mat.toc, 0.7);
    /** Cuộn vải quấn quanh đầu: góc cao phía trước, phía sau, độ nhô, cỡ. */
    const cuon = (f0, f1, nho, ry, rn, m, pha = 0) => { const n = 40, v = Array.from({ length: n }, (_, i) => {
      const t = (i / n) * 360, f = lerp(f1, f0, 0.5 + 0.5 * cos((t * PI) / 180)) + 2.2 * sin((t * PI) / 60 + pha), d = huong(t, f), P = d.map((q) => q * (tia(d) + nho)), len = dv(cong([0, 1, 0], d, -d[1])), k = 1 + 0.1 * sin(t * 0.21 + pha * 2) + (bam(i, pha) - 0.5) * 0.1;
      return Array.from({ length: 8 }, (_, j) => { const a = (j / 8) * PI * 2; return cong(cong(P, d, cos(a) * rn * k), len, sin(a) * ry * k); });
    }); return T(khan, luoi([...v, v[0]]), m, 0.6); };
    if (K.khan === 'riu') { // khăn đầu rìu: hai vòng xoắn, nút thắt có hai tai chĩa lên
      cuon(33, 8, 0.012, 0.019, 0.02, mat.khan, 0); cuon(41, 17, 0.013, 0.016, 0.017, mat.khan2, 1.4);
      const N = [0.147, 0.113, 0.035]; T(khan, khoiNgang([[-0.021, 0, 0.012, 0.018], [0, 0, 0.022, 0.03], [0.021, 0, 0.012, 0.018]], 0.8, 8), mat.khan, 0.7).position.set(...N);
      for (const [dz, dy, cong2] of [[0.05, 0.105, 0.03], [-0.035, 0.12, -0.02]]) T(khan, dai3([0, 0.3, 0.6, 0.85, 1].map((u) => [N[0] + 0.012 * sin(u * 3), N[1] + dy * u, N[2] + dz * u + cong2 * u * u]), () => [1, 0.2, 0], (u) => 0.021 * sin(PI * kep(u * 0.8 + 0.16)) + 0.002, 0.009), mat.khan, 0.7);
    } else if (K.khan === 'cham') { // khăn chàm quấn nhiều lớp
      lot(30, mat.khan2); cuon(31, 4, 0.012, 0.022, 0.021, mat.khan, 0); cuon(43, 18, 0.02, 0.021, 0.022, mat.khan2, 0.9); cuon(56, 34, 0.017, 0.022, 0.021, mat.khan, 2.1);
      T(khan, raNgoai(luoi([50, 62, 74, 84].map((f) => Array.from({ length: 16 }, (_, i) => { const d = huong(i * 22.5, f); return d.map((v) => v * (tia(d) + 0.026)); })), { cuoi: true })), mat.khan2, 0.7);
      cuon(37, 11, 0.0325, 0.0034, 0.004, M(0xc8455a), 0.4);
      for (const s of [-1, 1]) T(khan, raNgoai(luoi([[s * 6, 40, 0.012], [s * 24, 32, 0.02], [s * 46, 21, 0.017], [s * 62, 4, 0.004]].map(([t, f, w]) => { const d = huong(t, f), P = d.map((v) => v * (tia(d) + 0.01)), B = [0, 1, 0]; return [cong(P, B, w), cong(P, d, 0.009), cong(P, B, -w), cong(P, d, -0.005)]; }), { dau: true, cuoi: true })), mat.toc, 0.6);
    } else if (K.khan === 'non') {
      const g = nhom(khan, [-0.012, 0.115, 0]); g.rotation.z = K.nghiengNon ?? 0.1;
      const non = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.2, 28, 5, true), M(K.mauKhan, { flatShading: true, ...D })); non.position.y = 0.075; non.castShadow = true; g.add(non);
      for (const [y, r2] of [[-0.024, 0.29], [0.03, 0.212], [0.08, 0.139]]) { const v = new THREE.Mesh(new THREE.TorusGeometry(r2, 0.004, 5, 32), mat.khan2); v.rotation.x = PI / 2; v.position.y = y; g.add(v); }
    }
  }
  if (K.hoaTai) for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.0175, 0.0032, 6, 20), mat.bac); v.position.set(-0.012, -0.062, s * 0.128); v.castShadow = true; dau.add(v); }
  if (K.ria) { // ria mép vểnh
    const mr = M(K.ria);
    for (const s of [-1, 1]) T(dau, dai3([[0.127, -0.083, s * 0.003], [0.13, -0.086, s * 0.016], [0.124, -0.09, s * 0.031], [0.114, -0.087, s * 0.045], [0.106, -0.076, s * 0.054]], () => [1, 0, 0], (u) => lerp(0.0085, 0.0012, u ** 1.4), 0.006), mr, 0.6);
    T(dau, dai3([[0.106, -0.15, 0], [0.112, -0.172, 0], [0.108, -0.2, 0.003]], () => [1, 0, 0], (u) => lerp(0.011, 0.001, u), 0.007), mr, 0.6);
  }

  // ==================== THÂN ====================
  T(pelvisGroup, khoiNgang([[-0.128, 0, 0.05, 0.07], [-0.098, 0, 0.09, 0.122], [-0.05, 0, 0.108, 0.15], [-0.005, 0, 0.1, 0.14], [0.05, 0, 0.07, 0.1]], 0.86, 14), mat.quan, 0.7);
  T(torsoPivot, khoiNgang([[0.39, -0.003, 0.054, 0.056], [0.45, -0.003, 0.052, 0.054], [0.5, 0.001, 0.046, 0.048], [0.555, 0.008, 0.045, 0.046], [0.6, 0.012, 0.044, 0.044]], 1, 10), mat.da, 0.45);
  if (K.kieuAo === 'somi') { const v = [[0.464, 0.067, 0.077], [0.482, 0.0645, 0.0725], [0.485, 0.058, 0.064], [0.468, 0.056, 0.061]].map(([y, rx, rz]) => bauDuc(y, 0, rx, rz, 1, 16, 0.5).map(trung(0.032, 0, rx))); T(torsoPivot, raNgoai(luoi([...v, v[0]])), mat.coThun, 0.5); }
  /** Vạt áo né đùi và hông: [góc gập hông trái, phải (rad, dương là chân đưa ra trước), phần sau chạm đất khi ngồi, độ cúi của lưng]. */
  let gap = [0, 0, 0, 0];
  const bien = ([x, y, z], day = 0.012) => {
    const k = ss(0.07, -0.13, y);
    if (!k) return [x, y, z];
    const [tr, ph, g, cui] = gap, goc = lerp(tr, ph, ss(-0.05, 0.05, z)), c = cos(Math.atan2(z, x)), d = c < 0 ? -1 : 1, c1 = max(0, c) ** 0.7;
    const f = goc > 0 ? ss(0.55, 1.45, goc) : 0, co = (r, w, z0) => r * Math.sqrt(max(0, 1 - ((abs(z) - z0) / w) ** 2)), can = (a, y0, r) => max(0, y0 - y) * Math.tan(a) + r / cos(a) + day;
    const ra = max(0, max(can(kep(goc * d, 0, 0.62), -0.056, co(0.1, 0.092, 0.088)), can(kep(cui * d, 0, 0.5), 0, co(0.106, 0.16, 0))) - abs(x)) * ss(0, 0.3, abs(c)) * ss(0.02, -0.04, y);
    let X = x + d * ra * (d > 0 ? 1 - 0.6 * f : 1) + f * c1 * k * 0.05 + g * min(0, c) * k * 0.03;
    if (goc > 1.2) X = lerp(X, x * 0.7, ss(1.2, 1.8, goc) * c1 * k); // gập sâu: vạt trước rúc vào bụng, đùi che
    return [X, y + f * c1 * k * 0.135 + g * (0.35 + 0.65 * max(0, -c)) * k * 0.08, z];
  };
  const NEP = (a, y) => { const k = ss(0.12, -0.15, y); return (sin(a * 3 + 1.3) * 0.0055 + sin(a * 7 + 0.4) * 0.0042) * k + sin(a * 5 + y * 21) * 0.0018; };
  const aoPt = (a, y, off = 0) => { const [, cx, rx, rz] = tra(AO, y), o = off + NEP(a, y); return bien([cx + mu(cos(a), P_AO) * (rx + o), y, mu(sin(a), P_AO) * (rz + o)], 0.025 + o); };
  const vai = []; // các mảng vải cần tính lại khi gập người
  const vaiAo = (dung, m, k, o) => { const L = o.dau ? raNgoai(luoi(dung(), o)) : luoi(dung(), o), msh = T(torsoPivot, L, m, k); vai.push(() => { L.V.set(luoi(dung(), o).V); msh.geometry.userData.lam(); }); return msh; };
  if (K.kieuAo === 'somi') {
  vaiAo(() => THUN.map(([y, cx, rx, rz, dip = 0]) => bauDuc(y, cx, rx, rz, P_AO, 16, 0.5).map(trung(dip, cx, rx))), mat.thun, 0.62, { dau: true, cuoi: true });
  const goc = (i, j, N) => AO[i][4] + ((PI * 2 - 2 * AO[i][4]) * j) / N;
  vaiAo(() => AO.map(([y], i) => { const v = Array.from({ length: 21 }, (_, j) => aoPt(goc(i, j, 20), y)); return [aoPt(goc(i, 0, 20) + 0.02, y, -0.011), ...v, aoPt(goc(i, 20, 20) - 0.02, y, -0.011)]; }), mat.ao, 0.72, { kin: false });
  for (const s of [-1, 1]) { // nẹp áo
    const N = AO.slice(0, -1);
    vaiAo(() => N.map(([y, , , , a]) => [[0.0, -0.002], [0.005, 0.0045], [0.17, 0.0045], [0.175, -0.002]].map(([d, o]) => aoPt(s * (a + d), y, o))), mat.vien, 0.7, { kin: false });
  }
  const cuc = [0.36, 0.27, 0.18, 0.09, 0.0, -0.085].map((y) => { const m = T(torsoPivot, khoiNgang([[-0.0018, 0, 0.0078, 0.0078], [0.0018, 0, 0.0066, 0.0066]], 1, 8), mat.cuc, 0.4); return { m, y }; });
  vai.push(() => cuc.forEach(({ m, y }) => { const a = tra(AO, y)[4] + 0.088, p = aoPt(a, y, 0.0062); m.position.set(...p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...dv([cos(a), 0, sin(a)]))); }));
  { // túi ngực trái
    const o = (a, y, d) => aoPt(a, y, d), a0 = -1.0, a1 = -0.73;
    T(torsoPivot, luoi([[0.225, -0.001], [0.226, 0.0055], [0.3, 0.006], [0.301, 0.0085], [0.318, 0.0085], [0.319, -0.001]].map(([y, d]) => [a0, (a0 + a1) / 2, a1].map((a) => o(a, y - (y < 0.23 && a > a0 && a < a1 ? 0.012 : 0), d))), { kin: false }), mat.vien, 0.7);
  }
  { // cổ áo bẻ, hai đầu nhọn xoè trên ngực
    const N = 16, a1 = 0.5, G = Array.from({ length: N + 1 }, (_, j) => a1 + ((PI * 2 - 2 * a1) * j) / N), fr = (a) => ss(1.55, 0.5, min(a, PI * 2 - a));
    const hang = [
      G.map((a) => [cos(a) * 0.064, 0.504 - 0.03 * fr(a), sin(a) * 0.069]), G.map((a) => [cos(a) * 0.071, 0.514 - 0.032 * fr(a), sin(a) * 0.077]),
      G.map((a) => { const s = sign2(a), b = min(a, PI * 2 - a), k = fr(a); return aoPt(s * (b + 0.1 * k), 0.462 - 0.066 * k * k, 0.013); }), G.map((a) => { const s = sign2(a), b = min(a, PI * 2 - a), k = fr(a); return aoPt(s * (b + 0.1 * k), 0.464 - 0.066 * k * k, 0.004); }),
    ];
    function sign2(a) { return a > PI ? -1 : 1; }
    T(torsoPivot, luoi(hang, { kin: false }), mat.vien, 0.7);
  }

  } else { // áo xưa: thân kín, cổ đứng, nẹp giữa (nau) hoặc vạt chéo (cham)
    const V22 = (y, off = 0) => Array.from({ length: 22 }, (_, j) => aoPt(((j + 0.5) / 22) * PI * 2, y, off)), ys = AO.map((q) => q[0]);
    vaiAo(() => ys.map((y) => V22(y)), mat.ao, 0.72, { dau: true, cuoi: true });
    vaiAo(() => [[-0.151, -0.006], [-0.152, 0.006], [-0.118, 0.006], [-0.117, -0.002]].map(([y, o]) => V22(y, o)), mat.vien, 0.7, {});
    const co = [[0.45, 0.08, 0.094], [0.478, 0.073, 0.082], [0.508, 0.067, 0.073], [0.51, 0.06, 0.066], [0.48, 0.058, 0.064]].map(([y, rx, rz]) => bauDuc(y, 0, rx, rz, 1, 16, 0.5).map(([x, yy, z]) => [x, yy - 0.02 * kep(x / rx), z])); T(torsoPivot, luoi(co), mat.vien, 0.6);
    const nep = K.kieuAo === 'cham' ? [[0.02, 0.45], [0.3, 0.425], [0.62, 0.39], [0.95, 0.34], [1.2, 0.27], [1.3, 0.16], [1.32, 0.02], [1.32, -0.14]] : [[0.02, 0.45], [0.02, 0.36], [0.02, 0.24], [0.02, 0.1], [0.02, -0.04], [0.02, -0.146]];
    const nepAo = () => [-1, 1].map((k) => nep.map(([a, y], i) => { const q = nep[min(nep.length - 1, i + 1)], p = nep[max(0, i - 1)], da = q[0] - p[0], dy2 = (q[1] - p[1]) * 6, l = Math.hypot(da, dy2) || 1; return aoPt(a + (k * 0.075 * -dy2) / l, y + (k * 0.0125 * da) / l, 0.0065); }));
    vaiAo(nepAo, mat.vien, 0.6, { kin: false });
    const nut = (K.kieuAo === 'cham' ? [[0.3, 0.425], [0.62, 0.39], [0.95, 0.34]] : [[0.02, 0.36], [0.02, 0.24], [0.02, 0.12]]).map(([a, y]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 10, 8), K.kieuAo === 'cham' ? mat.bac : mat.dai); torsoPivot.add(m); return { m, a, y }; });
    vai.push(() => nut.forEach(({ m, a, y }) => m.position.set(...aoPt(a, y, 0.012))));
    if (K.dai !== null) {
      vaiAo(() => [[0.012, 0.002], [0.014, 0.013], [0.036, 0.016], [0.058, 0.013], [0.06, 0.002]].map(([y, o]) => V22(y, o)), mat.dai, 0.6, {});
      const that = nhom(torsoPivot), p0 = aoPt(-0.42, 0.036, 0.02); that.position.set(...p0);
      T(that, khoiNgang([[-0.02, 0, 0.012, 0.018], [0, 0, 0.017, 0.026], [0.02, 0, 0.012, 0.018]], 0.8, 8), mat.dai, 0.7);
      for (const [dz, l] of [[-0.02, 0.13], [0.016, 0.1]]) T(that, dai3([0, 0.35, 0.7, 1].map((u) => [0.012 + 0.012 * sin(u * 3), -l * u, dz * u * 1.6]), () => [1, 0, 0], () => 0.013, 0.005), mat.dai, 0.6);
    }
    if (K.vongBac) { const v = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.0065, 8, 36), mat.bac); v.position.set(0.018, 0.448, 0); v.rotation.set(PI / 2, -0.42, 0); v.castShadow = true; torsoPivot.add(v); }
    if (K.va) for (const [a, y, w, m] of [[-0.75, 0.2, 0.11, K.va], [0.6, -0.04, 0.12, K.vien]]) vaiAo(() => [-1, 0, 1].map((i) => [-1, 0, 1].map((j) => aoPt(a + j * w, y + i * 0.032, 0.004))), M(m, D), 0.7, { kin: false });
  }

  // ==================== BA LÔ ====================
  const balo = nhom(torsoPivot);
  {
    T(balo, khoiNgang([[0.02, -0.2, 0.052, 0.1], [0.05, -0.205, 0.075, 0.13], [0.2, -0.212, 0.084, 0.138], [0.34, -0.205, 0.077, 0.13]], 0.55, 16, 0.5), mat.balo, 0.8);
    T(balo, khoiNgang([[0.325, -0.205, 0.083, 0.137], [0.375, -0.2, 0.08, 0.133], [0.42, -0.188, 0.062, 0.112], [0.44, -0.178, 0.034, 0.075]], 0.6, 16, 0.5), mat.balo2, 0.8);
    T(balo, khoiNgang([[0.07, -0.292, 0.018, 0.078], [0.09, -0.296, 0.026, 0.09], [0.2, -0.296, 0.026, 0.09], [0.215, -0.292, 0.018, 0.082]], 0.5, 12, 0.5), mat.balo2, 0.8);
    T(balo, khoiNgang([[0.225, -0.294, 0.007, 0.062], [0.241, -0.294, 0.007, 0.062]], 0.4, 8, 0.5), mat.cam, 0.8);
    T(balo, dai3([[-0.16, 0.435, 0.03], [-0.155, 0.468, 0.024], [-0.155, 0.468, -0.024], [-0.16, 0.435, -0.03]], () => [0, 1, 0], 0.008, 0.007), mat.quai, 0.6);
    for (const s of [-1, 1]) {
      const p = [[-0.135, 0.405, s * 0.092], [-0.07, 0.452, s * 0.099], [0.01, 0.4635, s * 0.103], [0.07, 0.442, s * 0.107], ...[[0.86, 0.39], [0.8, 0.31], [0.86, 0.22], [1.06, 0.14], [1.45, 0.095], [2.05, 0.08]].map(([a, y]) => aoPt(s * a, y, 0.009)), [-0.15, 0.075, s * 0.11]];
      const D1 = Array.from({ length: 19 }, (_, i) => muot(p, i / 18));
      T(balo, dai3(D1, (i) => { const [x, y, z] = D1[i]; return y > 0.4 ? dv([x * 3, 1, z * 0.6]) : dv([x, 0, z * 0.75]); }, (u) => lerp(0.021, 0.013, ss(0.5, 0.75, u)), 0.009), mat.quai, 0.6);
    }
  }

  balo.visible = K.balo;
  // ==================== TAY, CHÂN ====================
  function dungBanTay(s) {
    const g = nhom(than), xt = (x, y, z) => [x, y, s * z];
    g.scale.setScalar(CO_TAY);
    const cat = (x, w, h, y = 0) => [[1, 0.35], [0.72, 1], [-0.72, 1], [-1, 0.35], [-1, -0.45], [-0.7, -1], [0.7, -1], [1, -0.45]].map(([a, b]) => xt(x, y + b * h, a * w));
    T(g, raNgoai(luoi([cat(-0.018, 0.0205, 0.0168), cat(0.01, 0.0232, 0.0168), cat(0.034, 0.0325, 0.0165), cat(0.06, 0.0378, 0.0148), cat(0.082, 0.0365, 0.0115)], { dau: true, cuoi: true })), mat.da, 0.5);
    const dot = (cha, l, r0, r1) => T(cha, raNgoai(luoi([[-0.35 * r0, 0.72 * r0], [0, r0], [l, r1], [l + r1 * 0.62, r1 * 0.6]].map(([x, r]) => Array.from({ length: 6 }, (_, j) => { const a = (j / 6) * PI * 2; return [x, cos(a) * r, sin(a) * r * 1.14]; })), { dau: true, cuoi: true })), mat.da, 0.5);
    const ngon = [[-0.0275, 0.034, 0.03, 0.0098], [-0.0092, 0.038, 0.033, 0.0102], [0.0092, 0.035, 0.031, 0.0098], [0.0268, 0.028, 0.025, 0.0088]].map(([z, a, b, r], i) => { const p = nhom(g, xt(0.081, 0.0008, z)); dot(p, a, r, r * 0.92); const q = nhom(p, [a, 0, 0]); dot(q, b, r * 0.92, r * 0.76); return { p, q, i }; });
    const c1 = nhom(g, xt(0.021, -0.004, -0.0235)), c2 = nhom(c1, [0.036, 0, 0]);
    dot(c1, 0.036, 0.0128, 0.0112); dot(c2, 0.03, 0.0112, 0.0085);
    const X = new THREE.Vector3(1, 0, 0), q1 = new THREE.Quaternion();
    return {
      g,
      dat(kieu) {
        const k = KIEU[kieu];
        for (const { p, q, i } of ngon) { const m = k.tro && i === 0 ? 0.04 : 1; p.rotation.set(0, -s * (i - 1.5) * k.x, -k.g[0] * m * (1 + (i - 1) * 0.05)); q.rotation.z = -k.g[1] * m; }
        const [a, b] = k.cai.map((v) => new THREE.Vector3(v[0], v[1], v[2] * s).normalize());
        c1.quaternion.setFromUnitVectors(X, a);
        q1.setFromUnitVectors(X, b);
        c2.quaternion.copy(c1.quaternion).invert().multiply(q1);
      },
    };
  }
  function dungGiay(s) {
    const g = nhom(than);
    if (ngo) g.scale.set(1.16, 1, 1.16);
    const de = [[0.18, 0.004], [0.163, 0.032], [0.126, 0.049], [0.076, 0.048], [0.022, 0.04], [-0.032, 0.037], [-0.068, 0.027], [-0.081, 0], [-0.068, -0.027], [-0.032, -0.035], [0.022, -0.035], [0.076, -0.04], [0.126, -0.044], [0.163, -0.03]];
    const v = (f, fz, y) => de.map(([x, z]) => [-0.012 + (x + 0.012) * f, y(-0.012 + (x + 0.012) * f), z * fz * s]), mui = (x) => ss(0.1, 0.18, x) * 0.012;
    T(g, raNgoai(luoi([v(0.96, 0.95, (x) => -0.084 + mui(x)), v(1.01, 1.02, (x) => -0.076 + mui(x) * 0.8), v(1.0, 1.0, () => -0.056), v(0.96, 0.95, () => -0.053)], { dau: true, cuoi: true })), mat.de, 0.7);
    const than2 = (a, b, fz, ya, yb) => de.map(([x, z]) => { const k = (x + 0.081) / 0.261; return [lerp(a, b, k), lerp(ya, yb, ss(0.25, 0.8, k)), z * fz * s]; });
    T(g, raNgoai(luoi([than2(-0.078, 0.171, 0.97, -0.056, -0.056), than2(-0.079, 0.167, 0.97, -0.026, -0.038), than2(-0.076, 0.128, 0.88, 0, -0.018), than2(-0.069, 0.068, 0.92, 0.022, 0.014), than2(-0.052, 0.054, 0.76, 0.024, 0.02)], { dau: true, cuoi: true })), mat.giay, 0.7);
    for (const b of [-1, 1]) T(g, dai3([[0.088, -0.05, b * 0.046], [0.05, -0.034, b * 0.0435], [0.012, -0.022, b * 0.038]].map(([x, y, z]) => [x, y, z * s * (b * s > 0 ? 1 : 1)]), () => [0, 0.25, b * s], 0.0075, 0.0035), mat.nhan, 0.6);
    T(g, khoiNgang([[-0.04, -0.079, 0.005, 0.014], [0.0, -0.0762, 0.005, 0.0135], [0.016, -0.0715, 0.005, 0.012]], 0.6, 8), mat.nhan, 0.6);
    for (const [x, y] of [[0.079, 0.0105], [0.096, 0.0], [0.113, -0.0105]]) { const m = T(g, khoiNgang([[-0.0025, 0, 0.0045, 0.021], [0.0025, 0, 0.0045, 0.021]], 0.5, 8), mat.day, 0.6); m.position.set(x, y, 0); m.rotation.z = -0.56; }
    return g;
  }
  if (K.giayVai) { mat.giay.color.set(K.giayVai); mat.nhan.color.set(K.giayVai); mat.day.color.set(K.giayVai); mat.de.color.set(0xd9d2c0); }
  function dungChan(s) { // bàn chân trần
    const g = nhom(than); g.scale.setScalar(1.18);
    const de = [[0.128, 0.006], [0.12, 0.034], [0.09, 0.044], [0.04, 0.036], [-0.02, 0.03], [-0.058, 0.026], [-0.074, 0], [-0.058, -0.026], [-0.02, -0.028], [0.04, -0.03], [0.09, -0.036], [0.12, -0.026]];
    const v = (a, b, fz, ya, yb) => de.map(([x, z]) => { const k = (x + 0.074) / 0.202; return [lerp(a, b, k), lerp(ya, yb, ss(0.2, 0.85, k)), z * fz * s]; });
    T(g, raNgoai(luoi([v(-0.066, 0.12, 0.92, -0.071, -0.071), v(-0.074, 0.128, 1, -0.058, -0.06), v(-0.072, 0.118, 0.95, -0.03, -0.046), v(-0.056, 0.07, 0.85, 0, -0.018), v(-0.04, 0.036, 0.8, 0.02, 0.012)], { dau: true, cuoi: true })), mat.da, 0.45);
    [[0.034, 0.0165, 0.128], [0.012, 0.012, 0.133], [-0.007, 0.0112, 0.129], [-0.023, 0.0104, 0.122], [-0.036, 0.0095, 0.112]].forEach(([z, r0, x]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r0, 10, 8), mat.da); m.position.set(x, -0.059, -z * s); m.scale.set(1.35, 0.9, 1); m.castShadow = true; g.add(m); });
    return g;
  }
  const DAI_TAY = K.tay === 'dai', MOC = K.quanLung;
  const chi = (s) => ({
    tay: taoOng(THREE, than, mat.da, [[0.5, 0.041], [0.8, 0.0405], [1, 0.039], [1.14, 0.0405], [1.36, 0.0375], [1.66, 0.0305, 0.0315], [1.88, 0.0235, 0.0275], [2.0, 0.0205, 0.0245]].map(([u, ...r]) => [u, ...r.map((v) => v * KT)]), { n: 8, k: 0.45 }),
    ao: taoOng(THREE, than, mat.ao, DAI_TAY ? [[-0.21, 0.016], [-0.155, 0.04], [-0.06, 0.0575], [0.08, 0.0635], [0.4, 0.062], [0.75, 0.058], [1, 0.056], [1.25, 0.056], [1.5, 0.056], [1.62, 0.056]] : K.tay === 'xan' ? [[-0.21, 0.016], [-0.155, 0.04], [-0.06, 0.0575], [0.08, 0.0635], [0.4, 0.063], [0.75, 0.06], [1, 0.058], [1.16, 0.058]] : [[-0.21, 0.016], [-0.155, 0.04], [-0.06, 0.0575], [0.08, 0.0635], [0.36, 0.067], [0.66, 0.0715], [0.78, 0.073]], { n: 9, k: 0.72, cuoi: false }),
    gau: taoOng(THREE, than, mat.vien, DAI_TAY ? [[1.5, 0.054], [1.505, 0.0605], [1.67, 0.0625], [1.675, 0.058], [1.66, 0.03]] : K.tay === 'xan' ? [[1.0, 0.055], [1.005, 0.065], [1.2, 0.067], [1.205, 0.061], [1.19, 0.034]] : [[0.655, 0.07], [0.66, 0.0755], [0.79, 0.0775], [0.795, 0.073], [0.79, 0.042 * KT]], { n: 9, k: 0.7, dau: false }),
    quan: taoOng(THREE, than, mat.quan, MOC ? [[-0.225, 0.03, 0.03], [-0.17, 0.064, 0.06], [-0.07, 0.09, 0.08], [0.12, 0.1, 0.087], [0.36, 0.094, 0.085], [0.64, 0.086, 0.08], [0.86, 0.081, 0.077], [1, 0.08, 0.076], [1.14, 0.08, 0.076]] : [[-0.225, 0.03, 0.03], [-0.17, 0.064, 0.06], [-0.07, 0.09, 0.08], [0.12, 0.099, 0.0855], [0.36, 0.091, 0.082], [0.64, 0.08, 0.0755], [0.86, 0.0725, 0.069], [1, 0.071, 0.067, 0.002], [1.14, 0.0685, 0.066], [1.4, 0.069, 0.064, -0.004], [1.7, 0.066, 0.063], [1.8, 0.0655, 0.063]], { n: 10, k: 0.72, cuoi: false }),
    lai: taoOng(THREE, than, mat.gau, MOC ? [[1.04, 0.077], [1.045, 0.085], [1.2, 0.087], [1.205, 0.08], [1.19, 0.045]] : [[1.7, 0.064, 0.061], [1.705, 0.0705, 0.0675], [1.845, 0.0725, 0.069], [1.85, 0.067, 0.064], [1.845, 0.036]], { n: 10, k: 0.7, dau: false }),
    tat: taoOng(THREE, than, K.chanTran ? mat.da : mat.tat, MOC ? [[1.08, 0.046], [1.25, 0.051], [1.45, 0.05], [1.7, 0.04], [1.92, 0.034], [2.07, 0.037]] : [[1.7, 0.037], [1.95, 0.036], [2.06, 0.038]], { n: 9, k: 0.45 }),
    ban: dungBanTay(s), giay: K.chanTran ? dungChan(s) : dungGiay(s),
  });
  const L = { left: chi(-1), right: chi(1) };
  const dongHo = [taoOng(THREE, than, mat.may, [[1.8, 0.029, 0.031], [1.805, 0.0315, 0.0335], [1.885, 0.0295, 0.0315], [1.89, 0.026, 0.029]].map(([u, ...r]) => [u, ...r.map((v) => v * KT)]), { n: 8, k: 0.6 })]; // đồng hồ tay trái

  if (!K.dongHo) dongHo[0].visible = false;
  // điện thoại: cạnh dài theo X, mặt sau quay về +Y, màn hình quay về -Y
  const phone = nhom(than);
  T(phone, khoiNgang([[-0.0048, 0, 0.079, 0.0385], [0.0048, 0, 0.079, 0.0385]], 0.32, 16, 0.5), mat.may, 0.7);
  T(phone, khoiNgang([[-0.0056, 0, 0.0745, 0.0345], [-0.005, 0, 0.0745, 0.0345]], 0.3, 16, 0.5), mat.manHinh, 0.9);
  T(phone, khoiNgang([[0.0045, 0.052, 0.017, 0.016], [0.0078, 0.052, 0.0155, 0.0145]], 0.4, 12, 0.5), M(0x3a414c, { roughness: 0.4 }), 0.7).position.z = -0.014;

  // ==================== DÁNG ====================
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]), X4 = new THREE.Matrix4(), MT = new THREE.Matrix4(), MD = new THREE.Matrix4();
  const quay = (q, F, P) => { const x = dv(F), y0 = tru([0, 0, 0], P), y = dv(cong(y0, x, -cham(y0, x))), z = cheo(x, y); q.setFromRotationMatrix(X4.makeBasis(v3(x), v3(y), v3(z))); };
  let ground = () => 0, doiMu = false, haK = 1, lem = false;

  /** Đặt khung xương khi đã biết hông, ngực, bàn chân; tay: {T: điểm lòng bàn tay, F, P, kieu, neo, cho}. */
  function dungKhung({ tayDat, chanDat, gapThem = 0 }) {
    pelvisGroup.updateMatrix(); torsoPivot.updateMatrix(); headPivot.updateMatrix();
    MT.multiplyMatrices(pelvisGroup.matrix, torsoPivot.matrix);
    MD.multiplyMatrices(MT, headPivot.matrix);
    const len = new THREE.Vector3(0, 1, 0).transformDirection(MT).toArray(), truoc = new THREE.Vector3(1, 0, 0).transformDirection(MT).toArray(), g = [0, 0, gapThem, Math.round(-torsoPivot.rotation.z * 40) / 40];
    for (const side of ['left', 'right']) {
      const s = side === 'left' ? -1 : 1, l = L[side];
      // chân
      const { an, goc: ga, xoe, cho } = chanDat(side, s), hip = v3([HONG[0], HONG[1], s * HONG[2]]).applyMatrix4(pelvisGroup.matrix), kn = khop2(THREE, hip, v3(an), DUI, CANG, v3(cho).normalize());
      const A = hip.toArray(), E = kn.toArray(), tr = dv(tru(an, A)), uon = dv(cong(tru(E, A), tr, -cham(tru(E, A), tr)));
      for (const o of ['quan', 'lai', 'tat']) l[o].userData.dat(A, E, an, uon);
      l.giay.position.set(...an); l.giay.rotation.set(0, -s * xoe, ga);
      g[s < 0 ? 0 : 1] = Math.round(Math.atan2(cham(tru(E, A), truoc), -cham(tru(E, A), len)) * 40) / 40;
      // tay
      const sh = v3([VAI[0], VAI[1], s * VAI[2]]).applyMatrix4(MT), td = tayDat(side, s), pole = v3(td.cho).normalize(), h = CO_TAY;
      let F = td.F;
      if (!F) { const e = khop2(THREE, sh, v3(td.T), CT, CG + LONG, pole); F = dv(tru(td.T, e.toArray())); }
      const neo = td.neo ?? [LONG / h, 0], Pn = dv(cong(td.P, dv(F), -cham(td.P, dv(F))));
      let W = v3(cong(cong(td.T, dv(F), -neo[0] * h), Pn, -neo[1] * h));
      const voi = W.clone().sub(sh), xa = CT + CG - 0.004;
      if (voi.length() > xa) W = sh.clone().addScaledVector(voi.normalize(), xa);
      const el = khop2(THREE, sh, W, CT, CG, pole), a = sh.toArray(), e = el.toArray(), b = W.toArray(), t = dv(tru(b, a)), u2 = dv(cong(tru(e, a), t, -cham(tru(e, a), t)));
      for (const o of ['tay', 'ao', 'gau']) l[o].userData.dat(a, e, b, u2);
      if (s < 0) for (const o of dongHo) o.userData.dat(a, e, b, u2);
      l.ban.g.position.copy(W); quay(l.ban.g.quaternion, F, td.P); l.ban.dat(td.kieu);
    }
    if (!vai.xong || g.some((v, i) => v !== gap[i])) { gap = g; vai.xong = true; for (const c of vai) c(); }
  }
  function datMat({ t, expression, eyeLookY, eyeLookZ, mieng = null, ha = 1, xu = 0, sao = 0, chop = 1 }) {
    matNgo?.({ expression, nhinZ: eyeLookZ * 1.6, nhinY: eyeLookY * 1.6, chop: chop * chopMat(t + (K.lechChop ?? 0)), xu, sao });
    matVe.ve({ expression, mieng, ha: haK * ha, lem });
    muDoi.visible = tocMu.visible = doiMu && !K.khan; tocDai.visible = !doiMu && !K.khan; tai.visible = !doiMu || Boolean(K.khan);
  }

  /** Dáng tự do, cùng tham số với taoNam cũ; thêm ban: {left|right: 'tha'|'nam'|'xoe'|'chong'...}, headRoll. */
  function dang({
    t = 0, expression = 'happy', visorUp = 1, headYaw = 0, headPitch = 0, headRoll = 0, nod = 0, eyeLookY = 0, eyeLookZ = 0,
    pelvis = [0, 0.892, 0], pelvisLean = 0, pelvisYaw = 0, lean = -0.02, twist = 0, roll = 0,
    hands = {}, elbows = {}, feet = {}, knees = {}, phone: dt = null, thumb = null, gioiHan = 9, ban = {}, gapThem = 0, mieng = null, ha = 1, xu = 0, sao = 0, chop = 1,
  } = {}) {
    const dat = (o, f) => ({ left: o.left ?? f(-1), right: o.right ?? f(1) }), kh = (y) => kep(y, -gioiHan, gioiHan);
    ban = { left: ban.left ?? null, right: ban.right ?? null };
    hands = dat(hands, (s) => [0.045 + pelvis[0], pelvis[1] - 0.112, s * 0.232]); elbows = dat(elbows, (s) => [-0.9, -0.2, s * 0.3]);
    knees = dat(knees, (s) => [0.95, 0.12, s * 0.22]); feet = dat(feet, (s) => [s > 0 ? 0.03 : -0.02, 0, s * 0.118, 0, 0.16]);
    api.spec = { t, expression, visorUp, headYaw, headPitch, headRoll, nod, eyeLookY, eyeLookZ, pelvis, pelvisLean, pelvisYaw, lean, twist, roll, hands, elbows, feet, knees, phone: dt, thumb, gioiHan, ban, gapThem, mieng, ha, xu, sao, chop };
    pelvisGroup.position.set(...pelvis); pelvisGroup.rotation.set(0, pelvisYaw, pelvisLean);
    torsoPivot.position.set(0, 0.032, 0); torsoPivot.rotation.set(roll, twist, lean);
    headPivot.rotation.set(headRoll, headYaw, headPitch - (nod ? abs(sin(t * 6.5)) * 0.22 * nod : 0));
    phone.visible = Boolean(dt);
    const trongNguc = (p) => v3(p).applyMatrix4(MT).toArray(), huongNguc = (d) => v3(d).transformDirection(MT).toArray(), trongDau = (p) => v3(p).applyMatrix4(MD).toArray(), huongDau = (d) => v3(d).transformDirection(MD).toArray();
    dungKhung({
      gapThem,
      chanDat: (side, s) => {
        const q = feet[side], [fy, fa] = banChan((d) => kh(ground(q[0] + d, q[2])), 0.07, 0.17), dinh = max(0, 1 - q[1] * 12);
        return { an: [q[0], 0.084 + q[1] + fy, q[2]], goc: (q[3] ?? 0) + fa * dinh, xoe: q[4] ?? 0.12, cho: knees[side] };
      },
      tayDat: (side, s) => {
        const H = hands[side], cho = elbows[side], vao = huongNguc([0, 0, -s]);
        if (dt === 'tai' && s > 0) { // áp điện thoại vào tai phải
          const C = trongDau(ngo ? [0.026, Y_DAU - 0.045, 0.2] : [0.022, 0.118, 0.158]), F = huongDau([-0.22, 0.97, 0]), P = huongDau([0.05, 0.1, -1]);
          phone.position.set(...C); quay(phone.quaternion, F, P);
          return { T: C, F, P, kieu: 'cam', neo: [0.078, 0.027], cho: [0.42, -0.86, 0.34] };
        }
        if (dt === 'chup' && thumb !== side) {
          const mat = trongDau([0.1, Y_DAU - 0.02, 0]), hai = thumb === null, C = hai ? cong(hands.left, hands.right).map((v) => v / 2) : H, ve = dv(tru(mat, C)); // hướng về mặt Nam
          if (hai) { // hai tay cầm ngang máy
            if (s > 0) { phone.position.set(...C); quay(phone.quaternion, [0, 0, 1], ve); }
            return { T: cong(C, [0, 0, s], 0.062), F: dv([0.5, 0.86, -s * 0.1]), P: dv([0.1, -0.1, -s]), kieu: 'cam', neo: [0.066, 0.024], cho };
          }
          const F = dv(cong([0, 1, 0], ve, -ve[1]));
          phone.position.set(...cong(C, F, 0.03)); quay(phone.quaternion, F, ve);
          return { T: C, F, P: ve, kieu: 'cam', neo: [0.062, 0.026], cho };
        }
        if (thumb === side) return { T: H, F: huongNguc([0.94, 0.05, -s * 0.34]), P: vao, kieu: 'like', cho };
        const k = ban[side];
        if (k && typeof k === 'object') return { T: H, cho, P: vao, kieu: 'tha', ...k };
        if (k === 'chong') return { T: H, F: dv([-0.45, -0.12, s * 0.88]), P: [0, -1, 0], kieu: 'xoe', cho };
        if (k === 'nam') return { T: H, F: dv([1, 0, -s * 0.1]), P: [0, -1, 0], kieu: 'nam', neo: [0.07, 0.024], cho };
        if (k === 'xoe' || H[1] > trongNguc(VAI)[1] + 0.16) return { T: H, P: huongNguc([1, 0, 0]), kieu: 'xoe', cho };
        return { T: H, P: cong(vao, [-1, 0, 0], 0.25), kieu: k ?? 'tha', cho };
      },
    });
    datMat({ t, expression, eyeLookY, eyeLookZ, mieng, ha, xu, sao, chop });
  }

  const dy = (lx, lz) => ground(lx, lz);
  let tayNam = null;
  const api = {
    group, dang, than, dau, khan, K,
    /** Điểm miệng trong toạ độ người (cùng hệ với hands). */
    mieng(p = [0.136, -0.108, 0]) { group.updateWorldMatrix(true, true); return than.worldToLocal(dau.localToWorld(new THREE.Vector3(...p))).toArray(); },
    /** Hai bàn tay, để gắn đồ cầm: tâm lòng bàn tay ở khoảng [0.045, -0.03, 0]. */
    banTay: { left: L.left.ban.g, right: L.right.ban.g },
    /** Ám màu da mặt (xanh vì đắng): k = 0..1. */
    mauDa(hex, k) { const t = new THREE.Color(hex), g = new THREE.Color(DA); daMat.color.setRGB(1, 1, 1).lerp(new THREE.Color(t.r / g.r, t.g / g.g, t.b / g.b), k); mat.da.color.copy(g).lerp(t, k); },
    rig: { parts: { pelvisGroup, torsoPivot, headPivot, handPhone: phone } },
    /** Đội (true) hay bỏ mũ (false). Gọi trước khi đặt dáng. */
    mu(on) { doiMu = on; },
    /** Một chiếc mũ rời để treo lên xe; gốc ở tâm mũ. */
    muRoi() { const g = new THREE.Group(); dungMu(g).scale.setScalar(CO_DAU); return g; },
    haMieng(k) { haK = k; },
    /** Lấm bụi đất đỏ: mặt có vệt bụi, quần áo ám màu đất. */
    lamLem(on) { if (on === lem) return; lem = on; for (const [m, goc, k] of BUI) m.color.copy(goc).lerp(DAT, on ? k : 0); },
    /** Tâm khuôn mặt trong toạ độ thế giới. */
    tamMat() { group.updateWorldMatrix(true, true); return dau.localToWorld(new THREE.Vector3(0.02, -0.02, 0)); },
    dat(gy, x, z, yaw) {
      const y0 = gy(x, z);
      group.position.set(x, y0, z);
      group.rotation.set(0, yaw, 0);
      const s = sin(yaw), c = cos(yaw);
      ground = (lx, lz) => gy(x + s * lx - c * lz, z + c * lx + s * lz) - y0;
    },
    dung(o = {}) { const lo = min(0, dy(0.03, 0.118), dy(-0.02, -0.118)); dang({ pelvis: [0, 0.892 + lo, 0], ...o }); },
    /** Đi bộ: s là quãng đường đã đi (m), bàn chân chống không trượt. */
    di(s, { A = 0.25, arm = 1, hands = {}, lean = -0.09, ...o } = {}) {
      const ph = (s / (4 * A)) * PI * 2;
      const foot = (sg) => {
        const p = (((ph + (sg > 0 ? PI : 0)) % (2 * PI)) + 2 * PI) % (2 * PI);
        if (p < PI) return [A * (1 - (2 * p) / PI), 0, sg * 0.092, 0];
        const u = p - PI;
        return [-A * cos(u), sin(u) * 0.1, sg * 0.092, -0.38 * sin(u) * (u < 1.6 ? 1 : -0.5)];
      };
      const f = { left: foot(-1), right: foot(1) }, lo = min(dy(f.left[0], f.left[2]) + f.left[1], dy(f.right[0], f.right[2]) + f.right[1]), sw = cos(ph) * 0.19 * arm;
      dang({
        pelvis: [0, 0.858 + lo + abs(sin(ph)) * 0.022, 0], lean, twist: cos(ph) * 0.09 * arm, feet: f,
        hands: { left: hands.left ?? [0.06 - sw, 0.83 + lo + max(0, -sw) * 0.4, -0.235], right: hands.right ?? [0.06 + sw, 0.83 + lo + max(0, sw) * 0.4, 0.235] }, ...o,
      });
    },
    /** Ngồi phịch xuống đất, hai tay chống sau. */
    ngoi(o = {}) {
      const tay = (x, z) => kep(dy(x, z), -0.12, 0.08) + 0.02, fx = 0.55;
      dang({
        pelvis: [0, 0.105, 0], lean: 0.2, headPitch: -0.1, gioiHan: 0.2, gapThem: 1,
        feet: { left: [fx, 0, -0.2, 0.12, 0.3], right: [fx - 0.1, 0, 0.18, 0.06, 0.25] }, knees: { left: [0.25, 1, -0.28], right: [0.25, 1, 0.22] },
        hands: { left: [-0.31, tay(-0.31, -0.3), -0.3], right: [-0.28, tay(-0.28, 0.31), 0.31] }, elbows: { left: [-0.6, 0.1, -0.5], right: [-0.6, 0.1, 0.5] }, ban: { left: 'chong', right: 'chong' }, ...o,
      });
    },
    goi(o = {}) { api.dung({ phone: 'tai', expression: 'wince', headYaw: 0.05, headRoll: 0.07, ...o }); },
    chup(o = {}) { api.dung({ phone: 'chup', hands: { right: [0.36, 1.5, 0.07], left: [0.36, 1.5, -0.07] }, elbows: { right: [-0.18, -0.95, 0.4], left: [-0.18, -0.95, -0.4] }, ...o }); },
    /** Cưỡi xe: khoá theo nhóm xe, hai tay nắm đúng tay lái. */
    cuoi(xe, { t = 0, expression = 'focused', headYaw = 0, headPitch = 0, headRoll = 0, nod = 0, eyeLookY = 0, eyeLookZ = 0, leanPitch = 0, leanRoll = 0, steer = 0, speed = 0, slopeDeg = 0, leftFootDown = 0, twist = 0, mieng = null, ha = 1, xu = 0, sao = 0, chop = 1, tayRieng = {} } = {}) {
      group.position.copy(xe.group.position); group.quaternion.copy(xe.group.quaternion);
      if (!tayNam) { tayNam = []; xe.bike.root.traverse((o) => { const p = o.geometry?.parameters; if (o.isMesh && p?.radiusTop === 0.0165 && p?.height === 0.122) tayNam.push(o); }); if (tayNam.length !== 2) throw new Error('Không thấy hai tay nắm của xe'); }
      xe.group.updateWorldMatrix(true, true);
      inner.updateWorldMatrix(true, false);
      const dao = inner.matrixWorld.clone().invert(), G = tayNam.map((o) => ({ c: o.getWorldPosition(new THREE.Vector3()).applyMatrix4(dao).toArray(), a: new THREE.Vector3(0, 0, 1).transformDirection(o.matrixWorld).transformDirection(dao).toArray() })).sort((a, b) => a.c[2] - b.c[2]);
      const nghieng = -0.16 - kep(slopeDeg / 12, -1, 1) * 0.14 - kep(speed / 60) * 0.06 - leanPitch;
      pelvisGroup.position.set(-0.245, 0.848 + sin(t * 2.4) * 0.004, 0); pelvisGroup.rotation.set(leanRoll * 0.35, 0, 0);
      torsoPivot.position.set(0.01, 0.032, 0); torsoPivot.rotation.set(leanRoll * 0.55, twist, nghieng);
      headPivot.rotation.set(-leanRoll * 0.35 + headRoll, steer * 0.45 + headYaw, -nghieng * 0.78 - (slopeDeg * PI / 180) * 0.28 + headPitch - (nod ? abs(sin(t * 6.8)) * 0.24 * nod : 0));
      phone.visible = false;
      dungKhung({
        gapThem: 0.35,
        chanDat: (side, s) => { const k = s < 0 ? kep(leftFootDown) : 0; return { an: [lerp(0.115, -0.06, k), lerp(0.374, 0.084, k), s * lerp(0.118, 0.36, k)], goc: 0, xoe: 0.05, cho: k > 0.01 ? [0.84, 0.22, -0.46] : [0.95, 0.24, s * 0.1] }; },
        tayDat: (side, s) => { if (tayRieng[side]) return { P: [0, -1, 0], kieu: 'tha', cho: [-0.4, -0.8, s * 0.5], ...tayRieng[side] }; const { c, a } = G[s < 0 ? 0 : 1], F = dv(cong([1, -0.12, 0], a, -cham([1, -0.12, 0], a))); return { T: c, F, P: [0.1, -1, 0], kieu: 'nam', neo: [0.072, 0.022], cho: [-0.38, -0.82, s * 0.44] }; },
      });
      datMat({ t, expression, eyeLookY, eyeLookZ, mieng, ha, xu, sao, chop });
    },
  };
  api.dung();
  return api;
}
