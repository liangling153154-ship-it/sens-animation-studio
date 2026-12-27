// node scripts/xem-moc.mjs tên cột rộng t1 t2 ... → ghép các giây chọn sẵn thành ban-nhap/<tên>.jpg
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const [ten, cot, rong, ...ds] = process.argv.slice(2), d = fs.mkdtempSync(`${proj}/ban-nhap/xm-`), w = +(process.env.W ?? 540), h = Math.round((w * 16) / 9);
const loi = await moTrang(process.env.TRANG ?? 'phim.html', async (p) => { const m = Date.now(); for (let i = 0; i < ds.length; i++) fs.writeFileSync(`${d}/${String(i).padStart(3, '0')}.jpg`, anh(await p.evaluate(async (t, w, h) => { try { return await window.khung(t, w, h); } catch (e) { throw new Error('giây ' + t + ' ' + e.stack); } }, +ds[i], w, h))); console.log(`${((Date.now() - m) / ds.length).toFixed(0)} ms/khung`, JSON.stringify(await p.evaluate(() => window.thongTin()))); });
if (!loi) spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', `${d}/%03d.jpg`, '-vf', `scale=${rong}:-2:flags=lanczos,tile=${cot}x${Math.ceil(ds.length / cot)}:padding=4`, '-frames:v', '1', '-q:v', '2', `${proj}/ban-nhap/${ten}.jpg`], { stdio: 'inherit' });
process.exit(loi ? 1 : 0);
