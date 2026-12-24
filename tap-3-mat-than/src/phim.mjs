/** Phim tập 3. Mỗi khung hình là hàm thuần của thời gian t (giây), không ngẫu nhiên, không đồng hồ thật. */
import * as THREE from 'three';
import { pathX, pathY } from '/thu-vien-cao-bang/src/scenes/10-doc-mat-than.mjs';
import { mulberry32 } from '/thu-vien-cao-bang/src/cb-geo.mjs';
import { taoSanKhau, DEN, LO_MAT_THAN } from './san-khau.mjs';
import { taoNam, taoXe, taoTrau, datXe, haXuong, taoPhanChieu, ganPhanChieu, tron } from './nhan-vat.mjs';
import { taoNamMoi } from './nam-moi.mjs';
import { taoNguoi, taoXeCon, taoMayQuay, taoDienThoai, manHinhGoi, lopVideo } from './do-phu.mjs';
import { napPhong } from './dong-ho.mjs';
import * as C from './chu.mjs';
import { CHO_CHU } from './cho-chu.mjs';
import { DAI, CHEN, gioGoc, gioPhim } from './gio.mjs';

const HET_VIDEO = 39, HET_NUI = 56.4; // giờ gốc khi cảnh "video trên mạng" và cảnh ngắm núi kết thúc (khớp gio.mjs)
const SHOP = { x: -5.9, z: 51.0, yaw: -0.72 }; // quán cà phê trong cảnh 10
const { sin, cos, PI, atan2, min, max, floor } = Math;
const lerp = (a, b, k) => a + (b - a) * k;
const kep = (x, a = 0, b = 1) => min(b, max(a, x));
const ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const rnd = (i, k) => mulberry32(i * 97 + k * 13 + 5)();
const lerp3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

/** namMoi: nhân vật Nam dựng lại (đã duyệt); false là Nam cũ để so sánh. */
export async function taoPhim({ W = 720, H = 1280, namMoi = true, ngo = true, nuiMoi, hookMoi = false } = {}) {
  await napPhong();
  const S = taoSanKhau({ W, H, nuiMoi });
  const { scene, gy, renderer, s10, s02, sky } = S;
  const nam = (namMoi ? taoNamMoi : taoNam)(THREE, { ngo }), xe = taoXe(THREE), trau = taoTrau(THREE);
  const con1 = taoXeCon(THREE, { than: 0xd65a1f, name: 'XeCon1' }), con2 = taoXeCon(THREE, { than: 0x2f6f8f, name: 'XeCon2' });
  const lai1 = taoNguoi(THREE, { ao: 0x3a3f47, quan: 0x2a2d33, helmet: 0xe9e6dc, giap: 0xd65a1f });
  const lai2 = taoNguoi(THREE, { ao: 0x55605f, quan: 0x33363c, helmet: 0x2b2f36, giap: 0x2f6f8f });
  const quay = taoNguoi(THREE, { ao: 0x4d5561, quan: 0x5c5648, non: 0x2d3138 }), giu = taoNguoi(THREE, { ao: 0xb7a27a, quan: 0x3b4250, non: 0x8a3b2e }), cho = taoNguoi(THREE, { ao: 0x5f7a5c, quan: 0x3a3a3d, non: 0x555c50 });
  const dan1 = taoNguoi(THREE, { ao: 0xd9d2c0, quan: 0x4a4e57, dep: true }), dan2 = taoNguoi(THREE, { ao: 0x7d5f52, quan: 0x2f3440, dep: true, toc: 0x2a2320, cao: 0.95 });
  const may = taoMayQuay(THREE), dt = taoDienThoai(THREE);
  const diaAn = taoDiaAn();
  const all = [nam, xe, trau, con1, con2, lai1, lai2, quay, giu, cho, dan1, dan2, dt].map((a) => a.group).concat(may, diaAn);
  scene.add(...all);
  const env = taoPhanChieu(THREE, renderer);
  for (const a of [nam, xe, trau]) ganPhanChieu(a.group, env);
  const hien = (...l) => { for (const a of all) a.visible = false; for (const a of l) (a.group ?? a).visible = true; };
  const cam = new THREE.PerspectiveCamera(50, W / H, 0.03, 900), cam2 = new THREE.PerspectiveCamera(50, dt.ty, 0.05, 900);
  const nhin = (c, pos, tgt, fov) => { c.fov = fov; c.position.set(...pos); c.up.set(0, 1, 0); c.lookAt(...tgt); c.updateProjectionMatrix(); c.updateMatrixWorld(true); };
  const rt = new THREE.WebGLRenderTarget(480, 1060, { type: THREE.HalfFloatType, samples: 4 });
  const denCan = new THREE.PointLight(0xfff1dc, 0, 3, 1.6);
  scene.add(denCan);

  // ---------- đường đi ----------
  const yawX = (z) => atan2(pathX(z - 0.4) - pathX(z + 0.4), -0.8);
  const P = (z, d = 0) => { const s = (pathX(z + 0.3) - pathX(z - 0.3)) / 0.6; return [pathX(z) + d * Math.sqrt(1 + s * s), z]; };
  const bang = []; { let s = 0; for (let z = 78; z >= -8; z -= 0.05) { if (bang.length) s += Math.hypot(pathX(z) - pathX(z + 0.05), 0.05); bang.push([z, s]); } }
  const quangDuong = (z) => bang[kep(Math.round((78 - z) / 0.05), 0, bang.length - 1)][1];
  const di = (z0, m) => { const s = quangDuong(z0) + m; let a = 0, b = bang.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (bang[c][1] < s) a = c; else b = c; } return lerp(bang[a][0], bang[b][0], kep((s - bang[a][1]) / (bang[b][1] - bang[a][1] || 1))); };
  const tren = (z, d, h) => { const [x, zz] = P(z, d); return [x, max(pathY(z), gy(x, zz)) + h, zz]; };

  const datTrau = (x, z, yaw, o = {}, step = null) => {
    const f = gy(x + sin(yaw) * 0.5, z + cos(yaw) * 0.5), r = gy(x - sin(yaw) * 0.5, z - cos(yaw) * 0.5);
    trau.group.rotation.order = 'YXZ';
    trau.group.rotation.set(-atan2(f - r, 1), yaw, 0);
    trau.group.position.set(x, (f + r) / 2 - 0.03, z);
    trau.dang({ ...o, step: step === null ? null : step * 1.74 });
  };
  const cuoiXe = (z, d, yaw, st = {}, xs = {}, o = {}) => {
    const [x, zz] = P(z, d);
    datXe(xe, gy, x, zz, yaw ?? yawX(z), o);
    xe.set({ keyState: 'on', kickstand: 0, steer: 0, speed: 12, ...xs });
    nam.cuoi(xe, st);
  };
  const cuoiCon = (c, l, z, d, o) => { const [x, zz] = P(z, d); datXe(c, gy, x, zz, yawX(z), { half: 0.68, roll: o.roll ?? 0 }); c.group.position.y += o.nay ?? 0; c.quay(quangDuong(z) / 0.33); l.cuoi(c, { lean: 0.32, dung: o.dung ?? 0.5 }); };

  // ---------- bụi, sỏi bắn, đá lăn ----------
  const bui = new THREE.Group();
  const buiGeo = new THREE.IcosahedronGeometry(1, 1);
  for (let i = 0; i < 26; i++) bui.add(new THREE.Mesh(buiGeo, new THREE.MeshStandardMaterial({ color: 0xc9a07a, roughness: 1, flatShading: true, transparent: true, opacity: 0, depthWrite: false })));
  const soi = new THREE.Group();
  const soiGeo = new THREE.IcosahedronGeometry(1, 0), soiMat = [0xb9a68a, 0x9d8b72, 0xa8603c].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, flatShading: true }));
  for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(soiGeo, soiMat[i % 3]); m.castShadow = true; soi.add(m); }
  scene.add(bui, soi);
 /** Bụi bay lên từ một điểm; a là tuổi (giây), k là độ đậm. */
  const thoiBui = (pos, a, k = 1, rong = 1) => {
    bui.visible = k > 0.01;
    bui.children.forEach((m, i) => {
      const chu = 1.3, tuoi = (((a - rnd(i, 1) * chu) % chu) + chu) % chu, u = tuoi / chu, g = rnd(i, 2) * PI * 2;
      const r = (0.15 + u * 1.1 * rnd(i, 3)) * rong;
      m.visible = a - tuoi >= -0.001;
      m.position.set(pos[0] + cos(g) * r, pos[1] + 0.08 + u * (0.35 + rnd(i, 4) * 0.5) * rong, pos[2] + sin(g) * r);
      m.scale.setScalar((0.06 + u * 0.2) * (0.7 + rnd(i, 5) * 0.7) * rong);
      m.material.opacity = 0.42 * k * sin(PI * min(1, u * 1.05));
    });
  };
  /** Sỏi bắn ra sau bánh; huong là góc bay. */
  const banSoi = (pos, a, huong, k = 1) => {
    soi.visible = k > 0;
    soi.children.forEach((m, i) => {
      const chu = 0.75, tuoi = (((a - rnd(i, 1) * chu) % chu) + chu) % chu, g = huong + (rnd(i, 2) - 0.5) * 1.1, v = 1.6 + rnd(i, 3) * 2.4;
      const x = pos[0] + sin(g) * v * tuoi, z = pos[2] + cos(g) * v * tuoi, y = pos[1] + 0.08 + (1.6 + rnd(i, 4) * 2) * tuoi - 4.9 * tuoi * tuoi;
      m.visible = a - tuoi >= -0.001;
      m.position.set(x, max(y, gy(x, z) + 0.01), z);
      m.rotation.set(tuoi * 9 + i, tuoi * 7, i);
      m.scale.setScalar(0.014 + rnd(i, 5) * 0.022);
    });
  };
  const da = s10.getObjectByName('LooseStones').children.map((m, i) => ({ m, rest: m.userData.rest, r: m.userData.radius, rot: m.rotation.clone(), t0: 0.45 + rnd(i, 1) * 1.7, xa: 0.35 + rnd(i, 2) * 1.5, lech: (rnd(i, 3) - 0.5) * 0.5 }));
  const lanDa = (tau) => { for (const d of da) {
    const k = kep((tau - d.t0) / 1.1), s = d.xa * (k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2), x = d.rest[0] + d.lech * s, z = d.rest[2] - s;
    d.m.position.set(x, k ? gy(x, z) + d.r * 0.5 + Math.abs(sin(k * PI * 3)) * 0.07 * (1 - k) : d.rest[1], z);
    d.m.rotation.set(d.rot.x - s / d.r, d.rot.y, d.rot.z);
  } };

  // ---------- bụi trên mặt Nam ----------
  const lem = namMoi ? { visible: false } : new THREE.Group();
  if (!namMoi) for (const [x, y, z, r] of [[0.098, -0.012, 0.055, 0.017], [0.1, -0.03, -0.045, 0.014], [0.108, 0.022, 0.012, 0.01], [0.09, -0.052, 0.03, 0.012], [0.12, 0.112, -0.03, 0.022], [0.09, 0.13, 0.05, 0.026]]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.72, 2), new THREE.MeshStandardMaterial({ color: 0xa8784f, roughness: 1, transparent: true, opacity: 0.5, depthWrite: false }));
    m.position.set(x, y, z); m.scale.set(0.2, 0.8, 1.3); lem.add(m);
  }
  if (!namMoi) nam.rig.parts.headPivot.add(lem);
  /** Tâm đầu Nam trong cảnh. */
  const tamDau = () => (namMoi ? nam.tamMat() : nam.rig.parts.headPivot.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0.03, 0)));
  // mũ bỏ ra thì để trên yên xe hoặc đặt dưới đất cạnh xe đổ
  const muYen = namMoi ? nam.muRoi() : new THREE.Group(), muDat = namMoi ? nam.muRoi() : new THREE.Group();
  muYen.position.set(-0.3, 0.925, 0); xe.bike.root.add(muYen); scene.add(muDat);
  if (namMoi) for (const m of [muYen, muDat]) ganPhanChieu(m, env);
  const datMu = (t) => {
    muYen.visible = namMoi && ((t >= 13.4 && t < 16.6) || (t >= 46.2 && t < 48)); muDat.visible = namMoi && ((t >= 22 && t < 23.5) || (t >= 31 && t < 35));
    if (muDat.visible) { muDat.position.set(5.62, 0, 13.35); muDat.rotation.set(0.1, -1.1, 0.14); haXuong(THREE, muDat, gy, 0.02); }
  };
  const lamBan = (t) => t < 5 || (t >= 20.9 && t < 35); // từ lúc ngồi phịch xuống đất
  const doiMu = (t) => t < 13.4 || (t >= 16.6 && t < 22) || (t >= 41 && t < 45);

  // ---------- món ăn cho tập sau ----------
  function taoDiaAn() {
    const g = new THREE.Group();
    const M = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r, flatShading: true });
    const add = (p, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
    const dia = new THREE.Group(), to = new THREE.Group();
    const su = M(0xf3f1ea, 0.35), vien = M(0x3f6f9a, 0.4), banh = M(0xf7f0dc, 0.45), hanh = M(0xb8722c, 0.8), la = M(0x4f8f3a, 0.8), nhan = M(0x8a6248, 0.9);
    add(dia, new THREE.CylinderGeometry(0.2, 0.12, 0.03, 20), su, 0, 0.015, 0);
    add(dia, new THREE.TorusGeometry(0.193, 0.007, 5, 24), vien, 0, 0.031, 0, PI / 2);
    for (let i = 0; i < 6; i++) { const z = -0.085 + (i % 3) * 0.075, y = 0.052 + (i > 2 ? 0.04 : 0), x = i > 2 ? 0.01 : 0; const m = add(dia, new THREE.CapsuleGeometry(0.029, 0.17, 3, 9), banh, x, y, z + (i > 2 ? 0.02 : 0), 0, (i % 2 - 0.5) * 0.14, PI / 2); m.scale.z = 1.15; add(dia, new THREE.IcosahedronGeometry(0.019, 0), nhan, x + 0.108, y, z + (i > 2 ? 0.02 : 0)); }
    for (let i = 0; i < 26; i++) add(dia, new THREE.BoxGeometry(0.018, 0.005, 0.009), i % 4 ? hanh : la, (rnd(i, 6) - 0.5) * 0.18, 0.126 - Math.abs(rnd(i, 7) - 0.5) * 0.02, (rnd(i, 7) - 0.5) * 0.12, rnd(i, 8), i, rnd(i, 9));
    add(to, new THREE.CylinderGeometry(0.15, 0.075, 0.12, 18, 1), su, 0, 0.06, 0);
    add(to, new THREE.TorusGeometry(0.146, 0.008, 5, 24), vien, 0, 0.12, 0, PI / 2);
    add(to, new THREE.CylinderGeometry(0.136, 0.136, 0.006, 20), M(0xc98f4a, 0.25), 0, 0.12, 0);
    for (let i = 0; i < 3; i++) { add(to, new THREE.CapsuleGeometry(0.018, 0.085, 3, 7), M(0xeadfc8), -0.035 + i * 0.045, 0.134, -0.03 + i * 0.025, 0, i * 0.8, PI / 2 - 0.12); add(to, new THREE.BoxGeometry(0.06, 0.03, 0.045), nhan, -0.05 + i * 0.05, 0.128, 0.045 - i * 0.035, 0.2, i, 0.1); }
    for (let i = 0; i < 16; i++) add(to, new THREE.CylinderGeometry(0.008, 0.008, 0.005, 6), la, (rnd(i, 1) - 0.5) * 0.19, 0.127, (rnd(i, 2) - 0.5) * 0.19);
    g.add(dia, to);
    g.userData = { dia, to };
    return g;
  }

  // ---------- xe chạy ngược LÊN dốc: 'tau' là giờ của cú ngã ----------
  // 0..2.4 lấy đà leo rồi đuối ; 2.4..3.5 vít ga, bánh quay tại chỗ, tuột lại, xoay ngang ; 3.5..4.8 đổ chậm ; > 4.8 nằm yên
  const DO = { x: 4.7, z: 12, yaw: 1.25 };
  const yawLen = (z) => atan2(pathX(z + 0.4) - pathX(z - 0.4), 0.8);
  function xeTrenDoc(tau) {
    if (tau < 3.5) {
      const k = 1 - (1 - kep(tau / 2.4)) ** 1.7, u = max(0, tau - 2.4), q = ss(0.2, 1.05, u), met = ss(1.0, 2.0, tau);
      const z0 = lerp(4.0, 12.55, k) + 0.12 * ss(0, 0.25, u), z = lerp(z0, DO.z, q), lac = sin(tau * 9) * met * (1 - q);
      const x = lerp(pathX(z0) + 0.08 + lac * 0.07, DO.x, q), yaw = lerp(yawLen(z0) + lac * 0.13, DO.yaw, q);
      datXe(xe, gy, x, z, yaw, { roll: lac * 0.08 + 0.1 * q, lift: Math.abs(sin(tau * 19)) * 0.025 * (1 - met) });
      xe.set({ keyState: 'on', kickstand: 0, steer: lac * 0.25 - 0.25 * q, frontBrake: 0, rearBrake: 0, wheelSpin: (quangDuong(4) - quangDuong(z0)) / 0.262 + max(0, tau - 1.1) ** 2 * 9, speed: 24, throttle: 1 });
      nam.cuoi(xe, { t: tau, expression: tau < 1.1 ? 'focused' : 'panicked', throttle: 1, leanPitch: 0.16, leanRoll: lac * 0.2, leftFootDown: ss(0.1, 0.5, u), headPitch: 0.05, steer: lac * 0.25 });
      return 'cuoi';
    }
    const u = tau - 3.5, k = kep(u / 1.15), nga = k * k * (1.6 - 0.6 * k), nay = u > 1.15 ? 0.05 * Math.exp(-(u - 1.15) * 7) * sin((u - 1.15) * 22) : 0;
    datXe(xe, gy, DO.x, DO.z, DO.yaw, { roll: 0.1 + 1.12 * nga - Math.abs(nay) });
    xe.set({ keyState: tau > 6 ? 'off' : 'on', kickstand: 0, steer: 0.35 * k, frontBrake: 0, rearBrake: 0, wheelSpin: 50 + 26 * (1 - Math.exp(-u * 0.55)), speed: 0, throttle: 0 });
    haXuong(THREE, xe.group, gy, 0.03 + 0.06 * nga);
    const b = ss(0, 0.75, u), ng = ss(0.45, 1.25, u);
    nam.dat(gy, lerp(5.35, 6.15, b), lerp(12.55, 13.0, b), lerp(0.9, 0.2, b));
    const mat = { expression: u < 1.2 ? 'surprised' : 'wince', t: tau };
    nam.ngoi(mat); const ngoi = nam.spec;
    nam.dung({ ...mat, hands: { left: [0.3, 1.15, -0.45], right: [0.25, 1.1, 0.5] }, feet: { left: [0.16 - 0.3 * b, 0, -0.16, 0], right: [-0.14, 0, 0.17, 0] }, lean: 0.12 });
    nam.dang(tron(nam.spec, ngoi, ng));
    haXuong(THREE, nam.group, gy, 0.02);
    return 'nga';
  }
  const trauNhin = (t) => { datTrau(1.7, 8.4, 0.75, { t, yaw: 0.25 }); haXuong(THREE, trau.group, gy, 0.05); };
  /** Mở đầu: trâu đứng sau xe nhai cỏ (k = 0) rồi quay sang nhìn Nam (k = 1). */
  const trauMoDau = (t, k) => { datTrau(4.0, 9.0, -0.35 + 0.25 * k, { t, mode: k > 0.5 ? 'nhin' : 'nhai', yaw: lerp(-0.25, 0.75, k) }); haXuong(THREE, trau.group, gy, 0.05); };
  const camNga = (ngua = 0, k = 0) => { const p = [lerp(5.8, 5.6, k), gy(5.8, 20.4) + 1.55 - 0.25 * k, 20.4 - 1.4 * k]; nhin(cam, p, [4.45, gy(5.8, 20.4) - 1.3 + ngua, 8], 60); };

  // ---------- ê kíp ----------
  function ekip(t, buoc) {
    const x = 6.9 - buoc * 0.32, z = 19.4 - buoc * 0.95, yaw = PI + 0.32, X0 = 6.9, Z0 = 19.4;
    datXe(con1, gy, x, z, yaw, { half: 0.68, roll: sin(t * 3) * 0.03 }); con1.quay(buoc / 0.33);
    lai1.cuoi(con1, { lean: 0.2, dung: 0.5 });
    const f = [sin(yaw), cos(yaw)], at = (a, r, x0 = X0, z0 = Z0) => [x0 + f[0] * a - cos(yaw) * r, z0 + f[1] * a + sin(yaw) * r];
    const [gx, gz] = at(-1.2, -0.72, x, z), [tx, tz] = at(-0.86, -0.06, x, z);
    giu.dat(gy, gx, gz, atan2(tx - gx, tz - gz));
    const tail = gy(tx, tz) + 0.98 - gy(gx, gz);
    giu.dung({ pelvis: [0, 0.8, -0.14], lean: 0.36, hands: { L: [0.09, tail, 0.68], R: [-0.09, tail, 0.68] }, feet: { L: [0.16, 0, 0.3, 0], R: [-0.16, 0, -0.3, 0] } });
    const [qx, qz] = at(1.7, -2.1), qy = atan2(x - qx, z - qz), nh = sin(t * 2.2) * 0.012;
    quay.dat(gy, qx, qz, qy);
    quay.dung({ pelvis: [0, 0.78 + nh, 0], lean: 0.1, hands: { L: [0.23, 1.24 + nh, 0.36], R: [-0.23, 1.24 + nh, 0.36] }, feet: { L: [0.2, 0, 0.12, 0], R: [-0.2, 0, -0.14, 0] } });
    may.position.set(0, 1.31 + nh, 0.36).applyAxisAngle(new THREE.Vector3(0, 1, 0), qy).add(quay.group.position);
    may.rotation.set(-0.12, qy, 0, 'YXZ');
    const [cx, cz] = at(3.3, 0.75), vay = sin(t * 7) * 0.07;
    cho.dat(gy, cx, cz, yaw + PI - 0.15);
    cho.dung({ pelvis: [0, 0.84, 0], lean: 0.14, hands: { L: [0.42, 1.2 + vay, 0.3], R: [-0.42, 1.2 - vay, 0.3] }, elbows: { L: [0.4, -0.9, -0.2], R: [-0.4, -0.9, -0.2] }, feet: { L: [0.2, 0, 0.12, 0], R: [-0.2, 0, -0.06, 0] } });
  }

  const nho = new Map();
  const nhoTex = (key, f) => { if (!nho.has(key)) nho.set(key, f()); return nho.get(key); };
  const gan = (o, x, y, z, rx = 0, ry = 0, rz = 0) => { o.position.set(x, y, z).applyMatrix4(cam.matrixWorld); o.quaternion.copy(cam.quaternion).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz))); };
  const trongXe = (x, y, z) => { xe.group.updateWorldMatrix(true, true); return new THREE.Vector3(x, y, z).applyMatrix4(xe.bike.root.matrixWorld).toArray(); };
  const slot = S.emptySlot, sf = [sin(slot.yaw), cos(slot.yaw)], sr = [-cos(slot.yaw), sin(slot.yaw)]; // trước, phải của chỗ đỗ
  const oCho = (a, r) => [slot.x + sf[0] * a + sr[0] * r, slot.z + sf[1] * a + sr[1] * r];
  const homeAnh = []; // khung cảnh homestay tập 1
  let nenMo = null;

  // ==================== CÁC CẢNH ====================
  // mỗi cảnh: [bắt đầu, kết thúc, hàm(u, t)] trả { den, f, r }
  const CANH = [
    [0, 2.5, (u, t) => {
      xeTrenDoc(5.0 + u); lanDa(9); trauMoDau(t, 0); hien(nam, xe, trau); lem.visible = true;
      thoiBui([4.9, gy(4.9, 12.4), 12.4], u + 1, 1 - ss(1.2, 2.5, u) * 0.6, 1.2);
      camNga(0.1, ss(0, 3, u)); return { den: DEN.xam, r: 14, f: [5, 3, 12] };
    }],
    [2.5, 5, (u, t) => { // đẩy cận mặt Nam há hốc, trâu quay sang nhìn
      xeTrenDoc(7.5 + u); lanDa(9); trauMoDau(t, ss(0.25, 0.85, u)); lem.visible = true;
      nam.ngoi({ t, expression: 'surprised', headPitch: 0.03 + 0.03 * sin(u * 3), headYaw: 0.1, lean: 0.12 }); nam.haMieng(1 + 0.75 * ss(0, 0.35, u));
      haXuong(THREE, nam.group, gy, 0.02); hien(nam, xe, trau); thoiBui([6.1, nam.group.position.y, 12.7], u + 2, 0.3, 0.9);
      const h = tamDau(), k = ss(0, 1.3, u), d = lerp(2.7, 1.36, k) - 0.05 * u, a = 0.3;
      nhin(cam, [h.x + sin(a) * d, h.y + lerp(0.47, 0.03, k), h.z + cos(a) * d], [h.x, h.y + lerp(0.02, 0.1, k), h.z], 50);
      return { den: DEN.xam, r: 9, f: [5.5, 4, 11.5] };
    }],
    // --- Đầu dốc
    [5, 7.9, (u, t) => { dauDoc(u, t); const k = ss(0, 2.9, u); nhin(cam, lerp3([-20.5, 22.6, 78], [-20.2, 21.6, 76.4], k), [-10.6, 12.4, 46], 55); return { den: DEN.xam, r: 34, f: [-13, 14, 58] }; }],
    [7.9, 9.7, (u, t) => { dauDoc(u + 2.9, t); const c = tren(53.2, 1.5, 3.5); nhin(cam, c, [-14.1, gy(-13.9, 61.3) + 0.9, 61.3], 60); return { den: DEN.xam, r: 16, f: [-14, 15, 61] }; }],
    [9.7, 11, (u, t) => { dauDoc(u + 4.7, t); nhin(cam, tren(67.2 - u * 0.5, -0.5, 2.3), tren(54, 0.4, 0.2), 55); return { den: DEN.xam, r: 24, f: [-14, 14, 56] }; }],
    // --- Theo xe xuống dốc
    [11, 13.4, (u, t) => (u < 0.9 ? xuongDoc(u * 1.15, t) : toiNui(u - 0.9, t))],
    // --- Check-in đủ kiểu ở Mắt Thần
    [13.4, 16.6, (u, t) => {
      const i = u < 1.1 ? 0 : u < 2.2 ? 1 : 2, v = u - [0, 1.1, 2.2][i]; lem.visible = false; lanDa(0);
      datXe(xe, gy, i === 2 ? 0.95 : 0.72, -12.7, 0.35); xe.set({ keyState: 'off', kickstand: 1, steer: 0.2, speed: 0 }); hien(nam, xe);
      if (i === 0) {
        nam.dat(gy, -0.18, -11.5, 0.1);
        nam.dung({ t, expression: 'smiling', thumb: 'right', hands: { right: [0.3, 1.3 + sin(t * 6) * 0.02, 0.22], left: [0.03, 0.93, -0.3] }, elbows: { right: [-0.28, -0.82, 0.5] }, headYaw: 0.08 });
      } else if (i === 1) {
        nam.dat(gy, -0.15, -11.6, 0.05); const h = Math.abs(sin(v * PI / 0.55)), w = sin(t * 9) * 0.05;
        nam.dung({ t, expression: 'happy', hands: { left: [0.06, 1.94, -0.42 - w], right: [0.06, 1.94, 0.42 + w] }, elbows: { left: [0.1, 0.1, -1], right: [0.1, 0.1, 1] }, headPitch: 0.12, knees: { left: [0.9, 0.1, -0.5], right: [0.9, 0.1, 0.5] } });
        nam.group.position.y += h * 0.26;
      } else {
        nam.dat(gy, 0.2, -9.9, 0.12);
        nam.dung({ t, phone: 'chup', thumb: 'left', expression: 'smiling', hands: { right: [0.34, 1.6, 0.47], left: [0.28, 1.28 + sin(t * 6) * 0.02, -0.2] }, elbows: { right: [-0.1, -0.85, 0.5], left: [-0.28, -0.82, -0.5] }, headYaw: 0.12 + sin(t * 3) * 0.06, headPitch: 0.05 });
      }
      nhin(cam, [0.2, 1.35, -6.7 - 0.12 * v], [0.2, 1.4, -12], 46); return { den: DEN.nang, r: 11, f: [0, 1, -11], chop: v };
    }],
    // --- Chạy lên: leo, đuối, trượt, đổ
    [16.6, 18.9, (u, t) => {
      xeTrenDoc(u); lanDa(u); hien(nam, xe); const q = xe.group.position, y = xe.group.rotation.y, sau = [q.x - sin(y) * 0.6, q.y, q.z - cos(y) * 0.6];
      thoiBui(sau, u + 0.4, 0.45 + 0.4 * ss(1, 1.8, u), 0.9); banSoi(sau, u, y + PI, 1);
      nhin(cam, lerp3([-4.2, 9.2, 1.5], [-2.6, 8.7, 6.6], ss(0, 2.2, u)), [lerp(q.x, 4.7, 0.3), q.y + 0.95, q.z + 0.3], 42); return { den: DEN.xam, r: 13, f: [4, 2, 10] };
    }],
    [18.9, 20.1, (u, t) => { xeTrenDoc(2.3 + u); lanDa(2.3 + u); trauNhin(t); hien(nam, xe); vitGa(u, u); nhin(cam, [2.2, gy(2.2, 5.6) + 0.9, 5.6], [4.95, gy(4.8, 12) + 0.75, 12], 46); return { den: DEN.xam, r: 10, f: [4.8, 3, 12] }; }],
    [20.1, 21.4, (u) => {
      xeTrenDoc(3.5 + u); lanDa(3.5 + u); hien(nam, xe);
      thoiBui([4.9, gy(4.9, 12.4), 12.4], u, 0.9 * ss(0.2, 1.1, u), 1.1);
      nhin(cam, [6.7, gy(6.7, 17.4) + 1.1, 17.6], [5.45, gy(5.4, 12.4) + 0.72, 12.4], 50); return { den: DEN.xam, r: 10, f: [5, 3, 12.5] };
    }],
    [21.4, 22, (u) => chetMay(u / 0.6)],
    // --- Gọi điện, đi nhờ người
    [22, 23.5, (u, t) => {
      xeTrenDoc(9); lanDa(9); trauNhin(t); nam.dat(gy, 6.2, 12.7, 0.1);
      nam.goi({ t, expression: 'wince', headYaw: 0.05 + sin(t * 2.3) * 0.1, headPitch: sin(t * 3.1) * 0.04 }); hien(nam, xe, trau); lem.visible = true;
      nhin(cam, [6.0, gy(6, 17.4) + 0.95, 17.6 - u * 0.2], [5.35, gy(5.8, 13) + 1.35, 12.4], 52); return { den: DEN.nang, r: 12, f: [5.5, 3, 12.5] };
    }],
    [23.5, 25.8, (u, t) => dienThoai(u, t, "Sen's Homestay", 'nha')],
    [25.8, 27.7, (u, t) => dienThoai(u, t, 'Thợ sửa xe', 'tho')],
    [27.7, 29.4, (u, t) => {
      const s = 1.35 * u + 0.8, x = -11.7 + 0.79 * s, z = 50.5 + 0.61 * s; nam.dat(gy, x, z, atan2(0.79, 0.61));
      nam.di(s, { t, A: 0.21, lean: -0.3 + sin(t * 8) * 0.03, expression: 'wince', headPitch: 0.12 }); hien(nam); lem.visible = true;
      nhin(cam, [-13.6, gy(-13.6, 55.6) + 2.1, 55.6], [-8.9, gy(-8.9, 51.5) + 1.2, 51.5], 56); return { den: DEN.nang, r: 15, f: [-9, 13, 52] };
    }],
    [29.4, 31, (u, t) => {
      const s = 1.3 * u;
      for (const [d, z0, lat, ph] of [[dan1, 27.4, 0.25, 0.2], [dan2, 28.5, -0.8, 0.6]]) { const z = di(z0, s), [x, zz] = P(z, lat); d.dat(gy, x, zz, yawX(z)); d.di(s + ph); }
      const z = di(30.1, s), [x, zz] = P(z, 0.1); nam.dat(gy, x, zz, yawX(z)); nam.di(s + 0.35, { t, A: 0.22, expression: 'sheepish' }); hien(dan1, dan2, nam); lem.visible = true;
      nhin(cam, [6.5, gy(6.5, 21.6) + 1.35, 21.6], [8.95, gy(8.6, 27.4) + 0.95, 27.4], 50); return { den: DEN.nang, r: 12, f: [8, 8, 27] };
    }],
    [31, 35, (u, t) => {
      xeTrenDoc(9); lanDa(9);
      datTrau(1.0, 7.4, 0.35, { t, mode: 'ngu' }); haXuong(THREE, trau.group, gy, 0.14);
      nam.dat(gy, 6.35, 12.5, 0.12); nam.dung({ t, expression: u < 1.4 ? 'wince' : 'sheepish', headYaw: lerp(-0.3, 0.02, ss(1, 1.6, u)), headPitch: -0.1 - 0.05 * sin(t * 2), lean: -0.07 }); lem.visible = true;
      dan1.dat(gy, 5.25, 10.55, -0.36); dan1.dung({ pelvis: [0, 0.52, -0.16], lean: 0.55, hands: { L: [0.2, 0.55, 0.5], R: [-0.16, 0.5 + sin(t * 5) * 0.03, 0.55] }, feet: { L: [0.17, 0, 0.12, 0], R: [-0.17, 0, -0.1, 0] } });
      hien(nam, xe, trau, dan1); camNga(1.15, 0.25 * ss(0, 4, u)); return { den: DEN.nang, r: 14, f: [5, 3, 12] };
    }],
    // --- Video trên mạng và ê kíp
    [35, 41, (u, t) => {
      const v = u * 0.85, z = di(26.5 - (v > 2.2 ? 0 : 0), 3.6 * (v % 2.6)); hien(con1, lai1); lem.visible = false;
      cuoiCon(con1, lai1, z, 0.2 * sin(v * 4), { roll: sin(v * 5) * 0.07, nay: Math.abs(sin(v * 9)) * 0.07, dung: 0.7 });
      const q = con1.group.position; thoiBui([q.x, q.y, q.z + 0.7], u + 1, 0.9, 1.1);
      if (u < 2.35) {
        S.chieu(DEN.nang, q.clone(), 12);
        const c = tren(di(z, 3.4), -0.75, 0.75); nhin(cam2, c, [q.x, q.y + 0.95, q.z], 52); sky.position.copy(cam2.position);
        renderer.setRenderTarget(rt); renderer.render(scene, cam2); renderer.setRenderTarget(null);
        dt.video(rt.texture, nhoTex(`v${floor(u * 5)}`, () => lopVideo(THREE, 0.15 + u * 0.18)));
      }
      const buoc = ss(1.4, 4, u) * 0.5; ekip(t, buoc); bui.visible = false;
      const k = ss(1.35, 2.15, u); hien(con1, lai1, quay, giu, cho, may, ...(u < 2.35 ? [dt] : []));
      nhin(cam, [4.5 + 0.2 * ss(1.8, 4, u), gy(4.5, 10.6) + 2.7, 10.6 - 0.4 * ss(1.8, 4, u)], [6.05, gy(6.6, 19) + 0.45, 19], 51);
      gan(dt.group, lerp(0, 0.03, k), lerp(0, -0.34, k * k), lerp(-0.178, -0.42, k), -0.5 * k, 0.12 * sin(u * 0.9) * (1 - k), 0.02 - 0.2 * k); dt.group.scale.setScalar(1);
      return { den: DEN.xam, r: 13, f: [6.5, 5, 18] };
    }],
    // --- Tua lại
    [41, 42, (u) => {
      if (u > 0.68) return xuongDoc(lerp(2.3, 0.2, (u - 0.68) / 0.32), u * 3);
      hien(nam, xe); lem.visible = false; bui.visible = false;
      const tau = u < 0.4 ? lerp(4.9, 3.4, u / 0.4) : lerp(3.4, 0.3, (u - 0.4) / 0.28); xeTrenDoc(tau); lanDa(tau);
      nhin(cam, [2.2 + sin(u * 70) * 0.03, gy(2.2, 5.6) + 0.95, 5.6], [5.05, gy(4.9, 12.6) + 0.9, 12.6], 50); return { den: DEN.nang, r: 11, f: [4.9, 3, 12.5] };
    }],
    // --- Để xe ở bãi
    [42, 45, (u, t) => { dayXe(u, t); nhin(cam, lerp3([-20.4, 21.4, 74], [-19.4, 19.6, 69.5], ss(0, 3, u)), [lerp(-11.8, slot.x, 0.7), 14.4, 57.5], 50); return { den: DEN.nang, r: 26, f: [-13, 14, 60] }; }],
    [45, 46.2, (u) => {
      dayXe(3, 42); xe.set({ keyState: 'on', kickstand: 1, knobProgress: ss(0.3, 0.72, u) }); hien(xe); khoaCan(0, 0.5); return { den: DEN.nang, r: 4, f: [slot.x, slot.y, slot.z] };
    }],
    [46.2, 48, (u, t) => {
      dayXe(3, t); xe.set({ keyState: 'off', kickstand: 1 }); const [nx, nz] = oCho(-1.15, -0.5); nam.dat(gy, nx, nz, slot.yaw + PI + 0.12);
      nam.dung({ t, expression: 'smiling', thumb: 'right', hands: { right: [0.27, 1.22 + sin(t * 5) * 0.015, 0.23] }, elbows: { right: [-0.28, -0.82, 0.5] }, headYaw: 0.12 });
      const [bx, bz] = oCho(-1.0, 1.5); datTrau(bx, bz, slot.yaw + PI - 0.25, { t, mode: 'nhin', nod: u * 1.7 }); hien(nam, xe, trau);
      const [cx, cz] = oCho(-7.0, 0.7), [lx, lz] = oCho(-1.1, 0.5); nhin(cam, [cx, slot.y + 1.75, cz], [lx, slot.y + 0.98, lz], 52); return { den: DEN.nang, r: 12, f: [slot.x, slot.y, slot.z] };
    }],
    // --- Đi bộ xuống
    [48, 50.4, (u, t) => {
      const s = 1.3 * u, z = di(29.6, s), [x, zz] = P(z, -0.45); nam.dat(gy, x, zz, yawX(z)); nam.di(s, { t, expression: 'smiling' });
      const zb = di(29.0, s), [bx, bz] = P(zb, 0.8); datTrau(bx, bz, yawX(zb), { t }, s); hien(nam, trau); lanDa(0); lem.visible = false;
      nhin(cam, tren(di(29.6, s * 0.85 - 5.4), 0.1, 2.9), tren(di(29.6, s * 0.85 + 3.2), 0.15, 0.7), 58); return { den: DEN.nang, r: 14, f: [x, gy(x, zz), zz] };
    }],
    [50.4, 53, (u, t) => {
      const s = 1.2 * u, z = di(14.3, s), [x, zz] = P(z, 0.3); nam.dat(gy, x, zz, yawX(z)); nam.di(s + 0.3, { t, expression: 'happy', headYaw: -0.1 });
      const zb = di(16.3, s), [bx, bz] = P(zb, -0.75); datTrau(bx, bz, yawX(zb), { t }, s); hien(nam, trau); lanDa(9);
      nhin(cam, [2.5, gy(2.5, 6.4) + 2.25, 6.4], [4.95, gy(4.9, 12.6) + 1.6, 12.6], 50); return { den: DEN.nang, r: 12, f: [4.8, 3, 12] };
    }],
    // --- Mắt Thần
    [53, 58, (u, t) => {
      const s = 1.15 * min(u, 1.9) - 0.3 * ss(1.4, 1.9, u), z = -11.3 - s, yaw = PI; nam.dat(gy, 0.2, z, yaw);
      const k = ss(1.75, 2.15, u); nam.di(u < 1.9 ? s : 1.885, { t, expression: 'surprised' }); const b = nam.spec; nam.dung({ t, expression: 'surprised', headPitch: 0.24, lean: 0.03 }); nam.dang(tron(b, nam.spec, k));
      const sb = min(s, 1.6); datTrau(1.75, -11.6 - sb, PI + 0.08, { t, pitch: -0.25 * k }, u < 1.8 ? sb : null); hien(nam, trau); lem.visible = false;
      nhin(cam, [0.3, 4.5 - 0.35 * ss(0, 5, u), -1.5], [0.1, lerp(-1.4, 6.6, ss(1.0, 3.3, u)), -54], 46); return { den: DEN.matThan, r: 20, f: [0, 1, -16] };
    }],
    // --- Chụp ảnh
    [58, 60.1, (u, t) => {
      nam.dat(gy, 0.3, -11.3, PI); nam.chup({ t, expression: u < 1.6 ? 'smiling' : 'surprised', headPitch: 0.06 });
      const s = 2.6 * ss(0.5, 1.75, u), x = 3.0 - s; datTrau(x + 0.05, -14, lerp(-PI / 2, 0.02, ss(1.35, 1.95, u)), { t, mode: u > 1.5 ? 'nhin' : 'nhai' }, u < 1.8 ? s : null); hien(nam, trau); lem.visible = false;
      nhin(cam, [6.3 - 0.3 * u, 1.75, -7.6], [0.55, 1.12, -12.9], 50); return { den: DEN.matThan, r: 14, f: [0, 1, -13] };
    }],
    [60.1, 64, (u) => {
      datTrau(0.35, -14, 0.04, { t: 0.3, mode: 'nhin', pitch: -0.1 }); hien(trau); trau.group.updateWorldMatrix(true, true);
      const h = new THREE.Vector3(0, 0.03, 0.2).applyMatrix4(trau.rig.headPivot.matrixWorld), e = new THREE.Vector3(...LO_MAT_THAN), p = h.clone().add(h.clone().sub(e).normalize().multiplyScalar(3.0));
      nhin(cam, p.toArray(), [e.x, e.y - 3.2, e.z], 47); return { den: DEN.matThan, r: 12, f: [0, 1, -14], anh: u };
    }],
    [64, 69, (u) => ({ phang: homeAnh[min(homeAnh.length - 1, floor((u / 5) * homeAnh.length + 1e-6))] })],
    [69, 73, (u, t) => {
      hien(nam, diaAn); lem.visible = false; nam.dat(() => 200, 0, 0, 0);
      const reo = Math.exp(-Math.max(0, u - 0.15) * 1.6) * (u > 0.15 ? 1 : 0), r = sin(u * 46) * 0.006 * reo;
      nam.dung({ t, expression: u < 1.2 ? 'sheepish' : 'smiling', headPitch: u < 1.2 ? -0.24 : lerp(-0.24, -0.1, ss(1.2, 1.6, u)), lean: -0.05 + r * 3, hands: { left: [0.185 + r, 1.1, -0.07], right: [0.19 - r, 1.06, 0.08] }, elbows: { left: [-0.5, -0.5, -0.7], right: [-0.5, -0.5, 0.7] }, ban: { left: { F: [0, 0.1, 1], P: [-1, 0, 0] }, right: { F: [0, 0.1, -1], P: [-1, 0, 0] } } });
      const a = 1 - (1 - kep((u - 0.85) / 0.5)) ** 3, b = 1 - (1 - kep((u - 1.15) / 0.5)) ** 3, { dia, to } = diaAn.userData;
      diaAn.position.set(0, 200, 0); dia.position.set(lerp(1.3, 0.17, a), 0.93, 0.85); to.position.set(lerp(-1.3, -0.2, b), 0.93, 0.85); dia.scale.setScalar(0.88); dia.rotation.set(0.42, 0.2 + 0.1 * sin(t), 0); to.rotation.set(0.4, 0, 0);
      nhin(cam, [0, 201.5, 2.75], [0, !namMoi ? 201.27 : ngo ? 201.5 : 201.36, 0], !namMoi ? 41 : ngo ? 45 : 43); return { den: DEN.nang, r: 5, f: [0, 200.5, 0], nen: nenMo };
    }],
  ];

  /** Nam khua tay "bla bla bla" xin người dân ở quán giúp. */
  const oQuan = (a, b) => [SHOP.x + a * cos(SHOP.yaw) + b * sin(SHOP.yaw), SHOP.z - a * sin(SHOP.yaw) + b * cos(SHOP.yaw)];
  const huongQuan = (a, b) => atan2(a * cos(SHOP.yaw) + b * sin(SHOP.yaw), -a * sin(SHOP.yaw) + b * cos(SHOP.yaw));
  let miengNam = [540, 900], dauDan = [800, 900];
  function blaBla(u, t) {
    const [nx, nz] = oQuan(-1.75, 3.35), xin = ss(2.05, 2.3, u), noi = u < 2.75 ? 1 : 0, q = (a, b) => lerp3(a, b, xin), n = sin(u * 15);
    const chi = ss(0, 0.15, u) * (1 - ss(0.75, 0.95, u)), lan = 1 - chi, v = u * 11;
    // chỉ tay về phía dốc, rồi quay hai tay tả cú lăn, rồi chắp tay xin
    const phai = lerp3([0.34 + cos(v) * 0.13, 1.3 + sin(v) * 0.17, 0.24], [0.12, 1.42 + n * 0.05, 0.62], chi), trai = lerp3([0.34 + cos(v + PI) * 0.13, 1.3 + sin(v + PI) * 0.17, -0.24], [0.32, 1.16 + n * 0.07, -0.26], chi);
    nam.dat(gy, nx, nz, huongQuan(0.62, 0.85)); nam.haMieng(noi ? 0.35 + 0.95 * Math.abs(sin(u * 12.5)) : 0.8);
    const cui = xin * (0.12 + 0.07 * Math.abs(sin((u - 2.05) * 9)));
    nam.dung({ t: 1, expression: xin > 0.5 ? 'wince' : u < 0.95 ? 'panicked' : sin(u * 6) > 0 ? 'happy' : 'panicked', headYaw: lerp(0.12 * sin(u * 5), 0.1, xin), headRoll: 0.09 * sin(u * 7) * (1 - xin), headPitch: -0.04 - cui * 0.8, lean: -0.05 - 0.05 * n * lan * (1 - xin) - cui,
      hands: { right: q(phai, [0.33, 1.24, 0.028]), left: q(trai, [0.33, 1.24, -0.028]) }, elbows: { right: [-0.2, -0.7, 0.7], left: [-0.2, -0.7, -0.7] },
      ban: xin > 0.5 ? { right: { F: [0.35, 0.94, 0], P: [0, 0, -1], kieu: 'xoe' }, left: { F: [0.35, 0.94, 0], P: [0, 0, 1], kieu: 'xoe' } } : { right: chi > 0.5 ? { F: [0.35, 0.05, 0.93], P: [0, -1, 0], kieu: 'xoe' } : 'xoe', left: 'xoe' } });
    nam.group.position.y += 0.05 * Math.abs(sin(u * 8)) * (1 - xin); // nhấp nhổm
    const gat = u > 2.4 ? 0.22 * Math.abs(sin((u - 2.4) * 8)) : 0, [ax, az] = oQuan(-0.5, 3.2), [bx, bz] = oQuan(-0.98, 2.2);
    dan1.dat(gy, ax, az, atan2(nx - ax, nz - az)); dan1.dung({ pelvis: [0, 0.88, -0.03], lean: -0.03, head: [gat, 0], hands: { L: [0.06, 1.1, 0.24], R: u < 2.3 ? [-0.1, 1.56, 0.13] : [-0.24, 0.84, 0.06] } }); // gãi cằm rồi gật
    dan2.dat(gy, bx, bz, atan2(nx - bx, nz - bz)); dan2.dung({ lean: 0.05 * sin(u * 2), head: [gat * 0.8, 0.15 * sin(u * 3)], hands: { L: [0.21, 0.98, 0.1], R: [-0.21, 0.98, 0.1] }, elbows: { L: [1, 0, -0.3], R: [-1, 0, -0.3] } });
    hien(nam, dan1, dan2); lem.visible = true;
    const [cx, cz] = oQuan(-2.35, 7.9 - 0.12 * u), y = gy(nx, nz), [lx, lz] = oQuan(-1.12, 3.1);
    nhin(cam, [cx, y + 1.6, cz], [lx, y + 1.5, lz], 48);
    const chieu = (p) => { const k = p.clone().project(cam); return [(k.x + 1) * 540, (1 - k.y) * 960]; };
    miengNam = chieu(tamDau().add(new THREE.Vector3(0, 0.27, 0))); dauDan = chieu(new THREE.Vector3(ax, gy(ax, az) + 1.76, az));
    return { den: DEN.nang, r: 12, f: [nx, y, nz] };
  }
  /** Hết dốc, Nam chạy ra bãi cỏ tới trước núi Mắt Thần rồi thắng lại. */
  function toiNui(u, t) {
    const s = 8.6 * u - 2.6 * u * u, z = di(2.6, s), dung = ss(0.75, 1.1, u);
    cuoiXe(z, 0.1 * sin(u * 3), null, { t, expression: 'happy', headYaw: 0.35 * sin(u * 5), headPitch: 0.1, leanPitch: 0.1 * dung, leftFootDown: 0.6 * dung, speed: 30 }, { wheelSpin: quangDuong(z) / 0.262, frontBrake: 0.5 * dung, rearBrake: 0.5 * dung }, { roll: sin(u * 5) * 0.05, lift: Math.abs(sin(t * 15)) * 0.012 * (1 - dung) });
    lanDa(0); hien(nam, xe); lem.visible = false;
    const q = xe.group.position; thoiBui([q.x + 0.1, q.y, q.z + 0.8], t, 0.45, 0.8);
    const zc = q.z + 4.7 + 0.5 * u, xc = lerp(q.x, 0.4, 0.25) + 0.75; const m = ss(0, 0.8, u); nhin(cam, [xc, gy(xc, zc) + lerp(1.15, 1.95, m), zc], [0.4, lerp(-2.5, 3.6, m), -54], lerp(60, 54, m));
    return { den: DEN.nang, r: 14, f: [q.x, q.y, q.z - 2] };
  }
  /** Xe nằm đó khục khặc mấy tiếng, phụt khói rồi tắt hẳn. v: giây trong cảnh dài 1 giây. */
  const khoi = new THREE.Group(); for (let i = 0; i < 16; i++) khoi.add(new THREE.Mesh(buiGeo, new THREE.MeshStandardMaterial({ color: i % 3 ? 0x5b5d61 : 0x8b8d90, roughness: 1, flatShading: true, transparent: true, opacity: 0, depthWrite: false }))); scene.add(khoi);
  let ongXa = [500, 1100];
  function chetMay(v) {
    xeTrenDoc(5.0); const con = 1 - ss(0.5, 0.62, v), giat = con * Math.abs(sin(v * PI * 6)) ** 3;
    xe.set({ keyState: con > 0.5 ? 'on' : 'off', wheelSpin: 64 + 1.6 * min(v, 0.6) + 0.12 * sin(v * 60) * con });
    xe.group.rotation.z += 0.035 * giat * sin(v * 95); xe.group.position.y += 0.03 * giat;
    nam.ngoi({ t: v, expression: 'surprised', headYaw: 0.75, headPitch: -0.12, lean: 0.12 }); nam.haMieng(1); haXuong(THREE, nam.group, gy, 0.02); hien(nam, xe);
    const p = trongXe(-0.42, 0.42, -0.12); khoi.visible = true;
    khoi.children.forEach((m, i) => { const t0 = [0.02, 0.2, 0.36, 0.52][i % 4], a = v - t0, k = kep(a / 0.75), g = rnd(i, 2) * PI * 2, r = 0.05 + 0.32 * k * rnd(i, 3); m.visible = a > 0; m.position.set(p[0] + cos(g) * r - 0.12 * k, p[1] + 0.12 + 0.85 * k * (0.6 + 0.5 * rnd(i, 4)), p[2] + sin(g) * r); m.scale.setScalar(0.06 + 0.17 * k * (0.7 + 0.5 * rnd(i, 5))); m.material.opacity = 0.8 * (1 - k) ** 0.7; });
    nhin(cam, [4.35 - 0.05 * v, gy(4.4, 16.1) + 1.2, 16.1], [4.5, gy(4.5, 12.4) + 0.8, 12.4], 50);
    const c = new THREE.Vector3(...p).project(cam); ongXa = [(c.x + 1) * 540, (1 - c.y) * 960];
    return { den: DEN.xam, r: 8, f: [5, 3, 12.5] };
  }
  function xuongDoc(u, t) {
      const z = di(31.4, 3.3 * u + 0.25 * u * u), nay = sin(t * 17) * 0.03 + sin(t * 27) * 0.018;
      cuoiXe(z, sin(u * 2.4) * 0.35, null, { t, expression: 'panicked', leanPitch: -0.1, leanRoll: sin(t * 9) * 0.12, frontBrake: 0.5, rearBrake: 0.5 }, { wheelSpin: quangDuong(z) / 0.262, frontBrake: 0.6, rearBrake: 0.6, steer: sin(t * 8) * 0.12 }, { roll: sin(t * 9) * 0.06, lift: Math.abs(nay) });
      lanDa(0); hien(nam, xe); lem.visible = false;
      const q = [xe.group.position.x, xe.group.position.y, xe.group.position.z]; thoiBui([q[0] + 0.1, q[1], q[2] + 0.8], t, 0.7, 0.8);
      banSoi([q[0], q[1], q[2] + 0.5], t, 0, 0.6);
      const zc = di(z, -4.3), c = tren(zc, 0.15, 2.15), g = tren(di(z, 4.6), 0, 0.5); c[1] += nay * 0.8;
      nhin(cam, c, lerp3([q[0], q[1] + 0.9, q[2]], g, 0.3), 58); return { den: DEN.xam, r: 14, f: q };
  }
  function vitGa(a, u) { const r = 0.62, y = xe.group.rotation.y, q = xe.group.position, b = [q.x - sin(y) * r, q.y, q.z - cos(y) * r]; banSoi(b, a + 0.2, y + PI, 1); thoiBui(b, a + 0.5, 0.9, 1.1); }
  function dauDoc(u, t) {
    const dau = 7.4 * (1 - (1 - kep(u / 1.9)) ** 2), sau = u > 4.75 ? 1.9 * (u - 4.75) ** 2 + 0.6 * (u - 4.75) : 0, z = di(70, dau + sau);
    const nhinXe = ss(2.9, 3.3, u) * (1 - ss(4.6, 5, u));
    cuoiXe(z, 0.35, null, { t, expression: u < 2.9 ? 'happy' : 'focused', leftFootDown: ss(1.5, 1.9, u) * (1 - ss(4.75, 5, u)), headYaw: nhinXe * 0.55 }, { wheelSpin: (dau + sau) / 0.262, speed: u < 1.9 ? 15 : 0 });
    cuoiCon(con1, lai1, di(77.6, 7.6 * max(0, u - 1.3)), -1.25, { roll: sin(u * 3) * 0.05 }); cuoiCon(con2, lai2, di(77.6, 7.6 * max(0, u - 1.95)), -1.0, { roll: -sin(u * 3) * 0.05 });
    const [bx, bz] = oCho(-1.55, 0.05); datTrau(bx, bz, slot.yaw + PI + 0.62, { t, mode: u > 3 ? 'nhin' : 'nhai', yaw: u > 3 ? sin((u - 3) * 2.6) * 0.9 : 0, nod: u > 3 ? (u - 3) * 1.8 : 0 });
    lanDa(0); lem.visible = false; hien(nam, xe, trau, ...(u > 1.3 ? [con1, lai1] : []), ...(u > 1.95 ? [con2, lai2] : []));
    if (u > 2.4) { const q = con2.group.position; thoiBui([q.x, q.y, q.z + 0.8], u, 0.55, 1); }
  }
  function dayXe(u, t) {
    const s = 3.3 * ss(-0.3, 2.75, u) - 3.3 * ss(-0.3, 2.75, 0), S1 = 3.3 * (1 - ss(-0.3, 2.75, 0)), con = S1 - s, cong = kep(con / S1);
    const [x, z] = oCho(-con, 1.0 * cong * cong), yaw = slot.yaw + 0.5 * cong; datXe(xe, gy, x, z, yaw); xe.set({ keyState: 'on', kickstand: u > 2.8 ? 1 : 0, steer: 0.12 * cong, wheelSpin: s / 0.262, speed: 0 });
    const l = [cos(yaw), -sin(yaw)]; nam.dat(gy, x + l[0] * 0.44 + sin(yaw) * 0.06, z + l[1] * 0.44 + cos(yaw) * 0.06, yaw);
    nam.di(s, { t, arm: 0, lean: -0.14, expression: 'smiling', hands: { left: [0.18, 0.985, 0.16], right: [-0.2, 0.82, 0.4] }, elbows: { left: [-0.5, -0.7, -0.4], right: [-0.7, -0.3, 0.2] }, ban: { left: 'nam', right: { F: [0.55, -0.1, 0.8], P: [0, -1, 0], kieu: 'tha' } } });
    const [bx, bz] = oCho(-2.3, -2.9); datTrau(bx, bz, slot.yaw + PI - 0.75, { t, mode: 'nhai' }); hien(nam, xe, trau); lanDa(9); lem.visible = false;
  }
  function khoaCan(rung, xa = 0) {
    nhin(cam, trongXe(-0.03 - 0.02 * xa, 0.86 + rung, 0.085), trongXe(0.244, 0.735 + rung, 0.08), 40);
    denCan.position.set(...trongXe(-0.02, 1.02, -0.14)); denCan.intensity = 1.1;
  }
  function dienThoai(u, t, ten, loai, so = '') {
    xeTrenDoc(9); trauNhin(t); hien(xe, trau, dt); lanDa(9);
    if (loai === 'nha') nhin(cam, [6.4, gy(6, 17.4) + 1.2, 17.2], [4.7, gy(5.2, 12) + 0.6, 12], 46);
    else nhin(cam, [2.0, 3.2, -2], [-16, 6, 26], 46);
    dt.goi(nhoTex(`${loai}${floor(((u * 0.9) % 1) * 10)}`, () => manHinhGoi(THREE, { ten, so, loai, nhip: floor(((u * 0.9) % 1) * 10) / 10 })));
    const v = 1 - (1 - kep(u / 0.25)) ** 3, r = sin(t * 60) * 0.0009 * (sin(t * 5) > 0 ? 1 : 0);
    gan(dt.group, r, lerp(-0.2, -0.036, v), -0.262, -0.05, 0.1 * sin(t * 1.3), 0.03 + r * 5); dt.group.scale.setScalar(1);
    return { den: DEN.nang, r: 14, f: loai === 'nha' ? [5, 3, 12] : [-6, 4, 14] };
  }

  /** Mở đầu mới (công tắc hookMoi), theo giờ phim 0-4,2: xe trượt văng sỏi, cận mặt, lùi ra thấy núi. */
  function moDauMoi(T) {
    if (T < 0.85) {
      const tau = 3.0 + T * 1.75; xeTrenDoc(tau); lanDa(tau); nam.haMieng(1.6); if (namMoi) nam.lamLem(false); hien(nam, xe);
      const g = gy(6.0, 15.4), r = Math.exp(-T * 2.2) * 0.035 + (T > 0.68 ? 0.07 * Math.exp(-(T - 0.68) * 12) : 0);
      const lui = ss(0.12, 0.6, T), zc = 15.5 + 1.5 * lui; // lùi theo Nam khi bước ra khỏi xe
      nhin(cam, [5.55 + 0.25 * lui + sin(T * 71) * r, lerp(g, gy(6.3, 17), lui) + 0.85 + 0.35 * lui + sin(T * 83) * r, zc + 0.5], [5.1 + 0.4 * lui, gy(5, 12.2) + 0.95 + 0.4 * lui, 12.2], 58);
      cam.rotateZ(-0.09 + 0.05 * T); cam.updateMatrixWorld(true);
      const b = [4.5, gy(4.5, 12) + 0.15, 12.0], p = cam.position; soi.visible = true;
      soi.children.forEach((m, i) => { // sỏi văng thẳng về phía máy quay
        const chu = 0.6, tuoi = (T + 0.3 + rnd(i, 1) * chu) % chu, k = tuoi / chu, a = (rnd(i, 2) - 0.5) * 2.4, h = (rnd(i, 3) - 0.35) * 1.5;
        m.visible = k > 0.05; m.position.set(lerp(b[0], p.x + a, k), lerp(b[1], p.y + h, k) + 0.7 * k * (1 - k), lerp(b[2], p.z - 0.5, k)); m.rotation.set(tuoi * 11 + i, tuoi * 8, i); m.scale.setScalar(0.02 + rnd(i, 5) * 0.035);
      });
      thoiBui(b, T + 1, 1, 1.3); return { den: DEN.xam, r: 10, f: [5, 3, 12.5] };
    }
    xeTrenDoc(9); lanDa(9); lem.visible = true;
    if (T < 2.65) {
      const u = T - 0.85, dam = T > 1.42 ? Math.exp(-(T - 1.42) * 5) : 0; // giật máy đúng tiếng "KHÔNG" trauMoDau(T + 2, ss(0.1, 0.5, u));
      nam.ngoi({ t: T, expression: 'surprised', headPitch: 0.03, headYaw: 0.1 + 0.05 * sin(u * 9), headRoll: 0.06 * sin(u * 7), lean: 0.12 }); nam.haMieng(1.75);
      haXuong(THREE, nam.group, gy, 0.02); hien(nam, xe, trau); thoiBui([6.1, nam.group.position.y, 12.7], u + 2, 0.4, 0.9);
      const h = tamDau(), k = 1 - (1 - kep(u / 0.28)) ** 3, d = lerp(2.3, 1.5, k) - 0.05 * u - 0.16 * ss(1.42, 1.5, T) - 0.12 * dam, a = 0.3;
      nhin(cam, [h.x + sin(a) * d, h.y + 0.05, h.z + cos(a) * d], [h.x + 0.19 * cos(a), h.y - 0.05, h.z - 0.19 * sin(a)], 58); cam.rotateZ(0.05 * dam * sin((T - 1.42) * 45)); cam.updateMatrixWorld(true); return { den: DEN.xam, r: 9, f: [5.5, 4, 11.5] };
    }
    const u = T - 2.65, k = 1 - (1 - kep(u / 0.55)) ** 3; trauMoDau(T, 1);
    nam.ngoi({ t: T, expression: 'wince', headPitch: 0.02, headYaw: 0.1 * sin(u * 4), lean: 0.05 }); haXuong(THREE, nam.group, gy, 0.02); hien(nam, xe, trau);
    nhin(cam, lerp3([5.9, gy(5.8, 16) + 1.0, 15.6], [5.65, gy(5.8, 18) + 1.35, 18.1 + 0.15 * u], k), [4.85, gy(5.8, 18) - 0.05, 8], 58); return { den: DEN.xam, r: 14, f: [5, 3, 12] };
  }

  // ==================== CHỮ ====================
  const V = '#fde047';
  function chu(x, t, T0) {
    if (T0 >= CHEN[0] && T0 < CHEN[0] + CHEN[1]) {
      const u = ((T0 - CHEN[0]) * 3) / CHEN[1], [mx, my] = miengNam, [a, s] = [[0, 'BLA!'], [0.45, 'BLA BLA!'], [0.95, 'BLA BLA BLA!'], [2.15, 'GIÚP EM VỚI!']].findLast(([k]) => u >= k), rung = u < 2.15 ? sin(u * 40) * 5 : 0;
      C.bong(x, s, { cx: min(max(mx + 40, 420), 560) + rung, cy: max(my - 175, 535), co: 100, duoi: [mx, my], u: u - a, ra: 3 - u });
      if (u > 0.7 && u < 2.05) C.bong(x, '?', { cx: dauDan[0] + 70, cy: dauDan[1] - 90, co: 84, duoi: [dauDan[0] + 10, dauDan[1]], u: u - 0.7, ra: 2.05 - u });
    }
    const T = (a, b, o) => { if (t >= a && t < b) C.the(x, { ...o, u: a ? t - a : 1, ra: b - t }); };
    // hai thẻ mở đầu: hiện ngay, không mờ dần
    if (hookMoi && T0 < 4.2) {
      if (T0 < 2.65) C.hook(x, [['ĐI NÚI MẮT THẦN', T0], ['MÀ KHÔNG VỀ ĐƯỢC?', T0 - 1.42]], { rung: T0 < 0.3 ? sin(T0 * 90) * 7 * (1 - T0 / 0.3) : 0 }); else C.hook(x, [[null], ['ĐỪNG NHƯ ANH NAM.', T0 - 2.7]], {});
    } else if (t < 2.5) C.the(x, { kieu: 'thuong', cac: [['ĐI NÚI MẮT THẦN', 74], ['MÀ KHÔNG VỀ ĐƯỢC?', 74, V]] });
    else if (t < 5) C.the(x, { kieu: 'thuong', cac: [['ĐỪNG NHƯ', 124, V], ['ANH NAM.', 124, V]] });
    T(5.4, 11, { kieu: 'sai', cac: [['Thấy người ta xuống được,', 60], ['mình cũng xuống', 60]] });
    T(11.15, 13, { kieu: 'thuong', cac: [['Xuống thì được…', 76]] });
    T(13.5, 16.6, { kieu: 'thuong', cac: [['Check-in đủ kiểu', 76, V]] });
    T(16.9, 20.1, { kieu: 'sai', cac: [['Đến lúc chạy lên:', 58], ['BÁNH TRƯỢT, MẤT ĐÀ', 74, V]] });
    T(20.3, 22, { kieu: 'sai', cac: [['Đổ xe, chết máy', 80]] });
    if (t >= 21.4 && t < 22) { const v = (t - 21.4) / 0.6, tat = v >= 0.56; C.bong(x, tat ? 'TỊT!' : 'KHỤC KHỤC…', { cx: 420 + (tat ? 0 : sin(v * 70) * 7), cy: 640, co: tat ? 120 : 84, duoi: ongXa, u: tat ? v - 0.56 : v }); }
    if (t >= 22 && t < 32) C.dongHo(x, { phut: 45 * (1 - (1 - kep((T0 - gioPhim(22)) / (gioPhim(32) - gioPhim(22)))) ** 1.15), u: t - 22 });
    T(25.9, 29.4, { kieu: 'thuong', y: 446, cac: [['Giữa trưa, thợ chưa nghe máy', 54]] });
    T(32, 35, { kieu: 'sai', cac: [['MẤT 45 PHÚT', 84, V], ['Xuống được,', 56], ['mà không lên nổi', 56]] });
    if (t >= 35.1 && t < HET_VIDEO) C.the(x, { kieu: 'thuong', cac: t < 36.7 ? [['Video bạn xem trên mạng:', 62]] : [['Video bạn xem trên mạng:', 62], ['CÓ CẢ EKIP, XE CHUYÊN DỤNG', 66, V]], u: t - 35.1, ra: HET_VIDEO - t });
    if (t >= 41 && t < 42) C.tuaLai(x, t - 41);
    T(43.2, 47.2, { kieu: 'dung', cac: [['ĐỂ XE Ở BÃI', 86], ['Miễn phí', 60, V]] });
    if (t >= 48 && t < 53) { const di5 = gioPhim(48), v = T0 - di5; C.dongHo(x, { phut: 5 * kep(v / 1.5), u: v, nhay: v > 1.5 ? Math.exp(-(v - 1.5) * 7) : 0 }); T(48.15, 53, { kieu: 'dung', y: 446, cac: [['ĐI BỘ XUỐNG', 70], ['CHỈ 5 PHÚT', 84, V]] }); }
    if (t >= 54.8 && t < HET_NUI) C.tua(x, 'NÚI MẮT THẦN', { u: t - 54.7, ra: HET_NUI - t });
    T(60.15, 62.1, { kieu: 'thuong', cac: [['Chỉ có 2N1Đ hay 3N2Đ?', 62], ['ĐỪNG MẤT THỜI GIAN GIỮA DỐC', 62, V]] });
    if (t >= 64.5 && t < 69) C.theKet(x, t - 64.5, 69 - t);
    T(69.4, 73.2, { kieu: 'thuong', cac: [['TẬP SAU:', 66], ['ĂN GÌ Ở CAO BẰNG?', 84, V]] });
  }

  const ra = document.createElement('canvas'); ra.width = W; ra.height = H;
  const x2 = ra.getContext('2d'), tl = W / 1080;
  let tamNhin = null, laHome = false;
  /** sach: chỉ vẽ cảnh, không chữ (để xem riêng nhân vật). */
  function ve(T0, sach = false) {
    T0 = kep(T0, 0, DAI - 1e-4);
    const chen = T0 >= CHEN[0] && T0 < CHEN[0] + CHEN[1], t = gioGoc(T0);
    const c = CANH.find(([a, b]) => t >= a && t < b);
    denCan.intensity = 0; bui.visible = soi.visible = khoi.visible = false; xe.hongKhoa(0); xe.set({ knobProgress: null }); nam.haMieng(1); if (namMoi) { nam.mu(doiMu(t)); nam.lamLem(lamBan(t)); } s10.visible = s02.visible = sky.visible = true; scene.background = null;
    const o = hookMoi && T0 < 4.2 ? moDauMoi(T0) : chen ? blaBla(((T0 - CHEN[0]) * 3) / CHEN[1], T0) : c[2](t - c[0], t); datMu(t);
    x2.setTransform(1, 0, 0, 1, 0, 0);
    if (o.phang) x2.drawImage(o.phang, 0, 0, W, H);
    else {
      S.chieu(o.den, new THREE.Vector3(...o.f), o.r); sky.position.copy(cam.position);
      if (o.nen) { s10.visible = s02.visible = sky.visible = false; scene.background = o.nen; scene.fog = null; }
      renderer.render(scene, cam);
      if (o.anh === undefined) x2.drawImage(renderer.domElement, 0, 0, W, H);
    }
    x2.setTransform(tl, 0, 0, tl, 0, 0);
    if (o.anh !== undefined) { // tấm ảnh Nam chụp
      const u = o.anh, k = 1 - (1 - kep(u / 0.35)) ** 3, s = lerp(1.25, 1, k) + 0.012 * u;
      const g = x2.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#24404a'); g.addColorStop(1, '#12222a'); x2.fillStyle = g; x2.fillRect(0, 0, 1080, 1920);
      x2.save(); x2.translate(520, 1010); x2.rotate(lerp(0.12, -0.035, k)); x2.scale(s, s); x2.shadowColor = 'rgba(0,0,0,.55)'; x2.shadowBlur = 50; x2.shadowOffsetY = 20;
      x2.fillStyle = '#fbfaf5'; x2.fillRect(-405, -490, 810, 1000); x2.shadowColor = 'transparent';
      x2.drawImage(renderer.domElement, 0, H * 0.125, W, H * 0.6, -365, -450, 730, 730 * (0.6 * 16 / 9)); x2.restore();
      if (u < 0.22) { x2.fillStyle = `rgba(255,255,255,${1 - u / 0.22})`; x2.fillRect(0, 0, 1080, 1920); }
    }
    if (o.chop !== undefined && o.chop < 0.16) { x2.fillStyle = `rgba(255,255,255,${0.95 * (1 - o.chop / 0.16)})`; x2.fillRect(0, 0, 1080, 1920); } // đèn chớp mỗi kiểu ảnh
    C.khung.length = 0;
    if (sach) return ra;
    chu(x2, t, T0);
    const cho = CHO_CHU.findLast(([a]) => T0 >= a);
    if (hookMoi && T0 < 4.2) C.chuKy(x2, 505, 1640); else if (cho) C.chuKy(x2, cho[1], cho[2]);
    laHome = Boolean(o.phang); tamNhin = o.phang || o.anh !== undefined ? null : cam;
    return ra;
  }
  return {
    ve, canvas: ra, CANH, renderer, scene, cam, s02, sky,
    /** Các vùng chữ ký phải tránh ở khung vừa vẽ, toạ độ 1080x1920: [loại, trái, trên, phải, dưới]. */
    vungTranh() {
      const v = C.khung.map((k) => ['the', ...k]);
      if (laHome) v.push(['the', 120, 850, 960, 1130]); // biển hiệu homestay
      if (!tamNhin) return v;
      const chieu = (ds) => { const p = ds.map((q) => q.clone().project(tamNhin)); if (p.some((q) => q.z > 1 || q.z < -1)) return null; const X = p.map((q) => (q.x + 1) * 540), Y = p.map((q) => (1 - q.y) * 960); return [min(...X), min(...Y), max(...X), max(...Y)]; };
      if (nam.group.visible) {
        const c = tamDau(), r = !namMoi ? 0.16 : ngo ? 0.255 : 0.22;
        const b = chieu([[r, 0], [-r, 0], [0, r], [0, -r]].map(([a, h]) => new THREE.Vector3(a, h, 0).applyQuaternion(tamNhin.quaternion).add(c)));
        if (b && b[2] > 0 && b[0] < 1080 && b[3] > 0 && b[1] < 1920) v.push(['mat', ...b]);
      }
      if (dt.group.visible) { const q = new THREE.Box3().setFromObject(dt.group), b = chieu([q.min, q.max]); if (b) v.push(['so', b[0], b[1] + (b[3] - b[1]) * 0.06, b[2], b[1] + (b[3] - b[1]) * 0.64]); }
      const lo = new THREE.Vector3(...LO_MAT_THAN), L = chieu([lo.clone().add(new THREE.Vector3(-3, -2, 0)), lo.clone().add(new THREE.Vector3(3, 2, 0))]);
      if (L) v.push(['lo', ...L]);
      return v;
    },
    async napHome(n) {
      for (let i = 0; i < n; i++) { const im = new Image(); im.src = `/tap-3-mat-than/ban-nhap/${namMoi ? 'homestay-hd' : 'homestay'}/${String(i).padStart(4, '0')}.jpg`; await new Promise((ok, no) => { im.onload = ok; im.onerror = no; }); /* không giải nén sẵn: 105 ảnh 1080p sẽ chiếm gần 1 GB RAM */ homeAnh.push(im); }
      const c = document.createElement('canvas'); c.width = 270; c.height = 480; const q = c.getContext('2d'); q.filter = 'blur(7px) brightness(.72) saturate(1.1)'; q.drawImage(homeAnh[n - 1], -20, -36, 310, 551);
      nenMo = new THREE.CanvasTexture(c); nenMo.colorSpace = THREE.SRGBColorSpace;
    },
  };
}
