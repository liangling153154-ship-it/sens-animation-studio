// node scripts/dung-chieu.mjs → phim-chieu/*.jpg: 60 khung phim chiếu trên tường (4 giây) và ba bìa phim.
import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
process.exit(await moTrang('chieu.html', async (p) => {
  for (const k of ['banGioc', 'matThan', 'suoi']) fs.writeFileSync(`${proj}/phim-chieu/bia-${k}.jpg`, anh(await p.evaluate((q) => window.bia(q), k)));
  for (let i = 0; i < 60; i++) fs.writeFileSync(`${proj}/phim-chieu/k${String(i).padStart(2, '0')}.jpg`, anh(await p.evaluate((q) => window.chieu(q), i)));
}, { w: 640, h: 360 }) ? 1 : 0);