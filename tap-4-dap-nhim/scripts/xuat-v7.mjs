// node scripts/xuat-v7.mjs → dựng 60 khung đoạn chốt (3 tiến trình), nối sau hình V5 chép nguyên, không nén lại
import fs from 'node:fs'; import { spawn, spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs';
const b = `${proj}/ban-nhap`, d = `${b}/khung-v7`, V5 = `${proj}/../../exported-videos/Dap-Nhim/Dap-Nhim_V5_VN_9x16_53s_15fps_draft.mp4`, phan = process.argv[2]; fs.mkdirSync(d, { recursive: true });
if (phan) process.exit(await moTrang('phim.html', async (p) => { for (let i = 800 + +phan; i < 860; i += 3) fs.writeFileSync(`${d}/${String(i - 800).padStart(5, '0')}.jpg`, anh(await p.evaluate((t) => window.khung(t, 1080, 1920, 0.95), i / 15 + 1e-5))); }) ? 1 : 0);
if ((await Promise.all([0, 1, 2].map((k) => new Promise((r) => spawn(process.execPath, [process.argv[1], k], { stdio: 'inherit' }).on('exit', r))))).some(Boolean)) process.exit(1);
const ff = (...a) => { if (spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }).status) process.exit(1); };
ff('-framerate', '15', '-i', `${d}/%05d.jpg`, '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', `${b}/chot.mp4`);
for (const [i, o] of [[V5, 'a'], [`${b}/chot.mp4`, 'b']]) ff('-i', i, '-an', '-c:v', 'copy', '-bsf:v', 'h264_mp4toannexb', `${b}/${o}.ts`);
ff('-i', `concat:${b}/a.ts|${b}/b.ts`, '-i', `${b}/tieng-v7.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'volume=-0.3dB', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${b}/v7.mp4`); fs.rmSync(`${b}/a.ts`); fs.rmSync(`${b}/b.ts`); console.log('XONG v7', fs.readdirSync(d).length, 'khung');
