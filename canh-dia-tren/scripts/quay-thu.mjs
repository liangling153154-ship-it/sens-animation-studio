// node scripts/quay-thu.mjs xem <tên> t1 t2 ... → ghép các khung ấy thành ban-nhap/<tên>.jpg. node scripts/quay-thu.mjs phan a b → vẽ khung a..b-1 vào ban-nhap/khung-quay/
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const [viec, ten, ...T] = process.argv.slice(2), d = `${proj}/ban-nhap/khung-quay`, fps = 15; fs.mkdirSync(d, { recursive: true }); const t0 = Date.now();
const loi = await moTrang('quay-thu.html', async (p) => { await p.waitForFunction('!!window.khung', { timeout: 60000 }); const ve = async (f, t, w, h, n) => fs.writeFileSync(f, anh(await p.evaluate((t, w, h, n) => window.khung(t, w, h, 0.95, n), t, w, h, n)));
  if (viec === 'xem') { const F = []; for (const [i, t] of T.entries()) { const f = `${proj}/ban-nhap/${ten}-${i}.jpg`; await ve(f, +t, 432, 768, 1.5); F.push(f); } spawnSync('ffmpeg', ['-v', 'error', '-y', ...F.flatMap((f) => ['-i', f]), '-filter_complex', `hstack=inputs=${F.length},scale='min(2400,iw)':-1`, '-q:v', '2', `${proj}/ban-nhap/${ten}.jpg`], { stdio: 'inherit' }); F.forEach((f) => fs.rmSync(f)); }
  else for (let i = +ten; i < +T[0]; i++) await ve(`${d}/${String(i).padStart(5, '0')}.jpg`, i / fps, 1080, 1920, 1.5); console.log('xong', ((Date.now() - t0) / 1000).toFixed(1), 's'); }, { w: 1080, h: 1920 });
process.exit(loi ? 1 : 0);
