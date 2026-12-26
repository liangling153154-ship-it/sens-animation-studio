/** Phim chiếu trên tường: anh Nam đi thuyền trên hồ Thang Hen lúc hoàng hôn, lấy từ canh-thang-hen. */
import '/canh-thang-hen/src/quay-thu.mjs';
const { SK, r } = window.SOI, k = (i) => i / 15;
window.chieu = (canh, i) => {
  if (canh === 'thuyen') return window.khung(5.3 + 0.9 + k(i), 768, 432, 0.9, 1.3);
  if (canh === 'bia') return window.khung(5.3 + 0.7, 400, 560, 0.9, 1.5);
  return window.chup('hhtoan', 768, 432, 0.9, { t: 3 + k(i), cam: [250 - 5 * k(i), 150 - 2.5 * k(i), 300 - 7 * k(i)], nhin: [-160, 12, -110], fov: 50 });
};
window.ready = true;
