/**
 * Trang phục tập 3 cho Nam: sơ mi cộc tay xanh nhạt mở cúc, áo thun trắng, quần kaki, giày trắng.
 * Mặc lên mô hình gốc tập 1 lúc chạy (đổi vật liệu, thêm lớp áo); không sửa tệp tập 1.
 * Hệ toạ độ thân: +X trước, +Y lên, +Z phải.
 */
export function macSoMi(THREE, rig) {
  const { pelvisGroup, torsoPivot } = rig.parts;
  const c = torsoPivot.children, k = pelvisGroup.parent.children;
  if (c.length < 8 || k.length !== 14 || k[0] !== pelvisGroup) throw new Error('Thân Nam khác bản tập 1');
  const [than, vaiT, vaiP, vach, coCao, co, balo] = c;
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...o });
  const ao = M(0x7fb2dc, { side: THREE.DoubleSide }), vien = M(0x679bc8, { side: THREE.DoubleSide }), thun = M(0xf5f3ec), quan = M(0xc2a87c), cuc = M(0xf7f7f2, { roughness: 0.4 });
  const da = co.material, giay = M(0xf4f2ec, { roughness: 0.6 }), de = M(0xd9d4c6), nhan = M(0x3f7fb5);
  const them = (cha, geo, mat, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.castShadow = m.receiveShadow = true; cha.add(m); return m; };

  than.material = thun;
  than.scale.set(0.97, 1, 0.97);
  vach.visible = coCao.visible = false;

  // --- thân áo: vỏ hở phía trước, vạt thả ngoài quần ---
  const cat = [ // y, tâm x, bán kính trước-sau, bán kính ngang, mũ
    [-0.115, -0.006, 0.146, 0.182, 0.82, 0.82], [-0.02, -0.004, 0.139, 0.174, 0.82, 0.82], [0.08, 0.0, 0.133, 0.17, 0.82, 0.82],
    [0.21, 0.008, 0.134, 0.182, 0.82, 0.8], [0.34, 0.013, 0.139, 0.202, 0.8, 0.78], [0.435, 0.006, 0.119, 0.211, 0.84, 0.76], [0.49, 0.004, 0.09, 0.118, 0.9, 0.88],
  ];
  const mo = [0.4, 0.4, 0.4, 0.4, 0.42, 0.5, 0.75]; // nửa góc hở ở mỗi mức
  const N = 28, diem = (i, a) => { const [y, cx, rx, rz, px, pz] = cat[i], ca = Math.cos(a), sa = Math.sin(a); return [cx + Math.sign(ca) * Math.abs(ca) ** px * rx, y, Math.sign(sa) * Math.abs(sa) ** pz * rz]; };
  const luoi = (hang) => { // hang: mảng các hàng điểm cùng số cột
    const pos = hang.flat(2), idx = [], w = hang[0].length;
    for (let i = 0; i < hang.length - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + w; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  };
  them(torsoPivot, luoi(cat.map((_, i) => Array.from({ length: N + 1 }, (_, j) => diem(i, mo[i] + ((Math.PI * 2 - 2 * mo[i]) * j) / N)))), ao);
  // vạt áo thun phủ cạp quần
  them(torsoPivot, luoi([[0.06, 0.109, 0.145], [-0.02, 0.121, 0.156], [-0.088, 0.139, 0.166], [-0.09, 0.134, 0.16]].map(([y, rx, rz]) => Array.from({ length: 25 }, (_, j) => { const a = (j / 24) * Math.PI * 2; return [-0.004 + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.84 * rx, y, Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.84 * rz]; }))), thun);
  // nẹp cúc hai bên, hơi nổi ra trước
  for (const s of [-1, 1]) {
    const nep = cat.map((_, i) => [0, 0.17].map((d) => { const p = diem(i, s * (mo[i] + d)); return [p[0] + 0.005, p[1], p[2]]; }));
    them(torsoPivot, luoi(nep), vien);
    if (s > 0) for (const i of [1, 2, 3, 4]) { const p = diem(i, mo[i] + 0.08); them(torsoPivot, new THREE.SphereGeometry(0.0075, 8, 6), cuc, [p[0] + 0.009, p[1] + 0.02, p[2]]).scale.set(0.5, 1, 1); }
  }
  // túi ngực trái
  { const p = diem(4, -0.98), q = diem(4, -0.78), g = Math.atan2(q[0] - p[0], q[2] - p[2]); them(torsoPivot, new THREE.BoxGeometry(0.008, 0.07, 0.062), vien, [(p[0] + q[0]) / 2 + 0.004, 0.292, (p[2] + q[2]) / 2], [0, g, 0]); }

  // --- cổ: da cổ, viền áo thun, cổ áo bẻ ---
  them(torsoPivot, new THREE.CylinderGeometry(0.052, 0.062, 0.1, 18), da, [0.012, 0.51, 0]);
  them(torsoPivot, new THREE.TorusGeometry(0.066, 0.009, 8, 24), thun, [0.012, 0.486, 0], [Math.PI / 2, 0.16, 0]);
  const vong = (y, r, n = 18, goc = 0.62, lech = 0) => Array.from({ length: n + 1 }, (_, j) => { const a = goc + ((Math.PI * 2 - 2 * goc) * j) / n; return [0.008 + Math.cos(a) * r - lech, y - Math.max(0, Math.cos(a)) * 0.02, Math.sin(a) * r]; });
  them(torsoPivot, luoi([vong(0.478, 0.092), vong(0.53, 0.076), vong(0.536, 0.08), vong(0.474, 0.108)]), ao);
  for (const s of [-1, 1]) { // hai ve cổ nhọn
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([0.072, 0.52, s * 0.05, 0.075, 0.475, s * 0.098, 0.142, 0.418, s * 0.082, 0.105, 0.47, s * 0.04], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); them(torsoPivot, g, vien);
  }

  // --- vai và tay áo cộc, cẳng tay trần ---
  for (const v of [vaiT, vaiP]) { v.material = ao; v.scale.set(1.12, 0.98, 1.02); }
  const tayAo = new THREE.LatheGeometry([[0.052, 0.0], [0.063, 0.1], [0.064, 0.45], [0.067, 0.8], [0.068, 0.9], [0.062, 0.9]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
  const gau = new THREE.LatheGeometry([[0.0685, 0.8], [0.07, 0.8], [0.071, 0.905], [0.069, 0.905]].map(([r, y]) => new THREE.Vector2(r, y)), 18);
  const sonTay = (o, mat) => o.traverse((m) => { if (m.isMesh) m.material = mat; });
  for (const o of [1, 7]) {
    sonTay(k[o], da); sonTay(k[o + 1], da);
    them(k[o].children[0], tayAo, ao); them(k[o].children[0], gau, vien);
    k[o + 2].material = da;
    k[o + 2].traverse((m) => { if (m.isMesh && /GlovedFingers/.test(m.parent.name)) m.visible = false; else if (m.isMesh && ['CapsuleGeometry', 'SphereGeometry'].includes(m.geometry.type)) m.material = da; });
    sonTay(k[o + 3], quan); sonTay(k[o + 4], quan);
    k[o + 5].children.forEach((m, i) => { m.material = [quan, giay, nhan, giay, de][i] ?? m.material; });
  }
  pelvisGroup.children[0].material = quan;

  // quai ba lô nằm ngoài lớp áo mới
  for (const m of balo.children.slice(3)) { m.position.x += 0.012; m.scale.z *= 1.03; }
  return rig;
}
