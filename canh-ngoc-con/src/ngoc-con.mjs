/** Bối cảnh Ngọc Côn dùng lại được cho phim sau:
 *    import { sanKhauNgocCon, ngocCon, duongLeo, matBuoc, MOC } from '/canh-ngoc-con/src/ngoc-con.mjs';
 *    const SK = sanKhauNgocCon('som'), NC = ngocCon(SK.S, renderer);   // trời: som | binhminh | nang
 *    NC.truocVe(renderer, cam, t);                   // gọi ngay trước mỗi lần vẽ
 *    const p = duongLeo(0.5); nam.dat(matBuoc, p.x, p.z, p.yaw);  // đặt nhân vật giữa đường leo, chân giẫm lên đá */
import { THREE, C, PI } from '/tap-2-mac-kham/src/do-canh.mjs';
import { dat, duongLeo as dl, DINH, CHAN, DAI_LEO } from './ban-do.mjs'; import { KHI, sanKhauNgocCon, TROI } from './khi-troi.mjs'; import { guong } from './nuoc.mjs'; import { thungLung } from './thung-lung.mjs'; import { nui, veBui, veMay } from './nui.mjs'; import { songDong } from './song-dong.mjs'; import { duongMon, GHE, DUNG, GOC_CAY, matBuoc } from './duong-leo.mjs';
export { dat, matBuoc, DAI_LEO, sanKhauNgocCon, TROI };
export const duongLeo = (u) => { const p = dl(u); return { ...p, yaw: Math.atan2(p.hx, p.hz) }; };
export const MOC = { chanNui: CHAN, diemNgam: DINH, gheDa: GHE, dungDa: DUNG, cayCo: GOC_CAY, xom: { x: 308, z: 176 }, langLon: { x: 760, z: -140 } };
/** mua: 'lua' | 'nuocdo'. Trước MỖI lần vẽ gọi NC.truocVe(renderer, cam, t) để mặt nước soi gương và sương trôi. */
export function ngocCon(scene, renderer, { mua = 'lua' } = {}) { const G = new THREE.Group(); G.name = 'NgocCon'; scene.add(G); const BUI = [], t0 = performance.now(), gu = guong(-1.5), { NUOCS, NHA, ...a } = thungLung(G, BUI, gu.vl, mua), t1 = performance.now(); nui(G, BUI); const t2 = performance.now(), b = duongMon(G), khoi = veBui(G, BUI); veMay(G); const sd = songDong(G, NHA);
  return { G, NHA, truocVe(r, cam, t = 0) { KHI[22] = t; sd.tai(t); gu.ve(r, scene, cam, NUOCS); }, thongTin: { ...a, ...b, khoi, daiLeo: +DAI_LEO.toFixed(1), caoLeo: +(DINH.y - CHAN.y).toFixed(1), ms: [t1 - t0, t2 - t1, performance.now() - t2].map(Math.round) } }; }
