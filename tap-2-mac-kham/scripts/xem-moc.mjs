// node scripts/xem-moc.mjs tên cột rộng t1 t2 ... → soi các giây chọn sẵn
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const [ten, cot, rong, ...ds] = process.argv.slice(2), d = `${proj}/ban-nhap/xm-${ten}`; fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const loi = await moTrang('phim.html', async (p) => { for (let i = 0; i < ds.length; i++) fs.writeFileSync(`${d}/${String(i).padStart(3, '0')}.jpg`, anh(await p.evaluate((t) => window.khung(t, 1080, 1920), +ds[i]))); });
if (!loi) spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', `${d}/%03d.jpg`, '-vf', `scale=${rong}:-2:flags=lanczos,tile=${cot}x${Math.ceil(ds.length / cot)}:padding=4`, '-frames:v', '1', '-q:v', '2', `${proj}/ban-nhap/${ten}.jpg`], { stdio: 'inherit' });
process.exit(loi ? 1 : 0);
