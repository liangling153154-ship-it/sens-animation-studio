// node scripts/anh-phim.mjs <trang: sens|hang> <tên> <W>x<H> <cảnh> ... → ban-nhap/<tên>.jpg (ghép ngang); thêm RIENG=1 để lưu từng ảnh ban-nhap/<tên>-<cảnh>.jpg
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const [trang, ten, co, ...C] = process.argv.slice(2), [w, h] = co.split('x').map(Number), net = +(process.env.NET ?? 1.5), t0 = Date.now();
const loi = await moTrang(`anh-${trang}.html`, async (p) => { await p.waitForFunction('!!window.anh', { timeout: 60000 }); if (process.env.IN) console.log(JSON.stringify(await p.evaluate(process.env.IN))); const F = [];
  for (const c of C) { const f = `${proj}/ban-nhap/${ten}${ten.endsWith("/") ? "" : "-"}${c}.jpg`; fs.writeFileSync(f, anh(await p.evaluate((c, w, h, n) => window.anh(c, w, h, n), c, w, h, net))); F.push(f); }
  if (!process.env.RIENG) { if (F.length > 1) spawnSync('ffmpeg', ['-v', 'error', '-y', ...F.flatMap((f) => ['-i', f]), '-filter_complex', `${F.map((_, i) => `[${i}]scale=-2:760[a${i}]`).join(';')};${F.map((_, i) => `[a${i}]`).join('')}hstack=inputs=${F.length}`, '-q:v', '2', `${proj}/ban-nhap/${ten}.jpg`], { stdio: 'inherit' }); else fs.copyFileSync(F[0], `${proj}/ban-nhap/${ten}.jpg`); F.forEach((f) => fs.rmSync(f)); } console.log('xong', ((Date.now() - t0) / 1000).toFixed(1), 's'); }, { w, h });
process.exit(loi ? 1 : 0);
