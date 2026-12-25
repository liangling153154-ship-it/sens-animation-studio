/** Mốc lời thoại và mốc tiếng động của tập "Đập nhím", dùng chung cho hình, tiếng và phụ đề. Mọi mốc tính theo GIỜ DIỄN, tức giờ của bản V4. */
export const DAI = 57.33333; // độ dài phim
export const DAI_DIEN = 59.6;
/** V5: từ cuối câu "Nó có tội gì đâu!" tới cuối câu "Nó không thở nữa!" chạy nhanh hơn 30%. Mỗi cặp là [giờ diễn, giờ phim]; lời nói giữ đúng tốc độ, chỉ rút quãng lặng và động tác. Trước đoạn này hai giờ trùng nhau, sau đoạn này phim sớm hơn 34 khung (2,267 giây). */
export const NHANH = [[133 / 15, 133 / 15], [8.96, 8.96], [9.35, 9.15], [9.62, 9.34], [10.15, 9.68], [10.85, 10.15], [11.47, 10.45], [12.89, 11.87], [13.8, 12.48], [13.98, 12.66], [14.3, 12.79], [14.6, 13.09], [14.88, 13.21], [15.46, 13.79], [16, 14.13], [16.22, 14.26], [16.9, 14.94], [17.52, 15.25333], [281 / 15, 247 / 15]];
const doi = (x, a, b) => { const n = NHANH.length - 1; if (x <= NHANH[0][a]) return x; if (x >= NHANH[n][a]) return x + NHANH[n][b] - NHANH[n][a]; let i = 0; while (x > NHANH[i + 1][a]) i++; const p = NHANH[i], q = NHANH[i + 1]; return p[b] + ((x - p[a]) * (q[b] - p[b])) / (q[a] - p[a]); };
export const gioPhim = (t) => doi(t, 0, 1), gioDien = (T) => doi(T, 1, 0);
/** [mã giọng, giây bắt đầu, phụ đề]; phụ đề rỗng là tiếng không lời. */
// "À LỐI nỏ" bằng giọng mới của bà (mẫu B, bản V4). Số: giây trong câu, lúc hết à | hết ố | hết i | hết nỏ
export const BAN_B3 = [0.22, 0.5, 0.68, 0.9];
export const LOI = [
  ['n1', 1.05, 'Ối! Đập cả đàn nhím kìa!'],
  ['b1', 3.15, 'Mạnh vào ông!'], ['o1', 4.8, 'Con này cứng đầu vớ!'],
  ['n2', 7.25, 'Dừng tay! Nó có tội gì đâu!'],
  ['n3', 11.45, 'Đừng sợ, có anh đây…'], ['n4', 13.8, 'Á á á!'],
  ['n5a', 16.2, ''], ['n5', 17.5, 'Nó không thở nữa!'], ['b2', 19.97, 'À lôi…'],
  ['n6', 23.1, 'Trời ơi, nó đẻ! Đẻ ba!'],
  ['b3a', 404 / 15, 'À LỐI NỎ!'], ['b3b', 28.525, 'Hạt dẻ đấy!'], // "à lối nỏ": tiếng cảm thán vùng cao, buột miệng gọn như "my god"
  ['o2', 32.0, 'Dẻ Trùng Khánh đấy.'], ['o3', 33.95, 'Của ngon mới lắm gai!'],
  ['n7', 37.3, 'Ơ… bùi thế!'],
  ['n8', 43.0, 'Con này cứng đầu quá!'],
  ['k1', 47.1, 'Ối! Đập cả đàn nhím kìa!'], ['n9', 50.05, 'À lối nỏ!'],
  ['cg', 51.41, ''], ['cb', 51.79, ''], // V4, mẫu cười B người dùng đã duyệt: ông bật cười trước, bà cười theo sau 0,38 giây
];
const deu = (a, b, buoc) => { const o = []; for (let t = a; t < b - 1e-6; t += buoc) o.push(+t.toFixed(4)); return o; }, F = 1 / 15;
/** Nhát gậy chạm đất của từng người, khớp nhịp khung 15 hình/giây. */
/** V7: đoạn chốt sau cảnh Sen's Homestay. Người dẫn chuyện (giọng Nam, trong hình không ai nói) hỏi khán giả; tiếng ghép ở scripts/tieng-v7.py. Các mốc là giờ diễn. */
export const HOI = { vao: 55.6, noi: 55.85, de: 55.85, dac: 56.95, hoi: 57.92, xong: 58.85 };
/** Nhịp gậy */
export const DAP = {
  ong1: deu(0, 3, 8 * F), ba1: deu(4 * F, 3, 8 * F), // mở đầu, đập so le
  ong2: deu(3, 4.5, 8 * F), ba2: deu(3 + 4 * F, 4.5, 8 * F),
  ong3: [72 * F, 84 * F, 94 * F], // ba nhát vào con cứng đầu
  nam1: deu(41 + 2 * F, 43, 4 * F).concat(deu(43 + 3 * F, 46, 5 * F)), // Nam đập hăng nhất
  nam2: deu(46, 48.7, 5 * F), // khách kêu xong thì Nam đã ngừng tay
};
/** Mốc riêng lẻ. */
export const MOC = {
  phanh: 0.2, dung: 0.53, lao: 7.0, khung: 7.4, rotMu: 10.2, gai: 13.8, vut: 15.4, roiThot: 15.85,
  tim: [16.25, 16.7], phang: 17.15, het: 18.75, rung: [21.35, 21.65, 21.9], nut: 22.13, poc: [22.4, 22.67, 22.93],
  lac: 19.87, nin: 388 * F, bop: 403 * F, hat: 28.56, que: 443 * F, // bà bắt đầu lắc đầu; cả nhà nín lặng; bà vỗ trán; bà vào chữ "hạt dẻ đấy"; cắt sang Nam quê
  tach: [30.55, 31.05], no: [31.7, 32.45, 33.15, 33.72, 34.6, 35.2, 35.7], coc: 33.72, can: 36.62, dau: [38.65, 39.2, 39.95], phanh2: 46.2, dung2: 46.53, sen2: 47.3, cuoi: 51, nhac3: 51.45, vo: [52.054, 52.356, 52.658], nha: 52.8, den: 53.262, lui: 49.2, lac2: 49.95, // bảng Sen's Homestay hiện lại; ông bà uống trà nhìn nhau; nhạc bật lại; bà vỗ đùi; cắt sang nhà Sen's Homestay; đèn, biển hiệu và bảng cùng sáng (đều rơi vào phách nhạc 0,604 giây); máy lùi về chỗ Nam; Nam lắc đầu y như bà
};
