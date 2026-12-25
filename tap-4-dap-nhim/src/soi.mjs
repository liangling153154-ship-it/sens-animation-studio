/** Trang soi mẫu vật: window.soi(tên, rộng, cao) → JPEG. */
import * as THREE from 'three';
import { taoPhanChieu, ganPhanChieu } from '/tap-3-mat-than/src/nhan-vat.mjs';
import { taoDaoCu } from '/tap-2-mac-kham/src/dao-cu.mjs';
import * as HD from './hat-de.mjs';
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.shadowMap.enabled = true; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
const env = taoPhanChieu(THREE, r), dc = taoDaoCu(THREE), DN = HD.taoDoNghe(dc), s = new THREE.Scene(); s.background = new THREE.Color(0xcfe0d8);
const mt = new THREE.DirectionalLight(0xfff0d2, 2.7); mt.position.set(3, 5, 4); mt.castShadow = true; mt.shadow.mapSize.set(2048, 2048); Object.assign(mt.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6 }); mt.shadow.normalBias = 0.01; s.add(mt, new THREE.HemisphereLight(0xd8ecff, 0x8a7a52, 1.3));
const nen = new THREE.Mesh(new THREE.CircleGeometry(6, 40), new THREE.MeshLambertMaterial({ color: 0xb09a6c })); nen.rotation.x = -Math.PI / 2; nen.receiveShadow = true; s.add(nen);
const cam = new THREE.PerspectiveCamera(30, 1, 0.02, 60), G = new THREE.Group(); s.add(G);
const dat = (o, x, y, z, ry = 0, k = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(k); G.add(o); return o; };
const MAU = {
  qua: () => { HD.MAU_GAI.forEach((m, i) => { const vl = new THREE.MeshLambertMaterial({ vertexColors: true, color: m }), o = new THREE.Mesh(HD.hinhQua({ seed: 3 + i }), vl); o.castShadow = true; dat(o, (i - 2.5) * 0.27, 0.11, -0.25); }); dat(HD.quaNhim(HD.MAU_GAI[2]), -0.5, 0.11, 0.12); dat(HD.quaNhim(HD.MAU_GAI[4]), -0.2, 0.11, 0.12, 0.3);
    const a = HD.quaNo(); a.nut(0.12); dat(a.group, 0.1, 0.11, 0.12); const b = HD.quaNo(); b.nut(0.6); [0, 1, 2].forEach((i) => b.troi(i, 0.5)); dat(b.group, 0.42, 0.11, 0.12); const c = HD.quaNo(); c.nut(1); [0, 1, 2].forEach((i) => c.troi(i, 1)); dat(c.group, 0.8, 0.11, 0.12);
    [0, 1, 2, 3].forEach((i) => dat(HD.hat(0.034), -0.45 + i * 0.12, 0.03, 0.42, i * 0.9)); dat(HD.nhanDe(0.036), 0.12, 0.04, 0.42); dat(HD.nhanDe(0.036, true), 0.26, 0.04, 0.42); return { p: [0, 0.75, 2.6], l: [0.1, 0.1, 0.08], fov: 30 }; },
  dong: () => { const d = HD.dongQua(); d.userData.dap(0.12, [[0, -0.15, 0.1, 1]]); dat(d, 0, 0, 0); return { p: [0.1, 0.55, 2.3], l: [0, 0.2, 0], fov: 34 }; },
  do: () => { dat(DN.gio('gai'), -0.75, 0, -0.2); dat(DN.gio('hat', { seed: 5 }), -0.2, 0, -0.35); const n = dat(DN.nia(), 0.45, 0, -0.35); n.add(DN.damHat(40, 0.25, 0.04, 0.05)); dat(DN.thot(), -0.75, 0, 0.55); const b = dat(DN.bep(), 0.0, 0, 0.45); b.userData.chay(1.3); dat(DN.boTra(), 0.75, 0, 0.4); const g = dat(DN.gay(), 1.2, 0, -0.2); g.rotation.z = 0.1; const k = dat(DN.kepTre(), -0.45, 0, 0.75); k.userData.kep(0.14); dat(DN.xeng(), 0.38, 0, 0.75); return { p: [0.2, 1.5, 4.2], l: [0.1, 0.25, 0.1], fov: 34 }; },
};
window.soi = (ten, w, h) => { G.clear(); const m = MAU[ten](); ganPhanChieu(G, env, 0.7); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = m.fov; cam.position.set(...m.p); cam.lookAt(...m.l); cam.updateProjectionMatrix(); r.render(s, cam); return r.domElement.toDataURL('image/jpeg', 0.92); };
window.ready = true;
/** Soi vườn dẻ từ một góc máy: p, l, fov. */
let V = null; window.soiVuon = async (w, h, ds) => { const { vuonDe } = await import('./vuon-de.mjs'); V ??= vuonDe(); const o = []; r.setSize(w, h, false); for (const { p, l, fov, tam = [0, 0, 0], rr = 3, huong, xoay = 0 } of ds) { V.nang(tam, rr, huong); V.troi(xoay); V.chay(1.2); cam.far = 400; cam.aspect = w / h; cam.fov = fov; cam.position.set(...p); cam.lookAt(...l); cam.updateProjectionMatrix(); const t0 = performance.now(); r.render(V.scene, cam); o.push(r.domElement.toDataURL('image/jpeg', 0.9)); console.log('ve', Math.round(performance.now() - t0), r.info.render.triangles); } return o; };
/** Soi bốn diễn viên cạnh nhau. */
window.soiVai = async (w, h) => { const { taoDienVien } = await import('./dien-vien.mjs'), { napPhong } = await import('/tap-3-mat-than/src/dong-ho.mjs'); await napPhong(); G.clear(); const D = taoDienVien(G, env), o = []; r.setSize(w, h, false); mt.shadow.camera.left = -3; mt.shadow.camera.right = 3; mt.shadow.camera.top = 3; mt.shadow.camera.updateProjectionMatrix(); D.xe.group.position.set(-1.9, 0, -1.2); D.xe.group.rotation.y = 1.2; D.xeK.group.position.set(1.9, 0, -1.2); D.xeK.group.rotation.y = -1.2; D.trau.group.position.set(0, 0, -2.6); D.trau.dang({ t: 1 });
  const chup = (p, l, fov) => { cam.aspect = w / h; cam.fov = fov; cam.position.set(...p); cam.lookAt(...l); cam.updateProjectionMatrix(); r.render(s, cam); o.push(r.domElement.toDataURL('image/jpeg', 0.92)); };
  const E = { nam: 'happy', ong: 'happy', ba: 'smiling', khach: 'surprised' }; D.N.khach.mu(true); ['ong', 'ba', 'nam', 'khach'].forEach((k, i) => { D.N[k].dat(() => 0, (i - 1.5) * 0.72, 0, 0); D.N[k].dung({ t: 2.8, expression: E[k], chop: 0 }); }); chup([0, 1.15, 5.2], [0, 0.85, 0], 32);
  ['ong', 'ba', 'nam', 'khach'].forEach((k) => { D.N[k].dung({ t: 2.8, expression: { nam: 'panicked', ong: 'focused', ba: 'tinhBo', khach: 'panicked' }[k], headYaw: 0.5, chop: 0 }); }); chup([0, 1.5, 3.3], [0, 1.35, 0], 30); return o; };
