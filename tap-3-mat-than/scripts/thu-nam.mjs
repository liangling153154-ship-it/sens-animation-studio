// node scripts/thu-nam.mjs <tên> [--cu] [--sach] [--w=540] [--cot=5] t1 t2 ...  → ban-nhap/nam-moi/<tên>.jpg: các khung phim thử với Nam mới (--cu: Nam cũ)
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, anh, proj } from './may-chup.mjs';
const a = process.argv.slice(2), so = (n, d) => +(a.find((x) => x.startsWith(`--${n}=`))?.split('=')[1] ?? d);
const [ten, ...ts] = a.filter((x) => !x.startsWith('--')), W = so('w', 540), cot = so('cot', 5), ra = path.join(proj, 'ban-nhap', 'nam-moi');
fs.mkdirSync(ra, { recursive: true });
const loi = await moTrang(`phim.html?w=${W}&home=1${a.includes('--hook') ? '&hook=moi' : ''}${a.includes('--cu') ? '&nam=cu' : ''}`, async (page) => {
  const url = await page.evaluate(async (ds, cot, W, sach) => {
    const H = (W * 16) / 9, r = 384 / W, c = document.createElement('canvas'), k = cot >= 5 ? r : 1; // tấm nhiều cột thì thu nhỏ từng khung
    c.width = W * k * Math.min(cot, ds.length); c.height = H * k * Math.ceil(ds.length / cot);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    for (const [i, t] of ds.entries()) { const im = new Image(); im.src = window.khung(t, 0.96, sach); await im.decode(); x.drawImage(im, (i % cot) * W * k, Math.floor(i / cot) * H * k, W * k, H * k); }
    return c.toDataURL('image/jpeg', 0.92);
  }, ts.map(Number), cot, W, a.includes('--sach'));
  fs.writeFileSync(path.join(ra, `${ten}.jpg`), anh(url));
});
process.exit(loi ? 1 : 0);
