/** Chữ trên hình, vẽ trên khung 1080x1920 theo kiểu thẻ của tập 1. Vùng an toàn: x 60..950, y 220..1520. */
const F = "'Be Vietnam Pro', sans-serif";
const kep = (x) => Math.max(0, Math.min(1, x));
const vao = (u) => 1 - (1 - kep(u / 0.2)) ** 4;

function dong(x, s, co, toiDa, dam = 800) { // tự co chữ cho vừa bề ngang
  let c = co;
  do { x.font = `${dam} ${c}px ${F}`; c -= 1; } while (x.measureText(s).width > toiDa && c > 20);
  return c + 1;
}
/** Vùng thẻ chữ của khung đang vẽ, để chữ ký tránh ra. */
export const khung = [];
const ghi = (x, l, t, w, h) => { const m = x.getTransform(), k = x.canvas.width / 1080, a = m.a / k, d = m.d / k, e = m.e / k, f = m.f / k; khung.push([l * a + e, t * d + f, (l + w) * a + e, (t + h) * d + f]); };
const hop = (x, l, t, w, h, r, nen, vien, day = 2) => {
  ghi(x, l, t, w, h);
  x.save();
  x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 36; x.shadowOffsetY = 14;
  x.fillStyle = nen; x.beginPath(); x.roundRect(l, t, w, h, r); x.fill();
  x.restore();
  if (vien) { x.strokeStyle = vien; x.lineWidth = day; x.beginPath(); x.roundRect(l, t, w, h, r); x.stroke(); }
};
const vach = (x, l, t, h, r, mau) => { x.save(); x.beginPath(); x.roundRect(l, t, 40, h, r); x.clip(); x.fillStyle = mau; x.fillRect(l, t, 12, h); x.restore(); };

/** Thẻ: kieu 'sai' | 'dung' | 'thuong'. cac: [[chữ, cỡ, màu?], ...] */
export function the(x, { kieu, cac, y = 250, u = 1, ra = 9 }) {
  const a = Math.min(vao(u), kep(ra / 0.12));
  if (a <= 0) return;
  x.save();
  x.globalAlpha = a; x.translate(0, (1 - a) * 18);
  x.textBaseline = 'alphabetic'; x.textAlign = 'left';
  const L = 60, W = 890, icon = kieu === 'thuong' ? 0 : 118, pad = 32;
  const lines = cac.map(([s, co, mau]) => ({ s, mau: mau ?? '#fff', co: dong(x, s, co, W - icon - pad * 2 - 8) }));
  const h = lines.reduce((n, l) => n + l.co * 1.2, 0) + 44;
  const rong = Math.min(W, Math.max(...lines.map((l) => { x.font = `800 ${l.co}px ${F}`; return x.measureText(l.s).width; })) + icon + pad * 2 + 8);
  const mau = { sai: '#dc2626', dung: '#10b981', thuong: '#f59e0b' }[kieu];
  hop(x, L, y, rong, h, 26, 'rgba(9,13,22,.95)', kieu === 'sai' ? 'rgba(252,165,165,.48)' : 'rgba(255,255,255,.16)');
  vach(x, L, y, h, 26, mau);
  if (icon) {
    const s = 88, ix = L + 30, iy = y + h / 2 - s / 2;
    x.fillStyle = kieu === 'sai' ? '#dc2626' : '#047857'; x.beginPath(); x.roundRect(ix, iy, s, s, 21); x.fill();
    x.strokeStyle = kieu === 'sai' ? '#fecaca' : '#6ee7b7'; x.lineWidth = 4; x.stroke();
    x.strokeStyle = '#fff'; x.lineWidth = 14; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
    if (kieu === 'sai') { x.moveTo(ix + 25, iy + 25); x.lineTo(ix + 63, iy + 63); x.moveTo(ix + 63, iy + 25); x.lineTo(ix + 25, iy + 63); }
    else { x.moveTo(ix + 21, iy + 46); x.lineTo(ix + 38, iy + 63); x.lineTo(ix + 68, iy + 28); }
    x.stroke();
  }
  let ty = y + 22;
  for (const l of lines) { x.font = `800 ${l.co}px ${F}`; x.fillStyle = l.mau; x.fillText(l.s, L + icon + pad + 8, ty + l.co * 0.94); ty += l.co * 1.2; }
  x.restore();
  return y + h;
}

export function dongHo(x, { phut, y = 250, u = 1, ra = 9, nhay = 0 }) {
  const a = Math.min(vao(u), kep(ra / 0.12));
  if (a <= 0) return;
  x.save(); x.globalAlpha = a;
  const so = String(Math.floor(phut + 1e-6)).padStart(2, '0');
  x.font = `800 128px ${F}`; const wSo = x.measureText('00').width, rSo = x.measureText(so).width; x.font = `800 62px ${F}`;
  const xp = 184 + wSo + 22, L = 60, w = xp + x.measureText('PHÚT').width + 34, h = 172, k = 1 + nhay * 0.07;
  x.translate(L, y); x.scale(k, k);
  hop(x, 0, 0, w, h, 26, 'rgba(9,13,22,.95)', 'rgba(253,230,138,.4)');
  vach(x, 0, 0, h, 26, '#f59e0b');
  const cx = 100, cy = h / 2, an = (Math.min(59, phut) / 60) * Math.PI * 2;
  x.fillStyle = '#14120b'; x.strokeStyle = '#fbbf24'; x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, 56, 0, 7); x.fill(); x.stroke();
  x.fillStyle = 'rgba(245,158,11,.45)'; x.beginPath(); x.moveTo(cx, cy); x.arc(cx, cy, 40, -Math.PI / 2, -Math.PI / 2 + an); x.fill();
  x.strokeStyle = '#fde68a'; x.lineWidth = 5; x.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const b = (i / 12) * Math.PI * 2; x.beginPath(); x.moveTo(cx + Math.sin(b) * 43, cy - Math.cos(b) * 43); x.lineTo(cx + Math.sin(b) * 48, cy - Math.cos(b) * 48); x.stroke(); }
  x.strokeStyle = '#fff'; x.lineWidth = 8; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.sin(an) * 38, cy - Math.cos(an) * 38); x.stroke();
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.font = `800 128px ${F}`; x.fillText(so, 184 + wSo - rSo, 132);
  x.fillStyle = '#fde047'; x.font = `800 62px ${F}`; x.fillText('PHÚT', xp, 132);
  x.restore();
}

/** Chữ mở đầu cỡ lớn: dòng 1 trắng viền đen, dòng 2 chữ đen trên băng vàng. Hiện đủ từ khung đầu; mỗi dòng nảy lên khi giọng đọc tới (u = 0). */
export function hook(x, [[a, ua], [b, ub]], { rung = 0 } = {}) {
  const nay = (u) => 1 + (u >= 0 ? 0.13 * Math.exp(-u * 8) * Math.cos(u * 16) : 0);
  x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.translate(505 + rung, 0);
  if (a) { const co = dong(x, a, 130, 880, 900); x.save(); x.translate(0, 1352); x.scale(1 + (nay(ua) - 1) * 0.5, 1 + (nay(ua) - 1) * 0.5); ghi(x, -445, -co * 0.65, 890, co * 1.3); x.lineWidth = 30; x.strokeStyle = '#0b0f17'; x.strokeText(a, 0, 0); x.fillStyle = '#fff'; x.fillText(a, 0, 0); x.restore(); }
  const co = dong(x, b, a ? 110 : 130, 826, 900), w = x.measureText(b).width + 64, h = co * 1.5;
  x.translate(0, a ? 1502 : 300); x.rotate(-0.025); x.scale(1 + (nay(ub) - 1) * (a ? 0.7 : 0.9), 1 + (nay(ub) - 1) * (a ? 0.7 : 0.9)); hop(x, -w / 2, -h / 2, w, h, 20, '#fde047', '#0b0f17', 9); x.fillStyle = '#0b0f17'; x.fillText(b, 0, co * 0.05);
  x.restore();
}

/** Bong bóng thoại; duoi: chỗ đuôi chỉ vào (toạ độ khung), u: tuổi. */
export function bong(x, s, { cx, cy, co = 96, duoi, u = 1, ra = 9 }) {
  const n = kep(u / 0.16), k = Math.min(n * (1 + 0.22 * Math.sin(n * Math.PI)), kep(ra / 0.08));
  if (k <= 0) return;
  x.save(); x.font = `800 ${co}px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle';
  const w = x.measureText(s).width + co * 0.9, h = co * 1.55, dx = duoi[0] - cx, dy = duoi[1] - cy, g = Math.max(-w * 0.3, Math.min(w * 0.3, dx * 0.6));
  x.translate(cx, cy); x.scale(k, k); x.lineJoin = 'round';
  const ve = () => { x.beginPath(); x.roundRect(-w / 2, -h / 2, w, h, h * 0.46); x.moveTo(g + co * 0.28, h * 0.4); x.lineTo(dx, dy); x.lineTo(g - co * 0.28, h * 0.4); x.closePath(); };
  ghi(x, -w / 2, -h / 2, w, h);
  ve(); x.lineWidth = 16; x.strokeStyle = '#0d1420'; x.stroke(); ve(); x.fillStyle = '#fff'; x.fill('nonzero');
  x.fillStyle = '#0d1420'; x.fillText(s, 0, co * 0.05);
  x.restore();
}

/** Chữ lớn giữa trời, không hộp. */
export function tua(x, s, { y = 330, co = 104, u = 1, ra = 9, mau = '#fff' }) {
  const a = Math.min(kep(u / 0.6), kep(ra / 0.25));
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.textAlign = 'center';
  dong(x, s, co, 880);
  x.shadowColor = 'rgba(8,30,46,.75)'; x.shadowBlur = 30; x.shadowOffsetY = 6;
  ghi(x, 505 - x.measureText(s).width / 2, y - co, x.measureText(s).width, co * 1.3);
  x.lineWidth = 12; x.strokeStyle = 'rgba(12,38,56,.55)'; x.lineJoin = 'round'; x.strokeText(s, 505, y);
  x.fillStyle = mau; x.fillText(s, 505, y);
  x.restore();
}

/** Hiệu ứng TUA LẠI của tập 1: sọc ngang, hai vạch trắng chạy, viên chữ xanh. */
export function tuaLai(x, p) {
  const a = 0.96 * (p < 0.12 ? p / 0.12 : p > 0.88 ? (1 - p) / 0.12 : 1);
  ghi(x, 262, 890, 556, 126);
  x.save(); x.globalAlpha = a;
  for (let y = 0; y < 1920; y += 9) { x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(0, y, 1080, 3); x.fillStyle = 'rgba(0,0,0,.24)'; x.fillRect(0, y + 3, 1080, 6); }
  const g = x.createLinearGradient(0, 0, 0, 1920);
  g.addColorStop(0, 'rgba(14,165,233,.24)'); g.addColorStop(0.5, 'rgba(15,23,42,.36)'); g.addColorStop(1, 'rgba(239,68,68,.24)');
  x.fillStyle = g; x.fillRect(0, 0, 1080, 1920);
  x.fillStyle = 'rgba(255,255,255,.48)'; x.fillRect(0, 360 + p * 540, 1080, 18); x.fillRect(0, 1280 - p * 480, 1080, 18);
  x.shadowColor = 'rgba(56,189,248,.55)'; x.shadowBlur = 42; x.fillStyle = 'rgba(9,13,22,.94)'; x.beginPath(); x.roundRect(262, 890, 556, 126, 20); x.fill();
  x.shadowBlur = 0; x.strokeStyle = '#38bdf8'; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#fff';
  for (const d of [0, 34]) { x.beginPath(); x.moveTo(306 + d, 953); x.lineTo(340 + d, 929); x.lineTo(340 + d, 977); x.fill(); }
  x.font = `800 62px ${F}`; x.textAlign = 'left'; x.letterSpacing = '5px'; x.fillText('TUA LẠI', 412, 975);
  x.restore();
}

/** Thẻ kết của tập 1. */
export function theKet(x, u, ra = 9) {
  const a = Math.min(vao(u), kep(ra / 0.12));
  if (a <= 0) return;
  x.save(); x.globalAlpha = a; x.translate(0, (1 - a) * 18);
  const L = 100, W = 810, C = L + W / 2;
  hop(x, L, 262, W, 176, 24, 'rgba(9,13,22,.92)', 'rgba(253,230,138,.48)');
  x.font = `800 64px ${F}`;
  const a1 = 'ĐI VUI, ', a2 = 'VỀ AN TOÀN', w1 = x.measureText(a1).width, w2 = x.measureText(a2).width;
  x.textAlign = 'left'; x.fillStyle = '#fff'; x.fillText(a1, C - (w1 + w2) / 2, 344); x.fillStyle = '#fde047'; x.fillText(a2, C - (w1 + w2) / 2 + w1, 344);
  x.textAlign = 'center'; x.font = `800 46px ${F}`; x.fillStyle = '#fde68a'; x.fillText("Sen's Homestay", C, 410);
  const g = x.createLinearGradient(L, 452, L + W, 560); g.addColorStop(0, '#047857'); g.addColorStop(1, '#0369a1');
  hop(x, L, 454, W, 104, 20, g, '#fde047', 4);
  x.font = `800 54px ${F}`; x.fillStyle = '#fff'; x.fillText('Zalo / Gọi: 082 294 6888', C, 525);
  x.restore();
}

/** Chữ chống lấy cắp: trắng, trong mờ 35%, viền tối mảnh. (cx, cy) là tâm chữ. */
export const CHU_KY = { chu: "Sen's Homestay Cao Bằng", co: 24, rong: 350, cao: 38 };
let anhKy = null;
export function chuKy(x, cx, cy) {
  const k = x.canvas.width / 1080, { chu, co, rong, cao } = CHU_KY;
  if (!anhKy) { // vẽ đặc một lần rồi phủ mờ cả chữ lẫn viền
    anhKy = document.createElement('canvas'); anhKy.width = Math.ceil(rong * k); anhKy.height = Math.ceil(cao * k);
    const q = anhKy.getContext('2d'); q.scale(k, k); q.font = `800 ${co}px ${F}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
    if (q.measureText(chu).width > rong - 12) throw new Error('chữ ký rộng quá khung');
    q.lineWidth = 3; q.strokeStyle = '#0b1218'; q.strokeText(chu, rong / 2, cao / 2 + 1); q.fillStyle = '#fff'; q.fillText(chu, rong / 2, cao / 2 + 1);
  }
  x.save(); x.globalAlpha = 0.35; x.drawImage(anhKy, cx - rong / 2, cy - cao / 2, rong, cao); x.restore();
}
