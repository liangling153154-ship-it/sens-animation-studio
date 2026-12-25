// node scripts/hoi-khung.mjs <t> hb1 hb2 ... → so các hướng máy của cảnh cận mặt, ghép vào ban-nhap/hb.jpg
import fs from 'node:fs'; import { spawnSync } from 'node:child_process'; import { moTrang, anh, proj } from './may-chup.mjs'; const [t, ...H] = process.argv.slice(2), F = [];
await moTrang('quay-thu.html', async (p) => { await p.waitForFunction('!!window.khung'); for (const h of H) { const f = `${proj}/ban-nhap/hb-${h}.jpg`; fs.writeFileSync(f, anh(await p.evaluate((t, h) => { window.HB = +h; return window.khung(t, 432, 768); }, +t, h))); F.push(f); } });
spawnSync('ffmpeg', ['-v', 'error', '-y', ...F.flatMap((f) => ['-i', f]), '-filter_complex', `hstack=inputs=${F.length}`, `${proj}/ban-nhap/hb.jpg`]); F.forEach((f) => fs.rmSync(f));
