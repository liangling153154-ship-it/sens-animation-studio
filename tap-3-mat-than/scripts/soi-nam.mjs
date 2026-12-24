// node scripts/soi-nam.mjs cu [tên]           → ban-nhap/<tên>.jpg: Nam cũ (tập 1) nhiều góc, kèm số đo
// node scripts/soi-nam.mjs duyet               → ban-nhap/nam-moi/duyet-*.jpg: so sánh cũ và mới, các nét mặt
// node scripts/soi-nam.mjs moi [than mat ...]  → ban-nhap/nam-moi/<tấm>.jpg: Nam mới
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, anh, proj } from './may-chup.mjs';
const [ban = 'moi', ...ten] = process.argv.slice(2), ra = path.join(proj, 'ban-nhap', 'nam-moi');
fs.mkdirSync(ra, { recursive: true });
const loi = await moTrang('soi-nam.html', async (page) => {
  if (ban === 'cu') {
    fs.writeFileSync(path.join(proj, 'ban-nhap', `${ten[0] ?? 'nam-hien-tai'}.jpg`), anh(await page.evaluate(() => window.tam())));
    return console.log(JSON.stringify(await page.evaluate(() => window.do())));
  }
  if (ban === 'ngo') return fs.writeFileSync(path.join(ra, 'duyet-3-nam-ngo.jpg'), anh(await page.evaluate(() => window.ngo())));
  if (ban === 'duyet') { for (const [n, f] of [['duyet-1-so-sanh', 'soSanh'], ['duyet-2-net-mat', 'netMat']]) fs.writeFileSync(path.join(ra, `${n}.jpg`), anh(await page.evaluate((k) => window[k](), f))); return; }
  for (const n of ten.length ? ten : await page.evaluate(() => window.dsTam)) fs.writeFileSync(path.join(ra, `${n}.jpg`), anh(await page.evaluate((x) => window.tamMoi(x), n)));
}, { w: 800, h: 800 });
process.exit(loi ? 1 : 0);
