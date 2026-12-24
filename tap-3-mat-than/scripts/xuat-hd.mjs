// node scripts/xuat-hd.mjs → ban-dang/tap-3-mat-than-HD-mo-dau-moi.mp4 (tiếng: tron-tieng.mjs --hook=chot; 1080x1920, 30 khung/giây)
// Dựng từng đoạn 257 khung vào ban-nhap/hd/, đoạn nào xong rồi thì bỏ qua: chạy lại lệnh là làm tiếp. Đổi hình thì xoá ban-nhap/hd trước.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { moTrang, anh, proj } from './may-chup.mjs';
import { DAI } from '../src/gio.mjs';
const FPS = 30, W = 1080, N = Math.round(DAI * FPS), DOAN = 257, tam = path.join(proj, 'ban-nhap', 'hd'), ra = path.join(proj, 'ban-dang');
fs.mkdirSync(tam, { recursive: true }); fs.mkdirSync(ra, { recursive: true });
const chay = async (args) => { const [ma] = await once(spawn('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] }), 'exit'); if (ma) throw new Error('ffmpeg ' + ma); };
const MAU = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'], t0 = Date.now(), ds = [];
for (let k = 0; k * DOAN < N; k++) {
  const a = k * DOAN, b = Math.min(N, a + DOAN), xong = path.join(tam, `${String(k).padStart(2, '0')}.mp4`), dang = xong.replace('.mp4', '.dang.mp4');
  ds.push(xong); if (fs.existsSync(xong)) continue;
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-threads', '3', ...MAU, dang], { stdio: ['pipe', 'inherit', 'inherit'] });
  const het = once(ff, 'exit');
  const loi = await moTrang(`phim.html?w=${W}&hook=moi`, async (page) => { for (let i = a; i < b; i++) if (!ff.stdin.write(anh(await page.evaluate((t) => window.khung(t, 0.95), i / FPS)))) await once(ff.stdin, 'drain'); });
  ff.stdin.end(); const [ma] = await het;
  if (loi || ma) { console.log('HỎNG đoạn', k, loi, ma); process.exit(1); }
  fs.renameSync(dang, xong); console.log(`${b}/${N} khung, ${Math.round((Date.now() - t0) / 1000)} giây`);
}
const danh = path.join(tam, 'noi.txt'); fs.writeFileSync(danh, ds.map((f) => `file '${path.basename(f)}'`).join('\n') + '\n');
for (const [tieng, ten] of [['tieng-giong-hook.wav', 'mo-dau-moi']]) {
  const f = path.join(ra, `tap-3-mat-than-HD-${ten}.mp4`);
  await chay(['-f', 'concat', '-safe', '0', '-i', danh, '-i', path.join(proj, 'ban-nhap', tieng), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(DAI), '-movflags', '+faststart', f]);
  console.log('xong', path.basename(f), (fs.statSync(f).size / 1e6).toFixed(1), 'MB');
}
