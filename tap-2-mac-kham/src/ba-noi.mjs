/** Ba nơi Nam đi thử nước ở đầu phim V5: thác Bản Giốc, suối Pác Bó, núi Mắt Thần. Người đứng quanh gốc toạ độ của từng cảnh, ống kính nhìn về -Z. */
import * as THREE from 'three';
import { fbm2D, mulberry32, colorGeometryFaces, makeVertexColorMat, buildKarstRange, buildTree, buildShrubCluster, buildBoulder } from '/thu-vien-cao-bang/src/cb-geo.mjs';
import { buildScene as canhMatThan } from '/thu-vien-cao-bang/src/scenes/02b-mat-than-nui-ho-can.mjs';
import { taoNuiMatThan } from '/tap-3-mat-than/src/nui-mat-than.mjs';
import { sin, cos, PI, abs, min, max, kep, lerp, ss, bam } from '/tap-3-mat-than/src/khoi.mjs';
import { banGioc as banGiocMoi, suoiLeNin } from './thac-suoi.mjs';

const mauC = (h) => new THREE.Color(h), DINH = () => makeVertexColorMat(THREE, { roughness: 0.94 });

/** Trời, sương, nắng, bóng đổ quanh chỗ đứng [x, y, z]. */
function nen({ tren, chan, suong, gan, xa, nang = [7, 11, 8], tam = [0, 0, 0], sang = 2.5, dat = 0x6d8a4a }) {
  const scene = new THREE.Scene(), c = document.createElement('canvas'); c.width = 8; c.height = 512;
  const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, tren); g.addColorStop(0.62, chan); g.addColorStop(1, chan); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; scene.fog = new THREE.Fog(suong, gan, xa);
  const mt = new THREE.DirectionalLight(0xfff1d6, sang); mt.position.set(tam[0] + nang[0], tam[1] + nang[1], tam[2] + nang[2]); mt.target.position.set(...tam); mt.castShadow = true; mt.shadow.mapSize.set(2048, 2048); mt.shadow.normalBias = 0.02; mt.shadow.bias = -0.0004;
  Object.assign(mt.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 34 });
  const bu = new THREE.DirectionalLight(0xbfdcf5, 0.7); bu.position.set(-9, 6, 9);
  scene.add(mt, mt.target, bu, new THREE.HemisphereLight(0xd8ecff, dat, 1.25)); return scene;
}
/** Mặt đất lưới, cao theo h(x, z), màu theo mau(x, z, out). */
function matDat(w, z0, z1, nx, nz, h, mau) {
  const g = new THREE.PlaneGeometry(w, z1 - z0, nx, nz); g.rotateX(-PI / 2); g.translate(0, 0, (z0 + z1) / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (bam(i, 1) - 0.5) * (w / nx) * 0.5, z = p.getZ(i) + (bam(i, 2) - 0.5) * ((z1 - z0) / nz) * 0.5; p.setXYZ(i, x, h(x, z), z); }
  const m = new THREE.Mesh(colorGeometryFaces(THREE, g, (x, y, z, nx2, ny, nz2, f, out) => mau(x, z, out, f, ny)), DINH()); m.receiveShadow = true; return m;
}
const matNuoc = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.22, metalness: 0.05, ...o });
const CO = [0x5f9a3c, 0x74ad45, 0x8abb4e].map(mauC);
const co = (x, z, out, f) => out.copy(CO[Math.floor(bam(f, 3) * 2.99)]).lerp(CO[0], fbm2D(x * 0.4, z * 0.4, 11) * 0.7);

/** Thác Bản Giốc: ba tầng đá phủ cây, nhiều dải nước trắng xoè, hồ ngọc bích. */
function banGioc() {
  const scene = nen({ tren: '#3f93dd', chan: '#d5ecf8', suong: 0xd2e8f2, gan: 46, xa: 150 }), Z = -34, XANH = [0x2c6a30, 0x3b7f37, 0x4f963f, 0x67a948].map(mauC), DA = [0x6d6a58, 0x857f69, 0x4d5a42].map(mauC), rand = mulberry32(77);
  scene.add(matDat(40, -2.6, 9, 60, 20, (x, z) => (fbm2D(x * 0.6, z * 0.6, 5) - 0.5) * 0.12 * ss(1.2, 3, Math.hypot(x, z)) - 0.9 * ss(-1.7, -2.6, z), co));
  // hồ: ngọc bích, trắng dần về chân thác
  const ho = new THREE.PlaneGeometry(90, 38, 90, 44); ho.rotateX(-PI / 2); ho.translate(0, -0.42, -19.5); { const p = ho.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + 1.1 * (bam(i, 2) - 0.5), -0.42 + 0.1 * (bam(i, 4) - 0.5), p.getZ(i) + 0.8 * (bam(i, 3) - 0.5)); }
  const N1 = mauC(0x1f8f8a), N2 = mauC(0x49bfae), N3 = mauC(0xe9f8f7); scene.add(new THREE.Mesh(colorGeometryFaces(THREE, ho, (x, y, z, a, b, c, f, out) => out.copy(N1).lerp(N2, bam(f, 5) * 0.55 + 0.25 * ss(-6, -2, z)).lerp(N3, ss(Z + 11, Z + 3, z + (bam(f, 6) - 0.5) * 5) * 0.95)), matNuoc()));
  /** Bậc đá: mặt trên phủ cây, mặt trước đá rêu. */
  const bac = (w, y0, y1, z, d, seed) => { const g = new THREE.BoxGeometry(w, y1 - y0, d, Math.round(w / 1.3), 4, 4); g.translate(0, (y0 + y1) / 2, z - d / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), zz = p.getZ(i), k = (y - y0) / (y1 - y0); p.setXYZ(i, x + (fbm2D(y * 0.7, x * 0.3, seed + 1) - 0.5) * 0.8, y + k * (fbm2D(x * 0.3, zz * 0.3, seed + 2) - 0.5) * 1.1, zz + (fbm2D(x * 0.42, y * 0.55, seed) - 0.5) * 2.4 - k * 0.7); }
    scene.add(new THREE.Mesh(colorGeometryFaces(THREE, g, (x, y, zz, nx, ny, nz, f, out) => { const n = fbm2D(x * 0.5, y * 0.6, seed + 4); if (ny > 0.45 || n > 0.52) out.copy(XANH[Math.floor(bam(f, 7) * 3.99)]); else out.copy(DA[Math.floor(bam(f, 8) * 2.99)]).lerp(XANH[0], n * 0.5); }), DINH())); };
  const T = [[60, -1, 4.4, Z, 7], [46, 4, 9.2, Z - 4.6, 7], [36, 8.8, 14.6, Z - 9, 8]]; T.forEach(([w, a, b, z, d], i) => bac(w, a, b, z, d, 200 + i * 31));
  // dải nước
  const song = [], W1 = mauC(0xffffff), W2 = mauC(0xa4d3e6), W3 = mauC(0x62aeca), day = [];
  const thac = (x0, w, yt, yd, z) => { const n = max(4, Math.round(w / 0.32)), R = 7, g = new THREE.PlaneGeometry(1, 1, n, R), p = g.attributes.position; for (let j = 0; j <= R; j++) for (let i = 0; i <= n; i++) { const u = i / n - 0.5, v = j / R, q = j * (n + 1) + i, loe = 1 + 0.22 * v; p.setXYZ(q, x0 + u * w * loe + 0.1 * (bam(q, 1) - 0.5), lerp(yt, yd, v ** 1.15) + 0.16 * (bam(i, 9) - 0.5) * (1 - v) - (j === 0 ? 0.25 * abs(u) : 0), z - (j === 0 ? 0.9 : 0) + 1.25 * Math.sqrt(v) + 0.42 * (bam(i, 8) - 0.5) * (0.3 + v)); }
    const m = new THREE.Mesh(colorGeometryFaces(THREE, g, (x, y, zz, a, b, c, f, out) => { const cot = Math.floor(f / 2) % n, k = bam(cot, 3 + Math.round(x0)); return out.copy(W1).lerp(k > 0.68 ? W3 : W2, kep(k * 0.8 + 0.25 * (bam(f, 2) - 0.5))).lerp(W1, 0.6 * ss(yd + 1.6, yd, y)); }), new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.5, emissive: 0x9fc4d2, emissiveIntensity: 0.08, side: THREE.DoubleSide })); scene.add(m); song.push([x0, w, yt, yd, z]);
    for (let i = 0; i < w * 1.6; i++) day.push([x0 + (rand() - 0.5) * w * 1.35, yd + rand() * 0.5, z + 1 + rand() * 1.1, 0.35 + rand() * 0.6]); };
  for (const [x, w] of [[-12.5, 3.2], [-7.6, 3.6], [-2.6, 4.4], [2.6, 3.8], [7.4, 3.4], [12.4, 3.6]]) thac(x, w, 4.5, -0.4, Z + 1.5);
  for (const [x, w] of [[-9, 3], [-4.6, 3.2], [-0.2, 4], [4.6, 3.2], [9.2, 2.6]]) thac(x, w, 9.3, 4.5, Z - 3.1);
  for (const [x, w] of [[-5, 2.2], [-1.1, 3.4], [3.1, 2.8]]) thac(x, w, 14.7, 9.2, Z - 7.6);
  const bot = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.82, roughness: 1, flatShading: true, emissive: 0xbfd8e0, emissiveIntensity: 0.25 }), day.length), roi = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 0.9, 0.05), new THREE.MeshBasicMaterial({ color: 0xffffff }), 260), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(); bot.frustumCulled = roi.frustumCulled = false; scene.add(bot, roi);
  // cây trên bậc, núi sau
  for (let i = 0; i < 46; i++) { const [w, , y, z] = T[i % 3], s = buildShrubCluster(THREE, { seed: 900 + i, count: 5, scale: 1.7 + 1.3 * rand() }); s.position.set((rand() - 0.5) * min(w, 34), y + 0.1, z - 1.2 - rand() * 2.6); scene.add(s); }
  for (let i = 0; i < 22; i++) { const s = buildTree(THREE, { seed: 950 + i, scale: 1.5 + rand() }), l = i % 2 ? 1 : -1; s.position.set(l * (5 + rand() * 13), T[2][2] - 0.2, Z - 11 - rand() * 4); scene.add(s); }
  scene.add(buildKarstRange(THREE, [[-19, -72, 15, 27], [-3, -84, 14, 31], [12, -74, 13, 25], [29, -80, 16, 31], [-38, -82, 17, 30]].map(([x, z, r, h], i) => ({ x, z, y: 0, radiusX: r, radiusZ: r * 0.85, height: h, cliffExposure: 0.3, hazeAmount: 0.22 + 0.05 * (i % 3), tuftCount: 10, seed: 610 + i * 17 }))));
  return { scene, dat: () => 0, chay(t) {
    for (let i = 0; i < 260; i++) { const [x0, w, yt, yd, z] = song[i % song.length], v = (bam(i, 5) + t * 1.35) % 1, u = bam(i, 6) - 0.5; M4.compose(V.set(x0 + u * w * (0.95 + 0.2 * v), lerp(yt - 0.9, yd + 0.4, v ** 1.15), z + 0.3 + 0.95 * Math.sqrt(v) + 0.3), Q.identity(), Sc.set(1, 0.6 + 0.9 * v, 1)); roi.setMatrixAt(i, M4); } roi.instanceMatrix.needsUpdate = true;
    day.forEach(([x, y, z, r], i) => { const k = r * (0.8 + 0.35 * sin(t * 9 + i * 1.7)); M4.compose(V.set(x, y + 0.12 * sin(t * 7 + i), z), Q.identity(), Sc.set(k, k * 0.7, k)); bot.setMatrixAt(i, M4); }); bot.instanceMatrix.needsUpdate = true;
  } };
}

/** Suối Pác Bó: nước xanh ngọc trong vắt giữa rừng, đá cuội rêu, vách núi sau. */
function pacBo() {
  const scene = nen({ tren: '#5fa9de', chan: '#dcefe9', suong: 0xcfe5da, gan: 26, xa: 95, dat: 0x4f7a45 }), rand = mulberry32(31), tamX = (z) => -0.4 + 1.7 * sin((z + 2) * 0.13) * ss(-2, -12, z), rong = (z) => lerp(2.9, 2.0, ss(-3, -26, z));
  const bo = (x, z) => { const d = abs(x - tamX(z)) - rong(z); return z > -1.5 ? (fbm2D(x, z, 8) - 0.5) * 0.08 * ss(1, 2.4, Math.hypot(x, z)) - 0.7 * ss(-0.9, -1.5, z) * ss(1.2, -0.3, d) : lerp(-0.85, 0.12 + 0.16 * max(0, d) + (fbm2D(x * 0.5, z * 0.5, 9) - 0.5) * 0.5, ss(-0.7, 0.6, d)); };
  scene.add(matDat(34, -46, 9, 70, 90, bo, (x, z, out, f) => { const d = abs(x - tamX(z)) - rong(z); co(x, z, out, f); out.lerp(mauC(0x3f7436), 0.45 * ss(-3, -12, z)); if (d < 0.35 && z < -0.9) out.lerp(mauC(0xb9b49a), ss(0.45, 0.0, d) * 0.85); }));
  const nuoc = new THREE.PlaneGeometry(14, 46, 44, 110); nuoc.rotateX(-PI / 2); nuoc.translate(0, -0.3, -24); { const p = nuoc.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, -0.3 + 0.045 * (bam(i, 4) - 0.5)); }
  const A = mauC(0x12a39a), B = mauC(0x5fd8c4), D = mauC(0xc9f3e6); scene.add(new THREE.Mesh(colorGeometryFaces(THREE, nuoc, (x, y, z, a, b, c, f, out) => { const d = (abs(x - tamX(z))) / rong(z); out.copy(A).lerp(B, kep(bam(f, 5) * 0.5 + 0.35 * d)).lerp(D, ss(0.8, 1.05, d) * 0.6 + (bam(f, 6) > 0.965 ? 0.7 : 0)); }), matNuoc({ transparent: true, opacity: 0.93, emissive: 0x0b5f58, emissiveIntensity: 0.25 })));
  for (let i = 0; i < 58; i++) { const z = -1.9 - rand() * 27, l = rand() < 0.5 ? -1 : 1, trong = i % 6 === 0, x = tamX(z) + l * (trong ? rong(z) * (0.35 + 0.3 * rand()) : rong(z) + rand() * 0.8 - 0.15), r = 0.16 + rand() ** 2 * 0.62, s = buildBoulder(THREE, { radiusX: r * 1.2, radiusY: r * 0.8, radiusZ: r, seed: 520 + i }); s.position.set(x, -0.2 + r * 0.15, z); s.rotation.y = rand() * 6; scene.add(s); }
  for (let i = 0; i < 56; i++) { const z = -4 - rand() * 34, l = i % 2 ? 1 : -1, xa = 1.1 + rand() * 7, s = i % 3 ? buildTree(THREE, { seed: 300 + i, scale: 1.5 + rand() * 1.5 }) : buildShrubCluster(THREE, { seed: 330 + i, scale: 1.8 + rand() * 1.4 }); const x = tamX(z) + l * (rong(z) + xa); s.position.set(x, bo(x, z) - 0.05, z); s.rotation.y = rand() * 6; scene.add(s); }
  for (let i = 0; i < 14; i++) { const l = i % 2 ? 1 : -1, z = -2.2 - rand() * 4, x = tamX(z) + l * (rong(z) + 0.7 + rand() * 1.6), s = buildShrubCluster(THREE, { seed: 380 + i, scale: 0.8 + rand() * 0.6 }); s.position.set(x, bo(x, z), z); scene.add(s); }
  scene.add(buildKarstRange(THREE, [[-9, -52, 12, 21, 0.55], [7, -58, 12, 26, 0.6], [20, -50, 11, 19, 0.35], [-24, -56, 13, 24, 0.35]].map(([x, z, r, h, c], i) => ({ x, z, y: 0, radiusX: r, radiusZ: r * 0.8, height: h, cliffExposure: c, hazeAmount: 0.12, tuftCount: 14, seed: 710 + i * 23 }))));
  return { scene, dat: (x, z) => (z > -0.9 ? (fbm2D(x, z, 8) - 0.5) * 0.08 * ss(1, 2.4, Math.hypot(x, z)) : bo(x, z)), chay() {} };
}

/** Núi Mắt Thần: bãi cỏ mùa hồ cạn và ngọn núi đá vôi đã duyệt ở tập 3. */
function matThan() {
  const GOC = [1.6, 9.2], canh = canhMatThan(THREE), dat = canh.userData.groundY; canh.getObjectByName('MatThanPeak').visible = false; canh.add(taoNuiMatThan(THREE, { matDat: dat })); canh.getObjectByName('FlankingKarsts').traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(0xd9c9b8); } });
  const y0 = dat(...GOC), scene = nen({ tren: '#4f97dc', chan: '#cfe5f2', suong: 0xd3e2ea, gan: 70, xa: 250, sang: 2.4, dat: 0x8c8450 }); canh.position.set(-GOC[0], -y0, -GOC[1]); scene.add(canh);
  return { scene, dat: (x, z) => dat(x + GOC[0], z + GOC[1]) - y0, chay() {} };
}
export const taoBaNoi = () => ({ banGioc: banGiocMoi(), suoi: suoiLeNin(), matThan: matThan() });
