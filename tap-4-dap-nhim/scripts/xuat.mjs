// node scripts/xuat.mjs [fps] [số tiến trình] → dựng khung song song vào một thư mục mới ban-nhap/khung-XXXXXX rồi ghép với ban-nhap/tieng-v7.wav (chưa có thì tieng.wav)
// GOC=<thư mục khung cũ> KHOANG=0.8-1.2,41-50 node scripts/xuat.mjs 15 3 → chỉ dựng lại các quãng ấy, phần còn lại chép từ bộ khung cũ (LECH=34: sau quãng ấy, khung i của phim mới là khung i + 34 của bộ cũ)
// node scripts/xuat.mjs ghep <thư mục khung> [fps] → chỉ ghép lại tiếng
import fs from 'node:fs'; import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { moTrang, anh, proj } from './may-chup.mjs'; import { DAI } from '../src/loi.mjs';
const chiGhep = process.argv[2] === 'ghep', fps = +(process.argv[chiGhep ? 4 : 2] ?? 15), K = +(process.argv[3] ?? 3), phan = process.argv[4], n = Math.round(DAI * fps); let d = chiGhep ? process.argv[3] : process.argv[5];
const kh = process.env.KHOANG?.split(',').map((x) => x.split('-').map(Number)), can = (i) => !kh || kh.some(([a, b]) => i / fps >= a - 1e-6 && i / fps < b - 1e-6), ds = Array.from({ length: n }, (_, i) => i).filter(can);
if (!chiGhep && phan !== undefined) // tiến trình con: các khung i ≡ phần (mod K), nên việc nặng nhẹ chia đều
  process.exit(await moTrang('phim.html', async (p) => { for (let j = +phan; j < ds.length; j += K) { const i = ds[j]; fs.writeFileSync(`${d}/${String(i).padStart(5, '0')}.jpg`, anh(await p.evaluate((t) => window.khung(t, 1080, 1920, 0.95), i / fps))); } }) ? 1 : 0);
const t0 = Date.now();
if (!chiGhep) {
  d = fs.mkdtempSync(`${proj}/ban-nhap/khung-`); console.log('khung ở', d, ds.length, 'khung cần dựng');
  if (kh) for (let i = 0; i < n; i++) if (!can(i)) { const ten = (k) => `${String(k).padStart(5, '0')}.jpg`; fs.copyFileSync(`${process.env.GOC}/${ten(i + (i / fps >= kh[0][1] - 1e-6 ? +(process.env.LECH ?? 0) : 0))}`, `${d}/${ten(i)}`); }
  const ma = await Promise.all(Array.from({ length: K }, (_, i) => new Promise((r) => spawn(process.execPath, [fileURLToPath(import.meta.url), fps, K, i, d], { stdio: 'inherit' }).on('exit', r))));
  if (ma.some(Boolean)) { console.log('HỎNG', ma); process.exit(1); }
}
const co = fs.readdirSync(d).length; if (co !== n) { console.log('THIẾU KHUNG', co, '/', n); process.exit(1); }
const ra = `${proj}/ban-nhap/phim-${fps}fps.mp4`;
const e = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', `${d}/%05d.jpg`, '-i', [`${proj}/ban-nhap/tieng-v7.wav`, `${proj}/ban-nhap/tieng.wav`].find((f) => fs.existsSync(f)), '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '192k', '-t', String(DAI), '-movflags', '+faststart', ra], { stdio: 'inherit' });
console.log(e.status === 0 ? `XONG ${ra} · ${n} khung · ${((Date.now() - t0) / 1000).toFixed(0)} giây` : 'HỎNG ghép'); process.exit(e.status);
