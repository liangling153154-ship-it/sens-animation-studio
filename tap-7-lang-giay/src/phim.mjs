/** Phim tập 7 "Anh Nam đi chữa lành ở làng giấy". khung(t) vẽ đúng một khung hình tại giây t. Ba bối cảnh lớn chỉ dựng khi quay tới. */
import { napPhong } from '/tap-3-mat-than/src/dong-ho.mjs'; await napPhong();
const { r, W, H, BD, tieng } = await import('./chung.mjs'), { LOI, DAI, CAT, MOC } = await import('./loi.mjs'), C = await import('./chu.mjs');
let sen = null, lang = null, deo = null; const trongSen = (t) => t < CAT.deo || t >= CAT.ket, trong = (t, a, b) => t >= CAT[a] - 1e-6 && t < CAT[b] - 1e-6, em = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const VO = [['DEADLINE', '#dc2626', CAT.bam + 0.1], ['SỬA LẦN 9', '#7c3aed', CAT.bam + 2.2]];
/** Nhãn công đoạn: [cảnh đầu, cảnh sau, số, việc, thời gian, khách tự tay làm]. */
const BUOC = [['cao', 'nau', 1, 'CẠO VỎ CÂY'], ['nau', 'suoi', 2, 'NẤU VỚI VÔI', 'khoảng 3 tiếng'], ['suoi', 'bam', 3, 'NGÂM SUỐI', 'hơn 12 tiếng'], ['bam', 'mang', 4, 'TỰ TAY GIÃ BỘT', '', 1], ['mang', 'ep', 5, 'TỰ TAY SEO GIẤY', '', 1], ['ep', 'phoi', 6, 'ÉP RÁO NƯỚC', '', 0, -78], ['phoi', 'so', 7, 'TỰ TAY PHƠI GIẤY', '', 1], ['so', 'don', 8, 'KHÂU THÀNH SỔ']];
function chu(x, t) {
  if (t < CAT.deo) { C.moDau(x, t, MOC.tin8 - 0.05 - t); C.tinNho(x, t - MOC.tin8, CAT.deo - 0.5 - t); }
  if (deo && trong(t, 'deo', 'cong')) C.nhanNho(x, 'Sen’s Homestay → Đèo Mã Phục', { co: 46, y: 250, u: t - CAT.deo - MOC.che }); if (Math.abs(t - CAT.deo) < MOC.che) C.quatChe(x, em(1.12 * (1 - Math.abs(t - CAT.deo) / MOC.che)));
  if (trong(t, 'cong', 'gioi')) C.tenLang(x, t - CAT.cong - 0.1, CAT.gioi - t); if (trong(t, 'gioi', 'cao')) { const u = t - CAT.gioi; C.daiChu(x, [['LÀM THỦ CÔNG', '#fff'], ['TỪ VỎ CÂY DƯỚNG', '#fde047']], u - 1.0, CAT.cao - t); if (lang.cho.vo) C.the(x, 'vỏ cây', ...lang.cho.vo, u - 1.55, CAT.cao - t); if (lang.cho.giay) C.the(x, 'giấy bản', ...lang.cho.giay, u - 2.35, CAT.cao - t); }
  for (const [a, b, so, viec, phu, tay, dy] of BUOC) if (trong(t, a, b)) C.buoc(x, so, viec, t - CAT[a] - 0.05, CAT[b] - t, { phu, tay, dy });
  if (trong(t, 'bam', 'met')) VO.forEach(([s, m, t0], i) => C.chuVo(x, s, m, { cx: Math.min(640, lang.cho.van[0]), cy: lang.cho.van[1] - 110, u0: t - t0, v: t - MOC.vo[i] }));
  if (trong(t, 'don', 'ket')) C.goiSep(x, t, t - MOC.reo, tieng(t, ['s4', 's6'])); if (t >= CAT.ket) C.moiNhan(x, t - MOC.nhan);
  LOI.forEach(([id, t0, s], i) => { const d = BD[id].d, het = Math.min(Math.max(t0 + d + 0.2, t0 + 0.8), (LOI[i + 1]?.[1] ?? 99) - 0.02, Object.values(CAT).find((q) => q > t0 + d - 0.05) ?? 99); if (t < t0 || t > het) return; const mau = { n: '#fff', d: '#fff', c: '#ffd3dc', b: '#ffe08a', s: '#a7f3d0' }[id[0]]; if (id === 'd0') { const q = t0 + 0.8, sau = t >= q; return C.phuDeTo(x, sau ? 'Không làm nữa!' : 'Em nghỉ việc!', { u: t - (sau ? q : t0), ra: (sau ? het : q) - t, mau }); } if (['c4', 'd6', 'b5'].includes(id)) return C.phuDeTo(x, s, { u: t - t0, ra: het - t, mau }); if (id === 'c6') { const q = t0 + 1.5, sau = t >= q; return C.phuDe(x, s.split('! ')[+sau] + (sau ? '' : '!'), { u: t - (sau ? q : t0), ra: (sau ? het : q) - t, mau, co: 76, y: 1424 }); } C.phuDe(x, s, { u: t - t0, ra: het - t, mau, co: 76, y: id === 'b6' ? 1500 : 1424 }); });
}
const cv = document.createElement('canvas'), k2 = cv.getContext('2d');
window.khung = async (t, w = W, h = H, chat = 0.93) => {
  if (trongSen(t)) sen ??= await import('./sen.mjs'); else if (t < CAT.cong) deo ??= await import('./deo.mjs'); else lang ??= await import('./lang.mjs'); if (r.domElement.width !== w) r.setSize(w, h, false); cv.width = w; cv.height = h;
  if (trongSen(t)) sen.veSen_(t, w, h); else if (t < CAT.cong) deo.veDeo(t - CAT.deo, w, h, CAT.deo); else lang.veLang(t, w, h); k2.drawImage(r.domElement, 0, 0, w, h); k2.save(); k2.scale(w / W, h / H); chu(k2, t); C.watermark(k2, trongSen(t) ? 1250 : 868); k2.restore(); return cv.toDataURL('image/jpeg', chat);
};
window.DAI = DAI; window.thongTin = () => ({ tam: r.info.render.triangles, geo: r.info.memory.geometries, tex: r.info.memory.textures }); window.ready = true;
