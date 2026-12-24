// node scripts/thu-hook.mjs [giây=9] → ban-nhap/hook-moi.mp4: xem thử mở đầu mới (1080x1920, 30 khung/giây); cần ban-nhap/tieng-giong-hook.wav (tron-tieng.mjs --hook)
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { moTrang, anh, proj } from './may-chup.mjs';
const G = +(process.argv[2] ?? 9), B = path.join(proj, 'ban-nhap');
const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-i', path.join(B, 'tieng-giong-hook.wav'), '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-threads', '3', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '192k', '-t', String(G), '-movflags', '+faststart', path.join(B, 'hook-moi.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
const het = once(ff, 'exit');
const loi = await moTrang('phim.html?w=1080&home=1&hook=moi', async (p) => { for (let i = 0; i < G * 30; i++) if (!ff.stdin.write(anh(await p.evaluate((t) => window.khung(t, 0.95), i / 30)))) await once(ff.stdin, 'drain'); });
ff.stdin.end(); const [ma] = await het; process.exit(loi || ma ? 1 : 0);
