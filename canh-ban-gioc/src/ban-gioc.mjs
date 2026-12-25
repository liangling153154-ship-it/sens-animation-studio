/** Bối cảnh thác Bản Giốc, dùng lại được cho phim sau:
 *    import { sanKhauBanGioc, banGioc, matBuoc, MOC, yaw } from '/canh-ban-gioc/src/ban-gioc.mjs';
 *    const SK = sanKhauBanGioc('sang'), BG = banGioc(SK.S, renderer);
 *    nam.dat(matBuoc, MOC.ngam.x, MOC.ngam.z, MOC.ngam.yaw);   // đứng ở lan can tầng 2, mặt về thác
 *    BG.truocVe(renderer, cam, t);                              // gọi ngay trước mỗi lần vẽ */
import { THREE, PI } from '/tap-2-mac-kham/src/do-canh.mjs'; import { KHI, sanKhauNgocCon, TROI } from '/canh-ngoc-con/src/khi-troi.mjs';
import { dat, matBuoc, NGAM, MOC836, LEN, DAI_LEN, huongDo } from './ban-do.mjs'; import { thac } from './nuoc-do.mjs'; import { nuiRung } from './nui.mjs'; import { doDac, aoPhao, BE } from './do-dac.mjs';
export { dat, matBuoc, LEN, DAI_LEN, aoPhao, BE }; export { tai as taiLen } from './duong-len.mjs'; export { yBac, yDoc, BAC_SAU, DOAN, CAU, RONG_LEN, HO_NHO } from './ban-do.mjs';
/** Góc quay người để nhìn về hướng b (độ la bàn). */
export const yaw = (b) => PI - (b * PI) / 180;
/** Trời của thác. sang: 9, 10 giờ sáng cuối tháng 9, nắng rọi thẳng vào màn nước. */
export const TROI_BG = { sang: { ...TROI.som, huong: 116, cao: 40, nang: 0xffeccb, manh: 3.5, mayMau: 0xffffff, mayBong: 0xeef5fc, xaNang: 0xc6e4f8, gan: 0xf1f8f8, dinh: 0x4fa6ee, lam: 0x7fbbe2, day: 2500, tu: 420, tran: 0.88, suong: 0xffffff, dac: 0.0006, quang: 0.12, hTren: 0xd6ebff, hDuoi: 0x86a060, hManh: 1.7, buManh: 0.6, phoi: 1.08 } };
export function sanKhauBanGioc(ten = 'sang') { const SK = sanKhauNgocCon('som'), doi = SK.doi; SK.doi = (t) => doi(typeof t === 'string' ? TROI_BG[t] ?? TROI[t] : t); SK.doi(ten); return SK; }
/** Các chỗ diễn, toạ độ mét. */
export const MOC = { bai: { x: -21, z: -41, yaw: yaw(322) }, moc: { ...MOC836, yaw: yaw(MOC836.huong) }, ngam: { x: NGAM.x, z: NGAM.z - 1.9, y: NGAM.y, yaw: yaw(347) }, len: LEN };
export function banGioc(scene, renderer) {
  const G = new THREE.Group(); G.name = 'BanGioc'; scene.add(G); const t0 = performance.now(), T = thac(G, renderer), t1 = performance.now(), cay = nuiRung(G, T.bac, T.uot3), t2 = performance.now(), may = G.getObjectByName('may'), dd = doDac(G), t3 = performance.now();
  return { G, ...dd, thac: T, /** Độ đậm làn sương quanh thác: 1 là rất nhẹ, 0 là tắt. */ suong(k) { T.suong.uniforms.muc.value = k; }, truocVe(r, cam, t = 0) { KHI[22] = t; T.tai(t); dd.tai(t); T.ve(r, scene, cam, [may]); }, thongTin: { cay, ...dd.thongTin, ms: [t1 - t0, t2 - t1, t3 - t2].map(Math.round) } };
}
