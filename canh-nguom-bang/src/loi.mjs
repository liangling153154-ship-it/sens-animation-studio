/** Mốc giờ phim "Bản khác": cảnh, lời, tiếng động. Hình (src/dong-*.mjs) và tiếng (scripts/tieng-phim.py) cùng đọc tệp này. */
export const FPS = 15;
/** [cảnh, trang, bắt đầu]. Cảnh cuối kết thúc ở DAI. */
export const CANH = [
  ['1a', 'sens', 0], ['1b', 'sens', 2.2], ['1m', 'sens', 4.4], ['1c', 'sens', 5.4],
  ['2d', 'hang', 10.0], ['2a', 'hang', 11.6], ['2b', 'hang', 14.2], ['2c', 'hang', 18.1],
  ['3a', 'hang', 19.8], ['3c', 'hang', 23.5], ['3d', 'hang', 25.2], ['3b', 'hang', 27.6],
  ['4a', 'hang', 29.4], ['4b', 'hang', 32.6], ['4c', 'hang', 36.4],
  ['5a', 'hang', 38], ['5b', 'hang', 41], ['5d', 'hang', 42.8],
  ['6w', 'hang', 44.2], ['6a', 'hang', 45.7], ['6b', 'hang', 47.6],
  ['7a', 'sens', 50.8], ['7b', 'sens', 54.2], ['7c', 'sens', 57.4],
];
export const DAI = 62.8;
const BA = '#bfe3ff', GIA = '#ffd9a8', SEP = '#ffe08a';
/** [câu, tệp giọng, bắt đầu, chữ, kiểu chữ] */
export const LOI = [
  ['s1', 's1', 0.04, 'Nam ơi, cho anh bản khác!', { mau: SEP, co: 64, y: 1470 }],
  ['n1', 'n1', 2.55, 'Bản hai mươi rồi sếp ơi!', {}],
  ['l1', 'l1', 5.5, 'Cần bản khác thì chui qua núi đi em!', {}],
  ['n2', 'n2', 8.32, 'Chui qua… núi á?', {}],
  ['b1', 'b1', 11.95, 'Cho bà sang bản bên với!', { mau: BA, y: 1480, co: 62 }],
  ['b2', 'b2', 14.3, 'Ngày xưa trong này có tua ngược đấy!', { mau: BA }],
  ['n7', 'n7', 16.98, 'Tua ngược là gì?', {}],
  ['n3', 'n3', 21.5, 'Ơ… phanh đâu bà?', {}],
  ['g1', 'g1', 30.45, 'Nồi này nấu được mấy bát cơm?', { mau: GIA, y: 1430 }],
  ['g2', 'g2', 32.8, 'Trèo núi mất cả giờ.', { mau: GIA, y: 1480, co: 62 }],
  ['g3', 'g3', 34.5, 'Chui hang là sang bản khác!', { mau: GIA, y: 1480, co: 62 }],
  ['n5', 'n5', 45.95, 'Vừa nãy tua ngược thật bà ạ!', { y: 1440 }],
  ['b3', 'b3', 47.8, 'Tua ngược á?', { mau: BA, y: 1440 }],
  ['b4', 'b4', 49.35, 'À LỐI NỎ!', { to: true, y: 1390, co: 160 }],
  ['s2', 's2', 52.7, 'Nam! Bản khác đâu?', { mau: SEP, y: 1450 }],
  ['n6', 'n6c2', 54.55, 'Đây sếp! Bản Bang, Cao Bằng!', { y: 1450 }],
  ['l2', 'l2', 57.7, 'Mai sang Bản Giốc nhé?', { y: 1470, co: 70 }],
  ['s3', 's3', 59.7, 'Cho anh đi với…', { mau: SEP, y: 1470 }],
];
/** Mốc tiếng động, giờ phim. */
export const MOC = { sap: 5.12, up: 7.0, dung: 12.3, tat: 18.2, tua: 19.05, coc: [29.62, 29.86, 30.1], chup: 37.05, chao: 41.1, hi: 51.1, tin: 54.35 };
