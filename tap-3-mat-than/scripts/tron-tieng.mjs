// node scripts/tron-tieng.mjs  → ban-nhap/tieng.wav (nhạc + tiếng động) và, khi có giong/puck/moc.json, ban-nhap/tieng-giong.wav (thêm giọng đọc, nhạc tự hạ khi có lời)
// Mốc trong tệp này ghi theo giờ gốc; hàm tre đổi sang giờ phim theo src/gio.mjs.
// Tiếng lấy từ tập 1 (chỉ đọc); không dùng các tệp *_nhap chưa có bản quyền. Tiếng máy, gió, chuông, tích tắc, bụng sôi: tự tổng hợp.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { proj } from './may-chup.mjs';
import { DAI, CHEN, gioPhim } from '../src/gio.mjs';
const A = path.resolve(proj, '..', 'tap-1-nguon', 'caobang-moto-safety-vn-vision-9x16', 'assets', 'audio');
const vao = [], loc = [], nhan = [];
const them = (args, f) => { const i = vao.push(args) - 1; loc.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,${f}[a${i}]`); nhan.push(`[a${i}]`); };
let laGioPhim = false; // true: mốc đưa vào đã là giờ phim
const tre = (t) => `adelay=${Math.round((laGioPhim ? t : gioPhim(t)) * 1000)}:all=1`;
const GIO = [gioPhim(54.8), gioPhim(59.1)], CHET = gioPhim(21.4), DI = gioPhim(48), kChen = CHEN[1] / 3; // giờ phim: đứng ngắm núi, xe chết máy, đi bộ xuống
const doan = (a, b) => (laGioPhim ? b - a : gioPhim(b) - gioPhim(a)); // tiếng dài đúng bằng đoạn hình đã rút
/** tiếng có sẵn: tên, giây, âm lượng, thời lượng tối đa */
const sfx = (ten, t, v = 1, d = 9) => them(['-i', path.join(A, `sfx-${ten}.mp3`)], `atrim=0:${d},volume=${v},${tre(t)}`);
const lap = (ten, a, b, v) => { const d = doan(a, b); them(['-stream_loop', '8', '-i', path.join(A, `sfx-${ten}.mp3`)], `atrim=0:${d},volume=${v},afade=t=in:d=0.12,afade=t=out:st=${d - 0.2}:d=0.2,${tre(a)}`); };
const tong = (bieu, a, b, v, them2 = 'anull') => { const d = Math.max(0.1, doan(a, b)); them(['-f', 'lavfi', '-i', `aevalsrc='${bieu}':d=${d}:s=48000`], `${them2},volume=${v},afade=t=in:d=0.05,afade=t=out:st=${Math.max(0, d - 0.25)}:d=0.25,${tre(a)}`); };
const may = (f, sweep) => { const p = `2*PI*(${f}*t+${sweep}*t*t/2)`; return `(0.5*sin(${p})+0.32*sin(2*${p}+0.4)+0.22*sin(3*${p}+1)+0.12*sin(5*${p}))*(0.75+0.25*sin(${p}/2))`; };

// nhạc: tắt hẳn lúc đứng ngắm núi (GIO)
them(['-i', path.join(A, 'bgm-bed.mp3')], `atrim=0:${GIO[0]},volume=0.42,afade=t=out:st=${GIO[0] - 0.7}:d=0.7`);
them(['-ss', '58', '-i', path.join(A, 'bgm-bed.mp3')], `atrim=0:${DAI - GIO[1]},volume=0.42,afade=t=in:d=0.4,afade=t=out:st=${DAI - GIO[1] - 1.4}:d=1.4,adelay=${Math.round(GIO[1] * 1000)}:all=1`);
// gió ở Mắt Thần
them(['-f', 'lavfi', '-i', 'anoisesrc=color=brown:seed=7:d=8:r=48000:a=0.6'], `lowpass=f=700,highpass=f=90,tremolo=f=0.22:d=0.6,volume=0.75,afade=t=in:d=0.5,afade=t=out:st=${GIO[1] - GIO[0] + 0.6}:d=0.9,adelay=${Math.round(GIO[0] * 1000 - 500)}:all=1`);
// tiếng máy
const lp = 'lowpass=f=1100';
tong(may(62, -9), 5, 7, 0.12, lp); tong(may(96, 6), 6.4, 9.7, 0.17, lp); tong(may(88, 5), 7.1, 10.2, 0.13, lp);
tong(may(58, 14), 9.75, 11.0, 0.13, lp); tong(may(64, 3), 11, 12, 0.12, lp); tong(may(80, -22), 11.9, 13, 0.13, lp); tong(may(78, 22), 16.6, 18.95, 0.18, lp); tong(may(110, 40), 18.9, 20.15, 0.24, lp); tong(may(110, -60), 20.15, 21.3, 0.13, lp);
tong(may(98, 5), 35, 36.8, 0.17, lp); tong(may(70, 0), 36.8, 38.95, 0.07, lp);
// sỏi đá
sfx('gravel', 0, process.argv.some((a) => a.startsWith('--hook')) ? 0.08 : 0.5); lap('gravel', 11.05, 12, 0.6); lap('gravel', 11.9, 12.95, 0.22); sfx('skid', 12.6, 0.2, 0.4); lap('gravel', 16.7, 20.2, 0.8); sfx('skid', 18.2, 0.3, 0.8); sfx('skid', 19.3, 0.35, 0.8); lap('gravel', 35.1, 36.7, 0.3);
for (const t of [13.4, 14.5, 15.6]) sfx('key-click', t, 0.8); // tách, tách, tách
sfx('pothole-thud', 21.2, 1); sfx('gravel', 21.2, 0.4, 0.3);
lap('gravel', 27.7, 29.4, 0.22); lap('gravel', 29.4, 31, 0.3);
// trâu
sfx('buffalo-snort', 2.9, 0.7); sfx('buffalo-snort', 8.7, 0.7); sfx('buffalo-snort', 33.4, 0.45); sfx('buffalo-snort', 46.9, 0.7); sfx('buffalo-snort', 59.6, 0.9);
// chuông chờ, tích tắc
for (const [a, b] of [[22.4, 23.3], [23.6, 24.45], [24.7, 25.65], [25.9, 26.7], [26.9, 27.65]]) tong('sin(2*PI*425*t)', a, b, 0.11);
for (let t = 22; t < 31.95; t += 0.5) tong(`sin(2*PI*${Math.round(t * 2) % 2 ? 2100 : 1700}*t)*exp(-90*t)`, t, t + 0.3, 0.3);
// thẻ chữ
for (const t of [...(process.argv.some((a) => a.startsWith('--hook')) ? [] : [2.5]), 5.4, 11.15, 16.9, 20.3, 25.9, 32, 35.1, 36.7, 43.2, 48.15, 60.15, 64.5, 69.4]) sfx('card-whoosh', t, 0.45);
sfx('buzz-wrong', 16.95, 0.4); sfx('buzz-wrong', 32.05, 0.6); sfx('ting', 43.25, 0.6);
sfx('whoosh', 36.35, 0.4); sfx('tape-stop', 38.75, 0.7); for (const t of [41, 41.32, 41.64]) sfx('rewind', t, 0.8);
sfx('smartkey-turn', 45.35, 1); sfx('key-click', 60.08, 1.1); // tách!
sfx('dantinh-end', 64.2, 0.55);
// bụng sôi, món ăn trượt vào
tong('(sin(2*PI*(62*t+9*sin(2*PI*2.3*t)))+0.5*sin(2*PI*(118*t+14*sin(2*PI*3.1*t))))*(0.55+0.45*sin(2*PI*11*t))*exp(-1.4*t)', 69.12, 70.3, 0.42, 'lowpass=f=500');
sfx('card-whoosh', 70.2, 0.5); sfx('ting', 70.7, 0.4);

// cảnh "bla bla bla" ở quán
laGioPhim = true;
// đi bộ xuống: bước chân trên sỏi, đồng hồ chạy tới 5 phút
lap('gravel', DI, GIO[0], 0.26); sfx('ting', DI + 1.5, 0.8);
for (let i = 0; i < 6; i++) tong(`sin(2*PI*${i % 2 ? 2100 : 1700}*t)*exp(-90*t)`, DI + i * 0.25, DI + 0.3 + i * 0.25, 0.22);
// xe khục khặc rồi tắt: máy nổ ngắt quãng, tụt dần, phụt một tiếng
tong(`(${may(58, -26)})*pow(abs(sin(2*PI*3.05*t)),4)*(1-0.6*t)`, CHET - 0.05, CHET + 0.51, 0.62, 'lowpass=f=900');
them(['-f', 'lavfi', '-i', 'anoisesrc=color=pink:seed=3:d=0.7:r=48000:a=0.8'], `lowpass=f=1500,highpass=f=120,volume=0.55,afade=t=in:d=0.02,afade=t=out:st=0.05:d=0.4,${tre(CHET + 0.5)}`);
sfx('card-whoosh', CHET + 0.5, 0.4);
for (let i = 0; i < 6; i++) tong(`sin(2*PI*${i % 2 ? 2100 : 1700}*t)*exp(-90*t)`, CHEN[0] + 0.1 + i * 0.45, CHEN[0] + 0.4 + i * 0.45, 0.3);
for (const t of [0, 0.45, 0.95, 2.15]) sfx('card-whoosh', CHEN[0] + t * kChen, 0.4);
const LAP_BAP = nhan.length; // tiếng lắp bắp tự tổng hợp, chỉ dùng khi không có giọng đọc
{ const p = '2*PI*(165*t+7*sin(2*PI*1.7*t)+3*sin(2*PI*5.2*t))'; tong(`(sin(${p})+0.6*sin(2*${p})+0.5*sin(3*${p})+0.35*sin(4*${p})+0.25*sin(5*${p}))*pow(abs(sin(2*PI*2.55*t)),0.6)*(0.6+0.4*sin(2*PI*0.9*t))`, CHEN[0] + 0.1, CHEN[0] + 2.7 * kChen, 0.2, "bandpass=f='700':width_type=h:w=900"); }

const HOOK = process.argv.some((a) => a.startsWith('--hook')) ? '-hook' : '', KIEU_HOOK = process.argv.find((a) => a.startsWith('--hook='))?.slice(7); // --hook=b: câu 1 lấy giong/puck/hook/b.wav // --hook: tiếng cho mở đầu mới, ghi ra tệp riêng tieng-hook.wav, tieng-giong-hook.wav
if (HOOK) {
  sfx('brake-screech', 0, 0.06, 0.8); sfx('skid', 0, 0.12, 0.8); tong(may(120, 70), 0, 0.75, 0.035, lp); lap('gravel', 0.02, 1.0, 0.16); // nhỏ hẳn để nghe rõ "Đi núi Mắt Thần"
  sfx('pothole-thud', 0.86, 0.7); sfx('whip-snap', 0.85, 0.5); sfx('pothole-thud', 1.34, 0.45); sfx('whip-snap', 2.6, 0.12); sfx('pothole-thud', 2.5, 0.25);
}
const out = path.join(proj, 'ban-nhap', `tieng${HOOK}.wav`);
const LOC = path.join(proj, 'ban-nhap', 'loc-tieng.txt'); // bộ lọc để trong tệp: dòng lệnh Windows có giới hạn độ dài
const xuat = (V, L, tep) => { fs.writeFileSync(LOC, L.join(';')); execFileSync('ffmpeg', ['-v', 'error', '-y', ...V.flat(), '-/filter_complex', LOC, '-map', '[ra]', '-t', String(DAI), '-ar', '48000', '-c:a', 'pcm_s16le', tep], { stdio: 'inherit', timeout: 60000 }); fs.unlinkSync(LOC); };
const tron = (ds, ten) => `${ds.join('')}amix=inputs=${ds.length}:normalize=0:duration=longest,apad=whole_dur=${DAI},atrim=0:${DAI}${ten}`;
xuat(vao, [...loc, tron(nhan, ',volume=1.75,alimiter=limit=0.84:level=0[ra]')], out);
const moc = path.join(proj, 'giong', 'puck', 'moc.json');
if (fs.existsSync(moc) && JSON.parse(fs.readFileSync(moc, 'utf8')).length === 15) { // đủ 14 câu và "bla" mới ghép; // giọng đọc: nhạc (hai lớp đầu) tự hạ khi có lời, tiếng động giữ nguyên
  const V = [...vao], L = loc.filter((_, i) => i !== LAP_BAP), G = [];
  for (const c of JSON.parse(fs.readFileSync(moc, 'utf8'))) { const i = V.push(['-i', path.join(proj, 'giong', 'puck', ...(KIEU_HOOK && c.so === 1 ? ['hook', KIEU_HOOK + '.wav'] : [path.basename(c.tep)]))]) - 1; L.push(`[${i}:a]aformat=sample_rates=48000:channel_layouts=stereo,adelay=${Math.round(c.batDau * 1000)}:all=1[g${i}]`); G.push(`[g${i}]`); }
  L.push(tron(G, ',asplit=2[loi][khoa]'), tron(nhan.slice(0, 2), '[nhac0]'), '[nhac0][khoa]sidechaincompress=threshold=0.02:ratio=9:attack=60:release=450[nhac]');
  L.push(tron(['[nhac]', ...nhan.slice(2).filter((_, i) => i + 2 !== LAP_BAP)], ',volume=1.45[nen]'), '[loi]volume=1.25[loi1]', '[nen][loi1]amix=inputs=2:normalize=0,alimiter=limit=0.84:level=0[ra]');
  xuat(V, L, path.join(proj, 'ban-nhap', `tieng-giong${HOOK}.wav`)); console.log('xong bản có giọng,', G.length, 'câu');
}
console.log('xong', nhan.length, 'lớp tiếng');
