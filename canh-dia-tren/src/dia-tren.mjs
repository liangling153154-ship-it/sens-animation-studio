/** Bối cảnh làng giấy bản Dìa Trên, dùng lại được cho phim sau:
 *    import { sanKhauDiaTren, diaTren, matBuoc, MOC, yaw } from '/canh-dia-tren/src/dia-tren.mjs';
 *    const SK = sanKhauDiaTren('sang'), DT = diaTren(SK.S);
 *    nam.dat(matBuoc, MOC.mang.x, MOC.mang.z, MOC.mang.yaw);   // đứng sau máng giấy, mặt ra sân
 *    DT.truocVe(renderer, cam, t);                              // gọi trước mỗi lần vẽ */
import { THREE, PI, mulberry32 } from '/tap-2-mac-kham/src/do-canh.mjs'; import { KHI, sanKhauNgocCon, TROI } from '/canh-ngoc-con/src/khi-troi.mjs';
import { dat, matBuoc, LECH, huongDo, MANG, THOT, EP, TUONG, CONG, DUONG } from './ban-do.mjs'; import { matDat, rung, may, veBui } from './nui.mjs'; import { ruongNha } from './ruong-nha.mjs'; import { chuoi } from './chuoi.mjs'; import { xuong } from './xuong.mjs';
export { dat, matBuoc, huongDo };
/** Trời tháng 9, khoảng 9 giờ sáng, nắng chếch từ bên phải làng. */
export const TROI_DT = { sang: { ...TROI.som, huong: 118 - LECH, cao: 43, nang: 0xffedcc, manh: 3.45, mayMau: 0xffffff, mayBong: 0xeef5fc, xaNang: 0xc6e4f8, gan: 0xf1f8f8, dinh: 0x4fa6ee, lam: 0x86bfe4, day: 2600, tu: 380, tran: 0.88, suong: 0xffffff, dac: 0.0005, quang: 0.12, hTren: 0xd6ebff, hDuoi: 0xa89a62, hManh: 1.75, buManh: 0.6, phoi: 1.06 } };
export function sanKhauDiaTren(ten = 'sang') { const SK = sanKhauNgocCon('som'), doi = SK.doi; SK.doi = (t) => doi(typeof t === 'string' ? TROI_DT[t] ?? TROI[t] : t); SK.doi(ten); return SK; }
/** Góc quay người để nhìn theo hướng [hx, hz] trong cảnh. */
export const yaw = (hx, hz) => Math.atan2(hx, hz);
/** Bảy chỗ diễn. */
export const MOC = { cong: { x: CONG.x - CONG.hx * 5, z: CONG.z - CONG.hz * 5, hx: CONG.hx, hz: CONG.hz }, ruong: (({ x, z, hx, hz }) => ({ x, z, hx, hz }))(DUONG.ruong.P[Math.round(DUONG.ruong.P.length * 0.27)]), ngo: { x: 28, z: -2, yaw: 0 }, bam: { x: THOT.x + 0.66, z: THOT.z - 0.76, yaw: 0 }, ep: { x: EP.x + 0.86, z: EP.z, yaw: 0 }, mang: { x: MANG.x, z: MANG.z - 0.86, yaw: 0 }, tuong: { x: 13.6, z: TUONG.z + 0.42, yaw: 0 } };
export function diaTren(scene) {
  const G = new THREE.Group(); G.name = 'DiaTren'; scene.add(G); const t = [performance.now()], r = mulberry32(41), BUI = [], moc = (v) => (t.push(performance.now()), v); matDat(G); moc(); rung(BUI, r); may(G); const cay = moc(veBui(G, BUI)), rn = moc(ruongNha(G, [[MOC.ruong.x, MOC.ruong.z, 24], [CONG.x, CONG.z, 24]])), ch = moc(chuoi(G)), xg = moc(xuong(G)), lg = G.getObjectByName('lua-gan'), lt = G.getObjectByName('lua-gan-gon');
  return { G, ...xg, /** Gọi trước mỗi lần vẽ. ky: ép lúa gần dựng kỹ (true) hay gọn (false); bỏ trống thì theo độ cao máy. */ truocVe(rd, cam, tg = 0, ky = cam.position.y < 12) { KHI[22] = tg; xg.tai(tg); lg.visible = ky; lt.visible = !ky; }, thongTin: { cay, ...rn, chuoi: ch, ms: t.slice(1).map((v, i) => Math.round(v - t[i])) } };
}
