// node scripts/chup-b.mjs [--audit] [B1_NAM_NGA ...]  → anh-kiem-tra/phan-b/<tên>.jpg và tổng hợp
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { timChrome } from './may-chup.mjs';

const proj = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), rootDir = path.resolve(proj, '..');
const out = path.join(proj, 'anh-kiem-tra', 'phan-b');
fs.mkdirSync(out, { recursive: true });
const args = process.argv.slice(2), audit = args.includes('--audit');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.woff2': 'font/woff2' };
const allowed = ['tap-3-mat-than', 'thu-vien-cao-bang', 'tap-1-nguon'].map((d) => path.join(rootDir, d) + path.sep);
const server = http.createServer((req, res) => {
  const f = path.normalize(path.join(rootDir, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!allowed.some((a) => f.startsWith(a)) || !fs.existsSync(f)) { if (!f.endsWith('favicon.ico')) console.log('404', req.url); return res.writeHead(404).end(); }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const browser = await puppeteer.launch({ executablePath: timChrome(), headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
let failed = false;
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1080, height: 1920 });
  page.on('pageerror', (e) => { failed = true; console.log('LỖI', e.message); });
  page.on('console', (m) => { if (['error', 'warn'].includes(m.type()) && !m.text().includes('404')) console.log(m.type(), m.text().slice(0, 400)); });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/tap-3-mat-than/phan-b.html`);
  await page.waitForFunction('window.ready === true', { timeout: 60000 });
  console.log(`dựng: ${Date.now() - t0} ms`);
  const all = await page.evaluate(() => window.dsShot);
  const list = args.filter((a) => !a.startsWith('--'));
  for (const c of list.length ? list : all) {
    const t = Date.now();
    await page.evaluate((n) => window.shot(n), c);
    await page.screenshot({ path: path.join(out, `${c}.jpg`), type: 'jpeg', quality: 92 });
    console.log(c, `${Date.now() - t} ms`);
  }
  if (audit) console.log(JSON.stringify(await page.evaluate(() => window.audit())).replace(/"(B\d+_|veLai|triMoi)/g, '\n"$1'));
  if (!list.length) for (let i = 0; i < all.length; i += 4) {
    const g = all.slice(i, i + 4);
    const f = g.map((_, k) => `[${k}]scale=480:-2[s${k}]`).join(';') + ';' + g.map((_, k) => `[s${k}]`).join('') + `hstack=${g.length}`;
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...g.flatMap((n) => ['-i', path.join(out, `${n}.jpg`)]), '-filter_complex', f, '-frames:v', '1', path.join(out, `tong-hop-${i / 4 + 1}.jpg`)]);
  }
} catch (e) { failed = true; console.log('LỖI', e.message); } finally { await browser.close(); server.close(); }
process.exit(failed ? 1 : 0);
