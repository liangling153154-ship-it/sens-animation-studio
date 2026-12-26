// node scripts/doc-giong.mjs [vai ...] → giong/tho/<vai>.wav. Mỗi vai một lượt gọi. Khóa đọc từ .env của tập này hoặc tập 3, không in ra.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
export const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const docKhoa = () => {
  const f = [path.join(proj, '.env'), path.join(proj, '..', 'tap-3-mat-than', '.env')].find((x) => fs.existsSync(x)); if (!f) throw new Error('không thấy .env');
  const k = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\s#]+)/m)?.[1]; if (!k) throw new Error('.env chưa có GEMINI_API_KEY'); return k;
};
const NGHI = 'Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng.';
const NAM = `Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, tốt bụng, diễn hài, cảm xúc rõ, đang nằm trên giường êm nên giọng thả lỏng, sung sướng. ${NGHI} Dòng một: trầm trồ, sung sướng tột độ. Dòng hai: khoe khoang, khoái chí, từ tốn. Dòng ba: mắng yêu con trâu ăn tranh bắp rang. Dòng bốn: tỉnh bơ, lười biếng, ngừng một chút sau chữ thôi rồi mới nói tiếp, hóm.`;
const LOI_NAM = ['Phòng gì mà sướng thế này!', 'Máy chiếu đây, nét-phờ-lích đây, nằm xem thôi!', 'Trâu ơi, ăn từ từ thôi!', 'Một điểm thôi. Cái giường này!'];
const LINH = 'Giọng Hà Nội chuẩn, phát âm miền Bắc rõ ràng, tuyệt đối không phải giọng miền Nam. Một cô gái khoảng hai mươi lăm tuổi, nhân viên homestay, tươi tắn, thân thiện, hỏi khách quen, nụ cười trong giọng, không phải tổng đài. ' + NGHI;
const LOI_LINH = ['Anh Nam ơi, hôm nay mình đi mấy điểm?', 'Anh Nam ơi, hôm nay mình đi mấy điểm?'];
export const VAI = { nam1: { giong: 'Puck', kieu: NAM, loi: LOI_NAM }, nam2: { giong: 'Puck', kieu: NAM, loi: LOI_NAM }, linh1: { giong: 'Aoede', kieu: LINH, loi: LOI_LINH } };
const docMot = async (v) => {
  const { giong, kieu, loi } = VAI[v], ra = path.join(proj, 'giong', 'tho', `${v}.wav`), khoa = docKhoa(); if (fs.existsSync(ra)) return console.log(v, 'đã có');
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'x-goog-api-key': khoa, 'content-type': 'application/json' }, signal: AbortSignal.timeout(110000),
    body: JSON.stringify({ model: 'gemini-3.8-flash-tts', input: [{ type: 'user_input', content: [{ type: 'text', text: loi.join('\n\n'), annotations: [{ type: 'speech_metadata', style: kieu }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: giong }] } }) });
  const chu = await r.text(); if (!r.ok) throw new Error(`${v}: Gemini ${r.status}: ${chu.split(khoa).join('***').slice(0, 500)}`);
  const a = (JSON.parse(chu).steps ?? []).flatMap((s) => s.content ?? []).find((c) => c.type === 'audio'); if (!a?.data) throw new Error(v + ': không có âm thanh');
  fs.writeFileSync(ra, Buffer.from(a.data, 'base64')); console.log(v, 'xong');
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const r of await Promise.allSettled((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VAI)).map(docMot))) if (r.status === 'rejected') console.log('LỖI', r.reason.message);
