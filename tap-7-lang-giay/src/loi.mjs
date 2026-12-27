/** Mốc lời thoại và mốc hình của tập "Anh Nam đi chữa lành" (kịch bản 4), dùng chung cho hình, tiếng và phụ đề. n, d: Nam, c: chị Linh, b: bà làm giấy, s: sếp. */
/** Đầu mỗi cảnh: mặt tiền Sen's, đèo, cổng làng, ngõ chuối, bà giới thiệu, cạo vỏ, nấu vôi, ngâm suối, giã, mỏi tay, seo, ép, phơi, khâu sổ, sếp gọi, kết ở Sen's. */
export const CAT = { mo: 0, deo: 9.0334, cong: 11.4334, ngo: 12.6334, gioi: 14.4334, cao: 18.4334, nau: 19.9334, suoi: 21.5334, bam: 23.0334, met: 27.1334, mang: 30.6334, ep: 36.1334, phoi: 38.8834, so: 40.7834, don: 46.2334, ket: 53.4334 };
export const DAI = 58.8;
const { gioi: I, nau: N, suoi: Q, bam: B, met: T, mang: A, ep: E, phoi: F, so: S, don: O, ket: K } = CAT, r2 = (v) => Math.round(v * 1000) / 1000, tu = (c, ds) => ds.map((v) => r2(c + v));
/** [mã giọng, giây bắt đầu, phụ đề] */
export const LOI = [
  ['d0', 0.06, 'Em nghỉ việc! Không làm nữa!'], ['c4', 2.0, 'À lối nỏ!'], ['c7', 3.1, 'Nghỉ việc mà ôm theo laptop!'],
  ['n3', 5.3167, 'Có chỗ nào xả giận không chị?'], ['c2', 7.1667, 'Có chứ! Ra làng giấy, tha hồ mà đập!'],
  ['d1', CAT.deo + 0.66, 'Tạm biệt deadline!'],
  ['n8', CAT.ngo + 0.3, 'Ai gõ phím to thế?'],
  ['b4', I + 0.35, 'Gõ phím đâu! Bà làm giấy từ vỏ cây đấy!'],
  ['n9', N + 0.35, 'Bao giờ xong hả bà?'], ['b5', Q + 0.25, 'Vội gì!'],
  ['n4', B + 0.15, 'Này thì deadline!'], ['n5', B + 2.3, 'Này thì sửa lần chín!'],
  ['b1', T + 0.15, 'À lối nỏ! Nát hết của bà rồi!'],
  ['b3', A + 1.45, 'Rách thì làm lại, vội gì!'],
  ['d3', E + 0.95, 'Cuối cùng cũng có ích rồi!'],
  ['b6', S + 1.75, 'Giấy mình làm, sổ mình khâu!'],
  ['s4', O + 0.8, 'Giấy tờ đâu?'], ['d5', O + 1.6, 'Giấy tờ đây, em có cả sổ cả quạt!'], ['s6', O + 4.35, 'Bao giờ đi làm lại?'], ['d6', O + 5.3, 'Vội gì, sếp!'],
  ['c6', K + 0.5, "Muốn đi làng giấy, nhắn Sen's nhé! Phòng, xe, đường đi có chị lo!"],
].map(([a, t, s]) => [a, r2(t), s]);
export const MOC = {
  dap: 0.34, giau: 4.5, tin8: 4.9, che: 0.32, // chân Nam chạm đất; giấu laptop ra sau lưng; tin nhắn sếp; quạt xòe kín màn hình mất bao lâu
  vo: tu(B, [1.85, 3.65]), nhat: tu(B, [0.85, 1.85, 2.75, 3.65, 3.95]), // chữ vỡ: DEADLINE, SỬA LẦN 9; mọi nhát dùi của Nam
  thung: r2(A + 1.0), nhung: tu(A, [3.15, 3.75, 4.4]), // giấy thủng; nhúng khuôn, trong nước, nhấc lên
  dat: r2(E + 0.4), ngoi: r2(E + 0.85), dan: r2(F + 0.8), // laptop nằm lên chồng giấy; trâu nhảy lên; bà dán tờ cuối
  gap: r2(S + 0.15), dui: tu(S, [1.3, 1.62, 1.94]), khau: tu(S, [2.45, 2.8, 3.15, 3.5, 3.85]), xong: r2(S + 4.2), // gấp giấy; dùi lỗ; từng mũi khâu; giơ sổ
  reo: r2(O + 0.05), gio: r2(O + 1.6), quat: r2(O + 3.35), im: r2(O + 4.1), ket: r2(K + 0.15), nhan: r2(K + 0.6),
};