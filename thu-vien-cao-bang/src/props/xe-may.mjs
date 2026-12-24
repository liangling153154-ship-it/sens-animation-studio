/**
 * Xe máy low-poly dựng ở bãi (xe nền, KHÔNG phải xe của Nam).
 * Đầu xe hướng +Z, bánh chạm đất tại y = 0. Không logo, không biển số đọc được.
 */
import { makeMat } from '../cb-geo.mjs';
import { bakeGroup } from '../cb-terrain.mjs';

export function buildParkedBike(THREE, { body = 0xb3262e, accent = 0x24272c, style = 'scooter', lean = 0.13, box = false, name = 'bike' } = {}) {
  const g = new THREE.Group();
  const mBody = makeMat(THREE, body, { roughness: 0.42 });
  const mDark = makeMat(THREE, accent, { roughness: 0.7 });
  const mTire = makeMat(THREE, 0x1b1c1f, { roughness: 0.92 });
  const mMetal = makeMat(THREE, 0xb4bac0, { roughness: 0.4 });
  const mSeat = makeMat(THREE, 0x202125, { roughness: 0.8 });
  const mTail = makeMat(THREE, 0xd8342c, { roughness: 0.4 });
  const mLamp = makeMat(THREE, 0xf3f1e6, { roughness: 0.3 });

  // Hộp vát: mặt trên thu nhỏ theo (tx, tz) để thân xe bớt vuông
  const block = (w, h, l, mat, x, y, z, rx = 0, tx = 1, tz = 1) => {
    const geo = new THREE.BoxGeometry(w, h, l);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) p.setXYZ(i, p.getX(i) * tx, p.getY(i), p.getZ(i) * tz);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    g.add(m);
  };
  const wheel = (z, r) => {
    for (const [rad, w, mat, seg] of [[r, 0.1, mTire, 14], [r * 0.56, 0.115, mMetal, 8]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, w, seg), mat);
      m.rotation.z = Math.PI / 2;
      m.position.set(0, r, z);
      g.add(m);
    }
  };

  const r = style === 'scooter' ? 0.25 : 0.29;
  wheel(0.62, r);
  wheel(-0.6, r);
  block(0.13, 0.08, 0.42, mBody, 0, r * 2 + 0.03, 0.62, 0.08, 0.7, 0.7); // chắn bùn trước
  block(0.09, 0.62, 0.09, mMetal, 0, 0.62, 0.55, -0.32); // phuộc
  if (style === 'scooter') {
    block(0.4, 0.62, 0.12, mBody, 0, 0.68, 0.42, -0.3, 0.72, 0.8); // yếm
    block(0.3, 0.1, 0.48, mDark, 0, 0.32, 0.12); // sàn để chân
    block(0.32, 0.36, 0.86, mBody, 0, 0.56, -0.44, 0.06, 0.74, 0.92); // thân sau
  } else {
    block(0.2, 0.3, 0.62, mBody, 0, 0.62, 0.16, -0.42, 0.75, 0.9); // ốp thân xe số
    block(0.26, 0.24, 0.3, mMetal, 0, 0.36, 0.08); // lốc máy
    block(0.22, 0.22, 0.82, mBody, 0, 0.68, -0.42, 0.14, 0.7, 0.9);
    block(0.3, 0.46, 0.08, mBody, 0, 0.66, 0.44, -0.34, 0.6, 0.9);
  }
  block(0.27, 0.1, 0.8, mSeat, 0, 0.82, -0.34, 0.04, 0.82, 0.95); // yên
  block(0.26, 0.18, 0.2, mBody, 0, 1.0, 0.36, -0.2, 0.7, 0.8); // đầu đèn
  block(0.16, 0.1, 0.03, mLamp, 0, 1.0, 0.475, -0.2);
  block(0.66, 0.045, 0.05, mDark, 0, 1.05, 0.28); // ghi đông
  for (const s of [-1, 1]) {
    block(0.018, 0.18, 0.018, mDark, s * 0.24, 1.16, 0.29);
    block(0.12, 0.08, 0.02, mDark, s * 0.27, 1.27, 0.28);
  }
  block(0.18, 0.07, 0.05, mTail, 0, 0.72, -0.9);
  block(0.17, 0.13, 0.015, mLamp, 0, 0.52, -0.93, 0.15);
  block(0.09, 0.09, 0.5, mMetal, 0.2, 0.3, -0.48, 0.1); // ống xả
  block(0.02, 0.27, 0.02, mDark, -0.15, 0.13, 0.02); // chân chống
  if (box) block(0.4, 0.28, 0.36, mDark, 0, 1.0, -0.78, 0, 0.9, 0.9);

  g.rotation.z = lean;
  const wrap = new THREE.Group();
  wrap.add(g);
  return bakeGroup(THREE, wrap, name);
}
