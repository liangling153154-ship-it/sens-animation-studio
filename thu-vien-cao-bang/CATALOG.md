# CATALOG — Thư Viện Cảnh 3D Low-Poly Cao Bằng (`.glb`, Không Texture Ảnh)

- **Thư mục thư viện:** `C:\Users\Admin\Desktop\xuong anivideo\thu-vien-cao-bang\`
- **Bảng so sánh tổng hợp 8 cảnh:** [`00-tong-hop-8-canh_so-sanh.png`](./00-tong-hop-8-canh_so-sanh.png) (`2×4`, đối chiếu ảnh thực tế Cao Bằng bên trái vs render round-trip từ file `.glb` bên phải)
- **Kiểm định kỹ thuật độc lập (`qa-exporter`):**
  - **8/8 file `.glb` đạt chuẩn glTF 2.0 nhị phân** (`magic='glTF'`, `version=2`, `GLB_AUDIT_FAILURES=0`).
  - **100% KHÔNG TEXTURE / KHÔNG NHÚNG ẢNH:** Toàn bộ 8/8 file xác nhận **`images === 0`**, **`textures === 0`**, **`nan === 0`**, và `0` lệnh nạp ảnh/canvas texture trong mã nguồn `src/` (`SRC_TEXTURE_AUDIT_BAD_HITS=0`).
  - **Thẩm định thị giác 8/8 PASS:** Tắt chữ vẫn nhận diện ngay đặc trưng Cao Bằng (núi đá vôi vòm tròn đầu tù, lỗ thông thiên xuyên sáng Mắt Thần Núi, đèo Mã Phục cua tay áo nhiều tầng, 5 cọn nước nan tre sông Quây Sơn, nhà đá tường rào đá xếp Khuổi Ky, chợ phiên áo chàm viền đỏ rực rỡ, hàng 6 cây rơm nhà sàn chóp nhọn hoàng hôn Bồng Sơn, Mỏ Nước Thần Rằng Phặt hai tông màu + bậc thang đá).

---

## Bảng Tổng Hợp 8 File `.glb` & Ảnh So Sánh

| # | File `.glb` | Dung lượng | Hình học (`tris` / `meshes` / `nodes` / `mats`) | Kiểm định (`img/tex/nan`) | Sub-groups chính (Named Nodes) | Ảnh mẫu đối chiếu chính | Ảnh so sánh |
|---|---|---:|---|---|---|---|---|
| **01** | `01-nui-da-voi.glb` | `4,946.4 KB` | `44,208` / `329` / `563` / `31` | `0 / 0 / 0` PASS | `PhongNamValley`, `WindingRiver`, `VillageClusters`, `KarstNearLeft`, `KarstNearRight`, `KarstMidRange`, `KarstFarHorizon`, `MistRibbons` | `08-nang-som-phong-nam-anh-the-vinh.jpg` | `01-nui-da-voi_so-sanh.png` |
| **02** | `02-mat-than-nui.glb` | `1,530.5 KB` | `14,316` / `83` / `159` / `9` | `0 / 0 / 0` PASS | `MatThanPeak`, `FlankingKarsts`, `MountainLake`, `GrassMeadows`, `ShorelineRocks` | `mat-than-nui-02.jpg` | `02-mat-than-nui_so-sanh.png` |
| **03** | `03-deo-ma-phuc.glb` | `5,009.1 KB` | `65,028` / `1,291` / `1,652` / `35` | `0 / 0 / 0` PASS | `PassRoad`, `RoadMarkings`, `LeftMountainWall`, `RightCliffWall`, `FarKarstSaddle`, `TerracedSlopes`, `PassBuildings` | `deo-ma-phuc-01.jpg` | `03-deo-ma-phuc_so-sanh.png` |
| **04** | `04-suoi-con-nuoc.glb` | `6,249.5 KB` | `59,056` / `1,344` / `1,578` / `28` | `0 / 0 / 0` PASS | `WaterWheel_01`..`WaterWheel_05` *(tâm trục tại `0,0,0`)*, `WheelFrames`, `BambooAqueduct`, `QuaySonStream`, `RiverCobbles`, `FarKarstBackdrop` | `con-nuoc-tren-dong-song-quay-son-01.jpg` | `04-suoi-con-nuoc_so-sanh.png` |
| **05** | `05-nha-lang-da-khuoi-ky.glb` | `4,109.9 KB` | `32,964` / `1,017` / `1,534` / `95` | `0 / 0 / 0` PASS | `HeroStoneHouse`, `NeighborStoneHouse`, `StoneFences`, `FlagstoneLane`, `VillageFoliage`, `RearKarstSlope` | `lang-da-khuoi-ky-04.jpg` | `05-nha-lang-da-khuoi-ky_so-sanh.png` |
| **06** | `06-cho-phien.glb` | `9,161.5 KB` | `77,752` / `1,920` / `2,178` / `126` | `0 / 0 / 0` PASS | `MarketLane`, `GroundMatsAndGoods`, `IndigoCrowd`, `MarketUmbrellas`, `VillageBackdrop`, `FarKarsts` | `19-cho-phien-vung-cao-anh-truong-hoai-nam.jpg` | `06-cho-phien_so-sanh.png` |
| **07** | `07-cay-rom-nha-san.glb` | `4,189.7 KB` | `33,808` / `855` / `1,015` / `52` | `0 / 0 / 0` PASS | `Haystack_01`..`Haystack_06`, `MeadowPath`, `VillageStream`, `BambooFence`, `SunsetTrees`, `KarstHorizon` | `25-anh-dep-bong-son-ha-cuong-2.jpg` | `07-cay-rom-nha-san_so-sanh.png` |
| **08** | `08-mo-nuoc-than.glb` | `1,887.3 KB` | `15,696` / `394` / `770` / `51` | `0 / 0 / 0` PASS | `CaveCliffAndArch`, `OverhangingVines`, `SpringWater`, `SubmergedSlabs`, `StoneWalkway`, `StoneStairs`, `BambooStick`, `HillsideJungle` | `mo-nuoc-than-04.jpg` | `08-mo-nuoc-than_so-sanh.png` |

- **Tổng dung lượng 8 `.glb`:** `37,084.1 KB` (`~36.21 MB`) · **Tổng đa giác:** `342,828` tam giác.

---

## Ánh Xạ Dùng Ngay Cho Dự Án `"Anh Bán Mắm"`

| Bối cảnh trong `"Anh Bán Mắm"` | File `.glb` sử dụng trực tiếp | Ghi chú đạo diễn & hoạt họa |
|---|---|---|
| **Cảnh Dốc** | `03-deo-ma-phuc.glb` | Đường nhựa 2 làn uốn tầng rõ vạch kẻ & cọc tiêu, sẵn tuyến dẫn dắt nhân vật leo/xuống dốc qua khe núi chữ V. |
| **Cảnh Suối** | `04-suoi-con-nuoc.glb` | 5 bánh xe cọn nước **`WaterWheel_01`..`WaterWheel_05`** đã căn gốc cục bộ `(0,0,0)` đúng tâm trục gỗ — chỉ cần xoay `wheel.rotation.z` theo thời gian `t`! |
| **Cảnh Chợ** | `06-cho-phien.glb` | Lối đi chợ phiên đông đúc với 32 người mặc áo chàm, sạp trải đất rực rỡ chỉ thêu & **mẹt tre / hũ mắm đất nung** sẵn sàng cho Anh Bán Mắm bày hàng. |
| **Cảnh Hoàng Hôn** | `07-cay-rom-nha-san.glb` | Lối cỏ vàng nắng chiều chạy dọc hàng 6 cây rơm chân cột chóp nhọn, hoàn toàn trống nhân vật nền để Anh Bán Mắm sải bước. |

### Đoạn Mã Tải Nhanh Với Three.js (`GLTFLoader`)

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();

export async function loadCaoBangScene(scene, glbUrl) {
  const gltf = await loader.loadAsync(glbUrl);
  const root = gltf.scene;
  scene.add(root);

  // Ví dụ quay 5 cọn nước trong 04-suoi-con-nuoc.glb:
  const wheels = ['WaterWheel_01', 'WaterWheel_02', 'WaterWheel_03', 'WaterWheel_04', 'WaterWheel_05']
    .map((name) => root.getObjectByName(name))
    .filter(Boolean);

  return {
    root,
    update(t) {
      wheels.forEach((w, idx) => {
        w.rotation.z = -t * (0.55 + idx * 0.03);
      });
    },
  };
}
```

---

## Lệnh Tái Xuất & Kiểm Tra

```powershell
cd "C:\Users\Admin\Desktop\xuong anivideo\thu-vien-cao-bang"
node scripts/export-and-render.mjs            # Xuất lại toàn bộ 8 GLB + 8 ảnh so sánh
node scripts/export-and-render.mjs 03 04      # Xuất lại riêng cảnh 03 & 04
node scripts/export-and-render.mjs --grid     # Ghép lại bảng tổng hợp 00-tong-hop-8-canh_so-sanh.png
```
