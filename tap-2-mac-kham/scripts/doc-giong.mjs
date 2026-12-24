// node scripts/doc-giong.mjs [mam nam ba] → giong/tho/<vai>.wav. Mỗi vai một lượt gọi. Khóa đọc từ .env, không in ra.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tepKhoa = [path.join(proj, '.env'), path.join(proj, '..', '..', '.env')].find((f) => fs.existsSync(f));
const khoa = fs.readFileSync(tepKhoa, 'utf8').replace(/^\uFEFF/, '').match(/^\s*GEMINI_API_KEY\s*=\s*["']?([^"'\s#]+)/m)?.[1];
if (!khoa) throw new Error('.env chưa có GEMINI_API_KEY');
export const VAI = {
  mam: { giong: 'Fenrir', kieu: 'Giọng nam miền Bắc Việt Nam khoảng ba mươi lăm tuổi, nông dân bán hàng rong thời xưa, diễn hài rất lố, hào hứng, to khoẻ. Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng.',
    loi: ['Đổ hết! Giàu to rồi!', 'Ối! Chua!', 'Chát!', 'Lại còn đắng!', 'Ơ… ngọt!', 'Suối tiên!', 'Nước suối tiên đây!', 'Ơ… hết ngọt rồi?'] },
  nam: { giong: 'Puck', kieu: 'Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, tò mò, diễn hài tự nhiên. Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng. Câu cuối reo lên sung sướng.',
    loi: ['Sao lại đổ hả bà?', 'Thật hả bà?', 'Ngọt! Giàu to rồi!'] },
  ba: { giong: 'Achernar', kieu: 'Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, chậm rãi, tỉnh bơ, hóm hỉnh, không cười, không kịch tính. Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng.',
    loi: ['Nước lã đấy.', 'Tại quả này.', 'Nước lã mà.', 'Trước đó cháu ăn gì?', 'Mắc kham! Ăn xong, nước nào chả ngọt.', 'Thế là anh giàu to.', 'Bà thêm đấy.', 'Nước lã… đấy.'] },
  nam2: { giong: 'Puck', kieu: 'Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ ngây thơ, tò mò, lễ phép với bà cụ, diễn hài tự nhiên. Phát âm rõ dấu huyền trong chữ "bà". Mỗi dòng là một câu riêng, nghỉ im lặng hẳn hai giây giữa các dòng. Câu cuối reo lên sung sướng.',
    loi: ['Bà ơi, sao lại đổ ạ?', 'Anh ấy giàu thật hả bà?', 'Ơ, ngọt thật! Giàu to rồi!'] },
  ba2: { giong: 'Achernar', kieu: 'Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, chậm rãi, tỉnh bơ, hóm hỉnh, hơi ngượng vì bị bắt bài. Phát âm rõ dấu huyền trong chữ "bà".', loi: ['Khúc ấy… là bà thêm đấy.'] },
};
const MAM2 = 'Giọng đàn ông miền Bắc Việt Nam khoảng bốn mươi tuổi, trầm, khàn, to khoẻ, là người gánh hàng rong thời xưa, diễn hài lố, hào hứng. Không giả giọng trẻ con. Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng.';
VAI.mam2 = { giong: 'Algenib', kieu: MAM2, loi: VAI.mam.loi };
VAI.mam3 = { giong: 'Orus', kieu: MAM2, loi: VAI.mam.loi };
// V5: đoạn đầu mới, Nam cãi "nước Cao Bằng ngọt"
const NAM5 = 'Giọng nam thanh niên miền Bắc Việt Nam, du khách trẻ, vừa uống nước no căng bụng, bực mình, phàn nàn hài hước, nói nhanh, dứt khoát. Mỗi dòng là một câu riêng trong tiểu phẩm, nghỉ im lặng hẳn hai giây giữa các dòng. Ba dòng "Nhạt" mỗi dòng chán hơn dòng trước. Dòng cuối nói với bà cụ, cãi lại lễ phép.';
const BA5 = 'Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, tỉnh bơ, hóm hỉnh. Hai dòng đầu là câu ca dao, ngâm nga thong thả có nhịp, tự hào. Hai dòng sau nói thường, nhanh hơn, ra vẻ bí mật. Nghỉ im lặng hẳn hai giây giữa các dòng.';
const LOI_NAM5 = ['Ai bảo nước Cao Bằng ngọt?', 'Uống no bụng rồi, nhạt toẹt!', 'Nhạt!', 'Nhạt!', 'Vẫn nhạt!', 'Trong thôi bà, ngọt đâu!'], LOI_BA5 = ['Cao Bằng gạo trắng nước trong,', 'Ai lên đến đó cũng không muốn về.', 'Tại cháu chưa ăn quả này.', 'Có anh bán mắm đổ hết vốn vì nó đấy!'];
for (const i of ['a', 'b']) { VAI[`nam5${i}`] = { giong: 'Puck', kieu: NAM5, loi: LOI_NAM5 }; VAI[`ba5${i}`] = { giong: 'Achernar', kieu: BA5, loi: LOI_BA5 }; }
const CADAO = 'Giọng bà cụ miền Bắc Việt Nam bảy mươi lăm tuổi, hóm hỉnh, tự hào, ngâm nga câu ca dao với nhịp nhanh và gọn, liền mạch, không kéo dài chữ, không ngắt giữa câu. Hai câu nối sát nhau.';
for (const i of ['c', 'd']) VAI[`ba5${i}`] = { giong: 'Achernar', kieu: CADAO, loi: [['Cao Bằng gạo trắng nước trong,', 'Ai lên đến đó cũng không muốn về.'].join(' ')] };
for (const i of ['e', 'f']) VAI[`ba5${i}`] = { giong: 'Achernar', kieu: 'Giọng bà cụ Hà Nội, miền Bắc Việt Nam, bảy mươi lăm tuổi, phát âm Bắc Bộ chuẩn (chữ "về" đọc âm v, chữ "trong" đọc nhẹ như "chong"), hóm hỉnh, tự hào, ngâm nga câu ca dao nhịp nhanh, gọn, liền mạch, không kéo dài chữ.', loi: VAI.ba5c.loi };
const docMot = async (v) => {
  const { giong, kieu, loi } = VAI[v], ra = path.join(proj, 'giong', 'tho', `${v}.wav`);
  if (fs.existsSync(ra)) return console.log(v, 'đã có');
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'x-goog-api-key': khoa, 'content-type': 'application/json' }, signal: AbortSignal.timeout(110000),
    body: JSON.stringify({ model: 'gemini-3.8-flash-tts', input: [{ type: 'user_input', content: [{ type: 'text', text: loi.join('\n\n'), annotations: [{ type: 'speech_metadata', style: kieu }] }] }], response_format: { type: 'audio' }, generation_config: { speech_config: [{ voice: giong }] } }) });
  const chu = await r.text();
  if (!r.ok) throw new Error(`${v}: Gemini ${r.status}: ${chu.split(khoa).join('***').slice(0, 500)}`);
  const a = (JSON.parse(chu).steps ?? []).flatMap((s) => s.content ?? []).find((c) => c.type === 'audio');
  if (!a?.data) throw new Error(v + ': không có âm thanh');
  fs.writeFileSync(ra, Buffer.from(a.data, 'base64')); console.log(v, 'xong');
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) for (const r of await Promise.allSettled((process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(VAI)).map(docMot))) if (r.status === 'rejected') console.log('LỖI', r.reason.message);
