// node scripts/soi-linh.mjs [than mat can tapde khan dang | duyet | xem-truoc]  → ban-nhap/chi-linh/<tấm>.jpg: ảnh soát chị Linh
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, anh, proj } from './may-chup.mjs';
const ten = process.argv.slice(2), ra = path.join(proj, 'ban-nhap', 'chi-linh');
fs.mkdirSync(ra, { recursive: true });
const loi = await moTrang('soi-linh.html', async (page) => {
  for (const n of ten.length ? ten : await page.evaluate(() => window.dsTam)) fs.writeFileSync(path.join(ra, `${n}.jpg`), anh(await page.evaluate((x) => (x === 'duyet' ? window.duyet() : x === 'xem-truoc' ? window.xemTruoc() : window.tam(x)), n)));
}, { w: 800, h: 800 });
process.exit(loi ? 1 : 0);
