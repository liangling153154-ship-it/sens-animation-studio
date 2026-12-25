# Bối cảnh Ngọc Côn (thung lũng sông Quây Sơn) và đường leo lên điểm ngắm

Bối cảnh 3D dùng lại cho phim sau. Chưa có kịch bản. Ảnh duyệt trong `hinh-duyet/`, CHỜ DUYỆT.

## Dựng theo dữ liệu thật
- Gốc toạ độ: điểm ngắm 22.9242795, 106.5373654 (Pa Phi Viewpoint). 1 đơn vị = 1 mét, +X đông, -Z bắc, y = 0 là mặt ruộng.
- Đường leo: 375 m, lên cao khoảng 94 m, đúng tuyến trên OpenStreetMap. Chân ở phía tây bắc, cạnh đường bê tông.
- Sông, đường, vị trí làng: OpenStreetMap và đo trên ảnh 360. Cao độ: SRTM 30 m.
- Số la bàn trong tên ảnh 360 SAI: hướng thật = số ghi + khoảng 115 độ.
- Tự sáng tác: hình từng ngôi nhà, thửa ruộng, chóp núi nhọn (SRTM làm mòn đỉnh), màu lúa, đá ở đoạn giữa và đoạn dưới (ảnh chỉ chụp ở đỉnh).
- Người dùng dặn (2026-12-24): đường leo "toàn đá lởm chởm, ko phải bậc thang, đá vôi á".

## Vòng 2 (2026-12-25): theo hai video thật người dùng gửi
Yêu cầu: "làm giống và đẹp hơn, các video hoạt hình này cần phải lấy được cảm tình của khách du lịch". Rút ra từ video và đã làm:
- Nắng sớm ngược sáng, núi thành nhiều lớp lam mờ dần, sương vắt ngang chân núi (`khi-troi.mjs`); bình minh mặt trời lên giữa các tháp đá.
- Lúa xanh mướt bờ uốn cong, sông soi gương len giữa tre (`nuoc.mjs`, `thung-lung.mjs`); hai hòn núi lẻ giữa đồng và các tháp đá đặt đúng hướng đo trên video (`NUI_SOT`).
- Đường leo: đá vôi sẫm tròn mòn và tảng tai mèo có rãnh, lối giẫm nhạt màu lọt đất hồng, cây ép sát hai bên (`da.mjs`, `duong-leo.mjs`).
- Mỏm đá đứng ngắm dưới tán cây (`MOC.dungDa`): khung hình nhận diện của Ngọc Côn.
- Sống động: cò trắng, khói bếp, bè tre, người đội nón, trâu (`song-dong.mjs`). Người, trâu phóng to 1,7 đến 1,9 lần để nhìn thấy từ trên cao.
Hai video là của người khác, chỉ để nhìn, không cắt vào phim, không đưa lên GitHub.

## Clip quay thử (2026-12-25), 15 fps, chưa có lời
Bản 1 (8 giây) người dùng góp ý: leo thật hết 15 phút, xem lại cho hợp lý. Đường đã dựng dài 375 m, tổng leo 113 m, tính ra 15,4 phút nên khớp; nhưng clip cho Nam đi nhanh gấp 3 đến 4 lần và không thấy thời gian trôi.
Bản 2 (10 giây), người dùng chọn chia 3 chặng, có nhãn vàng "PHÚT n" với đồng hồ quét:
| Giây | Cảnh |
|---|---|
| 0 đến 1,6 | PHÚT 1: hăng hái, giơ ngón cái, trời xanh tối (u = 0,14) |
| 1,6 đến 4,1 | PHÚT 8: chống tay lên gối mà bước, trượt chân, mồ hôi văng (u = 0,58) |
| 4,1 đến 5,9 | PHÚT 15: bò bốn chi, phía sau là đường mòn hun hút (u = 0,74, chỗ dốc nhất) |
| 5,9 đến 7,1 | Lên đỉnh, gục đầu thở, ngẩng lên thì nắng hắt vào mặt |
| 7,1 đến 10 | Mặt trời nhô khỏi các tháp đá, Nam nhảy lên giơ tay |

Hình: `src/thu-leo.mjs` (`window.khung(t, …)`; dáng: `leo(s)` đi dốc, `goi()` chỗ đặt tay lên gối, `boDang()` bò; `nhan()` nhãn phút; `tron(k)` trộn trời). Vẽ: `node scripts/thu-leo.mjs phan 0 50` (chia ba phần chạy song song), tiếng: `python scripts/tieng-leo.py`, ghép: `bash scripts/ghep-leo.sh`, đo độ giật: `python scripts/do-giat.py`.
Máy quay chạy trên đường leo thì dùng `duong(s)` (đã làm mượt) và đi thẳng giữa hai điểm; đừng lấy `dat()` làm độ cao máy vì nó nhảy từng nấc, hình sẽ giật.
Tiếng: gió, chim, bước chân, sỏi, hơi thở, đồng hồ, nền hoà âm và sáo đều tự tổng hợp, không có nhạc của người khác.
Chưa rõ, đang chờ người dùng: theo bản đồ, 40 m cuối đường đi xuống 18 m mới tới mỏm đá; ngoài đời có đúng vậy không.

## Dùng trong phim khác
```js
import { sanKhauNgocCon, ngocCon, duongLeo, matBuoc, MOC, DAI_LEO } from '/canh-ngoc-con/src/ngoc-con.mjs';
const SK = sanKhauNgocCon('som');           // trời: 'som' | 'binhminh' | 'nang'; đổi giữa phim: SK.doi('binhminh')
const NC = ngocCon(SK.S, renderer, { mua: 'lua' });   // 'lua' xanh mướt | 'nuocdo' mùa nước đổ
const p = duongLeo(0.5);                    // 0 = chân núi, 1 = điểm ngắm
nam.dat(matBuoc, p.x, p.z, p.yaw);          // chân giẫm lên đá
nam.di(0.5 * DAI_LEO);                      // quãng đường đã đi, bàn chân không trượt
NC.truocVe(renderer, cam, t);               // BẮT BUỘC trước mỗi lần vẽ: nước soi gương, sương, cò, khói theo giây t
renderer.render(SK.S, cam);
```
`MOC`: chanNui, diemNgam, gheDa (đá ngồi), dungDa (đá đứng ngắm), cayCo, xom, langLon. Góc máy, đèn bóng mẫu: `src/phim.mjs`.
Thêm 'canh-ngoc-con' và 'canh-deo-ma-phuc' (lấy bóng hai tầng) vào danh sách `allowed` của máy chụp ở tập mới.

## Chụp thử
`NET=2 node scripts/chup.mjs <tên> 1080x1920 thung dungda sang moc lung giua da chan` hoặc `1920x1080 ngam bay duong bando` (khoảng 15 giây).

## Ghi công
Dữ liệu bản đồ © OpenStreetMap contributors (ODbL): phải ghi khi đăng phim có cảnh này. Độ cao: NASA SRTM.
Ảnh trong `tham-khao/` (Rahul Bhujade, Google Maps) chỉ để nhìn, không dán lên mô hình, không đưa lên GitHub.
