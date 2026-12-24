/** Góc máy tập 3, toạ độ của cảnh ghép (cảnh 10 giữ nguyên, 02b dời -38 m theo z). `bike` là xe thế tạm khi kiểm tra. */
const stuck = { at: [4.8, 0, 12], yaw: 1.25, roll: 0.95, pitch: 0.1, lift: 0.12 };

export const CAMS = {
  CAM_DAU_DOC: { pos: [-20.5, 22.6, 78], target: [-9.8, 12.6, 46], fov: 55 },
  CAM_THEO_XE: { pos: [9.6, 11.4, 31.5], target: [7.4, 7.2, 21], fov: 55, bike: { at: [8.6, 0, 27], yaw: Math.PI + 0.28, pitch: 0.3 } },
  CAM_GIUA_DOC: { pos: [9, 8.2, 22], target: [5, 5, 6], fov: 50, bike: stuck },
  CAM_NGUOC_DOC: { pos: [0.6, 1.0, -1.2], target: [5.4, 4.8, 14], fov: 52, bike: stuck },
  CAM_TREN_CAO: { pos: [-5, 10, 6], target: [4.8, 3.2, 12], fov: 48, bike: stuck },
  KIEM_TOAN_CANH: { pos: [-34, 40, -14], target: [-6, 4, 30], fov: 58, sun: true },
  KIEM_BAI_XE: { pos: [-15.6, 17.6, 63.5], target: [-7.2, 14.4, 51.5], fov: 62, sun: true },
  KIEM_CHECKIN_LEU: { pos: [-9, 10.5, 9], target: [1.5, 7.2, 28], fov: 60, sun: true },
  CAM_MAT_THAN: { pos: [0.3, 4.5, -1.5], target: [0, 5.2, -54], fov: 46, sun: true, scene: '02b' },
};
