/**
 * Bé nghé (trâu con) ngồi dựa gối như người. Đơn vị mét; gốc ở mặt nệm dưới mông; mặt hướng +Z, bên trái hình học là -X.
 * dang({ t, nga, yaw, pitch, roll, ham, mat, tay: { trai, phai }, dua, tai, ma }) đặt dáng; mieng() trả vị trí miệng trong hệ của nghé.
 */
import { sin, cos, PI, max, min, lerp, kep } from '/tap-3-mat-than/src/khoi.mjs';
export function taoNghe(THREE, vaiKhan) {
  const V = THREE.Vector3, M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o }), nhom = (cha, p = [0, 0, 0]) => { const g = new THREE.Group(); g.position.set(...p); cha.add(g); return g; };
  const da = M(0x747b8b), daF = da, bung = M(0xbdb8b8), mom = M(0xdcc6b8), mui = M(0x4a3b42, { roughness: 0.35 }), den = M(0x15100f, { roughness: 0.18 }), trang = M(0xffffff, { roughness: 0.25 }), nau = M(0x4b2c1a, { roughness: 0.25 }), hong = M(0xef9a96), sung = M(0xd2bb92, { roughness: 0.5 }), mong = M(0x40363c, { roughness: 0.5 }), toc = M(0x3d414d, { roughness: 0.6 }), loe = new THREE.MeshBasicMaterial({ color: 0xffffff }), dong = M(0xe0b04a, { roughness: 0.3, metalness: 0.55 });
  const S = (cha, m, p, s, seg0 = 24, seg = Math.max(24, seg0 * 2)) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7)), m); o.position.set(...p); o.scale.set(...s); o.castShadow = o.receiveShadow = true; cha.add(o); return o; };
  const cung = (cha, m, p, R, r, goc, xoay) => { const o = new THREE.Mesh(new THREE.TorusGeometry(R, r, 10, 36, goc), m); o.position.set(...p); o.rotation.z = xoay; cha.add(o); return o; };
  const group = new THREE.Group(), than = nhom(group);
  S(than, daF, [0, 0.235, 0], [0.225, 0.25, 0.195], 56); S(than, bung, [0, 0.215, 0.055], [0.163, 0.193, 0.162], 56); S(than, daF, [0, 0.38, -0.005], [0.165, 0.13, 0.145], 40);
  // khăn thổ cẩm, chuông đồng
  const khanM = M(0xffffff, { map: vaiKhan, side: THREE.DoubleSide, roughness: 0.95 }); { const o = new THREE.Mesh(new THREE.TorusGeometry(0.142, 0.03, 18, 56), khanM); o.rotation.x = PI / 2 - 0.12; o.position.set(0, 0.445, 0.005); o.castShadow = true; than.add(o); const g = new THREE.PlaneGeometry(1, 1, 12, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5, w = p.getX(i) * 0.3 * v; p.setXYZ(i, w, 0.3 + 0.14 * v, 0.187 - 2.1 * w * w - 0.03 * v * v); } g.computeVertexNormals(); const k = new THREE.Mesh(g, khanM); k.castShadow = true; than.add(k); S(than, dong, [0, 0.415, 0.19], [0.026, 0.026, 0.026], 14); S(than, den, [0, 0.4, 0.207], [0.008, 0.008, 0.006], 8); }
  // ---- đầu
  const dau = nhom(than, [0, 0.505, 0.02]), D = nhom(dau, [0, 0.13, 0.02]); S(D, da, [0, 0, 0], [0.215, 0.19, 0.185], 32); S(D, da, [0, 0.07, -0.01], [0.17, 0.14, 0.15], 24);
  S(D, mom, [0, -0.078, 0.12], [0.138, 0.094, 0.11], 28); S(D, mui, [0, -0.034, 0.212], [0.056, 0.032, 0.024], 18); for (const s of [-1, 1]) S(D, den, [s * 0.026, -0.034, 0.234], [0.0095, 0.007, 0.004], 8);
  for (const s of [-1, 1]) cung(D, den, [s * 0.021, -0.083, 0.2265], 0.021, 0.0038, PI, PI); // miệng cười
  const hom = S(D, M(0x6d2530), [0, -0.112, 0.2], [0.03, 0.02, 0.018], 16), luoi = S(D, hong, [0, -0.122, 0.208], [0.02, 0.01, 0.015], 12);
  const ma = [-1, 1].map((s) => S(D, hong, [s * 0.155, -0.045, 0.112], [0.036, 0.024, 0.014], 14)); ma.forEach((o, i) => { o.rotation.y = i ? 0.85 : -0.85; });
  const mat = [-1, 1].map((s) => {
    const e = nhom(D, [s * 0.092, 0.04, 0.135]); e.rotation.y = s * 0.2; const trong = nhom(e); S(trong, trang, [0, 0, 0], [0.056, 0.06, 0.054]); S(trong, nau, [0, 0, 0.0165], [0.047, 0.05, 0.043]); S(trong, den, [0, 0, 0.026], [0.037, 0.04, 0.037]); for (const [x, y, r] of [[-0.014, 0.017, 0.0125], [0.014, -0.014, 0.0065]]) S(trong, loe, [x, y, 0.057], [r, r, 0.005], 10).castShadow = false;
    const mi = nhom(e), v = new THREE.Mesh(new THREE.SphereGeometry(0.067, 24, 12, 0, 2 * PI, 0, PI / 2), M(0x666d7d, { side: THREE.DoubleSide })); v.scale.set(0.98, 1.02, 1.02); mi.add(v); const long = cung(e, den, [0, 0.012, 0.0655], 0.036, 0.0052, PI * 0.8, PI * 1.1); long.rotation.x = 0.1; return { mi, long, trong };
  });
  for (const s of [-1, 1]) { const o = S(D, toc, [s * 0.09, 0.118, 0.165], [0.03, 0.008, 0.008], 10); o.rotation.z = s * -0.18; }
  // sừng ngắn cong trăng non
  for (const s of [-1, 1]) { const c = new THREE.CatmullRomCurve3([[0.1, 0.135, -0.01], [0.175, 0.17, -0.02], [0.222, 0.235, -0.012], [0.205, 0.305, 0.01]].map(([x, y, z]) => new V(s * x, y, z))), n = 36, k = 20, g = new THREE.TubeGeometry(c, n, 0.034, k, false), p = g.attributes.position, a = new V(); for (let i = 0; i <= n; i++) { const m = c.getPointAt(i / n), f = 1 - 0.86 * (i / n) ** 1.3; for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; a.fromBufferAttribute(p, q).sub(m).multiplyScalar(f).add(m); p.setXYZ(q, a.x, a.y, a.z); } } g.computeVertexNormals(); const o = new THREE.Mesh(g, sung); o.castShadow = true; D.add(o); S(D, sung, c.getPointAt(1).toArray(), [0.0055, 0.0055, 0.0055], 8); }
  const tai = [-1, 1].map((s) => { const p = nhom(D, [s * 0.19, 0.045, -0.03]); S(p, da, [s * 0.085, 0, 0], [0.1, 0.05, 0.022], 18); S(p, hong, [s * 0.088, -0.002, 0.012], [0.072, 0.032, 0.015], 14); return { p, s }; });
  for (const [x, y, z, r, a, b] of [[0, 0.2, 0.09, 0.034, 1.0, 0], [-0.045, 0.195, 0.075, 0.03, 0.85, 0.45], [0.045, 0.195, 0.075, 0.03, 0.85, -0.45], [-0.02, 0.215, 0.04, 0.032, 0.3, 0.25], [0.025, 0.215, 0.04, 0.032, 0.25, -0.3]]) { const o = new THREE.Mesh(new THREE.ConeGeometry(r, 0.1, 18), toc); o.position.set(x, y, z); o.rotation.set(a, 0, b); o.castShadow = true; D.add(o); }
  // ---- tay, chân
  const Y1 = new V(0, 1, 0), chi = (r0, r1) => { const g = nhom(group), o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, 1, 30), da), c = S(g, da, [0, 0, 0], [r0, r0, r0], 14), h = nhom(g); o.castShadow = o.receiveShadow = true; g.add(o); for (const s of [-1, 1]) S(h, mong, [s * r1 * 0.46, 0.012, 0], [r1 * 0.6, 0.036, r1 * 0.98], 14); return (a, b) => { const A = new V(...a), B = new V(...b), d = B.clone().sub(A), L = d.length(); d.normalize(); o.position.copy(A).add(B).multiplyScalar(0.5); o.scale.set(1, L, 1); o.quaternion.setFromUnitVectors(Y1, d); c.position.copy(A); h.position.copy(B); h.quaternion.copy(o.quaternion); }; };
  const tayT = chi(0.056, 0.046), tayP = chi(0.056, 0.046), chanT = chi(0.082, 0.062), chanP = chi(0.082, 0.062), duoi = nhom(group, [0.14, 0.05, -0.12]); S(duoi, da, [0.09, 0, 0], [0.11, 0.014, 0.014], 10); S(duoi, toc, [0.2, 0, 0], [0.04, 0.024, 0.024], 10);
  function dang({ t = 0, nga = 0.42, lech = 0, yaw = 0, pitch = 0, roll = 0, ham = 0, nham = 0, nhin = [0, 0], tay = {}, dua = 1, taiGiat = 0, phong = 0, moMat = false } = {}) {
    const tho = 0.012 * sin(t * 2.2); than.rotation.set(-nga, 0, lech); than.scale.set(1 + tho, 1, 1 + tho); dau.rotation.set(nga * 0.92 + pitch, yaw, roll, 'YXZ');
    const bp = ((t * 0.31) % 1 + 1) % 1, chop = bp > 0.955 ? sin(((bp - 0.955) / 0.045) * PI) : 0, k = max(nham, moMat ? 0 : chop); for (const { mi, long, trong } of mat) { mi.rotation.x = lerp(-0.95, 1.32, k); long.visible = k > 0.85; trong.visible = k < 0.97; trong.rotation.set(nhin[1], nhin[0], 0); }
    hom.visible = luoi.visible = ham > 0.03; hom.scale.set(0.024 + 0.012 * ham, 0.008 + 0.026 * ham, 0.018); hom.position.y = -0.105 - 0.016 * ham; luoi.position.y = -0.112 - 0.03 * ham; ma.forEach((o, i) => o.scale.set(0.036 + 0.012 * phong, 0.024 + 0.012 * phong, 0.014 + 0.03 * phong * (i ? 1 : 0.4)));
    for (const { p, s } of tai) p.rotation.set(0, 0, s * (-0.32 + 0.07 * sin(t * 2.3 + s) + 0.5 * taiGiat));
    group.updateMatrixWorld(); const vai = (s) => new V(s * 0.165, 0.36, 0.07).applyEuler(than.rotation).toArray(); tayT(vai(-1), tay.trai ?? [-0.1, 0.25, 0.2]); tayP(vai(1), tay.phai ?? [0.1, 0.25, 0.2]);
    for (const [f, s] of [[chanT, -1], [chanP, 1]]) { const d = 0.14 * dua * sin(t * 3.4 + (s > 0 ? 0.9 : 0)); f([s * 0.13, 0.085, 0.1], [s * (0.18 + 0.12 * d), 0.1 + 0.1 * Math.abs(d), 0.43]); } duoi.rotation.set(0, 0.3 + 0.25 * sin(t * 2.6), 0);
  }
  const mieng = () => { than.updateMatrix(); dau.updateMatrix(); return new V(0, 0.02, 0.27).applyMatrix4(dau.matrix).applyMatrix4(than.matrix).toArray(); };
  dang(); return { group, dang, mieng, D };
}
