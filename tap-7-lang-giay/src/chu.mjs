/** Lớp chữ của tập "Anh Nam đi chữa lành". Khung chuẩn 1080x1920, vùng an toàn: x 60..950, y 220..1520. */
export { phuDe, nhanNho } from '/tap-2-mac-kham/src/chu.mjs';
export { phuDeTo, ketSen } from '/tap-4-dap-nhim/src/chu.mjs';
import { sin, PI, kep, lerp, bam } from '/tap-3-mat-than/src/khoi.mjs';
const F = "'Be Vietnam Pro', sans-serif", DEN = '#0b0f17', VANG = '#fde047';
const bat = (u, d = 0.14) => (u < 0 ? 0 : u < d ? lerp(1.35, 1, 1 - (1 - u / d) ** 3) : 1 + 0.05 * Math.exp(-(u - d) * 9) * sin((u - d) * 32));
const giua = (x) => { x.textAlign = 'center'; x.textBaseline = 'middle'; };
/** Tiêu đề mở đầu: ở đâu, ai, chuyện gì. Đủ ngay khung đầu. */
export function moDau(x, t, ra) {
  const k = kep(ra / 0.12); if (k <= 0) return; const s = 1 + 0.015 * Math.exp(-((t % 0.8) * 7)); x.save(); x.globalAlpha = k; x.translate(505, 372); x.scale(s, s); giua(x);
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 34; x.shadowOffsetY = 10; x.fillStyle = '#0d1b3d'; x.beginPath(); x.roundRect(-430, -152, 860, 304, 44); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 10; x.strokeStyle = '#fff'; x.stroke();
  const dong = (chu_, y, co, mau) => { x.font = `900 ${co}px ${F}`; co *= Math.min(1, 790 / x.measureText(chu_).width); x.font = `900 ${co}px ${F}`; x.fillStyle = mau; x.fillText(chu_, 0, y); }; dong('4:20 SÁNG Ở CAO BẰNG', -100, 52, '#ffd3dc'); dong('ANH NAM NGHỈ VIỆC', -16, 86, '#fff'); dong('LÊN ĐÂY LÀM GÌ?', 86, 104, VANG); x.restore();
}
/** Tin nhắn nhỏ bật ra từ điện thoại Nam giơ lên, rung theo chuông. */
export function tinNho(x, u, ra) {
  if (u < 0 || ra <= 0) return; const s = bat(u), rg = (u % 0.9) < 0.45 ? 0.012 * sin(u * 70) : 0; x.save(); x.globalAlpha = kep(ra / 0.12); x.translate(300, 846); x.rotate(rg); x.scale(s, s); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 26; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(-224, -82, 448, 164, 34); x.fill(); x.beginPath(); x.moveTo(-176, 70); x.lineTo(-158, 122); x.lineTo(-108, 70); x.fill(); x.shadowColor = 'transparent';
  x.save(); x.translate(-172, -34); matSep(x, 34); x.restore(); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#64748b'; x.font = `800 38px ${F}`; x.fillText('Sếp', -124, -36); x.fillStyle = '#e11d48'; x.beginPath(); x.arc(182, -36, 24, 0, 7); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `900 32px ${F}`; x.fillText('8', 182, -34); x.fillStyle = '#1f2a44'; let co = 50; x.font = `900 ${co}px ${F}`; co *= Math.min(1, 404 / x.measureText('Sửa lại lần 8 nhé').width); x.font = `900 ${co}px ${F}`; x.fillText('Sửa lại lần 8 nhé', 0, 34); x.restore();
}
/** Mặt sếp trong ảnh đại diện, bán kính R. */
function matSep(x, R, noi = 0) {
  x.save(); x.beginPath(); x.arc(0, 0, R, 0, 7); x.fillStyle = '#c7d7ea'; x.fill(); x.clip(); x.scale(R / 100, R / 100);
  x.fillStyle = '#26324a'; x.beginPath(); x.ellipse(0, 112, 88, 56, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(-26, 60); x.lineTo(26, 60); x.lineTo(0, 100); x.fill(); x.fillStyle = '#c62828'; x.beginPath(); x.moveTo(-8, 66); x.lineTo(8, 66); x.lineTo(4, 100); x.lineTo(-4, 100); x.fill();
  x.fillStyle = '#eebd92'; x.beginPath(); x.ellipse(0, 4, 50, 60, 0, 0, 7); x.fill(); x.fillStyle = '#2a2422'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 47, -10, 11, 26, 0, 0, 7); x.fill(); } x.beginPath(); x.ellipse(0, -52, 30, 9, 0, 0, 7); x.fill();
  x.fillStyle = '#fff'; x.strokeStyle = '#1c2230'; x.lineWidth = 5; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 21, -4, 17, 14, 0, 0, 7); x.fill(); x.stroke(); x.fillStyle = '#1c2230'; x.beginPath(); x.arc(s * 21, -3, 5, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(s * 6, -24); x.lineTo(s * 36, -32); x.lineWidth = 7; x.stroke(); x.lineWidth = 5; }
  x.fillStyle = '#d99a72'; x.beginPath(); x.ellipse(0, 16, 9, 11, 0, 0, 7); x.fill(); x.fillStyle = '#5a1f1a'; x.beginPath(); x.ellipse(0, 41, 17, 3 + 11 * noi, 0, 0, 7); x.fill(); x.restore();
}
/** Cuộc gọi video của sếp. noi: độ há miệng; soan: giây từ lúc sếp soạn tin. */
export function goiSep(x, t, u, noi, soan = -1) {
  if (u < 0) return; const s = bat(u), rg = soan < 0 && noi <= 0 && u < 1.0 ? 0.02 * sin(t * 60) : 0; x.save(); x.translate(505, 372); x.rotate(rg); x.scale(s, s); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 36; x.fillStyle = '#111827'; x.beginPath(); x.roundRect(-400, -150, 800, 300, 46); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 7; x.strokeStyle = '#22c55e'; x.stroke();
  x.save(); x.translate(-255, 0); matSep(x, 108, noi); x.restore(); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.font = `900 84px ${F}`; x.fillText('SẾP', -112, -46); x.font = `700 48px ${F}`; x.fillStyle = '#a7f3d0';
  if (soan >= 0) x.fillText('đang soạn tin' + '.'.repeat(1 + (Math.floor(soan * 3) % 3)), -112, 46); else x.fillText(u < 1.0 ? 'đang gọi video…' : 'gọi video', -112, 46); x.restore();
}
/** Thẻ chữ nằm trên ván, trúng dùi thì vỡ tung. u0: giây từ lúc hiện; v: giây từ lúc trúng dùi (âm là chưa trúng). */
const TO = {};
const theChu = (s, mau) => { if (TO[s]) return TO[s]; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 600; c.height = 190; giua(x); x.fillStyle = mau; x.beginPath(); x.roundRect(8, 8, 584, 174, 34); x.fill(); x.lineWidth = 12; x.strokeStyle = '#fff'; x.stroke(); let co = 112; x.font = `900 ${co}px ${F}`; co *= Math.min(1, 520 / x.measureText(s).width); x.font = `900 ${co}px ${F}`; x.fillStyle = '#fff'; x.fillText(s, 300, 100); return (TO[s] = c); };
export function chuVo(x, s, mau, { cx, cy, u0, v }) {
  if (u0 < 0 || v > 0.9) return; const c = theChu(s, mau); x.save(); x.translate(cx, cy);
  if (v < 0) { const k = bat(u0); x.rotate(-0.03 + 0.02 * sin(u0 * 9)); x.scale(k, k); x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 24; x.drawImage(c, -300, -95); x.restore(); return; }
  const n = 8, m = 3, w = 600 / n, h = 190 / m; x.globalAlpha = kep((0.9 - v) / 0.35);
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * m + j, ox = (i + 0.5) * w - 300, oy = (j + 0.5) * h - 95, vx = ox * 2.6 + 500 * (bam(q, 1) - 0.5), vy = -900 * (0.35 + bam(q, 2)); x.save(); x.translate(ox + vx * v, oy + vy * v + 1700 * v * v); x.rotate((bam(q, 3) - 0.5) * 14 * v); x.beginPath(); const a = 0.62; x.moveTo(-w * a, -h * (0.35 + 0.3 * bam(q, 4))); x.lineTo(w * (0.3 + 0.35 * bam(q, 5)), -h * a); x.lineTo(w * a, h * (0.2 + 0.4 * bam(q, 6))); x.lineTo(-w * (0.2 + 0.4 * bam(q, 7)), h * a); x.clip(); x.drawImage(c, i * w, j * h, w, h, -w / 2, -h / 2, w, h); x.restore(); }
  if (v < 0.2) { x.globalAlpha = 1 - v / 0.2; x.strokeStyle = '#fff'; x.lineWidth = 12; x.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + 0.2, r0 = 150 + 900 * v, r1 = r0 + 110; x.beginPath(); x.moveTo(1.4 * r0 * Math.cos(a), 0.7 * r0 * sin(a)); x.lineTo(1.4 * r1 * Math.cos(a), 0.7 * r1 * sin(a)); x.stroke(); } } x.restore();
}
/** Quạt giấy bản xòe từ dưới lên che kín màn hình để chuyển cảnh. k: 0 gập, 1 kín. */
const NAN = 30; export function quatChe(x, k) {
  if (k <= 0.01) return; const R = 2420, r0 = 110, A = 1.5 * k, cy = 2070 + 2300 * (1 - kep(k / 0.12)) ** 2; x.save(); x.translate(540, cy);
  for (let i = 0; i < NAN; i++) { const a = -A + (2 * A * i) / NAN, b = -A + (2 * A * (i + 1)) / NAN + 0.002; x.fillStyle = i % 2 ? '#f7e9c6' : '#ead6a4'; x.beginPath(); x.arc(0, 0, R, a - PI / 2, b - PI / 2); x.arc(0, 0, r0, b - PI / 2, a - PI / 2, true); x.fill(); x.save(); x.rotate((a + b) / 2); for (let j = 0; j < 9; j++) { const q = i * 9 + j, y = -(r0 + 80 + 1700 * bam(q, 1)), v = (b - a) * -y * 0.36 * (bam(q, 2) - 0.5) * 2; x.strokeStyle = `rgba(150,112,58,${0.25 + 0.3 * bam(q, 3)})`; x.lineWidth = 3 + 3 * bam(q, 4); x.beginPath(); x.moveTo(v, y); x.quadraticCurveTo(v + 14 * sin(q), y - 26, v + 20 * (bam(q, 5) - 0.5), y - 60 - 50 * bam(q, 6)); x.stroke(); } x.restore(); }
  for (const [rr, w, m] of [[1560, 26, '#b8472f'], [1500, 8, '#b8472f']]) { x.strokeStyle = m; x.lineWidth = w; x.beginPath(); x.arc(0, 0, rr, -A - PI / 2, A - PI / 2); x.stroke(); } for (let i = 0; i <= NAN; i += 2) { x.save(); x.rotate(-A + (2 * A * i) / NAN); x.fillStyle = '#8a5a34'; x.fillRect(-7, -620, 14, 620); x.restore(); } x.restore();
}
/** Tên làng và nơi ở, hiện lúc qua cổng. */
export function tenLang(x, u, ra) {
  if (u < 0 || ra <= 0) return; const s = bat(u); x.save(); x.globalAlpha = kep(ra / 0.12); x.translate(505, 352); x.scale(s, s); giua(x); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 34; x.fillStyle = '#7c1d12'; x.beginPath(); x.roundRect(-430, -134, 860, 268, 40); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 9; x.strokeStyle = '#fdf0cf'; x.stroke();
  const dong = (c, y, co, m, dx = 0) => { x.font = `900 ${co}px ${F}`; co *= Math.min(1, 780 / x.measureText(c).width); x.font = `900 ${co}px ${F}`; x.fillStyle = m; x.fillText(c, dx, y); return x.measureText(c).width; }; dong('LÀNG GIẤY BẢN', -78, 66, '#fdf0cf'); dong('DÌA TRÊN', 6, 98, VANG); const w = dong('Quảng Uyên, Cao Bằng', 92, 48, '#fff', 24), a = 24 - w / 2 - 34; x.fillStyle = '#fff'; x.beginPath(); x.arc(a, 84, 15, 0, 7); x.fill(); x.beginPath(); x.moveTo(a - 13, 91); x.lineTo(a + 13, 91); x.lineTo(a, 114); x.fill(); x.fillStyle = '#7c1d12'; x.beginPath(); x.arc(a, 84, 6, 0, 7); x.fill(); x.restore();
}
/** Nhãn công đoạn: số thứ tự và việc; tay = true là việc khách tự tay làm. */
export function buoc(x, so, viec, u, ra, { phu = '', tay = false, dy = 0 } = {}) {
  if (u < 0 || ra <= 0) return; const s = bat(u); x.save(); x.globalAlpha = kep(ra / 0.1); x.font = `900 66px ${F}`; const w1 = x.measureText(viec).width; x.font = `800 46px ${F}`; const w2 = phu ? x.measureText(phu).width : 0, w = Math.max(w1, w2), h = phu ? 156 : 112, W = w + 176; x.translate(505, 312 + dy); x.scale(s, s); x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 28; x.fillStyle = tay ? VANG : '#0d1b3d'; x.beginPath(); x.roundRect(-W / 2, -h / 2, W, h, 36); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 8; x.strokeStyle = tay ? DEN : '#fff'; x.stroke();
  giua(x); x.fillStyle = tay ? DEN : VANG; x.beginPath(); x.arc(-W / 2 + 68, 0, 42, 0, 7); x.fill(); x.fillStyle = tay ? VANG : DEN; x.font = `900 56px ${F}`; x.fillText(so, -W / 2 + 68, 4); x.textAlign = 'left'; x.fillStyle = tay ? DEN : '#fff'; x.font = `900 66px ${F}`; x.fillText(viec, -W / 2 + 130, phu ? -30 : 4); if (phu) { x.fillStyle = tay ? '#5b3a00' : '#cfe3ff'; x.font = `800 46px ${F}`; x.fillText(phu, -W / 2 + 132, 40); } x.restore();
}
/** Dải chữ một dòng, dùng cho câu giới thiệu nghề. */
export function daiChu(x, dong, u, ra, y = 330) {
  if (u < 0 || ra <= 0) return; const s = bat(u); x.save(); x.globalAlpha = kep(ra / 0.12); x.translate(505, y); x.scale(s, s); giua(x); const h = 40 + dong.length * 84; x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30; x.fillStyle = '#0d1b3d'; x.beginPath(); x.roundRect(-430, -h / 2, 860, h, 38); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 9; x.strokeStyle = '#fff'; x.stroke(); dong.forEach(([c, m], i) => { let co = 70; x.font = `900 ${co}px ${F}`; co *= Math.min(1, 790 / x.measureText(c).width); x.font = `900 ${co}px ${F}`; x.fillStyle = m; x.fillText(c, 0, (i - (dong.length - 1) / 2) * 84 + 4); }); x.restore();
}
/** Thẻ tên nhỏ có mũi nhọn chỉ xuống vật ở (cx, cy). */
export function the(x, s, cx, cy, u, ra) { if (u < 0 || ra <= 0) return; const k = bat(u); x.save(); x.globalAlpha = kep(ra / 0.1); x.translate(cx, cy); x.scale(k, k); giua(x); x.font = `900 46px ${F}`; const w = x.measureText(s).width + 48; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.4)'; x.shadowBlur = 18; x.beginPath(); x.roundRect(-w / 2, -112, w, 78, 22); x.fill(); x.beginPath(); x.moveTo(-18, -38); x.lineTo(18, -38); x.lineTo(0, -6); x.fill(); x.shadowColor = 'transparent'; x.fillStyle = '#7c1d12'; x.fillText(s, 0, -70); x.restore(); }
/** Lời mời cuối phim, nằm ngay trên biển Sen's có số điện thoại: Sen's lo gì cho khách. */
export function moiNhan(x, u) {
  if (u < 0) return; const s = bat(u); x.save(); x.translate(505, 408); x.scale(s, s); giua(x); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 34; x.shadowOffsetY = 10; x.fillStyle = '#0d1b3d'; x.beginPath(); x.roundRect(-430, -112, 860, 224, 44); x.fill(); x.shadowColor = 'transparent'; x.lineWidth = 10; x.strokeStyle = '#fff'; x.stroke();
  const dong = (c, y, co, m) => { x.font = `900 ${co}px ${F}`; co *= Math.min(1, 790 / x.measureText(c).width); x.font = `900 ${co}px ${F}`; x.fillStyle = m; x.fillText(c, 0, y); }; dong('Sen’s Homestay tư vấn', -46, 66, '#ffd3dc'); dong('phòng, xe máy, đường đi', 44, 76, VANG); x.restore();
}
export function watermark(x, y = 868) { x.save(); x.globalAlpha = 0.42; giua(x); x.font = '800 36px ' + F; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 8; x.fillStyle = '#fff'; x.fillText("Sen's Homestay", 540, y); x.restore(); }
