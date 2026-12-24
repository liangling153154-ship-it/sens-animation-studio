import fs from 'node:fs'; import { moTrang, anh, proj } from './may-chup.mjs';
process.exit(await moTrang('phim.html', async (p) => { fs.writeFileSync(`${proj}/ban-nhap/trau.jpg`, anh(await p.evaluate(() => window.soiTrau([[-0.4, 0.45, 0], [-0.1, 0.26, 0], [0.12, 0.2, 0.2], [0.3, 0.1, 0.42], [-0.05, 0.3, -0.42], [0.2, 0.26, -0.4]])))); }) ? 1 : 0);
