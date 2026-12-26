/** Bối cảnh đồi cỏ Ba Quáng, dùng lại được cho phim sau:
 *    import { sanKhauBaQuang, baQuang, matBuoc, MOC, yaw } from '/canh-ba-quang/src/ba-quang.mjs';
 *    const SK = sanKhauBaQuang('xanh'), BQ = baQuang(SK.S);
 *    BQ.mua(1);                                              // 0 cỏ xanh, 1 cỏ cháy
 *    nam.dat(matBuoc, MOC.ngam.x, MOC.ngam.z, MOC.ngam.yaw); // đứng ở bãi ngắm, nhìn đỉnh nón
 *    BQ.truocVe(t);                                          // gọi trước mỗi lần vẽ */
import { THREE, mulberry32 } from '/tap-2-mac-kham/src/do-canh.mjs'; import { KHI, TROI } from '/canh-ngoc-con/src/khi-troi.mjs'; import { sanKhauThangHen, TROI_TH } from '/canh-thang-hen/src/thang-hen.mjs';
import { dat, matBuoc, NHA, DINH, DOI_MON } from './ban-do.mjs'; import { matDat, rung, veBui, may, MUA } from './doi.mjs'; import { co, GIO } from './co.mjs'; import { doDac } from './do-dac.mjs';
export { dat, matBuoc }; export { MOC_NHA } from './nha-san.mjs';
/** Góc quay người để nhìn theo hướng [hx, hz]. */
export const yaw = (hx, hz) => Math.atan2(hx, hz);
/** huong: 0 là phía đỉnh nón, 90 là phía nhà mái đỏ. */
export const TROI_BQ = {
  xanh: { ...TROI.som, huong: 284, cao: 38, nang: 0xfff0d2, manh: 3.4, mayMau: 0xffffff, mayBong: 0xeef5fc, xaNang: 0xcbe6f8, gan: 0xf2f8f8, dinh: 0x4aa2ea, lam: 0x86bbe6, day: 2700, tu: 360, tran: 0.9, suong: 0xffffff, dac: 0.0005, quang: 0.12, hTren: 0xd6ebff, hDuoi: 0x93a45a, hManh: 1.7, buManh: 0.6, phoi: 1.06 },
  vang: { ...TROI.som, huong: 258, cao: 25, nang: 0xffc685, manh: 4.0, mayMau: 0xffe6c4, mayBong: 0xf6dccb, xaNang: 0xd8e4ee, gan: 0xffe0ae, dinh: 0x5a9fdf, lam: 0x9db3cc, day: 2400, tu: 320, tran: 0.92, suong: 0xffeed4, dac: 0.001, quang: 0.5, hTren: 0xe2e2ea, hDuoi: 0xb08a4e, hManh: 1.5, bu: 0xffdcb4, buManh: 0.6, phoi: 1.05 },
  hoanghon: { ...TROI_TH.hoanghon, huong: 4.5, cao: 12.4, day: 1700, tu: 230, dac: 0.0016 },
  binhminh: { ...TROI_TH.hoanghon, huong: 38, cao: 9, nang: 0xffa860, manh: 3.9, mayMau: 0xffe0c0, mayBong: 0xf2c9bd, xaNang: 0xf0c7a8, gan: 0xffc670, dinh: 0x7ba6dc, lam: 0xa99bb4, day: 1900, tu: 240, dac: 0.0012, suong: 0xffe2c2, giua: [0xf9b490, 0.55], hTren: 0xf3cfc4, hDuoi: 0x7a7458, hManh: 1.6 },
};
export function sanKhauBaQuang(ten = 'xanh') { const SK = sanKhauThangHen('sang'), doi = SK.doi; SK.doi = (t) => doi(typeof t === 'string' ? TROI_BQ[t] : t); SK.doi(ten); return SK; }
export const MOC = { ngam: { x: 0, z: -2, yaw: yaw(DINH.x, DINH.z) }, coCao: { x: -88, z: 24, yaw: 0 }, mon: { x: 78, z: 208, yaw: yaw(-1, 1) }, bien: { x: 243, z: 58, yaw: 0 } };
export function baQuang(scene) {
  const G = new THREE.Group(); G.name = 'BaQuang'; scene.add(G); const t = [performance.now()], moc = (v) => (t.push(performance.now()), v), BUI = [], r = mulberry32(41);
  matDat(G); moc(); rung(BUI, r); moc(); const nha = doDac(G, BUI); const cay = moc(veBui(G, BUI)), m = moc(may(G)), bc = moc(co(G));
  return { G, ...m, den: nha.den, mua(k) { MUA.value = k; }, truocVe(tg = 0) { KHI[22] = tg; GIO.value = tg; }, thongTin: { cay, co: bc, ms: t.slice(1).map((v, i) => Math.round(v - t[i])) } };
}
