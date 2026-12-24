/**
 * Bộ phụ trợ địa hình cho cảnh 02b và 10 (tệp mới, không sửa `cb-geo.mjs`).
 *   - GridSurface: lưới độ cao, lấy lại đúng độ cao của mặt tam giác để vật thể không lơ lửng
 *   - bakeGroup:   gộp một nhóm tĩnh thành 1 mesh màu đỉnh (nhẹ máy khi dựng phim)
 *   - buildRibbon: đường mòn dạng dải, ôm theo mặt đất
 * Không texture, không Math.random(), không đồng hồ thật.
 */
import { clamp, lerp, colorGeometryFaces, makeVertexColorMat } from './cb-geo.mjs';

/** Nội suy Hermite đơn điệu qua các điểm [t, v] (t tăng dần). */
export function makeCurve(points) {
  const p = [...points].sort((a, b) => a[0] - b[0]);
  const n = p.length;
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  const m = p.map((_, i) => {
    if (i === 0) return d[0];
    if (i === n - 1) return d[n - 2];
    return d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  });
  return (t) => {
    if (t <= p[0][0]) return p[0][1];
    if (t >= p[n - 1][0]) return p[n - 1][1];
    let i = 0;
    while (t > p[i + 1][0]) i++;
    const h = p[i + 1][0] - p[i][0];
    const s = (t - p[i][0]) / h;
    const s2 = s * s;
    const s3 = s2 * s;
    return (
      (2 * s3 - 3 * s2 + 1) * p[i][1] +
      (s3 - 2 * s2 + s) * h * m[i] +
      (-2 * s3 + 3 * s2) * p[i + 1][1] +
      (s3 - s2) * h * m[i + 1]
    );
  };
}

export function range(a, b, step) {
  const n = Math.max(1, Math.round((b - a) / step));
  return Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
}

function findCell(arr, v) {
  let lo = 0;
  let hi = arr.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (arr[mid] <= v) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

/** Lưới (u, z): x = u + offset(z), y = heightFn(x, z, u). */
export class GridSurface {
  constructor({ us, zs, offset = () => 0, heightFn }) {
    this.us = us;
    this.zs = zs;
    this.offset = offset;
    this.off = zs.map(offset);
    this.ys = zs.map((z, zi) => us.map((u) => heightFn(u + this.off[zi], z, u)));
  }

  /** Độ cao của mặt tam giác tại (x, z); null nếu ngoài lưới. */
  sample(x, z) {
    const { us, zs } = this;
    if (z < zs[0] || z > zs[zs.length - 1]) return null;
    const j = findCell(zs, z);
    const v = (z - zs[j]) / (zs[j + 1] - zs[j]);
    const u = x - lerp(this.off[j], this.off[j + 1], v);
    if (u < us[0] || u > us[us.length - 1]) return null;
    const i = findCell(us, u);
    const s = (u - us[i]) / (us[i + 1] - us[i]);
    const a = this.ys[j][i];
    const b = this.ys[j][i + 1];
    const c = this.ys[j + 1][i];
    const d = this.ys[j + 1][i + 1];
    return s >= v ? a + (b - a) * s + (d - b) * v : a + (d - c) * s + (c - a) * v;
  }

  toMesh(THREE, colorFn, name) {
    const pos = [];
    const idx = [];
    const nu = this.us.length;
    this.zs.forEach((z, j) => this.us.forEach((u, i) => pos.push(u + this.off[j], this.ys[j][i], z)));
    for (let j = 0; j < this.zs.length - 1; j++) {
      for (let i = 0; i < nu - 1; i++) {
        const a = j * nu + i;
        idx.push(a, a + nu, a + nu + 1, a, a + nu + 1, a + 1);
      }
    }
    const raw = new THREE.BufferGeometry();
    raw.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    raw.setIndex(idx);
    const mesh = new THREE.Mesh(
      colorGeometryFaces(THREE, raw, (x, y, z, nx, ny, nz, f, out) => {
        const q = f >> 1;
        const i = q % (nu - 1);
        const j = Math.floor(q / (nu - 1));
        const qx = (this.us[i] + this.us[i + 1] + this.off[j] + this.off[j + 1]) / 2;
        colorFn(qx, y, (this.zs[j] + this.zs[j + 1]) / 2, nx, ny, nz, q, out);
      }),
      makeVertexColorMat(THREE, { roughness: 0.95 })
    );
    mesh.name = name;
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    return mesh;
  }
}

/** Gộp mọi mesh trong `src` thành một mesh màu đỉnh, giữ tên nhóm. */
export function bakeGroup(THREE, src, name = src.name, { castShadow = true } = {}) {
  src.updateMatrixWorld(true);
  const pos = [];
  const col = [];
  const v = new THREE.Vector3();
  src.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry;
    const p = g.attributes.position;
    const c = o.material.vertexColors ? g.attributes.color : null;
    const flip = o.matrixWorld.determinant() < 0;
    for (let i = 0; i < p.count; i += 3) {
      for (const k of flip ? [0, 2, 1] : [0, 1, 2]) {
        v.fromBufferAttribute(p, i + k).applyMatrix4(o.matrixWorld);
        pos.push(v.x, v.y, v.z);
        if (c) col.push(c.getX(i + k), c.getY(i + k), c.getZ(i + k));
        else col.push(o.material.color.r, o.material.color.g, o.material.color.b);
      }
    }
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.88 }));
  mesh.name = `${name}_mesh`;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  const g = new THREE.Group();
  g.name = name;
  g.add(mesh);
  return g;
}

/** Dải đường mòn đi qua `pts` = [[x, z], ...], ôm theo `groundY`. */
export function buildRibbon(THREE, { pts, width = 1.1, groundY, color = 0xd3c3a2, edge = 0xb9a878, lift = 0.075, seed = 1, name = 'trail', openStart = false, openEnd = false }) {
  const curve = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const n = Math.max(6, Math.round(curve.getLength() / 0.6));
  const cols = [-0.5, -0.2, 0.2, 0.5];
  const pos = [];
  const idx = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = curve.getPointAt(t);
    const tan = curve.getTangentAt(t);
    const near = Math.min(openStart ? i : 99, openEnd ? n - i : 99); // đầu mở: nối liền với dải khác
    const wob = (0.16 * Math.sin(i * 1.7 + seed) + 0.1 * Math.sin(i * 0.6 + seed * 2)) * clamp(near / 6, 0, 1);
    const cap = clamp(Math.min(openStart ? 99 : i, openEnd ? 99 : n - i) / 2 + 0.25, 0, 1);
    const w = width * (1 + wob) * cap;
    for (const c of cols) {
      const x = p.x - tan.z * c * w;
      const z = p.z + tan.x * c * w;
      pos.push(x, groundY(x, z) + (Math.abs(c) > 0.4 ? 0.015 : lift), z);
    }
  }
  const k = cols.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < k - 1; j++) {
      const a = i * k + j;
      idx.push(a, a + 1, a + k + 1, a, a + k + 1, a + k);
    }
  }
  const raw = new THREE.BufferGeometry();
  raw.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  raw.setIndex(idx);
  const cA = new THREE.Color(color);
  const cB = new THREE.Color(edge);
  const geo = colorGeometryFaces(THREE, raw, (x, y, z, nx, ny, nz, f, out) => {
    const lane = Math.floor((f % ((k - 1) * 2)) / 2);
    out.copy(cA).lerp(cB, lane === 1 ? 0.05 : 0.5);
  });
  const mesh = new THREE.Mesh(geo, makeVertexColorMat(THREE, { roughness: 0.95 }));
  mesh.name = name;
  mesh.receiveShadow = true;
  return mesh;
}
