// node scripts/soi.mjs tên rộng cao [tên rộng cao ...] → ban-nhap/soi-<tên>.jpg
import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
const a = process.argv.slice(2); process.exit(await moTrang('soi.html', async (p) => { for (let i = 0; i < a.length; i += 3) fs.writeFileSync(`${proj}/ban-nhap/soi-${a[i]}.jpg`, anh(await p.evaluate((t, w, h) => window.soi(t, w, h), a[i], +a[i + 1], +a[i + 2]))); }) ? 1 : 0);
