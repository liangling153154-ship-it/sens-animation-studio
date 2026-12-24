/**
 * Đổi giữa giờ phim (người xem thấy) và giờ gốc (ghi trong CANH của phim.mjs và trong tron-tieng.mjs).
 * Mỗi đoạn: [giờ phim đầu, giờ phim cuối, giờ gốc đầu, giờ gốc cuối]. Muốn rút hay kéo một cảnh thì sửa ở đây.
 */
export const DAI = 51.4;
/** Cảnh Nam "bla bla bla" ở quán, chèn thêm nên không có giờ gốc: [giờ phim đầu, dài]. */
export const CHEN = [24.85, 2.75];
export const DOAN = [ // bản nháp 8: cả phim nhanh hơn khoảng 15% so với bản 7 (59,2 giây)
  [0, 2.3, 0, 2.5], //          mở đầu: "Đi núi Mắt Thần mà không về được?"
  [2.3, 4.2, 2.5, 4.7], //      "Đừng như anh Nam."
  [4.2, 9.05, 5, 11], //        đầu dốc
  [9.05, 10.75, 11, 13], //     xuống dốc, ra tới núi
  [10.75, 13.45, 13.4, 16.6], // check-in
  [13.45, 17.6, 16.6, 21.4], // chạy lên, đổ xe
  [17.6, 18.5, 21.4, 22], //    xe chết máy
  [18.5, 24.85, 22, 29.4], //   gọi điện, đi bộ lên quán
  [27.6, 28.8, 29.5, 30.9], //  người dân xuống giúp
  [28.8, 32.4, 31, 35], //      mất 45 phút
  [32.4, 35.85, 35, 39], //     video trên mạng
  [35.85, 36.6, 41, 42], //     tua lại
  [36.6, 38.15, 43.2, 45], //   đẩy xe vào chỗ
  [38.15, 38.75, 45.1, 45.8], // vặn khóa
  [38.75, 39.6, 46.2, 47.2], // giơ ngón cái
  [39.6, 40.45, 48, 49.3], //   đi bộ xuống
  [40.45, 41.6, 51.1, 52.8],
  [41.6, 43, 54.8, 56.4], //    ngắm núi Mắt Thần, chỉ có tiếng gió
  [43, 45.65, 59.1, 62.1], //   chụp ảnh, tấm ảnh trâu
  [45.65, 49.15, 64, 69], //    homestay
  [49.15, 51.4, 69.3, 71.7], // tập sau
];
export const gioGoc = (T) => { const d = DOAN.findLast(([a]) => T >= a - 1e-9); return T >= d[1] ? d[3] - 1e-4 : d[2] + ((T - d[0]) * (d[3] - d[2])) / (d[1] - d[0]); };
export const gioPhim = (t) => { const d = DOAN.findLast(([, , a]) => t >= a - 1e-9); return d[0] + ((Math.min(t, d[3]) - d[2]) * (d[1] - d[0])) / (d[3] - d[2]); };
