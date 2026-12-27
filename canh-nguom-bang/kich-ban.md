# Hang Ngườm Bang và phim "Bản khác"

Hang có đường xe chạy xuyên núi, bên này là bản Thuộc, bên kia là bản Bang. Cảnh 3D có hai thời: thời nay (đường nhựa, đèn màu) và thời xưa (hang hẹp hơn, lối mòn, bản nhà sàn có khói bếp). Cảnh đã duyệt. Phim đang ở bản nháp V10, 62,8 giây, 15 khung/giây, đã chốt nhạc B (tinh nghịch).

## Đang chờ

- Giọng sếp và chị Linh trong phim là giọng tạm, đang chọn mẫu.
- Chưa duyệt hình V10, chưa xuất bản 30 khung/giây.
- Chị Linh lấy từ `tap-3-mat-than/src/chi-linh.mjs`, nên dựng ở kho này sẽ ra bộ đồ mới (khăn thổ cẩm, sơ mi trắng ngà). Bản nháp V10 gửi duyệt vẫn là đồ cũ.

## Phim

| Giây | Chuyện |
|---|---|
| 0–10 | Sen's, sáng sớm. Sếp gọi: "Nam ơi, cho anh bản khác!" Nam ngủ gục bật dậy: "Bản hai mươi rồi sếp ơi!" Chị Linh gập laptop, úp mũ bảo hiểm: "Cần bản khác thì chui qua núi đi em!" |
| 10–19,8 | Xe vàng tới hang, bà cụ xin đi nhờ sang bản bên: "Ngày xưa trong này có tua ngược đấy!" Nam: "Tua ngược là gì?" Đèn tắt, tiếng máy thành lộc cộc |
| 19,8–29,4 | Ra khỏi hang là thời xưa. Xe thành ngựa vàng, bà cụ thành cô bé. Nam trợn mắt; thằng bé cưỡi trâu thổi sáo đi qua. Chữ: QUA HANG LÀ SANG BẢN KHÁC |
| 29,4–38 | Dân bản gõ mũ bảo hiểm cốc cốc: "Nồi này nấu được mấy bát cơm?" Chụp ảnh chung, trâu chen mặt vào |
| 38–44,2 | Người lạ quấn khăn cỏ cầm đuốc dắt ngựa đưa sang, vẫy chào, Nam phi ra cửa hang |
| 44,2–50,8 | Ngựa lại thành xe. "Vừa nãy tua ngược thật bà ạ!" "Tua ngược á?" "À LỐI NỎ!" |
| 50,8–62,8 | Sen's, chập tối. Còi xe kêu hí hí hí. Nam gửi ảnh: "Đây sếp! Bản Bang, Cao Bằng!" Chị Linh rủ sang Bản Giốc, sếp xin đi theo |

Trong phim và mô tả bài đăng không giải thích "tua ngược", để người xem tự bình luận. Trong hang xe không dừng, bật đèn, chạy chậm, ai cũng đội mũ bảo hiểm. Không đùa chuyện lũ.

## Dựng phim

```powershell
npm ci
node scripts/quay-phim.mjs phan sens 0 1     # khung ở Sen's
node scripts/quay-phim.mjs phan hang 0 1     # khung ở hang; chia 3 phần thì chạy song song: 0 3, 1 3, 2 3
python scripts/tieng-phim.py
bash scripts/ghep-phim.sh thu.mp4
```

Ra ở `ban-nhap/`. Lệnh vẽ chỉ vẽ khung còn thiếu: sửa hình thì xoá các khung liên quan trong `ban-nhap/khung-phim/` (khung số giây × 15) rồi chạy lại. Xem nhanh vài giây: `node scripts/quay-phim.mjs xem thu 25.3 36.6` (mỗi lần chỉ xem được cảnh cùng trang).

| Muốn sửa | Tệp |
|---|---|
| Mốc cảnh, lời, phụ đề | `src/loi.mjs` |
| Hình ở Sen's | `src/dong-sens.mjs`, `src/anh-sens.mjs` |
| Hình ở hang, bản Bang | `src/dong-hang.mjs`, `src/anh-hang.mjs` |
| Nhân vật, ngựa vàng, đạo cụ | `src/nguoi-phim.mjs`, trâu và thằng bé thổi sáo `src/trau-sao.mjs` |
| Lòng hang, vách, bản làng | `src/hang.mjs`, `src/hang-xua.mjs`, `src/ban-bang.mjs` |
| Nhạc, tiếng động | `scripts/tieng-phim.py`. Đổi mốc ở `loi.mjs` thì phải dời cả mốc giây ghi trong tệp này |

Sửa ảnh chụp chung: `node scripts/anh-phim.mjs hang anh-nhom 1168x1320 nhom`, rồi vẽ lại các khung giây 54,2–57,4.

Giọng cắt sẵn nằm ở `giong/`. Thu câu mới thì cần khóa Gemini trong `.env`: thêm vai vào `scripts/doc-giong.mjs`. Bản thu gốc không có trong kho, nên đừng chạy cả `scripts/cat-giong.py`; chỉ giữ dòng của câu mới.

## Chỗ chưa đúng hoặc tự đoán

- Thời xưa, bản làng và người trong bản là tự dựng, không theo ảnh cũ nào.
- Hướng hai cửa hang ghép từ clip và ảnh vệ tinh; sảnh nhũ đá đặt tạm bên bắc. Xem `so-do-hang.png`.
