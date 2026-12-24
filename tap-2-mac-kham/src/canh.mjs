/** Hai thế giới của tập 2: chuyện xưa (đường, cây, suối, chợ) và sân Sen's Homestay tối nay. */
import * as THREE from 'three';
import { createAbmWorld } from '../the-gioi/the-gioi.js';
import { createCaoBangWorld } from '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/caobang-world.js';
import { taoTrau, taoXe, ganPhanChieu, taoPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs';

export function taoMay(canvas, w, h) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  r.setSize(w, h, false); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  return r;
}
export async function taoXua(renderer) {
  const scene = new THREE.Scene(), w = await createAbmWorld(scene, renderer);
  const k = w.lights.key; k.shadow.mapSize.set(2048, 2048); k.shadow.normalBias = 0.02;
  return { scene, w, neo: w.anchors,
    /** Thu hộp bóng đổ quanh chỗ diễn cho bóng nét. */
    bong([x, y, z], r = 2.2) { const c = k.shadow.camera; const huong = k.position.clone().sub(k.target.position).normalize(); k.target.position.set(x, y, z); k.position.copy(k.target.position).addScaledVector(huong, 12); k.target.updateMatrixWorld(); Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 2, far: 30 }); c.updateProjectionMatrix(); } };
}
/** Sân đêm: nhà quay mặt ra +Z, sân từ z = 0 tới 4,45. */
export async function taoSan(renderer, env) {
  const scene = new THREE.Scene(), goc = createCaoBangWorld(THREE, renderer, { signUrl: '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/signs/r420-residential.png' });
  await goc.ready;
  goc.setState({ setpiece: 'sens-house-lit', homestayLights: 1, mood: 'night', gateOffset: 0 });
  const nha = goc.scene.getObjectByName('setpieceSensHomestay'); nha.removeFromParent(); nha.position.set(0, 0, 0); nha.rotation.set(0, -Math.PI / 2, 0); nha.visible = true; scene.add(nha);
  // trời đêm
  const c = document.createElement('canvas'); c.width = 8; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); [[0, '#0b1530'], [0.45, '#1b2f5c'], [0.75, '#3d5486'], [1, '#6a6f94']].forEach(([p, m]) => g.addColorStop(p, m)); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; scene.background = t; scene.fog = new THREE.Fog(0x2c3e66, 14, 46);
  const M = (m) => new THREE.MeshStandardMaterial({ color: m, roughness: 0.95, flatShading: true });
  const dat = new THREE.Mesh(new THREE.CircleGeometry(40, 40), M(0x4a5a3c)); dat.rotation.x = -Math.PI / 2; dat.position.y = -0.02; dat.receiveShadow = true; scene.add(dat);
  for (let i = 0; i < 26; i++) { const a = -0.2 + (i / 25) * (Math.PI + 0.4), r = 24 + 7 * Math.sin(i * 2.7), h = 6 + 5 * Math.abs(Math.sin(i * 1.9)); for (const s of [-1, 1]) { if (i % 2 === (s > 0 ? 0 : 1)) { const n = new THREE.Mesh(new THREE.ConeGeometry(3.4 + 1.4 * Math.sin(i), h * 1.5, 6), M(s > 0 ? 0x24375a : 0x2b4266)); n.position.set(Math.cos(a) * r, h * 0.62, Math.sin(a) * r * s); n.rotation.y = i; scene.add(n); } } }
  const sao = new THREE.BufferGeometry(), P = []; for (let i = 0; i < 220; i++) { const a = i * 2.39996, e = 0.12 + 0.75 * ((i * 0.618) % 1); P.push(Math.cos(a) * 70 * Math.cos(e), 70 * Math.sin(e), Math.sin(a) * 70 * Math.cos(e)); } sao.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); scene.add(new THREE.Points(sao, new THREE.PointsMaterial({ color: 0xfff3d0, size: 0.28, fog: false })));
  // đèn: trăng lạnh, đèn hiên ấm
  const hemi = new THREE.HemisphereLight(0x9db6ec, 0x5b4a3a, 1.05), trang = new THREE.DirectionalLight(0xa9c2ff, 1.0), key = new THREE.SpotLight(0xffc98a, 46, 14, 0.85, 0.7, 1.7), am = new THREE.PointLight(0xffa04a, 5, 6, 1.8);
  trang.position.set(-5, 8, 6); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.normalBias = 0.02; key.shadow.camera.near = 0.5; scene.add(hemi, trang, trang.target, key, key.target, am);
  const trau = taoTrau(THREE); scene.add(trau.group);
  return { scene, nha, trau, hemi, trang, key, am, goc };
}
export { THREE, taoPhanChieu, ganPhanChieu, taoXe };
