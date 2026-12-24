# Sen's Animation Studio

Mã nguồn phim hoạt hình low-poly "anh Nam" của Sen's Homestay (Cao Bằng), dựng bằng three.js.
Kho này chỉ có mã nguồn, mô hình 3D và âm thanh cần để dựng phim. Video đã xuất không nằm ở đây; chạy các lệnh bên dưới để dựng lại.

| Thư mục | Nội dung |
|---|---|
| `tap-1-nguon/` | Tập 1: mẹo đi xe máy ở Cao Bằng (dự án HyperFrames). **Chỉ đọc**, vì tập Mắt Thần dùng lại xe, homestay, phông chữ và âm thanh ở đây |
| `tap-2-mac-kham/` | Tập 2 "Anh bán mắm và quả mắc kham" (V6, 58,6 giây): kịch bản, nhân vật, cảnh, giọng đọc, lệnh xuất phim |
| `tap-3-mat-than/` | Tập "Đi núi Mắt Thần mà không về được?": nhân vật, cảnh, chữ, giọng đọc, lệnh xuất phim |
| `thu-vien-cao-bang/` | Thư viện cảnh Cao Bằng: mã dựng cảnh (`src/`) và 8 mô hình `.glb` |

**Giữ nguyên tên và vị trí bốn thư mục này.** Mã nguồn gọi chéo nhau theo đúng các đường dẫn đó.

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
| Chị Linh lễ tân (đang làm, chưa có trong phim) | `src/chi-linh.mjs`, `src/mat-linh.mjs` |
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
