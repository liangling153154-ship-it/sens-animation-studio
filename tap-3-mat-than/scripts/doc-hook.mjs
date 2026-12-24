// node scripts/doc-hook.mjs → giong/puck/hook/a.wav, b.wav: câu mở đầu đọc cao trào (mỗi kiểu một lượt gọi)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { proj, doc, chepLoi } from './gemini.mjs';
const ra = path.join(proj, 'giong', 'puck', 'hook'); fs.mkdirSync(ra, { recursive: true });
const ff = (a) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a]); if (r.status) throw new Error(r.stderr.toString().slice(-400)); return r.stderr.toString(); };
const KIEU = {
  a: ['Giọng nam trẻ miền Bắc Việt Nam, kịch tính cao trào như mở màn phim hành động, năng lượng cao ngay từ chữ đầu, lên giọng dồn dập, nhấn thật mạnh "KHÔNG VỀ ĐƯỢC", rồi hạ giọng chốt câu cuối chắc nịch, hơi trêu', 'Đi núi Mắt Thần... mà KHÔNG VỀ ĐƯỢC?! Đừng như anh Nam!'],
  b: ['Giọng nam trẻ miền Bắc Việt Nam, hốt hoảng, sửng sốt, gần như hét lên vì không tin nổi, cao trào ở "không về được", rồi cảnh báo dứt khoát từng chữ ở câu cuối, hài hước, nhịp nhanh', 'Đi núi Mắt Thần mà KHÔNG VỀ ĐƯỢC?! ĐỪNG như anh Nam!'],
};
await Promise.all(Object.entries(KIEU).map(async ([k, [kieu, loi]]) => {
  try {
    const tho = path.join(ra, k + '-tho.wav'), f = path.join(ra, k + '.wav'); fs.writeFileSync(tho, await doc(loi, 'Puck', kieu));
    const cat = 'silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-38dB:start_silence=0.08,areverse';
    const I = +ff(['-i', tho, '-af', cat + ',ebur128', '-f', 'null', '-']).split('Summary:').pop().match(/I:\s*(-?[\d.]+)/)[1];
    ff(['-i', tho, '-af', `${cat},volume=${(-15 - I).toFixed(2)}dB,aresample=192000,alimiter=limit=0.8:level=0:latency=1,aresample=48000`, '-ac', '1', '-c:a', 'pcm_s16le', f]);
    const lang = [...ff(['-i', f, '-af', 'silencedetect=n=-30dB:d=0.07', '-f', 'null', '-']).matchAll(/silence_(start|end): ([\d.]+)/g)].map((m) => m[1][0] + (+m[2]).toFixed(2)).join(' ');
    console.log(k, 'dài', ((fs.statSync(f).size - 44) / 96000).toFixed(2), '| lặng', lang, '| nghe:', (await chepLoi(fs.readFileSync(f), 'gemini-3.6-flash').catch((e) => 'chưa soát: ' + e.message.slice(0, 120))).replace(/\s+/g, ' '));
  } catch (e) { console.log(k, 'LỖI', e.message.slice(0, 300)); }
}));
