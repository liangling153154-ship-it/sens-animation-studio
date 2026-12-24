# Tập 2: Anh bán mắm và quả mắc kham (V6, 58,6 giây, 9:16)

Nối tiếp tập 1: tối hôm đó Nam về tới Sen's Homestay. Nam là người xuôi, cãi rằng nước Cao Bằng chỉ trong chứ không ngọt; bà cụ kể chuyện anh bán mắm.
Chuyện xưa hoàn toàn là thời xưa. Bản V4 (mở đầu bằng cảnh đổ mắm) còn nguyên trong `phien-ban/v4/`, bản V5 (thác và suối kiểu cũ) trong `phien-ban/v5/`. V6 giữ nguyên lời, tiếng và thời lượng của V5, chỉ dựng lại hai cảnh thác Bản Giốc và suối Lê-nin.

| Giây | Hình | Lời |
|---|---|---|
| 0–3,3 | Sân Sen's, buổi tối. Cận mặt Nam tu ừng ực, bụng căng tròn, vỏ chai lăn lóc. Chữ: NƯỚC CAO BẰNG NGỌT LẮM MÀ? | NAM: Ai bảo nước Cao Bằng ngọt? Uống no bụng rồi, nhạt toẹt! |
| 3,3–5,95 | Thác Bản Giốc (hai tầng thác, bè khách áo phao cam, hồ ngọc), suối Lê-nin (đập tràn, chữ vàng SUỐI LÊ-NIN và NÚI CÁC MÁC), núi Mắt Thần. Bụng Nam to dần, trâu uống rồi lắc đầu, ba con dấu NGỌT 0/10 | NAM: Nhạt! / Nhạt! / Vẫn nhạt! |
| 5,95–11,95 | Sân Sen's. Bà ngâm nga, trâu đung đưa theo. Nam bắt bẻ, dấu TRONG 10/10, NGỌT 0/10 | BÀ: Cao Bằng gạo trắng nước trong, ai lên đến đó cũng không muốn về. / NAM: Trong thôi bà, ngọt đâu! |
| 11,95–16,1 | Bà giơ quả, Nam và trâu cùng chúi vào nhìn | BÀ: Tại cháu chưa ăn quả này. Có anh bán mắm đổ hết vốn vì nó đấy! |
| 16,1–22,1 | Anh mắm hái, rộp! Gật gù, cả mặt sụp, ba con dấu, co giò chạy | ANH MẮM: Ối! Chua! Chát! Lại còn đắng! |
| 22,1–26,5 | Cắm đầu xuống suối, ngẩng lên, lặng, dấu NGỌT 100/10 | ANH MẮM: Ơ… ngọt! Suối tiên! |
| 26,5–29,8 | Đổ hết mắm, VỐN về 0. Sân: trâu há miệng, rơi cỏ | (không lời) |
| 29,8–38,3 | Chợ. Bà nếm, vịt nhìn, anh nếm lại, đen trắng | ANH MẮM: Nước suối tiên đây! / BÀ: Nước lã mà. / ANH MẮM: Ơ… hết ngọt rồi? |
| 38,3–44,2 | Anh chìa quả cắn dở, bà bê cả rổ, mắt hoá đồng tiền | BÀ: Trước đó cháu ăn gì? Mắc kham! Ăn xong, nước nào chả ngọt. |
| 44,2–47,5 | Ba khách chia màn hình, TIỀN nhảy tới 500 | BÀ: Thế là anh giàu to. |
| 47,5–52,7 | Sân. Trâu lườm bà, lặng, bà liếc đi | NAM: Anh ấy giàu thật hả bà? / BÀ: Khúc ấy… là bà thêm đấy. |
| 52,7–55,85 | Nam cắn quả, nhăn mặt, uống nước, dấu NGỌT 100/10 | NAM: Ơ, ngọt thật! |
| 55,85–56,95 | Bà và trâu cùng một nét mặt | BÀ: Nước lã đấy. |
| 56,95–58,6 | Nam ôm bình tu ừng ực, bụng phồng dần, vỏ chai nhiều dần. Khung cuối trùng khung đầu | (không lời) |

Hai cảnh thác và suối nằm ở `src/thac-suoi.mjs`, đồ nghề dựng cảnh ở `src/do-canh.mjs`. Ảnh thật để nhìn theo nằm trong `anh-mau/`, hình đã duyệt trong `hinh-duyet/`.

Mốc từng câu nằm ở `src/loi.mjs`. Phóng tác từ chuyện dân gian Cao Bằng.

## Dựng lại

`python scripts/cat-giong.py` (cắt giọng), `npm run tieng` (trộn tiếng, phụ đề), `npm run xuat` (dựng khung, ghép phim ra `ban-nhap/`). Xem nhanh: `node scripts/xem-moc.mjs ten 6 330 0 8.5 20.6`.
