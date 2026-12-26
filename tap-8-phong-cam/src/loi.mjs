/** Mốc lời thoại và mốc hình của tập "Phòng tường cam", dùng chung cho hình, tiếng và phụ đề. n: Nam, c: chị Linh. */
export const DAI = 26.8;
/** [mã giọng, giây bắt đầu, phụ đề] */
export const LOI = [
  ['n0', 0.15, 'À lối nỏ!'], ['n1', 1.15, 'Nằm xuống cái là khỏi muốn dậy luôn!'],
  ['n2', 4.45, 'Tắt đèn. Bật máy chiếu.'],
  ['n3', 10.2, 'Uầy, phim to bằng cả bức tường!'],
  ['n4', 18.4, 'Mai đi đâu á? Mai tính!'],
  ['c2', 22.5, "Cần phòng, cần xe cứ nhắn Sen's Homestay, em xếp lịch sẵn cho mình nha."],
];
/** Đầu mỗi cảnh. */
export const CAT = { mo: 0, bat: 4.25, quet: 6.7, xem: 9.9, guong: 13.3, bap: 16.7, ngu: 21.2 };
/** tat: tắt đèn; bat: máy chiếu sáng; bam: chọn phim; doi: phim chuyển sang cảnh Nam đi thuyền; trau: nghé rơi xuống giường; um: nghé kêu; tin: tin nhắn tới; an: các lần bốc bắp rang. */
export const MOC = { roi: 0.14, trau: 0.62, um: [12.45, 20.45], tat: 4.98, bat: 5.9, bam: 6.5, doi: 11.7, tin: 17.0, an: [17.55, 20.75], anTrau: [17.62, 19.1], ket: 21.8, nhan: 22.8 };
