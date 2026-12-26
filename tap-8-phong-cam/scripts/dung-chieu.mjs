// node scripts/dung-chieu.mjs → phim-chieu/*.jpg: phim hồ Thang Hen lúc hoàng hôn chiếu lên tường (thuyền t*, toàn cảnh h*, 15 hình/giây) và bìa phim.
import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
const ghi = async (p, ten, ...a) => fs.writeFileSync(`${proj}/phim-chieu/${ten}.jpg`, anh(await p.evaluate((q) => window.chieu(...q), a))), so = (i) => String(i).padStart(2, '0');
process.exit(await moTrang('chieu.html', async (p) => { const t0 = Date.now(); await ghi(p, 'bia-thangHen', 'bia', 0); for (let i = 0; i < 75; i++) { await ghi(p, 't' + so(i), 'thuyen', i); await ghi(p, 'h' + so(i), 'ho', i); if (i === 5) console.log(((Date.now() - t0) / 13).toFixed(0), 'ms/khung'); } }, { w: 640, h: 360 }) ? 1 : 0);
