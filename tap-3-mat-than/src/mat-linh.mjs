/** Nét mặt chị Linh. Miệng và má vẽ trên mặt; mắt và lông mày là khối riêng (xem chi-linh.mjs). Đơn vị mét, X sang phải người xem, Y lên. */
import { PI } from './khoi.mjs';
export const VUNG = { x: 0.125, y0: -0.16, y1: 0.09 };
const PX = 1024;

/** mi: [mí trên, mí dưới] (độ, so với đường ngang giữa mắt); con: cỡ tròng; to: cỡ mắt; may: [dời lên, xếch: dương là đầu trong nhướng lên]. */
export const BIEU_LINH = {
  mim: { mi: [47, -62], con: 1, may: [0, 0.02], mieng: 'mim', hong: 1 },
  cuoi: { mi: [44, -50], con: 1, may: [0.003, 0.05], mieng: 'cuoi', ha: 1, hong: 1.2 },
  cuoiTit: { mi: [15, 9], con: 1, may: [0.006, 0.08], mieng: 'cuoi', ha: 1.15, hong: 1.4 },
  noi: { mi: [49, -62], con: 1, may: [0.003, 0.04], mieng: 'noi', ha: 1, hong: 1 },
  lang: { mi: [43, -60], con: 1, may: [-0.001, 0.1], mieng: 'khep', hong: 0.9 },
  lo: { mi: [54, -62], con: 0.92, may: [0.005, 0.32], mieng: 'lo', hong: 0.8 },
  ngac: { mi: [80, -78], to: 1.06, con: 0.8, may: [0.011, 0.1], mieng: 'o', ha: 1, hong: 1 },
  nham: { mi: [-24, -29], con: 1, may: [0.001, 0.06], mieng: 'mim', hong: 1.1 },
};
const MOI = '#cc525d', MOI2 = '#e27a82', DAM = '#8a2e38', TOI = '#5b161c', LUOI = '#dd6b6e', RANG = '#fffdf8';

export function taoMatLinh(THREE, da) {
  const cv = document.createElement('canvas'); cv.width = cv.height = PX;
  const c = cv.getContext('2d'), S = PX / (VUNG.x * 2), tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const o = (x, y, f) => { c.save(); c.translate(x, y); f(); c.restore(); };
  /** Đôi môi khép: w nửa rộng, cong: khoé nhếch lên, day: độ dày. */
  const moi = (w, cong, day = 1) => {
    const giua = -0.0022 - cong * 0.6;
    c.beginPath(); c.moveTo(-w, cong); c.quadraticCurveTo(-w * 0.55, 0.0065 * day, -0.0052, 0.0072 * day); c.quadraticCurveTo(-0.002, 0.0068 * day, 0, 0.0046 * day); c.quadraticCurveTo(0.002, 0.0068 * day, 0.0052, 0.0072 * day); c.quadraticCurveTo(w * 0.55, 0.0065 * day, w, cong); c.quadraticCurveTo(0, giua * 2 - cong, -w, cong); c.closePath(); c.fillStyle = MOI; c.fill();
    c.beginPath(); c.moveTo(-w, cong); c.quadraticCurveTo(0, giua * 2 - cong, w, cong); c.bezierCurveTo(w * 0.62, -0.0125 * day - cong, -w * 0.62, -0.0125 * day - cong, -w, cong); c.closePath(); c.fillStyle = MOI2; c.fill();
    c.beginPath(); c.moveTo(-w - 0.0012, cong + 0.0008); c.quadraticCurveTo(0, giua * 2 - cong, w + 0.0012, cong + 0.0008); c.lineWidth = 0.0019; c.lineCap = 'round'; c.strokeStyle = DAM; c.stroke();
    c.beginPath(); c.ellipse(0.002, giua - 0.0046 * day, w * 0.24, 0.0011, 0, 0, PI * 2); c.fillStyle = 'rgba(255,225,220,.6)'; c.fill();
  };
  /** Miệng mở: vành môi, răng trên, lưỡi. */
  const mo = (w, h, tren, rang) => {
    const d = () => { c.beginPath(); c.moveTo(-w, tren); c.quadraticCurveTo(0, -tren * 0.75, w, tren); c.bezierCurveTo(w * 0.82, -h * 0.95, w * 0.4, -h * 1.12, 0, -h * 1.12); c.bezierCurveTo(-w * 0.4, -h * 1.12, -w * 0.82, -h * 0.95, -w, tren); c.closePath(); };
    d(); c.lineWidth = 0.0074; c.lineJoin = 'round'; c.strokeStyle = MOI; c.stroke(); c.fillStyle = TOI; c.fill();
    c.save(); d(); c.clip();
    c.beginPath(); c.ellipse(0, -h * 1.15, w * 0.6, h * 0.42, 0, 0, PI * 2); c.fillStyle = LUOI; c.fill();
    c.beginPath(); c.moveTo(-w, 0.02); c.lineTo(w, 0.02); c.lineTo(w, tren - rang * 0.5); c.quadraticCurveTo(0, -tren * 0.75 - rang * 1.7, -w, tren - rang * 0.5); c.closePath(); c.fillStyle = RANG; c.fill();
    c.restore(); d(); c.lineWidth = 0.0013; c.strokeStyle = DAM; c.stroke();
  };
  const MIENG = {
    mim: () => moi(0.0232, 0.0058), khep: () => moi(0.019, 0.0012), lo: () => { c.scale(1, 1); moi(0.0175, -0.0022, 0.95); },
    cuoi: (ha) => mo(0.027, 0.0165 * ha, 0.0062, 0.0062), noi: (ha) => mo(0.0165, 0.0125 * ha, 0.0026, 0.0036),
    o(ha) { const rx = 0.0088, ry = 0.0115 * ha, d = () => { c.beginPath(); c.ellipse(0, -0.003, rx, ry, 0, 0, PI * 2); }; d(); c.lineWidth = 0.0072; c.strokeStyle = MOI; c.stroke(); c.fillStyle = TOI; c.fill(); c.lineWidth = 0.0012; c.strokeStyle = DAM; c.stroke(); },
  };
  let cu = '';
  function ve({ expression = 'mim', ha = 1 } = {}) {
    const b = BIEU_LINH[expression] ?? BIEU_LINH.mim, khoa = expression + Math.round(ha * 30);
    if (khoa === cu) return;
    cu = khoa;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = da; c.fillRect(0, 0, PX, PX);
    c.setTransform(S, 0, 0, -S, PX / 2, VUNG.y1 * S);
    for (const s of [-1, 1]) o(s * 0.069, -0.056, () => { // má hồng
      c.scale(1, 0.72); const g = c.createRadialGradient(0, 0, 0, 0, 0, 0.034), a = 0.27 * b.hong;
      for (const [k, v] of [[0, 1], [0.35, 0.8], [0.7, 0.27], [1, 0]]) g.addColorStop(k, `rgba(240,92,100,${a * v})`);
      c.fillStyle = g; c.fillRect(-0.034, -0.034, 0.068, 0.068);
    });
    o(0, -0.0985, () => MIENG[b.mieng]((b.ha ?? 1) * ha));
    tex.needsUpdate = true;
  }
  ve();
  return { tex, ve };
}
