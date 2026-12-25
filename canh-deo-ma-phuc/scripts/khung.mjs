// node scripts/khung.mjs t1 t2 ... → vài khung to ghép ngang ban-nhap/vai-khung.jpg
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs'; const T = process.argv.slice(2), d = `${proj}/ban-nhap`;
await moTrang('phim.html', async (p) => { for (const [i, t] of T.entries()) fs.writeFileSync(`${d}/vk${i}.jpg`, anh(await p.evaluate((t) => window.khung(t, 1080, 1920, 0.95, 1.5), +t))); });
spawnSync('ffmpeg', ['-v', 'error', '-y', ...T.flatMap((_, i) => ['-i', `${d}/vk${i}.jpg`]), '-filter_complex', T.map((_, i) => `[${i}]scale=600:-2[a${i}];`).join('') + T.map((_, i) => `[a${i}]`).join('') + `hstack=${T.length}`, '-frames:v', '1', '-q:v', '2', `${d}/vai-khung.jpg`], { stdio: 'inherit' });
