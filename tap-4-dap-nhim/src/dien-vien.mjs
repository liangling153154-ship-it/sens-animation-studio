/** Diễn viên tập "Đập nhím": Nam, ông cụ, bà cụ, cô khách, trâu, hai chiếc xe. */
import * as THREE from 'three';
import { taoNguoi } from './nguoi.mjs';
import { VAI } from '/tap-2-mac-kham/src/vai.mjs';
import { taoXe, taoTrau, ganPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs';
import { sin, cos, PI, lerp, muot, dai3, raNgoai, luoi, them } from '/tap-3-mat-than/src/khoi.mjs';

/** Mặt ông cụ: má hóp, cằm dài. */
const DAU_GAY = [[-0.186, 0.074, 0.02, 0.03], [-0.174, 0.097, -0.014, 0.056], [-0.146, 0.1105, -0.05, 0.078], [-0.1, 0.1165, -0.08, 0.0985], [-0.05, 0.119, -0.106, 0.116], [0.012, 0.119, -0.12, 0.122], [0.058, 0.1165, -0.126, 0.1195], [0.098, 0.105, -0.119, 0.107], [0.13, 0.076, -0.092, 0.079], [0.148, 0.032, -0.048, 0.038]];
const XUA = { balo: false, dongHo: false };
const ONG = { ...XUA, ten: 'OngCu', cao: 0.93, da: '#cf9566', daToi: 0xa56e47, mui: 0xbf7650, coMui: [1.12, 1.0, 1.32], mi: 0xc0875c, toc: 0xece9e2, toc2: 0xdcd8ce, mauMay: 0xf0ede4, may: 1.55, coMat: 0.94, dau: DAU_GAY, nhan: 1, lechChop: 1.5, hong: 0.7,
  ao: 0xa8623c, vien: 0x7f4527, dai: 0x3b2c22, quan: 0x3c4350, gau: 0x4b5463, kieuAo: 'nau', tay: 'xan', quanLung: false, chanTran: false, giayVai: 0x33373f, khan: 'noi' };
const BA = { ...VAI.ba, ten: 'BaCuVuon', ao: 0x27305c, vien: 0x8db7e0, dai: 0xd0553f, quan: 0x1d2136, gau: 0x2a3150, mauKhan: 0x1f2747, mauKhan2: 0x313c70 };
const KHACH = { ten: 'KhachMoi', cao: 0.95, da: '#f3c8a4', daToi: 0xd99f78, mi: 0xe9b993, mui: 0xeaa58a, coMui: [0.8, 0.75, 0.9], may: 0.75, coMat: 1.08, dau: VAI.k2.dau, hong: 1.6, lechChop: 0.6, toc: 0x2a1a16, toc2: 0x35221c, ao: 0xf3a53c, vien: 0xd67f22, quan: 0x33426b, gau: 0x52648f, kieuAo: 'somi', tay: 'dai', balo: true, dongHo: false, hoaTai: 1 };

const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.86, ...o });
/** Dải lông thuôn nhọn qua các mốc [x, y, z]. */
const loc = (cha, ds, r0, r1, day, m) => them(THREE, cha, dai3(Array.from({ length: 9 }, (_, i) => muot(ds, i / 8)), () => [1, 0, 0], (u) => lerp(r0, r1, u ** 1.3) * (0.72 + 0.5 * sin(PI * Math.min(1, u * 1.25 + 0.12))), day), m, 0.6);
function trangDiemOng(n) {
  const m = M(0xf4f1e9), m2 = M(0xdfdacd), d = n.dau, G = [0.09, -0.16, 0], rau = new THREE.Group(), trong = new THREE.Group(); rau.position.set(...G); trong.position.set(...G.map((v) => -v)); rau.add(trong); d.add(rau); n.rau = rau; // chòm râu xoay quanh cằm để rung khi cười
  for (const s of [-1, 1]) loc(d, [[0.128, -0.083, s * 0.006], [0.126, -0.088, s * 0.03], [0.116, -0.108, s * 0.052], [0.101, -0.15, s * 0.062], [0.1, -0.19, s * 0.06]], 0.0125, 0.002, 0.007, m); // ria rủ
  for (const [z, L, k, mm] of [[0, 0.17, 0.024, m], [0.022, 0.125, 0.019, m2], [-0.022, 0.13, 0.019, m2], [0.037, 0.075, 0.013, m], [-0.037, 0.078, 0.013, m]]) loc(trong, [[0.086, -0.165, z], [0.106, -0.165 - L * 0.4, z * 1.05], [0.108, -0.165 - L * 0.75, z * 0.8], [0.092, -0.165 - L, z * 0.35]], k, 0.003, 0.012, mm); // chòm râu
  // mũ nồi đội lệch
  const g = new THREE.Group(), v = M(0x2d3440, { roughness: 0.95 }); g.position.set(-0.012, 0.098, 0); g.rotation.set(0.16, 0, 0.1); n.khan.add(g);
  const mu = new THREE.Mesh(new THREE.SphereGeometry(1, 26, 16), v); mu.scale.set(0.165, 0.052, 0.17); mu.position.set(-0.014, 0.043, 0.012); const vanh = new THREE.Mesh(new THREE.CylinderGeometry(0.128, 0.13, 0.034, 28), M(0x232933)); vanh.position.y = 0.006; const cu = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.007, 0.024, 7), v); cu.position.set(-0.014, 0.103, 0.012); for (const o of [mu, vanh, cu]) { o.castShadow = o.receiveShadow = true; g.add(o); }
}
function trangDiemKhach(n) {
  const d = n.dau, m = M(0x2a1a16, { roughness: 0.6 }), r = [[-0.118, -0.03, 0], [-0.165, -0.075, 0.01], [-0.172, -0.15, 0.03], [-0.15, -0.23, 0.05]], v = Array.from({ length: 9 }, (_, i) => { const u = i / 8, p = muot(r, u), w = lerp(0.036, 0.012, u) * (1 + 0.16 * sin(u * 24)); return Array.from({ length: 9 }, (_, j) => { const a = (j / 9) * 2 * PI; return [p[0] + cos(a) * w * 0.9, p[1] + sin(a) * w * 0.35, p[2] + sin(a) * w]; }); });
  them(THREE, d, raNgoai(luoi(v, { dau: true, cuoi: true })), m, 0.5); // tóc đuôi ngựa dưới mũ
  n.group.traverse((o) => { const c = o.material?.color; if (!c) return; const h = c.getHex(); if (h === 0xf5f3ec) c.set(0xf06a8a); else if (h === 0x24446e) c.set(0xfff3f0); else if (h === 0x9a774c) c.set(0x4aa3a0); else if (h === 0x735538) c.set(0x2f7f7d); });
}
export function taoDienVien(scene, env) {
  const N = {}, moi = (k, K) => { const n = taoNguoi(THREE, K); n.dat(() => 0, 0, 0, 0); return (N[k] = n); };
  moi('nam', { ...VAI.nam }); moi('ong', ONG); moi('ba', BA); moi('khach', KHACH); trangDiemOng(N.ong); trangDiemKhach(N.khach);
  for (const n of Object.values(N)) { ganPhanChieu(n.group, env, 0.45); scene.add(n.group); }
  const xe = taoXe(THREE), xeK = taoXe(THREE); xeK.bike.root.traverse((o) => { const c = o.material?.color; if (c && c.getHex() === 0xf4f6f9) c.set(0xd8433b); }); for (const x of [xe, xeK]) { ganPhanChieu(x.group, env, 0.8); scene.add(x.group); }
  const trau = taoTrau(THREE); scene.add(trau.group);
  const da = new Set(); trau.group.traverse((o) => { const m = o.material; if (!m?.color || da.has(m)) return; da.add(m); const h = m.color.getHSL({}); if (h.l < 0.22 && h.s < 0.4 && m.roughness > 0.45) m.color.setHSL(h.h, h.s * 0.8, h.l * 1.9 + 0.04); });
  return { N, xe, xeK, trau };
}
