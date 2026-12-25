/** Lớp chữ tập 4: dùng lại phụ đề, con dấu, chữ ký của tập 2, thêm máy đo tim và tia tốc độ. Vùng an toàn: x 60..950, y 220..1520. */
import { chuKy } from '/tap-2-mac-kham/src/chu.mjs';
export { hook, phuDe, dau, no, nhanNho, chuKy } from '/tap-2-mac-kham/src/chu.mjs';
import { sin, cos, PI, kep, lerp, bam } from '/tap-3-mat-than/src/khoi.mjs';
const F = "'Be Vietnam Pro', sans-serif";
/** Máy đo tim: hai nhịp đập rồi thẳng băng. tim: giây của từng nhịp; phang: giây bắt đầu thẳng băng. */
export function dienTim(x, t, { tim, phang, u, ra, y = 236 }) {
  const k = Math.min(1 - (1 - kep(u / 0.16)) ** 3, kep(ra / 0.1)); if (k <= 0) return; const L = 90, W = 830, H = 190, xong = t >= phang, mau = xong ? '#ff5a4d' : '#4ade80';
  x.save(); x.globalAlpha = k; x.translate(0, y - (1 - k) * 40); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30; x.fillStyle = 'rgba(6,14,18,.93)'; x.beginPath(); x.roundRect(L, 0, W, H, 28); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 4; x.strokeStyle = xong ? 'rgba(255,90,77,.8)' : 'rgba(74,222,128,.55)'; x.stroke();
  x.save(); x.beginPath(); x.roundRect(L, 0, W, H, 28); x.clip(); x.strokeStyle = 'rgba(120,200,160,.13)'; x.lineWidth = 2; for (let i = 1; i < 20; i++) { x.beginPath(); x.moveTo(L + i * 42, 0); x.lineTo(L + i * 42, H); x.stroke(); } for (let i = 1; i < 5; i++) { x.beginPath(); x.moveTo(L, i * 40); x.lineTo(L + W, i * 40); x.stroke(); }
  // trái tim
  const dap = tim.reduce((m, h) => Math.max(m, t >= h && t < h + 0.22 ? 1 - (t - h) / 0.22 : 0), 0), s = 1 + 0.28 * dap; x.save(); x.translate(L + 82, H / 2 + 2); x.scale(s, s); x.fillStyle = xong ? '#7d8a90' : '#ff5a6e'; x.beginPath(); x.moveTo(0, 34); x.bezierCurveTo(-58, -4, -34, -46, 0, -18); x.bezierCurveTo(34, -46, 58, -4, 0, 34); x.fill(); if (xong) { x.strokeStyle = 'rgba(6,14,18,.93)'; x.lineWidth = 7; x.beginPath(); x.moveTo(4, -24); x.lineTo(-8, -4); x.lineTo(8, 8); x.lineTo(-2, 32); x.stroke(); } x.restore();
  const x0 = L + 160, x1 = L + W - 34, v = 250, cuoi = Math.min(x1, x0 + 60 + (t - tim[0] + 0.25) * v), nhip = (p) => { const q = p / 0.3; return q < 0 || q > 1 ? 0 : q < 0.2 ? -10 * sin((q / 0.2) * PI) : q < 0.36 ? -62 * sin(((q - 0.2) / 0.16) * PI) : q < 0.52 ? 34 * sin(((q - 0.36) / 0.16) * PI) : -14 * sin(((q - 0.52) / 0.48) * PI); };
  x.strokeStyle = mau; x.lineWidth = 8; x.lineJoin = x.lineCap = 'round'; x.shadowColor = mau; x.shadowBlur = 18; x.beginPath(); for (let i = 0; i <= 260; i++) { const px = lerp(x0, cuoi, i / 260), tt = t - (cuoi - px) / v, yy = tim.reduce((a, h) => a + nhip(tt - h), 0); x[i ? 'lineTo' : 'moveTo'](px, H / 2 + yy); } x.stroke(); const yy = tim.reduce((a, h) => a + nhip(t - h), 0); x.fillStyle = '#fff'; x.beginPath(); x.arc(cuoi, H / 2 + yy, 9, 0, 7); x.fill(); x.restore(); x.restore();
}
/** Tia tốc độ dồn về giữa mặt, lúc gào. */
export function tiaToc(x, t, k = 1, { cx = 540, cy = 860 } = {}) {
  if (k <= 0) return; x.save(); x.translate(cx, cy); const s = Math.floor(t * 15); for (let i = 0; i < 46; i++) { const a = (i / 46) * 2 * PI + 0.1 * bam(i, s), r0 = lerp(620, 860, bam(i, s + 3)), w = lerp(0.006, 0.022, bam(i, s + 7)); x.fillStyle = `rgba(255,255,255,${0.78 * k})`; x.beginPath(); x.moveTo(cos(a) * r0, sin(a) * r0); x.lineTo(cos(a - w) * 1500, sin(a - w) * 1500); x.lineTo(cos(a + w) * 1500, sin(a + w) * 1500); x.closePath(); x.fill(); } x.restore();
}
/** Hook đầu phim "ANH NAM GẶP / ĐÀN NHÍM / Ở CAO BẰNG", đủ chữ ngay khung đầu. nho 0..1: thu gọn lên mép trên khi máy đã cận mặt; nhip 0..1: giật theo nhát gậy. Nhãn vàng mọc gai như quả dẻ. */
export function moDau(x, { nho = 0, nhip = 0 } = {}) {
  const s = lerp(1, 0.6, nho) * (1 + 0.04 * nhip); x.save(); x.translate(505, 208); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const trang = (chu, y, co) => { x.font = `800 ${co}px ${F}`; x.lineWidth = co * 0.28; x.strokeStyle = '#0b0f17'; x.strokeText(chu, 0, y); x.fillStyle = '#fff'; x.fillText(chu, 0, y); };
  trang('ANH NAM GẶP', 52, 90);
  x.save(); x.translate(0, 196); x.rotate(-0.022 - 0.02 * nhip); x.font = `900 130px ${F}`; const w = x.measureText('ĐÀN NHÍM').width + 74, h = 176, P = 2 * (w + h), n = 84; x.fillStyle = '#0b0f17';
  for (let i = 0; i < n; i++) { // gai chìa ra quanh nhãn
    const q = ((i + 0.5 * bam(i, 91)) / n) * P, [px, py, nx, ny] = q < w ? [q - w / 2, -h / 2, 0, -1] : q < w + h ? [w / 2, q - w - h / 2, 1, 0] : q < 2 * w + h ? [w / 2 - (q - w - h), h / 2, 0, 1] : [-w / 2, h / 2 - (q - 2 * w - h), -1, 0];
    const l = lerp(15, 30, bam(i, 92)) * (1 + 0.5 * nhip), l2 = (bam(i, 93) - 0.5) * 26, tx = -ny, ty = nx; x.beginPath(); x.moveTo(px - tx * 9 - nx * 6, py - ty * 9 - ny * 6); x.lineTo(px + nx * l + tx * l2, py + ny * l + ty * l2); x.lineTo(px + tx * 9 - nx * 6, py + ty * 9 - ny * 6); x.closePath(); x.fill();
  }
  x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 22); x.fillStyle = '#fde047'; x.fill(); x.lineWidth = 10; x.strokeStyle = '#0b0f17'; x.stroke(); x.fillStyle = '#0b0f17'; x.fillText('ĐÀN NHÍM', 0, 7); x.restore();
  trang('Ở CAO BẰNG', 344, 90); x.restore();
}
/** Bảng Sen's Homestay lần hai ở đoạn kết: bật vào, nhỉnh hơn lần đầu, giữ tới khung cuối. */
export function ketSen(x, u, tu = 1.55) { // tu: cỡ lúc vừa hiện (to thu về, hoặc nhỏ bật ra để không chạm nóc nhà)
  if (u < 0) return; const n = kep(u / 0.16), s = 1.07 * (n < 1 ? lerp(tu, 1, 1 - (1 - n) ** 3) : 1 + 0.07 * Math.exp(-(u - 0.16) * 8) * sin((u - 0.16) * 30));
  x.save(); x.translate(505, 326); x.scale(s, s); x.translate(-505, -318); chuKy(x, 9); x.restore();
}
/** Câu cửa miệng "À LỐI NỎ!": hiện to, một mình một dòng, bật ra cùng tiếng nói rồi giữ nguyên tới khi câu sau vào. u: giây tính từ lúc nói; ra: giây còn lại. */
export function phuDeTo(x, s, { u, ra = 9, y = 1420, co = 136, mau = '#ffe08a' }) {
  const k = kep(u / 0.04 + 0.7) * kep(ra / 0.05); if (u < -1e-6 || k <= 0) return; x.save(); x.globalAlpha = k; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = `900 ${co}px ${F}`;
  const n = Math.min(1, 800 / x.measureText(s).width) * (1 + 0.16 * Math.exp(-u * 12)); x.translate(505, y); x.rotate(-0.025); x.scale(n, n); x.lineWidth = co * 0.27; x.strokeStyle = 'rgba(9,13,22,.95)'; x.strokeText(s, 0, 0); x.fillStyle = mau; x.fillText(s, 0, 0); x.restore();
}

/** Đoạn chốt: chữ hiện theo lời người dẫn chuyện: "HẠT DẺ / TRÙNG KHÁNH / đặc sản Cao Bằng" rồi "BẠN ĐÃ THỬ CHƯA?". */
export function hoiKhach(x, t, h) {
  const bat = (t0) => { const u = t - t0; return u < 0 ? 0 : (u < 0.12 ? lerp(1.12, 1, u / 0.12) : 1 + 0.05 * Math.exp(-(u - 0.12) * 9) * sin((u - 0.12) * 32)); };
  const dat = (y, k, goc, f) => { if (!k) return; x.save(); x.translate(505, y); x.rotate(goc); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; f(); x.restore(); };
  const vien = (s, co, mau, dam = 900) => { x.font = `${dam} ${co}px ${F}`; x.lineWidth = co * 0.27; x.strokeStyle = '#0b0f17'; x.strokeText(s, 0, 0); x.fillStyle = mau; x.fillText(s, 0, 0); };
  dat(494, bat(h.de), 0, () => vien('HẠT DẺ', 84, '#fff', 800));
  dat(642, bat(h.de + 0.3), -0.02, () => { x.font = `900 106px ${F}`; const w = x.measureText('TRÙNG KHÁNH').width + 64; x.beginPath(); x.roundRect(-w / 2, -76, w, 152, 20); x.fillStyle = '#fde047'; x.fill(); x.lineWidth = 9; x.strokeStyle = '#0b0f17'; x.stroke(); x.fillStyle = '#0b0f17'; x.fillText('TRÙNG KHÁNH', 0, 7); });
  dat(776, bat(h.dac), 0, () => vien('Đặc sản Cao Bằng', 74, '#ffe08a', 800));
  dat(1468, bat(h.hoi), -0.02, () => vien('Bạn đã thử chưa?', 100, '#fff'));
}
