/** Mặt bằng thác Bản Giốc, cuối tháng 9 nước đầy. 1 đơn vị = 1 mét, +X đông, -Z bắc, y = 0 là mặt sông dưới chân thác.
 *  Gốc toạ độ: 22.8543607, 106.7242656. Mép thác, bãi sỏi, lối lên và chỗ ngắm đo trên ảnh vệ tinh (lệch 5 tới 10 m); độ cao từng bậc ước theo ảnh. */
import { fbm2D, sin, cos, PI, abs, min, max, kep, lerp, ss } from '/tap-2-mac-kham/src/do-canh.mjs';
export const nh = (x, z, k) => fbm2D(x + 900, z + 900, k) - 0.5;
export const huongDo = (b) => [sin((b * PI) / 180), -cos((b * PI) / 180)]; // độ la bàn → [x, z]
const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3);
/** Đường gấp khúc hở → các điểm mượt cách nhau chừng b mét. */
export const muotDuong = (P, b) => { const o = []; for (let i = 0; i < P.length - 1; i++) { const q = (k) => P[kep(i + k, 0, P.length - 1)], n = max(1, Math.round(Math.hypot(q(1)[0] - q(0)[0], q(1)[1] - q(0)[1]) / b)); for (let k = 0; k < n; k++) o.push(q(0).map((_, e) => cat(q(-1)[e], q(0)[e], q(1)[e], q(2)[e], k / n))); } o.push([...P[P.length - 1]]); return o; };

// ==================== BA BẬC THÁC ====================
/** Cao mặt nước: bậc dưới (lòng chảo), bậc giữa (hồ tầng 2). */
export const Y1 = 13, Y2 = 19;
/** Mép bậc dưới, từ bờ Việt Nam sang; nước đổ về bên phải chiều đi. */
export const LIP1 = [[-96, -98], [-102, -106], [-107, -113], [-112, -121], [-114, -130], [-111, -141], [-105, -150], [-94, -156], [-83, -163], [-74, -174], [-68, -188], [-64, -203], [-56, -213]];
/** Mép bậc giữa: từ hồ tầng 2 xuống lòng chảo. */
export const LIP2 = [[-170, -115], [-161, -119.5], [-152, -124], [-146, -128], [-140, -134], [-135, -140], [-131, -148], [-128.6, -156], [-129.4, -162]];
/** Mép bậc trên: vòng móng ngựa, khối đá giữa, rồi các nhánh bên phải. */
export const LIP3 = [[-170, -121], [-181, -131], [-195, -144], [-210, -157], [-226, -172], [-239, -194], [-244, -218], [-236, -238], [-216, -246], [-198, -240], [-186, -227], [-177, -215], [-166, -209], [-154, -205], [-147, -196], [-143, -184], [-141, -174], [-137, -168], [-130, -164], [-121, -163], [-109, -165], [-102, -170], [-97, -178], [-89, -181], [-82, -180], [-78, -190], [-74, -202], [-66, -214], [-54, -226]];
const D3 = [[-400, 37], [-225, 35], [-190, 34], [-166, 29.5], [-145, 27], [-100, 26.4], [-78, 25], [-58, 21], [-40, 19]];
const noi = (D, v) => { let i = 0; while (i < D.length - 2 && v > D[i + 1][0]) i++; const [a, b] = D[i], [c, d] = D[i + 1]; return lerp(b, d, kep((v - a) / (c - a))); };
/** Cao mép nước bậc trên. */
export const cao3 = (x) => noi(D3, x);

// ==================== SÔNG, BỜ ====================
const B0 = -460, B1 = 341, A0 = -460, A1 = 539, O = 3, NX = (A1 - A0) / O + 1, NZ = (B1 - B0) / O + 1;
const SONG = [[-100, -96], [-95, -93.5], [-89.5, -90], [-83, -83], [-77, -75.5], [-69, -69], [-60, -65], [-48, -62], [-20, -59], [18, -49], [58, -34], [86, -14], [98, 6], [112, 26], [150, 62], [205, 116], [262, 172], [322, 230], [348, 210], [356, 184], [310, 128], [252, 64], [190, 4], [130, -52], [72, -100], [30, -132], [-4, -153], [-28, -176], [-44, -199], [-54, -222], [-90, -232], [-132, -190], [-134, -130], [-118, -104]];
/** Đất cao bờ Việt Nam: quả đồi rừng giữa hai thác và nền ruộng phía trên. */
/** Chân đồi phía cột mốc: rừng áp sát sau sân, chạy ven sông tới nhánh thác phía nam. */
export const CHAN_DOI = [[-81.5, -47], [-81, -56], [-80, -66], [-82.5, -75], [-88, -84], [-94.5, -91], [-102, -97]];
const DOI = [...CHAN_DOI, [-110, -107], [-118, -114.5], [-130, -115.2], [-145, -114.5], [-158, -114], [-172, -118], [-184, -128], [-198, -141], [-213, -154], [-230, -169], [-245, -191], [-262, -215], [-300, -240], [-470, -262], [-470, 350], [-190, 350], [-150, 200], [-128, 120], [-118, 84], [-107, 64], [-98, 42], [-94, 24], [-90, 6], [-88, -12], [-88, -27], [-85, -38]];
const dong = (L, ...them) => [...L, ...them];
const P1 = dong(LIP1, [-38, -228], [-24, -262], [-10, -330], [0, -470], [-470, -470], [-470, -90], [-150, -90], [-108, -90]);
const L3M = muotDuong(LIP3, 5), DONG2 = [[-34, -242], [-15, -300], [-5, -470], [-470, -470], [-470, -100], [-178, -106]];
const P3 = dong(LIP3, [-34, -242], [-12, -300], [0, -470], [-470, -470], [-470, -108], [-182, -112]);
/** Nướng khoảng cách tới viền đa giác vào lưới: âm ở trong, dương ở ngoài. */
function nuong(P, trongMai = true) {
  const T = new Float32Array(NX * NZ), n = P.length; for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const x = A0 + i * O, z = B0 + j * O; let m = 1e9, tr = false; for (let k = 0; k < n; k++) { const [a, b] = P[k], [c, d] = P[(k + 1) % n], u = c - a, v = d - b, t = kep(((x - a) * u + (z - b) * v) / (u * u + v * v)), p = x - a - t * u, q = z - b - t * v; m = min(m, p * p + q * q); if (b > z !== d > z && x < (u * (z - b)) / v + a) tr = !tr; } T[j * NX + i] = Math.sqrt(m) * (tr ? -1 : 1); }
  return (x, z) => { const x1 = kep(x, A0, A1 - 0.02), z1 = kep(z, B0, B1 - 0.02), u = (x1 - A0) / O, v = (z1 - B0) / O, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, o = (a, b) => T[b * NX + a], s = lerp(lerp(o(i, j), o(i + 1, j), f), lerp(o(i, j + 1), o(i + 1, j + 1), f), g), xa = Math.hypot(x - x1, z - z1); return s + (trongMai && s < 0 ? -xa : xa); };
}
const kin = (P, b = 6) => { const n = P.length, o = []; for (let i = 0; i < n; i++) { const q = (k) => P[(i + k + n) % n], N = max(1, Math.round(Math.hypot(q(1)[0] - q(0)[0], q(1)[1] - q(0)[1]) / b)); for (let k = 0; k < min(N, 12); k++) o.push([0, 1].map((e) => cat(q(-1)[e], q(0)[e], q(1)[e], q(2)[e], k / min(N, 12)))); } return o; };
/** Khoảng cách tới mép từng vùng (âm: ở trong): sông, phía trên bậc dưới, trên bậc giữa, trên bậc trên, đất cao bờ Việt Nam. */
export const cSong = nuong(kin(SONG), false), c1 = nuong([...muotDuong(LIP1, 5), ...P1.slice(LIP1.length)]), c2 = nuong([...muotDuong(LIP2, 4), ...L3M.slice(L3M.findIndex(([x, z]) => Math.hypot(x - LIP3[19][0], z - LIP3[19][1]) < 3)), ...DONG2]), c3 = nuong([...L3M, ...P3.slice(LIP3.length)]), cDoi = nuong(kin(DOI));

// ==================== ĐỊA HÌNH XA ====================
// Lưới cao độ SRTM (m trên mặt biển), ô 250 m, tâm ở gốc toạ độ; hàng đầu là phía bắc.
const SR = `546 669 650 547 632 606 589 715 693 638 541 686 580|456 586 556 595 622 704 716 665 631 575 518 594 582|411 411 473 538 697 741 624 617 677 636 606 602 514|445 404 409 453 558 724 661 654 635 677 577 570 495|413 428 419 408 413 489 545 544 519 553 478 593 569|428 408 408 406 405 392 371 441 433 409 476 509 447|431 414 410 408 405 396 353 373 383 472 444 474 411|462 533 501 472 400 397 379 351 368 405 402 389 421|554 437 508 452 408 484 530 375 386 359 366 413 426|480 569 483 504 416 432 541 473 424 416 382 357 367|508 465 505 430 539 527 471 510 433 397 382 382 360|484 518 503 503 532 476 483 524 478 428 430 395 383|507 613 557 583 506 468 547 491 452 420 440 395 360`.split('|').map((h) => h.split(' ').map((v) => v - 359));
const sr = (x, z) => { const u = kep(x / 250 + 6, 0, 12), v = kep(z / 250 + 6, 0, 12), i = min(11, Math.floor(u)), j = min(11, Math.floor(v)), h = (b) => { const L = SR[kep(b, 0, 12)], q = (a) => L[kep(a, 0, 12)]; return cat(q(i - 1), q(i), q(i + 1), q(i + 2), u - i); }; return cat(h(j - 1), h(j), h(j + 1), h(j + 2), v - j); };
/** Chỏm núi đá vôi tròn: [x, z, cao, bán kính]. Dãy lớn phía bắc có nhiều chỏm nối nhau, quanh xa là núi lẻ. */
const NUI = [[-560, -1060, 70, 150], [-430, -960, 95, 140], [-348, -850, 105, 84], [-262, -806, 82, 70], [-196, -770, 118, 74], [-112, -752, 84, 66], [-40, -742, 116, 76], [44, -716, 88, 70], [118, -700, 120, 80], [204, -700, 88, 78], [286, -716, 116, 88], [380, -720, 80, 130], [500, -740, 88, 140], [-60, -930, 80, 150], [160, -900, 70, 150], [-700, -1180, 80, 170],
  [-620, -520, 105, 105], [-770, -640, 140, 120], [-900, -500, 120, 110], [-1040, -720, 165, 140], [-1180, -560, 130, 120], [-860, -330, 88, 90], [-1240, -900, 190, 160], [-980, -960, 170, 150], [-1330, -380, 140, 140]];
{ let s = 11; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; for (let i = 0; i < 130; i++) { const a = (i / 130) * 2 * PI * 5 + r(), d = lerp(1650, 3600, r()); NUI.push([cos(a) * d, sin(a) * d, lerp(150, 320, r()) * lerp(1, 1.3, ss(1600, 3500, d)), lerp(170, 300, r())]); } }
const OH = 240, HOP = new Map(); NUI.forEach((n) => { const R = n[3] * 1.25; for (let a = Math.floor((n[0] - R) / OH); a <= Math.floor((n[0] + R) / OH); a++) for (let b = Math.floor((n[1] - R) / OH); b <= Math.floor((n[1] + R) / OH); b++) { const k = `${a},${b}`; (HOP.get(k) ?? HOP.set(k, []).get(k)).push(n); } });
const chom = (x, z) => { let m = 0; for (const [a, b, h, R] of HOP.get(`${Math.floor(x / OH)},${Math.floor(z / OH)}`) ?? []) { const dx = x - a, dz = z - b, d = Math.hypot(dx, dz) || 1, q = d / (R * (1 + 0.42 * nh((dx / d) * 1.3 + a, (dz / d) * 1.3 + b, 5))); if (q >= 1) continue; const c = h * (1 - q ** 2.1) ** 1.12; m = max(m, c) + 0.12 * min(m, c); } return m; };
/** Cao độ nền xa: SRTM thêm chỏm tròn và gồ ghề. */
export const xaCao = (x, z) => { const y = lerp(sr(x, z), 30, ss(1450, 2100, max(abs(x), abs(z)))); return y + chom(x, z) + 0.1 * max(0, y - 40) * nh(x / 70, z / 70, 6) * 2; };

// ==================== SÔNG QUÂY SƠN NGOÀI KHÚC THÁC ====================
/** Tim sông đọc trên ảnh vệ tinh: [x, z, bề rộng, cao mặt nước]. Từ tây bắc uốn về, qua ghềnh rồi đổ xuống móng ngựa; dưới thác xuôi đông nam. */
export const THUONG = [[-240, -197, 62, 35.1], [-275, -188, 84, 36.2], [-315, -186, 88, 37.6], [-355, -196, 92, 38.3], [-400, -210, 88, 38.6], [-445, -214, 72, 38.8], [-490, -232, 56, 39], [-535, -272, 50, 39.2], [-590, -318, 48, 39.5], [-645, -352, 46, 39.8], [-705, -368, 46, 40.1], [-758, -346, 48, 40.4], [-798, -304, 46, 40.7], [-812, -252, 48, 41], [-806, -205, 56, 41.2], [-830, -160, 60, 41.4], [-880, -172, 60, 41.6], [-930, -250, 58, 42], [-975, -325, 58, 42.3], [-1030, -395, 58, 42.7], [-1110, -470, 58, 43.2], [-1250, -560, 56, 44], [-1460, -640, 56, 45]];
/** Nhánh phía bắc, vòng qua rừng rồi nuôi các nhánh thác bên phải. */
export const NHANH_BAC = [[-428, -255, 26, 38.6], [-408, -290, 22, 38.2], [-372, -328, 20, 37.4], [-325, -350, 20, 36.4], [-270, -336, 20, 35], [-226, -320, 20, 33.5], [-206, -285, 18, 32], [-180, -262, 20, 30.6], [-154, -238, 20, 29.2], [-132, -214, 18, 27.8], [-112, -198, 20, 27], [-95, -187, 16, 26.5]];
export const HA = [[262, 118, 84, 0], [320, 178, 84, 0], [400, 265, 80, 0], [500, 333, 78, 0], [600, 391, 80, 0], [700, 438, 84, 0], [800, 498, 84, 0], [900, 555, 88, 0], [1000, 598, 84, 0], [1100, 638, 84, 0], [1200, 676, 88, 0], [1290, 712, 90, 0], [1345, 790, 80, 0], [1390, 900, 74, 0], [1440, 1030, 70, 0], [1500, 1200, 70, 0]];
const DAI_SONG = [THUONG, NHANH_BAC, HA].map((P) => { const L = muotDuong(P, 24), x = L.map((p) => p[0]), z = L.map((p) => p[1]); return { L, hop: [min(...x) - 130, max(...x) + 130, min(...z) - 130, max(...z) + 130] }; });
/** [cách mép nước (âm: trong lòng sông), cao mặt nước, hướng chảy x, z, dải nào] của khúc sông trên hoặc dưới thác. */
export function dongSong(x, z) {
  let K = [1e3, 0, 1, 0, -1]; DAI_SONG.forEach(({ L, hop }, k) => { if (x < hop[0] || x > hop[1] || z < hop[2] || z > hop[3]) return; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], u = b[0] - a[0], v = b[1] - a[1], q = u * u + v * v, t = kep(((x - a[0]) * u + (z - a[1]) * v) / q), e = Math.hypot(x - a[0] - t * u, z - a[1] - t * v) - lerp(a[2], b[2], t) / 2; if (e < K[0]) { const l = Math.sqrt(q) * (k === 0 ? -1 : 1); K = [e, lerp(a[3], b[3], t), u / l, v / l, k]; } } }); if (K[4] < 0 || K[0] > 90) return K; K[0] += 7 * nh(x / 21, z / 21, 14) + 3 * nh(x / 8, z / 8, 15); return K;
}

// ==================== LỐI LÊN, CHỖ NGẮM ====================
/** Chỗ ngắm tầng 2: tâm nền phẳng và cao độ. */
export const NGAM = { x: -121.5, z: -108, y: 19.7, rx: 6.6, rz: 3.3 };
const MOC_LEN = [[-73.8, -48.1], [-78.6, -53], [-83, -57.1], [-87.4, -61], [-91.6, -62.6], [-100, -61], [-108.5, -58.9], [-117, -57], [-125.2, -58.4], [-129.1, -65.2], [-124.5, -74.5], [-120, -82], [-118, -90], [-118.6, -97], [-120.5, -103], [-121.3, -107]];
/** Các đoạn bậc đá dọc lối lên, theo clip quay thật: [mét bắt đầu, số bậc, cao mỗi bậc (âm là đi xuống)]. Mặt bậc sâu BAC_SAU mét. */
export const BAC_SAU = 0.4, DOAN = [[6.8, 30, 0.175], [22.8, 44, 0.18], [43.6, 38, 0.2], [64, 21, -0.146]], CAU = [78, 82], RONG_LEN = 1.16;
/** Mặt bậc thật (nhảy từng bậc) và mặt dốc êm đi qua giữa các bậc, theo quãng đường s. */
export const yBac = (s) => { let y = 2.1; for (const [a, n, h] of DOAN) y += h * kep(Math.floor((s - a) / BAC_SAU + 1e-6) + 1, 0, n); return y - 0.06 * ss(84, 100, s); };
export const yDoc = (s) => { let y = 2.1; for (const [a, n, h] of DOAN) y += h * kep((s - a) / BAC_SAU + 0.5, 0, n); return y - 0.06 * ss(84, 100, s); };
/** Hồ nước nhỏ bên trái lối xuống, có dòng nước mảnh đổ vào. */
export const HO_NHO = { x: -130.6, z: -79.5, r: 4.6, y: 18.9 }; export const xaHoNho = (x, z) => Math.hypot(x - HO_NHO.x, z - HO_NHO.z) - HO_NHO.r;
/** Khoảng trống giữa lối đi và hồ nhỏ để nhìn thấy nước. */
export const nhinHoNho = (x, z) => xaHoNho(x, z) < 0.6 || (x > -131 && x < -119 && z < -75.5 && z > -85.5);
/** Tim lối lên, mỗi 0,5 m một điểm: { x, y, z, hx, hz, s }; y là nền đất dưới bậc. */
export const LEN = muotDuong(MOC_LEN, 0.5).map(([x, z]) => ({ x, z })); { let s = 0; LEN.forEach((p, i) => { const a = LEN[max(0, i - 1)], b = LEN[min(LEN.length - 1, i + 1)], L = Math.hypot(b.x - a.x, b.z - a.z); if (i) s += Math.hypot(p.x - LEN[i - 1].x, p.z - LEN[i - 1].z); Object.assign(p, { hx: (b.x - a.x) / L, hz: (b.z - a.z) / L, s, y: yDoc(s) - 0.2 }); }); }
export const DAI_LEN = LEN[LEN.length - 1].s;
/** [cách tim lối, cao mặt lối, chỉ số điểm gần nhất] */
export function ganLen(x, z) { if (x < -140 || x > -64 || z < -122 || z > -14) return [99, 0, 0]; let m = 1e9, k = 0; for (let i = 0; i < LEN.length; i += 3) { const p = LEN[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; k = i; } } for (let i = max(0, k - 2); i <= min(LEN.length - 1, k + 2); i++) { const p = LEN[i], d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) { m = d; k = i; } } const p = LEN[k], t = (x - p.x) * p.hx + (z - p.z) * p.hz, q = LEN[kep(k + Math.sign(t), 0, LEN.length - 1)]; return [Math.sqrt(m), lerp(p.y, q.y, min(1, abs(t) / 0.5)), k]; }
/** Quãng đường s (mét) của điểm chiếu lên tim lối, kèm khoảng cách tới tim lối. */
export function sLen(x, z) { const [k, , i] = ganLen(x, z); if (k > 50) return [99, 0]; const p = LEN[i], t = (x - p.x) * p.hx + (z - p.z) * p.hz; return [k, p.s + t]; }
/** Sân đá quanh mốc 836(2). */
export const MOC836 = { x: -72, z: -45, y: 3.09, nen: 2.08, huong: 150, r: 9.5, be: [4.4, 3.6], san: [-9, 6.6, -10.9, 6.6] };
const MC = cos(PI - (MOC836.huong * PI) / 180), MS = sin(PI - (MOC836.huong * PI) / 180);
/** Toạ độ theo bệ mốc: u sang phải, w ra phía trước (mặt chữ); và ngược lại. */
export const uwMoc = (x, z) => { const a = x - MOC836.x, b = z - MOC836.z; return [MC * a - MS * b, MS * a + MC * b]; }, xzMoc = (u, w) => [MOC836.x + MC * u + MS * w, MOC836.z - MS * u + MC * w];
/** Khoảng cách tới mép sân lát đá quanh bệ mốc, âm là trong sân. */
export const cSan = (x, z) => { const [u, w] = uwMoc(x, z), [a, b, c, d] = MOC836.san, p = max(a - u, u - b), q = max(c - w, w - d); return p > 0 && q > 0 ? Math.hypot(p, q) : max(p, q); };

/** Thác phụ (nằm trọn bên Việt Nam) và vũng nước dưới chân; chỉ làm nền xa. */
export const LIP4 = [[-113, 72], [-110, 64], [-105.5, 54], [-102.5, 44], [-99.5, 34], [-97.5, 25], [-95.5, 16]], AO_PHU = { x: -84, z: 42, y: 1.45 };

// ==================== CAO ĐỘ ====================
/** z giữa sông theo x: phía bắc là bờ bên kia. */
const GIUA = [[-120, -170], [-60, -150], [-20, -118], [23, -92], [80, -42], [160, 30], [255, 118], [400, 265], [600, 391], [900, 555], [1290, 712]]; export const benKia = (x, z) => z < noi(GIUA, x);
/** 1 trên bãi sỏi trước thác. */
export const baiSoi = (x, z) => (benKia(x, z) ? 0 : 1) * ss(-66, -52, x) * ss(98, 78, x) * ss(-8, -20, z - 0.16 * x + 5 * nh(x / 12, z / 12, 41) * 2) * ss(-1, 1, cSong(x, z));
const buoc = (s) => ss(-2.3, -5, s);
function datDoi(x, z, d) { // d: mét tính từ chân đồi vào trong
  const bac = ss(-88, -106, z), ho = ss(-150, -172, x) * bac, chan = lerp(lerp(1.4, 14.4, bac), 20.2, ho), dung = ss(12, 24, z), T = lerp(33 + 5 * nh(x / 40, z / 40, 7) * 2, xaCao(x, z), ss(60, 200, d));
  const thoai = lerp(1.4 + 0.52 * d, chan + 1.25 * min(d, 4.4) + 0.32 * max(0, d - 4.4), bac), vach = 1.4 + 31 * ss(3, 6.5, d), y = lerp(thoai, vach, dung); return y - max(0, y - T) * ss(0, 8, y - T);
}
function nen(x, z) {
  const s = cSong(x, z), d1 = c1(x, z), d2 = c2(x, z), d3 = c3(x, z), dd = -cDoi(x, z); let y;
  if (s < 0) y = max(-3.2, s * 0.3 - 0.12);
  else if (benKia(x, z)) y = lerp(0.25 + 0.34 * s, xaCao(x, z), ss(18, 130, s));
  else { const b = baiSoi(x, z), n = nh(x / 26, z / 26, 8); y = lerp(0.25 + 0.075 * min(s, 24) + 0.012 * min(s, 160) + 0.9 * n * ss(4, 20, s), 0.1 + 0.05 * min(s, 14) + 0.5 * n * ss(2, 9, s) + 0.1 * nh(x / 4, z / 4, 9), b); y = lerp(y, max(1.8, xaCao(x, z)), ss(130, 300, s)); }
  if (d1 < -2.3) { const day = Y1 - 1.1 + 1.5 * max(0, nh(x / 6, z / 6, 10) + 0.13) * ss(-24, -6, d1); y = lerp(y, day, buoc(d1)); }
  if (d2 < -2.3) y = lerp(y, Y2 - 1.1 + 0.9 * max(0, nh(x / 7, z / 7, 11)) * 2, buoc(d2));
  if (d3 < -2.3) y = lerp(y, lerp(cao3(x) - 0.8 + 0.02 * max(0, -d3 - 14) + 2.2 * nh(x / 14, z / 14, 12) * ss(10, 24, -d3), xaCao(x, z), ss(34, 150, -d3)), buoc(d3));
  if (dd > 0) y = max(y, datDoi(x, z, dd) + 1.3 * nh(x / 11, z / 11, 13) * ss(1, 8, dd));
  { const [e, m, , , k] = dongSong(x, z); if (e < 75 && (k === 2 ? s > 3 || e < 0 : d3 < -3)) { const co = k === 2 ? 1 : ss(-3, -6.5, d3), h = e < 0 ? m - min(1.7, 0.2 - 0.14 * e) : m + 0.35 + 1.1 * ss(0, 9, e) + 0.6 * nh(x / 18, z / 18, 16); if (k !== 2 || x > 290 || e < 0) y = lerp(y, e < 0 ? h : lerp(h, y, ss(k === 1 ? 4 : 12, k === 1 ? 28 : 72, e)), co); } }
  { const q = Math.hypot((x - AO_PHU.x) / 15, (z - AO_PHU.z) / 21); if (q < 1.25 && dd < 2) y = lerp(0.5, y, ss(0.8, 1.25, q)); }
  { const q = cSan(x, z); if (q < 6) y = lerp(MOC836.nen - 0.14, y, ss(0.3, 5.5, q)); }
  return y;
}
/** Cao độ mặt đất; lối lên và nền chỗ ngắm đã san. */
export function dat(x, z) {
  let y = nen(x, z); const [k, h] = ganLen(x, z); { const e = xaHoNho(x, z); if (e < 9) { const tay = ss(1, -3.2, x - HO_NHO.x); y = max(y, HO_NHO.y + 6.4 * ss(0.3, 2.6, e) * tay); y = lerp(HO_NHO.y - 1.3, max(y, HO_NHO.y + 0.25), ss(-1.2, 0.7, e)); } } if (k < 7) y = lerp(h, y, ss(1.4, 6.6, k)); const q = Math.hypot((x - NGAM.x) / NGAM.rx, (z - NGAM.z) / NGAM.rz); if (q < 1.55) y = lerp(NGAM.y, y, ss(1, 1.5, q)); return y;
}
/** Cao độ đặt bàn chân trên đất, sân mốc, lối lên, chỗ ngắm. */
export const matBuoc = (x, z) => { if (cSan(x, z) < 0) { const [u, w] = uwMoc(x, z), [U, W] = MOC836.be; if (abs(u) < U && abs(w) < W) return MOC836.y; if (abs(u - 2.2) < 1.15 && w >= W && w < W + 1.6) return MOC836.y - 0.2 * Math.ceil((w - W) / 0.4 + 1e-6); return MOC836.nen + 0.02; } if (Math.hypot((x - NGAM.x) / NGAM.rx, (z - NGAM.z) / NGAM.rz) < 0.97) return NGAM.y + 0.03; const [k, s] = sLen(x, z); return k < RONG_LEN + 0.02 && s > -0.3 ? yBac(s) : dat(x, z) + 0.02; };
/** Loại đất: 'song', 'long' (lòng chảo), 'ho' (hồ tầng 2), 'tren', 'doi', 'kia', 'bo', 'quay' (sông Quây Sơn trên và dưới khúc thác). */
export function loai(x, z) { { const [e, , , , k] = dongSong(x, z); if (e < 0 && (k === 2 ? x > 290 : c3(x, z) < -3)) return 'quay'; } if (cDoi(x, z) < 0) return 'doi'; if (c3(x, z) < -4) return 'tren'; if (c2(x, z) < 0) return 'ho'; if (c1(x, z) < 0) return x > -58 && z < -208 ? 'kia' : 'long'; if (cSong(x, z) < 0) return 'song'; return benKia(x, z) ? 'kia' : 'bo'; }
