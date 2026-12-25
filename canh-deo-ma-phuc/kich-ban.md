# Cảnh anh Nam chạy xe máy qua chân đèo Mã Phục (QL3, Cao Bằng)

Dọc 9:16, 6–8 giây. Hiện mới có hai ảnh thử trong `hinh-duyet/`, chờ duyệt rồi mới dựng chuyển động.

## Chuyển động đã đặt
1. Máy thấp giữa đường, nhìn về Tây Nam, Nam đội mũ bảo hiểm chạy từ xa tới.
2. Xe vụt qua, máy lia theo, lộ vách đá khổng lồ, Nam bé tí bên dưới (góc "duong").
3. Máy bay lên sau lưng Nam, thấy con đường chạy thẳng về phía đèo (góc "cao").

Duyệt xong mới làm tiếp, xuất nháp 15 hình/giây, chưa xuất 30.

## Bản đồ
- 1 đơn vị = 1 mét. Đường chạy theo trục Z, về phía đèo (Đông Bắc) là -Z. Vách đá ở -X, ruộng và dãy răng cưa ở +X.
- Gốc toạ độ là chỗ xe Google đứng chụp; ảnh cô gái đứng ở z = 110.
- Mảng đá cam đặt bằng cách chiếu từ đúng hai chỗ đứng đó (`MANG` trong `src/phong-canh.mjs`: hướng, độ cao, bề rộng tính bằng độ).
- Chưa dựng: phía sau lưng (Tây Nam) với quả núi tròn có mảng đá cam và xóm nhà thấp.

## Tệp
- `src/dia-hinh.mjs` đường, thửa ruộng, cao độ. `src/nui-da.mjs` vách đá, dãy núi xa. `src/cay-ruong.mjs` cây, ruộng. `src/do-dac.mjs` nhà, cột điện. `src/troi.mjs` trời, nắng, bóng. `src/phong-canh.mjs` ghép tất cả. `src/phim.mjs` Nam, xe, góc máy.
- Nhân vật, xe và bộ đồ nghề dựng cảnh lấy từ các tập trước, chỉ đọc.

## Chụp thử
`NET=2 node scripts/chup.mjs <tên> 1080 duong cao` → `ban-nhap/<tên>-duong.jpg`, `ban-nhap/<tên>-cao.jpg`.
Góc bất kỳ: `GOI='{"cam":[x,y,z],"nhin":[x,y,z],"fov":70}' node scripts/chup.mjs <tên> 540 tuy`.

Ảnh Google và ảnh cô gái trong `anh-mau/` chỉ để nhìn, không dán lên mô hình, không đưa lên GitHub.

## Đổi hướng
Đổi hướng (2026-12-24): người dùng chê hai ảnh thử đầu "giống thật quá", muốn sáng tác cho hợp thị hiếu nhưng "làm phiên phiến thôi, người ta nhận diện đc là đc, bạn làm rộng quá". Hai bên đường chỉ còn ruộng dong riềng: "ko đỏ quá, thấp thấp thôi, đường cao hơn" (nền lá xanh, lác đác hoa đỏ). Đã bỏ mạ, ngô, bùn, nhà, dây điện. Ảnh thử mới: `hinh-duyet/3_Dong-rieng.jpg` (góc "rieng2"), CHỜ DUYỆT. Ý trâu đi bộ vượt xe Nam mới là đề xuất, chưa được chốt. Mã bản giống thật: `phien-ban/anh-thu-1-giong-that/`.

Nháp 1 (2026-12-24): người dùng xem ảnh dong riềng, bảo "núi ở gần hơi chi tiết quá, giảm độ chi tiết, nó mới hài hơn", rồi đặt clip 5 giây 15fps Nam đi đường, 2-3 góc quay. Đã làm: núi và cây thành khối tròn "súp lơ", đá phiến to; 3 góc (0-2,05 máy thấp Nam vụt qua; 2,05-3,5 cận mặt há mồm; 3,5-5 bay lên sau lưng). Không có trâu (chưa ai chốt). Tệp: `exported-videos/Deo-Ma-Phuc/Deo-Ma-Phuc-nhap1-15fps.mp4`, CHỜ DUYỆT, chưa xuất 30fps. Dựng lại: `python scripts/tieng.py`, `node scripts/xuat.mjs` (khoảng 90 giây; `CHI=31-52` dựng lại vài khung).

Ghép vào tập Đập nhím (2026-12-24): người dùng bảo "Camera shake nhiều quá, thêm 1 đoạn khoảng 3s đầu video hạt dẻ, bạn chỉnh màu cho hợp". Tôi hiểu là ghép 3 giây cảnh đèo vào đầu video "Đập nhím" (chưa được xác nhận cách hiểu này). Đã làm V6 = 3 giây (cận mặt 1,2 s, sau lưng 1,8 s; máy trượt êm, không nảy, không lia) + V5 nguyên vẹn. Màu trời, nắng, cây lấy theo vườn dẻ V5. Tệp: `exported-videos/Dap-Nhim/Dap-Nhim_V6_VN_9x16_56s_15fps_draft.mp4`, CHỜ DUYỆT, chưa xuất 30fps. Mã clip 5 giây: `phien-ban/nhap-1-5-giay/`. Dựng lại: `node scripts/xuat.mjs`, `python scripts/tieng-mo.py`, `node scripts/ghep-v6.mjs`.
