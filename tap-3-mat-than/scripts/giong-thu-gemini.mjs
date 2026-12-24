// node scripts/giong-thu-gemini.mjs Achird Puck ...  → giong/thu/gemini-<giọng>.wav: 3 câu thử, mỗi giọng một lần gọi
import fs from 'node:fs';
import path from 'node:path';
import { proj, doc, chepLoi } from './gemini.mjs';
export const KIEU = 'Giọng nam trẻ miền Bắc Việt Nam, kể chuyện vui, gần gũi như nói với bạn bè, hơi trêu nhẹ nhân vật, nhịp nhanh gọn, không quảng cáo';
const LOI = ['Đi núi Mắt Thần mà không về được? Đừng như anh Nam.', 'Xe đổ, gãy luôn ổ khóa.', "Đi vui, về an toàn. Cần chỗ nghỉ, gọi Sen hôm xtây."].join(' <long pause> ');
const ra = path.join(proj, 'giong', 'thu');
fs.mkdirSync(ra, { recursive: true });
const kq = await Promise.allSettled(process.argv.slice(2).map(async (g) => {
  const wav = await doc(LOI, g, KIEU);
  fs.writeFileSync(path.join(ra, `gemini-${g}.wav`), wav);
  return `${g}: ${await chepLoi(wav, 'gemini-3.6-flash').catch((e) => 'chưa soát được lời: ' + e.message.slice(0, 200))}`;
}));
for (const k of kq) console.log(k.status === 'fulfilled' ? k.value : 'LỖI ' + k.reason.message, '\n');
if (kq.some((k) => k.status === 'rejected')) process.exitCode = 1;
