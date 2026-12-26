// node scripts/soi-phong.mjs → ban-nhap/phong.jpg: phòng trống theo góc của bốn ảnh thật, để so
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const G = ['giuong', 'ke', 'toi', 'sofa'], f = (g) => `${proj}/ban-nhap/phong-${g}.jpg`;
const loi = await moTrang('phim.html', async (p) => { for (const g of G) fs.writeFileSync(f(g), anh(await p.evaluate((q) => window.soi(q), g))); });
if (!loi) spawnSync('ffmpeg', ['-v', 'error', '-y', ...G.flatMap((g) => ['-i', f(g)]), '-filter_complex', '[0][1]hstack[a];[2][3]hstack[b];[a][b]vstack', '-frames:v', '1', '-q:v', '2', `${proj}/ban-nhap/phong.jpg`], { stdio: 'inherit' });
process.exit(loi ? 1 : 0);
