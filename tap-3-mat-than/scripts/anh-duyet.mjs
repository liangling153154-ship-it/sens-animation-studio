// node scripts/anh-duyet.mjs  → ban-nhap/ban-3/: ảnh bìa (khung đầu tiên) và ảnh gửi duyệt, 1080x1920
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, anh, proj } from './may-chup.mjs';
const out = path.join(proj, 'ban-nhap', 'ban-3');
fs.mkdirSync(out, { recursive: true });
const loi = await moTrang('phim.html?w=1080', async (page) => {
  for (const [ten, t] of [['anh-bia', 0], ['mo-dau-1', 1.2], ['mo-dau-2', 4.5], ['goi-dien', 24.9]]) fs.writeFileSync(path.join(out, `${ten}.jpg`), anh(await page.evaluate((x) => window.khung(x, 0.95), t)));
});
console.log(loi ? 'HỎNG' : 'xong ảnh duyệt');
process.exit(loi ? 1 : 0);
