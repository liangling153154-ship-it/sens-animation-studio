// node scripts/chup.mjs [--audit] [CAM_A CAM_B ...]  → anh-kiem-tra/<CAM>.jpg
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { timChrome } from './may-chup.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const proj = path.resolve(here, '..');
const rootDir = path.resolve(proj, '..');
const out = path.join(proj, 'anh-kiem-tra'); fs.mkdirSync(out, { recursive: true });
const args = process.argv.slice(2);
const audit = args.includes('--audit');
let cams = args.filter((a) => !a.startsWith('--'));
if (!cams.length) cams = Object.keys((await import('../goc-may.mjs')).CAMS);

const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
const allowed = ['tap-3-mat-than', 'thu-vien-cao-bang'].map((d) => path.join(rootDir, d) + path.sep);
const server = http.createServer((req, res) => {
  const f = path.normalize(path.join(rootDir, decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  if (!allowed.some((a) => f.startsWith(a)) || !fs.existsSync(f)) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));

const browser = await puppeteer.launch({
  executablePath: timChrome(),
  headless: true,
  args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'],
});
let failed = false;
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => { failed = true; console.log('LỖI', e.message); });
  page.on('console', (m) => { if (['error', 'warn'].includes(m.type())) console.log(m.type(), m.text()); });
  const t0 = Date.now();
  await page.goto(`http://127.0.0.1:${server.address().port}/tap-3-mat-than/canh.html`);
  await page.waitForFunction('window.ready === true', { timeout: 60000 });
  console.log(`dựng cảnh: ${Date.now() - t0} ms`);
  for (const c of cams) {
    const t = Date.now();
    const url = await page.evaluate((n) => window.shot(n), c);
    fs.writeFileSync(path.join(out, `${c}.jpg`), Buffer.from(url.split(',')[1], 'base64'));
    console.log(c, `${Date.now() - t} ms`);
  }
  if (audit) console.log(JSON.stringify(await page.evaluate(() => window.audit()), null, 1));
} catch (e) {
  failed = true;
  console.log('LỖI', e.message);
} finally {
  await browser.close();
  server.close();
}
process.exit(failed ? 1 : 0);
