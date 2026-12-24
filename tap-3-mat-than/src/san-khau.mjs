/** Sân khấu chung cho phần B và C: hai cảnh ghép, vòm trời, đèn, camera. */
import * as THREE from 'three';
import * as S10 from '/thu-vien-cao-bang/src/scenes/10-doc-mat-than.mjs';
import * as S02b from '/thu-vien-cao-bang/src/scenes/02b-mat-than-nui-ho-can.mjs';
import { taoNuiMatThan } from './nui-mat-than.mjs';

/** Công tắc núi Mắt Thần: true = núi đá vôi mới, false = núi cũ của cảnh 02. Đổi tạm khi xem: phim.html?nui=moi hoặc ?nui=cu. Người dùng đã duyệt núi mới 2026-12-23. */
export const NUI_MOI = true;

/** Tâm lỗ Mắt Thần trong toạ độ cảnh ghép. */
export const LO_MAT_THAN = [0.2, 9.75, -21 + S02b.OFFSET_Z];
export const DEN = { xam: S10.meta.lighting, nang: S10.meta.lightingSun, matThan: S02b.meta.lighting };

export function taoSanKhau({ W = 1080, H = 1920, nuiMoi = NUI_MOI } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const s10 = S10.buildScene(THREE, { xau: 0.7 }); // người dùng: đường thật đẹp hơn khoảng 25%
  const s02 = S02b.buildScene(THREE, { clipAtSeam: true });
  s02.position.z = S02b.OFFSET_Z;
  if (nuiMoi) { s02.getObjectByName('MatThanPeak').visible = false; s02.add(taoNuiMatThan(THREE, { matDat: s02.userData.groundY }));
    s02.getObjectByName('FlankingKarsts').traverse((m) => { if (m.isMesh) { m.material = m.material.clone(); m.material.color.set(0xd9c9b8); } }); // núi phía sau trầm lại một chút cho hợp màu núi mới
  }
  scene.add(s10, s02);

  const skyGeo = new THREE.SphereGeometry(500, 24, 24);
  skyGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(skyGeo.attributes.position.count * 3), 3));
  const sky = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sky.renderOrder = -10;
  const sun = new THREE.DirectionalLight(), fill = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  sun.shadow.radius = 4;
  scene.add(sky, sun, sun.target, fill, hemi);

  function chieu(L, focus, extent = L.shadowExtent ?? 46) {
    const p = skyGeo.attributes.position, c = skyGeo.attributes.color;
    const top = new THREE.Color(L.skyTop), hor = new THREE.Color(L.skyHorizon), bot = new THREE.Color(L.skyBottom), t = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const h = p.getY(i) / 500;
      if (h > 0) t.copy(hor).lerp(top, Math.min(1, h * 1.7) ** 0.8); else t.copy(hor).lerp(bot, Math.min(1, -h * 6));
      c.setXYZ(i, t.r, t.g, t.b);
    }
    c.needsUpdate = true;
    scene.fog = new THREE.Fog(L.fogColor, L.fogNear, L.fogFar);
    sun.color.set(L.sunColor); sun.intensity = L.sunIntensity;
    sun.target.position.copy(focus);
    sun.position.copy(focus).add(new THREE.Vector3(...L.sunPos));
    Object.assign(sun.shadow.camera, { left: -extent, right: extent, top: extent, bottom: -extent, near: 1, far: 220 });
    sun.shadow.normalBias = extent < 20 ? 0.02 : 0.05;
    sun.shadow.camera.updateProjectionMatrix();
    fill.color.set(L.fillColor); fill.intensity = L.fillIntensity; fill.position.set(...L.fillPos);
    hemi.color.set(L.hemiSky); hemi.groundColor.set(L.hemiGround); hemi.intensity = L.hemiIntensity;
    renderer.toneMappingExposure = L.exposure;
  }
  const g10 = s10.userData.groundY, g02 = s02.userData.groundY;
  // Đường mòn là dải nổi trên nền đất: gom tam giác vào ô lưới 1 m để chân và bánh xe đứng đúng trên mặt đường.
  const o = new Map();
  scene.updateMatrixWorld(true);
  let soTamGiac = 0;
  for (const root of [s10.getObjectByName('GrassFoot'), s02.getObjectByName('WhiteTrails')]) root.traverse((m) => {
    if (!m.isMesh || !/trail/i.test(m.name)) return;
    const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count;
    const v = [0, 1, 2].map(() => new THREE.Vector3());
    for (let i = 0; i < n; i += 3) {
      v.forEach((q, k) => q.fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m.matrixWorld));
      const [A, B, C] = v, det = (B.z - C.z) * (A.x - C.x) + (C.x - B.x) * (A.z - C.z);
      if (Math.abs(det) < 1e-7) continue;
      soTamGiac++;
      const t = [A.x, A.y, A.z, B.x, B.y, B.z, C.x, C.y, C.z, det];
      for (let gx = Math.floor(Math.min(A.x, B.x, C.x)); gx <= Math.floor(Math.max(A.x, B.x, C.x)); gx++)
        for (let gz = Math.floor(Math.min(A.z, B.z, C.z)); gz <= Math.floor(Math.max(A.z, B.z, C.z)); gz++) {
          const key = gx * 4096 + gz;
          if (!o.has(key)) o.set(key, []);
          o.get(key).push(t);
        }
    }
  });
  if (!soTamGiac) throw new Error('Không tìm thấy dải đường mòn');
  const gy = (x, z) => {
    let y = z >= S10_SEAM ? g10(x, z) : g02(x, z - S02b.OFFSET_Z);
    for (const [ax, ay, az, bx, by, bz, cx, cy, cz, det] of o.get(Math.floor(x) * 4096 + Math.floor(z)) ?? []) {
      const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / det, w = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / det;
      if (u >= -1e-6 && w >= -1e-6 && u + w <= 1 + 1e-6) y = Math.max(y, u * ay + w * by + (1 - u - w) * cy);
    }
    return y;
  };
  return { THREE, renderer, scene, s10, s02, sky, chieu, gy, W, H, emptySlot: s10.userData.emptySlot };
}
const S10_SEAM = S02b.SEAM_Z + S02b.OFFSET_Z;
