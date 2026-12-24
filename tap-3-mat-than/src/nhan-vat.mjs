/**
 * Nhân vật tập 1 (Nam, Honda Vision trắng, con trâu) dùng nguyên mô hình gốc trong `tap-1-nguon/`.
 * Tệp này chỉ bọc ngoài: quy về đầu hướng +Z và thêm các dáng tập 1 chưa có. Không sửa tệp gốc.
 * Quy ước của lớp bọc: +Z là phía trước, -X là bên phải.
 */
import { createNamRider } from '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/nam-rider.js';
import { macSoMi } from './trang-phuc.mjs';
import { createHondaVision } from '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/honda-vision.js';
import { createActorsAndFX } from '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/actors-fx.js';

/** Khớp hai đốt: trả về vị trí khuỷu / gối. */
export function khop2(THREE, a, b, l1, l2, pole) {
  const dir = b.clone().sub(a);
  const raw = dir.length();
  const d = Math.min(l1 + l2 - 0.006, Math.max(Math.abs(l1 - l2) + 0.006, raw));
  dir.multiplyScalar(1 / Math.max(raw, 1e-6));
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - m * m));
  const bend = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (bend.lengthSq() < 1e-6) bend.set(0, 1, 0);
  return a.clone().addScaledVector(dir, m).addScaledVector(bend.normalize(), h);
}

/** Bàn chân nằm theo mặt đất: trả về [độ cao dưới cổ chân, góc ngửa]. g(d) là độ cao đất cách cổ chân d mét về phía mũi. */
export function banChan(g, got, mui) {
  const a = g(-got), b = g(mui), m = g((mui - got) / 2);
  const k = Math.max(-0.7, Math.min(0.7, (b - a) / (got + mui)));
  return [Math.max(a + k * got, m - (k * (mui - got)) / 2), Math.atan(k)];
}

/** Trộn hai dáng của Nam (nam.spec), k = 0..1. */
export function tron(a, b, k) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * k;
  if (Array.isArray(a)) return Array.from({ length: Math.max(a.length, b.length) }, (_, i) => tron(a[i] ?? 0, b[i] ?? 0, k));
  if (a && b && typeof a === 'object') return Object.fromEntries(Object.keys(a).map((n) => [n, tron(a[n], b[n], k)]));
  return k < 0.5 ? a : b;
}

/** Môi trường phản chiếu nhẹ, chỉ gắn vào vật liệu tập 1 để không đổi màu cảnh nền. */
export function taoPhanChieu(THREE, renderer) {
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(10, 16, 12);
  const c = new Float32Array(geo.attributes.position.count * 3);
  const t = new THREE.Color(), top = new THREE.Color(0xdfeaf2), mid = new THREE.Color(0xf4f1e6), bot = new THREE.Color(0x8f8a68);
  for (let i = 0; i < c.length / 3; i++) {
    const h = geo.attributes.position.getY(i) / 10;
    if (h > 0) t.copy(mid).lerp(top, h); else t.copy(mid).lerp(bot, Math.min(1, -h * 3));
    t.toArray(c, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  const p = new THREE.PMREMGenerator(renderer);
  const tex = p.fromScene(s, 0.03).texture;
  p.dispose();
  return tex;
}
export function ganPhanChieu(root, env, k = 0.55) {
  root.traverse((o) => {
    if (o.isMesh && o.material.isMeshStandardMaterial) { o.material.envMap = env; o.material.envMapIntensity = k; }
  });
}

// ==================== NAM ====================
export function taoNam(THREE) {
  const rig = macSoMi(THREE, createNamRider(THREE));
  const group = new THREE.Group();
  group.name = 'Nam';
  group.rotation.order = 'YXZ';
  const inner = new THREE.Group();
  inner.rotation.y = -Math.PI / 2;
  inner.add(rig.root);
  group.add(inner);

  const { pelvisGroup, torsoPivot, headPivot, handPhone } = rig.parts;
  const body = pelvisGroup.parent, k = body.children;
  if (k.length !== 14 || k[0] !== pelvisGroup) throw new Error('Khung xương Nam khác bản tập 1');
  const seg = (g) => ({ g, mesh: g.children[0], top: g.children[2] });
  const limb = (o) => ({ upperArm: seg(k[o]), foreArm: seg(k[o + 1]), hand: k[o + 2], thigh: seg(k[o + 3]), shin: seg(k[o + 4]), foot: k[o + 5] });
  const L = { left: limb(1), right: limb(7) }, shadow = k[13];
  const UP = new THREE.Vector3(0, 1, 0), M = new THREE.Matrix4();
  const phonePos0 = handPhone.position.clone();
  const setSeg = (s, a, b) => {
    const d = b.clone().sub(a), len = Math.max(1e-4, d.length());
    s.g.position.copy(a);
    s.g.quaternion.setFromUnitVectors(UP, d.multiplyScalar(1 / len));
    s.mesh.scale.set(1, len, 1);
    s.top.position.y = len;
  };

  let ground = () => 0; // độ cao đất so với gốc nhân vật, theo toạ độ gốc của Nam (+X trước, +Z phải)
  const V = (a) => new THREE.Vector3(...a);

  /** Dáng tự do. Toạ độ trong hệ gốc: +X trước, +Y lên, +Z phải. */
  function dang({
    t = 0, expression = 'happy', visorUp = 1, headYaw = 0, headPitch = 0, nod = 0, eyeLookY = 0, eyeLookZ = 0,
    pelvis = [0, 0.892, 0], pelvisLean = 0, pelvisYaw = 0, lean = -0.02, twist = 0, roll = 0,
    hands = {}, elbows = {}, feet = {}, knees = {}, phone = null, thumb = null, gioiHan = 9,
  } = {}) {
    const kep = (y) => Math.max(-gioiHan, Math.min(gioiHan, y));
    const day = (o, f) => ({ left: o.left ?? f(-1), right: o.right ?? f(1) });
    hands = day(hands, (s) => [0.04, 0.85, s * 0.245]); elbows = day(elbows, (s) => [-0.55, -0.65, s * 0.52]);
    knees = day(knees, (s) => [0.95, 0.12, s * 0.25]); feet = day(feet, (s) => [s > 0 ? 0.03 : -0.02, 0, s * 0.135, 0, 0.1]);
    api.spec = { t, expression, visorUp, headYaw, headPitch, nod, eyeLookY, eyeLookZ, pelvis, pelvisLean, pelvisYaw, lean, twist, roll, hands, elbows, feet, knees, phone, thumb, gioiHan };
    rig.setState({ visible: true, t, standing: true, standingPos: [0, 0, 0], groundY: 0, parentRoll: 0, expression, visorUp, headYaw, headPitch, nod, eyeLookY, eyeLookZ,
      rightHandAction: phone ? 'photo' : thumb === 'right' ? 'thumbsUp' : 'grip', leftHandAction: thumb === 'left' ? 'thumbsUp' : 'grip' });
    shadow.visible = false;
    pelvisGroup.position.set(...pelvis);
    pelvisGroup.rotation.set(0, pelvisYaw, pelvisLean);
    torsoPivot.rotation.set(roll, twist, lean);
    pelvisGroup.updateMatrix();
    torsoPivot.updateMatrix();
    M.multiplyMatrices(pelvisGroup.matrix, torsoPivot.matrix);
    for (const side of ['left', 'right']) {
      const s = side === 'left' ? -1 : 1, l = L[side];
      const sh = new THREE.Vector3(0.006, 0.422, s * 0.19).applyMatrix4(M);
      const ha = V(hands[side] ?? [0.04, 0.85, s * 0.245]);
      const reach = ha.clone().sub(sh);
      if (reach.length() > 0.584) ha.copy(sh).addScaledVector(reach.normalize(), 0.584);
      const el = khop2(THREE, sh, ha, 0.305, 0.285, V(elbows[side] ?? [-0.55, -0.65, s * 0.52]).normalize());
      setSeg(l.upperArm, sh, el);
      setSeg(l.foreArm, el, ha);
      l.hand.position.copy(ha);
      l.hand.rotation.set(0, 0, 0);
      const hip = new THREE.Vector3(0, -0.024, s * 0.108).applyMatrix4(pelvisGroup.matrix);
      const f = feet[side] ?? [s > 0 ? 0.03 : -0.02, 0, s * 0.135, 0];
      const [fy, fa] = banChan((d) => kep(ground(f[0] + d, f[2])), 0.056, 0.192);
      const plant = Math.max(0, 1 - f[1] * 12);
      const an = new THREE.Vector3(f[0], 0.084 + f[1] + fy, f[2]);
      const kn = khop2(THREE, hip, an, 0.415, 0.405, V(knees[side] ?? [0.95, 0.12, s * 0.25]).normalize());
      setSeg(l.thigh, hip, kn);
      setSeg(l.shin, kn, an);
      l.foot.position.copy(an);
      l.foot.rotation.set(0, -s * (f[4] ?? 0.1), (f[3] ?? 0) + fa * plant);
    }
    if (phone === 'tai') { // áp tai: cạnh dài đứng, màn hình quay vào đầu
      handPhone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V([0, 0, 1]), V([1, 0, 0]), V([0, 1, 0])));
      handPhone.position.set(0.012, 0.03, -0.028);
    } else {
      handPhone.rotation.set(0, 0, 0);
      handPhone.position.copy(phonePos0);
    }
  }

  const dy = (lx, lz) => ground(lx, lz);
  let mieng = null;
  rig.root.traverse((o) => { if (o.isMesh && o.material === rig.mats.mouthCavity) mieng = o.parent; });
  if (!mieng) throw new Error('Không thấy miệng há của Nam');
  const api = {
    group, rig, dang,
    /** Há miệng to thêm k lần (dùng với nét mặt surprised). */
    haMieng(k) { mieng.scale.set(1, k, 1 + (k - 1) * 0.6); mieng.position.y = -0.006 * (k - 1); },
    /** Đặt chân lên mặt đất thật; gy(x, z) là độ cao thế giới. */
    dat(gy, x, z, yaw) {
      const y0 = gy(x, z);
      group.position.set(x, y0, z);
      group.rotation.set(0, yaw, 0);
      const s = Math.sin(yaw), c = Math.cos(yaw);
      ground = (lx, lz) => gy(x + s * lx - c * lz, z + c * lx + s * lz) - y0;
    },
    dung(o = {}) {
      const lo = Math.min(0, dy(0.03, 0.135), dy(-0.02, -0.135));
      dang({ pelvis: [0, 0.892 + lo, 0], ...o });
    },
    /** Đi bộ: s là quãng đường đã đi (m), bàn chân chống không trượt. */
    di(s, { A = 0.25, arm = 1, hands = {}, lean = -0.09, ...o } = {}) {
      const ph = (s / (4 * A)) * Math.PI * 2;
      const foot = (side) => {
        const sg = side === 'left' ? -1 : 1;
        const p = (((ph + (sg > 0 ? Math.PI : 0)) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        if (p < Math.PI) return [A * (1 - (2 * p) / Math.PI), 0, sg * 0.115, 0];
        const u = p - Math.PI;
        return [-A * Math.cos(u), Math.sin(u) * 0.1, sg * 0.115, -0.38 * Math.sin(u) * (u < 1.6 ? 1 : -0.5)];
      };
      const f = { left: foot('left'), right: foot('right') };
      const lo = Math.min(dy(f.left[0], f.left[2]) + f.left[1], dy(f.right[0], f.right[2]) + f.right[1]);
      const sw = Math.cos(ph) * 0.2 * arm;
      dang({
        pelvis: [0, 0.862 + lo + Math.abs(Math.sin(ph)) * 0.022, 0], lean, twist: Math.cos(ph) * 0.09 * arm, feet: f,
        hands: { left: hands.left ?? [0.05 - sw, 0.93 + lo + Math.max(0, -sw) * 0.35, -0.27], right: hands.right ?? [0.05 + sw, 0.93 + lo + Math.max(0, sw) * 0.35, 0.27] }, ...o,
      });
    },
    /** Ngồi phịch xuống đất, hai tay chống sau. */
    ngoi(o = {}) {
      const by = 0.105, tay = (x, z) => Math.max(-0.12, Math.min(0.08, dy(x, z))) + 0.05;
      const fx = 0.56;
      dang({
        pelvis: [0, by, 0], lean: 0.2, headPitch: -0.1, gioiHan: 0.2,
        feet: { left: [fx, 0, -0.21, 0.12, 0.3], right: [fx - 0.1, 0, 0.2, 0.06, 0.25] },
        knees: { left: [0.25, 1, -0.3], right: [0.25, 1, 0.25] },
        hands: { left: [-0.33, tay(-0.33, -0.32), -0.32], right: [-0.3, tay(-0.3, 0.33), 0.33] },
        elbows: { left: [-0.6, 0.1, -0.5], right: [-0.6, 0.1, 0.5] }, ...o,
      });
    },
    goi(o = {}) {
      api.dung({ phone: 'tai', expression: 'wince', hands: { right: [0.05, 1.49, 0.172] }, elbows: { right: [0.8, -0.3, 0.42] }, headYaw: 0.05, ...o });
    },
    chup(o = {}) {
      api.dung({ phone: 'chup', hands: { right: [0.37, 1.46, 0.07], left: [0.36, 1.45, -0.09] }, elbows: { right: [-0.18, -0.85, 0.52], left: [-0.18, -0.85, -0.52] }, ...o });
    },
    /** Cưỡi xe: khoá theo nhóm xe. */
    cuoi(xe, st = {}) {
      group.position.copy(xe.group.position);
      group.quaternion.copy(xe.group.quaternion);
      rig.setState({ visible: true, visorUp: 1, ...st });
      handPhone.rotation.set(0, 0, 0);
      handPhone.position.copy(phonePos0);
    },
  };
  return api;
}

// ==================== XE HONDA VISION TRẮNG ====================
export function taoXe(THREE) {
  const bike = createHondaVision(THREE, { bodyPreset: 'pearlWhite', plateLine1: '11-B1', plateLine2: '286.88' });
  const group = new THREE.Group();
  group.name = 'XeNam';
  group.rotation.order = 'YXZ';
  const inner = new THREE.Group();
  inner.rotation.y = -Math.PI / 2;
  inner.add(bike.root);
  group.add(inner);
  bike.setState({ phoneVisible: false });

  // --- Ổ khóa gãy: gắn thêm vết nứt lên cụm khóa Smart Key của tập 1 ---
  const { smartKeyPanelGroup: panel, smartKeyKnobPivot: knob } = bike.parts;
  const p0 = knob.position.clone();
  const cracks = new THREE.Group();
  cracks.name = 'VetNut';
  panel.add(cracks);
  const dark = new THREE.MeshBasicMaterial({ color: 0x050607, side: THREE.DoubleSide });
  const edge = new THREE.MeshStandardMaterial({ color: 0xb9bec4, roughness: 0.5, side: THREE.DoubleSide });
  const ribbon = (pts, w, mat, x) => { // dải zíc zắc trên mặt phẳng (y, z)
    const pos = [], idx = [];
    pts.forEach(([y, z], i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      const ty = b[0] - a[0], tz = b[1] - a[1], n = Math.hypot(ty, tz) || 1;
      const ww = (w * (1 - (i / (pts.length - 1)) * 0.8)) / 2;
      pos.push(x, y - (tz / n) * ww, z + (ty / n) * ww, x, y + (tz / n) * ww, z - (ty / n) * ww);
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    cracks.add(new THREE.Mesh(g, mat));
  };
  const c0 = [0.003, -0.016];
  const line = (...d) => d.map(([y, z]) => [c0[0] + y, c0[1] + z]);
  for (const [pts, w] of [
    [line([0.012, 0.012], [0.021, 0.013], [0.024, 0.024], [0.034, 0.025], [0.044, 0.036]), 0.0052],
    [line([0.024, 0.024], [0.02, 0.031], [0.026, 0.037]), 0.0026],
    [line([-0.01, -0.014], [-0.013, -0.025], [-0.024, -0.026], [-0.028, -0.04]), 0.0046],
    [line([-0.024, -0.026], [-0.036, -0.02], [-0.047, -0.024]), 0.0028],
    [line([0.017, -0.006], [0.029, -0.012], [0.032, -0.024], [0.044, -0.028]), 0.0034],
    [line([-0.018, 0.006], [-0.028, 0.013], [-0.045, 0.012]), 0.003],
  ]) {
    ribbon(pts.map(([y, z]) => [y + 0.0007, z + 0.0007]), w * 1.5, edge, -0.0136);
    ribbon(pts, w, dark, -0.014);
  }
  const chip = new THREE.Mesh(new THREE.TetrahedronGeometry(0.0058), new THREE.MeshStandardMaterial({ color: 0x25282d, roughness: 0.6, flatShading: true })); // mảnh vỡ còn dính
  chip.position.set(-0.018, 0.031, 0.011);
  chip.rotation.set(0.6, 0.9, 0.2);
  cracks.add(chip);
  cracks.visible = false;

  return {
    group, bike, panel,
    set: (s) => bike.setState(s),
    /** k = 0 lành, k = 1 gãy: núm vẹo hẳn sang một bên, mặt khóa nứt. */
    hongKhoa(k) {
      cracks.visible = k > 0.02;
      if (k > 0.02) bike.setState({ keyState: 'off' });
      knob.position.set(p0.x - 0.007 * k, p0.y - 0.0045 * k, p0.z + 0.003 * k);
      knob.rotation.set(k > 0.02 ? 0.85 * k : knob.rotation.x, -0.42 * k, 0.34 * k);
    },
  };
}

/** Đặt xe theo độ dốc dưới hai bánh. roll > 0 là nghiêng sang phải. */
export function datXe(xe, gy, x, z, yaw, { roll = 0, lift = 0, pitch = 0, half = 0.625 } = {}) {
  const s = Math.sin(yaw) * half, c = Math.cos(yaw) * half;
  const f = gy(x + s, z + c), r = gy(x - s, z - c);
  xe.group.position.set(x, Math.max((f + r) / 2, gy(x, z) - 0.1) + lift, z);
  xe.group.rotation.set(-Math.atan2(f - r, 2 * half) + pitch, yaw, roll);
}

/** Khoảng hở nhỏ nhất giữa vật và mặt đất (âm là lún). */
export function khoangHo(THREE, obj, gy) {
  obj.updateWorldMatrix(true, true);
  const v = new THREE.Vector3(), vis = obj.visible;
  let min = Infinity;
  obj.visible = true;
  obj.traverseVisible((o) => {
    if (!o.isMesh || o.material.opacity === 0) return;
    const p = o.geometry.attributes.position, st = Math.max(1, Math.floor(p.count / 160));
    for (let i = 0; i < p.count; i += st) {
      v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld);
      min = Math.min(min, v.y - gy(v.x, v.z));
    }
  });
  obj.visible = vis;
  return min;
}
export function haXuong(THREE, obj, gy, lun = 0.03) {
  const h = khoangHo(THREE, obj, gy);
  obj.position.y -= h + lun;
  return h;
}

// ==================== CON TRÂU ====================
export function taoTrau(THREE) {
  const b = createActorsAndFX(THREE).parts.buffaloHerd[0];
  const group = new THREE.Group();
  group.name = 'Trau';
  group.add(b.group);
  const legs0 = b.legPivots.map((l) => l.position.y);
  function dang({ t = 0, mode = 'nhai', yaw = 0, pitch = 0, nod = 0, step = null } = {}) {
    const ngu = mode === 'ngu', nhin = mode === 'nhin';
    b.group.position.y = ngu ? -0.56 * 1.08 : 0;
    b.neckPivot.rotation.set((ngu ? 0.42 : 0.14 + Math.sin(t * 1.4) * 0.04) + pitch * 0.5, yaw * 0.45, 0);
    b.headPivot.rotation.set((ngu ? 0.3 + Math.sin(t * 1.3) * 0.03 : 0.1) + pitch * 0.5 + Math.sin(nod * Math.PI) * 0.34, yaw * 0.55, ngu ? 0.1 : 0);
    const chew = Math.sin(t * 5.6);
    b.jawPivot.rotation.set(ngu ? 0.05 : nhin ? 0.03 : 0.06 + Math.max(0, chew) * 0.16, ngu || nhin ? 0 : Math.cos(t * 2.8) * 0.14, 0);
    b.grassGroup.visible = true;
    const bp = (((t * 0.45) % 1) + 1) % 1, blink = bp > 0.92 ? Math.sin(((bp - 0.92) / 0.08) * Math.PI) : 0;
    const up = ngu ? 0.74 : nhin ? -0.34 : -0.1 + blink * 0.84, low = ngu ? -0.1 : nhin ? 0.42 : 0.26 - blink * 0.36;
    for (const l of b.upperLids) l.rotation.x = up;
    for (const l of b.lowerLids) l.rotation.x = low;
    for (const e of b.eyebrows) { e.pivot.position.y = e.baseY; e.pivot.rotation.z = 0; }
    for (const e of b.earPivots) e.pivot.rotation.set(0, 0, ngu ? e.side * -0.35 : Math.sin(t * 3.8) * 0.1);
    b.tailPivot.rotation.set(ngu ? 0.9 : 0, 0, Math.sin(t * 2.1) * (ngu ? 0.05 : 0.25));
    b.legPivots.forEach((l, i) => {
      l.position.y = legs0[i];
      if (ngu) l.rotation.set(-1.5, 0, (i % 2 ? 1 : -1) * 0.12); // nằm, bốn chân gập ra trước
      else l.rotation.set(step === null ? 0 : Math.sin(step * 3.4 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.32, 0, 0);
    });
  }
  dang();
  return { group, rig: b, dang };
}
