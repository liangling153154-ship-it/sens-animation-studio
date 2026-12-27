/** Đồ nghề chuyển động dùng chung cho hai trang phim (sân Sen's và hang). */
import { CANH, DAI, LOI, MOC, FPS } from './loi.mjs'; export { CANH, DAI, LOI, MOC, FPS };
export const { sin, cos, PI, min, max, abs, exp } = Math, kep = (x, a = 0, b = 1) => min(b, max(a, x)), lerp = (a, b, k) => a + (b - a) * k, ss = (a, b, x) => { const k = kep((x - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Nội suy mềm qua các mốc [giờ, giá trị]. */
export const kf = (t, ...p) => { if (t <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (t < p[i][0]) return lerp(p[i - 1][1], p[i][1], ss(p[i - 1][0], p[i][0], t)); return p[p.length - 1][1]; };
/** Bật nảy: 0 → 1 lố qua rồi về. */
export const nay = (u, d = 0.18, lo = 0.16) => u <= 0 ? 0 : u < d ? (1 + lo) * sin((u / d) * PI / 2) : 1 + lo * exp(-(u - d) * 9) * cos((u - d) * 26);
/** Pha hai bộ dáng: số thì trộn, chữ thì đổi ở giữa. */
export const tron = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; if (typeof a === 'number' && typeof b === 'number') return lerp(a, b, k); if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => tron(v, b[i], k)); if (a && b && typeof a === 'object' && typeof b === 'object') { const o = {}; for (const q of new Set([...Object.keys(a), ...Object.keys(b)])) o[q] = q in a && q in b ? tron(a[q], b[q], k) : q in a ? a[q] : typeof b[q] === 'number' ? b[q] * k : b[q]; return o; } return k < 0.5 ? a : b; };
const TO = await (await fetch('./giong/do-to.json')).json();
/** Độ to của câu ở giờ T (0 khi không nói). */
export const to = (id, T) => { const [, f, t0] = LOI.find((l) => l[0] === id), q = TO[f], i = (T - t0) * 30; if (i < 0 || i >= q.to.length) return 0; const a = Math.floor(i); return lerp(q.to[a], q.to[min(a + 1, q.to.length - 1)], i - a); };
export const dang = (id, T) => { const [, f, t0] = LOI.find((l) => l[0] === id); return T >= t0 && T < t0 + TO[f].dai; };
export const het = (id) => { const [, f, t0] = LOI.find((l) => l[0] === id); return t0 + TO[f].dai; };
/** Miệng khi đang nói; ngoài câu thì trả về rỗng để giữ miệng của nét mặt. */
export const noi = (id, T, kieu = 'noi') => { if (!dang(id, T)) return {}; const a = to(id, T); return kieu === 'toe' ? { mieng: 'toe', ha: 0.5 + 0.75 * a } : kieu === 'het' ? { mieng: 'het', ha: 0.35 + 0.95 * a } : { mieng: 'noi', ha: 0.12 + 0.95 * a }; };
/** Phụ đề của giờ T, ra tới hết câu cộng 0,35 giây (hoặc tới câu sau). */
export const phuDeLoi = (CH, c, T) => { for (const [i, [id, f, t0, chu, o]] of LOI.entries()) { const v1 = t0 + TO[f].dai, cat = CANH.find((q) => q[2] >= v1 - 0.05)?.[2] ?? DAI, t1 = min(v1 + (o.to ? 0.6 : 0.35), LOI[i + 1]?.[2] ?? 1e9, cat); if (T < t0 - 1e-6 || T >= t1) continue; if (o.to) CH.phuDeTo(c, chu, { u: T - t0, y: o.y, co: o.co }); else CH.phuDe(c, chu, { ...o, u: T - t0 + 0.05 }); } };
export const canhO = (T) => { let i = 0; while (i < CANH.length - 1 && T >= CANH[i + 1][2] - 1e-6) i++; return [CANH[i], CANH[i + 1]?.[2] ?? DAI]; };
