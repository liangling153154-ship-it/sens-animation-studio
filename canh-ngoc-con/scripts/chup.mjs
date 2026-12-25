// node scripts/chup.mjs <tên> <rộng>x<cao> <góc> [góc...] → ban-nhap/<tên>-<góc>.jpg. NET=2: vẽ to gấp đôi rồi thu lại. GOI='{"cam":[..],"nhin":[..],"fov":50}': đổi góc máy
import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
const [ten, co, ...goc] = process.argv.slice(2), [w, h] = co.split('x').map(Number), t0 = Date.now();
const loi = await moTrang('phim.html', async (p) => { console.log('dựng xong', ((Date.now() - t0) / 1000).toFixed(1), 's'); for (const g of goc) { fs.writeFileSync(`${proj}/ban-nhap/${ten}-${g}.jpg`, anh(await p.evaluate((g, w, h, tuy, net) => window.chup(g, w, h, 0.94, tuy, net), g, w, h, process.env.GOI ? JSON.parse(process.env.GOI) : null, +(process.env.NET ?? 1)))); } console.log(JSON.stringify(await p.evaluate(() => window.thongTin())), ((Date.now() - t0) / 1000).toFixed(1), 's'); }, { w, h });
process.exit(loi ? 1 : 0);
