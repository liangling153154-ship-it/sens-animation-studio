// node scripts/doc-puck.mjs doc 3,5,7 8,9,10 bla → mỗi nhóm là MỘT lượt gọi (gói miễn phí chỉ 10 lượt/ngày), giữ bản thô ở giong/puck/tho/, rồi tự cắt từng câu
// node scripts/doc-puck.mjs cat giong/puck/tho/3-5-7.wav 3,5,7 → cắt lại từ bản thô, không tốn lượt đọc
// node scripts/doc-puck.mjs cat giong/puck/tho/3-5-6-7.wav 3,5,6,7 1.1,4.66,6.43 → cắt tại các giây chỉ định (khi tự cắt bị lệch), không soát lời
// node scripts/doc-puck.mjs soat 1 2 3 → chỉ chép lại lời của tệp đang có
// node scripts/doc-puck.mjs ghep → moc.json, loi-da-doc.txt, nghe-thu.mp3 (không gọi API); thiếu câu nào thì báo và để trống
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { proj, doc, chepLoi } from './gemini.mjs';
import { DAI, gioPhim } from '../src/gio.mjs';

// Giữ nguyên lời dặn giọng của mẫu giong/thu/gemini-Puck.wav (scripts/giong-thu-gemini.mjs)
const KIEU = 'Giọng nam trẻ miền Bắc Việt Nam, kể chuyện vui, gần gũi như nói với bạn bè, hơi trêu nhẹ nhân vật, nhịp nhanh gọn, không quảng cáo';
const KIEU_BLA = 'Giọng nam trẻ, cuống quýt, nói lắp bắp dồn dập như đang năn nỉ nhờ giúp, lên xuống giọng hài hước';
// [số, đầu cảnh, cuối cảnh, giây đặt câu, lời, cửa sổ riêng?]. Cửa sổ mặc định = cảnh thu vào 0,1 giây mỗi đầu.
const CAU = [
  [1, 0, 4.2, 0.1, 'Đi núi Mắt Thần mà không về được? Đừng như anh Nam.'],
  [2, 4.2, 9.05, 4.35, 'Đầu dốc có bãi để xe. Nhưng thấy người ta chạy xuống, Nam chạy theo.'],
  [3, 9.05, 10.75, 9.25, 'Xuống thì được thật.'],
  [4, 10.75, 13.45, 10.9, 'Chụp ảnh, check-in đủ kiểu.'],
  [5, 13.45, 16.55, 13.55, 'Nhưng lúc chạy lên, dốc toàn sỏi, bánh quay tại chỗ.'],
  [6, 16.5, 18.5, 16.65, 'Xe đổ, chết máy luôn.'],
  [7, 18.5, 24.85, 18.95, 'Nam gọi homestay. Homestay gọi thợ, mà chưa ai nghe máy. Nam lên quán cà phê nhờ giúp.'],
  ['bla', 24.85, 27.6, 24.96, 'Bla bla bla, bla bla bla! Giúp em với!'],
  [8, 28.4, 32.4, 28.55, 'Mất bốn mươi lăm phút. Xuống được, mà không lên nổi.'],
  [9, 32.4, 35.85, 32.52, 'Còn video trên mạng? Có cả ekip, xe chuyên dụng.'], // cảnh rút còn 4 giây nên lời cũng rút,
  [10, 36.6, 39.6, 36.75, 'Tới đầu dốc, để xe ở bãi. Miễn phí.'],
  [11, 39.6, 41.6, 39.72, 'Rồi đi bộ xuống, chỉ năm phút.'],
  // câu 12 "Tới Mắt Thần rồi." bỏ khi rút phim xuống dưới 1 phút; đoạn này chỉ có tiếng gió
  [13, 43, 45.65, 43.05, 'Chỉ có hai ba ngày? Đừng mất thời gian giữa dốc.', [43, 45.6]],
  [14, 45.65, 49.15, 45.72, "Đi vui, về an toàn. Cần chỗ nghỉ, gọi Sen's Homestay.", [45.65, 49.1]],
  [15, 49.15, 51.4, 49.25, 'Tập sau, Nam ăn gì ở Cao Bằng?'],
].map(([so, a, b, dat, loi, cs]) => ({ so, a: cs?.[0] ?? +(a + 0.1).toFixed(2), b: cs?.[1] ?? +(b - 0.1).toFixed(2), canhB: b, dat, loi, tts: loi.replace("Sen's Homestay", 'Sen hôm xtây') }));
const GIO = [gioPhim(54.8), gioPhim(59.1)];

const ra = path.join(proj, 'giong', 'puck');
fs.mkdirSync(ra, { recursive: true });
const tep = (c) => path.join(ra, String(c.so).padStart(2, '0') + '.wav');
const ff = (args, input) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...args], { input, maxBuffer: 1e8, timeout: 60000 }); if (r.status !== 0) throw new Error('ffmpeg: ' + r.stderr.toString().slice(-600)); return r; };
const HZ = 48000, W = HZ / 100;
const wavTu = (x) => { const h = Buffer.alloc(44), n = x.length * 2; h.write('RIFF', 0); h.writeUInt32LE(36 + n, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(HZ, 24); h.writeUInt32LE(HZ * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(n, 40); return Buffer.concat([h, Buffer.from(x.buffer, x.byteOffset, n)]); };
const mau = (b) => { const r = ff(['-i', 'pipe:0', '-ac', '1', '-ar', String(HZ), '-f', 's16le', '-'], b).stdout; return new Int16Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length)); };
const mucTo = (x) => { const e = []; for (let i = 0; i + W <= x.length; i += W) { let s = 0; for (let j = 0; j < W; j++) s += x[i + j] ** 2; e.push(Math.sqrt(s / W)); } return e; };

function cat(x0) { // bỏ lặng đầu cuối, chừa 0,05 giây
  const le = 0.05 * HZ, x = new Int16Array(x0.length + 2 * le); x.set(x0, le);
  // ngưỡng đuôi cao hơn để bỏ tiếng lấy hơi trước câu sau
  const e = mucTo(x), to = Math.max(...e), d = e.findIndex((v) => v > to * 10 ** (-38 / 20)), c = e.findLastIndex((v) => v > to * 10 ** (-27 / 20)) + 1;
  const y = x.slice(Math.max(0, d * W - le), Math.min(x.length, c * W + 1.2 * le)), m = 0.01 * HZ;
  for (let i = 0; i < m; i++) { y[i] *= i / m; y[y.length - 1 - i] *= i / m; }
  return y;
}
/** Cắt bản đọc nhiều câu tại chỗ nghỉ giữa câu: ưu tiên quãng lặng dài, gần vị trí đoán theo số chữ. */
function tach(x, cau) {
  const e = mucTo(x), ng = Math.max(...e) * 10 ** (-28 / 20), lang = [];
  for (let i = 0, d = -1; i < e.length; i++) {
    if (e[i] < ng) { if (d < 0) d = i; continue; }
    if (d > 0 && i - d >= 15) { let m = d; for (let j = d; j < i; j++) if (e[j] < e[m]) m = j; lang.push({ m, dai: (i - d) / 100 }); }
    d = -1;
  }
  const tong = cau.reduce((s, c) => s + c.tts.length, 0), giua = []; let k = 0;
  for (const c of cau.slice(0, -1)) { k += c.tts.length; giua.push((k / tong) * e.length); }
  if (lang.length < giua.length) throw new Error(`chỉ thấy ${lang.length} quãng lặng, cần ${giua.length}`);
  const tim = (i, j) => {
    if (i === giua.length) return [0, []]; if (j >= lang.length) return [Infinity, []];
    const bo = tim(i, j + 1), [g, ds] = tim(i + 1, j + 1), lay = g + Math.abs(lang[j].m - giua[i]) / 100 - 2.5 * Math.min(1.5, lang[j].dai);
    return lay <= bo[0] ? [lay, [lang[j].m, ...ds]] : bo;
  };
  const moc = [0, ...tim(0, 0)[1].map((m) => m * W), x.length];
  return cau.map((_, i) => x.slice(moc[i], moc[i + 1]));
}
function doTo(f) { const s = ff(['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']).stderr.toString().split('Summary:').pop(); return { I: +s.match(/I:\s*(-?[\d.]+) LUFS/)[1], dinh: +s.match(/Peak:\s*(-?[\d.]+) dBFS/)[1] }; }
const giay = (f) => (fs.statSync(f).size - 44) / 2 / HZ;

function ghiCau(c, x) { // cân −16 LUFS, đỉnh dưới −1,5 dB; không đụng tốc độ
  const f = tep(c), tam = f + '.tam.wav';
  fs.writeFileSync(tam, wavTu(x));
  let g = -16 - doTo(tam).I;
  for (let i = 0; i < 3; i++) {
    ff(['-i', tam, '-af', `volume=${g.toFixed(2)}dB,aresample=192000,alimiter=limit=0.8:level=0:attack=5:release=60:latency=1,aresample=${HZ}`, '-ac', '1', '-c:a', 'pcm_s16le', '-bitexact', '-map_metadata', '-1', f]);
    const lech = -16 - doTo(f).I; if (Math.abs(lech) < 0.25) break; g += lech;
  }
  fs.unlinkSync(tam);
}
async function baoCao(c) {
  const f = tep(c), d = giay(f), q = doTo(f), con = c.b - c.dat;
  const nghe = await chepLoi(fs.readFileSync(f), 'gemini-3.6-flash').catch((e) => 'CHƯA SOÁT ĐƯỢC: ' + e.message.slice(0, 200));
  const gon = (s) => s.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  return `${String(c.so).padStart(3)} dài ${d.toFixed(2)} / còn ${con.toFixed(2)} (cửa sổ ${(c.b - c.a).toFixed(2)}) ${d > con + 1e-6 ? '*** DÀI QUÁ ***' : ''} ${q.I} LUFS đỉnh ${q.dinh} ${gon(nghe).startsWith(gon(c.tts)) ? 'KHỚP CHỮ' : '??? KHÁC CHỮ'}\n   đọc:  ${c.tts}\n   nghe: ${nghe.replace(/\s*\n+\s*/g, ' | ')}`;
}
async function xuLy(wav, cau, tay) {
  const x = mau(wav), m = tay && [0, ...tay.map((s) => Math.round(s * HZ)), x.length], p = m ? cau.map((_, i) => x.slice(m[i], m[i + 1])) : tach(x, cau);
  for (let i = 0; i < cau.length; i++) { ghiCau(cau[i], cat(p[i])); console.log(tay ? `${cau[i].so} dài ${giay(tep(cau[i])).toFixed(2)}` : await baoCao(cau[i])); }
}
async function docNhom(cau) {
  const wav = await doc(cau.map((c) => c.tts).join(' <long pause> '), 'Puck', cau[0].so === 'bla' ? KIEU_BLA : KIEU), tho = path.join(ra, 'tho');
  fs.mkdirSync(tho, { recursive: true }); fs.writeFileSync(path.join(tho, cau.map((c) => c.so).join('-') + '.wav'), wav);
  await xuLy(wav, cau);
}

const [viec, ...so] = process.argv.slice(2);
const nhom = (s) => s.split(',').map((n) => { const c = CAU.find((q) => String(q.so) === n); if (!c) throw new Error('không có câu ' + n); return c; });
if (viec === 'doc') {
  const hang = so.map(nhom); let dung = false;
  await Promise.all([0, 1, 2].map(async () => {
    for (let c; !dung && (c = hang.shift());) {
      try { await docNhom(c); }
      catch (e) { console.log(`LỖI nhóm ${c.map((q) => q.so)}: ${e.message}`); process.exitCode = 1; if (/Gemini 4\d\d/.test(e.message)) dung = true; }
    }
  }));
} else if (viec === 'cat') await xuLy(fs.readFileSync(path.resolve(so[0])), nhom(so[1]), so[2]?.split(',').map(Number));
else if (viec === 'soat') { for (const n of so) console.log(await baoCao(nhom(n)[0])); }
else if (viec === 'ghep') {
  const co = CAU.filter((c) => fs.existsSync(tep(c))), thieu = CAU.filter((c) => !co.includes(c)).map((c) => c.so);
  if (thieu.length) console.log('CÒN THIẾU:', thieu.join(', '));
  let truoc = -1;
  const moc = co.map((c) => {
    const dai = +giay(tep(c)).toFixed(3), het = c.dat + dai;
    if (c.dat < c.a - 1e-6 || het > c.b + 1e-6) throw new Error(`câu ${c.so} ra ngoài cửa sổ: ${c.dat}-${het.toFixed(2)}, cửa sổ ${c.a}-${c.b}`);
    if (c.dat - truoc < 0.15 - 1e-6) throw new Error(`câu ${c.so} sát câu trước quá`);
    if (c.dat < GIO[1] && het > GIO[0]) throw new Error(`câu ${c.so} đè lên đoạn chỉ có tiếng gió`);
    truoc = het;
    return { so: c.so, tep: path.basename(tep(c)), batDau: c.dat, dai, ketThucCanh: c.canhB, loi: c.loi };
  });
  fs.writeFileSync(path.join(ra, 'moc.json'), JSON.stringify(moc, null, 2) + '\n');
  fs.writeFileSync(path.join(ra, 'loi-da-doc.txt'), co.map((c) => `${c.so}. ${c.tts}`).join('\n\n') + '\n' + (thieu.length ? `\n(Chưa đọc: ${thieu.join(', ')})\n` : ''));
  ff([...co.flatMap((c) => ['-i', tep(c)]), '-filter_complex', co.map((c, i) => `[${i}:a]adelay=${Math.round(c.dat * 1000)}:all=1[a${i}]`).join(';') + ';' + co.map((_, i) => `[a${i}]`).join('') + `amix=inputs=${co.length}:normalize=0:duration=longest,apad=whole_dur=${DAI},atrim=0:${DAI}[ra]`, '-map', '[ra]', '-c:a', 'libmp3lame', '-b:a', '160k', path.join(ra, 'nghe-thu.mp3')]);
  for (const m of moc) console.log(String(m.so).padStart(3), m.batDau.toFixed(2), '→', (m.batDau + m.dai).toFixed(2), 'dài', m.dai.toFixed(2), 'hết cảnh', m.ketThucCanh);
} else console.log('dùng: doc | cat | soat | ghep');
