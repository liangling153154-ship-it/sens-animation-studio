# Đồi cỏ Ba Quáng, sân khấu 3D cho anh Nam

Đồi cỏ có sống đất chạy giữa trời, đỉnh nón phía xa, dãy lều và nhà sàn mái đỏ ở yên đồi. Đổi được hai mùa: cỏ xanh và cỏ cháy. Tình trạng: 7 ảnh toàn cảnh, 8 ảnh nhà sàn trong `hinh-duyet/` và một clip nháp 8 giây 15fps, **chờ duyệt**.

## Chỗ cho Nam diễn

| Góc | Chỗ | Hợp với |
|---|---|---|
| `ngam` | Bãi ngắm, nhìn thẳng đỉnh nón | Khoảnh khắc "tới rồi" |
| `cochay` | Đồi cỏ cao mùa cỏ cháy, ngựa trắng đứng cạnh | Kể mùa vàng |
| `duong` | Lối mòn lên đồi, Nam ngồi thở, ngựa đi qua | Đùa chuyện leo dốc |
| `song` | Từ trên cao, thấy sống đồi, lối mòn, nhà sàn phía xa | Câu mở cảnh |
| `leu` | Cọc biển gỗ, dãy lều và nhà sàn phía sau | Giới thiệu chỗ cắm trại |
| `hoanghon` | Bàn ghế gỗ ngoài bãi, trời hoàng hôn | Đoạn lắng |
| `may` | Bãi ngắm trên biển mây lúc bình minh | Phần thưởng dậy sớm |
| `nha`, `toannha` | Trước mặt tiền nhà sàn (dọc và ngang) | Tới nơi nghỉ |
| `hien` | Hiên có lan can, bàn cà phê | Nói chuyện với khán giả |
| `lodau`, `gac` | Nam ló đầu ở cửa sổ gác; từ gác nhìn qua mái ngói ra dãy lều | Sáng ngủ dậy |
| `vong` | Võng dưới gầm sàn, con ngựa dòm | Đùa ngủ quên |
| `dai` | Sàn gỗ ngắm cảnh, ghế gỗ, dây đèn | Ngắm hoàng hôn |
| `chieu` | Chân cầu thang lúc chập tối, nhà lên đèn | Kết cảnh |

## Dùng lại trong phim khác

```js
import { sanKhauBaQuang, baQuang, matBuoc, MOC, MOC_NHA, yaw } from '/canh-ba-quang/src/ba-quang.mjs';
const SK = sanKhauBaQuang('xanh'), BQ = baQuang(SK.S); // trời: xanh, vang, hoanghon, binhminh
BQ.mua(1);                                              // 0 cỏ xanh, 1 cỏ cháy
BQ.den(1);                                              // đèn nhà sàn, 0 là tắt
nam.dat(matBuoc, MOC.ngam.x, MOC.ngam.z, MOC.ngam.yaw); // bãi ngắm, nhìn đỉnh nón
const h = MOC_NHA.hien; nam.dat(h.dung, h.x, h.z, h.yaw); // trên hiên; còn cua, dai, gac, vong, chan
BQ.truocVe(t);                                          // gọi trước mỗi lần vẽ
```

Mẫu đặt dáng Nam và ngựa nằm trong `src/phim.mjs`, bảng `GOC`. Nhà sàn ở `src/nha-san.mjs`, ngựa ở `src/ngua.mjs`, cỏ ở `src/co.mjs`.

Chụp ảnh thử: `npm ci` rồi `node scripts/chup.mjs thu 1080x1920 ngam nha` (ảnh ra ở `ban-nhap/`; thêm `NET=2` phía trước để nét gấp đôi).

## Clip nháp 8 giây, 15fps, chưa có lời

Nam bò bốn chi lên dốc, ngựa trắng thong thả vượt qua, Nam ngồi phịch, rồi lên đỉnh thì mở ra toàn cảnh. Vẽ lại: `node scripts/quay-thu.mjs phan 0 120`, `python scripts/tieng-quay.py`, `bash scripts/ghep-quay.sh`.

## Chỗ chưa đúng hoặc tự đoán

- **Vách đá và dãy lều đang ngược bên so với ngoài đời.** Đi từ lối mòn vào: ngoài đời vách ở bên trái, lều ở bên phải. Chưa sửa.
- Nhà sàn: dáng mái, hiên, dải cửa sổ gác, sàn gỗ theo ảnh thật; cầu thang, võng, củi, ngô treo, đèn tre, quầy cà phê, đàn gà và bên trong gác là tự thêm.
- Khoảng cách giữa các chỗ đọc theo clip, chưa đo.

## Giữ đúng khi viết lời

Biển gỗ và biển trên nhà không ghi tên quán thật. Không nêu tên người thật, giá tiền.
