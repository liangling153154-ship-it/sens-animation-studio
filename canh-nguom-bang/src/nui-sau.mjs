/** Dãy núi tròn phủ rừng phía sau bản Bang. Người dùng vẽ tay nét núi cao hơn ngày 27/12/2026 ("tôi thích núi cao hơn", "ko cần đỉnh nhọn"). Sáng tác, không đo theo thật: chỗ này ngoài đời là thung lũng trống. */
import * as THREE from 'three'; import { mulberry32 } from '/tap-2-mac-kham/src/do-canh.mjs'; import { nh } from './ban-do.mjs';
const { sin, cos, PI, min, floor } = Math, XANH = [0x276539, 0x33783d, 0x468f3f, 0x5fa644, 0x83bb50];
/** [x, z, bán kính, cao]: né đường nhựa chạy qua phía bắc. */
export const NUI_SAU = [[845, 34, 82, 138], [900, 128, 118, 186], [905, 262, 132, 158], [1290, -48, 190, 205], [1120, 420, 190, 190]];
const cao = ([a, b, R, h], x, z) => { const q = (Math.hypot(x - a, z - b) / R) * (1 + 0.3 * nh(x / 46, z / 46, 11)); return q < 1 ? h * (1 - q ** 2.3) ** 0.72 + 7 * nh(x / 23, z / 23, 9) * (1 - q) : 0; };
export function nuiSau(G, BUI) {
  const r = mulberry32(131), c = new THREE.Color(), VT = [], I = [];
  for (const n of NUI_SAU) { const [a, b, R] = n, o = VT.length / 3, V = 18, C = 40; for (let i = 0; i <= V; i++) for (let j = 0; j < C; j++) { const d = (i / V) ** 0.8 * R * 1.35, g = (j / C) * 2 * PI, x = a + cos(g) * d, z = b + sin(g) * d; VT.push(x, cao(n, x, z) - 3, z); if (i) { const p = o + (i - 1) * C + j, q = o + (i - 1) * C + ((j + 1) % C); I.push(p, q, p + C, q, q + C, p + C); } }
    for (let i = 0; i < R * R * 0.34; i++) { const g = r() * 2 * PI, d = R * 1.12 * Math.sqrt(r()), x = a + cos(g) * d, z = b + sin(g) * d, y = cao(n, x, z); if (y < 1) continue; const doc = Math.hypot(cao(n, x + 2, z) - cao(n, x - 2, z), cao(n, x, z + 2) - cao(n, x, z - 2)) / 4, k = floor(0.35 + doc / 1.3 + r()); for (let q = 0; q < k; q++) { const xx = x + 8 * (r() - 0.5), zz = z + 8 * (r() - 0.5), yy = cao(n, xx, zz), s = 6 + 5 * r(); if (yy > 1) BUI.push([xx, yy + s * 0.12, zz, s, 0.92, c.setHex(XANH[min(4, floor(5 * (0.62 * (nh(xx / 60, zz / 60, 37) + 0.5) + 0.38 * r())))]).getHex()]); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(VT, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x2d6637, side: THREE.DoubleSide })); m.name = 'nui-sau'; m.receiveShadow = true; m.frustumCulled = false; G.add(m); return m;
}
