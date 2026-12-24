// node scripts/do-giong.mjs a.mp3 b.mp3 ... → độ dài, phần có tiếng, cao độ giữa (Hz)
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const R = 8000;
for (const f of process.argv.slice(2)) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-ac', '1', '-ar', String(R), '-f', 's16le', '-'], { maxBuffer: 1e8 });
  const x = new Int16Array(b.buffer, b.byteOffset, b.length >> 1), W = 320, f0 = []; let dau = -1, cuoi = 0;
  for (let i = 0; i + 2 * W < x.length; i += 80) {
    let e = 0; for (let j = 0; j < W; j++) e += x[i + j] ** 2;
    if (Math.sqrt(e / W) < 500) continue;
    if (dau < 0) dau = i; cuoi = i + W;
    let tot = 0, L = 0; const r = [];
    for (let l = 20; l <= 114; l++) { let s = 0, e2 = 0; for (let j = 0; j < W; j++) { s += x[i + j] * x[i + j + l]; e2 += x[i + j + l] ** 2; } r[l] = s / Math.sqrt(e * e2 || 1); if (r[l] > tot) tot = r[l]; }
    if (tot > 0.75) { for (let l = 21; l < 114; l++) if (r[l] > 0.9 * tot && r[l] >= r[l - 1] && r[l] >= r[l + 1]) { L = l; break; } if (L) f0.push(R / L); }
  }
  f0.sort((a, c) => a - c);
  console.log(path.basename(f).padEnd(30), `dài ${(x.length / R).toFixed(2)}s, có tiếng ${(dau / R).toFixed(2)}-${(cuoi / R).toFixed(2)}s, cao độ giữa ${Math.round(f0[f0.length >> 1] ?? 0)} Hz`);
}
