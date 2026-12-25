/** Bối cảnh hồ Thang Hen, dùng lại được cho phim sau:
 *    import { sanKhauThangHen, thangHen, matBuoc, MOC, trenBe } from '/canh-thang-hen/src/thang-hen.mjs';
 *    const SK = sanKhauThangHen(), TH = thangHen(SK.S, renderer);
 *    nam.dat(matBuoc, ...trenBe(6), MOC.be.yaw);        // đứng trên bè, quay mặt về tháp đá
 *    TH.truocVe(renderer, cam, t);                       // gọi ngay trước mỗi lần vẽ; tham số thứ tư là độ đu của xích đu (rad) */
import { THREE, PI } from '/tap-2-mac-kham/src/do-canh.mjs'; import { KHI, sanKhauNgocCon, TROI } from '/canh-ngoc-con/src/khi-troi.mjs'; import { guong } from '/canh-ngoc-con/src/nuoc.mjs';
import { BO, BE, XICH_DU, CUA, dat, matBuoc, trenBe, cachHo } from './ban-do.mjs'; import { nuiRung } from './nui.mjs'; import { doDac } from './do-dac.mjs';
export { dat, matBuoc, trenBe, cachHo };
/** Góc quay người để nhìn về hướng b (độ la bàn). */
export const yaw = (b) => PI - (b * PI) / 180;
/** Phần trời và nước riêng của hồ: dải màu giữa trời, cỡ mặt trời, màu nước. Đổi theo trời qua SK.doi. */
const U_HO = { uGiua: { value: new THREE.Vector4(0, 0, 0, 0) }, uMat: { value: 0.99962 }, uSoi: { value: new THREE.Vector3() }, uS1: { value: new THREE.Vector3() }, uS2: { value: new THREE.Vector3() }, uSang: { value: new THREE.Vector3() } };
const NUOC = { soi: [0.66, 1, 0.68], s1: [0.01, 0.235, 0.095], s2: [0.04, 0.42, 0.165], guong: 0.15, lap: 1.5, vet: 0 };
/** Trời của hồ. sang: 9 giờ sáng tháng 9, nắng rọi thẳng vào vách đá. chieu: nắng vàng cuối ngày. hoanghon: mặt trời lặn ngay khe núi chữ V. */
export const TROI_TH = {
  sang: { ...TROI.som, huong: 104, cao: 40, nang: 0xffefcf, manh: 3.5, mayMau: 0xffffff, mayBong: 0xf0f6fc, xaNang: 0xc9e6f7, gan: 0xf2f8f6, dinh: 0x55acee, lam: 0x74b4e0, day: 2300, tu: 380, tran: 0.9, suong: 0xffffff, dac: 0.0007, quang: 0.15, hTren: 0xd2e9ff, hDuoi: 0x86a060, hManh: 1.7, buManh: 0.6, phoi: 1.08 },
  hoanghon: { ...TROI.som, huong: 303, cao: 10.2, nang: 0xff8f3e, manh: 4.2, mayMau: 0xffa268, mayBong: 0xd98a94, xaNang: 0xeaa79a, gan: 0xffb650, dinh: 0x5b62b2, lam: 0x97708f, day: 1500, tu: 210, tran: 0.93, suong: 0xffc79a, dac: 0.003, Hs: 26, quang: 1, hTren: 0xf2b9b6, hDuoi: 0x6e5a50, hManh: 1.5, bu: 0xffb79c, buManh: 0.95, phoi: 1.06,
    giua: [0xf6877a, 0.78], matTroi: 2.1, nuoc: { soi: [1, 0.86, 0.8], s1: [0.07, 0.115, 0.15], s2: [0.17, 0.2, 0.24], guong: 0.3, lap: 3, vet: 1 } },
  chieu: { ...TROI.som, huong: 248, cao: 20, nang: 0xffc27a, manh: 3.7, mayMau: 0xffd9a8, mayBong: 0xf3c3b0, xaNang: 0xf3d9bd, gan: 0xffcf8a, dinh: 0x6fa3d8, lam: 0x93a4bd, day: 2600, tu: 320, tran: 0.92, suong: 0xffe6c4, dac: 0.0016, quang: 0.7, hTren: 0xe6d6d0, hDuoi: 0x8a8a55, hManh: 1.5, buManh: 0.6, phoi: 1.06 },
};
export function sanKhauThangHen(ten = 'sang') { const SK = sanKhauNgocCon('som'), doi = SK.doi, vl = SK.vom.material;
  const thay = (a, b) => { if (!vl.fragmentShader.includes(a)) throw new Error('vòm trời đã đổi, không chèn được màu hoàng hôn'); vl.fragmentShader = vl.fragmentShader.replace(a, b); };
  Object.assign(vl.uniforms, { uGiua: U_HO.uGiua, uMat: U_HO.uMat }); thay('varying vec3 v;', 'varying vec3 v; uniform vec4 uGiua; uniform float uMat;'); thay('smoothstep(.02, .78, pow(h, .8)));', 'smoothstep(.02, .78, pow(h, .8))); c = mix(c, uGiua.rgb, uGiua.a * smoothstep(.02, .24, h) * (1. - smoothstep(.26, .74, h)));'); thay('smoothstep(.99962, .99972, g)', 'smoothstep(uMat, uMat + .0001, g)');
  SK.doi = (t) => { const o = typeof t === 'string' ? TROI_TH[t] : t, n = { ...NUOC, ...o.nuoc }, [m, k] = o.giua ?? [0, 0]; U_HO.uGiua.value.set(((m >> 16) & 255) / 255, ((m >> 8) & 255) / 255, (m & 255) / 255, k); U_HO.uMat.value = Math.cos(((o.matTroi ?? 1.58) * PI) / 180); U_HO.uSoi.value.set(...n.soi); U_HO.uS1.value.set(...n.s1); U_HO.uS2.value.set(...n.s2); U_HO.uSang.value.set(n.guong, n.lap, n.vet); return doi(o); }; return SK.doi(ten) && SK; }
/** Các chỗ diễn, toạ độ mét. */
export const MOC = { be: { ...BE, yaw: yaw(314) }, xichDu: { ...XICH_DU, yaw: yaw(XICH_DU.huong) }, khucCua: { ...CUA, yaw: yaw(318) } };
export function thangHen(scene, renderer) {
  const G = new THREE.Group(); G.name = 'ThangHen'; scene.add(G); const t0 = performance.now(), gu = guong(0);
  // nước hồ xanh lục bảo, đậm hơn sông Quây Sơn
  for (const [a, b] of [['uniform sampler2D tP;', 'uniform sampler2D tP; uniform vec3 uSoi, uS1, uS2; uniform vec3 uSang;'], ['vec3(.035, .20, .17), vec3(.10, .34, .27)', 'uS1, uS2'], ['.34 + .62 * pow', 'uSang.x + .62 * pow'], ['R /= 5.;', 'R /= 5.; R *= uSoi;'], ['* 1.5 / (1.', '* uSang.y / (1.'],
    // vệt nắng vàng chạy trên nước về phía mặt trời
    ['gl_FragColor = vec4(pow(clamp(c', 'if (uSang.z > 0.) { vec2 hs = normalize(uKhi[2].xz), w = vW.xz - cameraPosition.xz; float dc = dot(w, hs), ng = dot(w, vec2(-hs.y, hs.x)), ro = 1.2 + .075 * max(dc, 0.), a = ng / ro, wl = dot(vW.xz, hs), wn = dot(vW.xz, vec2(-hs.y, hs.x)), L2 = log2(max(dc, 2.) / 2.), k0 = floor(L2), s0 = exp2(-k0), xa = exp(-max(dc, 0.) / 120.), sg = mix(kV(vec2(wl * 2.6 * s0 - t * .5, wn * .56 * s0 + 5. + s0 * 31.)), kV(vec2(wl * 1.3 * s0 - t * .5, wn * .28 * s0 + 5. + s0 * 15.5)), L2 - k0) * .62 + mix(.2, kV(vec2(wl * .9 - t * .8, wn * .3)) * .38, xa); c += pow(uKhi[1].rgb, vec3(2.2)) * uSang.z * mix(.42, 1., smoothstep(4., 45., dc)) * step(0., dc) * exp(-a * a * 1.1) * (.16 + 1.15 * smoothstep(.46, .66, sg)); }\n  gl_FragColor = vec4(pow(clamp(c']]) { if (!gu.vl.fragmentShader.includes(a)) throw new Error('mặt nước đã đổi, không chèn được màu hồ'); gu.vl.fragmentShader = gu.vl.fragmentShader.replace(a, b); }
  for (const k of ['uSoi', 'uS1', 'uS2', 'uSang']) gu.vl.uniforms[k] = U_HO[k];
  const nuoc = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape(BO.map(([x, z]) => new THREE.Vector2(x, -z)))).rotateX(-PI / 2), gu.vl); nuoc.name = 'mat-ho'; G.add(nuoc);
  const cay = nuiRung(G), t1 = performance.now(), dd = doDac(G);
  return { G, ...dd, truocVe(r, cam, t = 0, du = 0) { KHI[22] = t; dd.tai(t, du); gu.ve(r, scene, cam, [nuoc]); }, thongTin: { cay, ...dd.thongTin, ms: [t1 - t0, performance.now() - t1].map(Math.round) } };
}
