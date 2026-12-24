// node scripts/lay-homestay.mjs [khung mỗi giây] [rộng] [thư mục]  → ban-nhap/homestay-hd/0000.jpg ... (5 giây cuối tập 1; phim dùng 105 ảnh = 21 x 5)
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, anh, proj } from './may-chup.mjs';
const fps = +(process.argv[2] ?? 21), w = +(process.argv[3] ?? 1080), h = Math.round((w * 16) / 9);
const out = path.join(proj, 'ban-nhap', process.argv[4] ?? 'homestay-hd');
fs.mkdirSync(out, { recursive: true });
const t0 = Date.now();
const loi = await moTrang('homestay.html', async (page) => {
  console.log('dựng', Date.now() - t0, 'ms');
  for (let i = 0; i < 5 * fps; i++) fs.writeFileSync(path.join(out, `${String(i).padStart(4, '0')}.jpg`), anh(await page.evaluate((a, b, c) => window.khung(a, b, c), 124.2 + i / fps, w, h)));
});
console.log('xong', Date.now() - t0, 'ms');
process.exit(loi ? 1 : 0);
