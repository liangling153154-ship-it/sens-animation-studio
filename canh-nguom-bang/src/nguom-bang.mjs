/** Bối cảnh hang Ngườm Bang, dùng lại được cho phim sau:
 *    import { sanKhauNguomBang, nguomBang, matBuoc, MOC, yaw } from '/canh-nguom-bang/src/nguom-bang.mjs';
 *    const SK = sanKhauNguomBang('sang'), NB = nguomBang(SK.S);
 *    NB.thoi('xua');            // 'nay': đường nhựa, biển, đèn; 'xua': hang hẹp thấp, lối đất, đá kê, không đèn, không nhà
 *    NB.den(0.5);               // đèn màu trong hang, 0 tắt, 1 sáng hết
 *    NB.truocVe(t, camera);     // gọi trước mỗi lần vẽ */
import { nuiSau } from './nui-sau.mjs';
import { THREE, mulberry32 } from '/tap-2-mac-kham/src/do-canh.mjs'; import { KHI, sanKhauNgocCon, TROI } from '/canh-ngoc-con/src/khi-troi.mjs';
import { dat, matBuoc, CUA, DUONG } from './ban-do.mjs'; import { matDat, rung, veBui, may, dayLeo } from './dat-nui.mjs'; import { hang, HANG } from './hang.mjs'; import { hangXua, doXua, longXua, giuaXua } from './hang-xua.mjs'; import { doDac } from './do-dac.mjs';
export { dat, matBuoc, CUA, DUONG, longXua, giuaXua };
export const yaw = (hx, hz) => Math.atan2(hx, hz);
const NGAY = { ...TROI.som, nang: 0xffedcc, manh: 3.5, mayMau: 0xffffff, mayBong: 0xeef5fc, xaNang: 0xc6e4f8, gan: 0xf1f8f8, dinh: 0x4fa6ee, lam: 0x86bfe4, day: 2600, tu: 380, tran: 0.88, suong: 0xffffff, dac: 0.0005, quang: 0.12, hTren: 0xd6ebff, hDuoi: 0xa89a62, hManh: 1.8, buManh: 0.6, phoi: 1.06 };
/** huong: 0 là bắc, 90 là phía Bản Bang. Sáng nắng rọi cửa đông, chiều nắng rọi cửa tây. */
export const TROI_NB = { sang: { ...NGAY, huong: 112, cao: 44 }, chieu: { ...NGAY, huong: 236, cao: 40, nang: 0xffe4b8, manh: 3.6 },
  tho: { ...NGAY, huong: 122, cao: 19, nang: 0xffd29a, manh: 3.9, mayMau: 0xffe9cf, mayBong: 0xf4dcd2, xaNang: 0xf3dcc6, gan: 0xffe3b4, dinh: 0x7db3e6, lam: 0xa3bcd8, day: 1500, tu: 150, tran: 0.93, suong: 0xfff0da, dac: 0.0022, Hs: 20, quang: 0.55, hTren: 0xdfe6f4, hDuoi: 0xa39a62, hManh: 1.75, bu: 0xffdcb8, buManh: 0.75, phoi: 1.06 } }; // tho: sáng sớm nắng xiên, sương mỏng, cho bản Bang thời xưa
export function sanKhauNguomBang(ten = 'sang') { const SK = sanKhauNgocCon('som'), doi = SK.doi; SK.doi = (t) => doi(typeof t === 'string' ? TROI_NB[t] ?? TROI[t] : t); SK.doi(ten); return SK; }
/** Chỗ diễn. */
export const MOC = { cuaDong: { x: 70, z: 1.6, yaw: yaw(-1, 0) }, cuaTay: { x: -70, z: -1.6, yaw: yaw(1, 0) }, giuaHang: { x: 0, z: 1.6, yaw: yaw(1, 0) }, sanh: { x: -30, z: -8, yaw: yaw(0, -1) }, banBang: { x: 120, z: 1.6, yaw: yaw(1, 0) }, vungSuoi: { x: -84, z: 6, yaw: yaw(0, 1) } };
export function nguomBang(scene, tuy = {}) {
  const G = new THREE.Group(); G.name = 'NguomBang'; scene.add(G); const t = [performance.now()], moc = (v) => (t.push(performance.now()), v), BUI = [], r = mulberry32(41);
  const md = moc(matDat(G)); rung(BUI, r); nuiSau(G, BUI); const cay = moc(veBui(G, BUI)); dayLeo(G); may(G); const h = moc(hang(G)), hx = moc(hangXua(G)), dd = moc(doDac(G, tuy));
  return { G, ...h, ...dd, den(k) { HANG.led.value = k; }, thoi(ten) { const x = ten === 'xua'; dd.NAY.visible = !x; dd.XUA.visible = x; h.hangNay.visible = !x; hx.visible = x; HANG.xua.value = x ? 1 : 0; HANG.sang.value = x ? 1.5 : 1; if (x) HANG.led.value = 0; }, truocVe(tg = 0, cam = null) { KHI[22] = tg; if (cam) h.quang(cam); if (dd.XUA.visible) dd.khoi(tg); }, thongTin: { hangXua: doXua(), matDat: md, cay, ...dd.thongTin, ms: t.slice(1).map((v, i) => Math.round(v - t[i])) } };
}
