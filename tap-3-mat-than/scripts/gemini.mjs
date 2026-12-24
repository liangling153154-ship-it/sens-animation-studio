// Gọi Gemini API. Khóa đọc từ .env, chỉ gửi trong header, không bao giờ in ra.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GOC = 'https://generativelanguage.googleapis.com/v1beta/';

function khoa() {
  const m = fs.readFileSync(path.join(proj, '.env'), 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\s#]+)/m);
  if (!m) throw new Error('.env chưa có GEMINI_API_KEY (đã lưu tệp chưa?)');
  return m[1];
}

export async function goi(duong, than) {
  const k = khoa();
  const r = await fetch(GOC + duong, { method: than ? 'POST' : 'GET', headers: { 'x-goog-api-key': k, 'content-type': 'application/json' }, body: than && JSON.stringify(than), signal: AbortSignal.timeout(90000) });
  const chu = await r.text();
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${chu.split(k).join('***').slice(0, 900)}`);
  return JSON.parse(chu);
}

/** Đọc nguyên văn `loi` bằng giọng `giong`, theo chỉ dẫn `kieu`; trả về tệp WAV 24 kHz. */
export async function doc(loi, giong, kieu, model = 'gemini-3.8-flash-tts') {
  const j = await goi('interactions', {
    model,
    input: [{ type: 'user_input', content: [{ type: 'text', text: loi, annotations: [{ type: 'speech_metadata', style: kieu }] }] }],
    response_format: { type: 'audio' },
    generation_config: { speech_config: [{ voice: giong }] },
  });
  const a = (j.steps ?? []).flatMap((s) => s.content ?? []).find((c) => c.type === 'audio');
  if (!a?.data) throw new Error('Không có âm thanh: ' + JSON.stringify(j).slice(0, 500));
  const b = Buffer.from(a.data, 'base64');
  if (b.subarray(0, 4).toString() !== 'RIFF') throw new Error('Không phải WAV: ' + a.mime_type);
  return b;
}

/** Nhờ Gemini chép lại lời trong tệp WAV, để soát đọc đúng chữ. */
export async function chepLoi(wav, model = 'gemini-3.8-flash') {
  const j = await goi(`models/${model}:generateContent`, { contents: [{ parts: [
    { inlineData: { mimeType: 'audio/wav', data: wav.toString('base64') } },
    { text: 'Chép lại đúng những gì nghe được, bằng tiếng Việt. Tên riêng tiếng Anh thì ghi theo âm nghe được. Dòng cuối ghi: giọng vùng miền nào, nam hay nữ.' }] }] });
  return j.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('').trim();
}
