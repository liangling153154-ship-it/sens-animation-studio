/** Nhà Sen's Homestay ba tầng của tập 1 (setpieceSensHomestay): chỉ mượn mô hình và bầu trời, không sửa gì ở tập 1. */
import { createCaoBangWorld } from '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/caobang-world.js';
const lerp = (a, b, k) => a + (b - a) * k;
/** r: máy vẽ dùng chung với phim. Trả { scene, dat(t, dien, chieu) }: dien 0 tắt hết đèn, 1 sáng hết; chieu 0 hoàng hôn, 1 đêm. */
export function taoNha(THREE, r) {
  const w = createCaoBangWorld(THREE, r, { signUrl: '/tap-1-nguon/caobang-moto-safety-vn-vision-9x16/assets/signs/r420-residential.png' }), nhom = w.scene.getObjectByName('setpieceSensHomestay'), bien = [], den = new Map();
  nhom.traverse((o) => { const m = o.material; if (!m?.emissive || m.emissive.getHex() === 0) return; if (m.emissiveMap) { if (!bien.includes(m)) bien.push(m); } else den.set(m, m.map ? 2.4 : 1.35); }); // hai mặt biển hiệu "Sen's", "HOMESTAY"; các bề mặt phát sáng khác: rèm cửa sổ (có vân), trần, tường sảnh, bóng đèn
  if (bien.length !== 2) throw new Error('cần đúng hai mặt biển hiệu, thấy ' + bien.length);
  // quầng sáng quanh biển hiệu
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.setTransform(1, 0, 0, 0.5, 0, 0); const g = x.createRadialGradient(128, 128, 10, 128, 128, 126); g.addColorStop(0, 'rgba(255,226,160,.85)'); g.addColorStop(0.45, 'rgba(255,196,104,.32)'); g.addColorStop(1, 'rgba(255,170,70,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const quang = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 2.9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); quang.rotation.y = Math.PI / 2; quang.position.set(0.9, 4.58, 0.35); quang.renderOrder = 5; nhom.add(quang);
  const hat = new THREE.PointLight(0xffc98a, 0, 15, 1.5); hat.position.set(4.6, 8.4, 0.4); nhom.add(hat); // đèn hắt mặt tiền, cho tầng ba cũng rõ
  return { scene: w.scene, nhom, the: w, dat(t, dien, chieu = 0.4, tu = 'sunset', sang = 'night') {
    w.setState({ t, distance: 0, mood: tu, moodTo: sang, moodBlend: chieu, wetness: 0, setpiece: 'sens-house-lit', homestayLights: Math.min(1, dien), gateOffset: -3.4, gateZ: 0, bikeLaneZ: 0, headlightBeam: 0 });
    for (const m of bien) m.emissiveIntensity = lerp(0.02, 1.15, dien);
    for (const [m, he] of den) m.emissiveIntensity *= lerp(0.5, he, dien);
    quang.material.opacity = 0.5 * dien; hat.intensity = 26 * dien; for (const l of w.lights.gateLights) l.intensity *= dien <= 0.001 ? 0 : 1.15;
  } };
}
