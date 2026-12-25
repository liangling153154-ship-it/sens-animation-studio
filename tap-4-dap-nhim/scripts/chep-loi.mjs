// node scripts/chep-loi.mjs tep.wav ... → chép lại lời kèm mốc giây để soát giọng đọc
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), t = [path.join(proj, '.env'), path.join(proj, '..', '..', '.env')].find((f) => fs.existsSync(f));
const khoa = fs.readFileSync(t, 'utf8').match(/^\uFEFF?\s*GEMINI_API_KEY\s*=\s*["']?([^"'\s#]+)/m)[1];
await Promise.all(process.argv.slice(2).map(async (f) => {
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent', { method: 'POST', headers: { 'x-goog-api-key': khoa, 'content-type': 'application/json' }, signal: AbortSignal.timeout(80000), body: JSON.stringify({ contents: [{ parts: [{ inlineData: { mimeType: 'audio/wav', data: fs.readFileSync(f).toString('base64') } }, { text: process.env.HOI ?? 'Chép lại đúng những gì nghe được bằng tiếng Việt. Mỗi câu một dòng, đầu dòng ghi giây bắt đầu - giây kết thúc (hai số lẻ). Dòng cuối: đoán giới tính, tuổi (con số), vùng miền, cảm xúc; chấm độ diễn cảm trên 10.' }] }] }) });
  const j = await r.json(); console.log(`== ${path.basename(f)}\n` + (j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? JSON.stringify(j).split(khoa).join('***').slice(0, 300)));
}));
