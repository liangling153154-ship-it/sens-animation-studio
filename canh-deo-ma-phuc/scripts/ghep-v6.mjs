// node scripts/ghep-v6.mjs → nối 3 giây mở đầu vào trước V5. Hình V5 chép nguyên, không nén lại; V5 gốc không bị sửa.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs'; import { proj } from './may-chup.mjs';
const b = `${proj}/ban-nhap`, V5 = `${proj}/../../exported-videos/Dap-Nhim/Dap-Nhim_V5_VN`, ff = (...a) => { const e = spawnSync('ffmpeg', ['-v', 'error', '-y', ...a], { stdio: 'inherit' }); if (e.status) process.exit(1); };
for (const [i, o] of [[`${b}/mo-dau.mp4`, 'a'], [`${V5}_9x16_53s_15fps_draft.mp4`, 'b']]) ff('-i', i, '-an', '-c:v', 'copy', '-bsf:v', 'h264_mp4toannexb', `${b}/${o}.ts`);
ff('-i', `concat:${b}/a.ts|${b}/b.ts`, '-i', `${b}/tieng-v6.wav`, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'volume=-0.3dB', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', `${b}/v6.mp4`); fs.rmSync(`${b}/a.ts`); fs.rmSync(`${b}/b.ts`);
const cong = (s) => { const [h, m, x] = s.split(':'), ms = Math.round((+h * 3600 + +m * 60 + +x.replace(',', '.') + 3) * 1000), p = (n, k = 2) => String(n).padStart(k, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
fs.writeFileSync(`${b}/v6.srt`, fs.readFileSync(`${V5}.srt`, 'utf8').replace(/\d\d:\d\d:\d\d,\d{3}/g, cong)); console.log('XONG v6');
