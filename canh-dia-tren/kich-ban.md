# Sân khấu làng giấy bản Dìa Trên

Trạng thái: **ảnh tĩnh lần 2 đã chụp (`hinh-duyet/lan-2/`), dựng lại theo clip làm giấy thật, chờ duyệt.** Có clip nháp 8 giây ở ván băm, chưa có lời.

Mức dựng đã chọn: làng, núi, ruộng dựng đơn giản; cụm xưởng giấy và ngõ chuối dựng kỹ.

## Bảy chỗ diễn (tên trong `MOC`, `src/dia-tren.mjs`)

| Chỗ | Tên | Nam làm gì |
|---|---|---|
| Cổng gỗ, đường vào làng | `cong` | Gánh mắm tới, vẫy tay |
| Bờ ruộng lúa vàng | `ruong` | Đứng dang tay, thấy cả làng và núi |
| Ngõ chuối | `ngo` | Tàu lá quệt mặt, gà chạy trước mặt |
| Ván băm vỏ cây | `bam` | Bà ngồi băm đều tay bằng dùi gỗ dẹt, Nam vung quá đà, xơ vỏ cây mắc đầy đầu |
| Lán máng giấy | `mang` | Lắc khuôn quá tay, giấy thủng |
| Giàn ép treo đá | `ep` | Ngồi lên đòn ép, làm cục đá thứ tư |
| Tường phơi giấy | `tuong` | Bị dán lẫn giữa hàng giấy, chỉ hở đôi mắt |

## Chỗ tự đoán, chưa có hình thật để theo

- Vị trí cổng (kiểu cổng và biển đã theo clip thật).
- Cây dướng giữa sân xưởng, chỗ đặt ván băm, giàn ép và tường phơi trong sân.
- Khuôn seo: đang làm một tờ dài, khuôn thật ra hai tờ một lần.

## Nhắc khi viết lời

Trò cười rơi vào Nam, không rơi vào nghề, người làng hay giấy cúng. Không nêu tên người thật, giá tiền, số hộ, tuổi nghề.

## Clip nháp 8 giây ở ván băm (15fps, chưa có lời)

Ý của người duyệt: bà băm đều, Nam băm thật lực, xong bị mỏi tay.

| Giây | Hình |
|---|---|
| 0 tới 2,5 | Hai người cùng băm: bà gõ nhịp cách đều, Nam nện như bổ củi, xơ bắn tung |
| 2,5 tới 4,4 | Cận Nam nện dồn dập, xơ mắc đầy đầu, mồ hôi văng |
| 4,4 tới 5,6 | Nam nhấc dùi run bần bật, tuột tay, dùi rơi xuống ván |
| 5,6 tới 8 | Hai tay Nam rũ xuống, bóp cánh tay; bà cười, vẫn băm đúng nhịp cũ |

Dựng: `node scripts/quay-thu.mjs phan 0 120`, `python scripts/tieng-quay.py`, `bash scripts/ghep-quay.sh`. Nhịp đập nằm ở `NHIP_BA`, `NHIP_NAM` trong `src/quay-thu.mjs`, tiếng dùng đúng các mốc đó.

## Chụp ảnh

`node scripts/chup.mjs <tên> 1080x1920 <góc> [góc...]`, góc: toan cong ruong ngo bam mang ep tuong xuong. Đặt `NET=2` để ra ảnh nét gấp đôi.
