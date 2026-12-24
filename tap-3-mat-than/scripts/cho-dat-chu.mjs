// node scripts/cho-dat-chu.mjs → tự chọn chỗ đặt chữ chống lấy cắp (src/cho-chu.mjs)
// 5-8 giây đổi chỗ một lần, gần giữa khung; tránh mặt Nam, thẻ chữ, tên và số điện thoại, cố tránh lỗ Mắt Thần. Chạy lại mỗi khi đổi cảnh.
import fs from 'node:fs';
import path from 'node:path';
import { moTrang, proj } from './may-chup.mjs';
import { DAI } from '../src/gio.mjs';
const F = 5, n = DAI * F, RONG = 330, CAO = 32, DEM = 14;
const vung = [];
const loi = await moTrang('phim.html?w=180', async (page) => { for (let i = 0; i < n; i++) vung.push(await page.evaluate((t) => window.vung(t), i / F)); });
if (loi) process.exit(1);
const cho = [];
for (const x of [395, 450, 505, 560, 610]) for (let y = 640; y <= 1280; y += 40) cho.push([x, y]);
const de = ([x, y], [, a, b, c, d]) => x + RONG / 2 + DEM > a && x - RONG / 2 - DEM < c && y + CAO / 2 + DEM > b && y - CAO / 2 - DEM < d;
const gia = cho.map((p) => { const s = [0]; for (let i = 0; i < n; i++) s.push(s[i] + vung[i].reduce((g, v) => g + (de(p, v) ? (v[0] === 'lo' ? 3 : 100) : 0), 0) + Math.hypot(p[0] - 505, (p[1] - 960) * 0.8) * 0.0025); return s; });
// quy hoạch động: tot[i][c] = giá nhỏ nhất khi đoạn cuối kết thúc ở i, đặt tại c
const tot = Array.from({ length: n + 1 }, () => null); tot[0] = cho.map(() => [0, -1, -1]);
for (let i = 1; i <= n; i++) for (let L = 5 * F; L <= 8 * F; L++) {
  const j = i - L; if (j < 0 || !tot[j]) continue;
  tot[i] ??= cho.map(() => [Infinity, -1, -1]);
  for (let c = 0; c < cho.length; c++) for (let p = 0; p < (j ? cho.length : 1); p++) {
    const xa = j ? Math.hypot(cho[c][0] - cho[p][0], cho[c][1] - cho[p][1]) : 999, g = tot[j][p][0] + gia[c][i] - gia[c][j] + (xa < 200 ? 60 : 0);
    if (g < tot[i][c][0]) tot[i][c] = [g, j, p];
  }
}
let i = n, c = tot[n].reduce((b, v, k) => (v[0] < tot[n][b][0] ? k : b), 0); const kq = [];
while (i > 0) { const [, j, p] = tot[i][c]; kq.unshift([j / F, ...cho[c]]); i = j; c = p; }
fs.writeFileSync(path.join(proj, 'src', 'cho-chu.mjs'), '/** Tạo bởi scripts/cho-dat-chu.mjs: [từ giây, tâm x, tâm y] của chữ chống lấy cắp. */\nexport const CHO_CHU = ' + JSON.stringify(kq) + ';\n');
console.log(JSON.stringify(kq));
const dem = {}; const cu = [];
vung.forEach((v, k) => { const p = kq.findLast(([a]) => k / F >= a); for (const q of v) if (de([p[1], p[2]], q)) { dem[q[0]] = (dem[q[0]] ?? 0) + 1; if (q[0] !== 'lo') cu.push((k / F).toFixed(1) + q[0]); } });
console.log('số mốc bị đè trên', n, 'mốc:', JSON.stringify(dem), cu.join(' '));
