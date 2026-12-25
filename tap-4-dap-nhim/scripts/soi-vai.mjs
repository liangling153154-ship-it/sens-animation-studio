// node scripts/soi-vai.mjs rộng cao → ban-nhap/vai-<i>.jpg
import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs'; const [w, h] = process.argv.slice(2);
process.exit(await moTrang('soi.html', async (p) => { (await p.evaluate((w, h) => window.soiVai(w, h), +w, +h)).forEach((u, i) => fs.writeFileSync(`${proj}/ban-nhap/vai-${i}.jpg`, anh(u))); }) ? 1 : 0);
