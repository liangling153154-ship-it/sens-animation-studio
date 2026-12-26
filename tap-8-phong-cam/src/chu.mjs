/** Lớp chữ của tập "Phòng tường cam". Khung chuẩn 1080x1920, vùng an toàn: x 60..950, y 220..1520. */
export { phuDe, nhanNho } from '/tap-2-mac-kham/src/chu.mjs';
export { phuDeTo, ketSen } from '/tap-4-dap-nhim/src/chu.mjs';
import { sin, kep, lerp } from '/tap-3-mat-than/src/khoi.mjs';
const F = "'Be Vietnam Pro', sans-serif", DEN = '#0b0f17', VANG = '#fde047';
const bat = (u, d = 0.14) => (u < 0 ? 0 : u < d ? lerp(1.35, 1, 1 - (1 - u / d) ** 3) : 1 + 0.05 * Math.exp(-(u - d) * 9) * sin((u - d) * 32));
const vien = (x, s, y, co, mau = '#fff') => { x.font = `900 ${co}px ${F}`; x.lineJoin = 'round'; x.lineWidth = co * 0.27; x.strokeStyle = DEN; x.strokeText(s, 0, y); x.fillStyle = mau; x.fillText(s, 0, y); };
/** Tiêu đề mở đầu, đủ ngay khung đầu. */
export function moDau(x, t, ra) {
  const k = kep(ra / 0.12); if (k <= 0) return; const s = 1 + 0.02 * Math.exp(-((t % 0.8) * 7)); x.save(); x.globalAlpha = k; x.translate(505, 350); x.scale(s, s); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 34; x.shadowOffsetY = 10; x.fillStyle = '#0d1b3d'; x.beginPath(); x.roundRect(-410, -150, 820, 300, 44); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 10; x.strokeStyle = '#fff'; x.stroke();
  x.fillStyle = '#fff'; x.font = '900 84px ' + F; x.fillText('ANH NAM', 0, -76); x.fillStyle = VANG; x.font = '900 104px ' + F; x.fillText('NẰM CHILL', 0, 54); x.restore();
}
/** Chữ Z bay lên từ đầu người ngủ. */
export function ngay(x, u, cx, cy) { x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 3; i++) { const q = (u * 0.55 + i / 3) % 1; if (u * 0.55 + i / 3 < 0.34) continue; x.save(); x.globalAlpha = sin(Math.PI * q); x.translate(cx + 30 + 90 * q + 16 * sin(q * 8), cy - 70 - 190 * q); x.rotate(0.2 * sin(q * 6)); vien(x, 'Z', 0, 46 + 46 * q); x.restore(); } x.restore(); }
/** Tiếng nghé kêu, chữ nảy cạnh miệng. */
export function um(x, s, u, cx, cy) { if (u < 0 || u > 0.95) return; const a = bat(u, 0.1); x.save(); x.globalAlpha = kep((0.95 - u) / 0.15); x.textAlign = 'center'; x.textBaseline = 'middle'; x.translate(cx, cy - 40 * u); x.rotate(0.1); x.scale(a, a); vien(x, s, 0, 74, '#ffd3dc'); x.restore(); }
/** Lời mời cuối phim. */
export function moiNhan(x, u) {
  if (u < 0) return; const a = bat(u), b = bat(u - 0.5); x.save(); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.save(); x.translate(505, 1296); x.scale(a, a); vien(x, 'Phòng có máy chiếu', 0, 78); x.restore();
  if (b) { x.save(); x.translate(505, 1412); x.scale(b, b); x.font = `900 62px ${F}`; const s = 'Nhắn “PHÒNG” + ngày đến', w = x.measureText(s).width + 40, h = 90; x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, 22); x.fillStyle = VANG; x.fill(); x.lineWidth = 10; x.strokeStyle = DEN; x.stroke(); x.fillStyle = DEN; x.fillText(s, 0, 4); x.restore(); } x.restore();
}
export function watermark(x) { x.save(); x.globalAlpha = 0.42; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 36px ' + F; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 8; x.fillStyle = '#fff'; x.fillText("Sen's Homestay", 540, 868); x.restore(); }
