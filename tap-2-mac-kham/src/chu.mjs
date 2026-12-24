/** Lớp chữ và hiệu ứng 2D của tập 2, khung chuẩn 1080x1920. Vùng an toàn: x 60..950, y 220..1520. */
import { hook } from '/tap-3-mat-than/src/chu.mjs';
import { sin, cos, PI, kep, lerp, ss, bam, min, max } from '/tap-3-mat-than/src/khoi.mjs';
const F = "'Be Vietnam Pro', sans-serif";
const vua = (x, s, co, rong, dam = 800) => { let c = co; do { x.font = `${dam} ${c}px ${F}`; c -= 2; } while (x.measureText(s).width > rong && c > 20); return c + 2; };
export { hook };
/** Phụ đề: chữ trắng viền đậm, tối đa hai dòng. */
export function phuDe(x, s, { y = 1412, u = 1, ra = 9, mau = '#fff', co = 74 } = {}) {
  const k = kep(u / 0.1) * kep(ra / 0.08); if (k <= 0) return;
  x.save(); x.globalAlpha = k; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.font = `800 ${co}px ${F}`;
  let d = [s]; if (x.measureText(s).width > 860) { const w = s.split(' '); let b = 1e9; for (let i = 1; i < w.length; i++) { const a = [w.slice(0, i).join(' '), w.slice(i).join(' ')], m = max(...a.map((q) => x.measureText(q).width)); if (m < b) { b = m; d = a; } } }
  x.translate(505, y); const n = 1 + 0.08 * Math.exp(-u * 14); x.scale(n, n);
  d.forEach((q, i) => { const yy = (i - (d.length - 1) / 2) * co * 1.22; x.lineWidth = co * 0.26; x.strokeStyle = 'rgba(9,13,22,.95)'; x.strokeText(q, 0, yy); x.fillStyle = mau; x.fillText(q, 0, yy); }); x.restore();
}
/** Con dấu đóng đánh cộp: u là tuổi. */
export function dau(x, a, b, { cx, cy, goc = -0.12, mau = '#d62828', u, k = 1 }) {
  if (u < 0) return; const n = kep(u / 0.1), s = k * (lerp(2.6, 1, 1 - (1 - n) ** 3) + (u > 0.1 ? 0.09 * Math.exp(-(u - 0.1) * 12) * sin((u - 0.1) * 50) : 0));
  x.save(); x.globalAlpha = 0.25 + 0.75 * n; x.translate(cx, cy); x.rotate(goc); x.scale(s, s); x.font = `800 86px ${F}`; const w = max(x.measureText(a).width, 250) + 64, h = 206;
  x.fillStyle = 'rgba(255,250,238,.94)'; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 26); x.fill(); x.lineWidth = 11; x.strokeStyle = mau; x.stroke(); x.lineWidth = 3.5; x.beginPath(); x.roundRect(-w / 2 + 15, -h / 2 + 15, w - 30, h - 30, 15); x.stroke();
  x.fillStyle = mau; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(a, 0, -34); x.font = `800 66px ${F}`; x.fillText(b, 0, 50); x.restore();
}
/** Thẻ tiền: nhãn và số chạy. */
export function tien(x, nhan, so, { y = 250, nay = 0, mau = '#fde047' } = {}) {
  x.save(); x.translate(60, y); const s = 1 + nay * 0.09; x.translate(230, 80); x.scale(s, s); x.translate(-230, -80); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30; x.shadowOffsetY = 10; x.fillStyle = 'rgba(9,13,22,.95)'; x.beginPath(); x.roundRect(0, 0, 560, 160, 28); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(253,230,138,.5)'; x.lineWidth = 3; x.stroke();
  x.fillStyle = '#f2b632'; x.beginPath(); x.arc(84, 80, 50, 0, 7); x.fill(); x.lineWidth = 7; x.strokeStyle = '#b57a12'; x.stroke(); x.fillStyle = '#7a4c08'; x.save(); x.translate(84, 80); x.rotate(PI / 4); x.fillRect(-15, -15, 30, 30); x.restore();
  x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `800 54px ${F}`; x.fillText(nhan, 154, 84); x.textAlign = 'right'; x.fillStyle = mau; x.font = `800 92px ${F}`; x.fillText(String(so), 526, 86); x.restore();
}
export function nhanNho(x, s, { y = 250, u = 1, ra = 9, co = 40, mau = '#fff' } = {}) {
  const k = kep(u / 0.2) * kep(ra / 0.2); if (k <= 0) return; x.save(); x.globalAlpha = k; x.font = `600 ${co}px ${F}`; const w = x.measureText(s).width + 56; x.translate(60 - (1 - k) * 30, y); x.fillStyle = 'rgba(9,13,22,.78)'; x.beginPath(); x.roundRect(0, 0, w, co * 1.8, 20); x.fill(); x.fillStyle = '#f59e0b'; x.fillRect(0, co * 0.35, 8, co * 1.1); x.fillStyle = mau; x.textBaseline = 'middle'; x.fillText(s, 30, co * 0.94); x.restore();
}
/** Chữ nổ: tên quả. */
export function no(x, s, { cx = 505, cy, co = 150, u, ra = 9, goc = -0.04, mau = '#fde047' }) {
  if (u < 0 || ra <= 0) return; const n = kep(u / 0.12), k = (n + 0.22 * sin(n * PI)) * kep(ra / 0.08); x.save(); x.translate(cx, cy); x.rotate(goc); x.scale(k, k); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const c = vua(x, s, co, 860); x.lineWidth = c * 0.3; x.strokeStyle = '#0b0f17'; x.strokeText(s, 0, 0); x.fillStyle = mau; x.fillText(s, 0, 0); x.restore();
}
/** Màu chất lỏng tạt vào ống kính: [nhạt, đậm, đốm sáng]; đều trong suốt. */
export const NUOC_MAM = { nhat: [188, 84, 18], dam: [106, 38, 6], sang: [255, 200, 118], duc: 0.84 }, NUOC_LA = { nhat: [150, 222, 240], dam: [40, 140, 178], sang: [255, 255, 255], duc: 0.72 };
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
/** Chất lỏng loãng tạt vào ống kính: tia mảnh toả ra, giọt nhỏ, vệt chảy, rồi một màn nước trong dâng kín. k = 0..1. */
export function tat(x, k, t, mau = NUOC_MAM) {
  if (k <= 0) return; x.save(); x.lineCap = 'round'; const [cx, cy] = [520, 1240];
  for (let i = 0; i < 84; i++) { // tia: thuôn, nhọn ở gốc, giọt ở đầu
    const n = ss(bam(i, 1) * 0.42, bam(i, 1) * 0.42 + 0.2, k); if (n <= 0) continue;
    const a = -PI / 2 + (bam(i, 2) - 0.5) * PI * 1.75, R = lerp(300, 1250, bam(i, 3)), r1 = R * n, r0 = r1 * lerp(0.45, 0.8, n), w = lerp(5, 15, bam(i, 4) ** 2), c = cos(a), q = sin(a), cong = (bam(i, 5) - 0.5) * 120, roi = 260 * n * n * bam(i, 6);
    if (i % 3) { const P = (r, o) => [cx + c * r - q * o, cy + q * r + c * o + roi * (r / r1)], A = P(r0, 0), M = P((r0 + r1) / 2, cong * 0.4), B = P(r1, 0); const g = x.createLinearGradient(...A, ...B); g.addColorStop(0, rgba(mau.nhat, 0)); g.addColorStop(1, rgba(mau.nhat, mau.duc)); x.fillStyle = g; x.beginPath(); x.moveTo(...A); x.quadraticCurveTo(M[0] - q * w, M[1] + c * w, B[0] - q * w, B[1] + c * w); x.lineTo(B[0] + q * w, B[1] - c * w); x.quadraticCurveTo(M[0] + q * w * 0.5, M[1] - c * w * 0.5, ...A); x.fill(); }
    giot(x, cx + c * r1, cy + q * r1 + roi, w * lerp(1.1, 1.7, bam(i, 7)), a, mau);
  }
  for (let i = 0; i < 16; i++) { // giọt bám kính, chảy thành vệt mảnh
    const n = ss(0.12 + bam(i, 11) * 0.5, 0.25 + bam(i, 11) * 0.5, k); if (n <= 0) continue;
    const px = 40 + 1000 * bam(i, 12), py = 120 + 1250 * bam(i, 13), r = lerp(8, 24, bam(i, 14)) * n, chay = (60 + 330 * bam(i, 15)) * ss(0.25, 1, k), w = r * 0.34, g = x.createLinearGradient(0, py, 0, py + chay);
    g.addColorStop(0, rgba(mau.nhat, 0.12)); g.addColorStop(1, rgba(mau.nhat, mau.duc * 0.85)); x.strokeStyle = g; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + 9 * sin(i), py + chay * 0.5, px + 4 * sin(i * 2), py + chay); x.stroke(); giot(x, px + 4 * sin(i * 2), py + chay, r * 0.72, PI / 2, mau);
  }
  const kin = ss(0.55, 1, k);
  if (kin > 0) { // màn nước trong: viền sáng, vân sáng chạy ngang
    const y0 = 1960 - 2130 * kin, song = (u, l = 0) => y0 + l + 40 * sin(u * 7 + t * 13 + l * 0.01) + 20 * sin(u * 17 - t * 9), vien = (l) => { for (let i = 0; i <= 30; i++) x[i ? 'lineTo' : 'moveTo']((i / 30) * 1080, song(i / 30, l)); };
    x.beginPath(); vien(0); x.lineTo(1080, 1960); x.lineTo(0, 1960); x.closePath(); const g = x.createLinearGradient(0, y0, 0, y0 + 1500); g.addColorStop(0, rgba(mau.nhat, lerp(0.62, 0.9, kin))); g.addColorStop(1, rgba(mau.dam, lerp(0.86, 0.97, kin))); x.fillStyle = g; x.fill();
    x.strokeStyle = rgba(mau.sang, 0.9); x.lineWidth = 9; x.beginPath(); vien(3); x.stroke();
    for (let i = 0; i < 7; i++) { x.strokeStyle = rgba(mau.sang, 0.2 - i * 0.02); x.lineWidth = 26 - i * 2; x.beginPath(); const l = 130 + i * 190, a = 0.08 + 0.5 * bam(i, 21), b = a + 0.22 + 0.25 * bam(i, 22); for (let q = 0; q <= 12; q++) { const u = lerp(a, b, q / 12); x[q ? 'lineTo' : 'moveTo'](u * 1080, song(u, l)); } x.stroke(); }
    for (let i = 0; i < 22; i++) { const bx = 1080 * bam(i, 31), by = y0 + 60 + ((900 * bam(i, 32) - t * 420) % 900 + 900) % 900, r = 5 + 12 * bam(i, 33); x.strokeStyle = rgba(mau.sang, 0.55); x.lineWidth = 3; x.beginPath(); x.arc(bx, by, r, 0, 7); x.stroke(); }
  }
  x.restore();
}
function giot(x, px, py, r, a, mau) { x.save(); x.translate(px, py); x.rotate(a); const g = x.createRadialGradient(-r * 0.2, -r * 0.3, r * 0.1, 0, 0, r * 1.2); g.addColorStop(0, rgba(mau.sang, 0.85)); g.addColorStop(0.35, rgba(mau.nhat, mau.duc)); g.addColorStop(1, rgba(mau.dam, mau.duc)); x.fillStyle = g; x.beginPath(); x.moveTo(-r * 2.1, 0); x.quadraticCurveTo(-r * 0.6, -r * 0.95, r * 0.25, -r * 0.8); x.arc(r * 0.15, 0, r * 0.82, -PI / 2, PI / 2); x.quadraticCurveTo(-r * 0.6, r * 0.95, -r * 2.1, 0); x.fill(); x.restore(); }
/** Chữ ký cuối phim, nằm trên hình đang diễn. */
export function chuKy(x, u) {
  if (u < 0) return; const k = 1 - (1 - kep(u / 0.25)) ** 3; x.save(); x.globalAlpha = k; x.translate(505, 318 - (1 - k) * 40); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30; x.fillStyle = 'rgba(9,13,22,.9)'; x.beginPath(); x.roundRect(-390, -96, 780, 192, 30); x.fill(); x.shadowColor = 'transparent'; x.strokeStyle = 'rgba(253,230,138,.55)'; x.lineWidth = 3; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fde68a'; x.font = `800 74px ${F}`; x.fillText("Sen's Homestay", 0, -36); x.fillStyle = '#fff'; x.font = `800 50px ${F}`; x.fillText('Zalo / Gọi: 082 294 6888', 0, 46); x.restore();
}
