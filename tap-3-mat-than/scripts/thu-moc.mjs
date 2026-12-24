// node scripts/thu-moc.mjs 0.5 1.5 ...  → ban-nhap/moc-N.jpg (ghép 7 ảnh một hàng, 14 ảnh một tấm)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { moTrang, anh, proj } from './may-chup.mjs';
const ts = process.argv.slice(2).map(Number), out = path.join(proj, 'ban-nhap'), tam = path.join(out, 'moc');
fs.rmSync(tam, { recursive: true, force: true }); fs.mkdirSync(tam, { recursive: true });
const loi = await moTrang('phim.html?w=540', async (page) => {
  let i = 0;
  for (const t of ts) {
    const a = Date.now();
    try { fs.writeFileSync(path.join(tam, `${String(i++).padStart(3, '0')}.jpg`), anh(await page.evaluate((x) => window.khung(x, 0.9), t))); } catch (e) { console.log('LỖI ở', t, e.message.slice(0, 300)); }
    if (Date.now() - a > 1500) console.log(t, Date.now() - a, 'ms');
  }
});
if (loi) process.exit(1);
for (let k = 0; k * 14 < ts.length; k++) execFileSync('ffmpeg', ['-v', 'error', '-y', '-start_number', String(k * 14), '-i', path.join(tam, '%03d.jpg'), '-vf', 'scale=274:-2,tile=7x2:padding=3', '-frames:v', '1', path.join(out, `moc-${k + 1}.jpg`)]);
process.exit(loi ? 1 : 0);
