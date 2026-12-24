/**
 * Đồ phụ tập 3: người không mặt, xe côn bánh gai, máy quay, điện thoại.
 * Low-poly, flatShading, không logo. Quy ước: +Z là phía trước, -X là bên phải.
 */
import { makeMat } from '/thu-vien-cao-bang/src/cb-geo.mjs';
import { bakeGroup } from '/thu-vien-cao-bang/src/cb-terrain.mjs';
import { khop2, banChan } from '/tap-3-mat-than/src/nhan-vat.mjs';

// ==================== NGƯỜI KHÔNG MẶT ====================
/** helmet: null | màu (mũ trùm kín mặt, kính đen) ; dep: đi dép ; non: màu mũ lưỡi trai */
export function taoNguoi(THREE, { ao = 0x6c7a86, quan = 0x3c4148, da = 0xc99b78, toc = 0x1d1b1a, helmet = null, non = null, dep = false, giap = null, cao = 1, name = 'Nguoi' } = {}) {
  const group = new THREE.Group();
  group.name = name;
  group.rotation.order = 'YXZ';
  const rig = new THREE.Group();
  rig.scale.setScalar(cao);
  group.add(rig);
  const m = (c, r = 0.85) => makeMat(THREE, c, { roughness: r });
  const mAo = m(ao), mQuan = m(quan), mDa = m(da), mToc = m(toc), mDen = m(0x17181b, 0.35);
  const tay = helmet !== null ? m(0x22252a) : mDa;
  const add = (p, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(sx, sy, sz);
    p.add(o);
    return o;
  };
  // Thân
  const pelvis = new THREE.Group();
  const torso = new THREE.Group();
  const head = new THREE.Group();
  rig.add(pelvis);
  pelvis.add(torso);
  torso.add(head);
  const tb = new THREE.Group();
  add(tb, new THREE.CylinderGeometry(0.2, 0.155, 0.46, 8), mAo, 0, 0.24, 0, 0, Math.PI / 8, 0, 1, 1, 0.68);
  add(tb, new THREE.CylinderGeometry(0.11, 0.2, 0.08, 8), mAo, 0, 0.5, 0, 0, Math.PI / 8, 0, 1, 1, 0.68);
  add(tb, new THREE.CylinderGeometry(0.05, 0.055, 0.1, 7), mDa, 0, 0.57, 0);
  if (giap !== null) { // áo giáp / áo gi-lê ngoài
    add(tb, new THREE.CylinderGeometry(0.215, 0.175, 0.34, 8), m(giap), 0, 0.29, 0, 0, Math.PI / 8, 0, 1, 1, 0.72);
  }
  torso.add(bakeGroup(THREE, tb, 'than'));
  const pb = new THREE.Group();
  add(pb, new THREE.CylinderGeometry(0.16, 0.15, 0.18, 8), mQuan, 0, -0.02, 0, 0, Math.PI / 8, 0, 1, 1, 0.76);
  pelvis.add(bakeGroup(THREE, pb, 'hong'));
  // Đầu: không mắt mũi miệng
  const hb = new THREE.Group();
  if (helmet !== null) {
    add(hb, new THREE.IcosahedronGeometry(0.155, 2), m(helmet, 0.45), 0, 0.02, -0.01, 0, 0, 0, 0.94, 1.02, 1.08);
    add(hb, new THREE.BoxGeometry(0.2, 0.1, 0.1), m(helmet, 0.45), 0, -0.085, 0.115, 0.15);
    add(hb, new THREE.CylinderGeometry(0.157, 0.15, 0.1, 10, 1, false, -1.05, 2.1), mDen, 0, 0.025, 0.012, 0, 0, 0, 0.98, 1, 1.08); // kính đen
    add(hb, new THREE.BoxGeometry(0.2, 0.02, 0.12), m(helmet, 0.45), 0, 0.12, 0.15, -0.2); // lưỡi che
  } else {
    add(hb, new THREE.IcosahedronGeometry(0.115, 1), mDa, 0, 0, 0, 0, 0, 0, 0.9, 1.12, 0.98);
    if (non !== null) {
      add(hb, new THREE.SphereGeometry(0.124, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), m(non), 0, 0.03, -0.005);
      add(hb, new THREE.BoxGeometry(0.15, 0.015, 0.11), m(non), 0, 0.04, 0.14, 0.12);
    }
    add(hb, new THREE.IcosahedronGeometry(0.12, 1), mToc, 0, non !== null ? 0.0 : 0.035, -0.03, 0, 0, 0, 0.95, non !== null ? 0.8 : 1.0, 0.92);
  }
  head.position.set(0, 0.69, 0.015);
  head.add(bakeGroup(THREE, hb, 'dau'));

  // Tay chân: ống dài 1 m, co giãn theo khớp
  const tube = (r0, r1, mat) => {
    const g = new THREE.CylinderGeometry(r1, r0, 1, 7);
    g.translate(0, 0.5, 0);
    const o = new THREE.Mesh(g, mat);
    o.castShadow = o.receiveShadow = true;
    rig.add(o);
    return o;
  };
  const ball = (r, mat) => { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat); o.castShadow = true; rig.add(o); return o; };
  const foot = () => {
    const g = new THREE.Group();
    if (dep) { // dép tổ ong / dép lê
      add(g, new THREE.BoxGeometry(0.095, 0.025, 0.26), m(0x7a5b3c), 0, 0.013, 0.05);
      add(g, new THREE.BoxGeometry(0.075, 0.045, 0.21), mDa, 0, 0.045, 0.05);
      add(g, new THREE.BoxGeometry(0.1, 0.03, 0.06), m(0x5a4029), 0, 0.066, 0.085);
    } else {
      add(g, new THREE.BoxGeometry(0.1, 0.085, 0.26), m(helmet !== null ? 0x1f2125 : 0x4b4f55), 0, 0.055, 0.05);
      add(g, new THREE.BoxGeometry(0.108, 0.025, 0.28), m(0xd9d4c6), 0, 0.013, 0.05);
    }
    const b = bakeGroup(THREE, g, 'chan');
    rig.add(b);
    return b;
  };
  const L = {};
  for (const s of ['L', 'R']) {
    L[s] = { ua: tube(0.058, 0.046, mAo), fa: tube(0.044, 0.034, dep || non !== null ? mDa : mAo), el: ball(0.047, mAo), hand: ball(0.044, tay), th: tube(0.088, 0.064, mQuan), sh: tube(0.062, 0.045, mQuan), kn: ball(0.066, mQuan), foot: foot() };
  }
  const UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4(), V = (a) => new THREE.Vector3(...a);
  const seg = (o, a, b) => {
    const d = b.clone().sub(a), n = d.length();
    o.position.copy(a); o.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / n)); o.scale.set(1, n, 1);
  };
  let ground = () => 0;

  function dang({ pelvis: pp = [0, 0.9, 0], lean = 0.03, twist = 0, roll = 0, head: hd = [0, 0], hands = {}, elbows = {}, feet = {}, knees = {}, bam = true } = {}) {
    pelvis.position.set(...pp);
    torso.rotation.set(lean, twist, roll, 'YXZ');
    head.rotation.set(hd[1] - lean * 0.6, hd[0], 0, 'YXZ');
    pelvis.updateMatrix();
    torso.updateMatrix();
    M.multiplyMatrices(pelvis.matrix, torso.matrix);
    for (const k of ['L', 'R']) {
      const s = k === 'L' ? 1 : -1, l = L[k];
      const sh = new THREE.Vector3(s * 0.205, 0.45, 0).applyMatrix4(M);
      const ha = V(hands[k] ?? [s * 0.25, pp[1] - 0.06, 0.05]);
      const r = ha.clone().sub(sh);
      if (r.length() > 0.57) ha.copy(sh).addScaledVector(r.normalize(), 0.57);
      const el = khop2(THREE, sh, ha, 0.3, 0.28, V(elbows[k] ?? [s * 0.16, -0.25, -1]).normalize());
      seg(l.ua, sh, el); seg(l.fa, el, ha); l.el.position.copy(el); l.hand.position.copy(ha);
      const hip = V([pp[0] + s * 0.092, pp[1] - 0.05, pp[2]]);
      const f = feet[k] ?? [s * 0.12, 0, 0, 0];
      const [g, fa] = bam ? banChan((d) => ground(f[0], f[2] + d), 0.08, 0.18) : [0, 0];
      const plant = Math.max(0, 1 - f[1] * 12);
      const an = V([f[0], f[1] + g + 0.09, f[2]]);
      const kn = khop2(THREE, hip, an, 0.42, 0.4, V(knees[k] ?? [s * 0.15, 0.1, 1]).normalize());
      seg(l.th, hip, kn); seg(l.sh, kn, an); l.kn.position.copy(kn);
      l.foot.position.set(f[0], f[1] + g, f[2]);
      l.foot.rotation.set((f[3] ?? 0) - fa * plant, s * 0.12, 0);
    }
  }
  const api = {
    group, dang,
    dat(gy, x, z, yaw) {
      const y0 = gy(x, z), s = Math.sin(yaw), c = Math.cos(yaw);
      group.position.set(x, y0, z);
      group.rotation.set(0, yaw, 0);
      ground = (lx, lz) => (gy(x + (c * lx + s * lz) * cao, z + (-s * lx + c * lz) * cao) - y0) / cao;
    },
    dung(o = {}) {
      const f = o.feet ?? { L: [0.12, 0, 0.02, 0], R: [-0.12, 0, -0.02, 0] };
      const lo = Math.min(0, ground(f.L[0], f.L[2]), ground(f.R[0], f.R[2]));
      const { pelvis: pp = [0, 0.9, 0], ...r } = o;
      dang({ ...r, feet: f, pelvis: [pp[0], pp[1] + lo, pp[2]] });
    },
    di(s, { A = 0.24, ...o } = {}) {
      const ph = (s / (4 * A * cao)) * Math.PI * 2;
      const foot = (sg) => {
        const p = (((ph + (sg > 0 ? Math.PI : 0)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        if (p < Math.PI) return [sg * 0.1, 0, A * (1 - (2 * p) / Math.PI), 0];
        const u = p - Math.PI;
        return [sg * 0.1, Math.sin(u) * 0.1, -A * Math.cos(u), 0.35 * Math.sin(u) * (u < 1.6 ? 1 : -0.4)];
      };
      const f = { L: foot(1), R: foot(-1) };
      const lo = Math.min(ground(f.L[0], f.L[2]) + f.L[1], ground(f.R[0], f.R[2]) + f.R[1]);
      const sw = Math.cos(ph) * 0.19, y = 0.87 + lo;
      dang({ pelvis: [0, y + Math.abs(Math.sin(ph)) * 0.02, 0], lean: 0.08, feet: f, hands: { L: [0.245, y - 0.02 + Math.max(0, sw) * 0.4, 0.05 + sw], R: [-0.245, y - 0.02 + Math.max(0, -sw) * 0.4, 0.05 - sw] }, ...o });
    },
    /** Ngồi lái xe côn, khoá theo nhóm xe. */
    cuoi(xe, { lean = 0.42, roll = 0, head: hd = [0, 0.05], dung: up = 0 } = {}) {
      group.position.copy(xe.group.position);
      group.quaternion.copy(xe.group.quaternion);
      const h = 1 / cao;
      dang({ bam: false, pelvis: [0, (0.93 + up * 0.16) * h, (-0.2 - up * 0.1) * h], lean, roll, head: hd,
        hands: { L: [0.36 * h, 1.12 * h, 0.27 * h], R: [-0.36 * h, 1.12 * h, 0.27 * h] }, elbows: { L: [0.9, 0.25, -0.4], R: [-0.9, 0.25, -0.4] },
        feet: { L: [0.2 * h, 0.33 * h, -0.1 * h, 0], R: [-0.2 * h, 0.33 * h, -0.1 * h, 0] }, knees: { L: [0.45, 0.3, 1], R: [-0.45, 0.3, 1] } });
    },
  };
  dang();
  return api;
}

// ==================== XE CÔN BÁNH GAI ====================
export function taoXeCon(THREE, { than = 0xd65a1f, phu = 0x23262b, name = 'XeCon' } = {}) {
  const group = new THREE.Group();
  group.name = name;
  group.rotation.order = 'YXZ';
  const m = (c, r = 0.7) => makeMat(THREE, c, { roughness: r });
  const mB = m(than, 0.5), mP = m(phu), mLop = m(0x17181a, 0.95), mKl = m(0xa9b0b7, 0.45), mYen = m(0x1c1d20, 0.9), mDen = m(0xf4efdc, 0.4), mDo = m(0xc9302a, 0.5), mDat = m(0x8d5636, 0.95);
  const g = new THREE.Group();
  const box = (p, w, h, l, mat, x, y, z, rx = 0, tx = 1, tz = 1) => {
    const geo = new THREE.BoxGeometry(w, h, l), q = geo.attributes.position;
    for (let i = 0; i < q.count; i++) if (q.getY(i) > 0) q.setXYZ(i, q.getX(i) * tx, q.getY(i), q.getZ(i) * tz);
    const o = new THREE.Mesh(geo, mat);
    o.position.set(x, y, z); o.rotation.x = rx; p.add(o);
  };
  const rod = (p, a, b, r, mat) => {
    const A = new THREE.Vector3(...a), d = new THREE.Vector3(...b).sub(A), n = d.length();
    const geo = new THREE.CylinderGeometry(r, r, n, 6); geo.translate(0, n / 2, 0);
    const o = new THREE.Mesh(geo, mat);
    o.position.copy(A); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.multiplyScalar(1 / n)); p.add(o);
  };
  const R = 0.33;
  const wheel = (z) => {
    const w = new THREE.Group();
    const t = new THREE.Mesh(new THREE.TorusGeometry(R - 0.05, 0.05, 6, 20), mLop); t.rotation.y = Math.PI / 2; w.add(t);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R - 0.095, 0.014, 4, 20), mKl); rim.rotation.y = Math.PI / 2; w.add(rim);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.11, 8), mKl); hub.rotation.z = Math.PI / 2; w.add(hub);
    for (let i = 0; i < 20; i++) { // gai lốp: hai hàng so le
      const a = (i / 20) * Math.PI * 2;
      for (const s of [-1, 1]) {
        const b = a + (s * Math.PI) / 40;
        const o = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.032, 0.05), i % 3 ? mLop : mDat);
        o.position.set(s * 0.028, Math.cos(b) * (R - 0.012), Math.sin(b) * (R - 0.012)); o.rotation.x = b; w.add(o);
      }
    }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; rod(w, [(i % 2 ? 1 : -1) * 0.035, 0, 0], [0, Math.cos(a) * (R - 0.1), Math.sin(a) * (R - 0.1)], 0.005, mKl); }
    const b = bakeGroup(THREE, w, 'banh');
    b.position.set(0, R, z);
    group.add(b);
    return b;
  };
  const front = wheel(0.7), rear = wheel(-0.66);
  // Khung, máy, giảm xóc
  for (const s of [-1, 1]) {
    rod(g, [s * 0.075, R, 0.7], [s * 0.075, 1.06, 0.4], 0.024, mKl);
    rod(g, [s * 0.075, 0.66, 0.565], [s * 0.075, 1.06, 0.4], 0.034, mP);
    rod(g, [s * 0.07, R, -0.66], [s * 0.07, 0.42, -0.1], 0.024, mKl);
    rod(g, [s * 0.09, 0.95, 0.36], [s * 0.1, 0.42, 0.12], 0.02, mP);
    rod(g, [s * 0.1, 0.42, 0.12], [s * 0.1, 0.36, -0.16], 0.02, mP);
    box(g, 0.12, 0.025, 0.07, mKl, s * 0.2, 0.34, -0.1); // gác chân
    box(g, 0.13, 0.036, 0.036, mYen, s * 0.36, 1.12, 0.27);
  }
  rod(g, [0, 0.42, -0.42], [0, 0.78, -0.26], 0.036, mDo); // phuộc sau
  box(g, 0.22, 0.26, 0.3, mKl, 0, 0.48, 0.0, 0, 0.8, 0.8); // lốc máy
  box(g, 0.15, 0.2, 0.16, mP, 0, 0.68, 0.06, -0.3);
  box(g, 0.25, 0.23, 0.42, mB, 0, 0.88, 0.14, -0.16, 0.62, 0.75); // bình xăng
  for (const s of [-1, 1]) box(g, 0.03, 0.26, 0.3, mB, s * 0.15, 0.78, 0.24, -0.5, 1, 0.6); // cánh gió
  box(g, 0.2, 0.08, 0.68, mYen, 0, 0.92, -0.32, 0.07, 0.8, 0.96); // yên dài
  box(g, 0.17, 0.06, 0.5, mB, 0, 0.9, -0.72, 0.28, 0.6, 1); // đuôi vểnh
  box(g, 0.12, 0.05, 0.03, mDo, 0, 0.9, -0.97, 0.28);
  box(g, 0.13, 0.04, 0.56, mB, 0, 0.8, 0.72, 0.16, 0.7, 1); // chắn bùn cao
  box(g, 0.2, 0.24, 0.09, mB, 0, 1.0, 0.5, -0.28, 0.75, 1); // mặt nạ đèn
  box(g, 0.11, 0.09, 0.03, mDen, 0, 0.98, 0.556, -0.28);
  rod(g, [-0.38, 1.12, 0.28], [0.38, 1.12, 0.28], 0.014, mKl);
  rod(g, [-0.18, 1.17, 0.31], [0.18, 1.17, 0.31], 0.011, mKl);
  rod(g, [-0.12, 0.56, 0.12], [-0.17, 0.42, 0.02], 0.024, mKl);
  rod(g, [-0.17, 0.42, 0.02], [-0.17, 0.72, -0.4], 0.024, mKl);
  rod(g, [-0.17, 0.7, -0.36], [-0.17, 0.82, -0.8], 0.045, mP); // pô cao
  group.add(bakeGroup(THREE, g, 'than-xe'));
  return { group, quay(a) { front.rotation.x = a; rear.rotation.x = a; } };
}

// ==================== MÁY QUAY CẦM TAY ====================
export function taoMayQuay(THREE) {
  const m = (c, r = 0.6) => makeMat(THREE, c, { roughness: r });
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z, rx = 0) => { const o = new THREE.Mesh(geo, mat); o.position.set(x, y, z); o.rotation.x = rx; g.add(o); };
  add(new THREE.BoxGeometry(0.13, 0.15, 0.25), m(0x24272c), 0, 0, 0);
  add(new THREE.CylinderGeometry(0.052, 0.058, 0.18, 10), m(0x15171a), 0, 0.005, 0.2, Math.PI / 2);
  add(new THREE.CylinderGeometry(0.044, 0.044, 0.01, 10), m(0x4d7f9c, 0.2), 0, 0.005, 0.293, Math.PI / 2);
  add(new THREE.BoxGeometry(0.17, 0.11, 0.05), m(0x15171a), 0, 0.01, 0.3 - 0.03);
  add(new THREE.BoxGeometry(0.03, 0.03, 0.2), m(0x3a3e45), 0, 0.12, 0.0);
  add(new THREE.BoxGeometry(0.03, 0.06, 0.03), m(0x3a3e45), 0, 0.09, 0.08);
  add(new THREE.BoxGeometry(0.02, 0.02, 0.02), m(0xe0352b, 0.4), 0.05, 0.085, 0.11);
  add(new THREE.BoxGeometry(0.48, 0.025, 0.03), m(0x3a3e45), 0, -0.1, 0.02); // hai tay cầm
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.035, 0.12, 0.04), m(0x15171a), s * 0.23, -0.06, 0.02);
  return bakeGroup(THREE, g, 'MayQuay');
}

// ==================== ĐIỆN THOẠI ====================
const boGoc = (THREE, w, h, r) => {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
};
/** Điện thoại dựng đứng, màn hình quay về +Z. Kích thước thật 7,6 x 16,2 cm. */
export function taoDienThoai(THREE) {
  const group = new THREE.Group();
  group.name = 'DienThoai';
  const W = 0.076, H = 0.162;
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(boGoc(THREE, W, H, 0.011), { depth: 0.007, bevelEnabled: false, curveSegments: 5 }), makeMat(THREE, 0x1a1d22, { roughness: 0.4 }));
  body.position.z = -0.007;
  body.castShadow = true;
  group.add(body);
  const face = (z, mat) => {
    const w = W - 0.005, h = H - 0.005;
    const g = new THREE.ShapeGeometry(boGoc(THREE, w, h, 0.009), 6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    const o = new THREE.Mesh(g, mat);
    o.position.z = z;
    group.add(o);
    return o;
  };
  const man = face(0.0004, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const phu = face(0.0009, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
  return {
    group, ty: (W - 0.005) / (H - 0.005),
    /** Màn hình gọi: ảnh vẽ sẵn, màu giữ đúng. */
    goi(tex) { man.material.map = tex; man.material.toneMapped = false; man.material.needsUpdate = true; phu.visible = false; },
    /** Màn hình video: khung hình 3D dựng trực tiếp + lớp nút phát. */
    video(rt, overlay) { man.material.map = rt; man.material.toneMapped = true; man.material.needsUpdate = true; phu.material.map = overlay; phu.material.needsUpdate = true; phu.visible = true; },
  };
}

const vai = (THREE, w, h, ve) => {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  ve(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};
const FONT = "'Be Vietnam Pro', sans-serif";

/** Màn hình cuộc gọi. ten: 'Homestay' | 'Thợ sửa xe'. Không logo ứng dụng nào. */
export function manHinhGoi(THREE, { ten, so = '', dong = 'Đang đổ chuông...', loai = 'nha', nhip = 0 }) {
  return vai(THREE, 720, 1590, (x, w, h) => {
    const bg = x.createLinearGradient(0, 0, 0, h);
    const [a, b] = loai === 'nha' ? ['#1f5a55', '#0c2226'] : ['#5b3f22', '#1c1512'];
    bg.addColorStop(0, a); bg.addColorStop(1, b);
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.textAlign = 'center';
    x.fillStyle = 'rgba(255,255,255,.72)'; x.font = `600 44px ${FONT}`; x.fillText('Cuộc gọi đi', w / 2, 190);
    const cy = 480;
    for (let i = 0; i < 3; i++) { // vòng sóng chuông
      const u = (nhip + i / 3) % 1;
      x.strokeStyle = `rgba(255,255,255,${0.4 * (1 - u)})`; x.lineWidth = 8;
      x.beginPath(); x.arc(w / 2, cy, 150 + u * 120, 0, 7); x.stroke();
    }
    x.fillStyle = '#f4efe2'; x.beginPath(); x.arc(w / 2, cy, 150, 0, 7); x.fill();
    x.fillStyle = a;
    if (loai === 'nha') {
      x.beginPath(); x.moveTo(w / 2, cy - 92); x.lineTo(w / 2 + 98, cy - 8); x.lineTo(w / 2 - 98, cy - 8); x.fill();
      x.fillRect(w / 2 - 68, cy - 12, 136, 90);
      x.fillStyle = '#f4efe2'; x.fillRect(w / 2 - 20, cy + 22, 40, 56);
    } else { // cờ lê
      x.save(); x.translate(w / 2, cy); x.rotate(0.78);
      x.fillRect(-19, -62, 38, 150);
      x.beginPath(); x.arc(0, -66, 50, 0, 7); x.fill();
      x.fillStyle = '#f4efe2'; x.fillRect(-20, -122, 40, 58);
      x.restore();
    }
    x.fillStyle = '#fff';
    let co = 92; do { x.font = `800 ${co}px ${FONT}`; co -= 2; } while (x.measureText(ten).width > w - 110); // tên luôn nằm trọn trong màn hình
    x.fillText(ten, w / 2, 830);
    if (so) { x.fillStyle = '#fde68a'; x.font = `800 70px ${FONT}`; x.fillText(so, w / 2, 930); }
    x.fillStyle = 'rgba(255,255,255,.86)'; x.font = `600 50px ${FONT}`; x.fillText(dong, w / 2, so ? 1030 : 920);
    for (const [dx, k] of [[-190, 0], [190, 1]]) {
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(w / 2 + dx, 1330, 72, 0, 7); x.fill();
      x.fillStyle = '#fff';
      if (k) { x.beginPath(); x.moveTo(w / 2 + dx - 30, 1316); x.lineTo(w / 2 + dx - 10, 1316); x.lineTo(w / 2 + dx + 14, 1294); x.lineTo(w / 2 + dx + 14, 1366); x.lineTo(w / 2 + dx - 10, 1344); x.lineTo(w / 2 + dx - 30, 1344); x.fill(); }
      else { x.beginPath(); x.roundRect(w / 2 + dx - 14, 1290, 28, 50, 14); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.beginPath(); x.arc(w / 2 + dx, 1328, 26, 0.1, Math.PI - 0.1); x.stroke(); x.fillRect(w / 2 + dx - 3, 1354, 7, 16); }
    }
    x.fillStyle = '#d9342b'; x.beginPath(); x.arc(w / 2, 1330, 88, 0, 7); x.fill();
    x.strokeStyle = '#fff'; x.lineWidth = 24; x.lineCap = 'round'; x.beginPath(); x.arc(w / 2, 1372, 56, Math.PI * 1.22, Math.PI * 1.78); x.stroke();
  });
}

/** Lớp nút phát video chung chung, không giống giao diện của mạng xã hội nào. */
export function lopVideo(THREE, tien = 0.4) {
  return vai(THREE, 720, 1590, (x, w, h) => {
    const g = x.createLinearGradient(0, h - 330, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
    x.fillStyle = g; x.fillRect(0, h - 330, w, 330);
    x.fillStyle = '#fff'; x.fillRect(70, h - 178, 15, 56); x.fillRect(98, h - 178, 15, 56);
    x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.roundRect(150, h - 156, w - 220, 12, 6); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(150, h - 156, (w - 220) * tien, 12, 6); x.fill();
    x.beginPath(); x.arc(150 + (w - 220) * tien, h - 150, 17, 0, 7); x.fill();
  });
}
