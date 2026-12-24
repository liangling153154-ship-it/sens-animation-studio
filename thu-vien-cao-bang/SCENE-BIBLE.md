# BỘ CẢNH CAO BẰNG — SCENE BIBLE (Thư Viện 3D Low-Poly `.glb` Không Texture Ảnh)

- **Thư mục thư viện:** `C:\Users\Admin\Desktop\xuong anivideo\thu-vien-cao-bang\`
- **Thư mục ảnh mẫu tham khảo (CHỈ ĐỂ QUAN SÁT — TUYỆT ĐỐI KHÔNG NHÚNG ẢNH HAY BITMAP TEXTURE):** `C:\Users\Admin\Desktop\xuong anivideo\dulichcaobang-assets\photos\`
- **Mục tiêu chất lượng:** Tắt sạch mọi dòng chữ, người dân Cao Bằng vẫn nhận ra quê hương ngay trong 1 giây!
- **Quy chuẩn cứng kỹ thuật cho mọi `.glb`:**
  - Định dạng **glTF 2.0 nhị phân (`.glb`)**, xuất từ `Three.js` `GLTFExporter`.
  - **100% KHÔNG TEXTURE ẢNH:** Bắt buộc `images === 0`, `textures === 0`, `meshes > 0` (chỉ dùng hình khối 3D low-poly điêu khắc `flatShading: true`, màu đỉnh `vertexColors`, và vật liệu PBR `MeshStandardMaterial` sạch).
  - **Không dùng hình nón nhọn kiểu Alps** cho núi Cao Bằng — núi đá vôi Cao Bằng là các **vòm tròn đầu tù (`karst mogote`) đứng san sát nhau**, xen kẽ **vách đá vôi xám–vàng đất lộ thiên** và **tán rừng xanh nhiệt đới dày đặc**!
- **Bản đồ tái sử dụng cho dự án `Anh Bán Mắm`:**
  - Cảnh **Dốc** → `03-deo-ma-phuc.glb`
  - Cảnh **Suối** → `04-suoi-con-nuoc.glb`
  - Cảnh **Chợ** → `06-cho-phien.glb`
  - Cảnh **Hoàng hôn** → `07-cay-rom-nha-san.glb`

---

## Bảng Tổng Hợp 8 Cảnh & Ảnh Mẫu Chính Cho So Sánh (`_so-sanh.png`)

| # | Mã File (`.glb` & `_so-sanh.png`) | Tên Cảnh Cao Bằng | Ảnh Mẫu So Sánh Chính (`meta.refPhoto`) | Ảnh Mẫu Phụ Tham Khảo | Tái Sử Dụng (`Anh Bán Mắm`) |
|---|---|---|---|---|---|
| **01** | `01-nui-da-voi` | Núi Đá Vôi & Thung Lũng Phong Nậm | `03-album-xu-so-than-tien/08-nang-som-phong-nam-anh-the-vinh.jpg` | `21-bien-may-phong-nam-thai-duong-ac.jpg`, `06-diem-du-lich/mat-than-nui-01..04.jpg` | Nền rộng Cao Bằng |
| **02** | `02-mat-than-nui` | Mắt Thần Núi (Núi Thủng) | `06-diem-du-lich/mat-than-nui-02.jpg` | `mat-than-nui-01, 03, 04.jpg` | Biểu tượng địa danh |
| **03** | `03-deo-ma-phuc` | Đèo Mã Phục | `06-diem-du-lich/deo-ma-phuc-01.jpg` | `deo-ma-phuc-02..05.jpg` | **Cảnh Dốc** |
| **04** | `04-suoi-con-nuoc` | Suối Cọn Nước Sông Quây Sơn | `06-diem-du-lich/con-nuoc-tren-dong-song-quay-son-01.jpg` | `con-nuoc-tren-dong-song-quay-son-02..05.jpg` | **Cảnh Suối** |
| **05** | `05-nha-lang-da-khuoi-ky` | Nhà Sàn Đá Làng Khuổi Ky | `06-diem-du-lich/lang-da-khuoi-ky-06.jpg` | `lang-da-khuoi-ky-03..05.jpg` | Làng cổ Tày |
| **06** | `06-cho-phien` | Chợ Phiên Vùng Cao | `03-album-xu-so-than-tien/19-cho-phien-vung-cao-anh-truong-hoai-nam.jpg` | `sac-cham-*`, `tu-phien-cho-xua-*` | **Cảnh Chợ** |
| **07** | `07-cay-rom-nha-san` | Cây Rơm Chân Cột Hoàng Hôn Bồng Sơn | `03-album-xu-so-than-tien/25-anh-dep-bong-son-ha-cuong-2.jpg` | `05-suong-som-bong-son-ha-cuong-13.jpg` | **Cảnh Hoàng Hôn** |
| **08** | `08-mo-nuoc-than` | Mỏ Nước Thần Rằng Phặt | `06-diem-du-lich/mo-nuoc-than-04.jpg` | `mo-nuoc-than-05, 06.jpg` | Series Mỏ Nước Thần |

---

## Chi Tiết Đường Nét, Bảng Màu & Bố Cục Từng Cảnh

### 1. `01-nui-da-voi` — Núi Đá Vôi & Thung Lũng Phong Nậm
- **Góc nhìn (`meta.camera`):** Góc cao toàn cảnh nhìn dọc thung lũng mở rộng ra chân trời (`elevated wide vista`, `fov ~42–46`).
- **Đường nét nhận diện bắt buộc:**
  - Dãy **núi đá vôi vòm tròn đầu tù đứng san sát nhiều lớp** (`3–4` tầng xa gần) phủ rừng xanh đậm (`#204e27`, `#2d6a32`, `#3e8138`), lộ vách đá vôi xám–vàng đất (`#848a8e`, `#979284`) ở sườn dốc, tầng xa chuyển sương xanh lam nhạt (`#5b88a8`, `#84abc4`).
  - **Thung lũng ruộng bậc lúa chín vàng óng xen mảng xanh mạ** (`#dfb835`, `#c9a227`, `#6ea539`, `#4d8530`) trải dọc đáy thung lũng.
  - **Dòng sông Quây Sơn uốn lượn** màu xanh ngọc phản chiếu bầu trời (`#4f959a`, `#6ab0b4`) có 1–2 cầu gỗ/đá nhỏ bắc ngang.
  - **Các dải mây sớm trắng bồng bềnh** (khối low-poly mềm màu `#eef5fb`) vắt ngang sườn núi trái & phải; vài cụm nhà nhỏ mái ngói nâu/đỏ nép ven chân núi.
- **Ánh sáng:** Nắng sớm rực rỡ trong trẻo, bầu trời xanh lam tươi chuyển trắng sữa chân trời.

### 2. `02-mat-than-nui` — Mắt Thần Núi (Núi Thủng, Trà Lĩnh)
- **Góc nhìn:** Góc ngang mặt hồ nhìn thẳng chính diện vào ngọn núi có lỗ thủng ở giữa khung hình (`eye-level lakefront`, `fov ~40`).
- **Đường nét nhận diện bắt buộc:**
  - **Ngọn núi trung tâm hình chuông vòm tròn phủ xanh rậm**, bị **khoét xuyên thủng một lỗ tròn bầu dục lớn ở 1/3 trên thân núi** để lộ rõ bầu trời xanh sáng phía sau! Mép trong vòm lỗ lộ đá vôi xám sáng (`#8e959a`, `#6f777d`).
  - Các đỉnh karst vòm tròn thấp hơn xếp lớp hai bên trái–phải, thêm hai sườn núi lớn đóng khung rìa trái & phải.
  - **Mặt hồ phẳng rộng màu xanh ngọc bích–lục lam** (`#2f7e86`, `#4a9da3`) với **một đảo cỏ xanh phẳng nhỏ nổi giữa hồ**, đồng cỏ xanh mướt viền ven hồ và tảng đá rêu rải sát tiền cảnh phải.
- **Ánh sáng:** Trưa nắng trong xanh, bầu trời xanh biếc + vài cụm mây trắng low-poly nhẹ.

### 3. `03-deo-ma-phuc` — Đèo Mã Phục *(Anh Bán Mắm: Dốc)*
- **Góc nhìn:** Góc cao từ sườn đèo nhìn xuống hẻm núi hình chữ V với các khúc cua tay áo xoắn tầng (`high mountain pass overlook`, `fov ~44`).
- **Đường nét nhận diện bắt buộc:**
  - **Hai sườn núi đá vôi dốc đứng ôm lấy khe đèo chữ V**, sườn phải để lộ **vách đá vôi xám–vàng đất dựng đứng** rõ rệt, hai bên phủ thảm cây bụi & rừng xanh mướt + vài mảng ruộng bậc thang vàng xanh trên sườn dốc.
  - **Con đường nhựa đèo 2 làn uốn lượn gấp khúc chữ S / tay áo (`3–4` tầng cua liên tiếp)** màu xám nhựa (`#7a8086`), vạch tim đường, lan can tôn lượn sóng/cọc tiêu trắng–đỏ dọc mép vực.
  - Vài ngôi nhà nhỏ & cụm mái tôn/ngói nằm tại yên ngựa đèo phía xa, mở ra **những lớp đỉnh karst xanh mờ** xa tít qua khe chữ V.
- **Ánh sáng:** Nắng chiều ấm vàng nhẹ hoặc nắng ban ngày trong trẻo nổi rõ độ tương phản vách đá & dải đường nhựa.

### 4. `04-suoi-con-nuoc` — Suối Cọn Nước Sông Quây Sơn *(Anh Bán Mắm: Suối)*
- **Góc nhìn:** Góc thấp 3/4 dọc bờ suối nhìn hàng cọn nước xếp chéo tiến sâu vào khung hình (`low riverside 3/4`, `fov ~42`).
- **Đường nét nhận diện bắt buộc:**
  - **Hàng 5 chiếc cọn nước tre khổng lồ (`bamboo waterwheels`)** xếp nối tiếp theo đường chéo dọc bờ suối: mỗi bánh xe gồm vành tròn đôi, nan tre đan dày tỏa tâm, cánh quạt nước, ống tre múc nước gắn quanh vành, trục gỗ gác trên giá chữ A bằng cọc tre và **máng dẫn nước bằng tre nâng cao** nối vào bờ!
  - **Dòng suối nông trong xanh ngọc pha vàng cát** (`#4f9b8e` → `#9ca86f`) lấp lánh, đá cuội tròn rêu xanh dọc mép nước, bụi tre xanh rủ bóng hai bờ.
  - Phía sau là **dãy núi đá vôi vòm tròn Cao Bằng xanh mờ** tạo chiều sâu đặc trưng miền non nước.
- **Ánh sáng:** Nắng ban ngày tươi sáng rọi xuyên qua nan cọn nước, đổ bóng nhẹ trên mặt suối.

### 5. `05-nha-lang-da-khuoi-ky` — Nhà Sàn Đá Làng Khuổi Ky (Trùng Khánh)
- **Góc nhìn:** Góc chính diện hơi chếch nhẹ từ ngoài sân đá qua hàng rào đá xếp nhìn thẳng mặt tiền ngôi nhà sàn đá 2 tầng (`front-3/4 courtyard`, `fov ~40`).
- **Đường nét nhận diện bắt buộc:**
  - **Ngôi nhà sàn đá 2 tầng bề thế của người Tày**: tầng 1 là **hệ cột đá vuông to và vách đá hộc xám loang rêu & vàng đất** (`#6d706c`, `#8b8779`, `#4f544e`) tạo không gian gầm sàn thông thoáng ở giữa; **hai cầu thang đá đối xứng xây ốp đá hộc** dẫn hai bên lên hành lang tầng 2.
  - Tầng 2 có **lan can con tiện gỗ mộc**, tường đá hộc dày, cửa gỗ nâu sẫm, vài chậu cây & đèn lồng đỏ nhỏ treo dưới hiên, bên trên phủ **mái ngói âm dương nâu đất nung rộng và có gờ ngói 3D rõ nét**!
  - **Tiền cảnh bắt buộc:** **Hàng rào đá xếp khô (`dry-stacked limestone wall`)** lởm chởm rêu xanh chạy ngang dưới chân ảnh + sân lát đá xen cỏ xanh.
  - **Hậu cảnh:** Cụm **núi đá vôi vòm tròn phủ rừng xanh rậm** và bụi tre cao sừng sững ngay sau mái ngói.
- **Ánh sáng:** Nắng sớm trong xanh chếch từ trên xuống làm nổi khối từng viên đá hộc & gờ mái ngói âm dương.

### 6. `06-cho-phien` — Chợ Phiên Vùng Cao *(Anh Bán Mắm: Chợ)*
- **Góc nhìn:** Góc cao nhẹ 3/4 nhìn chéo xuống lối đi giữa phiên chợ đông đúc ấm cúng (`elevated market lane`, `fov ~42`).
- **Đường nét nhận diện bắt buộc:**
  - **10–14 nhân vật người Tày/Nùng/Dao low-poly** đứng trò chuyện & ngồi xổm bên sạp hàng: mặc **áo chàm gần đen (`#161a24`) nổi bật viền đỏ tươi–xanh–trắng ở cổ và cổ tay**, **khăn vấn đen trên đầu**, vài người đeo vòng cổ bạc hoặc đội nón/gùi mây.
  - **Gian hàng rực rỡ tương phản với sắc chàm đen:** Mẹt/tấm bạt trải đất chất đầy **cuộn chỉ thêu & dây dệt màu hồng cánh sen, đỏ son, vàng tươi, xanh cốm** (`#e6226f`, `#e53935`, `#f5c518`, `#3ad14e`), **xấp vải chàm cuộn gọn viền đỏ**, gùi/mẹt tre, và **ô dù sọc đỏ–trắng / bạt che chợ** phía trên!
  - Nền đường làng lát đá/bê tông xám ấm, lấp ló mái nhà bản làng & bóng **núi đá vôi vòm tròn xanh mờ** ở cuối đường chợ.
- **Ánh sáng:** Sáng ban ngày rõ nét (overcast sáng ấm), không đổ bóng gắt để sắc đỏ–hồng–vàng bật rực trên nền áo chàm đen!

### 7. `07-cay-rom-nha-san` — Cây Rơm Chân Cột Hoàng Hôn Bồng Sơn *(Anh Bán Mắm: Hoàng Hôn)*
- **Góc nhìn:** Góc ngang thấp dọc bờ suối nhìn hàng cây rơm chạy hút theo phối cảnh từ lớn (phải) thu dần về xa (trái) (`golden-hour perspective line`, `fov ~42`).
- **Đường nét nhận diện bắt buộc:**
  - **Hàng 6 cây rơm chân cột đặc trưng Cao Bằng (`elevated stilt haystacks`):** Mỗi cây là một **khối rơm vàng–nâu rơm hình chuông tròn lớn** (`#c98a2e`, `#a86a1f`, `#dfa240`) đặt cao trên **giàn 4 cột gỗ mảnh có thanh ngang kê rơm**, đỉnh chóp buộc **túm rơm nhọn vươn cao (chỏm rơm)** cực kỳ nhận diện!
  - **Con suối nhỏ lấp lánh ánh nắng vàng** chạy dọc rìa trái kèm hàng rào tre mộc ven bờ, lối cỏ khô nhuộm ánh vàng cam đổ bóng dài, 3–4 bóng người áo chàm đen nhỏ gánh lúa đi dưới tán cây rơm (tạo tỷ lệ khổng lồ cho cây rơm!).
  - Phía sau bên phải là **cụm cây rậm nhuộm nắng vàng chiều**, lấp ló **nhà sàn gỗ mái ngói thấp** nép dưới chân **ngọn núi đá vôi vòm tròn phủ xanh** nổi bật trên bầu trời xanh thẫm chuyển vàng đào rực rỡ phía chân trời trái!
- **Ánh sáng:** **Hoàng hôn vàng rực (`golden hour`)**, nắng xiên thấp từ trái chiếu rực vòm rơm & đổ bóng dài ấn tượng.

### 8. `08-mo-nuoc-than` — Mỏ Nước Thần Rằng Phặt
- **Góc nhìn:** Góc ngang bờ nước nhìn chéo từ phải sang trái bao trọn cửa hang đá vôi, mặt nước hai tông màu, que tre buộc dải vải đỏ và bậc đá rêu leo đồi bên phải (`shoreline 3/4`, `fov ~42`).
- **Đường nét nhận diện bắt buộc:**
  - **Vách núi đá vôi xám–nâu rêu cổ kính** phủ kín bụi cây xanh & dây leo rủ xuống che nửa trên; bên dưới khoét **cửa hang vòm rộng thấp tối sâu** bên trái.
  - **Mặt nước hai vùng màu chuyển mượt đặc trưng:** Xanh ngọc sữa (`#3f8274`, `#589c8a`) sâu trong bóng hang chuyển dần sang **màu vàng đất phù sa nông** (`#b99b5d`, `#c8ad70`) ở tiền cảnh!
  - **Que tre mảnh cắm đứng** giữa vùng nước nông buộc **dải vải đỏ nhỏ** nổi bật.
  - **Lối đá phẳng màu vàng nhạt** chạy dọc bờ phải nối lên **dãy bậc thang đá rêu xanh** leo lên sườn đồi cây rậm bên phải!
- **Ánh sáng:** Nắng ban ngày dịu mát, đổ bóng tán cây nhẹ xuống mặt nước.
