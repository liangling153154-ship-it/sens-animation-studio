// node scripts/soi-vuon.mjs tên rộng cao '[{"p":[..],"l":[..],"fov":50}, ...]' → ban-nhap/vuon-<tên>-<i>.jpg
import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs'; const [ten, w, h, ds] = process.argv.slice(2);
process.exit(await moTrang('soi.html', async (p) => { p.on('console', (m) => { if (m.text().startsWith('ve')) console.log(m.text()); }); (await p.evaluate((w, h, d) => window.soiVuon(w, h, d), +w, +h, JSON.parse(ds))).forEach((u, i) => fs.writeFileSync(`${proj}/ban-nhap/vuon-${ten}-${i}.jpg`, anh(u))); }) ? 1 : 0);
