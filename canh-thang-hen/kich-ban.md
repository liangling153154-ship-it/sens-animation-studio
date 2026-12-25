# Hồ Thang Hen, sân khấu 3D cho anh Nam

Tháng 9, hồ đầy nước, 9 giờ sáng. Đường bờ, vị trí núi, bè, khúc cua lấy theo số đo trên ảnh vệ tinh; dáng núi và cây làm tròn cho hợp phim. Tình trạng: đã có ảnh tĩnh và clip quay thử 8 giây lúc hoàng hôn, **chờ duyệt**.

## Chỗ cho Nam diễn

| Góc | Chỗ | Hợp với |
|---|---|---|
| `be` | Đầu bè tre, nhìn ra tháp đá | Lần đầu thấy hồ, hét "đẹp quá" |
| `matcuoi` | Trên bè, quay mặt về máy, sau lưng là nhà sàn | Nói chuyện với khán giả |
| `vom` | Dưới vòm cành lá trên lối đá men hồ | Chụp ảnh, chào khách |
| `baico` | Xích đu gỗ trên bãi cỏ (ghế đung đưa được) | Nghỉ chân, ngồi ngắm |
| `thuyen` | Thuyền gỗ có mái, đặt được ở bất kỳ đâu trên hồ | Đi dạo hồ, trò hài trên nước |
| `cua` | Khúc cua đường bê tông, có xe máy và mũ | Vừa đi xe tới, dừng lại ngắm |
| `toancanh` | Từ trên cao | Câu mở cảnh |

Có ba kiểu trời, đổi bằng `SK.doi(tên)`: `sang` (9 giờ sáng), `chieu` (nắng vàng), `hoanghon` (mặt trời lặn ở khe núi chữ V, vệt nắng vàng trên nước; góc xem: `hhbe`, `hhcua`, `hhdu`, `hhmat`, `hhthuyen`, `hhtoan`).

## Dùng lại trong phim khác

```js
import { sanKhauThangHen, thangHen, matBuoc, MOC, trenBe, yaw } from '/canh-thang-hen/src/thang-hen.mjs';
const SK = sanKhauThangHen('sang'), TH = thangHen(SK.S, renderer);
nam.dat(matBuoc, ...trenBe(6), MOC.be.yaw);   // đứng trên bè, mặt về tháp đá
TH.thuyen.dat(-62, -48, 150);                 // đưa thuyền ra giữa hồ, mũi về hướng 150°
TH.truocVe(renderer, cam, t);                 // gọi ngay trước mỗi lần vẽ (mặt nước soi bóng, thuyền, chim, cờ)
TH.truocVe(renderer, cam, t, 0.15 * Math.sin(t * 2)); // như trên, kèm xích đu đang đu
```

Mẫu đặt dáng Nam cho từng chỗ nằm trong `src/phim.mjs`, bảng `GOC`.

Chụp ảnh thử: `npm ci` rồi `node scripts/chup.mjs thu 1080x1920 be cua` (ảnh ra ở `ban-nhap/`).

## Clip quay thử lúc hoàng hôn (8 giây, 15fps, không lời)

| Giây | Cảnh |
|---|---|
| 0 – 1,45 | Nam đi xe tới khúc cua, phanh lại |
| 1,45 – 2,6 | Cận mặt, mắt sáng sao, há miệng |
| 2,6 – 5,3 | Giơ hai tay chạy ào ra bè, suýt ngã xuống hồ, quay lại gãi đầu |
| 5,3 – 8 | Ngồi thuyền, mặc áo phao, vẫy tay, máy lùi ra |

Làm lại: `python scripts/tieng-quay.py`, rồi `node scripts/quay-thu.mjs phan 0 40`, `phan 40 80`, `phan 80 120` (chạy cùng lúc được), rồi `bash scripts/ghep-quay.sh`. Xem nhanh vài khung: `node scripts/quay-thu.mjs xem ten 0.5 3 6`. Tiếng: tự tổng hợp và lấy lại từ tập 4.

## Chỗ làm theo ý phim, không đúng y thực tế

- Mặt bè xếp cây tre tròn chạy dọc cho đẹp hình; ngoài đời là ván tre thô.
- Chữ trắng trên núi chỉ ghi "HỒ THANG HEN", phần chữ còn lại chưa đọc chắc được.
- Số nhà sàn, số lều và chỗ đặt xích đu, vòm cành lá là áng chừng, không đo.
- Trời `hoanghon` đặt mặt trời ở hướng 303° cho lọt đúng khe núi. Ngoài đời, ngay cả giữa hè mặt trời cũng lặn lệch sang trái chừng 10°, tháng 9 thì lệch hơn 30°.
