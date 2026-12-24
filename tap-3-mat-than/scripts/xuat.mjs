// node scripts/xuat.mjs [fps=15] [rộng=720]  → ban-nhap/tap-3-ban-nhap-8-<fps>fps.mp4 (cần ban-nhap/tieng.wav); có tieng-giong.wav thì thêm bản -co-giong
// thêm --chi-tieng: giữ hinh.mp4 đã dựng, chỉ ghép lại tiếng
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { moTrang, anh, proj } from './may-chup.mjs';
import { DAI } from '../src/gio.mjs';
const chiTieng = process.argv.includes('--chi-tieng'), so = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const fps = +(so[0] ?? 15), w = +(so[1] ?? 720), n = Math.round(DAI * fps), out = path.join(proj, 'ban-nhap'), hinh = path.join(out, 'hinh.mp4');
const chay = (args) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] }); p.on('exit', (c) => (c ? no(new Error('ffmpeg ' + c)) : ok())); });
const t0 = Date.now();
if (!chiTieng) {
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'fast', '-crf', '19', '-threads', '2', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', hinh], { stdio: ['pipe', 'inherit', 'inherit'] });
const loi = await moTrang(`phim.html?w=${w}`, async (page) => {
  for (let i = 0; i < n; i++) {
    if (!ff.stdin.write(anh(await page.evaluate((t) => window.khung(t, 0.93), i / fps)))) await once(ff.stdin, 'drain');
    if (i % 150 === 149) console.log(`${i + 1}/${n} khung, ${Math.round((Date.now() - t0) / 1000)} giây`);
  }
});
ff.stdin.end();
const [ma] = await once(ff, 'exit');
if (loi || ma) { console.log('HỎNG', loi, ma); process.exit(1); }
}
for (const [tieng, duoi] of [['tieng.wav', ''], ['tieng-giong.wav', '-co-giong']]) {
  if (!fs.existsSync(path.join(out, tieng))) continue;
  const ra = path.join(out, `tap-3-ban-nhap-8-${fps}fps${duoi}.mp4`);
  await chay(['-i', hinh, '-i', path.join(out, tieng), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-t', String(DAI), '-movflags', '+faststart', ra]);
  console.log('xong', path.basename(ra), (fs.statSync(ra).size / 1e6).toFixed(1), 'MB,', Math.round((Date.now() - t0) / 1000), 'giây');
}
