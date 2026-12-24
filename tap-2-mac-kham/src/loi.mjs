/** Mốc thời gian lời thoại, dùng chung cho hình, tiếng và phụ đề. V5: đoạn đầu mới, phần chuyện xưa của V4 lùi lại DOI giây. */
export const DOI = 8.5;
export const DAI = 58.6;
/** Đoạn đầu mới, tính theo giây của phim. */
const DAU = [
  ['n4', 0.48, 'Ai bảo nước Cao Bằng ngọt?'], ['n5', 1.6, 'Uống no bụng rồi, nhạt toẹt!'], ['n6', 3.58, 'Nhạt!'], ['n7', 4.4, 'Nhạt!'], ['n8', 5.22, 'Vẫn nhạt!'],
  ['b10', 6.0, 'Cao Bằng gạo trắng nước trong,'], ['b11', 8.06, 'Ai lên đến đó cũng không muốn về.'], ['n9', 10.42, 'Trong thôi bà, ngọt đâu!'],
  ['b12', 12.02, 'Tại cháu chưa ăn quả này.'], ['b13', 13.82, 'Có anh bán mắm đổ hết vốn vì nó đấy!'],
];
/** Phần sau, tính theo giây gốc của V4 (chưa cộng DOI). */
const THAN = [
  ['m2', 9.7, 'Ối! Chua!'], ['m3', 11.0, 'Chát!'], ['m4', 12.1, 'Lại còn đắng!'], ['m5', 15.3, 'Ơ… ngọt!'], ['m6', 16.6, 'Suối tiên!'],
  ['m7', 21.4, 'Nước suối tiên đây!'], ['b3', 24.55, 'Nước lã mà.'], ['m8', 28.3, 'Ơ… hết ngọt rồi?'],
  ['b4', 29.9, 'Trước đó cháu ăn gì?'], ['b5', 32.3, 'Mắc kham!'], ['b6', 33.25, 'Ăn xong, nước nào chả ngọt.'], ['b7', 36.9, 'Thế là anh giàu to.'],
  ['n2', 39.15, 'Anh ấy giàu thật hả bà?'], ['b8', 41.45, 'Khúc ấy… là bà thêm đấy.'], ['n3', 46.15, 'Ơ, ngọt thật!'], ['b9', 47.5, 'Nước lã đấy.'],
];
export const LOI = [...DAU, ...THAN.map(([id, t, s]) => [id, +(t + DOI).toFixed(3), s])];
