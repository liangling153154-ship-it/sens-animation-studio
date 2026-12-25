/** Địa hình chân đèo Mã Phục. Đường QL3 chạy thẳng theo trục Z: về phía đèo (đông bắc) là -Z, vách đá lớn ở bên trái (-X), ruộng và dãy núi răng cưa ở bên phải (+X).
 *  Gốc toạ độ ở chỗ xe Google đứng chụp; góc giữa đường giống ảnh cô gái đứng lùi lại khoảng 110 mét (z = 110). */
import { fbm2D, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';

export const nv = (x, y, k) => fbm2D(x + 80, y + 80, k) - 0.5;
const DOC = 0.085; // độ dốc đoạn lên đèo ở xa
/** Cao độ tim đường: phẳng ở gần, lên dốc đều từ 30 m trở đi, qua đỉnh ở khoảng 330 m rồi khuất. */
export const yDuong = (z) => { const s = -z; if (s <= 30) return 0; if (s < 110) return (DOC * (s - 30) ** 2) / 160; const y1 = DOC * 40; if (s < 285) return y1 + DOC * (s - 110); const k = min(s - 285, 70); return y1 + DOC * 175 + DOC * k - (DOC + 0.03) * k * k / 140 - max(0, s - 355) * 0.03; };
export const RONG = { vach: 2.66, nhua: 3.1, le: 3.6 }; // nửa bề rộng: vạch mép, mặt nhựa, lề đất

/** Các thửa ruộng: loại, x từ..đến, z từ..đến (z lớn là gần ống kính). */
export const THUA = [['rieng', -58, -5.1, -150, 185], ['rieng', 5.1, 62, -150, 185]];
/** Thửa ruộng tại (x, z): [loại, chỉ số, khoảng cách tới bờ] hoặc null. */
export const thuaTai = (x, z) => { const a = x + 0.7 * nv(z * 0.12, 3, 5), b = z + 0.7 * nv(x * 0.12, 9, 6); for (let i = 0; i < THUA.length; i++) { const [l, x0, x1, z0, z1] = THUA[i]; if (a > x0 && a < x1 && b > z0 && b < z1) return [l, i, min(a - x0, x1 - a, b - z0, z1 - b)]; } return null; };

const bacZ = (z) => { const L = 11, q = z / L, i = Math.floor(q), f = q - i; return yDuong((i + 0.5 + ss(0.9, 1, f)) * L); }; // ruộng đi theo dốc thành từng bậc bằng phẳng
const bacX = (t, n) => { const q = t * n, i = Math.floor(q), f = q - i; return (i + ss(0.72, 1, f)) / n; };
/** Cao độ mặt đất. */
export function dat(x, z) {
  const a = abs(x), yR = yDuong(z); if (a < RONG.nhua) return yR + 0.035 * (1 - (a / RONG.nhua) ** 2); if (a < RONG.le) return yR - 0.015;
  const trai = x < 0, ha = trai ? 1.35 : 1.45, yF = lerp(yR, bacZ(z), ss(6, 9, a)) - ha, le = yR - 0.015; let y = lerp(le, yF, ss(RONG.le, trai ? 5.7 : 6.1, a)) + 0.1 * nv(x * 0.5, z * 0.5, 3) * ss(3.6, 4.6, a);
  const t = thuaTai(x, z); if (a > 6 && !t) y += 0.12; if (t) y += 0.14 * (1 - ss(0.1, 0.45, t[2]));
  if (trai) y += 11 * bacX(ss(30, 74, a + 5 * nv(x * 0.05, z * 0.05, 11)), 8); else y += 9 * bacX(ss(64, 150, a + 6 * nv(x * 0.04, z * 0.04, 12)), 7);
  if (z < -70) y += 0.9 * ss(-70, -150, z) * ss(7, 22, a) * (1 + 3 * nv(x * 0.05, z * 0.05, 14)) + 6 * ss(-250, -420, z) * ss(6, 60, a);
  return y;
}
