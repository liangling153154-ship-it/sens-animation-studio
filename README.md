# Sen's Animation Studio

Mã nguồn phim hoạt hình low-poly "anh Nam" của Sen's Homestay (Cao Bằng), dựng bằng three.js.
Kho này chỉ có mã nguồn, mô hình 3D và âm thanh cần để dựng phim. Video đã xuất không nằm ở đây; chạy các lệnh bên dưới để dựng lại.

| Thư mục | Nội dung |
|---|---|
| `tap-1-nguon/` | Tập 1: mẹo đi xe máy ở Cao Bằng (dự án HyperFrames). **Chỉ đọc**, vì tập Mắt Thần dùng lại xe, homestay, phông chữ và âm thanh ở đây |
| `tap-2-mac-kham/` | Tập 2 "Anh bán mắm và quả mắc kham" (V6, 58,6 giây): kịch bản, nhân vật, cảnh, giọng đọc, lệnh xuất phim |
| `tap-3-mat-than/` | Tập "Đi núi Mắt Thần mà không về được?": nhân vật, cảnh, chữ, giọng đọc, lệnh xuất phim |
| `tap-4-dap-nhim/` | Tập hạt dẻ "Đập nhím" (V7, 57,3 giây): vườn dẻ Trùng Khánh, ông bà, trâu, đoạn kết nhà Sen's |
| `tap-6-phong-chill/` | Tập 6 (23,2 giây): anh Nam và trâu nằm lì trong phòng Sen's xem máy chiếu; mô hình phòng gỗ thông dùng lại được. Bản xem thử, chờ duyệt |
| `tap-7-lang-giay/` | Tập 7 "Anh Nam nghỉ việc, lên đây làm gì?" (58,8 giây): Nam ra làng giấy Dìa Trên đập vỏ cây, seo giấy, khâu sổ cùng bà; bối cảnh lấy từ `canh-dia-tren/`. Đã duyệt |
| `tap-8-phong-cam/` | Tập 8 (26,8 giây): anh Nam và bé nghé nằm phòng tường cam xem máy chiếu; mô hình phòng cam, bé nghé, bộ làm mượt nhân vật. Bản xem thử, chờ duyệt |
| `canh-ngoc-con/` | Cảnh thung lũng Ngọc Côn theo bản đồ thật, đường leo đá vôi, mỏm ngắm bình minh; kèm clip thử 10 giây Nam leo núi |
| `canh-deo-ma-phuc/` | Cảnh chân đèo Mã Phục, đường giữa ruộng dong riềng. Cảnh Ngọc Côn dùng phần nắng và bóng ở đây |
| `canh-thang-hen/` | Hồ Thang Hen: bè tre, thuyền, xích đu, vòm lá, khúc cua; trời sáng, chiều, hoàng hôn; kèm clip thử 8 giây |
| `canh-ban-gioc/` | Thác Bản Giốc và sông Quây Sơn: bãi sỏi, bè, cột mốc 836 (2), bậc đá lên tầng 2 ngay sau cột mốc, hồ nhỏ, chỗ ngắm tầng 2; kèm clip thử 15 giây |
| `canh-dia-tren/` | Làng giấy bản Dìa Trên: cổng làng, ruộng lúa, ngõ chuối, xưởng giấy (băm vỏ cây, máng giấy, giàn ép, tường phơi); kèm clip thử 8 giây |
| `canh-ba-quang/` | Đồi cỏ Ba Quáng hai mùa cỏ: lối mòn, dãy lều, ngựa trắng, biển mây, nhà sàn mái đỏ có hiên, gác, sàn ngắm; kèm clip thử 8 giây |
| `thu-vien-cao-bang/` | Thư viện cảnh Cao Bằng: mã dựng cảnh (`src/`) và 8 mô hình `.glb` |

**Giữ nguyên tên và vị trí các thư mục này.** Mã nguồn gọi chéo nhau theo đúng các đường dẫn đó.

## Cài đặt trên máy mới

Cần có:
- [Node.js](https://nodejs.org) 22 trở lên
- Google Chrome hoặc Microsoft Edge (cài ở chỗ lạ thì đặt biến môi trường `CHROME_PATH`)
- [ffmpeg](https://ffmpeg.org) 7 trở lên, gõ được `ffmpeg` trong cửa sổ lệnh

```powershell
git clone https://github.com/liangling153154-ship-it/sens-animation-studio.git
cd sens-animation-studio/tap-3-mat-than
npm ci
npm run homestay
```

`npm run homestay` dựng sẵn cảnh homestay cuối phim. Phải chạy một lần trước các lệnh khác.

## Dựng tập Mắc Kham

Cần thêm [Python](https://www.python.org) 3 và `numpy` (`pip install numpy`).

```powershell
cd tap-2-mac-kham
npm ci
npm run tieng
npm run xuat
```

`npm run xuat` ra phim nháp 15 khung/giây ở `ban-nhap/phim-15fps.mp4`; bản 30 khung/giây là `npm run xuat -- 30`. Kịch bản ở `kich-ban.md`, lời và mốc giây ở `src/loi.mjs`, diễn biến và góc máy ở `src/phim.mjs`, thác Bản Giốc và suối Lê-nin ở `src/thac-suoi.mjs`, nhạc và tiếng động ở `scripts/tron-tieng.py`.

## Dựng tập hạt dẻ "Đập nhím"

```powershell
cd tap-4-dap-nhim
npm ci
npm run tieng
npm run xuat
```

`npm run tieng` trộn tiếng cả phim (V7). `npm run xuat` ra `ban-nhap/phim-15fps.mp4`. Xem nhanh vài khung: `node scripts/xem-moc.mjs thu 6 330 0 8.5 20.6 55`. Kịch bản ở `kich-ban.md`, mốc từng câu ở `src/loi.mjs`, góc máy ở `src/phim.mjs`.

Dùng lại cho tập mới: nhà Sen's `src/nha.mjs`, vườn dẻ `src/vuon-de.mjs`, ông bà và khách `src/nguoi.mjs`. Giọng Nam nói "À lối nỏ!" đã duyệt là `giong/n9.wav`; nói gọn, liền một hơi, nhấn vào "lối".

## Dựng hai tập phòng Sen's (tập 6, tập 8)

```powershell
cd tap-8-phong-cam      # hoặc tap-6-phong-chill
npm install
npm run tieng
npm run xuat -- 15 1
```

Cần Python và `numpy` như tập Mắc Kham. Phim nháp ra ở `ban-nhap/phim-15fps.mp4`; số thứ hai là số Chrome chạy cùng lúc, máy yếu để 1. Xem nhanh vài khung: `node scripts/xem-moc.mjs thu 3 400 0.9 5.3 12.7`. Hình trên màn chiếu đã dựng sẵn trong `phim-chieu/`.

Dùng lại cho tập mới: phòng cam `tap-8-phong-cam/src/phong.mjs`, bé nghé `src/nghe.mjs`, bộ làm mượt `src/muot.mjs` (gọi `lamMuot(THREE, nam.group)` sau khi nhân vật vào dáng, không phải sửa tệp nhân vật); phòng gỗ thông `tap-6-phong-chill/src/phong.mjs`.

## Dựng tập làng giấy (tập 7)

```powershell
cd tap-7-lang-giay
npm install
npm run tieng
npm run xuat -- 15 1
```

Cần Python và `numpy` như tập Mắc Kham. Phim nháp ra ở `ban-nhap/phim-15fps.mp4`; bản đăng là `npm run xuat -- 30 1`. Xem nhanh vài khung: `node scripts/xem-moc.mjs thu 6 330 0.5 4 10 24 32 57`. Lời và mốc giây ở `src/loi.mjs`, đoạn mở và đoạn kết trước nhà Sen's ở `src/sen.mjs`, đoạn qua đèo ở `src/deo.mjs`, các cảnh trong làng ở `src/lang.mjs`, chữ ở `src/chu.mjs`, nhạc và tiếng động ở `scripts/tron-tieng.py`. Các đoạn nhạc nền trong `am-thanh/nhac-moi/` tự soạn bằng `scripts/soan-nhac.py` và `scripts/soan-nhac-2.py`.

## Dựng cảnh Ngọc Côn

```powershell
cd canh-ngoc-con
npm ci
npm run xem
```

Ra ba ảnh trong `ban-nhap/`. Ảnh mẫu để so nằm ở `hinh-duyet/`. Clip thử 10 giây: `node scripts/thu-leo.mjs phan 0 150`, `python scripts/tieng-leo.py`, `bash scripts/ghep-leo.sh`. Cách gọi cảnh này từ phim khác ghi ở `kich-ban.md`.

Phim nào có cảnh Ngọc Côn thì khi đăng phải ghi: "© OpenStreetMap contributors".

## Dựng cảnh hồ Thang Hen

```powershell
cd canh-thang-hen
npm ci
npm run xem
```

Ra năm ảnh trong `ban-nhap/`. Ảnh mẫu để so nằm ở `hinh-duyet/`. Các chỗ cho Nam diễn, cách đổi trời, cách gọi cảnh từ phim khác và cách làm clip thử 8 giây ghi ở `kich-ban.md`. Cảnh này đang chờ duyệt.

## Dựng cảnh thác Bản Giốc

```powershell
cd canh-ban-gioc
npm ci
node scripts/chup.mjs thu 1080x1920 bai moc tang2   # ảnh thử, ra ở ban-nhap/
node scripts/quay-thu.mjs phan 0 225                # clip thử 15 giây, có thể chia 3 phần chạy song song
python scripts/tieng-quay.py
bash scripts/ghep-quay.sh
```

Cách đặt Nam vào từng chỗ và lưu ý khi viết lời nằm trong `canh-ban-gioc/kich-ban.md`.

## Dựng cảnh làng giấy Dìa Trên, đồi cỏ Ba Quáng

```powershell
cd canh-dia-tren      # hoặc canh-ba-quang
npm ci
npm run xem
```

Ảnh thử ra ở `ban-nhap/`, ảnh mẫu để so nằm ở `hinh-duyet/`. Các chỗ cho Nam diễn, cách gọi cảnh từ phim khác và cách làm clip thử ghi ở `kich-ban.md` của từng thư mục. Cảnh làng giấy đã duyệt, cảnh đồi cỏ đang chờ duyệt.

## Dựng tập Mắt Thần

Chạy trong `tap-3-mat-than/`:

```powershell
npm run xem-thu
npm run tieng
npm run xuat-hd
```

| Lệnh | Kết quả |
|---|---|
| `npm run xem-thu` | Ảnh 10 khung phim ở `ban-nhap/nam-moi/xem-thu.jpg` |
| `npm run tieng` | Trộn giọng, nhạc, tiếng động vào `ban-nhap/` |
| `npm run xuat-hd` | Phim 1080×1920, 30 khung/giây ở `ban-dang/` |

`xuat-hd` dựng từng đoạn; bị ngắt giữa chừng thì chạy lại là làm tiếp. **Đã sửa hình thì xoá `ban-nhap/hd/` trước khi xuất lại**, nếu không phim vẫn dùng đoạn cũ.

### Muốn sửa gì thì mở tệp nào

| Muốn sửa | Tệp trong `tap-3-mat-than/` |
|---|---|
| Nhịp phim, độ dài từng cảnh | `src/gio.mjs` |
| Diễn biến, góc máy, chữ trên màn hình | `src/phim.mjs`, kiểu chữ ở `src/chu.mjs` |
| Anh Nam | `src/nam-moi.mjs`, mặt ở `src/mat-nam.mjs` |
| Núi Mắt Thần | `src/nui-mat-than.mjs` (công tắc `NUI_MOI` ở `src/san-khau.mjs`) |
| Con dốc, bãi xe, quán | `thu-vien-cao-bang/src/scenes/10-doc-mat-than.mjs` |
| Chị Linh lễ tân (đã chốt: khăn thổ cẩm, sơ mi trắng ngà, quần chàm, bảng tên gỗ) | `src/chi-linh.mjs`, `src/mat-linh.mjs`. Gọi `taoChiLinh(THREE)`; dáng: `don`, `traoKhoa`, `chao`, `moi`, `goi`, `di`, `dung`. Đồ cũ: `{ khan: false, soMi: false }`. Xem ảnh: `node scripts/soi-linh.mjs xem-truoc` |
| Lời và mốc giọng đọc | `loi-doc.txt`, `scripts/doc-puck.mjs` |
| Nhạc, tiếng động | `scripts/tron-tieng.mjs` |

Đổi nhịp phim thì chạy lại `node scripts/doc-puck.mjs ghep`, `npm run tieng` và `node scripts/cho-dat-chu.mjs` (chỗ đặt chữ mờ chống lấy cắp).

### Đọc giọng mới (không bắt buộc)

Giọng đã đọc sẵn nằm ở `giong/puck/`, dựng phim không cần khóa. Muốn đọc câu mới thì chép `.env.example` thành `.env` rồi điền khóa Gemini của bạn. `.env` không bao giờ được đưa lên GitHub.

## Tập 1

Mở xem trong `tap-1-nguon/caobang-moto-safety-vn-vision-9x16/` (các lệnh trong `package.json` của tập này trỏ tới công cụ trên máy cũ, đừng dùng):

```powershell
npx --yes hyperframes@0.10.15 preview
```

Tập 1 đang mở bằng bản tiếng `master-mix-vn-vision-nhap.mp3`, trong đó có hai tiếng trâu nháp **chưa có giấy phép**. Trước khi đăng phải thay hai tiếng này, chi tiết ở `assets/audio/MUSIC_LICENSE.md`. Tập Mắt Thần không dùng chúng.

## Âm nhạc

"Fretless" Kevin MacLeod (incompetech.com) — Licensed under Creative Commons: By Attribution 4.0 License http://creativecommons.org/licenses/by/4.0/
Ghi dòng này khi đăng phim.

## Không có trong kho

Video đã xuất, ảnh nháp, ảnh chụp thật dùng để tham khảo, bản thu giọng gốc chưa cắt và khóa API.
