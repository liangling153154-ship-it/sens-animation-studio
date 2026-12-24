/**
 * Núi Mắt Thần bản đá vôi (thay MatThanPeak của cảnh 02 khi bật công tắc, xem san-khau.mjs).
 * Toạ độ riêng của núi: gốc ở giữa chân núi, y lên trên, +z nhìn về phía bãi cỏ. Đặt trong cảnh 02b tại z = -21 như núi cũ.
 * Không ảnh, không texture; mọi thứ cố định theo seed.
 */
import { clamp, lerp, smoothstep as ss, fbm2D, fbm3D, mulberry32, makeVertexColorMat, colorGeometryFaces } from '/thu-vien-cao-bang/src/cb-geo.mjs';
import { makeMeadowPaint } from '/thu-vien-cao-bang/src/scenes/02b-mat-than-nui-ho-can.mjs';

const { sin, cos, PI, abs, hypot, max, min, atan2, floor, round } = Math;
const Z_NUI = -21, CX = 0.2, CY = 9.75; // tâm lỗ, trùng núi cũ
// Đường viền, từ đỉnh xuống chân. Sườn phải dốc đứng; bên trái có vai núi ngang tầm lỗ.
const PHAI = [[-0.6, 18.6], [0.7, 18.15], [2.1, 17.3], [3.9, 15.4], [4.8, 13.8], [6.2, 11.6], [6.7, 9.2], [7.2, 6.9], [8.8, 5.2], [10.6, 2.9], [12.9, 1.0], [15.4, -0.5]];
const TRAI = [[-0.6, 18.6], [-1.6, 18.2], [-3.0, 17.0], [-3.7, 15.3], [-4.2, 13.4], [-5.2, 12.5], [-8.1, 12.0], [-9.2, 10.4], [-9.8, 8.0], [-11.8, 5.9], [-13.9, 3.5], [-16.3, 1.3], [-18.6, -0.5]];
const SAU = [[-0.5, 11], [0.6, 9.8], [2, 8.5], [4, 7.0], [7, 5.3], [10, 4.2], [14, 3.1], [17, 2.0], [18.6, 0.7]]; // [cao, bề dày nửa trước]
const noi = (ds, k, r, v) => { // nội suy bảng: cột k là biến, cột r là giá trị
  const tang = ds[0][k] < ds.at(-1)[k];
  for (let i = 1; i < ds.length; i++) { const a = ds[i - 1], b = ds[i]; if (tang ? v <= b[k] : v >= b[k]) return lerp(a[r], b[r], clamp((v - a[k]) / (b[k] - a[k] || 1), 0, 1)); }
  return ds.at(-1)[r];
};
const xPhai = (y) => noi(PHAI, 1, 0, y), xTrai = (y) => noi(TRAI, 1, 0, y);
const VIEN = [...PHAI].reverse().concat(TRAI.slice(1));
/** Khoảng cách từ tâm lỗ tới đường viền theo góc. */
function toiVien(th) {
  const c = cos(th), s = sin(th); let xa = 0;
  for (let i = 0; i < VIEN.length; i++) {
    const [ax, ay] = VIEN[i], [bx, by] = VIEN[(i + 1) % VIEN.length], ex = bx - ax, ey = by - ay, det = ex * s - ey * c;
    if (abs(det) < 1e-9) continue;
    const t = (ex * (ay - CY) - ey * (ax - CX)) / det, k = (c * (ay - CY) - s * (ax - CX)) / det;
    if (t > 0 && k >= -1e-6 && k <= 1 + 1e-6) xa = max(xa, t);
  }
  return xa;
}
const rang = (th, bien, seed) => (fbm2D(cos(th) * 3.4 + 7, sin(th) * 3.4 - 2, seed) - 0.5) * bien;
const NHU = { 65: 0.4, 66: 0.18, 71: 0.3, 76: 0.62, 77: 0.28, 78: 0.1, 84: 0.22, 88: 0.55, 89: 0.36, 94: 0.24, 95: 0.42 };
/** Khoảng trời nhìn xuyên qua: cỡ như lỗ cũ, méo nhẹ, mép trên có răng đá. */
function lo(th, si) {
  const s = sin(th), c = cos(th), r = (s < 0 ? 0.72 : 1.08) * 1.9, meo = 1 + 0.05 * sin(2 * th + 0.8) + 0.035 * sin(3 * th + 2.1) + rang(th, 0.16, 411);
  const nhu = s > 0.25 ? (NHU[si] ?? 0) * ss(0.25, 0.6, s) : 0; // nhũ đá rủ
  return [CX - 0.05 + c * 2.38 * meo, CY + 0.02 + s * r * meo * 0.96 - nhu];
}
/** Miệng vòm đá phía trước: rộng và cao hơn khoảng trời. */
function vom(th) {
  const s = sin(th), c = cos(th), k = 1 + rang(th, 0.24, 421) + 0.05 * sin(5 * th + 1);
  return [CX - 0.05 + c * (3.05 + 0.25 * max(0, s)) * k, CY + s * (s < 0 ? 1.27 : 3.55) * k + 0.28 * c * max(0, s)];
}
const gan = (x, y) => { const s = y - CY; return hypot((x - CX) / 3.1, s / (s < 0 ? 1.5 : 3.6)); }; // 1 = mép vòm

// ---------- đá ----------
const KHE = [[3.15, -0.06, 5.2, 16.6, 0.2, 0.62], [4.35, -0.16, 5.5, 15, 0.2, 0.7], [5.2, -0.13, 5.4, 12.5, 0.18, 0.55], [2.0, -0.1, 13.6, 17.8, 0.18, 0.5], [0.35, -0.14, 13.6, 17.9, 0.17, 0.5], [-1.45, 0.1, 13.5, 17.4, 0.2, 0.55], [-3.6, 0.12, 9, 13, 0.18, 0.45], [-5.7, 0.16, 7.2, 11.6, 0.22, 0.6], [-7.0, 0.1, 7.2, 11.3, 0.2, 0.5]]; // khe nứt: x tại y=10, nghiêng, từ, tới, rộng, sâu
const khe = (x, y) => { let r = 0; for (const [x0, ng, a, b, w, d] of KHE) { const dx = x - x0 - ng * (y - 10) - (fbm2D(y * 0.55, x0 * 3, 431) - 0.5) * 0.9; r = max(r, d * Math.exp(-((dx / w) ** 2)) * ss(a, a + 1, y) * ss(b, b - 1, y)); } return r; };
const go = (x, y) => { const v = (y + 0.13 * x + (fbm2D(x * 0.35, y * 0.2, 433) - 0.5) * 1.6) / 2.15; return v - floor(v); }; // 0 = mép dưới một gờ đá nhô, gần 1 = hốc tối ngay dưới gờ trên
const doan = (x, y, a, b, w) => { const [ax, ay] = a, [bx, by] = b, t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1); return ss(w, w * 0.45, hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay))); };
/** 0 = cây phủ, 1 = đá lộ. */
function da(x, y) {
  const g = gan(x, y), n = fbm2D(x * 0.42 + 3, y * 0.34, 441) - 0.5;
  let m = ss(1.75, 1.3, g) * ss(CY - 1.3, CY + 0.2, y); // vành vòm
  m = max(m, doan(x, y, [0.3, 16.6], [1.7, 13.3], 1.35), doan(x, y, [1.7, 13.3], [3.3, 9.4], 1.4)); // vệt trắng từ gần đỉnh xuống bên phải lỗ
  m = max(m, doan(x, y, [3.4, 9.2], [5.3, 5.6], 1.5)); // dải đá phía dưới bên phải
  m = max(m, doan(x, y, [-1.6, 16.3], [-1.9, 14.2], 1.0), 0.9 * doan(x, y, [3.2, 15.8], [4.9, 11.2], 1.15)); // mảng trái đỉnh, sườn dốc đứng
  m = max(m, doan(x, y, [-6.4, 11.2], [-7.6, 8.0], 1.9), 0.8 * doan(x, y, [5.3, 10.4], [5.9, 7.4], 0.95)); // vách dưới vai trái, vách phải
  const bam = ss(0.5, 0.62, fbm2D(x * 0.7 + 1, y * 0.5 + 4, 443)) * ss(1.25, 1.7, g); // cụm cây bám trên vách
  m = max(m, 0.85 * doan(x, y, [6.3, 8.6], [7.6, 5.6], 1.0), 0.8 * doan(x, y, [-8.6, 9.6], [-9.6, 7.6], 1.0), 0.75 * doan(x, y, [1.6, 16.6], [3.6, 14.2], 0.9));
  return clamp((m * (1 - 0.8 * bam) + n * 1.1 * ss(0, 0.3, m) - 0.02) * 4.2 - 0.1, 0, 1);
}

/** Mặt trước hoặc sau tại (x, y), chưa có vết đá. */
function matNui(x, y, truoc) {
  const a = xTrai(y), b = xPhai(y), nua = max(0.02, (b - a) / 2), e = clamp(abs((x - (a + b) / 2) / nua), 0, 1), D = noi(SAU, 0, 1, y);
  const z = D * (1 - e ** 2.3) ** 0.55; if (!truoc) return -z * 0.72;
  const g = gan(x, y), lom = ss(y > CY ? 1.95 : 1.55, 1, g);
  return lerp(z, min(z, 2.1), lom);
}

export function taoNuiMatThan(THREE, { matDat }) {
  const nhom = new THREE.Group(); nhom.name = 'NuiMatThanMoi'; nhom.position.z = Z_NUI;
  const C = (h) => new THREE.Color(h), datTai = (x, z) => matDat(x, z + Z_NUI), rand = mulberry32(4501);
  const N = 108, R = 32, RS = 7, RT = 5, vt = [], ix = [];
  const goc = Array.from({ length: N }, (_, i) => -PI / 2 + ((i + 0.5) / N) * PI * 2 + (fbm2D(i * 0.9, 3, 451) - 0.5) * 0.02);
  const vien = goc.map((t) => toiVien(t));
  const diem = (i, u, truoc) => {
    const t = goc[i], [vx, vy] = truoc ? vom(t) : lo(t, i), ox = CX + cos(t) * vien[i], oy = max(-0.5, CY + sin(t) * vien[i]), k = 1 - (1 - u) ** 1.22;
    const trong = u > 0 && u < 1, day = oy <= -0.49;
    let x = lerp(vx, ox, k), y = lerp(vy, oy, k);
    if (trong) { const r = mulberry32(i * 131 + round(u * 1000) + 7); x += (r() - 0.5) * 0.26; y += (r() - 0.5) * 0.2; } // phá hoa văn nan quạt
    if (u === 1 && !day) { const g = (fbm2D(t * 9, 1.7, 453) - 0.5) * 0.7; x += cos(t) * g; y += sin(t) * g * 0.6; }
    y = max(-0.5, y);
    let z = matNui(x, y, truoc); if (u === 0) z = truoc ? 2.1 : -1.6;
    const giu = ss(0, 0.14, u) * (day ? 1 : ss(1, 0.86, u)), dau = truoc ? 1 : -1;
    if (truoc) {
      const d = da(x, y);
      z += giu * (d * (0.3 * (0.5 - go(x, y)) - khe(x, y)) + (1 - d) * (fbm3D(x * 0.9, y * 0.9, 2, 457) - 0.42) * 0.75);
      z += ss(4, 0, y) * (fbm2D(x * 0.3, 5, 459) - 0.5) * 3.2; // chân lồi lõm, không thành đường thẳng
    }
    const n3 = fbm3D(x * 0.24, y * 0.24, z * 0.24, 455) - 0.5;
    return [x + n3 * 0.7 * giu * (u < 1 ? 1 : 0), y, z + dau * n3 * 1.7 * giu];
  };
  const vong = (r, truoc) => { const dau = vt.length / 3; for (const u of Array.from({ length: r + 1 }, (_, j) => j / r)) for (let i = 0; i < N; i++) vt.push(...diem(i, u, truoc)); return dau; };
  const o = (a, b, c, d, lat) => { if (lat) ix.push(a, b, d, a, d, c); else ix.push(a, b, c, b, d, c); }; // hai cách chia chéo
  const F = vong(R, true), B = vong(RS, false);
  for (let j = 0; j < R; j++) for (let i = 0; i < N; i++) { const n = (i + 1) % N, a = F + j * N; o(a + i, a + N + i, a + n, a + N + n, (i * 7 + j * 5) % 3 !== 0); }
  const soTruoc = ix.length / 3;
  for (let j = 0; j < RS; j++) for (let i = 0; i < N; i++) { const n = (i + 1) % N, a = B + j * N; o(a + i, a + n, a + N + i, a + N + n, false); }
  for (let i = 0; i < N; i++) { const n = (i + 1) % N, a = F + R * N, b = B + RS * N; o(a + i, b + i, a + n, b + n, false); }
  // lòng hang: từ miệng vòm trước thu dần về khoảng trời phía sau
  const dauHang = ix.length / 3, lop = [F];
  for (let j = 1; j < RT; j++) {
    const k = j / RT; lop.push(vt.length / 3);
    for (let i = 0; i < N; i++) { const p = diem(i, 0, true), q = diem(i, 0, false), e = k ** 0.8, gh = (fbm3D(p[0] * 0.9, p[1] * 0.9, k * 5, 461) - 0.5) * 0.5 * sin(k * PI), dx = p[0] - CX, dy = p[1] - CY, l = max(0.1, hypot(dx, dy)); vt.push(lerp(p[0], q[0], e) + (dx / l) * max(0, gh), lerp(p[1], q[1], e) + (dy / l) * max(0, gh), lerp(p[2], q[2], k)); }
  }
  lop.push(B);
  for (let j = 0; j < RT; j++) for (let i = 0; i < N; i++) { const n = (i + 1) % N; o(lop[j] + i, lop[j] + n, lop[j + 1] + i, lop[j + 1] + n, false); }

  // ---------- màu ----------
  const X = [0x2f4227, 0x40552e, 0x556737, 0x727d44].map(C), D = { toi: C(0x6f6e69), vua: C(0x97958d), sang: C(0xb7b4aa), trang: C(0xd6d2c7), nau: C(0xa3957d), nuoc: C(0x5a5853), khe: C(0x4a4844), hang: C(0x37352f), hangSau: C(0x1f1e1b) };
  const co = makeMeadowPaint(THREE), tam = C(0);
  const geo0 = new THREE.BufferGeometry(); geo0.setAttribute('position', new THREE.Float32BufferAttribute(vt, 3)); geo0.setIndex(ix);
  let dtDa = 0, dtTong = 0; const matXanh = [];
  const geo = colorGeometryFaces(THREE, geo0, (x, y, z, nx, ny, nz, f, out) => {
    if (f >= dauHang) {
      const vao = ss(2.1, 0.2, z), tran = ss(0.1, -0.5, ny), n = fbm3D(x * 1.2, y * 1.2, z, 463);
      out.copy(D.vua).lerp(D.toi, 0.35 + n * 0.5).lerp(D.hang, clamp(vao * 0.75 + tran * 0.35, 0, 1)).lerp(D.hangSau, vao * (0.35 + 0.5 * tran));
      return;
    }
    if (f >= soTruoc) { out.copy(X[1]); return; }
    const d = da(x, y), n = fbm3D(x * 0.5, y * 0.5, z * 0.5, 465), n2 = fbm2D(x * 1.3, y * 1.1, 467), dat = y - datTai(x, z);
    // đá
    const g = go(x, y), k = khe(x, y), vet = ss(0.54, 0.7, fbm2D(x * 1.9, y * 0.16, 471)), sang = max(doan(x, y, [0.3, 16.4], [1.8, 13.2], 1), doan(x, y, [1.8, 13.2], [3.3, 9.2], 1.1), ss(1.5, 1.15, gan(x, y)) * ss(CY + 0.4, CY + 2, y) * 0.8, 0.7 * doan(x, y, [3.4, 9], [4.9, 6.4], 0.9));
    tam.copy(D.toi).lerp(D.vua, clamp(n2 * 1.7 - 0.1, 0, 1)).lerp(D.sang, clamp(0.25 + ny * 0.5 + (0.5 - g) * 0.5, 0, 0.8)).lerp(D.trang, sang * 0.85).lerp(D.nau, ss(0.6, 0.75, fbm2D(x * 0.6, y * 0.5, 473)) * 0.45);
    tam.lerp(D.nuoc, vet * 0.5).lerp(D.khe, clamp(k * 1.9, 0, 0.85)).lerp(D.toi, ss(0.86, 0.97, g) * 0.6);
    // cây phủ: bốn sắc độ ô liu
    const b = clamp(n * 1.5 - 0.22 + (n2 - 0.5) * 0.55 + ny * 0.28, 0, 0.999) * 3; out.copy(X[floor(b)]).lerp(X[floor(b) + 1], b % 1);
    const laDa = d > 0.5; if (laDa) out.copy(tam); else out.lerp(X[0], ss(0.25, 0.5, d) * 0.4);
    if (dat < 3) out.lerp(co(x, z + Z_NUI, 1, tam), ss(1.5, 0.15, dat + (fbm2D(x * 0.7, z * 0.7, 475) - 0.5) * 2.2)); // chân tan vào cỏ
    if (dat > 0.1 && f < soTruoc) { const p = geo0.attributes.position, [a, b1, c] = [0, 1, 2].map((q) => ix[f * 3 + q]), s = abs((p.getX(b1) - p.getX(a)) * (p.getY(c) - p.getY(a)) - (p.getX(c) - p.getX(a)) * (p.getY(b1) - p.getY(a))) / 2; dtTong += s; if (laDa) dtDa += s; else if ((gan(x, y) > 1.16 || y > CY + 4) && !(abs(x - CX) < 3 && y > 7 && y < CY + 2)) matXanh.push( /* chừa mép dưới lỗ, không cho cây che khoảng trời */ [x, y, z, s, ny]); }
  });
  const than = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.95 })); than.name = 'NuiMatThan_than'; than.castShadow = than.receiveShadow = true; nhom.add(than);

  // ---------- cây, đá: InstancedMesh ----------
  const mauKhoi = (g, duoi) => colorGeometryFaces(THREE, g, (x, y, z, nx, ny, nz, f, out) => out.setScalar(clamp(lerp(duoi, 1.12, ss(-0.8, 0.9, ny)) + ((f * 37) % 11) * 0.012, 0, 1.25)));
  const meoKhoi = (g, seed, m) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + (fbm3D(p.getX(i) * 2 + seed, p.getY(i) * 2, p.getZ(i) * 2, 481) - 0.5) * m; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } return g; };
  const gBui = mauKhoi(meoKhoi(new THREE.IcosahedronGeometry(1, 0), 1, 0.9), 0.74), gDa = mauKhoi(meoKhoi(new THREE.IcosahedronGeometry(1, 0), 5, 1.1), 0.62);
  const gCay = (() => { // thân ba cạnh + tán
    const t = new THREE.CylinderGeometry(0.05, 0.08, 0.45, 3, 1, true).toNonIndexed(), a = meoKhoi(new THREE.IcosahedronGeometry(0.42, 0), 9, 0.8); t.translate(0, 0.2, 0); a.scale(1.25, 1.0, 1.15); a.translate(0, 0.66, 0);
    const p = [...t.attributes.position.array, ...a.attributes.position.array], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const nT = t.attributes.position.count / 3;
    return colorGeometryFaces(THREE, g, (x, y, z, nx, ny, nz, f, out) => { if (f < nT) out.setRGB(1.25, 0.95, 0.75); else out.setScalar(lerp(0.7, 1.18, ss(-0.8, 0.9, ny))); });
  })();
  // tán lá: pháp tuyến nghiêng về phía trời để mặt dưới không đen kịt như đá
  const mem = (g, k) => { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) { const v = new THREE.Vector3(n.getX(i), n.getY(i), n.getZ(i)).multiplyScalar(1 - k); v.y += k; v.z += k * 0.35; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g; };
  mem(gBui, 0.45); mem(gCay, 0.4);
  const vlDa = makeVertexColorMat(THREE, { roughness: 0.96 }), vlLa = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 }), nut = new THREE.Object3D(), mau = C(0);
  const rai = (ten, g, ds) => { const m = new THREE.InstancedMesh(g, g === gDa ? vlDa : vlLa, ds.length); m.name = ten; ds.forEach(({ p, s, q = [0, rand() * 6.3, 0], c }, i) => { nut.position.set(...p); nut.scale.set(...s); nut.rotation.set(...q); nut.updateMatrix(); m.setMatrixAt(i, nut.matrix); m.setColorAt(i, c); }); m.castShadow = m.receiveShadow = true; m.computeBoundingSphere(); nhom.add(m); return ds.length; };
  const xanh = (them = 0) => mau.copy(X[1]).lerp(X[2], clamp(rand() * 1.1 + them, 0, 1)).lerp(X[3], rand() ** 2 * 0.75).lerp(X[0], rand() ** 3 * 0.7).clone();
  const cum = matXanh.map((m) => m[3] * ss(0.4, 0.62, fbm2D(m[0] * 0.55, m[1] * 0.55, 483)) + m[3] * 0.06), tongCum = cum.reduce((a, b) => a + b, 0);
  const chon = () => { let r = rand() * tongCum, i = 0; while (i < cum.length - 1 && (r -= cum[i]) > 0) i++; return matXanh[i]; };
  const bui = [], cay = [], daLo = [];
  for (let i = 0; i < 330; i++) { const [x, y, z] = chon(), s = lerp(0.62, 0.3, ss(2, 17, y)) * (0.7 + rand() * 0.7); bui.push({ p: [x, y - s * 0.12, z - s * 0.1], s: [s * 1.35, s * 0.72, s * 0.9], c: xanh() }); }
  for (let i = 0; i < 62; i++) { const [x, y, z] = chon(), s = lerp(0.95, 0.55, ss(2, 17, y)) * (0.75 + rand() * 0.5); cay.push({ p: [x, y - 0.1, z], s: [s, s, s], c: xanh(0.1) }); }
  const pos = geo0.attributes.position;
  for (let i = 0; i < N; i++) { // cây tí hon trên đường viền
    const q = F + R * N + i, y = pos.getY(q); const day = fbm2D(goc[i] * 5.5, 2, 489); if (y < 2.5 || rand() > ss(0.36, 0.6, day) * 1.1) continue; // mọc thành cụm
    const s = 0.4 + rand() ** 2 * 0.55; cay.push({ p: [pos.getX(q) - sin(goc[i]) * rand() * 0.2, y - 0.2, 0.15 + rand() * 0.4], s: [s, s * (0.9 + rand() * 0.4), s], q: [0, rand() * 6.3, -cos(goc[i]) * 0.18], c: xanh(0.05) });
  }
  // chân núi: tìm chỗ mặt núi chạm cỏ rồi rải cây bụi, đá lở, tảng đá
  const chan = (x) => { let a = -0.5, b = 6; for (let i = 0; i < 22; i++) { const y = (a + b) / 2; if (y > datTai(x, matNui(x, y, true))) b = y; else a = y; } return matNui(x, b, true) + (fbm2D(x * 0.3, 5, 459) - 0.5) * 3.2; };
  const loi = (x, z) => abs(x - 0.7) < 1.5 && z > 8.6; // chừa cuối lối mòn
  for (let i = 0; i < 74; i++) { const x = lerp(-16.5, 13.8, (i + rand()) / 74), z = chan(x) + (rand() - 0.55) * 2.2; if (loi(x, z)) continue; const s = 0.5 + rand() * 0.6, thua = fbm2D(x * 0.45, 8, 487); if (thua < 0.36) continue; bui.push({ p: [x, datTai(x, z) + s * 0.3, z], s: [s * 1.2, s * 0.95, s], c: xanh(0.15) }); if (rand() < 0.45) { const c = 0.9 + rand() * 0.75; cay.push({ p: [x + rand() - 0.5, datTai(x, z - 0.5) - 0.05, z - 0.5], s: [c, c, c], c: xanh(0.1) }); } }
  const mauDa = () => mau.copy(D.vua).lerp(rand() < 0.5 ? D.sang : D.toi, rand() * 0.7).lerp(D.nau, rand() * 0.25).clone();
  for (let i = 0; i < 96; i++) { const to = i < 15, x = to ? [-13.5, -11.8, -8.6, -7.9, -4.6, -3.2, 3.6, 4.7, 6.1, 7.0, 8.4, 9.7, 10.9, 12.2, -6][i] + rand() * 0.6 : lerp(-15, 13.5, rand()), xaChan = to ? rand() * 1.3 : rand() ** 1.6 * 3.6, z = chan(x) + xaChan - 0.3; if (loi(x, z)) continue; const s = to ? 0.45 + rand() * 0.6 : 0.08 + rand() ** 2 * 0.26; daLo.push({ p: [x, datTai(x, z) + s * 0.22, z], s: [s * (0.9 + rand() * 0.5), s * (0.7 + rand() * 0.6), s], q: [rand() * 0.6, rand() * 6.3, rand() * 0.6], c: mauDa().multiplyScalar(to ? 0.8 : 0.9) }); }
  const tg = ix.length / 3 + rai('NuiMatThan_bui', gBui, bui) * 20 + rai('NuiMatThan_cay', gCay, cay) * (gCay.attributes.position.count / 3) + rai('NuiMatThan_daLo', gDa, daLo) * 20;

  // ---------- sương mỏng ở chân ----------
  const suong = new THREE.MeshBasicMaterial({ color: 0xe3e9e6, vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
  for (const [x, y, z, w, h, a, seed] of [[-6, 1.5, 9.6, 21, 2.9, 0.44, 1], [6.5, 1.3, 10.4, 17, 2.4, 0.4, 2], [0, 3.1, 7.6, 27, 3.2, 0.3, 3]]) {
    const g = new THREE.PlaneGeometry(w, h, 16, 6), p = g.attributes.position, c = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5, al = a * ss(0, 0.28, u) * ss(1, 0.72, u) * ss(0, 0.35, v) * ss(1, 0.45, v) * (0.55 + 0.9 * fbm2D(u * 4 + seed * 9, v * 1.5, 491)); c.set([1, 1, 1, al], i * 4); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 4)); const m = new THREE.Mesh(g, suong); m.name = `NuiMatThan_suong${seed}`; m.position.set(x, y, z); m.renderOrder = 3; nhom.add(m);
  }
  nhom.userData = { tamGiac: tg + 3 * 192, tiLeDa: dtDa / dtTong };
  return nhom;
}
