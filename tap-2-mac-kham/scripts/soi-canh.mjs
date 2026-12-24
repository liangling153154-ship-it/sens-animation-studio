import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
const ds = JSON.parse(fs.readFileSync(`${proj}/ban-nhap/canh.json`, 'utf8'));
process.exit(await moTrang('soi-canh.html', async (p) => { console.log(JSON.stringify(await p.evaluate(() => window.tt)).slice(0, 700)); fs.writeFileSync(`${proj}/ban-nhap/soi-canh.jpg`, anh(await p.evaluate((a) => window.tam(a, 6), ds))); }, { w: 540, h: 960 }) ? 1 : 0);
