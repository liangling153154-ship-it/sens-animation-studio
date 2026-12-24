/**
 * Nét mặt người (từ tap-3-mat-than/src/mat-nam.mjs, thêm nét chua, chát, đắng, nói): vẽ bằng nét cọ lên mặt trước của đầu, không gắn cục nổi.
 * Đơn vị là mét trên mặt (X sang phải người xem, Y lên), gốc ở tâm đầu; vùng vẽ rộng 0,25 m.
 */
import { PI, sin, cos, kep, lerp } from '/tap-3-mat-than/src/khoi.mjs';
export const VUNG = { x: 0.125, y0: -0.15, y1: 0.1 }; // nửa rộng, đáy, đỉnh
const PX = 1024;

/** may: [dời lên, xếch: dương là đầu trong nhướng lên]; mo: độ mở mắt; duoi: mí dưới nâng; con: cỡ tròng. */
export const BIEU_CAM = {
  happy: { mat: 'mo', mo: 0.92, duoi: 0.14, con: 1, may: [0.004, 0.08], mieng: 'cuoi', ha: 0.85, hong: 1 },
  smiling: { mat: 'mo', mo: 0.86, duoi: 0.18, con: 1, may: [0.004, 0.06], mieng: 'mim', hong: 1.1 },
  cuoiTit: { mat: 'tit', may: [0.009, 0.1], mieng: 'cuoi', ha: 1.15, hong: 1.3 },
  relieved: { mat: 'nham', may: [0.004, 0.16], mieng: 'mim', hong: 1 },
  focused: { mat: 'mo', mo: 0.74, duoi: 0.1, con: 1, may: [-0.0065, -0.2], mieng: 'thang', hong: 0.6 },
  wince: { mat: 'mo', mo: 0.76, duoi: 0.22, con: 0.92, may: [0.001, 0.32], mieng: 'nhan', hong: 0.8, moHoi: 1 },
  squinting: { mat: 'nhiu', may: [-0.007, -0.3], mieng: 'nhan', hong: 0.8 },
  sheepish: { mat: 'mo', mo: 0.88, duoi: 0.1, con: 0.94, nhinX: 0.0055, may: [0.006, 0.36], mieng: 'meo', hong: 1.5, moHoi: 1 },
  surprised: { mat: 'mo', mo: 1.2, duoi: 0, con: 0.7, may: [0.017, 0.14], mieng: 'o', ha: 1, hong: 0.9 },
  panicked: { mat: 'mo', mo: 1.24, duoi: 0, con: 0.56, may: [0.016, 0.42], mieng: 'het', ha: 1, hong: 0.7, moHoi: 1 },
};
/** Bản ngố. mi: [mí trên, mí dưới] (độ, so với đường ngang giữa mắt); to: cỡ mắt; nhin: hướng nhìn (m, + là sang trái của Nam). */
export const BIEU_NGO = {
  happy: { mi: [46, -64], con: 0.92, may: [0.008, 0.14], mieng: 'tho', ha: 0.9, hong: 1.1 },
  smiling: { mi: [31, -56], con: 0.92, may: [0.004, 0.1], mieng: 'nhech', hong: 1.1 },
  cuoiTit: { mi: [20, 14], con: 1, may: [0.008, 0.14], mieng: 'tho', ha: 1.25, hong: 1.4 },
  relieved: { mi: [-22, -28], con: 1, may: [0.004, 0.2], mieng: 'nhech', hong: 1.1 },
  focused: { mi: [15, -40], con: 0.9, may: [-0.001, -0.16], mieng: 'mong', hong: 0.7 },
  wince: { mi: [30, -24], con: 0.8, may: [0.004, 0.42], mieng: 'nhan', hong: 0.9, moHoi: 1 },
  squinting: { mi: [9, -8], con: 0.9, may: [-0.002, -0.24], mieng: 'mong', hong: 0.8 },
  sheepish: { mi: [30, -46], con: 0.9, nhin: -0.011, may: [0.006, 0.42], mieng: 'meo', hong: 1.6, moHoi: 1 },
  surprised: { mi: [82, -82], to: 1.14, con: 0.7, may: [0.016, 0.12], mieng: 'o', ha: 1.05, hong: 1 },
  toe: { mi: [44, -50], con: 0.92, may: [0.013, 0.16], mieng: 'toe', ha: 1.15, hong: 1.4 },
  chua: { mi: [5, 1], con: 0.9, may: [-0.007, -0.5], mieng: 'chum', hong: 1.3, moHoi: 1, nhanMat: 1 },
  chat: { mi: [40, -34], con: 0.55, may: [0.008, 0.52], mieng: 'luoi', ha: 1, hong: 0.6, moHoi: 1 },
  dang: { mi: [10, -12], con: 0.8, may: [0.002, 0.6], mieng: 'mep', hong: 0, moHoi: 1, nhanMat: 1 },
  tinhBo: { mi: [15, -44], con: 0.95, may: [0.001, 0.04], mieng: 'mong', hong: 0.9 },
  liec: { mi: [22, -44], con: 0.95, nhin: 0.016, may: [0.006, 0.12], mieng: 'mong', hong: 1.3 },
  ngan: { mi: [84, -80], to: 1.1, con: 0.62, may: [0.018, 0.1], mieng: 'mong', hong: 0.9 },
  sung: { mi: [80, -76], to: 1.18, con: 1.12, may: [0.02, 0.2], mieng: 'toe', ha: 1.3, hong: 1.5 },
  buon: { mi: [30, -48], con: 0.95, may: [0.004, 0.56], mieng: 'mep', hong: 0.6 },
  panicked: { mi: [84, -84], to: 1.2, con: 0.5, may: [0.017, 0.45], mieng: 'het', ha: 1.15, hong: 0.8, moHoi: 1 },
};
const MAU = { vien: '#2a1713', trang: '#fcfaf4', toi: '#64191f', luoi: '#dd6b6e', rang: '#fffdf7', may: '#1c1413' };

export function taoMat(THREE, da, K = {}) {
  const ngo = true;
  const V = ngo ? { x: VUNG.x, y0: -0.18, y1: 0.07 } : VUNG, BANG = ngo ? BIEU_NGO : BIEU_CAM;
  const cv = document.createElement('canvas');
  cv.width = cv.height = PX;
  const c = cv.getContext('2d'), S = PX / (VUNG.x * 2), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const o = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
  const bau = (rx, ry, x = 0, y = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, PI * 2); };
  const net = (w, mau, ...p) => { // nét cong qua các điểm, đầu tròn
    c.lineWidth = w; c.strokeStyle = mau; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...p[0]);
    for (let i = 1; i < p.length - 1; i++) { const q = i === p.length - 2 ? p[i + 1] : [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; c.quadraticCurveTo(...p[i], ...q); }
    if (p.length === 2) c.lineTo(...p[1]);
    c.stroke();
  };

  function mat(X, Y, s, b, st) {
    o(X, Y, () => {
      if (b.mat === 'tit' || (b.mat === 'mo' && st.chop > 0.75)) { // mắt cười híp hoặc đang chớp
        const h = b.mat === 'tit' ? 0.013 : -0.006;
        net(0.0066, MAU.vien, [-0.021, -0.006], [0, h * 2 - 0.006], [0.021, -0.006]);
        return;
      }
      if (b.mat === 'nham') return net(0.006, MAU.vien, [-0.02, 0.002], [0, -0.016], [0.02, 0.002]);
      if (b.mat === 'nhiu') { c.scale(s, 1); return net(0.0066, MAU.vien, [0.019, 0.013], [-0.019, 0.0], [-0.019, 0.0], [0.019, -0.012]); }
      const mo = b.mo * (1 - st.chop), rx = 0.0218, tren = 0.0262 * mo, duoi = 0.0245 * lerp(1, mo, 0.5) * (1 - b.duoi);
      const vien = () => { c.beginPath(); c.ellipse(0, 0, rx, tren, 0, 0, PI); c.ellipse(0, 0, rx, duoi, 0, PI, PI * 2); c.closePath(); };
      vien(); c.fillStyle = MAU.trang; c.fill();
      c.save(); vien(); c.clip();
      const r = 0.0184 * b.con, ix = kep((b.nhinX ?? 0) + st.nhinX, -0.009, 0.009) - s * 0.0012, iy = kep(st.nhinY, -0.009, 0.009) + 0.0004;
      const g = c.createLinearGradient(0, iy + r, 0, iy - r);
      g.addColorStop(0, '#1b0d08'); g.addColorStop(0.55, '#3d2114'); g.addColorStop(1, '#8a5530');
      bau(r, r * 1.08, ix, iy); c.fillStyle = g; c.fill();
      bau(r, r * 1.08, ix, iy); c.lineWidth = 0.0016; c.strokeStyle = '#180b07'; c.stroke();
      bau(r * 0.5, r * 0.55, ix, iy + 0.0006); c.fillStyle = '#0d0604'; c.fill();
      bau(r * 0.31, r * 0.34, ix - r * 0.36, iy + r * 0.44); c.fillStyle = '#fff'; c.fill();
      bau(r * 0.15, r * 0.15, ix + r * 0.38, iy - r * 0.42); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill();
      c.beginPath(); c.ellipse(0, tren * 0.98, rx * 1.2, 0.0085, 0, 0, PI * 2); c.fillStyle = 'rgba(52,30,30,.26)'; c.fill(); // bóng mí trên
      c.restore();
      c.beginPath(); c.ellipse(0, 0, rx + 0.0026, tren + 0.0036, 0, 0.02 * PI, 0.98 * PI); c.ellipse(0, 0, rx - 0.0002, tren - 0.0022, 0, 0.98 * PI, 0.02 * PI, true); c.closePath(); c.fillStyle = MAU.vien; c.fill();
      c.lineWidth = 0.0014; c.strokeStyle = 'rgba(96,52,38,.55)'; c.beginPath(); c.ellipse(0, 0, rx, duoi, 0, 1.12 * PI, 1.88 * PI); c.stroke();
    });
  }
  function may(X, Y, s, [dy, xech]) {
    o(X, Y + dy, () => {
      c.scale(s, 1); c.rotate(-xech);
      c.beginPath(); c.moveTo(-0.0225, -0.0062); c.quadraticCurveTo(-0.0252, 0.0026, -0.0198, 0.0052); c.quadraticCurveTo(0.004, 0.0132, 0.0278, 0.0002); c.quadraticCurveTo(0.004, 0.0016, -0.0225, -0.0062); c.closePath();
      c.fillStyle = MAU.may; c.fill();
    });
  }
  const MIENG = {
    noi(ha) { // đang nói: ha theo độ to của giọng
      if (ha < 0.1) return net(0.0048, '#7a342c', [-0.022, 0.001], [0, -0.0015], [0.022, 0.001]);
      const w = 0.0195 + 0.008 * kep(ha), h = 0.008 + 0.03 * ha, d = () => { c.beginPath(); c.moveTo(-w, 0.004); c.quadraticCurveTo(0, 0.0125, w, 0.004); c.bezierCurveTo(w * 1.05, -h * 0.75, w * 0.5, -h, 0, -h); c.bezierCurveTo(-w * 0.5, -h, -w * 1.05, -h * 0.75, -w, 0.004); c.closePath(); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip(); bau(w * 0.66, h * 0.42, 0, -h * 1.02); c.fillStyle = MAU.luoi; c.fill(); c.fillStyle = MAU.rang; c.fillRect(-w * 0.78, 0.0005, w * 1.56, 0.012); c.restore();
      d(); c.lineWidth = 0.0028; c.lineJoin = 'round'; c.strokeStyle = MAU.vien; c.stroke();
    },
    toe(ha) { // cười toe hết cỡ, sứt một răng
      const w = 0.047, h = 0.03 * ha, d = () => { c.beginPath(); c.moveTo(-w, 0.014); c.quadraticCurveTo(0, -0.0065, w, 0.014); c.bezierCurveTo(w * 0.92, -h * 0.75, w * 0.45, -h * 1.12, 0, -h * 1.12); c.bezierCurveTo(-w * 0.45, -h * 1.12, -w * 0.92, -h * 0.75, -w, 0.014); c.closePath(); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip(); bau(w * 0.55, h * 0.45, 0, -h * 1.12); c.fillStyle = MAU.luoi; c.fill();
      c.beginPath(); c.moveTo(-w, 0.03); c.lineTo(w, 0.03); c.lineTo(w, 0.003); c.quadraticCurveTo(0, -0.0205, -w, 0.003); c.closePath(); c.fillStyle = MAU.rang; c.fill();
      for (let i = -3; i <= 3; i++) net(0.0011, 'rgba(90,50,46,.5)', [i * 0.0118 + 0.0059, 0.016], [i * 0.0118 + 0.0059, -0.016]);
      if (K.sut) { c.fillStyle = MAU.toi; c.fillRect(0.0065, -0.02, 0.0106, 0.022); }
      c.restore(); d(); c.lineWidth = 0.0027; c.lineJoin = 'round'; c.strokeStyle = MAU.vien; c.stroke();
    },
    chum() { // môi chúm nhăn tít vì chua
      for (let i = 0; i < 9; i++) { const a = (i / 9) * PI * 2; net(0.0022, '#8e4038', [cos(a) * 0.006, sin(a) * 0.005], [cos(a) * 0.0165, sin(a) * 0.013]); }
      bau(0.0075, 0.0055); c.fillStyle = MAU.toi; c.fill(); c.lineWidth = 0.0024; c.strokeStyle = MAU.vien; c.stroke();
    },
    luoi(ha) { // thè lưỡi dài
      const w = 0.029, d = () => { c.beginPath(); c.moveTo(-w, 0.002); c.quadraticCurveTo(0, 0.02, w, 0.002); c.quadraticCurveTo(w * 0.9, -0.017, 0, -0.018); c.quadraticCurveTo(-w * 0.9, -0.017, -w, 0.002); c.closePath(); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip(); c.fillStyle = MAU.rang; c.fillRect(-w, 0.004, w * 2, 0.02); c.restore(); d(); c.lineWidth = 0.0028; c.strokeStyle = MAU.vien; c.stroke();
      const l = 0.045 * kep(ha, 0.2, 1.15); c.beginPath(); c.moveTo(-0.0165, -0.004); c.bezierCurveTo(-0.019, -l * 0.7, -0.013, -l, 0, -l); c.bezierCurveTo(0.013, -l, 0.019, -l * 0.7, 0.0165, -0.004); c.closePath(); c.fillStyle = '#e4787c'; c.fill(); c.lineWidth = 0.0024; c.strokeStyle = '#9c3b42'; c.stroke(); net(0.0018, '#b9525a', [0, -0.008], [0, -l * 0.72]);
    },
    mep() { // miệng mếu lượn sóng
      net(0.0052, '#6b2a26', [-0.031, -0.014], [-0.021, 0.0015], [-0.0105, -0.007], [0, 0.0035], [0.0105, -0.007], [0.021, 0.0015], [0.031, -0.014]);
    },
    mong() { net(0.0046, '#7a342c', [-0.021, -0.0005], [0, 0.0012], [0.021, -0.0005]); },
    nhech() { net(0.0048, '#7a342c', [-0.026, 0.0005], [0.004, -0.0095], [0.028, 0.0095]); net(0.0026, 'rgba(150,78,60,.55)', [0.0285, 0.0145], [0.0325, 0.0095], [0.031, 0.004]); },
    tho(ha) { // cười hở hai răng thỏ
      const w = 0.032, h = 0.024 * ha, d = () => { c.beginPath(); c.moveTo(-w, 0.007); c.quadraticCurveTo(0, -0.005, w, 0.007); c.bezierCurveTo(w * 0.8, -h * 0.9, w * 0.4, -h * 1.1, 0, -h * 1.1); c.bezierCurveTo(-w * 0.4, -h * 1.1, -w * 0.8, -h * 0.9, -w, 0.007); c.closePath(); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip(); bau(w * 0.55, h * 0.4, 0, -h * 1.12); c.fillStyle = MAU.luoi; c.fill(); c.restore();
      d(); c.lineWidth = 0.0026; c.lineJoin = 'round'; c.strokeStyle = MAU.vien; c.stroke();
      for (const k of [-1, 1]) { c.beginPath(); c.roundRect(k < 0 ? -0.0112 : 0.0006, -0.0158, 0.0106, 0.0165, 0.0026); c.fillStyle = MAU.rang; c.fill(); c.lineWidth = 0.0011; c.strokeStyle = 'rgba(90,50,46,.7)'; c.stroke(); }
    },
    cuoi(ha) {
      const w = 0.0285 + 0.002 * ha, h = 0.026 * ha, d = () => { c.beginPath(); c.moveTo(-w, 0.004); c.quadraticCurveTo(0, -0.0035, w, 0.004); c.bezierCurveTo(w * 0.86, -h * 0.92, w * 0.42, -h * 1.12, 0, -h * 1.12); c.bezierCurveTo(-w * 0.42, -h * 1.12, -w * 0.86, -h * 0.92, -w, 0.004); c.closePath(); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip();
      bau(w * 0.62, h * 0.52, 0, -h * 1.12); c.fillStyle = MAU.luoi; c.fill();
      c.beginPath(); c.moveTo(-w, 0.012); c.lineTo(w, 0.012); c.lineTo(w, -0.0034); c.quadraticCurveTo(0, -0.0112, -w, -0.0034); c.closePath(); c.fillStyle = MAU.rang; c.fill();
      c.restore(); d(); c.lineWidth = 0.0024; c.lineJoin = 'round'; c.strokeStyle = MAU.vien; c.stroke();
    },
    mim() {
      net(0.0048, '#6b2a26', [-0.0235, 0.004], [-0.002, -0.0145], [0.0265, 0.0072]);
      net(0.0022, 'rgba(150,78,60,.38)', [-0.006, -0.0125], [0, -0.0145], [0.006, -0.0122]);
    },
    thang() { net(0.0044, '#6b2a26', [-0.0175, -0.001], [0, 0.0022], [0.0175, -0.001]); net(0.0022, 'rgba(150,78,60,.5)', [-0.006, -0.0092], [0, -0.0106], [0.006, -0.0092]); },
    meo() { net(0.0044, '#6b2a26', [-0.021, -0.0035], [-0.0125, 0.0055], [-0.0035, -0.0045], [0.0065, 0.0045], [0.0145, -0.002], [0.0235, 0.0055]); },
    nhan() {
      const d = () => { c.beginPath(); c.moveTo(-0.0245, -0.0085); c.quadraticCurveTo(-0.0225, 0.0075, -0.008, 0.0088); c.quadraticCurveTo(0, 0.0074, 0.008, 0.0088); c.quadraticCurveTo(0.0225, 0.0075, 0.0245, -0.0085); c.quadraticCurveTo(0, -0.0042, -0.0245, -0.0085); c.closePath(); };
      d(); c.fillStyle = MAU.rang; c.fill(); c.save(); d(); c.clip();
      for (let i = -3; i <= 3; i++) net(0.0012, 'rgba(90,50,46,.55)', [i * 0.0066, 0.012], [i * 0.007, -0.012]);
      net(0.0016, 'rgba(90,40,40,.8)', [-0.026, -0.0015], [0, 0.0034], [0.026, -0.0015]); c.restore();
      d(); c.lineWidth = 0.0032; c.lineJoin = 'round'; c.strokeStyle = MAU.vien; c.stroke();
    },
    o(ha) {
      const rx = 0.0152 + 0.0022 * ha, ry = 0.0205 * ha, d = () => { c.beginPath(); c.ellipse(0, -ry * 0.42, rx, ry, 0, 0, PI * 2); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip(); bau(rx * 0.82, ry * 0.5, 0, -ry * 1.34); c.fillStyle = MAU.luoi; c.fill(); bau(rx * 0.8, ry * 0.2, 0, ry * 0.56); c.fillStyle = MAU.rang; c.fill(); c.restore();
      d(); c.lineWidth = 0.003; c.strokeStyle = MAU.vien; c.stroke();
    },
    het(ha) {
      const w = 0.0265, h = 0.034 * ha, d = () => { c.beginPath(); c.moveTo(-w * 0.8, 0.0085); c.quadraticCurveTo(0, 0.014, w * 0.8, 0.0085); c.bezierCurveTo(w * 1.22, 0.002, w * 1.12, -h * 0.92, w * 0.7, -h * 0.98); c.quadraticCurveTo(0, -h * 0.82, -w * 0.7, -h * 0.98); c.bezierCurveTo(-w * 1.12, -h * 0.92, -w * 1.22, 0.002, -w * 0.8, 0.0085); c.closePath(); };
      d(); c.fillStyle = MAU.toi; c.fill(); c.save(); d(); c.clip(); bau(w * 0.72, h * 0.42, 0, -h * 0.92); c.fillStyle = MAU.luoi; c.fill(); c.fillStyle = MAU.rang; c.fillRect(-w * 1.3, 0.0022, w * 2.6, 0.02); c.restore();
      d(); c.lineWidth = 0.0032; c.lineJoin = 'round'; c.strokeStyle = MAU.vien; c.stroke();
    },
  };

  let cu = '';
  /** Vẽ lại khi có gì đổi. */
  function ve({ expression = 'happy', mieng = null, nhinX = 0, nhinY = 0, chop = 0, ha = 1, lem = false } = {}) {
    const b = BANG[expression] ?? BANG.happy, st = { nhinX: Math.round(nhinX * 4000) / 4000, nhinY: Math.round(nhinY * 4000) / 4000, chop: Math.round(chop * 8) / 8 };
    const khoa = JSON.stringify([expression, mieng, Math.round(ha * 24), lem]);
    if (khoa === cu) return;
    cu = khoa;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = da; c.fillRect(0, 0, PX, PX);
    c.setTransform(S, 0, 0, -S, PX / 2, V.y1 * S);
    for (const s of [-1, 1]) { // má hồng
      o(s * 0.07, -0.053, () => {
        c.scale(1, 0.72);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 0.034), a = 0.23 * b.hong * (K.hong ?? 1);
        for (const [k, v] of [[0, 1], [0.35, 0.8], [0.7, 0.27], [1, 0]]) g.addColorStop(k, `rgba(232,92,70,${a * v})`);
        c.fillStyle = g; c.fillRect(-0.034, -0.034, 0.068, 0.068);
      });
    }
    if (b.nhanMat) for (const s of [-1, 1]) for (const [y0, y1] of [[0.004, 0.018], [-0.012, -0.013], [-0.028, -0.042]]) net(0.0026, 'rgba(110,55,38,.6)', [s * 0.086, y0], [s * 0.106, y1]);
    if (K.nhan) { // nếp nhăn tuổi già
      const g = 'rgba(128,74,52,.5)';
      for (const s of [-1, 1]) { net(0.0022, g, [s * 0.026, -0.072], [s * 0.041, -0.088], [s * 0.044, -0.112]); net(0.0019, g, [s * 0.022, -0.05], [s * 0.04, -0.0565], [s * 0.058, -0.048]); for (const [y0, y1] of [[-0.006, 0.004], [-0.016, -0.018], [-0.026, -0.037]]) net(0.0018, g, [s * 0.084, y0], [s * 0.103, y1]); net(0.0016, g, [s * 0.034, -0.125], [s * 0.03, -0.138]); }
      net(0.0018, g, [-0.034, 0.052], [0, 0.0565], [0.034, 0.052]); net(0.0016, g, [-0.014, -0.147], [0, -0.151], [0.014, -0.147]);
    }
    if (K.rauLun) for (let i = 0; i < 90; i++) { const a = (i * 2.399) % (PI * 2), r = Math.sqrt((i + 0.5) / 90), x = cos(a) * r * 0.066, y = -0.128 + sin(a) * r * 0.034; bau(0.0011, 0.0011, x, y); c.fillStyle = 'rgba(50,32,26,.42)'; c.fill(); }
    if (!ngo) net(0.0026, 'rgba(140,72,50,.42)', [-0.0085, -0.0575], [0, -0.0625], [0.0085, -0.0575]); // bóng dưới mũi
    if (lem) for (const [x, y, rx, ry, g] of [[-0.07, -0.058, 0.026, 0.014, 0.4], [-0.052, -0.068, 0.016, 0.009, 0.2], [0.066, -0.072, 0.023, 0.013, -0.4], [0.034, 0.062, 0.026, 0.01, 0.12], [-0.022, -0.124, 0.019, 0.008, 0.1]]) o(x, y, () => { // bụi đất loang mềm, không phải vết xước
      c.rotate(g); c.scale(1, ry / rx);
      const q = c.createRadialGradient(0, 0, 0, 0, 0, rx);
      for (const [k, v] of [[0, 0.62], [0.55, 0.48], [0.8, 0.2], [1, 0]]) q.addColorStop(k, `rgba(158,118,80,${v})`);
      c.fillStyle = q; c.fillRect(-rx, -rx, rx * 2, rx * 2);
    });
    if (!ngo) for (const s of [-1, 1]) { mat(s * 0.0475, -0.011, s, b, st); may(s * 0.0485, 0.0305, s, b.may); }
    o(0, ngo ? -0.112 : -0.0885, () => MIENG[mieng ?? b.mieng](mieng ? ha : (b.ha ?? 1) * ha));
    if (b.moHoi) o(0.089, 0.032, () => { // giọt mồ hôi bên thái dương
      const d = () => { c.beginPath(); c.moveTo(0, 0.017); c.bezierCurveTo(0.003, 0.007, 0.0092, 0.0015, 0.0092, -0.0045); c.arc(0, -0.0045, 0.0092, 0, -PI, true); c.bezierCurveTo(-0.0092, 0.0015, -0.003, 0.007, 0, 0.017); c.closePath(); };
      d(); c.fillStyle = '#a9dcf5'; c.fill(); c.lineWidth = 0.0018; c.strokeStyle = '#4c93bd'; c.stroke(); bau(0.0022, 0.0036, -0.0036, -0.0042); c.fillStyle = '#fff'; c.fill();
    });
    tex.needsUpdate = true;
  }
  ve();
  return { tex, ve, vung: V };
}
/** Chớp mắt đều đặn theo thời gian; trả 0 (mở) .. 1 (nhắm). */
export const chopMat = (t) => { const u = (((t + 0.9) % 3.3) + 3.3) % 3.3; return u < 0.16 ? sin((u / 0.16) * PI) : 0; };
