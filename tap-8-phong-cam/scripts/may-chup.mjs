/** Máy chủ nội bộ + Chrome ẩn, dùng chung cho các lệnh dựng phim. */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

export const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rootDir = path.resolve(proj, '..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.json': 'application/json' };
const allowed = ['tap-2-mac-kham', 'tap-3-mat-than', 'thu-vien-cao-bang', 'tap-1-nguon', 'tap-4-dap-nhim', 'tap-5-2n1d', 'tap-6-phong-chill', 'tap-8-phong-cam', 'canh-thang-hen', 'canh-ngoc-con', 'canh-deo-ma-phuc', 'canh-ban-gioc'].map((d) => path.join(rootDir, d) + path.sep);

/** Tìm Chrome hoặc Edge trên máy; máy cài chỗ khác thì đặt biến môi trường CHROME_PATH. */
export const timChrome = () => {
  const e = process.env, f = [
    e.CHROME_PATH,
    ...[e.PROGRAMFILES, e['PROGRAMFILES(X86)'], e.LOCALAPPDATA].filter(Boolean).flatMap((d) => [`${d}/Google/Chrome/Application/chrome.exe`, `${d}/Microsoft/Edge/Application/msedge.exe`]),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser',
  ].find((p) => p && fs.existsSync(p));
  if (!f) throw new Error('Không thấy Chrome. Cài Google Chrome hoặc đặt CHROME_PATH trỏ tới tệp chạy của Chrome.');
  return f;
};

export async function moTrang(trang, viec, { w = 1080, h = 1920 } = {}) {
  const server = http.createServer((req, res) => {
    const f = path.normalize(path.join(rootDir, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
    if (!allowed.some((a) => f.startsWith(a)) || !fs.existsSync(f)) { if (!f.endsWith('favicon.ico')) console.log('404', req.url); return res.writeHead(404).end(); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: timChrome(), headless: true, protocolTimeout: 180000, args: [...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []),'--ignore-gpu-blocklist', '--mute-audio'] });
  let loi = 0;
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: w, height: h });
    let hong;
    const loiTrang = new Promise((_, r) => { hong = r; });
    loiTrang.catch(() => {});
    page.on('response', (q) => { if (q.status() === 404 && /\.m?js/.test(q.url())) { loi++; hong(new Error('thiếu ' + q.url())); } });
    page.on('pageerror', (e) => { loi++; console.log('LỖI trang', String(e.stack || e.message).slice(0, 500)); hong(new Error('trang bị lỗi')); });
    page.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !/404|X4122|X3557|X4000|X4008/.test(m.text())) console.log(m.type(), m.text().slice(0, 300)); });
    await page.goto(`http://127.0.0.1:${server.address().port}/tap-8-phong-cam/${trang}`);
    await Promise.race([page.waitForFunction('window.ready === true', { timeout: 60000 }), loiTrang]);
    await viec(page);
  } catch (e) { loi++; console.log('LỖI', String(e.stack || e.message).split('\n').slice(0, 6).join('\n')); } finally { await browser.close(); server.close(); }
  return loi;
}
export const anh = (url) => Buffer.from(url.split(',')[1], 'base64');
