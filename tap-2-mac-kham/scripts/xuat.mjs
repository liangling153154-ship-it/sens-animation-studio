// node scripts/xuat.mjs [fps] [số tiến trình] → dựng khung song song vào ban-nhap/khung rồi ghép với ban-nhap/tieng.wav
import fs from 'node:fs'; import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { moTrang, anh, proj } from './may-chup.mjs'; import { DAI } from '../src/loi.mjs';
const fps = +(process.argv[2] ?? 15), K = +(process.argv[3] ?? 3), phan = process.argv[4], n = Math.round(DAI * fps), d = `${proj}/ban-nhap/khung`;
if (phan !== undefined) { // tiến trình con: các khung i ≡ phần (mod K)
  const a = Math.floor((n * +phan) / K), b = Math.floor((n * (+phan + 1)) / K);
  process.exit(await moTrang('phim.html', async (p) => { for (let i = a; i < b; i++) fs.writeFileSync(`${d}/${String(i).padStart(5, '0')}.jpg`, anh(await p.evaluate((t) => window.khung(t, 1080, 1920, 0.95), i / fps))); }) ? 1 : 0);
}
const t0 = Date.now(); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true });
const ma = await Promise.all(Array.from({ length: K }, (_, i) => new Promise((r) => spawn(process.execPath, [fileURLToPath(import.meta.url), fps, K, i], { stdio: 'inherit' }).on('exit', r))));
const co = fs.readdirSync(d).length; if (ma.some(Boolean) || co !== n) { console.log('HỎNG', ma, co, '/', n); process.exit(1); }
const ra = `${proj}/ban-nhap/phim-${fps}fps.mp4`;
const e = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', `${d}/%05d.jpg`, '-i', `${proj}/ban-nhap/tieng.wav`, '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-t', String(DAI), '-movflags', '+faststart', ra], { stdio: 'inherit' });
console.log(e.status === 0 ? `XONG ${ra} · ${n} khung · ${((Date.now() - t0) / 1000).toFixed(0)} giây` : 'HỎNG ghép'); process.exit(e.status);
