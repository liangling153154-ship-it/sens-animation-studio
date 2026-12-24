// node scripts/xem-thu.mjs [t0 t1 bước cột ngang tên] → tấm ảnh lưới để soi
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const [t0 = 0, t1 = 50.4, b = 1, cot = 10, rong = 200, ten = 'luoi'] = process.argv.slice(2).map((v, i) => (i < 5 ? +v : v)), ds = []; for (let t = t0; t < t1 - 1e-6; t += b) ds.push(+t.toFixed(3));
const d = `${proj}/ban-nhap/xt-${ten}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const loi = await moTrang('phim.html', async (p) => { const m = Date.now(); for (let i = 0; i < ds.length; i++) fs.writeFileSync(`${d}/${String(i).padStart(4, '0')}.jpg`, anh(await p.evaluate((t) => { try { return window.khung(t, 540, 960); } catch (e) { throw new Error('giây ' + t + ' ' + e.stack); } }, ds[i]))); console.log(`${((Date.now() - m) / ds.length).toFixed(0)} ms/khung`); });
if (!loi) spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', `${d}/%04d.jpg`, '-vf', `scale=${rong}:-2,tile=${cot}x${Math.ceil(ds.length / cot)}:padding=4`, '-frames:v', '1', '-q:v', '3', `${proj}/ban-nhap/${ten}.jpg`], { stdio: 'inherit' });
process.exit(loi ? 1 : 0);
