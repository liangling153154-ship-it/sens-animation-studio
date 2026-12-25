# Thác Bản Giốc và sông Quây Sơn, sân khấu 3D cho anh Nam

Cuối tháng 9, thác đầy mà nước vẫn xanh ngọc, 9, 10 giờ sáng. Một mô hình thác duy nhất, xem được từ dưới bãi lẫn từ tầng 2. Vị trí mép thác, bờ sông, bãi, cột mốc, đường lên đọc theo ảnh vệ tinh; dáng núi và cây làm tròn cho hợp phim. Tình trạng: có ảnh tĩnh trong `hinh-duyet/` và clip nháp 15 giây 15fps, **chờ duyệt clip**.

## Chỗ cho Nam diễn

| Góc | Chỗ | Hợp với |
|---|---|---|
| `bai` | Bãi sỏi trước thác | Lần đầu thấy thác |
| `be` | Mũi bè, nhìn thẳng vào màn nước, mặc áo phao | Bè tiến sát thác |
| `bemat` | Trên bè, quay mặt về máy | Nói chuyện với khán giả |
| `moc` | Trên bệ cột mốc 836 (2), sau lưng là bậc đá và thác | Chào khách; không trèo, không đùa trên cột mốc |
| `saumoc`, `chanbac` | Lối vòng bên trái bệ mốc ra chân bậc, không có Nam | Chỉ đường lên tầng 2 |
| `duong` | Đoạn bậc dốc nhất trên lối lên tầng 2, dây leo vòng qua đầu | Nam mệt, thở dốc |
| `bac1`, `bac3` | Đoạn bậc đầu, đoạn bậc cuối, không có Nam | Câu nối cảnh |
| `honho` | Hồ nước nhỏ cạnh lối đi, dòng nước mảnh đổ xuống | Nghỉ chân, chỉ cho khách xem |
| `duongphang` | Đường lát đá phẳng dẫn thẳng ra thác | Nghe tiếng thác, chạy ào ra |
| `tang2` | Lan can tầng 2, nhìn ra thác | Phần thưởng sau khi leo |
| `mat` | Lan can tầng 2, quay mặt về máy | Nói chuyện với khán giả |
| `toan` | Từ trên cao, thấy sông, hai tầng thác, bãi | Câu mở cảnh |
| `songtren` | Sông Quây Sơn trên thác, uốn từ tây bắc về, chia nhánh, qua ghềnh | Kể chuyện dòng sông |
| `songxuoi` | Sông Quây Sơn dưới thác, xuôi đông nam | Kết cảnh, chuyển cảnh |

## Lối lên tầng 2

Dựng theo clip quay thật, người quay đi hết khoảng 4 phút. **Mấu chốt: lối lên nằm ngay sau cột mốc.** Đi dọc bên trái bệ mốc, rẽ phải ra sau lưng bệ, chân bậc ở bên trái, leo thẳng vào rừng, sông ở bên phải. Đường gồm ba đoạn bậc đá trát vữa, hai bên có gờ xi măng và lan can giả cành cây. Tới đỉnh dốc rẽ phải, xuống bậc, qua hồ nước nhỏ bên trái, qua cầu nhỏ lát ván tay vịn xanh, rồi đường lát đá phẳng ra thẳng chỗ ngắm. Trong mô hình lối này dài khoảng 105 m, có lẽ ngắn hơn ngoài đời.

## Clip nháp 15 giây, 15fps, chưa có lời

| Giây | Cảnh |
|---|---|
| 0 đến 2 | Bè lướt tới màn nước, Nam nhảy cẫng ở mũi bè |
| 2 đến 4,4 | Cạnh bệ cột mốc, Nam chỉ bậc đá sau lưng rồi chạy vòng ra |
| 4,4 đến 6,4 | Đoạn bậc đầu, Nam phăm phăm, giơ ngón cái, phía dưới là cột mốc và cờ |
| 6,4 đến 9,2 | Đoạn dốc nhất, Nam bám lan can thở dốc, ngẩng lên thấy còn dài |
| 9,2 đến 10,6 | Qua hồ nhỏ, chỉ cho khán giả xem |
| 10,6 đến 12 | Chạy ào trên đường lát đá phẳng |
| 12 đến 15 | Tới lan can tầng 2, thác mở ra |

Vẽ lại: `node scripts/quay-thu.mjs phan 0 225`, `python scripts/tieng-quay.py`, `bash scripts/ghep-quay.sh`.

## Dùng lại trong phim khác

```js
import { sanKhauBanGioc, banGioc, matBuoc, MOC, aoPhao, yaw } from '/canh-ban-gioc/src/ban-gioc.mjs';
const SK = sanKhauBanGioc('sang'), BG = banGioc(SK.S, renderer), AP = aoPhao(nam);
nam.dat(matBuoc, MOC.ngam.x, MOC.ngam.z, MOC.ngam.yaw); // lan can tầng 2, mặt về thác
BG.datBe(0, -60, -94, 316);                             // bè trống số 0: x, z, hướng mũi theo la bàn
const [x, z] = BG.tren(0, 0, 3.75);                     // một điểm trên bè: lệch ngang, dọc về phía mũi
AP.mac(true);                                           // mặc áo phao, tự cất ba lô; mac(false) để cởi
BG.truocVe(renderer, cam, t);                           // gọi ngay trước mỗi lần vẽ
```

Quanh thác có làn sương rất nhẹ, tự trôi theo `t`. Chỉnh đậm nhạt bằng `BG.suong(k)`: 1 là mặc định, 0 là tắt, 1.5 là dày hơn.

`taiLen(s, t)` cho điểm cách chân dốc `s` mét, lệch phải `t` mét; `yDoc(s)` là độ cao thân người đi êm, `yBac(s)` là mặt bậc thật. Dáng leo bậc mẫu nằm trong `src/quay-thu.mjs` (`dungLen`, `chanBac`). Mẫu đặt dáng Nam nằm trong `src/phim.mjs`, bảng `GOC`.

Chụp ảnh thử: `npm ci` rồi `node scripts/chup.mjs thu 1080x1920 bai tang2` (ảnh ra ở `ban-nhap/`; thêm `NET=2` phía trước để nét gấp đôi).

## Giữ đúng khi viết lời

- Thác chính chung hai nước, thác phụ nằm trọn bên Việt Nam. Không nói cả thác là của một nước.
- Nam và bè chỉ ở nửa sông phía Việt Nam, không bước sang bờ bên kia. Trên bè luôn mặc áo phao.

## Chỗ áng chừng, chưa đo hoặc chưa hỏi

- **Lối lên tầng 2**: đúng thứ tự và vật liệu như clip, còn số bậc, chiều dài, độ cao đỉnh dốc và chỗ đặt hồ nhỏ là áng chừng.
- **Cột mốc**: đặt theo cái bệ nhìn thấy trên ảnh vệ tinh, không theo ghim Google (ghim lệch về phía bắc khoảng 12 m). Kích thước bệ, số cọc và chỗ cắm cờ là ước theo clip.
- Chiều cao từng bậc thác (13 m và 19 m so với mặt sông dưới) và cao độ khúc sông trên thác là ước theo ảnh.
- Chỗ từng cây, hình lan can, chữ trên bè là đặt theo ý phim.
- Bản đồ gốc chỉ dùng để nhìn theo; không có ảnh thật nào dán vào mô hình.
- Chưa làm: ruộng lúa, chùa, làng, trạm kiểm soát và cầu bắc qua sông phía trên thác.
